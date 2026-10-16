import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person, ClawSpeedSetting } from '../../core/types';
import { actors } from '../../world/actors';
import { speech } from '../../world/speech';
import { backdrop } from '../../world/scene';
import { camera } from '../../world/camera';
import { stage, type ActorScaleSetting } from '../../world/stage';
import { store } from '../../core/store';
import type { ClawActor } from './claw-actor';
import type { ArcadeEnclosure, PrizeCapsuleActor } from './enclosure';
import type { ClawGagManager } from './gags';

// Hệ số tốc độ di chuyển và hoạt ảnh theo cấu hình clawSpeed (Phase 3f)
export const CLAW_SPEED_FACTORS: Record<ClawSpeedSetting, number> = {
  cham: 0.6, // Mặc định 0.6x theo CONTRACTS.md
  vua: 0.85,
  nhanh: 1.1,
};

/**
 * Trích xuất hệ số tốc độ (từ số, chuỗi cấu hình hoặc store)
 */
export function getClawSpeedFactor(setting?: ClawSpeedSetting | number): number {
  if (typeof setting === 'number') {
    return Math.max(0.2, Math.min(2.5, setting));
  }
  if (setting === 'nhanh') return CLAW_SPEED_FACTORS.nhanh;
  if (setting === 'vua') return CLAW_SPEED_FACTORS.vua;
  if (setting === 'cham') return CLAW_SPEED_FACTORS.cham;
  const storeVal = store.getState()?.config?.clawSpeed;
  if (storeVal && storeVal in CLAW_SPEED_FACTORS) {
    return CLAW_SPEED_FACTORS[storeVal as ClawSpeedSetting];
  }
  return CLAW_SPEED_FACTORS.cham; // Mặc định 'cham' (0.6)
}

// Danh sách câu thoại hoảng hốt khi né càng gắp hụt hoặc bị kẹp tuột
export const CLAW_PANIC_QUIPS = [
  'Né được rùi nha!',
  'Hụt rồi le le!',
  'Úi suýt trúng tui!',
  'Kẹp hụt rồi kìa!',
  'Càng gì mà lỏng le!',
  'Hú hồn chim én!',
  'Gắp trượt rùi bạn ơi!',
  'Cười xỉu luôn á!',
  'Đừng gắp tui nha!',
  'Tuột rùi le le!',
  'Ủa tha tui ra!',
  'Gắp nhầm người ùi!',
];

/**
 * Xác định số lần gắp hụt theo dramaLevel (Phase 3i - Mục J3):
 * - 'thap': 0% hụt (0 lần, luôn gắp trúng ngay).
 * - 'vua': ~30% hụt 1 lần, 70% gắp trúng ngay.
 * - 'cao': ~50% hụt 1 lần, 50% gắp trúng ngay.
 * - KHÔNG BAO GIỜ quá 1 lần (tối đa 1 lần hụt kịch tính có chủ ý).
 */
export function determineMissCount(dramaLevel: string | undefined, rng: () => number = Math.random): number {
  if (dramaLevel === 'thap') {
    return 0;
  }
  const r = rng();
  if (dramaLevel === 'cao') {
    return r < 0.50 ? 1 : 0;
  }
  // dramaLevel === 'vua' hoặc mặc định: ~30%
  return r < 0.30 ? 1 : 0;
}

/**
 * Kế hoạch hoạt động độc lập cho một Càng Gắp (Claw Plan)
 */
export interface ClawPlan {
  clawIndex: number;
  victim: PersonSprite;
  person: Person;
  missCount: number;
  aimTargetX: number;
  staggerSeconds: number;
  chuteSlotX: number;
  initialX: number;
}

/**
 * Khoảng cách tối thiểu giữa các càng gắp để tránh va chạm hoặc đè lên nhau
 */
export const MIN_CLAW_SEPARATION = 68;

/**
 * Lập kế hoạch cho một đợt gắp (batch) tối đa 4 người:
 * - Mỗi người trúng có 1 càng riêng độc lập.
 * - Các càng không nhắm cùng 1 người.
 * - Giữ khoảng cách tối thiểu giữa các càng để không đâm xuyên nhau.
 * - Các càng bắt đầu so le (stagger).
 * - Phân bổ làn trả giải (chuteSlotX) không bị đè chồng lên nhau.
 * - Tọa độ tuân thủ biên an toàn stage.bounds.
 */
export function planClawBatch(
  batch: { sprite: PersonSprite; person: Person }[],
  chuteX: number,
  screenWidth: number,
  dramaLevel: string | undefined,
  rng: () => number = Math.random
): ClawPlan[] {
  const count = batch.length;
  if (count === 0) return [];

  const plans: ClawPlan[] = [];
  const STAGGER_STEP = 0.28; // So le 280ms giữa các càng

  // Tính toán vị trí ngắm không trùng nhau
  const rawPositions = batch.map((item) => item.sprite.x);
  const adjustedPositions = [...rawPositions];

  const boundsMinX = stage.bounds?.xMin ?? 0;
  const boundsMaxX = stage.bounds?.xMax ?? screenWidth;
  const safeMinX = Math.max(70, boundsMinX + 70);
  const safeMaxX = Math.min(screenWidth - 70, boundsMaxX - 70);

  // Điều chỉnh khoảng cách tối thiểu giữa các mục tiêu gần nhau
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const diff = adjustedPositions[j]! - adjustedPositions[i]!;
      if (Math.abs(diff) < MIN_CLAW_SEPARATION) {
        const push = (MIN_CLAW_SEPARATION - Math.abs(diff)) * 0.5;
        if (diff >= 0) {
          adjustedPositions[i] = Math.max(safeMinX, adjustedPositions[i]! - push);
          adjustedPositions[j] = Math.min(safeMaxX, adjustedPositions[j]! + push);
        } else {
          adjustedPositions[i] = Math.min(safeMaxX, adjustedPositions[i]! + push);
          adjustedPositions[j] = Math.max(safeMinX, adjustedPositions[j]! - push);
        }
      }
    }
  }

  for (let i = 0; i < count; i++) {
    const item = batch[i]!;
    const aimX = Math.max(safeMinX, Math.min(safeMaxX, adjustedPositions[i]!));
    const stagger = i * STAGGER_STEP;

    // Vị trí đỗ xả giải thưởng lệch làn nhẹ quanh tâm phễu
    const chuteSlotX = chuteX + (i - (count - 1) * 0.5) * 24;

    // Vị trí xuất phát trên ray nóc
    const initialX = count === 1
      ? screenWidth * 0.5
      : safeMinX + (i * (safeMaxX - safeMinX)) / (count - 1);

    const misses = determineMissCount(dramaLevel, rng);

    plans.push({
      clawIndex: i,
      victim: item.sprite,
      person: item.person,
      missCount: misses,
      aimTargetX: aimX,
      staggerSeconds: stagger,
      chuteSlotX,
      initialX,
    });
  }

  return plans;
}

/**
 * Tham số xây dựng Timeline cho một đợt gắp
 */
export interface BuildBatchTimelineOptions {
  timeline: ChoreoTimeline;
  claws: ClawActor[];
  plans: ClawPlan[];
  enclosure: ArcadeEnclosure;
  capsule: PrizeCapsuleActor;
  gagManager: ClawGagManager;
  passerbySprites: PersonSprite[];
  groundY: number;
  clothingGagAllowed: boolean;
  clawSpeed?: ClawSpeedSetting | number;
  actorScale?: ActorScaleSetting | number;
  cameraFocus?: boolean;
  onShake?: (durationMs: number, intensity: number) => void;
  onProgress?: (step: string, progress: number) => void;
}

/**
 * Xây dựng ChoreoTimeline hoàn chỉnh cho một đợt gắp máy arcade:
 * Mỗi càng chạy máy trạng thái độc lập:
 * SWEEP & AIM -> ANTICIPATE -> [MISS -> GAG -> ASCEND -> RE-AIM]* -> HIT DROP -> GRIP -> LIFT -> TRANSPORT -> RELEASE
 * Sau đó viên Capsule rơi ra và mở nắp cùng nhịp với SFX result_pop.
 */
export function buildClawBatchTimeline(opts: BuildBatchTimelineOptions): ChoreoTimeline {
  const {
    timeline,
    claws,
    plans,
    enclosure,
    capsule,
    gagManager,
    passerbySprites,
    groundY,
    clothingGagAllowed,
    onShake,
    onProgress,
  } = opts;

  const speedFactor = getClawSpeedFactor(opts.clawSpeed);
  const timeScale = 1 / speedFactor;

  timeline.addLabel('start', 0);

  const clawFinishTimes: number[] = [];

  plans.forEach((plan) => {
    const { clawIndex, victim, missCount, staggerSeconds, chuteSlotX, initialX } = plan;
    const claw = claws[clawIndex]!;
    let mistakenVictim: PersonSprite | null = null;

    claw.carriageX = initialX;
    claw.clawX = initialX;
    claw.carriageY = 40;
    claw.clawY = 120;
    claw.groundY = groundY;
    claw.showLightRay = true;
    claw.openRatio = 0.8;
    if (opts.actorScale) {
      claw.setActorScale(opts.actorScale);
    }
    claw.updateClawPose();

    let t = staggerSeconds;

    // -------------------------------------------------------------
    // 1. QUÉT & NGẮM (SWEEP & AIM)
    // -------------------------------------------------------------
    const durAim = 0.6 * timeScale;
    const aimLabel = `claw_${clawIndex}_aim`;
    timeline.addLabel(aimLabel, t);
    timeline.addCue(aimLabel, {
      label: `${aimLabel}_cue`,
      sfx: 'claw_move',
      visual: () => {
        onProgress?.('intro', 0.25);
        // Khi càng khóa mục tiêu, người đó dừng lại ngước nhìn (pose)
        victim.isControlled = true;
        victim.setLookUp?.(true);
      },
    });

    const startX = claw.carriageX;
    timeline.addTween({
      start: aimLabel,
      duration: durAim,
      ease: ChoreoEase.easeInOutQuad,
      onUpdate: (_p, eased, dt) => {
        const targetX = victim.x;
        claw.carriageX = startX + (targetX - startX) * eased;
        claw.clawX = claw.carriageX;
        claw.addImpulse((Math.random() - 0.5) * 0.05);
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
      },
    });
    t += durAim;

    // -------------------------------------------------------------
    // 2. NGẮM NGHÍA / XÒE CÀNG (ANTICIPATE)
    // -------------------------------------------------------------
    const durAnticipate = 0.25 * timeScale;
    const antLabel = `claw_${clawIndex}_anticipate`;
    timeline.addLabel(antLabel, t);
    timeline.addCue(antLabel, {
      label: `${antLabel}_cue`,
      visual: () => {
        claw.openRatio = 0.98;
        claw.carriageX = victim.x;
        claw.clawX = victim.x;
        claw.updateClawPose();
        victim.isControlled = true;
        victim.setLookUp?.(true);
      },
    });
    timeline.addTween({
      start: antLabel,
      duration: durAnticipate,
      ease: ChoreoEase.linear,
      onUpdate: (_p, _eased, dt) => {
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
      },
    });
    t += durAnticipate;

    // -------------------------------------------------------------
    // 3. CÁC LẦN GẮP HỤT (MISS CYCLES) - 0 đến 2 lần theo dramaLevel
    // -------------------------------------------------------------
    for (let m = 0; m < missCount; m++) {
      const durMissDrop = 0.32 * timeScale;
      const missDropLabel = `claw_${clawIndex}_miss_drop_${m}`;
      timeline.addLabel(missDropLabel, t);
      timeline.addCue(missDropLabel, {
        label: `${missDropLabel}_cue`,
        sfx: 'claw_drop',
        visual: () => {
          onProgress?.('gap_hut', 0.4 + m * 0.1);
          // Thú và NPC hoảng loạn né khi càng hạ xuống
          actors.applyEffectToKind('creature', 'panic', { intensity: 0.8 });
          actors.applyEffectToKind('npc', 'panic', { intensity: 0.8 });
          actors.applyEffectToKind('prop', 'shake', { intensity: 0.3 });
        },
      });

      const missOffset = clawIndex % 2 === 0 ? 38 : -38;
      const startDropY = claw.clawY;
      const targetDropY = groundY + 12;
      timeline.addTween({
        start: missDropLabel,
        duration: durMissDrop,
        ease: ChoreoEase.easeInQuad,
        onUpdate: (_p, eased, dt) => {
          claw.clawY = startDropY + (targetDropY - startDropY) * eased;
          claw.carriageX = victim.x + missOffset;
          claw.clawX = claw.carriageX;
          claw.updatePhysics(dt);
          claw.updateClawPose();
          enclosure.update(dt);
        },
      });
      t += durMissDrop;

      // MOMENT CÀNG HỤT & GAG HÀI HƯỚNG
      const durMissGag = 0.26 * timeScale;
      const missImpactLabel = `claw_${clawIndex}_miss_impact_${m}`;
      timeline.addLabel(missImpactLabel, t);
      timeline.addCue(missImpactLabel, {
        label: `${missImpactLabel}_cue`,
        sfx: 'claw_miss',
        visual: () => {
          claw.openRatio = 0.3; // Khép hờ vì hụt
          claw.addImpulse(0.12); // Rung giật kim loại
          claw.spawnDust(groundY);
          backdrop.setEffect('shake', { intensity: 0.4, duration: 0.25 * timeScale });
          onShake?.(180 * timeScale, 2.0);

          // Diễn hoạt né đòn hài hước hoặc kẹp nhầm NPC rồi tuột ra
          const nearbyPasserby = passerbySprites.find(
            (s) => Math.abs(s.x - claw.clawX) < 90 && s !== victim && s.alive
          );

          if (nearbyPasserby) {
            // Người bị kẹp nhầm là NPC rồi tuột ra - gọi setPose 'dangle' có lock: true
            claw.attach(nearbyPasserby);
            nearbyPasserby.setPose?.('dangle', { lock: true });
            mistakenVictim = nearbyPasserby;
            const quip = CLAW_PANIC_QUIPS[Math.floor(Math.random() * CLAW_PANIC_QUIPS.length)]!;
            speech.say(nearbyPasserby.id, quip, { owner: 'claw', ttl: 2200 * timeScale });
          } else {
            // Nạn nhân chính cúi né hoảng loạn
            victim.setPose?.('panicRun', { direction: victim.x < claw.clawX ? -1 : 1 });
            actors.applyEffectToKind('creature', 'panic', { intensity: 0.85 });
            const quip = CLAW_PANIC_QUIPS[Math.floor(Math.random() * CLAW_PANIC_QUIPS.length)]!;
            speech.say(victim.id, quip, { owner: 'claw', ttl: 2200 * timeScale });
          }
        },
      });
      timeline.addTween({
        start: missImpactLabel,
        duration: durMissGag,
        ease: ChoreoEase.linear,
        onUpdate: (_p, _eased, dt) => {
          claw.updatePhysics(dt);
          claw.updateClawPose();
          enclosure.update(dt);
        },
      });
      t += durMissGag;

      // KÉO CÀNG LÊN LẠI ĐỂ THỬ LẠI - NẾU CÓ NPC BỊ KẸP THÌ TUỘT RA VÀ RƠI XUỐNG
      const durMissAscend = 0.32 * timeScale;
      const missAscendLabel = `claw_${clawIndex}_miss_ascend_${m}`;
      timeline.addLabel(missAscendLabel, t);
      timeline.addCue(missAscendLabel, {
        label: `${missAscendLabel}_cue`,
        visual: () => {
          if (mistakenVictim) {
            claw.release();
            mistakenVictim.unlockPose?.();
            mistakenVictim.setPose?.('flail');
            mistakenVictim.y = groundY;
            mistakenVictim.setPose?.('panicRun', { direction: Math.random() > 0.5 ? 1 : -1 });
            actors.applyEffectToKind('npc', 'panic', { intensity: 0.8 });
            mistakenVictim = null;
          }
        },
      });
      timeline.addTween({
        start: missAscendLabel,
        duration: durMissAscend,
        ease: ChoreoEase.easeOutQuad,
        onUpdate: (_p, eased, dt) => {
          claw.clawY = targetDropY - (targetDropY - 120) * eased;
          claw.updatePhysics(dt);
          claw.updateClawPose();
          enclosure.update(dt);
        },
      });
      t += durMissAscend;

      // CĂN LẠI TỌA ĐỘ VÀ MỞ RỘNG CÀNG (NGƯỜI DỪNG LẠI NGƯỚC NHÌN)
      const durReAim = 0.24 * timeScale;
      const reAimLabel = `claw_${clawIndex}_reaim_${m}`;
      timeline.addLabel(reAimLabel, t);
      timeline.addCue(reAimLabel, {
        label: `${reAimLabel}_cue`,
        sfx: 'claw_move',
        visual: () => {
          claw.openRatio = 0.98;
          claw.updateClawPose();
          victim.isControlled = true;
          victim.setLookUp?.(true);
        },
      });
      const reAimStartX = claw.carriageX;
      timeline.addTween({
        start: reAimLabel,
        duration: durReAim,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (_p, eased, dt) => {
          claw.carriageX = reAimStartX + (victim.x - reAimStartX) * eased;
          claw.clawX = claw.carriageX;
          claw.updatePhysics(dt);
          claw.updateClawPose();
          enclosure.update(dt);
        },
      });
      t += durReAim;
    }

    // -------------------------------------------------------------
    // 4. LẦN GẮP CHỐT HẠ (HIT DROP) - LUÔN GẮP TRÚNG NGƯỜI CHOSEN
    // -------------------------------------------------------------
    const durHitDrop = 0.40 * timeScale;
    const hitDropLabel = `claw_${clawIndex}_hit_drop`;
    timeline.addLabel(hitDropLabel, t);
    timeline.addCue(hitDropLabel, {
      label: `${hitDropLabel}_cue`,
      sfx: 'claw_drop',
      visual: () => {
        onProgress?.('action', 0.65);
        victim.isControlled = true;
        victim.setLookUp?.(true);
        if (opts.cameraFocus !== false) {
          camera.focus([victim], { zoom: 1.25, duration: Math.min(1.0, 0.8 * timeScale) });
        }
        actors.applyEffectToKind('creature', 'panic', { intensity: 0.85 });
        actors.applyEffectToKind('npc', 'panic', { intensity: 0.85 });
        actors.applyEffectToKind('prop', 'shake', { intensity: 0.3 });
      },
    });

    const hitStartDropY = claw.clawY;
    const hitTargetDropY = groundY + 12;
    timeline.addTween({
      start: hitDropLabel,
      duration: durHitDrop,
      ease: ChoreoEase.easeInQuad,
      onUpdate: (_p, eased, dt) => {
        claw.clawY = hitStartDropY + (hitTargetDropY - hitStartDropY) * eased;
        // Càng bám theo vị trí người mỗi frame trong lúc hạ nên KHÔNG thể hụt ngoài ý muốn
        claw.carriageX = victim.x;
        claw.clawX = victim.x;
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
      },
    });
    t += durHitDrop;

    // KẸP DÍNH MỤC TIÊU (GRIP) & KÍCH HOẠT GAG TRANG PHỤC VÀ POSE DANGLE
    const durGrip = 0.25 * timeScale;
    const gripLabel = `claw_${clawIndex}_grip`;
    timeline.addLabel(gripLabel, t);
    timeline.addCue(gripLabel, {
      label: `${gripLabel}_cue`,
      sfx: 'claw_grip',
      visual: () => {
        claw.attach(victim);
        victim.isControlled = true;
        victim.setPose?.('dangle', { lock: true });
        speech.say(victim.id, 'Cứu tuiii!', { owner: 'claw', ttl: 3000 * timeScale });
        gagManager.triggerClawGag(victim, clothingGagAllowed);
        claw.spawnDust(groundY);
        backdrop.setEffect('shake', { intensity: 0.45, duration: 0.3 * timeScale });
        onShake?.(220 * timeScale, 2.8);
        actors.applyEffectToKind('creature', 'panic', { intensity: 0.9 });
        actors.applyEffectToKind('npc', 'panic', { intensity: 0.9 });
      },
    });
    timeline.addTween({
      start: gripLabel,
      duration: durGrip,
      ease: ChoreoEase.linear,
      onUpdate: (_p, _eased, dt) => {
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
        gagManager.update(dt, groundY);
      },
    });
    t += durGrip;

    // KÉO NẠN NHÂN LÊN CAO (LIFT)
    const durLift = 0.55 * timeScale;
    const liftLabel = `claw_${clawIndex}_lift`;
    timeline.addLabel(liftLabel, t);
    const liftStartY = claw.clawY;
    const liftTargetY = groundY - 170;
    timeline.addTween({
      start: liftLabel,
      duration: durLift,
      ease: ChoreoEase.easeOutQuad,
      onUpdate: (_p, eased, dt) => {
        claw.clawY = liftStartY + (liftTargetY - liftStartY) * eased;
        claw.addImpulse((Math.random() - 0.5) * 0.04);
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
        gagManager.update(dt, groundY);
      },
    });
    t += durLift;

    // -------------------------------------------------------------
    // 5. VẬN CHUYỂN VỀ ỐNG XẢ (TRANSPORT TO CHUTE)
    // -------------------------------------------------------------
    const durTransport = 0.65 * timeScale;
    const transportLabel = `claw_${clawIndex}_transport`;
    timeline.addLabel(transportLabel, t);
    timeline.addCue(transportLabel, {
      label: `${transportLabel}_cue`,
      sfx: 'claw_move',
      visual: () => {
        onProgress?.('van_chuyen', 0.8);
      },
    });

    const transStartX = claw.carriageX;
    timeline.addTween({
      start: transportLabel,
      duration: durTransport,
      ease: ChoreoEase.easeInOutQuad,
      onUpdate: (_p, eased, dt) => {
        claw.carriageX = transStartX + (chuteSlotX - transStartX) * eased;
        claw.clawX = claw.carriageX;
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
        gagManager.update(dt, groundY);
      },
    });
    t += durTransport;

    // -------------------------------------------------------------
    // 6. THẢ NẠN NHÂN VÀO MIỆNG ỐNG QUÀ (RELEASE)
    // -------------------------------------------------------------
    const durRelease = 0.35 * timeScale;
    const releaseLabel = `claw_${clawIndex}_release`;
    timeline.addLabel(releaseLabel, t);
    timeline.addCue(releaseLabel, {
      label: `${releaseLabel}_cue`,
      sfx: 'claw_win',
      visual: () => {
        claw.release();
        victim.unlockPose?.();
      },
    });

    const victimStartY = victim.y;
    const victimDropY = enclosure.chuteTopY + 45;
    timeline.addTween({
      start: releaseLabel,
      duration: durRelease,
      ease: ChoreoEase.easeInQuad,
      onUpdate: (_p, eased, dt) => {
        victim.y = victimStartY + (victimDropY - victimStartY) * eased;
        if (victim.root) {
          victim.root.y = victim.y;
        }
        victim.root.alpha = Math.max(0, 1 - eased * 0.9);
        claw.updatePhysics(dt);
        claw.updateClawPose();
        enclosure.update(dt);
        gagManager.update(dt, groundY);
      },
      onComplete: () => {
        victim.root.visible = false;
        if (victim.bubble) {
          victim.bubble.setVisible(false);
        }
      },
    });
    t += durRelease;

    clawFinishTimes.push(t);
  });

  // ---------------------------------------------------------------
  // 7. VIÊN CAPSULE RƠI RA VÀ BUNG MỞ CÙNG NHỊP VỚI RESULT_POP
  // ---------------------------------------------------------------
  const maxClawTime = clawFinishTimes.length > 0 ? Math.max(...clawFinishTimes) : 0;
  const capsuleStart = maxClawTime + 0.1;
  const capsuleDropLabel = 'capsule_drop';
  timeline.addLabel(capsuleDropLabel, capsuleStart);

  capsule.x = enclosure.chuteX;
  capsule.y = enclosure.chuteBottomY - 10;
  capsule.scale.set(0.2, 0.2);
  capsule.visible = true;

  // Quả cầu nảy tưng ra khỏi khay
  const durCapsuleBounce = 0.45;
  timeline.addTween({
    start: capsuleDropLabel,
    duration: durCapsuleBounce,
    ease: ChoreoEase.linear,
    onUpdate: (progress, _eased, dt) => {
      capsule.scale.set(0.2 + progress * 0.8, 0.2 + progress * 0.8);
      const bounce = Math.sin(progress * Math.PI) * 24;
      capsule.y = enclosure.chuteBottomY - 10 - bounce;
      enclosure.update(dt);
      gagManager.update(dt, groundY);
    },
  });

  // Điểm nổ nắp viên capsule kèm SFX result_pop
  const capsuleOpenTime = capsuleStart + durCapsuleBounce;
  const durCapsuleOpen = 0.5;
  timeline.addLabel('capsule_open', capsuleOpenTime);
  timeline.addCue(capsuleOpenTime, {
    label: 'result_pop_cue',
    sfx: 'result_pop',
    visual: () => {
      onProgress?.('outro', 0.9);
      backdrop.setEffect('shake', { intensity: 0.3, duration: 0.2 });
      onShake?.(180, 2.0);
    },
  });

  timeline.addTween({
    start: 'capsule_open',
    duration: durCapsuleOpen,
    ease: ChoreoEase.easeOutBack,
    onUpdate: (_progress, eased, dt) => {
      capsule.setOpen(eased);
      enclosure.update(dt);
      gagManager.update(dt, groundY);
    },
  });

  // Giai đoạn Outro: Máy gắp nhấc càng lên khỏi khung và dọn sạch (tối thiểu ~0.8s)
  const durClawRetract = 0.85 * timeScale;
  const retractStart = capsuleOpenTime + durCapsuleOpen;
  timeline.addLabel('claw_retract', retractStart);

  timeline.addTween({
    start: 'claw_retract',
    duration: durClawRetract,
    ease: ChoreoEase.easeInQuad,
    onUpdate: (prog, eased, dt) => {
      claws.forEach((claw) => {
        // Càng nhấc hẳn lên trên đỉnh màn hình
        claw.y = -180 * eased;
      });
      enclosure.alpha = Math.max(0, 1 - prog * 1.2);
      enclosure.update(dt);
    },
  });

  timeline.addLabel('finish', retractStart + durClawRetract);

  return timeline;
}
