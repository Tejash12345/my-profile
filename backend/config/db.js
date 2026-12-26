import mongoose from 'mongoose';

// Fail fast instead of buffering queries while disconnected.
mongoose.set('bufferCommands', false);

// Cached on globalThis so warm serverless invocations reuse one connection.
const cache = (globalThis.__mongooseCache ??= { promise: null });

export const isDbConfigured = () => Boolean(process.env.MONGO_URI);

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!isDbConfigured()) {
    const err = new Error('MONGO_URI environment variable is not set');
    err.status = 503;
    err.expose = true;
    throw err;
  }
  cache.promise ??= mongoose
    .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 })
    .finally(() => {
      // Keep only live connections; a failed or dropped one is retried on the next request.
      cache.promise = null;
    });
  try {
    await cache.promise;
  } catch (cause) {
    console.error('MongoDB connection error:', cause.message);
    const err = new Error('Database is unavailable');
    err.status = 503;
    err.expose = true;
    throw err;
  }
}
