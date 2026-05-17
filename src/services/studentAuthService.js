import Student from '../models/studentModel.js';
import RefreshToken from '../models/refreshTokenModel.js';
import { generateAccessToken, generateRefreshToken } from '../utils/token.js';
import AppError from '../utils/AppError.js';

/**
 * Parse "DD/MM/YYYY" string to a Date object (midnight UTC)
 */
const parseDob = (dobStr) => {
  const [day, month, year] = dobStr.split('/');
  if (!day || !month || !year) return null;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
};

/**
 * Compare only the date part (ignoring time) of two Dates
 */
const isSameDate = (a, b) => {
  if (!a || !b) return false;
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
};

export const studentLoginService = async ({ email, dob, rememberMe = false }) => {
  if (!email || !dob) {
    throw new AppError('Email and date of birth are required.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const student = await Student.findOne({
    email: new RegExp(`^${normalizedEmail}$`, 'i'),
    isDeleted: false,
  });

  if (!student) {
    throw new AppError('Invalid credentials.', 401);
  }

  if (!student.isActive) {
    throw new AppError('Account is inactive.', 403);
  }

  if (!student.dob) {
    throw new AppError('Invalid credentials.', 401);
  }

  const inputDob = parseDob(dob);
  if (!inputDob || !isSameDate(inputDob, new Date(student.dob))) {
    throw new AppError('Invalid credentials.', 401);
  }

  const tokenPayload = { _id: student._id, role: 'STUDENT' };

  const accessToken = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload, rememberMe);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7));

  await RefreshToken.create({
    userId: student._id,
    token: refreshToken,
    expiresAt,
    rememberMe,
    userType: 'student',
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: student._id,
      studentId: student.studentId,
      fullName: student.fullName,
      email: student.email,
      role: 'STUDENT',
    },
  };
};
