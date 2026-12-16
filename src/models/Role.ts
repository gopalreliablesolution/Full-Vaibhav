import mongoose, { Document, Schema } from 'mongoose';

export type PermissionAction = 'read' | 'create' | 'update' | 'delete' | 'publish' | 'export';

export interface RolePermission {
  resource: string;
  actions: PermissionAction[];
}

export interface IRole extends Document {
  key: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: RolePermission[];
  createdAt: Date;
  updatedAt: Date;
}

const permissionSchema = new Schema<RolePermission>(
  {
    resource: { type: String, required: true, trim: true },
    actions: [{ type: String, enum: ['read', 'create', 'update', 'delete', 'publish', 'export'] }],
  },
  { _id: false }
);

const roleSchema = new Schema<IRole>(
  {
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    isSystem: { type: Boolean, default: false },
    permissions: { type: [permissionSchema], default: [] },
  },
  { timestamps: true }
);

export const Role = mongoose.model<IRole>('Role', roleSchema);
