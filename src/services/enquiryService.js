import Enquiry from "../models/enquiryModel.js";
import Course from "../models/courseModel.js";
import { generateEnquiryId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";

/* -------------------- CREATE ENQUIRY -------------------- */
export const createEnquiryService = async (body) => {
  const { name, mobile, email, city, courseInterestedId, source } = body;

  const course = await Course.findOne({
    courseId: courseInterestedId,
    isDeleted: false,
    isActive: true
  });

  if (!course) throw new AppError("Valid course not found", 404);

  const enquiryId = await generateEnquiryId();

  const enquiry = await Enquiry.create({
    enquiryId,
    name: name.trim(),
    mobile,
    email,
    city,
    courseInterestedId: course._id,
    source
  });

  return enquiry;
};

/* -------------------- UPDATE ENQUIRY -------------------- */
export const updateEnquiryService = async (enquiryId, body) => {
  const enquiry = await Enquiry.findOne({
    enquiryId,
    isDeleted: false
  });

  if (!enquiry) throw new AppError("Enquiry not found", 404);

  if (enquiry.status === "Converted") {
    throw new AppError("Cannot update converted enquiry", 403);
  }

  const { name, mobile, email, city, source, status } = body;

  if (name) enquiry.name = name.trim();
  if (mobile) enquiry.mobile = mobile;
  if (email !== undefined) enquiry.email = email;
  if (city !== undefined) enquiry.city = city;
  if (source) enquiry.source = source;
  if (status) enquiry.status = status;

  await enquiry.save();
  return enquiry;
};

/* -------------------- SOFT DELETE -------------------- */
export const softDeleteEnquiryService = async (enquiryId) => {
  const enquiry = await Enquiry.findOne({
    enquiryId,
    isDeleted: false
  });

  if (!enquiry) throw new AppError("Enquiry not found", 404);

  enquiry.isDeleted = true;
  await enquiry.save();

  return enquiry;
};

/* -------------------- GET ALL (Paginated) -------------------- */
export const getAllEnquiriesService = async (query = {}) => {
  const { page = 1, limit = 10, search, status, source, followUpDue } = query;

  const filter = { isDeleted: false };

  // 1. Status & Source filter
  if (status && status !== 'All') filter.status = status;
  if (source && source !== 'All') filter.source = source;

  // 2. Follow-up Due filter (Today or Overdue)
  if (followUpDue === 'true') {
    filter.nextFollowUpDate = { $lte: new Date() };
    filter.status = { $ne: 'Converted' }; // Don't show converted ones
  }

  // 3. Search filter (Regex)
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { mobile: { $regex: search, $options: 'i' } },
      { enquiryId: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Enquiry.find(filter)
      .populate("courseInterestedId", "courseName courseId")
      .sort({ nextFollowUpDate: 1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    Enquiry.countDocuments(filter),
  ]);

  return {
    enquiries: data,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    }
  };
};

/* -------------------- GET BY ID -------------------- */
export const getEnquiryByIdService = async (enquiryId) => {
  const enquiry = await Enquiry.findOne({
    enquiryId,
    isDeleted: false
  })
    .populate("courseInterestedId", "courseName courseId");

  if (!enquiry) throw new AppError("Enquiry not found", 404);

  return enquiry;
};
