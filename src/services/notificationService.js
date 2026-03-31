import Notification from '../models/notificationModel.js';
import Task from '../models/taskModel.js';
import User from '../models/userModel.js';
import mongoose from 'mongoose';

const normalizeId = (value) => {
    if (!value) return null;
    if (typeof value === 'object') {
        // If it's a mongoose object or similar
        const id = value._id || value.id || value.userId;
        if (id) return String(id);
        // If it's a raw ObjectId
        return String(value);
    }
    return String(value);
};

const uniqueIds = (ids = []) =>
    [...new Set(ids.map(normalizeId).filter(Boolean))];

const getCurrentUserId = (user) =>
    normalizeId(user?.userId || user?.id || user?._id);

const buildRecipients = async (task, actorId) => {
    const recipients = uniqueIds([
        ...(task.assignedTo || []).map((id) => normalizeId(id)),
        normalizeId(task.createdBy),
    ]).filter((id) => id !== normalizeId(actorId));

    return recipients;
};

export const createTaskAssignmentNotifications = async (task, actorId, includeActor = false) => {
    const taskDoc = task?.assignedTo ? task : await Task.findById(task._id || task).populate('assignedTo', 'name empId role');
    if (!taskDoc) return [];

    const recipients = uniqueIds((taskDoc.assignedTo || []).map((id) => normalizeId(id))).filter(
        (id) => id !== normalizeId(actorId)
    );

    recipients.push(normalizeId(taskDoc.createdBy));
    const finalRecipients = includeActor
        ? uniqueIds(recipients)
        : uniqueIds(recipients).filter((id) => id !== normalizeId(actorId));

    if (!finalRecipients.length) return [];

    const notifications = finalRecipients.map((recipientId) => ({
        recipientId,
        actorId,
        taskId: taskDoc._id,
        type: 'TASK_ASSIGNED',
        title: taskDoc.title,
        message: `You have been assigned to this task.`,
    }));

    return Notification.insertMany(notifications);
};

export const createTaskUpdateNotifications = async (task, actorId, type = 'TASK_UPDATE', comment = '') => {
    const taskDoc = task?.assignedTo ? task : await Task.findById(task._id || task).populate('assignedTo', 'name empId role');
    if (!taskDoc) return [];

    // Also get actor name for better message
    let actorName = 'Someone';
    const actor = await User.findById(actorId).select('name');
    if (actor) actorName = actor.name;

    const recipients = await buildRecipients(taskDoc, actorId);
    if (!recipients.length) return [];

    const notifications = recipients.map((recipientId) => ({
        recipientId,
        actorId,
        taskId: taskDoc._id,
        type,
        title: taskDoc.title,
        message:
            type === 'TASK_COMPLETED'
                ? `COMPLETED by ${actorName}: ${comment}`
                : `${actorName}: ${comment}`,
    }));

    return Notification.insertMany(notifications);
};

export const getMyNotificationsService = async (user, { unreadOnly = false, limit = 20 } = {}) => {
    const currentUserId = getCurrentUserId(user);
    const query = { recipientId: currentUserId };
    if (unreadOnly) query.readAt = null;

    return Notification.find(query)
        .populate('taskId', 'title status')
        .populate('actorId', 'name empId role')
        .sort({ createdAt: -1 })
        .limit(Math.max(1, Math.min(Number(limit) || 20, 100)));
};

export const markNotificationReadService = async (notificationId, user) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipientId: getCurrentUserId(user) },
        { readAt: new Date() },
        { new: true }
    );

    return notification;
};

export const markAllNotificationsReadService = async (user) => {
    await Notification.updateMany(
        { recipientId: getCurrentUserId(user), readAt: null },
        { readAt: new Date() }
    );

    return true;
};
