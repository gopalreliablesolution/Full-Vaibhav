import { Router } from 'express';
import { Application } from '../models/Application';
import { Category } from '../models/Category';
import { Certification } from '../models/Certification';
import { FinishedProduct } from '../models/FinishedProduct';
import { Language } from '../models/Language';
import { Navigation } from '../models/Navigation';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Redirect } from '../models/Redirect';
import { Setting } from '../models/Setting';
import { UiString } from '../models/UiString';

const router = Router();

router.get('/settings', async (_req, res, next) => {
  try {
    const settings = await Setting.findOne({ key: 'global' }).lean();
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

router.get('/languages', async (_req, res, next) => {
  try {
    const languages = await Language.find({ enabled: true }).sort({ order: 1 }).lean();
    res.json({ languages });
  } catch (err) {
    next(err);
  }
});

router.get('/ui-strings/:locale', async (req, res, next) => {
  try {
    const locale = req.params.locale;
    const rows = await UiString.find().lean();
    const overrides: Record<string, string> = {};
    for (const row of rows) {
      const val = (row.values as unknown as Record<string, string>)?.[locale] || row.values?.en;
      if (val) overrides[row.key] = val;
    }
    res.json({ locale, overrides });
  } catch (err) {
    next(err);
  }
});

router.get('/navigation/:menu', async (req, res, next) => {
  try {
    const nav = await Navigation.findOne({ menu: req.params.menu }).lean();
    res.json({ navigation: nav });
  } catch (err) {
    next(err);
  }
});

router.get('/certifications', async (_req, res, next) => {
  try {
    const certifications = await Certification.find({
      proofVerified: true,
      visible: true,
    }).lean();
    res.json({ certifications });
  } catch (err) {
    next(err);
  }
});

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await Category.find({ isPublished: true }).sort({ order: 1 }).lean();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
});

router.get('/categories/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    const products = await Product.find({ categories: category._id, isPublished: true })
      .sort({ order: 1 })
      .lean();
    res.json({ category, products });
  } catch (err) {
    next(err);
  }
});

router.get('/products', async (req, res, next) => {
  try {
    const { category, width, gsmMin, gsmMax, q } = req.query;
    const filter: Record<string, unknown> = { isPublished: true };

    if (category && typeof category === 'string') {
      const cat = await Category.findOne({ slug: category }).select('_id');
      if (cat) filter.categories = cat._id;
    }
    if (width && typeof width === 'string') {
      filter['specs.width'] = new RegExp(width, 'i');
    }
    if (gsmMin || gsmMax) {
      filter['specs.gsmNumeric'] = {
        ...(gsmMin ? { $gte: Number(gsmMin) } : {}),
        ...(gsmMax ? { $lte: Number(gsmMax) } : {}),
      };
    }
    if (q && typeof q === 'string') {
      filter['name.en'] = new RegExp(q, 'i');
    }

    const products = await Product.find(filter)
      .populate('categories', 'slug name')
      .sort({ order: 1 })
      .lean();
    res.json({ products });
  } catch (err) {
    next(err);
  }
});

router.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug, isPublished: true })
      .populate('categories', 'slug name')
      .populate('applications', 'slug name kind')
      .populate('relatedProducts', 'slug name images specs')
      .lean();
    if (!product) {
      res.status(404).json({ error: 'Product not found' });
      return;
    }
    res.json({ product });
  } catch (err) {
    next(err);
  }
});

router.get('/finished-products', async (_req, res, next) => {
  try {
    const finishedProducts = await FinishedProduct.find({ isPublished: true })
      .sort({ order: 1 })
      .lean();
    res.json({ finishedProducts });
  } catch (err) {
    next(err);
  }
});

router.get('/finished-products/:slug', async (req, res, next) => {
  try {
    const item = await FinishedProduct.findOne({
      slug: req.params.slug,
      isPublished: true,
    }).lean();
    if (!item) {
      res.status(404).json({ error: 'Finished product not found' });
      return;
    }
    res.json({ finishedProduct: item });
  } catch (err) {
    next(err);
  }
});

router.get('/applications', async (req, res, next) => {
  try {
    const kind = req.query.kind as string | undefined;
    const filter: Record<string, unknown> = { isPublished: true };
    if (kind === 'application' || kind === 'region') {
      filter.kind = kind;
    }
    const applications = await Application.find(filter).sort({ order: 1 }).lean();
    res.json({ applications });
  } catch (err) {
    next(err);
  }
});

router.get('/applications/:slug', async (req, res, next) => {
  try {
    const application = await Application.findOne({
      slug: req.params.slug,
      isPublished: true,
    })
      .populate('linkedProducts', 'slug name images specs')
      .lean();
    if (!application) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    res.json({ application });
  } catch (err) {
    next(err);
  }
});

router.get('/pages/:slug', async (req, res, next) => {
  try {
    const page = await Page.findOne({ slug: req.params.slug, isPublished: true }).lean();
    if (!page) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }
    res.json({ page });
  } catch (err) {
    next(err);
  }
});

router.get('/sitemap-data', async (_req, res, next) => {
  try {
    const [categories, products, finishedProducts, applications, languages] = await Promise.all([
      Category.find({ isPublished: true }).select('slug updatedAt translationStatus').lean(),
      Product.find({ isPublished: true }).select('slug updatedAt').lean(),
      FinishedProduct.find({ isPublished: true }).select('slug updatedAt').lean(),
      Application.find({ isPublished: true }).select('slug kind updatedAt').lean(),
      Language.find({ enabled: true }).select('code').lean(),
    ]);
    res.json({ categories, products, finishedProducts, applications, languages });
  } catch (err) {
    next(err);
  }
});

router.get('/redirects/resolve', async (req, res, next) => {
  try {
    const path = String(req.query.path || '').trim();
    if (!path) {
      res.json({ redirect: null });
      return;
    }
    const redirect = await Redirect.findOne({ fromPath: path, isActive: true }).lean();
    if (redirect) {
      await Redirect.updateOne({ _id: redirect._id }, { $inc: { hits: 1 } });
    }
    res.json({ redirect });
  } catch (err) {
    next(err);
  }
});

export default router;
