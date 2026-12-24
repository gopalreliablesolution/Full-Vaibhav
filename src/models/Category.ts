import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap, PublishStatus, SeoFields, seoSchema, TranslationState } from './common';

export interface ICategory extends Document {
  slug: string;
  localizedSlugs?: LocalizedMap;
  name: LocalizedMap;
  intro: LocalizedMap;
  regionalParagraph: LocalizedMap;
  heroImage: string;
  heroImageAlt: LocalizedMap;
  order: number;
  status: PublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  translationStatus: Record<string, TranslationState>;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    localizedSlugs: { type: Schema.Types.Mixed, default: () => ({}) },
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    intro: { type: Schema.Types.Mixed, default: () => ({}) },
    regionalParagraph: { type: Schema.Types.Mixed, default: () => ({}) },
    heroImage: { type: String, default: '' },
    heroImageAlt: { type: Schema.Types.Mixed, default: () => ({}) },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    translationStatus: { type: Schema.Types.Mixed, default: () => ({}) },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

categorySchema.index({ status: 1, order: 1 });
categorySchema.index({ status: 1, scheduledAt: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
