export type BackdropEffectName =
  | 'shake'        // Toàn bộ nhà cửa, biển hiệu rung theo các tầng parallax
  | 'dim'          // Bầu trời và cảnh tối dần (mất điện, mây che, UFO đến)
  | 'blackout'     // Mất điện đột ngột, đèn đường & biển hiệu chớp tắt
  | 'flicker'      // Ánh sáng chập chờn (máy gắp arcade, đĩa bay báo động)
  | 'wind'         // Gió mạnh: cờ phướn, dây cờ "70 NĂM", băng rôn, lá cây lay mạnh; lá bay ngang
  | 'tint'         // Đổi tông màu cả cảnh: tím nhạt (UFO), aqua (dưới nước), vàng ấm (Cụ Chó), hồng neon (Claw)
  | 'lightRays'    // Tia sáng thần thánh / tia UFO chiếu từ trên xuống hoặc từ phía sau
  | 'glow'         // Viền sáng rực quanh các tòa nhà, mái ngói
  | 'waterLevel';  // Mực nước dâng ngập các lớp nền từ dưới lên (0.0 -> 1.0), có bọt sóng & phản chiếu

export interface BackdropEffectOptions {
  intensity?: number;  // Cường độ 0.0 -> 1.0 (mặc định 1.0)
  duration?: number;   // Thời gian tồn tại tính bằng giây (0 = giữ nguyên cho tới khi reset)
  color?: number;      // Mã màu tint (hex), ví dụ: 0x9c27b0 (tím), 0x00bcd4 (aqua)
}

export interface BackdropController {
  setEffect(name: BackdropEffectName, options?: BackdropEffectOptions): void;
  resetEffect(name: BackdropEffectName): void;
  resetAllEffects(): void;
  getActiveEffects?(): Map<BackdropEffectName, BackdropEffectOptions>;
}

export interface ActiveEffectState {
  name: BackdropEffectName;
  intensity: number;
  duration: number; // seconds (0 = persistent until reset)
  elapsed: number;  // seconds elapsed
  color?: number;
  phase: number;    // for animations
}
