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
];

/**
 * Lấy ngẫu nhiên một câu thoại quip từ danh sách
 */
export function getRandomQuip(quipsList: string[] = DEFAULT_QUIPS): string {
  const list = quipsList.length > 0 ? quipsList : DEFAULT_QUIPS;
  const index = Math.floor(Math.random() * list.length);
  return list[index] || 'Bị hút mất rồi!';
}
