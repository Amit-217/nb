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

const getTaskStatusLabel = (status) => {
    const value = String(status || '').toUpperCase();
    if (value === 'ASSIGNED') return 'Pending';
    if (value === 'IN_PROGRESS') return 'In Progress';
    if (value === 'COMPLETED') return 'Completed';
    return value || 'Pending';
};

const buildTaskUpdateMessage = ({ taskStatusLabel, actorName, comment, unreadCount }) => {
    const safeCount = Math.max(1, Number(unreadCount) || 1);
    const prefix = `Status: ${taskStatusLabel}.`;
    const countPart = safeCount > 1 ? ` (${safeCount} new messages)` : '';
    return `${prefix}${countPart} ${actorName}: ${comment}`.trim();
};

const buildRecipients = async (task, actorId) => {
    const recipients = uniqueIds([
        ...(task.assignedTo || []).map((id) => normalizeId(id)),
        normalizeId(task.createdBy),
    ]).filter((id) => id !== normalizeId(actorId));

    return recipients;
};

export const createTaskAssignmentNotifications = async (task, actorId) => {
    const taskDoc = task?.assignedTo ? task : await Task.findById(task._id || task).populate('assignedTo', 'name empId role');
    if (!taskDoc) return [];

    // Get everyone from the assignedTo list (No filtering, whoever is assigned gets notified)
    const recipients = uniqueIds((taskDoc.assignedTo || []).map((id) => normalizeId(id)));

    if (!recipients.length) return [];

    const notifications = recipients.map((recipientId) => ({
        recipientId,
        actorId,
        taskId: taskDoc._id,
        type: 'TASK_ASSIGNED',
        title: taskDoc.title,
        message: `Status: ${getTaskStatusLabel(taskDoc.status)}. You have been assigned to this task.`,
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

    if (type !== 'TASK_UPDATE') {
        const notifications = recipients.map((recipientId) => ({
            recipientId,
            actorId,
            taskId: taskDoc._id,
            type,
            title: taskDoc.title,
            message:
                type === 'TASK_COMPLETED'
                    ? `Status: Completed. COMPLETED by ${actorName}: ${comment}`
                    : `Status: ${getTaskStatusLabel(taskDoc.status)}. ${actorName}: ${comment}`,
        }));

        return Notification.insertMany(notifications);
    }

    const taskStatusLabel = getTaskStatusLabel(taskDoc.status);
    const results = [];

    for (const recipientId of recipients) {
        const existingMatches = await Notification.find({
            recipientId,
            taskId: taskDoc._id,
            type: 'TASK_UPDATE',
            readAt: null,
        })
            .sort({ updatedAt: -1, createdAt: -1 })
            .select('_id unreadCount');

        const existing = existingMatches[0];
        const existingTotal = existingMatches.reduce((sum, n) => sum + Math.max(1, Number(n.unreadCount) || 1), 0);

        if (!existing) {
            const doc = await Notification.create({
                recipientId,
                actorId,
                taskId: taskDoc._id,
                type: 'TASK_UPDATE',
                title: taskDoc.title,
                message: buildTaskUpdateMessage({
                    taskStatusLabel,
                    actorName,
                    comment,
                    unreadCount: 1
                }),
                unreadCount: 1,
            });
            results.push(doc);
            continue;
        }

        const nextCount = existingTotal + 1;
        const updated = await Notification.findByIdAndUpdate(
            existing._id,
            {
                actorId,
                title: taskDoc.title,
                message: buildTaskUpdateMessage({
                    taskStatusLabel,
                    actorName,
                    comment,
                    unreadCount: nextCount
                }),
                unreadCount: nextCount,
            },
            { new: true }
        );

        if (updated) results.push(updated);

        const duplicateIds = existingMatches.slice(1).map((n) => n._id);
        if (duplicateIds.length) {
            await Notification.deleteMany({ _id: { $in: duplicateIds } });
        }
    }

    return results;
};

export const getMyNotificationsService = async (user, { unreadOnly = false, limit = 20 } = {}) => {
    const currentUserId = getCurrentUserId(user);
    const query = { recipientId: currentUserId };
    if (unreadOnly) query.readAt = null;

    return Notification.find(query)
        .populate('taskId', 'title status')
        .populate('actorId', 'name empId role')
        .sort({ updatedAt: -1, createdAt: -1 })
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
