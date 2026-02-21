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

  // 🔹 Check duplicate email
  const existingEmail = await User.findOne({ email });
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
    email,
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
 * Get all users
 */
export const getAllUsers = async () => {
  const users = await User.find().select('-passwordHash');
  return users;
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
