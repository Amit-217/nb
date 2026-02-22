import User from '../models/userModel.js';
import Course from '../models/courseModel.js';
import Batch from '../models/batchModel.js';
import Enquiry from '../models/enquiryModel.js';
import catchAsync from '../utils/catchAsync.js';

export const getDashboardStats = catchAsync(async (req, res) => {
  const [
    totalUsers,
    totalCourses,
    totalBatches,
    totalEnquiries,
    newEnquiries,
    convertedEnquiries
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Course.countDocuments({ isDeleted: { $ne: true } }),
    Batch.countDocuments({ status: 'active' }),
    Enquiry.countDocuments({ isDeleted: { $ne: true } }),
    Enquiry.countDocuments({ status: 'New', isDeleted: { $ne: true } }),
    Enquiry.countDocuments({ status: 'Converted', isDeleted: { $ne: true } }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalCourses,
        totalBatches,
        totalEnquiries,
        newEnquiries,
        convertedEnquiries,
        revenue: 0, // Placeholder as fee logic depends on your schema
      },
    },
  });
});
