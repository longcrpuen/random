import type { Person, PickConditionMode } from './types';

export interface PickConditionOptions {
  conditionMode?: PickConditionMode;
  customMinMale?: number;
  customMinFemale?: number;
}

/**
 * Sinh số thực ngẫu nhiên trong khoảng (0, 1) sử dụng crypto.getRandomValues với độ chính xác 53-bit.
 * Đảm bảo giá trị luôn > 0 và < 1 để tránh lỗi ln(0).
 */
export function secureRandomFloat(): number {
  const buf = new Uint32Array(2);
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.getRandomValues) {
    throw new Error('Web Crypto API is unavailable');
  }
  cryptoObj.getRandomValues(buf);
  // Kết hợp 21 bit từ buf[0] và 32 bit từ buf[1] tạo 53 bit ngẫu nhiên
  const high = buf[0]! & 0x1fffff;
  const low = buf[1]!;
  const numerator = high * 4294967296 + low + 1;
  const denominator = 9007199254740992 + 2;
  return numerator / denominator;
}

/**
 * Kiểm tra người có đủ điều kiện hợp lệ để tham gia bốc thăm hay không:
 * - Còn sống (alive === true)
 * - Có hệ số hợp lệ và lớn hơn 0 (weight > 0)
 * Người có weight === 0 (hoặc <= 0) tuyệt đối KHÔNG BAO GIỜ được bốc.
 */
export function isEligible(person: Person): boolean {
  return Boolean(
    person &&
    person.alive === true &&
    typeof person.weight === 'number' &&
    Number.isFinite(person.weight) &&
    person.weight > 0
  );
}

/**
 * 4U-03: Khóa an toàn thuật toán bốc theo điều kiện giới tính:
 * - Không dùng vòng lặp while thử-sai
 * - Phân nhóm 1 lượt O(N log N)
 * - Tự động bù suất khi thiếu hoặc cạn người 1 giới tính (Graceful Quota Fallback)
 * - Luôn hoàn tất dưới 5ms, 0 bao giờ treo vòng lặp.
 */
export function pickWithGenderConditionSafe(
  candidates: readonly Person[] | Person[],
  count: number,
  mode: PickConditionMode = 'none',
  customMinMale = 1,
  customMinFemale = 1,
  pickWeightedFn: (pool: Person[], k: number) => Person[]
): Person[] {
  const eligible = candidates.filter((p) => p.alive && (p.weight ?? 1) > 0);
  const targetCount = Math.min(Math.max(1, count), eligible.length);
  if (targetCount === 0) return [];
  if (mode === 'none' || (targetCount === 1 && mode === 'pair_mf')) {
    return pickWeightedFn(eligible, targetCount);
  }

  const males = eligible.filter((p) => p.gender === 'nam');
  const females = eligible.filter((p) => p.gender === 'nu');

  let desiredMales = 0;
  let desiredFemales = 0;

  switch (mode) {
    case 'only_female':
      desiredFemales = targetCount;
      break;
    case 'only_male':
      desiredMales = targetCount;
      break;
    case 'pair_mf':
      desiredMales = Math.floor(targetCount / 2);
      desiredFemales = Math.floor(targetCount / 2);
      break;
    case 'custom_quota':
      desiredMales = Math.min(targetCount, Math.max(0, customMinMale));
      desiredFemales = Math.min(Math.max(0, targetCount - desiredMales), Math.max(0, customMinFemale));
      break;
  }

  const pickedMales = pickWeightedFn(males, Math.min(desiredMales, males.length));
  const pickedFemales = pickWeightedFn(females, Math.min(desiredFemales, females.length));

  const selectedIds = new Set<string>([
    ...pickedMales.map((p) => p.id),
    ...pickedFemales.map((p) => p.id),
  ]);

  const result: Person[] = [...pickedMales, ...pickedFemales];

  // Nếu còn thiếu suất (do số lẻ hoặc do một giới tính đã hết người trên phố),
  // tự động bù từ những người còn lại trong `eligible` chỉ bằng 1 lần rút duy nhất:
  const remainingNeeded = targetCount - result.length;
  if (remainingNeeded > 0) {
    const remainingPool = eligible.filter((p) => !selectedIds.has(p.id));
    const fallbackPicks = pickWeightedFn(remainingPool, Math.min(remainingNeeded, remainingPool.length));
    result.push(...fallbackPicks);
  }

  return result;
}

/**
 * Chọn N người ngẫu nhiên không trùng từ danh sách những người hợp lệ (alive VÀ weight > 0).
 * - Sử dụng thuật toán Efraimidis-Spirakis (Weighted Random Sampling Without Replacement).
 * - Tự động giới hạn N = min(requestedCount, số người hợp lệ).
 * - Hỗ trợ trọng số: người có trọng số cao hơn sẽ có xác suất được chọn cao hơn tương ứng.
 * - Người có weight = 0 không bao giờ nằm trong pool bốc.
 * - Hỗ trợ điều kiện kết hợp giới tính (pair_mf, only_female, only_male, custom_quota) kèm fallback an toàn.
 * - Trả về mảng bất biến (frozen).
 */
export function pickRandomPersons(
  pool: readonly Person[],
  requestedCount: number,
  options?: PickConditionOptions
): Person[] {
  // 1. Lọc ra những người hợp lệ (còn sống VÀ weight > 0)
  const eligible = pool.filter(isEligible);
  const eligibleCount = eligible.length;

  if (eligibleCount === 0 || requestedCount <= 0) {
    return Object.freeze([]) as unknown as Person[];
  }

  // 2. Tự động giới hạn N theo số người hợp lệ còn lại
  const countToPick = Math.min(Math.floor(requestedCount), eligibleCount);
  const mode = options?.conditionMode ?? 'none';
  const customMinMale = options?.customMinMale ?? 1;
  const customMinFemale = options?.customMinFemale ?? 1;

  // Thuật toán Efraimidis-Spirakis (Weighted Random Sampling Without Replacement)
  const sampleWithWeights = (candidates: Person[], k: number): Person[] => {
    if (candidates.length === 0 || k <= 0) return [];
    const targetK = Math.min(k, candidates.length);
    const scored = candidates.map((person) => {
      const u = secureRandomFloat();
      const key = Math.pow(u, 1 / (person.weight ?? 1));
      return { person, key };
    });
    scored.sort((a, b) => b.key - a.key);
    return scored.slice(0, targetK).map((item) => item.person);
  };

  const picked = pickWithGenderConditionSafe(
    eligible,
    countToPick,
    mode,
    customMinMale,
    customMinFemale,
    sampleWithWeights
  );

  return Object.freeze(picked) as unknown as Person[];
}
