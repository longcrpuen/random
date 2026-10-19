# HƯỚNG DẪN HỆ THỐNG NHẠC NỀN (BGM SYSTEM GUIDE) — "AI BỊ HÚT?"

## 1. Giới thiệu tổng quan
Hệ thống Nhạc Nền (Background Music - BGM) trong dự án **"Ai Bị Hút?"** (Phase 4.K) được thiết kế hiện đại, nhẹ nhàng và tuân thủ chặt chẽ tiêu chuẩn âm thanh web:
- **Tự động Fade-In êm ái (2.5 giây)** ngay khi người dùng bắt đầu tương tác với trang web, tránh giật mình hoặc xung đột chính sách autoplay của trình duyệt.
- **Tách bạch hoàn toàn giữa Nhạc Nền (BGM) và Âm thanh hiệu ứng (SFX)**: Người dùng có thể tắt/bật hoặc tùy chỉnh âm lượng nhạc nền mà không ảnh hưởng đến âm thanh của đĩa bay UFO, tiếng cụ chó, tiếng bồ nông hay hiệu ứng giật quần áo.
- **Tích hợp sẵn bộ nhạc tổng hợp Web Audio API (Lofi/Chill Ambient & NEU Campus Melody)** nhẹ nhàng, không phụ thuộc file nặng ngoài mạng.
- **Hỗ trợ thêm file nhạc tùy chỉnh (.mp3, .ogg)** trực tiếp từ máy tính người dùng thông qua giao diện Cài đặt hoặc mở rộng danh sách bài hát trong mã nguồn.

---

## 2. Kiến trúc mã nguồn

```
src/
├── audio/
│   ├── bgm-tracks.ts     # Định nghĩa danh sách bài hát mặc định & custom track registry
│   ├── bgm-manager.ts    # Bộ điều khiển BGM: Fade-In, Fade-Out, Volume, Track Switching
│   ├── sound-effects.ts  # Hệ thống SFX độc lập
│   └── api.ts            # Facade chung điều phối âm thanh
├── core/
│   ├── types.ts          # Định nghĩa kiểu AppConfig (bgmEnabled, bgmVolume, bgmCurrentTrackId)
│   └── config.ts         # Cấu hình mặc định của ứng dụng
└── ui/
    └── settings-modal.ts # Giao diện người dùng tùy chỉnh BGM (Bật/tắt, chọn bài, tải file)
```

---

## 3. Các bài hát tích hợp sẵn

1. **`neu-chill-campus` (Mặc định)**:
   - Giai điệu piano & synth lofi dịu dàng mang không khí sân trường NEU buổi chiều thu ngập sắc hoa đào.
   - Tổng hợp trực tiếp qua bộ dao động sóng Sine/Triangle mềm mại của Web Audio API kèm bộ lọc thông thấp (Lowpass Filter ~800Hz).
2. **`lofi-study-room`**:
   - Nhịp điệu học tập êm đềm, tiếng gõ phím và hợp âm lofi ấm áp.
3. **`tokt-cosmic-ambient`**:
   - Không gian vũ trụ huyền ảo pha trộn âm hưởng toán học kinh tế, phù hợp khi bật Chế độ TOKT và UFO.

---

## 4. Hướng dẫn sử dụng trên Giao diện (UI)

1. **Bật / Tắt Nhạc Nền**:
   - Nhấn nút **Cài đặt** (biểu tượng bánh răng) trên thanh điều khiển.
   - Tìm mục **Nhạc Nền (BGM)**.
   - Gạt công tắc chuyển đổi giữa Bật và Tắt. Trạng thái được lưu tự động vào bộ nhớ LocalStorage.
2. **Chọn Bài Hát**:
   - Trong mục **Chọn bài hát**, nhấn menu thả xuống và chọn một trong các bài có sẵn.
   - Nhạc nền sẽ chuyển đổi mượt mà sang bài mới.
3. **Thêm File Nhạc Từ Máy Tính**:
   - Nhấn nút **"Tải nhạc từ máy (.mp3, .ogg)"**.
   - Chọn tệp âm thanh từ máy tính của bạn.
   - Tệp sẽ được nạp trực tiếp qua `FileReader` thành Data URL hoặc Object URL và tự động phát bài hát mới.

---

## 5. Hướng dẫn mở rộng trong Code

### Thêm bài hát tĩnh mới vào `src/audio/bgm-tracks.ts`:
```typescript
import { BGMTrackDefinition } from './bgm-tracks';

export const MY_NEW_TRACK: BGMTrackDefinition = {
  id: 'my-custom-song',
  title: 'Hà Nội Mùa Thu & NEU',
  author: 'Campus Artist',
  src: '/assets/audio/my-song.mp3', // Đường dẫn tệp hoặc để trống nếu dùng synth
  durationEstimateSec: 180,
  synthType: 'lofi-campus',
};
```

### Điều khiển qua `bgmManager` API:
```typescript
import { bgmManager } from './audio/bgm-manager';

// Phát nhạc nền với fade-in 2.5s:
await bgmManager.playWithFadeIn(2.5);

// Chuyển bài hát:
bgmManager.setTrack('lofi-study-room');

// Đổi âm lượng:
bgmManager.setVolume(0.4);

// Tắt/Bật độc lập:
bgmManager.setEnabled(false);
```

---

## 6. Chính sách Autoplay & Tương tác Trình duyệt
Các trình duyệt hiện đại (Chrome, Safari, Edge, Firefox) chặn tự động phát âm thanh khi người dùng chưa tương tác với trang. Hệ thống giải quyết vấn đề này qua:
- Đăng ký trình lắng nghe sự kiện tương tác đầu tiên (`click`, `keydown`, `touchstart`).
- Kích hoạt phương thức `audioContext.resume()` ngay khi người dùng chạm vào bất kỳ đâu trên màn hình.
- Kích hoạt Fade-In 2.5 giây êm dịu, mang lại trải nghiệm tinh tế và chuyên nghiệp.
