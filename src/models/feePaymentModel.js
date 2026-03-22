import mongoose from "mongoose";

const feePaymentSchema = new mongoose.Schema(
    {
        admissionId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Admission",
            required: true
        },
        installmentNo: {
            type: Number,
            enum: [1, 2, 3, 4],
            required: true
        },
        amount: {
            type: Number,
            required: true,
            min: 1
        },
        paymentDate: {
            type: Date,
            default: Date.now
        },
        paymentMode: {
            type: String,
            enum: ["Cash", "UPI", "Bank"],
            default: "Cash"
        },
        remarks: {
            type: String,
            default: null
        }
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

export default mongoose.model("FeePayment", feePaymentSchema);
