import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';

let commitHash = 'dev';
try {
  commitHash = execSync('git rev-parse --short HEAD').toString().trim();
} catch (e) {
  // fallback if git command fails
}

const buildTime = new Date().toLocaleString('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour12: false,
});

export default defineConfig({
  define: {
    __BUILD_TIME__: JSON.stringify(buildTime),
    __BUILD_COMMIT__: JSON.stringify(commitHash),
  },
  resolve: {
    preserveSymlinks: true,
  },
  server: {
    port: 5173,
    open: false,
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('node_modules/pixi.js') || id.includes('node_modules/@pixi')) {
            return 'vendor-pixi';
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
