import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import Progress from '../models/Progress.js';
import User from '../models/User.js';

export const getOnboarding = async (req, res) => {
  try {
    const userId = req.user._id;

    const [askedDoubt, answeredDoubt, postedProgress] = await Promise.all([
      Doubt.exists({ author: userId }),
      Answer.exists({ author: userId }),
      Progress.exists({ user: userId }),
    ]);

    res.json({
      dismissed: Boolean(req.user.onboardingDismissed),
      steps: {
        askedDoubt: Boolean(askedDoubt),
        answeredDoubt: Boolean(answeredDoubt),
        postedProgress: Boolean(postedProgress),
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const dismissOnboarding = async (req, res) => {
  try {
    await User.updateOne({ _id: req.user._id }, { onboardingDismissed: true });
    res.json({ dismissed: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};