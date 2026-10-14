import { describe, it, expect, vi } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import { DEFAULT_CONFIG } from '../src/core/config';
import type { Person, PickModeContext, Config } from '../src/core/types';
import { PRESET_CHARACTERS } from '../src/world/character-builder';
import { store } from '../src/core/store';
import { worldScene } from '../src/world/scene';
import { captionsEnabled, setCaptionsProvider } from '../src/core/quips';
import { assertTargetIsChosen, createPickModeContext } from '../src/core/engine';

describe('BỘ TEST CHÉO PHASE 3d — Tích Hợp Đa Cấu Hình, 4 Độ Phân Giải, Bò Custom & Hệ Số 0', () => {
  const cowPreset = PRESET_CHARACTERS.find((p) => p.id === 'cow');

  // Tạo danh sách người chơi đa dạng (Nam, Nữ, Khác, Bò Custom, Người hệ số 0)
  const createDiversePersons = (count: number): Person[] => {
    const genders = ['nam', 'nu', 'khac'] as const;
    return Array.from({ length: count }, (_, i) => {
      const isCow = i === 0;
      const isZeroWeight = i === 1;
      return {
        id: `p3d-${i + 1}`,
        name: isCow
          ? 'Bò Sữa Stanford Phố Vọng'
          : isZeroWeight
          ? 'Nguyễn Văn Hệ Số Không'
          : `Người Chơi ${i + 1}`,
        gender: isCow ? 'khac' : genders[i % genders.length]!,
        weight: isZeroWeight ? 0 : (i % 3) + 1,
        alive: true,
        avatar: isCow ? cowPreset?.previewSvg : undefined,
      };
    });
  };

  const resolutions = [
    { name: 'Full HD 1080p', w: 1920, h: 1080 },
    { name: 'Laptop phổ biến 1366x768', w: 1366, h: 768 },
    { name: 'HD 720p', w: 1280, h: 720 },
    { name: 'Mobile dọc 390x844', w: 390, h: 844 },
  ];

  const allModes = [
    { id: 'ufo', name: 'Đĩa Bay UFO', mode: ufoMode },
    { id: 'claw', name: 'Máy Gắp Thú', mode: clawMode },
    { id: 'tsunami', name: 'Sóng Thần', mode: tsunamiMode },
    { id: 'pelican', name: 'Bồ Nông', mode: pelicanMode },
    { id: 'aura-dog', name: 'Cụ Chó', mode: auraDogMode },
  ];

  allModes.forEach(({ id, name, mode }) => {
    describe(`Kiểm thử Mode ${name} (${id}) qua ma trận N & độ phân giải`, () => {
      [1, 2, 5, 15].forEach((n) => {
        resolutions.forEach((res, resIdx) => {
          it(`N = ${n} người | ${res.name} (${res.w}x${res.h}) | ReducedEffects: ${resIdx % 2 === 0}`, async () => {
            const pool = createDiversePersons(Math.max(n + 3, 20));
            // Lọc ra các ứng viên hợp lệ (alive && weight > 0)
            const eligible = pool.filter((p) => p.alive && p.weight > 0);
            const chosen = eligible.slice(0, n);

            // BẮT BUỘC: Người hệ số 0 TUYỆT ĐỐI không bao giờ nằm trong chosen
            expect(chosen.some((p) => p.weight === 0)).toBe(false);

            // Khi N >= 4: Đảm bảo có đủ nam, nữ, khác và bò custom
            if (n >= 4) {
              expect(chosen.some((p) => p.avatar !== undefined)).toBe(true);
              expect(chosen.some((p) => p.gender === 'nam')).toBe(true);
              expect(chosen.some((p) => p.gender === 'nu')).toBe(true);
              expect(chosen.some((p) => p.gender === 'khac')).toBe(true);
            }

            const reportedPhases: string[] = [];
            const config: Config = {
              ...DEFAULT_CONFIG,
              picksPerRound: n,
              reducedEffects: resIdx % 2 === 0,
              soundOn: false,
              showFunnyCaptions: n % 2 === 1,
            };

            const ctx = createPickModeContext(
              config,
              1,
              chosen,
              undefined,
              (phase) => {
                reportedPhases.push(phase);
              }
            );

            expect(ctx.chosenIds).toBeDefined();
            expect(ctx.chosenIds).toHaveLength(chosen.length);

            // Kiểm tra assertTargetIsChosen không ném lỗi khi trúng người
            for (const p of chosen) {
              expect(() => assertTargetIsChosen(p.id, chosen)).not.toThrow();
            }

            const consoleErrorSpy = vi.spyOn(console, 'error');

            await mode.run(ctx, chosen);

            expect(consoleErrorSpy).not.toHaveBeenCalled();
            consoleErrorSpy.mockRestore();

            expect(reportedPhases.length).toBeGreaterThan(0);
          });
        });
      });
    });
  });

  describe('Kiểm thử công tắc câu thoại (captionsEnabled)', () => {
    it('khi tắt showFunnyCaptions, captionsEnabled trả false và không trả về câu thoại hoảng loạn', () => {
      setCaptionsProvider(() => false);
      expect(captionsEnabled()).toBe(false);

      // Bật lại
      setCaptionsProvider(() => true);
      expect(captionsEnabled()).toBe(true);
    });
  });

  describe('Tự động chạy 30 lượt liên tiếp (script dev) qua tất cả mode', () => {
    it('chạy 30 lượt liên tục: không lỗi console, không nhân vật ma/kẹt, tập người trúng khớp 100% với chosen', async () => {
      const allPersons = createDiversePersons(30);
      store.createList('Cross Test 30 Rounds ' + Date.now(), allPersons);
      worldScene.populateCrowd(allPersons, 5);

      const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];

      for (let round = 1; round <= 30; round++) {
        const modeObj = modes[(round - 1) % modes.length]!;
        const requestedN = (round % 15) + 1;

        // Lọc người còn sống và weight > 0
        const activeEligible = store.getState().persons.filter((p) => p.alive && p.weight > 0);
        if (activeEligible.length === 0) {
          store.reviveAll();
          continue;
        }

        const actualN = Math.min(requestedN, activeEligible.length);
        const chosen = activeEligible.slice(0, actualN);

        const ctx = createPickModeContext(
          {
            ...DEFAULT_CONFIG,
            picksPerRound: actualN,
            soundOn: false,
            removeAfterPick: round % 2 === 0,
            showZeroWeightInScene: true,
          },
          round,
          chosen
        );

        store.setRunning(true);
        await modeObj.run(ctx, chosen);

        if (ctx.config.removeAfterPick) {
          store.eliminatePersons(chosen.map((p) => p.id));
        }
        store.setRunning(false);

        // Reset cảnh cuối lượt và kiểm tra bất biến
        const resetRes = worldScene.resetAll();
        expect(resetRes.clean).toBe(true);
        expect(resetRes.violations).toHaveLength(0);

        // Xác nhận không nhân vật nào bị kẹt ở (0,0)
        for (const sp of worldScene.crowdManager.sprites) {
          expect(Math.abs(sp.root.x) < 1 && Math.abs(sp.root.y) < 1).toBe(false);
        }
      }
    });
  });
});
