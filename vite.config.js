import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Port khusus ARUS supaya tidak bentrok dengan project lain (5173 dipakai versi lama).
    // strictPort: kalau port ini terpakai, Vite berhenti dengan pesan jelas, tidak pindah diam-diam.
    port: 4747,
    strictPort: true,
    host: true,
    open: true
  },
  preview: {
    port: 4748,
    strictPort: true
  }
});
