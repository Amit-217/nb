import catchAsync from "../../utils/catchAsync.js";
import {
    createTrainingQuotation,
    getTrainingQuotations,
    getTrainingQuotationById,
    updateTrainingQuotation,
    deleteTrainingQuotation
} from "../../services/quotations/trainingService.js";

export const createQuotation = catchAsync(async (req, res) => {
    const data = await createTrainingQuotation(req.body);
    return res.status(201).json({ success: true, message: "Training Quotation created successfully", data });
});

export const getQuotations = catchAsync(async (req, res) => {
    const result = await getTrainingQuotations(req.query);
    return res.json({ success: true, message: "Training Quotations fetched successfully", data: result.quotations, pagination: result.pagination });
});

export const getQuotationById = catchAsync(async (req, res) => {
    const data = await getTrainingQuotationById(req.params.id);
    return res.json({ success: true, message: "Training Quotation fetched successfully", data });
});

export const updateQuotation = catchAsync(async (req, res) => {
    const data = await updateTrainingQuotation(req.params.id, req.body);
    return res.json({ success: true, message: "Training Quotation updated successfully", data });
});

export const deleteQuotation = catchAsync(async (req, res) => {
    const data = await deleteTrainingQuotation(req.params.id);
    return res.json({ success: true, message: "Training Quotation deleted successfully", data });
});
