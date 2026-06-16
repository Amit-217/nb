
export const deleteAdmissionService = async (id) => {
    const admission = await Admission.findOne({ _id: id, isDeleted: false });
    if (!admission) throw new AppError("Admission not found", 404);
    admission.isDeleted = true;
    await admission.save();
    return true;
};
import Admission from '../models/admissionModel.js';
import Student from '../models/studentModel.js';
import FeePayment from '../models/feePaymentModel.js';
import AppError from '../utils/AppError.js';
import { generateAdmissionId } from '../utils/idGenerator.js';

export const createAdmissionService = async (body) => {
    const { studentId, courseId, batchId, admissionDate, totalFees, discount, finalPayable } = body;

    // 1. Verify Student exists
    const student = await Student.findOne({ _id: studentId, isDeleted: false });
    if (!student) {
        throw new AppError("Student not found or has been deleted", 404);
    }

    // 2. Verify math strictly on backend
    if ((discount || 0) > totalFees) {
        throw new AppError('Discount cannot be greater than total fees', 400);
    }

    const calculatedFinal = totalFees - (discount || 0);
    if (finalPayable !== calculatedFinal) {
        throw new AppError(`finalPayable (${finalPayable}) must exactly equal totalFees - discount (${calculatedFinal})`, 400);
    }

    // 3. Generate Custom ID
    const admissionIdStr = await generateAdmissionId();

    // 4. Save
    const admission = await Admission.create({
        admissionId: admissionIdStr,
        studentId,
        courseId,
        batchId,
        admissionDate,
        totalFees,
        discount: discount || 0,
        finalPayable,
        status: "Active"
    });

    return admission;
};

export const getAdmissionsService = async (queryReq) => {
    const page = parseInt(queryReq.page) || 1;
    const limit = parseInt(queryReq.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { isDeleted: false };

    if (queryReq.studentId) query.studentId = queryReq.studentId;
    if (queryReq.status && queryReq.status !== 'All') query.status = queryReq.status;
    if (queryReq.batchId) query.batchId = queryReq.batchId;
    if (queryReq.courseId) query.courseId = queryReq.courseId;

    let admissions = await Admission.find(query)
        .populate('studentId', 'fullName name mobile studentId isActive')
        .populate('courseId', 'courseName title duration courseId')
        .populate('batchId', 'batchName timing batchId')
        .sort({ createdAt: -1 });

    // ── Exclude admissions for archived students ─────────────────────
    admissions = admissions.filter(adm => adm.studentId?.isActive !== false);

    // ── Calculate payment status for each admission ──────────────────
    const admissionsWithPayments = await Promise.all(admissions.map(async (adm) => {
        const payments = await FeePayment.find({ admissionId: adm._id });
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const balance = adm.finalPayable - totalPaid;

        return {
            ...adm.toObject(),
            totalPaid,
            balance,
            paymentStatus: balance <= 0 ? 'Full' : totalPaid > 0 ? 'Partial' : 'Pending'
        };
    }));

    // ── Apply Balance Filter (if requested) ─────────────────────────
    let filteredData = admissionsWithPayments;
    if (queryReq.hasBalance === 'true') {
        const minBalance = parseInt(queryReq.minBalance) || 1;
        filteredData = filteredData.filter(adm => adm.balance >= minBalance);
    }

    // ── Search Filter (by student name or mobile) ────────────────────
    if (queryReq.search) {
        const s = queryReq.search.toLowerCase();
        filteredData = filteredData.filter(adm =>
            adm.studentId?.fullName?.toLowerCase().includes(s) ||
            adm.studentId?.name?.toLowerCase().includes(s) ||
            adm.studentId?.mobile?.includes(s) ||
            adm.admissionId?.toLowerCase().includes(s)
        );
    }

    const total = filteredData.length;
    const paginatedData = filteredData.slice(skip, skip + limit);

    return {
        admissions: paginatedData,
        pagination: {
            total,
            page,
            pages: Math.ceil(total / limit)
        }
    };
};

export const getAdmissionByIdService = async (id) => {
    const admission = await Admission.findOne({ _id: id, isDeleted: false })
        .populate('studentId', 'fullName mobile studentId email city qualification')
        .populate('courseId', 'title duration')
        .populate('batchId', 'batchName timing status');

    if (!admission) throw new AppError("Admission not found", 404);
    return admission;
};

export const updateAdmissionService = async (id, updateData) => {
    const admission = await Admission.findOne({ _id: id, isDeleted: false });
    if (!admission) throw new AppError("Admission not found", 404);

    // Apply strict math rules if financial data is updated
    if (updateData.totalFees !== undefined || updateData.discount !== undefined || updateData.finalPayable !== undefined) {
        const newTotalFees = updateData.totalFees !== undefined ? updateData.totalFees : admission.totalFees;
        const newDiscount = updateData.discount !== undefined ? updateData.discount : admission.discount;
        const newFinalPayable = updateData.finalPayable !== undefined ? updateData.finalPayable : admission.finalPayable;

        if (newDiscount > newTotalFees) {
            throw new AppError('Discount cannot be greater than total fees', 400);
        }

        const calculatedFinal = newTotalFees - newDiscount;
        if (newFinalPayable !== calculatedFinal) {
            throw new AppError(`finalPayable (${newFinalPayable}) must exactly equal totalFees - discount (${calculatedFinal})`, 400);
        }

        // Must not drop below what is already paid
        const payments = await FeePayment.find({ admissionId: id });
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

        if (calculatedFinal < totalPaid) {
            throw new AppError(`Cannot update fees. The new final payable (${calculatedFinal}) is less than what the student has already paid (${totalPaid}).`, 400);
        }

        admission.totalFees = newTotalFees;
        admission.discount = newDiscount;
        admission.finalPayable = newFinalPayable;
    }

    // Apply standard updates
    const safeUpdateKeys = ['studentId', 'courseId', 'batchId', 'admissionDate', 'status'];
    for (const key of safeUpdateKeys) {
        if (updateData[key] !== undefined) {
            admission[key] = updateData[key];
        }
    }

    await admission.save();
    return admission;
};

export const completeAdmissionService = async (id) => {
    const admission = await Admission.findOne({ _id: id, isDeleted: false });
    if (!admission) throw new AppError("Admission not found", 404);

    // Requirement: Certificate Block Rule. Can only be completed if fully paid.
    const payments = await FeePayment.find({ admissionId: id });
    const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);

    if (totalPaid < admission.finalPayable) {
        throw new AppError(`Cannot mark as Completed. Admission has an outstanding balance of ${admission.finalPayable - totalPaid}.`, 400);
    }

    admission.status = "Completed";
    await admission.save();

    return admission;
};
