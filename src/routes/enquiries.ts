import fs from 'fs';
import { Request, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import { upload } from '../middleware/upload';
import { nextSequence } from '../models/Counter';
import { EnquiryStatus } from '../models/EnquiryStatus';
import { FormDefinition, FormFieldDefinition } from '../models/FormDefinition';
import { FormSubmission } from '../models/FormSubmission';
import { dispatchSubmissionEmails } from '../services/emailService';
import { verifyUploadedFileSignature } from '../utils/magicBytes';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many submissions. Please try again shortly.', code: 'RATE_LIMITED' },
});

function validateDynamicPayload(
  fields: FormFieldDefinition[],
  body: Record<string, unknown>,
  hasFile: boolean
): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  for (const field of fields) {
    if (!field.visible || field.type === 'file') {
      if (field.visible && field.type === 'file' && field.required && !hasFile) {
        errors[field.name] = ['Required'];
      }
      continue;
    }

    if (field.conditional?.field) {
      const depVal = String(body[field.conditional.field] ?? '');
      if (depVal !== field.conditional.equals) continue;
    }

    const raw = body[field.name];
    const val = typeof raw === 'string' ? raw.trim() : raw;
    const isEmpty =
      val === undefined ||
      val === null ||
      val === '' ||
      (field.type === 'checkbox' && val !== true && val !== 'true' && val !== 'on');

    if (field.required && isEmpty) {
      errors[field.name] = ['Required'];
      continue;
    }

    if (!isEmpty && typeof val === 'string') {
      if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        errors[field.name] = ['Invalid email'];
      }
      if (field.validation?.minLength && val.length < field.validation.minLength) {
        errors[field.name] = [`Minimum ${field.validation.minLength} characters`];
      }
      if (field.validation?.maxLength && val.length > field.validation.maxLength) {
        errors[field.name] = [`Maximum ${field.validation.maxLength} characters`];
      }
      if (field.validation?.pattern) {
        const rx = new RegExp(field.validation.pattern);
        if (!rx.test(val)) {
          errors[field.name] = ['Invalid format'];
        }
      }
    }
  }
  return errors;
}

async function handleSubmission(req: Request, res: Response, formSlug: string) {
  const honeypot = typeof req.body?.honeypot === 'string' ? req.body.honeypot.trim() : '';
  if (honeypot.length > 0) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(200).json({ ok: true, referenceNumber: 'VS-FILTERED' });
    return;
  }

  if (req.file && !verifyUploadedFileSignature(req.file.path, req.file.mimetype)) {
    fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Uploaded file failed signature verification', code: 'INVALID_FILE' });
    return;
  }

  const formDef = await FormDefinition.findOne({ slug: formSlug, isActive: true }).lean();
  if (!formDef) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(404).json({ error: 'Form definition not found', code: 'NOT_FOUND' });
    return;
  }

  const bodyObj = (req.body || {}) as Record<string, unknown>;
  const fieldErrors = validateDynamicPayload(formDef.fields || [], bodyObj, Boolean(req.file));
  if (Object.keys(fieldErrors).length > 0) {
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(400).json({ error: 'Validation error', code: 'VALIDATION_ERROR', details: fieldErrors });
    return;
  }

  const allowedNames = new Set((formDef.fields || []).map((f) => f.name));
  const payload: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(bodyObj)) {
    if (allowedNames.has(k)) payload[k] = v;
  }

  const defaultStatus =
    (await EnquiryStatus.findOne({ isDefault: true }).lean()) ||
    (await EnquiryStatus.findOne().sort({ order: 1 }).lean());
  const statusKey = defaultStatus?.key || 'new';

  const year = new Date().getFullYear();
  const seq = await nextSequence(`submission-${year}`);
  const referenceNumber = `VS-${year}-${String(seq).padStart(5, '0')}`;

  const attachments = req.file
    ? [
        {
          filename: req.file.filename,
          url: `/uploads/${req.file.filename}`,
          mimeType: req.file.mimetype,
          size: req.file.size,
        },
      ]
    : [];

  const submission = await FormSubmission.create({
    referenceNumber,
    formSlug,
    payload,
    attachments,
    productRef: typeof bodyObj.productRef === 'string' && bodyObj.productRef ? bodyObj.productRef : undefined,
    locale: typeof bodyObj.language === 'string' ? bodyObj.language : '',
    statusKey,
    ipAddress: req.ip || '',
  });

  void dispatchSubmissionEmails(submission);

  res.status(201).json({
    ok: true,
    referenceNumber: submission.referenceNumber,
    submissionId: submission.id,
  });
}

router.post('/', enquiryLimiter, upload.single('attachment'), async (req, res, next) => {
  try {
    await handleSubmission(req, res, 'b2b-enquiry');
  } catch (err) {
    next(err);
  }
});

router.post('/:formSlug', enquiryLimiter, upload.single('attachment'), async (req, res, next) => {
  try {
    await handleSubmission(req, res, String(req.params.formSlug));
  } catch (err) {
    next(err);
  }
});

export default router;
