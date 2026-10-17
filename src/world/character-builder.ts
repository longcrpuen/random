import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_COLORS, type CharacterVisualConfig, type HairStyle, type BottomType } from './types';
import { saveAvatar, deleteAvatar } from '../core/db';
import { store } from '../core/store';
import type { Person, Gender } from '../core/types';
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
  UNDERWEAR: 40,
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
export function drawTrendyAnimeHair(
  backHairGfx: Graphics,
  frontHairGfx: Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  backHairGfx.clear();
  frontHairGfx.clear();
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  const variant = ((styleIndex % 5) + 5) % 5; // 5 kiểu Nam + 5 kiểu Nữ

  // LƯU Ý TỌA ĐỘ MẶT:
  // Tâm đầu: (0, 0), Bán kính đầu: 14px (đỉnh sọ ở y = -14)
  // Mắt: y = -3.5 (từ y = -5.7 đến y = -1.3)
  // -> MỌI ĐƯỜNG MÁI TÓC Ở GIỮA MẶT (x từ -10 đến +10) PHẢI NẰM Ở y <= -8.0 ĐỂ LỘ 100% MẮT!

  if (gender === 'nam') {
    switch (variant) {
      case 0: {
        // Kiểu Nam 0: Korean Comma / Two-Block (Tóc rẽ ngôi 6/4 Hàn Quốc, mái cao trên mắt)
        frontHairGfx
          .moveTo(-14.5, -5)
          .bezierCurveTo(-16.5, -16, -9, -23, 0, -23)
          .bezierCurveTo(9, -23, 16.5, -16, 14.5, -5)
          // Mai phải mỏng ở rìa x = 12..14.5:
          .lineTo(12.5, -2)
          .lineTo(11.5, -8.5)
          // Đường mái uốn chữ C cao ở y = -8.5 .. -12 (LỘ RÕ 100% MẮT Ở y = -3.5!):
          .bezierCurveTo(7, -8, 4, -9.5, 2, -13)
          .bezierCurveTo(-1, -9.5, -6, -8, -11.5, -8.5)
          // Mai trái mỏng:
          .lineTo(-12.5, -2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nam 1: Spiky Anime Shonen (Kiểu Gojo / Megumi — Tóc tỉa nhọn phồng lên trên, trán thoáng)
        frontHairGfx
          .moveTo(-14.5, -6)
          .lineTo(-17, -14)
          .lineTo(-13, -15)
          .lineTo(-11, -24)
          .lineTo(-5, -19)
          .lineTo(0, -26)
          .lineTo(5, -19)
          .lineTo(11, -24)
          .lineTo(13, -15)
          .lineTo(17, -14)
          .lineTo(14.5, -6)
          // Đường chân tóc cao ở y = -8.5 .. -11 (Không bao giờ chạm vào mắt!):
          .lineTo(11.5, -9)
          .lineTo(6, -8)
          .lineTo(2, -10.5)
          .lineTo(-2, -8)
          .lineTo(-7, -10.5)
          .lineTo(-11.5, -9)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nam 2: Curtain Middle-Part (Tóc rẽ ngôi giữa lãng tử kiểu Levi, vén gọn sang 2 bên)
        frontHairGfx
          .moveTo(-15, -4)
          .bezierCurveTo(-17, -16, -9, -23, 0, -21.5)
          .bezierCurveTo(9, -23, 17, -16, 15, -4)
          .lineTo(12.5, -3)
          // Vén mái phải cao từ ngôi giữa (0, -14) sang thái dương (11.5, -8):
          .bezierCurveTo(10, -8, 5, -9.5, 0, -14)
          // Vén mái trái đối xứng từ (0, -14) sang (-11.5, -8):
          .bezierCurveTo(-5, -9.5, -10, -8, -12.5, -3)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Kiểu Nam 3: Slicked-Back Pompadour / Undercut (Tóc vuốt ngược lịch lãm lộ 100% trán)
        frontHairGfx
          .moveTo(-13.5, -6)
          .bezierCurveTo(-15.5, -19, -6, -25, 2, -24.5)
          .bezierCurveTo(11, -24, 16, -17, 13.5, -6)
          .lineTo(11.5, -8.5)
          // Đường chân tóc vòng cao trên trán (y = -11):
          .bezierCurveTo(6, -12, -6, -12, -11.5, -8.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // KIỂU NAM 4 (PLOT TWIST HUYỀN THOẠI):
        // "TÓC HOÀNG CỬU BẢO — QUẢ ĐẦU LÚA ĐỔ MIỀN QUÊ / MÀO GÀ TRỐNG CHOAI BOY PHỐ"
        // Đặc trưng:
        // 1. Đuôi gà (Mullet / Rooster Tail) vểnh nhọn ra phía sau gáy ở backHairGfx
        // 2. Hai bên mai cạo fade gọn gàng
        // 3. Chỏm tóc trên đỉnh vuốt sáp AKUMA dựng cao rồi đổ vắt chéo sang bên phải như bông lúa trĩu hạt,
        //    nhuộm 2 tông màu: chân tóc Tím Khoai (#562B46) + ngọn tóc Vàng Lúa Chín (#FFE082) viền Hồng (#F72585)!
        backHairGfx
          // Đuôi gà Hoàng Cửu Bảo vểnh ra sau gáy bên dưới:
          .moveTo(6, 2)
          .quadraticCurveTo(19, 4, 22, 11)
          .quadraticCurveTo(14, 12, 8, 7)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Lớp chân tóc Undercut tím khoai (#562B46) cao trên trán (y = -10):
        frontHairGfx
          .moveTo(-12, -9)
          .bezierCurveTo(-12, -18, 8, -18, 12, -9)
          .bezierCurveTo(6, -11.5, -6, -11.5, -12, -9)
          .closePath()
          .fill({ color: 0x562B46 })
          .stroke(strokeOpts);

        // Ngọn tóc "Lúa Đổ Miền Quê" màu Vàng Lúa Chín (#FFE082) vổng cao rồi đổ vắt chéo sang bên phải:
        frontHairGfx
          .moveTo(-9, -12)
          .bezierCurveTo(-11, -25, -1, -30, 8, -26)
          // 3 mũi nhọn bông lúa đổ chéo sang phải (không che mắt!):
          .lineTo(20, -18)
          .lineTo(14, -15)
          .lineTo(19, -11)
          .bezierCurveTo(11, -9, 3, -10, -9, -12)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Vệt highlight Hồng cánh sen (#F72585) đặc trưng boy phố trên ngọn lúa đổ:
        frontHairGfx
          .moveTo(-3, -21)
          .quadraticCurveTo(6, -23, 14, -17)
          .stroke({ color: 0xF72585, width: 2.4, cap: 'round' });
        break;
      }
    }
  } else {
    // 5 KIỂU TÓC NỮ ANIME THỊNH HÀNH (Mái cao y <= -8.0, lộ rõ 100% đôi mắt to tròn!)
    switch (variant) {
      case 0: {
        // Kiểu Nữ 0: Anime Hime Cut & High Bangs (Tóc Hime thẳng mượt, mái bằng cao trên mắt)
        backHairGfx
          .roundRect(-16.5, -14, 33, 28, 10)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-15.5, 5)
          .bezierCurveTo(-17.5, -12, -12, -23, 0, -23)
          .bezierCurveTo(12, -23, 17.5, -12, 15.5, 5)
          // Lọn mai Hime bên phải (chỉ nằm ở x = 12..15.5 ngoài rìa má):
          .lineTo(12, 5)
          .lineTo(11.5, -8.5)
          // Đường mái bằng cong nhẹ ở y = -8.5 .. -9.5 (CAO HƠN MẮT 5PX!):
          .bezierCurveTo(5, -8, -5, -8, -11.5, -8.5)
          // Lọn mai Hime bên trái (x = -12..-15.5):
          .lineTo(-12, 5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nữ 1: High Anime Twin-Tails (Tóc buộc 2 chùm cao vểnh năng động + nơ hồng)
        backHairGfx
          // Chùm tóc đuôi ngựa cao bên trái & bên phải:
          .moveTo(-13, -14)
          .bezierCurveTo(-26, -20, -28, -2, -20, 10)
          .bezierCurveTo(-15, 6, -14, -4, -13, -14)
          .moveTo(13, -14)
          .bezierCurveTo(26, -20, 28, -2, 20, 10)
          .bezierCurveTo(15, 6, 14, -4, 13, -14)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        // Hai chiếc nơ buộc tóc hồng cánh sen (#F72585):
        backHairGfx
          .circle(-14, -14, 3.8)
          .circle(14, -14, 3.8)
          .fill({ color: 0xF72585 })
          .stroke({ color: 0x6B3A5B, width: 2 });

        frontHairGfx
          .moveTo(-14.5, 1)
          .bezierCurveTo(-16.5, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 16.5, -14, 14.5, 1)
          .lineTo(12, 1)
          .lineTo(11.5, -8.5)
          // Mái rẽ ngôi giữa cao ở y = -8.5 .. -12:
          .quadraticCurveTo(5, -8, 0, -12)
          .quadraticCurveTo(-5, -8, -11.5, -8.5)
          .lineTo(-12, 1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nữ 2: Korean Butterfly Long Wavy Hair (Tóc xoăn sóng bồng bềnh + mái bay vén cao)
        backHairGfx
          .moveTo(-16, -12)
          .bezierCurveTo(-22, -2, -21, 13, -13, 17)
          .bezierCurveTo(-5, 20, 5, 20, 13, 17)
          .bezierCurveTo(21, 13, 22, -2, 16, -12)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-15, 3)
          .bezierCurveTo(-17, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 17, -14, 15, 3)
          .lineTo(12, 2)
          .bezierCurveTo(11, -8, 6, -9.5, 0, -13)
          .bezierCurveTo(-6, -9.5, -11, -8, -12, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Kiểu Nữ 3: Double Odango Space Buns (Tóc búi củ tỏi đôi Na Tra + ruy-băng vàng)
        backHairGfx
          .circle(-11, -22, 6.5)
          .circle(11, -22, 6.5)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-11, -17, 2.8)
          .circle(11, -17, 2.8)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });

        frontHairGfx
          .moveTo(-14.5, 2)
          .bezierCurveTo(-16.5, -14, -10, -22, 0, -22)
          .bezierCurveTo(10, -22, 16.5, -14, 14.5, 2)
          .lineTo(12, 2)
          .lineTo(11.5, -8.5)
          .bezierCurveTo(5, -8, -5, -8, -11.5, -8.5)
          .lineTo(-12, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Kiểu Nữ 4: Cute Short Bob With Star Hairpin (Tóc Bob ngắn vén tai cài kẹp ngôi sao vàng)
        backHairGfx
          .roundRect(-16, -13, 32, 21, 10)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-14.5, 2)
          .bezierCurveTo(-16.5, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 16.5, -14, 14.5, 2)
          .lineTo(12, 1)
          // Mái chéo vén cao từ (-4, -12) sang (11.5, -8.5) lộ trọn cả 2 mắt:
          .bezierCurveTo(8, -8.5, 1, -9, -4, -12.5)
          .bezierCurveTo(-7, -9, -10, -8.5, -11.5, -8.5)
          .lineTo(-12, 1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        // Kẹp tóc vàng bơ (#FFE082) viền hồng (#F72585) bên thái dương trái:
        frontHairGfx
          .circle(-10.5, -11, 2.8)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0xF72585, width: 1.8 });
        break;
      }
    }
  }

  // Vệt sáng bóng tóc (Anime Hair Highlight Arc) trên vòm đầu (y = -17):
  frontHairGfx
    .moveTo(-5.5, -16.5)
    .quadraticCurveTo(0, -19, 5.5, -16.5)
    .stroke({ color: 0xFFF7F2, width: 2, alpha: 0.65, cap: 'round' });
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
    .roundRect(-4.2, -1, 8.4, h, 2.2)
    .fill({ color: bottomColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
}

/**
 * 4E-03 & 4F-03: Hàm vẽ chân + ống quần nam đối xứng tuyệt đối cho cả 2 chân (leftLeg & rightLeg)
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

  // A. Cẳng chân (da): vẽ đối xứng quanh trục x = 0 của chân đó (-3.5 .. +3.5)
  const limbGfx = new Graphics();
  limbGfx
    .roundRect(-3.5, 0, 7, 15, 3.5)
    .fill({ color: skinColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });

  // B. Giày chibi tròn ở cổ chân:
  limbGfx
    .roundRect(-4.5, 12, 9, 5.5, 2.8)
    .fill({ color: shoeColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
  limbGfx
    .roundRect(-4.5, 15.5, 9, 2.5, 1)
    .fill({ color: 0x6B3A5B });
  legContainer.addChild(limbGfx);

  // C. ỐNG QUẦN (pantSleeveGfx) — vẽ đối xứng tại tâm x = 0 qua drawSymmetricalPantSleeve
  const pantSleeveGfx = new Graphics();
  if (isMale || pantStyle !== 'skirt') {
    drawSymmetricalPantSleeve(pantSleeveGfx, pantStyle === 'shorts' ? 'shorts' : 'pants', bottomColor);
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
  const backHairGfx = new Graphics();
  backHairContainer.addChild(backHairGfx);

  const isFemale = config.gender === 'nu' || config.bottomType === 'skirt';

  // --- CHÂN (LEGS) — 4E-03: buildSymmetricalLeg đối xứng tuyệt đối cho cả 2 chân ---
  const leftLegBuild = buildSymmetricalLeg(!isFemale, config.bottomType, config.skinColor, config.bottomColor, config.shoeColor);
  const rightLegBuild = buildSymmetricalLeg(!isFemale, config.bottomType, config.skinColor, config.bottomColor, config.shoeColor);
  const leftLeg = leftLegBuild.legContainer;
  const rightLeg = rightLegBuild.legContainer;
  leftLeg.position.set(-6, 18);
  rightLeg.position.set(6, 18);
  if (isFemale) {
    leftLeg.zIndex = CHARACTER_Z_LAYERS.BACK_LEG;
    rightLeg.zIndex = CHARACTER_Z_LAYERS.FRONT_LEG;
  } else {
    leftLeg.zIndex = PERSON_LAYERS.NEAR_LEG;
    rightLeg.zIndex = PERSON_LAYERS.FAR_LEG;
  }
  bodyContainer.addChild(leftLeg, rightLeg);

  // --- ĐỒ BẢO HỘ BÊN TRONG (LUÔN CÓ MẶT — QUẦN BÍ / QUẦN ĐÙI CHẤM BI) ---
  const underwearContainer = new Container();
  underwearContainer.position.set(0, 14);
  underwearContainer.zIndex = PERSON_LAYERS.UNDERWEAR;
  const underwearGraphics = new Graphics();

  if (isFemale) {
    // 4F-05: Quần đùi bảo hộ nhỏ gọn màu hồng phấn (#FFC2D1) cao đúng 5.5px sát hông
    // Tuyệt đối không vẽ mảng trắng to đùng che cẳng chân!
    underwearGraphics
      .roundRect(-7.2, 0, 14.4, 5.5, 2.2)
      .fill({ color: 0xFFC2D1 })
      .stroke({ color: 0x6B3A5B, width: 2.2 });
    underwearContainer.visible = false;
  } else if (config.gender === 'nam') {
    // 4F-06: Quần đùi chấm bi hoạt hình cho nam (polkaDotBoxers: nền trắng kem #FFF7F2 chấm bi hồng #F72585)
    underwearGraphics
      .roundRect(-7.8, 0, 15.6, 7.5, 2.5)
      .fill({ color: 0xFFF7F2 })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
    // 5 chấm bi hồng cánh sen (#F72585) nổi bật trên quần đùi:
    for (const [dx, dy] of [[-4.5, 2.5], [0, 2.0], [4.5, 2.5], [-2.5, 5.2], [2.5, 5.2]] as const) {
      underwearGraphics.circle(dx, dy, 1.35).fill({ color: 0xF72585 });
    }
    underwearContainer.visible = false;
  } else {
    underwearGraphics
      .roundRect(-7.8, 0, 15.6, 7.5, 2.5)
      .fill({ color: 0xFFF7F2 })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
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
    // 4E-03: Váy Nữ đối xứng gương 100% qua trục x = 0 (A-line Pleated Skirt)
    const bottomsGraphics = new Graphics();
    drawSymmetricalFemaleSkirt(bottomsGraphics, 0, config.bottomColor);
    bottomsContainer.addChild(bottomsGraphics);
  } else if (config.bottomType === 'overall') {
    // Quần yếm trung tính: Yếm ngực + 2 ống quần riêng
    const overallG = new Graphics();
    overallG.roundRect(-11, -8, 22, 16, 4).fill(config.bottomColor).stroke(strokeThick);
    overallG.moveTo(-7, -8).lineTo(-7, -14).stroke({ width: 3.5, color: config.bottomColor });
    overallG.moveTo(7, -8).lineTo(7, -14).stroke({ width: 3.5, color: config.bottomColor });
    overallG.circle(-7, -7, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    overallG.circle(7, -7, 2).fill(WORLD_COLORS.butter).stroke(strokeThin);
    overallG.roundRect(-7.2, 0, 14.4, 7.5, 2.5).fill(config.bottomColor).stroke(strokeThick);
    bottomsContainer.addChild(overallG);

    leftPantLeg = new Container();
    leftPantLeg.position.set(-6, 18);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;
    const leftG = new Graphics();
    drawSymmetricalPantSleeve(leftG, 'pants', config.bottomColor);
    leftPantLeg.addChild(leftG);

    rightPantLeg = new Container();
    rightPantLeg.position.set(6, 18);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;
    const rightG = new Graphics();
    drawSymmetricalPantSleeve(rightG, 'pants', config.bottomColor);
    rightPantLeg.addChild(rightG);

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  } else {
    // 4F-03: QUẦN NAM (PANTS / SHORTS):
    // 1. Phần cạp quần đối xứng tại x ∈ [-7.2, +7.2], TUYỆT ĐỐI KHÔNG LÒI BLOCK RA HÔNG
    const isShorts = config.bottomType === 'shorts';
    const pelvisG = new Graphics();
    pelvisG
      .roundRect(-7.2, 0, 14.4, 7.5, 2.5)
      .fill({ color: config.bottomColor })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
    bottomsContainer.addChild(pelvisG);

    // 2. Hai ống quần riêng biệt đối xứng 100% qua drawSymmetricalPantSleeve
    leftPantLeg = new Container();
    leftPantLeg.position.set(-6, 18);
    leftPantLeg.zIndex = PERSON_LAYERS.NEAR_PANT_LEG;
    const leftG = new Graphics();
    drawSymmetricalPantSleeve(leftG, isShorts ? 'shorts' : 'pants', config.bottomColor);
    leftPantLeg.addChild(leftG);

    rightPantLeg = new Container();
    rightPantLeg.position.set(6, 18);
    rightPantLeg.zIndex = PERSON_LAYERS.FAR_PANT_LEG;
    const rightG = new Graphics();
    drawSymmetricalPantSleeve(rightG, isShorts ? 'shorts' : 'pants', config.bottomColor);
    rightPantLeg.addChild(rightG);

    bodyContainer.addChild(leftPantLeg, rightPantLeg);
  }
  bodyContainer.addChild(bottomsContainer);

  // Layer tracking container for PERSON_LAYERS.TORSO
  const torsoBaseLayer = new Container();
  torsoBaseLayer.zIndex = PERSON_LAYERS.TORSO;
  bodyContainer.addChild(torsoBaseLayer);

  // --- THÂN MÌNH & ÁO (TORSO & SHIRT) ---
  // 4F-02: Đặt torso ở zIndex = 62 nằm TRÊN pelvisWaistband (zIndex = 48) để thân áo liền mạch, không còn đường line ngang bụng!
  const torsoContainer = new Container();
  torsoContainer.position.set(0, 0);
  torsoContainer.zIndex = isFemale ? CHARACTER_Z_LAYERS.TORSO : 62;
  const torsoGraphics = new Graphics();

  // Thân áo bo tròn, đỉnh vai tại y = -4, phủ xuống che cạp quần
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

  // --- VẠT ÁO PHỦ CẠP QUẦN (SHIRT HEM) ---
  // 4F-02: Xóa mọi nét vẽ gấu áo/đai bụng thừa cắt ngang bụng áo Nam. Giữ container để tương thích.
  const shirtHemContainer = new Container();
  shirtHemContainer.position.set(0, 0);
  shirtHemContainer.zIndex = PERSON_LAYERS.SHIRT_HEM;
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
  headGraphics.circle(-9, -1.5, 3.2).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });
  headGraphics.circle(9, -1.5, 3.2).fill({ color: WORLD_COLORS.accentPink, alpha: 0.55 });

  // 4F-01: Mắt tròn hoạt hình chuẩn tại y = -3.5 (từ y = -5.7 đến y = -1.3), lộ rõ 100% dưới mái tóc (mái ở y <= -8.0)
  headGraphics.circle(-6, -3.5, 2.2).fill(StyleKit.STROKE_COLOR);
  headGraphics.circle(6, -3.5, 2.2).fill(StyleKit.STROKE_COLOR);
  headGraphics.circle(-7, -4.5, 0.9).fill(0xffffff);
  headGraphics.circle(5, -4.5, 0.9).fill(0xffffff);

  // Miệng cười xinh
  headGraphics.arc(0, 1.5, 3, 0.2, Math.PI - 0.2, false).stroke(strokeThin);
  headContainer.addChild(headGraphics);

  // --- TÓC TRƯỚC (HAIR FRONT 2 LỚP CHIBI VECTOR THEO THIẾT KẾ MỚI 4F-01) ---
  const frontHair = new Graphics();
  frontHair.zIndex = 74;
  headContainer.addChild(frontHair);

  const effectiveGender: Gender = isFemale ? 'nu' : (config.gender === 'nam' ? 'nam' : 'khac');
  drawRedesignedHair(backHairGfx, frontHair, effectiveGender, config.hairStyle, config.hairColor);

  // --- PHỤ KIỆN (KÍNH MẮT / TAI NGHE / NÓN / KHĂN / HOODIE) ---
  if (config.accessory === 'glasses') {
    const glasses = new Graphics();
    glasses.roundRect(-10, -6.5, 8, 6, 2).stroke(strokeThin);
    glasses.roundRect(2, -6.5, 8, 6, 2).stroke(strokeThin);
    glasses.moveTo(-2, -3.5).lineTo(2, -3.5).stroke(strokeThin);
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
