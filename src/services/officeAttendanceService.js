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
    const [year, month] = monthString.split('-').map(Number);
    const startDate = new Date(Date.UTC(year, month - 1, 1));
    const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
    const daysInMonth = new Date(year, month, 0).getDate();

    const attendances = await OfficeAttendance.find({
        date: { $gte: startDate, $lte: endDate }
    }).populate('employeeId', 'name empId');

    const employees = await User.find({ isActive: true }).select('name empId');

    if (employees.length === 0) return '';

    // CSV Header: Employee, ID, 1, 2, 3, ..., 31, Present, Absent, Others
    let header = 'Employee Name,Employee ID';
    for (let i = 1; i <= daysInMonth; i++) {
        header += `,${i}`;
    }
    header += ',Total Present,Total Absent,Others\n';

    let rows = '';
    employees.forEach(emp => {
        let row = `"${emp.name}",${emp.empId}`;
        let present = 0;
        let absent = 0;
        let others = 0;

        for (let day = 1; day <= daysInMonth; day++) {
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const att = attendances.find(a => 
                a.employeeId?._id.toString() === emp._id.toString() && 
                a.date.toISOString().startsWith(dateStr)
            );

            if (att) {
                const statusChar = att.status.charAt(0);
                row += `,${statusChar}`;
                if (att.status === 'PRESENT') present++;
                else if (att.status === 'ABSENT') absent++;
                else others++;
            } else {
                row += ',-';
            }
        }
        row += `,${present},${absent},${others}\n`;
        rows += row;
    });

    return header + rows;
};
