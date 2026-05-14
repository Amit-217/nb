import Advance from '../models/advanceModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

export const createAdvanceService = async (body, adminId) => {
    const { employeeId, amount, date, remarks, repaymentMonth } = body;
    const advanceDate = new Date(date);
    advanceDate.setUTCHours(0, 0, 0, 0);

    // Validate Employee
    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    const advance = await Advance.create({
        employeeId,
        amount,
        date: advanceDate,
        remarks,
        repaymentMonth: repaymentMonth || date.substring(0, 7), // Default to current month
        markedBy: adminId,
    });

    return advance;
};

export const updateAdvanceService = async (id, body, adminId) => {
    const advance = await Advance.findById(id);
    if (!advance) throw new AppError("Advance record not found", 404);

    const { amount, date, remarks, repaidAmount, repaidDate } = body;

    if (amount !== undefined) advance.amount = amount;
    if (remarks !== undefined) advance.remarks = remarks;

    if (date !== undefined) {
        const advanceDate = new Date(date);
        advanceDate.setUTCHours(0, 0, 0, 0);
        advance.date = advanceDate;
    }

    if (repaidAmount !== undefined) {
        advance.repaidAmount = repaidAmount;
        if (repaidAmount >= advance.amount) {
            advance.status = 'PAID';
            advance.isRepaid = true;
        } else if (repaidAmount > 0) {
            advance.status = 'PARTIAL';
        }
    }

    if (repaidDate !== undefined) {
        advance.repaidDate = new Date(repaidDate);
    }

    advance.markedBy = adminId;
    await advance.save();

    return advance;
};

export const getEmployeeMonthlyAdvancesService = async (employeeId, monthString) => {
    // format: YYYY-MM
    const [year, month] = monthString.split('-');
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    const advances = await Advance.find({
        employeeId,
        date: { $gte: startDate, $lte: endDate },
    })
        .populate('markedBy', 'name empId role')
        .sort({ date: 1 });

    return advances;
};

export const getAllAdvancesForMonthService = async (monthString) => {
    const [year, month] = monthString.split('-');
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const advances = await Advance.find({
        date: { $gte: startDate, $lte: endDate },
    })
        .populate('employeeId', 'name empId email')
        .populate('markedBy', 'name empId role')
        .sort({ date: -1 });

    return advances;
};
export const getAllAdvancesService = async () => {
    const advances = await Advance.find({})
        .populate('employeeId', 'name empId email')
        .populate('markedBy', 'name empId role')
        .sort({ date: -1 });
    return advances;
};

export const getAllAdvancesForEmployeeService = async (employeeId) => {
    const advances = await Advance.find({ employeeId }).sort({ date: -1 });
    return advances;
};

export const getEmployeeOutstandingAdvanceService = async (employeeId) => {
    const advances = await Advance.find({
        employeeId,
        status: { $ne: 'PAID' }
    });

    const totalOutstanding = advances.reduce((sum, adv) => {
        return sum + (adv.amount - (adv.repaidAmount || 0));
    }, 0);

    return {
        totalOutstanding,
        advances // optional: return the list of pending advances
    };
};
