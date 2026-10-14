import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { auraDogMode } from '../src/modes/aura-dog';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
} from '../src/modes/aura-dog/aura-dog-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 6 — Mode Cụ Chó (Aura Dog Mode)', () => {
  beforeEach(() => {
    modeRegistry.register(auraDogMode);
  });

  it('1. Đăng ký plugin auraDogMode hợp chuẩn PickMode trong modeRegistry', () => {
    const mode = modeRegistry.get('aura-dog');
    expect(mode).toBeDefined();
    expect(mode?.id).toBe('aura-dog');
    expect(mode?.name).toBe('Cụ Chó');
    expect(mode?.weight).toBe(5);
    expect(typeof mode?.run).toBe('function');

    const all = modeRegistry.getAll();
    expect(all.some((m) => m.id === 'aura-dog')).toBe(true);
  });

  it('2. Khởi tạo AuraDogActor với nón lá Việt Nam và hằng số cấu hình nón', () => {
    expect(DEFAULT_HEADWEAR_TYPE).toBe('non_la');

    const dog = new AuraDogActor('non_la');
    expect(dog).toBeDefined();
    expect(dog.headwearType).toBe('non_la');

    // Chuyển đổi nón dễ dàng
    dog.headwearType = 'farmer_hat';
    expect(() => dog.renderHeadwear()).not.toThrow();

    dog.destroy();
  });

  it('3. Diễn hoạt hào quang xoay tròn và bay lơ lửng không chạm đất', () => {
    const dog = new AuraDogActor();

    // Hào quang tỏa sáng xoay tròn
    expect(() => dog.updateAura(1.5)).not.toThrow();
    expect(dog.auraRotation).toBeGreaterThan(0);

    // Bay bồng bềnh chân không chạm đất (hoverOffset khác 0)
    expect(() => dog.updateHover(2.0)).not.toThrow();
    expect(dog.hoverOffset).toBeLessThan(0); // Lơ lửng trên không

    // Gõ gậy chấn động
    expect(() => dog.triggerStaffTapWave(0.5)).not.toThrow();

    // Gật đầu
    dog.nodSage();
    expect(dog.nodAngle).toBeGreaterThan(0);

    dog.destroy();
  });

  it('4. Hút nạn nhân vào bao tải thần và bao tải phồng to dần', () => {
    const dog = new AuraDogActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const s1 = new PersonSprite(p1, false, 0, 1000);

    expect(dog.absorbedCount).toBe(0);

    // Hút nạn nhân
    dog.absorbVictim(s1);
    expect(dog.absorbedCount).toBe(1);
    expect(dog.sackBulge).toBe(1.0);
    expect(s1.root.visible).toBe(false);

    dog.destroy();
    s1.destroy();
  });

  it('5. Các hàm âm thanh đặc thù của Mode Cụ Chó', () => {
    expect(typeof soundEffects.playMysticAura).toBe('function');
    expect(typeof soundEffects.playStaffTap).toBe('function');
    expect(typeof soundEffects.playMagicVortex).toBe('function');

    expect(() => {
      soundEffects.playMysticAura();
      soundEffects.playStaffTap();
      soundEffects.playMagicVortex();
    }).not.toThrow();
  });

  it('6. Diễn hoạt lượt bốc auraDogMode.run hoàn tất mượt mà không lỗi', async () => {
    let progressCalls = 0;
    const mockCtx: PickModeContext = {
      container: {} as any,
      config: {
        picksPerRound: 2,
        removeAfterPick: true,
        modeSelection: 'aura-dog',
        modeWeights: { 'aura-dog': 5 },
        fillerCount: 15,
        dramaLevel: 'vua',
        soundOn: false,
        reducedEffects: false,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: (_stage, _pct) => {
        progressCalls++;
      },
    };

    const chosen: Person[] = [
      { id: 'p1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Hoàng Nam', gender: 'nam', alive: true, weight: 1 },
    ];

    await expect(auraDogMode.run(mockCtx, chosen)).resolves.toBeUndefined();
    expect(progressCalls).toBeGreaterThan(0);
  });
});
