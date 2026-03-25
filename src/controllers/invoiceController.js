import catchAsync from "../utils/catchAsync.js";
import {
    createInvoiceService,
    getInvoicesService,
    getInvoiceByIdService,
    updateInvoiceService,
    deleteInvoiceService
} from "../services/invoiceService.js";

export const createInvoice = catchAsync(async (req, res) => {
    const data = await createInvoiceService(req.body);
    return res.status(201).json({ success: true, message: "Invoice created successfully", data });
});

export const getInvoices = catchAsync(async (req, res) => {
    const result = await getInvoicesService(req.query);
    return res.json({ success: true, message: "Invoices fetched successfully", data: result.invoices, pagination: result.pagination });
});

export const getInvoiceById = catchAsync(async (req, res) => {
    const data = await getInvoiceByIdService(req.params.id);
    return res.json({ success: true, message: "Invoice fetched successfully", data });
});

export const updateInvoice = catchAsync(async (req, res) => {
    const data = await updateInvoiceService(req.params.id, req.body);
    return res.json({ success: true, message: "Invoice updated successfully", data });
});

export const deleteInvoice = catchAsync(async (req, res) => {
    const data = await deleteInvoiceService(req.params.id);
    return res.json({ success: true, message: "Invoice deleted successfully", data });
});
