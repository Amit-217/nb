import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    batchId: {
      type: String,
      required: true,
      unique: true,
      index: true
    },

    batchName: {
      type: String,
      required: true,
      trim: true
    },

    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true
    },

    startDate: {
      type: Date,
      required: true
    },

    endDate: {
      type: Date,
      default: null
    },

    status: {
      type: String,
      enum: ["Upcoming", "Running", "Completed"],
      default: "Upcoming"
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

batchSchema.index({ isDeleted: 1, status: 1 });
batchSchema.index({ isDeleted: 1, courseId: 1 });

export default mongoose.model("Batch", batchSchema);
