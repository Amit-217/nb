import Admission from '../models/admissionModel.js';
import AssignedTest from '../models/assignedTestModel.js';
import TestSubmission from '../models/testSubmissionModel.js';
import Student from '../models/studentModel.js';
import { generateSubmissionId } from '../utils/idGenerator.js';
import AppError from '../utils/AppError.js';
import { sendTestCertificateEmail } from './emailService.js';

// ── Get student's active batch IDs ────────────────────────────────────────────

const getStudentBatchIds = async (studentId) => {
  const admissions = await Admission.find({
    studentId,
    status: 'Active',
    isDeleted: false,
  }).select('batchId');
  return admissions.map((a) => a.batchId);
};

// ── List tests assigned to this student ───────────────────────────────────────

export const getMyTestsService = async (studentId) => {
  const batchIds = await getStudentBatchIds(studentId);

  if (!batchIds.length) return [];

  const tests = await AssignedTest.find({
    batch: { $in: batchIds },
    isDeleted: false,
    status: { $ne: 'Cancelled' },
  })
    .populate('questionPaper', 'paperId title duration totalMarks passingMarks difficulty')
    .populate('batch', 'batchId batchName')
    .sort({ scheduledAt: -1 });

  // Attach submission status for each test
  const submissions = await TestSubmission.find({
    student: studentId,
    assignedTest: { $in: tests.map((t) => t._id) },
    isDeleted: false,
  }).select('assignedTest status score totalMarks percentage isPassed submittedAt');

  // Prefer Submitted/TimedOut over InProgress if multiple records exist
  const submissionMap = {};
  submissions.forEach((s) => {
    const key = s.assignedTest.toString();
    const existing = submissionMap[key];
    if (!existing) {
      submissionMap[key] = s;
    } else {
      const priority = (sub) => (sub.status === 'InProgress' ? 0 : 1);
      if (priority(s) > priority(existing)) submissionMap[key] = s;
    }
  });

  return tests.map((t) => ({
    ...t.toObject(),
    submission: submissionMap[t._id.toString()] || null,
  }));
};

// ── Get single test for taking (with questions) ────────────────────────────────

export const getTestForTakingService = async (assignedTestId, studentId) => {
  const batchIds = await getStudentBatchIds(studentId);
  if (!batchIds.length) throw new AppError('No active admission found.', 403);

  const test = await AssignedTest.findOne({
    _id: assignedTestId,
    batch: { $in: batchIds },
    isDeleted: false,
  })
    .populate('questionPaper', 'paperId title duration totalMarks passingMarks difficulty instructions questions')
    .populate('batch', 'batchId batchName');

  if (!test) throw new AppError('Test not found or not accessible.', 404);

  // Strip correct answers from questions before sending
  const sanitizeQuestions = (questions) =>
    questions.map((q) => {
      const obj = q.toObject ? q.toObject() : { ...q };
      if (obj.type === 'direct') {
        delete obj.correctOptionIndex;
        delete obj.explanation;
        return obj;
      }
      if (obj.type === 'passage') {
        obj.questions = (obj.questions || []).map((sq) => {
          delete sq.correctOptionIndex;
          delete sq.explanation;
          return sq;
        });
        return obj;
      }
      if (obj.type === 'subjective') {
        delete obj.correctAnswer;
        delete obj.explanation;
        return obj;
      }
      return obj;
    });

  const testObj = test.toObject();
  if (testObj.questionPaper?.questions) {
    testObj.questionPaper.questions = sanitizeQuestions(test.questionPaper.questions);
  }

  // Get existing submission if any
  const submission = await TestSubmission.findOne({
    assignedTest: assignedTestId,
    student: studentId,
    isDeleted: false,
  });

  return { test: testObj, submission };
};

// ── Start test ────────────────────────────────────────────────────────────────

export const startTestService = async (assignedTestId, studentId) => {
  // Check not already submitted
  const existing = await TestSubmission.findOne({
    assignedTest: assignedTestId,
    student: studentId,
    isDeleted: false,
  });

  if (existing) {
    if (existing.status === 'Submitted' || existing.status === 'TimedOut') {
      throw new AppError('Test already submitted.', 400);
    }
    return existing; // Resume in-progress
  }

  const batchIds = await getStudentBatchIds(studentId);
  const test = await AssignedTest.findOne({
    _id: assignedTestId,
    batch: { $in: batchIds },
    isDeleted: false,
  });
  if (!test) throw new AppError('Test not found or not accessible.', 404);

  const submissionId = await generateSubmissionId();

  const submission = await TestSubmission.create({
    submissionId,
    assignedTest: assignedTestId,
    student: studentId,
    startedAt: new Date(),
    status: 'InProgress',
  });

  return submission;
};

// ── Normalize text for comparison ─────────────────────────────────────────────

const normalizeText = (str = '') =>
  str.trim().replace(/\s+/g, ' ').toLowerCase();

// ── Calculate score ───────────────────────────────────────────────────────────

const calculateScore = (questions, answers) => {
  let score = 0;
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let total = 0;

  const answerMap = {};
  answers.forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const processQuestion = (q) => {
    const qId = q._id.toString();
    const ans = answerMap[qId];

    if (q.type === 'direct') {
      total++;
      const marks = q.marks || 1;
      if (ans?.selectedOptionIndex == null) {
        skipped++;
      } else if (ans.selectedOptionIndex === q.correctOptionIndex) {
        score += marks;
        correct++;
      } else {
        wrong++;
      }
    } else if (q.type === 'passage') {
      (q.questions || []).forEach((sq) => {
        const sqId = sq._id.toString();
        const sqAns = answerMap[sqId];
        total++;
        const marks = sq.marks || 1;
        if (sqAns?.selectedOptionIndex == null) {
          skipped++;
        } else if (sqAns.selectedOptionIndex === sq.correctOptionIndex) {
          score += marks;
          correct++;
        } else {
          wrong++;
        }
      });
    } else if (q.type === 'subjective') {
      total++;
      const marks = q.marks || 1;
      if (!ans?.textAnswer) {
        skipped++;
      } else if (q.correctAnswer && normalizeText(ans.textAnswer) === normalizeText(q.correctAnswer)) {
        score += marks;
        correct++;
      } else {
        wrong++;
      }
    }
  };

  questions.forEach(processQuestion);

  return { score, correct, wrong, skipped, total };
};

// ── Submit test ───────────────────────────────────────────────────────────────

export const submitTestService = async (assignedTestId, studentId, answers, timedOut = false) => {
  const submission = await TestSubmission.findOne({
    assignedTest: assignedTestId,
    student: studentId,
    isDeleted: false,
  });

  if (!submission) throw new AppError('No active test session found. Start the test first.', 400);

  if (submission.status === 'Submitted' || submission.status === 'TimedOut') {
    throw new AppError('Test already submitted.', 400);
  }

  // Fetch the full question paper for scoring
  const test = await AssignedTest.findById(assignedTestId).populate(
    'questionPaper',
    'questions totalMarks passingMarks'
  );
  if (!test) throw new AppError('Assigned test not found.', 404);

  const { score, correct, wrong, skipped } = calculateScore(
    test.questionPaper.questions,
    (answers || []).map((a) =>
      a.textAnswer != null ? { ...a, textAnswer: normalizeText(a.textAnswer) } : a
    )
  );

  const totalMarks = test.questionPaper.totalMarks || 0;
  const percentage = totalMarks > 0 ? Math.round((score / totalMarks) * 100) : 0;
  const isPassed = score >= (test.questionPaper.passingMarks || 0);

  // Normalize text answers before saving
  const cleanedAnswers = (answers || []).map((a) =>
    a.textAnswer != null ? { ...a, textAnswer: normalizeText(a.textAnswer) } : a
  );
  submission.answers = cleanedAnswers;
  submission.submittedAt = new Date();
  submission.status = timedOut ? 'TimedOut' : 'Submitted';
  submission.score = score;
  submission.totalMarks = totalMarks;
  submission.percentage = percentage;
  submission.isPassed = isPassed;

  await submission.save();

  // Fire-and-forget: send certificate/result email to student
  (async () => {
    try {
      const studentDoc = await Student.findById(studentId).select('fullName email studentId dob');
      const populatedTest = await AssignedTest.findById(assignedTestId)
        .populate('questionPaper', 'title paperId totalMarks passingMarks')
        .populate('batch', 'batchName batchId');
      if (studentDoc && populatedTest) {
        await sendTestCertificateEmail({ student: studentDoc, test: populatedTest, submission });
      }
    } catch (err) {
      console.error('Certificate email failed:', err.message);
    }
  })();

  return { submission, correct, wrong, skipped };
};

// ── Get result ────────────────────────────────────────────────────────────────

export const getTestResultService = async (assignedTestId, studentId) => {
  const submission = await TestSubmission.findOne({
    assignedTest: assignedTestId,
    student: studentId,
    isDeleted: false,
  });

  if (!submission) throw new AppError('No submission found for this test.', 404);

  if (submission.status === 'InProgress') {
    throw new AppError('Test not yet submitted.', 400);
  }

  // Get test with questions (including correct answers for review)
  const test = await AssignedTest.findById(assignedTestId)
    .populate('questionPaper', 'paperId title totalMarks passingMarks difficulty questions')
    .populate('batch', 'batchId batchName');

  return { submission, test };
};
