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
import { CrowdManager, assertOnlySpawnedHumans } from '../src/world/crowd';
import { worldScene } from '../src/world/scene';
import { store } from '../src/core/store';
import { DEFAULT_CONFIG } from '../src/core/config';
import { ufoMode } from '../src/modes/ufo';
import { clawMode } from '../src/modes/claw';
import { tsunamiMode } from '../src/modes/tsunami';
import { pelicanMode } from '../src/modes/pelican';
import { auraDogMode } from '../src/modes/aura-dog';

import { Container } from 'pixi.js';
import {
  actors,
  PropActor,
  actorGallery,
  ActorGalleryModal,
  type ActorEffectName,
} from '../src/world/actors';
import { speech, SpeechManager } from '../src/world/speech';
import { world } from '../src/world/scene';
import { globalEventBus } from '../src/core/event-bus';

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

    // Thuộc bodyContainer theo manifest phân lớp độc lập PERSON_LAYERS (4D-10)
    expect(built.bodyContainer.children).toContain(built.leftPantLeg);
    expect(built.bodyContainer.children).toContain(built.rightPantLeg);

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

    // Cả 2 tay (rightArm & leftArm, z=70) đè trước váy (4B-03)
    expect(femaleSprite.built.rightArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
    expect(femaleSprite.built.leftArm.zIndex).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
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
      if (pose === 'holdSkirt' || pose === 'flail') {
        // Theo 4B-03, holdSkirt và flail đưa cả 2 tay lên layer trên trước thân (z=70)
        expect(arm1Z).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
        expect(arm2Z).toBe(CHARACTER_Z_LAYERS.FRONT_ARM);
      } else {
        // Một tay ở sau thân (z=20), một tay ở trước thân (z=70)
        const hasBackArm = arm1Z === CHARACTER_Z_LAYERS.BACK_ARM || arm2Z === CHARACTER_Z_LAYERS.BACK_ARM;
        const hasFrontArm = arm1Z === CHARACTER_Z_LAYERS.FRONT_ARM || arm2Z === CHARACTER_Z_LAYERS.FRONT_ARM;
        expect(hasBackArm).toBe(true);
        expect(hasFrontArm).toBe(true);
      }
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

describe('Phase 3e Actor Registry & Diễn Viên Toàn Cảnh (world.actors)', () => {
  it('cung cấp Actor Registry singleton world.actors và worldScene.actors theo đúng hợp đồng CONTRACTS.md', () => {
    expect(world.actors).toBe(actors);
    expect(worldScene.actors).toBe(actors);
    expect(typeof actors.register).toBe('function');
    expect(typeof actors.unregister).toBe('function');
    expect(typeof actors.get).toBe('function');
    expect(typeof actors.getAll).toBe('function');
    expect(typeof actors.getByKind).toBe('function');
    expect(typeof actors.applyEffectToAll).toBe('function');
    expect(typeof actors.applyEffectToKind).toBe('function');
    expect(typeof actors.resetAll).toBe('function');
    expect(typeof actors.clear).toBe('function');
  });

  it('đăng ký, tra cứu và phân loại đầy đủ 4 loại diễn viên: person, npc, creature, prop', () => {
    actors.clear();

    const personSprite = new PersonSprite({ id: 'act-p1', name: 'Trường Nam', gender: 'nam' }, false, 1);
    personSprite.kind = 'person';
    actors.register(personSprite);

    const npcSprite = new PersonSprite(null, true, 2);
    npcSprite.kind = 'npc';
    actors.register(npcSprite);

    const creatureActor = buildCreature('dog', 0);
    creatureActor.id = 'act-dog';
    actors.register(creatureActor);

    const propContainer = new Container();
    propContainer.position.set(100, 200);
    const propActor = new PropActor({ id: 'act-lamp', name: 'Cột đèn', root: propContainer });
    actors.register(propActor);

    expect(actors.getAll()).toHaveLength(4);
    expect(actors.get('act-p1')).toBe(personSprite);
    expect(actors.get('act-dog')).toBe(creatureActor);
    expect(actors.get('act-lamp')).toBe(propActor);

    expect(actors.getByKind('person')).toHaveLength(1);
    expect(actors.getByKind('person')[0]?.id).toBe('act-p1');

    expect(actors.getByKind('npc')).toHaveLength(1);
    expect(actors.getByKind('npc')[0]?.id).toBe(npcSprite.id);

    expect(actors.getByKind('creature')).toHaveLength(1);
    expect(actors.getByKind('creature')[0]?.id).toBe('act-dog');

    expect(actors.getByKind('prop')).toHaveLength(1);
    expect(actors.getByKind('prop')[0]?.id).toBe('act-lamp');

    // Unregister
    actors.unregister('act-lamp');
    expect(actors.getAll()).toHaveLength(3);
    expect(actors.get('act-lamp')).toBeUndefined();
  });

  it('PropActor cài đặt applyEffect hợp lý (lift bay lên/xoay, wind lắc, float nổi lềnh bềnh, shake rung) và resetActor', () => {
    const root = new Container();
    root.position.set(150, 250);
    const prop = new PropActor({ id: 'test-prop', root });

    // 1. lift: bay lên, xoay nhẹ
    prop.applyEffect('lift', { intensity: 1.0, direction: 1 });
    expect(root.y).toBeLessThan(250);
    expect(root.rotation).not.toBe(0);

    // 2. wind: skew theo hướng gió
    prop.resetActor();
    expect(root.y).toBe(250);
    expect(root.rotation).toBe(0);

    prop.applyEffect('wind', { intensity: 1.0, direction: -1 });
    expect(root.skew.x).toBeLessThan(0);

    // 3. float: trôi nổi bồng bềnh
    prop.resetActor();
    prop.applyEffect('float', { intensity: 1.0, phase: Math.PI / 2 });
    expect(root.y).not.toBe(250);

    // 4. highlight: đổi tint
    prop.applyEffect('highlight', { color: 0xff8fab });
    expect((root as unknown as { tint?: number }).tint).toBe(0xff8fab);

    // 5. shake: rung lắc
    prop.applyEffect('shake', { intensity: 1.0 });
    // root.x hoặc root.y bị dịch chuyển do jitter
    expect(root.x !== 150 || root.y !== 250).toBe(true);

    // 6. freeze: đứng yên tại vị trí gốc
    prop.applyEffect('freeze');
    expect(root.x).toBe(150);
    expect(root.y).toBe(250);

    // Reset hoàn toàn
    prop.resetActor();
    expect(root.x).toBe(150);
    expect(root.y).toBe(250);
    expect(root.rotation).toBe(0);
    expect(root.skew.x).toBe(0);
    expect((root as unknown as { tint?: number }).tint).toBe(0xffffff);
  });

  it('toàn bộ thực thể trong cảnh (người đặt tên, NPC, thú, props) đều tự động đồng bộ vào Actor Registry', () => {
    const persons: Person[] = [
      { id: 'sync-p1', name: 'Đức Huy', gender: 'nam', weight: 1, alive: true },
      { id: 'sync-p2', name: 'Mai Linh', gender: 'nu', weight: 1, alive: true },
    ];

    worldScene.populateCrowd(persons, 4);

    // Có ít nhất 2 person và 4 npc
    const registeredPersons = worldScene.actors.getByKind('person');
    const registeredNpcs = worldScene.actors.getByKind('npc');

    expect(registeredPersons.length).toBeGreaterThanOrEqual(2);
    expect(registeredPersons.some((p) => p.id === 'sync-p1')).toBe(true);
    expect(registeredPersons.some((p) => p.id === 'sync-p2')).toBe(true);
    expect(registeredNpcs.length).toBeGreaterThanOrEqual(4);

    // Props và thú cưng
    worldScene.buildWorld();
    const registeredProps = worldScene.actors.getByKind('prop');
    const registeredCreatures = worldScene.actors.getByKind('creature');

    expect(registeredProps.length).toBeGreaterThanOrEqual(3);
    expect(registeredCreatures.length).toBeGreaterThanOrEqual(1);
    expect(registeredCreatures.some((c) => c.id === 'creature-dog')).toBe(true);
  });

  it('applyEffectToAll và applyEffectToKind tác động đồng bộ lên mọi diễn viên', () => {
    const person = new PersonSprite({ id: 'eff-p', name: 'Hải', gender: 'nam' }, false, 1);
    person.kind = 'person';

    const creature = buildCreature('cat', 0);
    creature.id = 'eff-cat';

    const propRoot = new Container();
    propRoot.position.set(50, 100);
    const prop = new PropActor({ id: 'eff-lamp', root: propRoot });

    actors.clear();
    actors.register(person);
    actors.register(creature);
    actors.register(prop);

    // Tác động toàn bộ registry
    actors.applyEffectToAll('lift', { intensity: 1 });
    expect(person.currentPose).toBe('dangle');
    expect(creature.currentPose).toBe('flail');
    expect(propRoot.y).toBeLessThan(100);

    // Reset all
    actors.resetAll();
    expect(person.currentPose).toBe('walk');
    expect(propRoot.y).toBe(100);

    // Tác động chỉ kind prop
    actors.applyEffectToKind('prop', 'wind', { intensity: 1, direction: 1 });
    expect(propRoot.skew.x).toBeGreaterThan(0);
    expect(person.currentPose).toBe('walk');
  });
});

describe('Phase 3e Vòng Đời Thoại (SpeechManager Lifecycle & Invariants)', () => {
  it('cung cấp SpeechManager singleton speech theo đúng hợp đồng CONTRACTS.md', () => {
    expect(speech).toBeDefined();
    expect(speech).toBeInstanceOf(SpeechManager);
    expect(world.speech).toBe(speech);
    expect(typeof speech.say).toBe('function');
    expect(typeof speech.clearByOwner).toBe('function');
    expect(typeof speech.clearAll).toBe('function');
  });

  it('speech.say cập nhật bóng thoại, ghi nhận owner và tự động thu hồi khi hết ttl', async () => {
    const person: Person = { id: 'spk-p1', name: 'Quốc Bảo', gender: 'nam', weight: 1, alive: true };
    const crowd = new CrowdManager();
    crowd.setupCrowd([person], 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    const sprite = crowd.sprites[0]!;
    expect(sprite.bubble?.text).toBe('Quốc Bảo');

    // Nói câu thoại với ttl ngắn 80ms
    speech.say('spk-p1', 'UFO tới cứu tui với!', { owner: 'ufo', ttl: 80 });

    expect(sprite.bubble?.text).toBe('UFO tới cứu tui với!');
    expect(speech.isSpeaking('spk-p1')).toBe(true);
    expect(speech.getActiveCount()).toBe(1);
    expect(crowd.hasSpeakingToken('spk-p1')).toBe(true);

    // Chờ hết TTL
    await new Promise((resolve) => setTimeout(resolve, 120));

    // Bong bóng tự động quay về tên chuẩn
    expect(sprite.bubble?.text).toBe('Quốc Bảo');
    expect(speech.isSpeaking('spk-p1')).toBe(false);
    expect(speech.getActiveCount()).toBe(0);
    expect(crowd.hasSpeakingToken('spk-p1')).toBe(false);
  });

  it('speech.say hỗ trợ người qua đường (passerby/filler) và tự ẩn bóng thoại khi hết câu', async () => {
    const crowd = new CrowdManager();
    crowd.setupCrowd([], 1, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    const filler = crowd.sprites[0]!;
    expect(filler.isFiller).toBe(true);
    expect(filler.bubble).toBeNull();

    // Người qua đường phát ngôn
    speech.say(filler.id, 'Ủa có chuyện gì dợ bay?!', { owner: 'ambient', ttl: 80 });

    expect(filler.bubble).not.toBeNull();
    expect(filler.bubble?.text).toBe('Ủa có chuyện gì dợ bay?!');
    expect(filler.bubble?.root.visible).toBe(true);

    // Chờ hết TTL
    await new Promise((resolve) => setTimeout(resolve, 120));

    // Người qua đường: bong bóng tự ẩn hoàn toàn
    expect(filler.bubble?.root.visible ?? false).toBe(false);
    expect(speech.isSpeaking(filler.id)).toBe(false);
  });

  it('speech.clearByOwner chỉ xóa các câu thoại thuộc đúng owner đó', () => {
    const persons: Person[] = [
      { id: 'spk-owner-1', name: 'Anh Tuấn', gender: 'nam', weight: 1, alive: true },
      { id: 'spk-owner-2', name: 'Thị Lan', gender: 'nu', weight: 1, alive: true },
    ];
    const crowd = new CrowdManager();
    crowd.setupCrowd(persons, 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    const sp1 = crowd.sprites[0]!;
    const sp2 = crowd.sprites[1]!;

    speech.say('spk-owner-1', 'Đĩa bay kéo tui!', { owner: 'ufo', ttl: 5000 });
    speech.say('spk-owner-2', 'Cụ Chó cứu con!', { owner: 'aura-dog', ttl: 5000 });

    expect(speech.getActiveCount()).toBe(2);
    expect(sp1.bubble?.text).toBe('Đĩa bay kéo tui!');
    expect(sp2.bubble?.text).toBe('Cụ Chó cứu con!');

    // Chỉ dọn dẹp thoại của ufo
    speech.clearByOwner('ufo');

    expect(sp1.bubble?.text).toBe('Anh Tuấn');
    expect(speech.isSpeaking('spk-owner-1')).toBe(false);

    // Thoại của cụ chó vẫn còn nguyên
    expect(sp2.bubble?.text).toBe('Cụ Chó cứu con!');
    expect(speech.isSpeaking('spk-owner-2')).toBe(true);
    expect(speech.getActiveCount()).toBe(1);

    speech.clearAll();
    expect(sp2.bubble?.text).toBe('Thị Lan');
    expect(speech.getActiveCount()).toBe(0);
  });

  it('sự kiện round:end tự động dọn sạch 100% câu thoại và khôi phục bong bóng tên', () => {
    const person: Person = { id: 'spk-rnd', name: 'Bảo Ngọc', gender: 'nu', weight: 1, alive: true };
    const crowd = new CrowdManager();
    crowd.setupCrowd([person], 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    const sp = crowd.sprites[0]!;
    speech.say('spk-rnd', 'Sắp hết lượt rùi!', { owner: 'pelican', ttl: 5000 });
    expect(sp.bubble?.text).toBe('Sắp hết lượt rùi!');

    // Giả lập sự kiện round:end phát ra từ Engine
    globalEventBus.emit('round:end', { round: 1 });

    // Thoại tự thu hồi ngay lập tức
    expect(sp.bubble?.text).toBe('Bảo Ngọc');
    expect(speech.getActiveCount()).toBe(0);
  });

  it('BẮT BUỘC: Khi captionsEnabled() === false thì speech.say không làm gì cả (strict no-op)', () => {
    const person: Person = { id: 'spk-nocap', name: 'Minh Hằng', gender: 'nu', weight: 1, alive: true };
    const crowd = new CrowdManager();
    crowd.setupCrowd([person], 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    const sp = crowd.sprites[0]!;
    expect(sp.bubble?.text).toBe('Minh Hằng');

    // Tắt câu thoại
    setCaptionsProvider(() => false);

    speech.say('spk-nocap', 'Không được hiện câu này!', { owner: 'ufo', ttl: 3000 });

    // Không có gì thay đổi
    expect(sp.bubble?.text).toBe('Minh Hằng');
    expect(speech.isSpeaking('spk-nocap')).toBe(false);
    expect(speech.getActiveCount()).toBe(0);

    // Bật lại
    setCaptionsProvider(() => true);
  });

  it('checkSceneInvariants không bắt nhầm thoại hợp lệ khi speech manager đang phát ngôn', () => {
    const person: Person = { id: 'spk-inv', name: 'Đăng Khoa', gender: 'nam', weight: 1, alive: true };
    store.createList('Test Speech Inv ' + Date.now(), [person]);

    const crowd = new CrowdManager();
    crowd.setupCrowd([person], 0, 1200, 460, 800);
    speech.setCrowdManager(crowd);

    store.setRunning(true);
    speech.say('spk-inv', 'Thoại hợp lệ từ UFO!', { owner: 'ufo', ttl: 2000 });

    // Kiểm tra bất biến: không có lỗi INVALID_BUBBLE
    const violations = crowd.checkSceneInvariants();
    expect(violations.some((v) => v.type === 'INVALID_BUBBLE')).toBe(false);

    speech.clearAll();
    store.setRunning(false);
  });
});

describe('Phase 3e Actor Gallery Modal & Effect Verification', () => {
  it('ActorGalleryModal khởi tạo, hỗ trợ xem và thử nghiệm hiệu ứng thành công 100%', () => {
    expect(actorGallery).toBeDefined();
    expect(actorGallery).toBeInstanceOf(ActorGalleryModal);
    expect(actorGallery.isOpen).toBe(false);

    // Đăng ký đủ 4 loại
    actors.clear();
    const p = new PersonSprite({ id: 'gal-p', name: 'Phú', gender: 'nam' }, false, 1);
    p.kind = 'person';
    const npc = new PersonSprite(null, true, 2);
    npc.kind = 'npc';
    const c = buildCreature('dog', 0);
    c.id = 'gal-c';
    const prop = new PropActor({ id: 'gal-prop', root: new Container() });

    actors.register(p);
    actors.register(npc);
    actors.register(c);
    actors.register(prop);

    // Thử từng hiệu ứng
    const effects: ActorEffectName[] = ['lift', 'wind', 'float', 'panic', 'freeze', 'highlight', 'shake'];
    for (const eff of effects) {
      const result = actorGallery.testSingleEffect(eff);
      expect(result.total).toBe(4);
      expect(result.responsive).toBe(4);
      expect(result.unresponsive).toHaveLength(0);
    }
  });
});

describe('Phase 3e Tái hiện tự động 30 lượt liên tiếp (All 5 Modes + Speech Lifecycle)', () => {
  it('chạy 30 lượt liên tiếp qua mọi mode kèm thoại: 0 vi phạm INVALID_BUBBLE, mọi diễn viên reset sạch sẽ', async () => {
    const testPersons: Person[] = Array.from({ length: 25 }, (_, i) => ({
      id: `p3e-sim-${i + 1}`,
      name: `Thành Viên ${i + 1}`,
      gender: i % 3 === 0 ? 'nu' : i % 3 === 1 ? 'nam' : 'khac',
      weight: (i % 3) + 1,
      alive: true,
    }));

    store.createList('Test 30 Rounds 3e ' + Date.now(), testPersons);
    worldScene.populateCrowd(testPersons, 5);

    const modes = [ufoMode, clawMode, tsunamiMode, pelicanMode, auraDogMode];
    const owners = ['ufo', 'claw', 'tsunami', 'pelican', 'aura-dog'];

    for (let round = 1; round <= 30; round++) {
      const modeIdx = (round - 1) % modes.length;
      const mode = modes[modeIdx]!;
      const owner = owners[modeIdx]!;

      const currentPersons = store.getState().persons;
      const aliveEligible = currentPersons.filter((p) => p.alive && p.weight > 0);
      const chosenCount = Math.min((round % 5) + 1, aliveEligible.length);
      const chosen = aliveEligible.slice(0, chosenCount);

      if (chosen.length === 0) break;

      const ctx: PickModeContext = {
        config: {
          ...DEFAULT_CONFIG,
          picksPerRound: chosenCount,
          soundOn: false,
          showFunnyCaptions: true,
        } as unknown as Config,
        round,
        reportProgress: () => {},
      };

      store.setRunning(true);

      // Bắn câu thoại qua SpeechManager trong lượt
      if (chosen[0]) {
        speech.say(chosen[0].id, `Á á á lượt ${round} tới rồi!`, { owner, ttl: 400 });
      }

      await mode.run(ctx, chosen);

      store.setRunning(false);

      // Cuối lượt: dọn dẹp sạch bằng resetAll()
      const resetResult = worldScene.resetAll();

      // BẤT BIẾN: Cảnh 100% sạch sẽ, không còn thoại rò rỉ, không vi phạm
      expect(resetResult.clean).toBe(true);
      expect(resetResult.violations).toHaveLength(0);
      expect(speech.getActiveCount()).toBe(0);

      // Mọi sprite có tên phải quay về tên chuẩn
      for (const sprite of worldScene.crowdManager.sprites) {
        if (!sprite.isFiller && sprite.bubble && sprite.alive) {
          expect(sprite.bubble.text).not.toContain('Á á á');
          expect(sprite.bubble.text).not.toBe('???');
        }
      }
    }
  }, 15000);
});

describe('Phase 3f Zero Orphan NPCs & Strict Human Invariants', () => {
  it('buildWorld() loại bỏ 100% sinh viên mồ côi (chỉ giữ ghế đá, xe đẩy, xe buýt, chó)', () => {
    worldScene.actors.clear();
    worldScene.setBackdropTheme('neu');
    worldScene.buildWorld();

    // Không có bất kỳ diễn viên nào có id npc-student-*
    const npcs = worldScene.actors.getByKind('npc');
    const studentNpcs = npcs.filter((a) => a.id.startsWith('npc-student-'));
    expect(studentNpcs).toHaveLength(0);

    // Props chỉ là các vật thể vô tri hợp lệ và xe buýt
    const props = worldScene.actors.getByKind('prop');
    expect(props.length).toBeGreaterThanOrEqual(3);
    for (const p of props) {
      expect(p.id).not.toContain('student');
    }

    // Chó nhỏ giữ nguyên
    const creatures = worldScene.actors.getByKind('creature');
    expect(creatures.some((c) => c.id === 'creature-dog')).toBe(true);

    // neuController không còn quản lý studentSprites
    expect(worldScene.neuController?.studentSprites).toHaveLength(0);
  });

  it('populateCrowd và assertOnlySpawnedHumans kiểm soát nghiêm ngặt: số người = tên + qua đường', () => {
    worldScene.actors.clear();
    const namedPersons: Person[] = [
      { id: 'p3f-1', name: 'Ngọc Trâm', gender: 'nu', weight: 1, alive: true },
      { id: 'p3f-2', name: 'Bảo Long', gender: 'nam', weight: 1, alive: true },
      { id: 'p3f-3', name: 'Hoàng Yến', gender: 'nu', weight: 1, alive: true },
    ];

    worldScene.populateCrowd(namedPersons, 6);

    const audit = assertOnlySpawnedHumans(worldScene.crowdManager);
    expect(audit.valid).toBe(true);
    expect(audit.namedHumansCount).toBe(3);
    expect(audit.fillerHumansCount).toBe(6);
    expect(audit.totalHumansCount).toBe(9);
    expect(audit.orphanActors).toHaveLength(0);
    expect(audit.orphanEntities).toHaveLength(0);

    // Khi fillerCount = 0: chỉ có đúng 3 người chơi có tên trong cảnh
    worldScene.populateCrowd(namedPersons, 0);
    const zeroFillerAudit = assertOnlySpawnedHumans(worldScene.crowdManager);
    expect(zeroFillerAudit.namedHumansCount).toBe(3);
    expect(zeroFillerAudit.fillerHumansCount).toBe(0);
    expect(zeroFillerAudit.totalHumansCount).toBe(3);
  });

  it('assertOnlySpawnedHumans phát hiện và ném lỗi ngay khi có NPC mồ côi hoặc sinh viên lạ', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'test-p1', name: 'Thu Thảo', gender: 'nu', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 2, 1200, 460, 800);

    // Bình thường: Hợp lệ
    expect(() => assertOnlySpawnedHumans(crowd)).not.toThrow();

    // Giả lập tiêm một NPC mồ côi (npc-student-99) vào Actor Registry
    const fakeStudent = new PropActor({
      id: 'npc-student-99',
      name: 'Sinh viên lạ',
      root: new Container(),
    });
    fakeStudent.kind = 'npc';
    actors.register(fakeStudent);

    // Bắt buộc phải phát hiện vi phạm
    expect(() => assertOnlySpawnedHumans(crowd)).toThrow(/VI PHẠM BẤT BIẾN/);

    // Dọn sạch diễn viên giả
    actors.unregister('npc-student-99');
    expect(() => assertOnlySpawnedHumans(crowd)).not.toThrow();
  });
});

describe('Phase 3f Stage Bounds & Actor Scale Distribution', () => {
  it('toàn bộ nhân vật được spawn và tuần tra nghiêm ngặt trong stage.bounds và stage.clamp', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'sb-1', name: 'Hương Giang', gender: 'nu', weight: 1, alive: true },
      { id: 'sb-2', name: 'Tuấn Anh', gender: 'nam', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 4, 1920, 600, 1080);

    const bounds = crowd.getStageBounds();

    // 1. Kiểm tra vị trí spawn ban đầu
    for (const sprite of crowd.sprites) {
      expect(sprite.x).toBeGreaterThanOrEqual(bounds.xMin);
      expect(sprite.x).toBeLessThanOrEqual(bounds.xMax);
      expect(sprite.y).toBeGreaterThanOrEqual(bounds.yMin - 35);
      expect(sprite.y).toBeLessThanOrEqual(bounds.yMax + 45);
    }

    // 2. Cho di chuyển tuần tra 60 frame (1 giây ở 60fps)
    for (let f = 0; f < 60; f++) {
      crowd.update(1.0, 1920);
    }

    // Mọi nhân vật vẫn phải nằm hoàn toàn trong stage.bounds
    for (const sprite of crowd.sprites) {
      expect(sprite.x).toBeGreaterThanOrEqual(bounds.xMin);
      expect(sprite.x).toBeLessThanOrEqual(bounds.xMax);
      expect(sprite.root.x).toBeGreaterThanOrEqual(bounds.xMin);
      expect(sprite.root.x).toBeLessThanOrEqual(bounds.xMax);
    }
  });

  it('setActorScale điều chỉnh tỉ lệ phóng to, khoảng cách né tránh và lưới bong bóng', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'scale-p', name: 'Kim Ngân', gender: 'nu', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 2, 1200, 460, 800);

    // Mặc định 'lon' = 1.35
    expect(crowd.actorScaleMultiplier).toBe(1.35);

    // Chuyển sang 'vua' (1.0)
    crowd.setActorScale('vua');
    expect(crowd.actorScaleMultiplier).toBe(1.0);
    const sprite = crowd.sprites[0]!;
    expect(sprite.baseScale).toBeLessThanOrEqual(1.15);

    // Chuyển sang 'rat_lon' (1.7)
    crowd.setActorScale('rat_lon');
    expect(crowd.actorScaleMultiplier).toBe(1.7);
    expect(sprite.baseScale).toBeGreaterThanOrEqual(1.25);
  });

  it('setFillerCount phản hồi tức thì mà không làm xáo trộn người chơi có tên', () => {
    const crowd = new CrowdManager();
    const persons: Person[] = [
      { id: 'react-1', name: 'Thanh Thảo', gender: 'nu', weight: 1, alive: true },
      { id: 'react-2', name: 'Minh Quân', gender: 'nam', weight: 1, alive: true },
    ];
    crowd.setupCrowd(persons, 3, 1200, 460, 800);

    expect(crowd.sprites).toHaveLength(5); // 2 tên + 3 filler

    // Tăng tức thì lên 7 filler
    crowd.setFillerCount(7);
    expect(crowd.sprites).toHaveLength(9); // 2 tên + 7 filler
    expect(crowd.sprites.filter((s) => !s.isFiller)).toHaveLength(2);

    // Giảm tức thì về 1 filler
    crowd.setFillerCount(1);
    expect(crowd.sprites).toHaveLength(3); // 2 tên + 1 filler
    expect(crowd.sprites.filter((s) => !s.isFiller)).toHaveLength(2);
  });
});

describe('Phase 3f Expanded Speech API for Any Actor & Pets', () => {
  it('speech.say hỗ trợ phát ngôn cho thú cưng (creature-dog) và tự động dọn dẹp', async () => {
    setCaptionsProvider(() => true);

    const dog = buildCreature('dog', 0);
    dog.id = 'creature-dog-test';
    dog.root.x = 450;
    dog.root.y = 520;
    actors.register(dog);

    // Bắn câu thoại vào thú cưng
    speech.say('creature-dog-test', 'Gâu gâu! Em là cún con!', { owner: 'aura-dog', ttl: 150 });
    expect(speech.isSpeaking('creature-dog-test')).toBe(true);

    // Cập nhật tọa độ bám theo thú cưng
    dog.root.x = 480;
    speech.update(1.0);

    // Đợi hết TTL (150ms)
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Thoại tự thu hồi sạch sẽ
    expect(speech.isSpeaking('creature-dog-test')).toBe(false);
    expect(speech.getActiveCount()).toBe(0);

    actors.unregister('creature-dog-test');
  });

  it('speech.say hỗ trợ phát ngôn cho PropActor và dọn sạch khi gọi clearAll()', () => {
    setCaptionsProvider(() => true);

    const busRoot = new Container();
    busRoot.x = 200;
    busRoot.y = 300;
    const bus = new PropActor({ id: 'prop-bus-test', name: 'Xe buýt NEU', root: busRoot });
    actors.register(bus);

    speech.say('prop-bus-test', 'Bíp bíp! Xe buýt tới bến!', { owner: 'ufo', ttl: 5000 });
    expect(speech.isSpeaking('prop-bus-test')).toBe(true);

    // Gọi clearAll()
    speech.clearAll();
    expect(speech.isSpeaking('prop-bus-test')).toBe(false);
    expect(speech.getActiveCount()).toBe(0);

    actors.unregister('prop-bus-test');
  });
});



