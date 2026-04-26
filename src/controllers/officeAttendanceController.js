import {
    markAttendanceService,
    bulkMarkAttendanceService,
    updateAttendanceService,
    getAttendanceByDateService,
    getEmployeeMonthlyAttendanceService,
    getMonthlyAttendanceBulkService,
    getYearlyAttendanceService,
    getLeaveBalanceService,
    exportAttendanceToCSVService
} from '../services/officeAttendanceService.js';
import catchAsync from '../utils/catchAsync.js';
import AppError from '../utils/AppError.js';

export const markAttendance = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await markAttendanceService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Attendance marked successfully",
        data
    });
});

export const bulkMarkAttendance = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await bulkMarkAttendanceService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Bulk attendance processed",
        data
    });
});

export const updateAttendance = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await updateAttendanceService(req.params.id, req.body, adminId);
    return res.json({
        success: true,
        message: "Attendance updated successfully",
        data
    });
});

export const getAttendanceByDate = catchAsync(async (req, res) => {
    const { date } = req.query;
    if (!date) {
        return res.status(400).json({
            success: false,
            message: "Date query parameter is required (YYYY-MM-DD)",
            data: null
        });
    }
    const data = await getAttendanceByDateService(date);
    return res.json({
        success: true,
        message: "Attendance records fetched successfully",
        data
    });
});

export const getEmployeeMonthlyAttendance = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const { month } = req.query;
    if (!month) {
        return res.status(400).json({
            success: false,
            message: "Month query parameter is required (YYYY-MM)",
            data: null
        });
    }
    const data = await getEmployeeMonthlyAttendanceService(employeeId, month);
    return res.json({
        success: true,
        message: "Monthly attendance fetched successfully",
        data
    });
});

export const getMonthlyAttendanceBulk = catchAsync(async (req, res) => {
    const { month } = req.query;
    if (!month) throw new AppError("Month is required", 400);
    const data = await getMonthlyAttendanceBulkService(month);
    return res.json({
        success: true,
        message: "Monthly attendance records fetched",
        data
    });
});

export const getYearlyAttendance = catchAsync(async (req, res) => {
    const { year } = req.query;
    if (!year) throw new AppError("Year is required", 400);
    const data = await getYearlyAttendanceService(year);
    return res.json({
        success: true,
        message: "Yearly attendance records fetched",
        data
    });
});

export const getLeaveBalance = catchAsync(async (req, res) => {
    const { year } = req.query;
    const data = await getLeaveBalanceService(year);
    return res.json({
        success: true,
        message: "Leave balance fetched successfully",
        data
    });
});

export const exportAttendance = catchAsync(async (req, res) => {
    const { month, date } = req.query;
    const exportParam = date || month;
    if (!exportParam) throw new AppError("Month or Date is required", 400);

    const csvData = await exportAttendanceToCSVService(exportParam);
    
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.attachment(`NIIT_Attendance_${exportParam}.csv`);
    return res.status(200).send(csvData);
});
