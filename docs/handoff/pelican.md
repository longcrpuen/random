# BÁO CÁO BÀN GIAO — MODE BỒ NÔNG (PELICAN MODE) — PHASE 3d
*Agent phụ trách: `pelican`*
*Dự án: "Ai Bị Hút?" — Phase 3d: Hoàn thiện Mode Hoạt cảnh Bồ Nông*

---

## 1. TỔNG QUAN VÙNG SỞ HỮU & CÔNG VIỆC THỰC HIỆN

Tuân thủ nghiêm ngặt nguyên tắc sở hữu tại [docs/handoff/OWNERSHIP.md](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/OWNERSHIP.md), agent `pelican` **CHỈ** thực hiện thay đổi và sáng tạo trong vùng được phân công:

| Tệp tin | Trạng thái | Nội dung chính |
| :--- | :---: | :--- |
| [sandbox/pelican.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/sandbox/pelican.html) | **Tạo mới** | Character Sheet tương tác trực quan: Góc nhìn nghiêng, góc nhìn chéo 3/4, 3 biểu cảm đặc trưng, bảng Live Rigging Inspector kiểm tra khớp xoay thời gian thực. |
| [src/modes/pelican/pelican-actor.ts](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/src/modes/pelican/pelican-actor.ts) | **Viết lại toàn bộ** | Thiết kế lại mascot Bồ Nông cute 100% nguyên bản chuẩn Style Guide: Thân giọt nước mập mạp, cổ cong chữ S, mào lông xù 3 tầng, mắt long lanh 2 highlight, túi mỏ dãn nở theo số người kèm bubble tên, cánh lông vũ bo tròn đa lớp, chân vịt có màng. |
| [src/modes/pelican/index.ts](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/src/modes/pelican/index.ts) | **Nâng cấp toàn diện** | Đồng bộ hóa `ChoreoTimeline`, Dev assertion `assertTargetIsChosen`, khóa mục tiêu chính xác chạm mỏ vào nhân vật, tích hợp `captionsEnabled()` và Pose API (`armsUp`, `flail`, `applyLandingBounce`). |
| [test/pelican.test.ts](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/test/pelican.test.ts) | **Mở rộng 10 tests** | Đảm bảo 100% test case bao quát mọi quy mô N = 1, 2, 5, 15, avatar custom bò cute, Audio API, Dev assertion, Captions API. |
| [docs/handoff/pelican.md](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/pelican.md) | **Tạo mới** | Báo cáo chi tiết bàn giao & tự phê bình nghệ thuật. |

---

## 2. BƯỚC 1: THIẾT KẾ BỒ NÔNG GỐC CHUẨN STYLE GUIDE & CHARACTER SHEET

### 2.1. So sánh Điểm Khắc Phục Nghệ Thuật (Trước & Sau)
- **Bản cũ:** Thân hình bầu dục elip thô kệch; không có cổ (đầu gắn cụt ngủn vào thân); đuôi tam giác răng cưa gai góc lạc tông; mỏ trên và mỏ dưới mảnh dẻ như hai que tăm rời rạc; cánh chỉ là một đường cong trơn lỳ không có phân lớp lông.
- **Bản mới (Phase 3d):**
  - **Thân giọt nước tròn mập:** Bầu bĩnh, mập mạp, có mảng ức mềm mại và bóng đổ 1-tone đào phấn `#FFE6DD` ở bụng dưới theo đúng bảng màu `DESIGN.md`.
  - **Cổ cong chữ S chubby:** Tạo hình cổ chữ S mềm mại nối thân và đầu, chuyển động uốn lượn nhịp nhàng khi vỗ cánh.
  - **Đầu & Biểu cảm mascot:** Đầu tròn trịa có mào lông xù 3 tầng tinh nghịch trên đỉnh đầu; mắt to tròn long lanh có đồng tử màu mận `#6B3A5B` và 2 đốm highlight phản quang; má hồng phấn e ấp `#FF8FAB`.
  - **Mỏ dài & Túi mỏ đàn hồi:** Mỏ trên màu vàng bơ `#FFE082` cong nhẹ có móng sừng màu mận ở chóp; túi mỏ da đàn hồi màu hồng đào phồng to theo số người nuốt vào, có các đường gân dãn nở khi chứa người.
  - **Cánh lông vũ đa lớp:** Cánh trước và cánh sau tách biệt; cánh gần có các đầu mút lông bo tròn đều đặn (scalloped feather lobes) điểm xuyết đốm hồng đào.
  - **Đuôi lông vũ mềm mại:** 3 nhúm lông mềm uốn cong bồng bềnh (không dùng góc nhọn tam giác).
  - **Chân vịt có màng:** Vàng bơ với 3 ngón chân bo tròn nối bằng màng bơi.

### 2.2. Character Sheet Sandbox ([sandbox/pelican.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/sandbox/pelican.html))
- Trang trình diễn toàn diện các góc độ và trạng thái:
  1. **Góc nhìn nghiêng (Side View):** Giải phẫu các bộ phận tách lớp và các khớp xoay.
  2. **Góc nhìn chéo 3/4 (Three-Quarter View):** Không gian chiều sâu với 2 mắt và 2 má hồng đối xứng tự nhiên.
  3. **3 Biểu cảm đặc trưng:**
     - *Bình thường (Normal):* Mỏ ngậm nhẹ, mắt to tròn hiền lành, cánh dập dờn bay lượn.
     - *Ngoạm mồi (Scoop):* Mỏ trên hếch 30°, mỏ dưới hạ sâu thành chiếc vợt khổng lồ xúc trúng người.
     - *No căng & Nhả người (Regurgitate/Full):* Túi mỏ phồng to khổng lồ rủ xuống dưới cổ, bóng người nhấp nhô bên trong kèm nhãn tên nạn nhân, mắt cười híp tít chữ V hạnh phúc.
  4. **Bảng Live Rigging Inspector:** Các thanh trượt điều khiển trực quan góc mở mỏ (0-100%), số người trong túi (0-15), góc vỗ cánh (-35° đến +35°) và nút kích hoạt hiệu ứng rung nảy đàn hồi (Jiggle).

---

## 3. BƯỚC 2: HOẠT CẢNH VÀ ĐỒNG BỘ CHOREO & SFX

### 3.1. Kích thước & Tầng hiển thị
- Sải cánh tự động co giãn đạt **50% - 60%** chiều rộng màn hình:
  $$\text{targetWingspan} = \text{round}(\text{screenWidth} \times 0.55)$$
- Diễn viên Bồ Nông được gắn vào `worldScene.ufoLayer` (Layer 7), luôn nằm trên đám đông (`charactersContainer` - Layer 5 và `bubblesContainer` - Layer 6), đảm bảo không bao giờ bị người che khuất.

### 3.2. Khóa mục tiêu và Chạm mỏ chính xác
- Phương thức `pelican.getBeakContactOffset()` trả về tọa độ chính xác của chóp mỏ.
- Thuật toán căn chỉnh tọa độ đích khi sà xuống:
  ```typescript
  const beakOffset = pelican.getBeakContactOffset();
  const targetX = victim.x - beakOffset.x * pelican.scale.x;
  const targetY = (victim.y - 18) - beakOffset.y * pelican.scale.y;
  ```
- Mỏ chim chạm chính xác vào vị trí nạn nhân trước khi đóng sập lại.

### 3.3. Dev Assertion: `assertTargetIsChosen`
- Ở mọi lượt bốc thăm và tại từng bước tiếp cận nạn nhân, gọi hàm kiểm tra:
  ```typescript
  assertTargetIsChosen(victim.id, chosen);
  ```
- Đảm bảo phát hiện ngay lập tức trong môi trường dev nếu có sự cố tác động nhầm vào người qua đường hoặc người không được chọn.

### 3.4. Điểm Nhãn Đồng Bộ Hoàn Hảo (ChoreoTimeline Cues)
- Tại nhãn `swallow_snap_${i}`:
  1. Mỏ đóng sập lại (`pelican.beakOpenRatio = 0`).
  2. Người biến mất khỏi mặt đất (`victim.root.visible = false`).
  3. Túi mỏ nuốt người, phồng to dần theo số người và rung nảy đàn hồi (`pelican.swallowPerson(victim); pelican.triggerPouchJiggle()`).
  4. Âm thanh `pelican_gulp` phát trùng khung hình qua Audio API.
  5. Màn hình rung nhẹ `worldScene.shake(190, 2.5)` (tôn trọng `reducedEffects`).

### 3.5. Tuân thủ Captions API & Pose API
- **Captions API:**
  - Kiểm tra `showCaptions = captionsEnabled(ctx.config)`.
  - Người khác la hoảng và né dạt sang hai bên **CHỈ KHI** `showCaptions === true`.
  - Khi tắt câu thoại: Ẩn toàn bộ bóng thoại, không hiển thị text trống hoặc icon mồ côi.
- **Pose API:**
  - Khi chim sà xuống: Nạn nhân chuyển sang tư thế `victim.setPose('armsUp')`.
  - Khi nhả ra giữa không trung: Nạn nhân chuyển sang tư thế `item.sprite.setPose('flail')`.
  - Tiếp đất đàn hồi: Quỹ đạo cầu vồng và nảy tiếp đất bằng `sp.applyLandingBounce(landT)` trước khi trở lại tư thế bình thường.

---

## 4. KẾT QUẢ KIỂM THỬ & CHẤT LƯỢNG MÃ NGUỒN

### 4.1. Unit Tests (`test/pelican.test.ts`)
Chạy lệnh `npx vitest run test/pelican.test.ts`:
```
 ✓ test/pelican.test.ts (10 tests) 394ms
   1. Đăng ký plugin pelicanMode hợp chuẩn PickMode trong modeRegistry
   2. Khởi tạo PelicanActor với sải cánh phóng to 50-60% chiều rộng màn hình & cấu trúc phân lớp
   3. Nuốt người vào bọc mỏ, bọc mỏ phồng to dần (Pouch Expansion) và rung nảy đàn hồi
   4. Hỗ trợ nuốt nhân vật custom avatar (bò/thú cưng) vào bọc mỏ
   5. Các hiệu ứng âm thanh qua Audio API (pelican_swoop, pelican_gulp, result_pop)
   6. Dev assertion: assertTargetIsChosen bảo vệ tính chính xác của mục tiêu bốc
   7. Captions API: Người khác la hoảng/né CHỈ KHI captionsEnabled() === true
   8. Diễn hoạt lượt bốc pelicanMode.run với N = 1 (1 người trúng duy nhất)
   9. Diễn hoạt lượt bốc pelicanMode.run hoàn tất mượt mà không lỗi với N=2
   10. Diễn hoạt lượt bốc pelicanMode.run chạy mượt mà với N lớn (N=5 và N=15)

 Test Files  1 passed (1)
      Tests  10 passed (10)
```

### 4.2. Linter & TypeScript Type-Check
- `npx eslint src/modes/pelican test/pelican.test.ts`: **0 lỗi, 0 cảnh báo**.
- `npx tsc --noEmit`: Toàn bộ các file trong `src/modes/pelican/*` và `test/pelican.test.ts` đều **0 lỗi TypeScript**.

---

## 5. TỰ PHÊ BÌNH NGHỆ THUẬT (IMPECCABLE & TASTE CRITIQUE)

1. **Tính độc bản (Anti-Slop):** Thiết kế hoàn toàn bằng code vector hình học bo tròn mềm mại, không có bất kỳ yếu tố generic clipart hay tài nguyên ngoại lai.
2. **Ngôn ngữ hình thể hoạt hình (Squash & Stretch):**
   - Đôi cánh có góc vỗ tự nhiên, thân nhấp nhô theo nhịp bay.
   - Khi nuốt người, toàn bộ thân bồ nông hơi nảy lên và túi mỏ dao động đàn hồi theo hàm sóng tắt dần ($\sin(\theta) \cdot e^{-\lambda t}$).
3. **Độ tương phản và Bảng màu:**
   - 100% nét viền là màu mận đậm `#6B3A5B` dày 2.5px - 3px với đầu mút và khớp nối bo tròn `round`.
   - Màu sắc ấm áp, hài hòa với phong cách "buổi sáng nắng nhẹ" của dự án.
4. **Trải nghiệm người dùng:**
   - Nhãn tên người trúng xuất hiện rõ ràng, sắc nét bên dưới túi mỏ khi đang nuốt.
   - Màn công bố nhả người tấu hài, các nhân vật văng ra theo hình cánh cung rồi bật nảy tiếp đất vui vẻ.

---

## 6. KẾT LUẬN & BÀN GIAO
Mode Bồ Nông (Phase 3d) đã hoàn thành toàn diện 100% mọi yêu cầu kỹ thuật và nghệ thuật, sẵn sàng bàn giao cho trưởng nhóm tích hợp.
