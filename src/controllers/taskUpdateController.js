import * as taskUpdateService from '../services/taskUpdateService.js';
import catchAsync from '../utils/catchAsync.js';

export const submitTaskUpdate = catchAsync(async (req, res, next) => {
    const update = await taskUpdateService.createTaskUpdateService(
        req.params.taskId,
        req.user.userId, // Emloyee ID from auth token
        req.body
    );

    res.status(201).json({
        success: true,
        message: 'Task update submitted successfully. Task status updated to IN_PROGRESS.',
        data: update
    });
});

export const getTaskUpdates = catchAsync(async (req, res, next) => {
    const updates = await taskUpdateService.getUpdatesForTaskService(
        req.params.taskId,
        req.user
    );

    res.status(200).json({
        success: true,
        message: 'Task updates fetched successfully',
        data: updates
    });
});

export const getEmployeeTaskUpdates = catchAsync(async (req, res, next) => {
    const updates = await taskUpdateService.getEmployeeTaskUpdatesService(
        req.params.employeeId,
        req.user
    );

    res.status(200).json({
        success: true,
        message: 'Employee task updates fetched successfully',
        data: updates
    });
});
