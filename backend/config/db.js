import mongoose from 'mongoose';

// Fail fast instead of buffering queries while disconnected.
mongoose.set('bufferCommands', false);

// Cached on globalThis so warm serverless invocations reuse one connection.
const cache = (globalThis.__mongooseCache ??= { promise: null });

// The Vercel MongoDB Atlas integration names the variable MONGODB_URI.
const mongoUri = () => process.env.MONGO_URI || process.env.MONGODB_URI;

// One Atlas cluster can serve several apps, so a connection string without a database name
// gets this app's own database instead of the shared default ('test').
export const dbOptions = (uri) => (/^mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri) ? {} : { dbName: 'my-profile' });

export const isDbConfigured = () => Boolean(mongoUri());

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!isDbConfigured()) {
    const err = new Error('MONGO_URI environment variable is not set');
    err.status = 503;
    err.expose = true;
    throw err;
  }
  cache.promise ??= mongoose
    .connect(mongoUri(), { serverSelectionTimeoutMS: 8000, maxPoolSize: 5, ...dbOptions(mongoUri()) })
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
