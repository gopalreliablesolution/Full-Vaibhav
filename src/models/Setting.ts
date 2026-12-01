import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema } from './common';

export interface ISetting extends Document {
  key: string;
  companyName: string;
  foundingYear: number;
  address: LocalizedText;
  phones: string[];
  whatsappNumber: string;
  whatsappDefaultMessage: LocalizedText;
  emails: {
    sales: string;
    info: string;
    owner: string;
  };
  mapPin: {
    lat: number;
    lng: number;
    embedUrl: string;
  };
  openingHours: LocalizedText;
  socialLinks: Array<{ platform: string; url: string }>;
  branding: {
    logoUrl: string;
    faviconUrl: string;
    ogImageUrl: string;
    primaryOrange: string;
    primaryBlue: string;
    deepNavy: string;
  };
  enabledLanguages: string[];
  defaultLanguage: string;
  analytics: {
    ga4Id: string;
    gscTag: string;
  };
  cataloguePdf: {
    url: LocalizedText;
    label: LocalizedText;
    version: string;
  };
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    companyName: { type: String, default: 'Vaibhav Silks' },
    foundingYear: { type: Number, default: 1990 },
    address: { type: localizedTextSchema, default: () => ({}) },
    phones: { type: [String], default: ['+91 8000123187'] },
    whatsappNumber: { type: String, default: '+918000123187' },
    whatsappDefaultMessage: { type: localizedTextSchema, default: () => ({}) },
    emails: {
      sales: { type: String, default: 'sales@vaibhavsilks.com' },
      info: { type: String, default: 'info@vaibhavsilks.com' },
      owner: { type: String, default: 'vaibhav@vaibhavsilks.com' },
    },
    mapPin: {
      lat: { type: Number, default: 21.186 },
      lng: { type: Number, default: 72.838 },
      embedUrl: { type: String, default: '' },
    },
    openingHours: { type: localizedTextSchema, default: () => ({}) },
    socialLinks: [{ platform: String, url: String }],
    branding: {
      logoUrl: { type: String, default: '/images/logo.svg' },
      faviconUrl: { type: String, default: '/favicon.ico' },
      ogImageUrl: { type: String, default: '/images/og-default.jpg' },
      primaryOrange: { type: String, default: '#E8821E' },
      primaryBlue: { type: String, default: '#1F6FB2' },
      deepNavy: { type: String, default: '#10304A' },
    },
    enabledLanguages: { type: [String], default: ['en', 'fr', 'ar', 'es'] },
    defaultLanguage: { type: String, default: 'en' },
    analytics: {
      ga4Id: { type: String, default: '' },
      gscTag: { type: String, default: '' },
    },
    cataloguePdf: {
      url: { type: localizedTextSchema, default: () => ({}) },
      label: { type: localizedTextSchema, default: () => ({}) },
      version: { type: String, default: '1.0' },
    },
  },
  { timestamps: true }
);

export const Setting = mongoose.model<ISetting>('Setting', settingSchema);
