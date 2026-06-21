import mongoose from "mongoose";

const assignedTestSchema = new mongoose.Schema(
  {
    assignId: { type: String, unique: true, index: true },

    questionPaper: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "QuestionPaper",
      required: true,
    },

    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },

    scheduledAt: { type: Date, required: true },

    duration: { type: Number, min: 1, comment: "Duration in minutes" },

    ndtMethod:      { type: String, default: '' },
    ndtLevel:       { type: String, default: '' },
    ndtTechnique:   { type: String, default: '' },
    limitations:    { type: String, default: '' },
    signatoryName1: { type: String, default: '' },

    status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Completed", "Cancelled"],
      default: "Upcoming",
    },

    isResultReleased: { type: Boolean, default: false },

    isDeleted: { type: Boolean, default: false },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

export default mongoose.model("AssignedTest", assignedTestSchema);
