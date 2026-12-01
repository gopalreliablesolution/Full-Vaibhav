import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { EmailLog } from '../models/EmailLog';
import { IEnquiry } from '../models/Enquiry';

function createTransporter() {
  if (!env.smtpHost || !env.smtpUser) {
    return null;
  }
  return nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpSecure,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass,
    },
  });
}

async function sendAndLog(params: {
  enquiryId?: IEnquiry['_id'];
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  html: string;
}): Promise<void> {
  const log = await EmailLog.create({
    enquiryId: params.enquiryId,
    to: params.to,
    from: params.from,
    replyTo: params.replyTo,
    subject: params.subject,
    status: 'queued',
    attempts: 1,
  });

  const transporter = createTransporter();
  if (!transporter) {
    log.status = 'failed';
    log.error = 'SMTP not configured in environment';
    await log.save();
    return;
  }

  try {
    await transporter.sendMail({
      from: params.from,
      to: params.to,
      replyTo: params.replyTo,
      subject: params.subject,
      html: params.html,
    });
    log.status = 'sent';
    log.sentAt = new Date();
    await log.save();
  } catch (err) {
    log.status = 'failed';
    log.error = err instanceof Error ? err.message : 'Unknown SMTP error';
    await log.save();
  }
}

export async function dispatchEnquiryEmails(enquiry: IEnquiry): Promise<void> {
  const internalHtml = `
    <h2>New B2B Enquiry: ${enquiry.referenceNumber}</h2>
    <p><strong>Company:</strong> ${enquiry.companyName}</p>
    <p><strong>Contact:</strong> ${enquiry.contactPerson}</p>
    <p><strong>Country:</strong> ${enquiry.country}</p>
    <p><strong>Email:</strong> ${enquiry.email}</p>
    <p><strong>Phone / WhatsApp:</strong> ${enquiry.phoneWhatsapp || 'N/A'}</p>
    <p><strong>Business Type:</strong> ${enquiry.businessType}</p>
    <p><strong>Fabric Quality:</strong> ${enquiry.requiredFabricQuality}</p>
    <p><strong>Quantity:</strong> ${enquiry.requiredQuantity}</p>
    <p><strong>GSM / Width:</strong> ${enquiry.gsm || '-'} / ${enquiry.width || '-'}</p>
    <p><strong>Destination Port:</strong> ${enquiry.destinationPort || '-'}</p>
    <p><strong>Additional Notes:</strong> ${enquiry.additionalRequirements || '-'}</p>
  `;

  // Notification to sales@ and vaibhav@
  await sendAndLog({
    enquiryId: enquiry._id,
    to: env.emailNotifyTo.join(', '),
    from: env.emailFromInfo,
    replyTo: enquiry.email,
    subject: `[${enquiry.referenceNumber}] New B2B Enquiry from ${enquiry.companyName} (${enquiry.country})`,
    html: internalHtml,
  });

  // Confirmation to customer from info@ with reply-to sales@
  const customerHtml = `
    <p>Dear ${enquiry.contactPerson},</p>
    <p>Thank you for contacting <strong>Vaibhav Silks</strong> (Surat, India).</p>
    <p>We have received your B2B requirement under reference <strong>${enquiry.referenceNumber}</strong> for <strong>${enquiry.requiredFabricQuality}</strong> (${enquiry.requiredQuantity}).</p>
    <p>Our export sales team will review your specifications and respond shortly. You may reply directly to this email or reach us on WhatsApp at +91 8000123187.</p>
    <p>Warm regards,<br/>Vaibhav Silks Export Team</p>
  `;

  await sendAndLog({
    enquiryId: enquiry._id,
    to: enquiry.email,
    from: env.emailFromInfo,
    replyTo: env.emailReplyTo,
    subject: `Vaibhav Silks — Enquiry Received (${enquiry.referenceNumber})`,
    html: customerHtml,
  });
}
