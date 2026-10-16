import { Container, Graphics } from 'pixi.js';
import type { Actor, ActorEffectName, ActorEffectOptions } from './creature';
import { STROKE_COLOR, strokeFor } from '../style/stylekit';
import { WORLD_COLORS } from '../types';

/**
 * COW PILOT (CHÚ BÒ PHI CÔNG LÁI ĐĨA BAY UFO) — PHASE 3f
 * 
 * Tạo hình:
 * - Nửa thân trên của chú bò sữa siêu cute ngồi trong buồng lái vòm kính trong suốt của UFO.
 * - Đầu tròn xoe, tai vểnh lắc lư, 2 sừng vàng nhỏ, mũ phi công / kính bảo hộ phi hành gia cute.
 * - Hai móng trước cầm cần điều khiển (joystick) xoay theo hướng bay của đĩa bay (-1 trái, 0 giữa, 1 phải).
 * - Biểu cảm phong phú qua setMood(mood):
 *   'idle', 'focused', 'pull', 'cheer', 'laugh', 'point', 'surprised'
 * - Vẽ 100% vector thuần túy qua StyleKit với viền mận chín #6B3A5B.
 */

export type CowPilotMood =
  | 'idle'
  | 'focused'
  | 'pull'
  | 'cheer'
  | 'laugh'
  | 'point'
  | 'surprised';

export interface CowPilotActor extends Actor {
  id: string;
  kind: 'creature';
  pilotKind: 'cow';
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  steeringContainer: Container;
  leftEarContainer: Container;
  rightEarContainer: Container;
  leftArmContainer: Container;
  rightArmContainer: Container;
  gogglesContainer: Container;
  faceContainer: Container;
  dashboardContainer: Container;
  joystickAndPawsContainer: Container;

  currentMood: CowPilotMood;
  steeringDirection: number; // -1 to 1
  isExcited: boolean;
  joystickTiltAngle: number;
  isPulling: boolean;

  setSteering(direction: number): void;
  setExcited(excited: boolean): void;
  setMood(mood: CowPilotMood): void;
  setPosition?(x: number, y: number): void;
  update(delta: number): void;
  playIdle?(delta: number): void;
}

export function buildCowPilot(): CowPilotActor {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const steeringContainer = new Container();
  const leftEarContainer = new Container();
  const rightEarContainer = new Container();
  const leftArmContainer = new Container();
  const rightArmContainer = new Container();
  const gogglesContainer = new Container();
  const faceContainer = new Container();
  const faceG = new Graphics();
  faceContainer.addChild(faceG);

  // Chiều cao hiển thị chuẩn để StyleKit tính độ dày nét
  const PILOT_H = 80;
  const strokeThick = strokeFor(PILOT_H, false); // ~3px
  const strokeThin = strokeFor(PILOT_H, true);   // ~2px

  // 1. Dashboard / Bệ điều khiển buồng lái UFO (Console)
  const dashboardG = new Graphics();
  dashboardG
    // Mặt bệ điều khiển bo cong mềm mại, đặt chuẩn che ngực dưới mà không che mặt
    .roundRect(-42, 6, 84, 23, 8)
    .fill(0x3d2b45)
    .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Mép viền phản quang
  dashboardG
    .moveTo(-36, 9)
    .lineTo(36, 9)
    .stroke({ width: strokeThin, color: 0x8ecae6, alpha: 0.8, join: 'round', cap: 'round' });
  // Các đèn LED báo tín hiệu nhỏ xinh
  dashboardG.circle(-26, 17, 2.5).fill(0x06d6a0); // Xanh lá
  dashboardG.circle(-14, 17, 2.5).fill(0xffd166); // Vàng
  dashboardG.circle(-2, 17, 2.5).fill(0xff8fab);  // Hồng
  dashboardG.roundRect(10, 13, 22, 7, 3).fill(0x1a1528).stroke({ width: 1, color: STROKE_COLOR }); // Màn hình radar mini
  dashboardG.circle(21, 16.5, 2).fill({ color: 0x06d6a0, alpha: 0.7 });

  // 2. Thân bò & Bộ đồ phi hành gia (Astronaut Flight Suit)
  const suitG = new Graphics();
  suitG
    .roundRect(-24, -14, 48, 30, 14)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Đốm bò sữa mận tím ở vai trái áo
  suitG.ellipse(-14, -4, 6, 8).fill(STROKE_COLOR);
  // Cổ áo phi hành gia bo tròn lavender
  suitG
    .roundRect(-16, -18, 32, 9, 4)
    .fill(0xd0bfff)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Huy hiệu phi hành đoàn (chuông vàng / UFO vàng mini)
  suitG.circle(10, -3, 3.5).fill(WORLD_COLORS.butter).stroke({ width: strokeThin, color: STROKE_COLOR });
  bodyContainer.addChild(suitG);

  // 3. Đầu chú bò sữa tròn xoe
  headContainer.position.set(0, -22);

  // Đôi tai bò vểnh 2 bên
  leftEarContainer.position.set(-18, -6);
  const leftEarG = new Graphics();
  leftEarG
    .ellipse(0, 0, 7, 4.5)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  leftEarG.ellipse(0, 0, 4.2, 2.5).fill(WORLD_COLORS.accentPink);
  leftEarContainer.addChild(leftEarG);

  rightEarContainer.position.set(18, -6);
  const rightEarG = new Graphics();
  rightEarG
    .ellipse(0, 0, 7, 4.5)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  rightEarG.ellipse(0, 0, 4.2, 2.5).fill(WORLD_COLORS.accentPink);
  rightEarContainer.addChild(rightEarG);

  headContainer.addChild(leftEarContainer, rightEarContainer);

  // 2 Sừng vàng nhỏ đáng yêu nhô lên
  const hornsG = new Graphics();
  hornsG.poly([-12, -14, -17, -26, -7, -19]).fill(WORLD_COLORS.butter).stroke({
    width: strokeThin,
    color: STROKE_COLOR,
    join: 'round',
    cap: 'round',
  });
  hornsG.poly([12, -14, 17, -26, 7, -19]).fill(WORLD_COLORS.butter).stroke({
    width: strokeThin,
    color: STROKE_COLOR,
    join: 'round',
    cap: 'round',
  });
  headContainer.addChild(hornsG);

  // Khối sọ đầu bò trắng kem
  const headBaseG = new Graphics();
  headBaseG
    .roundRect(-18, -18, 36, 32, 16)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Đốm mận tím đặc trưng của bò sữa trên trán phải
  headBaseG.ellipse(-7, -11, 7, 5).fill(STROKE_COLOR);
  headContainer.addChild(headBaseG);

  // Mũ phi công / Kính bảo hộ phi hành gia (Aviator Goggles)
  gogglesContainer.position.set(0, -13);
  const gogglesG = new Graphics();
  gogglesG
    .moveTo(-18, 0)
    .lineTo(18, 0)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Mắt kính trái
  gogglesG
    .roundRect(-16, -6, 14, 11, 4)
    .fill({ color: 0x70d6ff, alpha: 0.85 })
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  // Mắt kính phải
  gogglesG
    .roundRect(2, -6, 14, 11, 4)
    .fill({ color: 0x70d6ff, alpha: 0.85 })
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  gogglesG.moveTo(-2, 0).lineTo(2, 0).stroke({ width: strokeThin, color: STROKE_COLOR });
  // Vệt phản quang lấp lánh trên kính
  gogglesG.moveTo(-13, -3).lineTo(-7, 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.9 });
  gogglesG.moveTo(5, -3).lineTo(11, 2).stroke({ width: 1.5, color: 0xffffff, alpha: 0.9 });
  gogglesContainer.addChild(gogglesG);
  headContainer.addChild(gogglesContainer);

  // Mõm hồng bầu bĩnh cố định & Má hồng
  const snoutBaseG = new Graphics();
  snoutBaseG.circle(-12, 4, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
  snoutBaseG.circle(12, 4, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
  snoutBaseG
    .roundRect(-13, 0, 26, 14, 7)
    .fill(0xffd1dc)
    .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
  snoutBaseG.ellipse(-5, 6, 2, 2.8).fill(STROKE_COLOR);
  snoutBaseG.ellipse(5, 6, 2, 2.8).fill(STROKE_COLOR);
  headContainer.addChild(snoutBaseG);

  // Container vẽ mắt và miệng thay đổi linh hoạt theo biểu cảm (Mood)
  headContainer.addChild(faceContainer);

  // 4. Cần điều khiển (Joystick) & 2 móng trước (Arms & Hooves)
  steeringContainer.position.set(0, 14);
  const joystickG = new Graphics();
  steeringContainer.addChild(joystickG);

  // Tay trái & Tay phải (móng guốc mận đậm)
  leftArmContainer.position.set(-16, 2);
  const leftArmG = new Graphics();
  leftArmG
    .roundRect(-5, -3, 10, 14, 4)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  leftArmG.roundRect(-5, 7, 10, 4, 2).fill(STROKE_COLOR);
  leftArmContainer.addChild(leftArmG);

  rightArmContainer.position.set(16, 2);
  const rightArmG = new Graphics();
  rightArmG
    .roundRect(-5, -3, 10, 14, 4)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
  rightArmG.roundRect(-5, 7, 10, 4, 2).fill(STROKE_COLOR);
  rightArmContainer.addChild(rightArmG);

  // Bảng điều khiển (Dashboard Console)
  const dashboardContainer = new Container();
  dashboardContainer.label = 'dashboard';
  dashboardContainer.addChild(dashboardG);

  // Cần gạt & Hai móng bò nắm cần gạt (Joystick & Paws - nằm TRƯỚC bảng điều khiển theo H2)
  const joystickAndPawsContainer = new Container();
  joystickAndPawsContainer.label = 'joystickAndPaws';
  joystickAndPawsContainer.addChild(steeringContainer);
  joystickAndPawsContainer.addChild(leftArmContainer);
  joystickAndPawsContainer.addChild(rightArmContainer);

  // Thứ tự z-order trong buồng lái khi xem độc lập:
  // Thân bò (body + head) < Bảng điều khiển (dashboard) < Cần gạt & Móng (joystickAndPaws)
  root.addChild(bodyContainer);
  root.addChild(headContainer);
  root.addChild(dashboardContainer);
  root.addChild(joystickAndPawsContainer);

  // Biến trạng thái hoạt ảnh
  let curMood: CowPilotMood = 'idle';
  let curSteering = 0;
  let targetSteering = 0;
  let isExcited = false;
  let animTime = Math.random() * 10;
  let blinkTimer = 2.0 + Math.random() * 2.0;
  let isBlinking = false;

  /**
   * Cập nhật hình vẽ khuôn mặt (Mắt & Miệng) theo từng biểu cảm
   */
  const drawFace = (mood: CowPilotMood, blinking: boolean = false): void => {
    faceG.clear();

    if (blinking && mood !== 'surprised') {
      // Nhắm mắt / chớp mắt đáng yêu
      faceG
        .moveTo(-10, -3)
        .quadraticCurveTo(-7, -1, -4, -3)
        .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
      faceG
        .moveTo(4, -3)
        .quadraticCurveTo(7, -1, 10, -3)
        .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
      // Miệng mỉm
      faceG
        .moveTo(-3, 11)
        .quadraticCurveTo(0, 13, 3, 11)
        .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
      return;
    }

    switch (mood) {
      case 'focused': {
        // Chăm chú nhìn xuống mục tiêu: Mắt nheo lại tập trung, lông mày nhíu
        faceG
          .moveTo(-11, -7)
          .lineTo(-4, -5)
          .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
        faceG
          .moveTo(11, -7)
          .lineTo(4, -5)
          .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
        // Đồng tử nhìn xuống
        faceG.ellipse(-7, -3, 3, 2).fill(STROKE_COLOR);
        faceG.circle(-8, -3.5, 0.9).fill(0xffffff);
        faceG.ellipse(7, -3, 3, 2).fill(STROKE_COLOR);
        faceG.circle(6, -3.5, 0.9).fill(0xffffff);
        // Miệng mím quyết tâm
        faceG.moveTo(-3, 11).lineTo(3, 11).stroke({ width: strokeThin, color: STROKE_COLOR });
        break;
      }

      case 'pull': {
        // Kéo cần gạt hết cỡ: Mắt quyết tâm toát mồ hôi, miệng há gồng
        faceG.circle(-7, -4, 3.5).fill(STROKE_COLOR);
        faceG.circle(-8, -5, 1.2).fill(0xffffff);
        faceG.circle(7, -4, 3.5).fill(STROKE_COLOR);
        faceG.circle(6, -5, 1.2).fill(0xffffff);
        // Giọt mồ hôi cute bên trán
        faceG.ellipse(14, -10, 2, 3).fill(0x70d6ff);
        // Miệng gồng há chữ O
        faceG
          .roundRect(-4, 9, 8, 4.5, 2)
          .fill(STROKE_COLOR)
          .stroke({ width: 1, color: STROKE_COLOR });
        break;
      }

      case 'cheer': {
        // Reo mừng: Mắt cong trăng khuyết, miệng cười to thấy lưỡi hồng
        faceG
          .moveTo(-11, -3)
          .quadraticCurveTo(-7, -7, -3, -3)
          .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
        faceG
          .moveTo(3, -3)
          .quadraticCurveTo(7, -7, 11, -3)
          .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
        // Miệng mở to reo hò
        faceG
          .arc(0, 8, 5, 0.1, Math.PI - 0.1)
          .fill(STROKE_COLOR)
          .stroke({ width: strokeThin, color: STROKE_COLOR });
        // Lưỡi hồng bên trong
        faceG.ellipse(0, 11, 3, 2).fill(WORLD_COLORS.coralHover);
        break;
      }

      case 'laugh': {
        // Cười tít mắt: Mắt hình chữ ^^ tít lại, miệng cười toe
        faceG
          .moveTo(-11, -3)
          .lineTo(-7, -6)
          .lineTo(-3, -3)
          .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
        faceG
          .moveTo(3, -3)
          .lineTo(7, -6)
          .lineTo(11, -3)
          .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
        // Miệng cười toe toét
        faceG
          .arc(0, 9, 6, 0.15, Math.PI - 0.15)
          .fill(STROKE_COLOR)
          .stroke({ width: strokeThin, color: STROKE_COLOR });
        faceG.circle(0, 12, 2.8).fill(WORLD_COLORS.coralHover);
        break;
      }

      case 'point': {
        // Chỉ tay: Nháy 1 mắt tinh nghịch (mắt trái mở to, mắt phải nháy ^), miệng cười khẩy
        faceG.circle(-7, -4, 3.5).fill(STROKE_COLOR);
        faceG.circle(-8, -5, 1.2).fill(0xffffff);
        // Mắt phải nháy
        faceG
          .moveTo(3, -3)
          .lineTo(7, -6)
          .lineTo(11, -3)
          .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
        // Miệng cười nhếch mép dễ thương
        faceG
          .moveTo(-2, 10)
          .quadraticCurveTo(3, 13, 5, 9)
          .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
        break;
      }

      case 'surprised': {
        // Mắt tròn xoe há hốc mồm kinh ngạc
        faceG.circle(-7, -4, 4.5).fill(0xffffff).stroke({ width: strokeThin, color: STROKE_COLOR });
        faceG.circle(-7, -4, 2.2).fill(STROKE_COLOR);
        faceG.circle(7, -4, 4.5).fill(0xffffff).stroke({ width: strokeThin, color: STROKE_COLOR });
        faceG.circle(7, -4, 2.2).fill(STROKE_COLOR);
        // Miệng há tròn xoe hình chữ O
        faceG
          .ellipse(0, 10, 3.5, 4.5)
          .fill(STROKE_COLOR)
          .stroke({ width: strokeThin, color: STROKE_COLOR });
        break;
      }

      case 'idle':
      default: {
        // Mắt to tròn long lanh có 2 điểm sáng (specular sparkle)
        faceG.circle(-7, -4, 3.5).fill(STROKE_COLOR);
        faceG.circle(-8, -5, 1.3).fill(0xffffff);
        faceG.circle(-6, -3, 0.7).fill(0xffffff);

        faceG.circle(7, -4, 3.5).fill(STROKE_COLOR);
        faceG.circle(6, -5, 1.3).fill(0xffffff);
        faceG.circle(8, -3, 0.7).fill(0xffffff);

        // Nụ cười mỉm nhỏ xinh dưới mõm
        faceG
          .moveTo(-3, 10)
          .quadraticCurveTo(0, 12.5, 3, 10)
          .stroke({ width: strokeThin, color: STROKE_COLOR, join: 'round', cap: 'round' });
        break;
      }
    }
  };

  /**
   * Cập nhật cần điều khiển (Joystick) theo hướng bẻ lái
   * Khi kéo cần (pullBack): Cần nghiêng về phía trước khoảng 30 độ (π/6 rad)
   */
  const drawJoystick = (steer: number, pullBack: boolean = false): void => {
    joystickG.clear();
    const isTilted = pullBack;
    const tiltAngle = isTilted ? (30 * Math.PI / 180) : 0;
    const stickLength = isTilted ? 16 * Math.cos(tiltAngle) : 16;
    const clampedSteer = Math.max(-1.0, Math.min(1.0, steer));
    const steerAngle = clampedSteer * 0.45;
    const knobX = Math.sin(steerAngle) * stickLength;
    const knobY = -Math.cos(steerAngle) * stickLength + (isTilted ? 5 : 0);

    // Đế gắn joystick
    joystickG.ellipse(0, 2, 7, 4).fill(0x1a1528).stroke({ width: 1.5, color: STROKE_COLOR });
    // Cần gạt kim loại
    joystickG
      .moveTo(0, 0)
      .lineTo(knobX, knobY)
      .stroke({ width: strokeThick, color: STROKE_COLOR, join: 'round', cap: 'round' });
    // Đầu bi nắm màu đỏ dâu tây / vàng bơ
    joystickG
      .circle(knobX, knobY, 4.5)
      .fill(WORLD_COLORS.dangerSoft)
      .stroke({ width: strokeThin, color: STROKE_COLOR });
    joystickG.circle(knobX - 1.2, knobY - 1.2, 1.2).fill(0xffffff);
  };

  /**
   * Cập nhật tư thế 2 móng trước theo mood và steering
   */
  const updateArms = (mood: CowPilotMood, steer: number, time: number): void => {
    const clampedSteer = Math.max(-1.0, Math.min(1.0, steer));
    const steerAngle = clampedSteer * 0.45;
    const knobX = Math.sin(steerAngle) * 16;
    const knobY = 14 - Math.cos(steerAngle) * 16;

    switch (mood) {
      case 'cheer': {
        // Giơ 2 móng lên cao qua đầu reo mừng
        leftArmContainer.position.set(-16, -10 + Math.sin(time * 6) * 2);
        leftArmContainer.rotation = -2.3 + Math.sin(time * 5) * 0.15;
        rightArmContainer.position.set(16, -10 - Math.sin(time * 6) * 2);
        rightArmContainer.rotation = 2.3 - Math.sin(time * 5) * 0.15;
        break;
      }

      case 'laugh': {
        // 2 móng ôm bụng cười nảy lên nảy xuống
        leftArmContainer.position.set(-8, 8 + Math.sin(time * 8) * 1.5);
        leftArmContainer.rotation = 0.8;
        rightArmContainer.position.set(8, 8 + Math.sin(time * 8) * 1.5);
        rightArmContainer.rotation = -0.8;
        break;
      }

      case 'point': {
        // Tay trái giữ cần gạt, tay phải giơ thẳng về phía trước chỉ đạo!
        leftArmContainer.position.set(-6 + steer * 3, 8);
        leftArmContainer.rotation = 0.3 + steer * 0.2;

        rightArmContainer.position.set(18, -4);
        rightArmContainer.rotation = 1.6 + Math.sin(time * 3) * 0.08;
        break;
      }

      case 'surprised': {
        // 2 móng ôm lấy má kinh ngạc
        leftArmContainer.position.set(-12, -2);
        leftArmContainer.rotation = -1.1;
        rightArmContainer.position.set(12, -2);
        rightArmContainer.rotation = 1.1;
        break;
      }

      case 'pull': {
        // Kéo mạnh cần gạt về phía lòng: cần nghiêng 30 độ, hai móng nắm cần
        const tiltAngle = 30 * Math.PI / 180;
        const stickLength = 16 * Math.cos(tiltAngle);
        const steerAngle = steer * 0.45;
        const kX = Math.sin(steerAngle) * stickLength;
        const kY = 14 - stickLength + 5;
        leftArmContainer.position.set(-6 + kX * 0.6, kY);
        leftArmContainer.rotation = 0.52 + steer * 0.25;
        rightArmContainer.position.set(6 + kX * 0.6, kY);
        rightArmContainer.rotation = -0.52 + steer * 0.25;
        break;
      }

      case 'focused':
      case 'idle':
      default: {
        // Hai móng nắm giữ cần gạt joystick điều khiển
        leftArmContainer.position.set(-8 + knobX * 0.6, knobY - 2);
        leftArmContainer.rotation = 0.35 + steer * 0.35;

        rightArmContainer.position.set(8 + knobX * 0.6, knobY - 2);
        rightArmContainer.rotation = -0.35 + steer * 0.35;
        break;
      }
    }
  };

  // Khởi tạo mặt và joystick ban đầu
  drawFace('idle', false);
  drawJoystick(0, false);
  updateArms('idle', 0, 0);

  const actor: CowPilotActor = {
    id: `cow-pilot-${Date.now()}`,
    kind: 'creature',
    pilotKind: 'cow',
    root,
    bodyContainer,
    headContainer,
    steeringContainer,
    leftEarContainer,
    rightEarContainer,
    leftArmContainer,
    rightArmContainer,
    gogglesContainer,
    faceContainer,
    dashboardContainer,
    joystickAndPawsContainer,

    currentMood: 'idle',
    steeringDirection: 0,
    isExcited: false,
    joystickTiltAngle: 0,
    isPulling: false,
    x: 0,
    y: 0,

    setSteering(direction: number): void {
      targetSteering = Math.max(-1, Math.min(1, direction));
      this.steeringDirection = targetSteering;
    },

    setExcited(excited: boolean): void {
      isExcited = excited;
      this.isExcited = excited;
      if (excited && curMood === 'idle') {
        this.setMood('cheer');
      } else if (!excited && curMood === 'cheer') {
        this.setMood('idle');
      }
    },

    setMood(mood: CowPilotMood): void {
      curMood = mood;
      this.currentMood = mood;
      drawFace(curMood, false);
      const isPull = mood === 'pull';
      this.isPulling = isPull;
      this.joystickTiltAngle = isPull ? (30 * Math.PI / 180) : 0;
      drawJoystick(curSteering, isPull);
      updateArms(curMood, curSteering, animTime);

      // Kính bảo hộ: Trượt xuống trước mắt khi 'focused', kéo lên trán khi 'cheer'/'laugh'
      if (mood === 'focused') {
        gogglesContainer.y = -8; // Trượt ngay tầm mắt
      } else if (mood === 'surprised') {
        gogglesContainer.y = -18; // Nhấc cao lên trán vì mở to mắt
      } else {
        gogglesContainer.y = -13; // Vị trí chuẩn trên trán
      }
    },

    update(delta: number): void {
      const dt = delta > 3 ? delta / 16.6 : delta;
      animTime += 0.08 * dt;

      // 1. Mượt hóa hướng bẻ lái (Steering lerp), đảm bảo hệ số <= 1.0 không vượt lố
      const lerpT = Math.min(1.0, 0.25 * dt);
      curSteering += (targetSteering - curSteering) * lerpT;
      curSteering = Math.max(-1.0, Math.min(1.0, curSteering));

      // 2. Chớp mắt tự nhiên định kỳ (Blink cycle)
      blinkTimer -= 0.02 * dt;
      if (blinkTimer <= 0) {
        if (!isBlinking) {
          isBlinking = true;
          drawFace(curMood, true);
          blinkTimer = 0.12; // Nháy mắt trong 0.12s
        } else {
          isBlinking = false;
          drawFace(curMood, false);
          blinkTimer = 2.5 + Math.random() * 2.5; // Đợi 2.5 - 5s cho lần nháy tiếp theo
        }
      }

      // 3. Nhịp thở & Lắc lư nhẹ nhàng của đầu và thân
      const speedMult = isExcited ? 2.2 : 1.0;
      const bob = Math.sin(animTime * 2 * speedMult) * (isExcited ? 2.5 : 1.0);
      const isPull = curMood === 'pull';
      this.isPulling = isPull;
      this.joystickTiltAngle = isPull ? (30 * Math.PI / 180) : 0;

      // H5: Động tác thật khi kéo cần gạt: cần nghiêng 30 độ, vai và đầu bò hơi ngả theo
      if (isPull) {
        headContainer.y = -22 + bob + 3;
        headContainer.rotation = curSteering * 0.12 + 0.08;
        bodyContainer.y = 2;
        bodyContainer.scale.y = 0.98;
      } else {
        headContainer.y = -22 + bob;
        headContainer.rotation = curSteering * 0.12 + Math.sin(animTime * 1.5 * speedMult) * 0.04;
        bodyContainer.y = 0;
        bodyContainer.scale.y = 1.0;
      }

      // 4. Lắc tai (Ear wiggles)
      const earWiggle = Math.sin(animTime * 2.5 * speedMult) * 0.15;
      leftEarContainer.rotation = -earWiggle + curSteering * 0.1;
      rightEarContainer.rotation = earWiggle + curSteering * 0.1;

      // 5. Cập nhật cần gạt và tay lái với chuyển động lắc cần sống động (Math.sin(t*6)*0.38)
      const steerWobble = (curMood === 'idle' || curMood === 'focused') ? Math.sin(animTime * 6) * 0.38 : 0;
      const effectiveSteer = curSteering + steerWobble * (targetSteering === 0 ? 0.6 : 0.2);
      drawJoystick(effectiveSteer, isPull);
      updateArms(curMood, effectiveSteer, animTime);

      this.x = this.root.x;
      this.y = this.root.y;
      dashboardContainer.position.set(0, 0);
      joystickAndPawsContainer.position.set(0, 0);
    },

    setPosition(x: number, y: number): void {
      this.x = x;
      this.y = y;
      this.root.position.set(x, y);
      dashboardContainer.position.set(0, 0);
      joystickAndPawsContainer.position.set(0, 0);
    },

    playIdle(delta: number): void {
      this.update(delta);
    },

    applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void {
      const intensity = opts?.intensity ?? 1.0;
      switch (effect) {
        case 'panic':
          this.setMood('surprised');
          bodyContainer.scale.x = 1.1;
          break;
        case 'lift':
          this.setMood('pull');
          break;
        case 'shake':
          headContainer.x = (Math.random() - 0.5) * 5 * intensity;
          break;
        case 'highlight':
          suitG.tint = opts?.color ?? WORLD_COLORS.butter;
          break;
        case 'freeze':
          targetSteering = 0;
          curSteering = 0;
          this.setMood('idle');
          break;
        case 'wind':
          headContainer.rotation = (opts?.direction ?? 1) * 0.18 * intensity;
          break;
      }
    },

    resetActor(): void {
      this.setMood('idle');
      this.setSteering(0);
      this.setExcited(false);
      headContainer.x = 0;
      headContainer.y = -22;
      headContainer.rotation = 0;
      suitG.tint = 0xffffff;
    },
  };

  return actor;
}
