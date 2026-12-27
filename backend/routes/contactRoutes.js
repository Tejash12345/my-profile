import express from 'express';
import {
  checkMessage, deleteMessage, getContactStatus, getMessages, markMessage, sendMessage
} from '../controllers/contactController.js';
import { asyncHandler, requireAdmin, requireDB } from '../middleware/index.js';

const router = express.Router();

router.get('/', getContactStatus);
router.post('/', checkMessage, requireDB, asyncHandler(sendMessage));

router.use('/messages', requireAdmin, requireDB);
router.get('/messages', asyncHandler(getMessages));
router.patch('/messages/:id', asyncHandler(markMessage));
router.delete('/messages/:id', asyncHandler(deleteMessage));

export default router;
