import mongoose from 'mongoose';

const doubtSchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    body: {
      type: String,
      required: [true, 'Please describe your doubt'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    codeSnippet: {
      type: String,
      default: '',
      maxlength: [5000, 'Code snippet cannot exceed 5000 characters'],
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'You can add up to 5 tags',
      },
    },
    status: {
      type: String,
      enum: ['open', 'solved'],
      default: 'open',
    },
    answersCount: {
      type: Number,
      default: 0,
    },
    acceptedAnswer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Answer',
      default: null,
    },
  },
  { timestamps: true }
);

doubtSchema.index({ createdAt: -1 });
doubtSchema.index({ tags: 1 });

export default mongoose.model('Doubt', doubtSchema);