import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const taskSchema = new Schema(
    {
        title: {
            type: String,
            required: [true, 'Title is required'],
            trim: true,
        },
        description: {
            type: String,
            required: [true, 'Description is required'],
        },
        assignedTo: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
                required: [true, 'At least one assigned employee is required'],
            },
        ],
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        dueDate: {
            type: Date,
        },
        status: {
            type: String,
            enum: {
                values: ['ASSIGNED', 'IN_PROGRESS', 'COMPLETED'],
                message: '{VALUE} is not a valid status',
            },
            default: 'ASSIGNED',
        },
        completionNote: {
            type: String,
            trim: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        isArchived: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

export default model('Task', taskSchema);
