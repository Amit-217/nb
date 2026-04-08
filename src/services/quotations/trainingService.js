import TrainingQuotation from "../../models/quotations/trainingModel.js";
import AppError from "../../utils/AppError.js";
import { generateTrainingQuotationNo } from "../../utils/idGenerator.js";

const enforceTrainingQuotationMath = (body) => {
    let subtotal = 0;
    if (body.services && Array.isArray(body.services)) {
        body.services = body.services.map(s => {
            const qty = s.quantity || 1;
            const pr = s.price || 0;
            const amt = qty * pr;
            subtotal += amt;
            return { ...s, amount: amt };
        });
    }
    body.subtotal = subtotal;
    const gstPercent = body.gstPercentage !== undefined ? body.gstPercentage : 18;
    const gstAmount = (subtotal * gstPercent) / 100;
    body.gstAmount = gstAmount;
    body.totalAmount = subtotal + gstAmount;
    return body;
};

export const createTrainingQuotation = async (body) => {
    const rawBody = enforceTrainingQuotationMath({ ...body });
    const quotationNo = await generateTrainingQuotationNo();
    const quotation = await TrainingQuotation.create({ ...rawBody, quotationNo });
    return quotation;
};

export const getTrainingQuotations = async (query = {}) => {
    const { page = 1, limit = 10, customerId, search } = query;
    const filter = { isDeleted: false };

    if (customerId) filter.customerId = customerId;
    if (search) {
        filter.$or = [
            { quotationNo: { $regex: search, $options: "i" } },
            { "contactPersons.name": { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        TrainingQuotation.find(filter)
            .populate("customerId", "companyName contactPerson mobile")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        TrainingQuotation.countDocuments(filter)
    ]);

    return {
        quotations: data,
        pagination: { 
            total, 
            page: Number(page), 
            limit: Number(limit), 
            totalPages: Math.ceil(total / limit) 
        }
    };
};

export const getTrainingQuotationById = async (id) => {
    const quotation = await TrainingQuotation.findOne({ _id: id, isDeleted: false })
        .populate("customerId", "companyName contactPerson mobile email address gstNo");
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};

export const updateTrainingQuotation = async (id, body) => {
    const rawBody = enforceTrainingQuotationMath({ ...body });
    const quotation = await TrainingQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        rawBody,
        { new: true, runValidators: true }
    );
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};

export const deleteTrainingQuotation = async (id) => {
    const quotation = await TrainingQuotation.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );
    if (!quotation) throw new AppError("Training Quotation not found", 404);
    return quotation;
};
