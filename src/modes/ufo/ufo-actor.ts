import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { Person } from '../../core/types';
import { StyleKit, STROKE_COLOR, strokeFor } from '../../world/style/stylekit';
import { buildCowPilot, type CowPilotActor, type CowPilotMood } from '../../world/character/pilot';
export type { CowPilotMood };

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
export class UFOActor {
  public root: Container;
  public bodyContainer: Container;
  public saucerBackG: Graphics;
  public cockpitInteriorG: Graphics;
  public saucerFrontG: Graphics;
  public domeG: Graphics;
  public domeReflectionG: Graphics;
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

    // 2. Thân đĩa bay chính
    this.bodyContainer = new Container();
    this.bodyContainer.label = 'UFOBodyContainer';
    this.root.addChild(this.bodyContainer);

    // Khởi tạo các thành phần hình học và buồng lái
    this.saucerBackG = new Graphics();
    this.saucerBackG.label = 'UFOSaucerBackHull';

    this.cockpitInteriorG = new Graphics();
    this.cockpitInteriorG.label = 'UFOCockpitInterior';

    this.pilotContainer = new Container();
    this.pilotContainer.label = 'UFOPilotContainer';
    this.pilot = buildCowPilot();
    this.pilot.root.position.set(0, -32);
    this.pilotContainer.addChild(this.pilot.root);

    this.victimsContainer = new Container();
    this.victimsContainer.label = 'UFOVictimsInDome';

    this.saucerFrontG = new Graphics();
    this.saucerFrontG.label = 'UFOSaucerFrontHull';

    this.domeG = new Graphics();
    this.domeG.label = 'UFODomeFront';

    this.domeReflectionG = new Graphics();
    this.domeReflectionG.label = 'UFODomeReflection';

    this.antennaG = new Graphics();
    this.antennaG.label = 'UFOAntenna';

    this.hatchContainer = new Container();
    this.hatchContainer.label = 'UFOHatchContainer';
    this.hatchG = new Graphics();
    this.hatchFlashG = new Graphics();
    this.hatchContainer.addChild(this.hatchG);
    this.hatchContainer.addChild(this.hatchFlashG);

    this.burstRingsContainer = new Container();
    this.burstRingsContainer.label = 'UFOBurstRings';
    this.lightsG = new Graphics();
    this.lightsG.label = 'UFONeonLights';

    // Thứ tự lớp hiển thị CHUẨN XÁC theo đặc tả Phase 3g (mục 1.6):
    // Bò phi công nằm SAU KÍNH, TRƯỚC THÂN SAU. Thân trước ôm chân kính buồng lái.
    // 1. Vỏ đĩa sau/đáy (saucerBackG)
    // 2. Nền sàn buồng lái (cockpitInteriorG)
    // 3. Bò phi công (pilotContainer)
    // 4. Nạn nhân trong buồng (victimsContainer)
    // 5. Mái kính trong suốt trước mặt phi công (domeG)
    // 6. Vệt phản quang kính (domeReflectionG)
    // 7. Vỏ đĩa trước / vành đai (saucerFrontG)
    // 8. Ăng-ten đỉnh đĩa (antennaG)
    // 9. Cửa hút đáy đĩa (hatchContainer)
    // 10. Vòng sóng xung kích (burstRingsContainer)
    // 11. Vành đèn neon (lightsG)
    this.bodyContainer.addChild(this.saucerBackG);
    this.bodyContainer.addChild(this.cockpitInteriorG);
    this.bodyContainer.addChild(this.pilotContainer);
    this.bodyContainer.addChild(this.victimsContainer);
    this.bodyContainer.addChild(this.domeG);
    this.bodyContainer.addChild(this.domeReflectionG);
    this.bodyContainer.addChild(this.saucerFrontG);
    this.bodyContainer.addChild(this.antennaG);
    this.bodyContainer.addChild(this.hatchContainer);
    this.bodyContainer.addChild(this.burstRingsContainer);
    this.bodyContainer.addChild(this.lightsG);

    this.drawDome();
    this.drawAntenna();
    this.drawSaucer();
    this.drawHatch();
    this.updateLights();
  }

  /**
   * Buồng lái vòm kính trong suốt (Glass Cockpit Dome) theo StyleKit
   * Vòm kính nằm phía trước Bò Phi Công, độ trong suốt tinh khiết để nhìn thấy rõ Bò bên trong.
   */
  private drawDome(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    this.domeG.clear();
    this.domeReflectionG.clear();

    // Vòm kính trong suốt màu xanh ngọc bích pastel nhạt
    this.domeG
      .ellipse(0, -42, 108, 70)
      .fill({ color: 0xebf8ff, alpha: 0.38 })
      .stroke(strokeThick);

    // Vệt bóng phản quang đôi trên kính tạo cảm giác cong 3D bóng bẩy
    this.domeReflectionG
      .arc(-36, -60, 48, Math.PI * 0.72, Math.PI * 1.28, false)
      .stroke({ width: strokeFor(160, false), color: 0xffffff, alpha: 0.85, join: 'round', cap: 'round' });
    this.domeReflectionG
      .arc(-26, -50, 24, Math.PI * 0.72, Math.PI * 1.28, false)
      .stroke({ width: strokeFor(160, true), color: 0xffffff, alpha: 0.6, join: 'round', cap: 'round' });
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
   * - saucerBackG: Vỏ đĩa sau/đáy
   * - cockpitInteriorG: Sàn buồng lái 3D
   * - saucerFrontG: Vỏ đĩa trước ôm lấy mép buồng lái, vành đai equatorial rim, gân đinh tán bo tròn StyleKit
   */
  private drawSaucer(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    const strokeThin = StyleKit.getInnerStrokeOptions(160);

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
      .ellipse(0, -22, 104, 38)
      .fill(0x35233e);

    // 3. VỎ ĐĨA TRƯỚC / VÀNH ĐAI (saucerFrontG)
    this.saucerFrontG.clear();

    // Vành thân đĩa trước: ôm mép dưới buồng lái từ y = -10 xuống đáy y = 64
    // Đường cong trên võng nhẹ (0, -10), nửa dưới elip cong mượt mà từ (230, 0) qua (0, 64) đến (-230, 0)
    this.saucerFrontG
      .moveTo(-230, 0)
      .quadraticCurveTo(0, -12, 230, 0)
      .bezierCurveTo(230, 35.3, 127, 64, 0, 64)
      .bezierCurveTo(-127, 64, -230, 35.3, -230, 0)
      .closePath()
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // Highlight phản quang kim loại ánh ngọc trai trên nắp đĩa phía trước
    this.saucerFrontG
      .arc(0, 10, 210, Math.PI * 0.1, Math.PI * 0.9, false)
      .stroke({ width: strokeFor(160, true), color: 0xffffff, alpha: 0.75, join: 'round', cap: 'round' });

    // Vành đai giữa (Equatorial bumper rim)
    this.saucerFrontG
      .ellipse(0, 4, 218, 38)
      .stroke({ width: strokeThin.width, color: STROKE_COLOR, alpha: 0.45, join: 'round', cap: 'round' });

    // Các đường gân ghép mảnh kim loại hoạt hình và đinh tán tròn ở nửa trước
    const ribs = [-150, -100, -50, 50, 100, 150];
    for (const rx of ribs) {
      const topY = Math.sin(Math.acos(Math.min(0.95, Math.abs(rx) / 230))) * 12;
      this.saucerFrontG
        .moveTo(rx, topY)
        .lineTo(rx * 0.75, topY + 28)
        .stroke(strokeThin);
      // Đinh tán kim loại bo tròn chuẩn StyleKit
      this.saucerFrontG.circle(rx * 0.75, topY + 26, 2.5).fill(STROKE_COLOR);
    }
  }

  /**
   * Điều khiển hiển thị từng bộ phận phục vụ trang debug "Lắp ráp UFO" và testing
   */
  public setPartVisibility(
    part: 'hull' | 'dome' | 'hatch' | 'lights' | 'pilot' | 'shadow' | 'all',
    visible: boolean
  ): void {
    switch (part) {
      case 'hull':
        this.saucerBackG.visible = visible;
        this.cockpitInteriorG.visible = visible;
        this.saucerFrontG.visible = visible;
        break;
      case 'dome':
        this.domeG.visible = visible;
        this.domeReflectionG.visible = visible;
        this.antennaG.visible = visible;
        break;
      case 'hatch':
        this.hatchContainer.visible = visible;
        break;
      case 'lights':
        this.lightsG.visible = visible;
        break;
      case 'pilot':
        this.pilotContainer.visible = visible;
        break;
      case 'shadow':
        this.shadowG.visible = visible;
        break;
      case 'all':
        this.root.visible = visible;
        break;
    }
  }

  /**
   * Cửa hút / Khe hở dưới đáy đĩa bay (Suction Hatch Iris)
   */
  public drawHatch(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(160);
    this.hatchG.clear();
    this.hatchFlashG.clear();

    const hatchY = 46;
    const outerRx = 86;
    const outerRy = 26;

    // Vành khung kim loại của cửa hút dưới bụng đĩa
    this.hatchG
      .ellipse(0, hatchY, outerRx, outerRy)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThick);

    // Vành đệm trong
    this.hatchG
      .ellipse(0, hatchY, outerRx - 14, outerRy - 6)
      .fill({ color: STROKE_COLOR, alpha: 0.15 });

    const open = Math.min(1, Math.max(0, this.hatchOpen));

    if (open <= 0.05) {
      // Khi đóng: Cánh cửa kim loại khép kín với các rãnh chia cánh chấu
      this.hatchG.moveTo(-outerRx + 18, hatchY).lineTo(outerRx - 18, hatchY).stroke(strokeThick);
      this.hatchG.moveTo(0, hatchY - outerRy + 8).lineTo(0, hatchY + outerRy - 8).stroke(strokeThick);
      this.hatchG.circle(0, hatchY, 9).fill(WORLD_COLORS.surfaceElevated).stroke(strokeThick);
    } else {
      // Khi mở: Cánh cửa trượt thu vào mép, để lộ họng hút phát sáng rực rỡ với xoáy năng lượng
      const innerW = (outerRx - 18) * open;
      const innerH = (outerRy - 8) * open;

      // Họng hút xoáy phát sáng đa tầng
      this.hatchG
        .ellipse(0, hatchY, innerW, innerH)
        .fill(WORLD_COLORS.mint)
        .stroke(strokeThick);

      this.hatchG
        .ellipse(0, hatchY, innerW * 0.7, innerH * 0.7)
        .fill(WORLD_COLORS.butter);

      this.hatchG
        .ellipse(0, hatchY, innerW * 0.4, innerH * 0.4)
        .fill(0xffffff);

      // Tia sáng nhỏ tỏa xuống từ miệng cửa mở
      this.hatchG
        .poly([
          -innerW * 0.6, hatchY + 4,
          innerW * 0.6, hatchY + 4,
          innerW * 0.9, hatchY + 28,
          -innerW * 0.9, hatchY + 28,
        ])
        .fill({ color: WORLD_COLORS.butter, alpha: 0.35 * open });
    }

    // Đèn chớp chói lóa khi nuốt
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
      .stroke({ width: 4, color: 0xffffff, alpha: 0.95, join: 'round', cap: 'round' });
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

    // Áp dụng tỷ lệ mở rộng responsive: chiều rộng khoảng 40-50% màn hình
    let responsiveScale = 1.0;
    if (screenWidth && screenWidth > 0) {
      const targetW = Math.min(920, Math.max(450, screenWidth * 0.44));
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

  public destroy(): void {
    this.root.destroy({ children: true });
  }
}
