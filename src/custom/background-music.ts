export interface BGMTrack {
  id: string;
  title: string;
  artist?: string;
  url?: string;
  type: 'synth' | 'file';
  synthPreset?: 'neu-lofi' | 'tokt-upbeat' | 'sakura-musicbox';
  description?: string;
}

/**
 * =========================================================================
 * SINGLE SOURCE OF TRUTH (NGUỒN DỮ LIỆU DUY NHẤT) CHO NHẠC NỀN BGM:
 * - Để thêm bài hát mới: Thêm 1 object vào mảng BGM_TRACKS bên dưới.
 * - Để đổi bài hát mặc định: Chỉ cần sửa DEFAULT_BGM_TRACK_ID ngay dòng bên dưới.
 * Mọi nơi trong ứng dụng (Audio Manager, Config, Store, UI Settings Modal,
 * LocalStorage Fallback, Test Suites) sẽ TỰ ĐỘNG đồng bộ 100%!
 * =========================================================================
 */
export const DEFAULT_BGM_TRACK_ID = 'edcptk';

export const BGM_TRACKS: BGMTrack[] = [
  {
    id: 'neu-lofi',
    title: 'NEU Campus Lo-Fi Chill',
    artist: 'Antigravity Studio',
    type: 'synth',
    synthPreset: 'neu-lofi',
    description: 'Hợp âm Electric Piano & Lo-Fi Beat êm dịu, ấm áp trên giảng đường NEU',
  },
  {
    id: 'tokt-upbeat',
    title: 'Toán Kinh Tế NEU Melodic Anthem',
    artist: 'TOKT Ensemble',
    type: 'synth',
    synthPreset: 'tokt-upbeat',
    description: 'Giai điệu vui tươi, năng động, rộn ràng khí thế sinh viên Toán Kinh Tế',
  },
  {
    id: 'sakura-musicbox',
    title: 'Sakura Wind Chimes & Music Box',
    artist: 'NEU Cherry Garden',
    type: 'synth',
    synthPreset: 'sakura-musicbox',
    description: 'Hộp nhạc chuông gió và tiếng đàn trong trẻo dưới hàng cây hoa anh đào',
  },
  {
    id: 'campus-mp3-sample',
    title: 'Giai Điệu Tuổi Trẻ (File Mẫu)',
    artist: 'Đại Học Kinh Tế Quốc Dân',
    type: 'file',
    url: '/audio/bgm/campus-lofi.mp3',
    description: 'Nhạc nền từ file âm thanh mp3/ogg lưu trong public/audio/bgm/',
  },
  {
    id: 'edcptk',
    title: 'edcptk',
    artist: 'deo bit',
    type: 'file',
    url: '/audio/bgm/edcptk.m4a',
    description: 'dangcap',
  },
];

export const DEFAULT_BGM_TRACKS = BGM_TRACKS;

export function getBgmTracks(): BGMTrack[] {
  return [...BGM_TRACKS];
}

export function getBgmTrackById(id: string): BGMTrack | undefined {
  return BGM_TRACKS.find((t) => t.id === id);
}

