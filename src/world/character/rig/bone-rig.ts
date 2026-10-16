import type { PoseType, RigBoneAngles, ActorScaleSetting } from './types';

export type { PoseType };

/**
 * BỘ TÍNH TOÁN ĐỘNG HỌC XƯƠNG & KHỚP NHÂN VẬT (BONE RIG SOLVER) — PHASE 3f
 * 
 * Đảm bảo:
 * 1. Hai tay luôn thấy rõ:
 *    - `armsUp`: Hình chữ V giơ cao vẫy mạnh, hai tay đặt ở hai bên thân, không bị thân che.
 *    - `panicRun`: Hai tay vung loạn xạ đều nhìn thấy ở hai bên thân.
 *    - `holdSkirt` & `coverBoxers`: 1 tay trước thân (z=70), 1 tay sau thân (z=20).
 * 2. Quần và váy chuyển động theo chân:
 *    - Ống quần xoay đồng bộ theo chân, hơi co giãn ở khớp gối.
 *    - Váy nữ lắc ngược pha và trễ theo nhịp bước chân.
 * 3. Dangle:
 *    - Bị túm cổ áo/sau gáy, tay buông thõng, chân đung đưa tự nhiên.
 */

export interface RigSolverContext {
  phase: number;
  armPhase?: number;
  legPhase?: number;
  isPanicking?: boolean;
  isPaused?: boolean;
  isPhoneCalling?: boolean;
  direction?: 1 | -1;
}

export function getActorScaleFactor(scaleSetting?: ActorScaleSetting | number): number {
  if (typeof scaleSetting === 'number') {
    return Number.isFinite(scaleSetting) && scaleSetting > 0 ? scaleSetting : 1.35;
  }
  switch (scaleSetting) {
    case 'vua':
      return 1.0;
    case 'rat_lon':
      return 1.7;
    case 'lon':
    default:
      return 1.35; // Mặc định Lớn (1.35) theo CONTRACTS.md
  }
}

/**
 * Tính toán tọa độ đường chân chạm đất chính xác theo tỉ lệ hiển thị (Actor Scale)
 * Chân chạm đất vững chắc, getFootY() chuẩn xác, không bị lún đất.
 */
export function computeFootY(y: number, baseScale: number = 1.0, actorScaleMultiplier: number = 1.35): number {
  return y + 48 * baseScale * actorScaleMultiplier;
}

/**
 * Giải bài toán góc xương cho toàn bộ các khớp theo PoseType hiện tại
 */
export function solvePoseAngles(pose: PoseType, ctx: RigSolverContext): RigBoneAngles {
  const armPhase = ctx.armPhase !== undefined ? ctx.armPhase : ctx.phase;
  const legPhase = ctx.legPhase !== undefined ? ctx.legPhase : ctx.phase;
  const dir = ctx.direction !== undefined ? ctx.direction : 1;

  let leftLegRot = 0;
  let rightLegRot = 0;
  let leftLegScaleY = 1.0;
  let rightLegScaleY = 1.0;
  let leftPantLegRot = 0;
  let rightPantLegRot = 0;
  let pantLegStretch = 1.0;

  let skirtSway = 0;
  let skirtSkew = 0;
  let skirtScaleY = 1.0;

  let leftArmRot = 0;
  let rightArmRot = 0;
  let armLayerLeft: 'front' | 'back' = dir === -1 ? 'front' : 'back';
  let armLayerRight: 'front' | 'back' = dir === -1 ? 'back' : 'front';

  let headRot = 0;
  let bodyRot = 0;
  let bodyY = 0;

  let customRot = 0;
  let customY = 0;
  let customScaleX = 1.0;
  let customScaleY = 1.0;

  switch (pose) {
    case 'panicRun': {
      // 1. Chân sải rộng và guồng nhanh gấp đôi (chân trụ bám đất phẳng, chân lăng co gối nhấc cao)
      rightLegRot = -Math.sin(legPhase * 2.2) * 1.15;
      leftLegRot = Math.sin(legPhase * 2.2) * 1.15;

      const cosRun = Math.cos(legPhase * 2.2);
      if (cosRun <= 0) {
        rightLegScaleY = Math.min(1.25, 1.0 / Math.max(0.4, Math.cos(rightLegRot)));
        leftLegScaleY = 0.72;
      } else {
        leftLegScaleY = Math.min(1.25, 1.0 / Math.max(0.4, Math.cos(leftLegRot)));
        rightLegScaleY = 0.72;
      }
      rightPantLegRot = rightLegRot;
      leftPantLegRot = leftLegRot;
      // Ống quần co giãn rõ rệt ở khớp gối theo sải bước
      pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase * 2.2)) * 0.12;

      // 2. Váy nữ lắc ngược pha và trễ nhịp chạy
      skirtSway = -Math.sin(legPhase * 2.2 - 0.45) * 0.32;
      skirtSkew = -Math.sin(legPhase * 2.2 - 0.45) * 0.38;
      skirtScaleY = 1.0 + Math.abs(Math.sin(legPhase * 2.2)) * 0.15;

      // 3. Hai tay luôn thấy rõ ở hai bên thân, vung loạn xạ mà không bị thân che
      // Tay trái vung phía bên trái thân (hướng ra ngoài x <= -11)
      leftArmRot = -2.25 + Math.sin(armPhase * 3.2) * 0.85;
      // Tay phải vung phía bên phải thân (hướng ra ngoài x >= 11)
      rightArmRot = -2.25 - Math.sin(armPhase * 3.2 + 0.6) * 0.85;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      // 4. Đầu lắc hoảng loạn và thân nhấp nhô
      headRot = Math.sin(armPhase * 3.5) * 0.28;
      bodyRot = Math.sin(legPhase * 2.2) * 0.14;
      bodyY = -Math.abs(Math.sin(legPhase * 4.4)) * 6.0;

      customRot = Math.sin(armPhase * 2) * 0.25;
      customY = -Math.abs(Math.sin(armPhase * 3)) * 12;
      customScaleX = 1.0;
      customScaleY = 1.0;
      break;
    }

    case 'armsUp': {
      // 1. Chân nhún nhẹ đứng vững / nhìn lên
      leftLegRot = Math.sin(legPhase) * 0.35;
      rightLegRot = -Math.sin(legPhase) * 0.35;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase)) * 0.04;

      // Váy nữ đung đưa nhẹ
      skirtSway = -Math.sin(legPhase - 0.3) * 0.1;
      skirtSkew = -Math.sin(legPhase - 0.3) * 0.12;

      // 2. Hai tay tạo hình chữ V giơ cao vẫy mạnh:
      // Tay trái giơ chếch sang trái (dương ~ +2.45 rad), tay phải giơ chếch sang phải (âm ~ -2.45 rad)
      // Tạo thành chữ V mở rộng rõ rệt, vẫy mạnh theo nhịp armPhase
      leftArmRot = 2.45 + Math.sin(armPhase * 3.0) * 0.35;
      rightArmRot = -2.45 - Math.sin(armPhase * 3.0) * 0.35;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      // Ngẩng đầu nhìn lên trời
      headRot = -0.38;
      bodyRot = 0;
      bodyY = -Math.abs(Math.sin(legPhase * 2)) * 2.0;

      customRot = Math.sin(armPhase * 1.5) * 0.1;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = -Math.abs(Math.sin(armPhase * 2)) * 5.0;
      break;
    }

    case 'holdSkirt': {
      // NỮ: 2 tay ghì váy (1 trước thân z=70, 1 sau thân z=20), váy phấp phới, chân đạp
      armLayerLeft = 'back';   // Tay sau ghì mép váy sau
      armLayerRight = 'front'; // Tay trước ghì mép váy trước
      leftArmRot = 0.88 - Math.sin(armPhase * 2.4) * 0.08;
      rightArmRot = -0.88 + Math.sin(armPhase * 2.4) * 0.08;

      // Chân đạp chân bước cuống quýt
      leftLegRot = Math.sin(legPhase * 2.6) * 0.55;
      rightLegRot = -Math.sin(legPhase * 2.6) * 0.55;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase * 2.6)) * 0.08;

      // Váy phấp phới cuộn gió
      skirtSway = Math.sin(armPhase * 4.2) * 0.14;
      skirtSkew = Math.sin(armPhase * 4.2) * 0.28;
      skirtScaleY = 1.0 + Math.sin(armPhase * 3.6) * 0.16;

      // Đầu hơi nghiêng e thẹn
      headRot = 0.18;
      bodyRot = 0.08;
      bodyY = -Math.abs(Math.sin(legPhase * 2)) * 3.0;

      customRot = 0.06;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = 3.0;
      break;
    }

    case 'coverBoxers': {
      // NAM: 2 tay che quần đùi chấm bi (1 trước thân z=70, 1 sau thân z=20), hơi khom người ngượng ngùng
      armLayerLeft = 'back';   // Tay sau
      armLayerRight = 'front'; // Tay trước
      leftArmRot = 0.96 - Math.sin(armPhase * 1.8) * 0.06;
      rightArmRot = -0.96 + Math.sin(armPhase * 1.8) * 0.06;

      // Chân khép nép lúng túng
      leftLegRot = Math.sin(legPhase * 2.0) * 0.32 + 0.12;
      rightLegRot = -Math.sin(legPhase * 2.0) * 0.32 - 0.12;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0;

      // Hơi khom người che chắn
      headRot = -0.16;
      bodyRot = 0.24;
      bodyY = 2.5;

      customRot = 0.12;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = 2.0;
      break;
    }

    case 'dangle': {
      // BỊ TÚM CỔ ÁO / SAU GÁY:
      // Tay buông thõng đung đưa xuôi theo thân
      leftArmRot = 0.12 + Math.sin(armPhase * 1.2) * 0.08;
      rightArmRot = -0.12 - Math.sin(armPhase * 1.2) * 0.08;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      // Chân đung đưa lơ lửng lệch pha
      leftLegRot = Math.sin(legPhase * 1.0) * 0.28;
      rightLegRot = Math.sin(legPhase * 1.0 + 0.45) * 0.28;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0 + Math.sin(legPhase * 1.0) * 0.04;

      // Váy nữ và thân mình lắc lư nhẹ tự nhiên
      skirtSway = Math.sin(legPhase * 1.0) * 0.12;
      skirtSkew = Math.sin(legPhase * 1.0) * 0.15;
      skirtScaleY = 1.02;

      headRot = 0.2;
      bodyRot = Math.sin(legPhase * 0.7) * 0.08;
      bodyY = 6.0;

      customRot = Math.sin(legPhase * 0.8) * 0.15;
      customY = 6.0;
      customScaleX = 1.0;
      customScaleY = 1.0;
      break;
    }

    case 'flail': {
      // VÙNG VẪY QUẪY ĐẠP DỮ DỘI TRÊN KHÔNG
      leftLegRot = Math.sin(legPhase * 3.0) * 0.95;
      rightLegRot = -Math.sin(legPhase * 3.0) * 0.95;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase * 3.0)) * 0.12;

      skirtSway = Math.sin(armPhase * 3.0) * 0.25;
      skirtSkew = Math.sin(armPhase * 3.0) * 0.32;
      skirtScaleY = 1.0 + Math.sin(armPhase * 3.0) * 0.15;

      leftArmRot = -1.75 + Math.sin(armPhase * 2.8) * 0.8;
      rightArmRot = 1.75 + Math.sin(armPhase * 2.8 + 1.0) * 0.8;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      headRot = Math.sin(armPhase * 3.0) * 0.3;
      bodyRot = Math.sin(legPhase * 2.0) * 0.18;
      bodyY = Math.sin(legPhase * 2.5) * 5.0;

      customRot = Math.sin(armPhase * 3.5) * 0.22;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = Math.sin(armPhase * 2) * 6.0;
      break;
    }

    case 'lookUp': {
      // ĐỨNG YÊN NGẨNG ĐẦU NHÌN LÊN TRỜI (Càng gắp / Đĩa bay)
      leftLegRot = 0;
      rightLegRot = 0;
      leftPantLegRot = 0;
      rightPantLegRot = 0;
      pantLegStretch = 1.0;

      skirtSway = 0;
      skirtSkew = 0;
      skirtScaleY = 1.0;

      // Hai tay hơi co nhẹ đặt hai bên sườn
      leftArmRot = 0.35 + Math.sin(armPhase * 1.5) * 0.05;
      rightArmRot = -0.35 - Math.sin(armPhase * 1.5) * 0.05;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      // Đầu ngẩng lên cao nhìn trời (-0.42 rad)
      headRot = -0.42;
      bodyRot = 0.04;
      bodyY = 0;

      customRot = -0.08;
      customY = 0;
      customScaleX = 1.0;
      customScaleY = 1.0;
      break;
    }

    case 'swim': {
      // Động tác bơi / khua nước mượt mà liên tục (C1 smooth sinusoidal motion, không dùng Math.random()):
      const swimPhase = (ctx.phase !== undefined ? ctx.phase : armPhase) * 1.8;
      // Thân người nghiêng lượn sóng nhẹ như đang nổi trong nước
      bodyRot = Math.sin(swimPhase * 0.5) * 0.16;
      headRot = Math.sin(swimPhase * 0.5 - 0.3) * 0.1;
      bodyY = Math.sin(swimPhase * 0.5) * 3;

      // Hai tay quạt nước luân phiên nhịp nhàng (vươn lên quạt xuống)
      rightArmRot = -0.95 + Math.sin(swimPhase) * 0.85;
      leftArmRot = -0.95 + Math.sin(swimPhase + Math.PI) * 0.85;
      armLayerLeft = 'back';
      armLayerRight = 'front';

      // Hai chân đạp nước so le mềm mại (flutter kick)
      rightLegRot = Math.sin(swimPhase * 1.35) * 0.5;
      leftLegRot = Math.sin(swimPhase * 1.35 + Math.PI) * 0.5;
      rightLegScaleY = 1.0;
      leftLegScaleY = 1.0;
      rightPantLegRot = rightLegRot;
      leftPantLegRot = leftLegRot;
      pantLegStretch = 1.0 + Math.abs(Math.sin(swimPhase * 1.35)) * 0.05;

      skirtSway = Math.sin(swimPhase * 0.5) * 0.15;
      skirtSkew = Math.sin(swimPhase * 0.5) * 0.2;
      skirtScaleY = 1.02;

      customRot = Math.sin(swimPhase * 0.5) * 0.12;
      customY = Math.sin(swimPhase * 0.5) * 4;
      customScaleX = 1.0;
      customScaleY = 1.0;
      break;
    }

    case 'walk':
    default: {
      if (ctx.isPaused) {
        leftLegRot = 0;
        rightLegRot = 0;
        leftPantLegRot = 0;
        rightPantLegRot = 0;
        pantLegStretch = 1.0;
        skirtSway = 0;
        skirtSkew = 0;
        skirtScaleY = 1.0;
        // Trạng thái nghỉ: hai tay buông xuôi tự nhiên sát thân (±0.10 rad)
        leftArmRot = 0.08;
        rightArmRot = -0.08;
        headRot = Math.sin(ctx.phase * 2) * 0.15;
        bodyRot = 0;
        bodyY = 0;
        customRot = 0;
        customScaleX = 1.0;
        customScaleY = 1.0;
        customY = 0;
      } else {
        // Chu kỳ bước đi phi in [0, 2pi): Đối nghịch chân trước / chân sau (maxLegAngle 0.52 rad)
        const maxLegAngle = 0.52;
        const legSwing = -Math.sin(legPhase);
        rightLegRot = legSwing * maxLegAngle;
        leftLegRot = -legSwing * maxLegAngle;

        const cosP = Math.cos(legPhase);
        if (cosP <= 0) {
          // Chân phải là chân trụ (stance), chạm đất phẳng; chân trái là chân lăng (swing, passing phase) co gối nhấc lên
          rightLegScaleY = Math.min(1.15, 1.0 / Math.max(0.5, Math.cos(rightLegRot)));
          leftLegScaleY = 0.78;
        } else {
          // Chân trái là chân trụ (stance), chạm đất phẳng; chân phải là chân lăng (swing, passing phase) co gối nhấc lên
          leftLegScaleY = Math.min(1.15, 1.0 / Math.max(0.5, Math.cos(leftLegRot)));
          rightLegScaleY = 0.78;
        }

        rightPantLegRot = rightLegRot;
        leftPantLegRot = leftLegRot;
        pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase)) * 0.05;

        // Váy nữ lắc ngược pha và trễ nhịp bước
        skirtSway = Math.sin(legPhase - 0.4) * 0.12;
        skirtSkew = Math.sin(legPhase - 0.4) * 0.15;
        skirtScaleY = 1.0 + Math.abs(Math.sin(legPhase)) * 0.05;

        if (ctx.isPhoneCalling) {
          rightArmRot = -2.1;
          leftArmRot = Math.sin(legPhase) * 0.35;
          headRot = 0.12;
        } else {
          // Nguyên lý Đối nghịch Tay - Chân (Contralateral Arm-Leg Opposition) & Trễ pha (Overlapping Action):
          // Tay trước ngược pha với chân trước, tay sau ngược pha với chân sau
          const maxArmAngle = 0.45;
          const frontArmWave = Math.sin(legPhase - 0.18);
          const backArmWave = Math.sin(legPhase + Math.PI - 0.18);
          rightArmRot = frontArmWave * maxArmAngle * (frontArmWave > 0 ? 1.15 : 0.85);
          leftArmRot = backArmWave * maxArmAngle * (backArmWave > 0 ? 1.15 : 0.85);
          headRot = 0;
        }

        // Đầy đủ 4 Pha Trọng Lượng: nhấp nhô tần số gấp đôi (2 * phi)
        const verticalBob = -Math.cos(2 * legPhase) * 3.0; // 2.5px..3.5px
        bodyY = verticalBob;
        bodyRot = Math.sin(legPhase) * 0.008;

        customRot = Math.sin(legPhase) * 0.12;
        customY = -Math.abs(Math.sin(legPhase * 2)) * 6.5;
        customScaleX = 1.0;
        customScaleY = 1.0;
      }
      armLayerLeft = dir === -1 ? 'front' : 'back';
      armLayerRight = dir === -1 ? 'back' : 'front';
      break;
    }
  }

  return {
    leftLegRot,
    rightLegRot,
    leftLegScaleY,
    rightLegScaleY,
    leftPantLegRot,
    rightPantLegRot,
    pantLegStretch,
    skirtSway,
    skirtSkew,
    skirtScaleY,
    leftArmRot,
    rightArmRot,
    armLayerLeft,
    armLayerRight,
    headRot,
    bodyRot,
    bodyY,
    customRot,
    customY,
    customScaleX,
    customScaleY,
  };
}

/**
 * Đo đạc sự khác biệt góc xương của từng tư thế so với trạng thái Idle/Walk
 * Đảm bảo mọi tư thế có cử chỉ đặc trưng và khác biệt rõ rệt (> 0.25 rad)
 */
export function comparePoseWithIdle(pose: PoseType, phase: number = 0.8): {
  armDiff: number;
  legDiff: number;
  headDiff: number;
  bodyDiff: number;
  maxDiff: number;
} {
  const idleAngles = solvePoseAngles('walk', { phase, isPaused: true });
  const poseAngles = solvePoseAngles(pose, { phase });

  const armDiff = Math.max(
    Math.abs(poseAngles.leftArmRot - idleAngles.leftArmRot),
    Math.abs(poseAngles.rightArmRot - idleAngles.rightArmRot)
  );
  const legDiff = Math.max(
    Math.abs(poseAngles.leftLegRot - idleAngles.leftLegRot),
    Math.abs(poseAngles.rightLegRot - idleAngles.rightLegRot)
  );
  const headDiff = Math.abs(poseAngles.headRot - idleAngles.headRot);
  const bodyDiff = Math.abs(poseAngles.bodyRot - idleAngles.bodyRot);
  const maxDiff = Math.max(armDiff, legDiff, headDiff, bodyDiff);

  return {
    armDiff,
    legDiff,
    headDiff,
    bodyDiff,
    maxDiff,
  };
}
