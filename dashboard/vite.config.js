import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * The simulation model lives in the parent ../src folder.
 * @model resolves to that folder so React components can import
 * from '@model/simulation/engine.js' etc. without file duplication.
 * server.fs.allow grants Vite permission to serve the parent directory.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@model': path.resolve(__dirname, '../src'),
    },
  },
  server: {
    fs: {
      allow: [path.resolve(__dirname, '..')],
    },
  },
});
