import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export interface ICertification extends Document {
  name: LocalizedMap;
  issuer: string;
  certificateNo: string;
  imageUrl: string;
  proofVerified: boolean;
  visible: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const certificationSchema = new Schema<ICertification>(
  {
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    issuer: { type: String, default: '' },
    certificateNo: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    proofVerified: { type: Boolean, default: false },
    visible: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

certificationSchema.index({ proofVerified: 1, visible: 1, order: 1 });

export const Certification = mongoose.model<ICertification>('Certification', certificationSchema);
