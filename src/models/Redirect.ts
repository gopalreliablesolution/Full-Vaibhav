import mongoose, { Document, Schema } from 'mongoose';

export interface IRedirect extends Document {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302 | 410;
  isActive: boolean;
  hits: number;
  createdAt: Date;
  updatedAt: Date;
}

const redirectSchema = new Schema<IRedirect>(
  {
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, trim: true, default: '' },
    statusCode: { type: Number, enum: [301, 302, 410], default: 301 },
    isActive: { type: Boolean, default: true },
    hits: { type: Number, default: 0 },
  },
  { timestamps: true }
);

redirectSchema.index({ fromPath: 1, isActive: 1 });

export const Redirect = mongoose.model<IRedirect>('Redirect', redirectSchema);
