import type { Person, Config, PickResult, Gender, NamedList } from './types';
import { sanitizeConfig, DEFAULT_CONFIG } from './config';
import { globalEventBus } from './event-bus';
import { DEFAULT_QUIPS, setCaptionsProvider, setQuipsListProvider } from './quips';
import {
  type CowPilotDialogueConfig,
  DEFAULT_COW_DIALOGUE,
  setCowDialogueProvider,
  setIsToktModeProvider,
} from '../custom/cow-dialogue';
import { deleteAvatar, getAvatar, saveAvatar } from './db';
import {
  saveRosterState,
  loadRosterStateOnBoot,
  normalizePersonForStorage,
  RosterStorage,
  KEY_SAVED_LISTS,
  KEY_ACTIVE_LIST_ID,
  STORAGE_KEY_CONFIG,
} from './roster-storage';

export const SAVED_LISTS_STORAGE_KEY = KEY_SAVED_LISTS;
export const ACTIVE_LIST_ID_STORAGE_KEY = KEY_ACTIVE_LIST_ID;

export interface SavedPlayerListGroup {
  id: string;
  name: string;
  updatedAt: number;
  persons: Person[];
}
const STORAGE_KEY_HISTORY = 'ai_bi_hut_history_v1';
const STORAGE_KEY_QUIPS = 'ai_bi_hut_quips_v1';
const STORAGE_KEY_COW_DIALOGUE = 'ai_bi_hut_cow_dialogue_v1';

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
  cowDialogue: CowPilotDialogueConfig;
  currentRound: number;
  isRunning: boolean;
}

export type StateListener = (state: AppState) => void;

export class AppStore {
  private state: AppState;
  private listeners: Set<StateListener> = new Set();

  constructor() {
    const bootRoster = loadRosterStateOnBoot();
    const lists = bootRoster.lists;
    let activeListId = bootRoster.activeListId;

    if (!lists.some((l) => l.id === activeListId)) {
      activeListId = lists[0]?.id || 'list-default';
    }

    const activeList = lists.find((l) => l.id === activeListId) || lists[0]!;

    this.state = {
      lists,
      activeListId,
      persons: bootRoster.currentPeople || activeList.persons,
      config: this.loadConfig(),
      history: this.loadHistory(),
      quips: this.loadQuips(),
      cowDialogue: this.loadCowDialogue(),
      currentRound: 1,
      isRunning: false,
    };

    // Đăng ký providers cho quips API để tránh phụ thuộc vòng
    setCaptionsProvider(() => this.state.config.showFunnyCaptions);
    setQuipsListProvider(() => this.state.quips);
    setCowDialogueProvider(() => this.state.cowDialogue);
    setIsToktModeProvider(() => Boolean(this.state.config.toktMode));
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

  private notify(options?: { skipSaveLists?: boolean }): void {
    if (!options?.skipSaveLists) {
      this.saveLists();
    }
    this.saveConfig();
    this.saveHistory();
    this.saveQuips();
    this.saveCowDialogue();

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

  public loadLists(): NamedList[] {
    return loadRosterStateOnBoot().lists;
  }

  /**
   * [4Z-08 & 5E-01 FIX]: Cơ chế Auto-Save Tức Thời & Hợp Nhất Key Lưu Trữ.
   */
  public syncSavedListsToStorage(
    lists: NamedList[] = this.state.lists,
    activeListId: string = this.state.activeListId
  ): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const currentPeople = this.state?.persons || (lists.find((l) => l.id === activeListId)?.persons || []);
      saveRosterState(lists, activeListId, currentPeople);
    } catch (e) {
      console.warn('[Store] Lỗi syncSavedListsToStorage:', e);
    }
  }

  private saveLists(): void {
    if (!this.state) return;
    this.syncSavedListsToStorage(this.state.lists, this.state.activeListId);
  }

  public getSavedLists(): Record<string, SavedPlayerListGroup> {
    try {
      if (typeof localStorage === 'undefined') return {};
      const raw = localStorage.getItem(SAVED_LISTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const dict: Record<string, SavedPlayerListGroup> = {};
          for (const item of parsed) {
            dict[item.id] = {
              id: item.id,
              name: item.name,
              updatedAt: item.updatedAt || Date.now(),
              persons: (item.persons || item.members || []).map((p: Person) => ({ ...p })),
            };
          }
          return dict;
        } else if (parsed && typeof parsed === 'object') {
          return parsed as Record<string, SavedPlayerListGroup>;
        }
      }
      const result: Record<string, SavedPlayerListGroup> = {};
      for (const l of this.state?.lists || []) {
        result[l.id] = {
          id: l.id,
          name: l.name,
          updatedAt: l.updatedAt || Date.now(),
          persons: l.persons.map((p) => ({ ...p })),
        };
      }
      return result;
    } catch {
      return {};
    }
  }

  public getActiveListId(): string {
    return this.state?.activeListId || RosterStorage.getActiveListId();
  }

  /**
   * [4Y-06 & 4Z-08 FIX]: Tự động đồng bộ danh sách người chơi hiện tại vào đúng nhóm đang mở trong localStorage.
   */
  public syncCurrentPersonsToActiveSavedList(customListName?: string): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const activeId = this.getActiveListId();
      const pList = (this.state?.persons || []).map((p) => ({ ...p, eliminated: !p.alive }));
      const updatedLists = (this.state?.lists || []).map((l) => {
        if (l.id === activeId) {
          return {
            ...l,
            name: customListName || l.name,
            persons: pList,
            updatedAt: Date.now(),
          };
        }
        return l;
      });
      this.syncSavedListsToStorage(updatedLists, activeId);
    } catch (err) {
      console.warn('[Store] Failed to cache saved list:', err);
    }
  }

  /**
   * [4Y-02 FIX]: Xóa hẳn (Hard Delete) một người chơi khỏi danh sách khi bấm nút Thùng Rác 🗑️!
   */
  public removePersonPermanently(personId: string): void {
    deleteAvatar(personId).catch(() => {
      // Bỏ qua lỗi xóa IndexedDB trong môi trường không hỗ trợ
    });
    const nextPersons = this.state.persons.filter((p) => p.id !== personId);
    const updatedLists = this.state.lists.map((l) => {
      if (l.id === this.state.activeListId) {
        return { ...l, persons: nextPersons, updatedAt: Date.now() };
      }
      return l;
    });
    this.state = {
      ...this.state,
      lists: updatedLists,
      persons: nextPersons,
    };
    this.saveLists();
    globalEventBus.emit('persons:updated', this.state.persons);
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: this.state.activeListId });
    this.notify({ skipSaveLists: true });
  }

  /**
   * [4Y-02 FIX]: Nút bật/tắt nhanh "✓ Tham gia" <-> "⏸ Tạm nghỉ" trong vòng bốc:
   */
  public togglePersonParticipation(personId: string): boolean {
    let nextAlive = true;
    const nextPersons = this.state.persons.map((p) => {
      if (p.id === personId) {
        nextAlive = !p.alive;
        return { ...p, alive: nextAlive, eliminated: !nextAlive };
      }
      return p;
    });
    const updatedLists = this.state.lists.map((l) => {
      if (l.id === this.state.activeListId) {
        return { ...l, persons: nextPersons, updatedAt: Date.now() };
      }
      return l;
    });
    this.state = {
      ...this.state,
      lists: updatedLists,
      persons: nextPersons,
    };
    this.saveLists();
    globalEventBus.emit('persons:updated', this.state.persons);
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: this.state.activeListId });
    this.notify({ skipSaveLists: true });
    return nextAlive;
  }

  public loadActiveListId(): string {
    return RosterStorage.getActiveListId();
  }

  private loadConfig(): Config {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_CONFIG };
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
      let cfg: Config = { ...DEFAULT_CONFIG };
      if (raw) {
        cfg = sanitizeConfig(JSON.parse(raw));
      }
      // AUDIT-07: migration âm lượng BGM 1 lần duy nhất lúc khởi tạo store (sanitizeConfig giữ thuần).
      if (!localStorage.getItem('bgmVol15Migrated_v4y')) {
        localStorage.setItem('bgmVol15Migrated_v4y', 'true');
        if (cfg.bgmVolume === 0.5 || cfg.bgmVolume === 0.35) cfg.bgmVolume = 0.15;
      }
      const seasonCache =
        localStorage.getItem('ai_bi_hut_season_theme_v2') ||
        localStorage.getItem('ai_bi_hut_season_theme');
      if (seasonCache && ['spring', 'summer', 'autumn', 'winter'].includes(seasonCache)) {
        cfg.seasonTheme = seasonCache as 'spring' | 'summer' | 'autumn' | 'winter';
      }
      return cfg;
    } catch {
      // Fallback
    }
    return { ...DEFAULT_CONFIG };
  }

  private saveConfig(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      const rawConfig = localStorage.getItem(STORAGE_KEY_CONFIG);
      let existingObj: Record<string, unknown> = {};
      if (rawConfig) {
        try {
          existingObj = JSON.parse(rawConfig) || {};
        } catch (err) {
          console.warn('[Store] Lỗi parse STORAGE_KEY_CONFIG hiện có:', err);
        }
      }
      const { savedLists: _legacySavedLists, people: _legacyPeople, ...cleanExisting } = existingObj;
      void _legacySavedLists;
      void _legacyPeople;
      const mergedConfig = {
        ...cleanExisting,
        ...this.state.config,
        activeListId: this.state.activeListId,
      };
      localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(mergedConfig));
      if (this.state.config?.seasonTheme) {
        localStorage.setItem('ai_bi_hut_season_theme_v2', this.state.config.seasonTheme);
      }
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
      const stripInline = (p: Person, idx: number): Person => {
        const clean = normalizePersonForStorage(p, idx);
        for (const key of ['avatar', 'customAvatar', 'avatarUrl'] as const) {
          const val = clean[key];
          if (typeof val === 'string' && val.trim().toLowerCase().startsWith('data:image/')) {
            delete clean[key];
          }
        }
        return clean;
      };
      const serializableHistory = this.state.history.slice(-50).map((entry) => ({
        ...entry,
        chosen: Array.isArray(entry.chosen)
          ? entry.chosen.map((p, idx) => stripInline(p, idx))
          : [],
      }));
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(serializableHistory));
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

  private loadCowDialogue(): CowPilotDialogueConfig {
    const fallback: CowPilotDialogueConfig = {
      lockTarget: [...DEFAULT_COW_DIALOGUE.lockTarget],
      pull: [...DEFAULT_COW_DIALOGUE.pull],
      catch: [...DEFAULT_COW_DIALOGUE.catch],
      farewell: [...DEFAULT_COW_DIALOGUE.farewell],
      extraQuips: [...(DEFAULT_COW_DIALOGUE.extraQuips || [])],
    };

    if (typeof localStorage === 'undefined') return fallback;
    try {
      const raw = localStorage.getItem(STORAGE_KEY_COW_DIALOGUE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            lockTarget: Array.isArray(parsed.lockTarget) && parsed.lockTarget.length > 0
              ? parsed.lockTarget.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
              : fallback.lockTarget,
            pull: Array.isArray(parsed.pull) && parsed.pull.length > 0
              ? parsed.pull.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
              : fallback.pull,
            catch: Array.isArray(parsed.catch) && parsed.catch.length > 0
              ? parsed.catch.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
              : fallback.catch,
            farewell: Array.isArray(parsed.farewell) && parsed.farewell.length > 0
              ? parsed.farewell.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
              : fallback.farewell,
            extraQuips: Array.isArray(parsed.extraQuips)
              ? parsed.extraQuips.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
              : fallback.extraQuips,
          };
        }
      }
    } catch {
      // Fallback on parse failure
    }
    return fallback;
  }

  private saveCowDialogue(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY_COW_DIALOGUE, JSON.stringify(this.state.cowDialogue));
    } catch (e) {
      console.warn('Lỗi lưu cow dialogue vào localStorage:', e);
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
    this.saveLists();
    globalEventBus.emit('lists:updated', { lists: this.state.lists, activeListId: listId });
    this.notify({ skipSaveLists: true });
  }

  public createList(name: string, persons: Person[] = []): NamedList {
    const initialPersons = persons.length > 0
      ? persons.map((p) => ({ ...p, eliminated: !p.alive }))
      : [{ id: `p-${Date.now()}`, name: 'Bạn mới', gender: 'nu' as const, weight: 1, alive: true, eliminated: false }];
    const newList: NamedList = {
      id: `list-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: name.trim() || 'Danh sách mới',
      persons: initialPersons,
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
    this.saveLists();
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: newList.id });
    this.notify({ skipSaveLists: true });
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
    this.saveLists();
    this.notify({ skipSaveLists: true });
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
    this.saveLists();
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: nextActiveId });
    this.notify({ skipSaveLists: true });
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
    this.removePersonPermanently(personId);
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

  public updateActivePersons(newPersons: Person[]): void {
    const normalized = newPersons.map((p) => ({
      ...p,
      alive: typeof p.alive === 'boolean' ? p.alive : true,
      eliminated: typeof p.alive === 'boolean' ? !p.alive : false,
    }));
    const updatedLists = this.state.lists.map((l) => {
      if (l.id === this.state.activeListId) {
        return { ...l, persons: normalized, updatedAt: Date.now() };
      }
      return l;
    });

    this.state = {
      ...this.state,
      lists: updatedLists,
      persons: normalized,
    };
    this.saveLists();
    globalEventBus.emit('lists:updated', { lists: updatedLists, activeListId: this.state.activeListId });
    globalEventBus.emit('persons:updated', this.state.persons);
    this.notify({ skipSaveLists: true });
  }

  public setPersons(newPersons: Person[]): void {
    this.updateActivePersons(newPersons);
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
    const mergedPatch = { ...patch };
    if (mergedPatch.pickCount !== undefined && mergedPatch.picksPerRound === undefined) {
      mergedPatch.picksPerRound = mergedPatch.pickCount;
    } else if (mergedPatch.picksPerRound !== undefined && mergedPatch.pickCount === undefined) {
      mergedPatch.pickCount = mergedPatch.picksPerRound;
    }

    // AUDIT-02: quy alias về khóa chuẩn 	ributeBanner trước khi merge vào prevCfg.
    const aliasPatch = mergedPatch as Record<string, unknown>;
    for (const k of ['tributeBanner', 'showTributeBanner', 'oct20BannerOn']) {
      if (typeof aliasPatch[k] === 'boolean') {
        aliasPatch.tributeBanner = aliasPatch[k];
        break;
      }
    }
    delete aliasPatch.showTributeBanner;
    delete aliasPatch.oct20BannerOn;

    const prevCfg = this.state.config;
    const nextCfg = sanitizeConfig({ ...prevCfg, ...mergedPatch });

    // 4S-05: Kiểm tra các trường thực sự thay đổi qua shallow diff:
    const changedKeys = (Object.keys(nextCfg) as Array<keyof Config>).filter(
      (k) => JSON.stringify(prevCfg[k]) !== JSON.stringify(nextCfg[k])
    );

    // Nếu không có bất kỳ giá trị nào thực sự thay đổi -> return ngay lập tức, không phát sự kiện thừa!
    if (changedKeys.length === 0) {
      return;
    }

    this.state = {
      ...this.state,
      config: nextCfg,
    };
    this.saveConfig();
    globalEventBus.emit('config:updated', { config: nextCfg, changedKeys });
    this.notify();
  }

  /**
   * 4L-05: Cập nhật số người bốc mỗi lượt, đồng bộ 2 chiều tuyệt đối giữa nút chọn ngoài và Settings
   */
  public setPickCount(count: number): void {
    const num = Math.max(1, Math.min(20, Math.round(count)));
    this.updateConfig({ picksPerRound: num, pickCount: num });
  }

  public setConfig(patch: Partial<Config>): void {
    this.updateConfig(patch);
  }

  public updateQuips(newQuips: string[]): void {
    this.state = {
      ...this.state,
      quips: newQuips.filter((q) => q.trim().length > 0),
    };
    this.notify();
  }

  public updateCowDialogue(newDialogue: Partial<CowPilotDialogueConfig>): void {
    const sanitizeList = (list?: string[]): string[] | undefined =>
      list ? list.map((s) => s.trim()).filter((s) => s.length > 0) : undefined;

    this.state = {
      ...this.state,
      cowDialogue: {
        lockTarget: sanitizeList(newDialogue.lockTarget) ?? this.state.cowDialogue.lockTarget,
        pull: sanitizeList(newDialogue.pull) ?? this.state.cowDialogue.pull,
        catch: sanitizeList(newDialogue.catch) ?? this.state.cowDialogue.catch,
        farewell: sanitizeList(newDialogue.farewell) ?? this.state.cowDialogue.farewell,
        extraQuips: sanitizeList(newDialogue.extraQuips) ?? this.state.cowDialogue.extraQuips,
      },
    };
    this.notify();
  }

  public resetCowDialogue(): void {
    this.state = {
      ...this.state,
      cowDialogue: {
        lockTarget: [...DEFAULT_COW_DIALOGUE.lockTarget],
        pull: [...DEFAULT_COW_DIALOGUE.pull],
        catch: [...DEFAULT_COW_DIALOGUE.catch],
        farewell: [...DEFAULT_COW_DIALOGUE.farewell],
        extraQuips: [...(DEFAULT_COW_DIALOGUE.extraQuips || [])],
      },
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

  public setIsRunning(running: boolean): void {
    this.setRunning(running);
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
    const eliminatedPersons: Person[] = [];
    const updated = this.state.persons.map((p) => {
      if (idSet.has(p.id)) {
        const next: Person = { ...p, alive: false, eliminated: true };
        eliminatedPersons.push(next);
        return next;
      }
      return p;
    });

    this.updateActivePersons(updated);
    for (const person of eliminatedPersons) {
      globalEventBus.emit('person:eliminated', { person });
    }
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

  // --- XUẤT / NHẬP DỮ LIỆU TOÀN DIỆN (JSON BACKUP / RESTORE) ---

  /**
   * Xuất toàn bộ danh sách, giới tính, avatar (base64/preset), cài đặt và hệ số ra chuỗi JSON.
   */
  public async exportToJSON(options?: { pretty?: boolean }): Promise<string> {
    const exportedLists: NamedList[] = await Promise.all(
      this.state.lists.map(async (list) => {
        const personsWithAvatars: Person[] = await Promise.all(
          list.persons.map(async (p) => {
            let avatar = p.avatar;
            // Nếu người chơi chưa có avatar trong object nhưng có trong IndexedDB, nạp lên
            if (!avatar) {
              const dbAvatar = await getAvatar(p.id);
              if (dbAvatar) avatar = dbAvatar;
            }
            return {
              id: p.id,
              name: p.name,
              gender: p.gender,
              weight: p.weight,
              alive: p.alive,
              eliminated: typeof p.eliminated === 'boolean' ? p.eliminated : !p.alive,
              ...(avatar ? { avatar } : {}),
              ...(p.avatarUrl ? { avatarUrl: p.avatarUrl } : {}),
              ...(p.customAvatar ? { customAvatar: p.customAvatar } : {}),
              ...(p.presetId ? { presetId: p.presetId } : {}),
              ...(p.genderWarning ? { genderWarning: true } : {}),
            };
          })
        );

        return {
          id: list.id,
          name: list.name,
          persons: personsWithAvatars,
          createdAt: list.createdAt,
          updatedAt: list.updatedAt,
        };
      })
    );

    const exportData: AppExportData = {
      version: 2,
      appName: 'Ai Bị Hút?',
      exportedAt: Date.now(),
      activeListId: this.state.activeListId,
      lists: exportedLists,
      config: this.state.config,
      quips: this.state.quips,
      cowDialogue: this.state.cowDialogue,
    };

    return JSON.stringify(exportData, null, options?.pretty !== false ? 2 : 0);
  }

  /**
   * Nhập dữ liệu từ chuỗi JSON: kiểm tra hợp lệ, sanitize an toàn, hỗ trợ ghi đè ('overwrite') hoặc hợp nhất ('merge').
   */
  public async importFromJSON(
    jsonString: string,
    options?: { mode?: 'overwrite' | 'merge' }
  ): Promise<ImportResult> {
    const mode = options?.mode || 'overwrite';
    const warnings: string[] = [];

    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return {
        success: false,
        message: 'Tệp JSON không hợp lệ hoặc bị hỏng cú pháp.',
        importedListsCount: 0,
        importedPersonsCount: 0,
        warnings: ['JSON_PARSE_ERROR: Không thể parse chuỗi JSON'],
      };
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        success: false,
        message: 'Dữ liệu JSON không đúng cấu trúc đối tượng.',
        importedListsCount: 0,
        importedPersonsCount: 0,
        warnings: ['INVALID_ROOT: Dữ liệu gốc không phải đối tượng hoặc mảng'],
      };
    }

    // Xác định danh sách lists từ các định dạng hỗ trợ:
    // 1. Chuẩn AppExportData (có trường lists)
    // 2. Mảng NamedList[] trực tiếp
    // 3. Mảng Person[] trực tiếp
    // 4. Đối tượng NamedList đơn lẻ (có trường persons)
    let rawLists: unknown[] = [];
    let importedActiveListId: string | undefined;
    let importedConfig: unknown;
    let importedQuips: unknown;
    let importedCowDialogue: unknown;

    if ('lists' in parsed && Array.isArray((parsed as { lists: unknown }).lists)) {
      rawLists = (parsed as { lists: unknown[] }).lists;
      importedActiveListId = (parsed as { activeListId?: string }).activeListId;
      importedConfig = (parsed as { config?: unknown }).config;
      importedQuips = (parsed as { quips?: unknown }).quips;
      importedCowDialogue = (parsed as { cowDialogue?: unknown }).cowDialogue;
    } else if (Array.isArray(parsed)) {
      if (parsed.length > 0 && typeof parsed[0] === 'object' && parsed[0] !== null && 'persons' in parsed[0]) {
        rawLists = parsed;
      } else {
        // Mảng các persons -> gom vào 1 list mới
        rawLists = [
          {
            id: `list-imported-${Date.now()}`,
            name: 'Danh sách đã nhập',
            persons: parsed,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          },
        ];
      }
    } else if ('persons' in parsed && Array.isArray((parsed as { persons: unknown }).persons)) {
      rawLists = [parsed];
    } else {
      return {
        success: false,
        message: 'Không tìm thấy danh sách người chơi nào trong tệp JSON.',
        importedListsCount: 0,
        importedPersonsCount: 0,
        warnings: ['NO_LISTS_FOUND: Không tìm thấy trường lists hoặc persons hợp lệ'],
      };
    }

    const sanitizedLists: NamedList[] = [];
    let totalPersons = 0;

    for (let lIdx = 0; lIdx < rawLists.length; lIdx++) {
      const rawList = rawLists[lIdx];
      if (!rawList || typeof rawList !== 'object') {
        warnings.push(`Bỏ qua danh sách thứ ${lIdx + 1} do không phải object hợp lệ`);
        continue;
      }

      const lObj = rawList as Record<string, unknown>;
      const listId = typeof lObj.id === 'string' && lObj.id.trim() ? lObj.id.trim() : `list-imported-${Date.now()}-${lIdx}`;
      const listName = typeof lObj.name === 'string' && lObj.name.trim() ? lObj.name.trim() : `Danh sách nhập ${lIdx + 1}`;
      const rawPersons = Array.isArray(lObj.persons)
        ? lObj.persons
        : Array.isArray(lObj.members)
          ? lObj.members
          : [];

      const sanitizedPersons: Person[] = [];
      for (let pIdx = 0; pIdx < rawPersons.length; pIdx++) {
        const rawP = rawPersons[pIdx];
        if (!rawP || typeof rawP !== 'object') continue;
        const pObj = rawP as Record<string, unknown>;

        const pId = typeof pObj.id === 'string' && pObj.id.trim() ? pObj.id.trim() : `p-imp-${Date.now()}-${lIdx}-${pIdx}`;
        const pName = typeof pObj.name === 'string' && pObj.name.trim() ? pObj.name.trim().slice(0, 50) : `Thành viên ${pIdx + 1}`;
        const norm = normalizeGender(pObj.gender);
        if (norm.isUnknown) {
          warnings.push(`Thành viên "${pName}" có giới tính không chuẩn ("${String(pObj.gender)}"), đã quy về 'khac'`);
        }

        const pWeight = sanitizeWeight(pObj.weight);
        const pAlive =
          typeof pObj.alive === 'boolean'
            ? pObj.alive
            : typeof pObj.eliminated === 'boolean'
              ? !pObj.eliminated
              : true;

        let pAvatar: string | undefined;
        if (typeof pObj.avatar === 'string' && pObj.avatar.trim()) {
          pAvatar = pObj.avatar.trim();
        }
        const pAvatarUrl = typeof pObj.avatarUrl === 'string' && pObj.avatarUrl.trim() ? pObj.avatarUrl.trim() : undefined;
        const pCustomAvatar = typeof pObj.customAvatar === 'string' && pObj.customAvatar.trim() ? pObj.customAvatar.trim() : undefined;
        const pPresetId = typeof pObj.presetId === 'string' && pObj.presetId.trim() ? pObj.presetId.trim() : undefined;
        const hasGenderWarning = norm.isUnknown || pObj.genderWarning === true;

        const inlineAvatar = pAvatar?.toLowerCase().startsWith('data:image/')
          ? pAvatar
          : pCustomAvatar?.toLowerCase().startsWith('data:image/')
            ? pCustomAvatar
            : undefined;
        if (inlineAvatar) {
          try {
            await saveAvatar(pId, inlineAvatar);
          } catch (err) {
            console.warn('[Store] Không thể lưu avatar vào IndexedDB khi nhập JSON:', err);
          }
        }

        sanitizedPersons.push({
          id: pId,
          name: pName,
          gender: norm.gender,
          weight: pWeight,
          alive: pAlive,
          eliminated: !pAlive,
          ...(pAvatar ? { avatar: pAvatar } : {}),
          ...(pAvatarUrl ? { avatarUrl: pAvatarUrl } : {}),
          ...(pCustomAvatar ? { customAvatar: pCustomAvatar } : {}),
          ...(pPresetId ? { presetId: pPresetId } : {}),
          ...(hasGenderWarning ? { genderWarning: true } : {}),
        });
      }

      if (sanitizedPersons.length === 0) {
        warnings.push(`Danh sách "${listName}" không có thành viên nào hợp lệ`);
      }

      totalPersons += sanitizedPersons.length;
      sanitizedLists.push({
        id: listId,
        name: listName,
        persons: sanitizedPersons,
        createdAt: typeof lObj.createdAt === 'number' ? lObj.createdAt : Date.now(),
        updatedAt: typeof lObj.updatedAt === 'number' ? lObj.updatedAt : Date.now(),
      });
    }

    if (sanitizedLists.length === 0) {
      return {
        success: false,
        message: 'Không có danh sách hợp lệ nào được trích xuất từ dữ liệu.',
        importedListsCount: 0,
        importedPersonsCount: 0,
        warnings,
      };
    }

    if (mode === 'overwrite') {
      let nextActiveId = sanitizedLists[0]!.id;
      if (importedActiveListId && sanitizedLists.some((l) => l.id === importedActiveListId)) {
        nextActiveId = importedActiveListId;
      }

      const activeList = sanitizedLists.find((l) => l.id === nextActiveId) || sanitizedLists[0]!;

      let nextConfig = this.state.config;
      if (importedConfig && typeof importedConfig === 'object') {
        nextConfig = sanitizeConfig(importedConfig as Partial<Config>);
      }

      let nextQuips = this.state.quips;
      if (Array.isArray(importedQuips)) {
        const filteredQuips = (importedQuips as unknown[]).filter((q): q is string => typeof q === 'string' && q.trim().length > 0);
        if (filteredQuips.length > 0) nextQuips = filteredQuips;
      }

      let nextCowDialogue = this.state.cowDialogue;
      if (importedCowDialogue && typeof importedCowDialogue === 'object') {
        const cd = importedCowDialogue as Partial<CowPilotDialogueConfig>;
        nextCowDialogue = {
          lockTarget: Array.isArray(cd.lockTarget) && cd.lockTarget.length > 0
            ? cd.lockTarget.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            : this.state.cowDialogue.lockTarget,
          pull: Array.isArray(cd.pull) && cd.pull.length > 0
            ? cd.pull.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            : this.state.cowDialogue.pull,
          catch: Array.isArray(cd.catch) && cd.catch.length > 0
            ? cd.catch.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            : this.state.cowDialogue.catch,
          farewell: Array.isArray(cd.farewell) && cd.farewell.length > 0
            ? cd.farewell.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            : this.state.cowDialogue.farewell,
          extraQuips: Array.isArray(cd.extraQuips)
            ? cd.extraQuips.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            : this.state.cowDialogue.extraQuips,
        };
      }

      this.state = {
        ...this.state,
        lists: sanitizedLists,
        activeListId: nextActiveId,
        persons: activeList.persons,
        config: nextConfig,
        quips: nextQuips,
        cowDialogue: nextCowDialogue,
      };
    } else {
      // mode === 'merge'
      const existingListIds = new Set(this.state.lists.map((l) => l.id));
      const adjustedImportedLists = sanitizedLists.map((l) => {
        if (existingListIds.has(l.id)) {
          return {
            ...l,
            id: `${l.id}-merged-${Date.now()}`,
            name: `${l.name} (Nhập)`,
          };
        }
        return l;
      });

      const mergedLists = [...this.state.lists, ...adjustedImportedLists];

      // Hợp nhất modeWeights và các cài đặt mới nếu có
      let nextConfig = this.state.config;
      if (importedConfig && typeof importedConfig === 'object') {
        const impObj = importedConfig as Record<string, unknown>;
        const sanitizedImpCfg = sanitizeConfig(importedConfig as Partial<Config>);
        const hasTributeFlag =
          typeof impObj.tributeBanner === 'boolean' ||
          typeof impObj.showTributeBanner === 'boolean' ||
          typeof impObj.oct20BannerOn === 'boolean';
        nextConfig = {
          ...this.state.config,
          ...(impObj.actorScale !== undefined ? { actorScale: sanitizedImpCfg.actorScale } : {}),
          ...(impObj.clawSpeed !== undefined ? { clawSpeed: sanitizedImpCfg.clawSpeed } : {}),
          ...(typeof impObj.cameraFocus === 'boolean' ? { cameraFocus: sanitizedImpCfg.cameraFocus } : {}),
          ...(hasTributeFlag
            ? {
                tributeBanner: sanitizedImpCfg.tributeBanner,
                showTributeBanner: sanitizedImpCfg.showTributeBanner,
                oct20BannerOn: sanitizedImpCfg.oct20BannerOn,
              }
            : {}),
          modeWeights: {
            ...this.state.config.modeWeights,
            ...sanitizedImpCfg.modeWeights,
          },
        };
      }

      let nextQuips = this.state.quips;
      if (Array.isArray(importedQuips)) {
        const filteredQuips = (importedQuips as unknown[]).filter(
          (q): q is string => typeof q === 'string' && q.trim().length > 0
        );
        if (filteredQuips.length > 0) {
          nextQuips = Array.from(new Set([...this.state.quips, ...filteredQuips]));
        }
      }

      let nextCowDialogue = this.state.cowDialogue;
      if (importedCowDialogue && typeof importedCowDialogue === 'object') {
        const cd = importedCowDialogue as Partial<CowPilotDialogueConfig>;
        const mergeLines = (base: string[], incoming: unknown): string[] => {
          if (!Array.isArray(incoming)) return base;
          const valid = incoming.filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0);
          return valid.length > 0 ? Array.from(new Set([...base, ...valid])) : base;
        };
        nextCowDialogue = {
          lockTarget: mergeLines(this.state.cowDialogue.lockTarget, cd.lockTarget),
          pull: mergeLines(this.state.cowDialogue.pull, cd.pull),
          catch: mergeLines(this.state.cowDialogue.catch, cd.catch),
          farewell: mergeLines(this.state.cowDialogue.farewell, cd.farewell),
          extraQuips: mergeLines(this.state.cowDialogue.extraQuips || [], cd.extraQuips),
        };
      }

      this.state = {
        ...this.state,
        lists: mergedLists,
        config: nextConfig,
        quips: nextQuips,
        cowDialogue: nextCowDialogue,
      };
    }

    this.saveLists();
    globalEventBus.emit('lists:updated', { lists: this.state.lists, activeListId: this.state.activeListId });
    globalEventBus.emit('config:updated', { config: this.state.config });
    this.notify({ skipSaveLists: true });

    return {
      success: true,
      message: mode === 'overwrite' ? 'Ghi đè dữ liệu thành công!' : 'Hợp nhất dữ liệu thành công!',
      importedListsCount: sanitizedLists.length,
      importedPersonsCount: totalPersons,
      warnings,
    };
  }

  /**
   * Tải tệp sao lưu JSON về máy (trên trình duyệt)
   */
  public async downloadExportFile(filename: string = 'ai-bi-hut-backup.json'): Promise<void> {
    const json = await this.exportToJSON();
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 100);
    }
  }
}

export interface AppExportData {
  version: number;
  appName: string;
  exportedAt: number;
  activeListId: string;
  lists: NamedList[];
  config: Config;
  quips?: string[];
  cowDialogue?: CowPilotDialogueConfig;
}

export interface ImportResult {
  success: boolean;
  message: string;
  importedListsCount: number;
  importedPersonsCount: number;
  warnings: string[];
}

export async function exportToJSON(
  options?: { pretty?: boolean },
  customStore: AppStore = store
): Promise<string> {
  return customStore.exportToJSON(options);
}

export async function importFromJSON(
  jsonString: string,
  options?: { mode?: 'overwrite' | 'merge' },
  customStore: AppStore = store
): Promise<ImportResult> {
  return customStore.importFromJSON(jsonString, options);
}

export const store = new AppStore();
export const ConfigStore = AppStore;
export const configStore = store;
export { DEFAULT_CONFIG } from './config';
export { RosterStorage, saveRosterState, loadRosterStateOnBoot } from './roster-storage';

