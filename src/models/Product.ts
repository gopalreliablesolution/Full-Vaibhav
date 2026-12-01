import mongoose, { Document, Schema, Types } from 'mongoose';
import { LocalizedText, localizedTextSchema, SeoFields, seoSchema } from './common';

export interface ProductImage {
  url: string;
  alt: LocalizedText;
  kind: 'product' | 'texture' | 'drape';
}

export interface ProductSpecs {
  composition: LocalizedText;
  gsm: string;
  gsmNumeric?: number;
  width: string;
  weave: LocalizedText;
  finish: LocalizedText;
  colours: LocalizedText;
  packing: LocalizedText;
  moq: LocalizedText;
}

export interface IProduct extends Document {
  slug: string;
  sku?: string;
  name: LocalizedText;
  categories: Types.ObjectId[];
  images: ProductImage[];
  specs: ProductSpecs;
  applications: Types.ObjectId[];
  description: LocalizedText;
  relatedProducts: Types.ObjectId[];
  whatsappTemplate?: LocalizedText;
  isPublished: boolean;
  order: number;
  seo: SeoFields;
  createdAt: Date;
  updatedAt: Date;
}

const productImageSchema = new Schema<ProductImage>(
  {
    url: { type: String, required: true },
    alt: { type: localizedTextSchema, default: () => ({}) },
    kind: { type: String, enum: ['product', 'texture', 'drape'], default: 'product' },
  },
  { _id: false }
);

const productSchema = new Schema<IProduct>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    sku: { type: String, trim: true },
    name: { type: localizedTextSchema, required: true },
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    images: { type: [productImageSchema], default: [] },
    specs: {
      composition: { type: localizedTextSchema, default: () => ({}) },
      gsm: { type: String, default: '' },
      gsmNumeric: { type: Number },
      width: { type: String, default: '' },
      weave: { type: localizedTextSchema, default: () => ({}) },
      finish: { type: localizedTextSchema, default: () => ({}) },
      colours: { type: localizedTextSchema, default: () => ({}) },
      packing: { type: localizedTextSchema, default: () => ({}) },
      moq: { type: localizedTextSchema, default: () => ({}) },
    },
    applications: [{ type: Schema.Types.ObjectId, ref: 'Application' }],
    description: { type: localizedTextSchema, default: () => ({}) },
    relatedProducts: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    whatsappTemplate: { type: localizedTextSchema, default: () => ({}) },
    isPublished: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    seo: { type: seoSchema, default: () => ({}) },
  },
  { timestamps: true }
);

productSchema.index({ categories: 1, isPublished: 1, order: 1 });
productSchema.index({ 'specs.gsmNumeric': 1, 'specs.width': 1 });

export const Product = mongoose.model<IProduct>('Product', productSchema);
