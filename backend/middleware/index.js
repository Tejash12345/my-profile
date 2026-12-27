import crypto from 'crypto';
import multer from 'multer';
import { connectDB } from '../config/db.js';

// Express 4 does not catch rejected promises from async handlers.
export const asyncHandler = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export const requireDB = asyncHandler(async (req, res, next) => {
  await connectDB();
  next();
});

const hasAdminToken = req => {
  const hash = value => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(hash(req.get('x-admin-token') || ''), hash(process.env.ADMIN_TOKEN));
};

const lockedWithoutToken = res =>
  res.status(503).json({ error: 'Editing is locked until ADMIN_TOKEN is set in Vercel' });

// What visitors may send: a contact message, a question about the site, or a like
const isVisitorPost = req => req.method === 'POST' && /^(\/api)?\/(contact|ask|likes)\/?$/.test(req.path);

// When ADMIN_TOKEN is set, every request that changes data must send it.
// On the public Vercel site, changes stay locked until ADMIN_TOKEN is set.
export const requireAdminForWrites = (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || isVisitorPost(req)) return next();
  if (!process.env.ADMIN_TOKEN) return process.env.VERCEL ? lockedWithoutToken(res) : next();
  if (hasAdminToken(req)) return next();
  res.status(401).json({ error: 'Admin token required' });
};

// For private data, where reading needs the token too
export const requireAdmin = (req, res, next) => {
  if (!process.env.ADMIN_TOKEN) return lockedWithoutToken(res);
  if (hasAdminToken(req)) return next();
  res.status(401).json({ error: 'Admin token required' });
};

const badRequest = message => Object.assign(new Error(message), { status: 400, expose: true });

// Vercel rejects request bodies above 4.5 MB, so stop at 4 MB with a readable error.
const uploader = (pattern, message) => multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => (pattern.test(file.originalname) ? cb(null, true) : cb(badRequest(message)))
});

export const imageUpload = uploader(/\.(jpe?g|png|gif|webp)$/i, 'Only JPG, PNG, GIF or WebP images are allowed');
export const pdfUpload = uploader(/\.pdf$/i, 'Only PDF files are allowed');
export const documentUpload = uploader(/\.(pdf|docx?)$/i, 'Only PDF or Word files are allowed');

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File is too large (maximum 4 MB)' });
  if (err.name === 'CastError') return res.status(400).json({ error: 'Invalid id' });
  const status = err.status || (err instanceof multer.MulterError ? 400 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status < 500 || err.expose ? err.message : 'Internal server error' });
};
