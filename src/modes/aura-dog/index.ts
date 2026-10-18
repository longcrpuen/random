import { Container, Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { worldScene, actors, speech, backdrop } from '../../world/scene';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
  drawCutePinkAngelCloudMount,
} from './aura-dog-actor';
export { OogwayPeachVortex } from './oogway-vortex';
export { drawCutePinkAngelCloudMount };

/**
 * 4G-08: Tối ưu tốc độ bỏ vào giỏ khi bốc nhiều người (Aura Dog Mode)
 * - singleCollectFlightMs = 480ms (nhanh, gọn, dứt khoát)
 * - collectStaggerMs co giãn theo N, tổng lệch pha <= 850ms
 * - Tổng pha thu vào giỏ luôn < 1.4s dù N = 20
 */
export function computeAuraDogCollectTiming(
  count: number,
  dramaFactor = 1.0
): {
  singleCollectFlightMs: number;
  collectStaggerMs: number;
  totalCollectPhaseMs: number;
} {
  const singleCollectFlightMs = Math.round(480 * dramaFactor);
  const collectStaggerMs =
    count <= 1 ? 0 : Math.round(Math.min(150, Math.round(850 / (count - 1))) * dramaFactor);
  const totalCollectPhaseMs = singleCollectFlightMs + (count - 1) * collectStaggerMs;
  return {
    singleCollectFlightMs,
    collectStaggerMs,
    totalCollectPhaseMs,
  };
}

/**
 * 4F-10: Đệm Mây Kẹo Bông Hồng Có Cánh Thiên Thần Cute & Sao Băng
 * Nâng bổng các nhân vật chosen lên không trung khi Cụ Chó gõ trượng
 */
export class LotusPedestalEffect extends Container {
  public pedestalGfx = new Graphics();

  constructor() {
    super();
    this.label = 'LotusPedestalEffect';
    this.addChild(this.pedestalGfx);
    this.drawPedestal(0, 0);
  }

  public drawPedestal(elapsed: number, idx: number = 0): void {
    this.pedestalGfx.clear();
    drawCutePinkAngelCloudMount(this.pedestalGfx, 0, 0, elapsed, idx);
  }
}
import { ChoreoTimeline, ChoreoEase, choreo } from '../../core/choreo';
import { globalEventBus } from '../../core/event-bus';
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';
import { unlockPose, type PersonSprite } from '../../world/person-sprite';

export const AURA_DOG_CROWD_QUIPS = [
  'Ủa vị cao nhân nào đây?',
  'Aura đỉnh nóc kịch trần!',
  'Cụ Chó giáng thế kìa!',
  'Bái kiến tiền bối!',
  'Hào quang chói lóa quá má ơi!',
  'Chân cụ không chạm đất kìa!',
  'Cụ gõ gậy là có biến!',
  'Xin cụ phù hộ độ trì!',
  'Cụ ơi đừng bắt con!',
  'Tiên ông Cụ Chó hiển linh!',
];

export const AURA_DOG_VICTIM_QUIPS = [
  'Ủa tới lượt con hả cụ?!',
  'Con xin đầu hàng!',
  'Hào quang chiếu tới tui rồi!',
  'Bái phục bái phục cụ!',
  'Bay bổng thanh tịnh quá!',
  'Con vào giỏ cụ đây!',
  'Cụ móc cổ áo con êm ru!',
  'Á á thòng lọng giật rồi!',
];

export const AURA_DOG_PET_QUIPS = [
  'Gâu gâu! Cụ Tiên giáng thế kìa!',
  'Gâu gâu! Giỏ tre thần kỳ mở rồi!',
  'Gâu gâu! Bái kiến Tiên Ông!',
  'Gâu gâu! Hào quang chói mắt quá!',
];

export interface AuraDogModePlugin extends PickMode {
  lastCapturedIds: string[];
  lastCapturedPersons: Person[];
  abort(reason?: string): void;
}

let activeTimeline: ChoreoTimeline | null = null;
let isAborted = false;
let currentChosenSprites: PersonSprite[] = [];
let cleanupFn: (() => void) | null = null;

/**
 * Chế độ bốc thăm Cụ Chó (Aura Dog Mode) — Phase 3f
 * - ĐỒNG BỘ STYLEKIT & TỶ LỆ KÍCH THƯỚC:
 *   + Nét vẽ Cụ Chó, gậy phép, thòng lọng và giỏ tre qua StyleKit viền mận #6B3A5B bo tròn.
 *   + Kích thước Cụ Chó (40-50% màn hình), thòng lọng và giỏ tre co giãn tương ứng theo actorScale ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7) để chứa vừa vặn nhân vật lớn.
 * - TƯ THẾ POSE KHÓA VÀ HOẠT CẢNH VÙNG VẪY:
 *   + Khi móc thòng lọng: victim chuyển pose 'flail' (lock).
 *   + Khi Cụ túm cổ áo: gọi setPose(person, 'dangle', { lock: true }) (người thực sự đung đưa, 2 tay buông thõng, chân lắc lư).
 *   + Bỏ vào giỏ sau lưng: giỏ phồng và rung lắc, thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ.
 * - BIÊN SÂN KHẤU & CHỐT CHẶN AN TOÀN:
 *   + Mọi vị trí xuất hiện và đường di chuyển của Cụ Chó nằm nghiêm ngặt trong stage.bounds và stage.clamp.
 *   + Cài đặt mode.abort(reason) hủy khẩn cấp và dọn dẹp sạch sẽ không treo app.
 *   + Từng bước hoạt ảnh bọc bằng choreo.step(name, { maxMs, onTimeout }) bảo vệ chống treo bước.
 *   + Gọi camera.focus nhẹ vào người được Cụ chỉ gậy (theo config.cameraFocus); gọi camera.reset khi hoàn tất.
 *   + Chú cún nhỏ đi theo phát ngôn câu thoại hài hước qua speech.say('creature-dog', ...).
 */

export const auraDogMode: AuraDogModePlugin = {
  id: 'aura-dog',
  name: 'Cụ Chó',
  description:
    'Cụ Chó đội nón lá chống gậy xuất hiện giữa hào quang thần bí, quăng thòng lọng kéo người bỏ vào giỏ tre đeo lưng',
  weight: 5,
  lastCapturedIds: [],
  lastCapturedPersons: [],

  abort(_reason?: string): void {
    void _reason;
    isAborted = true;
    if (activeTimeline) {
      activeTimeline.stop();
      activeTimeline = null;
    }
    camera.reset(0);
    backdrop.resetAllEffects();
    speech.clearByOwner('aura-dog');
    actors.resetAll();
    currentChosenSprites.forEach((s) => {
      unlockPose(s);
      s.resetPose();
      s.bubble?.restoreName();
      s.bubble?.setVisible(s.alive);
      if (s.built?.bodyContainer) {
        s.built.bodyContainer.tint = 0xffffff;
      }
    });
    if (cleanupFn) {
      try {
        cleanupFn();
      } catch {
        // ignore
      }
      cleanupFn = null;
    }
  },

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    isAborted = false;

    // 1. Kiểm tra xác nhận nhân vật mục tiêu theo ID bằng dev assertion
    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
    }
    auraDogMode.lastCapturedIds = chosen.map((p) => p.id);
    auraDogMode.lastCapturedPersons = [...chosen];

    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt an toàn đồng bộ qua choreo.step
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      await choreo.step('intro', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('intro', 0.2);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('action', { maxMs: 1500 }, async () => {
        ctx.reportProgress?.('action', 0.5);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('outro', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('outro', 0.85);
        await new Promise((r) => setTimeout(r, 20));
      });
      await choreo.step('hoan_tat', { maxMs: 1000 }, async () => {
        ctx.reportProgress?.('hoan_tat', 1.0);
      });
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, Math.round(screenHeight * 0.60));

    // Hệ số cỡ nhân vật từ cấu hình (actorScale: 1.0 / 1.35 / 1.7)
    const actorScaleFactor = stage.getActorScale(ctx.config);
    const lassoScale = actorScaleFactor / 1.35;

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // Thu thập danh sách nhân vật: BẮT BUỘC map theo đúng thứ tự trong chosen
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites: PersonSprite[] = [];

    for (const p of chosen) {
      assertTargetIsChosen(p.id, chosen);
      const sprite = allSprites.find((s) => !s.isFiller && s.id === p.id);
      if (sprite) {
        chosenSprites.push(sprite);
      }
    }

    currentChosenSprites = chosenSprites;
    const bystanders = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Thiết lập hiệu ứng nền cảnh quan phản ứng với Aura Cụ Chó
    backdrop.setEffect('dim', { intensity: 0.45 });
    backdrop.setEffect('tint', { intensity: 0.65, color: 0xffb300 }); // Tông vàng ấm thần bí
    backdrop.setEffect('lightRays', { intensity: 0.85, color: 0xfff8e1 }); // Tia sáng thần thánh
    backdrop.setEffect('glow', { intensity: 0.95, color: 0xffe082 }); // Viền sáng rực rỡ quanh các tòa nhà
    backdrop.setEffect('wind', { intensity: 0.35 }); // Gió nhẹ làm hạt lấp lánh và cánh hoa bay

    // 1. Lớp phủ huyền bí (Mystic Vignette Overlay)
    const vignetteG = new Graphics();
    vignetteG.rect(0, 0, screenWidth, screenHeight).fill({ color: 0x1d0f28, alpha: 0.55 });
    vignetteG.alpha = 0;
    worldScene.ufoLayer.addChild(vignetteG);

    // 2. Đồ họa vệt sáng hào quang và vòng khóa mục tiêu
    const vortexBeamG = new Graphics();
    worldScene.ufoLayer.addChild(vortexBeamG);

    // 3. Đồ họa THÒNG LỌNG quăng từ gậy trúc
    const lassoG = new Graphics();
    worldScene.ufoLayer.addChild(lassoG);

    // 4. Diễn viên Cụ Chó phóng to đạt 40-50% chiều cao màn hình, co giãn theo actorScale
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    dogActor.setActorScale(actorScaleFactor);

    const baseFraction = 0.45;
    const clampedFraction = Math.min(0.49, Math.max(0.41, baseFraction * (0.88 + 0.12 * lassoScale)));
    const targetDogHeight = Math.round(screenHeight * clampedFraction);
    dogActor.setTargetHeight(targetDogHeight);
    worldScene.ufoLayer.addChild(dogActor);

    // Lưu lại vị trí ban đầu của các nạn nhân
    const originalPositions = new Map<string, { x: number; y: number }>();
    chosenSprites.forEach((s) => {
      originalPositions.set(s.id, { x: s.root.position.x, y: s.root.position.y });
    });

    // 4C-11: Khởi tạo các Đài Sen Hoa Đào (Lotus Pedestals) cho từng nạn nhân chosen
    const lotusPedestals: LotusPedestalEffect[] = [];
    chosenSprites.forEach(() => {
      const lotus = new LotusPedestalEffect();
      lotus.alpha = 0;
      worldScene.ufoLayer?.addChild(lotus);
      lotusPedestals.push(lotus);
    });

    // Định vị xuất hiện của Cụ Chó nghiêm ngặt trong stage.bounds qua stage.clamp
    const initialDogPos = stage.clamp(
      {
        x: Math.min(stage.bounds.xMin + 220 * lassoScale, screenWidth * 0.25),
        y: groundY - 50,
      },
      60
    );
    const startDogPos = stage.clamp(
      {
        x: stage.bounds.xMin + 50,
        y: groundY - 50,
      },
      30
    );

    dogActor.x = startDogPos.x;
    dogActor.y = startDogPos.y;

    // 4E-05: Layer riêng biệt cho người bị bắt (zIndex = 600) nằm trên cả vignetteG (nền tối)
    const elevatedVictimLayer = new Container();
    elevatedVictimLayer.label = 'aura-dog-elevated-victims';
    elevatedVictimLayer.zIndex = 600;
    worldScene.ufoLayer.addChild(elevatedVictimLayer);

    const originalParents = new Map<string, Container>();
    chosenSprites.forEach((s) => {
      if (s.root.parent) {
        originalParents.set(s.id, s.root.parent);
        elevatedVictimLayer.addChild(s.root);
      }
    });

    cleanupFn = () => {
      chosenSprites.forEach((s) => {
        const p = originalParents.get(s.id);
        if (p && s.root.parent !== p) {
          p.addChild(s.root);
        }
      });
      if (elevatedVictimLayer.parent) elevatedVictimLayer.parent.removeChild(elevatedVictimLayer);
      elevatedVictimLayer.destroy({ children: false });
      lotusPedestals.forEach((p) => {
        if (p.parent) p.parent.removeChild(p);
        p.destroy({ children: true });
      });
      lotusPedestals.length = 0;
      if (dogActor.parent) dogActor.parent.removeChild(dogActor);
      dogActor.destroy({ children: true });
      if (vignetteG.parent) vignetteG.parent.removeChild(vignetteG);
      vignetteG.destroy();
      if (vortexBeamG.parent) vortexBeamG.parent.removeChild(vortexBeamG);
      vortexBeamG.destroy();
      if (lassoG.parent) lassoG.parent.removeChild(lassoG);
      lassoG.destroy();
    };

    let totalTime = 0;

    try {
      // ========================================================
      // GIAI ĐOẠN 1: CẢNH TỐI MỜ & CỤ CHÓ GIÁNG THẾ VỚI AURA
      // Bọc an toàn qua choreo.step('arrive', { maxMs, onTimeout })
      // ========================================================
      const dur1 = (chosenSprites.length <= 2 ? 1.3 : 0.95) * dramaFactor;
      const timelineArrive = new ChoreoTimeline();
      timelineArrive.addLabel('arrive', 0);

      timelineArrive.addCue('arrive', {
        label: 'dog_arrive_cue',
        sfx: 'dog_aura',
        visual: () => {
          ctx.reportProgress?.('intro', 0.15);

          // 1. Tác động lên toàn bộ diễn viên trong Actor Registry:
          actors.applyEffectToAll('highlight', { intensity: 0.75, color: 0xffe082 });
          actors.applyEffectToKind('npc', 'lift', { intensity: 0.35, direction: 1 });
          actors.applyEffectToKind('creature', 'freeze', { intensity: 1.0 });
          actors.applyEffectToKind('prop', 'freeze', { intensity: 1.0 });

          // 2. Đám đông ngơ ngác trầm trồ bái vọng Cụ qua Speech API
          if (captionsEnabled(ctx.config)) {
            bystanders.slice(0, 3).forEach((sprite, idx) => {
              const quip = AURA_DOG_CROWD_QUIPS[(idx + ctx.round) % AURA_DOG_CROWD_QUIPS.length]!;
              speech.say(sprite.id, quip, { owner: 'aura-dog', ttl: 2500 });
            });

            // 3. Chú cún nhỏ phát ngôn câu thoại hài hước
            const petQuip = AURA_DOG_PET_QUIPS[(ctx.round || 0) % AURA_DOG_PET_QUIPS.length]!;
            speech.say('creature-dog', petQuip, { owner: 'aura-dog', ttl: 2500 });
          }
        },
      });

      timelineArrive.addTween({
        start: 'arrive',
        duration: dur1,
        ease: ChoreoEase.easeOutCubic,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;

          // Cảnh mờ tối dần
          vignetteG.alpha = Math.min(0.55, t * 0.55);

          // Cụ Chó lướt vào bồng bềnh, nghiêm ngặt trong stage.bounds
          const curX = startDogPos.x + (initialDogPos.x - startDogPos.x) * t;
          const curPos = stage.clamp({ x: curX, y: initialDogPos.y }, 40);
          dogActor.x = curPos.x;
          dogActor.y = curPos.y;

          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
        },
      });

      await choreo.step('arrive', {
        maxMs: Math.round(dur1 * 1000) + 1500,
        onTimeout: () => {
          timelineArrive.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineArrive;
        await timelineArrive.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 2: GÕ TRƯỢNG GỖ ĐÀO PHÁT SÓNG ÂM ĐỊNH THÂN & ĐÀI SEN NÂNG NGƯỜI (1200ms) — 4C-11
      // Bọc an toàn qua choreo.step('staff_wave', { maxMs, onTimeout })
      // ========================================================
      const victimCount = chosenSprites.length;
      const dur2 = (victimCount === 1 ? 1.2 : 1.0) * dramaFactor;
      const timelineWave = new ChoreoTimeline();
      timelineWave.addLabel('staff_wave', 0);

      timelineWave.addCue('staff_wave', {
        label: 'staff_wave_cue',
        sfx: 'dog_tap',
        visual: () => {
          ctx.reportProgress?.('action', 0.40);

          if (captionsEnabled(ctx.config)) {
            chosenSprites.slice(0, 3).forEach((sprite, idx) => {
              const line =
                getPanicLine('dog', ctx.config) ||
                AURA_DOG_VICTIM_QUIPS[(idx + ctx.round) % AURA_DOG_VICTIM_QUIPS.length]!;
              speech.say(sprite.id, line, { owner: 'aura-dog', ttl: 2600 });
            });
          }
        },
      });

      timelineWave.addTween({
        start: 'staff_wave',
        duration: dur2,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cụ Chó nhấc cây trượng gỗ đào lên rồi gõ nhẹ "CỐC!" xuống mặt đất
          if (t < 0.25) {
            dogActor.staffAngle = -0.38 * Math.sin((t / 0.25) * Math.PI);
          } else {
            dogActor.staffAngle = 0;
            // Bung ra 3 vòng sóng âm ánh hồng-vàng (Zen Ripple Rings) lan tỏa khắp mặt đường
            const waveProgress = Math.min(1, (t - 0.25) / 0.75);
            dogActor.triggerStaffTapWave(waveProgress);

            // Đài Sen Hoa Đào (Lotus Pedestal) xuất hiện nâng bổng người bay lơ lửng lên y ~ 320px
            const liftEased = ChoreoEase.easeOutCubic(waveProgress);
            chosenSprites.forEach((victimSprite, idx) => {
              const orig = originalPositions.get(victimSprite.id) || {
                x: victimSprite.root.position.x,
                y: victimSprite.root.position.y,
              };
              const targetY = Math.min(orig.y - 75 * lassoScale, 320);
              const curY = orig.y + (targetY - orig.y) * liftEased;

              victimSprite.root.position.set(orig.x, curY);
              victimSprite.x = orig.x;
              victimSprite.y = curY;
              victimSprite.setPose('dangle', { lock: true });
              victimSprite.revealAsCapturedWinner();
              victimSprite.syncTopmostCapturedNamePosition();

              const lotus = lotusPedestals[idx];
              if (lotus) {
                lotus.position.set(orig.x, curY + 28 * lassoScale);
                lotus.drawPedestal(totalTime, idx);
                lotus.alpha = Math.min(1, waveProgress * 2.2);
              }
            });
          }
        },
      });

      await choreo.step('staff_wave', {
        maxMs: Math.round(dur2 * 1000) + 1500,
        onTimeout: () => {
          timelineWave.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineWave;
        await timelineWave.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 3: THU NGƯỜI TỪ ĐỆM MÂY HỒNG VÀO GIỎ / HỒ LÔ SAU LƯNG CỤ CHÓ (4G-08)
      // 1. singleCollectFlightMs = 480ms (nhanh, gọn, dứt khoát).
      // 2. collectStaggerMs co giãn theo N, khóa trần tổng thời gian lệch pha <= 850ms!
      // ========================================================
      const { singleCollectFlightMs, collectStaggerMs, totalCollectPhaseMs } =
        computeAuraDogCollectTiming(victimCount, dramaFactor);
      const totalCollectSec = totalCollectPhaseMs / 1000;

      const timelineCollect = new ChoreoTimeline();
      timelineCollect.addLabel('collect_start', 0);

      timelineCollect.addCue('collect_start', {
        label: 'cue_collect_start',
        sfx: 'sack_pull',
        visual: () => {
          globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'collect_stream' } as any);
          dogActor.setGourdOpen(true);
          dogActor.setHookPose(1.0);
          ctx.reportProgress?.('action', 0.65);
        },
      });

      timelineCollect.addTween({
        start: 'collect_start',
        duration: totalCollectSec,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          const sackMouth = dogActor.getSackMouthPosition();
          const currentElapsedMs = t * totalCollectPhaseMs;

          for (let i = 0; i < victimCount; i++) {
            const victimSprite = chosenSprites[i]!;
            const orig = originalPositions.get(victimSprite.id) || {
              x: victimSprite.root.position.x,
              y: victimSprite.root.position.y,
            };
            const startY = Math.min(orig.y - 75 * lassoScale, 320);
            const slotStartMs = i * collectStaggerMs;
            const slotElapsedMs = currentElapsedMs - slotStartMs;
            const lotus = lotusPedestals[i];

            if (slotElapsedMs < 0) {
              // Chưa bay: vẫn ở trên đài sen hoa đào
              victimSprite.root.position.set(orig.x, startY);
              victimSprite.x = orig.x;
              victimSprite.y = startY;
              victimSprite.syncTopmostCapturedNamePosition();
            } else if (slotElapsedMs < singleCollectFlightMs) {
              // Đang bay lượn vào giỏ (480ms):
              const flightProg = slotElapsedMs / singleCollectFlightMs;
              const flightEased = ChoreoEase.easeInOutQuad(flightProg);

              const curX = orig.x + (sackMouth.x - orig.x) * flightEased;
              const arcY = -40 * Math.sin(flightProg * Math.PI) * lassoScale;
              const curY = startY + (sackMouth.y - startY) * flightEased + arcY;

              victimSprite.root.position.set(curX, curY);
              victimSprite.x = curX;
              victimSprite.y = curY;

              // Thu nhỏ dần khi chui vào giỏ
              const shrink = Math.max(0.01, 1 - flightProg * 0.95);
              victimSprite.root.scale.set(shrink, shrink);

              if (lotus) {
                lotus.alpha = Math.max(0, 1 - flightProg * 2.5);
              }
              if (flightProg < 0.7) {
                victimSprite.syncTopmostCapturedNamePosition();
              } else {
                victimSprite.hideCapturedWinnerName();
                if (victimSprite.bubble) victimSprite.bubble.setVisible(false);
              }
              dogActor.sackBulge = Math.sin(flightProg * Math.PI) * 1.0;
            } else {
              // Đã vào trong giỏ hoàn tất
              if (!dogActor.capturedPersonIds.includes(victimSprite.id)) {
                dogActor.absorbVictim(victimSprite);
              }
              victimSprite.hideCapturedWinnerName();
              if (victimSprite.bubble) victimSprite.bubble.setVisible(false);
              if (lotus) lotus.visible = false;
            }
          }
        },
      });

      await choreo.step('collect_phase', {
        maxMs: Math.round(totalCollectPhaseMs) + 1200,
        onTimeout: () => {
          timelineCollect.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineCollect;
        await timelineCollect.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      // Đảm bảo toàn bộ chosen được ghi nhận vào dogActor
      chosenSprites.forEach((s) => {
        if (!dogActor.capturedPersonIds.includes(s.id)) {
          dogActor.absorbVictim(s);
        }
        s.hideCapturedWinnerName();
        if (s.bubble) s.bubble.setVisible(false);
      });
      dogActor.setDrawstringCinch(1.0);
      dogActor.setHookPose(0.0);
      dogActor.staffAngle = 0;
      lassoG.clear();

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 4: CỤ GẬT ĐẦU VÀ BIẾN MẤT CÙNG HÀO QUANG (~1.0s)
      // Bọc an toàn qua choreo.step('departure', { maxMs, onTimeout })
      // ========================================================
      const dur4 = (victimCount === 1 ? 1.0 : 0.85) * dramaFactor;
      const timelineDepart = new ChoreoTimeline();
      timelineDepart.addLabel('departure', 0);

      timelineDepart.addCue('departure', {
        label: 'departure_cue',
        sfx: 'result_pop',
        visual: () => {
          ctx.reportProgress?.('outro', 0.95);
          dogActor.nodSage();

          // Camera reset đưa toàn cảnh trở về ban đầu
          if (ctx.config.cameraFocus !== false) {
            camera.reset(dur4 * 0.8);
          }

          // Đám đông reo hò tiễn đưa qua Speech API
          if (captionsEnabled(ctx.config)) {
            bystanders.slice(0, 3).forEach((s) => {
              speech.say(s.id, 'Cụ Chó vạn tuế!', { owner: 'aura-dog', ttl: 1800 });
            });

            // Chú cún nhỏ tiễn đưa
            speech.say('creature-dog', 'Gâu gâu! Cụ ơi nhớ về sớm nha!', { owner: 'aura-dog', ttl: 2000 });
          }
        },
      });

      timelineDepart.addTween({
        start: 'departure',
        duration: dur4,
        ease: ChoreoEase.easeInOutQuad,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // Cụ Chó và hào quang thu nhỏ lại rồi mờ dần
          if (t > 0.25) {
            const fadeT = (t - 0.25) / 0.75;
            dogActor.alpha = 1 - fadeT;
            dogActor.scale.set((targetDogHeight / dogActor.baseDogHeight) * (1 - fadeT * 0.35));
          }

          // Cảnh sáng dần trở lại
          vignetteG.alpha = 0.55 * (1 - t);
        },
      });

      await choreo.step('departure', {
        maxMs: Math.round(dur4 * 1000) + 1500,
        onTimeout: () => {
          timelineDepart.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineDepart;
        await timelineDepart.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      auraDogMode.lastCapturedIds = [...dogActor.capturedPersonIds];
      auraDogMode.lastCapturedPersons = [...dogActor.capturedPersons];
      globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'outro_done' } as any);
      await choreo.step('outro_done', { maxMs: 100 }, async () => {});
      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      activeTimeline?.stop();
      activeTimeline = null;

      // 1. Phục hồi sạch toàn bộ hiệu ứng nền
      backdrop.resetAllEffects();

      // 2. Thu hồi sạch sẽ toàn bộ câu thoại của Cụ Chó và chú cún nhỏ (triệt tiêu rò rỉ INVALID_BUBBLE)
      speech.clearByOwner('aura-dog');

      // 3. Phục hồi toàn bộ diễn viên trong Actor Registry
      actors.resetAll();

      // 4. Reset camera về vị trí toàn cảnh
      if (ctx.config.cameraFocus !== false) {
        camera.reset(0);
      }

      // 5. Phục hồi nguyên trạng thái và mở khóa pose của nhân vật
      chosenSprites.forEach((s) => {
        const origParent = originalParents.get(s.id);
        if (origParent && s.root.parent !== origParent) {
          origParent.addChild(s.root);
        }
        const orig = originalPositions.get(s.id);
        if (orig) {
          s.root.position.set(orig.x, orig.y);
          s.x = orig.x;
          s.y = orig.y;
        }
        s.root.visible = true;
        s.root.alpha = 1;
        s.root.scale.set(1);
        s.floatRotation = 0;
        unlockPose(s);
        s.resetPose();
        s.bubble?.restoreName();
        s.bubble?.setVisible(s.alive);
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
      });

      bystanders.forEach((s) => {
        s.bubble?.restoreName();
        s.bubble?.setVisible(s.alive);
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
      });

      // Dọn dẹp tài nguyên
      if (cleanupFn) {
        cleanupFn();
        cleanupFn = null;
      }
    }
  },
  expectedDurationMs,
};

/**
 * Ước tính thời lượng cần thiết của Cụ Chó theo số lượng N người (4D-1 & 4D-6)
 */
export function expectedDurationMs(n: number, config?: any): number {
  const dramaFactor = config?.dramaLevel === 'thap' ? 0.75 : config?.dramaLevel === 'cao' ? 1.25 : 1.0;
  const introSec = 1.2;
  const waveSec = 1.1;
  const perVictimSec = n === 1 ? 2.8 : Math.max(1.7, 2.8 - (n - 1) * 0.08);
  const outroSec = 1.0;
  return Math.round((introSec + waveSec + n * perVictimSec + outroSec) * 1000 * dramaFactor);
}
