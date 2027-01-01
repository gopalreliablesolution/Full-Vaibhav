import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { AuthRequest, can, requireAuth } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { Application } from '../models/Application';
import { AttributeDefinition } from '../models/AttributeDefinition';
import { AuditLog } from '../models/AuditLog';
import { Category } from '../models/Category';
import { Certification } from '../models/Certification';
import { EmailLog } from '../models/EmailLog';
import { EmailRule } from '../models/EmailRule';
import { EmailTemplate } from '../models/EmailTemplate';
import { EnquiryStatus } from '../models/EnquiryStatus';
import { FinishedProduct } from '../models/FinishedProduct';
import { FormDefinition } from '../models/FormDefinition';
import { FormSubmission } from '../models/FormSubmission';
import { Language } from '../models/Language';
import { MediaAsset } from '../models/MediaAsset';
import { Navigation } from '../models/Navigation';
import { NotFoundLog } from '../models/NotFoundLog';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Redirect } from '../models/Redirect';
import { Role } from '../models/Role';
import { SectionType } from '../models/SectionType';
import { Setting } from '../models/Setting';
import { Translation } from '../models/Translation';
import { User } from '../models/User';
import {
  ADMIN_RESOURCE_SCHEMAS,
  applicationSchema,
  attributeDefinitionSchema,
  categorySchema,
  certificationSchema,
  emailRuleSchema,
  emailTemplateSchema,
  enquiryStatusSchema,
  finishedProductSchema,
  formDefinitionSchema,
  languageSchema,
  navigationSchema,
  pageSchema,
  productSchema,
  redirectSchema,
  roleSchema,
  sectionTypeSchema,
  settingWriteSchema,
  translationSchema,
  userWriteSchema,
} from '../schemas/cmsSchemas';
import { dispatchSubmissionEmails, sendAndLogEmail } from '../services/emailService';
import { generateImageVariants } from '../services/mediaService';
import { triggerRevalidate } from '../services/revalidateService';
import { encryptSecret, escapeRegex, renderSafeTemplate, signPreviewToken } from '../utils/crypto';
import { verifyUploadedFileSignature } from '../utils/magicBytes';
import { createResourceRouter, recordAudit } from './crudFactory';

const router = Router();
router.use(requireAuth);

function computeAttributeTokens(attrs: Record<string, unknown> = {}): string[] {
  const tokens: string[] = [];
  for (const [key, raw] of Object.entries(attrs)) {
    const vals = Array.isArray(raw) ? raw : raw !== undefined && raw !== null && raw !== '' ? [raw] : [];
    for (const v of vals) {
      const s = String(v).trim().toLowerCase();
      if (s) tokens.push(`${key}:${s}`);
    }
  }
  return tokens;
}

// Generic schema-driven CRUD mounts
router.use(
  '/categories',
  createResourceRouter({
    resource: 'categories',
    model: Category,
    schema: categorySchema,
    defaultSort: 'order',
    searchFields: ['slug', 'name.en', 'name.fr', 'name.ar', 'name.es'],
  })
);
router.use(
  '/products',
  createResourceRouter({
    resource: 'products',
    model: Product,
    schema: productSchema,
    defaultSort: 'order',
    searchFields: ['slug', 'sku', 'attributeTokens', 'name.en', 'name.fr', 'name.ar', 'name.es'],
    beforeWrite: (data) => ({
      ...data,
      attributeTokens: computeAttributeTokens((data.attributes as Record<string, unknown>) || {}),
    }),
  })
);
router.use(
  '/finished-products',
  createResourceRouter({
    resource: 'finished-products',
    model: FinishedProduct,
    schema: finishedProductSchema,
    defaultSort: 'order',
    searchFields: ['slug', 'name.en', 'name.fr', 'name.ar', 'name.es'],
  })
);
router.use(
  '/applications',
  createResourceRouter({
    resource: 'applications',
    model: Application,
    schema: applicationSchema,
    defaultSort: 'order',
    searchFields: ['slug', 'kind', 'name.en', 'name.fr', 'name.ar', 'name.es'],
  })
);
router.use(
  '/attributes',
  createResourceRouter({
    resource: 'attributes',
    model: AttributeDefinition,
    schema: attributeDefinitionSchema,
    defaultSort: 'order',
    searchFields: ['key'],
  })
);
const SYSTEM_PAGE_SLUGS = new Set([
  'home',
  'about-us',
  'export',
  'contact-us',
  'catalogue',
  'fabrics',
  'finished-textile-products',
  'applications',
  'request-a-quote',
  'thank-you',
  'privacy-policy',
  'terms',
  '404',
]);

router.use(
  '/pages',
  createResourceRouter({
    resource: 'pages',
    model: Page,
    schema: pageSchema,
    defaultSort: 'slug',
    searchFields: ['slug', 'title.en', 'title.fr', 'title.ar', 'title.es'],
    protectedSlugs: SYSTEM_PAGE_SLUGS,
  })
);
router.use(
  '/section-types',
  createResourceRouter({
    resource: 'section-types',
    model: SectionType,
    schema: sectionTypeSchema,
    defaultSort: 'type',
    searchFields: ['type', 'name'],
  })
);
router.use(
  '/navigation',
  createResourceRouter({
    resource: 'navigation',
    model: Navigation,
    schema: navigationSchema,
    defaultSort: 'location',
  })
);
router.use(
  '/languages',
  createResourceRouter({
    resource: 'languages',
    model: Language,
    schema: languageSchema,
    defaultSort: 'order',
    searchFields: ['code', 'name'],
  })
);
router.use(
  '/translations',
  createResourceRouter({
    resource: 'translations',
    model: Translation,
    schema: translationSchema,
    defaultSort: 'fullKey',
    searchFields: ['fullKey', 'namespace', 'key'],
    beforeWrite: (data) => ({
      ...data,
      fullKey: data.fullKey || `${String(data.namespace || 'common')}.${String(data.key)}`,
    }),
  })
);
router.use(
  '/forms',
  createResourceRouter({
    resource: 'forms',
    model: FormDefinition,
    schema: formDefinitionSchema,
    defaultSort: 'slug',
    searchFields: ['slug', 'name.en', 'name.fr', 'name.ar', 'name.es'],
  })
);
router.use(
  '/enquiry-statuses',
  createResourceRouter({
    resource: 'enquiry-statuses',
    model: EnquiryStatus,
    schema: enquiryStatusSchema,
    defaultSort: 'order',
    searchFields: ['key'],
  })
);
router.use(
  '/email-templates',
  createResourceRouter({
    resource: 'email-templates',
    model: EmailTemplate,
    schema: emailTemplateSchema,
    defaultSort: 'key',
    searchFields: ['key', 'name'],
  })
);
router.use(
  '/email-rules',
  createResourceRouter({
    resource: 'email-rules',
    model: EmailRule,
    schema: emailRuleSchema,
    defaultSort: 'order',
    searchFields: ['name', 'templateKey'],
  })
);
router.use(
  '/redirects',
  createResourceRouter({
    resource: 'redirects',
    model: Redirect,
    schema: redirectSchema,
    defaultSort: 'fromPath',
    searchFields: ['fromPath', 'toPath'],
  })
);
router.use(
  '/certifications',
  createResourceRouter({
    resource: 'certifications',
    model: Certification,
    schema: certificationSchema,
    defaultSort: 'order',
  })
);
router.use(
  '/roles',
  createResourceRouter({
    resource: 'roles',
    model: Role,
    schema: roleSchema,
    defaultSort: 'key',
    searchFields: ['key', 'name'],
  })
);

// Admin Schema Descriptors
router.get('/schemas', (_req, res) => {
  res.json({ schemas: ADMIN_RESOURCE_SCHEMAS });
});
router.get('/schemas/:resource', (req, res) => {
  const schema = ADMIN_RESOURCE_SCHEMAS[String(req.params.resource)];
  if (!schema) {
    res.status(404).json({ error: 'Schema not found', code: 'NOT_FOUND' });
    return;
  }
  res.json({ schema });
});

// Signed draft preview link generator
router.post('/preview-link', can('pages', 'read'), (req, res) => {
  const { entity, slug } = z
    .object({ entity: z.string().min(1), slug: z.string().min(1) })
    .parse(req.body);
  const { token, exp } = signPreviewToken(entity, slug, 3600);
  res.json({ token, exp, query: `entity=${encodeURIComponent(entity)}&slug=${encodeURIComponent(slug)}&token=${token}&exp=${exp}` });
});

// Users management
router.get('/users', can('users', 'read'), async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('-passwordHash -totpSecret -recoveryCodes -passwordResetTokenHash')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ items: users });
  } catch (err) {
    next(err);
  }
});

router.post('/users', can('users', 'create'), async (req: AuthRequest, res, next) => {
  try {
    const data = userWriteSchema.parse(req.body);
    if (!data.password) {
      res.status(400).json({ error: 'Password is required for new user', code: 'VALIDATION_ERROR' });
      return;
    }
    const passwordHash = await bcrypt.hash(data.password, 10);
    const created = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      roleKey: data.roleKey,
      isActive: data.isActive,
    });
    await recordAudit(req, 'create', 'users', created.id);
    res.status(201).json({
      item: {
        _id: created.id,
        name: created.name,
        email: created.email,
        roleKey: created.roleKey,
        isActive: created.isActive,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.put('/users/:id', can('users', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const data = userWriteSchema.partial().parse(req.body);
    const update: Record<string, unknown> = { ...data };
    if (data.password) {
      update.passwordHash = await bcrypt.hash(data.password, 10);
      delete update.password;
    }
    const updated = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select(
      '-passwordHash -totpSecret -recoveryCodes'
    );
    if (!updated) {
      res.status(404).json({ error: 'User not found', code: 'NOT_FOUND' });
      return;
    }
    await recordAudit(req, 'update', 'users', updated.id);
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/users/:id', can('users', 'delete'), async (req: AuthRequest, res, next) => {
  try {
    if (req.user?.userId === req.params.id) {
      res.status(400).json({ error: 'Cannot delete own account', code: 'BAD_REQUEST' });
      return;
    }
    await User.findByIdAndDelete(req.params.id);
    await recordAudit(req, 'delete', 'users', String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Dashboard summary & diagnostics
router.get('/dashboard', can('dashboard', 'read'), async (_req, res, next) => {
  try {
    const [
      categories,
      products,
      finishedProducts,
      submissions,
      failedEmails,
      notFoundCount,
      languages,
      translations,
      recentAudit,
      statusBuckets,
    ] = await Promise.all([
      Category.countDocuments(),
      Product.countDocuments(),
      FinishedProduct.countDocuments(),
      FormSubmission.countDocuments(),
      EmailLog.countDocuments({ status: 'failed' }),
      NotFoundLog.countDocuments(),
      Language.find({ enabled: true }).select('code').lean(),
      Translation.find().select('values').lean(),
      AuditLog.find().sort({ createdAt: -1 }).limit(10).lean(),
      FormSubmission.aggregate([{ $group: { _id: '$statusKey', count: { $sum: 1 } } }]),
    ]);

    const langCodes = languages.map((l) => l.code);
    let missingTranslations = 0;
    for (const t of translations) {
      for (const code of langCodes) {
        if (!t.values?.[code]) missingTranslations++;
      }
    }

    const [missingMetaProducts, missingAltMedia] = await Promise.all([
      Product.countDocuments({ $or: [{ 'seo.title': { $eq: {} } }, { 'seo.title': { $exists: false } }] }),
      MediaAsset.countDocuments({ $or: [{ alt: { $eq: {} } }, { alt: { $exists: false } }] }),
    ]);

    res.json({
      stats: {
        categories,
        products,
        finishedProducts,
        submissions,
        failedEmails,
        notFoundCount,
        missingTranslations,
        seoIssues: missingMetaProducts + missingAltMedia,
      },
      submissionsByStatus: statusBuckets,
      recentAudit,
    });
  } catch (err) {
    next(err);
  }
});

// Submissions / Enquiry CRM
router.get('/submissions', can('submissions', 'read'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
    const statusKey = typeof req.query.statusKey === 'string' ? req.query.statusKey.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const filter: Record<string, unknown> = {};
    if (statusKey) filter.statusKey = statusKey;
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { referenceNumber: rx },
        { 'payload.companyName': rx },
        { 'payload.contactPerson': rx },
        { 'payload.email': rx },
        { tags: rx },
      ];
    }

    const [items, total, statuses] = await Promise.all([
      FormSubmission.find(filter)
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      FormSubmission.countDocuments(filter),
      EnquiryStatus.find().sort({ order: 1 }).lean(),
    ]);

    res.json({
      items,
      statuses,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/submissions/export/csv', can('submissions', 'export'), async (_req, res, next) => {
  try {
    const rows = await FormSubmission.find().sort({ createdAt: -1 }).lean();
    const header =
      'Reference,Form,Status,Locale,Company,Contact,Country,Email,Quality,Quantity,Tags,CreatedAt\n';
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const body = rows
      .map((r) =>
        [
          r.referenceNumber,
          r.formSlug,
          r.statusKey,
          r.locale,
          r.payload?.companyName,
          r.payload?.contactPerson,
          r.payload?.country,
          r.payload?.email,
          r.payload?.requiredFabricQuality,
          r.payload?.requiredQuantity,
          (r.tags || []).join(';'),
          r.createdAt,
        ]
          .map(esc)
          .join(',')
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="vaibhav-silks-submissions.csv"');
    res.send(header + body);
  } catch (err) {
    next(err);
  }
});

router.patch('/submissions/:id', can('submissions', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const body = z
      .object({
        statusKey: z.string().optional(),
        assignedTo: z.string().nullable().optional(),
        tags: z.array(z.string()).optional(),
        addNote: z.string().min(1).max(2000).optional(),
      })
      .parse(req.body);

    const sub = await FormSubmission.findById(req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found', code: 'NOT_FOUND' });
      return;
    }

    if (body.statusKey) {
      const validStatus = await EnquiryStatus.findOne({ key: body.statusKey }).lean();
      if (!validStatus) {
        res.status(400).json({ error: 'Invalid status key', code: 'VALIDATION_ERROR' });
        return;
      }
      sub.statusKey = body.statusKey;
    }
    if (body.assignedTo !== undefined) {
      sub.assignedTo = body.assignedTo as unknown as typeof sub.assignedTo;
    }
    if (body.tags) sub.tags = body.tags;
    if (body.addNote) {
      sub.notes.push({
        id: `${Date.now()}`,
        authorId: req.user?.userId as unknown as typeof sub.assignedTo & NonNullable<unknown>,
        authorEmail: req.user?.email,
        body: body.addNote,
        createdAt: new Date(),
      });
    }

    await sub.save();
    await recordAudit(req, 'update', 'submissions', sub.id);
    res.json({ item: sub });
  } catch (err) {
    next(err);
  }
});

router.post('/submissions/:id/resend-email', can('submissions', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const sub = await FormSubmission.findById(req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found', code: 'NOT_FOUND' });
      return;
    }
    await dispatchSubmissionEmails(sub);
    await recordAudit(req, 'resend_email', 'submissions', sub.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/submissions/:id', can('submissions', 'delete'), async (req: AuthRequest, res, next) => {
  try {
    const sub = await FormSubmission.findByIdAndDelete(req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Submission not found', code: 'NOT_FOUND' });
      return;
    }
    await recordAudit(req, 'delete', 'submissions', sub.id);
    res.json({ deleted: true, id: sub.id });
  } catch (err) {
    next(err);
  }
});

// Grouped Settings (masks secrets on read, encrypts on write)
router.get('/settings', can('settings', 'read'), async (_req, res, next) => {
  try {
    const rows = await Setting.find().sort({ group: 1, order: 1 }).lean();
    const masked = rows.map((r) => ({
      ...r,
      value: r.isSecret && r.value ? '********' : r.value,
    }));
    res.json({ items: masked });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', can('settings', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const items = z.array(settingWriteSchema).parse(Array.isArray(req.body) ? req.body : [req.body]);
    for (const item of items) {
      let val = item.value;
      if (item.isSecret) {
        if (val === '********' || val === '') continue; // preserve existing secret
        val = encryptSecret(String(val));
      }
      await Setting.findOneAndUpdate(
        { key: item.key },
        { ...item, value: val },
        { upsert: true, new: true }
      );
    }
    await recordAudit(req, 'update', 'settings', items.map((i) => i.key).join(','));
    void triggerRevalidate(['bootstrap', 'settings', 'theme']);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Media Library (magic bytes + Sharp variants + alt/focalPoint + delete variants)
router.get('/media', can('media', 'read'), async (req, res, next) => {
  try {
    const folder = typeof req.query.folder === 'string' ? req.query.folder.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const filter: Record<string, unknown> = {};
    if (folder) filter.folder = folder;
    if (q) filter.originalName = new RegExp(escapeRegex(q), 'i');

    const items = await MediaAsset.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/media/upload', can('media', 'create'), upload.single('file'), async (req: AuthRequest, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded', code: 'BAD_REQUEST' });
      return;
    }
    if (!verifyUploadedFileSignature(req.file.path, req.file.mimetype)) {
      fs.unlinkSync(req.file.path);
      res.status(400).json({ error: 'Invalid file signature', code: 'INVALID_FILE' });
      return;
    }

    const processed = await generateImageVariants(req.file.path, req.file.filename);
    const asset = await MediaAsset.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      url: `/uploads/${req.file.filename}`,
      variants: processed.variants,
      mimeType: req.file.mimetype,
      size: req.file.size,
      width: processed.width,
      height: processed.height,
      folder: String(req.body.folder || 'general'),
    });
    await recordAudit(req, 'upload', 'media', asset.id);
    res.status(201).json({ item: asset });
  } catch (err) {
    next(err);
  }
});

router.put('/media/:id', can('media', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const body = z
      .object({
        folder: z.string().optional(),
        alt: z.record(z.string(), z.string()).optional(),
        focalPoint: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }).optional(),
      })
      .parse(req.body);
    const updated = await MediaAsset.findByIdAndUpdate(req.params.id, body, { new: true });
    if (!updated) {
      res.status(404).json({ error: 'Media not found', code: 'NOT_FOUND' });
      return;
    }
    await recordAudit(req, 'update', 'media', updated.id);
    res.json({ item: updated });
  } catch (err) {
    next(err);
  }
});

router.delete('/media/:id', can('media', 'delete'), async (req: AuthRequest, res, next) => {
  try {
    const asset = await MediaAsset.findByIdAndDelete(req.params.id).lean();
    if (!asset) {
      res.status(404).json({ error: 'Media not found', code: 'NOT_FOUND' });
      return;
    }
    const uploadRoot = path.resolve(process.cwd(), env.uploadDir);
    const filesToDelete = [asset.filename, ...(asset.variants || []).map((v) => path.basename(v.url))];
    for (const f of filesToDelete) {
      const full = path.join(uploadRoot, path.basename(f));
      if (fs.existsSync(full)) fs.unlinkSync(full);
    }
    await recordAudit(req, 'delete', 'media', String(req.params.id));
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Translations: Google Translate + Lingva + MyMemory proxy (avoids browser CORS & Render 429s)
const translationCache = new Map<string, string>();

router.post('/translations/translate', can('translations', 'update'), async (req: AuthRequest, res, next) => {
  try {
    const { text, source, target } = z
      .object({
        text: z.string().min(1).max(5000),
        source: z.string().min(2).max(10).default('en'),
        target: z.string().min(2).max(10),
      })
      .parse(req.body);

    const cacheKey = `${source}:${target}:${text}`;
    const cached = translationCache.get(cacheKey);
    if (cached) {
      res.json({ ok: true, text: cached });
      return;
    }

    let translated = '';

    // 1. Official Google Cloud Translation API if key configured
    if (process.env.GOOGLE_TRANSLATE_API_KEY) {
      try {
        const gRes = await fetch(
          `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(
            process.env.GOOGLE_TRANSLATE_API_KEY
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ q: text, source, target, format: 'text' }),
            signal: AbortSignal.timeout(5000),
          }
        );
        if (gRes.ok) {
          const gData = (await gRes.json()) as {
            data?: { translations?: Array<{ translatedText?: string }> };
          };
          translated = gData?.data?.translations?.[0]?.translatedText || '';
        }
      } catch {
        // fall through
      }
    }

    // 2. Google Translate public endpoints (gtx & clients5)
    if (!translated) {
      const urls = [
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
          source
        )}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`,
        `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=${encodeURIComponent(
          source
        )}&tl=${encodeURIComponent(target)}&q=${encodeURIComponent(text)}`,
      ];
      for (const googleUrl of urls) {
        try {
          const googleRes = await fetch(googleUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(5000),
          });
          if (googleRes.ok) {
            const data = (await googleRes.json()) as unknown;
            if (Array.isArray(data) && Array.isArray(data[0])) {
              translated = (data[0] as Array<[string]>).map((p) => (Array.isArray(p) ? p[0] : '')).join('');
            } else if (Array.isArray(data) && typeof data[0] === 'string') {
              translated = data[0];
            }
            if (translated) break;
          }
        } catch {
          // try next
        }
      }
    }

    // 3. Lingva Translate instances (no rate-limit key required)
    if (!translated) {
      const lingvaHosts = ['https://lingva.ml', 'https://lingva.thedaviddelta.com'];
      for (const host of lingvaHosts) {
        try {
          const lRes = await fetch(
            `${host}/api/v1/${encodeURIComponent(source)}/${encodeURIComponent(target)}/${encodeURIComponent(text)}`,
            { signal: AbortSignal.timeout(5000) }
          );
          if (lRes.ok) {
            const lData = (await lRes.json()) as { translation?: string };
            if (lData?.translation) {
              translated = lData.translation;
              break;
            }
          }
        } catch {
          // try next
        }
      }
    }

    // 4. MyMemory API with contact email (10x higher free quota)
    if (!translated) {
      try {
        const mmUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
          text
        )}&langpair=${encodeURIComponent(`${source}|${target}`)}&de=admin@vaibhavsilks.com`;
        const mmRes = await fetch(mmUrl, { signal: AbortSignal.timeout(5000) });
        if (mmRes.ok) {
          const mmData = (await mmRes.json()) as {
            responseStatus?: number;
            responseData?: { translatedText?: string };
          };
          if (mmData?.responseStatus !== 429 && mmData?.responseData?.translatedText) {
            translated = mmData.responseData.translatedText;
          }
        }
      } catch {
        // fall through
      }
    }

    if (!translated) {
      res.status(502).json({ error: 'All translation providers are temporarily rate-limited. Please try again in a moment.' });
      return;
    }

    translationCache.set(cacheKey, translated);
    res.json({ ok: true, text: translated });
  } catch (err) {
    next(err);
  }
});

// Translations: missing report + auto-register keys
router.post('/translations/scan', can('translations', 'create'), async (req: AuthRequest, res, next) => {
  try {
    const { keys } = z
      .object({
        keys: z.array(z.object({ namespace: z.string(), key: z.string(), defaultValue: z.string().optional() })),
      })
      .parse(req.body);

    let added = 0;
    for (const item of keys) {
      const fullKey = `${item.namespace}.${item.key}`;
      const exists = await Translation.findOne({ fullKey }).lean();
      if (!exists) {
        await Translation.create({
          namespace: item.namespace,
          key: item.key,
          fullKey,
          values: item.defaultValue ? { en: item.defaultValue } : {},
          status: item.defaultValue ? { en: 'draft' } : {},
        });
        added++;
      }
    }
    await recordAudit(req, 'scan', 'translations', `added:${added}`);
    res.json({ ok: true, added });
  } catch (err) {
    next(err);
  }
});

router.get('/translations/missing', can('translations', 'read'), async (_req, res, next) => {
  try {
    const [languages, rows] = await Promise.all([
      Language.find({ enabled: true }).select('code name').lean(),
      Translation.find().lean(),
    ]);
    const report = rows
      .map((r) => {
        const missing = languages.filter((l) => !r.values?.[l.code]).map((l) => l.code);
        return missing.length > 0 ? { fullKey: r.fullKey, missing } : null;
      })
      .filter(Boolean);
    res.json({ missingCount: report.length, items: report });
  } catch (err) {
    next(err);
  }
});

// Redirect bulk CSV import & 404 logs
router.post('/redirects/import-csv', can('redirects', 'create'), async (req: AuthRequest, res, next) => {
  try {
    const { csv } = z.object({ csv: z.string().min(1) }).parse(req.body);
    const lines = csv.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    let imported = 0;
    for (const line of lines) {
      const [fromPath, toPath = '', codeStr = '301'] = line.split(',').map((s) => s.trim());
      if (!fromPath || fromPath.toLowerCase() === 'frompath') continue;
      const statusCode = Number(codeStr) === 410 ? 410 : Number(codeStr) === 302 ? 302 : 301;
      await Redirect.findOneAndUpdate(
        { fromPath },
        { fromPath, toPath, statusCode, isActive: true },
        { upsert: true }
      );
      imported++;
    }
    await recordAudit(req, 'import_csv', 'redirects', `imported:${imported}`);
    res.json({ ok: true, imported });
  } catch (err) {
    next(err);
  }
});

router.get('/not-found-logs', can('redirects', 'read'), async (_req, res, next) => {
  try {
    const items = await NotFoundLog.find().sort({ hits: -1, lastSeenAt: -1 }).limit(200).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// Test send email template
router.post('/email-templates/:key/test', can('email-templates', 'update'), async (req, res, next) => {
  try {
    const { to, locale = 'en', variables = {} } = z
      .object({ to: z.string().email(), locale: z.string().optional(), variables: z.record(z.string(), z.unknown()).optional() })
      .parse(req.body);
    const tpl = await EmailTemplate.findOne({ key: req.params.key }).lean();
    if (!tpl) {
      res.status(404).json({ error: 'Template not found', code: 'NOT_FOUND' });
      return;
    }
    const fromRow = await Setting.findOne({ key: 'smtp.from' }).lean();
    const subject = renderSafeTemplate(tpl.subject[locale] || Object.values(tpl.subject)[0] || '', variables, false);
    const html = renderSafeTemplate(tpl.bodyHtml[locale] || Object.values(tpl.bodyHtml)[0] || '', variables, true);
    const result = await sendAndLogEmail({
      to,
      from: String(fromRow?.value || 'noreply@example.com'),
      subject: `[TEST] ${subject}`,
      html,
      templateKey: tpl.key,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Email logs, Audit logs & Audit revert
router.get('/email-logs', can('email-templates', 'read'), async (_req, res, next) => {
  try {
    const items = await EmailLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/audit', can('audit', 'read'), async (_req, res, next) => {
  try {
    const items = await AuditLog.find().sort({ createdAt: -1 }).limit(150).lean();
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

// Full JSON backup export/import
router.get('/backup/export', can('backup', 'export'), async (_req, res, next) => {
  try {
    const [
      settings,
      languages,
      translations,
      navigation,
      sectionTypes,
      pages,
      attributes,
      categories,
      products,
      finishedProducts,
      applications,
      certifications,
      forms,
      enquiryStatuses,
      emailTemplates,
      emailRules,
      redirects,
      roles,
    ] = await Promise.all([
      Setting.find({ isSecret: false }).lean(),
      Language.find().lean(),
      Translation.find().lean(),
      Navigation.find().lean(),
      SectionType.find().lean(),
      Page.find().lean(),
      AttributeDefinition.find().lean(),
      Category.find().lean(),
      Product.find().lean(),
      FinishedProduct.find().lean(),
      Application.find().lean(),
      Certification.find().lean(),
      FormDefinition.find().lean(),
      EnquiryStatus.find().lean(),
      EmailTemplate.find().lean(),
      EmailRule.find().lean(),
      Redirect.find().lean(),
      Role.find().lean(),
    ]);

    res.json({
      exportedAt: new Date().toISOString(),
      collections: {
        settings,
        languages,
        translations,
        navigation,
        sectionTypes,
        pages,
        attributes,
        categories,
        products,
        finishedProducts,
        applications,
        certifications,
        forms,
        enquiryStatuses,
        emailTemplates,
        emailRules,
        redirects,
        roles,
      },
    });
  } catch (err) {
    next(err);
  }
});

// OpenAPI Spec (admin only)
router.get('/docs.json', can('dashboard', 'read'), (_req, res) => {
  res.json({
    openapi: '3.0.3',
    info: { title: 'Vaibhav Silks Dynamic CMS API', version: '2.0.0' },
    paths: {
      '/api/v1/public/bootstrap': { get: { summary: 'Public locale bootstrap payload' } },
      '/api/v1/public/products': { get: { summary: 'Filterable product catalogue with dynamic facets' } },
      '/api/v1/enquiries': { post: { summary: 'Submit dynamic form payload' } },
      '/api/v1/auth/login': { post: { summary: 'Login with optional TOTP 2FA' } },
      '/api/v1/admin/schemas': { get: { summary: 'Schema descriptors for dynamic Admin UI' } },
      '/api/v1/admin/backup/export': { get: { summary: 'Export full CMS JSON backup' } },
    },
  });
});

export default router;
