import {
    generateSalaryService,
    getEmployeeSalaryRecordService,
    getAllSalaryRecordsForMonthService,
    bulkPaySalaryService
} from '../services/salaryRecordService.js';
import catchAsync from '../utils/catchAsync.js';

export const generateSalary = catchAsync(async (req, res) => {
    const adminId = req.user.userId;
    const data = await generateSalaryService(req.body, adminId);
    return res.status(201).json({
        success: true,
        message: "Salary record generated successfully",
        data
    });
});

export const bulkPaySalary = catchAsync(async (req, res) => {
    const { recordIds } = req.body;
    const count = await bulkPaySalaryService(recordIds);
    return res.status(200).json({
        success: true,
        message: `Successfully processed payout for ${count} records`,
        data: { count }
    });
});

export const getEmployeeSalaryRecord = catchAsync(async (req, res) => {
    const { employeeId } = req.params;
    const { month } = req.query;
    const data = await getEmployeeSalaryRecordService(employeeId, month);
    return res.json({
        success: true,
        message: "Salary record fetched successfully",
        data
    });
});

export const getAllSalaryRecordsForMonth = catchAsync(async (req, res) => {
    const { month } = req.query;
    const data = await getAllSalaryRecordsForMonthService(month);
    return res.json({
        success: true,
        message: "Monthly salary records fetched successfully",
        data
    });
});
