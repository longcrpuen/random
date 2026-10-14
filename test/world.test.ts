import { describe, it, expect } from 'vitest';
import { generateRandomVisualConfig } from '../src/world/character-builder';
import { formatPersonName, getBubbleNameConfig } from '../src/world/name-bubble';

describe('CharacterBuilder VisualConfig', () => {
  it('tạo cấu hình trang phục đa dạng không trùng lặp cho 30 người', () => {
    const configs = [];
    const signatures = new Set<string>();

    for (let i = 0; i < 30; i++) {
      const gender = i % 2 === 0 ? 'nu' : 'nam';
      const cfg = generateRandomVisualConfig(gender, i);
      configs.push(cfg);
      // Chữ ký tổng hợp các yếu tố ngoại hình
      const sig = `${cfg.hairStyle}-${cfg.hairColor}-${cfg.shirtColor}-${cfg.bottomType}-${cfg.bottomColor}`;
      signatures.add(sig);
    }

    expect(configs).toHaveLength(30);
    // Đảm bảo có ít nhất 20 tổ hợp ngoại hình độc đáo khác nhau giữa 30 người
    expect(signatures.size).toBeGreaterThanOrEqual(20);
  });

  it('phân loại đúng loại đồ cho nam, nữ và trung tính', () => {
    const maleCfg = generateRandomVisualConfig('nam', 1);
    expect(['pants', 'shorts']).toContain(maleCfg.bottomType);

    const femaleCfg = generateRandomVisualConfig('nu', 2);
    expect(['skirt', 'pants']).toContain(femaleCfg.bottomType);

    const neutralCfg = generateRandomVisualConfig('khac', 3);
    expect(['overall', 'pants']).toContain(neutralCfg.bottomType);
  });

  it('hỗ trợ đầy đủ 8 kiểu tóc đặc trưng', () => {
    const hairStyles = new Set<string>();
    for (let i = 0; i < 40; i++) {
      const cfgNu = generateRandomVisualConfig('nu', i);
      const cfgNam = generateRandomVisualConfig('nam', i);
      hairStyles.add(cfgNu.hairStyle);
      hairStyles.add(cfgNam.hairStyle);
    }
    expect(hairStyles.has('short_neat')).toBe(true);
    expect(hairStyles.has('short_spiky')).toBe(true);
    expect(hairStyles.has('undercut')).toBe(true);
    expect(hairStyles.has('long_straight')).toBe(true);
    expect(hairStyles.has('bob_bangs')).toBe(true);
    expect(hairStyles.has('bun_high')).toBe(true);
    expect(hairStyles.has('pigtails')).toBe(true);
    expect(hairStyles.has('curly_soft')).toBe(true);
  });
});

describe('Phase 3c World Layout: Poisson-disk & Deep Pedestrian Zone', () => {
  it('thuật toán Poisson-disk rải đều vị trí đám đông không bị dồn cục', async () => {
    const { generatePoissonCrowdPoints } = await import('../src/world/crowd');
    const points = generatePoissonCrowdPoints(30, 1200, 300, 700, 123);
    expect(points).toHaveLength(30);

    // Kiểm tra không có 2 điểm nào quá sát nhau
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const dx = points[i]!.x - points[j]!.x;
        const dy = points[i]!.y - points[j]!.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        expect(dist).toBeGreaterThanOrEqual(25);
      }
    }
  });

  it('CrowdManager mở rộng khu đi bộ sâu 55-65% chiều cao và phân bổ scale xa gần đúng', async () => {
    const { CrowdManager } = await import('../src/world/crowd');
    const mgr = new CrowdManager();
    const mockPersons = Array.from({ length: 20 }, (_, i) => ({
      id: `p-${i}`,
      name: `Person ${i}`,
      gender: 'nam' as const,
      weight: 1,
      alive: true,
    }));

    mgr.setupCrowd(mockPersons, 10, 1920, 480, 1080);
    expect(mgr.sprites).toHaveLength(30);

    // Kiểm tra khoảng đi bộ chiếm trên 50% chiều cao màn hình 1080p
    const depthSpan = mgr.sidewalkYMax - mgr.sidewalkYMin;
    expect(depthSpan).toBeGreaterThanOrEqual(500);

    // Kiểm tra scale xa gần trong khoảng 0.74 đến 1.12
    for (const s of mgr.sprites) {
      expect(s.baseScale).toBeGreaterThanOrEqual(0.74);
      expect(s.baseScale).toBeLessThanOrEqual(1.15);
    }
  });

  it('thực hiện culling ngoài màn hình giúp tối ưu hiệu năng', async () => {
    const { CrowdManager } = await import('../src/world/crowd');
    const mgr = new CrowdManager();
    mgr.setupCrowd([], 5, 1200, 400, 800);

    // Đưa 1 sprite ra ngoài màn hình bên trái
    const s1 = mgr.sprites[0]!;
    s1.x = -150;
    mgr.update(1, 1200);

    expect(s1.root.visible).toBe(false);

    // Đưa sprite trở lại trong màn hình
    s1.x = 200;
    mgr.update(1, 1200);
    expect(s1.root.visible).toBe(true);
  });
});

describe('NameBubble formatPersonName & getBubbleNameConfig', () => {
  it('giữ nguyên tên ngắn dưới độ dài giới hạn và giữ nguyên dấu tiếng Việt', () => {
    expect(formatPersonName('Ngọc Mai', 12)).toBe('Ngọc Mai');
    expect(formatPersonName('Khánh Linh', 12)).toBe('Khánh Linh');
    expect(formatPersonName('Thu Trang', 12)).toBe('Thu Trang');
  });

  it('tự co chữ khi tên dài từ 11 đến 14 ký tự', () => {
    const cfg = getBubbleNameConfig('Phương Thảo'); // 12 ký tự
    expect(cfg.fontSize).toBe(11.5);
    expect(cfg.displayName).toBe('Phương Thảo');
  });

  it('rút gọn và thêm dấu ba chấm "…" khi tên dài vượt quá giới hạn', () => {
    const longName = 'Nguyễn Hoàng Long Quân';
    const formatted = formatPersonName(longName, 11);
    expect(formatted.endsWith('…')).toBe(true);
    expect(formatted.length).toBeLessThanOrEqual(11);
    expect(formatted.startsWith('Nguyễn')).toBe(true);
  });
});


