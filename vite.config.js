import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const repository = process.env.GITHUB_REPOSITORY?.split('/')[1];
const base = repository ? `/${repository}/` : '/';

export default defineConfig({
  base,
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
