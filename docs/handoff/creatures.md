# BÁO CÁO BÀN GIAO PHASE 3f — SUBAGENT CREATURES
**Chủ đề:** Thú Cưng 7 Loài & Bò Phi Công (Cow Pilot cho UFO)
**Ngày bàn giao:** 15/10/2026
**Agent phụ trách:** `creatures`

---

## 1. VÙNG SỞ HỮU & NGUYÊN TẮC TUÂN THỦ
Các file thuộc vùng sở hữu duy nhất đã hoàn thiện:
- `src/world/character/creature.ts`: Tái cấu trúc nhà máy sinh vật thuần vector theo StyleKit, hỗ trợ 7 loài thú preset, thú cảnh nền (chó, mèo, chim), ảnh tải lên người dùng (custom mascot) và các tư thế hoạt cảnh.
- `src/world/character/pilot.ts`: Xây dựng Chú Bò Phi Công `buildCowPilot()` với buồng lái vòm kính UFO, cần điều khiển joystick xoay, 2 móng trước và 7 biểu cảm sống động.
- `test/creature.test.ts`: Bộ kiểm thử toàn diện 16 tests cho 7 loài thú và Cow Pilot (100% PASS).
- `docs/handoff/creatures.md`: Tài liệu báo cáo bàn giao kỹ thuật.

> **Cam kết:** Tuyệt đối không chỉnh sửa file ngoài vùng sở hữu, không chạy git checkout / switch.

---

## 2. KẾT QUẢ TRIỂN KHAI THEO NHIỆM VỤ

### 2.1. Sửa Lỗi Debug Hiển Thị Khối Trắng Bo Góc (White Box Fix)
- **Nguyên nhân gốc rễ:**
  - Trong trang debug `CharacterMatrixModal` (`src/ui/character-matrix-modal.ts`), chế độ xem Custom gọi riêng rẽ `buildCustomStickerCharacter` thay vì đường pipeline chính `buildCreature`/`buildCharacter`. Khi nạp texture ảnh bị bất đồng bộ hoặc placeholder trống, chỉ có khung nền trắng die-cut `roundRect(..., fill(0xffffff))` xuất hiện tạo thành khối trắng bo góc rỗng.
- **Giải pháp dứt điểm:**
  - Chuẩn hóa `buildCreature(kind, variant, scale)` thành một đường tạo nhân vật duy nhất (single unified pipeline) dùng chung cho cả cảnh diễn hoạt và modal debug.
  - Tích hợp **Mascot Vector Fallback Face** ngay lập tức vào sticker backing: Nếu là ảnh tùy chỉnh chưa nạp xong hoặc texture rỗng, mặt mascot vector cute (mắt cười, má hồng, miệng xinh) lập tức hiển thị, có chân hoạt hình nhún nhảy và bóng đổ mềm. Tuyệt đối không bao giờ xuất hiện khối trắng rỗng.
  - Hỗ trợ đầy đủ bộ pose: `walk` (đi bộ nhún), `wobble` (lắc lư đầu tai), `flail` / `struggle` (vùng vẫy loạn xạ), `dangle` / `grabbed` (bị túm buông thõng chân), `panicRun` (chạy hoảng hốt), `armsUp` (giơ móng/cánh đầu hàng).

### 2.2. Thú Cảnh Nền (Chó, Mèo, Chim)
- **Chuẩn hóa nét vẽ vector qua StyleKit:**
  - Sử dụng thống nhất màu viền mận chín `#6B3A5B` (`0x6B3A5B`), toàn bộ mối nối và đầu nét bo tròn `join: 'round'`, `cap: 'round'`.
  - Độ dày nét tính tự động theo kích thước hiển thị: nét ngoài `getOuterStrokeOptions(70)` (~3px), nét chi tiết mắt/miệng/lông `getInnerStrokeOptions(70)` (60% nét ngoài ~2px).
- **Loài chim nền mới (`bird`):**
  - Tạo hình chim sẻ / chim bồ câu pastel xanh trời / mint (`0x8ECAE6`), bụng kem, chỏm lông đỉnh đầu, mỏ cam nhọn, má hồng đào.
  - 2 cánh vỗ nhẹ nhàng khi bước đi, vỗ lia lịa khi hoảng loạn; 2 chân cam nhảy nhót so le.
- **Tích hợp Actor Registry:**
  - Khai báo đầy đủ thuộc tính `Actor`: `id`, `kind: 'creature'`, `root`, `x`, `y`, `getFootY()`.
  - Phản ứng đồng bộ với 7 hiệu ứng Actor Registry:
    - `lift`: chuyển pose `flail`, bốc người lên.
    - `wind`: thân mình nghiêng góc xiên `skew.x`, tai đuôi bay theo hướng gió.
    - `float`: chuyển pose `dangle`, lơ lửng đung đưa.
    - `panic`: run rẩy và đạp chân loạn xạ.
    - `freeze`: dừng bước, đưa góc xoay về 0.
    - `highlight`: phủ tint vàng bơ hoặc màu tùy chọn.
    - `shake`: rung lắc vị trí theo cường độ `intensity`.
  - Hỗ trợ câu thoại thú cưng qua `speech.say(actorId, ...)` khi bật captions.

### 2.3. Thú Preset (Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó)
- Cả 7 loài thú được thiết kế chi tiết với từng bộ phận tách lớp riêng biệt:
  1. **Bò sữa (Cow):** Thân kem đốm mận, 4 chân móng guốc mận đậm, đuôi chỏm lông, đầu sừng vàng bơ, tai vểnh lòng hồng, mũi hồng phúng phính có 2 lỗ mũi.
  2. **Gà (Chicken):** Thân vàng/kem, mào đỏ dâu tây 3 múi, yếm đỏ, mỏ vàng nhọn, 2 cánh trước/sau, 2 chân ngón xòe.
  3. **Vịt (Duck):** Thân vàng bơ ngố, chỏm lông đỉnh đầu, mỏ bẹt cam san hô có lỗ thở, 2 chân màng bơi lội.
  4. **Mèo (Cat):** Thân lavender/nâu, đuôi dài uốn lượn, tai nhọn tam giác lòng hồng, ria mép, miệng chữ w, lục lạc vàng bơ ở cổ.
  5. **Thỏ (Rabbit):** Thân trắng kem, đuôi bông tròn xù, tai thỏ dài vểnh, mũi hồng và chiếc răng thỏ ngộ nghĩnh.
  6. **Gấu (Bear):** Thân nâu hạt dẻ mũm mĩm, tai tròn, mõm kem ấm áp, mũi đen, 4 chân to vững chãi.
  7. **Chó (Dog):** Thân vàng bơ đốm lưng, tai cụp, đuôi ngoe nguẩy mừng, lưỡi hồng thè ra ngoài.
- Cung cấp tiện ích `buildCreatureAvatar(kind, size)` vẽ huy hiệu sticker vector tròn trịa cho giao diện và avatar.

### 2.4. Bò Phi Công — Cow Pilot cho UFO (`buildCowPilot()`)
- **Tạo hình nửa thân trên:**
  - Chú bò sữa cute mặc đồ du hành vũ trụ màu kem pastel, cổ áo lavender bo tròn, đeo huy hiệu phi hành gia vàng.
  - Đầu bò tròn đốm mận, tai vểnh lắc lư theo nhịp thở, 2 sừng vàng nhô cao.
  - Mũ / kính bảo hộ phi công (Aviator Goggles): Mắt kính màu ngọc bích `0x70D6FF` trong suốt phản quang, trượt lên/xuống linh hoạt theo cảm xúc.
  - Buồng lái UFO mini: Bệ điều khiển bo cong màu mận tím đen, màn hình radar mini, dải đèn LED xanh/vàng/hồng nhấp nháy.
- **Cần điều khiển Joystick & 2 Móng Trước:**
  - Cần gạt kim loại đầu bi đỏ dâu tây lắc lư theo hướng bay.
  - `setSteering(direction)`: Nhận giá trị từ `-1` (bẻ lái trái) đến `+1` (bẻ lái phải), tự động kẹp an toàn và xoay cần gạt mượt mà qua lerp.
  - Hai móng trước bám chặt cần gạt, nghiêng theo hướng bẻ lái.
- **7 Biểu Cảm Sống Động (`setMood(mood)`):**
  1. `'idle'`: Thư thái, mắt anime to tròn long lanh có 2 điểm sáng specular, miệng cười mỉm, joystick dao động tự nhiên. Tự động chớp mắt sau mỗi 2.5 - 5 giây.
  2. `'focused'`: Chăm chú nhìn xuống dưới (tìm người bốc), lông mày nhíu quyết tâm, mắt nheo lại, kính bảo hộ trượt xuống ngang tầm mắt.
  3. `'pull'`: Kéo mạnh cần gạt về phía lòng (kích hoạt tia hút UFO), người hơi ngửa ra sau, miệng há chữ O gồng mình, toát mồ hôi cute.
  4. `'cheer'`: Reo mừng bắt trúng người, 2 móng giơ lên cao vẫy mừng, miệng cười mở to thấy lưỡi hồng, mắt cong hình trăng khuyết.
  5. `'laugh'`: Cười tít mắt hình chữ `^ ^`, ôm bụng cười rung rinh nảy lên theo nhịp.
  6. `'point'`: Nháy một mắt tinh nghịch, một móng giữ cần gạt, một móng chỉ tay về phía trước ra hiệu bắt người.
  7. `'surprised'`: Mắt tròn xoe há hốc mồm kinh ngạc (khi gặp biến cố/nạn nhân vùng vẫy), 2 móng ôm má hoảng hốt, kính bảo hộ nhấc cao lên trán.
- **`setExcited(boolean)`:** Khi `excited: true`, bò phi công tự động chuyển sang reo mừng, nhịp nhún thở và lắc tai tăng gấp 2.2 lần.

---

## 3. KẾT QUẢ KIỂM THỬ (TEST SUITE)
- Đã chạy `npx vitest run test/creature.test.ts`:
  - **16/16 tests PASS 100%** (Thời gian chạy 18ms).
  - Bao gồm: Khởi tạo 8 loài, chu kỳ đi bộ & vùng vẫy, các tư thế pose, phản ứng 7 hiệu ứng Actor, co giãn actorScale, khử lỗi white box, avatar sticker, Cow Pilot với đầy đủ bẻ lái và 7 biểu cảm.
- Kiểm tra tương thích các test mode liên quan:
  - `test/stylekit.test.ts`: 6/6 tests PASS.
  - `test/ufo.test.ts`: 33/33 tests PASS.
  - `test/claw.test.ts`, `test/tsunami.test.ts`, `test/pelican.test.ts`: 44/44 tests PASS.
- Kiểm tra TypeScript (`npx tsc --noEmit`):
  - **0 lỗi** trong toàn bộ các file thuộc vùng sở hữu (`src/world/character/creature.ts`, `src/world/character/pilot.ts`, `test/creature.test.ts`).

---

## 4. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT KHÁC

### 4.1. Dành cho Agent `ufo` (Đợt 2):
Gắn chú bò phi công vào buồng lái kính của UFO:
```typescript
import { buildCowPilot, type CowPilotActor } from '../../world/character/pilot';

// Trong constructor UFOActor:
this.pilot = buildCowPilot();
this.alienContainer.addChild(this.pilot.root);

// Trong update():
this.pilot.setSteering(this.horizontalTilt);
this.pilot.update(delta);

// Biểu cảm theo từng giai đoạn bốc:
this.pilot.setMood('focused'); // Khi dò tìm mục tiêu
this.pilot.setMood('pull');    // Khi bật tia hút người lên
this.pilot.setMood('cheer');   // Khi nuốt thành công nạn nhân
```

### 4.2. Dành cho Agent `ui` / `char`:
Trong trang debug hoặc danh sách mascot:
```typescript
import { buildCreature, buildCreatureAvatar } from '../world/character/creature';

// Tạo diễn viên vector chuẩn cho bất kỳ con thú hoặc custom avatar nào:
const actor = buildCreature('cow', 0, 1.35); // Bò sữa phóng to 1.35x
const avatarSticker = buildCreatureAvatar('cat', 64); // Huy hiệu sticker 64px
```
