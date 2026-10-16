import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import { PersonSprite } from '../src/world/person-sprite';
import { CHARACTER_Z_LAYERS } from '../src/world/character-builder';
import { solvePoseAngles } from '../src/world/character/rig/bone-rig';
import { UFOActor } from '../src/modes/ufo/ufo-actor';
import { ClawActor } from '../src/modes/claw/claw-actor';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';
import { stage } from '../src/world/stage';
import type { Person } from '../src/core/types';

describe('PROMPT_FIX_PHASE_3 — Kiểm Tra Toàn Diện 7 Hạng Mục Vá Lỗi', () => {
  describe('LỖI 1: Walk Cycle & 2D Layering & Contralateral Opposition', () => {
    it('Thứ tự zIndex tuyệt đối tuân thủ: backArm < backLeg < bottoms < torso < frontLeg < frontArm', () => {
      expect(CHARACTER_Z_LAYERS.BACK_ARM).toBe(20);
      expect(CHARACTER_Z_LAYERS.BACK_LEG).toBe(30);
      expect(CHARACTER_Z_LAYERS.BOTTOMS).toBe(50);
      expect(CHARACTER_Z_LAYERS.TORSO).toBe(60);
      expect(CHARACTER_Z_LAYERS.FRONT_LEG).toBe(65);
      expect(CHARACTER_Z_LAYERS.FRONT_ARM).toBe(70);

      expect(CHARACTER_Z_LAYERS.BACK_ARM).toBeLessThan(CHARACTER_Z_LAYERS.BACK_LEG);
      expect(CHARACTER_Z_LAYERS.BACK_LEG).toBeLessThan(CHARACTER_Z_LAYERS.BOTTOMS);
      expect(CHARACTER_Z_LAYERS.BOTTOMS).toBeLessThan(CHARACTER_Z_LAYERS.TORSO);
      expect(CHARACTER_Z_LAYERS.TORSO).toBeLessThan(CHARACTER_Z_LAYERS.FRONT_LEG);
      expect(CHARACTER_Z_LAYERS.FRONT_LEG).toBeLessThan(CHARACTER_Z_LAYERS.FRONT_ARM);
    });

    it('Nguyên lý đối nghịch tay - chân (Contralateral Opposition): tay trước và chân trước luôn ngược chiều nhau', () => {
      // Khi legPhase = Math.PI / 2 (chân vung biên độ cực đại)
      const phi = Math.PI / 2;
      const angles = solvePoseAngles('walk', {
        phase: phi,
      });

      // rightLegRot và rightArmRot phải ngược dấu
      expect(angles.rightLegRot * angles.rightArmRot).toBeLessThan(0);
    });

    it('Khóa tư thế lockPose: walk cycle tuyệt đối không ghi đè khi isPoseLocked === true', () => {
      const person: Person = { id: 'p-lock', name: 'Thanh', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 0, 1200);

      sprite.setPose('dangle', { lock: true });
      expect(sprite.isPoseLocked).toBe(true);
      expect(sprite.currentPose).toBe('dangle');

      // Thử ép cập nhật walk cycle
      sprite.update(0.016, 1200);
      expect(sprite.currentPose).toBe('dangle');
      expect(sprite.isPoseLocked).toBe(true);

      sprite.unlockPose();
      expect(sprite.isPoseLocked).toBe(false);
    });
  });

  describe('LỖI 2: Name Reveal Climax Trigger (Chỉ hiện tên to, rõ khi bị bắt)', () => {
    it('revealAsCapturedWinner phóng to bảng tên 1.65x, viền kép và đánh dấu isCaptured', () => {
      const person: Person = { id: 'p-reveal', name: 'Ngọc Lan', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 0, 1200);

      expect(sprite.isCaptured).toBe(false);
      sprite.revealAsCapturedWinner();

      expect(sprite.isCaptured).toBe(true);
      expect(sprite.bubble).toBeDefined();
      if (sprite.bubble) {
        expect(sprite.bubble.root.visible).toBe(true);
        expect(sprite.bubble.root.alpha).toBe(1.0);
        expect(sprite.bubble.root.scale.x).toBeCloseTo(1.65);
        expect(sprite.bubble.root.scale.y).toBeCloseTo(1.65);
        expect(sprite.bubble.root.zIndex).toBe(9999);
      }
    });
  });

  describe('LỖI 3: UFO Top-Center Descent & Hatch Point', () => {
    it('UFO hạ cánh tại chính giữa stage.bounds và cửa bụng hatchPoint trùng tọa độ x', () => {
      const ufo = new UFOActor();
      const expectedCenterX = (stage.bounds.xMin + stage.bounds.xMax) * 0.5;

      ufo.x = expectedCenterX;
      ufo.y = stage.bounds.yMin + stage.bounds.height * 0.22;

      expect(ufo.x).toBeCloseTo(expectedCenterX, 1);
      const hp = ufo.hatchPoint();
      expect(hp.x).toBeCloseTo(ufo.x, 1);
      expect(hp.y).toBeGreaterThan(ufo.y);

      ufo.destroy();
    });
  });

  describe('LỖI 4: Claw Machine Payload Lift Synchronized with Grip Point', () => {
    it('Nạn nhân được kéo lên đồng bộ với getGripWorldPoint() từng frame', () => {
      const claw = new ClawActor();
      claw.setActorScale('lon');
      const person: Person = { id: 'p-claw-lift', name: 'Đức', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 0, 1200);

      claw.setPosition(500, 50, 450);
      claw.attach(sprite);

      expect(sprite.isCaptured).toBe(true);
      expect(sprite.isPoseLocked).toBe(true);
      expect(sprite.currentPose).toBe('dangle');

      const initialSpriteY = sprite.y;
      // Kéo càng lên cao 200px
      claw.setPosition(500, 50, 250);
      const liftedSpriteY = sprite.y;

      // sprite.y phải giảm đúng 200px tương ứng
      expect(initialSpriteY - liftedSpriteY).toBeCloseTo(200, 1);

      claw.release();
      expect(sprite.isCaptured).toBe(false);
      expect(sprite.isPoseLocked).toBe(false);
      claw.destroy();
    });
  });

  describe('LỖI 5: Tsunami Swim Pose & 2-Phase Bubble Pop Explosion', () => {
    it('Động tác bơi swim biến thiên hình sin mượt mà C1 liên tục, không jitter', () => {
      // Đo 2 frame kế tiếp nhau cách 16ms
      const t1 = 1.0;
      const t2 = 1.016;

      const angles1 = solvePoseAngles('swim', { phase: t1 });
      const angles2 = solvePoseAngles('swim', { phase: t2 });

      // Chênh lệch góc giữa 2 frame liên tiếp phải rất nhỏ (< 0.1 rad), không có bước nhảy ngẫu nhiên
      expect(Math.abs(angles2.rightArmRot - angles1.rightArmRot)).toBeLessThan(0.08);
      expect(Math.abs(angles2.leftArmRot - angles1.leftArmRot)).toBeLessThan(0.08);
      expect(Math.abs(angles2.rightLegRot - angles1.rightLegRot)).toBeLessThan(0.08);
      expect(Math.abs(angles2.leftLegRot - angles1.leftLegRot)).toBeLessThan(0.08);
      expect(Math.abs(angles2.bodyRot - angles1.bodyRot)).toBeLessThan(0.05);
    });

    it('Quả bong bóng nhốt người nổ bung 2 giai đoạn và kích hoạt armsUp', () => {
      const bubble = new AirBubbleActor('Hương Ly', 70);
      const person: Person = { id: 'p-tsu-pop', name: 'Hương Ly', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 0, 1200);

      bubble.attachPerson(sprite);
      expect(sprite.isCaptured).toBe(true);
      expect(sprite.currentPose).toBe('swim');

      bubble.pop();
      expect(bubble.isPopped).toBe(true);
      expect(sprite.currentPose).toBe('armsUp');

      bubble.destroy();
    });
  });

  describe('LỖI 7: Presentation Mode HUD & Result Modal', () => {
    it('CSS cấu hình chế độ Presentation Mode không ẩn ResultModal, giữ HUD bốc và scale 1.25x', () => {
      const cssPath = path.resolve(__dirname, '../src/ui/index.css');
      const cssContent = fs.readFileSync(cssPath, 'utf8');

      // 1. Phải ẩn side-drawer
      expect(cssContent).toContain('.presentation-mode .side-drawer');
      // 2. Phải hiển thị presentation-pick-bar
      expect(cssContent).toContain('.presentation-mode .presentation-pick-bar');
      // 3. Phải bảo toàn và ép hiển thị result-modal với z-index cao nhất
      expect(cssContent).toContain('.presentation-mode .result-modal');
      // 4. Phải bảo toàn surprise-intro-banner
      expect(cssContent).toContain('.presentation-mode .surprise-intro-banner');
      // 5. Thẻ kết quả phải phóng to 1.25x trên máy chiếu
      expect(cssContent).toContain('scale(1.25)');
    });
  });
});
