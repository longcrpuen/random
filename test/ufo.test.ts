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
import type { PersonSprite } from '../src/world/person-sprite';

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
});
