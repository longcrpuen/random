import type { Person, Config, PickResult, Gender, NamedList } from './types';
import { sanitizeConfig, DEFAULT_CONFIG } from './config';
import { globalEventBus } from './event-bus';
import { DEFAULT_QUIPS, setCaptionsProvider, setQuipsListProvider } from './quips';
import { deleteAvatar, getAvatar } from './db';

const STORAGE_KEY_LISTS = 'ai_bi_hut_lists_v2';
const STORAGE_KEY_ACTIVE_LIST_ID = 'ai_bi_hut_active_list_id_v2';
const STORAGE_KEY_CONFIG = 'ai_bi_hut_config_v1';
const STORAGE_KEY_HISTORY = 'ai_bi_hut_history_v1';
const STORAGE_KEY_QUIPS = 'ai_bi_hut_quips_v1';

/**
 * Chuẩn hóa giá trị giới tính đầu vào không phân biệt hoa thường, dấu, khoảng trắng.
 * Các biến thể:
 * - Nam: 'nam', 'm', 'male', 'boy', 'trai', 'đàn ông', 'dan ong' -> 'nam'
 * - Nữ: 'nu', 'nữ', 'f', 'female', 'girl', 'gai', 'phụ nữ', 'phu nu' -> 'nu'
 * - Khác: 'khac', 'khác', 'k', 'other', 'non-binary', 'nb' -> 'khac'
 * - Giá trị lạ: chuyển thành 'khac' (KHÔNG âm thầm biến thành 'nam') và đánh dấu isUnknown: true để UI cảnh báo.
 */
export function normalizeGender(raw: unknown): { gender: Gender; isUnknown: boolean } {
  if (typeof raw !== 'string') {
    return { gender: 'khac', isUnknown: raw !== undefined && raw !== null };
  }
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { gender: 'khac', isUnknown: false };
  }

  // Loại bỏ dấu tiếng Việt và chuẩn hóa chữ đ/Đ để so sánh thống nhất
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

  // Giá trị lạ -> 'khac' và đánh dấu cảnh báo
  return { gender: 'khac', isUnknown: true };
}

/**
 * Chuẩn hóa hệ số bốc thăm (weight >= 0, trong khoảng 0-10, bước 0.5, mặc định 1)
 */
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

export const DEFAULT_PERSONS: Person[] = [
  { id: 'p-1', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: true },
  { id: 'p-2', name: 'Khánh Linh', gender: 'nu', weight: 1, alive: true },
  { id: 'p-3', name: 'Thu Trang', gender: 'nu', weight: 1, alive: true },
  { id: 'p-4', name: 'Phương Thảo', gender: 'nu', weight: 1, alive: true },
  { id: 'p-5', name: 'Bảo Vy', gender: 'nu', weight: 1, alive: true },
  { id: 'p-6', name: 'Thanh Hà', gender: 'nu', weight: 1, alive: true },
  { id: 'p-7', name: 'Kim Ngân', gender: 'nu', weight: 1, alive: true },
  { id: 'p-8', name: 'Bích Trâm', gender: 'nu', weight: 1, alive: true },
  { id: 'p-9', name: 'Thùy Dương', gender: 'nu', weight: 1, alive: true },
  { id: 'p-10', name: 'Diệu Anh', gender: 'nu', weight: 1, alive: true },
  { id: 'p-11', name: 'Thảo Nguyên', gender: 'nu', weight: 1, alive: true },
  { id: 'p-12', name: 'Mỹ Uyên', gender: 'nu', weight: 1, alive: true },
  { id: 'p-13', name: 'Bảo Ngọc', gender: 'nu', weight: 1, alive: true },
  { id: 'p-14', name: 'Cẩm Ly', gender: 'nu', weight: 1, alive: true },
  { id: 'p-15', name: 'Hải Yến', gender: 'nu', weight: 1, alive: true },
  { id: 'p-16', name: 'Hoàng Nam', gender: 'nam', weight: 1, alive: true },
  { id: 'p-17', name: 'Anh Tuấn', gender: 'nam', weight: 1, alive: true },
  { id: 'p-18', name: 'Đức Phong', gender: 'nam', weight: 1, alive: true },
  { id: 'p-19', name: 'Minh Khang', gender: 'nam', weight: 1, alive: true },
  { id: 'p-20', name: 'Gia Bảo', gender: 'nam', weight: 1, alive: true },
  { id: 'p-21', name: 'Hữu Thắng', gender: 'nam', weight: 1, alive: true },
  { id: 'p-22', name: 'Quang Huy', gender: 'nam', weight: 1, alive: true },
  { id: 'p-23', name: 'Tiến Đạt', gender: 'nam', weight: 1, alive: true },
  { id: 'p-24', name: 'Quốc Anh', gender: 'nam', weight: 1, alive: true },
  { id: 'p-25', name: 'Trọng Nghĩa', gender: 'nam', weight: 1, alive: true },
  { id: 'p-26', name: 'Văn Long', gender: 'nam', weight: 1, alive: true },
  { id: 'p-27', name: 'Đăng Khoa', gender: 'nam', weight: 1, alive: true },
  { id: 'p-28', name: 'Nhật Minh', gender: 'nam', weight: 1, alive: true },
  { id: 'p-29', name: 'Tuệ Lâm', gender: 'khac', weight: 1, alive: true },
  { id: 'p-30', name: 'Minh An', gender: 'khac', weight: 1, alive: true },
];

export interface AppState {
  lists: NamedList[];
  activeListId: string;
  persons: Person[]; // Danh sách persons của active list hiện tại
  config: Config;
  history: PickResult[];
  quips: string[];
  currentRound: number;
  isRunning: boolean;
}

export type StateListener = (state: AppState) => void;

export class AppStore {
  private state: AppState;
  private listeners: Set<StateListener> = new Set();

  constructor() {
    const lists = this.loadLists();
    let activeListId = this.loadActiveListId();

    if (!lists.some((l) => l.id === activeListId)) {
      activeListId = lists[0]?.id || 'default-list';
    }

    const activeList = lists.find((l) => l.id === activeListId) || lists[0]!;

    this.state = {
      lists,
      activeListId,
      persons: activeList.persons,
      config: this.loadConfig(),
      history: this.loadHistory(),
      quips: this.loadQuips(),
      currentRound: 1,
      isRunning: false,
    };

    // Đăng ký providers cho quips API để tránh phụ thuộc vòng
    setCaptionsProvider(() => this.state.config.showFunnyCaptions);
    setQuipsListProvider(() => this.state.quips);
  }

  public getState(): Readonly<AppState> {
    return this.state;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(): void {
    this.saveLists();
    this.saveConfig();
    this.saveHistory();
    this.saveQuips();

    for (const listener of this.listeners) {
      listener(this.state);
    }
    globalEventBus.emit('store:updated', undefined);
  }

  // --- PERSISTENCE & MIGRATION ---

  public migratePersonsList(rawPersons: unknown[]): Person[] {
    return rawPersons.map((item: unknown, pIdx: number) => {
      const p = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
      const id = typeof p.id === 'string' && p.id ? p.id : `p-migrated-${pIdx + 1}`;
      const name = typeof p.name === 'string' && p.name ? p.name.trim() : `Thành viên ${pIdx + 1}`;
      const norm = normalizeGender(p.gender);
      const weight = sanitizeWeight(p.weight);
      const alive = typeof p.alive === 'boolean' ? p.alive : true;
      const avatar = typeof p.avatar === 'string' && p.avatar ? p.avatar : undefined;

      const person: Person = {
        id,
        name,
        gender: norm.gender,
        weight,
        alive,
        ...(avatar ? { avatar } : {}),
        ...(norm.isUnknown ? { genderWarning: true } : {}),
      };
      return person;
    });
  }

  private loadLists(): NamedList[] {
    const defaultList: NamedList = {
      id: 'list-default',
      name: 'Nhóm Bạn Thân (30 người)',
      persons: [...DEFAULT_PERSONS],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    if (typeof localStorage === 'undefined') {
      return [defaultList];
    }

    try {
      // 1. Kiểm tra khóa dữ liệu cũ phiên bản 1 (ai_bi_hut_persons_v1) để tự động migrate
      const raw = localStorage.getItem(STORAGE_KEY_LISTS);
      if (!raw) {
        const oldPersonsRaw = localStorage.getItem('ai_bi_hut_persons_v1');
        if (oldPersonsRaw) {
          try {
            const oldPersons = JSON.parse(oldPersonsRaw);
            if (Array.isArray(oldPersons) && oldPersons.length > 0) {
              const migratedList: NamedList = {
                id: 'list-migrated-v1',
                name: 'Danh sách đã chuyển đổi',
                persons: this.migratePersonsList(oldPersons),
                createdAt: Date.now(),
                updatedAt: Date.now(),
              };
              localStorage.setItem(STORAGE_KEY_LISTS, JSON.stringify([migratedList]));
              localStorage.setItem(STORAGE_KEY_ACTIVE_LIST_ID, migratedList.id);
              return [migratedList];
            }
          } catch {
            // bỏ qua lỗi parsing data cũ
          }
        }
      }

      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          let hasMigrated = false;
          const sanitizedLists: NamedList[] = parsed.map((list: Partial<NamedList>, lIdx: number) => {
            const validId = typeof list.id === 'string' && list.id ? list.id : `list-${lIdx + 1}`;
            const validName = typeof list.name === 'string' && list.name ? list.name : `Danh sách ${lIdx + 1}`;
            const rawPersons = Array.isArray(list.persons) ? list.persons : [];
            const migratedPersons = this.migratePersonsList(rawPersons);

            if (JSON.stringify(rawPersons) !== JSON.stringify(migratedPersons)) {
              hasMigrated = true;
            }

            return {
              id: validId,
              name: validName,
              persons: migratedPersons,
              createdAt: typeof list.createdAt === 'number' ? list.createdAt : Date.now(),
              updatedAt: typeof list.updatedAt === 'number' ? list.updatedAt : Date.now(),
            };
          });

          // Tự động ghi lại bản đã chuẩn hóa vào localStorage
          if (hasMigrated) {
            localStorage.setItem(STORAGE_KEY_LISTS, JSON.stringify(sanitizedLists));
          }

          return sanitizedLists;
        }
      }
    } catch {
      // Bỏ qua lỗi parsing
    }

    return [defaultList];
  }

  private saveLists(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_LISTS, JSON.stringify(this.state.lists));
      localStorage.setItem(STORAGE_KEY_ACTIVE_LIST_ID, this.state.activeListId);
    } catch (e) {
      console.warn('Lỗi lưu danh sách vào localStorage:', e);
    }
  }

  private loadActiveListId(): string {
    if (typeof localStorage === 'undefined') return 'list-default';
    try {
      return localStorage.getItem(STORAGE_KEY_ACTIVE_LIST_ID) || 'list-default';
    } catch {
      return 'list-default';
    }
  }

  private loadConfig(): Config {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_CONFIG };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
      if (raw) {
        return sanitizeConfig(JSON.parse(raw));
      }
    } catch {
      // Fallback
    }
    return { ...DEFAULT_CONFIG };
  }

  private saveConfig(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(this.state.config));
    } catch (e) {
      console.warn('Lỗi lưu cấu hình vào localStorage:', e);
    }
  }

  private loadHistory(): PickResult[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback
    }
    return [];
  }

  private saveHistory(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(this.state.history.slice(-50)));
    } catch (e) {
      console.warn('Lỗi lưu lịch sử vào localStorage:', e);
    }
  }

  private loadQuips(): string[] {
    if (typeof localStorage === 'undefined') return [...DEFAULT_QUIPS];
    try {
      const raw = localStorage.getItem(STORAGE_KEY_QUIPS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return [...DEFAULT_QUIPS];
  }

  private saveQuips(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_QUIPS, JSON.stringify(this.state.quips));
    } catch (e) {
      console.warn('Lỗi lưu quips vào localStorage:', e);
    }
  }

  // --- QUẢN LÝ DANH SÁCH (LIST MANAGEMENT) ---

  public getActiveList(): NamedList {
    return this.state.lists.find((l) => l.id === this.state.activeListId) || this.state.lists[0]!;
  }

  public setActiveList(listId: string): void {
    const list = this.state.lists.find((l) => l.id === listId);
    if (!list) return;

    this.state = {
      ...this.state,
      activeListId: listId,
      persons: list.persons,
    };
    globalEventBus.emit('lists:updated', { lists: this.state.lists, activeListId: listId });
    this.notify();
  }

  public createList(name: string, persons: Person[] = []): NamedList {
    const newList: NamedList = {
      id: `list-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: name.trim() || 'Danh sách mới',
      persons: persons.length > 0 ? persons : [{ id: `p-${Date.now()}`, name: 'Bạn mới', gender: 'nu', weight: 1, alive: true }],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    const updatedLists = [...this.state.lists, newList];
    this.state = {
      ...this.state,
      lists: updatedLists,
      activeListId: newList.id,
      persons: newList.persons,
    };
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: newList.id });
    this.notify();
    return newList;
  }

  public renameList(listId: string, newName: string): void {
    const updatedLists = this.state.lists.map((l) => {
      if (l.id === listId) {
        return { ...l, name: newName.trim() || l.name, updatedAt: Date.now() };
      }
      return l;
    });
    this.state = { ...this.state, lists: updatedLists };
    this.notify();
  }

  public deleteList(listId: string): boolean {
    if (this.state.lists.length <= 1) {
      return false; // Không cho xóa nếu chỉ còn 1 danh sách duy nhất
    }

    const updatedLists = this.state.lists.filter((l) => l.id !== listId);
    let nextActiveId = this.state.activeListId;
    if (nextActiveId === listId) {
      nextActiveId = updatedLists[0]!.id;
    }

    const activeList = updatedLists.find((l) => l.id === nextActiveId)!;
    this.state = {
      ...this.state,
      lists: updatedLists,
      activeListId: nextActiveId,
      persons: activeList.persons,
    };
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: nextActiveId });
    this.notify();
    return true;
  }

  // --- QUẢN LÝ THÀNH VIÊN TRONG DANH SÁCH HIỆN TẠI ---

  public updatePerson(personId: string, patch: Partial<Person>): void {
    const updatedPersons = this.state.persons.map((p) => {
      if (p.id === personId) {
        const next: Person = { ...p, ...patch };
        if (patch.weight !== undefined) {
          next.weight = sanitizeWeight(patch.weight);
        }
        if (patch.gender !== undefined) {
          const norm = normalizeGender(patch.gender);
          next.gender = norm.gender;
          if (norm.isUnknown) {
            next.genderWarning = true;
          } else {
            delete next.genderWarning;
          }
        }
        return next;
      }
      return p;
    });

    this.updateActivePersons(updatedPersons);
  }

  public deletePerson(personId: string): void {
    deleteAvatar(personId).catch(() => {});
    const updatedPersons = this.state.persons.filter((p) => p.id !== personId);
    this.updateActivePersons(updatedPersons);
  }

  public addPerson(data: Omit<Person, 'id'>): Person {
    const norm = normalizeGender(data.gender);
    const newPerson: Person = {
      ...data,
      id: `person-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      gender: norm.gender,
      weight: sanitizeWeight(data.weight),
      alive: typeof data.alive === 'boolean' ? data.alive : true,
      ...(norm.isUnknown ? { genderWarning: true } : {}),
    };

    const updatedPersons = [...this.state.persons, newPerson];
    this.updateActivePersons(updatedPersons);
    return newPerson;
  }

  public setPersonAvatar(personId: string, avatarUrl?: string): void {
    this.updatePerson(personId, { avatar: avatarUrl });
    globalEventBus.emit('avatar:changed', { personId, avatarUrl });
  }

  private updateActivePersons(newPersons: Person[]): void {
    const updatedLists = this.state.lists.map((l) => {
      if (l.id === this.state.activeListId) {
        return { ...l, persons: newPersons, updatedAt: Date.now() };
      }
      return l;
    });

    this.state = {
      ...this.state,
      lists: updatedLists,
      persons: newPersons,
    };
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: this.state.activeListId });
    this.notify();
  }

  /**
   * Nạp ảnh đại diện từ IndexedDB khi khởi động nếu trong bộ nhớ chưa có
   */
  public async initAvatarsFromDB(): Promise<void> {
    let hasChanges = false;
    const updatedPersons = await Promise.all(
      this.state.persons.map(async (p) => {
        if (!p.avatar) {
          const dbAvatar = await getAvatar(p.id);
          if (dbAvatar) {
            hasChanges = true;
            return { ...p, avatar: dbAvatar };
          }
        }
        return p;
      })
    );

    if (hasChanges) {
      this.updateActivePersons(updatedPersons);
    }
  }

  // --- ACTIONS VÒNG BỐC & HOÀN TÁC (UNDO / REROLL) ---

  public updateConfig(patch: Partial<Config>): void {
    this.state = {
      ...this.state,
      config: sanitizeConfig({ ...this.state.config, ...patch }),
    };
    globalEventBus.emit('config:updated', { config: this.state.config });
    this.notify();
  }

  public updateQuips(newQuips: string[]): void {
    this.state = {
      ...this.state,
      quips: newQuips.filter((q) => q.trim().length > 0),
    };
    this.notify();
  }

  public setRunning(running: boolean): void {
    this.state = {
      ...this.state,
      isRunning: running,
    };
    this.notify();
  }

  public advanceRound(): number {
    const nextRound = this.state.currentRound + 1;
    this.state = {
      ...this.state,
      currentRound: nextRound,
    };
    this.notify();
    return nextRound;
  }

  public eliminatePersons(chosenIds: string[]): void {
    const idSet = new Set(chosenIds);
    const updated = this.state.persons.map((p) => {
      if (idSet.has(p.id)) {
        globalEventBus.emit('person:eliminated', { person: p });
        return { ...p, alive: false };
      }
      return p;
    });

    this.updateActivePersons(updated);
  }

  public reviveAll(): void {
    const updated = this.state.persons.map((p) => ({ ...p, alive: true }));
    this.updateActivePersons(updated);
    globalEventBus.emit('pool:reset', undefined);
  }

  public addHistory(result: PickResult): void {
    this.state = {
      ...this.state,
      history: [...this.state.history, result],
    };
    this.notify();
  }

  /**
   * Hoàn tác lượt bốc gần nhất: Khôi phục lại trạng thái alive cho những người bị loại,
   * xóa kết quả khỏi lịch sử và lùi lại số vòng.
   */
  public undoLastRound(): boolean {
    if (this.state.history.length === 0) return false;

    const lastResult = this.state.history[this.state.history.length - 1]!;
    const chosenIds = new Set(lastResult.chosen.map((p) => p.id));

    const updatedPersons = this.state.persons.map((p) => {
      if (chosenIds.has(p.id)) {
        return { ...p, alive: true };
      }
      return p;
    });

    const newHistory = this.state.history.slice(0, -1);
    const prevRound = Math.max(1, this.state.currentRound - 1);

    this.state = {
      ...this.state,
      history: newHistory,
      currentRound: prevRound,
    };
    this.updateActivePersons(updatedPersons);
    globalEventBus.emit('pool:reset', undefined);
    return true;
  }

  /**
   * Nhập nhanh danh sách từ văn bản dán nhiều dòng.
   * Định dạng mỗi dòng: "Tên, nam/nữ/khác, hệ số (tùy chọn)"
   */
  public parseTextToPersons(text: string): Person[] {
    const lines = text.split('\n');
    const result: Person[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]?.trim();
      if (!line) continue;

      const parts = line.split(/[,;\t]/).map((s) => s.trim());
      const name = parts[0];
      if (!name) continue;

      let gender: Gender = 'khac';
      let genderWarning = false;
      if (parts[1]) {
        const norm = normalizeGender(parts[1]);
        gender = norm.gender;
        genderWarning = norm.isUnknown;
      }

      let weight = 1;
      if (parts[2]) {
        const parsedW = parseFloat(parts[2]);
        if (Number.isFinite(parsedW)) {
          weight = sanitizeWeight(parsedW);
        }
      }

      result.push({
        id: `person-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
        name,
        gender,
        weight,
        alive: true,
        ...(genderWarning ? { genderWarning: true } : {}),
      });
    }
    return result;
  }

  public importPersons(text: string, replaceExisting: boolean = true): Person[] {
    const parsed = this.parseTextToPersons(text);
    if (parsed.length === 0) return [];

    const newPersons = replaceExisting ? parsed : [...this.state.persons, ...parsed];
    this.updateActivePersons(newPersons);
    return parsed;
  }

  public importFromText(text: string): Person[] {
    return this.parseTextToPersons(text);
  }
}

export const store = new AppStore();
