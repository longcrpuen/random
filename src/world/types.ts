export const WORLD_COLORS = {
  strokePlum: 0x6b3a5b,
  bgCream: 0xfff7f2,
  surfaceCard: 0xfff0ea,
  surfaceElevated: 0xffe6dd,
  accentPink: 0xff8fab,
  coralHover: 0xff758f,
  accentLotus: 0xf72585,
  mint: 0x98e4d6,
  mintFresh: 0x98e4d6,
  butter: 0xffe082,
  sunButter: 0xffe082,
  lavender: 0xd8b4e2,
  textBody: 0x562b46,
  textSubtle: 0x9c6a8b,
  dangerSoft: 0xe63946,
  // Màu da hoạt hình ấm áp
  skinFair: 0xffe5d9,
  skinWarm: 0xfcd5ce,
  skinTan: 0xf8ad9d,
  // Màu tóc hài hòa với nét vẽ mận đậm
  hairBlackPlum: 0x4a233e,
  hairBrown: 0x7c493a,
  hairCaramel: 0xb07246,
  hairBlonde: 0xffd166,
  hairPeach: 0xff8fab,
  hairMint: 0x7bcbc0,
  hairLavender: 0xc49bd4,
} as const;

export type HairStyle =
  | 'short_neat' // Tóc ngắn gọn gàng nam
  | 'short_spiky' // Tóc ngắn năng động
  | 'undercut' // Tóc undercut cá tính
  | 'long_straight' // Tóc dài suôn mượt nữ
  | 'bob_bangs' // Tóc ngắn ngang vai mái ngố
  | 'bun_high' // Tóc búi củ tỏi cute
  | 'pigtails' // Tóc cột hai bên nhí nhảnh
  | 'curly_soft'; // Tóc xoăn bồng bềnh

export type BottomType =
  | 'pants' // Quần dài nam/unisex
  | 'skirt' // Váy xòe nữ
  | 'shorts' // Quần short năng động
  | 'overall'; // Quần yếm trung tính

export type Personality =
  | 'normal' // Đi bộ bình thường nhịp nhàng
  | 'fast' // Đi nhanh vội vã
  | 'slow_stroll' // Đi dạo thong thả
  | 'phone_talker' // Đi vừa nghe điện thoại
  | 'look_around'; // Thỉnh thoảng dừng lại ngó nghiêng

export interface CharacterVisualConfig {
  gender: 'nam' | 'nu' | 'khac';
  hairStyle: HairStyle;
  hairColor: number;
  skinColor: number;
  shirtColor: number;
  bottomColor: number;
  bottomType: BottomType;
  shoeColor: number;
  accessory?: 'glasses' | 'headphone' | 'cap' | 'none';
  scale: number;
}

export type Gender = 'nam' | 'nu' | 'khac';

export interface GroundEntityContainer {
  x: number;
  y: number;
  parent: unknown;
  getFootY?: () => number;
  footY?: number;
  entityType?: 'person' | 'prop' | 'pet';
  isPet?: boolean;
  personSprite?: unknown;
}

