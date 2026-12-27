import Project from '../models/Project.js';
import { defaultProjects } from '../../shared/projects.js';
import { connectDB, isDbConfigured } from '../config/db.js';

// The projects that the site shows: the saved ones, or the built-in ones when there are none
export async function shownProjects() {
  if (isDbConfigured()) {
    try {
      await connectDB();
      const saved = await Project.find().select('title kind description technologies highlights').sort({ createdAt: -1 }).limit(20);
      if (saved.length) return saved;
    } catch (err) {
      console.error('Using the built-in projects:', err.message);
    }
  }
  return defaultProjects;
}
