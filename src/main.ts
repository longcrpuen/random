import './ui/index.css';
import { UPDATE_PRIORITY } from 'pixi.js';
import { worldScene } from './world/scene';
import { modeRegistry } from './modes/registry';
import { placeholderMode } from './modes/placeholder';
import { ufoMode } from './modes/ufo';
import { clawMode } from './modes/claw';
import { tsunamiMode } from './modes/tsunami';
import { pelicanMode } from './modes/pelican';
import { auraDogMode } from './modes/aura-dog';
import { UIOverlay } from './ui/overlay';
import { store } from './core/store';
import { globalEventBus } from './core/event-bus';
import { adaptiveQuality } from './core/adaptive-quality';
import { perfStats } from './core/perf-stats';
import { engine, PickEngine } from './core/engine';
import { detectDisplayRefreshRate, getRefreshRateReport } from './core/display-refresh-rate';
import { stage } from './world/stage';
import { BUILD_INFO } from './core/build-info';
import { bubbles } from './world/bubble-controller';
import { bgmManager } from './audio/bgm-manager';
import { setTributeBanner } from './world/neu-backdrop';
import { applySeasonThemeToDOM, SeasonThemeManager } from './world/style/season-themes';
import type { Config } from './core/types';

type LegacyMainConfig = Partial<Config> & {
  showZeroWeightInScene?: boolean;
  showZeroWeight?: boolean;
  qualityPreset?: string;
  maxFps?: number;
};

async function bootstrap(): Promise<void> {
  if (import.meta.env.DEV) {
    console.log(
      '%c[AI BỊ HÚT?] 🦤🐕 Khởi động PHASE 6 — Mode Bồ Nông & Cụ Chó Hào Quang',
      'background: #6B3A5B; color: #FFF7F2; font-weight: bold; font-size: 14px; padding: 6px 12px; border-radius: 6px;'
    );
  }

  // Đảm bảo Google Fonts (Baloo 2 & Nunito) đã nạp xong
  if ('fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      // Tiếp tục nếu có lỗi mạng font
    }
  }

  // 1. Đăng ký các chế độ bốc thăm (UFO, Máy Gắp Thú, Sóng Thần, Bồ Nông, Cụ Chó & Kiểm thử mẫu)
  modeRegistry.register(ufoMode);
  modeRegistry.register(clawMode);
  modeRegistry.register(tsunamiMode);
  modeRegistry.register(pelicanMode);
  modeRegistry.register(auraDogMode);
  modeRegistry.register(placeholderMode);

  // 2. Khởi tạo Canvas PixiJS nền
  const canvasContainer = document.getElementById('canvas-container');
  if (canvasContainer) {
    try {
      const app = await worldScene.init(canvasContainer);
      stage.attach(canvasContainer, app);
      if (import.meta.env.DEV) {
        console.log('PixiJS v8 Scene đã khởi tạo thành công với 5 lớp parallax.');
      }

      // 2b. Đo tần số quét màn hình vật lý & báo cáo giới hạn FPS (Mục 5.1)
      detectDisplayRefreshRate().then(() => {
        const report = getRefreshRateReport();
        console.info(`[TẦN SỐ QUÉT MÀN HÌNH] ${report.statement}`);
      }).catch(() => {});

      // 3. Khởi tạo đám đông (30 người mẫu + 15 người qua đường = 45 nhân vật)
      await store.initAvatarsFromDB();
      const state = store.getState();
      worldScene.populateCrowd(state.persons, state.config.fillerCount || 15);
      if (import.meta.env.DEV) {
        console.log(`Đám đông đã sẵn sàng với ${state.persons.length} người chơi + ${state.config.fillerCount} người qua đường.`);
      }

      // Khởi tạo Nhạc Nền BGM tự động Fade-In khi vào web (Phase 4.K)
      bgmManager.init(state.config);

      // 4Z-02: Áp dụng Season Theme vào DOM & cập nhật Canvas Scene ngay từ frame đầu tiên sau khi F5!
      const initialSeason = SeasonThemeManager.getSavedSeason() || state.config.seasonTheme || 'spring';
      SeasonThemeManager.applySeason(initialSeason, { immediate: true });
      worldScene.updateSeasonTheme(initialSeason);

      // 4. Đồng bộ trạng thái loại bỏ / hồi sinh với đám đông
      const syncEliminated = () => {
        const currentPersons = store.getState().persons;
        const eliminatedIds = new Set(
          currentPersons.filter((p) => !p.alive).map((p) => p.id)
        );
        worldScene.crowdManager.syncEliminatedStatus(eliminatedIds);
      };

      const repopulateCrowd = () => {
        const s = store.getState();
        worldScene.populateCrowd(s.persons, s.config.fillerCount ?? 15);
      };

      const initCfg = state.config as LegacyMainConfig;
      let lastCrowdFillerCount = state.config.fillerCount;
      let lastShowZeroWeight = initCfg.showZeroWeightInScene;
      let lastActorScale = state.config.actorScale;
      let lastQualityPreset = initCfg.qualityPreset ?? state.config.qualityLevel;
      let lastMaxFps = initCfg.maxFps;
      let lastReducedEffects = state.config.reducedEffects;
      let pendingCrowdRepopulate = false;

      globalEventBus.on('person:eliminated', syncEliminated);
      globalEventBus.on('pool:reset', syncEliminated);
      globalEventBus.on('lists:updated', repopulateCrowd);
      globalEventBus.on('avatar:changed', repopulateCrowd);
      globalEventBus.on('config:updated', (payload) => {
        const newCfg = (payload?.config ?? (payload as unknown as LegacyMainConfig)) as LegacyMainConfig | undefined;
        if (!newCfg) return;

        // 4S-01: Đồng bộ BGM an toàn, tuyệt đối không stop hay phát lại bài nhạc đang chạy
        bgmManager.syncWithConfig(newCfg);

        // 4S-03: Chỉ can thiệp vào Graphics Quality khi cài đặt đồ họa thực sự thay đổi
        const curQuality = newCfg.qualityPreset ?? newCfg.qualityLevel;
        const curMaxFps = newCfg.maxFps;
        if (
          curQuality !== lastQualityPreset ||
          curMaxFps !== lastMaxFps ||
          (newCfg.reducedEffects !== undefined && newCfg.reducedEffects !== lastReducedEffects)
        ) {
          lastQualityPreset = curQuality;
          lastMaxFps = curMaxFps;
          lastReducedEffects = newCfg.reducedEffects ?? lastReducedEffects;
          worldScene.applyGraphicsQualityConfig(newCfg);
        }

        if (newCfg.showTributeBanner !== undefined || newCfg.tributeBanner !== undefined) {
          setTributeBanner(Boolean(newCfg.showTributeBanner ?? newCfg.tributeBanner));
        }

        if (newCfg.seasonTheme) {
          applySeasonThemeToDOM(newCfg.seasonTheme);
          worldScene.updateSeasonTheme(newCfg.seasonTheme);
        }

        // Cập nhật actorScale nếu thay đổi
        if (newCfg.actorScale && newCfg.actorScale !== lastActorScale) {
          lastActorScale = newCfg.actorScale;
          if (!store.getState().isRunning) {
            worldScene.crowdManager.setActorScale(newCfg.actorScale);
          }
        }

        // Kiểm tra xem cấu trúc đám đông có thực sự thay đổi không
        const fillerChanged = newCfg.fillerCount !== undefined && newCfg.fillerCount !== lastCrowdFillerCount;
        const zeroWeightChanged =
          (newCfg.showZeroWeightInScene !== undefined && newCfg.showZeroWeightInScene !== lastShowZeroWeight) ||
          (newCfg.showZeroWeight !== undefined && newCfg.showZeroWeight !== lastShowZeroWeight);

        if (!fillerChanged && !zeroWeightChanged) {
          // Âm lượng, pickCount, toktMode, soundOn... KHÔNG repopulate đám đông!
          return;
        }

        if (fillerChanged && newCfg.fillerCount !== undefined) lastCrowdFillerCount = newCfg.fillerCount;
        if (zeroWeightChanged) lastShowZeroWeight = newCfg.showZeroWeightInScene ?? newCfg.showZeroWeight;

        // Nếu đang trong lượt bốc, hoãn lại cho tới khi kết thúc vòng
        if (store.getState().isRunning) {
          pendingCrowdRepopulate = true;
          return;
        }

        repopulateCrowd();
      });

      globalEventBus.on('round:end', () => {
        if (pendingCrowdRepopulate) {
          pendingCrowdRepopulate = false;
          repopulateCrowd();
        }
      });
      if (typeof window !== 'undefined') {
        window.addEventListener('app:toggle-tribute-2010', (ev: Event) => {
          const detail = (ev as CustomEvent<{ enabled?: boolean }>).detail;
          setTributeBanner(Boolean(detail?.enabled));
        });
      }
      setTributeBanner(Boolean(state.config.showTributeBanner ?? state.config.tributeBanner ?? false));
      globalEventBus.on('store:updated', () => {
        syncEliminated();
      });

      // 5. Khởi tạo DOM Overlay UI
      const appContainer = document.getElementById('app');
      let overlay: UIOverlay | null = null;
      if (appContainer) {
        overlay = new UIOverlay(appContainer);
        overlay.init();
      }

      // AUDIT-39: Lắng nghe 'quality:adaptive-changed' để hạ renderer.resolution/DPR thực tế
      globalEventBus.on('quality:adaptive-changed', () => {
        worldScene.applyGraphicsQualityConfig(store.getState().config);
      });

      // 6. Bộ đếm FPS mượt mà & Đo lường hiệu năng (AUDIT-38: beginFrame ở HIGH trước render, endFrame ở UTILITY sau render)
      let lastTime = performance.now();
      let frames = 0;
      app.ticker.add(
        () => {
          perfStats.beginFrame();
          frames++;
          const now = performance.now();
          if (now - lastTime >= 500) {
            const fps = (frames * 1000) / (now - lastTime);
            overlay?.updateFPS(fps);
            const isVisible = typeof document !== 'undefined' ? !document.hidden : true;
            const adaptRes = adaptiveQuality.reportFPS(fps, isVisible);
            if (adaptRes.triggered && adaptRes.message && overlay) {
              overlay.showToast(adaptRes.message);
            }
            frames = 0;
            lastTime = now;
          }
        },
        undefined,
        UPDATE_PRIORITY.HIGH
      );
      app.ticker.add(
        () => {
          perfStats.endFrame();
        },
        undefined,
        UPDATE_PRIORITY.UTILITY
      );
      if (typeof window !== 'undefined') {
        (window as unknown as { __TEST_BRIDGE__?: unknown }).__TEST_BRIDGE__ = {
          store,
          globalEventBus,
          engine: PickEngine,
          engineInstance: engine,
          worldScene,
          modeRegistry,
          adaptiveQuality,
          perfStats,
          overlay,
          bubbles,
        };
        (window as unknown as { __BUBBLES__?: unknown }).__BUBBLES__ = bubbles;

        // H1: Hỗ trợ query parameter ?ufo=still để gắn UFO tĩnh cố định phục vụ kiểm định & test hồi quy ảnh
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('ufo') === 'still') {
          const { buildUfo } = await import('./modes/ufo/ufo-actor');
          const stillUfo = buildUfo({ showShadow: true });
          stillUfo.root.position.set(app.screen.width * 0.5, Math.round(app.screen.height * 0.35));
          worldScene.ufoLayer.addChild(stillUfo.root);
          (window as unknown as { __STILL_UFO__?: unknown }).__STILL_UFO__ = stillUfo;
          console.info('[UFO] Đã kích hoạt chế độ ?ufo=still với buildUfo cố định.');
        }

        // J1 & J2: Hỗ trợ query parameter ?tsunami=still phục vụ kiểm định & test hồi quy ảnh sóng thần
        if (urlParams.get('tsunami') === 'still') {
          const { RisingWaterActor } = await import('./modes/tsunami/wave-actor');
          const { UnderwaterEnvironment } = await import('./modes/tsunami/underwater');
          const { AirBubbleActor } = await import('./modes/tsunami/bubble-actor');
          const { TsunamiWaterSplash, TsunamiDizzyStars } = await import('./modes/tsunami/landing-effect');
          (window as unknown as { __TSUNAMI_STILL__?: unknown }).__TSUNAMI_STILL__ = {
            RisingWaterActor,
            UnderwaterEnvironment,
            AirBubbleActor,
            TsunamiWaterSplash,
            TsunamiDizzyStars,
          };
          console.info('[Tsunami] Đã kích hoạt chế độ ?tsunami=still.');
        }

        // J3: Hỗ trợ query parameter ?claw=still phục vụ kiểm định & test hồi quy ảnh máy gắp
        if (urlParams.get('claw') === 'still') {
          const { ClawActor } = await import('./modes/claw/claw-actor');
          const { ArcadeEnclosure, PrizeCapsuleActor } = await import('./modes/claw/enclosure');
          const { ClawGagManager } = await import('./modes/claw/gags');
          (window as unknown as { __CLAW_STILL__?: unknown }).__CLAW_STILL__ = {
            ClawActor,
            ArcadeEnclosure,
            PrizeCapsuleActor,
            ClawGagManager,
          };
          console.info('[Claw] Đã kích hoạt chế độ ?claw=still.');
        }

        // L1: Hỗ trợ query parameter ?bus=parked và ?bus=driving phục vụ kiểm chuẩn & bằng chứng xe buýt
        const busParam = urlParams.get('bus');
        if (busParam && worldScene.neuController?.bus) {
          const bus = worldScene.neuController.bus;
          bus.visible = true;
          worldScene.neuController.busActive = true;
          if (busParam === 'parked') {
            bus.x = Math.round(app.screen.width * 0.44); // Đỗ cạnh trạm xe buýt
            worldScene.neuController.busSpeed = 0;
            console.info('[Bus] Đã kích hoạt chế độ ?bus=parked (đỗ tại trạm).');
          } else if (busParam === 'driving') {
            bus.x = Math.round(app.screen.width * 0.72); // Đang chạy ngang đường sau vỉa hè, cây, người
            worldScene.neuController.busSpeed = 0;
            console.info('[Bus] Đã kích hoạt chế độ ?bus=driving (chạy ngang).');
          }
        }

        // M3: Hỗ trợ query parameter ?dog=still và ?pelican=still phục vụ kiểm định & bằng chứng Mốc 3 (4D-6, 4D-7)
        if (urlParams.get('dog') === 'still') {
          const { AuraDogActor, DEFAULT_HEADWEAR_TYPE } = await import('./modes/aura-dog/aura-dog-actor');
          const { LotusPedestalEffect } = await import('./modes/aura-dog/index');
          (window as unknown as { __DOG_STILL__?: unknown }).__DOG_STILL__ = {
            AuraDogActor,
            DEFAULT_HEADWEAR_TYPE,
            LotusPedestalEffect,
          };
          console.info('[Aura Dog] Đã kích hoạt chế độ ?dog=still.');
        }

        if (urlParams.get('pelican') === 'still') {
          const { PelicanActor } = await import('./modes/pelican/pelican-actor');
          const { DizzyStarsEffect, SpitParticlesEffect, CartoonStarPuffEffect } = await import('./modes/pelican/index');
          (window as unknown as { __PELICAN_STILL__?: unknown }).__PELICAN_STILL__ = {
            PelicanActor,
            DizzyStarsEffect,
            SpitParticlesEffect,
            CartoonStarPuffEffect,
          };
          console.info('[Pelican] Đã kích hoạt chế độ ?pelican=still.');
        }
      }
    } catch (e) {
      console.error('Lỗi khi khởi tạo PixiJS Scene:', e);
    }
  }

  console.log(
    `%c[BUILD VERSION] Mã commit: ${BUILD_INFO.commit} | Giờ build: ${BUILD_INFO.time}`,
    'color: #00B4D8; font-weight: bold; background: #EBF8FF; padding: 3px 8px; border-radius: 4px; border: 1px solid #90E0EF;'
  );

  if (import.meta.env.DEV) {
    console.log(
      '%c[AI BỊ HÚT?] ✨ Thế giới và đám đông 45 nhân vật đang hoạt động mượt mà 60fps!',
      'color: #F72585; font-weight: bold;'
    );
  }

  // 7. Quản lý PWA Service Worker (O0: chống kẹt cache trên localhost & preview)
  if ('serviceWorker' in navigator) {
    const isLocalhostOrPreview = Boolean(
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === '[::1]' ||
      window.location.port === '4173' ||
      window.location.port === '5173' ||
      window.location.search.includes('no-sw')
    );

    if (isLocalhostOrPreview) {
      // Trên môi trường dev & preview: hủy đăng ký mọi service worker và xóa sạch cache để luôn thấy bản mới
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        for (const registration of registrations) {
          registration.unregister().then((unregistered) => {
            if (unregistered && import.meta.env.DEV) {
              console.log('[PWA] Đã gỡ Service Worker cũ để tránh giữ cache bản build mới.');
            }
          });
        }
      });
      if ('caches' in window) {
        caches.keys().then((cacheNames) => {
          for (const cacheName of cacheNames) {
            caches.delete(cacheName);
          }
        });
      }
    } else {
      // Trên production: đăng ký kèm cơ chế tự động cập nhật (autoUpdate, skipWaiting, clientsClaim)
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => {
            if (import.meta.env.DEV) {
              console.log('[PWA] Service Worker đã đăng ký thành công:', reg.scope);
            }
            reg.onupdatefound = () => {
              const installingWorker = reg.installing;
              if (installingWorker) {
                installingWorker.onstatechange = () => {
                  if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                    if (import.meta.env.DEV) {
                      console.log('[PWA] Đã có bản build mới, tự động kích hoạt skipWaiting...');
                    }
                    installingWorker.postMessage({ type: 'SKIP_WAITING' });
                  }
                };
              }
            };
          })
          .catch((err) => console.warn('[PWA] Không thể đăng ký Service Worker:', err));
      });
    }
  }
}

// Chạy khởi động khi DOM đã tải xong
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
