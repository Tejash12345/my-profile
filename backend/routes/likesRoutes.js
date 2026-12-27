import express from 'express';
import { addLike, getLikes } from '../controllers/likesController.js';
import { asyncHandler } from '../middleware/index.js';

const router = express.Router();

router.get('/', asyncHandler(getLikes));
router.post('/', asyncHandler(addLike));

export default router;
