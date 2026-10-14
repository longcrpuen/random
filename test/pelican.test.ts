import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { pelicanMode } from '../src/modes/pelican';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 3c & 6 — Mode Bồ Nông (Pelican Mode)', () => {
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

  it('2. Khởi tạo PelicanActor với sải cánh phóng to 50-60% chiều rộng màn hình', () => {
    const pelican = new PelicanActor();
    expect(pelican).toBeDefined();
    expect(pelican.pouchLevel).toBe(0);
    expect(pelican.swallowedVictims).toHaveLength(0);

    // Kiểm tra sải cánh cơ sở
    expect(pelican.baseWingspan).toBe(260);

    // Phóng to sải cánh theo màn hình 1000px -> 550px (55% màn hình)
    const screenWidth = 1000;
    const targetSpan = Math.round(screenWidth * 0.55);
    pelican.setTargetWingspan(targetSpan);

    const actualSpan = pelican.getWingspan();
    expect(actualSpan).toBeGreaterThanOrEqual(screenWidth * 0.50);
    expect(actualSpan).toBeLessThanOrEqual(screenWidth * 0.60);

    // Diễn hoạt vỗ cánh và đóng mở mỏ không lỗi
    expect(() => pelican.renderWings(0.5)).not.toThrow();
    pelican.beakOpenRatio = 0.8;
    expect(() => pelican.updateBeakAndPouch()).not.toThrow();

    pelican.destroy();
  });

  it('3. Nuốt người vào bọc mỏ, bọc mỏ phồng to dần (Pouch Expansion) và rung nảy', () => {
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
    expect(pelican.pouchJiggle).toBe(1.0);

    // Nuốt người thứ 2: túi mỏ phồng to thêm
    pelican.swallowPerson(s2);
    expect(pelican.pouchLevel).toBe(2);
    expect(pelican.swallowedVictims).toHaveLength(2);
    expect(pelican.swallowedVictims[1]?.name).toBe('Hoàng Nam');

    // Cập nhật dao động nhún nảy
    pelican.updateFlight(1.0);
    expect(pelican.pouchJiggle).toBeLessThan(1.0);

    // Nhả người ra an toàn
    const released = pelican.regurgitate();
    expect(released).toHaveLength(2);
    expect(pelican.swallowedVictims).toHaveLength(0);
    expect(pelican.pouchLevel).toBe(0);
    expect(pelican.beakOpenRatio).toBe(1.0);

    pelican.destroy();
    s1.destroy();
    s2.destroy();
  });

  it('4. Hỗ trợ nuốt nhân vật custom avatar (bò/thú cưng) vào bọc mỏ', () => {
    const pelican = new PelicanActor();
    const cowPerson: Person = {
      id: 'cow-1',
      name: 'Bò Béo Cute',
      gender: 'khac',
      alive: true,
      weight: 1,
      avatar: 'data:image/svg+xml;utf8,<svg></svg>',
    };

    const cowSprite = new PersonSprite(cowPerson, false, 42, 1000);
    pelican.swallowPerson(cowSprite);

    expect(pelican.pouchLevel).toBe(1);
    expect(pelican.swallowedVictims[0]?.name).toBe('Bò Béo Cute');

    const released = pelican.regurgitate();
    expect(released).toHaveLength(1);
    expect(released[0]?.sprite).toBe(cowSprite);

    pelican.destroy();
    cowSprite.destroy();
  });

  it('5. Các hiệu ứng âm thanh qua Audio API (pelican_swoop, pelican_gulp, result_pop)', () => {
    expect(() => {
      audio.play('pelican_swoop');
      audio.play('pelican_gulp');
      audio.play('result_pop');
    }).not.toThrow();

    // Giữ tương thích các hàm âm thanh legacy trong soundEffects
    expect(typeof soundEffects.playFlapWings).toBe('function');
    expect(typeof soundEffects.playSwoop).toBe('function');
    expect(typeof soundEffects.playPelicanGulp).toBe('function');
    expect(typeof soundEffects.playPelicanSpit).toBe('function');
  });

  it('6. Diễn hoạt lượt bốc pelicanMode.run hoàn tất mượt mà không lỗi với N=2', async () => {
    let progressCalls = 0;
    const mockCtx: PickModeContext = {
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
      reportProgress: () => {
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

  it('7. Diễn hoạt lượt bốc pelicanMode.run chạy mượt mà với N lớn (N=5 và N=15)', async () => {
    const mockCtx: PickModeContext = {
      config: {
        picksPerRound: 15,
        removeAfterPick: false,
        modeSelection: 'pelican',
        modeWeights: { pelican: 5 },
        fillerCount: 20,
        dramaLevel: 'thap',
        soundOn: false,
        reducedEffects: true,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 2,
      reportProgress: () => {},
    };

    const chosen5: Person[] = Array.from({ length: 5 }, (_, i) => ({
      id: `p-${i}`,
      name: `Bạn ${i}`,
      gender: i % 2 === 0 ? 'nu' : 'nam',
      alive: true,
      weight: 1,
    }));

    const chosen15: Person[] = Array.from({ length: 15 }, (_, i) => ({
      id: `p15-${i}`,
      name: `Người ${i}`,
      gender: 'khac',
      alive: true,
      weight: 1,
    }));

    await expect(pelicanMode.run(mockCtx, chosen5)).resolves.toBeUndefined();
    await expect(pelicanMode.run(mockCtx, chosen15)).resolves.toBeUndefined();
  });
});
