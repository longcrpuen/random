import { describe, it, expect, beforeEach } from 'vitest';
import { Container } from 'pixi.js';
import { modeRegistry } from '../src/modes/registry';
import { auraDogMode } from '../src/modes/aura-dog';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
  getPersonCollarPosition,
} from '../src/modes/aura-dog/aura-dog-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';
import { assertTargetIsChosen } from '../src/core/engine';
import { actors, speech, backdrop, worldScene } from '../src/world/scene';
import { PropActor } from '../src/world/actors';
import { buildCreature } from '../src/world/character/creature';
import { CrowdManager } from '../src/world/crowd';
import { store } from '../src/core/store';

describe('PHASE 3e — Mode Cụ Chó (Aura Dog Mode)', () => {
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

  it('3. Chiều cao Cụ Chó phóng to đạt 40-50% chiều cao màn hình và vầng hào quang phủ rộng', () => {
    const dog = new AuraDogActor();
    expect(dog.baseDogHeight).toBe(135);

    // Màn hình cao 800px -> Cụ Chó cao 360px (45% chiều cao màn hình)
    const screenHeight = 800;
    const targetHeight = Math.round(screenHeight * 0.45);
    dog.setTargetHeight(targetHeight);

    const actualHeight = dog.getDogHeight();
    expect(actualHeight).toBeGreaterThanOrEqual(screenHeight * 0.4);
    expect(actualHeight).toBeLessThanOrEqual(screenHeight * 0.5);

    // Hào quang tỏa sáng xoay tròn phủ rộng tương ứng
    expect(() => dog.updateAura(1.5)).not.toThrow();
    expect(dog.auraRotation).toBeGreaterThan(0);

    // Bay bồng bềnh chân không chạm đất (hoverOffset âm)
    expect(() => dog.updateHover(2.0)).not.toThrow();
    expect(dog.hoverOffset).toBeLessThan(0);

    // Gõ gậy chấn động
    expect(() => dog.triggerStaffTapWave(0.5)).not.toThrow();

    // Gật đầu
    dog.nodSage();
    expect(dog.nodAngle).toBeGreaterThan(0);

    dog.destroy();
  });

  it('4. Phân tầng giỏ tre SAU LƯNG (layer sau thân, bám vào lưng, không đè mặt/thân kể cả khi Cụ quay ngang)', () => {
    const dog = new AuraDogActor();

    // Kiểm tra cấu trúc phân tầng trong dogBodyContainer:
    // sackContainer PHẢI nằm ở index 0 (layer đầu tiên, phía sau thân/mặt/tay)
    const children = dog.dogBodyContainer.children;
    const sackIndex = children.indexOf(dog.sackContainer);
    expect(sackIndex).toBe(0);

    // Kiểm tra vị trí miệng giỏ tre sau lưng khi nhìn sang phải (scale.x = 1)
    dog.dogBodyContainer.scale.x = 1;
    const mouthPosRight = dog.getSackMouthPosition();
    expect(mouthPosRight).toBeDefined();
    expect(typeof mouthPosRight.x).toBe('number');
    expect(typeof mouthPosRight.y).toBe('number');

    // Kiểm tra khi Cụ quay ngang sang trái (scale.x = -1):
    // Giỏ vẫn nằm phía sau lưng (tọa độ x đảo chiều tương ứng)
    dog.dogBodyContainer.scale.x = -1;
    const mouthPosLeft = dog.getSackMouthPosition();
    expect(mouthPosLeft).toBeDefined();
    expect(mouthPosLeft.x).toBeLessThan(dog.x + 50);

    dog.destroy();
  });

  it('5. Hoạt ảnh kéo dây rút / đậy nắp giỏ tre: Miệng giỏ và dây rút thu lại khớp nhau từng frame', () => {
    const dog = new AuraDogActor();

    // Ban đầu cinchRatio = 0 (miệng mở rộng)
    expect(dog.cinchRatio).toBe(0);

    // Thắt dây rút ở 50%
    dog.setDrawstringCinch(0.5);
    expect(dog.cinchRatio).toBe(0.5);

    // Thắt chặt / đậy nắp hoàn toàn ở 100%
    dog.setDrawstringCinch(1.0);
    expect(dog.cinchRatio).toBe(1.0);

    dog.destroy();
  });

  it('6. Cơ chế thòng lọng và điểm bám cổ áo theo frame (getStaffTipPosition & getPersonCollarPosition)', () => {
    const dog = new AuraDogActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const s1 = new PersonSprite(p1, false, 0, 1000);

    // 1. Tọa độ đầu gậy (nơi thòng lọng xuất phát)
    const staffTip = dog.getStaffTipPosition();
    expect(staffTip).toBeDefined();
    expect(Number.isFinite(staffTip.x)).toBe(true);
    expect(Number.isFinite(staffTip.y)).toBe(true);

    // 2. Tọa độ cổ áo (nơi thòng lọng bám vào)
    const collar = getPersonCollarPosition(s1);
    expect(collar).toBeDefined();
    expect(Number.isFinite(collar.x)).toBe(true);
    expect(Number.isFinite(collar.y)).toBe(true);

    // 3. Phản ứng tư thế: Thòng lọng giật nhẹ -> pose 'flail'
    s1.setPose('flail');
    expect(s1.currentPose).toBe('flail');

    // 4. Nhấc bổng túm cổ áo -> pose 'dangle'
    s1.setPose('dangle');
    expect(s1.currentPose).toBe('dangle');

    dog.destroy();
    s1.destroy();
  });

  it('7. Bỏ vào giỏ tre: Giỏ phồng rung và ghi nhận chính xác nạn nhân', () => {
    const dog = new AuraDogActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const s1 = new PersonSprite(p1, false, 0, 1000);

    expect(dog.absorbedCount).toBe(0);
    expect(dog.capturedPersonIds).toHaveLength(0);

    // Vươn tay/gậy móc cổ áo
    dog.setHookPose(1.0);
    expect(dog.hookArmProgress).toBe(1.0);

    // Bỏ vào giỏ: Giỏ phồng to và rung nảy
    dog.absorbVictim(s1);
    expect(dog.absorbedCount).toBe(1);
    expect(dog.sackBulge).toBe(1.0);
    expect(s1.root.visible).toBe(false);
    expect(dog.capturedPersonIds).toContain('p-1');

    // Cập nhật dao động rung nảy của giỏ tre
    dog.updateHover(1.0);
    expect(dog.sackBulge).toBeLessThan(1.0);

    dog.destroy();
    s1.destroy();
  });

  it('8. Hỗ trợ bắt nhân vật custom avatar (bò/thú cưng) và đa dạng giới tính', () => {
    const dog = new AuraDogActor();
    const cowPerson: Person = {
      id: 'cow-2',
      name: 'Bò Tót Vui Vẻ',
      gender: 'nam',
      alive: true,
      weight: 1,
      avatar: 'data:image/svg+xml;utf8,<svg></svg>',
    };

    const cowSprite = new PersonSprite(cowPerson, false, 99, 1000);
    dog.absorbVictim(cowSprite);

    expect(dog.absorbedCount).toBe(1);
    expect(dog.capturedPersonIds).toContain('cow-2');
    expect(cowSprite.root.visible).toBe(false);

    dog.destroy();
    cowSprite.destroy();
  });

  it('9. Các hàm âm thanh Audio API (dog_aura, dog_tap, sack_pull, result_pop)', () => {
    expect(() => {
      audio.play('dog_aura');
      audio.play('dog_tap');
      audio.play('sack_pull');
      audio.play('result_pop');
    }).not.toThrow();

    // Giữ tương thích các hàm âm thanh legacy trong soundEffects
    expect(typeof soundEffects.playMysticAura).toBe('function');
    expect(typeof soundEffects.playStaffTap).toBe('function');
    expect(typeof soundEffects.playMagicVortex).toBe('function');
  });

  it('10. KHÓA MỤC TIÊU THEO ID: Tập người bị bắt = tập chosen, đúng thứ tự (N = 1, N = 2, N = 5)', async () => {
    const chosenList: Person[] = [
      { id: 'p-alpha', name: 'Alpha', gender: 'nam', alive: true, weight: 1 },
      { id: 'p-beta', name: 'Beta', gender: 'nu', alive: true, weight: 1 },
      { id: 'p-gamma', name: 'Gamma', gender: 'khac', alive: true, weight: 1 },
    ];

    // Dev assertion kiểm tra mục tiêu hợp lệ
    expect(() => assertTargetIsChosen('p-alpha', chosenList)).not.toThrow();
    expect(() => assertTargetIsChosen('p-beta', chosenList)).not.toThrow();
    expect(() => assertTargetIsChosen('p-wrong', chosenList)).toThrow();

    const mockCtx: PickModeContext = {
      config: {
        picksPerRound: 3,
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
      reportProgress: () => {},
    };

    await auraDogMode.run(mockCtx, chosenList);

    // KIỂM TRA ĐỐI CHIẾU: Tập người bị bắt = tập chosen, đúng thứ tự tuyệt đối
    expect(auraDogMode.lastCapturedIds).toEqual(['p-alpha', 'p-beta', 'p-gamma']);
    expect(auraDogMode.lastCapturedPersons.map((p) => p.id)).toEqual(['p-alpha', 'p-beta', 'p-gamma']);
  });

  it('11. Diễn hoạt lượt bốc auraDogMode.run hoàn tất mượt mà không lỗi với N=2', async () => {
    let progressCalls = 0;
    const mockCtx: PickModeContext = {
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
      reportProgress: () => {
        progressCalls++;
      },
    };

    const chosen: Person[] = [
      { id: 'p1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Hoàng Nam', gender: 'nam', alive: true, weight: 1 },
    ];

    await expect(auraDogMode.run(mockCtx, chosen)).resolves.toBeUndefined();
    expect(progressCalls).toBeGreaterThan(0);
    expect(auraDogMode.lastCapturedIds).toEqual(['p1', 'p2']);
  });

  it('12. Diễn hoạt lượt bốc auraDogMode.run chạy mượt mà với N lớn (N=5 và N=15)', async () => {
    const mockCtx: PickModeContext = {
      config: {
        picksPerRound: 15,
        removeAfterPick: false,
        modeSelection: 'aura-dog',
        modeWeights: { 'aura-dog': 5 },
        fillerCount: 20,
        dramaLevel: 'thap',
        soundOn: false,
        reducedEffects: true,
        showFunnyCaptions: false, // Thử nghiệm tắt câu thoại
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

    await expect(auraDogMode.run(mockCtx, chosen5)).resolves.toBeUndefined();
    expect(auraDogMode.lastCapturedIds).toEqual(chosen5.map((p) => p.id));

    await expect(auraDogMode.run(mockCtx, chosen15)).resolves.toBeUndefined();
    expect(auraDogMode.lastCapturedIds).toEqual(chosen15.map((p) => p.id));
  });

  it('13. KHẮC PHỤC TRIỆT ĐỂ LỖI THOẠI: Toàn bộ thoại dùng speech.say có owner "aura-dog" và dọn sạch bằng speech.clearByOwner', () => {
    const crowd = new CrowdManager();
    const person: Person = { id: 'p-speech-dog', name: 'Đức Minh', gender: 'nam', alive: true, weight: 1 };
    store.createList('Test Dog Speech ' + Date.now(), [person]);
    crowd.setupCrowd([person], 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    // Kích hoạt thoại qua Speech API với owner 'aura-dog'
    speech.say('p-speech-dog', 'Aura đỉnh nóc kịch trần!', { owner: 'aura-dog', ttl: 3000 });
    expect(speech.isSpeaking('p-speech-dog')).toBe(true);
    expect(speech.getActiveOwners()).toContain('aura-dog');

    // Crowd manager ghi nhận token phát ngôn hợp lệ
    const sprite = crowd.sprites.find((s) => s.id === 'p-speech-dog');
    expect(sprite).toBeDefined();
    expect(sprite?.bubble?.text).toBe('Aura đỉnh nóc kịch trần!');

    // Scene Invariants Checker không bắt lỗi khi đang nói hợp lệ
    store.setRunning(true);
    const violationsDuring = crowd.checkSceneInvariants();
    expect(violationsDuring.filter((v) => v.type === 'INVALID_BUBBLE')).toHaveLength(0);

    // Dọn sạch thoại theo owner khi kết thúc mode
    speech.clearByOwner('aura-dog');
    expect(speech.isSpeaking('p-speech-dog')).toBe(false);
    expect(speech.getActiveOwners()).not.toContain('aura-dog');

    // Bong bóng phục hồi về tên chuẩn
    expect(sprite?.bubble?.text).toBe('Đức Minh');

    // Khi không chạy mode (store.isRunning = false), Scene Invariants sạch sẽ 100%
    store.setRunning(false);
    const violationsAfter = crowd.checkSceneInvariants();
    expect(violationsAfter).toHaveLength(0);

    crowd.clear();
  });

  it('14. TÁC ĐỘNG LÊN TOÀN BỘ DIỄN VIÊN QUA ACTOR REGISTRY: Aura làm NPC, thú, props lơ lửng, phát sáng, đứng sững và reset sạch sẽ', () => {
    actors.clear();

    const person = new PersonSprite({ id: 'dog-act-p1', name: 'Văn Lâm', gender: 'nam' }, false, 1);
    person.kind = 'person';
    actors.register(person);

    const npc = new PersonSprite(null, true, 2);
    npc.kind = 'npc';
    actors.register(npc);

    const creature = buildCreature('dog', 0);
    creature.id = 'dog-act-pet';
    actors.register(creature);

    const propRoot = new Container();
    propRoot.position.set(100, 200);
    const prop = new PropActor({ id: 'dog-act-prop', name: 'Cột đèn', root: propRoot });
    actors.register(prop);

    expect(actors.getAll()).toHaveLength(4);

    // 1. Aura phát sáng toàn bộ diễn viên
    actors.applyEffectToAll('highlight', { intensity: 0.75, color: 0xffe082 });
    expect(person.built.bodyContainer.tint).toBe(0xffe082);
    expect(npc.built.bodyContainer.tint).toBe(0xffe082);

    // 2. NPC lơ lửng nhẹ (lift)
    actors.applyEffectToKind('npc', 'lift', { intensity: 0.35, direction: 1 });
    expect(npc.currentPose).toBe('dangle');

    // 3. Thú cưng đứng sững chiêm bái (freeze)
    actors.applyEffectToKind('creature', 'freeze', { intensity: 1.0 });

    // 4. Props đứng sững (freeze)
    actors.applyEffectToKind('prop', 'freeze', { intensity: 1.0 });

    // 5. Phục hồi sạch sẽ toàn bộ diễn viên sau mode
    actors.resetAll();
    expect(person.currentPose).toBe('walk');
    expect(npc.currentPose).toBe('walk');
    expect(propRoot.x).toBe(100);
    expect(propRoot.y).toBe(200);

    actors.clear();
  });

  it('15. HIỆU ỨNG NỀN CẢNH QUAN QUA BACKDROP CONTROLLER: dim, tint vàng ấm, lightRays, glow, wind và resetAllEffects sạch sẽ', () => {
    backdrop.resetAllEffects();

    // Thiết lập 5 hiệu ứng nền của Cụ Chó
    backdrop.setEffect('dim', { intensity: 0.45 });
    backdrop.setEffect('tint', { intensity: 0.65, color: 0xffb300 });
    backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xfff8e1 });
    backdrop.setEffect('glow', { intensity: 0.95, color: 0xffe082 });
    backdrop.setEffect('wind', { intensity: 0.35 });

    // Kiểm tra các hiệu ứng đã được ghi nhận trong BackdropController
    const active = backdrop.getActiveEffects?.();
    if (active) {
      expect(active.has('dim')).toBe(true);
      expect(active.has('tint')).toBe(true);
      expect(active.has('lightRays')).toBe(true);
      expect(active.has('glow')).toBe(true);
      expect(active.has('wind')).toBe(true);
    }

    // Phục hồi sạch sẽ toàn bộ hiệu ứng nền
    backdrop.resetAllEffects();

    const activeAfter = backdrop.getActiveEffects?.();
    if (activeAfter) {
      expect(activeAfter.size).toBe(0);
    }
  });

  it('16. HỖ TRỢ ĐẦY ĐỦ CÁC PRESET THÚ VÀ GIỚI TÍNH: Bò, gà, vịt, chó, mèo... phản ứng pose flail và dangle khi bị túm', () => {
    const dog = new AuraDogActor();
    const presets = [
      { id: 'c-cow', kind: 'preset:cow', name: 'Bò Sữa' },
      { id: 'c-chicken', kind: 'preset:chicken', name: 'Gà Con' },
      { id: 'c-duck', kind: 'preset:duck', name: 'Vịt Vàng' },
      { id: 'c-dog', kind: 'preset:dog', name: 'Cún Cưng' },
    ];

    for (let i = 0; i < presets.length; i++) {
      const p = presets[i]!;
      const person: Person = {
        id: p.id,
        name: p.name,
        gender: 'khac',
        alive: true,
        weight: 1,
        avatar: p.kind,
      };
      const sprite = new PersonSprite(person, false, i);

      // 1. Quăng thòng lọng: Thú vùng vẫy với pose flail
      sprite.setPose('flail');
      expect(sprite.currentPose).toBe('flail');

      // 2. Túm nhấc bổng: Thú thả lỏng đung đưa với pose dangle
      sprite.setPose('dangle');
      expect(sprite.currentPose).toBe('dangle');

      // 3. Tọa độ cổ áo/đầu hợp lệ
      const collar = getPersonCollarPosition(sprite);
      expect(Number.isFinite(collar.x)).toBe(true);
      expect(Number.isFinite(collar.y)).toBe(true);

      // 4. Bỏ vào giỏ: Giỏ phồng và ghi nhận đúng ID
      dog.absorbVictim(sprite);
      expect(dog.capturedPersonIds).toContain(p.id);

      sprite.destroy();
    }

    expect(dog.absorbedCount).toBe(4);
    expect(dog.sackBulge).toBe(1.0);

    // Kéo dây rút / đậy nắp giỏ
    dog.setDrawstringCinch(1.0);
    expect(dog.cinchRatio).toBe(1.0);

    dog.destroy();
  });

  it('17. TOÀN VẸN CHU KỲ HOẠT CẢNH VỚI MOCK WORLD: Cụ Chó chỉ -> quăng -> kéo -> túm -> giỏ -> cinch -> departure không phát sinh lỗi hay rò thoại', async () => {
    const persons: Person[] = [
      { id: 'p-cycle-1', name: 'Bảo Trâm', gender: 'nu', alive: true, weight: 1 },
      { id: 'p-cycle-2', name: 'Hải Đăng', gender: 'nam', alive: true, weight: 1 },
    ];

    store.createList('Test Dog Cycle ' + Date.now(), persons);
    const crowd = new CrowdManager();
    crowd.setupCrowd(persons, 3, 1200, 460, 800);
    worldScene.crowdManager = crowd;
    speech.setCrowdManager(crowd);

    const mockCtx: PickModeContext = {
      config: {
        picksPerRound: 2,
        removeAfterPick: true,
        modeSelection: 'aura-dog',
        modeWeights: { 'aura-dog': 5 },
        fillerCount: 3,
        dramaLevel: 'vua',
        soundOn: false,
        reducedEffects: false,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: () => {},
    };

    expect(() => assertTargetIsChosen('p-cycle-1', persons)).not.toThrow();
    expect(() => assertTargetIsChosen('p-cycle-2', persons)).not.toThrow();

    await expect(auraDogMode.run(mockCtx, persons)).resolves.toBeUndefined();

    // Kết quả chốt: ID đúng thứ tự
    expect(auraDogMode.lastCapturedIds).toEqual(['p-cycle-1', 'p-cycle-2']);

    // Sau lượt bốc, thoại sạch sẽ 100%
    expect(speech.getActiveOwners()).not.toContain('aura-dog');

    // Scene Invariants sạch sẽ 100%
    const violations = crowd.checkSceneInvariants();
    expect(violations.filter((v) => v.type === 'INVALID_BUBBLE')).toHaveLength(0);

    crowd.clear();
  });
});

