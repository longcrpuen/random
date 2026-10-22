# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.X MASTER (4 HẠNG MỤC CHỐT HẠ: PHÓNG TO XE BÁNH MÌ QUE & CHỐNG TRÀN CHỮ 100%, THU NHỎ BỒ NÔNG + ĐƯA LAYER NGƯỜI ĐƯỢC CHỌN LÊN TRÊN CÙNG + KÉO CAO NỔI BẬT TRÊN BẦU TRỜI + CĂN ĐÚNG TÂM VIEWPORT THẬT KHI BỐC 1 NGƯỜI, VÀ THÊM OUTRO ĐÓNG CỔNG HƯ KHÔNG KÈM SẤM SÉT SOẸT SOẸT CHO MODE GẮP THÚ)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4X_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4X.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4X.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.X MASTER (4 HẠNG MỤC SỬA LỖI TRỰC QUAN TỪ 2 ẢNH CHỤP MÀN HÌNH: PHÓNG TO TIỆM BÁNH MÌ QUE VỪA KHÍT CHỮ KHÔNG TRÀN, THU NHỎ BỒ NÔNG + ĐƯA LAYER NGƯỜI ĐƯỢC CHỌN LÊN TRÊN + KÉO CAO NỔI BẬT + CĂN ĐÚNG TÂM MÀN HÌNH THẬT KHI BỐC 1 NGƯỜI, VÀ THÊM OUTRO ĐÓNG CỔNG SẤM SÉT SOẸT SOẸT CHO MODE GẮP THÚ — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4X_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4X.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4X.md` với bảng 4 hạng mục (`4X-01` đến `4X-04`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4X_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4X.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4X_SPEC_AND_PROMPT.md` cho cả 4 hạng mục:**
>
>    * **`4X-01` (`src/world/props.ts` — Sửa Tiệm Bánh Mì Que bị bé & tràn hết chữ `"BÁNH MÌ QUE"` ra ngoài bảng hiệu [Ảnh 1 `image_f627a4.png`]):**
>      + **Chẩn đoán chính xác nguyên nhân từ Ảnh 1 (`image_f627a4.png`)**:
>        1. Trong `createBanhMiCart()` (`src/world/props.ts`), kích thước tổng thể của xe bánh mì đang quá hẹp (`bodyG` chỉ rộng `60 * s`, bảng hiệu trắng chỉ rộng `48 * s` từ `-24 * s` đến `+24 * s`), trong khi đối tượng chữ `createSyncedPixiText('BÁNH MÌ QUE')` có bề rộng thực tế `~64px`! Hệ quả là chữ **`"B"`** ở đầu và chữ **`"E"`** ở cuối bị tràn hẳn ra ngoài khung bảng hiệu hồng, đè lên viền gỗ nâu!
>        2. Hơn nữa, 2 bánh xe đặt ở `wy = 24 * s` (bán kính `7.5 * s`, đỉnh bánh xe chạm `y = 16.5 * s`) đang nhô lên **đè lấp mất cạnh dưới của bảng hiệu và cắt vào chân chữ `"BÁNH MÌ QUE"`**!
>      + **Cách sửa bắt buộc trong `createBanhMiCart(scale = 1)` (`src/world/props.ts`)**:
>        1. **Phóng to kích thước Tiệm/Xe Bánh Mì Que rộng rãi, bề thế hơn (`~1.42x` chiều ngang)**:
>           - Mở rộng thân xe gỗ (`bodyG`) từ `60 * s` lên **`86 * s`** (`roundRect(-43 * s, -1 * s, 86 * s, 28 * s, 6 * s)`).
>           - Mở rộng tủ kính trưng bày (`cabinetG`) từ `56 * s` lên **`78 * s`** (`roundRect(-39 * s, -27 * s, 78 * s, 27 * s, 5 * s)`), bày **7 ổ bánh mì que vàng giòn** + hũ pate + 2 chai tương ớt/sốt bơ.
>           - Mở rộng mái bạt kẻ sọc Pháp–Việt (`canopyG`) lên **`topW = 34 * s`, `botW = 48 * s`** (rộng `96 * s`, chia 7 múi sọc Hồng–Kem cân đối).
>        2. **Mở rộng Bảng Hiệu `"BÁNH MÌ QUE"`, Hạ Thấp Bánh Xe & Tự Động Co Giãn Chữ (`Auto-Fit Sign Text`)**:
>           - Mở rộng khung bảng hiệu trung tâm lên **`74 * s × 16 * s`** (`roundRect(-37 * s, 3.0 * s, 74 * s, 16 * s, 5 * s)`), viền trong hồng đào `roundRect(-34.5 * s, 5.0 * s, 69 * s, 12 * s, 3.5 * s)`.
>           - Hạ tâm 2 bánh xe xuống **`wy = 27.5 * s`, `wx = ±25 * s`** để đỉnh bánh xe nằm hoàn toàn bên dưới đáy bảng hiệu, **tuyệt đối không đè lên bảng hiệu hay chữ**!
>           - Với dòng chữ `'BÁNH MÌ QUE'`: sau khi tạo bằng `createSyncedPixiText`, kiểm tra bề rộng thực tế `const maxAllowedTextW = 62 * s; if (signText.width > maxAllowedTextW) { const fitScale = maxAllowedTextW / signText.width; signText.scale.set(fitScale, fitScale); }` và đặt tại `(0, 11 * s)` để dòng chữ **`"BÁNH MÌ QUE"` nằm gọn 100% chính giữa lòng biển hiệu với khoảng thở 2 bên cực đẹp, không bao giờ tràn chữ!**
>
>    * **`4X-02` (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts`, `src/modes/claw/index.ts`, `src/modes/aura-dog/index.ts` — Mode Bồ Nông (`pelican`): Cho Bồ Nông bé lại 1 tí + Đưa Layer Người Được Chọn LÊN TRÊN CÙNG + Kéo CAO người được chọn lên khỏi đám đông + Sửa dứt điểm lỗi Bốc 1 Người bị lệch phải [Ảnh 2 `image_f62b06.jpg`]):**
>      + **Chẩn đoán chính xác 4 nguyên nhân từ Ảnh 2 (`image_f62b06.jpg`)**:
>        1. **Con Bồ Nông đang hơi quá khổ**: `BASE_PELICAN_SCALE = 1.25` làm phần thân và túi mỏ trắng của Bồ Nông choán gần hết vùng trời trung tâm.
>        2. **Không nhận ra ai được chọn, thấy mỗi bảng tên `"Kim Ngân"`**:
>           - Trong `image_f62b06.jpg`, thân của nhân vật `Kim Ngân` bị **chìm nghỉm hoàn toàn phía sau Đài `TOKT`, phía sau đám mây/vòng hồng của Bồ Nông và lẫn vào hàng người trên vỉa hè**!
>           - **Thủ phạm**:
>             + Thứ nhất, `slot.victim.root` vẫn đang nằm trong `charactersContainer` (layer dưới `modeContainer`, dưới `pelicanActor`, dưới `fartCloudGfx` và bị che bởi các hiệu ứng!).
>             + Thứ hai, độ cao treo người `hoverY = 345` quá thấp (nằm đúng vào dải độ cao `y = 290..380` của Đài `TOKT`, hàng cây anh đào và hàng người đi bộ phía trên vỉa hè), khiến nhân vật bị chìm vào đám đông!
>        3. **Khi bốc 1 người (`total === 1`), người được chọn (`Kim Ngân`) VẪN BỊ LỆCH PHẢI so với tâm màn hình thật**:
>           - Nhìn vào `image_f62b06.jpg`: Đài biểu tượng `TOKT` nằm ở chính giữa cửa sổ trình duyệt (`width * 0.5 ≈ 683px` trên màn hình `1366px`), nhưng `Kim Ngân` lại nằm lệch sang bên phải (`x ≈ 850..960`)!
>           - **Thủ phạm**: Trong `WorldScene`, `stage.bounds` đang giữ giá trị mặc định `{ xMin: 0, xMax: 1920 }`, nên `(stage.bounds.xMin + stage.bounds.xMax) * 0.5` vẫn trả về **`960`** thay vì lấy nửa chiều rộng thực tế của màn hình đang hiển thị (`window.innerWidth * 0.5` / `stage.toktMonument.root.x`)!
>      + **Cách sửa bắt buộc (Giải quyết triệt để cả 4 vấn đề)**:
>        1. **Cho Bồ Nông bé lại 1 tí vừa vặn, cân đối**:
>           - Giảm hằng số `BASE_PELICAN_SCALE` từ `1.25` xuống **`0.92`** (nhỏ gọn hơn ~26%, giữ cố định 1 kích cỡ `0.92` xuyên suốt mọi pha từ lúc xuất hiện, gắp người, đánh rắm đến lúc bay đi).
>        2. **Đưa Layer Người Được Chọn LÊN TRÊN CÙNG (`capturedVictimsFrontLayer.zIndex = 850000`)**:
>           - Trong `PelicanMode.run(ctx)`, tạo `const capturedVictimsFrontLayer = new Container(); capturedVictimsFrontLayer.zIndex = 850000;` gắn vào `ctx.container` (`ctx.container.sortableChildren = true`).
>           - Đặt thứ tự Layer bắt buộc:
>             + `fartCloudGfx.zIndex = 200` (Đám mây rắm nằm **PHÍA SAU** người được chọn!).
>             + `toktMathFartOverlay.container.zIndex = 250` (Hoa và ký hiệu toán của quả rắm nằm **PHÍA SAU** người được chọn!).
>             + `pelicanActor.root.zIndex = 300` (Con Bồ Nông cũng nằm ở layer **PHÍA SAU** người được chọn khi người đó đã bay lên trời!).
>             + `midAirWindRingGfx.zIndex = 840000` (Vòng đệm gió + Hào quang Spotlight làm nổi bật người được chọn).
>             + **`capturedVictimsFrontLayer.zIndex = 850000` (Chứa `slot.victim.root` — NẰM TRÊN CÙNG, đè lên trên cả Đài `TOKT`, cây cối, đám đông, mây rắm và Bồ Nông!)**. Ngay khi Bồ Nông gắp trúng `slot.victim`, lập tức `capturedVictimsFrontLayer.addChild(slot.victim.root)` để thấy rõ 100% toàn bộ đầu, mặt và cơ thể người được chọn! (Và trả `slot.victim.root` về `charactersContainer` trong khối `finally`).
>        3. **Kéo CAO người được chọn lên vùng trời thoáng đãng (`hoverY = 215` khi bốc 1 người, `210..245` khi bốc nhiều người) + Vẽ Hào Quang Nổi Bật Sau Lưng**:
>           - Trong `computePelicanMidAirHoverSlot()`:
>             + Nâng độ cao `hoverY` từ `345` lên **`hoverY = 215`** (khi `total === 1`) và **`hoverY = 215 + row * 85`** (khi `total > 1`). Ở độ cao `y = 215`, nhân vật nằm **cao hẳn lên trên bầu trời phía trên Đài `TOKT` và hàng cây**, kết hợp với 1 đĩa hào quang sáng màu kem vàng (`alpha = 0.35`) sau lưng nên nhìn vào nhận ra ngay lập tức ai đang được chọn!
>           - Ở Pha 2 (Đánh rắm): Cho Bồ Nông bay lên góc chếch phía trên bên trái `(x = centerX - 165, y = 92)` chĩa mông chéo xuống để cả con Bồ Nông lẫn tâm đám mây rắm đều lệch khỏi vị trí đứng của người được chọn và nằm ở layer phía sau (`zIndex = 200 < 850000`)!
>        4. **Căn Đúng CENTER Thực Tế Của Màn Hình (`getTrueViewportCenterX`) Khi Bốc 1 Người (Ở cả Bồ Nông, Gắp Thú & Cụ Chó)**:
>           - Viết hàm chuẩn `getTrueViewportCenterX(stage)` lấy chính xác tâm ngang thực tế của khung nhìn trình duyệt (ưu tiên `stage.toktMonument?.root?.x` hoặc `window.innerWidth * 0.5` / `app.screen.width * 0.5` thay vì `stage.bounds.xMax = 1920` giả lập):
>             ```ts
>             export function getTrueViewportCenterX(stage?: any): number {
>               // 1. Nếu trên cảnh có Đài TOKT (vốn được đặt tại width * 0.5 của backdrop thực tế):
>               const monumentX = stage?.toktMonument?.root?.x ?? stage?.backdrop?.toktMonument?.root?.x;
>               if (typeof monumentX === 'number' && monumentX > 100) {
>                 return Math.round(monumentX);
>               }
>               // 2. Lấy theo kích thước cửa sổ hiển thị thực tế của trình duyệt / Pixi Screen:
>               const screenW = stage?.app?.screen?.width ?? (typeof window !== 'undefined' ? window.innerWidth : 0);
>               if (typeof screenW === 'number' && screenW > 200) {
>                 return Math.round(screenW * 0.5);
>               }
>               const xMin = stage?.bounds?.xMin ?? 0;
>               const xMax = stage?.bounds?.xMax ?? 1920;
>               return Math.round((xMin + xMax) * 0.5);
>             }
>             ```
>           - Khi `total === 1` ở cả `PelicanMode` và `ClawMode`: đặt `hoverX = getTrueViewportCenterX(ctx.stage)`, khóa `bobX = 0`, `swingX = 0`, `slot.victim.built.root.x = 0`, đảm bảo người duy nhất được chọn cùng bảng tên nằm **chính giữa màn hình 100% (ngay trên trục dọc của Đài `TOKT`)**, tuyệt đối không bao giờ lệch phải nữa!
>
>    * **`4X-03` (`src/modes/claw/index.ts`, `src/audio/sound-effects.ts` — Mode Gắp Thú (`claw`): Thêm Pha Outro Đóng Cổng Hư Không Lại + Hiệu Ứng Sấm Sét "Soẹt Soẹt" Rạch Ngang Bầu Trời ở cuối màn):**
>      + **Yêu cầu từ người dùng**: *"thêm outtro cho mode gắp thú, đóng cổng lại, thêm tí soẹt soẹt sấm sét"*.
>      + **Thiết kế Pha Outro: `"VOID RIFT COLLAPSE & DIMENSIONAL LIGHTNING SLASH OUTRO"` (`runVoidClawOutroPhase`, `1150ms * dramaFactor`) ở cuối `ClawMode.run(ctx)`**:
>        - Ngay sau khi đội hình người được chọn đã treo trưng bày xong (`holdAfterAllAlignedMs`):
>          1. **Nhịp 1 (`0ms -> 520ms` — Thu Người & Ký Hiệu Toán Học Hút Ngược Vào Cổng)**:
>             - Các Càng Gắp rút nhanh từng nhân vật `slot.victim` chui ngược vào tâm Cổng Hư Không Đích (`y` rút từ `showcaseY` lên `exitPortalY`, `scale` thu từ `1.0 -> 0.0`, ẩn `WinnerNamePill` ngay khi chui vào cổng).
>             - Đồng thời 18 Ký hiệu Toán học / Vật thể Hư Không đang lơ lửng trên bầu trời bị hút xoáy ngược trở lại vào tâm Đại Cổng Hư Không Mẹ tại `(motherCenterX, motherCenterY)`.
>          2. **Nhịp 2 (`420ms -> 1150ms` — Đóng Sập Toàn Bộ Cổng Hư Không & Phóng Sấm Sét "Soẹt Soẹt" Rạch Không Gian)**:
>             - Toàn bộ các Cổng Con và Đại Cổng Mẹ khép sập lại (`openProgress` giảm mượt từ `1.0 -> 0.0`, ép dẹp thành một khe sáng ngang rồi đóng kín hẳn!).
>             - Phát âm thanh Sấm Sét Không Gian Soẹt Soẹt (`soundEffects.playVoidLightningSlashOutroSfx()`) + rung nhẹ camera `ctx.stage.camera?.shake?.(5, 260)`.
>             - Vẽ **8 Tia Sấm Sét Hư Không Zíc-Zắc ("Soẹt! Soẹt!") & Vết Chém Tia Chớp Chữ X (`drawVoidOutroLightningSlashes`)** màu Hồng Cánh Sen `#F72585`, Xanh Ngọc Điện `#98E4D6`, Vàng Kim `#FFE082` và Trắng Sáng `#FFF7F2` phóng soẹt ngang qua vị trí các cổng vừa đóng, lóe sáng rồi tắt dần cùng lớp làm tối nền (`ctx.backdrop.dim(0.68 * (1 - p))`) trước khi mở bảng Kết Quả!
>
>    * **`4X-04` (`test/phase4x-banhmi-pelican-layer-center-and-claw-outro.test.ts` — Bộ Unit Test Kiểm Chứng Toàn Diện Phase 4.X):**
>      + Viết bộ test kiểm chứng tự động cả 3 hạng mục trên và chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 4/4 hạng mục trong `docs/handoff/PROGRESS_PHASE_4X.md` đã được tích `[x]`.

---

## PHẦN 2: BẢNG CHẨN ĐOÁN GỐC RỄ 3 VẤN ĐỀ TỪ 2 ẢNH CHỤP MÀN HÌNH (`image_f627a4.png` & `image_f62b06.jpg`)

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ từ Ảnh chụp & Code | Giải pháp kỹ thuật triệt để trong Phase 4.X |
| :---: | :--- | :--- | :--- |
| **`4X-01`** | **Tiệm bánh mì que bé, tràn hết chữ rồi** (`image_f627a4.png`). | • Trong `image_f627a4.png`, xe bánh mì que chỉ rộng `60px`, bảng hiệu rộng `48px` nhưng chữ `"BÁNH MÌ QUE"` rộng `~64px` nên chữ `"B"` và `"E"` tràn ra ngoài khung.<br>• Hai bánh xe đặt cao (`y = 24`) đè lấp mất cạnh dưới của bảng hiệu. | • Mở rộng kích thước xe bánh mì que lên **`86px`** (`~1.43x`), bảng hiệu rộng **`74px`**, tủ kính rộng **`78px`** (bày 7 ổ bánh mì que).<br>• Hạ tâm bánh xe xuống `y = 27.5` (không chạm bảng hiệu) và thêm logic **tự động co chữ vừa khít lòng biển hiệu (`maxTextWidth = 62 * s`)** để chữ `"BÁNH MÌ QUE"` nằm gọn 100% trong khung. |
| **`4X-02`** | **Mode Bồ Nông (`pelican`)** (`image_f62b06.jpg`):<br>1. Cho con bồ nông bé lại 1 tí.<br>2. Đưa layer người được chọn lên trên.<br>3. Kéo cao người được chọn lên 1 đoạn nữa (hơi thấp, bị chìm, thấy mỗi tên).<br>4. Người được chọn vẫn bị lệch phải nếu bốc 1 người. | • `BASE_PELICAN_SCALE = 1.25` làm Bồ Nông hơi to.<br>• Trong `image_f62b06.jpg`, thân của `Kim Ngân` bị khuất sau Đài `TOKT` và mây rắm vì `victim.root` vẫn ở `charactersContainer` (layer thấp) và `hoverY = 345` nằm ngang tầm Đài `TOKT` & đám đông.<br>• `stage.bounds.xMax` mặc định là `1920` (tâm `960`), trong khi cửa sổ thực tế rộng `1366px` (Đài `TOKT` ở `683px`), làm `960` bị lệch hẳn sang phải! | • Giảm `BASE_PELICAN_SCALE` xuống **`0.92`**.<br>• Đưa người được chọn sang **`capturedVictimsFrontLayer` (`zIndex = 850000`)** nằm **TRÊN** Bồ Nông, mây rắm, Đài `TOKT` và toàn bộ đám đông.<br>• Kéo cao vị trí lơ lửng lên **`hoverY = 215`** (trên bầu trời thoáng) kèm hào quang sáng sau lưng.<br>• Dùng `getTrueViewportCenterX(stage)` lấy đúng tâm cửa sổ thực tế (`window.innerWidth * 0.5` / `toktMonument.x`) để khi bốc 1 người luôn nằm chính giữa màn hình 100%! |
| **`4X-03`** | **Thêm Outro cho Mode Gắp Thú (`claw`)**: Đóng cổng lại, thêm tí soẹt soẹt sấm sét. | • Cuối `ClawMode.run()` hiện đang dừng ở trạng thái cổng vẫn mở rồi nhảy thẳng sang bảng kết quả, thiếu màn đóng cổng kết thúc. | • Thêm pha **`runVoidClawOutroPhase` (`1150ms`)**: Rút nhân vật và các ký hiệu toán học chui vào cổng $\rightarrow$ Các cổng con và Đại Cổng Mẹ khép sập lại (`openProgress: 1 -> 0`) $\rightarrow$ Phóng **8 tia sấm sét Hư Không soẹt soẹt (`drawVoidOutroLightningSlashes` + SFX tia sét)** rạch ngang bầu trời rồi mới hiện kết quả! |

---

## PHẦN 3: CODE MẪU SỬA LỖI CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.X)

### 3.1. Code mẫu `4X-01`: Phóng To Tiệm Bánh Mì Que & Căn Chữ `"BÁNH MÌ QUE"` Nằm Gọn 100% Trong Bảng Hiệu (`src/world/props.ts`)

```typescript
// Trong src/world/props.ts — Thay thế hàm createBanhMiCart(scale = 1):
export function createBanhMiCart(scale = 1): Container {
  const c = new Container();
  // Phóng nhẹ tỷ lệ tổng thể và mở rộng chiều ngang để Tiệm Bánh Mì Que bề thế, rõ nét trên vỉa hè:
  const s = scale * 1.12;
  const outer = StyleKit.getOuterStrokeOptions(130 * s);
  const inner = StyleKit.getInnerStrokeOptions(130 * s);

  // 1. Bóng đổ mặt đất dưới gầm xe:
  const shadowG = new Graphics();
  shadowG
    .ellipse(0, 35 * s, 48 * s, 8 * s)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.20 });
  c.addChild(shadowG);

  // 2. Hai cột chống mái hiên ở 2 góc tủ (rộng 78*s) & Tay đẩy gỗ bên hông trái:
  const polesG = new Graphics();
  polesG
    .roundRect(-38 * s, -52 * s, 4.0 * s, 54 * s, 1.5 * s)
    .roundRect(34 * s, -52 * s, 4.0 * s, 54 * s, 1.5 * s)
    .fill(0xFFF0EA)
    .stroke(inner);
  // Tay đẩy xe bằng gỗ bên trái:
  polesG
    .roundRect(-51 * s, -1 * s, 10 * s, 4.8 * s, 2.2 * s)
    .fill(0xC87D55)
    .stroke(inner);
  c.addChild(polesG);

  // 3. Tủ Kính Trưng Bày Rộng Rãi (rộng 78*s: từ -39*s đến +39*s, cao 26*s):
  const cabinetG = new Graphics();
  cabinetG
    .roundRect(-39 * s, -26 * s, 78 * s, 26 * s, 5 * s)
    .fill({ color: 0xFFF7F2, alpha: 0.94 })
    .stroke(outer);
  cabinetG
    .roundRect(-35.5 * s, -23 * s, 71 * s, 20 * s, 3.5 * s)
    .fill({ color: 0xE8F8F5, alpha: 0.78 });

  // Kệ ngang giữa tủ kính:
  cabinetG
    .moveTo(-35 * s, -10 * s)
    .lineTo(35 * s, -10 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.8 * s, alpha: 0.65 });

  // 6 Ổ Bánh Mì Que thon dài vàng giòn có khía chéo trắng kem:
  const baguetteX = [-30, -21, -12, -3, 6, 15];
  for (const bx of baguetteX) {
    cabinetG
      .roundRect(bx * s, -21.5 * s, 5.8 * s, 10.5 * s, 2.8 * s)
      .fill(0xFFB703)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
    cabinetG
      .moveTo((bx + 1.3) * s, -18 * s)
      .lineTo((bx + 4.4) * s, -16.2 * s)
      .moveTo((bx + 1.3) * s, -14.5 * s)
      .lineTo((bx + 4.4) * s, -12.8 * s)
      .stroke({ color: 0xFFF7F2, width: 1.1 * s, cap: 'round' });
  }

  // Chai tương ớt Hải Phòng đỏ (#FF758F) & Chai sốt bơ vàng (#FFE082) bên phải tủ:
  cabinetG
    .roundRect(23 * s, -19.5 * s, 5.2 * s, 8.8 * s, 1.6 * s)
    .fill(0xFF758F)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(29.2 * s, -18.5 * s, 4.8 * s, 7.8 * s, 1.6 * s)
    .fill(0xFFE082)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Ngăn dưới: Khay pate Hải Phòng & Xấp túi giấy xi-măng:
  cabinetG
    .roundRect(-31 * s, -8 * s, 20 * s, 5.5 * s, 2 * s)
    .fill(0xD8B4E2)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(6 * s, -8.2 * s, 24 * s, 5.8 * s, 1.8 * s)
    .fill(0xFFE6DD)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Vệt phản quang mặt kính:
  cabinetG
    .moveTo(-29 * s, -21 * s)
    .lineTo(-21 * s, -4 * s)
    .moveTo(-22 * s, -21 * s)
    .lineTo(-16 * s, -8 * s)
    .stroke({ color: 0xFFFFFF, width: 1.8 * s, alpha: 0.78, cap: 'round' });
  c.addChild(cabinetG);

  // 4. Thân Xe Ốp Gỗ Rộng 86*s & Bảng Hiệu "BÁNH MÌ QUE" Rộng Rãi Không Bao Giờ Tràn Chữ:
  const bodyG = new Graphics();
  bodyG
    .roundRect(-43 * s, -1 * s, 86 * s, 27 * s, 6 * s)
    .fill(0xC87D55)
    .stroke(outer);

  // Nẹp mặt bàn xe màu vàng bơ (#FFE082):
  bodyG
    .roundRect(-44.5 * s, -3 * s, 89 * s, 4.8 * s, 2.4 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  // Bảng hiệu trung tâm mở rộng 74*s x 16*s (từ x = -37*s đến +37*s, y = 2.8*s đến 18.8*s):
  bodyG
    .roundRect(-37 * s, 2.8 * s, 74 * s, 16 * s, 5 * s)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.0 * s });
  bodyG
    .roundRect(-34.8 * s, 4.6 * s, 69.6 * s, 12.4 * s, 3.5 * s)
    .stroke({ color: WORLD_COLORS.accentPink, width: 1.5 * s });
  c.addChild(bodyG);

  // [4X-01 FIX]: Chữ "BÁNH MÌ QUE" tự động căn vừa khít 100% bên trong lòng bảng hiệu (maxTextW = 63*s),
  // TUYỆT ĐỐI KHÔNG BAO GIỜ TRÀN CHỮ RA VIỀN!
  try {
    const signText = createSyncedPixiText('BÁNH MÌ QUE', {
      fontSize: Math.max(9, Math.round(9.2 * s)),
      fontWeight: '800',
      fill: WORLD_COLORS.strokePlum,
      padding: 4,
    });
    signText.anchor.set(0.5, 0.5);
    const maxAllowedTextWidth = 63 * s;
    if (signText.width > maxAllowedTextWidth && signText.width > 0) {
      const fitRatio = maxAllowedTextWidth / signText.width;
      signText.scale.set(fitRatio, fitRatio);
    }
    signText.position.set(0, 10.8 * s);
    c.addChild(signText);
  } catch {
    // headless fallback
  }

  // 5. Mái Bạt Kẻ Sọc 7 Múi Có Diềm Lượn Sóng Rộng Rãi (topW = 34*s, botW = 48*s):
  const canopyG = new Graphics();
  const topW = 34 * s;
  const botW = 48 * s;
  const roofTopY = -60 * s;
  const roofBotY = -45 * s;
  const stripes = 7;

  for (let i = 0; i < stripes; i++) {
    const t0 = i / stripes;
    const t1 = (i + 1) / stripes;
    const tx0 = -topW + (topW * 2) * t0;
    const tx1 = -topW + (topW * 2) * t1;
    const bx0 = -botW + (botW * 2) * t0;
    const bx1 = -botW + (botW * 2) * t1;
    const stripeColor = i % 2 === 0 ? WORLD_COLORS.accentPink : WORLD_COLORS.bgCream;

    canopyG
      .moveTo(tx0, roofTopY)
      .lineTo(tx1, roofTopY)
      .lineTo(bx1, roofBotY)
      .lineTo(bx0, roofBotY)
      .closePath()
      .fill(stripeColor)
      .stroke(inner);

    const midBx = (bx0 + bx1) * 0.5;
    const scallopR = (bx1 - bx0) * 0.5;
    canopyG
      .arc(midBx, roofBotY, scallopR, 0, Math.PI, false)
      .fill(stripeColor)
      .stroke(inner);
  }

  canopyG
    .moveTo(-topW, roofTopY)
    .lineTo(topW, roofTopY)
    .lineTo(botW, roofBotY)
    .lineTo(-botW, roofBotY)
    .closePath()
    .stroke(outer);
  canopyG
    .roundRect(-20 * s, roofTopY - 3.8 * s, 40 * s, 4.2 * s, 2 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  c.addChild(canopyG);

  // 6. Hai Bánh Xe Nan Hoa Cổ Điển (Hạ tâm xuống wy = 27.5*s để KHÔNG đè lên đáy bảng hiệu!):
  const wheelsG = new Graphics();
  for (const wx of [-25 * s, 25 * s]) {
    const wy = 27.5 * s;
    const wr = 7.8 * s;
    wheelsG.circle(wx, wy, wr).fill(WORLD_COLORS.strokePlum).stroke(outer);
    wheelsG.circle(wx, wy, wr * 0.64).fill(WORLD_COLORS.butter).stroke(inner);
    wheelsG
      .moveTo(wx - wr * 0.55, wy).lineTo(wx + wr * 0.55, wy)
      .moveTo(wx, wy - wr * 0.55).lineTo(wx, wy + wr * 0.55)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
    wheelsG.circle(wx, wy, 2.2 * s).fill(WORLD_COLORS.accentPink);
  }
  c.addChild(wheelsG);

  return c;
}
```

---

### 3.2. Code mẫu `4X-02`: Mode Bồ Nông (`pelican`) — Thu Nhỏ Bồ Nông (`BASE_PELICAN_SCALE = 0.92`), Đưa Layer Người Được Chọn Lên Trên Cùng (`zIndex = 850000`), Kéo Cao Lên Bầu Trời (`hoverY = 215`) & Căn Đúng Tâm Khung Nhìn Thực Tế Khi Bốc 1 Người (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts`, `src/modes/claw/index.ts`)

```typescript
// 1. Trong src/modes/pelican/index.ts & src/modes/pelican/pelican-actor.ts:
// [4X-02A]: Giảm kích cỡ Bồ Nông xuống 0.92 vừa vặn, không choán hết bầu trời như ở ảnh image_f62b06.jpg:
export const BASE_PELICAN_SCALE = 0.92;

export function setPelicanUnifiedScale(
  pelicanActor: PelicanActor,
  stretchX = 1.0,
  stretchY = 1.0,
  facingDir: 1 | -1 = 1
): void {
  pelicanActor.root.scale.set(
    facingDir * BASE_PELICAN_SCALE * stretchX,
    BASE_PELICAN_SCALE * stretchY
  );
}
```

```typescript
// 2. HÀM LẤY TÂM NGANG THỰC TẾ CỦA KHUNG NHÌN TRÌNH DUYỆT (Dùng chung cho Bồ Nông, Gắp Thú, Cụ Chó):
// Giải quyết triệt để lỗi ở ảnh `image_f62b06.jpg` khi `stage.bounds.xMax` mặc định là `1920` (tâm 960)
// nhưng màn hình thực tế là `1366px` (tâm thật là 683px, ngay vị trí Đài TOKT), làm khi bốc 1 người bị lệch phải!
export function getTrueViewportCenterX(stage?: any): number {
  // Ưu tiên 1: Nếu trên cảnh có Đài biểu tượng TOKT (luôn đặt tại chính giữa backdrop thực tế):
  const monumentX =
    stage?.toktMonument?.root?.x ??
    stage?.backdrop?.toktMonument?.root?.x;
  if (typeof monumentX === 'number' && monumentX > 100) {
    return Math.round(monumentX);
  }

  // Ưu tiên 2: Lấy theo chiều rộng màn hình Pixi Application hoặc window.innerWidth thực tế:
  const appScreenW = stage?.app?.screen?.width;
  if (typeof appScreenW === 'number' && appScreenW > 200) {
    return Math.round(appScreenW * 0.5);
  }
  if (typeof window !== 'undefined' && window.innerWidth > 200) {
    return Math.round(window.innerWidth * 0.5);
  }

  // Dự phòng cuối cùng mới dùng stage.bounds:
  const xMin = stage?.bounds?.xMin ?? 0;
  const xMax = stage?.bounds?.xMax ?? 1920;
  return Math.round((xMin + xMax) * 0.5);
}

export function getTrueViewportWidth(stage?: any): number {
  return getTrueViewportCenterX(stage) * 2;
}
```

```typescript
// 3. Trong src/modes/pelican/index.ts — Sửa computePelicanMidAirHoverSlot():
// - Kéo CAO người được chọn lên vùng trời thoáng đãng (`hoverY = 215` thay vì `345` bị chìm vào Đài TOKT & đám đông!).
// - Căn đúng `exactCenterX = getTrueViewportCenterX(stage)` khi bốc 1 người (`total === 1`)!
export function computePelicanMidAirHoverSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
  stageRef?: any
): { hoverX: number; hoverY: number } {
  const exactCenterX = getTrueViewportCenterX(stageRef ?? { bounds: stageBounds });
  const viewportW = exactCenterX * 2;

  if (total <= 1) {
    // [4X-02 FIX]: Khi bốc 1 người: Nằm CHÍNH GIỮA MÀN HÌNH THẬT (exactCenterX)
    // và kéo CAO lên bầu trời tại y = 215 (cao hẳn lên trên Đài TOKT và hàng cây để nổi bật 100%!)
    return { hoverX: exactCenterX, hoverY: 215 };
  }

  const safeMargin = Math.max(160, Math.round(viewportW * 0.14));
  const usableW = Math.max(400, viewportW - safeMargin * 2);
  const maxCols = 5;
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(290, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  const startX = exactCenterX - rowW * 0.5;

  const hoverX = itemsInRow === 1 ? exactCenterX : Math.round(startX + col * spacingX);
  // Kéo cao hàng người lên vùng trời y = 210..285 (cao hơn hẳn đám đông dưới vỉa hè!):
  const hoverY = 210 + row * 78 + (col % 2 === 0 ? -8 : 8);
  return { hoverX, hoverY };
}
```

```typescript
// 4. Trong PelicanMode.run(ctx) (src/modes/pelican/index.ts):
// A. TẠO LAYER TRÊN CÙNG CHO NGƯỜI ĐƯỢC CHỌN (`capturedVictimsFrontLayer.zIndex = 850000`):
//    Đảm bảo người được chọn NẰM TRÊN cả Đài TOKT, hàng cây, đám đông, đám mây rắm VÀ con Bồ Nông!
ctx.container.sortableChildren = true;

const fartCloudGfx = new Graphics();
fartCloudGfx.zIndex = 200; // Nằm PHÍA SAU người được chọn!

const toktMathFartOverlay = new PelicanToktMathFartOverlay();
toktMathFartOverlay.container.zIndex = 250; // Nằm PHÍA SAU người được chọn!

pelicanActor.root.zIndex = 300; // Bồ Nông nằm PHÍA SAU người được chọn khi người đó đã lơ lửng trên cao!

const midAirWindRingGfx = new Graphics();
midAirWindRingGfx.zIndex = 840000; // Đĩa hào quang & đệm gió xoáy ngay dưới chân người được chọn

const capturedVictimsFrontLayer = new Container();
capturedVictimsFrontLayer.label = 'pelicanCapturedVictimsFrontLayer';
capturedVictimsFrontLayer.zIndex = 850000; // LAYER CAO NHẤT — Không gì che được người được chọn!

ctx.container.addChild(
  fartCloudGfx,
  toktMathFartOverlay.container,
  pelicanActor.root,
  midAirWindRingGfx,
  capturedVictimsFrontLayer
);
ctx.container.sortChildren();

// B. Ngay khi Bồ Nông gắp trúng `slot.victim` (`!slot.snatched`):
slot.snatched = true;
slot.victim.markCapturedByMode(true);
slot.victim.floatOffsetY = 0;
if (slot.victim.built?.root) {
  slot.victim.built.root.x = 0; // Xóa sạch mọi độ lệch ngang nội bộ!
  slot.victim.built.root.y = 0;
}
// CHUYỂN NGAY NGƯỜI ĐƯỢC CHỌN LÊN LAYER TRÊN CÙNG (capturedVictimsFrontLayer, zIndex = 850000):
if (slot.victim.root.parent !== capturedVictimsFrontLayer) {
  capturedVictimsFrontLayer.addChild(slot.victim.root);
}
slot.victim.root.visible = true;
slot.victim.root.alpha = 1;
slot.victim.root.scale.set(1, 1);
slot.victim.revealAsCapturedWinner();
stage.showWinnerNamePill(slot.victim);

// C. Vẽ Hào Quang Nổi Bật (Spotlight Halo + Wind Cushion) phía sau lưng mỗi người đang lơ lửng trên trời
//    để nhìn vào thấy ngay nhân vật đang tỏa sáng giữa bầu trời:
const isSinglePick = slots.length === 1;
const hoverBobX = isSinglePick ? 0 : Math.cos(elapsedSec * 3.8 + i) * 4; // Khi bốc 1 người: bobX = 0 để đứng đúng Center 100%!
const hoverBobY = tossT >= 1 ? Math.sin(elapsedSec * 5.2 + i) * 7 : 0;

// Vẽ vầng hào quang tròn sáng rõ phía sau lưng người được chọn (trên midAirWindRingGfx zIndex = 840000):
midAirWindRingGfx
  .circle(curX, curY - 12, 38)
  .fill({ color: 0xFFE082, alpha: 0.28 })
  .stroke({ color: 0xFF8FAB, width: 2.2, alpha: 0.75 });
midAirWindRingGfx
  .ellipse(curX, curY + 46, 30, 9.5)
  .fill({ color: 0x98E4D6, alpha: 0.35 })
  .stroke({ color: 0x98E4D6, width: 2.8, alpha: 0.9 });

// D. Ở Pha 2 (Đánh rắm): Đặt vị trí Bồ Nông ở chếch phía trên bên trái `(centerX - 150, 92)`
//    để thân Bồ Nông không trùng vào vị trí `(centerX, 215)` của người được chọn,
//    và đám mây rắm (`zIndex = 200`) bung tỏa ở phía sau lưng làm nền cực ngầu mà không che mất mặt người!
```

*(Lưu ý: Trong khối `finally` của `PelicanMode.run(ctx)`, nhớ chuyển toàn bộ `slot.victim.root` từ `capturedVictimsFrontLayer` về lại `stage.charactersContainer` trước khi hủy `capturedVictimsFrontLayer`! Đồng thời áp dụng `getTrueViewportCenterX(ctx.stage)` cho cả `ClawMode` để Đại Cổng Mẹ và khi bốc 1 người ở Gắp Thú cũng căn đúng chính giữa màn hình thật!)*

---

### 3.3. Code mẫu `4X-03`: Mode Gắp Thú (`claw`) — Thêm Pha Outro Đóng Cổng Hư Không Lại + Sấm Sét "Soẹt Soẹt" Rạch Ngang Bầu Trời (`src/modes/claw/index.ts`, `src/audio/sound-effects.ts`)

```typescript
// 1. Trong src/audio/sound-effects.ts — Thêm hàm phát âm thanh Sấm Sét Hư Không "Soẹt Soẹt" khi đóng cổng (Outro):
/**
 * 4X-03: Âm thanh Sấm Sét Hư Không "Soẹt! Soẹt!" & Đóng Sập Cổng Không Gian ở Outro Mode Gắp Thú
 */
public playVoidPortalCollapseLightningSfx(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 3 Nhịp tia sét "Soẹt - Soẹt - Rầm" (Electric Arc Slash + Sub-Bass Rift Slam):
  const slashOffsets = [0.0, 0.22, 0.46];
  slashOffsets.forEach((offset, idx) => {
    const t0 = now + offset;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = idx === 2 ? 'triangle' : 'sawtooth';
    const startFreq = idx === 2 ? 320 : 980 + idx * 240;
    const endFreq = idx === 2 ? 58 : 180;
    osc.frequency.setValueAtTime(startFreq, t0);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + 0.19);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(idx === 2 ? 280 : 1250, t0);
    filter.Q.setValueAtTime(1.8, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.075, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.21);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + 0.22);
  });
}
```

```typescript
// 2. Trong src/modes/claw/index.ts — Hàm vẽ Sấm Sét "Soẹt Soẹt" & Chạy Pha Outro Đóng Cổng Hư Không:

/**
 * 4X-03: Vẽ hiệu ứng Sấm Sét Hư Không "Soẹt Soẹt" (Jagged Void Lightning Bolts & Dimensional X-Slashes)
 * phóng ra từ tâm Đại Cổng Mẹ và các Cổng Con khi đóng sập cổng ở Outro!
 */
export function drawVoidOutroLightningSlashes(
  gfx: Graphics,
  motherCenterX: number,
  motherCenterY: number,
  portalPositions: Array<{ x: number; y: number }>,
  outroProgress: number, // 0 -> 1
  elapsedSec: number
): void {
  gfx.clear();
  if (outroProgress <= 0.02 || outroProgress >= 0.99) return;

  const fade = Math.sin(outroProgress * Math.PI);
  const boltColors = [0xF72585, 0x98E4D6, 0xFFE082, 0xFFF7F2, 0xD8B4E2];

  // A. 8 Tia Sấm Sét Zíc-Zắc ("Soẹt! Soẹt!") phóng tỏa từ tâm Đại Cổng Mẹ rạch ngang bầu trời:
  const numBolts = 8;
  for (let b = 0; b < numBolts; b++) {
    // Cho các tia sét nhấp nháy soẹt soẹt sống động:
    const activeWave = Math.sin(elapsedSec * 38 + b * 2.1);
    if (activeWave < -0.35) continue;

    const baseAngle = (b / numBolts) * Math.PI * 2 + outroProgress * 1.4;
    const maxLen = (140 + (b % 3) * 95) * (0.4 + Math.sin(outroProgress * Math.PI) * 0.9);
    const col = boltColors[b % boltColors.length]!;

    let lx = motherCenterX;
    let ly = motherCenterY;
    gfx.moveTo(lx, ly);

    const segments = 6;
    for (let s = 1; s <= segments; s++) {
      const ratio = s / segments;
      const dist = maxLen * ratio;
      const perpAngle = baseAngle + Math.PI * 0.5;
      const zag = (s === segments ? 0 : Math.sin(elapsedSec * 55 + b * 11 + s * 17) * 24);
      lx = motherCenterX + Math.cos(baseAngle) * dist + Math.cos(perpAngle) * zag;
      ly = motherCenterY + Math.sin(baseAngle) * (dist * 0.52) + Math.sin(perpAngle) * zag * 0.6;
      gfx.lineTo(lx, ly);
    }

    // Lõi tia sét trắng sáng + Viền hào quang điện tím/xanh ngọc:
    gfx.stroke({
      color: col,
      width: 4.2 * fade,
      alpha: 0.92 * fade,
      cap: 'round',
      join: 'round',
    });
  }

  // B. Vết Chém Tia Chớp Ngang ("Dimensional Seal Slash") khi cổng khép sập ở nửa sau Outro (outroProgress >= 0.35):
  if (outroProgress >= 0.35) {
    const slashP = (outroProgress - 0.35) / 0.65; // 0 -> 1
    const slashHalfW = 280 * Math.sin(slashP * Math.PI);
    const slashH = Math.max(1.5, 14 * (1 - slashP));

    // Vệt chém ánh sáng ngang qua Đại Cổng Mẹ:
    gfx.moveTo(motherCenterX - slashHalfW, motherCenterY)
      .lineTo(motherCenterX, motherCenterY - slashH)
      .lineTo(motherCenterX + slashHalfW, motherCenterY)
      .lineTo(motherCenterX, motherCenterY + slashH)
      .closePath()
      .fill({ color: 0xFFF7F2, alpha: 0.95 * (1 - slashP) })
      .stroke({ color: 0xF72585, width: 3.0 * (1 - slashP) });

    // Tia sét nhỏ soẹt qua từng Cổng Con khi đóng lại:
    for (let i = 0; i < portalPositions.length; i++) {
      const pt = portalPositions[i]!;
      const subW = 95 * Math.sin(slashP * Math.PI);
      gfx.moveTo(pt.x - subW, pt.y - 6)
        .lineTo(pt.x - subW * 0.3, pt.y + 8)
        .lineTo(pt.x + subW * 0.3, pt.y - 8)
        .lineTo(pt.x + subW, pt.y + 5)
        .stroke({
          color: i % 2 === 0 ? 0x98E4D6 : 0xFFE082,
          width: 3.4 * (1 - slashP),
          alpha: 0.9 * (1 - slashP),
          cap: 'round',
          join: 'round',
        });
    }
  }
}
```

```typescript
// 3. Gọi Pha Outro ở cuối ClawMode.run(ctx) (src/modes/claw/index.ts):
// Ngay sau khi kết thúc bước giữ đội hình đã căn chỉnh (holdAfterAllAlignedMs):

const outroDurationMs = Math.round(1150 * dramaFactor);
const outroLightningGfx = new Graphics();
outroLightningGfx.zIndex = 960000; // Nổi rõ trên cùng khi đóng cổng!
ctx.container.addChild(outroLightningGfx);

soundEffects.playVoidPortalCollapseLightningSfx?.();
ctx.audio.play('ufo_leave');
ctx.stage.camera?.shake?.(5, 260);

const motherCenterX = getTrueViewportCenterX(ctx.stage);
const motherCenterY = 150;
const exitPortalCoords = portalSlots.map((s) => ({ x: s.showcaseX, y: s.exitPortalY }));

await runSafeAnimationPhase(outroDurationMs, (elapsedMs, elapsedSec) => {
  const p = Math.min(1, elapsedMs / Math.max(1, outroDurationMs));

  // 1. Nửa đầu Outro (p: 0 -> 0.55): Rút toàn bộ người đang treo & các ký hiệu toán học chui tọt vào trong Cổng!
  const retractT = Math.min(1, p / 0.55);
  const retractEase = retractT * retractT;

  for (let i = 0; i < portalSlots.length; i++) {
    const slot = portalSlots[i]!;
    const curY = slot.showcaseY + (slot.exitPortalY - slot.showcaseY) * retractEase;
    const shrink = Math.max(0, 1 - retractEase);

    slot.victim.x = slot.showcaseX;
    slot.victim.y = curY;
    slot.victim.root.x = slot.showcaseX;
    slot.victim.root.y = curY;
    slot.victim.root.scale.set(shrink, shrink);
    slot.actor.setPosition(slot.showcaseX, curY - 24 * shrink);

    if (retractT >= 0.45) {
      ctx.stage.hideWinnerNamePill(slot.victim.id);
    } else {
      ctx.stage.syncWinnerNamePillPosition(slot.victim);
    }
    if (retractT >= 0.98) {
      slot.victim.root.visible = false;
    }
  }

  // 2. Nửa sau Outro (p: 0.30 -> 1.0): Đóng sập toàn bộ các Cổng Con và Đại Cổng Mẹ (openScale: 1 -> 0):
  const collapseT = Math.max(0, Math.min(1, (p - 0.30) / 0.70));
  const openRemain = Math.max(0, 1 - collapseT);

  // Thu nhỏ & đóng Đại Cổng Mẹ + hút các ký hiệu toán học về tâm cổng:
  voidIntroCtrl.collapseAndCloseMotherPortal(elapsedSec, openRemain);

  // Thu nhỏ & đóng từng Cổng Con:
  for (const slot of portalSlots) {
    slot.actor.setPortalOpenProgress?.(openRemain);
    slot.actor.root.alpha = openRemain;
  }

  // 3. Vẽ hiệu ứng Sấm Sét Hư Không "Soẹt Soẹt" rạch ngang các cổng đang đóng:
  drawVoidOutroLightningSlashes(
    outroLightningGfx,
    motherCenterX,
    motherCenterY,
    exitPortalCoords,
    p,
    elapsedSec
  );

  // Làm sáng dần bầu trời trở lại:
  ctx.backdrop.dim(0.68 * (1 - collapseT));
}, ctx.abortSignal);

outroLightningGfx.destroy();
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4X.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.X MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4X.md` | Đặc tả gốc: `docs/phases/PHASE_4X_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4X-01** | Sửa **Tiệm Bánh Mì Que** (`createBanhMiCart` trong `src/world/props.ts` — Ảnh 1 `image_f627a4.png`): Phóng to chiều ngang xe lên `86px`, bảng hiệu rộng `74px`, hạ bánh xe xuống `wy = 27.5` không đè bảng hiệu, và tự động co chữ `"BÁNH MÌ QUE"` vừa khít 100% lòng biển hiệu không tràn chữ | `design-taste-frontend`, `impeccable` | [ ] | `src/world/props.ts` | Tiệm bánh mì que to rõ, chữ `"BÁNH MÌ QUE"` nằm gọn đẹp chính giữa biển hiệu, 0 tràn chữ |
| **4X-02** | Mode Bồ Nông (`pelican` — Ảnh 2 `image_f62b06.jpg`): Thu nhỏ Bồ Nông (`BASE_PELICAN_SCALE = 0.92`) + Đưa người được chọn lên Layer trên cùng (`capturedVictimsFrontLayer.zIndex = 850000`) + Kéo cao lên bầu trời (`hoverY = 215`) kèm hào quang sáng + Căn đúng tâm màn hình thực tế (`getTrueViewportCenterX`) khi bốc 1 người | `impeccable`, `animate`, `review-animations` | [ ] | `src/modes/pelican/index.ts`, `pelican-actor.ts`, `src/modes/claw/index.ts` | Bồ nông vừa vặn; người được chọn nổi cao rõ nét trên cùng không bị chìm; bốc 1 người nằm chính giữa 100% |
| **4X-03** | Mode Gắp Thú (`claw`): Thêm **Pha Outro Đóng Cổng Hư Không (`1150ms`)** — rút người & ký hiệu toán vào cổng, khép sập toàn bộ cổng con + Đại Cổng Mẹ và phóng **8 tia sấm sét Hư Không soẹt soẹt (`drawVoidOutroLightningSlashes` + SFX)** trước khi hiện kết quả | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `src/modes/claw/index.ts`, `src/audio/sound-effects.ts` | Cuối màn Gắp Thú thu người vào cổng, đóng sập cổng kèm sấm sét soẹt soẹt cực ngầu rồi mới hiện kết quả |
| **4X-04** | Viết bộ Unit Test kiểm định tự động Phase 4.X (`test/phase4x-banhmi-pelican-layer-center-and-claw-outro.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4x-banhmi-pelican-layer-center-and-claw-outro.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
