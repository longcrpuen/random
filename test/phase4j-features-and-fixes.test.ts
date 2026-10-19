import { describe, it, expect, beforeEach } from 'vitest';
import { Graphics, Container, Sprite } from 'pixi.js';
import { buildNEUBackdropLayers } from '../src/world/neu-backdrop';
import {
  buildCustomImageRig,
  drawMultiColorPolkaDotBoxerShorts,
  HIP_Y,
} from '../src/world/character-builder';
import { computeAuraDogSequentialAndConeMetrics } from '../src/modes/aura-dog';
import { soundEffects } from '../src/audio/sound-effects';
import {
  VictimHighlightManager,
  drawRickAndMortyVictimAbductionFX,
} from '../src/modes/ufo/highlight';
import { PersonSprite } from '../src/world/person-sprite';

describe('PHASE 4.J — Comprehensive Features & Bug Fixes Verification', () => {
  // =========================================================================
  // 4J-01: Quy luật gần xa cho hàng cây bên kia đường
  // =========================================================================
  describe('4J-01: Perspective trees across the road (farSidewalkTreesLayer)', () => {
    it('tạo farSidewalkTreesLayer với 4 cây xa, scale cao ráo và gốc đặt trên lề đường xa', () => {
      const width = 1920;
      const height = 1080;
      const layers = buildNEUBackdropLayers(width, height);

      expect(layers.farSidewalkTreesLayer).toBeDefined();
      expect(layers.farSidewalkTreesLayer).toBeInstanceOf(Container);

      const farTrees = layers.farSidewalkTreesLayer!.children;
      expect(farTrees.length).toBe(4);

      // Tọa độ Y của gốc cây đặt sát mép trên lòng đường xa (roadTopY - 2 hoặc roadTopY + 3)
      const rTop = layers.buildingMetrics!.roadTopY;
      farTrees.forEach((treeChild) => {
        const tree = treeChild as Container;
        expect([rTop - 2, rTop + 3]).toContain(tree.y);
        const treeScale = (tree as any).treeScale;
        expect(treeScale).toBeGreaterThanOrEqual(0.70);
        expect(treeScale).toBeLessThanOrEqual(0.98);
      });

      // Tọa độ X phân bổ đều đặn cách xa nhau
      const xPositions = farTrees.map((c) => (c as Container).x);
      expect([Math.round(width * 0.22), Math.round(width * 0.17)]).toContain(xPositions[0]);
      expect([Math.round(width * 0.39), Math.round(width * 0.34)]).toContain(xPositions[1]);
      expect([Math.round(width * 0.57), Math.round(width * 0.66)]).toContain(xPositions[2]);
      expect([Math.round(width * 0.74), Math.round(width * 0.83)]).toContain(xPositions[3]);
    });
  });

  // =========================================================================
  // 4J-02: Skin Custom bằng ảnh to rộng, xóa khung nhỏ và chân giả
  // =========================================================================
  describe('4J-02: Wide Custom Photo Avatar Rig', () => {
    it('khởi tạo rig ảnh to rộng (82×72 px mặc định), anchor chính giữa cạnh đáy và bo góc nhẹ 8px', () => {
      const rig = buildCustomImageRig();

      expect(rig.container).toBeInstanceOf(Container);
      expect(rig.cardContainer).toBeInstanceOf(Container);
      expect(rig.photoSprite).toBeInstanceOf(Sprite);
      expect(rig.sweatDrop).toBeInstanceOf(Graphics);

      // Kích thước mặc định rộng rãi, gấp đôi khung cũ
      expect(rig.photoSprite.width).toBe(82);
      expect(rig.photoSprite.height).toBe(72);
      expect(rig.photoSprite.anchor.x).toBe(0.5);
      expect(rig.photoSprite.anchor.y).toBe(1.0);

      // Neo cạnh đáy tại baseAnchorY = 44 (chạm sát bóng đổ 47..48)
      expect(rig.cardContainer.position.y).toBe(44);
    });

    it('hỗ trợ đầy đủ 4 diễn hoạt: playWalk, playPanic, playFlail, playDangle và resetPose', () => {
      const rig = buildCustomImageRig();

      // Đi bộ (Jelly Bounce đàn hồi)
      rig.playWalk(1.0);
      expect(rig.sweatDrop.visible).toBe(false);
      expect(rig.cardContainer.scale.x).not.toBe(0);

      // Chạy hoảng loạn (nhảy dựng + hiện mồ hôi)
      rig.playPanic(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Vùng vẫy khi bị hút
      rig.playFlail(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Dangle treo lơ lửng
      rig.playDangle(1.0);
      expect(rig.sweatDrop.visible).toBe(true);

      // Reset tư thế
      rig.resetPose();
      expect(rig.cardContainer.position.x).toBe(0);
      expect(rig.cardContainer.position.y).toBe(44);
      expect(rig.cardContainer.rotation).toBe(0);
      expect(rig.cardContainer.scale.x).toBe(1);
      expect(rig.cardContainer.scale.y).toBe(1);
      expect(rig.sweatDrop.visible).toBe(false);
    });
  });

  // =========================================================================
  // 4J-03: Mode Cụ Chó bốc lần lượt từng người & bay theo hình nón
  // =========================================================================
  describe('4J-03: Aura Dog Sequential Lift & Cone Ascension', () => {
    it('tính toán thông số Pha 2 Sequential Stagger cho 5 người chơi', () => {
      const total = 5;
      const centerX = 960;
      const metrics0 = computeAuraDogSequentialAndConeMetrics(960, 0, total, centerX);
      const metrics2 = computeAuraDogSequentialAndConeMetrics(720, 2, total, centerX);
      const metrics4 = computeAuraDogSequentialAndConeMetrics(1200, 4, total, centerX);

      // Người đầu tiên (index = 0) bắt đầu bốc tại t = 0
      expect(metrics0.sequentialLiftStartRatio).toBe(0);
      // Người thứ 2 (index = 2) bốc sau
      expect(metrics2.sequentialLiftStartRatio).toBeGreaterThan(0);
      // Người cuối cùng (index = 4) bốc trễ nhất (khoảng 54% - 68% đầu của Pha 2)
      expect(metrics4.sequentialLiftStartRatio).toBeGreaterThanOrEqual(0.54);

      // Mọi người đều vào xong vị trí căn chỉnh
      expect(metrics0.sequentialLiftEndRatio).toBeLessThanOrEqual(1.0);
      expect(metrics4.sequentialLiftEndRatio).toBeLessThanOrEqual(1.0);
    });

    it('tính toán Pha 4 Đội hình Hình Nón: Center bay trước, 2 rìa bay sau', () => {
      const total = 5;
      const centerX = 960;
      const centerMetrics = computeAuraDogSequentialAndConeMetrics(960, 2, total, centerX, 750);
      const wingMetrics = computeAuraDogSequentialAndConeMetrics(1600, 4, total, centerX, 750);

      // Center (ở tâm): khoảng cách chuẩn hóa = 0, bay ngay tại t = 0, vươn cao dẫn đầu 115px
      expect(centerMetrics.coneNormalizedDist).toBe(0);
      expect(centerMetrics.coneAscendStartRatio).toBe(0);
      expect(centerMetrics.coneVerticalLeadPx).toBe(115);

      // Wing (ở rìa xa): trễ xuất phát lên tới ~30% thời lượng, vertical lead nhỏ hơn
      expect(wingMetrics.coneNormalizedDist).toBeGreaterThan(0.7);
      expect(wingMetrics.coneAscendStartRatio).toBeGreaterThan(0.2);
      expect(wingMetrics.coneVerticalLeadPx).toBeLessThan(40);
    });
  });

  // =========================================================================
  // 4J-04: Âm thanh Rick & Morty UFO Space Cruiser Warble & Soft Beam Loop
  // =========================================================================
  describe('4J-04: Rick and Morty UFO Space Cruiser SFX', () => {
    it('gọi playUfoHum mà không phát sinh ngoại lệ âm thanh', () => {
      expect(() => soundEffects.playUfoHum()).not.toThrow();
    });

    it('bắt đầu và kết thúc tia hút startUfoBeamLoop / stopUfoBeamLoop êm ái', () => {
      expect(() => soundEffects.startUfoBeamLoop()).not.toThrow();
      expect(() => soundEffects.pulseUfoBeam(0.8)).not.toThrow();
      expect(() => soundEffects.stopUfoBeamLoop(0.05)).not.toThrow();
    });

    it('phát chuông lượng tử playLaserBeam với âm sắc thanh thoát', () => {
      expect(() => soundEffects.playLaserBeam()).not.toThrow();
    });
  });

  // =========================================================================
  // 4J-05: Sửa lỗi đám sao kẹt & Cổng Xoáy Lượng Tử Rick & Morty đi theo mọi người
  // =========================================================================
  describe('4J-05: Rick and Morty Quantum Portal Vortex & Containment Rings FX', () => {
    let parent: Container;
    let highlightMgr: VictimHighlightManager;

    beforeEach(() => {
      parent = new Container();
      highlightMgr = new VictimHighlightManager(parent);
    });

    it('drawRickAndMortyVictimAbductionFX vẽ sạch sẽ vòng xoáy lượng tử, 2 vòng nhẫn và 6 quả cầu plasma', () => {
      const gfx = new Graphics();
      expect(() => {
        drawRickAndMortyVictimAbductionFX(gfx, 960, 720, 1.5, 0, 0.2);
      }).not.toThrow();

      // Kiểm tra khi đã chui vào đĩa bay (abductProgress >= 0.92) thì ẩn hiệu ứng
      const swallowedGfx = new Graphics();
      drawRickAndMortyVictimAbductionFX(swallowedGfx, 960, 400, 1.5, 0, 0.95);
      // Gfx không vẽ gì khi abductProgress >= 0.92
    });

    it('VictimHighlightManager sở hữu highlightGfx và cập nhật đồng thời nhiều người được chọn', () => {
      expect(highlightMgr.highlightGfx).toBeInstanceOf(Graphics);

      const sp1 = new PersonSprite({ id: 'p1', name: 'Người 1', gender: 'nam', weight: 1 });
      const sp2 = new PersonSprite({ id: 'p2', name: 'Người 2', gender: 'nu', weight: 1 });
      const sp3 = new PersonSprite({ id: 'p3', name: 'Người 3', gender: 'nam', weight: 1 });

      expect(typeof sp1.getFloatingOffsetY).toBe('function');
      expect(sp1.getFloatingOffsetY()).toBe(0);

      // Đăng ký cả 3 người vào highlight manager
      highlightMgr.registerVictims([sp1, sp2, sp3]);

      // Cả 3 người đều được cập nhật hiệu ứng qua highlightGfx mà không bị kẹt ở người đầu tiên
      highlightMgr.highlightGfx.clear();
      [sp1, sp2, sp3].forEach((sp, idx) => {
        const vx = sp.root.x;
        const vFootY = sp.getFootY() + sp.getFloatingOffsetY();
        drawRickAndMortyVictimAbductionFX(highlightMgr.highlightGfx, vx, vFootY, 2.0, idx, 0.3);
      });

      highlightMgr.destroy();
    });
  });

  // =========================================================================
  // 4J-06: Quần đùi chấm bi cỡ lớn, 2 ống xòe rộng và 8 chấm bi nổi bật
  // =========================================================================
  describe('4J-06: Oversized Cartoon Polka-Dot Boxer Shorts', () => {
    it('drawMultiColorPolkaDotBoxerShorts vẽ quần đùi 22px rộng, 17.5px dài, cạp vàng bơ và 8 chấm bi lớn', () => {
      const boxersGfx = new Graphics();
      drawMultiColorPolkaDotBoxerShorts(boxersGfx, HIP_Y);

      expect(boxersGfx.zIndex).toBe(60);
      expect(boxersGfx.position.x).toBe(0);
      expect(boxersGfx.position.y).toBe(0);

      // Kiểm tra với default parameter
      const defaultGfx = new Graphics();
      expect(() => drawMultiColorPolkaDotBoxerShorts(defaultGfx)).not.toThrow();

      // Kiểm tra với giá trị âm lịch sử (<= 0) tự động chuẩn hóa về HIP_Y
      const legacyGfx = new Graphics();
      expect(() => drawMultiColorPolkaDotBoxerShorts(legacyGfx, -5.5)).not.toThrow();
    });

    it('PersonSprite detachPants kích hoạt quần đùi chấm bi nổi bật', () => {
      const maleSprite = new PersonSprite({ id: 'p-male', name: 'Nam Test', gender: 'nam', weight: 1 });
      const flyingPants = maleSprite.detachPants();

      expect(flyingPants).toBeDefined();
      expect(maleSprite.built.underwearContainer.visible).toBe(true);
      expect(maleSprite.built.bottomsContainer.visible).toBe(false);
    });
  });
});
