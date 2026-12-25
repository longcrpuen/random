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
  let leftForearmRot = 0;
  let rightForearmRot = 0;
  let renderPhone = false;
  let armLayerLeft: 'front' | 'back' = 'front';
  let armLayerRight: 'front' | 'back' = 'back';

  let headRot = 0;
  let bodyRot = 0;
  let bodyY = 0;

  let customRot = 0;
  let customY = 0;
  let customScaleX = 1.0;
  let customScaleY = 1.0;

  switch (pose) {
    case 'panicRun': {
      // 1. Chân đung đưa con lắc sải rộng khi chạy hoảng loạn (không cộng trừ leg.y, 4C-06)
      leftLegRot = Math.sin(legPhase * 2.2) * 0.55;
      rightLegRot = -Math.sin(legPhase * 2.2) * 0.55;
      leftLegScaleY = 1.0;
      rightLegScaleY = 1.0;
      rightPantLegRot = rightLegRot;
      leftPantLegRot = leftLegRot;
      // Ống quần co giãn rõ rệt ở khớp gối theo sải bước
      pantLegStretch = 1.0 + Math.abs(Math.sin(legPhase * 2.2)) * 0.12;

      // 2. Váy nữ lắc ngược pha và trễ nhịp chạy
      skirtSway = -Math.sin(legPhase * 2.2 - 0.45) * 0.32;
      skirtSkew = -Math.sin(legPhase * 2.2 - 0.45) * 0.38;
      skirtScaleY = 1.0 + Math.abs(Math.sin(legPhase * 2.2)) * 0.15;

      // 3. (4C-05) Hai tay luôn thấy rõ ở hai bên thân, giơ cao chữ V vẫy mạnh 2 bên đầu, cả 2 tay ở LAYER TRÊN (front / zIndex = 80)
      const armWave = Math.sin(armPhase * 2.5) * 0.45;
      leftArmRot = 2.25 + armWave;
      rightArmRot = -2.25 - armWave;
      armLayerLeft = 'front';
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
      // NỮ (4B-03 & 4Z-09): 2 tay đưa xuống che/ghì váy quần (cả 2 tay đều ở layer trên zIndex = 80 đè trước váy)
      armLayerLeft = 'front';
      armLayerRight = 'front';
      leftArmRot = -0.55 + Math.sin(armPhase * 1.4) * 0.08;
      rightArmRot = 0.55 - Math.sin(armPhase * 1.4) * 0.08;
      leftForearmRot = 0.15;
      rightForearmRot = -0.15;
      renderPhone = false;

      // Hai chân khép nhẹ nép vào nhau
      leftLegRot = -0.12 + Math.sin(legPhase * 1.4) * 0.04;
      rightLegRot = 0.12 - Math.sin(legPhase * 1.4) * 0.04;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0;

      // Váy giữ cố định, rung nhẹ
      skirtSway = Math.sin(armPhase * 1.4) * 0.06;
      skirtSkew = Math.sin(armPhase * 1.4) * 0.08;
      skirtScaleY = 1.0;

      // Đầu hơi nghiêng e thẹn
      headRot = 0.15;
      bodyRot = 0.06;
      bodyY = 1.5;

      customRot = 0.06;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = 2.0;
      break;
    }

    case 'coverBoxers': {
      // NAM (4Z-09): 2 tay che quần đùi chấm bi (1 trước thân z=70, 1 sau thân z=20), hơi khom người ngượng ngùng
      armLayerLeft = 'back';   // Tay sau
      armLayerRight = 'front'; // Tay trước
      leftArmRot = 0.96 - Math.sin(armPhase * 1.8) * 0.06;
      rightArmRot = -0.96 + Math.sin(armPhase * 1.8) * 0.06;
      leftForearmRot = -0.15;
      rightForearmRot = 0.15;
      renderPhone = false;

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
      // 4F-04: VÙNG VẪY QUẪY ĐẠP TRÊN KHÔNG — 2 TAY DANG RỘNG RA 2 BÊN NGOÀI THÂN (zIndex = 80)
      armLayerLeft = 'front';
      armLayerRight = 'front';
      const wave = Math.sin(armPhase * 2.8) * 0.48;
      leftArmRot = 1.95 + wave;   // Chĩa rộng sang bên TRÁI (~112 độ) và quạt lên xuống
      rightArmRot = -1.95 - wave; // Chĩa rộng sang bên PHẢI (~-112 độ) và quạt lên xuống
      leftLegRot = Math.sin(legPhase * 2.0) * 0.65;
      rightLegRot = -Math.sin(legPhase * 2.0) * 0.65;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0;

      skirtSway = Math.sin(armPhase * 2.0) * 0.15;
      skirtSkew = Math.sin(armPhase * 2.0) * 0.20;
      skirtScaleY = 1.0;

      headRot = Math.sin(armPhase * 2.0) * 0.18;
      bodyRot = Math.sin(legPhase * 1.5) * 0.10;
      bodyY = Math.sin(legPhase * 2.0) * 4.0;

      customRot = Math.sin(armPhase * 2) * 0.18;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = Math.sin(armPhase * 2) * 4.0;
      break;
    }

    case 'ufoMaleFlail': {
      // 4F-07: NAM KHUA TAY MÚA CHÂN VÙNG VẪY LIÊN TỤC TRÊN KHÔNG
      armLayerLeft = 'front';
      armLayerRight = 'front';
      const wave = Math.sin(armPhase * 3.2) * 0.48;
      leftArmRot = 1.95 + wave;   // Dang rộng sang bên TRÁI
      rightArmRot = -1.95 - wave; // Dang rộng sang bên PHẢI
      leftLegRot = Math.sin(legPhase * 2.8) * 0.68;
      rightLegRot = -Math.sin(legPhase * 2.8) * 0.68;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0;

      skirtSway = 0;
      skirtSkew = 0;
      skirtScaleY = 1.0;

      headRot = Math.sin(armPhase * 2.5) * 0.22;
      bodyRot = Math.sin(legPhase * 2.0) * 0.14;
      bodyY = Math.sin(legPhase * 2.5) * 4.0;

      customRot = Math.sin(armPhase * 2) * 0.2;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = Math.sin(armPhase * 2) * 4.0;
      break;
    }

    case 'ufoFemaleCover': {
      // 4F-07: NỮ CHE QUẦN BẢO HỘ + LẮC NGƯỜI ĐẠP CHÂN LIÊN TỤC TRÊN KHÔNG
      armLayerLeft = 'front';
      armLayerRight = 'front';
      leftArmRot = -0.42 + Math.sin(armPhase * 2.2) * 0.12;
      rightArmRot = 0.42 - Math.sin(armPhase * 2.2) * 0.12;
      leftLegRot = Math.sin(legPhase * 3.0) * 0.48 + 0.1;
      rightLegRot = -Math.sin(legPhase * 3.0) * 0.48 - 0.1;
      leftPantLegRot = leftLegRot;
      rightPantLegRot = rightLegRot;
      pantLegStretch = 1.0;

      skirtSway = Math.sin(armPhase * 2.5) * 0.25;
      skirtSkew = Math.sin(armPhase * 2.5) * 0.28;
      skirtScaleY = 1.05;

      headRot = Math.sin(armPhase * 2.0) * 0.18;
      bodyRot = Math.sin(armPhase * 2.5) * 0.12;
      bodyY = Math.sin(armPhase * 2.8) * 3.5;

      customRot = Math.sin(armPhase * 2) * 0.15;
      customScaleX = 1.0;
      customScaleY = 1.0;
      customY = Math.sin(armPhase * 2) * 3.5;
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
      // 4B-03: Người bị bắt vùng vẫy trong Sóng Thần: CẢ 2 TAY ở Layer Trên (zIndex = 80)
      // và GIANG RỘNG sang 2 bên sườn (±1.45 rad), vẫy lên xuống không bị thân che!
      armLayerLeft = 'front';
      armLayerRight = 'front';
      const swimPhase = (ctx.phase !== undefined ? ctx.phase : armPhase) * 1.8;

      // Tay trái (x < 0) giang sang bên trái và quạt lên xuống:
      leftArmRot = 1.45 + Math.sin(swimPhase) * 0.50;
      // Tay phải (x > 0) giang sang bên phải và quạt lên xuống:
      rightArmRot = -1.45 - Math.sin(swimPhase) * 0.50;

      // Hai chân đạp nước so le mềm mại:
      leftLegRot = Math.sin(swimPhase * 1.35) * 0.42;
      rightLegRot = -Math.sin(swimPhase * 1.35) * 0.42;
      leftLegScaleY = 1.0;
      rightLegScaleY = 1.0;
      rightPantLegRot = rightLegRot;
      leftPantLegRot = leftLegRot;
      pantLegStretch = 1.0;

      bodyRot = Math.sin(swimPhase * 0.5) * 0.12;
      headRot = Math.sin(swimPhase * 0.5 - 0.2) * 0.08;
      bodyY = Math.sin(swimPhase * 0.5) * 2.5;

      skirtSway = Math.sin(swimPhase * 0.5) * 0.15;
      skirtSkew = Math.sin(swimPhase * 0.5) * 0.2;
      skirtScaleY = 1.02;

      customRot = Math.sin(swimPhase * 0.5) * 0.12;
      customY = Math.sin(swimPhase * 0.5) * 3;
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
        if (ctx.isPhoneCalling) {
          armLayerRight = 'front';
          rightArmRot = -1.25; // Open upper arm outward-right so yellow sleeve is clear of torso & forearm
          rightForearmRot = -1.90; // Total -3.15 rad: clean ~71° L-bend beside right ear
          renderPhone = true;
          leftArmRot = 0.12;
          leftForearmRot = 0.18;
          headRot = 0.08;
        } else {
          // Trạng thái nghỉ: hai tay buông xuôi tự nhiên sát thân (±0.10 rad)
          leftArmRot = 0.08;
          rightArmRot = -0.08;
          leftForearmRot = 0;
          rightForearmRot = 0;
          renderPhone = false;
          headRot = Math.sin(ctx.phase * 2) * 0.15;
        }
        bodyRot = 0;
        bodyY = 0;
        customRot = 0;
        customScaleX = 1.0;
        customScaleY = 1.0;
        customY = 0;
      } else {
        // Simple Pendulum Swing (4B-02): Đung đưa con lắc nhẹ nhàng quanh khớp hông (±0.20 rad)
        const swing = Math.sin(legPhase) * 0.20;
        leftLegRot = swing;
        rightLegRot = -swing;
        leftLegScaleY = 1.0;
        rightLegScaleY = 1.0;

        rightPantLegRot = rightLegRot;
        leftPantLegRot = leftLegRot;
        pantLegStretch = 1.0;

        // Váy nữ lắc nhẹ
        skirtSway = Math.sin(legPhase - 0.4) * 0.10;
        skirtSkew = Math.sin(legPhase - 0.4) * 0.12;
        skirtScaleY = 1.0;

        if (ctx.isPhoneCalling) {
          armLayerRight = 'front';
          rightArmRot = -1.25; // Open upper arm outward-right so yellow sleeve is clear of torso & forearm
          rightForearmRot = -1.90; // Total -3.15 rad: clean ~71° L-bend beside right ear
          renderPhone = true;
          leftArmRot = Math.sin(legPhase) * 0.22;
          leftForearmRot = 0.18;
          headRot = 0.08;
        } else {
          // Hai tay đung đưa ngược pha với chân cùng phía:
          const armSwing = Math.sin(legPhase) * 0.28;
          leftArmRot = -armSwing;
          rightArmRot = armSwing;
          leftForearmRot = 0;
          rightForearmRot = 0;
          renderPhone = false;
          headRot = 0;
        }

        // Nhún nhẹ trên bodyY (2 * phi)
        const verticalBob = -Math.abs(Math.sin(legPhase)) * 1.8;
        bodyY = verticalBob;
        bodyRot = Math.sin(legPhase) * 0.005;

        customRot = Math.sin(legPhase) * 0.08;
        customY = -Math.abs(Math.sin(legPhase)) * 2.5;
        customScaleX = 1.0;
        customScaleY = 1.0;
      }
      armLayerLeft = 'front';
      armLayerRight = 'back';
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
    leftForearmRot,
    rightForearmRot,
    renderPhone,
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
 * [4Z-09]: Máy Trạng Thái Ưu Tiên Cánh Tay 2 Khúc (ArmPoseStateMachine)
 * Tuyệt đối không để hành động mâu thuẫn hay đè lên nhau.
 */
export class ArmPoseStateMachine {
  public static evaluate(
    pose: PoseType,
    isPhoneCalling: boolean,
    isPanicking: boolean = false,
    isCaptured: boolean = false
  ): {
    renderPhone: boolean;
    leftUpperAngle: number;
    leftForearmAngle: number;
    rightUpperAngle: number;
    rightForearmAngle: number;
  } {
    // Mức Ưu Tiên 1: Khẩn cấp / Bị bắt / Gag / Hoảng loạn -> CẤT ĐIỆN THOẠI (renderPhone = false)
    const isEmergency =
      isCaptured ||
      isPanicking ||
      pose === 'holdSkirt' ||
      pose === 'coverBoxers' ||
      pose === 'dangle' ||
      pose === 'flail' ||
      pose === 'swim' ||
      pose === 'panicRun' ||
      pose === 'armsUp' ||
      pose === 'ufoMaleFlail' ||
      pose === 'ufoFemaleCover';

    if (isEmergency) {
      if (pose === 'holdSkirt') {
        return {
          renderPhone: false,
          leftUpperAngle: -0.55,
          leftForearmAngle: 0.15,
          rightUpperAngle: 0.55,
          rightForearmAngle: -0.15,
        };
      }
      if (pose === 'coverBoxers') {
        return {
          renderPhone: false,
          leftUpperAngle: 0.96,
          leftForearmAngle: -0.15,
          rightUpperAngle: -0.96,
          rightForearmAngle: 0.15,
        };
      }
      return {
        renderPhone: false,
        leftUpperAngle: 0,
        leftForearmAngle: 0,
        rightUpperAngle: 0,
        rightForearmAngle: 0,
      };
    }

    // Mức Ưu Tiên 2: Trạng thái Cầm Điện Thoại (4Z-09: gập khuỷu tay 2 khúc chuẩn xác)
    if (isPhoneCalling) {
      return {
        renderPhone: true,
        leftUpperAngle: 0,
        leftForearmAngle: 0,
        rightUpperAngle: 0.44,
        rightForearmAngle: -1.13,
      };
    }

    // Mức Ưu Tiên 3: Bình thường
    return {
      renderPhone: false,
      leftUpperAngle: 0,
      leftForearmAngle: 0,
      rightUpperAngle: 0,
      rightForearmAngle: 0,
    };
  }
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
    Math.abs(poseAngles.leftArmRot - idleAngles.leftArmRot) + Math.abs((poseAngles.leftForearmRot ?? 0) - (idleAngles.leftForearmRot ?? 0)),
    Math.abs(poseAngles.rightArmRot - idleAngles.rightArmRot) + Math.abs((poseAngles.rightForearmRot ?? 0) - (idleAngles.rightForearmRot ?? 0))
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
