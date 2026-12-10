import mongoose from 'mongoose';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import { getHiddenUserIds } from '../utils/blocks.js';

const AUTHOR_FIELDS = 'name foundingMemberNumber';

export const createAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { body, codeSnippet } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doubt id' });
    }
    if (typeof body !== 'string') {
      return res.status(400).json({ message: 'Answer text is required' });
    }

    const doubt = await Doubt.findById(id);
    if (!doubt) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    const hidden = await getHiddenUserIds(req.user);
    if (hidden.some((h) => h.equals(doubt.author))) {
      return res.status(403).json({ message: 'You cannot answer this doubt' });
    }

    const answer = await Answer.create({
      doubt: id,
      author: req.user._id,
      body,
      codeSnippet: typeof codeSnippet === 'string' ? codeSnippet : '',
    });

    await Doubt.updateOne({ _id: id }, { $inc: { answersCount: 1 } });
    await answer.populate('author', AUTHOR_FIELDS);

    res.status(201).json({ answer });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)[0].message;
      return res.status(400).json({ message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getAnswers = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doubt id' });
    }

    const doubt = await Doubt.findById(id).select('author');
    if (!doubt) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    const hidden = await getHiddenUserIds(req.user);
    if (hidden.some((h) => h.equals(doubt.author))) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    const filter = { doubt: id };
    if (hidden.length) {
      filter.author = { $nin: hidden };
    }

    const docs = await Answer.find(filter)
      .select('+helpfulBy')
      .sort({ isAccepted: -1, helpfulCount: -1, createdAt: 1 })
      .limit(50)
      .populate('author', AUTHOR_FIELDS);

    // Never send the list of voters, only the count and whether the current user voted
    const answers = docs.map((doc) => {
      const obj = doc.toObject();
      obj.helpfulCount = obj.helpfulCount ?? 0;
      obj.helpfulByMe = (doc.helpfulBy ?? []).some((uid) => uid.equals(req.user._id));
      delete obj.helpfulBy;
      return obj;
    });

    res.json({ answers });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const acceptAnswer = async (req, res) => {
  try {
    const { id, answerId } = req.params;

    if (!mongoose.isValidObjectId(id) || !mongoose.isValidObjectId(answerId)) {
      return res.status(400).json({ message: 'Invalid id' });
    }

    const doubt = await Doubt.findById(id);
    if (!doubt) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    if (!doubt.author.equals(req.user._id)) {
      return res
        .status(403)
        .json({ message: 'Only the person who asked can pick the best answer' });
    }

    const answer = await Answer.findOne({ _id: answerId, doubt: id });
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found for this doubt' });
    }

    await Answer.updateMany({ doubt: id, isAccepted: true }, { isAccepted: false });

    answer.isAccepted = true;
    await answer.save();

    doubt.status = 'solved';
    doubt.acceptedAnswer = answer._id;
    await doubt.save();

    await answer.populate('author', AUTHOR_FIELDS);

    res.json({ doubt, answer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Vote or un-vote an answer as helpful
export const toggleHelpful = async (req, res) => {
  try {
    const { answerId } = req.params;
    const userId = req.user._id;

    if (!mongoose.isValidObjectId(answerId)) {
      return res.status(400).json({ message: 'Invalid answer id' });
    }

    const answer = await Answer.findById(answerId).select('author');
    if (!answer) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    if (answer.author.equals(userId)) {
      return res.status(403).json({ message: 'You cannot vote on your own answer' });
    }

    const hidden = await getHiddenUserIds(req.user);
    if (hidden.some((h) => h.equals(answer.author))) {
      return res.status(404).json({ message: 'Answer not found' });
    }

    // Try to add the vote. This only matches if the user has not voted yet.
    let updated = await Answer.findOneAndUpdate(
      { _id: answerId, helpfulBy: { $ne: userId } },
      { $addToSet: { helpfulBy: userId }, $inc: { helpfulCount: 1 } },
      { new: true }
    ).select('helpfulCount');

    if (updated) {
      return res.json({ helpful: true, helpfulCount: updated.helpfulCount });
    }

    // Already voted: remove the vote
    updated = await Answer.findOneAndUpdate(
      { _id: answerId, helpfulBy: userId },
      { $pull: { helpfulBy: userId }, $inc: { helpfulCount: -1 } },
      { new: true }
    ).select('helpfulCount');

    if (!updated) {
      return res.status(409).json({ message: 'Please try again' });
    }

    res.json({ helpful: false, helpfulCount: Math.max(updated.helpfulCount, 0) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};