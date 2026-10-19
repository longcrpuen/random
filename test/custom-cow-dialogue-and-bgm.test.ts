import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_COW_DIALOGUE,
  TOKT_HAIPHONG_COW_DIALOGUE,
  getCowPilotDialogue,
  setCowDialogueProvider,
  type CowPilotDialogueConfig,
} from '../custom/cow-dialogue';
import {
  BGM_TRACKS,
  DEFAULT_BGM_TRACKS,
  DEFAULT_BGM_TRACK_ID,
} from '../custom/background-music';
import { store } from '../src/core/store';

describe('CUSTOM FOLDER — Cow Pilot Dialogue & Background Music Customization', () => {
  beforeEach(() => {
    store.resetCowDialogue();
    store.updateConfig({ toktMode: false });
  });

  describe('1. Cow Pilot Dialogue Module (custom/cow-dialogue.ts)', () => {
    it('DEFAULT_COW_DIALOGUE chứa đầy đủ 4 giai đoạn chính + extra quips với các câu thoại hay', () => {
      expect(DEFAULT_COW_DIALOGUE.lockTarget.length).toBeGreaterThanOrEqual(4);
      expect(DEFAULT_COW_DIALOGUE.pull.length).toBeGreaterThanOrEqual(4);
      expect(DEFAULT_COW_DIALOGUE.catch.length).toBeGreaterThanOrEqual(4);
      expect(DEFAULT_COW_DIALOGUE.farewell.length).toBeGreaterThanOrEqual(4);
      expect(DEFAULT_COW_DIALOGUE.extraQuips?.length).toBeGreaterThanOrEqual(2);

      // Nội dung câu thoại vui nhộn, chứa từ khóa bò / UFO
      expect(DEFAULT_COW_DIALOGUE.lockTarget.some((s) => s.includes('Khóa mục tiêu'))).toBe(true);
      expect(DEFAULT_COW_DIALOGUE.pull.some((s) => s.includes('máy hút') || s.includes('cần gạt'))).toBe(true);
      expect(DEFAULT_COW_DIALOGUE.catch.some((s) => s.includes('Bắt') || s.includes('tàu'))).toBe(true);
      expect(DEFAULT_COW_DIALOGUE.farewell.some((s) => s.includes('Tạm biệt') || s.includes('Bò'))).toBe(true);
    });

    it('getCowPilotDialogue trả về câu thoại ngẫu nhiên trong pool mặc định cho từng phase', () => {
      const lockLine = getCowPilotDialogue('lockTarget');
      expect(typeof lockLine).toBe('string');
      expect(lockLine.length).toBeGreaterThan(0);
      expect(DEFAULT_COW_DIALOGUE.lockTarget).toContain(lockLine);

      const pullLine = getCowPilotDialogue('pull');
      expect(DEFAULT_COW_DIALOGUE.pull).toContain(pullLine);

      const catchLine = getCowPilotDialogue('catch');
      expect(DEFAULT_COW_DIALOGUE.catch).toContain(catchLine);

      const farewellLine = getCowPilotDialogue('farewell');
      expect(DEFAULT_COW_DIALOGUE.farewell).toContain(farewellLine);
    });

    it('getCowPilotDialogue ưu tiên cấu hình tùy biến truyền trực tiếp customConfig', () => {
      const custom: Partial<CowPilotDialogueConfig> = {
        lockTarget: ['Khóa mục tiêu VIP NEU!'],
        pull: ['Bật máy hút siêu cấp!'],
        catch: ['Bò sữa hốt trúng bạn rồi!'],
        farewell: ['Bò bay về hành tinh TOKT đây!'],
      };

      expect(getCowPilotDialogue('lockTarget', custom)).toBe('Khóa mục tiêu VIP NEU!');
      expect(getCowPilotDialogue('pull', custom)).toBe('Bật máy hút siêu cấp!');
      expect(getCowPilotDialogue('catch', custom)).toBe('Bò sữa hốt trúng bạn rồi!');
      expect(getCowPilotDialogue('farewell', custom)).toBe('Bò bay về hành tinh TOKT đây!');
    });

    it('setCowDialogueProvider cho phép cung cấp thoại động từ AppStore', () => {
      setCowDialogueProvider(() => ({
        lockTarget: ['Khóa động từ Provider!'],
        pull: ['Kéo cần từ Provider!'],
        catch: ['Tóm được từ Provider!'],
        farewell: ['Tạm biệt từ Provider!'],
      }));

      expect(getCowPilotDialogue('lockTarget')).toBe('Khóa động từ Provider!');
      expect(getCowPilotDialogue('pull')).toBe('Kéo cần từ Provider!');
      expect(getCowPilotDialogue('catch')).toBe('Tóm được từ Provider!');
      expect(getCowPilotDialogue('farewell')).toBe('Tạm biệt từ Provider!');

      // Phục hồi lại provider của store
      setCowDialogueProvider(() => store.getState().cowDialogue);
    });
  });

  describe('2. TOKT Mode & Đất Cảng Hải Phòng Cow Dialogue', () => {
    it('TOKT_HAIPHONG_COW_DIALOGUE chứa các câu thoại Hải Phòng đặc sắc, rủ về Hải Phòng, ẩm thực & danh lam', () => {
      expect(TOKT_HAIPHONG_COW_DIALOGUE.lockTarget.length).toBeGreaterThanOrEqual(5);
      expect(TOKT_HAIPHONG_COW_DIALOGUE.pull.length).toBeGreaterThanOrEqual(5);
      expect(TOKT_HAIPHONG_COW_DIALOGUE.catch.length).toBeGreaterThanOrEqual(5);
      expect(TOKT_HAIPHONG_COW_DIALOGUE.farewell.length).toBeGreaterThanOrEqual(5);

      // Chứa lời rủ "cùng đi về Hải Phòng nào"
      expect(
        TOKT_HAIPHONG_COW_DIALOGUE.catch.some((s) => s.includes('Cùng đi về Hải Phòng nào'))
      ).toBe(true);

      // Chứa slogan "Hải Phòng là không lòng vòng"
      expect(
        TOKT_HAIPHONG_COW_DIALOGUE.lockTarget.some((s) => s.includes('Hải Phòng là không lòng vòng'))
      ).toBe(true);

      // Chứa các đặc sản & địa danh Hải Phòng
      const allText = [
        ...TOKT_HAIPHONG_COW_DIALOGUE.lockTarget,
        ...TOKT_HAIPHONG_COW_DIALOGUE.pull,
        ...TOKT_HAIPHONG_COW_DIALOGUE.catch,
        ...TOKT_HAIPHONG_COW_DIALOGUE.farewell,
        ...(TOKT_HAIPHONG_COW_DIALOGUE.extraQuips || []),
      ].join(' ');

      expect(allText).toContain('bánh đa cua');
      expect(allText).toContain('chí chương');
      expect(allText).toContain('Cát Bà');
      expect(allText).toContain('Đồ Sơn');
      expect(allText).toContain('Vịnh Lan Hạ');
      expect(allText).toContain('Hoàng Văn Thụ');
      expect(allText).toContain('trà cúc');
    });

    it('getCowPilotDialogue kích hoạt câu thoại Hải Phòng khi isToktMode: true', () => {
      const lockLine = getCowPilotDialogue('lockTarget', { isToktMode: true });
      expect(TOKT_HAIPHONG_COW_DIALOGUE.lockTarget).toContain(lockLine);

      const catchLine = getCowPilotDialogue('catch', { isToktMode: true });
      expect(TOKT_HAIPHONG_COW_DIALOGUE.catch).toContain(catchLine);

      const farewellLine = getCowPilotDialogue('farewell', { isToktMode: true });
      expect(TOKT_HAIPHONG_COW_DIALOGUE.farewell).toContain(farewellLine);
    });

    it('getCowPilotDialogue tự động đọc toktMode từ store khi không truyền tham số isToktMode', () => {
      // Khi toktMode = false: lấy từ DEFAULT_COW_DIALOGUE
      store.updateConfig({ toktMode: false });
      const normalLine = getCowPilotDialogue('catch');
      expect(DEFAULT_COW_DIALOGUE.catch).toContain(normalLine);

      // Khi toktMode = true: tự động chuyển sang TOKT_HAIPHONG_COW_DIALOGUE
      store.updateConfig({ toktMode: true });
      const toktLine = getCowPilotDialogue('catch');
      expect(TOKT_HAIPHONG_COW_DIALOGUE.catch).toContain(toktLine);
    });
  });

  describe('3. Background Music Module (custom/background-music.ts)', () => {
    it('Xuất danh sách bài nhạc nền mặc định và bài phát đầu tiên', async () => {
      expect(BGM_TRACKS).toBeDefined();
      expect(BGM_TRACKS.length).toBeGreaterThanOrEqual(3);
      expect(DEFAULT_BGM_TRACKS).toEqual(BGM_TRACKS);
      expect(DEFAULT_BGM_TRACK_ID).toBeDefined();
      expect(typeof DEFAULT_BGM_TRACK_ID).toBe('string');
      // DEFAULT_BGM_TRACK_ID phải luôn là một bài hát có thật trong danh sách BGM_TRACKS
      expect(BGM_TRACKS.some((t) => t.id === DEFAULT_BGM_TRACK_ID)).toBe(true);
      // DEFAULT_CONFIG trong src/core/config.ts phải luôn tự động đồng bộ theo DEFAULT_BGM_TRACK_ID
      const { DEFAULT_CONFIG } = await import('../src/core/config');
      expect(DEFAULT_CONFIG.bgmTrackId).toBe(DEFAULT_BGM_TRACK_ID);

      const neuLofi = BGM_TRACKS.find((t) => t.id === 'neu-lofi');
      expect(neuLofi).toBeDefined();
      expect(neuLofi?.type).toBe('synth');
      expect(neuLofi?.synthPreset).toBe('neu-lofi');

      const toktTrack = BGM_TRACKS.find((t) => t.id === 'tokt-upbeat');
      expect(toktTrack).toBeDefined();
    });

    it('src/audio/bgm-tracks.ts tự động đồng bộ và re-export từ custom/background-music.ts', async () => {
      const audioBgm = await import('../src/audio/bgm-tracks');
      expect(audioBgm.BGM_TRACKS).toBe(BGM_TRACKS);
      expect(audioBgm.DEFAULT_BGM_TRACK_ID).toBe(DEFAULT_BGM_TRACK_ID);
    });
  });

  describe('4. AppStore Tích hợp & Quản lý Thoại Bò Phi Công', () => {
    it('store.getState().cowDialogue khởi tạo với cấu hình mặc định đầy đủ', () => {
      const cd = store.getState().cowDialogue;
      expect(cd).toBeDefined();
      expect(cd.lockTarget.length).toBeGreaterThan(0);
      expect(cd.pull.length).toBeGreaterThan(0);
      expect(cd.catch.length).toBeGreaterThan(0);
      expect(cd.farewell.length).toBeGreaterThan(0);
    });

    it('updateCowDialogue cập nhật đúng phase và tự động loại bỏ dòng trống', () => {
      store.updateCowDialogue({
        lockTarget: ['  Ụ bò NEU siêu VIP!  ', '   ', 'Mục tiêu số 1'],
      });

      const updated = store.getState().cowDialogue;
      expect(updated.lockTarget).toEqual(['Ụ bò NEU siêu VIP!', 'Mục tiêu số 1']);
      // Các phase khác vẫn giữ nguyên
      expect(updated.pull.length).toBe(DEFAULT_COW_DIALOGUE.pull.length);
    });

    it('resetCowDialogue khôi phục 100% cấu hình ban đầu', () => {
      store.updateCowDialogue({
        lockTarget: ['Câu tạm thời'],
        pull: ['Kéo tạm thời'],
      });
      expect(store.getState().cowDialogue.lockTarget).toEqual(['Câu tạm thời']);

      store.resetCowDialogue();
      expect(store.getState().cowDialogue.lockTarget).toEqual(DEFAULT_COW_DIALOGUE.lockTarget);
      expect(store.getState().cowDialogue.pull).toEqual(DEFAULT_COW_DIALOGUE.pull);
    });

    it('Xuất JSON (exportToJSON) và Nhập JSON (importFromJSON) đồng bộ trường cowDialogue', async () => {
      store.updateCowDialogue({
        farewell: ['Tạm biệt từ JSON test!'],
      });

      const jsonStr = await store.exportToJSON();
      const parsed = JSON.parse(jsonStr);
      expect(parsed.cowDialogue).toBeDefined();
      expect(parsed.cowDialogue.farewell).toEqual(['Tạm biệt từ JSON test!']);

      // Khôi phục mặc định rồi nhập lại từ JSON
      store.resetCowDialogue();
      expect(store.getState().cowDialogue.farewell).toEqual(DEFAULT_COW_DIALOGUE.farewell);

      const importRes = await store.importFromJSON(jsonStr, { mode: 'overwrite' });
      expect(importRes.success).toBe(true);
      expect(store.getState().cowDialogue.farewell).toEqual(['Tạm biệt từ JSON test!']);
    });
  });
});
