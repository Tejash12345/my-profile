import crypto from 'crypto';

// Tells visitors apart for the limits without storing their address. With `salt` the result differs, for example per day.
export const visitorHash = (req, salt = '') => crypto
  .createHmac('sha256', process.env.ADMIN_TOKEN || process.env.MONGO_URI || process.env.MONGODB_URI || 'local')
  .update(`${salt}${req.get('x-real-ip') || req.ip || ''}`)
  .digest('hex');
