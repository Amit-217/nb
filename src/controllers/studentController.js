import * as studentService from '../services/studentService.js';
import catchAsync from '../utils/catchAsync.js';

export const createStudent = catchAsync(async (req, res, next) => {
    const student = await studentService.createStudentService(req.body);

    res.status(201).json({
        success: true,
        message: "Student created successfully",
        data: student
    });
});

export const getStudents = catchAsync(async (req, res, next) => {
    const data = await studentService.getStudentsService(req.query);

    res.status(200).json({
        success: true,
        message: "Students fetched successfully",
        data
    });
});

export const getStudentById = catchAsync(async (req, res, next) => {
    const student = await studentService.getStudentByIdService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Student fetched successfully",
        data: student
    });
});

export const updateStudent = catchAsync(async (req, res, next) => {
    const student = await studentService.updateStudentService(req.params.id, req.body);

    res.status(200).json({
        success: true,
        message: "Student updated successfully",
        data: student
    });
});

export const deleteStudent = catchAsync(async (req, res, next) => {
    const student = await studentService.deleteStudentService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Student soft-deleted successfully",
        data: student
    });
});

export const archiveStudent = catchAsync(async (req, res, next) => {
    const student = await studentService.archiveStudentService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Student archived successfully",
        data: student
    });
});

export const unarchiveStudent = catchAsync(async (req, res, next) => {
    const student = await studentService.unarchiveStudentService(req.params.id);

    res.status(200).json({
        success: true,
        message: "Student restored successfully",
        data: student
    });
});
