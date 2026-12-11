import express from 'express';
import {
  listReports,
  updateReport,
  removeContent,
} from '../controllers/adminReportController.js';
import { protect, restrictTo } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, restrictTo('admin'));

router.get('/reports', listReports);
router.patch('/reports/:id', updateReport);
router.post('/reports/:id/remove', removeContent);

export default router;