// Keep this list in sync with MILESTONES in server/controllers/progressController.js
export const MILESTONES = [3, 7, 14, 30, 60, 100]

export const MILESTONE_MESSAGES = {
  3: 'Three days in a row. The habit is starting!',
  7: 'A full week! Consistency beats talent.',
  14: 'Two weeks strong. You are building something real.',
  30: '30 days! You are officially a THINKOVIA regular.',
  60: 'Two months of daily learning. Amazing discipline!',
  100: '100 days! That is a rare achievement. Legend.',
}

export const nextMilestone = (streak) => MILESTONES.find((m) => m > streak) ?? null