import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Counter from '../models/Counter.js';

const FOUNDING_LIMIT = 50;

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