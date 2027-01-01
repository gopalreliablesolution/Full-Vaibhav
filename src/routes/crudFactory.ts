import { Router } from 'express';
import { Document, Model, UpdateQuery } from 'mongoose';
import { ZodSchema } from 'zod';
import { AuthRequest, can } from '../middleware/auth';
import { AuditLog } from '../models/AuditLog';
import { ContentVersion } from '../models/ContentVersion';
import { triggerRevalidate } from '../services/revalidateService';
import { escapeRegex } from '../utils/crypto';

export interface CrudResourceConfig<T extends Document> {
  resource: string;
  model: Model<T>;
  schema: ZodSchema;
  defaultSort?: string;
  searchFields?: string[];
  revalidateTags?: string[];
  protectedSlugs?: Set<string>;
  beforeWrite?: (data: Record<string, unknown>) => Promise<Record<string, unknown>> | Record<string, unknown>;
}

export async function recordAudit(
  req: AuthRequest,
  action: string,
  entity: string,
  entityId?: string,
  before: Record<string, unknown> | null = null,
  after: Record<string, unknown> | null = null
): Promise<void> {
  await AuditLog.create({
    userId: req.user?.userId,
    userEmail: req.user?.email,
    action,
    entity,
    entityId,
    before,
    after,
    ip: req.ip,
  });
}

async function createVersionSnapshot(
  req: AuthRequest,
  entity: string,
  entityId: string,
  snapshot: Record<string, unknown>,
  note = ''
): Promise<void> {
  const latest = await ContentVersion.findOne({ entity, entityId })
    .sort({ version: -1 })
    .select('version')
    .lean();
  const nextVersion = (latest?.version || 0) + 1;
  await ContentVersion.create({
    entity,
    entityId,
    version: nextVersion,
    snapshot,
    createdBy: req.user?.userId,
    createdByEmail: req.user?.email || '',
    note,
  });
}

export function createResourceRouter<T extends Document>(cfg: CrudResourceConfig<T>): Router {
  const router = Router();
  const sortField = cfg.defaultSort || 'createdAt';
  const tags = cfg.revalidateTags || ['bootstrap', cfg.resource];

  router.get('/', can(cfg.resource, 'read'), async (req, res, next) => {
    try {
      const page = Math.max(1, Number(req.query.page || 1));
      const limit = Math.min(100, Math.max(1, Number(req.query.limit || 25)));
      const sortBy = typeof req.query.sortBy === 'string' ? req.query.sortBy : sortField;
      const sortDir = req.query.sortDir === 'desc' ? -1 : 1;
      const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
      const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

      const filter: Record<string, unknown> = {};
      if (status) filter.status = status;
      if (q && cfg.searchFields && cfg.searchFields.length > 0) {
        const rx = new RegExp(escapeRegex(q), 'i');
        filter.$or = cfg.searchFields.map((f) => ({ [f]: rx }));
      }

      const [items, total] = await Promise.all([
        cfg.model
          .find(filter)
          .sort({ [sortBy]: sortDir })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        cfg.model.countDocuments(filter),
      ]);

      res.json({
        items,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
      });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id', can(cfg.resource, 'read'), async (req, res, next) => {
    try {
      const item = await cfg.model.findById(req.params.id).lean();
      if (!item) {
        res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
        return;
      }
      res.json({ item });
    } catch (err) {
      next(err);
    }
  });

  router.post('/', can(cfg.resource, 'create'), async (req: AuthRequest, res, next) => {
    try {
      let data = cfg.schema.parse(req.body) as Record<string, unknown>;
      if (cfg.beforeWrite) data = await cfg.beforeWrite(data);

      if (data.status === 'published' && !data.publishedAt) {
        data.publishedAt = new Date();
      }

      const created = await cfg.model.create(data);
      const plain = created.toObject() as unknown as Record<string, unknown>;
      await Promise.all([
        createVersionSnapshot(req, cfg.resource, created.id, plain, 'Initial create'),
        recordAudit(req, 'create', cfg.resource, created.id, null, plain),
      ]);
      void triggerRevalidate(tags);
      res.status(201).json({ item: created });
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', can(cfg.resource, 'update'), async (req: AuthRequest, res, next) => {
    try {
      const existing = await cfg.model.findById(req.params.id).lean();
      if (!existing) {
        res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
        return;
      }

      let data = cfg.schema.parse(req.body) as Record<string, unknown>;
      const existingSlug = String((existing as Record<string, unknown>).slug || '');
      if (cfg.protectedSlugs?.has(existingSlug) && typeof data.slug === 'string' && data.slug !== existingSlug) {
        res.status(400).json({ error: `System page slug "/${existingSlug}" cannot be changed`, code: 'SYSTEM_PAGE_LOCKED' });
        return;
      }
      if (cfg.beforeWrite) data = await cfg.beforeWrite(data);
      if (data.status === 'published' && !(existing as Record<string, unknown>).publishedAt) {
        data.publishedAt = new Date();
      }

      const updated = await cfg.model.findByIdAndUpdate(req.params.id, data, {
        new: true,
        runValidators: true,
      });
      if (!updated) {
        res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
        return;
      }

      const plain = updated.toObject() as unknown as Record<string, unknown>;
      await Promise.all([
        createVersionSnapshot(req, cfg.resource, updated.id, plain, 'Updated'),
        recordAudit(req, 'update', cfg.resource, updated.id, existing as Record<string, unknown>, plain),
      ]);
      void triggerRevalidate(tags);
      res.json({ item: updated });
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', can(cfg.resource, 'delete'), async (req: AuthRequest, res, next) => {
    try {
      const target = await cfg.model.findById(req.params.id).lean();
      if (!target) {
        res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
        return;
      }
      const targetSlug = String((target as Record<string, unknown>).slug || '');
      if (cfg.protectedSlugs?.has(targetSlug)) {
        res.status(403).json({ error: `System page "/${targetSlug}" cannot be deleted`, code: 'SYSTEM_PAGE_PROTECTED' });
        return;
      }
      const existing = await cfg.model.findByIdAndDelete(req.params.id).lean();
      if (!existing) {
        res.status(404).json({ error: 'Not found', code: 'NOT_FOUND' });
        return;
      }
      await recordAudit(
        req,
        'delete',
        cfg.resource,
        String(req.params.id),
        existing as Record<string, unknown>,
        null
      );
      void triggerRevalidate(tags);
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  });

  router.post('/bulk', can(cfg.resource, 'update'), async (req: AuthRequest, res, next) => {
    try {
      const { action, ids } = req.body as { action?: string; ids?: string[] };
      if (!Array.isArray(ids) || ids.length === 0) {
        res.status(400).json({ error: 'No IDs provided', code: 'BAD_REQUEST' });
        return;
      }

      if (action === 'publish') {
        await cfg.model.updateMany(
          { _id: { $in: ids } },
          { $set: { status: 'published', publishedAt: new Date() } }
        );
      } else if (action === 'unpublish') {
        await cfg.model.updateMany({ _id: { $in: ids } }, { $set: { status: 'draft' } });
      } else if (action === 'delete') {
        await cfg.model.deleteMany({ _id: { $in: ids } });
      } else {
        res.status(400).json({ error: 'Unsupported bulk action', code: 'BAD_REQUEST' });
        return;
      }

      await recordAudit(req, `bulk_${action}`, cfg.resource, ids.join(','));
      void triggerRevalidate(tags);
      res.json({ ok: true, count: ids.length });
    } catch (err) {
      next(err);
    }
  });

  router.get('/:id/versions', can(cfg.resource, 'read'), async (req, res, next) => {
    try {
      const versions = await ContentVersion.find({
        entity: cfg.resource,
        entityId: String(req.params.id),
      })
        .sort({ version: -1 })
        .limit(30)
        .lean();
      res.json({ versions });
    } catch (err) {
      next(err);
    }
  });

  router.post('/:id/restore/:versionId', can(cfg.resource, 'update'), async (req: AuthRequest, res, next) => {
    try {
      const ver = await ContentVersion.findById(req.params.versionId).lean();
      if (!ver || ver.entity !== cfg.resource || ver.entityId !== String(req.params.id)) {
        res.status(404).json({ error: 'Version not found', code: 'NOT_FOUND' });
        return;
      }
      const snapshot = { ...ver.snapshot };
      delete snapshot._id;
      delete snapshot.createdAt;
      delete snapshot.updatedAt;
      const restored = await cfg.model.findByIdAndUpdate(
        req.params.id,
        snapshot as UpdateQuery<T>,
        { new: true }
      );
      await recordAudit(req, 'restore', cfg.resource, String(req.params.id));
      void triggerRevalidate(tags);
      res.json({ item: restored });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
