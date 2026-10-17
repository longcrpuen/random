import { describe, it, expect, beforeEach } from 'vitest';
import { sanitizeConfig, DEFAULT_CONFIG } from '../src/core/config';
import { store } from '../src/core/store';
import { PickEngine } from '../src/core/engine';

describe('PHASE 4E — Hạng mục 4E-01: Giữ nguyên pickConditionMode khi sanitizeConfig & bốc đúng điều kiện', () => {
  beforeEach(() => {
    store.updateConfig(DEFAULT_CONFIG);
  });

  it('1. sanitizeConfig giữ nguyên pickConditionMode, customMinMale, customMinFemale hợp lệ', () => {
    const raw = {
      picksPerRound: 4,
      pickConditionMode: 'pair_mf' as const,
      customMinMale: 2,
      customMinFemale: 2,
    };
    const sanitized = sanitizeConfig(raw);
    expect(sanitized.pickConditionMode).toBe('pair_mf');
    expect(sanitized.customMinMale).toBe(2);
    expect(sanitized.customMinFemale).toBe(2);
  });

  it('2. sanitizeConfig fallback an toàn về "none" nếu pickConditionMode không hợp lệ', () => {
    const raw = {
      pickConditionMode: 'invalid_mode' as any,
    };
    const sanitized = sanitizeConfig(raw);
    expect(sanitized.pickConditionMode).toBe('none');
  });

  it('3. store.updateConfig lưu thành công pickConditionMode vào store mà không bị reset về "none"', () => {
    store.updateConfig({ pickConditionMode: 'only_female' });
    expect(store.getState().config.pickConditionMode).toBe('only_female');

    store.updateConfig({ pickConditionMode: 'pair_mf' });
    expect(store.getState().config.pickConditionMode).toBe('pair_mf');
  });

  it('4. engine bốc đúng danh sách theo pickConditionMode khi gọi engine', () => {
    store.importPersons("Nam 1, nam\nNam 2, nam\nNữ 1, nu\nNữ 2, nu", true);
    store.updateConfig({ picksPerRound: 2, pickConditionMode: 'pair_mf' });

    const eligible = store.getState().persons;
    const res = PickEngine.pick(eligible, 2);
    expect(res.status).toBe('SUCCESS');
    expect(res.chosen.length).toBe(2);
    const males = res.chosen.filter((p) => p.gender === 'nam');
    const females = res.chosen.filter((p) => p.gender === 'nu');
    expect(males.length).toBe(1);
    expect(females.length).toBe(1);
  });
});
