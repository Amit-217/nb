import {
  createUser,
  getAllUsers,
  getUserById,
  updateUserService,
  changePasswordService,
  softDeleteUserService,
  hardDeleteUserService,
  getStaffProfileService,
} from '../services/userService.js';
import catchAsync from '../utils/catchAsync.js';

export const getStaffProfile = catchAsync(async (req, res) => {
  const data = await getStaffProfileService(req.params.id);
  return res.status(200).json({
    success: true,
    message: 'Staff profile fetched successfully.',
    data
  });
});

export const createUserController = catchAsync(async (req, res) => {
  const user = await createUser(req.user, req.body);
  return res.status(201).json({
    success: true,
    message: 'User created successfully.',
    data: {
      id: user._id,
      empId: user.empId,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
});

export const getAllUsersController = catchAsync(async (req, res) => {
  const result = await getAllUsers(req.query);
  return res.status(200).json({
    success: true,
    message: 'Users fetched successfully.',
    data: result.users,
    pagination: result.pagination
  });
});

export const getUserByIdController = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await getUserById(id);
  return res.status(200).json({
    success: true,
    message: 'User fetched successfully.',
    data: user,
  });
});

export const updateUserController = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updatedUser = await updateUserService(
    req.user,
    id,
    req.body
  );
  return res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    data: {
      id: updatedUser._id,
      empId: updatedUser.empId,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    },
  });
});

export const changePasswordController = catchAsync(async (req, res) => {
  await changePasswordService(req.user, req.body);
  return res.status(200).json({
    success: true,
    message: 'Password changed successfully. Please login again.',
    data: null,
  });
});

export const softDeleteUserController = catchAsync(async (req, res) => {
  const { id } = req.params;
  await softDeleteUserService(req.user, id);
  return res.status(200).json({
    success: true,
    message: 'User deactivated successfully.',
    data: null,
  });
});

export const hardDeleteUserController = catchAsync(async (req, res) => {
  const { id } = req.params;
  await hardDeleteUserService(req.user, id);
  return res.status(200).json({
    success: true,
    message: 'User permanently deleted.',
    data: null,
  });
});