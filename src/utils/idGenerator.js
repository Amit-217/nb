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
 * Generate Invoice No like INV0001
 */
export const generateInvoiceNo = async () => {
  const seq = await getNextSequence('INV');
  return `INV${String(seq).padStart(4, '0')}`;
};
