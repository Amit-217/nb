export const deleteAdmission = catchAsync(async (req, res, next) => {
    await admissionService.deleteAdmissionService(req.params.id);
    res.status(200).json({
        success: true,
        message: "Admission deleted successfully"
    });
});
import * as admissionService from '../services/admissionService.js';
import catchAsync from '../utils/catchAsync.js';

export const createAdmission = catchAsync(async (req, res, next) => {
    const admission = await admissionService.createAdmissionService(req.body);

    res.status(201).json({
        success: true,
        message: "Admission created successfully",
        data: admission
    });
});

export const getAdmissions = catchAsync(async (req, res, next) => {
    const data = await admissionService.getAdmissionsService(req.query);

    res.status(200).json({
        success: true,
        message: "Admissions fetched successfully",
        data
    });
});

export const getAdmissionById = catchAsync(async (req, res, next) => {
    const admission = await admissionService.getAdmissionByIdService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Admission fetched successfully",
        data: admission
    });
});

export const updateAdmission = catchAsync(async (req, res, next) => {
    const admission = await admissionService.updateAdmissionService(req.params.id, req.body);

    res.status(200).json({
        success: true,
        message: "Admission updated successfully",
        data: admission
    });
});

export const completeAdmission = catchAsync(async (req, res, next) => {
    const admission = await admissionService.completeAdmissionService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Admission successfully completed and certified",
        data: admission
    });
});
