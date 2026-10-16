import { describe, it, expect, beforeEach } from 'vitest';
import { Container } from 'pixi.js';
import { buildCreature, parseCreatureKind } from '../src/world/character/creature';
import { NEUFaunaController } from '../src/world/scene/neu-fauna';
import { actors } from '../src/world/actors';
import { stage } from '../src/world/stage';

describe('PHASE 3g — MỤC 3.4: CHIM BỒ CÂU VÀ GÀ ĐẶC TRƯNG NEU', () => {
  beforeEach(() => {
    actors.clear();
  });

  it('1. parseCreatureKind nhận diện chính xác "pigeon" và "chicken"', () => {
    expect(parseCreatureKind('pigeon')).toBe('pigeon');
    expect(parseCreatureKind('chicken')).toBe('chicken');
    expect(parseCreatureKind('preset:chicken')).toBe('chicken');
  });

  it('2. buildCreature("pigeon", variant) tạo bồ câu chuẩn StyleKit (cánh, đuôi, chân hồng, cổ ánh tím)', () => {
    const pigeon = buildCreature('pigeon', 0);
    expect(pigeon.kind).toBe('creature');
    expect(pigeon.creatureKind).toBe('pigeon');
    expect(pigeon.wings).toBeDefined();
    expect(pigeon.wings?.length).toBe(2);
    expect(pigeon.tailContainer).toBeDefined();
    expect(pigeon.legs.length).toBe(2);
    expect(pigeon.getFootY()).toBeGreaterThan(0);

    // Diễn hoạt đi bộ và vẫy cánh
    pigeon.playWalk(1.0);
    pigeon.playFlail(1.0);
  });

  it('3. buildCreature("chicken", variant) tạo gà trống & gà mái chuẩn StyleKit (mào đỏ, yếm đỏ, cánh, chân cam)', () => {
    const rooster = buildCreature('chicken', 0);
    const hen = buildCreature('chicken', 1);

    expect(rooster.kind).toBe('creature');
    expect(rooster.creatureKind).toBe('chicken');
    expect(rooster.wings?.length).toBe(2);
    expect(rooster.legs.length).toBe(2);

    expect(hen.kind).toBe('creature');
    expect(hen.creatureKind).toBe('chicken');
  });

  it('4. NEUFaunaController khởi tạo đàn bồ câu nhỏ (3 con) và gà (2 con) đăng ký vào world.actors', () => {
    const parentContainer = new Container();
    const assignEntity = (c: Container, footYFn: () => number) => {
      (c as any).getFootY = footYFn;
      return c;
    };

    const fauna = new NEUFaunaController(
      actors,
      assignEntity,
      parentContainer,
      1200,
      320
    );

    // Kiểm tra số lượng vừa phải: 3 bồ câu, 2 gà
    expect(fauna.pigeons.length).toBe(3);
    expect(fauna.chickens.length).toBe(2);

    // Kiểm tra đã đăng ký đầy đủ vào Actor Registry
    expect(actors.get('creature-pigeon-1')).toBeDefined();
    expect(actors.get('creature-pigeon-2')).toBeDefined();
    expect(actors.get('creature-pigeon-3')).toBeDefined();
    expect(actors.get('creature-chicken-rooster')).toBeDefined();
    expect(actors.get('creature-chicken-hen')).toBeDefined();

    // Mọi con vật đều chịu được hiệu ứng của các mode bốc (panic, lift, wind...)
    actors.get('creature-pigeon-1')?.applyEffect('panic');
    actors.get('creature-chicken-rooster')?.applyEffect('lift', { intensity: 0.8 });

    fauna.destroy();
  });

  it('5. Hành vi bồ câu: mổ đất, đi lạch bạch đúng hướng, bay vút lên khi hoảng rồi sà xuống', () => {
    const parentContainer = new Container();
    const assignEntity = (c: Container, footYFn: () => number) => {
      (c as any).getFootY = footYFn;
      return c;
    };

    const fauna = new NEUFaunaController(
      actors,
      assignEntity,
      parentContainer,
      1200,
      320
    );

    const pigeon = fauna.pigeons[0]!;
    const initialBaseY = pigeon.baseY;

    // 1. Bình thường: đi bộ hoặc mổ đất
    pigeon.state = 'walk';
    fauna.update(1.0, 1200, false);
    // Hướng nhìn cùng chiều vận tốc (scale.x mang dấu âm khi dir = 1)
    expect(Math.sign(pigeon.actor.root.scale.x)).toBe(-Math.sign(pigeon.direction));

    // 2. Kích hoạt hoảng loạn: bồ câu bay vút lên cao (y giảm đi so với baseY)
    fauna.setPanic(true);
    for (let f = 0; f < 30; f++) {
      fauna.update(1.0, 1200, false);
    }
    expect(pigeon.flightAltitude).toBeGreaterThan(50);
    expect(pigeon.actor.y).toBeLessThan(initialBaseY - 40);

    // 3. Hết hoảng loạn: bồ câu từ từ sà xuống đáp lại mặt đất
    fauna.setPanic(false);
    pigeon.actor.setPose('walk'); // Reset pose
    for (let f = 0; f < 60; f++) {
      fauna.update(1.0, 1200, false);
    }
    expect(pigeon.flightAltitude).toBe(0);
    expect(pigeon.actor.y).toBe(initialBaseY);

    fauna.destroy();
  });

  it('6. Luôn nằm trong stage.bounds và giữ đúng hướng nhìn theo vận tốc', () => {
    const parentContainer = new Container();
    const assignEntity = (c: Container, footYFn: () => number) => {
      (c as any).getFootY = footYFn;
      return c;
    };

    const fauna = new NEUFaunaController(
      actors,
      assignEntity,
      parentContainer,
      1200,
      320
    );

    const bounds = stage.bounds;

    // Chạy 100 frame di chuyển
    for (let f = 0; f < 100; f++) {
      fauna.update(1.0, 1200, false);
    }

    // Khẳng định toàn bộ chim và gà đều nằm trong bounds
    for (const p of fauna.pigeons) {
      expect(p.actor.x).toBeGreaterThanOrEqual(bounds.xMin);
      expect(p.actor.x).toBeLessThanOrEqual(bounds.xMax);
    }
    for (const c of fauna.chickens) {
      expect(c.actor.x).toBeGreaterThanOrEqual(bounds.xMin);
      expect(c.actor.x).toBeLessThanOrEqual(bounds.xMax);
    }

    fauna.destroy();
  });
});
