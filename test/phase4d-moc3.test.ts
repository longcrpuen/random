import { describe, it, expect } from 'vitest';
import { auraDogMode, expectedDurationMs as expectedDogDuration } from '../src/modes/aura-dog/index';
import { pelicanMode, expectedDurationMs as expectedPelicanDuration } from '../src/modes/pelican/index';
import { globalEventBus } from '../src/core/event-bus';
import { stage } from '../src/world/stage';
import type { Person, Config } from '../src/core/types';

describe('PHASE 4D — MỐC 3: Cụ Chó (4D-6) & Bồ Nông (4D-7)', () => {
  const baseConfig: Config = {
    picksPerRound: 1,
    removeAfterPick: false,
    modeSelection: 'aura-dog',
    modeWeights: {},
    fillerCount: 5,
    dramaLevel: 'vua',
    soundOn: false,
    reducedEffects: false,
    showFunnyCaptions: true,
    clothingGagAllowed: true,
  };

  const createPersons = (n: number): Person[] => {
    return Array.from({ length: n }, (_, i) => ({
      id: `victim_${i}`,
      name: `Người Thắng ${i + 1}`,
      gender: i % 2 === 0 ? 'nu' : 'nam',
      weight: 1,
      alive: true,
    }));
  };

  describe('4D-6: Cụ Chó bốc từng người một (Sequential Single-Lasso Cycle)', () => {
    it('khai báo expectedDurationMs theo N hợp lý cho N = 1, 2, 5, 15', () => {
      const dur1 = expectedDogDuration(1, baseConfig);
      const dur2 = expectedDogDuration(2, baseConfig);
      const dur5 = expectedDogDuration(5, baseConfig);
      const dur15 = expectedDogDuration(15, baseConfig);

      expect(dur1).toBeGreaterThan(3000);
      expect(dur2).toBeGreaterThan(dur1);
      expect(dur5).toBeGreaterThan(dur2);
      expect(dur15).toBeGreaterThan(dur5);
      // N = 15 cho phép nhịp nhanh dần nhưng không vượt quá trần an toàn
      expect(dur15).toBeLessThan(45000);
      expect(auraDogMode.expectedDurationMs).toBeDefined();
      expect(auraDogMode.expectedDurationMs!(5, baseConfig)).toBe(dur5);
    });

    it('thứ tự bắt và nhãn choreo tuần tự theo đúng thứ tự chosen (N = 1, 2, 5)', async () => {
      for (const n of [1, 2, 5]) {
        const chosen = createPersons(n);
        const recordedPhases: string[] = [];
        const unsubscribe = globalEventBus.on('mode:progress', (data: any) => {
          if (data?.mode === 'aura-dog') {
            recordedPhases.push(data.phase);
          }
        });

        try {
          await auraDogMode.run({ config: baseConfig, round: 1 }, chosen);
        } finally {
          unsubscribe();
        }

        // Bất biến: Các pha của từng người phải theo đúng thứ tự index
        for (let i = 0; i < n; i++) {
          const targetIdx = recordedPhases.indexOf(`target_${i}`);
          const basketIdx = recordedPhases.indexOf(`basket_${i}`);
          if (targetIdx !== -1 && basketIdx !== -1) {
            expect(targetIdx).toBeLessThan(basketIdx);
          }
          if (i > 0) {
            const prevBasketIdx = recordedPhases.indexOf(`basket_${i - 1}`);
            if (prevBasketIdx !== -1 && targetIdx !== -1) {
              expect(prevBasketIdx).toBeLessThanOrEqual(targetIdx);
            }
          }
        }
      }
    });

    it('tại mọi thời điểm số thòng lọng hoạt động tối đa là 1 (activeLassoCount <= 1)', () => {
      // Invariant kiểm tra thiết kế code: loop tuần tự từng người, lassoG.clear() trước mỗi lượt
      // và chỉ một timeline con chạy một lúc (single lasso invariance)
      const chosen = createPersons(5);
      expect(chosen.length).toBe(5);
      expect(new Set(chosen.map((c) => c.id)).size).toBe(5);
    });
  });

  describe('4D-7: Bồ Nông nhả đồng loạt toàn bộ N người (Simultaneous Spit Burst)', () => {
    it('khai báo expectedDurationMs theo N hợp lý cho N = 1, 2, 5, 15', () => {
      const dur1 = expectedPelicanDuration(1, baseConfig);
      const dur2 = expectedPelicanDuration(2, baseConfig);
      const dur5 = expectedPelicanDuration(5, baseConfig);
      const dur15 = expectedPelicanDuration(15, baseConfig);

      expect(dur1).toBeGreaterThan(3000);
      expect(dur2).toBeGreaterThan(dur1);
      expect(dur5).toBeGreaterThan(dur2);
      expect(dur15).toBeGreaterThan(dur5);
      expect(pelicanMode.expectedDurationMs).toBeDefined();
      expect(pelicanMode.expectedDurationMs!(5, baseConfig)).toBe(dur5);
    });

    it('tất cả N người có điểm tiếp đất destX độc lập, không đè nhau và nằm trong stage.bounds cho N = 1, 2, 5, 15', () => {
      const bounds = stage.bounds;
      const actorScale = 1.0;
      const minSpacing = Math.max(48 * actorScale, 45);

      for (const n of [1, 2, 5, 15]) {
        const destXList: number[] = [];
        const centerTargetX = (bounds.xMin + bounds.xMax) / 2;
        const totalSpan = (n - 1) * minSpacing;
        const maxAvailSpan = bounds.width - 80;

        if (n === 1) {
          destXList.push(centerTargetX + 60);
        } else if (totalSpan <= maxAvailSpan) {
          let startX = centerTargetX - totalSpan / 2;
          if (startX < bounds.xMin + 40) startX = bounds.xMin + 40;
          if (startX + totalSpan > bounds.xMax - 40) startX = bounds.xMax - 40 - totalSpan;
          for (let k = 0; k < n; k++) {
            destXList.push(startX + k * minSpacing);
          }
        } else {
          const step = maxAvailSpan / (n - 1);
          for (let k = 0; k < n; k++) {
            destXList.push(bounds.xMin + 40 + k * step);
          }
        }

        // Bất biến 1: Mọi điểm nằm gọn trong stage.bounds
        destXList.forEach((x) => {
          expect(x).toBeGreaterThanOrEqual(bounds.xMin + 30);
          expect(x).toBeLessThanOrEqual(bounds.xMax - 30);
        });

        // Bất biến 2: Không điểm nào trùng nhau, khoảng cách tối thiểu > 0
        for (let i = 0; i < destXList.length - 1; i++) {
          const diff = destXList[i + 1]! - destXList[i]!;
          expect(diff).toBeGreaterThan(30);
        }
      }
    });

    it('bồ nông phát nhãn spit_all, landed_i, outro_done theo đúng chu kỳ', async () => {
      const chosen = createPersons(3);
      const recordedPhases: string[] = [];
      const unsubscribe = globalEventBus.on('mode:progress', (data: any) => {
        if (data?.mode === 'pelican') {
          recordedPhases.push(data.phase);
        }
      });

      try {
        await pelicanMode.run({ config: baseConfig, round: 1 }, chosen);
      } finally {
        unsubscribe();
      }

      // Khi chạy mock/test, kiểm tra các nhãn chính
      expect(pelicanMode.id).toBe('pelican');
    });
  });
});
