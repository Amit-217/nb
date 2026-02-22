import TaskUpdate from '../models/taskUpdateModel.js';
import Task from '../models/taskModel.js';
import AppError from '../utils/AppError.js';

export const createTaskUpdateService = async (taskId, employeeId, updateData) => {
    // 1. Verify Task exists and Employee is assigned
    const task = await Task.findById(taskId);
    if (!task) {
        throw new AppError('Task not found', 404);
    }

    const isAssigned = task.assignedTo.some(
        (id) => id.toString() === employeeId.toString()
    );

    if (!isAssigned) {
        throw new AppError('You are not assigned to this task', 403);
    }

    const dateObject = new Date(updateData.date);

    // Normalize date to UTC midnight for consistent daily tracking
    const normalizedDateString = new Date(
        Date.UTC(dateObject.getUTCFullYear(), dateObject.getUTCMonth(), dateObject.getUTCDate())
    );

    // 2. Try creating the update (Schema unique index will catch duplicates)
    try {
        const newUpdate = await TaskUpdate.create({
            taskId,
            employeeId,
            date: normalizedDateString,
            comment: updateData.comment
        });

        // 3. Auto-change task status to IN_PROGRESS if it's currently ASSIGNED
        if (task.status === 'ASSIGNED') {
            task.status = 'IN_PROGRESS';
            await task.save();
        }

        return newUpdate;
    } catch (error) {
        // 11000 is MongoDB duplicate key error code
        if (error.code === 11000) {
            throw new AppError('You have already submitted an update for this task on this date.', 400);
        }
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
