import {
  loginService,
  studentLoginService,
  logoutService,
  refreshTokenService,
  forgotPasswordService,
  resendOtpService,
  resetPasswordService
} from '../services/authService.js';
import catchAsync from '../utils/catchAsync.js';

export const loginController = catchAsync(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const result = await loginService({ email, password, rememberMe });
  return res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: result,
  });
});

export const studentLoginController = catchAsync(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const result = await studentLoginService({ email, password, rememberMe });
  return res.status(200).json({
    success: true,
    message: 'Student login successful.',
    data: result,
  });
});

export const logoutController = catchAsync(async (req, res) => {
  await logoutService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Logout successful.',
    data: null,
  });
});

export const refreshTokenController = catchAsync(async (req, res) => {
  const result = await refreshTokenService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Token refreshed successfully.',
    data: result,
  });
});

export const forgotPasswordController = catchAsync(async (req, res) => {
  await forgotPasswordService(req.body);
  return res.status(200).json({
    success: true,
    message: 'OTP sent to your registered email.',
    data: null,
  });
});

export const resendOtpController = catchAsync(async (req, res) => {
  await resendOtpService(req.body);
  return res.status(200).json({
    success: true,
    message: 'New OTP sent successfully.',
    data: null,
  });
});

export const resetPasswordController = catchAsync(async (req, res) => {
  await resetPasswordService(req.body);
  return res.status(200).json({
    success: true,
    message: 'Password reset successful. Please login again.',
    data: null,
  });
});