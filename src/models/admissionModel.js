import mongoose from "mongoose";

const admissionSchema = new mongoose.Schema(
    {
        admissionId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        studentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },
        courseId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Course",
            required: true
        },
        batchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Batch",
            required: true
        },
        admissionDate: {
            type: Date,
            required: true
        },
        totalFees: {
            type: Number,
            required: true,
            min: 0
        },
        discount: {
            type: Number,
            default: 0,
            min: 0
        },
        finalPayable: {
            type: Number,
            required: true,
            min: 0
        },
        status: {
            type: String,
            enum: ["Active", "Completed", "Cancelled"],
            default: "Active"
        },
        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

admissionSchema.index({ batchId: 1, isDeleted: 1, status: 1 });
admissionSchema.index({ studentId: 1, isDeleted: 1, status: 1 });

export default mongoose.model("Admission", admissionSchema);
