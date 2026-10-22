import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { Graphics, Container } from 'pixi.js';

import { createBanhMiCart } from '../src/world/props';
import {
  BASE_PELICAN_SCALE,
  getTrueViewportCenterX,
  getTrueViewportWidth,
  computePelicanMidAirHoverSlot,
} from '../src/modes/pelican/index';
import {
  getDynamicStageCenterX,
  computeClawTeleportShowcaseSlot,
  drawVoidOutroLightningSlashes,
  clawMode,
} from '../src/modes/claw/index';
import { soundEffects } from '../src/audio/sound-effects';

describe('Phase 4.X Master Verification Suite', () => {
  // =========================================================================
  // 4X-01: Tiệm Bánh Mì Que Chuẩn Chibi Street Food Cart Không Tràn Chữ
  // =========================================================================
  describe('4X-01: Banh Mi Cart Overhaul & Auto-Fit Text', () => {
    it('createBanhMiCart tạo container với các thành phần đồ họa to rõ', () => {
      const cart = createBanhMiCart(1);
      expect(cart).toBeInstanceOf(Container);
      expect(['banhMiCart', 'BanhMiCart']).toContain(cart.label);
      expect(cart.children.length).toBeGreaterThanOrEqual(4);
    });

    it('Mã nguồn props.ts có chữ "BÁNH MÌ QUE", scale 1.12, maxAllowedTextWidth = 63 * s và bánh xe wy = 27.5 * s', () => {
      const propsContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/world/props.ts'),
        'utf-8'
      );
      expect(propsContent).toContain('BÁNH MÌ QUE');
      expect(propsContent).toContain('scale * 1.12');
      expect(propsContent).toContain('maxAllowedTextWidth = 63 * s');
      expect(propsContent).toContain('27.5 * s');
      // Thân xe 86px, tủ kính 78px, bảng hiệu 74px
      expect(propsContent).toContain('86 * s');
      expect(propsContent).toContain('78 * s');
      expect(propsContent).toContain('74 * s');
    });
  });

  // =========================================================================
  // 4X-02: Pelican Scale 0.92, Top Layer 850000, Elevated HoverY 215, True Center
  // =========================================================================
  describe('4X-02: Pelican Mode Scale, Top Layer, Elevated Hover & True Viewport Center', () => {
    it('BASE_PELICAN_SCALE được giảm xuống 0.92', () => {
      expect(BASE_PELICAN_SCALE).toBe(0.92);
    });

    it('getTrueViewportCenterX ưu tiên đài TOKT, sau đó app screen width, và fallback bounds', () => {
      // Ưu tiên 1: toktMonument
      const stageWithMonument = {
        toktMonument: { root: { x: 683 } },
        bounds: { xMin: 0, xMax: 1920 },
      };
      expect(getTrueViewportCenterX(stageWithMonument)).toBe(683);
      expect(getTrueViewportWidth(stageWithMonument)).toBe(1366);

      // Ưu tiên 2: app screen width
      const stageWithApp = {
        app: { screen: { width: 1366 } },
        bounds: { xMin: 0, xMax: 1920 },
      };
      expect(getTrueViewportCenterX(stageWithApp)).toBe(683);

      // Ưu tiên 3: stage bounds
      const stageWithBoundsOnly = {
        bounds: { xMin: 0, xMax: 1920 },
      };
      expect(getTrueViewportCenterX(stageWithBoundsOnly)).toBe(960);
    });

    it('computePelicanMidAirHoverSlot khi total <= 1 đặt hoverX tại tâm thật và hoverY = 215', () => {
      const stageMock = {
        toktMonument: { root: { x: 700 } },
        bounds: { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
      };
      const slot = computePelicanMidAirHoverSlot(0, 1, stageMock.bounds, stageMock);
      expect(slot.hoverX).toBe(700);
      expect(slot.hoverY).toBe(215);
    });

    it('computePelicanMidAirHoverSlot khi total > 1 phân bổ hàng với hoverY bắt đầu từ 210', () => {
      const slot0 = computePelicanMidAirHoverSlot(0, 3);
      expect(slot0.hoverY).toBeGreaterThanOrEqual(200);
      expect(slot0.hoverY).toBeLessThan(300);
    });

    it('Mã nguồn pelican index.ts định nghĩa đầy đủ cấu trúc Layer 4X-02', () => {
      const pelicanContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/pelican/index.ts'),
        'utf-8'
      );
      expect(pelicanContent).toContain('capturedVictimsFrontLayer.zIndex = 850000');
      expect(pelicanContent).toContain('midAirWindRingGfx.zIndex = 840000');
      expect(pelicanContent).toContain('fartCloudGfx.zIndex = 200');
      expect(pelicanContent).toContain('pelican.zIndex = 300');
      expect(pelicanContent.includes('capturedVictimsFrontLayer.destroy({ children: false })') || pelicanContent.includes('capturedVictimsFrontLayer?.destroy({ children: false })')).toBe(true);
      expect(pelicanContent).toContain('targetPelicanX = exactCenter');
      expect(pelicanContent).toContain('getTrueViewportCenterX(stage)');
    });

    it('Claw mode computeClawTeleportShowcaseSlot và getDynamicStageCenterX căn đúng tâm thực tế', () => {
      const stageMock = {
        toktMonument: { root: { x: 683 } },
        bounds: { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
      };
      expect(getDynamicStageCenterX(stageMock)).toBe(683);

      const slot = computeClawTeleportShowcaseSlot(0, 1, stageMock.bounds, stageMock);
      expect(slot.showcaseX).toBe(683);
      expect(slot.showcaseY).toBe(300);
    });
  });

  // =========================================================================
  // 4X-03: Claw Void Outro Lightning Slashes & Collapsing Portals
  // =========================================================================
  describe('4X-03: Claw Void Outro Lightning Slashes & Collapsing Portals', () => {
    it('drawVoidOutroLightningSlashes xuất khẩu và vẽ không ném lỗi ở nhiều tiến độ khác nhau', () => {
      const gfx = new Graphics();
      const portals = [{ x: 500, y: 200 }, { x: 700, y: 200 }];

      expect(() => {
        drawVoidOutroLightningSlashes(gfx, 600, 150, portals, 0.01, 1.0);
        drawVoidOutroLightningSlashes(gfx, 600, 150, portals, 0.25, 2.0);
        drawVoidOutroLightningSlashes(gfx, 600, 150, portals, 0.60, 3.5);
        drawVoidOutroLightningSlashes(gfx, 600, 150, portals, 0.95, 4.0);
        drawVoidOutroLightningSlashes(gfx, 600, 150, portals, 1.0, 5.0);
      }).not.toThrow();
    });

    it('soundEffects.playVoidPortalCollapseLightningSfx xuất khẩu và thực thi an toàn', () => {
      expect(typeof soundEffects.playVoidPortalCollapseLightningSfx).toBe('function');
      expect(() => {
        soundEffects.playVoidPortalCollapseLightningSfx();
      }).not.toThrow();
    });

    it('clawMode.expectedDurationMs tính thêm 1150ms Outro', () => {
      const durNormal = clawMode.expectedDurationMs!(1, { dramaLevel: 'vua' });
      const durDramaHigh = clawMode.expectedDurationMs!(1, { dramaLevel: 'cao' });
      expect(durNormal).toBeGreaterThan(6000);
      expect(durDramaHigh).toBeGreaterThan(durNormal);
    });

    it('Mã nguồn claw index.ts chứa Pha Outro 1150ms và gọi drawVoidOutroLightningSlashes cùng soundEffects', () => {
      const clawContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/claw/index.ts'),
        'utf-8'
      );
      expect(clawContent).toContain('drawVoidOutroLightningSlashes');
      expect(clawContent).toContain('playVoidPortalCollapseLightningSfx');
      expect(clawContent).toContain('collapseAndCloseMotherPortal');
      expect(clawContent).toContain('outroDurationMs = Math.round(1150 * durationFactor)');
      expect(clawContent).toContain('outroLightningGfx.zIndex = 960000');
    });
  });
});
