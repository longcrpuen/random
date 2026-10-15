import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop, actors, speech } from '../../world/scene';
import { UFOActor } from './ufo-actor';
import { TractorBeam } from './beam';
import { UFOGagManager } from './gags';
import { VictimHighlightManager } from './highlight';
import { audio } from '../../audio/api';
import { ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { getPanicLine } from '../../core/quips';
import { assertTargetIsChosen } from '../../core/engine';
import { Container, Graphics } from 'pixi.js';

interface PropOriginalState {
  container: Container;
  baseY: number;
  baseRot: number;
  weight: number; // 0.3 = nhẹ (bay cao), 1.0 = nặng (nhấc nhẹ)
}

export interface UFOPickMode extends PickMode {
  hatchPoint(): { x: number; y: number };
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

/**
 * Chế độ bốc thăm Đĩa Bay UFO — Flagship Pick Mode (Phase 3e)
 * - Hút dần, nổi bật người trúng (viền sáng rim light 0xffe082/0xff8fab, phóng to nhẹ,
 *   vệt sao lấp lánh theo sau, bubble tên nảy lên, spotlight đậm rọi từ UFO, nền tối nhẹ).
 * - Chui vào bụng đĩa qua mask cắt theo mép bụng đĩa ufo.hatchPoint() (KHÔNG mờ dần, biến mất bên trong đĩa).
 * - Người không trúng tuyệt đối KHÔNG bị làm nổi bật.
 * - Pose & Gag: Nam armsUp rồi coverBoxers khi tuột quần (sịp chấm bi nhiều màu),
 *   Nữ holdSkirt (1 tay trước 1 tay sau ghì váy, không bao giờ mất váy),
 *   Khác flail (mũ bay), Custom & Thú flail / rung rinh.
 * - Tác động lên TẤT CẢ diễn viên trong world.actors (lift, wind, panic; NPC và thú hoảng loạn bay lơ lửng).
 * - Hiệu ứng nền BackdropController: tint tím nhạt 0xd8b4e2, dim/blackout chớp, shake nhẹ, wind, lightRays, flicker.
 * - Thoại 100% qua SpeechManager (speech.say, owner = 'ufo', ttl, dọn sạch khi xong).
 */
export const ufoMode: UFOPickMode = {
  id: 'ufo',
  name: 'Đĩa Bay UFO',
  description: 'UFO xuất hiện phủ bóng, chiếu chùm sáng phản trọng lực hút người lên trời với các trò đùa trang phục hài hước',
  weight: 5,

  hatchPoint(): { x: number; y: number } {
    return activeUfoActor ? activeUfoActor.hatchPoint() : { x: 0, y: 0 };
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

      ctx.reportProgress?.('bao_hieu', 0.25);
      await new Promise((r) => setTimeout(r, 50));

      backdrop.setEffect('lightRays', { intensity: 0.9, color: 0xd1c4e9 });
      backdrop.setEffect('shake', { intensity: 0.45, duration: 1.0 });
      actors.applyEffectToAll('lift', { intensity: 1.0, direction: 1 });
      actors.applyEffectToKind('npc', 'panic', { intensity: 1.0 });
      actors.applyEffectToKind('creature', 'float', { phase: 0 });

      ctx.reportProgress?.('dang_hut', 0.6);
      await new Promise((r) => setTimeout(r, 50));

      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');

      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));
    const ufoTargetX = screenWidth * 0.5;

    // UFO nằm ở vị trí mà bụng đĩa nhìn thấy rõ trong khung hình (đáy đĩa cách mép trên màn hình đủ xa)
    const ufoTargetY = Math.max(160, Math.min(groundY - 200, Math.round(screenHeight * 0.25)));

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

    ufo.x = ufoTargetX;
    ufo.y = -180;
    ufo.setShadowVisible(false);

    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(ufo.root);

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

    // Thu thập đồ vật đường phố để tác động trọng lực (giữ tương thích các lớp cũ)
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

    // Container và Mask cho nhân vật chui vào bụng đĩa
    let suctionContainer: Container | null = null;
    let suctionMaskG: Graphics | null = null;

    try {
      // =========================================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~1.9s)
      // UFO xuất hiện phủ bóng, backdrop biến đổi (dim, tint tím, wind, flicker),
      // toàn bộ diễn viên trong world.actors hoảng loạn ngẩng đầu rồi la hét
      // =========================================================================
      const durA = 1.9 * dramaFactor;
      timeline.addLabel('phase_a', 0);

      // Cue bắt đầu: SFX ufo_arrive, hiện bóng đĩa bay, backdrop biến đổi, mọi người ngẩng đầu
      timeline.addCue('phase_a', {
        label: 'ufo_arrive_cue',
        sfx: 'ufo_arrive',
        visual: () => {
          ctx.reportProgress?.('bao_hieu', 0.2);
          ufo.setShadowVisible(true);

          // 1. Hiệu ứng nền Phase 3e: tint tím nhạt (0xd8b4e2), dim, wind, flicker đèn
          backdrop.setEffect('dim', { intensity: 0.55 });
          backdrop.setEffect('tint', { intensity: 0.7, color: 0xd8b4e2 });
          backdrop.setEffect('wind', { intensity: 0.6 });
          backdrop.setEffect('flicker', { intensity: 0.65 });

          // 2. Tác động lên TOÀN BỘ diễn viên trong world.actors (người, NPC, thú, props)
          actors.applyEffectToAll('panic', { intensity: 0.6 });
          actors.applyEffectToKind('prop', 'wind', { intensity: 0.5, direction: 1 });

          // 3. Thoại BẮT BUỘC qua SpeechManager (owner = 'ufo')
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
          // Backdrop: blackout chớp tắt mất điện giật mình & rung chấn
          backdrop.setEffect('blackout', { intensity: 0.8, duration: 0.35 });
          backdrop.setEffect('shake', { intensity: 0.45, duration: 1.2 });

          // Tác động lên mọi actor: NPC và thú cũng hoảng loạn chạy
          actors.applyEffectToAll('panic', { intensity: 1.0 });
          actors.applyEffectToKind('creature', 'panic', { intensity: 1.0 });

          // Đám đông chạy cuống cuồng và la hét qua Speech API
          allSprites.forEach((sprite, idx) => {
            sprite.setLookUp(false);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);

            const panicLine = getPanicLine('ufo', ctx.config) || 'Á á á đĩa bay tới!';
            speech.say(sprite.id, panicLine, { owner: 'ufo', ttl: 2200 });
          });
        },
      });

      // Tween hạ cánh UFO với độ nảy trọng lượng
      timeline.addTween({
        start: 'phase_a',
        duration: durA,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          runningTime += 0.05 * dt;

          const dropEase = 1 - Math.pow(1 - t, 2.8);
          const dipBounce = t > 0.45 ? Math.sin(((t - 0.45) / 0.55) * Math.PI * 2) * Math.exp(-(t - 0.45) * 4) * 32 : 0;
          ufo.y = -180 + (ufoTargetY - (-180)) * dropEase + dipBounce;
          ufo.x = ufoTargetX + Math.sin(t * Math.PI * 2.5) * 12;

          const tiltWobble = Math.sin(t * Math.PI * 4) * Math.max(0, 1 - t * 1.1) * 0.08;
          ufo.bodyContainer.rotation = tiltWobble;

          ufo.update(dt, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // =========================================================================
      // GIAI ĐOẠN B: HÚT THẬT (~2.2s)
      // Bật tia tractor beam loop, camera rung, TẤT CẢ bay bồng bềnh đạp chân,
      // POSE & GAG THEO GIỚI TÍNH CỦA AGENT CHAR:
      // Nam: ban đầu armsUp, khi quần bay giữa chừng đổi sang coverBoxers (sịp chấm bi nhiều màu)
      // Nữ: holdSkirt (1 tay trước 1 tay sau ghì váy, không bao giờ mất váy)
      // Khác: flail (mũ/khăn bay)
      // Custom & Thú preset: rung rinh / flail
      // Tác động lên mọi actor trong world.actors (lift, wind, panic)
      // =========================================================================
      const durB = 2.2 * dramaFactor;
      timeline.addLabel('phase_b', durA);

      timeline.addCue('phase_b', {
        label: 'ufo_beam_loop_start',
        sfx: () => {
          audio.loop('ufo_beam_loop');
        },
        visual: () => {
          ctx.reportProgress?.('dang_hut', 0.5);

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

          // 3. Thiết lập Pose ban đầu khi vừa bị nhấc bổng lên không
          allSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            const gender = sprite.person?.gender || sprite.built.config.gender;
            if (sprite.built.isCustomAvatar) {
              sprite.setPose('flail');
            } else if (gender === 'nam') {
              // Nam ban đầu: armsUp ngửa mặt đón chùm tia
              sprite.setPose('armsUp');
            } else if (gender === 'nu') {
              // Nữ: holdSkirt ghì váy (1 tay trước z=70, 1 tay sau z=20)
              sprite.setPose('holdSkirt');
            } else {
              sprite.setPose('flail');
            }
            sprite.setStrugglingFloating(true);
          });

          // Thoại người bị nhấc qua Speech API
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
          // Nam tuột quần dài -> đổi sang coverBoxers che sịp chấm bi nhiều màu!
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
      // GIAI ĐOẠN C: CHỐT & NUỐT VÀO BỤNG ĐĨA BAY (MASK THEO MÉP BỤNG ĐĨA)
      // HÚT DẦN, NỔI BẬT NGƯỜI BỊ HÚT:
      // - Người trúng được kéo DẦN từ vị trí gốc về phía tàu bay theo đường cong,
      //   rồi chui vào bụng đĩa và biến mất BÊN TRONG đĩa (mask theo mép bụng đĩa ufo.hatchPoint(),
      //   KHÔNG mờ dần, KHÔNG nhạt nhòa).
      // - Khi bị hút, nhân vật đó phải NỔI BẬT:
      //   + viền sáng/rim light màu rực (highlight color 0xffe082/0xff8fab)
      //   + hơi phóng to nhẹ
      //   + vệt sao lấp lánh (sparkles) theo sau
      //   + bubble tên phóng lớn nảy lên
      //   + chùm tia sáng đậm hơn quanh người đó (focused spotlight beam)
      //   + nền xung quanh tối nhẹ như đèn pha
      // - Người không trúng tuyệt đối KHÔNG bị làm nổi bật!
      // =========================================================================
      const victimCount = chosenSprites.length;
      const durC = (2.2 + Math.min(2.5, victimCount * 0.35)) * dramaFactor;
      timeline.addLabel('phase_c', durA + durB);

      // Khởi tạo trình quản lý hiệu ứng nổi bật người trúng
      highlightManager = new VictimHighlightManager(worldScene.ufoLayer);
      highlightManager.registerVictims(chosenSprites);

      // Tạo suctionContainer và suctionMaskG trong ufoLayer
      suctionContainer = new Container();
      suctionContainer.label = 'SuctionMaskedContainer';
      worldScene.ufoLayer.addChild(suctionContainer);

      suctionMaskG = new Graphics();
      suctionMaskG.label = 'SuctionHatchMask';
      worldScene.ufoLayer.addChild(suctionMaskG);
      suctionContainer.mask = suctionMaskG;

      const victimStartCoords: Array<{ x: number; y: number }> = [];

      timeline.addCue('phase_c', {
        label: 'ufo_hatch_open_cue',
        visual: () => {
          ctx.reportProgress?.('chot_danh_sach', 0.8);

          // Cửa bụng đĩa mở (đèn chớp phát sáng viền)
          ufo.setHatchOpen(1.0);

          // Nền xung quanh tối nhẹ như đèn pha chiếu rọi
          backdrop.setEffect('dim', { intensity: 0.82 });
          backdrop.setEffect('lightRays', { intensity: 1.0, color: 0xffe082 });

          chosenSprites.forEach((s) => {
            victimStartCoords.push({ x: s.root.x, y: s.root.y });
            // Chuyển sang suctionContainer để hiển thị ở lớp hút trên thân đĩa trước khi chui vào
            suctionContainer?.addChild(s.root);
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
          // Cho phép hiển thị toàn bộ phần cơ thể nằm DƯỚI mép cửa bụng đĩa (hp.y).
          // Bất kỳ phần nào vượt lên TRÊN hp.y sẽ bị mask cắt biến mất ngay BÊN TRONG đĩa,
          // KHÔNG mờ dần, KHÔNG nhạt nhòa!
          if (suctionMaskG) {
            suctionMaskG.clear();
            suctionMaskG.rect(hp.x - 3000, hp.y, 6000, 4000).fill(0xffffff);
          }

          // 1. KÉO NGƯỜI TRÚNG THEO ĐƯỜNG CONG HỘI TỤ VỀ hatchPoint() VÀ NỔI BẬT RỰC RỠ
          chosenSprites.forEach((sprite, index) => {
            const startPt = victimStartCoords[index] || { x: sprite.root.x, y: sprite.root.y };
            const startFrac = victimCount > 1 ? index * staggerFraction : 0;
            const liftWindow = victimCount > 1 ? Math.max(0.24, 0.90 - startFrac) : 0.88;

            if (t >= startFrac) {
              const rawProg = Math.min(1.0, (t - startFrac) / liftWindow);

              // Gia tốc nâng theo trục Y (nhấc lên mượt rồi vút mạnh vào cửa)
              const pY = Math.pow(rawProg, 1.85);
              // Điểm đích Y: vượt qua cửa hp.y một khoảng (-52px) để toàn bộ cơ thể chui trọn qua mép cửa và bị mask cắt sạch
              const targetEnterY = hp.y - 52;
              const currentY = startPt.y + (targetEnterY - startPt.y) * pY;

              // Đường cong hút ngang theo trục X: hội tụ mượt về hp.x
              const pX = Math.pow(rawProg, 1.45);
              const sway = Math.sin(rawProg * Math.PI) * (startPt.x < hp.x ? -1 : 1) * 22 * (1 - rawProg);
              const currentX = startPt.x + (hp.x - startPt.x) * pX + sway;

              sprite.root.x = currentX;
              sprite.root.y = currentY;

              // Cử động tay chân liên tục sống động khi bay
              sprite.poseOptions.armPhase = runningTime * 8;
              sprite.poseOptions.legPhase = runningTime * 8;

              // Cập nhật hiệu ứng NỔI BẬT: viền sáng rim light, spotlight beam, phóng to nhẹ, vệt sao
              highlightManager?.updateVictim(sprite, hp.x, hp.y, rawProg, dt);

              // Khi nhân vật đã chui hoàn toàn qua mép cửa bụng đĩa (chui trọn vào bụng đĩa)
              if (rawProg >= 0.98 && !swallowedVictims.has(sprite.id)) {
                swallowedVictims.add(sprite.id);

                // Dev assertion: kiểm tra nhân vật nuốt phải nằm trong chosen
                assertTargetIsChosen(sprite.id, chosen);

                // Dọn hiệu ứng nổi bật riêng của nhân vật này
                highlightManager?.onVictimSwallowed(sprite.id);

                sprite.root.visible = false;
                if (sprite.bubble) sprite.bubble.setVisible(false);

                // Đĩa nhún một cái rõ ràng và chớp sáng, phát SFX ufo_swallow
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
              sprite.startCalmingRun(2200);

              // Thoại hoàn toàn qua SpeechManager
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
      // Tắt beam loop, đóng cửa hút, UFO phóng vút lên trời
      // =========================================================================
      const durD = 1.1 * dramaFactor;
      timeline.addLabel('phase_d', durA + durB + durC);

      timeline.addCue('phase_d', {
        label: 'ufo_cleanup_cue',
        visual: () => {
          ctx.reportProgress?.('reveal', 0.95);
          audio.stop('ufo_beam_loop');
          beam.setAlpha(0);
          ufo.setHatchOpen(0);
          ufo.showCapturedVictims(chosen);

          // Phục hồi môi trường nền và thoại
          backdrop.resetAllEffects();
          actors.resetAll();
          speech.clearByOwner('ufo');

          remainingSprites.forEach((sprite) => {
            sprite.resetPose();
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
            ufo.y = ufoTargetY - blastEase * 650;
            ufo.bodyContainer.scale.y = 1 + blastEase * 0.55;
            ufo.bodyContainer.scale.x = Math.max(0.45, 1 - blastEase * 0.35);
          }
          ufo.update(dt, groundY, screenWidth);
        },
      });

      // Chạy toàn bộ chuỗi hoạt ảnh đồng bộ
      await timeline.play();

      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp an toàn các đối tượng diễn xuất
      audio.stop('ufo_beam_loop');
      timeline.cancel();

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
        worldScene.crowdManager.charactersContainer.addChild(sprite.root);
        sprite.root.visible = true;
        sprite.root.alpha = 1;
        sprite.root.scale.set(1, 1);
        sprite.resetPose();
      });
    }
  },
};
