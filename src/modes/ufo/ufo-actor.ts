import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { Person } from '../../core/types';

interface ShockwaveRing extends Graphics {
  life: number;
}

export class UFOActor {
  public root: Container;
  public bodyContainer: Container;
  private saucerG: Graphics;
  private domeG: Graphics;
  private alienContainer: Container;
  private alienG: Graphics;
  private lightsG: Graphics;
  private hatchContainer: Container;
  private hatchG: Graphics;
  private hatchFlashG: Graphics;
  private burstRingsContainer: Container;
  private victimsContainer: Container;
  private shadowG: Graphics;

  public x: number = 0;
  public y: number = 0;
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

  // Base dimensions (chiều rộng base ~460px, gấp 2x bản cũ 220px)
  public static readonly BASE_WIDTH = 460;
  public static readonly BASE_HEIGHT = 160;

  constructor() {
    this.root = new Container();

    // 1. Bóng UFO trên mặt đất (to tương ứng kích thước UFO mới)
    this.shadowG = new Graphics();
    this.shadowG
      .ellipse(0, 0, 260, 52)
      .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.22 });
    this.root.addChild(this.shadowG);

    // 2. Body UFO chính
    this.bodyContainer = new Container();
    this.root.addChild(this.bodyContainer);

    this.domeG = new Graphics();
    this.alienContainer = new Container();
    this.alienG = new Graphics();
    this.alienContainer.addChild(this.alienG);

    this.victimsContainer = new Container();
    this.saucerG = new Graphics();
    this.hatchContainer = new Container();
    this.hatchG = new Graphics();
    this.hatchFlashG = new Graphics();
    this.hatchContainer.addChild(this.hatchG);
    this.hatchContainer.addChild(this.hatchFlashG);

    this.burstRingsContainer = new Container();
    this.lightsG = new Graphics();

    // Thứ tự lớp trong thân đĩa:
    // Dome kính (sau) -> Sinh vật ngoài hành tinh -> Nạn nhân trong buồng -> Vỏ đĩa bay -> Cửa hút & Vành đèn
    this.bodyContainer.addChild(this.domeG);
    this.bodyContainer.addChild(this.alienContainer);
    this.bodyContainer.addChild(this.victimsContainer);
    this.bodyContainer.addChild(this.saucerG);
    this.bodyContainer.addChild(this.hatchContainer);
    this.bodyContainer.addChild(this.burstRingsContainer);
    this.bodyContainer.addChild(this.lightsG);

    this.drawDome();
    this.drawAlien();
    this.drawSaucer();
    this.drawHatch();
    this.updateLights();
  }

  /**
   * Buồng lái vòm kính mở rộng (Glass Cockpit Dome)
   */
  private drawDome(): void {
    const strokeThick = { width: 3.5, color: WORLD_COLORS.strokePlum };
    this.domeG.clear();

    // Vòm kính trong suốt màu xanh pastel
    this.domeG
      .ellipse(0, -42, 105, 68)
      .fill({ color: 0xebf8ff, alpha: 0.9 })
      .stroke(strokeThick);

    // Vệt bóng phản chiếu đôi trên kính
    this.domeG
      .arc(-36, -60, 48, Math.PI * 0.72, Math.PI * 1.28, false)
      .stroke({ width: 4.5, color: 0xffffff, alpha: 0.85 });
    this.domeG
      .arc(-26, -50, 24, Math.PI * 0.72, Math.PI * 1.28, false)
      .stroke({ width: 2.5, color: 0xffffff, alpha: 0.6 });

    // Ăng-ten lò xo phát tín hiệu hoạt hình vui nhộn
    this.domeG.moveTo(0, -110).lineTo(-4, -120).lineTo(4, -130).lineTo(0, -140).stroke(strokeThick);
    // Quả cầu tín hiệu phát sáng trên đỉnh có vành đai như sao Thổ
    this.domeG.circle(0, -146, 10).fill(WORLD_COLORS.accentLotus).stroke(strokeThick);
    this.domeG.ellipse(0, -146, 18, 5).stroke({ width: 2, color: WORLD_COLORS.butter });
    this.domeG.circle(-3, -149, 3).fill(0xffffff);
  }

  /**
   * Sinh vật ngoài hành tinh dễ thương (Cute Alien Pilot) bên trong buồng lái
   */
  private drawAlien(): void {
    this.alienG.clear();
    const stroke = { width: 2, color: WORLD_COLORS.strokePlum };

    // Thân và cổ nhỏ
    this.alienG.ellipse(0, -22, 16, 12).fill(WORLD_COLORS.mint).stroke(stroke);

    // Đầu alien chibi tròn màu mint
    this.alienG.circle(0, -44, 22).fill(WORLD_COLORS.mint).stroke(stroke);

    // 2 ăng-ten tai nhỏ xinh
    this.alienG.moveTo(-12, -62).lineTo(-18, -74).stroke(stroke);
    this.alienG.circle(-18, -75, 4.5).fill(WORLD_COLORS.butter).stroke(stroke);

    this.alienG.moveTo(12, -62).lineTo(18, -74).stroke(stroke);
    this.alienG.circle(18, -75, 4.5).fill(WORLD_COLORS.butter).stroke(stroke);

    // Hai mắt đen to tròn lấp lánh kiểu anime
    this.alienG.ellipse(-8, -44, 6.5, 8.5).fill(WORLD_COLORS.strokePlum);
    this.alienG.circle(-9.5, -46.5, 2.5).fill(0xffffff); // Catchlight
    this.alienG.circle(-6.5, -41.5, 1.2).fill(0xffffff);

    this.alienG.ellipse(8, -44, 6.5, 8.5).fill(WORLD_COLORS.strokePlum);
    this.alienG.circle(6.5, -46.5, 2.5).fill(0xffffff); // Catchlight
    this.alienG.circle(9.5, -41.5, 1.2).fill(0xffffff);

    // Má hồng ngượng ngùng
    this.alienG.ellipse(-14, -37, 4.5, 2.5).fill(WORLD_COLORS.accentPink);
    this.alienG.ellipse(14, -37, 4.5, 2.5).fill(WORLD_COLORS.accentPink);

    // Miệng cười nhỏ
    this.alienG.arc(0, -38, 4.5, 0.15, Math.PI - 0.15, false).stroke({ width: 1.8, color: WORLD_COLORS.strokePlum });

    // Bàn điều khiển tàu vũ trụ với nút bấm sắc màu
    this.alienG.roundRect(-35, -20, 70, 14, 5).fill(WORLD_COLORS.lavender).stroke(stroke);
    this.alienG.circle(-20, -13, 3).fill(WORLD_COLORS.coralHover);
    this.alienG.circle(-8, -13, 3).fill(WORLD_COLORS.butter);
    this.alienG.circle(6, -13, 3).fill(WORLD_COLORS.mint);
    this.alienG.circle(18, -13, 3).fill(WORLD_COLORS.accentLotus);

    // Hai bàn tay nhỏ đặt trên vô lăng/bàn điều khiển
    this.alienG.circle(-12, -18, 4).fill(WORLD_COLORS.mint).stroke(stroke);
    this.alienG.circle(12, -18, 4).fill(WORLD_COLORS.mint).stroke(stroke);
  }

  /**
   * Vỏ đĩa bay chính (Saucer Hull) to 40-50% màn hình, chi tiết gân kim loại & bo viền hoạt hình
   */
  private drawSaucer(): void {
    const strokeThick = { width: 3.5, color: WORLD_COLORS.strokePlum };
    const strokeThin = { width: 2, color: WORLD_COLORS.strokePlum };

    this.saucerG.clear();

    // 1. Tầng đĩa dưới (Lower hull) màu tím lavender ấm áp
    this.saucerG
      .ellipse(0, 20, 180, 52)
      .fill(WORLD_COLORS.lavender)
      .stroke(strokeThick);

    // 2. Tầng đĩa trên (Upper hull) màu kem hồng phấn sang trọng
    this.saucerG
      .ellipse(0, 0, 230, 64)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThick);

    // 3. Vành đai giữa (Equatorial bumper rim)
    this.saucerG
      .ellipse(0, 4, 218, 38)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum, alpha: 0.45 });

    // 4. Các đường gân ghép mảnh kim loại hoạt hình và đinh tán tròn
    const ribs = [-150, -100, -50, 50, 100, 150];
    for (const rx of ribs) {
      const topY = Math.sin(Math.acos(Math.min(0.95, Math.abs(rx) / 230))) * 12;
      this.saucerG.moveTo(rx, topY).lineTo(rx * 0.75, topY + 28).stroke(strokeThin);
      // Đinh tán tròn
      this.saucerG.circle(rx * 0.75, topY + 26, 2.5).fill(WORLD_COLORS.strokePlum);
    }
  }

  /**
   * Cửa hút / Khe hở dưới đáy đĩa bay (Suction Hatch Iris)
   */
  public drawHatch(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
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
      .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.15 });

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
        .poly([-innerW * 0.6, hatchY + 4, innerW * 0.6, hatchY + 4, innerW * 0.9, hatchY + 28, -innerW * 0.9, hatchY + 28])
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
   * Đèn viền nhấp nháy 14 bóng quanh đĩa bay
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

        // Quầng sáng mờ quanh bóng đèn
        this.lightsG
          .circle(bx, by + 6, 9)
          .fill({ color, alpha: isStrobing ? 0.7 : 0.35 });

        // Thân bóng đèn
        this.lightsG
          .circle(bx, by + 6, 6)
          .fill(color)
          .stroke({ width: 2, color: WORLD_COLORS.strokePlum });

        // Chấm sáng bóng kính
        this.lightsG.circle(bx - 1.8, by + 4.2, 1.8).fill(0xffffff);
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng NUỐT NẠN NHÂN VÀO ĐĨA:
   * Đĩa bay nhún nảy mạnh (Squash & Stretch hoạt hình), chớp sáng đáy và nhấp nháy đèn viền!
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
    ring.ellipse(0, 46, 70, 24).stroke({ width: 4, color: 0xffffff, alpha: 0.95 });
    ring.life = 1.0;
    this.burstRingsContainer.addChild(ring);

    // Alien trong buồng lái nảy lên reo vui
    this.alienContainer.y = -6;
  }

  /**
   * Trả về tọa độ thế giới (world coordinates) của tâm cửa hút ở đáy đĩa bay
   * ở frame hiện tại (Hợp đồng CONTRACTS.md Section 4 & docs/phases/3d-ufo.md)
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

    // Phục hồi alien position
    if (this.alienContainer.y < 0) {
      this.alienContainer.y += 0.4 * delta;
      if (this.alienContainer.y > 0) this.alienContainer.y = 0;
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

    this.bodyContainer.x = this.x;
    this.bodyContainer.y = this.y + hoverY;
    this.bodyContainer.rotation = tilt;

    // Áp dụng tỷ lệ mở rộng responsive: chiều rộng khoảng 40-50% màn hình
    let responsiveScale = 1.0;
    if (screenWidth && screenWidth > 0) {
      const targetW = Math.min(650, Math.max(380, screenWidth * 0.44));
      responsiveScale = targetW / UFOActor.BASE_WIDTH;
    }

    this.bodyContainer.scale.set(
      responsiveScale * this.squashX,
      responsiveScale * this.squashY
    );

    // Bóng đổ trên mặt đất (to nhỏ theo độ cao UFO và kích thước đĩa)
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
    // Chuyển vị trí alien sang góc bên trái một chút để chia sẻ không gian với nạn nhân
    this.alienContainer.x = -35;
    this.alienContainer.scale.set(0.85, 0.85);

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
      // Đầu chibi tròn
      g.circle(0, 0, 11).fill(WORLD_COLORS.skinWarm).stroke({ width: 2, color: WORLD_COLORS.strokePlum });
      // Mắt xoay tít kinh ngạc (@_@)
      g.arc(-4, -2, 3, 0, Math.PI * 1.6, false).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
      g.arc(4, -2, 3, 0, Math.PI * 1.6, false).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
      // Miệng chữ O ngạc nhiên
      g.circle(0, 4, 2.5).fill(WORLD_COLORS.strokePlum);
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
      this.alienContainer.x = 0;
      this.alienContainer.scale.set(1, 1);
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

