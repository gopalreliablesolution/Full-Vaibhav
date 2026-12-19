import mongoose, { Document, Schema } from 'mongoose';

export interface INotFoundLog extends Document {
  path: string;
  hits: number;
  lastReferrer: string;
  lastSeenAt: Date;
  createdAt: Date;
}

const notFoundLogSchema = new Schema<INotFoundLog>(
  {
    path: { type: String, required: true, unique: true, trim: true },
    hits: { type: Number, default: 1 },
    lastReferrer: { type: String, default: '' },
    lastSeenAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

notFoundLogSchema.index({ hits: -1, lastSeenAt: -1 });

export const NotFoundLog = mongoose.model<INotFoundLog>('NotFoundLog', notFoundLogSchema);
