import { describe, it, expect, beforeEach } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

import { AUTO_QUALITY_MIN_FPS, AutoQualityGovernor } from '../src/core/adaptive-quality';
import { store } from '../src/core/store';
import { DEFAULT_CONFIG } from '../src/core/config';
import {
  SEASON_THEMES,
  applySeasonThemeToDOM,
  getSeasonTheme,
  drawSeasonParticleShape,
  type SeasonThemeId,
} from '../src/world/style/season-themes';
import {
  serializePersonsForQuickBulkEdit,
  parseQuickBulkEditText,
} from '../src/ui/list-modal';
import { audio } from '../src/audio/api';
import { soundEffects } from '../src/audio/sound-effects';
import type { Person } from '../src/core/types';
import { Graphics } from 'pixi.js';

let mockStorage: Record<string, string> = {};

describe('Phase 4.Y Master Verification Suite', () => {
  beforeEach(() => {
    mockStorage = {};
    globalThis.localStorage = {
      getItem: (key: string) => mockStorage[key] ?? null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
      key: (index: number) => Object.keys(mockStorage)[index] ?? null,
      length: Object.keys(mockStorage).length,
    } as any;
  });
  // =========================================================================
  // 4Y-01: Auto Graphics Threshold >= 60 FPS
  // =========================================================================
  describe('4Y-01: Auto Quality Governor FPS Threshold', () => {
    it('AUTO_QUALITY_MIN_FPS được thiết lập chuẩn 60 FPS', () => {
      expect(AUTO_QUALITY_MIN_FPS).toBe(60);
    });

    it('AutoQualityGovernor hạ cấp từ high -> medium -> low khi FPS < 59.5', () => {
      const governor = new AutoQualityGovernor();
      let steppedTier = '';
      const onStepDown = (tier: string) => {
        steppedTier = tier;
      };

      // Đợt 1: FPS cao >= 60, giữ nguyên high
      governor.evaluateFpsWindow(60, true, 1000, onStepDown);
      expect(steppedTier).toBe('');

      // Đợt 2: FPS tụt 55 FPS lần 1 (chưa đủ 2 lần liên tiếp)
      governor.evaluateFpsWindow(55, true, 2000, onStepDown);
      expect(steppedTier).toBe('');

      // Đợt 3: FPS tụt 55 FPS lần 2 (đủ streak >= 2, time delta >= 2000ms)
      governor.evaluateFpsWindow(55, true, 4100, onStepDown);
      expect(steppedTier).toBe('medium');

      // Đợt 4: Tiếp tục tụt 48 FPS lần 1
      governor.evaluateFpsWindow(48, true, 5000, onStepDown);
      // Đợt 5: Tiếp tục tụt 48 FPS lần 2 -> hạ low
      governor.evaluateFpsWindow(48, true, 6500, onStepDown);
      expect(steppedTier).toBe('low');
    });

    it('Không hạ cấp nếu isAutoMode = false', () => {
      const governor = new AutoQualityGovernor();
      let steppedTier = '';
      governor.evaluateFpsWindow(30, false, 1000, (t) => { steppedTier = t; });
      governor.evaluateFpsWindow(30, false, 4000, (t) => { steppedTier = t; });
      expect(steppedTier).toBe('');
    });
  });

  // =========================================================================
  // 4Y-02: Bật/Tắt Tham Gia (togglePersonParticipation) & Xóa Hẳn (removePersonPermanently)
  // =========================================================================
  describe('4Y-02: Player Participation Toggle & Hard Delete', () => {
    const testPerson: Person = {
      id: 'test_p_4y_01',
      name: 'Nguyễn Văn Test',
      gender: 'nam',
      alive: true,
      weight: 1,
    };

    beforeEach(() => {
      store.setPersons([
        { ...testPerson },
        { id: 'test_p_4y_02', name: 'Trần Thị Thử', gender: 'nu', alive: true, weight: 1 },
      ]);
    });

    it('togglePersonParticipation lật trạng thái alive giữa true và false', () => {
      const nextAlive1 = store.togglePersonParticipation('test_p_4y_01');
      expect(nextAlive1).toBe(false);
      expect(store.getState().persons.find((p) => p.id === 'test_p_4y_01')?.alive).toBe(false);

      const nextAlive2 = store.togglePersonParticipation('test_p_4y_01');
      expect(nextAlive2).toBe(true);
      expect(store.getState().persons.find((p) => p.id === 'test_p_4y_01')?.alive).toBe(true);
    });

    it('removePersonPermanently xóa vĩnh viễn người chơi khỏi state', () => {
      expect(store.getState().persons.some((p) => p.id === 'test_p_4y_01')).toBe(true);
      store.removePersonPermanently('test_p_4y_01');
      expect(store.getState().persons.some((p) => p.id === 'test_p_4y_01')).toBe(false);
      expect(store.getState().persons.length).toBe(1);
    });
  });

  // =========================================================================
  // 4Y-03: Hệ Thống Theme 4 Mùa (Spring / Summer / Autumn / Winter)
  // =========================================================================
  describe('4Y-03: 4-Season Themes System', () => {
    it('Cung cấp đầy đủ 4 chủ đề mùa: spring, summer, autumn, winter', () => {
      const seasonKeys: SeasonThemeId[] = ['spring', 'summer', 'autumn', 'winter'];
      seasonKeys.forEach((key) => {
        const theme = SEASON_THEMES[key];
        expect(theme).toBeDefined();
        expect(theme.id).toBe(key);
        expect(theme.label).toBeTruthy();
        expect(theme.treeCanopyColors.length).toBe(3);
        expect(theme.particlePalette.length).toBe(5);
        expect(theme.particleShape).toBeTruthy();
        expect(theme.cssVars['--color-accent-pink']).toBeTruthy();
      });
    });

    it('getSeasonTheme trả về đúng theme tương ứng hoặc fallback spring', () => {
      expect(getSeasonTheme('autumn').id).toBe('autumn');
      expect(getSeasonTheme('invalid' as any).id).toBe('spring');
    });

    it('applySeasonThemeToDOM gán data-season-theme lên documentElement', () => {
      const theme = applySeasonThemeToDOM('winter');
      expect(theme.id).toBe('winter');
      if (typeof document !== 'undefined') {
        expect(document.documentElement.getAttribute('data-season-theme')).toBe('winter');
      }
    });

    it('drawSeasonParticleShape vẽ hình dạng tương ứng không văng lỗi', () => {
      const gfx = new Graphics();
      expect(() => {
        drawSeasonParticleShape(gfx, 'sakura', 0, 0, 10, 0xFF8FAB, 1.0);
        drawSeasonParticleShape(gfx, 'summer_leaf', 0, 0, 10, 0x52B788, 1.0);
        drawSeasonParticleShape(gfx, 'autumn_maple', 0, 0, 10, 0xE76F51, 1.0);
        drawSeasonParticleShape(gfx, 'winter_snowflake', 0, 0, 10, 0x90CAF9, 1.0);
      }).not.toThrow();
    });
  });

  // =========================================================================
  // 4Y-04: Bỏ Chế Độ 20/10 Khỏi Default
  // =========================================================================
  describe('4Y-04: Default 20/10 Banner Disabled', () => {
    it('DEFAULT_CONFIG có showTributeBanner = false và tributeBanner = false', () => {
      expect((DEFAULT_CONFIG as any).showTributeBanner).toBe(false);
      expect((DEFAULT_CONFIG as any).tributeBanner).toBe(false);
    });
  });

  // =========================================================================
  // 4Y-05: Chế Độ Sửa Nhanh Danh Sách Text (serialize / parse)
  // =========================================================================
  describe('4Y-05: Quick Bulk Text Serialize and Parse', () => {
    it('serializePersonsForQuickBulkEdit xuất danh sách chuẩn format', () => {
      const samplePersons: Person[] = [
        { id: '1', name: 'Ngọc Mai', gender: 'nu', presetId: 'cow', alive: true, weight: 1 },
        { id: '2', name: 'Anh Quân', gender: 'nam', presetId: 'default', alive: false, weight: 2 },
      ];

      const serialized = serializePersonsForQuickBulkEdit(samplePersons);
      expect(serialized).toContain('Ngọc Mai, Nữ <Bò>');
      expect(serialized).toContain('Anh Quân, Nam <Người> *2 [Tạm nghỉ]');
    });

    it('parseQuickBulkEditText phân tích chuỗi văn bản thành mảng Person', () => {
      const raw = `
        #1. Ngọc Mai, Nữ <Bò>
        #2. Anh Quân | Nam <Người> *2.5 [Tạm nghỉ]
        Khánh Linh - Nữ - Mèo
        Thu Trang, Nữ
      `;

      const parsed = parseQuickBulkEditText(raw);
      expect(parsed.length).toBe(4);

      expect(parsed[0]?.name).toBe('Ngọc Mai');
      expect(parsed[0]?.gender).toBe('nu');
      expect(parsed[0]?.presetId).toBe('cow');
      expect(parsed[0]?.alive).toBe(true);

      expect(parsed[1]?.name).toBe('Anh Quân');
      expect(parsed[1]?.gender).toBe('nam');
      expect(parsed[1]?.weight).toBe(2.5);
      expect(parsed[1]?.alive).toBe(false);

      expect(parsed[2]?.name).toBe('Khánh Linh');
      expect(parsed[2]?.gender).toBe('nu');
      expect(parsed[2]?.presetId).toBe('cat');

      expect(parsed[3]?.name).toBe('Thu Trang');
      expect(parsed[3]?.gender).toBe('nu');
      expect(parsed[3]?.presetId).toBe('default');
    });
  });

  // =========================================================================
  // 4Y-06: Persistent Cache cho Nhóm Người Chơi Qua Reload
  // =========================================================================
  describe('4Y-06: Persistent Saved Lists Cache', () => {
    it('syncCurrentPersonsToActiveSavedList lưu vào localStorage', () => {
      store.syncCurrentPersonsToActiveSavedList('Nhóm Thử Nghiệm');
      const savedLists = store.getSavedLists();
      const activeId = store.getActiveListId();

      expect(savedLists[activeId]).toBeDefined();
      expect(savedLists[activeId]?.name).toBe('Nhóm Thử Nghiệm');
      expect(Array.isArray(savedLists[activeId]?.persons)).toBe(true);
    });
  });

  // =========================================================================
  // 4Y-07: Âm Lượng Nhạc Nền BGM Mặc Định 15%
  // =========================================================================
  describe('4Y-07: Default BGM Volume 15%', () => {
    it('DEFAULT_CONFIG.bgmVolume được đặt thành 0.15', () => {
      expect(DEFAULT_CONFIG.bgmVolume).toBe(0.15);
    });
  });

  // =========================================================================
  // 4Y-08: SFX Chúc Mừng Chiến Thắng (claw_win, result_pop)
  // =========================================================================
  describe('4Y-08: Victory Sounds Synchronization', () => {
    it('audio.play hỗ trợ đầy đủ claw_win và result_pop', () => {
      expect(() => {
        audio.play('claw_win');
        audio.play('result_pop');
      }).not.toThrow();
    });
  });

  // =========================================================================
  // 4Y-09: SFX Bão Hoa/Lá Bay Lướt Qua ở Mode Cụ Chó
  // =========================================================================
  describe('4Y-09: Aura Dog Wind Sweep SFX', () => {
    it('soundEffects.playSakuraFoliageWindSweepSfx tồn tại và thực thi an toàn', () => {
      expect(typeof soundEffects.playSakuraFoliageWindSweepSfx).toBe('function');
      expect(() => {
        soundEffects.playSakuraFoliageWindSweepSfx(false); // Intro
        soundEffects.playSakuraFoliageWindSweepSfx(true);  // Outro
      }).not.toThrow();
    });

    it('audio.play hỗ trợ sfx sakura_wind', () => {
      expect(() => {
        audio.play('sakura_wind');
      }).not.toThrow();
    });
  });

  // =========================================================================
  // 4Y-10: Pelican 4-Layer Comical Fart Blast Synth
  // =========================================================================
  describe('4Y-10: Pelican 4-Layer Fart Blast Synth', () => {
    it('soundEffects.playCartoonFartBlast tồn tại và thực thi an toàn', () => {
      expect(typeof soundEffects.playCartoonFartBlast).toBe('function');
      expect(() => {
        soundEffects.playCartoonFartBlast();
      }).not.toThrow();
    });

    it('Mã nguồn sound-effects.ts chứa 4 tầng âm học chuẩn 4Y-10', () => {
      const sfxContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/audio/sound-effects.ts'),
        'utf-8'
      );
      expect(sfxContent).toContain('LỚP 1: CÚ NỔ ÁP SUẤT');
      expect(sfxContent).toContain('LỚP 2 & 3: SÓNG KÉP RUNG MÔI KÈN ĐỒNG');
      expect(sfxContent).toContain('LỚP 4: TIẾNG "PẸT!" NHỎ DUYÊN DÁNG');
      expect(sfxContent).toContain('flutterLfo');
      expect(sfxContent).toContain('formantFilter');
    });
  });

  // =========================================================================
  // 4Y-11: Tsunami Speech Block on Chosen Victims
  // =========================================================================
  describe('4Y-11: Tsunami Speech Block on Chosen Victims', () => {
    it('Mã nguồn tsunami/index.ts khóa isSpeechBlocked cho chosenSprites và chỉ cho bystanders nói', () => {
      const tsunamiContent = fs.readFileSync(
        path.resolve(process.cwd(), 'src/modes/tsunami/index.ts'),
        'utf-8'
      );
      expect(tsunamiContent).toContain('victim.isSpeechBlocked = true');
      expect(tsunamiContent).toContain('victim.clearSpeechBubble');
      expect(tsunamiContent).toContain('speech.clearForActor');
      // Không còn speaker = chosenSprites[0]
      expect(tsunamiContent).not.toContain('speaker = chosenSprites[0]');
      expect(tsunamiContent).toContain('bystanders = allSprites.filter((s) => !chosenIds.has(s.id))');
    });
  });
});
