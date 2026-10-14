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

