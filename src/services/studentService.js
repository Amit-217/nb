import Student from '../models/studentModel.js';
import Enquiry from '../models/enquiryModel.js';
import AppError from '../utils/AppError.js';
import { generateStudentId } from '../utils/idGenerator.js';

export const createStudentService = async (body) => {
    const { enquiryId, ...studentData } = body;

    // 1. Check email uniqueness before attempting to save
    if (studentData.email) {
        const emailExists = await Student.findOne({ email: studentData.email, isDeleted: false });
        if (emailExists) {
            throw new AppError('A student with this email already exists', 400);
        }
    }

    // 1.5 Check mobile uniqueness
    if (studentData.mobile) {
        const mobileExists = await Student.findOne({ mobile: studentData.mobile, isDeleted: false });
        if (mobileExists) {
            throw new AppError('A student with this mobile number already exists', 400);
        }
    }

    // 2. Generate unique custom ID like STU0001
    const studentId = await generateStudentId();

    // 2. Build explicit student payload
    const newStudentData = {
        ...studentData,
        studentId
    };

    // 3. Save Student
    const student = await Student.create(newStudentData);

    // 4. Bridge to Enquiry if provided
    if (enquiryId) {
        const enquiry = await Enquiry.findById(enquiryId);
        if (enquiry && !enquiry.studentId) {
            enquiry.studentId = student._id;
            enquiry.status = "Converted";
            await enquiry.save();
        }
    }

    return student;
};

export const getStudentsService = async (queryReq) => {
    // Pagination logic
    const page = parseInt(queryReq.page) || 1;
    const limit = parseInt(queryReq.limit) || 10;
    const skip = (page - 1) * limit;

    // Filter out soft-deleted explicitly
    const query = { isDeleted: false };

    // Active-only filter (for dropdowns / admissions)
    if (queryReq.activeOnly === 'true') {
        query.isActive = true;
    } else if (queryReq.archived === 'true') {
        query.isActive = false;
    }

    // Optional Search Filter over Name or Mobile
    if (queryReq.search) {
        query.$or = [
            { fullName: { $regex: queryReq.search, $options: 'i' } },
            { mobile: { $regex: queryReq.search, $options: 'i' } }
        ];
    }

    const students = await Student.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Student.countDocuments(query);

    return {
        students,
        pagination: {
            total,
            page,
            pages: Math.ceil(total / limit)
        }
    };
};

export const getStudentByIdService = async (id) => {
    const student = await Student.findOne({ _id: id, isDeleted: false });
    if (!student) {
        throw new AppError("Student not found", 404);
    }
    return student;
};

export const updateStudentService = async (id, updateData) => {
    if (updateData.email) {
        const emailExists = await Student.findOne({ email: updateData.email, isDeleted: false, _id: { $ne: id } });
        if (emailExists) {
            throw new AppError('A student with this email already exists', 400);
        }
    }

    if (updateData.mobile) {
        const mobileExists = await Student.findOne({ mobile: updateData.mobile, isDeleted: false, _id: { $ne: id } });
        if (mobileExists) {
            throw new AppError('A student with this mobile number already exists', 400);
        }
    }

    const student = await Student.findOneAndUpdate(
        { _id: id, isDeleted: false },
        updateData,
        { new: true, runValidators: true }
    );

    if (!student) {
        throw new AppError("Student not found", 404);
    }

    return student;
};

export const deleteStudentService = async (id) => {
    // Soft Delete
    const student = await Student.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isDeleted: true },
        { new: true }
    );

    if (!student) {
        throw new AppError("Student not found", 404);
    }

    return student;
};

export const archiveStudentService = async (id) => {
    const student = await Student.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isActive: false },
        { new: true }
    );

    if (!student) {
        throw new AppError("Student not found", 404);
    }

    return student;
};

export const unarchiveStudentService = async (id) => {
    const student = await Student.findOneAndUpdate(
        { _id: id, isDeleted: false },
        { isActive: true },
        { new: true }
    );

    if (!student) {
        throw new AppError("Student not found", 404);
    }

    return student;
};
