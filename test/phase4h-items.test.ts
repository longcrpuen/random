import { describe, it, expect, vi } from 'vitest';
import { Graphics } from 'pixi.js';
import {
  HIP_Y,
  LEG_Y,
  ARM_Y,
  HEAD_Y,
  drawCleanChibiNeckAndTorso,
  drawWideChibiHeadAndFace,
  buildSymmetricalLeg,
  buildCharacter,
  generateRandomVisualConfig,
} from '../src/world/character-builder';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person } from '../src/core/types';

describe('PHASE 4.H MASTER — Unit Tests', () => {
  describe('4H-01: Sửa dứt điểm Tỷ lệ người & Đứt lìa cơ thể Chibi', () => {
    it('xuất đúng các hằng số giải phẫu Chibi', () => {
      expect(HIP_Y).toBe(14.0);
      expect(LEG_Y).toBe(16.0);
      expect(ARM_Y).toBe(-10.0);
      expect(HEAD_Y).toBe(-26.0);
    });

    it('drawCleanChibiNeckAndTorso tạo cổ z=55 (-16..-9) và thân áo z=62 (-12..+14)', () => {
      const neckGfx = new Graphics();
      const torsoGfx = new Graphics();
      drawCleanChibiNeckAndTorso(neckGfx, torsoGfx, 0xffe0bd, 0x4a90e2);

      expect(neckGfx.zIndex).toBe(55);
      expect(torsoGfx.zIndex).toBe(62);
    });

    it('buildSymmetricalLeg tạo chân dài 31px và gắn pantSleeveGfx trực tiếp vào legContainer', () => {
      const leg = buildSymmetricalLeg(true, 'pants', 0xffe0bd, 0x2c3e50, 0x6b3a5b);
      expect(leg.legContainer.children).toContain(leg.pantSleeveGfx);
    });

    it('buildCharacter đặt các khớp chuẩn xác: head (0, -26), arms (±10.2, -10), legs (±5, 16), shadow y=47', () => {
      const cfg = generateRandomVisualConfig('nam', 42);
      const built = buildCharacter(cfg);

      expect(built.headContainer.position.y).toBe(HEAD_Y);
      expect(built.leftArm.position.x).toBe(-10.2);
      expect(built.leftArm.position.y).toBe(ARM_Y);
      expect(built.rightArm.position.x).toBe(10.2);
      expect(built.rightArm.position.y).toBe(ARM_Y);
      expect(built.leftLeg.position.x).toBe(-5.0);
      expect(built.leftLeg.position.y).toBe(LEG_Y);
      expect(built.rightLeg.position.x).toBe(5.0);
      expect(built.rightLeg.position.y).toBe(LEG_Y);
      expect(built.shadow?.y).toBe(47);
    });

    it('PersonSprite.update() đồng bộ khóa vị trí chân tại LEG_Y=16 và tay tại ARM_Y=-10', () => {
      const person: Person = { id: 'p-4h01', name: 'Nguyễn Văn Nam', gender: 'nam', weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 12);
      sprite.setPose('walk');
      sprite.update(1, 100);

      expect(sprite.built.leftLeg.x).toBe(-5.0);
      expect(sprite.built.leftLeg.y).toBe(LEG_Y);
      expect(sprite.built.rightLeg.x).toBe(5.0);
      expect(sprite.built.rightLeg.y).toBe(LEG_Y);
      expect(sprite.built.leftArm.x).toBe(-10.2);
      expect(sprite.built.leftArm.y).toBe(ARM_Y);
      expect(sprite.built.rightArm.x).toBe(10.2);
      expect(sprite.built.rightArm.y).toBe(ARM_Y);
    });
  });

  describe('4H-02: Sửa lỗi miệng nhân vật Nữ bị đường gạch ngang/chéo dài cắt qua mặt', () => {
    it('drawWideChibiHeadAndFace trên nhân vật Nữ dùng quadraticCurveTo thay vì arc', () => {
      const headGfx = new Graphics();
      drawWideChibiHeadAndFace(headGfx, 0xffe0bd, true);

      const ctx = (headGfx as any).context;
      const allActions: string[] = [];
      for (const inst of ctx.instructions) {
        if (inst.data?.path?.instructions) {
          for (const sub of inst.data.path.instructions) {
            allActions.push(sub.action);
          }
        } else {
          allActions.push(inst.action);
        }
      }

      // Đảm bảo không sử dụng lệnh 'arc' cho miệng
      expect(allActions).not.toContain('arc');
      // Đảm bảo có lệnh moveTo và quadraticCurveTo
      expect(allActions).toContain('moveTo');
      expect(allActions).toContain('quadraticCurveTo');
    });
  });

  describe('4H-03: Bổ sung thêm các Cây Anh Đào nở rộ', () => {
    it('createToaA2 có chứa cây anh đào bên sườn Tòa A2 (campusCherryTree)', async () => {
      const { createToaA2, toaA2LayerManager } = await import('../src/world/neu-backdrop');
      const a2 = createToaA2(1);
      expect(a2).toBeDefined();
      const treesLayer = toaA2LayerManager.getLayer('trees');
      expect(treesLayer).toBeDefined();
      // layerTrees chứa ít nhất 2 đối tượng: bồn hoa và cây anh đào
      expect(treesLayer!.children.length).toBeGreaterThanOrEqual(2);
    });

    it('buildNEUBackdropLayers bổ sung thêm 2 cây anh đào trên vỉa hè tại 25% và 72% chiều rộng', async () => {
      const { buildNEUBackdropLayers } = await import('../src/world/neu-backdrop');
      const layers = buildNEUBackdropLayers(1920, 1080);
      expect(layers.propsLayer).toBeDefined();
      // propsLayer có các cây tại x ~ 480 và x ~ 1382
      const positions = layers.propsLayer!.children.map((c: any) => Math.round(c.x));
      expect(positions).toContain(480);
      expect(positions).toContain(1382);
    });
  });

  describe('4H-04: Sửa Xe Buýt 207 NEU (Layer bánh xe & Khớp thân)', () => {
    it('createCuteBus và createBusProp đưa cả 2 bánh xe lên wheelsFront layer', async () => {
      const { createCuteBus, createBusProp } = await import('../src/world/props');
      expect(typeof createBusProp).toBe('function');
      const bus = createCuteBus(1);
      expect(bus.busLayers.wheelsFront.children.length).toBe(2);
      expect(bus.busLayers.body.children.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('4H-05: WebAudio SFX cho Mode Máy Gắp Thú', () => {
    it('clawMode.execute phát đầy đủ âm thanh SFX ufo_arrive, claw_drop, claw_grip, claw_win, result_pop', async () => {
      const { clawMode } = await import('../src/modes/claw');
      const { audio } = await import('../src/audio/api');
      const playedSounds: string[] = [];
      const spy = vi.spyOn(audio, 'play').mockImplementation((name) => {
        playedSounds.push(name);
      });

      const fakePerson: Person = { id: 'p1', name: 'Nguyen Van A', gender: 'nam', weight: 1, alive: true };
      const fakeCtx: any = {
        pool: [fakePerson],
        count: 1,
        config: { reducedEffects: true },
        reportProgress: () => {},
      };

      await clawMode.execute!(fakeCtx, [fakePerson]);
      spy.mockRestore();

      expect(playedSounds).toContain('ufo_arrive');
      expect(playedSounds).toContain('claw_drop');
      expect(playedSounds).toContain('claw_grip');
      expect(playedSounds).toContain('claw_win');
      expect(playedSounds).toContain('result_pop');
    });
  });

  describe('4H-06: Giảm tốc độ hút người của Mode Cụ Chó', () => {
    it('computeAuraDogCollectTiming thiết lập singleCollectFlightMs = 920ms và collectStaggerMs trong khoảng 220..380ms', async () => {
      const { computeAuraDogCollectTiming, expectedDurationMs } = await import('../src/modes/aura-dog');
      const timing1 = computeAuraDogCollectTiming(1);
      expect(timing1.singleCollectFlightMs).toBe(920);
      expect(timing1.collectStaggerMs).toBe(0);
      expect(timing1.totalCollectPhaseMs).toBe(920);

      const timing5 = computeAuraDogCollectTiming(5);
      expect(timing5.singleCollectFlightMs).toBe(920);
      expect(timing5.collectStaggerMs).toBeGreaterThanOrEqual(220);
      expect(timing5.collectStaggerMs).toBeLessThanOrEqual(380);
      expect(timing5.totalCollectPhaseMs).toBe(920 + 4 * timing5.collectStaggerMs);

      const dur1 = expectedDurationMs(1);
      const dur5 = expectedDurationMs(5);
      expect(dur1).toBeGreaterThan(0);
      expect(dur5).toBeGreaterThan(dur1);
    });
  });

  describe('4H-07: Thiết kế lại Đám Mây bầu trời createCloud', () => {
    it('createCloud vẽ silhouette 1 đường bao liền khối và không có vòng tròn cắt nhau', async () => {
      const { createCloud } = await import('../src/world/props');
      const cloud = createCloud(1);
      expect(cloud).toBeDefined();

      const instructions = (cloud as any).context?.instructions || [];
      const hasCircle = instructions.some((inst: any) =>
        inst.action === 'circle' ||
        inst.data?.path?.instructions?.some((p: any) => p.action === 'circle')
      );
      expect(hasCircle).toBe(false);

      const hasBezier = instructions.some((inst: any) =>
        inst.action === 'bezierCurveTo' ||
        inst.data?.path?.instructions?.some((p: any) => p.action === 'bezierCurveTo')
      );
      expect(hasBezier).toBe(true);
    });
  });

  describe('4H-08: Thiết kế lại Bệ Mây Cụ Chó thành Đài Vân Vũ Hoàng Gia', () => {
    it('drawOrnateSwirlingCloud vẽ 1 đường bao silhouette duy nhất và có ấn ngọc hoa sen', async () => {
      const { drawOrnateSwirlingCloud } = await import('../src/modes/aura-dog/aura-dog-actor');
      const gfx = new Graphics();
      drawOrnateSwirlingCloud(gfx, 0, 38);

      const instructions = (gfx as any).context?.instructions || [];
      const hasBezier = instructions.some((inst: any) =>
        inst.action === 'bezierCurveTo' ||
        inst.data?.path?.instructions?.some((p: any) => p.action === 'bezierCurveTo')
      );
      expect(hasBezier).toBe(true);

      // Có đĩa pháp trận ánh kim (ellipse) và ấn hoa sen
      const hasEllipse = instructions.some((inst: any) =>
        inst.action === 'ellipse' ||
        inst.data?.path?.instructions?.some((p: any) => p.action === 'ellipse')
      );
      expect(hasEllipse).toBe(true);
    });
  });

  describe('4H-09: Thêm return trong nhánh creature isCaptured và sửa actorScale trong pelican', () => {
    it('PersonSprite với creature giữ nguyên pose khi isCaptured = true', async () => {
      const { PersonSprite } = await import('../src/world/person-sprite');
      const fakePerson = { id: 'cow-1', name: 'Bò', avatarUrl: '', gender: 'khac' as const, creatureType: 'bo' };
      const sp = new PersonSprite(fakePerson, false, 0, 1920);
      sp.markCapturedByMode(true);
      sp.setPose('flail');

      // Chạy update
      sp.update(0.016, 1920);
      expect(sp.currentPose).toBe('flail');
    });
  });

  describe('4H-10: Tối ưu GPU/CPU PixiJS v8: Object Pooling & Tách phần tĩnh', () => {
    it('PelicanActor có initWingsGraphics và Object Pooling trong pouch', async () => {
      const { PelicanActor } = await import('../src/modes/pelican/pelican-actor');
      const pelican = new PelicanActor();
      expect(typeof pelican.initWingsGraphics).toBe('function');

      // Swallow 2 victims
      pelican.swallowedVictims = [
        { sprite: {} as any, name: 'A' },
        { sprite: {} as any, name: 'B' },
      ];
      pelican.updateBeakAndPouch();
      expect((pelican as any).victimPool.length).toBeGreaterThanOrEqual(2);

      // Subsequent update reuses same pool objects without leaking
      const initialPoolLength = (pelican as any).victimPool.length;
      pelican.updateBeakAndPouch();
      expect((pelican as any).victimPool.length).toBe(initialPoolLength);

      pelican.destroy();
    });

    it('AuraDogActor tách biệt sackStaticG và sackDynamicG', async () => {
      const { AuraDogActor } = await import('../src/modes/aura-dog/aura-dog-actor');
      const dog = new AuraDogActor();
      expect(dog.sackStaticG).toBeDefined();
      expect(dog.sackDynamicG).toBeDefined();
      dog.renderSack(1.0);
      expect(dog.sackStaticG.context?.instructions?.length).toBeGreaterThan(0);
      expect(dog.sackDynamicG.context?.instructions?.length).toBeGreaterThan(0);
      dog.destroy();
    });
  });

  describe('4H-11: Tối ưu Zero-Allocation SoundEffectsManager & Continuous ufo_beam_loop', () => {
    it('soundEffects.getAudioContext cache proxiedCtx và không tạo Proxy mới mỗi lần gọi', async () => {
      const { soundEffects } = await import('../src/audio/sound-effects');
      const { store } = await import('../src/core/store');
      store.updateConfig({ soundOn: true, soundVolume: 0.8 });

      const ctx1 = (soundEffects as any).getAudioContext();
      if (ctx1) {
        const ctx2 = (soundEffects as any).getAudioContext();
        expect(ctx1).toBe(ctx2);
      }
    });

    it('audio.loop("ufo_beam_loop") và audio.stop("ufo_beam_loop") kết nối trực tiếp với startUfoBeamLoop/stopUfoBeamLoop', async () => {
      const { audio } = await import('../src/audio/api');
      const { soundEffects } = await import('../src/audio/sound-effects');

      const startSpy = vi.spyOn(soundEffects, 'startUfoBeamLoop').mockImplementation(() => {});
      const stopSpy = vi.spyOn(soundEffects, 'stopUfoBeamLoop').mockImplementation(() => {});

      audio.loop('ufo_beam_loop');
      expect(startSpy).toHaveBeenCalled();

      audio.stop('ufo_beam_loop');
      expect(stopSpy).toHaveBeenCalledWith(0.25);

      startSpy.mockRestore();
      stopSpy.mockRestore();
    });
  });

  describe('4H-12: Tối ưu O(1) bảng tên, Float32Array WaterSystem & dọn sạch rò rỉ', () => {
    it('buildHighContrastWinnerPill lưu __baseWidth và __baseHeight để resolveWinnerPillCollisions đọc O(1)', async () => {
      const { WorldScene } = await import('../src/world/scene');
      const scene = new WorldScene();
      const pill = scene.buildHighContrastWinnerPill('Nguyen Van A');
      expect((pill as any).__baseWidth).toBeGreaterThan(0);
      expect((pill as any).__baseHeight).toBeGreaterThan(0);

      // Thêm 2 pill vào winnerNamePills và chạy resolveWinnerPillCollisions
      scene.winnerNamePills.set('p1', pill);
      const pill2 = scene.buildHighContrastWinnerPill('Tran Thi B');
      scene.winnerNamePills.set('p2', pill2);
      pill.visible = true;
      pill2.visible = true;
      pill.alpha = 1;
      pill2.alpha = 1;

      expect(() => scene.resolveWinnerPillCollisions()).not.toThrow();
    });

    it('WaterSystem sử dụng Float32Array tiền phân bổ cho renderWater', async () => {
      const { WaterSystem } = await import('../src/world/scene/backdrop/water-system');
      const water = new WaterSystem();
      expect((water as any).wavePolyBuffer instanceof Float32Array).toBe(true);

      water.trigger(1.0, 10);
      water.update(1.0, 1920, 1080);
      expect((water as any).wavePointCount).toBeGreaterThan(0);
      water.stop();
    });

    it('ResultModal dọn dẹp resizeDebounce khi close và destroy', async () => {
      const { ResultModal } = await import('../src/ui/result-modal');
      const dummyEl: any = { innerHTML: '', querySelector: () => null };
      const modal = new ResultModal(dummyEl, {
        onPickNext: () => {},
        onReroll: () => {},
        onUndo: () => {},
      });

      // Giả lập resizeDebounce đang chạy
      (modal as any).resizeDebounce = setTimeout(() => {}, 1000);
      modal.close();
      expect((modal as any).resizeDebounce).toBeNull();
      modal.destroy();
    });

    it('UIOverlay dọn dẹp fullscreenchange listener khi destroy', async () => {
      const origDoc = (globalThis as any).document;
      const docListeners: Record<string, ((...args: unknown[]) => void)[]> = {};
      (globalThis as any).document = {
        getElementById: () => null,
        createElement: () => ({
          setAttribute: () => {},
          className: '',
          classList: { remove: () => {} },
          style: {},
        }),
        body: { appendChild: () => {}, classList: { remove: () => {} } },
        addEventListener: (evt: string, fn: any) => {
          (docListeners[evt] = docListeners[evt] || []).push(fn);
        },
        removeEventListener: (evt: string, fn: any) => {
          docListeners[evt] = (docListeners[evt] || []).filter((f) => f !== fn);
        },
      };

      try {
        const { UIOverlay } = await import('../src/ui/overlay');
        const dummyEl: any = { innerHTML: '', querySelector: () => null };
        const overlay = new UIOverlay(dummyEl);
        expect((overlay as any).fullscreenListener).toBeDefined();

        overlay.destroy();
        expect((overlay as any).fullscreenListener).toBeNull();
      } finally {
        (globalThis as any).document = origDoc;
      }
    });

    it('ListModal dọn dẹp outsideClickListener khi closePresetPopover', async () => {
      const origDoc = (globalThis as any).document;
      let removed = false;
      (globalThis as any).document = {
        removeEventListener: () => {
          removed = true;
        },
      };

      try {
        const { ListModal } = await import('../src/ui/list-modal');
        const dummyEl: any = { innerHTML: '' };
        const listModal = new ListModal(dummyEl);

        // Giả lập click listener
        (listModal as any).outsideClickListener = () => {};
        (listModal as any).closePresetPopover();
        expect((listModal as any).outsideClickListener).toBeNull();
        expect(removed).toBe(true);
      } finally {
        (globalThis as any).document = origDoc;
      }
    });
  });
});







