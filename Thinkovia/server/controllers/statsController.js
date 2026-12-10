import User from '../models/User.js';

const FOUNDING_LIMIT = 50;
const CACHE_MS = 60 * 1000;

let cache = { at: 0, data: null };

export const getPublicStats = async (req, res) => {
  try {
    const now = Date.now();
    if (cache.data && now - cache.at < CACHE_MS) {
      res.set('Cache-Control', 'public, max-age=60');
      return res.json(cache.data);
    }

    const [users, founding] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ foundingMemberNumber: { $gte: 1 } }),
    ]);

    const data = {
      users,
      foundingTaken: Math.min(founding, FOUNDING_LIMIT),
      foundingLimit: FOUNDING_LIMIT,
    };

    cache = { at: now, data };
    res.set('Cache-Control', 'public, max-age=60');
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};