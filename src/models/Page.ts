import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap, PublishStatus, SeoFields, seoSchema } from './common';

export interface PageSection {
  id: string;
  type: string;
  order: number;
  visible: boolean;
  scheduledAt?: Date | null;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
}

export interface IPage extends Document {
  slug: string;
  title: LocalizedMap;
  sections: PageSection[];
  status: PublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const pageSectionSchema = new Schema<PageSection>(
  {
    id: { type: String, required: true },
    type: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
    scheduledAt: { type: Date, default: null },
    content: { type: Schema.Types.Mixed, default: () => ({}) },
    settings: { type: Schema.Types.Mixed, default: () => ({}) },
  },
  { _id: false }
);

const pageSchema = new Schema<IPage>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: Schema.Types.Mixed, default: () => ({}) },
    sections: { type: [pageSectionSchema], default: [] },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

pageSchema.index({ slug: 1, status: 1 });
pageSchema.index({ status: 1, scheduledAt: 1 });

export const Page = mongoose.model<IPage>('Page', pageSchema);
