import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema, SeoFields, seoSchema } from './common';

export interface ICategory extends Document {
  slug: string;
  localizedSlugs?: LocalizedText;
  name: LocalizedText;
  intro: LocalizedText;
  regionalParagraph: LocalizedText;
  heroImage: string;
  order: number;
  isPublished: boolean;
  translationStatus: {
    fr: 'draft' | 'reviewed' | 'approved';
    ar: 'draft' | 'reviewed' | 'approved';
    es: 'draft' | 'reviewed' | 'approved';
  };
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    localizedSlugs: { type: localizedTextSchema, default: () => ({}) },
    name: { type: localizedTextSchema, required: true },
    intro: { type: localizedTextSchema, default: () => ({}) },
    regionalParagraph: { type: localizedTextSchema, default: () => ({}) },
    heroImage: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true },
    translationStatus: {
      fr: { type: String, enum: ['draft', 'reviewed', 'approved'], default: 'draft' },
      ar: { type: String, enum: ['draft', 'reviewed', 'approved'], default: 'draft' },
      es: { type: String, enum: ['draft', 'reviewed', 'approved'], default: 'draft' },
    },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

categorySchema.index({ order: 1, isPublished: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
