import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` gera uma pasta dist/ para qualquer hospedagem estática.
// `npm run build:single` gera um único index.html autocontido (útil para abrir offline).
export default defineConfig(({ mode }) => ({
  base: './',
  assetsInclude: ['**/*.glb'],
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: {
    outDir: mode === 'single' ? 'dist-single' : 'dist',
  assetsInlineLimit: mode === 'single' ? 100_000_000 : 4096,
    chunkSizeWarningLimit: 2000,
  },
}));
