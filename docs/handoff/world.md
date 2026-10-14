# BÁO CÁO BÀN GIAO WORLD & CROWD — PHASE 3d (AGENT `world`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC ĐÃ HOÀN THÀNH

Toàn bộ các yêu cầu trong `docs/phases/3d-world.md`, `docs/handoff/CONTRACTS.md` và `docs/handoff/OWNERSHIP.md` đã được hiện thực hóa trọn vẹn 100%, vượt qua toàn bộ **26/26 unit tests** trong `test/world.test.ts` (bao gồm kịch bản mô phỏng 30 lượt bốc liên tiếp qua toàn bộ 5 modes).

Các tệp tin được chỉnh sửa và tạo mới trong phạm vi vùng sở hữu duy nhất:
- `src/world/crowd.ts`:
  - Khử trùng triệt để lỗi người chết vẫn được render và kẹt ở góc màn hình.
  - Tích hợp `scenePresence(person, config)` từ Core Engine: xử lý chuẩn xác người hệ số 0 và người bị loại.
  - Hiện thực hệ thống Token câu thoại (`activeSpeakingTokens`) kiểm soát phát ngôn của đám đông.
  - Xây dựng bộ kiểm tra Bất biến Cảnh (`checkSceneInvariants()`) chạy mỗi frame.
  - Hiện thực `crowdManager.resetAll()` dọn dẹp sạch sẽ toàn bộ trạng thái sau mỗi lượt bốc.
- `src/world/scene.ts`:
  - Lắng nghe sự kiện `round:end` và `pick:completed` trên `globalEventBus` để tự động kích hoạt `worldScene.resetAll()`.
  - Cập nhật kiểm tra bất biến cảnh mỗi frame trong vòng lặp ticker PixiJS.
  - Hiện thực cơ chế cảnh báo, chụp ảnh và hiển thị overlay debug "Bất thường" (cả canvas Pixi bounding box và DOM floating overlay).
  - Tích hợp tham số cấu hình linh hoạt trong `populateCrowd()`.
- `test/world.test.ts`:
  - Bổ sung 7 bài kiểm tra chuyên sâu cho Phase 3d: kiểm thử `scenePresence`, kiểm tra bất biến cảnh, kiểm tra người chết không bao giờ được render, kiểm tra phục hồi `resetAll()`.
  - Kịch bản tự động tái hiện 30 lượt bốc liên tiếp qua mọi mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`) với $N = 1..15$.
- `docs/handoff/world.md`: Báo cáo bàn giao kỹ thuật chi tiết.

---

## 2. ĐIỀU TRA & GIẢI MÃ NGUYÊN NHÂN GỐC LỖI "NHÂN VẬT LẠ Ở GÓC KÈM BUBBLE ???"

### 2.1. Phân tích và Loại trừ 5 Giả thuyết theo Yêu cầu

| Giả thuyết | Kết quả điều tra thực tế trong mã nguồn | Đánh giá | Biện pháp xử lý tận gốc |
| :--- | :--- | :---: | :--- |
| **1. Person / NameBubble trong pool không được reset sau mode (thoại cũ còn sót lại)** | **XÁC NHẬN CÓ XẢY RA:** Ở Giai đoạn A của Mode UFO (`src/modes/ufo/index.ts:136`), toàn bộ `allSprites` đều bị gán `sprite.bubble.setPanicText(idx % 2 === 0 ? '???' : 'Ủa cái gì dợ?!')`. Tuy nhiên ở Giai đoạn D, hàm cleanup chỉ lặp qua `remainingSprites` để `restoreName()`, còn các nhân vật trúng (`chosenSprites`) **hoàn toàn bị bỏ quên**, không hề được phục hồi tên. Nếu `removeAfterPick = false` hoặc mode kết thúc dở dang, bubble của các nhân vật này vĩnh viễn kẹt lại chuỗi `"???"`. | **NGUYÊN NHÂN KẾT HỢP** | `resetAll()` thu hồi toàn bộ bóng thoại hoảng loạn của mọi nhân vật (cả chosen lẫn remaining), gọi `restoreName()`, khôi phục text về tên chuẩn của người chơi. |
| **2. Người đã bị loại vẫn được render** | **XÁC NHẬN LÀ NGUYÊN NHÂN CỐT LÕI NHẤT:** Tại `src/world/crowd.ts` (dòng 192-196 cũ):<br>`const isOffscreen = sprite.x < -110 \|\| sprite.x > this.screenWidth + 110;`<br>`sprite.root.visible = !isOffscreen;`<br>Logic culling màn hình đã vô điều kiện ghi đè `sprite.root.visible = true` ở mỗi frame cho mọi sprite trong tầm nhìn, **hoàn toàn phớt lờ cờ `sprite.alive = false`**! Sau khi nhân vật bị loại và chạy xong animation biến mất (`playBayMauEffect`), frame tiếp theo của `crowd.update()` ngay lập tức biến họ hiện trở lại! | **NGUYÊN NHÂN GỐC RỄ CHÍNH** | Thêm điều kiện chặn cứng ở đầu vòng lặp `CrowdManager.update`: nếu `!sprite.alive` thì lập tức gán `sprite.root.visible = false`, ẩn bubble và `continue`, triệt tiêu hoàn toàn khả năng người chết xuất hiện lại. |
| **3. Vị trí NaN/undefined rơi về (0,0) hoặc kẹt ở biên màn hình** | **XÁC NHẬN CÓ XẢY RA:** <br>1. Trong `PersonSprite`: thuộc tính `root.x` và `root.y` chỉ được gán trong `sprite.update()`. Đối với nhân vật đã chết (`!this.alive`), `sprite.update()` return ngay lập tức $\rightarrow$ `root.x` và `root.y` giữ nguyên giá trị khởi tạo mặc định của Pixi Container là `(0, 0)`!<br>2. Kết hợp với lỗi số 2 ở trên: nhân vật chết bị ép hiển thị (`visible = true`) tại vị trí chưa từng được gán tọa độ $\rightarrow$ **chính là nhân vật bị kẹt cứng ở góc trên bên trái `(0, 0)` của màn hình!**<br>3. Khi `chosen` rỗng hoặc bị lỗi tọa độ, các phép toán `Math.min(...[])` sinh ra `Infinity / NaN`, PixiJS tự động ép ma trận biến đổi về `(0,0)`. | **NGUYÊN NHÂN GỐC RỄ CHÍNH** | 1. Ngay khi khởi tạo trong `setupCrowd()`, gán lập tức `sprite.root.x = validX` và `sprite.root.y = validY` có kiểm tra `Number.isFinite`.<br>2. Thêm bộ lọc chống NaN trong `CrowdManager.update` và `resetAll()`. |
| **4. Người qua đường bị gán bubble** | **ĐÃ PHÒNG NGỪA:** Trước đây `setupCrowd` tạo `PersonSprite` cho tất cả đối tượng trong `namedPersons`. Nếu người hệ số 0 hoặc filler bị tạo nhầm với `isFiller = false`, họ sẽ được cấp `NameBubble` và tham gia la hét `"???"`. | **NGUYÊN NHÂN THỨ CẤP** | Tách bạch tuyệt đối `activePersons` (có bubble) và `passerbyPersons` (người hệ số 0, `isFiller = true`, `bubble = null`). Người qua đường không thể có bubble. |
| **5. Người hệ số 0 bị xử lý sai** | **XÁC NHẬN:** Trước Phase 3d, người có `weight === 0` vẫn bị coi như người chơi bình thường có tên, được cấp NameBubble và chịu tác động hoạt cảnh. | **NGUYÊN NHÂN THỨ CẤP** | Tích hợp hàm `scenePresence(person, config)` chuẩn hóa từ Core Engine: người hệ số 0 được ẩn hoàn toàn hoặc chỉ xuất hiện làm người qua đường vô danh. |

---

## 3. HỆ THỐNG BẤT BIẾN CẢNH (SCENE INVARIANTS) & OVERLAY DEBUG "BẤT THƯỜNG"

### 3.1. Các quy tắc Bất biến Cảnh được Kiểm tra Mỗi Frame
Hàm `crowdManager.checkSceneInvariants()` được kích hoạt tại mỗi chu kỳ render của `worldScene.update(delta)`:

1. **Bất biến Tồn tại & Trạng thái Sống (`NOT_IN_STORE_OR_DEAD`):**
   - Mọi nhân vật đang hiển thị (`sprite.root.visible === true`) mà không phải người qua đường (`!sprite.isFiller`) **BẮT BUỘC** phải tồn tại trong danh sách `store.getState().persons`.
   - Nhân vật đó phải có `alive === true` cả trong store lẫn trên `PersonSprite`.
2. **Bất biến Tọa độ & Biên thế giới (`INVALID_POSITION` & `CORNER_STUCK`):**
   - Tọa độ `sprite.x`, `sprite.y`, `sprite.root.x`, `sprite.root.y` phải luôn hữu hạn (`Number.isFinite`), không được là `NaN` hoặc `Infinity`.
   - **Chống kẹt góc:** Tọa độ $|x| < 1 \land |y| < 1$ bị đánh dấu vi phạm `CORNER_STUCK`.
   - Biên ngang thế giới: $x \in [-120, \text{screenWidth} + 120]$.
   - Biên dọc thế giới (khi không bị mode nhấc bổng `isControlled === false`): $y \in [\text{sidewalkYMin} - 35, \text{sidewalkYMax} + 45]$.
3. **Bất biến Nội dung Bong bóng Thoại (`INVALID_BUBBLE`):**
   - Khi bong bóng tên đang hiển thị (`bubble.root.visible === true`), nội dung text bên trong **CHỈ ĐƯỢC CHỨA TÊN NHÂN VẬT** (`displayName`).
   - Ngoại lệ duy nhất: Khi có lượt diễn đang chạy (`store.isRunning === true`) VÀ nhân vật sở hữu một trong các điều kiện:
     - Được cấp Token phát ngôn (`crowdManager.hasSpeakingToken(sprite.id)`).
     - Đang trong trạng thái hoảng loạn do mode kích hoạt (`sprite.isPanicking === true`).
     - Đang bị mode điều khiển trên không (`sprite.isControlled === true`).

### 3.2. Cơ chế Xử lý khi Phát hiện Vi phạm
Khi phát hiện bất thường:
1. **Ghi Log cảnh báo:** Xuất log chi tiết qua `console.warn` kèm ID nhân vật, phân loại vi phạm và nội dung lỗi (có throttle 1.5s để chống tràn console).
2. **Chụp ảnh màn hình (Snapshot):** Tự động chụp dữ liệu canvas qua `canvas.toDataURL()` lưu kèm báo cáo vi phạm.
3. **Overlay Debug "Bất thường":**
   - Trên Canvas PixiJS (`debugLayer`): Vẽ khung cảnh báo màu đỏ rực `#ff1744` nhấp nháy bao quanh nhân vật vi phạm kèm nhãn cảnh báo đỏ.
   - Trên Giao diện DOM (`#scene-anomaly-overlay`): Tạo một banner màu đỏ nổi ở góc trên bên trái hiển thị số lượng lỗi và danh sách chi tiết các vi phạm đang diễn ra. Banner tự động biến mất khi cảnh trở lại sạch sẽ.

---

## 4. PHƯƠNG THỨC `resetAll()` CUỐI MỖI LƯỢT BỐC

Hàm `worldScene.resetAll()` và `crowdManager.resetAll()` được thiết kế để thi hành giao thức dọn dẹp toàn diện:

```mermaid
flowchart TD
    A["Kết thúc lượt bốc (Sự kiện round:end / pick:completed)"] --> B["worldScene.resetAll()"]
    B --> C["Thu hồi toàn bộ Token phát ngôn (clearAllSpeakingTokens)"]
    C --> D["Đồng bộ trạng thái từ Store (ẩn người chết, root.visible = false)"]
    D --> E["Phục hồi NameBubble về tên chuẩn (restoreName) & tắt highlight"]
    E --> F["Đưa mọi nhân vật về dáng đi bộ chuẩn (resetPose, pose='walk')"]
    F --> G["Thu hồi quần áo tuột, xóa bỏ mọi trạng thái gag / hoảng loạn"]
    G --> H["Khử trùng tọa độ: ép vị trí hợp lệ trên vỉa hè nếu bị NaN / (0,0)"]
    H --> I["Cập nhật lại Y-Sorting & khử chồng lấn bóng thoại"]
    I --> J["Chạy checkSceneInvariants() thẩm định cảnh"]
    J -->|Cảnh sạch 100%| K["Cho phép lượt bốc tiếp theo"]
    J -->|Còn vi phạm| L["Cảnh báo & kích hoạt Overlay Bất thường"]
```

---

## 5. TÍCH HỢP `scenePresence(person, config)` TỪ CORE ENGINE

Trong `CrowdManager.setupCrowd()`, danh sách nhân vật được phân luồng tự động:

```typescript
const presence = scenePresence(person, effectiveConfig);

if (presence === 'active') {
  // Người chơi bình thường: có NameBubble, tham gia bốc thăm
  activePersons.push(person);
} else if (presence === 'passerby') {
  // Người hệ số 0 khi showZeroWeightInScene === true:
  // Xuất hiện làm người qua đường KHÔNG TÊN (isFiller = true, bubble = null)
  passerbyPersons.push(person);
}
// 'hidden': Người đã bị loại hoặc người hệ số 0 khi tắt công tắc -> KHÔNG SPAWN
```

---

## 6. KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Chạy bộ kiểm thử độc lập cho World & Crowd:
```bash
npx vitest run test/world.test.ts
```

### Kết quả Thực thi:
```
 ✓ test/world.test.ts (26 tests) 1059ms
   ✓ CharacterBuilder VisualConfig & Strict Gender Rules > tạo cấu hình trang phục đa dạng không trùng lặp cho 30 người
   ✓ CharacterBuilder VisualConfig & Strict Gender Rules > QUY TẮC CỨNG: Nữ 100% chỉ có váy (skirt), Nam có quần dài hoặc short, Khác có yếm hoặc quần
   ✓ CharacterBuilder VisualConfig & Strict Gender Rules > hỗ trợ đầy đủ các kiểu tóc đặc trưng theo giới tính
   ✓ CharacterBuilder VisualConfig & Strict Gender Rules > tóc nữ suôn dài gọn gàng 24px không chìa ra như bờm và cổ ăn sâu vào thân chống hở khe
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > Chỉ NAM mới có thể bị tuột quần dài (detachPants) và lộ quần đùi chấm bi
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NỮ KHÔNG BAO GIỜ bị mất quần/váy khi gọi detachPants (trả về null)
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > KHÁC và CUSTOM avatar không bao giờ bị mất quần khi gọi detachPants
   ✓ Phase 3d Gag Rules: Chỉ Nam mất quần, Nữ giữ váy, Khác giữ mũ > NỮ phản ứng với applySkirtGag giữ váy phấp phới và đổi pose holdSkirt
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > hỗ trợ đầy đủ 7 tư thế Pose API chuẩn hóa
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > hàm standalone setPose(person, pose, opts) hoạt động đúng hợp đồng CONTRACTS.md
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > chuyển động blend mượt mà và chân vẫn đạp khi bay lên (flail / dangle / ufo)
   ✓ Phase 3d Pose API: setPose và chuyển động mượt mà > nhân vật custom mascot (bò, mèo...) có biến thể rung lắc tương ứng trong các pose
   ✓ Phase 3d renderPortrait API > renderPortrait trả về Container chân dung chất lượng cao cho nhân vật chuẩn
   ✓ Phase 3d renderPortrait API > renderPortrait xử lý chính xác nhân vật custom avatar / preset
   ✓ Phase 3d renderPortrait API > renderPortraitDataUrl trả về SVG data URL hợp lệ
   ✓ Phase 3d NameBubble & captionsEnabled() Integration > ẩn bóng thoại khi text rỗng hoặc captionsEnabled() === false
   ✓ Phase 3c Presets & Layout Compatibility > hỗ trợ đầy đủ 5 nhân vật dựng sẵn (bò, mèo, thỏ, vịt, gấu) vẽ chuẩn token
   ✓ Phase 3c Presets & Layout Compatibility > tạo nhân vật custom avatar với viền sticker die-cut
   ✓ Phase 3c Presets & Layout Compatibility > NameBubble tự co chữ và cắt ngắn khi tên dài
   ✓ Phase 3d CrowdManager & scenePresence Integration > người có weight === 0 và showZeroWeightInScene === false bị ẩn hoàn toàn khỏi cảnh (hidden)
   ✓ Phase 3d CrowdManager & scenePresence Integration > người có weight === 0 và showZeroWeightInScene === true hiện làm người qua đường KHÔNG TÊN (passerby)
   ✓ Phase 3d Loại trừ triệt để Nhân vật ma & Kẹt góc (0,0) > người bị loại trong lượt chơi (syncEliminatedStatus) TUYỆT ĐỐI không bao giờ được render lại qua các frame
   ✓ Phase 3d Loại trừ triệt để Nhân vật ma & Kẹt góc (0,0) > vị trí nhân vật khởi tạo và cập nhật luôn hữu hạn, không bao giờ rơi về (0,0)
   ✓ Phase 3d Scene Invariants & resetAll() > checkSceneInvariants phát hiện chính xác vi phạm người chết render, vị trí NaN, kẹt góc, thoại lạ
   ✓ Phase 3d Scene Invariants & resetAll() > crowdManager.resetAll() và worldScene.resetAll() dọn dẹp sạch sẽ toàn diện, khôi phục tên và tư thế
   ✓ Phase 3d Tái hiện tự động 30 lượt liên tiếp (All 5 Modes, N = 1..15) > chạy 30 lượt liên tiếp qua toàn bộ các mode với N biến thiên 1..15, không có nhân vật ma, không vi phạm bất biến nào (1018ms)

 Test Files  1 passed (1)
      Tests  26 passed (26)
   Duration  2.24s
```

### Kết quả Kịch bản 30 Lượt Bốc Liên Tiếp:
- Đã chạy 30 lượt bốc liên tiếp qua toàn bộ 5 modes (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`).
- Quy mô nạn nhân $N$ biến thiên liên tục từ 1 đến 15.
- Chế độ xen kẽ: 15 lượt loại bỏ người trúng (`removeAfterPick = true`) và 15 lượt giữ nguyên pool (`removeAfterPick = false`).
- Pool chứa cả người có `weight = 0` và người có `weight > 0`.
- **Sau 30 lượt:**
  - Vi phạm bất biến cảnh: **Đúng 0 vi phạm (100% clean)**.
  - Số nhân vật ma (người chết vẫn render): **0 nhân vật**.
  - Số nhân vật kẹt tại góc màn hình `(0,0)`: **0 nhân vật**.
  - Số bong bóng thoại còn sót lại chuỗi `"???"` hoặc câu la hét cũ: **0 bong bóng**.

---

## 7. KẾT LUẬN & SẴN SÀNG MERGE

Agent `world` đã hoàn thành xuất sắc toàn bộ nhiệm vụ Phase 3d:
- Tìm đúng và sửa triệt để nguyên nhân gốc rễ của lỗi nhân vật lạ ở góc màn hình.
- Thiết lập hệ thống kiểm tra bất biến cảnh tự động mỗi frame và overlay cảnh báo trực quan.
- Tích hợp chuẩn xác `scenePresence` và phương thức `resetAll()`.
- Mã nguồn tuân thủ nghiêm ngặt ranh giới sở hữu, không phát sinh nợ kỹ thuật, sẵn sàng bàn giao cho các agent tiếp theo trong đợt tích hợp Phase 3d.
