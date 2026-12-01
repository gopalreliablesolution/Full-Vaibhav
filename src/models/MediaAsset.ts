import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema } from './common';

export interface IMediaAsset extends Document {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  alt: LocalizedText;
  folder: string;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<IMediaAsset>(
  {
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    url: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    alt: { type: localizedTextSchema, default: () => ({}) },
    folder: { type: String, default: 'general' },
  },
  { timestamps: true }
);

export const MediaAsset = mongoose.model<IMediaAsset>('MediaAsset', mediaAssetSchema);
