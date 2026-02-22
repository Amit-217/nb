import {
  createEnquiryService,
  updateEnquiryService,
  softDeleteEnquiryService,
  getAllEnquiriesService,
  getEnquiryByIdService,
} from "../services/enquiryService.js";
import catchAsync from '../utils/catchAsync.js';

export const createEnquiry = catchAsync(async (req, res) => {
  const data = await createEnquiryService(req.body);
  return res.status(201).json({
    success: true,
    message: "Enquiry created successfully",
    data
  });
});

export const updateEnquiry = catchAsync(async (req, res) => {
  const data = await updateEnquiryService(
    req.params.enquiryId,
    req.body
  );
  return res.json({
    success: true,
    message: "Enquiry updated successfully",
    data
  });
});

export const deleteEnquiry = catchAsync(async (req, res) => {
  const data = await softDeleteEnquiryService(
    req.params.enquiryId
  );
  return res.json({
    success: true,
    message: "Enquiry deleted successfully",
    data
  });
});

export const getAllEnquiries = catchAsync(async (req, res) => {
  const result = await getAllEnquiriesService(req.query);
  return res.json({
    success: true,
    message: "Enquiries fetched successfully",
    data: result.enquiries,
    pagination: result.pagination
  });
});

export const getEnquiryById = catchAsync(async (req, res) => {
  const data = await getEnquiryByIdService(
    req.params.enquiryId
  );
  return res.json({
    success: true,
    message: "Enquiry fetched successfully",
    data
  });
});
