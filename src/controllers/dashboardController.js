import User from '../models/userModel.js';
import Customer from '../models/customerModel.js';
import Student from '../models/studentModel.js';
import MPTReport from '../models/reports/mpt.js';
import PTReport from '../models/reports/pt.js';
import UTReport from '../models/reports/ut.js';
import UTGReport from '../models/reports/utg.js';
import AWSDReport from '../models/reports/awsd.js';
import TPIIVRReport from '../models/reports/tpiIvr.js';
import VSSCUTReport from '../models/reports/vssc_ut.js';
import catchAsync from '../utils/catchAsync.js';

export const getDashboardStats = catchAsync(async (req, res) => {
  const [totalCustomers, totalUsers, totalStudents] = await Promise.all([
    Customer.countDocuments({ isActive: true }),
    User.countDocuments({ isActive: true }),
    Student.countDocuments({ isActive: true }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalCustomers,
        totalUsers,
        totalStudents,
      },
    },
  });
});

const REPORT_MODELS = [MPTReport, PTReport, UTReport, UTGReport, AWSDReport, TPIIVRReport, VSSCUTReport];
const REPORT_FIELDS = { reportType: 1, reportNo: 1, irNo: 1, customerId: 1, status: 1, createdAt: 1 };

export const getRecentReports = catchAsync(async (req, res) => {
  const results = await Promise.all(
    REPORT_MODELS.map((Model) =>
      Model.find({ isDeleted: { $ne: true } }, REPORT_FIELDS)
        .populate('customerId', 'companyName')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean()
    )
  );

  const reports = results
    .flat()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 10);

  res.status(200).json({ success: true, data: { reports } });
});
