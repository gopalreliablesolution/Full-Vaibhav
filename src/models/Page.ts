import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema, SeoFields, seoSchema } from './common';

export interface IPage extends Document {
  slug: string;
  title: LocalizedText;
  sections: Array<{
    key: string;
    visible: boolean;
    order: number;
    heading: LocalizedText;
    subheading: LocalizedText;
    body: LocalizedText;
    ctaLabel: LocalizedText;
    ctaHref: string;
    mediaUrl?: string;
    items?: Array<Record<string, unknown>>;
  }>;
  isPublished: boolean;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const pageSchema = new Schema<IPage>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: localizedTextSchema, required: true },
    sections: [
      {
        key: { type: String, required: true },
        visible: { type: Boolean, default: true },
        order: { type: Number, default: 0 },
        heading: { type: localizedTextSchema, default: () => ({}) },
        subheading: { type: localizedTextSchema, default: () => ({}) },
        body: { type: localizedTextSchema, default: () => ({}) },
        ctaLabel: { type: localizedTextSchema, default: () => ({}) },
        ctaHref: { type: String, default: '' },
        mediaUrl: { type: String, default: '' },
        items: { type: [Schema.Types.Mixed], default: [] },
      },
    ],
    isPublished: { type: Boolean, default: true },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const Page = mongoose.model<IPage>('Page', pageSchema);
