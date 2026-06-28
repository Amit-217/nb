import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    empId: { type: String, required: true, unique: true, trim: true },

    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },

    mobile: { type: String, required: true, trim: true, match: /^\d{10}$/ },

    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    passwordHash: { type: String, required: true },

    role: {
      type: String,
      enum: ['SUPER_ADMIN', 'ADMIN', 'EMPLOYEE', 'SUPERVISOR'],
      required: true,
      default: 'EMPLOYEE',
    },

    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ isActive: 1 });

export default model('User', userSchema);
