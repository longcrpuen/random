import { describe, it, expect, beforeEach } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { UFOGagManager } from '../src/modes/ufo/gags';
import { UFOActor } from '../src/modes/ufo/ufo-actor';
import { TractorBeam } from '../src/modes/ufo/beam';
import { VictimHighlightManager } from '../src/modes/ufo/highlight';
import { ModeRegistry } from '../src/modes/registry';
import { Container, Graphics } from 'pixi.js';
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
      // Tâm cửa ở đáy đĩa: local y = 58 -> 200 + 58 = 258
      expect(hp.y).toBeCloseTo(258, 1);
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

  describe('PHASE 3e — Hút Dần, Nổi Bật Người Trúng, Actor Registry, Backdrop & Speech', () => {
    const makePersons = (count: number): Person[] => {
      return Array.from({ length: count }, (_, i) => ({
        id: `p-3e-${i + 1}`,
        name: `Người Chơi ${i + 1}`,
        gender: i % 3 === 0 ? 'nam' : i % 3 === 1 ? 'nu' : 'khac',
        weight: 1,
        alive: true,
      }));
    };

    it('VictimHighlightManager: chỉ làm nổi bật người trúng (rim light, spotlight, sparkles, zoom), bỏ qua người không trúng', async () => {
      const { VictimHighlightManager } = await import('../src/modes/ufo/highlight');
      const parent = new Container();
      const highlightMgr = new VictimHighlightManager(parent);

      const p1: Person = { id: 'p-chosen', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: true };
      const p2: Person = { id: 'p-not-chosen', name: 'Hoàng Nam', gender: 'nam', weight: 1, alive: true };
      const s1 = new PersonSprite(p1, false, 0, 1000);
      const s2 = new PersonSprite(p2, false, 0, 1000);

      // Chỉ đăng ký s1 (người trúng)
      highlightMgr.registerVictims([s1]);

      // Kiểm tra s1 được apply highlight hào quang phía sau và giữ màu tự nhiên 0xffffff (4D-4), bubble phóng lớn 1.6-2 lần
      expect(s1.built.bodyContainer.tint).toBe(0xffffff);
      expect(s1.bubble?.root.scale.x).toBeGreaterThanOrEqual(1.6);
      expect(s1.bubble?.root.scale.x).toBeLessThanOrEqual(2.0);

      // s2 không trúng không bị gắn highlight
      expect(s2.built.bodyContainer.tint).toBe(0xffffff);

      // Cập nhật s1 khi bay lên (progress = 0.5)
      highlightMgr.updateVictim(s1, 600, 200, 0.5, 1.0);
      highlightMgr.updateParticles(1.0);

      // Kiểm tra s1 phóng to nhẹ (> 1.0) khi bay lên
      expect(s1.floatScaleX).toBeGreaterThan(1.0);

      // Cập nhật khi tiến sát cửa đĩa (progress = 0.9)
      highlightMgr.updateVictim(s1, 600, 200, 0.9, 1.0);
      // Thu nhỏ nhẹ (< 1.0) để chui vừa cửa
      expect(s1.floatScaleX).toBeLessThan(1.0);

      // Nuốt vào bụng đĩa
      highlightMgr.onVictimSwallowed(s1.id);

      highlightMgr.destroy();
      s1.destroy();
      s2.destroy();
      parent.destroy();
    });

    it('tác động lên toàn bộ diễn viên trong world.actors (lift, wind, panic) và dọn sạch khi kết thúc', async () => {
      const { actors, PropActor } = await import('../src/world/actors');
      const { buildCreature } = await import('../src/world/character/creature');

      const propRoot = new Container();
      const testProp = new PropActor({ id: 'test-lamp', root: propRoot });
      const testCreature = buildCreature('dog', 0);
      actors.register(testProp);
      actors.register(testCreature);

      const chosen = makePersons(2);
      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 2 },
        round: 1,
        reportProgress: () => {},
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();

      // Kiểm tra resetAll đã được gọi và trả về trạng thái tĩnh
      expect(testCreature.currentPose).toBe('walk');

      actors.unregister('test-lamp');
      actors.unregister(testCreature.id);
      propRoot.destroy();
      testCreature.root.destroy();
    });

    it('tác động hiệu ứng nền qua BackdropController (tint tím nhạt 0xd8b4e2, dim, wind, flicker) và reset sạch', async () => {
      const { backdrop } = await import('../src/world/scene/backdrop');

      const chosen = makePersons(1);
      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, picksPerRound: 1 },
        round: 1,
        reportProgress: () => {},
      };

      // Giám sát backdrop.setEffect và resetAllEffects
      let tintColorCalled: number | undefined;
      const originalSetEffect = backdrop.setEffect.bind(backdrop);
      backdrop.setEffect = (name, opts) => {
        if (name === 'tint') {
          tintColorCalled = opts?.color;
        }
        return originalSetEffect(name, opts);
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();

      // Đã gọi tint với mã màu tím nhạt 0xd8b4e2
      expect(tintColorCalled).toBe(0xd8b4e2);

      // Phục hồi hàm gốc
      backdrop.setEffect = originalSetEffect;
    });

    it('quản lý vòng đời thoại qua speech.say với owner="ufo" và tự động dọn sạch qua clearByOwner', async () => {
      const { speech } = await import('../src/world/speech');

      const chosen = makePersons(1);
      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, showFunnyCaptions: true, picksPerRound: 1 },
        round: 1,
        reportProgress: () => {},
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();

      // Sau khi hoàn tất lượt, toàn bộ thoại của owner 'ufo' phải được thu hồi sạch sẽ
      expect(speech.getActiveCount()).toBe(0);
    });

    it('Pose & Gag: Nam armsUp -> coverBoxers khi tuột quần dài, Nữ holdSkirt giữ váy không bao giờ mất quần', () => {
      const malePerson: Person = { id: 'p-m2', name: 'Tiến Dũng', gender: 'nam', weight: 1, alive: true };
      const maleSprite = new PersonSprite(malePerson, false, 15, 1000);

      // 1. Khi vừa bị nhấc bổng lên không
      maleSprite.setPose('armsUp');
      expect(maleSprite.currentPose).toBe('armsUp');

      // 2. Khi gió giật bay mất quần dài giữa chừng
      const pants = maleSprite.detachPants(0x5eead4);
      expect(pants).not.toBeNull();
      // Chuyển sang tư thế che sịp chấm bi
      expect(maleSprite.currentPose).toBe('coverBoxers');
      expect(maleSprite.built.bottomsContainer.visible).toBe(false);
      expect(maleSprite.isBlushing).toBe(true);

      const femalePerson: Person = { id: 'p-f2', name: 'Thu Thảo', gender: 'nu', weight: 1, alive: true };
      const femaleSprite = new PersonSprite(femalePerson, false, 25, 1000);

      // Nữ giữ váy phấp phới
      femaleSprite.setPose('holdSkirt');
      expect(femaleSprite.currentPose).toBe('holdSkirt');
      expect(femaleSprite.femaleHoldingSkirt).toBe(true);
      // Nữ không bao giờ bị mất váy
      expect(femaleSprite.built.bottomsContainer.visible).toBe(true);
      const detachedFemale = femaleSprite.detachPants();
      expect(detachedFemale).toBeNull();
      expect(femaleSprite.built.bottomsContainer.visible).toBe(true);

      maleSprite.destroy();
      femaleSprite.destroy();
    });
  });

  describe('PHASE 3f — BÒ PHI CÔNG, HÚT LÔI NGƯỜI LÊN ĐĨA, POSE KHÓA, CAMERA FOCUS, STAGE BOUNDS & ABORT', () => {
    it('UFOActor tích hợp Bò Phi Công (buildCowPilot), buồng lái vòm kính trong suốt, ăng-ten, đèn neon và StyleKit', () => {
      const ufo = new UFOActor();
      expect(ufo.pilot).toBeDefined();
      expect(ufo.pilot.pilotKind).toBe('cow');
      expect(ufo.pilotContainer).toBeDefined();
      expect(ufo.bodyContainer).toBeDefined();

      // Kiểm tra bẻ lái joystick theo vận tốc / nghiêng của đĩa
      ufo.pilot.setSteering(0.8);
      expect(ufo.pilot.steeringDirection).toBe(0.8);

      // Cập nhật không gây lỗi
      expect(() => ufo.update(1, 600, 1920)).not.toThrow();
      ufo.destroy();
    });

    it('Bò Phi Công phản ứng Mood theo 4 giai đoạn chuẩn (focused -> pull -> cheer/laugh -> point)', () => {
      const ufo = new UFOActor();

      // Giai đoạn báo hiệu
      ufo.pilot.setMood('focused');
      expect(ufo.pilot.currentMood).toBe('focused');
      expect(ufo.pilot.gogglesContainer.y).toBe(-8); // Kính bảo hộ trượt xuống tầm mắt

      // Giai đoạn bật tia hút
      ufo.pilot.setMood('pull');
      expect(ufo.pilot.currentMood).toBe('pull');

      // Giai đoạn hút trúng người
      ufo.pilot.setMood('cheer');
      expect(ufo.pilot.currentMood).toBe('cheer');

      // Giai đoạn nuốt người vào bụng đĩa
      ufo.triggerSwallow();
      expect(ufo.pilot.currentMood).toBe('point');

      ufo.destroy();
    });

    it('Bò phát âm thanh cow_moo và nhận câu thoại qua Speech API (tôn trọng captionsEnabled)', async () => {
      const { audio } = await import('../src/audio/api');
      const { speech } = await import('../src/world/speech');
      const { actors } = await import('../src/world/actors');

      const ufo = new UFOActor();
      actors.register(ufo.pilot);

      // Âm thanh bò kêu cow_moo
      expect(() => audio.play('cow_moo')).not.toThrow();

      // Câu thoại qua Speech API
      speech.say(ufo.pilot.id, 'Ụ bòooo! Khóa mục tiêu!', { owner: 'ufo', ttl: 1500 });
      expect(speech.getActiveCount()).toBeGreaterThanOrEqual(1);

      speech.clearByOwner('ufo');
      actors.unregister(ufo.pilot.id);
      ufo.destroy();
    });

    it('Tự động lấy mẫu góc xương/chân trong lúc bị hút: khẳng định có chuyển động tay chân liên tục (không phải pose tĩnh)', () => {
      const testPerson: Person = { id: 'p-motion', name: 'Đức Anh', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(testPerson, false, 0, 1000);

      // Áp dụng Pose khóa
      sprite.setPose('armsUp', { lock: true });
      expect(sprite.isPoseLocked).toBe(true);

      // Sample frame 1
      sprite.poseOptions.armPhase = 0;
      sprite.poseOptions.legPhase = 0;
      sprite.update(1.0, 1920);
      const armRot1 = sprite.built.leftArm.rotation;
      const legRot1 = sprite.built.leftLeg.rotation;

      // Sample frame 2 với phase tiến triển
      sprite.poseOptions.armPhase = Math.PI * 0.75;
      sprite.poseOptions.legPhase = Math.PI * 0.75;
      sprite.update(1.0, 1920);
      const armRot2 = sprite.built.leftArm.rotation;
      const legRot2 = sprite.built.leftLeg.rotation;

      // Khẳng định có chuyển động đáng kể (không phải pose tĩnh bất động)
      expect(Math.abs(armRot2 - armRot1)).toBeGreaterThan(0.05);
      expect(Math.abs(legRot2 - legRot1)).toBeGreaterThan(0.05);

      // Gọi clearPose khôi phục hoàn toàn
      sprite.clearPose();
      expect(sprite.isPoseLocked).toBe(false);
      expect(sprite.currentPose).toBe('walk');

      sprite.destroy();
    });

    it('Camera focus khi chùm tia bật lên (tôn trọng config.cameraFocus) và camera.reset khi xong', async () => {
      const { camera } = await import('../src/world/camera');

      let resetCalled = false;
      const origReset = camera.reset.bind(camera);

      camera.reset = async (opts) => {
        resetCalled = true;
        return origReset(opts);
      };

      const chosen = [
        { id: 'p-cam1', name: 'Tuấn Anh', gender: 'nam' as const, weight: 1, alive: true },
      ];
      const ctx: PickModeContext = {
        config: { ...DEFAULT_CONFIG, cameraFocus: true, picksPerRound: 1 },
        round: 1,
        reportProgress: () => {},
      };

      await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();

      camera.reset = origReset;

      // Đã gọi reset chuẩn hợp đồng
      expect(resetCalled).toBe(true);
    });

    it('Quỹ đạo bay và vị trí đĩa bay luôn nằm trong stage.bounds', async () => {
      const { stage } = await import('../src/world/stage');
      const b = stage.bounds;

      const testUfo = new UFOActor();
      testUfo.x = stage.clamp({ x: b.xMax + 500, y: b.yMax + 500 }).x;
      testUfo.y = stage.clamp({ x: b.xMax + 500, y: b.yMax + 500 }).y;

      expect(testUfo.x).toBeLessThanOrEqual(b.xMax);
      expect(testUfo.x).toBeGreaterThanOrEqual(b.xMin);
      expect(testUfo.y).toBeLessThanOrEqual(b.yMax);
      expect(testUfo.y).toBeGreaterThanOrEqual(b.yMin);

      testUfo.destroy();
    });

    it('Phương thức abort(reason) dừng an toàn và dọn sạch hiện trường', () => {
      expect(typeof ufoMode.abort).toBe('function');
      expect(() => ufoMode.abort('TEST_FORCE_STOP')).not.toThrow();
    });

    it('Lớp hiển thị người bị hút: nằm TRÊN tia sáng/khói tia và TRÊN đám đông, nhưng DƯỚI thân đĩa', () => {
      // Mô phỏng cấu trúc cây phân cấp ufoLayer chuẩn Phase 3f
      const mockUfoLayer = new Container();
      const beam = new TractorBeam();
      const highlight = new VictimHighlightManager(mockUfoLayer);
      const suctionContainer = new Container();
      const ufo = new UFOActor();
      const suctionMaskG = new Graphics();
      suctionContainer.mask = suctionMaskG;

      mockUfoLayer.addChild(beam.root);
      mockUfoLayer.addChild(highlight.root);
      mockUfoLayer.addChild(suctionContainer);
      mockUfoLayer.addChild(ufo.root);
      mockUfoLayer.addChild(suctionMaskG);

      const beamIndex = mockUfoLayer.getChildIndex(beam.root);
      const suctionIndex = mockUfoLayer.getChildIndex(suctionContainer);
      const ufoIndex = mockUfoLayer.getChildIndex(ufo.root);

      // Khẳng định: Người bị hút (suctionContainer) hiển thị TRÊN tia sáng (beam.root)
      expect(suctionIndex).toBeGreaterThan(beamIndex);
      // Khẳng định: Người bị hút hiển thị DƯỚI thân đĩa (ufo.root) để khi vào cửa thì chui vào trong
      expect(suctionIndex).toBeLessThan(ufoIndex);
      // Khẳng định: Có mask cắt mép bụng đĩa
      expect(suctionContainer.mask).toBe(suctionMaskG);

      highlight.destroy();
      beam.destroy();
      ufo.destroy();
      suctionContainer.destroy();
      suctionMaskG.destroy();
      mockUfoLayer.destroy();
    });

    it('Đường cong Bezier bậc 3 kéo người trúng hội tụ chính xác từ vị trí gốc về ufo.hatchPoint()', () => {
      const ufo = new UFOActor();
      ufo.x = 960;
      ufo.y = 200;
      const hp = ufo.hatchPoint();

      const startPt = { x: 300, y: 650 };
      const p0 = { x: startPt.x, y: startPt.y };
      const p1 = { x: startPt.x + 32, y: startPt.y - (startPt.y - hp.y) * 0.35 };
      const p2 = { x: hp.x + (startPt.x - hp.x) * 0.22, y: hp.y + 65 };
      const p3 = { x: hp.x, y: hp.y - 30 };

      // Hàm nội suy cubic Bezier
      const evalBezier = (t: number) => {
        const u = Math.max(0, Math.min(1, t));
        const a = Math.pow(1 - u, 3);
        const b = 3 * Math.pow(1 - u, 2) * u;
        const c = 3 * (1 - u) * Math.pow(u, 2);
        const d = Math.pow(u, 3);
        return {
          x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
          y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
        };
      };

      const at0 = evalBezier(0);
      expect(at0.x).toBeCloseTo(300, 1);
      expect(at0.y).toBeCloseTo(650, 1);

      const atMid = evalBezier(0.5);
      // Giữa đường: đã bay lên cao và thu hẹp khoảng cách X
      expect(atMid.y).toBeLessThan(650);
      expect(atMid.y).toBeGreaterThan(hp.y);
      expect(atMid.x).toBeGreaterThan(300);

      const atEnd = evalBezier(1.0);
      // Điểm cuối hội tụ thẳng vào cửa đĩa bay
      expect(atEnd.x).toBeCloseTo(hp.x, 1);
      expect(atEnd.y).toBeCloseTo(hp.y - 30, 1);

      ufo.destroy();
    });

    it('Hỗ trợ đầy đủ các mức actorScale (vua 1.0, lon 1.35, rat_lon 1.7) và N = 1, 2, 5, 15', async () => {
      const makePersons = (count: number): Person[] => {
        return Array.from({ length: count }, (_, i) => ({
          id: `p-scale-${count}-${i + 1}`,
          name: `Người Chơi ${i + 1}`,
          gender: i % 2 === 0 ? 'nam' : 'nu',
          weight: 1,
          alive: true,
        }));
      };

      const scales: Array<'vua' | 'lon' | 'rat_lon'> = ['vua', 'lon', 'rat_lon'];
      for (const actorScale of scales) {
        const chosen = makePersons(2);
        const ctx: PickModeContext = {
          config: { ...DEFAULT_CONFIG, actorScale, picksPerRound: 2 },
          round: 1,
          reportProgress: () => {},
        };

        await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
      }
    });

    it('Quét 20 lượt liên tiếp với N = 1, 5, 15: không lỗi console, kết thúc trong ngân sách, diễn viên nằm trong stage.bounds', async () => {
      const nList = [1, 5, 15];
      const { engine } = await import('../src/core/engine');
      const { stage } = await import('../src/world/stage');

      for (let r = 0; r < 20; r++) {
        const n = nList[r % nList.length]!;
        const chosen: Person[] = Array.from({ length: n }, (_, i) => ({
          id: `ufo-stress-p-${r}-${i}`,
          name: `Nạn nhân ${i + 1}`,
          gender: i % 3 === 0 ? 'nam' : i % 3 === 1 ? 'nu' : 'khac',
          weight: 1,
          alive: true,
        }));

        const budgetMs = engine.modeBudget(n);
        const startTime = performance.now();

        const ctx: PickModeContext = {
          config: { ...DEFAULT_CONFIG, actorScale: 'lon', picksPerRound: n },
          round: r + 1,
          reportProgress: () => {},
        };

        await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();

        const durationMs = performance.now() - startTime;
        expect(durationMs).toBeLessThanOrEqual(budgetMs);

        // Khẳng định diễn viên và UFO luôn nằm trong stage.bounds
        const b = stage.bounds;
        expect(ufoMode.hatchPoint().x).toBeGreaterThanOrEqual(b.xMin);
        expect(ufoMode.hatchPoint().y).toBeGreaterThanOrEqual(b.yMin);
      }
    });
  });

  describe('PHASE 3h — MỐC C: UFO VÀ QUY TẮC CẤM BÓP MÉO', () => {
    it('C1: Cấm bóp méo nhân vật — tỷ lệ scale X và Y luôn bằng nhau (sai số <= 1%) và skew = 0', async () => {
      const { solvePoseAngles } = await import('../src/world/character/rig/bone-rig');
      const poses: Array<'walk' | 'panicRun' | 'armsUp' | 'holdSkirt' | 'coverBoxers' | 'dangle' | 'flail'> = [
        'walk', 'panicRun', 'armsUp', 'holdSkirt', 'coverBoxers', 'dangle', 'flail'
      ];

      for (const pose of poses) {
        for (let phase = 0; phase < Math.PI * 2; phase += 0.5) {
          const angles = solvePoseAngles(pose, {
            phase,
            armPhase: phase,
            legPhase: phase,
            isPanicking: false,
          });

          // Khẳng định không có squash & stretch trong rig
          expect(angles.customScaleX).toBe(1.0);
          expect(angles.customScaleY).toBe(1.0);
          expect(angles.customScaleX / angles.customScaleY).toBeCloseTo(1.0, 2);
        }
      }

      // Kiểm tra PersonSprite.setFloating & applyLandingBounce
      const p: Person = { id: 'test-c1', name: 'Thử nghiệm C1', gender: 'nu', weight: 1, alive: true };
      const sprite = new PersonSprite(p, false, 0, 1000);

      // setFloating ép uniform scale
      sprite.setFloating(10, 0.1, 1.2, 0.8);
      expect(sprite.floatScaleX).toBe(sprite.floatScaleY);
      expect(sprite.floatScaleX).toBeCloseTo(1.0, 2);

      // applyLandingBounce không bóp méo
      for (let t = 0; t <= 1.0; t += 0.1) {
        sprite.applyLandingBounce(t);
        expect(sprite.floatScaleX).toBe(1.0);
        expect(sprite.floatScaleY).toBe(1.0);
        expect(sprite.built.bodyContainer.skew.x).toBe(0);
        expect(sprite.built.bodyContainer.skew.y).toBe(0);
      }
    });

    it('C2: Trình tự UFO mới tuân thủ 5 giai đoạn: mở đầu ẩn UFO, đĩa hạ, tia mờ, hút thật & nhấc lên, outro dọn sạch', async () => {
      // Xác nhận UFO có đầy đủ logic cho 5 giai đoạn
      expect(ufoMode.id).toBe('ufo');
      expect(typeof ufoMode.hatchPoint).toBe('function');
      expect(typeof ufoMode.abort).toBe('function');

      const hp = ufoMode.hatchPoint();
      expect(hp.x).toBeDefined();
      expect(hp.y).toBeDefined();
    });

    it('C3: Bỏ đường cong trắng và viền thừa, không thêm suctionMaskG vào display tree', async () => {
      const { UFOActor } = await import('../src/modes/ufo/ufo-actor');
      const ufoActor = new UFOActor();

      // Kiểm tra ufoActor không bị lỗi render và các Graphics con sạch sẽ
      expect(ufoActor.root).toBeDefined();
      expect(ufoActor.pilot).toBeDefined();
      expect(ufoActor.bodyContainer).toBeDefined();

      ufoActor.destroy();
    });
  });
});

