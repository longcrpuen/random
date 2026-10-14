import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { worldScene } from '../../world/scene';
import { UFOActor } from './ufo-actor';
import { TractorBeam } from './beam';
import { UFOGagManager } from './gags';
import { soundEffects } from '../../audio/sound-effects';
import type { Container } from 'pixi.js';

// Danh sách câu thoại hoảng hốt tiếng Việt tự nhiên, dí dỏm cho giai đoạn Báo hiệu & Hoảng loạn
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

interface PropOriginalState {
  container: Container;
  baseY: number;
  baseRot: number;
  weight: number; // 0.3 = nhẹ (bay cao), 1.0 = nặng (nhấc nhẹ)
}

/**
 * Hàm điều khiển diễn hoạt theo thời gian thực (60 FPS)
 */
function animateTimeline(
  durationMs: number,
  onFrame: (t: number, dt: number) => void
): Promise<void> {
  return new Promise((resolve) => {
    let lastTime = performance.now();
    const startTime = lastTime;

    function frame(now: number) {
      const elapsed = now - startTime;
      const dt = Math.min(3, Math.max(0.1, (now - lastTime) / 16.666));
      lastTime = now;
      const t = Math.min(1, elapsed / durationMs);

      onFrame(t, dt);

      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(frame);
  });
}

/**
 * Chế độ bốc thăm Đĩa Bay UFO — Flagship Pick Mode
 */
export const ufoMode: PickMode = {
  id: 'ufo',
  name: 'Đĩa Bay UFO',
  description: 'UFO xuất hiện phủ bóng, chiếu chùm sáng phản trọng lực hút người lên trời với các trò đùa trang phục hài hước',
  weight: 5,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    const app = worldScene.getApp();

    // Nếu môi trường test hoặc không có Pixi Canvas, mô phỏng diễn hoạt nhanh
    if (!app || !worldScene.crowdManager || !worldScene.ufoLayer) {
      ctx.reportProgress?.('bao_hieu', 0.25);
      await new Promise((r) => setTimeout(r, 50));
      ctx.reportProgress?.('dang_hut', 0.6);
      await new Promise((r) => setTimeout(r, 50));
      ctx.reportProgress?.('hoan_tat', 1.0);
      return;
    }

    const screenWidth = app.screen.width;
    const screenHeight = app.screen.height;
    const groundY = Math.max(320, screenHeight * 0.60);
    const ufoTargetX = screenWidth * 0.5;
    const ufoTargetY = groundY - 250;

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // 1. Khởi tạo diễn viên & hiệu ứng
    const ufo = new UFOActor();
    const beam = new TractorBeam();
    const gagManager = new UFOGagManager(worldScene.ufoLayer);

    ufo.x = ufoTargetX;
    ufo.y = -140; // Xuất phát từ ngoài mép trên màn hình
    ufo.setShadowVisible(false);

    worldScene.ufoLayer.addChild(beam.root);
    worldScene.ufoLayer.addChild(ufo.root);

    // Thu thập danh sách nhân vật
    const allSprites = [...worldScene.crowdManager.sprites];
    const chosenIds = new Set(chosen.map((p) => p.id));
    const chosenSprites = allSprites.filter((s) => !s.isFiller && chosenIds.has(s.id));
    const remainingSprites = allSprites.filter((s) => s.isFiller || !chosenIds.has(s.id));

    // Thu thập đồ vật đường phố để tác động trọng lực
    const propsStates: PropOriginalState[] = [];
    worldScene.propsLayer.children.forEach((child, index) => {
      // Xác định trọng lượng vật lý ước lượng cho đồ vật
      let weight = 0.7;
      if (index === 7) weight = 0.35; // Chú chó nhỏ (nhẹ, bay cao)
      else if (index === 4) weight = 0.45; // Xe đạp
      else if (index === 5) weight = 0.55; // Thùng rác
      else if (index === 0 || index === 1) weight = 0.9; // Cây to

      propsStates.push({
        container: child as Container,
        baseY: child.y,
        baseRot: child.rotation,
        weight,
      });
    });

    let runningTime = 0;

    try {
      // =========================================================================
      // GIAI ĐOẠN A: BÁO HIỆU (~2.0s)
      // UFO che dần, đèn chớp, người ngẩng đầu, NameBubble đổi thành câu hoảng hốt
      // B1: Chuyển động vào có độ nảy/lắc có trọng lượng
      // =========================================================================
      ctx.reportProgress?.('bao_hieu', 0.2);
      soundEffects.playUfoHum();
      ufo.setShadowVisible(true);

      // Cấu hình vùng phủ mục tiêu cho chùm tia
      if (chosenSprites.length > 0) {
        const minX = Math.min(...chosenSprites.map((s) => s.x));
        const maxX = Math.max(...chosenSprites.map((s) => s.x));
        beam.setTargetZone(minX, maxX);
      }

      // Nhịp đầu: Tất cả nhân vật dừng bước ngẩng đầu nhìn lên trời (DESIGN.md Giai đoạn A)
      allSprites.forEach((sprite, idx) => {
        sprite.setLookUp(true);
        if (sprite.bubble && sprite.alive) {
          sprite.bubble.setPanicText(idx % 2 === 0 ? '???' : 'Ủa cái gì dợ?!', true);
        }
      });

      let panicTriggered = false;

      const phaseADuration = 1950 * dramaFactor;
      await animateTimeline(phaseADuration, (t, dt) => {
        runningTime += 0.05 * dt;

        // Khi bóng đĩa bay to dần và UFO hạ thấp (t >= 0.35): Đám đông chuyển sang chạy hoảng loạn
        if (t >= 0.35 && !panicTriggered) {
          panicTriggered = true;
          allSprites.forEach((sprite, idx) => {
            sprite.setLookUp(false);
            const dir = (idx % 2 === 0 ? 1 : -1) * (idx % 3 === 0 ? -1 : 1);
            sprite.setPanic(true, dir);
            if (sprite.bubble && sprite.alive) {
              const quip = PANIC_QUIPS[(idx + ctx.round) % PANIC_QUIPS.length]!;
              sprite.bubble.setPanicText(quip, true);
            }
          });
        }

        // B1: UFO bay từ trên cao xuống với gia tốc trọng trường và độ nảy lắc có trọng lượng
        // Hạ xuống nhanh, nhún sâu qua đích (overshoot dip), đàn hồi nảy lên rồi ổn định
        const dropEase = 1 - Math.pow(1 - t, 2.8);
        const dipBounce = t > 0.45 ? Math.sin((t - 0.45) / 0.55 * Math.PI * 2) * Math.exp(-(t - 0.45) * 4) * 32 : 0;
        ufo.y = -180 + (ufoTargetY - (-180)) * dropEase + dipBounce;
        ufo.x = ufoTargetX + Math.sin(t * Math.PI * 2.5) * 12;

        // Lắc nghiêng vật lý (Tilt wobble) dập tắt dần
        const tiltWobble = Math.sin(t * Math.PI * 4) * Math.max(0, 1 - t * 1.1) * 0.08;
        ufo.bodyContainer.rotation = tiltWobble;

        ufo.update(dt, groundY, screenWidth);

        // Cập nhật gag manager nếu có đồ bay
        gagManager.update(dt, runningTime, allSprites);
      });

      // =========================================================================
      // GIAI ĐOẠN B: HÚT THẬT (~2.4s)
      // Chùm sáng bật, bụi/lá/tim xoáy lên, camera rung, TẤT CẢ bay bồng bềnh
      // B2: Chùm tia hình nón loe rộng, bao trọn người trúng, hạt xoáy, camera rung
      // C1: Người trúng vùng vẫy/đạp chân trong lúc bay lên
      // =========================================================================
      ctx.reportProgress?.('dang_hut', 0.5);
      soundEffects.playLaserBeam();

      // Kích hoạt rung lắc camera nếu không bật giảm hiệu ứng
      if (!ctx.config.reducedEffects) {
        worldScene.shake(1500 * dramaFactor, 3.8);
      }

      // Kích hoạt trò đùa trang phục theo giới tính
      gagManager.triggerGagsForSprites(allSprites, ctx.config.clothingGagAllowed);

      // Cho tất cả người chuyển sang vùng vẫy đạp chân trong không trung khi bị hút
      allSprites.forEach((sprite) => {
        if (sprite.alive) {
          sprite.setStrugglingFloating(true);
        }
      });

      const phaseBDuration = 2300 * dramaFactor;
      await animateTimeline(phaseBDuration, (t, dt) => {
        runningTime += 0.05 * dt;

        // Chùm sáng xuất hiện và dao động năng lượng, mở rộng bao quát toàn cảnh
        const beamAlpha = Math.min(1, t * 3.5);
        beam.setAlpha(beamAlpha);
        beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);

        ufo.update(dt, groundY, screenWidth);

        // TẤT CẢ người bay bồng bềnh lên cao với độ lệch pha & trọng lượng khác nhau
        allSprites.forEach((sprite, idx) => {
          if (!sprite.alive) return;
          const phaseOffset = idx * 0.7;
          const floatSpeed = 2.8;

          // Độ cao bay bổng: tăng dần theo tiến trình t
          const maxLift = sprite.built.isCustomAvatar ? 55 : 42;
          const currentLift = Math.sin(t * Math.PI * 0.9) * maxLift;
          const swayY = Math.sin(runningTime * floatSpeed + phaseOffset) * 8;
          const swayRot = Math.sin(runningTime * 2.2 + phaseOffset) * 0.12;

          sprite.setFloating(
            -(currentLift + swayY),
            swayRot,
            1 + Math.sin(runningTime * 3 + phaseOffset) * 0.04,
            1 - Math.sin(runningTime * 3 + phaseOffset) * 0.04
          );
        });

        // Đồ vật đường phố (cây, xe đạp, thùng rác, chó) bồng bềnh bay lên
        propsStates.forEach((prop, idx) => {
          const phaseOffset = idx * 1.1;
          const liftAmount = (1 - prop.weight) * 55 * Math.sin(t * Math.PI * 0.85);
          const sway = Math.sin(runningTime * 3 + phaseOffset) * 6;
          prop.container.y = prop.baseY - (liftAmount + sway);
          prop.container.rotation = prop.baseRot + Math.sin(runningTime * 2.5 + phaseOffset) * 0.14 * (1 - prop.weight);
        });

        // Cập nhật gags (quần bay, váy gió lốc xoay)
        gagManager.update(dt, runningTime, allSprites);
      });

      // =========================================================================
      // GIAI ĐOẠN C: CHỐT & NUỐT VÀO ĐĨA BAY (~2.4s)
      // B3: Người trúng bay lên theo tia, đến đáy đĩa thì cửa hút mở ra,
      // nhân vật thu nhỏ dần và bị "nuốt" vào trong, đĩa nhún nhẹ (squash & stretch)
      // chớp sáng; N>1: lần lượt vào theo nhịp, mỗi lần đĩa nhún!
      // C1: Người không trúng rơi xuống tiếp tục chạy rồi dần bình tĩnh đi bộ lại
      // =========================================================================
      ctx.reportProgress?.('chot_danh_sach', 0.8);

      const victimCount = chosenSprites.length;
      const phaseCDuration = (2200 + Math.max(0, victimCount - 1) * 380) * dramaFactor;
      const staggerFraction = victimCount > 1 ? 0.65 / victimCount : 0;
      const swallowedVictims = new Set<string>();
      let bounceSoundPlayed = false;

      // Mở cửa hút đáy đĩa bay
      ufo.setHatchOpen(1.0);

      await animateTimeline(phaseCDuration, (t, dt) => {
        runningTime += 0.05 * dt;

        beam.update(dt, ufo.bodyContainer.x, ufo.bodyContainer.y, groundY, screenWidth);
        ufo.update(dt, groundY, screenWidth);

        // 1. HÚT NGƯỜI TRÚNG LÊN VÀ NUỐT VÀO BỤNG ĐĨA BAY (SO LE NHỊP N > 1)
        chosenSprites.forEach((sprite, index) => {
          const startFraction = index * staggerFraction;
          // Khoảng thời gian từ lúc bắt đầu vút lên tới khi lọt vào họng hút
          const liftWindow = Math.max(0.35, 1 - startFraction);

          if (t >= startFraction) {
            const rawProg = (t - startFraction) / liftWindow;
            const victimProgress = Math.min(1, Math.max(0, rawProg));

            // Gia tốc vút lên bụng đĩa bay (ease-in cubic)
            const easeIn = Math.pow(victimProgress, 2.6);
            const targetLiftY = groundY - (ufoTargetY + 46);
            const currentOffsetY = -40 - easeIn * targetLiftY;

            // Kéo nhân vật hút về tâm trục x của đĩa bay
            const pullTowardsUfoX = (ufo.x - sprite.x) * easeIn;
            sprite.root.x += pullTowardsUfoX * 0.15;

            // Kéo dãn theo chiều dọc và thu nhỏ dần khi chui vào phễu
            if (victimProgress < 0.7) {
              const stretchY = 1 + easeIn * 0.35;
              const shrinkX = Math.max(0.5, 1 - easeIn * 0.3);
              sprite.setFloating(currentOffsetY, easeIn * 0.35, shrinkX, stretchY);
            } else {
              // Giai đoạn chui vào họng: Nhân vật thu nhỏ vút vào trong cửa
              const enterHatchT = (victimProgress - 0.7) / 0.3;
              const funnelScale = Math.max(0.12, 1 - enterHatchT * 0.88);
              sprite.setFloating(currentOffsetY, easeIn * 0.5, funnelScale, funnelScale * 1.4);
            }

            // KHI CHẠM ĐÁY ĐĨA VÀ CHUI QUA CỬA HÚT:
            if (victimProgress >= 0.96 && !swallowedVictims.has(sprite.id)) {
              swallowedVictims.add(sprite.id);

              // Ẩn nhân vật khỏi mặt đường
              sprite.root.visible = false;
              if (sprite.bubble) {
                sprite.bubble.setVisible(false);
              }

              // ĐĨA BAY NHÚN MẠNH (Squash & Stretch) VÀ CHỚP ĐÈN
              ufo.triggerSwallow();
              soundEffects.playPopVacuum();

              // Cho nhân vật xuất hiện ngay trong buồng lái vòm kính cạnh alien
              const personData = chosen.find((p) => p.id === sprite.id);
              if (personData) {
                ufo.addSwallowedVictim(personData);
              }

              // Rung nhẹ camera tạo cảm giác đĩa nuốt có trọng lượng
              if (!ctx.config.reducedEffects) {
                worldScene.shake(220, 2.5);
              }
            }
          }
        });

        // 2. NGƯỜI CÒN LẠI RƠI XUỐNG VÀ NẢY ĐÀN HỒI (SQUASH & BOUNCE)
        // C1: Rơi xuống, nảy rồi tiếp tục chạy thục mạng một đoạn trước khi bình tĩnh lại
        const fallT = Math.min(1, t * 1.5);
        remainingSprites.forEach((sprite) => {
          if (!sprite.alive) return;
          sprite.applyLandingBounce(fallT);

          // Khi đã tiếp đất (fallT >= 0.7), kích hoạt chạy hoảng loạn một đoạn
          if (fallT >= 0.7 && !sprite.isPanicking && sprite.calmingRunTimer <= 0) {
            if (!bounceSoundPlayed) {
              bounceSoundPlayed = true;
              soundEffects.playSquashBounce();
            }
            sprite.setStrugglingFloating(false);
            sprite.startCalmingRun(2200);
            if (sprite.bubble) {
              sprite.bubble.setPanicText('Hú hồn!', true);
            }
          }
        });

        // 3. ĐỒ VẬT RƠI TIẾP ĐẤT VÀ NẢY ĐÀN HỒI
        propsStates.forEach((prop) => {
          if (fallT < 0.35) {
            // Rơi tự do về mặt đất
            const prog = fallT / 0.35;
            prop.container.y = prop.baseY - (1 - prog) * 20;
            prop.container.rotation = prop.baseRot + (1 - prog) * 0.1;
          } else if (fallT < 0.7) {
            // Nảy lên nhẹ một nhịp hoạt hình
            const bounce = Math.sin(((fallT - 0.35) / 0.35) * Math.PI) * 7 * (1 - prop.weight);
            prop.container.y = prop.baseY - bounce;
            prop.container.rotation = prop.baseRot;
          } else {
            // Ổn định tại vị trí ban đầu
            prop.container.y = prop.baseY;
            prop.container.rotation = prop.baseRot;
          }
        });

        gagManager.update(dt, runningTime, allSprites);
      });

      // Đóng cửa hút sau khi đã nuốt xong toàn bộ
      ufo.setHatchOpen(0);

      // =========================================================================
      // GIAI ĐOẠN D & E: REVEAL & THU DỌN (~1.2s)
      // Người trúng hiện trong vòm kính UFO, chùm sáng tắt, UFO phóng vút đi
      // =========================================================================
      ctx.reportProgress?.('reveal', 0.95);

      // Đảm bảo hiển thị đầy đủ danh sách nạn nhân trong buồng lái
      ufo.showCapturedVictims(chosen);

      // Khôi phục trạng thái cho những người không trúng trên phố
      remainingSprites.forEach((sprite) => {
        sprite.resetPose();
        if (sprite.bubble) {
          sprite.bubble.restoreName();
          sprite.bubble.setVisible(sprite.alive);
        }
      });

      // Tắt chùm sáng và cho UFO phóng vút lên trời
      beam.setAlpha(0);

      const phaseEDuration = 1100 * dramaFactor;
      let flyAwayPlayed = false;
      await animateTimeline(phaseEDuration, (t, dt) => {
        // UFO nhún lấy đà rồi phóng thẳng lên không trung
        if (t < 0.25) {
          // Nhún xuống nhẹ lấy đà
          ufo.y = ufoTargetY + Math.sin((t / 0.25) * Math.PI) * 14;
        } else {
          if (!flyAwayPlayed) {
            flyAwayPlayed = true;
            soundEffects.playUfoFlyAway();
          }
          // Phóng vút lên trời với gia tốc cực lớn
          const blastT = (t - 0.25) / 0.75;
          const blastEase = Math.pow(blastT, 3);
          ufo.y = ufoTargetY - blastEase * 650;
          ufo.bodyContainer.scale.y = 1 + blastEase * 0.55;
          ufo.bodyContainer.scale.x = Math.max(0.45, 1 - blastEase * 0.35);
        }
        ufo.update(dt, groundY, screenWidth);
      });

      // Hoàn tất!
      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // Dọn dẹp an toàn các đối tượng diễn xuất khỏi stage
      worldScene.ufoLayer.removeChildren();
      beam.destroy();
      ufo.destroy();
      gagManager.destroy();

      // Đảm bảo toàn bộ đồ vật trở về vị trí ban đầu
      propsStates.forEach((prop) => {
        prop.container.y = prop.baseY;
        prop.container.rotation = prop.baseRot;
      });

      // Khôi phục alpha, pose và visibility của người trúng (để chuẩn bị cho màn hình kết quả / bay màu)
      chosenSprites.forEach((sprite) => {
        sprite.root.visible = true;
        sprite.root.alpha = 1;
        sprite.root.scale.set(1, 1);
        sprite.resetPose();
      });
    }
  },
};

