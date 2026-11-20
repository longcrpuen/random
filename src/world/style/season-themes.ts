import { Graphics } from 'pixi.js';
import { seasonalHudOverlayManager } from '../../ui/seasonal-hud-overlay';
import { globalEventBus } from '../../core/event-bus';

export type SeasonThemeId = 'spring' | 'summer' | 'autumn' | 'winter';

export const SEASON_STORAGE_KEY_V2 = 'ai_bi_hut_season_theme_v2';
export const SEASON_STORAGE_KEY_LEGACY = 'ai_bi_hut_season_theme';

export interface SeasonThemePalette {
  id: SeasonThemeId;
  label: string;
  description: string;
  icon: string;
  // Biến CSS giao diện DOM:
  cssVars: {
    '--color-bg-cream': string;
    '--color-surface-card': string;
    '--color-surface-elevated': string;
    '--color-accent-pink': string;
    '--color-coral-hover': string;
    '--color-accent-lotus': string;
    // 4Z-05: Màu Primary & Secondary actions & selected states theo mùa
    '--theme-primary-btn': string;
    '--theme-primary-btn-hover': string;
    '--theme-secondary-btn-bg': string;
    '--theme-secondary-btn-hover': string;
    '--theme-secondary-btn-text': string;
    '--theme-secondary-btn-border': string;
    '--theme-selected-card-bg': string;
    '--theme-hover-bg': string;
    // 5D-04: Màu nút bài nhạc nền active theo mùa
    '--theme-bgm-active-bg': string;
    '--theme-bgm-active-text': string;
  };
  // Màu tán cây trên phố (3 tầng lá: sau, giữa, đỉnh sáng):
  treeCanopyColors: [number, number, number];
  // Bảng 5 màu hạt/lá/hoa/tuyết cho Mode Cụ Chó, UFO, Gắp Thú:
  particlePalette: [number, number, number, number, number];
  particleShape: 'sakura' | 'summer_leaf' | 'autumn_maple' | 'winter_snowflake';
}

export const SEASON_THEMES: Record<SeasonThemeId, SeasonThemePalette> = {
  spring: {
    id: 'spring',
    label: '🌸 Mùa Xuân (Hoa Anh Đào)',
    description: 'Sắc hồng phấn hoa anh đào ấm áp mặc định',
    icon: '🌸',
    cssVars: {
      '--color-bg-cream': '#FFF7F2',
      '--color-surface-card': '#FFF0EA',
      '--color-surface-elevated': '#FFE6DD',
      '--color-accent-pink': '#FF8FAB',
      '--color-coral-hover': '#FF758F',
      '--color-accent-lotus': '#F72585',
      '--theme-primary-btn': '#EC407A',
      '--theme-primary-btn-hover': '#D81B60',
      '--theme-secondary-btn-bg': '#FCE4EC',
      '--theme-secondary-btn-hover': '#F8BBD0',
      '--theme-secondary-btn-text': '#6A1B4D',
      '--theme-secondary-btn-border': '#AD1457',
      '--theme-selected-card-bg': '#FFF0F5',
      '--theme-hover-bg': '#FCE4EC',
      '--theme-bgm-active-bg': '#FFD6E5',
      '--theme-bgm-active-text': '#6A1A3A',
    },
    treeCanopyColors: [0xFF8FAB, 0xFFB3C6, 0xFFE5EC],
    particlePalette: [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xF72585],
    particleShape: 'sakura',
  },
  summer: {
    id: 'summer',
    label: '☀️ Mùa Hạ (Lá Xanh & Nắng Vàng)',
    description: 'Tán cây xanh mát, hoa phượng đỏ và nắng vàng rực rỡ',
    icon: '☀️',
    cssVars: {
      '--color-bg-cream': '#F6FFF9',
      '--color-surface-card': '#E6F8EE',
      '--color-surface-elevated': '#D3F2E1',
      '--color-accent-pink': '#52B788',
      '--color-coral-hover': '#40916C',
      '--color-accent-lotus': '#2D6A4F',
      '--theme-primary-btn': '#00ACC1',
      '--theme-primary-btn-hover': '#00838F',
      '--theme-secondary-btn-bg': '#E0F7FA',
      '--theme-secondary-btn-hover': '#B2EBF2',
      '--theme-secondary-btn-text': '#004D40',
      '--theme-secondary-btn-border': '#00695C',
      '--theme-selected-card-bg': '#E0F2F1',
      '--theme-hover-bg': '#E0F2F1',
      '--theme-bgm-active-bg': '#FFE5A3',
      '--theme-bgm-active-text': '#4E3800',
    },
    treeCanopyColors: [0x40916C, 0x52B788, 0x95D5B2],
    particlePalette: [0x95D5B2, 0x74C69D, 0x52B788, 0xFFD166, 0xFF758F],
    particleShape: 'summer_leaf',
  },
  autumn: {
    id: 'autumn',
    label: '🍂 Mùa Thu (Lá Phong Vàng Đỏ)',
    description: 'Lá phong đỏ cam và ngân hạnh vàng lãng mạn mùa thu Hà Nội',
    icon: '🍂',
    cssVars: {
      '--color-bg-cream': '#FFFDF7',
      '--color-surface-card': '#FFF3E0',
      '--color-surface-elevated': '#FFE5C2',
      '--color-accent-pink': '#F4A261',
      '--color-coral-hover': '#E76F51',
      '--color-accent-lotus': '#D64933',
      '--theme-primary-btn': '#E65100',
      '--theme-primary-btn-hover': '#BF360C',
      '--theme-secondary-btn-bg': '#FFF8E1',
      '--theme-secondary-btn-hover': '#FFE082',
      '--theme-secondary-btn-text': '#4E342E',
      '--theme-secondary-btn-border': '#BF360C',
      '--theme-selected-card-bg': '#FFF3E0',
      '--theme-hover-bg': '#FFF3E0',
      '--theme-bgm-active-bg': '#FFD1A9',
      '--theme-bgm-active-text': '#5C2605',
    },
    treeCanopyColors: [0xE76F51, 0xF4A261, 0xE9C46A],
    particlePalette: [0xFFE082, 0xE9C46A, 0xF4A261, 0xE76F51, 0xD64933],
    particleShape: 'autumn_maple',
  },
  winter: {
    id: 'winter',
    label: '❄️ Mùa Đông (Tuyết Trắng & Băng Lam)',
    description: 'Bông tuyết trắng tinh khôi và pha lê băng giá lấp lánh',
    icon: '❄️',
    cssVars: {
      '--color-bg-cream': '#F4F9FF',
      '--color-surface-card': '#E6F2FF',
      '--color-surface-elevated': '#D0E6FF',
      '--color-accent-pink': '#72C3DC',
      '--color-coral-hover': '#4EA8DE',
      '--color-accent-lotus': '#3A86FF',
      '--theme-primary-btn': '#1E88E5',
      '--theme-primary-btn-hover': '#1565C0',
      '--theme-secondary-btn-bg': '#E1F5FE',
      '--theme-secondary-btn-hover': '#B3E5FC',
      '--theme-secondary-btn-text': '#01579B',
      '--theme-secondary-btn-border': '#0277BD',
      '--theme-selected-card-bg': '#E3F2FD',
      '--theme-hover-bg': '#E1F5FE',
      '--theme-bgm-active-bg': '#CBE6FF',
      '--theme-bgm-active-text': '#0D3768',
    },
    treeCanopyColors: [0x90CAF9, 0xBDE0FE, 0xFFFFFF],
    particlePalette: [0xFFFFFF, 0xE6F2FF, 0xBDE0FE, 0x90CAF9, 0x72C3DC],
    particleShape: 'winter_snowflake',
  },
};

export function getSeasonTheme(themeId?: string): SeasonThemePalette {
  if (themeId && themeId in SEASON_THEMES) {
    return SEASON_THEMES[themeId as SeasonThemeId];
  }
  return SEASON_THEMES.spring;
}

export function applySeasonThemeToDOM(themeId: SeasonThemeId = 'spring'): SeasonThemePalette {
  const theme = getSeasonTheme(themeId);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-season-theme', theme.id);
    for (const [k, v] of Object.entries(theme.cssVars)) {
      root.style.setProperty(k, v);
    }
    let metaThemeColor = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
    if (!metaThemeColor && document.head) {
      metaThemeColor = document.createElement('meta');
      metaThemeColor.setAttribute('name', 'theme-color');
      document.head.appendChild(metaThemeColor);
    }
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', theme.cssVars['--color-accent-pink'] || '#FF8FAB');
    }
  }
  return theme;
}

export class SeasonThemeManager {
  private static currentSeason: SeasonThemeId = 'spring';

  public static getSavedSeason(): SeasonThemeId {
    if (typeof localStorage === 'undefined') return 'spring';
    try {
      const saved = localStorage.getItem(SEASON_STORAGE_KEY_V2) || localStorage.getItem(SEASON_STORAGE_KEY_LEGACY);
      if (saved && (saved === 'spring' || saved === 'summer' || saved === 'autumn' || saved === 'winter')) {
        return saved as SeasonThemeId;
      }
    } catch {
      // ignore
    }
    return 'spring';
  }

  public static getCurrentTheme(): SeasonThemePalette {
    return getSeasonTheme(this.currentSeason);
  }

  public static getSeason(): SeasonThemeId {
    return this.currentSeason;
  }

  public static applySeason(
    themeId: SeasonThemeId,
    opts?: { immediate?: boolean; skipHud?: boolean; skipStorage?: boolean }
  ): SeasonThemePalette {
    this.currentSeason = themeId;
    if (!opts?.skipStorage && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(SEASON_STORAGE_KEY_V2, themeId);
      } catch {
        // ignore
      }
    }
    const palette = applySeasonThemeToDOM(themeId);
    if (!opts?.skipHud) {
      try {
        seasonalHudOverlayManager.applySeason(themeId);
      } catch {
        // ignore
      }
    }
    try {
      globalEventBus.emit('season:changed', { season: themeId });
    } catch {
      // ignore
    }
    return palette;
  }
}

/**
 * Vẽ một hạt hiệu ứng (cánh hoa đào, lá xanh mùa hạ, lá phong mùa thu, hoa tuyết mùa đông)
 * theo đúng theme hiện tại.
 */
export function drawSeasonParticleShape(
  g: Graphics,
  shape: 'sakura' | 'summer_leaf' | 'autumn_maple' | 'winter_snowflake',
  px: number,
  py: number,
  size: number,
  angle: number,
  color: number,
  alpha = 1.0,
  strokeColor = 0x6B3A5B
): void {
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);

  switch (shape) {
    case 'sakura':
    case 'summer_leaf': {
      // Cánh hoa / chiếc lá oval thon nhọn 2 đầu
      g.moveTo(px - ca * size, py - sa * size)
        .quadraticCurveTo(px - sa * size * 0.72, py + ca * size * 0.72, px + ca * size, py + sa * size)
        .quadraticCurveTo(px + sa * size * 0.72, py - ca * size * 0.72, px - ca * size, py - sa * size)
        .closePath()
        .fill({ color, alpha })
        .stroke({ color: strokeColor, width: 1.2, alpha: 0.65 * alpha });
      break;
    }
    case 'autumn_maple': {
      // Lá phong 3 đỉnh nhọn phong cách chibi hoạt hình
      const s = size * 0.9;
      g.moveTo(px - ca * s * 0.5, py - sa * s * 0.5)
        .lineTo(px - sa * s * 0.7, py + ca * s * 0.7)
        .lineTo(px + ca * s * 1.1, py + sa * s * 1.1)
        .lineTo(px + sa * s * 0.7, py - ca * s * 0.7)
        .closePath()
        .fill({ color, alpha })
        .stroke({ color: strokeColor, width: 1.2, alpha: 0.65 * alpha });
      break;
    }
    case 'winter_snowflake': {
      // Hoa tuyết 6 cánh tinh thể băng
      const s = size * 0.85;
      for (let i = 0; i < 3; i++) {
        const a = angle + (i * Math.PI) / 3;
        const dx = Math.cos(a) * s;
        const dy = Math.sin(a) * s;
        g.moveTo(px - dx, py - dy)
          .lineTo(px + dx, py + dy)
          .stroke({ color, width: 1.8, alpha });
      }
      g.circle(px, py, s * 0.28).fill({ color: 0xffffff, alpha });
      break;
    }
  }
}
