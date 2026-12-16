import mongoose, { Document, Schema } from 'mongoose';

export interface ILanguage extends Document {
  code: string;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  flag: string;
  enabled: boolean;
  isDefault: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const languageSchema = new Schema<ILanguage>(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    nativeName: { type: String, required: true, trim: true },
    dir: { type: String, enum: ['ltr', 'rtl'], default: 'ltr' },
    flag: { type: String, default: '' },
    enabled: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

languageSchema.index({ enabled: 1, order: 1 });

export const Language = mongoose.model<ILanguage>('Language', languageSchema);
