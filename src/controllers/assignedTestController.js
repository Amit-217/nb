import catchAsync from "../utils/catchAsync.js";
import {
  createAssignedTestService,
  updateAssignedTestService,
  deleteAssignedTestService,
  getAllAssignedTestsService,
  getAssignedTestByIdService,
  getTestResultsForAdminService,
  getSubmissionDetailForAdminService,
  releaseResultService,
} from "../services/assignedTestService.js";

export const createAssignedTest = catchAsync(async (req, res) => {
  const record = await createAssignedTestService(req.body, req.user?._id);
  res.status(201).json({ success: true, data: record });
});

export const updateAssignedTest = catchAsync(async (req, res) => {
  const record = await updateAssignedTestService(req.params.id, req.body);
  res.status(200).json({ success: true, data: record });
});

export const deleteAssignedTest = catchAsync(async (req, res) => {
  await deleteAssignedTestService(req.params.id);
  res.status(200).json({ success: true, message: "Assigned test deleted." });
});

export const getAllAssignedTests = catchAsync(async (req, res) => {
  const { tests, pagination } = await getAllAssignedTestsService(req.query);
  res.status(200).json({ success: true, data: tests, pagination });
});

export const getAssignedTestById = catchAsync(async (req, res) => {
  const record = await getAssignedTestByIdService(req.params.id);
  res.status(200).json({ success: true, data: record });
});

export const getTestResultsForAdmin = catchAsync(async (req, res) => {
  const result = await getTestResultsForAdminService(req.params.id);
  res.status(200).json({ success: true, ...result });
});

export const getSubmissionDetailForAdmin = catchAsync(async (req, res) => {
  const result = await getSubmissionDetailForAdminService(req.params.testId, req.params.submissionId);
  res.status(200).json({ success: true, ...result });
});

export const releaseResult = catchAsync(async (req, res) => {
  const result = await releaseResultService(req.params.id);
  res.status(200).json({ success: true, ...result });
});
