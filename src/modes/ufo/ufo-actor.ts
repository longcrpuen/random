import { Container, Graphics, type Text } from 'pixi.js';
import { CANVAS_LAYERS } from '../../core/layer-registry';
import { WORLD_COLORS } from '../../world/types';
import type { Person } from '../../core/types';
import { STROKE_COLOR } from '../../world/style/stylekit';
import { buildCowPilot, type CowPilotActor, type CowPilotMood } from '../../world/character/pilot';
import { getCreatureKind, buildCreature } from '../../world/character-builder';
import { SYNCED_APP_FONT_FAMILY, normalizeVietnameseText, createSyncedPixiText } from '../../world/style/font-sync';
export type { CowPilotMood, CowPilotActor };

/**
 * UFOACTOR — ĐĨA BAY UFO CHUẨN NGUYÊN XI THEO sandbox/ufo.html (PHASE 3i — MỐC I1)
 *
 * Chuẩn hình ảnh duy nhất: SVG #assembled-svg trong sandbox/ufo.html (đã được duyệt).
 * 10 Tầng Layer từ sau ra trước (UFO_LAYERS):
 *  1) beam: Tia hút Tractor Beam
 *  2) shadow: Bóng đĩa bay trên mặt đất
 *  3) saucerBack: Vỏ đĩa sau (tầng lavender cy=20 rx=182 ry=54, tầng kem cy=0 rx=230 ry=64)
 *  4) cockpitInterior: Sàn buồng lái (elip tối cy=-22 rx=104 ry=38)
 *  5) pilot: Bò phi công tại (0, -32) gồm thân, đầu, tai, sừng, kính aviator, mõm hồng, má hồng, hai tay/móng, bàn điều khiển, cần gạt
 *  6) dome: Mái kính (elip cx=0 cy=-42 rx=108 ry=70, fill #EBF8FF alpha 0.38, viền, hai vệt phản quang)
 *  7) saucerFront: Vỏ đĩa trước (đường path ôm mép, highlight, vành đai, 6 gân đinh tán)
 *  8) antenna: Ăng-ten đỉnh đĩa (đường gấp khúc từ y=-112 lên -142, bóng hồng r=10 tại -148, vòng vàng)
 *  9) hatch: Cửa bụng đĩa (vành vàng rx=86 ry=26 tại y=46, bên trong elip mint, vàng, trắng theo độ mở; đóng lại là dấu thập và vòng tròn)
 * 10) lights: Vòng đèn 10 bóng neon viền
 */
export const UFO_LAYERS = [
  'beam',
  'shadow',
  'saucerBack',
  'cockpitInterior',
  'pilot',
  'dome',
  'saucerFront',
  'antenna',
  'hatch',
  'lights',
] as const;

export type UFOLayerName = (typeof UFO_LAYERS)[number];

// 10 Bóng đèn neon chuẩn tọa độ và màu từ sandbox/ufo.html #layer-lights
export const UFO_NEON_LIGHTS = [
  { x: -205, y: 12, color: 0xffe082 }, // Vàng bơ
  { x: -175, y: 22, color: 0x98e4d6 }, // Bạc hà
  { x: -130, y: 34, color: 0xff8fab }, // Hồng đào
  { x: -75, y: 41, color: 0xd8b4e2 },  // Tím lavender
  { x: -25, y: 44, color: 0xf72585 },  // Hồng cánh sen
  { x: 25, y: 44, color: 0xff758f },   // San hô ấm
  { x: 75, y: 41, color: 0xffe082 },   // Vàng bơ
  { x: 130, y: 34, color: 0x98e4d6 },  // Bạc hà
  { x: 175, y: 22, color: 0xff8fab },  // Hồng đào
  { x: 205, y: 12, color: 0xd8b4e2 },  // Tím lavender
] as const;

// Kích thước chuẩn vành cửa bụng đĩa (dùng chung toàn hệ thống theo 4D-3)
export const HATCH_RX = 86;
export const HATCH_RY = 26;
export const HATCH_Y = 58;

export class UFOActor {
  public root: Container;
  public container: Container;
  public bodyContainer: Container;

  // 10 Layer Containers tương ứng với UFO_LAYERS chuẩn
  public beamLayer: Container;
  public shadowLayer: Container;
  public saucerBackLayer: Container;
  public cockpitInteriorLayer: Container;
  public pilotLayer: Container;
  public domeLayer: Container;
  public saucerFrontLayer: Container;
  public antennaLayer: Container;
  public hatchLayer: Container;
  public lightsLayer: Container;

  // Các thành phần đồ họa PixiJS
  public beamG: Graphics;
  public shadowG: Graphics;
  public saucerBackG: Graphics;
  public cockpitInteriorG: Graphics;
  public pilot: CowPilotActor;
  public domeG: Graphics;
  public domeReflectionG: Graphics;
  public saucerFrontG: Graphics;
  public antennaG: Graphics;
  public hatchG: Graphics;
  public hatchFlashG: Graphics;
  public lightsG: Graphics;
  public burstRingsContainer: Container;
  public victimsContainer: Container;
  public pilotSpeechOverlay: Container;

  // Thuộc tính tương thích ngược cho các hệ thống cũ
  public get pilotContainer(): Container {
    return this.pilotLayer;
  }
  public get saucerHullLayer(): Container {
    return this.saucerFrontLayer;
  }
  public get hatchContainer(): Container {
    return this.hatchLayer;
  }
  public get saucerG(): Graphics {
    return this.saucerFrontG;
  }
  public get ufoContainer(): Container {
    return this.container;
  }

  // Tọa độ và trạng thái thời gian (ràng buộc trực tiếp với this.root)
  public get x(): number {
    return this.root.x;
  }
  public set x(val: number) {
    this.root.x = val;
  }

  public get y(): number {
    return this.root.y;
  }
  public set y(val: number) {
    this.root.y = val;
  }

  private time: number = 0;
  private lightPhase: number = 0;

  // Độ mở của cửa hút đĩa bay (0 = đóng, 1 = mở hoàn toàn)
  public hatchOpen: number = 0;
  private hatchFlashAlpha: number = 0;
  private flashRimTimer: number = 0;

  // Góc nghiêng đĩa bay (độ)
  public tiltDegrees: number = 0;

  // Scale tùy chỉnh nếu cần ép cố định (trong test hoặc sandbox)
  public customScale?: number;

  // Kích thước chuẩn từ sandbox/ufo.html (ViewBox -300 -240 600 480)
  public static readonly BASE_WIDTH = 460;
  public static readonly BASE_HEIGHT = 160;

  constructor() {
    this.root = new Container();
    this.root.label = 'UFOActorRoot';

    // Container chính chứa đúng 10 layers theo thứ tự từ sau ra trước của UFO_LAYERS
    this.container = new Container();
    this.container.label = 'UFOContainer';
    this.bodyContainer = this.container;
    this.root.addChild(this.container);

    // 1. Layer 'beam' (Tia hút Tractor Beam)
    this.beamLayer = new Container();
    this.beamLayer.label = 'beam';
    this.beamG = new Graphics();
    this.beamG.label = 'UFOBeamGraphic';
    this.beamLayer.addChild(this.beamG);

    // 2. Layer 'shadow' (Bóng đĩa bay)
    this.shadowLayer = new Container();
    this.shadowLayer.label = 'shadow';
    this.shadowG = new Graphics();
    this.shadowG.label = 'UFOGroundShadow';
    this.shadowLayer.addChild(this.shadowG);

    // 3. Layer 'saucerBack' (Vỏ đĩa sau)
    this.saucerBackLayer = new Container();
    this.saucerBackLayer.label = 'saucerBack';
    this.saucerBackG = new Graphics();
    this.saucerBackG.label = 'UFOSaucerBackHull';
    this.saucerBackLayer.addChild(this.saucerBackG);

    // 4. Layer 'cockpitInterior' (Sàn buồng lái)
    this.cockpitInteriorLayer = new Container();
    this.cockpitInteriorLayer.label = 'cockpitInterior';
    this.cockpitInteriorG = new Graphics();
    this.cockpitInteriorG.label = 'UFOCockpitInterior';
    this.cockpitInteriorLayer.addChild(this.cockpitInteriorG);

    // 5. Layer 'pilot' (Bò phi công tại 0, -32)
    this.pilotLayer = new Container();
    this.pilotLayer.label = 'pilot';
    this.pilot = buildCowPilot();
    this.pilot.setPosition?.(0, -32);
    this.pilotLayer.addChild(this.pilot.root);

    this.victimsContainer = new Container();
    this.victimsContainer.label = 'UFOVictimsInDome';
    this.pilotLayer.addChild(this.victimsContainer);

    // 6. Layer 'dome' (Mái kính)
    this.domeLayer = new Container();
    this.domeLayer.label = 'dome';
    this.domeG = new Graphics();
    this.domeG.label = 'UFODomeFront';
    this.domeReflectionG = new Graphics();
    this.domeReflectionG.label = 'UFODomeReflection';
    this.domeLayer.addChild(this.domeG);
    this.domeLayer.addChild(this.domeReflectionG);

    // 7. Layer 'saucerFront' (Vỏ đĩa trước)
    this.saucerFrontLayer = new Container();
    this.saucerFrontLayer.label = 'saucerFront';
    this.saucerFrontG = new Graphics();
    this.saucerFrontG.label = 'UFOSaucerFrontHull';
    this.saucerFrontLayer.addChild(this.saucerFrontG);

    // 8. Layer 'antenna' (Ăng-ten)
    this.antennaLayer = new Container();
    this.antennaLayer.label = 'antenna';
    this.antennaG = new Graphics();
    this.antennaG.label = 'UFOAntenna';
    this.antennaLayer.addChild(this.antennaG);

    // 9. Layer 'hatch' (Cửa bụng đĩa)
    this.hatchLayer = new Container();
    this.hatchLayer.label = 'hatch';
    this.hatchG = new Graphics();
    this.hatchG.label = 'UFOHatch';
    this.hatchFlashG = new Graphics();
    this.hatchFlashG.label = 'UFOHatchFlash';
    this.burstRingsContainer = new Container();
    this.burstRingsContainer.label = 'UFOBurstRings';
    this.hatchLayer.addChild(this.hatchG);
    this.hatchLayer.addChild(this.hatchFlashG);
    this.hatchLayer.addChild(this.burstRingsContainer);

    // 10. Layer 'lights' (Vòng đèn 10 bóng neon viền)
    this.lightsLayer = new Container();
    this.lightsLayer.label = 'lights';
    this.lightsG = new Graphics();
    this.lightsG.label = 'UFONeonLights';
    this.lightsLayer.addChild(this.lightsG);

    // Sắp xếp thứ tự hiển thị: cửa hầm (hatchLayer z=10) nằm TRÊN vòng đèn (lightsLayer z=9)
    // để khi cửa đóng/mở, các bóng đèn không đè lên mặt cửa hầm
    this.root.sortableChildren = true;
    this.container.sortableChildren = true;
    this.cockpitInteriorLayer.sortableChildren = true;
    this.pilotLayer.sortableChildren = true;
    this.domeLayer.sortableChildren = true;
    this.domeG.zIndex = 45;
    this.domeReflectionG.zIndex = 50;
    this.lightsLayer.zIndex = 9;
    this.hatchLayer.zIndex = 10;

    // Layer thoại phi công nổi trên container phía trước vòm kính
    this.pilotSpeechOverlay = new Container();
    this.pilotSpeechOverlay.label = 'pilotSpeechOverlay';
    this.pilotSpeechOverlay.zIndex = CANVAS_LAYERS.UFO_PILOT_OVERLAY;
    this.pilotSpeechOverlay.position.set(0, -76);
    this.root.sortableChildren = true;
    this.container.zIndex = 10;
    this.root.addChild(this.pilotSpeechOverlay);

    // Thêm các lớp vào container chính theo đúng 10 tầng của UFO_LAYERS
    this.container.addChild(
      this.beamLayer,
      this.shadowLayer,
      this.saucerBackLayer,
      this.cockpitInteriorLayer,
      this.pilotLayer,
      this.domeLayer,
      this.saucerFrontLayer,
      this.antennaLayer,
      this.hatchLayer,
      this.lightsLayer
    );

    // Khởi tạo đồ họa thuần vector
    this.drawShadow();
    this.drawSaucerBack();
    this.drawCockpitInterior();
    this.drawDome();
    this.drawSaucerFront();
    this.drawAntenna();
    this.drawHatch();
    this.drawBeam(false);
    this.updateLights();
  }

  /**
   * Truy xuất lớp layer theo tên từ UFO_LAYERS hoặc alias tương thích
   */
  public getLayer(name: UFOLayerName | string): Container {
    const idx = (UFO_LAYERS as readonly string[]).indexOf(name);
    if (idx !== -1) {
      return this.container.children[idx] as Container;
    }
    // Hỗ trợ các alias tương thích từ các phase trước
    if (name === 'cowBody' || name === 'pilot') return this.pilotLayer;
    if (name === 'dashboard') return this.pilot.dashboardContainer;
    if (name === 'joystickAndPaws') return this.pilot.joystickAndPawsContainer;
    if (name === 'saucerHull') return this.saucerFrontLayer;
    throw new Error(`Unknown UFO layer: ${name}`);
  }

  /**
   * API I1: Điều chỉnh độ mở cửa bụng từ 0 đến 1
   */
  public setHatchOpen(val: number): void {
    this.hatchOpen = Math.min(1, Math.max(0, val));
    if (this.hatchOpen <= 0.02) {
      this.hatchFlashAlpha = 0;
    }
    this.drawHatch();
  }

  /**
   * API I1: Điều chỉnh hướng bẻ lái joystick (-1.0 đến 1.0)
   */
  public setSteering(val: number): void {
    this.pilot.setSteering?.(val);
  }

  /**
   * API I1: Điều chỉnh góc nghiêng đĩa bay (độ)
   */
  public setTilt(deg: number): void {
    this.tiltDegrees = deg;
    this.bodyContainer.rotation = (deg * Math.PI) / 180;
  }

  /**
   * 2. Bóng đĩa bay trên mặt đất (Layer shadow)
   * Ellipse cx=0, cy=190, rx=200, ry=26, fill=#6B3A5B, opacity=0.22
   */
  private drawShadow(): void {
    this.shadowG.clear();
    this.shadowG
      .ellipse(0, 190, 200, 26)
      .fill({ color: STROKE_COLOR, alpha: 0.22 });
  }

  /**
   * 3. Vỏ đĩa sau (Layer saucerBack)
   * - Tầng dưới lavender: ellipse cx=0, cy=20, rx=182, ry=54, fill=#D8B4E2, stroke=#6B3A5B, width=3.5
   * - Tầng trên kem: ellipse cx=0, cy=0, rx=230, ry=64, fill=#FFE6DD, stroke=#6B3A5B, width=3.5
   */
  private drawSaucerBack(): void {
    const strokeWidth = 3.5;
    this.saucerBackG.clear();
    // Tầng dưới lavender
    this.saucerBackG
      .ellipse(0, 20, 182, 54)
      .fill(WORLD_COLORS.lavender)
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });
    // Tầng trên kem (upper back hull)
    this.saucerBackG
      .ellipse(0, 0, 230, 64)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });
  }

  /**
   * 4. Sàn buồng lái (Layer cockpitInterior)
   * Ellipse cx=0, cy=-22, rx=104, ry=38, fill=#35233E
   */
  private drawCockpitInterior(): void {
    this.cockpitInteriorG.clear();
    this.cockpitInteriorG
      .ellipse(0, -22, 104, 38)
      .fill(0x35233e);
  }

  /**
   * 6. Mái kính buồng lái (Layer dome)
   * - Ellipse cx=0, cy=-42, rx=108, ry=70, fill=#EBF8FF, alpha=0.38, stroke=#6B3A5B, width=3.5
   * - Vệt phản quang 1: M -22,-98 A 48 48 0 0 0 -64,-50, stroke=#FFFFFF, width=4.5, cap=round, alpha=0.85
   * - Vệt phản quang 2: M -15,-72 A 24 24 0 0 0 -38,-48, stroke=#FFFFFF, width=2.5, cap=round, alpha=0.6
   */
  private drawDome(): void {
    const strokeWidth = 3.5;
    this.domeG.clear();
    this.domeReflectionG.clear();

    // Mái kính elip trong suốt
    this.domeG
      .ellipse(0, -42, 108, 70)
      .fill({ color: 0xebf8ff, alpha: 0.38 })
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });

    // Vệt phản quang 1 (cung trên)
    this.domeReflectionG
      .moveTo(-22, -98)
      .arcTo(-55, -95, -64, -50, 48)
      .stroke({ width: 4.5, color: 0xffffff, alpha: 0.85, cap: 'round' });

    // Vệt phản quang 2 (cung phụ dưới)
    this.domeReflectionG
      .moveTo(-15, -72)
      .arcTo(-32, -70, -38, -48, 24)
      .stroke({ width: 2.5, color: 0xffffff, alpha: 0.6, cap: 'round' });
  }

  /**
   * 7. Vỏ đĩa trước / vành đai (Layer saucerFront)
   * - Path ôm mép buồng lái từ y = -10 xuống y = 64:
   *   M -230,0 Q 0,-12 230,0 C 230,35.3 127,64 0,64 C -127,64 -230,35.3 -230,0 Z, fill=#FFE6DD, stroke=#6B3A5B, width=3.5
   * - Highlight kim loại: M -180,24 A 210 210 0 0 0 180,24, stroke=#FFFFFF, width=2.5, cap=round, opacity=0.75
   * - Vành đai giữa: ellipse cx=0, cy=4, rx=218, ry=38, stroke=#6B3A5B, width=2, opacity=0.45
   * - 6 gân đinh tán:
   *   (-150, 9) to (-112, 37) + circle (-112.5, 35, 2.5)
   *   (-100, 11) to (-75, 39) + circle (-75, 37, 2.5)
   *   (-50, 12) to (-37.5, 40) + circle (-37.5, 38, 2.5)
   *   (50, 12) to (37.5, 40) + circle (37.5, 38, 2.5)
   *   (100, 11) to (75, 39) + circle (75, 37, 2.5)
   *   (150, 9) to (112, 37) + circle (112.5, 35, 2.5)
   */
  private drawSaucerFront(): void {
    const strokeWidth = 3.5;
    this.saucerFrontG.clear();

    // Thân vỏ trước ôm sát mép buồng lái
    this.saucerFrontG
      .moveTo(-230, 0)
      .quadraticCurveTo(0, -12, 230, 0)
      .bezierCurveTo(230, 35.3, 127, 64, 0, 64)
      .bezierCurveTo(-127, 64, -230, 35.3, -230, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });

    // Highlight phản quang kim loại ánh ngọc trai
    this.saucerFrontG
      .moveTo(-180, 24)
      .quadraticCurveTo(0, 40, 180, 24)
      .stroke({ width: 2.5, color: 0xffffff, alpha: 0.75, cap: 'round' });

    // Vành đai giữa Equatorial rim
    this.saucerFrontG
      .ellipse(0, 4, 218, 38)
      .stroke({ width: 2, color: STROKE_COLOR, alpha: 0.45 });

    // 6 Gân đinh tán
    const rivets = [
      { x1: -150, y1: 9, x2: -112, y2: 37, cx: -112.5, cy: 35 },
      { x1: -100, y1: 11, x2: -75, y2: 39, cx: -75, cy: 37 },
      { x1: -50, y1: 12, x2: -37.5, y2: 40, cx: -37.5, cy: 38 },
      { x1: 50, y1: 12, x2: 37.5, y2: 40, cx: 37.5, cy: 38 },
      { x1: 100, y1: 11, x2: 75, y2: 39, cx: 75, cy: 37 },
      { x1: 150, y1: 9, x2: 112, y2: 37, cx: 112.5, cy: 35 },
    ];
    for (const r of rivets) {
      this.saucerFrontG
        .moveTo(r.x1, r.y1)
        .lineTo(r.x2, r.y2)
        .stroke({ width: 2, color: STROKE_COLOR, join: 'round', cap: 'round' });
      this.saucerFrontG.circle(r.cx, r.cy, 2.5).fill(STROKE_COLOR);
    }
  }

  /**
   * 8. Ăng-ten đỉnh đĩa (Layer antenna)
   * - Đường gấp khúc: M 0,-112 L -5,-122 L 5,-132 L 0,-142, stroke=#6B3A5B, width=3.5
   * - Quả cầu tín hiệu: circle cx=0, cy=-148, r=10, fill=#F72585, stroke=#6B3A5B, width=3
   * - Vành vàng: ellipse cx=0, cy=-148, rx=18, ry=5, stroke=#FFE082, width=2
   * - Điểm sáng trắng: circle cx=-3, cy=-151, r=3, fill=#FFFFFF
   */
  private drawAntenna(): void {
    const strokeWidth = 3.5;
    this.antennaG.clear();

    // Lò xo xoắn ốc zic-zac
    this.antennaG
      .moveTo(0, -112)
      .lineTo(-5, -122)
      .lineTo(5, -132)
      .lineTo(0, -142)
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });

    // Quả cầu tín hiệu hồng cánh sen
    this.antennaG
      .circle(0, -148, 10)
      .fill(WORLD_COLORS.accentLotus)
      .stroke({ width: 3, color: STROKE_COLOR, join: 'round', cap: 'round' });

    // Vành đai vàng quanh quả cầu
    this.antennaG
      .ellipse(0, -148, 18, 5)
      .stroke({ width: 2, color: WORLD_COLORS.butter, join: 'round', cap: 'round' });

    // Điểm phản chiếu trắng
    this.antennaG.circle(-3, -151, 3).fill(0xffffff);
  }

  /**
   * 9. Cửa hút đáy đĩa (Layer hatch)
   * - Vành vàng: ellipse cx=0, cy=46, rx=86, ry=26, fill=#FFE082, stroke=#6B3A5B, width=3.5
   * - Rãnh trong: ellipse cx=0, cy=46, rx=72, ry=20, fill=#6B3A5B, opacity=0.15
   * - Nội dung theo hatchOpen:
   *   + Đóng (ratio <= 0.05): dấu thập (line (-68, 46) to (68, 46), line (0, 26) to (0, 66)), vòng tròn circle(0, 46, 9, fill=#FFE6DD)
   *   + Mở (ratio > 0.05):
   *     * mint: ellipse cx=0, cy=46, rx=60*ratio, ry=16*ratio, fill=#98E4D6, stroke=#6B3A5B, width=2.5
   *     * butter: ellipse cx=0, cy=46, rx=42*ratio, ry=11*ratio, fill=#FFE082
   *     * white: ellipse cx=0, cy=46, rx=24*ratio, ry=6*ratio, fill=#FFFFFF
   */
  public isHatchOpenEnough(threshold: number = 0.6): boolean {
    return this.hatchOpen >= threshold;
  }

  public drawHatch(): void {
    const strokeWidth = 3.5;
    this.hatchG.clear();
    this.hatchFlashG.clear();

    const hatchY = HATCH_Y;
    const outerRx = HATCH_RX;
    const outerRy = HATCH_RY;

    // 1. Vành khung vàng bơ của cửa hút dưới bụng đĩa
    this.hatchG
      .ellipse(0, hatchY, outerRx, outerRy)
      .fill(WORLD_COLORS.butter)
      .stroke({ width: strokeWidth, color: STROKE_COLOR, join: 'round', cap: 'round' });

    // 2. Vành rãnh trượt trong (dark channel)
    this.hatchG
      .ellipse(0, hatchY, 72, 20)
      .fill({ color: STROKE_COLOR, alpha: 0.15 });

    const ratio = Math.min(1, Math.max(0, this.hatchOpen));

    if (ratio <= 0.02) {
      // Trạng thái đóng: Hai cánh cửa hầm khép kín hoàn toàn, chốt khóa tròn trung tâm, che kín tuyệt đối
      this.hatchG
        .ellipse(0, hatchY, 72, 20)
        .fill(WORLD_COLORS.surfaceElevated)
        .stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      this.hatchG
        .moveTo(-68, hatchY)
        .lineTo(68, hatchY)
        .stroke({ width: 3, color: STROKE_COLOR, join: 'round', cap: 'round' });
      this.hatchG
        .moveTo(0, hatchY - 20)
        .lineTo(0, hatchY + 20)
        .stroke({ width: 3, color: STROKE_COLOR, join: 'round', cap: 'round' });
      this.hatchG
        .circle(0, hatchY, 9)
        .fill(WORLD_COLORS.butter)
        .stroke({ width: 3, color: STROKE_COLOR, join: 'round', cap: 'round' });
    } else {
      // Trạng thái mở: Lòng cửa tối và 3 tầng elip mint, vàng, trắng (bán kính luôn thu hẹp bên trong hốc 72x20)
      this.hatchG
        .ellipse(0, hatchY, 72, 20)
        .fill({ color: STROKE_COLOR, alpha: 0.25 });
      this.hatchG
        .ellipse(0, hatchY, 54 * ratio, 14 * ratio)
        .fill(WORLD_COLORS.mint)
        .stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      this.hatchG
        .ellipse(0, hatchY, 36 * ratio, 9 * ratio)
        .fill(WORLD_COLORS.butter);
      this.hatchG
        .ellipse(0, hatchY, 18 * ratio, 4.5 * ratio)
        .fill(0xffffff);
    }

    // 4D-3: Đèn chớp flash khi nuốt người: hộp bao BẮT BUỘC nằm trong vành cửa (không vượt quá 2%)
    // Và tuyệt đối không vẽ đè lên khi cửa đã đóng (ratio <= 0.02)
    if (this.hatchFlashAlpha > 0.01 && ratio > 0.02) {
      const flashRx = Math.min(outerRx * 0.98, 72 * ratio);
      const flashRy = Math.min(outerRy * 0.98, 20 * ratio);
      this.hatchFlashG
        .ellipse(0, hatchY, flashRx, flashRy)
        .fill({ color: 0xffffff, alpha: this.hatchFlashAlpha * 0.85 });
    }
  }

  /**
   * 10. Vòng đèn 10 bóng neon viền (Layer lights)
   * Đúng 10 bóng neon cố định từ sandbox/ufo.html #layer-lights
   */
  public updateLights(): void {
    this.lightsG.clear();
    const isStrobing = this.flashRimTimer > 0;

    for (let i = 0; i < UFO_NEON_LIGHTS.length; i++) {
      const bulb = UFO_NEON_LIGHTS[i];
      if (!bulb) continue;

      let color: number = bulb.color;
      if (isStrobing) {
        color = (Math.floor(this.time * 20) + i) % 2 === 0 ? 0xffffff : WORLD_COLORS.butter;
      }

      // Quầng phát quang neon mềm quanh bóng đèn
      this.lightsG
        .circle(bulb.x, bulb.y, 9)
        .fill({ color, alpha: isStrobing ? 0.75 : 0.38 });

      // Thân bóng đèn
      this.lightsG
        .circle(bulb.x, bulb.y, 6)
        .fill(color)
        .stroke({ width: 2, color: STROKE_COLOR, join: 'round', cap: 'round' });

      // Chấm sáng bóng kính
      this.lightsG.circle(bulb.x - 1.8, bulb.y - 1.8, 1.8).fill(0xffffff);
    }
  }

  /**
   * 1. Tia hút Tractor Beam (Layer beam)
   * Nón plasma thẳng đứng đối xứng tâm bám miệng cửa y = 46
   */
  public drawBeam(active: boolean = true, openRatio: number = 1.0, groundY: number = 180): void {
    this.beamG.clear();
    if (!active || openRatio <= 0.05) {
      this.beamLayer.visible = false;
      return;
    }
    this.beamLayer.visible = true;

    const hatchY = 46;
    const topW = 48 * openRatio;
    const bottomW = 220 * openRatio;

    // Quầng sáng tiếp đất
    this.beamG.ellipse(0, groundY, bottomW, 24).fill({ color: WORLD_COLORS.butter, alpha: 0.35 });
    this.beamG.ellipse(0, groundY, bottomW * 0.73, 18).fill({ color: WORLD_COLORS.mint, alpha: 0.45 });
    this.beamG.ellipse(0, groundY, bottomW * 0.41, 10).fill({ color: WORLD_COLORS.bgCream, alpha: 0.65 });

    // Nón plasma thẳng đứng đối xứng tâm
    this.beamG.poly([-topW, hatchY, topW, hatchY, bottomW, groundY, -bottomW, groundY]).fill({ color: WORLD_COLORS.butter, alpha: 0.25 });
    this.beamG.poly([-topW * 0.83, hatchY, topW * 0.83, hatchY, bottomW * 0.77, groundY, -bottomW * 0.77, groundY]).fill({ color: WORLD_COLORS.mint, alpha: 0.35 });
    this.beamG.poly([-topW * 0.42, hatchY, topW * 0.42, hatchY, bottomW * 0.41, groundY, -bottomW * 0.41, groundY]).fill({ color: WORLD_COLORS.bgCream, alpha: 0.55 });

    // Các vòng năng lượng xoáy
    this.beamG.ellipse(0, 80, 75 * openRatio, 10).stroke({ width: 2.5, color: WORLD_COLORS.mint, alpha: 0.8 });
    this.beamG.ellipse(0, 120, 125 * openRatio, 15).stroke({ width: 2, color: WORLD_COLORS.butter, alpha: 0.75 });
    this.beamG.ellipse(0, 155, 175 * openRatio, 20).stroke({ width: 2.5, color: WORLD_COLORS.mint, alpha: 0.6 });
  }

  /**
   * Cập nhật đĩa bay mỗi frame (AUDIT-40: dt tính bằng giây dtSec, không chia 1000)
   */
  public update(dt: number, screenHeight: number = 720, screenWidth: number = 1200): void {
    const delta = dt;
    this.time += delta;
    this.lightPhase += delta * 2;

    // Cập nhật pilot
    this.pilot.update(dt);

    // Kích thước co giãn responsive: 30-34% bề rộng vùng nhìn thấy
    if (this.customScale !== undefined) {
      this.root.scale.set(this.customScale);
      this.bodyContainer.scale.set(1);
    } else {
      const targetWidth = screenWidth * 0.32;
      const responsiveScale = Math.min(2.5, Math.max(0.48, targetWidth / UFOActor.BASE_WIDTH));
      this.bodyContainer.scale.set(responsiveScale);
    }

    // Đèn nháy
    if (this.flashRimTimer > 0) {
      this.flashRimTimer = Math.max(0, this.flashRimTimer - delta);
    }
    if (this.hatchFlashAlpha > 0) {
      this.hatchFlashAlpha = Math.max(0, this.hatchFlashAlpha - delta * 3);
      this.drawHatch();
    }
    this.updateLights();

    // Cập nhật vị trí bóng đĩa bay
    const groundLevelY = screenHeight - 60;
    this.shadowG.position.set(0, groundLevelY - this.y);

    // Nhấp nhô nhẹ cho các nạn nhân trong vòm kính
    this.victimsContainer.children.forEach((c, i) => {
      c.y = (-36 - (i >= 4 ? 8 : 0)) + Math.sin(this.time * 4 + i) * 2;
    });
  }

  /**
   * Kích hoạt hiệu ứng nuốt nạn nhân
   */
  public triggerSwallow(): void {
    this.hatchFlashAlpha = 1.0;
    this.flashRimTimer = 0.6;
    this.pilot.setMood('point');
    this.drawHatch();
  }

  /**
   * Tọa độ cửa bụng để hút người vào
   */
  public hatchPoint(): { x: number; y: number } {
    return {
      x: this.x,
      y: this.y + 58 * this.root.scale.y * this.bodyContainer.scale.y,
    };
  }

  /**
   * Bề rộng hiệu dụng thực tế của UFO
   */
  public getEffectiveWidth(): number {
    return UFOActor.BASE_WIDTH * this.root.scale.x * this.bodyContainer.scale.x;
  }

  /**
   * Tọa độ Y thế giới của đỉnh ăng-ten
   */
  public getAntennaTipWorldY(): number {
    return this.y - 158 * this.root.scale.y * this.bodyContainer.scale.y;
  }

  /**
   * Hộp bao toàn bộ UFO (bounding box)
   */
  public getUfoBounds(): { minX: number; maxX: number; minY: number; maxY: number } {
    const scale = this.root.scale.x * this.bodyContainer.scale.x;
    const halfW = (UFOActor.BASE_WIDTH / 2) * scale;
    return {
      minX: this.x - halfW,
      maxX: this.x + halfW,
      minY: this.y - 158 * scale,
      maxY: this.y + 64 * scale,
    };
  }

  /**
   * Bật/tắt hiển thị từng bộ phận phục vụ debug và test
   */
  public setPartVisibility(
    part: 'hull' | 'dome' | 'hatch' | 'lights' | 'pilot' | 'shadow' | 'beam' | 'all',
    visible: boolean
  ): void {
    switch (part) {
      case 'hull':
        this.saucerBackLayer.visible = visible;
        this.saucerBackG.visible = visible;
        this.saucerFrontLayer.visible = visible;
        this.saucerFrontG.visible = visible;
        this.cockpitInteriorLayer.visible = visible;
        break;
      case 'dome':
        this.domeLayer.visible = visible;
        this.domeG.visible = visible;
        this.domeReflectionG.visible = visible;
        break;
      case 'hatch':
        this.hatchLayer.visible = visible;
        this.hatchG.visible = visible;
        break;
      case 'lights':
        this.lightsLayer.visible = visible;
        this.lightsG.visible = visible;
        break;
      case 'pilot':
        this.pilotLayer.visible = visible;
        this.pilot.root.visible = visible;
        break;
      case 'shadow':
        this.shadowLayer.visible = visible;
        this.shadowG.visible = visible;
        break;
      case 'beam':
        this.beamLayer.visible = visible;
        this.beamG.visible = visible;
        break;
      case 'all':
        this.root.visible = visible;
        break;
    }
  }

  /**
   * Bật/tắt hiển thị bóng đĩa bay
   */
  public setShadowVisible(visible: boolean): void {
    this.shadowLayer.visible = visible;
    this.shadowG.visible = visible;
  }

  public showCapturedVictims(victims: Person[]): void {
    this.victimsContainer.removeChildren();
    victims.forEach((v, i) => this.addSwallowedVictim(v, i));
  }

  public addCapturedPassenger(victim: Person, index?: number): void {
    this.addSwallowedVictim(victim, index);
  }

  public addSwallowedVictim(victim: Person, index?: number): void {
    const idx = index !== undefined ? index : this.victimsContainer.children.length;
    // Xếp các nạn nhân hai bên chú bò phi công bên trong vòm kính
    const slotX = idx % 2 === 0 ? -46 - Math.floor(idx / 2) * 22 : 46 + Math.floor(idx / 2) * 22;
    const slotY = -36 - (idx >= 4 ? 8 : 0);

    const passenger = new Container();
    passenger.label = `UFOVictim_${victim.id}`;
    passenger.position.set(slotX, slotY);

    const extVictim = victim as Person & {
      avatarUrl?: string;
      visualConfig?: { skinColor?: number; hairColor?: number; shirtColor?: number };
    };
    const creatureKind = getCreatureKind(victim.avatar || extVictim.avatarUrl);
    if (creatureKind) {
      const creature = buildCreature(creatureKind);
      creature.root.scale.set(0.35);
      passenger.addChild(creature.root);
    } else {
      passenger.scale.set(0.50);
      const g = new Graphics();
      const cfg = extVictim.visualConfig;
      const skinColor = cfg?.skinColor || 0xffe0bd;
      const hairColor = cfg?.hairColor || 0x4a3b32;
      const shirtColor = cfg?.shirtColor || WORLD_COLORS.mint;

      // Thân áo chibi
      g.roundRect(-10, 4, 20, 16, 5).fill(shirtColor).stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      // Đầu chibi
      g.roundRect(-12, -18, 24, 22, 10).fill(skinColor).stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      // Tóc
      g.roundRect(-13, -22, 26, 10, 4).fill(hairColor).stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      // Mắt xoáy @_@ hoạt hình
      g.arc(-5, -8, 2.5, 0, Math.PI * 1.8).stroke({ width: 1.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      g.arc(5, -8, 2.5, 0, Math.PI * 1.8).stroke({ width: 1.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
      // Má hồng
      g.circle(-7, -4, 2).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
      g.circle(7, -4, 2).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
      // Hai bàn tay đập vào kính vòm
      g.circle(-10, 0, 3).fill(skinColor).stroke({ width: 1.5, color: STROKE_COLOR });
      g.circle(10, 0, 3).fill(skinColor).stroke({ width: 1.5, color: STROKE_COLOR });

      passenger.addChild(g);
    }

    this.victimsContainer.addChild(passenger);
  }

  private pilotSpeechBubbleGfx: Graphics | null = null;
  private pilotSpeechTextNode: Text | null = null;
  private pilotSpeechTimer: ReturnType<typeof setTimeout> | null = null;

  /**
   * 4P-05: Hiển thị bong bóng thoại phóng to 24px của Bò phi công trực tiếp trên UFO
   */
  public showPilotSpeech(text: string, durationMs: number = 2500): void {
    if (!text || text.trim() === '') return;
    if (!this.pilotSpeechBubbleGfx) {
      this.pilotSpeechBubbleGfx = new Graphics();
      this.pilotSpeechOverlay.addChild(this.pilotSpeechBubbleGfx);
    }
    if (!this.pilotSpeechTextNode) {
      this.pilotSpeechTextNode = createSyncedPixiText('', {
        fontSize: 24,
        fontWeight: '800',
        fill: WORLD_COLORS.strokePlum,
        align: 'center',
        wordWrap: true,
        wordWrapWidth: 400,
      });
      this.pilotSpeechTextNode.resolution = 2;
      this.pilotSpeechTextNode.anchor.set(0.5, 0.5);
      this.pilotSpeechOverlay.addChild(this.pilotSpeechTextNode);
    }

    if (this.pilotSpeechTimer) {
      clearTimeout(this.pilotSpeechTimer);
      this.pilotSpeechTimer = null;
    }

    const normalized = normalizeVietnameseText(text);
    this.pilotSpeechTextNode.text = normalized;
    this.pilotSpeechTextNode.style.fontSize = 24;
    this.pilotSpeechTextNode.style.fontWeight = '800';
    this.pilotSpeechTextNode.style.fontFamily = SYNCED_APP_FONT_FAMILY;

    let measuredW = 120;
    let measuredH = 34;
    try {
      if (typeof document !== 'undefined') {
        measuredW = this.pilotSpeechTextNode.width;
        measuredH = this.pilotSpeechTextNode.height;
      } else {
        measuredW = this.pilotSpeechTextNode.text.length * 13;
        measuredH = 34;
      }
    } catch {
      measuredW = this.pilotSpeechTextNode.text.length * 13;
      measuredH = 34;
    }

    const padX = 22;
    const padY = 13;
    const textW = Math.min(440, Math.max(70, measuredW + padX * 2));
    const textH = Math.max(48, measuredH + padY * 2);
    const halfW = textW / 2;

    this.pilotSpeechBubbleGfx.clear();
    this.pilotSpeechBubbleGfx
      .roundRect(-halfW, -textH, textW, textH, 20)
      .fill(0xFFE082)
      .stroke({ width: 3.4, color: 0xF72585, join: 'round', cap: 'round' });
    this.pilotSpeechBubbleGfx
      .poly([-9, 0, 9, 0, 0, 11])
      .fill(0xFFE082)
      .stroke({ width: 3.4, color: 0xF72585, join: 'round', cap: 'round' });
    this.pilotSpeechBubbleGfx
      .moveTo(-7, 0)
      .lineTo(7, 0)
      .stroke({ width: 4.6, color: 0xFFE082 });

    this.pilotSpeechOverlay.position.set(0, -76);
    this.pilotSpeechOverlay.zIndex = CANVAS_LAYERS.UFO_PILOT_OVERLAY;
    this.pilotSpeechTextNode.position.set(0, -textH / 2);
    this.pilotSpeechOverlay.visible = true;

    this.pilotSpeechTimer = setTimeout(() => {
      this.hidePilotSpeech();
    }, durationMs);
  }

  public hidePilotSpeech(): void {
    if (this.pilotSpeechTimer) {
      clearTimeout(this.pilotSpeechTimer);
      this.pilotSpeechTimer = null;
    }
    this.pilotSpeechOverlay.visible = false;
  }

  public destroy(): void {
    this.hidePilotSpeech();
    this.root.destroy({ children: true });
  }
}

export interface BuildUfoOptions {
  scale?: number;
  initialMood?: CowPilotMood;
  initialSteering?: number;
  initialHatchOpen?: number;
  showShadow?: boolean;
}

/**
 * Hàm dựng UFO chuẩn nguồn duy nhất (Single Source of Truth)
 */
export function buildUfo(options?: BuildUfoOptions): UFOActor {
  const ufo = new UFOActor();
  if (options?.scale !== undefined) {
    // AUDIT-40: Bỏ nhân bình phương scale (đặt ufo.root.scale = options.scale, còn bodyContainer.scale giữ 1)
    ufo.root.scale.set(options.scale);
    ufo.customScale = options.scale;
    ufo.bodyContainer.scale.set(1);
  }
  if (options?.initialMood) {
    ufo.pilot.setMood(options.initialMood);
  }
  if (options?.initialSteering !== undefined) {
    ufo.setSteering(options.initialSteering);
  }
  if (options?.initialHatchOpen !== undefined) {
    ufo.setHatchOpen(options.initialHatchOpen);
  }
  if (options?.showShadow === false) {
    ufo.setPartVisibility('shadow', false);
  }
  return ufo;
}

export { UFOActor as UfoActor };
