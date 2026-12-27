import express from 'express';
import { getProfile, upsertProfile } from '../controllers/profileController.js';
import { deleteLatestResume, getResumeInfo, saveUpload, serveLatest } from '../controllers/uploadController.js';
import { asyncHandler, documentUpload, imageUpload, pdfUpload, requireDB } from '../middleware/index.js';

const router = express.Router();

router.get('/', requireDB, getProfile);
router.post('/', requireDB, upsertProfile);

// Uploads
router.post('/photo', requireDB, imageUpload.single('photo'), asyncHandler(saveUpload('photo')));
router.post('/resume/upload', requireDB, documentUpload.single('resume'), asyncHandler(saveUpload('resume')));
router.post('/resume/image', requireDB, imageUpload.single('image'), asyncHandler(saveUpload('resume-image')));
router.post('/resume/pdf', requireDB, pdfUpload.single('resume'), asyncHandler(saveUpload('resume')));

// Latest resume files. These still work from the bundled copies without a database.
const docs = /\.(pdf|docx?)$/i;
router.get('/resume', asyncHandler(serveLatest('resume', docs, docs, 'No resume found')));
router.get('/resume/info', asyncHandler(getResumeInfo));
router.get('/resume/pdf', asyncHandler(serveLatest('resume', /\.pdf$/i, /\.pdf$/i, 'No resume PDF found')));
router.get('/resume/image', asyncHandler(serveLatest(
  'resume-image', /./, /resume.*\.(jpe?g|png|gif)$/i, 'No resume image found'
)));

router.delete('/resume', requireDB, asyncHandler(deleteLatestResume));

export default router;
