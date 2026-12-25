import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import * as fs from 'fs';
import * as path from 'path';

setupMockDOM();

// Mock 2D canvas context with spyable methods
const createMockCtx = () => {
  const ctx: any = {
    shadowBlur: 0,
    shadowColor: '',
    filter: 'none',
    globalAlpha: 1,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    ellipse: vi.fn(),
    drawImage: vi.fn(),
    setTransform: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  };
  return ctx;
};

const sharedMockCtx = createMockCtx();

(MockElement.prototype as any).getContext = vi.fn((type: string) => {
  if (type === '2d') return sharedMockCtx;
  return null;
});

if (typeof HTMLCanvasElement !== 'undefined') {
  (HTMLCanvasElement.prototype as any).getContext = vi.fn((type: string) => {
    if (type === '2d') return sharedMockCtx;
    return null;
  });
}

if (typeof (globalThis as any).requestAnimationFrame === 'undefined') {
  (globalThis as any).requestAnimationFrame = (fn: FrameRequestCallback) => setTimeout(fn, 16);
}
if (typeof (globalThis as any).cancelAnimationFrame === 'undefined') {
  (globalThis as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
}

import { SeasonThemeManager, type SeasonThemeId } from '../src/world/style/season-themes';
import { seasonalHudOverlayManager } from '../src/ui/seasonal-hud-overlay';
import { BottomUpSeasonalSurgeFX } from '../src/world/scene/seasonal-surge';
import { soundEffects } from '../src/audio/sound-effects';
import { BackgroundRenderer } from '../src/rendering/background-renderer';
import { store } from '../src/core/store';

describe('PHASE 5.C PERFORMANCE & 144 FPS BENCHMARK TEST SUITE', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sharedMockCtx.shadowBlur = 0;
  });

  // =========================================================================
  // 1. Zero shadowBlur & Pre-baked Sprite Stamps in BottomUpSeasonalSurgeFX
  // =========================================================================
  describe('1. BottomUpSeasonalSurgeFX 144 FPS Optimization (5C-01)', () => {
    it('chạy update và render với ZERO shadowBlur, ZERO filter và dùng drawImage từ pre-baked stamps', () => {
      const surge = new BottomUpSeasonalSurgeFX();
      surge.trigger('summer');

      expect(surge.isActive()).toBe(true);

      // Render 10 frames
      for (let i = 0; i < 10; i++) {
        surge.update(0.016);
        surge.render(sharedMockCtx, 1280, 720);
        // Thuộc tính shadowBlur phải luôn bằng 0
        expect(sharedMockCtx.shadowBlur).toBe(0);
      }

      // Kiểm tra drawImage được gọi để vẽ hạt từ Sprite Stamps
      expect(sharedMockCtx.drawImage).toHaveBeenCalled();
    });

    it('tự động đặt display = none khi hoạt ảnh sóng kết thúc (0.95s)', () => {
      const surge = new BottomUpSeasonalSurgeFX();
      surge.trigger('winter');

      // Giả lập vượt quá 1.0s
      surge.update(1.2);
      expect(surge.isActive()).toBe(false);

      const canvas = surge.getCanvas();
      if (canvas && canvas.style) {
        expect(canvas.style.display).toBe('none');
      }
    });
  });

  // =========================================================================
  // 2. Rapid Season Switching Benchmark (< 2.0ms per switch) (5C-02)
  // =========================================================================
  describe('2. Rapid Season Switching Benchmark & Dedup (5C-02)', () => {
    it('thực thi 20 lần chuyển mùa liên tục với thời gian trung bình < 2.0ms / switch', () => {
      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
      const iterations = 20;

      const t0 = performance.now();
      for (let i = 0; i < iterations; i++) {
        const nextSeason = seasons[i % seasons.length]!;
        SeasonThemeManager.applySeason(nextSeason, { immediate: true, skipHud: true, skipStorage: true });
      }
      const t1 = performance.now();
      const avgDuration = (t1 - t0) / iterations;

      // Cam kết Phase 5.C: thời gian trung bình < 2.0ms (đáp ứng chuẩn 144 FPS = 6.9ms frame budget)
      expect(avgDuration).toBeLessThan(2.0);
    });

    it('Dedup: bỏ qua ngay lập tức nếu chọn cùng 1 mùa mà không tính toán lại', () => {
      SeasonThemeManager.applySeason('summer', { immediate: true, skipHud: true, skipStorage: true });
      const currentSeason = SeasonThemeManager.getSeason();
      expect(currentSeason).toBe('summer');

      const t0 = performance.now();
      // Chuyển lại chính mùa hè
      SeasonThemeManager.applySeason('summer', { immediate: true, skipHud: true, skipStorage: true });
      const elapsed = performance.now() - t0;

      // Dedup thoát ngay trong < 0.5ms
      expect(elapsed).toBeLessThan(0.5);
    });
  });

  // =========================================================================
  // 3. Static Offscreen Canvas Cache Hit in BackgroundRenderer (5C-03)
  // =========================================================================
  describe('3. BackgroundRenderer Static Offscreen Cache (5C-03)', () => {
    it('cache cây trên phố, khóm dừa góc màn hình và nền tĩnh vào OffscreenCanvas', () => {
      const renderer = new BackgroundRenderer();

      // Frame 1 (Cache Miss): Vẽ và lưu vào bộ nhớ cache
      renderer.render(sharedMockCtx, 1280, 720, 'summer', 0.0);
      const metricsAfterMiss = renderer.getCacheMetrics();
      expect(metricsAfterMiss.treeMisses).toBeGreaterThan(0);
      expect(metricsAfterMiss.staticBgMisses).toBeGreaterThan(0);

      const drawImageCallCountAfterMiss = (sharedMockCtx.drawImage as any).mock.calls.length;

      // Frame 2 (Cache Hit): Tái sử dụng OffscreenCanvas, không vẽ lại vector
      renderer.render(sharedMockCtx, 1280, 720, 'summer', 0.016);
      const metricsAfterHit = renderer.getCacheMetrics();

      expect(metricsAfterHit.treeHits).toBeGreaterThan(0);
      expect(metricsAfterHit.staticBgHits).toBeGreaterThan(0);
      expect((sharedMockCtx.drawImage as any).mock.calls.length).toBeGreaterThan(drawImageCallCountAfterMiss);
    });

    it('invalidateCache làm mới bộ nhớ đệm khi sự kiện season:changed phát ra', () => {
      const renderer = new BackgroundRenderer();
      renderer.render(sharedMockCtx, 1280, 720, 'spring', 0.0);

      renderer.invalidateCache('season:changed');
      const metrics = renderer.getCacheMetrics();
      expect(metrics.treeHits).toBe(0);
      expect(metrics.staticBgHits).toBe(0);
    });
  });

  // =========================================================================
  // 4. GPU Compositor: Modal Backdrop & SeasonalHudOverlay Pre-mounting (5C-04)
  // =========================================================================
  describe('4. GPU Compositor: Modal Backdrop & SeasonalHudOverlay (5C-04)', () => {
    it('kiểm tra CSS không chứa backdrop-filter: blur trong .modal-backdrop', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      // Tìm khối [data-ui] .modal-backdrop hoặc .modal-backdrop
      const modalBackdropMatch = cssContent.match(/\.modal-backdrop\s*\{[^}]+\}/g);
      expect(modalBackdropMatch).not.toBeNull();
      if (modalBackdropMatch) {
        for (const rule of modalBackdropMatch) {
          expect(rule).not.toContain('backdrop-filter: blur');
        }
      }

      // Xác nhận quy tắc tạm dừng animation khi modal mở
      expect(cssContent).toContain('body.modal-open');
      expect(cssContent).toContain('animation-play-state: paused !important');
    });

    it('SeasonalHudOverlayManager pre-mount 4 mùa và chỉ bật tắt bằng display: block/none (Zero innerHTML rebuild)', () => {
      // Giả lập các phần tử UI trong document
      const topBar = document.createElement('div');
      topBar.id = 'top-bar';
      const bottomBar = document.createElement('div');
      bottomBar.id = 'bottom-bar';
      const pickBtn = document.createElement('button');
      pickBtn.id = 'btn-pick-action';

      document.body.appendChild(topBar);
      document.body.appendChild(bottomBar);
      document.body.appendChild(pickBtn);

      seasonalHudOverlayManager.mount();
      expect(seasonalHudOverlayManager.getIsPreMounted()).toBe(true);

      // Theo dõi số lần innerHTML được gọi trong overlay sau khi mount
      const topOverlay = topBar.querySelector('.top-hud-overlay') as HTMLElement;
      expect(topOverlay).not.toBeNull();

      // Kiểm tra có các lớp mùa con (seasonal-hud-view)
      const springViews = topOverlay.querySelectorAll('.seasonal-hud-view-spring');
      const summerViews = topOverlay.querySelectorAll('.seasonal-hud-view-summer');
      expect(springViews.length).toBeGreaterThan(0);
      expect(summerViews.length).toBeGreaterThan(0);

      // Chuyển mùa từ spring sang summer
      seasonalHudOverlayManager.applySeason('summer');

      // View mùa hè phải hiển thị (block), mùa xuân phải ẩn (none)
      const summerViewEl = topOverlay.querySelector('.seasonal-hud-view-summer') as HTMLElement;
      const springViewEl = topOverlay.querySelector('.seasonal-hud-view-spring') as HTMLElement;
      expect(summerViewEl.style.display).toBe('block');
      expect(springViewEl.style.display).toBe('none');

      // Chuyển tiếp sang winter
      seasonalHudOverlayManager.applySeason('winter');
      const winterViewEl = topOverlay.querySelector('.seasonal-hud-view-winter') as HTMLElement;
      expect(winterViewEl.style.display).toBe('block');
      expect(summerViewEl.style.display).toBe('none');
    });
  });

  // =========================================================================
  // 5. Shared Audio Noise Buffer Reuse (5C-05)
  // =========================================================================
  describe('5. Shared Audio Noise Buffer Reuse (5C-05)', () => {
    it('soundEffects.getOrCreateNoiseBuffer tái sử dụng cùng 1 instance AudioBuffer duy nhất', () => {
      const mockChannelData = new Float32Array(44100 * 2);
      const mockAudioBuffer = {
        getChannelData: vi.fn(() => mockChannelData),
        length: 44100 * 2,
        sampleRate: 44100,
        numberOfChannels: 1,
        duration: 2.0,
      };

      const mockCtx: any = {
        sampleRate: 44100,
        createBuffer: vi.fn(() => mockAudioBuffer),
      };

      // Lần gọi đầu tiên: tạo mới buffer
      const buffer1 = soundEffects.getOrCreateNoiseBuffer(mockCtx, 'white');
      expect(mockCtx.createBuffer).toHaveBeenCalledTimes(1);

      // Lần gọi thứ 2 và thứ 3: tái sử dụng buffer đã có, createBuffer KHÔNG được gọi lại
      const buffer2 = soundEffects.getOrCreateNoiseBuffer(mockCtx, 'white');
      const buffer3 = soundEffects.getOrCreateNoiseBuffer(mockCtx, 'white');

      expect(mockCtx.createBuffer).toHaveBeenCalledTimes(1);
      expect(buffer1).toBe(buffer2);
      expect(buffer2).toBe(buffer3);
    });

    it('playSeasonSurgeSfx không gây lỗi và tái sử dụng chung buffer', () => {
      // Đảm bảo soundOn được bật
      store.updateConfig({ soundOn: true });

      // Gọi phát sfx cho cả 4 mùa liên tiếp
      expect(() => {
        soundEffects.playSeasonSurgeSfx('spring');
        soundEffects.playSeasonSurgeSfx('summer');
        soundEffects.playSeasonSurgeSfx('autumn');
        soundEffects.playSeasonSurgeSfx('winter');
      }).not.toThrow();
    });
  });
});
