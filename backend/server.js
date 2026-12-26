// Local / long-running server. On Vercel the app is served by ../api/index.js instead.
import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 10000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
connectDB().catch(err => console.error(err.message)); // Retried on each request
