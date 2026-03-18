import {
    markOvertimeService,
    updateOvertimeService,
    getOvertimeByDateService,
    getEmployeeMonthlyOvertimeService,
    approveOvertimeService,
    getAllOvertimeForMonthService
} from '../services/overtimeService.js';
import catchAsync from '../utils/catchAsync.js';

export const markOvertime = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await markOvertimeService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Overtime marked successfully",
        data
    });
});

export const approveOvertime = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const { status } = req.body;
    const data = await approveOvertimeService(req.params.id, status, adminId);
    return res.json({
        success: true,
        message: `Overtime ${status.toLowerCase()} successfully`,
        data
    });
});

export const updateOvertime = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await updateOvertimeService(req.params.id, req.body, adminId);
    return res.json({
        success: true,
        message: "Overtime updated successfully",
        data
    });
});

export const getOvertimeByDate = catchAsync(async (req, res) => {
    const { date } = req.query;
    if (!date) {
        return res.status(400).json({
            success: false,
            message: "Date query parameter is required (YYYY-MM-DD)",
            data: null
        });
    }
    const data = await getOvertimeByDateService(date);
    return res.json({
        success: true,
        message: "Overtime records fetched successfully",
        data
    });
});

export const getEmployeeMonthlyOvertime = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const { month } = req.query;
    if (!month) {
        return res.status(400).json({
            success: false,
            message: "Month query parameter is required (YYYY-MM)",
            data: null
        });
    }
    const data = await getEmployeeMonthlyOvertimeService(employeeId, month);
    return res.json({
        success: true,
        message: "Monthly overtime fetched successfully",
        data
    });
});

export const getAllOvertimeForMonth = catchAsync(async (req, res) => {
    const { month } = req.query;
    if (!month) {
        return res.status(400).json({ success: false, message: "Month query parameter is required", data: null });
    }
    const data = await getAllOvertimeForMonthService(month);
    return res.json({ success: true, message: "All overtime fetched", data });
});
