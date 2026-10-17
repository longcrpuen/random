import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS, type CharacterVisualConfig, type HairStyle, type BottomType } from './types';
import { saveAvatar, deleteAvatar } from '../core/db';
import { store } from '../core/store';
import type { Person } from '../core/types';
import { buildCreature, type CreatureKind, type CreatureActor } from './character/creature';
import { StyleKit } from './style/stylekit';

export { buildCreature, type CreatureKind, type CreatureActor } from './character/creature';

export const PERSON_LAYERS = {
  SHADOW: 0,
  BACK_HAIR: 10,
  FAR_ARM: 20,
  FAR_PANT_LEG: 28,
  FAR_LEG: 30,
  UNDERWEAR: 40,
  TORSO: 45,
  PELVIS: 48,
  SHIRT_HEM: 52,
  NEAR_PANT_LEG: 58,
  NEAR_LEG: 60,
  HEAD: 65,
  NEAR_ARM: 70,
  ACCESSORY: 75,
} as const;

export const CHARACTER_Z_LAYERS = {
  SHADOW: 0,
  BACK_HAIR: 10,
  BACK_ARM: 20,
  BACK_LEG: 30,
  LEGS: 30,
  FRONT_LEG: 38,
  UNDERWEAR: 48,
  BOTTOMS: 50,
  TORSO: 60,
  FRONT_ARM: 70,
  HEAD: 85,
  ACCESSORY: 90,
} as const;

export interface BuiltCharacter {
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  backHairContainer: Container;
  leftArm: Container;
  rightArm: Container;
  frontArm?: Container;
  backArm?: Container;
  leftLeg: Container;
  rightLeg: Container;
  frontLeg?: Container;
  backLeg?: Container;
  leftPantLeg?: Container;
  rightPantLeg?: Container;
  shirtHemContainer?: Container;
  bottomsContainer: Container;
  underwearContainer: Container;
  isCustomAvatar: boolean;
  avatarSprite?: Sprite;
  creature?: CreatureActor;
  creatureKind?: CreatureKind;
  setArmLayers?: (left: 'front' | 'back', right: 'front' | 'back') => void;
  setLegLayers?: (left: 'front' | 'back', right: 'front' | 'back') => void;
  config: CharacterVisualConfig;
  shadow?: Graphics;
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
 * Thư viện 7 nhân vật thú dựng sẵn vẽ vector theo style guide (Bò sữa, Gà, Vịt, Mèo, Thỏ, Gấu, Chó)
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
    id: 'chicken',
    name: 'Gà Mào Đỏ Năng Động',
    emoji: '🐔',
    description: 'Chú gà mào đỏ dâu tây, mỏ vàng cam và cánh vỗ lon ton',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <circle cx="42" cy="18" r="8" fill="#E63946" stroke="#6B3A5B" stroke-width="2.5"/>
        <circle cx="52" cy="14" r="9" fill="#E63946" stroke="#6B3A5B" stroke-width="2.5"/>
        <circle cx="62" cy="20" r="7" fill="#E63946" stroke="#6B3A5B" stroke-width="2.5"/>
        <rect x="22" y="24" width="56" height="52" rx="26" fill="#FFF7F2" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="27" cy="56" r="4" fill="#FF8FAB" opacity="0.5"/>
        <circle cx="73" cy="56" r="4" fill="#FF8FAB" opacity="0.5"/>
        <polygon points="50,50 40,58 60,58" fill="#FFB703" stroke="#6B3A5B" stroke-width="2.5" stroke-linejoin="round"/>
        <ellipse cx="50" cy="66" rx="5" ry="7" fill="#E63946" stroke="#6B3A5B" stroke-width="2"/>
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
  {
    id: 'dog',
    name: 'Cún Con Tinh Nghịch',
    emoji: '🐶',
    description: 'Cún con mắt sáng long lanh, tai cụp đáng yêu và chiếc đuôi vẫy mừng',
    previewSvg: svgToDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
        <ellipse cx="22" cy="38" rx="10" ry="16" transform="rotate(-15 22 38)" fill="#B07246" stroke="#6B3A5B" stroke-width="2.5"/>
        <ellipse cx="78" cy="38" rx="10" ry="16" transform="rotate(15 78 38)" fill="#B07246" stroke="#6B3A5B" stroke-width="2.5"/>
        <rect x="22" y="24" width="56" height="52" rx="26" fill="#FFE082" stroke="#6B3A5B" stroke-width="3"/>
        <circle cx="36" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="34.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="64" cy="48" r="4.5" fill="#6B3A5B"/>
        <circle cx="62.5" cy="46" r="1.6" fill="#FFFFFF"/>
        <circle cx="27" cy="56" r="4" fill="#FF8FAB" opacity="0.5"/>
        <circle cx="73" cy="56" r="4" fill="#FF8FAB" opacity="0.5"/>
        <ellipse cx="50" cy="57" rx="5.5" ry="4" fill="#6B3A5B"/>
        <rect x="47" y="62" width="6" height="8" rx="3" fill="#FF758F" stroke="#6B3A5B" stroke-width="1.5"/>
      </svg>
    `),
  },
];

/**
 * Phân tích avatarUrl xem có phải là một Creature Preset không
 */
export function getCreatureKind(avatarUrl?: string): CreatureKind | null {
  if (!avatarUrl || typeof avatarUrl !== 'string') return null;
  const clean = avatarUrl.trim().toLowerCase();
  const validKinds: CreatureKind[] = ['cow', 'chicken', 'duck', 'cat', 'rabbit', 'bear', 'dog'];
  if (validKinds.includes(clean as CreatureKind)) {
    return clean as CreatureKind;
  }
  if (clean.startsWith('preset:')) {
    const sub = clean.slice(7) as CreatureKind;
    if (validKinds.includes(sub)) return sub;
  }
  for (const preset of PRESET_CHARACTERS) {
    if (preset.id === clean || preset.previewSvg === avatarUrl) {
      return preset.id as CreatureKind;
    }
  }
  // Check if SVG content contains preset markers
  if (avatarUrl.includes('data:image/svg+xml')) {
    if (avatarUrl.includes('cow') || avatarUrl.includes('%F0%9F%90%AE') || avatarUrl.includes('FFD1DC')) return 'cow';
    if (avatarUrl.includes('cat') || avatarUrl.includes('%F0%9F%90%B1') || avatarUrl.includes('CDB4DB')) return 'cat';
    if (avatarUrl.includes('rabbit') || avatarUrl.includes('%F0%9F%90%B0')) return 'rabbit';
    if (avatarUrl.includes('duck') || avatarUrl.includes('%F0%9F%A6%86')) return 'duck';
    if (avatarUrl.includes('bear') || avatarUrl.includes('%F0%9F%90%BB') || avatarUrl.includes('A0522D')) return 'bear';
    if (avatarUrl.includes('chicken') || avatarUrl.includes('%F0%9F%90%94') || avatarUrl.includes('FFB703')) return 'chicken';
    if (avatarUrl.includes('dog') || avatarUrl.includes('%F0%9F%90%B6')) return 'dog';
  }
  return null;
}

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
  let accessory: 'glasses' | 'headphone' | 'cap' | 'none' = 'none';

  if (gender === 'nu') {
    // QUY TẮC CỨNG: NỮ 100% MẶC VÁY (luôn có quần bí bloomers bên trong)
    bottomType = 'skirt';
    accessory = seedIndex % 4 === 0 ? 'glasses' : seedIndex % 6 === 0 ? 'headphone' : 'none';
  } else if (gender === 'nam') {
    // NAM: Chỉ nam mới có quần dài hoặc short tách rời, bên trong quần đùi chấm bi
    bottomType = seedIndex % 3 === 0 ? 'shorts' : 'pants';
    accessory = seedIndex % 4 === 0 ? 'glasses' : seedIndex % 6 === 0 ? 'headphone' : 'none';
  } else {
    // KHÁC: Quần yếm hoặc quần dài, luôn dùng mũ / khăn / hoodie
    bottomType = seedIndex % 2 === 0 ? 'overall' : 'pants';
    accessory = 'cap'; // Kích hoạt vẽ mũ / khăn / hoodie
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
    accessory,
    scale: 1,
  };
}

/**
 * Xây dựng nhân vật Custom Sticker từ ảnh tùy chỉnh (ảnh tải lên người dùng)
 * Có viền sticker die-cut chuẩn hoạt hình, chân hoạt hình nhún nhảy, xử lý nạp texture an toàn
 */
export function buildCustomStickerCharacter(
  avatarUrl: string,
  config: CharacterVisualConfig,
  actorScale: number = 1.0
): BuiltCharacter {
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
  shadow.ellipse(0, 36, 22, 7).fill({ color: StyleKit.STROKE_COLOR, alpha: 0.22 });
  root.addChild(shadow);

  // Chân nhỏ hoạt hình bên dưới sticker để nhún nhảy khi đi bộ
  const stubLegLeft = new Graphics();
  stubLegLeft
    .roundRect(-12, 10, 8, 12, 4)
    .fill(config.shoeColor)
    .stroke(StyleKit.getCharacterOuterStrokeOptions(120, actorScale));
  leftLeg.addChild(stubLegLeft);

  const stubLegRight = new Graphics();
  stubLegRight
    .roundRect(4, 10, 8, 12, 4)
    .fill(config.shoeColor)
    .stroke(StyleKit.getCharacterOuterStrokeOptions(120, actorScale));
  rightLeg.addChild(stubLegRight);
  bodyContainer.addChild(leftLeg, rightLeg);

  // 2. Viền sticker die-cut chuẩn hoạt hình với nền trắng và viền mận đậm StyleKit
  const stickerBacking = new Graphics();
  stickerBacking
    .roundRect(-34, -58, 68, 68, 18)
    .fill(0xffffff)
    .stroke(StyleKit.getCharacterOuterStrokeOptions(120, actorScale));
  bodyContainer.addChild(stickerBacking);

  // 3. Nạp ảnh Sticker vào Sprite
  const texture = Texture.from(avatarUrl);
  const avatarSprite = new Sprite(texture);
  avatarSprite.anchor.set(0.5, 0.5);
  avatarSprite.position.set(0, -24);

  const applyDimensions = () => {
    const origW = avatarSprite.texture.orig.width || avatarSprite.texture.source.width;
    const origH = avatarSprite.texture.orig.height || avatarSprite.texture.source.height;
    if (origW > 0 && origH > 0) {
      const maxDim = 58;
      const s = Math.min(maxDim / origW, maxDim / origH);
      avatarSprite.scale.set(s, s);
    } else {
      avatarSprite.width = 58;
      avatarSprite.height = 58;
    }
  };

  if (avatarSprite.texture.source.width > 0) {
    applyDimensions();
  } else {
    avatarSprite.texture.source.once('update', applyDimensions);
    if (typeof Image !== 'undefined') {
      const img = new Image();
      img.src = avatarUrl;
      img.onload = () => applyDimensions();
    }
  }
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
    shadow,
  };
}

/**
 * Lắp ghép nhân vật vector hoạt hình chuẩn nét vẽ và màu sắc của dự án
 * Tóc sau gáy nằm SAU thân (z thấp nhất trong body), tóc trước ôm sát khuôn mặt không che áo
 * Quần nam tách 2 ống chân độc lập với đường đũng cạp rõ ràng
 * Cổ ăn sâu vào thân chống hở khe
 */
export function buildCharacter(
  config: CharacterVisualConfig,
  avatarUrl?: string,
  actorScale: number = 1.0
): BuiltCharacter {
  const effectiveAvatar = avatarUrl || (config as { avatarUrl?: string }).avatarUrl;

  // 1. Kiểm tra nếu là Creature Preset (bò, gà, vịt, mèo, thỏ, gấu, chó) -> xuất xưởng sinh vật vector
  const creatureKind = getCreatureKind(effectiveAvatar);
  if (creatureKind) {
    const creature = buildCreature(creatureKind);
    const root = new Container();
    root.addChild(creature.root);

    const dummyArm = new Container();
    const dummyLeg = new Container();
    const dummyBottoms = new Container();
    const dummyUnderwear = new Container();

    const built: BuiltCharacter = {
      root,
      bodyContainer: creature.bodyContainer,
      headContainer: creature.headContainer,
      backHairContainer: new Container(),
      leftArm: dummyArm,
      rightArm: dummyArm,
      leftLeg: dummyLeg,
      rightLeg: dummyLeg,
      bottomsContainer: dummyBottoms,
      underwearContainer: dummyUnderwear,
      isCustomAvatar: true,
      creature,
      creatureKind,
      config,
      shadow: creature.shadow,
    };
    return built;
  }

  // 2. Nếu là ảnh upload tùy chỉnh của người dùng
  if (effectiveAvatar && effectiveAvatar.trim().length > 0) {
    return buildCustomStickerCharacter(effectiveAvatar, config, actorScale);
  }

  const root = new Container();
  const strokeThick = StyleKit.getCharacterOuterStrokeOptions(120, actorScale);
  const strokeThin = StyleKit.getCharacterInnerStrokeOptions(120, actorScale);

  // 1. Bóng đổ hoạt hình dưới chân
  const shadow = new Graphics();
  shadow.ellipse(0, 48, 18, 6).fill({ color: StyleKit.STROKE_COLOR, alpha: 0.18 });
  shadow.zIndex = CHARACTER_Z_LAYERS.SHADOW;
  root.addChild(shadow);

  // 2. Body container chính (bật sortableChildren để quản lý z-index chuẩn xác)
  const bodyContainer = new Container();
  bodyContainer.sortableChildren = true;
  root.addChild(bodyContainer);

  // --- LỚP TÓC SAU GÁY (BACK HAIR) — NẰM SAU THÂN (Z THẤP NHẤT TRONG BODY) ---
  const backHairContainer = new Container();
  backHairContainer.position.set(0, -6); // Cùng tâm xoay với headContainer
  backHairContainer.zIndex = CHARACTER_Z_LAYERS.BACK_HAIR;
  bodyContainer.addChild(backHairContainer);

  if (config.hairStyle === 'long_straight') {
    // Mảng tóc suôn dài sau lưng, rủ xuống sau vai và lưng áo (gọn gàng 22px, uốn cong tự nhiên không bờm)
    const backHair = new Graphics();
    backHair.roundRect(-11, -26, 22, 40, 7).fill(config.hairColor).stroke(strokeThick);
    backHairContainer.addChild(backHair);
  } else if (config.hairStyle === 'pigtails') {
    // Hai bím tóc hai bên rủ sau vai ôm gọn
    const leftPigtail = new Graphics();
    leftPigtail.roundRect(-21, -16, 9, 24, 4.5).fill(config.hairColor).stroke(strokeThick);
    leftPigtail.circle(-17, -14, 3.2).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    const rightPigtail = new Graphics();
    rightPigtail.roundRect(12, -16, 9, 24, 4.5).fill(config.hairColor).stroke(strokeThick);
    rightPigtail.circle(17, -14, 3.2).fill(WORLD_COLORS.accentPink).stroke(strokeThin);

    backHairContainer.addChild(leftPigtail, rightPigtail);
  } else if (config.hairStyle === 'curly_soft') {
    // Các lọn tóc xoăn bồng bềnh phía sau gáy
    const curlyBack = new Graphics();
    curlyBack.circle(-13, -12, 8).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(13, -12, 8).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(-11, -2, 7.5).fill(config.hairColor).stroke(strokeThick);
    curlyBack.circle(11, -2, 7.5).fill(config.hairColor).stroke(strokeThick);
    curlyBack.roundRect(-13, -24, 26, 26, 7).fill(config.hairColor);
    backHairContainer.addChild(curlyBack);
  } else if (config.hairStyle === 'bob_bangs') {
    // Độ dày tóc bob sau gáy ôm gọn khuôn mặt
    const backBob = new Graphics();
    backBob.roundRect(-13, -26, 26, 22, 8).fill(config.hairColor).stroke(strokeThick);
    backHairContainer.addChild(backBob);
  }

  const isFemale = config.gender === 'nu' || config.bottomType === 'skirt';

  // --- CHÂN (LEGS) ---
  const leftLeg = new Container();
  const rightLeg = new Container();
  leftLeg.position.set(-6, 18);
  rightLeg.position.set(6, 18);
  if (isFemale) {
    leftLeg.zIndex = CHARACTER_Z_LAYERS.BACK_LEG;
    rightLeg.zIndex = CHARACTER_Z_LAYERS.FRONT_LEG;
  } else {
    leftLeg.zIndex = PERSON_LAYERS.NEAR_LEG;
    rightLeg.zIndex = PERSON_LAYERS.FAR_LEG;
  }

  const drawLeg = (leg: Container) => {
    const g = new Graphics();
    // Ống chân (da)
    g.roundRect(-4, 0, 8, 24, 3).fill(config.skinColor).stroke(strokeThick);
    // Giày bo tròn hoạt hình
    g.roundRect(-6, 20, 12, 8, 4).fill(config.shoeColor).stroke(strokeThick);
    // Đế giày mận đậm StyleKit
    g.roundRect(-6, 25, 12, 3, 1.5).fill(StyleKit.STROKE_COLOR);
    leg.addChild(g);
  };
  drawLeg(leftLeg);
  drawLeg(rightLeg);
  bodyContainer.addChild(leftLeg, rightLeg);

  // --- ĐỒ BẢO HỘ BÊN TRONG (LUÔN CÓ MẶT — QUẦN BÍ / QUẦN ĐÙI CHẤM BI) ---
  const underwearContainer = new Container();
  underwearContainer.position.set(0, 14);
  underwearContainer.zIndex = PERSON_LAYERS.UNDERWEAR;
  const underwearGraphics = new Graphics();

  if (isFemale) {
    // Quần bí bo chun màu trơn gọn gàng (bloomers), KHÔNG có chấm bi hay vòng tròn nhỏ thừa (4D-9)
    underwearGraphics
      .roundRect(-10, 0, 20, 14, 5)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Quần bí luôn ẩn mặc định, chỉ hiện khi váy tốc hoặc bị gió hất
    underwearContainer.visible = false;
  } else if (config.gender === 'nam') {
    // Quần đùi boxer chấm bi hoạt hình cho nam - MỖI NGƯỜI MỘT MÀU KHÁC NHAU TỪ BẢNG MÀU DESIGN.MD
    const boxerColors = [
      WORLD_COLORS.accentPink,
      WORLD_COLORS.mint,
      WORLD_COLORS.butter,
      WORLD_COLORS.lavender,
      WORLD_COLORS.coralHover,
      WORLD_COLORS.accentLotus,
      WORLD_COLORS.dangerSoft,
      WORLD_COLORS.textSubtle,
    ];
    const dotColor1 = boxerColors[Math.abs(config.bottomColor + config.shirtColor) % boxerColors.length]!;
    const dotColor2 = boxerColors[Math.abs(config.bottomColor * 3 + 1) % boxerColors.length]!;

    underwearGraphics
      .roundRect(-11, 0, 22, 14, 5)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    // Đường xẻ đũng quần boxer
    underwearGraphics.moveTo(0, 3).lineTo(0, 14).stroke(strokeThin);
    underwearGraphics.circle(-5, 4, 1.8).fill(dotColor1);
    underwearGraphics.circle(5, 4, 1.8).fill(dotColor1);
    underwearGraphics.circle(0, 8, 1.8).fill(dotColor2);
    underwearGraphics.circle(-6, 11, 1.8).fill(dotColor2);
    underwearGraphics.circle(6, 11, 1.8).fill(dotColor1);
    // Ẩn mặc định, chỉ hiện khi bị tuột quần dài (detachPants)
    underwearContainer.visible = false;
  } else {
    // Quần bảo hộ trung tính cho giới tính khác
    underwearGraphics
      .roundRect(-11, 0, 22, 14, 5)
      .fill(WORLD_COLORS.bgCream)
      .stroke(strokeThick);
    underwearContainer.visible = false;
  }
  underwearContainer.addChild(underwearGraphics);
  bodyContainer.addChild(underwearContainer);

  // --- QUẦN DÀI / VÁY / YẾM (LỚP RIÊNG BIỆT) ---
  const bottomsContainer = new Container();
  bottomsContainer.position.set(0, 14);
  bottomsContainer.zIndex = isFemale ? CHARACTER_Z_LAYERS.BOTTOMS : PERSON_LAYERS.PELVIS;

  let leftPantLeg: Container | undefined;
  let rightPantLeg: Container | undefined;

  if (config.bottomType === 'skirt') {
    // Váy xòe xếp nếp A-line hoạt hình (Nữ 100% chỉ có váy)
    const bottomsGraphics = new Graphics();
    bottomsGraphics
      .poly([-11, 0, 11, 0, 19, 18, -19, 18])
      .fill(config.bottomColor)
      .stroke(strokeThick);
    bottomsGraphics.moveTo(-6, 4).lineTo(-8, 18).stroke(strokeThin);
    bottomsGraphics.moveTo(0, 4).lineTo(0, 18).stroke(strokeThin);
    bottomsGraphics.moveTo(6, 4).lineTo(8, 18).stroke(strokeThin);
    bottomsContainer.addChild(bottomsGraphics);
  } else if (config.bottomType === 'overall') {
    // Quần yếm trung tính: Yếm ngực + 2 ống quần riêng
    const overallG = new Graphics();
    overallG.roundRect(-11, -8, 22, 16, 4).fill(config.bottomColor).stroke(strokeThick);
    overallG.moveTo(-7, -8).lineTo(-7, -14).stroke({ width: 3.5, color: config.bottomColor });
    overallG.moveTo(7, -8).lineTo(7, -14).stroke({ width: 3.5, color: config.bottomColor });
    overallG.circle(-7, -7, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    overallG.circle(7, -7, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    // Hông và đũng
    overallG.roundRect(-11, 0, 22, 10, 3).fill(config.bottomColor).stroke(strokeThick);
    overallG.moveTo(0, 1).lineTo(0, 10).stroke(strokeThin);
    bottomsContainer.addChild(overallG);

    // 2 ống quần riêng gắn trực tiếp vào bodyContainer để phân lớp độc lập (4D-10)
    leftPantLeg = new Container();
    leftPantLeg.position.set(-6, 18);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;
    const leftG = new Graphics();
    leftG.roundRect(-4.5, 0, 9, 20, 3).fill(config.bottomColor).stroke(strokeThick);
    leftPantLeg.addChild(leftG);

    rightPantLeg = new Container();
    rightPantLeg.position.set(6, 18);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;
    const rightG = new Graphics();
    rightG.roundRect(-4.5, 0, 9, 20, 3).fill(config.bottomColor).stroke(strokeThick);
    rightPantLeg.addChild(rightG);

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  } else {
    // QUẦN NAM (PANTS / SHORTS):
    // 1. Phần hông và đũng quần (pelvis / waist to crotch) với đường đũng rõ ràng
    const isShorts = config.bottomType === 'shorts';
    const pelvisG = new Graphics();
    pelvisG.roundRect(-11, 0, 22, 9, 3).fill(config.bottomColor).stroke(strokeThick);
    // Đường may cạp / đũng quần (crotch fly seam) rõ ràng ở giữa
    pelvisG.moveTo(0, 1).lineTo(0, 9).stroke(strokeThin);
    bottomsContainer.addChild(pelvisG);

    // 2. Hai ống quần riêng biệt gắn trực tiếp vào bodyContainer (4D-10)
    const legLen = isShorts ? 10 : 20;

    leftPantLeg = new Container();
    leftPantLeg.position.set(-6, 18);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;
    const leftG = new Graphics();
    leftG.roundRect(-4.5, 0, 9, legLen, 3).fill(config.bottomColor).stroke(strokeThick);
    leftG.moveTo(-4.5, legLen - 2).lineTo(4.5, legLen - 2).stroke(strokeThin);
    leftPantLeg.addChild(leftG);

    rightPantLeg = new Container();
    rightPantLeg.position.set(6, 18);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;
    const rightG = new Graphics();
    rightG.roundRect(-4.5, 0, 9, legLen, 3).fill(config.bottomColor).stroke(strokeThick);
    rightG.moveTo(-4.5, legLen - 2).lineTo(4.5, legLen - 2).stroke(strokeThin);
    rightPantLeg.addChild(rightG);

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  }
  bodyContainer.addChild(bottomsContainer);

  // --- THÂN MÌNH & ÁO (TORSO & SHIRT) ---
  const torsoContainer = new Container();
  torsoContainer.position.set(0, 0);
  torsoContainer.zIndex = isFemale ? CHARACTER_Z_LAYERS.TORSO : PERSON_LAYERS.TORSO;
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

  // --- VẠT ÁO PHỦ CẠP QUẦN (SHIRT HEM - 4D-10) ---
  const shirtHemContainer = new Container();
  shirtHemContainer.position.set(0, 0);
  shirtHemContainer.zIndex = PERSON_LAYERS.SHIRT_HEM;
  if (!isFemale) {
    const shirtHemG = new Graphics();
    shirtHemG.roundRect(-11, 11, 22, 5, 2).fill(config.shirtColor).stroke(strokeThick);
    shirtHemG.moveTo(-10, 14.5).lineTo(10, 14.5).stroke(strokeThin);
    shirtHemContainer.addChild(shirtHemG);
  }
  bodyContainer.addChild(shirtHemContainer);

  // --- HAI TAY (ARMS) — TAY TRƯỚC VÀ TAY SAU THÂN VỚI THỨ TỰ LAYER CHUẨN ---
  const leftArm = new Container();
  const rightArm = new Container();
  leftArm.position.set(-11, -2);
  rightArm.position.set(11, -2);
  // Mặc định: tay trái nằm sau thân (z=20), tay phải nằm trước thân (z=70)
  leftArm.zIndex = CHARACTER_Z_LAYERS.BACK_ARM;
  rightArm.zIndex = CHARACTER_Z_LAYERS.FRONT_ARM;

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
  headContainer.zIndex = CHARACTER_Z_LAYERS.HEAD;
  bodyContainer.addChild(headContainer);

  // Cổ ngắn bảo hiểm: ăn sâu từ y = -3 xuống y = +8 (ăn sâu 6px vào thân áo tại y = -4, triệt tiêu khe hở cổ)
  const neckGraphics = new Graphics();
  neckGraphics.roundRect(-5, -3, 10, 11, 3).fill(config.skinColor).stroke(strokeThick);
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

  // Mắt tròn hoạt hình có đốm sáng long lanh chuẩn StyleKit
  headGraphics.circle(-6, -10, 2.8).fill(StyleKit.STROKE_COLOR);
  headGraphics.circle(6, -10, 2.8).fill(StyleKit.STROKE_COLOR);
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

  // --- PHỤ KIỆN (KÍNH MẮT / TAI NGHE / NÓN / KHĂN / HOODIE) ---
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

  // QUY TẮC CỨNG: KHÁC DÙNG MŨ / KHĂN / HOODIE
  if (config.gender === 'khac' || config.accessory === 'cap') {
    const accessoryVariant = Math.abs(config.hairColor + config.shirtColor) % 3;
    const itemColor = config.shirtColor === WORLD_COLORS.lavender ? WORLD_COLORS.butter : WORLD_COLORS.lavender;
    if (accessoryVariant === 0) {
      // Mũ len (Beanie) ấm áp xinh xắn
      const beanie = new Graphics();
      beanie.roundRect(-14, -31, 28, 12, 6).fill(itemColor).stroke(strokeThick);
      beanie.roundRect(-15, -23, 30, 5, 2.5).fill(WORLD_COLORS.butter).stroke(strokeThin);
      beanie.circle(0, -32, 3.2).fill(WORLD_COLORS.accentPink).stroke(strokeThin);
      headContainer.addChild(beanie);
    } else if (accessoryVariant === 1) {
      // Mũ lưỡi trai (Cap) cá tính
      const cap = new Graphics();
      cap.roundRect(-14, -29, 28, 10, 5).fill(itemColor).stroke(strokeThick);
      cap.poly([10, -22, 21, -20, 18, -25, 10, -25]).fill(itemColor).stroke(strokeThin);
      headContainer.addChild(cap);
    } else {
      // Khăn quàng cổ (Scarf) hoạt hình mềm mại
      const scarf = new Graphics();
      scarf.roundRect(-11, -3, 22, 7, 3.5).fill(itemColor).stroke(strokeThick);
      scarf.roundRect(4, 2, 6, 11, 2.5).fill(itemColor).stroke(strokeThin);
      headContainer.addChild(scarf);
    }
  }

  const setArmLayers = (left: 'front' | 'back', right: 'front' | 'back') => {
    leftArm.zIndex = left === 'front' ? CHARACTER_Z_LAYERS.FRONT_ARM : CHARACTER_Z_LAYERS.BACK_ARM;
    rightArm.zIndex = right === 'front' ? CHARACTER_Z_LAYERS.FRONT_ARM : CHARACTER_Z_LAYERS.BACK_ARM;
    bodyContainer.sortChildren();
  };

  const setLegLayers = (left: 'front' | 'back', right: 'front' | 'back') => {
    leftLeg.zIndex = left === 'front' ? CHARACTER_Z_LAYERS.FRONT_LEG : CHARACTER_Z_LAYERS.BACK_LEG;
    rightLeg.zIndex = right === 'front' ? CHARACTER_Z_LAYERS.FRONT_LEG : CHARACTER_Z_LAYERS.BACK_LEG;
    bodyContainer.sortChildren();
  };

  const built: BuiltCharacter = {
    root,
    bodyContainer,
    headContainer,
    backHairContainer,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftPantLeg,
    rightPantLeg,
    shirtHemContainer,
    bottomsContainer,
    underwearContainer,
    isCustomAvatar: false,
    setArmLayers,
    setLegLayers,
    config,
    shadow,
  };

  Object.defineProperty(built, 'frontArm', {
    get: () => (leftArm.zIndex >= rightArm.zIndex ? leftArm : rightArm),
    configurable: true,
  });
  Object.defineProperty(built, 'backArm', {
    get: () => (leftArm.zIndex < rightArm.zIndex ? leftArm : rightArm),
    configurable: true,
  });
  Object.defineProperty(built, 'frontLeg', {
    get: () => (leftLeg.zIndex >= rightLeg.zIndex ? leftLeg : rightLeg),
    configurable: true,
  });
  Object.defineProperty(built, 'backLeg', {
    get: () => (leftLeg.zIndex < rightLeg.zIndex ? leftLeg : rightLeg),
    configurable: true,
  });

  return built;
}

/**
 * Băm chuỗi person.id hoặc person.name để tạo seed số nguyên ổn định
 */
export function getPersonSeed(person: Person | Partial<Person> | string): number {
  const str = typeof person === 'string' ? person : (person.id || person.name || 'seed-default');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Xuất hình ảnh chân dung chất lượng cao phục vụ thẻ kết quả hoặc matrix modal
 * Vẽ bán thân/đầu của ĐÚNG nhân vật đó (tóc, mặt, áo; hoặc ảnh sticker nếu custom) ra Container
 */
export function renderPortrait(person: Person, size: number = 96): Container {
  const container = new Container();
  const radius = size * 0.46;
  const centerX = size / 2;
  const centerY = size / 2;

  // 1. Khung huy hiệu tròn nền kem hoạt hình với viền mận đậm
  const bg = new Graphics();
  const bgColor = person.gender === 'nu' ? 0xfff0ea : person.gender === 'nam' ? 0xf0f7ff : 0xf7f0ff;
  bg.circle(centerX, centerY, radius)
    .fill(bgColor)
    .stroke(StyleKit.getOuterStrokeOptions(size));
  container.addChild(bg);

  // 2. Nội dung: Sticker nếu là custom avatar / preset
  if (person.avatar && person.avatar.trim().length > 0) {
    const avatarTexture = Texture.from(person.avatar);
    const sprite = new Sprite(avatarTexture);
    sprite.anchor.set(0.5, 0.5);
    sprite.position.set(centerX, centerY);
    const maxDim = size * 0.72;
    sprite.width = maxDim;
    sprite.height = maxDim;
    container.addChild(sprite);
    return container;
  }

  // 3. Nhân vật thường: Vẽ đúng bán thân (bust) với tóc, mặt, áo chuẩn token
  const seed = getPersonSeed(person);
  const cfg = generateRandomVisualConfig(person.gender, seed);
  const built = buildCharacter(cfg);

  // Ẩn chân và phần thân dưới để lấy bán thân từ ngực trở lên
  built.leftLeg.visible = false;
  built.rightLeg.visible = false;
  built.bottomsContainer.visible = false;
  built.underwearContainer.visible = false;
  if (built.root.children[0] instanceof Graphics && built.root.children[0] !== built.bodyContainer) {
    built.root.children[0].visible = false; // Ẩn bóng đổ chân
  }

  const bustContainer = new Container();
  bustContainer.addChild(built.bodyContainer);

  // Tỉ lệ thu phóng vừa vặn khung tròn (mặt và ngực nằm gọn trong hình tròn)
  const scale = size / 54;
  bustContainer.scale.set(scale, scale);
  bustContainer.position.set(centerX, centerY + 18 * (size / 96));

  // Mặt nạ tròn bảo đảm không bị tràn ra ngoài khung
  const mask = new Graphics();
  mask.circle(centerX, centerY, radius - 1).fill(0xffffff);
  container.addChild(mask);
  bustContainer.mask = mask;

  container.addChild(bustContainer);
  return container;
}

/**
 * Xuất ảnh chân dung dạng data URL (SVG vector) dùng cho thẻ HTML <img> hoặc popup kết quả
 */
export function renderPortraitDataUrl(person: Person, size: number = 96): string {
  if (person.avatar && person.avatar.trim().length > 0) {
    return person.avatar;
  }

  const seed = getPersonSeed(person);
  const cfg = generateRandomVisualConfig(person.gender, seed);
  const hex = (c: number) => '#' + c.toString(16).padStart(6, '0');

  const bgColor = person.gender === 'nu' ? '#FFF0EA' : person.gender === 'nam' ? '#F0F7FF' : '#F7F0FF';
  const strokeColor = StyleKit.STROKE_COLOR_HEX;
  const skinColor = hex(cfg.skinColor);
  const hairColor = hex(cfg.hairColor);
  const shirtColor = hex(cfg.shirtColor);

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">
      <circle cx="50" cy="50" r="46" fill="${bgColor}" stroke="${strokeColor}" stroke-width="3"/>
      <clipPath id="circleClip">
        <circle cx="50" cy="50" r="45"/>
      </clipPath>
      <g clip-path="url(#circleClip)">
        <!-- Áo -->
        <rect x="34" y="66" width="32" height="30" rx="8" fill="${shirtColor}" stroke="${strokeColor}" stroke-width="2.5"/>
        <!-- Cổ -->
        <rect x="44" y="58" width="12" height="12" rx="3" fill="${skinColor}" stroke="${strokeColor}" stroke-width="2"/>
        <!-- Mặt -->
        <rect x="32" y="32" width="36" height="34" rx="16" fill="${skinColor}" stroke="${strokeColor}" stroke-width="2.5"/>
        <!-- Má hồng -->
        <circle cx="40" cy="54" r="4" fill="#FF8FAB" opacity="0.6"/>
        <circle cx="60" cy="54" r="4" fill="#FF8FAB" opacity="0.6"/>
        <!-- Mắt -->
        <circle cx="42" cy="48" r="3.2" fill="${strokeColor}"/>
        <circle cx="41" cy="46.8" r="1.1" fill="#FFFFFF"/>
        <circle cx="58" cy="48" r="3.2" fill="${strokeColor}"/>
        <circle cx="57" cy="46.8" r="1.1" fill="#FFFFFF"/>
        <!-- Miệng -->
        <path d="M 46 54 Q 50 58 54 54" fill="none" stroke="${strokeColor}" stroke-width="2" stroke-linecap="round"/>
        <!-- Tóc -->
        <path d="M 30 40 Q 32 24 50 24 Q 68 24 70 40 Q 64 30 50 31 Q 36 30 30 40 Z" fill="${hairColor}" stroke="${strokeColor}" stroke-width="2.5" stroke-linejoin="round"/>
      </g>
    </svg>
  `;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}
