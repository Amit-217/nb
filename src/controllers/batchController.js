import {
  createBatchService,
  updateBatchService,
  softDeleteBatchService,
  permanentDeleteBatchService,
  getAllBatchesService,
  getBatchByIdService
} from "../services/batchService.js";
import catchAsync from '../utils/catchAsync.js';

export const createBatch = catchAsync(async (req, res) => {
  const data = await createBatchService(req.body);
  return res.status(201).json({
    success: true,
    message: "Batch created successfully",
    data
  });
});

export const updateBatch = catchAsync(async (req, res) => {
  const data = await updateBatchService(
    req.params.batchId,
    req.body
  );
  return res.json({
    success: true,
    message: "Batch updated successfully",
    data
  });
});

export const deleteBatch = catchAsync(async (req, res) => {
  const data = await softDeleteBatchService(
    req.params.batchId
  );
  return res.json({
    success: true,
    message: "Batch deleted successfully",
    data
  });
});

export const permanentDeleteBatch = catchAsync(async (req, res) => {
  await permanentDeleteBatchService(req.params.batchId);
  return res.json({
    success: true,
    message: "Batch permanently deleted",
    data: null
  });
});

export const getAllBatches = catchAsync(async (req, res) => {
  const result = await getAllBatchesService(req.query);
  return res.json({
    success: true,
    message: "Batches fetched successfully",
    data: result.batches,
    pagination: result.pagination
  });
});

export const getBatchById = catchAsync(async (req, res) => {
  const data = await getBatchByIdService(
    req.params.batchId
  );
  return res.json({
    success: true,
    message: "Batch fetched successfully",
    data
  });
});
