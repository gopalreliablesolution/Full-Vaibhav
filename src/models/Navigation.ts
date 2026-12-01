import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema } from './common';

export interface INavigation extends Document {
  menu: 'header' | 'footer';
  items: Array<{
    label: LocalizedText;
    type: 'page' | 'category' | 'custom';
    href: string;
    order: number;
    visible: boolean;
  }>;
}

const navigationSchema = new Schema<INavigation>(
  {
    menu: { type: String, enum: ['header', 'footer'], required: true, unique: true },
    items: [
      {
        label: { type: localizedTextSchema, default: () => ({}) },
        type: { type: String, enum: ['page', 'category', 'custom'], default: 'page' },
        href: { type: String, required: true },
        order: { type: Number, default: 0 },
        visible: { type: Boolean, default: true },
      },
    ],
  },
  { timestamps: true }
);

export const Navigation = mongoose.model<INavigation>('Navigation', navigationSchema);
