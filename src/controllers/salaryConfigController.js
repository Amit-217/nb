import {
    createSalaryConfigService,
    getCurrentSalaryConfigService,
    getSalaryHistoryService,
    getAllSalaryConfigsService,
    toggleSalaryConfigService
} from '../services/salaryConfigService.js';
import catchAsync from '../utils/catchAsync.js';

export const createSalaryConfig = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await createSalaryConfigService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Salary configuration created successfully",
        data
    });
});

export const getCurrentSalaryConfig = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getCurrentSalaryConfigService(employeeId);
    return res.json({
        success: true,
        message: "Current salary fetched successfully",
        data
    });
});

export const getSalaryHistory = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getSalaryHistoryService(employeeId);
    return res.json({
        success: true,
        message: "Salary history fetched successfully",
        data
    });
});

export const getAllSalaryConfigs = catchAsync(async (req, res) => {
    const data = await getAllSalaryConfigsService();
    return res.json({ success: true, data });
});

export const toggleSalaryConfig = catchAsync(async (req, res) => {
    const { id } = req.params;
    const data = await toggleSalaryConfigService(id);
    return res.json({
        success: true,
        message: "Salary configuration toggled successfully",
        data
    });
});
