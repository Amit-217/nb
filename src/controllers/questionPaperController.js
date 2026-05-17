import {
  createQuestionPaperService,
  updateQuestionPaperService,
  softDeleteQuestionPaperService,
  getAllQuestionPapersService,
  getQuestionPaperByIdService,
} from "../services/questionPaperService.js";
import catchAsync from "../utils/catchAsync.js";

export const createQuestionPaper = catchAsync(async (req, res) => {
  const data = await createQuestionPaperService(req.body);
  return res.status(201).json({
    success: true,
    message: "Question paper created successfully",
    data,
  });
});

export const updateQuestionPaper = catchAsync(async (req, res) => {
  const data = await updateQuestionPaperService(req.params.id, req.body);
  return res.json({
    success: true,
    message: "Question paper updated successfully",
    data,
  });
});

export const deleteQuestionPaper = catchAsync(async (req, res) => {
  await softDeleteQuestionPaperService(req.params.id);
  return res.json({
    success: true,
    message: "Question paper deleted successfully",
    data: null,
  });
});

export const getAllQuestionPapers = catchAsync(async (req, res) => {
  const result = await getAllQuestionPapersService(req.query);
  return res.json({
    success: true,
    message: "Question papers fetched successfully",
    data: result.papers,
    pagination: result.pagination,
  });
});

export const getQuestionPaperById = catchAsync(async (req, res) => {
  const data = await getQuestionPaperByIdService(req.params.id);
  return res.json({
    success: true,
    message: "Question paper fetched successfully",
    data,
  });
});
