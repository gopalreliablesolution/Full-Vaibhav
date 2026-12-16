import nodemailer from 'nodemailer';
import { EmailLog } from '../models/EmailLog';
import { EmailRule } from '../models/EmailRule';
import { EmailTemplate } from '../models/EmailTemplate';
import { IFormSubmission } from '../models/FormSubmission';
import { Setting } from '../models/Setting';
import { decryptSecret, renderSafeTemplate } from '../utils/crypto';

async function getSmtpConfig() {
  const rows = await Setting.find({ group: 'smtp' }).lean();
  const map: Record<string, unknown> = {};
  for (const r of rows) {
    map[r.key] = r.isSecret && typeof r.value === 'string' ? decryptSecret(r.value) : r.value;
  }
  return {
    host: String(map['smtp.host'] || ''),
    port: Number(map['smtp.port'] || 587),
    secure: Boolean(map['smtp.secure']),
    user: String(map['smtp.user'] || ''),
    pass: String(map['smtp.pass'] || ''),
    defaultFrom: String(map['smtp.from'] || ''),
    defaultReplyTo: String(map['smtp.replyTo'] || ''),
  };
}

async function createTransporter() {
  const cfg = await getSmtpConfig();
  if (!cfg.host || !cfg.user) {
    return { transporter: null, cfg };
  }
  return {
    transporter: nodemailer.createTransport({
      host: cfg.host,
      port: cfg.port,
      secure: cfg.secure,
      auth: { user: cfg.user, pass: cfg.pass },
    }),
    cfg,
  };
}

export async function sendAndLogEmail(params: {
  submissionId?: IFormSubmission['_id'];
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  html: string;
  templateKey?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const log = await EmailLog.create({
    submissionId: params.submissionId,
    to: params.to,
    from: params.from,
    replyTo: params.replyTo,
    subject: params.subject,
    templateKey: params.templateKey,
    status: 'queued',
    attempts: 1,
  });

  const { transporter } = await createTransporter();
  if (!transporter) {
    log.status = 'failed';
    log.error = 'SMTP not configured in Settings';
    await log.save();
    return { ok: false, error: log.error };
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
    return { ok: true };
  } catch (err) {
    log.status = 'failed';
    log.error = err instanceof Error ? err.message : 'Unknown SMTP error';
    await log.save();
    return { ok: false, error: log.error };
  }
}

export async function dispatchSubmissionEmails(submission: IFormSubmission): Promise<void> {
  const rules = await EmailRule.find({
    event: 'form_submitted',
    enabled: true,
    $or: [{ formSlug: '' }, { formSlug: submission.formSlug }],
  })
    .sort({ order: 1 })
    .lean();

  const { cfg } = await createTransporter();
  const locale = submission.locale || 'en';

  const vars: Record<string, unknown> = {
    referenceNumber: submission.referenceNumber,
    formSlug: submission.formSlug,
    statusKey: submission.statusKey,
    ...submission.payload,
  };

  for (const rule of rules) {
    const template = await EmailTemplate.findOne({ key: rule.templateKey, enabled: true }).lean();
    if (!template) continue;

    const subjectTpl = template.subject[locale] || Object.values(template.subject)[0] || '';
    const bodyTpl = template.bodyHtml[locale] || Object.values(template.bodyHtml)[0] || '';
    if (!subjectTpl && !bodyTpl) continue;

    const subject = renderSafeTemplate(subjectTpl, vars, false);
    const html = renderSafeTemplate(bodyTpl, vars, true);

    const recipients: string[] = [...rule.recipients];
    if (rule.sendToSubmitter) {
      const submitterEmail = String(submission.payload[rule.submitterEmailField || 'email'] || '').trim();
      if (submitterEmail) recipients.push(submitterEmail);
    }

    const to = recipients.filter(Boolean).join(', ');
    if (!to) continue;

    const from = rule.fromAddress || cfg.defaultFrom;
    const replyTo = rule.replyTo || cfg.defaultReplyTo || undefined;

    await sendAndLogEmail({
      submissionId: submission._id,
      to,
      from,
      replyTo,
      subject,
      html,
      templateKey: template.key,
    });
  }
}
