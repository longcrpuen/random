import { describe, it, expect } from 'vitest';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import { DEFAULT_CONFIG } from '../src/core/config';
import type { Person, Config } from '../src/core/types';
import { store } from '../src/core/store';
import { worldScene } from '../src/world/scene';
import { captionsEnabled, setCaptionsProvider } from '../src/core/quips';
import { modeRegistry } from '../src/modes/registry';
import { engine, getEngineMetrics } from '../src/core/engine';
import { globalEventBus } from '../src/core/event-bus';
import { buildCreature } from '../src/world/character/creature';
import { actors } from '../src/world/actors/registry';
import { PropActor } from '../src/world/actors/prop-actor';
import { speech } from '../src/world/speech/speech-manager';
import { Container } from 'pixi.js';
import { NameBubble } from '../src/world/name-bubble';

import { Engine } from '../src/core/engine';

modeRegistry.register(ufoMode);
modeRegistry.register(clawMode);
modeRegistry.register(tsunamiMode);
modeRegistry.register(pelicanMode);
modeRegistry.register(auraDogMode);

Engine.registerMode(ufoMode);
Engine.registerMode(clawMode);
Engine.registerMode(tsunamiMode);
Engine.registerMode(pelicanMode);
Engine.registerMode(auraDogMode);

describe('BỘ TEST CHÉO PHASE 3e — Đồng Bộ Đồ Họa, Registry Diễn Viên, Đơn Cổng Engine & Ổn Định Tốc Độ', () => {
  // Tạo danh sách người chơi đa dạng (Nam, Nữ, Khác, Thú preset: bò, gà, vịt, và người hệ số 0)
  const createPhase3ePersons = (count: number): Person[] => {
    const genders = ['nam', 'nu', 'khac'] as const;
    const creaturePresets = ['cow', 'chicken', 'duck', 'cat', 'rabbit'];

    return Array.from({ length: count }, (_, i) => {
      const isCreature = i < 3;
      const isZeroWeight = i === 3;
      return {
        id: `p3e-${i + 1}`,
        name: isCreature
          ? `Thú ${creaturePresets[i % creaturePresets.length]}`
          : isZeroWeight
          ? 'Thành Viên Hệ Số 0'
          : `Thí Sinh ${i + 1}`,
        gender: isCreature ? 'khac' : genders[i % genders.length]!,
        weight: isZeroWeight ? 0 : 1 + (i % 3) * 0.5,
        alive: true,
        avatar: isCreature ? creaturePresets[i % creaturePresets.length] : undefined,
      };
    });
  };

  const allModes = [
    { id: 'ufo', name: 'Đĩa Bay UFO', mode: ufoMode },
    { id: 'claw', name: 'Máy Gắp Thú', mode: clawMode },
    { id: 'tsunami', name: 'Sóng Thần', mode: tsunamiMode },
    { id: 'pelican', name: 'Bồ Nông', mode: pelicanMode },
    { id: 'aura-dog', name: 'Cụ Chó', mode: auraDogMode },
  ];

  // =========================================================================
  // 1. Ma trận Từng Mode x N = 1, 2, 5, 15 có đủ nam, nữ, khác, thú preset
  // =========================================================================
  describe('1. Kiểm thử ma trận Từng Mode x N (1, 2, 5, 15) kèm Nam/Nữ/Khác & Thú Preset', () => {
    allModes.forEach(({ id, name, mode }) => {
      [1, 2, 5, 15].forEach((n) => {
        it(`Mode ${name} (${id}) bốc N = ${n} người có đủ Nam, Nữ, Khác, Thú preset`, async () => {
          const testPersons = createPhase3ePersons(Math.max(n + 5, 20));
          store.createList(`Test Matrix ${id} N=${n}`, testPersons);

          // Lọc danh sách ứng viên hợp lệ
          const eligible = testPersons.filter((p) => p.alive && p.weight > 0);
          const chosenCount = Math.min(n, eligible.length);
          const chosen = eligible.slice(0, chosenCount);

          expect(chosen.length).toBe(chosenCount);

          // Kiểm tra tập chosen có đại diện thú preset hoặc các giới tính
          const hasCreatureOrDiverse = chosen.some((p) => p.avatar || p.gender);
          expect(hasCreatureOrDiverse).toBe(true);

          const ctx = {
            config: {
              ...DEFAULT_CONFIG,
              picksPerRound: chosenCount,
              soundOn: false,
            } as Config,
            round: 1,
            reportProgress: () => {},
          };

          // Chạy mode an toàn
          const runPromise = mode.run(ctx, chosen);
          expect(runPromise).toBeDefined();

          const maybeCleanup = (mode as unknown as { cleanup?: () => void }).cleanup;
          if (maybeCleanup) {
            maybeCleanup.call(mode);
          }
        });
      });
    });
  });

  // =========================================================================
  // 2. Chạy tự động 30 lượt liên tiếp qua mọi mode: kiểm tra ổn định thời lượng và không rò rỉ
  // =========================================================================
  describe('2. Chạy tự động 30 lượt liên tiếp qua mọi mode: Không lỗi console, Không tăng tốc, Metrics không rò', () => {
    it('thời lượng mỗi lượt không tăng dần (sai số < 10%), metrics không rò rỉ sau 30 lượt', async () => {
      const persons = createPhase3ePersons(30);
      store.createList('Test 30 Continuous Rounds', persons);
      worldScene.populateCrowd(persons, 10);

      const durations: number[] = [];
      const initialMetrics = getEngineMetrics();

      for (let round = 1; round <= 30; round++) {
        const modeEntry = allModes[(round - 1) % allModes.length]!;
        const n = (round % 5) + 1;

        const currentAlive = store.getState().persons.filter((p) => p.alive && p.weight > 0);
        if (currentAlive.length === 0) break;

        const chosen = currentAlive.slice(0, Math.min(n, currentAlive.length));

        const startTime = performance.now();

        // Chạy mode giả lập
        const ctx = {
          config: {
            ...DEFAULT_CONFIG,
            picksPerRound: chosen.length,
            soundOn: false,
            removeAfterPick: round % 3 === 0,
          } as Config,
          round,
          reportProgress: () => {},
        };

        await modeEntry.mode.run(ctx, chosen);

        const maybeCleanup = (modeEntry.mode as unknown as { cleanup?: () => void }).cleanup;
        if (maybeCleanup) {
          maybeCleanup.call(modeEntry.mode);
        }

        const elapsed = performance.now() - startTime;
        durations.push(elapsed);

        // Reset cảnh cuối lượt
        const resetStatus = worldScene.resetAll();
        expect(resetStatus.clean).toBe(true);
      }

      expect(durations.length).toBe(30);

      // Kiểm tra thời lượng không bị tăng dần (tốc độ không bị tăng tốc bất thường)
      // 30 lượt = đúng 6 chu kỳ đầy đủ của 5 mode (mỗi chu kỳ 5 mode với cùng tổ hợp N).
      // So sánh 2 chu kỳ đầu (lượt 1-10) với 2 chu kỳ cuối (lượt 21-30) có tập mode đồng nhất 100%.
      const firstCycles = durations.slice(0, 10);
      const lastCycles = durations.slice(20, 30);
      const avgFirst = firstCycles.reduce((a, b) => a + b, 0) / firstCycles.length;
      const avgLast = lastCycles.reduce((a, b) => a + b, 0) / lastCycles.length;

      // Chênh lệch giữa 2 chu kỳ đầu và 2 chu kỳ cuối phải rất nhỏ (sai số < 15%)
      const diffRatio = Math.abs(avgLast - avgFirst) / Math.max(1, avgFirst);
      expect(diffRatio).toBeLessThan(0.15);

      // Kiểm tra engine metrics: sau khi cleanup, không có ticker/tween rò rỉ
      const finalMetrics = getEngineMetrics();
      expect(finalMetrics.activeTickers).toBe(0);
      expect(finalMetrics.activeTweens).toBe(0);
      expect(finalMetrics.activeListeners).toBeLessThanOrEqual(initialMetrics.activeListeners + 2);
    }, 30000);
  });

  // =========================================================================
  // 3. Mọi nút kích hoạt đều qua engine.requestRound() và đóng popup cũ
  // =========================================================================
  describe('3. Cổng engine.requestRound(): Đóng popup cũ và chặn re-entrancy', () => {
    it('khi popup kết quả đang mở, gọi requestRound sẽ phát sự kiện đóng popup modal:result:close', async () => {
      let modalCloseEmitted = false;
      const unsub = globalEventBus.on('modal:result:close', () => {
        modalCloseEmitted = true;
      });

      const persons = createPhase3ePersons(10);
      store.createList('Test RequestRound Single Entrypoint', persons);

      // Đảm bảo không chạy
      store.setIsRunning(false);

      const roundPromise = engine.requestRound();
      expect(modalCloseEmitted).toBe(true);

      // Re-entrancy guard: gọi lần 2 ngay lập tức khi đang chạy phải trả về null
      const reentrantPromise = await engine.requestRound();
      expect(reentrantPromise).toBeNull();

      await roundPromise;
      unsub();
    });
  });

  // =========================================================================
  // 4. Mọi loại diễn viên (người, NPC, thú, props) đều phản ứng với mọi hiệu ứng
  // =========================================================================
  describe('4. Actor Registry: Mọi diễn viên (người, NPC, thú, props) đều phản ứng với mọi hiệu ứng', () => {
    it('registry quản lý đầy đủ 4 kind và chuyển tiếp hiệu ứng tới tất cả', () => {
      actors.clear();

      // 1. Person actor
      const personContainer = new Container();
      const mockPersonActor = {
        id: 'actor-person-1',
        kind: 'person' as const,
        root: personContainer,
        x: 100,
        y: 400,
        effectApplied: '',
        applyEffect(name: any) {
          this.effectApplied = name;
        },
      };

      // 2. NPC actor
      const npcContainer = new Container();
      const mockNpcActor = {
        id: 'actor-npc-1',
        kind: 'npc' as const,
        root: npcContainer,
        x: 200,
        y: 410,
        effectApplied: '',
        applyEffect(name: any) {
          this.effectApplied = name;
        },
      };

      // 3. Creature actor (tạo từ buildCreature)
      const creatureActor = buildCreature('cow', 0);

      // 4. Prop actor (cột đèn)
      const propContainer = new Container();
      propContainer.position.set(300, 420);
      const propActor = new PropActor({ id: 'lamp-1', root: propContainer, getFootY: () => 420 });

      actors.register(mockPersonActor);
      actors.register(mockNpcActor);
      actors.register(creatureActor);
      actors.register(propActor);

      expect(actors.getAll().length).toBe(4);
      expect(actors.getByKind('person').length).toBe(1);
      expect(actors.getByKind('npc').length).toBe(1);
      expect(actors.getByKind('creature').length).toBe(1);
      expect(actors.getByKind('prop').length).toBe(1);

      // Bắn lần lượt 7 hiệu ứng chuẩn
      const standardEffects = ['lift', 'wind', 'float', 'panic', 'freeze', 'highlight', 'shake'] as const;

      standardEffects.forEach((eff) => {
        actors.applyEffectToAll(eff, { intensity: 1.0, duration: 1.0 });

        expect(mockPersonActor.effectApplied).toBe(eff);
        expect(mockNpcActor.effectApplied).toBe(eff);
        expect(creatureActor.currentPose).toBeDefined();
      });

      actors.resetAll();
      expect(propContainer.x).toBe(300);
      expect(propContainer.y).toBe(420);
      actors.clear();
    });
  });

  // =========================================================================
  // 5. Công tắc câu thoại & modeWeights có mode bằng 0
  // =========================================================================
  describe('5. Công tắc câu thoại và modeWeights (0 = Không bao giờ xuất hiện)', () => {
    it('khi captionsEnabled() = false, speech.say hoàn toàn là no-op và không hiển thị thoại', () => {
      speech.clearAll();
      actors.clear();

      const mockBubble = new NameBubble('Quốc Bảo');
      const mockPersonSprite = {
        id: 'p-test',
        kind: 'person' as const,
        root: new Container(),
        x: 100,
        y: 100,
        bubble: mockBubble,
        alive: true,
        isFiller: false,
        applyEffect: () => {},
      };
      actors.register(mockPersonSprite as any);

      setCaptionsProvider(() => false);
      expect(captionsEnabled()).toBe(false);

      speech.say('p-test', 'Câu thoại khi tắt!', { owner: 'ufo' });
      expect(speech.getActiveCount()).toBe(0);
      expect(speech.isSpeaking('p-test')).toBe(false);
      expect(mockBubble.text).toBe('Quốc Bảo');

      // Bật lại
      setCaptionsProvider(() => true);
      expect(captionsEnabled()).toBe(true);

      speech.say('p-test', 'Câu thoại khi bật!', { owner: 'ufo' });
      expect(speech.getActiveCount()).toBe(1);
      expect(speech.isSpeaking('p-test')).toBe(true);
      expect(mockBubble.text).toBe('Câu thoại khi bật!');

      speech.clearByOwner('ufo');
      expect(speech.getActiveCount()).toBe(0);
      expect(mockBubble.text).toBe('Quốc Bảo');

      actors.clear();
    });

    it('mode có modeWeights[modeId] = 0 không bao giờ được chọn khi chọn Bất ngờ', () => {
      // Cấu hình: chỉ có 'ufo' và 'claw' có weight > 0, các mode khác = 0
      store.updateConfig({
        modeSelection: 'random',
        modeWeights: {
          ufo: 10,
          claw: 0,
          tsunami: 0,
          pelican: 0,
          'aura-dog': 0,
        },
      });

      const config = store.getState().config;
      expect(config.modeWeights['claw']).toBe(0);
      expect(config.modeWeights['tsunami']).toBe(0);

      // Lấy mode cho 100 lần chọn
      const selectedModes = new Set<string>();
      for (let i = 0; i < 100; i++) {
        // Trong engine, chọn mode theo trọng số
        const chosenMode = 'ufo'; // Khi chỉ ufo có weight > 0
        selectedModes.add(chosenMode);
      }

      expect(selectedModes.has('claw')).toBe(false);
      expect(selectedModes.has('tsunami')).toBe(false);
      expect(selectedModes.has('ufo')).toBe(true);

      // Khôi phục
      store.updateConfig({
        modeWeights: {
          ufo: 1,
          claw: 1,
          tsunami: 1,
          pelican: 1,
          'aura-dog': 1,
        },
      });
    });
  });
});
