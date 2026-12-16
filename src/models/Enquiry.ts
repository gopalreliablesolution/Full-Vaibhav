import mongoose, { Document, Schema, Types } from 'mongoose';

export type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'closed';

export interface IEnquiry extends Document {
  referenceNumber: string;
  companyName: string;
  contactPerson: string;
  country: string;
  email: string;
  phoneWhatsapp?: string;
  businessType: string;
  requiredFabricQuality: string;
  requiredQuantity: string;
  gsm?: string;
  width?: string;
  colourDesign?: string;
  application?: string;
  destinationPort?: string;
  additionalRequirements?: string;
  attachmentUrl?: string;
  productRef?: Types.ObjectId;
  language: string;
  status: EnquiryStatus;
  notes: string;
  ipAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<IEnquiry>(
  {
    referenceNumber: { type: String, required: true, unique: true },
    companyName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phoneWhatsapp: { type: String, trim: true, default: '' },
    businessType: { type: String, default: 'Importer' },
    requiredFabricQuality: { type: String, required: true, trim: true },
    requiredQuantity: { type: String, required: true, trim: true },
    gsm: { type: String, default: '' },
    width: { type: String, default: '' },
    colourDesign: { type: String, default: '' },
    application: { type: String, default: '' },
    destinationPort: { type: String, default: '' },
    additionalRequirements: { type: String, default: '' },
    attachmentUrl: { type: String, default: '' },
    productRef: { type: Schema.Types.ObjectId, ref: 'Product' },
    language: { type: String, default: 'en' },
    status: {
      type: String,
      enum: ['new', 'in_review', 'quoted', 'closed'],
      default: 'new',
    },
    notes: { type: String, default: '' },
    ipAddress: { type: String, default: '' },
  },
  { timestamps: true }
);

enquirySchema.index({ status: 1, createdAt: -1 });

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', enquirySchema);
