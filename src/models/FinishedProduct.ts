import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap, PublishStatus, SeoFields, seoSchema } from './common';

export interface IFinishedProduct extends Document {
  slug: string;
  name: LocalizedMap;
  intro: LocalizedMap;
  dimensions: LocalizedMap;
  fabricChoices: LocalizedMap;
  finishing: LocalizedMap;
  images: Array<{ url: string; alt: LocalizedMap }>;
  attributes: Record<string, unknown>;
  status: PublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  order: number;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const finishedProductSchema = new Schema<IFinishedProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    intro: { type: Schema.Types.Mixed, default: () => ({}) },
    dimensions: { type: Schema.Types.Mixed, default: () => ({}) },
    fabricChoices: { type: Schema.Types.Mixed, default: () => ({}) },
    finishing: { type: Schema.Types.Mixed, default: () => ({}) },
    images: { type: Schema.Types.Mixed, default: [] },
    attributes: { type: Schema.Types.Mixed, default: () => ({}) },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

finishedProductSchema.index({ status: 1, order: 1 });

export const FinishedProduct = mongoose.model<IFinishedProduct>(
  'FinishedProduct',
  finishedProductSchema
);
