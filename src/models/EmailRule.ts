import mongoose, { Document, Schema } from 'mongoose';

export interface IEmailRule extends Document {
  name: string;
  event: 'form_submitted' | 'status_changed';
  formSlug?: string;
  templateKey: string;
  fromAddress: string;
  replyTo: string;
  recipients: string[];
  sendToSubmitter: boolean;
  submitterEmailField: string;
  enabled: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const emailRuleSchema = new Schema<IEmailRule>(
  {
    name: { type: String, required: true, trim: true },
    event: { type: String, enum: ['form_submitted', 'status_changed'], default: 'form_submitted' },
    formSlug: { type: String, default: '' },
    templateKey: { type: String, required: true, trim: true },
    fromAddress: { type: String, default: '' },
    replyTo: { type: String, default: '' },
    recipients: { type: [String], default: [] },
    sendToSubmitter: { type: Boolean, default: false },
    submitterEmailField: { type: String, default: 'email' },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

emailRuleSchema.index({ event: 1, enabled: 1, order: 1 });

export const EmailRule = mongoose.model<IEmailRule>('EmailRule', emailRuleSchema);
