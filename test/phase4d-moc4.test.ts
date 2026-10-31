import { describe, it, expect } from 'vitest';
import { PersonSprite } from '../src/world/person-sprite';
import {
  buildCharacter,
  PERSON_LAYERS,
  CHARACTER_Z_LAYERS,
} from '../src/world/character-builder';
import { solvePoseAngles } from '../src/world/character/rig/bone-rig';
import { Graphics, Container } from 'pixi.js';
import type { Person } from '../src/core/types';

describe('Phase 4D — MỐC 4: Nhân Vật (4D-8, 4D-9, 4D-10)', () => {
  describe('4D-8: Đi sang trái đối xứng gương hoàn toàn với đi sang phải', () => {
    it('Tất cả các giới tính (nam, nu, khac) có thứ tự zIndex và scale.x đối xứng trục Y hoàn hảo', () => {
      const genders: ('nam' | 'nu' | 'khac')[] = ['nam', 'nu', 'khac'];

      for (const gender of genders) {
        const personR: Person = { id: `p-r-${gender}`, name: 'Walk Right', gender, weight: 1, alive: true };
        const spriteR = new PersonSprite(personR, false, 3);
        spriteR.direction = 1;
        spriteR.setPose('walk');
        spriteR.update(1, 1000);

        const personL: Person = { id: `p-l-${gender}`, name: 'Walk Left', gender, weight: 1, alive: true };
        const spriteL = new PersonSprite(personL, false, 3);
        spriteL.direction = -1;
        spriteL.setPose('walk');
        spriteL.update(1, 1000);

        // Hướng scale.x phản chiếu qua trục Y
        expect(spriteR.built.root.scale.x).toBeGreaterThan(0);
        expect(spriteL.built.root.scale.x).toBeLessThan(0);
        expect(Math.abs(spriteR.built.root.scale.x)).toBeCloseTo(Math.abs(spriteL.built.root.scale.x), 5);

        // Tay gần luôn ở layer trên (FRONT_ARM/NEAR_ARM), tay xa luôn ở layer dưới (BACK_ARM/FAR_ARM)
        expect(spriteR.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
        expect(spriteL.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
        expect(spriteR.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);
        expect(spriteL.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);

        // Góc xoay của các khớp con lắc trong hệ tọa độ cục bộ bằng nhau tuyệt đối
        expect(spriteR.built.leftLeg.rotation).toBeCloseTo(spriteL.built.leftLeg.rotation, 5);
        expect(spriteR.built.rightLeg.rotation).toBeCloseTo(spriteL.built.rightLeg.rotation, 5);
        expect(spriteR.built.leftArm.rotation).toBeCloseTo(spriteL.built.leftArm.rotation, 5);
        expect(spriteR.built.rightArm.rotation).toBeCloseTo(spriteL.built.rightArm.rotation, 5);
      }
    });

    it('solvePoseAngles trả về armLayerLeft = front và armLayerRight = back cho cả 2 hướng di chuyển', () => {
      const anglesR = solvePoseAngles('walk', { phase: 1.0, direction: 1 });
      const anglesL = solvePoseAngles('walk', { phase: 1.0, direction: -1 });

      expect(anglesR.armLayerLeft).toBe('front');
      expect(anglesR.armLayerRight).toBe('back');
      expect(anglesL.armLayerLeft).toBe('front');
      expect(anglesL.armLayerRight).toBe('back');
    });
  });

  describe('4D-9: Hai chấm tròn lạ ở vùng quần/hông nhân vật nữ', () => {
    function countSmallCirclesInHipRegion(sprite: PersonSprite, maxHipAbsX = 12, minY = 10, maxY = 28): number {
      let count = 0;
      const body = sprite.built.bodyContainer;

      function checkGraphics(g: Graphics, px: number, py: number, rot: number) {
        if (!g.visible) return;
        const ctx = (g as any).context;
        if (!ctx || !ctx.instructions) return;

        const visitedPaths = new Set();
        for (const topInst of ctx.instructions) {
          const path = topInst.data?.path;
          if (path) {
            if (visitedPaths.has(path)) continue;
            visitedPaths.add(path);
          }
          const insts = path?.instructions || (topInst.action === 'circle' ? [topInst] : []);
          for (const inst of insts) {
            if (inst.action === 'circle') {
              const lx = inst.data?.[0] || 0;
              const ly = inst.data?.[1] || 0;
              const r = inst.data?.[2] || 0;

              // Tọa độ tương đối so với bodyContainer
              const worldX = px + lx * Math.cos(rot) - ly * Math.sin(rot);
              const worldY = py + lx * Math.sin(rot) + ly * Math.cos(rot);

              if (r > 0 && r < 5 && Math.abs(worldX) <= maxHipAbsX && worldY >= minY && worldY <= maxY) {
                count++;
              }
            }
          }
        }
      }

      function scan(c: Container, currentX: number, currentY: number, currentRot: number) {
        if (!c.visible) return;
        for (const child of c.children) {
          const childRot = currentRot + (child.rotation || 0);
          const cos = Math.cos(currentRot);
          const sin = Math.sin(currentRot);
          const childX = currentX + child.x * cos - child.y * sin;
          const childY = currentY + child.x * sin + child.y * cos;

          if (child instanceof Graphics) {
            checkGraphics(child, childX, childY, childRot);
          } else if (child instanceof Container) {
            scan(child, childX, childY, childRot);
          }
        }
      }

      scan(body, 0, 0, 0);

      return count;
    }

    it('Quần bí bloomers của nữ không chứa bất kỳ hình tròn/chấm bi nào và ẩn mặc định khi đang mặc váy', () => {
      const femaleBuilt = buildCharacter({
        gender: 'nu',
        hairStyle: 'bob_bangs',
        hairColor: 0x333333,
        skinColor: 0xffe0bd,
        shirtColor: 0xff8fab,
        bottomColor: 0x98e4d6,
        shoeColor: 0x6b3a5b,
        bottomType: 'skirt',
        scale: 1,
      });

      // Bloomers ẩn mặc định khi đang có váy
      expect(femaleBuilt.underwearContainer.visible).toBe(false);

      // Khi bật lên, bloomers là hình bo tròn trơn tru không có circle lệnh vẽ nào
      const underwearGraphics = femaleBuilt.underwearContainer.children[0] as Graphics;
      const ctx = (underwearGraphics as any).context;
      const circleCount = ctx.instructions.filter((i: any) => i.action === 'circle').length;
      expect(circleCount).toBe(0);
    });

    it('Vùng hông của nữ ở idle và walk có số hình tròn thừa = 0; ở holdSkirt chỉ có đúng 2 bàn tay', () => {
      const person: Person = { id: 'p-female-hip', name: 'Trần Thị Mai', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 5);

      // 1. Idle (đứng nghỉ): 2 tay buông xuôi sát thân bên ngoài hông, 0 hình tròn ở vùng hông
      sprite.setPose('walk');
      (sprite as any).isPaused = true;
      sprite.update(1, 1000);
      const idleCircles = countSmallCirclesInHipRegion(sprite, 10, 10, 28);
      expect(idleCircles).toBe(0);

      // 2. Walk (đi bộ): 2 tay đung đưa hai bên sườn, 0 hình tròn thừa ở hông
      (sprite as any).isPaused = false;
      sprite.update(1, 1000);
      const walkCircles = countSmallCirclesInHipRegion(sprite, 10, 10, 28);
      expect(walkCircles).toBe(0);

      // 3. Hold Skirt (ghì váy): 2 tay đưa vào giữa hông che váy, đúng 2 bàn tay
      sprite.setPose('holdSkirt');
      sprite.update(1, 1000);
      const holdSkirtCircles = countSmallCirclesInHipRegion(sprite, 10, 10, 28);
      expect(holdSkirtCircles).toBe(2);
    });
  });

  describe('4D-10: Thứ tự lớp quần của nhân vật nam (Manifest PERSON_LAYERS)', () => {
    it('Manifest PERSON_LAYERS được định nghĩa chính xác và tăng dần đơn điệu', () => {
      expect(PERSON_LAYERS.FAR_ARM).toBe(20);
      expect(PERSON_LAYERS.FAR_PANT_LEG).toBe(28);
      expect(PERSON_LAYERS.FAR_LEG).toBe(30);
      expect(PERSON_LAYERS.UNDERWEAR).toBe(40);
      expect(PERSON_LAYERS.TORSO).toBe(45);
      expect(PERSON_LAYERS.PELVIS).toBe(48);
      expect(PERSON_LAYERS.SHIRT_HEM).toBe(52);
      expect(PERSON_LAYERS.NEAR_PANT_LEG).toBe(58);
      expect(PERSON_LAYERS.NEAR_LEG).toBe(60);
      expect(PERSON_LAYERS.HEAD).toBe(65);
      expect(PERSON_LAYERS.NEAR_ARM).toBe(70);

      // Kiểm tra tính đơn điệu nghiêm ngặt
      const layers = [
        PERSON_LAYERS.FAR_ARM,
        PERSON_LAYERS.FAR_PANT_LEG,
        PERSON_LAYERS.FAR_LEG,
        PERSON_LAYERS.UNDERWEAR,
        PERSON_LAYERS.TORSO,
        PERSON_LAYERS.PELVIS,
        PERSON_LAYERS.SHIRT_HEM,
        PERSON_LAYERS.NEAR_PANT_LEG,
        PERSON_LAYERS.NEAR_LEG,
        PERSON_LAYERS.HEAD,
        PERSON_LAYERS.NEAR_ARM,
      ];
      for (let i = 0; i < layers.length - 1; i++) {
        expect(layers[i]!).toBeLessThan(layers[i + 1]!);
      }
    });

    it('Nhân vật nam có 2 ống quần tách riêng là con trực tiếp của bodyContainer, giày nằm trên ống quần', () => {
      const maleBuilt = buildCharacter({
        gender: 'nam',
        hairStyle: 'short_neat',
        hairColor: 0x333333,
        skinColor: 0xffe0bd,
        shirtColor: 0x4a90e2,
        bottomColor: 0x2c3e50,
        shoeColor: 0x6b3a5b,
        bottomType: 'pants',
        scale: 1,
      });

      expect(maleBuilt.leftPantLeg).toBeDefined();
      expect(maleBuilt.rightPantLeg).toBeDefined();
      expect(maleBuilt.shirtHemContainer).toBeDefined();

      // Hai ống quần là con trực tiếp của bodyContainer
      expect(maleBuilt.leftPantLeg!.parent).toBe(maleBuilt.bodyContainer);
      expect(maleBuilt.rightPantLeg!.parent).toBe(maleBuilt.bodyContainer);

      // Thứ tự phân lớp:
      // Giày nằm trên ống quần: FAR_LEG > FAR_PANT_LEG và NEAR_LEG > NEAR_PANT_LEG
      expect(maleBuilt.rightLeg.zIndex).toBeGreaterThan(maleBuilt.rightPantLeg!.zIndex);
      expect(maleBuilt.leftLeg.zIndex).toBeGreaterThan(maleBuilt.leftPantLeg!.zIndex);

      // Vạt áo phủ cạp quần: SHIRT_HEM > PELVIS
      expect(maleBuilt.shirtHemContainer!.zIndex).toBeGreaterThan(maleBuilt.bottomsContainer.zIndex);

      // Chân gần nằm trước vạt áo: NEAR_PANT_LEG > SHIRT_HEM
      expect(maleBuilt.leftPantLeg!.zIndex).toBeGreaterThan(maleBuilt.shirtHemContainer!.zIndex);

      // Chân xa nằm sau thân: FAR_LEG < TORSO
      const torso = maleBuilt.bodyContainer.children.find((c) => c.zIndex === PERSON_LAYERS.TORSO);
      expect(torso).toBeDefined();
      expect(maleBuilt.rightLeg.zIndex).toBeLessThan(torso!.zIndex);
    });

    it('Gag tuột quần detachPants: ẩn cả 2 ống quần và vạt áo, lộ quần sịp chấm bi; resetPose phục hồi 100%', () => {
      const person: Person = { id: 'p-detach-test', name: 'Nguyễn Văn Nam', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 7);

      // Ban đầu: quần dài hiện, sịp ẩn
      expect(sprite.built.bottomsContainer.visible).toBe(true);
      expect(sprite.built.leftPantLeg!.visible).toBe(true);
      expect(sprite.built.rightPantLeg!.visible).toBe(true);
      expect(sprite.built.shirtHemContainer!.visible).toBe(true);
      expect(sprite.built.underwearContainer.visible).toBe(false);

      // Tuột quần
      const flyingPants = sprite.detachPants();
      expect(flyingPants).not.toBeNull();
      expect(sprite.built.bottomsContainer.visible).toBe(false);
      expect(sprite.built.leftPantLeg!.visible).toBe(false);
      expect(sprite.built.rightPantLeg!.visible).toBe(false);
      expect(sprite.built.shirtHemContainer!.visible).toBe(false);
      expect(sprite.built.underwearContainer.visible).toBe(true);

      // Khôi phục sau lượt
      sprite.resetPose();
      expect(sprite.built.bottomsContainer.visible).toBe(true);
      expect(sprite.built.leftPantLeg!.visible).toBe(true);
      expect(sprite.built.rightPantLeg!.visible).toBe(true);
      expect(sprite.built.shirtHemContainer!.visible).toBe(true);
      expect(sprite.built.underwearContainer.visible).toBe(false);
    });
  });
});
