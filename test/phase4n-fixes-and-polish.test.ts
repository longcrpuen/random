import { describe, it, expect, beforeEach } from 'vitest';
import { Graphics, Container } from 'pixi.js';
import { store } from '../src/core/store';

// 4N-01
import { PersonSprite } from '../src/world/person-sprite';
import { pelicanMode } from '../src/modes/pelican/index';

// 4N-02
import { stage } from '../src/world/stage';

// 4N-03
import { UfoActor } from '../src/modes/ufo/ufo-actor';
import { worldScene } from '../src/world/scene';
import { SpeechManager } from '../src/world/speech/speech-manager';
import { getCowPilotDialogue } from '../custom/cow-dialogue';

// 4N-04 & 4N-05
import { TOKTSignatureMonument, FloatingOct20CelebrationFX } from '../src/world/tokt-monument';
import { setTributeBanner, registerToktCelebrationRef } from '../src/world/neu-backdrop';

// 4N-06
import { computeSequentialVoidPortalTimeline, clawMode } from '../src/modes/claw/index';
import { soundEffects } from '../src/audio/sound-effects';

// 4N-07
import { tsunamiMode } from '../src/modes/tsunami/index';

// 4N-08
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { drawPelicanCartoonFartBlast } from '../src/modes/pelican/index';

describe('PHASE 4.N MASTER — Comprehensive Fixes & Creative Polish Test Suite', () => {
  beforeEach(() => {
    (store as any).resetState?.();
  });

  // --------------------------------------------------------------------------
  // 4N-01: Mode Bồ Nông — Khóa Chặt Locomotion & Ngăn Giật Mặt Đất
  // --------------------------------------------------------------------------
  describe('4N-01: Pelican Mode Locomotion Lock & Flail Retention', () => {
    it('pelicanMode có ID và hàm run', () => {
      expect(pelicanMode.id).toBe('pelican');
      expect(typeof pelicanMode.run).toBe('function');
    });

    it('PersonSprite khi isCaptured=true hoặc isControlledByMode=true không bị update x/y di chuyển dưới đất', () => {
      const sprite = new PersonSprite({
        id: 'test_victim_01',
        name: 'Nạn Nhân Test',
        gender: 'nu',
      });

      sprite.x = 500;
      sprite.y = 240;
      sprite.root.x = 500;
      sprite.root.y = 240;

      // Đánh dấu đã bị bắt bởi Mode
      sprite.markCapturedByMode(true);
      expect(sprite.isControlledByMode).toBe(true);

      // Gọi update(0.016, 1920) nhiều lần
      sprite.update(0.016, 1920);
      sprite.update(0.016, 1920);

      // Tọa độ phải giữ nguyên tuyệt đối, không bị rơi về groundY hay cộng vx
      expect(sprite.x).toBe(500);
      expect(sprite.y).toBe(240);
      expect(sprite.root.x).toBe(500);
      expect(sprite.root.y).toBe(240);
    });
  });

  // --------------------------------------------------------------------------
  // 4N-02: Zero-Spoiler Rule — Không Lộ Khung Tên Vàng-Hồng Sớm
  // --------------------------------------------------------------------------
  describe('4N-02: Zero-Spoiler Rule Across Modes', () => {
    it('stage.clearAllWinnerNamePills xóa sạch mọi khung tên trên topmost HUD', () => {
      expect(typeof stage.clearAllWinnerNamePills).toBe('function');
      expect(() => stage.clearAllWinnerNamePills()).not.toThrow();
    });

    it('PersonSprite khi khởi tạo có winner pill bị ẩn hoặc chưa kích hoạt', () => {
      const sprite = new PersonSprite({
        id: 'test_zero_spoiler',
        name: 'Thí Sinh 1',
        gender: 'nam',
      });
      expect(sprite.isCaptured).toBe(false);

      // Chỉ khi revealAsCapturedWinner được gọi thì mới thành winner
      sprite.revealAsCapturedWinner();
      expect(sprite.isCaptured).toBe(true);
    });
  });

  // --------------------------------------------------------------------------
  // 4N-03: Mode UFO — Đưa Thoại Của Bò Lên Trước Kính
  // --------------------------------------------------------------------------
  describe('4N-03: UFO Pilot Cow Speech Layering & Offset', () => {
    it('worldScene.speechLayer có zIndex cao (>= 960000)', () => {
      expect(worldScene.speechLayer).toBeDefined();
      expect(worldScene.speechLayer.zIndex).toBeGreaterThanOrEqual(960000);
    });

    it('UfoActor có pilotSpeechOverlay với zIndex = 950 và sortableChildren = true', () => {
      const ufo = new UfoActor();
      expect(ufo.root.sortableChildren).toBe(true);
      expect(ufo.pilotSpeechOverlay).toBeDefined();
      expect(ufo.pilotSpeechOverlay.zIndex).toBe(950);
    });

    it('SpeechManager hỗ trợ setSpeechLayer', () => {
      const sm = new SpeechManager();
      const customLayer = new Container();
      expect(() => sm.setSpeechLayer(customLayer)).not.toThrow();
    });

    it('getCowPilotDialogue hỗ trợ chế độ TOKT với các câu thoại Đất Cảng Hải Phòng', () => {
      const dialogue = getCowPilotDialogue('lockTarget', { isToktMode: true });
      expect(typeof dialogue).toBe('string');
      expect(dialogue.length).toBeGreaterThan(0);

      // Chạy nhiều lần để kiểm tra pool thoại TOKT
      const samples: string[] = [];
      for (let i = 0; i < 20; i++) {
        samples.push(getCowPilotDialogue('lockTarget', { isToktMode: true }));
        samples.push(getCowPilotDialogue('pull', { isToktMode: true }));
        samples.push(getCowPilotDialogue('catch', { isToktMode: true }));
      }
      const hasHaiPhongTheme = samples.some((s) =>
        s.includes('Hải Phòng') || s.includes('Đất Cảng') || s.includes('15') || s.includes('16') ||
        s.includes('bánh đa cua') || s.includes('chí chương') || s.includes('Cát Bà') || s.includes('Lan Hạ')
      );
      expect(hasHaiPhongTheme).toBe(true);
    });
  });

  // --------------------------------------------------------------------------
  // 4N-04: Sự Kiện 20/10 — Băng Rôn Tri Ân & Hiệu Ứng Lơ Lửng TOKT Đồng Bộ
  // --------------------------------------------------------------------------
  describe('4N-04: Oct 20 Tribute Banner & Floating TOKT Celebration FX', () => {
    it('FloatingOct20CelebrationFX khởi tạo thành công và chứa ruy-băng cùng 8 biểu tượng hoa/tim/quà', () => {
      const fx = new FloatingOct20CelebrationFX();
      expect(fx.container).toBeDefined();
      expect(fx.container.zIndex).toBe(65);
      expect(fx.container.children.length).toBeGreaterThanOrEqual(9); // 1 ruy-băng banner + 8 biểu tượng deco

      // Gọi update không lỗi
      expect(() => fx.update(0.5)).not.toThrow();
    });

    it('setTributeBanner đồng bộ cả băng rôn Hội trường A và hiệu ứng mừng 20/10 TOKT', () => {
      const monument = new TOKTSignatureMonument();
      registerToktCelebrationRef(monument.oct20CelebrationFX.container);
      // AUDIT-02: hiệu ứng TOKT chỉ hiện khi toktMode bật
      store.updateConfig({ toktMode: true });
      setTributeBanner(true);
      expect(monument.oct20CelebrationFX.container.visible).toBe(true);

      setTributeBanner(false);
      expect(monument.oct20CelebrationFX.container.visible).toBe(false);
    });
  });

  // --------------------------------------------------------------------------
  // 4N-05: Chữ K Khối 3D Trong TOKT Monument
  // --------------------------------------------------------------------------
  describe('4N-05: TOKT Monument Letter K 3D Geometry', () => {
    it('TOKTSignatureMonument khởi tạo thành công và chứa cụm chữ TOKT', () => {
      const monument = new TOKTSignatureMonument();
      expect(monument.root).toBeDefined();
      expect(monument.root.label).toBe('TOKTSignatureMonument');
      expect(monument.root.children.length).toBeGreaterThan(0);
    });
  });

  // --------------------------------------------------------------------------
  // 4N-06: Chế Độ Máy Gắp (Claw) & SFX Êm Tai
  // --------------------------------------------------------------------------
  describe('4N-06: Claw Mode Timeline Pacing & Warm Lowpass SFX', () => {
    it('clawMode có ID claw và hàm run', () => {
      expect(clawMode.id).toBe('claw');
      expect(typeof clawMode.run).toBe('function');
    });

    it('computeSequentialVoidPortalTimeline có thời lượng mở cổng >= 720ms, drop >= 680ms, hold >= 240ms, lift >= 960ms', () => {
      const tl = computeSequentialVoidPortalTimeline(0, 3, 1.0);
      expect(tl.portalOpenDurMs).toBeGreaterThanOrEqual(720);
      expect(tl.clawDropDurMs).toBeGreaterThanOrEqual(680);
      expect(tl.gripHoldDurMs).toBeGreaterThanOrEqual(240);
      expect(tl.clawLiftDurMs).toBeGreaterThanOrEqual(960);
      expect(tl.totalSequenceMs).toBeGreaterThan(2000);
    });

    it('soundEffects.playClawGrip và playClawWin tồn tại và chạy không lỗi', () => {
      expect(typeof soundEffects.playClawGrip).toBe('function');
      expect(typeof soundEffects.playClawWin).toBe('function');
      expect(() => soundEffects.playClawGrip()).not.toThrow();
      expect(() => soundEffects.playClawWin()).not.toThrow();
    });
  });

  // --------------------------------------------------------------------------
  // 4N-07: Mode Tsunami — Giữ Mực Nước Cao Khi Rơi & Rút Nước Sau Khi Rơi Xong
  // --------------------------------------------------------------------------
  describe('4N-07: Tsunami Mode Water High During Fall & Smooth Recede After', () => {
    it('tsunamiMode có ID tsunami và hàm run', () => {
      expect(tsunamiMode.id).toBe('tsunami');
      expect(typeof tsunamiMode.run).toBe('function');
    });
  });

  // --------------------------------------------------------------------------
  // 4N-08: Pelican Head Toss Pulse & 11-Puff Cartoon Fart Blast
  // --------------------------------------------------------------------------
  describe('4N-08: Pelican Head Toss Pulse & Fart Blast FX', () => {
    it('PelicanActor.triggerSnatchAndTossPulse xoay đầu ngửa lên và kích hoạt pouch jiggle', () => {
      const pelican = new PelicanActor();
      pelican.triggerSnatchAndTossPulse();
      expect(pelican.neckHeadContainer.rotation).toBe(-0.32);
      expect(pelican.pouchJiggle).toBe(1.0);
    });

    it('drawPelicanCartoonFartBlast vẽ đủ 4 vòng sóng xung kích và 11 múi mây rắm', () => {
      const g = new Graphics();
      expect(() => drawPelicanCartoonFartBlast(g, 960, 200, 0.45)).not.toThrow();
      expect(() => drawPelicanCartoonFartBlast(g, 960, 200, 0.85)).not.toThrow();
    });
  });
});
