import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    doubt: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doubt',
      required: true,
      index: true,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: {
      type: String,
      required: [true, 'Please write your answer'],
      trim: true,
      minlength: [10, 'Answer must be at least 10 characters'],
      maxlength: [3000, 'Answer cannot exceed 3000 characters'],
    },
    codeSnippet: {
      type: String,
      default: '',
      maxlength: [5000, 'Code snippet cannot exceed 5000 characters'],
    },
    isAccepted: {
      type: Boolean,
      default: false,
    },
    helpfulCount: {
      type: Number,
      default: 0,
    },
    helpfulBy: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      default: [],
      select: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Answer', answerSchema);