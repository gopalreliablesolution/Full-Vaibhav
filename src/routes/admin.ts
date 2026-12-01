import { Model, Document } from 'mongoose';
import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth';
import { upload } from '../middleware/upload';
import { Application } from '../models/Application';
import { Category } from '../models/Category';
import { EmailLog } from '../models/EmailLog';
import { Enquiry } from '../models/Enquiry';
import { FinishedProduct } from '../models/FinishedProduct';
import { MediaAsset } from '../models/MediaAsset';
import { Page } from '../models/Page';
import { Product } from '../models/Product';
import { Redirect } from '../models/Redirect';
import { Setting } from '../models/Setting';
import { dispatchEnquiryEmails } from '../services/emailService';

const router = Router();
router.use(requireAuth);

function mountCrud<T extends Document>(path: string, model: Model<T>, sortBy = 'createdAt') {
  router.get(`/${path}`, async (_req, res, next) => {
    try {
      const items = await model.find().sort({ [sortBy]: 1 }).lean();
      res.json({ items });
    } catch (err) {
      next(err);
    }
  });

  router.post(`/${path}`, requireRole('super_admin', 'editor'), async (req, res, next) => {
    try {
      const created = await model.create(req.body);
      res.status(201).json({ item: created });
    } catch (err) {
      next(err);
    }
  });

  router.put(`/${path}/:id`, requireRole('super_admin', 'editor'), async (req, res, next) => {
    try {
      const updated = await model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!updated) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.json({ item: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete(`/${path}/:id`, requireRole('super_admin'), async (req, res, next) => {
    try {
      const deleted = await model.findByIdAndDelete(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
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

// Dashboard summary
router.get('/dashboard', async (_req, res, next) => {
  try {
    const [categories, products, finishedProducts, enquiries, newEnquiries] = await Promise.all([
      Category.countDocuments(),
      Product.countDocuments(),
      FinishedProduct.countDocuments(),
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ status: 'new' }),
    ]);
    res.json({
      stats: { categories, products, finishedProducts, enquiries, newEnquiries },
    });
  } catch (err) {
    next(err);
  }
});

// Enquiries inbox & detail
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

router.patch('/enquiries/:id', async (req, res, next) => {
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
    res.json({ enquiry: updated });
  } catch (err) {
    next(err);
  }
});

router.post('/enquiries/:id/resend-email', async (req, res, next) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      res.status(404).json({ error: 'Enquiry not found' });
      return;
    }
    await dispatchEnquiryEmails(enquiry);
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

router.put('/settings', requireRole('super_admin', 'editor'), async (req, res, next) => {
  try {
    const settings = await Setting.findOneAndUpdate(
      { key: 'global' },
      { ...req.body, key: 'global' },
      { new: true, upsert: true }
    );
    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// Media upload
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
  async (req, res, next) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }
      const asset = await MediaAsset.create({
        filename: req.file.filename,
        originalName: req.file.originalname,
        url: `/uploads/${req.file.filename}`,
        mimeType: req.file.mimetype,
        size: req.file.size,
        folder: String(req.body.folder || 'general'),
      });
      res.status(201).json({ asset });
    } catch (err) {
      next(err);
    }
  }
);

// Email delivery log
router.get('/email-logs', async (_req, res, next) => {
  try {
    const logs = await EmailLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
