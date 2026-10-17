import { describe, it, expect } from 'vitest';
import {
  solvePoseAngles,
  comparePoseWithIdle,
  getActorScaleFactor,
  type PoseType,
} from './bone-rig';
import { PersonSprite, setPose, unlockPose, clearPose } from '../../person-sprite';
import { buildCharacter, generateRandomVisualConfig } from '../../character-builder';
import { StyleKit } from '../../style/stylekit';
import type { Person } from '../../../core/types';

describe('Phase 3f Character & Rig: Đồng bộ nét StyleKit, Chuyển động quần/váy, Hai tay thấy rõ, Khóa pose & ActorScale', () => {
  // -------------------------------------------------------------
  // 1. ĐỒNG BỘ NÉT QUA STYLEKIT
  // -------------------------------------------------------------
  describe('1. Đồng bộ nét qua StyleKit (#6B3A5B, bo tròn, nét trong = 60% nét ngoài)', () => {
    it('mọi bộ phận nhân vật vẽ qua StyleKit với màu viền mận chuẩn 0x6B3A5B', () => {
      expect(StyleKit.STROKE_COLOR).toBe(0x6b3a5b);
      expect(StyleKit.STROKE_COLOR_HEX).toBe('#6B3A5B');

      const outerOpts = StyleKit.getOuterStrokeOptions(120);
      expect(outerOpts.color).toBe(0x6b3a5b);
      expect(outerOpts.join).toBe('round');
      expect(outerOpts.cap).toBe('round');
      expect(outerOpts.width).toBe(4);

      const innerOpts = StyleKit.getInnerStrokeOptions(120);
      expect(innerOpts.color).toBe(0x6b3a5b);
      expect(innerOpts.join).toBe('round');
      expect(innerOpts.cap).toBe('round');
      expect(innerOpts.width).toBe(2); // 60% của 4px làm tròn
    });

    it('buildCharacter tạo nhân vật tuân thủ tuyệt đối cấu trúc container và màu sắc StyleKit', () => {
      const cfg = generateRandomVisualConfig('nu', 10);
      const built = buildCharacter(cfg);
      expect(built.bodyContainer).toBeDefined();
      expect(built.headContainer).toBeDefined();
      expect(built.leftArm).toBeDefined();
      expect(built.rightArm).toBeDefined();
      expect(built.leftLeg).toBeDefined();
      expect(built.rightLeg).toBeDefined();
      expect(built.bottomsContainer).toBeDefined();
      expect(built.underwearContainer).toBeDefined();
    });
  });

  // -------------------------------------------------------------
  // 2. SO SÁNH GÓC XƯƠNG TỪNG POSE VỚI IDLE (BẰNG CHỨNG ĐỊNH LƯỢNG)
  // -------------------------------------------------------------
  describe('2. Kiểm thử góc xương: Từng pose có cử chỉ khác biệt rõ rệt so với Idle (> ngưỡng 0.25 rad)', () => {
    const testPoses: PoseType[] = ['panicRun', 'armsUp', 'holdSkirt', 'coverBoxers', 'dangle', 'flail'];

    testPoses.forEach((pose) => {
      it(`pose '${pose}' có góc xương sai khác rõ rệt so với idle (maxDiff > 0.25 rad)`, () => {
        const diff = comparePoseWithIdle(pose, 0.8);

        // Mỗi pose phải có ít nhất một bộ phận chuyển động mạnh khác biệt idle (> 0.25 rad)
        expect(diff.maxDiff).toBeGreaterThan(0.25);

        switch (pose) {
          case 'panicRun':
            // Chạy hoảng loạn: Cả tay và chân đều lệch góc cực lớn (> 0.8 rad)
            expect(diff.armDiff).toBeGreaterThan(1.0);
            expect(diff.legDiff).toBeGreaterThan(0.5);
            break;

          case 'armsUp':
            // Giơ hai tay đầu hàng: Góc tay lệch rất lớn (> 2.0 rad) so với xuôi thân
            expect(diff.armDiff).toBeGreaterThan(2.0);
            expect(diff.headDiff).toBeGreaterThan(0.25); // Ngẩng đầu nhìn lên trời
            break;

          case 'holdSkirt':
            // Ghì váy: Góc tay đè váy khác biệt (> 0.5 rad)
            expect(diff.armDiff).toBeGreaterThan(0.5);
            break;

          case 'coverBoxers':
            // Che quần sịp: Góc tay đè hạ bộ và thân khom người (> 0.2 rad)
            expect(diff.armDiff).toBeGreaterThan(0.6);
            expect(diff.bodyDiff).toBeGreaterThan(0.2);
            break;

          case 'dangle':
            // Buông thõng chân tay và lắc lư thân đung đưa
            expect(diff.legDiff).toBeGreaterThan(0.2);
            expect(diff.bodyDiff).toBeGreaterThan(0.04);
            break;

          case 'flail':
            // Quẫy đạp dữ dội: Cả tay và chân đều quăng quật mạnh
            expect(diff.armDiff).toBeGreaterThan(1.2);
            expect(diff.legDiff).toBeGreaterThan(0.6);
            break;
        }
      });
    });
  });

  // -------------------------------------------------------------
  // 3. HAI TAY LUÔN THẤY RÕ
  // -------------------------------------------------------------
  describe('3. Hai tay luôn thấy rõ: armsUp tạo hình chữ V giơ cao vẫy mạnh, panicRun hai tay vung loạn nhìn thấy', () => {
    it('armsUp giơ 2 tay tạo thành hình chữ V đối xứng rõ rệt', () => {
      const angles = solvePoseAngles('armsUp', { phase: 1.0, armPhase: 1.0 });

      // Tay trái góc dương (+2.45 rad, hướng lên-trái), tay phải góc âm (-2.45 rad, hướng lên-phải)
      expect(angles.leftArmRot).toBeGreaterThan(1.8);
      expect(angles.rightArmRot).toBeLessThan(-1.8);

      // Độ mở giữa 2 cánh tay tạo thành góc chữ V rộng (> 3.5 rad)
      const vSpread = Math.abs(angles.leftArmRot - angles.rightArmRot);
      expect(vSpread).toBeGreaterThan(3.5);
    });

    it('panicRun hai tay vung loạn ở hai bên thân, không bị thân che khuất', () => {
      const angles = solvePoseAngles('panicRun', { phase: 0.5, armPhase: 0.5 });
      // Cả 2 tay đều giơ cao và vung mạnh
      expect(Math.abs(angles.leftArmRot)).toBeGreaterThan(1.2);
      expect(Math.abs(angles.rightArmRot)).toBeGreaterThan(1.2);
    });

    it('holdSkirt cả 2 tay trước thân (4B-03) và coverBoxers duy trì 1 tay trước 1 tay sau', () => {
      const skirtAngles = solvePoseAngles('holdSkirt', { phase: 0 });
      expect(skirtAngles.armLayerLeft).toBe('front');
      expect(skirtAngles.armLayerRight).toBe('front');

      const boxerAngles = solvePoseAngles('coverBoxers', { phase: 0 });
      expect(boxerAngles.armLayerLeft).toBe('back');
      expect(boxerAngles.armLayerRight).toBe('front');
    });
  });

  // -------------------------------------------------------------
  // 4. QUẦN VÀ VÁY CHUYỂN ĐỘNG THEO CHÂN
  // -------------------------------------------------------------
  describe('4. Quần và váy chuyển động theo chân', () => {
    it('ống quần nam xoay đồng bộ theo xương chân và có co giãn ở khớp gối khi chạy', () => {
      const runAngles = solvePoseAngles('panicRun', { phase: 0.8, legPhase: 0.8 });
      expect(runAngles.leftPantLegRot).toBe(runAngles.leftLegRot);
      expect(runAngles.rightPantLegRot).toBe(runAngles.rightLegRot);
      // Co giãn gối > 1.0 khi chạy
      expect(runAngles.pantLegStretch).toBeGreaterThan(1.0);
    });

    it('váy nữ lắc ngược pha và trễ nhịp bước chân khi chạy', () => {
      const legPhase = 1.0;
      const walkAngles = solvePoseAngles('walk', { phase: legPhase, legPhase });
      // Váy lắc ngược pha (-sin)
      expect(Math.abs(walkAngles.skirtSway)).toBeGreaterThan(0);
      expect(Math.abs(walkAngles.skirtSkew)).toBeGreaterThan(0);

      const runAngles = solvePoseAngles('panicRun', { phase: legPhase, legPhase });
      // Khi chạy hoảng loạn, váy lắc mạnh hơn khi đi bộ
      expect(Math.abs(runAngles.skirtSway)).toBeGreaterThan(Math.abs(walkAngles.skirtSway));
      expect(Math.abs(runAngles.skirtSkew)).toBeGreaterThan(Math.abs(walkAngles.skirtSkew));
    });
  });

  // -------------------------------------------------------------
  // 5. KHÓA TƯ THẾ (LOCKED POSE API)
  // -------------------------------------------------------------
  describe('5. Khóa tư thế (Locked Pose API theo CONTRACTS.md)', () => {
    it('setPose với lock: true bảo vệ tư thế khỏi bị ghi đè bởi walk cycle hay steering', () => {
      const person: Person = { id: 'p-lock-test', name: 'Trang', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 42);

      // 1. Khóa tư thế holdSkirt
      sprite.setPose('holdSkirt', { lock: true });
      expect(sprite.currentPose).toBe('holdSkirt');
      expect(sprite.isPoseLocked).toBe(true);

      // 2. Chạy update mô phỏng chu kỳ đi bộ bình thường
      sprite.update(1, 1000);
      expect(sprite.currentPose).toBe('holdSkirt'); // VẪN LÀ holdSkirt, không bị biến về walk!

      // 3. Thử gọi setPanic hoặc setPose thông thường mà không có force
      sprite.setPanic(true);
      expect(sprite.currentPose).toBe('holdSkirt'); // Không bị ghi đè thành panicRun!

      sprite.setPose('walk');
      expect(sprite.currentPose).toBe('holdSkirt'); // Không bị ghi đè thành walk!

      // 4. Mở khóa và xóa pose
      sprite.clearPose();
      expect(sprite.isPoseLocked).toBe(false);
      expect(sprite.currentPose).toBe('walk'); // Đã trở về bình thường
    });

    it('hàm tiện ích độc lập setPose, unlockPose, clearPose hoạt động mượt mà với cả PersonSprite và Person', () => {
      const person: Person = { id: 'p-func-test', name: 'Đức', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 7);

      // Gọi qua person object
      setPose(person, 'coverBoxers', { lock: true });
      expect(sprite.currentPose).toBe('coverBoxers');
      expect(sprite.isPoseLocked).toBe(true);

      unlockPose(person);
      expect(sprite.isPoseLocked).toBe(false);

      setPose(sprite, 'dangle', { lock: true });
      expect(sprite.currentPose).toBe('dangle');

      clearPose(sprite);
      expect(sprite.currentPose).toBe('walk');
      expect(sprite.isPoseLocked).toBe(false);
    });

    it('locked pose tự động mở sau thời gian duration (giây) nếu được chỉ định', () => {
      const person: Person = { id: 'p-dur-test', name: 'Thảo', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 3);

      // Khóa 0.1 giây (100ms)
      sprite.setPose('armsUp', { lock: true, duration: 0.1 });
      expect(sprite.isPoseLocked).toBe(true);

      // Update 1 frame (~16ms)
      sprite.update(1, 1000);
      expect(sprite.isPoseLocked).toBe(true);

      // Update thêm 10 frames (~160ms) -> quá hạn duration
      sprite.update(10, 1000);
      expect(sprite.isPoseLocked).toBe(false);
    });
  });

  // -------------------------------------------------------------
  // 6. CỠ NHÂN VẬT (ACTOR SCALE) VÀ ĐƯỜNG CHÂN CHẠM ĐẤT
  // -------------------------------------------------------------
  describe('6. Cỡ nhân vật (Actor Scale: 1.0 / 1.35 mặc định / 1.7) và tính toán đường chân getFootY()', () => {
    it('getActorScaleFactor trả về chính xác hệ số theo hợp đồng CONTRACTS.md', () => {
      expect(getActorScaleFactor('vua')).toBe(1.0);
      expect(getActorScaleFactor('lon')).toBe(1.35); // Mặc định
      expect(getActorScaleFactor('rat_lon')).toBe(1.7);
      expect(getActorScaleFactor(undefined)).toBe(1.35);
      expect(getActorScaleFactor(1.5)).toBe(1.5);
    });

    it('computeFootY và getFootY() tính toán chuẩn xác, không bị lún đất khi phóng to', () => {
      const person: Person = { id: 'p-scale-test', name: 'Hải', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 5);
      sprite.y = 200;
      sprite.baseScale = 1.0;

      // Với tỉ lệ mặc định 'lon' (1.35)
      sprite.setActorScale('lon');
      const expectedFootY = 200 + 48 * 1.0 * 1.35; // 264.8
      expect(sprite.getFootY()).toBeCloseTo(expectedFootY, 2);

      // Với tỉ lệ 'vua' (1.0)
      sprite.setActorScale('vua');
      expect(sprite.getFootY()).toBeCloseTo(200 + 48 * 1.0 * 1.0, 2);

      // Với tỉ lệ 'rat_lon' (1.7)
      sprite.setActorScale('rat_lon');
      expect(sprite.getFootY()).toBeCloseTo(200 + 48 * 1.0 * 1.7, 2);
    });

    it('NameBubble dịch chuyển tương ứng theo ActorScale, không đè vào mặt nhân vật', () => {
      const person: Person = { id: 'p-head-test', name: 'Mai', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 9);

      sprite.setActorScale('vua');
      const offsetVua = sprite.getHeadOffsetY();

      sprite.setActorScale('lon');
      const offsetLon = sprite.getHeadOffsetY();

      sprite.setActorScale('rat_lon');
      const offsetRatLon = sprite.getHeadOffsetY();

      // Càng to thì offset âm càng lớn (đẩy bong bóng lên cao hơn)
      expect(offsetLon).toBeLessThan(offsetVua);
      expect(offsetRatLon).toBeLessThan(offsetLon);
    });
  });
});
