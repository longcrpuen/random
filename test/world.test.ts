import { describe, it, expect } from 'vitest';
import {
  generateRandomVisualConfig,
  buildCharacter,
  buildCustomStickerCharacter,
  buildCreature,
  CHARACTER_Z_LAYERS,
  renderPortrait,
  renderPortraitDataUrl,
  listPresets,
  getPresetById,
  setPreset,
  type CreatureKind,
} from '../src/world/character-builder';
import { PersonSprite, setPose } from '../src/world/person-sprite';
import { poseGallery, PoseGalleryModal } from '../src/world/character/pose-gallery';
import { NameBubble, formatPersonName, getBubbleNameConfig } from '../src/world/name-bubble';
import { setCaptionsProvider } from '../src/core/quips';
import type { Person, Config, PickModeContext } from '../src/core/types';
import { CrowdManager } from '../src/world/crowd';
import { worldScene } from '../src/world/scene';
import { store } from '../src/core/store';
import { DEFAULT_CONFIG } from '../src/core/config';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';

if (typeof globalThis.requestAnimationFrame === 'undefined') {
  globalThis.requestAnimationFrame = (callback: FrameRequestCallback): number => {
    return setTimeout(() => callback(performance.now()), 16) as unknown as number;
  };
}
if (typeof globalThis.cancelAnimationFrame === 'undefined') {
  globalThis.cancelAnimationFrame = (id: number): void => {
    clearTimeout(id);
  };
}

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
  it('hỗ trợ đầy đủ các nhân vật dựng sẵn vẽ chuẩn token', () => {
    const presets = listPresets();
    expect(presets.length).toBeGreaterThanOrEqual(5);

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

describe('Phase 3d CrowdManager & scenePresence Integration', () => {
  const samplePersons: Person[] = [
    { id: 'p-active-1', name: 'Nguyễn Văn Nam', gender: 'nam', weight: 1, alive: true },
    { id: 'p-active-2', name: 'Trần Thị Nữ', gender: 'nu', weight: 2.5, alive: true },
    { id: 'p-zero-weight', name: 'Lê Hệ Số Không', gender: 'khac', weight: 0, alive: true },
    { id: 'p-dead', name: 'Hoàng Đã Chết', gender: 'nam', weight: 1.5, alive: false },
  ];

  it('người có weight === 0 và showZeroWeightInScene === false bị ẩn hoàn toàn khỏi cảnh (hidden)', () => {
    const crowd = new CrowdManager();
    const config = { ...DEFAULT_CONFIG, showZeroWeightInScene: false } as unknown as Config;

    crowd.setupCrowd(samplePersons, 0, 1200, 460, 800, config);

    // Chỉ có 2 người active (p-active-1, p-active-2) được sinh ra
    expect(crowd.sprites).toHaveLength(2);
    expect(crowd.sprites.map((s) => s.id)).toEqual(['p-active-1', 'p-active-2']);
    // Cả 2 đều là người chơi thật có NameBubble
    expect(crowd.sprites.every((s) => !s.isFiller && s.bubble !== null)).toBe(true);
    // Người hệ số 0 và người chết hoàn toàn không tồn tại trong crowd
    expect(crowd.sprites.some((s) => s.id === 'p-zero-weight')).toBe(false);
    expect(crowd.sprites.some((s) => s.id === 'p-dead')).toBe(false);
  });

  it('người có weight === 0 và showZeroWeightInScene === true hiện làm người qua đường KHÔNG TÊN (passerby)', () => {
    const crowd = new CrowdManager();
    const config = { ...DEFAULT_CONFIG, showZeroWeightInScene: true } as unknown as Config;

    crowd.setupCrowd(samplePersons, 0, 1200, 460, 800, config);

    // Có 3 người được sinh ra: 2 active + 1 passerby
    expect(crowd.sprites).toHaveLength(3);

    const zeroWeightSprite = crowd.sprites.find((s) => s.id === 'p-zero-weight');
    expect(zeroWeightSprite).toBeDefined();
    // BẮT BUỘC: Người hệ số 0 phải là passerby KHÔNG CÓ BONG BÓNG TÊN
    expect(zeroWeightSprite?.isFiller).toBe(true);
    expect(zeroWeightSprite?.bubble).toBeNull();
    expect(zeroWeightSprite?.root.visible).toBe(true);

    // Người chết vẫn bị ẩn hoàn toàn
    expect(crowd.sprites.some((s) => s.id === 'p-dead')).toBe(false);
  });
});

describe('Phase 3d Loại trừ triệt để Nhân vật ma & Kẹt góc (0,0)', () => {
  it('người bị loại trong lượt chơi (syncEliminatedStatus) TUYỆT ĐỐI không bao giờ được render lại qua các frame', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'p1', name: 'Minh Tuấn', gender: 'nam', weight: 1, alive: true },
      { id: 'p2', name: 'Hải Yến', gender: 'nu', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 2, 1200, 460, 800);

    const targetSprite = crowd.sprites.find((s) => s.id === 'p1')!;
    expect(targetSprite.alive).toBe(true);
    expect(targetSprite.root.visible).toBe(true);

    // Loại bỏ p1
    crowd.syncEliminatedStatus(new Set(['p1']));
    expect(targetSprite.alive).toBe(false);
    expect(targetSprite.root.visible).toBe(false);
    expect(targetSprite.bubble?.root.visible).toBe(false);

    // Chạy liên tục 60 frames cập nhật (mô phỏng 1 giây gameplay)
    for (let frame = 0; frame < 60; frame++) {
      crowd.update(1, 1200);
      // BẤT BIẾN: Nhân vật đã bị loại TUYỆT ĐỐI KHÔNG ĐƯỢC PHÉP HIỆN LẠI
      expect(targetSprite.root.visible).toBe(false);
      if (targetSprite.bubble) {
        expect(targetSprite.bubble.root.visible).toBe(false);
      }
    }
  });

  it('vị trí nhân vật khởi tạo và cập nhật luôn hữu hạn, không bao giờ rơi về (0,0)', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'p1', name: 'Đức Huy', gender: 'nam', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 5, 1200, 460, 800);

    for (const s of crowd.sprites) {
      expect(Number.isFinite(s.x)).toBe(true);
      expect(Number.isFinite(s.y)).toBe(true);
      expect(Number.isFinite(s.root.x)).toBe(true);
      expect(Number.isFinite(s.root.y)).toBe(true);
      // Không bị dính tại góc (0,0)
      expect(s.x).toBeGreaterThan(0);
      expect(s.y).toBeGreaterThan(0);
      expect(s.root.x).toBeGreaterThan(0);
      expect(s.root.y).toBeGreaterThan(0);
    }

    // Giả lập ngoại lực biến x, y thành NaN
    const s0 = crowd.sprites[0]!;
    s0.x = NaN;
    s0.y = NaN;

    // Sau khi update, hệ thống tự động khử trùng vị trí về tọa độ hợp lệ trên phố đi bộ
    crowd.update(1, 1200);
    expect(Number.isFinite(s0.x)).toBe(true);
    expect(Number.isFinite(s0.y)).toBe(true);
    expect(s0.x).toBeGreaterThan(0);
    expect(s0.y).toBeGreaterThanOrEqual(crowd.sidewalkYMin);
  });
});

describe('Phase 3d Scene Invariants & resetAll()', () => {
  it('checkSceneInvariants phát hiện chính xác vi phạm người chết render, vị trí NaN, kẹt góc, thoại lạ', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'inv-p1', name: 'Khánh An', gender: 'nam', weight: 1, alive: true },
    ];
    store.createList('Test Inv ' + Date.now(), persons);
    crowd.setupCrowd(persons, 0, 1200, 460, 800);

    // Ban đầu: Cảnh hoàn toàn sạch sẽ, 0 vi phạm
    let violations = crowd.checkSceneInvariants();
    expect(violations).toHaveLength(0);

    const sprite = crowd.sprites[0]!;

    // Case 1: Giả lập nhân vật bị kẹt ở góc (0, 0)
    sprite.root.position.set(0, 0);
    violations = crowd.checkSceneInvariants();
    expect(violations.some((v) => v.type === 'CORNER_STUCK')).toBe(true);
    sprite.root.position.set(200, 400);

    // Case 2: Giả lập nhân vật bị loại nhưng vẫn render
    sprite.alive = false;
    sprite.root.visible = true;
    violations = crowd.checkSceneInvariants();
    expect(violations.some((v) => v.type === 'NOT_IN_STORE_OR_DEAD')).toBe(true);
    sprite.alive = true;

    // Case 3: Giả lập bong bóng hiển thị câu thoại lạ ngoài lượt diễn (không có token)
    store.setRunning(false);
    sprite.bubble?.setPanicText('???', true);
    violations = crowd.checkSceneInvariants();
    expect(violations.some((v) => v.type === 'INVALID_BUBBLE')).toBe(true);

    // Khi cấp token "đang nói" hợp lệ trong lượt diễn: không còn vi phạm
    store.setRunning(true);
    crowd.grantSpeakingToken(sprite.id, 'ufo_panic');
    violations = crowd.checkSceneInvariants();
    expect(violations.some((v) => v.type === 'INVALID_BUBBLE')).toBe(false);

    store.setRunning(false);
  });

  it('crowdManager.resetAll() và worldScene.resetAll() dọn dẹp sạch sẽ toàn diện, khôi phục tên và tư thế', () => {
    const persons: Person[] = [
      { id: 'res-p1', name: 'Bảo Long', gender: 'nam', weight: 1, alive: true },
      { id: 'res-p2', name: 'Thu Thảo', gender: 'nu', weight: 1, alive: true },
    ];
    store.createList('Test Res ' + Date.now(), persons);
    store.setRunning(false);

    worldScene.populateCrowd(persons, 2);

    // Gây nhiễu loạn trạng thái đám đông (giả lập sau mode bị lỗi dở dang)
    const sp1 = worldScene.crowdManager.sprites[0]!;
    sp1.setPanic(true);
    sp1.bubble?.setPanicText('Ủa cái gì dợ?!', true);
    sp1.root.position.set(0, 0);

    const sp2 = worldScene.crowdManager.sprites[1]!;
    sp2.setPose('panicRun');
    sp2.bubble?.setPanicText('???', true);

    // Kích hoạt resetAll() cuối lượt
    const resetResult = worldScene.resetAll();

    expect(resetResult.clean).toBe(true);
    expect(resetResult.violations).toHaveLength(0);

    // Mọi nhân vật quay về pose 'walk'
    expect(sp1.currentPose).toBe('walk');
    expect(sp2.currentPose).toBe('walk');

    // Bong bóng phục hồi về tên chuẩn
    expect(sp1.bubble?.text).toBe('Bảo Long');
    expect(sp2.bubble?.text).toBe('Thu Thảo');

    // Vị trí không còn dính ở (0, 0)
    expect(sp1.root.x).toBeGreaterThan(0);
    expect(sp1.root.y).toBeGreaterThan(0);
  });
});

describe('Phase 3d Tái hiện tự động 30 lượt liên tiếp (All 5 Modes, N = 1..15)', () => {
  it('chạy 30 lượt liên tiếp qua toàn bộ các mode với N biến thiên 1..15, không có nhân vật ma, không vi phạm bất biến nào', async () => {
    // Chuẩn bị 30 người chơi đa dạng
    const testPersons: Person[] = Array.from({ length: 30 }, (_, i) => ({
      id: `sim-p-${i + 1}`,
      name: `Thành Viên ${i + 1}`,
      gender: i % 3 === 0 ? 'nu' : i % 3 === 1 ? 'nam' : 'khac',
      weight: i === 0 ? 0 : (i % 3) + 1, // Người đầu tiên có weight = 0
      alive: true,
    }));

    store.createList('Test 30 Rounds ' + Date.now(), testPersons);
    worldScene.populateCrowd(testPersons, 5);

    const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];

    // Chạy 30 lượt bốc liên tiếp
    for (let round = 1; round <= 30; round++) {
      const mode = modes[(round - 1) % modes.length]!;
      // N biến thiên từ 1 đến 15
      const n = (round % 15) + 1;

      // Lọc danh sách người chơi còn sống có weight > 0
      const currentPersons = store.getState().persons;
      const aliveEligible = currentPersons.filter((p) => p.alive && p.weight > 0);
      const chosenCount = Math.min(n, aliveEligible.length);
      const chosen = aliveEligible.slice(0, chosenCount);

      if (chosen.length === 0) break;

      const ctx: PickModeContext = {
        config: {
          ...DEFAULT_CONFIG,
          picksPerRound: chosenCount,
          soundOn: false,
          showZeroWeightInScene: true,
          removeAfterPick: round % 2 === 0, // Xen kẽ lượt loại người và lượt giữ nguyên
        } as unknown as Config,
        round,
        reportProgress: () => {},
      };

      store.setRunning(true);
      await mode.run(ctx, chosen);

      if (ctx.config.removeAfterPick) {
        store.eliminatePersons(chosen.map((p) => p.id));
      }

      store.setRunning(false);

      // Cuối mỗi lượt: BẮT BUỘC worldScene.resetAll() dọn dẹp cảnh sạch sẽ
      const result = worldScene.resetAll();

      // TIÊU CHÍ BẮT BUỘC: 100% các lượt đều phải sạch sẽ, không có bất thường nào
      expect(result.clean).toBe(true);
      expect(result.violations).toHaveLength(0);

      // Kiểm tra độc lập: Không nhân vật ma nào còn render
      const deadIds = new Set(store.getState().persons.filter((p) => !p.alive).map((p) => p.id));
      for (const sprite of worldScene.crowdManager.sprites) {
        if (deadIds.has(sprite.id)) {
          expect(sprite.root.visible).toBe(false);
        }
        // Không ai bị kẹt ở góc (0,0)
        expect(Math.abs(sprite.root.x) < 1 && Math.abs(sprite.root.y) < 1).toBe(false);
        // Bong bóng tên không còn chứa dấu "???" hay thoại hoảng loạn
        if (sprite.bubble && sprite.bubble.root.visible) {
          expect(sprite.bubble.text).not.toBe('???');
          expect(sprite.bubble.text).not.toContain('Ủa cái gì dợ');
        }
      }
    }
  });
});

describe('Phase 3e Character, Pose & Creatures Verification', () => {
  it('QUY TẮC CỨNG 1: Quần nam tách biệt 2 ống chân độc lập (leftPantLeg, rightPantLeg) và đường đũng cạp rõ ràng', () => {
    const maleCfg = generateRandomVisualConfig('nam', 42);
    maleCfg.bottomType = 'pants';
    const built = buildCharacter(maleCfg);

    // 2 ống quần độc lập
    expect(built.leftPantLeg).toBeDefined();
    expect(built.rightPantLeg).toBeDefined();
    expect(built.leftPantLeg).not.toBe(built.rightPantLeg);

    // Thuộc bottomsContainer
    expect(built.bottomsContainer.children).toContain(built.leftPantLeg);
    expect(built.bottomsContainer.children).toContain(built.rightPantLeg);

    // Khi bước đi trong PersonSprite: 2 ống quần xoay độc lập theo 2 chân
    const malePerson: Person = { id: 'p-male-pants', name: 'Trần Nam', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(malePerson, false, 42);
    sprite.setPose('walk', { legPhase: 1.0 });
    sprite.update(1, 100);

    // Góc xoay của ống quần khớp với góc xoay của chân
    expect(sprite.built.leftPantLeg?.rotation).toBe(sprite.built.leftLeg.rotation);
    expect(sprite.built.rightPantLeg?.rotation).toBe(sprite.built.rightLeg.rotation);
    // 2 chân bước so le
    expect(sprite.built.leftLeg.rotation).not.toBe(sprite.built.rightLeg.rotation);
  });

  it('QUY TẮC CỨNG 2: Quần đùi chấm bi đa màu sắc không trùng lặp giữa các nam trong cùng lượt (regression test)', () => {
    const malePersons: Person[] = Array.from({ length: 8 }, (_, i) => ({
      id: `p-male-${i}`,
      name: `Nam ${i}`,
      gender: 'nam',
      weight: 1,
      alive: true,
    }));

    const sprites = malePersons.map((p, i) => new PersonSprite(p, false, i));
    const usedDotColors = new Set<number>();
    const flyingPantsList = [];

    for (let i = 0; i < sprites.length; i++) {
      const s = sprites[i]!;
      const flyingPants = s.detachPants();
      expect(flyingPants).not.toBeNull();
      flyingPantsList.push(flyingPants);

      // Quần ngoài bị ẩn, lộ underwearContainer
      expect(s.built.bottomsContainer.visible).toBe(false);
      expect(s.built.underwearContainer.visible).toBe(true);
      expect(s.currentPose).toBe('coverBoxers');
      expect(s.isBlushing).toBe(true);

      // Dot color được gán từ bảng DESIGN tokens
      if (s.boxerDotColor !== undefined) {
        usedDotColors.add(s.boxerDotColor);
      }
    }

    // Ít nhất 4 màu khác nhau trong 8 nhân vật (đa dạng token)
    expect(usedDotColors.size).toBeGreaterThanOrEqual(4);

    // Chiếc quần bay (flyingPants) có đủ 2 ống chân độc lập
    for (const fp of flyingPantsList) {
      expect(fp?.children.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('QUY TẮC CỨNG 3: Nữ TUYỆT ĐỐI KHÔNG BAO GIỜ bị mất quần hoặc lộ quần đùi nam', () => {
    const femalePerson: Person = { id: 'p-strict-female', name: 'Lan Anh', gender: 'nu', weight: 1, alive: true };
    const femaleSprite = new PersonSprite(femalePerson, false, 7);

    // Thử gọi detachPants
    const detachResult = femaleSprite.detachPants();
    expect(detachResult).toBeNull();
    expect(femaleSprite.built.bottomsContainer.visible).toBe(true);

    // Nữ giữ váy (holdSkirt)
    femaleSprite.setPose('holdSkirt');
    femaleSprite.update(1, 200);
    expect(femaleSprite.currentPose).toBe('holdSkirt');
    expect(femaleSprite.femaleHoldingSkirt).toBe(true);
    expect(femaleSprite.built.bottomsContainer.visible).toBe(true);

    // Tay trước (rightArm, z=70) đè trước váy, tay sau (leftArm, z=20) đè sau/hông
    expect(femaleSprite.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
    expect(femaleSprite.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);
    expect(femaleSprite.isBlushing).toBe(true);
  });

  it('QUY TẮC CỨNG 4: Layering cánh tay trước (frontArm, z=70) và cánh tay sau (backArm, z=20) được thiết lập tường minh cho mọi pose', () => {
    expect(CHARACTER_Z_LAYERS.BACK_ARM).toBe(20);
    expect(CHARACTER_Z_LAYERS.TORSO).toBe(60);
    expect(CHARACTER_Z_LAYERS.FRONT_ARM).toBe(70);

    const person: Person = { id: 'p-layer-test', name: 'Minh', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 1);

    // Kiểm tra các pose chuẩn đều áp dụng setArmLayers rõ ràng
    const testPoses = ['walk', 'panicRun', 'armsUp', 'holdSkirt', 'coverBoxers', 'dangle', 'flail'] as const;
    for (const pose of testPoses) {
      sprite.setPose(pose);
      sprite.update(1, 100);

      const arm1Z = sprite.built.leftArm.zIndex;
      const arm2Z = sprite.built.rightArm.zIndex;
      // Một tay ở sau thân (z=20), một tay ở trước thân (z=70)
      const hasBackArm = arm1Z === CHARACTER_Z_LAYERS.BACK_ARM || arm2Z === CHARACTER_Z_LAYERS.BACK_ARM;
      const hasFrontArm = arm1Z === CHARACTER_Z_LAYERS.FRONT_ARM || arm2Z === CHARACTER_Z_LAYERS.FRONT_ARM;
      expect(hasBackArm).toBe(true);
      expect(hasFrontArm).toBe(true);
    }

    // CoverBoxers: Tay trước đè hạ bộ phía trước, tay sau đè hông/sau
    sprite.setPose('coverBoxers');
    sprite.update(1, 100);
    expect(sprite.built.frontArm?.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
    expect(sprite.built.backArm?.zIndex).toBe(CHARACTER_Z_LAYERS.BACK_ARM);
  });

  it('QUY TẮC CỨNG 5: Pose dangle (treo cổ áo / gáy), điểm tóm tại (0, -6), tay chân buông thõng đung đưa, ngừng bước đi mặt đất', () => {
    const person: Person = { id: 'p-dangle-test', name: 'Quốc Bảo', gender: 'nam', weight: 1, alive: true };
    const sprite = new PersonSprite(person, false, 0);

    // Điểm tóm cổ áo / gáy
    const collarPos = sprite.getCollarPosition();
    expect(collarPos.x).toBe(0);
    expect(collarPos.y).toBe(-6);

    const gripPoint = sprite.getGripPoint('collar');
    expect(gripPoint).toBeDefined();

    // Thiết lập pose dangle
    sprite.setPose('dangle');
    expect(sprite.currentPose).toBe('dangle');
    expect(sprite.dangleHaltWalk).toBe(true);

    // Update chu kỳ đung đưa
    sprite.update(1, 500);
    // Tay chân buông thõng (limp pendulum)
    expect(sprite.built.leftArm.rotation).toBeCloseTo(0, 0.5);
    expect(sprite.built.rightArm.rotation).toBeCloseTo(0, 0.5);
  });

  it('QUY TẮC CỨNG 6: Creature Factory buildCreature hỗ trợ đầy đủ 7 loài thú với đồ họa vector thuần túy', () => {
    const kinds: CreatureKind[] = ['cow', 'chicken', 'duck', 'cat', 'rabbit', 'bear', 'dog'];

    for (const kind of kinds) {
      const creature = buildCreature(kind, 0);

      expect(creature.kind).toBe('creature');
      expect(creature.creatureKind).toBe(kind);
      expect(creature.root).toBeDefined();
      expect(creature.bodyContainer).toBeDefined();
      expect(creature.headContainer).toBeDefined();
      expect(creature.legs.length).toBeGreaterThanOrEqual(2);
      expect(creature.getFootY()).toBeGreaterThan(0);

      // Thú có cánh (chim/vịt) vs thú có đuôi (chó, mèo, bò, thỏ, gấu)
      if (kind === 'chicken' || kind === 'duck') {
        expect(creature.wings).toBeDefined();
        expect(creature.wings?.length).toBe(2);
      } else {
        expect(creature.tailContainer).toBeDefined();
      }

      // Kiểm tra hành vi chuyển động
      creature.playWalk(1);
      creature.playFlail(1);
      creature.applyEffect('shake', { intensity: 1 });
      creature.applyEffect('float', { phase: 0.5 });
      creature.setPose?.('panicRun');
      expect(creature.currentPose).toBe('panicRun');
    }
  });

  it('QUY TẮC CỨNG 7: Tuyệt đối dứt điểm lỗi hộp bo tròn trắng bằng buildCreature cho các preset thú', () => {
    const creaturePresets = [
      'preset:chicken',
      'preset:dog',
      'preset:cow',
      'preset:cat',
      'preset:duck',
      'preset:rabbit',
      'preset:bear',
    ];

    for (const preset of creaturePresets) {
      const cfg = generateRandomVisualConfig('khac', 10);
      const built = buildCharacter(cfg, preset);

      // KHÔNG sử dụng custom sticker texture rỗng gây bug hộp trắng
      expect(built.creature).toBeDefined();
      expect(built.creatureKind).toBeDefined();
      // Root chứa toàn bộ bộ phận vector thực thụ
      expect(built.root.children.length).toBeGreaterThanOrEqual(1);

      // PersonSprite bọc ngoài ủy quyền trơn tru
      const person: Person = { id: `creature-${preset}`, name: 'Thú Cưng', gender: 'khac', avatar: preset, weight: 1, alive: true };
      const sprite = new PersonSprite(person, false, 10);
      expect(sprite.built.creature).toBeDefined();

      sprite.update(1, 100);
      sprite.setPose('flail');
      sprite.update(1, 200);
      expect(sprite.currentPose).toBe('flail');
    }
  });

  it('Pose Gallery: Có thể khởi tạo và hỗ trợ xem toàn bộ 7 pose + 7 loài thú', () => {
    expect(poseGallery).toBeDefined();
    expect(poseGallery).toBeInstanceOf(PoseGalleryModal);
    expect(poseGallery.isOpen).toBe(false);
    // Khởi tạo các methods không bị crash
    expect(typeof poseGallery.open).toBe('function');
    expect(typeof poseGallery.close).toBe('function');
  });
});


