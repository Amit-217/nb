import Invoice from "../models/invoiceModel.js";
import AppError from "../utils/AppError.js";
import { generateInvoiceNo } from "../utils/idGenerator.js";

const enforceInvoiceMath = (body) => {
    let subtotal = 0;
    if (body.items && Array.isArray(body.items)) {
        body.items = body.items.map(item => {
            const qty = item.quantity || 1;
            const price = item.unitPrice || 0;
            const amt = qty * price;
            subtotal += amt;
            return { ...item, amount: amt };
        });
    }
    body.subtotal = subtotal;
    const discount = body.discount || 0;
    const afterDiscount = subtotal - discount;

    // GST calculation
    const cgstRate = body.cgst?.rate || 0;
    const sgstRate = body.sgst?.rate || 0;
    const igstRate = body.igst?.rate || 0;

    body.cgst = { rate: cgstRate, amount: (afterDiscount * cgstRate) / 100 };
    body.sgst = { rate: sgstRate, amount: (afterDiscount * sgstRate) / 100 };
    body.igst = { rate: igstRate, amount: (afterDiscount * igstRate) / 100 };

    const totalTax = body.cgst.amount + body.sgst.amount + body.igst.amount;
    const transport = body.transportationCharges || 0;
    const roundedOff = body.roundedOff || 0;

    body.totalAmount = afterDiscount + totalTax;
    body.grandTotal = body.totalAmount + transport + roundedOff;
    body.paidAmount = body.paidAmount || 0;

    return body;
};

export const createInvoiceService = async (body) => {
    const rawBody = enforceInvoiceMath({ ...body });
    const invoiceNo = await generateInvoiceNo();
    const invoice = await Invoice.create({ ...rawBody, invoiceNo });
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
        .populate("customerId", "companyName contactPerson mobile email address city state stateCode gstNo")
        .populate("quotationId", "quotationNo");
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};

export const updateInvoiceService = async (id, body) => {
    const invoiceRecord = await Invoice.findOne({ _id: id, isDeleted: false });
    if (!invoiceRecord) throw new AppError("Invoice not found", 404);

    if (["Paid", "Cancelled"].includes(invoiceRecord.status)) {
        throw new AppError(`Cannot edit a ${invoiceRecord.status} invoice.`, 403);
    }

    // Prevent invoiceNo from being changed
    delete body.invoiceNo;

    // Only recalculate financials if items are being updated
    const rawBody = body.items ? enforceInvoiceMath({ ...body }) : { ...body };

    const invoice = await Invoice.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { $set: rawBody },
        { new: true, runValidators: true }
    );
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};

export const deleteInvoiceService = async (id) => {
    const invoiceRecord = await Invoice.findOne({ _id: id, isDeleted: false });
    if (!invoiceRecord) throw new AppError("Invoice not found", 404);

    if (["Paid", "Sent"].includes(invoiceRecord.status)) {
        throw new AppError(`Cannot delete a ${invoiceRecord.status} invoice.`, 403);
    }

    const invoice = await Invoice.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!invoice) throw new AppError("Invoice not found", 404);
    return invoice;
};
