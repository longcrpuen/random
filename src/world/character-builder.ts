import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS, type CharacterVisualConfig, type HairStyle, type BottomType } from './types';
import { saveAvatar, deleteAvatar } from '../core/db';
import { store } from '../core/store';

export interface BuiltCharacter {
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  backHairContainer: Container;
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

export interface PresetCharacterInfo {
  id: string;
  name: string;
  emoji: string;
  description: string;
  previewSvg: string;
}

const svgToDataUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;

/**
 * Thư viện 5 nhân vật dựng sẵn vẽ vector theo style guide (Bò sữa, Mèo, Thỏ, Vịt, Gấu)
 */
export const PRESET_CHARACTERS: PresetCharacterInfo[] = [
  {
    id: 'cow',
    name: 'Bò Sữa Siêu Cute',
    emoji: '🐮',
    description: 'Bò sữa tròn xoe với đốm mận, sừng vàng bơ và chiếc mũi hồng đáng yêu',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <path d="M 28 26 Q 20 10 28 8 Q 36 10 34 24 Z" fill="#FFE066" stroke="#6B3A5B" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M 72 26 Q 80 10 72 8 Q 64 10 66 24 Z" fill="#FFE066" stroke="#6B3A5B" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="17" cy="38" rx="12" ry="7" transform="rotate(-20 17 38)" fill="#FFFFFF" stroke="#6B3A5B" stroke-width="2.5"/>
        <ellipse cx="17" cy="38" rx="7" ry="4" transform="rotate(-20 17 38)" fill="#FF6B8B" opacity="0.6"/>
        <ellipse cx="83" cy="38" rx="12" ry="7" transform="rotate(20 83 38)" fill="#FFFFFF" stroke="#6B3A5B" stroke-width="2.5"/>
        <ellipse cx="83" cy="38" rx="7" ry="4" transform="rotate(20 83 38)" fill="#FF6B8B" opacity="0.6"/>
        <rect x="22" y="22" width="56" height="54" rx="26" fill="#FFFFFF" stroke="#6B3A5B" stroke-width="3"/>
        <path d="M 24 30 Q 38 28 36 44 Q 28 48 23 42 Z" fill="#6B3A5B"/>
        <path d="M 76 34 Q 66 38 68 48 Q 76 52 77 44 Z" fill="#6B3A5B"/>
        <circle cx="36" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="44.2" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="44.2" r="1.6" fill="#FFFFFF"/>
        <circle cx="27" cy="54" r="4" fill="#FF6B8B" opacity="0.5"/>
        <circle cx="73" cy="54" r="4" fill="#FF6B8B" opacity="0.5"/>
        <rect x="30" y="52" width="40" height="24" rx="12" fill="#FFD1DC" stroke="#6B3A5B" stroke-width="2.5"/>
        <ellipse cx="43" cy="64" rx="2.2" ry="3.2" fill="#6B3A5B"/>
        <ellipse cx="57" cy="64" rx="2.2" ry="3.2" fill="#6B3A5B"/>
      </svg>
    `),
  },
  {
    id: 'cat',
    name: 'Mèo Mướp Dễ Thương',
    emoji: '🐱',
    description: 'Mèo con mắt to tròn long lanh, ria mép tinh nghịch và chiếc chuông vàng bơ',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <polygon points="22,38 32,12 48,28" fill="#CDB4DB" stroke="#6B3A5B" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="26,34 33,18 43,28" fill="#FF6B8B" opacity="0.6"/>
        <polygon points="78,38 68,12 52,28" fill="#CDB4DB" stroke="#6B3A5B" stroke-width="2.5" stroke-linejoin="round"/>
        <polygon points="74,34 67,18 57,28" fill="#FF6B8B" opacity="0.6"/>
        <rect x="20" y="24" width="60" height="54" rx="26" fill="#CDB4DB" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="27" cy="56" r="4" fill="#FF6B8B" opacity="0.5"/>
        <circle cx="73" cy="56" r="4" fill="#FF6B8B" opacity="0.5"/>
        <path d="M 12 52 L 26 54 M 10 60 L 26 59 M 88 52 L 74 54 M 90 60 L 74 59" stroke="#6B3A5B" stroke-width="2" stroke-linecap="round"/>
        <polygon points="50,56 47,52 53,52" fill="#FF6B8B"/>
        <path d="M 45 61 Q 50 65 50 59 Q 50 65 55 61" fill="none" stroke="#6B3A5B" stroke-width="2" stroke-linecap="round"/>
        <rect x="36" y="74" width="28" height="6" rx="3" fill="#FF6B8B" stroke="#6B3A5B" stroke-width="1.5"/>
        <circle cx="50" cy="80" r="4" fill="#FFE066" stroke="#6B3A5B" stroke-width="1.5"/>
      </svg>
    `),
  },
  {
    id: 'rabbit',
    name: 'Thỏ Trắng Tai Dài',
    emoji: '🐰',
    description: 'Thỏ bông tai dài vểnh cao, má hồng phúng phính và nụ cười rạng rỡ',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <rect x="30" y="4" width="14" height="34" rx="7" fill="#FFF7F2" stroke="#6B3A5B" stroke-width="2.5"/>
        <rect x="33" y="9" width="8" height="24" rx="4" fill="#FF6B8B" opacity="0.5"/>
        <rect x="56" y="4" width="14" height="34" rx="7" fill="#FFF7F2" stroke="#6B3A5B" stroke-width="2.5"/>
        <rect x="59" y="9" width="8" height="24" rx="4" fill="#FF6B8B" opacity="0.5"/>
        <rect x="22" y="30" width="56" height="52" rx="26" fill="#FFF7F2" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="52" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="50" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="52" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="50" r="1.6" fill="#FFFFFF"/>
        <circle cx="28" cy="60" r="5" fill="#FF6B8B" opacity="0.5"/>
        <circle cx="72" cy="60" r="5" fill="#FF6B8B" opacity="0.5"/>
        <polygon points="50,60 47,56 53,56" fill="#FF6B8B"/>
        <path d="M 45 64 Q 50 67 50 62 Q 50 67 55 64" fill="none" stroke="#6B3A5B" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'duck',
    name: 'Vịt Vàng Ngố',
    emoji: '🦆',
    description: 'Chú vịt vàng ngơ ngác, mỏ dẹt cam san hô và chỏm lông xinh trên đỉnh đầu',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <path d="M 46 20 Q 50 10 52 20 Q 56 12 56 22" fill="none" stroke="#6B3A5B" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="22" y="22" width="56" height="54" rx="26" fill="#FFE066" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <circle cx="28" cy="54" r="4" fill="#FF8DA1" opacity="0.6"/>
        <circle cx="72" cy="54" r="4" fill="#FF8DA1" opacity="0.6"/>
        <ellipse cx="50" cy="62" rx="18" ry="10" fill="#FF758F" stroke="#6B3A5B" stroke-width="2.5"/>
        <line x1="34" y1="62" x2="66" y2="62" stroke="#6B3A5B" stroke-width="1.8"/>
        <circle cx="45" cy="59" r="1" fill="#6B3A5B"/>
        <circle cx="55" cy="59" r="1" fill="#6B3A5B"/>
      </svg>
    `),
  },
  {
    id: 'bear',
    name: 'Gấu Nâu Mũm Mĩm',
    emoji: '🐻',
    description: 'Gấu nâu hiền lành, tai tròn xoe và mõm kem tròn trĩnh ấm áp',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <circle cx="28" cy="28" r="12" fill="#A0522D" stroke="#6B3A5B" stroke-width="2.5"/>
        <circle cx="28" cy="28" r="6" fill="#FFF7F2"/>
        <circle cx="72" cy="28" r="12" fill="#A0522D" stroke="#6B3A5B" stroke-width="2.5"/>
        <circle cx="72" cy="28" r="6" fill="#FFF7F2"/>
        <rect x="20" y="24" width="60" height="54" rx="27" fill="#A0522D" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="46" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="44" r="1.6" fill="#FFFFFF"/>
        <circle cx="27" cy="54" r="4" fill="#FF6B8B" opacity="0.5"/>
        <circle cx="73" cy="54" r="4" fill="#FF6B8B" opacity="0.5"/>
        <ellipse cx="50" cy="62" rx="16" ry="12" fill="#FFF7F2" stroke="#6B3A5B" stroke-width="2"/>
        <ellipse cx="50" cy="57" rx="4.5" ry="3.5" fill="#6B3A5B"/>
        <path d="M 45 64 Q 50 68 50 63 Q 50 68 55 64" fill="none" stroke="#6B3A5B" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `),
  },
];

export function listPresets(): PresetCharacterInfo[] {
  return [...PRESET_CHARACTERS];
}

export function getPresetById(presetId: string): PresetCharacterInfo | undefined {
  return PRESET_CHARACTERS.find((p) => p.id === presetId);
}

/**
 * Gán nhân vật dựng sẵn (bò, mèo, thỏ, vịt, gấu) cho người chơi
 */
export function setPreset(personId: string, presetId: string): string {
  const preset = getPresetById(presetId);
  if (!preset) return '';
  store.setPersonAvatar(personId, preset.previewSvg);
  void saveAvatar(personId, preset.previewSvg);
  return preset.previewSvg;
}

/**
 * Tải và cập nhật ảnh avatar riêng cho người chơi (lưu IndexedDB + phát event)
 */
export async function setAvatar(personId: string, file: File | string): Promise<string> {
  let dataUrl: string;
  if (typeof file === 'string') {
    dataUrl = file;
  } else {
    dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  await saveAvatar(personId, dataUrl);
  store.setPersonAvatar(personId, dataUrl);
  return dataUrl;
}

/**
 * Xóa avatar riêng của người chơi
 */
export async function clearAvatar(personId: string): Promise<void> {
  await deleteAvatar(personId);
  store.setPersonAvatar(personId, undefined);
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
 * Có viền sticker die-cut màu trắng 3px, bóng đổ hoạt hình, không dùng gag tuột quần/váy
 */
export function buildCustomStickerCharacter(avatarUrl: string, config: CharacterVisualConfig): BuiltCharacter {
  const root = new Container();
  const bodyContainer = new Container();
  const headContainer = new Container();
  const backHairContainer = new Container();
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

  // 2. Viền sticker die-cut chuẩn hoạt hình với nền trắng và viền mận đậm 3px
  const stickerBacking = new Graphics();
  stickerBacking
    .roundRect(-36, -60, 72, 72, 18)
    .fill(0xffffff)
    .stroke({ width: 3, color: WORLD_COLORS.strokePlum });
  bodyContainer.addChild(stickerBacking);

  // 3. Nạp ảnh Sticker vào Sprite
  const texture = Texture.from(avatarUrl);
  const avatarSprite = new Sprite(texture);
  avatarSprite.anchor.set(0.5, 0.5);
  avatarSprite.position.set(0, -24);
  avatarSprite.width = 62;
  avatarSprite.height = 62;
  bodyContainer.addChild(avatarSprite);

  // 4. Anchor cho NameBubble đặt phía trên đỉnh đầu avatar
  headContainer.position.set(0, -66);
  bodyContainer.addChild(headContainer);

  return {
    root,
    bodyContainer,
    headContainer,
    backHairContainer,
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
 * Tóc sau gáy nằm SAU thân (z thấp nhất trong body), tóc trước ôm sát khuôn mặt không che áo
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

  // --- LỚP TÓC SAU GÁY (BACK HAIR) — NẰM SAU THÂN (Z THẤP NHẤT TRONG BODY) ---
  const backHairContainer = new Container();
  backHairContainer.position.set(0, -6); // Cùng tâm xoay với headContainer
  bodyContainer.addChild(backHairContainer);

  if (config.hairStyle === 'long_straight') {
    // Mảng tóc suôn dài sau lưng, rủ xuống sau vai và lưng áo
    const backHair = new Graphics();
    backHair.roundRect(-15, -26, 30, 48, 10).fill(config.hairColor).stroke(strokeThick);
    backHairContainer.addChild(backHair);
  } else if (config.hairStyle === 'pigtails') {
    // Hai bím tóc hai bên rủ sau vai
    const leftPigtail = new Graphics();
    leftPigtail.roundRect(-24, -16, 10, 26, 5).fill(config.hairColor).stroke(strokeThick);
    leftPigtail.circle(-19, -14, 3.5).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    const rightPigtail = new Graphics();
    rightPigtail.roundRect(14, -16, 10, 26, 5).fill(config.hairColor).stroke(strokeThick);
    rightPigtail.circle(19, -14, 3.5).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    backHairContainer.addChild(leftPigtail, rightPigtail);
  } else if (config.hairStyle === 'curly_soft') {
    // Các lọn tóc xoăn bồng bềnh phía sau gáy
    const curlyBack = new Graphics();
    curlyBack.circle(-14, -12, 9).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(14, -12, 9).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(-12, -2, 8).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(12, -2, 8).fill(config.hairColor).stroke(strokeThick);
    curlyBack.roundRect(-14, -24, 28, 28, 8).fill(config.hairColor);
    backHairContainer.addChild(curlyBack);
  } else if (config.hairStyle === 'bob_bangs') {
    // Độ dày tóc bob sau gáy
    const backBob = new Graphics();
    backBob.roundRect(-15, -26, 30, 24, 8).fill(config.hairColor).stroke(strokeThick);
    backHairContainer.addChild(backBob);
  }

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
    underwearGraphics.circle(-7, 14, 4.5).fill(WORLD_COLORS.bgCream).stroke(strokeThick);
    underwearGraphics.circle(7, 14, 4.5).fill(WORLD_COLORS.bgCream).stroke(strokeThick);
    underwearGraphics.circle(0, 3, 2).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(-5, 7, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(5, 7, 1.5).fill(WORLD_COLORS.accentPink);
  } else {
    // Quần đùi boxer chấm bi hoạt hình cho nam / trung tính
    underwearGraphics
      .roundRect(-11, 0, 22, 14, 5)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    underwearGraphics.circle(-5, 4, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(5, 4, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(0, 9, 1.5).fill(WORLD_COLORS.accentPink);
    underwearGraphics.circle(-6, 10, 1.5).fill(WORLD_COLORS.mint);
    underwearGraphics.circle(6, 10, 1.5).fill(WORLD_COLORS.mint);
  }
  underwearContainer.addChild(underwearGraphics);
  bodyContainer.addChild(underwearContainer);

  // --- QUẦN DÀI / VÁY / YẾM (LỚP RIÊNG BIỆT) ---
  const bottomsContainer = new Container();
  bottomsContainer.position.set(0, 14);
  const bottomsGraphics = new Graphics();

  if (config.bottomType === 'skirt') {
    // Váy xòe xếp nếp A-line hoạt hình
    bottomsGraphics
      .poly([-11, 0, 11, 0, 19, 18, -19, 18])
      .fill(config.bottomColor)
      .stroke(strokeThick);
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
    g.roundRect(isLeft ? -4 : 0, 0, 5, 8, 2)
      .fill(config.shirtColor)
      .stroke(strokeThick);
    g.roundRect(isLeft ? -4 : 0, 8, 4.5, 12, 2)
      .fill(config.skinColor)
      .stroke(strokeThick);
    g.circle(isLeft ? -2 : 2, 21, 3.5)
      .fill(config.skinColor)
      .stroke(strokeThick);
    arm.addChild(g);
  };
  drawArm(leftArm, true);
  drawArm(rightArm, false);
  bodyContainer.addChild(leftArm, rightArm);

  // --- ĐẦU & KHUÔN MẶT (HEAD & FACE) ---
  const headContainer = new Container();
  headContainer.position.set(0, -6);
  bodyContainer.addChild(headContainer);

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

  // --- TÓC TRƯỚC (HAIR FRONT ĐA DẠNG 8 KIỂU, ÔM GỌN KHÔNG CHE ÁO) ---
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
    frontHair.roundRect(-14, -28, 28, 13, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -33, 7.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -33, 4.5).fill(WORLD_COLORS.accentPink);
    frontHair.roundRect(-14, -17, 3, 6, 1.5).fill(config.hairColor);
    frontHair.roundRect(11, -17, 3, 6, 1.5).fill(config.hairColor);
  } else if (config.hairStyle === 'bob_bangs') {
    // Tóc bob mái bằng ngang tai ôm gọn khuôn mặt, không che áo
    frontHair.roundRect(-14, -28, 28, 12, 5).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(-15, -18, 4, 12, 2).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(11, -18, 4, 12, 2).fill(config.hairColor).stroke(strokeThick);
  } else if (config.hairStyle === 'curly_soft') {
    // Tóc xoăn bồng bềnh với lọn mái xinh
    frontHair.circle(-8, -25, 5.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(0, -27, 6).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(8, -25, 5.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(-13, -18, 4.5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(13, -18, 4.5).fill(config.hairColor).stroke(strokeThick);
  } else if (config.hairStyle === 'pigtails') {
    // Mái ngố chia ngôi nhẹ của tóc hai bím
    frontHair.roundRect(-14, -28, 28, 11, 5).fill(config.hairColor).stroke(strokeThick);
    frontHair.circle(-7, -20, 3.5).fill(config.hairColor);
    frontHair.circle(7, -20, 3.5).fill(config.hairColor);
  } else if (config.hairStyle === 'long_straight') {
    // Mái mềm rẽ ngôi cho tóc suôn dài, hai lọn hai bên ôm gò má (chấm dứt tại cằm, không che thân áo)
    frontHair.roundRect(-14, -28, 28, 11, 5).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(-14, -18, 4, 11, 2).fill(config.hairColor).stroke(strokeThick);
    frontHair.roundRect(10, -18, 4, 11, 2).fill(config.hairColor).stroke(strokeThick);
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
    backHairContainer,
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
