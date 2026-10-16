import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person, ActorScaleSetting } from '../../core/types';
import { ACTOR_SCALE_VALUES } from '../../core/config';
import { assertTargetIsChosen } from '../../core/engine';
import { TSUNAMI_COLORS } from './wave-actor';
import { StyleKit } from '../../world/style/stylekit';
import { bubbles } from '../../world/bubble-controller';

/**
 * Diễn viên Quả Bong Bóng Khí Khổng Lồ (Air Bubble Actor — Phase 3f)
 * - Bao bọc nhân vật an toàn khô ráo giữa dòng nước biển sân trường NEU
 * - BONG BÓNG ÔM ĐÚNG NGƯỜI (liên tục, không dịch chuyển):
 *   + Khi nước dâng tới, bong bóng phình ra từ chính người đó tại tọa độ mặt đất/vỉa hè
 *   + Nhân vật là CON TRỰC TIẾP của Container bóng, thu nhỏ vừa vặn chính giữa
 *   + Kích hoạt Pose API 'flail' (hoặc creature.playFlail) đạp chân quẫy tay vùng vẫy
 *   + Viền sáng hào quang (glowRimG), vỏ mint ngọc, viền mận đậm StyleKit #6B3A5B và highlight phản quang ĐÈ LÊN NGƯỜI
 *   + Thẻ tên xinh xắn nổi bật đính trên đỉnh bóng
 *   + Nổi dần từ vị trí ban đầu và tản đều ra vị trí đẹp (không đè nhau)
 *   + Bung vỡ "POP!" tức thì tại nhãn 'pop_i' kèm giọt nước và chùm sao lấp lánh StyleKit
 *   + Hỗ trợ releasePerson() nhả nhân vật để rơi tự do theo trọng lực g = 9.8 xuống mặt đất
 *   + Kích thước bóng ôm vừa vặn theo actorScale (1.0 / 1.35 / 1.7)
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
  public actorScale: number = 1.0;

  // Cấu trúc phân lớp nghiêm ngặt:
  // 1. glowRimG: Vầng sáng hào quang tỏa ra quanh bóng
  private glowRimG = new Graphics();
  // 2. backG: Nền nước trong suốt phía sau nhân vật
  private backG = new Graphics();
  // 3. personHolder: Container chứa trực tiếp sprite.root của người trúng
  public personHolder = new Container();
  // 4. frontG: Vỏ bong bóng trước (viền mận đậm StyleKit + vành ngọc mint ĐÈ lên người)
  private frontG = new Graphics();
  // 5. highlightG: Vệt sáng phản quang cong ĐÈ lên người
  private highlightG = new Graphics();
  // 6. namePlateContainer: Thẻ tên người trúng trên đỉnh bóng
  private namePlateContainer = new Container();
  private namePlateG = new Graphics();
  private namePlateText: Text | null = null;
  // 7. sparkleG: Hạt giọt nước và sao lấp lánh khi nổ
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

  public get currentPersonScale(): number {
    return this.personScale;
  }

  public get currentPersonOffsetY(): number {
    return this.personOffsetY;
  }

  constructor(
    public personName: string,
    radius: number = 66,
    actorScale: number = 1.0
  ) {
    super();
    this.bubbleRadius = radius;
    this.actorScale = actorScale;

    // Thứ tự hiển thị phân lớp nghiêm ngặt theo hợp đồng:
    // Hào quang -> Nền sau -> Người nằm trong -> Vỏ bóng trước -> Vệt sáng phản quang -> Thẻ tên -> Hạt vỡ
    this.addChild(this.glowRimG);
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
   * Vẽ quả bong bóng trong veo với viền hào quang, viền mận đậm StyleKit #6B3A5B, vành ngọc mint và highlight cong
   */
  private renderBubble(): void {
    const r = this.bubbleRadius;

    this.glowRimG.clear();
    this.backG.clear();
    this.frontG.clear();
    this.highlightG.clear();

    // 0. VẦNG HÀO QUANG PHÁT QUANG NGOÀI CÙNG (Glow Rim)
    if (!this.reducedEffects) {
      this.glowRimG
        .circle(0, 0, r + 7)
        .fill({ color: TSUNAMI_COLORS.lightAqua, alpha: 0.22 });
      this.glowRimG
        .circle(0, 0, r + 4)
        .stroke(
          StyleKit.getInnerStrokeOptions(r * 2, {
            color: WORLD_COLORS.mint,
            alpha: 0.45,
            width: 3.0,
          })
        );
    }

    // 1. NỀN SAU: Quả cầu nước trong veo ánh ngọc mint pastel mờ
    this.backG
      .circle(0, 0, r)
      .fill({ color: TSUNAMI_COLORS.mainAqua, alpha: 0.28 });

    // Quầng sáng tâm bóng
    this.backG
      .circle(-r * 0.15, -r * 0.15, r * 0.75)
      .fill({ color: 0xffffff, alpha: 0.16 });

    // 2. VỎ TRƯỚC (ĐÈ LÊN NGƯỜI):
    // Vành màu ngọc pastel bên trong
    this.frontG
      .circle(0, 0, r - 3)
      .stroke(
        StyleKit.getInnerStrokeOptions(r * 2, {
          color: WORLD_COLORS.mint,
          alpha: 0.78,
          width: 2.6,
        })
      );

    // Vành mận đậm bao ngoài cùng chuẩn StyleKit #6B3A5B
    this.frontG
      .circle(0, 0, r)
      .stroke(
        StyleKit.getOuterStrokeOptions(r * 2, {
          width: StyleKit.strokeFor(r * 2, false),
          color: StyleKit.STROKE_COLOR,
          alpha: 1.0,
        })
      );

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
   * Khởi tạo nhãn tên nổi bật đính trên đỉnh quả bóng
   */
  private initNamePlate(): void {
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
          fontSize: Math.max(11, Math.min(15, Math.round(r * 0.22))),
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
        .stroke(
          StyleKit.getOuterStrokeOptions(th, {
            width: StyleKit.strokeFor(th, false),
            color: StyleKit.STROKE_COLOR,
          })
        );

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
    const isCreature = Boolean(sprite.built?.creature);
    const r = this.bubbleRadius;

    // Chiều cao chuẩn nhân vật: người chuẩn ~100px, bò/thú ~110-120px
    const refHeight = isCustom || isCreature ? 115 : 100;
    // Tỉ lệ scale sao cho nhân vật chiếm khoảng 72% đường kính bóng
    this.personScale = (r * 2 * 0.72) / refHeight;
    this.personOffsetY = isCustom || isCreature ? 4 : 8;

    sprite.root.position.set(0, this.personOffsetY);
    sprite.root.scale.set(this.personScale, this.personScale);
    sprite.direction = 1;
    sprite.baseScale = this.personScale;

    sprite.x = this.x;
    sprite.y = this.y + this.personOffsetY;
    sprite.root.visible = true;
    sprite.root.alpha = 1;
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

    // Nếu không phải đang trong chế độ focus tập trung thì ẩn bóng tên phố, ngược lại ưu tiên bóng tập trung
    if (sprite.bubble && !bubbles.isFocused(sprite.id)) {
      sprite.bubble.setVisible(false);
    }
    if (bubbles.isFocused(sprite.id)) {
      this.namePlateContainer.visible = false;
    } else {
      this.namePlateContainer.visible = true;
    }

    // Đưa vào trạng thái vùng vẫy qua Pose API chuẩn hóa
    sprite.isControlled = true;
    sprite.setPose('flail', { lock: true });

    // Gắn sprite.root làm con trực tiếp của personHolder
    this.personHolder.addChild(sprite.root);
    this.applyPersonFit(sprite);

    sprite.root.visible = true;
    sprite.root.alpha = 1;
  }

  /**
   * Nhả nhân vật ra khỏi bong bóng để rơi tự do xuống đất
   * Trả về sprite cùng tọa độ world (x, y) để chuyển giao sang animation rơi tự do
   */
  public releasePerson(): {
    sprite: PersonSprite;
    worldX: number;
    worldY: number;
    personScale: number;
  } | null {
    if (!this.attachedSprite) return null;

    const sprite = this.attachedSprite;
    const worldX = this.x;
    const worldY = this.y + this.personOffsetY;
    const personScale = this.personScale;

    this.personHolder.removeChild(sprite.root);
    this.attachedSprite = null;

    return { sprite, worldX, worldY, personScale };
  }

  /**
   * Phình to bong bóng từ quy mô 0 đến 1 quanh nhân vật với độ đàn hồi (Elastic Overshoot)
   */
  public setInflateProgress(t: number): void {
    const clampedT = Math.max(0, Math.min(1, t));
    // Easing đàn hồi tự nhiên
    const scale =
      clampedT < 1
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

    // C1: Cấm bóp méo nhân vật - quả cầu nước giữ scale đều 1.0 (không squash & stretch lệch trục)
    this.scale.set(1, 1);

    if (
      this.attachedSprite &&
      this.attachedSprite.root &&
      !(this.attachedSprite.root as any).destroyed &&
      this.attachedSprite.root.position &&
      this.attachedSprite.root.scale &&
      (this.attachedSprite.root.parent === this.personHolder || this.attachedSprite.root.parent === this)
    ) {
      const isCustom = this.attachedSprite.built?.isCustomAvatar ?? false;
      const creature = this.attachedSprite.built?.creature;

      this.attachedSprite.root.position.set(0, this.personOffsetY);
      this.attachedSprite.root.scale.set(this.personScale, this.personScale);
      this.attachedSprite.root.visible = true;
      this.attachedSprite.root.alpha = 1;
      this.attachedSprite.x = this.x;
      this.attachedSprite.y = this.y + this.personOffsetY;

      if (creature) {
        // Sinh vật / mascot preset quẫy đạp chân cánh
        creature.playFlail(dt * 60);
      } else if (!isCustom && this.attachedSprite.built) {
        // Người bình thường đạp chân quẫy tay
        const wp = this.floatPhase * 3.2;
        this.attachedSprite.built.leftLeg.rotation = Math.sin(wp) * 0.65;
        this.attachedSprite.built.rightLeg.rotation = -Math.sin(wp) * 0.65;
        this.attachedSprite.built.leftArm.rotation = -1.2 + Math.sin(wp * 0.8) * 0.45;
        this.attachedSprite.built.rightArm.rotation = 1.2 + Math.sin(wp * 0.8 + 1) * 0.45;
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng bong bóng nổ "POP!" kèm giọt nước và chùm sao lấp lánh StyleKit
   * Giải phóng nhân vật ra khỏi bong bóng ngay tại thời điểm gọi
   */
  public pop(onComplete?: () => void): void {
    if (this.isPopped) return;
    this.isPopped = true;

    // Ẩn ngay lập tức lớp vỏ bóng và nhãn tên
    this.glowRimG.visible = false;
    this.backG.visible = false;
    this.frontG.visible = false;
    this.highlightG.visible = false;
    this.namePlateContainer.visible = false;

    // Khi bóng vỡ, chuyển sang tư thế armsUp chuẩn Pose API nếu chưa nhả
    if (this.attachedSprite) {
      this.attachedSprite.setPose('armsUp', { lock: true });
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
      const plumStroke = StyleKit.getOuterStrokeOptions(20, {
        width: 1.2,
        color: StyleKit.STROKE_COLOR,
        alpha: alpha * 0.8,
      });

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // Trọng lực nhẹ kéo giọt nước rơi

        const s = p.size * (1 - t * 0.5);

        if (p.isStar) {
          // Ngôi sao 4 cánh lấp lánh bo tròn StyleKit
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
            .fill({ color: p.color, alpha })
            .stroke(plumStroke);
        } else {
          // Giọt nước tròn viền mận StyleKit
          this.sparkleG
            .circle(p.x, p.y, s)
            .fill({ color: p.color, alpha })
            .stroke(plumStroke);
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

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.glowRimG.destroy();
    this.backG.destroy();
    this.frontG.destroy();
    this.highlightG.destroy();
    this.namePlateG.destroy();
    if (this.namePlateText) {
      this.namePlateText.destroy();
      this.namePlateText = null;
    }
    this.namePlateContainer.destroy();
    this.sparkleG.destroy();
    this.personHolder.destroy();
    super.destroy(options);
  }
}

export interface BubbleSlot {
  targetX: number;
  targetY: number;
  radius: number;
}

/**
 * Thuật toán phân bổ vị trí các quả bong bóng khí thông minh
 * Đảm bảo N = 1, 2, 5, 15... quả bóng không bao giờ đè nhau và luôn nằm gọn trong khung hình
 * Thích ứng linh hoạt theo tỉ lệ nhân vật actorScale ('vua' 1.0 / 'lon' 1.35 / 'rat_lon' 1.7)
 */
export function computeBubbleLayout(
  count: number,
  screenWidth: number,
  screenHeight: number,
  groundY: number,
  actorScale: number | ActorScaleSetting = 1.0,
  stageBounds?: { xMin: number; xMax: number; yMin: number; yMax: number; width: number; height: number },
  visibleRect?: { x: number; y: number; width: number; height: number; centerX: number; centerY: number }
): BubbleSlot[] {
  if (count <= 0) return [];

  const scaleMultiplier =
    typeof actorScale === 'string'
      ? (ACTOR_SCALE_VALUES[actorScale] ?? 1.35)
      : (actorScale || 1.0);

  // D1: Sắp xếp đều (1 hàng/cung nếu <= 5 người, lưới nếu > 5 người)
  let cols: number;
  let rows: number;

  if (count <= 5) {
    cols = count;
    rows = 1;
  } else if (count <= 8) {
    cols = 4;
    rows = 2;
  } else if (count <= 12) {
    cols = 4;
    rows = 3;
  } else if (count <= 16) {
    cols = 4;
    rows = 4;
  } else {
    cols = 5;
    rows = Math.ceil(count / 5);
  }

  // D1: Ưu tiên căn giữa theo stage.visibleRect thực tế của màn hình
  const boundXMin = visibleRect ? visibleRect.x : (stageBounds ? stageBounds.xMin : 0);
  const boundWidth = visibleRect ? visibleRect.width : (stageBounds ? stageBounds.width : screenWidth);
  const boundYMin = visibleRect ? visibleRect.y : (stageBounds ? stageBounds.yMin : 0);
  const centerX = visibleRect ? visibleRect.centerX : (boundXMin + boundWidth * 0.5);

  // Vùng hiển thị an toàn trên không trung (dưới vỉa hè, trên thanh công cụ)
  const availableWidth = boundWidth * 0.86;
  const availableHeight = Math.min(screenHeight * 0.58, groundY - boundYMin - 50);

  const maxSpacingX = availableWidth / Math.max(1, cols);
  const maxSpacingY = availableHeight / Math.max(1, rows);

  // Bán kính bóng tự thích ứng theo mật độ và actorScale để KHÔNG BAO GIỜ chạm hay đè nhau
  const maxScaleRadius = Math.round(74 * Math.min(1.25, scaleMultiplier));
  const spacingLimitedRadius = Math.floor(Math.min(maxSpacingX * 0.40, maxSpacingY * 0.38));
  const baseRadius = Math.min(
    maxScaleRadius,
    Math.max(30, spacingLimitedRadius)
  );

  const colSpacing = Math.min(maxSpacingX, baseRadius * 2.35);
  const rowSpacing = Math.min(maxSpacingY, baseRadius * 2.35);

  const totalGridHeight = (rows - 1) * rowSpacing;
  const centerY = Math.max(boundYMin + baseRadius + 50, (groundY - 20) * 0.50);
  const startY = centerY - totalGridHeight * 0.5;

  const slots: BubbleSlot[] = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;

    // Căn giữa đối xứng từng hàng quanh centerX
    const itemsInThisRow = Math.min(cols, count - row * cols);
    const rowWidth = (itemsInThisRow - 1) * colSpacing;
    const rowStartX = centerX - rowWidth * 0.5;

    const x = rowStartX + col * colSpacing;
    // Nếu 1 hàng có 3-5 người thì tạo cung cong nhẹ mềm mại
    const arcOffset = (rows === 1 && count >= 3)
      ? Math.sin((i / (count - 1)) * Math.PI) * 18
      : 0;
    const y = (startY + row * rowSpacing) - arcOffset;

    slots.push({
      targetX: x,
      targetY: y,
      radius: baseRadius,
    });
  }

  return slots;
}
