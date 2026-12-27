import Message from '../models/Message.js';
import { isDbConfigured } from '../config/db.js';
import { visitorHash } from '../lib/visitor.js';

const MINUTE = 60 * 1000;
const MAX_PER_SENDER = 3; // in 10 minutes
const MAX_PER_DAY = 100; // from everyone, so nobody can fill the database

// Messages can only be read with ADMIN_TOKEN, so without it none are accepted.
const isOpen = () => isDbConfigured() && Boolean(process.env.ADMIN_TOKEN);

const text = value => (typeof value === 'string' ? value.trim() : '');

// GET /contact
export const getContactStatus = (req, res) => res.json({ open: isOpen() });

// Runs before the database is needed, so a closed form or a typing mistake is answered at once
export const checkMessage = (req, res, next) => {
  if (!isOpen()) return res.status(503).json({ error: 'The message form is switched off right now.' });
  const name = text(req.body.name);
  const email = text(req.body.email);
  const message = text(req.body.message);
  const fields = {};
  if (!name || name.length > 100) fields.name = 'Enter your name (up to 100 characters).';
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Enter an email address like name@example.com.';
  if (message.length < 10 || message.length > 4000) fields.message = 'Write between 10 and 4,000 characters.';
  if (Object.keys(fields).length) return res.status(400).json({ error: 'Please check the form.', fields });
  req.contactMessage = { name, email, message };
  next();
};

// POST /contact
export const sendMessage = async (req, res) => {
  // People never see this field; only bots fill it in.
  if (text(req.body.website)) return res.status(201).json({ saved: true });
  const sender = visitorHash(req);
  const [fromSender, today] = await Promise.all([
    Message.countDocuments({ sender, createdAt: { $gte: new Date(Date.now() - 10 * MINUTE) } }),
    Message.countDocuments({ createdAt: { $gte: new Date(Date.now() - 24 * 60 * MINUTE) } })
  ]);
  if (fromSender >= MAX_PER_SENDER) {
    return res.status(429).json({ error: 'You have sent several messages already. Wait 10 minutes, or send an email.' });
  }
  if (today >= MAX_PER_DAY) {
    return res.status(429).json({ error: 'The inbox is full for today. Please send an email.' });
  }
  const saved = await Message.create({ ...req.contactMessage, sender });
  res.status(201).json({ saved: true, createdAt: saved.createdAt });
};

// GET /contact/messages (admin only)
export const getMessages = async (req, res) => {
  const [messages, unread] = await Promise.all([
    Message.find().sort({ createdAt: -1 }).limit(200),
    Message.countDocuments({ read: false })
  ]);
  res.set('Cache-Control', 'no-store').json({ messages, unread });
};

// PATCH /contact/messages/:id { read } (admin only)
export const markMessage = async (req, res) => {
  const message = await Message.findByIdAndUpdate(req.params.id, { read: req.body.read === true }, { new: true });
  if (!message) return res.status(404).json({ error: 'Message not found' });
  res.json(message);
};

// DELETE /contact/messages/:id (admin only)
export const deleteMessage = async (req, res) => {
  const message = await Message.findByIdAndDelete(req.params.id);
  if (!message) return res.status(404).json({ error: 'Message not found' });
  res.json({ message: 'Message deleted' });
};
