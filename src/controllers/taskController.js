import * as taskService from '../services/taskService.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const createTask = catchAsync(async (req, res, next) => {
    const task = await taskService.createTaskService(req.body, req.user.userId);
    res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task
    });
});

export const updateTask = catchAsync(async (req, res, next) => {
    const task = await taskService.updateTaskService(req.params.id, req.body, req.user);
    res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: task
    });
});

export const getTasks = catchAsync(async (req, res, next) => {
    const tasks = await taskService.getTasksService(req.user, req.query);
    res.status(200).json({
        success: true,
        message: 'Tasks fetched successfully',
        data: tasks
    });
});

export const getTaskById = catchAsync(async (req, res, next) => {
    const task = await taskService.getTaskByIdService(req.params.id, req.user);
    res.status(200).json({
        success: true,
        message: 'Task details fetched successfully',
        data: task
    });
});

export const completeTask = catchAsync(async (req, res, next) => {
    const { completionNote } = req.body;
    const task = await taskService.completeTaskService(req.params.id, req.user, completionNote);
    res.status(200).json({
        success: true,
        message: 'Task marked as completed',
        data: task
    });
});
export const deleteTask = catchAsync(async (req, res, next) => {
    await taskService.deleteTaskService(req.params.id);
    res.status(200).json({
        success: true,
        message: 'Task deleted successfully'
    });
});

export const archiveTask = catchAsync(async (req, res, next) => {
    const task = await taskService.archiveTaskService(req.params.id, req.user);
    res.status(200).json({
        success: true,
        message: 'Task archived successfully',
        data: task
    });
});
