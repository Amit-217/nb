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
    const monthStart = new Date(Date.UTC(year, monthNum - 1, 1));
    const endDate = new Date(Date.UTC(year, monthNum, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();

    // 2. Fetch Applicable Salary Config based on month-level effectiveFrom
    const activeSalary = await SalaryConfig.findOne({
        employeeId,
        effectiveFrom: { $lte: monthStart }
    }).sort({ effectiveFrom: -1, createdAt: -1 });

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

    const markedDaysCount = await OfficeAttendance.countDocuments({
        employeeId: new mongoose.Types.ObjectId(employeeId),
        date: { $gte: startDate, $lte: endDate }
    });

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
    const notMarkedDays = Math.max(0, daysInMonth - markedDaysCount);

    // 4. Aggregate Overtime (Only APPROVED)
    const overtimeRecords = await Overtime.find({
        employeeId,
        date: { $gte: startDate, $lte: endDate },
        status: 'APPROVED'
    });

    const overtimeUnits = overtimeRecords.reduce((sum, record) => sum + record.units, 0);
    
    // OT uses fixed 30-day rate as requested.
    // 1 overtime unit = 1 day.
    const defaultOTRate = perDaySalaryForOT;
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
    const bonusAmount = 0; // Default to zero unless provided

    // 6. Calculate Net Salary
    // If payable days equals total days in month → base salary is paid, otherwise deduct absent/unmarked days.
    const nonPayableDays = daysInMonth - payableDays;
    const deductionAmount = payableDays >= daysInMonth
        ? 0
        : nonPayableDays * perDaySalaryForDeduction;

    const grossSalary = baseSalary + overtimeAmount + bonusAmount;
    const netSalary = Math.max(0, grossSalary - deductionAmount);

    return {
        employeeId,
        month,
        baseSalary,
        grossSalary,
        perDaySalary: perDaySalaryForDeduction,
        daysInMonth,
        payableDays,
        absentDays: totalAbsent,
        notMarkedDays,
        overtimeUnits,
        overtimeAmount,
        advanceTotal: 0,
        totalOutstandingAdvance,
        deductionAmount,
        standardDeduction: 0,
        bonusAmount,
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
    
    // 4. Apply manual Standard Deduction, Advance deduction and Bonus
    const manualStandardDeduction = Number(body.standardDeduction || 0);
    const manualAdvanceDeduction = Number(body.advanceDeduction || 0);
    const bonusAmount = Number(body.bonusAmount || 0);

    if (manualStandardDeduction < 0) {
        throw new AppError('Standard deduction cannot be negative', 400);
    }
    if (manualAdvanceDeduction < 0) {
        throw new AppError('Advance deduction cannot be negative', 400);
    }
    if (manualAdvanceDeduction > details.totalOutstandingAdvance) {
        throw new AppError('Advance deduction cannot be greater than outstanding advance', 400);
    }

    details.standardDeduction = manualStandardDeduction;
    details.advanceTotal = manualAdvanceDeduction;
    details.bonusAmount = bonusAmount;
    details.grossSalary = details.baseSalary + details.overtimeAmount + bonusAmount;
    details.netSalary = Math.max(0,
        details.grossSalary - details.deductionAmount - details.standardDeduction - manualAdvanceDeduction
    );

    const session = await mongoose.startSession();
    try {
        let salaryRecord;
        await session.withTransaction(async () => {
            salaryRecord = await SalaryRecord.create([{ 
                ...details,
                generatedBy: adminId,
                isLocked: true,
                status: 'DRAFT',
                note: note || '',
            }], { session });

            if (manualAdvanceDeduction > 0) {
                await reconcileAdvances(employeeId, manualAdvanceDeduction, session);
            }
        });

        return salaryRecord[0];
    } finally {
        session.endSession();
    }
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

const reconcileAdvances = async (employeeId, amountToDeduct, session = null) => {
    let remainingDeduction = amountToDeduct;
    const pendingAdvances = await Advance.find({
        employeeId,
        status: { $ne: 'PAID' }
    }).sort({ date: 1 }).session(session);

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
        await adv.save({ session });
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

    const session = await mongoose.startSession();
    try {
        await session.withTransaction(async () => {
            if (record.advanceTotal > 0) {
                await revertAdvances(record.employeeId, record.advanceTotal, session);
            }

            await SalaryRecord.findByIdAndDelete(id).session(session);
        });
        return true;
    } finally {
        session.endSession();
    }
};

const revertAdvances = async (employeeId, amountToRevert, session = null) => {
    let remainingReversion = amountToRevert;
    // Fetch recently repaid advances, sorting by descending repaidDate
    const paidAdvances = await Advance.find({
        employeeId,
        repaidAmount: { $gt: 0 }
    }).sort({ repaidDate: -1 }).session(session);

    for (const adv of paidAdvances) {
        if (remainingReversion <= 0) break;

        const amountToSubtract = Math.min(remainingReversion, adv.repaidAmount);
        
        adv.repaidAmount -= amountToSubtract;
        remainingReversion -= amountToSubtract;

        if (adv.repaidAmount === 0) {
            adv.status = 'PENDING';
            adv.isRepaid = false;
            adv.repaidDate = null;
        } else {
            adv.status = 'PARTIAL';
            adv.isRepaid = false;
        }
        await adv.save({ session });
    }
};
