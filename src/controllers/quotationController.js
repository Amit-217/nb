import catchAsync from "../utils/catchAsync.js";
import {
    createQuotationService,
    getQuotationsService,
    getQuotationByIdService,
    updateQuotationService,
    deleteQuotationService
} from "../services/quotationService.js";

export const createQuotation = catchAsync(async (req, res) => {
    const data = await createQuotationService(req.body);
    return res.status(201).json({ success: true, message: "Quotation created successfully", data });
});

export const getQuotations = catchAsync(async (req, res) => {
    const result = await getQuotationsService(req.query);
    return res.json({ success: true, message: "Quotations fetched successfully", data: result.quotations, pagination: result.pagination });
});

export const getQuotationById = catchAsync(async (req, res) => {
    const data = await getQuotationByIdService(req.params.id);
    return res.json({ success: true, message: "Quotation fetched successfully", data });
});

export const updateQuotation = catchAsync(async (req, res) => {
    const data = await updateQuotationService(req.params.id, req.body);
    return res.json({ success: true, message: "Quotation updated successfully", data });
});

export const deleteQuotation = catchAsync(async (req, res) => {
    const data = await deleteQuotationService(req.params.id);
    return res.json({ success: true, message: "Quotation deleted successfully", data });
});
