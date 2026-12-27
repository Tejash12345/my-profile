import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Upload from '../models/Upload.js';
import { connectDB, isDbConfigured } from '../config/db.js';

// Files committed with the project. Read-only fallback for older links.
export const bundledDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../uploads');

const TYPES = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp'
};

export const contentTypeOf = filename => TYPES[path.extname(filename).toLowerCase()];

const send = (res, file) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.type(file.contentType).send(file.data);
};

// Store the uploaded file and answer with its URL
export const saveUpload = kind => async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const original = path.basename(req.file.originalname);
  const { filename } = await Upload.create({
    filename: `${Date.now()}-${original}`,
    kind,
    contentType: contentTypeOf(original),
    data: req.file.buffer
  });
  res.json({ url: `/uploads/${encodeURIComponent(filename)}` });
};

// GET /uploads/:filename (reached only when the file is not bundled)
export const getUpload = async (req, res) => {
  const file = await Upload.findOne({ filename: req.params.filename });
  if (!file) return res.status(404).json({ error: 'File not found' });
  send(res, file);
};

// Serve the newest uploaded file of a kind, else the newest matching bundled one
export const serveLatest = (kind, pattern, bundledPattern, notFound) => async (req, res) => {
  if (isDbConfigured()) {
    try {
      await connectDB();
      const file = await Upload.findOne({ kind, filename: pattern }).sort({ createdAt: -1 });
      if (file) return send(res, file);
    } catch (err) {
      console.error('Falling back to bundled file:', err.message);
    }
  }
  // Names start with the upload timestamp; file times are lost on checkout.
  const [latest] = fs.existsSync(bundledDir)
    ? fs.readdirSync(bundledDir).filter(f => bundledPattern.test(f)).sort((a, b) => parseInt(b) - parseInt(a))
    : [];
  if (!latest) return res.status(404).json({ error: notFound });
  res.sendFile(path.join(bundledDir, latest));
};

// GET /profile/resume/info
// Says whether a resume was uploaded, so the site can link to the current one instead of an old bundled copy.
export const getResumeInfo = async (req, res) => {
  let file = null;
  if (isDbConfigured()) {
    try {
      await connectDB();
      file = await Upload.findOne({ kind: 'resume', filename: /\.pdf$/i }).sort({ createdAt: -1 }).select('createdAt');
    } catch (err) {
      console.error('Resume info unavailable:', err.message);
    }
  }
  res.json({ uploaded: Boolean(file), updatedAt: file?.createdAt || null });
};

// DELETE /profile/resume
export const deleteLatestResume = async (req, res) => {
  const file = await Upload.findOneAndDelete({ kind: 'resume' }, { sort: { createdAt: -1 } });
  if (!file) return res.status(404).json({ error: 'No uploaded resume found' });
  res.json({ message: 'Resume deleted' });
};
