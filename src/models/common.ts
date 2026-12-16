import { Schema } from 'mongoose';

export type LocalizedMap = Record<string, string>;
export type TranslationState = 'missing' | 'draft' | 'reviewed' | 'approved';
export type PublishStatus = 'draft' | 'published';

export interface SeoFields {
  title: LocalizedMap;
  description: LocalizedMap;
  ogImage?: string;
  canonical?: string;
  noIndex?: boolean;
}

export const seoSchema = new Schema<SeoFields>(
  {
    title: { type: Schema.Types.Mixed, default: () => ({}) },
    description: { type: Schema.Types.Mixed, default: () => ({}) },
    ogImage: { type: String, default: '' },
    canonical: { type: String, default: '' },
    noIndex: { type: Boolean, default: false },
  },
  { _id: false }
);
