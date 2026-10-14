import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { clawMode } from '../src/modes/claw';
import { ClawActor } from '../src/modes/claw/claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from '../src/modes/claw/enclosure';
import { ClawGagManager } from '../src/modes/claw/gags';
import { soundEffects } from '../src/audio/sound-effects';
import { PersonSprite } from '../src/world/person-sprite';
import { Container } from 'pixi.js';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 4 — Mode Máy Gắp Thú (Claw Machine)', () => {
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

  it('2. Cấu tạo cơ khí & vật lý lắc con lắc của ClawActor', () => {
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

    // Bung mở nắp quả cầu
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
      container: {} as any,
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
      reportProgress: (_stage, _pct) => {},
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
});
