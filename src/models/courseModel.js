import mongoose from "mongoose";

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      unique: true,
      index: true
    },

    courseName: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },

    level: {
      type: String,
      default: null
    },

    duration: {
      type: String,
      default: null
    },

    fees: {
      type: Number,
      default: 0,
      min: 0
    },

    isActive: {
      type: Boolean,
      default: true
    },

    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

courseSchema.index({ isDeleted: 1, isActive: 1 });

export default mongoose.model("Course", courseSchema);
