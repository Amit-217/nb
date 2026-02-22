import { loginService } from '../src/services/authService.js';
import User from '../src/models/userModel.js';
import bcrypt from 'bcrypt';

jest.mock('../src/models/userModel.js');
jest.mock('bcrypt');

describe('authService', () => {
  describe('loginService', () => {
    it('should throw an error if user not found', async () => {
      User.findOne.mockResolvedValue(null);

      await expect(loginService({ email: 'test@test.com', password: 'password' }))
        .rejects.toThrow('Invalid credentials.');
    });
  });
});
