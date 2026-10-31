import type { Config, DramaLevel, QualityLevel, ActorScaleSetting, ClawSpeedSetting, PickConditionMode } from './types';
import { DEFAULT_BGM_TRACK_ID, BGM_TRACKS } from '../custom/background-music';

function detectPrefersReducedMotion(): boolean {
  if (typeof window !== 'undefined' && window.matchMedia) {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      /* ignore matchMedia error in non-browser env */
    }
  }
  return false;
}

export const ACTOR_SCALE_VALUES: Record<ActorScaleSetting, number> = {
  vua: 1.0,
  lon: 1.35,
  rat_lon: 1.7,
};

export const CLAW_SPEED_VALUES: Record<ClawSpeedSetting, number> = {
  cham: 0.6,
  vua: 0.85,
  nhanh: 1.1,
};

export function getActorScaleMultiplier(setting?: ActorScaleSetting): number {
  return ACTOR_SCALE_VALUES[setting || 'lon'] ?? 1.35;
}

export function getClawSpeedMultiplier(setting?: ClawSpeedSetting): number {
  return CLAW_SPEED_VALUES[setting || 'cham'] ?? 0.6;
}

export const DEFAULT_MODE_WEIGHTS: Record<string, number> = {
  ufo: 1,
  claw: 1,
  tsunami: 1,
  pelican: 1,
  'aura-dog': 1,
  placeholder: 0,
};

export const DEFAULT_CONFIG: Config = {
  picksPerRound: 1,
  pickCount: 1,
  removeAfterPick: true,
  modeSelection: 'surprise',
  modeWeights: { ...DEFAULT_MODE_WEIGHTS },
  fillerCount: 15,
  dramaLevel: 'vua',
  soundOn: true,
  soundVolume: 0.8,
  reducedEffects: detectPrefersReducedMotion(),
  qualityLevel: 'auto',
  showFunnyCaptions: true,
  clothingGagAllowed: true,
  showZeroWeightInScene: false,

  // PHASE 3f: CẤU HÌNH MỚI
  actorScale: 'lon',
  clawSpeed: 'cham',
  cameraFocus: true,
  showTributeBanner: false,
  tributeBanner: false,
  oct20BannerOn: false,

  // PHASE 4b: ĐIỀU KIỆN KẾT HỢP
  pickConditionMode: 'none',
  customMinMale: 1,
  customMinFemale: 1,

  // PHASE 4k: NHẠC NỀN BGM & CHẾ ĐỘ TOKT
  bgmOn: true,
  bgmVolume: 0.15,
  bgmTrackId: DEFAULT_BGM_TRACK_ID,
  toktMode: false,
  neuBgOn: true,
  seasonTheme: 'spring',
};

/**
 * Chuẩn hóa hệ số chế độ (modeWeight): số thực trong khoảng 0-10, bước 0.5, mặc định 1.
 * 0 = tắt hoàn toàn chế độ đó.
 */
export function sanitizeModeWeight(rawWeight: unknown): number {
  if (typeof rawWeight !== 'number' || !Number.isFinite(rawWeight)) {
    return 1;
  }
  if (rawWeight <= 0) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(10, rawWeight));
  return Math.round(clamped * 2) / 2;
}

/**
 * Lấy trọng số của một mode. Nếu chưa được cấu hình hoặc không hợp lệ, mặc định trả về 1.
 */
export function getModeWeight(modeId: string, modeWeights?: Record<string, number>): number {
  if (!modeWeights || typeof modeWeights[modeId] !== 'number' || !Number.isFinite(modeWeights[modeId])) {
    return modeId === 'placeholder' ? 0 : 1;
  }
  return sanitizeModeWeight(modeWeights[modeId]);
}

/**
 * Kiểm tra xem một mode có đang bị tắt (hệ số = 0) hay không.
 */
export function isModeDisabled(modeId: string, modeWeights?: Record<string, number>): boolean {
  return getModeWeight(modeId, modeWeights) === 0;
}

/**
 * Kiểm tra xem một mode có đang được bật (hệ số > 0) hay không.
 */
export function isModeEnabled(modeId: string, modeWeights?: Record<string, number>): boolean {
  return getModeWeight(modeId, modeWeights) > 0;
}

/**
 * Chuẩn hóa và làm sạch cấu hình đầu vào, đảm bảo tuân thủ giới hạn an toàn.
 */
export function sanitizeConfig(raw: Partial<Config> | null | undefined): Config {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CONFIG, modeWeights: { ...DEFAULT_MODE_WEIGHTS } };
  }

  // Giới hạn số người bốc mỗi lượt từ 1 đến 20 (4L-05: Đồng bộ 2 chiều pickCount và picksPerRound)
  const rawPicksVal = raw.pickCount !== undefined ? raw.pickCount : raw.picksPerRound;
  const picks = Number.isInteger(rawPicksVal)
    ? Math.max(1, Math.min(20, rawPicksVal!))
    : DEFAULT_CONFIG.picksPerRound;

  // Giới hạn người qua đường từ 0 đến 50
  const filler = Number.isInteger(raw.fillerCount)
    ? Math.max(0, Math.min(50, raw.fillerCount!))
    : DEFAULT_CONFIG.fillerCount;

  const validDrama: DramaLevel[] = ['thap', 'vua', 'cao'];
  const dramaLevel = validDrama.includes(raw.dramaLevel as DramaLevel)
    ? (raw.dramaLevel as DramaLevel)
    : DEFAULT_CONFIG.dramaLevel;

  const soundVolume = typeof raw.soundVolume === 'number' && !isNaN(raw.soundVolume)
    ? Math.max(0, Math.min(1, raw.soundVolume))
    : DEFAULT_CONFIG.soundVolume;

  // Migrate cài đặt cũ: khởi tạo với DEFAULT_MODE_WEIGHTS đều nhau = 1
  const sanitizedModeWeights: Record<string, number> = { ...DEFAULT_MODE_WEIGHTS };
  if (raw.modeWeights && typeof raw.modeWeights === 'object') {
    for (const [key, val] of Object.entries(raw.modeWeights)) {
      if (typeof key === 'string' && key.trim().length > 0) {
        const trimmedKey = key.trim();
        if (typeof val === 'number' && Number.isFinite(val)) {
          sanitizedModeWeights[trimmedKey] = sanitizeModeWeight(val);
        } else if (val === undefined || val === null || (typeof val === 'number' && isNaN(val))) {
          sanitizedModeWeights[trimmedKey] = trimmedKey === 'placeholder' ? 0 : 1;
        }
      }
    }
  }

  const validQuality: QualityLevel[] = ['auto', 'toi_da', 'cao', 'vua', 'thap'];
  const qualityLevel = validQuality.includes(raw.qualityLevel as QualityLevel)
    ? (raw.qualityLevel as QualityLevel)
    : DEFAULT_CONFIG.qualityLevel ?? 'auto';

  // PHASE 3f: CẤU HÌNH MỚI
  const validActorScale: ActorScaleSetting[] = ['vua', 'lon', 'rat_lon'];
  const actorScale = validActorScale.includes(raw.actorScale as ActorScaleSetting)
    ? (raw.actorScale as ActorScaleSetting)
    : DEFAULT_CONFIG.actorScale;

  const validClawSpeed: ClawSpeedSetting[] = ['cham', 'vua', 'nhanh'];
  const clawSpeed = validClawSpeed.includes(raw.clawSpeed as ClawSpeedSetting)
    ? (raw.clawSpeed as ClawSpeedSetting)
    : DEFAULT_CONFIG.clawSpeed;

  const cameraFocus = typeof raw.cameraFocus === 'boolean'
    ? raw.cameraFocus
    : DEFAULT_CONFIG.cameraFocus;

  const rawTribute = typeof raw.tributeBanner === 'boolean'
    ? raw.tributeBanner
    : typeof raw.showTributeBanner === 'boolean'
    ? raw.showTributeBanner
    : typeof (raw as any)?.oct20BannerOn === 'boolean'
    ? (raw as any).oct20BannerOn
    : (DEFAULT_CONFIG.showTributeBanner ?? false);

  const showTributeBanner = rawTribute;
  const tributeBanner = rawTribute;

  const VALID_CONDITION_MODES: readonly PickConditionMode[] = [
    'none',
    'pair_mf',
    'only_female',
    'only_male',
    'custom_quota',
  ];

  const pickConditionMode: PickConditionMode = VALID_CONDITION_MODES.includes(
    raw.pickConditionMode as PickConditionMode
  )
    ? (raw.pickConditionMode as PickConditionMode)
    : (DEFAULT_CONFIG.pickConditionMode ?? 'none');

  const customMinMale = Number.isInteger(raw.customMinMale)
    ? Math.max(0, Math.min(20, raw.customMinMale!))
    : (DEFAULT_CONFIG.customMinMale ?? 1);

  const customMinFemale = Number.isInteger(raw.customMinFemale)
    ? Math.max(0, Math.min(20, raw.customMinFemale!))
    : (DEFAULT_CONFIG.customMinFemale ?? 1);

  return {
    picksPerRound: picks,
    pickCount: picks,
    removeAfterPick: typeof raw.removeAfterPick === 'boolean' ? raw.removeAfterPick : DEFAULT_CONFIG.removeAfterPick,
    modeSelection: typeof raw.modeSelection === 'string' && raw.modeSelection.trim().length > 0
      ? raw.modeSelection.trim()
      : DEFAULT_CONFIG.modeSelection,
    modeWeights: sanitizedModeWeights,
    fillerCount: filler,
    dramaLevel,
    soundOn: typeof raw.soundOn === 'boolean' ? raw.soundOn : DEFAULT_CONFIG.soundOn,
    soundVolume,
    reducedEffects: typeof raw.reducedEffects === 'boolean' ? raw.reducedEffects : DEFAULT_CONFIG.reducedEffects,
    qualityLevel,
    showFunnyCaptions: typeof raw.showFunnyCaptions === 'boolean' ? raw.showFunnyCaptions : DEFAULT_CONFIG.showFunnyCaptions,
    clothingGagAllowed: typeof raw.clothingGagAllowed === 'boolean' ? raw.clothingGagAllowed : DEFAULT_CONFIG.clothingGagAllowed,
    showZeroWeightInScene: typeof raw.showZeroWeightInScene === 'boolean' ? raw.showZeroWeightInScene : DEFAULT_CONFIG.showZeroWeightInScene,
    actorScale,
    clawSpeed,
    cameraFocus,
    showTributeBanner,
    tributeBanner,
    oct20BannerOn: tributeBanner,
    pickConditionMode,
    customMinMale,
    customMinFemale,
    bgmOn: typeof raw.bgmOn === 'boolean' ? raw.bgmOn : (DEFAULT_CONFIG.bgmOn ?? true),
    bgmVolume: (() => {
      let vol = typeof raw.bgmVolume === 'number' && Number.isFinite(raw.bgmVolume)
        ? Math.max(0, Math.min(1, raw.bgmVolume))
        : 0.15;
      if (typeof localStorage !== 'undefined') {
        try {
          if (!localStorage.getItem('bgmVol15Migrated_v4y')) {
            localStorage.setItem('bgmVol15Migrated_v4y', 'true');
            if (vol === 0.5 || vol === 0.35) {
              vol = 0.15;
            }
          }
        } catch {
          // ignore
        }
      }
      return vol;
    })(),
    bgmTrackId: (() => {
      const rawTrack = typeof raw.bgmTrackId === 'string' ? raw.bgmTrackId.trim() : '';
      return rawTrack && BGM_TRACKS.some((t) => t.id === rawTrack) ? rawTrack : DEFAULT_BGM_TRACK_ID;
    })(),
    toktMode: typeof raw.toktMode === 'boolean' ? raw.toktMode : (DEFAULT_CONFIG.toktMode ?? false),
    neuBgOn: typeof raw.neuBgOn === 'boolean' ? raw.neuBgOn : (DEFAULT_CONFIG.neuBgOn ?? true),
    seasonTheme: ['spring', 'summer', 'autumn', 'winter'].includes(raw.seasonTheme as string)
      ? (raw.seasonTheme as 'spring' | 'summer' | 'autumn' | 'winter')
      : (DEFAULT_CONFIG.seasonTheme ?? 'spring'),
  };
}

