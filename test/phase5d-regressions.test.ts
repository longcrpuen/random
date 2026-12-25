import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import * as fs from 'fs';
import * as path from 'path';

setupMockDOM();

// Mock 2D canvas context for testing
const createMockCtx = () => ({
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
});

const sharedMockCtx = createMockCtx();
(MockElement.prototype as any).getContext = vi.fn((type: string) => {
  if (type === '2d') return sharedMockCtx;
  return null;
});

import {
  BottomUpSeasonalSurgeFX,
  triggerBottomUpSeasonalSurge,
  calculateSurgeAlpha,
  getSeasonThumbTargetScreenCenter,
} from '../src/world/scene/seasonal-surge';
import { SEASON_THEMES, SeasonThemeId } from '../src/world/style/season-themes';
import { SettingsModal } from '../src/ui/settings-modal';

describe('PHASE 5.D Master Regression Suite (Tasks 5D-01 -> 5D-06)', () => {
  let host: HTMLElement;

  beforeEach(() => {
    host = document.createElement('div');
    host.id = 'test-host';
    document.body.appendChild(host);
  });

  afterEach(() => {
    if (host && host.parentNode) {
      host.parentNode.removeChild(host);
    }
    vi.restoreAllMocks();
  });

  // ==========================================================================
  // 1. Task 5D-01: BottomUpSeasonalSurgeFX Multi-trigger & 3-Phase Opacity Curve
  // ==========================================================================
  describe('1. Task 5D-01: BottomUpSeasonalSurgeFX State Reset & Opacity Curve', () => {
    it('calculateSurgeAlpha tuân thủ chính xác đường cong độ mờ 3 pha mượt mà', () => {
      // Pha 1: Fade-in mượt (0.00 -> 0.12)
      expect(calculateSurgeAlpha(0)).toBe(0);
      expect(calculateSurgeAlpha(0.06)).toBeCloseTo(0.5, 2);
      expect(calculateSurgeAlpha(0.12)).toBe(1.0);

      // Pha 2: Đậm toàn phần (0.12 -> 0.55)
      expect(calculateSurgeAlpha(0.25)).toBe(1.0);
      expect(calculateSurgeAlpha(0.35)).toBe(1.0);
      expect(calculateSurgeAlpha(0.55)).toBe(1.0);

      // Pha 3: Fade-out tan biến êm ái (0.55 -> 1.00)
      const alphaAt80 = calculateSurgeAlpha(0.8);
      expect(alphaAt80).toBeGreaterThan(0.1);
      expect(alphaAt80).toBeLessThan(0.4);
      expect(calculateSurgeAlpha(1.0)).toBe(0);

      // Clamping an toàn
      expect(calculateSurgeAlpha(-0.5)).toBe(0);
      expect(calculateSurgeAlpha(1.5)).toBe(0);
    });

    it('trigger() liên tiếp nhiều lần (xuân, hạ, thu, đông, xuân) đều reset và kích hoạt lại 100%', () => {
      const surge = BottomUpSeasonalSurgeFX.getInstance();
      const seasonSequence: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter', 'spring'];

      seasonSequence.forEach((season) => {
        triggerBottomUpSeasonalSurge(season);
        expect(surge.isActive()).toBe(true);
        expect(surge.progress).toBe(0);
        expect(surge.elapsed).toBe(0);
        expect(surge.currentSeason).toBe(season);

        // Đảm bảo 36 hạt trong pool đều được reseed và active
        const pool = (surge as any).particlePool;
        expect(pool).toBeDefined();
        expect(pool.length).toBe(36);
        const allActive = pool.every((p: any) => p.active === true);
        expect(allActive).toBe(true);

        // Mô phỏng chạy nửa chừng rồi hoàn tất
        surge.update(0.6);
        expect(surge.isActive()).toBe(true);
        surge.finishSurge();
        expect(surge.isActive()).toBe(false);
        expect((surge as any).rafId).toBeNull();
      });
    });
  });

  // ==========================================================================
  // 2. Task 5D-02: Accurate Screen Coordinates for Thumb Shockwave & Burst
  // ==========================================================================
  describe('2. Task 5D-02: Accurate Screen Coordinates & Fullscreen Overlay Shockwave', () => {
    it('getSeasonThumbTargetScreenCenter tính tọa độ x tăng dần đều và căn giữa trục y', () => {
      const mockTrack = {
        getBoundingClientRect: () => ({
          left: 100,
          top: 250,
          width: 400,
          height: 48,
          right: 500,
          bottom: 298,
        }),
      } as unknown as HTMLElement;

      const p0 = getSeasonThumbTargetScreenCenter(mockTrack, 0); // Xuân
      const p1 = getSeasonThumbTargetScreenCenter(mockTrack, 1); // Hạ
      const p2 = getSeasonThumbTargetScreenCenter(mockTrack, 2); // Thu
      const p3 = getSeasonThumbTargetScreenCenter(mockTrack, 3); // Đông

      // Tâm y luôn căn chính giữa slider track
      expect(p0.y).toBe(250 + 48 / 2);
      expect(p1.y).toBe(250 + 48 / 2);
      expect(p2.y).toBe(250 + 48 / 2);
      expect(p3.y).toBe(250 + 48 / 2);

      // Tọa độ x tăng đơn điệu nghiêm ngặt từ trái qua phải
      expect(p0.x).toBeLessThan(p1.x);
      expect(p1.x).toBeLessThan(p2.x);
      expect(p2.x).toBeLessThan(p3.x);

      // 4-quarter centered formula: rect.left + rect.width * (idx + 0.5) / 4
      // p0: 100 + 400 * 0.125 = 150
      // p3: 100 + 400 * 0.875 = 450
      expect(p0.x).toBe(150);
      expect(p3.x).toBe(450);
    });

    it('spawnThumbBurstAndRings kích hoạt chính xác 3 vòng sóng tròn và 24 hạt nở bung từ tâm', () => {
      const surge = BottomUpSeasonalSurgeFX.getInstance();
      const originX = 350;
      const originY = 280;

      (surge as any).spawnThumbBurstAndRings('summer', originX, originY);

      // Kiểm tra 3 vòng sóng shockwave
      expect(surge.thumbRings.length).toBe(3);
      surge.thumbRings.forEach((r, idx) => {
        expect(r.active).toBe(true);
        expect(r.x).toBe(originX);
        expect(r.y).toBe(originY);
        expect(r.maxR).toBe([165, 220, 275][idx]);
      });

      // Kiểm tra 24 hạt burst bung 360 độ
      expect(surge.thumbBurstParticles.length).toBe(24);
      surge.thumbBurstParticles.forEach((p) => {
        expect(p.active).toBe(true);
        expect(p.x).toBe(originX);
        expect(p.y).toBe(originY);
        expect(p.alpha).toBe(1);
      });
    });
  });

  // ==========================================================================
  // 3. Task 5D-03: Concentric Dropdowns in SettingsModal & No Radio Indicator
  // ==========================================================================
  describe('3. Task 5D-03: Concentric Geometry & Modern Option Rows in SettingsModal', () => {
    it('4 Dropdown menu trong SettingsModal không chứa bất kỳ nút tròn radio nào (.radio-indicator)', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const dropdownMenus = [
        host.querySelector('#group-mode-selection'),
        host.querySelector('#group-actor-scale'),
        host.querySelector('#group-drama-level'),
        host.querySelector('#group-quality-selection'),
      ];

      dropdownMenus.forEach((menu) => {
        expect(menu).not.toBeNull();
        // XÓA SẠCH 100% .radio-indicator bên trong 4 dropdown menu
        const radioDots = menu!.querySelectorAll('.radio-indicator');
        expect(radioDots.length).toBe(0);

        // Mỗi option phải có cấu trúc hàng hiện đại (icon badge, title, checkmark)
        const options = menu!.querySelectorAll('.radio-card');
        expect(options.length).toBeGreaterThan(0);

        options.forEach((opt) => {
          const iconBadge = opt.querySelector('.dropdown-option-icon-badge');
          expect(iconBadge).not.toBeNull();

          const check = opt.querySelector('.dropdown-option-check');
          expect(check).not.toBeNull();

          if (opt.classList.contains('active')) {
            expect(check!.textContent?.trim()).toBe('✓');
          }
        });
      });

      modal.close();
    });

    it('Click chọn option trong dropdown cập nhật tức thời dấu tích ✓ và icon badge trên trigger', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      // Test trên dropdown Cỡ nhân vật (Actor Scale)
      const scaleMenu = host.querySelector('#group-actor-scale');
      expect(scaleMenu).not.toBeNull();

      const optionRatLon = scaleMenu!.querySelector('[data-actor-scale="rat_lon"]') as HTMLElement | null;
      expect(optionRatLon).not.toBeNull();

      optionRatLon!.click();

      // Option 'rat_lon' trở thành active và có dấu tích ✓
      expect(optionRatLon!.classList.contains('active')).toBe(true);
      expect(optionRatLon!.querySelector('.dropdown-option-check')?.textContent?.trim()).toBe('✓');

      // Trigger hiển thị đúng icon 🏃 và title
      const displayIcon = host.querySelector('#display-scale-icon');
      expect(displayIcon?.textContent?.trim()).toBe('🏃');

      modal.close();
    });

    it('File src/ui/index.css áp dụng chuẩn Concentric Geometry (card 18px, trigger 14px, menu 14px, scrollbar 6px)', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      expect(cssContent).toContain('.settings-dropdown-group');
      expect(cssContent).toContain('border-radius: 18px;');
      expect(cssContent).toContain('.settings-dropdown-trigger');
      expect(cssContent).toContain('border-radius: 14px;');
      expect(cssContent).toContain('height: 54px;');
      expect(cssContent).toContain('.trigger-icon-badge');
      expect(cssContent).toContain('.settings-dropdown-menu');
      expect(cssContent).toContain('.dropdown-option-icon-badge');
      expect(cssContent).toContain('.dropdown-option-check');
      expect(cssContent).toContain('width: 6px;'); // Slim custom scrollbar
    });
  });

  // ==========================================================================
  // 4. Task 5D-04: Theme-Driven Harmonious Pastel BGM Pill Buttons
  // ==========================================================================
  describe('4. Task 5D-04: Harmonious Pastel BGM Track Pill Buttons', () => {
    it('Nút chọn bài BGM active không còn style inline gán cứng màu hồng tím #F72585', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const bgmTracks = host.querySelectorAll('#group-bgm-tracks .btn-track-pill');
      expect(bgmTracks.length).toBeGreaterThan(0);

      bgmTracks.forEach((btn) => {
        const styleAttr = btn.getAttribute('style') || '';
        expect(styleAttr).not.toContain('#F72585');
        expect(styleAttr).not.toContain('#FF1493');
      });

      // Click sang bài khác kiểm tra không gán lại inline #F72585
      const secondBtn = bgmTracks[1] as HTMLElement | undefined;
      if (secondBtn) {
        secondBtn.click();
        expect(secondBtn.classList.contains('active')).toBe(true);
        const styleAttr = secondBtn.getAttribute('style') || '';
        expect(styleAttr).not.toContain('#F72585');
      }

      modal.close();
    });

    it('Cả 4 mùa trong season-themes.ts đều có token pastel theme-bgm-active-bg và theme-bgm-active-text', () => {
      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];

      seasons.forEach((seasonId) => {
        const theme = SEASON_THEMES[seasonId];
        expect(theme).toBeDefined();
        expect(theme.cssVars['--theme-bgm-active-bg']).toBeDefined();
        expect(theme.cssVars['--theme-bgm-active-text']).toBeDefined();
      });

      // Kiểm tra chính xác màu pastel theo spec:
      expect(SEASON_THEMES.spring.cssVars['--theme-bgm-active-bg']).toBe('#FFD6E5');
      expect(SEASON_THEMES.spring.cssVars['--theme-bgm-active-text']).toBe('#6A1A3A');

      expect(SEASON_THEMES.summer.cssVars['--theme-bgm-active-bg']).toBe('#FFE5A3');
      expect(SEASON_THEMES.summer.cssVars['--theme-bgm-active-text']).toBe('#4E3800');

      expect(SEASON_THEMES.autumn.cssVars['--theme-bgm-active-bg']).toBe('#FFD1A9');
      expect(SEASON_THEMES.autumn.cssVars['--theme-bgm-active-text']).toBe('#5C2605');

      expect(SEASON_THEMES.winter.cssVars['--theme-bgm-active-bg']).toBe('#CBE6FF');
      expect(SEASON_THEMES.winter.cssVars['--theme-bgm-active-text']).toBe('#0D3768');
    });

    it('File src/ui/index.css định nghĩa .btn-track-pill.active với biến theme 4 mùa', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      expect(cssContent).toContain('.btn-track-pill');
      expect(cssContent).toContain('.btn-track-pill.active');
      expect(cssContent).toContain('var(--theme-bgm-active-bg');
      expect(cssContent).toContain('var(--theme-bgm-active-text');
    });
  });
});
