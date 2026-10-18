import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop, actors, speech, bubbles } from '../../world/scene';
import { UFOActor, buildUfo } from './ufo-actor';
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
    // Ép tốc độ diễn hoạt cố định, triệt tiêu rò rỉ timeScale (4A-04)
    choreo.setTimeScale(1.0);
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

    const visibleRect = stage.visibleRect;
    const visWidth = (visibleRect && visibleRect.width > 0) ? visibleRect.width : app.screen.width;
    const visHeight = (visibleRect && visibleRect.height > 0) ? visibleRect.height : app.screen.height;
    const visY = (visibleRect && visibleRect.height > 0) ? visibleRect.y : 0;

    const screenWidth = visWidth;
    const groundY = Math.max(320, Math.round(visY + visHeight * 0.60));

    // H6: Thu nhỏ UFO: bề rộng UFO khoảng 30 đến 34 phần trăm bề rộng vùng nhìn thấy (stage.visibleRect)
    const targetUfoWidth = visWidth * 0.32; // Chuẩn 32% bề rộng (trong khoảng [0.30, 0.34])
    const ufoResponsiveScale = targetUfoWidth / UFOActor.BASE_WIDTH;

    // H6: Tâm UFO đặt tại chính giữa stage.bounds
    const centerX = (stage.bounds.xMin + stage.bounds.xMax) * 0.5;
    const ufoTargetX = centerX;

    // H6: Vị trí lơ lửng sao cho ĂNG-TEN CÓ ĐỦ và cách mép trên vùng nhìn thấy tối thiểu 4% chiều cao (visHeight)
    // Đỉnh ăng-ten ở vị trí ufoTargetY - 160 * ufoResponsiveScale.
    const minSafeAntennaMargin = visHeight * 0.045;
    const ufoTargetY = Math.round(stage.bounds.yMin + minSafeAntennaMargin + 160 * ufoResponsiveScale + 10);

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // 1. Khởi tạo diễn viên & hiệu ứng qua hàm dựng dùng chung buildUfo (H1)
    const ufo = buildUfo();
    const beam = new TractorBeam();
    const gagManager = new UFOGagManager(worldScene.ufoLayer);
    let highlightManager: VictimHighlightManager | null = null;
    let suctionContainer: Container | null = null;
    let suctionMaskG: Graphics | null = null;
    activeUfoActor = ufo;

    // Đăng ký Bò Phi Công vào SpeechManager (externalSpeaker) để nhận câu thoại Speech API
    // 4D-5: Thoại bò phi công nhỏ, đặt cạnh mái kính (+125px), không che thân UFO, mái kính hay ăng-ten
    speech.registerExternalSpeaker({
      id: ufo.pilot.id,
      root: ufo.pilot.root,
      name: 'Bò Phi Công',
      headOffset: -30,
      offsetX: 125,
    });

    ufo.x = ufoTargetX;
    ufo.y = -260 * ufoResponsiveScale;
    // Theo C2: Đĩa bay hoàn toàn ẩn trong giai đoạn mở đầu
    ufo.root.visible = false;
    ufo.setShadowVisible(false);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => Boolean(s && s.root && !s.isFiller && chosenIds.has(s.id)));
    const remainingSprites = allSprites.filter((s) => Boolean(s && (s.isFiller || !chosenIds.has(s.id))));

    // Cấu hình vùng phủ mục tiêu cho chùm tia
    if (chosenSprites.length > 0) {
      const minX = Math.min(...chosenSprites.map((s) => s.x));
      const maxX = Math.max(...chosenSprites.map((s) => s.x));
      beam.setTargetZone(minX, maxX);
    }

    // Khởi tạo highlightManager
    highlightManager = new VictimHighlightManager(worldScene.ufoLayer);

    // Container hút người bị hút và Mask cắt tại mép cửa bụng đĩa
    suctionContainer = new Container();
    suctionContainer.label = 'UFOSuctionContainer';

    suctionMaskG = new Graphics();
    suctionMaskG.label = 'UFOSuctionMask';
    suctionContainer.mask = suctionMaskG;

    // SẮP XẾP THỨ TỰ LỚP HIỂN THỊ (Z-ORDER) THEO 4D-5:
    // suctionContainer (zIndex = 30) nằm DƯỚI thân đĩa ufo.root (zIndex = 50)
    worldScene.ufoLayer.sortableChildren = true;
    beam.root.zIndex = 20;
    highlightManager.root.zIndex = 25;
    suctionContainer.zIndex = 30;
    ufo.root.zIndex = 50;

    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(highlightManager.root);
    worldScene.ufoLayer.addChild(suctionContainer);
    worldScene.ufoLayer.addChild(ufo.root);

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
      allSprites.forEach((s) => {
        s.clearPose();
        s.restoreOuterBottomsAfterRound();
        s.setLevitationOffset(0);
      });
      chosenSprites.forEach((s) => {
        s.isControlled = false;
        if (s.built?.shadow) s.built.shadow.visible = true;
      });
      bubbles.clearFocus();
      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');
      speech.unregisterExternalSpeaker(ufo.pilot.id);
      console.warn(`[UFOMode] Aborted do: ${reason || 'engine budget timeout'}`);
    };

    try {
      // =========================================================================
      // GIAI ĐOẠN 1: MỞ ĐẦU (1.8s)
      // Nền RUNG LOẠN mạnh, GIÓ MẠNH, cờ phướn/cây/cánh hoa bay ngang,
      // người loạng choạng chạy hoảng loạn, trời tối dần.
      // Kéo dài ~1.8s TRƯỚC KHI đĩa xuất hiện (UFO hoàn toàn ẩn).
      // =========================================================================
      const durIntro = 1.8 * dramaFactor;
      timeline.addLabel('phase_intro', 0);

      timeline.addCue('phase_intro', {
        label: 'panic_intro_cue',
        visual: () => {
          ctx.reportProgress?.('intro', 0.15);
          ufo.root.visible = false;
          ufo.setShadowVisible(false);

          // 1. Hiệu ứng nền dữ dội trước khi đĩa đến: gió bão, rung chấn, trời tối dần
          backdrop.setEffect('shake', { intensity: 0.75, duration: durIntro });
          backdrop.setEffect('wind', { intensity: 1.0, duration: durIntro });
          backdrop.setEffect('dim', { intensity: 0.65 });
          backdrop.setEffect('flicker', { intensity: 0.55 });

          // 2. Tác động lên TOÀN BỘ diễn viên trong world.actors
          actors.applyEffectToAll('panic', { intensity: 1.0 });
          actors.applyEffectToKind('prop', 'wind', { intensity: 0.8, direction: 1 });
          actors.applyEffectToKind('creature', 'panic', { intensity: 1.0 });

          // 3. Toàn cảnh hoảng loạn, chạy tán loạn (Giai đoạn 1: mặc nguyên đồ, chạy panicRun)
          allSprites.forEach((sprite, idx) => {
            sprite.unlockPose();
            sprite.restoreOuterBottomsAfterRound();
            sprite.setLevitationOffset(0);
            sprite.setLookUp(false);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);
            sprite.setPose('panicRun', { force: true });

            const panicLine = getPanicLine('ufo', ctx.config) || 'Á á á cái gì đang tới vậy?!';
            speech.say(sprite.id, panicLine, { owner: 'ufo', ttl: 2200 });
          });
        },
      });

      timeline.addTween({
        start: 'phase_intro',
        duration: durIntro,
        ease: ChoreoEase.linear,
        onUpdate: (_t, _eased, dt) => {
          runningTime += 0.05 * dt;

          // Props rung lắc trong gió bão
          propsStates.forEach((prop, idx) => {
            const phaseOffset = idx * 1.1;
            prop.container.rotation = prop.baseRot + Math.sin(runningTime * 4 + phaseOffset) * 0.12 * (1 - prop.weight);
          });

          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN 2: ĐĨA BAY HẠ XUỐNG (~1.4s)
      // Đĩa bay từ trên hạ xuống vị trí lơ lửng (có đung đưa nhẹ),
      // Bò phi công trong mái kính chăm chú quan sát (mood: 'focused'),
      // Âm thanh bò kêu 'cow_moo' và thoại Bò qua Speech API.
      // (Vẫn thuộc Phase 1: Mọi người chạy hoảng loạn panicRun, mặc nguyên đồ!)
      // =========================================================================
      const durDescent = 1.4 * dramaFactor;
      timeline.addLabel('phase_descent', durIntro);

      timeline.addCue('phase_descent', {
        label: 'ufo_descent_cue',
        sfx: 'ufo_arrive',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.3);
          ufo.root.visible = true;
          ufo.setShadowVisible(true);

          // Bò Phi Công: biểu cảm focused chăm chú nhìn mặt đất
          ufo.pilot.setMood('focused');
          audio.play('cow_moo');
          speech.say(ufo.pilot.id, 'Ụ bòooo! Khóa mục tiêu!', { owner: 'ufo', ttl: 2000, priority: 2 });

          backdrop.setEffect('dim', { intensity: 0.68 });
          backdrop.setEffect('tint', { intensity: 0.75, color: 0xd8b4e2 });
          backdrop.setEffect('shake', { intensity: 0.45, duration: durDescent });

          // 4G-06: Đảm bảo toàn bộ sprites vẫn đang ở Phase 1: mặc nguyên đồ, chạy hoảng loạn
          allSprites.forEach((sprite, idx) => {
            if (!sprite.alive) return;
            sprite.restoreOuterBottomsAfterRound();
            sprite.setLevitationOffset(0);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);
            sprite.setPose('panicRun', { force: true });
          });
        },
      });

      timeline.addTween({
        start: 'phase_descent',
        duration: durDescent,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const dropEase = 1 - Math.pow(1 - t, 2.5);
          const dipBounce = t > 0.5 ? Math.sin(((t - 0.5) / 0.5) * Math.PI * 2) * Math.exp(-(t - 0.5) * 4) * 28 : 0;
          const dropStartY = -260 * ufoResponsiveScale;
          const rawY = dropStartY + (ufoTargetY - dropStartY) * dropEase + dipBounce;
          const rawX = ufoTargetX + Math.sin(t * Math.PI * 2) * 10;

          ufo.x = rawX;
          ufo.y = rawY;

          // Đung đưa nhẹ khi hạ cánh
          const tiltWobble = Math.sin(t * Math.PI * 4) * Math.max(0, 1 - t) * 0.08;
          ufo.bodyContainer.rotation = tiltWobble;

          ufo.update(dt, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN 3: BÒ KÉO CẦN (lever_pull) -> CỬA BỤNG MỞ (hatch_open) -> BẬT TIA HÚT
      // H5: Đồng bộ qua choreo.ts với nhãn:
      // - lever_pull (bò KÉO CẦN GẠT: móng nắm cần, cần nghiêng về phía trước khoảng 30 độ, vai và đầu bò hơi ngả theo, mặt chăm chú)
      // - rồi hatch_open (mở trong khoảng 0.8 đến 1.2 giây)
      // - rồi tia hút bắt đầu hiện khi cửa mở khoảng 60% (t >= 0.6).
      // =========================================================================
      const durLeverPull = 0.35 * dramaFactor;
      const durHatchOpen = 1.0 * dramaFactor; // mở trong khoảng 0.8 đến 1.2 giây
      const durFullBeam = 1.1 * dramaFactor;

      const timeLeverPull = durIntro + durDescent;
      const timeHatchOpen = timeLeverPull + durLeverPull;
      const timeBeam = timeHatchOpen + durHatchOpen;

      timeline.addLabel('lever_pull', timeLeverPull);
      timeline.addLabel('hatch_open', timeHatchOpen);
      timeline.addLabel('phase_beam', timeBeam);

      timeline.addCue('lever_pull', {
        label: 'ufo_lever_pull_cue',
        visual: () => {
          ctx.reportProgress?.('action', 0.45);
          // Bò Phi Công kéo cần gạt điều khiển (cần nghiêng 30 độ, móng nắm cần, vai & đầu ngả theo, mặt chăm chú)
          ufo.pilot.setMood('pull');
          audio.play('cow_moo');
          speech.say(ufo.pilot.id, 'Kéo cần gạt! Bật máy hút!', { owner: 'ufo', ttl: 2000, priority: 2 });

          // 4G-06: Đảm bảo quần áo vẫn nguyên vẹn trước khi bật tia hút
          allSprites.forEach((sprite, idx) => {
            if (!sprite.alive) return;
            sprite.restoreOuterBottomsAfterRound();
            sprite.setLevitationOffset(0);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);
            sprite.setPose('panicRun', { force: true });
          });
        },
      });

      timeline.addTween({
        start: 'lever_pull',
        duration: durLeverPull,
        ease: ChoreoEase.linear,
        onUpdate: (_t, _eased, dt) => {
          ufo.update(dt, groundY, screenWidth);
        },
      });

      let beamLoopStarted = false;
      timeline.addTween({
        start: 'hatch_open',
        duration: durHatchOpen,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;
          ufo.update(dt, groundY, screenWidth);

          // Cửa mở từ từ 0 -> 1 trong khoảng 0.8 - 1.2s
          ufo.setHatchOpen(t);

          // Tia hút bắt đầu hiện khi cửa mở khoảng 60% (t >= 0.6)
          if (t >= 0.6) {
            const beamT = (t - 0.6) / 0.4;
            const beamAlpha = beamT * 0.45;
            beam.setAlpha(beamAlpha);

            if (!beamLoopStarted) {
              beamLoopStarted = true;
              audio.loop('ufo_beam_loop');
              backdrop.setEffect('dim', { intensity: 0.72 });
              backdrop.setEffect('tint', { intensity: 0.8, color: 0xd8b4e2 });
              backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xd1c4e9 });
              backdrop.setEffect('wind', { intensity: 0.8 });
              backdrop.setEffect('shake', { intensity: 0.4, duration: durHatchOpen * 0.4 + durFullBeam });

              actors.applyEffectToAll('lift', { intensity: 0.7, direction: 1 });
              actors.applyEffectToKind('npc', 'panic', { intensity: 0.8 });
              actors.applyEffectToKind('creature', 'float', { phase: 0 });

              // 4G-06: Chuyển sang GIAI ĐOẠN 2 - UFO Bật Tia Hút (t >= 0.6):
              // Quần dài Nam tuột mất lộ quần đùi chấm bi, váy ngoài Nữ bay mất lộ quần đùi mặc trong,
              // Nam múa may khua chân tay ufoMaleFlail, Nữ che quần đùi trong ufoFemaleCover, mọi người lơ lửng
              allSprites.forEach((sprite) => {
                if (!sprite.alive) return;
                const gender = sprite.person?.gender || sprite.built.config.gender;
                sprite.stripOuterBottomsForRound();
                if (sprite.built.isCustomAvatar || sprite.built.creature) {
                  sprite.setPose('flail', { lock: true, force: true });
                } else if (gender === 'nam') {
                  sprite.setPose('ufoMaleFlail', { lock: true, force: true });
                } else if (gender === 'nu') {
                  sprite.setPose('ufoFemaleCover', { lock: true, force: true });
                } else {
                  sprite.setPose('flail', { lock: true, force: true });
                }
                sprite.setStrugglingFloating(true);
              });
              gagManager.triggerGagsForSprites(allSprites, ctx.config.clothingGagAllowed);
            }
          } else {
            beam.setAlpha(0);
          }

          beam.update(dt, ufo.x, ufo.y, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // Gió giật giữa chừng trong phase beam
      timeline.addCue(timeBeam + durFullBeam * 0.45, {
        label: 'beam_mid_wind_cue',
        visual: () => {
          gagManager.triggerGagsForSprites(allSprites, ctx.config.clothingGagAllowed);
        },
      });

      timeline.addTween({
        start: 'phase_beam',
        duration: durFullBeam,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          // Cửa mở đủ 100%
          ufo.setHatchOpen(1.0);

          // Tia hút đạt độ mờ tối đa 0.85, mờ loang lổ nhìn xuyên qua được
          const beamAlpha = 0.45 + 0.4 * Math.min(1, t * 1.5);
          beam.setAlpha(beamAlpha);
          beam.update(dt, ufo.x, ufo.y, groundY, screenWidth);
          ufo.update(dt, groundY, screenWidth);

          if (worldScene.dogActor) {
            worldScene.dogActor.playFlail(dt);
          }
          actors.applyEffectToKind('creature', 'float', { phase: runningTime });

          // Toàn bộ người bay lơ lửng, cử động tay chân liên tục (không méo hình, scale đều)
          allSprites.forEach((sprite, idx) => {
            if (!sprite.alive) return;
            const phaseOffset = idx * 0.7;
            const maxLift = sprite.built.isCustomAvatar ? 55 : 42;
            const currentLift = Math.sin(t * Math.PI * 0.9) * maxLift;
            const swayY = Math.sin(runningTime * 2.8 + phaseOffset) * 8;
            const swayRot = Math.sin(runningTime * 2.2 + phaseOffset) * 0.12;

            sprite.poseOptions.armPhase = runningTime * 8 + phaseOffset;
            sprite.poseOptions.legPhase = runningTime * 8 + phaseOffset;

            // C1: CẤM BÓP MÉO NHÂN VẬT - scale X và Y luôn bằng 1.0
            sprite.setFloating(-(currentLift + swayY), swayRot, 1.0, 1.0);
            const hoverLift = -36 - (idx % 3) * 7 + Math.sin(runningTime * 6.5 + idx) * 9;
            sprite.setLevitationOffset(hoverLift);
            sprite.updateDynamicPoseAnimation(dt);
          });

          // Đồ vật bay bổng
          propsStates.forEach((prop, idx) => {
            const phaseOffset = idx * 1.1;
            const liftAmount = (1 - prop.weight) * 55 * Math.sin(t * Math.PI * 0.85);
            const sway = Math.sin(runningTime * 3 + phaseOffset) * 6;
            prop.container.y = prop.baseY - (liftAmount + sway);
            prop.container.rotation = prop.baseRot + Math.sin(runningTime * 2.5 + phaseOffset) * 0.14 * (1 - prop.weight);
          });

          gagManager.update(dt, runningTime, allSprites, ufo.hatchPoint());
        },
      });

      // =========================================================================
      // GIAI ĐOẠN 4: HÚT & NHẤC LÊN THẬT (C2)
      // ẨN toàn bộ bảng tên và thoại của người KHÔNG trúng,
      // Bảng tên người trúng PHÓNG TO 1.8x có viền sáng,
      // Người trúng được NHẤC LÊN THẬT theo đường cong Bezier hội tụ về cửa bụng đĩa,
      // SUỐT quá trình hút chân đạp liên tục bằng pose khóa (lock: true),
      // C1: CẤM bóp méo nhân vật (scale đều),
      // Chui vào bụng đĩa có mask, đĩa nhún, bò reo mừng (mood: 'cheer'/'laugh').
      // =========================================================================
      // Lọc danh sách nạn nhân có root hợp lệ, không bị destroyed
      const validVictims = chosenSprites.filter(
        (s) => s && s.root && !(s.root as any).destroyed && (s.root as any).position
      );
      const victimCount = validVictims.length;
      // Cố định tốc độ hút ở mọi lượt bốc (1.75s mỗi người như lượt 1 theo 4A-04)
      const singleFlightSec = 1.75;
      const staggerSec = 0.45;
      const durSuction = (singleFlightSec + Math.max(0, victimCount - 1) * staggerSec) * dramaFactor;
      const timeSuction = timeBeam + durFullBeam;
      timeline.addLabel('phase_suction', timeSuction);

      // Lưu trữ tọa độ bắt đầu của từng nạn nhân
      const victimStartCoords: Array<{ x: number; y: number }> = [];

      timeline.addCue('phase_suction', {
        label: 'ufo_suction_start_cue',
        visual: () => {
          ctx.reportProgress?.('chot_danh_sach', 0.8);

          // Cửa bụng đĩa mở hoàn toàn và kiểm tra đã mở đủ
          if (!ufo.isHatchOpenEnough(0.6)) {
            ufo.setHatchOpen(1.0);
          }

          // Bò Phi Công reo mừng hoặc cười tít mắt
          ufo.pilot.setMood(Math.random() > 0.5 ? 'cheer' : 'laugh');
          audio.play('cow_moo');
          speech.say(ufo.pilot.id, 'Bắt được rồiii! Lên đây chơi!', { owner: 'ufo', ttl: 2200, priority: 2 });

          // Nền xung quanh tối nhẹ như đèn pha chiếu rọi
          backdrop.setEffect('dim', { intensity: 0.82 });
          backdrop.setEffect('lightRays', { intensity: 1.0, color: 0xffe082 });

          // YÊU CẦU C2 & I3: BẢNG TÊN TẬP TRUNG
          bubbles.focus(chosen.map((p) => p.id));
          speech.clearByOwner('ufo');

          worldScene.crowdManager?.onTargetCaptured(validVictims.map((v) => v.id));

          // Chuyển toàn bộ sprite người trúng vào suctionContainer (nằm dưới ufo.root nhưng trên đám đông)
          validVictims.forEach((s) => {
            s.isControlled = true;
            s.isCaptured = true;
            s.revealAsCapturedWinner();
            if (s.built?.shadow) {
              s.built.shadow.visible = false;
            }
            try {
              victimStartCoords.push({ x: s.root.x, y: s.root.y });
            } catch {
              victimStartCoords.push({ x: 0, y: 0 });
            }
            suctionContainer.addChild(s.root);
            if (s.bubble) {
              suctionContainer.addChild(s.bubble.root);
            }
          });

          // YÊU CẦU C2 & I2: Đăng ký danh sách nạn nhân, tạo bóng đất thu nhỏ dần và halo tĩnh
          highlightManager?.registerVictims(validVictims, victimStartCoords);
        },
      });

      // Nhịp hút ufo_pull phân bổ theo từng nạn nhân kèm thoại
      const staggerFraction = victimCount > 1 ? (staggerSec * dramaFactor) / durSuction : 0;
      const flightFraction = (singleFlightSec * dramaFactor) / durSuction;
      validVictims.forEach((sprite, idx) => {
        const pullTime = timeSuction + idx * (staggerSec * dramaFactor);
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
        start: 'phase_suction',
        duration: durSuction,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          beam.update(dt, ufo.x, ufo.y, groundY, screenWidth);
          ufo.update(dt, groundY, screenWidth);

          const hp = ufo.hatchPoint();

          // Cập nhật MASK theo tọa độ đáy cửa đĩa bay (không thêm mask vào layer để tránh vệt trắng)
          suctionMaskG.clear();
          suctionMaskG.rect(hp.x - 3000, hp.y, 6000, 4000).fill(0xffffff);

          // 1. NGƯỜI TRÚNG ĐƯỢC NHẤC LÊN THẬT THEO ĐƯỜNG CONG BEZIER HỘI TỤ VỀ hatchPoint()
          validVictims.forEach((sprite, index) => {
            if (!sprite || !sprite.root || (sprite.root as any).destroyed || !(sprite.root as any).position) return;
            let rootX = 0;
            let rootY = 0;
            try {
              rootX = sprite.root.x;
              rootY = sprite.root.y;
            } catch {
              // Ignore if detached
            }
            const startPt = victimStartCoords[index] || { x: rootX, y: rootY };
            const startFrac = victimCount > 1 ? index * staggerFraction : 0;

            if (t >= startFrac) {
              const rawProg = Math.min(1.0, (t - startFrac) / flightFraction);

              // Đường cong Bezier bậc 3 hội tụ vào cửa đĩa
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
              const p3 = { x: hp.x, y: hp.y - 30 };

              const bezierPos = cubicBezier(p0, p1, p2, p3, rawProg);
              sprite.root.x = bezierPos.x;
              sprite.root.y = bezierPos.y;
              sprite.root.alpha = 1.0;
              sprite.root.visible = true;

              // 4E-07 & 4E-09: Nhân vật giữ tỉ lệ chuẩn 1.0x, khi chui vào cửa (rawProg >= 0.78) thu nhỏ dần về 0.0
              const swayRot = Math.sin(rawProg * Math.PI * 2.5) * 0.14;
              let uniformZoom: number;
              if (rawProg >= 0.78) {
                const shrinkT = (rawProg - 0.78) / (1.0 - 0.78);
                uniformZoom = Math.max(0, 1.0 * (1 - shrinkT));
              } else {
                uniformZoom = 1.0;
              }
              sprite.setFloating(0, swayRot, uniformZoom, uniformZoom);
              sprite.root.scale.set(uniformZoom, uniformZoom);

              // 4E-07 & 4E-10: Bảng tên ưu tiên trên topmostWinnerNameHUD:
              // Khi rawProg < 0.78: Hiển thị to rõ
              // Khi rawProg >= 0.78: Ẩn ngay lập tức để không đè chồng lên nhau và không che mất phi thuyền UFO!
              if (rawProg < 0.78) {
                stage.showWinnerNamePill(sprite);
                stage.syncWinnerNamePillPosition(sprite);
                if (sprite.bubble && sprite.bubble.root.visible) {
                  sprite.bubble.root.position.set(bezierPos.x, bezierPos.y + sprite.getHeadOffsetY() * uniformZoom - 12);
                }
              } else {
                stage.hideWinnerNamePill(sprite.person?.id || sprite.id);
                if (sprite.bubble) {
                  sprite.bubble.setVisible(false);
                  sprite.bubble.root.visible = false;
                }
              }

              // Tóc và nếp áo bay ngược lên
              if (sprite.built.backHairContainer) {
                sprite.built.backHairContainer.rotation = -0.28 + Math.sin(runningTime * 10) * 0.18;
                sprite.built.backHairContainer.y = -3;
              }

              // SUỐT QUÁ TRÌNH HÚT: người vẫn HOẠT ĐỘNG tay chân, chân đạp liên tục bằng pose khóa
              sprite.poseOptions.armPhase = runningTime * 12 + index * 0.8;
              sprite.poseOptions.legPhase = runningTime * 12 + index * 0.8;

              const gender = sprite.person?.gender || sprite.built.config.gender;
              if (sprite.built.isCustomAvatar || sprite.built.creature) {
                sprite.setPose('flail', { lock: true, force: true });
              } else if (gender === 'nam') {
                sprite.setPose('ufoMaleFlail', { lock: true, force: true, keepGag: true });
              } else if (gender === 'nu') {
                sprite.setPose('ufoFemaleCover', { lock: true, force: true, keepGag: true });
              } else {
                sprite.setPose('flail', { lock: true, force: true });
              }
              sprite.updateDynamicPoseAnimation(dt);

              // Cập nhật hiệu ứng nổi bật (halo tĩnh và bóng chân nhỏ dần trên đất theo I2)
              highlightManager?.updateVictim(sprite, hp.x, hp.y, rawProg, dt, startPt);

              // Khi nhân vật đã chui hoàn toàn qua mép cửa bụng đĩa
              if (rawProg >= 0.98 && !swallowedVictims.has(sprite.id)) {
                swallowedVictims.add(sprite.id);
                assertTargetIsChosen(sprite.id, chosen);

                highlightManager?.onVictimSwallowed(sprite.id);
                sprite.root.visible = false;
                if (sprite.bubble) {
                  sprite.bubble.setVisible(false);
                  sprite.bubble.root.visible = false;
                }
                sprite.hideCapturedWinnerName();

                ufo.pilot.setMood('point');
                ufo.triggerSwallow();
                audio.play('ufo_swallow');

                const personData = chosen.find((item) => item.id === sprite.id);
                if (personData) {
                  ufo.addCapturedPassenger(personData);
                }

                // 4B-06: Ngay khi người cuối cùng đã lên tàu, tia sáng fade mất ngay (300ms)
                if (swallowedVictims.size === validVictims.length) {
                  void beam.fadeOut(300);
                  ufo.setHatchOpen(0);
                }

                if (!ctx.config.reducedEffects) {
                  worldScene.shake(200, 2.2);
                }
              }
            }
          });

          highlightManager?.updateParticles(dt);

          // 2. NGƯỜI KHÔNG TRÚNG RƠI TIẾP ĐẤT AN TOÀN (C1: co gối bằng động tác thật)
          const fallT = Math.min(1, t * 1.5);
          remainingSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            sprite.applyLandingBounce(fallT);
            sprite.updateDynamicPoseAnimation(dt);

            if (fallT >= 0.7 && !sprite.isPanicking && sprite.calmingRunTimer <= 0) {
              sprite.setStrugglingFloating(false);
              sprite.setLevitationOffset(0);
              sprite.clearPose();
              sprite.startCalmingRun(2200);
              speech.say(sprite.id, 'Hú hồn chim én!', { owner: 'ufo', ttl: 1800 });
            }
          });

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

          gagManager.update(dt, runningTime, allSprites, ufo.hatchPoint());
        },
      });

      // =========================================================================
      // GIAI ĐOẠN 5: OUTRO & ĐĨA BAY VÚT ĐI (~1.5s)
      // Bảng tên người khác hiện lại, tia tắt dần,
      // Đĩa bay lên xa và mờ dần khỏi khung, rung/gió/tối giảm dần về 0,
      // RỒI MỚI HIỆN KẾT QUẢ!
      // =========================================================================
      const durOutro = 1.5 * dramaFactor;
      const timeOutro = timeSuction + durSuction;
      timeline.addLabel('phase_outro', timeOutro);

      timeline.addCue('phase_outro', {
        label: 'ufo_outro_cue',
        visual: () => {
          ctx.reportProgress?.('outro', 0.85);
          ufo.showCapturedVictims(chosen);

          // Reset camera về toàn cảnh ban đầu
          void camera.reset(0.4);

          // Phục hồi môi trường nền và thoại
          backdrop.resetAllEffects();
          actors.resetAll();
          speech.clearByOwner('ufo');

          // BẢNG TÊN NGƯỜI KHÁC HIỆN LẠI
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
      let outroCheerTriggered = false;
      timeline.addTween({
        start: 'phase_outro',
        duration: durOutro,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          // H5: Tia tắt dần, cửa đóng dần từ 1 -> 0 trong 0.35s đầu
          if (t < 0.35) {
            const closeT = t / 0.35;
            beam.setAlpha(Math.max(0, 0.85 * (1 - closeT)));
            ufo.setHatchOpen(Math.max(0, 1 - closeT));
          } else {
            beam.setAlpha(0);
            ufo.setHatchOpen(0);
            audio.stop('ufo_beam_loop');

            if (!outroCheerTriggered) {
              outroCheerTriggered = true;
              // Bò phi công reo mừng, cần gạt trả về, giơ móng tạm biệt
              ufo.pilot.setMood('cheer');
              speech.say(ufo.pilot.id, 'Tạm biệt loài người! Ụ bòooo!', { owner: 'ufo', ttl: 2000, priority: 2 });
            }
          }

          if (t < 0.30) {
            // Giữ nhịp 450ms để người xem thấy rõ các nạn nhân đang ở trong khoang đĩa bay cùng chú bò (4A-04)
            ufo.y = ufoTargetY + Math.sin((t / 0.30) * Math.PI) * 8;
          } else {
            if (!flyAwayTriggered) {
              flyAwayTriggered = true;
              audio.play('result_pop');
            }
            const blastT = (t - 0.30) / 0.70;
            const blastEase = Math.pow(blastT, 3);
            ufo.y = ufoTargetY - blastEase * 950;
            // UFO rocket stretch khi phóng vút lên trời
            ufo.bodyContainer.scale.y = 1 + blastEase * 0.5;
            ufo.bodyContainer.scale.x = Math.max(0.45, 1 - blastEase * 0.35);
            ufo.root.alpha = Math.max(0, 1 - blastEase * 1.5);
          }
          ufo.update(dt, groundY, screenWidth);
        },
      });

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ qua choreo.step với chốt chặn an toàn
      const durBeamTotal = durLeverPull + durHatchOpen + durFullBeam;
      const totalBudgetMs = Math.round((durIntro + durDescent + durBeamTotal + durSuction + durOutro + 1.5) * 1000);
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

      // Hủy đăng ký Bò Phi Công khỏi SpeechManager
      speech.unregisterExternalSpeaker(ufo.pilot.id);

      // Dọn sạch hiệu ứng highlight
      if (highlightManager) {
        highlightManager.destroy();
        highlightManager = null;
      }

      chosenSprites.forEach((s) => {
        if (s && s.bubble && worldScene.crowdManager) {
          worldScene.crowdManager.bubblesContainer.addChild(s.bubble.root);
        }
      });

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
      bubbles.clearFocus();

      propsStates.forEach((prop) => {
        prop.container.y = prop.baseY;
        prop.container.rotation = prop.baseRot;
      });

      chosenSprites.forEach((sprite) => {
        if (sprite && sprite.root && !sprite.root.destroyed) {
          sprite.isControlled = false;
          if (sprite.built?.shadow) {
            sprite.built.shadow.visible = true;
            sprite.built.shadow.alpha = 0.18;
          }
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
          sprite.restoreOuterBottomsAfterRound();
          sprite.setLevitationOffset(0);
        }
      });
    }
  },
};
