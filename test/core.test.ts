import { describe, it, expect, beforeEach } from 'vitest';
import {
  AppStore,
  normalizeGender,
  sanitizeWeight,
} from '../src/core/store';
import { EventBus, globalEventBus } from '../src/core/event-bus';
import { ModeRegistry } from '../src/modes/registry';
import type { PickMode } from '../src/modes/types';
import type { Person, Config, PickResult } from '../src/core/types';
import {
  scenePresence,
  assertTargetIsChosen,
  createPickModeContext,
  Engine,
} from '../src/core/engine';
import {
  captionsEnabled,
  getPanicLine,
  getQuip,
  getRandomQuip,
} from '../src/core/quips';

describe('EventBus & round:end', () => {
  it('đăng ký, phát sự kiện và hủy đăng ký thành công', () => {
    const bus = new EventBus();
    let received = 0;

    const unsub = bus.on('pool:reset', () => {
      received++;
    });

    bus.emit('pool:reset', undefined);
    expect(received).toBe(1);

    unsub();
    bus.emit('pool:reset', undefined);
    expect(received).toBe(1);
  });

  it('hỗ trợ sự kiện round:end kèm payload đầy đủ', () => {
    let captured: { round: number; result?: PickResult } | null = null;
    const unsub = globalEventBus.on('round:end', (payload) => {
      captured = payload;
    });

    const mockResult: PickResult = {
      round: 3,
      modeId: 'ufo',
      modeName: 'Đĩa Bay UFO',
      chosen: [{ id: 'p-1', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: false }],
      quips: { 'p-1': 'Bị đĩa bay hút mất dép!' },
      timestamp: Date.now(),
    };

    Engine.emitRoundEnd(3, mockResult);
    expect(captured).not.toBeNull();
    expect(captured!.round).toBe(3);
    expect(captured!.result?.modeId).toBe('ufo');

    unsub();
  });
});

describe('normalizeGender & sanitizeWeight', () => {
  it('chuẩn hóa giới tính: không phân biệt hoa thường, dấu, khoảng trắng', () => {
    // Nam
    expect(normalizeGender('nam')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('NAM')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender(' Nam  ')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('m')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('male')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('Boy')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('trai')).toEqual({ gender: 'nam', isUnknown: false });
    expect(normalizeGender('đàn ông')).toEqual({ gender: 'nam', isUnknown: false });

    // Nữ
    expect(normalizeGender('nu')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('nữ')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender(' NỮ ')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('f')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('female')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('Girl')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('gái')).toEqual({ gender: 'nu', isUnknown: false });
    expect(normalizeGender('phụ nữ')).toEqual({ gender: 'nu', isUnknown: false });

    // Khác
    expect(normalizeGender('khac')).toEqual({ gender: 'khac', isUnknown: false });
    expect(normalizeGender('khác')).toEqual({ gender: 'khac', isUnknown: false });
    expect(normalizeGender(' KHÁC ')).toEqual({ gender: 'khac', isUnknown: false });
    expect(normalizeGender('other')).toEqual({ gender: 'khac', isUnknown: false });
    expect(normalizeGender('non-binary')).toEqual({ gender: 'khac', isUnknown: false });
    expect(normalizeGender('nb')).toEqual({ gender: 'khac', isUnknown: false });

    // Giá trị lạ -> 'khac' và đánh dấu isUnknown: true (KHÔNG âm thầm biến thành 'nam')
    const strange1 = normalizeGender('người máy');
    expect(strange1).toEqual({ gender: 'khac', isUnknown: true });

    const strange2 = normalizeGender('xyz123');
    expect(strange2).toEqual({ gender: 'khac', isUnknown: true });

    const strange3 = normalizeGender('alien');
    expect(strange3).toEqual({ gender: 'khac', isUnknown: true });
  });

  it('chuẩn hóa trọng số sanitizeWeight: >= 0, trong khoảng 0-10, bước 0.5', () => {
    expect(sanitizeWeight(0)).toBe(0);
    expect(sanitizeWeight(0.5)).toBe(0.5);
    expect(sanitizeWeight(1)).toBe(1);
    expect(sanitizeWeight(2.3)).toBe(2.5);
    expect(sanitizeWeight(2.1)).toBe(2);
    expect(sanitizeWeight(10)).toBe(10);
    expect(sanitizeWeight(15)).toBe(10); // Clamped max 10
    expect(sanitizeWeight(-3)).toBe(0); // Clamped min 0
    expect(sanitizeWeight('invalid')).toBe(1); // Default fallback
    expect(sanitizeWeight(NaN)).toBe(1);
  });
});

describe('AppStore & Persistence & Migration', () => {
  let store: AppStore;
  let mockStorage: Record<string, string> = {};

  beforeEach(() => {
    mockStorage = {};
    globalThis.localStorage = {
      getItem: (key: string) => mockStorage[key] ?? null,
      setItem: (key: string, value: string) => {
        mockStorage[key] = value;
      },
      removeItem: (key: string) => {
        delete mockStorage[key];
      },
      clear: () => {
        mockStorage = {};
      },
      key: (index: number) => Object.keys(mockStorage)[index] ?? null,
      length: Object.keys(mockStorage).length,
    } as Storage;

    store = new AppStore();
  });

  it('khởi tạo với danh sách mặc định 30 người đủ chuẩn giới tính và hệ số', () => {
    const state = store.getState();
    expect(state.persons).toHaveLength(30);
    expect(state.currentRound).toBe(1);
    expect(state.config.picksPerRound).toBe(1);
    expect(state.config.showZeroWeightInScene).toBe(false);

    // Kiểm tra tỉ lệ giới tính trong danh sách mặc định
    const nuCount = state.persons.filter((p) => p.gender === 'nu').length;
    const namCount = state.persons.filter((p) => p.gender === 'nam').length;
    const khacCount = state.persons.filter((p) => p.gender === 'khac').length;

    expect(nuCount).toBe(15);
    expect(namCount).toBe(13);
    expect(khacCount).toBe(2);
    expect(state.persons.every((p) => p.weight === 1 && p.alive)).toBe(true);
  });

  it('loại người và hồi sinh hoạt động chính xác', () => {
    const p1 = store.getState().persons[0]!;
    store.eliminatePersons([p1.id]);

    const afterEliminate = store.getState().persons.find((p) => p.id === p1.id);
    expect(afterEliminate?.alive).toBe(false);

    store.reviveAll();
    const afterRevive = store.getState().persons.find((p) => p.id === p1.id);
    expect(afterRevive?.alive).toBe(true);
  });

  it('nhập danh sách từ văn bản thuần chuẩn hóa giới tính và hệ số', () => {
    const text = `
      Linh Đan, NỮ, 2.5
      Văn Toàn, Male, 0
      Minh Anh, alien, 1.5
      Bảo Châu
    `;
    const imported = store.importFromText(text);
    expect(imported).toHaveLength(4);

    expect(imported[0]!.name).toBe('Linh Đan');
    expect(imported[0]!.gender).toBe('nu');
    expect(imported[0]!.weight).toBe(2.5);
    expect(imported[0]!.genderWarning).toBeFalsy();

    expect(imported[1]!.name).toBe('Văn Toàn');
    expect(imported[1]!.gender).toBe('nam');
    expect(imported[1]!.weight).toBe(0);

    // alien -> 'khac' kèm cảnh báo
    expect(imported[2]!.name).toBe('Minh Anh');
    expect(imported[2]!.gender).toBe('khac');
    expect(imported[2]!.genderWarning).toBe(true);
    expect(imported[2]!.weight).toBe(1.5);

    // Không truyền giới tính -> 'khac', weight mặc định 1
    expect(imported[3]!.name).toBe('Bảo Châu');
    expect(imported[3]!.gender).toBe('khac');
    expect(imported[3]!.weight).toBe(1);
  });

  it('tự động migrate dữ liệu cũ từ localStorage khi khởi động', () => {
    // Giả lập dữ liệu cũ lưu trong localStorage với định dạng chưa chuẩn hóa
    const legacyLists = [
      {
        id: 'list-legacy',
        name: 'Nhóm Cũ',
        persons: [
          { id: 'p-1', name: 'Thảo', gender: 'female', weight: -5, alive: true },
          { id: 'p-2', name: 'Duy', gender: 'MALE', weight: '2', alive: true },
          { id: 'p-3', name: 'Robot', gender: 'cyborg', weight: 0, alive: false },
        ],
        createdAt: 1000,
        updatedAt: 1000,
      },
    ];
    mockStorage['ai_bi_hut_lists_v2'] = JSON.stringify(legacyLists);

    const migratedStore = new AppStore();
    const state = migratedStore.getState();
    const persons = state.persons;

    expect(persons[0]!.gender).toBe('nu');
    expect(persons[0]!.weight).toBe(0); // -5 clamped to 0

    expect(persons[1]!.gender).toBe('nam');
    expect(persons[1]!.weight).toBe(1); // '2' non-number fallback to 1

    expect(persons[2]!.gender).toBe('khac');
    expect(persons[2]!.genderWarning).toBe(true);
    expect(persons[2]!.weight).toBe(0);
    expect(persons[2]!.alive).toBe(false);

    // Dữ liệu chuẩn hóa đã được tự động lưu lại vào storage
    const saved = JSON.parse(mockStorage['ai_bi_hut_lists_v2']!);
    expect(saved[0].persons[0].gender).toBe('nu');
  });

  it('danh sách mẫu 30 người giữ đúng giới tính và hệ số sau khi lưu và tải lại', () => {
    // 1. Lấy 30 người mặc định từ store hiện tại
    const initialPersons = store.getState().persons;
    expect(initialPersons).toHaveLength(30);

    // 2. Chỉnh sửa một số người với hệ số 0, 0.5, 3
    store.updatePerson('p-1', { weight: 0 });
    store.updatePerson('p-16', { weight: 2.5 });
    store.updatePerson('p-29', { weight: 0.5 });

    // 3. Khởi tạo store mới để đọc lại từ localStorage
    const reloadedStore = new AppStore();
    const reloadedPersons = reloadedStore.getState().persons;

    expect(reloadedPersons).toHaveLength(30);
    for (let i = 0; i < 30; i++) {
      const orig = initialPersons[i]!;
      const reload = reloadedPersons[i]!;
      expect(reload.id).toBe(orig.id);
      expect(reload.name).toBe(orig.name);
      expect(reload.gender).toBe(orig.gender);
    }

    expect(reloadedPersons.find((p) => p.id === 'p-1')?.weight).toBe(0);
    expect(reloadedPersons.find((p) => p.id === 'p-16')?.weight).toBe(2.5);
    expect(reloadedPersons.find((p) => p.id === 'p-29')?.weight).toBe(0.5);
  });
});

describe('scenePresence, assertTargetIsChosen, PickModeContext', () => {
  const baseConfig: Config = {
    picksPerRound: 1,
    removeAfterPick: true,
    modeSelection: 'surprise',
    modeWeights: {},
    fillerCount: 15,
    dramaLevel: 'vua',
    soundOn: true,
    reducedEffects: false,
    showFunnyCaptions: true,
    clothingGagAllowed: true,
    showZeroWeightInScene: false,
  };

  it('scenePresence: xác định chính xác active, passerby hoặc hidden', () => {
    const pAlive: Person = { id: 'p1', name: 'Lan', gender: 'nu', weight: 1, alive: true };
    const pZero: Person = { id: 'p2', name: 'Cúc', gender: 'nu', weight: 0, alive: true };
    const pDead: Person = { id: 'p3', name: 'Trúc', gender: 'nam', weight: 1, alive: false };

    // Khi showZeroWeightInScene: false
    expect(scenePresence(pAlive, baseConfig)).toBe('active');
    expect(scenePresence(pZero, baseConfig)).toBe('hidden');
    expect(scenePresence(pDead, baseConfig)).toBe('hidden');

    // Khi bật showZeroWeightInScene: true
    const configWithZero: Config = { ...baseConfig, showZeroWeightInScene: true };
    expect(scenePresence(pAlive, configWithZero)).toBe('active');
    expect(scenePresence(pZero, configWithZero)).toBe('passerby');
    expect(scenePresence(pDead, configWithZero)).toBe('hidden');
  });

  it('createPickModeContext tự động cung cấp ctx.chosenIds bất biến', () => {
    const chosen: Person[] = [
      { id: 'p-1', name: 'A', gender: 'nu', weight: 1, alive: true },
      { id: 'p-2', name: 'B', gender: 'nam', weight: 1, alive: true },
    ];
    const ctx = createPickModeContext(baseConfig, 2, chosen);

    expect(ctx.round).toBe(2);
    expect(ctx.chosenIds).toEqual(['p-1', 'p-2']);
    expect(Object.isFrozen(ctx.chosenIds)).toBe(true);
  });

  it('assertTargetIsChosen: kiểm tra chính xác người được chọn trong môi trường dev', () => {
    const chosen: Person[] = [
      { id: 'p-target', name: 'Mục Tiêu', gender: 'nu', weight: 1, alive: true },
    ];

    // Người có trong danh sách chosen -> vượt qua êm đẹp không lỗi
    expect(() => assertTargetIsChosen('p-target', chosen)).not.toThrow();

    // Người KHÔNG có trong danh sách chosen -> ném lỗi
    expect(() => assertTargetIsChosen('p-wrong', chosen)).toThrowError(
      '[assertTargetIsChosen] Nhân vật ID "p-wrong" không nằm trong danh sách người được chọn (chosen)!'
    );
  });
});

describe('showFunnyCaptions Single Source of Truth', () => {
  let store: AppStore;

  beforeEach(() => {
    store = new AppStore();
  });

  it('bật/tắt thoại áp dụng ngay lập tức không cần tải lại trang', () => {
    // 1. Mặc định: showFunnyCaptions = true
    store.updateConfig({ showFunnyCaptions: true });
    expect(captionsEnabled()).toBe(true);

    const panicUfo = getPanicLine('ufo');
    expect(typeof panicUfo).toBe('string');
    expect(panicUfo!.length).toBeGreaterThan(0);

    const quip = getQuip();
    expect(typeof quip).toBe('string');
    expect(quip!.length).toBeGreaterThan(0);

    const legacyQuip = getRandomQuip();
    expect(legacyQuip.length).toBeGreaterThan(0);

    // 2. Tắt câu thoại: showFunnyCaptions = false
    store.updateConfig({ showFunnyCaptions: false });
    expect(captionsEnabled()).toBe(false);

    // Khi tắt: TẤT CẢ trả về null (kể cả category ufo hay general)
    expect(getPanicLine('ufo')).toBeNull();
    expect(getPanicLine('claw')).toBeNull();
    expect(getPanicLine('tsunami')).toBeNull();
    expect(getPanicLine('pelican')).toBeNull();
    expect(getPanicLine('dog')).toBeNull();
    expect(getPanicLine('general')).toBeNull();
    expect(getQuip()).toBeNull();
    expect(getRandomQuip()).toBe('');

    // 3. Bật lại thoại: áp dụng ngay
    store.updateConfig({ showFunnyCaptions: true });
    expect(captionsEnabled()).toBe(true);
    expect(getPanicLine('dog')).not.toBeNull();
  });
});

describe('ModeRegistry', () => {
  it('đăng ký và chọn mode cụ thể hoặc ngẫu nhiên có trọng số', () => {
    const registry = new ModeRegistry();

    const mockModeA: PickMode = {
      id: 'mode-a',
      name: 'Chế độ A',
      description: 'Mô tả A',
      weight: 1,
      run: async () => {},
    };

    const mockModeB: PickMode = {
      id: 'mode-b',
      name: 'Chế độ B',
      description: 'Mô tả B',
      weight: 5,
      run: async () => {},
    };

    registry.register(mockModeA);
    registry.register(mockModeB);

    expect(registry.get('mode-a')).toBe(mockModeA);
    expect(registry.getAll()).toHaveLength(2);

    // Chọn cụ thể
    const selected = registry.selectMode('mode-a');
    expect(selected.id).toBe('mode-a');

    // Chọn surprise
    const surprise = registry.selectMode('surprise');
    expect(['mode-a', 'mode-b']).toContain(surprise.id);
  });
});
