import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const overtimeSchema = new Schema(
    {
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        date: {
            type: Date,
            required: true,
        },

        units: {
            type: Number,
            required: true,
        },

        status: {
            type: String,
            enum: ['PENDING', 'APPROVED', 'REJECTED'],
            default: 'PENDING',
        },

        markedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User', // Admin or SuperAdmin
            required: true,
        },
    },
    { timestamps: true }
);

// Prevent duplicate overtime for exact same employee + exact same date
overtimeSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default model('Overtime', overtimeSchema);
