import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://belaboros.github.io',
  base: '/Portfoliowebsite',
  // Tests build several sites next to each other, each with its own folders.
  outDir: process.env.OUT_DIR ?? './dist',
  cacheDir: process.env.CACHE_DIR ?? './node_modules/.astro',
});
