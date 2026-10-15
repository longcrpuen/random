import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import { WORLD_COLORS, type GroundEntityContainer } from './types';
import { backdropRegistry } from './scene/backdrop/reactive-registry';
export { backdrop } from './scene/backdrop';
export type { BackdropController, BackdropEffectName, BackdropEffectOptions } from './scene/backdrop';
import {
  createStoneBench,
  createPhoenixTree,
  createTerminaliaTree,
  createPalmTree,
  createTeaStand,
  createCuteBus,
  createBackpackStudent,
} from './props';

/**
 * Hằng số văn bản dấu ấn Đại học Kinh tế Quốc dân (NEU)
 * Dễ dàng tùy chỉnh theo yêu cầu
 */
export const NEU_ANNIVERSARY_TEXT = '70 NĂM NEU 1956-2026';
export const NEU_BUS_STOP_TEXT = '207 GIẢI PHÓNG';
export const STANFORD_SIGN_TEXT = 'Stanford Phố Vọng';
export const HALL_A_NAME = 'HỘI TRƯỜNG A';

/**
 * 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Đại học Kinh tế Quốc dân)
 * Phong cách Pháp cổ điển đặc trưng: tường vàng bơ, hàng cột lớn, mái tam giác,
 * ban công vòm tròn, bậc thềm tam cấp, cờ đỏ và băng rôn kỷ niệm 70 năm.
 */
export function createNhaVanHoa(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5 * scale, color: WORLD_COLORS.strokePlum };

  const w = 340 * scale;
  const h = 210 * scale;

  // 1. Thân nhà chính (Màu vàng bơ ấm áp theo DESIGN.md)
  g.roundRect(0, 40 * scale, w, h - 40 * scale, 8 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);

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
    .stroke(stroke);

  // Đường gờ trang trí bên trong tam giác
  g.poly([
    pedLeftX + 16 * scale, pedBaseY - 4 * scale,
    pedTopX, pedTopY + 12 * scale,
    pedRightX - 16 * scale, pedBaseY - 4 * scale,
  ])
    .stroke(strokeThin);

  // Huy hiệu / Phù điêu tròn cách điệu giữa trán tường
  g.circle(pedTopX, pedTopY + 22 * scale, 10 * scale)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(strokeThin);
  g.circle(pedTopX, pedTopY + 22 * scale, 6 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke({ width: 1 * scale, color: WORLD_COLORS.strokePlum });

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
      .stroke(strokeThin);

    // Cửa kính bên trong vòm
    g.roundRect(ax + 6 * scale, ay + 12 * scale, archW - 12 * scale, archH - 12 * scale, 4 * scale)
      .fill(0x562b46)
      .stroke(strokeThin);
  }

  // Lan can ban công sắt mỹ thuật màu mận đậm
  g.roundRect(24 * scale, 98 * scale, w - 48 * scale, 12 * scale, 2 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);
  for (let x = 32 * scale; x < w - 36 * scale; x += 10 * scale) {
    g.moveTo(x, 100 * scale).lineTo(x, 110 * scale).stroke(strokeThin);
  }

  // 4. Hàng cột lớn mặt tiền (4 đại cột Ionic bề thế)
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
      .stroke(strokeThin);

    // Thân cột vàng bơ
    g.rect(cx, colStartY + 10 * scale, colW, colEndY - colStartY - 24 * scale)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThin);
    // Đường sọc gân chỉ cột
    g.moveTo(cx + colW / 2, colStartY + 12 * scale)
      .lineTo(cx + colW / 2, colEndY - 16 * scale)
      .stroke({ width: 1.5 * scale, color: 0xe6bf55 });

    // Chân bệ cột màu mận sẫm (Pedestal)
    g.roundRect(cx - (colBaseW - colW) / 2, colEndY - 14 * scale, colBaseW, 14 * scale, 3 * scale)
      .fill(0x8c4a6e)
      .stroke(strokeThin);
  }

  // 5. Tầng 1: Cửa ra vào đại sảnh
  for (let i = 0; i < 3; i++) {
    const dx = 58 * scale + i * 72 * scale;
    const dy = 120 * scale;
    g.roundRect(dx, dy, 48 * scale, 55 * scale, 6 * scale)
      .fill(0x4a233e)
      .stroke(stroke);
  }

  // 6. Biển hiệu "HỘI TRƯỜNG A" đặt ở mặt tiền bên trái (như ảnh tư liệu thực tế)
  g.roundRect(14 * scale, 115 * scale, 40 * scale, 22 * scale, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(strokeThin);

  // 7. Bậc thềm tam cấp (đại thềm phía trước vươn rộng xuống sân)
  const steps = 4;
  for (let s = 0; s < steps; s++) {
    const stepW = w + 16 * scale + s * 16 * scale;
    const stepH = 8 * scale;
    const stepX = (w - stepW) / 2;
    const stepY = h - 35 * scale + s * stepH;

    g.roundRect(stepX, stepY, stepW, stepH + 2 * scale, 3 * scale)
      .fill(s % 2 === 0 ? 0x9c5b40 : 0xb57052)
      .stroke(strokeThin);
  }

  // 8. Dây cờ tam giác đỏ - vàng chăng ngang mặt tiền (Bunting flags - Reactive to Wind)
  const buntingG = new Graphics();
  const numFlags = 12;
  const flagSpan = (w - 30 * scale) / numFlags;

  const renderBunting = (windStrength: number = 0, phase: number = 0) => {
    buntingG.clear();
    const sagBase = 11 * scale;
    const windLift = Math.sin(phase * 3.5) * 6 * scale * windStrength;

    buntingG.moveTo(15 * scale, 48 * scale)
      .quadraticCurveTo(w / 2, 60 * scale + windLift, w - 15 * scale, 48 * scale)
      .stroke({ width: 2 * scale, color: WORLD_COLORS.strokePlum });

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
        .stroke(strokeThin);
    }
  };
  renderBunting(0, 0);

  // 9. Băng rôn đỏ treo trang trọng: "70 NĂM NEU 1956-2026" (Reactive to Wind)
  const bannerContainer = new Container();
  const bannerW = 200 * scale;
  const bannerH = 24 * scale;
  const bannerX = (w - bannerW) / 2;
  const bannerY = 86 * scale;
  const bannerG = new Graphics();

  // Dải băng rôn đỏ tươi
  bannerG.roundRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 4 * scale)
    .fill(WORLD_COLORS.dangerSoft)
    .stroke(stroke);
  // Viền vàng kim loại bên trong băng rôn
  bannerG.roundRect(-bannerW / 2 + 3 * scale, -bannerH / 2 + 2.5 * scale, bannerW - 6 * scale, bannerH - 5 * scale, 2 * scale)
    .stroke({ width: 1.5 * scale, color: WORLD_COLORS.butter });

  bannerContainer.addChild(bannerG);
  bannerContainer.x = bannerX + bannerW / 2;
  bannerContainer.y = bannerY + bannerH / 2;

  c.addChild(g);
  c.addChild(buntingG);
  c.addChild(bannerContainer);

  // Nhãn chữ trên biển "HỘI TRƯỜNG A"
  const labelHallA = new Text({
    text: HALL_A_NAME,
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 7 * scale,
      fontWeight: '800',
      fill: WORLD_COLORS.butter,
      align: 'center',
    }),
  });
  labelHallA.anchor.set(0.5, 0.5);
  labelHallA.x = 34 * scale;
  labelHallA.y = 126 * scale;
  c.addChild(labelHallA);

  // Nhãn chữ trên băng rôn "70 NĂM NEU 1956-2026"
  const labelAnniversary = new Text({
    text: NEU_ANNIVERSARY_TEXT,
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 10 * scale,
      fontWeight: '800',
      fill: WORLD_COLORS.butter,
      align: 'center',
      letterSpacing: 0.5 * scale,
    }),
  });
  labelAnniversary.anchor.set(0.5, 0.5);
  bannerContainer.addChild(labelAnniversary);

  // Đăng ký thành phần phản ứng cờ & băng rôn với backdropRegistry
  backdropRegistry.registerBunting({
    setWind: (windStrength, phase) => {
      renderBunting(windStrength, phase);
      bannerContainer.rotation = Math.sin(phase * 2.2) * 0.035 * windStrength;
    },
    reset: () => {
      renderBunting(0, 0);
      bannerContainer.rotation = 0;
    },
  });
  backdropRegistry.registerLandmark('nhaVanHoa', c);

  return c;
}

/**
 * 2. TÒA NHÀ THẾ KỶ A2 (Đại học Kinh tế Quốc dân)
 * Kiến trúc hiện đại hoành tráng: hai khối tháp tường kem, mặt kính xanh aqua rộng lớn,
 * tháp cầu thang trụ tròn bên sườn, biển chữ "NEU" trên nóc và cầu nối A1-A2.
 */
export function createToaA2(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 3 * scale, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5 * scale, color: WORLD_COLORS.strokePlum };

  // --- KHỐI THÁP 1 (Bên trái, cao hơn, có biển chữ NEU) ---
  const t1W = 145 * scale;
  const t1H = 240 * scale;
  const t1X = 20 * scale;
  const t1Y = 15 * scale;

  // Thân tháp tường kem nắng sớm
  g.roundRect(t1X, t1Y, t1W, t1H, 6 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(stroke);

  // Mảng kính xanh aqua lớn ở trung tâm tháp 1
  const glass1W = t1W - 36 * scale;
  const glass1H = t1H - 50 * scale;
  const glass1X = t1X + 18 * scale;
  const glass1Y = t1Y + 36 * scale;

  g.roundRect(glass1X, glass1Y, glass1W, glass1H, 4 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Lưới khung kính hiện đại (Mullion grid)
  const cols1 = 4;
  const rows1 = 8;
  const cellW1 = glass1W / cols1;
  const cellH1 = glass1H / rows1;

  for (let col = 1; col < cols1; col++) {
    g.moveTo(glass1X + col * cellW1, glass1Y)
      .lineTo(glass1X + col * cellW1, glass1Y + glass1H)
      .stroke(strokeThin);
  }
  for (let row = 1; row < rows1; row++) {
    g.moveTo(glass1X, glass1Y + row * cellH1)
      .lineTo(glass1X + glass1W, glass1Y + row * cellH1)
      .stroke(strokeThin);
  }

  // Nóc tháp 1 có bảng biển "NEU"
  const signBoxW = 60 * scale;
  const signBoxH = 18 * scale;
  const signBoxX = t1X + (t1W - signBoxW) / 2;
  const signBoxY = t1Y + 6 * scale;

  g.roundRect(signBoxX, signBoxY, signBoxW, signBoxH, 4 * scale)
    .fill(0x3d70b2) // Xanh dương thương hiệu NEU hài hòa
    .stroke(strokeThin);

  // --- CẦU NỐI THƯ VIỆN TRÊN CAO (SKYBRIDGE NỐI HAI KHỐI THÁP) ---
  const bridgeX = t1X + t1W - 6 * scale;
  const bridgeY = t1Y + 80 * scale;
  const bridgeW = 48 * scale;
  const bridgeH = 36 * scale;

  g.roundRect(bridgeX, bridgeY, bridgeW, bridgeH, 3 * scale)
    .fill(0xa7ece0)
    .stroke(stroke);

  // Khung giằng chéo chịu lực của cầu nối (Truss)
  g.moveTo(bridgeX, bridgeY).lineTo(bridgeX + bridgeW, bridgeY + bridgeH).stroke(strokeThin);
  g.moveTo(bridgeX, bridgeY + bridgeH).lineTo(bridgeX + bridgeW, bridgeY).stroke(strokeThin);

  // --- KHỐI THÁP 2 (Khối chính rộng ở trung tâm & bên phải) ---
  const t2W = 210 * scale;
  const t2H = 225 * scale;
  const t2X = bridgeX + bridgeW - 6 * scale;
  const t2Y = 30 * scale;

  // Thân tháp 2 tường kem
  g.roundRect(t2X, t2Y, t2W, t2H, 8 * scale)
    .fill(WORLD_COLORS.bgCream)
    .stroke(stroke);

  // Mái che vòm cong nhẹ hiện đại trên đỉnh tháp 2
  g.poly([
    t2X - 8 * scale, t2Y,
    t2X + t2W * 0.45, t2Y - 14 * scale,
    t2X + t2W + 6 * scale, t2Y - 4 * scale,
    t2X + t2W, t2Y + 8 * scale,
    t2X, t2Y + 8 * scale,
  ])
    .fill(0x562b46)
    .stroke(stroke);

  // Mặt dựng kính xanh aqua khổng lồ ở tháp 2
  const glass2W = t2W - 46 * scale;
  const glass2H = t2H - 56 * scale;
  const glass2X = t2X + 16 * scale;
  const glass2Y = t2Y + 28 * scale;

  g.roundRect(glass2X, glass2Y, glass2W, glass2H, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Ô giếng trời / vòm kính chữ U khoét lõm đặc trưng của Tòa A2
  g.roundRect(glass2X + glass2W * 0.28, glass2Y + 12 * scale, glass2W * 0.44, glass2H * 0.42, 6 * scale)
    .fill(0x75d8ca)
    .stroke(strokeThin);

  // Lưới ô cửa kính tháp 2
  const cols2 = 6;
  const rows2 = 7;
  const cellW2 = glass2W / cols2;
  const cellH2 = glass2H / rows2;

  for (let cIdx = 1; cIdx < cols2; cIdx++) {
    g.moveTo(glass2X + cIdx * cellW2, glass2Y)
      .lineTo(glass2X + cIdx * cellW2, glass2Y + glass2H)
      .stroke(strokeThin);
  }
  for (let rIdx = 1; rIdx < rows2; rIdx++) {
    g.moveTo(glass2X, glass2Y + rIdx * cellH2)
      .lineTo(glass2X + glass2W, glass2Y + rIdx * cellH2)
      .stroke(strokeThin);
  }

  // --- CỬA SỔ PHẢN ỨNG HOẠT HÌNH (SÁNG/TỐI TỪNG Ô KHI BLACKOUT / FLICKER) ---
  const windowsG = new Graphics();
  const renderWindows = (flickerRate: number = 0, isBlackout: boolean = false) => {
    windowsG.clear();
    if (isBlackout && flickerRate <= 0.1) return;

    // Tháp 1: 4 cột, 8 hàng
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

    // Tháp 2: 6 cột, 7 hàng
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

  // --- THÁP CẦU THANG HÌNH TRỤ BÊN PHẢI (CYLINDRICAL STAIRCASE TOWER) ---
  const cylX = t2X + t2W - 24 * scale;
  const cylY = 22 * scale;
  const cylW = 55 * scale;
  const cylH = 235 * scale;

  // Khối trụ tròn bo cong
  g.roundRect(cylX, cylY, cylW, cylH, 20 * scale)
    .fill(0xf4eae3)
    .stroke(stroke);

  // Mái vòm tròn đỉnh tháp trụ
  g.arc(cylX + cylW / 2, cylY + 18 * scale, cylW / 2 - 2 * scale, Math.PI, 0, false)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(strokeThin);

  // Các nan sọc đứng thông gió chạy dài theo thân trụ
  for (let lx = cylX + 10 * scale; lx < cylX + cylW - 8 * scale; lx += 9 * scale) {
    g.moveTo(lx, cylY + 30 * scale)
      .lineTo(lx, cylY + cylH - 15 * scale)
      .stroke(strokeThin);
  }

  // Hàng cột đại sảnh đón tầng trệt phía trước Tòa A2
  const lobbyH = 32 * scale;
  const lobbyY = t2Y + t2H - lobbyH;
  for (let colIdx = 0; colIdx < 5; colIdx++) {
    const lcx = glass2X + 10 * scale + colIdx * 30 * scale;
    g.rect(lcx, lobbyY, 8 * scale, lobbyH).fill(0xffffff).stroke(strokeThin);
  }

  c.addChild(g);
  c.addChild(windowsG);

  // Chữ "NEU" và biển hiệu có thể chớp tắt (Sign Container)
  const neuSignContainer = new Container();
  const neuSignBox = new Graphics();
  neuSignBox.roundRect(signBoxX, signBoxY, signBoxW, signBoxH, 4 * scale)
    .fill(0x3d70b2)
    .stroke(strokeThin);
  neuSignContainer.addChild(neuSignBox);

  const neuText = new Text({
    text: 'NEU',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 12 * scale,
      fontWeight: '800',
      fill: 0xffffff,
      letterSpacing: 2 * scale,
      align: 'center',
    }),
  });
  neuText.anchor.set(0.5, 0.5);
  neuText.x = signBoxX + signBoxW / 2;
  neuText.y = signBoxY + signBoxH / 2;
  neuSignContainer.addChild(neuText);
  c.addChild(neuSignContainer);

  // Đăng ký với registry
  backdropRegistry.registerLandmark('toaA2', c);
  backdropRegistry.registerWindowsGrid({
    setFlicker: (flickerRate, isBlackout) => renderWindows(flickerRate, isBlackout),
    reset: () => renderWindows(0, false),
  });
  backdropRegistry.registerSign('neu', {
    container: neuSignContainer,
    setFlicker: (flickerRate, isBlackout) => {
      neuSignContainer.alpha = isBlackout ? (flickerRate > 0.3 ? 0.75 : 0.15) : (1.0 - flickerRate * 0.45);
    },
    reset: () => {
      neuSignContainer.alpha = 1.0;
    },
  });

  return c;
}

/**
 * 3. HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU XANH (Campus Reflecting Lake)
 * Nằm phía trước Tòa A2: bờ đá bo tròn, mặt nước xanh ngọc mát mắt,
 * gợn sóng lăn tăn và vài cụm hoa súng điểm xuyết.
 */
export function createCampusLake(width: number = 380, height: number = 70): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

  // Bờ kè đá bo tròn bao quanh hồ
  g.roundRect(0, 0, width, height, 16)
    .fill(WORLD_COLORS.surfaceCard)
    .stroke(stroke);

  // Lòng hồ nước xanh bạc hà mát rượi
  const lakePadding = 5;
  g.roundRect(lakePadding, lakePadding, width - lakePadding * 2, height - lakePadding * 2, 12)
    .fill(0x82ded1)
    .stroke(strokeThin);

  // Mảng phản chiếu mờ ảo của Tòa A2 trên mặt nước
  g.roundRect(width * 0.2, lakePadding + 3, width * 0.55, height * 0.48, 6)
    .fill({ color: 0x99e8dc, alpha: 0.65 });

  // Vài lá sen / súng bập bềnh
  const drawLilyPad = (x: number, y: number, r: number) => {
    g.circle(x, y, r).fill(0x56a699).stroke({ width: 1, color: WORLD_COLORS.strokePlum });
    // Bông hoa sen nhỏ màu hồng đào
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
 * 4. QUÁN NƯỚC "STANFORD PHỐ VỌNG" VỈA HÈ
 * Điểm nhấn hóm hỉnh theo biệt danh sinh viên trường NEU
 */
export function createStanfordPhoVongStall(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5 * scale, color: WORLD_COLORS.strokePlum };

  // Mái bạt sọc hồng đào & kem
  const awW = 100 * scale;
  const awH = 24 * scale;
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale)
    .fill(WORLD_COLORS.accentPink)
    .stroke(stroke);
  // Các sọc kem
  for (let sx = -awW / 2; sx < awW / 2; sx += 20 * scale) {
    g.rect(sx, -50 * scale, 10 * scale, awH).fill(WORLD_COLORS.bgCream);
  }
  g.roundRect(-awW / 2, -50 * scale, awW, awH, 4 * scale).stroke(stroke);

  // Biển hiệu gỗ "Stanford Phố Vọng"
  g.roundRect(-42 * scale, -22 * scale, 84 * scale, 22 * scale, 5 * scale)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(stroke);

  // Chiếc bàn trà đá thấp
  g.roundRect(-22 * scale, 4 * scale, 44 * scale, 12 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(stroke);
  g.roundRect(-18 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);
  g.roundRect(12 * scale, 16 * scale, 6 * scale, 12 * scale, 2 * scale).fill(WORLD_COLORS.strokePlum);

  // Ấm tích trà xanh & đĩa hướng dương
  g.roundRect(-14 * scale, -2 * scale, 10 * scale, 8 * scale, 3 * scale).fill(WORLD_COLORS.mint).stroke(strokeThin);
  g.circle(8 * scale, 2 * scale, 4 * scale).fill(WORLD_COLORS.butter).stroke(strokeThin);

  // 2 Chiếc ghế nhựa lùn vỉa hè (xanh bạc hà & hồng đào)
  const drawStool = (x: number, y: number, color: number) => {
    g.roundRect(x - 9 * scale, y, 18 * scale, 6 * scale, 2 * scale).fill(color).stroke(strokeThin);
    g.rect(x - 7 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(strokeThin);
    g.rect(x + 4 * scale, y + 6 * scale, 3 * scale, 8 * scale).fill(color).stroke(strokeThin);
  };
  drawStool(-36 * scale, 14 * scale, WORLD_COLORS.mint);
  drawStool(36 * scale, 14 * scale, WORLD_COLORS.accentPink);

  c.addChild(g);

  // Chữ trên biển hiệu
  const signText = new Text({
    text: STANFORD_SIGN_TEXT,
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 8.5 * scale,
      fontWeight: '700',
      fill: WORLD_COLORS.strokePlum,
      align: 'center',
    }),
  });
  signText.anchor.set(0.5, 0.5);
  signText.y = -11 * scale;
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
 * 5. TRẠM XE BUÝT "207 GIẢI PHÓNG"
 * Mái che trạm dừng xe buýt hiện đại với biển thông tin
 */
export function createBusStopShelter(scale: number = 1): Container {
  const c = new Container();
  const g = new Graphics();
  const stroke = { width: 2.5 * scale, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5 * scale, color: WORLD_COLORS.strokePlum };

  const w = 110 * scale;
  const h = 85 * scale;

  // Cột đỡ khung thép
  g.rect(12 * scale, 0, 6 * scale, h).fill(WORLD_COLORS.strokePlum);
  g.rect(w - 18 * scale, 0, 6 * scale, h).fill(WORLD_COLORS.strokePlum);

  // Mái che cong nhẹ màu xanh mint
  g.roundRect(0, -10 * scale, w, 14 * scale, 6 * scale)
    .fill(WORLD_COLORS.mint)
    .stroke(stroke);

  // Vách kính sau trong suốt
  g.roundRect(14 * scale, 4 * scale, w - 28 * scale, h - 24 * scale, 4 * scale)
    .fill({ color: 0xffffff, alpha: 0.6 })
    .stroke(strokeThin);

  // Ghế chờ bằng gỗ bên trong trạm
  g.roundRect(20 * scale, h - 28 * scale, w - 40 * scale, 8 * scale, 3 * scale)
    .fill(0xb07246)
    .stroke(strokeThin);

  // Biển tròn cắm bên cạnh trạm xe buýt
  const poleX = w + 12 * scale;
  g.rect(poleX - 2 * scale, -24 * scale, 4 * scale, h + 24 * scale).fill(WORLD_COLORS.strokePlum);
  g.circle(poleX, -24 * scale, 15 * scale)
    .fill(WORLD_COLORS.butter)
    .stroke(stroke);
  g.circle(poleX, -24 * scale, 12 * scale)
    .fill(WORLD_COLORS.dangerSoft);

  c.addChild(g);

  // Biển chữ "BUS 207"
  const busText = new Text({
    text: '207',
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 9 * scale,
      fontWeight: '800',
      fill: 0xffffff,
      align: 'center',
    }),
  });
  busText.anchor.set(0.5, 0.5);
  busText.x = poleX;
  busText.y = -24 * scale;
  c.addChild(busText);

  const stopText = new Text({
    text: NEU_BUS_STOP_TEXT,
    style: new TextStyle({
      fontFamily: 'Baloo 2, cursive, sans-serif',
      fontSize: 7 * scale,
      fontWeight: '700',
      fill: WORLD_COLORS.strokePlum,
    }),
  });
  stopText.anchor.set(0.5, 0.5);
  stopText.x = w / 2;
  stopText.y = 16 * scale;
  c.addChild(stopText);

  backdropRegistry.registerLandmark('busStop', c);

  return c;
}

/**
 * 6. DÃY NHÀ XA & ĐƯỜNG CHÂN TRỜI HÀ NỘI (Distant Hanoi Skyline)
 */
export function createDistantHanoiSkyline(width: number, plazaTopY: number): Container {
  const c = new Container();
  const g = new Graphics();
  const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

  const houseW = 85;
  const numBlocks = Math.ceil(width / houseW) + 2;

  for (let i = 0; i < numBlocks; i++) {
    const hx = (i - 1) * houseW;
    const hHeight = 55 + ((i * 37) % 50);
    const hColor = i % 2 === 0 ? 0xf7ede6 : 0xf2ded6;

    // Khối nhà cao tầng xa mờ
    g.roundRect(hx, plazaTopY - 105 - hHeight, houseW - 10, hHeight + 45, 5)
      .fill(hColor)
      .stroke(strokeThin);

    // Mái hoặc ăng-ten nhỏ
    if (i % 2 === 1) {
      g.moveTo(hx + houseW / 2, plazaTopY - 105 - hHeight)
        .lineTo(hx + houseW / 2, plazaTopY - 117 - hHeight)
        .stroke(strokeThin);
    }
  }

  c.addChild(g);
  c.alpha = 0.75;
  c.isRenderGroup = true;
  return c;
}

/**
 * 7. BỘ ĐIỀU KHIỂN HOẠT HỌA CẢNH QUAN NEU (NEUBackdropController)
 * Quản lý chu kỳ xe buýt chạy ngang, gợn sóng hồ nước, sinh viên rảo bước
 * và chuyển động nền đạt chuẩn >= 55 FPS.
 */
export class NEUBackdropController {
  public bus: Container | null = null;
  public busActive: boolean = false;
  public busProgress: number = 0;
  public busSpeed: number = 2.4;
  public busIntervalTimer: number = 6000; // Khởi chạy sau 6 giây đầu
  public busIntervalDuration: number = 22000; // Mỗi ~22 giây chạy ngang một lần

  public lakeRipples: Graphics | null = null;
  public ripplePhase: number = 0;

  public studentSprites: { container: Container; baseFootY: number; bobPhase: number; strollSpeed: number }[] = [];

  constructor(options: {
    bus?: Container;
    lakeRipples?: Graphics;
    students?: Container[];
  }) {
    if (options.bus) this.bus = options.bus;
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
    const dt = delta * 16.66; // milliseconds

    // 1. Xe buýt chạy ngang vỉa hè trường thỉnh thoảng
    if (this.bus) {
      if (!this.busActive) {
        this.busIntervalTimer -= dt;
        if (this.busIntervalTimer <= 0) {
          this.busActive = true;
          this.bus.x = -160;
          this.bus.visible = true;
        }
      } else {
        this.bus.x += this.busSpeed * delta;
        // Nhún nhảy nhẹ khi lăn bánh
        this.bus.y = this.bus.y + Math.sin(performance.now() * 0.012) * 0.35;

        if (this.bus.x > screenWidth + 180) {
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

      // Nhún chân sáo nhẹ nhàng
      const bob = Math.sin(st.bobPhase) * 1.2;
      st.container.y += bob * 0.08;

      // Quay đầu lại khi đi hết biên
      if (st.container.x > screenWidth * 0.82) {
        st.strollSpeed = -Math.abs(st.strollSpeed);
        st.container.scale.x = -Math.abs(st.container.scale.x);
      } else if (st.container.x < screenWidth * 0.18) {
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
}

/**
 * Xây dựng toàn bộ các lớp cảnh quan trường Đại học Kinh tế Quốc dân (NEU)
 */
export function buildNEUBackdropLayers(
  width: number,
  _height: number,
  plazaTopY: number,
  promenadeH: number,
  assignEntity: (c: Container, getFootY: () => number, type: 'prop' | 'pet', isPet?: boolean) => Container,
  dogProp: Container | null
): NEUBackdropBuildResult {
  const skyline = createDistantHanoiSkyline(width, plazaTopY);
  const nearLandmarks: Container[] = [];
  const props: Container[] = [];

  // Tính toán scale thích ứng theo chiều rộng màn hình
  const baseScale = Math.min(1.0, Math.max(0.75, width / 1150));

  // 1. NHÀ VĂN HÓA / HỘI TRƯỜNG A (Nằm nổi bật bên trái)
  const nhaVanHoa = createNhaVanHoa(baseScale * 0.96);
  nhaVanHoa.isRenderGroup = true;
  nhaVanHoa.x = Math.max(16, width * 0.02);
  nhaVanHoa.y = plazaTopY - 180 * baseScale;
  nearLandmarks.push(nhaVanHoa);

  // 2. TÒA THẾ KỶ A2 (Nằm bên phải, tạo chiều sâu đối xứng)
  const a2Scale = baseScale * 0.94;
  const toaA2 = createToaA2(a2Scale);
  toaA2.isRenderGroup = true;
  const a2Width = 440 * a2Scale;
  toaA2.x = Math.max(width * 0.52, width - a2Width - 10);
  toaA2.y = plazaTopY - 225 * a2Scale;
  nearLandmarks.push(toaA2);

  // 3. HỒ NƯỚC KHUÔN VIÊN & PHẢN CHIẾU A2 (Nằm ngay trước Tòa A2)
  const lakeW = Math.min(360 * baseScale, width * 0.36);
  const lakeH = 65 * baseScale;
  const lake = createCampusLake(lakeW, lakeH);
  lake.x = toaA2.x + 10 * a2Scale;
  lake.y = plazaTopY - 55 * baseScale;
  nearLandmarks.push(lake);

  // Lớp gợn sóng hoạt hình trên hồ nước
  const lakeRipples = new Graphics();
  lake.addChild(lakeRipples);

  // 4. QUÁN NƯỚC "STANFORD PHỐ VỌNG" (Nằm giữa khuôn viên)
  const stanfordStall = createStanfordPhoVongStall(baseScale * 0.95);
  stanfordStall.isRenderGroup = true;
  stanfordStall.x = Math.max(380 * baseScale, width * 0.38);
  stanfordStall.y = plazaTopY - 95 * baseScale;
  nearLandmarks.push(stanfordStall);

  // 5. TRẠM XE BUÝT "207 GIẢI PHÓNG" (Bên lề đường)
  const busStop = createBusStopShelter(baseScale * 0.95);
  busStop.isRenderGroup = true;
  busStop.x = Math.min(width * 0.52, toaA2.x - 110 * baseScale);
  busStop.y = plazaTopY - 78 * baseScale;
  nearLandmarks.push(busStop);

  // 6. XE BUÝT CUTE CHẠY NGANG ĐƯỜNG GIẢI PHÓNG
  const cuteBus = createCuteBus(baseScale * 0.98);
  cuteBus.x = -160;
  cuteBus.y = plazaTopY - 22 * baseScale;
  cuteBus.visible = false;
  nearLandmarks.push(cuteBus);
  backdropRegistry.registerLandmark('bus', cuteBus);

  // 7. CÂY XANH & PROPS KHUÔN VIÊN TRƯỜNG (Rải vào propsList chuẩn footY)
  // Cây hoa phượng vĩ đỏ rực bên Hội trường A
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

  // 2 Cây cọ bên hồ Tòa A2
  const palm1 = createPalmTree(baseScale * 0.95);
  palm1.x = lake.x - 18 * baseScale;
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
  palm2.x = lake.x + lakeW + 16 * baseScale;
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

  // Xe đẩy trà đá / bánh mì que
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
    lakeRipples,
    students: [student1, student2, student3],
  });

  return {
    skyline,
    nearLandmarks,
    lakeRipples,
    props,
    controller,
  };
}

