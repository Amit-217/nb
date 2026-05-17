import mongoose from 'mongoose';

const { Schema, model, Types } = mongoose;

const refreshTokenSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: 'User',
      required: true,
    },

    token: {
      type: String,
      required: true,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    rememberMe: {
      type: Boolean,
      default: false,
    },

    userType: {
      type: String,
      enum: ['user', 'student'],
      default: 'user',
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Optional but recommended: auto delete expired tokens
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default model('RefreshToken', refreshTokenSchema);
