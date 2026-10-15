import { Container, Graphics, type StrokeStyle } from 'pixi.js';
import { WORLD_COLORS } from '../types';
import type { PoseType, PoseOptions } from '../person-sprite';

export type CreatureKind = 'cow' | 'chicken' | 'duck' | 'cat' | 'rabbit' | 'bear' | 'dog';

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
}

export interface CreatureActor extends Actor {
  kind: 'creature';
  creatureKind: CreatureKind;
  variant: number;
  bodyContainer: Container;
  headContainer: Container;
  legs: Container[];
  tailContainer?: Container;
  wings?: Container[];
  playWalk(delta: number): void;
  playFlail(delta: number): void;
  getFootY(): number;
  currentPose: PoseType;
}

const STROKE_THICK: StrokeStyle = { width: 2.5, color: WORLD_COLORS.strokePlum };
const STROKE_THIN: StrokeStyle = { width: 1.5, color: WORLD_COLORS.strokePlum };

/**
 * Tạo chân thú bipedal hoặc quadrupedal
 */
function createStubLeg(
  x: number,
  y: number,
  w: number,
  h: number,
  fillColor: number,
  pawColor?: number
): Container {
  const leg = new Container();
  leg.position.set(x, y);
  const g = new Graphics();
  g.roundRect(-w / 2, 0, w, h, 3).fill(fillColor).stroke(STROKE_THICK);
  if (pawColor !== undefined) {
    g.roundRect(-w / 2, h - 4, w, 4, 2).fill(pawColor);
  }
  leg.addChild(g);
  return leg;
}

/**
 * Xây dựng các bộ phận vector cho từng loài thú theo Design Tokens & Style Guide
 */
function buildCreatureParts(kind: CreatureKind, variant: number = 0): CreatureParts {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const legs: Container[] = [];
  let tailContainer: Container | undefined;
  let wings: Container[] | undefined;

  // 1. Bóng đổ hoạt hình mận tím nhạt dưới chân
  const shadow = new Graphics();
  shadow.ellipse(0, 22, 22, 6).fill({ color: WORLD_COLORS.strokePlum, alpha: 0.22 });
  root.addChild(shadow);

  // Đặt z-ordering
  root.addChild(bodyContainer);

  switch (kind) {
    case 'cow': {
      // --- BÒ SỮA SIÊU CUTE ---
      // Thân: Trắng kem, có các đốm mận tím đậm #6B3A5B
      const bodyG = new Graphics();
      bodyG.roundRect(-20, -10, 40, 26, 12).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      // Đốm bò sữa mận đậm
      bodyG.ellipse(-8, -2, 7, 5).fill(WORLD_COLORS.strokePlum);
      bodyG.ellipse(10, 4, 6, 7).fill(WORLD_COLORS.strokePlum);
      bodyG.circle(-14, 6, 4).fill(WORLD_COLORS.strokePlum);
      bodyContainer.addChild(bodyG);

      // Đuôi có chỏm lông
      tailContainer = new Container();
      tailContainer.position.set(18, -4);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).quadraticCurveTo(8, 6, 6, 16).stroke(STROKE_THICK);
      tailG.ellipse(6, 17, 3.5, 5).fill(WORLD_COLORS.strokePlum);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 chân móng guốc mận đậm
      const fl = createStubLeg(-12, 10, 7, 14, WORLD_COLORS.bgCream, WORLD_COLORS.strokePlum);
      const fr = createStubLeg(-4, 10, 7, 14, WORLD_COLORS.bgCream, WORLD_COLORS.strokePlum);
      const bl = createStubLeg(6, 10, 7, 14, WORLD_COLORS.bgCream, WORLD_COLORS.strokePlum);
      const br = createStubLeg(14, 10, 7, 14, WORLD_COLORS.bgCream, WORLD_COLORS.strokePlum);
      legs.push(fl, fr, bl, br);
      bodyContainer.addChild(fl, fr, bl, br);

      // Đầu bò
      headContainer.position.set(-18, -6);
      const headG = new Graphics();
      // Sừng vàng bơ bo tròn
      headG.poly([-9, -12, -14, -22, -6, -17]).fill(WORLD_COLORS.butter).stroke(STROKE_THIN);
      headG.poly([9, -12, 14, -22, 6, -17]).fill(WORLD_COLORS.butter).stroke(STROKE_THIN);
      // Tai vểnh hai bên có lòng tai hồng
      headG.ellipse(-14, -8, 6, 4).fill(WORLD_COLORS.bgCream).stroke(STROKE_THIN);
      headG.ellipse(-14, -8, 3.5, 2.2).fill(WORLD_COLORS.accentPink);
      headG.ellipse(14, -8, 6, 4).fill(WORLD_COLORS.bgCream).stroke(STROKE_THIN);
      headG.ellipse(14, -8, 3.5, 2.2).fill(WORLD_COLORS.accentPink);
      // Khối đầu tròn
      headG.roundRect(-12, -14, 24, 22, 10).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      // Đốm trán
      headG.ellipse(-4, -10, 5, 4).fill(WORLD_COLORS.strokePlum);
      // Mắt to tròn long lanh
      headG.circle(-5, -6, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-6, -7, 0.9).fill(0xffffff);
      headG.circle(5, -6, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(4, -7, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(-9, -2, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(9, -2, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      // Mũi hồng bầu bĩnh có lỗ mũi
      headG.roundRect(-9, 0, 18, 12, 6).fill(0xffd1dc).stroke(STROKE_THICK);
      headG.ellipse(-4, 6, 1.8, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.ellipse(4, 6, 1.8, 2.5).fill(WORLD_COLORS.strokePlum);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'chicken': {
      // --- GÀ MÀO ĐỎ NĂNG ĐỘNG ---
      // Thân: Tròn xoe màu kem / vàng bơ
      const bodyColor = variant % 2 === 0 ? WORLD_COLORS.bgCream : WORLD_COLORS.butter;
      const bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(bodyColor).stroke(STROKE_THICK);
      // Lông đuôi nhọn vểnh cao
      bodyG.poly([12, -4, 22, -16, 16, 2]).fill(bodyColor).stroke(STROKE_THICK);
      bodyG.poly([14, -2, 25, -10, 18, 6]).fill(WORLD_COLORS.accentPink).stroke(STROKE_THIN);
      bodyContainer.addChild(bodyG);

      // Cánh gà: 2 cánh (cánh sau và cánh trước)
      const wingBack = new Container();
      wingBack.position.set(2, -3);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-7, -4, 14, 11, 5).fill(bodyColor).stroke(STROKE_THIN);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -2);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-8, -4, 16, 12, 6).fill(bodyColor).stroke(STROKE_THICK);
      wingFrontG.moveTo(-4, 4).lineTo(4, 4).stroke(STROKE_THIN);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân gà có ngón xòe màu vàng cam
      const legL = new Container();
      legL.position.set(-6, 10);
      const legLG = new Graphics();
      legLG.moveTo(0, 0).lineTo(0, 12).stroke({ width: 2, color: 0xffa726 });
      legLG.moveTo(0, 12).lineTo(-4, 14).stroke({ width: 2, color: 0xffa726 });
      legLG.moveTo(0, 12).lineTo(4, 14).stroke({ width: 2, color: 0xffa726 });
      legL.addChild(legLG);

      const legR = new Container();
      legR.position.set(6, 10);
      const legRG = new Graphics();
      legRG.moveTo(0, 0).lineTo(0, 12).stroke({ width: 2, color: 0xffa726 });
      legRG.moveTo(0, 12).lineTo(-4, 14).stroke({ width: 2, color: 0xffa726 });
      legRG.moveTo(0, 12).lineTo(4, 14).stroke({ width: 2, color: 0xffa726 });
      legR.addChild(legRG);

      legs.push(legL, legR);
      bodyContainer.addChild(legL, legR);

      // Đầu gà: Mào đỏ dâu tây, mỏ vàng, yếm đỏ
      headContainer.position.set(-14, -10);
      const headG = new Graphics();
      // Mào đỏ dâu tây
      headG.circle(-3, -16, 4).fill(WORLD_COLORS.dangerSoft).stroke(STROKE_THIN);
      headG.circle(2, -18, 4.5).fill(WORLD_COLORS.dangerSoft).stroke(STROKE_THIN);
      headG.circle(7, -15, 3.8).fill(WORLD_COLORS.dangerSoft).stroke(STROKE_THIN);
      // Đầu tròn
      headG.roundRect(-10, -12, 20, 18, 9).fill(bodyColor).stroke(STROKE_THICK);
      // Mắt
      headG.circle(-2, -4, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-3, -5, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(3, -1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
      // Mỏ vàng nhọn
      headG.poly([-9, -4, -17, -1, -9, 2]).fill(0xffb703).stroke(STROKE_THICK);
      // Yếm đỏ dưới mỏ
      headG.ellipse(-7, 5, 3, 4.5).fill(WORLD_COLORS.dangerSoft).stroke(STROKE_THIN);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'duck': {
      // --- VỊT VÀNG NGỐ ---
      // Thân: Vàng bơ mềm mại, đuôi nhỏ vểnh
      const bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(WORLD_COLORS.butter).stroke(STROKE_THICK);
      bodyG.poly([12, 0, 22, -6, 16, 6]).fill(WORLD_COLORS.butter).stroke(STROKE_THICK);
      bodyContainer.addChild(bodyG);

      // Cánh vịt: 2 cánh (cánh sau và cánh trước)
      const wingBack = new Container();
      wingBack.position.set(2, -2);
      const wingBackG = new Graphics();
      wingBackG.roundRect(-6, -4, 13, 11, 5).fill(WORLD_COLORS.butter).stroke(STROKE_THIN);
      wingBack.addChild(wingBackG);

      const wingFront = new Container();
      wingFront.position.set(-2, -1);
      const wingFrontG = new Graphics();
      wingFrontG.roundRect(-7, -4, 15, 12, 6).fill(WORLD_COLORS.butter).stroke(STROKE_THICK);
      wingFront.addChild(wingFrontG);

      wings = [wingBack, wingFront];
      bodyContainer.addChild(wingBack, wingFront);

      // 2 Chân màng bẹt bơi lội màu cam san hô
      const makeWebbedFoot = (x: number) => {
        const c = new Container();
        c.position.set(x, 10);
        const g = new Graphics();
        g.roundRect(-2, 0, 4, 10, 2).fill(WORLD_COLORS.coralHover).stroke(STROKE_THIN);
        // Bàn chân có màng
        g.poly([-6, 10, 6, 10, 4, 14, -4, 14]).fill(WORLD_COLORS.coralHover).stroke(STROKE_THIN);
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
      // Chỏm lông
      headG.moveTo(-2, -14).quadraticCurveTo(-1, -20, 2, -15).stroke(STROKE_THICK);
      // Đầu tròn
      headG.roundRect(-10, -12, 20, 18, 9).fill(WORLD_COLORS.butter).stroke(STROKE_THICK);
      // Mắt
      headG.circle(-1, -4, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-2, -5, 0.9).fill(0xffffff);
      headG.circle(5, -1, 2.5).fill({ color: WORLD_COLORS.coralHover, alpha: 0.5 });
      // Mỏ bẹt ngang san hô
      headG.roundRect(-19, 0, 13, 8, 4).fill(WORLD_COLORS.coralHover).stroke(STROKE_THICK);
      headG.moveTo(-18, 4).lineTo(-8, 4).stroke(STROKE_THIN);
      headG.circle(-14, 2, 0.9).fill(WORLD_COLORS.strokePlum);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'cat': {
      // --- MÈO MƯỚP DỄ THƯƠNG ---
      const catColor = variant % 2 === 0 ? WORLD_COLORS.lavender : 0xb07246;
      const bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(catColor).stroke(STROKE_THICK);
      bodyContainer.addChild(bodyG);

      // Đuôi dài uốn lượn
      tailContainer = new Container();
      tailContainer.position.set(15, 2);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).bezierCurveTo(12, -4, 16, -18, 22, -16).stroke({ width: 3.5, color: catColor });
      tailG.moveTo(0, 0).bezierCurveTo(12, -4, 16, -18, 22, -16).stroke(STROKE_THIN);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân mèo
      const c1 = createStubLeg(-10, 10, 6, 12, catColor);
      const c2 = createStubLeg(-3, 10, 6, 12, catColor);
      const c3 = createStubLeg(5, 10, 6, 12, catColor);
      const c4 = createStubLeg(12, 10, 6, 12, catColor);
      legs.push(c1, c2, c3, c4);
      bodyContainer.addChild(c1, c2, c3, c4);

      // Đầu mèo: Tai nhọn tam giác, ria mép, chuông vàng
      headContainer.position.set(-14, -8);
      const headG = new Graphics();
      // Tai tam giác
      headG.poly([-11, -8, -14, -20, -5, -12]).fill(catColor).stroke(STROKE_THICK);
      headG.poly([-10, -9, -12, -17, -6, -12]).fill(WORLD_COLORS.accentPink);
      headG.poly([5, -12, 14, -20, 11, -8]).fill(catColor).stroke(STROKE_THICK);
      headG.poly([6, -12, 12, -17, 10, -9]).fill(WORLD_COLORS.accentPink);
      // Mặt mèo tròn
      headG.roundRect(-12, -12, 24, 20, 10).fill(catColor).stroke(STROKE_THICK);
      // Mắt
      headG.circle(-5, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-6, -4, 0.9).fill(0xffffff);
      headG.circle(5, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(4, -4, 0.9).fill(0xffffff);
      // Mũi và miệng chữ w
      headG.poly([-2, 1, 2, 1, 0, 3]).fill(WORLD_COLORS.accentPink);
      headG.arc(-2, 4, 2, 0.1, Math.PI - 0.2).stroke(STROKE_THIN);
      headG.arc(2, 4, 2, 0.2, Math.PI - 0.1).stroke(STROKE_THIN);
      // Ria mép
      headG.moveTo(-16, 2).lineTo(-9, 3).stroke(STROKE_THIN);
      headG.moveTo(-16, 6).lineTo(-9, 5).stroke(STROKE_THIN);
      headG.moveTo(16, 2).lineTo(9, 3).stroke(STROKE_THIN);
      headG.moveTo(16, 6).lineTo(9, 5).stroke(STROKE_THIN);
      // Má hồng
      headG.circle(-8, 1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(8, 1, 2.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      // Chuông vàng bơ
      headG.circle(0, 9, 3).fill(WORLD_COLORS.butter).stroke(STROKE_THIN);
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'rabbit': {
      // --- THỎ TRẮNG TAI DÀI ---
      const bodyG = new Graphics();
      bodyG.roundRect(-15, -10, 30, 24, 12).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      bodyContainer.addChild(bodyG);

      // Đuôi bông xù tròn trĩnh
      tailContainer = new Container();
      tailContainer.position.set(15, 4);
      const tailG = new Graphics();
      tailG.circle(0, 0, 5).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân thỏ
      const r1 = createStubLeg(-9, 10, 6, 12, WORLD_COLORS.bgCream);
      const r2 = createStubLeg(-3, 10, 6, 12, WORLD_COLORS.bgCream);
      const r3 = createStubLeg(4, 10, 7, 12, WORLD_COLORS.bgCream);
      const r4 = createStubLeg(11, 10, 7, 12, WORLD_COLORS.bgCream);
      legs.push(r1, r2, r3, r4);
      bodyContainer.addChild(r1, r2, r3, r4);

      // Đầu thỏ & đôi tai dài vểnh
      headContainer.position.set(-13, -8);
      const headG = new Graphics();
      // Tai thỏ dài
      headG.roundRect(-8, -26, 6, 20, 3).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      headG.roundRect(-7, -23, 4, 14, 2).fill(WORLD_COLORS.accentPink);
      headG.roundRect(2, -26, 6, 20, 3).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      headG.roundRect(3, -23, 4, 14, 2).fill(WORLD_COLORS.accentPink);
      // Khuôn mặt tròn
      headG.roundRect(-11, -11, 22, 19, 9).fill(WORLD_COLORS.bgCream).stroke(STROKE_THICK);
      // Mắt
      headG.circle(-4, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-5, -4, 0.9).fill(0xffffff);
      headG.circle(4, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(3, -4, 0.9).fill(0xffffff);
      // Mũi và răng thỏ
      headG.poly([-2, 1, 2, 1, 0, 3]).fill(WORLD_COLORS.accentPink);
      headG.roundRect(-2, 4, 4, 3, 1).fill(0xffffff).stroke(STROKE_THIN);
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
      const bodyG = new Graphics();
      bodyG.roundRect(-18, -12, 36, 28, 14).fill(bearColor).stroke(STROKE_THICK);
      bodyContainer.addChild(bodyG);

      // Đuôi cộc tròn
      tailContainer = new Container();
      tailContainer.position.set(17, 3);
      const tailG = new Graphics();
      tailG.circle(0, 0, 4.5).fill(bearColor).stroke(STROKE_THICK);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân gấu to vững chắc
      const b1 = createStubLeg(-12, 12, 8, 13, bearColor, WORLD_COLORS.strokePlum);
      const b2 = createStubLeg(-3, 12, 8, 13, bearColor, WORLD_COLORS.strokePlum);
      const b3 = createStubLeg(5, 12, 8, 13, bearColor, WORLD_COLORS.strokePlum);
      const b4 = createStubLeg(13, 12, 8, 13, bearColor, WORLD_COLORS.strokePlum);
      legs.push(b1, b2, b3, b4);
      bodyContainer.addChild(b1, b2, b3, b4);

      // Đầu gấu & tai tròn
      headContainer.position.set(-16, -10);
      const headG = new Graphics();
      // Tai tròn
      headG.circle(-10, -10, 5.5).fill(bearColor).stroke(STROKE_THICK);
      headG.circle(-10, -10, 3).fill(WORLD_COLORS.bgCream);
      headG.circle(10, -10, 5.5).fill(bearColor).stroke(STROKE_THICK);
      headG.circle(10, -10, 3).fill(WORLD_COLORS.bgCream);
      // Đầu tròn mũm mĩm
      headG.roundRect(-13, -13, 26, 23, 11).fill(bearColor).stroke(STROKE_THICK);
      // Mõm tròn màu kem ấm áp
      headG.roundRect(-8, -2, 16, 12, 6).fill(WORLD_COLORS.bgCream).stroke(STROKE_THIN);
      // Mũi đen gấu
      headG.ellipse(0, 1, 3.5, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.moveTo(0, 3).lineTo(0, 6).stroke(STROKE_THIN);
      // Mắt
      headG.circle(-6, -4, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-7, -5, 0.9).fill(0xffffff);
      headG.circle(6, -4, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(5, -5, 0.9).fill(0xffffff);
      // Má hồng
      headG.circle(-9, 1, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headG.circle(9, 1, 3).fill({ color: WORLD_COLORS.accentPink, alpha: 0.5 });
      headContainer.addChild(headG);
      bodyContainer.addChild(headContainer);
      break;
    }

    case 'dog':
    default: {
      // --- CÚN CON TINH NGHỊCH ---
      const dogColor = variant % 2 === 0 ? WORLD_COLORS.butter : WORLD_COLORS.skinTan;
      const bodyG = new Graphics();
      bodyG.roundRect(-16, -10, 32, 24, 12).fill(dogColor).stroke(STROKE_THICK);
      // Đốm lưng cún
      bodyG.ellipse(2, -4, 6, 4).fill(0xb07246);
      bodyContainer.addChild(bodyG);

      // Đuôi vẫy mừng
      tailContainer = new Container();
      tailContainer.position.set(16, 0);
      const tailG = new Graphics();
      tailG.moveTo(0, 0).quadraticCurveTo(8, -6, 12, -14).stroke({ width: 3.5, color: dogColor });
      tailG.moveTo(0, 0).quadraticCurveTo(8, -6, 12, -14).stroke(STROKE_THIN);
      tailContainer.addChild(tailG);
      bodyContainer.addChild(tailContainer);

      // 4 Chân cún con
      const d1 = createStubLeg(-10, 10, 6, 12, dogColor);
      const d2 = createStubLeg(-3, 10, 6, 12, dogColor);
      const d3 = createStubLeg(5, 10, 6, 12, dogColor);
      const d4 = createStubLeg(12, 10, 6, 12, dogColor);
      legs.push(d1, d2, d3, d4);
      bodyContainer.addChild(d1, d2, d3, d4);

      // Đầu cún: Tai cụp xinh, mũi đen, lưỡi hồng thè
      headContainer.position.set(-14, -8);
      const headG = new Graphics();
      // Tai cụp
      headG.ellipse(-12, -4, 5, 8).fill(0xb07246).stroke(STROKE_THICK);
      headG.ellipse(12, -4, 5, 8).fill(0xb07246).stroke(STROKE_THICK);
      // Đầu cún
      headG.roundRect(-11, -11, 22, 20, 10).fill(dogColor).stroke(STROKE_THICK);
      // Mắt
      headG.circle(-4, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(-5, -4, 0.9).fill(0xffffff);
      headG.circle(4, -3, 2.5).fill(WORLD_COLORS.strokePlum);
      headG.circle(3, -4, 0.9).fill(0xffffff);
      // Mũi cún xinh
      headG.ellipse(0, 1, 2.8, 2).fill(WORLD_COLORS.strokePlum);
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

  return {
    root,
    bodyContainer,
    headContainer,
    legs,
    tailContainer,
    wings,
    shadow,
  };
}

/**
 * Xuất xưởng sinh vật chuẩn vector style guide (CONTRACTS.md Section 5)
 */
export function buildCreature(kind: CreatureKind, variant: number = 0): CreatureActor {
  const parts = buildCreatureParts(kind, variant);
  let walkPhase = Math.random() * Math.PI * 2;
  let flailPhase = 0;

  const setActorPose = (pose: PoseType, _opts?: PoseOptions): void => {
    void _opts;
    actor.currentPose = pose;
    if (pose === 'walk') {
      parts.bodyContainer.rotation = 0;
      parts.bodyContainer.x = 0;
      parts.bodyContainer.skew.x = 0;
      parts.bodyContainer.tint = 0xffffff;
    } else if (pose === 'dangle') {
      // Thõng chân buông xuôi, lơ lửng
      parts.legs.forEach((l) => (l.rotation = 0.15));
      if (parts.tailContainer) parts.tailContainer.rotation = 0.1;
    }
  };

  const actor: CreatureActor = {
    id: `creature-${kind}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    kind: 'creature',
    creatureKind: kind,
    variant,
    root: parts.root,
    bodyContainer: parts.bodyContainer,
    headContainer: parts.headContainer,
    legs: parts.legs,
    tailContainer: parts.tailContainer,
    wings: parts.wings,
    currentPose: 'walk',
    x: 0,
    y: 0,

    getFootY(): number {
      return this.y + 22;
    },

    playWalk(delta: number): void {
      walkPhase += 0.14 * delta;

      // 1. Nhún thân hình squash & stretch đáng yêu
      const bob = Math.abs(Math.sin(walkPhase * 2)) * 2.8;
      parts.bodyContainer.y = -bob;
      const squash = Math.sin(walkPhase * 2) * 0.05;
      parts.bodyContainer.scale.x = 1 + squash;
      parts.bodyContainer.scale.y = 1 - squash;

      // 2. Bước chân lệch nhau nhịp nhàng (bipedal hoặc quadrupedal)
      if (parts.legs.length === 4) {
        // Quadrupedal: Cặp chân chéo bước so le
        const legSwing = Math.sin(walkPhase) * 0.42;
        parts.legs[0]!.rotation = legSwing;
        parts.legs[1]!.rotation = -legSwing;
        parts.legs[2]!.rotation = -legSwing;
        parts.legs[3]!.rotation = legSwing;
      } else if (parts.legs.length === 2) {
        // Bipedal (gà, vịt): 2 chân so le
        const legSwing = Math.sin(walkPhase) * 0.52;
        parts.legs[0]!.rotation = legSwing;
        parts.legs[1]!.rotation = -legSwing;
      }

      // 3. Đầu lắc lư nhịp nhàng
      parts.headContainer.rotation = Math.sin(walkPhase * 2) * 0.06;
      parts.headContainer.y = -8 + Math.sin(walkPhase * 2) * 1.2;

      // 4. Đuôi ngoe nguẩy
      if (parts.tailContainer) {
        parts.tailContainer.rotation = Math.sin(walkPhase * 2.8) * 0.35;
      }

      // 5. Cánh vỗ nhẹ
      if (parts.wings) {
        parts.wings.forEach((w, idx) => {
          w.rotation = Math.sin(walkPhase * 3 + idx * Math.PI) * 0.18;
        });
      }

      this.root.x = this.x;
      this.root.y = this.y;
    },

    playFlail(delta: number): void {
      flailPhase += 0.28 * delta;

      // Thân mình nghiêng ngả và vùng vẫy
      parts.bodyContainer.rotation = Math.sin(flailPhase * 1.8) * 0.22;
      parts.bodyContainer.y = Math.sin(flailPhase * 2.4) * 4.5;
      const panicStretch = Math.sin(flailPhase * 3) * 0.12;
      parts.bodyContainer.scale.x = 1 - panicStretch;
      parts.bodyContainer.scale.y = 1 + panicStretch;

      // Chân đạp loạn xạ trên không
      parts.legs.forEach((leg, i) => {
        leg.rotation = Math.sin(flailPhase * 3.5 + i * 1.6) * 0.85;
      });

      // Đuôi giật liên hồi
      if (parts.tailContainer) {
        parts.tailContainer.rotation = Math.sin(flailPhase * 5) * 0.65;
      }

      // Đầu ngơ ngác hốt hoảng
      parts.headContainer.rotation = Math.sin(flailPhase * 2.8) * 0.3;

      // Cánh vỗ lia lịa
      if (parts.wings) {
        parts.wings.forEach((w, idx) => {
          w.rotation = -1.1 + Math.sin(flailPhase * 4.5 + idx * 0.6) * 0.9;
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
    },
  };

  return actor;
}
