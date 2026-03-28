import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const taskUpdateSchema = new Schema(
    {
        taskId: {
            type: Schema.Types.ObjectId,
            ref: 'Task',
            required: [true, 'Task ID is required'],
        },
        employeeId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Employee ID is required'],
        },
        date: {
            type: Date,
            required: [true, 'Update date is required'],
        },
        comment: {
            type: String,
            required: [true, 'Comment is required'],
            trim: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

export default model('TaskUpdate', taskUpdateSchema);
