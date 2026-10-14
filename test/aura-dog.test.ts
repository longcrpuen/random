import { describe, it, expect, beforeEach } from 'vitest';
import { modeRegistry } from '../src/modes/registry';
import { auraDogMode } from '../src/modes/aura-dog';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
} from '../src/modes/aura-dog/aura-dog-actor';
import { soundEffects } from '../src/audio/sound-effects';
import { audio } from '../src/audio/api';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person, PickModeContext } from '../src/core/types';

describe('PHASE 3c & 6 — Mode Cụ Chó (Aura Dog Mode)', () => {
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
    expect(actualHeight).toBeGreaterThanOrEqual(screenHeight * 0.40);
    expect(actualHeight).toBeLessThanOrEqual(screenHeight * 0.50);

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

  it('4. Phân tầng bao tải SAU LƯNG (layer sau thân, bám vào lưng, không đè lên mặt hay thân)', () => {
    const dog = new AuraDogActor();

    // Kiểm tra cấu trúc phân tầng trong dogBodyContainer:
    // sackContainer PHẢI nằm ở index nhỏ hơn bodyContainer/bodyG (lớp phía sau)
    const children = dog.dogBodyContainer.children;
    const sackIndex = children.indexOf(dog.sackContainer);
    expect(sackIndex).toBeGreaterThanOrEqual(0);

    // sackContainer phải là phần tử đầu tiên trong dogBodyContainer (hoặc trước bodyG)
    expect(sackIndex).toBe(0);

    // Kiểm tra vị trí miệng bao tải sau lưng
    const mouthPos = dog.getSackMouthPosition();
    expect(mouthPos).toBeDefined();
    expect(typeof mouthPos.x).toBe('number');
    expect(typeof mouthPos.y).toBe('number');

    dog.destroy();
  });

  it('5. Hoạt ảnh kéo dây rút bao: Miệng bao và dây rút thu lại khớp nhau từng frame', () => {
    const dog = new AuraDogActor();

    // Ban đầu cinchRatio = 0 (miệng mở rộng)
    expect(dog.cinchRatio).toBe(0);

    // Thắt dây rút ở 50%
    dog.setDrawstringCinch(0.5);
    expect(dog.cinchRatio).toBe(0.5);

    // Thắt chặt hoàn toàn ở 100%
    dog.setDrawstringCinch(1.0);
    expect(dog.cinchRatio).toBe(1.0);

    dog.destroy();
  });

  it('6. Cơ chế bắt: Túm/móc cổ áo -> nhấc bổng vùng vẫy -> bỏ vào bao tải thần kỳ', () => {
    const dog = new AuraDogActor();
    const p1: Person = { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const s1 = new PersonSprite(p1, false, 0, 1000);

    expect(dog.absorbedCount).toBe(0);

    // Vươn tay/gậy móc cổ áo
    dog.setHookPose(1.0);
    expect(dog.hookArmProgress).toBe(1.0);

    // Bỏ vào bao tải: bao phồng to và rung nảy
    dog.absorbVictim(s1);
    expect(dog.absorbedCount).toBe(1);
    expect(dog.sackBulge).toBe(1.0);
    expect(s1.root.visible).toBe(false);

    // Cập nhật dao động rung nảy của bao tải
    dog.updateHover(1.0);
    expect(dog.sackBulge).toBeLessThan(1.0);

    dog.destroy();
    s1.destroy();
  });

  it('7. Hỗ trợ bắt nhân vật custom avatar (bò/thú cưng) vào bao tải thần', () => {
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
    expect(cowSprite.root.visible).toBe(false);

    dog.destroy();
    cowSprite.destroy();
  });

  it('8. Các hàm âm thanh Audio API (dog_aura, dog_tap, sack_pull, result_pop)', () => {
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

  it('9. Diễn hoạt lượt bốc auraDogMode.run hoàn tất mượt mà không lỗi với N=2', async () => {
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
  });

  it('10. Diễn hoạt lượt bốc auraDogMode.run chạy mượt mà với N lớn (N=5 và N=15)', async () => {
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

    await expect(auraDogMode.run(mockCtx, chosen5)).resolves.toBeUndefined();
    await expect(auraDogMode.run(mockCtx, chosen15)).resolves.toBeUndefined();
  });
});
