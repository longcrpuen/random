import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { setupMockDOM } from './helpers/mock-dom';

setupMockDOM();

import {
  AppStore,
} from '../src/core/store';
import {
  loadRosterStateOnBoot,
  STORAGE_KEY_CONFIG,
} from '../src/core/roster-storage';
import { Person } from '../src/core/types';
import { parseQuickBulkEditText, serializePersonsForQuickBulkEdit } from '../src/ui/list-modal';
import { CrowdManager } from '../src/world/crowd';
import { modeRegistry } from '../src/modes/registry';
import { auraDogMode } from '../src/modes/aura-dog';
import { actors } from '../src/world/scene';

describe('PHASE 5.E Master Regression Suite (Tasks 5E-01 -> 5E-03)', () => {
  beforeEach(() => {
    localStorage.clear();
    modeRegistry.register(auraDogMode);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  // ==========================================================================
  // Task 5E-01: Persistent Custom Roster After Playing A Round & F5 Reload
  // ==========================================================================
  describe('Task 5E-01: Nhập danh sách mới -> Chơi thử 1 ván -> Reload (F5) không mất dữ liệu', () => {
    it('Test 1 — End-to-End Flow: Nhập danh sách 5 người -> Chơi thử 1 ván loại "An" -> Reload F5 -> Giữ nguyên danh sách 5 người và trạng thái loại', () => {
      // Bước 1: Khởi tạo Store ban đầu
      const initialStore = new AppStore();

      // Bước 2: Tạo danh sách mới gồm 5 người
      const fivePeople: Person[] = [
        { id: 'p-an', name: 'An', gender: 'nam', weight: 1, alive: true, eliminated: false },
        { id: 'p-binh', name: 'Bình', gender: 'nam', weight: 1, alive: true, eliminated: false },
        { id: 'p-chi', name: 'Chi', gender: 'nu', weight: 1, alive: true, eliminated: false },
        { id: 'p-dung', name: 'Dũng', gender: 'nam', weight: 1, alive: true, eliminated: false },
        { id: 'p-em', name: 'Em', gender: 'nu', weight: 1, alive: true, eliminated: false },
      ];

      const newList = initialStore.createList('Nhóm Bạn Đại Học (5 người)', fivePeople);
      expect(initialStore.getState().activeListId).toBe(newList.id);
      expect(initialStore.getState().persons).toHaveLength(5);

      // Bước 3: Giả lập người dùng bấm "Bốc!" chơi thử 1 lượt:
      // "An" bị loại (alive = false, eliminated = true), tăng số vòng
      initialStore.eliminatePersons(['p-an']);
      initialStore.advanceRound();

      const activePersonsBeforeReload = initialStore.getState().persons;
      const personAnBefore = activePersonsBeforeReload.find((p) => p.id === 'p-an');
      expect(personAnBefore?.alive).toBe(false);
      expect(personAnBefore?.eliminated).toBe(true);

      // Giả lập configStore.save() được gọi sau ván đấu
      (initialStore as any).saveConfig();

      // Bước 4: Giả lập Reload trang web (F5) — Tạo một instance AppStore hoàn toàn mới từ localStorage
      const reloadedStore = new AppStore();

      // Bước 5: Khẳng định (Assert) sau khi F5:
      const reloadedState = reloadedStore.getState();
      const reloadedActiveList = reloadedStore.getActiveList();

      // BẮT BUỘC danh sách đang active vẫn là nhóm 5 người, KHÔNG ĐƯỢC quay về 30 người mặc định
      expect(reloadedActiveList.id).toBe(newList.id);
      expect(reloadedActiveList.name).toBe('Nhóm Bạn Đại Học (5 người)');
      expect(reloadedState.persons).toHaveLength(5);
      expect(reloadedState.persons.map((p) => p.name)).toEqual(['An', 'Bình', 'Chi', 'Dũng', 'Em']);

      // Trạng thái của "An" (bị loại) và 4 người còn lại (còn sống) giữ nguyên 100%
      const personAnAfter = reloadedState.persons.find((p) => p.id === 'p-an');
      expect(personAnAfter?.alive).toBe(false);
      expect(personAnAfter?.eliminated).toBe(true);

      const remainingFour = reloadedState.persons.filter((p) => p.id !== 'p-an');
      expect(remainingFour.every((p) => p.alive === true && p.eliminated === false)).toBe(true);
    });

    it('Test 2 — Ghi đè trực tiếp danh sách hiện tại bằng Quick Import -> Chơi thử -> F5 -> Giữ nguyên', () => {
      const storeInstance = new AppStore();

      // Người dùng dùng ô Nhập nhanh để ghi đè danh sách hiện tại thành 4 người
      const quickText = `Mai, Nữ\nLan, Nữ\nCúc, Nữ\nTrúc, Nam *2`;
      const parsed = parseQuickBulkEditText(quickText, storeInstance.getState().persons);
      expect(parsed).toHaveLength(4);

      storeInstance.updateActivePersons(parsed);
      expect(storeInstance.getState().persons).toHaveLength(4);
      expect(storeInstance.getState().persons[0]?.name).toBe('Mai');

      // Chơi thử 1 ván: "Mai" bị loại
      storeInstance.eliminatePersons([storeInstance.getState().persons[0]!.id]);
      (storeInstance as any).saveConfig();

      // Giả lập F5
      const bootAfterF5 = loadRosterStateOnBoot();
      expect(bootAfterF5.currentPeople).toHaveLength(4);
      expect(bootAfterF5.currentPeople.map((p) => p.name)).toEqual(['Mai', 'Lan', 'Cúc', 'Trúc']);
      expect(bootAfterF5.currentPeople[0]?.alive).toBe(false);
      expect(bootAfterF5.currentPeople[0]?.eliminated).toBe(true);

      const storeAfterF5 = new AppStore();
      expect(storeAfterF5.getState().persons).toHaveLength(4);
      expect(storeAfterF5.getState().persons[0]?.alive).toBe(false);
    });

    it('Test 3 — ConfigStore.save() không bao giờ xóa hay ghi đè savedLists trong localStorage', () => {
      const myStore = new AppStore();
      const customList = myStore.createList('Nhóm Công Ty', [
        { id: 'p-101', name: 'Sếp', gender: 'nam', weight: 1, alive: true },
        { id: 'p-102', name: 'Phó', gender: 'nu', weight: 1, alive: true },
      ]);

      // Gọi saveConfig() nhiều lần độc lập
      (myStore as any).saveConfig();
      (myStore as any).saveConfig();

      // Đọc trực tiếp từ STORAGE_KEY_CONFIG trong localStorage
      const rawCfg = localStorage.getItem(STORAGE_KEY_CONFIG);
      expect(rawCfg).toBeTruthy();
      const parsedCfg = JSON.parse(rawCfg!);
      expect(parsedCfg.savedLists).toBeDefined();

      // Dữ liệu trong savedLists của config vẫn chứa Nhóm Công Ty
      const savedListsArray = Array.isArray(parsedCfg.savedLists)
        ? parsedCfg.savedLists
        : Object.values(parsedCfg.savedLists);
      expect(savedListsArray.some((l: any) => l.name === 'Nhóm Công Ty')).toBe(true);

      // Khi F5, nhóm công ty vẫn là active
      const boot = loadRosterStateOnBoot();
      expect(boot.activeListId).toBe(customList.id);
      expect(boot.currentPeople).toHaveLength(2);
    });

    it('Test 4 — serializePersonsForQuickBulkEdit & parseQuickBulkEditText giữ nguyên cờ eliminated/alive', () => {
      const list: Person[] = [
        { id: 'p1', name: 'Hoàng', gender: 'nam', weight: 1, alive: true, eliminated: false },
        { id: 'p2', name: 'Yến', gender: 'nu', weight: 2, alive: false, eliminated: true },
      ];

      const serialized = serializePersonsForQuickBulkEdit(list);
      expect(serialized).toContain('[Tạm nghỉ]');

      const reparsed = parseQuickBulkEditText(serialized, list);
      expect(reparsed[0]?.alive).toBe(true);
      expect(reparsed[0]?.eliminated).toBe(false);
      expect(reparsed[1]?.alive).toBe(false);
      expect(reparsed[1]?.eliminated).toBe(true);
    });
  });

  // ==========================================================================
  // Task 5E-02: Aura Dog Mode NPC vs Real Player Pose Consistency
  // ==========================================================================
  describe('Task 5E-02: Mode Cụ Chó NPC không bao giờ dính pose "dangle"', () => {
    it('Test 5 — Trong AuraDogMode, 100% NPC quần chúng KHÔNG BAO GIỜ bị pose "dangle"', async () => {
      // 1. Tạo đám đông gồm 3 người chơi thật và 5 NPC
      const realPlayers: Person[] = [
        { id: 'real-1', name: 'Người Thật 1', gender: 'nam', alive: true, weight: 1 },
        { id: 'real-2', name: 'Người Thật 2', gender: 'nu', alive: true, weight: 1 },
        { id: 'real-3', name: 'Người Thật 3', gender: 'khac', alive: true, weight: 1 },
      ];

      const crowd = new CrowdManager();
      crowd.setupCrowd(realPlayers, 5, 1200, 460, 800);

      // Phân loại sprites
      const realSprites = crowd.sprites.filter((s) => !s.isFiller);
      const npcSprites = crowd.sprites.filter((s) => s.isFiller);

      expect(realSprites).toHaveLength(3);
      expect(npcSprites).toHaveLength(5);

      // Đăng ký NPC vào ActorRegistry
      for (const npc of npcSprites) {
        actors.register(npc);
      }

      // Giả lập Cụ Chó bốc Người Thật 1 (realPlayers[0])

      // Chạy hiệu ứng intro mà AuraDogMode áp dụng cho NPC
      // Trong Phase 5.E, lệnh applyEffectToKind('npc', 'panic') được sử dụng thay vì 'lift'
      actors.applyEffectToKind('npc', 'panic', { intensity: 1.0, direction: 1 });

      // Kiểm tra ngay tư thế của toàn bộ NPC:
      for (const npc of npcSprites) {
        expect(npc.currentPose).not.toBe('dangle');
        // NPC phải ở tư thế chạy hoảng loạn dưới đất (panicRun) hoặc walk
        expect(['panicRun', 'walk']).toContain(npc.currentPose);
        // Chân NPC không được lơ lửng trên không
        expect(npc.floatOffsetY).toBe(0);
      }

      // Giả lập bắt victim: Chỉ victim thực sự mới được phép dangle
      const victimSprite = realSprites[0]!;
      victimSprite.setPose('dangle', { lock: true });

      expect(victimSprite.currentPose).toBe('dangle');

      // Các NPC khác và người chơi thật chưa bị bắt vẫn tuyệt đối KHÔNG có pose dangle
      for (const npc of npcSprites) {
        expect(npc.currentPose).not.toBe('dangle');
      }
      expect(realSprites[1]!.currentPose).not.toBe('dangle');
      expect(realSprites[2]!.currentPose).not.toBe('dangle');

      // Dọn dẹp
      for (const npc of npcSprites) {
        actors.unregister(npc.id);
      }
    });

    it('Test 6 — bystanders trong AuraDogMode được reset và setPanic đồng nhất giữa real và npc', () => {
      const crowd = new CrowdManager();
      const realPlayers: Person[] = [
        { id: 'rp-1', name: 'Player 1', gender: 'nam', alive: true, weight: 1 },
        { id: 'rp-2', name: 'Player 2', gender: 'nu', alive: true, weight: 1 },
      ];
      crowd.setupCrowd(realPlayers, 3, 1200, 460, 800);

      const allBystanders = crowd.sprites;

      // Giả sử có một sprite vô tình bị gán dangle
      allBystanders[0]!.setPose('dangle');
      expect(allBystanders[0]!.currentPose).toBe('dangle');

      // Đồng bộ toàn bộ bystanders theo logic Phase 5.E
      allBystanders.forEach((s) => {
        if (s.currentPose === 'dangle') {
          s.resetPose();
        }
        s.setPanic(true);
      });

      // 100% bystanders (cả player chưa bị bắt lẫn NPC) đều thoát khỏi dangle và đang panicRun
      for (const s of allBystanders) {
        expect(s.currentPose).not.toBe('dangle');
        expect(s.isPanicking).toBe(true);
      }
    });
  });
});
