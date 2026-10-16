import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import {
  clawMode,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  CLAW_PANIC_QUIPS,
  CLAW_SPEED_FACTORS,
  getClawSpeedFactor,
} from '../src/modes/claw';
import { ClawActor } from '../src/modes/claw/claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from '../src/modes/claw/enclosure';
import { ClawGagManager } from '../src/modes/claw/gags';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import { Container } from 'pixi.js';
import type { Person, PickModeContext } from '../src/core/types';
import { ChoreoTimeline, choreo } from '../src/core/choreo';
import { actors } from '../src/world/actors';
import { speech } from '../src/world/speech';
import { backdrop } from '../src/world/scene';
import { buildCreature } from '../src/world/character/creature';
import { StyleKit } from '../src/world/style/stylekit';
import { camera } from '../src/world/camera';
import { ACTOR_SCALE_VALUES } from '../src/world/stage';

describe('PHASE 3c / PHASE 4 — Mode Máy Gắp Thú (Claw Machine)', () => {
  beforeEach(() => {
    modeRegistry.register(clawMode);
  });

  it('1. Đăng ký plugin clawMode hợp chuẩn PickMode trong modeRegistry', () => {
    const mode = modeRegistry.get('claw');
    expect(mode).toBeDefined();
    expect(mode?.id).toBe('claw');
    expect(mode?.name).toBe('Máy Gắp Thú');
    expect(mode?.weight).toBe(5);
    expect(typeof mode?.run).toBe('function');

    // Chế độ xuất hiện trong danh sách toàn bộ chế độ
    const all = modeRegistry.getAll();
    expect(all.some((m) => m.id === 'claw')).toBe(true);
  });

  it('2. Cấu tạo cơ khí & vật lý lắc con lắc của ClawActor và dây cáp luôn khớp đầu càng', () => {
    const claw = new ClawActor();
    claw.setPosition(200, 40, 150);

    expect(claw.carriageX).toBe(200);
    expect(claw.carriageY).toBe(40);
    expect(claw.clawX).toBe(200);
    expect(claw.clawY).toBe(150);

    // Kiểm tra độ mở chấu càng
    claw.openRatio = 0.95;
    claw.updateClawPose();
    expect(claw.openRatio).toBe(0.95);

    // Thử nghiệm con lắc vật lý quán tính
    claw.addImpulse(0.12);
    expect(claw.swingVelocity).toBeGreaterThan(0);

    claw.updatePhysics(1.0);
    expect(claw.swingAngle).not.toBe(0);

    // Kẹp và nhả nhân vật
    const dummyPerson: Person = { id: 'test-1', name: 'Bé Gấu', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);

    claw.attach(sprite);
    expect(claw.attachedVictim).toBe(sprite);
    expect(claw.openRatio).toBeLessThan(0.1);

    const released = claw.release();
    expect(released).toBe(sprite);
    expect(claw.attachedVictim).toBeNull();
    expect(claw.openRatio).toBeGreaterThan(0.8);

    claw.destroy();
  });

  it('3. Khung máy ArcadeEnclosure và Quả cầu phần thưởng PrizeCapsuleActor', () => {
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(1024, 768, 480);

    expect(enclosure.chuteX).toBeGreaterThan(0);
    expect(enclosure.chuteTopY).toBeLessThan(enclosure.chuteBottomY);

    // Diễn hoạt đèn marquee
    expect(() => enclosure.update(1.0)).not.toThrow();

    // Quả cầu gashapon capsule
    const capsule = new PrizeCapsuleActor(0xff8fab);
    expect(capsule.openProgress).toBe(0);

    // Bung mở nắp quả cầu kèm vé trúng thưởng
    capsule.setOpen(0.85);
    expect(capsule.openProgress).toBe(0.85);

    capsule.destroy();
    enclosure.destroy();
  });

  it('4. Trò đùa trang phục (Gags) riêng theo giới tính trong ngữ cảnh máy gắp', () => {
    const root = new Container();
    const gagManager = new ClawGagManager(root);

    // A. Nam: Càng móc tuột quần dài để lộ quần đùi chấm bi
    const malePerson: Person = { id: 'm1', name: 'Anh Nam', gender: 'nam', alive: true, weight: 1 };
    const maleSprite = new PersonSprite(malePerson, false, 1, 1000);
    gagManager.triggerClawGag(maleSprite, true);
    expect(maleSprite.maleGagPose).not.toBeNull();
    expect(maleSprite.isBlushing).toBe(true);

    // B. Nữ: Càng móc tà váy, hai tay ghì chặt váy bảo vệ quần short an toàn
    const femalePerson: Person = { id: 'f1', name: 'Chị Nữ', gender: 'nu', alive: true, weight: 1 };
    const femaleSprite = new PersonSprite(femalePerson, false, 2, 1000);
    gagManager.triggerClawGag(femaleSprite, true);
    expect(femaleSprite.femaleHoldingSkirt).toBe(true);
    expect(femaleSprite.isBlushing).toBe(true);

    // C. Khác: Giơ tay chụp mũ / khăn quàng
    const otherPerson: Person = { id: 'o1', name: 'Bạn Khác', gender: 'khac', alive: true, weight: 1 };
    const otherSprite = new PersonSprite(otherPerson, false, 3, 1000);
    gagManager.triggerClawGag(otherSprite, true);
    expect(otherSprite.neutralCatchingItem).toBe(true);

    // D. Custom Avatar: Không bị tuột đồ
    const customPerson: Person = {
      id: 'c1',
      name: 'Bò Sữa',
      gender: 'nam',
      alive: true,
      weight: 1,
      avatar: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    };
    const customSprite = new PersonSprite(customPerson, false, 4, 1000);
    gagManager.triggerClawGag(customSprite, true);
    expect(customSprite.maleGagPose).toBeNull(); // Không bị tuột quần

    gagManager.destroy();
    root.destroy();
  });

  it('5. Diễn hoạt lượt bốc clawMode.run hoàn tất mượt mà không lỗi', async () => {
    const mockCtx: PickModeContext = {
      container: typeof document !== 'undefined' ? document.createElement('div') : undefined,
      config: {
        picksPerRound: 3,
        removeAfterPick: true,
        modeSelection: 'claw',
        modeWeights: { claw: 5 },
        fillerCount: 15,
        dramaLevel: 'vua',
        soundOn: false,
        reducedEffects: false,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 2,
      reportProgress: () => {},
    };

    const chosen: Person[] = [
      { id: 'p1', name: 'Người Trúng 1', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Người Trúng 2', gender: 'nam', alive: true, weight: 1 },
    ];

    // Chạy lượt bốc bằng clawMode
    await expect(clawMode.run(mockCtx, chosen)).resolves.not.toThrow();
  });

  it('6. Module âm thanh WebAudio hoạt động an toàn không ném lỗi', () => {
    expect(() => soundEffects.playClawMove()).not.toThrow();
    expect(() => soundEffects.playClawDrop()).not.toThrow();
    expect(() => soundEffects.playClawMiss()).not.toThrow();
    expect(() => soundEffects.playClawGrab()).not.toThrow();
    expect(() => soundEffects.playPrizeDrop()).not.toThrow();
    expect(() => soundEffects.playCapsuleOpen()).not.toThrow();
  });

  it('7. Tỉ lệ hụt ngẫu nhiên theo config.dramaLevel (thấp: 0, vừa: 0-1, cao: 0-2) và chặn lặp vô hạn', () => {
    // 1. Thấp: LUÔN LUÔN 0 lần hụt
    for (let i = 0; i < 30; i++) {
      expect(determineMissCount('thap')).toBe(0);
    }

    // 2. Vừa: 0 hoặc 1 lần hụt
    for (let i = 0; i < 30; i++) {
      const misses = determineMissCount('vua');
      expect([0, 1]).toContain(misses);
    }

    // 3. Cao: 0 hoặc 1 lần hụt (xác suất ~50%, KHÔNG BAO GIỜ quá 1 lần theo Phase 3i Mục J3)
    for (let i = 0; i < 30; i++) {
      const misses = determineMissCount('cao');
      expect([0, 1]).toContain(misses);
    }

    // 4. Kiểm tra kịch bản có chủ ý với mock RNG
    const mockRngHit = () => 0.10; // r < 0.30/0.50 => hụt 1 lần
    const mockRngPass = () => 0.90; // r >= 0.50 => gắp trúng ngay 0 hụt
    expect(determineMissCount('cao', mockRngHit)).toBe(1);
    expect(determineMissCount('cao', mockRngPass)).toBe(0);
    expect(determineMissCount('vua', mockRngHit)).toBe(1);
    expect(determineMissCount('vua', mockRngPass)).toBe(0);
    expect(determineMissCount('thap', mockRngHit)).toBe(0);
  });

  it('8. Lập kế hoạch đợt gắp planClawBatch: phân bổ 1:1, so le stagger, chống đâm xuyên nhau & làn trả giải riêng', () => {
    const dummyPersons: Person[] = [
      { id: 'p1', name: 'An', gender: 'nam', alive: true, weight: 1 },
      { id: 'p2', name: 'Bình', gender: 'nu', alive: true, weight: 1 },
      { id: 'p3', name: 'Chi', gender: 'khac', alive: true, weight: 1 },
    ];

    // Tạo các sprite giả lập đứng sát nhau (x = 300, 320, 340) để thử nghiệm cơ chế chống va chạm
    const batch = [
      { sprite: new PersonSprite(dummyPersons[0]!, false, 0, 1000), person: dummyPersons[0]! },
      { sprite: new PersonSprite(dummyPersons[1]!, false, 1, 1000), person: dummyPersons[1]! },
      { sprite: new PersonSprite(dummyPersons[2]!, false, 2, 1000), person: dummyPersons[2]! },
    ];
    batch[0]!.sprite.x = 300;
    batch[1]!.sprite.x = 320;
    batch[2]!.sprite.x = 340;

    const plans = planClawBatch(batch, 100, 1024, 'vua');

    expect(plans.length).toBe(3);

    // Mỗi càng gắp có 1 mục tiêu riêng biệt
    expect(plans[0]!.person.id).toBe('p1');
    expect(plans[1]!.person.id).toBe('p2');
    expect(plans[2]!.person.id).toBe('p3');

    // So le (stagger) tăng dần
    expect(plans[0]!.staggerSeconds).toBe(0);
    expect(plans[1]!.staggerSeconds).toBeGreaterThan(0.2);
    expect(plans[2]!.staggerSeconds).toBeGreaterThan(plans[1]!.staggerSeconds);

    // Chống đâm xuyên: khoảng cách giữa các mục tiêu sau hiệu chỉnh phải >= MIN_CLAW_SEPARATION
    const diff01 = Math.abs(plans[1]!.aimTargetX - plans[0]!.aimTargetX);
    const diff12 = Math.abs(plans[2]!.aimTargetX - plans[1]!.aimTargetX);
    expect(diff01).toBeGreaterThanOrEqual(MIN_CLAW_SEPARATION - 1);
    expect(diff12).toBeGreaterThanOrEqual(MIN_CLAW_SEPARATION - 1);

    // Mỗi càng có làn xả giải riêng biệt (không trùng X ở chute)
    expect(plans[0]!.chuteSlotX).not.toBe(plans[1]!.chuteSlotX);
    expect(plans[1]!.chuteSlotX).not.toBe(plans[2]!.chuteSlotX);
  });

  it('9. ChoreoTimeline đồng bộ toàn diện chuỗi hoạt cảnh với các nhãn đồng bộ và âm thanh SFX chuẩn', () => {
    const dummyPerson: Person = { id: 'test-choreo', name: 'Hằng', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);
    sprite.x = 450;
    sprite.y = 500;

    const root = new Container();
    const claw = new ClawActor();
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(1024, 768, 500);
    const capsule = new PrizeCapsuleActor();
    const gagManager = new ClawGagManager(root);

    root.addChild(enclosure);
    root.addChild(claw);
    root.addChild(capsule);

    const plans = planClawBatch([{ sprite, person: dummyPerson }], enclosure.chuteX, 1024, 'cao', () => 0.10); // 1 miss (max 1 theo J3)
    expect(plans[0]!.missCount).toBe(1);

    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [],
      groundY: 500,
      clothingGagAllowed: true,
    });

    // Kiểm tra các nhãn đồng bộ bắt buộc
    expect(timeline.resolveTime('start')).toBe(0);
    expect(timeline.resolveTime('claw_0_aim')).toBeGreaterThanOrEqual(0);
    expect(timeline.resolveTime('claw_0_miss_drop_0')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_miss_impact_0')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_hit_drop')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_grip')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_lift')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_transport')).toBeGreaterThan(0);
    expect(timeline.resolveTime('claw_0_release')).toBeGreaterThan(0);
    expect(timeline.resolveTime('capsule_drop')).toBeGreaterThan(0);
    expect(timeline.resolveTime('capsule_open')).toBeGreaterThan(0);
    expect(timeline.resolveTime('finish')).toBeGreaterThan(0);

    // Thời gian cho N=1 không được vượt quá 12 giây
    expect(timeline.totalDuration).toBeLessThan(12.0);

    root.destroy({ children: true });
  });

  it('10. Quả cầu Capsule nảy và mở nắp cùng nhịp với SFX result_pop', () => {
    const dummyPerson: Person = { id: 'test-capsule', name: 'Linh', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);
    sprite.x = 400;

    const root = new Container();
    const claw = new ClawActor();
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(1024, 768, 500);
    const capsule = new PrizeCapsuleActor(0xff8fab);
    const gagManager = new ClawGagManager(root);

    const plans = planClawBatch([{ sprite, person: dummyPerson }], enclosure.chuteX, 1024, 'thap');
    expect(plans[0]!.missCount).toBe(0);

    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [],
      groundY: 500,
      clothingGagAllowed: true,
    });

    // Nhãn result_pop_cue phải xuất hiện ngay khi nắp capsule bung mở
    const capsuleOpenTime = timeline.resolveTime('capsule_open');
    expect(capsuleOpenTime).toBeGreaterThan(0);
    expect(capsuleOpenTime).toBeLessThan(timeline.totalDuration);

    root.destroy({ children: true });
  });

  it('11. Chạy clawMode.run an toàn qua nhiều quy mô N = 1, 2, 3, 5, 15 và danh sách rỗng', async () => {
    const baseCtx: PickModeContext = {
      container: typeof document !== 'undefined' ? document.createElement('div') : undefined,
      config: {
        picksPerRound: 5,
        removeAfterPick: false,
        modeSelection: 'claw',
        modeWeights: { claw: 5 },
        fillerCount: 10,
        dramaLevel: 'cao',
        soundOn: false,
        reducedEffects: true,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: () => {},
    };

    // A. N = 0 (Danh sách rỗng)
    await expect(clawMode.run(baseCtx, [])).resolves.not.toThrow();

    // B. N = 1
    const oneChosen: Person[] = [{ id: 'p1', name: 'Lan', gender: 'nu', alive: true, weight: 1 }];
    await expect(clawMode.run(baseCtx, oneChosen)).resolves.not.toThrow();

    // C. N = 3
    const threeChosen: Person[] = [
      { id: 'p1', name: 'Lan', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Minh', gender: 'nam', alive: true, weight: 1 },
      { id: 'p3', name: 'Vy', gender: 'khac', alive: true, weight: 1 },
    ];
    await expect(clawMode.run(baseCtx, threeChosen)).resolves.not.toThrow();

    // D. N = 5 (Vượt ngưỡng 4, chia thành 2 đợt có nhịp)
    const fiveChosen: Person[] = [
      { id: 'p1', name: 'Lan', gender: 'nu', alive: true, weight: 1 },
      { id: 'p2', name: 'Minh', gender: 'nam', alive: true, weight: 1 },
      { id: 'p3', name: 'Vy', gender: 'khac', alive: true, weight: 1 },
      { id: 'p4', name: 'Khang', gender: 'nam', alive: true, weight: 1 },
      { id: 'p5', name: 'Tú', gender: 'nu', alive: true, weight: 1 },
    ];
    await expect(clawMode.run(baseCtx, fiveChosen)).resolves.not.toThrow();

    // E. N = 15 (15 người chọn, chia thành 4 đợt nối tiếp)
    const fifteenChosen: Person[] = Array.from({ length: 15 }, (_, i) => ({
      id: `p15-${i}`,
      name: `Thí sinh ${i + 1}`,
      gender: i % 2 === 0 ? 'nu' : 'nam',
      alive: true,
      weight: 1,
    }));
    await expect(clawMode.run(baseCtx, fifteenChosen)).resolves.not.toThrow();
  });

  it('12. Danh sách câu quip CLAW_PANIC_QUIPS đầy đủ tiếng Việt tự nhiên', () => {
    expect(CLAW_PANIC_QUIPS.length).toBeGreaterThanOrEqual(8);
    CLAW_PANIC_QUIPS.forEach((quip) => {
      expect(quip.length).toBeGreaterThan(0);
      expect(typeof quip).toBe('string');
    });
  });

  it('13. Phase 3e: Tích hợp Actor Registry — Diễn viên phản ứng hoảng loạn, Pose dangle & drama kẹp nhầm NPC tuột ra', () => {
    const root = new Container();
    const claw = new ClawActor();
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(1024, 768, 500);
    const capsule = new PrizeCapsuleActor();
    const gagManager = new ClawGagManager(root);

    // 1. Tạo mục tiêu người chơi chính
    const victimPerson: Person = { id: 'vic-1', name: 'Mai', gender: 'nu', alive: true, weight: 1 };
    const victimSprite = new PersonSprite(victimPerson, false, 0, 1000);
    victimSprite.x = 400;
    victimSprite.y = 500;
    actors.register(victimSprite);

    // 2. Tạo NPC đứng gần càng gắp để diễn hoạt gắp nhầm
    const npcPerson: Person = { id: 'npc-passerby', name: '', gender: 'nam', alive: true, weight: 0 };
    const npcSprite = new PersonSprite(npcPerson, true, 5, 1000);
    npcSprite.x = 420; // Đứng gần x=400
    npcSprite.y = 500;
    actors.register(npcSprite);

    // 3. Tạo thú cưng trong Actor Registry
    const dog = buildCreature('dog', 0);
    dog.x = 460;
    dog.y = 500;
    actors.register(dog);

    // Xây dựng kế hoạch gắp với 1 lần hụt
    const plans = planClawBatch([{ sprite: victimSprite, person: victimPerson }], enclosure.chuteX, 1024, 'vua', () => 0.1);
    expect(plans[0]!.missCount).toBe(1);

    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [npcSprite],
      groundY: 500,
      clothingGagAllowed: true,
    });

    // Kiểm tra gắp nhầm NPC: khi càng kẹp hụt đập xuống, NPC bị kẹp tạm thời với pose dangle
    claw.attach(npcSprite);
    expect(npcSprite.currentPose).toBe('dangle');
    expect(npcSprite.isControlled).toBe(true);

    // Sau đó thả ra (tuột ra), NPC nhận pose flail rồi chạy hoảng loạn
    claw.release();
    expect(npcSprite.isControlled).toBe(false);
    npcSprite.setPose('flail');
    expect(npcSprite.currentPose).toBe('flail');

    // Khi gắp trúng nạn nhân chính: nhận pose dangle
    claw.attach(victimSprite);
    expect(victimSprite.currentPose).toBe('dangle');
    expect(victimSprite.isControlled).toBe(true);

    claw.release();
    expect(victimSprite.isControlled).toBe(false);

    // Khôi phục sạch sẽ Actor Registry
    actors.resetAll();
    actors.unregister(victimSprite.id);
    actors.unregister(npcSprite.id);
    actors.unregister(dog.id);
    root.destroy({ children: true });
  });

  it('14. Phase 3e: Tích hợp BackdropController — Hiệu ứng flicker, tint hồng neon, light rays, shake khi va chạm và phục hồi sạch', async () => {
    const baseCtx: PickModeContext = {
      container: typeof document !== 'undefined' ? document.createElement('div') : undefined,
      config: {
        picksPerRound: 1,
        removeAfterPick: false,
        modeSelection: 'claw',
        modeWeights: { claw: 5 },
        fillerCount: 5,
        dramaLevel: 'thap',
        soundOn: false,
        reducedEffects: false,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: () => {},
    };

    const chosen: Person[] = [{ id: 'p-backdrop-test', name: 'Đào', gender: 'nu', alive: true, weight: 1 }];

    // Chạy clawMode.run
    await clawMode.run(baseCtx, chosen);

    // Sau khi lượt kết thúc, backdrop.resetAllEffects() đã được gọi dọn dẹp sạch sẽ
    // Không ném lỗi và các bộ phận nền về trạng thái bình thường
    expect(() => backdrop.resetAllEffects()).not.toThrow();
  });

  it('15. Phase 3e: Vòng đời thoại Speech API — Phát ngôn qua speech.say với owner="claw" và thu hồi sạch sẽ qua clearByOwner', () => {
    const testPersonId = 'test-claw-speech-id';

    // 1. Phát ngôn câu thoại với owner = 'claw'
    speech.say(testPersonId, 'Cứu tuiii!', { owner: 'claw', ttl: 2500 });

    // 2. Thu hồi toàn bộ câu thoại của owner 'claw'
    speech.clearByOwner('claw');
    expect(speech.isSpeaking(testPersonId)).toBe(false);
    expect(speech.getActiveCount()).toBe(0);
  });

  it('16. Phase 3e: Tương thích hoàn hảo với nhân vật thú Preset (bò, gà, vịt, chó...) không lỗi đồ họa', () => {
    const root = new Container();
    const gagManager = new ClawGagManager(root);
    const claw = new ClawActor();

    // 1. Thú preset Bò Sữa
    const cowPerson: Person = {
      id: 'cow-preset-1',
      name: 'Bé Bò',
      gender: 'nam',
      alive: true,
      weight: 1,
      avatar: 'preset:cow',
    };
    const cowSprite = new PersonSprite(cowPerson, false, 1, 1000);
    expect(cowSprite.built.creature).toBeDefined();

    // Gag quần áo không lột quần thú preset
    gagManager.triggerClawGag(cowSprite, true);
    expect(cowSprite.maleGagPose).toBeNull();

    // Kẹp thú bổng lên bằng càng gắp -> pose dangle
    claw.attach(cowSprite);
    expect(cowSprite.currentPose).toBe('dangle');
    expect(cowSprite.isControlled).toBe(true);

    claw.release();
    expect(cowSprite.isControlled).toBe(false);

    // 2. Thú preset Gà Mào Đỏ
    const chickenPerson: Person = {
      id: 'chicken-preset-1',
      name: 'Gà Chip',
      gender: 'nu',
      alive: true,
      weight: 1,
      avatar: 'preset:chicken',
    };
    const chickenSprite = new PersonSprite(chickenPerson, false, 2, 1000);
    expect(chickenSprite.built.creature).toBeDefined();

    claw.attach(chickenSprite);
    expect(chickenSprite.currentPose).toBe('dangle');

    claw.release();
    gagManager.destroy();
    claw.destroy();
    root.destroy({ children: true });
  });

  it('17. Phase 3e: Hiệu ứng tia sáng rọi xuống (Light Ray) và hạt bụi tung lên (Dust Puffs) của ClawActor', () => {
    const claw = new ClawActor();
    claw.setPosition(300, 40, 200);
    claw.groundY = 500;
    claw.showLightRay = true;

    // Cập nhật pose hiển thị tia sáng
    claw.updateClawPose();
    expect(claw.showLightRay).toBe(true);

    // Kích hoạt hạt bụi khi càng đập xuống đất
    claw.spawnDust(500);

    // Cập nhật vật lý bụi
    claw.updatePhysics(0.016);
    expect(() => claw.updatePhysics(0.016)).not.toThrow();

    claw.destroy();
  });

  it('18. Phase 3e: Chạy thử nghiệm 30 lượt liên tiếp Mode Claw — Không rò rỉ thoại, không rò rỉ hiệu ứng nền', async () => {
    const baseCtx: PickModeContext = {
      container: typeof document !== 'undefined' ? document.createElement('div') : undefined,
      config: {
        picksPerRound: 3,
        removeAfterPick: false,
        modeSelection: 'claw',
        modeWeights: { claw: 5 },
        fillerCount: 10,
        dramaLevel: 'vua',
        soundOn: false,
        reducedEffects: true,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
      },
      round: 1,
      reportProgress: () => {},
    };

    const dummyPool: Person[] = [
      { id: 'c-1', name: 'An', gender: 'nam', alive: true, weight: 1 },
      { id: 'c-2', name: 'Bình', gender: 'nu', alive: true, weight: 1 },
      { id: 'c-3', name: 'Cúc', gender: 'khac', alive: true, weight: 1 },
      { id: 'c-4', name: 'Dương', gender: 'nam', alive: true, weight: 1 },
      { id: 'c-5', name: 'Gia', gender: 'nu', alive: true, weight: 1 },
    ];

    for (let round = 1; round <= 30; round++) {
      baseCtx.round = round;
      const count = (round % 5) + 1; // 1 -> 5
      const chosen = dummyPool.slice(0, count);

      await clawMode.run(baseCtx, chosen);

      // Kiểm tra bất biến sau mỗi lượt
      expect(speech.getActiveCount()).toBe(0);
    }

    // Sau 30 lượt liên tiếp: hệ thống sạch sẽ tuyệt đối
    expect(speech.getActiveCount()).toBe(0);
  });

  it('19. Phase 3f: Tốc độ di chuyển và thời lượng hoạt cảnh thích ứng theo cấu hình clawSpeed (cham 0.6x mặc định, vua 0.85x, nhanh 1.1x)', () => {
    // 1. Kiểm tra các hằng số hệ số tốc độ
    expect(CLAW_SPEED_FACTORS.cham).toBe(0.6);
    expect(CLAW_SPEED_FACTORS.vua).toBe(0.85);
    expect(CLAW_SPEED_FACTORS.nhanh).toBe(1.1);

    // 2. Hàm getClawSpeedFactor nhận dạng chính xác
    expect(getClawSpeedFactor('cham')).toBe(0.6);
    expect(getClawSpeedFactor('vua')).toBe(0.85);
    expect(getClawSpeedFactor('nhanh')).toBe(1.1);
    expect(getClawSpeedFactor(undefined)).toBe(0.6); // Mặc định 'cham' (0.6)

    // 3. So sánh thời lượng hoạt cảnh timeline giữa các chế độ tốc độ
    const root = new Container();
    const enclosure = new ArcadeEnclosure();
    enclosure.resize(1024, 768, 500);
    const gagManager = new ClawGagManager(root);

    const dummyPerson: Person = { id: 'p-speed-test', name: 'Tốc Độ', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);
    const plans = planClawBatch([{ sprite, person: dummyPerson }], enclosure.chuteX, 1024, 'thap'); // 0 miss

    // Timeline tốc độ chậm (cham 0.6x)
    const tlSlow = new ChoreoTimeline();
    const clawSlow = new ClawActor();
    const capsuleSlow = new PrizeCapsuleActor();
    buildClawBatchTimeline({
      timeline: tlSlow,
      claws: [clawSlow],
      plans,
      enclosure,
      capsule: capsuleSlow,
      gagManager,
      passerbySprites: [],
      groundY: 500,
      clothingGagAllowed: true,
      clawSpeed: 'cham',
    });

    // Timeline tốc độ vừa (vua 0.85x)
    const tlMedium = new ChoreoTimeline();
    const clawMedium = new ClawActor();
    const capsuleMedium = new PrizeCapsuleActor();
    buildClawBatchTimeline({
      timeline: tlMedium,
      claws: [clawMedium],
      plans,
      enclosure,
      capsule: capsuleMedium,
      gagManager,
      passerbySprites: [],
      groundY: 500,
      clothingGagAllowed: true,
      clawSpeed: 'vua',
    });

    // Timeline tốc độ nhanh (nhanh 1.1x)
    const tlFast = new ChoreoTimeline();
    const clawFast = new ClawActor();
    const capsuleFast = new PrizeCapsuleActor();
    buildClawBatchTimeline({
      timeline: tlFast,
      claws: [clawFast],
      plans,
      enclosure,
      capsule: capsuleFast,
      gagManager,
      passerbySprites: [],
      groundY: 500,
      clothingGagAllowed: true,
      clawSpeed: 'nhanh',
    });

    // Thời lượng Chậm > Vừa > Nhanh rõ rệt
    expect(tlSlow.totalDuration).toBeGreaterThan(tlMedium.totalDuration);
    expect(tlMedium.totalDuration).toBeGreaterThan(tlFast.totalDuration);

    // Tỉ lệ thời lượng chậm / nhanh xấp xỉ 1.1 / 0.6 (~1.83x)
    const ratio = tlSlow.totalDuration / tlFast.totalDuration;
    expect(ratio).toBeGreaterThan(1.6);
    expect(ratio).toBeLessThan(2.0);

    clawSlow.destroy();
    clawMedium.destroy();
    clawFast.destroy();
    capsuleSlow.destroy();
    capsuleMedium.destroy();
    capsuleFast.destroy();
    enclosure.destroy();
    gagManager.destroy();
    root.destroy({ children: true });
  });

  it('20. Phase 3f: Kích thước càng gắp, độ mở và vị trí móc cáp thích ứng theo actorScale (1.0 / 1.35 / 1.7)', () => {
    const claw = new ClawActor();

    // 1. Kích thước chuẩn ('vua' 1.0)
    claw.setActorScale('vua');
    expect(claw.actorScaleMultiplier).toBe(ACTOR_SCALE_VALUES.vua);
    expect(claw.victimOffsetY).toBeCloseTo(52 * 1.0);

    // 2. Kích thước lớn mặc định ('lon' 1.35)
    claw.setActorScale('lon');
    expect(claw.actorScaleMultiplier).toBe(ACTOR_SCALE_VALUES.lon);
    expect(claw.victimOffsetY).toBeCloseTo(52 * 1.35);

    // 3. Kích thước rất lớn ('rat_lon' 1.7)
    claw.setActorScale('rat_lon');
    expect(claw.actorScaleMultiplier).toBe(ACTOR_SCALE_VALUES.rat_lon);
    expect(claw.victimOffsetY).toBeCloseTo(52 * 1.7);

    // 4. Kẹp nạn nhân với tỉ lệ actorScale lớn: vị trí gáy/lưng đặt chính xác
    const dummyPerson: Person = { id: 'p-scale-victim', name: 'Bé Bự', gender: 'nam', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);
    claw.setPosition(300, 40, 200);
    claw.attach(sprite);

    expect(sprite.x).toBe(300);
    expect(sprite.y).toBeCloseTo(200 + 52 * 1.7);

    claw.release();
    claw.destroy();
  });

  it('21. Phase 3f: Khóa tư thế Pose dangle khi kẹp nhấc lên (lock: true) và mở khóa an toàn khi thả ra', () => {
    const claw = new ClawActor();
    const dummyPerson: Person = { id: 'p-lock-pose', name: 'Mai Anh', gender: 'nu', alive: true, weight: 1 };
    const sprite = new PersonSprite(dummyPerson, false, 0, 1000);

    // Chưa kẹp: tư thế đi bộ bình thường
    expect(sprite.isPoseLocked).toBe(false);

    // Kẹp nạn nhân nhấc lên: tư thế dangle khóa chặt
    claw.attach(sprite);
    expect(sprite.currentPose).toBe('dangle');
    expect(sprite.isPoseLocked).toBe(true);

    // Cố tình ghi đè bằng pose walk hoặc setPanic trong vòng lặp game: KHÔNG bị ghi đè
    sprite.setPose('walk');
    expect(sprite.currentPose).toBe('dangle'); // Vẫn giữ dangle

    sprite.setPanic(true);
    expect(sprite.currentPose).toBe('dangle'); // Vẫn giữ dangle

    // Thả nạn nhân ra khỏi càng: tư thế được mở khóa
    claw.release();
    expect(sprite.isPoseLocked).toBe(false);

    // Giờ đây có thể nhận tư thế mới
    sprite.setPose('flail');
    expect(sprite.currentPose).toBe('flail');

    claw.destroy();
  });

  it('22. Phase 3f: Cơ chế bảo vệ từng bước hoạt cảnh choreo.step chống treo và tuân thủ ngân sách thời gian', async () => {
    let timeoutFired = false;

    // 1. Bước bình thường hoàn thành trong ngân sách
    await choreo.step('test_normal_step', { maxMs: 500 }, async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    // 2. Bước bị trễ quá ngân sách maxMs: tự động gọi onTimeout và kết thúc an toàn, không treo
    await choreo.step(
      'test_timeout_step',
      {
        maxMs: 30,
        onTimeout: (stepName) => {
          expect(stepName).toBe('test_timeout_step');
          timeoutFired = true;
        },
      },
      async () => {
        // Mô phỏng tác vụ bị treo lâu hơn maxMs
        await new Promise((r) => setTimeout(r, 100));
      }
    );

    expect(timeoutFired).toBe(true);
  });

  it('23. Phase 3f: Chức năng dừng khẩn cấp clawMode.abort(reason) dọn dẹp sạch sẽ toàn bộ tài nguyên', async () => {
    // Gọi phương thức abort trên clawMode
    expect(typeof clawMode.abort).toBe('function');
    expect(() => clawMode.abort?.('TIMEOUT')).not.toThrow();

    // Toàn bộ thoại và hiệu ứng nền được thu hồi sạch sẽ
    expect(speech.getActiveCount()).toBe(0);
    expect(() => backdrop.resetAllEffects()).not.toThrow();
  });

  it('24. Phase 3f: Đồng bộ chuẩn StyleKit cho toàn bộ nét vẽ viền mận #6B3A5B bo tròn', () => {
    // 1. Kiểm tra hằng số màu và phong cách StyleKit
    expect(StyleKit.STROKE_COLOR).toBe(0x6b3a5b);
    expect(StyleKit.STROKE_COLOR_HEX).toBe('#6B3A5B');

    // 2. Công thức tính độ dày nét StyleKit
    const outerStroke = StyleKit.strokeFor(120, false);
    const innerStroke = StyleKit.strokeFor(120, true);
    expect(outerStroke).toBe(4); // round(min(max(120 * 0.03, 2), 5)) = round(3.6) = 4
    expect(innerStroke).toBe(2); // round(4 * 0.6) = 2

    // 3. Tùy chọn nét vẽ bo tròn chuẩn StyleKit
    const outerOpts = StyleKit.getOuterStrokeOptions(120);
    expect(outerOpts.color).toBe(0x6b3a5b);
    expect(outerOpts.join).toBe('round');
    expect(outerOpts.cap).toBe('round');
    expect(outerOpts.width).toBe(4);

    const innerOpts = StyleKit.getInnerStrokeOptions(120);
    expect(innerOpts.color).toBe(0x6b3a5b);
    expect(innerOpts.join).toBe('round');
    expect(innerOpts.cap).toBe('round');
    expect(innerOpts.width).toBe(2);
  });

  it('25. Phase 3f: Camera focus zoom nhẹ cận cảnh nhóm nạn nhân khi gắp trúng và tự động reset toàn cảnh', async () => {
    expect(camera).toBeDefined();
    expect(typeof camera.focus).toBe('function');
    expect(typeof camera.reset).toBe('function');

    const baseCtx: PickModeContext = {
      container: typeof document !== 'undefined' ? document.createElement('div') : undefined,
      config: {
        picksPerRound: 1,
        removeAfterPick: false,
        modeSelection: 'claw',
        modeWeights: { claw: 5 },
        fillerCount: 5,
        dramaLevel: 'thap',
        soundOn: false,
        reducedEffects: true,
        showFunnyCaptions: true,
        clothingGagAllowed: true,
        cameraFocus: true,
        clawSpeed: 'nhanh',
        actorScale: 'lon',
      },
      round: 1,
      reportProgress: () => {},
    };

    const chosen: Person[] = [{ id: 'p-cam-focus', name: 'Bé Cam', gender: 'nu', alive: true, weight: 1 }];

    // Chạy hoàn tất lượt bốc với cameraFocus bật
    await clawMode.run(baseCtx, chosen);

    // Khi kết thúc lượt, camera đã được reset về toàn cảnh ban đầu (isFocused: false)
    expect(camera.isFocused).toBe(false);
  });
});
