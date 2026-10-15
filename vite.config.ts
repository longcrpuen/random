import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    preserveSymlinks: true,
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'esnext',
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/pixi.js') || id.includes('node_modules/@pixi')) {
            return 'pixi-core';
          }
          if (id.includes('src/modes/tsunami')) {
            return 'mode-tsunami';
          }
          if (id.includes('src/modes/ufo')) {
            return 'mode-ufo';
          }
          if (id.includes('src/modes/pelican')) {
            return 'mode-pelican';
          }
          if (id.includes('src/modes/claw')) {
            return 'mode-claw';
          }
          if (id.includes('src/modes/aura-dog')) {
            return 'mode-aura-dog';
          }
        },
      },
    },
  },
});
