import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
    {
        studentId: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        mobile: {
            type: String,
            required: true,
            match: /^[0-9]{10}$/
        },
        dob: {
            type: Date,
            default: null
        },
        email: {
            type: String,
            default: null,
            unique: true,
            sparse: true,   // allows multiple null values without conflict
        },
        city: {
            type: String,
            default: null
        },
        qualification: {
            type: String,
            default: null
        },
        sponsorType: {
            type: String,
            enum: ["Individual", "Company"],
            default: "Individual"
        },
        companyName: {
            type: String,
            default: null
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
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

studentSchema.index({ isDeleted: 1, isActive: 1 });
studentSchema.index({ isDeleted: 1, mobile: 1 }, { sparse: true });
studentSchema.index({ isDeleted: 1, email: 1 }, { sparse: true });

export default mongoose.model("Student", studentSchema);
