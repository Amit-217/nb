import mongoose from "mongoose";

const testSchema = new mongoose.Schema(
    {
        testCode: {
            type: String,
            unique: true,
            sparse: true,
        },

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
            required: false,
            min: 1,
            default: null
        },

        passingPercentage: {
            type: Number,
            required: true,
            min: 1,
            max: 100,
            default: 40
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

// Auto-generate testCode before saving if not set
testSchema.pre('save', async function (next) {
    if (this.testCode) return next();
    let code, exists;
    do {
        const num = Math.floor(1000 + Math.random() * 9000);
        code = `TEST${num}`;
        exists = await mongoose.model('Test').findOne({ testCode: code });
    } while (exists);
    this.testCode = code;
    next();
});

export default mongoose.model("Test", testSchema);
