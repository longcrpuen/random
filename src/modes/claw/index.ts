import { Container } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop } from '../../world/scene';
import { actors } from '../../world/actors';
import { speech } from '../../world/speech';
import { camera } from '../../world/camera';
import { audio } from '../../audio/api';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { ClawActor } from './claw-actor';
import { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import { ClawGagManager } from './gags';
import { ChoreoTimeline } from '../../core/choreo';
import { PersonSprite } from '../../world/person-sprite';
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
 * 4O-05: Tính toán vị trí Hàng Ngang Căn Chỉnh Đều (Showcase Lineup Slots) sau khi Tele qua cổng
 * để TẤT CẢ CÁC TÊN đều hiện trọn vẹn 100%, không bao giờ đè lên nhau!
 */
export function computeClawTeleportShowcaseSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { showcaseX: number; showcaseY: number; exitPortalY: number } {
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
  let startX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowW * 0.5;

  // So le tổ ong giữa hàng chẵn và hàng lẻ khi có >= 2 hàng:
  if (totalRows >= 2 && itemsInRow === maxCols) {
    startX += row % 2 === 0 ? -26 : 26;
  }

  const showcaseX = itemsInRow === 1 ? 960 : startX + col * spacingX;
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
  const holdAfterAllAlignedMs = Math.round(1800 * dramaFactor);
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

function runPhase(
  durationMs: number,
  onFrame: (t: number, elapsedSec: number) => void
): Promise<void> {
  if (durationMs <= 0) {
    onFrame(1, 0);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const start = performance.now();
    const raf =
      typeof requestAnimationFrame === 'function'
        ? requestAnimationFrame
        : (cb: (t: number) => void) => setTimeout(() => cb(performance.now()), 16);
    const frame = (now: number) => {
      if (isAborted) {
        resolve();
        return;
      }
      const elapsed = now - start;
      const t = Math.min(1, elapsed / Math.max(1, durationMs));
      onFrame(t, elapsed / 1000);
      if (t < 1) {
        raf(frame);
      } else {
        resolve();
      }
    };
    raf(frame);
  });
}

// Quản lý biến trạng thái đang chạy phục vụ abort() khẩn cấp
let activeTimeline: ChoreoTimeline | null = null;
let activeGagManager: ClawGagManager | null = null;
let activeEnclosure: ArcadeEnclosure | null = null;
let activeClaws: ClawActor[] = [];
let activeCapsule: PrizeCapsuleActor | null = null;
let activePortalClaws: PortalClawActor[] = [];
let isAborted = false;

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

  expectedDurationMs(n: number, config?: any): number {
    let dramaFactor = 1.0;
    if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
    if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
    const count = Math.max(1, n);
    const timeline = computeSequentialVoidPortalTimeline(count - 1, count, dramaFactor);
    return timeline.totalSequenceMs + 4000;
  },

  /**
   * Hủy bỏ an toàn khẩn cấp khi timeout hoặc người dùng dừng giữa chừng
   */
  abort(_reason?: string): void {
    void _reason;
    isAborted = true;
    for (const pa of activePortalClaws) {
      pa.destroy();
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
    if (worldScene.ufoLayer) {
      worldScene.ufoLayer.removeChildren();
    }
    speech.clearByOwner('claw');
    backdrop.resetAllEffects();
    actors.resetAll();
    camera.reset(0.2);
  },

  execute(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    return this.run(ctx, chosen);
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;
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

    // 3. Tìm hoặc ánh xạ sprite tương ứng cho từng người được chọn
    const allSprites = [...worldScene.crowdManager.sprites];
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

    const durationFactor = ctx.config.reducedEffects ? 0.45 : 1.0;
    const suspendDuration = Math.round(1800 * durationFactor);
    const warpDuration = Math.round(450 * durationFactor);

    // 4O-05: Khởi tạo 2 Layer riêng biệt để CÀI GẮP LUÔN NẰM PHÍA SAU NGƯỜI ĐƯỢC GẮP:
    worldScene.ufoLayer.sortableChildren = true;
    const clawAndPortalBackLayer = new Container();
    clawAndPortalBackLayer.label = 'clawAndPortalBackLayer';
    clawAndPortalBackLayer.zIndex = 20; // LAYER PHÍA SAU: Cổng Hư Không, Cáp & Càng Gắp!

    const capturedVictimsFrontLayer = new Container();
    capturedVictimsFrontLayer.label = 'capturedVictimsFrontLayer';
    capturedVictimsFrontLayer.zIndex = 60; // LAYER PHÍA TRƯỚC: Người được gắp!

    worldScene.ufoLayer.addChild(clawAndPortalBackLayer, capturedVictimsFrontLayer);
    worldScene.ufoLayer.sortChildren();

    // 4E-08 & 4O-05: Khởi tạo Cổng Vào LẪN Cổng Đích Showcase (hàng ngang căn chỉnh)
    const portalSlots = chosenWithSprites.map((item, idx) => {
      const victim = item.sprite;
      const portalX = Math.max(90, Math.min(screenWidth - 90, victim.x + (idx % 2 === 0 ? 12 : -12)));
      const portalY = 175 + (idx % 2) * 38;
      const targetY = victim.y;
      const showcase = computeClawTeleportShowcaseSlot(idx, chosenWithSprites.length, stage.bounds);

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
      });

      if (isAborted) return;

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
        for (const slot of portalSlots) {
          slot.actor.visible = false;
          slot.showcaseActor.visible = true;
          slot.showcaseActor.openScale = 1.0;
          slot.showcaseActor.setClawPosition(slot.showcaseY - 18, 0.1);
          slot.showcaseActor.renderClaw(sec);

          const swing = Math.sin(sec * 4.5 + slot.seed) * 0.06;
          slot.victim.x = slot.showcaseX + Math.sin(swing) * 6;
          slot.victim.y = slot.showcaseY;
          slot.victim.root.scale.set(1, 1);
          slot.victim.root.rotation = swing;
          slot.victim.root.position.set(slot.victim.x, slot.victim.y);
          stage.showWinnerNamePill(slot.victim);
          stage.syncWinnerNamePillPosition(slot.victim);
        }
        stage.resolveWinnerPillCollisions();
      });

      if (isAborted) return;
      ctx.reportProgress?.('portal_warp_out', 0.90);
      audio.play('claw_win');

      // Phase 4: Thu vào cổng không gian & khép cổng (450ms)
      await runPhase(warpDuration, (t, sec) => {
        for (const slot of portalSlots) {
          slot.showcaseActor.setClawPosition(slot.showcaseY - 18, 0.1);
          slot.showcaseActor.openScale = Math.max(0, 1 - t * 1.2);
          slot.showcaseActor.renderClaw(sec);

          const victimScale = Math.max(0, 1 - t * 1.4);
          slot.victim.root.scale.set(victimScale, victimScale);

          if (t >= 0.3) {
            stage.hideWinnerNamePill(slot.person.id);
          }
          if (t >= 0.95) {
            slot.victim.root.visible = false;
          }
        }
      });

      audio.play('result_pop');
      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      for (const slot of portalSlots) {
        slot.actor.destroy();
        slot.showcaseActor.destroy();
      }
      activePortalClaws = [];
      stage.clearAllWinnerNamePills();
      clawAndPortalBackLayer.destroy({ children: true });
      capturedVictimsFrontLayer.destroy({ children: false });
      worldScene.ufoLayer.removeChildren();
      speech.clearByOwner('claw');
      backdrop.resetAllEffects();
      actors.resetAll();
      for (const item of chosenWithSprites) {
        if (item.sprite.root && !item.sprite.root.destroyed) {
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
      try {
        await camera.reset(0.2);
      } catch {
        // an toàn trong môi trường mock test
      }
    }
  },
};
