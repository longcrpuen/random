import type { Person } from './types';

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
 * - Trả về mảng bất biến (frozen).
 */
export function pickRandomPersons(
  pool: readonly Person[],
  requestedCount: number
): Person[] {
  // 1. Lọc ra những người hợp lệ (còn sống VÀ weight > 0)
  const eligible = pool.filter(isEligible);
  const eligibleCount = eligible.length;

  if (eligibleCount === 0 || requestedCount <= 0) {
    return Object.freeze([]) as unknown as Person[];
  }

  // 2. Tự động giới hạn N theo số người hợp lệ còn lại
  const countToPick = Math.min(Math.floor(requestedCount), eligibleCount);

  // 3. Tính toán khóa ngẫu nhiên (key) cho từng người theo trọng số:
  // key = U^(1 / weight), với U ~ Uniform(0, 1)
  // Phần tử có key càng lớn thì càng có độ ưu tiên cao được chọn.
  const scored = eligible.map((person) => {
    const weight = person.weight;
    const u = secureRandomFloat();
    const key = Math.pow(u, 1 / weight);
    return { person, key };
  });

  // 4. Sắp xếp giảm dần theo key và lấy đúng countToPick người
  scored.sort((a, b) => b.key - a.key);

  const picked = scored.slice(0, countToPick).map((item) => item.person);
  return Object.freeze(picked) as unknown as Person[];
}
