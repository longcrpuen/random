import { Container, Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled, getPanicLine } from '../../core/quips';
import { worldScene, actors, speech, backdrop } from '../../world/scene';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
} from './aura-dog-actor';
export { OogwayPeachVortex } from './oogway-vortex';

/**
 * Đài Sen Hoa Đào Phát Sáng (Lotus Pedestal Effect) — 4C-11
 * Nâng bổng các nhân vật chosen lên không trung khi Cụ Chó gõ trượng
 */
export class LotusPedestalEffect extends Container {
  public petalGfx = new Graphics();
  public auraGfx = new Graphics();

  constructor() {
    super();
    this.label = 'LotusPedestalEffect';
    this.addChild(this.auraGfx);
    this.addChild(this.petalGfx);
    this.drawLotus();
  }

  private drawLotus(): void {
    this.auraGfx.clear();
    // Vầng hào quang dưới chân đài sen
    this.auraGfx
      .ellipse(0, 10, 42, 16)
      .fill({ color: 0xFFE082, alpha: 0.45 });
    this.auraGfx
      .ellipse(0, 12, 54, 20)
      .fill({ color: 0xFF8FAB, alpha: 0.32 });

    this.petalGfx.clear();
    const stroke = { color: 0x6B3A5B, width: 2.2, join: 'round' as const, cap: 'round' as const };

    // 8 cánh hoa sen hoa đào xòe nở xung quanh đế đài sen
    const petalCount = 8;
    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const rx = Math.cos(angle) * 28;
      const ry = Math.sin(angle) * 12 + 6;
      this.petalGfx
        .ellipse(rx, ry, 12, 7)
        .fill(0xFFB3C6)
        .stroke(stroke);
      this.petalGfx
        .ellipse(rx, ry, 7, 4)
        .fill(0xFFE5EC);
    }

    // Nhụy sen và đài sen ở giữa màu vàng bơ #FFE082 viền mận #6B3A5B
    this.petalGfx
      .ellipse(0, 6, 24, 10)
      .fill(0xFFE082)
      .stroke(stroke);
  }
}
import { ChoreoTimeline, ChoreoEase, choreo } from '../../core/choreo';
import { WORLD_COLORS } from '../../world/types';
import { StyleKit } from '../../world/style/stylekit';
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

    cleanupFn = () => {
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
          if (ctx.config.cameraFocus !== false && chosenSprites.length > 0) {
            camera.focus(chosenSprites, { zoom: 1.22, duration: dur2 * 0.8 });
          }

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
      // GIAI ĐOẠN 3: MỞ NÚT HỒ LÔ TIÊN & DẢI LỤA ÁNH SÁNG CUỐN XOẮN ỐC (1600ms) — 4C-11
      // Bọc an toàn qua choreo.step('gourd_suction', { maxMs, onTimeout })
      // ========================================================
      const dur3 = (victimCount === 1 ? 1.6 : Math.min(2.6, 1.3 + victimCount * 0.12)) * dramaFactor;
      const timelineGourd = new ChoreoTimeline();
      timelineGourd.addLabel('gourd_suction', 0);

      timelineGourd.addCue('gourd_suction', {
        label: 'gourd_suction_cue',
        sfx: 'sack_pull',
        visual: () => {
          // Nút Bầu Hồ Lô Tiên bật mở "BỐP!"
          dogActor.setGourdOpen(true);
          ctx.reportProgress?.('action', 0.65);
        },
      });

      const absorbedSet = new Set<string>();

      timelineGourd.addTween({
        start: 'gourd_suction',
        duration: dur3,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt * 0.016;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          lassoG.clear();
          const tip = dogActor.getStaffTipPosition();

          for (let idx = 0; idx < victimCount; idx++) {
            const victimSprite = chosenSprites[idx]!;
            const orig = originalPositions.get(victimSprite.id) || {
              x: victimSprite.root.position.x,
              y: victimSprite.root.position.y,
            };
            const lotus = lotusPedestals[idx];
            const startY = Math.min(orig.y - 75 * lassoScale, 320);

            // Tính tiến trình hút của từng nạn nhân với stagger mượt mà khi N > 1
            const stagger = victimCount > 1 ? (idx / victimCount) * 0.35 : 0;
            const progress = Math.max(0, Math.min(1, (t - stagger) / (1 - stagger * 0.75)));

            if (progress <= 0) {
              // Chưa tới lượt hút: Vẫn lơ lửng trên đài sen
              victimSprite.root.position.set(orig.x, startY);
              victimSprite.x = orig.x;
              victimSprite.y = startY;
              victimSprite.syncTopmostCapturedNamePosition();
              if (lotus) {
                lotus.position.set(orig.x, startY + 28 * lassoScale);
                lotus.alpha = 1;
              }
            } else if (progress < 1) {
              // Đang bị dải lụa hút: Bay theo đường xoắn ốc Bézier về phía Bầu Hồ Lô Tiên
              const moveEased = ChoreoEase.easeInOutQuad(progress);
              const baseX = orig.x + (tip.x - orig.x) * moveEased;
              const baseY = startY + (tip.y - startY) * moveEased;

              const spiralAngle = progress * Math.PI * 4 + idx * 1.5;
              const spiralRadius = (1 - progress) * 55 * lassoScale;
              const curX = baseX + Math.cos(spiralAngle) * spiralRadius;
              const curY = baseY + Math.sin(spiralAngle) * spiralRadius * 0.55;

              victimSprite.root.position.set(curX, curY);
              victimSprite.x = curX;
              victimSprite.y = curY;

              const shrink = Math.max(0.01, 1 - progress);
              victimSprite.root.scale.set(shrink, shrink);
              victimSprite.floatRotation = progress * Math.PI * 3;

              // Vẽ dải lụa ánh sáng hồng phấn #FF8FAB + vàng bơ #FFE082 cuốn lấy mục tiêu
              const midX = (tip.x + curX) / 2 + Math.sin(totalTime * 8 + idx) * 16 * lassoScale;
              const midY = (tip.y + curY) / 2 - 22 * (1 - progress) * lassoScale;

              lassoG
                .moveTo(tip.x, tip.y)
                .quadraticCurveTo(midX, midY, curX, curY)
                .stroke(StyleKit.getOuterStrokeOptions(targetDogHeight, { width: 3.6 * lassoScale }));
              lassoG
                .moveTo(tip.x, tip.y)
                .quadraticCurveTo(midX, midY, curX, curY)
                .stroke({ width: 2.6 * lassoScale, color: 0xFF8FAB, join: 'round', cap: 'round' });
              lassoG
                .moveTo(tip.x, tip.y)
                .quadraticCurveTo(midX, midY, curX, curY)
                .stroke({ width: 1.5 * lassoScale, color: WORLD_COLORS.butter, join: 'round', cap: 'round' });

              if (lotus) {
                lotus.alpha = Math.max(0, 1 - progress * 2.8);
                lotus.scale.set(shrink);
              }

              victimSprite.syncTopmostCapturedNamePosition();
              if (progress > 0.82) {
                victimSprite.hideCapturedWinnerName();
              }
            } else {
              // Đã chui tọt vào Bầu Hồ Lô Tiên
              if (!absorbedSet.has(victimSprite.id)) {
                absorbedSet.add(victimSprite.id);
                dogActor.absorbVictim(victimSprite);
                if (lotus) lotus.visible = false;
              }
            }
          }

          // Cuối pha 3: Bầu Hồ Lô nảy tưng tưng và đậy nắp lại
          if (t >= 0.92) {
            dogActor.sackBulge = 1.0;
            dogActor.setGourdOpen(false);
            dogActor.setDrawstringCinch(1.0);
          }
        },
      });

      await choreo.step('gourd_suction', {
        maxMs: Math.round(dur3 * 1000) + 1500,
        onTimeout: () => {
          timelineGourd.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineGourd;
        await timelineGourd.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      // Đảm bảo toàn bộ chosen được ghi nhận vào dogActor
      chosenSprites.forEach((s) => {
        if (!dogActor.capturedPersonIds.includes(s.id)) {
          dogActor.absorbVictim(s);
        }
      });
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
};
