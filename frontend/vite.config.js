import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Same-origin /api in development, as on Vercel
    proxy: { '/api': 'http://localhost:10000' },
  },
});
