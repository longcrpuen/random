import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import { StyleKit } from '../../world/style/stylekit';
import { ACTOR_SCALE_VALUES, type ActorScaleSetting } from '../../world/stage';

/**
 * Diễn viên Càng Gắp Arcade (Claw Actor)
 * Mô phỏng cơ chế cần trục gắp thú bông arcade cơ khí:
 * - Xe đẩy trượt trên ray ngang trên nóc
 * - Dây cáp thả linh hoạt
 * - Cụm càng 3 chấu đóng mở mượt mà
 * - Hiệu ứng đu đưa con lắc (pendulum physics) khi tăng/giảm tốc
 * - Kích thước thích ứng hoàn hảo với nhân vật lớn theo actorScale (1.0 / 1.35 / 1.7)
 * - Mọi đường nét đồ họa tuân thủ nghiêm ngặt StyleKit (#6B3A5B, round join/cap)
 */
export class ClawActor extends Container {
  public carriageX: number = 0;
  public carriageY: number = 40; // Độ cao ray ngang trên nóc màn hình

  public clawX: number = 0;
  public clawY: number = 80;

  // Hệ số co giãn kích thước theo actorScale (1.0 / 1.35 / 1.7)
  public actorScaleMultiplier: number = 1.35; // Mặc định 'lon' 1.35 theo CONTRACTS.md

  // Góc đu đưa quán tính của càng
  public swingAngle: number = 0;
  public swingVelocity: number = 0;

  // Tỷ lệ mở càng: 0 = khép kẹp chặt, 1 = mở rộng tối đa
  public openRatio: number = 0.8;

  // Nhân vật đang bị kẹp giữ (nếu có)
  public attachedVictim: PersonSprite | null = null;
  public victimOffsetY: number = 52 * 1.35; // Khoảng cách từ tâm càng xuống nhân vật thích ứng actorScale

  // Độ cao mặt đất và tia sáng rọi xuống
  public groundY: number = 460;
  public showLightRay: boolean = true;

  // Các thành phần đồ họa
  private lightRayG = new Graphics();
  private carriageG = new Graphics();
  private cableG = new Graphics();
  private clawHeadContainer = new Container();
  private leftFingerG = new Graphics();
  private rightFingerG = new Graphics();
  private centerFingerG = new Graphics();
  private coreG = new Graphics();
  private dustG = new Graphics();
  private ledBlinkTimer: number = 0;
  private dustParticles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    alpha: number;
  }> = [];

  constructor() {
    super();

    // Sắp xếp thứ tự lớp hiển thị:
    // 1. Chùm tia sáng rọi xuống mặt đất từ càng
    this.addChild(this.lightRayG);
    // 2. Dây cáp
    this.addChild(this.cableG);
    // 3. Xe đẩy trên ray
    this.addChild(this.carriageG);
    // 4. Đầu càng gắp
    this.addChild(this.clawHeadContainer);
    // 5. Hạt bụi bay khi càng đập chạm đất
    this.addChild(this.dustG);

    this.clawHeadContainer.addChild(this.centerFingerG);
    this.clawHeadContainer.addChild(this.leftFingerG);
    this.clawHeadContainer.addChild(this.rightFingerG);
    this.clawHeadContainer.addChild(this.coreG);

    this.renderCarriage();
    this.renderCore();
    this.updateClawPose();
  }

  /**
   * Thiết lập hệ số kích thước nhân vật actorScale ('vua' 1.0, 'lon' 1.35, 'rat_lon' 1.7)
   */
  public setActorScale(scale: ActorScaleSetting | number): void {
    if (typeof scale === 'number') {
      this.actorScaleMultiplier = Math.max(0.5, Math.min(2.5, scale));
    } else if (scale && scale in ACTOR_SCALE_VALUES) {
      this.actorScaleMultiplier = ACTOR_SCALE_VALUES[scale as ActorScaleSetting];
    } else {
      this.actorScaleMultiplier = 1.35;
    }
    this.victimOffsetY = 52 * this.actorScaleMultiplier;
    this.clawHeadContainer.scale.set(this.actorScaleMultiplier);
    this.renderCarriage();
    this.renderCore();
    this.updateClawPose();
  }

  /**
   * Thiết lập vị trí xe đẩy và càng
   */
  public setPosition(cx: number, cy: number, clawY: number): void {
    this.carriageX = cx;
    this.carriageY = cy;
    this.clawX = cx;
    this.clawY = clawY;
    this.updateClawPose();
  }

  /**
   * Vẽ khối xe đẩy cơ khí trượt trên thanh ray (Tuân thủ StyleKit viền mận #6B3A5B bo tròn)
   */
  private renderCarriage(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(90 * Math.sqrt(this.actorScaleMultiplier));
    const strokeThin = StyleKit.getInnerStrokeOptions(90 * Math.sqrt(this.actorScaleMultiplier));

    this.carriageG.clear();

    // Thân xe đẩy bo tròn
    this.carriageG
      .roundRect(-32, -14, 64, 28, 8)
      .fill(WORLD_COLORS.surfaceCard)
      .stroke(strokeThick);

    // Khe rãnh ray kim loại
    this.carriageG
      .roundRect(-24, -4, 48, 8, 4)
      .fill(WORLD_COLORS.surfaceElevated)
      .stroke(strokeThin);

    // Cuộn ròng rọc cáp
    this.carriageG
      .circle(0, 8, 7)
      .fill(WORLD_COLORS.strokePlum);

    // Đèn LED chỉ báo trạng thái trên đỉnh xe
    this.carriageG
      .circle(0, -18, 5)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThin);
  }

  /**
   * Vẽ trục piston trung tâm của đầu càng (Tuân thủ StyleKit)
   */
  private renderCore(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(120);
    const strokeThin = StyleKit.getInnerStrokeOptions(120);

    this.coreG.clear();

    // Khối vòm kim loại trên đỉnh càng
    this.coreG
      .roundRect(-18, -20, 36, 22, 6)
      .fill(WORLD_COLORS.accentPink)
      .stroke(strokeThick);

    // Điểm móc cáp
    this.coreG
      .circle(0, -22, 5)
      .fill(WORLD_COLORS.butter)
      .stroke(strokeThin);

    // Trục xoay tròn chính giữa
    this.coreG
      .circle(0, 0, 11)
      .fill(WORLD_COLORS.mint)
      .stroke(strokeThick);

    // Ốc vít tâm trục
    this.coreG
      .circle(0, 0, 4)
      .fill(WORLD_COLORS.strokePlum);
  }

  /**
   * Tọa độ điểm kẹp thực tế giữa 2 ngàm móc trong cùng không gian container
   */
  public getGripWorldPoint(): { x: number; y: number } {
    const gripOffsetY = 40 * this.actorScaleMultiplier;
    return {
      x: this.clawX - Math.sin(this.swingAngle) * gripOffsetY,
      y: this.clawY + Math.cos(this.swingAngle) * gripOffsetY,
    };
  }

  /**
   * Cập nhật vị trí, góc xoay và độ mở các chấu càng
   * Dây cáp kim loại tính toán vị trí bám theo đầu càng mỗi frame, co giãn mượt mà ở mọi độ cao
   */
  public updateClawPose(): void {
    // 1. Cập nhật xe đẩy
    this.carriageG.x = this.carriageX;
    this.carriageG.y = this.carriageY;

    // 2. Cập nhật đầu càng
    this.clawHeadContainer.x = this.clawX;
    this.clawHeadContainer.y = this.clawY;
    this.clawHeadContainer.rotation = this.swingAngle;

    // 3. Vẽ dây cáp nối từ ròng rọc xe đẩy xuống đầu càng
    this.cableG.clear();
    const startX = this.carriageX;
    const startY = this.carriageY + 8;
    // Vị trí móc cáp tính chính xác theo góc lắc con lắc của đầu càng và co giãn theo actorScale
    const topOffset = 22 * this.actorScaleMultiplier;
    const endX = this.clawX + topOffset * Math.sin(this.swingAngle);
    const endY = this.clawY - topOffset * Math.cos(this.swingAngle);

    // Vẽ dây cáp kim loại bo tròn chuẩn StyleKit
    const cableStroke = StyleKit.getOuterStrokeOptions(100, {
      width: Math.max(2.5, 2.8 * Math.sqrt(this.actorScaleMultiplier)),
    });
    this.cableG
      .moveTo(startX, startY)
      .lineTo(endX, endY)
      .stroke(cableStroke);

    // Các đốt xoắn cáp nhỏ li ti
    const dist = Math.hypot(endX - startX, endY - startY);
    const steps = Math.floor(dist / 22);
    for (let i = 1; i < steps; i++) {
      const px = startX + ((endX - startX) * i) / steps;
      const py = startY + ((endY - startY) * i) / steps;
      this.cableG.circle(px, py, 1.8).fill(WORLD_COLORS.butter);
    }

    // 4. Vẽ 3 chấu càng gắp theo tỷ lệ mở openRatio (0.0 -> 1.0)
    this.drawFingers();

    // 5. Vẽ chùm tia sáng rọi xuống mặt đất từ càng
    this.renderLightRay();

    // 6. Nếu có nhân vật đang kẹp dính, cập nhật vị trí nhân vật theo điểm kẹp thực tế (LỖI 4)
    if (this.attachedVictim) {
      const grip = this.getGripWorldPoint();
      const victimCollarOffsetY = 12 * this.actorScaleMultiplier;
      const targetX = grip.x + Math.sin(this.swingAngle) * 4;
      const targetY = grip.y + victimCollarOffsetY;
      this.attachedVictim.x = targetX;
      this.attachedVictim.y = targetY;
      if (this.attachedVictim.root) {
        this.attachedVictim.root.x = targetX;
        this.attachedVictim.root.y = targetY;
        this.attachedVictim.root.rotation = this.swingAngle * 0.85;
      }
      this.attachedVictim.floatRotation = this.swingAngle * 0.85;
    }
  }

  /**
   * Vẽ chùm tia sáng (Light Ray / Spotlight) từ đầu càng rọi xuống đất
   */
  private renderLightRay(): void {
    this.lightRayG.clear();
    if (!this.showLightRay) return;

    const topY = this.clawY + 12;
    const botY = Math.max(topY + 30, this.groundY);
    const topHalfW = 14 * this.actorScaleMultiplier;
    const botHalfW = 55 * this.actorScaleMultiplier;

    // Vùng sáng mờ bao quanh
    this.lightRayG
      .moveTo(this.clawX - topHalfW, topY)
      .lineTo(this.clawX + topHalfW, topY)
      .lineTo(this.clawX + botHalfW, botY)
      .lineTo(this.clawX - botHalfW, botY)
      .closePath()
      .fill({ color: 0xfff0ea, alpha: 0.12 });

    // Lõi sáng vàng bơ ấm áp ở trung tâm
    this.lightRayG
      .moveTo(this.clawX - topHalfW * 0.5, topY)
      .lineTo(this.clawX + topHalfW * 0.5, topY)
      .lineTo(this.clawX + botHalfW * 0.5, botY)
      .lineTo(this.clawX - botHalfW * 0.5, botY)
      .closePath()
      .fill({ color: 0xffe082, alpha: 0.09 });
  }

  /**
   * Kích hoạt hạt bụi hoạt hình tung lên khi càng đập chạm đất
   */
  public spawnDust(targetGroundY?: number): void {
    const gy = targetGroundY !== undefined ? targetGroundY : this.groundY;
    const baseX = this.clawX;
    const baseY = gy + 8;

    for (let i = 0; i < 6; i++) {
      const dir = i % 2 === 0 ? -1 : 1;
      this.dustParticles.push({
        x: baseX + dir * (4 + Math.random() * 8),
        y: baseY - Math.random() * 4,
        vx: dir * (1.6 + Math.random() * 2.0),
        vy: -0.5 - Math.random() * 0.8,
        radius: (4 + Math.random() * 4.5) * Math.sqrt(this.actorScaleMultiplier),
        alpha: 0.85,
      });
    }
  }

  /**
   * Cập nhật chuyển động và làm tan dần các hạt bụi (Tuân thủ StyleKit)
   */
  public updateDust(dt: number): void {
    if (this.dustParticles.length === 0) {
      this.dustG.clear();
      return;
    }

    this.dustG.clear();
    const strokeThin = StyleKit.getInnerStrokeOptions(40);

    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i]!;
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.radius += 0.12 * dt * 60;
      p.alpha -= 0.045 * dt * 60;

      if (p.alpha <= 0) {
        this.dustParticles.splice(i, 1);
        continue;
      }

      this.dustG
        .circle(p.x, p.y, p.radius)
        .fill({ color: WORLD_COLORS.bgCream, alpha: p.alpha })
        .stroke({ ...strokeThin, alpha: p.alpha });
    }
  }

  /**
   * Vẽ chi tiết các chấu càng gắp kim loại bo tròn (Tuân thủ StyleKit viền mận #6B3A5B bo tròn)
   */
  private drawFingers(): void {
    const strokeThick = StyleKit.getOuterStrokeOptions(120);
    const strokeThin = StyleKit.getInnerStrokeOptions(120);

    // Góc xòe chấu: 0.15 rad khi khép -> 0.75 rad khi mở
    const spread = 0.15 + this.openRatio * 0.60;

    // A. CHẤU TRÁI (Left Finger)
    this.leftFingerG.clear();
    this.leftFingerG.rotation = -spread;
    // Khớp 1: từ tâm ra cùi chỏ
    this.leftFingerG
      .moveTo(0, 0)
      .lineTo(-24, 26)
      .stroke(strokeThick);
    this.leftFingerG.circle(-24, 26, 4).fill(WORLD_COLORS.butter).stroke(strokeThin);
    // Khớp 2: từ cùi chỏ vòng vào trong ôm móng
    this.leftFingerG
      .moveTo(-24, 26)
      .bezierCurveTo(-26, 44, -12, 54, 4, 52)
      .stroke(strokeThick);
    // Móng cao su bọc đầu càng
    this.leftFingerG.circle(4, 52, 4.5).fill(WORLD_COLORS.accentLotus).stroke(strokeThin);

    // B. CHẤU PHẢI (Right Finger)
    this.rightFingerG.clear();
    this.rightFingerG.rotation = spread;
    this.rightFingerG
      .moveTo(0, 0)
      .lineTo(24, 26)
      .stroke(strokeThick);
    this.rightFingerG.circle(24, 26, 4).fill(WORLD_COLORS.butter).stroke(strokeThin);
    this.rightFingerG
      .moveTo(24, 26)
      .bezierCurveTo(26, 44, 12, 54, -4, 52)
      .stroke(strokeThick);
    this.rightFingerG.circle(-4, 52, 4.5).fill(WORLD_COLORS.accentLotus).stroke(strokeThin);

    // C. CHẤU SAU / GIỮA (Center Claw)
    this.centerFingerG.clear();
    // Chấu sau hướng xuống dưới tạo chiều sâu 3D
    const centerStretch = 20 + (1 - this.openRatio) * 16;
    this.centerFingerG
      .moveTo(0, 4)
      .lineTo(0, centerStretch)
      .stroke(strokeThick);
    this.centerFingerG.circle(0, centerStretch, 4).fill(WORLD_COLORS.mint).stroke(strokeThin);
  }

  /**
   * Cập nhật chuyển động lắc con lắc, nhấp nháy đèn LED & diễn hoạt hạt bụi
   */
  public updatePhysics(dt: number): void {
    // Phương trình dao động con lắc tắt dần: θ'' = - (g/L) * θ - c * θ'
    const gravity = 0.008;
    const damping = 0.94;
    const accel = -gravity * this.swingAngle;

    this.swingVelocity = (this.swingVelocity + accel * dt) * damping;
    this.swingAngle += this.swingVelocity * dt;

    // Đèn LED chớp nháy tuần hoàn
    this.ledBlinkTimer += dt * 0.1;
    if (this.ledBlinkTimer > 1) {
      this.ledBlinkTimer = 0;
    }

    // Cập nhật các hạt bụi bay
    this.updateDust(dt);
  }

  /**
   * Truyền lực đẩy quán tính vào con lắc (khi xe đẩy tăng/giảm tốc)
   */
  public addImpulse(force: number): void {
    this.swingVelocity += force;
  }

  /**
   * Kẹp nhân vật vào càng - Kích hoạt tư thế Pose 'dangle' có lock: true theo CONTRACTS.md
   * (Nhân vật bị kẹp sau gáy/lưng, hai chân đung đưa, không bị walk cycle hay steering ghi đè)
   */
  public attach(person: PersonSprite): void {
    this.attachedVictim = person;
    this.openRatio = 0.05; // Khép càng kẹp chặt
    person.isControlled = true;
    person.isCaptured = true;
    person.setPose?.('dangle', { lock: true });
    person.revealAsCapturedWinner?.();
    this.updateClawPose();
  }

  /**
   * Thả nhân vật ra khỏi càng - Mở khóa tư thế unlockPose()
   */
  public release(): PersonSprite | null {
    const victim = this.attachedVictim;
    if (victim) {
      victim.isControlled = false;
      victim.isCaptured = false;
      victim.unlockPose?.();
      if (victim.root) {
        victim.root.rotation = 0;
      }
    }
    this.attachedVictim = null;
    this.openRatio = 0.85; // Mở càng bung ra
    this.updateClawPose();
    return victim;
  }

  public override destroy(options?: unknown): void {
    this.dustParticles = [];
    super.destroy(options as boolean | undefined);
  }
}
