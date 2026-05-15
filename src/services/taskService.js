import Task from '../models/taskModel.js';
import AppError from '../utils/AppError.js';
import { createTaskAssignmentNotifications, createTaskUpdateNotifications } from './notificationService.js';
import TaskUpdate from '../models/taskUpdateModel.js';

export const createTaskService = async (taskData, adminId) => {
    const newTask = await Task.create({
        ...taskData,
        status: 'ASSIGNED',
        createdBy: adminId
    });

    try {
        await createTaskAssignmentNotifications(newTask, adminId);
    } catch (notificationError) {
        console.warn('Task assignment notification failed:', notificationError.message);
    }

    return newTask;
};

export const updateTaskService = async (taskId, updateData, user = null) => {
    const task = await Task.findById(taskId).populate('assignedTo', 'name empId role').populate('createdBy', 'name empId role');
    if (!task) {
        throw new AppError('Task not found', 404);
    }

    const previousStatus = task.status;

    // Admin explicit updates
    const updatedTask = await Task.findByIdAndUpdate(
        taskId,
        updateData,
        { new: true, runValidators: true }
    );

    if (updatedTask) {
        try {
            const actorId = user?.userId || user?.id || user?._id || updatedTask.createdBy?._id || updatedTask.createdBy;
            let msg = 'Task details were updated by admin.';
            
            if (updateData?.status && String(updateData.status) !== String(previousStatus)) {
                msg = `Status changed to ${updateData.status}`;
            } else if (updateData?.title) {
                msg = `Task title updated to "${updateData.title}"`;
            } else if (updateData?.description) {
                msg = 'Task description was updated.';
            }

            await createTaskUpdateNotifications(updatedTask, actorId, 'TASK_UPDATE', msg);
        } catch (notificationError) {
            console.warn('Task update notification failed:', notificationError.message);
        }
    }

    return updatedTask;
};

export const getTasksService = async (user, filters = {}) => {
    // If user is Admin/SuperAdmin, return all tasks.
    // If user is Employee, only return tasks assigned to them.
    const query = { ...filters };

    if (user.role === 'EMPLOYEE') {
        query.assignedTo = user.userId;
    }

    // Format isArchived boolean - handle strings from axios
    if (filters.isArchived === 'true' || filters.isArchived === true) {
        query.isArchived = true;
    } else {
        query.isArchived = { $ne: true };
    }

    const tasks = await Task.find(query)
        .populate('assignedTo', 'name empId')
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 });

    return tasks;
};

export const getTaskByIdService = async (taskId, user) => {
    const task = await Task.findById(taskId)
        .populate('assignedTo', 'name empId')
        .populate('createdBy', 'name');

    if (!task) {
        throw new AppError('Task not found', 404);
    }

    // Security check: Employee can only view if assigned
    if (user.role === 'EMPLOYEE') {
        const isAssigned = task.assignedTo.some(
            (emp) => emp._id.toString() === user.userId.toString()
        );
        if (!isAssigned) {
            throw new AppError('You do not have permission to view this task', 403);
        }
    }

    return task;
};

export const completeTaskService = async (taskId, user, completionNote) => {
    const task = await Task.findById(taskId);
    if (!task) throw new AppError('Task not found', 404);

    // If employee, check assignment
    if (user.role === 'EMPLOYEE') {
        const isAssigned = task.assignedTo.some(
            (id) => id.toString() === user.userId.toString()
        );
        if (!isAssigned) {
            throw new AppError('You are not assigned to this task', 403);
        }
    }

    task.status = 'COMPLETED';
    task.completionNote = completionNote;
    await task.save();

    try {
        const dateObject = new Date();
        const normalizedDateString = new Date(
            Date.UTC(dateObject.getUTCFullYear(), dateObject.getUTCMonth(), dateObject.getUTCDate())
        );

        await TaskUpdate.create({
            taskId: task._id,
            employeeId: user.userId,
            date: normalizedDateString,
            comment: completionNote
        });
    } catch (err) {
        console.warn('Task completion update thread insert failed');
    }

    try {
        await createTaskUpdateNotifications(task, user.userId, 'TASK_COMPLETED', completionNote);
    } catch (notificationError) {
        console.warn('Task completion notification failed:', notificationError.message);
    }

    return task;
};
export const deleteTaskService = async (taskId) => {
    const task = await Task.findById(taskId);
    if (!task) {
        throw new AppError('Task not found', 404);
    }

    await Task.findByIdAndDelete(taskId);
    return true;
};

export const archiveTaskService = async (taskId, user) => {
    const task = await Task.findById(taskId);
    if (!task) throw new AppError('Task not found', 404);

    task.isArchived = true;
    await task.save();

    try {
        await createTaskUpdateNotifications(task, user.userId, 'TASK_UPDATE', 'Task archived by admin.');
    } catch (err) {
        console.warn('Archival notification failed');
    }

    return task;
};
