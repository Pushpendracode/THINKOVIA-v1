import mongoose from 'mongoose';
import Report from '../models/Report.js';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import Progress from '../models/Progress.js';

const TARGETS = {
  doubt: { model: Doubt, authorField: 'author', textField: 'title' },
  answer: { model: Answer, authorField: 'author', textField: 'body' },
  progress: { model: Progress, authorField: 'user', textField: 'body' },
};

const REASONS = ['spam', 'abuse', 'inappropriate', 'other'];

export const createReport = async (req, res) => {
  try {
    const { targetType, targetId, reason, details } = req.body ?? {};

    if (typeof targetType !== 'string' || !Object.hasOwn(TARGETS, targetType)) {
      return res.status(400).json({ message: 'Invalid target type' });
    }
    if (typeof targetId !== 'string' || !mongoose.isValidObjectId(targetId)) {
      return res.status(400).json({ message: 'Invalid target id' });
    }
    if (!REASONS.includes(reason)) {
      return res.status(400).json({ message: 'Please choose a valid reason' });
    }

    const { model, authorField, textField } = TARGETS[targetType];
    const target = await model.findById(targetId);

    if (!target) {
      return res.status(404).json({ message: 'That post was not found' });
    }

    const authorId = target[authorField];
    if (authorId.equals(req.user._id)) {
      return res.status(400).json({ message: 'You cannot report your own post' });
    }

    try {
      await Report.create({
        reporter: req.user._id,
        targetType,
        targetId,
        targetAuthor: authorId,
        snippet: String(target[textField] ?? '').slice(0, 200),
        reason,
        details: typeof details === 'string' ? details : '',
      });
    } catch (err) {
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You already reported this post' });
      }
      throw err;
    }

    res.status(201).json({
      message: 'Report received. Thank you for helping keep THINKOVIA safe.',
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

// Admin only
export const listReports = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);
    const status = ['open', 'reviewed', 'dismissed'].includes(req.query.status)
      ? req.query.status
      : 'open';

    const [reports, total] = await Promise.all([
      Report.find({ status })
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('reporter', 'name email')
        .populate('targetAuthor', 'name email'),
      Report.countDocuments({ status }),
    ]);

    res.json({ reports, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

// Admin only
export const resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid report id' });
    }
    if (!['reviewed', 'dismissed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "reviewed" or "dismissed"' });
    }

    const report = await Report.findByIdAndUpdate(id, { status }, { new: true });
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    res.json({ report });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};