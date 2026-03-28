import { jest, describe, it, expect, beforeEach } from '@jest/globals';

const userFindOne = jest.fn();
const refreshTokenCreate = jest.fn();
const bcryptCompare = jest.fn();
const generateAccessToken = jest.fn(() => 'access-token');
const generateRefreshToken = jest.fn(() => 'refresh-token');
const sendForgotPasswordOtpEmail = jest.fn();
const sendResendOtpEmail = jest.fn();
const sendPasswordResetSuccessEmail = jest.fn();

jest.unstable_mockModule('../src/models/userModel.js', () => ({
  default: {
    findOne: userFindOne,
  },
}));

jest.unstable_mockModule('../src/models/refreshTokenModel.js', () => ({
  default: {
    create: refreshTokenCreate,
    deleteOne: jest.fn(),
    findOne: jest.fn(),
    deleteMany: jest.fn(),
  },
}));

jest.unstable_mockModule('bcrypt', () => ({
  default: {
    compare: bcryptCompare,
    hash: jest.fn(),
  },
}));

jest.unstable_mockModule('../src/utils/token.js', () => ({
  generateAccessToken,
  generateRefreshToken,
}));

jest.unstable_mockModule('../src/services/emailService.js', () => ({
  sendForgotPasswordOtpEmail,
  sendResendOtpEmail,
  sendPasswordResetSuccessEmail,
}));

const { loginService } = await import('../src/services/authService.js');

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('loginService', () => {
    it('throws an error if the user is not found', async () => {
      userFindOne.mockResolvedValue(null);

      await expect(
        loginService({ email: 'test@test.com', password: 'password' })
      ).rejects.toThrow('Invalid credentials.');
    });

    it('accepts case-insensitive staff emails and maps legacy STAFF role to EMPLOYEE', async () => {
      userFindOne.mockResolvedValue({
        _id: 'user-1',
        empId: 'EMP-001',
        name: 'Test Staff',
        email: 'staff@example.com',
        role: 'STAFF',
        isActive: true,
        passwordHash: 'hash',
        toObject() {
          return {
            _id: this._id,
            empId: this.empId,
            name: this.name,
            email: this.email,
            role: this.role,
            isActive: this.isActive,
            passwordHash: this.passwordHash,
          };
        },
      });
      bcryptCompare.mockResolvedValue(true);
      refreshTokenCreate.mockResolvedValue({});

      const result = await loginService({
        email: '  STAFF@EXAMPLE.COM  ',
        password: 'password',
      });

      expect(userFindOne).toHaveBeenCalledWith(
        expect.objectContaining({
          email: expect.any(RegExp),
        })
      );
      expect(generateAccessToken).toHaveBeenCalledWith(
        expect.objectContaining({ role: 'EMPLOYEE' })
      );
      expect(result.user.role).toBe('EMPLOYEE');
      expect(result.accessToken).toBe('access-token');
      expect(result.refreshToken).toBe('refresh-token');
    });
  });
});
