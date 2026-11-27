import Progress from '../models/Progress.js';
import { dayKey, previousDayKey } from '../utils/day.js';
import { getHiddenUserIds } from '../utils/blocks.js';

const USER_FIELDS = 'name foundingMemberNumber';

// Keep this list in sync with client/src/utils/milestones.js
const MILESTONES = [3, 7, 14, 30, 60, 100];

export const createProgress = async (req, res) => {
  try {
    const { body } = req.body ?? {};

    if (typeof body !== 'string') {
      return res.status(400).json({ message: 'Progress text is required' });
    }

    const today = dayKey();
    const yesterday = previousDayKey(today);

    let progress;
    try {
      progress = await Progress.create({ user: req.user._id, body, dayKey: today });
    } catch (err) {
      if (err.code === 11000) {
        return res
          .status(409)
          .json({ message: 'You already posted your progress today. Come back tomorrow!' });
      }
      throw err;
    }

    const user = req.user;
    user.currentStreak = user.lastProgressDay === yesterday ? user.currentStreak + 1 : 1;
    user.longestStreak = Math.max(user.longestStreak, user.currentStreak);
    user.lastProgressDay = today;
    await user.save();

    await progress.populate('user', USER_FIELDS);

    res.status(201).json({
      progress,
      streak: { current: user.currentStreak, longest: user.longestStreak },
      milestone: MILESTONES.includes(user.currentStreak) ? user.currentStreak : null,
    });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)[0].message;
      return res.status(400).json({ message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getFeed = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 20);

    const filter = {};
    const hidden = await getHiddenUserIds(req.user);
    if (hidden.length) {
      filter.user = { $nin: hidden };
    }

    const [entries, total] = await Promise.all([
      Progress.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('user', USER_FIELDS),
      Progress.countDocuments(filter),
    ]);

    res.json({ entries, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getMyProgress = async (req, res) => {
  try {
    const user = req.user;
    const today = dayKey();
    const yesterday = previousDayKey(today);

    // A streak is only alive if the last post was today or yesterday
    const alive = user.lastProgressDay === today || user.lastProgressDay === yesterday;

    const entries = await Progress.find({ user: user._id })
      .sort({ dayKey: -1 })
      .limit(30);

    res.json({
      streak: {
        current: alive ? user.currentStreak : 0,
        longest: user.longestStreak,
        postedToday: user.lastProgressDay === today,
      },
      entries,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};