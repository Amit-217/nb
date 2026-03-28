import Notification from '../models/notificationModel.js';
import Task from '../models/taskModel.js';
import TaskUpdate from '../models/taskUpdateModel.js';
import User from '../models/userModel.js';

const normalizeId = (value) => {
    if (!value) return null;
    if (typeof value === 'object') {
        return normalizeId(value._id || value.id || value.userId);
    }
    return String(value);
};

const uniqueIds = (ids = []) =>
    [...new Set(ids.map(normalizeId).filter(Boolean))];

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
    const currentUserId = normalizeId(user.userId);
    const query = { recipientId: currentUserId };
    if (unreadOnly) query.readAt = null;

    const notifications = await Notification.find(query)
        .populate('taskId', 'title status')
        .populate('actorId', 'name empId role')
        .sort({ createdAt: -1 })
        .limit(Math.max(1, Math.min(Number(limit) || 20, 100)));

    const taskQuery = {
        $or: [
            { createdBy: currentUserId },
            { assignedTo: currentUserId },
        ],
    };

    const tasks = await Task.find(taskQuery)
        .populate('assignedTo', 'name empId role')
        .populate('createdBy', 'name empId role')
        .sort({ updatedAt: -1 })
        .limit(Math.max(1, Math.min(Number(limit) || 20, 100)));

    if (!tasks.length) {
        return notifications;
    }

    const taskIds = tasks.map((task) => task._id);
    const latestUpdates = await TaskUpdate.find({ taskId: { $in: taskIds } })
        .populate('employeeId', 'name empId role')
        .sort({ createdAt: -1 });

    const latestUpdateByTask = new Map();
    latestUpdates.forEach((update) => {
        const key = update.taskId?.toString?.() || String(update.taskId);
        if (!latestUpdateByTask.has(key)) {
            latestUpdateByTask.set(key, update);
        }
    });

    const taskFeed = tasks.map((task) => {
        const taskId = task._id.toString();
        const latestUpdate = latestUpdateByTask.get(taskId);
        const isCreator = normalizeId(task.createdBy) === currentUserId;
        const isAssigned = (task.assignedTo || []).some(
            (assigned) => normalizeId(assigned) === currentUserId
        );
        const eventTimestamp = latestUpdate?.createdAt || task.updatedAt || task.createdAt || new Date();
        const eventKey = new Date(eventTimestamp).getTime();

        let title = 'Task activity';
        let message = `Task "${task.title}" has activity.`;
        let type = 'TASK_UPDATE';

        if (task.status === 'COMPLETED') {
            title = 'Task completed';
            message = `"${task.title}" has been marked as completed.`;
            type = 'TASK_COMPLETED';
        } else if (latestUpdate) {
            title = 'Task update received';
            const comment = latestUpdate.comment?.trim();
            message = comment
                ? `Latest update for "${task.title}": ${comment}`
                : `A new update was added for "${task.title}".`;
            type = 'TASK_UPDATE';
        } else if (isCreator && isAssigned) {
            title = 'Task assigned to you';
            message = `You assigned "${task.title}" to yourself.`;
            type = 'TASK_ASSIGNED';
        } else if (isCreator) {
            title = 'Task created';
            message = `You created "${task.title}".`;
            type = 'TASK_ASSIGNED';
        } else {
            title = 'New task assigned';
            message = `You have been assigned to "${task.title}".`;
            type = 'TASK_ASSIGNED';
        }

        return {
            _id: `task-feed-${taskId}-${type}-${eventKey}`,
            recipientId: currentUserId,
            actorId: normalizeId(task.createdBy),
            taskId: task,
            type,
            title,
            message,
            readAt: null,
            createdAt: latestUpdate?.createdAt || task.updatedAt || task.createdAt,
        };
    });

    const syntheticTaskKeys = new Set(
        notifications
            .map((item) => {
                const taskId = normalizeId(item.taskId);
                return taskId ? `${taskId}:${item.type}` : null;
            })
            .filter(Boolean)
    );

    const merged = [
        ...notifications,
        ...taskFeed.filter((item) => {
            const taskId = normalizeId(item.taskId);
            if (!taskId) return true;
            return !syntheticTaskKeys.has(`${taskId}:${item.type}`);
        }),
    ];

    return merged
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, Math.max(1, Math.min(Number(limit) || 20, 100)));
};

export const markNotificationReadService = async (notificationId, user) => {
    const notification = await Notification.findOneAndUpdate(
        { _id: notificationId, recipientId: normalizeId(user.userId) },
        { readAt: new Date() },
        { new: true }
    );

    return notification;
};

export const markAllNotificationsReadService = async (user) => {
    await Notification.updateMany(
        { recipientId: normalizeId(user.userId), readAt: null },
        { readAt: new Date() }
    );

    return true;
};
