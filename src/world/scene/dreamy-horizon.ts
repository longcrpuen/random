import { Container, Graphics } from 'pixi.js';
import { CANVAS_LAYERS } from '../../core/layer-registry';
import { STROKE_COLOR } from '../style/stylekit';
import { SeasonThemeManager, type SeasonThemeId } from '../style/season-themes';

export interface DreamyPoeticHorizonController {
  container: Container;
  leftWing: Container;
  rightWing: Container;
  update(dt: number, time?: number): void;
  updateSeason(season?: SeasonThemeId): void;
  syncVisibility(isNeuOn: boolean, isHallAOn: boolean, isA2On: boolean): void;
}

/**
 * 4Z-14: CHÂN TRỜI MỘNG MƠ (DREAMY POETIC HORIZON)
 * Cảnh quan thơ mộng lấy cảm hứng từ thế giới Makoto Shinkai / Studio Ghibli.
 * Xuất hiện thay thế khi người dùng tắt nền NEU hoặc tắt từng công trình (Hội trường A, Tòa A2).
 *
 * Cánh Trái (thay Hội trường A):
 *   - Đài thiên văn pha lê & Tháp đồng hồ cổ điển chân mây (Celestial Clocktower & Glass Conservatory)
 *   - Vòng tinh cầu (Armillary Sphere) xoay chậm (time * 0.3)
 *   - Đèn lồng ánh sao bay lơ lửng bồng bềnh
 *
 * Cánh Phải (thay Tòa A2):
 *   - Cầu tàu cổ điển vượt biển mây (Poetic Viaduct Over Cloud-Sea)
 *   - Đảo mây lơ lửng (Floating Sky-Island) nhấp nhô nhẹ
 *   - Cối xay gió gỗ quay đều và thác nước ánh sáng đổ xuống tầng mây
 *
 * Chính giữa (width * 0.38 -> width * 0.58):
 *   - Khoảng thoáng rộng rãi, TUYỆT ĐỐI KHÔNG XUNG ĐỘT VỚI ĐÀI TOKT HAY HIỆU ỨNG 20/10!
 */
export function createDreamyPoeticHorizon(
  width: number,
  _height: number,
  horizonBottomY: number,
  baseScale: number = 1.0,
  leftCenterX?: number,
  rightCenterX?: number
): DreamyPoeticHorizonController {
  const container = new Container();
  container.label = 'dreamyPoeticHorizon';
  container.zIndex = CANVAS_LAYERS.DREAMY_HORIZON_PROPS;
  container.alpha = 0.88;

  const s = baseScale;
  const leftX = leftCenterX ?? Math.round(width * 0.18);
  const rightX = rightCenterX ?? Math.round(width * 0.80);
  const groundY = horizonBottomY;

  // =========================================================================
  // 1. CÁNH TRÁI: ĐÀI THIÊN VĂN PHA LÊ & THÁP ĐỒNG HỒ CỔ ĐIỂN
  // =========================================================================
  const leftWing = new Container();
  leftWing.label = 'dreamyLeftWing';
  leftWing.position.set(leftX, groundY);

  // 5A-04: Giới hạn clip mask nghiêm ngặt ở y <= 0 (phía trên đường chân trời horizonBottomY)
  // để chân đồi xanh, chân tháp đồng hồ và chân cầu tàu không bao giờ tràn xuống vỉa hè
  const leftClipMask = new Graphics();
  leftClipMask.rect(-500 * s, -1000 * s, 1000 * s, 1000 * s).fill(0xffffff);
  leftWing.mask = leftClipMask;
  leftWing.addChild(leftClipMask);

  // Đồi cỏ mềm bồng bềnh chân tháp
  const leftHillsG = new Graphics();
  leftHillsG.label = 'leftHills';

  // Tháp đồng hồ cổ điển (Celestial Clocktower)
  const clockTowerG = new Graphics();
  const towerW = 44 * s;
  const towerH = 125 * s;
  const towerX = -towerW / 2 - 25 * s;
  const towerY = -towerH;

  // Thân tháp đá kem viền mận
  clockTowerG
    .roundRect(towerX, towerY, towerW, towerH, 4 * s)
    .fill(0xf4ece1)
    .stroke({ color: STROKE_COLOR, width: 2.2 * s });

  // Gờ phào chỉ phân tầng tháp
  clockTowerG
    .rect(towerX - 3 * s, towerY + 38 * s, towerW + 6 * s, 6 * s)
    .fill(0xe0d4c3)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });

  clockTowerG
    .rect(towerX - 2 * s, towerY + 80 * s, towerW + 4 * s, 5 * s)
    .fill(0xe0d4c3)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });

  // Mái tháp hình chóp nhọn màu xanh ngọc đồng cổ
  clockTowerG
    .moveTo(towerX - 4 * s, towerY)
    .lineTo(towerX + towerW / 2, towerY - 42 * s)
    .lineTo(towerX + towerW + 4 * s, towerY)
    .closePath()
    .fill(0x6aa697)
    .stroke({ color: STROKE_COLOR, width: 2.2 * s });

  // Kim chỉ thời tiết hình mũi tên đồng trên đỉnh mái
  clockTowerG
    .moveTo(towerX + towerW / 2, towerY - 42 * s)
    .lineTo(towerX + towerW / 2, towerY - 54 * s)
    .stroke({ color: 0xb8860b, width: 2.0 * s });
  clockTowerG
    .circle(towerX + towerW / 2, towerY - 54 * s, 3.5 * s)
    .fill(0xffd700);

  // Mặt đồng hồ tròn cổ điển tỏa ánh sáng vàng ấm
  const clockCenterX = towerX + towerW / 2;
  const clockCenterY = towerY + 20 * s;
  clockTowerG
    .circle(clockCenterX, clockCenterY, 14 * s)
    .fill(0xfff9e6)
    .stroke({ color: STROKE_COLOR, width: 2.0 * s });
  clockTowerG
    .circle(clockCenterX, clockCenterY, 11 * s)
    .stroke({ color: 0xd4af37, width: 1.2 * s });

  // Kim đồng hồ chỉ giờ
  clockTowerG
    .moveTo(clockCenterX, clockCenterY)
    .lineTo(clockCenterX, clockCenterY - 7 * s)
    .stroke({ color: STROKE_COLOR, width: 1.8 * s, cap: 'round' });
  clockTowerG
    .moveTo(clockCenterX, clockCenterY)
    .lineTo(clockCenterX + 5 * s, clockCenterY + 2 * s)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s, cap: 'round' });

  // Các cửa sổ vòm Roman đón nắng
  for (let wy = towerY + 48 * s; wy <= towerY + 70 * s; wy += 22 * s) {
    clockTowerG
      .roundRect(clockCenterX - 6 * s, wy, 12 * s, 16 * s, 6 * s)
      .fill(0x2a3d45)
      .stroke({ color: STROKE_COLOR, width: 1.4 * s });
    clockTowerG
      .roundRect(clockCenterX - 4.5 * s, wy + 2 * s, 9 * s, 12 * s, 4.5 * s)
      .fill({ color: 0xfff0b3, alpha: 0.65 });
  }

  leftWing.addChild(clockTowerG);

  // Nhà kính thiên văn vòm tròn pha lê (Glass Conservatory)
  const conservatoryG = new Graphics();
  const consW = 76 * s;
  const consH = 58 * s;
  const consX = 10 * s;
  const consY = -consH;

  // Thân đá chân nhà kính
  conservatoryG
    .roundRect(consX, consY + 24 * s, consW, consH - 24 * s, 4 * s)
    .fill(0xede4d8)
    .stroke({ color: STROKE_COLOR, width: 2.0 * s });

  // Mái vòm kính trong suốt phản quang óng ánh
  conservatoryG
    .arc(consX + consW / 2, consY + 24 * s, consW / 2, Math.PI, 0)
    .closePath()
    .fill({ color: 0xdbf0f5, alpha: 0.75 })
    .stroke({ color: STROKE_COLOR, width: 2.0 * s });

  // Các nan vòm kính hình nan quạt
  for (let angle = Math.PI * 0.15; angle < Math.PI * 0.85; angle += Math.PI * 0.18) {
    const rx = consX + consW / 2 + Math.cos(Math.PI + angle) * (consW / 2);
    const ry = consY + 24 * s + Math.sin(Math.PI + angle) * (consW / 2);
    conservatoryG
      .moveTo(consX + consW / 2, consY + 24 * s)
      .lineTo(rx, ry)
      .stroke({ color: 0x90caf9, width: 1.2 * s });
  }

  // Cửa vòm ra vào nhà kính
  conservatoryG
    .roundRect(consX + consW / 2 - 9 * s, consY + 36 * s, 18 * s, 22 * s, 9 * s)
    .fill(0x56727d)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });

  // Vòng tinh cầu thiên văn (Armillary Sphere) xoay chậm
  const armillaryContainer = new Container();
  armillaryContainer.position.set(consX + consW / 2, consY - 4 * s);

  const armillaryStaticG = new Graphics();
  armillaryStaticG
    .circle(0, 0, 16 * s)
    .stroke({ color: 0xd4af37, width: 2.0 * s });
  armillaryStaticG
    .moveTo(0, -20 * s)
    .lineTo(0, 20 * s)
    .stroke({ color: 0xb8860b, width: 1.8 * s });
  armillaryContainer.addChild(armillaryStaticG);

  const armillaryInnerG = new Graphics();
  armillaryInnerG
    .ellipse(0, 0, 14 * s, 8 * s)
    .stroke({ color: 0xffd700, width: 1.6 * s });
  armillaryInnerG
    .ellipse(0, 0, 14 * s, 4 * s)
    .stroke({ color: 0xffe082, width: 1.2 * s });
  armillaryInnerG
    .circle(0, 0, 4.5 * s)
    .fill(0xffeb3b)
    .stroke({ color: 0xff6f00, width: 1.2 * s });
  armillaryContainer.addChild(armillaryInnerG);

  // 5A-04: Thứ tự vẽ nội bộ chuẩn xác từ xa đến gần:
  // 1. Quầng sáng & Vòng tinh cầu -> 2. Quả đồi cỏ -> 3. Nhà kính -> 4. Tháp đồng hồ -> 5. Đèn trời
  leftWing.addChild(armillaryContainer);
  leftWing.addChild(leftHillsG);
  leftWing.addChild(conservatoryG);
  leftWing.addChild(clockTowerG);

  // Đèn lồng ánh sao bay lơ lửng (Floating Starlight Lanterns)
  // Tọa độ thoáng trên bầu trời, không cắt/đè mái tháp
  const lanterns: { container: Container; baseY: number; speed: number; phase: number }[] = [];
  const lanternOffsets = [
    { x: -75 * s, y: -125 * s, scale: 0.9, speed: 1.4, phase: 0.0 },
    { x: 35 * s, y: -95 * s, scale: 1.05, speed: 1.1, phase: 1.5 },
    { x: 95 * s, y: -80 * s, scale: 0.85, speed: 1.7, phase: 2.8 },
  ];

  for (const ltn of lanternOffsets) {
    const ltnC = new Container();
    ltnC.position.set(ltn.x, ltn.y);
    ltnC.scale.set(ltn.scale);

    const ltnG = new Graphics();
    // Bầu đèn lồng tròn ấm áp
    ltnG
      .ellipse(0, 0, 7 * s, 9 * s)
      .fill(0xffe57f)
      .stroke({ color: 0xb8860b, width: 1.2 * s });
    // Vầng hào quang dịu ngọt
    ltnG
      .circle(0, 0, 13 * s)
      .fill({ color: 0xfff9c4, alpha: 0.28 });
    // Tua rua vàng buông thõng
    ltnG
      .moveTo(0, 9 * s)
      .lineTo(0, 15 * s)
      .stroke({ color: 0xff8f00, width: 1.0 * s });

    ltnC.addChild(ltnG);
    leftWing.addChild(ltnC);
    lanterns.push({ container: ltnC, baseY: ltn.y, speed: ltn.speed, phase: ltn.phase });
  }

  container.addChild(leftWing);

  // =========================================================================
  // 2. CÁNH PHẢI: CẦU TÀU VƯỢT BIỂN MÂY & ĐẢO MÂY LƠ LỬNG
  // =========================================================================
  const rightWing = new Container();
  rightWing.label = 'dreamyRightWing';
  rightWing.position.set(rightX, groundY);

  // 5A-04: Clip mask cánh phải giới hạn ở y <= 0 không tràn vỉa hè
  const rightClipMask = new Graphics();
  rightClipMask.rect(-500 * s, -1000 * s, 1000 * s, 1000 * s).fill(0xffffff);
  rightWing.mask = rightClipMask;
  rightWing.addChild(rightClipMask);

  // Biển mây cuộn dập dờn ở đáy (Cloud-Sea Base)
  const cloudSeaG = new Graphics();
  cloudSeaG.label = 'cloudSea';
  rightWing.addChild(cloudSeaG);

  // Cầu tàu vòm đá cổ điển (Poetic Viaduct)
  const viaductG = new Graphics();
  const vW = 160 * s;
  const vH = 50 * s;
  const vX = -vW / 2;
  const vY = -vH;

  // Mặt sàn cầu tàu bằng đá phẳng
  viaductG
    .roundRect(vX - 8 * s, vY, vW + 16 * s, 8 * s, 2 * s)
    .fill(0xd6c7b2)
    .stroke({ color: STROKE_COLOR, width: 2.0 * s });

  // Lan can con tiện thanh lịch
  viaductG
    .moveTo(vX - 6 * s, vY - 6 * s)
    .lineTo(vX + vW + 6 * s, vY - 6 * s)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });
  for (let px = vX; px <= vX + vW; px += 18 * s) {
    viaductG
      .moveTo(px, vY)
      .lineTo(px, vY - 6 * s)
      .stroke({ color: STROKE_COLOR, width: 1.2 * s });
  }

  // 3 Nhịp vòm cuốn La Mã lớn kiên cố
  const archW = vW / 3;
  for (let i = 0; i < 3; i++) {
    const ax = vX + i * archW;
    // Thân trụ vòm
    viaductG
      .rect(ax, vY + 8 * s, archW, vH - 8 * s)
      .fill(0xbfae99)
      .stroke({ color: STROKE_COLOR, width: 2.0 * s });
    // Khoét vòm cung mây lọt qua
    viaductG
      .arc(ax + archW / 2, vY + vH, archW * 0.36, Math.PI, 0)
      .closePath()
      .fill({ color: 0xfff5ea, alpha: 0.95 })
      .stroke({ color: STROKE_COLOR, width: 1.8 * s });
  }

  // Đèn đường cổ điển thắp sáng trên trụ cầu
  const drawBridgeLamp = (lx: number) => {
    viaductG
      .moveTo(lx, vY - 6 * s)
      .lineTo(lx, vY - 18 * s)
      .stroke({ color: STROKE_COLOR, width: 1.5 * s });
    viaductG
      .circle(lx, vY - 20 * s, 4 * s)
      .fill(0xffeb3b)
      .stroke({ color: STROKE_COLOR, width: 1.0 * s });
    viaductG
      .circle(lx, vY - 20 * s, 8 * s)
      .fill({ color: 0xfff9c4, alpha: 0.35 });
  };
  drawBridgeLamp(vX + 12 * s);
  drawBridgeLamp(vX + archW + archW / 2);
  drawBridgeLamp(vX + vW - 12 * s);

  rightWing.addChild(viaductG);

  // Đảo mây lơ lửng (Floating Sky-Island)
  const floatingIsland = new Container();
  const islandBaseY = -105 * s;
  floatingIsland.position.set(20 * s, islandBaseY);

  const islandG = new Graphics();
  const islW = 105 * s;
  const islH = 36 * s;

  // Lòng đất đảo đá hình chóp ngược rủ rễ cây
  islandG
    .moveTo(-islW / 2, 0)
    .bezierCurveTo(-islW * 0.3, islH * 1.3, islW * 0.2, islH * 1.4, islW / 2, 0)
    .closePath()
    .fill(0x8d6e63)
    .stroke({ color: STROKE_COLOR, width: 2.0 * s });

  // Tầng cỏ trên đảo
  const islandGrassG = new Graphics();
  islandGrassG.label = 'islandGrass';
  floatingIsland.addChild(islandG);
  floatingIsland.addChild(islandGrassG);

  // Ngôi nhà nhỏ trên đảo
  islandG
    .roundRect(-28 * s, -24 * s, 20 * s, 18 * s, 2 * s)
    .fill(0xfff3e0)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });
  // Mái ngói đỏ
  islandG
    .moveTo(-31 * s, -24 * s)
    .lineTo(-18 * s, -35 * s)
    .lineTo(-5 * s, -24 * s)
    .closePath()
    .fill(0xe57373)
    .stroke({ color: STROKE_COLOR, width: 1.6 * s });

  // Thác nước ánh sáng (Starlight Waterfall) chảy từ mỏm đảo xuống biển mây
  islandG
    .moveTo(islW * 0.22, 0)
    .bezierCurveTo(islW * 0.26, 25 * s, islW * 0.18, 55 * s, islW * 0.24, 85 * s)
    .stroke({ color: 0x80deea, width: 4.5 * s, alpha: 0.85, cap: 'round' });
  islandG
    .moveTo(islW * 0.23, 2 * s)
    .bezierCurveTo(islW * 0.27, 28 * s, islW * 0.19, 58 * s, islW * 0.25, 86 * s)
    .stroke({ color: 0xffffff, width: 1.8 * s, alpha: 0.95, cap: 'round' });

  floatingIsland.addChild(islandG);

  // Cối xay gió nhỏ trên đảo (Windmill)
  const windmillContainer = new Container();
  windmillContainer.position.set(16 * s, -6 * s);

  const windmillBodyG = new Graphics();
  // Tháp cối xay gỗ
  windmillBodyG
    .moveTo(-9 * s, 0)
    .lineTo(-6 * s, -28 * s)
    .lineTo(6 * s, -28 * s)
    .lineTo(9 * s, 0)
    .closePath()
    .fill(0xd7ccc8)
    .stroke({ color: STROKE_COLOR, width: 1.6 * s });
  // Mái chóp cối xay
  windmillBodyG
    .moveTo(-8 * s, -28 * s)
    .lineTo(0, -36 * s)
    .lineTo(8 * s, -28 * s)
    .closePath()
    .fill(0x8d6e63)
    .stroke({ color: STROKE_COLOR, width: 1.5 * s });
  windmillContainer.addChild(windmillBodyG);

  // Cánh quạt cối xay gió (Blades) xoay đều
  const windmillBlades = new Container();
  windmillBlades.position.set(0, -28 * s);
  const bladesG = new Graphics();
  for (let b = 0; b < 4; b++) {
    const bAngle = (b * Math.PI) / 2;
    bladesG
      .moveTo(0, 0)
      .lineTo(Math.cos(bAngle) * 22 * s, Math.sin(bAngle) * 22 * s)
      .stroke({ color: STROKE_COLOR, width: 1.8 * s });
    // Cánh bạt đan vải
    const bx = Math.cos(bAngle) * 12 * s;
    const by = Math.sin(bAngle) * 12 * s;
    bladesG
      .circle(bx, by, 3.5 * s)
      .fill({ color: 0xfff9c4, alpha: 0.85 });
  }
  bladesG.circle(0, 0, 3.5 * s).fill(0xffb74d).stroke({ color: STROKE_COLOR, width: 1.2 * s });
  windmillBlades.addChild(bladesG);
  windmillContainer.addChild(windmillBlades);

  floatingIsland.addChild(windmillContainer);
  rightWing.addChild(floatingIsland);

  container.addChild(rightWing);

  // =========================================================================
  // 3. ĐỒNG BỘ MÀU SẮC THEO 4 MÙA (SPRING / SUMMER / AUTUMN / WINTER)
  // =========================================================================
  const updateSeason = (season?: SeasonThemeId) => {
    const sId = season || (typeof SeasonThemeManager !== 'undefined' ? SeasonThemeManager.getSeason() : 'spring');

    let hillColor = 0xa8d5ba; // Xuân: mầm xanh ngọc ngọt ngào
    let grassColor = 0x81c784;
    let cloudTint = 0xffeef4; // Xuân: mây ánh hồng đào
    let cloudStroke = 0xf8bbd0;

    if (sId === 'summer') {
      hillColor = 0x4caf50; // Hạ: xanh tươi rực rỡ
      grassColor = 0x66bb6a;
      cloudTint = 0xe0f7fa; // Mây hạ xanh lơ mát rượi
      cloudStroke = 0x80deea;
    } else if (sId === 'autumn') {
      hillColor = 0xd4a373; // Thu: cỏ úa & đất son
      grassColor = 0xdd6b20; // Đảo mây phủ phong đỏ
      cloudTint = 0xfff3e0; // Mây thu vàng mật ong
      cloudStroke = 0xffcc80;
    } else if (sId === 'winter') {
      hillColor = 0xcfd8dc; // Đông: đồi phủ tuyết trắng xám
      grassColor = 0xe0e0e0;
      cloudTint = 0xf5f5f5; // Mây tuyết trắng toát
      cloudStroke = 0xb0bec5;
    }

    // Vẽ lại đồi cánh trái (đảm bảo y <= 0, không tràn xuống vỉa hè)
    leftHillsG.clear();
    leftHillsG
      .moveTo(-110 * s, 0)
      .bezierCurveTo(-70 * s, -38 * s, -10 * s, -45 * s, 35 * s, -15 * s)
      .bezierCurveTo(70 * s, -4 * s, 110 * s, -8 * s, 140 * s, 0)
      .closePath()
      .fill(hillColor)
      .stroke({ color: STROKE_COLOR, width: 2.2 * s });

    // Vẽ lại biển mây cánh phải
    cloudSeaG.clear();
    const seaW = 180 * s;
    cloudSeaG
      .moveTo(-seaW / 2 - 20 * s, 0)
      .bezierCurveTo(-seaW * 0.35, -28 * s, -seaW * 0.15, -34 * s, 0, -22 * s)
      .bezierCurveTo(seaW * 0.2, -36 * s, seaW * 0.4, -20 * s, seaW / 2 + 20 * s, 0)
      .closePath()
      .fill(cloudTint)
      .stroke({ color: cloudStroke, width: 1.8 * s });

    // Vẽ lại tầng cỏ đảo mây
    islandGrassG.clear();
    islandGrassG
      .roundRect(-islW / 2 - 3 * s, -6 * s, islW + 6 * s, 10 * s, 5 * s)
      .fill(grassColor)
      .stroke({ color: STROKE_COLOR, width: 1.8 * s });
  };

  updateSeason();

  // =========================================================================
  // 4. ĐỒNG BỘ HIỂN THỊ (VISIBILITY SYNC)
  // =========================================================================
  const syncVisibility = (isNeuOn: boolean, isHallAOn: boolean, isA2On: boolean) => {
    // Cánh trái hiện khi tắt NEU HOẶC tắt Hội trường A
    leftWing.visible = !isNeuOn || !isHallAOn;
    // Cánh phải hiện khi tắt NEU HOẶC tắt Tòa A2
    rightWing.visible = !isNeuOn || !isA2On;
    // Toàn bộ container hiện khi có ít nhất 1 cánh được kích hoạt
    container.visible = leftWing.visible || rightWing.visible;
  };

  // =========================================================================
  // 5. VÒNG LẶP HOẠT HỌA (UPDATE LOOP)
  // =========================================================================
  let totalTime = 0;
  const update = (dt: number, timeOverride?: number) => {
    totalTime += dt * 0.001;
    const t = timeOverride ?? totalTime;

    // 1. Xoay vòng tinh cầu đài thiên văn
    armillaryInnerG.rotation = t * 0.35;

    // 2. Quay cánh quạt cối xay gió đảo mây
    windmillBlades.rotation = t * 0.45;

    // 3. Đảo mây nhấp nhô mềm mại
    floatingIsland.y = islandBaseY + Math.sin(t * 0.85) * 4.5 * s;

    // 4. Đèn lồng ánh sao bay bồng bềnh
    for (const ltn of lanterns) {
      ltn.container.y = ltn.baseY + Math.sin(t * ltn.speed + ltn.phase) * 4.0 * s;
    }
  };

  return {
    container,
    leftWing,
    rightWing,
    update,
    updateSeason,
    syncVisibility,
  };
}
