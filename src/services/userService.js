import bcrypt from 'bcrypt';
import User from '../models/userModel.js';
import { generateEmpId } from '../utils/idGenerator.js';
import { sendAccountCreatedEmail } from './emailService.js';
import RefreshToken from '../models/refreshTokenModel.js';
import AppError from '../utils/AppError.js';

/**
 * Create a new user
 */
export const createUser = async (data) => {
  const { name, mobile, email, password, role } = data;
  const normalizedEmail = email.trim().toLowerCase();

  // 🔹 Check duplicate email
  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    throw new AppError('Email already exists.', 400);
  }

  // 🔹 Check duplicate mobile
  const existingMobile = await User.findOne({ mobile });
  if (existingMobile) {
    throw new AppError('Mobile already exists.', 400);
  }

  // 🔹 Generate empId
  const empId = await generateEmpId();

  // 🔹 Keep plain password before hashing
  const plainPassword = password;

  // 🔹 Hash password
  const passwordHash = await bcrypt.hash(password, 10);

  // 🔹 Create user
  const user = await User.create({
    empId,
    name,
    mobile,
    email: normalizedEmail,
    passwordHash,
    role,
  });

  // 🔹 Send welcome email
  await sendAccountCreatedEmail({
    ...user.toObject(),
    plainPassword,
  });

  return user;
};

/**
 * Get all users (Paginated & Searchable)
 */
export const getAllUsers = async (queryReq = {}) => {
  const page = parseInt(queryReq.page) || 1;
  const limit = parseInt(queryReq.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  // If status is provided, filter by isActive
  if (queryReq.status === 'active') {
    query.isActive = true;
  } else if (queryReq.status === 'inactive') {
    query.isActive = false;
  }

  if (queryReq.search) {
    query.$or = [
      { name: { $regex: queryReq.search, $options: 'i' } },
      { email: { $regex: queryReq.search, $options: 'i' } },
      { empId: { $regex: queryReq.search, $options: 'i' } },
      { mobile: { $regex: queryReq.search, $options: 'i' } },
    ];
  }

  if (queryReq.role && queryReq.role !== 'All') {
    query.role = queryReq.role;
  }

  const [users, total] = await Promise.all([
    User.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query),
  ]);

  return {
    users,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get user by ID
 */
export const getUserById = async (id) => {
  const user = await User.findById(id).select('-passwordHash');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  return user;
};

export const updateUserService = async (currentUser, targetUserId, updateData) => {
  const user = await User.findById(targetUserId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  // ❌ Password update not allowed
  if (updateData.password || updateData.passwordHash) {
    throw new AppError('Password cannot be updated here.', 400);
  }

  // 🔐 Role Based Rules

  // EMPLOYEE → only self update
  if (currentUser.role === 'EMPLOYEE') {
    if (currentUser.userId !== targetUserId) {
      throw new AppError('You can only update your own profile.', 403);
    }

    // Only allow name and mobile
    user.name = updateData.name ?? user.name;
    user.mobile = updateData.mobile ?? user.mobile;
  }

  // ADMIN
  else if (currentUser.role === 'ADMIN') {

    // Cannot modify SUPER_ADMIN
    if (user.role === 'SUPER_ADMIN') {
      throw new AppError('Cannot modify SUPER_ADMIN.', 403);
    }

    user.name = updateData.name ?? user.name;
    user.mobile = updateData.mobile ?? user.mobile;

    if (updateData.role) {
      user.role = updateData.role;
    }

    if (typeof updateData.isActive === 'boolean') {
      user.isActive = updateData.isActive;
    }
  }

  // SUPER_ADMIN
  else if (currentUser.role === 'SUPER_ADMIN') {
    user.name = updateData.name ?? user.name;
    user.mobile = updateData.mobile ?? user.mobile;

    if (updateData.role) {
      user.role = updateData.role;
    }

    if (typeof updateData.isActive === 'boolean') {
      user.isActive = updateData.isActive;
    }
  }

  await user.save();

  return user;
};

export const changePasswordService = async (currentUser, data) => {
  const { currentPassword, newPassword } = data;

  const user = await User.findById(currentUser.userId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);

  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 401);
  }

  if (currentPassword === newPassword) {
    throw new AppError('New password must be different from current password.', 400);
  }

  // 🔹 Hash new password
  const passwordHash = await bcrypt.hash(newPassword, 10);

  user.passwordHash = passwordHash;
  await user.save();

  // 🔥 Important: delete all refresh tokens (force re-login everywhere)
  await RefreshToken.deleteMany({ userId: user._id });

  return true;
};

export const softDeleteUserService = async (currentUser, targetUserId) => {
  const user = await User.findById(targetUserId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  // EMPLOYEE cannot delete anyone
  if (currentUser.role === 'EMPLOYEE') {
    throw new AppError('You are not authorized to delete users.', 403);
  }

  // ADMIN cannot delete SUPER_ADMIN
  if (
    currentUser.role === 'ADMIN' &&
    user.role === 'SUPER_ADMIN'
  ) {
    throw new AppError('Cannot delete SUPER_ADMIN.', 403);
  }

  user.isActive = false;
  await user.save();

  // 🔥 Delete all refresh tokens of that user
  await RefreshToken.deleteMany({ userId: user._id });

  return true;
};

import Task from '../models/taskModel.js';
import OfficeAttendance from '../models/officeAttendanceModel.js';

export const getStaffProfileService = async (employeeId) => {
  const user = await User.findById(employeeId).select('-passwordHash');
  if (!user) throw new AppError('User not found.', 404);

  // Get tasks summary
  const tasks = await Task.find({ assignedTo: employeeId }).sort({ createdAt: -1 });
  
  // Get recent attendance (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const attendance = await OfficeAttendance.find({
    employeeId,
    date: { $gte: thirtyDaysAgo }
  }).sort({ date: -1 });

  return {
    user,
    tasks,
    attendance
  };
};

export const hardDeleteUserService = async (currentUser, targetUserId) => {
  if (currentUser.role !== 'SUPER_ADMIN') {
    throw new AppError('Only SUPER_ADMIN can permanently delete users.', 403);
  }

  const user = await User.findById(targetUserId);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  // 🔥 Delete user
  await User.deleteOne({ _id: targetUserId });

  // 🔥 Delete all refresh tokens
  await RefreshToken.deleteMany({ userId: targetUserId });

  return true;
};
