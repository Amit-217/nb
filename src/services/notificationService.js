import Notification from '../models/notificationModel.js';
import Task from '../models/taskModel.js';

const normalizeId = (value) => {
    if (!value) return null;
    if (typeof value === 'object') {
        return normalizeId(value._id || value.id || value.userId);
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
        title: 'New task assigned',
        message: `You have been assigned to "${taskDoc.title}".`,
    }));

    return Notification.insertMany(notifications);
};

export const createTaskUpdateNotifications = async (task, actorId, type = 'TASK_UPDATE') => {
    const taskDoc = task?.assignedTo ? task : await Task.findById(task._id || task).populate('assignedTo', 'name empId role');
    if (!taskDoc) return [];

    const recipients = await buildRecipients(taskDoc, actorId);
    if (!recipients.length) return [];

    const notifications = recipients.map((recipientId) => ({
        recipientId,
        actorId,
        taskId: taskDoc._id,
        type,
        title: type === 'TASK_COMPLETED' ? 'Task completed' : 'Task update received',
        message:
            type === 'TASK_COMPLETED'
                ? `"${taskDoc.title}" has been marked as completed.`
                : `A new update was added for "${taskDoc.title}".`,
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
