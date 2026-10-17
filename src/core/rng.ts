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
  crypto.getRandomValues(buf);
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

  // Thuật toán Efraimidis-Spirakis (Weighted Random Sampling Without Replacement)
  const sampleWithWeights = (candidates: Person[], k: number): Person[] => {
    if (candidates.length === 0 || k <= 0) return [];
    const targetK = Math.min(k, candidates.length);
    const scored = candidates.map((person) => {
      const u = secureRandomFloat();
      const key = Math.pow(u, 1 / person.weight);
      return { person, key };
    });
    scored.sort((a, b) => b.key - a.key);
    return scored.slice(0, targetK).map((item) => item.person);
  };

  // Nếu không có điều kiện hoặc chỉ bốc 1 người -> bốc ngẫu nhiên thuần túy
  if (mode === 'none' || countToPick === 1) {
    const picked = sampleWithWeights(eligible, countToPick);
    return Object.freeze(picked) as unknown as Person[];
  }

  const males = eligible.filter((p) => p.gender === 'nam');
  const females = eligible.filter((p) => p.gender === 'nu');

  // Chỉ bốc Nữ (fallback lấy thêm người khác nếu không đủ nữ)
  if (mode === 'only_female') {
    const pickedFemales = sampleWithWeights(females, countToPick);
    if (pickedFemales.length < countToPick) {
      const pickedIds = new Set(pickedFemales.map((p) => p.id));
      const remaining = eligible.filter((p) => !pickedIds.has(p.id));
      const fallback = sampleWithWeights(remaining, countToPick - pickedFemales.length);
      return Object.freeze([...pickedFemales, ...fallback]) as unknown as Person[];
    }
    return Object.freeze(pickedFemales) as unknown as Person[];
  }

  // Chỉ bốc Nam (fallback lấy thêm người khác nếu không đủ nam)
  if (mode === 'only_male') {
    const pickedMales = sampleWithWeights(males, countToPick);
    if (pickedMales.length < countToPick) {
      const pickedIds = new Set(pickedMales.map((p) => p.id));
      const remaining = eligible.filter((p) => !pickedIds.has(p.id));
      const fallback = sampleWithWeights(remaining, countToPick - pickedMales.length);
      return Object.freeze([...pickedMales, ...fallback]) as unknown as Person[];
    }
    return Object.freeze(pickedMales) as unknown as Person[];
  }

  // Cân bằng Nam - Nữ (pair_mf): chia đều floor(countToPick / 2) Nam + floor(countToPick / 2) Nữ
  if (mode === 'pair_mf') {
    const targetMale = Math.floor(countToPick / 2);
    const targetFemale = Math.floor(countToPick / 2);

    const pickedMales = sampleWithWeights(males, targetMale);
    const pickedFemales = sampleWithWeights(females, targetFemale);
    const pickedSoFar = [...pickedMales, ...pickedFemales];
    const pickedIds = new Set(pickedSoFar.map((p) => p.id));

    // Nếu còn thiếu suất (do lẻ 1 người hoặc thiếu 1 giới tính) -> bù từ pool còn lại
    if (pickedSoFar.length < countToPick) {
      const remaining = eligible.filter((p) => !pickedIds.has(p.id));
      const fallback = sampleWithWeights(remaining, countToPick - pickedSoFar.length);
      return Object.freeze([...pickedSoFar, ...fallback]) as unknown as Person[];
    }
    return Object.freeze(pickedSoFar) as unknown as Person[];
  }

  // Tùy chỉnh X Nam + Y Nữ (custom_quota)
  if (mode === 'custom_quota') {
    const reqMale = options?.customMinMale ?? 1;
    const reqFemale = options?.customMinFemale ?? 1;

    const pickedMales = sampleWithWeights(males, reqMale);
    const pickedFemales = sampleWithWeights(females, reqFemale);
    const pickedSoFar = [...pickedMales, ...pickedFemales];
    const pickedIds = new Set(pickedSoFar.map((p) => p.id));

    if (pickedSoFar.length < countToPick) {
      const remaining = eligible.filter((p) => !pickedIds.has(p.id));
      const fallback = sampleWithWeights(remaining, countToPick - pickedSoFar.length);
      return Object.freeze([...pickedSoFar, ...fallback]) as unknown as Person[];
    } else if (pickedSoFar.length > countToPick) {
      return Object.freeze(pickedSoFar.slice(0, countToPick)) as unknown as Person[];
    }
    return Object.freeze(pickedSoFar) as unknown as Person[];
  }

  const picked = sampleWithWeights(eligible, countToPick);
  return Object.freeze(picked) as unknown as Person[];
}
