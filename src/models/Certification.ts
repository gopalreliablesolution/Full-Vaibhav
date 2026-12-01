import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedText, localizedTextSchema } from './common';

export interface ICertification extends Document {
  name: LocalizedText;
  issuer: string;
  certificateNumber: string;
  validFrom?: Date;
  validTo?: Date;
  proofUrl: string;
  proofVerified: boolean;
  visible: boolean;
}

const certificationSchema = new Schema<ICertification>(
  {
    name: { type: localizedTextSchema, required: true },
    issuer: { type: String, default: '' },
    certificateNumber: { type: String, default: '' },
    validFrom: { type: Date },
    validTo: { type: Date },
    proofUrl: { type: String, default: '' },
    proofVerified: { type: Boolean, default: false },
    visible: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Certification = mongoose.model<ICertification>('Certification', certificationSchema);
