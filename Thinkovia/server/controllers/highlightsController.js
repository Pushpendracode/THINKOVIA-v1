import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import User from '../models/User.js';
import { getHiddenUserIds } from '../utils/blocks.js';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Monday 00:00 India time, as a UTC Date
const startOfIstWeek = (now = new Date()) => {
  const ist = new Date(now.getTime() + IST_OFFSET_MS);
  const daysSinceMonday = (ist.getUTCDay() + 6) % 7;
  ist.setUTCHours(0, 0, 0, 0);
  ist.setUTCDate(ist.getUTCDate() - daysSinceMonday);
  return new Date(ist.getTime() - IST_OFFSET_MS);
};

export const getHighlights = async (req, res) => {
  try {
    const hidden = await getHiddenUserIds(req.user);
    const weekStart = startOfIstWeek();

    // Doubt of the day: oldest unanswered doubt from the last 7 days
    const doubt = await Doubt.findOne({
      status: 'open',
      answersCount: 0,
      createdAt: { $gte: new Date(Date.now() - 7 * DAY_MS) },
      author: { $nin: [...hidden, req.user._id] },
    })
      .sort({ createdAt: 1 })
      .select('title tags createdAt author')
      .populate('author', 'name foundingMemberNumber');

    // Weekly leaderboard: 10 per best answer, 3 per helpful vote, on answers posted this week
    const match = { createdAt: { $gte: weekStart } };
    if (hidden.length) match.author = { $nin: hidden };

    const rows = await Answer.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$author',
          accepted: { $sum: { $cond: ['$isAccepted', 1, 0] } },
          helpful: { $sum: { $ifNull: ['$helpfulCount', 0] } },
          answers: { $sum: 1 },
        },
      },
      {
        $addFields: {
          score: { $add: [{ $multiply: ['$accepted', 10] }, { $multiply: ['$helpful', 3] }] },
        },
      },
      { $match: { score: { $gt: 0 } } },
      { $sort: { score: -1, accepted: -1, answers: -1 } },
      { $limit: 5 },
    ]);

    const users = await User.find({ _id: { $in: rows.map((r) => r._id) } }).select(
      'name foundingMemberNumber'
    );
    const byId = new Map(users.map((u) => [String(u._id), u]));

    const leaderboard = rows
      .filter((r) => byId.has(String(r._id)))
      .map((r) => ({
        user: byId.get(String(r._id)),
        accepted: r.accepted,
        helpful: r.helpful,
        answers: r.answers,
        score: r.score,
      }));

    res.json({ doubt: doubt ?? null, leaderboard, weekStart });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};