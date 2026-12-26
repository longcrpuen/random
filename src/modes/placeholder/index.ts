import type { PickMode, PickModeContext } from '../types';
import type { Person } from '../../core/types';

export const placeholderMode: PickMode = {
  id: 'placeholder',
  name: 'Chế độ Kiểm thử (Mẫu)',
  description: 'Ghi log danh sách người được chọn ra console để kiểm tra luồng end-to-end',
  weight: 0,

  async run(ctx: PickModeContext, chosen: Person[]): Promise<void> {
    if (import.meta.env.DEV) {
      console.log(
        `%c[AI BỊ HÚT?] 🎯 BẮT ĐẦU VÒNG ${ctx.round} — Chế độ: ${this.name}`,
        'background: #6B3A5B; color: #FFF7F2; font-weight: bold; padding: 4px 8px; border-radius: 4px;'
      );
    }

    ctx.reportProgress?.('khoi_tao', 0.2);
    if (import.meta.env.DEV) {
      console.log(
        `%cDanh sách ${chosen.length} người bị "hút" trúng:`,
        'color: #F72585; font-weight: bold; font-size: 14px;'
      );

      chosen.forEach((person, index) => {
        console.log(
          `%c  #${index + 1}: ${person.name} (${person.gender}) [Trọng số: ${person.weight}]`,
          'color: #562B46; font-size: 13px;'
        );
      });
    }

    // Mô phỏng độ trễ diễn xuất ngắn (400ms) để UI thấy được nhịp điệu
    await new Promise((resolve) => setTimeout(resolve, 400));
    ctx.reportProgress?.('hoan_tat', 1.0);

    if (import.meta.env.DEV) {
      console.log(
        '%c[AI BỊ HÚT?] ✅ Lượt bốc kiểm thử hoàn thành!',
        'color: #98E4D6; font-weight: bold; background: #562B46; padding: 2px 6px;'
      );
    }
  },
};
