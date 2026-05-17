import mongoose from "mongoose";

// ── Sub-question schema (used inside passage items) ───────────────────────────

const subQuestionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: {
        validator: (arr) => arr.length >= 2 && arr.length <= 6,
        message: "A sub-question must have between 2 and 6 options.",
      },
    },
    correctOptionIndex: { type: Number, required: true, min: 0 },
    marks: { type: Number, required: true, min: 0, default: 1 },
    explanation: { type: String, default: null },
  },
  { _id: true }
);

// ── Question item schema (direct MCQ or passage-based) ────────────────────────

const questionItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["direct", "passage", "subjective"],
      required: true,
      default: "direct",
    },

    // ── Fields for type === "direct" ──────────────────────────────────────────
    questionText: { type: String, default: null },
    options: { type: [String], default: [] },
    correctOptionIndex: { type: Number, default: 0 },
    marks: { type: Number, min: 0, default: 1 },
    explanation: { type: String, default: null },

    // ── Fields for type === "subjective" ──────────────────────────────────────
    correctAnswer: { type: String, default: null },

    // ── Fields for type === "passage" ─────────────────────────────────────────
    passageText: { type: String, default: null },
    questions: { type: [subQuestionSchema], default: [] },
  },
  { _id: true }
);

// ── Question paper schema ─────────────────────────────────────────────────────

const questionPaperSchema = new mongoose.Schema(
  {
    paperId: { type: String, unique: true, index: true },

    title: { type: String, required: true, trim: true },

    subject: { type: String, required: true, trim: true },

    duration: {
      type: Number,
      required: true,
      min: 1,
      comment: "Duration in minutes",
    },

    totalMarks: { type: Number, required: true, min: 0 },

    passingMarks: { type: Number, required: true, min: 0 },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Medium",
    },

    instructions: { type: String, default: null },

    questions: { type: [questionItemSchema], default: [] },

    isActive: { type: Boolean, default: true },

    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("QuestionPaper", questionPaperSchema);
