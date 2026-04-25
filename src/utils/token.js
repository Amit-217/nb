import jwt from 'jsonwebtoken';

export const generateAccessToken = (user, expiresIn = '15m') => {
  return jwt.sign(
    {
      userId: user._id,
      role: user.role,
    },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn }
  );
};

export const generateRefreshToken = (user, rememberMe = false) => {
  const expiresIn = rememberMe ? '30d' : '7d';
  return jwt.sign(
    {
      userId: user._id,
    },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn }
  );
};
