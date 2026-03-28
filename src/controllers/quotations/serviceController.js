import catchAsync from "../../utils/catchAsync.js";
import {
    createServiceQuotation,
    getServiceQuotations,
    getServiceQuotationById,
    updateServiceQuotation,
    deleteServiceQuotation
} from "../../services/quotations/serviceService.js";

export const createQuotation = catchAsync(async (req, res) => {
    const data = await createServiceQuotation(req.body);
    return res.status(201).json({ success: true, message: "Service Quotation created successfully", data });
});

export const getQuotations = catchAsync(async (req, res) => {
    const result = await getServiceQuotations(req.query);
    return res.json({ success: true, message: "Service Quotations fetched successfully", data: result.quotations, pagination: result.pagination });
});

export const getQuotationById = catchAsync(async (req, res) => {
    const data = await getServiceQuotationById(req.params.id);
    return res.json({ success: true, message: "Service Quotation fetched successfully", data });
});

export const updateQuotation = catchAsync(async (req, res) => {
    const data = await updateServiceQuotation(req.params.id, req.body);
    return res.json({ success: true, message: "Service Quotation updated successfully", data });
});

export const deleteQuotation = catchAsync(async (req, res) => {
    const data = await deleteServiceQuotation(req.params.id);
    return res.json({ success: true, message: "Service Quotation deleted successfully", data });
});
