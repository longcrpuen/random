import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { tsunamiMode } from '../src/modes/tsunami';
import { TsunamiWaveActor } from '../src/modes/tsunami/wave-actor';
import { UnderwaterEnvironment } from '../src/modes/tsunami/underwater';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 5 — Mode Sóng Thần (Tsunami Mode)', () => {
  beforeEach(() => {
    modeRegistry.register(tsunamiMode);
  });

  it('1. Đăng ký plugin tsunamiMode hợp chuẩn PickMode trong modeRegistry', () => {
    const mode = modeRegistry.get('tsunami');
    expect(mode).toBeDefined();
    expect(mode?.id).toBe('tsunami');
    expect(mode?.name).toBe('Sóng Thần');
    expect(mode?.weight).toBe(5);
    expect(typeof mode?.run).toBe('function');

    const all = modeRegistry.getAll();
    expect(all.some((m) => m.id === 'tsunami')).toBe(true);
  });

  it('2. Hoạt cảnh sóng vector đa tầng của TsunamiWaveActor', () => {
    const wave = new TsunamiWaveActor();

    // Khởi đầu sóng ở ngoài mép phải
    wave.updateWave(0.0, 1000, 700, 420);
    expect(wave.waveFrontX).toBeGreaterThan(1000);

    // Giữa chừng: sóng tràn vào giữa phố
    wave.updateWave(0.5, 1000, 700, 420);
    expect(wave.waveFrontX).toBeLessThan(1000);
    expect(wave.currentHeight).toBeGreaterThan(0);

    // Nước rút dần
    expect(() => wave.updateWithdraw(0.5, 1000, 700)).not.toThrow();
    wave.destroy();
  });

  it('3. Môi trường dưới nước UnderwaterEnvironment với caustics, cá và bọt khí', () => {
    const env = new UnderwaterEnvironment();
    env.resize(1024, 768);

    // Diễn hoạt cập nhật không lỗi
    expect(() => env.update(1.0, 1024, 768)).not.toThrow();
    env.destroy();
  });

  it('4. Quả bong bóng khí khổng lồ AirBubbleActor bọc người và hiệu ứng pop', () => {
    const bubble = new AirBubbleActor('Ngọc Mai');
    expect(bubble.personName).toBe('Ngọc Mai');
    expect(bubble.isPopped).toBe(false);

    // Gắn nhân vật vào trong bóng
    const person: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);

    bubble.attachPerson(sprite);
    expect(bubble.attachedSprite).toBe(sprite);

    // Dao động dập dềnh
    bubble.targetX = 500;
    bubble.targetY = 300;
    bubble.updatePhysics(1.0);
    expect(bubble.y).toBeGreaterThan(0);

    // Hiệu ứng nổ bóng POP!
    bubble.pop();
    expect(bubble.isPopped).toBe(true);

    bubble.destroy();
  });

  it('5. Diễn hoạt lượt bốc tsunamiMode.run hoàn tất mượt mà không lỗi', async () => {
    const mockCtx: PickModeContext = {
      container: {} as any,
      config: {
        picksPerRound: 2,
        removeAfterPick: true,
        modeSelection: 'tsunami',
        modeWeights: { tsunami: 5 },
        fillerCount: 15,
        dramaLevel: 'vua',
        soundOn: false,
        reducedEffects: false,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: (_stage, _pct) => {},
    };

    const chosen: Person[] = [
      { id: 'p1', name: 'Bạn Một', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Bạn Hai', gender: 'nam', alive: true, weight: 1 },
    ];

    await expect(tsunamiMode.run(mockCtx, chosen)).resolves.not.toThrow();
  });

  it('6. Các hiệu ứng âm thanh Web Audio của Sóng Thần hoạt động an toàn', () => {
    expect(() => soundEffects.playCuteSiren()).not.toThrow();
    expect(() => soundEffects.playWaveRush()).not.toThrow();
    expect(() => soundEffects.playUnderwaterBubbles()).not.toThrow();
    expect(() => soundEffects.playBubblePop()).not.toThrow();
  });
});
