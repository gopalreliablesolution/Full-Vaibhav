import mongoose, { Document, Schema } from 'mongoose';

export interface ILanguage extends Document {
  code: string;
  name: string;
  nativeName: string;
  dir: 'ltr' | 'rtl';
  enabled: boolean;
  isDefault: boolean;
  order: number;
}

const languageSchema = new Schema<ILanguage>(
  {
    code: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true },
    nativeName: { type: String, required: true },
    dir: { type: String, enum: ['ltr', 'rtl'], default: 'ltr' },
    enabled: { type: Boolean, default: true },
    isDefault: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Language = mongoose.model<ILanguage>('Language', languageSchema);
