import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Forward chatbot requests to the backend during development.
    proxy: { '/api': 'http://localhost:3001' },
  },
});
