import express from 'express';
import { askQuestion, checkQuestion, getAskStatus } from '../controllers/askController.js';
import { asyncHandler, requireDB } from '../middleware/index.js';

const router = express.Router();

router.get('/', getAskStatus);
router.post('/', checkQuestion, requireDB, asyncHandler(askQuestion));

export default router;
