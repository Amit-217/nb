import * as feePaymentService from '../services/feePaymentService.js';
import catchAsync from '../utils/catchAsync.js';

export const getFeesByAdmission = catchAsync(async (req, res, next) => {
    const data = await feePaymentService.getFeesByAdmissionService(req.params.admissionId);

    res.status(200).json({
        success: true,
        message: "Fee installments fetched successfully",
        data
    });
});

export const payFee = catchAsync(async (req, res, next) => {
    const payment = await feePaymentService.payFeeService(req.params.admissionId, req.body);

    res.status(201).json({
        success: true,
        message: "Payment recorded successfully",
        data: payment
    });
});

export const payRemainingFee = catchAsync(async (req, res, next) => {
    const payment = await feePaymentService.payRemainingFeeService(req.params.admissionId, req.body);

    res.status(201).json({
        success: true,
        message: "Remaining fee payment recorded successfully",
        data: payment
    });
});
