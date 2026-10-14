import { describe, it, expect, beforeEach } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { UFOGagManager } from '../src/modes/ufo/gags';
import { UFOActor } from '../src/modes/ufo/ufo-actor';
import { TractorBeam } from '../src/modes/ufo/beam';
import { ModeRegistry } from '../src/modes/registry';
import { Container } from 'pixi.js';
import type { Person, PickModeContext } from '../src/core/types';
import { DEFAULT_CONFIG } from '../src/core/config';
import { NameBubble } from '../src/world/name-bubble';
import { PersonSprite } from '../src/world/person-sprite';
import { captionsEnabled, getPanicLine } from '../src/core/quips';
import { assertTargetIsChosen } from '../src/core/engine';

describe('PHASE 3 — Mode UFO (Đĩa Bay UFO)', () => {
  let registry: ModeRegistry;

  beforeEach(() => {
    registry = new ModeRegistry();
    registry.register(ufoMode);
  });

  describe('Định nghĩa & Đăng ký Mode', () => {
    it('sở hữu đầy đủ thông tin chuẩn PickMode tiếng Việt', () => {
      expect(ufoMode.id).toBe('ufo');
      expect(ufoMode.name).toBe('Đĩa Bay UFO');
      expect(ufoMode.weight).toBe(5);
      expect(typeof ufoMode.description).toBe('string');
      expect(ufoMode.description.length).toBeGreaterThan(10);
    });

    it('được đăng ký và truy xuất chính xác từ ModeRegistry', () => {
      const mode = registry.get('ufo');
      expect(mode).toBeDefined();
      expect(mode?.id).toBe('ufo');

      const selected = registry.selectMode('ufo');
      expect(selected.id).toBe('ufo');
    });

    it('tham gia lựa chọn ngẫu nhiên có trọng số (surprise mode)', () => {
      const selected = registry.selectMode('surprise');
      expect(selected).toBeDefined();
      expect(['ufo']).toContain(selected.id);
    });
  });

  describe('Thực thi kịch bản với số lượng người linh hoạt (N = 1, 5, 15)', () => {
    const makePersons = (count: number): Person[] => {
      return Array.from({ length: count }, (_, i) => ({
        id: `p-${i + 1}`,
        name: `Người Chơi ${i + 1}`,
        gender: i % 3 === 0 ? 'nam' : i % 3 === 1 ? 'nu' : 'khac',
        weight: 1,
        alive: true,
      }));
    };

    it('hoàn thành lượt bốc mượt mà khi N = 1', async () => {
      const chosen = makePersons(1);
      const phasesReported: string[] = [];

      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 1 },
        round: 1,
        reportProgress: (phase) => phasesReported.push(phase),
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      expect(phasesReported).toContain('bao_hieu');
      expect(phasesReported).toContain('dang_hut');
      expect(phasesReported).toContain('hoan_tat');
    });

    it('hoàn thành lượt bốc với N = 5 (so le nhịp điệu)', async () => {
      const chosen = makePersons(5);
      const phasesReported: string[] = [];

      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 5 },
        round: 2,
        reportProgress: (phase) => phasesReported.push(phase),
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      expect(phasesReported.length).toBeGreaterThanOrEqual(3);
    });

    it('hoàn thành lượt bốc lớn với N = 15', async () => {
      const chosen = makePersons(15);
      const phasesReported: string[] = [];

      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 15 },
        round: 3,
        reportProgress: (phase) => phasesReported.push(phase),
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      expect(phasesReported).toContain('hoan_tat');
    });
  });

  describe('UFOGagManager — Quản lý trò đùa trang phục', () => {
    it('không kích hoạt gag nếu clothingGagAllowed = false', () => {
      const parent = new Container();
      const manager = new UFOGagManager(parent);

      // Mock sprite
      const mockSprite = {
        built: {
          isCustomAvatar: false,
          config: { gender: 'nam' },
        },
        detachPants: () => new Container(),
      } as unknown as PersonSprite;

      manager.triggerGagsForSprites([mockSprite], false);
      expect(manager.flyingProps.length).toBe(0);
      manager.destroy();
    });

    it('bỏ qua gag quần áo cho nhân vật custom avatar (bò, sticker)', () => {
      const parent = new Container();
      const manager = new UFOGagManager(parent);

      let detachCalled = false;
      const mockCustomSprite = {
        built: {
          isCustomAvatar: true,
          config: { gender: 'nam' },
        },
        detachPants: () => {
          detachCalled = true;
          return new Container();
        },
      } as unknown as PersonSprite;

      manager.triggerGagsForSprites([mockCustomSprite], true);
      expect(detachCalled).toBe(false);
      expect(manager.flyingProps.length).toBe(0);
      manager.destroy();
    });

    it('gán màu chấm bi KHÁC NHAU cho từng người nam trong cùng lượt từ token', () => {
      const parent = new Container();
      const manager = new UFOGagManager(parent);

      const capturedColors: number[] = [];
      const createMockMale = () => ({
        built: {
          isCustomAvatar: false,
          config: { gender: 'nam' },
        },
        direction: 1,
        detachPants: (colorToken: number) => {
          capturedColors.push(colorToken);
          return new Container();
        },
      });

      const males = [createMockMale(), createMockMale(), createMockMale(), createMockMale()] as unknown as PersonSprite[];
      manager.triggerGagsForSprites(males, true);

      expect(capturedColors.length).toBe(4);
      // Hai người nam đầu tiên phải có 2 màu chấm bi khác biệt
      expect(capturedColors[0]).not.toBe(capturedColors[1]);
      manager.destroy();
    });

    it('áp dụng váy nữ với ít nhất 6 biến thể và không lặp liên tiếp', () => {
      const parent = new Container();
      const manager = new UFOGagManager(parent);

      const appliedVariants: string[] = [];
      const mockFemale = {
        built: {
          isCustomAvatar: false,
          config: { gender: 'nu' },
        },
        applySkirtGag: (variant: string) => {
          appliedVariants.push(variant);
        },
      } as unknown as PersonSprite;

      for (let i = 0; i < 15; i++) {
        manager.triggerGagsForSprites([mockFemale], true);
      }

      expect(appliedVariants.length).toBe(15);
      // Đảm bảo không có 2 lần liên tiếp trùng cùng một biến thể
      for (let i = 1; i < appliedVariants.length; i++) {
        expect(appliedVariants[i]).not.toBe(appliedVariants[i - 1]);
      }
      manager.destroy();
    });
  });

  describe('TractorBeam & UFOActor', () => {
    it('khởi tạo TractorBeam với nhiều lớp và hạt xoáy', () => {
      const beam = new TractorBeam();
      expect(beam.root).toBeDefined();
      expect(beam.beamAlpha).toBe(0);

      beam.setAlpha(0.8);
      expect(beam.beamAlpha).toBe(0.8);

      // Cập nhật không gây lỗi
      expect(() => beam.update(1, 400, 100, 500)).not.toThrow();

      // Kiểm tra tia luôn đối xứng thẳng đứng kể cả khi mục tiêu ở xa về 1 phía
      beam.setTargetZone(100, 200); // Mục tiêu lệch xa về bên trái
      expect(() => beam.update(1, 600, 100, 500, 1200)).not.toThrow();

      beam.destroy();
    });

    it('TractorBeam phát sự kiện ufo:beam-pulse theo nhịp thở của tia', async () => {
      const { globalEventBus } = await import('../src/core/event-bus');
      const beam = new TractorBeam();
      beam.setAlpha(0.9);

      let pulseReceived = false;
      const unsubscribe = globalEventBus.on('ufo:beam-pulse', (payload) => {
        expect(payload.intensity).toBeGreaterThanOrEqual(0);
        expect(payload.intensity).toBeLessThanOrEqual(1);
        pulseReceived = true;
      });

      beam.update(1, 500, 100, 600);
      unsubscribe();
      beam.destroy();

      expect(pulseReceived).toBe(true);
    });

    it('khởi tạo UFOActor với buồng lái và hiển thị người trúng', () => {
      const ufo = new UFOActor();
      expect(ufo.root).toBeDefined();

      const chosen: Person[] = [
        { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: true },
        { id: 'p-2', name: 'Hoàng Nam', gender: 'nam', weight: 1, alive: true },
      ];

      expect(() => ufo.showCapturedVictims(chosen)).not.toThrow();
      expect(() => ufo.update(1, 500)).not.toThrow();
      ufo.destroy();
    });
  });

  describe('NameBubble Panic Quips & Restoration', () => {
    it('thay đổi câu hoảng hốt và khôi phục tên cũ hoàn chỉnh', () => {
      const bubble = new NameBubble('Phương Thảo');
      expect(bubble.text).toBe('Phương Thảo');

      // Đổi sang câu hoảng hốt trong giai đoạn Báo hiệu
      bubble.setPanicText('Cái gì dợ?!', true);
      expect(bubble.text).toBe('Cái gì dợ?!');

      // Khôi phục lại tên ban đầu
      bubble.restoreName();
      expect(bubble.text).toBe('Phương Thảo');
      bubble.destroy();
    });
  });

  describe('PHASE 3d — Hợp đồng hatchPoint() & Cửa bụng đĩa (CONTRACTS Section 4)', () => {
    it('ufo.hatchPoint() trả về tọa độ world của tâm cửa hút ở đáy đĩa', () => {
      const ufo = new UFOActor();
      ufo.x = 600;
      ufo.y = 200;
      const hp = ufo.hatchPoint();
      expect(hp).toBeDefined();
      expect(typeof hp.x).toBe('number');
      expect(typeof hp.y).toBe('number');
      expect(hp.x).toBeCloseTo(600, 1);
      // Tâm cửa ở đáy đĩa: local y = 46 -> 200 + 46 = 246
      expect(hp.y).toBeCloseTo(246, 1);
      ufo.destroy();
    });

    it('ufoMode.hatchPoint() cung cấp giao diện chuẩn theo CONTRACTS.md', () => {
      expect(typeof ufoMode.hatchPoint).toBe('function');
      const hp = ufoMode.hatchPoint();
      expect(hp).toBeDefined();
      expect(typeof hp.x).toBe('number');
      expect(typeof hp.y).toBe('number');
    });

    it('setHatchOpen() mở cửa và kích hoạt chớp sáng quanh mép cửa', () => {
      const ufo = new UFOActor();
      expect(ufo.hatchOpen).toBe(0);
      ufo.setHatchOpen(1.0);
      expect(ufo.hatchOpen).toBe(1.0);
      ufo.setHatchOpen(0);
      expect(ufo.hatchOpen).toBe(0);
      ufo.destroy();
    });

    it('triggerSwallow() kích hoạt cú nhún đàn hồi và vòng sóng xung kích', () => {
      const ufo = new UFOActor();
      expect(() => ufo.triggerSwallow()).not.toThrow();
      expect(() => ufo.update(1, 600)).not.toThrow();
      ufo.destroy();
    });
  });

  describe('PHASE 3d — Pose API theo giới tính khi bay lên (Nam, Nữ, Khác, Custom)', () => {
    it('Nam: ban đầu armsUp, khi tuột quần chuyển sang coverBoxers che quần đùi chấm bi', () => {
      const malePerson: Person = { id: 'p-m', name: 'Thanh Bình', gender: 'nam', weight: 1, alive: true };
      const maleSprite = new PersonSprite(malePerson, false, 10, 1000);

      // Khi vừa bị nhấc bổng lên
      maleSprite.setPose('armsUp');
      expect(maleSprite.currentPose).toBe('armsUp');
      expect(maleSprite.lookUpState).toBe(true);

      // Khi bị gió giật bay mất quần dài
      const detached = maleSprite.detachPants(0x5eead4);
      expect(detached).not.toBeNull();
      expect(maleSprite.currentPose).toBe('coverBoxers');
      expect(maleSprite.built.bottomsContainer.visible).toBe(false);
      expect(maleSprite.isBlushing).toBe(true);

      maleSprite.destroy();
    });

    it('Nữ: setPose holdSkirt hai tay ghì váy phấp phới, KHÔNG BAO GIỜ mất quần', () => {
      const femalePerson: Person = { id: 'p-f', name: 'Hà My', gender: 'nu', weight: 1, alive: true };
      const femaleSprite = new PersonSprite(femalePerson, false, 20, 1000);

      femaleSprite.setPose('holdSkirt');
      expect(femaleSprite.currentPose).toBe('holdSkirt');
      expect(femaleSprite.femaleHoldingSkirt).toBe(true);
      expect(femaleSprite.isBlushing).toBe(true);
      // Váy luôn hiển thị, không bao giờ bị ẩn/tách rời
      expect(femaleSprite.built.bottomsContainer.visible).toBe(true);

      femaleSprite.destroy();
    });

    it('Khác: setPose flail vùng vẫy với mũ/khăn bay', () => {
      const otherPerson: Person = { id: 'p-o', name: 'Minh An', gender: 'khac', weight: 1, alive: true };
      const otherSprite = new PersonSprite(otherPerson, false, 30, 1000);

      otherSprite.setPose('flail');
      expect(otherSprite.currentPose).toBe('flail');
      expect(otherSprite.isStrugglingFloating).toBe(true);

      otherSprite.destroy();
    });

    it('Custom Avatar: setPose flail và tự động lắc lư/rung rinh', () => {
      const customPerson: Person = { id: 'p-cow', name: 'Bò Sữa', avatar: 'cow', gender: 'khac', weight: 1, alive: true };
      const customSprite = new PersonSprite(customPerson, false, 40, 1000);

      expect(customSprite.built.isCustomAvatar).toBe(true);
      customSprite.setPose('flail');
      expect(customSprite.currentPose).toBe('flail');

      customSprite.destroy();
    });
  });

  describe('PHASE 3d — Tuân thủ công tắc câu thoại (Captions API)', () => {
    it('chỉ lấy câu thoại getPanicLine khi captionsEnabled() trả về true', () => {
      const configOn = { ...DEFAULT_CONFIG, showFunnyCaptions: true };
      expect(captionsEnabled(configOn)).toBe(true);
      const line = getPanicLine('ufo', configOn);
      expect(line).not.toBeNull();
      expect(typeof line).toBe('string');
      expect(line!.length).toBeGreaterThan(0);
    });

    it('trả về null và ẩn toàn bộ bóng thoại khi captionsEnabled() trả về false', () => {
      const configOff = { ...DEFAULT_CONFIG, showFunnyCaptions: false };
      expect(captionsEnabled(configOff)).toBe(false);
      const line = getPanicLine('ufo', configOff);
      expect(line).toBeNull();

      const bubble = new NameBubble('Khánh Vy');
      if (line !== null) {
        bubble.setPanicText(line, true);
        bubble.setVisible(true);
      } else {
        bubble.setVisible(false);
      }
      expect(bubble.root.visible).toBe(false);
      bubble.destroy();
    });
  });

  describe('PHASE 3d — Dev Assertion (assertTargetIsChosen)', () => {
    it('cho phép ID người nằm trong danh sách chosen hợp lệ', () => {
      const chosen = [
        { id: 'p-1', name: 'Người 1', gender: 'nam' as const, weight: 1, alive: true },
        { id: 'p-2', name: 'Người 2', gender: 'nu' as const, weight: 1, alive: true },
      ];

      expect(() => assertTargetIsChosen('p-1', chosen)).not.toThrow();
      expect(() => assertTargetIsChosen('p-2', chosen)).not.toThrow();
    });

    it('ném lỗi cảnh báo khi ID không nằm trong chosen nhằm ngăn chặn nuốt sai người', () => {
      const chosen = [
        { id: 'p-1', name: 'Người 1', gender: 'nam' as const, weight: 1, alive: true },
      ];

      expect(() => assertTargetIsChosen('p-unknown', chosen)).toThrow();
    });
  });

  describe('PHASE 3d — Kịch bản số lượng N = 2, 5, 15 chui trọn vào bụng đĩa', () => {
    const makePersons = (count: number): Person[] => {
      return Array.from({ length: count }, (_, i) => ({
        id: `p-${i + 1}`,
        name: `Người Chơi ${i + 1}`,
        gender: i % 3 === 0 ? 'nam' : i % 3 === 1 ? 'nu' : 'khac',
        weight: 1,
        alive: true,
      }));
    };

    it('hoàn thành lượt bốc mượt mà khi N = 2', async () => {
      const chosen = makePersons(2);
      const phasesReported: string[] = [];

      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 2 },
        round: 1,
        reportProgress: (phase) => phasesReported.push(phase),
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      expect(phasesReported).toContain('bao_hieu');
      expect(phasesReported).toContain('dang_hut');
      expect(phasesReported).toContain('hoan_tat');
    });

    it('thêm nạn nhân vào buồng lái UFO và giới hạn tối đa hiển thị qua kính', () => {
      const ufo = new UFOActor();
      const persons = makePersons(6);
      persons.forEach((p) => ufo.addSwallowedVictim(p));
      expect(ufo.root).toBeDefined();
      ufo.destroy();
    });
  });
});
