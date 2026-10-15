import { Container, Graphics } from 'pixi.js';
import type { Person } from '../core/types';
import {
  buildCharacter,
  generateRandomVisualConfig,
  type BuiltCharacter,
} from './character-builder';
import { NameBubble } from './name-bubble';
import { WORLD_COLORS, type Personality, type GroundEntityContainer } from './types';
import type { Actor, ActorKind, ActorEffectName, ActorEffectOptions } from './character/creature';

export type PoseType =
  | 'walk'          // Đi bộ bình thường (nhún nhẹ 2 chân)
  | 'panicRun'      // Chạy hoảng loạn (2 tay vẫy loạn xạ, chân sải rộng, miệng há to)
  | 'armsUp'        // Giơ hai tay đầu hàng / hốt hoảng nhìn lên trời
  | 'holdSkirt'     // Hai tay đè giữ váy tránh gió cuốn (cho nữ / mặc váy)
  | 'coverBoxers'   // Hai tay che quần đùi bảo hộ chấm bi (cho nam / mặc quần)
  | 'dangle'        // Thả lỏng chân tay đung đưa khi bị nhấc bổng lên không
  | 'flail';        // Vùng vẫy đạp chân quẫy tay dữ dội trên không / trong nước

export interface PoseOptions {
  armPhase?: number;     // Pha vẫy tay (dùng trong ticker hoặc choreo)
  legPhase?: number;     // Pha đạp chân
  direction?: number;    // -1 (quay trái) hoặc 1 (quay phải)
  keepGag?: boolean;     // Giữ lớp quần đùi bảo hộ / váy khi đổi pose
  blend?: number;        // Tỉ lệ hòa trộn (0-1)
}

export class PersonSprite implements Actor {
  public root: Container;
  public id: string;
  public kind: ActorKind = 'person';
  public name: string;
  public isFiller: boolean;
  public bubble: NameBubble | null = null;
  public built: BuiltCharacter;
  public avatarUrl?: string;
  public person?: Person;

  // Thuộc tính tư thế Pose API
  public currentPose: PoseType = 'walk';
  public poseOptions: PoseOptions = {};

  // Góc khớp hiện tại phục vụ blend hoạt ảnh mượt mà
  private curLeftArmRot: number = 0;
  private curRightArmRot: number = 0;
  private curLeftLegRot: number = 0;
  private curRightLegRot: number = 0;
  private curHeadRot: number = 0;
  private curBodyRot: number = 0;
  private curBodyY: number = 0;
  private curCustomScaleX: number = 1;
  private curCustomScaleY: number = 1;
  private curCustomRot: number = 0;
  private curCustomY: number = 0;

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
  public get dangleHaltWalk(): boolean {
    return this.currentPose === 'dangle';
  }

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
  public boxerDotColor?: number;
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

  public getFootY(): number {
    return this.y + 48;
  }

  public getCollarPosition(): { x: number; y: number } {
    return {
      x: this.x,
      y: this.y - 6 + (this.isControlled ? this.floatOffsetY : 0),
    };
  }

  public getGripPoint(part?: 'collar' | 'waist' | 'head'): { x: number; y: number } {
    if (part === 'waist') {
      return {
        x: this.x,
        y: this.y + 14 + (this.isControlled ? this.floatOffsetY : 0),
      };
    }
    if (part === 'head') {
      return {
        x: this.x,
        y: this.y - 18 + (this.isControlled ? this.floatOffsetY : 0),
      };
    }
    return this.getCollarPosition();
  }

  public applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void {
    const intensity = opts?.intensity ?? 1.0;
    switch (effect) {
      case 'panic':
        this.setPanic(true, opts?.direction);
        break;
      case 'lift':
        this.setFloating(-30 * intensity, (opts?.direction ?? 1) * 0.1);
        this.setPose('dangle');
        break;
      case 'float':
        this.setFloating(-20 * intensity, Math.sin(opts?.phase ?? 0) * 0.15);
        this.setPose('flail');
        break;
      case 'freeze':
        this.isPaused = true;
        this.setPose('walk');
        break;
      case 'highlight':
        this.built.bodyContainer.tint = opts?.color ?? WORLD_COLORS.butter;
        break;
      case 'shake':
        this.built.bodyContainer.x = (Math.random() - 0.5) * 8 * intensity;
        break;
      case 'wind':
        this.built.bodyContainer.skew.x = (opts?.direction ?? 1) * 0.25 * intensity;
        break;
    }
  }

  public resetActor(): void {
    this.resetPose();
  }

  /**
   * Thiết lập tư thế hoạt cảnh chuẩn hóa (Pose API theo CONTRACTS.md)
   * Các tư thế: 'walk' | 'panicRun' | 'armsUp' | 'holdSkirt' | 'coverBoxers' | 'dangle' | 'flail'
   */
  public setPose(pose: PoseType, opts?: PoseOptions): void {
    this.currentPose = pose;
    this.poseOptions = opts || {};
    if (opts?.direction !== undefined) {
      this.direction = opts.direction;
    }

    if (this.built.creature) {
      this.built.creature.setPose?.(pose, opts);
      return;
    }

    if (pose === 'panicRun') {
      this.isPanicking = true;
      this.isPaused = false;
      this.lookUpState = false;
      this.built.setArmLayers?.('back', 'front');
    } else if (pose === 'walk') {
      this.isPanicking = false;
      this.isStrugglingFloating = false;
      this.built.setArmLayers?.('back', 'front');
      if (!opts?.keepGag) {
        this.maleGagPose = null;
        this.femaleHoldingSkirt = false;
        this.neutralCatchingItem = false;
        this.setBlushVisible(false);
        this.built.bottomsContainer.visible = true;
        const bottoms = this.built.bottomsContainer;
        bottoms.scale.set(1, 1);
        bottoms.rotation = 0;
        bottoms.skew.set(0, 0);
        bottoms.position.set(0, 14);
      }
    } else if (pose === 'holdSkirt') {
      this.femaleHoldingSkirt = true;
      this.built.setArmLayers?.('back', 'front');
      this.setBlushVisible(true);
    } else if (pose === 'coverBoxers') {
      if (!this.maleGagPose) {
        this.maleGagPose = 'cover_front';
      }
      this.built.setArmLayers?.('back', 'front');
      this.setBlushVisible(true);
    } else if (pose === 'armsUp') {
      this.lookUpState = true;
      this.built.setArmLayers?.('back', 'front');
    } else if (pose === 'flail') {
      this.isStrugglingFloating = true;
      this.built.setArmLayers?.('back', 'front');
    } else if (pose === 'dangle') {
      this.isStrugglingFloating = false;
      this.built.setArmLayers?.('back', 'front');
    }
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
      this.currentPose = 'panicRun';
    } else {
      if (this.currentPose === 'panicRun') {
        this.currentPose = 'walk';
      }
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

    // Nếu là nhân vật thú Preset (bò, gà, vịt, mèo, thỏ, gấu, chó): điều phối chuyển động thú vector
    if (this.built.creature) {
      if (this.baseY === 0) {
        this.baseY = this.y;
      }
      const effectivePose: PoseType =
        this.currentPose !== 'walk'
          ? this.currentPose
          : this.isStrugglingFloating
          ? 'flail'
          : this.isPanicking
          ? 'panicRun'
          : 'walk';

      if (!this.isControlled && !this.isPanicking && effectivePose !== 'dangle') {
        const wander = Math.sin(this.walkPhase * 0.45 + this.seed) * 5.5;
        this.y = this.baseY + this.nudgeY + wander;
      }

      if (this.isPanicking && !this.isControlled) {
        this.x += this.panicDirection * this.speed * 2.8 * delta;
        this.walkPhase += 0.22 * delta;
        this.direction = this.panicDirection;
      } else if (!this.isPaused && !this.isControlled && effectivePose !== 'dangle') {
        this.x += this.direction * this.speed * delta;
        this.walkPhase += 0.08 * this.speed * delta;
      }

      if (this.direction > 0 && this.x > maxX) {
        this.x = minX;
      } else if (this.direction < 0 && this.x < minX) {
        this.x = maxX;
      }

      const c = this.built.creature;
      c.x = 0;
      c.y = 0;
      if (effectivePose === 'flail' || this.isStrugglingFloating) {
        c.playFlail(delta);
      } else if (effectivePose === 'dangle') {
        c.setPose?.('dangle');
        c.playFlail(delta * 0.35);
      } else if (effectivePose === 'panicRun') {
        c.playWalk(delta * 2.2);
      } else {
        c.playWalk(delta);
      }

      this.built.root.scale.x = this.direction * this.baseScale;
      this.built.root.scale.y = this.baseScale;
      if (this.isControlled) {
        this.built.root.y = this.floatOffsetY;
        this.built.root.rotation = this.floatRotation;
        this.built.root.scale.x = this.direction * this.baseScale * this.floatScaleX;
        this.built.root.scale.y = this.baseScale * this.floatScaleY;
      } else {
        this.built.root.y = 0;
        this.built.root.rotation = 0;
      }
      this.root.x = this.x;
      this.root.y = this.y;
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

    // Suy luận tư thế hiệu dụng
    const effectivePose: PoseType =
      this.currentPose !== 'walk'
        ? this.currentPose
        : this.isStrugglingFloating
        ? 'flail'
        : this.maleGagPose
        ? 'coverBoxers'
        : this.femaleHoldingSkirt
        ? 'holdSkirt'
        : this.isPanicking
        ? 'panicRun'
        : 'walk';

    // Di chuyển vị trí x (dangle không di chuyển trên mặt đất)
    if (this.isPanicking && !this.isControlled) {
      // Chạy nhanh gấp 2.8 lần bình thường khi hoảng loạn
      this.x += this.panicDirection * this.speed * 2.8 * delta;
      this.walkPhase += 0.22 * delta;
      this.direction = this.panicDirection;
    } else if (!this.isPaused && !this.isControlled && effectivePose !== 'dangle') {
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

    const armPhase = this.poseOptions.armPhase !== undefined ? this.poseOptions.armPhase : wp;
    const legPhase = this.poseOptions.legPhase !== undefined ? this.poseOptions.legPhase : wp;

    let targetLeftLegRot = 0;
    let targetRightLegRot = 0;
    let targetLeftArmRot = 0;
    let targetRightArmRot = 0;
    let targetHeadRot = 0;
    let targetBodyRot = 0;
    let targetBodyY = 0;
    let targetCustomScaleX = 1;
    let targetCustomScaleY = 1;
    let targetCustomRot = 0;
    let targetCustomY = 0;

    switch (effectivePose) {
      case 'panicRun':
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase * 1.5) * 1.1;
        targetRightLegRot = -Math.sin(legPhase * 1.5) * 1.1;
        targetLeftArmRot = -2.2 + Math.sin(armPhase * 1.8) * 0.7;
        targetRightArmRot = -2.2 - Math.sin(armPhase * 1.8) * 0.7;
        targetHeadRot = Math.sin(armPhase * 2.2) * 0.25;
        targetBodyRot = Math.sin(legPhase * 1.5) * 0.12;
        targetBodyY = -Math.abs(Math.sin(legPhase * 3)) * 5.8;
        targetCustomRot = Math.sin(armPhase * 2) * 0.25;
        targetCustomY = -Math.abs(Math.sin(armPhase * 3)) * 12;
        targetCustomScaleX = 1 + Math.sin(armPhase * 3) * 0.14;
        targetCustomScaleY = 1 - Math.sin(armPhase * 3) * 0.14;
        break;

      case 'armsUp':
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase) * 0.35;
        targetRightLegRot = -Math.sin(legPhase) * 0.35;
        targetLeftArmRot = -2.4 + Math.sin(armPhase * 2) * 0.35;
        targetRightArmRot = -2.4 - Math.sin(armPhase * 2) * 0.35;
        targetHeadRot = -0.38; // Ngẩng đầu nhìn lên trời
        targetBodyRot = 0;
        targetBodyY = -Math.abs(Math.sin(legPhase * 2)) * 2;
        targetCustomRot = Math.sin(armPhase * 1.5) * 0.1;
        targetCustomScaleY = 1.12;
        targetCustomScaleX = 0.92;
        targetCustomY = -Math.abs(Math.sin(armPhase * 2)) * 5;
        break;

      case 'holdSkirt':
        // NỮ: 1 tay trước thân ghì váy phía trước, 1 tay sau thân ghì váy phía sau, váy phấp phới, chân đạp
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase * 2.5) * 0.45;
        targetRightLegRot = -Math.sin(legPhase * 2.5) * 0.45;
        targetLeftArmRot = 0.85 - Math.sin(armPhase * 2) * 0.08; // 1 tay sau ghì váy phía sau (z=20)
        targetRightArmRot = -0.85 + Math.sin(armPhase * 2) * 0.08; // 1 tay trước ghì váy phía trước (z=70)
        targetHeadRot = 0.18; // E thẹn
        targetBodyRot = 0.08;
        targetBodyY = -Math.abs(Math.sin(legPhase * 2)) * 3;
        targetCustomRot = 0.06;
        targetCustomScaleX = 1.08;
        targetCustomScaleY = 0.9;
        targetCustomY = 3;
        if (this.built.bottomsContainer.visible) {
          this.built.bottomsContainer.skew.x = Math.sin(armPhase * 5) * 0.22;
          this.built.bottomsContainer.scale.y = 1 + Math.sin(armPhase * 4) * 0.14;
        }
        break;

      case 'coverBoxers':
        // NAM: 1 tay trước, 1 tay sau che quần đùi chấm bi, hơi khom người, vẻ mặt ngại ngùng
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase * 1.8) * 0.3 + 0.12;
        targetRightLegRot = -Math.sin(legPhase * 1.8) * 0.3 - 0.12;
        targetLeftArmRot = 0.95 - Math.sin(armPhase * 1.5) * 0.05; // 1 tay sau
        targetRightArmRot = -0.95 + Math.sin(armPhase * 1.5) * 0.05; // 1 tay trước
        targetHeadRot = -0.14;
        targetBodyRot = 0.24; // Hơi khom người che kín
        targetBodyY = 2;
        targetCustomRot = 0.12;
        targetCustomScaleX = 1.08;
        targetCustomScaleY = 0.92;
        targetCustomY = 2;
        break;

      case 'dangle':
        // Bị túm cổ áo/gáy, tay buông thõng, chân đung đưa lơ lửng; điểm móc là cổ áo sau gáy
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase * 0.8) * 0.28;
        targetRightLegRot = Math.sin(legPhase * 0.8 + 0.4) * 0.28;
        targetLeftArmRot = 0.14 + Math.sin(armPhase * 0.8) * 0.1; // Tay buông thõng đung đưa
        targetRightArmRot = -0.14 - Math.sin(armPhase * 0.8) * 0.1;
        targetHeadRot = 0.2;
        targetBodyRot = Math.sin(legPhase * 0.6) * 0.08;
        targetBodyY = 6;
        targetCustomRot = Math.sin(legPhase * 0.8) * 0.15;
        targetCustomY = 6;
        targetCustomScaleX = 0.96;
        targetCustomScaleY = 1.04;
        break;

      case 'flail':
        this.built.setArmLayers?.('back', 'front');
        targetLeftLegRot = Math.sin(legPhase * 2.8) * 0.92;
        targetRightLegRot = -Math.sin(legPhase * 2.8) * 0.92;
        targetLeftArmRot = -1.7 + Math.sin(armPhase * 2.2) * 0.75;
        targetRightArmRot = 1.7 + Math.sin(armPhase * 2.2 + 1) * 0.75;
        targetHeadRot = Math.sin(armPhase * 2.5) * 0.28;
        targetBodyRot = Math.sin(legPhase * 1.8) * 0.16;
        targetBodyY = Math.sin(legPhase * 2) * 5;
        targetCustomRot = Math.sin(armPhase * 3.5) * 0.22;
        targetCustomScaleX = 1 + Math.sin(armPhase * 3) * 0.14;
        targetCustomScaleY = 1 - Math.sin(armPhase * 3) * 0.14;
        targetCustomY = Math.sin(armPhase * 2) * 6;
        break;

      case 'walk':
      default:
        this.built.setArmLayers?.('back', 'front');
        if (this.isPaused) {
          targetLeftLegRot = 0;
          targetRightLegRot = 0;
          targetLeftArmRot = 0;
          targetRightArmRot = 0;
          targetHeadRot = Math.sin(wp * 2) * 0.2;
          targetBodyRot = 0;
          targetBodyY = 0;
          targetCustomRot = 0;
          targetCustomScaleX = 1;
          targetCustomScaleY = 1;
          targetCustomY = 0;
        } else {
          targetLeftLegRot = Math.sin(legPhase) * 0.48;
          targetRightLegRot = -Math.sin(legPhase) * 0.48;
          if (this.isPhoneCalling) {
            targetRightArmRot = -2.1;
            targetLeftArmRot = -Math.sin(legPhase) * 0.35;
            targetHeadRot = 0.12;
          } else {
            targetLeftArmRot = -Math.sin(armPhase) * 0.45;
            targetRightArmRot = Math.sin(armPhase) * 0.45;
            targetHeadRot = 0;
          }
          targetBodyRot = Math.sin(legPhase) * 0.055;
          targetBodyY = -Math.abs(Math.sin(legPhase * 2)) * 3.4;
          targetCustomRot = Math.sin(legPhase) * 0.12;
          targetCustomY = -Math.abs(Math.sin(legPhase * 2)) * 6.5;
          const squash = Math.sin(legPhase * 2) * 0.06;
          targetCustomScaleX = 1 + squash;
          targetCustomScaleY = 1 - squash;
        }
        break;
    }

    // Blend / Lerp mượt mà qua các frame
    const blendRate = this.poseOptions.blend !== undefined ? this.poseOptions.blend : Math.min(1, 0.32 * delta);
    this.curLeftLegRot += (targetLeftLegRot - this.curLeftLegRot) * blendRate;
    this.curRightLegRot += (targetRightLegRot - this.curRightLegRot) * blendRate;
    this.curLeftArmRot += (targetLeftArmRot - this.curLeftArmRot) * blendRate;
    this.curRightArmRot += (targetRightArmRot - this.curRightArmRot) * blendRate;
    this.curHeadRot += (targetHeadRot - this.curHeadRot) * blendRate;
    this.curBodyRot += (targetBodyRot - this.curBodyRot) * blendRate;
    this.curBodyY += (targetBodyY - this.curBodyY) * blendRate;
    this.curCustomScaleX += (targetCustomScaleX - this.curCustomScaleX) * blendRate;
    this.curCustomScaleY += (targetCustomScaleY - this.curCustomScaleY) * blendRate;
    this.curCustomRot += (targetCustomRot - this.curCustomRot) * blendRate;
    this.curCustomY += (targetCustomY - this.curCustomY) * blendRate;

    if (this.built.isCustomAvatar) {
      body.y = this.curCustomY;
      body.rotation = this.curCustomRot;
      if (!this.isControlled) {
        this.built.root.scale.x = this.direction * this.baseScale * this.curCustomScaleX;
        this.built.root.scale.y = this.baseScale * this.curCustomScaleY;
      }
    } else {
      this.built.leftLeg.rotation = this.curLeftLegRot;
      this.built.rightLeg.rotation = this.curRightLegRot;
      if (this.built.leftPantLeg) {
        this.built.leftPantLeg.rotation = this.curLeftLegRot;
      }
      if (this.built.rightPantLeg) {
        this.built.rightPantLeg.rotation = this.curRightLegRot;
      }
      this.built.leftArm.rotation = this.curLeftArmRot;
      this.built.rightArm.rotation = this.curRightArmRot;
      this.built.headContainer.rotation = this.curHeadRot;
      body.rotation = this.curBodyRot;
      body.y = this.curBodyY;
      if (!this.isControlled) {
        this.built.root.scale.x = this.direction * this.baseScale;
        this.built.root.scale.y = this.baseScale;
      }
    }

    if (this.isControlled) {
      this.built.root.y = this.floatOffsetY;
      this.built.root.rotation = this.floatRotation;
      this.built.root.scale.x = this.direction * this.baseScale * this.floatScaleX * (this.built.isCustomAvatar ? this.curCustomScaleX : 1);
      this.built.root.scale.y = this.baseScale * this.floatScaleY * (this.built.isCustomAvatar ? this.curCustomScaleY : 1);
    } else {
      this.built.root.y = 0;
      this.built.root.rotation = 0;
    }

    if (this.built.backHairContainer) {
      // Giảm độ lắc đuôi tóc sau gáy để tóc suôn mượt, không chìa sang hai bên như bờm
      this.built.backHairContainer.rotation = this.built.headContainer.rotation * 0.4;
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
   * QUY TẮC CỨNG: CHỈ NAM MỚI CÓ QUẦN DÀI TÁCH RỜI VÀ QUẦN ĐÙI CHẤM BI
   */
  public detachPants(
    colorToken?: number,
    poseVariant?: 'cover_front' | 'hunch_cover' | 'turn_sideways' | 'run_and_cover'
  ): Container | null {
    if (this.built.isCustomAvatar || this.built.config.gender !== 'nam' || !this.built.bottomsContainer.visible) {
      return null;
    }

    // Ẩn lớp quần dài trên người (cả 2 ống quần và cạp đũng)
    this.built.bottomsContainer.visible = false;

    // Gán 1 trong 4 tư thế che cuống cuồng
    const variants: ('cover_front' | 'hunch_cover' | 'turn_sideways' | 'run_and_cover')[] = [
      'cover_front',
      'hunch_cover',
      'turn_sideways',
      'run_and_cover',
    ];
    this.maleGagPose = poseVariant || variants[Math.floor(Math.random() * variants.length)]!;
    this.setPose('coverBoxers', { keepGag: true });
    this.setBlushVisible(true);

    // Bảng màu token DESIGN.md cho quần sịp chấm bi
    const tokenColors = [
      WORLD_COLORS.accentPink,
      WORLD_COLORS.mint,
      WORLD_COLORS.butter,
      WORLD_COLORS.lavender,
      WORLD_COLORS.coralHover,
      WORLD_COLORS.accentLotus,
      WORLD_COLORS.dangerSoft,
      WORLD_COLORS.textSubtle,
    ];
    const chosenColor = colorToken !== undefined ? colorToken : tokenColors[Math.abs(this.seed) % tokenColors.length]!;
    this.boxerDotColor = chosenColor;

    // Vẽ lại quần đùi chấm bi với màu token được chỉ định
    const underwearGraphics = this.built.underwearContainer.children[0] as Graphics | undefined;
    if (underwearGraphics) {
      const strokeThick = { width: 2.5, color: WORLD_COLORS.strokePlum };
      const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };
      underwearGraphics.clear();
      underwearGraphics
        .roundRect(-11, 0, 22, 14, 5)
        .fill(WORLD_COLORS.bgCream)
        .stroke(strokeThick);
      underwearGraphics.moveTo(0, 3).lineTo(0, 14).stroke(strokeThin);
      // Chấm bi màu token độc nhất cho nhân vật này trong lượt
      underwearGraphics.circle(-5, 4, 1.8).fill(chosenColor);
      underwearGraphics.circle(5, 4, 1.8).fill(chosenColor);
      underwearGraphics.circle(0, 8, 1.8).fill(chosenColor);
      underwearGraphics.circle(-6, 11, 1.8).fill(chosenColor);
      underwearGraphics.circle(6, 11, 1.8).fill(chosenColor);
    }

    // Tạo chiếc quần bay tách rời có 2 ống quần và cạp đũng rõ ràng
    const flyingPants = new Container();
    const g = new Graphics();
    g.roundRect(-11, 0, 22, 9, 3)
      .fill(this.built.config.bottomColor)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
    g.moveTo(0, 1).lineTo(0, 9).stroke({ width: 2, color: WORLD_COLORS.strokePlum });

    const legLen = this.built.config.bottomType === 'shorts' ? 10 : 20;
    g.roundRect(-10.5, 9, 9, legLen, 3)
      .fill(this.built.config.bottomColor)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });
    g.roundRect(1.5, 9, 9, legLen, 3)
      .fill(this.built.config.bottomColor)
      .stroke({ width: 2.5, color: WORLD_COLORS.strokePlum });

    flyingPants.addChild(g);
    flyingPants.position.set(this.root.x, this.root.y + 16);
    return flyingPants;
  }

  /**
   * Gag nữ: Váy bị gió hất với 6 biến thể khác nhau
   * QUY TẮC CỨNG: CHỈ NỮ MẶC VÁY (luôn có quần bí bên trong, KHÔNG BAO GIỜ bị mất váy để lộ quần đùi)
   */
  public applySkirtGag(variant: string, time: number): void {
    if (this.built.isCustomAvatar || this.built.config.gender !== 'nu' || this.built.config.bottomType !== 'skirt') {
      return;
    }
    this.setPose('holdSkirt', { keepGag: true });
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
    this.currentPose = 'walk';
    this.poseOptions = {};
    this.setBlushVisible(false);

    this.floatOffsetY = 0;
    this.floatRotation = 0;
    this.floatScaleX = 1;
    this.floatScaleY = 1;

    this.curLeftArmRot = 0;
    this.curRightArmRot = 0;
    this.curLeftLegRot = 0;
    this.curRightLegRot = 0;
    this.curHeadRot = 0;
    this.curBodyRot = 0;
    this.curBodyY = 0;
    this.curCustomScaleX = 1;
    this.curCustomScaleY = 1;
    this.curCustomRot = 0;
    this.curCustomY = 0;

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
    bottoms.visible = true;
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

/**
 * Hàm tiện ích thiết lập tư thế chuẩn hóa theo Hợp đồng Pose API (CONTRACTS.md)
 */
export function setPose(person: PersonSprite, pose: PoseType, opts?: PoseOptions): void {
  person.setPose(pose, opts);
}
