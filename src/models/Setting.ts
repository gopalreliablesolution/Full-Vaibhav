import mongoose, { Document, Schema } from 'mongoose';

export type SettingValueType = 'string' | 'number' | 'boolean' | 'json' | 'color' | 'image' | 'richtext';

export interface ISetting extends Document {
  group: string;
  key: string;
  label: string;
  description: string;
  valueType: SettingValueType;
  value: unknown;
  isSecret: boolean;
  isPublic: boolean;
  order: number;
  updatedAt: Date;
}

const settingSchema = new Schema<ISetting>(
  {
    group: { type: String, required: true, trim: true, lowercase: true },
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    valueType: {
      type: String,
      enum: ['string', 'number', 'boolean', 'json', 'color', 'image', 'richtext'],
      default: 'string',
    },
    value: { type: Schema.Types.Mixed, default: '' },
    isSecret: { type: Boolean, default: false },
    isPublic: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

settingSchema.index({ group: 1, order: 1 });
settingSchema.index({ isPublic: 1 });

export const Setting = mongoose.model<ISetting>('Setting', settingSchema);
