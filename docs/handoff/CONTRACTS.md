# HỢP ĐỒNG API VÀ GIAO TIẾP DÙNG CHUNG (SHARED CONTRACTS) — PHASE 3d
*Tài liệu kỹ thuật bắt buộc cho toàn bộ các Agent tham gia Phase 3d*

---

## 1. HỢP ĐỒNG DỮ LIỆU NHÂN VẬT & CẤU HÌNH (Agent `logic`)

### 1.1. Kiểu dữ liệu `Person`
```typescript
export type Gender = 'nam' | 'nu' | 'khac';

export interface Person {
  id: string;
  name: string;
  gender: Gender;            // Đã chuẩn hóa, CHỈ nhận 'nam' | 'nu' | 'khac'
  avatar?: string;           // id tham chiếu IndexedDB hoặc tên preset ('cow', 'cat', etc.)
  weight: number;            // Số thực >= 0 (0 = KHÔNG BAO GIỜ BỊ BỐC, > 0 = bốc theo trọng số)
  alive: boolean;            // true nếu còn trong danh sách có thể bốc
}
```
**Quy tắc RNG đối với trọng số:**
- Khi Engine lọc danh sách ứng viên bốc thăm:
  $$\text{eligiblePool} = \{ p \in \text{persons} \mid p.\text{alive} = \text{true} \;\land\; p.\text{weight} > 0 \}$$
- Người có `weight === 0` vẫn hiển thị bình thường trên phố đi bộ / danh sách thành viên nhưng **tuyệt đối không bao giờ lọt vào danh sách `chosen`**.
- Với các người có `weight > 0`, xác suất bốc tỉ lệ thuận với `weight`.

---

## 2. HỢP ĐỒNG CÂU THOẠI HÀI HƯỚC & HOẢNG LOẠN (Captions API)

Để hỗ trợ tính năng bật/tắt câu thoại từ người dùng (`config.showFunnyCaptions`), mọi nơi trong ứng dụng hiển thị chữ thoại (NameBubble, Thẻ kết quả, Mode hoạt cảnh) **BẮT BUỘC** gọi qua 3 hàm chuẩn sau tại `src/core/quips.ts`:

```typescript
/**
 * Kiểm tra xem công tắc câu thoại có đang bật hay không
 */
export function captionsEnabled(): boolean;

/**
 * Lấy một câu la hét hoảng loạn cho đám đông.
 * Trả về `null` nếu công tắc câu thoại đang TẮT.
 */
export function getPanicLine(category?: 'ufo' | 'claw' | 'tsunami' | 'pelican' | 'dog' | 'general'): string | null;

/**
 * Lấy một câu thoại châm biếm / chúc mừng kết quả cho người trúng.
 * Trả về `null` nếu công tắc câu thoại đang TẮT.
 */
export function getQuip(customQuipsList?: string[]): string | null;
```

**Quy tắc thực thi cho các Mode và Crowd:**
- Khi gán text vào `bubble.setPanicText(line)`:
  ```typescript
  const line = getPanicLine('ufo');
  if (line !== null) {
    sprite.bubble?.setPanicText(line, true);
    sprite.bubble?.setVisible(true);
  } else {
    sprite.bubble?.setVisible(false);
  }
  ```
- Nếu `captionsEnabled() === false` hoặc hàm trả về `null`: **Ẩn toàn bộ bóng thoại, không hiển thị text trống hoặc icon mồ côi**.

---

## 3. HỢP ĐỒNG POSE API CHO NHÂN VẬT (Agent `char`)

Agent `char` chịu trách nhiệm hiện thực hóa hệ thống Pose chuẩn hóa trên `PersonSprite` và `CharacterBuilder` tại `src/world/person-sprite.ts`:

### 3.1. Các tư thế Pose chuẩn (`PoseType`)
```typescript
export type PoseType =
  | 'walk'          // Đi bộ bình thường (nhún nhẹ 2 chân)
  | 'panicRun'      // Chạy hoảng loạn (2 tay vẫy loạn xạ, chân sải rộng, miệng há to)
  | 'armsUp'        // Giơ hai tay đầu hàng / hốt hoảng nhìn lên trời
  | 'holdSkirt'     // Hai tay đè giữ váy tránh gió cuốn (cho nữ / mặc váy)
  | 'coverBoxers'   // Hai tay che quần đùi bảo hộ chấm bi (cho nam / mặc quần)
  | 'dangle'        // Thả lỏng chân tay đung đưa khi bị nhấc bổng lên không
  | 'flail';        // Vùng vẫy đạp chân quẫy tay dữ dội trên không / trong nước
```

### 3.2. Chữ ký phương thức `setPose`
```typescript
export interface PoseOptions {
  armPhase?: number;     // Pha vẫy tay (dùng trong ticker hoặc choreo)
  legPhase?: number;     // Pha đạp chân
  direction?: number;    // -1 (quay trái) hoặc 1 (quay phải)
  keepGag?: boolean;     // Giữ lớp quần đùi bảo hộ / váy khi đổi pose
}

// Phương thức trên PersonSprite:
public setPose(pose: PoseType, opts?: PoseOptions): void;
```

### 3.3. Phương thức xuất chân dung tĩnh `renderPortrait`
```typescript
/**
 * Xuất hình ảnh chân dung chất lượng cao phục vụ thẻ kết quả hoặc matrix modal
 */
export function renderPortrait(person: Person, size: number = 96): Container;
```

---

## 4. HỢP ĐỒNG TỌA ĐỘ BỤNG ĐĨA BAY (Agent `ufo`)

Để người bị hút bay chính xác vào cửa buồng lái ở bụng UFO mà không bị lệch tâm:
```typescript
// Trên UFOActor hoặc ufoMode:
public hatchPoint(): { x: number; y: number };
```
- Trả về tọa độ thế giới (world coordinates) của tâm cửa hút ở đáy đĩa bay ở frame hiện tại.
- Quỹ đạo hút người phải dùng điểm đích là `ufo.hatchPoint()`.

---

## 5. HỢP ĐỒNG SỰ KIỆN GIAO DIỆN (UI Events & Agent `ui`)

Được định nghĩa trong `CoreEventMap` (`src/core/types.ts`):
```typescript
export type CoreEventMap = {
  'round:start': { round: number; picksRequested: number };
  'round:end': { round: number; result?: PickResult };
  // ... các sự kiện hiện có khác
};
```
**Hành vi UI bắt buộc:**
- Khi nhận `'round:start'`: UI Overlay tự động ẩn hoặc trượt thanh điều khiển dưới cùng xuống dưới màn hình (`transform: translateY(120%)`) để giải phóng 100% tầm nhìn cho hoạt cảnh.
- Khi nhận `'round:end'` (khi lượt bốc kết thúc và/hoặc popup kết quả xuất hiện/đóng): Thanh điều khiển trượt trở lại vị trí cũ sẵn sàng cho lượt tiếp theo.

---

## 6. HỢP ĐỒNG HOẠT CẢNH & ÂM THANH

1. **Chuỗi hoạt ảnh bắt buộc dùng `ChoreoTimeline` (`src/core/choreo.ts`):**
   - Không được dùng `setTimeout` rời rạc hoặc tween không kiểm soát.
   - Các điểm mốc hành động phải gắn `label` rõ ràng (`arrive`, `drop`, `grip`, `pull`, `pop_i`, `cinch`).
2. **Âm thanh bắt buộc qua `src/audio/api.ts`:**
   - Chỉ gọi `audio.play(name, opts)`, `audio.loop(name)`, `audio.stop(name)`.
   - Danh sách SFX: `ufo_arrive`, `ufo_beam_loop`, `ufo_pull`, `ufo_swallow`, `panic_scream`, `claw_move`, `claw_drop`, `claw_grip`, `claw_miss`, `claw_win`, `wave_warning`, `wave_crash`, `underwater_loop`, `bubble_pop`, `pelican_swoop`, `pelican_gulp`, `dog_aura`, `dog_tap`, `sack_pull`, `result_pop`.
