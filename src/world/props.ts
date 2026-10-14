import { Container, Graphics, Text, TextStyle } from 'pixi.js';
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

/**
 * Ghế đá sân trường NEU
 */
export function createStoneBench(scale: number = 1, inscription: string = 'NEU 1956'): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // 2 Chân ghế đá uốn cong hoạt hình
  g.roundRect(-24 * scale, 12 * scale, 10 * scale, 16 * scale, 4 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);
  g.roundRect(14 * scale, 12 * scale, 10 * scale, 16 * scale, 4 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Mặt ghế đá bo tròn
  g.roundRect(-34 * scale, 4 * scale, 68 * scale, 12 * scale, 5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Tựa lưng ghế đá
  g.roundRect(-32 * scale, -18 * scale, 64 * scale, 20 * scale, 5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Thanh đỡ tựa lưng
  g.roundRect(-22 * scale, 0, 8 * scale, 6 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  g.roundRect(14 * scale, 0, 8 * scale, 6 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);

  c.addChild(g);

  // Chữ khắc trên lưng ghế "NEU 1956"
  if (inscription) {
    const text = new Text({
      text: inscription,
      style: new TextStyle({
        fontFamily: 'Baloo 2, cursive, sans-serif',
        fontSize: 8.5 * scale,
        fontWeight: '700',
        fill: WORLD_COLORS.textSubtle,
        align: 'center',
      }),
    });
    text.anchor.set(0.5, 0.5);
    text.y = -8 * scale;
    c.addChild(text);
  }

  return c;
}

/**
 * Cây hoa phượng vĩ đỏ rực rỡ sân trường NEU
 */
export function createPhoenixTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };

  // Thân cây phượng cổ thụ nâu ấm
  g.roundRect(-10 * scale, 25 * scale, 20 * scale, 65 * scale, 7 * scale)
    .fill(0x8c5332)
    .stroke(stroke);

  // Nhánh cây vươn sang hai bên
  g.moveTo(-6 * scale, 45 * scale)
    .quadraticCurveTo(-22 * scale, 30 * scale, -32 * scale, 15 * scale)
    .stroke({ width: 5 * scale, color: 0x8c5332 });
  g.moveTo(6 * scale, 40 * scale)
    .quadraticCurveTo(24 * scale, 25 * scale, 34 * scale, 10 * scale)
    .stroke({ width: 5 * scale, color: 0x8c5332 });

  // Tán lá xanh tươi mát (lá phượng mịn)
  g.circle(-28 * scale, 5 * scale, 26 * scale).fill(WORLD_COLORS.mint).stroke(stroke);
  g.circle(28 * scale, 2 * scale, 28 * scale).fill(WORLD_COLORS.mint).stroke(stroke);
  g.circle(0, -22 * scale, 35 * scale).fill(0x80dfd0).stroke(stroke);

  // Chùm hoa phượng vĩ đỏ rực rỡ (màu dangerSoft #E63946 và hồng đào)
  const drawFlowerCluster = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(WORLD_COLORS.dangerSoft).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
    g.circle(x - 3 * scale, y - 2 * scale, r * 0.45).fill(WORLD_COLORS.butter);
  };

  drawFlowerCluster(-18 * scale, -15 * scale, 9 * scale);
  drawFlowerCluster(16 * scale, -12 * scale, 10 * scale);
  drawFlowerCluster(-32 * scale, -2 * scale, 8 * scale);
  drawFlowerCluster(32 * scale, -4 * scale, 9 * scale);
  drawFlowerCluster(0, -32 * scale, 11 * scale);
  drawFlowerCluster(-8 * scale, 12 * scale, 7 * scale);
  drawFlowerCluster(12 * scale, 14 * scale, 8 * scale);

  // Cánh hoa phượng rơi lấm tấm dưới gốc cây
  g.circle(-14 * scale, 86 * scale, 2.5 * scale).fill(WORLD_COLORS.dangerSoft);
  g.circle(16 * scale, 88 * scale, 3 * scale).fill(WORLD_COLORS.dangerSoft);
  g.circle(26 * scale, 85 * scale, 2 * scale).fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);
  return c;
}

/**
 * Cây bàng lá tròn tán tầng trường học
 */
export function createTerminaliaTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };

  // Thân bàng thẳng khỏe
  g.roundRect(-8 * scale, 20 * scale, 16 * scale, 70 * scale, 6 * scale)
    .fill(0x7c493a)
    .stroke(stroke);

  // Tầng 3 (dưới cùng, rộng nhất)
  g.ellipse(0, 32 * scale, 48 * scale, 16 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Tầng 2 (ở giữa, vừa)
  g.ellipse(0, 2 * scale, 40 * scale, 14 * scale)
    .fill(0x8fe2d5)
    .stroke(stroke);

  // Tầng 1 (trên ngọn, nhỏ xinh)
  g.ellipse(0, -26 * scale, 30 * scale, 12 * scale)
    .fill(0xa5eedf)
    .stroke(stroke);

  // Quả bàng nhỏ màu vàng bơ
  g.circle(-16 * scale, 34 * scale, 3.5 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1 * scale, color: WORLD_COLORS.strokePlum });
  g.circle(18 * scale, 34 * scale, 3.5 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1 * scale, color: WORLD_COLORS.strokePlum });
  g.circle(12 * scale, 4 * scale, 3 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);
  return c;
}

/**
 * Cây cọ bên hồ Tòa A2
 */
export function createPalmTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Thân cọ mảnh mai uốn nhẹ
  g.moveTo(-4 * scale, 65 * scale)
    .quadraticCurveTo(-10 * scale, 20 * scale, -2 * scale, -20 * scale)
    .lineTo(4 * scale, -20 * scale)
    .quadraticCurveTo(-2 * scale, 20 * scale, 4 * scale, 65 * scale)
    .closePath()
    .fill(0x996644)
    .stroke(stroke);

  // Các nấc sọc trên thân cọ
  for (let y = 50; y > -15; y -= 12) {
    g.moveTo(-6 * scale, y * scale)
      .lineTo(3 * scale, y * scale)
      .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  }

  // Tán lá cọ xoè tròn rẻ quạt
  const frondAngles = [-130, -95, -60, -25, 10, 45, 80];
  for (const ang of frondAngles) {
    const rad = (ang * Math.PI) / 180;
    const fx = Math.cos(rad) * 32 * scale;
    const fy = -20 * scale + Math.sin(rad) * 26 * scale;
    g.moveTo(0, -20 * scale)
      .quadraticCurveTo(fx * 0.5, fy - 8 * scale, fx, fy)
      .stroke({ width: 3 * scale, color: WORLD_COLORS.strokePlum });
    g.circle(fx, fy, 4 * scale).fill(WORLD_COLORS.mint).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  }

  c.addChild(g);
  return c;
}

/**
 * Xe đẩy trà đá / bánh mì que vỉa hè
 */
export function createTeaStand(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Bánh xe đẩy
  g.circle(-18 * scale, 18 * scale, 10 * scale)
    .stroke(stroke)
    .fill(WORLD_COLORS.surfaceCard);
  g.circle(18 * scale, 18 * scale, 10 * scale)
    .stroke(stroke)
    .fill(WORLD_COLORS.surfaceCard);

  // Thùng xe gỗ ấm
  g.roundRect(-28 * scale, -8 * scale, 56 * scale, 24 * scale, 5 * scale)
    .fill(0xb07246)
    .stroke(stroke);

  // Tủ kính đựng bánh mì que
  g.roundRect(-24 * scale, -32 * scale, 48 * scale, 24 * scale, 4 * scale)
    .fill(0xffffff)
    .stroke(stroke);

  // 3 ổ bánh mì que vàng ươm
  g.roundRect(-18 * scale, -24 * scale, 10 * scale, 16 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  g.roundRect(-4 * scale, -24 * scale, 10 * scale, 16 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  g.roundRect(10 * scale, -24 * scale, 10 * scale, 16 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  // Dù che nắng sọc hồng đào & kem
  g.roundRect(-2 * scale, -62 * scale, 4 * scale, 30 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  g.poly([
    -36 * scale, -48 * scale,
    0, -66 * scale,
    36 * scale, -48 * scale
  ]).fill(WORLD_COLORS.accentPink).stroke(stroke);

  // Bình trà đá / phích nước nhỏ trên mặt bàn
  g.roundRect(16 * scale, -16 * scale, 7 * scale, 10 * scale, 2 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);

  // Biển hiệu chữ "BÁNH MÌ QUE"
  const sign = new Text({
    text: 'BÁNH MÌ QUE',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 7 * scale,
      fontWeight: '800',
      fill: 0xffffff,
    }),
  });
  sign.anchor.set(0.5, 0.5);
  sign.y = 4 * scale;
  c.addChild(sign);

  return c;
}

/**
 * Biển trạm xe buýt 207 Giải Phóng
 */
export function createBusStopSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Cột biển
  g.rect(-3 * scale, -65 * scale, 6 * scale, 85 * scale).fill(WORLD_COLORS.strokePlum);

  // Biển chữ nhật vàng bơ
  g.roundRect(-30 * scale, -72 * scale, 60 * scale, 32 * scale, 6 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

  // Dải đỏ trang trí phía trên biển
  g.roundRect(-28 * scale, -70 * scale, 56 * scale, 8 * scale, 3 * scale).fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);

  // Chữ trên biển xe buýt
  const busLabel = new Text({
    text: 'XE BUÝT',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 6.5 * scale,
      fontWeight: '800',
      fill: 0xffffff,
    }),
  });
  busLabel.anchor.set(0.5, 0.5);
  busLabel.y = -66 * scale;
  c.addChild(busLabel);

  const stopName = new Text({
    text: '207 GIẢI PHÓNG',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 7.5 * scale,
      fontWeight: '800',
      fill: WORLD_COLORS.strokePlum,
    }),
  });
  stopName.anchor.set(0.5, 0.5);
  stopName.y = -50 * scale;
  c.addChild(stopName);

  return c;
}

/**
 * Biển quán nước Stanford Phố Vọng
 */
export function createStanfordSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };

  // Cột gỗ
  g.rect(-3 * scale, -50 * scale, 6 * scale, 65 * scale).fill(0x7c493a).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  // Biển hiệu gỗ bo tròn
  g.roundRect(-42 * scale, -54 * scale, 84 * scale, 26 * scale, 7 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Cốc trà đá cute kế bên
  g.circle(-28 * scale, -41 * scale, 5 * scale).fill(WORLD_COLORS.butter).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  c.addChild(g);

  const text = new Text({
    text: 'Stanford Phố Vọng',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 8.5 * scale,
      fontWeight: '700',
      fill: WORLD_COLORS.strokePlum,
    }),
  });
  text.anchor.set(0.5, 0.5);
  text.x = 6 * scale;
  text.y = -41 * scale;
  c.addChild(text);

  return c;
}

/**
 * Xe buýt cute chạy ngang đường Giải Phóng
 */
export function createCuteBus(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };

  // Thân xe buýt bo tròn dạng bánh mì (dài 130px, cao 62px)
  // Phần dưới màu xanh bạc hà (mint)
  g.roundRect(-65 * scale, -12 * scale, 130 * scale, 34 * scale, 8 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Phần trên màu vàng bơ / kem
  g.roundRect(-65 * scale, -38 * scale, 130 * scale, 28 * scale, 12 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

  // Nối liền và che viền giữa
  g.rect(-63 * scale, -14 * scale, 126 * scale, 6 * scale).fill(WORLD_COLORS.butter);

  // Dải phân cách mận đậm ở giữa
  g.moveTo(-65 * scale, -10 * scale)
    .lineTo(65 * scale, -10 * scale)
    .stroke({ width: 2.5 * scale, color: WORLD_COLORS.strokePlum });

  // Cửa kính xe (4 cửa sổ bo tròn)
  const winW = 20 * scale;
  const winH = 16 * scale;
  const winY = -30 * scale;
  for (let i = 0; i < 4; i++) {
    const wx = (-48 + i * 26) * scale;
    g.roundRect(wx, winY, winW, winH, 4 * scale)
      .fill(0xdcf8f4)
      .stroke({ width: 2 * scale, color: WORLD_COLORS.strokePlum });
  }

  // Đầu xe: Đèn pha mắt tròn cute
  g.circle(60 * scale, 4 * scale, 5 * scale).fill(WORLD_COLORS.butter).stroke({ width: 2 * scale, color: WORLD_COLORS.strokePlum });
  // Đèn hậu đỏ
  g.roundRect(-65 * scale, 2 * scale, 4 * scale, 7 * scale, 2 * scale).fill(WORLD_COLORS.dangerSoft);

  // 2 Bánh xe buýt to tròn
  const drawWheel = (wx: number) => {
    // Lốp mận đậm
    g.circle(wx, 22 * scale, 11 * scale).fill(WORLD_COLORS.strokePlum);
    // Vành vàng bơ
    g.circle(wx, 22 * scale, 6 * scale).fill(WORLD_COLORS.butter);
    // Trục giữa
    g.circle(wx, 22 * scale, 2.5 * scale).fill(WORLD_COLORS.strokePlum);
  };
  drawWheel(-36 * scale);
  drawWheel(36 * scale);

  c.addChild(g);

  // Biển tuyến xe "207 GIẢI PHÓNG" trên nóc trước
  const routeBox = new Graphics();
  routeBox
    .roundRect(20 * scale, -46 * scale, 42 * scale, 10 * scale, 3 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  c.addChild(routeBox);

  const routeText = new Text({
    text: '207 NEU',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 6 * scale,
      fontWeight: '800',
      fill: 0xffffff,
    }),
  });
  routeText.anchor.set(0.5, 0.5);
  routeText.x = 41 * scale;
  routeText.y = -41 * scale;
  c.addChild(routeText);

  // Hành khách vẫy tay ở cửa sổ số 2
  const student = new Graphics();
  // Đầu
  student.circle(-22 * scale, -24 * scale, 4.5 * scale).fill(WORLD_COLORS.skinWarm).stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  // Tóc
  student.arc(-22 * scale, -25 * scale, 4.5 * scale, Math.PI, 0, false).fill(WORLD_COLORS.hairBlackPlum);
  // Bàn tay vẫy
  student.circle(-15 * scale, -22 * scale, 2.5 * scale).fill(WORLD_COLORS.skinWarm).stroke({ width: 1 * scale, color: WORLD_COLORS.strokePlum });
  c.addChild(student);

  return c;
}

export interface BackpackStudentOptions {
  scale?: number;
  gender?: 'nam' | 'nu';
  shirtColor?: number;
  backpackColor?: number;
  holding?: 'book' | 'milktea' | 'none';
}

/**
 * Sinh viên NEU đeo balo làm người qua đường
 */
export function createBackpackStudent(opts: BackpackStudentOptions = {}): Container {
  const scale = opts.scale ?? 1;
  const gender = opts.gender ?? 'nu';
  const shirtColor = opts.shirtColor ?? (gender === 'nu' ? WORLD_COLORS.accentPink : WORLD_COLORS.mint);
  const backpackColor = opts.backpackColor ?? (gender === 'nu' ? WORLD_COLORS.accentLotus : WORLD_COLORS.butter);
  const holding = opts.holding ?? (gender === 'nu' ? 'milktea' : 'book');

  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.2 * scale, color: WORLD_COLORS.strokePlum };

  // Balo sau lưng
  g.roundRect(-16 * scale, -28 * scale, 12 * scale, 20 * scale, 5 * scale)
    .fill(backpackColor)
    .stroke(stroke);
  // Túi nhỏ balo
  g.roundRect(-18 * scale, -20 * scale, 5 * scale, 10 * scale, 2 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });

  // Hai chân
  g.roundRect(-6 * scale, -2 * scale, 5 * scale, 18 * scale, 2.5 * scale)
    .fill(gender === 'nu' ? WORLD_COLORS.skinWarm : 0x562b46)
    .stroke(stroke);
  g.roundRect(2 * scale, -2 * scale, 5 * scale, 18 * scale, 2.5 * scale)
    .fill(gender === 'nu' ? WORLD_COLORS.skinWarm : 0x562b46)
    .stroke(stroke);

  // Giày
  g.roundRect(-8 * scale, 13 * scale, 8 * scale, 5 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  g.roundRect(2 * scale, 13 * scale, 8 * scale, 5 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);

  // Váy (nếu nữ) hoặc quần (nếu nam)
  if (gender === 'nu') {
    g.poly([
      -8 * scale, -10 * scale,
      8 * scale, -10 * scale,
      12 * scale, 2 * scale,
      -12 * scale, 2 * scale,
    ]).fill(WORLD_COLORS.surfaceCard).stroke(stroke);
  }

  // Thân áo
  g.roundRect(-8 * scale, -28 * scale, 16 * scale, 20 * scale, 5 * scale)
    .fill(shirtColor)
    .stroke(stroke);

  // Đầu
  g.circle(0, -36 * scale, 12 * scale)
    .fill(WORLD_COLORS.skinWarm)
    .stroke(stroke);

  // Tóc
  if (gender === 'nu') {
    // Tóc buộc củ tỏi hoặc đuôi ngựa
    g.circle(0, -42 * scale, 13 * scale).fill(WORLD_COLORS.hairBlackPlum);
    g.circle(-10 * scale, -44 * scale, 5 * scale).fill(WORLD_COLORS.hairBlackPlum); // búi tóc
  } else {
    // Tóc ngắn nam
    g.roundRect(-12 * scale, -47 * scale, 24 * scale, 12 * scale, 5 * scale).fill(WORLD_COLORS.hairBrown);
  }

  // Mắt nhắm cười ^_^ hoặc tròn
  g.circle(3 * scale, -36 * scale, 1.8 * scale).fill(WORLD_COLORS.strokePlum);
  g.circle(8 * scale, -36 * scale, 1.8 * scale).fill(WORLD_COLORS.strokePlum);
  // Má hồng
  g.circle(3 * scale, -32 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(9 * scale, -32 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);

  // Tay và đồ vật trên tay
  if (holding === 'milktea') {
    // Cốc trà sữa
    g.roundRect(8 * scale, -22 * scale, 8 * scale, 12 * scale, 2 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
    // Ống hút
    g.moveTo(12 * scale, -26 * scale).lineTo(12 * scale, -22 * scale).stroke({ width: 2 * scale, color: WORLD_COLORS.accentLotus });
  } else if (holding === 'book') {
    // Quyển sách giáo trình NEU
    g.roundRect(6 * scale, -24 * scale, 12 * scale, 14 * scale, 2 * scale)
      .fill(WORLD_COLORS.mint)
      .stroke({ width: 1.5 * scale, color: WORLD_COLORS.strokePlum });
  }

  c.addChild(g);
  return c;
}

