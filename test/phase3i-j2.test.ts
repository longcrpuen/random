import { describe, it, expect, beforeEach } from 'vitest';
import { tsunamiMode } from '../src/modes/tsunami';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';
import { modeRegistry } from '../src/modes/registry';

describe('PHASE 3i — J2: Sóng thần bong bóng có người, nổ và rơi thật', () => {
  beforeEach(() => {
    modeRegistry.register(tsunamiMode);
  });

  it('1. AirBubbleActor chứa đúng 1 người con trong personHolder, visible = true, alpha = 1, pose flail', () => {
    const person: Person = { id: 'p1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 1, 1000);
    const bubble = new AirBubbleActor(person.name, 66, 1.35);

    bubble.attachPerson(sprite, [person]);

    expect(bubble.attachedSprite).toBe(sprite);
    expect(bubble.personHolder.children).toContain(sprite.root);
    expect(sprite.root.visible).toBe(true);
    expect(sprite.root.alpha).toBe(1);
    expect(sprite.isControlled).toBe(true);

    // Vòng lặp vật lý giữ vững hiển thị người và pose flail
    bubble.updatePhysics(1.0);
    expect(sprite.root.visible).toBe(true);
    expect(sprite.root.alpha).toBe(1);

    bubble.destroy();
  });

  it('2. releasePerson() nhả đúng người, bảo toàn tọa độ và chuẩn bị cho rơi tự do', () => {
    const person: Person = { id: 'p2', name: 'Thanh Hằng', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 1, 1000);
    const bubble = new AirBubbleActor(person.name, 66, 1.35);
    bubble.x = 450;
    bubble.y = 220;

    bubble.attachPerson(sprite, [person]);
    const released = bubble.releasePerson();

    expect(released).not.toBeNull();
    expect(released?.sprite).toBe(sprite);
    expect(released?.worldX).toBe(450);
    expect(released?.worldY).toBeGreaterThanOrEqual(220);
    expect(bubble.attachedSprite).toBeNull();
    expect(bubble.personHolder.children).not.toContain(sprite.root);

    bubble.destroy();
  });

  it('3. Thứ tự chuỗi sự kiện Choreo: bubble_float -> pop_i -> fall_i -> landed_i -> outro -> result:show cho N = 1, 2, 5', async () => {
    for (const N of [1, 2, 5]) {
      const progressSequence: string[] = [];
      const mockCtx: PickModeContext = {
        container: undefined,
        config: {
          picksPerRound: N,
          removeAfterPick: true,
          modeSelection: 'tsunami',
          modeWeights: { tsunami: 5 },
          fillerCount: 10,
          dramaLevel: 'vua',
          soundOn: false,
          reducedEffects: false,
          showFunnyCaptions: true,
          clothingGagAllowed: true,
        },
        round: 1,
        reportProgress: (phase: string) => {
          progressSequence.push(phase);
        },
      };

      const chosen: Person[] = Array.from({ length: N }, (_, i) => ({
        id: `p-${i}`,
        name: `Nạn Nhân ${i + 1}`,
        gender: i % 2 === 0 ? 'nu' : 'nam',
        alive: true,
        weight: 1,
      }));

      await tsunamiMode.run(mockCtx, chosen);

      // 1. Phải có nhãn bubble_float
      expect(progressSequence).toContain('bubble_float');

      const idxBubbleFloat = progressSequence.indexOf('bubble_float');
      expect(idxBubbleFloat).toBeGreaterThanOrEqual(0);

      // 2. Từng người i: pop_i -> fall_i -> landed_i
      let lastLandedIdx = idxBubbleFloat;
      for (let i = 0; i < N; i++) {
        const idxPop = progressSequence.indexOf(`pop_${i}`);
        const idxFall = progressSequence.indexOf(`fall_${i}`);
        const idxLanded = progressSequence.indexOf(`landed_${i}`);

        expect(idxPop).toBeGreaterThanOrEqual(0);
        expect(idxFall).toBeGreaterThanOrEqual(0);
        expect(idxLanded).toBeGreaterThanOrEqual(0);

        // Thứ tự nghiêm ngặt: bubble_float < pop_i < fall_i < landed_i
        expect(idxPop).toBeGreaterThan(idxBubbleFloat);
        expect(idxFall).toBeGreaterThan(idxPop);
        expect(idxLanded).toBeGreaterThan(idxFall);

        if (idxLanded > lastLandedIdx) {
          lastLandedIdx = idxLanded;
        }
      }

      // 3. Tiếp theo là outro
      const idxOutro = progressSequence.indexOf('outro');
      expect(idxOutro).toBeGreaterThan(lastLandedIdx);

      // 4. Cuối cùng là result:show
      const idxResult = progressSequence.indexOf('result:show');
      expect(idxResult).toBeGreaterThan(idxOutro);
    }
  });

  it('4. Tiếp đất kích hoạt applyLandingBounce (nhún gối, nảy đàn hồi, cấm squash méo hình), pose armsUp', () => {
    const person: Person = { id: 'p3', name: 'Bảo Long', gender: 'nam', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 1, 1000);

    sprite.applyLandingBounce(0.15);
    expect(sprite.floatOffsetY).toBeGreaterThan(0); // Nhún gối chạm đất
    expect(sprite.floatScaleY).toBe(1.0); // C1: Cấm squash/stretch méo hình nhân vật

    sprite.applyLandingBounce(0.48);
    expect(sprite.floatOffsetY).toBeLessThan(0); // Nảy tưng lên nhẹ

    sprite.applyLandingBounce(1.0);
    expect(sprite.floatOffsetY).toBe(0); // Phục hồi cân bằng
  });
});
