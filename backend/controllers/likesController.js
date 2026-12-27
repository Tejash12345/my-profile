import { allowToday, count, isAiEnabled } from '../lib/ai.js';
import { shownProjects } from '../lib/content.js';
import { visitorHash } from '../lib/visitor.js';

const MAX_PER_VISITOR = 10; // in a day; people in one office can share an address

const likeKey = id => `like:${id}`;

// GET /likes: every shown project with its number of likes
export const getLikes = async (req, res) => {
  if (!isAiEnabled()) return res.json({ open: false, counts: {} });
  const ids = (await shownProjects()).map(p => String(p._id));
  const counts = await Promise.all(ids.map(id => count(req, likeKey(id))));
  // Kept by Vercel for a minute, not by browsers, so many visitors cause few reads
  res.set({ 'Cache-Control': 'no-cache', 'Vercel-CDN-Cache-Control': 'max-age=60, stale-while-revalidate=600' });
  res.json({ open: true, counts: Object.fromEntries(ids.map((id, i) => [id, counts[i]])) });
};

// POST /likes { project }
export const addLike = async (req, res) => {
  if (!isAiEnabled()) return res.status(503).json({ error: 'Likes are switched off right now.' });
  const { project } = req.body;
  const known = typeof project === 'string' && (await shownProjects()).some(p => String(p._id) === project);
  if (!known) return res.status(404).json({ error: 'Project not found' });
  // The key holds a hash that changes every day, never the address itself
  const today = new Date().toISOString().slice(0, 10);
  if (!await allowToday(req, `likes:${visitorHash(req, today)}`, MAX_PER_VISITOR)) {
    return res.status(429).json({ error: 'That is the limit of likes for today.' });
  }
  res.json({ count: await count(req, likeKey(project), 1) });
};
