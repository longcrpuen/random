import { describe, it, expect } from 'vitest';
import { Point } from 'pixi.js';
import { PersonSprite } from '../src/world/person-sprite';

describe('PHASE 3i — MỐC K1: NGƯỜI ĐI NGƯỢC (BONE KINEMATICS & WORLD TRANSFORM)', () => {
  it('khẳng định tiêu chuẩn (a)-(d) cho Nam, Nữ, Người qua đường ở cả 2 hướng đi và 3 cỡ actorScale', () => {
    const scales = [1.0, 1.35, 1.7];
    const testCases = [
      { name: 'Nam đặt tên', config: { id: 'm1', name: 'Đức Anh', gender: 'nam' as const, alive: true, weight: 1 }, isFiller: false },
      { name: 'Nữ đặt tên', config: { id: 'f1', name: 'Ngọc Mai', gender: 'nu' as const, alive: true, weight: 1 }, isFiller: false },
      { name: 'Người qua đường', config: null, isFiller: true },
    ];

    for (const tc of testCases) {
      for (const scale of scales) {
        for (const dir of [1, -1] as const) {
          const sprite = new PersonSprite(tc.config, tc.isFiller, 42, 1920);
          sprite.actorScaleMultiplier = scale;

          sprite.direction = dir;
          sprite.x = 960;
          sprite.y = 700;
          sprite.isControlled = false;
          (sprite as any).isPaused = false;
          sprite.currentPose = 'walk';

          // Warm-up 5 frames để lerp/blend các khớp xương từ idle vào chu kỳ bước ổn định
          for (let w = 0; w < 5; w++) {
            sprite.update(1.0, 1920, 0, 1920);
          }

          const body = (sprite as any).built.bodyContainer;
          const leftLeg = (sprite as any).built.leftLeg;
          const rightLeg = (sprite as any).built.rightLeg;
          const rightArm = (sprite as any).built.rightArm;
          const head = (sprite as any).built.headContainer;
          const backHair = (sprite as any).built.backHairContainer;

          let prevGroundFootName: string | null = null;
          let prevFootRelX: number | null = null;
          let slideCheckedCount = 0;

          // Chạy 20 frames kiểm tra chu kỳ bước đi ổn định
          for (let f = 0; f < 20; f++) {
            sprite.update(1.0, 1920, 0, 1920);
            sprite.root.updateTransform({
              x: sprite.root.x,
              y: sprite.root.y,
              scaleX: 1,
              scaleY: 1,
              rotation: 0,
              skewX: 0,
              skewY: 0,
              pivotX: 0,
              pivotY: 0,
            });

            const vx = sprite.vx;
            expect(Math.abs(vx)).toBeGreaterThan(0);
            expect(Math.sign(vx)).toBe(dir);

            const hip = body.toGlobal(new Point(0, 18));
            const headPos = head.toGlobal(new Point(0, -18));
            const lFoot = leftLeg.toGlobal(new Point(0, 28));
            const rFoot = rightLeg.toGlobal(new Point(0, 28));

            // (b) Đầu lệch về phía chiều đi so với hông: (head.x - hip.x) cùng dấu vx
            const headRelX = headPos.x - hip.x;
            expect(headRelX * vx).toBeGreaterThan(0);

            // Xác định bàn chân đang chạm đất (chân thấp nhất = Y lớn nhất)
            const isLeftLower = lFoot.y >= rFoot.y;
            const groundFoot = isLeftLower ? lFoot : rFoot;
            const groundFootName = isLeftLower ? 'LEFT' : 'RIGHT';
            const footRelX = groundFoot.x - hip.x;

            // (a) Bàn chân đang chạm đất phải trượt ngược chiều đi so với hông
            if (prevGroundFootName === groundFootName && prevFootRelX !== null) {
              const footSlideDx = footRelX - prevFootRelX;
              if (footSlideDx * vx > 0.001) {
                console.error(`FAIL: ${tc.name} scale=${scale} dir=${dir} f=${f} foot=${groundFootName} dx=${footSlideDx} vx=${vx}`);
              }
              expect(footSlideDx * vx).toBeLessThanOrEqual(0.001);
              slideCheckedCount++;
            }
            prevGroundFootName = groundFootName;
            prevFootRelX = footRelX;

            // (c) Tay đối xứng chéo với chân
            const rLegRot = rightLeg.rotation;
            const rArmRot = rightArm.rotation;
            expect(rLegRot * rArmRot).toBeLessThanOrEqual(0.02);

            // (d) Tóc/đuôi tóc/phụ kiện bay ra sau (ngược chiều đi)
            if (backHair && backHair.children.length > 0) {
              expect(backHair.rotation).toBeLessThan(0);
            }
          }

          expect(slideCheckedCount).toBeGreaterThan(8);
        }
      }
    }
  });
});
