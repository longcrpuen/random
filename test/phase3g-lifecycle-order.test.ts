import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Engine } from '../src/core/engine';
import { store } from '../src/core/store';
import { globalEventBus } from '../src/core/event-bus';
import { modeRegistry } from '../src/modes/registry';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';
import { getActiveTimelineCount, getActiveTweensCount } from '../src/core/choreo';
import type { Person } from '../src/core/types';

describe('PHASE 3g — MỤC 1.1, 1.2, 1.3: HỢP ĐỒNG VÒNG ĐỜI & THỨ TỰ SỰ KIỆN', () => {
  const modes = [
    { id: 'ufo', instance: ufoMode },
    { id: 'claw', instance: clawMode },
    { id: 'tsunami', instance: tsunamiMode },
    { id: 'pelican', instance: pelicanMode },
    { id: 'aura-dog', instance: auraDogMode },
  ];

  beforeEach(() => {
    modeRegistry.clear();
    modes.forEach((m) => modeRegistry.register(m.instance));
    store.reviveAll();
  });

  afterEach(() => {
    globalEventBus.clear();
  });

  for (const { id, instance } of modes) {
    for (const N of [1, 2, 5, 15]) {
      it(`Khẳng định thứ tự intro < action < outro < result:show và 0 timeout cho Mode "${instance.name}" với N = ${N}`, async () => {
        const events: Array<{ name: string; time: number }> = [];
        let timeoutTriggered = false;

        const unsubTimeout = globalEventBus.on('round:timeout', () => {
          timeoutTriggered = true;
        });

        const unsubProgress = globalEventBus.on('mode:progress', ({ phase }) => {
          events.push({ name: `progress:${phase}`, time: performance.now() });
        });

        let tweensAtResultShow = -1;
        let tickersAtResultShow = -1;

        const unsubResultShow = globalEventBus.on('modal:result:show', () => {
          events.push({ name: 'result:show', time: performance.now() });
          tweensAtResultShow = getActiveTweensCount();
          tickersAtResultShow = getActiveTimelineCount();
        });

        const unsubRoundEnd = globalEventBus.on('round:end', () => {
          events.push({ name: 'round:end', time: performance.now() });
        });

        // Đảm bảo có đủ N người
        const persons: Person[] = [];
        for (let i = 1; i <= Math.max(30, N + 5); i++) {
          persons.push({
            id: `person-${i}`,
            name: `Người Chơi ${i}`,
            gender: i % 2 === 0 ? 'nu' : 'nam',
            weight: 1,
            alive: true,
          });
        }
        store.importPersons(
          persons.map((p) => `${p.name}, ${p.gender}`).join('\n'),
          true
        );

        store.updateConfig({
          modeSelection: id,
          picksPerRound: N,
          removeAfterPick: false,
          cameraFocus: false, // tắt zoom trong test
          reducedEffects: true,
        });

        const res = await Engine.requestRound();

        unsubTimeout();
        unsubProgress();
        unsubResultShow();
        unsubRoundEnd();

        // 1. Kết quả phải hợp lệ và đủ N người
        expect(res).not.toBeNull();
        expect(res!.chosen.length).toBe(N);
        expect(res!.modeId).toBe(id);

        // 2. CHỐT CHẶN 1.2: 0 lần kích hoạt trong lượt bình thường
        expect(timeoutTriggered).toBe(false);

        // 3. THỨ TỰ SỰ KIỆN 1.3: intro < action < outro < result:show / round:end
        const introEvent = events.find((e) => e.name === 'progress:intro');
        const actionEvent = events.find((e) => e.name === 'progress:action');
        const outroEvent = events.find((e) => e.name === 'progress:outro');
        const roundEndEvent = events.find((e) => e.name === 'round:end');

        expect(introEvent).toBeDefined();
        expect(actionEvent).toBeDefined();
        expect(outroEvent).toBeDefined();
        expect(roundEndEvent).toBeDefined();

        expect(introEvent!.time).toBeLessThan(actionEvent!.time);
        expect(actionEvent!.time).toBeLessThan(outroEvent!.time);
        expect(outroEvent!.time).toBeLessThanOrEqual(roundEndEvent!.time);

        // 4. Khi result:show / round:end diễn ra, mọi tween và ticker của mode đã kết thúc
        expect(getActiveTweensCount()).toBe(0);
        expect(getActiveTimelineCount()).toBe(0);
        if (tweensAtResultShow !== -1) {
          expect(tweensAtResultShow).toBe(0);
        }
        if (tickersAtResultShow !== -1) {
          expect(tickersAtResultShow).toBe(0);
        }
      }, 30000);
    }
  }
});
