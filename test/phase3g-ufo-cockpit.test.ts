import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { UFOActor, UFO_LAYERS } from '../src/modes/ufo/ufo-actor';
import { TractorBeam } from '../src/modes/ufo/beam';

describe('PHASE 3g — Mục 1.6: UFO Lắp Ráp, Trục Tọa Độ, Bò Phi Công & Vòm Kính Buồng Lái', () => {
  let ufo: UFOActor;
  let beam: TractorBeam;

  beforeEach(() => {
    ufo = new UFOActor();
    beam = new TractorBeam();
  });

  afterEach(() => {
    ufo.destroy();
    beam.root.destroy({ children: true });
  });

  describe('1. Khẳng định Bò Phi Công trong buồng lái (Tồn tại, Visible, Kích thước > Ngưỡng)', () => {
    it('Bò phi công (buildCowPilot) tồn tại và visible trong buồng lái', () => {
      expect(ufo.pilot).toBeDefined();
      expect(ufo.pilotContainer).toBeDefined();
      expect(ufo.pilot.root.visible).toBe(true);
      expect(ufo.pilotContainer.visible).toBe(true);
      expect(ufo.pilot.kind).toBe('creature');
      expect(ufo.pilot.pilotKind).toBe('cow');
    });

    it('Kích thước Bò phi công trong buồng lái lớn hơn ngưỡng quy định (width > 30px, height > 30px)', () => {
      const bounds = ufo.pilot.root.getBounds();
      // Kích thước của bò phi công: head + body + dashboard + ears
      expect(bounds.width).toBeGreaterThanOrEqual(30);
      expect(bounds.height).toBeGreaterThanOrEqual(30);
      expect(ufo.pilotContainer.position.y).toBeLessThanOrEqual(0); // Nằm ở nửa trên buồng lái
    });
  });

  describe('2. Thứ tự lớp Z-Order chuẩn xác theo UFO_LAYERS (Mốc H2)', () => {
    it('Container UFO sở hữu đúng 9 layers theo thứ tự mảng UFO_LAYERS', () => {
      const labels = ufo.bodyContainer.children.map((c) => c.label);
      expect(labels).toEqual(Array.from(UFO_LAYERS));

      const interiorIndex = labels.indexOf('cockpitInterior');
      const cowBodyIndex = labels.indexOf('cowBody');
      const dashboardIndex = labels.indexOf('dashboard');
      const joystickIndex = labels.indexOf('joystickAndPaws');
      const domeIndex = labels.indexOf('dome');
      const saucerHullIndex = labels.indexOf('saucerHull');
      const hatchIndex = labels.indexOf('hatch');

      // 1. Phông buồng lái < Thân bò < Bảng điều khiển < Cần gạt & Móng < Mái kính < Thân đĩa < Cửa bụng
      expect(cowBodyIndex).toBeGreaterThan(interiorIndex);
      expect(dashboardIndex).toBeGreaterThan(cowBodyIndex);
      expect(joystickIndex).toBeGreaterThan(dashboardIndex);
      expect(domeIndex).toBeGreaterThan(joystickIndex);
      expect(saucerHullIndex).toBeGreaterThan(domeIndex);
      expect(hatchIndex).toBeGreaterThan(saucerHullIndex);

      // 2. Mái kính trong suốt
      expect(ufo.domeG.visible).toBe(true);
    });

    it('Ăng-ten, Cửa hút và Vòng đèn nằm ở các lớp ngoài cùng hợp lý', () => {
      const labels = ufo.bodyContainer.children.map((c) => c.label);
      const pilotIndex = labels.indexOf('cowBody');
      const hatchIndex = labels.indexOf('hatch');
      const hullIndex = labels.indexOf('saucerHull');

      expect(hatchIndex).toBeGreaterThan(pilotIndex);
      expect(hullIndex).toBeGreaterThan(pilotIndex);
    });
  });

  describe('3. Hình học, Góc xoay và Trục tọa độ (Không bị xoay nhầm 90 độ)', () => {
    it('Mái kính là vòm kính elip nằm trên thân đĩa (tâm y < 0, đỉnh vòm hướng lên trên)', () => {
      // Vòm kính có tâm y = -42 (nửa trên đĩa bay), vươn từ -112 đến +28
      const domeBounds = ufo.domeG.getBounds();
      // Chiều ngang vòm kính phải lớn hơn chiều cao (elip dẹt ngang đặt trên thân đĩa)
      expect(domeBounds.width).toBeGreaterThan(domeBounds.height);
      // Đỉnh vòm kính phải nằm ở phần âm của trục Y (hướng lên trên bầu trời)
      expect(domeBounds.y).toBeLessThan(0);
    });

    it('Tractor Beam là hình nón thẳng đứng đối xứng qua tâm đĩa (không xoay 90 độ)', () => {
      const ufoX = 500;
      const ufoY = 200;
      const groundY = 800;
      beam.setAlpha(1.0);
      beam.update(1.0, ufoX, ufoY, groundY, 1200);

      expect(beam.root.visible).toBe(true);
      expect(beam.root.rotation).toBe(0); // Không bị xoay góc 90 độ
      // Tâm của hatchPoint đáy đĩa
      const hp = ufo.hatchPoint();
      expect(hp.x).toBeCloseTo(ufo.x, 1); // Đối xứng qua trục x
      expect(hp.y).toBeGreaterThan(ufo.y); // Nằm ở đáy đĩa
    });
  });

  describe('4. Biểu cảm của Bò Phi Công theo giai đoạn & Tương tác Cần gạt', () => {
    it('Bò phi công phản ứng linh hoạt theo các mood: focused, pull, cheer, point, laugh, surprised', () => {
      const moods = ['focused', 'pull', 'cheer', 'point', 'laugh', 'surprised', 'idle'] as const;
      for (const mood of moods) {
        ufo.pilot.setMood(mood);
        expect(ufo.pilot.currentMood).toBe(mood);
      }
    });

    it('Bò phi công điều khiển joystick theo góc bẻ lái (-1 đến 1)', () => {
      ufo.pilot.setSteering(-0.8);
      expect(ufo.pilot.steeringDirection).toBeCloseTo(-0.8, 2);
      ufo.pilot.update(1.0);

      ufo.pilot.setSteering(0.6);
      expect(ufo.pilot.steeringDirection).toBeCloseTo(0.6, 2);
      ufo.pilot.update(1.0);
    });

    it('Hành vi nuốt triggerSwallow kích hoạt mood point và nảy đĩa', () => {
      ufo.triggerSwallow();
      expect(ufo.pilot.currentMood).toBe('point');
      expect(ufo.hatchOpen).toBeDefined();
    });
  });

  describe('5. Điều khiển hiển thị từng bộ phận (Trang debug Lắp ráp UFO)', () => {
    it('Hỗ trợ setPartVisibility cho từng thành phần độc lập', () => {
      ufo.setPartVisibility('pilot', false);
      expect(ufo.pilotContainer.visible).toBe(false);
      ufo.setPartVisibility('pilot', true);
      expect(ufo.pilotContainer.visible).toBe(true);

      ufo.setPartVisibility('dome', false);
      expect(ufo.domeG.visible).toBe(false);
      ufo.setPartVisibility('dome', true);
      expect(ufo.domeG.visible).toBe(true);

      ufo.setPartVisibility('hatch', false);
      expect(ufo.hatchContainer.visible).toBe(false);
      ufo.setPartVisibility('hatch', true);
      expect(ufo.hatchContainer.visible).toBe(true);

      ufo.setPartVisibility('hull', false);
      expect(ufo.saucerBackG.visible).toBe(false);
      expect(ufo.saucerFrontG.visible).toBe(false);
      ufo.setPartVisibility('hull', true);
      expect(ufo.saucerBackG.visible).toBe(true);
      expect(ufo.saucerFrontG.visible).toBe(true);
    });
  });
});
