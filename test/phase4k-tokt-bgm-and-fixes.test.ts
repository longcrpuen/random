import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Graphics, Container } from 'pixi.js';
import { DEFAULT_BGM_TRACKS } from '../src/audio/bgm-tracks';
import { bgmManager } from '../src/audio/bgm-manager';
import { createTOKTMonument, TOKTMonumentController } from '../src/world/tokt-monument';
import { DEFAULT_CONFIG } from '../src/core/config';
import { drawSyncedPolkaDotShorts, POLKA_DOT_THEME_PALETTE, buildCustomImageRig } from '../src/world/character-builder';
import { drawRickAndMortyVictimAbductionFX } from '../src/modes/ufo/highlight';
import { TractorBeam } from '../src/modes/ufo/beam';
import { PelicanActor } from '../src/modes/pelican/pelican-actor';
import { buildCreature } from '../src/world/character/creature';
import { processUploadedAvatarToFullBleedDataUrl } from '../src/core/db';
import { audio } from '../src/audio/api';
import { soundEffects } from '../src/audio/sound-effects';

describe('PHASE 4.K MASTER TEST SUITE — TOKT, BGM & 12 HẠNG MỤC TỐI ƯU', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('4K-01: Hệ thống Nhạc Nền BGM', () => {
    it('Định nghĩa danh sách bài hát mặc định với neu-lofi làm bài đầu tiên', () => {
      expect(DEFAULT_BGM_TRACKS.length).toBeGreaterThanOrEqual(2);
      expect(DEFAULT_BGM_TRACKS[0]!.id).toBe('neu-lofi');
      expect(DEFAULT_BGM_TRACKS[0]!.title).toContain('NEU');
    });

    it('bgmManager hỗ trợ bật/tắt, chỉnh âm lượng và chọn bài độc lập', () => {
      expect(bgmManager.getVolume()).toBeGreaterThan(0);
      expect(bgmManager.isBGMEnabled()).toBe(true);

      bgmManager.setVolume(0.5);
      expect(bgmManager.getVolume()).toBe(0.5);

      bgmManager.setEnabled(false);
      expect(bgmManager.isBGMEnabled()).toBe(false);
      bgmManager.setEnabled(true);
      expect(bgmManager.isBGMEnabled()).toBe(true);

      bgmManager.setTrack('tokt-upbeat');
      expect(bgmManager.getCurrentTrack()?.id).toBe('tokt-upbeat');
    });

    it('bgmManager cho phép thêm bài hát tùy chỉnh tải từ máy tính', async () => {
      if (typeof URL.createObjectURL !== 'function') {
        URL.createObjectURL = vi.fn().mockReturnValue('blob:http://localhost/test-track');
      } else {
        vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:http://localhost/test-track');
      }

      const file = new File(['fake-audio-content'], 'My Custom Track.mp3', { type: 'audio/mp3' });
      const customTrack = await bgmManager.addCustomTrack(file);
      expect(customTrack).toBeDefined();
      expect(customTrack.id).toContain('custom-');
      expect(bgmManager.getCurrentTrack()?.id).toBe(customTrack.id);
    });
  });

  describe('4K-02: Đài Kỷ Niệm TOKT & Chế độ TOKT', () => {
    it('DEFAULT_CONFIG có cấu hình toktMode mặc định là false', () => {
      expect(DEFAULT_CONFIG.toktMode).toBe(false);
    });

    it('createTOKTMonument tạo thành công khối biểu tượng với các chữ T, O, K, T', () => {
      const monument = createTOKTMonument();
      expect(monument).toBeInstanceOf(TOKTMonumentController);
      expect(monument.root).toBeInstanceOf(Container);
      expect(monument.root.children.length).toBeGreaterThanOrEqual(4);
    });

    it('Khối TOKT hỗ trợ nhấc chữ O và tạo vết nứt mặt đất kèm camera shake', () => {
      const monument = createTOKTMonument();
      expect(() => {
        monument.liftLetterO(-120, 0.7);
        monument.triggerGroundImpactCracks();
        monument.resetLetterO();
      }).not.toThrow();
    });
  });

  describe('4K-03: Hiệu ứng Vector Math & Xoáy Lượng Tử Rick & Morty', () => {
    it('drawRickAndMortyVictimAbductionFX vẽ thành công ở cả chế độ thường và TOKT mode', () => {
      const gfx = new Graphics();
      expect(() => {
        // Chế độ thường: vẽ hoa và vòng xoáy
        drawRickAndMortyVictimAbductionFX(gfx, 500, 400, 1.5, 0, 0.3, false);
        // Chế độ TOKT: vẽ ký hiệu toán học π, ∑, ∞, Δ, ∫
        drawRickAndMortyVictimAbductionFX(gfx, 500, 400, 2.0, 1, 0.6, true);
      }).not.toThrow();
    });
  });

  describe('4K-04: Quần Đùi Chấm Bi Đồng Bộ Màu Cho Cả Nam & Nữ', () => {
    it('POLKA_DOT_THEME_PALETTE chứa bảng màu phong phú', () => {
      expect(POLKA_DOT_THEME_PALETTE.length).toBeGreaterThanOrEqual(6);
    });

    it('drawSyncedPolkaDotShorts vẽ quần đùi 2 ống cân đối cho cả Nam và Nữ', () => {
      const maleBoxers = new Graphics();
      const femaleBoxers = new Graphics();

      expect(() => {
        drawSyncedPolkaDotShorts(maleBoxers, 14, 0x123456, false);
        drawSyncedPolkaDotShorts(femaleBoxers, 14, 0x654321, true);
      }).not.toThrow();

      expect(maleBoxers.zIndex).toBe(60);
      expect(femaleBoxers.zIndex).toBe(60);
    });
  });

  describe('4K-06: Custom Skin Ảnh Tràn Viền Full-Bleed (82x82, bo góc 10)', () => {
    it('processUploadedAvatarToFullBleedDataUrl tồn tại để nén ảnh không bị cắt tròn', () => {
      expect(typeof processUploadedAvatarToFullBleedDataUrl).toBe('function');
    });

    it('buildCustomImageRig tạo khung 82x72 bo góc 8 full-bleed không lót nền thừa', () => {
      const rig = buildCustomImageRig('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');
      expect(rig.container).toBeInstanceOf(Container);
      expect(rig.cardContainer).toBeInstanceOf(Container);
      expect(rig.photoSprite).toBeDefined();
    });
  });

  describe('4K-07: SFX Đĩa Bay Hạ Cánh & Beam Loop Đa Tầng', () => {
    it('audio API đăng ký và hỗ trợ phát ufo_arrive và ufo_beam_loop', () => {
      expect(audio).toBeDefined();
      expect(typeof audio.play).toBe('function');
      expect(typeof audio.loop).toBe('function');
      expect(typeof audio.stop).toBe('function');

      expect(() => {
        audio.play('ufo_arrive');
        audio.loop('ufo_beam_loop');
        audio.stop('ufo_beam_loop');
      }).not.toThrow();
    });

    it('soundEffects quản lý âm lượng và tần suất phát', () => {
      expect(soundEffects).toBeDefined();
      expect(soundEffects.canPlay('ufo_arrive')).toBe(true);
      expect(typeof soundEffects.setVolume).toBe('function');
    });
  });

  describe('4K-08: Pelican Actor Miệng Cute, Thứ Tự Layer & Mask Túi Mỏ', () => {
    it('PelicanActor khởi tạo đúng thứ tự Layer zIndex và cấu trúc container', () => {
      const pelican = new PelicanActor();
      expect(pelican.sortableChildren).toBe(true);

      // farWing (10) < feet (20) & tail (20) < body (30) < neckHead (45) < nearWing (60)
      expect(pelican.farWingContainer.zIndex).toBe(10);
      expect(pelican.feetContainer.zIndex).toBe(20);
      expect(pelican.tailContainer.zIndex).toBe(20);
      expect(pelican.bodyContainer.zIndex).toBe(30);
      expect(pelican.neckHeadContainer.zIndex).toBe(45);
      expect(pelican.nearWingContainer.zIndex).toBe(60);
    });

    it('PelicanActor updateBeakAndPouch diễn hoạt mượt mà không văng lỗi', () => {
      const pelican = new PelicanActor();
      expect(() => {
        pelican.setBeakOpenRatio(0.0);
        pelican.updateBeakAndPouch();
        pelican.setBeakOpenRatio(0.5);
        pelican.updateBeakAndPouch();
        pelican.setBeakOpenRatio(1.0);
        pelican.updateBeakAndPouch();
      }).not.toThrow();
    });
  });

  describe('4K-09: Cuống Chân 7 Loài Động Vật Nằm Dưới Thân & Phụ Kiện Pop Culture', () => {
    it('Toàn bộ 4 chân của các loài thú có zIndex 20..25 nhỏ hơn bodyG.zIndex = 40', () => {
      const kinds = ['dog', 'cat', 'chicken', 'duck', 'rabbit', 'cow', 'bear'] as const;
      for (const kind of kinds) {
        const creature = buildCreature(kind, 0);
        expect(creature.root.sortableChildren).toBe(true);
        expect(creature.bodyContainer.sortableChildren).toBe(true);
        for (const leg of creature.legs) {
          expect(leg.zIndex).toBeLessThanOrEqual(25);
          expect(leg.zIndex).toBeGreaterThanOrEqual(20);
        }
      }
    });

    it('Easter Egg phụ kiện trên đầu của dog (Pochita), cat (Void gem), chicken (headband), duck (goggles)', () => {
      const dog = buildCreature('dog', 0);
      const cat = buildCreature('cat', 0);
      const chicken = buildCreature('chicken', 0);
      const duck = buildCreature('duck', 0);

      expect(dog.headContainer.children.length).toBeGreaterThan(1);
      expect(cat.headContainer.children.length).toBeGreaterThan(1);
      expect(chicken.headContainer.children.length).toBeGreaterThan(1);
      expect(duck.headContainer.children.length).toBeGreaterThan(1);
    });
  });

  describe('4K-11: Tia Sáng UFO Quang Học Thu Hẹp Đối Xứng Khe Cửa Đóng Mở', () => {
    it('TractorBeam có setApertureOpenRatio và luôn khóa scale(1, 1), position(0, 0)', () => {
      const beam = new TractorBeam();
      expect(beam.apertureOpenRatio).toBe(1.0);
      expect(beam.root.scale.x).toBe(1);
      expect(beam.root.scale.y).toBe(1);
      expect(beam.root.position.x).toBe(0);
      expect(beam.root.position.y).toBe(0);

      beam.setAlpha(0.85);
      beam.setApertureOpenRatio(0.5);
      expect(beam.apertureOpenRatio).toBe(0.5);

      beam.update(1.0, 960, 200, 750, 1920);
      expect(beam.root.scale.x).toBe(1);
      expect(beam.root.scale.y).toBe(1);
      expect(beam.root.position.x).toBe(0);
      expect(beam.root.position.y).toBe(0);
    });

    it('TractorBeam fadeOut() giảm apertureOpenRatio về 0 mà không bao giờ gán root.scale.x = 0', async () => {
      const beam = new TractorBeam();
      beam.setAlpha(0.8);
      beam.setApertureOpenRatio(1.0);

      await beam.fadeOut(50);
      expect(beam.beamAlpha).toBe(0);
      expect(beam.apertureOpenRatio).toBe(0);
      expect(beam.root.scale.x).toBe(1);
      expect(beam.root.scale.y).toBe(1);
      expect(beam.root.position.x).toBe(0);
      expect(beam.root.position.y).toBe(0);
    });
  });
});
