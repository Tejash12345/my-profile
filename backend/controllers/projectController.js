import Project from '../models/Project.js';
import { contentTypeOf } from './uploadController.js';

// GET /projects
export const getProjects = async (req, res) => {
  try {
    // Image bytes are served by GET /projects/:id/image to keep this response small.
    const projects = await Project.aggregate([
      { $addFields: { hasImageData: { $eq: [{ $type: '$imageData' }, 'binData'] } } },
      { $project: { imageData: 0 } },
      { $sort: { createdAt: -1 } }
    ]);
    res.json(projects.map(({ hasImageData, ...p }) => ({
      ...p,
      imageUrl: hasImageData
        ? `/projects/${p._id}/image?v=${new Date(p.updatedAt || 0).getTime()}`
        : p.imageUrl || p.image || p.images?.[0] || null
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
};

// POST /projects (admin only)
export const addProject = async (req, res) => {
  try {
    const newProject = new Project(req.body);
    await newProject.save();
    res.status(201).json(newProject);
  } catch (err) {
    res.status(400).json({ error: 'Failed to add project' });
  }
};

// DELETE /projects/:id
export const deleteProject = async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json({ message: 'Project deleted' });
};

// GET /projects/:id
export const getProjectById = async (req, res) => {
  const project = await Project.findById(req.params.id).select('-imageData');
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
};

// PATCH /projects/:id
export const updateProject = async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-imageData');
  if (!project) return res.status(404).json({ message: 'Project not found' });
  res.json(project);
};

// GET /projects/:id/image
export const getProjectImage = async (req, res) => {
  const project = await Project.findById(req.params.id).select('imageData imageType');
  if (!project?.imageData) return res.status(404).json({ error: 'Image not found' });
  res.set('X-Content-Type-Options', 'nosniff');
  res.type(project.imageType || 'application/octet-stream').send(project.imageData);
};

// POST /projects/:id/image
export const setProjectImage = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  project.imageData = req.file.buffer;
  project.imageType = contentTypeOf(req.file.originalname);
  await project.save();
  res.json({ message: 'Image uploaded' });
};
