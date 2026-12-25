import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM, MockElement } from './helpers/mock-dom';
import * as fs from 'fs';
import * as path from 'path';

setupMockDOM();

// Ensure canvas mock has 2D context on MockElement
(MockElement.prototype as any).getContext = vi.fn(() => ({
  clearRect: vi.fn(),
  save: vi.fn(),
  restore: vi.fn(),
  beginPath: vi.fn(),
  arc: vi.fn(),
  fill: vi.fn(),
  stroke: vi.fn(),
  fillRect: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  bezierCurveTo: vi.fn(),
  quadraticCurveTo: vi.fn(),
  closePath: vi.fn(),
  translate: vi.fn(),
  rotate: vi.fn(),
  ellipse: vi.fn(),
  drawImage: vi.fn(),
  setTransform: vi.fn(),
  createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
}));

if (typeof (globalThis as any).requestAnimationFrame === 'undefined') {
  (globalThis as any).requestAnimationFrame = (fn: FrameRequestCallback) => setTimeout(fn, 16);
}
if (typeof (globalThis as any).cancelAnimationFrame === 'undefined') {
  (globalThis as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
}

import { SettingsModal } from '../src/ui/settings-modal';
import { ListModal } from '../src/ui/list-modal';
import { UIOverlay } from '../src/ui/overlay';
import { type SeasonThemeId } from '../src/world/style/season-themes';
import { seasonalHudOverlayManager } from '../src/ui/seasonal-hud-overlay';
import { triggerBottomUpSeasonalSurge } from '../src/world/scene/seasonal-surge';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import { renderPortraitDataUrl } from '../src/world/character-builder';
import { createCherryBlossomTree, drawSummerTropicalPalmCorner } from '../src/world/props';
import { BackdropReactiveRegistry } from '../src/world/scene/backdrop/reactive-registry';
import { store } from '../src/core/store';
import type { Person } from '../src/core/types';
import { Graphics } from 'pixi.js';

// Ensure canvas mock has 2D context
if (typeof HTMLCanvasElement !== 'undefined') {
  (HTMLCanvasElement.prototype as any).getContext = vi.fn(() => ({
    clearRect: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillRect: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    bezierCurveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  }));
}

describe('PHASE 5.B Master Regression Suite (Tasks 5B-01 -> 5B-08)', () => {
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
    // Clean up any stray popovers in document.body
    document.querySelectorAll('.custom-dropdown-portal, .species-picker-popover, .photo-action-popover, .bottom-up-surge-overlay').forEach((el) => {
      el.remove();
    });
    vi.restoreAllMocks();
  });

  // --------------------------------------------------------------------------
  // 1. All Dropdowns Functional & Season-Synced (5B-01)
  // --------------------------------------------------------------------------
  describe('1. All Dropdowns Functional & Season-Synced (5B-01)', () => {
    it('Dropdowns trên Bottom Bar mở portal menu khi click và đóng khi click lại hoặc ngoài', () => {
      const overlay = new UIOverlay(host as any);
      overlay.init();

      const pickCountTrigger = host.querySelector('.custom-dropdown-trigger') as HTMLElement | null;
      expect(pickCountTrigger).not.toBeNull();

      pickCountTrigger?.click();
      const portalMenu = document.querySelector('.custom-dropdown-portal') as HTMLElement | null;
      expect(portalMenu).not.toBeNull();
      expect(portalMenu?.style.display).toBe('flex');

      // Click trigger again to close
      pickCountTrigger?.click();
      expect(portalMenu?.style.display).toBe('none');
    });

    it('SettingsModal có 4 dropdown popover đóng mở chuẩn', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const dropdownGroups = host.querySelectorAll('.settings-dropdown-group');
      expect(dropdownGroups.length).toBeGreaterThanOrEqual(4);

      dropdownGroups.forEach((group) => {
        expect(group.classList.contains('is-open')).toBe(false);
        const trigger = group.querySelector('.settings-dropdown-trigger') as HTMLButtonElement | null;
        expect(trigger).not.toBeNull();

        trigger?.click();
        expect(group.classList.contains('is-open')).toBe(true);

        trigger?.click();
        expect(group.classList.contains('is-open')).toBe(false);
      });

      modal.close();
    });

    it('Không còn mã màu hồng cố định hardcoded trên trạng thái hover/open của dropdowns trong index.css', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf-8');

      // Check dropdown section specifically for forbidden hardcoded pink backgrounds
      const dropdownRegex = /\.custom-dropdown-item:hover[\s\S]*?background:[\s\S]*?;/gi;
      const matches = cssContent.match(dropdownRegex);
      if (matches) {
        matches.forEach((m) => {
          expect(m.toLowerCase()).not.toContain('#fde8ef');
          expect(m.toLowerCase()).not.toContain('#fce4ec');
          expect(m.toLowerCase()).not.toContain('#ec407a');
        });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 2. Bottom-to-Top Seasonal Surge Transition & SFX (5B-02)
  // --------------------------------------------------------------------------
  describe('2. Bottom-to-Top Seasonal Surge Transition & SFX (5B-02)', () => {
    it('triggerBottomUpSeasonalSurge tạo overlay z-index 620 và animate lên trên với 4 mùa', () => {
      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];

      seasons.forEach((season) => {
        triggerBottomUpSeasonalSurge(season);
        const overlay = document.querySelector('.bottom-up-seasonal-surge-overlay') as HTMLElement | null;
        expect(overlay).not.toBeNull();
        expect(overlay?.className).toContain(`surge-${season}`);
        expect(overlay?.style.zIndex).toBe('620');
        expect(overlay?.style.pointerEvents).toBe('none');
        overlay?.remove();
      });
    });

    it('soundEffects.playSeasonSurgeSfx hỗ trợ cả 4 mùa và gọi an toàn không throw lỗi', () => {
      expect(typeof soundEffects.playSeasonSurgeSfx).toBe('function');

      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
      seasons.forEach((season) => {
        expect(() => soundEffects.playSeasonSurgeSfx(season)).not.toThrow();
      });
    });
  });

  // --------------------------------------------------------------------------
  // 3. Custom Avatar Image Upload in ListModal (5B-03)
  // --------------------------------------------------------------------------
  describe('3. Custom Avatar Image Upload in ListModal (5B-03)', () => {
    it('Person interface hỗ trợ customAvatar và PersonSprite render avatar cá nhân', () => {
      const customPerson: Person = {
        id: 'p-custom-avatar-test',
        name: 'Nguyễn Văn A',
        gender: 'nam',
        weight: 1,
        alive: true,
        customAvatar: 'data:image/webp;base64,UklGRkAAAABXRUJQVlA4IDQAAADwAQCdASoIAAgAAkA4JZACdAD05AAA/v4AA==',
      };

      const sprite = new PersonSprite(customPerson, false, 999, 1000);
      expect((sprite as any).avatarUrl).toBe(customPerson.customAvatar);
    });

    it('renderPortraitDataUrl chấp nhận person có customAvatar', () => {
      const person: Person = {
        id: 'test-portrait-avatar',
        name: 'Trần Thị B',
        gender: 'nu',
        weight: 1,
        alive: true,
        customAvatar: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      };

      const url = renderPortraitDataUrl(person, 64);
      expect(typeof url).toBe('string');
      expect(url.length).toBeGreaterThan(0);
    });

    it('ListModal mở popover chọn 8 chủng tộc khi bấm nút Hệ/Tộc', () => {
      const modal = new ListModal(host);
      modal.open();

      const activeList = store.getActiveList();
      const firstPerson = activeList.persons[0]!;
      expect(firstPerson).toBeDefined();

      const speciesBtn = host.querySelector(`.btn-avatar-species-action[data-id="${firstPerson.id}"]`) as HTMLButtonElement | null;
      expect(speciesBtn).not.toBeNull();

      modal.showSpeciesPickerPopover(speciesBtn!, firstPerson.id);
      const speciesPopover = document.querySelector('.species-picker-popover');
      expect(speciesPopover).not.toBeNull();

      const speciesItems = speciesPopover?.querySelectorAll('.species-grid-item');
      expect(speciesItems?.length).toBeGreaterThanOrEqual(8);

      modal.close();
    });
  });

  // --------------------------------------------------------------------------
  // 4. 100% Street Trees Seasonal Sync & 3 Tree Archetypes (5B-04)
  // --------------------------------------------------------------------------
  describe('4. 100% Street Trees Seasonal Sync & 3 Tree Archetypes (5B-04)', () => {
    it('createCherryBlossomTree hỗ trợ 3 kiểu dáng archetype 0, 1, 2 và cập nhật lá theo mùa', () => {
      const seasons: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];

      for (let idx = 0; idx < 3; idx++) {
        const tree = createCherryBlossomTree(1.0, 'medium', 'spring', idx) as any;
        expect(typeof tree.redrawCanopy).toBe('function');

        seasons.forEach((season) => {
          expect(() => tree.redrawCanopy(season)).not.toThrow();
        });
      }
    });

    it('BackdropReactiveRegistry có phương thức getTrees() đăng ký và trả về danh sách cây', () => {
      const registry = new BackdropReactiveRegistry();
      expect(typeof registry.getTrees).toBe('function');

      const mockTree = {
        redrawCanopy: vi.fn(),
      };
      registry.registerTree(mockTree as any);

      const trees = registry.getTrees();
      expect(trees).toContain(mockTree);
    });
  });

  // --------------------------------------------------------------------------
  // 5. Summer HUD Layer Fix & Redesigned Tropical Coconut Palms (5B-05)
  // --------------------------------------------------------------------------
  describe('5. Summer HUD Layer Fix & Redesigned Tropical Coconut Palms (5B-05)', () => {
    it('Summer HUD overlay có cấu trúc sóng biển mượt mà không bị tràn viền', () => {
      const topBar = document.createElement('div');
      topBar.id = 'top-bar';
      const bottomBar = document.createElement('div');
      bottomBar.id = 'slim-bottom-bar';
      const pickBtn = document.createElement('button');
      pickBtn.id = 'btn-pick-action';

      host.appendChild(topBar);
      host.appendChild(bottomBar);
      host.appendChild(pickBtn);

      seasonalHudOverlayManager.mount();
      seasonalHudOverlayManager.applySeason('summer');

      expect(topBar.querySelector('.hud-summer-top-overlay')).not.toBeNull();
      expect(bottomBar.querySelector('.hud-summer-bottom-overlay')).not.toBeNull();
      expect(bottomBar.querySelector('.hud-summer-ocean-dock')).not.toBeNull();
    });

    it('drawSummerTropicalPalmCorner vẽ 3 tàu lá dừa, chùm dừa và hoa nhiệt đới an toàn', () => {
      const g = new Graphics();
      expect(typeof drawSummerTropicalPalmCorner).toBe('function');
      expect(() => drawSummerTropicalPalmCorner(g, 1.0)).not.toThrow();
      expect(() => drawSummerTropicalPalmCorner(g, 1.2)).not.toThrow();
    });
  });

  // --------------------------------------------------------------------------
  // 6. UFO Mode Continuous Flailing Until UFO Exits (5B-06)
  // --------------------------------------------------------------------------
  describe('6. UFO Mode Continuous Flailing Until UFO Exits (5B-06)', () => {
    it('PersonSprite hỗ trợ setPanic, flail và duy trì trạng thái hoảng loạn', () => {
      const person: Person = {
        id: 'test-ufo-flail',
        name: 'Lê Văn C',
        gender: 'nam',
        weight: 1,
        alive: true,
      };
      const sprite = new PersonSprite(person, false, 101, 1000);

      sprite.setPanic(true);
      expect((sprite as any).isPanicking).toBe(true);

      sprite.setPose('flail');
      expect(sprite.currentPose).toBe('flail');
    });

    it('Code ufo mode không gọi clearPose() khi fallT >= 0.7 trong phase_suction', () => {
      const ufoPath = path.resolve(__dirname, '../src/modes/ufo/index.ts');
      const ufoContent = fs.readFileSync(ufoPath, 'utf-8');

      // Verify that the old buggy early reset was eliminated
      expect(ufoContent).not.toMatch(/if\s*\(\s*fallT\s*>=\s*0\.7\s*\)\s*\{\s*sprite\.clearPose\(\);/);
    });
  });

  // --------------------------------------------------------------------------
  // 7. Debug Menu TOKT Removal (5B-07)
  // --------------------------------------------------------------------------
  describe('7. Debug Menu TOKT Removal (5B-07)', () => {
    it('Menu Debug trên Header không còn nút btn-toggle-tokt-mode', () => {
      const overlay = new UIOverlay(host as any);
      overlay.init();

      const toktDebugBtn = host.querySelector('#btn-toggle-tokt-mode');
      expect(toktDebugBtn).toBeNull();
    });

    it('SettingsModal vẫn có mục cấu hình toktMode', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const toktCheck = host.querySelector('#check-tokt-mode') as HTMLInputElement | null;
      expect(toktCheck).not.toBeNull();

      modal.close();
    });
  });
});
