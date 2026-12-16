import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  roleKey: string;
  roleId?: Types.ObjectId;
  twoFactorEnabled: boolean;
  totpSecret: string;
  recoveryCodes: string[];
  isActive: boolean;
  lastLoginAt?: Date;
  passwordResetTokenHash?: string;
  passwordResetExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    roleKey: { type: String, required: true, lowercase: true, trim: true, default: 'editor' },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role' },
    twoFactorEnabled: { type: Boolean, default: false },
    totpSecret: { type: String, default: '' },
    recoveryCodes: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    passwordResetTokenHash: { type: String },
    passwordResetExpiresAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ roleKey: 1, isActive: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
