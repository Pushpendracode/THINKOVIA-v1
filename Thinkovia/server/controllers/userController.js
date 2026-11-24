import mongoose from 'mongoose';
import User from '../models/User.js';

export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }
    if (req.user._id.equals(id)) {
      return res.status(400).json({ message: 'You cannot block yourself' });
    }

    const exists = await User.exists({ _id: id });
    if (!exists) {
      return res.status(404).json({ message: 'User not found' });
    }

    await User.updateOne({ _id: req.user._id }, { $addToSet: { blockedUsers: id } });

    res.json({ message: 'User blocked' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const unblockUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    await User.updateOne({ _id: req.user._id }, { $pull: { blockedUsers: id } });

    res.json({ message: 'User unblocked' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getBlocked = async (req, res) => {
  try {
    await req.user.populate('blockedUsers', 'name');
    res.json({ blocked: req.user.blockedUsers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};