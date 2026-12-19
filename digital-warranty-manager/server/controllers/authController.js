import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/AppError.js';
import {
  validateRegister,
  validateLogin,
  validateProfile,
  validatePasswordChange,
} from '../utils/validators.js';

const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true, // JavaScript cannot read the token
  secure: isProd, // HTTPS only in production
  sameSite: isProd ? 'none' : 'lax', // 'none' is needed for Vercel -> Render
  path: '/',
};

const sendToken = (res, user, status = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  res.cookie('token', token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
  res.status(status).json({ user });
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = validateRegister(req.body);
  if (await User.findOne({ email }))
    throw new AppError('An account with this email already exists', 409, {
      email: 'An account with this email already exists',
    });
  const user = await User.create({ name, email, password });
  sendToken(res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = validateLogin(req.body);
  const user = await User.findOne({ email }).select('+password');
  // Same message for unknown email and wrong password so accounts cannot be probed.
  if (!user || !(await user.matchPassword(password)))
    throw new AppError('Invalid email or password', 401);
  sendToken(res, user);
});

export const getMe = (req, res) => res.json({ user: req.user });

export const logout = (req, res) => {
  res.clearCookie('token', cookieOptions);
  res.json({ message: 'Logged out successfully' });
};

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = validateProfile(req.body);
  const taken = await User.findOne({ email, _id: { $ne: req.user._id } });
  if (taken)
    throw new AppError('That email is already in use', 409, { email: 'That email is already in use' });
  req.user.name = name;
  req.user.email = email;
  await req.user.save();
  res.json({ user: req.user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = validatePasswordChange(req.body);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(currentPassword)))
    throw new AppError('Current password is incorrect', 400, {
      currentPassword: 'Current password is incorrect',
    });
  user.password = newPassword; // hashed by the model's pre-save hook
  await user.save();
  res.json({ message: 'Password updated successfully' });
});
