import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface IEmailTemplate extends Document {
  key: string;
  name: string;
  description: string;
  subject: LocalizedMap;
  bodyHtml: LocalizedMap;
  variables: string[];
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const emailTemplateSchema = new Schema<IEmailTemplate>(
  {
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    subject: { type: Schema.Types.Mixed, default: () => ({}) },
    bodyHtml: { type: Schema.Types.Mixed, default: () => ({}) },
    variables: { type: [String], default: [] },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const EmailTemplate = mongoose.model<IEmailTemplate>('EmailTemplate', emailTemplateSchema);
