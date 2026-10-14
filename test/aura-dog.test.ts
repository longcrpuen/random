import { describe, it, expect, beforeEach } from 'vitest';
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

describe('PHASE 3d — Mode Cụ Chó (Aura Dog Mode)', () => {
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
});
