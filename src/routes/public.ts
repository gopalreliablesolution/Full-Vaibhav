import { Router } from 'express';
import { Application } from '../models/Application';
import { AttributeDefinition } from '../models/AttributeDefinition';
import { Category } from '../models/Category';
import { Certification } from '../models/Certification';
import { FinishedProduct } from '../models/FinishedProduct';
import { FormDefinition } from '../models/FormDefinition';
import { Language } from '../models/Language';
import { Navigation } from '../models/Navigation';
import { NotFoundLog } from '../models/NotFoundLog';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Redirect } from '../models/Redirect';
import { Setting } from '../models/Setting';
import { Translation } from '../models/Translation';
import { escapeRegex, verifyPreviewToken } from '../utils/crypto';

const router = Router();

function publishedFilter() {
  const now = new Date();
  return {
    status: 'published',
    visible: { $ne: false },
    $and: [
      { $or: [{ deletedAt: null }, { deletedAt: { $exists: false } }] },
      { $or: [{ scheduledAt: null }, { scheduledAt: { $exists: false } }, { scheduledAt: { $lte: now } }] },
      { $or: [{ publishAt: null }, { publishAt: { $exists: false } }, { publishAt: { $lte: now } }] },
      { $or: [{ unpublishAt: null }, { unpublishAt: { $exists: false } }, { unpublishAt: { $gt: now } }] },
    ],
  };
}

function hasLocaleValue(map: Record<string, string> | undefined, locale: string): boolean {
  if (!locale) return true;
  if (!map || typeof map !== 'object') return false;
  return typeof map[locale] === 'string' && map[locale].trim().length > 0;
}

function buildPublicSettingsMap(rows: Array<{ key: string; value: unknown; group: string }>) {
  const flat: Record<string, unknown> = {};
  const grouped: Record<string, Record<string, unknown>> = {};
  for (const r of rows) {
    flat[r.key] = r.value;
    if (!grouped[r.group]) grouped[r.group] = {};
    grouped[r.group][r.key] = r.value;
  }
  return { flat, grouped };
}

router.get('/bootstrap', async (req, res, next) => {
  try {
    const requestedLocale = typeof req.query.locale === 'string' ? req.query.locale.trim().toLowerCase() : '';

    const [
      languages,
      settingRows,
      translationRows,
      navRows,
      categories,
      finishedProducts,
      applications,
      certifications,
      enquiryForm,
    ] = await Promise.all([
      Language.find({ enabled: true }).sort({ order: 1 }).lean(),
      Setting.find({ isPublic: true, isSecret: false }).sort({ order: 1 }).lean(),
      Translation.find().lean(),
      Navigation.find().lean(),
      Category.find(publishedFilter()).sort({ order: 1 }).lean(),
      FinishedProduct.find(publishedFilter()).sort({ order: 1 }).lean(),
      Application.find(publishedFilter()).sort({ order: 1 }).lean(),
      Certification.find({ proofVerified: true, visible: true }).sort({ order: 1 }).lean(),
      FormDefinition.findOne({ slug: 'b2b-enquiry', isActive: true }).lean(),
    ]);

    const defaultLang = languages.find((l) => l.isDefault) || languages[0] || null;
    const activeLang =
      languages.find((l) => l.code === requestedLocale) || defaultLang;
    const locale = activeLang?.code || '';
    const fallbackLocale = defaultLang?.code || '';

    const translations: Record<string, string> = {};
    for (const row of translationRows) {
      const val = locale && typeof row.values?.[locale] === 'string' ? row.values[locale].trim() : '';
      if (val) translations[row.fullKey] = val;
    }

    const navigation: Record<string, unknown> = {};
    for (const nav of navRows) {
      navigation[nav.location] = nav;
    }

    const { flat: settings, grouped: settingsByGroup } = buildPublicSettingsMap(settingRows);

    res.json({
      locale,
      fallbackLocale,
      activeLanguage: activeLang,
      languages,
      settings,
      settingsByGroup,
      translations,
      navigation,
      categories,
      finishedProducts,
      applications,
      certifications,
      enquiryForm,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:slug', async (req, res, next) => {
  try {
    const reqLocale = typeof req.query.locale === 'string' ? req.query.locale.trim().toLowerCase() : '';
    const page = await Page.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...publishedFilter(),
    }).lean();
    if (!page || (reqLocale && !hasLocaleValue(page.title, reqLocale))) {
      res.status(404).json({ error: 'Page not found', code: 'NOT_FOUND' });
      return;
    }
    res.json({ page });
  } catch (err) {
    next(err);
  }
});

router.get('/preview', async (req, res, next) => {
  try {
    const entity = String(req.query.entity || '');
    const slug = String(req.query.slug || '');
    const token = String(req.query.token || '');
    const exp = Number(req.query.exp || 0);

    if (!verifyPreviewToken(entity, slug, token, exp)) {
      res.status(403).json({ error: 'Invalid or expired preview token', code: 'FORBIDDEN' });
      return;
    }

    let doc: unknown = null;
    if (entity === 'pages') doc = await Page.findOne({ slug }).lean();
    else if (entity === 'categories') doc = await Category.findOne({ slug }).lean();
    else if (entity === 'products') doc = await Product.findOne({ slug }).lean();
    else if (entity === 'finished-products') doc = await FinishedProduct.findOne({ slug }).lean();
    else if (entity === 'applications') doc = await Application.findOne({ slug }).lean();

    if (!doc) {
      res.status(404).json({ error: 'Preview item not found', code: 'NOT_FOUND' });
      return;
    }
    res.json({ entity, item: doc });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find(publishedFilter()).sort({ order: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get('/categories/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...publishedFilter(),
    }).lean();
    if (!category) {
      res.status(404).json({ error: 'Category not found', code: 'NOT_FOUND' });
      return;
    }
    const products = await Product.find({
      categories: category._id,
      ...publishedFilter(),
    })
      .sort({ order: 1 })
      .lean();
    res.json({ category, products });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 24)));
    const categorySlug = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const appSlug = typeof req.query.application === 'string' ? req.query.application.trim() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const filter: Record<string, unknown> = { ...publishedFilter() };

    if (categorySlug) {
      const cat = await Category.findOne({ slug: categorySlug }).select('_id').lean();
      if (cat) filter.categories = cat._id;
    }
    if (appSlug) {
      const app = await Application.findOne({ slug: appSlug }).select('_id').lean();
      if (app) filter.applications = app._id;
    }
    if (q) {
      const rx = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { slug: rx },
        { sku: rx },
        { attributeTokens: rx },
        { 'name.en': rx },
        { 'name.fr': rx },
        { 'name.ar': rx },
        { 'name.es': rx },
      ];
    }

    // Dynamic attribute filters: ?attr_gsm=60&attr_finish=Solid+Dyed
    const attrDefs = await AttributeDefinition.find({ filterable: true }).sort({ order: 1 }).lean();
    const tokenFilters: string[] = [];
    for (const def of attrDefs) {
      const val = req.query[`attr_${def.key}`];
      if (typeof val === 'string' && val.trim()) {
        tokenFilters.push(`${def.key}:${val.trim().toLowerCase()}`);
      }
    }
    if (tokenFilters.length > 0) {
      filter.attributeTokens = { $all: tokenFilters };
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categories', 'slug name')
        .populate('applications', 'slug name kind')
        .sort({ order: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    // Compute dynamic facets from matching attributeTokens
    const allInScope = await Product.find(
      categorySlug && filter.categories
        ? { categories: filter.categories, ...publishedFilter() }
        : publishedFilter()
    )
      .select('attributes')
      .lean();

    const facets = attrDefs.map((def) => {
      const counts = new Map<string, number>();
      for (const prod of allInScope) {
        const raw = prod.attributes?.[def.key];
        const vals = Array.isArray(raw) ? raw : raw !== undefined && raw !== '' ? [raw] : [];
        for (const v of vals) {
          const s = String(v).trim();
          if (s) counts.set(s, (counts.get(s) || 0) + 1);
        }
      }
      return {
        key: def.key,
        label: def.label,
        type: def.type,
        unit: def.unit,
        values: Array.from(counts.entries()).map(([value, count]) => ({ value, count })),
      };
    });

    res.json({
      products,
      facets,
      attributes: attrDefs,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...publishedFilter(),
    })
      .populate('categories', 'slug name')
      .populate('applications', 'slug name kind')
      .populate('relatedProducts', 'slug name images attributes')
      .lean();
    if (!product) {
      res.status(404).json({ error: 'Product not found', code: 'NOT_FOUND' });
      return;
    }
    const attributes = await AttributeDefinition.find().sort({ order: 1 }).lean();
    res.json({ product, attributeDefinitions: attributes });
  } catch (err) {
    next(err);
  }
});

router.get('/finished-products', async (_req, res, next) => {
  try {
    const finishedProducts = await FinishedProduct.find(publishedFilter()).sort({ order: 1 }).lean();
    res.json({ finishedProducts });
  } catch (err) {
    next(err);
  }
});

router.get('/finished-products/:slug', async (req, res, next) => {
  try {
    const reqLocale = typeof req.query.locale === 'string' ? req.query.locale.trim().toLowerCase() : '';
    const item = await FinishedProduct.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...publishedFilter(),
    }).lean();
    if (!item || (reqLocale && !hasLocaleValue(item.name, reqLocale))) {
      res.status(404).json({ error: 'Finished product not found', code: 'NOT_FOUND' });
      return;
    }
    res.json({ finishedProduct: item, item });
  } catch (err) {
    next(err);
  }
});

router.get('/applications', async (req, res, next) => {
  try {
    const kind = req.query.kind as string | undefined;
    const filter: Record<string, unknown> = { ...publishedFilter() };
    if (kind === 'application' || kind === 'region') filter.kind = kind;
    const applications = await Application.find(filter).sort({ order: 1 }).lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

router.get('/applications/:slug', async (req, res, next) => {
  try {
    const reqLocale = typeof req.query.locale === 'string' ? req.query.locale.trim().toLowerCase() : '';
    const application = await Application.findOne({
      slug: String(req.params.slug).toLowerCase(),
      ...publishedFilter(),
    })
      .populate('linkedProducts', 'slug name images attributes')
      .lean();
    if (!application || (reqLocale && !hasLocaleValue(application.name, reqLocale))) {
      res.status(404).json({ error: 'Application not found', code: 'NOT_FOUND' });
      return;
    }
    res.json({ application, item: application });
  } catch (err) {
    next(err);
  }
});

router.get('/forms/:slug', async (req, res, next) => {
  try {
    const form = await FormDefinition.findOne({
      slug: String(req.params.slug).toLowerCase(),
      isActive: true,
    }).lean();
    if (!form) {
      res.status(404).json({ error: 'Form not found', code: 'NOT_FOUND' });
      return;
    }
    res.json({ form });
  } catch (err) {
    next(err);
  }
});

router.get('/redirects/resolve', async (req, res, next) => {
  try {
    const reqPath = String(req.query.path || '').trim();
    if (!reqPath) {
      res.json({ redirect: null });
      return;
    }
    const redirect = await Redirect.findOne({ fromPath: reqPath, isActive: true }).lean();
    if (redirect) {
      await Redirect.updateOne({ _id: redirect._id }, { $inc: { hits: 1 } });
    }
    res.json({ redirect });
  } catch (err) {
    next(err);
  }
});

router.post('/not-found', async (req, res, next) => {
  try {
    const reqPath = String(req.body?.path || '').trim().slice(0, 300);
    const referrer = String(req.body?.referrer || '').trim().slice(0, 300);
    if (!reqPath) {
      res.json({ ok: true });
      return;
    }
    await NotFoundLog.findOneAndUpdate(
      { path: reqPath },
      { $inc: { hits: 1 }, $set: { lastSeenAt: new Date(), lastReferrer: referrer } },
      { upsert: true }
    );
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.get('/sitemap-data', async (_req, res, next) => {
  try {
    const [pages, categories, products, finishedProducts, applications, languages] =
      await Promise.all([
        Page.find(publishedFilter()).select('slug title updatedAt seo').lean(),
        Category.find(publishedFilter()).select('slug name updatedAt seo').lean(),
        Product.find(publishedFilter()).select('slug name updatedAt categories seo').populate('categories', 'slug').lean(),
        FinishedProduct.find(publishedFilter()).select('slug name updatedAt seo').lean(),
        Application.find(publishedFilter()).select('slug name kind updatedAt seo').lean(),
        Language.find({ enabled: true }).select('code isDefault').lean(),
      ]);
    res.json({ pages, categories, products, finishedProducts, applications, languages });
  } catch (err) {
    next(err);
  }
});

export default router;
