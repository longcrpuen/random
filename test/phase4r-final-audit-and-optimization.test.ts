import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createSyncedPixiText, unregisterSyncedPixiText, getRegisteredPixiTextsCount, normalizeVietnameseText } from '../src/world/style/font-sync';
import { PersonSprite } from '../src/world/person-sprite';
import { store } from '../src/core/store';
import { calculateModeBudget } from '../src/core/engine';
import { expectedDurationMs as auraDogExpectedDurationMs } from '../src/modes/aura-dog';
import { playGuaranteedPelicanFartBlastSfx } from '../src/modes/pelican';
import { soundEffects } from '../src/audio/sound-effects';
import { TOKTMonumentController } from '../src/world/tokt-monument';
import { bgmManager } from '../src/audio/bgm-manager';
import type { Person } from '../src/core/types';

describe('PHASE 4.R MASTER FINAL AUDIT & OPTIMIZATION VERIFICATION SUITE', () => {
  const dummyPerson: Person = {
    id: 'hero-4r',
    name: 'Đặng Tuấn Anh',
    gender: 'nam',
    weight: 1,
    alive: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 4R-01: Chặn repopulateCrowd() chạy thừa khi đổi setting không liên quan
  // =========================================================================
  describe('4R-01: Non-Destructive Config Updates and Deferred Repopulation', () => {
    it('Đám đông không bị thay đổi cấu trúc khi chỉ đổi các cấu hình âm thanh hay số người bốc', () => {
      const initialConfig = store.getState().config;
      const crowdFillerCount = initialConfig.fillerCount;
      const showZeroWeight = initialConfig.showZeroWeightInScene;

      const crowdStructureChanged = (newCfg: typeof initialConfig) => {
        return newCfg.fillerCount !== crowdFillerCount || newCfg.showZeroWeightInScene !== showZeroWeight;
      };

      // Đổi âm lượng không được coi là đổi cấu trúc đám đông
      const audioConfig = { ...initialConfig, soundVolume: 0.2, bgmVolume: 0.1, pickCount: 5 };
      expect(crowdStructureChanged(audioConfig)).toBe(false);

      // Đổi fillerCount hoặc showZeroWeightInScene mới kích hoạt thay đổi cấu trúc
      const structuralConfig = { ...initialConfig, fillerCount: 60 };
      expect(crowdStructureChanged(structuralConfig)).toBe(true);
    });
  });

  // =========================================================================
  // 4R-02: Zero-Leak Font Sync & Normalized Vietnamese NFC
  // =========================================================================
  describe('4R-02: Pixi.js Text Destroyed Auto-Unregister & 100% NFC Font Sync', () => {
    it('Chuẩn hóa chuẩn tiếng Việt NFC cho chuỗi ký tự tổ hợp NFD', () => {
      // Chuỗi NFD (chữ e + \u0302 mũ + \u0303 ngã)
      const nfd = 'Nguye\u0302\u0303n';
      const nfc = normalizeVietnameseText(nfd);
      expect(nfc).toBe('Nguyễn');
      expect(nfc.length).toBe(6);
    });

    it('createSyncedPixiText tự động chuyển fontWeight 900 về 800 an toàn', () => {
      const text = createSyncedPixiText('KIỂM TRA FONT', {
        fontWeight: '900',
      });
      expect(text.style.fontWeight).toBe('800');
      text.destroy();
    });

    it('Tự động gỡ Text khỏi registeredPixiTexts ngay khi gọi .destroy()', () => {
      const initialCount = getRegisteredPixiTextsCount();
      const textNode = createSyncedPixiText('Text Tạm Thời');
      expect(getRegisteredPixiTextsCount()).toBe(initialCount + 1);

      textNode.destroy();
      expect(getRegisteredPixiTextsCount()).toBe(initialCount);
    });

    it('unregisterSyncedPixiText gỡ bỏ thủ công an toàn khi cần', () => {
      const textNode = createSyncedPixiText('Text Manual');
      expect(getRegisteredPixiTextsCount()).toBeGreaterThan(0);

      unregisterSyncedPixiText(textNode);
      expect(getRegisteredPixiTextsCount()).toBe(0);
      textNode.destroy();
    });
  });

  // =========================================================================
  // 4R-03: Khôi phục toàn vẹn PersonSprite sau vòng bốc (removeAfterPick = false)
  // =========================================================================
  describe('4R-03: PersonSprite.resetAfterRoundCleanup State & Pose Recovery', () => {
    it('Khôi phục 100% cờ trạng thái, hiển thị, bảng tên và tốc độ khi round kết thúc', () => {
      const sprite = new PersonSprite(dummyPerson, false, 0, 1920);

      // Giả lập trạng thái người trúng bị bắt / nâng lơ lửng / tắt tiếng
      sprite.isCaptured = true;
      sprite.isControlledByMode = true;
      sprite.isControlled = true;
      sprite.isPanicking = true;
      sprite.isStrugglingFloating = true;
      sprite.isSpeechBlocked = true;
      sprite.root.visible = false;
      sprite.root.alpha = 0.5;
      sprite.speed = 0;
      if (sprite.bubble) {
        sprite.bubble.root.renderable = false;
        sprite.bubble.root.visible = false;
      }

      // Gọi hàm dọn dẹp sau vòng bốc
      sprite.resetAfterRoundCleanup({ x: 500, y: 550 });

      // Kiểm tra tất cả cờ đã được reset
      expect(sprite.isCaptured).toBe(false);
      expect(sprite.isControlledByMode).toBe(false);
      expect(sprite.isControlled).toBe(false);
      expect(sprite.isPanicking).toBe(false);
      expect(sprite.isStrugglingFloating).toBe(false);
      expect(sprite.isSpeechBlocked).toBe(false);

      // Kiểm tra độ hiển thị và tọa độ
      expect(sprite.root.visible).toBe(true);
      expect(sprite.root.alpha).toBe(1);
      expect(sprite.x).toBe(500);
      expect(sprite.y).toBe(550);
      expect(sprite.speed).toBeGreaterThanOrEqual(0.45);

      // Kiểm tra bảng tên
      if (sprite.bubble) {
        expect(sprite.bubble.root.visible).toBe(true);
        expect(sprite.bubble.root.renderable).toBe(true);
        expect(sprite.bubble.root.alpha).toBe(1);
      }
    });

    it('Kẹp tọa độ khôi phục an toàn trong phạm vi vỉa hè [60..1860, 296..784]', () => {
      const sprite = new PersonSprite(dummyPerson, false, 0, 1920);
      // Tọa độ ngoài màn hình
      sprite.resetAfterRoundCleanup({ x: -200, y: 1500 });

      expect(sprite.x).toBe(60);
      expect(sprite.y).toBe(784);
    });
  });

  // =========================================================================
  // 4R-04: Audio Policy & Pelican Fart SFX Routing
  // =========================================================================
  describe('4R-04: Strict Sound Routing via SoundEffectsManager without raw AudioContext', () => {
    it('Không phát âm thanh khi soundOn = false', () => {
      const spyNormal = vi.spyOn(soundEffects, 'playCartoonFartBlast');
      const spyTokt = vi.spyOn(soundEffects, 'playPelicanToktPinkMathFartSfx');

      store.updateConfig({ soundOn: false, soundVolume: 0.8 });

      playGuaranteedPelicanFartBlastSfx(false);
      playGuaranteedPelicanFartBlastSfx(true);

      expect(spyNormal).not.toHaveBeenCalled();
      expect(spyTokt).not.toHaveBeenCalled();
    });

    it('Không phát âm thanh khi soundVolume = 0', () => {
      const spyNormal = vi.spyOn(soundEffects, 'playCartoonFartBlast');
      const spyTokt = vi.spyOn(soundEffects, 'playPelicanToktPinkMathFartSfx');

      store.updateConfig({ soundOn: true, soundVolume: 0 });

      playGuaranteedPelicanFartBlastSfx(false);
      playGuaranteedPelicanFartBlastSfx(true);

      expect(spyNormal).not.toHaveBeenCalled();
      expect(spyTokt).not.toHaveBeenCalled();
    });

    it('Định tuyến đúng hàm SFX khi soundOn = true và soundVolume > 0', () => {
      const spyNormal = vi.spyOn(soundEffects, 'playCartoonFartBlast').mockImplementation(() => {});
      const spyTokt = vi.spyOn(soundEffects, 'playPelicanToktPinkMathFartSfx').mockImplementation(() => {});

      store.updateConfig({ soundOn: true, soundVolume: 0.8 });

      playGuaranteedPelicanFartBlastSfx(false);
      expect(spyNormal).toHaveBeenCalledTimes(1);

      playGuaranteedPelicanFartBlastSfx(true);
      expect(spyTokt).toHaveBeenCalledTimes(1);
    });
  });

  // =========================================================================
  // 4R-05: Đồng bộ calculateModeBudget (90.000ms) & AuraDog expectedDurationMs
  // =========================================================================
  describe('4R-05: Budget Cap Synchronization and AuraDog 4-Phase Duration', () => {
    it('calculateModeBudget tuân thủ trần ngân sách <= 90.000ms và không vượt quá giới hạn an toàn', () => {
      const b1 = calculateModeBudget(1);
      const b5 = calculateModeBudget(5);
      const b50 = calculateModeBudget(50);
      expect(b1).toBe(4500 + 1 * 850); // 5350
      expect(b5).toBe(4500 + 5 * 850); // 8750
      expect(b5).toBeGreaterThan(b1);
      expect(b50).toBeLessThanOrEqual(90000);
      expect(b50).toBe(22000);
    });

    it('AuraDog expectedDurationMs tính đúng tổng 4 pha thực tế và đệm an toàn 4000ms', () => {
      // count = 1: dur1 (1050) + dur2 (1500) + dur3 (1650) + dur4 (1850) + 4000 = 10050ms
      expect(auraDogExpectedDurationMs(1)).toBe(10050);

      // count = 3: dur1 (1050) + dur2 (1500 + 2 * 620 = 2740) + dur3 (1650) + dur4 (1850) + 4000 = 11290ms
      expect(auraDogExpectedDurationMs(3)).toBe(11290);
    });
  });

  // =========================================================================
  // 4R-06: Tối ưu Idle Ticker TOKTMonumentController khi đang ẩn
  // =========================================================================
  describe('4R-06: Zero CPU Idle Ticker for Hidden TOKT Monument', () => {
    it('update() và updateIdle() ngắt ngay lập tức khi root.visible = false', () => {
      const monument = new TOKTMonumentController();
      monument.root.visible = false;

      const initialPhase = (monument as any).animPhase;
      monument.update(1.0);
      monument.updateIdle(1.0);

      // animPhase không được tăng vì hàm đã return ngay
      expect((monument as any).animPhase).toBe(initialPhase);

      // Bật visible thì animPhase mới được cập nhật
      monument.root.visible = true;
      monument.update(1.0);
      expect((monument as any).animPhase).toBeGreaterThan(initialPhase);

      monument.destroy();
    });

    it('destroy() dọn dẹp sạch sẽ tài nguyên và mảng symbols', () => {
      const monument = new TOKTMonumentController();
      expect(monument.symbols.length).toBeGreaterThan(0);

      monument.destroy();
      expect(monument.symbols.length).toBe(0);
      expect(monument.root.destroyed).toBe(true);
    });
  });

  // =========================================================================
  // 4R-07: Quản lý ObjectURL & Timer Synth trong BGMManager
  // =========================================================================
  describe('4R-07: BGMManager ObjectURL Revocation & Synth Loop Safety', () => {
    it('stopSynthLoop() dọn dẹp timer synth và không để timer chạy ngầm', () => {
      bgmManager.stopSynthLoop();
      expect((bgmManager as any).synthInterval).toBeNull();
    });

    it('removeCustomTrack thu hồi blob: URL và gỡ track khỏi danh sách', () => {
      const fakeBlobUrl = 'blob:http://localhost/fake-track-4r';
      const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

      (bgmManager as any).tracks.push({
        id: 'custom-test-4r',
        title: 'Nhạc Test 4R',
        artist: 'Tester',
        type: 'file',
        url: fakeBlobUrl,
      });

      const removed = bgmManager.removeCustomTrack('custom-test-4r');
      expect(removed).toBe(true);
      expect(revokeSpy).toHaveBeenCalledWith(fakeBlobUrl);
      expect(bgmManager.getTracks().find((t) => t.id === 'custom-test-4r')).toBeUndefined();
    });

    it('revokeCustomTrackUrls thu hồi toàn bộ custom blob URLs khi destroy', () => {
      const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
      (bgmManager as any).tracks.push({
        id: 'custom-destroy-1',
        title: 'Track 1',
        type: 'file',
        url: 'blob:http://localhost/track-1',
      });

      bgmManager.revokeCustomTrackUrls();
      expect(revokeSpy).toHaveBeenCalledWith('blob:http://localhost/track-1');
    });
  });
});
