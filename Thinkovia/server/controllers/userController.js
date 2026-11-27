import mongoose from 'mongoose';
import User from '../models/User.js';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import { getHiddenUserIds } from '../utils/blocks.js';
import { dayKey, previousDayKey } from '../utils/day.js';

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

export const getProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const isMe = req.user._id.equals(id);

    if (!isMe) {
      const hidden = await getHiddenUserIds(req.user);
      if (hidden.some((h) => h.equals(id))) {
        return res.status(404).json({ message: 'User not found' });
      }
    }

    const person = await User.findById(id).select(
      'name createdAt foundingMemberNumber currentStreak longestStreak lastProgressDay'
    );

    if (!person) {
      return res.status(404).json({ message: 'User not found' });
    }

    const today = dayKey();
    const yesterday = previousDayKey(today);
    const alive = person.lastProgressDay === today || person.lastProgressDay === yesterday;

    const [doubts, answers, bestAnswers] = await Promise.all([
      Doubt.countDocuments({ author: id }),
      Answer.countDocuments({ author: id }),
      Answer.countDocuments({ author: id, isAccepted: true }),
    ]);

    res.json({
      profile: {
        id: person._id,
        name: person.name,
        memberSince: person.createdAt,
        foundingMemberNumber: person.foundingMemberNumber ?? null,
        isMe,
        streak: {
          current: alive ? person.currentStreak : 0,
          longest: person.longestStreak,
          postedToday: person.lastProgressDay === today,
        },
        stats: { doubts, answers, bestAnswers },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};