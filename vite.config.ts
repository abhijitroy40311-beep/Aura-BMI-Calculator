import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

// Standard Vite configuration for static HTML/JS/CSS delivery
export default defineConfig(() => {
  return {
    plugins: [tailwindcss()],
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      host: '0.0.0.0',
      port: 3000
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
    }
  };
});
