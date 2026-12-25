import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { COW_DIALOGUES, getRandomCowDialogue, getCowDialogue } from '../src/custom/cow-dialogue';
import * as rootCowDialogue from '../custom/cow-dialogue';
import { DEFAULT_BGM_TRACKS, getBgmTracks, getBgmTrackById } from '../src/custom/background-music';
import * as rootBgm from '../custom/background-music';
import * as rootCustomIndex from '../custom/index';
import * as srcCustomIndex from '../src/custom/index';
import { pickRandomPersons, pickWithGenderConditionSafe } from '../src/core/rng';
import { runSafeAnimationPhase } from '../src/core/choreo';
import type { Person } from '../src/core/types';

describe('Phase 4.U Master: Final Pre-Deployment Audit', () => {
  // =========================================================================
  // 1. Đồng bộ 100% dữ liệu Single Source of Truth giữa custom/ và src/custom/
  // =========================================================================
  describe('4U-01: Single Source of Truth for custom/ and src/custom/', () => {
    it('custom/cow-dialogue và src/custom/cow-dialogue xuất cùng dữ liệu câu thoại con bò', () => {
      expect(rootCowDialogue.COW_DIALOGUES).toBe(COW_DIALOGUES);
      expect(rootCowDialogue.getRandomCowDialogue).toBe(getRandomCowDialogue);
      expect(rootCowDialogue.getCowDialogue).toBe(getCowDialogue);
      expect(COW_DIALOGUES.length).toBeGreaterThanOrEqual(10);

      // Kiểm tra có đầy đủ các câu thoại Đất Cảng Hải Phòng
      expect(COW_DIALOGUES.some((t) => t.includes('Hải Phòng'))).toBe(true);
      expect(COW_DIALOGUES.some((t) => t.includes('Đất Cảng'))).toBe(true);
    });

    it('custom/background-music và src/custom/background-music xuất cùng danh sách BGM', () => {
      expect(rootBgm.DEFAULT_BGM_TRACKS).toBe(DEFAULT_BGM_TRACKS);
      expect(rootBgm.getBgmTracks).toBe(getBgmTracks);
      expect(rootBgm.getBgmTrackById).toBe(getBgmTrackById);

      // File edcptk.m4a phải nằm trong danh sách mặc định
      const edcptkTrack = DEFAULT_BGM_TRACKS.find((t) => t.url?.includes('edcptk.m4a'));
      expect(edcptkTrack).toBeDefined();
      expect(edcptkTrack?.id).toBe('edcptk');
    });

    it('custom/index và src/custom/index đồng nhất 100%', () => {
      expect(rootCustomIndex.COW_DIALOGUES).toBe(srcCustomIndex.COW_DIALOGUES);
      expect(rootCustomIndex.DEFAULT_BGM_TRACKS).toBe(srcCustomIndex.DEFAULT_BGM_TRACKS);
    });
  });

  // =========================================================================
  // 2. Chống treo vòng lặp rAF khi ẩn tab & kẹp biên delta (4U-02)
  // =========================================================================
  describe('4U-02: Safe Animation Phase Loop & Delta Clamping', () => {
    it('runSafeAnimationPhase hoàn thành mượt và gọi callback đúng thời lượng', async () => {
      let lastElapsed = 0;
      await runSafeAnimationPhase(50, (elapsedMs) => {
        lastElapsed = elapsedMs;
      });
      expect(lastElapsed).toBeGreaterThanOrEqual(40);
    });

    it('runSafeAnimationPhase tôn trọng AbortSignal và thoát sớm', async () => {
      const controller = new AbortController();
      let ticks = 0;
      const promise = runSafeAnimationPhase(
        1000,
        () => {
          ticks++;
        },
        controller.signal
      );

      // Hủy sau 10ms
      setTimeout(() => controller.abort(), 10);
      await promise;
      expect(ticks).toBeLessThan(10);
    });

    it('Công thức kẹp delta giới hạn trong khoảng [0.01, 2.5] an toàn tuyệt đối', () => {
      const clampDelta = (delta: number) =>
        Number.isFinite(delta) ? Math.min(Math.max(0.01, delta), 2.5) : 1.0;

      // Bình thường
      expect(clampDelta(1.0)).toBe(1.0);
      expect(clampDelta(0.5)).toBe(0.5);

      // Đột biến khi unthrottle tab (ví dụ Alt+Tab 10 giây -> delta = 600)
      expect(clampDelta(600)).toBe(2.5);
      expect(clampDelta(50)).toBe(2.5);

      // Delta âm hoặc quá bé
      expect(clampDelta(-5)).toBe(0.01);
      expect(clampDelta(0.0001)).toBe(0.01);

      // Giá trị không hợp lệ (NaN, Infinity)
      expect(clampDelta(NaN)).toBe(1.0);
      expect(clampDelta(Infinity)).toBe(1.0);
    });
  });

  // =========================================================================
  // 3. Khóa an toàn thuật toán bốc giới tính không dùng while loop (4U-03)
  // =========================================================================
  describe('4U-03: Deterministic Gender Picking Safe Algorithm', () => {
    const maleOnlyPool: Person[] = [
      { id: 'm1', name: 'Nam 1', gender: 'nam', weight: 1, alive: true },
      { id: 'm2', name: 'Nam 2', gender: 'nam', weight: 1, alive: true },
      { id: 'm3', name: 'Nam 3', gender: 'nam', weight: 1, alive: true },
    ];

    const femaleOnlyPool: Person[] = [
      { id: 'f1', name: 'Nữ 1', gender: 'nu', weight: 1, alive: true },
      { id: 'f2', name: 'Nữ 2', gender: 'nu', weight: 1, alive: true },
    ];

    it('Xử lý cực hạn: bốc "only_female" khi chỉ có Nam (0 Nữ) -> fallback mượt trong < 5ms', () => {
      const start = performance.now();
      const picked = pickRandomPersons(maleOnlyPool, 2, { conditionMode: 'only_female' });
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(5);
      expect(picked).toHaveLength(2);
      expect(picked.every((p) => p.gender === 'nam')).toBe(true);
    });

    it('Xử lý cực hạn: bốc "pair_mf" khi chỉ có Nữ (0 Nam) -> fallback mượt trong < 5ms', () => {
      const start = performance.now();
      const picked = pickRandomPersons(femaleOnlyPool, 2, { conditionMode: 'pair_mf' });
      const elapsed = performance.now() - start;

      expect(elapsed).toBeLessThan(5);
      expect(picked).toHaveLength(2);
      expect(picked.every((p) => p.gender === 'nu')).toBe(true);
    });

    it('Xử lý cực hạn: bốc "custom_quota" (2 Nam + 2 Nữ) khi chỉ có 1 Nam và 1 Nữ', () => {
      const miniPool: Person[] = [
        { id: 'm1', name: 'Nam 1', gender: 'nam', weight: 1, alive: true },
        { id: 'f1', name: 'Nữ 1', gender: 'nu', weight: 1, alive: true },
      ];
      const picked = pickRandomPersons(miniPool, 4, {
        conditionMode: 'custom_quota',
        customMinMale: 2,
        customMinFemale: 2,
      });

      expect(picked).toHaveLength(2);
      expect(picked.map((p) => p.id).sort()).toEqual(['f1', 'm1']);
    });

    it('Xử lý cực hạn: pickCount vượt quá số người sống -> trả về đúng số người sống', () => {
      const picked = pickRandomPersons(femaleOnlyPool, 100);
      expect(picked).toHaveLength(femaleOnlyPool.length);
    });

    it('Xử lý cực hạn: danh sách 0 người sống hoặc toàn weight 0 -> trả về mảng rỗng []', () => {
      const deadPool: Person[] = [
        { id: 'd1', name: 'Chết 1', gender: 'nam', weight: 1, alive: false },
        { id: 'z1', name: 'Zero 1', gender: 'nu', weight: 0, alive: true },
      ];
      expect(pickRandomPersons(deadPool, 2)).toHaveLength(0);
      expect(pickRandomPersons([], 5)).toHaveLength(0);
    });

    it('pickWithGenderConditionSafe export trực tiếp và chạy an toàn không bao giờ treo loop', () => {
      const dummyPicker = (pool: Person[], k: number) => pool.slice(0, k);
      const res = pickWithGenderConditionSafe(
        maleOnlyPool,
        2,
        'only_female',
        1,
        1,
        dummyPicker
      );
      expect(res).toHaveLength(2);
      expect(res.every((p) => p.gender === 'nam')).toBe(true);
    });
  });

  // =========================================================================
  // 4. Kiểm toán Service Worker public/sw.js (4U-04)
  // =========================================================================
  describe('4U-04: Service Worker Cache & Audio Stream Bypass', () => {
    const swPath = path.resolve(__dirname, '../public/sw.js');
    const swContent = fs.readFileSync(swPath, 'utf-8');

    it('public/sw.js tồn tại và chứa định danh cache prod mới nhất', () => {
      expect(fs.existsSync(swPath)).toBe(true);
      expect(swContent).toContain('ai-bi-hut-__SW_BUILD_TOKEN__');
    });

    it('public/sw.js kích hoạt tức thì với skipWaiting và clients.claim', () => {
      expect(swContent).toContain('self.skipWaiting()');
      expect(swContent).toContain('self.clients.claim()');
    });

    it('public/sw.js bỏ qua Range headers và audio stream (.m4a, .mp3, .wav, .ogg)', () => {
      expect(swContent).toContain("req.headers.has('range')");
      expect(swContent).toContain('m4a');
      expect(swContent).toContain('mp3');
    });

    it('public/sw.js áp dụng Network-First cho HTML/navigate', () => {
      expect(swContent).toContain("req.mode === 'navigate'");
      expect(swContent).toContain("url.pathname === '/'");
      expect(swContent).toContain("url.pathname.endsWith('.html')");
    });
  });

  // =========================================================================
  // 5. Kiểm toán cấu hình Netlify netlify.toml & Vite build chunking (4U-05)
  // =========================================================================
  describe('4U-05: Netlify Deployment Configuration & Chunk Splitting', () => {
    const netlifyPath = path.resolve(__dirname, '../netlify.toml');
    const viteConfigPath = path.resolve(__dirname, '../vite.config.ts');

    it('netlify.toml tồn tại và cấu hình đúng build command và publish directory', () => {
      expect(fs.existsSync(netlifyPath)).toBe(true);
      const content = fs.readFileSync(netlifyPath, 'utf-8');
      expect(content).toContain('command = "npm run build"');
      expect(content).toContain('publish = "dist"');
    });

    it('netlify.toml chứa SPA redirect rule cho mọi đường dẫn', () => {
      const content = fs.readFileSync(netlifyPath, 'utf-8');
      expect(content).toContain('from = "/*"');
      expect(content).toContain('to = "/index.html"');
      expect(content).toContain('status = 200');
    });

    it('netlify.toml chứa cache control no-cache cho index.html và sw.js', () => {
      const content = fs.readFileSync(netlifyPath, 'utf-8');
      expect(content).toContain('for = "/index.html"');
      expect(content).toContain('for = "/sw.js"');
      expect(content).toContain('no-cache, no-store, must-revalidate');
    });

    it('netlify.toml chứa MIME type audio/mp4 cho file .m4a', () => {
      const content = fs.readFileSync(netlifyPath, 'utf-8');
      expect(content).toContain('for = "/audio/bgm/*.m4a"');
      expect(content).toContain('Content-Type = "audio/mp4"');
    });

    it('vite.config.ts tách chunk vendor-pixi và đặt chunkSizeWarningLimit >= 1500', () => {
      const content = fs.readFileSync(viteConfigPath, 'utf-8');
      expect(content).toContain('vendor-pixi');
      expect(content).toContain('chunkSizeWarningLimit: 1500');
    });
  });
});
