# GHI NHẬN NGUỒN & GIẤY PHÉP (CREDITS.md)

Dự án **"Ai Bị Hút?"** được xây dựng với tinh thần thủ công cao độ, tôn trọng tuyệt đối bản quyền và sở hữu trí tuệ:

---

## 1. Âm thanh Hiệu Ứng (Sound Effects)
- **Phương thức tạo âm**: 100% tổng hợp thủ tục thời gian thực bằng **Web Audio API** (`src/audio/sound-effects.ts`), không sử dụng bất kỳ tệp MP3/WAV/OGG tải sẵn từ bên ngoài.
- **Giấy phép**: **CC0 1.0 Universal (Công quyền công cộng)** — Tác giả phát hành mã nguồn tổng hợp âm thanh này vào phạm vi công cộng, tự do sử dụng, chỉnh sửa và phân phối.
- **Kiến trúc âm thanh theo từng chế độ**:
  - **UFO Bắt Cóc**: Tiếng vo ve ufo rền tần số thấp (`playUfoHum`), chùm tia laser rít cao (`playLaserBeam`), buồng hút chân không nổ bụp (`playPopVacuum`), rơi chạm đất đàn hồi squish (`playSquashBounce`).
  - **Máy Gắp Thú**: Tiếng rơ-le xe đẩy cơ khí trượt rãnh (`playClawMove`), tời cáp hạ xuống (`playCableDescend`), càng kim loại chộp mồi (`playClawGrab`), chụp hụt lò xo bật (`playClawMiss`), mở bóng capsule chiến thắng (`playCapsuleOpen`).
  - **Sóng Thần Pastel**: Tiếng còi báo động hai nốt kawaii (`playCuteSiren`), tiếng sóng ào ạt êm dịu (`playWaveRush`), sóng ngầm xao xuyến caustic (`playUnderwaterCaustic`), bong bóng nước vỡ bụp kèm sparkle (`playBubblePop`).
  - **Bồ Nông Cute**: Tiếng vỗ cánh bồ nông (`playFlapWings`), tiếng bổ nhào sà xuống (`playSwoop`), tiếng ngoạm nuốt vào bọc mỏ phồng (`playPelicanGulp`), tiếng há to mỏ nhả người ra (`playPelicanSpit`).
  - **Cụ Chó Tiên Tri**: Tiếng chuông ngọc ngân vang thanh tịnh (`playMysticAura`), tiếng gõ gậy trúc xuống đất đanh giòn (`playStaffTap`), dải xoáy ánh sáng hút người (`playMagicVortex`).
  - **Mode Bất Ngờ & Chung**: Tiếng marimba nhịp tim dồn dập hồi hộp (`playSuspenseTension`), hợp âm fanfare hân hoan (`playFanfare`).

---

## 2. Phông Chữ (Typography)
- **Baloo 2** (Tiêu đề, Tên nhân vật, Nút bấm lớn):
  - Thiết kế bởi Ek Type.
  - Phân phối qua Google Fonts.
  - Giấy phép: **SIL Open Font License, 1.1** (Tự do sử dụng cho mục đích cá nhân và thương mại).
- **Nunito** (Giao diện UI, Bảng cấu hình, Danh sách):
  - Thiết kế bởi Vernon Adams, Cyreal.
  - Phân phối qua Google Fonts.
  - Giấy phép: **SIL Open Font License, 1.1**.

---

## 3. Thư Viện Mã Nguồn (Open Source Dependencies)
- **PixiJS v8**: Thư viện đồ họa Canvas/WebGL/WebGPU tốc độ cao — Giấy phép: **MIT License**.
- **Vite & TypeScript**: Công cụ biên dịch hiện đại — Giấy phép: **MIT License**.

---

## 4. Tuyên Bố Về Nhân Vật & Đồ Họa
- Toàn bộ nhân vật, khung cảnh phố xá, xe cộ, nhà cửa, bồ nông, cụ chó và các phụ kiện đều được thiết kế và vẽ **100% nguyên bản (Original Vector Art)** bằng code PixiJS thuần theo hệ màu 12 tokens từ `DESIGN.md`.
- Dự án không sao chép asset, sprite, texture, mô hình hay tài sản trí tuệ của bất kỳ tựa game thương mại nào (bao gồm Goose Goose Duck, Claw Machine arcades...).
