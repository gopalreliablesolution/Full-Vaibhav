import mongoose, { Document, Schema } from 'mongoose';

export interface SectionFieldSchema {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'richtext' | 'image' | 'link' | 'boolean' | 'number' | 'select' | 'repeater';
  localized?: boolean;
  required?: boolean;
  options?: Array<{ label: string; value: string }>;
  itemFields?: SectionFieldSchema[];
}

export interface ISectionType extends Document {
  type: string;
  name: string;
  description: string;
  fieldsSchema: SectionFieldSchema[];
  settingsSchema: SectionFieldSchema[];
  createdAt: Date;
  updatedAt: Date;
}

const sectionTypeSchema = new Schema<ISectionType>(
  {
    type: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    fieldsSchema: { type: Schema.Types.Mixed, default: [] },
    settingsSchema: { type: Schema.Types.Mixed, default: [] },
  },
  { timestamps: true }
);

export const SectionType = mongoose.model<ISectionType>('SectionType', sectionTypeSchema);
