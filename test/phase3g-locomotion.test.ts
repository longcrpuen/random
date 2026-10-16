import { describe, it, expect } from 'vitest';
import { updateLocomotion, getActorFacing, type LocomotionState } from '../src/world/locomotion';
import { PersonSprite } from '../src/world/person-sprite';
import { buildCreature } from '../src/world/character/creature';

describe('PHASE 3g — MỤC 1.5: HƯỚNG NHÌN, ĐỘNG HỌC BƯỚC ĐI & TÍCH VÔ HƯỚNG VẬN TỐC', () => {
  it('1. updateLocomotion áp dụng hysteresis, không đổi hướng khi vận tốc gần 0', () => {
    const state: LocomotionState = { direction: 1, walkPhase: 0, bodyLean: 0 };

    // Vận tốc dao động nhỏ quanh 0 (nudge né chướng ngại vật)
    const res1 = updateLocomotion(state, -0.02, 1.0, { defaultFacing: 'right', hysteresis: 0.05 });
    expect(res1.direction).toBe(1);
    expect(res1.facing).toBe(1);

    // Vận tốc vượt ngưỡng hysteresis âm -> Đổi hướng sang trái (-1)
    const res2 = updateLocomotion(state, -0.15, 1.0, { defaultFacing: 'right', hysteresis: 0.05 });
    expect(res2.direction).toBe(-1);
    expect(res2.facing).toBe(-1);

    // Vận tốc dao động nhẹ về dương (+0.03) -> Giữ nguyên hướng trái (-1)
    const res3 = updateLocomotion(state, 0.03, 1.0, { defaultFacing: 'right', hysteresis: 0.05 });
    expect(res3.direction).toBe(-1);
    expect(res3.facing).toBe(-1);
  });

  it('2. Pha chu kỳ bước đi tăng theo |tốc độ|, đứng yên thì dừng bước', () => {
    const state: LocomotionState = { direction: 1, walkPhase: 0, bodyLean: 0 };

    // Đứng yên (vx = 0)
    updateLocomotion(state, 0, 1.0, { defaultFacing: 'right' });
    expect(state.walkPhase).toBe(0);

    // Đi bộ chậm (vx = 1.0)
    updateLocomotion(state, 1.0, 1.0, { defaultFacing: 'right', stepFrequency: 0.08 });
    const slowPhase = state.walkPhase;
    expect(slowPhase).toBeGreaterThan(0);

    // Chạy nhanh (vx = 2.8)
    const fastState: LocomotionState = { direction: 1, walkPhase: 0, bodyLean: 0 };
    updateLocomotion(fastState, 2.8, 1.0, { defaultFacing: 'right', stepFrequency: 0.08 });
    expect(fastState.walkPhase).toBeCloseTo(slowPhase * 2.8, 3);
  });

  it('3. Độ nghiêng thân (bodyLean) hướng về phía trước theo chiều chuyển động', () => {
    const stateRight: LocomotionState = { direction: 1, walkPhase: 0, bodyLean: 0 };
    const resRight = updateLocomotion(stateRight, 1.5, 1.0, { defaultFacing: 'right', leanFactor: 0.04 });
    expect(resRight.bodyLean).toBeGreaterThan(0);

    const stateStationary: LocomotionState = { direction: 1, walkPhase: 0, bodyLean: 0 };
    const resStationary = updateLocomotion(stateStationary, 0, 1.0, { defaultFacing: 'right' });
    expect(resStationary.bodyLean).toBe(0);
  });

  it('4. Khẳng định tích vô hướng (facing · velocity > 0) luôn dương cho nhân vật người (Human)', () => {
    const humanSprite = new PersonSprite(
      { id: 'h1', name: 'Ngọc Hân', gender: 'nu', alive: true, weight: 1 },
      false,
      1200
    );

    // Đi sang phải
    humanSprite.direction = 1;
    humanSprite.update(1.0, 1200, 0, 2400);
    const facingRight = humanSprite.getFacingDirection();
    const vxRight = humanSprite.speed * humanSprite.direction;
    expect(facingRight).toBe(1);
    expect(facingRight * vxRight).toBeGreaterThan(0);

    // Đi sang trái
    humanSprite.direction = -1;
    humanSprite.update(1.0, 1200, 0, 2400);
    const facingLeft = humanSprite.getFacingDirection();
    const vxLeft = humanSprite.speed * humanSprite.direction;
    expect(facingLeft).toBe(-1);
    expect(facingLeft * vxLeft).toBeGreaterThan(0);
  });

  it('5. Khẳng định tích vô hướng (facing · velocity > 0) luôn dương cho thú cưng / Creature (Dog & Cow)', () => {
    // Chú chó trên phố (buildCreature)
    const dog = buildCreature('dog', 0);

    // Đi sang phải (+x)
    const dogVxRight = 0.75;
    const dogDirectionRight = 1;
    dog.root.scale.x = -dogDirectionRight * 0.95; // Cơ chế đúng cho creature đầu bên trái
    const dogFacingRight = getActorFacing(dog);
    expect(dogFacingRight).toBe(1);
    expect(dogFacingRight * dogVxRight).toBeGreaterThan(0);

    // Đi sang trái (-x)
    const dogVxLeft = -0.75;
    const dogDirectionLeft = -1;
    dog.root.scale.x = -dogDirectionLeft * 0.95;
    const dogFacingLeft = getActorFacing(dog);
    expect(dogFacingLeft).toBe(-1);
    expect(dogFacingLeft * dogVxLeft).toBeGreaterThan(0);

    // Nhân vật Bò custom avatar (PersonSprite với preset:cow)
    const cowPerson = new PersonSprite(
      { id: 'cow1', name: 'Bò Sữa', gender: 'nam', alive: true, weight: 1, avatar: 'preset:cow' },
      false,
      1200
    );
    cowPerson.direction = 1;
    cowPerson.update(1.0, 1200, 0, 2400);
    const cowFacingRight = cowPerson.getFacingDirection();
    const cowVxRight = cowPerson.speed * cowPerson.direction;
    expect(cowFacingRight).toBe(1);
    expect(cowFacingRight * cowVxRight).toBeGreaterThan(0);

    cowPerson.direction = -1;
    cowPerson.update(1.0, 1200, 0, 2400);
    const cowFacingLeft = cowPerson.getFacingDirection();
    const cowVxLeft = cowPerson.speed * cowPerson.direction;
    expect(cowFacingLeft).toBe(-1);
    expect(cowFacingLeft * cowVxLeft).toBeGreaterThan(0);
  });
});
