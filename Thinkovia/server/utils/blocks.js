import User from '../models/User.js';

// IDs of users this person should not see: people they blocked,
// plus people who blocked them.
export const getHiddenUserIds = async (user) => {
  const blockedMe = await User.distinct('_id', { blockedUsers: user._id });
  return [...(user.blockedUsers ?? []), ...blockedMe];
};