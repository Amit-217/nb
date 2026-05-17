import { studentLoginService } from '../services/studentAuthService.js';

export const studentLoginController = async (req, res, next) => {
  try {
    const { email, dob, rememberMe } = req.body;
    const result = await studentLoginService({ email, dob, rememberMe });
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
