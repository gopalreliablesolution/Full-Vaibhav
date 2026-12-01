import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema } from './common';

export interface IUiString extends Document {
  key: string;
  values: LocalizedText;
}

const uiStringSchema = new Schema<IUiString>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    values: { type: localizedTextSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export const UiString = mongoose.model<IUiString>('UiString', uiStringSchema);
