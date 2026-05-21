import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const salaryRecordSchema = new Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        month: {
            type: String, // format: YYYY-MM
            required: true,
        },

        baseSalary: {
            type: Number,
            required: true,
        },

        perDaySalary: {
            type: Number,
            required: true,
        },

        daysInMonth: {
            type: Number,
            required: true,
            default: 30,
        },

        absentDays: {
            type: Number,
            required: true,
            default: 0,
        },

        overtimeUnits: {
            type: Number,
            required: true,
            default: 0,
        },

        overtimeAmount: {
            type: Number,
            required: true,
            default: 0,
        },

        advanceTotal: {
            type: Number,
            required: true,
            default: 0,
        },

        deductionAmount: {
            type: Number,
            required: true,
            default: 0,
        },

        standardDeduction: {
            type: Number,
            required: true,
            default: 0,
            // Backward-compatible alias for legacy stored field names.
            alias: 'pfAmount',
        },

        notMarkedDays: {
            type: Number,
            required: true,
            default: 0,
        },

        bonusAmount: {
            type: Number,
            required: true,
            default: 0,
        },

        grossSalary: {
            type: Number,
            required: true,
            default: 0,
        },

        netSalary: {
            type: Number,
            required: true,
        },

        generatedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        isLocked: {
            type: Boolean,
            default: true,
        },

        status: {
            type: String,
            enum: ['DRAFT', 'PAID'],
            default: 'DRAFT',
        },
        
        note: {
            type: String,
            default: '',
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// One salary record per employee per month
salaryRecordSchema.index(
    { employeeId: 1, month: 1 },
    { unique: true }
);

export default model('SalaryRecord', salaryRecordSchema);
