import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop } from '../../world/scene';
import { actors } from '../../world/actors';
import { speech } from '../../world/speech';
import { camera } from '../../world/camera';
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

import { PortalClawActor, drawOnePunchHyperspacePortal, drawAnimeSingularityBlackHole } from './portal-claw-actor';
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
export { PortalClawActor, drawOnePunchHyperspacePortal, drawAnimeSingularityBlackHole };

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

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;
    const app = worldScene.getApp();

    // 1. Đọc cấu hình clawSpeed, actorScale, cameraFocus từ ctx.config hoặc store
    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      backdrop.setEffect('flicker', { intensity: 0.8 });
      backdrop.setEffect('tint', { color: 0xffb7b2, intensity: 0.65 });
      backdrop.setEffect('lightRays', { intensity: 0.7, color: 0xffe082 });
      try {
        ctx.reportProgress?.('intro', 0.2);
        if (chosen.length > 0) {
          actors.applyEffectToAll('panic', { intensity: 0.8 });
          speech.say(chosen[0]!.id, 'Cứu tuiii!', { owner: 'claw', ttl: 2000 });
        }
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('action', 0.5);
        backdrop.setEffect('shake', { intensity: 0.4, duration: 0.2 });
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('outro', 0.85);
        await new Promise((r) => setTimeout(r, 20));
        ctx.reportProgress?.('hoan_tat', 1.0);
      } finally {
        speech.clearByOwner('claw');
        backdrop.resetAllEffects();
        actors.resetAll();
      }
      return;
    }

    const screenWidth = app.screen.width;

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
    const openDuration = Math.round(1100 * durationFactor);
    const {
      staggerIntervalMs,
      totalSequentialLiftMs,
      downDuration,
      upDuration,
    } = computeClawSequentialTiming(chosenWithSprites.length, ctx.config.reducedEffects);
    const suspendDuration = Math.round(900 * durationFactor);
    const warpDuration = Math.round(450 * durationFactor);

    // 4E-08: Khởi tạo các Cổng Không Gian Đa Chiều (One-Punch Man Blast Hyperspace Portal)
    const portalSlots = chosenWithSprites.map((item, idx) => {
      const victim = item.sprite;
      const portalX = Math.max(90, Math.min(screenWidth - 90, victim.x + (idx % 2 === 0 ? 12 : -12)));
      const portalY = 175 + (idx % 2) * 38;
      const targetY = victim.y;
      const portalActor = new PortalClawActor(portalX, portalY, idx);
      worldScene.ufoLayer.addChild(portalActor);
      return {
        victim,
        person: item.person,
        portalX,
        portalY,
        targetY,
        actor: portalActor,
        seed: idx * 1.5,
        attached: false,
      };
    });
    activePortalClaws = portalSlots.map((s) => s.actor);

    try {
      ctx.reportProgress?.('hyperspace_portal_open', 0.15);

      // Phase 1: Mở Cổng Không Gian Đa Chiều (1100ms)
      await runPhase(openDuration, (t, sec) => {
        for (const slot of portalSlots) {
          slot.actor.openScale = t;
          slot.actor.renderClaw(sec);
        }
      });

      if (isAborted) return;
      ctx.reportProgress?.('portal_snatch_descend', 0.40);

      // Phase 2: Kéo Tuần Tự Từng Người Một (4G-07: Staggered Sequential Snatch & Lift)
      // Mỗi người có thời gian kéo 820ms (260ms xuống + 560ms lên) và lệch pha staggerIntervalMs
      await runPhase(totalSequentialLiftMs, (_t, sec) => {
        const elapsedMs = sec * 1000;
        for (let i = 0; i < portalSlots.length; i++) {
          const slot = portalSlots[i]!;
          const slotStartMs = i * staggerIntervalMs;
          const slotElapsed = elapsedMs - slotStartMs;
          slot.actor.openScale = 1.0;

          if (slotElapsed < 0) {
            // Chưa đến lượt gắp của slot này: càng nằm trên cổng
            slot.actor.setClawPosition(slot.portalY, 0.2);
            slot.actor.renderClaw(sec);
          } else if (slotElapsed < downDuration) {
            // Càng phóng xuống (260ms)
            const downT = slotElapsed / Math.max(1, downDuration);
            const currentY = slot.portalY + (slot.targetY - 12 - slot.portalY) * downT;
            const openRatio = downT < 0.85 ? 0.2 + downT * 0.75 : 0.95 - (downT - 0.85) * 6;
            slot.actor.setClawPosition(currentY, Math.max(0.1, openRatio));
            slot.actor.renderClaw(sec);
          } else {
            // Kẹp trúng người và kéo lên (560ms)
            if (!slot.attached) {
              slot.attached = true;
              slot.actor.attachVictim(slot.victim);
              slot.victim.markCapturedByMode(true);
              slot.victim.setPose('dangle', { lock: true, force: true });
              slot.victim.root.scale.set(1, 1);
              stage.showWinnerNamePill(slot.victim);
              stage.syncWinnerNamePillPosition(slot.victim);
            }

            const upT = Math.min(1, (slotElapsed - downDuration) / Math.max(1, upDuration));
            const suspendY = slot.portalY + 105;
            const currentY = (slot.targetY - 12) + (suspendY - (slot.targetY - 12)) * upT;
            slot.actor.setClawPosition(currentY, 0.1);
            slot.actor.renderClaw(sec);

            // Ràng buộc tọa độ người bị kẹp đung đưa tự nhiên
            const swing = Math.sin(sec * 5.5 + slot.seed) * 0.14;
            slot.victim.x = slot.portalX + Math.sin(swing) * 14;
            slot.victim.y = slot.actor.currentClawTipY + 26;
            slot.victim.root.rotation = swing * 0.75;
            slot.victim.root.x = slot.victim.x;
            slot.victim.root.y = slot.victim.y;
            stage.showWinnerNamePill(slot.victim);
            stage.syncWinnerNamePillPosition(slot.victim);
          }
        }
      });

      if (isAborted) return;
      ctx.reportProgress?.('portal_lift_suspend', 0.70);

      // Phase 3: Tất cả treo lơ lửng cùng nhau (suspendDuration) để khán giả chiêm ngưỡng
      await runPhase(suspendDuration, (_t, sec) => {
        for (const slot of portalSlots) {
          if (!slot.attached) {
            slot.attached = true;
            slot.actor.attachVictim(slot.victim);
            slot.victim.markCapturedByMode(true);
            slot.victim.setPose('dangle', { lock: true, force: true });
            slot.victim.root.scale.set(1, 1);
            stage.showWinnerNamePill(slot.victim);
            stage.syncWinnerNamePillPosition(slot.victim);
          }
          const suspendY = slot.portalY + 105;
          slot.actor.setClawPosition(suspendY, 0.1);
          slot.actor.renderClaw(sec);

          const swing = Math.sin(sec * 5.5 + slot.seed) * 0.14;
          slot.victim.x = slot.portalX + Math.sin(swing) * 14;
          slot.victim.y = slot.actor.currentClawTipY + 26;
          slot.victim.root.rotation = swing * 0.75;
          slot.victim.root.x = slot.victim.x;
          slot.victim.root.y = slot.victim.y;
          stage.showWinnerNamePill(slot.victim);
          stage.syncWinnerNamePillPosition(slot.victim);
        }
      });

      if (isAborted) return;
      ctx.reportProgress?.('portal_warp_out', 0.90);

      // Phase 4: Thu vào cổng không gian & khép cổng (450ms)
      await runPhase(warpDuration, (t, sec) => {
        for (const slot of portalSlots) {
          const suspendY = slot.portalY + 105;
          const currentY = suspendY + (slot.portalY - suspendY) * t;
          slot.actor.setClawPosition(currentY, 0.1);
          slot.actor.openScale = Math.max(0, 1 - t * 1.2);
          slot.actor.renderClaw(sec);

          const victimScale = Math.max(0, 1 - t * 1.4);
          slot.victim.root.scale.set(victimScale, victimScale);
          slot.victim.y = currentY + 26 * (1 - t);
          slot.victim.root.y = slot.victim.y;

          if (t >= 0.3) {
            stage.hideWinnerNamePill(slot.person.id);
          }
          if (t >= 0.95) {
            slot.victim.root.visible = false;
          }
        }
      });

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      for (const slot of portalSlots) {
        slot.actor.destroy();
      }
      activePortalClaws = [];
      stage.clearAllWinnerNamePills();
      worldScene.ufoLayer.removeChildren();
      speech.clearByOwner('claw');
      backdrop.resetAllEffects();
      actors.resetAll();
      try {
        await camera.reset(0.2);
      } catch {
        // an toàn trong môi trường mock test
      }
    }
  },
};
