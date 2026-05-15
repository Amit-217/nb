import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const notificationSchema = new Schema(
    {
        recipientId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true,
        },
        actorId: {
            type: Schema.Types.ObjectId,
            ref: 'User',
        },
        taskId: {
            type: Schema.Types.ObjectId,
            ref: 'Task',
            index: true,
        },
        type: {
            type: String,
            enum: ['TASK_ASSIGNED', 'TASK_UPDATE', 'TASK_COMPLETED'],
            required: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        message: {
            type: String,
            required: true,
            trim: true,
        },
        unreadCount: {
            type: Number,
            default: 1,
            min: 1,
        },
        readAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

notificationSchema.index({ recipientId: 1, readAt: 1, createdAt: -1 });

export default model('Notification', notificationSchema);
