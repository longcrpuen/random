import { Container, Graphics } from 'pixi.js';
import type { Person } from '../core/types';
import {
  buildCharacter,
  generateRandomVisualConfig,
  drawSyncedPolkaDotShorts,
  getPresetById,
  type BuiltCharacter,
  CHARACTER_Z_LAYERS,
  PERSON_LAYERS,
  HIP_Y,
  LEG_Y,
  ARM_Y,
  HEAD_Y,
} from './character-builder';
import { NameBubble } from './name-bubble';
import { WORLD_COLORS, type Personality, type GroundEntityContainer } from './types';
import type { Actor, ActorKind, ActorEffectName, ActorEffectOptions } from './character/creature';
import { StyleKit } from './style/stylekit';
import {
  type PoseType,
  type PoseOptions,
  type ActorScaleSetting,
  type RigBoneAngles,
  solvePoseAngles,
  getActorScaleFactor,
} from './character/rig';
import { updateLocomotion, getActorFacing } from './locomotion';
import { stage } from './stage';
import { CANVAS_LAYERS } from '../core/layer-registry';

export type { PoseType, PoseOptions, ActorScaleSetting, RigBoneAngles };

export class PersonSprite implements Actor {
  public root: Container;
  public id: string;
  public kind: ActorKind = 'person';
  public name: string;
  public isFiller: boolean;
  public bubble: NameBubble | null = null;
  public get nameBubble(): NameBubble | null {
    return this.bubble;
  }
  public built: BuiltCharacter;
  public avatarUrl?: string;
  public person?: Person;

  // Thuộc tính tư thế Pose API & Khóa tư thế (Locked Pose)
  public currentPose: PoseType = 'walk';
  public poseOptions: PoseOptions = {};
  public isPoseLocked: boolean = false;
  public lockTimer: number = 0;

  // Thuộc tính tỉ lệ nhân vật (Actor Scale: 1.0 / 1.35 mặc định / 1.7)
  public actorScaleMultiplier: number = 1.0;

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

  // Thuộc tính diễn hoạt phản trọng lực / bị bắt
  public static topmostCapturedNameLayer: Container | null = null;
  public isControlled: boolean = false;
  public isCaptured: boolean = false;
  public isControlledByMode: boolean = false;
  public lookUpState: boolean = false;
  public floatOffsetY: number = 0;
  public floatRotation: number = 0;
  public floatScaleX: number = 1;
  public floatScaleY: number = 1;
  public get dangleHaltWalk(): boolean {
    return this.currentPose === 'dangle';
  }

  private walkPhase: number = 0;
  private animPhase: number = 0;
  private panicFlipTimer: number = 1.2;
  private pauseTimer: number = 0;
  private isPaused: boolean = false;
  /** AUDIT-27: tốc độ đi bộ mặc định theo personality, dùng để khôi phục sau mỗi lượt */
  private defaultSpeed: number = 1.0;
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
    this.avatarUrl = personData?.customAvatar || personData?.avatar || personData?.avatarUrl;
    if (!this.avatarUrl && personData?.presetId && personData.presetId !== 'default') {
      const preset = getPresetById(personData.presetId);
      if (preset) {
        this.avatarUrl = preset.previewSvg;
      }
    }
    if (personData && !isFiller) {
      this.person = personData as Person;
      Object.defineProperty(this.person, '__sprite', {
        value: this,
        writable: true,
        configurable: true,
        enumerable: false,
      });
    }

    // Thiết lập tỉ lệ diễn viên (Actor Scale) mặc định là 1.0, hỗ trợ setActorScale() khi cần
    this.actorScaleMultiplier = 1.0;

    // Thiết lập đường chân (foot point) phục vụ sắp xếp độ sâu chính xác (Z-order)
    const entity = this.root as unknown as GroundEntityContainer;
    entity.getFootY = () => this.getFootY();
    entity.entityType = 'person';
    entity.isPet = false;
    entity.personSprite = this;

    const gender = personData?.gender || (seed % 2 === 0 ? 'nu' : 'nam');
    const visualConfig = generateRandomVisualConfig(gender, seed);
    this.built = buildCharacter(visualConfig, this.avatarUrl, this.actorScaleMultiplier);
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

    // 4Z-09: Khởi tạo hiển thị điện thoại ban đầu theo isPhoneCalling
    if (this.built?.phoneGfx) {
      this.built.phoneGfx.visible = this.isPhoneCalling && !this.built.isCustomAvatar;
    }
  }

  public getEffectiveScaleY(): number {
    return this.baseScale * this.actorScaleMultiplier;
  }

  public getFootY(): number {
    return this.y + 48 * this.getEffectiveScaleY();
  }

  /**
   * 4O-01: Trả về tọa độ (x, y) thực tế của bàn chân nhân vật sau khi đã tính cả
   * tọa độ container gốc (this.root.x, this.root.y) LẪN độ dời bay lơ lửng (this.built.root.y / this.floatOffsetY).
   * Dùng hàm này cho mọi hiệu ứng bệ đứng, vòng xoáy dưới chân và ký hiệu toán học TOKT!
   */
  public getVisualFootPosition(): { x: number; y: number } {
    const rx = typeof this.root?.x === 'number' ? this.root.x : this.x;
    const ry = typeof this.root?.y === 'number' ? this.root.y : this.y;
    const innerOffsetX = typeof this.built?.root?.x === 'number' ? this.built.root.x : 0;
    const innerOffsetY =
      typeof this.built?.root?.y === 'number' && this.built.root.y !== 0
        ? this.built.root.y
        : (this.floatOffsetY ?? 0);

    return {
      x: rx + innerOffsetX,
      y: ry + innerOffsetY + 48 * this.getEffectiveScaleY(),
    };
  }

  /**
   * 4Q-01: Trả về tọa độ (x, y) của ĐỈNH ĐẦU / ĐỈNH TÓC nhân vật trong không gian parent container,
   * đã tính đầy đủ cả độ lệch bay lơ lửng (built.root.y / floatOffsetY) và hệ số phóng đại (baseScale * actorScaleMultiplier).
   * Giúp đặt bảng tên WinnerNamePill cao hẳn lên trên đầu, KHÔNG BAO GIỜ che mất đầu hay mặt nhân vật!
   */
  public getVisualHeadTopPosition(): { x: number; y: number } {
    const rx = typeof this.root?.x === 'number' ? this.root.x : this.x;
    const ry = typeof this.root?.y === 'number' ? this.root.y : this.y;
    const innerOffsetX = typeof this.built?.root?.x === 'number' ? this.built.root.x : 0;
    const innerOffsetY =
      typeof this.built?.root?.y === 'number' && this.built.root.y !== 0
        ? this.built.root.y
        : (this.floatOffsetY ?? 0);

    const totalScale = Math.max(1, (this.baseScale ?? 1) * (this.actorScaleMultiplier ?? 1.35));
    // Nếu là skin ảnh custom (khung 82x82 đặt đáy ở y=44 -> đỉnh ảnh ở y = -38 * totalScale):
    // Nếu là nhân vật Chibi (HEAD_Y = -26, vòm tóc lên tới y = -44 -> nhân totalScale 1.35x là ~ -60px):
    const localHeadTopY = this.built?.customRig
      ? -46 * totalScale
      : -48 * totalScale;

    return {
      x: rx + innerOffsetX,
      y: ry + innerOffsetY + localHeadTopY,
    };
  }

  public getFloatingOffsetY(): number {
    return this.floatOffsetY;
  }

  public setActorScale(scale: ActorScaleSetting | number): void {
    this.actorScaleMultiplier = getActorScaleFactor(scale);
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
        this.built.bodyContainer.rotation = (opts?.direction ?? 1) * 0.08 * intensity;
        this.built.bodyContainer.skew.set(0, 0);
        break;
    }
  }

  public resetActor(): void {
    this.isCaptured = false;
    this.resetPose();
  }

  public triggerCaptureNameZoom(durationMs: number = 1600): void {
    this.isCaptured = true;
    this.root.zIndex = CANVAS_LAYERS.CAPTURED_NAME_ZOOM_SPRITE;
    if (this.bubble) {
      this.bubble.root.zIndex = CANVAS_LAYERS.CAPTURED_NAME_ZOOM_BUBBLE;
      this.bubble.triggerCaptureNameZoom(durationMs);
    }
  }

  public isBottomsStripped: boolean = false;

  public syncBottomsVisibility(): void {
    if (!this.built || this.built.isCustomAvatar) return;
    const isMale = this.built.config.gender === 'nam';
    if (this.isBottomsStripped) {
      if (isMale) {
        if (this.built.bottomsContainer) this.built.bottomsContainer.visible = false;
        if (this.built.leftPantLeg) this.built.leftPantLeg.visible = false;
        if (this.built.rightPantLeg) this.built.rightPantLeg.visible = false;
        if (this.built.leftPantSleeve) this.built.leftPantSleeve.visible = false;
        if (this.built.rightPantSleeve) this.built.rightPantSleeve.visible = false;
        if (this.built.shirtHemContainer) this.built.shirtHemContainer.visible = false;
        if (this.built.underwearContainer) this.built.underwearContainer.visible = true;
      } else if (this.built.config.gender === 'nu') {
        // 4G-04: VÁY NGOÀI BỊ HÚT BAY LÊN KHÔNG TRUNG (skirt.visible = false)!
        // Tuyệt đối không để váy thành layer phía sau 2 chân!
        if (this.built.bottomsContainer) this.built.bottomsContainer.visible = false;
        if (this.built.underwearContainer) this.built.underwearContainer.visible = true;
      }
    } else {
      if (this.built.bottomsContainer) this.built.bottomsContainer.visible = true;
      if (this.built.leftPantLeg) this.built.leftPantLeg.visible = true;
      if (this.built.rightPantLeg) this.built.rightPantLeg.visible = true;
      if (this.built.leftPantSleeve) this.built.leftPantSleeve.visible = true;
      if (this.built.rightPantSleeve) this.built.rightPantSleeve.visible = true;
      if (this.built.shirtHemContainer) this.built.shirtHemContainer.visible = true;
      if (this.built.underwearContainer) this.built.underwearContainer.visible = false;
    }
  }

  public stripOuterBottomsForRound(): void {
    this.isBottomsStripped = true;
    this.syncBottomsVisibility();
  }

  public restoreOuterBottomsAfterRound(): void {
    this.isBottomsStripped = false;
    this.syncBottomsVisibility();
  }

  public setLevitationOffset(offsetY: number): void {
    this.floatOffsetY = offsetY;
    if (this.built?.root) {
      this.built.root.y = offsetY;
    }
  }

  public updateDynamicPoseAnimation(dt: number): void {
    if (!this.alive) return;
    this.animPhase += 0.08 * dt;

    if (this.built?.creature) {
      const c = this.built.creature;
      c.setPose?.(this.currentPose, this.poseOptions);
      if (this.currentPose === 'panicRun' || this.isPanicking) {
        c.playPanic?.(dt);
      } else if (this.currentPose === 'flail' || this.currentPose === 'swim' || this.isStrugglingFloating) {
        c.playFlail?.(dt);
      } else if (this.currentPose === 'coverBoxers' || this.currentPose === 'holdSkirt') {
        c.playPanic?.(dt * 0.4);
      } else if (this.currentPose === 'dangle') {
        c.playFlail?.(dt * 0.35);
      } else {
        c.playWalk?.(dt);
      }
      return;
    }

    const dynamicPhase = this.walkPhase + this.animPhase;
    let armPhase = this.poseOptions.armPhase !== undefined ? this.poseOptions.armPhase : dynamicPhase;
    let legPhase = this.poseOptions.legPhase !== undefined ? this.poseOptions.legPhase : dynamicPhase;

    if (this.currentPose === 'flail' || this.currentPose === 'ufoMaleFlail' || this.isStrugglingFloating) {
      armPhase = this.animPhase * 2.4;
      legPhase = this.animPhase * 2.6;
    } else if (this.currentPose === 'ufoFemaleCover' || this.currentPose === 'holdSkirt' || this.femaleHoldingSkirt) {
      armPhase = this.animPhase * 2.0;
      legPhase = this.animPhase * 2.2;
    }

    const dir = (this.direction >= 0 ? 1 : -1) as 1 | -1;
    const angles = solvePoseAngles(this.currentPose, {
      phase: dynamicPhase,
      armPhase,
      legPhase,
      isPanicking: this.isPanicking,
      isPaused: this.isPaused,
      isPhoneCalling: this.isPhoneCalling,
      direction: dir,
    });

    if (this.built?.bodyContainer) {
      this.built.leftArm.rotation = angles.leftArmRot;
      this.built.rightArm.rotation = angles.rightArmRot;
      if (this.built.leftForearm) {
        this.built.leftForearm.rotation = angles.leftForearmRot ?? 0;
      }
      if (this.built.rightForearm) {
        this.built.rightForearm.rotation = angles.rightForearmRot ?? 0;
      }
      if (this.built.phoneGfx) {
        const phoneVisible = (angles.renderPhone ?? false) && !this.built.isCustomAvatar;
        this.built.phoneGfx.visible = phoneVisible;
        if (phoneVisible) {
          this.built.rightArm.zIndex = 95;
          this.built.bodyContainer.sortableChildren = true;
        } else {
          this.built.rightArm.zIndex = angles.armLayerRight === 'front' ? 70 : 20;
        }
      }
      this.built.leftLeg.rotation = angles.leftLegRot;
      this.built.rightLeg.rotation = angles.rightLegRot;
      if (this.built.leftPantLeg) {
        this.built.leftPantLeg.rotation = angles.leftLegRot;
        this.built.leftPantLeg.scale.y = angles.leftLegScaleY * angles.pantLegStretch;
      }
      if (this.built.rightPantLeg) {
        this.built.rightPantLeg.rotation = angles.rightLegRot;
        this.built.rightPantLeg.scale.y = angles.rightLegScaleY * angles.pantLegStretch;
      }
      if (this.built.bottomsContainer.visible) {
        this.built.bottomsContainer.rotation = angles.skirtSway;
        this.built.bottomsContainer.skew.x = angles.skirtSkew;
        this.built.bottomsContainer.scale.y = angles.skirtScaleY;
      }
      this.built.headContainer.rotation = angles.headRot;
      this.built.bodyContainer.rotation = angles.bodyRot;
      this.built.bodyContainer.y = angles.bodyY;
      this.built.setArmLayers?.(angles.armLayerLeft, angles.armLayerRight);
      this.updateDirectionLayers();
    }
  }

  public markCapturedByMode(captured: boolean): void {
    this.isCaptured = captured;
    this.isControlledByMode = captured;
    this.isControlled = captured;
    if (captured) {
      this.isPanicking = false;
      this.speed = 0;
      this.floatOffsetY = 0;
      this.floatRotation = 0;
      // 4F-09: BẮT BUỘC TẮT NGAY LẬP TỨC Ô TÊN NHỎ GỐC (nameBubble) VÀ BONG BÓNG THOẠI:
      if (this.bubble) {
        this.bubble.setVisible(false);
        this.bubble.root.visible = false;
        this.bubble.root.renderable = false;
        this.bubble.root.alpha = 0;
      }
      this.clearSpeechBubble?.();
    } else {
      if (this.bubble) {
        this.bubble.root.renderable = true;
        this.bubble.setVisible(true);
        this.bubble.root.visible = true;
        this.bubble.root.alpha = 1;
      }
    }
  }

  public isSpeechBlocked = false;

  public clearSpeechBubble(): void {
    if (this.bubble) {
      this.bubble.restoreName();
      this.bubble.setVisible(false);
      this.bubble.root.visible = false;
    }
  }

  public revealAsCapturedWinner(_scale = 1.65): void {
    this.markCapturedByMode(true);
    // 4E-09: Giữ nguyên kích cỡ nhân vật bình thường 1.0x (không phóng to 1.35x hay 1.7x)
    this.root.scale.set(1, 1);

    // 4K-10: Đảm bảo nhân vật thắng cuộc giữ màu tự nhiên sáng rõ, không bị ám vàng
    this.root.tint = 0xffffff;
    if (this.built?.bodyContainer) {
      this.built.bodyContainer.tint = 0xffffff;
    }

    // 4E-09: Xóa và chặn câu thoại (quip/speech), CHỈ hiển thị Tên phóng to
    this.clearSpeechBubble();
    this.isSpeechBlocked = true;

    // 4F-09: TẮT HOÀN TOÀN BẢNG TÊN NHỎ GỐC (renderable = false) ĐỂ KHÔNG BAO GIỜ HIỆN 2 BẢNG TÊN TRÊN CANVAS
    if (this.bubble) {
      this.bubble.root.scale.set(_scale, _scale);
      this.bubble.root.zIndex = CANVAS_LAYERS.WINNER_NAME_REVEAL;
      this.bubble.root.visible = true;
      this.bubble.root.alpha = 1.0;
      this.bubble.root.renderable = false; // Ngăn chặn hoàn toàn việc vẽ đè ô tên nhỏ lên canvas
    }

    // 4E-07, 4E-10 & 4F-09: CHỈ HIỂN THỊ DUY NHẤT 1 Ô TÊN TO (WinnerNamePill) TRÊN topmostWinnerNameHUD
    this.root.zIndex = CANVAS_LAYERS.MODE_CHOSEN_SPRITES;
    stage.showWinnerNamePill(this);
    stage.syncWinnerNamePillPosition(this);
  }

  public hideCapturedWinnerName(): void {
    stage.hideWinnerNamePill(this.person?.id || this.id);
    if (this.bubble) {
      this.bubble.setVisible(false);
      this.bubble.root.visible = false;
      this.bubble.root.renderable = false;
      this.bubble.root.alpha = 0;
    }
  }

  public clearClothingGag(): void {
    this.maleGagPose = null;
    this.femaleHoldingSkirt = false;
    this.neutralCatchingItem = false;
    this.setBlushVisible(false);
  }

  public setFloatingOffset(_x: number, y: number, sx: number = 1, sy: number = sx): void {
    this.floatOffsetY = y;
    this.floatRotation = 0;
    this.floatScaleX = sx;
    this.floatScaleY = sy;
    if (this.built?.root) {
      this.built.root.y = y;
    }
  }

  /**
   * 4R-03: Khôi phục toàn vẹn 100% trạng thái của PersonSprite trong khối `finally` của mọi Mode.
   * Đảm bảo khi `removeAfterPick === false`, các nhân vật vừa trúng giải hoặc vừa hoảng loạn
   * sẽ lập tức quay lại đi bộ bình thường trên vỉa hè, hiển thị rõ ràng, mặc lại đủ trang phục và phát thoại bình thường!
   */
  public hardResetToIdle(): void {
    this.isCaptured = false;
    this.isControlledByMode = false;
    this.isControlled = false;
    this.isPanicking = false;
    this.isStrugglingFloating = false;
    this.isSpeechBlocked = false;
    this.isPaused = false;
    this.calmingRunTimer = 0;
    this.speed = this.defaultSpeed;
    this.baseY = this.y;

    this.setFloatingOffset(0, 0, 1, 1);
    // AUDIT-27: mặc lại quần/váy TRƯỚC khi clearPose (clearPose -> resetPose đọc trạng thái bottoms)
    this.restoreOuterBottomsAfterRound();
    this.unlockPose();
    this.clearPose();
    this.clearClothingGag();

    // Giữ nguyên visible theo alive (không làm hiện lại người đã loại)
    this.root.visible = this.alive;
    this.root.alpha = 1;
    this.root.rotation = 0;
    this.root.scale.set(1, 1);
    this.root.tint = 0xffffff;
    if (this.built?.bodyContainer) {
      this.built.bodyContainer.tint = 0xffffff;
    }

    if (this.built?.root) {
      this.built.root.y = 0;
      this.built.root.rotation = 0;
    }
  }

  public resetAfterRoundCleanup(restorePos?: { x: number; y: number }): void {
    this.hardResetToIdle();

    if (this.nameBubble) {
      this.nameBubble.setHighlightedWinnerStyle(false);
      this.nameBubble.restoreName();
      this.nameBubble.root.renderable = true;
      this.nameBubble.root.visible = this.alive;
      this.nameBubble.root.alpha = 1;
      this.nameBubble.root.scale.set(1, 1);
      this.nameBubble.setVisible(this.alive);
    }

    stage.hideWinnerNamePill(this.person?.id || this.id);

    if (restorePos && Number.isFinite(restorePos.x) && Number.isFinite(restorePos.y)) {
      this.x = Math.max(60, Math.min(1860, restorePos.x));
      this.y = Math.max(296, Math.min(784, restorePos.y));
    } else {
      this.x = Math.max(60, Math.min(1860, Number.isFinite(this.x) ? this.x : 960));
      this.y = Math.max(296, Math.min(784, Number.isFinite(this.y) ? this.y : 520));
    }

    this.baseY = this.y;
    this.root.position.set(this.x, this.y);
    if (this.speed < 0.05) {
      this.speed = 0.45;
    }
  }

  public syncTopmostCapturedNamePosition(): void {
    stage.syncWinnerNamePillPosition(this);
    // 4F-09: Đảm bảo ô tên nhỏ gốc không bao giờ tự bật lại khi isCaptured === true
    if (this.isCaptured && this.bubble) {
      this.bubble.setVisible(false);
      this.bubble.root.visible = false;
      this.bubble.root.renderable = false;
    }
  }

  /**
   * Thiết lập tư thế hoạt cảnh chuẩn hóa (Pose API theo CONTRACTS.md)
   * Các tư thế: 'walk' | 'panicRun' | 'armsUp' | 'holdSkirt' | 'coverBoxers' | 'dangle' | 'flail'
   * Hỗ trợ options.lock: Khóa tư thế tuyệt đối, không bị walk cycle hay steering ghi đè cho tới khi clearPose.
   */
  public setPose(pose: PoseType, opts?: PoseOptions & { lock?: boolean; duration?: number; force?: boolean }): void {
    if (this.isPoseLocked && !opts?.force && !opts?.lock) {
      return;
    }

    if (opts?.lock) {
      this.isPoseLocked = true;
      this.lockTimer = opts.duration ? opts.duration * 1000 : 0;
    }

    this.currentPose = pose;
    this.poseOptions = opts || {};
    if (pose !== 'panicRun') {
      this.isPanicking = false;
    }
    if (pose !== 'flail') {
      this.isStrugglingFloating = false;
    }
    if (pose !== 'holdSkirt') {
      this.femaleHoldingSkirt = false;
    }
    if (pose !== 'coverBoxers' && !opts?.keepGag) {
      this.maleGagPose = null;
    }
    if (opts?.direction !== undefined) {
      this.direction = opts.direction;
    }

    if (this.built.creature) {
      this.built.creature.setPose?.(pose, opts);
      if (pose === 'walk') {
        this.built.creature.resetPose?.();
      }
      return;
    }

    if (this.built.customRig && pose === 'walk') {
      this.built.customRig.resetPose();
    }

    if (pose === 'panicRun') {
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
        bottoms.position.set(0, 0);
        if (this.built.leftForearm) this.built.leftForearm.rotation = 0;
        if (this.built.rightForearm) this.built.rightForearm.rotation = 0;
        if (this.built.phoneGfx) this.built.phoneGfx.visible = this.isPhoneCalling && !this.built.isCustomAvatar;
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
      if (this.built.underwearContainer) {
        this.built.underwearContainer.zIndex = 65;
        if (this.built.leftLeg) this.built.leftLeg.zIndex = PERSON_LAYERS.FAR_LEG;
        if (this.built.rightLeg) this.built.rightLeg.zIndex = PERSON_LAYERS.FAR_LEG;
        this.built.bodyContainer.sortChildren();
      }
    } else if (pose === 'armsUp') {
      this.lookUpState = true;
      this.built.setArmLayers?.('back', 'front');
    } else if (pose === 'flail' || pose === 'ufoMaleFlail') {
      this.isStrugglingFloating = true;
      this.built.setArmLayers?.('front', 'front');
    } else if (pose === 'ufoFemaleCover') {
      this.femaleHoldingSkirt = true;
      this.built.setArmLayers?.('front', 'front');
      this.setBlushVisible(true);
    } else if (pose === 'dangle') {
      this.isStrugglingFloating = false;
      this.built.setArmLayers?.('back', 'front');
    } else if (pose === 'lookUp') {
      this.lookUpState = true;
      this.isControlled = true;
      this.isPanicking = false;
      this.built.setArmLayers?.('back', 'front');
    }
  }

  public unlockPose(): void {
    this.isPoseLocked = false;
    this.lockTimer = 0;
  }

  public clearPose(): void {
    this.isPoseLocked = false;
    this.lockTimer = 0;
    this.resetPose();
  }

  /**
   * Bật chế độ chạy hoảng loạn (tốc độ cao, tay vung la hét, hướng chạy ngẫu nhiên)
   */
  public setPanic(enable: boolean, direction?: number): void {
    if (this.isPoseLocked) return;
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

    this.defaultSpeed = this.speed;
    this.walkPhase = (seed * 1.7) % (Math.PI * 2);
    this.animPhase = (seed * 2.3) % (Math.PI * 2);
    this.panicFlipTimer = 1.2 + ((seed * 19) % 100) / 100;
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

    this.built = buildCharacter(this.built.config, avatarUrl, this.actorScaleMultiplier);
    this.root.addChild(this.built.root);
    if (!this.built.isCustomAvatar) {
      this.initBlush();
    }
  }

  public isSleeping: boolean = false;

  /**
   * Ngủ actor ngoài màn hình (sleep offscreen actors - Mục 5.3):
   * Chỉ cập nhật tọa độ di chuyển cơ bản để duy trì vòng tuần tra/quay đầu khi chạm biên,
   * bỏ qua toàn bộ tính toán khung xương/limb/mắt/avatar tốn kém CPU.
   */
  public sleepUpdate(delta: number, minX: number = -80, maxX: number = 2000): void {
    if (!this.alive) return;
    // 4U-02: Kẹp delta tối đa 2.5 cho vật lý di chuyển để chống phóng ra ngoài biên khi unthrottle tab
    const moveDelta = Number.isFinite(delta) ? Math.min(Math.max(0.01, delta), 2.5) : 1.0;
    this.isSleeping = true;

    if (!this.isControlled && !this.isPaused) {
      const vx = (this.isPanicking ? this.panicDirection * 2.8 : this.direction) * this.speed;
      this.x += vx * moveDelta;
      if (this.direction > 0 && this.x >= maxX) {
        this.direction = -1;
      } else if (this.direction < 0 && this.x <= minX) {
        this.direction = 1;
      }
      this.root.x = this.x;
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
    // 4U-02: Kẹp delta vật lý tối đa 2.5 để chống dịch chuyển tức thời khi unthrottle tab
    const moveDelta = Number.isFinite(delta) ? Math.min(Math.max(0.01, delta), 2.5) : 1.0;
    delta = Number.isFinite(delta) ? Math.max(0.01, delta) : 1.0;
    this.isSleeping = false;

    // 4F-09: Khi nhân vật bị bắt (isCaptured = true), chặn tuyệt đối vẽ bubble nhỏ
    if (this.isCaptured && this.bubble) {
      this.bubble.root.renderable = false;
      this.bubble.root.visible = false;
    }

    // 4N-01: Chốt chặn bất khả xâm phạm ở đầu hàm update:
    // Ngăn chặn tuyệt đối việc nhân vật bị giật/nháy giữa vị trí trên không (hoverY) và vị trí đi bộ dưới đất (groundY)!
    if (this.isCaptured || this.isControlledByMode || this.isControlled) {
      if (this.built.creature) {
        const c = this.built.creature;
        c.x = 0;
        c.y = 0;
        const effectivePose: PoseType =
          this.isCaptured && this.currentPose === 'walk'
            ? 'flail'
            : this.currentPose;
        if (effectivePose === 'dangle') {
          c.setPose?.('dangle');
          c.playFlail(delta * 0.35);
        } else if (effectivePose === 'coverBoxers' || effectivePose === 'holdSkirt') {
          c.setPose?.(effectivePose);
          c.playPanic(delta * 0.4);
        } else if (effectivePose === 'panicRun') {
          c.setPose?.('panicRun');
          c.playPanic(delta);
        } else if (effectivePose === 'walk') {
          c.setPose?.('walk');
          c.playWalk(delta);
        } else {
          c.setPose?.(effectivePose);
          c.playFlail(delta);
        }
      } else if (this.built.customRig) {
        // AUDIT-25: sửa lỗi gõ nhầm tên rig thành customRig (nhân vật ảnh tự tải)
        const rigPose = this.currentPose;
        if (rigPose === 'dangle') {
          this.built.customRig.playDangle(delta);
        } else {
          this.built.customRig.playFlail(delta);
        }
      } else {
        this.updateDynamicPoseAnimation(delta);
      }
      // AUDIT-25: nhánh return sớm vẫn phải áp dụng floating / landingBounce
      this.applyFloatTransform();
      this.syncTopmostCapturedNamePosition();
      return; // BẮT BUỘC RETURN NGAY LẬP TỨC!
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

      let vx = 0;
      if (this.isPanicking && !this.isControlled) {
        const pad = 40;
        const safeMinX = minX + pad;
        const safeMaxX = maxX - pad;
        if (this.x <= safeMinX && this.panicDirection < 0) {
          this.panicDirection = 1;
        } else if (this.x >= safeMaxX && this.panicDirection > 0) {
          this.panicDirection = -1;
        }
        vx = this.panicDirection * this.speed * 2.8;
        this.x += vx * moveDelta;
        this.direction = this.panicDirection;
      } else if (!this.isPaused && !this.isControlled && effectivePose !== 'dangle') {
        vx = this.direction * this.speed;
        this.x += vx * moveDelta;
      }

      const loco = updateLocomotion(
        { direction: this.direction as 1 | -1, walkPhase: this.walkPhase, bodyLean: 0 },
        vx,
        delta,
        { defaultFacing: 'left', stepFrequency: 0.08 }
      );
      this.direction = loco.direction;
      this.walkPhase = loco.walkPhase;

      if (this.direction > 0 && this.x > maxX) {
        this.x = minX;
      } else if (this.direction < 0 && this.x < minX) {
        this.x = maxX;
      }

      const c = this.built.creature;
      c.x = 0;
      c.y = 0;
      if (effectivePose === 'panicRun' || this.isPanicking) {
        if (c.playPanic) {
          c.playPanic(delta);
        } else {
          c.playWalk(delta * 2.2);
        }
      } else {
        c.playWalk(delta);
      }

      const creatureScaleX = loco.scaleXMultiplier * this.baseScale * this.actorScaleMultiplier;
      this.built.root.scale.x = creatureScaleX;
      this.built.root.scale.y = this.baseScale * this.actorScaleMultiplier;
      this.built.root.y = 0;
      this.built.root.rotation = 0;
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

    // Xử lý đếm ngược thời gian khóa tư thế nếu có duration
    if (this.isPoseLocked && this.lockTimer > 0) {
      this.lockTimer -= delta * 16.666;
      if (this.lockTimer <= 0) {
        this.isPoseLocked = false;
        this.lockTimer = 0;
      }
    }

    // Suy luận tư thế hiệu dụng: Nếu bị khóa (lock) thì TUYỆT ĐỐI không bị walk cycle hay steering ghi đè
    const effectivePose: PoseType = this.isPoseLocked
      ? this.currentPose
      : this.currentPose !== 'walk'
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
    let vx = 0;
    if (this.isPanicking && !this.isControlled) {
      const pad = 40;
      const safeMinX = minX + pad;
      const safeMaxX = maxX - pad;

      this.panicFlipTimer -= 0.016 * delta;
      if (this.panicFlipTimer <= 0) {
        this.panicDirection = this.panicDirection > 0 ? -1 : 1;
        this.panicFlipTimer = 1.2 + Math.random() * 1.0;
      }

      if (this.x <= safeMinX && this.panicDirection < 0) {
        this.panicDirection = 1;
        this.panicFlipTimer = 1.2 + Math.random() * 1.0;
      } else if (this.x >= safeMaxX && this.panicDirection > 0) {
        this.panicDirection = -1;
        this.panicFlipTimer = 1.2 + Math.random() * 1.0;
      }

      // Chạy nhanh gấp 2.8 lần bình thường khi hoảng loạn
      vx = this.panicDirection * this.speed * 2.8;
      this.x += vx * moveDelta;
      this.direction = this.panicDirection;
    } else if (!this.isPaused && !this.isControlled && effectivePose !== 'dangle') {
      vx = this.direction * this.speed;
      this.x += vx * moveDelta;
    }

    const loco = updateLocomotion(
      { direction: this.direction as 1 | -1, walkPhase: this.walkPhase, bodyLean: 0 },
      vx,
      delta,
      { defaultFacing: 'right', stepFrequency: this.isPanicking ? 0.08 : 0.07 }
    );
    this.direction = loco.direction;
    this.walkPhase = loco.walkPhase;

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

    this.animPhase += 0.08 * delta;

    const isDynamicNonWalk = effectivePose !== 'walk';
    const dynamicPhase = isDynamicNonWalk ? (this.walkPhase + this.animPhase) : this.walkPhase;

    let armPhase = this.poseOptions.armPhase !== undefined ? this.poseOptions.armPhase : dynamicPhase;
    let legPhase = this.poseOptions.legPhase !== undefined ? this.poseOptions.legPhase : dynamicPhase;

    if (effectivePose === 'flail' || this.isStrugglingFloating) {
      armPhase = this.animPhase * 2.2;
      legPhase = this.animPhase * 2.5;
    } else if (effectivePose === 'holdSkirt' || effectivePose === 'coverBoxers') {
      armPhase = this.animPhase * 1.5;
      legPhase = this.animPhase * 1.6;
    } else if (effectivePose === 'swim') {
      armPhase = this.animPhase * 1.2;
      legPhase = this.animPhase * 1.35;
    }

    const body = this.built.bodyContainer;
    const dir = (this.direction >= 0 ? 1 : -1) as 1 | -1;

    // Tính toán góc khớp qua Bone Rig Solver (thống nhất tuyệt đối động học)
    const angles = solvePoseAngles(effectivePose, {
      phase: dynamicPhase,
      armPhase,
      legPhase,
      isPanicking: this.isPanicking,
      isPaused: this.isPaused,
      isPhoneCalling: this.isPhoneCalling,
      direction: dir,
    });

    this.built.setArmLayers?.(angles.armLayerLeft, angles.armLayerRight);
    this.built.setLegLayers?.('front', 'back');

    const targetLeftLegRot = angles.leftLegRot;
    const targetRightLegRot = angles.rightLegRot;
    const targetLeftArmRot = angles.leftArmRot;
    const targetRightArmRot = angles.rightArmRot;
    const targetHeadRot = angles.headRot;
    const targetBodyRot = angles.bodyRot;
    const targetBodyY = angles.bodyY;
    const targetCustomScaleX = angles.customScaleX;
    const targetCustomScaleY = angles.customScaleY;
    const targetCustomRot = angles.customRot;
    const targetCustomY = angles.customY;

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

    const totalScaleX = this.direction * this.baseScale * this.actorScaleMultiplier;
    const totalScaleY = this.baseScale * this.actorScaleMultiplier;

    if (this.built.isCustomAvatar) {
      if (this.built.customRig) {
        const effectivePose = this.currentPose;
        if (this.isCaptured || this.isStrugglingFloating || this.isControlled) {
          if (effectivePose === 'dangle') {
            this.built.customRig.playDangle(delta);
          } else {
            this.built.customRig.playFlail(delta);
          }
        } else if (this.isPanicking || effectivePose === 'panicRun') {
          this.built.customRig.playPanic(delta);
        } else {
          this.built.customRig.playWalk(delta);
        }
      } else {
        body.y = this.curCustomY;
        body.rotation = this.curCustomRot;
      }
      if (!this.isControlled) {
        this.built.root.scale.x = totalScaleX * (this.built.customRig ? 1 : this.curCustomScaleX);
        this.built.root.scale.y = totalScaleY * (this.built.customRig ? 1 : this.curCustomScaleY);
      }
    } else {
      this.built.leftLeg.rotation = this.curLeftLegRot;
      this.built.rightLeg.rotation = this.curRightLegRot;
      this.built.leftLeg.scale.y = angles.leftLegScaleY;
      this.built.rightLeg.scale.y = angles.rightLegScaleY;
      // Ống quần nam xoay theo chân, hơi co giãn ở khớp gối
      if (this.built.leftPantLeg) {
        this.built.leftPantLeg.rotation = this.curLeftLegRot;
        this.built.leftPantLeg.scale.y = angles.leftLegScaleY * angles.pantLegStretch;
      }
      if (this.built.rightPantLeg) {
        this.built.rightPantLeg.rotation = this.curRightLegRot;
        this.built.rightPantLeg.scale.y = angles.rightLegScaleY * angles.pantLegStretch;
      }
      // Váy nữ lắc ngược pha và trễ theo nhịp bước chạy
      if (this.built.config.bottomType === 'skirt' && this.built.bottomsContainer.visible) {
        this.built.bottomsContainer.rotation = angles.skirtSway;
        this.built.bottomsContainer.skew.x = angles.skirtSkew;
        this.built.bottomsContainer.scale.y = angles.skirtScaleY;
      }
      this.built.leftArm.rotation = this.curLeftArmRot;
      this.built.rightArm.rotation = this.curRightArmRot;
      if (this.built.leftForearm) {
        this.built.leftForearm.rotation = angles.leftForearmRot ?? 0;
      }
      if (this.built.rightForearm) {
        this.built.rightForearm.rotation = angles.rightForearmRot ?? 0;
      }
      if (this.built.phoneGfx) {
        const phoneVisible = (angles.renderPhone ?? false) && !this.built.isCustomAvatar;
        this.built.phoneGfx.visible = phoneVisible;
        if (phoneVisible) {
          this.built.rightArm.zIndex = 95;
          this.built.bodyContainer.sortableChildren = true;
        } else {
          this.built.rightArm.zIndex = angles.armLayerRight === 'front' ? 70 : 20;
        }
      }
      this.built.headContainer.rotation = this.curHeadRot;

      body.rotation = this.curBodyRot + loco.bodyLean;
      body.y = this.curBodyY;

      // Khóa cố định vị trí khớp hông của 2 chân & vai (4H-01: LEG_Y = 16.0, ARM_Y = -10.0)
      this.built.leftLeg.x = -5.0;
      this.built.leftLeg.y = LEG_Y;
      this.built.rightLeg.x = 5.0;
      this.built.rightLeg.y = LEG_Y;
      if (this.built.leftPantLeg) {
        this.built.leftPantLeg.x = -5.0;
        this.built.leftPantLeg.y = LEG_Y;
      }
      if (this.built.rightPantLeg) {
        this.built.rightPantLeg.x = 5.0;
        this.built.rightPantLeg.y = LEG_Y;
      }
      this.built.leftArm.x = -10.2;
      this.built.leftArm.y = ARM_Y;
      this.built.rightArm.x = 10.2;
      this.built.rightArm.y = ARM_Y;

      if (!this.isControlled) {
        this.built.root.scale.x = totalScaleX;
        this.built.root.scale.y = totalScaleY;
      }
    }

    if (this.isControlled) {
      this.built.root.y = this.floatOffsetY;
      this.built.root.rotation = this.floatRotation;
      this.built.root.scale.x = totalScaleX * this.floatScaleX * (this.built.isCustomAvatar ? this.curCustomScaleX : 1);
      this.built.root.scale.y = totalScaleY * this.floatScaleY * (this.built.isCustomAvatar ? this.curCustomScaleY : 1);
    } else {
      this.built.root.y = 0;
      this.built.root.rotation = 0;
    }

    if (this.built.backHairContainer) {
      // Tóc/đuôi tóc bay xuôi ra phía sau ngược chiều di chuyển (hướng về local -X)
      this.built.backHairContainer.rotation = -0.05 - Math.min(0.2, 0.08 * (Math.abs(vx) || 0.5)) + Math.sin(this.walkPhase * 2) * 0.04;
    }

    if (!this.isControlled && !this.isCaptured && !this.isControlledByMode) {
      this.y = Math.max(296, Math.min(784, this.y));
      this.root.x = this.x;
      this.root.y = this.y;
    } else {
      if (this.root.x !== this.x) {
        this.x = this.root.x;
      }
      if (this.root.y !== this.y) {
        this.y = this.root.y;
      }
    }
    this.updateDirectionLayers();
    this.syncTopmostCapturedNamePosition();
  }

  public updateDirectionLayers(): void {
    if (!this.built?.bodyContainer) return;
    // AUDIT-31: Giữ dương scale.x cho lớp mặt/thân ảnh tự tải khi lật hướng thân
    if (this.built.bodyContainer.scale.x < 0) {
      this.built.bodyContainer.scale.x = Math.abs(this.built.bodyContainer.scale.x);
    }
    if (this.built.isCustomAvatar) {
      if (this.built.avatarSprite && this.built.avatarSprite.scale.x < 0) {
        this.built.avatarSprite.scale.x = Math.abs(this.built.avatarSprite.scale.x);
      }
      return;
    }
    this.built.bodyContainer.sortableChildren = true;

    let nextLeftArmZ: number;
    let nextRightArmZ: number;
    let nextLeftLegZ: number = this.built.leftLeg.zIndex;
    let nextRightLegZ: number = this.built.rightLeg.zIndex;
    let nextLeftPantZ: number | undefined = this.built.leftPantLeg?.zIndex;
    let nextRightPantZ: number | undefined = this.built.rightPantLeg?.zIndex;

    if (this.isPanicking) {
      nextLeftArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextRightArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextLeftLegZ = CHARACTER_Z_LAYERS.FRONT_LEG;
      nextRightLegZ = CHARACTER_Z_LAYERS.BACK_LEG;
    } else if (this.built.phoneGfx?.visible) {
      // Preserve raised phone-calling arm zIndex above head/accessory (lines 437 & 1269)
      nextLeftArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextRightArmZ = 95;
    } else if (this.currentPose === 'holdSkirt' || this.femaleHoldingSkirt) {
      nextLeftArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextRightArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
    } else if (this.currentPose === 'coverBoxers' || this.maleGagPose) {
      nextLeftArmZ = CHARACTER_Z_LAYERS.BACK_ARM;
      nextRightArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
    } else if (this.currentPose === 'flail' || this.isStrugglingFloating) {
      nextLeftArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextRightArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
    } else {
      // 4D-8: Đối xứng gương hoàn toàn giữa đi trái và đi phải (sai lệch điểm ảnh < 4%).
      nextLeftArmZ = CHARACTER_Z_LAYERS.FRONT_ARM;
      nextRightArmZ = CHARACTER_Z_LAYERS.BACK_ARM;

      if (this.built.config.gender === 'nu' || this.built.config.bottomType === 'skirt') {
        nextLeftLegZ = CHARACTER_Z_LAYERS.BACK_LEG;
        nextRightLegZ = CHARACTER_Z_LAYERS.FRONT_LEG;
      } else {
        nextLeftLegZ = PERSON_LAYERS.NEAR_LEG;
        nextRightLegZ = PERSON_LAYERS.FAR_LEG;
        nextLeftPantZ = PERSON_LAYERS.NEAR_PANT_LEG;
        nextRightPantZ = PERSON_LAYERS.FAR_PANT_LEG;
      }
    }

    const changed =
      this.built.leftArm.zIndex !== nextLeftArmZ ||
      this.built.rightArm.zIndex !== nextRightArmZ ||
      this.built.leftLeg.zIndex !== nextLeftLegZ ||
      this.built.rightLeg.zIndex !== nextRightLegZ ||
      (this.built.leftPantLeg !== undefined && this.built.leftPantLeg.zIndex !== nextLeftPantZ) ||
      (this.built.rightPantLeg !== undefined && this.built.rightPantLeg.zIndex !== nextRightPantZ);

    if (changed) {
      this.built.leftArm.zIndex = nextLeftArmZ;
      this.built.rightArm.zIndex = nextRightArmZ;
      this.built.leftLeg.zIndex = nextLeftLegZ;
      this.built.rightLeg.zIndex = nextRightLegZ;
      if (this.built.leftPantLeg && nextLeftPantZ !== undefined) {
        this.built.leftPantLeg.zIndex = nextLeftPantZ;
      }
      if (this.built.rightPantLeg && nextRightPantZ !== undefined) {
        this.built.rightPantLeg.zIndex = nextRightPantZ;
      }
      this.built.bodyContainer.sortChildren();
    }
  }

  public get vx(): number {
    if (this.isPaused || this.isControlled || this.currentPose === 'dangle' || this.currentPose === 'lookUp' || this.lookUpState) return 0;
    return (this.isPanicking ? this.panicDirection * 2.8 : this.direction) * this.speed;
  }

  public get motionFacing(): 1 | -1 {
    return this.getFacingDirection();
  }

  public get worldHeadLeanX(): number {
    // Độ lệch X của đầu so với hông trong hệ tọa độ world (dương: lệch phải, âm: lệch trái)
    const localLean = this.built.bodyContainer.rotation;
    const scaleX = this.built.root.scale.x;
    return 40 * Math.sin(localLean) * (scaleX >= 0 ? 1 : -1);
  }

  public getFacingDirection(): 1 | -1 {
    return getActorFacing(this);
  }

  public getHeadOffsetY(): number {
    return ((this.built.isCustomAvatar ? -70 : -52) + this.floatOffsetY) * this.actorScaleMultiplier;
  }

  /**
   * Chế độ ngẩng đầu nhìn lên trời khi có bóng đĩa bay / càng gắp
   */
  public setLookUp(enable: boolean): void {
    this.isControlled = enable;
    this.lookUpState = enable;
    if (enable) {
      this.setPose('lookUp', { lock: true });
    } else {
      this.built.headContainer.rotation = 0;
      this.unlockPose();
      this.resetPose();
    }
  }

  /**
   * Thiết lập tọa độ và xoay khi bị hút bay lơ lửng
   * Tuân thủ quy tắc C1 (Phase 3h): Cấm bóp méo nhân vật, tỉ lệ scale X và Y luôn bằng nhau
   */
  /** AUDIT-25: áp dụng offset/xoay/scale bay lơ lửng cho root (dùng cả ở nhánh return sớm của update) */
  private applyFloatTransform(): void {
    if (!this.built?.root) return;
    const root = this.built.root;
    root.y = this.floatOffsetY;
    root.rotation = this.floatRotation;
    const sign = Math.sign(root.scale.x) || (this.direction >= 0 ? 1 : -1);
    const baseS = Math.max(1e-6, this.baseScale * this.actorScaleMultiplier);
    const curS = Math.abs(root.scale.x);
    // Chỉ nhân scale bay khi người dùng thực sự đặt (tránh làm méo scale của creature)
    if (this.floatScaleX !== 1 || this.floatScaleY !== 1) {
      root.scale.x = sign * baseS * this.floatScaleX;
      root.scale.y = baseS * this.floatScaleY;
    } else if (curS === 0) {
      root.scale.x = sign * baseS;
      root.scale.y = baseS;
    }
  }

  public setFloating(yOffset: number, rot: number, sx: number = 1, sy: number = sx): void {
    this.isControlled = true;
    this.floatOffsetY = yOffset;
    this.floatRotation = rot;
    const uniformS = (sx + sy) / 2;
    this.floatScaleX = uniformS;
    this.floatScaleY = uniformS;
  }

  /**
   * Hiệu ứng rơi chạm đất nhún nảy (co gối bằng động tác xương thật, CẤM bóp méo scale theo C1)
   * @param t Tiến trình từ 0 (chạm đất) đến 1 (ổn định)
   */
  public applyLandingBounce(t: number): void {
    this.isControlled = true;
    this.floatScaleX = 1;
    this.floatScaleY = 1;

    if (t < 0.3) {
      // Nhún gối chạm đất tự nhiên bằng động tác xương
      const bend = Math.sin((t / 0.3) * Math.PI);
      this.floatOffsetY = bend * 4.5;
      this.poseOptions.legPhase = Math.PI * 0.5;
    } else if (t < 0.65) {
      // Nảy tưng lên nhẹ
      const bounce = Math.sin(((t - 0.3) / 0.35) * Math.PI) * 10;
      this.floatOffsetY = -bounce;
    } else {
      // Trở về hình dáng cân bằng
      this.floatOffsetY = 0;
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
    if (!this.root || (this.root as any).destroyed || !this.root.position) {
      return null;
    }
    if (!this.built || !this.built.bottomsContainer || (this.built.bottomsContainer as any).destroyed) {
      return null;
    }
    if (this.built.isCustomAvatar || this.built.config.gender !== 'nam' || !this.built.bottomsContainer.visible) {
      return null;
    }

    // Ẩn lớp quần dài trên người (cả 2 ống quần, cạp đũng và vạt áo)
    this.built.bottomsContainer.visible = false;
    if (this.built.leftPantLeg) this.built.leftPantLeg.visible = false;
    if (this.built.rightPantLeg) this.built.rightPantLeg.visible = false;
    if (this.built.leftPantSleeve) this.built.leftPantSleeve.visible = false;
    if (this.built.rightPantSleeve) this.built.rightPantSleeve.visible = false;
    if (this.built.shirtHemContainer) this.built.shirtHemContainer.visible = false;
    this.built.underwearContainer.visible = true;
    this.built.underwearContainer.zIndex = 65;
    if (this.built.leftLeg) this.built.leftLeg.zIndex = PERSON_LAYERS.FAR_LEG;
    if (this.built.rightLeg) this.built.rightLeg.zIndex = PERSON_LAYERS.FAR_LEG;
    this.built.bodyContainer.sortChildren();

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

    const chosenColor = colorToken !== undefined
      ? colorToken
      : (typeof this.built?.config?.shirtColor === 'number'
          ? (this.built.config.shirtColor ^ (typeof this.built?.config?.bottomColor === 'number' ? this.built.config.bottomColor : 0))
          : Math.abs(this.seed));
    this.boxerDotColor = chosenColor;

    // 4K-04: Vẽ lại quần đùi chấm bi đồng bộ màu cho CẢ NAM VÀ NỮ
    const underwearGraphics = this.built.underwearContainer.children[0] as Graphics | undefined;
    if (underwearGraphics) {
      drawSyncedPolkaDotShorts(underwearGraphics, HIP_Y, chosenColor, false);
    }

    // Tạo chiếc quần bay tách rời có 2 ống quần và cạp đũng rõ ràng chuẩn StyleKit
    const flyingPants = new Container();
    const g = new Graphics();
    g.roundRect(-11, 0, 22, 9, 3)
      .fill(this.built.config.bottomColor)
      .stroke(StyleKit.getOuterStrokeOptions(120));
    g.moveTo(0, 1).lineTo(0, 9).stroke(StyleKit.getInnerStrokeOptions(120));

    const legLen = this.built.config.bottomType === 'shorts' ? 10 : 20;
    g.roundRect(-10.5, 9, 9, legLen, 3)
      .fill(this.built.config.bottomColor)
      .stroke(StyleKit.getOuterStrokeOptions(120));
    g.roundRect(1.5, 9, 9, legLen, 3)
      .fill(this.built.config.bottomColor)
      .stroke(StyleKit.getOuterStrokeOptions(120));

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
    if (this.built.underwearContainer) {
      this.built.underwearContainer.visible = true;
    }
    const bottoms = this.built.bottomsContainer;
    if (!bottoms || bottoms.destroyed) {
      return;
    }
    switch (variant) {
      case 'umbrella':
        // Xòe lộn ngược như chiếc ô hứng gió
        if (bottoms.scale) bottoms.scale.y = -1.15;
        bottoms.y = 6;
        break;
      case 'fan_spin':
        // Xoay tít như cánh quạt
        bottoms.rotation = time * 12;
        break;
      case 'flag_flutter':
        // Bay lệch một bên vẫy như lá cờ
        if (bottoms.skew) bottoms.skew.x = Math.sin(time * 15) * 0.55;
        bottoms.x = 5;
        break;
      case 'flip_up':
        // Hất úp lên che mặt
        if (bottoms.scale) bottoms.scale.y = -1.2;
        bottoms.y = -2;
        break;
      case 'wave':
        // Uốn lượn như sóng biển
        if (bottoms.skew) bottoms.skew.y = Math.sin(time * 12) * 0.4;
        break;
      case 'balloon':
      default:
        // Phồng to tròn như quả bóng
        if (bottoms.scale) {
          bottoms.scale.x = 1.35;
          bottoms.scale.y = 1.25;
        }
        break;
    }
  }

  /**
   * Khôi phục tư thế bình thường sau khi UFO rời đi
   */
  public resetPose(): void {
    this.isPoseLocked = false;
    this.lockTimer = 0;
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

    if (this.built.creature) {
      this.built.creature.resetPose?.();
      if (this.built.root && !this.built.root.destroyed && this.built.root.position) {
        this.built.root.y = 0;
        this.built.root.rotation = 0;
      }
      return;
    }

    if (this.built.customRig) {
      this.built.customRig.resetPose();
      if (this.built.root && !this.built.root.destroyed && this.built.root.position) {
        this.built.root.y = 0;
        this.built.root.rotation = 0;
      }
      return;
    }

    if (this.built.root && !this.built.root.destroyed && this.built.root.position) {
      this.built.root.y = 0;
      this.built.root.rotation = 0;
    }
    if (this.built.headContainer && !this.built.headContainer.destroyed && this.built.headContainer.position) {
      this.built.headContainer.position.set(0, HEAD_Y);
      this.built.headContainer.rotation = 0;
    }
    if (this.built.backHairContainer && !this.built.backHairContainer.destroyed && this.built.backHairContainer.position) {
      this.built.backHairContainer.position.set(0, HEAD_Y);
      this.built.backHairContainer.rotation = 0;
    }
    if (this.built.leftArm && !this.built.leftArm.destroyed && this.built.leftArm.position) {
      this.built.leftArm.position.set(-10.2, ARM_Y);
      this.built.leftArm.rotation = 0;
    }
    if (this.built.rightArm && !this.built.rightArm.destroyed && this.built.rightArm.position) {
      this.built.rightArm.position.set(10.2, ARM_Y);
      this.built.rightArm.rotation = 0;
    }
    if (this.built.leftLeg && !this.built.leftLeg.destroyed && this.built.leftLeg.position) {
      this.built.leftLeg.position.set(-5.0, LEG_Y);
      this.built.leftLeg.rotation = 0;
    }
    if (this.built.rightLeg && !this.built.rightLeg.destroyed && this.built.rightLeg.position) {
      this.built.rightLeg.position.set(5.0, LEG_Y);
      this.built.rightLeg.rotation = 0;
    }
    if (this.built.leftPantLeg && !this.built.leftPantLeg.destroyed && this.built.leftPantLeg.position) {
      this.built.leftPantLeg.position.set(-5.0, LEG_Y);
      this.built.leftPantLeg.rotation = 0;
      this.built.leftPantLeg.scale.y = 1;
    }
    if (this.built.rightPantLeg && !this.built.rightPantLeg.destroyed && this.built.rightPantLeg.position) {
      this.built.rightPantLeg.position.set(5.0, LEG_Y);
      this.built.rightPantLeg.rotation = 0;
      this.built.rightPantLeg.scale.y = 1;
    }

    // Khôi phục váy / quần về vị trí ban đầu (chỉ khi không bị tuột quần suốt lượt bốc)
    if (!this.isBottomsStripped) {
      const bottoms = this.built.bottomsContainer;
      if (bottoms && !bottoms.destroyed && bottoms.position) {
        bottoms.visible = true;
        bottoms.scale.set(1, 1);
        bottoms.rotation = 0;
        bottoms.skew.set(0, 0);
        bottoms.position.set(0, 0);
      }
      if (this.built.leftPantLeg && !this.built.leftPantLeg.destroyed) {
        this.built.leftPantLeg.visible = true;
      }
      if (this.built.rightPantLeg && !this.built.rightPantLeg.destroyed) {
        this.built.rightPantLeg.visible = true;
      }
      if (this.built.leftPantSleeve && !this.built.leftPantSleeve.destroyed) {
        this.built.leftPantSleeve.visible = true;
      }
      if (this.built.rightPantSleeve && !this.built.rightPantSleeve.destroyed) {
        this.built.rightPantSleeve.visible = true;
      }
      if (this.built.shirtHemContainer && !this.built.shirtHemContainer.destroyed) {
        this.built.shirtHemContainer.visible = true;
      }
      if (this.built.underwearContainer && !this.built.underwearContainer.destroyed) {
        this.built.underwearContainer.visible = false;
      }
    }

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
  private destroyed = false;
  private poofRafId: number | null = null;
  private poofContainer: Container | null = null;

  public playBayMauEffect(): void {
    if (this.destroyed || !this.root || this.root.destroyed) return;
    this.alive = false;
    if (this.bubble) {
      this.bubble.setVisible(false);
    }

    // Tạo chùm sao lấp lánh nổ nhẹ xung quanh
    this.cancelPoof();
    const poofContainer = new Container();
    this.poofContainer = poofContainer;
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
      // Vẽ ngôi sao 4 cánh cute chuẩn StyleKit
      g.poly([0, -6, 2, -2, 6, 0, 2, 2, 0, 6, -2, 2, -6, 0, -2, -2])
        .fill(color)
        .stroke(StyleKit.getInnerStrokeOptions(60));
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
      this.poofRafId = null;
      if (this.destroyed || !this.root || this.root.destroyed) return;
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
        this.poofRafId = requestAnimationFrame(animatePoof);
      } else {
        this.root.visible = false;
        this.root.alpha = 1;
        this.root.scale.set(1, 1);
        if (poofContainer.parent) {
          poofContainer.parent.removeChild(poofContainer);
        }
        poofContainer.destroy({ children: true });
        if (this.poofContainer === poofContainer) this.poofContainer = null;
      }
    };

    this.poofRafId = requestAnimationFrame(animatePoof);
  }

  private cancelPoof(): void {
    if (this.poofRafId !== null) {
      cancelAnimationFrame(this.poofRafId);
      this.poofRafId = null;
    }
    if (this.poofContainer) {
      if (!this.poofContainer.destroyed) {
        this.poofContainer.parent?.removeChild(this.poofContainer);
        this.poofContainer.destroy({ children: true });
      }
      this.poofContainer = null;
    }
  }

  public destroy(): void {
    this.destroyed = true;
    this.cancelPoof();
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
export function setPose(
  person: PersonSprite | Person,
  pose: PoseType,
  opts?: PoseOptions & { lock?: boolean; duration?: number; force?: boolean }
): void {
  if (person instanceof PersonSprite) {
    person.setPose(pose, opts);
  } else if ((person as unknown as { __sprite?: PersonSprite }).__sprite) {
    (person as unknown as { __sprite: PersonSprite }).__sprite.setPose(pose, opts);
  } else if ((person as unknown as { setPose?: (p: PoseType, o?: unknown) => void }).setPose) {
    (person as unknown as { setPose: (p: PoseType, o?: unknown) => void }).setPose(pose, opts);
  }
}

export function unlockPose(person: PersonSprite | Person): void {
  if (person instanceof PersonSprite) {
    person.unlockPose();
  } else if ((person as unknown as { __sprite?: PersonSprite }).__sprite) {
    (person as unknown as { __sprite: PersonSprite }).__sprite.unlockPose();
  } else if ((person as unknown as { unlockPose?: () => void }).unlockPose) {
    (person as unknown as { unlockPose: () => void }).unlockPose();
  }
}

export function clearPose(person: PersonSprite | Person): void {
  if (person instanceof PersonSprite) {
    person.clearPose();
  } else if ((person as unknown as { __sprite?: PersonSprite }).__sprite) {
    (person as unknown as { __sprite: PersonSprite }).__sprite.clearPose();
  } else if ((person as unknown as { clearPose?: () => void }).clearPose) {
    (person as unknown as { clearPose: () => void }).clearPose();
  }
}
