import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema, SeoFields, seoSchema } from './common';

export interface IFinishedProduct extends Document {
  slug: string;
  name: LocalizedText;
  intro: LocalizedText;
  dimensions: LocalizedText;
  fabrics: LocalizedText;
  finishing: LocalizedText;
  packing: LocalizedText;
  moq: LocalizedText;
  images: Array<{ url: string; alt: LocalizedText }>;
  order: number;
  isPublished: boolean;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const finishedProductSchema = new Schema<IFinishedProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: localizedTextSchema, required: true },
    intro: { type: localizedTextSchema, default: () => ({}) },
    dimensions: { type: localizedTextSchema, default: () => ({}) },
    fabrics: { type: localizedTextSchema, default: () => ({}) },
    finishing: { type: localizedTextSchema, default: () => ({}) },
    packing: { type: localizedTextSchema, default: () => ({}) },
    moq: { type: localizedTextSchema, default: () => ({}) },
    images: [
      {
        url: { type: String, required: true },
        alt: { type: localizedTextSchema, default: () => ({}) },
      },
    ],
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const FinishedProduct = mongoose.model<IFinishedProduct>(
  'FinishedProduct',
  finishedProductSchema
);
