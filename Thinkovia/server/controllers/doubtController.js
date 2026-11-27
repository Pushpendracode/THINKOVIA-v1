import mongoose from 'mongoose';
import Doubt from '../models/Doubt.js';
import { getHiddenUserIds } from '../utils/blocks.js';

const AUTHOR_FIELDS = 'name foundingMemberNumber';

const cleanTags = (tags) => {
  if (!Array.isArray(tags)) return [];
  const cleaned = tags
    .filter((t) => typeof t === 'string')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0 && t.length <= 20);
  return [...new Set(cleaned)].slice(0, 5);
};

export const createDoubt = async (req, res) => {
  try {
    const { title, body, codeSnippet, tags } = req.body ?? {};

    if (typeof title !== 'string' || typeof body !== 'string') {
      return res.status(400).json({ message: 'Title and description are required' });
    }

    const doubt = await Doubt.create({
      author: req.user._id,
      title,
      body,
      codeSnippet: typeof codeSnippet === 'string' ? codeSnippet : '',
      tags: cleanTags(tags),
    });

    await doubt.populate('author', AUTHOR_FIELDS);

    res.status(201).json({ doubt });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const message = Object.values(err.errors)[0].message;
      return res.status(400).json({ message });
    }
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getDoubts = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 20);

    const filter = {};
    if (req.query.status === 'open' || req.query.status === 'solved') {
      filter.status = req.query.status;
    }
    if (typeof req.query.tag === 'string' && req.query.tag.trim()) {
      filter.tags = req.query.tag.trim().toLowerCase();
    }

    const hidden = await getHiddenUserIds(req.user);
    if (hidden.length) {
      filter.author = { $nin: hidden };
    }

    const [doubts, total] = await Promise.all([
      Doubt.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select('-codeSnippet')
        .populate('author', AUTHOR_FIELDS),
      Doubt.countDocuments(filter),
    ]);

    res.json({
      doubts,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};

export const getDoubt = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid doubt id' });
    }

    const doubt = await Doubt.findById(id).populate('author', AUTHOR_FIELDS);

    if (!doubt) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    const hidden = await getHiddenUserIds(req.user);
    if (hidden.some((h) => h.equals(doubt.author._id))) {
      return res.status(404).json({ message: 'Doubt not found' });
    }

    res.json({ doubt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
};