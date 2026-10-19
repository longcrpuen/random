/**
 * ============================================================================
 * TÙY CHỈNH NHẠC NỀN BACKGROUND (CUSTOM BACKGROUND MUSIC - BGM)
 * ============================================================================
 * Thư mục: `custom/background-music.ts`
 *
 * Bạn có thể dễ dàng quản lý danh sách nhạc nền tại file này:
 *
 * 1. THÊM BÀI HÁT TỪ FILE NHẠC CỦA BẠN (.mp3, .ogg):
 *    - Đặt tệp âm thanh vào thư mục `public/audio/bgm/ten-bai-hat.mp3`
 *    - Thêm một mục vào mảng `BGM_TRACKS` bên dưới:
 *      {
 *        id: 'ten-bai-hat',
 *        title: 'Tên bài hát của bạn',
 *        artist: 'Tên ca sĩ / tác giả',
 *        type: 'file',
 *        url: '/audio/bgm/ten-bai-hat.mp3',
 *        description: 'Mô tả bài hát',
 *      }
 *
 * 2. ĐỔI BÀI HÁT PHÁT MẶC ĐỊNH:
 *    - Thay đổi hằng số `DEFAULT_BGM_TRACK_ID = 'id-bai-hat'`
 *
 * 3. TẢI FILE TRỰC TIẾP TRÊN GIAO DIỆN WEB:
 *    - Bấm nút "Cài Đặt" (bánh răng) trên thanh điều khiển -> mục "Nhạc nền BGM" -> bấm nút "+ Thêm nhạc từ máy"
 */

export interface BGMTrack {
  id: string;
  title: string;
  artist?: string;
  url?: string;
  type: 'synth' | 'file';
  synthPreset?: 'neu-lofi' | 'tokt-upbeat' | 'sakura-musicbox';
  description?: string;
}

export const DEFAULT_BGM_TRACK_ID = 'neu-lofi';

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
   }
];

export const DEFAULT_BGM_TRACKS = BGM_TRACKS;