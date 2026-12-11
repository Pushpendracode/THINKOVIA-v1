import mongoose from 'mongoose';
import Report from '../models/Report.js';
import Doubt from '../models/Doubt.js';
import Answer from '../models/Answer.js';
import Progress from '../models/Progress.js';

const STATUSES = ['open', 'reviewed', 'dismissed'];

export const listReports = async (req, res) => {
  try {
    const status = STATUSES.includes(req.query.status) ? req.query.status : 'open';

    const reports = await Report.find({ status })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('reporter', 'name')
      .populate('targetAuthor', 'name');

    // How many reports each reported post has in total
    const targetIds = reports.map((r) => r.targetId);
    const counts = await Report.aggregate([
      { $match: { targetId: { $in: targetIds } } },
      { $group: { _id: '$targetId', count: { $sum: 1 } } },
    ]);
    const countById = new Map(counts.map((c) => [String(c._id), c.count]));

    const result = reports.map((r) => ({
      ...r.toObject(),
      reportCount: countById.get(String(r.targetId)) ?? 1,
    }));

    res.json({ reports: result });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid report id' });
    }
    if (!STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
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

// Permanently delete the reported post and mark every report about it as reviewed
export const removeContent = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid report id' });
    }

    const report = await Report.findById(id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }

    const { targetType, targetId } = report;

    if (targetType === 'doubt') {
      await Answer.deleteMany({ doubt: targetId });
      await Doubt.deleteOne({ _id: targetId });
    } else if (targetType === 'answer') {
      const answer = await Answer.findById(targetId);
      if (answer) {
        await Answer.deleteOne({ _id: targetId });
        await Doubt.updateOne({ _id: answer.doubt }, { $inc: { answersCount: -1 } });
        if (answer.isAccepted) {
          await Doubt.updateOne(
            { _id: answer.doubt },
            { status: 'open', acceptedAnswer: null }
          );
        }
      }
    } else if (targetType === 'progress') {
      await Progress.deleteOne({ _id: targetId });
    }

    await Report.updateMany({ targetType, targetId }, { status: 'reviewed' });

    res.json({ removed: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};