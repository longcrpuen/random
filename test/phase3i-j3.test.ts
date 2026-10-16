import { describe, it, expect, beforeEach } from 'vitest';
import {
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  ClawActor,
  ArcadeEnclosure,
  PrizeCapsuleActor,
  ClawGagManager,
} from '../src/modes/claw';
import { PersonSprite } from '../src/world/person-sprite';
import type { Person } from '../src/core/types';
import { ChoreoTimeline } from '../src/core/choreo';
import { actors } from '../src/world/actors';
import { Container } from 'pixi.js';

describe('PHASE 3i — MỤC J3: MÁY GẮP KHÔNG TRƯỢT QUÁ 1 LẦN', () => {
  let enclosure: ArcadeEnclosure;
  let capsule: PrizeCapsuleActor;
  let gagManager: ClawGagManager;
  let root: Container;

  beforeEach(() => {
    actors.resetAll();
    root = new Container();
    enclosure = new ArcadeEnclosure();
    enclosure.resize(1920, 1080, 650);
    capsule = new PrizeCapsuleActor(0xff8fab);
    gagManager = new ClawGagManager(root);
  });

  it('1. Càng khóa mục tiêu: Người dừng lại ngước nhìn (pose lookUp), không thể tự di chuyển', () => {
    const dummyPerson: Person = { id: 'victim-1', name: 'Ngọc Mai', gender: 'nu', alive: true, weight: 1 };
    const victim = new PersonSprite(dummyPerson, false, 0, 1920);
    victim.x = 600;
    victim.y = 650;
    actors.register(victim);

    // Trước khi bị khóa, người có thể di chuyển (vx != 0 khi không pause/controlled)
    expect(victim.isControlled).toBe(false);
    expect(victim.vx).not.toBe(0);

    const claw = new ClawActor();
    root.addChild(claw);

    const plans = planClawBatch([{ sprite: victim, person: dummyPerson }], enclosure.chuteX, 1920, 'thap');
    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [],
      groundY: 650,
      clothingGagAllowed: true,
    });

    // Kích hoạt cue ngắm (aim)
    timeline.update(0.01);

    // Người mục tiêu phải bị khóa dừng lại và ngước nhìn
    expect(victim.isControlled).toBe(true);
    expect(victim.vx).toBe(0);
    expect(victim.lookUpState).toBe(true);
    expect(victim.currentPose).toBe('lookUp');

    claw.destroy();
  });

  it('2. Càng bám theo vị trí người mỗi frame trong lúc hạ nên KHÔNG thể hụt ngoài ý muốn', () => {
    const dummyPerson: Person = { id: 'victim-2', name: 'Khánh Linh', gender: 'nu', alive: true, weight: 1 };
    const victim = new PersonSprite(dummyPerson, false, 0, 1920);
    victim.x = 750;
    victim.y = 650;

    const claw = new ClawActor();
    root.addChild(claw);

    const plans = planClawBatch([{ sprite: victim, person: dummyPerson }], enclosure.chuteX, 1920, 'thap');
    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [],
      groundY: 650,
      clothingGagAllowed: true,
    });

    const hitDropTime = timeline.resolveTime('claw_0_hit_drop');
    expect(hitDropTime).toBeGreaterThan(0);

    // Tiến timeline tới pha hạ càng chốt hạ, càng phải bám sát vị trí X của nạn nhân mỗi frame
    timeline.update(hitDropTime + 0.1);
    expect(claw.clawX).toBe(victim.x);
    expect(claw.carriageX).toBe(victim.x);

    timeline.update(0.15);
    expect(claw.clawX).toBe(victim.x);
    expect(claw.carriageX).toBe(victim.x);

    claw.destroy();
  });

  it('3. Lần gắp thật luôn trúng: kẹp dính người được chọn vào càng và nhấc lên', () => {
    const dummyPerson: Person = { id: 'victim-3', name: 'Hoài An', gender: 'nam', alive: true, weight: 1 };
    const victim = new PersonSprite(dummyPerson, false, 0, 1920);
    victim.x = 800;
    victim.y = 650;

    const claw = new ClawActor();
    root.addChild(claw);

    const plans = planClawBatch([{ sprite: victim, person: dummyPerson }], enclosure.chuteX, 1920, 'thap');
    const timeline = new ChoreoTimeline();
    buildClawBatchTimeline({
      timeline,
      claws: [claw],
      plans,
      enclosure,
      capsule,
      gagManager,
      passerbySprites: [],
      groundY: 650,
      clothingGagAllowed: true,
    });

    const gripTime = timeline.resolveTime('claw_0_grip');
    timeline.update(gripTime + 0.05);

    // Càng đã kẹp dính mục tiêu
    expect(claw.attachedVictim).toBe(victim);
    expect(victim.currentPose).toBe('dangle');

    claw.destroy();
  });

  it('4. Số lần hụt do kịch bản quyết định trước: tối đa 1 lần, tuyệt đối KHÔNG BAO GIỜ quá 1 lần', () => {
    // dramaLevel = 'thap': 0% hụt (luôn 0)
    for (let i = 0; i < 50; i++) {
      expect(determineMissCount('thap')).toBe(0);
    }

    // dramaLevel = 'vua': 0 hoặc 1 lần hụt, không bao giờ > 1
    const vuaMisses: number[] = [];
    for (let i = 0; i < 100; i++) {
      const m = determineMissCount('vua');
      expect([0, 1]).toContain(m);
      vuaMisses.push(m);
    }
    const vuaMissRate = vuaMisses.filter((m) => m === 1).length / vuaMisses.length;
    expect(vuaMissRate).toBeGreaterThanOrEqual(0.15);
    expect(vuaMissRate).toBeLessThanOrEqual(0.45);

    // dramaLevel = 'cao': 0 hoặc 1 lần hụt, không bao giờ > 1
    const caoMisses: number[] = [];
    for (let i = 0; i < 100; i++) {
      const m = determineMissCount('cao');
      expect([0, 1]).toContain(m);
      caoMisses.push(m);
    }
    const caoMissRate = caoMisses.filter((m) => m === 1).length / caoMisses.length;
    expect(caoMissRate).toBeGreaterThanOrEqual(0.35);
    expect(caoMissRate).toBeLessThanOrEqual(0.65);
  });

  it('5. Chạy 200 lượt mô phỏng ở N = 1, 2, 3, 5: Không càng nào hụt > 1, mọi người đều được gắp thành công', () => {
    const scales = [1, 2, 3, 5];
    const dramaLevels = ['thap', 'vua', 'cao'];
    const missStats: Record<number, { totalClaws: number; zeroMiss: number; oneMiss: number; overOneMiss: number }> = {
      1: { totalClaws: 0, zeroMiss: 0, oneMiss: 0, overOneMiss: 0 },
      2: { totalClaws: 0, zeroMiss: 0, oneMiss: 0, overOneMiss: 0 },
      3: { totalClaws: 0, zeroMiss: 0, oneMiss: 0, overOneMiss: 0 },
      5: { totalClaws: 0, zeroMiss: 0, oneMiss: 0, overOneMiss: 0 },
    };

    let totalRounds = 0;

    for (let round = 0; round < 200; round++) {
      const N = scales[round % scales.length]!;
      const drama = dramaLevels[round % dramaLevels.length]!;

      const dummyList: { sprite: PersonSprite; person: Person }[] = [];
      for (let pIdx = 0; pIdx < N; pIdx++) {
        const p: Person = {
          id: `sim-p-${round}-${pIdx}`,
          name: `Người ${pIdx + 1}`,
          gender: pIdx % 2 === 0 ? 'nam' : 'nu',
          alive: true,
          weight: 1,
        };
        const sp = new PersonSprite(p, false, 0, 1920);
        sp.x = 200 + pIdx * 150;
        sp.y = 650;
        dummyList.push({ sprite: sp, person: p });
      }

      // Phân bổ đợt batching
      const BATCH_SIZE = 4;
      for (let b = 0; b < dummyList.length; b += BATCH_SIZE) {
        const batch = dummyList.slice(b, b + BATCH_SIZE);
        const plans = planClawBatch(batch, enclosure.chuteX, 1920, drama);

        expect(plans.length).toBe(batch.length);

        for (const plan of plans) {
          missStats[N]!.totalClaws++;
          // Khẳng định số lần hụt tối đa là 1
          expect(plan.missCount).toBeLessThanOrEqual(1);
          expect(plan.missCount).toBeGreaterThanOrEqual(0);

          if (plan.missCount === 0) {
            missStats[N]!.zeroMiss++;
          } else if (plan.missCount === 1) {
            missStats[N]!.oneMiss++;
          } else {
            missStats[N]!.overOneMiss++;
          }
        }

        // Dựng timeline và kiểm tra thời lượng nằm trong ngân sách
        const claws = batch.map(() => new ClawActor());
        const tl = new ChoreoTimeline();
        buildClawBatchTimeline({
          timeline: tl,
          claws,
          plans,
          enclosure,
          capsule,
          gagManager,
          passerbySprites: [],
          groundY: 650,
          clothingGagAllowed: true,
          clawSpeed: 'cham',
        });

        // Mỗi đợt batch tối đa 4 càng chạy song song so le, thời lượng không quá 12s
        expect(tl.totalDuration).toBeLessThan(12.0);

        for (const c of claws) c.destroy();
      }

      totalRounds++;
    }

    expect(totalRounds).toBe(200);

    // Ghi log kết quả kiểm thử số lần hụt
    for (const N of scales) {
      const stats = missStats[N]!;
      expect(stats.overOneMiss).toBe(0); // Tuyệt đối 0 càng nào hụt > 1 lần
      expect(stats.totalClaws).toBeGreaterThan(0);
      console.log(
        `[J3 Simulation] N=${N}: Tổng số càng=${stats.totalClaws}, 0 hụt=${stats.zeroMiss}, 1 hụt=${stats.oneMiss}, >1 hụt=${stats.overOneMiss}`
      );
    }
  });
});
