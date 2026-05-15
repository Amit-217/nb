import mongoose from 'mongoose';
import SalaryRecord from '../models/salaryRecordModel.js';
import User from '../models/userModel.js';
import SalaryConfig from '../models/salaryConfigModel.js';
import OfficeAttendance from '../models/officeAttendanceModel.js';
import Overtime from '../models/overtimeModel.js';
import Advance from '../models/advanceModel.js';
import AppError from '../utils/AppError.js';

const calculateSalaryDetails = async (employeeId, month) => {
    // 1. Validate Employee
    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError('Employee not found', 404);

    // Calculate strict date bounds for the provided month YYYY-MM
    const [yearStr, monthStr] = month.split('-');
    const year = parseInt(yearStr, 10);
    const monthNum = parseInt(monthStr, 10);

    const startDate = new Date(Date.UTC(year, monthNum - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNum, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(year, monthNum, 0).getDate();

    // 2. Fetch Applicable Salary Config
    const activeSalary = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: endDate }
    }).sort({ effectiveFrom: -1 });

    if (!activeSalary) {
        throw new AppError('No applicable salary configuration found for this employee in this month', 400);
    }

    const baseSalary = activeSalary.monthlySalary;

    // Deduction uses actual days in month; OT uses fixed 30-day rate
    const perDaySalaryForDeduction = baseSalary / daysInMonth;
    const perDaySalaryForOT = baseSalary / 30;

    // 3. Calculate Attendance counts
    const attendanceCounts = await OfficeAttendance.aggregate([
        {
            $match: {
                employeeId: new mongoose.Types.ObjectId(employeeId),
                date: { $gte: startDate, $lte: endDate }
            }
        },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);

    const counts = {
        PRESENT: 0,
        HOLIDAY: 0,
        LEAVE: 0,
        ABSENT: 0
    };

    attendanceCounts.forEach(c => {
        if (counts.hasOwnProperty(c._id)) {
            counts[c._id] = c.count;
        }
    });

    const payableDays = counts.PRESENT + counts.HOLIDAY + counts.LEAVE;
    const totalAbsent = counts.ABSENT;

    // 4. Aggregate Overtime (Only APPROVED)
    const overtimeRecords = await Overtime.find({
        employeeId,
        date: { $gte: startDate, $lte: endDate },
        status: 'APPROVED'
    });

    const overtimeUnits = overtimeRecords.reduce((sum, record) => sum + record.units, 0);
    
    // OT uses fixed 30-day rate as requested
    const defaultOTRate = perDaySalaryForOT / 8; // Assuming 8-hour shift units
    const overtimeAmount = overtimeUnits * (activeSalary.overtimeRate || defaultOTRate);

    // 5. Calculate Total Outstanding Advance
    const pendingAdvances = await Advance.find({
        employeeId,
        status: { $ne: 'PAID' }
    });

    const totalOutstandingAdvance = pendingAdvances.reduce((sum, adv) => {
        return sum + (adv.amount - (adv.repaidAmount || 0));
    }, 0);

    const advanceTotal = 0; // Default to 0 for calculation, will be overridden by manual entry


    // 6. Calculate Net Salary
    // If payable days equals total days in month → full salary (no deduction)
    // Otherwise → pay only for payable days (deduct ALL non-payable days including unmarked)
    const nonPayableDays = daysInMonth - payableDays;
    const deductionAmount = payableDays >= daysInMonth
        ? 0
        : nonPayableDays * perDaySalaryForDeduction;

    // pfAmount = 0 here; will be set manually in generateSalaryService
    const netSalary = Math.max(0, baseSalary - deductionAmount);

    return {
        employeeId,
        month,
        baseSalary,
        perDaySalary: perDaySalaryForDeduction,
        daysInMonth,
        payableDays,
        absentDays: totalAbsent,
        overtimeUnits,
        overtimeAmount,
        advanceTotal: 0,
        totalOutstandingAdvance,
        deductionAmount,
        pfAmount: 0,
        netSalary,
        employeeDetails: {
            name: employee.name,
            empId: employee.empId,
            email: employee.email
        }
    };
};

export const generateSalaryService = async (body, adminId) => {
    const { employeeId, month, note } = body;

    // 1. Check if Salary for this month already exists
    const existingRecord = await SalaryRecord.findOne({ employeeId, month });
    if (existingRecord) {
        throw new AppError('Salary record for this month has already been generated', 400);
    }

    // 3. Perform Calculations
    const details = await calculateSalaryDetails(employeeId, month);
    
    // 4. Apply manual PF and Advance deductions
    const manualPfDeduction = Number(body.pfDeduction || 0);
    const manualAdvanceDeduction = Number(body.advanceDeduction || 0);
    details.pfAmount = manualPfDeduction;
    details.advanceTotal = manualAdvanceDeduction;
    details.netSalary = Math.max(0, details.netSalary - manualPfDeduction - manualAdvanceDeduction);

    // 5. Save Record
    const salaryRecord = await SalaryRecord.create({
        ...details,
        generatedBy: adminId,
        isLocked: true,
        status: 'DRAFT',
        note: note || '',
    });

    // 6. Reconcile advances immediately on generation (deduction = repayment)
    if (manualAdvanceDeduction > 0) {
        await reconcileAdvances(employeeId, manualAdvanceDeduction);
    }

    return salaryRecord;
};


export const previewSalaryService = async (employeeId, month) => {
    // This allows seeing current income without creating a record or restricting by month end
    const details = await calculateSalaryDetails(employeeId, month);
    return details;
};

export const bulkPaySalaryService = async (recordIds) => {
    // Note: Generation is already restricted to end-of-month. 
    // Payout can happen anytime once the record exists.
    const records = await SalaryRecord.find({ _id: { $in: recordIds }, status: 'DRAFT' });
    
    for (const record of records) {
        record.status = 'PAID';
        await record.save();
    }

    return records.length;
};

const reconcileAdvances = async (employeeId, amountToDeduct) => {
    let remainingDeduction = amountToDeduct;
    const pendingAdvances = await Advance.find({
        employeeId,
        status: { $ne: 'PAID' }
    }).sort({ date: 1 });

    for (const adv of pendingAdvances) {
        if (remainingDeduction <= 0) break;

        const outstanding = adv.amount - (adv.repaidAmount || 0);
        const deductionForThisAdv = Math.min(remainingDeduction, outstanding);

        adv.repaidAmount = (adv.repaidAmount || 0) + deductionForThisAdv;
        adv.repaidDate = new Date();
        remainingDeduction -= deductionForThisAdv;

        if (adv.repaidAmount >= adv.amount) {
            adv.status = 'PAID';
            adv.isRepaid = true;
        } else if (adv.repaidAmount > 0) {
            adv.status = 'PARTIAL';
        }
        await adv.save();
    }
};

export const updateSalaryRecordStatusService = async (id, status) => {
    const allowedStatuses = ['DRAFT', 'PAID'];
    if (!allowedStatuses.includes(status)) {
        throw new AppError('Invalid salary record status', 400);
    }

    const record = await SalaryRecord.findById(id);
    if (!record) throw new AppError('Salary record not found', 404);

    record.status = status;
    await record.save();

    // Advance reconciliation happens at salary generation time, not on status change.

    await record.populate('employeeId', 'name empId email');
    return record;
};

export const getEmployeeSalaryRecordService = async (employeeId, month) => {
    if (!month) {
        throw new AppError('Month parameter (YYYY-MM) is required', 400);
    }

    const record = await SalaryRecord.findOne({ employeeId, month })
        .populate('generatedBy', 'name empId role')
        .populate('employeeId', 'name empId email');

    if (!record) {
        throw new AppError('Salary record not found for this month', 404);
    }

    return record;
};

export const getAllSalaryRecordsForEmployeeService = async (employeeId) => {
    const records = await SalaryRecord.find({ employeeId })
        .populate('employeeId', 'name empId email')
        .populate('generatedBy', 'name empId role')
        .sort({ month: -1 });
    return records;
};

export const getAllSalaryRecordsForMonthService = async (month) => {
    if (!month) {
        throw new AppError('Month string (YYYY-MM) is required', 400);
    }

    const records = await SalaryRecord.find({ month })
        .populate('employeeId', 'name empId email')
        .populate('generatedBy', 'name empId role')
        .sort({ createdAt: -1 });

    return records;
};
export const deleteSalaryRecordService = async (id) => {
    const record = await SalaryRecord.findById(id);
    if (!record) throw new AppError('Salary record not found', 404);

    // If already PAID, maybe restrict deletion? 
    // Usually, admins should be allowed to dev-correct records. 
    // But if paid, it affects finances.
    // For now, allow deletion but maybe warn in frontend.

    await SalaryRecord.findByIdAndDelete(id);
    return true;
};
