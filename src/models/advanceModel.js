import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const advanceSchema = new Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },

        amount: {
            type: Number,
            required: true,
            min: [1, 'Advance amount must be greater than 0'],
        },

        date: {
            type: Date,
            required: true,
        },

        remarks: {
            type: String,
            trim: true,
        },

        repaymentMonth: {
            type: String, // format: YYYY-MM
            required: true,
        },

        isRepaid: {
            type: Boolean,
            default: false,
        },

        markedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User', // Admin or SuperAdmin
            required: true,
        },

        repaidAmount: {
            type: Number,
            default: 0,
        },

        repaidDate: {
            type: Date,
            default: null,
        },

        status: {
            type: String,
            enum: ['PENDING', 'PARTIAL', 'PAID'],
            default: 'PENDING',
        }
    },
    { timestamps: true }
);

export default model('Advance', advanceSchema);
