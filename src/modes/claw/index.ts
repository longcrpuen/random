import { Container, Graphics } from 'pixi.js';
import { CANVAS_LAYERS } from '../../core/layer-registry';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop } from '../../world/scene';
import { actors } from '../../world/actors';
import { speech } from '../../world/speech';
import { camera } from '../../world/camera';
import { audio } from '../../audio/api';
import { soundEffects } from '../../audio/sound-effects';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { ClawActor } from './claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import { ClawGagManager } from './gags';
import { ChoreoTimeline } from '../../core/choreo';
import { PersonSprite } from '../../world/person-sprite';
import { createSyncedMathPixiText } from '../../world/style/font-sync';
import {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  CLAW_SPEED_FACTORS,
  getClawSpeedFactor,
  type ClawPlan,
} from './state-machine';

import {
  PortalClawActor,
  drawOnePunchHyperspacePortal,
  drawAnimeSingularityBlackHole,
  drawLeagueOfLegendsVoidPortal,
} from './portal-claw-actor';
import { stage } from '../../world/stage';
import { getTrueViewportCenterX } from '../pelican';

export {
  CLAW_PANIC_QUIPS,
  determineMissCount,
  planClawBatch,
  buildClawBatchTimeline,
  MIN_CLAW_SEPARATION,
  CLAW_SPEED_FACTORS,
  getClawSpeedFactor,
  type ClawPlan,
};
export { ClawActor } from './claw-actor';
export { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
export { ClawGagManager } from './gags';
export {
  PortalClawActor,
  drawOnePunchHyperspacePortal,
  drawAnimeSingularityBlackHole,
  drawLeagueOfLegendsVoidPortal,
};

/**
 * 4W-02 & 4X-02: Lấy tâm màn hình thực tế động (tránh gán cứng 960 gây lệch phải trên màn hình 1366x768 hoặc tỷ lệ khác)
 */
export function getDynamicStageCenterX(stageBoundsOrStage?: Parameters<typeof getTrueViewportCenterX>[0]): number {
  return getTrueViewportCenterX(stageBoundsOrStage);
}

/**
 * 4O-05 & 4X-02: Tính toán vị trí Hàng Ngang Căn Chỉnh Đều (Showcase Lineup Slots) sau khi Tele qua cổng
 * để TẤT CẢ CÁC TÊN đều hiện trọn vẹn 100%, không bao giờ đè lên nhau!
 */
export function computeClawTeleportShowcaseSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
  stageRef?: Parameters<typeof getTrueViewportCenterX>[0]
): { showcaseX: number; showcaseY: number; exitPortalY: number } {
  const dynCenterX = getTrueViewportCenterX(stageRef ?? { bounds: stageBounds });
  // 4V-05 & 4W-02 & 4X-02: Khóa căn chính giữa màn hình động khi total <= 1
  if (total <= 1) {
    return { showcaseX: dynCenterX, showcaseY: 300, exitPortalY: 238 };
  }

  const safeLeft = stageBounds.xMin + 195;
  const safeRight = stageBounds.xMax - 195;
  const usableW = safeRight - safeLeft; // 1530px

  // Tối đa 5 người trên 1 hàng ngang (khoảng cách ngang >= 310px -> đủ rộng cho mọi WinnerNamePill!):
  const maxCols = 5;
  const totalRows = Math.ceil(total / maxCols);
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(335, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  let startX = dynCenterX - rowW * 0.5;

  // So le tổ ong giữa hàng chẵn và hàng lẻ khi có >= 2 hàng:
  if (totalRows >= 2 && itemsInRow === maxCols) {
    startX += row % 2 === 0 ? -26 : 26;
  }

  const showcaseX = itemsInRow === 1 ? dynCenterX : startX + col * spacingX;
  const baseTopY = totalRows <= 1 ? 300 : totalRows === 2 ? 245 : 210;
  const rowGapY = totalRows <= 2 ? 165 : 140;
  const showcaseY = baseTopY + row * rowGapY;
  const exitPortalY = showcaseY - 62;

  return { showcaseX, showcaseY, exitPortalY };
}

/**
 * 4L-11 & 4O-05: Chuỗi thời gian mở Cổng Hư Không tuần tự & gắp chậm rãi kịch tính
 */
export function computeSequentialVoidPortalTimeline(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  portalOpenStartMs: number;
  portalOpenDurMs: number;
  clawDropStartMs: number;
  clawDropDurMs: number;
  gripHoldDurMs: number;
  clawLiftDurMs: number;
  teleportShowcaseDurMs: number;
  slotAlignedCompleteMs: number;
  holdAfterAllAlignedMs: number;
  totalSequenceMs: number;
  staggerMs: number;
  singleClawCycleMs: number;
} {
  // 4P-02: Delay giữa các lần gắp cố định 1450ms (không chia nhỏ cho total - 1)
  const staggerBetweenPortalsMs =
    total <= 1 ? 0 : Math.round(1450 * dramaFactor);

  const portalOpenDurMs = Math.round(900 * dramaFactor);        // Mở cổng hư không (900ms)
  const clawDropDurMs = Math.round(920 * dramaFactor);          // Hạ càng xuống mục tiêu (920ms)
  const gripHoldDurMs = Math.round(380 * dramaFactor);          // Kẹp giữ mục tiêu dưới đất (380ms)
  const clawLiftDurMs = Math.round(1150 * dramaFactor);         // Kéo mục tiêu chui hẳn qua Cổng Vào (1150ms)
  const teleportShowcaseDurMs = Math.round(720 * dramaFactor);  // Tele ra Cổng Đích & vào đúng vị trí căn chỉnh (720ms)

  const portalOpenStartMs = index * staggerBetweenPortalsMs;
  const clawDropStartMs = portalOpenStartMs + Math.round(portalOpenDurMs * 0.78);

  const singleSlotTotalMs =
    Math.round(portalOpenDurMs * 0.78) +
    clawDropDurMs +
    gripHoldDurMs +
    clawLiftDurMs +
    teleportShowcaseDurMs;

  const slotAlignedCompleteMs = portalOpenStartMs + singleSlotTotalMs;
  const lastSlotAlignedMs = Math.max(0, total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs;
  // 4W-03: Tăng thời gian treo sau khi căn chỉnh từ 1000ms lên 1750ms * dramaFactor (+ 850ms suspendDuration = ~2.6s)
  const holdAfterAllAlignedMs = Math.round(1750 * dramaFactor);
  const totalSequenceMs = lastSlotAlignedMs + holdAfterAllAlignedMs;

  return {
    portalOpenStartMs,
    portalOpenDurMs,
    clawDropStartMs,
    clawDropDurMs,
    gripHoldDurMs,
    clawLiftDurMs,
    teleportShowcaseDurMs,
    slotAlignedCompleteMs,
    holdAfterAllAlignedMs,
    totalSequenceMs,
    staggerMs: staggerBetweenPortalsMs,
    singleClawCycleMs: clawDropDurMs + gripHoldDurMs,
  };
}

/**
 * 4G-07: Tính toán thời gian kéo tuần tự nhịp nhàng (Staggered Sequential Snatch & Lift)
 * Tự động co ngắn khoảng cách lệch pha khi N lớn để tổng thời gian luôn gọn gàng (2.3s - 3.5s)
 */
export function computeClawSequentialTiming(
  count: number,
  reducedEffects = false
): {
  singleSnatchAndLiftMs: number;
  staggerIntervalMs: number;
  totalSequentialLiftMs: number;
  downDuration: number;
  upDuration: number;
} {
  const durationFactor = reducedEffects ? 0.45 : 1.0;
  const singleSnatchAndLiftMs = Math.round(820 * durationFactor);
  const downDuration = Math.round(260 * durationFactor);
  const upDuration = Math.round(560 * durationFactor);
  const staggerIntervalMs =
    count <= 1
      ? 0
      : Math.round(Math.max(220, Math.min(460, Math.round(1750 / (count - 1)))) * durationFactor);
  const totalSequentialLiftMs = singleSnatchAndLiftMs + (count - 1) * staggerIntervalMs;
  return {
    singleSnatchAndLiftMs,
    staggerIntervalMs,
    totalSequentialLiftMs,
    downDuration,
    upDuration,
  };
}

import { runSafeAnimationPhase } from '../../core/choreo';

function runPhase(
  durationMs: number,
  onFrame: (t: number, elapsedSec: number) => void,
  signal?: AbortSignal
): Promise<void> {
  if (signal?.aborted) return Promise.resolve();
  if (durationMs <= 0) {
    onFrame(1, 0);
    return Promise.resolve();
  }
  return runSafeAnimationPhase(
    durationMs,
    (elapsedMs, elapsedSec) => {
      if (signal?.aborted) return;
      const t = Math.min(1, elapsedMs / Math.max(1, durationMs));
      onFrame(t, elapsedSec);
    },
    signal
  );
}

// Quản lý biến trạng thái đang chạy phục vụ abort() khẩn cấp
let activeTimeline: ChoreoTimeline | null = null;
let activeGagManager: ClawGagManager | null = null;
let activeEnclosure: ArcadeEnclosure | null = null;
let activeClaws: ClawActor[] = [];
let activeCapsule: PrizeCapsuleActor | null = null;
export interface VoidIntroContainer extends Container {
  updateFloatingRelics?: (elapsedSec: number, portalAlpha?: number) => void;
  collapseAndCloseMotherPortal?: (elapsedSec: number, openRemain: number) => void;
}

let activePortalClaws: PortalClawActor[] = [];
let activeVictimSprites: PersonSprite[] = [];
let activeVoidIntroLayer: VoidIntroContainer | null = null;
// AUDIT-17: mỗi lượt có AbortController + runToken riêng, lượt cũ không bao giờ sống lại khi lượt mới bắt đầu
let activeAbortController: AbortController | null = null;
let runToken = 0;

/**
 * 4V-03, 4W-02 & 4W-03: Pha 0 — Đại Cảnh Intro Vũ Trụ & Khe Nứt Hư Không (Cosmic Void Intro)
 * - 4W-02: Căn chính giữa tâm màn hình động getDynamicStageCenterX(stageBounds) & Phóng to Đại Cổng Mẹ lên 422x154px (sizeMultiplier = 2.85).
 * - 4W-03: Phun ra 18 Ký hiệu Toán học / Vật thể Hư Không và trả về updateFloatingRelics để bay lơ lửng bồng bềnh suốt cả lượt gắp!
 */
export async function runVoidCosmicIntroPhase(
  ctx: PickModeContext,
  parentContainer: Container,
  dramaFactor = 1.0,
  signal?: AbortSignal
): Promise<VoidIntroContainer> {
  const introLayer = new Container() as VoidIntroContainer;
  introLayer.label = 'voidCosmicIntroLayer';
  introLayer.zIndex = 15; // Nằm phía sau nhân vật và cổng gắp nhưng nổi trên nền tối
  parentContainer.addChild(introLayer);

  const starAndBoltGfx = new Graphics();
  const motherPortalGfx = new Graphics();
  const relicsContainer = new Container();
  introLayer.addChild(starAndBoltGfx, motherPortalGfx, relicsContainer);

  const isToktMode = Boolean(ctx.config.toktMode);
  const ctxStage = (
    ctx as PickModeContext & {
      stage?: Parameters<typeof getTrueViewportCenterX>[0] & {
        bounds?: { xMin: number; xMax: number; yMin: number; yMax: number };
      };
    }
  ).stage;
  const stageBounds = ctxStage?.bounds ?? stage.bounds ?? { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 };
  const stageW = Math.max(800, stageBounds.xMax - stageBounds.xMin);

  // [4W-02 FIX]: Căn chính giữa tuyệt đối theo kích thước thực của màn hình (KHÔNG gán cứng 960 gây lệch phải!):
  const motherCenterX = getDynamicStageCenterX(ctxStage ?? stage);
  const motherCenterY = 150;
  const MOTHER_PORTAL_SIZE_MULT = 2.85; // To gấp gần 3 lần cổng thường (422x154 px)!

  const mathSymbols = [
    '∫', '∑', 'π', '∞', '√', 'Δ', 'f(x)', 'eˣ', '∂', 'λ', 'σ', 'lim', '∇', '±', 'μ', '≈', 'α', 'Ω',
  ];
  const colors = [0xFFE082, 0xFF8FAB, 0x98E4D6, 0xD8B4E2, 0xFFF7F2, 0xFFB3C6];

  interface EjectedVoidItem {
    node: Container;
    targetX: number;
    targetY: number;
    ejectStartRatio: number;
    rotSpeed: number;
    floatPhase: number;
    floatAmpX: number;
    floatAmpY: number;
  }
  const ejectedItems: EjectedVoidItem[] = [];
  const totalItems = 18;

  for (let i = 0; i < totalItems; i++) {
    const itemWrap = new Container();
    itemWrap.visible = false;

    if (isToktMode) {
      const txt = createSyncedMathPixiText(
        mathSymbols[i % mathSymbols.length]!,
        30,
        colors[i % colors.length]!
      );
      itemWrap.addChild(txt);
    } else {
      const rg = new Graphics();
      const col = colors[i % colors.length]!;
      if (i % 3 === 0) {
        rg.moveTo(0, -14).lineTo(10, 0).lineTo(0, 14).lineTo(-10, 0).closePath()
          .fill({ color: col })
          .stroke({ color: 0x6B3A5B, width: 2.8, join: 'round' });
        rg.moveTo(0, -14).lineTo(0, 14).stroke({ color: 0xFFF7F2, width: 1.6, alpha: 0.7 });
      } else if (i % 3 === 1) {
        rg.moveTo(0, -13).quadraticCurveTo(3, -3, 13, 0)
          .quadraticCurveTo(3, 3, 0, 13)
          .quadraticCurveTo(-3, 3, -13, 0)
          .quadraticCurveTo(-3, -3, 0, -13)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 2.5 });
      } else {
        rg.circle(0, 0, 10)
          .fill({ color: 0x562B46 })
          .stroke({ color: col, width: 3.0 });
        rg.circle(0, 0, 4).fill({ color: 0xFFF7F2 });
      }
      itemWrap.addChild(rg);
    }

    // Phân bố 18 ký hiệu toán học / vật thể tỏa ra đối xứng 2 bên trái-phải quanh motherCenterX
    // lơ lửng khắp bầu trời (từ 8% đến 92% chiều rộng màn hình):
    const spreadRatio = i / (totalItems - 1); // 0.0 -> 1.0
    const targetX = Math.round(
      stageBounds.xMin + stageW * 0.08 + spreadRatio * (stageW * 0.84)
    );
    const targetY = Math.round(
      95 + (i % 4) * 62 + Math.sin(i * 1.7) * 24
    );

    relicsContainer.addChild(itemWrap);
    ejectedItems.push({
      node: itemWrap,
      targetX,
      targetY,
      ejectStartRatio: 0.30 + (i / totalItems) * 0.36,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.35),
      floatPhase: i * 0.95,
      floatAmpX: 14 + (i % 3) * 6,
      floatAmpY: 12 + (i % 4) * 5,
    });
  }

  // Hàm cập nhật trạng thái LƠ LỬNG BỒNG BỀNH (gọi cả trong Intro LẪN trong suốt quá trình Gắp Người sau đó!):
  const updateFloatingRelics = (elapsedSec: number, portalAlpha = 0.65) => {
    motherPortalGfx.clear();
    motherPortalGfx.alpha = portalAlpha;
    drawLeagueOfLegendsVoidPortal(
      motherPortalGfx,
      motherCenterX,
      motherCenterY,
      1.0,
      elapsedSec,
      99,
      MOTHER_PORTAL_SIZE_MULT
    );

    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      item.node.visible = true;
      item.node.x =
        item.targetX + Math.sin(elapsedSec * 2.1 + item.floatPhase) * item.floatAmpX;
      item.node.y =
        item.targetY + Math.cos(elapsedSec * 2.6 + item.floatPhase) * item.floatAmpY;
      item.node.rotation = Math.sin(elapsedSec * 1.8 + item.floatPhase) * 0.28;
      const pulseScale = 0.95 + Math.sin(elapsedSec * 3.2 + item.floatPhase) * 0.10;
      item.node.scale.set(pulseScale, pulseScale);
    }
  };

  introLayer.updateFloatingRelics = updateFloatingRelics;

  // 4X-03: Thu nhỏ & đóng Đại Cổng Mẹ + hút các ký hiệu toán học về tâm cổng ở Outro:
  const collapseAndCloseMotherPortal = (elapsedSec: number, openRemain: number) => {
    motherPortalGfx.clear();
    motherPortalGfx.alpha = openRemain;
    if (openRemain > 0.01) {
      drawLeagueOfLegendsVoidPortal(
        motherPortalGfx,
        motherCenterX,
        motherCenterY,
        openRemain,
        elapsedSec,
        99,
        MOTHER_PORTAL_SIZE_MULT
      );
    }

    // Thu nhỏ và kéo các ký hiệu toán học về tâm Đại Cổng Mẹ
    const shrink = Math.max(0, openRemain);
    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      const curX = motherCenterX + (item.targetX - motherCenterX) * shrink;
      const curY = motherCenterY + (item.targetY - motherCenterY) * shrink;
      item.node.position.set(curX, curY);
      item.node.scale.set(shrink, shrink);
      item.node.alpha = openRemain;
      if (openRemain <= 0.02) {
        item.node.visible = false;
      }
    }
  };

  introLayer.collapseAndCloseMotherPortal = collapseAndCloseMotherPortal;

  // Chạy Pha 0 Intro (2050ms * dramaFactor):
  const introDurationMs = Math.round(2050 * dramaFactor);
  audio.play('ufo_arrive');
  soundEffects.playVoidGalaxyImpactPortalOpen();
  worldScene.shake(320, 5);
  backdrop.setEffect('shake', { intensity: 0.45, duration: 0.35 });

  await runSafeAnimationPhase(introDurationMs, (elapsedMs, elapsedSec) => {
    if (signal?.aborted) return;
    const p = Math.min(1, elapsedMs / Math.max(1, introDurationMs));
    backdrop.setEffect('dim', { intensity: Math.min(0.68, p * 0.85) });

    starAndBoltGfx.clear();
    motherPortalGfx.clear();
    motherPortalGfx.alpha = 1;

    // 1. Vẽ 32 Ngôi sao Vũ trụ lấp lánh & 28 Cánh hoa anh đào cuốn ngược từ mặt đất về đúng tâm motherCenterX:
    for (let s = 0; s < 32; s++) {
      const sx = stageBounds.xMin + 90 + ((s * 173) % Math.round(stageW * 0.88));
      const sy = 55 + ((s * 97) % 360);
      const twinkle = 0.35 + Math.abs(Math.sin(elapsedSec * 5 + s)) * 0.65;
      starAndBoltGfx.circle(sx, sy, s % 3 === 0 ? 2.8 : 1.8)
        .fill({ color: s % 2 === 0 ? 0xFFF7F2 : 0xFFE082, alpha: twinkle * Math.min(1, p * 2) });
    }

    for (let f = 0; f < 28; f++) {
      const cycle = (elapsedSec * 0.85 + f / 28) % 1;
      const startX = stageBounds.xMin + stageW * 0.08 + ((f * 137) % Math.round(stageW * 0.84));
      const startY = 740 - (f % 4) * 65;
      const swirlX = Math.sin(cycle * Math.PI * 4 + f) * (1 - cycle) * 95;
      const curX = startX + (motherCenterX - startX) * (cycle * cycle) + swirlX;
      const curY = startY + (motherCenterY - startY) * cycle;
      const pSize = 5.5 * (1 - cycle * 0.45);

      starAndBoltGfx.ellipse(curX, curY, pSize, pSize * 0.6)
        .fill({ color: f % 2 === 0 ? 0xFF8FAB : 0xFFC2D1, alpha: 0.85 * (1 - cycle * 0.3) })
        .stroke({ color: 0x6B3A5B, width: 1.2 });
    }

    // 2. Tia Sấm Chớp Hư Không giáng ngang bầu trời:
    if (p < 0.75 && Math.sin(elapsedSec * 28) > -0.2) {
      for (let b = 0; b < 4; b++) {
        const angle = (b * Math.PI * 0.5) + elapsedSec * 1.8;
        let lx = motherCenterX;
        let ly = motherCenterY;
        starAndBoltGfx.moveTo(lx, ly);
        for (let seg = 1; seg <= 5; seg++) {
          const r = seg * 85;
          const jitter = Math.sin(elapsedSec * 45 + b * 7 + seg * 13) * 26;
          lx = motherCenterX + Math.cos(angle) * r + jitter;
          ly = motherCenterY + Math.sin(angle) * (r * 0.38) + jitter * 0.5;
          starAndBoltGfx.lineTo(lx, ly);
        }
        starAndBoltGfx.stroke({
          color: b % 2 === 0 ? 0xF72585 : 0x98E4D6,
          width: 3.2,
          alpha: 0.85,
          cap: 'round',
          join: 'round',
        });
      }
    }

    // 3. Đại Cổng Hư Không Mẹ TO GẤP 2.85 LẦN ở chính giữa đỉnh màn hình:
    const gateOpen = Math.min(1, Math.max(0, (p - 0.08) / 0.35));
    if (gateOpen > 0.01) {
      drawLeagueOfLegendsVoidPortal(
        motherPortalGfx,
        motherCenterX,
        motherCenterY,
        gateOpen,
        elapsedSec,
        99,
        MOTHER_PORTAL_SIZE_MULT
      );
    }

    // 4. Các Ký hiệu Toán học / Vật thể chui ra từ Đại Cổng Mẹ rồi chuyển sang bay lơ lửng:
    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      if (p < item.ejectStartRatio) {
        item.node.visible = false;
        continue;
      }
      item.node.visible = true;
      const localT = Math.min(1, (p - item.ejectStartRatio) / 0.34);
      const easeOut = 1 - Math.pow(1 - localT, 3);
      const arcBoostY = Math.sin(localT * Math.PI) * -65;

      const baseX = motherCenterX + (item.targetX - motherCenterX) * easeOut;
      const baseY = motherCenterY + (item.targetY - motherCenterY) * easeOut + arcBoostY;

      // Ngay khi văng ra, cộng luôn dao động lơ lửng không trọng lực:
      const floatWeight = localT * localT;
      item.node.x =
        baseX + Math.sin(elapsedSec * 2.1 + item.floatPhase) * item.floatAmpX * floatWeight;
      item.node.y =
        baseY + Math.cos(elapsedSec * 2.6 + item.floatPhase) * item.floatAmpY * floatWeight;
      item.node.scale.set(Math.min(1, 0.3 + localT * 0.7));
      item.node.rotation = Math.sin(elapsedSec * 1.8 + item.floatPhase) * 0.28;
    }
  }, signal);

  starAndBoltGfx.clear();
  return introLayer;
}

/**
 * 4X-03: Vẽ hiệu ứng Sấm Sét Hư Không "Soẹt Soẹt" (Jagged Void Lightning Bolts & Dimensional X-Slashes)
 * phóng ra từ tâm Đại Cổng Mẹ và các Cổng Con khi đóng sập cổng ở Outro!
 */
export function drawVoidOutroLightningSlashes(
  gfx: Graphics,
  motherCenterX: number,
  motherCenterY: number,
  portalPositions: Array<{ x: number; y: number }>,
  outroProgress: number, // 0 -> 1
  elapsedSec: number
): void {
  gfx.clear();
  if (outroProgress <= 0.02 || outroProgress >= 0.99) return;

  const fade = Math.sin(outroProgress * Math.PI);
  const boltColors = [0xF72585, 0x98E4D6, 0xFFE082, 0xFFF7F2, 0xD8B4E2];

  // A. 8 Tia Sấm Sét Zíc-Zắc ("Soẹt! Soẹt!") phóng tỏa từ tâm Đại Cổng Mẹ rạch ngang bầu trời:
  const numBolts = 8;
  for (let b = 0; b < numBolts; b++) {
    // Cho các tia sét nhấp nháy soẹt soẹt sống động:
    const activeWave = Math.sin(elapsedSec * 38 + b * 2.1);
    if (activeWave < -0.35) continue;

    const baseAngle = (b / numBolts) * Math.PI * 2 + outroProgress * 1.4;
    const maxLen = (140 + (b % 3) * 95) * (0.4 + Math.sin(outroProgress * Math.PI) * 0.9);
    const col = boltColors[b % boltColors.length]!;

    let lx = motherCenterX;
    let ly = motherCenterY;
    gfx.moveTo(lx, ly);

    const segments = 6;
    for (let s = 1; s <= segments; s++) {
      const ratio = s / segments;
      const dist = maxLen * ratio;
      const perpAngle = baseAngle + Math.PI * 0.5;
      const zag = (s === segments ? 0 : Math.sin(elapsedSec * 55 + b * 11 + s * 17) * 24);
      lx = motherCenterX + Math.cos(baseAngle) * dist + Math.cos(perpAngle) * zag;
      ly = motherCenterY + Math.sin(baseAngle) * (dist * 0.52) + Math.sin(perpAngle) * zag * 0.6;
      gfx.lineTo(lx, ly);
    }

    // Lõi tia sét trắng sáng + Viền hào quang điện tím/xanh ngọc:
    gfx.stroke({
      color: col,
      width: 4.2 * fade,
      alpha: 0.92 * fade,
      cap: 'round',
      join: 'round',
    });
  }

  // B. Vết Chém Tia Chớp Ngang ("Dimensional Seal Slash") khi cổng khép sập ở nửa sau Outro (outroProgress >= 0.35):
  if (outroProgress >= 0.35) {
    const slashP = (outroProgress - 0.35) / 0.65; // 0 -> 1
    const slashHalfW = 280 * Math.sin(slashP * Math.PI);
    const slashH = Math.max(1.5, 14 * (1 - slashP));

    // Vệt chém ánh sáng ngang qua Đại Cổng Mẹ:
    gfx.moveTo(motherCenterX - slashHalfW, motherCenterY)
      .lineTo(motherCenterX, motherCenterY - slashH)
      .lineTo(motherCenterX + slashHalfW, motherCenterY)
      .lineTo(motherCenterX, motherCenterY + slashH)
      .closePath()
      .fill({ color: 0xFFF7F2, alpha: 0.95 * (1 - slashP) })
      .stroke({ color: 0xF72585, width: 3.0 * (1 - slashP) });

    // Tia sét nhỏ soẹt qua từng Cổng Con khi đóng lại:
    for (let i = 0; i < portalPositions.length; i++) {
      const pt = portalPositions[i]!;
      const subW = 95 * Math.sin(slashP * Math.PI);
      gfx.moveTo(pt.x - subW, pt.y - 6)
        .lineTo(pt.x - subW * 0.3, pt.y + 8)
        .lineTo(pt.x + subW * 0.3, pt.y - 8)
        .lineTo(pt.x + subW, pt.y + 5)
        .stroke({
          color: i % 2 === 0 ? 0x98E4D6 : 0xFFE082,
          width: 3.4 * (1 - slashP),
          alpha: 0.9 * (1 - slashP),
          cap: 'round',
          join: 'round',
        });
    }
  }
}

/**
 * Chế độ bốc thăm Máy Gắp Thú Arcade (Arcade Claw Machine) & Cổng Không Gian Đa Chiều — Phase 4.E
 * Cổng Không Gian Đa Chiều (One-Punch Man Blast's Hyperspace Gate) bốc người treo lơ lửng giữa không trung
 */
export const clawMode: PickMode = {
  id: 'claw',
  name: 'Máy Gắp Thú',
  description:
    'Cổng không gian đa chiều nứt toạc trên không, càng kim loại phóng xuống bốc người treo lơ lửng kèm bảng tên to rõ',
  weight: 5,

  expectedDurationMs(
    n: number,
    config?: Partial<Omit<PickModeContext['config'], 'dramaLevel'>> & { dramaLevel?: string }
  ): number {
    let dramaFactor = 1.0;
    if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
    if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
    const count = Math.max(1, n);
    const timeline = computeSequentialVoidPortalTimeline(count - 1, count, dramaFactor);
    const introMs = config?.reducedEffects ? 0 : Math.round(2050 * dramaFactor);
    const outroMs = Math.round(1150 * dramaFactor);
    return introMs + timeline.totalSequenceMs + outroMs + 1000;
  },

  /**
   * Hủy bỏ an toàn khẩn cấp khi timeout hoặc người dùng dừng giữa chừng
   */
  abort(_reason?: string): void {
    void _reason;
    activeAbortController?.abort();
    activeAbortController = null;
    if (activeVoidIntroLayer) {
      if (!(activeVoidIntroLayer as { destroyed?: boolean }).destroyed) {
        activeVoidIntroLayer.destroy({ children: true });
      }
      activeVoidIntroLayer = null;
    }
    for (const pa of activePortalClaws) {
      if (!pa.destroyed) {
        pa.destroy({ children: true });
      }
    }
    activePortalClaws = [];
    stage.clearAllWinnerNamePills();
    if (activeTimeline) {
      activeTimeline.stop();
      activeTimeline = null;
    }
    for (const claw of activeClaws) {
      claw.release();
      claw.destroy();
    }
    activeClaws = [];
    if (activeCapsule) {
      activeCapsule.destroy();
      activeCapsule = null;
    }
    if (activeEnclosure) {
      activeEnclosure.destroy();
      activeEnclosure = null;
    }
    if (activeGagManager) {
      activeGagManager.destroy();
      activeGagManager = null;
    }
    for (const sp of activeVictimSprites) {
      if (sp.root && !sp.root.destroyed) {
        worldScene.crowdManager?.charactersContainer?.addChild(sp.root);
      }
    }
    activeVictimSprites = [];
    if (worldScene.ufoLayer) {
      const children = worldScene.ufoLayer.removeChildren();
      for (const c of children) {
        if (c && !(c as { destroyed?: boolean }).destroyed) {
          c.destroy({ children: true });
        }
      }
    }
    speech.clearByOwner('claw');
    backdrop.resetAllEffects();
    actors.resetAll();
    // AUDIT-27: dọn đồng nhất cờ khóa cho cả Player lẫn NPC
    worldScene.crowdManager?.resetAll?.();
    camera.reset(0.2);
  },

  execute(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    return this.run(ctx, chosen);
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    activeAbortController?.abort();
    const ac = new AbortController();
    activeAbortController = ac;
    const myToken = ++runToken;
    const isCurrentRun = () => myToken === runToken;
    const app = worldScene.getApp();

    // 1. Đọc cấu hình clawSpeed, actorScale, cameraFocus từ ctx.config hoặc store
    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      backdrop.setEffect('flicker', { intensity: 0.8 });
      backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 });
      backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 });
      audio.play('ufo_arrive');
      try {
        ctx.reportProgress?.('intro', 0.2);
        if (chosen.length > 0) {
          actors.applyEffectToAll('panic', { intensity: 0.8 });
          speech.say(chosen[0]!.id, 'Cứu tuiii!', { owner: 'claw', ttl: 2000 });
        }
        audio.play('claw_drop');
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('action', 0.5);
        audio.play('claw_grip');
        backdrop.setEffect('shake', { intensity: 0.4, duration: 0.2 });
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('outro', 0.85);
        audio.play('claw_win');
        await new Promise((r) => setTimeout(r, 20));
        audio.play('result_pop');
        ctx.reportProgress?.('hoan_tat', 1.0);
      } finally {
        speech.clearByOwner('claw');
        backdrop.resetAllEffects();
        actors.resetAll();
      }
      return;
    }

    const screenWidth = app.screen.width;
    stage.clearAllWinnerNamePills();

    // Kích hoạt hiệu ứng nền chuẩn theo Phase 3e:
    // - flicker ánh sáng chập chờn như phòng máy arcade
    // - tint hồng neon dịu
    // - lightRays tia sáng từ trên rọi xuống
    backdrop.setEffect('flicker', { intensity: 0.8 });
    backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 });
    backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 });

    // 3. Tìm hoặc ánh xạ sprite tương ứng cho từng người được chọn (5A-06: getAllStreetSprites)
    const allSprites = worldScene.crowdManager.getAllStreetSprites
      ? worldScene.crowdManager.getAllStreetSprites()
      : [...worldScene.crowdManager.sprites];
    const chosenWithSprites: { sprite: PersonSprite; person: Person }[] = [];
    for (const p of chosen) {
      let sp = allSprites.find((s) => s.id === p.id || (s.person && s.person.id === p.id));
      if (!sp) {
        const actor = actors.get(p.id);
        if (actor && 'built' in actor) {
          sp = actor as PersonSprite;
        }
      }
      if (!sp) {
        sp = new PersonSprite(p, false, 0, screenWidth);
        worldScene.crowdManager.sprites.push(sp);
        worldScene.crowdManager.charactersContainer.addChild(sp.root);
        actors.register(sp);
      }
      chosenWithSprites.push({ sprite: sp, person: p });
    }

    if (chosenWithSprites.length === 0) {
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }
    activeVictimSprites = chosenWithSprites.map((item) => item.sprite);

    const durationFactor = ctx.config.reducedEffects ? 0.45 : 1.0;
    // 4W-03: Tăng thời gian treo ở cuối (suspendDuration = 850ms) kết hợp holdAfterAllAlignedMs (1750ms)
    const suspendDuration = Math.round(850 * durationFactor);
    // 4X-03: Pha Outro Đóng Cổng Hư Không (1150ms * durationFactor)
    const outroDurationMs = Math.round(1150 * durationFactor);
    let outroLightningGfx: Graphics | null = null;

    // 4V-03: Pha 0 — Đại Cảnh Intro Vũ Trụ & Khe Nứt Hư Không (2050ms)
    if (!ctx.config.reducedEffects) {
      ctx.reportProgress?.('void_cosmic_intro', 0.08);
      activeVoidIntroLayer = await runVoidCosmicIntroPhase(ctx, worldScene.ufoLayer, durationFactor, ac.signal);
      if (ac.signal.aborted) return;
    }

    // 4O-05: Khởi tạo 2 Layer riêng biệt để CÀI GẮP LUÔN NẰM PHÍA SAU NGƯỜI ĐƯỢC GẮP:
    worldScene.ufoLayer.sortableChildren = true;
    const clawAndPortalBackLayer = new Container();
    clawAndPortalBackLayer.label = 'clawAndPortalBackLayer';
    clawAndPortalBackLayer.zIndex = 20; // LAYER PHÍA SAU: Cổng Hư Không, Cáp & Càng Gắp!

    const capturedVictimsFrontLayer = new Container();
    capturedVictimsFrontLayer.label = 'capturedVictimsFrontLayer';
    capturedVictimsFrontLayer.zIndex = CANVAS_LAYERS.PELICAN_CAPTURED_LAYER; // capturedVictimsFrontLayer.zIndex = 850000

    worldScene.ufoLayer.addChild(clawAndPortalBackLayer, capturedVictimsFrontLayer);
    worldScene.ufoLayer.sortChildren();

    // 4E-08 & 4O-05: Khởi tạo Cổng Vào LẪN Cổng Đích Showcase (hàng ngang căn chỉnh)
    const portalSlots = chosenWithSprites.map((item, idx) => {
      const victim = item.sprite;
      const portalX = Math.max(90, Math.min(screenWidth - 90, victim.x + (idx % 2 === 0 ? 12 : -12)));
      const portalY = 175 + (idx % 2) * 38;
      const targetY = victim.y;
      const showcase = computeClawTeleportShowcaseSlot(idx, chosenWithSprites.length, stage.bounds, stage);

      const entranceActor = new PortalClawActor(portalX, portalY, idx);
      const showcaseActor = new PortalClawActor(showcase.showcaseX, showcase.exitPortalY, idx + 10);
      clawAndPortalBackLayer.addChild(entranceActor);
      clawAndPortalBackLayer.addChild(showcaseActor);
      showcaseActor.visible = false;
      showcaseActor.openScale = 0;

      return {
        victim,
        person: item.person,
        portalX,
        portalY,
        targetY,
        showcaseX: showcase.showcaseX,
        showcaseY: showcase.showcaseY,
        exitPortalY: showcase.exitPortalY,
        actor: entranceActor,
        showcaseActor,
        seed: idx * 1.5,
        attached: false,
        teleported: false,
        dropSoundPlayed: false,
      };
    });
    activePortalClaws = portalSlots.flatMap((s) => [s.actor, s.showcaseActor]);

    try {
      // 4L-11 & 4O-05: Chuỗi tuần tự mở Cổng Hư Không từng cổng một và gắp chậm rãi
      const timelines = portalSlots.map((_, idx) =>
        computeSequentialVoidPortalTimeline(idx, portalSlots.length, durationFactor)
      );
      const totalSequenceMs = Math.max(
        ...timelines.map((tl) => tl.totalSequenceMs)
      );

      audio.play('ufo_arrive');
      soundEffects.playVoidGalaxyImpactPortalOpen();
      actors.applyEffectToKind('person', 'panic', { intensity: 0.8 });
      actors.applyEffectToKind('creature', 'panic', { intensity: 0.85 });
      if (captionsEnabled(ctx.config)) {
        const bystander = allSprites.find((s) => !chosen.some((c) => c.id === s.id));
        if (bystander) {
          speech.say(bystander.id, getPanicLine('claw', ctx.config) || 'Cổng không gian nứt toạc trên đầu kìa!', {
            owner: 'claw',
            ttl: 2200,
          });
        }
      }

      ctx.reportProgress?.('hyperspace_portal_open', 0.20);

      // Phase 1 + 2: Tuần tự mở cổng, kéo chui qua Cổng Vào, tele sang Cổng Đích hàng ngang
      await runPhase(totalSequenceMs, (_t, sec) => {
        // 4W-03: Ký hiệu Toán học & Đại Cổng Mẹ tiếp tục bay lơ lửng bồng bềnh
        activeVoidIntroLayer?.updateFloatingRelics?.(sec, 0.55);
        const elapsedMs = sec * 1000;
        for (let i = 0; i < portalSlots.length; i++) {
          const slot = portalSlots[i]!;
          const tl = timelines[i]!;

          // A. Trạng thái mở Cổng Hư Không Cổng Vào của slot i:
          if (elapsedMs < tl.portalOpenStartMs) {
            slot.actor.openScale = 0;
            slot.actor.setClawPosition(slot.portalY, 0);
          } else if (elapsedMs < tl.clawDropStartMs) {
            const openT = (elapsedMs - tl.portalOpenStartMs) / Math.max(1, tl.portalOpenDurMs);
            slot.actor.openScale = Math.min(1, openT);
            slot.actor.setClawPosition(slot.portalY, 0.2);
            slot.actor.renderClaw(sec);
          } else {
            slot.actor.openScale = 1.0;
          }

          // B. Trạng thái Càng phóng xuống gắp người thứ i:
          if (elapsedMs < tl.clawDropStartMs) {
            if (slot.actor.openScale > 0) {
              slot.actor.setClawPosition(slot.portalY, 0.2);
              slot.actor.renderClaw(sec);
            }
          } else if (elapsedMs < tl.clawDropStartMs + tl.clawDropDurMs) {
            if (!slot.dropSoundPlayed) {
              slot.dropSoundPlayed = true;
              audio.play('claw_drop');
              soundEffects.playVoidClawChainLaunchAndPull();
            }
            const downT = (elapsedMs - tl.clawDropStartMs) / Math.max(1, tl.clawDropDurMs);
            const currentY = slot.portalY + (slot.targetY - 12 - slot.portalY) * downT;
            const openRatio = downT < 0.85 ? 0.2 + downT * 0.75 : 0.95 - (downT - 0.85) * 6;
            slot.actor.setClawPosition(currentY, Math.max(0.1, openRatio));
            slot.actor.renderClaw(sec);
          } else if (elapsedMs < tl.clawDropStartMs + tl.clawDropDurMs + tl.gripHoldDurMs) {
            // C1. Nhịp dừng giữ ngàm kẹp chặt mục tiêu dưới đất (gripHoldDurMs = 320ms):
            if (!slot.attached) {
              slot.attached = true;
              audio.play('claw_grip');
              slot.actor.attachVictim(slot.victim);
              slot.victim.markCapturedByMode(true);
              slot.victim.revealAsCapturedWinner();
              slot.victim.setPose('dangle', { lock: true, force: true });
              if (slot.victim.root.parent) {
                slot.victim.root.parent.removeChild(slot.victim.root);
              }
              capturedVictimsFrontLayer.addChild(slot.victim.root);
              slot.victim.root.scale.set(1, 1);
              stage.showWinnerNamePill(slot.victim);
              stage.syncWinnerNamePillPosition(slot.victim);
              stage.resolveWinnerPillCollisions();
            }
            slot.actor.setClawPosition(slot.targetY - 12, 0.08);
            slot.actor.renderClaw(sec);
            slot.victim.x = slot.portalX;
            slot.victim.y = slot.actor.currentClawTipY + 26;
            slot.victim.root.x = slot.victim.x;
            slot.victim.root.y = slot.victim.y;
            stage.syncWinnerNamePillPosition(slot.victim);
          } else {
            // C2. Kéo lên chui qua Cổng Vào & Tele ra Cổng Đích:
            if (!slot.attached) {
              slot.attached = true;
              audio.play('claw_grip');
              slot.actor.attachVictim(slot.victim);
              slot.victim.markCapturedByMode(true);
              slot.victim.revealAsCapturedWinner();
              slot.victim.setPose('dangle', { lock: true, force: true });
              if (slot.victim.root.parent) {
                slot.victim.root.parent.removeChild(slot.victim.root);
              }
              capturedVictimsFrontLayer.addChild(slot.victim.root);
              slot.victim.root.scale.set(1, 1);
              stage.showWinnerNamePill(slot.victim);
              stage.syncWinnerNamePillPosition(slot.victim);
              stage.resolveWinnerPillCollisions();
            }

            const liftStartMs = tl.clawDropStartMs + tl.clawDropDurMs + tl.gripHoldDurMs;
            const liftElapsed = elapsedMs - liftStartMs;

            if (liftElapsed < tl.clawLiftDurMs) {
              const liftP = liftElapsed / Math.max(1, tl.clawLiftDurMs);
              const currentY = (slot.targetY - 12) + (slot.portalY - (slot.targetY - 12)) * liftP;
              slot.actor.setClawPosition(currentY, 0.1);
              slot.actor.renderClaw(sec);

              const swing = Math.sin(sec * 5.5 + slot.seed) * 0.14;
              slot.victim.x = slot.portalX + Math.sin(swing) * 12;
              slot.victim.y = slot.actor.currentClawTipY + 26;
              slot.victim.root.rotation = swing * 0.75;
              slot.victim.root.x = slot.victim.x;
              slot.victim.root.y = slot.victim.y;

              // Chui qua Cổng Vào (liftP >= 0.75): thu nhỏ người và khép cổng
              if (liftP >= 0.75) {
                const shrink = Math.max(0.05, 1 - (liftP - 0.75) / 0.25);
                slot.victim.root.scale.set(shrink, shrink);
                slot.actor.openScale = shrink;
                stage.hideWinnerNamePill(slot.person.id);
              } else {
                slot.victim.root.scale.set(1, 1);
                slot.actor.openScale = 1.0;
                stage.showWinnerNamePill(slot.victim);
                stage.syncWinnerNamePillPosition(slot.victim);
              }
            } else {
              // BƯỚC SANG PHA TELE RA CỔNG ĐÍCH TẠI VỊ TRÍ HÀNG NGANG CĂN CHỈNH!
              slot.teleported = true;
              slot.actor.openScale = 0;
              slot.actor.visible = false;
              slot.showcaseActor.visible = true;

              const teleElapsed = liftElapsed - tl.clawLiftDurMs;
              const teleP = Math.min(1, teleElapsed / Math.max(1, tl.teleportShowcaseDurMs));
              const teleScale = Math.min(1, 0.05 + 0.95 * teleP);

              slot.victim.root.scale.set(teleScale, teleScale);
              slot.victim.x = slot.showcaseX;
              slot.victim.y = slot.showcaseY;
              slot.victim.root.position.set(slot.showcaseX, slot.showcaseY);
              slot.victim.root.rotation = Math.sin(sec * 4.5 + slot.seed) * 0.08;

              slot.showcaseActor.openScale = Math.min(1, teleP * 1.5);
              slot.showcaseActor.setClawPosition(slot.showcaseY - 18, 0.1);
              slot.showcaseActor.renderClaw(sec);

              stage.showWinnerNamePill(slot.victim);
              stage.syncWinnerNamePillPosition(slot.victim);
            }
          }
        }
        stage.resolveWinnerPillCollisions();
      }, ac.signal);

      if (ac.signal.aborted) return;

      // 4P-02: CHỐT CHẶN BẮT BUỘC: Đảm bảo 100% người được gắp đã ở đúng tọa độ căn chỉnh hàng ngang (showcaseX, showcaseY)
      for (let i = 0; i < portalSlots.length; i++) {
        const slot = portalSlots[i]!;
        slot.attached = true;
        slot.teleported = true;
        slot.victim.markCapturedByMode(true);
        slot.victim.revealAsCapturedWinner();
        if (slot.victim.root.parent !== capturedVictimsFrontLayer) {
          if (slot.victim.root.parent) {
            slot.victim.root.parent.removeChild(slot.victim.root);
          }
          capturedVictimsFrontLayer.addChild(slot.victim.root);
        }
        slot.victim.root.visible = true;
        slot.victim.root.alpha = 1;
        slot.victim.root.scale.set(1, 1);
        slot.victim.x = slot.showcaseX;
        slot.victim.y = slot.showcaseY;
        slot.victim.root.x = slot.showcaseX;
        slot.victim.root.y = slot.showcaseY;
        // 4V-05 & 4W-02: Căn CENTER động tuyệt đối khi bốc 1 người
        if (portalSlots.length === 1) {
          if (slot.victim.built?.root) {
            slot.victim.built.root.x = 0;
            slot.victim.built.root.y = 0;
          }
          const dynCenter = getDynamicStageCenterX(stage);
          slot.victim.root.x = dynCenter;
          slot.victim.x = dynCenter;
        }

        slot.actor.openScale = 0;
        slot.actor.visible = false;
        slot.showcaseActor.visible = true;
        slot.showcaseActor.openScale = 1.0;
        slot.showcaseActor.setClawPosition(slot.showcaseY - 18, 0.1);

        stage.showWinnerNamePill(slot.victim);
        stage.syncWinnerNamePillPosition(slot.victim);
      }
      stage.resolveWinnerPillCollisions();

      ctx.reportProgress?.('portal_lift_suspend', 0.70);

      // Phase 3: Tất cả treo lơ lửng ngay ngắn ở hàng ngang căn chỉnh (suspendDuration) để khán giả chiêm ngưỡng
      await runPhase(suspendDuration, (_t, sec) => {
        // 4W-03: Ký hiệu Toán học tiếp tục bay lơ lửng bồng bềnh trong suốt pha treo
        activeVoidIntroLayer?.updateFloatingRelics?.(sec, 0.55);
        for (const slot of portalSlots) {
          slot.actor.visible = false;
          slot.showcaseActor.visible = true;
          slot.showcaseActor.openScale = 1.0;
          slot.showcaseActor.setClawPosition(slot.showcaseY - 18, 0.1);
          slot.showcaseActor.renderClaw(sec);

          // 4V-05 & 4W-02 & 4X-02: Khi bốc 1 người tắt hẳn lắc ngang swing và ghim tâm màn hình động
          const dynCenter = getDynamicStageCenterX(stage);
          const swing = portalSlots.length === 1 ? 0 : Math.sin(sec * 4.5 + slot.seed) * 0.06;
          slot.victim.x = slot.showcaseX + (portalSlots.length === 1 ? 0 : Math.sin(swing) * 6);
          slot.victim.y = slot.showcaseY;
          if (portalSlots.length === 1) {
            if (slot.victim.built?.root) {
              slot.victim.built.root.x = 0;
              slot.victim.built.root.y = 0;
            }
            slot.victim.root.x = dynCenter;
            slot.victim.x = dynCenter;
          }
          slot.victim.root.scale.set(1, 1);
          slot.victim.root.rotation = swing;
          slot.victim.root.position.set(slot.victim.x, slot.victim.y);
          stage.showWinnerNamePill(slot.victim);
          stage.syncWinnerNamePillPosition(slot.victim);
        }
        stage.resolveWinnerPillCollisions();
      }, ac.signal);

      if (ac.signal.aborted) return;
      ctx.reportProgress?.('portal_warp_out', 0.90);

      // [4X-03]: Pha Outro Đóng Cổng Hư Không (1150ms * dramaFactor)
      // Rút người & ký hiệu toán chui ngược vào cổng, khép sập toàn bộ Cổng Con + Đại Cổng Mẹ,
      // đồng thời phóng 8 tia sấm sét Hư Không zíc-zắc + vết chém tia chớp ngang trước khi hiện kết quả!
      outroLightningGfx = new Graphics();
      outroLightningGfx.zIndex = CANVAS_LAYERS.CLAW_OUTRO_LIGHTNING; // outroLightningGfx.zIndex = 960000: Nổi rõ trên cùng khi đóng cổng!
      worldScene.ufoLayer.addChild(outroLightningGfx);

      soundEffects.playVoidPortalCollapseLightningSfx();
      soundEffects.playVoidPortalCollapseSlam();
      soundEffects.playUfoFlyAway();
      const camWithShake = camera as typeof camera & {
        shake?: (intensity: number, durationMs: number) => void;
      };
      if (typeof camWithShake.shake === 'function') {
        camWithShake.shake(5, 260);
      } else if (!ctx.config.reducedEffects) {
        worldScene.shake(260, 5);
      }

      const motherCenterX = getTrueViewportCenterX(stage);
      const motherCenterY = 150;
      const exitPortalCoords = portalSlots.map((s) => ({ x: s.showcaseX, y: s.exitPortalY }));

      await runPhase(outroDurationMs, (t, elapsedSec) => {
        const p = Math.min(1, Math.max(0, t));

        // 1. Nửa đầu Outro (p: 0 -> 0.55): Rút toàn bộ người đang treo & các ký hiệu toán học chui tọt vào trong Cổng!
        const retractT = Math.min(1, p / 0.55);
        const retractEase = retractT * retractT;

        for (let i = 0; i < portalSlots.length; i++) {
          const slot = portalSlots[i]!;
          const curY = slot.showcaseY + (slot.exitPortalY - slot.showcaseY) * retractEase;
          const shrink = Math.max(0, 1 - retractEase);

          slot.victim.x = slot.showcaseX;
          slot.victim.y = curY;
          slot.victim.root.x = slot.showcaseX;
          slot.victim.root.y = curY;
          slot.victim.root.scale.set(shrink, shrink);
          slot.showcaseActor.setClawPosition(curY - 18 * shrink, 0.1);

          if (retractT >= 0.45) {
            stage.hideWinnerNamePill(slot.victim.id);
          } else {
            stage.syncWinnerNamePillPosition(slot.victim);
          }
          if (retractT >= 0.98) {
            slot.victim.root.visible = false;
          }
        }

        // 2. Nửa sau Outro (p: 0.30 -> 1.0): Đóng sập toàn bộ các Cổng Con và Đại Cổng Mẹ (openScale: 1 -> 0):
        const collapseT = Math.max(0, Math.min(1, (p - 0.30) / 0.70));
        const openRemain = Math.max(0, 1 - collapseT);

        // Thu nhỏ & đóng Đại Cổng Mẹ + hút các ký hiệu toán học về tâm cổng:
        activeVoidIntroLayer?.collapseAndCloseMotherPortal?.(elapsedSec, openRemain);

        // Thu nhỏ & đóng từng Cổng Con:
        for (const slot of portalSlots) {
          slot.showcaseActor.openScale = openRemain;
          slot.showcaseActor.alpha = openRemain;
          slot.showcaseActor.renderClaw(elapsedSec);
        }

        // 3. Vẽ hiệu ứng Sấm Sét Hư Không "Soẹt Soẹt" rạch ngang các cổng đang đóng:
        if (outroLightningGfx) {
          drawVoidOutroLightningSlashes(
            outroLightningGfx,
            motherCenterX,
            motherCenterY,
            exitPortalCoords,
            p,
            elapsedSec
          );
        }

        // Làm sáng dần bầu trời trở lại:
        backdrop.setEffect('dim', { intensity: 0.68 * (1 - collapseT) });
      }, ac.signal);

      if (outroLightningGfx?.parent) {
        outroLightningGfx.parent.removeChild(outroLightningGfx);
      }
      outroLightningGfx?.destroy();
      outroLightningGfx = null;

      audio.play('result_pop');
      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      if (outroLightningGfx) {
        if (outroLightningGfx.parent) {
          outroLightningGfx.parent.removeChild(outroLightningGfx);
        }
        outroLightningGfx.destroy();
        outroLightningGfx = null;
      }
      // AUDIT-17: chỉ lượt hiện hành mới được dọn trạng thái toàn cục (lượt cũ đã bị abort() dọn rồi)
      const isCurrent = isCurrentRun();
      if (isCurrent && activeVoidIntroLayer && !activeVoidIntroLayer.destroyed) {
        activeVoidIntroLayer.destroy({ children: true });
        activeVoidIntroLayer = null;
      }
      for (const slot of portalSlots) {
        if (!slot.actor.destroyed) slot.actor.destroy({ children: true });
        if (!slot.showcaseActor.destroyed) slot.showcaseActor.destroy({ children: true });
      }
      for (const item of chosenWithSprites) {
        if (isCurrent && item.sprite.root && !item.sprite.root.destroyed) {
          worldScene.crowdManager?.charactersContainer?.addChild(item.sprite.root);
          if (typeof item.sprite.resetAfterRoundCleanup === 'function') {
            item.sprite.resetAfterRoundCleanup();
          } else {
            item.sprite.resetPose();
            item.sprite.isCaptured = false;
            item.sprite.isControlledByMode = false;
            item.sprite.isControlled = false;
            item.sprite.root.visible = true;
            item.sprite.root.alpha = 1;
            item.sprite.root.scale.set(1, 1);
          }
        }
      }
      if (isCurrent) {
        activePortalClaws = [];
        activeVictimSprites = [];
        stage.clearAllWinnerNamePills();
      }
      if (!clawAndPortalBackLayer.destroyed) {
        clawAndPortalBackLayer.destroy({ children: true });
      }
      if (!capturedVictimsFrontLayer.destroyed) {
        capturedVictimsFrontLayer.destroy({ children: false });
      }
      if (isCurrent) {
        const children = worldScene.ufoLayer.removeChildren();
        for (const c of children) {
          if (c && !c.destroyed) {
            c.destroy({ children: true });
          }
        }
        speech.clearByOwner('claw');
        backdrop.resetAllEffects();
        actors.resetAll();
        activeAbortController = null;
      }
      try {
        await camera.reset(0.2);
      } catch {
        // an toàn trong môi trường mock test
      }
    }
  },
};
