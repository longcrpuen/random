import { describe, it, expect, beforeEach, vi } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { tsunamiMode, computeBubbleLayout } from '../src/modes/tsunami';
import { TsunamiWaveActor, TSUNAMI_COLORS } from '../src/modes/tsunami/wave-actor';
import { UnderwaterEnvironment } from '../src/modes/tsunami/underwater';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 3c — Mode Sóng Thần Nâng Cấp (Tsunami Mode)', () => {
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

  it('2. Hoạt cảnh sóng vector 6 tầng cuộn cong của TsunamiWaveActor', () => {
    const wave = new TsunamiWaveActor();

    // Khởi đầu sóng ở ngoài mép phải
    wave.updateWave(0.0, 1000, 700, 420);
    expect(wave.waveFrontX).toBeGreaterThan(1000);

    // Giữa chừng: sóng dâng cao và tràn vào giữa phố
    wave.updateWave(0.5, 1000, 700, 420);
    expect(wave.waveFrontX).toBeLessThan(1000);
    expect(wave.currentHeight).toBeGreaterThan(0);

    // Kiểm tra các bảng màu pastel hài hòa
    expect(TSUNAMI_COLORS.mainAqua).toBeDefined();
    expect(TSUNAMI_COLORS.foamCream).toBeDefined();
    expect(TSUNAMI_COLORS.deepOcean).toBeDefined();

    // Nước rút dần phẳng lặng
    expect(() => wave.updateWithdraw(0.5, 1000, 700)).not.toThrow();
    expect(() => wave.updateWithdraw(1.0, 1000, 700)).not.toThrow();

    wave.destroy();
  });

  it('3. Môi trường dưới nước UnderwaterEnvironment với caustics, cá, bọt khí và đồ vật trôi', () => {
    const env = new UnderwaterEnvironment();
    env.resize(1024, 768);

    // Diễn hoạt cập nhật môi trường nhiều khung hình không lỗi
    expect(() => env.update(1.0, 1024, 768)).not.toThrow();
    expect(() => env.update(0.5, 1024, 768)).not.toThrow();

    env.destroy();
  });

  it('4. Quả bong bóng khí khổng lồ AirBubbleActor bọc người: người là con trực tiếp, highlight đè lên', () => {
    const bubble = new AirBubbleActor('Ngọc Mai', 70);
    expect(bubble.personName).toBe('Ngọc Mai');
    expect(bubble.bubbleRadius).toBe(70);
    expect(bubble.isPopped).toBe(false);

    // Gắn nhân vật chuẩn vào trong bóng
    const person: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);

    bubble.attachPerson(sprite);
    expect(bubble.attachedSprite).toBe(sprite);
    // Sprite phải là con trực tiếp của personHolder
    expect(bubble.personHolder.children.includes(sprite.root)).toBe(true);

    // Kiểm tra cấu trúc phân lớp: personHolder nằm TRƯỚC frontG và highlightG
    const children = bubble.children;
    const personIndex = children.indexOf(bubble.personHolder);
    const frontIndex = children.indexOf(bubble.frontGraphic);
    const highlightIndex = children.indexOf(bubble.highlightGraphic);

    expect(personIndex).toBeGreaterThan(-1);
    expect(frontIndex).toBeGreaterThan(personIndex);
    expect(highlightIndex).toBeGreaterThan(personIndex);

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

  it('5. AirBubbleActor hỗ trợ vừa vặn cả nhân vật Custom Avatar (Bò)', () => {
    const bubble = new AirBubbleActor('Bé Bò', 65);
    const cowPerson: Person = {
      id: 'cow-1',
      name: 'Bé Bò',
      gender: 'khac',
      avatar: 'cow',
      alive: true,
      weight: 1,
    };
    const cowSprite = new PersonSprite(cowPerson, false, 1, 1000);

    bubble.attachPerson(cowSprite);
    expect(bubble.attachedSprite).toBe(cowSprite);
    expect(bubble.personHolder.children.includes(cowSprite.root)).toBe(true);

    // Update physics duy trì vị trí chuẩn
    bubble.updatePhysics(1.0);
    expect(cowSprite.root.position.x).toBe(0);

    bubble.destroy();
  });

  it('6. Thuật toán computeBubbleLayout sắp xếp không đè nhau cho N = 1, 2, 5, 15, 20', () => {
    const testCases = [1, 2, 5, 15, 20];
    const screenWidth = 1200;
    const screenHeight = 800;
    const groundY = 480;

    for (const N of testCases) {
      const slots = computeBubbleLayout(N, screenWidth, screenHeight, groundY);
      expect(slots.length).toBe(N);

      // Kiểm tra mọi cặp quả bóng không bao giờ giao nhau (khoảng cách tâm >= 2 * bán kính)
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const b1 = slots[i]!;
          const b2 = slots[j]!;
          const dist = Math.hypot(b1.targetX - b2.targetX, b1.targetY - b2.targetY);
          const minAllowedDist = (b1.radius + b2.radius) * 0.95; // Cho phép sai số tối đa 5% viền
          expect(dist).toBeGreaterThanOrEqual(minAllowedDist);
        }
      }

      // Kiểm tra tất cả bóng nằm trong giới hạn màn hình
      for (const slot of slots) {
        expect(slot.targetX - slot.radius).toBeGreaterThanOrEqual(0);
        expect(slot.targetX + slot.radius).toBeLessThanOrEqual(screenWidth);
        expect(slot.targetY - slot.radius).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('7. Diễn hoạt lượt bốc tsunamiMode.run hoàn tất mượt mà không lỗi (mock context)', async () => {
    const progressReports: string[] = [];
    const mockCtx: PickModeContext = {
      container: undefined,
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
      reportProgress: (phase: string) => {
        progressReports.push(phase);
      },
    };

    const chosen: Person[] = [
      { id: 'p1', name: 'Bạn Một', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Bạn Hai', gender: 'nam', alive: true, weight: 1 },
    ];

    await expect(tsunamiMode.run(mockCtx, chosen)).resolves.not.toThrow();
    expect(progressReports).toContain('bao_hieu');
    expect(progressReports).toContain('song_up');
    expect(progressReports).toContain('hoan_tat');
  });

  it('8. Các hiệu ứng âm thanh Audio API cho Sóng Thần hoạt động an toàn', () => {
    const spyPlay = vi.spyOn(audio, 'play');
    const spyLoop = vi.spyOn(audio, 'loop');
    const spyStop = vi.spyOn(audio, 'stop');

    audio.play('wave_warning');
    expect(spyPlay).toHaveBeenCalledWith('wave_warning');

    audio.play('wave_crash');
    expect(spyPlay).toHaveBeenCalledWith('wave_crash');

    audio.loop('underwater_loop');
    expect(spyLoop).toHaveBeenCalledWith('underwater_loop');

    audio.play('bubble_pop');
    expect(spyPlay).toHaveBeenCalledWith('bubble_pop');

    audio.stop('underwater_loop');
    expect(spyStop).toHaveBeenCalledWith('underwater_loop');

    // Các hàm soundEffects nguyên bản vẫn hoạt động an toàn
    expect(() => soundEffects.playCuteSiren()).not.toThrow();
    expect(() => soundEffects.playWaveRush()).not.toThrow();
    expect(() => soundEffects.playUnderwaterBubbles()).not.toThrow();
    expect(() => soundEffects.playBubblePop()).not.toThrow();
  });
});
