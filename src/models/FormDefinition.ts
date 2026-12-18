import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export type FormFieldType =
  | 'text'
  | 'email'
  | 'tel'
  | 'number'
  | 'textarea'
  | 'select'
  | 'multiselect'
  | 'checkbox'
  | 'file';

export interface FormFieldOption {
  value: string;
  label: LocalizedMap;
}

export interface FormFieldDefinition {
  id: string;
  name: string;
  type: FormFieldType;
  label: LocalizedMap;
  placeholder?: LocalizedMap;
  helpText?: LocalizedMap;
  required: boolean;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    maxFileMb?: number;
    allowedExtensions?: string[];
  };
  options?: FormFieldOption[];
  conditional?: {
    field: string;
    equals: string;
  } | null;
  width?: 'full' | 'half';
  order: number;
  visible: boolean;
}

export interface IFormDefinition extends Document {
  slug: string;
  name: LocalizedMap;
  description: LocalizedMap;
  submitLabel: LocalizedMap;
  successMessage: LocalizedMap;
  redirectUrl: string;
  fields: FormFieldDefinition[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const formDefinitionSchema = new Schema<IFormDefinition>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    name: { type: Schema.Types.Mixed, default: () => ({}) },
    description: { type: Schema.Types.Mixed, default: () => ({}) },
    submitLabel: { type: Schema.Types.Mixed, default: () => ({}) },
    successMessage: { type: Schema.Types.Mixed, default: () => ({}) },
    redirectUrl: { type: String, default: '' },
    fields: { type: Schema.Types.Mixed, default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const FormDefinition = mongoose.model<IFormDefinition>(
  'FormDefinition',
  formDefinitionSchema
);
