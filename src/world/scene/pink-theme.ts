import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../types';

/**
 * BẢNG MÀU CHỦ ĐỀ HỒNG TRI ÂN & NỀN ĐIỆN ẢNH (MỐC 3.2)
 */
export const PINK_THEME_COLORS = {
  // Bầu trời gradient: hồng đào (peach) -> hồng phấn dịu (blush) -> hồng kem chân trời
  skyPeach: 0xffafbd, // Đỉnh bầu trời: hồng đào ấm áp
  skyBlush: 0xffcdda, // Giữa bầu trời: hồng phấn dịu dàng
  skyHorizon: 0xfff2f5, // Chân trời: hồng kem phấn nhạt

  // Color grade ấm hồng điện ảnh phủ toàn cảnh
  colorGradePink: 0xff8fab, // Tông hồng ấm lotus/blush tạo không khí ấm áp lễ hội

  // Mặt trời hoạt hình
  sunCoronaOuter: 0xffd1dc, // Hào quang ngoài
  sunCoronaInner: 0xffe082, // Hào quang trong
  sunRays: 0xffe599, // Tia sáng tỏa nắng
  sunCore: WORLD_COLORS.butter, // Thân mặt trời vàng bơ
  sunStroke: WORLD_COLORS.strokePlum, // Viền mận đậm StyleKit
  sunBlush: WORLD_COLORS.accentPink, // Má hồng cute
} as const;

/**
 * 1. BẦU TRỜI GRADIENT HỒNG ĐÀO - HỒNG PHẤN
 * Phủ rộng từ -600 đến ít nhất 4500px, đảm bảo 16:9, 21:9 và 32:9 siêu rộng
 * Dùng đa dải nội suy màu mượt mà, không gián đoạn, siêu nhẹ cho GPU
 */
export function createPinkSkyGradient(
  width: number,
  _height: number,
  horizonY: number
): Graphics {
  const g = new Graphics();
  g.label = 'PinkSkyGradient';

  const minX = -600;
  const maxX = Math.max(width + 600, 4500);
  const totalW = maxX - minX;
  const skyH = Math.max(horizonY + 90, 380);

  const steps = 18;
  const topColor = { r: 255, g: 175, b: 189 }; // #FFAFBD hồng đào
  const midColor = { r: 255, g: 205, b: 218 }; // #FFCDDA hồng phấn dịu
  const botColor = { r: 255, g: 242, b: 245 }; // #FFF2F5 hồng kem chân trời

  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const y0 = t0 * skyH;
    const bandH = (t1 - t0) * skyH + 1.2; // +1.2 chống kẽ hở giữa các dải pixel

    let r: number, gCol: number, b: number;
    if (t0 < 0.5) {
      const f = t0 / 0.5;
      r = Math.round(topColor.r + (midColor.r - topColor.r) * f);
      gCol = Math.round(topColor.g + (midColor.g - topColor.g) * f);
      b = Math.round(topColor.b + (midColor.b - topColor.b) * f);
    } else {
      const f = (t0 - 0.5) / 0.5;
      r = Math.round(midColor.r + (botColor.r - midColor.r) * f);
      gCol = Math.round(midColor.g + (botColor.g - midColor.g) * f);
      b = Math.round(midColor.b + (botColor.b - midColor.b) * f);
    }
    const hexColor = (r << 16) | (gCol << 8) | b;
    g.rect(minX, y0, totalW, bandH).fill(hexColor);
  }

  return g;
}

/**
 * 2. MẶT TRỜI HOẠT HÌNH (ANIMATED SUN)
 * Quầng sáng hào quang mềm mại + 12 tia sáng tỏa xung quanh xoay chậm & thở nhịp nhàng
 * Tâm mặt trời vàng bơ StyleKit có mắt hí cười và má hồng cute
 * Chuyển động chậm theo vòng cung hoặc nhấp nhô mềm mại
 */
export interface AnimatedSunBundle {
  container: Container;
  corona: Graphics;
  rays: Graphics;
  core: Graphics;
  baseX: number;
  baseY: number;
  phase: number;
  update: (
    delta: number,
    reducedEffects?: boolean,
    effectsState?: { isDim?: boolean; dimIntensity?: number; tintColor?: number }
  ) => void;
  destroy: () => void;
}

export function createAnimatedSun(baseX: number, baseY: number): AnimatedSunBundle {
  const container = new Container();
  container.label = 'AnimatedSun';
  container.x = baseX;
  container.y = baseY;

  // 1. Quầng hào quang ngoài (Corona)
  const corona = new Graphics();
  corona.label = 'SunCorona';
  corona.circle(0, 0, 58).fill({ color: PINK_THEME_COLORS.sunCoronaOuter, alpha: 0.38 });
  corona.circle(0, 0, 45).fill({ color: PINK_THEME_COLORS.sunCoronaInner, alpha: 0.48 });
  container.addChild(corona);

  // 2. Vành tia sáng tỏa xung quanh (Sun Rays)
  const rays = new Graphics();
  rays.label = 'SunRays';
  const numRays = 12;
  const rayOuterR = 52;
  const rayInnerR = 34;

  for (let i = 0; i < numRays; i++) {
    const angle = (i * 2 * Math.PI) / numRays;
    const aLeft = angle - 0.12;
    const aRight = angle + 0.12;
    rays.poly([
      Math.cos(aLeft) * rayInnerR, Math.sin(aLeft) * rayInnerR,
      Math.cos(angle) * rayOuterR, Math.sin(angle) * rayOuterR,
      Math.cos(aRight) * rayInnerR, Math.sin(aRight) * rayInnerR,
    ]).fill({ color: PINK_THEME_COLORS.sunRays, alpha: 0.85 });
  }
  container.addChild(rays);

  // 3. Quả cầu mặt trời trung tâm (StyleKit core)
  const core = new Graphics();
  core.label = 'SunCore';
  core.circle(0, 0, 32)
    .fill(PINK_THEME_COLORS.sunCore)
    .stroke({ width: 2.5, color: PINK_THEME_COLORS.sunStroke });

  // Nụ cười và đôi mắt hí cười cute phong cách StyleKit
  // Mắt trái
  core.moveTo(-13, -3)
    .quadraticCurveTo(-9, -9, -5, -3)
    .stroke({ width: 1.8, color: PINK_THEME_COLORS.sunStroke });
  // Mắt phải
  core.moveTo(5, -3)
    .quadraticCurveTo(9, -9, 13, -3)
    .stroke({ width: 1.8, color: PINK_THEME_COLORS.sunStroke });
  // Miệng cười nhỏ xinh
  core.moveTo(-5, 6)
    .quadraticCurveTo(0, 11, 5, 6)
    .stroke({ width: 1.6, color: PINK_THEME_COLORS.sunStroke });
  // Đôi má hồng đào
  core.circle(-12, 4, 3.5).fill({ color: PINK_THEME_COLORS.sunBlush, alpha: 0.72 });
  core.circle(12, 4, 3.5).fill({ color: PINK_THEME_COLORS.sunBlush, alpha: 0.72 });

  container.addChild(core);

  let phase = 0;

  const update = (
    delta: number,
    reducedEffects: boolean = false,
    effectsState?: { isDim?: boolean; dimIntensity?: number; tintColor?: number }
  ) => {
    // Phối hợp với backdrop.setEffect: nếu có dim/tint thì phản ứng
    if (effectsState?.isDim) {
      const dim = effectsState.dimIntensity ?? 0.8;
      container.alpha = Math.max(0.28, 1.0 - dim * 0.65);
    } else {
      container.alpha = 1.0;
    }

    if (reducedEffects) return;

    phase += 0.016 * delta;

    // Chuyển động chậm theo vòng cung và nhấp nhô nhẹ nhàng
    container.x = baseX + Math.cos(phase * 0.38) * 18;
    container.y = baseY + Math.sin(phase * 0.72) * 8;

    // Vành tia sáng xoay chậm và thở nhấp nhô nhẹ
    rays.rotation += 0.0028 * delta;
    const pulse = 1.0 + Math.sin(phase * 1.5) * 0.08;
    rays.scale.set(pulse);
  };

  const destroy = () => {
    container.destroy({ children: true });
  };

  return { container, corona, rays, core, baseX, baseY, phase, update, destroy };
}

/**
 * 3. COLOR GRADE ẤM HỒNG ĐIỆN ẢNH (WARM PINK COLOR GRADE)
 * Tạo một lớp màu hồng ấm dịu phủ lên toàn bộ cảnh quan, kết nối các yếu tố
 * thành một tổng thể hài hòa, tôn vinh nét đẹp 20/10, nhưng với alpha được
 * tính toán chuẩn xác (0.078) để:
 * - Bảo toàn 100% màu vàng bơ đặc trưng của Nhà Văn Hóa (Hội Trường A)
 * - Bảo toàn 100% màu xanh kính hiện đại của Tòa A2
 */
export function createWarmPinkColorGrade(width: number, height: number): Graphics {
  const g = new Graphics();
  g.label = 'WarmPinkColorGrade';

  const minX = -600;
  const maxX = Math.max(width + 600, 4500);
  const totalW = maxX - minX;

  // Lớp tint ấm hồng mỏng nhẹ tinh tế
  g.rect(minX, 0, totalW, height)
    .fill({ color: PINK_THEME_COLORS.colorGradePink, alpha: 0.078 });

  return g;
}
