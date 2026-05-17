import Counter from '../models/counterModel.js';

/**
 * Generate next sequence number for given key
 * @param {string} key - Example: 'EMP', 'CRS', 'BAT', 'ENQ'
 * @returns {number}
 */
const getNextSequence = async (key) => {
  const counter = await Counter.findOneAndUpdate(
    { key },
    { $inc: { seq: 1 } },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    }
  );

  return counter.seq;
};

/**
 * Generate Employee ID like EMP0001
 * @returns {string}
 */
export const generateEmpId = async () => {
  const seq = await getNextSequence('EMP');
  const padded = String(seq).padStart(4, '0');
  return `EMP${padded}`;
};

/**
 * Generate Course ID like CRS0001
 * @returns {string}
 */
export const generateCourseId = async () => {
  const seq = await getNextSequence('CRS');
  const padded = String(seq).padStart(4, '0');
  return `CRS${padded}`;
};

/**
 * Generate Batch ID like BAT0001
 * @returns {string}
 */
export const generateBatchId = async () => {
  const seq = await getNextSequence('BAT');
  const padded = String(seq).padStart(4, '0');
  return `BAT${padded}`;
};

/**
 * Generate Enquiry ID like ENQ0001
 * @returns 
 */

export const generateEnquiryId = async () => {
  const seq = await getNextSequence('ENQ');
  return `ENQ${String(seq).padStart(4, '0')}`;
};

/**
 * Generate Student ID like STU0001
 */
export const generateStudentId = async () => {
  const seq = await getNextSequence('STU');
  return `STU${String(seq).padStart(4, '0')}`;
};

/**
 * Generate Admission ID like ADM/2026/001
 */
export const generateAdmissionId = async () => {
  const seq = await getNextSequence('ADM');
  const year = new Date().getFullYear();
  const padded = String(seq).padStart(3, '0');
  return `ADM/${year}/${padded}`;
};

/**
 * Generate Quotation No like QUO0001
 */
export const generateQuotationNo = async () => {
  const seq = await getNextSequence('QUO');
  return `QUO${String(seq).padStart(4, '0')}`;
};

/**
 * Get Financial Year string like '26-27'
 * Financial year in India is from April 1st to March 31st.
 */
const getFinancialYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1; // getMonth() is 0-indexed

    if (month >= 4) {
        return `${String(year).slice(-2)}-${String(year + 1).slice(-2)}`;
    } else {
        return `${String(year - 1).slice(-2)}-${String(year).slice(-2)}`;
    }
};

/**
 * Generate Quotation No like NIIT/QUO/26-27/008
 * Uses a shared counter per financial year (resets each FY)
 */
const generateFormalQuotationNo = async () => {
    const fy = getFinancialYear();
    const seq = await getNextSequence(`QUO_${fy}`);
    const padded = String(seq).padStart(3, '0');
    return `NIIT/QUO/${fy}/${padded}`;
};

export const generateServiceQuotationNo = generateFormalQuotationNo;
export const generateTrainingQuotationNo = generateFormalQuotationNo;

/**
 * Generate Invoice No like NIIT/INV/26-27/001
 * Counter resets each financial year.
 */
export const generateInvoiceNo = async () => {
    const fy = getFinancialYear();
    const seq = await getNextSequence(`INV_${fy}`);
    const padded = String(seq).padStart(3, '0');
    return `NIIT/INV/${fy}/${padded}`;
};

/**
 * Generate Paper ID like QP0001
 */
export const generatePaperId = async () => {
  const seq = await getNextSequence('QP');
  return `QP${String(seq).padStart(4, '0')}`;
};

/**
 * Generate report number like NIIT/VP/MT/25-26/0001
 * based on customer and report type
 * 
 * @param {string} customerId - ID of customer for customer specific sequence
 * @param {string} reportType - Type of report (e.g. MT, PT, UT)
 * @param {string} shortCode - Customer's short code (e.g. VP)
 */
export const generateReportNo = async (customerId, reportType, shortCode) => {
    // Generate sequence specific to customer and report type
    const key = `REPORT_${customerId}_${reportType}`;
    const seq = await getNextSequence(key);
    const fy = getFinancialYear();
    const padded = String(seq).padStart(4, '0');
    return `NIIT/${shortCode}/${reportType}/${fy}/${padded}`;
};

/**
 * Generate Assigned Test ID like AT0001
 */
export const generateAssignId = async () => {
  const seq = await getNextSequence('AT');
  return `AT${String(seq).padStart(4, '0')}`;
};

/**
 * Generate Test Submission ID like TS0001
 */
export const generateSubmissionId = async () => {
  const seq = await getNextSequence('TS');
  return `TS${String(seq).padStart(4, '0')}`;
};
