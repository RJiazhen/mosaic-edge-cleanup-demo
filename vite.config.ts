import { defineConfig } from 'vite'

/**
 * Vite config for the static mosaic demo.
 * Output lands in `dist/`, which Wrangler serves as Workers static assets.
 */
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
})
