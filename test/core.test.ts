import { describe, it, expect, beforeEach } from 'vitest';
import { AppStore, DEFAULT_PERSONS } from '../src/core/store';
import { EventBus } from '../src/core/event-bus';
import { ModeRegistry } from '../src/modes/registry';
import type { PickMode } from '../src/modes/types';

describe('EventBus', () => {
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
});

describe('AppStore', () => {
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

  it('khởi tạo với danh sách mặc định', () => {
    const state = store.getState();
    expect(state.persons).toHaveLength(DEFAULT_PERSONS.length);
    expect(state.currentRound).toBe(1);
    expect(state.config.picksPerRound).toBe(1);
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

  it('nhập danh sách từ văn bản thuần chuẩn xác', () => {
    const text = `
      Linh Đan, nu
      Văn Toàn, nam
      Minh Anh
    `;
    const imported = store.importFromText(text);
    expect(imported).toHaveLength(3);
    expect(imported[0]!.name).toBe('Linh Đan');
    expect(imported[0]!.gender).toBe('nu');
    expect(imported[1]!.name).toBe('Văn Toàn');
    expect(imported[1]!.gender).toBe('nam');
    expect(imported[2]!.name).toBe('Minh Anh');
    expect(imported[2]!.gender).toBe('khac');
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
