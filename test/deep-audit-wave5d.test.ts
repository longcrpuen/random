import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { DOM_Z_INDEX, LayerRegistry } from '../src/core/layer-registry';

const readRepoFile = (relPath: string): string =>
  fs.readFileSync(path.resolve(__dirname, '..', relPath), 'utf8');

describe('Deep Audit Wave 5D — Z-Index Token Stack, 4-Season Theme Harmony, 36px Touch Targets & Zero-Warning Meta', () => {
  it('D1: DOM_Z_INDEX exports SKIP_ROUND_CONTROL (550) and MODAL_POPOVER (660) in strict canonical order', () => {
    expect(DOM_Z_INDEX.SKIP_ROUND_CONTROL).toBe(550);
    expect(DOM_Z_INDEX.MODAL_POPOVER).toBe(660);

    expect(DOM_Z_INDEX.RESULT_MODAL).toBeLessThan(DOM_Z_INDEX.SKIP_ROUND_CONTROL);
    expect(DOM_Z_INDEX.SKIP_ROUND_CONTROL).toBeLessThan(DOM_Z_INDEX.DEBUG_INSPECTOR_MODAL);
    expect(DOM_Z_INDEX.DEBUG_INSPECTOR_MODAL).toBeLessThan(DOM_Z_INDEX.DROPDOWN_POPOVER);
    expect(DOM_Z_INDEX.DROPDOWN_POPOVER).toBeLessThan(DOM_Z_INDEX.MODAL_POPOVER);
    expect(DOM_Z_INDEX.MODAL_POPOVER).toBeLessThan(DOM_Z_INDEX.TOAST_NOTIFICATION);

    const auditNames = LayerRegistry.getAuditReport()
      .filter((item) => item.category === 'DOM')
      .map((item) => item.name);
    expect(auditNames).toContain('SKIP_ROUND_CONTROL');
    expect(auditNames).toContain('MODAL_POPOVER');
  });

  it('D1: src/ui/index.css defines --z-skip-round-control & --z-modal-popover and has zero hardcoded z-index >= 1000', () => {
    const css = readRepoFile('src/ui/index.css');
    expect(css).toContain('--z-skip-round-control: 550;');
    expect(css).toContain('--z-modal-popover: 660;');

    const matches = [...css.matchAll(/z-index:\s*(\d+)/g)];
    const runaway = matches.filter((m) => Number(m[1]) >= 1000);
    expect(runaway.map((m) => m[0])).toEqual([]);
  });

  it('D2: #btn-upload-bgm drops inline #FFE082 styling and uses .btn-upload-bgm themed CSS', () => {
    const settingsTs = readRepoFile('src/ui/settings-modal.ts');
    const css = readRepoFile('src/ui/index.css');

    const uploadBtnLine = settingsTs
      .split(/\r?\n/)
      .find((line) => line.includes('id="btn-upload-bgm"'));
    expect(uploadBtnLine).toBeTruthy();
    expect(uploadBtnLine).toContain('btn-upload-bgm');
    expect(uploadBtnLine).not.toContain('#FFE082');

    expect(css).toMatch(/\[data-ui\]\s*\.btn-upload-bgm\s*\{[^}]*var\(--theme-secondary-btn-bg/);
  });

  it('D3: icon action buttons meet the >= 36px touch target floor', () => {
    const css = readRepoFile('src/ui/index.css');
    const selectors = [
      /\[data-ui\]\s*\.btn-collapse-icon\s*\{([^}]*)\}/,
      /\[data-ui\]\s*\.drawer-close-btn\s*\{([^}]*)\}/,
      /\[data-ui\]\s*\.btn-drawer-revive-one\s*\{([^}]*)\}/,
      /\.result-compact-close\s*\{([^}]*)\}/,
    ];

    for (const pattern of selectors) {
      const match = css.match(pattern);
      expect(match, `missing block for ${pattern}`).toBeTruthy();
      const body = match?.[1] ?? '';
      const w = Number(body.match(/width:\s*(\d+)px/)?.[1]);
      const h = Number(body.match(/height:\s*(\d+)px/)?.[1]);
      expect(w).toBeGreaterThanOrEqual(36);
      expect(h).toBeGreaterThanOrEqual(36);
    }
  });

  it('D3: index.html declares <meta name="mobile-web-app-capable" content="yes" />', () => {
    const html = readRepoFile('index.html');
    expect(html).toContain('<meta name="mobile-web-app-capable" content="yes"');
  });
});
