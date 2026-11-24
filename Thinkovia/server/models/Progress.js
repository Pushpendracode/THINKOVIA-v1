import mongoose from 'mongoose';

const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    body: {
      type: String,
      required: [true, 'Tell us what you learned today'],
      trim: true,
      minlength: [5, 'Write at least 5 characters'],
      maxlength: [500, 'Progress update cannot exceed 500 characters'],
    },
    dayKey: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// One progress post per user per day, enforced by the database
progressSchema.index({ user: 1, dayKey: 1 }, { unique: true });
progressSchema.index({ createdAt: -1 });

export default mongoose.model('Progress', progressSchema);