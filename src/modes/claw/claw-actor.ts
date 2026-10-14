import { Container, Graphics } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';

/**
 * Diễn viên Càng Gắp Arcade (Claw Actor)
 * Mô phỏng cơ chế cần trục gắp thú bông arcade cơ khí:
 * - Xe đẩy trượt trên ray ngang trên nóc
 * - Dây cáp thả linh hoạt
 * - Cụm càng 3 chấu đóng mở mượt mà
 * - Hiệu ứng đu đưa con lắc (pendulum physics) khi tăng/giảm tốc
 */
export class ClawActor extends Container {
  public carriageX: number = 0;
  public carriageY: number = 40; // Độ cao ray ngang trên nóc màn hình

  public clawX: number = 0;
  public clawY: number = 80;

  // Góc đu đưa quán tính của càng
  public swingAngle: number = 0;
  public swingVelocity: number = 0;

  // Tỷ lệ mở càng: 0 = khép kẹp chặt, 1 = mở rộng tối đa
  public openRatio: number = 0.8;

  // Nhân vật đang bị kẹp giữ (nếu có)
  public attachedVictim: PersonSprite | null = null;
  public victimOffsetY: number = 52; // Khoảng cách từ tâm càng xuống nhân vật

  // Các thành phần đồ họa
  private carriageG = new Graphics();
  private cableG = new Graphics();
  private clawHeadContainer = new Container();
  private leftFingerG = new Graphics();
  private rightFingerG = new Graphics();
  private centerFingerG = new Graphics();
  private coreG = new Graphics();
  private ledBlinkTimer: number = 0;

  constructor() {
    super();

    // Sắp xếp thứ tự lớp hiển thị:
    // 1. Dây cáp
    this.addChild(this.cableG);
    // 2. Xe đẩy trên ray
    this.addChild(this.carriageG);
    // 3. Đầu càng gắp
    this.addChild(this.clawHeadContainer);

    this.clawHeadContainer.addChild(this.centerFingerG);
    this.clawHeadContainer.addChild(this.leftFingerG);
    this.clawHeadContainer.addChild(this.rightFingerG);
    this.clawHeadContainer.addChild(this.coreG);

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
   * Vẽ khối xe đẩy cơ khí trượt trên thanh ray
   */
  private renderCarriage(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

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
   * Vẽ trục piston trung tâm của đầu càng
   */
  private renderCore(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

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
   * Cập nhật vị trí, góc xoay và độ mở các chấu càng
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
    // Vị trí móc cáp tính chính xác theo góc lắc con lắc của đầu càng
    const endX = this.clawX + 22 * Math.sin(this.swingAngle);
    const endY = this.clawY - 22 * Math.cos(this.swingAngle);

    // Vẽ dây cáp kim loại màu mận đậm
    this.cableG
      .moveTo(startX, startY)
      .lineTo(endX, endY)
      .stroke({ width: 2.8, color: WORLD_COLORS.strokePlum });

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

    // 5. Nếu có nhân vật đang kẹp dính, cập nhật vị trí nhân vật theo càng
    if (this.attachedVictim) {
      this.attachedVictim.x = this.clawX;
      this.attachedVictim.y = this.clawY + this.victimOffsetY;
      this.attachedVictim.floatRotation = this.swingAngle * 0.75;
    }
  }

  /**
   * Vẽ chi tiết các chấu càng gắp kim loại bo tròn
   */
  private drawFingers(): void {
    const strokeThick = { width: 3, color: WORLD_COLORS.strokePlum };
    const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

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
   * Cập nhật chuyển động lắc con lắc & nhấp nháy đèn LED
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
  }

  /**
   * Truyền lực đẩy quán tính vào con lắc (khi xe đẩy tăng/giảm tốc)
   */
  public addImpulse(force: number): void {
    this.swingVelocity += force;
  }

  /**
   * Kẹp nhân vật vào càng
   */
  public attach(person: PersonSprite): void {
    this.attachedVictim = person;
    this.openRatio = 0.05; // Khép càng kẹp chặt
    this.updateClawPose();
  }

  /**
   * Thả nhân vật ra khỏi càng
   */
  public release(): PersonSprite | null {
    const victim = this.attachedVictim;
    this.attachedVictim = null;
    this.openRatio = 0.85; // Mở càng bung ra
    this.updateClawPose();
    return victim;
  }
}
