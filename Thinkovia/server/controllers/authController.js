import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Counter from '../models/Counter.js';
import { sendEmail, resetEmail } from '../utils/sendEmail.js';

const FOUNDING_LIMIT = 50;
const RESET_MINUTES = 60;

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  foundingMemberNumber: user.foundingMemberNumber ?? null,
});

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Hands out 1, 2, 3 ... one number per signup. Only the first 50 count as founding members.
const nextFoundingNumber = async () => {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'founding' },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  return counter.seq <= FOUNDING_LIMIT ? counter.seq : undefined;
};

export const register = async (req, res) => {
  try {
    const { name, email, password, isAdult } = req.body ?? {};

    if (![name, email, password].every((v) => typeof v === 'string' && v.trim())) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({ message: 'Name must be between 2 and 50 characters' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }
    if (isAdult !== true) {
      return res.status(400).json({ message: 'You must confirm that you are 18 or older' });
    }

    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ message: 'This email is already registered' });
    }

    const foundingMemberNumber = await nextFoundingNumber();
    const user = await User.create({ name, email, password, isAdult, foundingMemberNumber });
    const token = signToken(user._id);

    res.status(201).json({ token, user: userResponse(user) });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)[0].message;
      return res.status(400).json({ message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== 'string' || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    const ok = user && (await user.comparePassword(password));

    if (!ok) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: userResponse(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getMe = (req, res) => {
  res.json({ user: userResponse(req.user) });
};

// Same answer whether or not the email exists, so nobody can probe for registered emails
const FORGOT_MESSAGE =
  'If an account exists for that email, we have sent a reset link. Check your inbox and spam folder.';

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body ?? {};

    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: 'Please enter your email' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Answer first, send after: response time doesn't reveal whether the email exists
    res.json({ message: FORGOT_MESSAGE });

    if (!user) return;

    try {
      const token = crypto.randomBytes(32).toString('hex');
      // Only the hash is stored. The real token exists only in the email link.
      user.passwordResetToken = hashToken(token);
      user.passwordResetExpires = new Date(Date.now() + RESET_MINUTES * 60 * 1000);
      await user.save({ validateBeforeSave: false });

      const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
      const link = `${clientUrl.replace(/\/$/, '')}/reset-password/${token}`;

      const { subject, html, text } = resetEmail({ name: user.name, link });
      await sendEmail({ to: user.email, subject, html, text });
    } catch (err) {
      console.error('Password reset email failed:', err.message);
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false }).catch(() => {});
    }
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ message: 'Something went wrong' });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body ?? {};

    if (typeof token !== 'string' || !token) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired' });
    }
    if (typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    const user = await User.findOne({
      passwordResetToken: hashToken(token),
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired' });
    }

    user.password = password; // your pre-save hook hashes it
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.json({ message: 'Password updated. You can log in now.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};