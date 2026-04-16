import FeePayment from '../models/feePaymentModel.js';
import Admission from '../models/admissionModel.js';
import Student from '../models/studentModel.js';
import AppError from '../utils/AppError.js';
import { sendFeeReceiptEmail } from './emailService.js';

const MAX_INSTALLMENTS = 4;

export const getFeesByAdmissionService = async (admissionId) => {
    const admission = await Admission.findById(admissionId)
        .populate('studentId', 'fullName mobile email')
        .populate('courseId', 'courseName title')
        .populate('batchId', 'batchName');

    if (!admission) throw new AppError("Admission not found", 404);

    const installments = await FeePayment.find({ admissionId }).sort({ installmentNo: 1 });

    const totalPaid = installments.reduce((sum, p) => sum + p.amount, 0);
    const remainingBalance = admission.finalPayable - totalPaid;

    return {
        admissionDetails: {
            totalFees: admission.totalFees,
            discount: admission.discount,
            finalPayable: admission.finalPayable,
        },
        paymentSummary: {
            totalPaid,
            remainingBalance,
            isFullyPaid: remainingBalance <= 0,
        },
        installments,
    };
};

export const payFeeService = async (admissionId, body) => {
    const { installmentNo, amount, paymentDate, paymentMode, remarks } = body;

    // 1. Validate Admission State
    const admission = await Admission.findById(admissionId);
    if (!admission) {
        throw new AppError("Admission not found", 404);
    }
    if (admission.status !== 'Active') {
        throw new AppError(`Cannot process payments for a ${admission.status} admission. Must be Active.`, 400);
    }

    // 2. Load Existing Payments to enforce Rules
    const existingPayments = await FeePayment.find({ admissionId });

    // Rule 1a: Max Installments Check
    if (existingPayments.length >= MAX_INSTALLMENTS) {
        throw new AppError(`Maximum of ${MAX_INSTALLMENTS} installments is allowed. Cannot add more payments.`, 400);
    }

    // Rule 1b: Duplicate Installment Number Check
    const isTargetInstallmentTaken = existingPayments.some(p => p.installmentNo === installmentNo);
    if (isTargetInstallmentTaken) {
        throw new AppError(`Installment No ${installmentNo} has already been paid for this admission.`, 400);
    }

    // Rule 2: Overpayment Block
    const totalPaidSoFar = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    if ((totalPaidSoFar + amount) > admission.finalPayable) {
        const maxAllowed = admission.finalPayable - totalPaidSoFar;
        throw new AppError(`Payment blocked: Amount exceeds final payable. Maximum allowed payment is ${maxAllowed}.`, 400);
    }

    // 3. Process Payment
    const newPayment = await FeePayment.create({
        admissionId,
        installmentNo,
        amount,
        paymentDate: paymentDate || new Date(),
        paymentMode,
        remarks
    });

    // 4. Send Email Receipt
    try {
        const student = await Student.findById(admission.studentId);
        if (student && student.email) {
            await sendFeeReceiptEmail(student, newPayment, admission);
        }
    } catch (emailErr) {
        console.error("Receipt email failed but payment was recorded:", emailErr);
    }

    return newPayment;
};

export const payRemainingFeeService = async (admissionId, body) => {
    const { paymentDate, paymentMode, remarks } = body;

    // 1. Validate Admission State
    const admission = await Admission.findById(admissionId);
    if (!admission) {
        throw new AppError("Admission not found", 404);
    }
    if (admission.status !== 'Active') {
        throw new AppError(`Cannot process payments for a ${admission.status} admission. Must be Active.`, 400);
    }

    // 2. Load Existing Payments and calculate pending amount
    const existingPayments = await FeePayment.find({ admissionId }).sort({ installmentNo: 1 });

    if (existingPayments.length >= MAX_INSTALLMENTS) {
        throw new AppError(`Maximum of ${MAX_INSTALLMENTS} installments is allowed. Cannot add more payments.`, 400);
    }

    const totalPaidSoFar = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    const remainingAmount = admission.finalPayable - totalPaidSoFar;

    if (remainingAmount <= 0) {
        throw new AppError("No remaining fees to pay for this admission.", 400);
    }

    const usedInstallments = new Set(existingPayments.map((p) => p.installmentNo));
    const nextInstallmentNo = [1, 2, 3, 4].find((n) => !usedInstallments.has(n));

    if (!nextInstallmentNo) {
        throw new AppError(`Maximum of ${MAX_INSTALLMENTS} installments is allowed. Cannot add more payments.`, 400);
    }

    // 3. Process exact remaining payment
    const newPayment = await FeePayment.create({
        admissionId,
        installmentNo: nextInstallmentNo,
        amount: remainingAmount,
        paymentDate: paymentDate || new Date(),
        paymentMode,
        remarks
    });

    // 4. Send Email Receipt
    try {
        const student = await Student.findById(admission.studentId);
        if (student && student.email) {
            await sendFeeReceiptEmail(student, newPayment, admission);
        }
    } catch (emailErr) {
        console.error("Receipt email failed but payment was recorded:", emailErr);
    }

    return newPayment;
};
