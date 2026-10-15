import { describe, it, expect } from 'vitest';
import {
  buildCreature,
  parseCreatureKind,
  buildCreatureAvatar,
  type CreatureKind,
  type BackgroundCreatureKind,
} from '../src/world/character/creature';
import { buildCowPilot, type CowPilotMood } from '../src/world/character/pilot';
import { STROKE_COLOR } from '../src/world/style/stylekit';

describe('PHASE 3f — THÚ CƯNG & BÒ PHI CÔNG (CREATURES & COW PILOT)', () => {
  describe('1. 7 Loài thú Preset & Thú nền (buildCreature)', () => {
    const kinds: BackgroundCreatureKind[] = [
      'cow',
      'chicken',
      'duck',
      'cat',
      'rabbit',
      'bear',
      'dog',
      'bird',
    ];

    it('1.1. Khởi tạo thành công đầy đủ 7 loài thú preset + chim nền', () => {
      for (const kind of kinds) {
        const creature = buildCreature(kind, 0);

        expect(creature.kind).toBe('creature');
        expect(creature.creatureKind).toBe(kind === 'bird' ? ('bird' as unknown as CreatureKind) : kind);
        expect(creature.root).toBeDefined();
        expect(creature.bodyContainer).toBeDefined();
        expect(creature.headContainer).toBeDefined();
        expect(creature.legs).toBeDefined();
        expect(creature.legs.length).toBeGreaterThanOrEqual(2);
        expect(creature.getFootY()).toBeGreaterThan(0);

        // Kiểm tra cánh (chicken, duck, bird) hoặc đuôi (cow, cat, rabbit, bear, dog, bird)
        if (kind === 'chicken' || kind === 'duck' || kind === 'bird') {
          expect(creature.wings).toBeDefined();
          expect(creature.wings?.length).toBe(2);
        }
        if (kind !== 'duck' && kind !== 'chicken') {
          expect(creature.tailContainer).toBeDefined();
        }
      }
    });

    it('1.2. Chu kỳ đi bộ cute playWalk(delta) và vùng vẫy playFlail(delta)', () => {
      const cow = buildCreature('cow', 0);
      expect(cow.bodyContainer.y).toBeDefined();

      // Diễn hoạt đi bộ nhún nhảy
      cow.playWalk(1.0);
      expect(cow.bodyContainer.scale.x).not.toBeNaN();
      expect(cow.bodyContainer.scale.y).not.toBeNaN();
      expect(cow.headContainer.rotation).not.toBeNaN();

      // Diễn hoạt vùng vẫy khi hoảng loạn / bị hút
      cow.playFlail(1.0);
      expect(cow.bodyContainer.rotation).not.toBeNaN();
      expect(cow.legs[0]?.rotation).not.toBeNaN();

      // Vị trí không bị crash
      expect(cow.root.x).toBe(0);
      expect(cow.root.y).toBe(0);
    });

    it('1.3. Hỗ trợ đầy đủ các tư thế hoạt cảnh (Poses: walk, flail, dangle, panicRun, armsUp)', () => {
      const dog = buildCreature('dog', 0);

      dog.setPose('walk');
      expect(dog.currentPose).toBe('walk');

      dog.setPose('dangle');
      expect(dog.currentPose).toBe('dangle');
      expect(dog.legs[0]?.rotation).toBeCloseTo(0.2, 0.1);

      dog.setPose('armsUp');
      expect(dog.currentPose).toBe('armsUp');

      dog.setPose('flail');
      expect(dog.currentPose).toBe('flail');

      // Khôi phục actor sạch sẽ
      dog.resetActor();
      expect(dog.currentPose).toBe('walk');
      expect(dog.bodyContainer.rotation).toBe(0);
    });

    it('1.4. Phản ứng với toàn bộ 7 hiệu ứng Actor Registry (lift, wind, float, panic, freeze, highlight, shake)', () => {
      const cat = buildCreature('cat', 0);

      // 1. Lift & Panic
      cat.applyEffect('lift');
      expect(cat.currentPose).toBe('flail');

      cat.applyEffect('panic');
      expect(cat.currentPose).toBe('flail');

      // 2. Float
      cat.applyEffect('float');
      expect(cat.currentPose).toBe('dangle');

      // 3. Highlight
      cat.applyEffect('highlight', { color: 0xffd166 });
      expect(cat.bodyContainer.tint).toBe(0xffd166);

      // 4. Wind
      cat.applyEffect('wind', { direction: 1, intensity: 1.5 });
      expect(cat.bodyContainer.skew.x).toBeCloseTo(0.3, 0.05);

      // 5. Shake
      cat.applyEffect('shake', { intensity: 1.0 });
      expect(cat.bodyContainer.x).not.toBe(0);

      // 6. Freeze
      cat.applyEffect('freeze');
      expect(cat.bodyContainer.rotation).toBe(0);

      // Reset
      cat.resetActor();
      expect(cat.bodyContainer.tint).toBe(0xffffff);
    });

    it('1.5. Hỗ trợ co giãn kích thước theo actorScale (1.0, 1.35, 1.7)', () => {
      const rabbit = buildCreature('rabbit', 0, 1.0);
      const baseFootY = rabbit.getFootY();

      rabbit.setScale(1.35);
      expect(rabbit.root.scale.x).toBeCloseTo(1.35, 0.01);
      expect(rabbit.getFootY()).toBeCloseTo(baseFootY * 1.35, 0.1);

      rabbit.setScale(1.7);
      expect(rabbit.root.scale.x).toBeCloseTo(1.7, 0.01);
      expect(rabbit.getFootY()).toBeCloseTo(baseFootY * 1.7, 0.1);
    });
  });

  describe('2. Khắc phục triệt để lỗi Debug khối trắng bo góc & Avatar Sticker', () => {
    it('2.1. parseCreatureKind nhận diện chính xác các tiền tố và định dạng', () => {
      expect(parseCreatureKind('cow')).toBe('cow');
      expect(parseCreatureKind('preset:chicken')).toBe('chicken');
      expect(parseCreatureKind('preset:duck')).toBe('duck');
      expect(parseCreatureKind('preset:dog')).toBe('dog');
      expect(parseCreatureKind('bird')).toBe('bird');
      expect(parseCreatureKind('data:image/svg+xml;...cat...')).toBe('cat');
      expect(parseCreatureKind('unknown-avatar-file.png')).toBeNull();
    });

    it('2.2. buildCreature với ảnh tải lên tùy chỉnh (Custom Mascot): luôn có mặt vector dự phòng, KHÔNG BAO GIỜ bị khối trắng rỗng', () => {
      const customAvatarUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      const customCreature = buildCreature(customAvatarUrl, 0);

      expect(customCreature.isCustomAvatar).toBe(true);
      expect(customCreature.bodyContainer.children.length).toBeGreaterThanOrEqual(3);

      // Có bóng đổ, chân hoạt hình nhún nhảy và mặt hoạt hình fallback
      expect(customCreature.legs.length).toBe(2);
      expect(customCreature.getFootY()).toBeGreaterThan(0);

      // Diễn hoạt trơn tru
      customCreature.playWalk(1);
      customCreature.playFlail(1);
      expect(customCreature.bodyContainer.scale.x).not.toBeNaN();
    });

    it('2.3. buildCreatureAvatar tạo huy hiệu Sticker vector chuẩn StyleKit', () => {
      const avatar = buildCreatureAvatar('cow', 64);
      expect(avatar).toBeDefined();
      expect(avatar.children.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('3. Chú Bò Phi Công (Cow Pilot cho UFO — buildCowPilot)', () => {
    it('3.1. Tạo thành công Cow Pilot với đầy đủ nửa thân trên, buồng lái và cần gạt', () => {
      const pilot = buildCowPilot();

      expect(pilot.kind).toBe('creature');
      expect(pilot.pilotKind).toBe('cow');
      expect(pilot.root).toBeDefined();
      expect(pilot.bodyContainer).toBeDefined();
      expect(pilot.headContainer).toBeDefined();
      expect(pilot.steeringContainer).toBeDefined();
      expect(pilot.leftEarContainer).toBeDefined();
      expect(pilot.rightEarContainer).toBeDefined();
      expect(pilot.leftArmContainer).toBeDefined();
      expect(pilot.rightArmContainer).toBeDefined();
      expect(pilot.gogglesContainer).toBeDefined();
      expect(pilot.faceContainer).toBeDefined();

      expect(pilot.currentMood).toBe('idle');
      expect(pilot.steeringDirection).toBe(0);
      expect(pilot.isExcited).toBe(false);
    });

    it('3.2. setSteering(direction) bẻ lái trái/phải mượt mà trong giới hạn [-1, 1]', () => {
      const pilot = buildCowPilot();

      pilot.setSteering(-0.8);
      expect(pilot.steeringDirection).toBe(-0.8);

      pilot.setSteering(1.0);
      expect(pilot.steeringDirection).toBe(1.0);

      // Kẹp an toàn khi vượt ngưỡng
      pilot.setSteering(-2.5);
      expect(pilot.steeringDirection).toBe(-1.0);

      pilot.setSteering(3.0);
      expect(pilot.steeringDirection).toBe(1.0);
    });

    it('3.3. Hỗ trợ trọn vẹn 7 biểu cảm (Moods) của Chú Bò Phi Công', () => {
      const pilot = buildCowPilot();
      const moods: CowPilotMood[] = [
        'idle',
        'focused',
        'pull',
        'cheer',
        'laugh',
        'point',
        'surprised',
      ];

      for (const mood of moods) {
        pilot.setMood(mood);
        expect(pilot.currentMood).toBe(mood);

        // Khi 'focused', kính bảo hộ trượt xuống tầm mắt
        if (mood === 'focused') {
          expect(pilot.gogglesContainer.y).toBe(-8);
        } else if (mood === 'surprised') {
          expect(pilot.gogglesContainer.y).toBe(-18);
        } else {
          expect(pilot.gogglesContainer.y).toBe(-13);
        }
      }
    });

    it('3.4. setExcited(boolean) kích hoạt chế độ phấn khích và reo mừng', () => {
      const pilot = buildCowPilot();

      pilot.setExcited(true);
      expect(pilot.isExcited).toBe(true);
      expect(pilot.currentMood).toBe('cheer');

      pilot.setExcited(false);
      expect(pilot.isExcited).toBe(false);
      expect(pilot.currentMood).toBe('idle');
    });

    it('3.5. update(delta) diễn hoạt chớp mắt, lắc tai, nhịp thở và bẻ lái cần gạt', () => {
      const pilot = buildCowPilot();

      expect(pilot.headContainer.y).toBeDefined();
      pilot.setSteering(0.7);

      // Chạy 10 frame update
      for (let f = 0; f < 10; f++) {
        pilot.update(1.0);
      }

      expect(pilot.headContainer.y).not.toBeNaN();
      expect(pilot.headContainer.rotation).not.toBeNaN();
      expect(pilot.leftEarContainer.rotation).not.toBeNaN();
      expect(pilot.rightEarContainer.rotation).not.toBeNaN();
    });

    it('3.6. Phản ứng với các hiệu ứng Actor Registry (applyEffect & resetActor)', () => {
      const pilot = buildCowPilot();

      pilot.applyEffect('panic');
      expect(pilot.currentMood).toBe('surprised');

      pilot.applyEffect('lift');
      expect(pilot.currentMood).toBe('pull');

      pilot.applyEffect('highlight', { color: 0xffd166 });

      pilot.resetActor?.();
      expect(pilot.currentMood).toBe('idle');
      expect(pilot.steeringDirection).toBe(0);
      expect(pilot.isExcited).toBe(false);
    });
  });

  describe('4. Đồng bộ Ngôn ngữ Nét vẽ StyleKit (#6B3A5B)', () => {
    it('4.1. Màu viền chuẩn mực StyleKit 0x6b3a5b', () => {
      expect(STROKE_COLOR).toBe(0x6b3a5b);
    });

    it('4.2. Tất cả các loài thú và Cow Pilot đều đồng bộ cùng một họ hình ảnh vector', () => {
      const kinds: BackgroundCreatureKind[] = [
        'cow',
        'chicken',
        'duck',
        'cat',
        'rabbit',
        'bear',
        'dog',
        'bird',
      ];

      for (const kind of kinds) {
        const c = buildCreature(kind, 0);
        expect(c.root.children.length).toBeGreaterThanOrEqual(1);
      }

      const pilot = buildCowPilot();
      expect(pilot.root.children.length).toBeGreaterThanOrEqual(1);
    });
  });
});
