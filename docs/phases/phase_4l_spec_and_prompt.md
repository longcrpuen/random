# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.L MASTER (15 HẠNG MỤC: ĐÀI TOKT MÀU DỊU + BIỂU TƯỢNG Σ LOGO MFE NEU, RULE KHÁC MÀU TÓC-ÁO-QUẦN, XÓA CHỮ U NGƯỢC TRÊN ĐẦU CHÓ, ĐẨY CÂY SANG BÊN KIA ĐƯỜNG DƯỚI XE BUÝT & ĐỒNG BỘ LÀM TỐI NỀN CHO ĐẠO CỤ, ĐỒNG BỘ SỐ NGƯỜI BỐC, HIỆN TÊN/HIỆU ỨNG UFO TUẦN TỰ TỪNG NGƯỜI, MỞ CỔNG MÁY GẮP LẦN LƯỢT, BỒ NÔNG HIỆN TÊN DẦN DẦN KHI ĐỚP, BẢNG THỐNG KÊ BỐC CHUYÊN SÂU & SỬA THANH KÉO SETTING + DROPDOWN + NÚT BỐC TRÌNH CHIẾU)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4L_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4L.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4L.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.L MASTER (15 HẠNG MỤC SỬA LỖI & NÂNG CẤP TỪ 5 ẢNH CHỤP MÀN HÌNH — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4L_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4L.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4L.md` với bảng 15 hạng mục (`4L-01` đến `4L-15`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4L_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4L.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4L_SPEC_AND_PROMPT.md` cho cả 15 hạng mục:**
>    * **`4L-01` (`src/world/tokt-monument.ts` — Thiết kế lại Đài Biểu Tượng `TOKT` ở Background [Ảnh 1 `image_cbd725.png` & Ảnh 2 `image_cc2d38.jpg`]):**
>      + **Đổi màu chữ `T O K T` sang tông Pastel dịu mắt (Không dùng màu vàng chói!)**: Mặt chính của 4 chữ cái `T - O - K - T` tô màu **Hồng Kem Sương Mai (`0xFFF0EA`) / Xanh Bạc Hà Dịu (`0x98E4D6`)**, cạnh khối 3D màu **Hồng Phấn Pastel (`0xFFB3C6`)** và **Tím Lavender Dịu (`0xD8B4E2`)**, viền mận `#6B3A5B` dày `2.8px`. Tuyệt đối không dùng màu vàng `#FFE082` hay cam `#FFB703`!
>      + **Xóa bỏ hoàn toàn tấm bảng/banner chữ `"TOÁN KINH TẾ • NEU"` ở bên dưới**: Chỉ tập trung duy nhất vào khối chữ `T O K T` đặt trên một đường bệ đá mỏng gọn, không vẽ bất kỳ chữ thuyết minh nào.
>      + **Thay đồ thị phía dưới bằng Biểu Tượng Hàm Số chuẩn Logo Khoa Toán Kinh Tế (`image_cbd725.png` — KHÔNG LẤY CHỮ)**: Vẽ cụm biểu tượng gồm **6 cột biểu đồ tăng trưởng từ thấp lên cao (`Bar Chart` màu xanh ngọc nhạt `0x98E4D6`, `alpha = 0.55`)**, **Ký hiệu Tổng Sigma lớn ($\Sigma$) màu xanh pastel `0x72C3DC` có bóng khối**, và **Đường cong hàm số mũ tăng trưởng $f(x) = a e^{kx}$ màu đỏ hồng san hô (`0xFF758F`)** vút cong từ đáy cột 1 lên đỉnh cột 6!
>      + **Dàn đều 12 ký hiệu toán học/hàm số bay xung quanh (`∑, ∫, π, ∞, ∂, Δ, √, f(x), α, β, λ, σ`)**: Xóa lỗi gom cụm ở góc phải trên `Minh An` trong Ảnh 2; phân bố **dàn đều đối xứng từ `x = -195px` đến `x = +195px`** (cách đều nhau `~35px` trên vòng cung bao quanh toàn bộ khối `TOKT`).
>    * **`4L-02` (`src/world/character-builder.ts`, `src/world/person-sprite.ts` — Thêm Rule mới: Tóc, Quần/Váy và Áo tuyệt đối KHÔNG ĐƯỢC giống màu nhau):**
>      + Cài đặt hàm `ensureDistinctCharacterColors(hairColor, shirtColor, bottomColor, seed)` đảm bảo ở mọi nhân vật: **`hairColor !== shirtColor` VÀ `shirtColor !== bottomColor` VÀ `hairColor !== bottomColor`** (kể cả khác nhóm tông màu — không bao giờ có nhân vật trùng màu tóc-áo-quần như `Tiến Đạt`, `Đức Phong`, `Hải Yến` ở Ảnh 2).
>    * **`4L-03` (`src/world/creatures.ts` — Xóa lỗi hình chữ `U` ngược [`⊓`] lơ lửng trên đầu Chó ở Ảnh 2 & Ảnh 5):**
>      + Trong `buildCreature('dog')` (`src/world/creatures.ts`), **xóa bỏ ngay khối `pochitaHandle`** (đang vẽ đoạn thẳng gấp khúc `moveTo(-4, -18).lineTo(-4, -25).lineTo(4, -25).lineTo(4, -18)` tạo thành chữ `U` ngược lơ lửng trên không phía trên đầu các chú chó vàng ở Ảnh 2 & Ảnh 5!).
>    * **`4L-04` (`src/world/neu-backdrop.ts`, `src/world/props.ts`, `src/world/scene.ts` — Xóa sạch các cây lỗi ở vỉa hè gần/giữa đường [Ảnh 2 & Ảnh 3 `image_cc407e.png`], đẩy toàn bộ cây sang hẳn BÊN KIA ĐƯỜNG dưới Layer Xe Buýt & Đồng bộ 100% hiệu ứng Background):**
>      + **Xóa bỏ hoàn toàn** các cây anh đào đang mọc trên vỉa hè gạch trắng phía gần và giữa lòng đường (kể cả cái chậu cây nhỏ bị dính cạnh gốc cây trong Ảnh 3 `image_cc407e.png`!).
>      + **Đẩy toàn bộ hàng cây sang hẳn BÊN KIA ĐƯỜNG (`farTreeY = roadTopY - 2`)**: Tức là đặt gốc cây ở **lề đường phía bên kia (nơi có hàng rào ngăn cách và bậc thềm Hội trường A / Tòa A2, PHÍA TRÊN dải đường nhựa xám có vạch kẻ đứt đoạn)**!
>      + Đặt `farSidewalkTreesLayer` nằm **DƯỚI Layer mặt đường nhựa (`roadLayer`) và DƯỚI Layer Xe Buýt (`busLayer`)**, đồng thời nằm **bên trong `backdrop` (DƯỚI lớp làm tối nền `dimOverlay`)** để 100% các cây đều chịu hiệu ứng làm tối background đồng bộ tuyệt đối!
>    * **`4L-05` (`src/ui/overlay.ts`, `src/ui/settings-modal.ts`, `src/core/store.ts`, `src/core/engine.ts` — Đồng bộ 2 chiều tuyệt đối Chế độ bốc số người `pickCount` giữa Thanh Dưới bên ngoài và bên trong `SettingsModal`):**
>      + Sửa lỗi chọn 6 người trong Setting nhưng nút ngoài Thanh Dưới vẫn hiện `"Mỗi lượt: 1 người"` (hoặc chọn 1 ở ngoài mà vẫn bốc 6 người!).
>      + Bắt buộc cả nút dropdown `Mỗi lượt: X người` ngoài `UIOverlay` lẫn thanh chọn trong `SettingsModal` đều đọc/ghi trực tiếp `store.getState().config.pickCount` và đăng ký listener `store.subscribe()` để khi thay đổi ở bất kỳ đâu thì nơi còn lại cập nhật số hiển thị ngay lập tức trong cùng 1 tick!
>    * **`4L-06` (`src/modes/ufo/index.ts`, `src/modes/aura-dog/index.ts` — Đưa hiệu ứng Ký hiệu Toán học bao quanh người trong Chế độ TOKT [Mode UFO & Cụ Chó] lên TRÊN Layer Người, mở rộng bán kính rải rác và không đè lên Tên người):**
>      + Đưa container vẽ ký hiệu Toán học quanh người được chọn lên **Layer TRÊN nhân vật (`zIndex > victim.zIndex`, nhưng dưới `topmostWinnerNameHUD`)** để thân người không che khuất chữ!
>      + Mở rộng bán kính bay rải rác xung quanh người (`radiusX = 36px .. 64px`, `radiusY = 26px .. 48px`), tăng độ nét của ký hiệu (`fontSize = 16px..20px` có viền sáng), và thiết lập **Vùng Cấm (`Exclusion Box`: `dy ∈ [-92, -40]`, `dx ∈ [-65, +65]`)** để không bao giờ bay đè lên Bảng Tên của người đó!
>    * **`4L-07` (`src/world/character-builder.ts` — Bo góc tròn mềm mại cho Quần Đùi Chấm Bi `drawSyncedPolkaDotShorts`):**
>      + Thay các đoạn thẳng `.lineTo()` góc cạnh ở gấu quần, sườn quần và đũng quần bằng các đường cong `quadraticCurveTo` / `bezierCurveTo` bo tròn bầu bĩnh (`cornerRadius = 3.5px`), giúp nét quần đùi mềm mại, tự nhiên.
>    * **`4L-08` (`src/ui/stats-modal.ts`, `src/ui/overlay.ts`, `src/core/store.ts` — Nâng cấp toàn diện Chế độ "Thống kê bốc" trong menu `Debug` thành Bảng Phân Tích & Kiểm Định RNG Xịn Sò):**
>      + Thay thế bản stub sơ sài hiện tại bằng **Modal Thống Kê Bốc Chuyên Sâu (`PickStatsModal`)** có: (1) 4 Thẻ KPI Tổng quan (Tổng số vòng, Tổng lượt bị hút, Mode phổ biến nhất, Tỷ lệ Nam/Nữ); (2) Bảng xếp hạng tần suất bị bốc của từng thành viên kèm thanh Progress Bar trực quan & danh hiệu (*"👑 Thánh Bị Hút"*, *"🍀 Vua Né Đòn"*); (3) Lịch sử từng vòng bốc; và (4) Nút **"⚡ Chạy mô phỏng 1.000 lượt kiểm định độ công bằng RNG"** + nút **"🔄 Đặt lại thống kê"**.
>    * **`4L-09` (`src/modes/ufo/index.ts`, `src/modes/ufo/beam.ts` — Sửa chế độ UFO: Hút đến người nào thì người ấy mới hiện Tên & Hiệu ứng đi kèm cho kịch tính):**
>      + Tuyệt đối KHÔNG hiện tên và KHÔNG bật hiệu ứng khóa mục tiêu cho toàn bộ `chosenSprites` cùng một lúc ngay từ đầu!
>      + Khi tia hút UFO bắt đầu kéo tuần tự từng người `chosenSprites[i]` (`i = 0, 1, ..., N - 1`): **Hút đến người thứ `i` nào (`t >= startTime[i]`) thì lúc đó mới kích hoạt hiệu ứng đi kèm (vòng xoáy lượng tử / ký hiệu toán học TOKT) VÀ mới bật Bảng Tên (`stage.showWinnerNamePill(chosenSprites[i])`) của riêng người thứ `i` đó!**
>    * **`4L-10` (`src/world/neu-backdrop.ts`, `src/world/scene.ts`, `src/modes/ufo/index.ts` — Đồng bộ hiệu ứng làm tối Background (`backdrop.dim`) cho TOÀN BỘ vật thể trên vỉa hè [ghế đá, bus stop, cột 207, quán Stanford Phố Vọng...]):**
>      + Đưa lớp phủ làm tối nền `dimOverlay` của `backdrop` lên **TRÊN `propsLayer` và `nearSidewalkLayer`** (nằm ngay dưới `charactersContainer` và `modeContainer`), đồng thời xóa bỏ chiếc chậu cây nhỏ bị thừa cạnh gốc cây ở Ảnh 3 (`image_cc407e.png`), đảm bảo khi UFO (hoặc Cụ Chó / Máy Gắp) làm tối bầu trời và cảnh nền thì **ghế đá, trạm buýt, cột 207, quán Stanford Phố Vọng và hàng cây đều tối đi đồng bộ 100%**!
>    * **`4L-11` (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts` — Làm chậm Chế độ Máy Gắp Hư Không (`claw`): Các ô Cổng Hư Không LẦN LƯỢT MỞ RA và có delay giữa các lần gắp):**
>      + Tuyệt đối không mở đồng loạt tất cả các Cổng Hư Không cùng lúc!
>      + Thiết kế chuỗi tuần tự có khoảng trễ `staggerMs = 480ms..750ms` giữa mỗi mục tiêu: **Cổng Hư Không thứ 1 mở ra (`500ms`) $\rightarrow$ Càng thứ 1 phóng xuống gắp người thứ 1 & hiện tên (`900ms`) $\rightarrow$ Tiếp theo Cổng Hư Không thứ 2 mới bắt đầu nứt ra mở tiếp và gắp người thứ 2...** lần lượt cho đến hết!
>    * **`4L-12` (`src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts` — Sửa lỗi Miệng Bồ Nông khi gắp [Ảnh 4 `image_cc47e4.png`] & Hiện Tên những người bị bắt DẦN DẦN ngay từng cú đớp cho kịch tính):**
>      + **Sửa dứt điểm lỗi miệng Bồ Nông ở Ảnh 4 (`image_cc47e4.png`)**: Xóa bỏ hoàn toàn chiếc túi mỏ hình thang vạch chéo cũ và xóa 3 vòng tròn mặt cười xanh/vàng trên túi mỏ; xóa các đường kẻ ngang kép làm miệng bị tách làm 3 mảnh khi há mỏ! Vẽ lại bằng **1 Khớp Mỏ Trên uốn cong + 1 Túi Mỏ Võng Bézier Tròn Mịn Duy Nhất** nối đúng tại khóe miệng `(10, -2)`.
>      + **Kịch tính hóa quá trình đớp mồi — Hiện Tên từng người bị bắt DẦN DẦN ngay lúc Bồ Nông đớp trúng**: Khi Bồ Nông bay lướt qua đớp từng người `chosen[i]` (cách nhau `450ms–650ms` mỗi cú đớp **"ỰC!"**), **đớp trúng người thứ `i` nào là lập tức bật nổi Bảng Tên `WinnerNamePill` của người đó lên neo vào Dải Danh Sách Đã Bị Đớp (`#1 -> #2 -> #3...`) ngay trên màn hình** (không phải chờ đến cuối lúc nhổ ra mới biết ai bị bắt!).
>    * **`4L-13` (`src/ui/settings-modal.ts` — Sửa lỗi các thanh kéo Range Slider trong Setting bị nhảy/refresh mỗi khi kéo 1 đơn vị):**
>      + Trong `src/ui/settings-modal.ts`, **xóa ngay lời gọi `this.render()` bên trong sự kiện `input` của các thẻ `<input type="range">`** (và chặn `store.subscribe` gọi `this.render()` khi người dùng đang giữ chuột kéo thanh trượt `isDraggingSlider = true`), chỉ cập nhật trực tiếp `textContent` của nhãn số bên cạnh thanh trượt để kéo mượt một mạch từ đầu đến cuối!
>    * **`4L-14` (`src/ui/list-modal.ts`, `src/ui/index.css` — Xóa bỏ hoàn toàn khung viền thừa bên ngoài ở Dropdown `Danh sách` trên cùng và Dropdown `Giới tính` trong Modal Quản Lý Danh Sách [Ảnh 5 `image_cc4c03.png`]):**
>      + Trong `src/ui/list-modal.ts` và `src/ui/index.css`, tìm đúng phần tử cha đang bọc quanh `<select>` chọn danh sách ở trên cùng và `<select>` chọn giới tính (`Nữ`/`Nam`/`Khác`) trên từng dòng thành viên, xóa bỏ hoàn toàn `border`, `box-shadow`, `padding` và `background` của thẻ cha bọc ngoài để chỉ còn **duy nhất 1 khung viền chuẩn mực**!
>    * **`4L-15` (`src/ui/overlay.ts`, `src/ui/index.css`, `test/phase4l-comprehensive-fixes.test.ts` — Sửa chữ `"Bốc!"` bị tràn trên nút bấm ở Chế độ Trình chiếu & Viết bộ Unit Test kiểm định toàn diện Phase 4.L):**
>      + Tăng nhẹ `min-width: 112px`, `height: 40px`, `padding: 0 24px` và chỉnh `font-size: 16px; line-height: 1;` cho `.presentation-pick-btn` để chữ `"Bốc!"` nằm gọn hoàn hảo chính giữa nút bấm.
>      + Viết bộ test `test/phase4l-comprehensive-fixes.test.ts` kiểm chứng tự động cả 15 hạng mục của Phase 4.L.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 15/15 hạng mục trong `docs/handoff/PROGRESS_PHASE_4L.md` đã được tích `[x]`.

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 17 YÊU CẦU TỪ 5 ẢNH CHỤP MÀN HÌNH (`image_cbd725.png` .. `image_cc4c03.png`)

| STT | Hạng mục & Ảnh tham chiếu | Nguyên nhân gốc rễ trong Code hiện tại | Giải pháp kỹ thuật triệt để trong Phase 4.L |
| :---: | :--- | :--- | :--- |
| **1–3** | **Đài `TOKT` ở Background** (`image_cbd725.png` & `image_cc2d38.jpg`) | Chữ `TOKT` đang tô màu vàng chói (`#FFE082`/`#FFB703`); bên dưới có tấm biển vàng `"TOÁN KINH TẾ NEU"` chiếm diện tích; các ký hiệu toán học bị gom cụm hết ở bên phải trên đầu `Minh An`. | • Đổi màu chữ `TOKT` sang tông Pastel dịu mắt (Kem Hồng `#FFF0EA` + Xanh Mint `#98E4D6` + Hồng Đào `#FFB3C6` + Lavender `#D8B4E2`).<br>• Xóa hoàn toàn banner chữ ở dưới.<br>• Thay đồ thị dưới bằng cụm **6 cột biểu đồ tăng trưởng + Ký hiệu Tổng $\Sigma$ + Đường cong hàm số mũ** từ Logo Khoa Toán Kinh Tế (`image_cbd725.png`, không lấy chữ).<br>• Dàn đều 12 ký hiệu toán học từ `x = -195` đến `+195`. |
| **4** | **Rule màu Tóc – Áo – Quần** (`image_cc2d38.jpg`) | Hàm sinh màu nhân vật chọn độc lập 3 màu nên nhiều người bị trùng màu (như `Tiến Đạt` vàng toàn tập cả tóc, áo, quần; `Đức Phong` trùng áo-quần xanh). | • Áp dụng hàm `ensureDistinctCharacterColors()` bắt buộc 3 màu `hairColor`, `shirtColor`, `bottomColor` trên cùng 1 người phải hoàn toàn khác nhau đôi một. |
| **5** | **Chữ `U` ngược (`⊓`) trên đầu Chó** (`image_cc2d38.jpg` & `image_cc4c03.png`) | Ở `4K-09`, đoạn vẽ `pochitaHandle` vẽ 3 cạnh từ `y = -18` đến `-25` nằm lơ lửng phía trên đỉnh đầu con chó, tạo thành hình chữ `U` ngược (`⊓`) bay lơ lửng. | • Xóa sạch đoạn vẽ `pochitaHandle` bị lỗi trên đầu `dog` trong `src/world/creatures.ts`. |
| **6** | **Hàng cây bị lỗi vị trí, Layer & Không đồng bộ hiệu ứng nền** (`image_cc2d38.jpg` & `image_cc407e.png`) | Các cây lỗi lần trước ở vỉa hè gần/giữa đường chưa bị xóa mà lại chèn thêm cây mới; gốc cây đang đặt ở mép dưới lòng đường thay vì bên kia đường; một số cây nằm ngoài `backdrop` nên không tối đi khi chạy hiệu ứng. | • Xóa sạch 100% cây trên vỉa hè gần và cây giữa đường.<br>• Đẩy toàn bộ hàng cây sang hẳn **bên kia đường (`farTreeY = roadTopY - 2`, bên phần đường có hàng rào ngăn cách)**, đặt ở layer **DƯỚI xe buýt (`busLayer`)** và **DƯỚI lớp làm tối nền (`dimOverlay`)** để mọi cây đều chịu hiệu ứng nền đồng bộ 100%. |
| **7** | **Lệch đồng bộ Số người bốc (`pickCount`) giữa ngoài và trong Setting** (`image_cc2d38.jpg`) | Chọn 6 trong `SettingsModal` nhưng nút ngoài Thanh Dưới vẫn hiển thị `1` (hoặc ngược lại) do `UIOverlay` và `SettingsModal` giữ biến cục bộ riêng / thiếu cập nhật 2 chiều qua `store.subscribe()`. | • Đồng bộ 2 chiều tức thì qua `store.getState().config.pickCount`: đổi ở ngoài hay trong Setting đều cập nhật ngay cả 2 nơi và dùng đúng giá trị đó khi bấm `Bốc!`. |
| **8** | **Ký hiệu Toán học quanh người ở chế độ TOKT (UFO & Chó) bị chìm dưới người** | Ký hiệu toán học đang vẽ ở layer dưới nhân vật với bán kính quá hẹp (`~22px`) nên bị thân người đè lấp. | • Đưa lên layer **TRÊN nhân vật (`zIndex > victim.zIndex`)**, mở rộng bán kính rải rác (`36px..64px`), và chừa trống vùng bảng tên phía trên đầu để không đè lên tên người. |
| **9** | **Nét quần đùi chấm bi hơi cứng** | Hàm `drawSyncedPolkaDotShorts` đang dùng `.lineTo()` góc nhọn ở 4 góc ống quần và đũng quần. | • Dùng `quadraticCurveTo` và `bezierCurveTo` bo tròn mềm mại gấu quần, hông quần và đũng quần. |
| **10** | **Chế độ "Thống kê bốc" trong `Debug` quá sơ sài** | Hiện tại chỉ là bản nháp đơn điệu, thiếu biểu đồ tần suất và công cụ kiểm định thực tế. | • Xây dựng `PickStatsModal` hoàn chỉnh: Thẻ KPI, Bảng xếp hạng tần suất từng người có thanh Progress Bar, Lịch sử từng vòng & Nút chạy mô phỏng 1.000 lượt kiểm định RNG. |
| **11** | **Mode UFO hiện tên & hiệu ứng tất cả người được chọn cùng lúc** | Ngay khi bật tia sáng, toàn bộ `chosenSprites` hiện tên và vòng khóa mục tiêu cùng lúc, làm mất kịch tính. | • Sửa thành **Tuần Tự Kịch Tính**: Tia UFO hút đến người thứ `i` nào (`t >= startTime[i]`) thì người thứ `i` đó mới bật hiệu ứng đi kèm và mới hiện Bảng Tên! |
| **12** | **Mode UFO: Ghế đá, Bus stop, Cột 207, Quán Stanford Phố Vọng, Chậu cây nhỏ không bị tối theo BG** (`image_cc407e.png`) | Lớp làm tối nền `dimOverlay` đang đặt dưới `propsLayer` khiến ghế đá, trạm buýt, cột 207, quán Stanford sáng trưng giữa nền trời tối; cạnh gốc cây ở Ảnh 3 còn dư 1 chậu cây nhỏ. | • Đưa `dimOverlay` lên **TRÊN `propsLayer` và `nearSidewalkLayer`** để toàn bộ ghế đá, trạm buýt, cột 207, quán Stanford Phố Vọng và hàng cây đều tối đồng bộ 100% cùng background; xóa chậu cây nhỏ thừa ở Ảnh 3. |
| **13** | **Mode Máy Gắp (`claw`) mở cổng đồng loạt và gắp hơi nhanh** | Tất cả các Cổng Hư Không đang mở ra cùng một lúc ở Phase 1. | • Cho các Cổng Hư Không **lần lượt mở ra từng cổng một** (`stagger = 480ms..750ms`), mở cổng nào thì phóng càng gắp chậm rãi người đó lên rồi mới mở cổng tiếp theo. |
| **14** | **Mode Bồ Nông (`pelican`): Lỗi miệng khi gắp & Chưa hiện tên dần dần lúc đớp** (`image_cc47e4.png`) | Trong Ảnh 4, túi mỏ vẫn là hình thang vạch chéo có 3 hình tròn mặt cười và bị tách 2-3 thanh ngang ở miệng; lúc đớp liên tục không hiện tên nên phải chờ nhổ ra mới biết ai bị bắt. | • Vẽ lại mỏ trên & túi mỏ võng Bézier tròn mịn không vạch chéo, không 3 hình tròn.<br>• **Đớp đến người nào là bật nổi ngay Bảng Tên (`WinnerNamePill`) của người đó trên màn hình theo thứ tự đớp `#1, #2, #3...`** cực kỳ kịch tính! |
| **15** | **Thanh kéo Range Slider trong Setting bị nhảy/mất kéo mỗi 1 đơn vị** | Sự kiện `input` của `<input type="range">` gọi `this.render()` phá hủy DOM của chính thanh trượt đang kéo sau mỗi bước `1` đơn vị. | • Tuyệt đối không gọi `this.render()` trong sự kiện `input` của slider; chỉ cập nhật trực tiếp `textContent` của nhãn số bên cạnh để kéo mượt từ đầu đến cuối. |
| **16** | **Thừa khung bọc ngoài ở Dropdown `Danh sách` & Dropdown `Giới tính` trong `ListModal`** (`image_cc4c03.png`) | Trong Ảnh 5, thẻ `div` bọc ngoài `<select>` danh sách trên cùng và `<select>` giới tính vẫn còn `border` tạo thành 2 khung lồng nhau. | • Xóa sạch `border`, `box-shadow`, `padding`, `background` của các thẻ wrapper bọc ngoài 2 dropdown này trong `list-modal.ts` và `index.css`. |
| **17** | **Chế độ Trình chiếu: Chữ `"Bốc!"` hơi tràn khỏi nút bấm** | Nút `.presentation-pick-btn` có `padding`/`width` hơi hẹp so với cỡ chữ `"Bốc!"`. | • Tăng `min-width: 112px`, `height: 40px`, `padding: 0 24px`, `font-size: 16px` để chữ `"Bốc!"` nằm gọn hoàn hảo trong lòng nút. |

## PHẦN 3: CODE MẪU SỬA LỖI & NÂNG CẤP CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4L-01`: Thiết Kế Lại Đài Biểu Tượng `TOKT` Màu Pastel Dịu Mắt, Bỏ Banner Chữ Dưới, Thay Đồ Thị Bằng Biểu Tượng Hàm Số $\Sigma$ Từ Logo Khoa Toán Kinh Tế & Dàn Đều Ký Hiệu Toán Học (`src/world/tokt-monument.ts`)

```typescript
// Trong src/world/tokt-monument.ts — Thay thế toàn bộ thiết kế TOKTSignatureMonument:
import { Container, Graphics, Text } from 'pixi.js';

export class TOKTSignatureMonument {
  public readonly root = new Container();
  public readonly emblemGfx = new Graphics();
  public readonly lettersContainer = new Container();
  public readonly letterOContainer = new Container();
  public readonly floatingMathContainer = new Container();
  public readonly groundCracksGfx = new Graphics();

  private readonly baseLetterOX = -22;
  private readonly baseLetterOY = -38;
  private isOAbducted = false;
  private mathItems: Array<{
    node: Text;
    baseX: number;
    baseY: number;
    phase: number;
  }> = [];

  constructor() {
    this.root.label = 'TOKTSignatureMonument';
    this.root.sortableChildren = true;

    this.emblemGfx.zIndex = 10;
    this.groundCracksGfx.zIndex = 15;
    this.lettersContainer.zIndex = 30;
    this.floatingMathContainer.zIndex = 40;

    this.root.addChild(
      this.emblemGfx,
      this.groundCracksGfx,
      this.lettersContainer,
      this.floatingMathContainer
    );

    this.buildMfeSigmaAndFunctionEmblem();
    this.buildSoftPastelTOKTLetters();
    this.buildEvenlyDistributedMathSymbols();
  }

  /**
   * 1. Thay đồ thị dưới bằng Biểu tượng Hàm số từ Logo Khoa Toán Kinh Tế (Ảnh 1 image_cbd725.png):
   * - 6 cột biểu đồ tăng trưởng (Histogram / Bar Chart) màu xanh bạc hà dịu (#98E4D6)
   * - Ký hiệu Tổng Sigma lớn (Σ) màu xanh băng pastel (#8ECAE6 / #A8DADC)
   * - Đường cong hàm số mũ tăng trưởng f(x) = a*e^(kx) màu hồng san hô dịu (#FF758F) vắt chéo lên đỉnh cột!
   * - TUYỆT ĐỐI KHÔNG VẼ CHỮ HAY BANNER "TOÁN KINH TẾ" Ở DƯỚI!
   */
  private buildMfeSigmaAndFunctionEmblem(): void {
    const g = this.emblemGfx;
    g.clear();

    // Bệ đá mảnh thanh thoát (không có chữ, không có banner vàng):
    g.roundRect(-135, -8, 270, 8, 4)
      .fill({ color: 0xFFE5EC, alpha: 0.9 })
      .stroke({ color: 0x6B3A5B, width: 2.2 });

    // A. 6 Cột Biểu Đồ Tăng Trưởng (Bar Chart từ thấp đến cao giống hệt Logo MFE NEU):
    const barHeights = [14, 22, 32, 46, 64, 86];
    const barWidth = 15;
    const barGap = 4;
    const startBarX = -56;

    barHeights.forEach((bh, idx) => {
      const bx = startBarX + idx * (barWidth + barGap);
      const by = -8 - bh;
      g.roundRect(bx, by, barWidth, bh, 2.5)
        .fill({ color: 0x98E4D6, alpha: 0.48 })
        .stroke({ color: 0x6B3A5B, width: 1.6, alpha: 0.65 });
    });

    // B. Ký hiệu Tổng Sigma (Σ) Nghệ Thuật phía sau (tương tự tâm Logo Khoa Toán Kinh Tế):
    g.moveTo(22, -88)
      .lineTo(-42, -88)
      .lineTo(-10, -52)
      .lineTo(-42, -16)
      .lineTo(24, -16)
      .stroke({ color: 0x6B3A5B, width: 7.5, cap: 'round', join: 'round', alpha: 0.35 });
    g.moveTo(20, -88)
      .lineTo(-44, -88)
      .lineTo(-12, -52)
      .lineTo(-44, -16)
      .lineTo(22, -16)
      .stroke({ color: 0x98E4D6, width: 4.5, cap: 'round', join: 'round', alpha: 0.85 });

    // C. Đường Cong Hàm Số Mũ Tăng Trưởng Màu Đỏ San Hô Dịu (#FF758F) vút lên đỉnh cột thứ 6:
    g.moveTo(-62, -18)
      .bezierCurveTo(-18, -22, 16, -42, 48, -96)
      .stroke({ color: 0xFF758F, width: 4.0, cap: 'round' });
    // Mũi tên nhỏ ở đỉnh đường cong hàm số:
    g.moveTo(42, -91)
      .lineTo(48, -97)
      .lineTo(52, -89)
      .stroke({ color: 0xFF758F, width: 3.0, cap: 'round', join: 'round' });
  }

  /**
   * 2. Khối chữ 3D "T O K T" với TÔNG MÀU PASTEL DỊU MẮT (Tuyệt đối KHÔNG dùng màu vàng!):
   * - Mặt trước chữ: Kem Hồng Sương Mai (#FFF0EA) & Xanh Ngọc Pastel (#E0F7F4)
   * - Khối 3D đổ bóng: Hồng Phấn Dịu (#FFB3C6) & Tím Oải Hương Pastel (#D8B4E2)
   * - Chỉ tập trung vào 4 chữ cái T - O - K - T!
   */
  private buildSoftPastelTOKTLetters(): void {
    this.lettersContainer.removeChildren();
    const stroke3D = { color: 0x6B3A5B, width: 2.6, join: 'round' as const, cap: 'round' as const };

    // Màu dịu mắt: Kem hồng sương mai (#FFF0EA), Xanh mint nhạt (#98E4D6), Hồng phấn (#FFB3C6), Tím lavender (#D8B4E2)
    const drawExtrudedRect = (
      g: Graphics,
      x: number,
      y: number,
      w: number,
      h: number,
      frontColor: number,
      sideColor: number
    ) => {
      // Khối 3D phía sau (dịch +4, +4):
      g.roundRect(x + 4, y + 4, w, h, 4)
        .fill({ color: sideColor })
        .stroke(stroke3D);
      // Mặt chữ phía trước:
      g.roundRect(x, y, w, h, 4)
        .fill({ color: frontColor })
        .stroke(stroke3D);
    };

    // Chữ T đầu tiên (x = -76):
    const letterT1 = new Graphics();
    drawExtrudedRect(letterT1, -92, -62, 32, 10, 0xFFF0EA, 0xFFB3C6);
    drawExtrudedRect(letterT1, -81, -54, 10, 38, 0xFFF0EA, 0xFFB3C6);

    // Chữ O ở giữa (đặt trong letterOContainer tại (-22, -38) để UFO có thể hút chữ O bay lên trời!):
    this.letterOContainer.removeChildren();
    this.letterOContainer.position.set(this.baseLetterOX, this.baseLetterOY);
    const letterOGfx = new Graphics();
    // Khối 3D chữ O màu Tím Lavender dịu (#D8B4E2) + Mặt trước màu Xanh Mint kem dịu (#E8F8F5):
    letterOGfx
      .circle(4, 4, 21)
      .fill({ color: 0xD8B4E2 })
      .stroke(stroke3D);
    letterOGfx
      .circle(0, 0, 21)
      .fill({ color: 0xE8F8F5 })
      .stroke(stroke3D);
    letterOGfx
      .circle(0, 0, 9.5)
      .fill({ color: 0xFFE5EC })
      .stroke(stroke3D);
    // Trái tim nhỏ hồng phấn dịu ở tâm chữ O:
    letterOGfx
      .moveTo(0, 3.5)
      .bezierCurveTo(-5, -0.5, -5.5, -4.5, -2.5, -4.5)
      .bezierCurveTo(-1, -4.5, 0, -3, 0, -2)
      .bezierCurveTo(0, -3, 1, -4.5, 2.5, -4.5)
      .bezierCurveTo(5.5, -4.5, 5, -0.5, 0, 3.5)
      .fill({ color: 0xFF8FAB });
    this.letterOContainer.addChild(letterOGfx);

    // Chữ K (x = +26):
    const letterK = new Graphics();
    drawExtrudedRect(letterK, 12, -62, 10, 46, 0xFFF0EA, 0xD8B4E2);
    letterK
      .moveTo(22, -40)
      .lineTo(38, -60)
      .lineTo(44, -54)
      .lineTo(28, -37)
      .lineTo(45, -17)
      .lineTo(37, -15)
      .lineTo(22, -33)
      .closePath()
      .fill({ color: 0xFFF0EA })
      .stroke(stroke3D);

    // Chữ T cuối (x = +76):
    const letterT2 = new Graphics();
    drawExtrudedRect(letterT2, 60, -62, 32, 10, 0xFFF0EA, 0x98E4D6);
    drawExtrudedRect(letterT2, 71, -54, 10, 38, 0xFFF0EA, 0x98E4D6);

    this.lettersContainer.addChild(letterT1, this.letterOContainer, letterK, letterT2);
  }

  /**
   * 3. DÀN ĐỀU 12 KÝ HIỆU TOÁN HỌC & HÀM SỐ XUNG QUANH KHỐI TOKT (x từ -195 đến +195):
   * - Xóa sạch lỗi gom cụm ở góc phải trên đầu Minh An!
   */
  private buildEvenlyDistributedMathSymbols(): void {
    this.floatingMathContainer.removeChildren();
    this.mathItems = [];

    const symbols = ['∑', '∫', 'f(x)', 'π', '∞', '∂', 'Δ', '√', 'eˣ', 'λ', 'μ', 'σ'];
    const colors = [0x98E4D6, 0xFFB3C6, 0xD8B4E2, 0xFF8FAB, 0x72C3DC, 0xFFC2D1];

    const total = symbols.length;
    const spanX = 390; // Trải rộng đều 390px: từ x = -195 đến x = +195!

    for (let i = 0; i < total; i++) {
      const ratio = i / (total - 1); // 0.0 -> 1.0 dàn đều tuyệt đối
      const baseX = Math.round(-spanX * 0.5 + ratio * spanX);
      // Độ cao uốn hình vòm nhẹ phía trên và hai bên khối TOKT (không co cụm 1 chỗ!):
      const archY = -78 - Math.sin(ratio * Math.PI) * 28 + (i % 2 === 0 ? -8 : 8);

      try {
        const txt = new Text({
          text: symbols[i]!,
          style: {
            fontFamily: "'Baloo 2', 'Nunito', sans-serif",
            fontSize: 16,
            fontWeight: '800',
            fill: colors[i % colors.length]!,
            stroke: { color: 0x6B3A5B, width: 3.0 },
          },
        });
        txt.anchor.set(0.5, 0.5);
        txt.position.set(baseX, archY);
        this.floatingMathContainer.addChild(txt);
        this.mathItems.push({
          node: txt,
          baseX,
          baseY: archY,
          phase: i * 0.65,
        });
      } catch {
        // fallback headless
      }
    }
  }

  public updateIdle(elapsedSec: number): void {
    for (const item of this.mathItems) {
      item.node.x = item.baseX + Math.sin(elapsedSec * 1.8 + item.phase) * 4.5;
      item.node.y = item.baseY + Math.cos(elapsedSec * 2.2 + item.phase) * 5.0;
      item.node.rotation = Math.sin(elapsedSec * 1.5 + item.phase) * 0.12;
    }
    if (!this.isOAbducted) {
      this.letterOContainer.x = this.baseLetterOX;
      this.letterOContainer.y = this.baseLetterOY + Math.sin(elapsedSec * 2.5) * 2.0;
    }
  }
}
```

### 3.2. Code mẫu `4L-02` & `4L-07`: Rule Bắt Buộc Tóc – Áo – Quần Không Trùng Màu Nhau & Bo Góc Tròn Quần Đùi Chấm Bi (`src/world/character-builder.ts`)

```typescript
// 1. Trong src/world/character-builder.ts — Hàm đảm bảo Tóc, Áo, Quần/Váy KHÔNG BAO GIỜ giống màu nhau:
export const DISTINCT_HAIR_PALETTE = [
  0x562B46, // Tím mận đen
  0x6D4C41, // Nâu hạt dẻ
  0x8D5524, // Nâu đồng ấm
  0x3A506B, // Xanh đêm đậm
  0x9B5DE5, // Tím oải hương đậm
  0xD97757, // Nâu cam đất
] as const;

export const DISTINCT_SHIRT_PALETTE = [
  0xFF8FAB, // Hồng đào
  0x98E4D6, // Xanh bạc hà
  0xFFE082, // Vàng bơ
  0xD8B4E2, // Tím lavender sáng
  0xFF758F, // Đỏ san hô
  0xFFF0EA, // Trắng kem hồng
] as const;

export const DISTINCT_BOTTOM_PALETTE = [
  0x6B3A5B, // Tím mận đậm
  0x2EC4B6, // Xanh ngọc lục bảo
  0xF72585, // Hồng cánh sen đậm
  0x457B9D, // Xanh lam trầm
  0xB56576, // Hồng đất trầm
  0x7F5539, // Nâu sô-cô-la
] as const;

/**
 * 4L-02: Kiểm tra khoảng cách màu RGB để đảm bảo 2 màu không bị giống hoặc gần giống nhau:
 */
function areColorsTooSimilar(c1: number, c2: number): boolean {
  if (c1 === c2) return true;
  const r1 = (c1 >> 16) & 0xff, g1 = (c1 >> 8) & 0xff, b1 = c1 & 0xff;
  const r2 = (c2 >> 16) & 0xff, g2 = (c2 >> 8) & 0xff, b2 = c2 & 0xff;
  const distSq = (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2;
  return distSq < 3600; // Ngưỡng khoảng cách Euclidean RGB >= 60 để phân biệt rõ bằng mắt thường!
}

/**
 * BẮT BUỘC gọi hàm này trong buildCharacter() trước khi vẽ Tóc, Áo và Quần/Váy:
 * Đảm bảo hairColor !== shirtColor && shirtColor !== bottomColor && hairColor !== bottomColor!
 */
export function enforceDistinctHairShirtBottomColors(
  rawHairColor: number,
  rawShirtColor: number,
  rawBottomColor: number,
  seed = 0
): { hairColor: number; shirtColor: number; bottomColor: number } {
  const hairColor = rawHairColor;
  let shirtColor = rawShirtColor;
  let bottomColor = rawBottomColor;

  let step = 0;
  while (areColorsTooSimilar(shirtColor, hairColor) && step < DISTINCT_SHIRT_PALETTE.length) {
    shirtColor = DISTINCT_SHIRT_PALETTE[(Math.abs(seed) + step) % DISTINCT_SHIRT_PALETTE.length]!;
    step++;
  }

  step = 0;
  while (
    (areColorsTooSimilar(bottomColor, shirtColor) || areColorsTooSimilar(bottomColor, hairColor)) &&
    step < DISTINCT_BOTTOM_PALETTE.length
  ) {
    bottomColor = DISTINCT_BOTTOM_PALETTE[(Math.abs(seed) + step) % DISTINCT_BOTTOM_PALETTE.length]!;
    step++;
  }

  return { hairColor, shirtColor, bottomColor };
}

// 2. Code mẫu 4L-07: Bo góc tròn mềm mại cho Quần Đùi Chấm Bi (Xóa nét góc cạnh cứng):
export function drawSyncedPolkaDotShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y,
  personSeedColor: number = 0xF72585,
  isFemale: boolean = false
): void {
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = 60;

  const paletteIdx = Math.abs(Math.round(personSeedColor)) % POLKA_DOT_THEME_PALETTE.length;
  const dotColor = POLKA_DOT_THEME_PALETTE[paletteIdx]!;
  const baseFabricColor = isFemale ? 0xFFF0EA : 0xFFF7F2;

  const topY = hipY - 3.0;        // 11.0
  const legBottomY = hipY + 11.2; // 25.2
  const crotchY = hipY + 5.8;     // Đũng quần uốn tròn mềm mại

  // Vẽ thân quần đùi 2 ống BO GÓC TRÒN MỀM MẠI bằng quadraticCurveTo (0 góc nhọn cứng!):
  boxersGfx
    .moveTo(-6.5, topY)
    .lineTo(6.5, topY)
    // Bo tròn góc hông trên bên phải:
    .quadraticCurveTo(9.2, topY, 9.5, topY + 3.0)
    // Sườn ống quần phải hơi bầu nhẹ xuống gấu quần:
    .quadraticCurveTo(9.8, legBottomY - 3.2, 9.4, legBottomY - 2.4)
    // Bo góc tròn ngoài gấu ống quần phải:
    .quadraticCurveTo(9.2, legBottomY, 6.8, legBottomY)
    .lineTo(3.6, legBottomY)
    // Bo góc tròn trong ống quần phải lên khe đũng quần chữ ∩ mềm mại:
    .quadraticCurveTo(1.6, legBottomY, 1.2, legBottomY - 2.2)
    .quadraticCurveTo(0, crotchY, -1.2, legBottomY - 2.2)
    // Bo góc tròn trong ống quần trái:
    .quadraticCurveTo(-1.6, legBottomY, -3.6, legBottomY)
    .lineTo(-6.8, legBottomY)
    // Bo góc tròn ngoài gấu ống quần trái:
    .quadraticCurveTo(-9.2, legBottomY, -9.4, legBottomY - 2.4)
    // Sườn ống quần trái lên hông trên:
    .quadraticCurveTo(-9.8, legBottomY - 3.2, -9.5, topY + 3.0)
    .quadraticCurveTo(-9.2, topY, -6.5, topY)
    .closePath()
    .fill({ color: baseFabricColor })
    .stroke({ color: 0x6B3A5B, width: 2.3, join: 'round', cap: 'round' });

  // Đai lưng thun bo tròn:
  boxersGfx
    .roundRect(-9.0, topY, 18.0, 2.8, 1.4)
    .fill({ color: dotColor, alpha: 0.28 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });

  // 8 chấm bi nhỏ xinh (r = 1.40px) đồng bộ 1 màu trên cả 2 ống quần:
  const dotPositions: Array<[number, number]> = [
    [-5.8, hipY + 2.2], [-2.8, hipY + 3.4], [-6.0, hipY + 7.4], [-3.2, hipY + 8.0],
    [2.8,  hipY + 2.2], [5.8,  hipY + 3.4], [3.2,  hipY + 8.0], [6.0,  hipY + 7.4],
  ];
  for (const [dx, dy] of dotPositions) {
    boxersGfx.circle(dx, dy, 1.40).fill({ color: dotColor });
  }
}
```

### 3.3. Code mẫu `4L-03`, `4L-04` & `4L-10`: Xóa Chữ `U` Ngược Trên Đầu Chó (`creatures.ts`), Xóa Cây Lỗi Giữa Đường / Vỉa Hè Gần, Đẩy Hẳn Cây Sang Bên Kia Đường (Dưới Layer Bus) & Đồng Bộ Làm Tối Nền Cho Mọi Đạo Cụ (`neu-backdrop.ts`, `scene.ts`)

```typescript
// 1. Trong src/world/creatures.ts (Mục 4L-03):
// Tìm nhánh `case 'dog':` trong `buildCreature()` và XÓA BỎ HOÀN TOÀN khối vẽ `pochitaHandle`:
// (Vì đoạn `.moveTo(-4, -18).lineTo(-4, -25).lineTo(4, -25).lineTo(4, -18)` tạo thành hình chữ U ngược `⊓` bay lơ lửng trên đầu chó như Ảnh 2 & Ảnh 5!).

// 2. Trong src/world/neu-backdrop.ts & src/world/scene.ts (Mục 4L-04 & 4L-10):
// A. XÓA SẠCH toàn bộ các cây mọc trên vỉa hè lát gạch trắng phía gần (`nearSidewalkTrees`, `cherryTreeLeft`, `cherryTreeMid`, `cherryTreeRight` trong `propsLayer`)
//    và xóa bỏ chiếc chậu cây nhỏ bị thừa cạnh gốc cây ở Ảnh 3 (`image_cc407e.png`)!
// B. Đẩy TẤT CẢ các cây anh đào sang hẳn BÊN KIA ĐƯỜNG (tức phần vỉa hè phía bên kia lòng đường có hàng rào ngăn cách):
//    - Đặt gốc cây tại `farSidewalkCurbY = roadTopY - 2` (nằm PHÍA TRÊN mép trên của lòng đường nhựa xám có vạch kẻ đứt đoạn, tuyệt đối không đặt ở giữa đường hay mép dưới lòng đường!).
//    - Thứ tự Layer bắt buộc từ Xa đến Gần (Tất cả đều nằm DƯỚI lớp làm tối nền `dimOverlay`!):
//      1. `skyLayer` (Bầu trời, mây, mặt trời)
//      2. `buildingsLayer` (Hội trường A, dãy nhà pastel, Tòa A2 NEU, Đài biểu tượng TOKT)
//      3. `farSidewalkTreesLayer` (Hàng cây BÊN KIA ĐƯỜNG — gốc tại `roadTopY - 2`, nằm DƯỚI `roadLayer` và DƯỚI `roadTrafficLayer` của Xe buýt 207!)
//      4. `roadLayer` & `roadTrafficLayer` (Mặt đường nhựa xám + Hàng rào phân cách + Xe buýt 207 chạy ngang qua PHÍA TRƯỚC hàng cây bên kia đường!)
//      5. `nearSidewalkLayer` & `propsLayer` (Vỉa hè gạch trắng phía gần + Ghế đá NEU, Bus Stop, Cột 207, Quán Stanford Phố Vọng)
//      6. `dimOverlay` (Lớp phủ làm tối nền khi chạy Mode UFO / Cụ Chó / Máy Gắp — BẮT BUỘC đặt TRÊN cả `farSidewalkTreesLayer` VÀ `propsLayer`!)
//      7. `charactersContainer` & `modeContainer` (Nhân vật trên phố và hiệu ứng tia sáng UFO)
```

Nhờ đặt `dimOverlay` ở vị trí số 6 (ngay trên `propsLayer` và `farSidewalkTreesLayer`), khi Mode UFO làm tối nền (`backdrop.dim()`), **100% các cây bên kia đường, ghế đá, trạm xe buýt, cột 207 và quán Stanford Phố Vọng đều tối đi đồng bộ tuyệt đối với bầu trời và mặt đường**!

### 3.4. Code mẫu `4L-09`, `4L-11` & `4L-12`: Kịch Tính Hóa UFO (Hút Đến Ai Mới Hiện Tên & Hiệu Ứng Người Đó), Máy Gắp (Mở Cổng Hư Không Lần Lượt Có Delay) & Bồ Nông (Sửa Khớp Miệng + Hiện Tên Dần Dần Lúc Đớp)

```typescript
// 1. Mục 4L-09 — Trong src/modes/ufo/index.ts (Chế độ UFO: Hút đến người nào mới hiện Tên & Hiệu ứng đi kèm):
// - Khi tia hút bắt đầu bật: TUYỆT ĐỐI KHÔNG gọi `showWinnerNamePill` hay vẽ vòng khóa mục tiêu cho toàn bộ `chosenSprites` cùng lúc!
// - Trong vòng lặp kéo tuần tự từng người `chosenSprites[i]` (i = 0 .. N - 1):
//   Mỗi người thứ `i` có khoảng thời gian hút riêng `[abductStartRatio[i], abductEndRatio[i]]`.
for (let i = 0; i < chosenSprites.length; i++) {
  const victim = chosenSprites[i]!;
  const startR = abductStartRatio[i]!;
  const endR = abductEndRatio[i]!;

  // CHỈ KHI ĐẾN LƯỢT HÚT CỦA NGƯỜI THỨ i (progress >= startR):
  if (phaseProgress >= startR) {
    const localAbductT = Math.min(1, (phaseProgress - startR) / Math.max(0.01, endR - startR));

    // A. Bật hiệu ứng đi kèm (Vòng xoáy lượng tử hoặc Ký hiệu Toán học TOKT ở layer TRÊN người, bán kính rộng 36..62px):
    if (localAbductT < 0.90) {
      drawVictimAbductionOrToktMathFX(
        victimFrontFXGfx,
        victim.root.x,
        victim.getFootY() + victim.getFloatingOffsetY(),
        elapsedSec,
        i,
        localAbductT,
        Boolean(ctx.config.toktMode)
      );
    }

    // B. Hiện Bảng Tên To Rõ của riêng người thứ i khi bắt đầu bị hút lên (và ẩn đi khi chui vào cửa tàu tại localAbductT >= 0.78):
    if (localAbductT < 0.78) {
      stage.showWinnerNamePill(victim);
      stage.syncWinnerNamePillPosition(victim);
    } else {
      stage.hideWinnerNamePill(victim.id);
    }
  }
}
stage.resolveWinnerPillCollisions();
```

```typescript
// 2. Mục 4L-11 — Trong src/modes/claw/index.ts (Chế độ Máy Gắp: Các Cổng Hư Không LẦN LƯỢT MỞ RA & Gắp chậm rãi có delay):
export function computeSequentialVoidPortalTimeline(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  portalOpenStartMs: number; // Thời điểm Cổng Hư Không thứ `index` bắt đầu nứt ra mở
  portalOpenDurMs: number;   // Thời gian mở cổng (540ms)
  clawDropStartMs: number;   // Thời điểm càng thứ `index` phóng xuống (ngay khi cổng thứ `index` mở đạt 75%)
  clawDropDurMs: number;     // Thời gian phóng càng xuống kẹp mục tiêu (460ms)
  clawLiftDurMs: number;     // Thời gian kéo mục tiêu lên treo lơ lửng (720ms)
  totalSequenceMs: number;
} {
  // Khoảng delay giữa 2 cổng liên tiếp mở ra (từ 520ms đến 820ms):
  const staggerBetweenPortalsMs =
    total <= 1
      ? 0
      : Math.round(Math.max(480, Math.min(820, Math.round(2800 / (total - 1)))) * dramaFactor);

  const portalOpenDurMs = Math.round(540 * dramaFactor);
  const clawDropDurMs = Math.round(460 * dramaFactor);
  const clawLiftDurMs = Math.round(720 * dramaFactor);

  const portalOpenStartMs = index * staggerBetweenPortalsMs;
  const clawDropStartMs = portalOpenStartMs + Math.round(portalOpenDurMs * 0.72);
  const singleSlotTotalMs = Math.round(portalOpenDurMs * 0.72) + clawDropDurMs + clawLiftDurMs;
  const totalSequenceMs = (total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs + Math.round(650 * dramaFactor);

  return {
    portalOpenStartMs,
    portalOpenDurMs,
    clawDropStartMs,
    clawDropDurMs,
    clawLiftDurMs,
    totalSequenceMs,
  };
}
```

```typescript
// 3. Mục 4L-12 — Trong src/modes/pelican/pelican-actor.ts & src/modes/pelican/index.ts:
// A. Sửa dứt điểm lỗi Miệng Bồ Nông khi gắp (Ảnh 4 image_cc47e4.png):
//    - XÓA BỎ HOÀN TOÀN 3 hình tròn màu xanh/vàng trên mặt túi mỏ và 2 đường kẻ chéo thẳng cứng!
//    - XÓA BỎ đường viền đóng khung ngang miệng làm miệng bị tách làm 3 thanh khi há!
//    - Mỏ trên (`upperBeakG`) và Túi mỏ dưới (`lowerPouchG`) cùng chung đúng 1 điểm bản lề tại khóe miệng `(10, -2)`:
//      + Khi há miệng (`open > 0`), `upperBeakG` xoay nhẹ lên `-open * 0.22 rad`, còn ме́p trên của `lowerPouchG` nối liền từ `(10, -2)` võng mượt tới đầu mỏ dưới `(94, 4 + open * 22)`, đáy túi uốn 1 đường cong Bézier tròn căng duy nhất!
// B. Hiện Tên Những Người Bị Bắt DẦN DẦN Ngay Khi Bồ Nông Đớp Trúng Từng Người:
//    - Trong Pha Đớp Mồi (Scoop Pass), sắp xếp các mục tiêu `chosen` theo thứ tự Bồ Nông bay lướt qua.
//    - Khi Bồ Nông bay tới tọa độ của người thứ `i` (`t >= scoopTriggerRatio[i]`):
//      1. Phát âm thanh đớp `"ỰC!"` (`audio.play('claw_grip')`), túi mỏ phồng thêm 1 nấc.
//      2. Gọi NGAY LẬP TỨC `stage.showWinnerNamePill(victim)` và neo bảng tên của người thứ `i` nổi rõ tại vị trí vừa bị đớp (y = 260 + (i % 2) * 48, x dàn đều theo thứ tự đớp) để người xem thấy rõ từng cái tên thứ 1, thứ 2, thứ 3... hiện lên dần dần ngay lúc bị Bồ Nông nuốt vào túi mỏ!
```

### 3.5. Code mẫu `4L-05`, `4L-08`, `4L-13`, `4L-14` & `4L-15`: Đồng Bộ `pickCount`, Nâng Cấp Bảng Thống Kê Bốc (`Debug`), Sửa Kéo Thanh Trượt Setting Mượt Mà, Xóa Khung Thừa Dropdown `ListModal` & Sửa Nút `"Bốc!"` Trình Chiếu

```typescript
// 1. Mục 4L-13 — Sửa dứt điểm Thanh Kéo Range Slider trong src/ui/settings-modal.ts:
// Nguyên nhân: Gọi `this.render()` hoặc re-render modal khi `store.subscribe()` kích hoạt lúc đang kéo `<input type="range">`
// làm hủy phần tử DOM dưới con trỏ chuột sau mỗi 1 đơn vị!
// Cách sửa bắt buộc trong SettingsModal:
private isDraggingRangeSlider = false;

// Trong hàm subscribe store của SettingsModal:
this.unsubscribeStore = store.subscribe(() => {
  // TUYỆT ĐỐI KHÔNG re-render toàn bộ DOM của SettingsModal khi người dùng đang giữ chuột kéo thanh trượt!
  if (this.isOpen && !this.isDraggingRangeSlider) {
    this.syncControlsWithConfig(); // Chỉ cập nhật giá trị thuộc tính .value và .textContent, KHÔNG gọi innerHTML = ''!
  }
});

// Khi gắn sự kiện cho mọi thẻ `<input type="range">` (pickCount, soundVolume, bgmVolume, modeWeights...):
rangeInput.addEventListener('pointerdown', () => {
  this.isDraggingRangeSlider = true;
});
window.addEventListener('pointerup', () => {
  if (this.isDraggingRangeSlider) {
    this.isDraggingRangeSlider = false;
  }
});
rangeInput.addEventListener('input', (e) => {
  const val = Number((e.target as HTMLInputElement).value);
  // Chỉ cập nhật text hiển thị số bên cạnh thanh trượt (0 rebuild DOM!):
  valueBadgeEl.textContent = String(val);
  // Cập nhật store ngay để đồng bộ với Thanh Dưới bên ngoài:
  store.setConfig({ pickCount: val });
});
```

```css
/* 2. Mục 4L-14 & 4L-15 — Trong src/ui/index.css: */

/* Xóa tận gốc 100% khung viền bọc ngoài thừa ở Dropdown Danh sách trên cùng & Dropdown Giới tính trong ListModal (Ảnh 5 image_cc4c03.png): */
.list-modal select,
.list-modal .cartoon-select {
  appearance: auto;
}

/* Mọi thẻ div/label bọc trực tiếp quanh select/dropdown trong ListModal TUYỆT ĐỐI KHÔNG ĐƯỢC CÓ BORDER HAY BOX-SHADOW: */
.list-modal .list-header-select-wrap,
.list-modal .list-selector-wrap,
.list-modal .gender-select-wrap,
.list-modal .member-gender-cell,
.list-modal .select-wrapper,
.list-modal div:has(> select),
.list-modal div:has(> .custom-select-trigger) {
  border: none !important;
  box-shadow: none !important;
  background: transparent !important;
  padding: 0 !important;
  outline: none !important;
}

/* Sửa nút "Bốc!" ở Chế độ Trình chiếu (Presentation Mode) không bị tràn chữ: */
.presentation-bar .presentation-pick-btn {
  height: 40px !important;
  min-width: 114px !important;
  padding: 0 26px !important;
  font-size: 16px !important;
  font-weight: 800 !important;
  line-height: 1 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  white-space: nowrap !important;
  overflow: hidden !important;
  box-sizing: border-box !important;
}
```

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4L.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.L MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4L.md` | Đặc tả gốc: `docs/phases/PHASE_4L_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4L-01** | Sửa Đài `TOKT` ở Background: đổi sang tông màu Pastel dịu mắt (không dùng màu vàng), bỏ hẳn banner chữ dưới, thay đồ thị bằng biểu tượng hàm số $\Sigma$ + cột tăng trưởng từ Logo Khoa Toán Kinh Tế (Ảnh 1) & dàn đều 12 ký hiệu toán học bay xung quanh | `design-taste-frontend`, `impeccable` | [ ] | `tokt-monument.ts`, `neu-backdrop.ts` | Khối `TOKT` màu dịu đẹp, 0 có chữ phụ dưới, có biểu tượng $\Sigma$ + cột + hàm mũ, ký hiệu toán dàn đều |
| **4L-02** | Thêm Rule bắt buộc: Tóc (`hairColor`), Áo (`shirtColor`) và Quần/Váy (`bottomColor`) trên cùng 1 nhân vật tuyệt đối không được giống màu nhau | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts`, `person-sprite.ts` | 100% nhân vật có 3 màu tóc, áo, quần/váy phân biệt rõ ràng |
| **4L-03** | Xóa lỗi hình chữ `U` ngược (`⊓` — `pochitaHandle`) bay lơ lửng trên đầu các chú Chó (Ảnh 2 & Ảnh 5) | `impeccable` | [ ] | `world/creatures.ts` | Đầu các chú chó sạch đẹp, 0 còn chữ `U` ngược lơ lửng |
| **4L-04** | Xóa sạch các cây bị lỗi ở vỉa hè gần/giữa đường (Ảnh 2 & Ảnh 3); đẩy toàn bộ cây sang hẳn **bên kia đường** (`roadTopY - 2`, bên phần đường có hàng rào ngăn cách) và nằm ở Layer **dưới xe buýt** | `design-taste-frontend`, `impeccable` | [ ] | `neu-backdrop.ts`, `props.ts`, `scene.ts` | Toàn bộ cây đứng bên kia đường sau hàng rào, nằm dưới layer xe buýt |
| **4L-05** | Đồng bộ 2 chiều tuyệt đối số người bốc (`pickCount`) giữa nút chọn ngoài Thanh Dưới (`UIOverlay`) và bên trong `SettingsModal` | `emil-design-eng`, `break-ui` | [ ] | `overlay.ts`, `settings-modal.ts`, `store.ts` | Chọn 6 trong Setting hay chọn 1 ở ngoài đều đồng bộ tức thì cả hiển thị lẫn số người bốc |
| **4L-06** | Chế độ TOKT (Mode UFO & Cụ Chó): đưa hiệu ứng ký hiệu toán học bao quanh người được chọn lên **TRÊN layer người**, mở rộng bán kính rải rác (`36..64px`) và chừa trống vùng bảng tên | `animate`, `impeccable` | [ ] | `modes/ufo/index.ts`, `modes/aura-dog/index.ts` | Ký hiệu toán học nổi rõ quanh người, không bị thân che và không đè lên tên người |
| **4L-07** | Bo góc tròn mềm mại (`quadraticCurveTo`) cho nét vẽ Quần Đùi Chấm Bi (`drawSyncedPolkaDotShorts`) | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Quần đùi chấm bi bo tròn bầu bĩnh, hết cảm giác cứng góc cạnh |
| **4L-08** | Làm lại toàn diện tính năng **"Thống kê bốc"** trong menu `Debug`: thêm Thẻ KPI, Bảng xếp hạng tần suất từng người có thanh Progress Bar, Lịch sử vòng bốc & Nút mô phỏng 1.000 lượt kiểm định RNG | `emil-design-eng`, `design-taste-frontend` | [ ] | `stats-modal.ts`, `overlay.ts`, `store.ts` | Mở Thống kê bốc trong Debug hiển thị bảng phân tích trực quan, chạy mô phỏng 1.000 lượt mượt mà |
| **4L-09** | Sửa Mode UFO: hút tuần tự đến người nào thì người ấy mới hiện Bảng Tên & Hiệu ứng đi kèm (không hiện đồng loạt từ đầu gây mất kịch tính) | `animate`, `improve-animations` | [ ] | `modes/ufo/index.ts`, `modes/ufo/beam.ts` | Hút đến ai mới bật vòng khóa/ký hiệu toán và bảng tên của người đó |
| **4L-10** | Mode UFO & các Mode: đưa `dimOverlay` lên trên `propsLayer` để ghế đá, bus stop, cột 207, quán Stanford Phố Vọng và hàng cây đều tối đồng bộ 100% cùng background; xóa chậu cây nhỏ thừa ở Ảnh 3 | `impeccable`, `review-animations` | [ ] | `neu-backdrop.ts`, `scene.ts`, `props.ts` | Khi nền tối đi, mọi vật thể vỉa hè & cây cối đều tối đồng bộ 100% |
| **4L-11** | Mode Máy Gắp (`claw`): làm chậm nhịp gắp, có delay giữa các lần gắp, và cho các ô Cổng Hư Không **lần lượt mở ra từng cổng một** (không mở đồng loạt) | `animate`, `improve-animations` | [ ] | `modes/claw/index.ts`, `portal-claw-actor.ts` | Cổng Hư Không mở lần lượt từng cái, càng phóng xuống gắp nhịp nhàng |
| **4L-12** | Mode Bồ Nông (`pelican`): sửa lỗi miệng khi gắp (xóa vạch ngang kép & 3 hình tròn ở Ảnh 4) + **Hiện tên những người bị bắt dần dần ngay từng cú đớp** cho kịch tính | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `pelican-actor.ts`, `modes/pelican/index.ts` | Miệng bồ nông tròn đẹp; đớp trúng ai hiện tên người đó ngay lập tức |
| **4L-13** | Sửa các thanh kéo Range Slider trong `SettingsModal`: xóa gọi `render()` trong sự kiện `input` để kéo dài mượt mà liên tục, không bị nhảy/refresh mỗi 1 đơn vị | `emil-design-eng`, `break-ui` | [ ] | `settings-modal.ts` | Giữ chuột kéo thanh trượt từ 1 đến 20 (hoặc 0%–100%) mượt liền mạch |
| **4L-14** | Xóa bỏ hoàn toàn khung viền thừa bên ngoài ở Dropdown `Danh sách` trên cùng và Dropdown `Giới tính` trong Modal Quản Lý Danh Sách (Ảnh 5 `image_cc4c03.png`) | `emil-design-eng`, `impeccable` | [ ] | `list-modal.ts`, `index.css` | Cả 2 dropdown chỉ còn đúng 1 khung viền duy nhất, sạch đẹp |
| **4L-15** | Sửa chữ `"Bốc!"` bị tràn trên nút bấm ở Chế độ Trình chiếu (`Presentation Mode`) & Viết bộ Unit Test `test/phase4l-comprehensive-fixes.test.ts` pass 100% | `emil-design-eng`, `break-ui` | [ ] | `overlay.ts`, `index.css`, `test/phase4l-comprehensive-fixes.test.ts` | Chữ `"Bốc!"` nằm gọn giữa nút; `tsc`, `lint`, `build`, `vitest run` PASS 100% |
```
