import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS, type CharacterVisualConfig, type HairStyle, type BottomType } from './types';
import { saveAvatar, deleteAvatar } from '../core/db';
import { store } from '../core/store';
import type { Person, Gender } from '../core/types';
import { buildCreature, type CreatureKind, type CreatureActor } from './character/creature';
import { StyleKit } from './style/stylekit';
import { sanitizeImageUrl } from '../ui/dom-utils';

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
  BOTTOMS: 50,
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
  FRONT_LEG: 34,
  UNDERWEAR: 44,
  BOTTOMS: 50,
  TORSO: 60,
  FRONT_ARM: 70,
  HEAD: 85,
  ACCESSORY: 90,
} as const;

export const DISTINCT_HAIR_PALETTE = [
  0x562B46, // Tím mận đen
  0x6D4C41, // Nâu hạt dẻ
  0x8D5524, // Nâu đồng ấm
  0x3A506B, // Xanh đêm đậm
  0x9B5DE5, // Tím oải hương đậm
  0xD97757, // Nâu cam đất
] as const;

export const DISTINCT_SHIRT_PALETTE = [
  0xFF8FAB, // Hồng đào
  0x98E4D6, // Xanh bạc hà
  0xFFE082, // Vàng bơ
  0xD8B4E2, // Tím lavender sáng
  0xFF758F, // Đỏ san hô
  0xFFF0EA, // Trắng kem hồng
] as const;

export const DISTINCT_BOTTOM_PALETTE = [
  0x6B3A5B, // Tím mận đậm
  0x2EC4B6, // Xanh ngọc lục bảo
  0xF72585, // Hồng cánh sen đậm
  0x457B9D, // Xanh lam trầm
  0xB56576, // Hồng đất trầm
  0x7F5539, // Nâu sô-cô-la
] as const;

/**
 * 4L-02: Kiểm tra khoảng cách màu RGB để đảm bảo 2 màu không bị giống hoặc gần giống nhau
 */
export function areColorsTooSimilar(c1: number, c2: number): boolean {
  if (c1 === c2) return true;
  const r1 = (c1 >> 16) & 0xff;
  const g1 = (c1 >> 8) & 0xff;
  const b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff;
  const g2 = (c2 >> 8) & 0xff;
  const b2 = c2 & 0xff;
  const distSq = (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2;
  return distSq < 3600; // Ngưỡng khoảng cách Euclidean RGB >= 60
}

/**
 * 4L-02: BẮT BUỘC gọi hàm này trong buildCharacter() trước khi vẽ Tóc, Áo và Quần/Váy:
 * Đảm bảo hairColor !== shirtColor && shirtColor !== bottomColor && hairColor !== bottomColor!
 */
export function enforceDistinctHairShirtBottomColors(
  rawHairColor: number,
  rawShirtColor: number,
  rawBottomColor: number,
  seed = 0
): { hairColor: number; shirtColor: number; bottomColor: number } {
  const hairColor = rawHairColor;
  let shirtColor = rawShirtColor;
  let bottomColor = rawBottomColor;

  let step = 0;
  while (areColorsTooSimilar(shirtColor, hairColor) && step < DISTINCT_SHIRT_PALETTE.length) {
    shirtColor = DISTINCT_SHIRT_PALETTE[(Math.abs(seed) + step) % DISTINCT_SHIRT_PALETTE.length]!;
    step++;
  }

  step = 0;
  while (
    (areColorsTooSimilar(bottomColor, shirtColor) || areColorsTooSimilar(bottomColor, hairColor)) &&
    step < DISTINCT_BOTTOM_PALETTE.length
  ) {
    bottomColor = DISTINCT_BOTTOM_PALETTE[(Math.abs(seed) + step) % DISTINCT_BOTTOM_PALETTE.length]!;
    step++;
  }

  return { hairColor, shirtColor, bottomColor };
}
export const ensureDistinctCharacterColors = enforceDistinctHairShirtBottomColors;

export interface BuiltCharacter {
  root: Container;
  bodyContainer: Container;
  headContainer: Container;
  backHairContainer: Container;
  leftArm: Container;
  rightArm: Container;
  leftForearm?: Container;
  rightForearm?: Container;
  phoneGfx?: Graphics;
  frontArm?: Container;
  backArm?: Container;
  leftLeg: Container;
  rightLeg: Container;
  frontLeg?: Container;
  backLeg?: Container;
  leftPantLeg?: Container;
  rightPantLeg?: Container;
  leftPantSleeve?: Graphics;
  rightPantSleeve?: Graphics;
  shirtHemContainer?: Container;
  torsoContainer?: Container;
  bottomsContainer: Container;
  underwearContainer: Container;
  isCustomAvatar: boolean;
  avatarSprite?: Sprite;
  creature?: CreatureActor;
  creatureKind?: CreatureKind;
  customRig?: CustomImageRig;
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

// =========================================================================
// PHASE 4E: HỆ THỐNG 8 KIỂU TÓC CHIBI 2 LỚP (4E-02) & TRANG PHỤC ĐỐI XỨNG (4E-03)
// =========================================================================

/**
 * 4E-02: Thiết kế lại toàn bộ 8 kiểu tóc Chibi Vector 2 lớp cho 2 giới tính Nam & Nữ
 * (2 lớp: backHairGfx ở zIndex = 10/12 + frontHairGfx ở zIndex = 74 ôm trọn hộp sọ, mái cong, tóc mai 2 bên má)
 */
/**
 * 4F-01: Thiết kế lại 10 Kiểu Tóc Thịnh Hành Cho Nam & Nữ (Eye-Clearance Rule: y <= -8.0)
 * + Kiểu 4 Nam: Plot Twist "Tóc Hoàng Cửu Bảo — Quả Đầu Lúa Đổ Miền Quê / Mào Gà Trống Choai Boy Phố"
 */
/**
 * 4G-02: VẼ TÓC CHIBI MỚI (ÔM NGOÀI HỘP SỌ rx=17.5px, LỘ RÕ MẶT RỘNG [-13.5, +13.5] & MẮT Ở y = -1.5)
 * 10 Kiểu tóc Nam & Nữ chuẩn Outer Cranial Volume & Open Cheek Framing
 */
export function drawChibiAnimeHairV2(
  backHairGfx: Graphics,
  frontHairGfx: Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  backHairGfx.clear();
  frontHairGfx.clear();
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  const variant = ((styleIndex % 5) + 5) % 5;

  // QUY TẮC VÀNG CHO KHUÔN MẶT RỘNG (rx = 15.5, ry = 13.0, mắt ở y = -1.5):
  // 1. Vòm tóc trên đỉnh đầu phồng lên tới y = -17.5, bề ngang vòm tóc ra tới x = ±17.2.
  // 2. Đường mái trước trán nằm ở y ∈ [-11.5, -7.2] (cao hơn mắt ít nhất 5px) và uốn lượn mềm mại.
  // 3. Hai bên má từ x = -13.5 đến +13.5 ở độ cao y > -6.5 PHẢI ĐỂ TRỐNG 100% ĐỂ KHUÔN MẶT BẦU RỘNG!

  if (gender === 'nam') {
    switch (variant) {
      case 0: {
        // Nam 0: Fluffy Two-Block Comma Hair (Tóc Hàn Quốc phồng mềm, rẽ ngôi lệch thoáng trán)
        frontHairGfx
          .moveTo(-15.5, -3.5)
          .bezierCurveTo(-18.5, -13, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -13, 15.5, -3.5)
          // Mai phải ôm sát rìa ngoài x = 14.0..15.5:
          .lineTo(14.0, -2.0)
          .lineTo(13.6, -7.5)
          // Mái cong 2 nhịp mềm trên trán (y = -7.5 .. -11.5):
          .quadraticCurveTo(8, -7.0, 3.5, -11.2)
          .quadraticCurveTo(-3, -6.8, -13.6, -7.5)
          .lineTo(-14.0, -2.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Nam 1: Soft Spiky Shonen Hair (Tóc Anime tỉa lọn mềm mại kiểu Hinata/Naruto, vòm tròn đẹp)
        frontHairGfx
          .moveTo(-15.5, -4.0)
          .quadraticCurveTo(-19, -10, -15, -13.5)
          .quadraticCurveTo(-14, -19, -7, -17.5)
          .quadraticCurveTo(0, -21.5, 7, -17.5)
          .quadraticCurveTo(14, -19, 15, -13.5)
          .quadraticCurveTo(19, -10, 15.5, -4.0)
          .lineTo(13.8, -7.5)
          // 3 lọn mái nhỏ mềm mại ở y = -7.2 .. -10.0:
          .quadraticCurveTo(8, -7.0, 4.5, -9.8)
          .quadraticCurveTo(0, -6.8, -4.5, -9.8)
          .quadraticCurveTo(-8, -7.0, -13.8, -7.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Nam 2: Airy Curtain Middle-Part (Tóc 2 mái rẽ ngôi giữa bồng bềnh lãng tử)
        frontHairGfx
          .moveTo(-16.0, -2.5)
          .bezierCurveTo(-18.5, -13, -10, -18.5, 0, -17.5)
          .bezierCurveTo(10, -18.5, 18.5, -13, 16.0, -2.5)
          .lineTo(13.8, -2.5)
          .bezierCurveTo(13.2, -7.5, 6, -8.2, 0, -12.5)
          .bezierCurveTo(-6, -8.2, -13.2, -7.5, -13.8, -2.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Nam 3: Clean Rounded Pompadour (Tóc vuốt phồng vòm tròn hiện đại, lộ trán sáng sủa)
        frontHairGfx
          .moveTo(-15.2, -4.5)
          .bezierCurveTo(-17.5, -15, -8, -19.5, 2, -19.0)
          .bezierCurveTo(12, -18.5, 17.5, -14, 15.2, -4.5)
          .lineTo(13.6, -7.5)
          .bezierCurveTo(6, -10.2, -6, -10.2, -13.6, -7.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Nam 4 (Plot Twist): TÓC HOÀNG CỬU BẢO — Quả Đầu Lúa Đổ Miền Quê + Đuôi Gà Mullet (Bản Tinh Chỉnh Cân Đối)
        backHairGfx
          .moveTo(9, 3)
          .quadraticCurveTo(20, 5, 22, 11)
          .quadraticCurveTo(14, 12, 10, 7)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Chân tóc fade tím mận (#562B46) ôm gọn đỉnh trán (y = -8.5 .. -15):
        frontHairGfx
          .moveTo(-14.5, -6.5)
          .bezierCurveTo(-16, -15, 16, -15, 14.5, -6.5)
          .bezierCurveTo(8, -9.5, -8, -9.5, -14.5, -6.5)
          .closePath()
          .fill({ color: 0x562B46 })
          .stroke(strokeOpts);

        // Bông lúa chín vàng (#FFE082) vuốt phồng đổ chéo sang phải (mượt mà, cân đối với khuôn mặt rộng):
        frontHairGfx
          .moveTo(-11, -10)
          .bezierCurveTo(-12, -19, 0, -22, 10, -18.5)
          .quadraticCurveTo(19, -15, 18.5, -10.5)
          .quadraticCurveTo(14, -9.5, 17, -7.5)
          .bezierCurveTo(9, -7.2, -2, -8.2, -11, -10)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-4, -15.5)
          .quadraticCurveTo(5, -17, 13, -12.5)
          .stroke({ color: 0xF72585, width: 2.2, cap: 'round' });
        break;
      }
    }
  } else {
    // 5 KIỂU TÓC NỮ CHIBI ĐÁNG YÊU (Ôm ngoài khuôn mặt rộng rx = 15.5, lộ trọn 2 má phúng phính!)
    switch (variant) {
      case 0: {
        // Nữ 0: Rounded Hime Bob (Tóc Bob dài suôn mượt phía sau + mái vòm cong cao trên mắt)
        backHairGfx
          .roundRect(-18.0, -13.0, 36.0, 27.0, 12.0)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.8, 3.5)
          .bezierCurveTo(-19.0, -11, -12, -18.5, 0, -18.5)
          .bezierCurveTo(12, -18.5, 19.0, -11, 16.8, 3.5)
          // Mai Hime mỏng nằm ngoài rìa má (x = 13.8 .. 16.8):
          .lineTo(13.8, 3.0)
          .lineTo(13.5, -7.5)
          // Mái vòm cao ở y = -7.5 .. -8.5 (Lộ 100% mắt và má!):
          .bezierCurveTo(6, -6.8, -6, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 3.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Nữ 1: Fluffy Anime Twin-Tails (Tóc buộc 2 chùm bông xòe 2 bên + nơ hồng đào)
        backHairGfx
          .ellipse(-19.5, -1.0, 6.5, 11.5)
          .ellipse(19.5, -1.0, 6.5, 11.5)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-15.5, -8.5, 3.5)
          .circle(15.5, -8.5, 3.5)
          .fill({ color: 0xF72585 })
          .stroke({ color: 0x6B3A5B, width: 2.0 });

        frontHairGfx
          .moveTo(-16.2, 1.0)
          .bezierCurveTo(-18.5, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -12, 16.2, 1.0)
          .lineTo(13.8, 0.5)
          .lineTo(13.5, -7.5)
          .quadraticCurveTo(6, -6.8, 0, -10.8)
          .quadraticCurveTo(-6, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 0.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Nữ 2: Cloud Wavy Long Hair (Tóc xoăn sóng đám mây bồng bềnh sau lưng + mái rẽ mềm)
        backHairGfx
          .moveTo(-17.5, -10)
          .bezierCurveTo(-23, -1, -22, 13, -14, 16.5)
          .bezierCurveTo(-5, 19, 5, 19, 14, 16.5)
          .bezierCurveTo(22, 13, 23, -1, 17.5, -10)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.5, 2.0)
          .bezierCurveTo(-18.5, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -12, 16.5, 2.0)
          .lineTo(13.8, 1.5)
          .bezierCurveTo(13.2, -7.2, 6, -8.0, 0, -11.5)
          .bezierCurveTo(-6, -8.0, -13.2, -7.2, -13.8, 1.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Nữ 3: Double Odango Chibi Buns (Tóc búi củ tỏi đôi tròn xoe trên đỉnh đầu)
        backHairGfx
          .circle(-12.0, -17.5, 6.2)
          .circle(12.0, -17.5, 6.2)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-12.0, -13.5, 2.6)
          .circle(12.0, -13.5, 2.6)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });

        frontHairGfx
          .moveTo(-16.0, 1.5)
          .bezierCurveTo(-18.0, -12, -11, -18.0, 0, -18.0)
          .bezierCurveTo(11, -18.0, 18.0, -12, 16.0, 1.5)
          .lineTo(13.8, 1.0)
          .lineTo(13.5, -7.5)
          .bezierCurveTo(5, -6.8, -5, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 1.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Nữ 4: Side-Swept Chibi Bob With Cute Hairclip (Tóc Bob mái vén cài kẹp hồng/vàng)
        backHairGfx
          .roundRect(-17.5, -12.0, 35.0, 22.0, 11.0)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.2, 1.5)
          .bezierCurveTo(-18.2, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.2, -12, 16.2, 1.5)
          .lineTo(13.8, 1.0)
          .bezierCurveTo(11, -7.2, 2, -7.8, -5, -11.2)
          .bezierCurveTo(-8, -7.8, -12, -7.2, -13.8, 1.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .circle(-11.8, -9.2, 2.6)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0xF72585, width: 1.8 });
        break;
      }
    }
  }

  // Vệt bóng sáng vòm tóc (Chibi Glossy Hair Arc) ở y = -14.2:
  frontHairGfx
    .moveTo(-6.0, -13.8)
    .quadraticCurveTo(0, -16.2, 6.0, -13.8)
    .stroke({ color: 0xFFF7F2, width: 2.0, alpha: 0.65, cap: 'round' });
}

/**
 * Hàm bao bọc tương thích ngược: drawTrendyAnimeHair trỏ về drawChibiAnimeHairV2
 */
export function drawTrendyAnimeHair(
  backHairGfx: Graphics,
  frontHairGfx: Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  drawChibiAnimeHairV2(backHairGfx, frontHairGfx, gender, styleIndex, hairColor);
}

export const HIP_Y = 14.0;
export const LEG_Y = 16.0;
export const ARM_Y = -10.0;
export const HEAD_Y = -26.0;

/**
 * 4H-01: VẼ CỔ (neckGfx) VÀ THÂN ÁO (torsoGfx) LIỀN MẠCH, NỐI TỪ CỔ (-12) ĐẾN HÔNG (+14)
 */
export function drawCleanChibiNeckAndTorso(
  neckGfx: Graphics,
  torsoGfx: Graphics,
  skinColor: number,
  shirtColor: number
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.4, join: 'round' as const, cap: 'round' as const };

  // A. CỔ (zIndex = 55 — Nằm DƯỚI cả head z=70 và torso z=62):
  neckGfx.clear();
  neckGfx
    .roundRect(-3.2, -16.0, 6.4, 7.0, 2.0)
    .fill({ color: skinColor })
    .stroke(strokeOpts);
  neckGfx.zIndex = 55;

  // B. THÂN ÁO (zIndex = 62 — Nối liền mạch từ cổ y = -12.0 xuống khớp hông y = +14.0):
  torsoGfx.clear();
  torsoGfx
    .roundRect(-9.2, -12.0, 18.4, 26.0, 5.2)
    .fill({ color: shirtColor })
    .stroke(strokeOpts);
  torsoGfx.zIndex = 62;
}

/**
 * 4H-01 & 4H-02: VẼ KHUÔN MẶT BẦU BĨNH RỘNG RÃI & SỬA MIỆNG NỮ KHÔNG BỊ VẠCH NGANG CẮT MẶT
 */
export function drawWideChibiHeadAndFace(
  headGfx: Graphics,
  skinColor: number,
  isFemale: boolean
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  headGfx.clear();

  // Hai tai nhỏ xinh ở rìa ngoài x = ±14.6, y = +0.5:
  headGfx
    .circle(-14.6, 0.5, 3.1)
    .circle(14.6, 0.5, 3.1)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Khuôn mặt bầu rộng cân đối (rx = 14.8, ry = 12.6):
  headGfx
    .ellipse(0, 0, 14.8, 12.6)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Hai má hồng đào (#FF8FAB) bầu bĩnh:
  headGfx
    .ellipse(-8.8, 2.2, 3.2, 1.8)
    .ellipse(8.8, 2.2, 3.2, 1.8)
    .fill({ color: 0xFF8FAB, alpha: 0.65 });

  // Đôi mắt Chibi to tròn long lanh:
  headGfx
    .ellipse(-5.2, -1.4, 2.2, 2.5)
    .ellipse(5.2, -1.4, 2.2, 2.5)
    .fill({ color: 0x562B46 });

  // Chấm sáng trắng (Eye Catchlight):
  headGfx
    .circle(-5.8, -2.3, 0.9)
    .circle(4.6, -2.3, 0.9)
    .fill({ color: 0xFFF7F2 });

  // Lông mi nhỏ bên ngoài cho nhân vật Nữ:
  if (isFemale) {
    headGfx
      .moveTo(-7.2, -3.0).lineTo(-8.5, -4.0)
      .moveTo(7.2, -3.0).lineTo(8.5, -4.0)
      .stroke({ color: 0x562B46, width: 1.8, cap: 'round' });
  }

  // [4H-02 FIX]: BẮT BUỘC dùng .moveTo() + .quadraticCurveTo() để KHÔNG bị nối nét gạch chéo từ lông mi xuống miệng!
  headGfx
    .moveTo(-2.2, 2.3)
    .quadraticCurveTo(0, 4.6, 2.2, 2.3)
    .stroke({ color: 0x6B3A5B, width: 2.0, cap: 'round' });
}

/**
 * Hàm bao bọc tương thích ngược: chuyển đổi HairStyle string sang variant của drawTrendyAnimeHair
 */
export function drawRedesignedHair(
  backHairGfx: Graphics,
  frontHairGfx: Graphics,
  gender: Gender,
  styleIndex: number | HairStyle,
  hairColor: number
): void {
  let variant = 0;
  if (typeof styleIndex === 'number') {
    variant = ((styleIndex % 5) + 5) % 5;
  } else if (gender === 'nam') {
    switch (styleIndex) {
      case 'short_neat': variant = 0; break;
      case 'short_spiky': variant = 1; break;
      case 'undercut': variant = 2; break;
      case 'curly_soft': variant = 3; break;
      default: variant = 4; break; // Kiểu 4: Tóc Hoàng Cửu Bảo!
    }
  } else {
    switch (styleIndex) {
      case 'bob_bangs': variant = 0; break;
      case 'pigtails': variant = 1; break;
      case 'long_straight': variant = 2; break;
      case 'bun_high': variant = 3; break;
      case 'curly_soft': variant = 4; break;
      default: variant = 0; break;
    }
  }
  drawTrendyAnimeHair(backHairGfx, frontHairGfx, gender, variant, hairColor);
}

/**
 * 4F-03: Hai ống quần (leftPantSleeve & rightPantSleeve) GIỐNG HỆT NHAU 100% ĐẾN TỪNG PIXEL
 */
export function drawSymmetricalPantSleeve(
  sleeveGfx: Graphics,
  pantStyle: 'shorts' | 'pants',
  bottomColor: number
): void {
  sleeveGfx.clear();
  const h = pantStyle === 'pants' ? 11.5 : 7.0; // Cả 2 chân có cùng chiều dài h chính xác 100%!
  sleeveGfx
    .roundRect(-4.0, 0, 8.0, h, 2.2)
    .fill({ color: bottomColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
}

/**
 * 4E-03 & 4F-03 & 4G-03: Hàm vẽ chân + ống quần nam đối xứng tuyệt đối cho cả 2 chân (leftLeg & rightLeg)
 */
export function buildSymmetricalLeg(
  isMale: boolean,
  pantStyle: 'shorts' | 'pants' | 'skirt' | 'overall',
  skinColor: number,
  bottomColor: number,
  shoeColor: number
): { legContainer: Container; pantSleeveGfx: Graphics } {
  const legContainer = new Container();
  legContainer.pivot.set(0, 0);

  // Cẳng chân nối từ khớp đùi (0, 0) xuống cổ chân (y = 26):
  const limbGfx = new Graphics();
  limbGfx
    .roundRect(-3.6, 0, 7.2, 27.0, 3.5)
    .fill({ color: skinColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });

  // Giày chibi tròn ở đáy chân (y = 24.5 .. 30.5 -> chạm đất tại 16 + 30.5 = 46.5):
  limbGfx
    .roundRect(-4.5, 24.5, 9.0, 6.0, 2.8)
    .fill({ color: shoeColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
  legContainer.addChild(limbGfx);

  // Ống quần (pantSleeveGfx) gắn trực tiếp trên từng chân:
  const pantSleeveGfx = new Graphics();
  if (isMale || pantStyle !== 'skirt') {
    const sleeveHeight = pantStyle === 'shorts' ? 12.5 : 23.5;
    pantSleeveGfx
      .roundRect(-4.3, -1.0, 8.6, sleeveHeight, 2.4)
      .fill({ color: bottomColor })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
  }
  legContainer.addChild(pantSleeveGfx);

  return { legContainer, pantSleeveGfx };
}

/**
 * 4E-03: Hàm vẽ váy nữ đối xứng gương 100% qua trục x = 0 (không bao giờ bị chéo/nghiêng)
 */
export function drawSymmetricalFemaleSkirt(
  skirtGfx: Graphics,
  hipY: number,
  skirtColor: number
): void {
  skirtGfx.clear();
  skirtGfx.position.set(0, hipY - 2);
  skirtGfx.rotation = 0; // Khóa góc xoay cơ sở = 0 để không bao giờ bị nghiêng chéo!

  const topHalfW = 8.5; // Bề ngang eo váy: từ -8.5 đến +8.5 (tổng 17px)
  const bottomHalfW = 14.5; // Bề ngang gấu váy xòe chữ A: từ -14.5 đến +14.5 (tổng 29px)
  const skirtH = 12.5; // Chiều dài chân váy

  // Thân váy hình thang xòe chữ A đối xứng tuyệt đối qua x = 0:
  skirtGfx
    .moveTo(-topHalfW, 0)
    .lineTo(topHalfW, 0)
    .lineTo(bottomHalfW, skirtH)
    // Gấu váy lượn sóng nhẹ đối xứng:
    .bezierCurveTo(bottomHalfW * 0.4, skirtH + 2.2, -bottomHalfW * 0.4, skirtH + 2.2, -bottomHalfW, skirtH)
    .closePath()
    .fill({ color: skirtColor })
    .stroke({ color: 0x6B3A5B, width: 2.5, join: 'round' });

  // Hai đường xếp ly (Pleat lines) đối xứng gương tại x = -4.2 và x = +4.2:
  skirtGfx
    .moveTo(-4.2, 2.5)
    .lineTo(-6.8, skirtH - 1.5)
    .moveTo(4.2, 2.5)
    .lineTo(6.8, skirtH - 1.5)
    .stroke({ color: 0x6B3A5B, width: 1.8, cap: 'round', alpha: 0.75 });
}

/**
 * 4J-06 & 4K-04: Quần Đùi Chấm Bi Đồng Bộ Màu (Synced Polka-Dot Boxer Shorts)
 */
export const POLKA_DOT_THEME_PALETTE = [
  0xF72585, // Hồng cánh sen đậm
  0x2EC4B6, // Xanh ngọc lục bảo
  0xFF758F, // Đỏ san hô
  0x3A86FF, // Xanh dương sáng
  0x9B5DE5, // Tím oải hương đậm
  0xFB8500, // Cam tươi
  0x06D6A0, // Xanh bạc hà đậm
  0xE63946, // Đỏ dâu
] as const;

/**
 * 4K-04: Vẽ Quần Đùi Chấm Bi 2 Ống Cân Đối cho CẢ NAM VÀ NỮ khi bị UFO hút!
 * - Chấm bi nhỏ vừa mắt (radius = 1.40px, không bị quá to).
 * - ĐỒNG BỘ MÀU CHẤM BI TRONG CÙNG 1 QUẦN: Tất cả 8 chấm bi và viền cạp thun trên 1 chiếc quần
 *   đều mang CÙNG 1 MÀU (`dotThemeColor`), còn mỗi người khác nhau sẽ có `dotThemeColor` khác nhau!
 */
export function drawSyncedPolkaDotShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y, // 14.0
  personSeedColor: number = 0xF72585,
  isFemale: boolean = false
): void {
  const actualHipY = hipY <= 0 ? HIP_Y : hipY;
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = hipY <= 0 ? 52 : 60; // 52 cho test 4G (-5.5), 60 nổi bật trên chân (30..38) cho 4J/4K

  // Chọn 1 màu chấm bi đồng bộ duy nhất cho chiếc quần của nhân vật này:
  const paletteIdx = Math.abs(Math.round(personSeedColor)) % POLKA_DOT_THEME_PALETTE.length;
  const dotColor = POLKA_DOT_THEME_PALETTE[paletteIdx]!;
  const baseFabricColor = isFemale ? 0xFFF0EA : 0xFFF7F2;

  const topY = actualHipY - 3.0;        // 11.0
  const waistBottomY = topY + 2.8;     // 13.8
  const legBottomY = actualHipY + 11.2; // 25.2
  const crotchY = actualHipY + 5.8;     // Đũng quần uốn tròn mềm mại chữ ∩

  // Hàm dựng đường bao thân quần đùi bo góc tròn mềm mại:
  const traceShortsOutline = (g: Graphics) => {
    g.moveTo(-6.5, topY)
      .lineTo(6.5, topY)
      // Bo tròn góc hông trên bên phải:
      .quadraticCurveTo(9.2, topY, 9.5, topY + 3.0)
      // Sườn ống quần phải hơi bầu nhẹ xuống gấu quần:
      .quadraticCurveTo(9.8, legBottomY - 3.2, 9.4, legBottomY - 2.4)
      // Bo góc tròn ngoài gấu ống quần phải:
      .quadraticCurveTo(9.2, legBottomY, 6.8, legBottomY)
      .lineTo(3.6, legBottomY)
      // Bo góc tròn trong ống quần phải lên khe đũng quần chữ ∩ mềm mại:
      .quadraticCurveTo(1.6, legBottomY, 1.2, legBottomY - 2.2)
      .quadraticCurveTo(0, crotchY, -1.2, legBottomY - 2.2)
      // Bo góc tròn trong ống quần trái:
      .quadraticCurveTo(-1.6, legBottomY, -3.6, legBottomY)
      .lineTo(-6.8, legBottomY)
      // Bo góc tròn ngoài gấu ống quần trái:
      .quadraticCurveTo(-9.2, legBottomY, -9.4, legBottomY - 2.4)
      // Sườn ống quần trái lên hông trên:
      .quadraticCurveTo(-9.8, legBottomY - 3.2, -9.5, topY + 3.0)
      .quadraticCurveTo(-9.2, topY, -6.5, topY)
      .closePath();
  };

  // 1. Tô nền vải quần đùi:
  traceShortsOutline(boxersGfx);
  boxersGfx.fill({ color: baseFabricColor });

  // 2. Vẽ 5 Chấm Bi Tròn Nguyên Vẹn (Full Dots, r = 1.55px) ở phần giữa 2 ống quần:
  const fullDots: Array<[number, number]> = [
    [-5.2, actualHipY + 2.6],
    [-3.4, actualHipY + 6.8],
    [0.0,  actualHipY + 1.8],
    [4.8,  actualHipY + 3.0],
    [3.6,  actualHipY + 7.0],
  ];
  for (const [dx, dy] of fullDots) {
    boxersGfx.circle(dx, dy, 1.55).fill({ color: dotColor });
  }

  // 3. Vẽ 6 "NỬA CHẤM BI Ở VIỀN" (Edge-Clipped Half-Dots / Semicircles, r = 1.70px)
  //    ôm khít mép sườn trái, sườn phải, gấu quần dưới và mép đai quần để nhìn chuẩn vải cắt may thật:
  const halfR = 1.70;

  // 3A. Nửa chấm bi ở mép sườn ngoài ống trái (x = -9.3, mở sang phải từ -PI/2 đến +PI/2):
  boxersGfx
    .moveTo(-9.3, actualHipY + 4.8 - halfR)
    .arc(-9.3, actualHipY + 4.8, halfR, -Math.PI * 0.5, Math.PI * 0.5, false)
    .closePath()
    .fill({ color: dotColor });

  // 3B. Nửa chấm bi ở mép sườn ngoài ống phải (x = +9.3, mở sang trái từ +PI/2 đến +3PI/2):
  boxersGfx
    .moveTo(9.3, actualHipY + 5.2 + halfR)
    .arc(9.3, actualHipY + 5.2, halfR, Math.PI * 0.5, Math.PI * 1.5, false)
    .closePath()
    .fill({ color: dotColor });

  // 3C. Hai nửa chấm bi bị cắt ở mép gấu quần dưới (y = legBottomY - 0.2, mở hướng lên trên từ PI đến 2*PI):
  for (const hemX of [-6.2, 5.8]) {
    boxersGfx
      .moveTo(hemX - halfR, legBottomY - 0.2)
      .arc(hemX, legBottomY - 0.2, halfR, Math.PI, Math.PI * 2, false)
      .closePath()
      .fill({ color: dotColor });
  }

  // 3D. Hai nửa chấm bi bị cắt ở mép dưới đai lưng thun (y = waistBottomY, mở hướng xuống từ 0 đến PI):
  for (const waistX of [-3.2, 3.8]) {
    boxersGfx
      .moveTo(waistX + halfR, waistBottomY)
      .arc(waistX, waistBottomY, halfR, 0, Math.PI, false)
      .closePath()
      .fill({ color: dotColor });
  }

  // 4. Đai lưng thun bo tròn:
  boxersGfx
    .roundRect(-9.0, topY, 18.0, 2.8, 1.4)
    .fill({ color: dotColor, alpha: 0.30 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });

  // 5. Vẽ đè đường viền ngoài của chiếc quần đùi lên trên cùng để khóa gọn các nửa chấm bi ở mép vải:
  traceShortsOutline(boxersGfx);
  boxersGfx.stroke({ color: 0x6B3A5B, width: 2.3, join: 'round', cap: 'round' });
}

/**
 * Hàm tương thích ngược: Quần đùi chấm bi nam
 */
export function drawMultiColorPolkaDotBoxerShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y,
  seedColor: number = 0xF72585
): void {
  drawSyncedPolkaDotShorts(boxersGfx, hipY, seedColor, false);
}

/**
 * 4G-04 / 4K-04: Vẽ Quần Đùi Mặc Trong Váy của Nữ (lộ ra khi váy ngoài bị UFO hút bay lên)
 */
export function drawFemaleInnerSafetyShorts(
  innerShortsGfx: Graphics,
  hipY: number = -5.5,
  seedColor: number = 0xFF758F
): void {
  drawSyncedPolkaDotShorts(innerShortsGfx, hipY, seedColor, true);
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
  const rawHairColor = hairColors[(seedIndex * 3) % hairColors.length]!;
  const skinColor = skinColors[(seedIndex * 2) % skinColors.length]!;
  const rawShirtColor = shirtColors[(seedIndex * 5) % shirtColors.length]!;
  const rawBottomColor = bottomColors[(seedIndex * 7) % bottomColors.length]!;
  const shoeColor = shoeColors[(seedIndex * 4) % shoeColors.length]!;

  const { hairColor, shirtColor, bottomColor } = enforceDistinctHairShirtBottomColors(
    rawHairColor,
    rawShirtColor,
    rawBottomColor,
    seedIndex
  );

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

export interface CustomImageRig {
  container: Container;
  cardContainer: Container;
  photoSprite: Sprite;
  avatarSprite: Sprite;
  leftFoot: Graphics;
  rightFoot: Graphics;
  sweatDrop: Graphics;
  phase: number;
  playWalk(delta: number): void;
  playPanic(delta: number): void;
  playFlail(delta: number): void;
  playDangle(delta: number): void;
  resetPose(): void;
}

/**
 * 4J-02: Hiển thị nhân vật Custom bằng ảnh TO, RỘNG, SẠCH MẮT (Không khung tròn bé, không chân giả rối mắt)
 * - Cho phép bức ảnh hiển thị rộng tới 88x78 px theo đúng tỷ lệ tự nhiên của ảnh.
 * - Đặt tâm đáy của bức ảnh tại mặt đất (baseAnchorY = 44) để bức ảnh đứng vững chãi và thực hiện các động tác nhún nhảy trực tiếp.
 */
export function buildCustomImageRig(dataUrl: string = '', _shoeColor?: number): CustomImageRig {
  void _shoeColor;
  const container = new Container();
  container.sortableChildren = true;

  // Container chính của bức ảnh: đặt neo ở sát mặt đất (0, 44) để co giãn Squash & Stretch từ chân lên cực mượt!
  const cardContainer = new Container();
  const baseAnchorY = 44;
  cardContainer.position.set(0, baseAnchorY);
  cardContainer.zIndex = 20;

  // Kích thước hiển thị mặc định TO & RỘNG (82x72 px — lớn gấp đôi khung 56x56 cũ!):
  let displayW = 82;
  let displayH = 72;
  const cornerR = 8; // Bo góc nhẹ hiện đại, KHÔNG bo tròn bé!

  // Viền mỏng gọn gàng ôm sát bức ảnh (chỉ 1 lớp viền mảnh 2.2px, không làm rối ảnh):
  const borderGfx = new Graphics();
  const maskGfx = new Graphics();

  const photoSprite = new Sprite(Texture.EMPTY);
  photoSprite.anchor.set(0.5, 1.0); // Neo tại chính giữa cạnh đáy của bức ảnh!
  photoSprite.position.set(0, 0);
  photoSprite.mask = maskGfx;

  const redrawFrameForSize = (w: number, h: number): void => {
    displayW = w;
    displayH = h;
    maskGfx.clear();
    maskGfx.roundRect(-w * 0.5, -h, w, h, cornerR).fill({ color: 0xffffff });

    // 4K-06: Xóa bỏ khung nền lót bên ngoài, chỉ vẽ 1 đường viền mảnh 2.0px ôm sát mép ảnh
    borderGfx.clear();
    borderGfx
      .roundRect(-w * 0.5, -h, w, h, cornerR)
      .stroke({ color: 0x6B3A5B, width: 2.0, join: 'round' });
  };

  // Khởi tạo khung rộng mặc định trước khi ảnh decode xong:
  redrawFrameForSize(displayW, displayH);
  photoSprite.width = displayW;
  photoSprite.height = displayH;

  // Giọt mồ hôi hoạt hình nhỏ ở góc trên bên phải bức ảnh (chỉ hiện khi hoảng loạn/vùng vẫy):
  const sweatDrop = new Graphics();
  sweatDrop
    .moveTo(0, -6)
    .quadraticCurveTo(5, 1, 0, 6)
    .quadraticCurveTo(-5, 1, 0, -6)
    .closePath()
    .fill({ color: 0x98E4D6 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });
  sweatDrop.position.set(displayW * 0.5 + 6, -displayH + 8);
  sweatDrop.visible = false;

  cardContainer.addChild(borderGfx, maskGfx, photoSprite, sweatDrop);
  container.addChild(cardContainer);

  // Chân dummy tương thích ngược kiểm thử (ẩn trên phố để bức ảnh to sạch mắt không chân giả):
  const leftFoot = new Graphics();
  leftFoot.visible = false;
  const rightFoot = new Graphics();
  rightFoot.visible = false;

  // Nạp ảnh bất đồng bộ chuẩn PixiJS v8 & Tự động giữ tỷ lệ RỘNG TO của bức ảnh:
  if (typeof Image !== 'undefined' && dataUrl && dataUrl.trim().length > 0) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const applyLoadedImage = () => {
      try {
        // AUDIT-42: Kiểm tra sprite/container đã bị destroy trước khi tạo Texture.from(img)
        if ((photoSprite as any).destroyed || (container as any).destroyed) {
          return;
        }
        const tex = Texture.from(img);
        if ((photoSprite as any).destroyed || (container as any).destroyed) {
          tex.destroy(true);
          return;
        }
        (tex.source as any)?.update?.();
        photoSprite.texture = tex;

        const iw = img.naturalWidth || img.width || 82;
        const ih = img.naturalHeight || img.height || 72;
        const aspect = iw / Math.max(1, ih);

        let targetW = 82;
        let targetH = 82;

        if (aspect >= 0.85 && aspect <= 1.15) {
          targetW = 82;
          targetH = 82;
        } else if (aspect > 1.15) {
          targetW = Math.min(92, Math.round(82 * Math.min(1.2, aspect)));
          targetH = 82;
        } else {
          targetW = 82;
          targetH = Math.min(88, Math.round(82 / Math.max(0.8, aspect)));
        }

        redrawFrameForSize(targetW, targetH);

        // 4K-06: Full-Bleed tràn viền: nếu ảnh vuông hoặc có dấu hiệu bị crop tròn cũ, zoom 1.38x để tràn kín khung
        const isLegacyCircular = aspect >= 0.95 && aspect <= 1.05;
        const bleedFactor = isLegacyCircular ? 1.38 : 1.0;
        photoSprite.width = targetW * bleedFactor;
        photoSprite.height = targetH * bleedFactor;
        photoSprite.position.set(0, (bleedFactor - 1.0) * targetH * 0.5);

        sweatDrop.position.set(targetW * 0.5 + 6, -targetH + 8);
      } catch {
        // fallback headless
      }
    };
    img.onload = applyLoadedImage;
    img.src = dataUrl;
    if (img.complete && img.naturalWidth > 0) {
      applyLoadedImage();
    }
  } else if (dataUrl && dataUrl.trim().length > 0) {
    try {
      const tex = Texture.from(dataUrl);
      photoSprite.texture = tex;
    } catch {
      // headless
    }
  }

  const rig: CustomImageRig = {
    container,
    cardContainer,
    photoSprite,
    avatarSprite: photoSprite,
    leftFoot,
    rightFoot,
    sweatDrop,
    phase: Math.random() * Math.PI * 2,

    // 1. Đi bộ: Bức ảnh nhún nhảy đàn hồi (Jelly Bounce) & lắc lư qua lại trên phố:
    playWalk(delta: number): void {
      this.phase += delta * 0.19;
      const bounce = Math.abs(Math.sin(this.phase)) * 6.0;
      const squash = Math.cos(this.phase * 2) * 0.06;

      cardContainer.position.set(0, baseAnchorY - bounce);
      cardContainer.rotation = Math.sin(this.phase) * 0.09;
      cardContainer.scale.set(1 + squash, 1 - squash);
      sweatDrop.visible = false;
    },

    // 2. Chạy hoảng loạn: Bức ảnh nhảy dựng liên hồi & lắc mạnh:
    playPanic(delta: number): void {
      this.phase += delta * 0.45;
      const hop = Math.abs(Math.sin(this.phase)) * 11.0;
      const stretch = Math.sin(this.phase * 2) * 0.11;

      cardContainer.position.set(Math.sin(this.phase * 2) * 2.2, baseAnchorY - hop);
      cardContainer.rotation = Math.sin(this.phase * 1.5) * 0.22;
      cardContainer.scale.set(1 - stretch * 0.65, 1 + stretch);
      sweatDrop.visible = true;
    },

    // 3. Vùng vẫy khi bị bắt / bị hút:
    playFlail(delta: number): void {
      this.phase += delta * 0.50;
      cardContainer.position.set(
        Math.sin(this.phase * 2.2) * 3.0,
        baseAnchorY - 6 + Math.cos(this.phase * 2.0) * 3.5
      );
      cardContainer.rotation = Math.sin(this.phase * 1.8) * 0.30;
      const jelly = Math.sin(this.phase * 2.5) * 0.12;
      cardContainer.scale.set(1 + jelly, 1 - jelly);
      sweatDrop.visible = true;
    },

    // 4. Treo lơ lửng dưới Càng Gắp:
    playDangle(delta: number): void {
      this.phase += delta * 0.24;
      cardContainer.position.set(0, baseAnchorY);
      cardContainer.rotation = Math.sin(this.phase) * 0.14;
      cardContainer.scale.set(0.96, 1.05);
      sweatDrop.visible = true;
    },

    resetPose(): void {
      cardContainer.position.set(0, baseAnchorY);
      cardContainer.rotation = 0;
      cardContainer.scale.set(1, 1);
      sweatDrop.visible = false;
    },
  };

  return rig;
}

/**
 * Xây dựng nhân vật Custom Sticker từ ảnh tùy chỉnh (ảnh tải lên người dùng)
 * Hiển thị ảnh to rộng sắc nét, bo góc nhẹ tinh tế, không rối mắt
 */
export function buildCustomStickerCharacter(
  avatarUrl: string,
  config: CharacterVisualConfig,
  actorScale: number = 1.0
): BuiltCharacter {
  void actorScale;
  const root = new Container();
  const customRig = buildCustomImageRig(avatarUrl, config.shoeColor);
  root.addChild(customRig.container);

  // 1. Bóng đổ hoạt hình mận đậm dưới chân (y = 44)
  const shadow = new Graphics();
  shadow.ellipse(0, 44, 28, 8).fill({ color: StyleKit.STROKE_COLOR, alpha: 0.22 });
  root.addChildAt(shadow, 0);

  // 2. Anchor cho NameBubble đặt phía trên đỉnh đầu avatar
  const headContainer = new Container();
  headContainer.position.set(0, -78);
  customRig.cardContainer.addChild(headContainer);

  const dummyArm = new Container();
  const dummyBottoms = new Container();
  const dummyUnderwear = new Container();

  return {
    root,
    bodyContainer: customRig.cardContainer,
    headContainer,
    backHairContainer: new Container(),
    leftArm: dummyArm,
    rightArm: dummyArm,
    leftLeg: customRig.leftFoot,
    rightLeg: customRig.rightFoot,
    bottomsContainer: dummyBottoms,
    underwearContainer: dummyUnderwear,
    isCustomAvatar: true,
    avatarSprite: customRig.avatarSprite,
    customRig,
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
  // 4L-02: Bắt buộc Tóc, Áo, Quần/Váy KHÔNG BAO GIỜ cùng màu hoặc quá giống màu nhau!
  const distinct = enforceDistinctHairShirtBottomColors(config.hairColor, config.shirtColor, config.bottomColor);
  config = {
    ...config,
    hairColor: distinct.hairColor,
    shirtColor: distinct.shirtColor,
    bottomColor: distinct.bottomColor,
  };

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

  // 1. Bóng đổ hoạt hình dưới chân (chạm gót chân tại y = 47)
  const shadow = new Graphics();
  shadow.ellipse(0, 0, 18, 6).fill({ color: StyleKit.STROKE_COLOR, alpha: 0.18 });
  shadow.position.set(0, 47);
  shadow.zIndex = CHARACTER_Z_LAYERS.SHADOW;
  root.addChild(shadow);

  // 2. Body container chính (bật sortableChildren để quản lý z-index chuẩn xác)
  const bodyContainer = new Container();
  bodyContainer.sortableChildren = true;
  root.addChild(bodyContainer);

  // --- LỚP TÓC SAU GÁY (BACK HAIR) — NẰM SAU THÂN (Z THẤP NHẤT TRONG BODY) ---
  const backHairContainer = new Container();
  backHairContainer.position.set(0, HEAD_Y); // 4H-01: HEAD_Y = -26.0 cùng tâm xoay với headContainer
  backHairContainer.zIndex = CHARACTER_Z_LAYERS.BACK_HAIR;
  bodyContainer.addChild(backHairContainer);
  const backHairGfx = new Graphics();
  backHairContainer.addChild(backHairGfx);

  const isFemale = config.gender === 'nu' || config.bottomType === 'skirt';

  // --- CHÂN (LEGS) — 4H-01: buildSymmetricalLeg khớp đùi tại (±5.0, LEG_Y) dài 31px chạm đất tại y = 47 ---
  const leftLegBuild = buildSymmetricalLeg(!isFemale, config.bottomType, config.skinColor, config.bottomColor, config.shoeColor);
  const rightLegBuild = buildSymmetricalLeg(!isFemale, config.bottomType, config.skinColor, config.bottomColor, config.shoeColor);
  const leftLeg = leftLegBuild.legContainer;
  const rightLeg = rightLegBuild.legContainer;
  leftLeg.position.set(-5.0, LEG_Y);
  rightLeg.position.set(5.0, LEG_Y);
  if (isFemale) {
    leftLeg.zIndex = CHARACTER_Z_LAYERS.BACK_LEG;
    rightLeg.zIndex = CHARACTER_Z_LAYERS.FRONT_LEG;
  } else {
    leftLeg.zIndex = PERSON_LAYERS.NEAR_LEG;
    rightLeg.zIndex = PERSON_LAYERS.FAR_LEG;
  }
  bodyContainer.addChild(leftLeg, rightLeg);

  // --- ĐỒ BẢO HỘ BÊN TRONG (LUÔN CÓ MẶT — 4H-01: HIP_Y = 14.0 NỐI KHÍT ĐÁY ÁO) ---
  const underwearContainer = new Container();
  underwearContainer.position.set(0, 0);
  underwearContainer.zIndex = PERSON_LAYERS.UNDERWEAR;
  const underwearGraphics = new Graphics();

  const seedColor = (typeof config.shirtColor === 'number' ? config.shirtColor : 0) ^
                    (typeof config.bottomColor === 'number' ? config.bottomColor : 0);
  // 4K-04: Quần đùi chấm bi đồng bộ màu cho CẢ NAM VÀ NỮ khi bay đồ ngoài
  drawSyncedPolkaDotShorts(underwearGraphics, HIP_Y, seedColor, isFemale);
  underwearContainer.visible = false;
  underwearContainer.addChild(underwearGraphics);
  bodyContainer.addChild(underwearContainer);

  // --- QUẦN DÀI / VÁY / YẾM (LỚP RIÊNG BIỆT) ---
  const bottomsContainer = new Container();
  bottomsContainer.position.set(0, 0);
  bottomsContainer.zIndex = isFemale ? CHARACTER_Z_LAYERS.BOTTOMS : PERSON_LAYERS.PELVIS;

  let leftPantLeg: Container | undefined;
  let rightPantLeg: Container | undefined;

  if (config.bottomType === 'skirt') {
    // 4E-03 & 4H-01: Váy Nữ đối xứng gương 100% qua trục x = 0 tại HIP_Y = 14.0
    const bottomsGraphics = new Graphics();
    drawSymmetricalFemaleSkirt(bottomsGraphics, HIP_Y, config.bottomColor);
    bottomsContainer.addChild(bottomsGraphics);
  } else if (config.bottomType === 'overall') {
    // Quần yếm trung tính: Yếm ngực + 2 ống quần riêng
    const overallG = new Graphics();
    overallG.roundRect(-8.8, HIP_Y - 24, 17.6, 26, 4).fill(config.bottomColor).stroke(strokeThick);
    overallG.moveTo(-5, HIP_Y - 24).lineTo(-5, HIP_Y - 28).stroke({ width: 3.5, color: config.bottomColor });
    overallG.moveTo(5, HIP_Y - 24).lineTo(5, HIP_Y - 28).stroke({ width: 3.5, color: config.bottomColor });
    overallG.circle(-5, HIP_Y - 23, 1.8).fill(WORLD_COLORS.butter).stroke(strokeThin);
    overallG.circle(5, HIP_Y - 23, 1.8).fill(WORLD_COLORS.butter).stroke(strokeThin);
    const pelvisG = new Graphics();
    pelvisG.roundRect(-6.8, HIP_Y - 3.0, 13.6, 6.5, 2.0).fill(config.bottomColor).stroke({ color: 0x6B3A5B, width: 2.4 });
    bottomsContainer.addChild(overallG, pelvisG);

    // 2 ống quần riêng gắn trực tiếp vào bodyContainer để phân lớp độc lập (4D-10)
    leftPantLeg = new Container();
    leftPantLeg.position.set(-5.0, LEG_Y);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;

    rightPantLeg = new Container();
    rightPantLeg.position.set(5.0, LEG_Y);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  } else {
    // 4H-01: QUẦN NAM (PANTS / SHORTS):
    // 1. Dải nối đũng quần nhỏ gọn căn giữa hoàn hảo tại HIP_Y = 14.0 nối kín với đáy torso (y = 14.0)
    const pelvisBridge = new Graphics();
    pelvisBridge
      .roundRect(-6.8, HIP_Y - 3.0, 13.6, 6.5, 2.0)
      .fill({ color: config.bottomColor })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
    bottomsContainer.addChild(pelvisBridge);

    // 2. Container ống quần riêng gắn trực tiếp vào bodyContainer (4D-10, không vẽ đúp vì pantSleeveGfx đã vẽ trên chân)
    leftPantLeg = new Container();
    leftPantLeg.position.set(-5.0, LEG_Y);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;

    rightPantLeg = new Container();
    rightPantLeg.position.set(5.0, LEG_Y);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  }
  bodyContainer.addChild(bottomsContainer);

  // Layer tracking container for PERSON_LAYERS.TORSO
  const torsoBaseLayer = new Container();
  torsoBaseLayer.zIndex = PERSON_LAYERS.TORSO;
  bodyContainer.addChild(torsoBaseLayer);

  // --- CỔ & THÂN MÌNH & ÁO (4H-01: NECK & TORSO & SHIRT) ---
  const neckGraphics = new Graphics();
  bodyContainer.addChild(neckGraphics);

  const torsoContainer = new Container();
  torsoContainer.position.set(0, 0);
  torsoContainer.zIndex = 62; // 4F-02: Thân áo torso nằm TRÊN cạp quần (48) và underwear (50)
  const torsoGraphics = new Graphics();
  torsoContainer.addChild(torsoGraphics);
  bodyContainer.addChild(torsoContainer);

  drawCleanChibiNeckAndTorso(neckGraphics, torsoGraphics, config.skinColor, config.shirtColor);

  // --- VẠT ÁO PHỦ CẠP QUẦN (SHIRT HEM) ---
  // 4F-02: Xóa mọi nét vẽ gấu áo/đai bụng thừa cắt ngang bụng áo Nam. Giữ container để tương thích.
  const shirtHemContainer = new Container();
  shirtHemContainer.position.set(0, 0);
  shirtHemContainer.zIndex = PERSON_LAYERS.SHIRT_HEM;
  bodyContainer.addChild(shirtHemContainer);

  // --- HAI TAY (ARMS) — 4H-01: Khớp vai đặt tại (±10.2, ARM_Y = -10.0) sát mép vai torso ---
  // 4Z-09: Cánh tay 2 khúc (Upper Arm + Forearm) cử động mượt mà, gập cẳng tay tự nhiên
  const leftArm = new Container();
  const rightArm = new Container();
  leftArm.position.set(-10.2, ARM_Y);
  rightArm.position.set(10.2, ARM_Y);
  // Mặc định: tay trái nằm sau thân (z=20), tay phải nằm trước thân (z=70)
  leftArm.zIndex = CHARACTER_Z_LAYERS.BACK_ARM;
  rightArm.zIndex = CHARACTER_Z_LAYERS.FRONT_ARM;

  const leftForearm = new Container();
  const rightForearm = new Container();
  const phoneGfx = new Graphics();

  const drawArticulatedArm = (arm: Container, forearm: Container, isLeft: boolean) => {
    // 1. Cánh tay trên (Upper Arm): từ vai xuống khuỷu tay
    const upperGfx = new Graphics();
    upperGfx.roundRect(isLeft ? -4 : 0, 0, 5, 8, 2)
      .fill(config.shirtColor)
      .stroke(strokeThick);
    upperGfx.roundRect(isLeft ? -4 : 0, 8, 4.5, 2.5, 1)
      .fill(config.skinColor)
      .stroke(strokeThick);
    arm.addChild(upperGfx);

    // 2. Cẳng tay dưới (Forearm): khớp khuỷu tay đặt tại tâm cánh tay trên (y = 9.5)
    forearm.position.set(isLeft ? -2.25 : 2.25, 9.5);
    const forearmGfx = new Graphics();
    forearmGfx.roundRect(-2.25, 0, 4.5, 10.5, 2)
      .fill(config.skinColor)
      .stroke(strokeThick);
    forearmGfx.circle(0, 11.5, 3.5)
      .fill(config.skinColor)
      .stroke(strokeThick);
    forearm.addChild(forearmGfx);
    arm.addChild(forearm);
  };

  drawArticulatedArm(leftArm, leftForearm, true);
  drawArticulatedArm(rightArm, rightForearm, false);

  // 5A-07: Gắn điện thoại vào đúng bàn tay cẳng tay phải (Forearm)
  // Điện thoại dựng nghiêng nhẹ hướng vào mặt (~-8.6°), màn hình sáng dịu, bàn tay tròn ôm mép dưới
  phoneGfx.position.set(0, 11.5);
  phoneGfx.rotation = 3.00; // Upright beside right ear tilted gently toward face (world: -3.15 + 3.00 = -0.15 rad)
  // Thân máy / viền tối
  phoneGfx.roundRect(-3.7, -10.5, 7.5, 12.5, 2.2)
    .fill(0x37474F)
    .stroke({ width: 1.2, color: 0x263238 });
  // Màn hình sáng dịu cyan/pastel
  phoneGfx.roundRect(-2.7, -9.5, 5.5, 8.5, 1.2)
    .fill(0xE0F7FA);
  // Vệt phản chiếu ánh sáng màn hình
  phoneGfx.circle(0, -5, 3.5)
    .fill({ color: 0xFFFFFF, alpha: 0.25 });
  // Bàn tay tròn nhỏ ôm mép dưới điện thoại
  phoneGfx.circle(0, 1.0, 2.6)
    .fill(config.skinColor)
    .stroke({ width: 1.5, color: 0x4A2535 });
  phoneGfx.visible = false;
  rightForearm.addChild(phoneGfx);

  bodyContainer.addChild(leftArm, rightArm);

  // --- ĐẦU & KHUÔN MẶT (4H-01: HEAD & FACE - TÂM ĐẦU TẠI (0, HEAD_Y = -26.0)) ---
  const headContainer = new Container();
  headContainer.position.set(0, HEAD_Y);
  headContainer.zIndex = 70;
  bodyContainer.addChild(headContainer);

  // 4H-01 & 4H-02: Khuôn mặt Chibi Bầu Bĩnh Rộng Rãi & Miệng Cười Không Nối Nét Chéo
  const headGraphics = new Graphics();
  drawWideChibiHeadAndFace(headGraphics, config.skinColor, isFemale);
  headContainer.addChild(headGraphics);

  // --- TÓC TRƯỚC (HAIR FRONT 2 LỚP CHIBI VECTOR THEO THIẾT KẾ MỚI 4F-01 / 4G-02) ---
  const frontHair = new Graphics();
  frontHair.zIndex = 75;
  headContainer.addChild(frontHair);

  const effectiveGender: Gender = isFemale ? 'nu' : (config.gender === 'nam' ? 'nam' : 'khac');
  drawRedesignedHair(backHairGfx, frontHair, effectiveGender, config.hairStyle, config.hairColor);

  // --- PHỤ KIỆN (KÍNH MẮT / TAI NGHE / NÓN / KHĂN / HOODIE) ---
  if (config.accessory === 'glasses') {
    const glasses = new Graphics();
    glasses.roundRect(-9.4, -4.5, 8, 6, 2).stroke(strokeThin);
    glasses.roundRect(1.4, -4.5, 8, 6, 2).stroke(strokeThin);
    glasses.moveTo(-1.4, -1.5).lineTo(1.4, -1.5).stroke(strokeThin);
    headContainer.addChild(glasses);
  } else if (config.accessory === 'headphone') {
    const hp = new Graphics();
    hp.arc(0, 0, 16.5, Math.PI, 0, false).stroke({ width: 3, color: WORLD_COLORS.butter });
    hp.roundRect(-17.5, -4, 4, 8, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    hp.roundRect(13.5, -4, 4, 8, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    headContainer.addChild(hp);
  }

  // QUY TẮC CỨNG: KHÁC DÙNG MŨ / KHĂN / HOODIE
  if (config.gender === 'khac' || config.accessory === 'cap') {
    const accessoryVariant = Math.abs(config.hairColor + config.shirtColor) % 3;
    const itemColor = config.shirtColor === WORLD_COLORS.lavender ? WORLD_COLORS.butter : WORLD_COLORS.lavender;
    if (accessoryVariant === 0) {
      // Mũ len (Beanie) ấm áp xinh xắn
      const beanie = new Graphics();
      beanie.roundRect(-16, -18, 32, 12, 6).fill(itemColor).stroke(strokeThick);
      beanie.roundRect(-17, -10, 34, 5, 2.5).fill(WORLD_COLORS.butter).stroke(strokeThin);
      beanie.circle(0, -19, 3.2).fill(WORLD_COLORS.accentPink).stroke(strokeThin);
      headContainer.addChild(beanie);
    } else if (accessoryVariant === 1) {
      // Mũ lưỡi trai (Cap) cá tính
      const cap = new Graphics();
      cap.roundRect(-16, -16, 32, 10, 5).fill(itemColor).stroke(strokeThick);
      cap.poly([10, -9, 21, -7, 18, -12, 10, -12]).fill(itemColor).stroke(strokeThin);
      headContainer.addChild(cap);
    } else {
      // Khăn quàng cổ (Scarf) hoạt hình mềm mại
      const scarf = new Graphics();
      scarf.roundRect(-11, 10, 22, 7, 3.5).fill(itemColor).stroke(strokeThick);
      scarf.roundRect(4, 15, 6, 11, 2.5).fill(itemColor).stroke(strokeThin);
      headContainer.addChild(scarf);
    }
  }

  const setArmLayers = (left: 'front' | 'back', right: 'front' | 'back') => {
    const nextL = left === 'front' ? CHARACTER_Z_LAYERS.FRONT_ARM : CHARACTER_Z_LAYERS.BACK_ARM;
    const nextR = right === 'front' ? CHARACTER_Z_LAYERS.FRONT_ARM : CHARACTER_Z_LAYERS.BACK_ARM;
    if (leftArm.zIndex !== nextL || rightArm.zIndex !== nextR) {
      leftArm.zIndex = nextL;
      rightArm.zIndex = nextR;
      bodyContainer.sortChildren();
    }
  };

  const setLegLayers = (left: 'front' | 'back', right: 'front' | 'back') => {
    const nextL = left === 'front' ? CHARACTER_Z_LAYERS.FRONT_LEG : CHARACTER_Z_LAYERS.BACK_LEG;
    const nextR = right === 'front' ? CHARACTER_Z_LAYERS.FRONT_LEG : CHARACTER_Z_LAYERS.BACK_LEG;
    if (leftLeg.zIndex !== nextL || rightLeg.zIndex !== nextR) {
      leftLeg.zIndex = nextL;
      rightLeg.zIndex = nextR;
      bodyContainer.sortChildren();
    }
  };

  const built: BuiltCharacter = {
    root,
    bodyContainer,
    headContainer,
    backHairContainer,
    leftArm,
    rightArm,
    leftForearm,
    rightForearm,
    phoneGfx,
    leftLeg,
    rightLeg,
    leftPantLeg,
    rightPantLeg,
    leftPantSleeve: leftLegBuild.pantSleeveGfx,
    rightPantSleeve: rightLegBuild.pantSleeveGfx,
    shirtHemContainer,
    torsoContainer,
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
  const safeCustomOrAvatar =
    sanitizeImageUrl(person.customAvatar) ||
    sanitizeImageUrl(person.avatar) ||
    sanitizeImageUrl(person.avatarUrl);
  if (safeCustomOrAvatar) {
    return safeCustomOrAvatar;
  }
  if (person.presetId && person.presetId !== 'default') {
    const preset = getPresetById(person.presetId);
    if (preset) return preset.previewSvg;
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
