import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS, type GroundEntityContainer } from './types';
import { backdropRegistry } from './scene/backdrop/reactive-registry';
export { backdrop } from './scene/backdrop';
export type { BackdropController, BackdropEffectName, BackdropEffectOptions } from './scene/backdrop';
import { StyleKit, STROKE_COLOR } from './style/stylekit';
import { createAutoFitText } from './scene/backdrop/text-autofit';
import {
  toaA2LayerManager,
  TOA_A2_LAYER_MANIFEST,
  type ToaA2LayerId,
} from './scene/backdrop/a2-layers';
export { toaA2LayerManager, TOA_A2_LAYER_MANIFEST };
export type { ToaA2LayerId };

import {
  createStoneBench,
  createPhoenixTree,
  createTerminaliaTree,
  createPalmTree,
  createTeaStand,
  createCuteBus,
  createBackpackStudent,
  createBougainvilleaTree,
  createFlowerBed,
  createFlowerPot,
  createCherryBlossomTree,
} from './props';

/**
 * HẰNG SỐ DẤU ẤN VĂN HÓA & LỊCH SỬ ĐẠI HỌC KINH TẾ QUỐC DÂN (NEU)
 * VÀ LỄ HỘI TRI ÂN NGÀY PHỤ NỮ VIỆT NAM 20/10
 */
export const NEU_ANNIVERSARY_TEXT = '70 NĂM NEU 1956-2026';
export const NEU_BUS_STOP_TEXT = '207 GIẢI PHÓNG';
export const STANFORD_SIGN_TEXT = 'Stanford Phố Vọng';
export const HALL_A_NAME = 'HỘI TRƯỜNG A';
export const TRIBUTE_TEXT = 'Chúc mừng 20/10';

/**
 * Biến toàn cục và hàm chuyển đổi Băng rôn Tri ân 20/10
 */
let _tributeBannerActive: boolean = false;
let _tributeBannerContainerRef: Container | null = null;

export function isTributeBannerActive(): boolean {
  return _tributeBannerActive;
}

export function setTributeBanner(active: boolean): void {
  _tributeBannerActive = active;
  if (_tributeBannerContainerRef) {
    _tributeBannerContainerRef.visible = active;
  }
}

/**
 * Điều khiển bật / tắt từng lớp của Tòa A2 để debug
 */
export function setToaA2LayerVisibility(id: ToaA2LayerId, visible: boolean): void {
  toaA2LayerManager.setLayerVisibility(id, visible);
}

export function isolateToaA2Layer(id: ToaA2LayerId | null): void {
  toaA2LayerManager.isolateLayer(id);
}

export function showAllToaA2Layers(): void {
  toaA2LayerManager.showAllLayers();
}

/**
 * 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Đại học Kinh tế Quốc dân)
 * Phong cách Pháp cổ điển đặc trưng: tường vàng bơ, hàng cột lớn, mái tam giác,
 * ban công vòm tròn, bậc thềm tam cấp, cờ đỏ và băng rôn kỷ niệm 70 năm & 20/10.
 * 100% đường nét chuẩn StyleKit với viền mận #6B3A5B.
 */
export function createNhaVanHoa(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 210 * scale;
  const w = 340 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // 1. Thân nhà chính (Màu vàng bơ ấm áp theo DESIGN.md)
  g.roundRect(0, 40 * scale, w, h - 40 * scale, 8 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // 2. Mái dốc tam giác cổ điển (Pediment / Triangular gable)
  const pedTopX = w / 2;
  const pedTopY = 4 * scale;
  const pedLeftX = 10 * scale;
  const pedRightX = w - 10 * scale;
  const pedBaseY = 42 * scale;

  // Khối tam giác mái
  g.poly([
    pedLeftX, pedBaseY,
    pedTopX, pedTopY,
    pedRightX, pedBaseY,
  ])
    .fill(WORLD_COLORS.butter)
    .stroke(outer);

  // Đường gờ trang trí bên trong tam giác
  g.poly([
    pedLeftX + 16 * scale, pedBaseY - 4 * scale,
    pedTopX, pedTopY + 12 * scale,
    pedRightX - 16 * scale, pedBaseY - 4 * scale,
  ])
    .stroke(inner);

  // Huy hiệu / Phù điêu tròn cách điệu giữa trán tường
  g.circle(pedTopX, pedTopY + 22 * scale, 10 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(inner);
  g.circle(pedTopX, pedTopY + 22 * scale, 6 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke({ ...inner, width: 1.2 * scale });

  // 3. Tầng 2: Ban công vòm tròn (4 vòm cửa kiểu Pháp)
  const archW = 44 * scale;
  const archH = 50 * scale;
  const archStartX = 38 * scale;
  const archSpacing = 68 * scale;

  for (let i = 0; i < 4; i++) {
    const ax = archStartX + i * archSpacing;
    const ay = 52 * scale;

    // Vòm cửa thụt sâu vào trong (màu vàng sẫm tạo chiều sâu kiến trúc)
    g.roundRect(ax, ay, archW, archH, 8 * scale)
      .fill(0xf4ce66)
      .stroke(inner);

    // Cửa kính bên trong vòm
    g.roundRect(ax + 6 * scale, ay + 12 * scale, archW - 12 * scale, archH - 12 * scale, 4 * scale)
      .fill(0x562b46)
      .stroke(inner);
  }

  // Lan can ban công sắt mỹ thuật màu mận đậm
  g.roundRect(24 * scale, 98 * scale, w - 48 * scale, 12 * scale, 3 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);
  for (let x = 32 * scale; x < w - 36 * scale; x += 10 * scale) {
    g.moveTo(x, 100 * scale).lineTo(x, 110 * scale).stroke(inner);
  }

  // 4. Hàng đại cột Ionic bề thế
  const colW = 16 * scale;
  const colBaseW = 24 * scale;
  const colStartY = 42 * scale;
  const colEndY = 175 * scale;

  const colPositions = [
    30 * scale,
    102 * scale,
    174 * scale,
    246 * scale,
  ];

  for (const cx of colPositions) {
    // Đầu cột uốn lượn (Capital)
    g.roundRect(cx - 3 * scale, colStartY, colW + 6 * scale, 10 * scale, 3 * scale)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(inner);

    // Thân cột vàng bơ
    g.rect(cx, colStartY + 10 * scale, colW, colEndY - colStartY - 24 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(inner);
    // Đường sọc gân chỉ cột
    g.moveTo(cx + colW / 2, colStartY + 12 * scale)
      .lineTo(cx + colW / 2, colEndY - 16 * scale)
      .stroke({ ...inner, color: 0xe6bf55, width: 1.5 * scale });

    // Chân bệ cột màu mận sẫm (Pedestal)
    g.roundRect(cx - (colBaseW - colW) / 2, colEndY - 14 * scale, colBaseW, 14 * scale, 3 * scale)
      .fill(0x8c4a6e)
      .stroke(inner);
  }

  // 5. Tầng 1: Cửa ra vào đại sảnh
  for (let i = 0; i < 3; i++) {
    const dx = 58 * scale + i * 72 * scale;
    const dy = 120 * scale;
    g.roundRect(dx, dy, 48 * scale, 55 * scale, 6 * scale)
      .fill(0x4a233e)
      .stroke(outer);
  }

  // 6. Biển hiệu "HỘI TRƯỜNG A" đặt ở mặt tiền bên trái
  const hallABoxW = 44 * scale;
  const hallABoxH = 22 * scale;
  const hallABoxX = 14 * scale;
  const hallABoxY = 115 * scale;

  g.roundRect(hallABoxX, hallABoxY, hallABoxW, hallABoxH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(inner);

  // 7. Bậc thềm tam cấp vươn rộng xuống sân
  const steps = 4;
  for (let s = 0; s < steps; s++) {
    const stepW = w + 16 * scale + s * 16 * scale;
    const stepH = 8 * scale;
    const stepX = (w - stepW) / 2;
    const stepY = h - 35 * scale + s * stepH;

    g.roundRect(stepX, stepY, stepW, stepH + 2 * scale, 3 * scale)
      .fill(s % 2 === 0 ? 0x9c5b40 : 0xb57052)
      .stroke(inner);
  }

  // 8. Dây cờ tam giác đỏ - vàng chăng ngang mặt tiền (Reactive to Wind)
  const buntingG = new Graphics();
  const numFlags = 12;
  const flagSpan = (w - 30 * scale) / numFlags;

  const renderBunting = (windStrength: number = 0, phase: number = 0) => {
    buntingG.clear();
    const sagBase = 11 * scale;
    const windLift = Math.sin(phase * 3.5) * 6 * scale * windStrength;

    buntingG.moveTo(15 * scale, 48 * scale)
      .quadraticCurveTo(w / 2, 60 * scale + windLift, w - 15 * scale, 48 * scale)
      .stroke({ width: 2 * scale, color: STROKE_COLOR });

    for (let f = 0; f < numFlags; f++) {
      const fx = 18 * scale + f * flagSpan;
      const t = f / numFlags;
      const baseFy = 48 * scale + Math.sin(t * Math.PI) * sagBase;
      const flagFlutterY = Math.sin(phase * 4.2 + f * 0.9) * 5 * scale * windStrength;
      const flagFlutterX = Math.cos(phase * 3.0 + f * 0.7) * 4 * scale * windStrength;
      const fy = baseFy + flagFlutterY;
      const fColor = f % 2 === 0 ? WORLD_COLORS.dangerSoft : WORLD_COLORS.butter;

      buntingG.poly([
        fx, fy,
        fx + flagSpan * 0.8, fy + 1 * scale,
        fx + flagSpan * 0.4 + flagFlutterX, fy + 14 * scale + flagFlutterY,
      ])
        .fill(fColor)
        .stroke(inner);
    }
  };
  renderBunting(0, 0);

  // 9. Băng rôn đỏ trang trọng: "70 NĂM NEU 1956-2026" (Auto-Fit Text, Reactive to Wind)
  const bannerContainer = new Container();
  const bannerW = 200 * scale;
  const bannerH = 24 * scale;
  const bannerX = (w - bannerW) / 2;
  const bannerY = 86 * scale;
  const bannerG = new Graphics();

  // Dải băng rôn đỏ tươi
  bannerG.roundRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(outer);
  // Viền vàng kim loại bên trong băng rôn
  bannerG.roundRect(-bannerW / 2 + 3 * scale, -bannerH / 2 + 2.5 * scale, bannerW - 6 * scale, bannerH - 5 * scale, 2 * scale)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.butter });

  bannerContainer.addChild(bannerG);
  bannerContainer.x = bannerX + bannerW / 2;
  bannerContainer.y = bannerY + bannerH / 2;

  // 10. Băng rôn tùy chọn "Chúc mừng 20/10" Tri ân Phụ nữ (TRIBUTE_TEXT)
  const tributeBannerContainer = new Container();
  const tributeW = 160 * scale;
  const tributeH = 20 * scale;
  const tributeG = new Graphics();

  // Nền hồng hoa sen ấm áp
  tributeG.roundRect(-tributeW / 2, -tributeH / 2, tributeW, tributeH, 4 * scale)
    .fill(WORLD_COLORS.accentLotus)
    .stroke(outer);
  tributeG.roundRect(-tributeW / 2 + 2 * scale, -tributeH / 2 + 2 * scale, tributeW - 4 * scale, tributeH - 4 * scale, 2 * scale)
    .stroke({ width: 1.2 * scale, color: 0xffffff });

  // 2 Nơ hoa nhỏ ở 2 đầu băng rôn
  tributeG.circle(-tributeW / 2 + 6 * scale, 0, 3 * scale).fill(WORLD_COLORS.butter);
  tributeG.circle(tributeW / 2 - 6 * scale, 0, 3 * scale).fill(WORLD_COLORS.butter);

  tributeBannerContainer.addChild(tributeG);
  tributeBannerContainer.x = bannerX + bannerW / 2;
  tributeBannerContainer.y = bannerY + bannerH + 14 * scale;
  tributeBannerContainer.visible = _tributeBannerActive;
  _tributeBannerContainerRef = tributeBannerContainer;

  const tributeLabel = createAutoFitText(TRIBUTE_TEXT, {
    maxWidth: tributeW - 24 * scale,
    maxHeight: tributeH - 4 * scale,
    initialFontSize: 9.5 * scale,
    minFontSize: 6 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  tributeBannerContainer.addChild(tributeLabel);

  c.addChild(g);
  c.addChild(buntingG);
  c.addChild(bannerContainer);
  c.addChild(tributeBannerContainer);

  // Auto-fit text biển "HỘI TRƯỜNG A"
  const labelHallA = createAutoFitText(HALL_A_NAME, {
    maxWidth: hallABoxW - 6 * scale,
    maxHeight: hallABoxH - 4 * scale,
    initialFontSize: 7.5 * scale,
    minFontSize: 5 * scale,
    fill: WORLD_COLORS.butter,
    fontWeight: '800',
  });
  labelHallA.x = hallABoxX + hallABoxW / 2;
  labelHallA.y = hallABoxY + hallABoxH / 2;
  c.addChild(labelHallA);

  // Auto-fit text băng rôn "70 NĂM NEU 1956-2026"
  const labelAnniversary = createAutoFitText(NEU_ANNIVERSARY_TEXT, {
    maxWidth: bannerW - 14 * scale,
    maxHeight: bannerH - 4 * scale,
    initialFontSize: 10 * scale,
    minFontSize: 6 * scale,
    fill: WORLD_COLORS.butter,
    fontWeight: '800',
    letterSpacing: 0.5 * scale,
  });
  bannerContainer.addChild(labelAnniversary);

  // Đăng ký thành phần phản ứng cờ & băng rôn với backdropRegistry
  backdropRegistry.registerBunting({
    setWind: (windStrength, phase) => {
      renderBunting(windStrength, phase);
      bannerContainer.rotation = Math.sin(phase * 2.2) * 0.035 * windStrength;
      tributeBannerContainer.rotation = Math.cos(phase * 2.0) * 0.04 * windStrength;
    },
    reset: () => {
      renderBunting(0, 0);
      bannerContainer.rotation = 0;
      tributeBannerContainer.rotation = 0;
    },
  });
  backdropRegistry.registerLandmark('nhaVanHoa', c);

  return c;
}

/**
 * 2. TÒA NHÀ THẾ KỶ A2 (Đại học Kinh tế Quốc dân)
 * Kiến trúc hiện đại hoành tráng: phân chia 7 lớp rõ ràng theo đúng Manifest từ dưới lên:
 * 1. Khối tháp nền & Skybridge
 * 2. Tháp trụ cầu thang tròn
 * 3. Mặt kính xanh + lưới ô kính + giếng trời + đèn phản ứng
 * 4. Bậc thềm & hàng cột sảnh đón tầng trệt
 * 5. Hồ nước khuôn viên & phản chiếu Tòa A2
 * 6. Cây xanh (cọ ven hồ & bồn hoa)
 * 7. Biển hiệu "NEU" trên đỉnh tháp
 */
export function createToaA2(scale: number = 1): Container {
  toaA2LayerManager.clear();
  const root = toaA2LayerManager.rootContainer;
  const h = 260 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // --- THÔNG SỐ KHỐI THÁP 1 & 2 ---
  const t1W = 145 * scale;
  const t1H = 240 * scale;
  const t1X = 20 * scale;
  const t1Y = 15 * scale;

  const bridgeX = t1X + t1W - 6 * scale;
  const bridgeY = t1Y + 80 * scale;
  const bridgeW = 48 * scale;
  const bridgeH = 36 * scale;

  const t2W = 210 * scale;
  const t2H = 225 * scale;
  const t2X = bridgeX + bridgeW - 6 * scale;
  const t2Y = 30 * scale;

  // =========================================================================
  // LỚP 1: KHỐI THÁP NỀN (TOWER BASE & SKYBRIDGE)
  // =========================================================================
  const layerTowerBase = new Container();
  const gBase = new Graphics();

  // Thân tháp 1 tường kem nắng sớm
  gBase.roundRect(t1X, t1Y, t1W, t1H, 6 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // Skybridge cầu nối thư viện trên cao
  gBase.roundRect(bridgeX, bridgeY, bridgeW, bridgeH, 3 * scale)
    .fill(0xa7ece0)
    .stroke(outer);
  // Khung giằng chéo chịu lực của cầu nối (Truss)
  gBase.moveTo(bridgeX, bridgeY).lineTo(bridgeX + bridgeW, bridgeY + bridgeH).stroke(inner);
  gBase.moveTo(bridgeX, bridgeY + bridgeH).lineTo(bridgeX + bridgeW, bridgeY).stroke(inner);

  // Thân tháp 2 tường kem nắng sớm
  gBase.roundRect(t2X, t2Y, t2W, t2H, 8 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(outer);

  // Mái che vòm cong nhẹ hiện đại trên đỉnh tháp 2
  gBase.poly([
    t2X - 8 * scale, t2Y,
    t2X + t2W * 0.45, t2Y - 14 * scale,
    t2X + t2W + 6 * scale, t2Y - 4 * scale,
    t2X + t2W, t2Y + 8 * scale,
    t2X, t2Y + 8 * scale,
  ])
    .fill(0x562b46)
    .stroke(outer);

  layerTowerBase.addChild(gBase);
  toaA2LayerManager.registerLayer('towerBase', layerTowerBase);
  root.addChild(layerTowerBase);

  // =========================================================================
  // LỚP 2: THÁP TRỤ CẦU THANG TRÒN BÊN SƯỜN PHẢI (CYLINDRICAL TOWER)
  // Sửa hình học bằng hình trụ chuẩn: hình chữ nhật bo + elip đỉnh,
  // loại bỏ hoàn toàn đường arc hở gây stroke chéo lòi ra bất thường.
  // =========================================================================
  const layerCylindrical = new Container();
  const gCyl = new Graphics();

  const cylX = t2X + t2W - 24 * scale;
  const cylY = 22 * scale;
  const cylW = 55 * scale;
  const cylH = 235 * scale;

  const capRx = cylW / 2 - 1 * scale;
  const capRy = 9 * scale;
  const capCx = cylX + cylW / 2;
  const capCy = cylY + capRy;

  // 1. Thân hình trụ chữ nhật bo đáy và sườn
  gCyl.roundRect(cylX, cylY + capRy, cylW, cylH - capRy, 10 * scale)
    .fill(0xf4eae3)
    .stroke(outer);

  // 2. Mái vòm nắp elip đỉnh tháp chuẩn xác (closed shape, không gây đường chéo)
  gCyl.ellipse(capCx, capCy, capRx, capRy)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Gờ nắp trang trí elip tầng trong
  gCyl.ellipse(capCx, capCy, capRx - 3 * scale, capRy * 0.65)
    .fill(0xede0d8)
    .stroke(inner);

  // 3. Đai chia tầng bo cong theo hình trụ (tạo chiều sâu 2.5D)
  const band1Y = cylY + cylH * 0.38;
  const band2Y = cylY + cylH * 0.70;
  gCyl.ellipse(capCx, band1Y, capRx, capRy * 0.5).stroke(inner);
  gCyl.ellipse(capCx, band2Y, capRx, capRy * 0.5).stroke(inner);

  // 4. Nan sọc đứng thông gió chạy dài theo thân trụ (vẽ trong một path duy nhất)
  const startY = capCy + capRy + 4 * scale;
  const endY = cylY + cylH - 12 * scale;
  for (let lx = cylX + 10 * scale; lx < cylX + cylW - 8 * scale; lx += 9 * scale) {
    gCyl.moveTo(lx, startY)
      .lineTo(lx, endY);
  }
  gCyl.stroke(inner);

  layerCylindrical.addChild(gCyl);
  toaA2LayerManager.registerLayer('cylindricalTower', layerCylindrical);
  root.addChild(layerCylindrical);

  // =========================================================================
  // LỚP 3: MẶT KÍNH XANH AQUA & CỬA SỔ PHẢN ỨNG (GREEN GLASS & WINDOWS)
  // =========================================================================
  const layerGreenGlass = new Container();
  const gGlass = new Graphics();

  // Kính tháp 1
  const glass1W = t1W - 36 * scale;
  const glass1H = t1H - 50 * scale;
  const glass1X = t1X + 18 * scale;
  const glass1Y = t1Y + 36 * scale;

  gGlass.roundRect(glass1X, glass1Y, glass1W, glass1H, 4 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Lưới khung kính tháp 1 (Mullion grid)
  const cols1 = 4;
  const rows1 = 8;
  const cellW1 = glass1W / cols1;
  const cellH1 = glass1H / rows1;

  for (let col = 1; col < cols1; col++) {
    gGlass.moveTo(glass1X + col * cellW1, glass1Y)
      .lineTo(glass1X + col * cellW1, glass1Y + glass1H)
      .stroke(inner);
  }
  for (let row = 1; row < rows1; row++) {
    gGlass.moveTo(glass1X, glass1Y + row * cellH1)
      .lineTo(glass1X + glass1W, glass1Y + row * cellH1)
      .stroke(inner);
  }

  // Kính tháp 2
  const glass2W = t2W - 46 * scale;
  const glass2H = t2H - 56 * scale;
  const glass2X = t2X + 16 * scale;
  const glass2Y = t2Y + 28 * scale;

  gGlass.roundRect(glass2X, glass2Y, glass2W, glass2H, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Ô giếng trời / vòm kính chữ U khoét lõm đặc trưng của Tòa A2
  gGlass.roundRect(glass2X + glass2W * 0.28, glass2Y + 12 * scale, glass2W * 0.44, glass2H * 0.42, 6 * scale)
    .fill(0x75d8ca)
    .stroke(inner);

  // Lưới ô cửa kính tháp 2
  const cols2 = 6;
  const rows2 = 7;
  const cellW2 = glass2W / cols2;
  const cellH2 = glass2H / rows2;

  for (let cIdx = 1; cIdx < cols2; cIdx++) {
    gGlass.moveTo(glass2X + cIdx * cellW2, glass2Y)
      .lineTo(glass2X + cIdx * cellW2, glass2Y + glass2H)
      .stroke(inner);
  }
  for (let rIdx = 1; rIdx < rows2; rIdx++) {
    gGlass.moveTo(glass2X, glass2Y + rIdx * cellH2)
      .lineTo(glass2X + glass2W, glass2Y + rIdx * cellH2)
      .stroke(inner);
  }

  layerGreenGlass.addChild(gGlass);

  // Cửa sổ hoạt hình phát sáng (sáng/tối từng ô khi blackout / flicker)
  const windowsG = new Graphics();
  const renderWindows = (flickerRate: number = 0, isBlackout: boolean = false) => {
    windowsG.clear();
    if (isBlackout && flickerRate <= 0.1) return;

    for (let col = 0; col < cols1; col++) {
      for (let row = 0; row < rows1; row++) {
        const seed = (col * 17 + row * 23) % 10;
        let lit = false;
        if (flickerRate > 0) {
          lit = Math.sin(col * 3 + row * 7 + Date.now() * 0.01) > (0.6 - flickerRate * 0.8);
        } else {
          lit = seed === 2 || seed === 6 || seed === 8;
        }
        if (lit) {
          const wx = glass1X + col * cellW1 + 2 * scale;
          const wy = glass1Y + row * cellH1 + 2 * scale;
          windowsG.roundRect(wx, wy, cellW1 - 4 * scale, cellH1 - 4 * scale, 2 * scale)
            .fill({ color: flickerRate > 0 ? 0xffea8a : 0xbdf5ea, alpha: flickerRate > 0 ? 0.85 : 0.45 });
        }
      }
    }

    for (let cIdx = 0; cIdx < cols2; cIdx++) {
      for (let rIdx = 0; rIdx < rows2; rIdx++) {
        const seed = (cIdx * 19 + rIdx * 31) % 11;
        let lit = false;
        if (flickerRate > 0) {
          lit = Math.cos(cIdx * 5 + rIdx * 11 + Date.now() * 0.01) > (0.6 - flickerRate * 0.8);
        } else {
          lit = seed === 1 || seed === 5 || seed === 9;
        }
        if (lit) {
          const wx = glass2X + cIdx * cellW2 + 2 * scale;
          const wy = glass2Y + rIdx * cellH2 + 2 * scale;
          windowsG.roundRect(wx, wy, cellW2 - 4 * scale, cellH2 - 4 * scale, 2 * scale)
            .fill({ color: flickerRate > 0 ? 0xffea8a : 0xbdf5ea, alpha: flickerRate > 0 ? 0.85 : 0.45 });
        }
      }
    }
  };
  renderWindows(0, false);
  layerGreenGlass.addChild(windowsG);

  toaA2LayerManager.registerLayer('greenGlass', layerGreenGlass);
  root.addChild(layerGreenGlass);

  // =========================================================================
  // LỚP 4: BẬC THỀM & HÀNG CỘT SẢNH ĐÓN TẦNG TRỆT (STEPS & LOBBY)
  // =========================================================================
  const layerStepsLobby = new Container();
  const gSteps = new Graphics();

  // Hàng cột đại sảnh đón tầng trệt
  const lobbyH = 32 * scale;
  const lobbyY = t2Y + t2H - lobbyH;
  for (let colIdx = 0; colIdx < 5; colIdx++) {
    const lcx = glass2X + 10 * scale + colIdx * 30 * scale;
    gSteps.roundRect(lcx, lobbyY, 8 * scale, lobbyH, 2 * scale)
      .fill(0xffffff)
      .stroke(inner);
  }

  // Bậc thềm tam cấp vươn xuống sân
  const numA2Steps = 3;
  const stepBaseW = t2W * 0.75;
  const stepBaseX = t2X + 10 * scale;
  const stepBaseY = t2Y + t2H - 4 * scale;

  for (let s = 0; s < numA2Steps; s++) {
    const sw = stepBaseW + s * 14 * scale;
    const sh = 5 * scale;
    const sx = stepBaseX - s * 7 * scale;
    const sy = stepBaseY + s * sh;
    gSteps.roundRect(sx, sy, sw, sh + 2 * scale, 2.5 * scale)
      .fill(s % 2 === 0 ? 0xd6c2b4 : 0xe8dbcf)
      .stroke(inner);
  }

  layerStepsLobby.addChild(gSteps);
  toaA2LayerManager.registerLayer('stepsLobby', layerStepsLobby);
  root.addChild(layerStepsLobby);

  // =========================================================================
  // LỚP 5: HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU A2 (LAKE & REFLECTION)
  // =========================================================================
  const layerLake = new Container();
  const lakeW = 380 * scale;
  const lakeH = 70 * scale;
  const lakeContainer = createCampusLake(lakeW, lakeH);
  lakeContainer.x = t1X + 10 * scale;
  lakeContainer.y = t2Y + t2H + 12 * scale;
  layerLake.addChild(lakeContainer);

  toaA2LayerManager.registerLayer('lakeAndReflection', layerLake);
  root.addChild(layerLake);

  // =========================================================================
  // LỚP 6: CÂY XANH VEN HỒ (TREES & FLOWER BEDS)
  // =========================================================================
  const layerTrees = new Container();
  // Bồn hoa ven bờ kè hồ
  const flowerBed = createFlowerBed(lakeW * 0.5, scale);
  flowerBed.x = lakeContainer.x + lakeW * 0.25;
  flowerBed.y = lakeContainer.y + lakeH - 4 * scale;
  layerTrees.addChild(flowerBed);

  toaA2LayerManager.registerLayer('trees', layerTrees);
  root.addChild(layerTrees);

  // =========================================================================
  // LỚP 7: BIỂN HIỆU "NEU" TRÊN ĐỈNH THÁP (NEU SIGN CONTAINER)
  // =========================================================================
  const layerNeuSign = new Container();
  const signBoxW = 60 * scale;
  const signBoxH = 18 * scale;
  const signBoxX = t1X + (t1W - signBoxW) / 2;
  const signBoxY = t1Y + 6 * scale;

  const neuSignBox = new Graphics();
  neuSignBox.roundRect(signBoxX, signBoxY, signBoxW, signBoxH, 4 * scale)
    .fill(0x3d70b2) // Xanh thương hiệu NEU
    .stroke(inner);
  layerNeuSign.addChild(neuSignBox);

  // Auto-fit text "NEU"
  const neuText = createAutoFitText('NEU', {
    maxWidth: signBoxW - 8 * scale,
    maxHeight: signBoxH - 4 * scale,
    initialFontSize: 12 * scale,
    fill: 0xffffff,
    fontWeight: '800',
    letterSpacing: 2 * scale,
  });
  neuText.x = signBoxX + signBoxW / 2;
  neuText.y = signBoxY + signBoxH / 2;
  layerNeuSign.addChild(neuText);

  toaA2LayerManager.registerLayer('neuSign', layerNeuSign);
  root.addChild(layerNeuSign);

  // --- ĐĂNG KÝ VỚI BACKDROP REGISTRY ---
  backdropRegistry.registerLandmark('toaA2', root);
  backdropRegistry.registerWindowsGrid({
    setFlicker: (flickerRate, isBlackout) => renderWindows(flickerRate, isBlackout),
    reset: () => renderWindows(0, false),
  });
  backdropRegistry.registerSign('neu', {
    container: layerNeuSign,
    setFlicker: (flickerRate, isBlackout) => {
      layerNeuSign.alpha = isBlackout ? (flickerRate > 0.3 ? 0.75 : 0.15) : (1.0 - flickerRate * 0.45);
    },
    reset: () => {
      layerNeuSign.alpha = 1.0;
    },
  });

  return root;
}

/**
 * 3. HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU XANH (Campus Reflecting Lake)
 */
export function createCampusLake(width: number = 380, height: number = 70): Container {
  const c = new Container();
  const g = new Graphics();
  const outer = StyleKit.getOuterStrokeOptions(height);
  const inner = StyleKit.getInnerStrokeOptions(height);

  // Bờ kè đá bo tròn bao quanh hồ
  g.roundRect(0, 0, width, height, 16)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(outer);

  // Lòng hồ nước xanh bạc hà mát rượi
  const lakePadding = 5;
  g.roundRect(lakePadding, lakePadding, width - lakePadding * 2, height - lakePadding * 2, 12)
    .fill(0x82ded1)
    .stroke(inner);

  // Mảng phản chiếu mờ ảo của Tòa A2 trên mặt nước
  g.roundRect(width * 0.2, lakePadding + 3, width * 0.55, height * 0.48, 6)
    .fill({ color: 0x99e8dc, alpha: 0.65 });

  // Vài lá sen / súng bập bềnh & bông hoa sen hồng đào tri ân
  const drawLilyPad = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(0x56a699).stroke({ width: 1, color: STROKE_COLOR });
    g.circle(x - 2, y - 2, r * 0.45).fill(WORLD_COLORS.accentPink);
  };

  drawLilyPad(width * 0.12, height * 0.55, 6.5);
  drawLilyPad(width * 0.16, height * 0.42, 5);
  drawLilyPad(width * 0.85, height * 0.48, 6);
  drawLilyPad(width * 0.89, height * 0.62, 4.5);

  c.addChild(g);
  return c;
}

/**
 * 4. QUÁN NƯỚC "STANFORD PHỐ VỌNG" VỈA HÈ (TEXT AUTO-FIT)
 */
export function createStanfordPhoVongStall(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 75 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Mái bạt sọc hồng đào & kem
  const awW = 100 * scale;
  const awH = 24 * scale;
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);
  for (let sx = -awW / 2; sx < awW / 2; sx += 20 * scale) {
    g.rect(sx, -50 * scale, 10 * scale, awH).fill(WORLD_COLORS.bgCream);
  }
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale).stroke(outer);

  // Biển hiệu gỗ "Stanford Phố Vọng"
  const signW = 86 * scale;
  const signH = 22 * scale;
  const signX = -signW / 2;
  const signY = -22 * scale;

  g.roundRect(signX, signY, signW, signH, 5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(outer);

  // Chiếc bàn trà đá thấp
  g.roundRect(-22 * scale, 4 * scale, 44 * scale, 12 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(outer);
  g.roundRect(-18 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(STROKE_COLOR);
  g.roundRect(12 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(STROKE_COLOR);

  // Ấm tích trà xanh & đĩa hướng dương
  g.roundRect(-14 * scale, -2 * scale, 10 * scale, 8 * scale, 3 * scale).fill(WORLD_COLORS.mint).stroke(inner);
  g.circle(8 * scale, 2 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke(inner);

  // 2 Chiếc ghế nhựa lùn vỉa hè
  const drawStool = (x: number, y: number, color: number) => {
    g.roundRect(x - 9 * scale, y, 18 * scale, 6 * scale, 2 * scale).fill(color).stroke(inner);
    g.rect(x - 7 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(inner);
    g.rect(x + 4 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(inner);
  };
  drawStool(-36 * scale, 14 * scale, WORLD_COLORS.mint);
  drawStool(36 * scale, 14 * scale, WORLD_COLORS.accentPink);

  c.addChild(g);

  // Chữ trên biển hiệu dùng Text Auto-Fit
  const signText = createAutoFitText(STANFORD_SIGN_TEXT, {
    maxWidth: signW - 10 * scale,
    maxHeight: signH - 4 * scale,
    initialFontSize: 8.5 * scale,
    minFontSize: 5 * scale,
    fill: STROKE_COLOR,
    fontWeight: '700',
  });
  signText.x = 0;
  signText.y = Math.round(signY + signH / 2);
  c.addChild(signText);

  backdropRegistry.registerLandmark('stanfordStall', c);
  backdropRegistry.registerSign('stanford', {
    container: c,
    setFlicker: (flickerRate, isBlackout) => {
      c.alpha = isBlackout ? (flickerRate > 0.3 ? 0.75 : 0.25) : (1.0 - flickerRate * 0.4);
    },
    reset: () => {
      c.alpha = 1.0;
    },
  });

  return c;
}

/**
 * 5. TRẠM XE BUÝT "207 GIẢI PHÓNG" (TEXT AUTO-FIT)
 */
export function createBusStopShelter(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const h = 85 * scale;
  const w = 110 * scale;
  const outer = StyleKit.getOuterStrokeOptions(h);
  const inner = StyleKit.getInnerStrokeOptions(h);

  // Cột đỡ khung thép
  g.rect(12 * scale, 0, 6 * scale, h).fill(STROKE_COLOR);
  g.rect(w - 18 * scale, 6 * scale, 6 * scale, h - 6 * scale).fill(STROKE_COLOR);

  // Mái che cong nhẹ màu xanh mint
  g.roundRect(0, -10 * scale, w, 14 * scale, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(outer);

  // Vách kính sau trong suốt
  g.roundRect(14 * scale, 4 * scale, w - 28 * scale, h - 24 * scale, 4 * scale)
    .fill({ color: 0xffffff, alpha: 0.6 })
    .stroke(inner);

  // Ghế chờ bằng gỗ
  g.roundRect(20 * scale, h - 28 * scale, w - 40 * scale, 8 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(inner);

  // Biển tròn cắm bên cạnh trạm xe buýt
  const poleX = w + 12 * scale;
  g.rect(poleX - 2 * scale, -24 * scale, 4 * scale, h + 24 * scale).fill(STROKE_COLOR);
  g.circle(poleX, -24 * scale, 15 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(outer);
  g.circle(poleX, -24 * scale, 12 * scale)
    .fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);

  // Auto-fit text "207" trên biển tròn
  const busText = createAutoFitText('207', {
    maxWidth: 20 * scale,
    maxHeight: 18 * scale,
    initialFontSize: 9.5 * scale,
    fill: 0xffffff,
    fontWeight: '800',
  });
  busText.x = Math.round(poleX);
  busText.y = Math.round(-24 * scale);
  c.addChild(busText);

  // Auto-fit text "207 GIẢI PHÓNG" trên nóc trạm
  const stopText = createAutoFitText(NEU_BUS_STOP_TEXT, {
    maxWidth: w - 30 * scale,
    maxHeight: 12 * scale,
    initialFontSize: 7.5 * scale,
    fill: STROKE_COLOR,
    fontWeight: '700',
  });
  stopText.x = Math.round(w / 2);
  stopText.y = Math.round(16 * scale);
  c.addChild(stopText);

  backdropRegistry.registerLandmark('busStop', c);
  return c;
}

/**
 * 6. DÃY NHÀ XA & ĐƯỜNG CHÂN TRỜI HÀ NỘI (MỞ RỘNG VÔ TẬN CHO 21:9 & 32:9)
 */
export function createDistantHanoiSkyline(width: number, plazaTopY: number): Container {
  const c = new Container();
  const g = new Graphics();
  const inner = StyleKit.getInnerStrokeOptions(60);

  const houseW = 85;
  // Bao phủ cực đại từ -500 đến ít nhất 4500px, đảm bảo 21:9 và 32:9 không bao giờ hở mảng trắng
  const startX = -500;
  const endX = Math.max(width + 600, 4500);
  const totalSpan = endX - startX;
  const numBlocks = Math.ceil(totalSpan / houseW) + 2;

  for (let i = 0; i < numBlocks; i++) {
    const hx = startX + i * houseW;
    const hHeight = 55 + ((i * 37) % 50);
    const hColor = i % 2 === 0 ? 0xf7ede6 : 0xf2ded6;

    // Khối nhà cao tầng xa mờ
    g.roundRect(hx, plazaTopY - 105 - hHeight, houseW - 10, hHeight + 45, 5)
      .fill(hColor)
      .stroke(inner);

    // Mái hoặc ăng-ten nhỏ
    if (i % 2 === 1) {
      g.moveTo(hx + houseW / 2, plazaTopY - 105 - hHeight)
        .lineTo(hx + houseW / 2, plazaTopY - 117 - hHeight)
        .stroke(inner);
    }
  }

  c.addChild(g);
  c.alpha = 0.78;
  c.isRenderGroup = true;
  return c;
}

/**
 * LỚP PHỦ HỒNG ẤM TRI ÂN PHỤ NỮ (WARM PINK TRIBUTE OVERLAY)
 * Tạo tông màu hồng phấn nhẹ nhàng tinh tế phủ lên cảnh quan,
 * tôn vinh ngày 20/10 mà vẫn giữ nguyên màu vàng bơ của Hội trường A và kính xanh A2.
 */
export function createWarmPinkTributeOverlay(width: number, height: number): Container {
  const c = new Container();
  c.label = 'WarmPinkTributeOverlay';
  const g = new Graphics();

  // Mở rộng vô tận cho 21:9 và siêu rộng
  const minX = -600;
  const maxX = Math.max(width + 600, 4500);
  const w = maxX - minX;

  // Lớp tint hồng kem ấm áp rất nhẹ
  g.rect(minX, 0, w, height)
    .fill({ color: 0xffeaf2, alpha: 0.07 });

  // Vài trái tim nhỏ xinh xắn bay bổng nhẹ nhàng trong không trung
  const drawFloatingHeart = (x: number, y: number, s: number) => {
    g.circle(x - 3 * s, y - 2 * s, 3 * s).fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
    g.circle(x + 3 * s, y - 2 * s, 3 * s).fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
    g.moveTo(x - 6 * s, y - 1 * s)
      .lineTo(x, y + 6 * s)
      .lineTo(x + 6 * s, y - 1 * s)
      .fill({ color: WORLD_COLORS.accentLotus, alpha: 0.28 });
  };

  const heartStep = 320;
  for (let x = minX + 80; x < maxX; x += heartStep) {
    drawFloatingHeart(x, 140 + ((x * 13) % 180), 1.1);
  }

  c.addChild(g);
  return c;
}

/**
 * 7. BỘ ĐIỀU KHIỂN HOẠT HỌA CẢNH QUAN NEU (NEUBackdropController)
 */
export class NEUBackdropController {
  public bus: Container | null = null;
  public busBaseY: number = 0;
  public busActive: boolean = false;
  public busProgress: number = 0;
  public busSpeed: number = 2.4;
  public busIntervalTimer: number = 6000;
  public busIntervalDuration: number = 22000;

  public lakeRipples: Graphics | null = null;
  public ripplePhase: number = 0;

  public studentSprites: { container: Container; baseFootY: number; bobPhase: number; strollSpeed: number }[] = [];

  constructor(options: {
    bus?: Container;
    busBaseY?: number;
    lakeRipples?: Graphics;
    students?: Container[];
  }) {
    if (options.bus) {
      this.bus = options.bus;
      this.busBaseY = options.busBaseY ?? options.bus.y;
    }
    if (options.lakeRipples) this.lakeRipples = options.lakeRipples;
    if (options.students) {
      this.studentSprites = options.students.map((st, idx) => ({
        container: st,
        baseFootY: (st as unknown as GroundEntityContainer).footY ?? st.y,
        bobPhase: idx * 1.5,
        strollSpeed: (idx % 2 === 0 ? 0.22 : -0.18),
      }));
    }
  }

  public update(delta: number, screenWidth: number): void {
    const dt = delta * 16.66;

    // 1. Xe buýt lăn bánh nhún nhảy trên lòng đường Giải Phóng
    if (this.bus) {
      if (!this.busActive) {
        this.busIntervalTimer -= dt;
        if (this.busIntervalTimer <= 0) {
          this.busActive = true;
          this.bus.x = -200;
          this.bus.y = this.busBaseY;
          this.bus.visible = true;
          this.busProgress = 0;
        }
      } else {
        this.busProgress += 0.08 * delta;
        this.bus.x += this.busSpeed * delta;
        // Nhún nhẹ dạng sóng sin quanh busBaseY cố định, KHÔNG cộng dồn tích lũy
        this.bus.y = this.busBaseY + Math.sin(this.busProgress) * 1.2;

        if (this.bus.x > screenWidth + 200) {
          this.busActive = false;
          this.bus.visible = false;
          this.busIntervalTimer = this.busIntervalDuration;
        }
      }
    }

    // 2. Gợn sóng lăn tăn hồ nước Tòa A2
    if (this.lakeRipples) {
      this.ripplePhase += 0.04 * delta;
      this.lakeRipples.clear();

      const rx1 = 80 + Math.sin(this.ripplePhase) * 15;
      const rx2 = 200 + Math.cos(this.ripplePhase * 0.8) * 20;
      const rx3 = 280 + Math.sin(this.ripplePhase * 1.2) * 14;

      this.lakeRipples
        .moveTo(rx1, 22)
        .lineTo(rx1 + 32, 22)
        .stroke({ width: 1.8, color: 0xffffff, alpha: 0.65 });

      this.lakeRipples
        .moveTo(rx2, 38)
        .lineTo(rx2 + 42, 38)
        .stroke({ width: 1.8, color: 0xffffff, alpha: 0.65 });

      this.lakeRipples
        .moveTo(rx3, 50)
        .lineTo(rx3 + 28, 50)
        .stroke({ width: 1.8, color: 0xffffff, alpha: 0.65 });
    }

    // 3. Sinh viên dạo bước trong khuôn viên
    for (const st of this.studentSprites) {
      st.bobPhase += 0.06 * delta;
      st.container.x += st.strollSpeed * delta;

      const bob = Math.sin(st.bobPhase) * 1.2;
      st.container.y += bob * 0.08;

      if (st.container.x > screenWidth * 0.85) {
        st.strollSpeed = -Math.abs(st.strollSpeed);
        st.container.scale.x = -Math.abs(st.container.scale.x);
      } else if (st.container.x < screenWidth * 0.15) {
        st.strollSpeed = Math.abs(st.strollSpeed);
        st.container.scale.x = Math.abs(st.container.scale.x);
      }
    }
  }

  public destroy(): void {
    this.bus = null;
    this.lakeRipples = null;
    this.studentSprites = [];
    backdropRegistry.clear();
  }
}

export interface NEUBackdropBuildResult {
  skyline: Container;
  nearLandmarks: Container[];
  lakeRipples: Graphics;
  props: Container[];
  controller: NEUBackdropController;
  pinkOverlay?: Container;
}

/**
 * XÂY DỰNG TOÀN BỘ CÁC LỚP CẢNH QUAN TRƯỜNG ĐẠI HỌC KINH TẾ QUỐC DÂN (NEU)
 * Hỗ trợ mở rộng không tì vết cho khung hình 16:9, 21:9 và 32:9
 */
export function buildNEUBackdropLayers(
  width: number,
  height: number,
  plazaTopY: number,
  promenadeH: number,
  assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container,
  dogProp: Container | null
): NEUBackdropBuildResult {
  const skyline = createDistantHanoiSkyline(width, plazaTopY);
  const nearLandmarks: Container[] = [];
  const props: Container[] = [];

  // Lớp phủ hồng ấm tri ân phụ nữ 20/10
  const pinkOverlay = createWarmPinkTributeOverlay(width, height);
  skyline.addChild(pinkOverlay);

  // Tính toán scale thích ứng theo chiều rộng màn hình
  const baseScale = Math.min(1.0, Math.max(0.75, width / 1150));

  // 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Nằm nổi bật bên trái)
  const nhaVanHoa = createNhaVanHoa(baseScale * 0.96);
  nhaVanHoa.isRenderGroup = true;
  nhaVanHoa.x = Math.max(16, width * 0.02);
  nhaVanHoa.y = plazaTopY - 180 * baseScale;
  nearLandmarks.push(nhaVanHoa);

  // 2. TÒA THẾ KỶ A2 (Phân 7 lớp chuẩn manifest, tích hợp hồ nước, phản chiếu và cây ven hồ)
  const a2Scale = baseScale * 0.94;
  const toaA2 = createToaA2(a2Scale);
  toaA2.isRenderGroup = true;
  const a2Width = 440 * a2Scale;
  toaA2.x = Math.max(width * 0.52, width - a2Width - 10);
  toaA2.y = plazaTopY - 225 * a2Scale;
  nearLandmarks.push(toaA2);

  // Lấy hồ nước và gợn sóng từ lớp 5 của Tòa A2 để controller cập nhật
  const lakeLayer = toaA2LayerManager.getLayer('lakeAndReflection');
  const lakeRipples = new Graphics();
  if (lakeLayer) {
    lakeLayer.addChild(lakeRipples);
  }

  // 3. QUÁN NƯỚC "STANFORD PHỐ VỌNG" (Chuyển xuống vỉa hè, cùng lớp/độ sâu với người đi bộ)
  const stanfordStall = createStanfordPhoVongStall(baseScale * 0.95);
  stanfordStall.isRenderGroup = true;
  stanfordStall.x = Math.max(300 * baseScale, width * 0.34);
  stanfordStall.y = plazaTopY + 16 * baseScale;
  assignEntity(stanfordStall, () => stanfordStall.y + 28 * baseScale * 0.95, 'prop');
  props.push(stanfordStall);

  // 4. TRẠM XE BUÝT "207 GIẢI PHÓNG" (Đặt ở mép vỉa hè, che trước xe buýt khi xe chạy ngang)
  const busStop = createBusStopShelter(baseScale * 0.95);
  busStop.isRenderGroup = true;
  busStop.x = Math.min(width * 0.52, toaA2.x - 110 * baseScale);
  busStop.y = plazaTopY - 26 * baseScale;
  assignEntity(busStop, () => busStop.y + 85 * baseScale * 0.95, 'prop');
  props.push(busStop);

  // 5. XE BUÝT CUTE CHẠY NGANG ĐƯỜNG GIẢI PHÓNG (Chạy trên lòng đường, sau vỉa hè/cột/cây/người)
  const busScale = baseScale * 0.98;
  const cuteBus = createCuteBus(busScale);
  cuteBus.x = -200;
  // Bánh xe tiếp xúc mặt đường Giải Phóng (roadY: plazaTopY - 36 đến plazaTopY + 4, làn xe chạy ở y = plazaTopY - 8)
  // Trong createCuteBus, tâm bánh xe ở y = 16 * scale, bán kính 10.5 * scale => đáy bánh xe tại y = 26.5 * scale
  const busWheelBottomOffset = 26.5 * busScale;
  cuteBus.y = (plazaTopY - 8) - busWheelBottomOffset;
  cuteBus.visible = false;
  // cuteBus không push vào nearLandmarks (để không bị đè/lòi qua cây/cột); được quản lý trên roadLayer
  backdropRegistry.registerLandmark('bus', cuteBus);

  // 6. CÂY XANH & PROPS KHUÔN VIÊN TRƯỜNG (Rải vào propsList chuẩn footY)
  // Cây hoa phượng vĩ đỏ rực rỡ bên Hội trường A
  const phoenixTree = createPhoenixTree(baseScale * 1.05);
  phoenixTree.x = nhaVanHoa.x + 340 * baseScale * 0.96 + 28 * baseScale;
  phoenixTree.y = plazaTopY + 14;
  assignEntity(phoenixTree, () => phoenixTree.y + 88 * baseScale * 1.05, 'prop');
  props.push(phoenixTree);
  backdropRegistry.registerTree({
    container: phoenixTree,
    baseX: phoenixTree.x,
    baseY: phoenixTree.y,
    baseRotation: 0,
    kind: 'phoenix',
    flexibility: 1.15,
  });

  // Cây bàng trường học tỏa bóng mát
  const terminaliaTree = createTerminaliaTree(baseScale * 1.0);
  terminaliaTree.x = Math.max(260, width * 0.26);
  terminaliaTree.y = plazaTopY + 18;
  assignEntity(terminaliaTree, () => terminaliaTree.y + 85 * baseScale * 1.0, 'prop');
  props.push(terminaliaTree);
  backdropRegistry.registerTree({
    container: terminaliaTree,
    baseX: terminaliaTree.x,
    baseY: terminaliaTree.y,
    baseRotation: 0,
    kind: 'terminalia',
    flexibility: 1.0,
  });

  // Cây hoa giấy / hoa anh đào hồng phấn tri ân phụ nữ ở tiền cảnh (không che nhân vật)
  const bougainvilleaTree = createBougainvilleaTree(baseScale * 1.02);
  bougainvilleaTree.x = Math.min(width - 55 * baseScale, width * 0.94);
  bougainvilleaTree.y = plazaTopY + 16;
  assignEntity(bougainvilleaTree, () => bougainvilleaTree.y + 86 * baseScale * 1.02, 'prop');
  props.push(bougainvilleaTree);
  backdropRegistry.registerTree({
    container: bougainvilleaTree,
    baseX: bougainvilleaTree.x,
    baseY: bougainvilleaTree.y,
    baseRotation: 0,
    kind: 'phoenix',
    flexibility: 1.2,
  });

  // Cây anh đào tán lá hồng 1 (dọc vỉa hè phía trái, gần Hội trường A)
  const cherryTree1 = createCherryBlossomTree(baseScale * 1.05);
  cherryTree1.x = Math.max(160 * baseScale, nhaVanHoa.x + 260 * baseScale);
  cherryTree1.y = plazaTopY + 22 * baseScale;
  assignEntity(cherryTree1, () => cherryTree1.y + 85 * baseScale * 1.05, 'prop');
  props.push(cherryTree1);
  backdropRegistry.registerTree({
    container: cherryTree1,
    baseX: cherryTree1.x,
    baseY: cherryTree1.y,
    baseRotation: 0,
    kind: 'cherry',
    flexibility: 1.25,
  });

  // Cây anh đào tán lá hồng 2 (dọc vỉa hè phía phải, gần Tòa A2)
  const cherryTree2 = createCherryBlossomTree(baseScale * 1.08);
  cherryTree2.x = Math.min(width - 90 * baseScale, width * 0.82);
  cherryTree2.y = plazaTopY + 20 * baseScale;
  assignEntity(cherryTree2, () => cherryTree2.y + 85 * baseScale * 1.08, 'prop');
  props.push(cherryTree2);
  backdropRegistry.registerTree({
    container: cherryTree2,
    baseX: cherryTree2.x,
    baseY: cherryTree2.y,
    baseRotation: 0,
    kind: 'cherry',
    flexibility: 1.25,
  });

  // 2 Cây cọ bên hồ Tòa A2
  const palm1 = createPalmTree(baseScale * 0.95);
  palm1.x = toaA2.x + 10 * a2Scale - 16 * baseScale;
  palm1.y = plazaTopY + 10;
  assignEntity(palm1, () => palm1.y + 65 * baseScale * 0.95, 'prop');
  props.push(palm1);
  backdropRegistry.registerTree({
    container: palm1,
    baseX: palm1.x,
    baseY: palm1.y,
    baseRotation: 0,
    kind: 'palm',
    flexibility: 1.25,
  });

  const palm2 = createPalmTree(baseScale * 0.95);
  palm2.x = toaA2.x + a2Width - 10 * baseScale;
  palm2.y = plazaTopY + 12;
  assignEntity(palm2, () => palm2.y + 65 * baseScale * 0.95, 'prop');
  props.push(palm2);
  backdropRegistry.registerTree({
    container: palm2,
    baseX: palm2.x,
    baseY: palm2.y,
    baseRotation: 0,
    kind: 'palm',
    flexibility: 1.25,
  });

  // 2 Chậu hoa sứ xinh xắn đặt trên vỉa hè
  const pot1 = createFlowerPot(baseScale * 0.95);
  pot1.x = nhaVanHoa.x + 12 * baseScale;
  pot1.y = plazaTopY + 26;
  assignEntity(pot1, () => pot1.y + 12 * baseScale * 0.95, 'prop');
  props.push(pot1);

  const pot2 = createFlowerPot(baseScale * 0.95);
  pot2.x = busStop.x + 115 * baseScale;
  pot2.y = plazaTopY + 28;
  assignEntity(pot2, () => pot2.y + 12 * baseScale * 0.95, 'prop');
  props.push(pot2);

  // 2 Ghế đá sân trường NEU
  const bench1 = createStoneBench(baseScale * 0.98, 'KÍNH TẶNG NEU');
  bench1.x = width * 0.35;
  bench1.y = plazaTopY + 30;
  assignEntity(bench1, () => bench1.y + 24 * baseScale * 0.98, 'prop');
  props.push(bench1);
  backdropRegistry.registerBench(bench1);

  const bench2 = createStoneBench(baseScale * 0.98, 'NEU 1956');
  bench2.x = width * 0.72;
  bench2.y = plazaTopY + 32;
  assignEntity(bench2, () => bench2.y + 24 * baseScale * 0.98, 'prop');
  props.push(bench2);
  backdropRegistry.registerBench(bench2);

  // Xe đẩy trà đá / bánh mì que kèm bó hoa hồng tri ân 20/10
  const teaStand = createTeaStand(baseScale * 0.95);
  teaStand.x = width * 0.49;
  teaStand.y = plazaTopY + 30;
  assignEntity(teaStand, () => teaStand.y + 24 * baseScale * 0.95, 'prop');
  props.push(teaStand);
  backdropRegistry.registerBench(teaStand);

  // 3 Sinh viên NEU đeo balo làm người qua đường
  const student1 = createBackpackStudent({
    scale: baseScale * 0.98,
    gender: 'nu',
    holding: 'milktea',
  });
  student1.x = width * 0.16;
  student1.y = plazaTopY + promenadeH - 12;
  assignEntity(student1, () => student1.y + 16 * baseScale * 0.98, 'prop');
  props.push(student1);

  const student2 = createBackpackStudent({
    scale: baseScale * 0.98,
    gender: 'nam',
    holding: 'book',
  });
  student2.x = width * 0.60;
  student2.y = plazaTopY + promenadeH - 10;
  assignEntity(student2, () => student2.y + 16 * baseScale * 0.98, 'prop');
  props.push(student2);

  const student3 = createBackpackStudent({
    scale: baseScale * 0.96,
    gender: 'nu',
    shirtColor: WORLD_COLORS.butter,
    backpackColor: WORLD_COLORS.mint,
    holding: 'none',
  });
  student3.x = width * 0.83;
  student3.y = plazaTopY + promenadeH - 8;
  assignEntity(student3, () => student3.y + 16 * baseScale * 0.96, 'prop');
  props.push(student3);

  // Chú chó nhỏ lon ton nếu có
  if (dogProp) {
    props.push(dogProp);
  }

  const controller = new NEUBackdropController({
    bus: cuteBus,
    busBaseY: cuteBus.y,
    lakeRipples,
    students: [student1, student2, student3],
  });

  return {
    skyline,
    nearLandmarks,
    lakeRipples,
    props,
    controller,
    pinkOverlay,
  };
}
