import Customer from "../models/customerModel.js";
import WorkOrder from "../models/workOrderModel.js";
import AppError from "../utils/AppError.js";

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
    // Prevent deletion if work orders exist
    const hasWorkOrders = await WorkOrder.exists({ customerId, isDeleted: false });
    if (hasWorkOrders) {
        throw new AppError("Cannot delete customer because they have existing work orders.", 400);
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

export const getCustomerWorkOrdersService = async (customerId, query = {}) => {
    const { page = 1, limit = 10 } = query;

    const customerExists = await Customer.exists({ _id: customerId, isDeleted: false });
    if (!customerExists) {
        throw new AppError("Customer not found", 404);
    }

    const filter = { customerId, isDeleted: false };
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        WorkOrder.find(filter)
            .populate("serviceCategoryId", "name code")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        WorkOrder.countDocuments(filter)
    ]);

    return {
        workOrders: data,
        pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / limit)
        }
    };
};
