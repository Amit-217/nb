import Customer from "../models/customerModel.js";
import AppError from "../utils/AppError.js";
import Invoice from "../models/invoiceModel.js";
import ServiceQuotation from "../models/quotations/serviceModel.js";
import TrainingQuotation from "../models/quotations/trainingModel.js";

export const createCustomerService = async (body) => {
    const customer = await Customer.create(body);
    return customer;
};

export const getAllCustomersService = async (query = {}) => {
    const { page = 1, limit = 10, search } = query;
    const filter = { isDeleted: false };
    
    if (search) {
        filter.$or = [
            { companyName: { $regex: search, $options: "i" } },
            { shortCode: { $regex: search, $options: "i" } },
            { contactPerson: { $regex: search, $options: "i" } }
        ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        Customer.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        Customer.countDocuments(filter)
    ]);

    return {
        customers: data,
        pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit)
        }
    };
};

export const getCustomerByIdService = async (customerId) => {
    const customer = await Customer.findOne({ _id: customerId, isDeleted: false });
    if (!customer) {
        throw new AppError("Customer not found", 404);
    }
    return customer;
};

export const updateCustomerService = async (customerId, body) => {
    const customer = await Customer.findOneAndUpdate(
        { _id: customerId, isDeleted: false },
        body,
        { new: true, runValidators: true }
    );
    if (!customer) {
        throw new AppError("Customer not found", 404);
    }
    return customer;
};

export const deleteCustomerService = async (customerId) => {
    // 1. Verify if customer is linked to active financial documents
    const activeInvoices = await Invoice.findOne({ customerId, isDeleted: false });
    if (activeInvoices) {
        throw new AppError("Cannot delete a customer with active invoices.", 403);
    }
    const activeServiceQuotes = await ServiceQuotation.findOne({ customerId, isDeleted: false });
    if (activeServiceQuotes) {
        throw new AppError("Cannot delete a customer with active service quotations.", 403);
    }
    const activeTrainingQuotes = await TrainingQuotation.findOne({ customerId, isDeleted: false });
    if (activeTrainingQuotes) {
        throw new AppError("Cannot delete a customer with active training quotations.", 403);
    }

    const customer = await Customer.findOneAndUpdate(
        { _id: customerId, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );

    if (!customer) {
        throw new AppError("Customer not found", 404);
    }
    return customer;
};


