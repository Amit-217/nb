import mongoose from "mongoose";

const testAttemptSchema = new mongoose.Schema(
    {
        testId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Test",
            required: true
        },

        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        answers: [
            {
                questionId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Question"
                },
                selectedOption: {
                    type: Number,
                    min: 0,
                    max: 3
                }
            }
        ],

        score: {
            type: Number,
            default: 0
        },

        correctCount: {
            type: Number,
            default: 0
        },

        incorrectCount: {
            type: Number,
            default: 0
        },

        percentage: {
            type: Number,
            default: 0
        },

        result: {
            type: String,
            enum: ["PASS", "FAIL", null],
            default: null
        },

        startedAt: {
            type: Date,
            default: null
        },

        submittedAt: {
            type: Date,
            default: null
        }
    },
    { timestamps: true }
);

// Unique compound index: One attempt per student per test
testAttemptSchema.index({ testId: 1, studentId: 1 }, { unique: true });

export default mongoose.model("TestAttempt", testAttemptSchema);
