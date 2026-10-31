import { Container, Graphics } from 'pixi.js';
import type { SeasonThemeId } from '../style/season-themes';
import { SeasonThemeManager } from '../style/season-themes';
import { WORLD_COLORS } from '../types';

/**
 * 4Z-04: ĐẠO CỤ MÙA ĐẶC TRƯNG TRÊN PHỐ & VỈA HÈ
 * - Mùa Đông: 2-3 Người Tuyết NPC (SnowmanNPC) trên vỉa hè, vẫy tay cành cây, chiều sâu Y-sort
 * - Mùa Thu: Đống lá rụng (FallenLeafPiles) tương tác tung lá khi nhân vật đi qua
 * - Mùa Hạ: Ô dù che nắng bãi biển & thùng dừa tươi / trà đá ướp lạnh (SummerCoolerProp)
 * - Mùa Xuân: Thảm cánh hoa đào rơi quanh gốc cây & bướm lượn
 */

export interface SeasonalPropEntity extends Container {
  update?: (time: number, characters?: { x: number; y: number }[]) => void;
  getFootY?: () => number;
}

/**
 * Tạo Người Tuyết NPC (SnowmanNPC)
 */
export function createSnowmanNPC(scale: number = 1.0, variant: 0 | 1 | 2 = 0): SeasonalPropEntity {
  const c = new Container() as SeasonalPropEntity;
  c.label = `SnowmanNPC_${variant}`;
  const s = scale;

  // Bóng đổ dưới chân
  const shadowG = new Graphics();
  shadowG.ellipse(0, 16 * s, 20 * s, 6 * s).fill({ color: WORLD_COLORS.strokePlum, alpha: 0.22 });
  c.addChild(shadowG);

  // Thân dưới (quả cầu tuyết to)
  const bodyG = new Graphics();
  bodyG
    .circle(0, 0, 18 * s)
    .fill(0xffffff)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.8 * s });
  // Mảng bóng xanh băng ở góc dưới thân
  bodyG.ellipse(3 * s, 6 * s, 13 * s, 9 * s).fill({ color: 0xd0e6ff, alpha: 0.65 });
  // 3 cúc áo bằng than đen
  bodyG
    .circle(0, -6 * s, 2 * s)
    .circle(1 * s, 0 * s, 2.2 * s)
    .circle(0.5 * s, 7 * s, 2 * s)
    .fill(WORLD_COLORS.strokePlum);
  c.addChild(bodyG);

  // Cánh tay cành cây (2 bên)
  const leftArm = new Graphics();
  leftArm
    .moveTo(-16 * s, -4 * s)
    .lineTo(-30 * s, -14 * s)
    .moveTo(-24 * s, -9 * s)
    .lineTo(-27 * s, -20 * s)
    .stroke({ color: 0x5d4037, width: 2.6 * s, cap: 'round' });
  c.addChild(leftArm);

  const rightArm = new Graphics();
  rightArm
    .moveTo(16 * s, -4 * s)
    .lineTo(30 * s, -12 * s)
    .moveTo(24 * s, -8 * s)
    .lineTo(29 * s, -18 * s)
    .stroke({ color: 0x5d4037, width: 2.6 * s, cap: 'round' });
  c.addChild(rightArm);

  // Khăn len quàng cổ
  const scarfColors = [0xe53935, 0x00acc1, 0xfb8c00];
  const scarfColor = scarfColors[variant] || 0xe53935;
  const scarfG = new Graphics();
  // Vòng quàng quanh cổ
  scarfG
    .roundRect(-13 * s, -18 * s, 26 * s, 8 * s, 4 * s)
    .fill(scarfColor)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
  // Vạt khăn rủ xuống
  scarfG
    .roundRect(2 * s, -14 * s, 8 * s, 16 * s, 3 * s)
    .fill(scarfColor)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
  // Viền tua rua khăn
  scarfG
    .moveTo(2 * s, 2 * s)
    .lineTo(10 * s, 2 * s)
    .stroke({ color: 0xffffff, width: 2 * s });
  c.addChild(scarfG);

  // Đầu người tuyết (quả cầu tuyết nhỏ)
  const headContainer = new Container();
  headContainer.y = -26 * s;
  c.addChild(headContainer);

  const headG = new Graphics();
  headG
    .circle(0, 0, 13 * s)
    .fill(0xffffff)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.6 * s });
  // Bóng xanh băng nhẹ trên má dưới
  headG.ellipse(2 * s, 4 * s, 9 * s, 6 * s).fill({ color: 0xd0e6ff, alpha: 0.5 });
  // Mắt than đen & ánh sáng long lanh
  headG
    .circle(-4.5 * s, -2.5 * s, 2.2 * s)
    .circle(4.5 * s, -2.5 * s, 2.2 * s)
    .fill(WORLD_COLORS.strokePlum);
  headG
    .circle(-5.2 * s, -3.2 * s, 0.8 * s)
    .circle(3.8 * s, -3.2 * s, 0.8 * s)
    .fill(0xffffff);
  // Má hồng cam
  headG
    .circle(-7.5 * s, 2 * s, 2.5 * s)
    .circle(7.5 * s, 2 * s, 2.5 * s)
    .fill({ color: 0xffab91, alpha: 0.75 });
  // Mũi cà rốt cam chĩa sang phải
  headG
    .moveTo(0, -0.5 * s)
    .lineTo(9 * s, 1.5 * s)
    .lineTo(0, 3.5 * s)
    .closePath()
    .fill(0xff6f00)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.8 * s });
  // Nụ cười bằng 4 hòn than nhỏ
  headG
    .circle(-4 * s, 6 * s, 1.2 * s)
    .circle(-1.5 * s, 7.5 * s, 1.2 * s)
    .circle(1.5 * s, 7.5 * s, 1.2 * s)
    .circle(4 * s, 6 * s, 1.2 * s)
    .fill(WORLD_COLORS.strokePlum);
  headContainer.addChild(headG);

  // Mũ (Variant 0: Mũ xô kẽm; Variant 1: Mũ len quả chuông; Variant 2: Mũ phớt ấm)
  const hatG = new Graphics();
  if (variant === 0) {
    // Xô kẽm úp ngược
    hatG
      .moveTo(-10 * s, -10 * s)
      .lineTo(10 * s, -10 * s)
      .lineTo(7 * s, -22 * s)
      .lineTo(-7 * s, -22 * s)
      .closePath()
      .fill(0x90a4ae)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
    // Quai xô
    hatG
      .moveTo(-8 * s, -12 * s)
      .quadraticCurveTo(-14 * s, -16 * s, -10 * s, -20 * s)
      .stroke({ color: 0x546e7a, width: 1.8 * s });
  } else if (variant === 1) {
    // Mũ len len ấm có quả bông
    hatG
      .roundRect(-11 * s, -14 * s, 22 * s, 6 * s, 3 * s)
      .fill(0xd32f2f)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
    hatG
      .arc(0, -14 * s, 10 * s, Math.PI, 0)
      .fill(0xd32f2f)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
    // Quả pom-pom tròn trắng
    hatG
      .circle(0, -25 * s, 4.5 * s)
      .fill(0xffffff)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
  } else {
    // Mũ phớt xanh lá đậm
    hatG
      .ellipse(0, -10 * s, 15 * s, 4.5 * s)
      .fill(0x2e7d32)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
    hatG
      .roundRect(-8 * s, -22 * s, 16 * s, 13 * s, 2 * s)
      .fill(0x2e7d32)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
    hatG
      .roundRect(-8 * s, -14 * s, 16 * s, 3.5 * s, 1 * s)
      .fill(0xffd54f);
  }
  headContainer.addChild(hatG);

  c.getFootY = () => c.y + 16 * s;

  c.update = (time: number) => {
    // Vẫy tay nhẹ nhàng theo nhịp gió
    const wave = Math.sin(time * 2.2 + variant * 1.5) * 0.16;
    rightArm.rotation = wave;
    leftArm.rotation = -wave * 0.7;
    headContainer.rotation = Math.sin(time * 1.6 + variant) * 0.04;
  };

  return c;
}

/**
 * Đống Lá Mùa Thu (FallenLeafPiles) với hiệu ứng tương tác tung lá khi nhân vật đi qua
 */
export interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  scale: number;
  color: number;
  life: number;
  maxLife: number;
}

export function createFallenLeafPiles(scale: number = 1.0): SeasonalPropEntity {
  const c = new Container() as SeasonalPropEntity;
  c.label = 'FallenLeafPiles';
  const s = scale;

  // Vẽ các đốm lá tĩnh trên mặt đất
  const staticLeavesG = new Graphics();
  c.addChild(staticLeavesG);

  const leafColors = [0xd84315, 0xef6c00, 0xf9a825, 0xbf360c, 0xfbc02d];

  const drawLeafShape = (g: Graphics, lx: number, ly: number, size: number, color: number) => {
    g.save();
    g.ellipse(lx, ly, size * 1.2, size * 0.65)
      .fill(color)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.2 * s });
    g.restore();
  };

  // Cụm 8 chiếc lá tĩnh gom thành đống nhỏ
  const pileOffsets = [
    { x: -14 * s, y: 3 * s, sz: 5.5 * s, col: leafColors[0] ?? 0xd84315 },
    { x: -7 * s, y: -2 * s, sz: 6.0 * s, col: leafColors[1] ?? 0xef6c00 },
    { x: 0 * s, y: 4 * s, sz: 6.5 * s, col: leafColors[2] ?? 0xf9a825 },
    { x: 8 * s, y: -1 * s, sz: 5.8 * s, col: leafColors[3] ?? 0xbf360c },
    { x: 13 * s, y: 3 * s, sz: 5.2 * s, col: leafColors[4] ?? 0xfbc02d },
    { x: -3 * s, y: 6 * s, sz: 4.8 * s, col: leafColors[0] ?? 0xd84315 },
    { x: 5 * s, y: 7 * s, sz: 5.0 * s, col: leafColors[2] ?? 0xf9a825 },
  ];

  for (const p of pileOffsets) {
    drawLeafShape(staticLeavesG, p.x, p.y, p.sz, p.col);
  }

  // Layer hạt lá bay khi bị nhân vật đá trúng
  const dynamicLeavesG = new Graphics();
  c.addChild(dynamicLeavesG);

  const particles: LeafParticle[] = [];
  let triggerCooldown = 0;

  c.getFootY = () => c.y + 4 * s;

  c.update = (time: number, characters?: { x: number; y: number }[]) => {
    if (triggerCooldown > 0) triggerCooldown -= 0.016;

    // Kiểm tra khoảng cách với nhân vật đi bộ
    if (characters && triggerCooldown <= 0) {
      for (const char of characters) {
        const dx = char.x - c.x;
        const dy = char.y - c.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 28 * s) {
          // Kích hoạt tung 4 lá bay lên!
          triggerCooldown = 1.2; // 1.2s cooldown
          for (let i = 0; i < 4; i++) {
            const pickedColor = leafColors[Math.floor(Math.random() * leafColors.length)] ?? 0xd84315;
            particles.push({
              x: (Math.random() - 0.5) * 12 * s,
              y: (Math.random() - 0.5) * 6 * s,
              vx: (Math.random() - 0.5) * 2.5 * s,
              vy: -(Math.random() * 2.8 + 2.0) * s,
              rotation: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.25,
              scale: (Math.random() * 0.4 + 0.8) * s,
              color: pickedColor,
              life: 1.0,
              maxLife: 1.0,
            });
          }
          break;
        }
      }
    }

    // Cập nhật các hạt lá bay
    dynamicLeavesG.clear();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (!p) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08 * s; // Trọng lực
      p.vx += Math.sin(time * 3 + i) * 0.06; // Gió
      p.rotation += p.vRot;
      p.life -= 0.022;

      if (p.life <= 0 || p.y > 10 * s) {
        particles.splice(i, 1);
        continue;
      }

      dynamicLeavesG.save();
      dynamicLeavesG
        .ellipse(p.x, p.y, 6 * p.scale, 3.2 * p.scale)
        .fill({ color: p.color, alpha: Math.min(1.0, p.life * 1.5) })
        .stroke({ color: WORLD_COLORS.strokePlum, width: 1.2 * s, alpha: Math.min(1.0, p.life * 1.5) });
      dynamicLeavesG.restore();
    }
  };

  return c;
}

/**
 * Ô Dù Che Nắng & Thùng Dừa Tươi / Trà Đá Mát Lạnh Mùa Hạ (SummerCoolerProp)
 */
export function createSummerCoolerProp(scale: number = 1.0): SeasonalPropEntity {
  const c = new Container() as SeasonalPropEntity;
  c.label = 'SummerCoolerProp';
  const s = scale;

  // Bóng đổ
  const shadowG = new Graphics();
  shadowG.ellipse(0, 18 * s, 34 * s, 8 * s).fill({ color: WORLD_COLORS.strokePlum, alpha: 0.2 });
  c.addChild(shadowG);

  // 1. Ô dù bãi biển che nắng (nghiêng nhẹ)
  const umbrellaG = new Graphics();
  // Cán dù
  umbrellaG
    .moveTo(-16 * s, 16 * s)
    .lineTo(-8 * s, -48 * s)
    .stroke({ color: 0x90a4ae, width: 3.5 * s, cap: 'round' });
  // Tán dù sọc vàng - xanh ngọc
  const uX = -8 * s;
  const uY = -48 * s;
  umbrellaG
    .moveTo(uX - 38 * s, uY + 8 * s)
    .quadraticCurveTo(uX, uY - 26 * s, uX + 38 * s, uY + 8 * s)
    .quadraticCurveTo(uX + 26 * s, uY + 5 * s, uX + 13 * s, uY + 8 * s)
    .quadraticCurveTo(uX, uY + 5 * s, uX - 13 * s, uY + 8 * s)
    .quadraticCurveTo(uX - 26 * s, uY + 5 * s, uX - 38 * s, uY + 8 * s)
    .closePath()
    .fill(0xffd54f)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.8 * s });
  // Sọc xanh ngọc trên tán dù
  umbrellaG
    .moveTo(uX - 13 * s, uY + 8 * s)
    .quadraticCurveTo(uX - 5 * s, uY - 20 * s, uX, uY - 26 * s)
    .quadraticCurveTo(uX + 5 * s, uY - 20 * s, uX + 13 * s, uY + 8 * s)
    .quadraticCurveTo(uX, uY + 5 * s, uX - 13 * s, uY + 8 * s)
    .closePath()
    .fill(0x26a69a)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
  // Đỉnh dù nhọn
  umbrellaG
    .moveTo(uX, uY - 26 * s)
    .lineTo(uX, uY - 32 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.5 * s, cap: 'round' });
  c.addChild(umbrellaG);

  // 2. Thùng xốp ướp lạnh
  const coolerG = new Graphics();
  // Thùng đá nhựa xanh dương tươi
  coolerG
    .roundRect(4 * s, 0 * s, 26 * s, 17 * s, 3.5 * s)
    .fill(0x29b6f6)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.4 * s });
  // Nắp thùng mở hé
  coolerG
    .roundRect(2 * s, -4 * s, 30 * s, 6 * s, 2.5 * s)
    .fill(0xffffff)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
  // Mấy viên đá trong suốt trong thùng
  coolerG
    .roundRect(6 * s, 3 * s, 6 * s, 6 * s, 1.5 * s)
    .roundRect(14 * s, 2 * s, 7 * s, 7 * s, 1.5 * s)
    .roundRect(22 * s, 4 * s, 6 * s, 6 * s, 1.5 * s)
    .fill({ color: 0xe1f5fe, alpha: 0.9 })
    .stroke({ color: 0x81d4fa, width: 1.2 * s });

  // Quả dừa tươi xanh có cắm ống hút sọc đỏ
  coolerG
    .circle(10 * s, -1 * s, 6.5 * s)
    .fill(0x66bb6a)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
  // Ống hút
  coolerG
    .moveTo(10 * s, -3 * s)
    .lineTo(13 * s, -12 * s)
    .lineTo(16 * s, -11 * s)
    .stroke({ color: 0xe53935, width: 2 * s, cap: 'round' });

  // Bình trà đá khổng lồ bên cạnh
  coolerG
    .roundRect(33 * s, -2 * s, 12 * s, 19 * s, 3 * s)
    .fill({ color: 0xffb74d, alpha: 0.85 })
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.2 * s });
  // Nắp bình trà đá đỏ
  coolerG
    .roundRect(31 * s, -6 * s, 16 * s, 5 * s, 2 * s)
    .fill(0xd32f2f)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2 * s });
  // Vòi nước bình trà
  coolerG
    .moveTo(33 * s, 11 * s)
    .lineTo(30 * s, 11 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.5 * s });

  c.addChild(coolerG);

  c.getFootY = () => c.y + 17 * s;

  c.update = (time: number) => {
    // Tán dù đung đưa cực nhẹ trong gió biển hè
    umbrellaG.rotation = Math.sin(time * 1.8) * 0.025;
  };

  return c;
}

/**
 * Thảm Cánh Hoa & Bướm Vờn Mùa Xuân (SpringPetalsAndButterflies)
 */
export function createSpringPetalsAndButterflies(scale: number = 1.0): SeasonalPropEntity {
  const c = new Container() as SeasonalPropEntity;
  c.label = 'SpringPetalsAndButterflies';
  const s = scale;

  // Thảm cánh hoa đào rụng quanh gốc
  const carpetG = new Graphics();
  const petalColors = [0xff8fab, 0xffb3c6, 0xffc2d1, 0xffe5ec];
  for (let i = 0; i < 9; i++) {
    const px = (Math.random() - 0.5) * 36 * s;
    const py = (Math.random() - 0.5) * 12 * s;
    carpetG
      .ellipse(px, py, 4.5 * s, 2.4 * s)
      .fill(petalColors[i % petalColors.length])
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.1 * s });
  }
  c.addChild(carpetG);

  // Đôi bướm nhỏ bay lượn
  const b1 = new Graphics();
  const b2 = new Graphics();
  c.addChild(b1, b2);

  const drawButterfly = (g: Graphics, wingFlap: number, color: number) => {
    g.clear();
    const w = 5 * s * Math.cos(wingFlap);
    // Cánh trái & cánh phải
    g.ellipse(-3 * s, -3 * s, Math.abs(w), 4 * s).fill(color);
    g.ellipse(3 * s, -3 * s, Math.abs(w), 4 * s).fill(color);
    // Thân bướm
    g.ellipse(0, -3 * s, 1.2 * s, 3.5 * s).fill(WORLD_COLORS.strokePlum);
  };

  c.getFootY = () => c.y + 6 * s;

  c.update = (time: number) => {
    const flap1 = time * 14;
    const flap2 = time * 16 + 1.2;
    drawButterfly(b1, flap1, 0xff8fab);
    drawButterfly(b2, flap2, 0xff758f);

    b1.x = Math.sin(time * 1.5) * 18 * s;
    b1.y = -18 * s + Math.cos(time * 2.2) * 8 * s;

    b2.x = 12 * s + Math.cos(time * 1.8) * 16 * s;
    b2.y = -26 * s + Math.sin(time * 2.5) * 9 * s;
  };

  return c;
}

/**
 * Quản lý tập hợp Đạo Cụ 4 Mùa trên Scene
 */
export class SeasonalSidewalkController {
  public winterProps: SeasonalPropEntity[] = [];
  public autumnProps: SeasonalPropEntity[] = [];
  public summerProps: SeasonalPropEntity[] = [];
  public springProps: SeasonalPropEntity[] = [];
  private currentSeason: SeasonThemeId = 'spring';

  constructor(
    parentContainer: Container,
    stageWidth: number,
    plazaTopY: number,
    promenadeH: number,
    assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet') => Container
  ) {
    this.currentSeason = SeasonThemeManager.getSeason();

    // 1. MÙA ĐÔNG: 3 Người tuyết NPC
    const snowman1 = createSnowmanNPC(1.0, 0);
    snowman1.x = stageWidth * 0.22;
    snowman1.y = plazaTopY + promenadeH - 8;
    assignEntity(snowman1, snowman1.getFootY || (() => snowman1.y), 'prop');

    const snowman2 = createSnowmanNPC(0.88, 1);
    snowman2.x = stageWidth * 0.77;
    snowman2.y = plazaTopY + promenadeH - 12;
    assignEntity(snowman2, snowman2.getFootY || (() => snowman2.y), 'prop');

    const snowman3 = createSnowmanNPC(0.82, 2);
    snowman3.x = stageWidth * 0.47;
    snowman3.y = plazaTopY + 28;
    assignEntity(snowman3, snowman3.getFootY || (() => snowman3.y), 'prop');

    this.winterProps = [snowman1, snowman2, snowman3];

    // 2. MÙA THU: 4 đống lá rụng tương tác
    const leafPile1 = createFallenLeafPiles(1.0);
    leafPile1.x = 55;
    leafPile1.y = plazaTopY + 22;
    assignEntity(leafPile1, leafPile1.getFootY || (() => leafPile1.y), 'prop');

    const leafPile2 = createFallenLeafPiles(1.1);
    leafPile2.x = stageWidth * 0.38;
    leafPile2.y = plazaTopY + promenadeH - 16;
    assignEntity(leafPile2, leafPile2.getFootY || (() => leafPile2.y), 'prop');

    const leafPile3 = createFallenLeafPiles(0.95);
    leafPile3.x = stageWidth * 0.68;
    leafPile3.y = plazaTopY + promenadeH - 14;
    assignEntity(leafPile3, leafPile3.getFootY || (() => leafPile3.y), 'prop');

    const leafPile4 = createFallenLeafPiles(1.05);
    leafPile4.x = stageWidth - 75;
    leafPile4.y = plazaTopY + 24;
    assignEntity(leafPile4, leafPile4.getFootY || (() => leafPile4.y), 'prop');

    this.autumnProps = [leafPile1, leafPile2, leafPile3, leafPile4];

    // 3. MÙA HẠ: Ô dù & Thùng trà đá / dừa mát lạnh
    const summerCooler = createSummerCoolerProp(1.0);
    summerCooler.x = stageWidth * 0.81;
    summerCooler.y = plazaTopY + promenadeH - 18;
    assignEntity(summerCooler, summerCooler.getFootY || (() => summerCooler.y), 'prop');

    this.summerProps = [summerCooler];

    // 4. MÙA XUÂN: Thảm hoa & Bướm lượn
    const springDrift1 = createSpringPetalsAndButterflies(1.0);
    springDrift1.x = 55;
    springDrift1.y = plazaTopY + 20;
    assignEntity(springDrift1, springDrift1.getFootY || (() => springDrift1.y), 'prop');

    const springDrift2 = createSpringPetalsAndButterflies(1.0);
    springDrift2.x = stageWidth * 0.42;
    springDrift2.y = plazaTopY + 22;
    assignEntity(springDrift2, springDrift2.getFootY || (() => springDrift2.y), 'prop');

    this.springProps = [springDrift1, springDrift2];

    // Thêm toàn bộ vào parentContainer (charactersContainer để Y-sort tự nhiên)
    const allProps = [
      ...this.winterProps,
      ...this.autumnProps,
      ...this.summerProps,
      ...this.springProps,
    ];
    for (const p of allProps) {
      parentContainer.addChild(p);
    }

    this.applySeasonVisibility(this.currentSeason);
  }

  public updateSeason(season: SeasonThemeId): void {
    this.currentSeason = season;
    this.applySeasonVisibility(season);
  }

  private applySeasonVisibility(season: SeasonThemeId): void {
    for (const p of this.winterProps) {
      p.visible = season === 'winter';
    }
    for (const p of this.autumnProps) {
      p.visible = season === 'autumn';
    }
    for (const p of this.summerProps) {
      p.visible = season === 'summer';
    }
    for (const p of this.springProps) {
      p.visible = season === 'spring';
    }
  }

  public update(time: number, characters?: { x: number; y: number }[]): void {
    if (this.currentSeason === 'winter') {
      for (const p of this.winterProps) p.update?.(time, characters);
    } else if (this.currentSeason === 'autumn') {
      for (const p of this.autumnProps) p.update?.(time, characters);
    } else if (this.currentSeason === 'summer') {
      for (const p of this.summerProps) p.update?.(time, characters);
    } else if (this.currentSeason === 'spring') {
      for (const p of this.springProps) p.update?.(time, characters);
    }
  }

  public destroy(): void {
    const allProps = [
      ...this.winterProps,
      ...this.autumnProps,
      ...this.summerProps,
      ...this.springProps,
    ];
    for (const p of allProps) {
      p.destroy({ children: true });
    }
    this.winterProps = [];
    this.autumnProps = [];
    this.summerProps = [];
    this.springProps = [];
  }
}
