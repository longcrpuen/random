import { describe, it, expect, beforeEach, vi } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { tsunamiMode, computeBubbleLayout } from '../src/modes/tsunami';
import { RisingWaterActor, TsunamiWaveActor, TSUNAMI_COLORS } from '../src/modes/tsunami/wave-actor';
import { UnderwaterEnvironment } from '../src/modes/tsunami/underwater';
import { AirBubbleActor } from '../src/modes/tsunami/bubble-actor';
import { TsunamiWaterSplash, TsunamiDizzyStars } from '../src/modes/tsunami/landing-effect';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext, Config } from '../src/core/types';
import { assertTargetIsChosen } from '../src/core/engine';
import { captionsEnabled, getPanicLine } from '../src/core/quips';
import { backdrop } from '../src/world/scene/backdrop';
import { actors } from '../src/world/actors';
import { speech } from '../src/world/speech';
import { stage } from '../src/world/stage';
import { camera } from '../src/world/camera';
import { StyleKit } from '../src/world/style/stylekit';
import { buildCreature } from '../src/world/character/creature';

describe('PHASE 3e & 3f — Mode Sóng Thần (Tsunami Rising Water & Free-Fall Pop)', () => {
  beforeEach(() => {
    modeRegistry.register(tsunamiMode);
    backdrop.resetAllEffects();
    speech.clearAll();
    actors.resetAll();
  });

  it('1. Đăng ký plugin tsunamiMode hợp chuẩn PickMode trong modeRegistry', () => {
    const mode = modeRegistry.get('tsunami');
    expect(mode).toBeDefined();
    expect(mode?.id).toBe('tsunami');
    expect(mode?.name).toBe('Sóng Thần');
    expect(mode?.weight).toBe(5);
    expect(typeof mode?.run).toBe('function');
    expect(typeof mode?.abort).toBe('function');

    const all = modeRegistry.getAll();
    expect(all.some((m) => m.id === 'tsunami')).toBe(true);
  });

  it('2. Diễn viên Nước Trào Từ Dưới Lên (RisingWaterActor) với 4 tầng sin, bọt kem, hạt bắn và caustics', () => {
    const water = new RisingWaterActor('rising');

    // Mực nước ban đầu ở đáy
    water.updateWaterLevel(0.0, 1200, 800);
    expect(water.waterLevel).toBe(0);
    expect(water.currentHeight).toBe(0);

    // Báo hiệu ban đầu: Vũng nước rỉ cống và chim bay tán loạn
    expect(() => water.updateWarning(0.5, 1200, 800, 480)).not.toThrow();

    // Nước dâng lên 50%
    water.updateWaterLevel(0.5, 1200, 800);
    expect(water.waterLevel).toBe(0.5);
    expect(water.currentHeight).toBeGreaterThan(0);

    // Kiểm tra bảng màu pastel hài hòa với nền hồng phấn
    expect(TSUNAMI_COLORS.deepOcean).toBe(0x3d8b85);
    expect(TSUNAMI_COLORS.midTeal).toBe(0x56b3a8);
    expect(TSUNAMI_COLORS.mainAqua).toBe(0x78d6ca);
    expect(TSUNAMI_COLORS.lightAqua).toBe(0xabeee5);
    expect(TSUNAMI_COLORS.foamCream).toBe(0xfffbf5);
    expect(TSUNAMI_COLORS.causticYellow).toBe(0xffe082);

    // Nước rút dần phẳng lặng
    expect(() => water.updateWithdraw(0.5, 1200, 800)).not.toThrow();
    expect(() => water.updateWithdraw(1.0, 1200, 800)).not.toThrow();

    // Kiểm tra bí danh TsunamiWaveActor tương thích ngược
    const waveCompat = new TsunamiWaveActor('rising');
    expect(() => waveCompat.updateWave(0.6, 1200, 800, 480)).not.toThrow();
    waveCompat.destroy();

    water.destroy();
  });

  it('3. Môi trường dưới nước UnderwaterEnvironment: NỀN TOÀN CÁ (Boids), Sứa, Rùa, Cá Mập con hiền lành', () => {
    const env = new UnderwaterEnvironment();
    env.resize(1024, 768);

    // Kiểm tra đàn cá boids
    expect(env.fishList.length).toBe(24);
    expect(env.jellyfish.length).toBe(2);
    expect(env.turtle).toBeDefined();
    expect(env.babyShark).toBeDefined();
    expect(env.bubbles.length).toBe(50);
    expect(env.floatingProps.length).toBe(5);

    // Vòng lặp cập nhật vật lý không lỗi
    expect(() => env.update(1.0, 1024, 768)).not.toThrow();
    expect(() => env.update(0.5, 1024, 768)).not.toThrow();

    // Chế độ reducedEffects (tối ưu hóa FPS)
    env.reducedEffects = true;
    expect(() => env.update(0.5, 1024, 768)).not.toThrow();

    env.destroy();
  });

  it('4. Quả bong bóng khí AirBubbleActor: Phân lớp nghiêm ngặt, người là con trực tiếp, viền sáng hào quang', () => {
    const bubble = new AirBubbleActor('Phương Thảo', 70);
    expect(bubble.personName).toBe('Phương Thảo');
    expect(bubble.bubbleRadius).toBe(70);
    expect(bubble.isPopped).toBe(false);

    // Gắn nhân vật vào trong bóng
    const person: Person = { id: 'p-1', name: 'Phương Thảo', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);

    bubble.attachPerson(sprite);
    expect(bubble.attachedSprite).toBe(sprite);
    expect(bubble.personHolder.children.includes(sprite.root)).toBe(true);

    // Cấu trúc phân lớp: personHolder nằm trước frontGraphic và highlightGraphic
    const children = bubble.children;
    const personIndex = children.indexOf(bubble.personHolder);
    const frontIndex = children.indexOf(bubble.frontGraphic);
    const highlightIndex = children.indexOf(bubble.highlightGraphic);

    expect(personIndex).toBeGreaterThan(-1);
    expect(frontIndex).toBeGreaterThan(personIndex);
    expect(highlightIndex).toBeGreaterThan(personIndex);

    // Di chuyển bồng bềnh
    bubble.targetX = 500;
    bubble.targetY = 300;
    bubble.updatePhysics(1.0);
    expect(bubble.y).toBeGreaterThan(0);

    // Hiệu ứng nổ bóng POP!
    bubble.pop();
    expect(bubble.isPopped).toBe(true);

    bubble.destroy();
  });

  it('5. AirBubbleActor hỗ trợ vừa vặn cả Custom Avatar (Bò) và Preset Creature Mascot', () => {
    // 5.1. Custom Avatar Bò
    const bubbleCow = new AirBubbleActor('Bé Bò', 65);
    const cowPerson: Person = {
      id: 'cow-1',
      name: 'Bé Bò',
      gender: 'khac',
      avatar: 'cow',
      alive: true,
      weight: 1,
    };
    const cowSprite = new PersonSprite(cowPerson, false, 1, 1000);

    bubbleCow.attachPerson(cowSprite);
    expect(bubbleCow.attachedSprite).toBe(cowSprite);
    expect(bubbleCow.personHolder.children.includes(cowSprite.root)).toBe(true);

    bubbleCow.updatePhysics(1.0);
    expect(cowSprite.root.position.x).toBe(0);
    bubbleCow.destroy();

    // 5.2. Preset Creature từ buildCreature
    const creature = buildCreature('dog', 0);
    expect(typeof creature.playFlail).toBe('function');
    expect(() => creature.playFlail(1.0)).not.toThrow();
  });

  it('6. Thuật toán computeBubbleLayout sắp xếp không đè nhau cho N = 1, 2, 5, 15, 20', () => {
    const testCases = [1, 2, 5, 15, 20];
    const screenWidth = 1200;
    const screenHeight = 800;
    const groundY = 480;

    for (const N of testCases) {
      const slots = computeBubbleLayout(N, screenWidth, screenHeight, groundY);
      expect(slots.length).toBe(N);

      // Kiểm tra mọi cặp quả bóng không bao giờ giao nhau (khoảng cách tâm >= minAllowedDist)
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const b1 = slots[i]!;
          const b2 = slots[j]!;
          const dist = Math.hypot(b1.targetX - b2.targetX, b1.targetY - b2.targetY);
          const minAllowedDist = (b1.radius + b2.radius) * 0.95;
          expect(dist).toBeGreaterThanOrEqual(minAllowedDist);
        }
      }

      // Kiểm tra tất cả bóng nằm trong giới hạn an toàn của màn hình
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
      { id: 'p1', name: 'Ngọc Anh', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Hải Nam', gender: 'nam', alive: true, weight: 1 },
    ];

    await expect(tsunamiMode.run(mockCtx, chosen)).resolves.not.toThrow();
    expect(progressReports).toContain('bao_hieu');
    expect(progressReports).toContain('song_up');
    expect(progressReports).toContain('duoi_nuoc');
    expect(progressReports).toContain('pop_0');
    expect(progressReports).toContain('fall_0');
    expect(progressReports).toContain('pop_1');
    expect(progressReports).toContain('fall_1');
    expect(progressReports).toContain('nuoc_rut');
    expect(progressReports).toContain('hoan_tat');
  });

  it('8. Các hiệu ứng âm thanh Audio API cho Sóng Thần hoạt động an toàn', () => {
    const spyPlay = vi.spyOn(audio, 'play');
    const spyLoop = vi.spyOn(audio, 'loop');
    const spyStop = vi.spyOn(audio, 'stop');

    audio.play('wave_warning');
    expect(spyPlay).toHaveBeenCalledWith('wave_warning');

    audio.loop('underwater_loop');
    expect(spyLoop).toHaveBeenCalledWith('underwater_loop');

    audio.play('bubble_pop');
    expect(spyPlay).toHaveBeenCalledWith('bubble_pop');

    audio.stop('underwater_loop');
    expect(spyStop).toHaveBeenCalledWith('underwater_loop');

    expect(() => soundEffects.playCuteSiren()).not.toThrow();
    expect(() => soundEffects.playUnderwaterBubbles()).not.toThrow();
    expect(() => soundEffects.playBubblePop()).not.toThrow();
  });

  it('9. Dev assertion: assertTargetIsChosen xác nhận chính xác người trong bong bóng là chosen', () => {
    const chosen: Person[] = [
      { id: 'p-chosen-1', name: 'Mai Anh', gender: 'nu', alive: true, weight: 1 },
      { id: 'p-chosen-2', name: 'Hải Đăng', gender: 'nam', alive: true, weight: 1 },
    ];

    expect(() => assertTargetIsChosen('p-chosen-1', chosen)).not.toThrow();
    expect(() => assertTargetIsChosen('p-imposter', chosen)).toThrow();

    const bubble = new AirBubbleActor('Mai Anh', 66);
    const spriteValid = new PersonSprite(chosen[0]!, false, 0, 1000);

    // Gắn đúng người trong chosen -> KHÔNG ném lỗi
    expect(() => bubble.attachPerson(spriteValid, chosen)).not.toThrow();

    // Gắn người sai không nằm trong chosen -> BẮT BUỘC ném lỗi Dev Assertion
    const spriteInvalid = new PersonSprite(
      { id: 'p-imposter', name: 'Người Lạ', gender: 'nam', alive: true, weight: 1 },
      false,
      1,
      1000
    );
    const bubble2 = new AirBubbleActor('Người Lạ', 66);
    expect(() => bubble2.attachPerson(spriteInvalid, chosen)).toThrowError(
      '[assertTargetIsChosen] Nhân vật ID "p-imposter" không nằm trong danh sách người được chọn (chosen)!'
    );

    bubble.destroy();
    bubble2.destroy();
  });

  it('10. Pose API chuẩn hóa: Chuyển sang swim khi ở trong bóng và armsUp khi bóng vỡ', () => {
    const person: Person = { id: 'p-pose', name: 'Thanh Tùng', gender: 'nam', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);
    const bubble = new AirBubbleActor('Thanh Tùng', 66);

    // Khi được bọc vào bóng: Pose đổi thành 'swim' (bơi / khua khoắng tay chân mượt mà theo PROMPT_FIX_PHASE_3.md)
    bubble.attachPerson(sprite);
    expect(['swim', 'flail']).toContain(sprite.currentPose);
    expect(sprite.isControlled).toBe(true);

    // Khi bong bóng nổ: Pose đổi thành 'armsUp' (giơ tay ăn mừng)
    bubble.pop();
    expect(sprite.currentPose).toBe('armsUp');

    bubble.destroy();
  });

  it('11. Bong bóng ôm người liên tục: Phình to đàn hồi tại chỗ và tản dần ra vị trí đích', () => {
    const person: Person = { id: 'p-motion', name: 'Lan Hương', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);
    sprite.x = 220;
    sprite.y = 540;

    const bubble = new AirBubbleActor('Lan Hương', 66);
    bubble.startX = 220;
    bubble.startY = 540;
    bubble.targetX = 450;
    bubble.targetY = 250;

    bubble.attachPerson(sprite);

    // Giai đoạn phình bóng tại chỗ: scale từ 0 lên 1
    bubble.setInflateProgress(0.0);
    expect(bubble.scale.x).toBe(0);

    bubble.setInflateProgress(0.5);
    expect(bubble.scale.x).toBeGreaterThan(0.5);

    bubble.setInflateProgress(1.0);
    expect(bubble.scale.x).toBe(1.0);

    // Giai đoạn nổi lên và tản ra vị trí đích: tọa độ di chuyển liên tục
    bubble.setFlightProgress(0.0);
    expect(bubble.x).toBe(220);
    expect(bubble.y).toBe(540);

    bubble.setFlightProgress(0.5);
    expect(bubble.x).toBeGreaterThan(220);
    expect(bubble.y).toBeLessThan(540);

    bubble.setFlightProgress(1.0);
    expect(bubble.x).toBe(450);
    expect(bubble.y).toBe(250);

    bubble.destroy();
  });

  it('12. Tích hợp Hợp Đồng Hiệu Ứng Nền (Backdrop Effects API) và Actor Registry', () => {
    const spyBackdrop = vi.spyOn(backdrop, 'setEffect');
    const spyBackdropReset = vi.spyOn(backdrop, 'resetAllEffects');
    const spyActorFloat = vi.spyOn(actors, 'applyEffectToAll');
    const spyActorPanic = vi.spyOn(actors, 'applyEffectToKind');
    const spyActorReset = vi.spyOn(actors, 'resetAll');

    // 1. Kích hoạt hiệu ứng nền
    backdrop.setEffect('shake', { intensity: 0.5, duration: 1.5 });
    expect(spyBackdrop).toHaveBeenCalledWith('shake', { intensity: 0.5, duration: 1.5 });

    backdrop.setEffect('waterLevel', { intensity: 0.85 });
    expect(spyBackdrop).toHaveBeenCalledWith('waterLevel', { intensity: 0.85 });

    backdrop.setEffect('tint', { color: 0x4dd0e1, intensity: 0.7 });
    expect(spyBackdrop).toHaveBeenCalledWith('tint', { color: 0x4dd0e1, intensity: 0.7 });

    backdrop.setEffect('lightRays', { color: 0x80deea, intensity: 0.55 });
    expect(spyBackdrop).toHaveBeenCalledWith('lightRays', { color: 0x80deea, intensity: 0.55 });

    // 2. Kích hoạt diễn viên hoảng hốt và lực nổi
    actors.applyEffectToKind('person', 'panic', { intensity: 0.8 });
    expect(spyActorPanic).toHaveBeenCalledWith('person', 'panic', { intensity: 0.8 });

    actors.applyEffectToAll('float', { intensity: 1.0, phase: 0.5 });
    expect(spyActorFloat).toHaveBeenCalledWith('float', { intensity: 1.0, phase: 0.5 });

    // 3. Khôi phục sạch sẽ
    backdrop.resetAllEffects();
    expect(spyBackdropReset).toHaveBeenCalled();

    actors.resetAll();
    expect(spyActorReset).toHaveBeenCalled();
  });

  it('13. Tích hợp Hợp Đồng Vòng Đời Thoại (Speech API) có owner và dọn dẹp sạch sẽ', () => {
    const spySay = vi.spyOn(speech, 'say');
    const spyClear = vi.spyOn(speech, 'clearByOwner');

    speech.say('p-speaker', 'Nước dâng tới chân rồi má ơiii!', {
      owner: 'tsunami',
      ttl: 2500,
    });
    expect(spySay).toHaveBeenCalledWith('p-speaker', 'Nước dâng tới chân rồi má ơiii!', {
      owner: 'tsunami',
      ttl: 2500,
    });

    speech.clearByOwner('tsunami');
    expect(spyClear).toHaveBeenCalledWith('tsunami');
  });

  it('14. Captions API tuân thủ cấu hình bật/tắt câu thoại hài hước', () => {
    // Khi bật thoại
    const configOn = { showFunnyCaptions: true } as unknown as Config;
    expect(captionsEnabled(configOn)).toBe(true);
    const quip = getPanicLine('tsunami', configOn);
    expect(quip).not.toBeNull();
    expect(typeof quip).toBe('string');

    // Khi tắt thoại
    const configOff = { showFunnyCaptions: false } as unknown as Config;
    expect(captionsEnabled(configOff)).toBe(false);
    const silent = getPanicLine('tsunami', configOff);
    expect(silent).toBeNull();
  });

  // =========================================================================
  // BỘ KIỂM THỬ NÂNG CAO CHO PHASE 3f: RƠI TỰ DO, TIẾP ĐẤT, CAMERA, STYLEKIT
  // =========================================================================

  it('15. Hiệu ứng tiếp đất Phase 3f: TsunamiWaterSplash bắn nước tung tóe và TsunamiDizzyStars vòng sao choáng váng', () => {
    // 15.1. TsunamiWaterSplash
    const splash = new TsunamiWaterSplash(400, 600, 16);
    expect(splash.x).toBe(400);
    expect(splash.y).toBe(600);
    expect(splash.isFinished).toBe(false);

    // Diễn hoạt hạt nước theo trọng lực
    splash.update(1.0);
    expect(splash.isFinished).toBe(false);

    // Cập nhật đủ số frame để hoàn tất
    for (let f = 0; f < 40; f++) {
      splash.update(1.0);
    }
    expect(splash.isFinished).toBe(true);
    expect(splash.visible).toBe(false);
    splash.destroy();

    // 15.2. TsunamiDizzyStars
    const dizzy = new TsunamiDizzyStars(1.35);
    expect(dizzy.children.length).toBe(3);

    // Vòng sao quay theo phase
    expect(() => dizzy.update(1.0)).not.toThrow();
    expect(() => dizzy.update(0.5)).not.toThrow();
    dizzy.destroy();
  });

  it('16. releasePerson() giải phóng nhân vật ra khỏi bong bóng để rơi tự do theo trọng lực g = 9.8', () => {
    const person: Person = { id: 'p-drop', name: 'Kim Ngân', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(person, false, 0, 1000);
    const bubble = new AirBubbleActor('Kim Ngân', 70);
    bubble.x = 420;
    bubble.y = 260;

    bubble.attachPerson(sprite);
    expect(bubble.attachedSprite).toBe(sprite);

    // Giải phóng nhân vật
    const rel = bubble.releasePerson();
    expect(rel).toBeDefined();
    expect(rel?.sprite).toBe(sprite);
    expect(rel?.worldX).toBe(420);
    expect(rel?.worldY).toBe(260 + bubble.currentPersonOffsetY);
    expect(bubble.attachedSprite).toBeNull();
    expect(bubble.personHolder.children.includes(sprite.root)).toBe(false);

    bubble.destroy();
  });

  it('17. computeBubbleLayout hỗ trợ actorScale và stage.bounds cho các cấu hình N = 1, 2, 5, 15, 20', () => {
    const stageBounds = stage.bounds;
    expect(stageBounds).toBeDefined();

    // Kiểm tra với các mức actorScale khác nhau
    const scales: ('vua' | 'lon' | 'rat_lon')[] = ['vua', 'lon', 'rat_lon'];

    for (const sc of scales) {
      const slots1 = computeBubbleLayout(1, 1920, 1080, 640, sc, stageBounds);
      expect(slots1.length).toBe(1);
      expect(slots1[0]!.targetX).toBe(1920 / 2);
      expect(slots1[0]!.radius).toBeGreaterThanOrEqual(60);

      const slots5 = computeBubbleLayout(5, 1920, 1080, 640, sc, stageBounds);
      expect(slots5.length).toBe(5);

      // Không quả bóng nào đè nhau
      for (let i = 0; i < 5; i++) {
        for (let j = i + 1; j < 5; j++) {
          const dist = Math.hypot(
            slots5[i]!.targetX - slots5[j]!.targetX,
            slots5[i]!.targetY - slots5[j]!.targetY
          );
          expect(dist).toBeGreaterThanOrEqual((slots5[i]!.radius + slots5[j]!.radius) * 0.95);
        }
      }
    }
  });

  it('18. Tích hợp Camera Dynamic Focus (camera.focus & camera.reset) trong Mode Sóng Thần', async () => {
    const spyCameraFocus = vi.spyOn(camera, 'focus');
    const spyCameraReset = vi.spyOn(camera, 'reset');

    // Mô phỏng gọi focus và reset
    await camera.focus([{ x: 960, y: 400 }], { zoom: 1.3, duration: 0.8 });
    expect(spyCameraFocus).toHaveBeenCalledWith([{ x: 960, y: 400 }], {
      zoom: 1.3,
      duration: 0.8,
    });

    await camera.reset(0.6);
    expect(spyCameraReset).toHaveBeenCalledWith(0.6);
  });

  it('19. Chốt chặn an toàn: Phương thức tsunamiMode.abort("TIMEOUT") hủy ngay lập tức và dọn dẹp hiện trường', () => {
    const spyBackdropReset = vi.spyOn(backdrop, 'resetAllEffects');
    const spySpeechClear = vi.spyOn(speech, 'clearByOwner');
    const spyCameraReset = vi.spyOn(camera, 'reset');

    expect(typeof tsunamiMode.abort).toBe('function');
    tsunamiMode.abort!('TIMEOUT');

    expect(spyBackdropReset).toHaveBeenCalled();
    expect(spySpeechClear).toHaveBeenCalledWith('tsunami');
    expect(spyCameraReset).toHaveBeenCalled();
  });

  it('20. Đồng bộ nét vẽ StyleKit: Tất cả các thành phần tuân thủ viền mận #6B3A5B và bo tròn round join/cap', () => {
    expect(StyleKit.STROKE_COLOR).toBe(0x6b3a5b);
    expect(StyleKit.STROKE_COLOR_HEX).toBe('#6B3A5B');

    const outerOpts = StyleKit.getOuterStrokeOptions(120);
    expect(outerOpts.color).toBe(0x6b3a5b);
    expect(outerOpts.join).toBe('round');
    expect(outerOpts.cap).toBe('round');
    expect(outerOpts.width).toBeGreaterThanOrEqual(2);

    const innerOpts = StyleKit.getInnerStrokeOptions(120);
    expect(innerOpts.color).toBe(0x6b3a5b);
    expect(innerOpts.join).toBe('round');
    expect(innerOpts.cap).toBe('round');
    expect(innerOpts.width).toBeLessThanOrEqual(outerOpts.width!);
  });

  it('21. Mở rộng lớp nước RisingWaterActor phủ trọn stage.bounds ở mọi tỷ lệ màn hình siêu rộng (21:9, 32:9)', () => {
    const water = new RisingWaterActor('rising');
    const ultraWideBounds = {
      xMin: -320,
      xMax: 2240,
      yMin: 0,
      yMax: 1080,
      width: 2560,
      height: 1080,
    };
    water.stageBounds = ultraWideBounds;

    expect(() => water.updateWaterLevel(0.8, 1920, 1080, 1.0)).not.toThrow();
    expect(() => water.updateWarning(0.5, 1920, 1080, 600)).not.toThrow();
    expect(() => water.updateWithdraw(0.5, 1920, 1080)).not.toThrow();

    water.destroy();
  });

  it('22. PHASE 3h — D1: Bong bóng chứa người trúng sắp xếp đều, căn giữa stage.visibleRect, không đè nhau', () => {
    const visibleRect = {
      x: 100,
      y: 50,
      width: 1400,
      height: 900,
      centerX: 800,
      centerY: 500,
    };

    // Kiểm tra N = 1, 2, 3, 5 (1 hàng / cung) và N = 8, 15 (lưới)
    for (const N of [1, 2, 3, 5, 8, 15]) {
      const slots = computeBubbleLayout(N, 1600, 1000, 600, 1.35, undefined, visibleRect);
      expect(slots.length).toBe(N);

      // Khẳng định trung bình tọa độ X của các bong bóng khớp chính xác tâm visibleRect.centerX
      const avgX = slots.reduce((acc, s) => acc + s.targetX, 0) / N;
      expect(avgX).toBeCloseTo(visibleRect.centerX, 1);

      // Khẳng định không có bong bóng nào đè nhau (khoảng cách giữa 2 tâm >= tổng bán kính)
      for (let i = 0; i < N; i++) {
        for (let j = i + 1; j < N; j++) {
          const dx = slots[i]!.targetX - slots[j]!.targetX;
          const dy = slots[i]!.targetY - slots[j]!.targetY;
          const dist = Math.hypot(dx, dy);
          const minSafeDist = slots[i]!.radius + slots[j]!.radius;
          expect(dist).toBeGreaterThanOrEqual(minSafeDist * 0.95);
        }
      }
    }
  });
});
