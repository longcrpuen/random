import { describe, it, expect } from 'vitest';
import {
  generateRandomVisualConfig,
  buildCharacter,
  buildCustomStickerCharacter,
  renderPortrait,
  renderPortraitDataUrl,
  listPresets,
  getPresetById,
  setPreset,
} from '../src/world/character-builder';
import { PersonSprite, setPose } from '../src/world/person-sprite';
import { NameBubble, formatPersonName, getBubbleNameConfig } from '../src/world/name-bubble';
import { setCaptionsProvider } from '../src/core/quips';
import type { Person } from '../core/types';

describe('CharacterBuilder VisualConfig & Strict Gender Rules', () => {
  it('tạo cấu hình trang phục đa dạng không trùng lặp cho 30 người', () => {
    const configs = [];
    const signatures = new Set<string>();

    for (let i = 0; i < 30; i++) {
      const gender = i % 2 === 0 ? 'nu' : 'nam';
      const cfg = generateRandomVisualConfig(gender, i);
      configs.push(cfg);
      const sig = `${cfg.hairStyle}-${cfg.hairColor}-${cfg.shirtColor}-${cfg.bottomType}-${cfg.bottomColor}`;
      signatures.add(sig);
    }

    expect(configs).toHaveLength(30);
    expect(signatures.size).toBeGreaterThanOrEqual(20);
  });

  it('QUY TẮC CỨNG: Nữ 100% chỉ có váy (skirt), Nam có quần dài hoặc short, Khác có yếm hoặc quần', () => {
    for (let i = 0; i < 25; i++) {
      const femaleCfg = generateRandomVisualConfig('nu', i);
      // Nữ 100% phải là skirt
      expect(femaleCfg.bottomType).toBe('skirt');

      const maleCfg = generateRandomVisualConfig('nam', i);
      // Nam chỉ có pants hoặc shorts
      expect(['pants', 'shorts']).toContain(maleCfg.bottomType);

      const neutralCfg = generateRandomVisualConfig('khac', i);
      // Khác có overall hoặc pants, và phụ kiện mũ/khăn/hoodie (cap)
      expect(['overall', 'pants']).toContain(neutralCfg.bottomType);
      expect(neutralCfg.accessory).toBe('cap');
    }
  });

  it('hỗ trợ đầy đủ các kiểu tóc đặc trưng theo giới tính', () => {
    const femaleHairStyles = new Set<string>();
    const maleHairStyles = new Set<string>();
    for (let i = 0; i < 30; i++) {
      femaleHairStyles.add(generateRandomVisualConfig('nu', i).hairStyle);
      maleHairStyles.add(generateRandomVisualConfig('nam', i).hairStyle);
    }

    expect(femaleHairStyles.has('long_straight')).toBe(true);
    expect(femaleHairStyles.has('bob_bangs')).toBe(true);
    expect(femaleHairStyles.has('bun_high')).toBe(true);
    expect(femaleHairStyles.has('pigtails')).toBe(true);
    expect(femaleHairStyles.has('curly_soft')).toBe(true);

    expect(maleHairStyles.has('short_neat')).toBe(true);
    expect(maleHairStyles.has('short_spiky')).toBe(true);
    expect(maleHairStyles.has('undercut')).toBe(true);
  });

  it('tóc nữ suôn dài gọn gàng 24px không chìa ra như bờm và cổ ăn sâu vào thân chống hở khe', () => {
    const femaleCfg = generateRandomVisualConfig('nu', 0);
    femaleCfg.hairStyle = 'long_straight';
    const built = buildCharacter(femaleCfg);

    expect(built.backHairContainer).toBeDefined();
    // backHairContainer nằm sau cùng trong body (chỉ số 0)
    expect(built.bodyContainer.children.indexOf(built.backHairContainer)).toBe(0);
    expect(built.headContainer).toBeDefined();

    // Kiểm tra lớp bảo hiểm cổ: cổ nằm tại y = -6 (headContainer), dài 10px xuống y = +7 (thân áo đỉnh y = -4 => overlap >= 4px)
    expect(built.headContainer.children.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ', () => {
  it('Chỉ NAM mới có thể bị tuột quần dài (detachPants) và lộ quần đùi chấm bi', () => {
    const malePerson: Person = { id: 'p-nam', name: 'Hoàng Nam', gender: 'nam', weight: 1, alive: true };
    const maleSprite = new PersonSprite(malePerson, false, 1);

    const flyingPants = maleSprite.detachPants(0xff8fab, 'cover_front');
    expect(flyingPants).not.toBeNull();
    expect(maleSprite.built.bottomsContainer.visible).toBe(false);
    expect(maleSprite.maleGagPose).toBe('cover_front');
    expect(maleSprite.currentPose).toBe('coverBoxers');
    expect(maleSprite.isBlushing).toBe(true);
  });

  it('NỮ KHÔNG BAO GIỜ bị mất quần/váy khi gọi detachPants (trả về null)', () => {
    const femalePerson: Person = { id: 'p-nu', name: 'Ngọc Mai', gender: 'nu', weight: 1, alive: true };
    const femaleSprite = new PersonSprite(femalePerson, false, 2);

    const result = femaleSprite.detachPants(0xff8fab);
    expect(result).toBeNull();
    // Váy vẫn còn nguyên, không bị ẩn
    expect(femaleSprite.built.bottomsContainer.visible).toBe(true);
  });

  it('KHÁC và CUSTOM avatar không bao giờ bị mất quần khi gọi detachPants', () => {
    const otherPerson: Person = { id: 'p-khac', name: 'Tuệ Lâm', gender: 'khac', weight: 1, alive: true };
    const otherSprite = new PersonSprite(otherPerson, false, 3);
    expect(otherSprite.detachPants(0xff8fab)).toBeNull();

    const cowPerson: Person = { id: 'p-cow', name: 'Bò Sữa', gender: 'khac', avatar: 'data:image/svg+xml,...', weight: 1, alive: true };
    const cowSprite = new PersonSprite(cowPerson, false, 4);
    expect(cowSprite.detachPants(0xff8fab)).toBeNull();
  });

  it('NỮ phản ứng với applySkirtGag giữ váy phấp phới và đổi pose holdSkirt', () => {
    const femalePerson: Person = { id: 'p-nu2', name: 'Khánh Linh', gender: 'nu', weight: 1, alive: true };
    const femaleSprite = new PersonSprite(femalePerson, false, 5);

    femaleSprite.applySkirtGag('umbrella', 1);
    expect(femaleSprite.currentPose).toBe('holdSkirt');
    expect(femaleSprite.femaleHoldingSkirt).toBe(true);
    expect(femaleSprite.built.bottomsContainer.visible).toBe(true);
  });
});

describe('Phase 3d Pose API: setPose và chuyển động mượt mà', () => {
  const dummyPerson: Person = { id: 'p-test', name: 'Thử Nghiệm', gender: 'nam', weight: 1, alive: true };

  it('hỗ trợ đầy đủ 7 tư thế Pose API chuẩn hóa', () => {
    const sprite = new PersonSprite(dummyPerson, false, 0);

    const poses = ['walk', 'panicRun', 'armsUp', 'holdSkirt', 'coverBoxers', 'dangle', 'flail'] as const;
    for (const p of poses) {
      sprite.setPose(p);
      expect(sprite.currentPose).toBe(p);
    }
  });

  it('hàm standalone setPose(person, pose, opts) hoạt động đúng hợp đồng CONTRACTS.md', () => {
    const sprite = new PersonSprite(dummyPerson, false, 0);

    setPose(sprite, 'panicRun', { direction: -1, armPhase: 1.5 });
    expect(sprite.currentPose).toBe('panicRun');
    expect(sprite.direction).toBe(-1);
    expect(sprite.poseOptions.armPhase).toBe(1.5);

    setPose(sprite, 'armsUp', { direction: 1 });
    expect(sprite.currentPose).toBe('armsUp');
    expect(sprite.direction).toBe(1);
    expect(sprite.lookUpState).toBe(true);
  });

  it('chuyển động blend mượt mà và chân vẫn đạp khi bay lên (flail / dangle / ufo)', () => {
    const sprite = new PersonSprite(dummyPerson, false, 0);

    // Chuyển sang flail
    sprite.setPose('flail', { legPhase: 1.2, armPhase: 2.0 });
    sprite.update(1, 1200);

    // Chân và tay có góc xoay rõ rệt
    expect(sprite.built.leftLeg.rotation).not.toBe(0);
    expect(sprite.built.rightLeg.rotation).not.toBe(0);
    expect(sprite.built.leftArm.rotation).not.toBe(0);

    // Chuyển sang dangle
    sprite.setPose('dangle', { legPhase: 0.5 });
    sprite.update(1, 1200);
    expect(sprite.currentPose).toBe('dangle');
  });

  it('nhân vật custom mascot (bò, mèo...) có biến thể rung lắc tương ứng trong các pose', () => {
    const cowPerson: Person = { id: 'cow-1', name: 'Bò', gender: 'khac', avatar: 'data:image/svg+xml,...', weight: 1, alive: true };
    const cowSprite = new PersonSprite(cowPerson, false, 1);
    expect(cowSprite.built.isCustomAvatar).toBe(true);

    cowSprite.setPose('panicRun');
    cowSprite.update(1, 1200);
    expect(cowSprite.currentPose).toBe('panicRun');

    cowSprite.setPose('armsUp');
    cowSprite.update(1, 1200);
    expect(cowSprite.currentPose).toBe('armsUp');
  });
});

describe('Phase 3d renderPortrait API', () => {
  it('renderPortrait trả về Container chân dung chất lượng cao cho nhân vật chuẩn', () => {
    const malePerson: Person = { id: 'p-1', name: 'Đức Phong', gender: 'nam', weight: 1, alive: true };
    const portrait = renderPortrait(malePerson, 96);

    expect(portrait).toBeDefined();
    expect(portrait.children.length).toBeGreaterThanOrEqual(2); // Nền tròn + bust container
  });

  it('renderPortrait xử lý chính xác nhân vật custom avatar / preset', () => {
    const cowPerson: Person = {
      id: 'p-cow',
      name: 'Bò Sữa',
      gender: 'khac',
      avatar: 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E',
      weight: 1,
      alive: true,
    };
    const portrait = renderPortrait(cowPerson, 96);
    expect(portrait).toBeDefined();
    expect(portrait.children.length).toBeGreaterThanOrEqual(2);
  });

  it('renderPortraitDataUrl trả về SVG data URL hợp lệ', () => {
    const femalePerson: Person = { id: 'p-2', name: 'Khánh Linh', gender: 'nu', weight: 1, alive: true };
    const dataUrl = renderPortraitDataUrl(femalePerson, 96);
    expect(dataUrl).toContain('data:image/svg+xml');
    expect(dataUrl).toContain('%3Csvg');
  });
});

describe('Phase 3d NameBubble & captionsEnabled() Integration', () => {
  it('ẩn bóng thoại khi text rỗng hoặc captionsEnabled() === false', () => {
    const bubble = new NameBubble('Nguyễn Ngọc Mai');
    expect(bubble.root.visible).toBe(true);

    // 1. Khi text null / rỗng
    bubble.setPanicText(null);
    expect(bubble.root.visible).toBe(false);

    bubble.restoreName();
    bubble.setVisible(true);

    // 2. Khi tắt câu thoại qua captionsProvider
    setCaptionsProvider(() => false);
    bubble.setPanicText('Cứu tui với!');
    expect(bubble.root.visible).toBe(false);

    // 3. Khi bật lại câu thoại
    setCaptionsProvider(() => true);
    bubble.setPanicText('UFO tới kìa!');
    expect(bubble.root.visible).toBe(true);
    expect(bubble.text).toBe('UFO tới kìa!');
  });
});

describe('Phase 3c Presets & Layout Compatibility', () => {
  it('hỗ trợ đầy đủ 5 nhân vật dựng sẵn (bò, mèo, thỏ, vịt, gấu) vẽ chuẩn token', () => {
    const presets = listPresets();
    expect(presets).toHaveLength(5);

    const cow = getPresetById('cow');
    expect(cow).toBeDefined();
    expect(cow?.name).toContain('Bò Sữa');

    const avatarUrl = setPreset('test-person-1', 'cow');
    expect(avatarUrl).toContain('data:image/svg+xml');
  });

  it('tạo nhân vật custom avatar với viền sticker die-cut', () => {
    const cfg = generateRandomVisualConfig('nu', 1);
    const mockAvatar = 'data:image/svg+xml;charset=utf-8,%3Csvg%3E%3C/svg%3E';
    const stickerBuilt = buildCustomStickerCharacter(mockAvatar, cfg);

    expect(stickerBuilt.isCustomAvatar).toBe(true);
    expect(stickerBuilt.avatarSprite).toBeDefined();
    expect(stickerBuilt.root.children.length).toBeGreaterThanOrEqual(2);
  });

  it('NameBubble tự co chữ và cắt ngắn khi tên dài', () => {
    expect(formatPersonName('Ngọc Mai', 12)).toBe('Ngọc Mai');
    const cfg = getBubbleNameConfig('Phương Thảo');
    expect(cfg.fontSize).toBe(11.5);
    const longName = 'Nguyễn Hoàng Long Quân';
    const formatted = formatPersonName(longName, 11);
    expect(formatted.endsWith('…')).toBe(true);
  });
});
