import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person } from '../../core/types';
import { assertTargetIsChosen } from '../../core/engine';
import { TSUNAMI_COLORS } from './wave-actor';

/**
 * Diễn viên Quả Bong Bóng Khí Khổng Lồ (Air Bubble Actor)
 * - Bao bọc nhân vật an toàn khô ráo giữa dòng nước sóng thần
 * - BONG BÓNG ÔM ĐÚNG NGƯỜI (liên tục, không dịch chuyển):
 *   + Khi sóng chạm tới, bong bóng phình ra từ chính người đó (scale từ 0 quanh nhân vật, đàn hồi)
 *   + Nhân vật là CON TRỰC TIẾP của Container bóng, thu nhỏ vừa vặn chính giữa
 *   + Kích hoạt Pose API 'flail' đạp chân quẫy tay vùng vẫy trong nước
 *   + Highlight bóng bẩy và viền mận đậm vẽ ĐÈ lên người (người thực sự nằm bên trong)
 *   + Thẻ tên xinh xắn đính trên đỉnh bóng
 *   + Hỗ trợ cả nhân vật người và avatar custom (bò / sticker)
 *   + Nổi dần từ vị trí ban đầu và tản ra vị trí đẹp (không đè nhau)
 *   + Bung vỡ "POP!" tức thì kèm giọt nước và chùm sao lấp lánh, nhân vật ăn mừng 'armsUp'
 *   + Dev assertion: assertTargetIsChosen xác nhận nhân vật chính là chosen
 */
export class AirBubbleActor extends Container {
  public bubbleRadius: number = 66;
  public attachedSprite: PersonSprite | null = null;
  public startX: number = 0;
  public startY: number = 0;
  public targetX: number = 0;
  public targetY: number = 0;
  public reducedEffects: boolean = false;

  // Cấu trúc phân lớp nghiêm ngặt:
  // 1. backG: Nền nước trong suốt phía sau nhân vật
  private backG = new Graphics();
  // 2. personHolder: Container chứa trực tiếp sprite.root của người trúng
  public personHolder = new Container();
  // 3. frontG: Vỏ bong bóng trước (viền mận đậm + vành ngọc mint ĐÈ lên người)
  private frontG = new Graphics();
  // 4. highlightG: Vệt sáng phản quang cong ĐÈ lên người
  private highlightG = new Graphics();
  // 5. namePlateContainer: Thẻ tên người trúng trên đỉnh bóng
  private namePlateContainer = new Container();
  private namePlateG = new Graphics();
  private namePlateText: Text | null = null;
  // 6. sparkleG: Hạt giọt nước và sao lấp lánh khi nổ
  private sparkleG = new Graphics();

  public get frontGraphic(): Graphics {
    return this.frontG;
  }

  public get highlightGraphic(): Graphics {
    return this.highlightG;
  }

  private floatPhase: number = Math.random() * Math.PI * 2;
  private personScale: number = 0.72;
  private personOffsetY: number = 8;
  public isPopped: boolean = false;

  constructor(public personName: string, radius: number = 66) {
    super();
    this.bubbleRadius = radius;

    // Thứ tự hiển thị phân lớp nghiêm ngặt theo hợp đồng:
    // Nền sau -> Người nằm trong -> Vỏ bóng trước -> Vệt sáng phản quang -> Thẻ tên -> Hạt vỡ
    this.addChild(this.backG);
    this.addChild(this.personHolder);
    this.addChild(this.frontG);
    this.addChild(this.highlightG);
    this.addChild(this.namePlateContainer);
    this.namePlateContainer.addChild(this.namePlateG);
    this.addChild(this.sparkleG);

    this.renderBubble();
    this.initNamePlate();
  }

  /**
   * Thay đổi bán kính quả bóng (dùng khi sắp xếp số lượng người lớn N = 1..20)
   */
  public setRadius(newRadius: number): void {
    this.bubbleRadius = newRadius;
    this.renderBubble();
    this.initNamePlate();
    if (this.attachedSprite) {
      this.applyPersonFit(this.attachedSprite);
    }
  }

  /**
   * Vẽ quả bong bóng trong veo với viền mận đậm, vành ngọc mint và highlight cong
   */
  private renderBubble(): void {
    const strokePlumThick = { width: 3.2, color: WORLD_COLORS.strokePlum };
    const r = this.bubbleRadius;

    this.backG.clear();
    this.frontG.clear();
    this.highlightG.clear();

    // 1. NỀN SAU: Quả cầu nước trong veo ánh ngọc mint pastel mờ
    this.backG
      .circle(0, 0, r)
      .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.28 });

    // Quầng sáng tâm bóng
    this.backG
      .circle(-r * 0.15, -r * 0.15, r * 0.75)
      .fill({ color: 0xffffff, alpha: 0.15 });

    // 2. VỎ TRƯỚC (ĐÈ LÊN NGƯỜI):
    // Vành màu ngọc pastel bên trong
    this.frontG
      .circle(0, 0, r - 3)
      .stroke({ width: 2.5, color: WORLD_COLORS.mint, alpha: 0.75 });

    // Vành mận đậm bao ngoài cùng
    this.frontG
      .circle(0, 0, r)
      .stroke(strokePlumThick);

    // 3. ĐIỂM SÁNG PHẢN QUANG (ĐÈ LÊN CẢ NGƯỜI VÀ VỎ BÓNG):
    // Vệt cong lưỡi liềm ở góc trên bên trái
    this.highlightG
      .moveTo(-r * 0.55, -r * 0.48)
      .bezierCurveTo(-r * 0.78, -r * 0.22, -r * 0.78, r * 0.22, -r * 0.55, r * 0.48)
      .bezierCurveTo(-r * 0.68, r * 0.26, -r * 0.68, -r * 0.12, -r * 0.46, -r * 0.36)
      .closePath()
      .fill({ color: 0xffffff, alpha: 0.88 });

    // Vệt sáng nhỏ phụ ở góc trên cùng
    this.highlightG
      .ellipse(-r * 0.2, -r * 0.72, r * 0.22, r * 0.08)
      .fill({ color: 0xffffff, alpha: 0.75 });

    // Chấm sáng phản quang tròn nhỏ ở góc dưới phải
    this.highlightG
      .ellipse(r * 0.52, r * 0.42, 6, 3.8)
      .fill({ color: 0xffffff, alpha: 0.72 });
  }

  /**
   * Khởi tạo nhãn tên đính trên đỉnh quả bóng
   */
  private initNamePlate(): void {
    const strokePlumMid = { width: 2.2, color: WORLD_COLORS.strokePlum };
    const r = this.bubbleRadius;

    this.namePlateContainer.y = -r - 14;

    try {
      if (this.namePlateText) {
        this.namePlateContainer.removeChild(this.namePlateText);
        this.namePlateText.destroy();
        this.namePlateText = null;
      }

      this.namePlateText = new Text({
        text: this.personName,
        style: {
          fontFamily: 'Baloo 2, cursive, sans-serif',
          fontSize: Math.max(11, Math.min(14, Math.round(r * 0.21))),
          fontWeight: 'bold',
          fill: WORLD_COLORS.textBody,
          align: 'center',
        },
      });
      this.namePlateText.anchor.set(0.5, 0.5);

      const tw = Math.max(52, this.namePlateText.width + 16);
      const th = Math.max(22, this.namePlateText.height + 8);

      this.namePlateG.clear();
      this.namePlateG
        .roundRect(-tw / 2, -th / 2, tw, th, 8)
        .fill(WORLD_COLORS.surfaceCard)
        .stroke(strokePlumMid);

      this.namePlateContainer.addChild(this.namePlateText);
    } catch {
      // Fallback nếu Text init lỗi trong môi trường test thiếu DOM font
    }
  }

  /**
   * Tính toán tỉ lệ thu nhỏ và đặt vị trí nhân vật vừa vặn giữa bóng
   */
  private applyPersonFit(sprite: PersonSprite): void {
    const isCustom = sprite.built?.isCustomAvatar ?? false;
    const r = this.bubbleRadius;

    // Chiều cao chuẩn nhân vật: người chuẩn ~100px, bò/custom ~120px
    const refHeight = isCustom ? 120 : 100;
    // Tỉ lệ scale sao cho nhân vật chiếm khoảng 72% đường kính bóng
    this.personScale = (r * 2 * 0.72) / refHeight;
    this.personOffsetY = isCustom ? 4 : 8;

    sprite.root.position.set(0, this.personOffsetY);
    sprite.root.scale.set(this.personScale, this.personScale);
    sprite.direction = 1;
    sprite.baseScale = this.personScale;

    // Khóa tọa độ x, y để sprite.update() không dịch chuyển sprite ra ngoài bóng
    sprite.x = 0;
    sprite.y = this.personOffsetY;
  }

  /**
   * Đặt nhân vật vào BÊN TRONG quả bóng khí
   * Nhân vật trở thành con trực tiếp của personHolder (nằm giữa backG và frontG)
   * Kèm Dev Assertion kiểm tra người được bọc phải là chosen
   */
  public attachPerson(
    sprite: PersonSprite,
    chosenList?: readonly Person[] | readonly string[]
  ): void {
    // Dev assertion: Người trong bong bóng chính là chosen
    if (chosenList) {
      assertTargetIsChosen(sprite.id, chosenList);
    }

    this.attachedSprite = sprite;

    // Ẩn bóng tên thông thường trên đầu phố
    if (sprite.bubble) {
      sprite.bubble.setVisible(false);
    }

    // Đưa vào trạng thái vùng vẫy qua Pose API chuẩn hóa
    sprite.isControlled = true;
    sprite.setPose('flail');

    // Gắn sprite.root làm con trực tiếp của personHolder
    this.personHolder.addChild(sprite.root);
    this.applyPersonFit(sprite);

    sprite.root.visible = true;
    sprite.root.alpha = 1;
  }

  /**
   * Phình to bong bóng từ quy mô 0 đến 1 quanh nhân vật với độ đàn hồi (Elastic Overshoot)
   */
  public setInflateProgress(t: number): void {
    const clampedT = Math.max(0, Math.min(1, t));
    // Easing đàn hồi tự nhiên
    const scale = clampedT < 1
      ? Math.sin(clampedT * Math.PI * 0.5) * (1 + 0.18 * (1 - clampedT))
      : 1.0;

    this.scale.set(scale, scale);
  }

  /**
   * Di chuyển bồng bềnh từ tọa độ ban đầu (startX, startY) lên vị trí chỉ định (targetX, targetY)
   */
  public setFlightProgress(t: number): void {
    const clampedT = Math.max(0, Math.min(1, t));
    // Ease out cubic mượt mà
    const eased = 1 - Math.pow(1 - clampedT, 3);

    this.x = this.startX + (this.targetX - this.startX) * eased;
    this.y = this.startY + (this.targetY - this.startY) * eased;
  }

  /**
   * Cập nhật đung đưa bồng bềnh dập dềnh giữa dòng nước
   */
  public updatePhysics(dt: number): void {
    if (this.isPopped) return;

    this.floatPhase += dt * 0.055;

    // Đung đưa nhẹ nhàng theo dòng nước ngầm
    const bobY = Math.sin(this.floatPhase) * 7.5;
    const wobbleRot = Math.sin(this.floatPhase * 0.75) * 0.05;

    this.y = this.targetY + bobY;
    this.rotation = wobbleRot;

    // Co giãn phập phồng nhẹ như quả cầu nước đàn hồi (Squash & Stretch)
    const breathe = Math.sin(this.floatPhase * 1.4) * 0.022;
    this.scale.set(1 + breathe, 1 - breathe);

    // Giữ chắc nhân vật luôn ở tâm bóng và duy trì động tác đạp chân bơi lội
    if (this.attachedSprite) {
      const isCustom = this.attachedSprite.built?.isCustomAvatar ?? false;
      this.attachedSprite.root.position.set(0, this.personOffsetY);
      this.attachedSprite.root.scale.set(this.personScale, this.personScale);
      this.attachedSprite.x = 0;
      this.attachedSprite.y = this.personOffsetY;

      // Diễn hoạt tay chân đạp nước
      if (!isCustom && this.attachedSprite.built) {
        const wp = this.floatPhase * 3.2;
        this.attachedSprite.built.leftLeg.rotation = Math.sin(wp) * 0.65;
        this.attachedSprite.built.rightLeg.rotation = -Math.sin(wp) * 0.65;
        this.attachedSprite.built.leftArm.rotation = -1.2 + Math.sin(wp * 0.8) * 0.45;
        this.attachedSprite.built.rightArm.rotation = 1.2 + Math.sin(wp * 0.8 + 1) * 0.45;
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng bong bóng nổ "POP!" kèm giọt nước và chùm sao lấp lánh
   * Giải phóng nhân vật ra khỏi bong bóng ngay tại thời điểm gọi
   */
  public pop(onComplete?: () => void): void {
    if (this.isPopped) return;
    this.isPopped = true;

    // Ẩn ngay lập tức lớp vỏ bóng và nhãn tên
    this.backG.visible = false;
    this.frontG.visible = false;
    this.highlightG.visible = false;
    this.namePlateContainer.visible = false;

    // Khi bóng vỡ, nhân vật ăn mừng phấn khích (Victory Pose) qua Pose API
    if (this.attachedSprite) {
      this.attachedSprite.setPose('armsUp');
      if (!this.attachedSprite.built?.isCustomAvatar && this.attachedSprite.built) {
        this.attachedSprite.built.leftArm.rotation = -2.2;
        this.attachedSprite.built.rightArm.rotation = 2.2;
        this.attachedSprite.built.leftLeg.rotation = 0.2;
        this.attachedSprite.built.rightLeg.rotation = -0.2;
      }
    }

    // Tạo các giọt nước và chùm sao lấp lánh bắn tung tóe
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: number;
      isStar: boolean;
    }[] = [];

    const colors = [
      WORLD_COLORS.butter,
      WORLD_COLORS.accentPink,
      WORLD_COLORS.mint,
      WORLD_COLORS.accentLotus,
      0xffffff,
    ];

    const numParticles = this.reducedEffects ? 8 : 24;
    for (let i = 0; i < numParticles; i++) {
      const angle = (i / numParticles) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const speed = 3.0 + Math.random() * 3.5;
      particles.push({
        x: Math.cos(angle) * (this.bubbleRadius * 0.6),
        y: Math.sin(angle) * (this.bubbleRadius * 0.6),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * 4.5,
        color: colors[i % colors.length]!,
        isStar: i % 2 === 0,
      });
    }

    const duration = 380;
    const startTime = performance.now();

    const animatePop = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);

      this.sparkleG.clear();
      const alpha = 1 - t;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // Trọng lực nhẹ kéo giọt nước rơi

        const s = p.size * (1 - t * 0.5);

        if (p.isStar) {
          // Ngôi sao 4 cánh lấp lánh
          this.sparkleG
            .poly([
              { x: p.x, y: p.y - s * 1.4 },
              { x: p.x + s * 0.4, y: p.y - s * 0.4 },
              { x: p.x + s * 1.4, y: p.y },
              { x: p.x + s * 0.4, y: p.y + s * 0.4 },
              { x: p.x, y: p.y + s * 1.4 },
              { x: p.x - s * 0.4, y: p.y + s * 0.4 },
              { x: p.x - s * 1.4, y: p.y },
              { x: p.x - s * 0.4, y: p.y - s * 0.4 },
            ])
            .fill({ color: p.color, alpha });
        } else {
          // Giọt nước tròn viền mận mờ
          this.sparkleG
            .circle(p.x, p.y, s)
            .fill({ color: p.color, alpha })
            .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum, alpha: alpha * 0.8 });
        }
      }

      if (t < 1) {
        if (typeof requestAnimationFrame === 'function') {
          requestAnimationFrame(animatePop);
        } else {
          this.sparkleG.clear();
          onComplete?.();
        }
      } else {
        this.sparkleG.clear();
        onComplete?.();
      }
    };

    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(animatePop);
    } else {
      this.sparkleG.clear();
      onComplete?.();
    }
  }
}
