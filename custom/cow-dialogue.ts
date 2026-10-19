/**
 * ============================================================================
 * KHO THOẠI BÒ PHI CÔNG UFO (COW PILOT DIALOGUE CUSTOMIZATION)
 * ============================================================================
 * Thư mục: `custom/cow-dialogue.ts`
 *
 * Bạn có thể dễ dàng sửa đổi, thêm hoặc bớt các câu thoại của Chú Bò Sữa phi công
 * lái đĩa bay UFO trong trò chơi "Ai Bị Hút?" tại file này!
 *
 * Các giai đoạn Bò phát ngôn trong đĩa bay UFO:
 * 1. lockTarget: UFO hạ cánh, Bò chăm chú nhìn xuống phố khóa mục tiêu (mood: focused)
 * 2. pull:       Bò kéo cần gạt và kích hoạt luồng sáng máy hút cực đại (mood: pull)
 * 3. catch:      Khi nạn nhân đã bị hút vào buồng kính UFO thành công (mood: cheer/laugh)
 * 4. farewell:   UFO hoàn thành nhiệm vụ và bay vút lên bầu trời tạm biệt (mood: cheer)
 * 5. extraQuips: Các câu thoại ngẫu hứng vui nhộn bổ sung của Bò
 *
 * ĐẶC BIỆT: Ở Chế độ TOKT (Toán Kinh Tế), Chú Bò sẽ tự động kích hoạt bộ câu thoại
 * độc quyền mang đậm dấu ấn Đất Cảng Hải Phòng ("Cùng đi về Hải Phòng nào",
 * "Hải Phòng là không lòng vòng", Bánh đa cua, Bánh mì cay chí chương, Đồ Sơn,
 * Cát Bà, Vịnh Lan Hạ, Cầu Hoàng Văn Thụ, Trà cúc, Dừa dầm Lạch Tray...).
 */

export type CowPilotPhase = 'lockTarget' | 'pull' | 'catch' | 'farewell' | 'extraQuips';

export interface CowPilotDialogueConfig {
  lockTarget: string[];
  pull: string[];
  catch: string[];
  farewell: string[];
  extraQuips?: string[];
  tokt?: Partial<CowPilotDialogueConfig>;
}

export interface CowPilotDialogueOptions {
  isToktMode?: boolean;
  customConfig?: Partial<CowPilotDialogueConfig>;
}

/**
 * Danh sách câu thoại mặc định siêu cute và hài hước của Chú Bò Phi Công UFO (Chế độ thường)
 */
export const DEFAULT_COW_DIALOGUE: CowPilotDialogueConfig = {
  lockTarget: [
    'Ụ bòooo! Khóa mục tiêu!',
    'Phát hiện mục tiêu siêu cấp dưới đất!',
    'Tọa độ đã định vị, đứng im nào cưng!',
    'Mục tiêu tỏa sáng lấp lánh kìa!',
    'Ò bòooo! Chuẩn bị kích hoạt máy hút!',
    'Bò phi công phát hiện đối tượng tiềm năng!',
  ],
  pull: [
    'Kéo cần gạt! Bật máy hút!',
    'Lực hút cực đại, bay lên nào!',
    'Bay cao nào, nhảy cao nào!',
    'Hút hết dép lên phi thuyền!',
    'Cần gạt số 5, năng lượng vũ trụ kích hoạt!',
    'Ụ bòooo! Bay lên không trung nào!',
  ],
  catch: [
    'Bắt được rồiii! Lên đây chơi!',
    'Hehe tóm được một bạn rồi nha!',
    'Chào mừng lên tàu vũ trụ bò sữa!',
    'Một vé du hành không gian miễn phí!',
    'Ò ó o nhầm... Ụ bòooo! Bắt trúng rồi!',
    'Lên đĩa bay uống trà sữa ngắm sao hỏa thôi!',
  ],
  farewell: [
    'Tạm biệt loài người! Ụ bòooo!',
    'Về hành tinh Bò Sữa thôi!',
    'Hẹn gặp lại loài người thân yêu!',
    'Bò phi công xin phép lượn đây!',
    'Cảm ơn NEU nha, bò đi chu du vũ trụ đây!',
    'Nhiệm vụ hoàn thành, vút bay vào ngân hà!',
  ],
  extraQuips: [
    'Đĩa bay này chạy bằng trà sữa trân châu đó!',
    'Cần gạt này hơi rít, kéo mỏi cả móng guốc!',
    'Ai bảo bò không biết lái đĩa bay nào?!',
    'Nhớ mang quà từ Sao Hỏa về nha!',
    'Bò sữa NEU vô địch vũ trụ!',
  ],
};

/**
 * Danh sách câu thoại Độc Quyền dành riêng cho Chế Độ TOKT (Toán Kinh Tế)
 * Đậm đà bản sắc Đất Cảng Hải Phòng:
 * - Lời rủ về Hải Phòng: "Cùng đi về Hải Phòng nào!", "Về Đất Cảng thôi!"
 * - Văn hóa & Danh lam: Đồ Sơn, Đảo Cát Bà, Vịnh Lan Hạ, Cầu Hoàng Văn Thụ, Cầu Bính, Nhà Hát Lớn Hải Phòng, Phố Hoa Phượng Đỏ.
 * - Đặc sản ẩm thực: Bánh đa cua bể/chả lá lốt, bánh mì cay que chấm chí chương, trà cúc Phan Bội Châu, dừa dầm Lạch Tray, nem cua bể, bánh bèo Đất Cảng.
 * - Tinh thần Hải Phòng: "Hải Phòng là không lòng vòng!", "Dân 16/15 chào anh em!".
 */
export const TOKT_HAIPHONG_COW_DIALOGUE: CowPilotDialogueConfig = {
  lockTarget: [
    'Ụ bòooo! Khóa mục tiêu, cùng đi về Hải Phòng nào!',
    'Hải Phòng là không lòng vòng! Khóa đúng mục tiêu rồi!',
    'Tọa độ Đất Cảng đã định vị, chuẩn bị về Đồ Sơn quẩy!',
    'Ụ bòooo! Bắt trúng bạn này về phố Cảng ăn bánh đa cua bể!',
    'Mục tiêu tỏa sáng như hoa phượng đỏ, về Hải Phòng thôi!',
    'Phát hiện đồng hương 15/16! Lên đĩa bay về Hải Phòng nào!',
    'Tọa độ 16 đã khóa, chuẩn bị đáp thẳng Cầu Hoàng Văn Thụ!',
  ],
  pull: [
    'Kéo cần gạt! Cùng phi thuyền bay về Hải Phòng nào!',
    'Lực hút Đất Cảng số 15, bay thẳng về Cát Bà lặn biển!',
    'Hút hết tốc lực! Về ngắm Cầu Hoàng Văn Thụ hóng gió!',
    'Bật máy hút! Về Hải Phòng làm bát bánh đa cua thêm chả lá lốt!',
    'Cần gạt số 5, phóng vèo qua cao tốc Hà Nội - Hải Phòng!',
    'Ụ bòooo! Bay vút lên trời ngắm toàn cảnh Vịnh Lan Hạ!',
    'Hút siêu cấp! Về Hải Phòng làm cốc trà cúc Phan Bội Châu giải nhiệt!',
  ],
  catch: [
    'Bắt được rồiii! Cùng đi về Hải Phòng nào!',
    'Hehe tóm được một bạn! Về Đất Cảng ăn bánh mì cay chấm chí chương!',
    'Chào mừng lên đĩa bay! Chuyến bay đáp thẳng Đảo Cát Bà!',
    'Tóm trúng đồng chí về Hải Phòng uống trà cúc ngắm Nhà Hát Lớn!',
    'Lên tàu uống dừa dầm Lạch Tray ngắm hoàng hôn Đồ Sơn thôi!',
    'Một vé VIP về Hải Phòng ăn bún cá cay và bánh bèo Đất Cảng!',
    'Ụ bòooo! Bắt dính rồi, cùng nhau đi về Hải Phòng quẩy tung nóc!',
  ],
  farewell: [
    'Tạm biệt NEU! Cùng đi về Hải Phòng ăn bánh đa cua nào!',
    'Hẹn gặp lại ở Hải Phòng nha! Ụ bòooo!',
    'Hải Phòng là không lòng vòng, bò lượn về Đất Cảng đây!',
    'UFO hạ cánh vịnh Lan Hạ thôi! Tạm biệt loài người!',
    'Cảm ơn Hà Nội, Bò phi công về thành phố Hoa Phượng Đỏ đây!',
    'Nhiệm vụ hoàn thành, đĩa bay trực chỉ Đất Cảng Hải Phòng!',
    'Chào thân ái! Bò về Đồ Sơn ăn hải sản tắm biển đây!',
  ],
  extraQuips: [
    'Đĩa bay này nạp năng lượng bằng bánh mì que cay xé lưỡi!',
    'Dân 16/15 chào anh em, bò lái UFO không lòng vòng!',
    'Ai về Đồ Sơn ăn hải sản với Bò phi công khônggg?!',
    'Trà cúc Phan Bội Châu thơm nức mũi, bò uống thay xăng!',
    'Cầu Bính và Cầu Hoàng Văn Thụ lung linh quá Bò ơi!',
    'Về Hải Phòng ăn nem cua bể vuông vức giòn rụm nào!',
  ],
};

let customDialogueProvider: (() => CowPilotDialogueConfig | undefined) | null = null;
let isToktModeProvider: (() => boolean) | null = null;

/**
 * Đăng ký provider để lấy câu thoại được lưu trữ trong AppStore (nếu người dùng sửa trên UI)
 */
export function setCowDialogueProvider(provider: () => CowPilotDialogueConfig | undefined): void {
  customDialogueProvider = provider;
}

/**
 * Đăng ký provider kiểm tra trạng thái toktMode từ store
 */
export function setIsToktModeProvider(provider: () => boolean): void {
  isToktModeProvider = provider;
}

/**
 * Lấy ngẫu nhiên 1 câu thoại của Chú Bò phi công theo đúng giai đoạn (Phase).
 * Tự động chuyển sang bộ thoại Đất Cảng Hải Phòng khi ở Chế độ TOKT (`isToktMode: true`).
 *
 * Ưu tiên:
 * 1. customConfig truyền trực tiếp (nếu có)
 * 2. Cấu hình người dùng lưu trong AppStore (thông qua provider)
 * 3. Danh sách mặc định tương ứng (TOKT_HAIPHONG_COW_DIALOGUE nếu toktMode, ngược lại DEFAULT_COW_DIALOGUE)
 */
export function getCowPilotDialogue(
  phase: CowPilotPhase,
  arg2?: boolean | Partial<CowPilotDialogueConfig> | CowPilotDialogueOptions,
  arg3?: boolean
): string {
  let isToktMode = false;
  let customConfig: Partial<CowPilotDialogueConfig> | undefined;

  if (typeof arg2 === 'boolean') {
    isToktMode = arg2;
  } else if (arg2 && typeof arg2 === 'object') {
    if ('isToktMode' in arg2 || 'customConfig' in arg2) {
      const opts = arg2 as CowPilotDialogueOptions;
      isToktMode = Boolean(opts.isToktMode);
      customConfig = opts.customConfig;
    } else {
      customConfig = arg2 as Partial<CowPilotDialogueConfig>;
      if (typeof arg3 === 'boolean') {
        isToktMode = arg3;
      }
    }
  }

  if (!isToktMode && isToktModeProvider) {
    isToktMode = isToktModeProvider();
  }

  let pool: string[] | undefined;

  if (isToktMode) {
    // 1. Kiểm tra cấu hình tùy biến TOKT truyền trực tiếp
    if (customConfig?.tokt && customConfig.tokt[phase] && customConfig.tokt[phase]!.length > 0) {
      pool = customConfig.tokt[phase];
    } else if (customDialogueProvider) {
      const fromStore = customDialogueProvider();
      if (fromStore?.tokt && fromStore.tokt[phase] && fromStore.tokt[phase]!.length > 0) {
        pool = fromStore.tokt[phase];
      }
    }

    // 2. Fallback sang TOKT_HAIPHONG_COW_DIALOGUE
    if (!pool || pool.length === 0) {
      pool = TOKT_HAIPHONG_COW_DIALOGUE[phase] || TOKT_HAIPHONG_COW_DIALOGUE.lockTarget;
    }
  } else {
    // 1. Kiểm tra cấu hình tùy biến thường truyền trực tiếp
    if (customConfig && customConfig[phase] && customConfig[phase]!.length > 0) {
      pool = customConfig[phase];
    } else if (customDialogueProvider) {
      const fromStore = customDialogueProvider();
      if (fromStore && fromStore[phase] && fromStore[phase]!.length > 0) {
        pool = fromStore[phase];
      }
    }

    // 2. Fallback sang DEFAULT_COW_DIALOGUE
    if (!pool || pool.length === 0) {
      pool = DEFAULT_COW_DIALOGUE[phase] || DEFAULT_COW_DIALOGUE.lockTarget;
    }
  }

  const index = Math.floor(Math.random() * pool.length);
  return (pool[index] ?? 'Ụ bòooo!').normalize('NFC');
}
