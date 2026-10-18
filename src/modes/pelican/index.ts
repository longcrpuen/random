import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { PelicanActor } from './pelican-actor';
import { DizzyStarsEffect } from './dizzy-stars';
import { SpitParticlesEffect } from './spit-particles';
import { ChoreoTimeline, ChoreoEase, choreo } from '../../core/choreo';
import { globalEventBus } from '../../core/event-bus';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { audio } from '../../audio/api';
import { soundEffects } from '../../audio/sound-effects';
import { speech } from '../../world/speech';
import { backdrop } from '../../world/scene/backdrop';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { Graphics, Container } from 'pixi.js';
import { STROKE_COLOR } from '../../world/style/stylekit';
import { PersonSprite } from '../../world/person-sprite';

export { PelicanActor } from './pelican-actor';
export { DizzyStarsEffect } from './dizzy-stars';
export { SpitParticlesEffect } from './spit-particles';

/**
 * 4G-10: Thuật toán Trải Rộng Điểm Rơi Hình Quạt Cho Mode Bồ Nông
 * Trải đều từ x = 190 đến x = 1730 (usableWidth = 1540px),
 * tối đa 5 người/hàng (cách nhau >= 310px), nếu N > 5 thì chia hàng so le sâu dần trên phố.
 */
export function computePelicanLandingSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { landX: number; landY: number } {
  const usableWidth = stageBounds.xMax - stageBounds.xMin - 380; // 1540px (từ x=190 đến x=1730)
  const maxCols = 5; // Tối đa 5 người trên 1 hàng ngang -> cách nhau >= 310px!
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const countInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = countInRow <= 1 ? 0 : Math.min(330, usableWidth / (countInRow - 1));
  const rowWidth = spacingX * (countInRow - 1);
  const startX =
    (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowWidth * 0.5 + (row % 2 === 1 ? 30 : 0);

  const landX = startX + col * spacingX;
  const landY = 435 + row * 120 + (col % 2) * 26; // So le nhẹ độ cao y giữa người chẵn và lẻ!
  return { landX, landY };
}

export const PELICAN_PANIC_QUIPS = [
  'Bồ nông ăn thịt người kìa!',
  'Chạy đii nó nuốt kìa!',
  'Cái mỏ nó to quá má ơi!',
  'Đừng ngoạm tui nha!',
  'Ủa chim bồ nông khổng lồ?!',
  'Né mau không nó hốt!',
  'Cứu tui, tui hổng ngon đâu!',
  'Trời ơi cái mỏ bự chảng!',
  'Gãy cánh giờ bồ nông ơi!',
  'Chim gì mà to dữ thần!',
];

export const PELICAN_DIZZY_QUIPS = [
  'Toàn mùi cá... tanh quá!',
  'Chóng mặt quá, sao bay tùm lum!',
  'Ủa tui vừa bị ĩa ra hả trời?!',
  'Cứu tui, ướt nhẹp cả người rồi!',
  'Ai bấm nút quay cuồng zậy?!',
  'Hết hồn chim én... à bồ nông!',
  'Đầu tui quay mòng mòng nè!',
  'Cái mỏ nó như cái nhà lầu!',
];

export class CartoonStarPuffEffect extends Container {
  private stars: { g: Graphics; vx: number; vy: number; rotSpeed: number; alpha: number }[] = [];
  public isFinished = false;

  constructor(x: number, y: number, dirX: number = 1) {
    super();
    this.position.set(x, y);
    const starColors = [0xFFE082, 0xFF8FAB, 0xFFF7F2];
    for (let i = 0; i < 6; i++) {
      const g = new Graphics();
      const angle = (i * Math.PI) / 3 + (Math.random() - 0.5) * 0.4;
      const speed = 80 + Math.random() * 80;
      const vx = (Math.cos(angle) * speed * dirX) / 60;
      const vy = (Math.sin(angle) * speed - 20) / 60;
      const r = 5 + Math.random() * 4;
      const col = starColors[i % starColors.length]!;

      // Ngôi sao 4 cánh cartoon xinh xắn
      g.moveTo(0, -r)
        .quadraticCurveTo(0, 0, r, 0)
        .quadraticCurveTo(0, 0, 0, r)
        .quadraticCurveTo(0, 0, -r, 0)
        .quadraticCurveTo(0, 0, 0, -r)
        .closePath()
        .fill(col)
        .stroke({ color: 0x6B3A5B, width: 1.5 });

      this.addChild(g);
      this.stars.push({ g, vx, vy, rotSpeed: (Math.random() - 0.5) * 0.3, alpha: 1.0 });
    }
  }

  public update(dt: number): void {
    let alive = 0;
    for (const s of this.stars) {
      if (s.alpha <= 0) continue;
      s.g.x += s.vx * dt * 60;
      s.g.y += s.vy * dt * 60;
      s.g.rotation += s.rotSpeed * dt * 60;
      s.alpha = Math.max(0, s.alpha - 0.035 * dt * 60);
      s.g.alpha = s.alpha;
      if (s.alpha > 0) alive++;
    }
    if (alive === 0) this.isFinished = true;
  }
}

/** Bộ điều khiển hủy an toàn cho Pelican Mode */
let activeAbortController: ((reason?: string) => void) | null = null;

/**
 * Chế độ bốc thăm Bồ Nông (Pelican Mode) — Phase 3f
 *
 * SỬA TRIỆT ĐỂ LỖI KẸT Ở GÓC MÀN HÌNH & CHẬM CÔNG BỐ:
 * 1. Quỹ đạo bay luôn tuân thủ và kẹp chặt trong `stage.bounds` và `stage.clamp`.
 * 2. Điều kiện tới đích có ngưỡng khoảng cách (`dist < 20px`) kết hợp hẹn giờ tối đa (timeout snap).
 * 3. Chốt chặn an toàn: Bọc từng bước bay bằng `choreo.step(name, { maxMs, onTimeout })` với phương án dự phòng.
 * 4. Cài đặt `abort(reason)` cho Pelican mode: Kể cả khi kẹt vẫn ép kết thúc ngay lập tức trong ngân sách thời gian và công bố kết quả.
 * 5. Kịch bản ngoạm và "ĩa ra / phun ra":
 *    - Mỏ và túi da liền khớp không hở khe, ngoạm đúng danh sách chosen (`assertTargetIsChosen`).
 *    - Bay vào giữa màn hình, vươn cổ rồi "ĩa ra / phun ra" từng người theo cung parabol hài hước.
 *    - Người tiếp đất có hiệu ứng squash & bounce, vòng sao choáng váng trên đầu, thích ứng hoàn hảo với `actorScale`.
 *    - CÔNG BỐ KẾT QUẢ NGAY LẬP TỨC khi người cuối cùng chạm đất.
 *    - Gọi `camera.focus` nhẹ khi bồ nông bay vào giữa nhả người; `camera.reset` khi xong.
 *    - Bắt buộc dùng StyleKit cho mọi nét vẽ viền mận.
 */
export const pelicanMode: PickMode = {
  id: 'pelican',
  name: 'Bồ Nông',
  description:
    'Bồ nông cute khổng lồ sà xuống ngoạm người vào túi mỏ phồng to rồi bay vào giữa ĩa ra từng người',
  weight: 5,

  abort(reason?: string): void {
    if (activeAbortController) {
      console.warn(`[PelicanMode] Kích hoạt abort khẩn cấp: ${reason ?? 'Unknown reason'}`);
      activeAbortController(reason);
      activeAbortController = null;
    }
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    // 1. Dev assertion: Xác nhận toàn bộ người trúng đều hợp lệ
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }

    let isAborted = false;
    let resolveActiveRun: (() => void) | null = null;
    let activeTimeline: ChoreoTimeline | null = null;

    activeAbortController = (_reason) => {
      void _reason;
      isAborted = true;
      if (activeTimeline) {
        activeTimeline.stop();
      }
      choreo.stopAll();
      camera.reset(0.1).catch(() => {});
      if (resolveActiveRun) {
        resolveActiveRun();
        resolveActiveRun = null;
      }
    };

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      return new Promise<void>((resolve) => {
        resolveActiveRun = resolve;
        void (async () => {
          try {
          backdrop.setEffect('wind', { intensity: 1.0 });
          backdrop.setEffect('shake', { intensity: 0.4 });
          worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
          worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });

          ctx.reportProgress?.('intro', 0.2);
          ctx.reportProgress?.('bay_vao', 0.2);
          await new Promise((r) => setTimeout(r, 20));
          if (isAborted) return;

          ctx.reportProgress?.('action', 0.5);
          ctx.reportProgress?.('ngoam_nguoi', 0.5);
          await new Promise((r) => setTimeout(r, 20));
          if (isAborted) return;

          if (ctx.config.cameraFocus !== false) {
            camera
              .focus([{ x: stage.bounds.width / 2, y: stage.bounds.height / 2 }], {
                zoom: 1.25,
                duration: 0.05,
              })
              .catch(() => {});
          }

          ctx.reportProgress?.('outro', 0.85);
          ctx.reportProgress?.('ia_ra', 0.8);
          await new Promise((r) => setTimeout(r, 20));
          if (isAborted) return;

          await camera.reset({ duration: 0.05 }).catch(() => {});

          ctx.reportProgress?.('hoan_tat', 1.0);
        } finally {
          backdrop.resetEffect('wind');
          backdrop.resetEffect('shake');
          worldScene.actors.resetAll();
          speech.clearByOwner('pelican');
          activeAbortController = null;
        }
      })().finally(() => {
        resolve();
      });
    });
  }

  return new Promise<void>((resolve) => {
    resolveActiveRun = resolve;
    void (async () => {
      // Toàn bộ thông số tọa độ logic chuẩn từ Stage Subsystem (Phase 3f)
      const bounds = stage.bounds;
      const screenWidth = bounds.width;
      const groundY = Math.max(320, Math.round(bounds.height * 0.60));
      const actorScale = stage.actorScale;

      // Hệ số thời gian theo mức kịch tính (dramaLevel)
      let dramaFactor = 1.0;
      if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
      if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

      const showCaptions = captionsEnabled(ctx.config);
      const timeScale = Math.max(0.001, choreo.getTimeScale());

      // 1. ÁNH XẠ VÀ KẸP TỌA ĐỘ TOÀN BỘ NGƯỜI ĐƯỢC CHỌN VÀO STAGE.BOUNDS
      const allSprites = [...worldScene.crowdManager.sprites];
      const chosenIds = new Set(chosen.map((p) => p.id));
      const chosenSprites: PersonSprite[] = [];

      for (const p of chosen) {
        assertTargetIsChosen(p.id, chosen);
        let sp = allSprites.find((s) => s.id === p.id || (s.person && s.person.id === p.id));
        if (!sp) {
          const actor = worldScene.actors.get(p.id);
          if (actor && 'built' in actor) {
            sp = actor as PersonSprite;
          }
        }
        if (!sp) {
          sp = new PersonSprite(p, false, 0, screenWidth);
          worldScene.crowdManager.charactersContainer.addChild(sp.root);
          worldScene.crowdManager.sprites.push(sp);
        }

        // Kẹp an toàn tọa độ của nhân vật vào crowdBounds
        const clampedPos = stage.clampCrowd({
          x: Number.isFinite(sp.x) ? sp.x : bounds.xMin + screenWidth * 0.5,
          y: Number.isFinite(sp.y) ? sp.y : groundY,
        });
        sp.x = clampedPos.x;
        sp.y = clampedPos.y;
        sp.root.position.set(sp.x, sp.y);

        chosenSprites.push(sp);
      }

      const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

      // 2. KHỞI TẠO BỒ NÔNG & BÓNG ĐỔ STYLEKIT
      // YÊU CẦU D2 (Phase 3h): Thu nhỏ bồ nông chỉ còn khoảng 30-35% chiều rộng vùng nhìn thấy
      const pelican = new PelicanActor();
      const visibleWidth = stage?.visibleRect?.width || bounds.width || screenWidth;
      const targetWingspan = Math.round(visibleWidth * 0.32);
      pelican.setTargetWingspan(targetWingspan);

      // Điểm xuất phát an toàn bên ngoài mép trái
      pelican.x = bounds.xMin - targetWingspan * 0.35;
      pelican.y = groundY - 260;

      worldScene.ufoLayer.addChild(pelican);

      // Bóng bồ nông trên mặt đất bằng StyleKit
      const pelicanShadow = new Graphics();
      pelicanShadow
        .ellipse(0, 0, 75 * actorScale, 18 * actorScale)
        .fill({ color: STROKE_COLOR, alpha: 0.22 });
      worldScene.crowdManager.charactersContainer.addChild(pelicanShadow);

      const dizzyEffects: DizzyStarsEffect[] = [];
      const spitParticlesList: (SpitParticlesEffect | CartoonStarPuffEffect)[] = [];

      // Timeline cập nhật liên tục các hiệu ứng phụ
      const timeline = new ChoreoTimeline();
      activeTimeline = timeline;

      timeline.addTween({
        start: 0,
        duration: 40,
        ease: ChoreoEase.linear,
        onUpdate: (_progress, _eased, dt) => {
          dizzyEffects.forEach((d) => d.update(dt));
          for (let i = spitParticlesList.length - 1; i >= 0; i--) {
            const sp = spitParticlesList[i]!;
            sp.update(dt);
            if (sp.isFinished) {
              if (sp.parent) sp.parent.removeChild(sp);
              sp.destroy({ children: true });
              spitParticlesList.splice(i, 1);
            }
          }

          // Cập nhật bóng bồ nông
          if (pelicanShadow.parent) {
            pelicanShadow.x = pelican.x;
            pelicanShadow.y = groundY + 14;
            const altitude = Math.max(0, groundY - pelican.y);
            const shadowScale = Math.max(0.5, 1.25 - altitude / 320) * actorScale;
            pelicanShadow.scale.set(
              shadowScale * (pelican.getWingspan() / pelican.baseWingspan) * 0.65,
              shadowScale * 0.45
            );
            pelicanShadow.alpha = Math.max(0.06, 0.25 - altitude / 550);
          }
        },
      });

      // Bắt đầu chạy tween nền của timeline
      timeline.play().catch(() => {});

      try {
        // ==============================================================
        // BƯỚC 1: BỒ NÔNG BAY VÀO TỪ TRÊN CAO (ĐƯỢC BỌC CHỐT CHẶN AN TOÀN)
        // ==============================================================
        if (isAborted) return;
        ctx.reportProgress?.('intro', 0.15);

        // Hiệu ứng nền & đám đông
        backdrop.setEffect('wind', { intensity: 1.0 });
        worldScene.actors.applyEffectToAll('wind', { intensity: 0.95, direction: 1 });
        worldScene.actors.applyEffectToKind('person', 'panic', { intensity: 0.85 });
        worldScene.actors.applyEffectToKind('npc', 'panic', { intensity: 0.75 });
        worldScene.actors.applyEffectToKind('creature', 'panic', { intensity: 0.8 });
        audio.play('pelican_swoop');

        if (showCaptions) {
          bystanders.slice(0, 4).forEach((sprite, idx) => {
            const quip =
              getPanicLine('pelican', ctx.config) ||
              PELICAN_PANIC_QUIPS[(idx + ctx.round) % PELICAN_PANIC_QUIPS.length]!;
            speech.say(sprite.id, quip, { owner: 'pelican', ttl: 2200 });
          });
        }

        const entryStartX = pelican.x;
        const entryStartY = pelican.y;
        // Điểm đến bay vào luôn kẹp chặt trong stage.bounds
        const entryTarget = stage.clamp(
          { x: bounds.xMin + screenWidth * 0.42, y: groundY - 210 },
          40
        );

        const dur1 = 1.8 * dramaFactor;
        const maxMs1 = Math.round(2800 * dramaFactor);

        await choreo.step(
          'phase_1_fly_in',
          {
            maxMs: maxMs1,
            onTimeout: () => {
              pelican.x = entryTarget.x;
              pelican.y = entryTarget.y;
            },
          },
          () =>
            new Promise<void>((stepDone) => {
              const startT = performance.now();
              const durMs = dur1 * 1000;

              const loop = () => {
                if (isAborted) {
                  stepDone();
                  return;
                }
                const elapsed = performance.now() - startT;
                const t = Math.min(1.0, elapsed / durMs);
                const eased = ChoreoEase.easeOutQuad(t);

                pelican.x = entryStartX + (entryTarget.x - entryStartX) * eased;
                pelican.y =
                  entryStartY +
                  (entryTarget.y - entryStartY) * eased +
                  Math.sin(eased * Math.PI * 2) * 16;
                pelican.updateFlight(0.016);

                // Ngưỡng khoảng cách < 20px hoặc hết thời gian thì snap
                const dist = Math.hypot(entryTarget.x - pelican.x, entryTarget.y - pelican.y);
                if (dist < 20 || t >= 1.0) {
                  pelican.x = entryTarget.x;
                  pelican.y = entryTarget.y;
                  stepDone();
                  return;
                }

                if (typeof requestAnimationFrame !== 'undefined') {
                  requestAnimationFrame(loop);
                } else {
                  setTimeout(loop, 16);
                }
              };
              loop();
            })
        );

        // ==============================================================
        // BƯỚC 2: SÀ XUỐNG NGOẠM TỪNG NGƯỜI TRÚNG (CHỐT CHẶN AN TOÀN TỪNG NGƯỜI)
        // ==============================================================
        const victimCount = chosenSprites.length;

        for (let i = 0; i < victimCount; i++) {
          if (isAborted) return;
          const victim = chosenSprites[i]!;
          assertTargetIsChosen(victim.id, chosen);

          victim.setPose('armsUp');
          if (showCaptions) {
            const quip = getPanicLine('pelican', ctx.config) || 'Á á cái mỏ to kìa!';
            speech.say(victim.id, quip, { owner: 'pelican', ttl: 1500 });
          }
          backdrop.setEffect('shake', { intensity: 0.4, duration: 0.25 });
          audio.play('pelican_swoop');

          // Tính toán tọa độ sà xuống chính xác và kẹp trong bounds
          const swoopStartX = pelican.x;
          const swoopStartY = pelican.y;
          const beakOffset = pelican.getBeakContactOffset();
          const targetX = victim.x - beakOffset.x * pelican.scale.x;
          const targetY = victim.y - 18 - beakOffset.y * pelican.scale.y;
          const clampedSwoopTarget = stage.clamp({ x: targetX, y: targetY }, 20);

          const swoopDur =
            (victimCount === 1 ? 1.3 : Math.max(0.55, 1.3 / Math.pow(victimCount, 0.35))) *
            dramaFactor;

          // 2.A: Swoop step
          await choreo.step(
            `swoop_down_${i}`,
            {
              maxMs: Math.round(2500 * dramaFactor),
              onTimeout: () => {
                pelican.x = clampedSwoopTarget.x;
                pelican.y = clampedSwoopTarget.y;
                pelican.beakOpenRatio = 1.0;
              },
            },
            () =>
              new Promise<void>((swoopDone) => {
                const startT = performance.now();
                const durMs = (swoopDur * 1000) / timeScale;

                const loop = () => {
                  if (isAborted) {
                    swoopDone();
                    return;
                  }
                  const elapsed = performance.now() - startT;
                  const t = Math.min(1.0, elapsed / durMs);
                  const eased = ChoreoEase.easeInQuad(t);

                  pelican.x = swoopStartX + (clampedSwoopTarget.x - swoopStartX) * eased;
                  pelican.y = swoopStartY + (clampedSwoopTarget.y - swoopStartY) * eased;

                  pelican.beakOpenRatio = t > 0.2 ? Math.min(1.0, (t - 0.2) / 0.8) : 0;
                  pelican.updateBeakAndPouch();
                  pelican.updateFlight(0.016);

                  const dist = Math.hypot(
                    clampedSwoopTarget.x - pelican.x,
                    clampedSwoopTarget.y - pelican.y
                  );
                  if (dist < 20 || t >= 1.0) {
                    pelican.x = clampedSwoopTarget.x;
                    pelican.y = clampedSwoopTarget.y;
                    swoopDone();
                    return;
                  }

                  if (typeof requestAnimationFrame !== 'undefined') {
                    requestAnimationFrame(loop);
                  } else {
                    setTimeout(loop, 16);
                  }
                };
                loop();
              })
          );

          if (isAborted) return;

          // 2.B: Swallow snap & Dramatic Pause (Pha 2: 550ms mỏ ngậm ực + túi núng nính + mồ hôi anime)
          await choreo.step(`swallow_snap_${i}`, { maxMs: Math.round(1400 * dramaFactor) }, async () => {
            pelican.beakOpenRatio = 0;
            victim.root.visible = false;
            if (victim.bubble) {
              victim.bubble.setVisible(false);
            }
            pelican.swallowPerson(victim);
            pelican.triggerPouchJiggle();
            pelican.showSweatDrop = true;
            pelican.updateBeakAndPouch();
            audio.play('pelican_gulp');
            if (!ctx.config.reducedEffects) {
              worldScene.shake(180, 2.2);
            }
            ctx.reportProgress?.('action', 0.2 + 0.35 * ((i + 1) / victimCount));
            // Dừng lơ lửng 550ms: túi mỏ núng nính + giọt mồ hôi trên thái dương
            await new Promise((r) => setTimeout(r, Math.round((550 * dramaFactor) / timeScale)));
          });

          if (isAborted) return;

          // 2.C: Lift up
          const liftStartY = pelican.y;
          const liftTargetY = stage.clamp({ x: pelican.x, y: groundY - 170 }, 20).y;
          const liftDur =
            (victimCount === 1 ? 0.30 : Math.max(0.14, 0.30 / Math.pow(victimCount, 0.4))) *
            dramaFactor;

          await choreo.step(
            `lift_up_${i}`,
            {
              maxMs: Math.round(900 * dramaFactor),
              onTimeout: () => {
                pelican.y = liftTargetY;
              },
            },
            () =>
              new Promise<void>((liftDone) => {
                const startT = performance.now();
                const durMs = (liftDur * 1000) / timeScale;

                const loop = () => {
                  if (isAborted) {
                    liftDone();
                    return;
                  }
                  const elapsed = performance.now() - startT;
                  const t = Math.min(1.0, elapsed / durMs);
                  const eased = ChoreoEase.easeOutQuad(t);

                  pelican.y = liftStartY + (liftTargetY - liftStartY) * eased;
                  pelican.updateFlight(0.016);

                  if (Math.abs(liftTargetY - pelican.y) < 15 || t >= 1.0) {
                    pelican.y = liftTargetY;
                    liftDone();
                    return;
                  }

                  if (typeof requestAnimationFrame !== 'undefined') {
                    requestAnimationFrame(loop);
                  } else {
                    setTimeout(loop, 16);
                  }
                };
                loop();
              })
          );
        }

        // ==============================================================
        // BƯỚC 3: BAY VÀO CHÍNH GIỮA MÀN HÌNH & CAMERA FOCUS
        // ==============================================================
        if (isAborted) return;
        const centerStartX = pelican.x;
        const centerStartY = pelican.y;
        const centerTarget = stage.clamp(
          { x: bounds.xMin + screenWidth * 0.5, y: groundY - 150 },
          40
        );
        const dur3 = 1.0 * dramaFactor;

        await choreo.step(
          'phase_3_center',
          {
            maxMs: Math.round(2200 * dramaFactor),
            onTimeout: () => {
              pelican.x = centerTarget.x;
              pelican.y = centerTarget.y;
              pelican.neckHeadContainer.rotation = 0;
            },
          },
          () =>
            new Promise<void>((centerDone) => {
              const startT = performance.now();
              const durMs = (dur3 * 1000) / timeScale;

              const loop = () => {
                if (isAborted) {
                  centerDone();
                  return;
                }
                const elapsed = performance.now() - startT;
                const t = Math.min(1.0, elapsed / durMs);
                const eased = ChoreoEase.easeInOutQuad(t);

                pelican.x = centerStartX + (centerTarget.x - centerStartX) * eased;
                pelican.y = centerStartY + (centerTarget.y - centerStartY) * eased;
                pelican.neckHeadContainer.rotation = -Math.sin(eased * Math.PI) * 0.22;
                pelican.updateFlight(0.016);

                const dist = Math.hypot(centerTarget.x - pelican.x, centerTarget.y - pelican.y);
                if (dist < 20 || t >= 1.0) {
                  pelican.x = centerTarget.x;
                  pelican.y = centerTarget.y;
                  pelican.neckHeadContainer.rotation = 0;
                  centerDone();
                  return;
                }

                if (typeof requestAnimationFrame !== 'undefined') {
                  requestAnimationFrame(loop);
                } else {
                  setTimeout(loop, 16);
                }
              };
              loop();
            })
        );

        if (isAborted) return;

        // Camera focus nhẹ vào bồ nông giữa sân khấu khi chuẩn bị nhả người
        if (ctx.config.cameraFocus !== false) {
          camera
            .focus([{ x: centerTarget.x, y: groundY - 40 }], { zoom: 1.25, duration: 0.5 })
            .catch(() => {});
        }

        // ==============================================================
        // BƯỚC 4: "PHUN RA / NHẢ NGƯỜI" ĐỒNG LOẠT TOÀN BỘ (4D-7)
        // MỘT cú phun mạnh duy nhất: tất cả N người cùng bay theo các cung parabol tỏa hình quạt
        // ==============================================================
        // Pha 1: Bồ nông hít hơi làm ngực phồng căng, má đỏ ửng #FF758F (450ms)
        pelican.isHoldingBreath = true;
        pelican.showSweatDrop = false;
        pelican.updateFlight(0.016);
        await new Promise((r) => setTimeout(r, Math.round((450 * dramaFactor) / timeScale)));

        // CUE PHUN RA ĐỒNG LOẠT: Mỏ há to, chúi tới trước bắn pháo cối "BÙM!", túi xẹp sạch ngay trong 1 nhịp
        pelican.isHoldingBreath = false;
        pelican.beakOpenRatio = 1.0;
        pelican.neckHeadContainer.rotation = 0.35;
        soundEffects.playPelicanSpit();
        audio.play('result_pop');

        globalEventBus.emit('mode:progress', { mode: 'pelican', phase: 'spit_all' } as any);

        const releasedAll = pelican.spitAllPersons();
        const beakOffset = pelican.getBeakContactOffset();
        const spitStartX = pelican.x + beakOffset.x * pelican.scale.x;
        const spitStartY = pelican.y + beakOffset.y * pelican.scale.y;

        releasedAll.forEach((item) => {
          const sp = item.sprite;
          sp.root.visible = true;
          sp.root.alpha = 1;
          sp.setPose('flail');
          sp.x = spitStartX;
          sp.y = spitStartY;
          sp.root.position.set(spitStartX, spitStartY);
        });

        // Chùm khói sao hoạt hình và giọt nước bọt tại miệng mỏ
        for (let p = 0; p < 2; p++) {
          const dir = p === 0 ? (pelican.scale.x >= 0 ? 1 : -1) : (pelican.scale.x >= 0 ? -1 : 1);
          const spitFx = new SpitParticlesEffect(spitStartX, spitStartY, dir);
          worldScene.crowdManager.charactersContainer.addChild(spitFx);
          spitParticlesList.push(spitFx);

          const starPuff = new CartoonStarPuffEffect(spitStartX, spitStartY, dir);
          worldScene.crowdManager.charactersContainer.addChild(starPuff);
          spitParticlesList.push(starPuff);
        }

        if (!ctx.config.reducedEffects) {
          worldScene.shake(200, 2.5);
        }
        ctx.reportProgress?.('ia_ra', 0.70);

        // 4G-10: Tính toán các điểm tiếp đất hình rẻ quạt rộng rãi khắp phố x ∈ [190, 1730]
        const landingSlots = chosenSprites.map((_, k) =>
          computePelicanLandingSlot(k, victimCount, stage.bounds)
        );

        const flightDur =
          (victimCount === 1 ? 1.05 : Math.max(0.75, 1.05 / Math.pow(victimCount, 0.25))) *
          dramaFactor;
        const durMs = (flightDur * 1000) / timeScale;

        // TẤT CẢ N NGƯỜI CÙNG BAY ĐỒNG LOẠT (chênh lệch bắt đầu = 0ms < 150ms)
        await choreo.step(
          'spit_flight_all',
          {
            maxMs: Math.round(durMs + 2000),
            onTimeout: () => {
              for (let k = 0; k < victimCount; k++) {
                const sp = chosenSprites[k]!;
                const slot = landingSlots[k]!;
                sp.x = slot.landX;
                sp.y = slot.landY;
                sp.root.position.set(slot.landX, slot.landY);
                sp.root.rotation = 0;
                sp.resetPose();
              }
              pelican.beakOpenRatio = 0;
              pelican.neckHeadContainer.rotation = 0;
            },
          },
          () =>
            new Promise<void>((parabolDone) => {
              const startT = performance.now();

              const loop = () => {
                if (isAborted) {
                  parabolDone();
                  return;
                }
                const elapsed = performance.now() - startT;
                const t = Math.min(1.0, elapsed / durMs);

                // Khép dần mỏ lại sau cú phun
                if (t > 0.25) {
                  pelican.beakOpenRatio = Math.max(0, 1.0 - (t - 0.25) * 2.5);
                  pelican.neckHeadContainer.rotation = Math.max(0, 0.35 - (t - 0.25) * 0.9);
                  pelican.updateBeakAndPouch();
                }

                // Cập nhật vị trí từng người theo quỹ đạo parabol tỏa hình quạt
                for (let k = 0; k < victimCount; k++) {
                  const sp = chosenSprites[k]!;
                  const slot = landingSlots[k]!;
                  const destX = slot.landX;
                  const destY = slot.landY;
                  const fanFactor = 1.0 + 0.35 * Math.sin(((k + 0.5) / victimCount) * Math.PI);
                  const arcHeight = (victimCount > 5 ? 70 : 100) * actorScale * fanFactor;

                  sp.x = spitStartX + (destX - spitStartX) * t;
                  sp.y = spitStartY + (destY - spitStartY) * t - Math.sin(t * Math.PI) * arcHeight;
                  sp.root.position.set(sp.x, sp.y);

                  // Xoay tít trên không
                  sp.root.rotation = t * Math.PI * 4 * (destX >= spitStartX ? 1 : -1);

                  // Cấm bóp méo nhân vật - scale đều x=y
                  sp.root.scale.set(actorScale, actorScale);
                  if (t > 0.8) {
                    const landT = (t - 0.8) / 0.2;
                    sp.applyLandingBounce(landT);
                  }

                  sp.syncTopmostCapturedNamePosition();
                }
                stage.resolveWinnerPillCollisions();

                if (t >= 1.0) {
                  parabolDone();
                  return;
                }

                if (typeof requestAnimationFrame !== 'undefined') {
                  requestAnimationFrame(loop);
                } else {
                  setTimeout(loop, 16);
                }
              };
              loop();
            })
        );

        if (isAborted) return;

        // TIẾP ĐẤT ĐỒNG LOẠT: Squash bounce, vòng sao choáng váng theo actorScale, bảng tên nổi bật
        soundEffects.playSquashBounce();
        audio.play('result_pop');
        if (!ctx.config.reducedEffects) {
          worldScene.shake(160, 2.0);
        }

        for (let k = 0; k < victimCount; k++) {
          const sp = chosenSprites[k]!;
          const slot = landingSlots[k]!;
          const destX = slot.landX;
          const destY = slot.landY;

          sp.y = destY;
          sp.x = destX;
          sp.root.position.set(destX, destY);
          sp.root.rotation = 0;
          sp.root.scale.set(actorScale, actorScale);
          sp.resetPose();

          // Vòng sao choáng váng thích ứng kích cỡ nhân vật actorScale
          const dizzy = new DizzyStarsEffect();
          dizzy.position.set(0, -68 * actorScale);
          dizzy.scale.set(actorScale, actorScale);
          sp.root.addChild(dizzy);
          dizzyEffects.push(dizzy);

          sp.revealAsCapturedWinner();
          sp.syncTopmostCapturedNamePosition();
          if (sp.bubble) {
            sp.bubble.setVisible(true);
          }

          if (showCaptions) {
            const quip = PELICAN_DIZZY_QUIPS[(k + ctx.round) % PELICAN_DIZZY_QUIPS.length]!;
            speech.say(sp.id, quip, { owner: 'pelican', ttl: 3500 });
          }

          globalEventBus.emit('mode:progress', { mode: 'pelican', phase: `landed_${k}` } as any);
        }
        stage.resolveWinnerPillCollisions();

        // CÔNG BỐ KẾT QUẢ: giữ nhịp choáng váng với vòng 3 ngôi sao và bong bóng tên phóng to đủ lâu (800ms)
        await new Promise((r) => setTimeout(r, Math.round((800 * dramaFactor) / timeScale)));
        await camera.reset({ duration: 0.25 }).catch(() => {});

        // ==============================================================
        // BƯỚC 5: BỒ NÔNG BAY THOÁT KHỎI KHUNG NHÌN VÀ CÔNG BỐ KẾT QUẢ
        // ==============================================================
        ctx.reportProgress?.('outro', 0.95);
        allSprites.forEach((s) => s.resetPose());
        worldScene.actors.resetAll();

        const exitStartX = pelican.x;
        const exitStartY = pelican.y;
        const exitTargetX = bounds.xMax + targetWingspan;
        const exitTargetY = bounds.yMin - 140;
        const exitDur = Math.max(0.85, 0.85 * dramaFactor);

        await choreo.step(
          'phase_5_exit',
          {
            maxMs: Math.round(exitDur * 1000 + 1500),
            onTimeout: () => {
              pelican.x = exitTargetX;
              pelican.y = exitTargetY;
            },
          },
          () =>
            new Promise<void>((exitDone) => {
              const startT = performance.now();
              const durMs = exitDur * 1000;

              const loop = () => {
                if (isAborted) {
                  exitDone();
                  return;
                }
                const elapsed = performance.now() - startT;
                const t = Math.min(1.0, elapsed / durMs);
                const eased = ChoreoEase.easeInQuad(t);

                pelican.x = exitStartX + (exitTargetX - exitStartX) * eased;
                pelican.y = exitStartY + (exitTargetY - exitStartY) * eased;
                pelican.updateFlight(0.016);

                if (t >= 1.0) {
                  pelican.x = exitTargetX;
                  pelican.y = exitTargetY;
                  exitDone();
                  return;
                }

                if (typeof requestAnimationFrame !== 'undefined') {
                  requestAnimationFrame(loop);
                } else {
                  setTimeout(loop, 16);
                }
              };
              loop();
            })
        );

        globalEventBus.emit('mode:progress', { mode: 'pelican', phase: 'outro_done' } as any);
        await choreo.step('outro_done', { maxMs: 100 }, async () => {});

        // CÔNG BỐ NGAY KẾT QUẢ
        ctx.reportProgress?.('hoan_tat', 1.0);
        resolve();
      } finally {
        timeline.stop();
        activeTimeline = null;
        activeAbortController = null;

        // Dọn dẹp hiệu ứng phụ
        dizzyEffects.forEach((d) => {
          if (d.parent) d.parent.removeChild(d);
          d.destroy({ children: true });
        });
        spitParticlesList.forEach((sp) => {
          if (sp.parent) sp.parent.removeChild(sp);
          sp.destroy({ children: true });
        });

        if (pelicanShadow.parent) {
          pelicanShadow.parent.removeChild(pelicanShadow);
        }
        pelicanShadow.destroy();

        if (pelican.parent) {
          pelican.parent.removeChild(pelican);
        }
        pelican.destroy({ children: true });

        // Phục hồi nguyên vẹn các nhân vật theo kích cỡ actorScale
        chosenSprites.forEach((sprite) => {
          sprite.root.visible = true;
          sprite.root.alpha = 1;
          sprite.root.scale.set(stage.actorScale, stage.actorScale);
          sprite.root.rotation = 0;
          sprite.resetPose();
          if (sprite.bubble) {
            sprite.bubble.restoreName();
            sprite.bubble.setVisible(true);
          }
        });
        allSprites.forEach((s) => s.resetPose());

        backdrop.resetEffect('wind');
        backdrop.resetEffect('shake');
        worldScene.actors.resetAll();
        speech.clearByOwner('pelican');
        stage.clearAllWinnerNamePills();
        camera.reset(0.1).catch(() => {});
      }
    })().finally(() => {
      resolve();
    });
  });
},
  expectedDurationMs,
};

/**
 * Ước tính thời lượng cần thiết của Bồ Nông theo số lượng N người (4D-1 & 4D-7)
 */
export function expectedDurationMs(n: number, config?: any): number {
  const dramaFactor = config?.dramaLevel === 'thap' ? 0.75 : config?.dramaLevel === 'cao' ? 1.25 : 1.0;
  const introSec = 1.2;
  const swoopPerVictimSec = n === 1 ? 1.2 : Math.max(0.65, 1.2 / Math.pow(n, 0.25));
  const swoopTotalSec = n * swoopPerVictimSec;
  const centerSec = 0.9;
  const spitBreathSec = 0.45;
  const flightSec = n === 1 ? 1.05 : Math.max(0.75, 1.05 / Math.pow(n, 0.25));
  const celebrateSec = 0.8;
  const exitSec = 0.85;
  return Math.round(
    (introSec + swoopTotalSec + centerSec + spitBreathSec + flightSec + celebrateSec + exitSec) *
      1000 *
      dramaFactor
  );
}
