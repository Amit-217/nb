import mongoose from 'mongoose';

const { Schema, model, Types } = mongoose;

const otpSchema = new Schema(
  {
    userId: { type: Types.ObjectId, ref: 'User', required: true },

    otp: { type: String, required: true, match: /^\d{6}$/ },

    expiresAt: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export default model('Otp', otpSchema);
