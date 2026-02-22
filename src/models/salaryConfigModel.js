import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const salaryConfigSchema = new Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },

        monthlySalary: {
            type: Number,
            required: true,
            min: [1, 'Salary must be greater than 0'],
        },

        overtimeRate: {
            type: Number,
            default: 0, // Rate per hour or unit
        },

        effectiveFrom: {
            type: Date,
            required: true,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User', // Admin or SuperAdmin
            required: true,
        },
    },
    { timestamps: true }
);

// We often want to find active salaries quickly or sort by effective date
salaryConfigSchema.index({ employeeId: 1, isActive: 1 });
salaryConfigSchema.index({ employeeId: 1, effectiveFrom: -1 });

export default model('SalaryConfig', salaryConfigSchema);
