import express from 'express';
import rateLimit from 'express-rate-limit';
import { createDoubt, getDoubts, getDoubt } from '../controllers/doubtController.js';
import { getHighlights } from '../controllers/highlightsController.js';
import { createAnswer, getAnswers, acceptAnswer } from '../controllers/answerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const createDoubtLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { message: 'You are posting too fast. Please try again later.' },
});

const createAnswerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 60,
  message: { message: 'You are answering too fast. Please try again later.' },
});

router.use(protect);

router.get('/', getDoubts);
router.get('/highlights', getHighlights);
router.post('/', createDoubtLimiter, createDoubt);
router.get('/:id', getDoubt);

router.get('/:id/answers', getAnswers);
router.post('/:id/answers', createAnswerLimiter, createAnswer);
router.patch('/:id/answers/:answerId/accept', acceptAnswer);

export default router;