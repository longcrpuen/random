import { describe, it, expect } from 'vitest';
import { pickRandomPersons, secureRandomFloat } from '../src/core/rng';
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

describe('pickRandomPersons', () => {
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

  it('2. N tự động bị chặn đúng theo số người còn lại', () => {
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

  it('3. Phân phối xấp xỉ đều trên 10.000 lần chọn (Equal Weights)', () => {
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
    // Với 10.000 lần, độ lệch chuẩn σ = sqrt(10000 * 0.2 * 0.8) = 40
    // Dung sai 5σ = ±200 (tức [1800, 2200]) là cực kỳ an toàn cho phân phối ngẫu nhiên
    for (let i = 1; i <= poolSize; i++) {
      const count = counts[`p-${i}`]!;
      expect(count).toBeGreaterThanOrEqual(expected - 220);
      expect(count).toBeLessThanOrEqual(expected + 220);
    }
  });

  it('4. Trọng số có tác dụng chính xác', () => {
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
    // Tỉ lệ lý thuyết: 3.0. Cho phép biên độ dao động [2.6, 3.4] trên 10.000 lần
    expect(ratio).toBeGreaterThan(2.6);
    expect(ratio).toBeLessThan(3.4);
    expect(countB).toBeGreaterThan(7000);
    expect(countA).toBeLessThan(3000);
  });
});
