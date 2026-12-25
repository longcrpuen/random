import { defineConfig, type Plugin } from 'vite';
import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let commitHash = 'dev';
try {
  commitHash = execSync('git rev-parse --short HEAD').toString().trim();
} catch {
  // fallback if git command fails
}

export function stampSwCacheToken(tokenOverride?: string): Plugin {
  return {
    name: 'stamp-sw-cache-token',
    closeBundle() {
      const swPath = fileURLToPath(new URL('./dist/sw.js', import.meta.url));
      if (!existsSync(swPath)) return;
      const content = readFileSync(swPath, 'utf-8');
      if (content.includes('__SW_BUILD_TOKEN__')) {
        const token = tokenOverride ?? `${commitHash}-${Date.now()}`;
        writeFileSync(swPath, content.replace(/__SW_BUILD_TOKEN__/g, token), 'utf-8');
      }
    },
  };
}

const buildTime = new Date().toLocaleString('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  hour12: false,
});

export default defineConfig({
  plugins: [stampSwCacheToken()],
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
          const normalized = id.replace(/\\/g, '/');
          if (normalized.includes('node_modules/pixi.js') || normalized.includes('node_modules/@pixi')) {
            return 'vendor-pixi';
          }
          if (
            normalized.includes('/src/core/') ||
            normalized.includes('/src/audio/') ||
            normalized.includes('/src/custom/') ||
            normalized.includes('/src/modes/registry') ||
            normalized.includes('/src/ui/surprise-roulette') ||
            normalized.includes('/src/ui/dom-utils')
          ) {
            return 'app-core';
          }
          if (normalized.includes('/src/world/') || normalized.includes('/src/rendering/')) {
            return 'app-world';
          }
          if (normalized.includes('/src/modes/tsunami/')) {
            return 'mode-tsunami';
          }
          if (normalized.includes('/src/modes/ufo/')) {
            return 'mode-ufo';
          }
          if (normalized.includes('/src/modes/pelican/')) {
            return 'mode-pelican';
          }
          if (normalized.includes('/src/modes/claw/')) {
            return 'mode-claw';
          }
          if (normalized.includes('/src/modes/aura-dog/')) {
            return 'mode-aura-dog';
          }
        },
      },
    },
  },
});
