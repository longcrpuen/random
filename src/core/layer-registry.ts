/**
 * HỆ THỐNG PHÂN TẦNG LAYER CHUẨN HÓA (CANONICAL LAYER REGISTRY)
 * Định nghĩa cấu trúc thứ tự tầng vẽ Canvas 2D / Pixi và DOM UI Z-Index Stack.
 * Tuyệt đối KHÔNG dùng số ma thuật (magic numbers) như 999999 ngoài file này.
 */

export const CANVAS_LAYERS = {
  // BAND 0: Bầu trời & Thiên thể (0 - 99)
  SKY_GRADIENT: 10,
  CELESTIAL_BODIES: 20,        // Mặt trời, mặt trăng, sao, cực quang
  DISTANT_CLOUDS: 30,          // Mây xa, đảo mây mộng mơ

  // BAND 1: Chân trời & Nền xa (100 - 199)
  CITY_SILHOUETTE: 110,        // Silhouette thành phố / Chân trời mộng mơ (khi tắt BG NEU)
  DREAMY_HORIZON_PROPS: 140,   // Cầu tàu cổ điển, đài thiên văn, núi mờ sương, đèn trời

  // BAND 2: Công trình NEU & Đài tưởng niệm (200 - 299)
  NEU_BUILDING_SHADOWS: 205,   // Bóng elip dưới chân Hội trường A & Tòa A2 (Phải ẩn khi bgNeu = false)
  NEU_HALL_A: 210,             // Nhà văn hóa / Hội trường A
  NEU_A2_TOWER: 220,           // Tổ hợp Tòa nhà A2
  NEU_FORECOURT_PROPS: 230,    // Bồn hoa trước Hội trường A (Phải ẩn khi bgNeu = false)
  MONUMENT_TOKT: 250,          // Đài tưởng niệm TOKT
  OCT20_MONUMENT_FX: 260,      // Hiệu ứng 20/10 trên đài TOKT & băng rôn

  // BAND 3: Mặt đường, Vỉa hè & Cây cối hậu cảnh (300 - 399)
  ROAD_AND_SIDEWALK: 310,      // Lòng đường, vạch kẻ, gạch vỉa hè, hàng rào
  BACK_ROW_TREES: 340,         // Hàng cây phía sau (sát tòa nhà/hàng rào)
  SEASONAL_GROUND_COVER: 360,  // Đống lá rụng mùa thu, lớp tuyết đọng vỉa hè mùa đông

  // BAND 4: Đạo cụ Phố, NPC Thú & Đám đông Y-Sorted (400 - 699)
  // Trong Band 4, thứ tự vẽ phụ thuộc vào chân đối tượng: z = 400 + Math.round(footY * 0.4)
  Y_SORT_BASE: 400,            // Ghế đá, Trạm buýt, Quầy Stanford, Xe bánh mì que, Người tuyết NPC, Chim bồ câu, Gà NPC, Người đi bộ
  Y_SORT_MAX: 699,

  // BAND 5: Hiệu ứng Chế độ Bốc (Mode Active Layer) (700 - 899)
  MODE_UNDERLAY_FX: 710,       // Bóng UFO, vòng tròn pháp thuật, mặt nước dâng lớp sau, đám mây rắm
  PELICAN_FART_CLOUD: 735,     // Đám mây rắm Pelican nội bộ (Band 5)
  MODE_MAIN_ACTOR: 750,        // Đĩa bay UFO, Thân Bồ nông, Cụ Chó, Cổng Gắp Thú, Thân Sóng thần
  MODE_CHOSEN_SPRITES: 780,    // NGƯỜI ĐƯỢC CHỌN đang bị hút / gắp / ngậm / treo (Luôn nằm TRÊN thân Bồ nông/Cổng/Sóng!)
  MODE_FOREGROUND_FX: 820,     // Tia sét cổng gắp thú, bong bóng khí mặt trước, bão hoa/lá Cụ Chó

  // BAND 6: Khung Cảnh Tiền Cảnh (Foreground Framing) (900 - 999)
  FOREGROUND_BRANCHES: 920,    // 2 cành cây rủ ở góc trên trái & phải màn hình (Xuân, Hạ, Thu, Đông)
  AMBIENT_WEATHER_PARTICLES: 950, // Cánh hoa rơi, nắng hạ, lá thu bay, tuyết rơi tiền cảnh
  SCREEN_FLASH_AND_VIGNETTE: 980, // Chớp sáng sấm sét, viền tối điện ảnh
  TOPMOST_SPEECH_LAYER: 985,   // Lớp Bong Bóng Thoại Toàn Cảnh
  CAPTURED_NAME_OVERLAY: 990,  // Lớp Bảng Tên Người Bị Bắt
  TOPMOST_WINNER_PILL: 9999999, // Layer Tên Ưu Tiên Tuyệt Đối (Đỉnh cao nhất của Canvas Stage)

  // Cấu hình Z-Index Chuyên Biệt Cho Các Sub-Component và Hiệu Ứng Bốc Thăm (Đồng bộ tuyệt đối qua LayerRegistry):
  UFO_PILOT_OVERLAY: 950,
  CAPTURED_NAME_ZOOM_SPRITE: 9500,
  CAPTURED_NAME_ZOOM_BUBBLE: 10000,
  WINNER_NAME_REVEAL: 9999,
  PELICAN_CAPTURED_LAYER: 850000,
  PELICAN_TOKT_MATH_FART: 945000,
  VICTIM_TOKT_OVERLAY: 950000,
  CLAW_OUTRO_LIGHTNING: 960000,
  SPEECH_LAYER_HIGH: 960000,
  COW_PILOT_SPEECH: 985000,
} as const;

export type CanvasLayerKey = keyof typeof CANVAS_LAYERS;

export const DOM_Z_INDEX = {
  CANVAS_STAGE: 1,
  FLOATING_HUD_DECOR: 10,      // Tuyết đọng / lá rụng trang trí trên mép thanh UI
  TOP_HEADER_BAR: 100,         // Thanh điều hướng trên cùng
  BOTTOM_CONTROL_DOCK: 110,    // Thanh điều khiển bốc ở dưới cùng
  MODAL_BACKDROP: 400,         // Lớp nền mờ của Modal
  SETTINGS_MODAL: 410,         // Bảng Cài đặt
  LIST_MODAL: 420,             // Bảng Danh sách người chơi
  RESULT_MODAL: 520,           // Bảng Thông báo người trúng thưởng (> drawer-backdrop 200 & presentation-dock 500)
  SKIP_ROUND_CONTROL: 550,     // Nút Bỏ qua vòng chơi (Esc) nổi góc dưới phải khi đang bốc
  DEBUG_INSPECTOR_MODAL: 600,  // Bảng Debug Nhân vật & Kiểm duyệt Layer
  DROPDOWN_POPOVER: 650,       // Menu xổ xuống (Chọn chế độ, số người...) nổi trên mọi modal
  MODAL_POPOVER: 660,          // Popover mở bên trong modal (chọn chủng tộc, ảnh, custom skin)
  TOAST_NOTIFICATION: 700,     // Thông báo nhỏ góc màn hình (nổi trên MODAL_BACKDROP & các modal)
} as const;

export type DomZIndexKey = keyof typeof DOM_Z_INDEX;

export interface LayerAuditItem {
  id: string;
  name: string;
  category: 'Canvas' | 'DOM';
  band: string;
  zIndex: number;
  description: string;
  visible?: boolean;
}

export class LayerRegistry {
  private static registeredCheckers = new Map<string, () => boolean>();

  /**
   * Đăng ký hàm kiểm tra trạng thái hiển thị thời gian thực cho một layer
   */
  public static registerVisibilityChecker(layerId: string, checker: () => boolean): void {
    this.registeredCheckers.set(layerId, checker);
  }

  /**
   * Trả về báo cáo kiểm duyệt đầy đủ (Audit Report) của toàn bộ Canvas Layers và DOM Z-Index
   */
  public static getAuditReport(): LayerAuditItem[] {
    const report: LayerAuditItem[] = [];

    // 1. Phân loại Canvas Layers theo Band
    const canvasBandMapping: Record<CanvasLayerKey, { band: string; desc: string }> = {
      SKY_GRADIENT: { band: 'Band 0 (0-99)', desc: 'Màu nền gradient chuyển sắc bầu trời 4 mùa' },
      CELESTIAL_BODIES: { band: 'Band 0 (0-99)', desc: 'Mặt trời, vầng dương, mặt trăng, sao trời' },
      DISTANT_CLOUDS: { band: 'Band 0 (0-99)', desc: 'Dải mây xa trôi bồng bềnh chân trời' },

      CITY_SILHOUETTE: { band: 'Band 1 (100-199)', desc: 'Dãy nhà xa & silhouette thành phố' },
      DREAMY_HORIZON_PROPS: { band: 'Band 1 (100-199)', desc: 'Chân trời mộng mơ: tháp đồng hồ pha lê, cầu tàu vượt biển mây' },

      NEU_BUILDING_SHADOWS: { band: 'Band 2 (200-299)', desc: 'Bóng đổ elip mềm dưới chân Hội trường A & Tòa A2' },
      NEU_HALL_A: { band: 'Band 2 (200-299)', desc: 'Tòa nhà văn hóa / Hội trường A NEU' },
      NEU_A2_TOWER: { band: 'Band 2 (200-299)', desc: 'Tổ hợp công trình Tòa nhà A2 NEU' },
      NEU_FORECOURT_PROPS: { band: 'Band 2 (200-299)', desc: 'Bồn hoa trước sảnh Hội trường A' },
      MONUMENT_TOKT: { band: 'Band 2 (200-299)', desc: 'Đài tưởng niệm TOKT (Toán Kinh Tế)' },
      OCT20_MONUMENT_FX: { band: 'Band 2 (200-299)', desc: 'Hiệu ứng chào mừng 20/10 trên đài TOKT' },

      ROAD_AND_SIDEWALK: { band: 'Band 3 (300-399)', desc: 'Lòng đường, vạch kẻ, vỉa hè lát gạch' },
      BACK_ROW_TREES: { band: 'Band 3 (300-399)', desc: 'Hàng cây xanh/anh đào 4 mùa phía sau' },
      SEASONAL_GROUND_COVER: { band: 'Band 3 (300-399)', desc: 'Đống lá rụng mùa thu, lớp tuyết đọng vỉa hè mùa đông' },

      Y_SORT_BASE: { band: 'Band 4 (400-699)', desc: 'Đạo cụ phố, trạm buýt, quầy hàng, NPC người tuyết, bồ câu & đám đông y-sorted' },
      Y_SORT_MAX: { band: 'Band 4 (400-699)', desc: 'Đỉnh giới hạn tầng Y-sorted của đám đông' },

      MODE_UNDERLAY_FX: { band: 'Band 5 (700-899)', desc: 'Mặt sau chế độ: đám mây rắm, nước dâng lớp sau, bóng UFO' },
      MODE_MAIN_ACTOR: { band: 'Band 5 (700-899)', desc: 'Diễn viên chế độ: UFO, Bồ nông, Cụ Chó, Cổng Hư Không' },
      MODE_CHOSEN_SPRITES: { band: 'Band 5 (700-899)', desc: 'Người được chọn: Nổi trên thân diễn viên và đài tưởng niệm' },
      MODE_FOREGROUND_FX: { band: 'Band 5 (700-899)', desc: 'Hiệu ứng mặt trước: tia sét cổng, bong bóng vỡ, bão hoa Cụ Chó' },

      FOREGROUND_BRANCHES: { band: 'Band 6 (900-999)', desc: '2 cành cây tiền cảnh góc trên màn hình 4 mùa' },
      AMBIENT_WEATHER_PARTICLES: { band: 'Band 6 (900-999)', desc: 'Hạt thời tiết: hoa rơi, lá rụng, tuyết bay tiền cảnh' },
      SCREEN_FLASH_AND_VIGNETTE: { band: 'Band 6 (900-999)', desc: 'Chớp sáng sấm sét, viền tối mờ điện ảnh' },
      TOPMOST_SPEECH_LAYER: { band: 'Band 6 (900-999)', desc: 'Bong bóng thoại toàn cảnh' },
      CAPTURED_NAME_OVERLAY: { band: 'Band 6 (900-999)', desc: 'Bảng tên người chơi bị bắt' },
      TOPMOST_WINNER_PILL: { band: 'Band 6 (900-999)', desc: 'Huy hiệu tên người trúng thưởng ưu tiên tuyệt đối' },

      PELICAN_FART_CLOUD: { band: 'Band 5 (Sub)', desc: 'Hiệu ứng đám mây rắm Pelican' },
      UFO_PILOT_OVERLAY: { band: 'Band 6 (Sub)', desc: 'Lớp thoại phi công UFO' },
      CAPTURED_NAME_ZOOM_SPRITE: { band: 'Climax Priority', desc: 'Thân nhân vật khi phóng to bảng tên' },
      CAPTURED_NAME_ZOOM_BUBBLE: { band: 'Climax Priority', desc: 'Bảng tên nhân vật khi phóng to' },
      WINNER_NAME_REVEAL: { band: 'Climax Priority', desc: 'Bảng tên chiến thắng revealAsCapturedWinner' },
      PELICAN_CAPTURED_LAYER: { band: 'Climax Priority', desc: 'Lớp người được chọn bốc trong Pelican & Claw' },
      PELICAN_TOKT_MATH_FART: { band: 'Climax Priority', desc: 'Lớp ký hiệu toán rắm TOKT Pelican' },
      VICTIM_TOKT_OVERLAY: { band: 'Climax Priority', desc: 'Lớp hoa đào & ký hiệu toán học TOKT người trúng' },
      CLAW_OUTRO_LIGHTNING: { band: 'Climax Priority', desc: 'Lớp sấm sét Outro đóng cổng Hư Không' },
      SPEECH_LAYER_HIGH: { band: 'Topmost HUD', desc: 'Lớp thoại chung trên cùng của màn chơi' },
      COW_PILOT_SPEECH: { band: 'Topmost HUD', desc: 'Lớp thoại chú bò phi công UFO' },
    };

    for (const [key, val] of Object.entries(CANVAS_LAYERS)) {
      const info = canvasBandMapping[key as CanvasLayerKey];
      const checker = this.registeredCheckers.get(key);
      report.push({
        id: `canvas-${key}`,
        name: key,
        category: 'Canvas',
        band: info?.band || 'Canvas',
        zIndex: val,
        description: info?.desc || '',
        visible: checker ? checker() : true,
      });
    }

    // 2. DOM UI Z-Index Stack
    const domDescMapping: Record<DomZIndexKey, { band: string; desc: string }> = {
      CANVAS_STAGE: { band: 'DOM Base', desc: 'Thẻ HTML5 Canvas hiển thị đồ họa game' },
      FLOATING_HUD_DECOR: { band: 'HUD Decor', desc: 'Lớp tuyết đọng / lá rụng trang trí trên mép thanh UI' },
      TOP_HEADER_BAR: { band: 'Header', desc: 'Thanh điều hướng trên cùng' },
      BOTTOM_CONTROL_DOCK: { band: 'Bottom Dock', desc: 'Thanh điều khiển nút Bốc ở đáy màn hình' },
      DROPDOWN_POPOVER: { band: 'Dropdowns', desc: 'Menu xổ xuống chọn chế độ, số người, debug menu' },
      MODAL_POPOVER: { band: 'Modal Popovers', desc: 'Popover mở bên trong modal (chọn chủng tộc, ảnh, custom skin)' },
      TOAST_NOTIFICATION: { band: 'Notification', desc: 'Thông báo nhỏ góc màn hình' },
      MODAL_BACKDROP: { band: 'Modal Base', desc: 'Lớp nền tối mờ của các hộp thoại' },
      SETTINGS_MODAL: { band: 'Modal', desc: 'Bảng Cài đặt & Tùy chọn' },
      LIST_MODAL: { band: 'Modal', desc: 'Bảng Danh sách người chơi' },
      RESULT_MODAL: { band: 'Modal High', desc: 'Bảng thông báo người trúng thưởng' },
      SKIP_ROUND_CONTROL: { band: 'Controls High', desc: 'Nút Bỏ qua vòng chơi (Esc) nổi góc dưới phải khi đang bốc' },
      DEBUG_INSPECTOR_MODAL: { band: 'Debug Top', desc: 'Bảng Debug Nhân vật & Bảng Kiểm duyệt Layer' },
    };

    for (const [key, val] of Object.entries(DOM_Z_INDEX)) {
      const info = domDescMapping[key as DomZIndexKey];
      report.push({
        id: `dom-${key}`,
        name: key,
        category: 'DOM',
        band: info?.band || 'DOM',
        zIndex: val,
        description: info?.desc || '',
        visible: true,
      });
    }

    return report;
  }
}
