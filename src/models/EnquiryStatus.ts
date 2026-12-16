import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface IEnquiryStatus extends Document {
  key: string;
  label: LocalizedMap;
  color: string;
  order: number;
  isDefault: boolean;
  isTerminal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const enquiryStatusSchema = new Schema<IEnquiryStatus>(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    label: { type: Schema.Types.Mixed, default: () => ({}) },
    color: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isDefault: { type: Boolean, default: false },
    isTerminal: { type: Boolean, default: false },
  },
  { timestamps: true }
);

enquiryStatusSchema.index({ order: 1 });

export const EnquiryStatus = mongoose.model<IEnquiryStatus>('EnquiryStatus', enquiryStatusSchema);
