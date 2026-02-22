import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const officeAttendanceSchema = new Schema(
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

        status: {
            type: String,
            enum: ['PRESENT', 'HOLIDAY', 'LEAVE', 'ABSENT', 'HALF_DAY'],
            required: true,
        },

        markedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User', // Manager / Admin
            required: true,
        },
    },
    { timestamps: true }
);

// Prevent duplicate attendance for same employee + same date
officeAttendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });

export default model('OfficeAttendance', officeAttendanceSchema);
