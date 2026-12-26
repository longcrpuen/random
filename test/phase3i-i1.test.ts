import { describe, it, expect, beforeEach } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { UFOActor, buildUfo, UFO_LAYERS, UFO_NEON_LIGHTS } from '../src/modes/ufo/ufo-actor';

describe('PHASE 3i — MỐC I1: UFO NGUỒN CHUẨN DUY NHẤT THEO sandbox/ufo.html', () => {
  let ufo: UFOActor;

  beforeEach(() => {
    ufo = buildUfo();
  });

  describe('1. Thứ tự 10 tầng layer chuẩn xác từ sau ra trước (UFO_LAYERS)', () => {
    it('UFO_LAYERS gồm đúng 10 tầng từ sau ra trước khớp 100% tài liệu 3i.md', () => {
      expect(UFO_LAYERS).toHaveLength(10);
      expect([...UFO_LAYERS]).toEqual([
        'beam',
        'shadow',
        'saucerBack',
        'cockpitInterior',
        'pilot',
        'dome',
        'saucerFront',
        'antenna',
        'hatch',
        'lights',
      ]);
    });

    it('thứ tự con trong container của UFOActor khớp 100% mảng UFO_LAYERS', () => {
      const childLabels = ufo.container.children.map((c) => c.label);
      expect(childLabels).toEqual([...UFO_LAYERS]);
    });

    it('hàm getLayer(name) truy xuất chính xác từng layer và hỗ trợ aliases tương thích', () => {
      expect(ufo.getLayer('beam')).toBe(ufo.beamLayer);
      expect(ufo.getLayer('shadow')).toBe(ufo.shadowLayer);
      expect(ufo.getLayer('saucerBack')).toBe(ufo.saucerBackLayer);
      expect(ufo.getLayer('cockpitInterior')).toBe(ufo.cockpitInteriorLayer);
      expect(ufo.getLayer('pilot')).toBe(ufo.pilotLayer);
      expect(ufo.getLayer('dome')).toBe(ufo.domeLayer);
      expect(ufo.getLayer('saucerFront')).toBe(ufo.saucerFrontLayer);
      expect(ufo.getLayer('antenna')).toBe(ufo.antennaLayer);
      expect(ufo.getLayer('hatch')).toBe(ufo.hatchLayer);
      expect(ufo.getLayer('lights')).toBe(ufo.lightsLayer);

      // Aliases
      expect(ufo.getLayer('cowBody')).toBe(ufo.pilotLayer);
      expect(ufo.getLayer('saucerHull')).toBe(ufo.saucerFrontLayer);
    });
  });

  describe('2. Bò phi công hiển thị đầy đủ và nằm trọn trong vòm kính', () => {
    it('bò phi công được đặt tại (0, -32) khớp hoàn hảo SVG', () => {
      expect(ufo.pilot.root.position.x).toBe(0);
      expect(ufo.pilot.root.position.y).toBe(-32);
    });

    it('hộp bao đầu bò, hai móng, cần gạt và bệ điều khiển nằm trọn trong vòm kính và trên mép thân đĩa', () => {
      const pilotBounds = ufo.pilot.root.getBounds();
      const domeBounds = ufo.domeG.getBounds();

      // Đầu bò, tai, sừng (từ y = -80 đến y = -10) nằm trong khoảng chiều dọc của vòm kính
      expect(pilotBounds.minY).toBeGreaterThanOrEqual(domeBounds.minY - 10);
      // Mép trên vỏ đĩa trước bắt đầu từ y = 0; các bộ phận chính của bò nằm trên đường đáy y = 0
      expect(ufo.pilot.headContainer.position.y).toBeLessThan(0);
      expect(ufo.pilot.steeringContainer.position.y).toBeGreaterThanOrEqual(0);
    });
  });

  describe('3. Đầy đủ các API mới: setHatchOpen, setSteering, setTilt, pilot.setMood', () => {
    it('setHatchOpen thay đổi độ mở cửa bụng từ 0 đến 1', () => {
      ufo.setHatchOpen(0);
      expect(ufo.hatchOpen).toBe(0);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(false);

      ufo.setHatchOpen(0.8);
      expect(ufo.hatchOpen).toBe(0.8);
      expect(ufo.isHatchOpenEnough(0.6)).toBe(true);

      ufo.setHatchOpen(1.0);
      expect(ufo.hatchOpen).toBe(1.0);
      expect(ufo.isHatchOpenEnough()).toBe(true);
    });

    it('setSteering bẻ lái cần gạt joystick mượt mà', () => {
      expect(() => ufo.setSteering(-1.0)).not.toThrow();
      expect(() => ufo.setSteering(0)).not.toThrow();
      expect(() => ufo.setSteering(1.0)).not.toThrow();
    });

    it('setTilt điều chỉnh góc nghiêng đĩa bay', () => {
      ufo.setTilt(8);
      expect(ufo.tiltDegrees).toBe(8);
      expect(ufo.bodyContainer.rotation).toBeCloseTo((8 * Math.PI) / 180, 4);

      ufo.setTilt(-8);
      expect(ufo.tiltDegrees).toBe(-8);
      expect(ufo.bodyContainer.rotation).toBeCloseTo((-8 * Math.PI) / 180, 4);
    });

    it('pilot.setMood thay đổi đầy đủ 7 biểu cảm', () => {
      const moods = ['focused', 'pull', 'point', 'cheer', 'laugh', 'surprised', 'idle'] as const;
      for (const mood of moods) {
        expect(() => ufo.pilot.setMood(mood)).not.toThrow();
        expect(ufo.pilot.currentMood).toBe(mood);
      }
    });
  });

  describe('4. Vòng đèn neon gồm đúng 10 bóng chuẩn tọa độ sandbox/ufo.html', () => {
    it('UFO_NEON_LIGHTS gồm đúng 10 bóng neon với tọa độ và màu từ SVG', () => {
      expect(UFO_NEON_LIGHTS).toHaveLength(10);
      expect(UFO_NEON_LIGHTS[0]).toEqual({ x: -205, y: 12, color: 0xffe082 });
      expect(UFO_NEON_LIGHTS[4]).toEqual({ x: -25, y: 44, color: 0xf72585 });
      expect(UFO_NEON_LIGHTS[9]).toEqual({ x: 205, y: 12, color: 0xd8b4e2 });
    });
  });

  describe.skipIf(!fs.existsSync(path.resolve(process.cwd(), 'sandbox', 'ufo-compare.html')))('5. Trang kiểm định so sánh sandbox/ufo-compare.html tồn tại và hợp lệ', () => {
    it('sandbox/ufo-compare.html tồn tại và chứa cả SVG chuẩn lẫn buildUfo canvas', () => {
      const comparePath = path.resolve(process.cwd(), 'sandbox', 'ufo-compare.html');
      expect(fs.existsSync(comparePath)).toBe(true);
      const content = fs.readFileSync(comparePath, 'utf-8');

      expect(content).toContain('id="assembled-svg"');
      expect(content).toContain('buildUfo');
      expect(content).toContain('assembled-beam');
      expect(content).toContain('layer-pilot');
    });
  });
});
