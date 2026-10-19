import type { Config } from './types';

export const DEFAULT_QUIPS: string[] = [
  'Bị đĩa bay hút mất dép!',
  'Vấp phải cục đá bay thẳng vào vũ trụ!',
  'Đi mua trà sữa lạc trôi sang dị giới!',
  'Trượt vỏ chuối bay vút lên sao Hỏa!',
  'Đang đứng ngơ ngác thì bị hốt mất tiêu!',
  'Hắt xì một cái bay màu khỏi phố!',
  'Cơn gió lạ cuốn bay theo mây trời!',
  'Bị nam châm khổng lồ hút bay qua mái nhà!',
  'Nghe tiếng boing giật mình văng lên cung trăng!',
  'Bị mèo thần bí câu mất khỏi hàng ngũ!',
  'Bấm quẻ trúng ngay vé du hành không gian!',
  'Chưa kịp định hình đã thấy chân lơ lửng!',
  'Pochita giật dây bay vút lên trời!',
  'Cụ Chó gậy trúc niệm chú Lạc Trôi!',
  'Gà Kung Fu tung cước phi thân!',
  'Vịt khoa học du hành đa vũ trụ Rick & Morty!',
  'Mèo Hư Không mở cổng không gian The Void!',
];

export const PANIC_LINES = {
  ufo: [
    'Ủa cái gì dợ?!',
    'Á á á đĩa bay tới!',
    'UFO hút mất dép bây giờ!',
    'Cứu tui với trời ơi!',
    'Chùm sáng gì chói mắt quá!',
    'Đang yên đang lành tự nhiên bay?!',
    'Tự nhiên chân lơ lửng rồi!',
    'Đĩa bay xịn quá nhưng tha tui đi!',
  ],
  claw: [
    'Cái càng gắp khổng lồ kìa!',
    'Đừng gắp tui mà!',
    'Tránh xa cái vuốt sắt ra!',
    'Á á càng rơi trúng đầu rồi!',
    'Tui có phải gấu bông đâu trời!',
    'Càng gắp rung bần bật cứu tui!',
  ],
  tsunami: [
    'Sóng thần tràn vào trường rồi!',
    'Bong bóng nước to quá cứu tui!',
    'Biển nước mênh mông bơi sao kịp!',
    'Á á ướt hết cả người rồi!',
    'Ủa sao tự nhiên ngập lụt dợ?!',
    'Bong bóng khổng lồ ôm trọn tui rồi!',
  ],
  pelican: [
    'Bồ nông khổng lồ hạ cánh!',
    'Cái mỏ to như cái thuyền kìa!',
    'Nó sắp xúc tui vào mỏ rồi!',
    'Đừng nuốt tui bồ nông ơi!',
    'Cánh vỗ phần phật chạy đâuuu?!',
    'Bọc mỏ bồ nông ấm ghê á!',
  ],
  dog: [
    'Cụ Chó gậy trúc xuất hiện rồi!',
    'Hào quang chói lóa quá!',
    'Đừng bỏ tui vào bao tải Cụ ơi!',
    'Bao tải thần bí sau lưng kìa!',
    'Cụ Chó chọn trúng ai dợ?!',
    'Được Cụ Chó ban phước rồi!',
  ],
  general: [
    'Ủa chuyện gì sắp tới vậy?!',
    'Ai sẽ xuất hiện đây?!',
    'Chạy ngay đi trước khi quá muộn!',
    'Cứu bé zới trời ơiii!',
    'Gió ở đâu thổi bay cả nón!',
    'Trời đất ơi chuyện gì thế này?!',
  ],
};

export type PanicCategory = keyof typeof PANIC_LINES;

let captionsProvider: (() => boolean) | null = null;
let quipsListProvider: (() => string[]) | null = null;

/**
 * Đăng ký hàm cung cấp trạng thái công tắc showFunnyCaptions từ store
 */
export function setCaptionsProvider(provider: () => boolean): void {
  captionsProvider = provider;
}

/**
 * Đăng ký hàm cung cấp danh sách quips từ store
 */
export function setQuipsListProvider(provider: () => string[]): void {
  quipsListProvider = provider;
}

/**
 * Kiểm tra xem công tắc câu thoại có đang bật hay không.
 * Nguồn sự thật duy nhất (Single Source of Truth) từ Config.
 */
export function captionsEnabled(config?: Config): boolean {
  if (config) {
    return Boolean(config.showFunnyCaptions);
  }
  if (captionsProvider) {
    return captionsProvider();
  }
  return true;
}

/**
 * Lấy một câu la hét hoảng loạn cho đám đông.
 * Trả về `null` nếu công tắc câu thoại đang TẮT.
 */
export function getPanicLine(
  category?: 'ufo' | 'claw' | 'tsunami' | 'pelican' | 'dog' | 'general',
  config?: Config
): string | null {
  if (!captionsEnabled(config)) {
    return null;
  }
  const cat = category || 'general';
  const pool = PANIC_LINES[cat] || PANIC_LINES.general;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index] || 'Cứu tui với!';
}

/**
 * Lấy một câu thoại châm biếm / chúc mừng kết quả cho người trúng.
 * Trả về `null` nếu công tắc câu thoại đang TẮT.
 */
export function getQuip(
  customQuipsList?: string[],
  config?: Config
): string | null {
  if (!captionsEnabled(config)) {
    return null;
  }
  let pool = customQuipsList && customQuipsList.length > 0 ? customQuipsList : undefined;
  if (!pool && quipsListProvider) {
    pool = quipsListProvider();
  }
  const list = pool && pool.length > 0 ? pool : DEFAULT_QUIPS;
  const index = Math.floor(Math.random() * list.length);
  return list[index] || 'Bị hút mất rồi!';
}

/**
 * Hàm tương thích ngược: trả về câu quip ngẫu nhiên hoặc chuỗi rỗng khi tắt thoại.
 */
export function getRandomQuip(quipsList: string[] = DEFAULT_QUIPS): string {
  const q = getQuip(quipsList);
  return q !== null ? q : '';
}
