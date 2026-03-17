import WorkOrder from "../models/workOrderModel.js";
import Customer from "../models/customerModel.js";
import Service from "../models/serviceModel.js";
import AppError from "../utils/AppError.js";

const generateWorkOrderNo = async () => {
    const currentYear = new Date().getFullYear();
    const prefix = `WO-${currentYear}-`;
    
    // Find highest WO number for the current year
    const lastWO = await WorkOrder.findOne({ workOrderNo: { $regex: `^${prefix}` } })
        .sort({ createdAt: -1 });

    if (!lastWO) {
        return `${prefix}001`;
    }

    const lastNumberStr = lastWO.workOrderNo.split('-')[2];
    const newNumber = parseInt(lastNumberStr) + 1;
    return `${prefix}${newNumber.toString().padStart(3, '0')}`;
};

export const createWorkOrderService = async (body) => {
    const { customerId, serviceCategoryId, jobTitle, location, workDate } = body;

    const customerExists = await Customer.exists({ _id: customerId, isDeleted: false });
    if (!customerExists) {
        throw new AppError("Customer not found or deleted", 404);
    }

    const serviceExists = await Service.exists({ _id: serviceCategoryId, isDeleted: false });
    if (!serviceExists) {
         throw new AppError("Service Category not found or deleted", 404);
    }

    const workOrderNo = await generateWorkOrderNo();

    const workOrder = await WorkOrder.create({
        customerId,
        serviceCategoryId,
        workOrderNo,
        jobTitle,
        location,
        workDate,
        status: "Draft" 
    });

    return {
        _id: workOrder._id,
        workOrderNo: workOrder.workOrderNo
    };
};

export const getAllWorkOrdersService = async (query = {}) => {
    const { page = 1, limit = 10, customer, service, status } = query;
    const filter = { isDeleted: false };
    
    if (customer) filter.customerId = customer;
    if (service) filter.serviceCategoryId = service;
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        WorkOrder.find(filter)
            .populate("customerId", "companyName contactPerson")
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

export const getWorkOrderByIdService = async (workOrderId) => {
    const workOrder = await WorkOrder.findOne({ _id: workOrderId, isDeleted: false })
         .populate("customerId", "companyName contactPerson mobile email address")
         .populate("serviceCategoryId", "name code");

    if (!workOrder) {
        throw new AppError("Work Order not found", 404);
    }
    return workOrder;
};

export const updateWorkOrderService = async (workOrderId, body) => {
    const { jobTitle, location, workDate, status } = body;
    const updateData = {};
    if (jobTitle) updateData.jobTitle = jobTitle;
    if (location) updateData.location = location;
    if (workDate) updateData.workDate = workDate;
    if (status) updateData.status = status;

    const workOrder = await WorkOrder.findOneAndUpdate(
        { _id: workOrderId, isDeleted: false },
        updateData,
        { new: true, runValidators: true }
    );

    if (!workOrder) {
        throw new AppError("Work Order not found", 404);
    }
    return workOrder;
};

export const updateWorkOrderStatusService = async (workOrderId, status) => {
    const workOrder = await WorkOrder.findOneAndUpdate(
        { _id: workOrderId, isDeleted: false },
        { status },
        { new: true, runValidators: true }
    );

    if (!workOrder) {
        throw new AppError("Work Order not found", 404);
    }
    return workOrder;
};

export const deleteWorkOrderService = async (workOrderId) => {
    const workOrderCheck = await WorkOrder.findOne({ _id: workOrderId, isDeleted: false });
    
    if (!workOrderCheck) {
        throw new AppError("Work Order not found", 404);
    }

    if (workOrderCheck.status === "Report Generated" || workOrderCheck.status === "Closed") {
        throw new AppError("Cannot delete Work Order because a report is already generated or it is closed.", 400);
    }

    workOrderCheck.isDeleted = true;
    await workOrderCheck.save();
    return true;
};
