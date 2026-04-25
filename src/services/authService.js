import bcrypt from 'bcrypt';
import User from '../models/userModel.js';
import Student from '../models/studentModel.js';
import RefreshToken from '../models/refreshTokenModel.js';
import {
  generateAccessToken,
  generateRefreshToken
} from '../utils/token.js';
import Otp from '../models/otpModel.js';
import { generateOtp } from '../utils/otp.js';
import {
  sendForgotPasswordOtpEmail,
  sendResendOtpEmail,
  sendPasswordResetSuccessEmail,
} from '../services/emailService.js';
import AppError from '../utils/AppError.js';
import jwt from 'jsonwebtoken';

const normalizeEmail = (email) => {
  if (typeof email !== 'string') return email;
  return email.trim().toLowerCase();
};

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findUserByEmail = async (email) => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    return null;
  }

  const emailRegex = new RegExp(`^${escapeRegExp(normalizedEmail)}$`, 'i');
  return User.findOne({ email: emailRegex });
};

const normalizeSessionRole = (role) => {
  if (role === 'STAFF') return 'EMPLOYEE';
  return role;
};

export const loginService = async ({ email, password, rememberMe = false }) => {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new AppError('Invalid credentials.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is inactive.', 403);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);

  if (!isMatch) {
    throw new AppError('Invalid credentials.', 401);
  }

  const sessionUserRole = normalizeSessionRole(user.role);
  const sessionUser = {
    ...user.toObject(),
    role: sessionUserRole,
  };

  const accessToken = generateAccessToken(sessionUser);
  const refreshToken = generateRefreshToken(sessionUser, rememberMe);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7));

  await RefreshToken.create({
    userId: user._id,
    token: refreshToken,
    expiresAt,
    rememberMe,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id,
      empId: user.empId,
      name: user.name,
      email: user.email,
      role: sessionUserRole,
    },
  };
};

export const studentLoginService = async ({ email, password, rememberMe = false }) => {
  const studentEmail = normalizeEmail(email);
  if (!studentEmail) {
    throw new AppError('Invalid student credentials.', 401);
  }

  const studentEmailRegex = new RegExp(`^${escapeRegExp(studentEmail)}$`, 'i');
  const student = await Student.findOne({ email: studentEmailRegex });
  if (!student) {
    throw new AppError('Invalid student credentials.', 401);
  }

  if (!student.isActive) throw new AppError('Student account is inactive.', 403);

  // Preferred flow: login with generated password sent by exam invite email.
  if (student.examPassword) {
    const isExamPasswordMatch = await bcrypt.compare(password, student.examPassword);
    if (!isExamPasswordMatch) {
      throw new AppError('Invalid student credentials.', 401);
    }
  } else {
    // Backward compatibility for legacy students who still use DOB as password.
    if (!student.dob) throw new AppError('Date of Birth is not set for this account. Contact admin.', 401);

    const dobString = new Date(student.dob).toISOString().split('T')[0];
    let providedDateStr = password;

    try {
      if (!isNaN(Date.parse(password))) {
        providedDateStr = new Date(password).toISOString().split('T')[0];
      }
    } catch (e) {
      // Keep raw input when it is not parseable as a date.
    }

    if (dobString !== providedDateStr && dobString !== password) {
      throw new AppError('Invalid student credentials.', 401);
    }
  }

  const studentObj = { _id: student._id, role: 'STUDENT' };
  const accessToken = generateAccessToken(studentObj);
  const refreshToken = generateRefreshToken(studentObj, rememberMe);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7));

  await RefreshToken.create({
    userId: student._id,
    token: refreshToken,
    expiresAt,
    rememberMe,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: student._id,
      empId: student.studentId,
      name: student.fullName,
      email: student.email,
      role: 'STUDENT',
    },
  };
};

export const logoutService = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is required.', 400);
  }

  const tokenDoc = await RefreshToken.findOne({ token: refreshToken });

  if (!tokenDoc) {
    throw new AppError('Invalid refresh token.', 401);
  }

  await RefreshToken.deleteOne({ token: refreshToken });

  return true;
};

export const refreshTokenService = async ({ refreshToken }) => {
  if (!refreshToken) {
    throw new AppError('Refresh token is required.', 400);
  }

  const storedToken = await RefreshToken.findOne({ token: refreshToken });

  if (!storedToken) {
    throw new AppError('Invalid refresh token.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new AppError('Refresh token expired or invalid.', 401);
  }

  const user = await User.findById(decoded.userId);

  if (!user || !user.isActive) {
    throw new AppError('User not found or inactive.', 401);
  }

  const sessionUserRole = normalizeSessionRole(user.role);
  const sessionUser = {
    ...user.toObject(),
    role: sessionUserRole,
  };

  const rememberMe = storedToken.rememberMe || false;

  const newAccessToken = generateAccessToken(sessionUser);
  const newRefreshToken = generateRefreshToken(sessionUser, rememberMe);

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + (rememberMe ? 30 : 7));

  await RefreshToken.deleteOne({ token: refreshToken });

  await RefreshToken.create({
    userId: user._id,
    token: newRefreshToken,
    expiresAt,
    rememberMe,
  });

  return {
    accessToken: newAccessToken,
    refreshToken: newRefreshToken,
  };
};

export const forgotPasswordService = async ({ email }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const otp = generateOtp();

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 5);

  await Otp.deleteMany({ userId: user._id });

  await Otp.create({
    userId: user._id,
    otp,
    expiresAt,
  });

  await sendForgotPasswordOtpEmail(user, otp);

  return true;
};

export const resendOtpService = async ({ email }) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const otp = generateOtp();

  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 5);

  await Otp.deleteMany({ userId: user._id });

  await Otp.create({
    userId: user._id,
    otp,
    expiresAt,
  });

  await sendResendOtpEmail(user, otp);

  return true;
};

export const resetPasswordService = async ({
  email,
  otp,
  newPassword,
}) => {
  const user = await findUserByEmail(email);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const otpRecord = await Otp.findOne({
    userId: user._id,
    otp,
  });

  if (!otpRecord) {
    throw new AppError('Invalid OTP.', 400);
  }

  if (otpRecord.expiresAt < new Date()) {
    throw new AppError('OTP expired.', 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  user.passwordHash = passwordHash;
  await user.save();

  await Otp.deleteMany({ userId: user._id });

  await RefreshToken.deleteMany({ userId: user._id });

  await sendPasswordResetSuccessEmail(user);

  return true;
};
