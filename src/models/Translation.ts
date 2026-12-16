import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap, TranslationState } from './common';

export interface ITranslation extends Document {
  namespace: string;
  key: string;
  fullKey: string;
  values: LocalizedMap;
  status: Record<string, TranslationState>;
  createdAt: Date;
  updatedAt: Date;
}

const translationSchema = new Schema<ITranslation>(
  {
    namespace: { type: String, required: true, trim: true, default: 'common' },
    key: { type: String, required: true, trim: true },
    fullKey: { type: String, required: true, unique: true, trim: true },
    values: { type: Schema.Types.Mixed, default: () => ({}) },
    status: { type: Schema.Types.Mixed, default: () => ({}) },
  },
  { timestamps: true }
);

translationSchema.index({ namespace: 1, key: 1 });

export const Translation = mongoose.model<ITranslation>('Translation', translationSchema);
