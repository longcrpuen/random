import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../types';
import type { SeasonThemeId } from '../style/season-themes';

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
 * 4Z-03: BẢNG MÀU BẦU TRỜI & MẶT TRỜI ĐỒNG BỘ THEO 4 MÙA
 */
export const SEASON_SKY_PALETTES: Record<
  SeasonThemeId,
  {
    top: { r: number; g: number; b: number };
    mid: { r: number; g: number; b: number };
    bot: { r: number; g: number; b: number };
    sunOuter: number;
    sunInner: number;
    sunRays: number;
    sunCore: number;
    sunStroke: number;
  }
> = {
  spring: {
    top: { r: 255, g: 214, b: 228 }, // #FFD6E4: Hồng phấn đào dịu
    mid: { r: 255, g: 230, b: 238 }, // #FFE6EE: Hồng kem phấn nhạt
    bot: { r: 255, g: 243, b: 230 }, // #FFF3E6: Kem ấm chân trời
    sunOuter: 0xFFD1DC,
    sunInner: 0xFFE082,
    sunRays: 0xFFE599,
    sunCore: WORLD_COLORS.butter,
    sunStroke: WORLD_COLORS.strokePlum,
  },
  summer: {
    top: { r: 100, g: 181, b: 246 }, // #64B5F6: Xanh da trời trong vắt rực rỡ
    mid: { r: 225, g: 245, b: 254 }, // #E1F5FE: Xanh ngọc lam dịu
    bot: { r: 255, g: 249, b: 196 }, // #FFF9C4: Vàng nắng nhạt chân trời
    sunOuter: 0xFFD54F,
    sunInner: 0xFFCA28,
    sunRays: 0xFFB300,
    sunCore: 0xFFD166,
    sunStroke: WORLD_COLORS.strokePlum,
  },
  autumn: {
    top: { r: 255, g: 183, b: 77 },  // #FFB74D: Hoàng hôn vàng cam mật ong
    mid: { r: 255, g: 224, b: 178 }, // #FFE0B2: Vàng hổ phách nhạt
    bot: { r: 255, g: 243, b: 224 }, // #FFF3E0: Hồng đào ấm chân trời
    sunOuter: 0xFFCC80,
    sunInner: 0xFFB74D,
    sunRays: 0xFFA726,
    sunCore: 0xFFB74D,
    sunStroke: WORLD_COLORS.strokePlum,
  },
  winter: {
    top: { r: 144, g: 202, b: 249 }, // #90CAF9: Xanh băng Bắc Cực
    mid: { r: 227, g: 242, b: 253 }, // #E3F2FD: Pha lê tuyết dịu
    bot: { r: 248, g: 253, b: 255 }, // #F8FDFF: Trắng sương mù chân trời
    sunOuter: 0xBBDEFB,
    sunInner: 0xE1F5FE,
    sunRays: 0xB3E5FC,
    sunCore: 0xE0F7FA,
    sunStroke: WORLD_COLORS.strokePlum,
  },
};

/**
 * 1. BẦU TRỜI GRADIENT ĐỒNG BỘ 4 MÙA (4Z-03)
 * Phủ rộng từ -600 đến ít nhất 4500px, đảm bảo 16:9, 21:9 và 32:9 siêu rộng
 * Hỗ trợ updateSeason() mượt mà khi người dùng đổi mùa.
 */
export function createPinkSkyGradient(
  width: number,
  _height: number,
  horizonY: number,
  initialSeason: SeasonThemeId = 'spring'
): Graphics {
  const g = new Graphics();
  g.label = 'PinkSkyGradient';

  const minX = -600;
  const maxX = Math.max(width + 600, 4500);
  const totalW = maxX - minX;
  const skyH = Math.max(horizonY + 90, 380);
  const steps = 18;

  const redrawSky = (season: SeasonThemeId = 'spring') => {
    g.clear();
    const pal = SEASON_SKY_PALETTES[season] || SEASON_SKY_PALETTES.spring;
    const topColor = pal.top;
    const midColor = pal.mid;
    const botColor = pal.bot;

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
  };

  redrawSky(initialSeason);
  (g as Graphics & { updateSeason?: typeof redrawSky }).updateSeason = redrawSky;

  return g;
}

/**
 * 2. MẶT TRỜI HOẠT HÌNH (ANIMATED SUN) ĐỒNG BỘ 4 MÙA (4Z-03)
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
  updateSeason?: (season: SeasonThemeId) => void;
  destroy: () => void;
}

export function createAnimatedSun(
  baseX: number,
  baseY: number,
  initialSeason: SeasonThemeId = 'spring'
): AnimatedSunBundle {
  const container = new Container();
  container.label = 'AnimatedSun';
  container.x = baseX;
  container.y = baseY;

  const corona = new Graphics();
  corona.label = 'SunCorona';
  container.addChild(corona);

  const rays = new Graphics();
  rays.label = 'SunRays';
  container.addChild(rays);

  const core = new Graphics();
  core.label = 'SunCore';
  container.addChild(core);

  const numRays = 12;
  const rayOuterR = 52;
  const rayInnerR = 34;

  const renderSunElements = (season: SeasonThemeId = 'spring') => {
    const pal = SEASON_SKY_PALETTES[season] || SEASON_SKY_PALETTES.spring;

    // 1. Quầng hào quang ngoài (Corona)
    corona.clear();
    corona.circle(0, 0, 58).fill({ color: pal.sunOuter, alpha: 0.38 });
    corona.circle(0, 0, 45).fill({ color: pal.sunInner, alpha: 0.48 });

    // 2. Vành tia sáng tỏa xung quanh (Sun Rays)
    rays.clear();
    for (let i = 0; i < numRays; i++) {
      const angle = (i * 2 * Math.PI) / numRays;
      const aLeft = angle - 0.12;
      const aRight = angle + 0.12;
      rays.poly([
        Math.cos(aLeft) * rayInnerR, Math.sin(aLeft) * rayInnerR,
        Math.cos(angle) * rayOuterR, Math.sin(angle) * rayOuterR,
        Math.cos(aRight) * rayInnerR, Math.sin(aRight) * rayInnerR,
      ]).fill({ color: pal.sunRays, alpha: 0.85 });
    }

    // 3. Quả cầu mặt trời trung tâm
    core.clear();
    core.circle(0, 0, 32)
      .fill(pal.sunCore)
      .stroke({ width: 2.5, color: pal.sunStroke });

    // Nụ cười và đôi mắt hí cười cute phong cách StyleKit
    core.moveTo(-13, -3)
      .quadraticCurveTo(-9, -9, -5, -3)
      .stroke({ width: 1.8, color: pal.sunStroke });
    core.moveTo(5, -3)
      .quadraticCurveTo(9, -9, 13, -3)
      .stroke({ width: 1.8, color: pal.sunStroke });
    core.moveTo(-5, 6)
      .quadraticCurveTo(0, 11, 5, 6)
      .stroke({ width: 1.6, color: pal.sunStroke });
    core.circle(-12, 4, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.72 });
    core.circle(12, 4, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.72 });
  };

  renderSunElements(initialSeason);

  let phase = 0;

  const update = (
    delta: number,
    reducedEffects: boolean = false,
    effectsState?: { isDim?: boolean; dimIntensity?: number; tintColor?: number }
  ) => {
    if (effectsState?.isDim) {
      const dim = effectsState.dimIntensity ?? 0.8;
      container.alpha = Math.max(0.28, 1.0 - dim * 0.65);
    } else {
      container.alpha = 1.0;
    }

    if (reducedEffects) return;

    phase += 0.016 * delta;
    container.x = baseX + Math.cos(phase * 0.38) * 18;
    container.y = baseY + Math.sin(phase * 0.72) * 8;

    rays.rotation += 0.0028 * delta;
    const pulse = 1.0 + Math.sin(phase * 1.5) * 0.08;
    rays.scale.set(pulse);
  };

  const destroy = () => {
    container.destroy({ children: true });
  };

  return {
    container,
    corona,
    rays,
    core,
    baseX,
    baseY,
    phase,
    update,
    updateSeason: renderSunElements,
    destroy,
  };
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
