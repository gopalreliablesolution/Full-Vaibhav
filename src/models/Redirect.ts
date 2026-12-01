import mongoose, { Document, Schema } from 'mongoose';

export interface IRedirect extends Document {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 410;
  hits: number;
  isActive: boolean;
  note?: string;
  createdAt: Date;
  updatedAt: Date;
}

const redirectSchema = new Schema<IRedirect>(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, default: '', trim: true },
    statusCode: { type: Number, enum: [301, 410], default: 301 },
    hits: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Redirect = mongoose.model<IRedirect>('Redirect', redirectSchema);
