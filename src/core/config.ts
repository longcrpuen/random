import type { Config, DramaLevel } from './types';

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

export const DEFAULT_CONFIG: Config = {
  picksPerRound: 1,
  removeAfterPick: true,
  modeSelection: 'surprise',
  modeWeights: {},
  fillerCount: 15,
  dramaLevel: 'vua',
  soundOn: true,
  soundVolume: 0.8,
  reducedEffects: detectPrefersReducedMotion(),
  showFunnyCaptions: true,
  clothingGagAllowed: true,
  showZeroWeightInScene: false,
};

/**
 * Chuẩn hóa và làm sạch cấu hình đầu vào, đảm bảo tuân thủ giới hạn an toàn.
 */
export function sanitizeConfig(raw: Partial<Config> | null | undefined): Config {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_CONFIG };
  }

  // Giới hạn số người bốc mỗi lượt từ 1 đến 20
  const picks = Number.isInteger(raw.picksPerRound)
    ? Math.max(1, Math.min(20, raw.picksPerRound!))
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

  return {
    picksPerRound: picks,
    removeAfterPick: typeof raw.removeAfterPick === 'boolean' ? raw.removeAfterPick : DEFAULT_CONFIG.removeAfterPick,
    modeSelection: typeof raw.modeSelection === 'string' && raw.modeSelection.trim().length > 0
      ? raw.modeSelection.trim()
      : DEFAULT_CONFIG.modeSelection,
    modeWeights: raw.modeWeights && typeof raw.modeWeights === 'object'
      ? { ...raw.modeWeights }
      : { ...DEFAULT_CONFIG.modeWeights },
    fillerCount: filler,
    dramaLevel,
    soundOn: typeof raw.soundOn === 'boolean' ? raw.soundOn : DEFAULT_CONFIG.soundOn,
    soundVolume,
    reducedEffects: typeof raw.reducedEffects === 'boolean' ? raw.reducedEffects : DEFAULT_CONFIG.reducedEffects,
    showFunnyCaptions: typeof raw.showFunnyCaptions === 'boolean' ? raw.showFunnyCaptions : DEFAULT_CONFIG.showFunnyCaptions,
    clothingGagAllowed: typeof raw.clothingGagAllowed === 'boolean' ? raw.clothingGagAllowed : DEFAULT_CONFIG.clothingGagAllowed,
    showZeroWeightInScene: typeof raw.showZeroWeightInScene === 'boolean' ? raw.showZeroWeightInScene : DEFAULT_CONFIG.showZeroWeightInScene,
  };
}
