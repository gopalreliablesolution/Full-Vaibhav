import { Schema } from 'mongoose';

export type LocaleCode = 'en' | 'fr' | 'ar' | 'es' | 'pt';

export interface LocalizedText {
  en: string;
  fr?: string;
  ar?: string;
  es?: string;
  pt?: string;
}

export interface SeoFields {
  title?: LocalizedText;
  metaDescription?: LocalizedText;
  h1?: LocalizedText;
  canonical?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export const localizedTextSchema = new Schema<LocalizedText>(
  {
    en: { type: String, default: '' },
    fr: { type: String, default: '' },
    ar: { type: String, default: '' },
    es: { type: String, default: '' },
    pt: { type: String, default: '' },
  },
  { _id: false }
);

export const seoSchema = new Schema<SeoFields>(
  {
    title: { type: localizedTextSchema, default: () => ({}) },
    metaDescription: { type: localizedTextSchema, default: () => ({}) },
    h1: { type: localizedTextSchema, default: () => ({}) },
    canonical: { type: String, default: '' },
    ogImage: { type: String, default: '' },
    noIndex: { type: Boolean, default: false },
  },
  { _id: false }
);
