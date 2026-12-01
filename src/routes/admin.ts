import { Document, Model } from 'mongoose';
import { Router } from 'express';
import { AuthRequest, requireAuth, requireRole } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { Application } from '../models/Application';
import { AuditLog } from '../models/AuditLog';
import { Category } from '../models/Category';
import { Certification } from '../models/Certification';
import { EmailLog } from '../models/EmailLog';
import { Enquiry } from '../models/Enquiry';
import { FinishedProduct } from '../models/FinishedProduct';
import { Language } from '../models/Language';
import { MediaAsset } from '../models/MediaAsset';
import { Navigation } from '../models/Navigation';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Redirect } from '../models/Redirect';
import { Setting } from '../models/Setting';
import { UiString } from '../models/UiString';
import { dispatchEnquiryEmails } from '../services/emailService';
import { generateImageVariants } from '../services/mediaService';
import { triggerRevalidate } from '../services/revalidateService';

const router = Router();
router.use(requireAuth);

async function recordAudit(req: AuthRequest, action: string, entity: string, entityId?: string) {
  await AuditLog.create({
    userId: req.user?.userId,
    userEmail: req.user?.email,
    action,
    entity,
    entityId,
    ip: req.ip,
  });
}

function mountCrud<T extends Document>(path: string, model: Model<T>, sortBy = 'createdAt') {
  router.get(`/${path}`, async (_req, res, next) => {
    try {
      const items = await model.find().sort({ [sortBy]: 1 }).lean();
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${path}`, requireRole('super_admin', 'editor'), async (req: AuthRequest, res, next) => {
    try {
      const created = await model.create(req.body);
      await recordAudit(req, 'create', path, created.id);
      void triggerRevalidate([path]);
      res.status(201).json({ item: created });
    } catch (err) {
      next(err);
    }
  });

  router.put(`/${path}/:id`, requireRole('super_admin', 'editor'), async (req: AuthRequest, res, next) => {
    try {
      const updated = await model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      await recordAudit(req, 'update', path, updated.id);
      void triggerRevalidate([path]);
      res.json({ item: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${path}/:id`, requireRole('super_admin'), async (req: AuthRequest, res, next) => {
    try {
      const deleted = await model.findByIdAndDelete(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      await recordAudit(req, 'delete', path, String(req.params.id));
      void triggerRevalidate([path]);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
}

mountCrud('categories', Category, 'order');
mountCrud('products', Product, 'order');
mountCrud('finished-products', FinishedProduct, 'order');
mountCrud('applications', Application, 'order');
mountCrud('pages', Page, 'slug');
mountCrud('redirects', Redirect, 'fromPath');
mountCrud('languages', Language, 'order');
mountCrud('ui-strings', UiString, 'key');
mountCrud('navigation', Navigation, 'menu');
mountCrud('certifications', Certification, 'createdAt');

// Dashboard summary
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [categories, products, finishedProducts, enquiries, newEnquiries, failedEmails] =
      await Promise.all([
        Category.countDocuments(),
        Product.countDocuments(),
        FinishedProduct.countDocuments(),
        Enquiry.countDocuments(),
        Enquiry.countDocuments({ status: 'new' }),
        EmailLog.countDocuments({ status: 'failed' }),
      ]);
    res.json({
      stats: { categories, products, finishedProducts, enquiries, newEnquiries, failedEmails },
    });
  } catch (err) {
    next(err);
  }
});

// Enquiries inbox, CSV export, detail & resend
router.get('/enquiries', async (req, res, next) => {
  try {
    const { status, q } = req.query;
    const filter: Record<string, unknown> = {};
    if (status && typeof status === 'string') filter.status = status;
    if (q && typeof q === 'string') {
      filter.$or = [
        { companyName: new RegExp(q, 'i') },
        { contactPerson: new RegExp(q, 'i') },
        { referenceNumber: new RegExp(q, 'i') },
        { email: new RegExp(q, 'i') },
      ];
    }
    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ enquiries });
  } catch (err) {
    next(err);
  }
});

router.get('/enquiries/export/csv', async (_req, res, next) => {
  try {
    const rows = await Enquiry.find().sort({ createdAt: -1 }).lean();
    const header =
      'Reference,Company,Contact,Country,Email,WhatsApp,BusinessType,Quality,Quantity,GSM,Width,Port,Status,CreatedAt\n';
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const body = rows
      .map((r) =>
        [
          r.referenceNumber,
          r.companyName,
          r.contactPerson,
          r.country,
          r.email,
          r.phoneWhatsapp,
          r.businessType,
          r.requiredFabricQuality,
          r.requiredQuantity,
          r.gsm,
          r.width,
          r.destinationPort,
          r.status,
          r.createdAt,
        ]
          .map(esc)
          .join(',')
      )
      .join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="vaibhav-silks-enquiries.csv"');
    res.send(header + body);
  } catch (err) {
    next(err);
  }
});

router.patch('/enquiries/:id', async (req: AuthRequest, res, next) => {
  try {
    const { status, notes } = req.body;
    const updated = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { ...(status ? { status } : {}), ...(notes !== undefined ? { notes } : {}) },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }
    await recordAudit(req, 'update', 'enquiries', updated.id);
    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/enquiries/:id/resend-email', async (req: AuthRequest, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }
    await dispatchEnquiryEmails(enquiry);
    await recordAudit(req, 'resend_email', 'enquiries', enquiry.id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Settings
router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await Setting.findOne({ key: 'global' }).lean();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', requireRole('super_admin', 'editor'), async (req: AuthRequest, res, next) => {
  try {
    const settings = await Setting.findOneAndUpdate(
      { key: 'global' },
      { ...req.body, key: 'global' },
      { new: true, upsert: true }
    );
    await recordAudit(req, 'update', 'settings', 'global');
    void triggerRevalidate(['settings']);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Media upload with Sharp WebP/AVIF variants
router.get('/media', async (_req, res, next) => {
  try {
    const media = await MediaAsset.find().sort({ createdAt: -1 }).lean();
    res.json({ media });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/media/upload',
  requireRole('super_admin', 'editor'),
  upload.single('file'),
  async (req: AuthRequest, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      const processed = await generateImageVariants(req.file.path, req.file.filename);
      const asset = await MediaAsset.create({
        filename: req.file.filename,
        originalName: req.file.originalname,
        url: `/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
        folder: String(req.body.folder || 'general'),
      });
      await recordAudit(req, 'upload', 'media', asset.id);
      res.status(201).json({ asset, variants: processed.variants });
    } catch (err) {
      next(err);
    }
  }
);

// Email delivery log & Audit log
router.get('/email-logs', async (_req, res, next) => {
  try {
    const logs = await EmailLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

router.get('/audit', requireRole('super_admin'), async (_req, res, next) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
