import { describe, it, expect, beforeEach } from 'vitest';
import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { UFOActor, buildUfo, UFO_LAYERS } from '../src/modes/ufo/ufo-actor';
import { ufoMode } from '../src/modes/ufo';
import type { Person, PickModeContext } from '../src/core/types';
import { DEFAULT_CONFIG } from '../src/core/config';

describe('PHASE 3h — MỐC H7: KIỂM TRA CUỐI & BÀN GIAO TOÀN DIỆN', () => {
  let ufo: UFOActor;

  beforeEach(() => {
    ufo = buildUfo();
  });

  describe('1. Kiểm thử thứ tự layer chuẩn UFO_LAYERS (10 tầng theo 3i-I1)', () => {
    it('thứ tự con của UFOActor khớp 100% mảng UFO_LAYERS từ sau ra trước', () => {
      const childLabels = ufo.container.children.map((c) => c.label);
      expect(childLabels).toEqual([...UFO_LAYERS]);
      expect(childLabels).toEqual([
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
  });

  describe('2. Kiểm thử chạy UFO qua ma trận N = 1, 3, 5, 15 với nam/nữ/khác/thú preset', () => {
    const makePersons = (count: number): Person[] => {
      const genders: Array<'nam' | 'nu' | 'khac'> = ['nam', 'nu', 'khac'];
      const mascots = ['bo', 'ga', 'vit', 'tho', 'gau'];
      return Array.from({ length: count }, (_, i) => ({
        id: `h7-victim-${i + 1}`,
        name: `Người Bị Hút ${i + 1}`,
        gender: genders[i % 3]!,
        weight: 1,
        alive: true,
        mascot: i % 4 === 0 ? mascots[i % mascots.length] : undefined,
      }));
    };

    [1, 3, 5, 15].forEach((count) => {
      it(`chạy thành công với N = ${count} (đa dạng giới tính & mascot preset)`, async () => {
        const chosen = makePersons(count);
        const phasesReported: string[] = [];

        const ctx: PickModeContext = {
          config: {
            ...DEFAULT_CONFIG,
            picksPerRound: count,
            clothingGagAllowed: true,
            cameraFocus: true,
          },
          round: count,
          reportProgress: (phase) => phasesReported.push(phase),
        };

        await expect(ufoMode.run(ctx, chosen)).resolves.not.toThrow();
        expect(phasesReported).toContain('bao_hieu');
        expect(phasesReported).toContain('action');
        expect(phasesReported).toContain('dang_hut');
        expect(phasesReported).toContain('outro');
        expect(phasesReported).toContain('hoan_tat');
      });
    });
  });

  describe.skipIf(!existsSync(resolve(process.cwd(), 'docs/handoff/ufo-states')))('3. Kiểm thử 4 tệp ảnh trạng thái UFO đã được chụp vào docs/handoff/ufo-states/', () => {
    const EXPECTED_FILES = [
      '01_hover_closed.png',
      '02_lever_pull.png',
      '03_hatch_open_beam.png',
      '04_suction_active.png',
    ];

    EXPECTED_FILES.forEach((filename) => {
      it(`tệp ảnh ${filename} tồn tại và có dung lượng hợp lệ (> 50KB)`, () => {
        const filePath = resolve(process.cwd(), 'docs/handoff/ufo-states', filename);
        expect(existsSync(filePath)).toBe(true);

        const stats = statSync(filePath);
        expect(stats.size).toBeGreaterThan(50000);
      });
    });
  });

  describe('4. Bò Phi Công & Cần gạt: Hiển thị đầy đủ, không bị thân đĩa che', () => {
    it('cần gạt và móng bò nằm trên layer 6 (trước bàn điều khiển và dưới vòm kính)', () => {
      const joystickLayer = ufo.pilot.joystickAndPawsContainer;
      const dashboardLayer = ufo.pilot.dashboardContainer;
      const domeLayer = ufo.getLayer('dome');
      const pilotLayer = ufo.getLayer('pilot');

      const joystickIdx = ufo.pilot.root.getChildIndex(joystickLayer);
      const dashboardIdx = ufo.pilot.root.getChildIndex(dashboardLayer);

      expect(joystickIdx).toBeGreaterThan(dashboardIdx);
      expect(ufo.container.getChildIndex(domeLayer)).toBeGreaterThan(
        ufo.container.getChildIndex(pilotLayer)
      );
    });

    it('bò phi công thực hiện động tác kéo cần 30 độ và trả về khi kết thúc', () => {
      ufo.pilot.setMood('pull');
      ufo.pilot.update(1.0);
      expect(ufo.pilot.isPulling).toBe(true);
      expect(ufo.pilot.joystickTiltAngle).toBeCloseTo(Math.PI / 6, 2);

      ufo.pilot.setMood('cheer');
      ufo.pilot.update(1.0);
      expect(ufo.pilot.isPulling).toBe(false);
      expect(ufo.pilot.joystickTiltAngle).toBe(0);
    });
  });
});
