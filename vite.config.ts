import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'es2020',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'kana-strokes': ['./src/data/kanaStrokes.ts'],
          'kanji-strokes': ['./src/data/kanjiStrokes.ts'],
          'curriculum-data': ['./src/data/curriculumData.ts'],
        },
      },
    },
  },
});
