import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IContentVersion extends Document {
  entity: string;
  entityId: string;
  version: number;
  snapshot: Record<string, unknown>;
  createdBy?: Types.ObjectId;
  createdByEmail?: string;
  note: string;
  createdAt: Date;
}

const contentVersionSchema = new Schema<IContentVersion>(
  {
    entity: { type: String, required: true, trim: true },
    entityId: { type: String, required: true, trim: true },
    version: { type: Number, required: true },
    snapshot: { type: Schema.Types.Mixed, required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    createdByEmail: { type: String, default: '' },
    note: { type: String, default: '' },
  },
  { timestamps: true }
);

contentVersionSchema.index({ entity: 1, entityId: 1, version: -1 });

export const ContentVersion = mongoose.model<IContentVersion>(
  'ContentVersion',
  contentVersionSchema
);
