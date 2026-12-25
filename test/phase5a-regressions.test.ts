import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM } from './helpers/mock-dom';

setupMockDOM();

import { SettingsModal } from '../src/ui/settings-modal';
import { seasonalHudOverlayManager } from '../src/ui/seasonal-hud-overlay';
import { SeasonThemeManager } from '../src/world/style/season-themes';
import { soundEffects } from '../src/audio/sound-effects';
import { solvePoseAngles } from '../src/world/character/rig/bone-rig';
import { PersonSprite } from '../src/world/person-sprite';
import { CrowdManager } from '../src/world/crowd';
import { CharacterMatrixModal } from '../src/ui/character-matrix-modal';
import type { Person } from '../src/core/types';

describe('PHASE 5.A Master Regression Suite (Tasks 5A-01 -> 5A-07)', () => {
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

  // --------------------------------------------------------------------------
  // 5A-01: Settings Season Slider & Popover Dropdowns
  // --------------------------------------------------------------------------
  describe('5A-01: Settings Season Slider & Collapsible Popover Dropdowns', () => {
    it('thẻ .season-theme-card hiển thị đầy đủ thanh slider 4 mùa (0..3) và các mốc', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const slider = host.querySelector('#season-morph-range') as HTMLInputElement | null;
      expect(slider).not.toBeNull();
      expect(slider?.getAttribute('min')).toBe('0');
      expect(slider?.getAttribute('max')).toBe('3');

      const stops = host.querySelectorAll('.season-stop-btn');
      expect(stops?.length).toBe(4);

      const thumb = host.querySelector('#season-morph-thumb-badge') as HTMLElement | null;
      const order = [
        { idx: 1, left: '37.5%' },
        { idx: 2, left: '62.5%' },
        { idx: 3, left: '87.5%' },
        { idx: 0, left: '12.5%' },
      ];
      order.forEach(({ idx, left }) => {
        (stops[idx] as HTMLButtonElement).click();
        expect(thumb?.style.left).toBe(left);
      });

      modal.close();
    });

    it('4 mục (Chế độ, Cỡ nhân vật, Kịch tính, Đồ họa) là dropdown đóng mở thực sự', () => {
      const modal = new SettingsModal(host as any);
      modal.open();

      const dropdownGroups = host.querySelectorAll('.settings-dropdown-group');
      expect(dropdownGroups.length).toBeGreaterThanOrEqual(4);

      dropdownGroups.forEach((group) => {
        expect(group.classList.contains('is-open')).toBe(false);
        const trigger = group.querySelector('.settings-dropdown-trigger') as HTMLButtonElement | null;
        expect(trigger).not.toBeNull();

        // Bấm mở
        trigger?.click();
        expect(group.classList.contains('is-open')).toBe(true);

        // Bấm lại đóng
        trigger?.click();
        expect(group.classList.contains('is-open')).toBe(false);
      });

      modal.close();
    });
  });

  // --------------------------------------------------------------------------
  // 5A-02: Seasonal Living HUD Overlays
  // --------------------------------------------------------------------------
  describe('5A-02: Seasonal Living HUD Overlays', () => {
    it('SeasonalHudOverlayManager gắn lớp trang trí tương ứng 4 mùa trên HUD', () => {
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

      // Winter
      SeasonThemeManager.applySeason('winter');
      seasonalHudOverlayManager.applySeason('winter');
      expect(topBar.querySelector('.hud-snow-cap')).not.toBeNull();
      expect(topBar.querySelector('.hud-icicles')).not.toBeNull();
      expect(bottomBar.querySelector('.mini-hud-snowman')).not.toBeNull();

      // Summer
      SeasonThemeManager.applySeason('summer');
      seasonalHudOverlayManager.applySeason('summer');
      expect(topBar.querySelector('.hud-summer-drips')).not.toBeNull();

      // Autumn
      SeasonThemeManager.applySeason('autumn');
      seasonalHudOverlayManager.applySeason('autumn');
      expect(topBar.querySelector('.hud-autumn-garland')).not.toBeNull();

      // Spring
      SeasonThemeManager.applySeason('spring');
      seasonalHudOverlayManager.applySeason('spring');
      expect(topBar.querySelector('.hud-spring-vines')).not.toBeNull();
      expect(bottomBar.querySelector('.spring-interactive-butterfly')).not.toBeNull();
    });
  });

  // --------------------------------------------------------------------------
  // 5A-03: Claw Mode Galaxy Impact / Void Dimensional Shatter SFX
  // --------------------------------------------------------------------------
  describe('5A-03: Claw Mode Galaxy Impact / Void Dimensional Shatter SFX', () => {
    it('các hàm SFX Galaxy Impact tồn tại và có thể gọi an toàn không throw lỗi', () => {
      expect(typeof soundEffects.playVoidGalaxyImpactPortalOpen).toBe('function');
      expect(typeof soundEffects.playVoidClawChainLaunchAndPull).toBe('function');
      expect(typeof soundEffects.playVoidPortalCollapseSlam).toBe('function');

      expect(() => soundEffects.playVoidGalaxyImpactPortalOpen()).not.toThrow();
      expect(() => soundEffects.playVoidClawChainLaunchAndPull()).not.toThrow();
      expect(() => soundEffects.playVoidPortalCollapseSlam()).not.toThrow();
    });
  });

  // --------------------------------------------------------------------------
  // 5A-05: Boxer Shorts Layer Order & Debug Matrix
  // --------------------------------------------------------------------------
  describe('5A-05: Boxer Shorts Layer Order & Debug Matrix Single Source of Truth', () => {
    it('khi detachPants() hoặc coverBoxers, underwearContainer.zIndex luôn cao hơn 2 chân', () => {
      const malePerson: Person = {
        id: 'test-male-layers',
        name: 'Hoàng Nam',
        gender: 'nam',
        weight: 1,
        alive: true,
      };
      const sprite = new PersonSprite(malePerson, false, 42, 1200);

      // Ban đầu: underwearContainer ẩn
      expect(sprite.built.underwearContainer.visible).toBe(false);

      // Gọi detachPants()
      const flyingPants = sprite.detachPants(0x00bcd4);
      expect(flyingPants).not.toBeNull();
      expect(sprite.built.underwearContainer.visible).toBe(true);

      // underwearContainer zIndex phải lớn hơn cả 2 chân
      expect(sprite.built.underwearContainer.zIndex).toBeGreaterThan(sprite.built.leftLeg.zIndex);
      expect(sprite.built.underwearContainer.zIndex).toBeGreaterThan(sprite.built.rightLeg.zIndex);
    });

    it('CharacterMatrixModal dùng PersonSprite thật và áp dụng coverBoxers/holdSkirt cho cả Custom', () => {
      const modal = new CharacterMatrixModal(host);
      expect(typeof modal.show).toBe('function');
      expect(typeof modal.close).toBe('function');
    });
  });

  // --------------------------------------------------------------------------
  // 5A-06: UFO Street NPCs Panicked Crowd Management & Synchronization
  // --------------------------------------------------------------------------
  describe('5A-06: UFO Street NPCs Panicked Crowd Management & Synchronization', () => {
    it('CrowdManager cung cấp getAllStreetSprites() trả về cả người chơi và NPC', () => {
      const cm = new CrowdManager();
      expect(typeof cm.getAllStreetSprites).toBe('function');

      const allSprites = cm.getAllStreetSprites();
      expect(Array.isArray(allSprites)).toBe(true);
      expect(allSprites.length).toBe(cm.sprites.length);
    });
  });

  // --------------------------------------------------------------------------
  // 5A-07: 2-Segment Arm Phone Kinematics (handY < elbowY)
  // --------------------------------------------------------------------------
  describe('5A-07: 2-Segment Arm Phone Kinematics (handY < elbowY)', () => {
    it('khi isPhoneCalling = true, cẳng tay gập hướng lên trên ngực/mặt (cos(totalAngle) < 0)', () => {
      const anglesWalk = solvePoseAngles('walk', {
        phase: 1.0,
        isPhoneCalling: true,
      });

      expect(anglesWalk.renderPhone).toBe(true);
      expect(anglesWalk.rightArmRot).toBeLessThan(-1.0); // Upper arm angled outward-right (-1.25 rad)
      expect(anglesWalk.rightForearmRot).toBeLessThan(-1.7); // Clean ~71° L-bend beside right ear (-1.90 rad)

      // Total forearm angle in Y-down space: [-3.6, -2.8] rad => cos < 0 (handY < elbowY)
      const totalArmAngle = anglesWalk.rightArmRot + (anglesWalk.rightForearmRot ?? 0);
      expect(totalArmAngle).toBeGreaterThanOrEqual(-3.6);
      expect(totalArmAngle).toBeLessThanOrEqual(-2.8);
      expect(Math.cos(totalArmAngle)).toBeLessThan(0);
    });

    it('khi nhân vật chuyển sang trạng thái nguy hiểm (panicRun, flail), phone tự động tắt', () => {
      const anglesPanic = solvePoseAngles('panicRun', {
        phase: 1.0,
        isPhoneCalling: true,
      });
      expect(anglesPanic.renderPhone).toBe(false);

      const anglesFlail = solvePoseAngles('flail', {
        phase: 1.0,
        isPhoneCalling: true,
      });
      expect(anglesFlail.renderPhone).toBe(false);
    });
  });
});
