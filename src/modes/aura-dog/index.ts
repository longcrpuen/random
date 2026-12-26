import { Container, Graphics } from 'pixi.js';
import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';
import { assertTargetIsChosen } from '../../core/engine';
import { captionsEnabled } from '../../core/quips';
import { worldScene, actors, speech, backdrop } from '../../world/scene';
import { soundEffects } from '../../audio/sound-effects';
import { audio } from '../../audio/api';
import {
  AuraDogActor,
  DEFAULT_HEADWEAR_TYPE,
  drawCutePinkAngelCloudMount,
} from './aura-dog-actor';
export { OogwayPeachVortex } from './oogway-vortex';
export { drawCutePinkAngelCloudMount };
import { VictimToktAndSakuraOverlay } from '../../world/victim-tokt-overlay';
export { VictimToktAndSakuraOverlay } from '../../world/victim-tokt-overlay';
import { getDynamicStageCenterX } from '../claw/index';
import { store } from '../../core/store';
import {
  SeasonThemeManager,
  getSeasonTheme,
  drawSeasonParticleShape,
  type SeasonThemeId,
} from '../../world/style/season-themes';
import { CANVAS_LAYERS } from '../../core/layer-registry';

/**
 * 4I-06 / 4K-10: Vẽ Hào Quang Linh Khí Oogway & Lốc Xoáy quanh từng người được chọn
 * - Xóa sạch 100% layer/tint vàng (0xFFE082) đè lên người để nhân vật sáng hồng tự nhiên
 * - Tông Hồng Anh Đào & Xanh Ngọc Bạc Hà (0xFFB3C6 + 0x98E4D6) thanh khiết
 * - Chế độ thường: 14 cánh hoa đào hồng xoáy quanh từng người
 * - Chế độ TOKT: 14 ký hiệu Toán học Vector (π, ∑, ∞, ∆, ∫) bay xoáy xung quanh
 */
export function drawVictimOogwayAuraAndMiniPetals(
  gfx: Graphics,
  cx: number,
  footY: number,
  elapsed: number,
  idx: number,
  auraProgress: number, // 0 -> 1 khi kích hoạt Aura
  toktMode: boolean = false,
  frontGfx?: Graphics,
  themeId?: SeasonThemeId
): void {
  if (auraProgress <= 0.01) return;
  const bodyCenterY = footY - 26;
  const pulse = 1 + Math.sin(elapsed * 4.5 + idx) * 0.06;
  const currentThemeId = themeId || SeasonThemeManager.getSeason() || (store.getState()?.config?.seasonTheme as SeasonThemeId);
  const seasonTheme = getSeasonTheme(currentThemeId);
  const auraAccentColor = seasonTheme.particlePalette[2] || 0xFFB3C6;

  // 1. Vầng hào quang linh khí thanh khiết Oogway (đồng bộ theo mùa & 0x98E4D6 - 0 ám vàng):
  gfx.ellipse(cx, bodyCenterY, 32 * pulse * auraProgress, 46 * pulse * auraProgress)
    .fill({ color: auraAccentColor, alpha: 0.16 * auraProgress });
  gfx.ellipse(cx, bodyCenterY, 24 * pulse * auraProgress, 36 * pulse * auraProgress)
    .fill({ color: 0x98E4D6, alpha: 0.18 * auraProgress })
    .stroke({ color: auraAccentColor, width: 1.8, alpha: 0.50 * auraProgress });

  // 2. Vòng sóng linh khí nhỏ dưới bệ hoa:
  const ringR = (28 + ((elapsed * 24 + idx * 9) % 18)) * auraProgress;
  gfx.ellipse(cx, footY + 4, ringR, ringR * 0.32)
    .stroke({ color: 0x98E4D6, width: 1.6, alpha: 0.45 * auraProgress });

  // 3. Xoáy quanh nhân vật (vẽ vào frontGfx nếu có, hoặc gfx):
  const targetGfx = frontGfx || gfx;

  if (toktMode) {
    // 4K-10 & 4L-06: Chế độ TOKT (config.toktMode === true): 14 Ký hiệu Toán học Vector (π, ∑, ∞, ∆, ∫) bay xoáy xung quanh
    // Bán kính rải rác mở rộng (36..64px) và chừa trống vùng bảng tên (|dx| < 52 && dy < -34)
    const colors = [0x98E4D6, 0xFFB3C6, 0x64DFDF, 0xF72585, 0x48CAE4];
    for (let p = 0; p < 14; p++) {
      const cycle = (elapsed * 0.65 + p / 14 + idx * 0.13) % 1;
      const angle = elapsed * 3.4 + p * ((Math.PI * 2) / 14) + cycle * 2.2;
      const baseR = 36 + (p % 4) * 8 + Math.sin(elapsed * 2.5 + p) * 6;
      const spiralRadius = Math.max(36, Math.min(64, baseR)) * auraProgress;
      const px = cx + Math.cos(angle) * spiralRadius;
      const py = footY - 8 - cycle * 72 + Math.sin(angle * 2) * 4;

      // Chừa trống vùng bảng tên trên đỉnh đầu:
      const dx = px - cx;
      const dy = py - footY;
      if (Math.abs(dx) < 52 && dy < -34) continue;

      const fadeEdge = Math.sin(cycle * Math.PI);
      const alpha = (0.28 + 0.32 * fadeEdge) * auraProgress;
      const color = colors[p % colors.length]!;

      const mathSymIdx = (p + idx) % 5;
      const s = 1.15 * auraProgress;
      const strokeOpts = { color: 0x6B3A5B, width: 1.4 * auraProgress, cap: 'round' as const, join: 'round' as const, alpha: 0.95 * alpha };

      if (mathSymIdx === 0) {
        // π (Pi)
        targetGfx.moveTo(px - 3.2 * s, py - 2 * s).lineTo(px + 3.2 * s, py - 2 * s).stroke(strokeOpts);
        targetGfx.moveTo(px - 1.8 * s, py - 2 * s).lineTo(px - 1.8 * s, py + 3.5 * s).stroke(strokeOpts);
        targetGfx.moveTo(px + 1.8 * s, py - 2 * s).lineTo(px + 1.8 * s, py + 3.5 * s).stroke(strokeOpts);
      } else if (mathSymIdx === 1) {
        // ∑ (Sigma)
        targetGfx.moveTo(px + 3 * s, py - 3.5 * s)
          .lineTo(px - 2.5 * s, py - 3.5 * s)
          .lineTo(px + 0.5 * s, py)
          .lineTo(px - 2.5 * s, py + 3.5 * s)
          .lineTo(px + 3 * s, py + 3.5 * s)
          .stroke(strokeOpts);
      } else if (mathSymIdx === 2) {
        // ∞ (Infinity)
        targetGfx.ellipse(px - 2.4 * s, py, 2.4 * s, 1.8 * s).stroke(strokeOpts);
        targetGfx.ellipse(px + 2.4 * s, py, 2.4 * s, 1.8 * s).stroke(strokeOpts);
      } else if (mathSymIdx === 3) {
        // Δ (Delta)
        targetGfx.poly([px, py - 3.6 * s, px + 3.2 * s, py + 3.2 * s, px - 3.2 * s, py + 3.2 * s])
          .fill({ color, alpha: 0.75 * alpha })
          .stroke(strokeOpts);
      } else {
        // ∫ (Integral)
        targetGfx.moveTo(px + 2 * s, py - 4 * s)
          .quadraticCurveTo(px, py - 4 * s, px, py)
          .quadraticCurveTo(px, py + 4 * s, px - 2 * s, py + 4 * s)
          .stroke(strokeOpts);
      }
    }
  } else {
    // 4M-06: Chế độ Cụ Chó Default (!toktMode):
    // 1. Hai Dải Lụa Linh Khí Oogway uốn xoắn quanh thân người (đồng bộ theo mùa):
    const currentThemeId = SeasonThemeManager.getSeason() || (store.getState()?.config?.seasonTheme as SeasonThemeId);
    const seasonTheme = getSeasonTheme(currentThemeId);
    const seasonRibbonColor = seasonTheme.particlePalette[3] || 0xFF8FAB;

    for (const side of [-1, 1]) {
      const wave = Math.sin(elapsed * 5 + idx + side) * 14;
      targetGfx.moveTo(cx + side * 28, footY + 4)
        .bezierCurveTo(
          cx + side * (42 + wave),
          footY - 18,
          cx - side * (36 - wave),
          footY - 42,
          cx + side * 22,
          footY - 62
        )
        .stroke({
          color: side === -1 ? seasonRibbonColor : 0xFFE082,
          width: 3.4,
          alpha: 0.78 * auraProgress,
          cap: 'round',
        });
    }

    // 2. 18 Cánh Hoa / Hạt Hiệu Ứng 4 Mùa (6.5px..9.5px, alpha = 0.85..0.95, có viền 0x6B3A5B) xoáy quanh người:
    const sakuraColors = seasonTheme.particlePalette;
    for (let p = 0; p < 18; p++) {
      const cycle = (elapsed * 0.58 + p / 18 + idx * 0.11) % 1;
      const angle = elapsed * 3.8 + p * ((Math.PI * 2) / 18) + cycle * 2.6;
      const radius = (38 - cycle * 10 + Math.sin(elapsed * 4 + p) * 6) * Math.min(1, auraProgress * 1.1);

      const px = cx + Math.cos(angle) * radius;
      const py = footY + 6 - cycle * 70 + Math.sin(angle * 2) * 4;
      // Né vùng bảng tên ngay trên đỉnh đầu:
      if (py < footY - 46 && Math.abs(px - cx) < 52) continue;

      const pSize = 4.6 + (p % 3) * 1.1; // Cánh hoa to rõ
      const col = sakuraColors[p % sakuraColors.length]!;

      drawSeasonParticleShape(targetGfx, seasonTheme.particleShape, px, py, pSize, angle * 0.8, col, 0.90 * auraProgress);
    }
  }
}

/**
 * 4V-07 & 4W-04: Vẽ Cơn Bão Hoa Anh Đào & Dải Lụa Gió Tiên Cảnh (Dùng cho cả Intro & Outro Kung Fu Panda):
 * - 4W-04 Nâng cấp gấp đôi mật độ: 96 Cánh Hoa Anh Đào + 24 Đóa Hoa 5 Cánh nguyên bông xoay tròn
 *   + 6 Dải lụa gió tiên cảnh + 5 Cánh Hoa Cận Cảnh Khổng Lồ (Hero Foreground Petals, 6 nếu isOutro)
 *   lướt sát ống kính camera!
 */
export function drawCinematicSakuraWindWipe(
  gfx: Graphics,
  progress: number, // 0 -> 1
  elapsedSec: number,
  stageBoundsOrIsOutro: { xMin: number; xMax: number; yMin: number; yMax: number } | boolean = false,
  isOutroParam = false,
  themeId?: SeasonThemeId
): void {
  gfx.clear();
  if (progress <= 0.01 || progress >= 0.99) return;

  const isOutro = typeof stageBoundsOrIsOutro === 'boolean' ? stageBoundsOrIsOutro : isOutroParam;
  const stageBounds =
    typeof stageBoundsOrIsOutro === 'object' && stageBoundsOrIsOutro !== null
      ? stageBoundsOrIsOutro
      : { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 };

  const w = Math.max(800, stageBounds.xMax - stageBounds.xMin);
  const h = Math.max(600, stageBounds.yMax - stageBounds.yMin);
  const fade = Math.min(1, Math.sin(progress * Math.PI) * 1.35);
  const currentTheme = getSeasonTheme(themeId || SeasonThemeManager.getSeason() || store.getState()?.config?.seasonTheme);
  const sakuraPalette = currentTheme.particlePalette;

  // A. 6 Dải lụa gió tiên cảnh (Celestial Wind Ribbons) uốn lượn ngang màn hình:
  for (let s = 0; s < 6; s++) {
    const streamY = 110 + s * (h / 6.5) + Math.sin(elapsedSec * 3.2 + s) * 38;
    const headX = stageBounds.xMax + 260 - progress * (w + 950) + s * 95;
    const tailX = headX + 520;
    gfx.moveTo(tailX, streamY - 28)
      .bezierCurveTo(
        headX + 350, streamY + 52,
        headX + 170, streamY - 52,
        headX, streamY + 18
      )
      .stroke({
        color: s % 2 === 0 ? sakuraPalette[2]! : sakuraPalette[0]!,
        width: 3.6,
        alpha: 0.58 * fade,
        cap: 'round',
      });
  }

  // B. 96 Cánh Hoa / Chiếc Lá / Bông Tuyết theo Mùa bay dày đặc theo luồng gió lốc qua toàn màn hình:
  const totalPetals = 96;
  for (let i = 0; i < totalPetals; i++) {
    const speedFactor = 0.68 + (i % 7) * 0.11;
    const startX = stageBounds.xMax + 80 + ((i * 79) % Math.round(w * 0.65));
    const px = startX - progress * (w + 1050) * speedFactor;
    const baseY = 35 + ((i * 113) % (h - 70));
    const py = baseY + Math.sin(progress * Math.PI * 3.5 + i * 0.7) * 62;

    if (px < stageBounds.xMin - 80 || px > stageBounds.xMax + 80) continue;

    const rot = elapsedSec * 5.5 + i * 0.9;
    const sz = 7.0 + (i % 5) * 2.4;
    const col = sakuraPalette[i % sakuraPalette.length]!;

    if (i % 4 === 0 && currentTheme.particleShape === 'sakura') {
      // Cứ mỗi 4 hạt thì vẽ 1 Đóa Hoa Anh Đào 5 Cánh nguyên bông xoay tròn tuyệt đẹp (24 bông hoa!):
      for (let p = 0; p < 5; p++) {
        const pa = rot + (p * Math.PI * 2) / 5;
        gfx.circle(px + Math.cos(pa) * (sz * 0.62), py + Math.sin(pa) * (sz * 0.62), sz * 0.48)
          .fill({ color: col, alpha: 0.92 * fade })
          .stroke({ color: 0x6B3A5B, width: 1.3, alpha: 0.82 * fade });
      }
      gfx.circle(px, py, sz * 0.28).fill({ color: 0xFFE082, alpha: 0.95 * fade });
    } else {
      drawSeasonParticleShape(gfx, currentTheme.particleShape, px, py, sz, rot, col, 0.90 * fade);
    }
  }

  // C. 5 Cánh Hoa / Hạt Cận Cảnh Khổng Lồ (Hero Foreground Petals) lướt sát ống kính camera:
  const heroCount = isOutro ? 6 : 5;
  for (let hIdx = 0; hIdx < heroCount; hIdx++) {
    const hProgress = Math.max(0, Math.min(1, (progress - hIdx * 0.11) / 0.72));
    if (hProgress <= 0 || hProgress >= 1) continue;
    const hx = stageBounds.xMax + 140 - hProgress * (w + 320);
    const hy = 160 + hIdx * 145 + Math.sin(hProgress * Math.PI * 2 + hIdx) * 85;
    const hSize = isOutro ? 34 + (hIdx % 3) * 7 : 28 + (hIdx % 3) * 6;
    const rot = hProgress * 4.8 + hIdx;
    const heroCol = sakuraPalette[hIdx % sakuraPalette.length]!;

    drawSeasonParticleShape(gfx, currentTheme.particleShape, hx, hy, hSize, rot, heroCol, 0.94);
  }
}

/**
 * 4V-07 & 4Z-07: Vẽ Pháp Trận Thái Cực Hoa Đào Khổng Lồ (Master Oogway Mystic Tai-Chi Mandala)
 *    xoay uy nghiêm phía sau lưng Cụ Chó khi Cụ Chó đi xuống hoàn tất phần Intro (đồng bộ màu theo mùa):
 */
export function drawOogwayMysticMandala(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number,
  elapsedSec: number,
  themeId?: SeasonThemeId
): void {
  gfx.clear();
  if (openProgress <= 0.01) return;

  const r = 135 * Math.min(1, openProgress);
  const rot = elapsedSec * 0.9;
  const currentTheme = getSeasonTheme(themeId || SeasonThemeManager.getSeason());
  const mandalaAccent = currentTheme.particlePalette[3] || 0xFF8FAB;

  // Vòng đại pháp trận vàng kim & sắc màu theo mùa:
  gfx.circle(cx, cy, r)
    .fill({ color: 0xFFE082, alpha: 0.14 * openProgress })
    .stroke({ color: 0xFFE082, width: 3.2, alpha: 0.82 * openProgress });
  gfx.circle(cx, cy, r * 0.78)
    .stroke({ color: mandalaAccent, width: 2.2, alpha: 0.75 * openProgress });

  // 8 Cánh sen pháp trận xoay quanh tâm Cụ Chó:
  for (let k = 0; k < 8; k++) {
    const a = rot + (k * Math.PI) / 4;
    const px = cx + Math.cos(a) * (r * 0.88);
    const py = cy + Math.sin(a) * (r * 0.88);
    gfx.circle(px, py, 6.5 * openProgress)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : mandalaAccent, alpha: 0.9 * openProgress })
      .stroke({ color: 0x6B3A5B, width: 1.8 });
  }
}

/**
 * 4I-06: Tính toán vị trí Đội Hình Chia Đều & Căn Chỉnh cho N người được chọn
 * để Cụ Chó đứng ở chính giữa phía trên (960, 235) KHÔNG BAO GIỜ che mất bất kỳ nhân vật nào!
 */
export function computeAuraDogFormationSlots(
  count: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): Array<{ targetX: number; targetY: number }> {
  // 4W-02: Lấy tâm màn hình thực tế động
  const centerX = getDynamicStageCenterX(stageBounds);
  const safeLeft = stageBounds.xMin + 210;
  const safeRight = stageBounds.xMax - 210;
  const usableW = safeRight - safeLeft; // 1500px

  const maxCols = 6;
  const slots: Array<{ targetX: number; targetY: number }> = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / maxCols);
    const col = i % maxCols;
    const itemsInRow = Math.min(maxCols, count - row * maxCols);

    const spacingX = itemsInRow <= 1 ? 0 : Math.min(260, usableW / (itemsInRow - 1));
    const rowW = spacingX * (itemsInRow - 1);
    const startX = centerX - rowW * 0.5;

    const targetX = itemsInRow === 1 ? centerX : startX + col * spacingX;
    // Đội hình xếp hình vòng cung nhẹ ở y = 475..540 (thấp hơn Cụ Chó ở y = 235 tới 240px -> 0 bao giờ bị che!):
    const archOffset = Math.abs(targetX - centerX) * 0.035;
    const targetY = 475 + row * 105 + archOffset;
    slots.push({ targetX, targetY });
  }

  return slots;
}

/**
 * 4W-04: Kéo dài thời gian bắt từng người trong Pha 2 của Mode Cụ Chó
 * - perPersonStaggerMs = 1450ms (giữa mỗi lần bắt)
 * - singleCaptureTotalMs = 1700ms (480ms điểm hóa dưới chân + 1220ms từ từ cưỡi mây bay lên)
 */
export function computeAuraDogSlowSequentialTiming(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  pickStartMs: number;          // Thời điểm bắt đầu điểm hóa người thứ `index`
  groundBlessingDurMs: number;  // 480ms tỏa đài sen & cột sáng dưới chân trước khi nhấc lên
  liftFlightDurMs: number;      // 1220ms từ từ cưỡi mây bay lên vị trí đội hình
  singleCaptureTotalMs: number; // Tổng 1700ms cho 1 người
  perPersonStaggerMs: number;   // 1450ms delay giữa mỗi lần bắt người tiếp theo!
  totalPhase2DurationMs: number;
} {
  const perPersonStaggerMs = total <= 1 ? 0 : Math.round(1450 * dramaFactor);
  const groundBlessingDurMs = Math.round(480 * dramaFactor);
  const liftFlightDurMs = Math.round(1220 * dramaFactor);
  const singleCaptureTotalMs = groundBlessingDurMs + liftFlightDurMs; // 1700ms
  const holdAfterLastMs = Math.round(650 * dramaFactor);

  const pickStartMs = index * perPersonStaggerMs;
  const totalPhase2DurationMs =
    Math.max(0, total - 1) * perPersonStaggerMs + singleCaptureTotalMs + holdAfterLastMs;

  return {
    pickStartMs,
    groundBlessingDurMs,
    liftFlightDurMs,
    singleCaptureTotalMs,
    perPersonStaggerMs,
    totalPhase2DurationMs,
  };
}

/**
 * 4J-03: Tính toán thông số trễ pha cho:
 * 1. Pha 2 (Sequential Lift): Bốc LẦN LƯỢT từng người lên bệ hoa đào và căn chỉnh đội hình.
 * 2. Pha 4 (Cone Ascension): Cùng bay lên trời nhưng phần CENTER bay lên trước, 2 RÌA bay lên sau tạo HÌNH NÓN!
 */
export function computeAuraDogSequentialAndConeMetrics(
  slotX: number,
  index: number,
  total: number,
  centerX = 960,
  maxHalfSpan = 750
): {
  sequentialLiftStartRatio: number; // Thời điểm bắt đầu bốc người thứ `index` trong Pha 2 (0 -> 0.55)
  sequentialLiftEndRatio: number;   // Thời điểm người thứ `index` vào xong vị trí căn chỉnh (0.45 -> 1.0)
  coneNormalizedDist: number;       // Khoảng cách chuẩn hóa từ tâm ra 2 rìa: 0 (ở tâm) -> 1 (ở ngoài cùng 2 rìa)
  coneAscendStartRatio: number;     // Trễ xuất phát bay lên trời trong Pha 4: 0 (ở tâm bay trước) -> 0.36 (ở 2 rìa bay sau)
  coneVerticalLeadPx: number;       // Độ vươn cao dẫn đầu của phần tâm so với 2 rìa khi đang bay tạo mũi hình nón
} {
  // 1. Pha 2 — Lần lượt bốc từng người một (Sequential Stagger):
  // 4M-06: TĂNG KHOẢNG DELAY GIỮA CÁC LẦN BỐC (staggerSpan = 0.68, mỗi người cách nhau 550ms..820ms)
  const staggerSpan = total <= 1 ? 0 : 0.68;
  const sequentialLiftStartRatio = total <= 1 ? 0 : (index / (total - 1)) * staggerSpan;
  const sequentialLiftEndRatio = Math.min(1.0, sequentialLiftStartRatio + 0.32);

  // 2. Pha 4 — Đội hình Hình Nón (Center bay lên trước, 2 rìa bay lên sau):
  const distFromCenter = Math.abs(slotX - centerX);
  const coneNormalizedDist = total <= 1 ? 0 : Math.min(1, distFromCenter / Math.max(120, maxHalfSpan));

  // Người ở chính giữa (coneNormalizedDist = 0) bay ngay tại t = 0;
  // Người ở càng xa về 2 rìa (coneNormalizedDist -> 1) bay trễ hơn tới 36% thời lượng pha bay!
  const coneAscendStartRatio = coneNormalizedDist * 0.36;
  const coneVerticalLeadPx = (1 - coneNormalizedDist) * 115;

  return {
    sequentialLiftStartRatio,
    sequentialLiftEndRatio,
    coneNormalizedDist,
    coneAscendStartRatio,
    coneVerticalLeadPx,
  };
}

/**
 * 4H-06: Điều chỉnh tốc độ bỏ vào giỏ nhịp nhàng, đẹp mắt (Aura Dog Mode)
 * - singleCollectFlightMs = 920ms (nhìn rõ đường bay cong mềm mại vào giỏ)
 * - collectStaggerMs = 220ms - 380ms (khoảng cách nhịp nhàng giữa các người)
 */
export function computeAuraDogCollectTiming(
  count: number,
  dramaFactor = 1.0
): {
  singleCollectFlightMs: number;
  collectStaggerMs: number;
  totalCollectPhaseMs: number;
} {
  const singleCollectFlightMs = Math.round(920 * dramaFactor);
  const collectStaggerMs =
    count <= 1
      ? 0
      : Math.round(Math.max(220, Math.min(380, Math.round(1650 / (count - 1)))) * dramaFactor);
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
  public seasonThemeId?: SeasonThemeId;

  constructor(seasonThemeId?: SeasonThemeId) {
    super();
    this.label = 'LotusPedestalEffect';
    this.seasonThemeId = seasonThemeId;
    this.addChild(this.pedestalGfx);
    this.drawPedestal(0, 0);
  }

  public drawPedestal(elapsed: number, idx: number = 0, themeId?: SeasonThemeId): void {
    this.pedestalGfx.clear();
    drawCutePinkAngelCloudMount(this.pedestalGfx, 0, 0, elapsed, idx, themeId || this.seasonThemeId);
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
/** AUDIT-23: token lượt hiện hành - finally của lượt cũ không được dọn đè lượt mới */
let auraRunToken = 0;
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
    // AUDIT-27: dọn đồng nhất cho cả Player lẫn NPC
    currentChosenSprites.forEach((s) => {
      s.hardResetToIdle();
      s.bubble?.restoreName();
      s.bubble?.setVisible(s.alive);
    });
    worldScene.crowdManager?.resetAll?.();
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
    const myToken = ++auraRunToken;
    const isCurrentRun = () => myToken === auraRunToken;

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

    // Hệ số cỡ nhân vật từ cấu hình (actorScale: 1.0 / 1.35 / 1.7)
    const actorScaleFactor = stage.getActorScale(ctx.config);
    const lassoScale = actorScaleFactor / 1.35;

    // Hệ số thời gian theo mức kịch tính (dramaLevel)
    let dramaFactor = 1.0;
    if (ctx.config.dramaLevel === 'thap') dramaFactor = 0.75;
    if (ctx.config.dramaLevel === 'cao') dramaFactor = 1.25;

    // Thu thập danh sách nhân vật: BẮT BUỘC map theo đúng thứ tự trong chosen (5A-06: getAllStreetSprites)
    const allSprites = worldScene.crowdManager.getAllStreetSprites
      ? worldScene.crowdManager.getAllStreetSprites()
      : [...worldScene.crowdManager.sprites];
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
    stage.clearAllWinnerNamePills();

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

    // Đồ họa Pháp Trận Thái Cực Mandala sau lưng Cụ Chó
    const mandalaGfx = new Graphics();
    mandalaGfx.zIndex = CANVAS_LAYERS.MODE_UNDERLAY_FX;
    worldScene.ufoLayer.addChild(mandalaGfx);

    // 4. Diễn viên Cụ Chó phóng to đạt 40-50% chiều cao màn hình, co giãn theo actorScale
    const currentSeason = SeasonThemeManager.getSeason() || (store.getState()?.config?.seasonTheme as SeasonThemeId) || 'spring';
    const dogActor = new AuraDogActor(DEFAULT_HEADWEAR_TYPE);
    dogActor.setSeason(currentSeason);
    dogActor.zIndex = CANVAS_LAYERS.MODE_MAIN_ACTOR;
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
      const lotus = new LotusPedestalEffect(currentSeason);
      lotus.alpha = 0;
      worldScene.ufoLayer?.addChild(lotus);
      lotusPedestals.push(lotus);
    });

    // Định vị xuất hiện của Cụ Chó nghiêm ngặt trong stage.bounds qua stage.clamp (tâm màn hình thực tế)
    const dogTargetX = getDynamicStageCenterX(stage.bounds);
    const dogTargetY = 235;
    const dogTargetPos = stage.clamp({ x: dogTargetX, y: dogTargetY }, 40);
    const dogStartPos = { x: dogTargetPos.x, y: -180 };

    dogActor.x = dogStartPos.x;
    dogActor.y = dogStartPos.y;

    // Đội hình bệ hoa vòng cung chia đều
    const formationSlots = computeAuraDogFormationSlots(chosenSprites.length, stage.bounds);

    // Layer riêng biệt cho người bị bắt nằm trên cả vignetteG (nền tối)
    const elevatedVictimLayer = new Container();
    elevatedVictimLayer.label = 'aura-dog-elevated-victims';
    elevatedVictimLayer.zIndex = CANVAS_LAYERS.MODE_CHOSEN_SPRITES;
    worldScene.ufoLayer.addChild(elevatedVictimLayer);

    // 4K-10: victimAuraBackGfx đặt ngay sau lưng nhân vật (hào quang linh khí)
    const victimAuraBackGfx = new Graphics();
    elevatedVictimLayer.addChild(victimAuraBackGfx);

    const originalParents = new Map<string, Container>();
    chosenSprites.forEach((s) => {
      if (s.root.parent) {
        originalParents.set(s.id, s.root.parent);
        elevatedVictimLayer.addChild(s.root);
      }
    });

    // 4K-10: victimSwirlFrontGfx đặt phía trước nhân vật (hoa đào hoặc ký hiệu Toán xoáy)
    const victimSwirlFrontGfx = new Graphics();
    elevatedVictimLayer.addChild(victimSwirlFrontGfx);

    // Layer Overlay Ký Hiệu Toán Học TOKT & Hoa Anh Đào Oogway trên cùng
    const toktSakuraOverlay = new VictimToktAndSakuraOverlay();
    worldScene.ufoLayer.addChild(toktSakuraOverlay.container);

    // Bão hoa anh đào & Cánh hoa cận cảnh lướt ngang màn hình (Intro & Outro)
    const sakuraWindGfx = new Graphics();
    sakuraWindGfx.zIndex = CANVAS_LAYERS.MODE_FOREGROUND_FX;
    worldScene.ufoLayer.addChild(sakuraWindGfx);
    worldScene.ufoLayer.sortableChildren = true;

    let localCleaned = false;
    const myLocalCleanup = () => {
      if (localCleaned) return;
      localCleaned = true;
      chosenSprites.forEach((s) => {
        const p = originalParents.get(s.id);
        if (p && s.root.parent === elevatedVictimLayer) {
          p.addChild(s.root);
        }
      });
      if (victimAuraBackGfx.parent) victimAuraBackGfx.parent.removeChild(victimAuraBackGfx);
      if (!victimAuraBackGfx.destroyed) victimAuraBackGfx.destroy();
      if (victimSwirlFrontGfx.parent) victimSwirlFrontGfx.parent.removeChild(victimSwirlFrontGfx);
      if (!victimSwirlFrontGfx.destroyed) victimSwirlFrontGfx.destroy();
      if (elevatedVictimLayer.parent) elevatedVictimLayer.parent.removeChild(elevatedVictimLayer);
      if (!elevatedVictimLayer.destroyed) elevatedVictimLayer.destroy({ children: false });
      if (toktSakuraOverlay.container.parent) {
        toktSakuraOverlay.container.parent.removeChild(toktSakuraOverlay.container);
      }
      toktSakuraOverlay.destroy();
      if (sakuraWindGfx.parent) sakuraWindGfx.parent.removeChild(sakuraWindGfx);
      if (!sakuraWindGfx.destroyed) sakuraWindGfx.destroy();
      if (mandalaGfx.parent) mandalaGfx.parent.removeChild(mandalaGfx);
      if (!mandalaGfx.destroyed) mandalaGfx.destroy();
      lotusPedestals.forEach((p) => {
        if (p.parent) p.parent.removeChild(p);
        if (!p.destroyed) p.destroy({ children: true });
      });
      lotusPedestals.length = 0;
      if (dogActor.parent) dogActor.parent.removeChild(dogActor);
      if (!dogActor.destroyed) dogActor.destroy({ children: true });
      if (vignetteG.parent) vignetteG.parent.removeChild(vignetteG);
      if (!vignetteG.destroyed) vignetteG.destroy();
      if (vortexBeamG.parent) vortexBeamG.parent.removeChild(vortexBeamG);
      if (!vortexBeamG.destroyed) vortexBeamG.destroy();
      if (lassoG.parent) lassoG.parent.removeChild(lassoG);
      if (!lassoG.destroyed) lassoG.destroy();
    };
    cleanupFn = myLocalCleanup;

    let totalTime = 0;
    const isToktMode = Boolean(ctx.config.toktMode);

    try {
      // ========================================================
      // GIAI ĐOẠN 1: 4V-07 & 4W-04 INTRO KHAI MỞ: BÃO HOA ANH ĐÀO & CỤ CHÓ GIÁNG THẾ (3300ms * dramaFactor)
      // (Kế thừa 4V-07: 2.10 * dramaFactor -> 4W-04 nâng cấp: 3.30 * dramaFactor)
      // Luồng gió 96 cánh hoa anh đào + 24 đóa hoa 5 cánh lướt qua toàn màn hình;
      // Cụ Chó từ từ giáng trần (1800ms, easeOutCubic); khi dừng tại (tâm màn hình, 235),
      // bung mở Pháp Trận Thái Cực Hoa Đào Mandala xoay uy nghiêm (1150ms)
      // ========================================================
      const dur1 = 3.30 * dramaFactor;
      const timelineArrive = new ChoreoTimeline();
      timelineArrive.addLabel('arrive', 0);

      timelineArrive.addCue('arrive', {
        label: 'dog_arrive_cue',
        sfx: 'dog_aura',
        visual: () => {
          ctx.reportProgress?.('intro', 0.15);

          // 4K-10 FIX: XÓA SẠCH 100% layer/tint vàng (0xffe082) đè lên người được chọn (chống "suy gan")
          chosenSprites.forEach((s) => {
            if (s.built?.bodyContainer) {
              s.built.bodyContainer.tint = 0xffffff;
            }
            s.root.tint = 0xffffff;
          });
          // 5E-02 FIX: Đồng bộ 100% giữa NPC và Người chơi thật dưới mặt đất — tuyệt đối không để NPC bị lift/dangle!
          actors.applyEffectToKind('npc', 'panic', { intensity: 1.0, direction: 1 });
          actors.applyEffectToKind('creature', 'freeze', { intensity: 1.0 });
          actors.applyEffectToKind('prop', 'freeze', { intensity: 1.0 });

          // Toàn bộ bystanders (gồm cả NPC và người chơi thật chưa bị bắt) đồng nhất chạy né / panic dưới đất:
          bystanders.forEach((s) => {
            if (s.currentPose === 'dangle') {
              s.resetPose();
            }
            s.setPanic(true);
          });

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
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt;

          // Cảnh mờ tối dần
          vignetteG.alpha = Math.min(0.55, t * 0.55);

          // 4W-04: Cụ Chó từ từ hạ cánh trong 1800ms (từ 650ms đến 2450ms)
          const descentDurationRatio = 2450 / 3300;
          const descentT = Math.min(1.0, t / descentDurationRatio);
          const easeDescent = ChoreoEase.easeOutCubic(descentT);
          const curY = dogStartPos.y + (dogTargetPos.y - dogStartPos.y) * easeDescent;
          dogActor.x = dogTargetPos.x;
          dogActor.y = curY;
          dogActor.staffAngle = -0.12 * Math.sin(t * Math.PI * 2);

          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);

          // 4W-04: Bão hoa anh đào / lá / tuyết 96 hạt quét qua toàn màn hình theo mùa
          const windWipeProg = Math.min(1.0, t / 0.85);
          drawCinematicSakuraWindWipe(sakuraWindGfx, windWipeProg, totalTime, stage.bounds, false, currentSeason);

          // 4W-04: Pháp trận Thái Cực Mandala nở bung phía sau lưng Cụ Chó trong 1150ms cuối
          const mandalaOpenRatio = 2150 / 3300;
          if (t >= mandalaOpenRatio) {
            const mandalaProg = (t - mandalaOpenRatio) / (1.0 - mandalaOpenRatio);
            drawOogwayMysticMandala(mandalaGfx, dogActor.x, dogActor.y, ChoreoEase.easeOutCubic(mandalaProg), totalTime, currentSeason);
          } else {
            mandalaGfx.clear();
          }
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
        soundEffects.playSakuraFoliageWindSweepSfx(false);
        await timelineArrive.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;
      sakuraWindGfx.clear();

      // ========================================================
      // GIAI ĐOẠN 2: LẦN LƯỢT BỐC TỪNG NGƯỜI LÊN BỆ HOA & CĂN CHỈNH ĐỘI HÌNH — 4W-04
      // Mỗi lần bắt cách nhau 1450ms; mỗi người bay lên trong 1700ms (480ms điểm hóa + 1220ms cưỡi mây)
      // ========================================================
      const victimCount = chosenSprites.length;
      const timing0 = computeAuraDogSlowSequentialTiming(0, victimCount, dramaFactor);
      const dur2Ms = timing0.totalPhase2DurationMs;
      const dur2 = dur2Ms / 1000;
      const timelineWave = new ChoreoTimeline();
      timelineWave.addLabel('staff_wave', 0);

      const triggeredVictims = new Set<number>();

      timelineWave.addCue('staff_wave', {
        label: 'staff_wave_cue',
        sfx: 'dog_tap',
        visual: () => {
          ctx.reportProgress?.('action', 0.40);

          // AUDIT-27: KHÔNG speech.say trên chosenSprites ở đây (làm lộ người thắng sớm trước khi bị bắt)
        },
      });

      timelineWave.addTween({
        start: 'staff_wave',
        duration: dur2,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
          drawOogwayMysticMandala(mandalaGfx, dogActor.x, dogActor.y, 1.0, totalTime, currentSeason);

          // Cụ Chó nhấc cây trượng gỗ đào lên rồi gõ nhẹ "CỐC!" xuống
          if (t < 0.15) {
            dogActor.staffAngle = -0.38 * Math.sin((t / 0.15) * Math.PI);
          } else {
            dogActor.staffAngle = 0;
            const waveProgress = Math.min(1, (t - 0.15) / 0.85);
            dogActor.triggerStaffTapWave(waveProgress);
          }

          victimAuraBackGfx.clear();
          victimSwirlFrontGfx.clear();
          const activeOverlayVictims: Array<{ x: number; footY: number; progress: number }> = [];

          const currentElapsedMs = t * dur2Ms;

          // Lần lượt bắt từng người theo chuỗi thời gian mili-giây tuyệt đối:
          for (let idx = 0; idx < victimCount; idx++) {
            const victimSprite = chosenSprites[idx]!;
            const orig = originalPositions.get(victimSprite.id) || {
              x: victimSprite.root.position.x,
              y: victimSprite.root.position.y,
            };
            const slot = formationSlots[idx] || { targetX: orig.x, targetY: 475 };
            const timing = computeAuraDogSlowSequentialTiming(idx, victimCount, dramaFactor);
            const lotus = lotusPedestals[idx];

            if (currentElapsedMs < timing.pickStartMs) {
              // Chưa tới lượt bốc: người vẫn đứng dưới đất, bệ hoa ẩn
              victimSprite.root.position.set(orig.x, orig.y);
              victimSprite.x = orig.x;
              victimSprite.y = orig.y;
              if (lotus) lotus.alpha = 0;
            } else {
              // Đã tới lượt bốc:
              if (!triggeredVictims.has(idx)) {
                triggeredVictims.add(idx);
                // 4Q-03: PHÁT TIẾNG ĐÀN CỔ TRANH & CHUÔNG NGỌC BÍCH THEO BẬC NGŨ CUNG TĂNG DẦN:
                soundEffects.playOogwayMysticPick(idx, chosenSprites.length);
                victimSprite.revealAsCapturedWinner();
                worldScene.showWinnerNamePill(victimSprite);
                globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'person_captured', personIndex: idx });
              }

              const elapsedInCapture = currentElapsedMs - timing.pickStartMs;

              if (elapsedInCapture < timing.groundBlessingDurMs) {
                // Nhịp A: 480ms điểm hóa dưới chân (đài sen hé nở + hào quang linh khí dưới đất)
                const groundP = elapsedInCapture / Math.max(1, timing.groundBlessingDurMs);
                const dipY = Math.sin(groundP * Math.PI) * 4;
                const curX = orig.x;
                const curY = orig.y + dipY;

                victimSprite.root.position.set(curX, curY);
                victimSprite.x = curX;
                victimSprite.y = curY;
                victimSprite.root.tint = 0xffffff;
                if (victimSprite.built?.bodyContainer) {
                  victimSprite.built.bodyContainer.tint = 0xffffff;
                }
                worldScene.syncWinnerNamePillPosition(victimSprite);

                if (lotus) {
                  lotus.position.set(curX, curY + 28 * lassoScale);
                  lotus.drawPedestal(totalTime, idx, currentSeason);
                  lotus.alpha = Math.min(1.0, groundP * 1.5);
                }

                drawVictimOogwayAuraAndMiniPetals(
                  victimAuraBackGfx,
                  curX,
                  curY + 47,
                  totalTime,
                  idx,
                  groundP * 0.75,
                  isToktMode,
                  victimSwirlFrontGfx,
                  currentSeason
                );

                activeOverlayVictims.push({
                  x: curX,
                  footY: curY + 47,
                  progress: groundP * 0.75,
                });
              } else {
                // Nhịp B: 1220ms từ từ cưỡi mây bay lên vị trí đội hình
                const flightElapsed = elapsedInCapture - timing.groundBlessingDurMs;
                const flightP = Math.min(1.0, flightElapsed / Math.max(1, timing.liftFlightDurMs));
                const slideProg = ChoreoEase.easeInOutCubic(flightP);

                const curX = orig.x + (slot.targetX - orig.x) * slideProg;
                const curY = orig.y + (slot.targetY - orig.y) * slideProg;

                victimSprite.root.position.set(curX, curY);
                victimSprite.x = curX;
                victimSprite.y = curY;
                victimSprite.root.tint = 0xffffff;
                if (victimSprite.built?.bodyContainer) {
                  victimSprite.built.bodyContainer.tint = 0xffffff;
                }
                victimSprite.setPose('dangle', { lock: true });
                victimSprite.syncTopmostCapturedNamePosition();
                worldScene.syncWinnerNamePillPosition(victimSprite);

                if (lotus) {
                  lotus.position.set(curX, curY + 28 * lassoScale);
                  lotus.drawPedestal(totalTime, idx, currentSeason);
                  lotus.alpha = 1.0;
                }

                const auraStrength = 0.75 + flightP * 0.25;
                drawVictimOogwayAuraAndMiniPetals(
                  victimAuraBackGfx,
                  curX,
                  curY + 47,
                  totalTime,
                  idx,
                  auraStrength * 0.85,
                  isToktMode,
                  victimSwirlFrontGfx,
                  currentSeason
                );

                activeOverlayVictims.push({
                  x: curX,
                  footY: curY + 47,
                  progress: auraStrength * 0.85,
                });
              }
            }
          }

          toktSakuraOverlay.renderForActiveVictims(activeOverlayVictims, totalTime, isToktMode);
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
      // GIAI ĐOẠN 3: TỎA HÀO QUANG LINH KHÍ & HOA ĐÀO XOÁY NHỎ MỜ ẢO QUANH TỪNG NGƯỜI (1650ms) — 4I-06, 4J-03, 4K-10 & 4M-06
      // Cả đội hình đã xếp xong ngay ngắn dưới Cụ Chó, cùng tỏa hào quang linh khí Oogway
      // ========================================================
      const dur3 = 1.65 * dramaFactor;
      const timelineChiAura = new ChoreoTimeline();
      timelineChiAura.addLabel('chi_aura', 0);

      timelineChiAura.addCue('chi_aura', {
        label: 'chi_aura_cue',
        sfx: 'dog_aura',
        visual: () => {
          globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'oogway_chi' });
          ctx.reportProgress?.('action', 0.65);
        },
      });

      timelineChiAura.addTween({
        start: 'chi_aura',
        duration: dur3,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
          drawOogwayMysticMandala(mandalaGfx, dogActor.x, dogActor.y, 1.0, totalTime, currentSeason);

          const auraProgress = ChoreoEase.easeOutCubic(Math.min(1, t * 1.3));
          victimAuraBackGfx.clear();
          victimSwirlFrontGfx.clear();
          const activeOverlayVictims: Array<{ x: number; footY: number; progress: number }> = [];

          for (let i = 0; i < victimCount; i++) {
            const victimSprite = chosenSprites[i]!;
            const slot = formationSlots[i] || { targetX: victimSprite.x, targetY: 475 };
            const gentleBob = Math.sin(totalTime * 3.5 + i) * 3.0;
            const curY = slot.targetY + gentleBob;

            victimSprite.root.position.set(slot.targetX, curY);
            victimSprite.x = slot.targetX;
            victimSprite.y = curY;
            victimSprite.root.tint = 0xffffff;
            if (victimSprite.built?.bodyContainer) {
              victimSprite.built.bodyContainer.tint = 0xffffff;
            }
            victimSprite.syncTopmostCapturedNamePosition();
            worldScene.syncWinnerNamePillPosition(victimSprite);

            const lotus = lotusPedestals[i];
            if (lotus) {
              lotus.position.set(slot.targetX, curY + 28 * lassoScale);
              lotus.drawPedestal(totalTime, i, currentSeason);
              lotus.alpha = 1.0;
            }

            drawVictimOogwayAuraAndMiniPetals(
              victimAuraBackGfx,
              slot.targetX,
              curY + 47,
              totalTime,
              i,
              auraProgress,
              isToktMode,
              victimSwirlFrontGfx,
              currentSeason
            );

            activeOverlayVictims.push({
              x: slot.targetX,
              footY: curY + 47,
              progress: auraProgress,
            });
          }

          toktSakuraOverlay.renderForActiveVictims(activeOverlayVictims, totalTime, isToktMode);
        },
      });

      await choreo.step('chi_aura', {
        maxMs: Math.round(dur3 * 1000) + 1500,
        onTimeout: () => {
          timelineChiAura.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineChiAura;
        await timelineChiAura.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      if (isAborted) return;

      // ========================================================
      // GIAI ĐOẠN 4: CÙNG CỤ CHÓ BAY LÊN TRỜI THEO ĐỘI HÌNH HÌNH NÓN (1850ms) — 4J-03 & 4V-07
      // Center bay trước, 2 rìa bay sau tạo mũi tên / hình nón (Cone Formation) vút lên trời
      // ========================================================
      const dur4 = 1.85 * dramaFactor;
      const timelineDepart = new ChoreoTimeline();
      timelineDepart.addLabel('departure', 0);

      timelineDepart.addCue('departure', {
        label: 'departure_cue',
        sfx: 'aura_dog_ascend',
        visual: () => {
          ctx.reportProgress?.('outro', 0.95);
          dogActor.nodSage();
          // 4Q-03: Đại hợp xướng Chuông Ngọc & Cổ Tranh khi cả đội hình cùng Cụ Chó bay vút lên trời:
          soundEffects.playOogwayAscensionChord();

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
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt;
          dogActor.updateAura(totalTime);
          dogActor.updateHover(totalTime);
          drawOogwayMysticMandala(mandalaGfx, dogActor.x, dogActor.y, Math.max(0, 1.0 - t * 1.5), totalTime, currentSeason);

          // Cụ Chó ở chính giữa bay vọt lên đầu tiên làm đỉnh chóp hình nón
          const dogAscendProg = ChoreoEase.easeInCubic(t);
          const dogAscendY = dogTargetPos.y + (-260 - dogTargetPos.y) * dogAscendProg;
          dogActor.y = dogAscendY;

          victimAuraBackGfx.clear();
          victimSwirlFrontGfx.clear();
          const activeOverlayVictims: Array<{ x: number; footY: number; progress: number }> = [];

          for (let i = 0; i < victimCount; i++) {
            const victimSprite = chosenSprites[i]!;
            const slot = formationSlots[i] || { targetX: victimSprite.x, targetY: 475 };
            const metrics = computeAuraDogSequentialAndConeMetrics(slot.targetX, i, victimCount, dogTargetPos.x);

            const startRatio = metrics.coneAscendStartRatio;
            let curY = slot.targetY;
            let ascendProg = 0;

            if (t < startRatio) {
              // Chưa tới lượt bay của vị trí rìa này: vẫn giữ nguyên bệ hoa
              curY = slot.targetY;
              ascendProg = 0;
            } else {
              const denom = Math.max(0.01, 1.0 - startRatio);
              const localT = Math.min(1.0, (t - startRatio) / denom);
              ascendProg = ChoreoEase.easeInCubic(localT);

              const targetFlightY = -240 - metrics.coneVerticalLeadPx;
              curY = slot.targetY + (targetFlightY - slot.targetY) * ascendProg;
            }

            victimSprite.root.position.set(slot.targetX, curY);
            victimSprite.x = slot.targetX;
            victimSprite.y = curY;
            victimSprite.root.tint = 0xffffff;
            if (victimSprite.built?.bodyContainer) {
              victimSprite.built.bodyContainer.tint = 0xffffff;
            }

            const lotus = lotusPedestals[i];
            if (lotus) {
              lotus.position.set(slot.targetX, curY + 28 * lassoScale);
              lotus.drawPedestal(totalTime, i, currentSeason);
              lotus.alpha = Math.max(0, 1 - ascendProg * 0.4);
            }

            if (ascendProg < 0.7) {
              victimSprite.syncTopmostCapturedNamePosition();
              worldScene.syncWinnerNamePillPosition(victimSprite);
            } else {
              victimSprite.hideCapturedWinnerName();
              worldScene.hideWinnerNamePill(victimSprite.person?.id || victimSprite.id);
              if (victimSprite.bubble) victimSprite.bubble.setVisible(false);
            }

            drawVictimOogwayAuraAndMiniPetals(
              victimAuraBackGfx,
              slot.targetX,
              curY + 47,
              totalTime,
              i,
              Math.max(0, 1 - ascendProg * 0.5),
              isToktMode,
              victimSwirlFrontGfx,
              currentSeason
            );

            if (ascendProg < 0.7) {
              activeOverlayVictims.push({
                x: slot.targetX,
                footY: curY + 47,
                progress: Math.max(0, 1 - ascendProg),
              });
            }
          }

          toktSakuraOverlay.renderForActiveVictims(activeOverlayVictims, totalTime, isToktMode);

          // Cụ Chó mờ dần ở đỉnh
          if (t > 0.75) {
            const fadeT = (t - 0.75) / 0.25;
            dogActor.alpha = Math.max(0, 1 - fadeT);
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

      if (isAborted) return;
      mandalaGfx.clear();

      // ========================================================
      // GIAI ĐOẠN 5: 4V-07 & 4W-04 OUTRO CHUYỂN CẢNH ĐIỆN ẢNH (1300ms * dramaFactor)
      // (Kế thừa 4V-07: 0.95 * dramaFactor -> 4W-04 nâng cấp: 1.30 * dramaFactor)
      // Cơn gió 96 cánh hoa anh đào kèm Hero Foreground Petals lướt qua ống kính
      // ========================================================
      const dur5 = 1.30 * dramaFactor;
      const timelineOutro = new ChoreoTimeline();
      timelineOutro.addLabel('outro_sakura', 0);

      timelineOutro.addCue('outro_sakura', {
        label: 'outro_sakura_cue',
        visual: () => {
          globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'outro_sakura_wipe' });
        },
      });

      timelineOutro.addTween({
        start: 'outro_sakura',
        duration: dur5,
        ease: ChoreoEase.linear,
        onUpdate: (t, _eased, dt) => {
          totalTime += dt;
          drawCinematicSakuraWindWipe(sakuraWindGfx, t, totalTime, stage.bounds, true, currentSeason);
        },
      });

      await choreo.step('outro_sakura', {
        maxMs: Math.round(dur5 * 1000) + 1200,
        onTimeout: () => {
          timelineOutro.cancel();
        },
      }, async () => {
        if (isAborted) return;
        activeTimeline = timelineOutro;
        soundEffects.playSakuraFoliageWindSweepSfx(true);
        await timelineOutro.play({ speed: 1.0, reducedEffects: ctx.config.reducedEffects });
      });

      sakuraWindGfx.clear();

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
      victimAuraBackGfx.clear();
      victimSwirlFrontGfx.clear();

      auraDogMode.lastCapturedIds = [...dogActor.capturedPersonIds];
      auraDogMode.lastCapturedPersons = [...dogActor.capturedPersons];
      globalEventBus.emit('mode:progress', { mode: 'aura-dog', phase: 'outro_done' });
      await choreo.step('outro_done', { maxMs: 100 }, async () => {});
      // 4Y-08: Phát âm thanh chúc mừng chiến thắng (claw_win + result_pop)
      audio.play('claw_win');
      audio.play('result_pop');
      ctx.reportProgress?.('hoan_tat', 1.0);
    } finally {
      // AUDIT-23: lượt cũ bị hủy (đã có lượt mới) không được dọn trạng thái toàn cục
      const isCurrent = isCurrentRun();
      if (isCurrent) {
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
      }

      // 5. Phục hồi nguyên trạng thái và mở khóa pose của nhân vật
      chosenSprites.forEach((s) => {
        if (!isCurrent) return;
        const origParent = originalParents.get(s.id);
        if (origParent && s.root.parent !== origParent) {
          origParent.addChild(s.root);
        }
        const orig = originalPositions.get(s.id);
        if (typeof s.resetAfterRoundCleanup === 'function') {
          s.resetAfterRoundCleanup(orig ? { x: orig.x, y: orig.y } : undefined);
        } else {
          if (orig) {
            s.root.position.set(orig.x, orig.y);
            s.x = orig.x;
            s.y = orig.y;
          }
          s.root.visible = true;
          s.root.alpha = 1;
          s.root.scale.set(1);
          s.floatRotation = 0;
          s.isCaptured = false;
          s.isControlledByMode = false;
          s.isControlled = false;
          s.isSpeechBlocked = false;
          unlockPose(s);
          s.resetPose();
          s.bubble?.restoreName();
          s.bubble?.setVisible(s.alive);
        }
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
      });

      bystanders.forEach((s) => {
        if (!isCurrent) return;
        s.setPanic(false);
        s.hardResetToIdle();
        s.bubble?.restoreName();
        s.bubble?.setVisible(s.alive);
        if (s.built?.bodyContainer) {
          s.built.bodyContainer.tint = 0xffffff;
        }
      });

      // Dọn dẹp tài nguyên cục bộ của lượt này (luôn chạy kể cả khi bị lượt mới thay thế)
      myLocalCleanup();
      if (cleanupFn === myLocalCleanup) {
        cleanupFn = null;
      }
    }
  },
  expectedDurationMs,
};

/**
 * 4R-05 & 4W-04: Ước tính thời lượng cần thiết của Cụ Chó theo số lượng N người khớp chính xác với 5 pha thực tế:
 * Pha 1: Cụ Chó xuất hiện & Hoa anh đào (3300ms)
 * Pha 2: Bắt chậm rãi từng người (1450ms stagger, 1700ms/người)
 * Pha 3: Tụ khí Đắc Đạo & Bàn tay Phật Quang (1650ms)
 * Pha 4: Thăng thiên Oogway & Công bố kết quả (1850ms)
 * Pha 5: Outro bão hoa anh đào chuyển cảnh (1300ms)
 * + 4000ms đệm an toàn
 */
export function expectedDurationMs(
  n: number,
  config?: Partial<Omit<PickModeContext['config'], 'dramaLevel'>> & { dramaLevel?: string }
): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.75;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const dur1Ms = Math.round(3300 * dramaFactor);
  const timing = computeAuraDogSlowSequentialTiming(0, count, dramaFactor);
  const dur2Ms = timing.totalPhase2DurationMs;
  const dur3Ms = Math.round(1650 * dramaFactor);
  const dur4Ms = Math.round(1850 * dramaFactor);
  const dur5Ms = Math.round(1300 * dramaFactor);
  return dur1Ms + dur2Ms + dur3Ms + dur4Ms + dur5Ms + 4000;
}
