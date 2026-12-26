export type Gender = 'nam' | 'nu' | 'khac';

export interface Person {
  id: string;
  name: string;
  gender: Gender;
  avatar?: string; // id tham chiếu trong IndexedDB hoặc dataURL
  avatarUrl?: string; // Đồng bộ URL avatar
  customAvatar?: string; // Ảnh tải lên tùy chỉnh từ máy của người dùng
  weight: number; // Mặc định là 1, >= 0 (0 = không bao giờ trúng)
  alive: boolean; // true nếu còn trong danh sách có thể bốc
  eliminated?: boolean; // Phase 5.E: Đồng bộ nghịch đảo với alive (eliminated === !alive)
  presetId?: string; // 4Y-05: Chủng tộc / Skin preset (default, cow, chicken, duck, cat, dog, rabbit, bear)
  genderWarning?: boolean; // Cảnh báo nếu giới tính lạ được map về 'khac'
}

export interface NamedList {
  id: string;
  name: string; // Tên danh sách (vd: "Nhóm Bạn Thân", "Lớp 12A1")
  persons: Person[];
  members?: Person[]; // Phase 5.E: Alias tương thích ngược hai chiều với persons
  createdAt: number;
  updatedAt: number;
}

export type DramaLevel = 'thap' | 'vua' | 'cao';

export type QualityLevel = 'auto' | 'toi_da' | 'cao' | 'vua' | 'thap';

export type ActorScaleSetting = 'vua' | 'lon' | 'rat_lon';

export type ClawSpeedSetting = 'cham' | 'vua' | 'nhanh';

export type PickConditionMode = 'none' | 'pair_mf' | 'only_female' | 'only_male' | 'custom_quota';

export interface Config {
  picksPerRound: number; // 1-20, mặc định 1
  pickCount?: number; // 4L-05: Alias 2 chiều cho picksPerRound (1-20)
  removeAfterPick: boolean; // Loại người trúng sau mỗi lượt
  modeSelection: 'surprise' | string; // 'surprise' hoặc ID mode cụ thể
  modeWeights: Record<string, number>; // Trọng số mode khi ở chế độ 'surprise'
  fillerCount: number; // Số người qua đường không tên
  dramaLevel: DramaLevel; // 'thap' | 'vua' | 'cao'
  soundOn: boolean; // Bật / tắt âm thanh
  soundVolume?: number; // Âm lượng 0.0 - 1.0, mặc định 0.8
  reducedEffects: boolean; // Giảm hiệu ứng cho máy yếu hoặc trợ năng
  qualityLevel?: QualityLevel; // 'auto' | 'cao' | 'vua' | 'thap' (mặc định 'auto')
  showFunnyCaptions: boolean; // Hiện câu thoại dí dỏm
  clothingGagAllowed: boolean; // Bật / tắt trò đùa trang phục (luôn có đồ bảo hộ)
  showZeroWeightInScene?: boolean; // Người hệ số 0 vẫn hiện trong cảnh (không tên)

  // PHASE 3f: CẤU HÌNH MỚI
  actorScale?: ActorScaleSetting; // 'vua' (1.0) | 'lon' (1.35, MẶC ĐỊNH) | 'rat_lon' (1.7)
  clawSpeed?: ClawSpeedSetting; // 'cham' (0.6, MẶC ĐỊNH) | 'vua' (0.85) | 'nhanh' (1.1)
  cameraFocus?: boolean; // MẶC ĐỊNH true
  showTributeBanner?: boolean; // MẶC ĐỊNH true (Băng rôn tri ân phụ nữ 20/10)

  // PHASE 4b: ĐIỀU KIỆN KẾT HỢP KHI BỐC >= 2 NGƯỜI
  pickConditionMode?: PickConditionMode;
  customMinMale?: number;
  customMinFemale?: number;

  // PHASE 4k: NHẠC NỀN BGM & CHẾ ĐỘ TOKT
  bgmOn?: boolean; // Bật / tắt nhạc nền (mặc định true)
  bgmVolume?: number; // Âm lượng nhạc nền 0.0 - 1.0 (mặc định 0.35)
  bgmTrackId?: string; // ID bài nhạc nền mặc định ('neu-lofi')
  toktMode?: boolean; // Chế độ Lớp & Ngành Toán Kinh Tế NEU (mặc định false)
  neuBgOn?: boolean; // 4V-10: Bật / tắt nền trường NEU — Tòa A2 & Nhà Văn Hóa (mặc định true)
  seasonTheme?: 'spring' | 'summer' | 'autumn' | 'winter'; // 4Y-03: Theme 4 Mùa (Xuân, Hạ, Thu, Đông)

  [key: string]: unknown;
}

export interface PickResult {
  round: number;
  modeId: string;
  modeName: string;
  chosen: Person[];
  quips: Record<string, string>; // personId -> câu thoại hài hước
  timestamp: number;
}

export interface PickModeContext {
  container?: HTMLElement;
  config: Config;
  round: number;
  chosenIds?: readonly string[];
  reportProgress?: (phase: string, progress: number) => void;
}

export interface PickMode {
  id: string;
  name: string; // Tên tiếng Việt đầy đủ
  description: string;
  weight: number; // Trọng số mặc định
  run(ctx: PickModeContext, chosen: Person[]): Promise<void>;
  execute?(ctx: PickModeContext, chosen: Person[]): Promise<void>;
  abort?(reason?: string): void;
  expectedDurationMs?(n: number, config?: Partial<Omit<Config, 'dramaLevel'>> & { dramaLevel?: string }): number;
}

export interface EngineMetrics {
  activeTickers: number;
  activeTweens: number;
  activeListeners: number;
  registeredActors: number;
  speechActiveCount: number;
}

export type CoreEventMap = {
  'round:start': { round: number; picksRequested: number };
  'round:end': { round: number; result?: PickResult };
  'round:error': { code: string; message: string };
  'round:timeout': {
    round: number;
    modeId: string;
    modeName: string;
    budgetMs: number;
    reason: string;
  };
  'debug:warning': {
    timestamp: number;
    message: string;
    round?: number;
  };
  'modal:result:close': void;
  'modal:result:show': { result: PickResult };
  'modal:result:visibility': { visible: boolean };
  'mode:selected': { modeId: string; modeName: string };
  'mode:progress': { phase: string; progress?: number; mode?: string; personIndex?: number };
  'pick:chosen': { chosen: Person[]; round: number; modeId: string; deferFocus?: boolean };
  'pick:completed': { result: PickResult };
  'person:eliminated': { person: Person };
  'persons:updated': Person[];
  'store:updated': void;
  'lists:updated': { lists: NamedList[]; activeListId: string };
  'config:updated': { config: Config; changedKeys?: (keyof Config)[] };
  'pool:reset': void;
  'avatar:changed': { personId: string; avatarUrl?: string };
  'ufo:beam-pulse': { intensity: number };
  'quality:adaptive-changed': { level: 'toi_da' | 'cao' | 'vua' | 'thap' };
  'season:changed': { season: string };
  'scene:contextlost': void;
  'scene:contextrestored': void;
};
