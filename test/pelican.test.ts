import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { pelicanMode } from '../src/modes/pelican';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 6 — Mode Bồ Nông (Pelican Mode)', () => {
  beforeEach(() => {
    modeRegistry.register(pelicanMode);
  });

  it('1. Đăng ký plugin pelicanMode hợp chuẩn PickMode trong modeRegistry', () => {
    const mode = modeRegistry.get('pelican');
    expect(mode).toBeDefined();
    expect(mode?.id).toBe('pelican');
    expect(mode?.name).toBe('Bồ Nông');
    expect(mode?.weight).toBe(5);
    expect(typeof mode?.run).toBe('function');

    const all = modeRegistry.getAll();
    expect(all.some((m) => m.id === 'pelican')).toBe(true);
  });

  it('2. Khởi tạo PelicanActor với các bộ phận vector nguyên bản chuẩn chỉnh', () => {
    const pelican = new PelicanActor();
    expect(pelican).toBeDefined();
    expect(pelican.pouchLevel).toBe(0);
    expect(pelican.swallowedVictims).toHaveLength(0);

    // Diễn hoạt vỗ cánh không lỗi
    expect(() => pelican.renderWings(0.5)).not.toThrow();

    // Mở mỏ há to
    pelican.beakOpenRatio = 0.8;
    expect(() => pelican.updateBeakAndPouch()).not.toThrow();

    pelican.destroy();
  });

  it('3. Nuốt người vào bọc mỏ và bọc mỏ phồng to dần (Pouch Expansion)', () => {
    const pelican = new PelicanActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const p2: Person = { id: 'p-2', name: 'Hoàng Nam', gender: 'nam', alive: true, weight: 1 };

    const s1 = new PersonSprite(p1, false, 0, 1000);
    const s2 = new PersonSprite(p2, false, 0, 1000);

    // Nuốt người thứ 1
    pelican.swallowPerson(s1);
    expect(pelican.pouchLevel).toBe(1);
    expect(pelican.swallowedVictims).toHaveLength(1);
    expect(pelican.swallowedVictims[0]?.name).toBe('Ngọc Mai');

    // Nuốt người thứ 2: túi mỏ phồng to thêm
    pelican.swallowPerson(s2);
    expect(pelican.pouchLevel).toBe(2);
    expect(pelican.swallowedVictims).toHaveLength(2);
    expect(pelican.swallowedVictims[1]?.name).toBe('Hoàng Nam');

    // Nhả người ra an toàn
    const released = pelican.regurgitate();
    expect(released).toHaveLength(2);
    expect(pelican.swallowedVictims).toHaveLength(0);
    expect(pelican.pouchLevel).toBe(0);

    pelican.destroy();
    s1.destroy();
    s2.destroy();
  });

  it('4. Các hàm âm thanh đặc thù của Mode Bồ Nông', () => {
    expect(typeof soundEffects.playFlapWings).toBe('function');
    expect(typeof soundEffects.playSwoop).toBe('function');
    expect(typeof soundEffects.playPelicanGulp).toBe('function');
    expect(typeof soundEffects.playPelicanSpit).toBe('function');

    expect(() => {
      soundEffects.playFlapWings();
      soundEffects.playSwoop();
      soundEffects.playPelicanGulp();
      soundEffects.playPelicanSpit();
    }).not.toThrow();
  });

  it('5. Diễn hoạt lượt bốc pelicanMode.run hoàn tất mượt mà không lỗi', async () => {
    let progressCalls = 0;
    const mockCtx: PickModeContext = {
      container: {} as any,
      config: {
        picksPerRound: 2,
        removeAfterPick: true,
        modeSelection: 'pelican',
        modeWeights: { pelican: 5 },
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

    await expect(pelicanMode.run(mockCtx, chosen)).resolves.toBeUndefined();
    expect(progressCalls).toBeGreaterThan(0);
  });
});
