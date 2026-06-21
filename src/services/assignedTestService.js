import AssignedTest from "../models/assignedTestModel.js";
import Admission from "../models/admissionModel.js";
import TestSubmission from "../models/testSubmissionModel.js";
import Student from "../models/studentModel.js";
import { generateAssignId } from "../utils/idGenerator.js";
import AppError from "../utils/AppError.js";
import { sendTestInvitationEmail, sendTestUpdateEmail, sendTestCertificateEmail } from "./emailService.js";

// ── Internal: Send invitations to all active students in the batch ─────────────

const sendBatchInvitations = async (record) => {
  try {
    const admissions = await Admission.find({
      batchId: record.batch._id,
      isDeleted: false,
      status: "Active",
    }).populate("studentId", "fullName email studentId dob isActive");

    const sends = admissions
      .filter((a) => a.studentId?.email && a.studentId?.isActive !== false)
      .map((a) =>
        sendTestInvitationEmail({ student: a.studentId, test: record }).catch(
          (err) => console.error(`Email failed for ${a.studentId.email}:`, err.message)
        )
      );

    await Promise.allSettled(sends);
  } catch (err) {
    console.error("sendBatchInvitations error:", err.message);
  }
};

// ── Internal: Send update notifications to all active students in the batch ───

const sendBatchUpdateNotifications = async (record) => {
  try {
    const admissions = await Admission.find({
      batchId: record.batch._id,
      isDeleted: false,
      status: "Active",
    }).populate("studentId", "fullName email studentId dob isActive");

    const sends = admissions
      .filter((a) => a.studentId?.email && a.studentId?.isActive !== false)
      .map((a) =>
        sendTestUpdateEmail({ student: a.studentId, test: record }).catch(
          (err) => console.error(`Update email failed for ${a.studentId.email}:`, err.message)
        )
      );

    await Promise.allSettled(sends);
  } catch (err) {
    console.error("sendBatchUpdateNotifications error:", err.message);
  }
};

// ── Create ────────────────────────────────────────────────────────────────────

export const createAssignedTestService = async (body, userId) => {
  const { questionPaper, batch, scheduledAt, duration, status,
          ndtMethod, ndtLevel, ndtTechnique, limitations, signatoryName1 } = body;

  const assignId = await generateAssignId();

  const assigned = await AssignedTest.create({
    assignId,
    questionPaper,
    batch,
    scheduledAt: new Date(scheduledAt),
    duration: duration || undefined,
    status: status || "Upcoming",
    ndtMethod:      ndtMethod      || '',
    ndtLevel:       ndtLevel       || '',
    ndtTechnique:   ndtTechnique   || '',
    limitations:    limitations    || '',
    signatoryName1: signatoryName1 || '',
    createdBy: userId,
  });

  // Return populated
  const populated = await AssignedTest.findById(assigned._id)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status");

  // Fire-and-forget: send email invitations to all active students in the batch
  sendBatchInvitations(populated);

  return populated;
};

// ── Update ────────────────────────────────────────────────────────────────────

export const updateAssignedTestService = async (id, body) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false });

  if (!record) throw new AppError("Assigned test not found", 404);

  const { questionPaper, batch, scheduledAt, duration, status,
          ndtMethod, ndtLevel, ndtTechnique, limitations, signatoryName1 } = body;

  if (questionPaper !== undefined)   record.questionPaper   = questionPaper;
  if (batch !== undefined)           record.batch           = batch;
  if (scheduledAt !== undefined)     record.scheduledAt     = new Date(scheduledAt);
  if (duration !== undefined)        record.duration        = duration;
  if (status !== undefined)          record.status          = status;
  if (ndtMethod !== undefined)       record.ndtMethod       = ndtMethod;
  if (ndtLevel !== undefined)        record.ndtLevel        = ndtLevel;
  if (ndtTechnique !== undefined)    record.ndtTechnique    = ndtTechnique;
  if (limitations !== undefined)     record.limitations     = limitations;
  if (signatoryName1 !== undefined)  record.signatoryName1  = signatoryName1;

  await record.save();

  const populated = await AssignedTest.findById(record._id)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status");

  // Fire-and-forget: notify all active students about the update
  sendBatchUpdateNotifications(populated);

  return populated;
};

// ── Soft Delete ───────────────────────────────────────────────────────────────

export const deleteAssignedTestService = async (id) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false });

  if (!record) throw new AppError("Assigned test not found", 404);

  record.isDeleted = true;
  await record.save();

  return record;
};

// ── Get Results for Admin ─────────────────────────────────────────────────────

export const getTestResultsForAdminService = async (assignedTestId) => {
  const record = await AssignedTest.findOne({ _id: assignedTestId, isDeleted: false })
    .populate("questionPaper", "paperId title totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName");

  if (!record) throw new AppError("Assigned test not found", 404);

  const allSubmissions = await TestSubmission.find({
    assignedTest: assignedTestId,
    isDeleted: false,
  }).populate("student", "studentId fullName email");

  // Deduplicate: per student keep Submitted/TimedOut over InProgress
  const studentMap = new Map();
  for (const sub of allSubmissions) {
    const sid = sub.student?._id?.toString();
    if (!sid) continue;
    const existing = studentMap.get(sid);
    if (!existing) { studentMap.set(sid, sub); continue; }
    const priority = (s) => (s.status === 'InProgress' ? 0 : 1);
    if (priority(sub) > priority(existing)) studentMap.set(sid, sub);
  }
  const submissions = Array.from(studentMap.values());

  const appeared = submissions.filter((s) => s.status !== "InProgress").length;
  const passed = submissions.filter((s) => s.isPassed).length;
  const failed = appeared - passed;
  const avgScore =
    appeared > 0
      ? Math.round(submissions.filter((s) => s.status !== "InProgress").reduce((sum, s) => sum + (s.percentage || 0), 0) / appeared)
      : 0;

  return {
    test: record,
    submissions,
    summary: { appeared, passed, failed, avgScore },
  };
};

// ── Helper: Compute effective status based on time ────────────────────────────

const computeEffectiveStatus = (record) => {
  if (record.status === "Cancelled") return "Cancelled";
  const now = Date.now();
  const start = new Date(record.scheduledAt).getTime();
  const durationMs = (record.duration || record.questionPaper?.duration || 60) * 60 * 1000;
  if (now < start) return "Upcoming";
  if (now < start + durationMs) return "Ongoing";
  return "Completed";
};

// ── Get All (Paginated) ───────────────────────────────────────────────────────

export const getAllAssignedTestsService = async (query = {}) => {
  const { page = 1, limit = 15, search, status, batch } = query;

  const filter = { isDeleted: false };

  if (batch && batch !== "All") filter.batch = batch;

  const skip = (Number(page) - 1) * Number(limit);

  let baseQuery = AssignedTest.find(filter)
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty")
    .populate("batch", "batchId batchName status")
    .sort({ scheduledAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const [data, total] = await Promise.all([
    baseQuery,
    AssignedTest.countDocuments(filter),
  ]);

  // Compute effective status for each record (time-based, not DB-stored)
  let records = data.map((r) => {
    const obj = r.toObject();
    obj.status = computeEffectiveStatus(r);
    return obj;
  });

  // Filter by effective status after computation
  if (status && status !== "All") {
    records = records.filter((r) => r.status === status);
  }

  // Apply search on populated fields (post-populate filter)
  const filtered = search
    ? records.filter((r) => {
        const s = search.toLowerCase();
        return (
          r.questionPaper?.title?.toLowerCase().includes(s) ||
          r.questionPaper?.paperId?.toLowerCase().includes(s) ||
          r.batch?.batchName?.toLowerCase().includes(s) ||
          r.assignId?.toLowerCase().includes(s)
        );
      })
    : records;

  return {
    tests: filtered,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit)) || 1,
    },
  };
};

// ── Get Submission Detail for Admin ──────────────────────────────────────────

export const getSubmissionDetailForAdminService = async (testId, submissionId) => {
  const submission = await TestSubmission.findOne({
    _id: submissionId,
    assignedTest: testId,
  }).populate('student', 'studentId fullName email');

  if (!submission) throw new AppError('Submission not found', 404);

  const assignedTest = await AssignedTest.findOne({ _id: testId, isDeleted: false })
    .populate('questionPaper');

  if (!assignedTest) throw new AppError('Assigned test not found', 404);

  return {
    student: submission.student,
    score: submission.score,
    totalMarks: submission.totalMarks,
    percentage: submission.percentage,
    isPassed: submission.isPassed,
    status: submission.status,
    submittedAt: submission.submittedAt,
    startedAt: submission.startedAt,
    answers: submission.answers,
    questionPaper: assignedTest.questionPaper,
  };
};

// ── Get By ID ─────────────────────────────────────────────────────────────────

export const getAssignedTestByIdService = async (id) => {
  const record = await AssignedTest.findOne({ _id: id, isDeleted: false })
    .populate("questionPaper", "paperId title duration totalMarks passingMarks difficulty questions")
    .populate("batch", "batchId batchName status");

  if (!record) throw new AppError("Assigned test not found", 404);

  return record;
};

// ── Release Result ─────────────────────────────────────────────────────────────

export const releaseResultService = async (assignedTestId) => {
  const record = await AssignedTest.findOne({ _id: assignedTestId, isDeleted: false })
    .populate("questionPaper", "title paperId totalMarks passingMarks subject")
    .populate("batch", "batchId batchName");

  if (!record) throw new AppError("Assigned test not found", 404);
  if (record.isResultReleased) throw new AppError("Results already released", 400);

  record.isResultReleased = true;
  await record.save();

  // Find all submitted submissions (pass or fail)
  const submissions = await TestSubmission.find({
    assignedTest: assignedTestId,
    status: { $in: ["Submitted", "TimedOut"] },
    isDeleted: false,
  }).select("student score totalMarks percentage isPassed submittedAt");

  // Fire-and-forget: send result email with certificate PDF to each student
  for (const submission of submissions) {
    (async () => {
      try {
        const student = await Student.findById(submission.student).select("fullName email studentId dob");
        if (student?.email) {
          await sendTestCertificateEmail({ student, test: record, submission });
        }
      } catch (err) {
        console.error(`Certificate email failed for student ${submission.student}:`, err.message);
      }
    })();
  }

  return { success: true, emailsSent: submissions.length };
};
