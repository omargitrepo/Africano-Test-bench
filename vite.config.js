import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/Team-Africano/',
  esbuild: { jsx: 'automatic' },
  build: {
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        account: resolve(process.cwd(), 'spendwise-account.html'),
      },
    },
  },
});
