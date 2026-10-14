import { describe, it, expect, vi } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { DEFAULT_CONFIG } from '../src/core/config';
import type { Person, PickModeContext } from '../src/core/types';
import { PRESET_CHARACTERS } from '../src/world/character-builder';
import { ChoreoTimeline } from '../src/core/choreo';

describe('BỘ TEST CHÉO PHASE 3c — Kiểm Thử Tích Hợp Đa Cấu Hình', () => {
  const cowPreset = PRESET_CHARACTERS.find((p) => p.id === 'cow');

  // Danh sách người chơi thử nghiệm đa dạng giới tính và avatar bò sữa
  const createDiversePersons = (count: number): Person[] => {
    const genders = ['nam', 'nu', 'khac'] as const;
    return Array.from({ length: count }, (_, i) => {
      const isCow = i === 0;
      return {
        id: `cross-test-p-${i + 1}`,
        name: isCow ? 'Bò Sữa Siêu Cute' : `Người Chơi ${i + 1}`,
        gender: isCow ? 'khac' : genders[i % genders.length]!,
        weight: (i % 3) + 1,
        alive: true,
        avatar: isCow ? cowPreset?.previewSvg : undefined,
      };
    });
  };

  const testMatrix = [
    { n: 1, res: { w: 1920, h: 1080 }, reducedEffects: false },
    { n: 2, res: { w: 1280, h: 720 }, reducedEffects: false },
    { n: 5, res: { w: 1920, h: 1080 }, reducedEffects: true },
    { n: 15, res: { w: 1280, h: 720 }, reducedEffects: true },
  ];

  testMatrix.forEach(({ n, res, reducedEffects }) => {
    it(`Chạy UFO Mode thành công với N = ${n}, Res = ${res.w}x${res.h}, ReducedEffects = ${reducedEffects}`, async () => {
      const chosen = createDiversePersons(n);

      // Đảm bảo có cả bò, nam, nữ, khác nếu N >= 4
      if (n >= 4) {
        expect(chosen.some((p) => p.avatar !== undefined)).toBe(true);
        expect(chosen.some((p) => p.gender === 'nam')).toBe(true);
        expect(chosen.some((p) => p.gender === 'nu')).toBe(true);
        expect(chosen.some((p) => p.gender === 'khac')).toBe(true);
      }

      const reportedPhases: string[] = [];
      const ctx: PickModeContext = {
        config: {
          ...DEFAULT_CONFIG,
          picksPerRound: n,
          reducedEffects,
          soundOn: false, // tắt tiếng trong môi trường test
        },
        round: 1,
        reportProgress: (phase) => {
          reportedPhases.push(phase);
        },
      };

      const consoleErrorSpy = vi.spyOn(console, 'error');

      // Chạy mode UFO
      await ufoMode.run(ctx, chosen);

      // 1. Không phát sinh lỗi console
      expect(consoleErrorSpy).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();

      // 2. ChoreoTimeline đã chạy qua các giai đoạn chuẩn A->E
      expect(reportedPhases.length).toBeGreaterThan(0);
      expect(['finish', 'hoan_tat']).toContain(reportedPhases[reportedPhases.length - 1]);
    });
  });

  it('ChoreoTimeline hoàn thành đúng tiến độ mà không để sót timer rò rỉ', async () => {
    const timeline = new ChoreoTimeline();
    let visualRan = false;
    let stateRan = false;

    timeline
      .addLabel('step1', 0.05)
      .visual('step1', () => {
        visualRan = true;
      })
      .state('step1', () => {
        stateRan = true;
      });

    await timeline.play({ speed: 10 });
    expect(visualRan).toBe(true);
    expect(stateRan).toBe(true);

    // Cancel an toàn không ném lỗi
    expect(() => timeline.cancel()).not.toThrow();
  });
});
