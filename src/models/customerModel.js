import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: true,
            trim: true
        },
        shortCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            uppercase: true
        },
        contactPerson: {
            type: String,
            required: true,
            trim: true
        },
        mobile: {
            type: String,
            required: true,
            match: /^[0-9]{10}$/
        },
        email: {
            type: String,
            required: true,
            default: null
        },
        city: {
            type: String,
            default: null
        },
        address: {
            type: String,
            default: null
        },
        state: {
            type: String,
            default: null
        },
        stateCode: {
            type: String,
            default: null
        },
        gstNo: {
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

customerSchema.index({ isDeleted: 1, isActive: 1 });

export default mongoose.model("Customer", customerSchema);
