import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  url: string;
  variants: Array<{ width: number; format: string; url: string }>;
  mimeType: string;
  size: number;
  width?: number;
  height?: number;
  folder: string;
  alt: LocalizedMap;
  focalPoint: { x: number; y: number };
  usedIn: Array<{ entity: string; entityId: string; label?: string }>;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    variants: { type: Schema.Types.Mixed, default: [] },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    folder: { type: String, default: 'general', trim: true },
    alt: { type: Schema.Types.Mixed, default: () => ({}) },
    focalPoint: {
      x: { type: Number, default: 50 },
      y: { type: Number, default: 50 },
    },
    usedIn: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

mediaAssetSchema.index({ folder: 1, createdAt: -1 });

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', mediaAssetSchema);
