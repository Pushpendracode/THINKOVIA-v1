import express from 'express';
import rateLimit from 'express-rate-limit';
import { createReport, listReports, resolveReport } from '../controllers/reportController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  message: { message: 'Too many reports, please try again later' },
});

router.use(protect);

router.post('/', createLimiter, createReport);
router.get('/', restrictTo('admin'), listReports);
router.patch('/:id', restrictTo('admin'), resolveReport);

export default router;