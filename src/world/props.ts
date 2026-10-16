import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from './types';
import { StyleKit, STROKE_COLOR, strokeFor } from './style/stylekit';
import { createAutoFitText } from './scene/backdrop/text-autofit';

/**
 * PROPS — VẬT THỂ CẢNH QUAN ĐỒNG BỘ STYLEKIT (PHASE 3f)
 * 
 * - 100% nét viền mận chín #6B3A5B (StyleKit.STROKE_COLOR)
 * - Mối nối và đầu nét luôn bo tròn (join: 'round', cap: 'round')
 * - Auto-fit text chuẩn xác cho mọi nhãn chữ, hỗ trợ tiếng Việt có dấu
 * - Tông màu ấm áp, dễ thương cùng tỷ lệ với nhân vật và tri ân phụ nữ
 */

/**
 * 1. CÂY XANH ĐƯỜNG PHỐ BO TRÒN CUTE
 */
export function createTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 120 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân cây nâu thống nhất theo E2
  g.roundRect(-9 * scale, 28 * scale, 18 * scale, 56 * scale, 7 * scale)
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // Vân gỗ chi tiết trong
  g.moveTo(-4 * scale, 48 * scale)
    .lineTo(4 * scale, 53 * scale)
    .stroke(inner);
  g.moveTo(-3 * scale, 62 * scale)
    .lineTo(3 * scale, 66 * scale)
    .stroke(inner);

  // Tán lá tròn bồng bềnh 3 sắc hồng từ token: hồng phấn, hồng đào, hồng cánh sen (E2)
  g.circle(-22 * scale, 4 * scale, 26 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  g.circle(22 * scale, 4 * scale, 24 * scale)
    .fill(WORLD_COLORS.coralHover)
    .stroke(outer);

  g.circle(0, -18 * scale, 32 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  // Hoa nhỏ điểm xuyết nhụy vàng bơ (thay cho quả đỏ theo E2)
  g.circle(-10 * scale, -10 * scale, 5.5 * scale)
    .fill(WORLD_COLORS.accentLotus)
    .stroke(inner);
  g.circle(-10 * scale, -10 * scale, 2.2 * scale)
    .fill(WORLD_COLORS.butter);

  g.circle(14 * scale, -4 * scale, 5.5 * scale)
    .fill(WORLD_COLORS.accentLotus)
    .stroke(inner);
  g.circle(14 * scale, -4 * scale, 2.2 * scale)
    .fill(WORLD_COLORS.butter);

  g.circle(2 * scale, 8 * scale, 4.5 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(inner);
  g.circle(2 * scale, 8 * scale, 1.8 * scale)
    .fill(WORLD_COLORS.butter);

  c.addChild(g);
  return c;
}

/**
 * 2. CỘT ĐÈN ĐƯỜNG HOẠT HÌNH
 */
export function createLampPost(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 135 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân cột đèn màu mận sẫm
  g.roundRect(-4 * scale, -92 * scale, 8 * scale, 122 * scale, 4 * scale)
    .fill(STROKE_COLOR);

  // Đế cột bo tròn
  g.roundRect(-13 * scale, 22 * scale, 26 * scale, 12 * scale, 5 * scale)
    .fill(STROKE_COLOR);
  g.roundRect(-11 * scale, 24 * scale, 22 * scale, 4 * scale, 2 * scale)
    .fill(0x8a4a75);

  // Cần uốn cong đỉnh cột đèn
  g.moveTo(0, -88 * scale)
    .quadraticCurveTo(0, -106 * scale, 12 * scale, -106 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  // Chao đèn vòm tròn kem ấm
  g.roundRect(-4 * scale, -112 * scale, 34 * scale, 16 * scale, 7 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Bóng đèn vàng bơ ấm áp
  g.circle(13 * scale, -98 * scale, 9.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  // Quầng sáng ấm áp tỏa nhẹ quanh bóng
  g.circle(13 * scale, -98 * scale, 15 * scale)
    .fill({ color: WORLD_COLORS.butter, alpha: 0.22 });

  // Nơ ruy băng hồng nhỏ thắt trên thân cột (Điểm xuyết tri ân 20/10)
  g.circle(-6 * scale, -40 * scale, 3.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(6 * scale, -40 * scale, 3.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(0, -40 * scale, 2.5 * scale).fill(WORLD_COLORS.accentLotus);

  c.addChild(g);
  return c;
}

/**
 * 3. THÙNG RÁC CÔNG VIÊN CUTE
 */
export function createTrashCan(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 42 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân thùng rác xanh bạc hà mát mắt
  g.roundRect(-15 * scale, -20 * scale, 30 * scale, 38 * scale, 7 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Rãnh trang trí bên trong
  g.roundRect(-10 * scale, -13 * scale, 6 * scale, 24 * scale, 2.5 * scale)
    .fill(0x7bcbc0);
  g.roundRect(4 * scale, -13 * scale, 6 * scale, 24 * scale, 2.5 * scale)
    .fill(0x7bcbc0);

  // Biểu tượng mầm cây / tái chế xanh trên thân thùng
  g.circle(0, -2 * scale, 4 * scale).fill(WORLD_COLORS.surfaceCard).stroke(inner);

  // Nắp thùng màu kem viền mận bo tròn
  g.roundRect(-18 * scale, -27 * scale, 36 * scale, 9 * scale, 4.5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  c.addChild(g);
  return c;
}

/**
 * 4. XE ĐẠP DỰNG BÊN ĐƯỜNG VỚI GIỎ HOA HỒNG
 */
export function createBicycle(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 45 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // 2 Bánh xe viền mận, vành kem
  g.circle(-26 * scale, 0, 14 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);
  g.circle(26 * scale, 0, 14 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Nan hoa
  g.moveTo(-26 * scale, -14 * scale).lineTo(-26 * scale, 14 * scale).stroke(inner);
  g.moveTo(-40 * scale, 0).lineTo(-12 * scale, 0).stroke(inner);
  g.moveTo(26 * scale, -14 * scale).lineTo(26 * scale, 14 * scale).stroke(inner);
  g.moveTo(12 * scale, 0).lineTo(40 * scale, 0).stroke(inner);

  // Khung xe màu hồng đào pastel
  const frameStroke = { ...outer, color: WORLD_COLORS.accentPink, width: outer.width! + 0.8 * scale };
  g.moveTo(-26 * scale, 0)
    .lineTo(0, -6 * scale)
    .lineTo(16 * scale, -18 * scale)
    .lineTo(26 * scale, 0)
    .stroke(frameStroke);

  g.moveTo(0, -6 * scale)
    .lineTo(-8 * scale, -21 * scale)
    .stroke(outer);

  // Yên xe màu mận
  g.roundRect(-16 * scale, -25 * scale, 16 * scale, 5.5 * scale, 3 * scale)
    .fill(STROKE_COLOR);

  // Ghi đông & Giỏ xe đầy hoa hồng
  g.roundRect(14 * scale, -26 * scale, 15 * scale, 12 * scale, 3.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Hoa hồng nhỏ xinh trong giỏ xe (Tri ân phụ nữ)
  g.circle(18 * scale, -28 * scale, 4 * scale).fill(WORLD_COLORS.accentPink).stroke(inner);
  g.circle(24 * scale, -29 * scale, 3.5 * scale).fill(WORLD_COLORS.dangerSoft).stroke(inner);
  g.circle(21 * scale, -32 * scale, 3 * scale).fill(WORLD_COLORS.accentLotus);

  c.addChild(g);
  return c;
}

/**
 * 5. BIỂN BÁO ĐƯỜNG PHỐ HÌNH TRÒN CUTE
 */
export function createStreetSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 80 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Cột biển mận sẫm
  g.rect(-3.5 * scale, -60 * scale, 7 * scale, 82 * scale).fill(STROKE_COLOR);

  // Biển tròn kem
  g.circle(0, -60 * scale, 19 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Trái tim hồng dễ thương giữa biển
  g.circle(-4.5 * scale, -64 * scale, 4.5 * scale).fill(WORLD_COLORS.accentLotus);
  g.circle(4.5 * scale, -64 * scale, 4.5 * scale).fill(WORLD_COLORS.accentLotus);
  g.moveTo(-9 * scale, -62 * scale)
    .lineTo(0, -52 * scale)
    .lineTo(9 * scale, -62 * scale)
    .fill(WORLD_COLORS.accentLotus);

  // Viền trái tim
  g.circle(-4.5 * scale, -64 * scale, 4.5 * scale).stroke(inner);
  g.circle(4.5 * scale, -64 * scale, 4.5 * scale).stroke(inner);

  c.addChild(g);
  return c;
}

/**
 * 6. CHÚ MÈO NHỎ NẰM CUỘN TRÒN NGỦ
 */
export function createSleepingCat(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 25 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân mèo vàng bơ tròn trịa
  g.circle(0, 0, 15 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Tai mèo
  g.poly([-12 * scale, -9 * scale, -6 * scale, -19 * scale, -2 * scale, -9 * scale])
    .fill(WORLD_COLORS.butter)
    .stroke(outer);
  g.poly([2 * scale, -9 * scale, 6 * scale, -19 * scale, 12 * scale, -9 * scale])
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Đuôi mèo uốn cong
  g.arc(10 * scale, 2 * scale, 10 * scale, 0, Math.PI, false)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  // Mắt nhắm tít vui vẻ ^_^
  g.arc(-5 * scale, -2 * scale, 3.2 * scale, Math.PI, 0, false).stroke(inner);
  g.arc(5 * scale, -2 * scale, 3.2 * scale, Math.PI, 0, false).stroke(inner);

  // Má hồng đào
  g.circle(-7 * scale, 2 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(7 * scale, 2 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);

  c.addChild(g);
  return c;
}

/**
 * 7. CHÚ CHÓ CON TAI CỤP DỄ THƯƠNG
 */
export function createCuteDog(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 30 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân chó
  g.roundRect(-16 * scale, -12 * scale, 25 * scale, 19 * scale, 8 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Đầu chó
  g.circle(10 * scale, -14 * scale, 11.5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Tai cụp màu caramel
  g.roundRect(14 * scale, -16 * scale, 8 * scale, 15 * scale, 4 * scale)
    .fill(0xb07246)
    .stroke(outer);

  // Mắt và mũi
  g.circle(13 * scale, -15 * scale, 2 * scale).fill(STROKE_COLOR);
  g.circle(18 * scale, -12 * scale, 2.5 * scale).fill(STROKE_COLOR);

  // Vòng cổ hồng đào cute
  g.roundRect(4 * scale, -4 * scale, 12 * scale, 3.5 * scale, 1.5 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(inner);

  // Chân
  g.roundRect(-12 * scale, 5 * scale, 6 * scale, 10 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);
  g.roundRect(0, 5 * scale, 6 * scale, 10 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Đuôi vểnh
  g.moveTo(-16 * scale, -4 * scale)
    .lineTo(-24 * scale, -13 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  c.addChild(g);
  return c;
}

/**
 * 8. CỬA TIỆM ĐƯỜNG PHỐ (TIỆM BÁNH, CÀ PHÊ HOẶC TIỆM HOA)
 */
export function createShopBuilding(
  theme: 'bakery' | 'cafe' | 'flowers',
  width: number = 180,
  height: number = 200
): Container {
  const c = new Container();
  const g = new Graphics();
  const outer = StyleKit.getOuterStrokeOptions(height);
  const inner = StyleKit.getInnerStrokeOptions(height);

  const wallColor = theme === 'bakery' ? 0xfff0ea : theme === 'cafe' ? 0xffe8d6 : 0xe8f8f5;
  const awningColor =
    theme === 'bakery'
      ? WORLD_COLORS.accentPink
      : theme === 'cafe'
      ? WORLD_COLORS.butter
      : WORLD_COLORS.mint;

  // Thân nhà bo tròn
  g.roundRect(0, 0, width, height, 14)
    .fill(wallColor)
    .stroke(outer);

  // Cửa kính lớn vòm tròn
  g.roundRect(24, 70, width - 48, height - 70, 9)
    .fill(0xffffff)
    .stroke(outer);

  // Khung chia cửa kính
  g.moveTo(width / 2, 70).lineTo(width / 2, height).stroke(inner);

  // Mái hiên sọc bo cong cute
  const awningH = 38;
  g.roundRect(-6, 26, width + 12, awningH, 7)
    .fill(awningColor)
    .stroke(outer);

  // Sọc trắng trên mái hiên
  const stripes = 6;
  const stripeW = (width + 12) / stripes;
  for (let i = 0; i < stripes; i += 2) {
    g.roundRect(-6 + i * stripeW, 26, stripeW, awningH, 3).fill(0xffffff);
  }
  g.roundRect(-6, 26, width + 12, awningH, 7).stroke(outer);

  // Biển hiệu tiệm
  const signW = 86;
  const signH = 28;
  const signX = width / 2 - signW / 2;
  const signY = -14;

  g.roundRect(signX, signY, signW, signH, 8)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Đèn treo nhỏ 2 bên
  g.circle(16, 16, 5.5).fill(WORLD_COLORS.butter).stroke(inner);
  g.circle(width - 16, 16, 5.5).fill(WORLD_COLORS.butter).stroke(inner);

  // Điểm xuyết hoa ở bậc cửa nếu là tiệm hoa
  if (theme === 'flowers') {
    g.circle(16, height - 12, 6).fill(WORLD_COLORS.accentPink).stroke(inner);
    g.circle(28, height - 10, 5).fill(WORLD_COLORS.accentLotus).stroke(inner);
    g.circle(width - 20, height - 12, 6).fill(WORLD_COLORS.butter).stroke(inner);
  }

  c.addChild(g);

  // Tên tiệm bằng Auto-Fit Text
  const signTitle =
    theme === 'bakery'
      ? 'TIỆM BÁNH'
      : theme === 'cafe'
      ? 'CÀ PHÊ'
      : 'TIỆM HOA';

  const signText = createAutoFitText(signTitle, {
    maxWidth: signW - 12,
    maxHeight: signH - 8,
    initialFontSize: 11,
    fill: STROKE_COLOR,
    fontWeight: '800',
  });
  signText.x = width / 2;
  signText.y = signY + signH / 2;
  c.addChild(signText);

  return c;
}

/**
 * 9. ĐÁM MÂY TRÔI BẦU TRỜI
 */
export function createCloud(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 50 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);

  g.circle(-20 * scale, 0, 18 * scale).fill(0xffffff).stroke(outer);
  g.circle(0, -10 * scale, 24 * scale).fill(0xffffff).stroke(outer);
  g.circle(24 * scale, -2 * scale, 18 * scale).fill(0xffffff).stroke(outer);
  g.roundRect(-30 * scale, 6 * scale, 64 * scale, 14 * scale, 7 * scale).fill(0xffffff);
  g.moveTo(-32 * scale, 12 * scale).lineTo(34 * scale, 12 * scale).stroke(outer);

  c.addChild(g);
  return c;
}

/**
 * 10. GHẾ ĐÁ SÂN TRƯỜNG NEU (CÓ TEXT AUTO-FIT)
 */
export function createStoneBench(scale: number = 1, inscription: string = 'NEU 1956'): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 48 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // 2 Chân ghế đá uốn cong bo tròn
  g.roundRect(-24 * scale, 12 * scale, 11 * scale, 17 * scale, 4.5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);
  g.roundRect(13 * scale, 12 * scale, 11 * scale, 17 * scale, 4.5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Mặt ghế đá bo tròn êm ái
  g.roundRect(-35 * scale, 4 * scale, 70 * scale, 13 * scale, 5.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Tựa lưng ghế đá
  const backW = 66 * scale;
  const backH = 21 * scale;
  const backX = -backW / 2;
  const backY = -19 * scale;

  g.roundRect(backX, backY, backW, backH, 5.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Khớp đỡ tựa lưng mận sẫm
  g.roundRect(-23 * scale, 0, 8 * scale, 6 * scale, 2 * scale).fill(STROKE_COLOR).stroke(inner);
  g.roundRect(15 * scale, 0, 8 * scale, 6 * scale, 2 * scale).fill(STROKE_COLOR).stroke(inner);

  c.addChild(g);

  // Chữ khắc trên lưng ghế bằng Text Auto-Fit căn giữa hoàn hảo
  if (inscription) {
    const benchText = createAutoFitText(inscription, {
      maxWidth: backW - 12 * scale,
      maxHeight: backH - 6 * scale,
      initialFontSize: 8.5 * scale,
      minFontSize: 5 * scale,
      fill: WORLD_COLORS.textSubtle,
      fontWeight: '700',
    });
    benchText.x = 0;
    benchText.y = Math.round(backY + backH / 2);
    c.addChild(benchText);
  }

  return c;
}

/**
 * 11. CÂY HOA PHƯỢNG VĨ ĐỎ RỰC RỠ
 */
export function createPhoenixTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 130 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân phượng nâu thống nhất theo E2
  g.roundRect(-10 * scale, 24 * scale, 20 * scale, 66 * scale, 7.5 * scale)
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // Cành nhánh uốn lượn sang 2 bên
  g.moveTo(-6 * scale, 44 * scale)
    .quadraticCurveTo(-22 * scale, 30 * scale, -32 * scale, 15 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1.2 * scale });

  g.moveTo(6 * scale, 40 * scale)
    .quadraticCurveTo(24 * scale, 25 * scale, 34 * scale, 10 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1.2 * scale });

  // Tán lá 3 sắc hồng từ token theo E2
  g.circle(-28 * scale, 5 * scale, 26 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);
  g.circle(28 * scale, 2 * scale, 28 * scale).fill(WORLD_COLORS.coralHover).stroke(outer);
  g.circle(0, -22 * scale, 35 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);

  // Chùm hoa hồng cánh sen nhụy vàng bơ (thay hoa đỏ theo E2)
  const drawFlowerCluster = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(WORLD_COLORS.accentLotus).stroke(inner);
    g.circle(x - 3 * scale, y - 2 * scale, r * 0.45).fill(WORLD_COLORS.butter);
  };

  drawFlowerCluster(-18 * scale, -15 * scale, 9 * scale);
  drawFlowerCluster(16 * scale, -12 * scale, 10 * scale);
  drawFlowerCluster(-32 * scale, -2 * scale, 8 * scale);
  drawFlowerCluster(32 * scale, -4 * scale, 9 * scale);
  drawFlowerCluster(0, -32 * scale, 11 * scale);
  drawFlowerCluster(-8 * scale, 12 * scale, 7 * scale);
  drawFlowerCluster(12 * scale, 14 * scale, 8 * scale);

  // Cánh hoa rơi lấm tấm dưới gốc (hồng sen & hồng phấn theo E2)
  g.circle(-14 * scale, 86 * scale, 2.5 * scale).fill(WORLD_COLORS.accentLotus);
  g.circle(16 * scale, 88 * scale, 3 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(26 * scale, 85 * scale, 2 * scale).fill(WORLD_COLORS.accentLotus);

  c.addChild(g);
  return c;
}

/**
 * 12. CÂY BÀNG LÁ TRÒN TÁN TẦNG
 */
export function createTerminaliaTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 125 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân bàng nâu thống nhất theo E2
  g.roundRect(-8 * scale, 20 * scale, 16 * scale, 72 * scale, 6.5 * scale)
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // 3 Tầng tán lá bàng: 3 sắc hồng từ token theo E2
  g.ellipse(0, 32 * scale, 48 * scale, 16 * scale).fill(WORLD_COLORS.accentLotus).stroke(outer);
  g.ellipse(0, 2 * scale, 40 * scale, 14 * scale).fill(WORLD_COLORS.coralHover).stroke(outer);
  g.ellipse(0, -26 * scale, 30 * scale, 12 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);

  // Quả bàng nhỏ vàng bơ
  g.circle(-16 * scale, 34 * scale, 3.5 * scale).fill(WORLD_COLORS.butter).stroke(inner);
  g.circle(18 * scale, 34 * scale, 3.5 * scale).fill(WORLD_COLORS.butter).stroke(inner);
  g.circle(12 * scale, 4 * scale, 3 * scale).fill(WORLD_COLORS.butter).stroke(inner);

  c.addChild(g);
  return c;
}

/**
 * 13. CÂY CỌ VEN HỒ TOÀ A2
 */
export function createPalmTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 110 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân cọ nâu thống nhất theo E2
  g.moveTo(-4.5 * scale, 66 * scale)
    .quadraticCurveTo(-11 * scale, 20 * scale, -2 * scale, -20 * scale)
    .lineTo(4 * scale, -20 * scale)
    .quadraticCurveTo(-2 * scale, 20 * scale, 4.5 * scale, 66 * scale)
    .closePath()
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // Nấc sọc thân cọ
  for (let y = 50; y > -15; y -= 12) {
    g.moveTo(-6 * scale, y * scale)
      .lineTo(3 * scale, y * scale)
      .stroke(inner);
  }

  // Tán lá cọ xoè quạt (sắc bạc hà nhạt mintFresh theo E2)
  const frondAngles = [-130, -95, -60, -25, 10, 45, 80];
  for (const ang of frondAngles) {
    const rad = (ang * Math.PI) / 180;
    const fx = Math.cos(rad) * 33 * scale;
    const fy = -20 * scale + Math.sin(rad) * 27 * scale;
    g.moveTo(0, -20 * scale)
      .quadraticCurveTo(fx * 0.5, fy - 8 * scale, fx, fy)
      .stroke({ ...outer, width: strokeFor(h, false) + 0.6 * scale });
    g.circle(fx, fy, 4.5 * scale).fill(WORLD_COLORS.mintFresh).stroke(inner);
  }

  c.addChild(g);
  return c;
}

/**
 * 14. XE ĐẨY TRÀ ĐÁ / BÁNH MÌ QUE VỚI BÓ HOA HỒNG TRI ÂN 20/10
 */
export function createTeaStand(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 95 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // 2 Bánh xe đẩy to tròn
  g.circle(-18 * scale, 18 * scale, 10.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);
  g.circle(18 * scale, 18 * scale, 10.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Thùng xe gỗ nâu ấm
  const bodyW = 58 * scale;
  const bodyH = 25 * scale;
  const bodyX = -bodyW / 2;
  const bodyY = -8 * scale;

  g.roundRect(bodyX, bodyY, bodyW, bodyH, 5.5 * scale)
    .fill(0xb07246)
    .stroke(outer);

  // Tủ kính đựng bánh mì que
  g.roundRect(-24 * scale, -33 * scale, 48 * scale, 25 * scale, 4.5 * scale)
    .fill(0xffffff)
    .stroke(outer);

  // 3 Ổ bánh mì que vàng ươm
  g.roundRect(-18 * scale, -25 * scale, 10 * scale, 16 * scale, 4 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  g.roundRect(-4 * scale, -25 * scale, 10 * scale, 16 * scale, 4 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  g.roundRect(10 * scale, -25 * scale, 10 * scale, 16 * scale, 4 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  // Cán và dù che nắng sọc hồng đào & kem
  g.roundRect(-2 * scale, -64 * scale, 4 * scale, 32 * scale, 2 * scale).fill(STROKE_COLOR);
  g.poly([
    -37 * scale, -48 * scale,
    0, -68 * scale,
    37 * scale, -48 * scale
  ])
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  // Bình trà đá / phích nước nhỏ trên mặt bàn
  g.roundRect(16 * scale, -17 * scale, 7.5 * scale, 10 * scale, 2.5 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(inner);

  // --- BÓ HOA HỒNG TƯƠI TRI ÂN 20/10 ĐẶT TRÊN XE ĐẨY ---
  // Bình/giỏ cắm hoa màu kem bên cạnh tủ bánh
  g.roundRect(-28 * scale, -20 * scale, 10 * scale, 14 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);
  // 3 Bông hoa hồng nở rộ sắc đỏ thắm & hồng phấn
  g.circle(-26 * scale, -25 * scale, 4.5 * scale).fill(WORLD_COLORS.dangerSoft).stroke(inner);
  g.circle(-21 * scale, -27 * scale, 4.5 * scale).fill(WORLD_COLORS.accentPink).stroke(inner);
  g.circle(-23 * scale, -22 * scale, 4 * scale).fill(WORLD_COLORS.accentLotus).stroke(inner);
  // Nơ thắt nhỏ xinh
  g.circle(-23 * scale, -16 * scale, 2 * scale).fill(WORLD_COLORS.butter);

  c.addChild(g);

  // Biển hiệu "BÁNH MÌ QUE" dùng Auto-Fit Text
  const signText = createAutoFitText('BÁNH MÌ QUE', {
    maxWidth: bodyW - 10 * scale,
    maxHeight: 14 * scale,
    initialFontSize: 8 * scale,
    minFontSize: 5 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  signText.x = 0;
  signText.y = Math.round(bodyY + bodyH / 2);
  c.addChild(signText);

  return c;
}

/**
 * 15. BIỂN TRẠM XE BUÝT "207 GIẢI PHÓNG" (TEXT AUTO-FIT)
 */
export function createBusStopSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 85 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);

  // Cột biển
  g.rect(-3.5 * scale, -66 * scale, 7 * scale, 86 * scale).fill(STROKE_COLOR);

  // Biển chữ nhật vàng bơ bo tròn
  const boxW = 64 * scale;
  const boxH = 34 * scale;
  const boxX = -boxW / 2;
  const boxY = -74 * scale;

  g.roundRect(boxX, boxY, boxW, boxH, 6.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Dải đỏ trang trí phía trên biển
  const redH = 10 * scale;
  g.roundRect(boxX + 2 * scale, boxY + 2 * scale, boxW - 4 * scale, redH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);

  // Chữ "XE BUÝT" auto-fit trên nền đỏ
  const busLabel = createAutoFitText('XE BUÝT', {
    maxWidth: boxW - 12 * scale,
    maxHeight: redH - 2 * scale,
    initialFontSize: 7 * scale,
    minFontSize: 5 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  busLabel.x = 0;
  busLabel.y = Math.round(boxY + 2 * scale + redH / 2);
  c.addChild(busLabel);

  // Chữ "207 GIẢI PHÓNG" auto-fit trên nền vàng bơ
  const stopName = createAutoFitText('207 GIẢI PHÓNG', {
    maxWidth: boxW - 10 * scale,
    maxHeight: (boxH - redH) - 6 * scale,
    initialFontSize: 8 * scale,
    minFontSize: 5 * scale,
    fill: STROKE_COLOR,
    fontWeight: '800',
  });
  stopName.x = 0;
  stopName.y = Math.round(boxY + redH + (boxH - redH) / 2);
  c.addChild(stopName);

  return c;
}

/**
 * 16. BIỂN QUÁN NƯỚC "STANFORD PHỐ VỌNG" (TEXT AUTO-FIT)
 */
export function createStanfordSign(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 70 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Cột gỗ
  g.rect(-3.5 * scale, -52 * scale, 7 * scale, 68 * scale)
    .fill(0x7c493a)
    .stroke(inner);

  // Biển hiệu gỗ bo tròn
  const signW = 90 * scale;
  const signH = 28 * scale;
  const signX = -signW / 2;
  const signY = -56 * scale;

  g.roundRect(signX, signY, signW, signH, 7.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Cốc trà đá cute kế bên
  g.circle(signX + 10 * scale, signY + signH / 2, 5.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  c.addChild(g);

  // Chữ "Stanford Phố Vọng" căn chỉnh auto-fit hoàn hảo
  const signText = createAutoFitText('Stanford Phố Vọng', {
    maxWidth: signW - 24 * scale,
    maxHeight: signH - 8 * scale,
    initialFontSize: 9 * scale,
    minFontSize: 5 * scale,
    fill: STROKE_COLOR,
    fontWeight: '700',
  });
  signText.x = 5 * scale;
  signText.y = signY + signH / 2;
  c.addChild(signText);

  return c;
}

export const BUS_LAYERS = [
  'wheelsBack',    // 1. Bánh xe sau thân (trục sau)
  'body',          // 2. Thân xe mint & butter, dải phân cách, cản xe, hốc bánh
  'interior',      // 3. Nội thất cabin, hành khách sinh viên vẫy tay (có window mask)
  'glass',         // 4. Cửa kính 4 ô bo tròn có highlight phản quang
  'wheelsFront',   // 5. Bánh xe trước thân (trục trước)
  'roofSign',      // 6. Biển tuyến xe "207 NEU" trên nóc trước (khung biển)
  'routeText',     // 7. Chữ biển tuyến xe "207 NEU" (Text)
  'details',       // 8. Đèn pha trước, đèn hậu đỏ, gương chiếu hậu
] as const;

export type BusLayerName = (typeof BUS_LAYERS)[number];

export interface CuteBusContainer extends Container {
  busScale: number;
  busLayers: Record<BusLayerName, Container>;
  getLayerBounds: () => Record<string, { x: number; y: number; width: number; height: number }>;
}

/**
 * 17. XE BUÝT CUTE CHẠY NGANG ĐƯỜNG GIẢI PHÓNG (MỐC L1: CHUẨN TẦNG LAYER & CẮT MASK)
 */
export function createCuteBus(scale: number = 1): CuteBusContainer {
  const c = new Container() as CuteBusContainer;
  c.busScale = scale;
  c.label = 'cuteBus';

  const h = 68 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Khởi tạo các tầng layer theo đúng thứ tự quy định
  const wheelsBack = new Container();
  wheelsBack.label = 'wheelsBack';
  const body = new Container();
  body.label = 'body';
  const interior = new Container();
  interior.label = 'interior';
  const glass = new Container();
  glass.label = 'glass';
  const wheelsFront = new Container();
  wheelsFront.label = 'wheelsFront';
  const roofSign = new Container();
  roofSign.label = 'roofSign';
  const details = new Container();
  details.label = 'details';

  c.busLayers = {
    wheelsBack,
    body,
    interior,
    glass,
    wheelsFront,
    roofSign,
    details,
  };

  // 1. LAYER 1: BÁNH XE TRỤC SAU (Wheels Back - Nằm sau thân xe)
  const rearWheelG = new Graphics();
  const rearWx = -36 * scale;
  const wheelY = 16 * scale;
  const wheelR = 10.5 * scale;
  // Hốc lốp tối màu bên trong
  rearWheelG.circle(rearWx, wheelY, wheelR + 1.5 * scale).fill(0x35233e);
  // Lốp cao su mận đen
  rearWheelG.circle(rearWx, wheelY, wheelR).fill(STROKE_COLOR);
  // Vành bánh xe màu vàng bơ
  rearWheelG.circle(rearWx, wheelY, 5.8 * scale).fill(WORLD_COLORS.butter);
  // Trục mâm xe màu mận
  rearWheelG.circle(rearWx, wheelY, 2.4 * scale).fill(STROKE_COLOR);
  wheelsBack.addChild(rearWheelG);

  // 2. LAYER 2: THÂN XE (Body - Mint & Butter, Dải phân cách, Cản xe)
  const bodyG = new Graphics();
  // Thân dưới màu xanh bạc hà (mint): dài 132px, cao 30px (y = -14 đến +16)
  bodyG.roundRect(-66 * scale, -14 * scale, 132 * scale, 30 * scale, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Vòm hốc bánh xe bo tròn (wheel arches) cắt vào mép dưới thân xe
  bodyG.arc(-36 * scale, 16 * scale, 12 * scale, Math.PI, 0, false).stroke(inner);
  bodyG.arc(36 * scale, 16 * scale, 12 * scale, Math.PI, 0, false).stroke(inner);

  // Thân trên màu vàng bơ / kem (butter): dài 132px, cao 26px (y = -38 đến -12)
  bodyG.roundRect(-66 * scale, -38 * scale, 132 * scale, 26 * scale, 12 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Nối liền và che viền giữa
  bodyG.rect(-64 * scale, -14 * scale, 128 * scale, 4 * scale).fill(WORLD_COLORS.butter);

  // Dải phân cách mận đậm ở giữa
  bodyG.moveTo(-66 * scale, -10 * scale)
    .lineTo(66 * scale, -10 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) });

  // Cản trước và cản sau xe mềm mại
  bodyG.roundRect(-68 * scale, 10 * scale, 4 * scale, 5 * scale, 1.5 * scale).fill(STROKE_COLOR);
  bodyG.roundRect(64 * scale, 10 * scale, 4 * scale, 5 * scale, 1.5 * scale).fill(STROKE_COLOR);
  body.addChild(bodyG);

  // 3. LAYER 3: NỘI THẤT CABIN & HÀNH KHÁCH (Interior - Cắt mask theo cửa sổ)
  const winW = 20 * scale;
  const winH = 16 * scale;
  const winY = -30 * scale;
  const passengerWinX = (-48 + 1 * 26) * scale; // Cửa sổ số 2

  // Mask giới hạn nội thất chỉ hiển thị bên trong ô cửa sổ, không bao giờ tràn ra ngoài
  const windowMask = new Graphics();
  windowMask.roundRect(passengerWinX, winY, winW, winH, 4.5 * scale).fill(0xffffff);
  interior.mask = windowMask;
  interior.addChild(windowMask);

  // Hành khách nữ sinh viên vẫy tay ở cửa sổ số 2
  const student = new Graphics();
  const stHeadX = passengerWinX + 8 * scale;
  const stHeadY = winY + 8 * scale;
  // Cổ và vai áo hồng
  student.roundRect(stHeadX - 6 * scale, stHeadY + 3 * scale, 12 * scale, 8 * scale, 3 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(inner);
  // Khuôn mặt dễ thương
  student.circle(stHeadX, stHeadY, 4.6 * scale).fill(WORLD_COLORS.skinWarm).stroke(inner);
  // Tóc mái mận đen
  student.arc(stHeadX, stHeadY - 1 * scale, 4.8 * scale, Math.PI, 0, false).fill(WORLD_COLORS.hairBlackPlum);
  // Má hồng
  student.circle(stHeadX - 2.5 * scale, stHeadY + 1.5 * scale, 1.2 * scale).fill(WORLD_COLORS.accentPink);
  student.circle(stHeadX + 2.5 * scale, stHeadY + 1.5 * scale, 1.2 * scale).fill(WORLD_COLORS.accentPink);
  // Bàn tay vẫy chào
  student.circle(passengerWinX + 15 * scale, winY + 6 * scale, 2.4 * scale)
    .fill(WORLD_COLORS.skinWarm)
    .stroke(inner);
  interior.addChild(student);

  // 4. LAYER 4: CỬA KÍNH 4 Ô BO TRÒN (Glass - Highlight phản quang)
  const glassG = new Graphics();
  for (let i = 0; i < 4; i++) {
    const wx = (-48 + i * 26) * scale;
    // Kính màu aqua trong suốt
    glassG.roundRect(wx, winY, winW, winH, 4.5 * scale)
      .fill({ color: 0xdcf8f4, alpha: 0.68 })
      .stroke(inner);
    // Vệt phản quang ánh sáng trắng chéo góc
    glassG.moveTo(wx + 3 * scale, winY + 12 * scale)
      .lineTo(wx + 10 * scale, winY + 3 * scale)
      .stroke({ color: 0xffffff, width: 1.5 * scale, alpha: 0.55 });
  }
  glass.addChild(glassG);

  // 5. LAYER 5: BÁNH XE TRỤC TRƯỚC (Wheels Front - Nằm trước thân xe)
  const frontWheelG = new Graphics();
  const frontWx = 36 * scale;
  // Hốc lốp tối màu bên trong
  frontWheelG.circle(frontWx, wheelY, wheelR + 1.5 * scale).fill(0x35233e);
  // Lốp cao su mận đen
  frontWheelG.circle(frontWx, wheelY, wheelR).fill(STROKE_COLOR);
  // Vành bánh xe màu vàng bơ
  frontWheelG.circle(frontWx, wheelY, 5.8 * scale).fill(WORLD_COLORS.butter);
  // Trục mâm xe màu mận
  frontWheelG.circle(frontWx, wheelY, 2.4 * scale).fill(STROKE_COLOR);
  wheelsFront.addChild(frontWheelG);

  // 6. LAYER 6: BIỂN TUYẾN XE "207 NEU" TRÊN NÓC TRƯỚC (Roof Sign - Auto-Fit Text)
  const routeW = 44 * scale;
  const routeH = 12 * scale;
  const routeX = 18 * scale;
  const routeY = -46 * scale;

  const routeBox = new Graphics();
  // Chân đế nhỏ gắn biển chắc chắn vào nóc xe
  routeBox.rect(routeX + 6 * scale, -38 * scale, 3 * scale, 4 * scale).fill(STROKE_COLOR);
  routeBox.rect(routeX + routeW - 9 * scale, -38 * scale, 3 * scale, 4 * scale).fill(STROKE_COLOR);
  // Khung biển bo góc màu hồng sen nổi bật
  routeBox.roundRect(routeX, routeY, routeW, routeH, 3.5 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(inner);
  roofSign.addChild(routeBox);

  const routeText = createAutoFitText('207 NEU', {
    maxWidth: routeW - 6 * scale,
    maxHeight: routeH - 2 * scale,
    initialFontSize: 6.5 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  routeText.label = 'routeText';
  routeText.x = Math.round(routeX + routeW / 2);
  routeText.y = Math.round(routeY + routeH / 2);

  // 8. LAYER 8: CHI TIẾT ĐÈN VÀ GƯƠNG CHIẾU HẬU (Details)
  const detailsG = new Graphics();
  // Đèn pha mắt tròn cute gắn ở đầu xe
  detailsG.circle(60 * scale, 4 * scale, 4.8 * scale).fill(WORLD_COLORS.butter).stroke(inner);
  detailsG.circle(59 * scale, 3 * scale, 1.6 * scale).fill(0xffffff); // Ánh sáng lóa đèn
  // Đèn hậu đỏ ở đuôi xe
  detailsG.roundRect(-66 * scale, 2 * scale, 3.5 * scale, 7 * scale, 1.8 * scale).fill(WORLD_COLORS.dangerSoft);

  // Gương chiếu hậu bo tròn gắn gọn ở cột A trước xe, không bị lơ lửng
  const mirrorX = 64 * scale;
  const mirrorY = -22 * scale;
  detailsG.moveTo(mirrorX - 2 * scale, mirrorY)
    .lineTo(mirrorX + 2.5 * scale, mirrorY)
    .stroke({ ...inner, width: 1.5 * scale });
  detailsG.roundRect(mirrorX + 2 * scale, mirrorY - 3.5 * scale, 3.2 * scale, 7 * scale, 1.6 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  detailsG.roundRect(mirrorX + 2.5 * scale, mirrorY - 2.8 * scale, 2 * scale, 5.6 * scale, 1 * scale)
    .fill(0xdcf8f4);
  details.addChild(detailsG);

  c.busLayers = {
    wheelsBack,
    body,
    interior,
    glass,
    wheelsFront,
    roofSign,
    routeText: routeText as unknown as Container,
    details,
  };

  // Thêm lần lượt các lớp vào Container theo đúng thứ tự BUS_LAYERS
  c.addChild(wheelsBack);
  c.addChild(body);
  c.addChild(interior);
  c.addChild(glass);
  c.addChild(wheelsFront);
  c.addChild(roofSign);
  c.addChild(routeText);
  c.addChild(details);

  // Hàm tiện ích đo bounds cho kiểm thử và debug room
  c.getLayerBounds = () => {
    const res: Record<string, { x: number; y: number; width: number; height: number }> = {};
    for (const key of BUS_LAYERS) {
      const layer = c.busLayers[key];
      try {
        const b = layer.getBounds();
        res[key] = { x: Math.round(b.x), y: Math.round(b.y), width: Math.round(b.width), height: Math.round(b.height) };
      } catch {
        // Fallback an toàn cho môi trường Node không có document.createElement('canvas')
        res[key] = { x: -66 * scale, y: -46 * scale, width: 132 * scale, height: 72 * scale };
      }
    }
    return res;
  };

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
 * 18. SINH VIÊN NEU ĐEO BALO ĐI DẠO (ĐỒNG BỘ STYLEKIT)
 */
export function createBackpackStudent(opts: BackpackStudentOptions = {}): Container {
  const scale = opts.scale ?? 1;
  const gender = opts.gender ?? 'nu';
  const shirtColor = opts.shirtColor ?? (gender === 'nu' ? WORLD_COLORS.accentPink : WORLD_COLORS.mint);
  const backpackColor = opts.backpackColor ?? (gender === 'nu' ? WORLD_COLORS.accentLotus : WORLD_COLORS.butter);
  const holding = opts.holding ?? (gender === 'nu' ? 'milktea' : 'book');

  const c = new Container();
  const g = new Graphics();
  const h = 70 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Balo sau lưng
  g.roundRect(-16 * scale, -28 * scale, 12 * scale, 20 * scale, 5 * scale)
    .fill(backpackColor)
    .stroke(outer);
  g.roundRect(-18 * scale, -20 * scale, 5 * scale, 10 * scale, 2.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);

  // Hai chân
  g.roundRect(-6 * scale, -2 * scale, 5 * scale, 18 * scale, 2.5 * scale)
    .fill(gender === 'nu' ? WORLD_COLORS.skinWarm : 0x562b46)
    .stroke(outer);
  g.roundRect(2 * scale, -2 * scale, 5 * scale, 18 * scale, 2.5 * scale)
    .fill(gender === 'nu' ? WORLD_COLORS.skinWarm : 0x562b46)
    .stroke(outer);

  // Giày
  g.roundRect(-8 * scale, 13 * scale, 8 * scale, 5 * scale, 2 * scale).fill(STROKE_COLOR);
  g.roundRect(2 * scale, 13 * scale, 8 * scale, 5 * scale, 2 * scale).fill(STROKE_COLOR);

  // Váy (nếu nữ) hoặc quần (nếu nam)
  if (gender === 'nu') {
    g.poly([
      -8 * scale, -10 * scale,
      8 * scale, -10 * scale,
      12 * scale, 2 * scale,
      -12 * scale, 2 * scale,
    ])
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(outer);
  }

  // Thân áo
  g.roundRect(-8 * scale, -28 * scale, 16 * scale, 20 * scale, 5 * scale)
    .fill(shirtColor)
    .stroke(outer);

  // Đầu
  g.circle(0, -36 * scale, 12 * scale)
    .fill(WORLD_COLORS.skinWarm)
    .stroke(outer);

  // Tóc
  if (gender === 'nu') {
    g.circle(0, -42 * scale, 13 * scale).fill(WORLD_COLORS.hairBlackPlum);
    g.circle(-10 * scale, -44 * scale, 5.5 * scale).fill(WORLD_COLORS.hairBlackPlum); // Búi tóc
  } else {
    g.roundRect(-12 * scale, -47 * scale, 24 * scale, 12 * scale, 5 * scale).fill(WORLD_COLORS.hairBrown);
  }

  // Mắt nhắm cười ^_^
  g.circle(3 * scale, -36 * scale, 1.8 * scale).fill(STROKE_COLOR);
  g.circle(8 * scale, -36 * scale, 1.8 * scale).fill(STROKE_COLOR);
  // Má hồng đào
  g.circle(3 * scale, -32 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(9 * scale, -32 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);

  // Cốc trà sữa hoặc sách giáo trình
  if (holding === 'milktea') {
    g.roundRect(8 * scale, -22 * scale, 8 * scale, 12 * scale, 2.5 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(inner);
    g.moveTo(12 * scale, -26 * scale).lineTo(12 * scale, -22 * scale).stroke({ ...inner, color: WORLD_COLORS.accentLotus, width: 2 * scale });
  } else if (holding === 'book') {
    g.roundRect(6 * scale, -24 * scale, 12 * scale, 14 * scale, 2.5 * scale)
      .fill(WORLD_COLORS.mint)
      .stroke(inner);
  }

  c.addChild(g);
  return c;
}

/**
 * 19. CÂY HOA GIẤY / HOA ANH ĐÀO HỒNG PHẤN (TRI ÂN PHỤ NỮ 20/10)
 * Đặt ở tiền cảnh hoặc mép vỉa hè, tạo điểm nhấn lãng mạn mà không che diễn viên
 */
export function createBougainvilleaTree(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 135 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân cây gỗ nâu thống nhất theo E2
  g.moveTo(-6 * scale, 40 * scale)
    .quadraticCurveTo(-14 * scale, 10 * scale, -4 * scale, -25 * scale)
    .lineTo(4 * scale, -25 * scale)
    .quadraticCurveTo(-4 * scale, 10 * scale, 6 * scale, 40 * scale)
    .closePath()
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // Các cành vươn tỏa ra 2 bên
  g.moveTo(-4 * scale, -10 * scale)
    .quadraticCurveTo(-26 * scale, -18 * scale, -38 * scale, -32 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  g.moveTo(2 * scale, -14 * scale)
    .quadraticCurveTo(24 * scale, -22 * scale, 36 * scale, -38 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  // Tán lá 3 sắc hồng và điểm xuyết bạc hà nhạt theo E2
  g.circle(-20 * scale, -30 * scale, 22 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);
  g.circle(20 * scale, -34 * scale, 24 * scale).fill(WORLD_COLORS.coralHover).stroke(outer);
  g.circle(0, -45 * scale, 28 * scale).fill(WORLD_COLORS.mintFresh).stroke(outer);

  // Cụm hoa hồng phấn & sen rực rỡ (Tri ân phụ nữ)
  const drawBlossomCluster = (x: number, y: number, r: number) => {
    // 5 cánh hoa tròn bo quanh
    for (let a = 0; a < 5; a++) {
      const angle = (a * Math.PI * 2) / 5;
      const petX = x + Math.cos(angle) * (r * 0.55);
      const petY = y + Math.sin(angle) * (r * 0.55);
      g.circle(petX, petY, r * 0.42).fill(WORLD_COLORS.accentPink).stroke(inner);
    }
    // Nhụy hoa vàng bơ
    g.circle(x, y, r * 0.32).fill(WORLD_COLORS.butter).stroke(inner);
  };

  drawBlossomCluster(-24 * scale, -28 * scale, 9 * scale);
  drawBlossomCluster(22 * scale, -32 * scale, 9.5 * scale);
  drawBlossomCluster(0, -48 * scale, 11 * scale);
  drawBlossomCluster(-10 * scale, -42 * scale, 8 * scale);
  drawBlossomCluster(12 * scale, -40 * scale, 8.5 * scale);
  drawBlossomCluster(-34 * scale, -20 * scale, 7.5 * scale);
  drawBlossomCluster(32 * scale, -24 * scale, 8 * scale);

  // Những cánh hoa rơi lãng mạn dưới gốc cây
  g.circle(-18 * scale, 42 * scale, 2.5 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(-8 * scale, 45 * scale, 2.8 * scale).fill(WORLD_COLORS.accentLotus);
  g.circle(14 * scale, 43 * scale, 2.6 * scale).fill(WORLD_COLORS.accentPink);
  g.circle(22 * scale, 46 * scale, 2.4 * scale).fill(WORLD_COLORS.accentLotus);

  c.addChild(g);
  return c;
}

/**
 * 20. CHẬU HOA SỨ CUTE ĐẶT VỈA HÈ
 */
export function createFlowerPot(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 32 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Chậu sứ màu kem bo tròn
  g.poly([
    -10 * scale, -6 * scale,
    10 * scale, -6 * scale,
    7 * scale, 12 * scale,
    -7 * scale, 12 * scale,
  ])
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Vành miệng chậu
  g.roundRect(-12 * scale, -10 * scale, 24 * scale, 5 * scale, 2.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Hoa cúc / hoa hồng nở trong chậu
  g.circle(-4 * scale, -14 * scale, 4.5 * scale).fill(WORLD_COLORS.accentPink).stroke(inner);
  g.circle(4 * scale, -14 * scale, 4.5 * scale).fill(WORLD_COLORS.accentLotus).stroke(inner);
  g.circle(0, -18 * scale, 5 * scale).fill(WORLD_COLORS.butter).stroke(inner);

  c.addChild(g);
  return c;
}

/**
 * 21. BỒN HOA VỈA HÈ DỌC KHUÔN VIÊN
 */
export function createFlowerBed(width: number = 80, scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 25 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Bờ gạch bo tròn
  g.roundRect(0, 0, width, 14 * scale, 5 * scale)
    .fill(0xb07246)
    .stroke(outer);

  // Đất nâu sẫm
  g.roundRect(2 * scale, 2 * scale, width - 4 * scale, 10 * scale, 3 * scale)
    .fill(0x562b46);

  // Cụm hoa hồng đào và cúc rực rỡ xen kẽ
  const numFlowers = Math.floor(width / (16 * scale));
  for (let i = 0; i < numFlowers; i++) {
    const fx = 8 * scale + i * 16 * scale;
    const color = i % 2 === 0 ? WORLD_COLORS.accentPink : WORLD_COLORS.butter;
    g.circle(fx, -2 * scale, 4.5 * scale).fill(color).stroke(inner);
    g.circle(fx + 2 * scale, 3 * scale, 2 * scale).fill(WORLD_COLORS.mint);
  }

  c.addChild(g);
  return c;
}

/**
 * 22. CÂY ANH ĐÀO TÁN LÁ HỒNG VỈA HÈ (CHERRY BLOSSOM TREE - MỤC 3.3)
 * Cây anh đào bồng bềnh sắc hồng đào & hồng phấn, điểm xuyết hoa anh đào nhỏ xinh,
 * thân cây gỗ nâu ấm viền mận chuẩn StyleKit, sắp xếp trên vỉa hè theo đường chân footY.
 */
export function createCherryBlossomTree(scale: number = 1): Container {
  const c = new Container();
  c.label = 'CherryBlossomTree';
  const g = new Graphics();
  const h = 135 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Thân cây nâu gỗ thống nhất theo E2
  g.moveTo(-7 * scale, 30 * scale)
    .quadraticCurveTo(-14 * scale, 5 * scale, -5 * scale, -22 * scale)
    .lineTo(5 * scale, -22 * scale)
    .quadraticCurveTo(-4 * scale, 5 * scale, 7 * scale, 30 * scale)
    .closePath()
    .fill(WORLD_COLORS.hairBrown)
    .stroke(outer);

  // Nhánh rẽ sang trái
  g.moveTo(-6 * scale, -2 * scale)
    .quadraticCurveTo(-20 * scale, -10 * scale, -28 * scale, -18 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1.2 * scale });

  // Nhánh rẽ sang phải
  g.moveTo(4 * scale, -8 * scale)
    .quadraticCurveTo(20 * scale, -14 * scale, 26 * scale, -24 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1.2 * scale });

  // Tán lá tròn bồng bềnh nhiều tầng MÀU HỒNG ĐÀO & HỒNG PHẤN (token theo E2)
  // Tầng dưới (hồng phấn đậm ấm)
  g.circle(-26 * scale, -18 * scale, 24 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);
  g.circle(26 * scale, -22 * scale, 22 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  // Tầng giữa (hồng đào tươi sáng từ token)
  g.circle(-10 * scale, -38 * scale, 28 * scale)
    .fill(WORLD_COLORS.coralHover)
    .stroke(outer);
  g.circle(14 * scale, -36 * scale, 26 * scale)
    .fill(WORLD_COLORS.coralHover)
    .stroke(outer);

  // Tầng đỉnh (hồng kem phấn nhạt từ token)
  g.circle(0, -54 * scale, 26 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  // Lớp khối sáng nổi bật bên trong
  g.circle(-4 * scale, -32 * scale, 15 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);

  // Chùm hoa anh đào nhỏ xinh nhụy vàng bơ
  const drawSakuraFlower = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(WORLD_COLORS.accentLotus).stroke(inner);
    g.circle(x, y, r * 0.4).fill(WORLD_COLORS.butter);
  };

  drawSakuraFlower(-22 * scale, -26 * scale, 6 * scale);
  drawSakuraFlower(20 * scale, -30 * scale, 6.5 * scale);
  drawSakuraFlower(-6 * scale, -48 * scale, 7 * scale);
  drawSakuraFlower(12 * scale, -45 * scale, 6 * scale);
  drawSakuraFlower(-14 * scale, -10 * scale, 5.5 * scale);
  drawSakuraFlower(8 * scale, -20 * scale, 5 * scale);

  // Cánh hoa rơi rụng lấm tấm quanh gốc cây
  g.ellipse(-14 * scale, 34 * scale, 4 * scale, 2.2 * scale).fill(WORLD_COLORS.accentPink);
  g.ellipse(12 * scale, 35 * scale, 3.8 * scale, 2 * scale).fill(WORLD_COLORS.accentLotus);
  g.ellipse(22 * scale, 33 * scale, 3 * scale, 1.8 * scale).fill(WORLD_COLORS.accentPink);

  c.addChild(g);
  return c;
}

/**
 * 23. CÀNH ANH ĐÀO TIỀN CẢNH (FOREGROUND CHERRY BLOSSOM BRANCH - MỤC 3.3)
 * Nhánh cây rủ từ mép góc trên màn hình tạo chiều sâu điện ảnh thơ mộng,
 * bố trí ở sát góc ngoài (trên trái hoặc trên phải), TUYỆT ĐỐI KHÔNG che nhân vật trung tâm.
 */
export function createCherryBlossomBranch(scale: number = 1, flip: boolean = false): Container {
  const c = new Container();
  c.label = 'CherryBlossomForegroundBranch';
  const g = new Graphics();
  const h = 100 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Cành gỗ nâu sẫm vươn từ mép ngoài
  g.moveTo(0, 0)
    .quadraticCurveTo(40 * scale, 15 * scale, 90 * scale, 45 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 2 * scale });
  g.moveTo(45 * scale, 18 * scale)
    .quadraticCurveTo(65 * scale, 5 * scale, 85 * scale, 12 * scale)
    .stroke({ ...outer, width: strokeFor(h, false) + 1 * scale });

  // Tán lá hồng rủ xuống (token theo E2)
  g.circle(85 * scale, 35 * scale, 24 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);
  g.circle(110 * scale, 48 * scale, 20 * scale).fill(WORLD_COLORS.coralHover).stroke(outer);
  g.circle(70 * scale, 15 * scale, 18 * scale).fill(WORLD_COLORS.accentPink).stroke(outer);

  // Hoa anh đào nở rộ trên cành
  g.circle(75 * scale, 32 * scale, 6 * scale).fill(WORLD_COLORS.accentLotus).stroke(inner);
  g.circle(75 * scale, 32 * scale, 2.5 * scale).fill(WORLD_COLORS.butter);

  g.circle(100 * scale, 42 * scale, 6.5 * scale).fill(WORLD_COLORS.accentLotus).stroke(inner);
  g.circle(100 * scale, 42 * scale, 2.5 * scale).fill(WORLD_COLORS.butter);

  g.circle(58 * scale, 12 * scale, 5 * scale).fill(WORLD_COLORS.accentLotus).stroke(inner);
  g.circle(58 * scale, 12 * scale, 2 * scale).fill(WORLD_COLORS.butter);

  c.addChild(g);
  if (flip) {
    c.scale.x = -1;
  }
  return c;
}

