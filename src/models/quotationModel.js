import mongoose from "mongoose";

const lineItemSchema = new mongoose.Schema(
    {
        srNo: { type: Number },
        description: { type: String, required: true },
        quantity: { type: Number, default: 1 },
        unit: { type: String, default: "Nos" },
        unitPrice: { type: Number, required: true },
        amount: { type: Number, required: true }
    },
    { _id: false }
);

const quotationSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },
        quotationNo: {
            type: String,
            required: true,
            unique: true
        },
        date: {
            type: Date,
            default: Date.now
        },
        validTill: {
            type: Date,
            default: null
        },
        subject: {
            type: String,
            default: null
        },
        items: {
            type: [lineItemSchema],
            default: []
        },
        subtotal: {
            type: Number,
            default: 0
        },
        discount: {
            type: Number,
            default: 0
        },
        taxPercent: {
            type: Number,
            default: 0
        },
        taxAmount: {
            type: Number,
            default: 0
        },
        totalAmount: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["Draft", "Sent", "Accepted", "Rejected"],
            default: "Draft"
        },
        notes: {
            type: String,
            default: null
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

quotationSchema.index({ isDeleted: 1, customerId: 1, status: 1 });

export default mongoose.model("Quotation", quotationSchema);
