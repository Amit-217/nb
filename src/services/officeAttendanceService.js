import OfficeAttendance from '../models/officeAttendanceModel.js';
import Overtime from '../models/overtimeModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

// --- CUTOFF / OT helpers ---

const getTotalApprovedOTUnits = async (employeeId) => {
    const records = await Overtime.find({ employeeId, status: 'APPROVED', units: { $gt: 0 } });
    return records.reduce((sum, r) => sum + r.units, 0);
};

// Deducts 1 unit from the oldest APPROVED OT record with units > 0
const deductOTUnit = async (employeeId) => {
    const record = await Overtime.findOne({ employeeId, status: 'APPROVED', units: { $gt: 0 } }).sort({ date: 1 });
    if (!record) throw new AppError('No approved overtime units available to use for CUTOFF.', 400);
    record.units -= 1;
    await record.save();
};

// Restores 1 unit to the most recent APPROVED OT record (undo CUTOFF)
const restoreOTUnit = async (employeeId) => {
    const record = await Overtime.findOne({ employeeId, status: 'APPROVED' }).sort({ date: -1 });
    if (record) {
        record.units += 1;
        await record.save();
    }
};

export const markAttendanceService = async (body, adminId) => {
    const { employeeId, date, status } = body;
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    const now = new Date();
    if (attendanceDate > now) {
        throw new AppError("Cannot mark attendance for future dates.", 400);
    }

    // Check if user exists
    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    // Check duplicate
    const existing = await OfficeAttendance.findOne({ employeeId, date: attendanceDate });
    if (existing) {
        throw new AppError("Attendance already marked for this date", 400);
    }

    // Check leave limit
    if (status === 'LEAVE') {
        const yearStart = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 0, 1));
        const yearEnd = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 11, 31, 23, 59, 59, 999));

        const leaveCount = await OfficeAttendance.countDocuments({
            employeeId,
            status: 'LEAVE',
            date: { $gte: yearStart, $lte: yearEnd },
        });

        if (leaveCount >= 22) {
            throw new AppError("Leave limit exceeded (Max 22 per year).", 400);
        }
    }

    if (status === 'CUTOFF') {
        const available = await getTotalApprovedOTUnits(employeeId);
        if (available < 1) {
            throw new AppError('Cannot mark CUTOFF: employee has no approved overtime units available.', 400);
        }
    }

    const attendance = await OfficeAttendance.create({
        employeeId,
        date: attendanceDate,
        status,
        markedBy: adminId,
    });

    if (status === 'CUTOFF') {
        await deductOTUnit(employeeId);
    }

    return attendance;
};

export const bulkMarkAttendanceService = async (body, adminId) => {
    const { attendances, date } = body;
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    const now = new Date();
    if (attendanceDate > now) {
        throw new AppError("Cannot bulk mark attendance for future dates.", 400);
    }

    const yearStart = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 0, 1));
    const yearEnd = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 11, 31, 23, 59, 59, 999));

    const results = [];
    const errors = [];

    for (const record of attendances) {
        try {
            const { employeeId, status } = record;

            const employee = await User.findById(employeeId);
            if (!employee) {
                errors.push({ employeeId, message: "Employee not found" });
                continue;
            }

            const existing = await OfficeAttendance.findOne({ employeeId, date: attendanceDate });
            if (existing) {
                errors.push({ employeeId, message: "Attendance already marked for this date" });
                continue;
            }

            if (status === 'LEAVE') {
                const leaveCount = await OfficeAttendance.countDocuments({
                    employeeId,
                    status: 'LEAVE',
                    date: { $gte: yearStart, $lte: yearEnd },
                });

                if (leaveCount >= 22) {
                    errors.push({ employeeId, message: "Leave limit exceeded (Max 22 per year)." });
                    continue;
                }
            }

            if (status === 'CUTOFF') {
                const available = await getTotalApprovedOTUnits(employeeId);
                if (available < 1) {
                    errors.push({ employeeId, message: 'Cannot mark CUTOFF: no approved overtime units available.' });
                    continue;
                }
            }

            const attendance = await OfficeAttendance.create({
                employeeId,
                date: attendanceDate,
                status,
                markedBy: adminId,
            });

            if (status === 'CUTOFF') {
                await deductOTUnit(employeeId);
            }

            results.push(attendance);
        } catch (error) {
            errors.push({ employeeId: record.employeeId, message: error.message });
        }
    }

    return { results, errors };
};

export const updateAttendanceService = async (id, body, adminId) => {
    const attendance = await OfficeAttendance.findById(id);
    if (!attendance) {
        throw new AppError("Attendance record not found", 404);
    }

    const { status } = body;

    const oldStatus = attendance.status;

    if (status === 'LEAVE' && oldStatus !== 'LEAVE') {
        const attendanceDate = attendance.date;
        const yearStart = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 0, 1));
        const yearEnd = new Date(Date.UTC(attendanceDate.getUTCFullYear(), 11, 31, 23, 59, 59, 999));

        const leaveCount = await OfficeAttendance.countDocuments({
            employeeId: attendance.employeeId,
            status: 'LEAVE',
            date: { $gte: yearStart, $lte: yearEnd },
        });

        if (leaveCount >= 22) {
            throw new AppError("Leave limit exceeded (Max 22 per year).", 400);
        }
    }

    if (status === 'CUTOFF' && oldStatus !== 'CUTOFF') {
        const available = await getTotalApprovedOTUnits(attendance.employeeId);
        if (available < 1) {
            throw new AppError('Cannot mark CUTOFF: employee has no approved overtime units available.', 400);
        }
    }

    attendance.status = status;
    attendance.markedBy = adminId;
    await attendance.save();

    // Deduct OT when switching TO CUTOFF
    if (status === 'CUTOFF' && oldStatus !== 'CUTOFF') {
        await deductOTUnit(attendance.employeeId);
    }

    // Restore OT when switching FROM CUTOFF
    if (oldStatus === 'CUTOFF' && status !== 'CUTOFF') {
        await restoreOTUnit(attendance.employeeId);
    }

    return attendance;
};

export const getAttendanceByDateService = async (date) => {
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(attendanceDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const attendances = await OfficeAttendance.find({
        date: { $gte: attendanceDate, $lte: endOfDay }
    })
        .populate('employeeId', 'name empId email mobile')
        .populate('markedBy', 'name empId role');

    return attendances;
};

export const getMonthlyAttendanceBulkService = async (monthString) => {
    const [year, month] = monthString.split('-').map(Number);
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const records = await OfficeAttendance.find({
        date: { $gte: startDate, $lte: endDate }
    })
        .populate('employeeId', 'name empId role')
        .populate('markedBy', 'name empId role');

    return records;
};

export const getYearlyAttendanceService = async (yearString) => {
    const year = Number(yearString);
    const startDate = new Date(Date.UTC(year, 0, 1));
    const endDate = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

    const records = await OfficeAttendance.find({
        date: { $gte: startDate, $lte: endDate }
    })
        .populate('employeeId', 'name empId role')
        .populate('markedBy', 'name empId role');

    return records;
};

export const getEmployeeMonthlyAttendanceService = async (employeeId, monthString) => {
    // monthString format: YYYY-MM
    const [year, month] = monthString.split('-');
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

    const employee = await User.findById(employeeId);
    if (!employee) throw new AppError("Employee not found", 404);

    const attendances = await OfficeAttendance.find({
        employeeId,
        date: { $gte: startDate, $lte: endDate }
    })
        .populate('markedBy', 'name empId role')
        .sort({ date: 1 });

    return attendances;
};

export const getLeaveBalanceService = async (yearString) => {
    const year = Number(yearString || new Date().getFullYear());
    const yearStart = new Date(Date.UTC(year, 0, 1));
    const yearEnd = new Date(Date.UTC(year, 11, 31, 23, 59, 59, 999));

    const LEAVE_LIMIT = 22;

    const employees = await User.find({ isActive: true }).select('name empId role');

    const leaveCounts = await OfficeAttendance.aggregate([
        {
            $match: {
                status: 'LEAVE',
                date: { $gte: yearStart, $lte: yearEnd }
            }
        },
        {
            $group: {
                _id: '$employeeId',
                leaveUsed: { $sum: 1 }
            }
        }
    ]);

    const leaveMap = new Map();
    leaveCounts.forEach(item => leaveMap.set(item._id.toString(), item.leaveUsed));

    return employees.map(emp => {
        const leaveUsed = leaveMap.get(emp._id.toString()) || 0;
        return {
            employeeId: emp._id,
            name: emp.name,
            empId: emp.empId,
            role: emp.role,
            leaveUsed,
            leaveBalance: LEAVE_LIMIT - leaveUsed,
            leaveLimit: LEAVE_LIMIT,
            year,
        };
    });
};

export const exportAttendanceToCSVService = async (param) => {
    try {
        const isDaily = param.split('-').length === 3;
        const allEmployees = await User.find({ isActive: true }).select('name empId role email mobile');

        if (isDaily) {
            // --- DAILY EXPORT ---
            const targetDate = new Date(param);
            targetDate.setUTCHours(0,0,0,0);
            const endOfDay = new Date(targetDate);
            endOfDay.setUTCHours(23, 59, 59, 999);

            const attendances = await OfficeAttendance.find({
                date: { $gte: targetDate, $lte: endOfDay }
            }).populate('markedBy', 'name');

            // Quick lookup map
            const attMap = new Map();
            attendances.forEach(a => {
                if (a.employeeId) attMap.set(a.employeeId.toString(), a);
            });

            let csv = `\uFEFFNIIT NDT - DAILY ATTENDANCE REPORT\n`;
            csv += `Date: ${param}, Generated On: ${new Date().toLocaleString()}\n\n`;
            csv += 'Employee Name,Employee ID,Role,Status,Marked By\n';

            allEmployees.forEach(emp => {
                const att = attMap.get(emp._id.toString());
                const status = att ? att.status : 'NOT MARKED';
                const marker = att?.markedBy?.name || '-';
                csv += `"${emp.name || ''}","${emp.empId || ''}","${emp.role || ''}","${status}","${marker}"\n`;
            });

            return csv;

        } else {
            // --- MONTHLY EXPORT ---
            const [year, month] = param.split('-').map(Number);
            const startDate = new Date(Date.UTC(year, month - 1, 1));
            const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
            const daysInMonth = new Date(year, month, 0).getDate();

            const attendances = await OfficeAttendance.find({
                date: { $gte: startDate, $lte: endDate }
            });

            // Optimized Lookup: Map[empId][day]
            const attMap = new Map();
            attendances.forEach(a => {
                if (!a.employeeId) return;
                const eid = a.employeeId.toString();
                if (!attMap.has(eid)) attMap.set(eid, new Map());
                const day = new Date(a.date).getUTCDate();
                attMap.get(eid).set(day, a.status);
            });

            let csv = `\uFEFFNIIT NDT - ATTENDANCE REPORT (MONTHLY)\n`;
            csv += `Month: ${param}, Generated On: ${new Date().toLocaleString()}\n\n`;

            let header = 'Employee Name,Employee ID,Role,Email,Mobile';
            for (let i = 1; i <= daysInMonth; i++) header += `,${i}`;
            header += ',Total Days,Present,Absent,Leave,Holiday,Working Days,Payable Days\n';
            csv += header;

            allEmployees.forEach(emp => {
                let row = `"${emp.name || ''}","${emp.empId || ''}","${emp.role || ''}","${emp.email || ''}","${emp.mobile || ''}"`;
                let stats = { PRESENT: 0, ABSENT: 0, LEAVE: 0, HOLIDAY: 0 };
                const empAtts = attMap.get(emp._id.toString());

                for (let day = 1; day <= daysInMonth; day++) {
                    const status = empAtts ? empAtts.get(day) : null;
                    if (status) {
                        row += `,${status.charAt(0)}`;
                        stats[status] = (stats[status] || 0) + 1;
                    } else {
                        row += ',-';
                    }
                }
                const workingDays = stats.PRESENT;
                const payableDays = workingDays + stats.LEAVE + stats.HOLIDAY;
                row += `,${daysInMonth},${stats.PRESENT},${stats.ABSENT},${stats.LEAVE},${stats.HOLIDAY},${workingDays},${payableDays}\n`;
                csv += row;
            });

            csv += `\nLEGEND: P=Present; A=Absent; L=Leave; O=Holiday; -=Not Marked\n`;
            return csv;
        }
    } catch (err) {
        console.error("[CSV EXPORT ERROR]:", err);
        throw err; // Let the controller catch and send AppError
    }
};
