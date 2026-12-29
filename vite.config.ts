import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// O site é publicado em https://trevizanrafael.github.io/MMA/
export default defineConfig({
  base: '/MMA/',
  plugins: [react()],
  test: { include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'] },
});
