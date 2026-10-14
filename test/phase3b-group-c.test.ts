import { describe, it, expect } from 'vitest';
import { PersonSprite } from '../src/world/person-sprite';
import { UFOGagManager } from '../src/modes/ufo/gags';
import { Container } from 'pixi.js';
import { PANIC_QUIPS } from '../src/modes/ufo';
import type { Person } from '../src/core/types';

describe('PHASE 3b — Group C: Hoảng loạn + Gag', () => {
  it('C1: Kích hoạt chạy hoảng loạn với tốc độ cao, tay vung và danh sách câu thoại hoảng hốt đa dạng', () => {
    const person: Person = {
      id: 'p1',
      name: 'Nguyễn Văn Hoảng',
      gender: 'nam',
      alive: true,
      weight: 1,
    };
    const sprite = new PersonSprite(person, false, 1, 1000);

    // Bật hoảng loạn
    sprite.setPanic(true, 1);
    expect(sprite.isPanicking).toBe(true);
    expect(sprite.panicDirection).toBe(1);

    // Cập nhật vị trí khi hoảng loạn phải di chuyển nhanh hơn bình thường
    const prevX = sprite.x;
    sprite.update(1, 1000);
    const deltaX = Math.abs(sprite.x - prevX);
    expect(deltaX).toBeGreaterThan(sprite.speed * 2);

    // Kiểm tra danh sách câu thoại hoảng hốt tiếng Việt tự nhiên
    expect(PANIC_QUIPS).toContain('Á!');
    expect(PANIC_QUIPS).toContain('Chạy đii!');
    expect(PANIC_QUIPS).toContain('Mẹ ơi!');
  });

  it('C1: Hỗ trợ trạng thái đạp chân vùng vẫy trong chùm tia và chạy bình tĩnh lại sau khi rơi', () => {
    const person: Person = { id: 'p2', name: 'Trần Thị Rơi', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 2, 1000);

    // Vùng vẫy trong chùm tia
    sprite.setStrugglingFloating(true);
    expect(sprite.isStrugglingFloating).toBe(true);

    // Chạy bình tĩnh lại sau khi rơi
    sprite.startCalmingRun(1500);
    expect(sprite.calmingRunTimer).toBe(1500);
    expect(sprite.isPanicking).toBe(true);

    // Sau khi hết thời gian đếm ngược thì bình tĩnh lại
    sprite.update(100, 1000);
    expect(sprite.calmingRunTimer).toBe(0);
    expect(sprite.isPanicking).toBe(false);
  });

  it('C2: Gag nam có ít nhất 4 biến thể tư thế che quần đùi cuống cuồng và đỏ mặt', () => {
    const person: Person = { id: 'm1', name: 'Lê Văn Ngượng', gender: 'nam', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 3, 1000);

    const variants = ['cover_front', 'hunch_cover', 'turn_sideways', 'run_and_cover'] as const;

    // Thử nghiệm từng biến thể tư thế che
    for (const variant of variants) {
      sprite.detachPants(0x98e4d6, variant);
      expect(sprite.maleGagPose).toBe(variant);
      expect(sprite.built.bottomsContainer.visible).toBe(false);
      // Khôi phục lại để test biến thể tiếp theo
      sprite.built.bottomsContainer.visible = true;
    }
  });

  it('C3: Gag nữ có động tác ghì/giữ váy, Gag khác có giơ tay chụp mũ, và Custom Avatar không bị tuột đồ', () => {
    const parent = new Container();
    const gagManager = new UFOGagManager(parent);

    // 1. Nhân vật Nữ
    const female: Person = { id: 'f1', name: 'Hoàng Thị Váy', gender: 'nu', alive: true, weight: 1 };
    const femaleSprite = new PersonSprite(female, false, 4, 1000);

    // 2. Nhân vật Khác
    const other: Person = { id: 'o1', name: 'Alex Mũ Bay', gender: 'khac', alive: true, weight: 1 };
    const otherSprite = new PersonSprite(other, false, 5, 1000);

    // 3. Nhân vật Custom Avatar
    const customPerson: Person = {
      id: 'c1',
      name: 'Bò Chăm Chỉ',
      gender: 'nam',
      alive: true,
      weight: 1,
      avatar: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    };
    const customSprite = new PersonSprite(customPerson, false, 6, 1000);

    gagManager.triggerGagsForSprites([femaleSprite, otherSprite, customSprite], true);

    // Nữ: Kích hoạt ghì giữ váy
    expect(femaleSprite.femaleHoldingSkirt).toBe(true);

    // Khác: Kích hoạt giơ tay chụp đồ bay
    expect(otherSprite.neutralCatchingItem).toBe(true);

    // Custom avatar: Không bị tuột đồ
    expect(customSprite.maleGagPose).toBeNull();

    gagManager.destroy();
    parent.destroy();
  });
});
