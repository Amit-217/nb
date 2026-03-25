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

const invoiceSchema = new mongoose.Schema(
    {
        customerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true
        },
        quotationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quotation",
            default: null
        },
        invoiceNo: {
            type: String,
            required: true,
            unique: true
        },
        date: {
            type: Date,
            default: Date.now
        },
        dueDate: {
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
        paidAmount: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ["Draft", "Sent", "Paid", "Partial", "Cancelled"],
            default: "Draft"
        },
        paymentMode: {
            type: String,
            enum: ["Cash", "UPI", "Bank Transfer", "Cheque"],
            default: null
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

// Virtual: balance
invoiceSchema.virtual("balance").get(function () {
    return this.totalAmount - this.paidAmount;
});

export default mongoose.model("Invoice", invoiceSchema);
