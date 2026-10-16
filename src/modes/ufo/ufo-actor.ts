import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { Person } from '../../core/types';
import { StyleKit, STROKE_COLOR } from '../../world/style/stylekit';
import { buildCowPilot, type CowPilotActor, type CowPilotMood } from '../../world/character/pilot';
export type { CowPilotMood, CowPilotActor };

interface ShockwaveRing extends Graphics {
  life: number;
}

/**
 * UFOACTOR — ĐĨA BAY UFO CAO CẤP VỚI BÒ PHI CÔNG (PHASE 3f)
 * 
 * Tạo hình:
 * - Thân đĩa nhiều lớp: Vỏ kim loại pastel có highlight ngọc trai, vòng đèn neon xoay quanh thân đĩa,
 *   đáy có cửa bụng phát sáng, ăng-ten đỉnh đĩa, bóng đổ trượt mượt mà trên vỉa hè.
 * - Buồng lái vòm kính trong suốt hiển thị BÒ PHI CÔNG (CowPilotActor) đội mũ phi hành gia / kính bảo hộ.
 * - Biểu cảm của Bò Phi Công phản ứng theo từng giai đoạn qua setMood(mood):
 *   'focused' (báo hiệu), 'pull' (bật tia hút), 'cheer'/'laugh' (hút trúng người), 'point' (nuốt vào đĩa).
 * - Cần gạt joystick bẻ lái theo hướng bay và độ nghiêng của đĩa bay.
 * - Toàn bộ nét vẽ tuân thủ 100% StyleKit viền mận chín #6B3A5B.
 */
export const UFO_LAYERS = [
  'beam',
  'antenna',
  'cockpitInterior',
  'cowBody',
  'dashboard',
  'joystickAndPaws',
  'dome',
  'saucerHull',
  'hatch',
] as const;

export type UFOLayerName = (typeof UFO_LAYERS)[number];

export class UFOActor {
  public root: Container;
  public container: Container;
  public bodyContainer: Container;

  // 9 Layer Containers tương ứng với UFO_LAYERS (H2)
  public beamLayer: Container;
  public antennaLayer: Container;
  public cockpitInteriorLayer: Container;
  public cowBodyLayer: Container;
  public dashboardLayer: Container;
  public joystickAndPawsLayer: Container;
  public domeLayer: Container;
  public saucerHullLayer: Container;
  public hatchLayer: Container;

  public beamG: Graphics;
  public saucerBackG: Graphics;
  public cockpitInteriorG: Graphics;
  public saucerFrontG: Graphics;
  public domeG: Graphics;
  public domeReflectionG: Graphics;
  public domeMaskG: Graphics | null = null;
  public antennaG: Graphics;
  public pilotContainer: Container;
  public pilot: CowPilotActor;
  public lightsG: Graphics;
  public hatchContainer: Container;
  public hatchG: Graphics;
  public hatchFlashG: Graphics;
  public burstRingsContainer: Container;
  public victimsContainer: Container;
  public shadowG: Graphics;

  public get saucerG(): Graphics {
    return this.saucerFrontG;
  }

  public get ufoContainer(): Container {
    return this.container;
  }

  public x: number = 0;
  public y: number = 0;
  private prevX: number = 0;
  private time: number = 0;
  private lightPhase: number = 0;

  // Thuộc tính vật lý squash & stretch khi nuốt người
  private squashX: number = 1.0;
  private squashY: number = 1.0;
  private squashVelX: number = 0;
  private squashVelY: number = 0;

  // Độ mở của cửa hút đĩa bay (0 = đóng, 1 = mở hoàn toàn)
  public hatchOpen: number = 0;
  private hatchFlashAlpha: number = 0;
  private flashRimTimer: number = 0;

  // Scale tùy chỉnh nếu cần ép cố định (ví dụ trong test hoặc sandbox)
  public customScale?: number;

  // Base dimensions chuẩn khung nhìn 1080p
  public static readonly BASE_WIDTH = 460;
  public static readonly BASE_HEIGHT = 160;

  constructor() {
    this.root = new Container();
    this.root.label = 'UFOActorRoot';

    // 1. Bóng UFO trên mặt đất (to tương ứng kích thước UFO, trượt theo vị trí đĩa)
    this.shadowG = new Graphics();
    this.shadowG.label = 'UFOGroundShadow';
    this.shadowG
      .ellipse(0, 0, 260, 52)
      .fill({ color: STROKE_COLOR, alpha: 0.22 });
    this.root.addChild(this.shadowG);

    // 2. Container UFO chính chứa đúng 9 layers theo thứ tự từ sau ra trước của UFO_LAYERS (H2)
    this.container = new Container();
    this.container.label = 'UFOContainer';
    this.bodyContainer = this.container;
    this.root.addChild(this.container);

    // Layer 1: beam (Tia hút)
    this.beamLayer = new Container();
    this.beamLayer.label = 'beam';
    this.beamG = new Graphics();
    this.beamG.label = 'UFOBeamGraphic';
    this.beamLayer.addChild(this.beamG);

    // Layer 2: antenna (Ăng-ten)
    this.antennaLayer = new Container();
    this.antennaLayer.label = 'antenna';
    this.antennaG = new Graphics();
    this.antennaG.label = 'UFOAntenna';
    this.antennaLayer.addChild(this.antennaG);

    // Layer 3: cockpitInterior (Phông buồng lái)
    this.cockpitInteriorLayer = new Container();
    this.cockpitInteriorLayer.label = 'cockpitInterior';
    this.saucerBackG = new Graphics();
    this.saucerBackG.label = 'UFOSaucerBackHull';
    this.cockpitInteriorG = new Graphics();
    this.cockpitInteriorG.label = 'UFOCockpitInterior';
    this.cockpitInteriorLayer.addChild(this.saucerBackG);
    this.cockpitInteriorLayer.addChild(this.cockpitInteriorG);

    // Layer 4: cowBody (Thân bò - đầu, tai, sừng, mũ/kính, vai, hai chân trước)
    this.cowBodyLayer = new Container();
    this.cowBodyLayer.label = 'cowBody';
    this.pilot = buildCowPilot();
    this.pilot.setPosition?.(0, -44);
    this.cowBodyLayer.addChild(this.pilot.root);
    this.pilotContainer = this.cowBodyLayer;

    this.victimsContainer = new Container();
    this.victimsContainer.label = 'UFOVictimsInDome';
    this.cowBodyLayer.addChild(this.victimsContainer);

    // Layer 5: dashboard (Bảng điều khiển)
    this.dashboardLayer = new Container();
    this.dashboardLayer.label = 'dashboard';
    this.dashboardLayer.addChild(this.pilot.dashboardContainer);

    // Layer 6: joystickAndPaws (Cần gạt & Hai móng bò - nằm TRƯỚC bảng điều khiển)
    this.joystickAndPawsLayer = new Container();
    this.joystickAndPawsLayer.label = 'joystickAndPaws';
    this.joystickAndPawsLayer.addChild(this.pilot.joystickAndPawsContainer);

    // Layer 7: dome (Kính mái)
    this.domeLayer = new Container();
    this.domeLayer.label = 'dome';
    this.domeG = new Graphics();
    this.domeG.label = 'UFODomeFront';
    this.domeReflectionG = new Graphics();
    this.domeReflectionG.label = 'UFODomeReflection';
    this.domeLayer.addChild(this.domeG);
    this.domeLayer.addChild(this.domeReflectionG);

    // Layer 8: saucerHull (Thân đĩa vẽ trên cùng các lớp trên để che mép đáy kính)
    this.saucerHullLayer = new Container();
    this.saucerHullLayer.label = 'saucerHull';
    this.saucerFrontG = new Graphics();
    this.saucerFrontG.label = 'UFOSaucerFrontHull';
    this.lightsG = new Graphics();
    this.lightsG.label = 'UFONeonLights';
    this.saucerHullLayer.addChild(this.saucerFrontG);
    this.saucerHullLayer.addChild(this.lightsG);

    // Layer 9: hatch (Cửa bụng đĩa và ánh sáng cửa)
    this.hatchLayer = new Container();
    this.hatchLayer.label = 'hatch';
    this.hatchContainer = this.hatchLayer;
    this.hatchG = new Graphics();
    this.hatchG.label = 'UFOHatch';
    this.hatchFlashG = new Graphics();
    this.hatchFlashG.label = 'UFOHatchFlash';
    this.burstRingsContainer = new Container();
    this.burstRingsContainer.label = 'UFOBurstRings';
    this.hatchLayer.addChild(this.hatchG);
    this.hatchLayer.addChild(this.hatchFlashG);
    this.hatchLayer.addChild(this.burstRingsContainer);

    // Thêm các lớp vào container chính theo đúng thứ tự mảng UFO_LAYERS
    this.container.addChild(
      this.beamLayer,
      this.antennaLayer,
      this.cockpitInteriorLayer,
      this.cowBodyLayer,
      this.dashboardLayer,
      this.joystickAndPawsLayer,
      this.domeLayer,
      this.saucerHullLayer,
      this.hatchLayer
    );

    this.drawDome();
    this.drawAntenna();
    this.drawSaucer();
    this.drawHatch();
    this.drawBeam(false);
    this.updateLights();
  }

  /**
   * Truy xuất lớp layer theo tên từ UFO_LAYERS
   */
  public getLayer(name: UFOLayerName): Container {
    const idx = UFO_LAYERS.indexOf(name);
    if (idx === -1) throw new Error(`Unknown UFO layer: ${name}`);
    return this.container.children[idx] as Container;
  }

  /**
   * Buồng lái vòm kính trong suốt (Glass Cockpit Dome) theo StyleKit
   * Vòm kính nằm phía trước Bò Phi Công, độ trong suốt tinh khiết để nhìn thấy rõ Bò bên trong.
   */
  /**
   * Buồng lái vòm kính trong suốt (Glass Cockpit Dome) theo StyleKit và Mốc H3:
   * Bán cung có ĐÁY THẲNG nằm ngang tại y = 0.
   * Viền stroke CHỈ chạy dọc cung cong trên, KHÔNG vẽ nét ở đáy.
   * Mask bán cung cho toàn bộ buồng lái (layers 3..6).
   */
  private drawDome(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    const strokeThin = StyleKit.getInnerStrokeOptions(160);
    this.domeG.clear();
    this.domeReflectionG.clear();

    // 1. Fill màu kính: bán cung có đáy thẳng từ (-108, 0) qua đỉnh (0, -112) đến (108, 0)
    this.domeG
      .moveTo(-108, 0)
      .bezierCurveTo(-108, -62, -60, -112, 0, -112)
      .bezierCurveTo(60, -112, 108, -62, 108, 0)
      .lineTo(-108, 0)
      .closePath()
      .fill({ color: 0xebf8ff, alpha: 0.38 });

    // 2. Viền ngoài StyleKit: CHỈ chạy dọc cung cong trên, KHÔNG vẽ nét dọc đáy
    this.domeG
      .moveTo(-108, 0)
      .bezierCurveTo(-108, -62, -60, -112, 0, -112)
      .bezierCurveTo(60, -112, 108, -62, 108, 0)
      .stroke(strokeThick);

    // 3. Vệt phản quang kính được giới hạn hoàn toàn bên trong vòm kính
    this.domeReflectionG
      .moveTo(-85, -20)
      .bezierCurveTo(-85, -60, -45, -95, 0, -102)
      .stroke({ width: strokeThin.width, color: 0xffffff, alpha: 0.45, join: 'round', cap: 'round' });

    // 4. Mask chung hình mái kính bán cung để bò, bàn điều khiển, cần gạt không thò ra ngoài
    if (!this.domeMaskG) {
      this.domeMaskG = new Graphics();
      this.domeMaskG.label = 'UFODomeMask';
    }
    this.domeMaskG.clear();
    this.domeMaskG
      .moveTo(-108, 0)
      .bezierCurveTo(-108, -62, -60, -112, 0, -112)
      .bezierCurveTo(60, -112, 108, -62, 108, 0)
      .lineTo(-108, 0)
      .closePath()
      .fill(0xffffff);

    // Áp dụng mask cho buồng lái (layers 3, 4, 5, 6 và reflection)
    this.cockpitInteriorLayer.mask = this.domeMaskG;
    this.cowBodyLayer.mask = this.domeMaskG;
    this.dashboardLayer.mask = this.domeMaskG;
    this.joystickAndPawsLayer.mask = this.domeMaskG;
    this.domeReflectionG.mask = this.domeMaskG;
  }

  /**
   * Tia hút Tractor Beam hình nón thẳng đứng đối xứng tâm
   */
  public drawBeam(active: boolean = true, openRatio: number = 1.0): void {
    this.beamG.clear();
    if (!active || openRatio <= 0.05) {
      this.beamLayer.visible = false;
      return;
    }
    this.beamLayer.visible = true;
    const hatchY = 46;
    const groundY = 650;
    const topW = 48 * openRatio;
    const bottomW = 220 * openRatio;

    // Quầng sáng tiếp đất
    this.beamG.ellipse(0, groundY, bottomW, 28).fill({ color: WORLD_COLORS.butter, alpha: 0.35 });
    this.beamG.ellipse(0, groundY, bottomW * 0.75, 20).fill({ color: WORLD_COLORS.mint, alpha: 0.45 });
    this.beamG.ellipse(0, groundY, bottomW * 0.4, 12).fill({ color: 0xffffff, alpha: 0.65 });

    // Nón plasma thẳng đứng đối xứng tâm
    this.beamG.poly([-topW, hatchY, topW, hatchY, bottomW, groundY, -bottomW, groundY]).fill({ color: WORLD_COLORS.butter, alpha: 0.22 });
    this.beamG.poly([-topW * 0.8, hatchY, topW * 0.8, hatchY, bottomW * 0.75, groundY, -bottomW * 0.75, groundY]).fill({ color: WORLD_COLORS.mint, alpha: 0.32 });
    this.beamG.poly([-topW * 0.4, hatchY, topW * 0.4, hatchY, bottomW * 0.4, groundY, -bottomW * 0.4, groundY]).fill({ color: 0xffffff, alpha: 0.5 });
  }

  /**
   * Ăng-ten lò xo phát tín hiệu đỉnh đĩa bay
   */
  private drawAntenna(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    const strokeThin = StyleKit.getInnerStrokeOptions(160);
    this.antennaG.clear();

    // Lò xo xoắn ốc zic-zac hoạt hình vui nhộn
    this.antennaG
      .moveTo(0, -112)
      .lineTo(-5, -122)
      .lineTo(5, -132)
      .lineTo(0, -142)
      .stroke(strokeThick);

    // Quả cầu tín hiệu phát sáng trên đỉnh có vành đai như sao Thổ
    this.antennaG
      .circle(0, -148, 10)
      .fill(WORLD_COLORS.accentLotus)
      .stroke(strokeThick);
    this.antennaG
      .ellipse(0, -148, 18, 5)
      .stroke({ width: strokeThin.width, color: WORLD_COLORS.butter, join: 'round', cap: 'round' });
    this.antennaG.circle(-3, -151, 3).fill(0xffffff);
  }

  /**
   * Vỏ đĩa bay chính (Saucer Hull) chia tách 2 lớp trước / sau:
   * - saucerBackG: Vỏ đĩa sau/đáy (trong layer 3 cockpitInterior)
   * - cockpitInteriorG: Sàn buồng lái 3D
   * - saucerFrontG: Vỏ đĩa trước ôm lấy mép buồng lái, che mép đáy mái kính (trong layer 8 saucerHull)
   */
  private drawSaucer(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);

    // 1. VỎ ĐĨA SAU / ĐÁY (saucerBackG)
    this.saucerBackG.clear();
    // Tầng đĩa dưới (Lower hull) màu tím lavender pastel ấm áp
    this.saucerBackG
      .ellipse(0, 20, 182, 54)
      .fill(WORLD_COLORS.lavender)
      .stroke(strokeThick);

    // Tầng đĩa trên nửa sau (Upper back hull) làm nền phía sau buồng lái
    this.saucerBackG
      .ellipse(0, 0, 230, 64)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // 2. SÀN BUỒNG LÁI (cockpitInteriorG)
    this.cockpitInteriorG.clear();
    this.cockpitInteriorG
      .moveTo(-104, 0)
      .bezierCurveTo(-104, -58, -58, -106, 0, -106)
      .bezierCurveTo(58, -106, 104, -58, 104, 0)
      .lineTo(-104, 0)
      .closePath()
      .fill(0x2a1b33);

    // 3. VỎ ĐĨA TRƯỚC / VÀNH ĐAI (saucerFrontG)
    this.saucerFrontG.clear();

    // Vành thân đĩa trước: ôm mép dưới buồng lái từ y = 0 xuống đáy y = 64, che mép đáy kính
    this.saucerFrontG
      .moveTo(-230, 0)
      .quadraticCurveTo(0, -12, 230, 0)
      .bezierCurveTo(230, 35.3, 127, 64, 0, 64)
      .bezierCurveTo(-127, 64, -230, 35.3, -230, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);
  }

  /**
   * Điều khiển hiển thị từng bộ phận phục vụ trang debug "Lắp ráp UFO" và testing
   */
  public setPartVisibility(
    part: 'hull' | 'dome' | 'hatch' | 'lights' | 'pilot' | 'shadow' | 'beam' | 'all',
    visible: boolean
  ): void {
    switch (part) {
      case 'hull':
        this.saucerHullLayer.visible = visible;
        this.saucerBackG.visible = visible;
        this.saucerFrontG.visible = visible;
        this.cockpitInteriorG.visible = visible;
        break;
      case 'dome':
        this.domeLayer.visible = visible;
        this.domeG.visible = visible;
        this.domeReflectionG.visible = visible;
        this.antennaLayer.visible = visible;
        this.antennaG.visible = visible;
        break;
      case 'hatch':
        this.hatchLayer.visible = visible;
        this.hatchContainer.visible = visible;
        break;
      case 'lights':
        this.lightsG.visible = visible;
        break;
      case 'pilot':
        this.pilotContainer.visible = visible;
        this.pilot.root.visible = visible;
        this.dashboardLayer.visible = visible;
        this.joystickAndPawsLayer.visible = visible;
        break;
      case 'shadow':
        this.shadowG.visible = visible;
        break;
      case 'beam':
        this.beamLayer.visible = visible;
        break;
      case 'all':
        this.root.visible = visible;
        break;
    }
  }

  /**
   * Cửa hút / Khe hở dưới đáy đĩa bay (Suction Hatch Iris & Sliding Shutters)
   * Tham số hatchOpen: 0 -> 1 (cánh cửa trượt ra hai bên, ánh sáng bên trong tăng dần theo độ mở)
   */
  public isHatchOpenEnough(threshold: number = 0.6): boolean {
    return this.hatchOpen >= threshold;
  }

  public drawHatch(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    const strokeThin = StyleKit.getInnerStrokeOptions(160);
    this.hatchG.clear();
    this.hatchFlashG.clear();

    const hatchY = 46;
    const outerRx = 86;
    const outerRy = 26;

    // 1. Vành khung kim loại của cửa hút dưới bụng đĩa
    this.hatchG
      .ellipse(0, hatchY, outerRx, outerRy)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // 2. Vành rãnh trượt trong (dark channel)
    this.hatchG
      .ellipse(0, hatchY, outerRx - 12, outerRy - 5)
      .fill(0x241830);

    const open = Math.min(1, Math.max(0, this.hatchOpen));
    const maxDoorRx = outerRx - 14; // ~72px
    const maxDoorRy = outerRy - 6;  // ~20px
    const openRx = maxDoorRx * open;
    const openRy = maxDoorRy * open;

    // 3. Khi mở (open > 0.02): Khoang hút phát sáng bên trong tăng dần theo độ mở
    if (open > 0.02) {
      // Họng hút sâu thẳm
      this.hatchG
        .ellipse(0, hatchY, openRx, openRy)
        .fill(0x1a1226);

      // Độ sáng và độ rực rỡ tăng dần theo độ mở hatchOpen
      const glowAlpha = Math.min(1.0, 0.25 + 0.75 * open);

      // Vành năng lượng aqua/mint
      this.hatchG
        .ellipse(0, hatchY, openRx * 0.95, openRy * 0.95)
        .fill({ color: WORLD_COLORS.mint, alpha: 0.35 * glowAlpha })
        .stroke(strokeThick);

      // Tâm vàng bơ rực rỡ
      this.hatchG
        .ellipse(0, hatchY, openRx * 0.68, openRy * 0.68)
        .fill({ color: WORLD_COLORS.butter, alpha: 0.45 * glowAlpha });

      // Lõi xoáy trắng sáng
      this.hatchG
        .ellipse(0, hatchY, openRx * 0.36, openRy * 0.36)
        .fill({ color: 0xffffff, alpha: 0.65 * glowAlpha });

      // Nón tia sáng năng lượng nhỏ tỏa xuống từ miệng cửa mở
      if (open >= 0.15) {
        const coneWTop = openRx * 0.75;
        const coneWBot = openRx * (1.1 + open * 0.5);
        const coneH = 20 + open * 26;
        this.hatchG
          .poly([
            -coneWTop, hatchY + 4,
            coneWTop, hatchY + 4,
            coneWBot, hatchY + coneH,
            -coneWBot, hatchY + coneH,
          ])
          .fill({ color: WORLD_COLORS.butter, alpha: Math.min(0.55, open * 0.5) });
      }
    }

    // 4. Cánh cửa kim loại trượt ra hai bên (Sliding Shutters)
    if (open < 0.98) {
      const leftDoorWidth = Math.max(0, maxDoorRx - openRx);
      const rightDoorWidth = Math.max(0, maxDoorRx - openRx);

      // Cánh cửa bên trái
      if (leftDoorWidth > 1) {
        this.hatchG
          .roundRect(-maxDoorRx, hatchY - maxDoorRy + 1, leftDoorWidth, (maxDoorRy - 1) * 2, 4)
          .fill(WORLD_COLORS.surfaceElevated)
          .stroke(strokeThick);
      }

      // Cánh cửa bên phải
      if (rightDoorWidth > 1) {
        this.hatchG
          .roundRect(openRx, hatchY - maxDoorRy + 1, rightDoorWidth, (maxDoorRy - 1) * 2, 4)
          .fill(WORLD_COLORS.surfaceElevated)
          .stroke(strokeThick);
      }

      // Khi cửa đóng hoàn toàn (open <= 0.05): Khe ghép giữa, rãnh trang trí và chốt khóa trung tâm
      if (open <= 0.05) {
        // Rãnh chia dọc giữa hai cánh cửa
        this.hatchG
          .moveTo(0, hatchY - maxDoorRy + 2)
          .lineTo(0, hatchY + maxDoorRy - 2)
          .stroke(strokeThick);

        // Rãnh phân đoạn ngang
        this.hatchG
          .moveTo(-maxDoorRx + 4, hatchY)
          .lineTo(maxDoorRx - 4, hatchY)
          .stroke(strokeThin);

        // Khối chốt khóa trung tâm (iris latch lock)
        this.hatchG
          .circle(0, hatchY, 8.5)
          .fill(WORLD_COLORS.accentPink)
          .stroke(strokeThick);

        // Đèn LED trạng thái màu xanh sẵn sàng
        this.hatchG.circle(0, hatchY, 3).fill(0x06d6a0);
      }
    }

    // 5. Đèn chớp chói lóa khi nuốt nạn nhân
    if (this.hatchFlashAlpha > 0.01) {
      this.hatchFlashG
        .ellipse(0, hatchY, outerRx * 1.35, outerRy * 1.6)
        .fill({ color: 0xffffff, alpha: this.hatchFlashAlpha });
      this.hatchFlashG
        .circle(0, hatchY, 35)
        .fill({ color: WORLD_COLORS.butter, alpha: this.hatchFlashAlpha * 0.85 });
    }
  }

  /**
   * Đèn viền nhấp nháy 14 bóng neon quanh thân đĩa bay
   */
  public updateLights(): void {
    this.lightsG.clear();
    const bulbColors = [
      WORLD_COLORS.butter,
      WORLD_COLORS.mint,
      WORLD_COLORS.accentPink,
      WORLD_COLORS.lavender,
      WORLD_COLORS.accentLotus,
      WORLD_COLORS.coralHover,
    ];
    const bulbCount = 14;
    const rx = 205;
    const ry = 36;

    // Khi có flashTimer (vừa nuốt người), đèn chớp strobe tốc độ cao
    const isStrobing = this.flashRimTimer > 0;

    for (let i = 0; i < bulbCount; i++) {
      const angle = (i / bulbCount) * Math.PI * 2;
      const bx = Math.cos(angle) * rx;
      const by = Math.sin(angle) * ry;

      // Chỉ vẽ các bóng đèn ở nửa trước và hai bên mép
      if (by >= -10) {
        let color: number;
        if (isStrobing) {
          color = (Math.floor(this.time * 20) + i) % 2 === 0 ? 0xffffff : WORLD_COLORS.butter;
        } else {
          const colorIdx = ((Math.floor(i + this.lightPhase) % bulbColors.length) + bulbColors.length) % bulbColors.length;
          color = bulbColors[colorIdx] ?? WORLD_COLORS.butter;
        }

        // Quầng phát quang neon mềm quanh bóng đèn
        this.lightsG
          .circle(bx, by + 6, 9)
          .fill({ color, alpha: isStrobing ? 0.75 : 0.38 });

        // Thân bóng đèn
        this.lightsG
          .circle(bx, by + 6, 6)
          .fill(color)
          .stroke({ width: 2, color: STROKE_COLOR, join: 'round', cap: 'round' });

        // Chấm sáng bóng kính
        this.lightsG.circle(bx - 1.8, by + 4.2, 1.8).fill(0xffffff);
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng NUỐT NẠN NHÂN VÀO ĐĨA:
   * Đĩa bay nhún nảy mạnh (Squash & Stretch hoạt hình), chớp sáng đáy và nhấp nháy đèn viền!
   * Bò phi công nháy mắt và chỉ tay reo vui!
   */
  public triggerSwallow(): void {
    // Ép dẹp đĩa theo chiều dọc và nở theo chiều ngang (Squash)
    this.squashY = 0.82;
    this.squashX = 1.18;
    this.squashVelY = 0.28;
    this.squashVelX = -0.22;

    // Chớp sáng cửa hút
    this.hatchFlashAlpha = 1.0;
    this.flashRimTimer = 18; // Chớp đèn viền trong 18 frames

    // Tạo vòng sóng xung kích tỏa ra từ đáy đĩa
    const ring = new Graphics() as unknown as ShockwaveRing;
    ring
      .ellipse(0, 46, 70, 24)
      .stroke({ width: 2, color: WORLD_COLORS.mint, alpha: 0.6, join: 'round', cap: 'round' });
    ring.life = 1.0;
    this.burstRingsContainer.addChild(ring);

    // Bò phi công nảy lên chỉ móng về phía họng hút
    this.pilot.setMood('point');
    this.pilotContainer.y = -6;
  }

  /**
   * Trả về tọa độ thế giới (world coordinates) của tâm cửa hút ở đáy đĩa bay
   * ở frame hiện tại (Hợp đồng CONTRACTS.md Section 4 & docs/phases/3f-ufo.md)
   */
  public hatchPoint(): { x: number; y: number } {
    const localX = 0;
    const localY = 46;
    const rot = this.bodyContainer.rotation || 0;
    const sx = this.bodyContainer.scale.x || 1;
    const sy = this.bodyContainer.scale.y || 1;

    const bx = this.bodyContainer.x !== 0 ? this.bodyContainer.x : this.x;
    const by = this.bodyContainer.y !== 0 ? this.bodyContainer.y : this.y;

    const worldOffsetX = (localX * sx) * Math.cos(rot) - (localY * sy) * Math.sin(rot);
    const worldOffsetY = (localX * sx) * Math.sin(rot) + (localY * sy) * Math.cos(rot);

    const rootX = this.root.x || 0;
    const rootY = this.root.y || 0;

    return {
      x: rootX + bx + worldOffsetX,
      y: rootY + by + worldOffsetY,
    };
  }

  /**
   * Điều chỉnh độ mở của cửa hút
   */
  public setHatchOpen(amount: number): void {
    const prev = this.hatchOpen;
    this.hatchOpen = Math.min(1, Math.max(0, amount));
    if (this.hatchOpen > 0.05 && prev <= 0.05) {
      // Khi cửa vừa mở: đèn chớp sáng quanh mép cửa theo spec
      this.hatchFlashAlpha = 0.85;
      this.flashRimTimer = 12;
    }
    this.drawHatch();
  }

  /**
   * Cập nhật chuyển động bay lơ lửng bồng bềnh, bóng đổ, và vật lý squash & stretch
   */
  public update(delta: number, groundY: number, screenWidth?: number): void {
    this.time += 0.05 * delta;
    this.lightPhase += (this.flashRimTimer > 0 ? 0.45 : 0.12) * delta;

    if (this.flashRimTimer > 0) {
      this.flashRimTimer -= delta;
    }

    if (this.hatchFlashAlpha > 0) {
      this.hatchFlashAlpha = Math.max(0, this.hatchFlashAlpha - 0.08 * delta);
      this.drawHatch();
    }

    // Phục hồi đàn hồi Squash & Stretch (Spring damper physics)
    const springK = 0.25;
    const damping = 0.72;

    const forceX = (1.0 - this.squashX) * springK;
    this.squashVelX = (this.squashVelX + forceX) * Math.pow(damping, delta);
    this.squashX += this.squashVelX * delta;

    const forceY = (1.0 - this.squashY) * springK;
    this.squashVelY = (this.squashVelY + forceY) * Math.pow(damping, delta);
    this.squashY += this.squashVelY * delta;

    // Phục hồi độ nảy của container phi công
    if (this.pilotContainer.y < 0) {
      this.pilotContainer.y += 0.4 * delta;
      if (this.pilotContainer.y > 0) this.pilotContainer.y = 0;
    }

    // Cập nhật vòng sóng xung kích
    for (let i = this.burstRingsContainer.children.length - 1; i >= 0; i--) {
      const ring = this.burstRingsContainer.children[i] as unknown as ShockwaveRing;
      ring.life -= 0.06 * delta;
      if (ring.life <= 0) {
        this.burstRingsContainer.removeChild(ring);
        ring.destroy();
      } else {
        const scale = 1 + (1 - ring.life) * 1.5;
        ring.scale.set(scale, scale);
        ring.alpha = ring.life;
      }
    }

    this.updateLights();

    // Nhún nảy bồng bềnh nhẹ
    const hoverY = Math.sin(this.time * 2.4) * 7;
    const tilt = Math.sin(this.time * 1.6) * 0.035;

    // Tính toán hướng bẻ lái joystick của Bò Phi Công dựa trên vận tốc ngang hoặc độ nghiêng
    const velX = this.x - this.prevX;
    this.prevX = this.x;
    const targetSteer = Math.max(-1, Math.min(1, velX * 0.15 + tilt * 8));
    this.pilot.setSteering(targetSteer);

    // Cập nhật hoạt ảnh của Bò Phi Công (chớp mắt, lắc tai, bẻ lái cần gạt)
    this.pilot.update(delta);

    this.bodyContainer.x = this.x;
    this.bodyContainer.y = this.y + hoverY;
    this.bodyContainer.rotation = tilt;

    // H6: Thu nhỏ UFO: bề rộng UFO khoảng 30 đến 34 phần trăm bề rộng vùng nhìn thấy (stage.visibleRect)
    let responsiveScale = 1.0;
    if (this.customScale !== undefined) {
      responsiveScale = this.customScale;
    } else if (screenWidth && screenWidth > 0) {
      const targetW = screenWidth * 0.32; // 32% visible width (nằm chuẩn trong khoảng [0.30, 0.34])
      responsiveScale = targetW / UFOActor.BASE_WIDTH;
    }

    this.bodyContainer.scale.set(
      responsiveScale * this.squashX,
      responsiveScale * this.squashY
    );

    // Bóng đổ trên mặt đất (to nhỏ theo độ cao UFO và kích thước đĩa, trượt mượt trên vỉa hè)
    const altitude = groundY - (this.y + hoverY);
    const shadowScale = Math.max(0.4, 1 - altitude / 900) * responsiveScale;
    this.shadowG.x = this.x;
    this.shadowG.y = groundY + 28;
    this.shadowG.scale.set(shadowScale, shadowScale * 0.85);
    this.shadowG.alpha = 0.26 * Math.max(0.3, shadowScale);
  }

  /**
   * Thêm một nạn nhân vừa bị hút vào bên trong buồng lái vòm kính
   */
  public addSwallowedVictim(p: Person): void {
    // Chuyển vị trí bò phi công sang góc bên trái một chút để chia sẻ không gian với nạn nhân
    this.pilotContainer.x = -35;
    this.pilotContainer.scale.set(0.85, 0.85);

    const count = this.victimsContainer.children.length;
    if (count >= 5) return; // Tối đa 5 người nhìn qua kính

    const head = new Container();
    head.x = -10 + count * 22;
    head.y = -42;

    if (p.avatar) {
      const texture = Texture.from(p.avatar);
      const sprite = new Sprite(texture);
      sprite.anchor.set(0.5, 0.5);
      sprite.width = 24;
      sprite.height = 24;
      head.addChild(sprite);
    } else {
      const g = new Graphics();
      const strokeThin = StyleKit.getInnerStrokeOptions(60);
      // Đầu chibi tròn
      g.circle(0, 0, 11).fill(WORLD_COLORS.skinWarm).stroke(strokeThin);
      // Mắt xoay tít kinh ngạc (@_@)
      g.arc(-4, -2, 3, 0, Math.PI * 1.6, false).stroke(strokeThin);
      g.arc(4, -2, 3, 0, Math.PI * 1.6, false).stroke(strokeThin);
      // Miệng chữ O ngạc nhiên
      g.circle(0, 4, 2.5).fill(STROKE_COLOR);
      head.addChild(g);
    }

    // Hiệu ứng nảy vào buồng
    head.scale.set(0, 0);
    this.victimsContainer.addChild(head);

    // Pop scale in
    let t = 0;
    const popAnim = () => {
      t += 0.15;
      if (t >= 1) {
        head.scale.set(1, 1);
      } else {
        const s = Math.sin(t * Math.PI * 0.6) * 1.2;
        head.scale.set(s, s);
        if (typeof requestAnimationFrame !== 'undefined') {
          requestAnimationFrame(popAnim);
        }
      }
    };

    if (typeof requestAnimationFrame !== 'undefined') {
      popAnim();
    } else {
      head.scale.set(1, 1);
    }
  }

  /**
   * Hiển thị chân dung những người bị hút vào buồng lái UFO (dùng cho reveal hoặc tức thời)
   */
  public showCapturedVictims(chosen: Person[]): void {
    this.victimsContainer.removeChildren();
    if (chosen.length === 0) {
      this.pilotContainer.x = 0;
      this.pilotContainer.scale.set(1, 1);
      return;
    }

    chosen.slice(0, 5).forEach((p) => {
      this.addSwallowedVictim(p);
    });
  }

  public setShadowVisible(visible: boolean): void {
    this.shadowG.visible = visible;
  }

  public setVisible(visible: boolean): void {
    this.root.visible = visible;
  }

  /**
   * Bề rộng thực tế của UFO sau khi scale (đường kính thân đĩa)
   */
  public getEffectiveWidth(): number {
    const scale = this.bodyContainer.scale.x || 1.0;
    return UFOActor.BASE_WIDTH * scale;
  }

  /**
   * Tọa độ Y đỉnh ăng-ten của UFO trong tọa độ thế giới
   */
  public getAntennaTipWorldY(): number {
    const scaleY = this.bodyContainer.scale.y || 1.0;
    return this.bodyContainer.y - 160 * scaleY;
  }

  /**
   * Hộp bao toàn bộ UFO trong tọa độ thế giới (bao gồm ăng-ten, buồng lái, thân đĩa, cửa bụng)
   */
  public getUfoBounds(): { minX: number; maxX: number; minY: number; maxY: number; width: number; height: number } {
    const scaleX = this.bodyContainer.scale.x || 1.0;
    const scaleY = this.bodyContainer.scale.y || 1.0;
    const halfW = (UFOActor.BASE_WIDTH * 0.5) * scaleX;
    const minX = this.bodyContainer.x - halfW;
    const maxX = this.bodyContainer.x + halfW;
    const minY = this.bodyContainer.y - 160 * scaleY;
    const maxY = this.bodyContainer.y + 74 * scaleY;
    return {
      minX,
      maxX,
      minY,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    };
  }

  public destroy(): void {
    this.root.destroy({ children: true });
  }
}

export interface BuildUfoOptions {
  width?: number;
  height?: number;
  scale?: number;
  initialMood?: CowPilotMood;
  initialSteering?: number;
  initialHatchOpen?: number;
  showShadow?: boolean;
}

/**
 * Hàm dựng UFO chuẩn hoá dùng chung duy nhất cho cả App và Sandbox theo Mốc H1
 */
export function buildUfo(options: BuildUfoOptions = {}): UFOActor {
  const actor = new UFOActor();
  if (options.scale !== undefined) {
    actor.customScale = options.scale;
    actor.root.scale.set(options.scale);
  }
  if (options.initialMood) {
    actor.pilot.setMood(options.initialMood);
  }
  if (options.initialSteering !== undefined) {
    actor.pilot.setSteering(options.initialSteering);
  }
  if (options.initialHatchOpen !== undefined) {
    actor.hatchOpen = options.initialHatchOpen;
    actor.drawHatch();
  }
  if (options.showShadow !== undefined) {
    actor.setShadowVisible(options.showShadow);
  }
  return actor;
}

