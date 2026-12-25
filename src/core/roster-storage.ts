import type { Gender, NamedList, Person } from './types';

export const KEY_SAVED_LISTS = 'ai_bi_hut_saved_lists_cache_v2';
export const KEY_ACTIVE_LIST_ID = 'ai_bi_hut_active_list_id_v2';
export const KEY_ACTIVE_PEOPLE_SNAPSHOT = 'ai_bi_hut_active_people_snapshot_v2';
export const STORAGE_KEY_LISTS = 'ai_bi_hut_lists_v2';
export const STORAGE_KEY_ACTIVE_LIST_ID = 'ai_bi_hut_active_list_id_v2';
export const STORAGE_KEY_CONFIG = 'ai_bi_hut_config_v1';

export function normalizeGender(raw: unknown): { gender: Gender; isUnknown: boolean } {
  if (typeof raw !== 'string') {
    return { gender: 'khac', isUnknown: raw !== undefined && raw !== null };
  }
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { gender: 'khac', isUnknown: false };
  }

  const normalized = trimmed
    .replace(/[đĐ]/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (
    normalized === 'nam' ||
    normalized === 'm' ||
    normalized === 'male' ||
    normalized === 'boy' ||
    normalized === 'trai' ||
    normalized === 'dan ong'
  ) {
    return { gender: 'nam', isUnknown: false };
  }

  if (
    normalized === 'nu' ||
    normalized === 'f' ||
    normalized === 'female' ||
    normalized === 'girl' ||
    normalized === 'gai' ||
    normalized === 'phu nu'
  ) {
    return { gender: 'nu', isUnknown: false };
  }

  if (
    normalized === 'khac' ||
    normalized === 'k' ||
    normalized === 'other' ||
    normalized === 'non-binary' ||
    normalized === 'nb'
  ) {
    return { gender: 'khac', isUnknown: false };
  }

  return { gender: 'khac', isUnknown: true };
}

export function sanitizeWeight(rawWeight: unknown): number {
  if (typeof rawWeight !== 'number' || !Number.isFinite(rawWeight)) {
    return 1;
  }
  if (rawWeight <= 0) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(10, rawWeight));
  return Math.round(clamped * 2) / 2;
}

export const DEFAULT_ROSTER_PERSONS: Person[] = [
  { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-2', name: 'Khánh Linh', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-3', name: 'Thu Trang', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-4', name: 'Phương Thảo', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-5', name: 'Bảo Vy', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-6', name: 'Thanh Hà', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-7', name: 'Kim Ngân', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-8', name: 'Bích Trâm', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-9', name: 'Thùy Dương', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-10', name: 'Diệu Anh', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-11', name: 'Thảo Nguyên', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-12', name: 'Mỹ Uyên', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-13', name: 'Bảo Ngọc', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-14', name: 'Cẩm Ly', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-15', name: 'Hải Yến', gender: 'nu', weight: 1, alive: true, eliminated: false },
  { id: 'p-16', name: 'Hoàng Nam', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-17', name: 'Anh Tuấn', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-18', name: 'Đức Phong', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-19', name: 'Minh Khang', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-20', name: 'Gia Bảo', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-21', name: 'Hữu Thắng', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-22', name: 'Quang Huy', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-23', name: 'Tiến Đạt', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-24', name: 'Quốc Anh', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-25', name: 'Trọng Nghĩa', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-26', name: 'Văn Long', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-27', name: 'Đăng Khoa', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-28', name: 'Nhật Minh', gender: 'nam', weight: 1, alive: true, eliminated: false },
  { id: 'p-29', name: 'Tuệ Lâm', gender: 'khac', weight: 1, alive: true, eliminated: false },
  { id: 'p-30', name: 'Minh An', gender: 'khac', weight: 1, alive: true, eliminated: false },
];

export function cloneDeep<T>(value: T): T {
  if (value === undefined || value === null) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

export function normalizePersonForStorage(raw: unknown, index: number = 0): Person {
  const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const id = typeof p.id === 'string' && p.id.trim() ? p.id.trim() : `p-stored-${index + 1}`;
  const name = typeof p.name === 'string' && p.name.trim() ? p.name.trim() : `Người chơi ${index + 1}`;
  const norm = normalizeGender(p.gender);
  const weight = sanitizeWeight(p.weight);

  // Xử lý alive và eliminated đồng bộ 2 chiều
  let alive = true;
  if (typeof p.alive === 'boolean') {
    alive = p.alive;
  } else if (typeof p.eliminated === 'boolean') {
    alive = !p.eliminated;
  }

  const eliminated = !alive;
  const avatar = typeof p.avatar === 'string' && p.avatar ? p.avatar : undefined;
  const avatarUrl = typeof p.avatarUrl === 'string' && p.avatarUrl ? p.avatarUrl : undefined;
  const customAvatar = typeof p.customAvatar === 'string' && p.customAvatar ? p.customAvatar : undefined;
  const presetId = typeof p.presetId === 'string' && p.presetId ? p.presetId : undefined;

  const result: Person = {
    id,
    name,
    gender: norm.gender,
    weight,
    alive,
    eliminated,
    ...(avatar ? { avatar } : {}),
    ...(avatarUrl ? { avatarUrl } : {}),
    ...(customAvatar ? { customAvatar } : {}),
    ...(presetId ? { presetId } : {}),
    ...(norm.isUnknown ? { genderWarning: true } : {}),
  };

  return result;
}

function isInlineDataImage(val: unknown): val is string {
  return typeof val === 'string' && val.trim().toLowerCase().startsWith('data:image/');
}

function stripInlineImagesForStorage(person: Person): Person {
  const cleaned: Person = { ...person };
  if (isInlineDataImage(cleaned.avatar)) {
    delete cleaned.avatar;
  }
  if (isInlineDataImage(cleaned.customAvatar)) {
    delete cleaned.customAvatar;
  }
  if (isInlineDataImage(cleaned.avatarUrl)) {
    delete cleaned.avatarUrl;
  }
  return cleaned;
}

export interface RosterBootState {
  lists: NamedList[];
  activeListId: string;
  currentPeople: Person[];
}

/**
 * Lưu trạng thái toàn bộ danh sách, danh sách đang active, và danh sách người chơi hiện tại.
 * Đồng bộ ngay lập tức vào:
 * 1. KEY_SAVED_LISTS ('ai_bi_hut_saved_lists_cache_v2')
 * 2. STORAGE_KEY_LISTS ('ai_bi_hut_lists_v2')
 * 3. KEY_ACTIVE_LIST_ID & STORAGE_KEY_ACTIVE_LIST_ID ('ai_bi_hut_active_list_id_v2')
 * 4. KEY_ACTIVE_PEOPLE_SNAPSHOT ('ai_bi_hut_active_people_snapshot_v2')
 * (Không nhân bản sang STORAGE_KEY_CONFIG hay trường legacy `members`, và loại bỏ base64 inline khỏi localStorage.)
 */
export function saveRosterState(
  savedLists: NamedList[],
  activeListId: string,
  currentPeople: Person[]
): RosterBootState {
  const clonedPeople = currentPeople.map((p, idx) => normalizePersonForStorage(p, idx));

  let foundActive = false;
  const normalizedLists: NamedList[] = (savedLists || []).map((list, lIdx) => {
    const listId = list.id || `list-${lIdx + 1}`;
    const isActive = listId === activeListId;
    if (isActive) foundActive = true;

    const rawListPersons =
      Array.isArray(list.persons) && list.persons.length > 0
        ? list.persons
        : Array.isArray(list.members) && list.members.length > 0
          ? list.members
          : Array.isArray(list.persons)
            ? list.persons
            : [];

    const listPersons = isActive
      ? clonedPeople
      : rawListPersons.map((p, pIdx) => normalizePersonForStorage(p, pIdx));

    return {
      id: listId,
      name: list.name || `Danh sách ${lIdx + 1}`,
      persons: listPersons,
      createdAt: typeof list.createdAt === 'number' ? list.createdAt : Date.now(),
      updatedAt: isActive ? Date.now() : (typeof list.updatedAt === 'number' ? list.updatedAt : Date.now()),
    };
  });

  // Nếu chưa tìm thấy activeList trong danh sách đã lưu, thêm mới hoặc dùng list đầu
  let finalActiveId = activeListId;
  if (!foundActive) {
    if (normalizedLists.length > 0) {
      finalActiveId = normalizedLists[0]!.id;
      normalizedLists[0]!.persons = clonedPeople;
    } else {
      const newList: NamedList = {
        id: activeListId || 'list-default',
        name: 'Danh sách mới',
        persons: clonedPeople,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      normalizedLists.push(newList);
      finalActiveId = newList.id;
    }
  }

  if (typeof localStorage !== 'undefined') {
    try {
      const storageLists: NamedList[] = normalizedLists.map((l) => ({
        id: l.id,
        name: l.name,
        persons: l.persons.map(stripInlineImagesForStorage),
        createdAt: l.createdAt,
        updatedAt: l.updatedAt,
      }));
      const storagePeople = clonedPeople.map(stripInlineImagesForStorage);

      // 1. Lưu dạng Dictionary vào KEY_SAVED_LISTS để tương thích getSavedLists()[activeId]
      const dict: Record<string, { id: string; name: string; updatedAt: number; persons: Person[] }> = {};
      for (const l of storageLists) {
        dict[l.id] = {
          id: l.id,
          name: l.name,
          updatedAt: l.updatedAt || Date.now(),
          persons: l.persons,
        };
      }
      localStorage.setItem(KEY_SAVED_LISTS, JSON.stringify(dict));

      // 2. Lưu dạng mảng vào STORAGE_KEY_LISTS
      localStorage.setItem(STORAGE_KEY_LISTS, JSON.stringify(storageLists));

      // 3. Lưu activeListId
      localStorage.setItem(KEY_ACTIVE_LIST_ID, finalActiveId);
      localStorage.setItem(STORAGE_KEY_ACTIVE_LIST_ID, finalActiveId);

      // 4. Lưu snapshot người chơi đang chơi kèm activeListId để tránh ghi đè chéo danh sách
      localStorage.setItem(
        KEY_ACTIVE_PEOPLE_SNAPSHOT,
        JSON.stringify({ activeListId: finalActiveId, persons: storagePeople })
      );
    } catch (err) {
      console.warn('[RosterStorage] Lỗi khi lưu vào localStorage:', err);
    }
  }

  return {
    lists: normalizedLists,
    activeListId: finalActiveId,
    currentPeople: clonedPeople,
  };
}

/**
 * Đọc dữ liệu Danh sách người chơi khi khởi động / Reload F5.
 * TUYỆT ĐỐI KHÔNG reset danh sách về mặc định nếu localStorage đã có dữ liệu.
 */
export function loadRosterStateOnBoot(): RosterBootState {
  const createDefaultList = (): NamedList => {
    const persons = DEFAULT_ROSTER_PERSONS.map((p, idx) => normalizePersonForStorage(p, idx));
    return {
      id: 'list-default',
      name: 'Nhóm Bạn Thân (30 người)',
      persons,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
  };

  if (typeof localStorage === 'undefined') {
    const def = createDefaultList();
    return {
      lists: [def],
      activeListId: def.id,
      currentPeople: def.persons,
    };
  }

  let rawData: unknown = null;

  // 1. Kiểm tra KEY_SAVED_LISTS
  try {
    const rawSaved = localStorage.getItem(KEY_SAVED_LISTS);
    if (rawSaved) {
      rawData = JSON.parse(rawSaved);
    }
  } catch (err) {
    console.warn('[RosterStorage] Lỗi đọc KEY_SAVED_LISTS:', err);
  }

  // 2. Fallback kiểm tra STORAGE_KEY_LISTS
  if (!rawData) {
    try {
      const rawLists = localStorage.getItem(STORAGE_KEY_LISTS);
      if (rawLists) {
        rawData = JSON.parse(rawLists);
      }
    } catch (err) {
      console.warn('[RosterStorage] Lỗi đọc STORAGE_KEY_LISTS:', err);
    }
  }

  // 3. Fallback kiểm tra config.savedLists (tương thích ngược dữ liệu cũ)
  if (!rawData) {
    try {
      const rawCfg = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (rawCfg) {
        const parsedCfg = JSON.parse(rawCfg);
        if (parsedCfg?.savedLists) {
          rawData = parsedCfg.savedLists;
        }
      }
    } catch (err) {
      console.warn('[RosterStorage] Lỗi đọc legacy config.savedLists:', err);
    }
  }

  // Phân tích rawData (có thể là mảng Array hoặc object Dictionary)
  let candidateLists: unknown[] = [];
  if (Array.isArray(rawData)) {
    candidateLists = rawData;
  } else if (rawData && typeof rawData === 'object') {
    candidateLists = Object.values(rawData as Record<string, unknown>);
  }

  // Nếu có dữ liệu hợp lệ trong localStorage, parse và giữ 100% dữ liệu của người dùng
  if (candidateLists.length > 0) {
    let hasMigrated = false;
    const loadedLists: NamedList[] = candidateLists.map((itemRaw: unknown, idx: number) => {
      const item = itemRaw && typeof itemRaw === 'object' ? (itemRaw as Record<string, unknown>) : {};
      const validId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : `list-${idx + 1}`;
      const validName = typeof item.name === 'string' && item.name.trim() ? item.name.trim() : `Danh sách ${idx + 1}`;

      const rawMembers =
        Array.isArray(item.persons) && item.persons.length > 0
          ? item.persons
          : Array.isArray(item.members) && item.members.length > 0
            ? item.members
            : Array.isArray(item.persons)
              ? item.persons
              : [];

      const persons = rawMembers.map((p: unknown, pIdx: number) => normalizePersonForStorage(p, pIdx));

      if (JSON.stringify(rawMembers) !== JSON.stringify(persons)) {
        hasMigrated = true;
      }

      return {
        id: validId,
        name: validName,
        persons,
        createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : Date.now(),
      };
    });

    // Lấy activeListId từ localStorage
    let activeId =
      localStorage.getItem(KEY_ACTIVE_LIST_ID) ||
      localStorage.getItem(STORAGE_KEY_ACTIVE_LIST_ID);

    if (!activeId) {
      try {
        const rawCfg = localStorage.getItem(STORAGE_KEY_CONFIG);
        if (rawCfg) {
          const cfg = JSON.parse(rawCfg);
          if (cfg?.activeListId) activeId = cfg.activeListId;
        }
      } catch (err) {
        console.warn('[RosterStorage] Lỗi đọc legacy activeListId:', err);
      }
    }

    if (!activeId || !loadedLists.some((l) => l.id === activeId)) {
      activeId = loadedLists[0]!.id;
    }

    const activeList = loadedLists.find((l) => l.id === activeId) || loadedLists[0]!;

    // Kiểm tra snapshot nếu có (hỗ trợ cả định dạng mới { activeListId, persons } và mảng legacy)
    let currentPeople = activeList.persons;
    try {
      const snapshotRaw = localStorage.getItem(KEY_ACTIVE_PEOPLE_SNAPSHOT);
      if (snapshotRaw) {
        const parsedSnapshot = JSON.parse(snapshotRaw) as unknown;
        if (
          parsedSnapshot &&
          typeof parsedSnapshot === 'object' &&
          !Array.isArray(parsedSnapshot) &&
          (parsedSnapshot as { activeListId?: unknown }).activeListId === activeId &&
          Array.isArray((parsedSnapshot as { persons?: unknown }).persons)
        ) {
          const snapPersons = (parsedSnapshot as { persons: unknown[] }).persons;
          if (snapPersons.length > 0) {
            currentPeople = snapPersons.map((p, idx) => normalizePersonForStorage(p, idx));
            activeList.persons = currentPeople;
          }
        } else if (Array.isArray(parsedSnapshot) && parsedSnapshot.length > 0) {
          // Tương thích ngược mảng legacy: chỉ áp dụng khi cùng độ dài VÀ có giao nhau ID với activeList
          const activeIds = new Set(activeList.persons.map((p) => p.id));
          const hasIdIntersection = parsedSnapshot.some(
            (p) => p && typeof p === 'object' && typeof (p as { id?: unknown }).id === 'string' && activeIds.has((p as { id: string }).id)
          );
          if (parsedSnapshot.length === activeList.persons.length && hasIdIntersection) {
            currentPeople = parsedSnapshot.map((p, idx) => normalizePersonForStorage(p, idx));
            activeList.persons = currentPeople;
          }
        }
      }
    } catch (err) {
      console.warn('[RosterStorage] Lỗi đọc KEY_ACTIVE_PEOPLE_SNAPSHOT:', err);
    }

    // Tự động ghi lại bản đã chuẩn hóa nếu có migration dữ liệu cũ
    if (hasMigrated) {
      saveRosterState(loadedLists, activeId, currentPeople);
    }

    return {
      lists: loadedLists,
      activeListId: activeId,
      currentPeople,
    };
  }

  // Trường hợp chưa từng có dữ liệu trong localStorage -> Khởi tạo default
  const defaultList = createDefaultList();
  return {
    lists: [defaultList],
    activeListId: defaultList.id,
    currentPeople: defaultList.persons,
  };
}

export class RosterStorage {
  public static save(
    savedLists: NamedList[],
    activeListId: string,
    currentPeople: Person[]
  ): RosterBootState {
    return saveRosterState(savedLists, activeListId, currentPeople);
  }

  public static load(): RosterBootState {
    return loadRosterStateOnBoot();
  }

  public static getActiveListId(): string {
    return (
      (typeof localStorage !== 'undefined'
        ? localStorage.getItem(KEY_ACTIVE_LIST_ID) ||
          localStorage.getItem(STORAGE_KEY_ACTIVE_LIST_ID)
        : null) || 'list-default'
    );
  }

  public static getActivePeopleSnapshot(): Person[] | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(KEY_ACTIVE_PEOPLE_SNAPSHOT);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.map((p, idx) => normalizePersonForStorage(p, idx));
        }
        if (
          parsed &&
          typeof parsed === 'object' &&
          Array.isArray((parsed as { persons?: unknown }).persons)
        ) {
          return (parsed as { persons: unknown[] }).persons.map((p, idx) =>
            normalizePersonForStorage(p, idx)
          );
        }
      }
    } catch (err) {
      console.warn('[RosterStorage] Lỗi đọc getActivePeopleSnapshot:', err);
    }
    return null;
  }
}
