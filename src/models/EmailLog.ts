import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IEmailLog extends Document {
  submissionId?: Types.ObjectId;
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  templateKey?: string;
  status: 'queued' | 'sent' | 'failed';
  attempts: number;
  error?: string;
  sentAt?: Date;
  createdAt: Date;
}

const emailLogSchema = new Schema<IEmailLog>(
  {
    submissionId: { type: Schema.Types.ObjectId, ref: 'FormSubmission' },
    to: { type: String, required: true },
    from: { type: String, required: true },
    replyTo: { type: String },
    subject: { type: String, required: true },
    templateKey: { type: String },
    status: { type: String, enum: ['queued', 'sent', 'failed'], default: 'queued' },
    attempts: { type: Number, default: 1 },
    error: { type: String },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

emailLogSchema.index({ submissionId: 1 });
emailLogSchema.index({ status: 1, createdAt: -1 });

export const EmailLog = mongoose.model<IEmailLog>('EmailLog', emailLogSchema);
