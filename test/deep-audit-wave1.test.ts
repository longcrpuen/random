import { describe, it, expect, vi, beforeEach } from 'vitest';
import { sanitizeConfig } from '../src/core/config';
import { store } from '../src/core/store';
import { BGMManager } from '../src/audio/bgm-manager';
import {
  campusHierarchyState,
  setBuildingDetailLayerVisible,
} from '../src/world/neu-backdrop';
import { NEUFaunaController } from '../src/world/scene/neu-fauna';

describe('Deep audit wave 1', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined') localStorage.clear();
  });

  it('AUDIT-01: giữ nguyên bgmTrackId custom-*', () => {
    expect(sanitizeConfig({ bgmTrackId: 'custom-123' }).bgmTrackId).toBe('custom-123');
  });

  it('AUDIT-02: alias showTributeBanner được store.updateConfig áp dụng', () => {
    store.updateConfig({ tributeBanner: false });
    store.updateConfig({ showTributeBanner: true });
    const cfg = store.getState().config;
    expect(cfg.tributeBanner).toBe(true);
    expect(cfg.showTributeBanner).toBe(true);
    store.updateConfig({ oct20BannerOn: false } as never);
    expect(store.getState().config.tributeBanner).toBe(false);
  });

  it('AUDIT-03: tắt greenGlass không bị alias bật ngược lại', () => {
    expect(campusHierarchyState.a2Details).not.toHaveProperty('a2_glassBridge');
    setBuildingDetailLayerVisible('toaA2', 'greenGlass', false);
    expect(campusHierarchyState.a2Details.greenGlass).toBe(false);
    setBuildingDetailLayerVisible('toaA2', 'a2_glassBridge', true);
    expect(campusHierarchyState.a2Details.greenGlass).toBe(true);
  });

  it('AUDIT-07: sanitizeConfig thuần, không ghi localStorage', () => {
    const setItem = vi.fn();
    vi.stubGlobal('localStorage', { getItem: vi.fn(() => null), setItem, removeItem: vi.fn(), clear: vi.fn() });
    try {
      expect(sanitizeConfig({ bgmVolume: 0.35 }).bgmVolume).toBe(0.35);
      expect(setItem).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('AUDIT-13: stop() gỡ onerror/onended; playSynthTrack bị chặn khi tắt', () => {
    const m = new BGMManager() as any;
    const el = { pause: vi.fn(), src: 'x', onerror: () => {}, onended: () => {} };
    m.audioElement = el;
    m.stop();
    expect(el.onerror).toBeNull();
    expect(el.onended).toBeNull();
    m.isEnabled = false;
    m.playSynthTrack('neu-lofi', false);
    expect(m.synthInterval).toBeNull();
  });

  it('AUDIT-15: NEUFaunaController.destroy hủy toàn bộ actor', () => {
    const makeActor = () => {
      const root = { destroyed: false, parent: { removeChild: vi.fn() }, destroy: vi.fn() };
      return { actor: { root } };
    };
    const ctrl = Object.create(NEUFaunaController.prototype) as any;
    ctrl.pigeons = [makeActor(), makeActor()];
    ctrl.chickens = [makeActor()];
    const all = [...ctrl.pigeons, ...ctrl.chickens];
    ctrl.destroy();
    for (const a of all) {
      expect(a.actor.root.parent.removeChild).toHaveBeenCalledWith(a.actor.root);
      expect(a.actor.root.destroy).toHaveBeenCalledWith({ children: true });
    }
    expect(ctrl.pigeons).toHaveLength(0);
    expect(ctrl.chickens).toHaveLength(0);
  });
});
