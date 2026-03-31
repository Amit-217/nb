import TaskUpdate from '../models/taskUpdateModel.js';
import Task from '../models/taskModel.js';
import AppError from '../utils/AppError.js';
import { createTaskUpdateNotifications } from './notificationService.js';

export const createTaskUpdateService = async (taskId, user, updateData) => {
    // 1. Verify Task exists and Employee is assigned
    const task = await Task.findById(taskId).populate('assignedTo', 'name empId role');
    if (!task) {
        throw new AppError('Task not found', 404);
    }

    const isAssigned = task.assignedTo.some((id) => {
        const assignedId = id?._id || id;
        return assignedId.toString() === user.userId.toString();
    });

    if (user.role === 'EMPLOYEE' && !isAssigned) {
        throw new AppError('You are not assigned to this task', 403);
    }

    const dateObject = new Date(updateData.date);

    // Normalize date to UTC midnight for consistent daily tracking
    const normalizedDateString = new Date(
        Date.UTC(dateObject.getUTCFullYear(), dateObject.getUTCMonth(), dateObject.getUTCDate())
    );

    // 2. Create a new thread message/update
    try {
        const newUpdate = await TaskUpdate.create({
            taskId,
            employeeId: user.userId,
            date: normalizedDateString,
            comment: updateData.comment
        });

        // 3. Auto-change task status to IN_PROGRESS if it's currently ASSIGNED
        if (task.status === 'ASSIGNED') {
            task.status = 'IN_PROGRESS';
            await task.save();
        }

        try {
            await createTaskUpdateNotifications(task, user.userId, 'TASK_UPDATE', updateData.comment);
        } catch (notificationError) {
            console.warn('Task update notification failed:', notificationError.message);
        }

        return newUpdate;
    } catch (error) {
        throw error;
    }
};

export const getUpdatesForTaskService = async (taskId, user) => {
    // First, verify access
    const task = await Task.findById(taskId);
    if (!task) throw new AppError('Task not found', 404);

    if (user.role === 'EMPLOYEE') {
        const isAssigned = task.assignedTo.some(
            (id) => id.toString() === user.userId.toString()
        );
        if (!isAssigned) {
            throw new AppError('You do not have permission to view updates for this task', 403);
        }
    }

    const updates = await TaskUpdate.find({ taskId })
        .populate('employeeId', 'name empId')
        .sort({ date: -1, createdAt: -1 });

    return updates;
};

export const getEmployeeTaskUpdatesService = async (employeeId, user) => {
    if (user.role === 'EMPLOYEE' && user.userId.toString() !== employeeId.toString()) {
        throw new AppError('You can only view your own task updates', 403);
    }

    const updates = await TaskUpdate.find({ employeeId })
        .populate('taskId', 'title status')
        .sort({ date: -1 });

    return updates;
};
