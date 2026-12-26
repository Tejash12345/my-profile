import express from 'express';
import {
  getProjects, addProject, deleteProject, getProjectById, updateProject, getProjectImage, setProjectImage
} from '../controllers/projectController.js';
import { saveUpload } from '../controllers/uploadController.js';
import { asyncHandler, imageUpload, requireDB } from '../middleware/index.js';

const router = express.Router();

router.use(requireDB);

router.get('/', getProjects);
router.post('/', addProject); // For admin use
router.post('/image', imageUpload.single('image'), asyncHandler(saveUpload('project-image')));

router.get('/:id', asyncHandler(getProjectById));
router.patch('/:id', asyncHandler(updateProject));
router.delete('/:id', asyncHandler(deleteProject));

router.get('/:id/image', asyncHandler(getProjectImage));
router.post('/:id/image', imageUpload.single('image'), asyncHandler(setProjectImage));

export default router;
