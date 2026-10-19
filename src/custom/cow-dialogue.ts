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

export function setCowDialogueProvider(provider: () => CowPilotDialogueConfig | undefined): void {
  customDialogueProvider = provider;
}

export function setIsToktModeProvider(provider: () => boolean): void {
  isToktModeProvider = provider;
}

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
    if (customConfig?.tokt && customConfig.tokt[phase] && customConfig.tokt[phase]!.length > 0) {
      pool = customConfig.tokt[phase];
    } else if (customDialogueProvider) {
      const fromStore = customDialogueProvider();
      if (fromStore?.tokt && fromStore.tokt[phase] && fromStore.tokt[phase]!.length > 0) {
        pool = fromStore.tokt[phase];
      }
    }

    if (!pool || pool.length === 0) {
      pool = TOKT_HAIPHONG_COW_DIALOGUE[phase] || TOKT_HAIPHONG_COW_DIALOGUE.lockTarget;
    }
  } else {
    if (customConfig && customConfig[phase] && customConfig[phase]!.length > 0) {
      pool = customConfig[phase];
    } else if (customDialogueProvider) {
      const fromStore = customDialogueProvider();
      if (fromStore && fromStore[phase] && fromStore[phase]!.length > 0) {
        pool = fromStore[phase];
      }
    }

    if (!pool || pool.length === 0) {
      pool = DEFAULT_COW_DIALOGUE[phase] || DEFAULT_COW_DIALOGUE.lockTarget;
    }
  }

  const index = Math.floor(Math.random() * pool.length);
  return (pool[index] ?? 'Ụ bòooo!').normalize('NFC');
}

export const COW_DIALOGUES: string[] = [
  ...DEFAULT_COW_DIALOGUE.lockTarget,
  ...DEFAULT_COW_DIALOGUE.pull,
  ...DEFAULT_COW_DIALOGUE.catch,
  ...DEFAULT_COW_DIALOGUE.farewell,
  ...(DEFAULT_COW_DIALOGUE.extraQuips || []),
  ...TOKT_HAIPHONG_COW_DIALOGUE.lockTarget,
  ...TOKT_HAIPHONG_COW_DIALOGUE.pull,
  ...TOKT_HAIPHONG_COW_DIALOGUE.catch,
  ...TOKT_HAIPHONG_COW_DIALOGUE.farewell,
  ...(TOKT_HAIPHONG_COW_DIALOGUE.extraQuips || []),
];

export function getRandomCowDialogue(isToktMode = false): string {
  return getCowPilotDialogue('lockTarget', isToktMode);
}

export function getCowDialogue(phase: CowPilotPhase, isToktMode = false): string {
  return getCowPilotDialogue(phase, isToktMode);
}

