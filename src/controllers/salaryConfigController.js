import {
    createSalaryConfigService,
    getCurrentSalaryConfigService,
    getSalaryHistoryService,
    getSalaryForDateService,
    getAllSalaryConfigsService,
    getFutureSalaryConfigsService,
    getSalaryConfigOverviewService,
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

export const getSalaryForDate = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const { date } = req.query; // expected YYYY-MM or YYYY-MM-DD
    if (!date) {
        return res.status(400).json({ success: false, message: 'Query parameter `date` is required (YYYY-MM or YYYY-MM-DD)' });
    }

    const data = await getSalaryForDateService(employeeId, date);
    if (!data) {
        return res.status(404).json({ success: false, message: 'No salary configuration found for the provided date' });
    }

    return res.json({ success: true, message: 'Salary configuration fetched for date', data });
});

export const getFutureSalaryConfigs = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getFutureSalaryConfigsService(employeeId);
    return res.json({ success: true, message: 'Future salary configurations fetched successfully', data });
});

export const getSalaryConfigOverview = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getSalaryConfigOverviewService(employeeId);
    return res.json({ success: true, message: 'Salary configuration overview fetched successfully', data });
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
