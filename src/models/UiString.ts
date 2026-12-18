import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface IUiString extends Document {
  key: string;
  values: LocalizedMap;
  updatedAt: Date;
}

const uiStringSchema = new Schema<IUiString>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    values: { type: Schema.Types.Mixed, default: () => ({}) },
  },
  { timestamps: true }
);

export const UiString = mongoose.model<IUiString>('UiString', uiStringSchema);
