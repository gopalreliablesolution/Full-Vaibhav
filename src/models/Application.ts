import mongoose, { Document, Schema, Types } from 'mongoose';
import { LocalizedText, localizedTextSchema, SeoFields, seoSchema } from './common';

export interface IApplication extends Document {
  slug: string;
  kind: 'application' | 'region';
  name: LocalizedText;
  summary: LocalizedText;
  contentBlocks: Array<{
    key: string;
    heading: LocalizedText;
    body: LocalizedText;
    image?: string;
  }>;
  linkedProducts: Types.ObjectId[];
  heroImage: string;
  order: number;
  isPublished: boolean;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    kind: { type: String, enum: ['application', 'region'], default: 'application' },
    name: { type: localizedTextSchema, required: true },
    summary: { type: localizedTextSchema, default: () => ({}) },
    contentBlocks: [
      {
        key: { type: String, required: true },
        heading: { type: localizedTextSchema, default: () => ({}) },
        body: { type: localizedTextSchema, default: () => ({}) },
        image: { type: String, default: '' },
      },
    ],
    linkedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    heroImage: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const Application = mongoose.model<IApplication>('Application', applicationSchema);
