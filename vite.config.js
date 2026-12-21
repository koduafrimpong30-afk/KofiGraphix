import { defineConfig } from 'vite';

// KofiGraphix — static one-page site.
// `base: './'` keeps every asset URL relative so the same build works on
// GitHub Pages project paths (e.g. /KofiGraphix/) and on local previews.
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Allow sandbox / tunnel preview hosts (https://<port>-<id>.e2b.app)
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    target: 'es2020',
  },
});
