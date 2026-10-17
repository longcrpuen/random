import { describe, it, expect } from 'vitest';
import { PersonSprite } from '../src/world/person-sprite';
import { buildCharacter, CHARACTER_Z_LAYERS } from '../src/world/character-builder';
import { buildNEUBackdropLayers } from '../src/world/neu-backdrop';
import type { Person } from '../src/core/types';

describe('Phase 4.A — 4A-01 & 4A-02: Directional Layering & Kinematics', () => {
  it('4A-01: Đảo động thứ tự layer tay/chân và khuôn mặt theo hướng di chuyển', () => {
    const person: Person = { id: 'p-dir-test', name: 'Nguyễn Văn Hướng', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 7);

    // Đi sang trái: direction = -1
    sprite.direction = -1;
    sprite.setPose('walk');
    sprite.update(1, 800);

    // Khi đi sang trái: tay phải ở layer trên (70), tay trái layer dưới (20) (4B-01)
    expect(sprite.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
    expect(sprite.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);
    // Chân phải ở layer trên (38), chân trái layer dưới (30)
    expect(sprite.built.rightLeg.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_LEG);
    expect(sprite.built.leftLeg.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_LEG);
    // Khuôn mặt hướng sang trái
    expect(sprite.built.root.scale.x).toBeLessThan(0);

    // Đi sang phải: direction = 1
    sprite.direction = 1;
    sprite.setPose('walk');
    sprite.update(1, 800);

    // Khi đi sang phải: tay trái ở layer trên (70), tay phải layer dưới (20) (4B-01)
    expect(sprite.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
    expect(sprite.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);
    // Chân trái ở layer trên (38), chân phải layer dưới (30)
    expect(sprite.built.leftLeg.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_LEG);
    expect(sprite.built.rightLeg.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_LEG);
    // Khuôn mặt hướng sang phải
    expect(sprite.built.root.scale.x).toBeGreaterThan(0);
  });

  it('4A-02: Phân cấp Layering tuyệt đối: Chân < Đồ bảo hộ < Quần/Váy < Thân mình', () => {
    expect(CHARACTER_Z_LAYERS.BACK_LEG).toBeLessThan(CHARACTER_Z_LAYERS.UNDERWEAR);
    expect(CHARACTER_Z_LAYERS.FRONT_LEG).toBeLessThan(CHARACTER_Z_LAYERS.UNDERWEAR);
    expect(CHARACTER_Z_LAYERS.UNDERWEAR).toBeLessThan(CHARACTER_Z_LAYERS.BOTTOMS);
    expect(CHARACTER_Z_LAYERS.BOTTOMS).toBeLessThan(CHARACTER_Z_LAYERS.TORSO);
    expect(CHARACTER_Z_LAYERS.TORSO).toBeLessThanOrEqual(CHARACTER_Z_LAYERS.FRONT_ARM);

    const built = buildCharacter({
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

    expect(built.bottomsContainer.zIndex).toBeGreaterThan(built.leftLeg.zIndex);
    expect(built.bottomsContainer.zIndex).toBeGreaterThan(built.rightLeg.zIndex);
  });

  it('4A-02: Ống quần nam di chuyển đồng bộ với chân, không bị vẹo chữ X', () => {
    const person: Person = { id: 'p-male-legs', name: 'Trần Thẳng Chân', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 9);
    sprite.direction = 1;
    sprite.setPose('walk');

    // Cập nhật qua 10 frames
    for (let f = 0; f < 10; f++) {
      sprite.update(1, 800);
      if (sprite.built.leftPantLeg && sprite.built.rightPantLeg) {
        expect(sprite.built.leftPantLeg.x).toBe(sprite.built.leftLeg.x);
        expect(sprite.built.rightPantLeg.x).toBe(sprite.built.rightLeg.x);
        expect(sprite.built.leftPantLeg.rotation).toBe(sprite.built.leftLeg.rotation);
        expect(sprite.built.rightPantLeg.rotation).toBe(sprite.built.rightLeg.rotation);
      }
      // Khớp háng 2 chân không bao giờ cắt chéo qua trục tâm (chống chữ X)
      expect(sprite.built.leftLeg.x).toBeLessThan(sprite.built.rightLeg.x);
    }
  });

  it('4A-07: Đám đông hoảng loạn bật ngược lại khi chạm biên an toàn (không bị kẹt dính mép)', () => {
    const person: Person = { id: 'p-panic-test', name: 'Đỗ Chạy Loạn', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 12);
    sprite.setPanic(true, -1);

    // Đặt nhân vật gần mép trái (minX = 0, pad = 40)
    sprite.x = 35;
    sprite.update(1, 1000, 0, 1000);
    // Khi chạm <= 40 và đang chạy sang trái (-1), phải lập tức đảo sang phải (+1)
    expect(sprite.panicDirection).toBe(1);
    expect(sprite.direction).toBe(1);

    // Đặt nhân vật gần mép phải (maxX = 1000, pad = 40)
    sprite.x = 965;
    sprite.panicDirection = 1;
    sprite.direction = 1;
    sprite.update(1, 1000, 0, 1000);
    // Khi chạm >= 960 và đang chạy sang phải (+1), phải lập tức đảo sang trái (-1)
    expect(sprite.panicDirection).toBe(-1);
    expect(sprite.direction).toBe(-1);
  });

  it('4A-08: Người bị bắt hoặc trong pose động (flail, swim, holdSkirt) tiếp tục cử động ngay cả khi đứng yên vx=0', () => {
    const person: Person = { id: 'p-flail-test', name: 'Lê Vùng Vẫy', gender: 'nu', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 15);
    sprite.isControlled = true; // Bị điều khiển trong tia hút UFO (vx = 0)
    sprite.setPose('flail', { lock: true });

    sprite.update(1, 1000);
    const armRot1 = sprite.built.leftArm.rotation;
    const legRot1 = sprite.built.leftLeg.rotation;

    // Sau vài frame, các khớp phải thay đổi góc xoay (vùng vẫy liên tục, không bị freeze)
    sprite.update(3, 1000);
    const armRot2 = sprite.built.leftArm.rotation;
    const legRot2 = sprite.built.leftLeg.rotation;

    expect(armRot1).not.toBe(armRot2);
    expect(legRot1).not.toBe(legRot2);
  });

  it('4A-11: Tòa A2 NEU và Hội trường A có tỷ lệ hợp lý và đỉnh mái / biển hiệu y >= 78px ở chế độ mặc định', () => {
    const width = 1200;
    const height = 800;
    const plazaTopY = Math.max(225, Math.round(height * 0.455));
    const promenadeH = Math.round((height - plazaTopY) * 0.38);

    const res = buildNEUBackdropLayers(
      width,
      height,
      plazaTopY,
      promenadeH,
      (c, getFootY) => {
        (c as any).getFootY = getFootY;
        return c;
      },
      null
    );

    const nvh = res.nearLandmarks.find((c) => c !== res.nearLandmarks[0] && (c as any).x < width * 0.4);
    const a2 = res.nearLandmarks.find((c) => (c as any).x >= width * 0.4);

    expect(nvh).toBeDefined();
    expect(a2).toBeDefined();

    // Hội trường A: đỉnh tam giác pediment y = nvh.y + 4 * nvhScale
    expect(nvh!.y).toBeGreaterThanOrEqual(75);
    // Tòa A2: biển hiệu NEU và đỉnh tháp y = a2.y + signBoxY (>= 78px)
    expect(a2!.y).toBeGreaterThanOrEqual(78);
  });

  it('4A-13: triggerCaptureNameZoom phóng to bảng tên lên 2.35x, zIndex 10000 và hiển thị trọn vẹn họ tên', () => {
    const person: Person = {
      id: 'p-zoom-test',
      name: 'Nguyễn Trần Phương Thảo Long Name',
      gender: 'nu',
      weight: 1,
      alive: true,
    };
    const sprite = new PersonSprite(person, false, 25);
    expect(sprite.bubble).toBeDefined();

    sprite.triggerCaptureNameZoom(1600);

    expect(sprite.root.zIndex).toBe(9500);
    expect(sprite.bubble!.root.zIndex).toBe(10000);
    expect(sprite.bubble!.isCapturedWinner).toBe(true);
    expect(sprite.bubble!.text).toBe('Nguyễn Trần Phương Thảo Long Name'); // Không bị cắt ngắn
    expect(sprite.bubble!.root.scale.x).toBeCloseTo(2.35, 1);
  });

  it('4A-14: OogwayPeachVortex tạo lốc xoáy 50–65 cánh hoa đào 3D quanh Cụ Chó', async () => {
    const { OogwayPeachVortex } = await import('../src/modes/aura-dog/oogway-vortex');
    const { AuraDogActor } = await import('../src/modes/aura-dog/aura-dog-actor');

    const vortex = new OogwayPeachVortex(58);
    expect(vortex.petals.length).toBeGreaterThanOrEqual(50);
    expect(vortex.petals.length).toBeLessThanOrEqual(65);

    // Kiểm tra cấu trúc phân lớp 3D (trước/sau)
    expect(vortex.backContainer).toBeDefined();
    expect(vortex.frontContainer).toBeDefined();

    // Cập nhật chuyển động 10 frames
    for (let f = 0; f < 10; f++) {
      vortex.update(0.016, f * 0.016, 200, 300);
    }

    // Các cánh hoa phải phân bổ vào cả 2 lớp trước và sau
    const backCount = vortex.backContainer.children.length;
    const frontCount = vortex.frontContainer.children.length;
    expect(backCount + frontCount).toBe(vortex.petals.length);
    expect(backCount).toBeGreaterThan(0);
    expect(frontCount).toBeGreaterThan(0);

    // Kiểm tra tích hợp vào AuraDogActor
    const dog = new AuraDogActor();
    expect(dog.peachVortex).toBeDefined();
    expect(dog.peachVortex.petals.length).toBeGreaterThanOrEqual(50);

    // Cập nhật aura cập nhật cả vortex
    dog.updateAura(1.5);
    const dogPetal = dog.peachVortex.petals[0]!;
    expect(Number.isFinite(dogPetal.sprite.x)).toBe(true);
    expect(Number.isFinite(dogPetal.sprite.y)).toBe(true);

    dog.destroy({ children: true });
    vortex.destroy();
  });
});
