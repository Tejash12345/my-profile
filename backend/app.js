import express from 'express';
import cors from 'cors';

import projectRoutes from './routes/projectRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import skillsRoutes from './routes/skillsRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import askRoutes from './routes/askRoutes.js';
import likesRoutes from './routes/likesRoutes.js';
import { bundledDir, getUpload } from './controllers/uploadController.js';
import { asyncHandler, errorHandler, requireAdminForWrites, requireDB } from './middleware/index.js';

const app = express();

app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());
app.use(requireAdminForWrites);

const api = express.Router();
api.get('/health', (req, res) => res.json({ status: 'ok' }));
api.use('/projects', projectRoutes);
api.use('/profile', profileRoutes);
api.use('/skills', requireDB, skillsRoutes);
api.use('/contact', contactRoutes);
api.use('/ask', askRoutes);
api.use('/likes', likesRoutes);
api.use('/uploads', express.static(bundledDir));
api.get('/uploads/:filename', requireDB, asyncHandler(getUpload));

app.use('/api', api);
app.use('/', api); // Original un-prefixed URLs, kept for the existing separate-backend setup

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

export default app;
