import { fileURLToPath } from 'node:url';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [tanstackRouter({ target: 'react', autoCodeSplitting: true, semicolons: true }), react({ compiler: true })],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
