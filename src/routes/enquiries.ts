import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { upload } from '../middleware/upload';
import { Enquiry } from '../models/Enquiry';
import { dispatchEnquiryEmails } from '../services/emailService';

const router = Router();

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: { error: 'Too many enquiries submitted. Please try again shortly or use WhatsApp.' },
});

const enquirySchema = z.object({
  companyName: z.string().min(2),
  contactPerson: z.string().min(2),
  country: z.string().min(2),
  email: z.string().email(),
  phoneWhatsapp: z.string().optional().default(''),
  businessType: z.string().optional().default('Importer'),
  requiredFabricQuality: z.string().min(2),
  requiredQuantity: z.string().min(1),
  gsm: z.string().optional().default(''),
  width: z.string().optional().default(''),
  colourDesign: z.string().optional().default(''),
  application: z.string().optional().default(''),
  destinationPort: z.string().optional().default(''),
  additionalRequirements: z.string().optional().default(''),
  productRef: z.string().optional(),
  language: z.string().optional().default('en'),
  honeypot: z.string().optional(),
});

function generateReferenceNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `VS-${year}-${rand}`;
}

router.post('/', enquiryLimiter, upload.single('attachment'), async (req, res, next) => {
  try {
    const parsed = enquirySchema.parse(req.body);

    // Basic spam honeypot check
    if (parsed.honeypot && parsed.honeypot.trim().length > 0) {
      res.status(200).json({ ok: true, referenceNumber: 'VS-FILTERED' });
      return;
    }

    const attachmentUrl = req.file ? `/uploads/${req.file.filename}` : '';
    const enquiry = await Enquiry.create({
      ...parsed,
      referenceNumber: generateReferenceNumber(),
      attachmentUrl,
      ipAddress: req.ip,
    });

    // Fire-and-forget email dispatch with DB logging
    void dispatchEnquiryEmails(enquiry);

    res.status(201).json({
      ok: true,
      referenceNumber: enquiry.referenceNumber,
      enquiryId: enquiry.id,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
