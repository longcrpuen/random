import { Container, Graphics, Text } from 'pixi.js';
import { WORLD_COLORS } from '../../world/types';
import type { PersonSprite } from '../../world/person-sprite';
import type { Person, ActorScaleSetting } from '../../core/types';
import { ACTOR_SCALE_VALUES } from '../../core/config';
import { assertTargetIsChosen } from '../../core/engine';
import { TSUNAMI_COLORS } from './wave-actor';
import { StyleKit } from '../../world/style/stylekit';
import { bubbles } from '../../world/bubble-controller';
import { audio } from '../../audio/api';
import { backdrop } from '../../world/scene';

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

  // Cấu trúc phân lớp nghiêm ngặt (4A-09):
  // 1. shellGraphics: Vỏ bong bóng xà phòng ngũ sắc (chứa các màng cầu)
  public shellGraphics = new Container();
  private glowRimG = new Graphics();
  private backG = new Graphics();
  // personHolder: Container chứa trực tiếp sprite.root của người trúng
  public personHolder = new Container();
  private frontG = new Graphics();
  private highlightG = new Graphics();
  private namePlateContainer = new Container();
  private namePlateG = new Graphics();
  private namePlateText: Text | null = null;
  // 2. popExplosionContainer: Container chứa các mảnh vỡ hoạt họa nổ bong bóng (Z-index cao nhất = 9999)
  public popExplosionContainer = new Container();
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

    this.shellGraphics.label = 'shellGraphics';
    this.popExplosionContainer.label = 'popExplosionContainer';
    this.popExplosionContainer.zIndex = 50;
    this.sortableChildren = true;

    // Thứ tự hiển thị phân lớp nghiêm ngặt:
    // Hào quang -> Nền sau -> Người nằm trong -> Vỏ bóng trước -> Vệt sáng phản quang -> Thẻ tên -> Hạt vỡ (popExplosionContainer)
    this.addChild(this.glowRimG);
    this.addChild(this.backG);
    this.addChild(this.personHolder);
    this.addChild(this.frontG);
    this.addChild(this.highlightG);
    this.addChild(this.namePlateContainer);
    this.namePlateContainer.addChild(this.namePlateG);
    this.addChild(this.shellGraphics);
    this.addChild(this.popExplosionContainer);
    this.popExplosionContainer.addChild(this.sparkleG);

    // Đồng bộ thuộc tính visible của shellGraphics với toàn bộ màng cầu
    Object.defineProperty(this.shellGraphics, 'visible', {
      get: () => this.frontG.visible,
      set: (val: boolean) => {
        this.glowRimG.visible = val;
        this.backG.visible = val;
        this.frontG.visible = val;
        this.highlightG.visible = val;
        this.namePlateContainer.visible = false;
        this.namePlateContainer.renderable = false;
      },
      configurable: true,
    });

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
    this.namePlateContainer.visible = false;
    this.namePlateContainer.renderable = false;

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
    // 4F-11: Ẩn hoàn toàn namePlateContainer cũ, hiển thị duy nhất WinnerNamePill to rõ trên topmostWinnerNameHUD
    this.namePlateContainer.visible = false;
    this.namePlateContainer.renderable = false;

    // Đưa vào trạng thái bơi qua Pose API chuẩn hóa (LỖI 5: không giật tay chân)
    sprite.markCapturedByMode(true);
    sprite.isControlled = true;
    sprite.isCaptured = true;
    sprite.setPose('swim', { lock: true });

    // Gắn sprite.root làm con trực tiếp của personHolder
    this.personHolder.addChild(sprite.root);
    this.applyPersonFit(sprite);

    sprite.root.visible = true;
    sprite.root.alpha = 1;
  }

  public setShellTransform(x: number, y: number, scale: number): void {
    this.x = x;
    this.y = y;
    this.scale.set(scale, scale);
  }

  public setWarningStroke(enable: boolean): void {
    if (enable) {
      this.frontG.tint = 0xF72585;
      this.glowRimG.tint = 0xF72585;
    } else {
      this.frontG.tint = 0xffffff;
      this.glowRimG.tint = 0xffffff;
    }
  }

  public hideBubbleShellImmediately(): void {
    this.isPopped = true;
    this.visible = false;
    this.glowRimG.visible = false;
    this.glowRimG.alpha = 0;
    this.backG.visible = false;
    this.backG.alpha = 0;
    this.frontG.visible = false;
    this.frontG.alpha = 0;
    this.highlightG.visible = false;
    this.highlightG.alpha = 0;
    this.namePlateContainer.visible = false;
    this.namePlateContainer.alpha = 0;
    this.shellGraphics.visible = false;
    this.shellGraphics.alpha = 0;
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
      }
    }
  }

  /**
   * Kích hoạt hiệu ứng bong bóng nổ 2 giai đoạn (LỖI 5):
   * - Giai đoạn 1 (220ms): Phình căng sắp nổ (Swell & Wobble, scale 1.0 -> 1.32, viền rực lên)
   * - Giai đoạn 2 (500ms): Nổ BỤP! (Bubble Pop Explosion) với:
   *   1. Âm thanh bubble_pop
   *   2. Ẩn lớp màng cầu
   *   3. 2 vòng sóng xung kích mở rộng (#98E4D6 & #FF8FAB)
   *   4. 20 giọt nước bắn tung tóe viền mận #6B3A5B dày 2px
   *   5. 8 tia vỡ hoạt hình (Cartoon pop lines)
   *   6. Giải phóng nhân vật & kích hoạt revealAsCapturedWinner()
   */
  /**
   * Hoạt cảnh nổ bong bóng (Burst & Pop Animation — 4A-09 trọn vẹn 900ms):
   *   1. 0 - 250ms: Phình to 1.35x + rung lắc méo mó sin cao tần (Math.sin(p1 * 30) * 0.15)
   *   2. 250ms: Pop Frame! Ẩn shellGraphics, phát âm thanh pop, giải phóng người & armsUp
   *   3. 250ms - 900ms:
   *      - 2 vòng sóng xung kích elip loang rộng từ tâm ra bán kính 160px
   *      - 24 giọt nước li ti viền #6B3A5B (1px) thân màu pastel rơi parabol
   *      - 12 tia nổ tia chớp truyện tranh phóng ra rồi co ngắn
   */
  /**
   * Hoạt cảnh nổ bong bóng hoạt hình Anime 2D FX (4B-04 trọn vẹn 950ms):
   * - Giai đoạn 1 (0ms -> 220ms): Phình căng rung lắc (Boil & Swell 1.0 -> 1.38x, wobble sin 60Hz 4px, nhấp nháy viền #F72585 / #FFF7F2)
   * - Giai đoạn 2 (220ms -> 280ms): Chớp sao 8 cánh Anime Sakuga Impact Frame (#FFF7F2 viền #F72585 3.5px + camera shake + audio pop)
   * - Giai đoạn 3 (280ms -> 950ms): 2 Vòng sóng xung kích + 6 Lưỡi liềm nước Crescent Splash + 18 Giọt nước rơi parabol + 10 Tia tốc độ Anime
   */
  public pop(onComplete?: () => void): Promise<void> {
    if (this.isPopped) {
      onComplete?.();
      return Promise.resolve();
    }
    this.isPopped = true;

    const attached = this.attachedSprite;
    if (attached) {
      attached.setPose?.('armsUp', { lock: true, force: true });
    }
    const r = this.bubbleRadius;

    // Khởi tạo mảng Float32Array 1 lần trước vòng lặp frame (0 cấp phát GC trong render loop)
    const numDroplets = 18;
    const dropletAngles = new Float32Array(numDroplets);
    const dropletSpeeds = new Float32Array(numDroplets);
    const dropletSizes = new Float32Array(numDroplets);
    const dropColors = [0x98E4D6, 0xFFF7F2, 0xFFE082];
    const dropletColors = new Uint32Array(numDroplets);

    for (let i = 0; i < numDroplets; i++) {
      dropletAngles[i] = (i / numDroplets) * Math.PI * 2 + (Math.sin(i * 3.7) * 0.15);
      dropletSpeeds[i] = 200 + (i % 5) * 35;
      dropletSizes[i] = 3.5 + (i % 4) * 1.5;
      dropletColors[i] = dropColors[i % dropColors.length]!;
    }

    const numSpeedLines = 10;
    const speedLineAngles = new Float32Array(numSpeedLines);
    for (let k = 0; k < numSpeedLines; k++) {
      speedLineAngles[k] = (k / numSpeedLines) * Math.PI * 2 + 0.12;
    }

    const numCrescents = 6;
    const crescentAngles = new Float32Array(numCrescents);
    for (let c = 0; c < numCrescents; c++) {
      crescentAngles[c] = (c / numCrescents) * Math.PI * 2;
    }

    const swellDuration = 220; // 0ms -> 220ms
    const impactDuration = 60;  // 220ms -> 280ms
    const burstDuration = 670;  // 280ms -> 950ms
    const totalDuration = 950;  // 950ms total

    const startTime = performance.now();
    let impactTriggered = false;

    if (this.popRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.popRafId);
      this.popRafId = null;
    }

    return new Promise<void>((resolve) => {
      const animate = (now: number) => {
        if (this.isDestroyed || this.destroyed) {
          this.popRafId = null;
          resolve();
          return;
        }
        const elapsed = now - startTime;

        if (elapsed < swellDuration) {
          // Giai đoạn 1 — Phình Căng Rung Lắc Sắp Vỡ (0ms -> 220ms, Anime Boil & Swell)
          const p1 = Math.min(1, elapsed / swellDuration);
          const tSec = elapsed / 1000;
          const scaleVal = 1.0 + 0.38 * p1;
          const wobbleX = Math.sin(tSec * 60) * 4;
          const wobbleY = Math.cos(tSec * 60) * 2;
          this.scale.set(scaleVal, scaleVal);
          this.position.set(this.targetX + wobbleX, this.targetY + wobbleY);

          // Nhấp nháy viền hồng cánh sen #F72585 + trắng #FFF7F2
          const flashPink = Math.sin(p1 * Math.PI * 8) > 0;
          this.glowRimG.clear();
          this.glowRimG
            .circle(0, 0, r + 4)
            .stroke({ width: 3.5, color: flashPink ? 0xF72585 : 0xFFF7F2, alpha: 0.95 });
        } else if (elapsed < swellDuration + impactDuration) {
          // Giai đoạn 2 — Chớp Sáng Anime Impact Frame (220ms -> 280ms)
          if (!impactTriggered) {
            impactTriggered = true;
            this.scale.set(1.0, 1.0);
            this.position.set(this.targetX, this.targetY);

            try {
              audio.play('bubble_pop');
            } catch {
              // Ignore audio error
            }
            try {
              backdrop.setEffect?.('shake', { intensity: 0.45, duration: 0.15 });
            } catch {
              // Ignore shake error
            }

            // Tắt vỏ bóng tròn, giữ fxGraphics.visible = true
            this.shellGraphics.visible = false;
            this.glowRimG.visible = false;
            this.backG.visible = false;
            this.frontG.visible = false;
            this.highlightG.visible = false;
            this.namePlateContainer.visible = false;

            // Nhân vật bật nảy đàn hồi (squash & stretch), giơ 2 tay ăn mừng và phóng to bảng tên
            if (attached) {
              attached.setPose?.('armsUp', { lock: true, force: true });
              attached.revealAsCapturedWinner?.();
              attached.triggerCaptureNameZoom?.(2.35);
            }
          }

          // Vẽ Ngôi Sao Nổ 8 Cánh Sắc Nhọn (8-Point Anime Impact Starburst) trên sparkleG
          this.sparkleG.clear();
          const starOuterR = r * 1.75;
          const starInnerR = r * 0.45;
          const starPts: number[] = [];
          for (let step = 0; step < 16; step++) {
            const angle = (step / 16) * Math.PI * 2 - Math.PI / 2;
            const radius = step % 2 === 0 ? starOuterR : starInnerR;
            starPts.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
          }

          // Vòng tròn chớp sáng trắng bung ra gấp 1.75x bán kính
          this.sparkleG
            .circle(0, 0, starOuterR)
            .fill({ color: 0xFFFFFF, alpha: 0.9 });

          // Ngôi sao 8 cánh trắng kem viền hồng dày 3.5px
          this.sparkleG
            .poly(starPts)
            .fill({ color: 0xFFF7F2, alpha: 1.0 })
            .stroke({ width: 3.5, color: 0xF72585, alpha: 1.0 });
        } else {
          // Giai đoạn 3 — Sóng Xung Kích Kép + Lưỡi Liềm Nước & Giọt Bắn 360° (280ms -> 950ms)
          if (!impactTriggered) {
            impactTriggered = true;
            this.shellGraphics.visible = false;
            this.glowRimG.visible = false;
            this.backG.visible = false;
            this.frontG.visible = false;
            this.highlightG.visible = false;
            this.namePlateContainer.visible = false;
            if (attached) {
              attached.setPose?.('armsUp', { lock: true, force: true });
              attached.revealAsCapturedWinner?.();
              attached.triggerCaptureNameZoom?.(2.35);
            }
          }

          const u = Math.min(1.0, (elapsed - 280) / burstDuration);
          const easeOutExpo = 1.0 - Math.pow(2.0, -10.0 * u);
          const alpha = Math.max(0, 1.0 - u);

          this.sparkleG.clear();

          // 1. 2 Vòng Sóng Xung Kích Đồng Tâm (Double Shockwave Rings)
          // Vòng ngoài: mint #98E4D6 (viền #6B3A5B), R -> 2.8R, width 6 -> 0.5px, alpha 1 - u
          const ring1R = r * (1.0 + 1.8 * easeOutExpo);
          const ring1W = Math.max(0.5, 6.0 * (1.0 - u));
          this.sparkleG
            .circle(0, 0, ring1R)
            .stroke({ width: ring1W, color: 0x98E4D6, alpha });
          this.sparkleG
            .circle(0, 0, ring1R)
            .stroke({ width: Math.max(0.5, ring1W * 0.4), color: StyleKit.STROKE_COLOR, alpha: alpha * 0.7 });

          // Vòng trong: hồng đào #FF8FAB, 0.7R -> 2.1R, width 4 -> 0.5px
          const ring2R = r * (0.7 + 1.4 * easeOutExpo);
          const ring2W = Math.max(0.5, 4.0 * (1.0 - u));
          this.sparkleG
            .circle(0, 0, ring2R)
            .stroke({ width: ring2W, color: 0xFF8FAB, alpha: alpha * 0.85 });

          // 2. 6 Vệt Nước Hình Lưỡi Liềm (6 Anime Crescent Splash Arcs)
          const crescentDist = r * (0.8 + 1.8 * easeOutExpo);
          const arcSpan = 0.45 * (1.0 - u * 0.6);
          const arcThick = Math.max(1.5, 5.0 * (1.0 - u));
          for (let c = 0; c < numCrescents; c++) {
            const baseA = crescentAngles[c]!;
            const color = c % 2 === 0 ? 0xFFF7F2 : 0x98E4D6;
            const cx = Math.cos(baseA) * crescentDist;
            const cy = Math.sin(baseA) * crescentDist;
            this.sparkleG
              .arc(cx, cy, 14 * (1.0 - u * 0.4), baseA - arcSpan, baseA + arcSpan)
              .stroke({ width: arcThick, color, alpha, cap: 'round' });
            this.sparkleG
              .arc(cx, cy, 14 * (1.0 - u * 0.4), baseA - arcSpan, baseA + arcSpan)
              .stroke({ width: 2.0, color: StyleKit.STROKE_COLOR, alpha: alpha * 0.8, cap: 'round' });
          }

          // 3. 18 Giọt Nước Kéo Đuôi + 10 Tia Tốc Độ Anime (Speed Burst Lines)
          const plumStroke = { width: 2.0, color: StyleKit.STROKE_COLOR, alpha };
          for (let i = 0; i < numDroplets; i++) {
            const angle = dropletAngles[i]!;
            const speed = dropletSpeeds[i]!;
            const gravityY = 120 * u * u;
            const dx = Math.cos(angle) * (r * 0.4 + speed * easeOutExpo);
            const dy = Math.sin(angle) * (r * 0.4 + speed * easeOutExpo) + gravityY;
            const dropSize = Math.max(1.2, dropletSizes[i]! * (1.0 - u * 0.5));
            this.sparkleG
              .circle(dx, dy, dropSize)
              .fill({ color: dropletColors[i]!, alpha })
              .stroke(plumStroke);
          }

          // 10 tia tốc độ Anime Speed Lines: phóng dọc phương bán kính từ 1.1R -> 2.5R
          const lineInner = r * (1.1 + 0.6 * easeOutExpo);
          const lineOuter = r * (1.1 + 1.4 * easeOutExpo);
          for (let k = 0; k < numSpeedLines; k++) {
            const a = speedLineAngles[k]!;
            const x1 = Math.cos(a) * lineInner;
            const y1 = Math.sin(a) * lineInner;
            const x2 = Math.cos(a) * lineOuter;
            const y2 = Math.sin(a) * lineOuter;
            this.sparkleG
              .moveTo(x1, y1)
              .lineTo(x2, y2)
              .stroke({ width: 2.0 * (1.0 - u), color: 0xFFF7F2, alpha: alpha * 0.9, cap: 'round' });
          }

          // Nhân vật bật nảy đàn hồi (squash & stretch)
          if (attached && attached.root) {
            const bounce = Math.sin(u * Math.PI * 4) * Math.exp(-u * 3) * 0.15;
            attached.root.scale.set(this.personScale * (1 + bounce), this.personScale * (1 - bounce));
          }
        }

        if (elapsed < totalDuration) {
          if (typeof requestAnimationFrame === 'function') {
            this.popRafId = requestAnimationFrame(animate);
          } else {
            this.popRafId = null;
            this.sparkleG.clear();
            onComplete?.();
            resolve();
          }
        } else {
          this.popRafId = null;
          this.sparkleG.clear();
          onComplete?.();
          resolve();
        }
      };

      if (typeof requestAnimationFrame === 'function') {
        this.popRafId = requestAnimationFrame(animate);
      } else {
        this.sparkleG.clear();
        onComplete?.();
        resolve();
      }
    });
  }

  private popRafId: number | null = null;
  private isDestroyed: boolean = false;

  public popExplosion(): Promise<void> {
    return this.pop();
  }

  public override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.isDestroyed = true;
    if (this.popRafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.popRafId);
      this.popRafId = null;
    }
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
