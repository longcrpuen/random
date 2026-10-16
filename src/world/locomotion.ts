/**
 * locomotion.ts — Module thống nhất quản lý hướng nhìn, động học bước đi và nghiêng thân (Mục 1.5)
 * 
 * Khắc phục triệt để lỗi nhân vật / NPC / động vật đi ngược:
 * 1. Quyết định hướng nhìn theo dấu vận tốc có Hysteresis chống rung lật khi đổi hướng.
 * 2. Phân biệt hướng vẽ mặc định (defaultFacing):
 *    - Human (PersonSprite): mặc định nhìn sang phải khi scale.x > 0.
 *    - Creature (buildCreature: cún, bò, gà, vịt, mèo...): đầu vẽ ở bên trái (x < 0), nên mặc định nhìn sang trái khi scale.x > 0.
 * 3. Chu kỳ bước đi (walkPhase) tăng tỉ lệ thuận với |vận tốc| (|vx|), đứng yên thì dừng bước.
 * 4. Nghiêng thân (bodyLean) hướng về phía trước theo chiều chuyển động.
 * 5. Khẳng định tích vô hướng (facing · velocity > 0) luôn dương khi đang di chuyển.
 */

import { Graphics } from 'pixi.js';

export interface LocomotionConfig {
  /** Hướng nhìn tự nhiên của asset khi scale.x = +1 */
  defaultFacing: 'right' | 'left';
  /** Ngưỡng hysteresis để đổi hướng (mặc định 0.05) */
  hysteresis?: number;
  /** Hệ số nghiêng thân về trước khi di chuyển (mặc định 0.04) */
  leanFactor?: number;
  /** Tần số chu kỳ bước chân (mặc định 0.08) */
  stepFrequency?: number;
}

export interface LocomotionState {
  /** Hướng di chuyển logic hiện tại: 1 (phải), -1 (trái) */
  direction: 1 | -1;
  /** Pha bước chân */
  walkPhase: number;
  /** Góc nghiêng thân hiện tại (rad) */
  bodyLean: number;
}

export interface LocomotionUpdateResult {
  direction: 1 | -1;
  facing: 1 | -1;
  scaleXMultiplier: number;
  bodyLean: number;
  walkPhase: number;
  dotProduct: number;
}

/**
 * Hàm duy nhất quyết định hướng nhìn và động thái bước đi
 */
export function updateLocomotion(
  state: LocomotionState,
  vx: number,
  delta: number,
  config: LocomotionConfig
): LocomotionUpdateResult {
  const hysteresis = config.hysteresis ?? 0.05;
  const leanFactor = config.leanFactor ?? 0.04;
  const stepFrequency = config.stepFrequency ?? 0.08;

  // 1. Quyết định hướng nhìn theo dấu vận tốc có Hysteresis
  let nextDirection = state.direction;
  if (vx > hysteresis) {
    nextDirection = 1;
  } else if (vx < -hysteresis) {
    nextDirection = -1;
  }

  state.direction = nextDirection;
  const facing = nextDirection; // 1 = nhìn phải, -1 = nhìn trái

  // 2. Tính hệ số scaleX theo defaultFacing của loài
  // - Nếu defaultFacing = 'right': khi facing = 1 -> scaleX > 0; facing = -1 -> scaleX < 0.
  // - Nếu defaultFacing = 'left': khi facing = 1 -> scaleX < 0; facing = -1 -> scaleX > 0.
  const scaleXMultiplier = config.defaultFacing === 'left' ? -facing : facing;

  // 3. Pha chu kỳ bước đi tăng tỉ lệ thuận với |vận tốc|
  const speed = Math.abs(vx);
  if (speed > 0.01) {
    state.walkPhase += stepFrequency * speed * delta;
  }

  // 4. Độ nghiêng thân hướng về phía trước theo hướng di chuyển
  // Khi di chuyển, người hơi ngả về trước một góc nhỏ
  state.bodyLean = speed > 0.01 ? leanFactor * Math.min(1.5, speed) : 0;

  // 5. Tính tích vô hướng giữa vector hướng mặt và vector vận tốc
  // Khi vx != 0, tích vô hướng phải luôn dương (cùng chiều)
  const dotProduct = facing * vx;

  return {
    direction: state.direction,
    facing,
    scaleXMultiplier,
    bodyLean: state.bodyLean,
    walkPhase: state.walkPhase,
    dotProduct,
  };
}

/**
 * Lấy hướng nhìn logic thực tế của một Sprite hoặc Actor (1: sang phải, -1: sang trái)
 */
export function getActorFacing(actor: {
  isCreature?: boolean;
  kind?: string;
  built?: { root?: { scale: { x: number } }; isCustomAvatar?: boolean; creature?: unknown };
  root?: { scale: { x: number } };
  direction?: number;
}): 1 | -1 {
  const isCreature = Boolean(
    actor.isCreature ||
    actor.kind === 'creature' ||
    (actor.built && (actor.built.creature || actor.built.isCustomAvatar))
  );

  const scaleContainer = actor.built?.root || actor.root;
  const scaleX = scaleContainer?.scale?.x ?? 1;

  if (isCreature) {
    // Với creature (đầu vẽ bên trái x < 0), scale.x < 0 là nhìn sang phải, scale.x > 0 là nhìn sang trái
    return scaleX < 0 ? 1 : -1;
  }

  // Với human, scale.x > 0 là nhìn sang phải, scale.x < 0 là nhìn sang trái
  return scaleX >= 0 ? 1 : -1;
}

/**
 * Vẽ mũi tên vận tốc và mũi tên "hướng động tác" trong Overlay Debug (Mục 1.5, E1)
 */
export function drawDirectionArrow(
  g: Graphics,
  x: number,
  y: number,
  facing: 1 | -1,
  vx: number,
  length: number = 24
): void {
  const isAligned = vx === 0 || facing * vx > 0;
  const motionColor = isAligned ? 0x22c55e : 0xef4444; // Xanh lá nếu cùng hướng, đỏ nếu ngược
  const arrowSize = 5;

  // 1. Mũi tên vận tốc thực tế (Velocity Arrow) ở trên (y - 7)
  const velLen = Math.max(10, Math.min(32, Math.abs(vx) * 16));
  const velDir = vx >= 0 ? 1 : -1;
  const velTargetX = x + velDir * velLen;
  const velColor = Math.abs(vx) > 0.05 ? 0x38bdf8 : 0x94a3b8; // Cyan khi di chuyển

  g.moveTo(x, y - 7).lineTo(velTargetX, y - 7).stroke({ width: 2, color: velColor, alpha: 0.9 });
  g.moveTo(velTargetX, y - 7)
    .lineTo(velTargetX - velDir * arrowSize, y - 7 - arrowSize * 0.6)
    .stroke({ width: 2, color: velColor, alpha: 0.9 });
  g.moveTo(velTargetX, y - 7)
    .lineTo(velTargetX - velDir * arrowSize, y - 7 + arrowSize * 0.6)
    .stroke({ width: 2, color: velColor, alpha: 0.9 });

  // 2. Mũi tên "hướng động tác" (Motion Facing Arrow) ở dưới (y + 5)
  const facingTargetX = x + facing * length;
  g.moveTo(x, y + 5).lineTo(facingTargetX, y + 5).stroke({ width: 2.5, color: motionColor, alpha: 0.95 });
  g.moveTo(facingTargetX, y + 5)
    .lineTo(facingTargetX - facing * arrowSize, y + 5 - arrowSize * 0.7)
    .stroke({ width: 2.5, color: motionColor, alpha: 0.95 });
  g.moveTo(facingTargetX, y + 5)
    .lineTo(facingTargetX - facing * arrowSize, y + 5 + arrowSize * 0.7)
    .stroke({ width: 2.5, color: motionColor, alpha: 0.95 });
}
