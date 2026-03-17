import mongoose from "mongoose";

const workOrderSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },
        workOrderNo: {
            type: String,
            required: true,
            unique: true,
            index: true
        },
        serviceCategoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Service",
            required: true
        },
        jobTitle: {
            type: String,
            required: true
        },
        location: {
            type: String,
            default: null
        },
        workDate: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["Draft", "Quotation Sent", "Approved", "Work Started", "Report Generated", "Closed"],
            default: "Draft"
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

export default mongoose.model("WorkOrder", workOrderSchema);
