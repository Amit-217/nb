import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: String, required: true },      // _id of question or sub-question
    parentQuestionId: { type: String, default: null }, // passage parent _id (null for direct/subjective)
    questionType: {
      type: String,
      enum: ['direct', 'passage', 'subjective'],
      required: true,
    },
    selectedOptionIndex: { type: Number, default: null }, // MCQ answer
    textAnswer: { type: String, default: null },           // subjective answer
  },
  { _id: false }
);

const testSubmissionSchema = new mongoose.Schema(
  {
    submissionId: { type: String, required: true, unique: true },
    assignedTest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AssignedTest',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    startedAt: { type: Date, default: null },
    submittedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['InProgress', 'Submitted', 'TimedOut'],
      default: 'InProgress',
    },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    totalMarks: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    isPassed: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('TestSubmission', testSubmissionSchema);
