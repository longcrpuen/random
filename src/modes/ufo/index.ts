import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop, actors, speech } from '../../world/scene';
import { UFOActor } from './ufo-actor';
import { TractorBeam } from './beam';
import { UFOGagManager } from './gags';
import { VictimHighlightManager } from './highlight';
import { audio } from '../../audio/api';
import { choreo, ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { getPanicLine } from '../../core/quips';
import { assertTargetIsChosen } from '../../core/engine';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { Container, Graphics } from 'pixi.js';

interface PropOriginalState {
  container: Container;
  baseY: number;
  baseRot: number;
  weight: number; // 0.3 = nhẹ (bay cao), 1.0 = nặng (nhấc nhẹ)
}

export interface UFOPickMode extends PickMode {
  hatchPoint(): { x: number; y: number };
  abort(reason?: string): void;
}

// Danh sách câu thoại hoảng hốt (hỗ trợ tương thích ngược cho test suites)
export const PANIC_QUIPS = [
  'Á!',
  'Chạy đii!',
  'Mẹ ơi!',
  'Ủa cái gì dợ?!',
  'Á á á!',
  'Cứu tui với!',
  'Trời ơi đất hỡi!',
  'Đĩa bay kìa bà con!',
  'Chạy mau lên!',
  'Gì sáng chói dạ?!',
  'Mẹ ơi cứu con!',
  'Hút tui là tui la ó!',
  'Chuyện tâm linh đó!',
  'Chạy đi má ơi!',
];

let activeUfoActor: UFOActor | null = null;
let activeAbortHandler: ((reason?: string) => void) | null = null;

/**
 * Đánh giá điểm trên đường cong Bezier bậc 3 (Cubic Bezier curve)
 */
function cubicBezier(
  p0: { x: number; y: number },
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  p3: { x: number; y: number },
  t: number
): { x: number; y: number } {
  const u = Math.max(0, Math.min(1, t));
  const oneMinusU = 1 - u;
  const a = oneMinusU * oneMinusU * oneMinusU;
  const b = 3 * oneMinusU * oneMinusU * u;
  const c = 3 * oneMinusU * u * u;
  const d = u * u * u;

  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

/**
 * Chế độ bốc thăm Đĩa Bay UFO — Flagship Pick Mode (Phase 3f)
 * - Tái tạo UFO cao cấp với Bò Phi Công (CowPilotActor) buồng lái kính, biểu cảm theo giai đoạn:
 *   * 'focused' (báo hiệu), 'pull' (bật tia hút), 'cheer'/'laugh' (hút trúng người), 'point' (nuốt người).
 *   * Tiếng bò kêu 'cow_moo' và câu thoại dí dỏm của Bò qua Speech API.
 * - Hút lôi cả người lên đĩa bay rõ ràng theo đường cong Bezier hội tụ về ufo.hatchPoint().
 * - Co giãn đàn hồi (squash & stretch), tóc và quần áo giật ngược lên theo lực hút.
 * - Thứ tự lớp hiển thị: Người bị hút nằm TRÊN tia sáng/khói tia và TRÊN đám đông, nhưng DƯỚI thân đĩa.
 * - Chui vào bụng đĩa qua Mask cắt theo mép bụng đĩa hp.y (không mờ dần, biến mất bên trong đĩa).
 * - Làm nổi bật người bị hút: Rim light sáng rực, đèn pha spotlight rọi vào, bubble tên phóng to nảy lên.
 * - Pose khóa: Nam 'armsUp' -> 'coverBoxers' khi tuột quần; Nữ 'holdSkirt' (không bao giờ mất quần); Khác 'flail'.
 * - Camera focus cận cảnh khi bật tia hút; Camera reset khi hoàn tất.
 * - Quỹ đạo bay và vị trí đĩa bay luôn tuân thủ nghiêm ngặt stage.bounds.
 * - Hỗ trợ abort(reason) dừng an toàn và tương thích cỡ nhân vật actorScale.
 */
export const ufoMode: UFOPickMode = {
  id: 'ufo',
  name: 'Đĩa Bay UFO',
  description: 'UFO xuất hiện phủ bóng, chiếu chùm sáng phản trọng lực hút người lên trời với Bò Phi Công cute và các trò đùa trang phục',
  weight: 5,

  hatchPoint(): { x: number; y: number } {
    return activeUfoActor ? activeUfoActor.hatchPoint() : { x: stage.centerX, y: stage.bounds.yMin + 140 };
  },

  abort(reason?: string): void {
    if (activeAbortHandler) {
      activeAbortHandler(reason);
    }
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn đồng bộ
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      backdrop.setEffect('dim', { intensity: 0.55 });
      backdrop.setEffect('tint', { intensity: 0.7, color: 0xd8b4e2 });
      backdrop.setEffect('wind', { intensity: 0.6 });
      backdrop.setEffect('flicker', { intensity: 0.7 });
      actors.applyEffectToAll('panic', { intensity: 0.8 });

      ctx.reportProgress?.('intro', 0.25);
      ctx.reportProgress?.('bao_hieu', 0.25);
      await new Promise((r) => setTimeout(r, 20));

      if (ctx.config.cameraFocus !== false && chosen.length > 0) {
        const dummyTargets = chosen.map((_, i) => ({ x: 600 + i * 40, y: 500 }));
        void camera.focus(dummyTargets, { zoom: 1.25, duration: 0.4 });
      }

      backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
      backdrop.setEffect('shake', { intensity: 0.45, duration: 1.0 });
      actors.applyEffectToAll('lift', { intensity: 1.0, direction: 1 });
      actors.applyEffectToKind('npc', 'panic', { intensity: 1.0 });
      actors.applyEffectToKind('creature', 'float', { phase: 0 });

      ctx.reportProgress?.('action', 0.6);
      ctx.reportProgress?.('dang_hut', 0.6);
      await new Promise((r) => setTimeout(r, 20));

      ctx.reportProgress?.('outro', 0.85);
      await new Promise((r) => setTimeout(r, 20));

      void camera.reset(0.4);
      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');

      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));

    // Biên sân khấu an toàn stage.bounds (CONTRACTS.md Section 1)
    const bounds = stage.bounds;
    const minSafeX = bounds.xMin + 220;
    const maxSafeX = Math.max(minSafeX, bounds.xMax - 220);
    const ufoTargetX = Math.max(minSafeX, Math.min(maxSafeX, screenWidth * 0.5));

    // UFO nằm ở vị trí mà bụng đĩa nhìn thấy rõ trong khung hình (đáy đĩa cách mép trên màn hình đủ xa)
    const ufoTargetY = Math.max(bounds.yMin + 140, Math.min(groundY - 180, Math.round(screenHeight * 0.25)));

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // 1. Khởi tạo diễn viên & hiệu ứng
    const ufo = new UFOActor();
    const beam = new TractorBeam();
    const gagManager = new UFOGagManager(worldScene.ufoLayer);
    let highlightManager: VictimHighlightManager | null = null;
    activeUfoActor = ufo;

    // Đăng ký Bò Phi Công vào Actor Registry để nhận câu thoại Speech API
    actors.register(ufo.pilot);

    ufo.x = ufoTargetX;
    ufo.y = -180;
    ufo.setShadowVisible(false);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const remainingSprites = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Cấu hình vùng phủ mục tiêu cho chùm tia
    if (chosenSprites.length > 0) {
      const minX = Math.min(...chosenSprites.map((s) => s.x));
      const maxX = Math.max(...chosenSprites.map((s) => s.x));
      beam.setTargetZone(minX, maxX);
    }

    // Khởi tạo highlightManager
    highlightManager = new VictimHighlightManager(worldScene.ufoLayer);

    // Container hút người bị hút và Mask cắt tại mép cửa bụng đĩa
    const suctionContainer = new Container();
    suctionContainer.label = 'UFOSuctionContainer';

    const suctionMaskG = new Graphics();
    suctionMaskG.label = 'UFOSuctionMask';
    suctionContainer.mask = suctionMaskG;

    // SẮP XẾP THỨ TỰ LỚP HIỂN THỊ (Z-ORDER) THEO YÊU CẦU PHASE 3f:
    // 1. beam.root (Tia sáng, khói tia, rings đáy)
    // 2. highlightManager.root (Spotlight beams & Auras)
    // 3. suctionContainer (Người bị hút - NẰM TRÊN TIA SÁNG, TRÊN ĐÁM ĐÔNG, NHƯNG DƯỚI THÂN ĐĨA!)
    // 4. ufo.root (Thân đĩa bay, Bò Phi Công, vòm kính, vành đèn neon)
    // 5. suctionMaskG (Mask cắt mép bụng đĩa)
    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(highlightManager.root);
    worldScene.ufoLayer.addChild(suctionContainer);
    worldScene.ufoLayer.addChild(ufo.root);
    worldScene.ufoLayer.addChild(suctionMaskG);

    // Thu thập đồ vật đường phố để tác động trọng lực
    const propsStates: PropOriginalState[] = [];
    worldScene.propsLayer.children.forEach((child, index) => {
      let weight = 0.7;
      if (index === 9 || index === 7) weight = 0.35; // Chú chó nhỏ
      else if (index === 5 || index === 4) weight = 0.45; // Xe đạp
      else if (index === 6 || index === 3) weight = 0.55; // Thùng rác
      else if (index === 0 || index === 1) weight = 0.9; // Cây to

      propsStates.push({
        container: child as Container,
        baseY: child.y,
        baseRot: child.rotation,
        weight,
      });
    });

    // Tạo Trục Thời Gian Đồng Bộ (ChoreoTimeline) cho lượt bốc UFO
    const timeline = new ChoreoTimeline();
    let runningTime = 0;
    const swallowedVictims = new Set<string>();
    let isAborted = false;

    // Thiết lập Abort Handler cho engine chốt chặn thời gian
    activeAbortHandler = (reason?: string) => {
      if (isAborted) return;
      isAborted = true;
      timeline.cancel();
      audio.stop('ufo_beam_loop');
      void camera.reset(0.2);
      allSprites.forEach((s) => s.clearPose());
      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');
      console.warn(`[UFOMode] Aborted do: ${reason || 'engine budget timeout'}`);
    };

    try {
      // =========================================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.9s)
      // UFO xuất hiện phủ bóng, Bò phi công chăm chú quan sát (mood: 'focused'),
      // tiếng bò kêu 'cow_moo' và thoại Bò qua Speech API,
      // backdrop biến đổi (dim, tint tím, wind, flicker), toàn cảnh la hét
      // =========================================================================
      const durA = 1.9 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      // Cue bắt đầu: SFX ufo_arrive, bò kêu cow_moo, bóng đĩa bay, bò focused
      timeline.addCue('phase_a', {
        label: 'ufo_arrive_cue',
        sfx: 'ufo_arrive',
        visual: () => {
          ctx.reportProgress?.('intro', 0.2);
          ufo.setShadowVisible(true);

          // Bò Phi Công: biểu cảm focused chăm chú nhìn mặt đất
          ufo.pilot.setMood('focused');

          // Âm thanh bò kêu cow_moo
          audio.play('cow_moo');

          // Câu thoại Bò Phi Công qua SpeechManager
          speech.say(ufo.pilot.id, 'Ụ bòooo! Khóa mục tiêu!', { owner: 'ufo', ttl: 2000, priority: 2 });

          // 1. Hiệu ứng nền: tint tím nhạt (0xd8b4e2), dim, wind, flicker đèn
          backdrop.setEffect('dim', { intensity: 0.55 });
          backdrop.setEffect('tint', { intensity: 0.7, color: 0xd8b4e2 });
          backdrop.setEffect('wind', { intensity: 0.6 });
          backdrop.setEffect('flicker', { intensity: 0.65 });

          // 2. Tác động lên TOÀN BỘ diễn viên trong world.actors (người, NPC, thú, props)
          actors.applyEffectToAll('panic', { intensity: 0.6 });
          actors.applyEffectToKind('prop', 'wind', { intensity: 0.5, direction: 1 });

          // 3. Thoại đám đông ngẩng đầu ngơ ngác
          allSprites.forEach((sprite) => {
            sprite.setLookUp(true);
            speech.say(sprite.id, '???', { owner: 'ufo', ttl: 1100 });
          });
        },
      });

      // Cue hoảng loạn: phát panic_scream, chớp blackout, rung nhẹ, toàn cảnh tán loạn
      timeline.addCue(0.7 * dramaFactor, {
        label: 'panic_scream_cue',
        sfx: 'panic_scream',
        visual: () => {
          backdrop.setEffect('blackout', { intensity: 0.8, duration: 0.35 });
          backdrop.setEffect('shake', { intensity: 0.45, duration: 1.2 });

          actors.applyEffectToAll('panic', { intensity: 1.0 });
          actors.applyEffectToKind('creature', 'panic', { intensity: 1.0 });

          allSprites.forEach((sprite, idx) => {
            sprite.setLookUp(false);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);

            const panicLine = getPanicLine('ufo', ctx.config) || 'Á á á đĩa bay tới!';
            speech.say(sprite.id, panicLine, { owner: 'ufo', ttl: 2200 });
          });
        },
      });

      // Tween hạ cánh UFO với độ nảy trọng lượng và kẹp an toàn stage.bounds
      timeline.addTween({
        start: 'phase_a',
        duration: durA,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const dropEase = 1 - Math.pow(1 - t, 2.8);
          const dipBounce = t > 0.45 ? Math.sin(((t - 0.45) / 0.55) * Math.PI * 2) * Math.exp(-(t - 0.45) * 4) * 32 : 0;
          const rawY = -180 + (ufoTargetY - (-180)) * dropEase + dipBounce;
          const rawX = ufoTargetX + Math.sin(t * Math.PI * 2.5) * 12;

          // Kẹp an toàn theo stage.bounds
          const clamped = stage.clamp({ x: rawX, y: rawY }, 60);
          ufo.x = clamped.x;
          ufo.y = clamped.y;

          const tiltWobble = Math.sin(t * Math.PI * 4) * Math.max(0, 1 - t * 1.1) * 0.08;
          ufo.bodyContainer.rotation = tiltWobble;

          ufo.update(dt, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN B: HÚT THẬT (~2.2s)
      // Bò Phi Công kéo cần gạt (mood: 'pull'), thoại bò kéo cần,
      // Camera focus vào nhóm người trúng (zoom 1.25, duration 0.4s),
      // Bật tia tractor beam loop, camera rung, TẤT CẢ bay bồng bềnh đạp chân,
      // POSE KHÓA (lock: true): Nam 'armsUp' -> 'coverBoxers', Nữ 'holdSkirt', Khác 'flail'
      // =========================================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'ufo_beam_loop_start',
        sfx: () => {
          audio.loop('ufo_beam_loop');
        },
        visual: () => {
          ctx.reportProgress?.('action', 0.5);

          // Bò Phi Công kéo cần gạt điều khiển
          ufo.pilot.setMood('pull');
          speech.say(ufo.pilot.id, 'Kéo cần gạt! Bật máy hút!', { owner: 'ufo', ttl: 2000, priority: 2 });

          // Camera Focus cận cảnh vào nhóm người trúng (CONTRACTS.md Section 1.2)
          if (ctx.config.cameraFocus !== false && chosenSprites.length > 0) {
            void camera.focus(chosenSprites, { zoom: 1.25, duration: 0.4 });
          }

          // 1. Backdrop: tint tím đậm hơn, lightRays chiếu xuống, gió bão, rung chấn
          backdrop.setEffect('dim', { intensity: 0.75 });
          backdrop.setEffect('tint', { intensity: 0.85, color: 0xd8b4e2 });
          backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
          backdrop.setEffect('wind', { intensity: 0.85 });
          backdrop.setEffect('shake', { intensity: 0.45, duration: durB });
          backdrop.setEffect('flicker', { intensity: 0.5 });

          // 2. Tác động lên TOÀN BỘ diễn viên trong world.actors
          actors.applyEffectToAll('lift', { intensity: 1.0, direction: 1 });
          actors.applyEffectToKind('npc', 'panic', { intensity: 1.0 });
          actors.applyEffectToKind('creature', 'float', { phase: 0 });

          // 3. Thiết lập Pose KHÓA (lock: true) ban đầu khi vừa bị nhấc bổng
          allSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            const gender = sprite.person?.gender || sprite.built.config.gender;
            if (sprite.built.isCustomAvatar) {
              sprite.setPose('flail', { lock: true, force: true });
            } else if (gender === 'nam') {
              sprite.setPose('armsUp', { lock: true, force: true });
            } else if (gender === 'nu') {
              sprite.setPose('holdSkirt', { lock: true, force: true });
            } else {
              sprite.setPose('flail', { lock: true, force: true });
            }
            sprite.setStrugglingFloating(true);
          });

          // Thoại người bị nhấc
          chosenSprites.forEach((sprite) => {
            speech.say(sprite.id, 'Ủa sao chân lơ lửng rồi?!', { owner: 'ufo', ttl: 2000, priority: 2 });
          });
        },
      });

      // Cue gió giật giữa chừng: gió mạnh giật bay quần dài nam, nữ ghì váy, mũ bay
      timeline.addCue(durA + durB * 0.45, {
        label: 'mid_flight_wind_cue',
        visual: () => {
          backdrop.setEffect('wind', { intensity: 1.0, duration: 1.2 });
          actors.applyEffectToAll('wind', { intensity: 1.0, direction: 1 });

          // Kích hoạt trò đùa trang phục:
          // Nam tuột quần dài -> đổi sang coverBoxers (khóa pose lock: true)
          // Nữ ghì chặt váy không bao giờ mất váy!
          // Khác bay mũ!
          gagManager.triggerGagsForSprites(allSprites, ctx.config.clothingGagAllowed);
        },
      });

      timeline.addTween({
        start: 'phase_b',
        duration: durB,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const beamAlpha = Math.min(1, t * 3.5);
          beam.setAlpha(beamAlpha);
          beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);
          ufo.update(dt, groundY, screenWidth);

          // Cập nhật sinh vật (chú cún trên phố vùng vẫy chân)
          if (worldScene.dogActor) {
            worldScene.dogActor.playFlail(dt);
          }
          actors.applyEffectToKind('creature', 'float', { phase: runningTime });

          // Toàn bộ người bay lơ lửng bồng bềnh, chân đạp tay vẫy sống động
          allSprites.forEach((sprite, idx) => {
            if (!sprite.alive) return;
            const phaseOffset = idx * 0.7;
            const floatSpeed = 2.8;

            const maxLift = sprite.built.isCustomAvatar ? 55 : 42;
            const currentLift = Math.sin(t * Math.PI * 0.9) * maxLift;
            const swayY = Math.sin(runningTime * floatSpeed + phaseOffset) * 8;
            const swayRot = Math.sin(runningTime * 2.2 + phaseOffset) * 0.12;

            // Cập nhật pha chuyển động tay và chân liên tục để không bị pose tĩnh!
            sprite.poseOptions.armPhase = runningTime * 8 + phaseOffset;
            sprite.poseOptions.legPhase = runningTime * 8 + phaseOffset;

            sprite.setFloating(
              -(currentLift + swayY),
              swayRot,
              1 + Math.sin(runningTime * 3 + phaseOffset) * 0.04,
              1 - Math.sin(runningTime * 3 + phaseOffset) * 0.04
            );
          });

          // Đồ vật bay bổng
          propsStates.forEach((prop, idx) => {
            const phaseOffset = idx * 1.1;
            const liftAmount = (1 - prop.weight) * 55 * Math.sin(t * Math.PI * 0.85);
            const sway = Math.sin(runningTime * 3 + phaseOffset) * 6;
            prop.container.y = prop.baseY - (liftAmount + sway);
            prop.container.rotation = prop.baseRot + Math.sin(runningTime * 2.5 + phaseOffset) * 0.14 * (1 - prop.weight);
          });

          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN C: CHỐT & NUỐT VÀO BỤNG ĐĨA BAY (CUBIC BEZIER & MASK)
      // Bò Phi Công reo mừng/cười (mood: 'cheer'/'laugh'), tiếng bò 'cow_moo',
      // Người trúng được kéo DI CHUYỂN RÕ RÀNG theo đường cong Bezier hội tụ về ufo.hatchPoint(),
      // Lớp vẽ người trúng NẰM TRÊN tia sáng/khói tia và TRÊN đám đông, nhưng DƯỚI thân đĩa.
      // Co giãn đàn hồi squash & stretch, tóc và quần áo giật ngược theo lực hút.
      // Đến cửa đĩa thì chui vào có MASK cắt theo hp.y, đĩa nhún và chớp sáng.
      // Nổi bật người trúng: Rim light rực rỡ, đèn pha spotlight rọi vào, bubble phóng to.
      // =========================================================================
      const victimCount = chosenSprites.length;
      const durC = (2.2 + Math.min(2.5, victimCount * 0.35)) * dramaFactor;
      timeline.addLabel('phase_c', durA + durB);

      // Đăng ký danh sách nạn nhân vào VictimHighlightManager
      highlightManager.registerVictims(chosenSprites);

      // Lưu trữ tọa độ bắt đầu của từng nạn nhân
      const victimStartCoords: Array<{ x: number; y: number }> = [];

      timeline.addCue('phase_c', {
        label: 'ufo_hatch_open_cue',
        visual: () => {
          ctx.reportProgress?.('chot_danh_sach', 0.8);

          // Cửa bụng đĩa mở
          ufo.setHatchOpen(1.0);

          // Bò Phi Công reo mừng hoặc cười tít mắt
          ufo.pilot.setMood(Math.random() > 0.5 ? 'cheer' : 'laugh');
          audio.play('cow_moo');
          speech.say(ufo.pilot.id, 'Bắt được rồiii! Lên đây chơi!', { owner: 'ufo', ttl: 2200, priority: 2 });

          // Nền xung quanh tối nhẹ như đèn pha chiếu rọi
          backdrop.setEffect('dim', { intensity: 0.82 });
          backdrop.setEffect('lightRays', { intensity: 1.0, color: 0xffe082 });

          // Chuyển toàn bộ sprite người trúng vào suctionContainer
          // suctionContainer nằm TRÊN beam.root và TRÊN charactersContainer, nhưng DƯỚI ufo.root!
          chosenSprites.forEach((s) => {
            if (!s || !s.root || (s.root as any).destroyed || !s.root.position) return;
            victimStartCoords.push({ x: s.root.x, y: s.root.y });
            suctionContainer.addChild(s.root);
          });
        },
      });

      // Nhịp hút ufo_pull phân bổ đều theo số lượng nạn nhân kèm thoại
      const staggerFraction = victimCount > 1 ? Math.min(0.68, 0.65 / Math.max(1, victimCount - 1)) : 0;
      chosenSprites.forEach((sprite, idx) => {
        const pullTime = durA + durB + idx * staggerFraction * durC;
        timeline.addCue(pullTime, {
          label: `ufo_pull_${idx}`,
          sfx: 'ufo_pull',
          sfxOptions: { pitch: 1 + (idx % 6) * 0.08 },
          visual: () => {
            speech.say(sprite.id, 'Hút tui rồi cứu tui với!', { owner: 'ufo', ttl: 2200, priority: 3 });
          },
        });
      });

      timeline.addTween({
        start: 'phase_c',
        duration: durC,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);
          ufo.update(dt, groundY, screenWidth);

          const hp = ufo.hatchPoint();

          // Cập nhật MASK theo tọa độ đáy cửa đĩa bay hiện tại:
          // Hiển thị phần cơ thể nằm DƯỚI hp.y. Vượt lên TRÊN hp.y sẽ bị mask cắt biến mất ngay BÊN TRONG đĩa!
          suctionMaskG.clear();
          suctionMaskG.rect(hp.x - 3000, hp.y, 6000, 4000).fill(0xffffff);

          // 1. KÉO NGƯỜI TRÚNG THEO ĐƯỜNG CONG BEZIER HỘI TỤ VỀ hatchPoint()
          chosenSprites.forEach((sprite, index) => {
            if (!sprite || !sprite.root || sprite.root.destroyed) return;
            const startPt = victimStartCoords[index] || { x: sprite.root.x || 0, y: sprite.root.y || 0 };
            const startFrac = victimCount > 1 ? index * staggerFraction : 0;
            const liftWindow = victimCount > 1 ? Math.max(0.24, 0.90 - startFrac) : 0.88;

            if (t >= startFrac) {
              const rawProg = Math.min(1.0, (t - startFrac) / liftWindow);

              // Các điểm điều khiển của đường cong Bezier bậc 3:
              // P0: Tọa độ gốc trên mặt đất
              // P1: Bốc lên thẳng kèm gió tạt nhẹ
              // P2: Hội tụ uốn lượn vào luồng hút bên dưới cửa
              // P3: Tâm cửa đĩa bay ufo.hatchPoint()
              const driftDir = startPt.x < hp.x ? -1 : 1;
              const p0 = { x: startPt.x, y: startPt.y };
              const p1 = {
                x: startPt.x + driftDir * 32,
                y: startPt.y - (startPt.y - hp.y) * 0.35,
              };
              const p2 = {
                x: hp.x + (startPt.x - hp.x) * 0.22,
                y: hp.y + 65,
              };
              const p3 = { x: hp.x, y: hp.y - 30 }; // Đi sâu vào trong họng cửa

              const bezierPos = cubicBezier(p0, p1, p2, p3, rawProg);
              sprite.root.x = bezierPos.x;
              sprite.root.y = bezierPos.y;

              // Vừa bay vừa co giãn đàn hồi (squash & stretch) và tóc/quần áo bay giật ngược lên
              const stretch = Math.sin(rawProg * Math.PI) * 0.24;
              const flutter = Math.sin(runningTime * 12 + index) * 0.08;
              const sy = (1.0 + stretch + flutter);
              const sx = Math.max(0.72, 1.0 - stretch * 0.45);
              const swayRot = Math.sin(rawProg * Math.PI * 2.5) * 0.14;

              sprite.setFloating(0, swayRot, sx, sy);

              // Tóc và nếp áo bay ngược lên theo lực hút
              if (sprite.built.backHairContainer) {
                sprite.built.backHairContainer.rotation = -0.28 + Math.sin(runningTime * 10) * 0.18;
                sprite.built.backHairContainer.y = -3;
              }

              // Áp dụng Pose khóa mỗi frame và cập nhật pha cử động tay chân liên tục (không tĩnh)
              sprite.poseOptions.armPhase = runningTime * 10 + index * 0.8;
              sprite.poseOptions.legPhase = runningTime * 10 + index * 0.8;

              const gender = sprite.person?.gender || sprite.built.config.gender;
              if (sprite.built.isCustomAvatar) {
                sprite.setPose('flail', { lock: true, force: true });
              } else if (gender === 'nam') {
                if (sprite.maleGagPose) {
                  sprite.setPose('coverBoxers', { lock: true, force: true, keepGag: true });
                } else {
                  sprite.setPose('armsUp', { lock: true, force: true });
                }
              } else if (gender === 'nu') {
                sprite.setPose('holdSkirt', { lock: true, force: true, keepGag: true });
              } else {
                sprite.setPose('flail', { lock: true, force: true });
              }

              // Cập nhật hiệu ứng NỔI BẬT: viền sáng rim light, spotlight beam, vệt sao
              highlightManager?.updateVictim(sprite, hp.x, hp.y, rawProg, dt);

              // Khi nhân vật đã chui hoàn toàn qua mép cửa bụng đĩa
              if (rawProg >= 0.98 && !swallowedVictims.has(sprite.id)) {
                swallowedVictims.add(sprite.id);

                assertTargetIsChosen(sprite.id, chosen);

                // Dọn hiệu ứng nổi bật riêng của nhân vật này
                highlightManager?.onVictimSwallowed(sprite.id);

                sprite.root.visible = false;
                if (sprite.bubble) sprite.bubble.setVisible(false);

                // Bò Phi Công giơ móng chỉ tay tinh nghịch
                ufo.pilot.setMood('point');

                // Đĩa nhún nảy rõ ràng, chớp sáng, phát SFX ufo_swallow
                ufo.triggerSwallow();
                audio.play('ufo_swallow');

                const personData = chosen.find((item) => item.id === sprite.id);
                if (personData) {
                  ufo.addSwallowedVictim(personData);
                }

                if (!ctx.config.reducedEffects) {
                  worldScene.shake(200, 2.2);
                }
              }
            }
          });

          // Cập nhật chuyển động các hạt sao lấp lánh trailing
          highlightManager?.updateParticles(dt);

          // 2. NGƯỜI KHÔNG TRÚNG RƠI TIẾP ĐẤT, HOẢNG LOẠN CHẠY RỒI BÌNH TĨNH LẠI
          // TUYỆT ĐỐI KHÔNG BỊ LÀM NỔI BẬT!
          const fallT = Math.min(1, t * 1.5);
          remainingSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            sprite.applyLandingBounce(fallT);

            if (fallT >= 0.7 && !sprite.isPanicking && sprite.calmingRunTimer <= 0) {
              sprite.setStrugglingFloating(false);
              sprite.clearPose();
              sprite.startCalmingRun(2200);

              speech.say(sprite.id, 'Hú hồn chim én!', { owner: 'ufo', ttl: 1800 });
            }
          });

          // Diễn viên phụ (NPC, thú cưng) bình tâm trở lại
          actors.applyEffectToKind('npc', 'panic', { intensity: 0.3 });
          actors.applyEffectToKind('creature', 'freeze');

          // 3. ĐỒ VẬT RƠI TIẾP ĐẤT
          propsStates.forEach((prop) => {
            if (fallT < 0.35) {
              const prog = fallT / 0.35;
              prop.container.y = prop.baseY - (1 - prog) * 20;
              prop.container.rotation = prop.baseRot + (1 - prog) * 0.1;
            } else if (fallT < 0.7) {
              const bounce = Math.sin(((fallT - 0.35) / 0.35) * Math.PI) * 7 * (1 - prop.weight);
              prop.container.y = prop.baseY - bounce;
              prop.container.rotation = prop.baseRot;
            } else {
              prop.container.y = prop.baseY;
              prop.container.rotation = prop.baseRot;
            }
          });

          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN D & E: REVEAL & THU DỌN (~1.1s)
      // Camera reset về toàn cảnh, tắt beam loop, đóng cửa hút, UFO phóng vút lên trời
      // =========================================================================
      const durD = 1.1 * dramaFactor;
      timeline.addLabel('phase_d', durA + durB + durC);

      timeline.addCue('phase_d', {
        label: 'ufo_cleanup_cue',
        visual: () => {
          ctx.reportProgress?.('outro', 0.85);
          audio.stop('ufo_beam_loop');
          beam.setAlpha(0);
          ufo.setHatchOpen(0);
          ufo.showCapturedVictims(chosen);

          // Bò phi công reo mừng tạm biệt
          ufo.pilot.setMood('cheer');
          speech.say(ufo.pilot.id, 'Tạm biệt loài người! Ụ bòooo!', { owner: 'ufo', ttl: 2000, priority: 2 });

          // Reset camera về toàn cảnh ban đầu
          void camera.reset(0.4);

          // Phục hồi môi trường nền và thoại
          backdrop.resetAllEffects();
          actors.resetAll();
          speech.clearByOwner('ufo');

          remainingSprites.forEach((sprite) => {
            sprite.clearPose();
            if (sprite.bubble) {
              sprite.bubble.restoreName();
              sprite.bubble.setVisible(sprite.alive);
            }
          });
        },
      });

      let flyAwayTriggered = false;
      timeline.addTween({
        start: 'phase_d',
        duration: durD,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          if (t < 0.25) {
            ufo.y = ufoTargetY + Math.sin((t / 0.25) * Math.PI) * 14;
          } else {
            if (!flyAwayTriggered) {
              flyAwayTriggered = true;
              audio.play('result_pop');
            }
            const blastT = (t - 0.25) / 0.75;
            const blastEase = Math.pow(blastT, 3);
            ufo.y = ufoTargetY - blastEase * 850;
            ufo.bodyContainer.scale.y = 1 + blastEase * 0.55;
            ufo.bodyContainer.scale.x = Math.max(0.45, 1 - blastEase * 0.35);
            ufo.root.alpha = Math.max(0, 1 - blastEase * 1.5);
          }
          ufo.update(dt, groundY, screenWidth);
        },
      });

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ qua choreo.step với chốt chặn an toàn
      const totalBudgetMs = Math.round((durA + durB + durC + durD + 1.5) * 1000);
      await choreo.step(
        'ufo_timeline_run',
        {
          maxMs: totalBudgetMs,
          onTimeout: () => {
            if (activeAbortHandler) {
              activeAbortHandler('ufo_step_timeout');
            }
          },
        },
        () => timeline.play()
      );

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp an toàn các đối tượng diễn xuất
      activeAbortHandler = null;
      audio.stop('ufo_beam_loop');
      timeline.cancel();

      // Reset camera
      void camera.reset(0.2);

      // Hủy đăng ký Bò Phi Công khỏi Actor Registry
      actors.unregister(ufo.pilot.id);

      // Dọn sạch hiệu ứng highlight
      if (highlightManager) {
        highlightManager.destroy();
        highlightManager = null;
      }

      if (suctionContainer) {
        suctionContainer.mask = null;
        suctionContainer.destroy({ children: false });
      }
      if (suctionMaskG) {
        suctionMaskG.destroy();
      }

      worldScene.ufoLayer.removeChildren();
      beam.destroy();
      ufo.destroy();
      gagManager.destroy();
      activeUfoActor = null;

      // Đưa môi trường nền, thoại và diễn viên về bình thường
      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');

      propsStates.forEach((prop) => {
        prop.container.y = prop.baseY;
        prop.container.rotation = prop.baseRot;
      });

      chosenSprites.forEach((sprite) => {
        if (sprite && sprite.root && !sprite.root.destroyed) {
          if (worldScene.crowdManager?.charactersContainer) {
            worldScene.crowdManager.charactersContainer.addChild(sprite.root);
          }
          sprite.root.visible = true;
          sprite.root.alpha = 1;
          if (sprite.root.scale) sprite.root.scale.set(1, 1);
          sprite.clearPose();
        }
      });

      allSprites.forEach((sprite) => {
        if (sprite && !sprite.root?.destroyed) {
          sprite.clearPose();
        }
      });
    }
  },
};
