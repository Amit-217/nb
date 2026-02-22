import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
    {
        testName: {
            type: String,
            required: true,
            trim: true
        },

        batchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Batch",
            required: true
        },

        durationMinutes: {
            type: Number,
            required: true,
            min: 1
        },

        totalMarks: {
            type: Number,
            required: true,
            min: 1
        },

        passingMarks: {
            type: Number,
            required: true,
            min: 1
        },

        mode: {
            type: String,
            enum: ["Online", "Offline"],
            required: true
        },

        startTime: {
            type: Date,
            required: true
        },

        endTime: {
            type: Date,
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
);

export default mongoose.model("Test", testSchema);
