import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { BUILD_INFO } from '../src/core/build-info';

describe('PHASE 3i — MỤC O0: CACHE-BUSTING SERVICE WORKER & DẤU PHIÊN BẢN BUILD', () => {
  it('1. BUILD_INFO cung cấp đầy đủ thông tin thời gian build và mã commit', () => {
    expect(BUILD_INFO).toBeDefined();
    expect(typeof BUILD_INFO.commit).toBe('string');
    expect(BUILD_INFO.commit.length).toBeGreaterThan(0);
    expect(typeof BUILD_INFO.time).toBe('string');
    expect(BUILD_INFO.time.length).toBeGreaterThan(0);
  });

  it('2. public/sw.js cấu hình skipWaiting, clientsClaim và lắng nghe lệnh SKIP_WAITING', () => {
    const swPath = path.resolve(process.cwd(), 'public', 'sw.js');
    expect(fs.existsSync(swPath)).toBe(true);
    const swContent = fs.readFileSync(swPath, 'utf-8');

    expect(swContent).toContain('self.skipWaiting()');
    expect(swContent).toContain('self.clients.claim()');
    expect(swContent).toContain('SKIP_WAITING');
    expect(swContent).toContain('caches.delete');
  });

  it('3. src/main.ts chứa cơ chế tự động gỡ SW và xóa cache trên localhost/preview', () => {
    const mainPath = path.resolve(process.cwd(), 'src', 'main.ts');
    expect(fs.existsSync(mainPath)).toBe(true);
    const mainContent = fs.readFileSync(mainPath, 'utf-8');

    expect(mainContent).toContain('isLocalhostOrPreview');
    expect(mainContent).toContain('navigator.serviceWorker.getRegistrations');
    expect(mainContent).toContain('registration.unregister');
    expect(mainContent).toContain('caches.delete');
    expect(mainContent).toContain('BUILD_INFO');
  });

  it('4. src/ui/overlay.ts chứa phần tử #debug-build-badge trong menu Debug', () => {
    const overlayPath = path.resolve(process.cwd(), 'src', 'ui', 'overlay.ts');
    expect(fs.existsSync(overlayPath)).toBe(true);
    const overlayContent = fs.readFileSync(overlayPath, 'utf-8');

    expect(overlayContent).toContain('debug-build-badge');
    expect(overlayContent).toContain('BUILD_INFO.commit');
    expect(overlayContent).toContain('BUILD_INFO.time');
  });

  it('5. docs/handoff/OPS_RULES.md được tạo với đầy đủ các quy tắc mục 5 và mục 6', () => {
    const opsPath = path.resolve(process.cwd(), 'docs', 'handoff', 'OPS_RULES.md');
    expect(fs.existsSync(opsPath)).toBe(true);
    const opsContent = fs.readFileSync(opsPath, 'utf-8');

    expect(opsContent).toContain('QUY TẮC CACHE VÀ PHIÊN BẢN BUILD');
    expect(opsContent).toContain('QUY TẮC SẴN SÀNG SAU MỖI MỐC');
    expect(opsContent).toContain('npm run build');
    expect(opsContent).toContain('npm run preview');
    expect(opsContent).toContain('docs/handoff/evidence/');
  });
});
