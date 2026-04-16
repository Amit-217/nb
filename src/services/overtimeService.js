import Overtime from '../models/overtimeModel.js';
import OfficeAttendance from '../models/officeAttendanceModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

/**
 * Validates overtime logic based on the user's attendance for the day.
 */
const validateOvertimeUnits = async (employeeId, dateObj, units) => {
    // Fetch Attendance directly
    const attendance = await OfficeAttendance.findOne({ employeeId, date: dateObj });

    if (!attendance) {
        throw new AppError("Cannot mark overtime: Attendance record not found for this date", 400);
    }

    if (attendance.status === 'ABSENT' || attendance.status === 'LEAVE') {
        throw new AppError(`Cannot mark overtime: Employee was ${attendance.status} on this date`, 400);
    }

    if (attendance.status === 'PRESENT' && units > 3) {
        throw new AppError("Overtime for a PRESENT day cannot exceed 3 units", 400);
    }

    if (attendance.status === 'HOLIDAY' && units > 3) {
        throw new AppError("Overtime for a HOLIDAY cannot exceed 3 units", 400);
    }
};

export const markOvertimeService = async (body, adminId) => {
    const { employeeId, date, units } = body;
    const overtimeDate = new Date(date);
    overtimeDate.setUTCHours(0, 0, 0, 0);

    const now = new Date();
    if (overtimeDate > now) {
        throw new AppError("Cannot log overtime for future dates.", 400);
    }

    // Validate Employee Extra Check
    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    // Check Duplicate
    const existing = await Overtime.findOne({ employeeId, date: overtimeDate });
    if (existing) {
        throw new AppError("Overtime already marked for this date", 400);
    }

    // Business Rules validation
    await validateOvertimeUnits(employeeId, overtimeDate, units);

    // Create
    const overtime = await Overtime.create({
        employeeId,
        date: overtimeDate,
        units,
        markedBy: adminId,
    });

    return overtime;
};

export const updateOvertimeService = async (id, body, adminId) => {
    const overtime = await Overtime.findById(id);
    if (!overtime) throw new AppError("Overtime record not found", 404);

    const { units } = body;

    // Validate limits before updating units against the exact date of that entry
    await validateOvertimeUnits(overtime.employeeId, overtime.date, units);

    overtime.units = units;
    overtime.markedBy = adminId;
    await overtime.save();

    return overtime;
};

export const getOvertimeByDateService = async (date) => {
    const overtimeDate = new Date(date);
    overtimeDate.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(overtimeDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const overtimes = await Overtime.find({
        date: { $gte: overtimeDate, $lte: endOfDay },
    })
        .populate('employeeId', 'name empId email mobile')
        .populate('markedBy', 'name empId role');

    return overtimes;
};

export const getEmployeeMonthlyOvertimeService = async (employeeId, monthString) => {
    // format: YYYY-MM
    const [year, month] = monthString.split('-');
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    const overtimes = await Overtime.find({
        employeeId,
        date: { $gte: startDate, $lte: endDate },
    })
        .populate('markedBy', 'name empId role')
        .sort({ date: 1 });

    return overtimes;
};

export const approveOvertimeService = async (id, status, adminId) => {
    const overtime = await Overtime.findById(id);
    if (!overtime) throw new AppError("Overtime record not found", 404);

    overtime.status = status;
    overtime.markedBy = adminId;
    await overtime.save();

    return overtime;
};

export const getAllOvertimeForMonthService = async (monthString) => {
    const [year, month] = monthString.split('-');
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const overtimes = await Overtime.find({
        date: { $gte: startDate, $lte: endDate },
    })
        .populate('employeeId', 'name empId email mobile')
        .populate('markedBy', 'name empId role')
        .sort({ date: -1 });

    return overtimes;
};
