import { describe, it, expect } from 'vitest';
import { pickRandomPersons, secureRandomFloat, isEligible } from '../src/core/rng';
import { Engine, NO_ELIGIBLE, NoEligibleError } from '../src/core/engine';
import type { Person } from '../src/core/types';

describe('secureRandomFloat', () => {
  it('luôn trả về giá trị trong khoảng (0, 1)', () => {
    for (let i = 0; i < 1000; i++) {
      const val = secureRandomFloat();
      expect(val).toBeGreaterThan(0);
      expect(val).toBeLessThan(1);
    }
  });
});

describe('isEligible', () => {
  it('xác định chính xác người hợp lệ: còn sống VÀ weight > 0', () => {
    const pNormal: Person = { id: 'p1', name: 'A', gender: 'nu', weight: 1, alive: true };
    const pHalf: Person = { id: 'p2', name: 'B', gender: 'nam', weight: 0.5, alive: true };
    const pZero: Person = { id: 'p3', name: 'C', gender: 'nu', weight: 0, alive: true };
    const pNegative: Person = { id: 'p4', name: 'D', gender: 'nam', weight: -1, alive: true };
    const pDead: Person = { id: 'p5', name: 'E', gender: 'nu', weight: 2, alive: false };
    const pDeadZero: Person = { id: 'p6', name: 'F', gender: 'khac', weight: 0, alive: false };

    expect(isEligible(pNormal)).toBe(true);
    expect(isEligible(pHalf)).toBe(true);
    expect(isEligible(pZero)).toBe(false);
    expect(isEligible(pNegative)).toBe(false);
    expect(isEligible(pDead)).toBe(false);
    expect(isEligible(pDeadZero)).toBe(false);
  });
});

describe('pickRandomPersons & Weight Zero Constraints', () => {
  const createMockPool = (count: number, weights: number[] = []): Person[] => {
    return Array.from({ length: count }, (_, i) => ({
      id: `p-${i + 1}`,
      name: `Người ${i + 1}`,
      gender: 'nu',
      weight: weights[i] ?? 1,
      alive: true,
    }));
  };

  it('1. Tuyệt đối không trùng lặp người trong một lượt chọn', () => {
    const pool = createMockPool(20);
    for (let round = 0; round < 100; round++) {
      const chosen = pickRandomPersons(pool, 7);
      expect(chosen).toHaveLength(7);
      const uniqueIds = new Set(chosen.map((p) => p.id));
      expect(uniqueIds.size).toBe(7);
    }
  });

  it('2. N tự động bị chặn đúng theo số người còn lại và người hợp lệ', () => {
    const pool = createMockPool(4);

    // Yêu cầu 10 người khi pool chỉ có 4 người
    const chosenOver = pickRandomPersons(pool, 10);
    expect(chosenOver).toHaveLength(4);

    // Yêu cầu 0 người hoặc số âm
    expect(pickRandomPersons(pool, 0)).toHaveLength(0);
    expect(pickRandomPersons(pool, -3)).toHaveLength(0);

    // Khi có người đã chết (alive: false)
    const poolWithDead: Person[] = [
      { id: 'p-1', name: 'A', gender: 'nu', weight: 1, alive: true },
      { id: 'p-2', name: 'B', gender: 'nam', weight: 1, alive: false },
      { id: 'p-3', name: 'C', gender: 'nu', weight: 1, alive: true },
      { id: 'p-4', name: 'D', gender: 'nam', weight: 1, alive: false },
    ];
    // Pool có 4 người nhưng chỉ 2 người alive, yêu cầu 3 người -> chỉ bốc đúng 2 người
    const chosenAlive = pickRandomPersons(poolWithDead, 3);
    expect(chosenAlive).toHaveLength(2);
    expect(chosenAlive.every((p) => p.alive)).toBe(true);

    // Pool không có ai còn sống
    const allDeadPool = poolWithDead.map((p) => ({ ...p, alive: false }));
    expect(pickRandomPersons(allDeadPool, 2)).toHaveLength(0);
  });

  it('3. Hệ số 0 (weight = 0) TUYỆT ĐỐI KHÔNG BAO GIỜ bị bốc trong 100.000 lần bốc', () => {
    const pool: Person[] = [
      { id: 'p-zero-1', name: 'Không Bốc 1', gender: 'nam', weight: 0, alive: true },
      { id: 'p-zero-2', name: 'Không Bốc 2', gender: 'nu', weight: 0, alive: true },
      { id: 'p-valid-1', name: 'Hợp Lệ 1 (w=1)', gender: 'nu', weight: 1, alive: true },
      { id: 'p-valid-2', name: 'Hợp Lệ 2 (w=2)', gender: 'nam', weight: 2, alive: true },
    ];

    const totalRuns = 100_000;
    let zeroCount = 0;
    let count1 = 0;
    let count2 = 0;

    for (let i = 0; i < totalRuns; i++) {
      const chosen = pickRandomPersons(pool, 1);
      expect(chosen).toHaveLength(1);
      const id = chosen[0]!.id;

      if (id === 'p-zero-1' || id === 'p-zero-2') {
        zeroCount++;
      } else if (id === 'p-valid-1') {
        count1++;
      } else if (id === 'p-valid-2') {
        count2++;
      }
    }

    // Kiểm tra tuyệt đối: 0 lần trúng người có weight = 0
    expect(zeroCount).toBe(0);

    // Kiểm tra tỉ lệ trọng số: w=2 gấp đôi w=1 (lý thuyết ~66.67% vs ~33.33%, ratio ~2.0)
    const ratio = count2 / count1;
    expect(ratio).toBeGreaterThan(1.85);
    expect(ratio).toBeLessThan(2.15);
    expect(count2 + count1).toBe(totalRuns);
  }, 25000);

  it('4. Khi TẤT CẢ người có hệ số bằng 0 hoặc không ai hợp lệ -> Engine trả NO_ELIGIBLE', () => {
    const allZeroPool: Person[] = [
      { id: 'p-z1', name: 'Zero 1', gender: 'nu', weight: 0, alive: true },
      { id: 'p-z2', name: 'Zero 2', gender: 'nam', weight: 0, alive: true },
      { id: 'p-z3', name: 'Zero 3', gender: 'khac', weight: 0, alive: true },
    ];

    // pickRandomPersons trả về mảng rỗng
    const picked = pickRandomPersons(allZeroPool, 2);
    expect(picked).toHaveLength(0);

    // Engine.pick trả về trạng thái NO_ELIGIBLE
    const engineRes = Engine.pick(allZeroPool, 1);
    expect(engineRes.status).toBe(NO_ELIGIBLE);
    expect(engineRes.chosen).toHaveLength(0);

    // Engine.pickOrThrow ném NoEligibleError với code === 'NO_ELIGIBLE'
    expect(() => Engine.pickOrThrow(allZeroPool, 1)).toThrowError(NoEligibleError);
    try {
      Engine.pickOrThrow(allZeroPool, 1);
    } catch (err: unknown) {
      expect((err as NoEligibleError).code).toBe(NO_ELIGIBLE);
    }
  });

  it('5. Danh sách chosen trả về là mảng bất biến (frozen) và mang theo ID người', () => {
    const pool = createMockPool(5);
    const chosen = pickRandomPersons(pool, 3);

    expect(Object.isFrozen(chosen)).toBe(true);
    expect(chosen).toHaveLength(3);
    for (const p of chosen) {
      expect(typeof p.id).toBe('string');
      expect(p.id.length).toBeGreaterThan(0);
    }
  });

  it('6. Phân phối xấp xỉ đều trên 10.000 lần chọn (Equal Weights)', () => {
    const poolSize = 5;
    const pool = createMockPool(poolSize); // Mỗi người trọng số 1
    const totalRuns = 10000;
    const counts: Record<string, number> = {
      'p-1': 0,
      'p-2': 0,
      'p-3': 0,
      'p-4': 0,
      'p-5': 0,
    };

    for (let i = 0; i < totalRuns; i++) {
      const chosen = pickRandomPersons(pool, 1);
      const person = chosen[0]!;
      counts[person.id] = (counts[person.id] ?? 0) + 1;
    }

    const expected = totalRuns / poolSize; // 2000
    for (let i = 1; i <= poolSize; i++) {
      const count = counts[`p-${i}`]!;
      expect(count).toBeGreaterThanOrEqual(expected - 220);
      expect(count).toBeLessThanOrEqual(expected + 220);
    }
  });

  it('7. Trọng số tỉ lệ thuận chính xác', () => {
    // A có trọng số 1 (xác suất lý thuyết 25%), B có trọng số 3 (xác suất lý thuyết 75%)
    const pool: Person[] = [
      { id: 'p-A', name: 'Bạn A', gender: 'nu', weight: 1, alive: true },
      { id: 'p-B', name: 'Bạn B', gender: 'nam', weight: 3, alive: true },
    ];

    const totalRuns = 10000;
    let countA = 0;
    let countB = 0;

    for (let i = 0; i < totalRuns; i++) {
      const chosen = pickRandomPersons(pool, 1);
      if (chosen[0]!.id === 'p-A') countA++;
      else countB++;
    }

    const ratio = countB / countA;
    expect(ratio).toBeGreaterThan(2.6);
    expect(ratio).toBeLessThan(3.4);
    expect(countB).toBeGreaterThan(7000);
    expect(countA).toBeLessThan(3000);
  });

  describe('PHASE 4B-09: Điều kiện kết hợp khi bốc >= 2 người', () => {
    const mixedPool: Person[] = [
      { id: 'm1', name: 'Nam 1', gender: 'nam', weight: 1, alive: true },
      { id: 'm2', name: 'Nam 2', gender: 'nam', weight: 1, alive: true },
      { id: 'm3', name: 'Nam 3', gender: 'nam', weight: 1, alive: true },
      { id: 'f1', name: 'Nữ 1', gender: 'nu', weight: 1, alive: true },
      { id: 'f2', name: 'Nữ 2', gender: 'nu', weight: 1, alive: true },
      { id: 'f3', name: 'Nữ 3', gender: 'nu', weight: 1, alive: true },
    ];

    it('pair_mf với N=2 luôn chọn đúng chính xác 1 Nam + 1 Nữ', () => {
      for (let i = 0; i < 50; i++) {
        const chosen = pickRandomPersons(mixedPool, 2, { conditionMode: 'pair_mf' });
        expect(chosen).toHaveLength(2);
        const males = chosen.filter((p) => p.gender === 'nam');
        const females = chosen.filter((p) => p.gender === 'nu');
        expect(males).toHaveLength(1);
        expect(females).toHaveLength(1);
      }
    });

    it('pair_mf với N=4 chọn đúng 2 Nam + 2 Nữ', () => {
      for (let i = 0; i < 50; i++) {
        const chosen = pickRandomPersons(mixedPool, 4, { conditionMode: 'pair_mf' });
        expect(chosen).toHaveLength(4);
        const males = chosen.filter((p) => p.gender === 'nam');
        const females = chosen.filter((p) => p.gender === 'nu');
        expect(males).toHaveLength(2);
        expect(females).toHaveLength(2);
      }
    });

    it('pair_mf tự động fallback bù suất khi một giới tính không đủ người', () => {
      const femaleOnlyPool: Person[] = [
        { id: 'f1', name: 'Nữ 1', gender: 'nu', weight: 1, alive: true },
        { id: 'f2', name: 'Nữ 2', gender: 'nu', weight: 1, alive: true },
        { id: 'f3', name: 'Nữ 3', gender: 'nu', weight: 1, alive: true },
      ];
      const chosen = pickRandomPersons(femaleOnlyPool, 2, { conditionMode: 'pair_mf' });
      expect(chosen).toHaveLength(2);
      expect(chosen.every((p) => p.gender === 'nu')).toBe(true);
    });

    it('only_female chỉ bốc nữ khi còn đủ nữ', () => {
      for (let i = 0; i < 30; i++) {
        const chosen = pickRandomPersons(mixedPool, 2, { conditionMode: 'only_female' });
        expect(chosen).toHaveLength(2);
        expect(chosen.every((p) => p.gender === 'nu')).toBe(true);
      }
    });

    it('only_male chỉ bốc nam khi còn đủ nam', () => {
      for (let i = 0; i < 30; i++) {
        const chosen = pickRandomPersons(mixedPool, 2, { conditionMode: 'only_male' });
        expect(chosen).toHaveLength(2);
        expect(chosen.every((p) => p.gender === 'nam')).toBe(true);
      }
    });

    it('custom_quota bốc đúng hạn mức tối thiểu theo cấu hình', () => {
      const chosen = pickRandomPersons(mixedPool, 3, {
        conditionMode: 'custom_quota',
        customMinMale: 2,
        customMinFemale: 1,
      });
      expect(chosen).toHaveLength(3);
      const males = chosen.filter((p) => p.gender === 'nam');
      const females = chosen.filter((p) => p.gender === 'nu');
      expect(males.length).toBeGreaterThanOrEqual(2);
      expect(females.length).toBeGreaterThanOrEqual(1);
    });
  });
});
