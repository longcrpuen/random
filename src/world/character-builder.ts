import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS, type CharacterVisualConfig, type HairStyle, type BottomType } from './types';

export interface BuiltCharacter {
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  leftArm: Container;
  rightArm: Container;
  leftLeg: Container;
  rightLeg: Container;
  bottomsContainer: Container;
  underwearContainer: Container;
  isCustomAvatar: boolean;
  avatarSprite?: Sprite;
  config: CharacterVisualConfig;
}

/**
 * Tạo màu ngẫu nhiên hoặc có căn cứ từ bảng token của DESIGN.md
 */
export function generateRandomVisualConfig(
  gender: 'nam' | 'nu' | 'khac' = 'khac',
  seedIndex: number = 0
): CharacterVisualConfig {
  const hairStylesMale: HairStyle[] = ['short_neat', 'short_spiky', 'undercut', 'curly_soft'];
  const hairStylesFemale: HairStyle[] = ['long_straight', 'bob_bangs', 'bun_high', 'pigtails', 'curly_soft'];
  const hairStylesNeutral: HairStyle[] = ['short_neat', 'bob_bangs', 'curly_soft', 'short_spiky'];

  const hairColors = [
    WORLD_COLORS.hairBlackPlum,
    WORLD_COLORS.hairBrown,
    WORLD_COLORS.hairCaramel,
    WORLD_COLORS.hairBlonde,
    WORLD_COLORS.hairPeach,
    WORLD_COLORS.hairMint,
    WORLD_COLORS.hairLavender,
  ];

  const skinColors = [WORLD_COLORS.skinFair, WORLD_COLORS.skinWarm, WORLD_COLORS.skinTan];

  const shirtColors = [
    WORLD_COLORS.accentPink,
    WORLD_COLORS.mint,
    WORLD_COLORS.butter,
    WORLD_COLORS.lavender,
    WORLD_COLORS.surfaceCard,
    WORLD_COLORS.coralHover,
  ];

  const bottomColors = [
    WORLD_COLORS.strokePlum,
    WORLD_COLORS.textBody,
    WORLD_COLORS.mint,
    WORLD_COLORS.lavender,
    WORLD_COLORS.butter,
  ];

  const shoeColors = [WORLD_COLORS.strokePlum, WORLD_COLORS.accentPink, WORLD_COLORS.surfaceCard];

  const stylePool =
    gender === 'nam' ? hairStylesMale : gender === 'nu' ? hairStylesFemale : hairStylesNeutral;

  const hairStyle = stylePool[seedIndex % stylePool.length]!;
  const hairColor = hairColors[(seedIndex * 3) % hairColors.length]!;
  const skinColor = skinColors[(seedIndex * 2) % skinColors.length]!;
  const shirtColor = shirtColors[(seedIndex * 5) % shirtColors.length]!;
  const bottomColor = bottomColors[(seedIndex * 7) % bottomColors.length]!;
  const shoeColor = shoeColors[(seedIndex * 4) % shoeColors.length]!;

  let bottomType: BottomType = 'pants';
  if (gender === 'nu') {
    bottomType = seedIndex % 3 === 0 ? 'pants' : 'skirt';
  } else if (gender === 'nam') {
    bottomType = seedIndex % 4 === 0 ? 'shorts' : 'pants';
  } else {
    bottomType = seedIndex % 2 === 0 ? 'overall' : 'pants';
  }

  return {
    gender,
    hairStyle,
    hairColor,
    skinColor,
    shirtColor,
    bottomColor,
    bottomType,
    shoeColor,
    accessory: seedIndex % 5 === 0 ? 'glasses' : seedIndex % 7 === 0 ? 'headphone' : 'none',
    scale: 1,
  };
}

/**
 * Xây dựng nhân vật Custom Sticker từ ảnh tùy chỉnh (vd: con bò, meme, thú cưng)
 */
export function buildCustomStickerCharacter(avatarUrl: string, config: CharacterVisualConfig): BuiltCharacter {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const leftArm = new Container();
  const rightArm = new Container();
  const leftLeg = new Container();
  const rightLeg = new Container();
  const bottomsContainer = new Container();
  const underwearContainer = new Container();

  root.addChild(bodyContainer);

  // 1. Bóng đổ hoạt hình mận đậm dưới chân
  const shadow = new Graphics();
  shadow.ellipse(0, 36, 22, 7).fill({ color: WORLD_COLORS.strokePlum, alpha: 0.22 });
  root.addChild(shadow);

  // 2. Nạp ảnh Sticker vào Sprite
  const texture = Texture.from(avatarUrl);
  const avatarSprite = new Sprite(texture);
  avatarSprite.anchor.set(0.5, 0.85); // Neo tại chân nhân vật
  avatarSprite.width = 68;
  avatarSprite.height = 68;
  bodyContainer.addChild(avatarSprite);

  // 3. Anchor cho NameBubble đặt phía trên đỉnh đầu avatar
  headContainer.position.set(0, -64);
  bodyContainer.addChild(headContainer);

  return {
    root,
    bodyContainer,
    headContainer,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    bottomsContainer,
    underwearContainer,
    isCustomAvatar: true,
    avatarSprite,
    config,
  };
}

/**
 * Lắp ghép nhân vật vector hoạt hình chuẩn nét vẽ và màu sắc của dự án
 */
export function buildCharacter(config: CharacterVisualConfig, avatarUrl?: string): BuiltCharacter {
  if (avatarUrl && avatarUrl.trim().length > 0) {
    return buildCustomStickerCharacter(avatarUrl, config);
  }

  const root = new Container();
  const strokeThick = { width: 2.5, color: WORLD_COLORS.strokePlum };
  const strokeThin = { width: 1.5, color: WORLD_COLORS.strokePlum };

  // 1. Bóng đổ hoạt hình dưới chân
  const shadow = new Graphics();
  shadow.ellipse(0, 48, 18, 6).fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
  root.addChild(shadow);

  // 2. Body container chính (lắc lư khi bước đi)
  const bodyContainer = new Container();
  root.addChild(bodyContainer);

  // --- CHÂN (LEGS) ---
  const leftLeg = new Container();
  const rightLeg = new Container();
  leftLeg.position.set(-6, 18);
  rightLeg.position.set(6, 18);

  const drawLeg = (leg: Container) => {
    const g = new Graphics();
    // Ống chân
    g.roundRect(-4, 0, 8, 24, 3).fill(config.skinColor).stroke(strokeThick);
    // Giày bo tròn hoạt hình
    g.roundRect(-6, 20, 12, 8, 4).fill(config.shoeColor).stroke(strokeThick);
    // Đế giày mận đậm
    g.roundRect(-6, 25, 12, 3, 1.5).fill(WORLD_COLORS.strokePlum);
    leg.addChild(g);
  };
  drawLeg(leftLeg);
  drawLeg(rightLeg);
  bodyContainer.addChild(leftLeg, rightLeg);

  // --- ĐỒ BẢO HỘ BÊN TRONG (LUÔN CÓ MẶT — QUẦN BÍ / QUẦN ĐÙI CHẤM BI) ---
  const underwearContainer = new Container();
  underwearContainer.position.set(0, 14);
  const underwearGraphics = new Graphics();

  if (config.gender === 'nu' || config.bottomType === 'skirt') {
    // Quần bí bo chun (bloomers) phồng tròn viền bèo cute cho nữ
    underwearGraphics
      .roundRect(-12, 0, 24, 15, 7)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Ống phồng bo chun hai bên
    underwearGraphics.circle(-7, 14, 4.5).fill(WORLD_COLORS.bgCream).stroke(strokeThick);
    underwearGraphics.circle(7, 14, 4.5).fill(WORLD_COLORS.bgCream).stroke(strokeThick);
    // Nơ hồng xinh ở giữa
    underwearGraphics.circle(0, 3, 2).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(-5, 7, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(5, 7, 1.5).fill(WORLD_COLORS.accentPink);
  } else {
    // Quần đùi boxer chấm bi hoạt hình cho nam / trung tính
    underwearGraphics
      .roundRect(-11, 0, 22, 14, 5)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Các chấm bi hoạt hình màu hồng & mint
    underwearGraphics.circle(-5, 4, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(5, 4, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(0, 9, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(-6, 10, 1.5).fill(WORLD_COLORS.mint);
    underwearGraphics.circle(6, 10, 1.5).fill(WORLD_COLORS.mint);
  }
  underwearContainer.addChild(underwearGraphics);
  bodyContainer.addChild(underwearContainer);

  // --- QUẦN DÀI / VÁY / YẾM (LỚP RIÊNG BIỆT, TÁCH RỜI ĐƯỢC CHO GAG SAU NÀY) ---
  const bottomsContainer = new Container();
  bottomsContainer.position.set(0, 14);
  const bottomsGraphics = new Graphics();

  if (config.bottomType === 'skirt') {
    // Váy xòe xếp nếp A-line hoạt hình
    bottomsGraphics
      .poly([-11, 0, 11, 0, 19, 18, -19, 18])
      .fill(config.bottomColor)
      .stroke(strokeThick);
    // Nếp gấp váy
    bottomsGraphics.moveTo(-6, 4).lineTo(-8, 18).stroke(strokeThin);
    bottomsGraphics.moveTo(0, 4).lineTo(0, 18).stroke(strokeThin);
    bottomsGraphics.moveTo(6, 4).lineTo(8, 18).stroke(strokeThin);
  } else if (config.bottomType === 'shorts') {
    // Quần short năng động
    bottomsGraphics
      .roundRect(-12, 0, 24, 15, 4)
      .fill(config.bottomColor)
      .stroke(strokeThick);
    bottomsGraphics.moveTo(0, 6).lineTo(0, 15).stroke(strokeThick);
  } else if (config.bottomType === 'overall') {
    // Quần yếm trung tính có quai đeo và khuy kim loại
    bottomsGraphics
      .roundRect(-11, -6, 22, 28, 4)
      .fill(config.bottomColor)
      .stroke(strokeThick);
    bottomsGraphics.moveTo(0, 12).lineTo(0, 22).stroke(strokeThick);
    bottomsGraphics.moveTo(-8, -6).lineTo(-8, -14).stroke({ width: 3.5, color: config.bottomColor });
    bottomsGraphics.moveTo(8, -6).lineTo(8, -14).stroke({ width: 3.5, color: config.bottomColor });
    // Khuy yếm vàng bơ
    bottomsGraphics.circle(-8, -5, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    bottomsGraphics.circle(8, -5, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
  } else {
    // Quần dài nam / unisex thanh lịch
    bottomsGraphics
      .roundRect(-11, 0, 22, 24, 4)
      .fill(config.bottomColor)
      .stroke(strokeThick);
    bottomsGraphics.moveTo(0, 6).lineTo(0, 24).stroke(strokeThick);
  }
  bottomsContainer.addChild(bottomsGraphics);
  bodyContainer.addChild(bottomsContainer);

  // --- THÂN MÌNH & ÁO (TORSO & SHIRT) ---
  const torsoContainer = new Container();
  torsoContainer.position.set(0, 0);
  const torsoGraphics = new Graphics();

  // Thân áo bo tròn, đỉnh vai tại y = -4
  torsoGraphics
    .roundRect(-11, -4, 22, 20, 6)
    .fill(config.shirtColor)
    .stroke(strokeThick);

  // Cổ áo chữ V mềm mại nối vào cổ
  torsoGraphics
    .poly([-5, -4, 0, 0, 5, -4])
    .fill(config.skinColor)
    .stroke(strokeThin);
  torsoContainer.addChild(torsoGraphics);
  bodyContainer.addChild(torsoContainer);

  // --- HAI TAY (ARMS) --- Bám chuẩn vào vai tại x = +/- 11, y = -2
  const leftArm = new Container();
  const rightArm = new Container();
  leftArm.position.set(-11, -2);
  rightArm.position.set(11, -2);

  const drawArm = (arm: Container, isLeft: boolean) => {
    const g = new Graphics();
    // Ống tay áo
    g.roundRect(isLeft ? -4 : 0, 0, 5, 8, 2)
      .fill(config.shirtColor)
      .stroke(strokeThick);
    // Cánh tay da
    g.roundRect(isLeft ? -4 : 0, 8, 4.5, 12, 2)
      .fill(config.skinColor)
      .stroke(strokeThick);
    // Bàn tay tròn
    g.circle(isLeft ? -2 : 2, 21, 3.5)
      .fill(config.skinColor)
      .stroke(strokeThick);
    arm.addChild(g);
  };
  drawArm(leftArm, true);
  drawArm(rightArm, false);
  bodyContainer.addChild(leftArm, rightArm);

  // --- ĐẦU & KHUÔN MẶT (HEAD & FACE) ---
  // Đặt tâm đầu tại (0, -6), cằm tại y = 1. Torso top tại y = -4.
  // Độ chồng lấn giữa cằm và cổ áo là 5px (khoảng 19.2% chiều cao đầu 26px), không có khe hở!
  const headContainer = new Container();
  headContainer.position.set(0, -6);
  bodyContainer.addChild(headContainer);

  // --- LỚP TÓC SAU (GẮN TRỰC TIẾP VÀO HEAD CONTAINER ĐỂ XOAY & BOB ĐỒNG BỘ) ---
  const backHairContainer = new Container();
  headContainer.addChild(backHairContainer);

  if (config.hairStyle === 'long_straight') {
    const backHair = new Graphics();
    backHair.roundRect(-16, -26, 32, 52, 12).fill(config.hairColor).stroke(strokeThick);
    backHairContainer.addChild(backHair);
  } else if (config.hairStyle === 'pigtails') {
    const leftPigtail = new Graphics();
    leftPigtail.roundRect(-25, -16, 11, 28, 6).fill(config.hairColor).stroke(strokeThick);
    leftPigtail.circle(-20, -14, 3.5).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    const rightPigtail = new Graphics();
    rightPigtail.roundRect(14, -16, 11, 28, 6).fill(config.hairColor).stroke(strokeThick);
    rightPigtail.circle(20, -14, 3.5).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    backHairContainer.addChild(leftPigtail, rightPigtail);
  } else if (config.hairStyle === 'curly_soft') {
    const curlyBack = new Graphics();
    curlyBack.circle(-16, -14, 12).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(16, -14, 12).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(-14, -4, 11).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(14, -4, 11).fill(config.hairColor).stroke(strokeThick);
    curlyBack.roundRect(-16, -24, 32, 34, 10).fill(config.hairColor);
    backHairContainer.addChild(curlyBack);
  }

  // Cổ ngắn bảo hiểm (chống tách rời khi xoay ngẩng đầu)
  const neckGraphics = new Graphics();
  neckGraphics.roundRect(-5, -2, 10, 7, 3).fill(config.skinColor).stroke(strokeThick);
  headContainer.addChild(neckGraphics);

  // Khuôn mặt chibi bo tròn xinh xắn (cao 26px, rộng 28px)
  const headGraphics = new Graphics();
  headGraphics
    .roundRect(-14, -25, 28, 26, 12)
    .fill(config.skinColor)
    .stroke(strokeThick);

  // Má hồng đào phúng phính
  headGraphics.circle(-9, -7, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
  headGraphics.circle(9, -7, 3.5).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });

  // Mắt đen tròn hoạt hình có đốm sáng long lanh
  headGraphics.circle(-6, -10, 2.8).fill(WORLD_COLORS.strokePlum);
  headGraphics.circle(6, -10, 2.8).fill(WORLD_COLORS.strokePlum);
  headGraphics.circle(-7, -11.2, 1.1).fill(0xffffff);
  headGraphics.circle(5, -11.2, 1.1).fill(0xffffff);

  // Miệng cười xinh
  headGraphics.arc(0, -5, 3, 0.2, Math.PI - 0.2, false).stroke(strokeThin);
  headContainer.addChild(headGraphics);

  // --- TÓC TRƯỚC (HAIR FRONT ĐA DẠNG 8 KIỂU, BÁM ĐÚNG ĐỈNH ĐẦU) ---
  const frontHair = new Graphics();
  if (config.hairStyle === 'short_spiky') {
    // Tóc tỉa nhọn năng động
    frontHair
      .poly([-15, -21, -11, -30, -4, -26, 3, -31, 10, -26, 15, -21, 11, -18, -11, -18])
      .fill(config.hairColor)
      .stroke(strokeThick);
  } else if (config.hairStyle === 'undercut') {
    // Tóc vuốt cá tính, mái lệch
    frontHair
      .roundRect(-14, -29, 28, 11, 5)
      .fill(config.hairColor)
      .stroke(strokeThick);
    frontHair.roundRect(-15, -22, 5, 9, 2).fill(config.hairColor);
  } else if (config.hairStyle === 'bun_high') {
    // Tóc búi củ tỏi cao có lọn tóc mái mềm
    frontHair.roundRect(-15, -28, 30, 12, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -32, 7.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -32, 4.5).fill(WORLD_COLORS.accentPink);
  } else if (config.hairStyle === 'bob_bangs') {
    // Tóc bob mái bằng ngang tai
    frontHair.roundRect(-15, -28, 30, 13, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(-16, -19, 6, 17, 3).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(10, -19, 6, 17, 3).fill(config.hairColor).stroke(strokeThick);
  } else if (config.hairStyle === 'curly_soft') {
    // Tóc xoăn bồng bềnh nhiều lọn tròn đáng yêu
    frontHair.circle(-10, -26, 7).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -29, 7.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(10, -26, 7).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(-14, -20, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(14, -20, 6).fill(config.hairColor).stroke(strokeThick);
  } else if (config.hairStyle === 'pigtails') {
    // Mái ngố chia ngôi nhẹ của tóc hai bím
    frontHair.roundRect(-15, -28, 30, 11, 5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(-6, -20, 4).fill(config.hairColor);
    frontHair.circle(6, -20, 4).fill(config.hairColor);
  } else if (config.hairStyle === 'long_straight') {
    // Mái mềm rẽ ngôi cho tóc suôn dài
    frontHair.roundRect(-15, -28, 30, 12, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(-15, -19, 5, 14, 2).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(10, -19, 5, 14, 2).fill(config.hairColor).stroke(strokeThick);
  } else {
    // Tóc ngắn rẽ ngôi gọn gàng ('short_neat')
    frontHair
      .poly([-15, -22, -7, -29, 2, -26, 10, -29, 15, -22, 8, -17, -9, -17])
      .fill(config.hairColor)
      .stroke(strokeThick);
  }
  headContainer.addChild(frontHair);

  // --- PHỤ KIỆN (KÍNH MẮT / TAI NGHE / NÓN) ---
  if (config.accessory === 'glasses') {
    const glasses = new Graphics();
    glasses.roundRect(-10, -13, 8, 6, 2).stroke(strokeThin);
    glasses.roundRect(2, -13, 8, 6, 2).stroke(strokeThin);
    glasses.moveTo(-2, -10).lineTo(2, -10).stroke(strokeThin);
    headContainer.addChild(glasses);
  } else if (config.accessory === 'headphone') {
    const hp = new Graphics();
    hp.arc(0, -16, 16, Math.PI, 0, false).stroke({ width: 3, color: WORLD_COLORS.butter });
    hp.roundRect(-17, -16, 4, 8, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    hp.roundRect(13, -16, 4, 8, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    headContainer.addChild(hp);
  }

  return {
    root,
    bodyContainer,
    headContainer,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    bottomsContainer,
    underwearContainer,
    isCustomAvatar: false,
    config,
  };
}
