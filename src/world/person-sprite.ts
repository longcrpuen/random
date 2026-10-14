import { Container, Graphics } from 'pixi.js';
import type { Person } from '../core/types';
import {
  buildCharacter,
  generateRandomVisualConfig,
  type BuiltCharacter,
} from './character-builder';
import { NameBubble } from './name-bubble';
import { WORLD_COLORS, type Personality, type GroundEntityContainer } from './types';

export class PersonSprite {
  public root: Container;
  public id: string;
  public name: string;
  public isFiller: boolean;
  public bubble: NameBubble | null = null;
  public built: BuiltCharacter;
  public avatarUrl?: string;
  public person?: Person;

  // Thuộc tính vị trí & chuyển động
  public x: number = 0;
  public y: number = 0;
  public baseY: number = 0;
  private nudgeY: number = 0;
  public speed: number = 1.2;
  public direction: number = 1; // 1: sang phải, -1: sang trái
  public personality: Personality = 'normal';
  public baseScale: number = 1;

  // Thuộc tính diễn hoạt UFO phản trọng lực
  public isControlled: boolean = false;
  public lookUpState: boolean = false;
  public floatOffsetY: number = 0;
  public floatRotation: number = 0;
  public floatScaleX: number = 1;
  public floatScaleY: number = 1;

  private walkPhase: number = 0;
  private pauseTimer: number = 0;
  private isPaused: boolean = false;
  private isPhoneCalling: boolean = false;
  public alive: boolean = true;
  public seed: number = 0;

  constructor(
    personData: Partial<Person> | null,
    isFiller: boolean = false,
    seed: number = 0,
    containerWidth: number = 1200
  ) {
    this.root = new Container();
    this.seed = seed;
    this.isFiller = isFiller;
    this.id = personData?.id || `filler-${seed}-${Date.now()}`;
    this.name = personData?.name || '';
    this.alive = personData?.alive ?? true;
    this.avatarUrl = personData?.avatar;
    if (personData && !isFiller) {
      this.person = personData as Person;
    }

    // Thiết lập đường chân (foot point) phục vụ sắp xếp độ sâu chính xác (Z-order)
    const entity = this.root as unknown as GroundEntityContainer;
    entity.getFootY = () => this.y + 48;
    entity.entityType = 'person';
    entity.isPet = false;
    entity.personSprite = this;

    const gender = personData?.gender || (seed % 2 === 0 ? 'nu' : 'nam');
    const visualConfig = generateRandomVisualConfig(gender, seed);
    this.built = buildCharacter(visualConfig, this.avatarUrl);
    this.root.addChild(this.built.root);

    // Người chơi thật sẽ có NameBubble trên đầu, người qua đường thì không
    if (!isFiller && this.name) {
      this.bubble = new NameBubble(this.name);
    }

    // Thiết lập cá tính đi bộ
    this.initPersonality(seed, containerWidth);

    // Gắn má hồng hoạt hình cho biểu cảm ngượng ngùng khi gặp sự cố trang phục
    if (!this.built.isCustomAvatar) {
      this.initBlush();
    }

    // Gắn điện thoại xinh xắn vào tay cho người có cá tính nghe điện thoại
    if (this.isPhoneCalling && !this.built.isCustomAvatar) {
      const phone = new Graphics();
      phone.roundRect(1, 15, 6, 10, 1.5).fill(WORLD_COLORS.mint).stroke({ width: 1.5, color: WORLD_COLORS.strokePlum });
      phone.roundRect(2, 17, 4, 6, 1).fill(WORLD_COLORS.bgCream);
      this.built.rightArm.addChild(phone);
    }
  }

  // Thuộc tính hoảng loạn & Gag phản ứng
  public isPanicking: boolean = false;
  public panicDirection: number = 1;
  public isStrugglingFloating: boolean = false;
  public maleGagPose: 'cover_front' | 'hunch_cover' | 'turn_sideways' | 'run_and_cover' | null = null;
  public femaleHoldingSkirt: boolean = false;
  public neutralCatchingItem: boolean = false;
  public calmingRunTimer: number = 0;
  private blushG: Graphics | null = null;

  private initBlush(): void {
    this.blushG = new Graphics();
    // Hai má hồng e thẹn và giọt mồ hôi anime
    this.blushG.ellipse(-7, 2, 4.5, 2.5).fill(WORLD_COLORS.accentPink);
    this.blushG.ellipse(7, 2, 4.5, 2.5).fill(WORLD_COLORS.accentPink);
    // Vệt gạch má hồng
    this.blushG.moveTo(-8, 0).lineTo(-6, 4).stroke({ width: 1, color: WORLD_COLORS.strokePlum });
    this.blushG.moveTo(6, 0).lineTo(8, 4).stroke({ width: 1, color: WORLD_COLORS.strokePlum });
    // Giọt mồ hôi lúng túng bên thái dương
    this.blushG.circle(9, -8, 2.2).fill(0x64b5f6);
    this.blushG.poly([8, -9, 10, -9, 9, -12]).fill(0x64b5f6);

    this.blushG.visible = false;
    this.built.headContainer.addChild(this.blushG);
  }

  public setBlushVisible(visible: boolean): void {
    if (this.blushG) {
      this.blushG.visible = visible;
    }
  }

  public get isBlushing(): boolean {
    return this.blushG ? this.blushG.visible : false;
  }

  /**
   * Bật chế độ chạy hoảng loạn (tốc độ cao, tay vung la hét, hướng chạy ngẫu nhiên)
   */
  public setPanic(enable: boolean, direction?: number): void {
    this.isPanicking = enable;
    if (enable) {
      this.isPaused = false;
      this.lookUpState = false;
      this.panicDirection = direction !== undefined ? direction : (Math.random() > 0.5 ? 1 : -1);
      this.direction = this.panicDirection;
    }
  }

  /**
   * Bật trạng thái vùng vẫy/đạp chân khi bị nhấc lơ lửng trong chùm tia
   */
  public setStrugglingFloating(enable: boolean): void {
    this.isStrugglingFloating = enable;
  }

  /**
   * Bật phản ứng giữ/ghì váy cuống cuồng khi váy bị gió hất
   */
  public setSkirtHoldingReaction(enable: boolean): void {
    this.femaleHoldingSkirt = enable;
    this.setBlushVisible(enable);
  }

  /**
   * Bật phản ứng với mũ/khăn bay của nhân vật giới tính khác
   */
  public setNeutralCatchingReaction(enable: boolean): void {
    this.neutralCatchingItem = enable;
  }

  /**
   * Sau khi rơi xuống đất, chạy thục mạng một đoạn ngắn rồi mới dần bình tĩnh đi bộ lại
   */
  public startCalmingRun(durationMs: number = 1800): void {
    this.calmingRunTimer = durationMs;
    this.isPanicking = true;
    this.panicDirection = Math.random() > 0.5 ? 1 : -1;
    this.direction = this.panicDirection;
  }

  private initPersonality(seed: number, containerWidth: number): void {
    const personalities: Personality[] = [
      'normal',
      'normal',
      'fast',
      'slow_stroll',
      'phone_talker',
      'look_around',
    ];
    this.personality = personalities[seed % personalities.length]!;

    this.direction = seed % 2 === 0 ? 1 : -1;

    switch (this.personality) {
      case 'fast':
        this.speed = 1.6 + (seed % 5) * 0.12;
        break;
      case 'slow_stroll':
        this.speed = 0.7 + (seed % 4) * 0.1;
        break;
      case 'phone_talker':
        this.speed = 0.95;
        this.isPhoneCalling = true;
        break;
      case 'look_around':
        this.speed = 1.05;
        break;
      case 'normal':
      default:
        this.speed = 1.15 + (seed % 4) * 0.12;
        break;
    }

    this.walkPhase = (seed * 1.7) % (Math.PI * 2);
    this.pauseTimer = 90 + (seed * 37) % 180;
    this.x = ((seed * 137) % containerWidth);
  }

  /**
   * Thay đổi hoặc xóa ảnh avatar tùy chỉnh
   */
  public setAvatar(avatarUrl?: string): void {
    this.avatarUrl = avatarUrl;
    this.root.removeChild(this.built.root);
    this.built.root.destroy({ children: true });

    this.built = buildCharacter(this.built.config, avatarUrl);
    this.root.addChild(this.built.root);
    if (!this.built.isCustomAvatar) {
      this.initBlush();
    }
  }

  /**
   * Cập nhật bước đi, lắc mình và cử chỉ qua từng frame
   */
  public update(
    delta: number,
    screenWidth: number,
    minX: number = -80,
    maxX: number = screenWidth + 80,
    obstacles?: Array<{ x: number; footY: number; radius?: number }>
  ): void {
    if (!this.alive) {
      return;
    }

    if (this.baseY === 0) {
      this.baseY = this.y;
    }

    // Tự động né tránh các chướng ngại vật cố định trên vỉa hè (cột đèn, thùng rác, xe đạp...)
    if (obstacles && obstacles.length > 0 && !this.isControlled && !this.isPanicking) {
      let targetNudge = 0;
      const myFootY = this.baseY + 48;
      for (const obs of obstacles) {
        const dx = Math.abs(this.x - obs.x);
        if (dx < 36) {
          const dy = myFootY - obs.footY;
          if (Math.abs(dy) < 18) {
            targetNudge = dy >= 0 ? 16 : -16;
            break;
          }
        }
      }
      this.nudgeY += (targetNudge - this.nudgeY) * Math.min(1, 0.18 * delta);
      this.y = this.baseY + this.nudgeY;
    } else if (!this.isControlled && !this.isPanicking) {
      // Lang thang đa hướng nhẹ nhàng trên làn đi bộ
      const wander = Math.sin(this.walkPhase * 0.45 + this.seed) * 5.5;
      this.y = this.baseY + this.nudgeY + wander;
    }

    // Xử lý đếm ngược giai đoạn chạy bình tĩnh lại sau khi rơi
    if (this.calmingRunTimer > 0) {
      this.calmingRunTimer -= delta * 16.666;
      if (this.calmingRunTimer <= 0) {
        this.calmingRunTimer = 0;
        this.isPanicking = false;
        this.resetPose();
      }
    }

    // Xử lý dừng lại ngó nghiêng của cá tính 'look_around' (chỉ khi không hoảng loạn)
    if (this.personality === 'look_around' && !this.isPanicking) {
      this.pauseTimer -= delta;
      if (this.pauseTimer <= 0) {
        if (this.isPaused) {
          this.isPaused = false;
          this.pauseTimer = 180 + Math.random() * 240;
        } else {
          this.isPaused = true;
          this.pauseTimer = 60 + Math.random() * 90;
        }
      }
    }

    // Di chuyển vị trí x
    if (this.isPanicking && !this.isControlled) {
      // Chạy nhanh gấp 2.8 lần bình thường khi hoảng loạn
      this.x += this.panicDirection * this.speed * 2.8 * delta;
      this.walkPhase += 0.22 * delta;
      this.direction = this.panicDirection;
    } else if (!this.isPaused && !this.isControlled) {
      this.x += this.direction * this.speed * delta;
      this.walkPhase += 0.08 * this.speed * delta;
    }

    // Xử lý đi vòng lặp vô tận 2 chiều (Wrap-around)
    if (this.direction > 0 && this.x > maxX) {
      this.x = minX;
      if (this.baseY > 0) {
        this.baseY += Math.sin(this.walkPhase * 2.5) * 14;
      }
    } else if (this.direction < 0 && this.x < minX) {
      this.x = maxX;
      if (this.baseY > 0) {
        this.baseY += Math.cos(this.walkPhase * 2.5) * 14;
      }
    }

    const wp = this.walkPhase;
    const body = this.built.bodyContainer;

    if (this.built.isCustomAvatar) {
      // --- ANIMATION DÀNH RIÊNG CHO NHÂN VẬT CUSTOM (BÒ, MEME, THÚ CƯNG) ---
      if (this.isPanicking) {
        // Nhún nhảy cuống cuồng, lắc lư rung chuyển
        body.y = -Math.abs(Math.sin(wp * 3)) * 12;
        body.rotation = Math.sin(wp * 2) * 0.25;
        const panicSquash = Math.sin(wp * 3) * 0.14;
        this.built.root.scale.x = this.direction * this.baseScale * (1 + panicSquash);
        this.built.root.scale.y = this.baseScale * (1 - panicSquash);
      } else if (this.isPaused) {
        body.y = 0;
        body.rotation = 0;
        this.built.root.scale.set(this.direction * this.baseScale, this.baseScale);
      } else {
        body.y = -Math.abs(Math.sin(wp * 2)) * 6.5;
        body.rotation = Math.sin(wp) * 0.12;
        const squash = Math.sin(wp * 2) * 0.06;
        this.built.root.scale.x = this.direction * this.baseScale * (1 + squash);
        this.built.root.scale.y = this.baseScale * (1 - squash);
      }
    } else {
      // --- ANIMATION DÀNH CHO NHÂN VẬT NGƯỜI CHUẨN ---
      if (this.isPanicking && !this.isControlled) {
        // CHẠY HOẢNG LOẠN: Bước chân sải dài và vung mạnh
        body.y = -Math.abs(Math.sin(wp * 2)) * 5.8;
        body.rotation = Math.sin(wp) * 0.12;

        this.built.leftLeg.rotation = Math.sin(wp) * 1.05;
        this.built.rightLeg.rotation = -Math.sin(wp) * 1.05;

        // C2: Gag nam với 4 biến thể động tác che quần đùi chấm bi
        if (this.maleGagPose === 'cover_front') {
          // Hai tay chụm che phía trước, chân khép nép
          this.built.leftArm.rotation = 0.85;
          this.built.rightArm.rotation = -0.85;
          this.built.headContainer.rotation = 0.18;
          this.built.leftLeg.rotation = Math.sin(wp) * 0.55 + 0.15;
          this.built.rightLeg.rotation = -Math.sin(wp) * 0.55 - 0.15;
        } else if (this.maleGagPose === 'hunch_cover') {
          // Khom người cúi gập, hai tay che kín, vai so lên
          body.rotation = 0.32;
          this.built.leftArm.rotation = 1.1;
          this.built.rightArm.rotation = -1.1;
          this.built.headContainer.rotation = -0.15;
        } else if (this.maleGagPose === 'turn_sideways') {
          // Xoay nghiêng người, một tay che trước một tay che sau
          this.built.leftArm.rotation = 0.8;
          this.built.rightArm.rotation = 1.85;
          this.built.headContainer.rotation = Math.sin(wp) * 0.18;
        } else if (this.maleGagPose === 'run_and_cover') {
          // Vừa chạy vừa một tay túm giữ cạp quần, một tay vung hoảng hốt
          this.built.leftArm.rotation = 0.75;
          this.built.rightArm.rotation = -2.1 + Math.sin(wp) * 0.6;
          this.built.headContainer.rotation = Math.sin(wp * 2) * 0.22;
        } else if (this.femaleHoldingSkirt) {
          // C3: Gag nữ - Hai tay ghì giữ chặt mép váy cuống cuồng
          this.built.leftArm.rotation = 0.72;
          this.built.rightArm.rotation = -0.72;
          this.built.headContainer.rotation = Math.sin(wp * 2) * 0.18;
        } else if (this.neutralCatchingItem) {
          // C3: Gag khác - Hai tay giơ cao với theo mũ/khăn bay
          this.built.leftArm.rotation = -2.4 + Math.sin(wp * 1.5) * 0.35;
          this.built.rightArm.rotation = -2.2 - Math.sin(wp * 1.5) * 0.35;
          this.built.headContainer.rotation = -0.3;
        } else {
          // Hoảng loạn bình thường: Hai tay giơ cao vung vẫy điên cuồng lên trời
          this.built.leftArm.rotation = -2.1 + Math.sin(wp * 1.8) * 0.7;
          this.built.rightArm.rotation = -2.1 - Math.sin(wp * 1.8) * 0.7;
          this.built.headContainer.rotation = Math.sin(wp * 2.2) * 0.25;
        }
      } else if (this.isPaused) {
        body.y = 0;
        body.rotation = 0;
        this.built.leftLeg.rotation = 0;
        this.built.rightLeg.rotation = 0;
        this.built.leftArm.rotation = 0;
        this.built.rightArm.rotation = 0;
        this.built.headContainer.rotation = Math.sin(this.walkPhase * 2) * 0.2;
      } else {
        // Đi bộ bình thường
        body.y = -Math.abs(Math.sin(wp * 2)) * 3.4;
        body.rotation = Math.sin(wp) * 0.055;

        this.built.leftLeg.rotation = Math.sin(wp) * 0.48;
        this.built.rightLeg.rotation = -Math.sin(wp) * 0.48;

        if (this.isPhoneCalling) {
          this.built.rightArm.rotation = -2.1;
          this.built.leftArm.rotation = -Math.sin(wp) * 0.35;
          this.built.headContainer.rotation = 0.12;
        } else {
          this.built.headContainer.rotation = 0;
          this.built.leftArm.rotation = -Math.sin(wp) * 0.45;
          this.built.rightArm.rotation = Math.sin(wp) * 0.45;
        }
      }
      this.built.root.scale.x = this.direction * this.baseScale;
      this.built.root.scale.y = this.baseScale;
    }

    if (this.isControlled) {
      // Khi đang bị hiệu ứng UFO điều khiển (ngẩng đầu, bay bổng, lơ lửng)
      if (this.lookUpState && !this.built.isCustomAvatar) {
        this.built.headContainer.rotation = -0.38;
        this.built.leftArm.rotation = 0.2;
        this.built.rightArm.rotation = -0.2;
      }

      // C1: Khi bị nhấc lơ lửng trong chùm tia, chân đạp và tay quờ quạng liên tục
      if (this.isStrugglingFloating && !this.built.isCustomAvatar) {
        this.built.leftLeg.rotation = Math.sin(wp * 2.4) * 0.85;
        this.built.rightLeg.rotation = -Math.sin(wp * 2.4) * 0.85;
        if (this.maleGagPose) {
          // Đang mặc quần đùi vẫn ráng lấy tay che
          this.built.leftArm.rotation = 0.8;
          this.built.rightArm.rotation = -0.8;
        } else if (this.femaleHoldingSkirt) {
          // Vẫn ráng ghì váy
          this.built.leftArm.rotation = 0.7;
          this.built.rightArm.rotation = -0.7;
        } else {
          this.built.leftArm.rotation = -1.6 + Math.sin(wp * 2) * 0.6;
          this.built.rightArm.rotation = 1.6 + Math.sin(wp * 2 + 1) * 0.6;
        }
      }

      this.built.root.y = this.floatOffsetY;
      this.built.root.rotation = this.floatRotation;
      this.built.root.scale.x = this.direction * this.baseScale * this.floatScaleX;
      this.built.root.scale.y = this.baseScale * this.floatScaleY;
    } else {
      this.built.root.y = 0;
      this.built.root.rotation = 0;
    }

    if (this.built.backHairContainer) {
      this.built.backHairContainer.rotation = this.built.headContainer.rotation;
    }

    this.root.x = this.x;
    this.root.y = this.y;
  }

  public getHeadOffsetY(): number {
    return (this.built.isCustomAvatar ? -70 : -52) + this.floatOffsetY;
  }

  /**
   * Chế độ ngẩng đầu nhìn lên trời khi có bóng đĩa bay
   */
  public setLookUp(enable: boolean): void {
    this.isControlled = enable;
    this.lookUpState = enable;
    if (!enable) {
      this.built.headContainer.rotation = 0;
    }
  }

  /**
   * Thiết lập tọa độ và xoay khi bị hút bay lơ lửng
   */
  public setFloating(yOffset: number, rot: number, sx: number = 1, sy: number = 1): void {
    this.isControlled = true;
    this.floatOffsetY = yOffset;
    this.floatRotation = rot;
    this.floatScaleX = sx;
    this.floatScaleY = sy;
  }

  /**
   * Hiệu ứng rơi chạm đất có độ nảy đàn hồi (squash & bounce)
   * @param t Tiến trình từ 0 (chạm đất) đến 1 (ổn định)
   */
  public applyLandingBounce(t: number): void {
    this.isControlled = true;
    if (t < 0.25) {
      // Dẹt người ra khi va đập chạm đất
      const squash = 1 - (t / 0.25) * 0.35;
      this.floatScaleX = 1 + (1 - squash) * 0.5;
      this.floatScaleY = squash;
      this.floatOffsetY = 0;
    } else if (t < 0.6) {
      // Nảy tưng lên nhẹ
      const bounce = Math.sin(((t - 0.25) / 0.35) * Math.PI) * 14;
      this.floatOffsetY = -bounce;
      this.floatScaleX = 0.95;
      this.floatScaleY = 1.05;
    } else {
      // Trở về hình dáng cân bằng
      this.floatOffsetY = 0;
      this.floatScaleX = 1;
      this.floatScaleY = 1;
    }
  }

  /**
   * Gag nam: Tuột quần dài bay mất, lộ quần đùi chấm bi với màu token độc nhất
   * C2: 4 biến thể động tác che cuống cuồng (cover_front, hunch_cover, turn_sideways, run_and_cover) + đỏ mặt e thẹn
   */
  public detachPants(
    colorToken: number,
    poseVariant?: 'cover_front' | 'hunch_cover' | 'turn_sideways' | 'run_and_cover'
  ): Container | null {
    if (this.built.isCustomAvatar || !this.built.bottomsContainer.visible) {
      return null;
    }

    // Ẩn lớp quần dài trên người
    this.built.bottomsContainer.visible = false;

    // Gán 1 trong 4 tư thế che cuống cuồng
    const variants: ('cover_front' | 'hunch_cover' | 'turn_sideways' | 'run_and_cover')[] = [
      'cover_front',
      'hunch_cover',
      'turn_sideways',
      'run_and_cover',
    ];
    this.maleGagPose = poseVariant || variants[Math.floor(Math.random() * variants.length)]!;
    this.setBlushVisible(true);

    // Vẽ lại quần đùi chấm bi với màu token được chỉ định
    const underwearGraphics = this.built.underwearContainer.children[0] as Graphics | undefined;
    if (underwearGraphics) {
      const strokeThick = { width: 2.5, color: WORLD_COLORS.strokePlum };
      underwearGraphics.clear();
      underwearGraphics
        .roundRect(-11, 0, 22, 14, 5)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeThick);
      // Chấm bi màu token độc nhất cho nhân vật này trong lượt
      underwearGraphics.circle(-5, 4, 1.8).fill(colorToken);
      underwearGraphics.circle(5, 4, 1.8).fill(colorToken);
      underwearGraphics.circle(0, 9, 1.8).fill(colorToken);
      underwearGraphics.circle(-6, 10, 1.8).fill(colorToken);
      underwearGraphics.circle(6, 10, 1.8).fill(colorToken);
    }

    // Tạo chiếc quần bay tách rời
    const flyingPants = new Container();
    const g = new Graphics();
    g.roundRect(-11, 0, 22, 24, 4)
      .fill(this.built.config.bottomColor)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
    g.moveTo(0, 6).lineTo(0, 24).stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
    flyingPants.addChild(g);
    flyingPants.position.set(this.root.x, this.root.y + 16);
    return flyingPants;
  }

  /**
   * Gag nữ: Váy bị gió hất với 6 biến thể khác nhau
   */
  public applySkirtGag(variant: string, time: number): void {
    if (this.built.isCustomAvatar || this.built.config.bottomType !== 'skirt') {
      return;
    }
    const bottoms = this.built.bottomsContainer;
    switch (variant) {
      case 'umbrella':
        // Xòe lộn ngược như chiếc ô hứng gió
        bottoms.scale.y = -1.15;
        bottoms.position.y = 6;
        break;
      case 'fan_spin':
        // Xoay tít như cánh quạt
        bottoms.rotation = time * 12;
        break;
      case 'flag_flutter':
        // Bay lệch một bên vẫy như lá cờ
        bottoms.skew.x = Math.sin(time * 15) * 0.55;
        bottoms.position.x = 5;
        break;
      case 'flip_up':
        // Hất úp lên che mặt
        bottoms.scale.y = -1.2;
        bottoms.position.y = -2;
        break;
      case 'wave':
        // Uốn lượn như sóng biển
        bottoms.skew.y = Math.sin(time * 12) * 0.4;
        break;
      case 'balloon':
      default:
        // Phồng to tròn như quả bóng
        bottoms.scale.x = 1.35;
        bottoms.scale.y = 1.25;
        break;
    }
  }

  /**
   * Khôi phục tư thế bình thường sau khi UFO rời đi
   */
  public resetPose(): void {
    this.isControlled = false;
    this.lookUpState = false;
    this.isPanicking = false;
    this.isStrugglingFloating = false;
    this.maleGagPose = null;
    this.femaleHoldingSkirt = false;
    this.neutralCatchingItem = false;
    this.calmingRunTimer = 0;
    this.setBlushVisible(false);

    this.floatOffsetY = 0;
    this.floatRotation = 0;
    this.floatScaleX = 1;
    this.floatScaleY = 1;

    this.built.root.y = 0;
    this.built.root.rotation = 0;
    this.built.headContainer.rotation = 0;
    if (this.built.backHairContainer) {
      this.built.backHairContainer.rotation = 0;
    }
    this.built.leftArm.rotation = 0;
    this.built.rightArm.rotation = 0;
    this.built.leftLeg.rotation = 0;
    this.built.rightLeg.rotation = 0;

    // Khôi phục váy về vị trí ban đầu
    const bottoms = this.built.bottomsContainer;
    bottoms.scale.set(1, 1);
    bottoms.rotation = 0;
    bottoms.skew.set(0, 0);
    bottoms.position.set(0, 14);

    // Bong bóng phục hồi tên
    if (this.bubble) {
      this.bubble.restoreName();
      this.bubble.setVisible(this.alive);
    }
  }

  public setHighlighted(highlight: boolean): void {
    if (this.bubble) {
      this.bubble.setHighlighted(highlight);
    }
  }

  public setEliminated(eliminated: boolean): void {
    if (eliminated && this.alive) {
      this.playBayMauEffect();
    } else {
      this.alive = !eliminated;
      this.root.visible = !eliminated;
      this.root.alpha = eliminated ? 0 : 1;
      this.root.scale.set(1, 1);
      if (this.bubble) {
        this.bubble.setVisible(!eliminated);
      }
    }
  }

  /**
   * Hiệu ứng "bay màu" dễ thương hoạt hình khi bị loại (star-burst + poof)
   */
  public playBayMauEffect(): void {
    this.alive = false;
    if (this.bubble) {
      this.bubble.setVisible(false);
    }

    // Tạo chùm sao lấp lánh nổ nhẹ xung quanh
    const poofContainer = new Container();
    poofContainer.position.set(this.root.x, this.root.y - 25);
    if (this.root.parent) {
      this.root.parent.addChild(poofContainer);
    }

    const starColors = [
      WORLD_COLORS.accentPink,
      WORLD_COLORS.butter,
      WORLD_COLORS.mint,
      WORLD_COLORS.lavender,
    ];

    const particles: { g: Graphics; vx: number; vy: number; rotSpeed: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const g = new Graphics();
      const color = starColors[i % starColors.length]!;
      // Vẽ ngôi sao 4 cánh cute
      g.poly([0, -6, 2, -2, 6, 0, 2, 2, 0, 6, -2, 2, -6, 0, -2, -2])
        .fill(color)
        .stroke({ width: 1.2, color: WORLD_COLORS.strokePlum });
      poofContainer.addChild(g);

      const angle = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = 1.8 + Math.random() * 1.5;
      particles.push({
        g,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        rotSpeed: (Math.random() - 0.5) * 0.3,
      });
    }

    const duration = 400;
    const startTime = performance.now();

    const animatePoof = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);

      // Nhân vật thu nhỏ và mờ dần
      this.root.alpha = Math.max(0, 1 - t * 1.3);
      this.root.scale.set(1 - t * 0.6, 1 + t * 0.3);

      // Cập nhật các hạt sao bay bung ra
      for (const p of particles) {
        p.g.x += p.vx;
        p.g.y += p.vy;
        p.g.rotation += p.rotSpeed;
        p.g.scale.set(Math.max(0, 1 - t * 0.9));
        p.g.alpha = Math.max(0, 1 - t);
      }

      if (t < 1) {
        requestAnimationFrame(animatePoof);
      } else {
        this.root.visible = false;
        this.root.alpha = 1;
        this.root.scale.set(1, 1);
        if (poofContainer.parent) {
          poofContainer.parent.removeChild(poofContainer);
        }
        poofContainer.destroy({ children: true });
      }
    };

    requestAnimationFrame(animatePoof);
  }

  public destroy(): void {
    if (this.bubble) {
      this.bubble.destroy();
      this.bubble = null;
    }
    this.root.destroy({ children: true });
  }
}
