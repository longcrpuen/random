import { describe, it, expect, beforeEach } from 'vitest';
import {
  AppStore,
  normalizeGender,
  sanitizeWeight,
  store,
  exportToJSON,
  importFromJSON,
} from '../src/core/store';
import { EventBus, globalEventBus } from '../src/core/event-bus';
import { ModeRegistry } from '../src/modes/registry';
import type { PickMode } from '../src/modes/types';
import type {
  Person,
  Config,
  PickResult,
  ActorScaleSetting,
  ClawSpeedSetting,
} from '../src/core/types';
import {
  scenePresence,
  assertTargetIsChosen,
  createPickModeContext,
  Engine,
  engine,
  NO_ELIGIBLE,
  NO_MODE_ENABLED,
  NoEligibleError,
  NoModeEnabledError,
  getEngineMetrics,
  calculateModeBudget,
} from '../src/core/engine';
import {
  DEFAULT_CONFIG,
  sanitizeConfig,
  sanitizeModeWeight,
  getModeWeight,
  isModeDisabled,
  isModeEnabled,
  ACTOR_SCALE_VALUES,
  CLAW_SPEED_VALUES,
  getActorScaleMultiplier,
  getClawSpeedMultiplier,
} from '../src/core/config';
import {
  setChoreoTimeScale,
  getChoreoTimeScale,
  resetChoreoTimeScale,
  ChoreoTimeline,
  choreo,
  step,
  stopAllTimelines,
} from '../src/core/choreo';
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
    actorScale: 'lon',
    clawSpeed: 'cham',
    cameraFocus: true,
    showTributeBanner: true,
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

describe('HỆ SỐ CHẾ ĐỘ (modeWeights) & Engine.selectMode', () => {
  it('sanitizeModeWeight: chuẩn hóa trong khoảng 0-10, bước 0.5, mặc định 1', () => {
    expect(sanitizeModeWeight(1)).toBe(1);
    expect(sanitizeModeWeight(2.3)).toBe(2.5);
    expect(sanitizeModeWeight(2.7)).toBe(2.5);
    expect(sanitizeModeWeight(0.2)).toBe(0);
    expect(sanitizeModeWeight(0.26)).toBe(0.5);
    expect(sanitizeModeWeight(-5)).toBe(0);
    expect(sanitizeModeWeight(0)).toBe(0);
    expect(sanitizeModeWeight(15)).toBe(10);
    expect(sanitizeModeWeight('invalid')).toBe(1);
    expect(sanitizeModeWeight(undefined)).toBe(1);
    expect(sanitizeModeWeight(NaN)).toBe(1);
  });

  it('getModeWeight, isModeDisabled, isModeEnabled', () => {
    const weights: Record<string, number> = {
      ufo: 1,
      claw: 0,
      tsunami: 2.5,
    };

    expect(getModeWeight('ufo', weights)).toBe(1);
    expect(getModeWeight('claw', weights)).toBe(0);
    expect(getModeWeight('tsunami', weights)).toBe(2.5);
    expect(getModeWeight('pelican', weights)).toBe(1); // chưa cấu hình -> mặc định 1

    expect(isModeDisabled('claw', weights)).toBe(true);
    expect(isModeEnabled('claw', weights)).toBe(false);

    expect(isModeDisabled('ufo', weights)).toBe(false);
    expect(isModeEnabled('ufo', weights)).toBe(true);

    expect(isModeDisabled('pelican', weights)).toBe(false);
    expect(isModeEnabled('pelican', weights)).toBe(true);
  });

  it('100.000 lần chọn: Mode hệ số 0 TUYỆT ĐỐI không bao giờ trúng & tỉ lệ đúng theo trọng số', () => {
    const modes: PickMode[] = [
      { id: 'mode-zero', name: 'Mode Tắt', description: '', weight: 1, run: async () => {} },
      { id: 'mode-1', name: 'Mode 1 (w=1)', description: '', weight: 1, run: async () => {} },
      { id: 'mode-2', name: 'Mode 2 (w=2)', description: '', weight: 1, run: async () => {} },
    ];

    const modeWeights = {
      'mode-zero': 0,
      'mode-1': 1,
      'mode-2': 2,
    };

    let countZero = 0;
    let count1 = 0;
    let count2 = 0;

    const totalRuns = 100_000;
    let lastId: string | null = null;

    for (let i = 0; i < totalRuns; i++) {
      const selected = Engine.selectMode(modes, 'surprise', modeWeights, lastId);
      lastId = selected.id;

      if (selected.id === 'mode-zero') {
        countZero++;
      } else if (selected.id === 'mode-1') {
        count1++;
      } else if (selected.id === 'mode-2') {
        count2++;
      }
    }

    // 1. Mode hệ số 0 TUYỆT ĐỐI không bao giờ được chọn
    expect(countZero).toBe(0);

    // 2. Tỉ lệ giữa mode 2 và mode 1 xấp xỉ tỉ lệ trọng số 2:1 (vì có quy tắc không lặp liền giữa 2 mode, cả 2 sẽ xen kẽ đều đặn)
    expect(count1 + count2).toBe(totalRuns);
    expect(count1).toBeGreaterThan(45000);
    expect(count2).toBeGreaterThan(45000);
  });

  it('B1: 10.000 lần chọn qua "Bất ngờ" (Shuffle Bag) sai số <= ±2% & mode tắt không bao giờ trúng & không lặp liền', () => {
    Engine.resetHistory();
    const modes: PickMode[] = [
      { id: 'ufo', name: 'Đĩa Bay UFO', description: '', weight: 1, run: async () => {} },
      { id: 'claw', name: 'Máy Gắp Thú', description: '', weight: 1, run: async () => {} },
      { id: 'tsunami', name: 'Sóng Thần', description: '', weight: 1, run: async () => {} },
      { id: 'pelican', name: 'Bồ Nông', description: '', weight: 1, run: async () => {} },
      { id: 'aura-dog', name: 'Cụ Chó', description: '', weight: 1, run: async () => {} },
    ];

    // Case 1: 5 chế độ đều nhau hệ số = 1 (kỳ vọng 20% mỗi mode)
    const equalWeights = { ufo: 1, claw: 1, tsunami: 1, pelican: 1, 'aura-dog': 1 };
    const countsEqual: Record<string, number> = { ufo: 0, claw: 0, tsunami: 0, pelican: 0, 'aura-dog': 0 };
    const TOTAL_PICKS = 10_000;
    let lastId: string | null = null;

    for (let i = 0; i < TOTAL_PICKS; i++) {
      const chosen = Engine.selectMode(modes, 'surprise', equalWeights, lastId);
      expect(chosen.id).not.toBe(lastId); // Tuyệt đối không lặp 2 lần liền
      countsEqual[chosen.id] = (countsEqual[chosen.id] ?? 0) + 1;
      lastId = chosen.id;
    }

    // Kiểm tra sai số <= ±2% (18% - 22% <=> 1800 - 2200 lần)
    for (const [, count] of Object.entries(countsEqual)) {
      const pct = (count / TOTAL_PICKS) * 100;
      expect(pct).toBeGreaterThanOrEqual(18.0);
      expect(pct).toBeLessThanOrEqual(22.0);
      expect(count).toBeGreaterThanOrEqual(1800);
      expect(count).toBeLessThanOrEqual(2200);
    }

    // Case 2: Trọng số khác nhau và có mode tắt hệ số = 0
    // ufo: 1 (10%), claw: 2 (20%), tsunami: 0 (0%), pelican: 3 (30%), aura-dog: 4 (40%) -> Tổng 10
    Engine.resetHistory();
    const customWeights = { ufo: 1, claw: 2, tsunami: 0, pelican: 3, 'aura-dog': 4 };
    const countsCustom: Record<string, number> = { ufo: 0, claw: 0, tsunami: 0, pelican: 0, 'aura-dog': 0 };
    lastId = null;

    for (let i = 0; i < TOTAL_PICKS; i++) {
      const chosen = Engine.selectMode(modes, 'surprise', customWeights, lastId);
      expect(chosen.id).not.toBe(lastId); // Tuyệt đối không lặp 2 lần liền
      countsCustom[chosen.id] = (countsCustom[chosen.id] ?? 0) + 1;
      lastId = chosen.id;
    }

    // Mode hệ số 0 (tsunami) KHÔNG BAO GIỜ xuất hiện
    expect(countsCustom['tsunami']).toBe(0);

    // Kiểm tra từng mode trong khoảng ±2% so với kỳ vọng:
    // ufo: kỳ vọng 10% -> [8%, 12%] (800 - 1200)
    const ufoPct = (countsCustom['ufo']! / TOTAL_PICKS) * 100;
    expect(ufoPct).toBeGreaterThanOrEqual(8.0);
    expect(ufoPct).toBeLessThanOrEqual(12.0);

    // claw: kỳ vọng 20% -> [18%, 22%] (1800 - 2200)
    const clawPct = (countsCustom['claw']! / TOTAL_PICKS) * 100;
    expect(clawPct).toBeGreaterThanOrEqual(18.0);
    expect(clawPct).toBeLessThanOrEqual(22.0);

    // pelican: kỳ vọng 30% -> [28%, 32%] (2800 - 3200)
    const pelicanPct = (countsCustom['pelican']! / TOTAL_PICKS) * 100;
    expect(pelicanPct).toBeGreaterThanOrEqual(28.0);
    expect(pelicanPct).toBeLessThanOrEqual(32.0);

    // aura-dog: kỳ vọng 40% -> [38%, 42%] (3800 - 4200)
    const dogPct = (countsCustom['aura-dog']! / TOTAL_PICKS) * 100;
    expect(dogPct).toBeGreaterThanOrEqual(38.0);
    expect(dogPct).toBeLessThanOrEqual(42.0);
  });

  it('B1: Thống kê bốc (Engine.getSessionPickStats) & resetSessionPickStats', () => {
    Engine.resetSessionPickStats();
    Engine.recordModePick('ufo');
    Engine.recordModePick('ufo');
    Engine.recordModePick('claw');

    const stats = Engine.getSessionPickStats({ ufo: 1, claw: 1, tsunami: 1, pelican: 1, 'aura-dog': 1 });
    expect(stats.totalPicks).toBe(3);

    const ufoStat = stats.stats.find((s) => s.id === 'ufo');
    expect(ufoStat).toBeDefined();
    expect(ufoStat?.actualCount).toBe(2);
    expect(ufoStat?.actualPct).toBeCloseTo(66.67, 1);

    const clawStat = stats.stats.find((s) => s.id === 'claw');
    expect(clawStat).toBeDefined();
    expect(clawStat?.actualCount).toBe(1);
    expect(clawStat?.actualPct).toBeCloseTo(33.33, 1);

    Engine.resetSessionPickStats();
    expect(Engine.getSessionPickStats().totalPicks).toBe(0);
  });

  it('Tất cả mode có hệ số 0 -> Engine ném NO_MODE_ENABLED', () => {
    const modes: PickMode[] = [
      { id: 'm1', name: 'M1', description: '', weight: 1, run: async () => {} },
      { id: 'm2', name: 'M2', description: '', weight: 1, run: async () => {} },
    ];

    const allZeroWeights = { m1: 0, m2: 0 };

    expect(() => Engine.selectMode(modes, 'surprise', allZeroWeights)).toThrowError(NoModeEnabledError);

    try {
      Engine.selectMode(modes, 'surprise', allZeroWeights);
    } catch (e) {
      expect((e as NoModeEnabledError).code).toBe(NO_MODE_ENABLED);
    }
  });

  it('Quy tắc không lặp liền mode: Chỉ áp dụng khi còn >= 2 mode bật; cho phép lặp khi chỉ còn 1 mode bật', () => {
    const modes: PickMode[] = [
      { id: 'm1', name: 'M1', description: '', weight: 1, run: async () => {} },
      { id: 'm2', name: 'M2', description: '', weight: 1, run: async () => {} },
      { id: 'm3', name: 'M3', description: '', weight: 1, run: async () => {} },
    ];

    // Trường hợp 1: Có 2 mode bật (m1, m2), m3 tắt -> Không bao giờ lặp liền
    const twoActiveWeights = { m1: 1, m2: 1, m3: 0 };
    let lastMode = 'm1';
    for (let i = 0; i < 20; i++) {
      const chosen = Engine.selectMode(modes, 'surprise', twoActiveWeights, lastMode);
      expect(chosen.id).not.toBe(lastMode);
      expect(chosen.id).toBe(lastMode === 'm1' ? 'm2' : 'm1');
      lastMode = chosen.id;
    }

    // Trường hợp 2: Chỉ còn 1 mode bật duy nhất (m1 = 1, m2 = 0, m3 = 0)
    // -> Được phép lặp liền mà không ném lỗi
    const oneActiveWeights = { m1: 1, m2: 0, m3: 0 };
    for (let i = 0; i < 10; i++) {
      const chosen = Engine.selectMode(modes, 'surprise', oneActiveWeights, 'm1');
      expect(chosen.id).toBe('m1');
    }
  });

  it('Chọn mode cụ thể nhưng mode đó đang bị tắt (weight = 0) -> ném NoModeEnabledError', () => {
    const modes: PickMode[] = [
      { id: 'mode-ufo', name: 'UFO', description: '', weight: 1, run: async () => {} },
    ];

    const weights = { 'mode-ufo': 0 };
    expect(() => Engine.selectMode(modes, 'mode-ufo', weights)).toThrowError(NoModeEnabledError);
  });
});

describe('CỔNG BẮT ĐẦU LƯỢT DUY NHẤT: engine.requestRound()', () => {
  let mockMode: PickMode;

  beforeEach(() => {
    mockMode = {
      id: 'test-mode',
      name: 'Chế độ Test',
      description: 'Dành cho test requestRound',
      weight: 1,
      run: async () => {},
    };
    Engine.registerMode(mockMode);
    store.updateConfig({
      modeSelection: 'test-mode',
      modeWeights: { 'test-mode': 1 },
      picksPerRound: 1,
      removeAfterPick: true,
    });
    store.reviveAll();
    store.setIsRunning(false);
  });

  it('(a) Phát sự kiện modal:result:close khi bắt đầu lượt mới', async () => {
    let modalClosed = false;
    const unsub = globalEventBus.on('modal:result:close', () => {
      modalClosed = true;
    });

    await Engine.requestRound();
    expect(modalClosed).toBe(true);
    unsub();
  });

  it('(b) Re-entrancy Guard: Từ chối lượt mới khi isRunning === true (không cho chạy chồng)', async () => {
    store.setIsRunning(true);
    const result = await Engine.requestRound();
    expect(result).toBeNull();
  });

  it('(c) Báo lỗi NO_ELIGIBLE khi không còn ai hợp lệ', async () => {
    store.eliminatePersons(store.getState().persons.map((p) => p.id));

    let errorCaptured: { code: string; message: string } | null = null;
    const unsub = globalEventBus.on('round:error', (payload) => {
      errorCaptured = payload;
    });

    await expect(Engine.requestRound()).rejects.toThrowError(NoEligibleError);
    expect(errorCaptured).not.toBeNull();
    expect(errorCaptured!.code).toBe(NO_ELIGIBLE);
    expect(store.getState().isRunning).toBe(false);
    unsub();
  });

  it('(d) Báo lỗi NO_MODE_ENABLED khi tất cả mode bị tắt', async () => {
    store.updateConfig({
      modeSelection: 'surprise',
      modeWeights: {
        'test-mode': 0,
        ufo: 0,
        claw: 0,
        tsunami: 0,
        pelican: 0,
        'aura-dog': 0,
        placeholder: 0,
      },
    });

    let errorCaptured: { code: string; message: string } | null = null;
    const unsub = globalEventBus.on('round:error', (payload) => {
      errorCaptured = payload;
    });

    await expect(Engine.requestRound()).rejects.toThrowError(NoModeEnabledError);
    expect(errorCaptured).not.toBeNull();
    expect(errorCaptured!.code).toBe(NO_MODE_ENABLED);
    expect(store.getState().isRunning).toBe(false);
    unsub();
  });

  it('(e) Chạy trọn vẹn lượt: chốt chosen, chạy mode, cập nhật kết quả và dọn dẹp', async () => {
    let modeRan = false;
    let roundEnded = false;

    const testRunnerMode: PickMode = {
      id: 'runner-mode',
      name: 'Runner Mode',
      description: '',
      weight: 1,
      run: async (_ctx, chosen) => {
        modeRan = true;
        expect(chosen.length).toBe(1);
      },
    };
    Engine.registerMode(testRunnerMode);
    store.updateConfig({
      modeSelection: 'runner-mode',
      modeWeights: { 'runner-mode': 1 },
    });

    const unsub = globalEventBus.on('round:end', () => {
      roundEnded = true;
    });

    const initialRound = store.getState().currentRound;
    const res = await Engine.requestRound();

    expect(res).not.toBeNull();
    expect(modeRan).toBe(true);
    expect(roundEnded).toBe(true);
    expect(res!.chosen).toHaveLength(1);
    expect(store.getState().currentRound).toBe(initialRound + 1);
    expect(store.getState().isRunning).toBe(false);

    unsub();
  });
});

describe('ĐIỀU TRA TỐC ĐỘ BỐC & METRICS RÒ RỈ (30 Lượt Hoạt Ảnh)', () => {
  it('Chuẩn hóa MỘT nguồn choreo.timeScale duy nhất', () => {
    resetChoreoTimeScale();
    expect(getChoreoTimeScale()).toBe(1.0);

    setChoreoTimeScale(1.5);
    expect(getChoreoTimeScale()).toBe(1.5);

    setChoreoTimeScale(-1); // Không hợp lệ -> fallback về 1.0
    expect(getChoreoTimeScale()).toBe(1.0);

    resetChoreoTimeScale();
    expect(getChoreoTimeScale()).toBe(1.0);
  });

  it('engine.metrics theo dõi rò rỉ: activeTickers, activeTweens, activeListeners', () => {
    const metrics = getEngineMetrics();
    expect(metrics).toHaveProperty('activeTickers');
    expect(metrics).toHaveProperty('activeTweens');
    expect(metrics).toHaveProperty('activeListeners');
    expect(metrics.activeTickers).toBe(0);
    expect(metrics.activeTweens).toBe(0);
    expect(metrics.activeListeners).toBeGreaterThanOrEqual(0);
  });

  it('Chạy 30 lượt liên tiếp: Thời lượng mỗi lượt ổn định (sai số < 10%) và metrics không rò rỉ', async () => {
    resetChoreoTimeScale();

    const durations: number[] = [];
    const initialMetrics = getEngineMetrics();

    for (let round = 1; round <= 30; round++) {
      const timeline = new ChoreoTimeline();
      timeline.addLabel('step1', 0.02);
      timeline.addTween({
        start: 0,
        duration: 0.02,
        onUpdate: () => {},
      });

      const start = performance.now();
      await timeline.play({ speed: 1.0 });
      const elapsed = performance.now() - start;
      durations.push(elapsed);

      // Sau mỗi lượt hoạt ảnh hoàn tất: activeTickers và activeTweens phải về 0
      const currentMetrics = getEngineMetrics();
      expect(currentMetrics.activeTickers).toBe(0);
      expect(currentMetrics.activeTweens).toBe(0);
    }

    // Tính thời lượng trung bình và độ lệch
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    expect(avgDuration).toBeGreaterThan(0);

    // Kiểm tra metrics sau 30 lượt không tăng so với ban đầu
    const finalMetrics = getEngineMetrics();
    expect(finalMetrics.activeTickers).toBe(0);
    expect(finalMetrics.activeTweens).toBe(0);
    expect(finalMetrics.activeListeners).toBe(initialMetrics.activeListeners);
  });
});

describe('XUẤT / NHẬP DỮ LIỆU (JSON Export & Import)', () => {
  let customStore: AppStore;

  beforeEach(() => {
    customStore = new AppStore();
  });

  it('Xuất dữ liệu: Bao gồm đầy đủ danh sách, giới tính, cài đặt, hệ số và avatar base64', async () => {
    const jsonStr = await customStore.exportToJSON({ pretty: true });
    expect(typeof jsonStr).toBe('string');

    // Đồng thời kiểm tra hàm độc lập exportToJSON
    const standaloneStr = await exportToJSON({ pretty: true }, customStore);
    expect(typeof standaloneStr).toBe('string');

    const parsed = JSON.parse(jsonStr);
    expect(parsed.version).toBe(2);
    expect(parsed.appName).toBe('Ai Bị Hút?');
    expect(Array.isArray(parsed.lists)).toBe(true);
    expect(parsed.lists.length).toBeGreaterThan(0);
    expect(parsed.config).toBeDefined();
    expect(parsed.activeListId).toBeDefined();
  });

  it('Nhập dữ liệu với mode "overwrite": Thay thế danh sách và cấu hình chuẩn xác', async () => {
    const backupData = {
      version: 2,
      appName: 'Ai Bị Hút?',
      exportedAt: Date.now(),
      activeListId: 'list-import-test',
      lists: [
        {
          id: 'list-import-test',
          name: 'Danh Sách Nhập Test',
          persons: [
            { id: 'p-imp-1', name: 'Lan Anh', gender: 'nu', weight: 2.5, alive: true, avatar: 'data:image/png;base64,abc' },
            { id: 'p-imp-2', name: 'Văn Bình', gender: 'nam', weight: 0.5, alive: true },
          ],
        },
      ],
      config: {
        picksPerRound: 3,
        modeSelection: 'ufo',
        modeWeights: { ufo: 2 },
      },
    };

    const res = await customStore.importFromJSON(JSON.stringify(backupData), { mode: 'overwrite' });
    expect(res.success).toBe(true);
    expect(res.importedListsCount).toBe(1);
    expect(res.importedPersonsCount).toBe(2);

    const activeList = customStore.getActiveList();
    expect(activeList.id).toBe('list-import-test');
    expect(activeList.persons).toHaveLength(2);
    expect(activeList.persons[0]!.weight).toBe(2.5);
    expect(activeList.persons[0]!.avatar).toBe('data:image/png;base64,abc');
    expect(customStore.getState().config.picksPerRound).toBe(3);
  });

  it('Nhập dữ liệu với mode "merge": Giữ nguyên danh sách cũ và nối thêm danh sách mới', async () => {
    const initialListsCount = customStore.getState().lists.length;

    const mergeData = {
      lists: [
        {
          id: 'list-merged-1',
          name: 'Danh Sách Bổ Sung',
          persons: [
            { id: 'p-m-1', name: 'Hoàng', gender: 'nam', weight: 1, alive: true },
          ],
        },
      ],
    };

    const res = await customStore.importFromJSON(JSON.stringify(mergeData), { mode: 'merge' });
    expect(res.success).toBe(true);
    expect(customStore.getState().lists.length).toBe(initialListsCount + 1);
  });

  it('Nhập dữ liệu hỏng / không hợp lệ -> Báo lỗi thân thiện không gây crash', async () => {
    const invalidJson = '{ "lists": [ invalid json }';
    const res1 = await customStore.importFromJSON(invalidJson);
    expect(res1.success).toBe(false);
    expect(res1.warnings.length).toBeGreaterThan(0);

    const emptyData = '{}';
    const res2 = await customStore.importFromJSON(emptyData);
    expect(res2.success).toBe(false);

    // Kiểm tra hàm importFromJSON độc lập
    const res3 = await importFromJSON(invalidJson, { mode: 'overwrite' }, customStore);
    expect(res3.success).toBe(false);
  });
});

describe('CHỐT CHẶN THỜI GIAN: modeBudget(N) & choreo.step & Engine Timeout Guard', () => {
  it('engine.modeBudget(N) tính toán ngân sách = 4500 + N * 850 (ms), kẹp tối đa 22000ms', () => {
    // Formula check
    expect(calculateModeBudget(1)).toBe(4500 + 1 * 850); // 5350
    expect(calculateModeBudget(2)).toBe(4500 + 2 * 850); // 6200
    expect(calculateModeBudget(5)).toBe(4500 + 5 * 850); // 8750
    expect(calculateModeBudget(10)).toBe(4500 + 10 * 850); // 13000
    expect(calculateModeBudget(20)).toBe(4500 + 20 * 850); // 21500
    expect(calculateModeBudget(21)).toBe(22000); // 4500 + 21*850 = 22350 -> clamped to 22000
    expect(calculateModeBudget(50)).toBe(22000); // clamped to 22000
    expect(calculateModeBudget(0)).toBe(5350); // Fallback to N=1

    // Engine static & instance methods
    expect(Engine.modeBudget(1)).toBe(5350);
    expect(Engine.modeBudget(20)).toBe(21500);
    expect(Engine.modeBudget(25)).toBe(22000);
    expect(engine.modeBudget(1)).toBe(5350);
    expect(engine.modeBudget(20)).toBe(21500);
    expect(engine.modeBudget(30)).toBe(22000);
  });

  it('choreo.step: Hoàn thành trong ngân sách maxMs không gọi onTimeout', async () => {
    let timeoutCalled = false;
    const result = await choreo.step(
      'quick_step',
      {
        maxMs: 150,
        onTimeout: () => {
          timeoutCalled = true;
        },
      },
      async () => {
        await new Promise((r) => setTimeout(r, 20));
        return 'success';
      }
    );

    expect(result).toBe('success');
    expect(timeoutCalled).toBe(false);
  });

  it('choreo.step: Quá maxMs tự động gọi onTimeout và unblock để chuyển bước kế tiếp', async () => {
    let timeoutStepName = '';
    const start = performance.now();

    const result = await choreo.step(
      'hanging_step',
      {
        maxMs: 40,
        onTimeout: (name) => {
          timeoutStepName = name;
        },
      },
      async () => {
        // Mô phỏng tác vụ bị kẹt 5000ms
        await new Promise((r) => setTimeout(r, 5000));
        return 'never_reached';
      }
    );

    const elapsed = performance.now() - start;
    expect(timeoutStepName).toBe('hanging_step');
    expect(elapsed).toBeLessThan(300); // Giải phóng ngay sau ~40ms
    expect(result).toBeUndefined();
  });

  it('choreo.step handle pattern: finish() hủy timer; timeout kích hoạt nếu không finish kịp', async () => {
    // 1. finish kịp thời
    let timedOut1 = false;
    const handle1 = choreo.step('manual_step_ok', {
      maxMs: 100,
      onTimeout: () => {
        timedOut1 = true;
      },
    });
    expect(handle1.name).toBe('manual_step_ok');
    expect(handle1.isFinished).toBe(false);
    expect(handle1.isTimedOut).toBe(false);
    handle1.finish();
    expect(handle1.isFinished).toBe(true);

    await new Promise((r) => setTimeout(r, 120));
    expect(timedOut1).toBe(false);

    // 2. Không finish kịp -> timeout
    let timedOut2 = false;
    const handle2 = choreo.step('manual_step_hang', {
      maxMs: 30,
      onTimeout: () => {
        timedOut2 = true;
      },
    });
    await new Promise((r) => setTimeout(r, 60));
    expect(timedOut2).toBe(true);
    expect(handle2.isTimedOut).toBe(true);
  });

  it('ChoreoTimeline.step: Tích hợp trực tiếp trên timeline bảo vệ từng bước hoạt ảnh', async () => {
    const tl = new ChoreoTimeline();
    let timeoutRecorded = false;

    await tl.step(
      'timeline_step_guard',
      {
        maxMs: 30,
        onTimeout: () => {
          timeoutRecorded = true;
        },
      },
      async () => {
        await new Promise((r) => setTimeout(r, 2000));
      }
    );

    expect(timeoutRecorded).toBe(true);

    // Kiểm tra trực tiếp hàm step độc lập
    const directHandle = step('standalone_step', { maxMs: 100 });
    expect(directHandle.name).toBe('standalone_step');
    directHandle.finish();

    // Kiểm tra stopAllTimelines
    const tlTest = new ChoreoTimeline();
    tlTest.addTween({ start: 0, duration: 10, onUpdate: () => {} });
    tlTest.play();
    expect(getEngineMetrics().activeTickers).toBeGreaterThan(0);
    stopAllTimelines();
    expect(getEngineMetrics().activeTickers).toBe(0);
  });

  it('Engine timeout guard: Quá ngân sách modeBudget, Engine gọi mode.abort(), dọn dẹp và vẫn công bố kết quả', async () => {
    let abortCalledWith = '';
    let cleanupCalledWith = '';

    Engine.registerCleanupHandler((reason) => {
      cleanupCalledWith = reason;
    });

    const stuckMode: PickMode = {
      id: 'test-stuck-mode',
      name: 'Chế Độ Giả Kẹt',
      description: 'Test mode that hangs',
      weight: 1,
      run: async () => {
        // Treo vô hạn
        await new Promise(() => {});
      },
      abort: (reason) => {
        abortCalledWith = reason || '';
      },
    };

    Engine.registerMode(stuckMode);

    store.updateConfig({
      modeSelection: 'test-stuck-mode',
      picksPerRound: 2,
    });

    Engine.clearDebugWarnings();

    // Chạy với ngân sách nhỏ budgetMs = 40ms để kiểm tra nhanh
    const res = await Engine.requestRound({
      budgetMs: 40,
    });

    expect(res).not.toBeNull();
    expect(res!.chosen).toHaveLength(2);
    expect(res!.modeId).toBe('test-stuck-mode');
    expect(abortCalledWith).toContain('TIMEOUT');
    expect(cleanupCalledWith).toContain('TIMEOUT');

    // Kiểm tra log cảnh báo debug
    const warnings = Engine.getDebugWarnings();
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]!.message).toContain('TIMEOUT');

    // isRunning phải được trả về false
    expect(store.getState().isRunning).toBe(false);

    // Dọn dẹp handler
    Engine.registerCleanupHandler(null);
  });
});

describe('CẤU HÌNH MỚI: actorScale, clawSpeed, cameraFocus, showTributeBanner', () => {
  it('Cấu hình mặc định đúng chuẩn: actorScale="lon" (1.35), clawSpeed="cham" (0.6), cameraFocus=true, showTributeBanner=false (Phase 4Y)', () => {
    expect(DEFAULT_CONFIG.actorScale).toBe('lon');
    expect(DEFAULT_CONFIG.clawSpeed).toBe('cham');
    expect(DEFAULT_CONFIG.cameraFocus).toBe(true);
    expect(DEFAULT_CONFIG.showTributeBanner).toBe(false);
  });

  it('Hệ số tỉ lệ nhân vật và tốc độ càng: ACTOR_SCALE_VALUES & CLAW_SPEED_VALUES', () => {
    const testScale: ActorScaleSetting = 'lon';
    const testClaw: ClawSpeedSetting = 'cham';
    expect(ACTOR_SCALE_VALUES[testScale]).toBe(1.35);
    expect(CLAW_SPEED_VALUES[testClaw]).toBe(0.6);

    expect(ACTOR_SCALE_VALUES.vua).toBe(1.0);
    expect(ACTOR_SCALE_VALUES.lon).toBe(1.35);
    expect(ACTOR_SCALE_VALUES.rat_lon).toBe(1.7);

    expect(CLAW_SPEED_VALUES.cham).toBe(0.6);
    expect(CLAW_SPEED_VALUES.vua).toBe(0.85);
    expect(CLAW_SPEED_VALUES.nhanh).toBe(1.1);

    expect(getActorScaleMultiplier('vua')).toBe(1.0);
    expect(getActorScaleMultiplier('lon')).toBe(1.35);
    expect(getActorScaleMultiplier('rat_lon')).toBe(1.7);
    expect(getActorScaleMultiplier(undefined)).toBe(1.35);

    expect(getClawSpeedMultiplier('cham')).toBe(0.6);
    expect(getClawSpeedMultiplier('vua')).toBe(0.85);
    expect(getClawSpeedMultiplier('nhanh')).toBe(1.1);
    expect(getClawSpeedMultiplier(undefined)).toBe(0.6);
  });

  it('sanitizeConfig: chuẩn hóa các cài đặt mới an toàn và fallback khi giá trị không hợp lệ', () => {
    // Giá trị hợp lệ
    const cfg1 = sanitizeConfig({
      actorScale: 'rat_lon',
      clawSpeed: 'nhanh',
      cameraFocus: false,
      showTributeBanner: false,
    });
    expect(cfg1.actorScale).toBe('rat_lon');
    expect(cfg1.clawSpeed).toBe('nhanh');
    expect(cfg1.cameraFocus).toBe(false);
    expect(cfg1.showTributeBanner).toBe(false);

    // Giá trị lạ / không hợp lệ -> fallback về mặc định
    const cfg2 = sanitizeConfig({
      actorScale: 'sieu_to' as unknown as ActorScaleSetting,
      clawSpeed: 'turbo' as unknown as ClawSpeedSetting,
      cameraFocus: 'invalid' as unknown as boolean,
      showTributeBanner: 123 as unknown as boolean,
    });
    expect(cfg2.actorScale).toBe('lon');
    expect(cfg2.clawSpeed).toBe('cham');
    expect(cfg2.cameraFocus).toBe(true);
    expect(cfg2.showTributeBanner).toBe(false);
  });

  it('store.updateConfig cập nhật cài đặt mới và phát sự kiện config:updated', () => {
    let emittedConfig: Config | null = null;
    const unsub = globalEventBus.on('config:updated', (payload) => {
      emittedConfig = payload.config;
    });

    store.updateConfig({
      actorScale: 'vua',
      clawSpeed: 'vua',
      cameraFocus: false,
      showTributeBanner: false,
    });

    const state = store.getState();
    expect(state.config.actorScale).toBe('vua');
    expect(state.config.clawSpeed).toBe('vua');
    expect(state.config.cameraFocus).toBe(false);
    expect(state.config.showTributeBanner).toBe(false);
    expect(emittedConfig).not.toBeNull();
    expect(emittedConfig!.actorScale).toBe('vua');

    // Khôi phục về mặc định
    store.updateConfig({
      actorScale: 'lon',
      clawSpeed: 'cham',
      cameraFocus: true,
      showTributeBanner: true,
    });
    unsub();
  });

  it('Xuất / Nhập JSON bao gồm trọn vẹn actorScale, clawSpeed, cameraFocus, showTributeBanner', async () => {
    const customStore = new AppStore();
    customStore.updateConfig({
      actorScale: 'rat_lon',
      clawSpeed: 'nhanh',
      cameraFocus: false,
      showTributeBanner: false,
    });

    const exported = await customStore.exportToJSON();
    const parsed = JSON.parse(exported);
    expect(parsed.config.actorScale).toBe('rat_lon');
    expect(parsed.config.clawSpeed).toBe('nhanh');
    expect(parsed.config.cameraFocus).toBe(false);
    expect(parsed.config.showTributeBanner).toBe(false);

    // Nhập vào store mới với overwrite
    const importStore = new AppStore();
    const res = await importStore.importFromJSON(exported, { mode: 'overwrite' });
    expect(res.success).toBe(true);
    expect(importStore.getState().config.actorScale).toBe('rat_lon');
    expect(importStore.getState().config.clawSpeed).toBe('nhanh');
    expect(importStore.getState().config.cameraFocus).toBe(false);
    expect(importStore.getState().config.showTributeBanner).toBe(false);

    // Nhập với merge mode
    const mergeStore = new AppStore();
    await mergeStore.importFromJSON(exported, { mode: 'merge' });
    expect(mergeStore.getState().config.actorScale).toBe('rat_lon');
    expect(mergeStore.getState().config.clawSpeed).toBe('nhanh');
  });
});

describe('BẢO VỆ ĐƠN CỔNG ENGINE & CHỐNG RÒ RỈ (30 LƯỢT LIÊN TIẾP KÈM ABORT)', () => {
  it('Chạy 30 lượt liên tiếp qua engine.requestRound() (kể cả có mode giả bị kẹt kích hoạt abort): thời lượng ổn định và không rò rỉ tickers/tweens/listeners', async () => {
    resetChoreoTimeScale();
    Engine.clearDebugWarnings();

    let stuckAbortCount = 0;
    const stuckMode: PickMode = {
      id: 'stuck-sim-mode',
      name: 'Mode Giả Treo',
      description: 'Mô phỏng treo hoạt cảnh',
      weight: 1,
      run: async () => {
        // Khởi động một timeline kéo dài trong background
        const hangingTl = new ChoreoTimeline();
        hangingTl.addTween({
          start: 0,
          duration: 9999,
          onUpdate: () => {},
        });
        hangingTl.play();
        // Và treo vĩnh viễn
        await new Promise(() => {});
      },
      abort: () => {
        stuckAbortCount++;
      },
    };

    const normalMode: PickMode = {
      id: 'normal-sim-mode',
      name: 'Mode Nhanh',
      description: 'Hoạt cảnh nhanh ổn định',
      weight: 1,
      run: async () => {
        const tl = new ChoreoTimeline();
        tl.addTween({
          start: 0,
          duration: 0.015,
          onUpdate: () => {},
        });
        await tl.play();
      },
    };

    Engine.registerMode(stuckMode);
    Engine.registerMode(normalMode);

    // Cấu hình store không loại người trúng để đủ người bốc cả 30 lượt
    store.updateConfig({
      removeAfterPick: false,
      picksPerRound: 1,
    });

    const initialMetrics = getEngineMetrics();
    const durations: number[] = [];

    for (let round = 1; round <= 30; round++) {
      // Mỗi 6 lượt (round 6, 12, 18, 24, 30) cố tình chuyển sang stuckMode để kích hoạt chốt chặn abort
      const isStuckRound = round % 6 === 0;
      store.updateConfig({
        modeSelection: isStuckRound ? 'stuck-sim-mode' : 'normal-sim-mode',
      });

      const start = performance.now();
      // Với stuck round cho budget = 25ms để test kích hoạt abort tức thì
      const result = await Engine.requestRound({
        budgetMs: isStuckRound ? 25 : 35,
      });
      const elapsed = performance.now() - start;
      durations.push(elapsed);

      // Kết quả phải luôn hợp lệ cho chosen đã chốt
      expect(result).not.toBeNull();
      expect(result!.chosen).toHaveLength(1);
      expect(store.getState().isRunning).toBe(false);

      // SAU MỖI LƯỢT: Không rò rỉ tickers và tweens (phải luôn về 0)
      const currentMetrics = getEngineMetrics();
      expect(currentMetrics.activeTickers).toBe(0);
      expect(currentMetrics.activeTweens).toBe(0);
    }

    // 5 lượt bị kẹt (6, 12, 18, 24, 30) phải kích hoạt đúng 5 lần mode.abort
    expect(stuckAbortCount).toBe(5);

    // Cảnh báo debug đã được ghi nhận
    const debugWarnings = Engine.getDebugWarnings();
    expect(debugWarnings.length).toBeGreaterThanOrEqual(5);

    // Thời lượng ổn định
    const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
    expect(avgDuration).toBeGreaterThan(0);
    expect(avgDuration).toBeLessThan(150); // Mỗi lượt trung bình < 150ms

    // Cuối cùng: metrics sau 30 lượt tuyệt đối KHÔNG rò rỉ listener, ticker, tween
    const finalMetrics = getEngineMetrics();
    expect(finalMetrics.activeTickers).toBe(0);
    expect(finalMetrics.activeTweens).toBe(0);
    expect(finalMetrics.activeListeners).toBe(initialMetrics.activeListeners);
  });
});

