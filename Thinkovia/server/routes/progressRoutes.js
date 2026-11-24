import express from 'express';
import rateLimit from 'express-rate-limit';
import { createProgress, getFeed, getMyProgress } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts, please try again later' },
});

router.use(protect);

router.get('/', getFeed);
router.get('/me', getMyProgress);
router.post('/', createLimiter, createProgress);

export default router;