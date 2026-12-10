import express from 'express';
import { toggleHelpful } from '../controllers/answerController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/:answerId/helpful', toggleHelpful);

export default router;