import mongoose, { Document, Schema, Types } from 'mongoose';
import { LocalizedMap, PublishStatus, SeoFields, seoSchema } from './common';

export interface IApplication extends Document {
  slug: string;
  kind: 'application' | 'region';
  name: LocalizedMap;
  intro: LocalizedMap;
  criteria: LocalizedMap;
  sections: Array<{ heading: LocalizedMap; body: LocalizedMap }>;
  heroImage: string;
  heroImageAlt: LocalizedMap;
  linkedProducts: Types.ObjectId[];
  status: PublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  order: number;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    kind: { type: String, enum: ['application', 'region'], default: 'application' },
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    intro: { type: Schema.Types.Mixed, default: () => ({}) },
    criteria: { type: Schema.Types.Mixed, default: () => ({}) },
    sections: { type: Schema.Types.Mixed, default: [] },
    heroImage: { type: String, default: '' },
    heroImageAlt: { type: Schema.Types.Mixed, default: () => ({}) },
    linkedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

applicationSchema.index({ kind: 1, status: 1, order: 1 });

export const Application = mongoose.model<IApplication>('Application', applicationSchema);
