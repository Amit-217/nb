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

/* -------------------- GET ALL -------------------- */
export const getAllEnquiriesService = async () => {
  return await Enquiry.find({ isDeleted: false })
    .populate("courseInterestedId", "courseName courseId")
    .sort({ createdAt: -1 });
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
