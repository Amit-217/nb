import mongoose from "mongoose";

const lineItemSchema = new mongoose.Schema(
    {
        srNo: { type: Number },
        description: { type: String, required: true },
        hsnSac: { type: String, default: null },
        quantity: { type: Number, default: 1 },
        unit: { type: String, default: "Nos" },
        unitPrice: { type: Number, required: true },
        amount: { type: Number, required: true }
    },
    { _id: false }
);

const taxDetailSchema = new mongoose.Schema(
    {
        rate: { type: Number, default: 0 },
        amount: { type: Number, default: 0 }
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

        // Invoice reference fields
        deliveryNote: { type: String, default: null },
        deliveryNoteDate: { type: Date, default: null },
        supplierRef: { type: String, default: null },
        otherReferences: { type: String, default: null },
        buyerOrderNo: { type: String, default: null },
        buyerOrderDate: { type: Date, default: null },
        documentNo: { type: String, default: null },
        dispatchedThrough: { type: String, default: null },
        destination: { type: String, default: null },
        termsOfDelivery: { type: String, default: null },

        items: {
            type: [lineItemSchema],
            default: []
        },

        // Financials
        subtotal: { type: Number, default: 0 },
        discount: { type: Number, default: 0 },
        cgst: { type: taxDetailSchema, default: () => ({}) },
        sgst: { type: taxDetailSchema, default: () => ({}) },
        igst: { type: taxDetailSchema, default: () => ({}) },
        transportationCharges: { type: Number, default: 0 },
        roundedOff: { type: Number, default: 0 },
        totalAmount: { type: Number, default: 0 },
        grandTotal: { type: Number, default: 0 },
        paidAmount: { type: Number, default: 0 },

        amountInWords: { type: String, default: null },
        taxAmountInWords: { type: String, default: null },

        status: {
            type: String,
            enum: ["Draft", "Final"],
            default: "Draft"
        },
        paymentMode: {
            type: String,
            default: null
        },

        bankDetails: {
            bankName: { type: String, default: null },
            accountNumber: { type: String, default: null },
            ifscCode: { type: String, default: null },
            branch: { type: String, default: null }
        },

        notes: { type: String, default: null },
        showTotalAmounts: { type: Boolean, default: true },
        isDeleted: { type: Boolean, default: false }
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

invoiceSchema.index({ isDeleted: 1, customerId: 1, status: 1 });

export default mongoose.model("Invoice", invoiceSchema);
