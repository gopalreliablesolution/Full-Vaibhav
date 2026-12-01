import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IEmailLog extends Document {
  enquiryId?: Types.ObjectId;
  to: string;
  from: string;
  replyTo?: string;
  subject: string;
  status: 'queued' | 'sent' | 'failed';
  attempts: number;
  error?: string;
  sentAt?: Date;
  createdAt: Date;
}

const emailLogSchema = new Schema<IEmailLog>(
  {
    enquiryId: { type: Schema.Types.ObjectId, ref: 'Enquiry' },
    to: { type: String, required: true },
    from: { type: String, required: true },
    replyTo: { type: String },
    subject: { type: String, required: true },
    status: { type: String, enum: ['queued', 'sent', 'failed'], default: 'queued' },
    attempts: { type: Number, default: 0 },
    error: { type: String },
    sentAt: { type: Date },
  },
  { timestamps: true }
);

export const EmailLog = mongoose.model<IEmailLog>('EmailLog', emailLogSchema);
