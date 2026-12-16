import mongoose, { Document, Schema, Types } from 'mongoose';
import { LocalizedMap, PublishStatus, SeoFields, seoSchema, TranslationState } from './common';

export interface ProductImage {
  url: string;
  alt: LocalizedMap;
  kind: 'product' | 'texture' | 'drape';
}

export interface IProduct extends Document {
  slug: string;
  sku?: string;
  name: LocalizedMap;
  categories: Types.ObjectId[];
  applications: Types.ObjectId[];
  relatedProducts: Types.ObjectId[];
  images: ProductImage[];
  attributes: Record<string, unknown>;
  attributeTokens: string[];
  description: LocalizedMap;
  whatsappTemplate?: LocalizedMap;
  status: PublishStatus;
  publishedAt?: Date | null;
  scheduledAt?: Date | null;
  translationStatus: Record<string, TranslationState>;
  order: number;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<ProductImage>(
  {
    url: { type: String, required: true },
    alt: { type: Schema.Types.Mixed, default: () => ({}) },
    kind: { type: String, enum: ['product', 'texture', 'drape'], default: 'product' },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    sku: { type: String, trim: true },
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    applications: [{ type: Schema.Types.ObjectId, ref: 'Application' }],
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    images: { type: [productImageSchema], default: [] },
    attributes: { type: Schema.Types.Mixed, default: () => ({}) },
    attributeTokens: { type: [String], default: [] },
    description: { type: Schema.Types.Mixed, default: () => ({}) },
    whatsappTemplate: { type: Schema.Types.Mixed, default: () => ({}) },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    publishedAt: { type: Date, default: null },
    scheduledAt: { type: Date, default: null },
    translationStatus: { type: Schema.Types.Mixed, default: () => ({}) },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

productSchema.index({ categories: 1, status: 1, order: 1 });
productSchema.index({ applications: 1, status: 1 });
productSchema.index({ attributeTokens: 1, status: 1 });
productSchema.index({ status: 1, scheduledAt: 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
