import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene, backdrop, actors, speech, bubbles } from '../../world/scene';
import { UFOActor, buildUfo } from './ufo-actor';
import { TractorBeam } from './beam';
import { UFOGagManager } from './gags';
import { VictimHighlightManager, drawRickAndMortyVictimAbductionFX } from './highlight';
export { drawRickAndMortyVictimAbductionFX } from './highlight';
import { VictimToktAndSakuraOverlay } from '../../world/victim-tokt-overlay';
export { VictimToktAndSakuraOverlay } from '../../world/victim-tokt-overlay';
import { audio } from '../../audio/api';
import { choreo, ChoreoTimeline, ChoreoEase } from '../../core/choreo';
import { getPanicLine } from '../../core/quips';
import { getCowPilotDialogue } from '../../custom/cow-dialogue';
import { assertTargetIsChosen } from '../../core/engine';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { store } from '../../core/store';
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
/** AUDIT-23: token lượt hiện hành - finally của lượt cũ không được dọn đè lượt mới */
let ufoRunToken = 0;

/**
 * Đánh giá điểm trên đường cong Bezier bậc 3 (Cubic Bezier curve)
 */
export function cubicBezier(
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
 * 4W-01: Quỹ đạo hút hình phễu (Funnel-First Trajectory)
 * Nạn nhân hội tụ nhanh theo phương ngang X vào trục cửa hầm trước,
 * sau đó mới được hút thẳng đứng lên xuyên qua tâm cửa hầm (hatchX, hatchY).
 */
export function computeUfoFunnelAbductionPosition(
  startPt: { x: number; y: number },
  hatchPt: { x: number; y: number },
  progress: number, // 0 -> 1
  wobbleElapsed = 0,
  itemIndex = 0
): { x: number; y: number } {
  const p = Math.max(0, Math.min(1, progress));
  const targetX = hatchPt.x;
  const targetY = hatchPt.y - 22;

  // Phương ngang X: hội tụ nhanh vào tâm phễu tia hút theo đường cong mượt mà (easeOutQuad):
  const horizontalT = 1 - Math.pow(1 - p, 2.2);
  const spiralWobbleX = Math.sin(wobbleElapsed * 9 + itemIndex) * 6 * (1 - p);
  const currentX = startPt.x + (targetX - startPt.x) * horizontalT + spiralWobbleX;

  // Phương dọc Y: Nếu nhân vật xuất phát ở vị trí quá cao (startPt.y < hatchPt.y + 70),
  // nhịp đầu nhẹ nhàng giữ/hạ nhẹ vào lòng chùm tia rồi mới vút thẳng lên cửa hầm:
  const safeStartY = Math.max(startPt.y, hatchPt.y + 70);
  const verticalT = Math.pow(p, 1.85);
  const entryDipY = startPt.y < hatchPt.y + 70
    ? startPt.y + (safeStartY - startPt.y) * Math.min(1, p * 2.5)
    : startPt.y;
  const currentY = entryDipY + (targetY - entryDipY) * verticalT;

  return { x: currentX, y: currentY };
}

/**
 * 4W-01: Vẽ Mask Cửa Hầm Cục Bộ (Localized Hatch-Only Entry Mask)
 * - Giải quyết triệt để lỗi ở ảnh `image_eba413.jpg` (nhân vật `Thùy Dương` ở bên phải bị cắt mất đầu và thân
 *   khi ở ngang tầm độ cao với đáy UFO).
 * - Nguyên lý:
 *   + Ở hai bên trái và phải ngoài miệng cửa hầm (`x < hatchX - 52` và `x > hatchX + 52`):
 *     Mask mở thông từ `y = -600` đến `y = 3000` -> Nhân vật dù đứng cao ngang tầm đĩa bay hay bay chéo
 *     ở hai bên đều HIỂN THỊ NGUYẸN VẸN 100% ĐẦU VÀ THÂN, tuyệt đối không bị cắt ngang tầm!
 *   + Chỉ đúng trong phạm vi miệng cửa hầm (`x` từ `hatchX - 52` đến `hatchX + 52`):
 *     Trần của mask mới hạ xuống `y = hatchY - 4` để khi nhân vật bay chui từ dưới lên đúng miệng cửa hầm
 *     thì mới bị cắt dần như đang chui tọt vào trong khoang tàu UFO!
 */
export function updateLocalizedUfoHatchClipMask(
  maskGfx: Graphics,
  hatchX: number,
  hatchY: number,
  hatchHalfWidth = 52
): void {
  maskGfx.clear();

  // 1. Vùng bên trái ngoài cửa hầm (Không cắt theo chiều dọc!):
  maskGfx
    .rect(-2000, -600, (hatchX - hatchHalfWidth) - (-2000), 3600)
    .fill({ color: 0xffffff });

  // 2. Vùng bên phải ngoài cửa hầm (Không cắt theo chiều dọc!):
  maskGfx
    .rect(hatchX + hatchHalfWidth, -600, 6000, 3600)
    .fill({ color: 0xffffff });

  // 3. Vùng chính giữa ngay dưới miệng cửa hầm (Chỉ cắt phần nhô lên trên `hatchY - 4` khi đang chui vào cửa!):
  maskGfx
    .rect(
      hatchX - hatchHalfWidth - 2,
      hatchY - 4,
      (hatchHalfWidth + 2) * 2,
      3600 - (hatchY - 4)
    )
    .fill({ color: 0xffffff });
}

/**
 * 4P-03: Thiết lập thông số Thời gian Hút Tuần Tự với Delay lớn giữa mỗi lần hút (1250ms)
 */
export function computeUfoSequentialAbductionTiming(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  abductStartMs: number;
  abductEndMs: number;
  singleAbductFlightMs: number;
  abductStaggerMs: number;
  totalAbductPhaseMs: number;
} {
  // 4P-03: Tăng thời gian delay giữa các lần hút liên tiếp lên 1250ms (1.25 giây mỗi người):
  const abductStaggerMs = total <= 1 ? 0 : Math.round(1250 * dramaFactor);
  // Thời gian 1 người bay từ mặt đất lên chui vào cửa bụng UFO (1650ms):
  const singleAbductFlightMs = Math.round(1650 * dramaFactor);
  const holdAfterLastAbductMs = Math.round(550 * dramaFactor);

  const abductStartMs = index * abductStaggerMs;
  const abductEndMs = abductStartMs + singleAbductFlightMs;
  const totalAbductPhaseMs =
    Math.max(0, total - 1) * abductStaggerMs + singleAbductFlightMs + holdAfterLastAbductMs;

  return {
    abductStartMs,
    abductEndMs,
    singleAbductFlightMs,
    abductStaggerMs,
    totalAbductPhaseMs,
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

  expectedDurationMs(
    n: number,
    config?: Partial<Omit<PickModeContext['config'], 'dramaLevel'>> & { dramaLevel?: string }
  ): number {
    let dramaFactor = 1.0;
    if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
    if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
    const count = Math.max(1, n);
    const { totalAbductPhaseMs } = computeUfoSequentialAbductionTiming(0, count, dramaFactor);
    return Math.round(3800 * dramaFactor) + totalAbductPhaseMs + 4000;
  },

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

    // 4P-05: Thoại bò phi công đặt ở phía trước kính dome (headOffset: -76) và nổi rõ trên speechLayer zIndex = 985000
    speech.registerExternalSpeaker({
      id: ufo.pilot.id,
      root: ufo.pilot.root,
      name: 'Bò Phi Công',
      headOffset: -76,
      offsetX: 0,
    });

    ufo.x = ufoTargetX;
    ufo.y = -260 * ufoResponsiveScale;
    // Theo C2: Đĩa bay hoàn toàn ẩn trong giai đoạn mở đầu
    ufo.root.visible = false;
    ufo.setShadowVisible(false);

    // Thu thập danh sách nhân vật (5A-06: Gom 100% người chơi thật và NPC qua đường)
    const allSprites = worldScene.crowdManager.getAllStreetSprites
      ? worldScene.crowdManager.getAllStreetSprites()
      : [...worldScene.crowdManager.sprites];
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
    suctionContainer.zIndex = 30;
    highlightManager.root.zIndex = 35; // 4L-06: Đưa hiệu ứng ký hiệu Toán và FX lên TRÊN layer người
    ufo.root.zIndex = 50;

    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(highlightManager.root);
    worldScene.ufoLayer.addChild(suctionContainer);
    worldScene.ufoLayer.addChild(suctionMaskG);
    worldScene.ufoLayer.addChild(ufo.root);

    // 4M-05: Ký Hiệu Toán Học TOKT Nổi Rõ Trên Layer Trước Mặt Người Được Bốc (zIndex = 950000)
    const toktSakuraOverlay = new VictimToktAndSakuraOverlay();
    worldScene.ufoLayer.addChild(toktSakuraOverlay.container);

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
    stage.clearAllWinnerNamePills();
    let runningTime = 0;
    const swallowedVictims = new Set<string>();
    let isAborted = false;
    const myToken = ++ufoRunToken;
    const isCurrentRun = () => myToken === ufoRunToken;
    const isToktMode = Boolean(ctx.config?.toktMode || store.getState()?.config?.toktMode);

    // Thiết lập Abort Handler cho engine chốt chặn thời gian
    const myAbortHandler = (reason?: string) => {
      if (isAborted) return;
      isAborted = true;
      timeline.cancel();
      audio.stop('ufo_beam_loop');
      void camera.reset(0.2);
      allSprites.forEach((s) => {
        // AUDIT-27: dọn đồng nhất cho cả Player lẫn NPC (restoreOuterBottoms TRƯỚC clearPose)
        s.hardResetToIdle();
        s.setLevitationOffset(0);
      });
      chosenSprites.forEach((s) => {
        s.hardResetToIdle();
        s.isControlled = false;
        if (s.built?.shadow) s.built.shadow.visible = true;
      });
      highlightManager?.highlightGfx.clear();
      bubbles.clearFocus();
      backdrop.resetAllEffects();
      actors.resetAll();
      speech.clearByOwner('ufo');
      speech.unregisterExternalSpeaker(ufo.pilot.id);
      if (worldScene.toktMonument) {
        worldScene.toktMonument.reset();
      }
      worldScene.faunaController?.reset();
      console.warn(`[UFOMode] Aborted do: ${reason || 'engine budget timeout'}`);
    };
    activeAbortHandler = myAbortHandler;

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

          // 4K-07: SFX Đĩa bay đến ngay từ t = 0ms khi gió nổi & người chạy loạn
          audio.play('ufo_arrive');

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
          speech.say(ufo.pilot.id, getCowPilotDialogue('lockTarget', { isToktMode }), { owner: 'ufo', isCowPilot: true, ttl: 2200, priority: 2 });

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
          speech.say(ufo.pilot.id, getCowPilotDialogue('pull', { isToktMode }), { owner: 'ufo', isCowPilot: true, ttl: 2200, priority: 2 });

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
            beam.setApertureOpenRatio(beamT);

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
                // AUDIT-27: chỉ tụt quần khi clothingGagAllowed !== false; detachPants() do gagManager đảm nhiệm
                const clothingGagOn = ctx.config.clothingGagAllowed !== false;
                const maleGagTarget = gender === 'nam' && !sprite.built.isCustomAvatar && !sprite.built.creature;
                // nam: để gagManager.detachPants() chạy trước khi strip (tránh trả về null)
                if (clothingGagOn && !maleGagTarget) {
                  sprite.stripOuterBottomsForRound();
                }
                if (sprite.built.isCustomAvatar || sprite.built.creature || !clothingGagOn) {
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
            beam.setApertureOpenRatio(0);
          }

          beam.update(dt, ufo.x, ufo.y, groundY, screenWidth);
          gagManager.update(dt, runningTime, allSprites);
        },
      });

      // Gió giật giữa chừng trong phase beam (4H-11: bỏ gọi đúp triggerGagsForSprites)
      timeline.addCue(timeBeam + durFullBeam * 0.45, {
        label: 'beam_mid_wind_cue',
        visual: () => {
          // 4H-11 FIX: Không gọi đúp triggerGagsForSprites để tránh bắn phụ kiện 2 lần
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
          beam.setApertureOpenRatio(1.0);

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

          // 4L-09: Khi tia hút bắt đầu bật: Không vẽ hiệu ứng/vòng khóa cho toàn bộ người cùng lúc
          if (highlightManager) {
            highlightManager.highlightGfx.clear();
          }

          // 4K-03: Chế độ TOKT - Chữ O của khối TOKT bắt đầu lay động bị hút nhẹ
          if (isToktMode && worldScene.toktMonument) {
            const liftY = (ufoTargetY + 60) * Math.min(1, t * 0.35);
            worldScene.toktMonument.liftLetterO(liftY, Math.min(1, t * 0.45));
          }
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
        (s) => s && s.root && !s.root.destroyed && Boolean(s.root.position)
      );
      const victimCount = validVictims.length;
      // 4P-03: Tính toán thời gian hút tuần tự với delay 1250ms giữa mỗi người
      const timing0 = computeUfoSequentialAbductionTiming(0, victimCount, dramaFactor);
      const durSuction = timing0.totalAbductPhaseMs / 1000;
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

          // 4L-09 & 4N-02 & AUDIT-30: Xóa thoại cũ TRƯỚC khi Bò Phi Công phát câu 'catch' để câu thoại không bị xóa ngay trong cùng frame
          speech.clearByOwner('ufo');

          // Bò Phi Công reo mừng hoặc cười tít mắt
          ufo.pilot.setMood(Math.random() > 0.5 ? 'cheer' : 'laugh');
          audio.play('cow_moo');
          speech.say(ufo.pilot.id, getCowPilotDialogue('catch', { isToktMode }), { owner: 'ufo', isCowPilot: true, ttl: 2200, priority: 2 });

          // Nền xung quanh tối nhẹ như đèn pha chiếu rọi
          backdrop.setEffect('dim', { intensity: 0.82 });
          backdrop.setEffect('lightRays', { intensity: 1.0, color: 0xffe082 });

          // 4M-02 & 4N-02: Đảm bảo chưa ai hiện tên khi mới mở tia sáng
          stage.clearAllWinnerNamePills();

          // Chuyển toàn bộ sprite người trúng vào suctionContainer (nằm dưới ufo.root nhưng trên đám đông)
          validVictims.forEach((s) => {
            s.isControlled = true;
            s.isCaptured = true;
            s.markCapturedByMode(true);
            s.root.scale.set(1, 1);
            s.root.tint = 0xffffff;
            if (s.built?.bodyContainer) {
              s.built.bodyContainer.tint = 0xffffff;
            }
            s.clearSpeechBubble();
            s.isSpeechBlocked = true;
            if (s.bubble) {
              s.bubble.setVisible(false);
              s.bubble.root.visible = false;
              s.bubble.root.renderable = false;
            }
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

      // 4P-03: Nhịp hút ufo_pull phân bổ tuần tự theo abductStartMs của từng nạn nhân kèm thoại
      validVictims.forEach((sprite, idx) => {
        const victimTiming = computeUfoSequentialAbductionTiming(idx, victimCount, dramaFactor);
        const pullTime = timeSuction + victimTiming.abductStartMs / 1000;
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
          const elapsedSuctionMs = t * durSuction * 1000;

          // 4W-01: Cập nhật Mask hốc cửa hầm cục bộ (chỉ cắt đúng phạm vi miệng cửa hầm, không cắt ngang tầm ở hai bên)
          updateLocalizedUfoHatchClipMask(suctionMaskG, hp.x, hp.y, 52);

          // 1. NGƯỜI TRÚNG ĐƯỢC NHẤC LÊN THẬT THEO ĐƯỜNG CONG HỘI TỤ VỀ hatchPoint()
          const spAbductProgress: number[] = new Array(validVictims.length).fill(0);
          validVictims.forEach((sprite, index) => {
            if (!sprite || !sprite.root || sprite.root.destroyed || !sprite.root.position) return;
            let rootX = 0;
            let rootY = 0;
            try {
              rootX = sprite.root.x;
              rootY = sprite.root.y;
            } catch {
              // Ignore if detached
            }
            const startPt = victimStartCoords[index] || { x: rootX, y: rootY };
            const victimTiming = computeUfoSequentialAbductionTiming(index, victimCount, dramaFactor);

            if (elapsedSuctionMs < victimTiming.abductStartMs) {
              // 4M-02 & 4P-03: Chưa đến lượt hút -> tuyệt đối chưa hiện bảng tên!
              stage.hideWinnerNamePill(sprite.person?.id || sprite.id);
              if (sprite.bubble) {
                sprite.bubble.setVisible(false);
                sprite.bubble.root.visible = false;
              }
              return;
            }

            const rawProg = Math.min(
              1.0,
              (elapsedSuctionMs - victimTiming.abductStartMs) / Math.max(1, victimTiming.singleAbductFlightMs)
            );
            spAbductProgress[index] = rawProg;

            // 4W-01: Quỹ đạo bay hình phễu hội tụ vào trục cửa hầm trước khi hút lên
            const funnelPos = computeUfoFunnelAbductionPosition(startPt, hp, rawProg, runningTime, index);
            sprite.x = funnelPos.x;
            sprite.y = funnelPos.y;
            sprite.root.x = funnelPos.x;
            sprite.root.y = funnelPos.y;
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

            // 4M-02: Bảng tên ưu tiên trên topmostWinnerNameHUD:
            // Chỉ hiện khi ĐÃ ĐẾN LƯỢT HÚT CỦA NGƯỜI NÀY (t >= startFrac) và rawProg < 0.78:
            if (rawProg < 0.78) {
              stage.showWinnerNamePill(sprite);
              stage.syncWinnerNamePillPosition(sprite);
              if (sprite.bubble && sprite.bubble.root.visible) {
                const headTop = typeof sprite.getVisualHeadTopPosition === 'function'
                  ? sprite.getVisualHeadTopPosition()
                  : { x: funnelPos.x, y: funnelPos.y - 68 };
                sprite.bubble.root.position.set(headTop.x, headTop.y - 12);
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
          });
          stage.resolveWinnerPillCollisions();

          highlightManager?.updateParticles(dt);

          // 4L-09: Hút tuần tự đến ai thì người đó mới hiện Bảng Tên & Hiệu ứng đi kèm
          if (highlightManager) {
            highlightManager.highlightGfx.clear();
            const activeOverlayVictims: Array<{ x: number; footY: number; progress: number }> = [];
            for (let i = 0; i < validVictims.length; i++) {
              const sp = validVictims[i]!;
              if (!sp || !sp.root || sp.root.destroyed || !sp.root.visible || sp.root.alpha <= 0.05) continue;
              const victimTiming = computeUfoSequentialAbductionTiming(i, validVictims.length, dramaFactor);
              if (elapsedSuctionMs < victimTiming.abductStartMs) continue; // Chưa đến lượt hút -> chưa hiện hiệu ứng đi kèm!

              const prog = spAbductProgress[i] ?? 0;
              if (prog >= 0.90) continue;

              const footPos = sp.getVisualFootPosition?.() ?? { x: sp.root.x, y: sp.root.y + 48 };
              const vx = footPos.x;
              const vFootY = footPos.y;
              drawRickAndMortyVictimAbductionFX(
                highlightManager.highlightGfx,
                vx,
                vFootY,
                runningTime,
                i,
                prog,
                isToktMode
              );

              // 4M-05: Ký hiệu Toán học TOKT nổi rõ ở zIndex = 950000
              if (prog > 0.01 && prog < 0.78) {
                activeOverlayVictims.push({
                  x: vx,
                  footY: vFootY,
                  progress: Math.min(1, prog * 1.5),
                });
              }
            }
            if (toktSakuraOverlay) {
              toktSakuraOverlay.renderForActiveVictims(activeOverlayVictims, runningTime, isToktMode);
            }
          }
          stage.resolveWinnerPillCollisions();

          // 4K-03: Chế độ TOKT - Chữ O bị hút bay vút lên trời theo tiến độ suction
          if (isToktMode && worldScene.toktMonument) {
            const ufoHatchY = ufo.hatchPoint().y;
            worldScene.toktMonument.liftLetterO(ufoHatchY + 20, Math.min(1, 0.45 + t * 0.55));
          }

          // 2. NGƯỜI KHÔNG TRÚNG RƠI TIẾP ĐẤT AN TOÀN (5B-06: VẪN VÙNG VẪY/HOẢNG LOẠN LIÊN TỤC, KHÔNG ĐỨNG ĐƠ IDLE)
          const fallT = Math.min(1, t * 1.5);
          remainingSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            sprite.applyLandingBounce(fallT);

            const gender = sprite.person?.gender || sprite.built.config.gender;
            const targetPose =
              sprite.built.isCustomAvatar || sprite.built.creature
                ? 'flail'
                : gender === 'nam'
                ? 'ufoMaleFlail'
                : gender === 'nu'
                ? 'ufoFemaleCover'
                : 'flail';

            sprite.setPose(targetPose, { lock: true, force: true, keepGag: true });
            sprite.setPanic(true);
            sprite.updateDynamicPoseAnimation(dt);

            if (fallT >= 0.7) {
              sprite.setStrugglingFloating(false);
              sprite.setLevitationOffset(0);
              if (sprite.calmingRunTimer <= 0) {
                sprite.calmingRunTimer = 2200;
                speech.say(sprite.id, 'Hú hồn chim én!', { owner: 'ufo', ttl: 1800 });
              }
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
          highlightManager?.highlightGfx.clear();

          // Reset camera về toàn cảnh ban đầu
          void camera.reset(0.4);

          // 5A-06: TUYỆT ĐỐI KHÔNG resetAll / clearPose ở đầu outro khi đĩa bay vẫn đang lơ lửng trên đầu!
          // Toàn bộ đám đông dưới mặt đất (cả người chơi thật và NPC) tiếp tục duy trì trạng thái hoảng hốt / thở phào.
        },
      });

      let flyAwayTriggered = false;
      let outroCheerTriggered = false;
      let outroFinishedTriggered = false;
      timeline.addTween({
        start: 'phase_outro',
        duration: durOutro,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          // 5B-06: Tiếp tục duy trì động tác vùng vẫy/hoảng loạn liên tục cho toàn bộ người dưới phố cho đến khi UFO bay khuất (ufo.y < -150)
          const isUfoOffscreen = ufo.y < -150;
          remainingSprites.forEach((sprite) => {
            if (!sprite.alive) return;
            if (!isUfoOffscreen) {
              const gender = sprite.person?.gender || sprite.built.config.gender;
              const targetPose =
                sprite.built.isCustomAvatar || sprite.built.creature
                  ? 'flail'
                  : gender === 'nam'
                  ? 'ufoMaleFlail'
                  : gender === 'nu'
                  ? 'ufoFemaleCover'
                  : 'flail';
              sprite.setPose(targetPose, { lock: true, force: true, keepGag: true });
              sprite.setPanic(true);
            } else {
              sprite.unlockPose();
            }
            sprite.updateDynamicPoseAnimation(dt);
          });

          // H5: Tia tắt dần, cửa đóng dần từ 1 -> 0 trong 0.35s đầu
          if (t < 0.35) {
            const closeT = t / 0.35;
            const openRatio = Math.max(0, 1 - closeT);
            beam.setAlpha(Math.max(0, 0.85 * openRatio));
            beam.setApertureOpenRatio(openRatio);
            ufo.setHatchOpen(openRatio);
          } else {
            beam.setAlpha(0);
            beam.setApertureOpenRatio(0);
            ufo.setHatchOpen(0);
            audio.stop('ufo_beam_loop');

            if (!outroCheerTriggered) {
              outroCheerTriggered = true;
              // Bò phi công reo mừng, cần gạt trả về, giơ móng tạm biệt
              ufo.pilot.setMood('cheer');
              speech.say(ufo.pilot.id, getCowPilotDialogue('farewell', { isToktMode }), { owner: 'ufo', isCowPilot: true, ttl: 2200, priority: 2 });
            }
          }

          if (t < 0.30) {
            // Giữ nhịp 450ms để người xem thấy rõ các nạn nhân đang ở trong khoang đĩa bay cùng chú bò (4A-04)
            ufo.y = ufoTargetY + Math.sin((t / 0.30) * Math.PI) * 8;
            ufo.update(dt, groundY, screenWidth);
          } else {
            if (!flyAwayTriggered) {
              flyAwayTriggered = true;
              audio.play('result_pop');
              // 4K-03: Khi UFO bay đi, Chữ O rơi thẳng từ trên trời xuống đập nứt mặt đất và rung chấn màn hình!
              if (isToktMode && worldScene.toktMonument) {
                worldScene.toktMonument.triggerGroundImpactCracks();
                worldScene.shake(500, 5.0);
                audio.play('result_pop');
              }
            }
            const blastT = (t - 0.30) / 0.70;
            const blastEase = Math.pow(blastT, 3);
            ufo.y = ufoTargetY - blastEase * 950;
            // AUDIT-40: Gọi ufo.update trước rồi áp hiệu ứng giãn outro sau để không bị ghi đè scale
            ufo.update(dt, groundY, screenWidth);
            const baseScaleX = ufo.bodyContainer.scale.x;
            const baseScaleY = ufo.bodyContainer.scale.y;
            ufo.bodyContainer.scale.y = baseScaleY * (1 + blastEase * 0.5);
            ufo.bodyContainer.scale.x = baseScaleX * Math.max(0.45, 1 - blastEase * 0.35);
            ufo.root.alpha = Math.max(0, 1 - blastEase * 1.5);

            // 5A-06: Chỉ khi đĩa bay đã phóng vút gần khuất khỏi tầm nhìn (blastT >= 0.85) mới phục hồi tên bảng
            if (blastT >= 0.85 && !outroFinishedTriggered) {
              outroFinishedTriggered = true;
              speech.clearByOwner('ufo');
              remainingSprites.forEach((sprite) => {
                if (sprite.bubble) {
                  sprite.bubble.restoreName();
                  sprite.bubble.setVisible(sprite.alive);
                }
              });
            }
          }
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
      // AUDIT-23: lượt cũ bị hủy (đã có lượt mới) chỉ dọn đối tượng cục bộ, không đụng trạng thái toàn cục
      const isCurrent = isCurrentRun();
      if (activeAbortHandler === myAbortHandler) activeAbortHandler = null;
      audio.stop('ufo_beam_loop');
      timeline.cancel();

      // Reset camera
      if (isCurrent) void camera.reset(0.2);

      // Hủy đăng ký Bò Phi Công khỏi SpeechManager
      speech.unregisterExternalSpeaker(ufo.pilot.id);

      // Dọn sạch hiệu ứng highlight
      if (highlightManager) {
        highlightManager.destroy();
        highlightManager = null;
      }

      if (toktSakuraOverlay) {
        toktSakuraOverlay.destroy();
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

      if (isCurrent) worldScene.ufoLayer.removeChildren();
      beam.destroy();
      ufo.destroy();
      gagManager.destroy();
      if (isCurrent) activeUfoActor = null;

      // Đưa môi trường nền, thoại và diễn viên về bình thường
      if (isCurrent) {
        backdrop.resetAllEffects();
        actors.resetAll();
        speech.clearByOwner('ufo');
        bubbles.clearFocus();
      }
      remainingSprites.forEach((sprite) => {
        if (!isCurrent) return;
        if (!sprite || !sprite.root || sprite.root.destroyed) return;
        sprite.clearPose();
        sprite.setPanic(false);
        sprite.isControlled = false;
        sprite.isControlledByMode = false;
      });

      propsStates.forEach((prop) => {
        prop.container.y = prop.baseY;
        prop.container.rotation = prop.baseRot;
      });

      chosenSprites.forEach((sprite) => {
        if (isCurrent && sprite && sprite.root && !sprite.root.destroyed) {
          if (worldScene.crowdManager?.charactersContainer) {
            worldScene.crowdManager.charactersContainer.addChild(sprite.root);
          }
          if (typeof sprite.resetAfterRoundCleanup === 'function') {
            sprite.resetAfterRoundCleanup();
          } else {
            sprite.isControlled = false;
            sprite.isCaptured = false;
            sprite.isControlledByMode = false;
            sprite.root.visible = true;
            sprite.root.alpha = 1;
            if (sprite.root.scale) sprite.root.scale.set(1, 1);
            sprite.clearPose();
          }
          if (sprite.built?.shadow) {
            sprite.built.shadow.visible = true;
            sprite.built.shadow.alpha = 0.18;
          }
        }
      });

      allSprites.forEach((sprite) => {
        if (isCurrent && sprite && !sprite.root?.destroyed) {
          sprite.hardResetToIdle();
          sprite.setLevitationOffset(0);
          if (typeof sprite.clearClothingGag === 'function') {
            sprite.clearClothingGag();
          }
        }
      });

      if (isCurrent && worldScene.toktMonument) {
        worldScene.toktMonument.resetLetterO();
      }
    }
  },
};
