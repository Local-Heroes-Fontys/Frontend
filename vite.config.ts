import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The Backend runs on port 3000 (Backend README). Through the proxy the browser sees one
    // origin, so no CORS setup is needed in development.
    proxy: {
      '/api': 'http://localhost:3000',
    },
    // Temporary, for the demo: lets a Cloudflare quick tunnel reach the dev server.
    allowedHosts: ['.trycloudflare.com'],
  },
});
