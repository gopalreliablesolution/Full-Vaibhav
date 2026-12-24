import mongoose, { Document, Schema } from 'mongoose';
import { LocalizedMap } from './common';

export type AttributeType = 'text' | 'number' | 'select' | 'multiselect' | 'boolean';

export interface AttributeOption {
  value: string;
  label: LocalizedMap;
}

export interface IAttributeDefinition extends Document {
  key: string;
  label: LocalizedMap;
  type: AttributeType;
  unit: string;
  options: AttributeOption[];
  filterable: boolean;
  showOnCard: boolean;
  required: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

const attributeDefinitionSchema = new Schema<IAttributeDefinition>(
  {
    key: { type: String, required: true, unique: true, trim: true },
    label: { type: Schema.Types.Mixed, default: () => ({}) },
    type: {
      type: String,
      enum: ['text', 'number', 'select', 'multiselect', 'boolean'],
      default: 'text',
    },
    unit: { type: String, default: '' },
    options: { type: Schema.Types.Mixed, default: [] },
    filterable: { type: Boolean, default: true },
    showOnCard: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

attributeDefinitionSchema.index({ filterable: 1, order: 1 });
attributeDefinitionSchema.index({ order: 1 });

export const AttributeDefinition = mongoose.model<IAttributeDefinition>(
  'AttributeDefinition',
  attributeDefinitionSchema
);
