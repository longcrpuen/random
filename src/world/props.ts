import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from './types';

/**
 * Tạo cây xanh vector hoạt hình bo tròn cute
 */
export function createTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };

  // Thân cây
  g.roundRect(-8 * scale, 30 * scale, 16 * scale, 55 * scale, 6 * scale)
    .fill(0xb07246)
    .stroke(stroke);

  // Vài nét vân gỗ
  g.moveTo(-4 * scale, 50 * scale)
    .lineTo(4 * scale, 55 * scale)
    .stroke({ width: 2 * scale, color: WORLD_COLORS.strokePlum });

  // Tán lá tròn bồng bềnh
  g.circle(-22 * scale, 5 * scale, 26 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  g.circle(22 * scale, 5 * scale, 24 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  g.circle(0, -18 * scale, 32 * scale)
    .fill(0xa5eedf)
    .stroke(stroke);

  // Trái cây mọng nhỏ màu đào
  g.circle(-10 * scale, -10 * scale, 5 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  g.circle(14 * scale, -4 * scale, 5 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Cột đèn đường hoạt hình
 */
export function createLampPost(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Cột đèn
  g.roundRect(-4 * scale, -90 * scale, 8 * scale, 120 * scale, 3 * scale)
    .fill(WORLD_COLORS.strokePlum);

  // Đế cột
  g.roundRect(-12 * scale, 24 * scale, 24 * scale, 10 * scale, 4 * scale)
    .fill(WORLD_COLORS.strokePlum);

  // Chao đèn
  g.roundRect(-16 * scale, -105 * scale, 32 * scale, 18 * scale, 8 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Bóng đèn vàng bơ ấm áp
  g.circle(0, -96 * scale, 9 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke({ width: 2 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Thùng rác công viên cute
 */
export function createTrashCan(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Thân thùng rác
  g.roundRect(-14 * scale, -20 * scale, 28 * scale, 36 * scale, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Rãnh trang trí
  g.roundRect(-10 * scale, -14 * scale, 6 * scale, 24 * scale, 2 * scale)
    .fill(0x7bcbc0);
  g.roundRect(4 * scale, -14 * scale, 6 * scale, 24 * scale, 2 * scale)
    .fill(0x7bcbc0);

  // Nắp thùng
  g.roundRect(-17 * scale, -26 * scale, 34 * scale, 8 * scale, 4 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  c.addChild(g);
  return c;
}

/**
 * Xe đạp dựng bên đường
 */
export function createBicycle(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // 2 bánh xe
  g.circle(-26 * scale, 0, 14 * scale)
    .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum })
    .fill(WORLD_COLORS.surfaceCard);

  g.circle(26 * scale, 0, 14 * scale)
    .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum })
    .fill(WORLD_COLORS.surfaceCard);

  // Khung xe màu hồng đào
  g.moveTo(-26 * scale, 0)
    .lineTo(0, -6 * scale)
    .lineTo(16 * scale, -18 * scale)
    .lineTo(26 * scale, 0)
    .stroke({ width: 3.5 * scale, color: WORLD_COLORS.accentPink });

  g.moveTo(0, -6 * scale)
    .lineTo(-8 * scale, -20 * scale) // Cọc yên
    .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum });

  // Yên xe
  g.roundRect(-16 * scale, -24 * scale, 16 * scale, 5 * scale, 3 * scale)
    .fill(WORLD_COLORS.strokePlum);

  // Ghi đông & Giỏ xe
  g.roundRect(14 * scale, -26 * scale, 14 * scale, 12 * scale, 3 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

  c.addChild(g);
  return c;
}

/**
 * Biển báo đường phố hình tròn cute
 */
export function createStreetSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Cột
  g.rect(-3 * scale, -60 * scale, 6 * scale, 80 * scale)
    .fill(WORLD_COLORS.strokePlum);

  // Biển tròn
  g.circle(0, -60 * scale, 18 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Họa tiết trái tim hoặc mũi tên cute
  g.circle(-4 * scale, -63 * scale, 4 * scale).fill(WORLD_COLORS.accentLotus);
  g.circle(4 * scale, -63 * scale, 4 * scale).fill(WORLD_COLORS.accentLotus);
  g.moveTo(-8 * scale, -61 * scale)
    .lineTo(0, -53 * scale)
    .lineTo(8 * scale, -61 * scale)
    .fill(WORLD_COLORS.accentLotus);

  c.addChild(g);
  return c;
}

/**
 * Chú mèo nhỏ đang nằm cuộn tròn ngủ
 */
export function createSleepingCat(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2 * scale, color: WORLD_COLORS.strokePlum };

  // Thân mèo tròn
  g.circle(0, 0, 14 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

  // Tai mèo
  g.poly([-12 * scale, -10 * scale, -6 * scale, -18 * scale, -2 * scale, -10 * scale])
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);
  g.poly([2 * scale, -10 * scale, 6 * scale, -18 * scale, 12 * scale, -10 * scale])
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

  // Đuôi vắt qua mình
  g.arc(10 * scale, 2 * scale, 10 * scale, 0, Math.PI, false)
    .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum });

  // Mắt nhắm tít vui vẻ ^_^
  g.arc(-5 * scale, -2 * scale, 3 * scale, Math.PI, 0, false)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  g.arc(5 * scale, -2 * scale, 3 * scale, Math.PI, 0, false)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Chú chó con tai cụp dễ thương
 */
export function createCuteDog(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2 * scale, color: WORLD_COLORS.strokePlum };

  // Thân chó
  g.roundRect(-16 * scale, -12 * scale, 24 * scale, 18 * scale, 8 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Đầu
  g.circle(10 * scale, -14 * scale, 11 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Tai cụp màu caramel
  g.roundRect(14 * scale, -16 * scale, 7 * scale, 14 * scale, 4 * scale)
    .fill(0xb07246)
    .stroke(stroke);

  // Mắt đen tròn & mũi
  g.circle(13 * scale, -15 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  g.circle(18 * scale, -12 * scale, 2.5 * scale).fill(WORLD_COLORS.strokePlum);

  // Chân
  g.roundRect(-12 * scale, 4 * scale, 6 * scale, 10 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);
  g.roundRect(0, 4 * scale, 6 * scale, 10 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Đuôi vểnh
  g.moveTo(-16 * scale, -4 * scale)
    .lineTo(-24 * scale, -12 * scale)
    .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Cửa tiệm đường phố (tiệm bánh, cà phê hoặc tiệm hoa)
 */
export function createShopBuilding(
  theme: 'bakery' | 'cafe' | 'flowers',
  width: number = 180,
  height: number = 200
): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3, color: WORLD_COLORS.strokePlum };

  const wallColor = theme === 'bakery' ? 0xfff0ea : theme === 'cafe' ? 0xffe8d6 : 0xe8f8f5;
  const awningColor =
    theme === 'bakery'
      ? WORLD_COLORS.accentPink
      : theme === 'cafe'
      ? WORLD_COLORS.butter
      : WORLD_COLORS.mint;

  // Thân nhà
  g.roundRect(0, 0, width, height, 12).fill(wallColor).stroke(stroke);

  // Cửa kính lớn vòm tròn
  g.roundRect(24, 70, width - 48, height - 70, 8)
    .fill(0xffffff)
    .stroke(stroke);

  // Khung chia cửa kính
  g.moveTo(width / 2, 70).lineTo(width / 2, height).stroke({ width: 2, color: WORLD_COLORS.strokePlum });

  // Mái hiên lượn sóng sọc hoạt hình
  const awningH = 38;
  g.roundRect(-6, 26, width + 12, awningH, 6)
    .fill(awningColor)
    .stroke(stroke);

  // Các dải sọc trắng trên mái hiên
  const stripes = 6;
  const stripeW = (width + 12) / stripes;
  for (let i = 0; i < stripes; i += 2) {
    g.roundRect(-6 + i * stripeW, 26, stripeW, awningH, 2).fill(0xffffff);
  }
  // Viền lại mép dưới mái hiên
  g.roundRect(-6, 26, width + 12, awningH, 6).stroke(stroke);

  // Biển hiệu tiệm
  g.roundRect(width / 2 - 40, -14, 80, 28, 8)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Đèn treo nhỏ
  g.circle(16, 16, 5).fill(WORLD_COLORS.butter).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
  g.circle(width - 16, 16, 5).fill(WORLD_COLORS.butter).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Đám mây trôi bầu trời
 */
export function createCloud(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  g.circle(-20 * scale, 0, 18 * scale).fill(0xffffff).stroke(stroke);
  g.circle(0, -10 * scale, 24 * scale).fill(0xffffff).stroke(stroke);
  g.circle(24 * scale, -2 * scale, 18 * scale).fill(0xffffff).stroke(stroke);
  g.roundRect(-30 * scale, 6 * scale, 64 * scale, 14 * scale, 7 * scale).fill(0xffffff);
  g.moveTo(-32 * scale, 12 * scale).lineTo(34 * scale, 12 * scale).stroke(stroke);

  c.addChild(g);
  return c;
}
