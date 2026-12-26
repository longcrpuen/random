import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from './types';
import { StyleKit, STROKE_COLOR, strokeFor } from './style/stylekit';
import { createAutoFitText } from './scene/backdrop/text-autofit';
import { createSyncedPixiText } from './style/font-sync';
import { getSeasonTheme, SeasonThemeManager, type SeasonThemeId } from './style/season-themes';
import { globalEventBus } from '../core/event-bus';

/**
 * PROPS — VẬT THỂ CẢNH QUAN ĐỒNG BỘ STYLEKIT (PHASE 3f)
 * 
 * - 100% nét viền mận chín #6B3A5B (StyleKit.STROKE_COLOR)
 * - Mối nối và đầu nét luôn bo tròn (join: 'round', cap: 'round')
 * - Auto-fit text chuẩn xác cho mọi nhãn chữ, hỗ trợ tiếng Việt có dấu
 * - Tông màu ấm áp, dễ thương cùng tỷ lệ với nhân vật và tri ân phụ nữ
 */

/**
 * 1. CÂY XANH ĐƯỜNG PHỐ BO TRÒN CUTE (ĐỒNG BỘ HOA ANH ĐÀO - MỤC L3)
 */
export function createTree(scale: number = 1): Container {
  return createCherryBlossomTree(scale, 'medium');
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

  // 4Z-04: Lớp tuyết đọng trên nóc nhà và mái hiên khi mùa đông
  const snowRoofG = new Graphics();
  snowRoofG.label = 'snowRoofG';
  snowRoofG
    .roundRect(-4, -6, width + 8, 12, 6)
    .roundRect(-8, 22, width + 16, 9, 4.5)
    .fill(0xffffff)
    .stroke({ color: 0x90caf9, width: 1.5 });
  c.addChild(snowRoofG);

  const updateSeasonShop = (season?: SeasonThemeId) => {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');
    snowRoofG.visible = sId === 'winter';
  };
  (c as Container & { updateSeason?: typeof updateSeasonShop }).updateSeason = updateSeasonShop;
  updateSeasonShop();

  return c;
}

/**
 * 9. ĐÁM MÂY TRÔI BẦU TRỜI (4H-07: Silhouette 1 đường bao liền khối)
 */
export function createCloud(scale: number = 1): Graphics {
  const g = new Graphics();
  const s = scale;
  const outer = StyleKit.getOuterStrokeOptions(110 * s);

  // 1. Lớp bóng mềm dưới đáy đám mây màu hồng phấn (#FFE5EC, không viền):
  g.moveTo(-34 * s, 9 * s)
    .bezierCurveTo(-20 * s, 15 * s, 24 * s, 15 * s, 40 * s, 9 * s)
    .bezierCurveTo(28 * s, 4 * s, -22 * s, 4 * s, -34 * s, 9 * s)
    .closePath()
    .fill({ color: 0xFFE5EC, alpha: 0.85 });

  // 2. Thân đám mây kẹo bông 3 múi phồng — VẼ BẰNG 1 ĐƯỜNG BAO DUY NHẤT (0 vòng tròn cắt nhau bên trong!):
  g.moveTo(-34 * s, 8 * s)
    // Múi mây bên trái:
    .bezierCurveTo(-46 * s, 8 * s, -48 * s, -12 * s, -28 * s, -13 * s)
    // Múi mây đỉnh giữa (cao và tròn trịa nhất):
    .bezierCurveTo(-24 * s, -32 * s, 12 * s, -32 * s, 18 * s, -14 * s)
    // Múi mây bên phải:
    .bezierCurveTo(38 * s, -16 * s, 48 * s, 8 * s, 34 * s, 8 * s)
    // Đáy đám mây bo phẳng êm ái:
    .bezierCurveTo(14 * s, 12 * s, -14 * s, 12 * s, -34 * s, 8 * s)
    .closePath()
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // 3. Điểm nhấn lúm mây cong nhẹ bên trong (1 nét cong nhỏ thanh thoát tạo chiều sâu):
  g.moveTo(-18 * s, -6 * s)
    .quadraticCurveTo(-8 * s, -13 * s, 2 * s, -6 * s)
    .stroke({
      width: Math.max(1.5, 2.0 * s),
      color: WORLD_COLORS.accentPink,
      alpha: 0.65,
      cap: 'round',
    });

  return g;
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
    benchText.x = Math.round(backX + backW / 2);
    benchText.y = Math.round(backY + backH / 2 + 0.5 * scale);
    c.addChild(benchText);
  }

  // 4Z-04: Lớp tuyết đọng trên lưng và mặt ghế đá khi mùa đông
  const snowCapG = new Graphics();
  snowCapG.label = 'snowCapG';
  snowCapG
    .roundRect(backX - 1 * scale, backY - 3 * scale, backW + 2 * scale, 6 * scale, 3 * scale)
    .fill(0xffffff)
    .stroke({ color: 0x90caf9, width: 1.2 * scale });
  c.addChild(snowCapG);

  const updateSeasonBench = (season?: SeasonThemeId) => {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');
    snowCapG.visible = sId === 'winter';
  };
  (c as Container & { updateSeason?: typeof updateSeasonBench }).updateSeason = updateSeasonBench;
  updateSeasonBench();

  return c;
}

/**
 * 11. CÂY HOA PHƯỢNG VĨ (ĐỒNG BỘ HOA ANH ĐÀO NỞ RỘ - MỤC L3)
 */
export function createPhoenixTree(scale: number = 1): Container {
  return createCherryBlossomTree(scale, 'bloom');
}

/**
 * 12. CÂY BÀNG LÁ TRÒN (ĐỒNG BỘ HOA ANH ĐÀO NỞ RỘ - MỤC L3)
 */
export function createTerminaliaTree(scale: number = 1): Container {
  return createCherryBlossomTree(scale, 'bloom');
}

/**
 * 13. CÂY CỌ VEN HỒ (ĐỒNG BỘ HOA ANH ĐÀO NON - MỤC L3)
 */
export function createPalmTree(scale: number = 1): Container {
  return createCherryBlossomTree(scale, 'young');
}

/**
 * 14. XE BÁN BÁNH MÌ QUE CHIBI STREET FOOD CART (PHASE 4.V & 4.X - 4X-01)
 * Phóng to bề ngang lên 86*s, bảng hiệu rộng 74*s, hạ bánh xe xuống wy = 27.5*s
 * và tự động co giãn font chữ "BÁNH MÌ QUE" vừa khít 100% trong khung hiệu.
 */
export function createBanhMiCart(scale = 1): Container {
  const c = new Container();
  c.label = 'banhMiCart';
  // Phóng nhẹ tỷ lệ tổng thể và mở rộng chiều ngang để Tiệm Bánh Mì Que bề thế, rõ nét trên vỉa hè:
  const s = scale * 1.12;
  const outer = StyleKit.getOuterStrokeOptions(130 * s);
  const inner = StyleKit.getInnerStrokeOptions(130 * s);

  // 1. Bóng đổ mặt đất dưới gầm xe:
  const shadowG = new Graphics();
  shadowG
    .ellipse(0, 35 * s, 48 * s, 8 * s)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.20 });
  c.addChild(shadowG);

  // 2. Hai cột chống mái hiên ở 2 góc tủ (rộng 78*s) & Tay đẩy gỗ bên hông trái:
  const polesG = new Graphics();
  polesG
    .roundRect(-38 * s, -52 * s, 4.0 * s, 54 * s, 1.5 * s)
    .roundRect(34 * s, -52 * s, 4.0 * s, 54 * s, 1.5 * s)
    .fill(0xFFF0EA)
    .stroke(inner);
  // Tay đẩy xe bằng gỗ bên trái:
  polesG
    .roundRect(-51 * s, -1 * s, 10 * s, 4.8 * s, 2.2 * s)
    .fill(0xC87D55)
    .stroke(inner);
  c.addChild(polesG);

  // 3. Tủ Kính Trưng Bày Rộng Rãi (rộng 78*s: từ -39*s đến +39*s, cao 26*s):
  const cabinetG = new Graphics();
  cabinetG
    .roundRect(-39 * s, -26 * s, 78 * s, 26 * s, 5 * s)
    .fill({ color: 0xFFF7F2, alpha: 0.94 })
    .stroke(outer);
  cabinetG
    .roundRect(-35.5 * s, -23 * s, 71 * s, 20 * s, 3.5 * s)
    .fill({ color: 0xE8F8F5, alpha: 0.78 });

  // Kệ ngang giữa tủ kính:
  cabinetG
    .moveTo(-35 * s, -10 * s)
    .lineTo(35 * s, -10 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.8 * s, alpha: 0.65 });

  // 6 Ổ Bánh Mì Que thon dài vàng giòn có khía chéo trắng kem:
  const baguetteX = [-30, -21, -12, -3, 6, 15];
  for (const bx of baguetteX) {
    cabinetG
      .roundRect(bx * s, -21.5 * s, 5.8 * s, 10.5 * s, 2.8 * s)
      .fill(0xFFB703)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
    cabinetG
      .moveTo((bx + 1.3) * s, -18 * s)
      .lineTo((bx + 4.4) * s, -16.2 * s)
      .moveTo((bx + 1.3) * s, -14.5 * s)
      .lineTo((bx + 4.4) * s, -12.8 * s)
      .stroke({ color: 0xFFF7F2, width: 1.1 * s, cap: 'round' });
  }

  // Chai tương ớt Hải Phòng đỏ (#FF758F) & Chai sốt bơ vàng (#FFE082) bên phải tủ:
  cabinetG
    .roundRect(23 * s, -19.5 * s, 5.2 * s, 8.8 * s, 1.6 * s)
    .fill(0xFF758F)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(29.2 * s, -18.5 * s, 4.8 * s, 7.8 * s, 1.6 * s)
    .fill(0xFFE082)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Ngăn dưới: Khay pate Hải Phòng & Xấp túi giấy xi-măng:
  cabinetG
    .roundRect(-31 * s, -8 * s, 20 * s, 5.5 * s, 2 * s)
    .fill(0xD8B4E2)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(6 * s, -8.2 * s, 24 * s, 5.8 * s, 1.8 * s)
    .fill(0xFFE6DD)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Vệt phản quang mặt kính:
  cabinetG
    .moveTo(-29 * s, -21 * s)
    .lineTo(-21 * s, -4 * s)
    .moveTo(-22 * s, -21 * s)
    .lineTo(-16 * s, -8 * s)
    .stroke({ color: 0xFFFFFF, width: 1.8 * s, alpha: 0.78, cap: 'round' });
  c.addChild(cabinetG);

  // 4. Thân Xe Ốp Gỗ Rộng 86*s & Bảng Hiệu "BÁNH MÌ QUE" Rộng Rãi Không Bao Giờ Tràn Chữ:
  const bodyG = new Graphics();
  bodyG
    .roundRect(-43 * s, -1 * s, 86 * s, 27 * s, 6 * s)
    .fill(0xC87D55)
    .stroke(outer);

  // Nẹp mặt bàn xe màu vàng bơ (#FFE082):
  bodyG
    .roundRect(-44.5 * s, -3 * s, 89 * s, 4.8 * s, 2.4 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  // Bảng hiệu trung tâm mở rộng 74*s x 16*s (từ x = -37*s đến +37*s, y = 2.8*s đến 18.8*s):
  bodyG
    .roundRect(-37 * s, 2.8 * s, 74 * s, 16 * s, 5 * s)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.0 * s });
  bodyG
    .roundRect(-34.8 * s, 4.6 * s, 69.6 * s, 12.4 * s, 3.5 * s)
    .stroke({ color: WORLD_COLORS.accentPink, width: 1.5 * s });
  c.addChild(bodyG);

  // [4X-01 FIX]: Chữ "BÁNH MÌ QUE" tự động căn vừa khít 100% bên trong lòng bảng hiệu (maxTextW = 63*s),
  // TUYỆT ĐỐI KHÔNG BAO GIỜ TRÀN CHỮ RA VIỀN!
  try {
    const signText = createSyncedPixiText('BÁNH MÌ QUE', {
      fontSize: Math.max(9, Math.round(9.2 * s)),
      fontWeight: '800',
      fill: WORLD_COLORS.strokePlum,
      padding: 4,
    });
    signText.anchor.set(0.5, 0.5);
    const maxAllowedTextWidth = 63 * s;
    let measuredWidth = 0;
    try {
      if (typeof document !== 'undefined') {
        measuredWidth = signText.width;
      }
    } catch {
      // headless fallback
    }
    if (measuredWidth <= 0) {
      measuredWidth = 'BÁNH MÌ QUE'.length * (9.2 * s) * 0.60;
    }
    if (measuredWidth > maxAllowedTextWidth && measuredWidth > 0) {
      const fitRatio = maxAllowedTextWidth / measuredWidth;
      signText.scale.set(fitRatio, fitRatio);
    }
    const signboardCenterY = 2.8 * s + 16 * s / 2;
    signText.position.set(0, Math.round(signboardCenterY + 0.5 * s));
    signText.resolution = 2;
    signText.roundPixels = true;
    c.addChild(signText);
  } catch {
    // headless fallback
  }

  // 5. Mái Bạt Kẻ Sọc 7 Múi Có Diềm Lượn Sóng Rộng Rãi (topW = 34*s, botW = 48*s):
  const canopyG = new Graphics();
  const topW = 34 * s;
  const botW = 48 * s;
  const roofTopY = -60 * s;
  const roofBotY = -45 * s;
  const stripes = 7;

  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const tx0 = -topW + (topW * 2) * t0;
    const tx1 = -topW + (topW * 2) * t1;
    const bx0 = -botW + (botW * 2) * t0;
    const bx1 = -botW + (botW * 2) * t1;
    const stripeColor = i % 2 === 0 ? WORLD_COLORS.accentPink : WORLD_COLORS.bgCream;

    canopyG
      .moveTo(tx0, roofTopY)
      .lineTo(tx1, roofTopY)
      .lineTo(bx1, roofBotY)
      .lineTo(bx0, roofBotY)
      .closePath()
      .fill(stripeColor)
      .stroke(inner);

    const midBx = (bx0 + bx1) * 0.5;
    const scallopR = (bx1 - bx0) * 0.5;
    canopyG
      .arc(midBx, roofBotY, scallopR, 0, Math.PI, false)
      .fill(stripeColor)
      .stroke(inner);
  }

  canopyG
    .moveTo(-topW, roofTopY)
    .lineTo(topW, roofTopY)
    .lineTo(botW, roofBotY)
    .lineTo(-botW, roofBotY)
    .closePath()
    .stroke(outer);
  canopyG
    .roundRect(-20 * s, roofTopY - 3.8 * s, 40 * s, 4.2 * s, 2 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  c.addChild(canopyG);

  // 6. Hai Bánh Xe Nan Hoa Cổ Điển (Hạ tâm xuống wy = 27.5*s để KHÔNG đè lên đáy bảng hiệu!):
  const wheelsG = new Graphics();
  for (const wx of [-25 * s, 25 * s]) {
    const wy = 27.5 * s;
    const wr = 7.8 * s;
    wheelsG.circle(wx, wy, wr).fill(WORLD_COLORS.strokePlum).stroke(outer);
    wheelsG.circle(wx, wy, wr * 0.64).fill(WORLD_COLORS.butter).stroke(inner);
    wheelsG
      .moveTo(wx - wr * 0.55, wy).lineTo(wx + wr * 0.55, wy)
      .moveTo(wx, wy - wr * 0.55).lineTo(wx, wy + wr * 0.55)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
    wheelsG.circle(wx, wy, 2.2 * s).fill(WORLD_COLORS.accentPink);
  }
  c.addChild(wheelsG);

  // 4Z-04: Lớp tuyết đọng trên mái xe bánh mì que khi mùa đông
  const snowRoofG = new Graphics();
  snowRoofG.label = 'snowRoofG';
  snowRoofG
    .roundRect(-topW - 2 * s, roofTopY - 4.5 * s, topW * 2 + 4 * s, 6.5 * s, 3.2 * s)
    .fill(0xffffff)
    .stroke({ color: 0x90caf9, width: 1.2 * s });
  c.addChild(snowRoofG);

  const updateSeasonCart = (season?: SeasonThemeId) => {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');
    snowRoofG.visible = sId === 'winter';
  };
  (c as Container & { updateSeason?: typeof updateSeasonCart }).updateSeason = updateSeasonCart;
  updateSeasonCart();

  return c;
}

export const createTeaStand = createBanhMiCart;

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
  busLabel.x = Math.round(boxX + boxW / 2);
  busLabel.y = Math.round(boxY + 2 * scale + redH / 2 + 0.5 * scale);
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
  stopName.x = Math.round(boxX + boxW / 2);
  stopName.y = Math.round(boxY + redH + (boxH - redH) / 2 + 0.5 * scale);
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

  // Biển hiệu gỗ bo tròn (mở rộng width 96*scale)
  const signW = 96 * scale;
  const signH = 26 * scale;
  const signX = -signW / 2;
  const signY = -56 * scale;

  g.roundRect(signX, signY, signW, signH, 7.5 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Cốc trà đá cute kế bên
  g.circle(signX + 11 * scale, signY + signH / 2, 5.5 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  c.addChild(g);

  // Chữ "Stanford Phố Vọng" căn chỉnh auto-fit hoàn hảo
  const signText = createAutoFitText('Stanford Phố Vọng', {
    maxWidth: signW - 24 * scale,
    maxHeight: signH - 6 * scale,
    initialFontSize: 9.5 * scale,
    minFontSize: 5 * scale,
    fontFamily: '"Be Vietnam Pro", sans-serif',
    fill: STROKE_COLOR,
    fontWeight: '700',
  });
  signText.x = Math.round(signX + 13 * scale + (signW - 15 * scale) / 2);
  signText.y = Math.round(signY + signH / 2 + 0.5 * scale);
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


  // 0. BÓNG ĐỔ MẶT ĐẤT (Đặt trong wheelsBack layer)
  const shadowG = new Graphics();
  shadowG
    .ellipse(0, 26 * scale, 68 * scale, 8 * scale)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
  wheelsBack.addChild(shadowG);

  // 1. LAYER 1: BÁNH XE TRỤC SAU (Giữ container wheelsBack theo BUS_LAYERS contract)
  // [4H-04]: Cả 2 bánh xe đều được đưa lên Layer 5 wheelsFront ở trước thân xe để không bị cắt nửa trên!

  // 2. LAYER 2: THÂN XE (Body - Mint & Butter, Nẹp chỉ ngang, Cản xe)
  const bodyG = new Graphics();
  // 2A. Thân dưới màu xanh bạc hà (mint): dài 132px, cao 29px (y = -13 đến +16)
  bodyG
    .roundRect(-66 * scale, -13 * scale, 132 * scale, 29 * scale, 7 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // 2B. Khối mui trên màu vàng bơ (butter) từ y = -38 đến y = -10:
  // Bo tròn vòm mui nhưng 2 cạnh bên thẳng đứng tại x = ±66*scale khớp khít 100% với thân dưới
  bodyG
    .moveTo(-66 * scale, -10 * scale)
    .lineTo(-66 * scale, -26 * scale)
    .quadraticCurveTo(-66 * scale, -38 * scale, -52 * scale, -38 * scale)
    .lineTo(52 * scale, -38 * scale)
    .quadraticCurveTo(66 * scale, -38 * scale, 66 * scale, -26 * scale)
    .lineTo(66 * scale, -10 * scale)
    .closePath()
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // 2C. Nẹp chỉ ngang phân tầng (Beltline Trim) chạy suốt từ -66 đến +66 che kín mối nối:
  bodyG
    .roundRect(-66.5 * scale, -12 * scale, 133 * scale, 4.2 * scale, 2 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(inner);

  // 2D. Hai hốc bánh xe tối màu — BẮT BUỘC gọi .moveTo() trước .arc() để KHÔNG sinh đường gạch chéo!
  for (const wx of [-36 * scale, 36 * scale]) {
    bodyG
      .moveTo(wx - 13 * scale, 16 * scale)
      .arc(wx, 16 * scale, 13 * scale, Math.PI, 0, false)
      .closePath()
      .fill(WORLD_COLORS.textBody)
      .stroke(inner);
  }

  // Cản trước và cản sau xe mềm mại
  bodyG.roundRect(-69 * scale, 12 * scale, 6 * scale, 4.5 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  bodyG.roundRect(63 * scale, 12 * scale, 6 * scale, 4.5 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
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

  // 5. LAYER 5: CẢ 2 BÁNH XE TRƯỚC & SAU ĐỀU NẰM Ở LAYER TRƯỚC THÂN XE
  for (const wx of [-36 * scale, 36 * scale]) {
    const wheelG = new Graphics();
    wheelG
      .circle(wx, 16 * scale, 11 * scale)
      .fill(WORLD_COLORS.strokePlum)
      .stroke(outer);
    wheelG
      .circle(wx, 16 * scale, 5.5 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(inner);
    wheelG
      .circle(wx, 16 * scale, 2 * scale)
      .fill(WORLD_COLORS.strokePlum);
    wheelsFront.addChild(wheelG);
  }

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

export const createBusProp = createCuteBus;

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
 * 19. CÂY HOA GIẤY / HOA ANH ĐÀO HỒNG PHẤN (ĐỒNG BỘ HOA ANH ĐÀO NỞ RỘ - MỤC L3)
 */
export function createBougainvilleaTree(scale: number = 1): Container {
  return createCherryBlossomTree(scale, 'bloom');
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

export type CherryBlossomVariant = 'bloom' | 'medium' | 'young';

/**
 * 22. CÂY ANH ĐÀO ĐỒNG BỘ STYLEKIT (CHERRY BLOSSOM TREE - MỤC L3)
 * Một loài, 3 biến thể:
 * - 'bloom': Cổ thụ nở rộ xum xuê, dáng thấp xòe rộng, 7 cụm tán tròn, 7 hoa lớn nhụy bơ, cánh hoa rơi dày
 * - 'medium': Vừa vặn thanh thoát, thân chữ S uốn lượn, 5 cụm tán tròn 3 tầng, 5 hoa nở nhụy bơ, 3 cánh hoa rơi
 * - 'young': Cây non mảnh mai, thân vươn cao, 4 cụm tán hoa trẻ trung, 4 hoa nhỏ + 2 nụ chúm chím, 2 cánh hoa rơi
 * Thống nhất thân gỗ nâu mận WORLD_COLORS.hairBrown, viền mận chuẩn StyleKit, bảng màu hồng tokens.
 */
export function createCherryBlossomTree(
  scale: number = 1,
  variant: CherryBlossomVariant = 'medium',
  seasonThemeId?: SeasonThemeId,
  treeIndex: number = 0
): Container {
  const c = new Container() as Container & {
    treeVariant?: CherryBlossomVariant;
    treeArchetype?: number;
    treeIndex?: number;
    redrawCanopy?: (season?: SeasonThemeId) => void;
    getFootY?: () => number;
  };
  c.label = 'CherryBlossomTree';
  c.treeVariant = variant;
  const archetype = ((treeIndex % 3) + 3) % 3;
  c.treeArchetype = archetype;
  c.treeIndex = treeIndex;

  const s = scale;
  const outer = StyleKit.getOuterStrokeOptions(130 * s);
  const inner = StyleKit.getInnerStrokeOptions(130 * s);

  // A. Bồn cây viền đá gọn gàng ngay dưới gốc
  const planterG = new Graphics();
  planterG.label = 'planterG';
  planterG
    .ellipse(0, 3 * s, 24 * s, 7.5 * s)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
  planterG
    .roundRect(-19 * s, -4 * s, 38 * s, 8 * s, 4 * s)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(inner);
  planterG
    .ellipse(0, -1 * s, 16 * s, 3.5 * s)
    .fill(0x7F4F6A); // Lớp đất nâu tím trong bồn
  c.addChild(planterG);

  // B. Thân gỗ & Cành cây theo 3 Kiểu Dáng (Archetype 0, 1, 2)
  const trunkG = new Graphics();
  trunkG.label = 'trunkG';

  if (archetype === 0) {
    // Kiểu 1: Cổ thụ tán đa tầng bất đối xứng - thân có rễ nổi, 2 nhánh lệch tầng (nhánh trái vươn cao, phải thấp)
    trunkG
      .moveTo(-10 * s, 0)
      .lineTo(-14 * s, 3 * s)
      .moveTo(10 * s, 0)
      .lineTo(14 * s, 3 * s)
      .stroke({ color: 0x6B3A5B, width: 3.5 * s, cap: 'round' });

    trunkG
      .moveTo(-8.5 * s, -2 * s)
      .quadraticCurveTo(-6.5 * s, -36 * s, -5 * s, -68 * s)
      .lineTo(5 * s, -68 * s)
      .quadraticCurveTo(6.5 * s, -36 * s, 8.5 * s, -2 * s)
      .closePath()
      .fill(0x7F4F6A)
      .stroke(outer);

    // Nhánh trái vươn cao lệch (-28*s, -76*s), nhánh phải thấp hơn (26*s, -64*s)
    trunkG
      .moveTo(-4 * s, -48 * s)
      .quadraticCurveTo(-18 * s, -62 * s, -28 * s, -76 * s)
      .moveTo(4 * s, -46 * s)
      .quadraticCurveTo(16 * s, -54 * s, 26 * s, -64 * s)
      .stroke({ color: 0x6B3A5B, width: 5.5 * s, cap: 'round' });
  } else if (archetype === 1) {
    // Kiểu 2: Cây công viên tán tròn đôi thanh thoát - thân chạc chữ Y thanh mảnh
    trunkG
      .moveTo(-7 * s, -2 * s)
      .quadraticCurveTo(-5 * s, -30 * s, -12 * s, -66 * s)
      .lineTo(-7 * s, -66 * s)
      .lineTo(0, -44 * s)
      .lineTo(7 * s, -66 * s)
      .lineTo(12 * s, -66 * s)
      .quadraticCurveTo(5 * s, -30 * s, 7 * s, -2 * s)
      .closePath()
      .fill(0x7F4F6A)
      .stroke(outer);

    // Nhánh phụ nhỏ chìa sang hông phải nâng chùm lá con
    trunkG
      .moveTo(8 * s, -52 * s)
      .quadraticCurveTo(20 * s, -58 * s, 28 * s, -66 * s)
      .stroke({ color: 0x6B3A5B, width: 4.0 * s, cap: 'round' });
  } else {
    // Kiểu 3: Cây tán tháp ngân hạnh / bách tùng cổ điển - thân thẳng vươn cao thanh lịch
    trunkG
      .moveTo(-7 * s, -2 * s)
      .lineTo(-3.5 * s, -82 * s)
      .lineTo(3.5 * s, -82 * s)
      .lineTo(7 * s, -2 * s)
      .closePath()
      .fill(0x7F4F6A)
      .stroke(outer);

    // Các nhánh chếch góc nhọn hướng lên nâng các tầng tháp
    trunkG
      .moveTo(-2 * s, -52 * s).lineTo(-18 * s, -66 * s)
      .moveTo(2 * s, -54 * s).lineTo(18 * s, -68 * s)
      .moveTo(-2 * s, -68 * s).lineTo(-14 * s, -82 * s)
      .moveTo(2 * s, -70 * s).lineTo(14 * s, -84 * s)
      .stroke({ color: 0x6B3A5B, width: 4.2 * s, cap: 'round' });
  }
  c.addChild(trunkG);

  // C. Tán Cây Đa Dạng theo 3 Kiểu Dáng và 4 Mùa (Xuân / Hạ / Thu / Đông)
  const spread = variant === 'bloom' ? 1.25 : variant === 'young' ? 0.78 : 1.0;
  const radiusMult = variant === 'bloom' ? 1.15 : variant === 'young' ? 0.82 : 1.0;

  const canopyG = new Graphics();
  canopyG.label = 'canopyG';
  c.addChild(canopyG);

  const renderCanopy = (themeId?: SeasonThemeId) => {
    canopyG.clear();
    const resolvedThemeId =
      themeId ||
      (typeof SeasonThemeManager !== 'undefined'
        ? SeasonThemeManager.getSeason()
        : 'spring');
    const currentTheme = getSeasonTheme(resolvedThemeId);
    const [backCol, mainCol, topCol] = currentTheme.treeCanopyColors;

    if (archetype === 0) {
      // ===== KIỂU 1: CỔ THỤ TÁN ĐA TẦNG BẤT ĐỐI XỨNG =====
      // 3 cụm mây lệch tầng: Trái cao (-24*s, -88*s), Phải thấp (26*s, -74*s), Đỉnh (-2*s, -106*s)
      canopyG
        .circle(-24 * s * spread, -88 * s, 25 * s * radiusMult)
        .circle(26 * s * spread, -74 * s, 22 * s * radiusMult)
        .circle(-2 * s, -106 * s, 28 * s * radiusMult)
        .circle(0 * s, -84 * s, 24 * s * radiusMult)
        .stroke({ color: 0x5D4037, width: 3.5 * s, join: 'round', cap: 'round' });

      // Lớp bóng tán dưới
      canopyG
        .circle(-24 * s * spread, -88 * s, 24.5 * s * radiusMult)
        .circle(26 * s * spread, -74 * s, 21.5 * s * radiusMult)
        .circle(-2 * s, -106 * s, 27.5 * s * radiusMult)
        .fill(backCol);

      // Lớp tán chính
      canopyG
        .circle(-16 * s * spread, -94 * s, 22 * s * radiusMult)
        .circle(18 * s * spread, -80 * s, 20 * s * radiusMult)
        .circle(0 * s, -90 * s, 23 * s * radiusMult)
        .fill(mainCol);

      // Vòm sáng trên
      canopyG
        .circle(-8 * s * spread, -106 * s, 16 * s * radiusMult)
        .circle(10 * s * spread, -88 * s, 14 * s * radiusMult)
        .circle(-20 * s * spread, -96 * s, 14 * s * radiusMult)
        .fill(topCol);

      // Điểm xuyết theo mùa
      if (currentTheme.id === 'winter') {
        // Tuyết phủ phồng dày trên đỉnh 3 tầng mây
        canopyG
          .ellipse(-24 * s * spread, -97 * s, 18 * s * radiusMult, 7.5 * s)
          .ellipse(26 * s * spread, -82 * s, 16 * s * radiusMult, 6.5 * s)
          .ellipse(-2 * s, -116 * s, 22 * s * radiusMult, 8.5 * s)
          .fill(0xFFFFFF)
          .stroke({ color: 0xBBDEFB, width: 2.0 * s });
        // Nhũ băng
        canopyG
          .moveTo(-20 * s * spread, -76 * s).lineTo(-18 * s * spread, -66 * s).lineTo(-16 * s * spread, -76 * s).closePath().fill(0xE1F5FE)
          .moveTo(22 * s * spread, -64 * s).lineTo(24 * s * spread, -55 * s).lineTo(26 * s * spread, -64 * s).closePath().fill(0xE1F5FE);
      } else if (currentTheme.id === 'autumn') {
        // Ombre lá phong cam cháy & đỏ phong
        const drawAutumnLeaf = (x: number, y: number, r: number, col: number) => {
          canopyG.circle(x, y, r).fill(col);
          canopyG.circle(x - r * 0.5, y - r * 0.4, r * 0.6).fill(col);
          canopyG.circle(x + r * 0.5, y - r * 0.4, r * 0.6).fill(col);
        };
        drawAutumnLeaf(-22 * s * spread, -92 * s, 4.5 * s, 0xD84315);
        drawAutumnLeaf(24 * s * spread, -78 * s, 4.5 * s, 0xE65100);
        drawAutumnLeaf(-2 * s, -110 * s, 5.0 * s, 0xFBC02D);
        drawAutumnLeaf(8 * s * spread, -86 * s, 4.0 * s, 0xBF360C);
      } else if (currentTheme.id === 'summer') {
        // Chùm hoa Phượng Vĩ đỏ cam rực rỡ & Muồng hoàng yến
        const drawPhoenix = (x: number, y: number) => {
          canopyG.circle(x - 2.5 * s, y - 2 * s, 3.5 * s).circle(x + 2.5 * s, y - 2 * s, 3.5 * s).circle(x, y + 2 * s, 4 * s).fill(0xFF5252);
          canopyG.circle(x, y, 2.2 * s).fill(0xFFD54F);
        };
        drawPhoenix(-22 * s * spread, -92 * s);
        drawPhoenix(24 * s * spread, -78 * s);
        drawPhoenix(-2 * s, -108 * s);
        drawPhoenix(6 * s * spread, -86 * s);
      } else {
        // Mùa xuân: Hoa Sakura 5 cánh
        const drawSakura = (x: number, y: number) => {
          for (let a = 0; a < 5; a++) {
            const angle = (a * Math.PI * 2) / 5 - Math.PI / 2;
            canopyG.circle(x + Math.cos(angle) * 3 * s, y + Math.sin(angle) * 3 * s, 2.5 * s).fill(0xFFE5EC);
          }
          canopyG.circle(x, y, 2 * s).fill(WORLD_COLORS.butter);
        };
        drawSakura(-22 * s * spread, -92 * s);
        drawSakura(24 * s * spread, -78 * s);
        drawSakura(-2 * s, -108 * s);
      }
    } else if (archetype === 1) {
      // ===== KIỂU 2: CÂY TÁN TRÒN ĐÔI THANH THOÁT =====
      // 2 vòm tròn chồng nhẹ: Vòm dưới trái (-14*s, -82*s) & Vòm trên phải (16*s, -95*s) + chùm con (32*s, -76*s)
      canopyG
        .circle(-14 * s * spread, -82 * s, 26 * s * radiusMult)
        .circle(16 * s * spread, -95 * s, 28 * s * radiusMult)
        .circle(32 * s * spread, -76 * s, 16 * s * radiusMult)
        .stroke({ color: 0x5D4037, width: 3.5 * s, join: 'round', cap: 'round' });

      // Lớp bóng tán dưới
      canopyG
        .circle(-14 * s * spread, -82 * s, 25.5 * s * radiusMult)
        .circle(16 * s * spread, -95 * s, 27.5 * s * radiusMult)
        .circle(32 * s * spread, -76 * s, 15.5 * s * radiusMult)
        .fill(backCol);

      // Lớp tán chính
      canopyG
        .circle(-10 * s * spread, -86 * s, 23 * s * radiusMult)
        .circle(14 * s * spread, -98 * s, 24 * s * radiusMult)
        .circle(28 * s * spread, -78 * s, 13 * s * radiusMult)
        .fill(mainCol);

      // Vòm sáng trên hình chiếc lá nắng
      canopyG
        .circle(-6 * s * spread, -92 * s, 16 * s * radiusMult)
        .circle(18 * s * spread, -104 * s, 17 * s * radiusMult)
        .fill(topCol);

      // Vệt sáng nắng hình chiếc lá (leaf highlight dappled strokes)
      const drawLeafHighlight = (x: number, y: number, col: number) => {
        canopyG
          .moveTo(x - 4 * s, y)
          .quadraticCurveTo(x, y - 3 * s, x + 4 * s, y)
          .quadraticCurveTo(x, y + 3 * s, x - 4 * s, y)
          .closePath()
          .fill(col);
      };
      drawLeafHighlight(-12 * s * spread, -88 * s, topCol);
      drawLeafHighlight(20 * s * spread, -102 * s, topCol);
      drawLeafHighlight(8 * s * spread, -90 * s, topCol);

      if (currentTheme.id === 'winter') {
        canopyG
          .ellipse(-14 * s * spread, -94 * s, 19 * s * radiusMult, 7.5 * s)
          .ellipse(16 * s * spread, -107 * s, 21 * s * radiusMult, 8.5 * s)
          .fill(0xFFFFFF)
          .stroke({ color: 0xBBDEFB, width: 2.0 * s });
      } else if (currentTheme.id === 'autumn') {
        drawLeafHighlight(-16 * s * spread, -82 * s, 0xEF6C00);
        drawLeafHighlight(18 * s * spread, -96 * s, 0xF9A825);
        drawLeafHighlight(30 * s * spread, -76 * s, 0xD84315);
      } else if (currentTheme.id === 'summer') {
        drawLeafHighlight(-14 * s * spread, -82 * s, 0x81C784);
        drawLeafHighlight(16 * s * spread, -96 * s, 0xAED581);
      }
    } else {
      // ===== KIỂU 3: CÂY TÁN HÌNH NÓN / NGÂN HẠNH CỔ ĐIỂN =====
      // 3 tầng nón tháp thuôn dài thanh lịch: Đế rộng, Tầng giữa, Đỉnh tháp
      canopyG
        .roundRect(-25 * s * spread, -76 * s, 50 * s * spread, 26 * s * radiusMult, 12 * s)
        .roundRect(-19 * s * spread, -96 * s, 38 * s * spread, 24 * s * radiusMult, 10 * s)
        .roundRect(-12 * s * spread, -116 * s, 24 * s * spread, 22 * s * radiusMult, 8 * s)
        .stroke({ color: 0x5D4037, width: 3.5 * s, join: 'round', cap: 'round' });

      // Lớp bóng tán dưới
      canopyG
        .roundRect(-24.5 * s * spread, -75.5 * s, 49 * s * spread, 25 * s * radiusMult, 11 * s)
        .roundRect(-18.5 * s * spread, -95.5 * s, 37 * s * spread, 23 * s * radiusMult, 9 * s)
        .roundRect(-11.5 * s * spread, -115.5 * s, 23 * s * spread, 21 * s * radiusMult, 7 * s)
        .fill(backCol);

      // Lớp tán chính
      canopyG
        .roundRect(-22 * s * spread, -78 * s, 44 * s * spread, 22 * s * radiusMult, 10 * s)
        .roundRect(-16 * s * spread, -98 * s, 32 * s * spread, 20 * s * radiusMult, 8 * s)
        .roundRect(-9 * s * spread, -118 * s, 18 * s * spread, 18 * s * radiusMult, 6 * s)
        .fill(mainCol);

      // Vòm sáng trên
      canopyG
        .roundRect(-16 * s * spread, -81 * s, 32 * s * spread, 12 * s * radiusMult, 6 * s)
        .roundRect(-11 * s * spread, -101 * s, 22 * s * spread, 11 * s * radiusMult, 5 * s)
        .roundRect(-6 * s * spread, -120 * s, 12 * s * spread, 10 * s * radiusMult, 4 * s)
        .fill(topCol);

      // Điểm xuyết chi tiết đặc trưng
      if (currentTheme.id === 'winter') {
        // Từng bậc lá thông phủ tuyết trắng
        canopyG
          .roundRect(-23 * s * spread, -80 * s, 46 * s * spread, 7 * s, 3.5 * s)
          .roundRect(-17 * s * spread, -100 * s, 34 * s * spread, 6.5 * s, 3 * s)
          .roundRect(-10 * s * spread, -120 * s, 20 * s * spread, 6 * s, 3 * s)
          .fill(0xFFFFFF)
          .stroke({ color: 0xBBDEFB, width: 1.8 * s });
      } else if (currentTheme.id === 'autumn') {
        // Lá quạt ngân hạnh vàng óng ả
        const drawGinkgoLeaf = (x: number, y: number) => {
          canopyG
            .moveTo(x, y)
            .quadraticCurveTo(x - 5 * s, y - 6 * s, x, y - 8 * s)
            .quadraticCurveTo(x + 5 * s, y - 6 * s, x, y)
            .closePath()
            .fill(0xFFD54F);
        };
        drawGinkgoLeaf(-12 * s * spread, -74 * s);
        drawGinkgoLeaf(10 * s * spread, -76 * s);
        drawGinkgoLeaf(-8 * s * spread, -94 * s);
        drawGinkgoLeaf(6 * s * spread, -96 * s);
        drawGinkgoLeaf(0, -114 * s);
      }
    }
  };

  renderCanopy(seasonThemeId);
  c.redrawCanopy = renderCanopy;
  c.getFootY = () => c.y + 3 * s;

  // Tự động cập nhật tán lá khi có sự kiện chuyển mùa toàn cục
  const unsub = globalEventBus.on('season:changed', (e) => {
    if (e?.season) renderCanopy(e.season as SeasonThemeId);
  });
  c.on('destroyed', unsub);

  return c;
}

/**
 * [5B-05]: Vẽ khóm dừa nhiệt đới bờ biển đẹp như tranh vẽ (3 tàu lá cong phiến bản rộng + chùm dừa + hoa dâm bụt)
 */
export function drawSummerTropicalPalmCorner(
  g: Graphics,
  s: number = 1.0,
  _inner?: { color: number; width: number }
): void {
  // 1. 3 Tàu lá dừa cong mềm mại tỏa ra 3 góc nghiêng 15°, 38°, 62°
  const frondAngles = [0.26, 0.66, 1.08];
  const frondLengths = [128 * s, 146 * s, 118 * s];

  for (let fIdx = 0; fIdx < 3; fIdx++) {
    const angle = frondAngles[fIdx]!;
    const fLen = frondLengths[fIdx]!;

    const midX = Math.cos(angle - 0.12) * (fLen * 0.55);
    const midY = Math.sin(angle - 0.12) * (fLen * 0.55) + 12 * s;
    const endX = Math.cos(angle) * fLen;
    const endY = Math.sin(angle) * fLen + 28 * s;

    // Sống lá dừa vuốt thon
    g.moveTo(0, 0)
      .quadraticCurveTo(midX, midY, endX, endY)
      .stroke({ color: 0x4A2535, width: 4.8 * s, cap: 'round' });
    g.moveTo(0, 0)
      .quadraticCurveTo(midX, midY, endX, endY)
      .stroke({ color: 0x8BC34A, width: 3.0 * s, cap: 'round' });

    // Phiến lá bản rộng uốn cong mềm mại (curved tropical leaflets)
    const leafletCount = 10;
    for (let i = 2; i <= leafletCount; i++) {
      const t = i / leafletCount;
      const bx = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * midX + t * t * endX;
      const by = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * midY + t * t * endY;

      const leafLen = (18 + Math.sin(t * Math.PI) * 18) * s;
      const leafAngle = angle + 0.45 + (t - 0.5) * 0.3;

      const tipX = bx + Math.cos(leafAngle) * leafLen;
      const tipY = by + Math.sin(leafAngle) * leafLen + 8 * s;

      const cp1x = bx + Math.cos(leafAngle - 0.2) * (leafLen * 0.5);
      const cp1y = by + Math.sin(leafAngle - 0.2) * (leafLen * 0.5);
      const cp2x = bx + Math.cos(leafAngle + 0.2) * (leafLen * 0.5);
      const cp2y = by + Math.sin(leafAngle + 0.2) * (leafLen * 0.5) + 3 * s;

      g.moveTo(bx, by)
        .bezierCurveTo(cp1x, cp1y, tipX, tipY - 2 * s, tipX, tipY)
        .bezierCurveTo(cp2x, cp2y, bx + 2 * s, by + 2 * s, bx, by)
        .closePath()
        .fill(i % 2 === 0 ? 0x2E7D32 : 0x43A047)
        .stroke({ color: 0x4A2535, width: 1.2 * s, join: 'round' });
    }
  }

  // 2. Chùm 3 quả dừa xiêm tròn đầy ở ngay góc cuống lá
  const drawPlumpCoconut = (cx: number, cy: number, r: number) => {
    g.ellipse(cx, cy, r * 1.15, r * 0.95)
      .fill(0xAED581)
      .stroke({ color: 0x4A2535, width: 1.8 * s });
    g.ellipse(cx - r * 0.3, cy - r * 0.3, r * 0.45, r * 0.25)
      .fill(0xFDD835);
    g.circle(cx + r * 0.4, cy - r * 0.2, 1.8 * s)
      .fill(0x5D4037);
  };
  drawPlumpCoconut(20 * s, 18 * s, 8.5 * s);
  drawPlumpCoconut(32 * s, 24 * s, 9.5 * s);
  drawPlumpCoconut(22 * s, 32 * s, 8.0 * s);

  // 3. Hai bông hoa Dâm Bụt & Hoa Sứ Nhiệt Đới
  // Bông 1: Hoa Dâm Bụt đỏ cam cánh xòe
  const hx = 42 * s;
  const hy = 16 * s;
  for (let a = 0; a < 5; a++) {
    const ang = (a * 2 * Math.PI) / 5;
    const px = hx + Math.cos(ang) * 9 * s;
    const py = hy + Math.sin(ang) * 9 * s;
    g.circle(px, py, 6 * s).fill(0xFF5252).stroke({ color: 0x4A2535, width: 1.2 * s });
  }
  g.circle(hx, hy, 4.5 * s).fill(0xFF7043);
  g.moveTo(hx, hy)
    .lineTo(hx + 14 * s, hy - 6 * s)
    .stroke({ color: 0xFFD54F, width: 2.2 * s, cap: 'round' });
  g.circle(hx + 14 * s, hy - 6 * s, 2 * s).fill(0xE91E63);

  // Bông 2: Hoa Sứ Nhiệt Đới (Plumeria) cánh trắng nhụy vàng
  const px = 14 * s;
  const py = 44 * s;
  for (let a = 0; a < 5; a++) {
    const ang = (a * 2 * Math.PI) / 5 - 0.3;
    const fx = px + Math.cos(ang) * 8 * s;
    const fy = py + Math.sin(ang) * 8 * s;
    g.ellipse(fx, fy, 6 * s, 4 * s).fill(0xFFFFFF).stroke({ color: 0x4A2535, width: 1.1 * s });
  }
  g.circle(px, py, 4 * s).fill(0xFBC02D);
}

/**
 * 23. CÀNH CÂY TIỀN CẢNH ĐỒNG BỘ 4 MÙA (4Z-03)
 * Thay thế hoàn toàn 3 quả bóng tròn cũ bằng tác phẩm cành cây nghệ thuật đung đưa theo gió:
 * - 🌸 Xuân: Cành gỗ nâu uốn lượn điểm hoa Sakura 5 cánh có khấc chữ V, nhụy vàng hồng và nụ hoa nhỏ
 * - ☀️ Hạ: Tàu lá dừa xẻ phiến cong mềm mại đung đưa trong nắng gió hè + chùm quả dừa non
 * - 🍂 Thu: Cành phong đỏ 5 thùy đỏ cam + lá ngân hạnh vàng hình quạt óng ả
 * - ❄️ Đông: Cành thông tuyết phủ dày phồng trắng tuyết + quả thông nâu & nhũ băng lấp lánh
 */
export function createCherryBlossomBranch(
  scale: number = 1,
  flip: boolean = false,
  initialSeason: SeasonThemeId = 'spring'
): Container {
  const c = new Container();
  c.label = 'CherryBlossomForegroundBranch';
  const g = new Graphics();
  c.addChild(g);

  const s = scale;
  const inner = { color: 0x6B3A5B, width: 1.2 * s };

  const renderSeasonalBranch = (season: SeasonThemeId = 'spring') => {
    g.clear();

    if (season === 'spring') {
      // 🌸 MÙA XUÂN: CÀNH HOA ANH ĐÀO SAKURA NGHỆ THUẬT
      g.moveTo(0, 0)
        .bezierCurveTo(35 * s, 12 * s, 70 * s, 26 * s, 105 * s, 48 * s)
        .stroke({ color: 0x5D4037, width: 5.5 * s, cap: 'round' });
      g.moveTo(48 * s, 18 * s)
        .quadraticCurveTo(70 * s, 8 * s, 92 * s, 14 * s)
        .stroke({ color: 0x5D4037, width: 3.8 * s, cap: 'round' });
      g.moveTo(76 * s, 32 * s)
        .quadraticCurveTo(90 * s, 44 * s, 108 * s, 62 * s)
        .stroke({ color: 0x5D4037, width: 3.0 * s, cap: 'round' });
      g.moveTo(25 * s, 8 * s)
        .quadraticCurveTo(32 * s, 0 * s, 44 * s, 4 * s)
        .stroke({ color: 0x5D4037, width: 2.2 * s, cap: 'round' });

      const drawSakuraBlossom = (cx: number, cy: number, r: number, angleOffset: number = 0) => {
        for (let i = 0; i < 5; i++) {
          const a = angleOffset + (i * 2 * Math.PI) / 5 - Math.PI / 2;
          const pDist = r * 0.72;
          const px = cx + Math.cos(a) * pDist;
          const py = cy + Math.sin(a) * pDist;
          g.ellipse(px, py, r * 0.52, r * 0.38)
            .fill(0xFFE5EC)
            .stroke({ color: 0xF72585, width: 1.1 * s, alpha: 0.7 });
        }
        g.circle(cx, cy, r * 0.38).fill(0xF72585);
        g.circle(cx, cy, r * 0.20).fill(0xFFE082);
      };

      drawSakuraBlossom(46 * s, 12 * s, 9.5 * s, 0.2);
      drawSakuraBlossom(82 * s, 18 * s, 10.5 * s, 0.7);
      drawSakuraBlossom(78 * s, 36 * s, 11.5 * s, -0.4);
      drawSakuraBlossom(104 * s, 48 * s, 10.0 * s, 0.5);
      drawSakuraBlossom(108 * s, 64 * s, 8.5 * s, -0.2);
      drawSakuraBlossom(38 * s, 4 * s, 7.5 * s, 0.9);

      g.circle(96 * s, 12 * s, 3.8 * s).fill(0xF72585).stroke(inner);
      g.circle(115 * s, 68 * s, 3.5 * s).fill(0xF72585).stroke(inner);
    } else if (season === 'summer') {
      // ☀️ MÙA HẠ: KHÓM DỪA NHIỆT ĐỚI BỜ BIỂN & HOA DÂM BỤT (5B-05)
      drawSummerTropicalPalmCorner(g, s, inner);
    } else if (season === 'autumn') {
      // 🍂 MÙA THU: CÀNH PHONG ĐỎ & LÁ NGÂN HẠNH VÀNG HÌNH QUẠT
      g.moveTo(0, 0)
        .bezierCurveTo(40 * s, 14 * s, 75 * s, 28 * s, 110 * s, 54 * s)
        .stroke({ color: 0x5D4037, width: 4.8 * s, cap: 'round' });
      g.moveTo(50 * s, 20 * s)
        .quadraticCurveTo(72 * s, 12 * s, 96 * s, 18 * s)
        .stroke({ color: 0x5D4037, width: 3.2 * s, cap: 'round' });

      const drawMapleLeaf = (cx: number, cy: number, size: number, color: number) => {
        g.moveTo(cx, cy)
          .lineTo(cx - size * 0.5, cy - size * 0.4)
          .lineTo(cx - size * 0.75, cy - size * 0.1)
          .lineTo(cx - size * 0.35, cy + size * 0.2)
          .lineTo(cx, cy - size * 0.9)
          .lineTo(cx + size * 0.35, cy + size * 0.2)
          .lineTo(cx + size * 0.75, cy - size * 0.1)
          .lineTo(cx + size * 0.5, cy - size * 0.4)
          .closePath()
          .fill(color)
          .stroke({ color: 0x5D4037, width: 1.4 * s });
      };

      const drawGinkgoLeaf = (cx: number, cy: number, r: number) => {
        g.moveTo(cx, cy)
          .arc(cx, cy, r, -Math.PI * 0.75, -Math.PI * 0.25)
          .closePath()
          .fill(0xFDD835)
          .stroke({ color: 0xEF6C00, width: 1.2 * s });
      };

      drawMapleLeaf(45 * s, 16 * s, 14 * s, 0xD84315);
      drawMapleLeaf(80 * s, 24 * s, 16 * s, 0xBF360C);
      drawMapleLeaf(105 * s, 52 * s, 15 * s, 0xE65100);
      drawMapleLeaf(72 * s, 42 * s, 13 * s, 0xEF6C00);

      drawGinkgoLeaf(62 * s, 12 * s, 11 * s);
      drawGinkgoLeaf(96 * s, 34 * s, 12 * s);
      drawGinkgoLeaf(32 * s, 6 * s, 9.5 * s);
    } else {
      // ❄️ MÙA ĐÔNG: CÀNH THÔNG PHỦ TUYẾT DÀY & QUẢ THÔNG
      g.moveTo(0, 0)
        .bezierCurveTo(40 * s, 12 * s, 75 * s, 26 * s, 112 * s, 46 * s)
        .stroke({ color: 0x4E342E, width: 5.2 * s, cap: 'round' });
      g.moveTo(48 * s, 18 * s)
        .quadraticCurveTo(70 * s, 8 * s, 94 * s, 12 * s)
        .stroke({ color: 0x4E342E, width: 3.5 * s, cap: 'round' });

      const drawPineCluster = (cx: number, cy: number, r: number) => {
        g.ellipse(cx, cy + 4 * s, r, r * 0.65).fill(0x1B5E20).stroke({ color: 0x0D3311, width: 1.5 * s });
      };
      drawPineCluster(42 * s, 16 * s, 16 * s);
      drawPineCluster(76 * s, 26 * s, 18 * s);
      drawPineCluster(106 * s, 44 * s, 16 * s);
      drawPineCluster(84 * s, 12 * s, 14 * s);

      const drawSnowCap = (cx: number, cy: number, rx: number, ry: number) => {
        g.ellipse(cx, cy - 3 * s, rx, ry)
          .fill(0xFFFFFF)
          .stroke({ color: 0xBBDEFB, width: 1.8 * s });
        g.circle(cx - rx * 0.35, cy - 3 * s, ry * 0.6).fill(0xFFFFFF);
        g.circle(cx + rx * 0.35, cy - 3 * s, ry * 0.55).fill(0xFFFFFF);
      };
      drawSnowCap(42 * s, 12 * s, 16 * s, 6 * s);
      drawSnowCap(76 * s, 22 * s, 18 * s, 7 * s);
      drawSnowCap(106 * s, 40 * s, 16 * s, 6 * s);
      drawSnowCap(84 * s, 8 * s, 14 * s, 5.5 * s);

      const drawPinecone = (cx: number, cy: number, r: number) => {
        g.ellipse(cx, cy, r * 0.6, r).fill(0x5D4037).stroke({ color: 0x3E2723, width: 1.2 * s });
      };
      drawPinecone(56 * s, 28 * s, 6 * s);
      drawPinecone(92 * s, 36 * s, 7 * s);

      g.moveTo(76 * s, 34 * s).lineTo(74 * s, 44 * s).lineTo(78 * s, 34 * s).closePath().fill(0xE1F5FE);
      g.moveTo(106 * s, 50 * s).lineTo(104 * s, 62 * s).lineTo(108 * s, 50 * s).closePath().fill(0xE1F5FE);
    }
  };

  renderSeasonalBranch(initialSeason);
  (c as Container & { updateSeason?: typeof renderSeasonalBranch }).updateSeason = renderSeasonalBranch;

  if (flip) {
    c.scale.x = -1;
  }
  return c;
}

