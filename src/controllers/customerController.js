import catchAsync from "../utils/catchAsync.js";
import {
    createCustomerService,
    getAllCustomersService,
    getCustomerByIdService,
    updateCustomerService,
    deleteCustomerService,
    getCustomerWorkOrdersService
} from "../services/customerService.js";

export const createCustomer = catchAsync(async (req, res) => {
    const data = await createCustomerService(req.body);
    return res.status(201).json({
        success: true,
        message: "Customer created successfully",
        data
    });
});

export const getAllCustomers = catchAsync(async (req, res) => {
    const result = await getAllCustomersService(req.query);
    return res.json({
        success: true,
        message: "Customers fetched successfully",
        data: result.customers,
        pagination: result.pagination
    });
});

export const getCustomerById = catchAsync(async (req, res) => {
    const data = await getCustomerByIdService(req.params.id);
    return res.json({
        success: true,
        message: "Customer fetched successfully",
        data
    });
});

export const updateCustomer = catchAsync(async (req, res) => {
    const data = await updateCustomerService(req.params.id, req.body);
    return res.json({
        success: true,
        message: "Customer updated successfully",
        data
    });
});

export const deleteCustomer = catchAsync(async (req, res) => {
    const data = await deleteCustomerService(req.params.id);
    return res.json({
        success: true,
        message: "Customer deleted successfully",
        data
    });
});

export const getCustomerWorkOrders = catchAsync(async (req, res) => {
    const result = await getCustomerWorkOrdersService(req.params.id, req.query);
    return res.json({
        success: true,
        message: "Customer work orders fetched successfully",
        data: result.workOrders,
        pagination: result.pagination
    });
});
