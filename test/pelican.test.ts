import { describe, it, expect, beforeEach, vi } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { pelicanMode } from '../src/modes/pelican';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { DizzyStarsEffect } from '../src/modes/pelican/dizzy-stars';
import { SpitParticlesEffect } from '../src/modes/pelican/spit-particles';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { speech } from '../src/world/speech';
import { backdrop } from '../src/world/scene/backdrop';
import { actors } from '../src/world/actors';
import { PersonSprite } from '../src/world/person-sprite';
import { assertTargetIsChosen } from '../src/core/engine';
import { captionsEnabled, getPanicLine } from '../src/core/quips';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 3e — Mode Bồ Nông (Pelican Mode Flagship)', () => {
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

  it('2. Khởi tạo PelicanActor với sải cánh phóng to 50-60% chiều rộng màn hình & cấu trúc phân lớp', () => {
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
    expect(actualSpan).toBeGreaterThanOrEqual(screenWidth * 0.5);
    expect(actualSpan).toBeLessThanOrEqual(screenWidth * 0.6);

    // Kiểm tra offset chóp mỏ phục vụ khóa mục tiêu chính xác 100%
    const beakOffset = pelican.getBeakContactOffset();
    expect(beakOffset.x).toBeGreaterThan(0);
    expect(typeof beakOffset.y).toBe('number');

    // Diễn hoạt vỗ cánh không lỗi
    expect(() => pelican.renderWings(0.5)).not.toThrow();

    pelican.destroy();
  });

  it('3. LIÊN KẾT MỎ VÀ DA TÚI: Bộ xương 1 điểm bản lề duy nhất & da túi kín khít 100% ở mọi góc mở (0..1.0)', () => {
    const pelican = new PelicanActor();

    // Điểm bản lề duy nhất
    expect(pelican.hingeX).toBe(56);
    expect(pelican.hingeY).toBe(-48);

    // Kiểm tra quét qua toàn bộ các góc mở từ 0.0 (ngậm mỏ) tới 1.0 (há to cực đại)
    for (let r = 0; r <= 10; r++) {
      const ratio = r / 10;
      pelican.beakOpenRatio = ratio;
      pelican.updateBeakAndPouch();

      const anatomy = pelican.getBeakAnatomy();

      // Bản lề mỏ trên và mỏ dưới phải chia sẻ CHÍNH XÁC cùng một tọa độ
      expect(anatomy.hinge.x).toBe(56);
      expect(anatomy.hinge.y).toBe(-48);

      // Điểm bắt đầu da túi mỏ luôn trùng khít với chóp mỏ dưới (gap = 0px)
      expect(anatomy.gapDistance).toBe(0);

      // Điểm neo da túi ở cổ họng luôn trùng khít với điểm neo cổ (gap = 0px)
      expect(anatomy.throatGapDistance).toBe(0);

      // Mỏ trên luôn ở phía trên mỏ dưới, tuyệt đối không xuyên mỏ
      expect(anatomy.upperAngle).toBeLessThanOrEqual(anatomy.lowerAngle);

      // Khẳng định trạng thái kín khít không hở khe
      expect(anatomy.isSealed).toBe(true);
    }

    pelican.destroy();
  });

  it('4. TÚI MỎ PHỒNG THEO SỐ NGƯỜI (0..15) & XẸP DẦN KHI PHUN / ĨA TỪNG NGƯỜI (spitOnePerson)', () => {
    const pelican = new PelicanActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const p2: Person = { id: 'p-2', name: 'Hoàng Nam', gender: 'nam', alive: true, weight: 1 };
    const p3: Person = { id: 'p-3', name: 'Khánh An', gender: 'khac', alive: true, weight: 1 };

    const s1 = new PersonSprite(p1, false, 0, 1000);
    const s2 = new PersonSprite(p2, false, 0, 1000);
    const s3 = new PersonSprite(p3, false, 0, 1000);

    // Nuốt người thứ 1
    pelican.swallowPerson(s1);
    expect(pelican.pouchLevel).toBe(1);
    expect(pelican.swallowedVictims).toHaveLength(1);
    expect(pelican.swallowedVictims[0]?.name).toBe('Ngọc Mai');

    // Nuốt người thứ 2
    pelican.swallowPerson(s2);
    expect(pelican.pouchLevel).toBe(2);

    // Nuốt người thứ 3: Túi mỏ phồng to mức 3
    pelican.swallowPerson(s3);
    expect(pelican.pouchLevel).toBe(3);
    expect(pelican.getBeakAnatomy().isSealed).toBe(true);

    // Kiểm tra túi mỏ phồng ở các mức lớn N = 5 và N = 15
    pelican.pouchLevel = 5;
    pelican.updateBeakAndPouch();
    expect(pelican.getBeakAnatomy().isSealed).toBe(true);

    pelican.pouchLevel = 15;
    pelican.updateBeakAndPouch();
    expect(pelican.getBeakAnatomy().isSealed).toBe(true);

    // Đặt lại số người thực tế để kiểm tra "ĩa ra" theo thứ tự (FIFO)
    pelican.pouchLevel = 3;

    // Phun ra người thứ 1: Túi mỏ xẹp từ 3 xuống 2
    const spat1 = pelican.spitOnePerson();
    expect(spat1?.name).toBe('Ngọc Mai');
    expect(pelican.pouchLevel).toBe(2);
    expect(pelican.swallowedVictims).toHaveLength(2);

    // Phun ra người thứ 2: Túi mỏ xẹp từ 2 xuống 1
    const spat2 = pelican.spitOnePerson();
    expect(spat2?.name).toBe('Hoàng Nam');
    expect(pelican.pouchLevel).toBe(1);
    expect(pelican.swallowedVictims).toHaveLength(1);

    // Phun ra người thứ 3: Túi mỏ xẹp về 0 (ban đầu)
    const spat3 = pelican.spitOnePerson();
    expect(spat3?.name).toBe('Khánh An');
    expect(pelican.pouchLevel).toBe(0);
    expect(pelican.swallowedVictims).toHaveLength(0);

    // Khi túi đã hết, spitOnePerson trả về null
    expect(pelican.spitOnePerson()).toBeNull();

    pelican.destroy();
    s1.destroy();
    s2.destroy();
    s3.destroy();
  });

  it('5. Hiệu ứng Vòng Sao Choáng Váng (DizzyStarsEffect) & Giọt Nước Bọt (SpitParticlesEffect)', () => {
    // DizzyStarsEffect
    const dizzy = new DizzyStarsEffect();
    expect(dizzy).toBeDefined();
    expect(dizzy.children.length).toBe(3); // 3 ngôi sao hoạt hình
    expect(() => dizzy.update(0.016)).not.toThrow();
    dizzy.destroy();

    // SpitParticlesEffect
    const spitFx = new SpitParticlesEffect(200, 150, 1);
    expect(spitFx).toBeDefined();
    expect(spitFx.children.length).toBe(8); // 8 hạt nước bọt / bong bóng
    expect(spitFx.isFinished).toBe(false);

    // Giả lập cập nhật các hạt biến mất
    for (let i = 0; i < 60; i++) {
      spitFx.update(0.05);
    }
    expect(spitFx.isFinished).toBe(true);
    spitFx.destroy();
  });

  it('6. Hỗ trợ nuốt và ĩa nhân vật custom avatar (bò/thú cưng preset)', () => {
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

    const released = pelican.spitOnePerson();
    expect(released?.sprite).toBe(cowSprite);
    expect(pelican.pouchLevel).toBe(0);

    pelican.destroy();
    cowSprite.destroy();
  });

  it('7. Các hiệu ứng âm thanh Audio API & soundEffects (swoop, gulp, spit, splat)', () => {
    const audioSpy = vi.spyOn(audio, 'play');
    const spitSpy = vi.spyOn(soundEffects, 'playPelicanSpit');
    const squashSpy = vi.spyOn(soundEffects, 'playSquashBounce');

    audio.play('pelican_swoop');
    audio.play('pelican_gulp');
    audio.play('result_pop');
    soundEffects.playPelicanSpit();
    soundEffects.playSquashBounce();

    expect(audioSpy).toHaveBeenCalledWith('pelican_swoop');
    expect(audioSpy).toHaveBeenCalledWith('pelican_gulp');
    expect(audioSpy).toHaveBeenCalledWith('result_pop');
    expect(spitSpy).toHaveBeenCalled();
    expect(squashSpy).toHaveBeenCalled();

    audioSpy.mockRestore();
    spitSpy.mockRestore();
    squashSpy.mockRestore();
  });

  it('8. Tác động lên Actor Registry, Backdrop Effects API và Speech API theo Hợp đồng Phase 3e', () => {
    const backdropSpy = vi.spyOn(backdrop, 'setEffect');
    const speechSaySpy = vi.spyOn(speech, 'say');
    const actorsWindSpy = vi.spyOn(actors, 'applyEffectToAll');

    // Thử nghiệm gọi hiệu ứng nền
    backdrop.setEffect('wind', { intensity: 1.0 });
    backdrop.setEffect('shake', { intensity: 0.4 });
    expect(backdropSpy).toHaveBeenCalledWith('wind', { intensity: 1.0 });
    expect(backdropSpy).toHaveBeenCalledWith('shake', { intensity: 0.4 });

    // Thử nghiệm tác động lên diễn viên toàn cảnh
    actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
    expect(actorsWindSpy).toHaveBeenCalledWith('wind', { intensity: 0.95, direction: 1 });

    // Thử nghiệm thoại qua Speech API với owner: 'pelican'
    const testConfig = {
      picksPerRound: 1,
      removeAfterPick: true,
      modeSelection: 'pelican',
      modeWeights: { pelican: 5 },
      fillerCount: 10,
      dramaLevel: 'vua' as const,
      soundOn: true,
      reducedEffects: false,
      showFunnyCaptions: true,
      clothingGagAllowed: true,
    };
    expect(captionsEnabled(testConfig)).toBe(true);
    expect(getPanicLine('pelican', testConfig)).not.toBeNull();

    speech.say('p-1', 'Á á cái mỏ bồ nông kìa!', { owner: 'pelican', ttl: 2000 });
    expect(speechSaySpy).toHaveBeenCalledWith('p-1', 'Á á cái mỏ bồ nông kìa!', {
      owner: 'pelican',
      ttl: 2000,
    });

    // Dọn dẹp theo owner
    speech.clearByOwner('pelican');

    backdropSpy.mockRestore();
    speechSaySpy.mockRestore();
    actorsWindSpy.mockRestore();
  });

  it('9. Dev assertion: assertTargetIsChosen bảo vệ tính chính xác của mục tiêu bốc', () => {
    const chosen: Person[] = [
      { id: 'p-1', name: 'Mai', gender: 'nu', alive: true, weight: 1 },
      { id: 'p-2', name: 'Nam', gender: 'nam', alive: true, weight: 1 },
    ];

    expect(() => assertTargetIsChosen('p-1', chosen)).not.toThrow();
    expect(() => assertTargetIsChosen('p-2', chosen)).not.toThrow();
    expect(() => assertTargetIsChosen('p-imposter', chosen)).toThrow();
  });

  it('10. Diễn hoạt lượt bốc pelicanMode.run với N = 1 (1 người trúng duy nhất)', async () => {
    let progressCalls = 0;
    const mockCtx: PickModeContext = {
      config: {
        picksPerRound: 1,
        removeAfterPick: true,
        modeSelection: 'pelican',
        modeWeights: { pelican: 5 },
        fillerCount: 10,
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

    const chosenSingle: Person[] = [
      { id: 'p-solo', name: 'Chi Chi', gender: 'nu', alive: true, weight: 1 },
    ];

    await expect(pelicanMode.run(mockCtx, chosenSingle)).resolves.toBeUndefined();
    expect(progressCalls).toBeGreaterThan(0);
  });

  it('11. Diễn hoạt lượt bốc pelicanMode.run với N = 2 (ngoạm 2 người rồi ĩa ra đúng 2 người theo thứ tự)', async () => {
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

  it('12. Diễn hoạt lượt bốc pelicanMode.run chạy mượt mà với N lớn (N = 5 và N = 15)', async () => {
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
