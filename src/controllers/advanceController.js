import {
    createAdvanceService,
    updateAdvanceService,
    getEmployeeMonthlyAdvancesService,
    getAllAdvancesForMonthService,
    getAllAdvancesService,
    getAllAdvancesForEmployeeService,
    getEmployeeOutstandingAdvanceService
} from '../services/advanceService.js';
import catchAsync from '../utils/catchAsync.js';

export const createAdvance = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await createAdvanceService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Advance created successfully",
        data
    });
});

export const updateAdvance = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await updateAdvanceService(req.params.id, req.body, adminId);
    return res.json({
        success: true,
        message: "Advance updated successfully",
        data
    });
});

export const getEmployeeMonthlyAdvances = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const { month } = req.query;

    if (!month) {
        return res.status(400).json({
            success: false,
            message: "Month query parameter is required (YYYY-MM)",
            data: null
        });
    }

    const data = await getEmployeeMonthlyAdvancesService(employeeId, month);
    return res.json({
        success: true,
        message: "Monthly advances fetched successfully",
        data
    });
});

export const getAllAdvancesForMonth = catchAsync(async (req, res) => {
    const { month } = req.query;
    if (!month) throw new AppError("Month is required", 400);
    const data = await getAllAdvancesForMonthService(month);
    return res.json({ success: true, data });
});

export const getAllAdvances = catchAsync(async (req, res) => {
    const data = await getAllAdvancesService();
    return res.json({ success: true, data });
});

export const getAllAdvancesForEmployee = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getAllAdvancesForEmployeeService(employeeId);
    return res.json({ success: true, message: "Employee advance history fetched", data });
});

export const getEmployeeOutstandingAdvance = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const data = await getEmployeeOutstandingAdvanceService(employeeId);
    return res.json({
        success: true,
        message: "Outstanding advance fetched successfully",
        data
    });
});
