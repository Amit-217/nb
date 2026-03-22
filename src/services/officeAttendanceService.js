import OfficeAttendance from '../models/officeAttendanceModel.js';
import User from '../models/userModel.js';
import AppError from '../utils/AppError.js';

export const markAttendanceService = async (body, adminId) => {
    const { employeeId, date, status } = body;
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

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

    const attendance = await OfficeAttendance.create({
        employeeId,
        date: attendanceDate,
        status,
        markedBy: adminId,
    });

    return attendance;
};

export const bulkMarkAttendanceService = async (body, adminId) => {
    const { attendances, date } = body;
    const attendanceDate = new Date(date);
    attendanceDate.setUTCHours(0, 0, 0, 0);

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

            const attendance = await OfficeAttendance.create({
                employeeId,
                date: attendanceDate,
                status,
                markedBy: adminId,
            });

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

    if (status === 'LEAVE' && attendance.status !== 'LEAVE') {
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

    attendance.status = status;
    attendance.markedBy = adminId;
    await attendance.save();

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
    }).populate('employeeId', 'name empId');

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

export const exportAttendanceToCSVService = async (monthString) => {
    try {
        const [year, month] = monthString.split('-').map(Number);
        const startDate = new Date(Date.UTC(year, month - 1, 1));
        const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
        const daysInMonth = new Date(year, month, 0).getDate();

        // 1. Fetch All Attendance for the month
        const attendances = await OfficeAttendance.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('employeeId', 'name empId email mobile role');

        console.log(`[CSV EXPORT] Month: ${monthString}, Records Found: ${attendances.length}`);

        // 1. Report Header
        let csv = `NIIT NDT - ATTENDANCE REPORT\n`;
        csv += `Month: ${monthString}, Records Found: ${attendances.length}, Generated On: ${new Date().toUTCString()}\n\n`;

        // 2. CSV Table Header
        let header = 'Employee Name,Employee ID,Role,Email,Mobile';
        for (let i = 1; i <= daysInMonth; i++) {
            header += `,${i}`;
        }
        header += ',Total Days,Present,Absent,Half Day,Leave,Holiday,Working Days,Payable Days\n';
        csv += header;

        // 3. Employee Rows
        let rows = '';
        let grandT = { P: 0, A: 0, H: 0, L: 0, O: 0, W: 0, Pay: 0 };

        // Fetching all employees who are active (default)
        const employeesWithInfo = await User.find({ isActive: true }).select('name empId role email mobile');

        employeesWithInfo.forEach(emp => {
            let row = `"${emp.name || ''}","${emp.empId || ''}","${emp.role || ''}","${emp.email || ''}","${emp.mobile || ''}"`;
            let stats = { P: 0, A: 0, H: 0, L: 0, O: 0 };

            for (let day = 1; day <= daysInMonth; day++) {
                const att = attendances.find(a => {
                    if (!a.date || !a.employeeId) return false;
                    const aDate = new Date(a.date);
                    return (
                        a.employeeId._id.toString() === emp._id.toString() && 
                        aDate.getUTCDate() === day &&
                        (aDate.getUTCMonth() + 1) === month &&
                        aDate.getUTCFullYear() === year
                    );
                });

                if (att) {
                    const statusChar = att.status === 'HALF_DAY' ? 'H' : att.status.charAt(0);
                    row += `,${statusChar}`;
                    if (att.status === 'PRESENT') stats.P++;
                    else if (att.status === 'HALF_DAY') stats.H++;
                    else if (att.status === 'ABSENT') stats.A++;
                    else if (att.status === 'LEAVE') stats.L++;
                    else if (att.status === 'HOLIDAY') stats.O++;
                } else {
                    row += ',-';
                }
            }
            const workingDays = stats.P + (stats.H * 0.5);
            const payableDays = workingDays + stats.L + stats.O;

            row += `,${daysInMonth},${stats.P},${stats.A},${stats.H},${stats.L},${stats.O},${workingDays},${payableDays}\n`;
            rows += row;

            grandT.P += stats.P;
            grandT.A += stats.A;
            grandT.H += stats.H;
            grandT.L += stats.L;
            grandT.O += stats.O;
            grandT.W += workingDays;
            grandT.Pay += payableDays;
        });
        csv += rows;

        // 4. Grand Totals Row
        let footer = `\n"TOTAL (CORP)",,,,,`;
        for (let i = 1; i < daysInMonth; i++) footer += ',';
        footer += `,Sum,${grandT.P},${grandT.A},${grandT.H},${grandT.L},${grandT.O},${grandT.W},${grandT.Pay}\n`;
        csv += footer;

        // 5. Legend
        csv += `\nLEGEND: P=Present; A=Absent; H=Half Day (0.5); L=Leave; O=Holiday; -=Not Marked\n`;

        return csv;
    } catch (err) {
        console.error("[CSV EXPORT ERROR]:", err);
        return "ERROR,GENERATING,CSV\nCheck,Backend,Logs";
    }
};
