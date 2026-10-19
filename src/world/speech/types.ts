export interface SpeechOptions {
  owner: string;       // ID của mode hoặc hệ thống phát ngôn: 'ufo' | 'tsunami' | 'pelican' | 'aura-dog' | 'claw' | 'ambient'
  ttl?: number;        // Thời gian tồn tại tính bằng mili-giây (mặc định: 3000ms)
  priority?: number;   // Mức ưu tiên (ghi đè câu thoại cũ nếu priority cao hơn)
  isCowPilot?: boolean;// 4P-05: Đánh dấu câu thoại phi công Bò lái UFO phóng to 24px nổi trước kính
}

export interface ActiveSpeechItem {
  personId: string;
  text: string;
  owner: string;
  priority: number;
  expiresAt: number;
  timerId: ReturnType<typeof setTimeout>;
}
