import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface NavItemNode {
  id: string;
  label: LocalizedMap;
  href: string;
  type: 'page' | 'category' | 'finished' | 'application' | 'custom';
  openInNewTab?: boolean;
  visible: boolean;
  order: number;
  children?: NavItemNode[];
}

export interface FooterColumn {
  id: string;
  title: LocalizedMap;
  order: number;
  items: NavItemNode[];
}

export interface INavigation extends Document {
  location: 'header' | 'footer' | 'mobile';
  items: NavItemNode[];
  columns: FooterColumn[];
  updatedAt: Date;
}

const navigationSchema = new Schema<INavigation>(
  {
    location: { type: String, enum: ['header', 'footer', 'mobile'], required: true, unique: true },
    items: { type: Schema.Types.Mixed, default: [] },
    columns: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

export const Navigation = mongoose.model<INavigation>('Navigation', navigationSchema);
