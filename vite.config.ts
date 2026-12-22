import { fileURLToPath } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: { port: 4040 },
  build: { cssTarget: ['chrome120', 'edge120', 'firefox121', 'safari16.4'] },
  test: { include: ['src/**/*.test.ts'] },
});
