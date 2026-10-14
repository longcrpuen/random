import { describe, it, expect, beforeEach } from 'vitest';
import { AppStore } from '../src/core/store';
import { pickRandomPersons } from '../src/core/rng';
import { getRandomQuip, DEFAULT_QUIPS } from '../src/core/quips';
import type { Person, PickResult } from '../src/core/types';

describe('Phase 2 — Trình Quản Lý Danh Sách & Undo', () => {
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

  it('1. Quản lý nhiều danh sách: tạo mới, đổi tên, chuyển đổi và xóa', () => {
    expect(store.getState().lists).toHaveLength(1);
    const initialListId = store.getState().activeListId;

    // Tạo danh sách mới
    const customPersons: Person[] = [
      { id: 'cp-1', name: 'Bò Sữa', gender: 'khac', weight: 1, alive: true },
      { id: 'cp-2', name: 'Mèo Mun', gender: 'nu', weight: 1, alive: true },
    ];
    const newList = store.createList('Nhóm Thú Cưng', customPersons);
    expect(store.getState().lists).toHaveLength(2);
    expect(store.getState().activeListId).toBe(newList.id);
    expect(store.getState().persons).toHaveLength(2);

    // Đổi tên danh sách
    store.renameList(newList.id, 'Nông Trại Vui Vẻ');
    expect(store.getActiveList().name).toBe('Nông Trại Vui Vẻ');

    // Chuyển đổi lại danh sách ban đầu
    store.setActiveList(initialListId);
    expect(store.getState().activeListId).toBe(initialListId);
    expect(store.getState().persons.length).toBeGreaterThan(2);

    // Xóa danh sách mới
    const deleted = store.deleteList(newList.id);
    expect(deleted).toBe(true);
    expect(store.getState().lists).toHaveLength(1);
  });

  it('2. Nhập văn bản nhiều dòng đúng format và phân loại giới tính', () => {
    const text = `
      Ngọc Mai, nu
      Hoàng Nam, nam
      Bò Sữa, khac
      Bạn Ẩn Danh
    `;
    const parsed = store.parseTextToPersons(text);
    expect(parsed).toHaveLength(4);
    expect(parsed[0]!.name).toBe('Ngọc Mai');
    expect(parsed[0]!.gender).toBe('nu');
    expect(parsed[1]!.name).toBe('Hoàng Nam');
    expect(parsed[1]!.gender).toBe('nam');
    expect(parsed[2]!.name).toBe('Bò Sữa');
    expect(parsed[2]!.gender).toBe('khac');
    expect(parsed[3]!.name).toBe('Bạn Ẩn Danh');
    expect(parsed[3]!.gender).toBe('khac');
  });

  it('3. Hoàn tác (Undo) khôi phục chính xác trạng thái người bị loại và lùi vòng', () => {
    const p1 = store.getState().persons[0]!;
    const p2 = store.getState().persons[1]!;

    // Mô phỏng vòng 1 bốc p1 và p2
    store.eliminatePersons([p1.id, p2.id]);
    const result: PickResult = {
      round: 1,
      modeId: 'placeholder',
      modeName: 'Mẫu',
      chosen: [p1, p2],
      quips: { [p1.id]: 'Bị hút mất!', [p2.id]: 'Lạc trôi!' },
      timestamp: Date.now(),
    };
    store.addHistory(result);
    store.advanceRound();

    expect(store.getState().currentRound).toBe(2);
    expect(store.getState().persons.find((p) => p.id === p1.id)?.alive).toBe(false);
    expect(store.getState().persons.find((p) => p.id === p2.id)?.alive).toBe(false);

    // Kích hoạt Undo
    const undone = store.undoLastRound();
    expect(undone).toBe(true);
    expect(store.getState().currentRound).toBe(1);
    expect(store.getState().history).toHaveLength(0);
    expect(store.getState().persons.find((p) => p.id === p1.id)?.alive).toBe(true);
    expect(store.getState().persons.find((p) => p.id === p2.id)?.alive).toBe(true);
  });

  it('4. picksPerRound thực sự đi qua Engine và bị giới hạn bởi số người còn lại', () => {
    const mockPool: Person[] = [
      { id: '1', name: 'A', gender: 'nu', weight: 1, alive: true },
      { id: '2', name: 'B', gender: 'nam', weight: 1, alive: true },
      { id: '3', name: 'C', gender: 'khac', weight: 1, alive: true },
      { id: '4', name: 'D', gender: 'nu', weight: 1, alive: false }, // Đã bị loại
    ];

    // Cấu hình yêu cầu 10 người, nhưng pool chỉ có 3 người alive
    const chosen = pickRandomPersons(mockPool, 10);
    expect(chosen).toHaveLength(3);
    expect(chosen.every((p) => p.alive)).toBe(true);

    // Cấu hình yêu cầu 2 người
    const chosen2 = pickRandomPersons(mockPool, 2);
    expect(chosen2).toHaveLength(2);

    // Khi tất cả đều bị loại
    const deadPool = mockPool.map((p) => ({ ...p, alive: false }));
    expect(pickRandomPersons(deadPool, 5)).toHaveLength(0);
  });

  it('5. Quips ngẫu nhiên trả về câu thoại tiếng Việt hợp lệ', () => {
    const quip = getRandomQuip(DEFAULT_QUIPS);
    expect(DEFAULT_QUIPS).toContain(quip);
    expect(quip.length).toBeGreaterThan(5);
  });

  it('6. Cấu hình được lưu vào localStorage và khôi phục nguyên vẹn sau khi F5', () => {
    // Thay đổi cấu hình
    store.updateConfig({
      picksPerRound: 5,
      removeAfterPick: true,
      fillerCount: 25,
      dramaLevel: 'cao',
      clothingGagAllowed: false,
      soundOn: false,
      reducedEffects: true,
    });

    // Mô phỏng khởi động lại ứng dụng (F5)
    const newStore = new AppStore();
    const loadedConfig = newStore.getState().config;

    expect(loadedConfig.picksPerRound).toBe(5);
    expect(loadedConfig.removeAfterPick).toBe(true);
    expect(loadedConfig.fillerCount).toBe(25);
    expect(loadedConfig.dramaLevel).toBe('cao');
    expect(loadedConfig.clothingGagAllowed).toBe(false);
    expect(loadedConfig.soundOn).toBe(false);
    expect(loadedConfig.reducedEffects).toBe(true);
  });

  it('7. Cập nhật thành viên kích hoạt lưu trữ và đồng bộ hóa danh sách', () => {
    const activePersons = store.getState().persons;
    const target = activePersons[0]!;

    // Cập nhật tên thành viên
    store.updatePerson(target.id, { name: 'Bò Sữa Siêu Đẳng', weight: 3 });
    const updated = store.getState().persons.find((p) => p.id === target.id);
    expect(updated?.name).toBe('Bò Sữa Siêu Đẳng');
    expect(updated?.weight).toBe(3);

    // Xóa thành viên
    const initialCount = store.getState().persons.length;
    store.deletePerson(target.id);
    expect(store.getState().persons.length).toBe(initialCount - 1);
    expect(store.getState().persons.some((p) => p.id === target.id)).toBe(false);

    // Thêm thành viên mới
    const newAdded = store.addPerson({
      name: 'Con Bò Vàng',
      gender: 'khac',
      weight: 2,
      alive: true,
    });
    expect(store.getState().persons.some((p) => p.id === newAdded.id)).toBe(true);
  });
});
