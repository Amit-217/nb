import Invoice from "../models/invoiceModel.js";
import AppError from "../utils/AppError.js";
import { generateInvoiceNo } from "../utils/idGenerator.js";

export const createInvoiceService = async (body) => {
    const invoiceNo = await generateInvoiceNo();
    const invoice = await Invoice.create({ ...body, invoiceNo });
    return invoice;
};

export const getInvoicesService = async (query = {}) => {
    const { page = 1, limit = 10, customerId, status, search } = query;
    const filter = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (status) filter.status = status;
    if (search) {
        filter.$or = [
            { invoiceNo: { $regex: search, $options: "i" } },
            { subject: { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Invoice.find(filter)
            .populate("customerId", "companyName contactPerson mobile")
            .populate("quotationId", "quotationNo")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        Invoice.countDocuments(filter)
    ]);

    return {
        invoices: data,
        pagination: { total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) }
    };
};

export const getInvoiceByIdService = async (id) => {
    const invoice = await Invoice.findOne({ _id: id, isDeleted: false })
        .populate("customerId", "companyName contactPerson mobile email address gstNo")
        .populate("quotationId", "quotationNo");
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};

export const updateInvoiceService = async (id, body) => {
    const invoice = await Invoice.findOneAndUpdate(
        { _id: id, isDeleted: false },
        body,
        { new: true, runValidators: true }
    );
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};

export const deleteInvoiceService = async (id) => {
    const invoice = await Invoice.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};
