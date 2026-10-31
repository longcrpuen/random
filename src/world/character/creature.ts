import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS } from '../types';
import type { PoseType, PoseOptions } from '../person-sprite';
import {
  STROKE_COLOR,
  getCharacterOuterStrokeOptions,
  getCharacterInnerStrokeOptions,
} from '../style/stylekit';

// Re-export Cow Pilot để các module khác có thể import từ creature hoặc pilot
export { buildCowPilot, type CowPilotActor, type CowPilotMood } from './pilot';

export type CreatureKind =
  | 'cow'
  | 'chicken'
  | 'duck'
  | 'cat'
  | 'rabbit'
  | 'bear'
  | 'dog';

export type BackgroundCreatureKind = CreatureKind | 'bird' | 'pigeon';

export type ActorKind = 'person' | 'npc' | 'creature' | 'prop';

export type ActorEffectName =
  | 'lift'
  | 'wind'
  | 'float'
  | 'panic'
  | 'freeze'
  | 'highlight'
  | 'shake';

export interface ActorEffectOptions {
  intensity?: number;
  duration?: number;
  direction?: number;
  phase?: number;
  color?: number;
  [key: string]: unknown;
}

export interface Actor {
  id: string;
  kind: ActorKind;
  root: Container;
  x: number;
  y: number;
  getFootY?(): number;
  applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void;
  setPose?(pose: PoseType, opts?: PoseOptions): void;
  resetActor?(): void;
}

export interface CreatureParts {
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  legs: Container[];
  tailContainer?: Container;
  wings?: Container[];
  shadow: Graphics;
  avatarSprite?: Sprite;
  bodyG?: Graphics;
}

export interface CreatureActor extends Actor {
  id: string;
  kind: 'creature';
  creatureKind: CreatureKind;
  variant: number;
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  legs: Container[];
  tailContainer?: Container;
  wings?: Container[];
  bodyG?: Graphics;
  currentPose: PoseType;
  isCustomAvatar?: boolean;
  avatarSprite?: Sprite;
  shadow?: Graphics;

  baseHeadX: number;
  baseHeadY: number;
  baseBodyX: number;
  baseBodyY: number;

  playWalk(delta: number): void;
  playPanic(delta: number): void;
  playFlail(delta: number): void;
  resetPose(): void;
  getFootY(): number;
  setPose(pose: PoseType, opts?: PoseOptions): void;
  applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void;
  resetActor(): void;
  setScale(scale: number): void;
}

/**
 * Phân tích chuỗi đầu vào (id, preset:id, url, data-url) sang CreatureKind
 */
export function parseCreatureKind(input?: string): BackgroundCreatureKind | null {
  if (!input || typeof input !== 'string') return null;
  const clean = input.trim().toLowerCase();

  const validKinds: BackgroundCreatureKind[] = [
    'cow',
    'chicken',
    'duck',
    'cat',
    'rabbit',
    'bear',
    'dog',
    'bird',
    'pigeon',
  ];

  if (validKinds.includes(clean as BackgroundCreatureKind)) {
    return clean as BackgroundCreatureKind;
  }

  if (clean.startsWith('preset:')) {
    const sub = clean.slice(7) as CreatureKind;
    if (validKinds.includes(sub)) return sub;
  }

  // Nhận diện qua URL hoặc SVG marker
  if (clean.includes('cow') || clean.includes('%f0%9f%90%ae') || clean.includes('ffd1dc')) return 'cow';
  if (clean.includes('cat') || clean.includes('%f0%9f%90%b1') || clean.includes('cdb4db')) return 'cat';
  if (clean.includes('rabbit') || clean.includes('%f0%9f%90%b0')) return 'rabbit';
  if (clean.includes('duck') || clean.includes('%f0%9f%a6%86')) return 'duck';
  if (clean.includes('bear') || clean.includes('%f0%9f%90%bb') || clean.includes('a0522d')) return 'bear';
  if (clean.includes('chicken') || clean.includes('%f0%9f%90%94') || clean.includes('ffb703')) return 'chicken';
  if (clean.includes('dog') || clean.includes('%f0%9f%90%b6')) return 'dog';
  if (clean.includes('bird') || clean.includes('chim')) return 'bird';

  return null;
}

/**
 * Tạo chân thú quadrupedal hoặc bipedal với viền chuẩn StyleKit
 */
function createStubLeg(
  x: number,
  y: number,
  w: number,
  h: number,
  fillColor: number,
  pawColor?: number,
  displayedHeight: number = 70
): Container {
  const leg = new Container();
  leg.position.set(x, y);
  const g = new Graphics();
  const outerOpts = getCharacterOuterStrokeOptions(displayedHeight);
  g.roundRect(-w / 2, 0, w, h, 3).fill(fillColor).stroke(outerOpts);
  if (pawColor !== undefined) {
    g.roundRect(-w / 2, h - 4, w, 4, 2).fill(pawColor);
  }
  leg.addChild(g);
  return leg;
}

/**
 * Xây dựng các bộ phận vector cho từng loài thú tuân thủ 100% StyleKit
 */
function buildCreatureParts(
  kind: BackgroundCreatureKind,
  variant: number = 0,
  displayedHeight: number = 70
): CreatureParts {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const legs: Container[] = [];
  let tailContainer: Container | undefined;
  let wings: Container[] | undefined;
  let bodyG: Graphics | undefined;

  const outerStroke = getCharacterOuterStrokeOptions(displayedHeight);
  const innerStroke = getCharacterInnerStrokeOptions(displayedHeight);

  // 1. Bóng đổ hoạt hình mận tím nhạt dưới chân
  const shadow = new Graphics();
  shadow.ellipse(0, 22, 22, 6).fill({ color: STROKE_COLOR, alpha: 0.22 });
  root.addChild(shadow);

  // Đặt z-ordering
  root.addChild(bodyContainer);

  switch (kind) {
    case 'cow': {
      // --- BÒ SỮA SIÊU CUTE ---
      // Thân: Trắng kem, có các đốm mận tím đậm #6B3A5B
      bodyG = new Graphics();
      bodyG.roundRect(-20, -10, 40, 26, 12).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      // Đốm bò sữa mận đậm
      bodyG.ellipse(-8, -2, 7, 5).fill(STROKE_COLOR);
      bodyG.ellipse(10, 4, 6, 7).fill(STROKE_COLOR);
      bodyG.circle(-14, 6, 4).fill(STROKE_COLOR);
      bodyContainer.addChild(bodyG);

      // Đuôi có chỏm lông mận
      tailContainer = new Container();
      tailContainer.position.set(18, -4);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).quadraticCurveTo(8, 6, 6, 16).stroke(outerStroke);
      tailG.ellipse(6, 17, 3.5, 5).fill(STROKE_COLOR);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 chân móng guốc mận đậm
      const fl = createStubLeg(-12, 10, 7, 14, WORLD_COLORS.bgCream, STROKE_COLOR, displayedHeight);
      const fr = createStubLeg(-4, 10, 7, 14, WORLD_COLORS.bgCream, STROKE_COLOR, displayedHeight);
      const bl = createStubLeg(6, 10, 7, 14, WORLD_COLORS.bgCream, STROKE_COLOR, displayedHeight);
      const br = createStubLeg(14, 10, 7, 14, WORLD_COLORS.bgCream, STROKE_COLOR, displayedHeight);
      legs.push(fl, fr, bl, br);
      bodyContainer.addChild(fl, fr, bl, br);

      // Đầu bò
      headContainer.position.set(-18, -6);
      const headG = new Graphics();
      // Sừng vàng bơ bo tròn
      headG.poly([-9, -12, -14, -22, -6, -17]).fill(WORLD_COLORS.butter).stroke(innerStroke);
      headG.poly([9, -12, 14, -22, 6, -17]).fill(WORLD_COLORS.butter).stroke(innerStroke);
      // Tai vểnh hai bên có lòng tai hồng
      headG.ellipse(-14, -8, 6, 4).fill(WORLD_COLORS.bgCream).stroke(innerStroke);
      headG.ellipse(-14, -8, 3.5, 2.2).fill(WORLD_COLORS.accentPink);
      headG.ellipse(14, -8, 6, 4).fill(WORLD_COLORS.bgCream).stroke(innerStroke);
      headG.ellipse(14, -8, 3.5, 2.2).fill(WORLD_COLORS.accentPink);
      // Khối đầu tròn
      headG.roundRect(-12, -14, 24, 22, 10).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      // Đốm trán
      headG.ellipse(-4, -10, 5, 4).fill(STROKE_COLOR);
      // Mắt to tròn long lanh
      headG.circle(-5, -6, 2.5).fill(STROKE_COLOR);
      headG.circle(-6, -7, 0.9).fill(0xffffff);
      headG.circle(5, -6, 2.5).fill(STROKE_COLOR);
      headG.circle(4, -7, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(-9, -2, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(9, -2, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      // Mũi hồng bầu bĩnh có lỗ mũi
      headG.roundRect(-9, 0, 18, 12, 6).fill(0xffd1dc).stroke(outerStroke);
      headG.ellipse(-4, 6, 1.8, 2.5).fill(STROKE_COLOR);
      headG.ellipse(4, 6, 1.8, 2.5).fill(STROKE_COLOR);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'chicken': {
      // --- GÀ MÀO ĐỎ NĂNG ĐỘNG ---
      const bodyColor = variant % 2 === 0 ? WORLD_COLORS.bgCream : WORLD_COLORS.butter;
      bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(bodyColor).stroke(outerStroke);
      // Lông đuôi nhọn vểnh cao
      bodyG.poly([12, -4, 22, -16, 16, 2]).fill(bodyColor).stroke(outerStroke);
      bodyG.poly([14, -2, 25, -10, 18, 6]).fill(WORLD_COLORS.accentPink).stroke(innerStroke);
      bodyContainer.addChild(bodyG);

      // Cánh gà (cánh sau và cánh trước)
      const wingBack = new Container();
      wingBack.position.set(2, -3);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-7, -4, 14, 11, 5).fill(bodyColor).stroke(innerStroke);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -2);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-8, -4, 16, 12, 6).fill(bodyColor).stroke(outerStroke);
      wingFrontG.moveTo(-4, 4).lineTo(4, 4).stroke(innerStroke);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân gà có ngón xòe màu vàng cam
      const legL = new Container();
      legL.position.set(-6, 10);
      const legLG = new Graphics();
      legLG.moveTo(0, 0).lineTo(0, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legLG.moveTo(0, 12).lineTo(-4, 14).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legLG.moveTo(0, 12).lineTo(4, 14).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legL.addChild(legLG);

      const legR = new Container();
      legR.position.set(6, 10);
      const legRG = new Graphics();
      legRG.moveTo(0, 0).lineTo(0, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legRG.moveTo(0, 12).lineTo(-4, 14).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legRG.moveTo(0, 12).lineTo(4, 14).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legR.addChild(legRG);

      legs.push(legL, legR);
      bodyContainer.addChild(legL, legR);

      // Đầu gà: Mào đỏ dâu tây, mỏ vàng, yếm đỏ
      headContainer.position.set(-14, -10);
      const headG = new Graphics();
      // Mào đỏ dâu tây
      headG.circle(-3, -16, 4).fill(WORLD_COLORS.dangerSoft).stroke(innerStroke);
      headG.circle(2, -18, 4.5).fill(WORLD_COLORS.dangerSoft).stroke(innerStroke);
      headG.circle(7, -15, 3.8).fill(WORLD_COLORS.dangerSoft).stroke(innerStroke);
      // Đầu tròn
      headG.roundRect(-10, -12, 20, 18, 9).fill(bodyColor).stroke(outerStroke);
      // Mắt
      headG.circle(-2, -4, 2.5).fill(STROKE_COLOR);
      headG.circle(-3, -5, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(3, -1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
      // Mỏ vàng nhọn
      headG.poly([-9, -4, -17, -1, -9, 2]).fill(0xffb703).stroke(outerStroke);
      // Yếm đỏ dưới mỏ
      headG.ellipse(-7, 5, 3, 4.5).fill(WORLD_COLORS.dangerSoft).stroke(innerStroke);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'duck': {
      // --- VỊT VÀNG NGỐ ---
      bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(WORLD_COLORS.butter).stroke(outerStroke);
      bodyG.poly([12, 0, 22, -6, 16, 6]).fill(WORLD_COLORS.butter).stroke(outerStroke);
      bodyContainer.addChild(bodyG);

      // Cánh vịt (cánh sau và cánh trước)
      const wingBack = new Container();
      wingBack.position.set(2, -2);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-6, -4, 13, 11, 5).fill(WORLD_COLORS.butter).stroke(innerStroke);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -1);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-7, -4, 15, 12, 6).fill(WORLD_COLORS.butter).stroke(outerStroke);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân màng bẹt bơi lội màu cam san hô
      const makeWebbedFoot = (x: number) => {
        const c = new Container();
        c.position.set(x, 10);
        const g = new Graphics();
        g.roundRect(-2, 0, 4, 10, 2).fill(WORLD_COLORS.coralHover).stroke(innerStroke);
        g.poly([-6, 10, 6, 10, 4, 14, -4, 14]).fill(WORLD_COLORS.coralHover).stroke(innerStroke);
        c.addChild(g);
        return c;
      };
      const dl1 = makeWebbedFoot(-6);
      const dl2 = makeWebbedFoot(6);
      legs.push(dl1, dl2);
      bodyContainer.addChild(dl1, dl2);

      // Đầu vịt: Mỏ dẹt to, chỏm lông đỉnh đầu
      headContainer.position.set(-14, -10);
      const headG = new Graphics();
      headG.moveTo(-2, -14).quadraticCurveTo(-1, -20, 2, -15).stroke(outerStroke);
      headG.roundRect(-10, -12, 20, 18, 9).fill(WORLD_COLORS.butter).stroke(outerStroke);
      // Mắt
      headG.circle(-1, -4, 2.5).fill(STROKE_COLOR);
      headG.circle(-2, -5, 0.9).fill(0xffffff);
      headG.circle(5, -1, 2.5).fill({ color: WORLD_COLORS.coralHover, alpha: 0.5 });
      // Mỏ bẹt ngang san hô
      headG.roundRect(-19, 0, 13, 8, 4).fill(WORLD_COLORS.coralHover).stroke(outerStroke);
      headG.moveTo(-18, 4).lineTo(-8, 4).stroke(innerStroke);
      headG.circle(-14, 2, 0.9).fill(STROKE_COLOR);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'cat': {
      // --- MÈO MƯỚP DỄ THƯƠNG ---
      const catColor = variant % 2 === 0 ? WORLD_COLORS.lavender : 0xb07246;
      bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(catColor).stroke(outerStroke);
      bodyContainer.addChild(bodyG);

      // Đuôi dài uốn lượn
      tailContainer = new Container();
      tailContainer.position.set(15, 2);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).bezierCurveTo(12, -4, 16, -18, 22, -16).stroke({ width: 3.5, color: catColor });
      tailG.moveTo(0, 0).bezierCurveTo(12, -4, 16, -18, 22, -16).stroke(innerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân mèo
      const c1 = createStubLeg(-10, 10, 6, 12, catColor, undefined, displayedHeight);
      const c2 = createStubLeg(-3, 10, 6, 12, catColor, undefined, displayedHeight);
      const c3 = createStubLeg(5, 10, 6, 12, catColor, undefined, displayedHeight);
      const c4 = createStubLeg(12, 10, 6, 12, catColor, undefined, displayedHeight);
      legs.push(c1, c2, c3, c4);
      bodyContainer.addChild(c1, c2, c3, c4);

      // Đầu mèo: Tai nhọn tam giác, ria mép, chuông vàng
      headContainer.position.set(-14, -8);
      const headG = new Graphics();
      // Tai tam giác
      headG.poly([-11, -8, -14, -20, -5, -12]).fill(catColor).stroke(outerStroke);
      headG.poly([-10, -9, -12, -17, -6, -12]).fill(WORLD_COLORS.accentPink);
      headG.poly([5, -12, 14, -20, 11, -8]).fill(catColor).stroke(outerStroke);
      headG.poly([6, -12, 12, -17, 10, -9]).fill(WORLD_COLORS.accentPink);
      // Mặt mèo tròn
      headG.roundRect(-12, -12, 24, 20, 10).fill(catColor).stroke(outerStroke);
      // Mắt
      headG.circle(-5, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(-6, -4, 0.9).fill(0xffffff);
      headG.circle(5, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(4, -4, 0.9).fill(0xffffff);
      // Mũi và miệng chữ w
      headG.poly([-2, 1, 2, 1, 0, 3]).fill(WORLD_COLORS.accentPink);
      headG.arc(-2, 4, 2, 0.1, Math.PI - 0.2).stroke(innerStroke);
      headG.arc(2, 4, 2, 0.2, Math.PI - 0.1).stroke(innerStroke);
      // Ria mép
      headG.moveTo(-16, 2).lineTo(-9, 3).stroke(innerStroke);
      headG.moveTo(-16, 6).lineTo(-9, 5).stroke(innerStroke);
      headG.moveTo(16, 2).lineTo(9, 3).stroke(innerStroke);
      headG.moveTo(16, 6).lineTo(9, 5).stroke(innerStroke);
      // Má hồng
      headG.circle(-8, 1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(8, 1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      // Chuông vàng bơ
      headG.circle(0, 9, 3).fill(WORLD_COLORS.butter).stroke(innerStroke);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'rabbit': {
      // --- THỎ TRẮNG TAI DÀI ---
      bodyG = new Graphics();
      bodyG.roundRect(-15, -10, 30, 24, 12).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      bodyContainer.addChild(bodyG);

      // Đuôi bông xù tròn trĩnh
      tailContainer = new Container();
      tailContainer.position.set(15, 4);
      const tailG = new Graphics();
      tailG.circle(0, 0, 5).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân thỏ
      const r1 = createStubLeg(-9, 10, 6, 12, WORLD_COLORS.bgCream, undefined, displayedHeight);
      const r2 = createStubLeg(-3, 10, 6, 12, WORLD_COLORS.bgCream, undefined, displayedHeight);
      const r3 = createStubLeg(4, 10, 7, 12, WORLD_COLORS.bgCream, undefined, displayedHeight);
      const r4 = createStubLeg(11, 10, 7, 12, WORLD_COLORS.bgCream, undefined, displayedHeight);
      legs.push(r1, r2, r3, r4);
      bodyContainer.addChild(r1, r2, r3, r4);

      // Đầu thỏ & đôi tai dài vểnh
      headContainer.position.set(-13, -8);
      const headG = new Graphics();
      // Tai thỏ dài
      headG.roundRect(-8, -26, 6, 20, 3).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      headG.roundRect(-7, -23, 4, 14, 2).fill(WORLD_COLORS.accentPink);
      headG.roundRect(2, -26, 6, 20, 3).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      headG.roundRect(3, -23, 4, 14, 2).fill(WORLD_COLORS.accentPink);
      // Khuôn mặt tròn
      headG.roundRect(-11, -11, 22, 19, 9).fill(WORLD_COLORS.bgCream).stroke(outerStroke);
      // Mắt
      headG.circle(-4, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(-5, -4, 0.9).fill(0xffffff);
      headG.circle(4, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(3, -4, 0.9).fill(0xffffff);
      // Mũi và răng thỏ
      headG.poly([-2, 1, 2, 1, 0, 3]).fill(WORLD_COLORS.accentPink);
      headG.roundRect(-2, 4, 4, 3, 1).fill(0xffffff).stroke(innerStroke);
      // Má hồng
      headG.circle(-7, 0, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
      headG.circle(7, 0, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'bear': {
      // --- GẤU NÂU MŨM MĨM ---
      const bearColor = variant % 2 === 0 ? 0x7c493a : 0xb07246;
      bodyG = new Graphics();
      bodyG.roundRect(-18, -12, 36, 28, 14).fill(bearColor).stroke(outerStroke);
      bodyContainer.addChild(bodyG);

      // Đuôi cộc tròn
      tailContainer = new Container();
      tailContainer.position.set(17, 3);
      const tailG = new Graphics();
      tailG.circle(0, 0, 4.5).fill(bearColor).stroke(outerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân gấu to vững chắc
      const b1 = createStubLeg(-12, 12, 8, 13, bearColor, STROKE_COLOR, displayedHeight);
      const b2 = createStubLeg(-3, 12, 8, 13, bearColor, STROKE_COLOR, displayedHeight);
      const b3 = createStubLeg(5, 12, 8, 13, bearColor, STROKE_COLOR, displayedHeight);
      const b4 = createStubLeg(13, 12, 8, 13, bearColor, STROKE_COLOR, displayedHeight);
      legs.push(b1, b2, b3, b4);
      bodyContainer.addChild(b1, b2, b3, b4);

      // Đầu gấu & tai tròn
      headContainer.position.set(-16, -10);
      const headG = new Graphics();
      headG.circle(-10, -10, 5.5).fill(bearColor).stroke(outerStroke);
      headG.circle(-10, -10, 3).fill(WORLD_COLORS.bgCream);
      headG.circle(10, -10, 5.5).fill(bearColor).stroke(outerStroke);
      headG.circle(10, -10, 3).fill(WORLD_COLORS.bgCream);
      headG.roundRect(-13, -13, 26, 23, 11).fill(bearColor).stroke(outerStroke);
      headG.roundRect(-8, -2, 16, 12, 6).fill(WORLD_COLORS.bgCream).stroke(innerStroke);
      // Mũi đen gấu
      headG.ellipse(0, 1, 3.5, 2.5).fill(STROKE_COLOR);
      headG.moveTo(0, 3).lineTo(0, 6).stroke(innerStroke);
      // Mắt
      headG.circle(-6, -4, 2.5).fill(STROKE_COLOR);
      headG.circle(-7, -5, 0.9).fill(0xffffff);
      headG.circle(6, -4, 2.5).fill(STROKE_COLOR);
      headG.circle(5, -5, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(-9, 1, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(9, 1, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'bird': {
      // --- CHIM NHỎ LON TON (THÚ NỀN & PRESET) ---
      const birdColor = variant % 2 === 0 ? 0x8ecae6 : 0xa8dadc; // Xanh pastel trời/mint
      bodyG = new Graphics();
      bodyG.roundRect(-15, -10, 30, 22, 11).fill(birdColor).stroke(outerStroke);
      // Bụng màu kem mềm mại
      bodyG.ellipse(-2, 2, 10, 7).fill(WORLD_COLORS.bgCream);
      bodyContainer.addChild(bodyG);

      // Đuôi lông chim vểnh nhọn
      tailContainer = new Container();
      tailContainer.position.set(13, -2);
      const tailG = new Graphics();
      tailG.poly([0, 0, 12, -8, 8, 4]).fill(birdColor).stroke(outerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 2 Cánh chim vỗ nhẹ (cánh sau và cánh trước)
      const wingBack = new Container();
      wingBack.position.set(2, -3);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-6, -3, 12, 9, 4).fill(birdColor).stroke(innerStroke);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -1);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-8, -4, 15, 11, 5).fill(birdColor).stroke(outerStroke);
      wingFrontG.moveTo(-4, 3).lineTo(3, 3).stroke(innerStroke);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân chim nhỏ màu cam nhảy nhót
      const legL = new Container();
      legL.position.set(-5, 9);
      const legLG = new Graphics();
      legLG.moveTo(0, 0).lineTo(0, 10).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legLG.moveTo(0, 10).lineTo(-3, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legLG.moveTo(0, 10).lineTo(3, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legL.addChild(legLG);

      const legR = new Container();
      legR.position.set(5, 9);
      const legRG = new Graphics();
      legRG.moveTo(0, 0).lineTo(0, 10).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legRG.moveTo(0, 10).lineTo(-3, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legRG.moveTo(0, 10).lineTo(3, 12).stroke({ width: 2, color: 0xffa726, join: 'round', cap: 'round' });
      legR.addChild(legRG);

      legs.push(legL, legR);
      bodyContainer.addChild(legL, legR);

      // Đầu chim: Chỏm lông xinh, mỏ cam nhọn, mắt to
      headContainer.position.set(-13, -9);
      const headG = new Graphics();
      // Chỏm lông đỉnh đầu
      headG.moveTo(-1, -12).quadraticCurveTo(0, -18, 3, -13).stroke(innerStroke);
      // Đầu tròn
      headG.roundRect(-9, -11, 18, 17, 8).fill(birdColor).stroke(outerStroke);
      // Mắt to tròn long lanh
      headG.circle(-1, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(-2, -4, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(3, 0, 2.2).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
      // Mỏ vàng cam nhọn xinh
      headG.poly([-8, -3, -15, 0, -8, 2]).fill(0xffb703).stroke(outerStroke);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'pigeon': {
      // --- CHIM BỒ CÂU ĐẶC TRƯNG NEU (MỤC 3.4) ---
      // Lông xám tro ấm / kem trắng, cổ ánh xanh tím/sen, chân hồng nhỏ, mỏ xinh
      const pigeonColor = variant % 2 === 0 ? 0x9ca3af : WORLD_COLORS.bgCream; // Xám tro hoặc trắng kem
      const neckColor = variant % 2 === 0 ? 0x8b5cf6 : WORLD_COLORS.accentPink; // Cổ ánh tím/hồng
      bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 22, 11).fill(pigeonColor).stroke(outerStroke);
      // Ngực cổ ánh xanh tím
      bodyG.ellipse(-4, -2, 10, 7).fill({ color: neckColor, alpha: 0.35 }).stroke(innerStroke);
      // Bụng kem nhạt
      bodyG.ellipse(-2, 3, 11, 6).fill(WORLD_COLORS.surfaceCard);
      bodyContainer.addChild(bodyG);

      // Đuôi lông bồ câu xếp bằng
      tailContainer = new Container();
      tailContainer.position.set(13, -2);
      const tailG = new Graphics();
      tailG.poly([0, 0, 14, -6, 12, 4]).fill(pigeonColor).stroke(outerStroke);
      tailG.moveTo(2, -1).lineTo(12, -2).stroke(innerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 2 Cánh bồ câu có sọc cánh mận đậm StyleKit
      const wingBack = new Container();
      wingBack.position.set(2, -3);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-7, -4, 14, 10, 5).fill(pigeonColor).stroke(innerStroke);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -1);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-9, -4, 18, 12, 6).fill(pigeonColor).stroke(outerStroke);
      wingFrontG.moveTo(-5, 2).lineTo(5, 2).stroke(innerStroke);
      wingFrontG.moveTo(-3, 6).lineTo(3, 6).stroke(innerStroke);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân bồ câu màu hồng đào nhảy nhót
      const legL = new Container();
      legL.position.set(-5, 9);
      const legLG = new Graphics();
      legLG.moveTo(0, 0).lineTo(0, 9).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legLG.moveTo(0, 9).lineTo(-3, 11).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legLG.moveTo(0, 9).lineTo(3, 11).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legL.addChild(legLG);

      const legR = new Container();
      legR.position.set(5, 9);
      const legRG = new Graphics();
      legRG.moveTo(0, 0).lineTo(0, 9).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legRG.moveTo(0, 9).lineTo(-3, 11).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legRG.moveTo(0, 9).lineTo(3, 11).stroke({ width: 1.8, color: WORLD_COLORS.accentPink, join: 'round', cap: 'round' });
      legR.addChild(legRG);

      legs.push(legL, legR);
      bodyContainer.addChild(legL, legR);

      // Đầu bồ câu: tròn xinh, mắt cườm tròn, mỏ hồng cam
      headContainer.position.set(-13, -9);
      const headG = new Graphics();
      headG.roundRect(-9, -10, 18, 16, 8).fill(pigeonColor).stroke(outerStroke);
      // Mắt bồ câu (viền cam/hồng, lòng đen, đốm trắng long lanh)
      headG.circle(-1, -2, 3).fill(WORLD_COLORS.butter);
      headG.circle(-1, -2, 2).fill(STROKE_COLOR);
      headG.circle(-2, -3, 0.8).fill(0xffffff);
      // Mỏ bồ câu nhọn xinh
      headG.poly([-8, -2, -15, 0, -8, 2]).fill(0xffb703).stroke(outerStroke);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'dog':
    default: {
      // --- CÚN CON TINH NGHỊCH ---
      const dogColor = variant % 2 === 0 ? WORLD_COLORS.butter : WORLD_COLORS.skinTan;
      bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(dogColor).stroke(outerStroke);
      // Đốm lưng cún
      bodyG.ellipse(2, -4, 6, 4).fill(0xb07246);
      bodyContainer.addChild(bodyG);

      // Đuôi vẫy mừng
      tailContainer = new Container();
      tailContainer.position.set(16, 0);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).quadraticCurveTo(8, -6, 12, -14).stroke({ width: 3.5, color: dogColor });
      tailG.moveTo(0, 0).quadraticCurveTo(8, -6, 12, -14).stroke(innerStroke);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân cún con
      const d1 = createStubLeg(-10, 10, 6, 12, dogColor, undefined, displayedHeight);
      const d2 = createStubLeg(-3, 10, 6, 12, dogColor, undefined, displayedHeight);
      const d3 = createStubLeg(5, 10, 6, 12, dogColor, undefined, displayedHeight);
      const d4 = createStubLeg(12, 10, 6, 12, dogColor, undefined, displayedHeight);
      legs.push(d1, d2, d3, d4);
      bodyContainer.addChild(d1, d2, d3, d4);

      // Đầu cún: Tai cụp xinh, mũi đen, lưỡi hồng thè
      headContainer.position.set(-14, -8);
      const headG = new Graphics();
      headG.ellipse(-12, -4, 5, 8).fill(0xb07246).stroke(outerStroke);
      headG.ellipse(12, -4, 5, 8).fill(0xb07246).stroke(outerStroke);
      headG.roundRect(-11, -11, 22, 20, 10).fill(dogColor).stroke(outerStroke);
      headG.circle(-4, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(-5, -4, 0.9).fill(0xffffff);
      headG.circle(4, -3, 2.5).fill(STROKE_COLOR);
      headG.circle(3, -4, 0.9).fill(0xffffff);
      headG.ellipse(0, 1, 2.8, 2).fill(STROKE_COLOR);
      // Lưỡi hồng thè ra
      headG.roundRect(-2, 4, 4, 5, 2).fill(WORLD_COLORS.coralHover);
      // Má hồng
      headG.circle(-7, 0, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(7, 0, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }
  }

  // 4K-09: THỨ TỰ LAYER CHUẨN GIẢI PHẪU CHO TẤT CẢ SINH VẬT
  // Đảm bảo CUỐNG CHÂN LUÔN NẰM DƯỚI LAYER THÂN (legs.zIndex = 20..25 < bodyG.zIndex = 40)
  root.sortableChildren = true;
  bodyContainer.sortableChildren = true;

  shadow.zIndex = 5;
  bodyContainer.zIndex = 30;

  if (tailContainer) {
    tailContainer.zIndex = 15;
  }
  if (wings && wings[0]) {
    wings[0].zIndex = 18; // wingBack
  }

  // TẤT CẢ 4 CHÂN BẮT BUỘC ĐẶT Ở zIndex = 20..25 (NHỎ HƠN body.zIndex = 40)
  if (legs.length === 4) {
    // 2 chân sau (bl, br)
    legs[2]!.zIndex = 20;
    legs[3]!.zIndex = 20;
    // 2 chân trước (fl, fr)
    legs[0]!.zIndex = 25;
    legs[1]!.zIndex = 25;
  } else {
    for (const leg of legs) {
      leg.zIndex = 25;
    }
  }

  // THÂN CON VẬT (bodyG) ĐẶT Ở zIndex = 40 -> ĐÈ LÊN CUỐNG CHÂN
  if (bodyG) {
    bodyG.zIndex = 40;
  }

  if (wings && wings[1]) {
    wings[1].zIndex = 45; // wingFront
  }
  headContainer.zIndex = 60;

  bodyContainer.sortChildren();
  root.sortChildren();

  // 4K-09: PHỤ KIỆN POP-CULTURE EASTER EGG VUI NHỘN TRÊN ĐẦU THÚ:
  // 4L-03: ĐÃ XÓA pochitaHandle (quai giật hình chữ U ngược lơ lửng trên đỉnh đầu).
  // Thay bằng chuông cổ nhỏ xinh gắn ở cổ (y = 7) để đầu chó sạch đẹp không bị chữ U ngược lơ lửng
  switch (kind) {
    case 'dog': {
      const dogAccessory = new Graphics();
      dogAccessory.circle(0, 7, 2).fill(0xffb703).stroke({ color: 0x6B3A5B, width: 1.2 });
      headContainer.addChild(dogAccessory);
      break;
    }
    case 'cat': {
      // Mèo Hư Không (The Void — League of Legends): Ấn ký ngôi sao 4 cánh màu hồng tím (#F72585) trên trán
      const voidGem = new Graphics();
      voidGem
        .moveTo(0, -13)
        .lineTo(2.8, -10)
        .lineTo(0, -7)
        .lineTo(-2.8, -10)
        .closePath()
        .fill({ color: 0xF72585 })
        .stroke({ color: 0x6B3A5B, width: 1.2 });
      headContainer.addChild(voidGem);
      break;
    }
    case 'chicken': {
      // Gà Chiến Kung Fu (Kung Fu Panda / One-Punch): Dải băng đô võ sĩ màu đỏ hồng (#F72585) quấn trán
      const headband = new Graphics();
      headband
        .roundRect(-8.5, -11, 17, 3.2, 1.5)
        .fill({ color: 0xF72585 })
        .stroke({ color: 0x6B3A5B, width: 1.5 });
      headContainer.addChild(headband);
      break;
    }
    case 'duck': {
      // Vịt Khoa Học (Rick Sanchez Goggles): Cặp kính bảo hộ xanh bạc hà (#98E4D6) vắt trên trán
      const goggles = new Graphics();
      goggles
        .circle(-4.2, -11, 3.2)
        .circle(4.2, -11, 3.2)
        .fill({ color: 0x98E4D6 })
        .stroke({ color: 0x6B3A5B, width: 1.6 });
      headContainer.addChild(goggles);
      break;
    }
  }

  return {
    root,
    bodyContainer,
    headContainer,
    legs,
    tailContainer,
    wings,
    shadow,
    bodyG,
  };
}

/**
 * Tạo nhân vật Custom Mascot vector (cho ảnh tải lên người dùng)
 * Triệt tiêu hoàn toàn lỗi hiển thị khối trắng bo góc rỗng!
 */
function buildCustomMascotParts(avatarUrl: string, displayedHeight: number = 70): CreatureParts {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const legs: Container[] = [];

  const outerStroke = getCharacterOuterStrokeOptions(displayedHeight);
  const innerStroke = getCharacterInnerStrokeOptions(displayedHeight);

  // 1. Bóng đổ chân
  const shadow = new Graphics();
  shadow.ellipse(0, 22, 22, 6).fill({ color: STROKE_COLOR, alpha: 0.22 });
  root.addChild(shadow);
  root.addChild(bodyContainer);

  // 2. Chân hoạt hình nhún nhảy bên dưới
  const leg1 = createStubLeg(-10, 10, 7, 12, WORLD_COLORS.strokePlum, undefined, displayedHeight);
  const leg2 = createStubLeg(3, 10, 7, 12, WORLD_COLORS.strokePlum, undefined, displayedHeight);
  legs.push(leg1, leg2);
  bodyContainer.addChild(leg1, leg2);

  // 3. Khung viền Die-cut Sticker Vector chuẩn StyleKit
  const stickerBacking = new Graphics();
  stickerBacking
    .roundRect(-24, -36, 48, 48, 14)
    .fill(0xffffff)
    .stroke(outerStroke);
  bodyContainer.addChild(stickerBacking);

  // 4. Mascot Vector Face dự phòng (Fallback Mascot) — Đảm bảo KHÔNG BAO GIỜ bị rỗng trắng
  const fallbackFaceG = new Graphics();
  fallbackFaceG.roundRect(-20, -32, 40, 40, 10).fill(WORLD_COLORS.bgCream);
  // Mắt nhắm tít cười & Má hồng
  fallbackFaceG.moveTo(-11, -16).quadraticCurveTo(-7, -20, -3, -16).stroke(innerStroke);
  fallbackFaceG.moveTo(3, -16).quadraticCurveTo(7, -20, 11, -16).stroke(innerStroke);
  fallbackFaceG.circle(-10, -10, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
  fallbackFaceG.circle(10, -10, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.6 });
  // Miệng cười cute
  fallbackFaceG.arc(0, -9, 4, 0.2, Math.PI - 0.2).stroke(innerStroke);
  bodyContainer.addChild(fallbackFaceG);

  // 5. Nạp Sprite ảnh người dùng nếu có URL hợp lệ
  let avatarSprite: Sprite | undefined;
  if (avatarUrl && avatarUrl.trim().length > 0) {
    try {
      const texture = Texture.from(avatarUrl);
      avatarSprite = new Sprite(texture);
      avatarSprite.anchor.set(0.5, 0.5);
      avatarSprite.position.set(0, -12);

      const applyDimensions = () => {
        if (!avatarSprite) return;
        const origW = avatarSprite.texture.orig.width || avatarSprite.texture.source.width;
        const origH = avatarSprite.texture.orig.height || avatarSprite.texture.source.height;
        if (origW > 0 && origH > 0) {
          const maxDim = 40;
          const s = Math.min(maxDim / origW, maxDim / origH);
          avatarSprite.scale.set(s, s);
          // Khi ảnh đã nạp thành công, ẩn mặt dự phòng
          fallbackFaceG.visible = false;
        }
      };

      if (avatarSprite.texture.source.width > 0) {
        applyDimensions();
      } else {
        avatarSprite.texture.source.once('update', applyDimensions);
      }
      bodyContainer.addChild(avatarSprite);
    } catch {
      // Texture lỗi thì mặt dự phòng vẫn hiển thị đẹp đẽ
    }
  }

  // Anchor NameBubble trên đầu
  headContainer.position.set(0, -40);
  bodyContainer.addChild(headContainer);

  return {
    root,
    bodyContainer,
    headContainer,
    legs,
    shadow,
    avatarSprite,
  };
}

/**
 * XUẤT XƯỞNG SINH VẬT VECTOR CHUẨN STYLEKIT (CONTRACTS.md Section 5)
 * 
 * Hỗ trợ:
 * - 7 loài thú preset: bò, gà, vịt, mèo, thỏ, gấu, chó
 * - Thú cảnh nền: chó, mèo, chim
 * - Mascot Custom Sticker từ ảnh tải lên
 * - Co giãn kích thước theo actorScale (1.0, 1.35, 1.7)
 * - Tương thích hoàn toàn với Actor Registry (applyEffect, setPose, resetActor)
 */
export function buildCreature(
  kind: BackgroundCreatureKind | string,
  variant: number = 0,
  scale: number = 1.0
): CreatureActor {
  const parsedKind = parseCreatureKind(kind);
  const isCustom = !parsedKind && typeof kind === 'string' && kind.length > 0;
  const effectiveKind: BackgroundCreatureKind = parsedKind ?? 'dog';

  const parts = isCustom
    ? buildCustomMascotParts(kind, 70)
    : buildCreatureParts(effectiveKind, variant, 70);

  const baseHeadX = parts.headContainer.x;
  const baseHeadY = parts.headContainer.y;
  const baseBodyX = parts.bodyContainer.x;
  const baseBodyY = parts.bodyContainer.y;

  const resetCreaturePose = (): void => {
    parts.bodyContainer.position.set(baseBodyX, baseBodyY);
    parts.bodyContainer.rotation = 0;
    parts.bodyContainer.scale.set(1, 1);
    parts.bodyContainer.skew.set(0, 0);
    parts.headContainer.position.set(baseHeadX, baseHeadY);
    parts.headContainer.rotation = 0;
    parts.headContainer.scale.set(1, 1);
    if (parts.wings) {
      parts.wings.forEach((w) => {
        w.rotation = 0;
      });
    }
    parts.legs.forEach((leg) => {
      leg.rotation = 0;
    });
    if (parts.tailContainer) {
      parts.tailContainer.rotation = 0;
    }
  };

  let walkPhase = Math.random() * Math.PI * 2;
  let flailPhase = 0;
  let currentScale = scale;

  if (scale !== 1.0) {
    parts.root.scale.set(scale);
  }

  const setActorPose = (pose: PoseType, _opts?: PoseOptions): void => {
    void _opts;
    actor.currentPose = pose;

    switch (pose) {
      case 'walk':
        resetCreaturePose();
        break;

      case 'dangle':
        // Thõng chân buông xuôi, lơ lửng như bị túm sau gáy
        parts.bodyContainer.position.set(baseBodyX, baseBodyY);
        parts.bodyContainer.rotation = 0;
        parts.headContainer.position.set(baseHeadX, baseHeadY);
        parts.headContainer.rotation = 0.12;
        parts.legs.forEach((l) => (l.rotation = 0.2));
        if (parts.tailContainer) parts.tailContainer.rotation = 0.15;
        break;

      case 'armsUp':
        // Giơ chân trước / cánh lên trời
        parts.bodyContainer.position.set(baseBodyX, baseBodyY);
        parts.headContainer.position.set(baseHeadX, baseHeadY);
        if (parts.wings) {
          parts.wings.forEach((w) => (w.rotation = -1.2));
        } else if (parts.legs.length >= 4) {
          parts.legs[0]!.rotation = -1.4;
          parts.legs[1]!.rotation = -1.4;
        }
        break;

      case 'coverBoxers':
      case 'holdSkirt':
        // E thẹn, co rúm người lấy chân trước / cánh che bụng
        parts.bodyContainer.position.set(baseBodyX, baseBodyY + 2.5);
        parts.bodyContainer.rotation = 0.08;
        parts.headContainer.position.set(baseHeadX, baseHeadY + 1.5);
        parts.headContainer.rotation = -0.12;
        if (parts.wings) {
          parts.wings.forEach((w, idx) => (w.rotation = idx === 0 ? 0.6 : -0.6));
        } else if (parts.legs.length >= 4) {
          parts.legs[0]!.rotation = 0.75;
          parts.legs[1]!.rotation = -0.75;
          parts.legs[2]!.rotation = 0.2;
          parts.legs[3]!.rotation = 0.2;
        } else if (parts.legs.length >= 2) {
          parts.legs[0]!.rotation = 0.3;
          parts.legs[1]!.rotation = -0.3;
        }
        if (parts.tailContainer) parts.tailContainer.rotation = -0.35;
        break;

      case 'swim':
        // Đạp chân bơi lội, thân nằm ngang nhẹ
        parts.bodyContainer.position.set(baseBodyX, baseBodyY);
        parts.bodyContainer.rotation = -0.15;
        parts.headContainer.position.set(baseHeadX, baseHeadY - 1);
        parts.headContainer.rotation = 0.1;
        break;

      case 'flail':
      case 'panicRun':
        // Sẽ được diễn hoạt liên tục trong playFlail / playPanic
        break;
    }
  };

  const actor: CreatureActor = {
    id: `creature-${effectiveKind}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    kind: 'creature',
    creatureKind: effectiveKind as CreatureKind,
    variant,
    root: parts.root,
    bodyContainer: parts.bodyContainer,
    headContainer: parts.headContainer,
    legs: parts.legs,
    tailContainer: parts.tailContainer,
    wings: parts.wings,
    bodyG: parts.bodyG,
    isCustomAvatar: isCustom,
    avatarSprite: parts.avatarSprite,
    currentPose: 'walk',
    x: 0,
    y: 0,
    baseHeadX,
    baseHeadY,
    baseBodyX,
    baseBodyY,

    getFootY(): number {
      return this.y + 22 * currentScale;
    },

    setScale(s: number): void {
      currentScale = s;
      this.root.scale.set(s);
    },

    playWalk(delta: number): void {
      walkPhase += 0.18 * delta;

      // 1. Nhún thân hình squash & stretch đáng yêu
      const bob = Math.abs(Math.sin(walkPhase * 2)) * 2.5;
      parts.bodyContainer.position.set(baseBodyX, baseBodyY - bob);
      const squash = Math.sin(walkPhase * 2) * 0.05;
      parts.bodyContainer.scale.x = 1 + squash;
      parts.bodyContainer.scale.y = 1 - squash;
      parts.bodyContainer.rotation = Math.sin(walkPhase * 0.5) * 0.05;

      // 2. Bước chân so le nhịp nhàng
      if (parts.legs.length === 4) {
        const swing = Math.sin(walkPhase) * 0.35;
        parts.legs[0]!.rotation = swing;
        parts.legs[1]!.rotation = -swing;
        parts.legs[2]!.rotation = -swing;
        parts.legs[3]!.rotation = swing;
      } else if (parts.legs.length === 2) {
        const swing = Math.sin(walkPhase) * 0.45;
        parts.legs[0]!.rotation = swing;
        parts.legs[1]!.rotation = -swing;
      }

      // 3. Giữ đúng vị trí đầu giải phẫu (baseHeadX, baseHeadY) + nhịp gật nhẹ:
      parts.headContainer.position.set(
        baseHeadX + Math.sin(walkPhase) * 0.8,
        baseHeadY - bob * 0.85 + Math.cos(walkPhase * 2) * 1.0
      );
      parts.headContainer.rotation = Math.sin(walkPhase) * 0.06;

      // 4. Đuôi ngoe nguẩy
      if (parts.tailContainer) {
        parts.tailContainer.rotation = Math.sin(walkPhase * 2.8) * 0.35;
      }

      // 5. Cánh vỗ nhẹ
      if (parts.wings) {
        parts.wings.forEach((w, idx) => {
          w.rotation = Math.sin(walkPhase * 2 + idx * Math.PI) * 0.15;
        });
      }

      this.root.x = this.x;
      this.root.y = this.y;
    },

    playPanic(delta: number): void {
      walkPhase += delta * 0.42; // Tần số chạy hoảng loạn nhanh
      const hop = Math.abs(Math.sin(walkPhase)) * 5.5;
      parts.bodyContainer.position.set(baseBodyX, baseBodyY - hop);
      parts.bodyContainer.rotation = Math.sin(walkPhase) * 0.14;

      // [4I-01 FIX]: BẮT BUỘC giữ nguyên baseHeadX, baseHeadY để đầu KHÔNG bị kéo tụt về giữa thân (0, 0)!
      parts.headContainer.position.set(
        baseHeadX + Math.sin(walkPhase * 1.5) * 1.8,
        baseHeadY - hop * 0.95 - Math.abs(Math.cos(walkPhase)) * 2.2
      );
      parts.headContainer.rotation = Math.sin(walkPhase * 1.5) * 0.18;

      const fastSwing = Math.sin(walkPhase * 1.4) * 0.52;
      if (parts.legs.length === 4) {
        parts.legs[0]!.rotation = fastSwing;
        parts.legs[1]!.rotation = -fastSwing;
        parts.legs[2]!.rotation = -fastSwing;
        parts.legs[3]!.rotation = fastSwing;
      } else if (parts.legs.length === 2) {
        parts.legs[0]!.rotation = fastSwing;
        parts.legs[1]!.rotation = -fastSwing;
      }
      if (parts.wings) {
        parts.wings.forEach((w, idx) => {
          w.rotation = (idx === 0 ? 0.45 : -0.45) + Math.sin(walkPhase * 2.2 + idx * Math.PI) * 0.45;
        });
      }
      if (parts.tailContainer) {
        parts.tailContainer.rotation = Math.sin(walkPhase * 4) * 0.5;
      }

      this.root.x = this.x;
      this.root.y = this.y;
    },

    playFlail(delta: number): void {
      flailPhase += delta * 0.48;
      parts.bodyContainer.position.set(baseBodyX, baseBodyY + Math.sin(flailPhase * 2) * 2.0);
      parts.bodyContainer.rotation = Math.sin(flailPhase * 1.2) * 0.22;
      const panicStretch = Math.sin(flailPhase * 3) * 0.12;
      parts.bodyContainer.scale.x = 1 - panicStretch;
      parts.bodyContainer.scale.y = 1 + panicStretch;

      // [4I-01 FIX]: Giữ nguyên baseHeadX, baseHeadY khi vùng vẫy trên không:
      parts.headContainer.position.set(
        baseHeadX + Math.sin(flailPhase * 2) * 2.0,
        baseHeadY + Math.cos(flailPhase * 2) * 2.0
      );
      parts.headContainer.rotation = Math.sin(flailPhase * 1.8) * 0.25;

      // Chân đạp loạn xạ trên không
      const flailSwing = Math.sin(flailPhase * 2.0) * 0.65;
      parts.legs.forEach((leg, i) => {
        leg.rotation = (i % 2 === 0 ? flailSwing : -flailSwing) + Math.sin(flailPhase * 3.5 + i * 1.6) * 0.25;
      });

      // Đuôi giật liên hồi
      if (parts.tailContainer) {
        parts.tailContainer.rotation = Math.sin(flailPhase * 5) * 0.65;
      }

      // Cánh vỗ lia lịa
      if (parts.wings) {
        parts.wings.forEach((w, idx) => {
          w.rotation = (idx === 0 ? 0.6 : -0.6) + Math.sin(flailPhase * 2.5 + idx * Math.PI) * 0.55;
        });
      }

      this.root.x = this.x;
      this.root.y = this.y;
    },

    applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void {
      const intensity = opts?.intensity ?? 1.0;

      switch (effect) {
        case 'panic':
        case 'lift':
          setActorPose('flail');
          break;
        case 'freeze':
          parts.bodyContainer.rotation = 0;
          parts.legs.forEach((l) => (l.rotation = 0));
          break;
        case 'shake':
          parts.bodyContainer.x = (Math.random() - 0.5) * 6 * intensity;
          break;
        case 'highlight':
          parts.bodyContainer.tint = opts?.color ?? WORLD_COLORS.butter;
          break;
        case 'float':
          setActorPose('dangle');
          break;
        case 'wind':
          parts.bodyContainer.skew.x = (opts?.direction ?? 1) * 0.2 * intensity;
          break;
      }
    },

    setPose(pose: PoseType, opts?: PoseOptions): void {
      setActorPose(pose, opts);
    },

    resetActor(): void {
      setActorPose('walk');
      parts.bodyContainer.tint = 0xffffff;
    },

    resetPose(): void {
      resetCreaturePose();
    },
    shadow: parts.shadow,
  };

  return actor;
}

/**
 * Tạo huy hiệu Avatar Sticker vector cho thú cưng qua StyleKit
 */
export function buildCreatureAvatar(kind: CreatureKind | string, size: number = 64): Container {
  const container = new Container();
  const parsed = parseCreatureKind(kind) ?? 'cow';
  const creature = buildCreature(parsed, 0);

  // Khung tròn die-cut sticker
  const backing = new Graphics();
  const r = size / 2;
  backing
    .circle(0, 0, r)
    .fill(0xffffff)
    .stroke({ width: 2.5, color: STROKE_COLOR, join: 'round', cap: 'round' });
  container.addChild(backing);

  // Đặt sinh vật vào giữa huy hiệu
  creature.root.scale.set(size / 70);
  creature.root.position.set(0, -2);
  container.addChild(creature.root);

  return container;
}
