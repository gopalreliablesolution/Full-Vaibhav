import mongoose, { Document, Schema, Types } from 'mongoose';

export interface SubmissionNote {
  id: string;
  authorId?: Types.ObjectId;
  authorEmail?: string;
  body: string;
  createdAt: Date;
}

export interface IFormSubmission extends Document {
  referenceNumber: string;
  formSlug: string;
  payload: Record<string, unknown>;
  attachments: Array<{ filename: string; url: string; mimeType: string; size: number }>;
  productRef?: Types.ObjectId;
  locale: string;
  statusKey: string;
  assignedTo?: Types.ObjectId | null;
  tags: string[];
  notes: SubmissionNote[];
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const formSubmissionSchema = new Schema<IFormSubmission>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    formSlug: { type: String, required: true, trim: true, lowercase: true },
    payload: { type: Schema.Types.Mixed, default: () => ({}) },
    attachments: { type: Schema.Types.Mixed, default: [] },
    productRef: { type: Schema.Types.ObjectId, ref: 'Product' },
    locale: { type: String, default: '' },
    statusKey: { type: String, required: true, trim: true, lowercase: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    tags: { type: [String], default: [] },
    notes: { type: Schema.Types.Mixed, default: [] },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

formSubmissionSchema.index({ statusKey: 1, createdAt: -1 });
formSubmissionSchema.index({ formSlug: 1, createdAt: -1 });
formSubmissionSchema.index({ assignedTo: 1, statusKey: 1 });

export const FormSubmission = mongoose.model<IFormSubmission>(
  'FormSubmission',
  formSubmissionSchema
);
