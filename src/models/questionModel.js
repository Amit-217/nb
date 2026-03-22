import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
    {
        testId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Test",
            required: true
        },

        type: {
            type: String,
            enum: ["MCQ", "PASSAGE"],
            required: true
        },

        passageText: {
            type: String,
            default: null
        },

        passageName: {
            type: String,
            trim: true,
            default: null
        },

        questionText: {
            type: String,
            required: true,
            trim: true
        },

        options: {
            type: [String],
            validate: {
                validator: (v) => v.length === 4,
                message: "Exactly 4 options are required"
            }
        },

        correctOption: {
            type: Number,
            min: 0,
            max: 3
        },

        marks: {
            type: Number,
            default: 1,
            min: 1
        },

        // Groups multiple questions under the same passage
        passageId: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
);

// Pre-save validation for PASSAGE type
questionSchema.pre("save", function (next) {
    if (this.type === "PASSAGE" && !this.passageText) {
        return next(new Error("passageText is required for PASSAGE type questions"));
    }
    if (this.type === "PASSAGE" && !this.passageName) {
        return next(new Error("passageName is required for PASSAGE type questions"));
    }
    if (this.type === "MCQ") {
        this.passageText = null;
        this.passageName = null;
        this.passageId = null;
    }
    next();
});

export default mongoose.model("Question", questionSchema);
