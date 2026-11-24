import express from 'express';
import { blockUser, unblockUser, getBlocked } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/blocked', getBlocked);
router.post('/:id/block', blockUser);
router.delete('/:id/block', unblockUser);

export default router;