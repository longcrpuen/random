# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.V MASTER (13 HẠNG MỤC: XÓA CHỈNH TỐC ĐỘ MÁY GẮP TRONG SETTING, THIẾT KẾ LẠI XE BÁNH MÌ QUE, ĐẠI CẢNH INTRO VŨ TRỤ "THE VOID" + PHUN KÝ HIỆU TOÁN TOKT & GIẢM TIMING TREO CUỐI Ở MODE GẮP THÚ, CHẬM LẠI NHỊP BAY + KHÓA 1 KÍCH CỠ BỒ NÔNG + ĐÁNH RẮM NÉ NGƯỜI, CĂN CENTER KHI BỐC 1 NGƯỜI Ở GẮP THÚ & BỒ NÔNG, RẢI ĐỀU ĐÀN CÁ & TĂNG KÝ HIỆU TOÁN TOKT Ở TSUNAMI, ĐẠI CẢNH INTRO/OUTRO HOA ANH ĐÀO LƯỚT QUA MÀN HÌNH KIỂU KUNG FU PANDA Ở MODE CỤ CHÓ, SỬA ĐỨT NÉT VIỀN KÝ HIỆU TOÁN HỌC, XÓA DEBUG Z-ORDER CHÂN NGƯỜI, CÂY PHÂN CẤP CHA-CON 3 CẤP CHO BG NEU [TÒA A2 + NHÀ VĂN HÓA] TRONG F6 & SETTING, TỰ TẮT DROPDOWN KHI ẤN SPACE ROLL & SỬA LỖI LỆCH TRÁI LẦN ĐẦU BẤM MỖI LƯỢT BỐC)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4V_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4V.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4V.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.V MASTER (13 HẠNG MỤC SÁNG TẠO, ĐẠI CẢNH INTRO/OUTRO, SỬA LỖI HÌNH HỌA & TỐI ƯU UX CUỐI CÙNG TỪ 4 ẢNH CHỤP MÀN HÌNH — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4V_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4V.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4V.md` với bảng 13 hạng mục (`4V-01` đến `4V-13`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4V_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4V.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4V_SPEC_AND_PROMPT.md` cho cả 13 hạng mục:**
>
>    * **`4V-01` (`src/ui/settings-modal.ts`, `src/core/config.ts`, `src/modes/claw/index.ts` — Loại bỏ mục chỉnh "Tốc độ máy gắp (Claw Speed)" trong Setting [Ảnh 1 `image_c0f4ed.png`]):**
>      + **Yêu cầu**: Tốc độ máy gắp hiện tại đã vừa đẹp rồi, hãy xóa bỏ hoàn toàn mục `"Tốc độ máy gắp (Claw Speed)"` (gồm tiêu đề, mô tả và 3 thẻ radio `🐢 Chậm (0.6x — Mặc định)`, `🐇 Vừa (0.85x)`, `⚡ Nhanh (1.1x)`) khỏi giao diện `SettingsModal` (`src/ui/settings-modal.ts`).
>      + Khóa mặc định tốc độ chuẩn hiện tại (`clawSpeed = 'slow'` / hệ số `1.0` chuẩn hiện hành) ở tầng ngầm trong `src/core/config.ts` để code sạch gọn và giao diện Setting bớt dài dòng.
>
>    * **`4V-02` (`src/world/props.ts` — Thiết kế lại toàn diện Xe Bán Bánh Mì Que chuẩn Chibi Street Food Cart xịn sò, bắt mắt [Ảnh 4 `image_c16c95.png`]):**
>      + **Chẩn đoán từ Ảnh 4 (`image_c16c95.png`)**: Xe bán bánh mì que hiện tại chỉ là một khối hộp chữ nhật màu nâu phẳng lì, bên trên cắm 1 cây cột giữa tủ kính đỡ hình tam giác màu hồng, 2 bánh xe là 2 nửa hình tròn trắng đơn điệu, nhìn quá thô và lạc quẻ so với độ chi tiết của phố NEU.
>      + **Cách thiết kế lại bắt buộc trong `createBanhMiCart()` (`src/world/props.ts`)**:
>        1. **Mái Bạt Kẻ Sọc Pháp-Việt Có Diềm Lượn Sóng (`Scalloped Striped Awning`)**: Thay hình tam giác nhọn bằng mái hiên hình thang vòm chia **5 múi sọc xen kẽ Hồng Đào (`#FF8FAB`) – Trắng Kem (`#FFF7F2`)**, mép dưới có hàng diềm lượn sóng tròn (`scalloped valance`) kèm **2 thanh trụ chống bằng gỗ/đồng ở 2 góc tủ** (không cắm 1 cột giữa tủ kính!).
>        2. **Tủ Kính Trưng Bày Ẩm Thực Sống Động**:
>           - Khung tủ màu kem ấm `#FFF0EA` viền `#6B3A5B`, mặt kính trong suốt có 2 vệt lóa sáng trắng chéo.
>           - Bên trong tủ kính: Khay xếp **5 ổ bánh mì que thon dài vàng ruộm (`#FFE082` pha vỏ bánh nướng `#FFB703` có rạch khía chéo đặc trưng)**, bên trái có **hũ pate/bơ & chảo nướng nhỏ bốc 2 làn khói trắng mềm mại**, bên phải có **2 chai tương ớt đỏ (`#FF758F`) & sốt bơ trứng vàng (`#FFE082`)** cùng ống đựng túi giấy xi-măng.
>        3. **Thân Xe Ốp Gỗ, Bảng Hiệu Nổi & Bánh Xe Nan Hoa Cổ Điển**:
>           - Thân dưới ốp ván gỗ sọc dọc màu Caramel ấm (`0xC87D55` & `0xB56545`), chính giữa gắn **Bảng Hiệu Đèn Hộp Bo Tròn nền kem `#FFF7F2` viền kép `#F72585` & `#6B3A5B`** in dòng chữ **`"BÁNH MÌ QUE"`** (`fontWeight: '800'`) kèm 2 ngôi sao nhỏ hai bên.
>           - Bên hông trái có **tay đẩy xe bằng gỗ**; phía dưới có **chân chống đứng** và **2 bánh xe tròn đầy đủ** (lốp `#6B3A5B`, vành vàng bơ `#FFE082`, 4 nan hoa chữ thập và trục tâm) kèm bóng đổ mặt đất.
>
>    * **`4V-03` (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts` — Mode Gắp Thú (`claw`): Thêm Đại Cảnh Intro Vũ Trụ "The Void" [Sấm chớp, Hoa cuốn, Đại Cổng Hư Không phun vật thể / Ký hiệu Toán TOKT] trước khi mở các Cổng Bé gắp người + Giảm nhẹ thời gian chờ treo người ở cuối):**
>      + **1. Bổ sung Pha 0 — Đại Cảnh Intro Vũ Trụ & Khe Nứt Hư Không (`Cosmic Void Intro`, `2050ms`)**:
>        - Hiện tại vào Mode Gắp Thú là mở ngay các cổng bé gắp người nên cảm giác toàn bộ diễn biến hơi nhanh và thiếu màn dạo đầu hoành tráng.
>        - **Thiết kế Pha 0 (`2050ms`) ngay đầu `ClawMode.run(ctx)`**:
>          + **Nhịp 0A (`0ms -> 750ms` — Bầu Trời Hoá Hư Không, Sấm Chớp Không Gian & Lốc Hoa Anh Đào Bị Cuốn Ngược Lên Trời)**:
>            - Làm tối sâu bầu trời (`backdrop.dim(0.68)`), hiện **36 ngôi sao vũ trụ & tinh vân Hư Không (`#562B46`, `#D8B4E2`, `#F72585`)** lấp lánh trên nền trời.
>            - Phóng **5 tia sét Hư Không (`Void Arcane Lightning Bolts` màu `#F72585`, `#98E4D6`, `#FFE082`)** rạch ngang bầu trời kèm tiếng sấm rền không gian (`audio.play('ufo_arrive')`) và rung nhẹ camera.
>            - Từ khắp mặt phố bên dưới, **28 cánh hoa anh đào và hạt linh quang bị lực hấp dẫn Hư Không cuốn bay xoáy ngược từ dưới đất hội tụ lên tâm bầu trời `(960, 175)`**!
>          + **Nhịp 0B (`750ms -> 2050ms` — Đại Cổng Hư Không Mẹ [`Mother Void Gate`] Mở Ra & Phun Vật Thể / Ký Hiệu Toán Học TOKT)**:
>            - Tại chính giữa đỉnh bầu trời `(960, 175)`, vết nứt không gian bung mở thành **Đại Cổng Hư Không Mẹ khổng lồ (`rx = 165px, ry = 54px`, to gấp 2.5 lần cổng thường)** với con mắt Hư Không và đĩa xoáy vực thẳm ở tâm.
>            - Từ trong lòng Đại Cổng Mẹ **phun/bắn tung ra 14–16 vật thể bay tỏa hình vòm ra khắp bầu trời rồi lơ lửng**:
>              * **Ở Chế độ Thường (`!ctx.config.toktMode`)**: Phun ra **14 Vật Thể Vũ Trụ & Hư Không (`Void Relics`: Tinh thể Hư Không hình thoi tím-hồng, Mảnh thiên thạch phát sáng, Sao băng 4 cánh vàng bơ, Khối Lập Phương Không Gian)** xoay lơ lửng giữa bầu trời!
>              * **Ở Chế độ `TOKT` (`ctx.config.toktMode === true`)**: Từ Đại Cổng Mẹ trào ra **16 Ký Hiệu Toán Kinh Tế cỡ lớn (`∫`, `∑`, `π`, `∞`, `√`, `Δ`, `f(x)`, `eˣ`, `∂`, `λ`, `σ`, `lim`, `∇`, `±`, `μ`, `≈`)** có viền sắc nét kín 100%, vừa xoay vừa bay tỏa ra lơ lửng khắp không trung!
>            - Cuối Nhịp 0B, Đại Cổng Mẹ phóng các tia sét năng lượng xuống những vị trí mục tiêu, lúc này mới bắt đầu mở **các Cổng Bé (`Minor Void Portals`)** để phóng càng gắp từng người!
>      + **2. Giảm nhẹ Timing treo người ở cuối Mode Gắp Thú (Đang chờ hơi lâu)**:
>        - Trong `computeSequentialVoidPortalTimeline()` và cuối `ClawMode.run()` (`src/modes/claw/index.ts`):
>          + Giảm `holdAfterAllAlignedMs` từ `1800ms` xuống **`1000ms * dramaFactor`**.
>          + Giảm bước chờ bảo hiểm cuối hàm từ `900ms` xuống **`350ms`**.
>          + Nhờ đó sau khi người cuối cùng vừa tele ra hàng ngang căn chỉnh, đội hình đứng khoe tên vừa đẹp (`~1.2 giây`) rồi thu gọn vào cổng kết thúc ngay, không bị treo chờ lâu!
>
>    * **`4V-04` (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts` — Mode Bồ Nông (`pelican`): Cho Bồ Nông chuyển chỗ sang người khác chậm đi 1 chút cảm giác bay thật + Khóa đúng 1 kích cỡ duy nhất [sửa lỗi mới xuất hiện thì to, sang gắp người thì bé lại] + Tối ưu vị trí đánh rắm NÉ NGƯỜI RA, không che người):**
>      + **1. Bồ Nông chuyển chỗ sang người khác chậm hơn, bay lượn có quỹ đạo thật (`True-Flight Swoop`)**:
>        - Tăng khoảng thời gian di chuyển & gắp mỗi người `perVictimSnatchGapMs` từ `920ms` lên **`1350ms * dramaFactor`**.
>        - Thay vì dùng công thức lerp tắt `root.x += (targetX - root.x) * 0.18` (làm Bồ Nông giật vọt đi ở những frame đầu), hãy lưu điểm xuất phát `(fromX, fromY)` từ vị trí người vừa gắp trước đó và nội suy theo hàm **`easeInOutSine(flightT)` kết hợp đường lượn vòng cung trên không (`arcLiftY = -Math.sin(flightT * Math.PI) * 65`)** và góc nghiêng thân theo vận tốc bay để Bồ Nông vỗ cánh lượn nhịp nhàng từ người này sang người tiếp theo như chim thật!
>      + **2. Sửa dứt điểm lỗi Bồ Nông lúc mới xuất hiện thì TO, sang động tác gắp người thì BÉ lại**:
>        - **Nguyên nhân gốc rễ**: Lúc mới tạo hoặc bay vào, `pelicanActor.root.scale` đang nhân với `actorScale` (`1.35x` hoặc `1.4x`), nhưng khi bước vào nhịp gắp/hất người (`pelicanActor.root.scale.set(0.92, 1.14)`) và nhịp rặn đánh rắm (`scale.set(1 + charge * 0.25, 1 - charge * 0.20)`), code lại gán cứng quanh `1.0` mà **quên nhân với tỷ lệ gốc `BASE_PELICAN_SCALE`**, làm Bồ Nông bị tụt kích thước nhỏ đi mất ~30%!
>        - **Cách sửa bắt buộc**: Đặt hằng số cố định **`const BASE_PELICAN_SCALE = 1.25;`** ngay trong `PelicanActor` và `PelicanMode`. Mọi phép gán `pelicanActor.root.scale.set(...)` ở tất cả các pha (mới xuất hiện, đang bay, cúi mỏ gắp, hất cổ ném, rặn đánh rắm, bay thoát) **BẮT BUỘC phải nhân với `BASE_PELICAN_SCALE`** (`scale.set(dir * BASE_PELICAN_SCALE * squashX, BASE_PELICAN_SCALE * squashY)`). Đảm bảo Bồ Nông giữ **đúng 1 kích cỡ đồng nhất 100%** từ đầu đến cuối!
>      + **3. Tối ưu vị trí Đánh Rắm của Bồ Nông NÉ NGƯỜI RA, tuyệt đối không che người**:
>        - **Nguyên nhân**: Hiện tại các nhân vật đang treo lơ lửng ở `hoverY = 225`, còn Bồ Nông bay ra `(960, 155)` ngay sát trên đầu người và phun đám mây rắm thẳng xuống vùng `y = 175..320`, làm mây rắm và thân Bồ Nông che khuất người đang lơ lửng ở giữa!
>        - **Cách sửa bắt buộc**:
>          + Hạ độ cao lơ lửng của hàng người xuống **`hoverY = 340..375`** (tầm nhìn thoáng giữa màn hình).
>          + Đặt container đám mây rắm `fartCloudGfx` ở **Layer PHÍA SAU nhân vật bị bắt (`fartCloudGfx.zIndex = 35 < capturedVictimsLayer.zIndex = 60`)**.
>          + Ở Pha 2 (Đánh rắm), cho Bồ Nông bay lên vị trí **cao hẳn phía trên `(x = 760, y = 108)` (lệch nhẹ khỏi trục mặt của người ở giữa và cao hơn đầu người tới `235px`!)**, xoay mông chĩa chếch lên/ngang để các múi mây rắm đặc chỉ bung ở vùng trời cao (`y ∈ [75, 225]`, **né hoàn toàn vùng `y = 300..420` của các nhân vật**), chỉ có 3 vòng sóng xung kích mảnh và các hạt toán học/hoa anh đào lan tỏa qua đội hình làm mọi người rơi xuống!
>
>    * **`4V-05` (`src/modes/claw/index.ts`, `src/modes/pelican/index.ts` — Mode Gắp Thú & Bồ Nông khi ở chế độ Gắp 1 Người [`total === 1`]: Sửa lỗi người được chọn bị lệch phải, bắt buộc căn đúng CENTER chính giữa màn hình):**
>      + **Nguyên nhân gốc rễ**:
>        - Trong `computeClawTeleportShowcaseSlot(index, total, stageBounds)` (`src/modes/claw/index.ts`) và `computePelicanMidAirHoverSlot(index, total, stageBounds)` (`src/modes/pelican/index.ts`), hoặc khi nhân vật được gắn vào `PortalClawActor` / `PelicanMode`, khi `total === 1`:
>          1. Biến `stageBounds` có `xMin` hoặc `xMax` lệch nhẹ, hoặc hàm cộng thêm `honeycombOffset` (`+26px`), hoặc khi treo/lơ lửng cộng thêm dao động ngang `Math.cos(...) * 14` / `Math.sin(swing) * 14`, hoặc `victim.built.root.x` còn giữ độ lệch từ lúc chạy hoảng loạn, hoặc Bồ Nông bay tới `originX - 48` đẩy tâm nhìn lệch sang phải!
>      + **Cách sửa bắt buộc**:
>        - Trong cả `computeClawTeleportShowcaseSlot` (Mode Gắp Thú) VÀ `computePelicanMidAirHoverSlot` (Mode Bồ Nông):
>          + Khi `total === 1`: Khóa cứng tọa độ ngang đích tại **Chính Giữa Màn Hình Tuyệt Đối**:
>            `const centerScreenX = 960; // (0 + 1920) / 2`
>            `showcaseX = centerScreenX; hoverX = centerScreenX;`
>          + Khi `total === 1`, đặt biên độ lắc ngang `bobX = 0`, `swingX = 0`, `victim.built.root.x = 0`, `victim.root.x = centerScreenX`, `victim.x = centerScreenX`, và `stage.syncWinnerNamePillPosition(victim)` căn đúng `x = 960` để người duy nhất được chọn cùng bảng tên của họ **nằm ngay ngắn 100% ở chính giữa màn hình (`CENTER`)**!
>
>    * **`4V-06` (`src/modes/tsunami/underwater.ts`, `src/modes/tsunami/index.ts` — Mode Tsunami: Rải đều đàn cá khắp màn hình [xóa lỗi cá gom lại 1 chỗ] & Làm các Ký hiệu Toán học ở Chế độ TOKT hiển thị RÕ HƠN, NHIỀU HƠN, trôi nổi rải rác cùng đàn cá):**
>      + **1. Rải đều đàn cá khắp màn hình (Chống gom cụm 1 chỗ)**:
>        - Trong `src/modes/tsunami/underwater.ts`, tìm hàm khởi tạo và cập nhật Boids của đàn cá:
>          + Khởi tạo vị trí ban đầu của đàn cá theo **Lưới Phân Tầng Ngẫu Nhiên (`Stratified Grid`: 6 cột ngang × 4 tầng dọc trên toàn khung `1920×1080`)** để ngay khi nước dâng lên, cá xuất hiện rải đều khắp mọi góc màn hình.
>          + Trong hàm cập nhật Boids mỗi frame: **Tắt hoặc giảm tối đa lực tụ bầy (`cohesion = 0`)**, tăng bán kính đẩy tách nhau (`separationDist = 115px`, `separationForce = 0.085`) và cho mỗi chú cá giữ tầng độ sâu `baseDepthY` riêng (`y` dao động hình sin quanh `baseDepthY` của nó thay vì lao vào tâm đàn), đảm bảo đàn cá **bơi rải rác khắp màn hình, không bao giờ gom cục lại 1 chỗ**!
>      + **2. Ký hiệu Toán học ở Chế độ TOKT trong Tsunami: NHIỀU HƠN (28 ký hiệu), RÕ HƠN (`28px–36px`) & Trôi nổi rải rác cùng đàn cá**:
>        - Tăng số lượng ký hiệu toán học trong `spawnSwimmingToktMathSymbols()` từ `12` lên **`28 ký hiệu`** (`∫`, `∑`, `π`, `∞`, `f(x)`, `Δ`, `√`, `∂`, `λ`, `σ`, `eˣ`, `μ`, `∇`, `lim`, `±`, `≈`, `α`, `β`, `θ`, `Ω`, `dx`, `dy`, `∏`, `∈`, `∀`, `∃`, `ℝ`, `ℚ`).
>        - Phân bổ tọa độ `(startX, baseY)` của 28 ký hiệu bằng thuật toán **7 cột × 4 hàng có jitter ngẫu nhiên (`x ∈ [95, 1825]`, `y ∈ [200, 940]`)** để chúng trôi nổi rải rác đều khắp toàn bộ mặt nước cùng đàn cá!
>        - Tăng kích thước chữ lên **`fontSize = 28px .. 35px`**, dùng hàm `createSyncedMathPixiText` có **viền kín 100% dày `5px` màu `#6B3A5B` + hào quang sáng kem `#FFF7F2`** để nhìn rõ mồn một giữa làn nước!
>
>    * **`4V-07` (`src/modes/aura-dog/index.ts`, `src/modes/aura-dog/aura-dog-actor.ts` — Mode Cụ Chó (`aura-dog`): Thêm Đại Cảnh Intro [Cụ Chó đi từ trên xuống + Bão Hoa Anh Đào lướt qua màn hình + Pháp Trận Thái Cực Kung Fu Panda] rồi mới bốc người + Thêm Outro Hoa Anh Đào lướt chuyển cảnh kiểu Điện Ảnh ở cuối):**
>      + **Thiết kế lại nhịp độ Mode Cụ Chó chậm rãi, uy nghiêm với Intro & Outro Điện Ảnh (*Kung Fu Panda* Vibe)**:
>        1. **Pha 1 — Intro Khai Mở: Bão Hoa Anh Đào Lướt Qua Màn Hình & Cụ Chó Từ Từ Giáng Trần (`Sakura Wind Wipe & Slow Celestial Descent`, `2100ms`)**:
>           - Ngay khi bắt đầu Mode Cụ Chó: Phát âm thanh Sáo Trúc & Chuông Ngọc ngân vang; một **luồng 45 cánh hoa anh đào lớn nhỏ kèm 4 dải lụa gió hồng phấn (`Sakura Wind Ribbons`) bay lướt vút ngang qua toàn bộ màn hình từ phải sang trái (`x: 2050 -> -180`)**.
>           - Đồng thời, **Cụ Chó cưỡi Đài Vân Vũ từ từ đi xuống** từ đỉnh màn hình (`y: -150 -> 235` trong suốt `1550ms` theo đường cong `easeOutCubic` khoan thai, vừa đi xuống vừa vuốt râu và xoay nhẹ trượng gỗ đào).
>           - Khi Cụ Chó dừng tại `(960, 235)`: Phía sau lưng Cụ Chó bung mở **Pháp Trận Thái Cực Hoa Đào (`Mystic Tai-Chi Peach Mandala` bán kính `145px`)** xoay chậm tỏa ánh vàng kim `#FFE082` & hồng đào `#FF8FAB`, gõ trượng phát 3 vòng sóng âm linh khí lan khắp phố (`550ms`) — hoàn tất màn Intro cực kỳ mãn nhãn rồi mới bắt đầu bốc người!
>        2. **Pha 2 — Lần Lượt Điểm Hóa & Nâng Người Lên Bệ Hoa (`Sequential Lift`, tăng nhẹ khoảng trễ `680ms/người` cho khoan thai)**.
>        3. **Pha 3 — Hội Tụ Linh Khí & Hoa Đào Xoáy Quanh Đội Hình (`1650ms`)**.
>        4. **Pha 4 — Cùng Cụ Chó Phi Thăng Lên Trời Theo Đội Hình Hình Nón (`1850ms`)**.
>        5. **Pha 5 — Outro Chuyển Cảnh Điện Ảnh: Cánh Hoa Anh Đào Cận Cảnh Lướt Ngang Ống Kính (`Cinematic Foreground Sakura Petal Wipe Outro`, `950ms`)**:
>           - Ngay khi Cụ Chó và đội hình vừa bay vút lên tầng mây: Một **cơn gió 28 cánh hoa anh đào đi kèm 3 Cánh Hoa Anh Đào Cận Cảnh Cỡ Lớn (`Hero Foreground Petals`, `size = 26px..38px` ngay sát tiền cảnh kèm vệt sáng vàng kim)** bay uốn lượn lướt ngang qua màn hình như cảnh chuyển tiếp kinh điển trong phim điện ảnh *Kung Fu Panda*, rồi mới mở bảng Kết Quả!
>
>    * **`4V-08` (`src/world/style/font-sync.ts`, `src/world/tokt-monument.ts`, `src/world/victim-tokt-overlay.ts`, `src/modes/tsunami/underwater.ts`, `src/modes/pelican/index.ts`, `src/modes/claw/index.ts` — Chỉnh lại hiệu ứng các Ký hiệu Toán học: Sửa dứt điểm lỗi đường viền bị đứt/thiếu nét [`viền có viền không` — Ảnh 2 `image_c15d70.jpg`]):**
>      + **Chẩn đoán gốc rễ từ Ảnh 2 (`image_c15d70.jpg`)**:
>        - Nhìn vào các ký hiệu `f(x)`, `π`, `∂`, `Σ`, `∫`, `λ`, `μ` trong `image_c15d70.jpg`: đường viền màu tím mận `#6B3A5B` bị **mất nét ở cạnh trên, cạnh dưới hoặc hai đầu chữ** (nhìn chỗ có viền chỗ không có viền, rất khó nhìn trên nền hồng!).
>        - **Nguyên nhân kỹ thuật**:
>          1. Trong PixiJS v8, khi tạo `TextStyle` với `stroke: { color: 0x6b3a5b, width: 3.5 }`, nếu thiếu `join: 'round'`, `cap: 'round'` và đặc biệt nếu `padding` nhỏ (`padding: 6..8`), PixiJS cắt khung canvas sát vào mép glyph chữ, làm **phần viền `stroke` ở 4 phía trên/dưới/trái/phải của các ký hiệu cong/nghiêng (`∫`, `f(x)`, `∂`, `Σ`, `λ`, `μ`) bị xén cụt mất**!
>          2. Hơn nữa, vẽ 1 lớp `Text` đơn với `stroke` trên các font mảnh làm nét viền không đều.
>      + **Cách sửa bắt buộc (`createSyncedMathPixiText` trong `src/world/style/font-sync.ts`)**:
>        1. Trong `createSyncedPixiText()` và hàm mới `createSyncedMathPixiText()` (`src/world/style/font-sync.ts`):
>           - Tăng **`padding: 18`** (rộng rãi tuyệt đối, 0 bao giờ cắt lẹm vào viền chữ!).
>           - Luôn chuẩn hóa object `stroke` có đủ:
>             `{ color: 0x6B3A5B, width: Math.max(4.5, strokeWidth), join: 'round', cap: 'round', miterLimit: 10 }`
>           - Bổ sung **`dropShadow` cứng sắc nét** (`{ color: 0x6B3A5B, alpha: 0.95, blur: 0, distance: 1.8, angle: Math.PI / 4 }`) để bù kín mọi khe hở góc nhọn của glyph toán học!
>           - Thêm 1 khoảng trắng mỏng `' ' + cleanText + ' '` hoặc lót 1 đĩa hào quang mờ nhẹ phía sau cho các ký hiệu nghiêng (`f(x)`, `∫`, `∂`, `∑`) để **100% ký hiệu toán học ở Đài `TOKT`, Mode UFO, Mode Cụ Chó, Mode Bồ Nông, Mode Gắp Thú và Mode Tsunami đều có đường viền bao quanh dày dặn, liền mạch kín 100% ở mọi góc cạnh**!
>
>    * **`4V-09` (`src/ui/overlay.ts`, `src/world/scene.ts`, `src/world/person-sprite.ts` — Xóa bỏ chế độ Debug "Z-Order chân người / Track hướng đi" từ xưa trong menu `Debug`):**
>      + Tìm và xóa bỏ hoàn toàn mục bật/tắt debug **Z-Order chân người / Track hướng đi** trong menu dropdown `Debug` (`src/ui/overlay.ts`) cũng như hàm vẽ vạch/chữ debug z-order chân người trong `src/world/scene.ts` và `src/world/person-sprite.ts`.
>
>    * **`4V-10` (`src/ui/backdrop-sandbox-modal.ts` / `src/ui/overlay.ts`, `src/world/neu-backdrop.ts`, `src/ui/settings-modal.ts`, `src/core/types.ts`, `src/core/config.ts` — Làm Cây Phân Cấp Cha–Con 3 Cấp cho Background NEU [Tòa A2 + Nhà Văn Hóa] trong Chế độ Thử Nền `F6` & Thêm công tắc `"BG NEU"` trong Setting cạnh mục `20/10` và `TOKT`):**
>      + **1. Trong `src/world/neu-backdrop.ts` — Chuẩn hóa các Layer của cả Tòa nhà A2 VÀ Nhà Văn Hóa (Hội trường A)**:
>        - Tách rõ các layer con của **Nhà Văn Hóa / Hội trường A (`hoiTruongA`)** tương tự như **Tòa nhà A2 (`toaA2`)**:
>          + **Cấp 1 (Root)**: `neuCampusRoot` (`BG NEU` — bao gồm cả Tòa nhà A2 và Nhà Văn Hóa / Hội trường A).
>          + **Cấp 2 (2 Nhánh Tòa Nhà)**:
>            - `toaA2Root`: Toàn bộ Tòa nhà A2 NEU (bên phải).
>            - `nhaVanHoaRoot`: Toàn bộ Nhà Văn Hóa / Hội trường A NEU (bên trái).
>          + **Cấp 3 (Chi tiết từng tòa nhà)**:
>            - *Chi tiết Tòa nhà A2*: `a2_shadow` (Bóng đổ), `a2_mainBody` (Khối thân chính & Lam nắng), `a2_glassBridge` (Khối kính & Cầu nối), `a2_roofSign` (Mái vòm & Biển NEU), `a2_entrance` (Cổng & Bậc tam cấp), `a2_treesLights` (Cây & Đèn khuôn viên).
>            - *Chi tiết Nhà Văn Hóa / Hội trường A*: `nvh_shadow` (Bóng đổ), `nvh_wallsPillars` (Khối tường vàng & Cột trụ), `nvh_redRoof` (Mái ngói đỏ & Đỉnh mái), `nvh_bannersSigns` (Biển hiệu & Băng rôn), `nvh_stairsDoors` (Cửa chính & Bậc thềm), `nvh_buntingFlags` (Cờ dây trang trí).
>      + **2. Trong Chế độ Thử Nền `F6` (`BackdropSandboxModal` / `overlay.ts`)**:
>        - Hiển thị **Cây Phân Cấp Cha–Con 3 Cấp (`Collapsible/Indented 3-Level Parent-Child Checkbox Tree`)**:
>          + **Cấp 1**: `[✓] 🏫 Quần thể Kiến trúc NEU (BG NEU — Bật/Tắt Tất Cả)`
>          + **Cấp 2 (Thụt lề cấp 2)**:
>            - `[✓] 🏢 Tòa nhà A2 NEU (Bật/Tắt toàn bộ Tòa A2)` $\rightarrow$ **Cấp 3 (Thụt lề cấp 3)**: 6 checkbox chi tiết của Tòa A2.
>            - `[✓] 🏛️ Nhà Văn Hóa / Hội trường A (Bật/Tắt toàn bộ Nhà Văn Hóa)` $\rightarrow$ **Cấp 3 (Thụt lề cấp 3)**: 6 checkbox chi tiết của Nhà Văn Hóa.
>          + Khi bật/tắt Cấp 1 $\rightarrow$ tự động bật/tắt cả 2 tòa nhà Cấp 2 và toàn bộ chi tiết Cấp 3. Khi bật/tắt một tòa nhà ở Cấp 2 $\rightarrow$ tự động bật/tắt toàn bộ các chi tiết Cấp 3 của tòa nhà đó!
>      + **3. Trong `SettingsModal` (`src/ui/settings-modal.ts`) — Thêm công tắc `"🏫 Nền Trường NEU (BG NEU)"` ngay gần mục `20/10` và `TOKT`**:
>        - Bổ sung trường `neuBgOn: boolean` (mặc định `true`) vào `AppConfig` (`src/core/types.ts`, `src/core/config.ts`).
>        - Trong mục **"🌸 Sự Kiện & Chế Độ Đặc Biệt"** của `SettingsModal` (nơi đang có công tắc `Băng rôn 20/10` và `Chế độ TOKT`), thêm ngay công tắc thứ 3: **`"🏫 Nền Trường NEU (BG NEU — Tòa A2 & Nhà Văn Hóa)"`** để người dùng dễ dàng bật/tắt nhanh toàn bộ cụm kiến trúc NEU (Cấp 1) ngay trong Setting!
>
>    * **`4V-11` (`src/ui/overlay.ts` — Tối ưu hóa Thanh Dưới: Tự động đóng Dropdown chọn Chế độ / Số người / Ghép khi chọn xong hoặc ngay khi ấn phím `Space` để Roll):**
>      + **Vấn đề thực tế**: Ở thanh dưới, khi mở dropdown chọn chế độ (`Chế độ: ...`), nếu chọn chuyển sang chế độ khác mà chưa click vào nền để tắt dropdown (hoặc mở dropdown rồi ấn luôn phím `Space` để Roll), thanh dropdown đó vẫn nằm nguyên trên màn hình trong lúc đang bốc!
>      + **Cách sửa bắt buộc trong `src/ui/overlay.ts`**:
>        1. Viết hàm `public closeAllPopoversAndBlur(): void`:
>           - Đóng sạch 100% mọi dropdown/popover đang mở trên Thanh Dưới (`modeMenu`, `pickCountPopover`, `conditionPopover`), Thanh Trình Chiếu (`presentationModeMenu`) và Top Bar (`debugMenu`).
>           - Nếu `document.activeElement` đang nằm trong `.bottom-bar` hoặc `.presentation-bar`, gọi `(document.activeElement as HTMLElement).blur()` để trả focus về mặt phẳng chính.
>        2. Gọi `this.closeAllPopoversAndBlur()` tại **CẢ 3 NƠI**:
>           - Ngay khi người dùng click chọn một item bất kỳ bên trong dropdown (`Chế độ`, `Mỗi lượt`, `Ghép`).
>           - Ngay dòng đầu tiên của listener bắt phím **`Space`** toàn cục (`window.addEventListener('keydown', ...)`).
>           - Ngay dòng đầu tiên của hàm **`handlePick()` / `triggerPick()`** khi bắt đầu lượt bốc!
>
>    * **`4V-12` (`src/ui/overlay.ts`, `src/ui/index.css` — Sửa dứt điểm lỗi lần đầu tiên nhấn vào `"Mỗi lượt: X người"` ở Thanh Dưới bị lệch hẳn sang trái [Ảnh 3 `image_c168d6.jpg`]):**
>      + **Chẩn đoán từ Ảnh 3 (`image_c168d6.jpg`)**:
>        - Nhìn vào góc trái dưới của `image_c168d6.jpg`: Khi nhấn vào nút `"Mỗi lượt: 1 người ^"` lần đầu tiên, thanh popover `[ 1 người ✓ | 2 người | 3 người | 4 người ... ]` bị nhảy tít sang mép trái màn hình (`left ≈ 32px`), đến lần nhấn thứ 2 mới về giữa!
>        - **Nguyên nhân gốc rễ**: Ở lần nhấn đầu tiên, hàm định vị popover đọc `popoverEl.offsetWidth` (hoặc `getBoundingClientRect().width`) **khi phần tử chưa được render xong hoặc đang bị CSS gán chiều rộng mặc định sai trước khi áp style**, làm phép tính `btnCenter - popWidth / 2` ra số âm và bị hàm `Math.max(24, left)` kẹp cứng ở mép trái màn hình!
>      + **Cách sửa triệt để 100%**:
>        1. Đặt nút `"Mỗi lượt: X người"` nằm trong một thẻ neo tương đối `.bottom-bar-control-anchor { position: relative; display: inline-flex; }` (giống hệt cách neo menu hoặc căn bằng CSS), **HOẶC** nếu dùng `position: fixed`:
>           - Bắt buộc thực hiện quy trình **Đo Kích Thước 2 Pha (`Two-Pass Synchronous + rAF Centering`)**:
>             ```ts
>             popoverEl.style.position = 'fixed';
>             popoverEl.style.width = 'max-content';
>             popoverEl.style.maxWidth = 'min(92vw, 460px)';
>             popoverEl.style.visibility = 'hidden';
>             popoverEl.style.display = 'flex';
>             popoverEl.classList.remove('hidden');
>
>             const alignPopoverToTrigger = () => {
>               const btnRect = triggerBtn.getBoundingClientRect();
>               const popRect = popoverEl.getBoundingClientRect();
>               const popW = popRect.width || popoverEl.offsetWidth || 340;
>               const popH = popRect.height || popoverEl.offsetHeight || 56;
>               const btnCenterX = btnRect.left + btnRect.width * 0.5;
>               const targetLeft = Math.max(
>                 16,
>                 Math.min(window.innerWidth - popW - 16, Math.round(btnCenterX - popW * 0.5))
>               );
>               const targetTop = Math.max(16, Math.round(btnRect.top - popH - 12));
>               popoverEl.style.left = `${targetLeft}px`;
>               popoverEl.style.top = `${targetTop}px`;
>               popoverEl.style.transform = 'none';
>               popoverEl.style.visibility = 'visible';
>             };
>
>             alignPopoverToTrigger();
>             requestAnimationFrame(alignPopoverToTrigger);
>             ```
>           - Đảm bảo **ngay từ lần click đầu tiên sau khi mở web**, popover luôn nằm **chính giữa hoàn hảo ngay phía trên nút `"Mỗi lượt: X người"`**, không bao giờ bị văng sang góc trái!
>
>    * **`4V-13` (`test/phase4v-void-intro-sakura-ui-and-fixes.test.ts` — Bộ Unit Test Kiểm Chứng Toàn Diện Phase 4.V):**
>      + Viết bộ test tự động kiểm tra toàn bộ 12 hạng mục trên (`4V-01` đến `4V-12`) và chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 13/13 hạng mục trong `docs/handoff/PROGRESS_PHASE_4V.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 12 YÊU CẦU TỪ NGƯỜI DÙNG & 4 ẢNH CHỤP MÀN HÌNH

| Mã | Yêu cầu của Người dùng | Chẩn đoán từ Ảnh chụp & Code hiện tại | Giải pháp kỹ thuật & Sáng tạo trong Phase 4.V |
| :---: | :--- | :--- | :--- |
| **`4V-01`** | **Loại bỏ mục chỉnh tốc độ máy gắp ở trong Setting** (`image_c0f4ed.png`). | • Mục `"Tốc độ máy gắp (Claw Speed)"` trong `SettingsModal` có 3 thẻ radio lớn làm dài modal trong khi tốc độ chuẩn hiện tại đã hoàn hảo. | • Xóa khối UI chỉnh tốc độ máy gắp khỏi `SettingsModal`; khóa tốc độ máy gắp ở mức chuẩn hiện tại. |
| **`4V-02`** | **Thiết kế lại xe bán bánh mì que**, nhìn xấu quá (`image_c16c95.png`). | • Trong `image_c16c95.png`, xe bánh mì que chỉ là hình chữ nhật nâu thô sơ, mái tam giác cắm 1 cột giữa tủ, bánh xe là 2 nửa vòng tròn trắng. | • Thiết kế lại `createBanhMiCart()` thành **Xe Bánh Mì Que Chibi Street-Food**: mái bạt sọc Hồng–Kem có diềm lượn sóng + 2 cột chống góc, tủ kính xếp bánh mì que khía chéo, chảo pate bốc khói, chai tương ớt/sốt bơ, bảng hiệu đèn hộp `"BÁNH MÌ QUE"`, tay đẩy gỗ & 2 bánh xe nan hoa. |
| **`4V-03`** | **Mode Gắp Thú (`claw`)**:<br>1. Thêm phần Intro vibe vũ trụ, *The Void*, sấm chớp, hoa cuốn, mở cổng to phun vật thể (ở chế độ TOKT là các ký hiệu toán) rồi mới mở cổng bé gắp người.<br>2. Giảm nhẹ timing treo người ở cuối. | • Hiện vào mode là mở cổng bé gắp luôn nên hơi vội.<br>• Cuối mode đang giữ `holdAfterAllAlignedMs = 1800ms` + `900ms` = `2700ms` hơi lâu. | • **Thêm Pha 0 Intro (`2050ms`)**: Bầu trời sao Hư Không + 5 tia sét tím-hồng + 28 cánh hoa cuốn ngược lên trời $\rightarrow$ Mở **Đại Cổng Hư Không Mẹ (`rx=165`)** tại `(960, 175)` phun ra **16 Tinh thể Vũ trụ (hoặc 16 Ký hiệu Toán học nếu bật TOKT)** bay tỏa khắp trời rồi mới mở các cổng bé gắp người.<br>• Giảm thời gian treo cuối xuống `~1.1s–1.3s`. |
| **`4V-04`** | **Mode Bồ Nông (`pelican`)**:<br>1. Chuyển chỗ sang người khác chậm đi 1 chút, cảm giác bay thật.<br>2. Sửa lỗi mới xuất hiện thì to, sang động tác gắp người thì bé lại (đúng 1 kích cỡ thôi).<br>3. Tối ưu vị trí đánh rắm né người ra, đừng che người. | • Lerp vị trí `0.18` làm Bồ Nông vọt nhanh giữa các mục tiêu.<br>• Lúc đầu `scale` nhân `actorScale` (`1.35x`), lúc gắp/đánh rắm lại gán cứng `scale.set(0.92, 1.14)` quanh `1.0` làm Bồ Nông bị bé đi.<br>• Bồ Nông đứng ở `(960, 155)` phun rắm đè lên người ở `hoverY = 225`. | • Tăng `perVictimSnatchGapMs = 1350ms` + bay theo đường lượn hình cung `easeInOutSine`.<br>• Khóa hằng số **`BASE_PELICAN_SCALE = 1.25`** nhân vào mọi phép `scale.set(...)` ở tất cả các pha.<br>• Hạ hàng người xuống `hoverY = 345`, đưa Bồ Nông lên cao `(760, 108)` và đặt `fartCloudGfx` ở layer sau người để mây rắm không bao giờ che người! |
| **`4V-05`** | **Mode Gắp Thú & Bồ Nông khi bốc 1 người (`total === 1`)**: Cảm giác vẫn bị lệch phải, muốn người được chọn phải ở **Center**. | • Khi `total === 1`, công thức chia lưới vẫn cộng offset tổ ong (`+26px`), dao động ngang `cos/sin` hoặc lệch `built.root.x` từ lúc chạy. | • Khi `total === 1`, khóa cứng `showcaseX = 960`, `hoverX = 960`, `bobX = 0`, `swingX = 0`, `victim.built.root.x = 0` để nhân vật và bảng tên nằm chính giữa màn hình 100%. |
| **`4V-06`** | **Mode Tsunami**: Cho các ký hiệu toán học ở chế độ TOKT hiển thị rõ hơn, nhiều hơn, trôi nổi cùng đàn cá nhưng phải rải rác ra (cá đang bị gom lại 1 chỗ). | • Lực `cohesion` của Boids kéo cá gom thành 1 cụm; ký hiệu toán học mới chỉ có 12 cái và xếp theo vạch ngang hẹp. | • Tắt `cohesion`, tăng `separation` và chia lưới 6×4 để đàn cá rải đều toàn màn hình.<br>• Tăng lên **28 Ký hiệu Toán học cỡ lớn (`28px–35px`, viền kép kín)** phân bố theo lưới Stratified Jitter 7×4 trôi nổi rải rác khắp mặt nước cùng đàn cá. |
| **`4V-07`** | **Mode Cụ Chó (`aura-dog`)**: Bắt đầu là Cụ Chó đi xuống + 1 loạt hoa anh đào lướt qua màn hình tạo phần Intro + hiệu ứng vibe *Kung Fu Panda* rồi mới gắp người; kết thúc có thêm 1 lần hoa anh đào / cánh hoa lướt chuyển cảnh kiểu phim ảnh. | • Hiện tại Cụ Chó bay vào hơi nhanh (`1050ms`) và bốc người ngay, thiếu màn dạo đầu và kết thúc điện ảnh. | • **Intro (`2100ms`)**: Bão 45 cánh hoa anh đào + dải lụa gió lướt ngang màn hình, Cụ Chó từ từ giáng trần (`1550ms`) và khai mở **Pháp Trận Thái Cực Hoa Đào** xoay sáng sau lưng rồi mới điểm hóa bốc người.<br>• **Outro (`950ms`)**: Làn hoa anh đào kèm **3 Cánh Hoa Cận Cảnh Khổng Lồ (`Hero Foreground Petals`)** lướt qua ống kính chuyển cảnh kiểu phim ảnh. |
| **`4V-08`** | **Hiệu ứng các ký hiệu toán học**: Line viền chưa đầy đủ, khó nhìn, kiểu viền có viền không (`image_c15d70.jpg`). | • Trong `image_c15d70.jpg`, các chữ `f(x)`, `π`, `∂`, `Σ`, `∫`, `λ` bị cắt cụt mất viền ở ме́p trên/dưới/cạnh bên do `padding` trong `TextStyle` quá nhỏ và thiếu `join: 'round'`, `cap: 'round'`, `dropShadow`. | • Nâng cấp `createSyncedMathPixiText()` với `padding: 18`, `stroke: { color: 0x6B3A5B, width: 4.8, join: 'round', cap: 'round' }` + `dropShadow` cứng bù góc và khoảng đệm `' ' + sym + ' '`, đảm bảo viền bao kín 100% mọi ký hiệu toán học. |
| **`4V-09`** | **Menu Debug**: Xóa chế độ Z-Order chân người để track hướng đi từ xưa. | • Tính năng đi bộ đã xong, giữ mục debug Z-Order chân người làm rối menu Debug. | • Xóa sạch mục toggle Z-Order chân người trong menu `Debug` (`overlay.ts`) và code vẽ debug tương ứng. |
| **`4V-10`** | **Debug Thử Nền `F6` & Setting**: Làm cây phân cấp Cha–Con 3 cấp (Cấp 1: Cả 2 tòa nhà BG NEU; Cấp 2: Tòa A2 & Nhà Văn Hóa; Cấp 3: Các chi tiết từng tòa) và thêm công tắc bật/tắt `BG NEU` trong Setting gần mục `20/10`, `TOKT`. | • Hiện `F6` mới chỉ có bật/tắt các layer của Tòa A2, thiếu Nhà Văn Hóa (Hội trường A) và thiếu công tắc tổng trong Setting. | • Tách layer chi tiết cho cả Tòa A2 và Nhà Văn Hóa.<br>• Dựng cây Cha–Con 3 cấp trong `F6`.<br>• Thêm công tắc **`"🏫 Nền Trường NEU (BG NEU)"`** ngay cạnh `Băng rôn 20/10` và `TOKT` trong `SettingsModal`. |
| **`4V-11`** | **Dropdown chọn chế độ ở Thanh Dưới**: Nếu chọn chuyển sang cái khác mà chưa click vào nền để tắt dropdown, ấn `Space` để roll thì dropdown vẫn ở đó. | • Khi ấn `Space` hoặc chọn xong item, popover chưa tự đóng hoặc nút vẫn giữ focus. | • Gọi `closeAllPopoversAndBlur()` ngay khi chọn item VÀ ngay dòng đầu tiên khi nhấn `Space` hoặc bắt đầu `handlePick()` để mọi dropdown tự đóng gọn ngay lập tức. |
| **`4V-12`** | **Nút `"Mỗi lượt: X người"` ở Thanh Dưới**: Lần đầu tiên nhấn vào bị lệch hẳn sang trái (`image_c168d6.jpg`), sau lần đó mới chỉnh về giữa. | • Lần đầu mở, `popoverEl.offsetWidth` được đọc trước khi phần tử kịp layout nên trả về sai, làm vị trí `left` bị kẹp về mép trái `32px`. | • Dùng cơ chế đo kích thước 2 pha (`visibility: hidden` + `display: flex` $\rightarrow$ đo `getBoundingClientRect()` $\rightarrow$ căn giữa theo `btnRect` + chạy lại trong `requestAnimationFrame`) để ngay lần nhấn đầu tiên đã nằm chính giữa 100%! |

---

## PHẦN 3: CODE MẪU CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.V)

### 3.1. Code mẫu `4V-01`: Xóa Mục Chỉnh Tốc Độ Máy Gắp Trong `SettingsModal` (`src/ui/settings-modal.ts`, `src/core/config.ts`)

```typescript
// 1. Trong src/ui/settings-modal.ts:
// Tìm và XÓA BỎ HOÀN TOÀN hàm/khối code tạo dòng cài đặt "Tốc độ máy gắp (Claw Speed)"
// (xóa cả tiêu đề "Tốc độ máy gắp (Claw Speed)", mô tả "Điều chỉnh tốc độ di chuyển và thả càng..."
// và 3 thẻ radio 🐢 Chậm 0.6x / 🐇 Vừa 0.85x / ⚡ Nhanh 1.1x).

// 2. Trong src/core/config.ts:
// Giữ hằng số mặc định trong DEFAULT_CONFIG:
// clawSpeed: 'slow' (tương ứng tốc độ chuẩn hiện tại đang vừa đẹp), không cần hiển thị trong UI Setting nữa.
```

---

### 3.2. Code mẫu `4V-02`: Thiết Kế Lại Xe Bán Bánh Mì Que Chuẩn Chibi Street Food Cart Xịn Sò (`src/world/props.ts`)

```typescript
// Trong src/world/props.ts — Thay thế hoàn toàn hàm createBanhMiCart(scale = 1):
export function createBanhMiCart(scale = 1): Container {
  const c = new Container();
  const s = scale;
  const outer = StyleKit.getOuterStrokeOptions(125 * s);
  const inner = StyleKit.getInnerStrokeOptions(125 * s);

  // 1. Bóng đổ mặt đất êm ái dưới gầm xe:
  const shadowG = new Graphics();
  shadowG
    .ellipse(0, 32 * s, 38 * s, 7.5 * s)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.20 });
  c.addChild(shadowG);

  // 2. Hai cột chống mái hiên ở 2 góc tủ (Thay cho cây cột cắm giữa tủ kính xấu xí ở bản cũ!):
  const polesG = new Graphics();
  polesG
    .roundRect(-27 * s, -48 * s, 3.6 * s, 50 * s, 1.5 * s)
    .roundRect(23.4 * s, -48 * s, 3.6 * s, 50 * s, 1.5 * s)
    .fill(0xFFF0EA)
    .stroke(inner);
  // Tay đẩy xe bằng gỗ bên hông trái & chân chống phụ bên phải:
  polesG
    .roundRect(-37 * s, 0 * s, 10 * s, 4.5 * s, 2 * s)
    .fill(0xC87D55)
    .stroke(inner);
  polesG
    .moveTo(22 * s, 22 * s)
    .lineTo(22 * s, 31 * s)
    .moveTo(18 * s, 31 * s)
    .lineTo(26 * s, 31 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.8 * s, cap: 'round' });
  c.addChild(polesG);

  // 3. Tủ kính trưng bày bánh mì que, chảo pate bốc khói & chai tương ớt (Display Cabinet):
  const cabinetG = new Graphics();
  // Khung tủ kính bo góc:
  cabinetG
    .roundRect(-28 * s, -24 * s, 56 * s, 26 * s, 5 * s)
    .fill({ color: 0xFFF7F2, alpha: 0.92 })
    .stroke(outer);
  // Nền kính xanh ngọc nhạt trong trẻo:
  cabinetG
    .roundRect(-25 * s, -21 * s, 50 * s, 20 * s, 3.5 * s)
    .fill({ color: 0xE8F8F5, alpha: 0.75 });

  // Kệ giữa tủ kính:
  cabinetG
    .moveTo(-25 * s, -9 * s)
    .lineTo(25 * s, -9 * s)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.8 * s, alpha: 0.65 });

  // 5 Ổ Bánh Mì Que thon dài vàng giòn có khía mặt bánh đặc trưng:
  const baguetteX = [-18, -11, -4, 3, 10];
  for (const bx of baguetteX) {
    cabinetG
      .roundRect(bx * s, -19.5 * s, 5.2 * s, 10 * s, 2.6 * s)
      .fill(0xFFB703)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.5 * s });
    // Khía bánh mì que:
    cabinetG
      .moveTo((bx + 1.2) * s, -16 * s)
      .lineTo((bx + 4.0) * s, -14.5 * s)
      .moveTo((bx + 1.2) * s, -13 * s)
      .lineTo((bx + 4.0) * s, -11.5 * s)
      .stroke({ color: 0xFFF7F2, width: 1.1 * s, cap: 'round' });
  }

  // Chai tương ớt đỏ (#FF758F) & Chai sốt bơ vàng (#FFE082) ở góc phải tủ:
  cabinetG
    .roundRect(12.5 * s, -17.5 * s, 4.8 * s, 8 * s, 1.5 * s)
    .fill(0xFF758F)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(18.2 * s, -16.5 * s, 4.5 * s, 7 * s, 1.5 * s)
    .fill(0xFFE082)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Ngăn dưới: Hũ pate béo ngậy + Tập túi giấy xi-măng bọc bánh mì que:
  cabinetG
    .roundRect(-21 * s, -7 * s, 14 * s, 5.5 * s, 2 * s)
    .fill(0xD8B4E2)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });
  cabinetG
    .roundRect(4 * s, -7.5 * s, 16 * s, 6 * s, 1.5 * s)
    .fill(0xFFE6DD)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 1.4 * s });

  // Vệt phản quang chéo trên mặt kính:
  cabinetG
    .moveTo(-21 * s, -19 * s)
    .lineTo(-14 * s, -3 * s)
    .moveTo(-15 * s, -19 * s)
    .lineTo(-10 * s, -7 * s)
    .stroke({ color: 0xFFFFFF, width: 1.8 * s, alpha: 0.75, cap: 'round' });
  c.addChild(cabinetG);

  // 4. Thân xe gỗ Caramel ấm áp & Bảng hiệu "BÁNH MÌ QUE" nổi bật:
  const bodyG = new Graphics();
  bodyG
    .roundRect(-30 * s, -1 * s, 60 * s, 25 * s, 6 * s)
    .fill(0xC87D55) // Gỗ caramel ấm
    .stroke(outer);

  // Đường vân ốp gỗ sọc dọc hai bên:
  for (const plankX of [-20, 20]) {
    bodyG
      .moveTo(plankX * s, 1 * s)
      .lineTo(plankX * s, 22 * s)
      .stroke({ color: WORLD_COLORS.strokePlum, width: 1.5 * s, alpha: 0.35 });
  }

  // Nẹp viền mặt bàn xe màu vàng bơ (#FFE082):
  bodyG
    .roundRect(-31.5 * s, -3 * s, 63 * s, 5 * s, 2.5 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);

  // Bảng hiệu trung tâm nền Kem Sáng (#FFF7F2) viền Hồng Đào (#FF8FAB):
  bodyG
    .roundRect(-24 * s, 4.5 * s, 48 * s, 15 * s, 5 * s)
    .fill(WORLD_COLORS.bgCream)
    .stroke({ color: WORLD_COLORS.strokePlum, width: 2.0 * s });
  bodyG
    .roundRect(-22 * s, 6.2 * s, 44 * s, 11.6 * s, 3.5 * s)
    .stroke({ color: WORLD_COLORS.accentPink, width: 1.4 * s });
  c.addChild(bodyG);

  // Chữ "BÁNH MÌ QUE" sắc nét chuẩn font đồng bộ:
  try {
    const signText = createSyncedPixiText('BÁNH MÌ QUE', {
      fontSize: Math.max(9, Math.round(8.2 * s)),
      fontWeight: '800',
      fill: WORLD_COLORS.strokePlum,
    });
    signText.anchor.set(0.5, 0.5);
    signText.position.set(0, 12 * s);
    c.addChild(signText);
  } catch {
    // headless fallback
  }

  // 5. Mái Bạt Kẻ Sọc 5 Múi Pháp-Việt Có Diềm Lượn Sóng (Scalloped Striped Canopy):
  const canopyG = new Graphics();
  const topW = 24 * s;
  const botW = 36 * s;
  const roofTopY = -56 * s;
  const roofBotY = -42 * s;
  const stripes = 5;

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

    // Diềm bạt lượn sóng tròn (Scallop Valance) dưới mỗi múi:
    const midBx = (bx0 + bx1) * 0.5;
    const scallopR = (bx1 - bx0) * 0.5;
    canopyG
      .arc(midBx, roofBotY, scallopR, 0, Math.PI, false)
      .fill(stripeColor)
      .stroke(inner);
  }

  // Viền bao ngoài mái bạt & Chóp trang trí nhỏ trên đỉnh mái:
  canopyG
    .moveTo(-topW, roofTopY)
    .lineTo(topW, roofTopY)
    .lineTo(botW, roofBotY)
    .lineTo(-botW, roofBotY)
    .closePath()
    .stroke(outer);
  canopyG
    .roundRect(-14 * s, roofTopY - 3.5 * s, 28 * s, 4 * s, 2 * s)
    .fill(WORLD_COLORS.butter)
    .stroke(inner);
  c.addChild(canopyG);

  // 6. Hai Bánh Xe Nan Hoa Cổ Điển (Vintage Spoked Street-Cart Wheels):
  const wheelsG = new Graphics();
  for (const wx of [-17 * s, 17 * s]) {
    const wy = 24 * s;
    const wr = 7.5 * s;
    wheelsG.circle(wx, wy, wr).fill(WORLD_COLORS.strokePlum).stroke(outer);
    wheelsG.circle(wx, wy, wr * 0.65).fill(WORLD_COLORS.butter).stroke(inner);
    // Nan hoa chữ thập:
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

### 3.3. Code mẫu `4V-03`: Mode Gắp Thú (`claw`) — Đại Cảnh Intro Vũ Trụ "The Void" (Sấm Chớp, Hoa Cuốn, Đại Cổng Hư Không Phun Vật Thể / Ký Hiệu Toán Học TOKT) & Giảm Timing Treo Cuối (`src/modes/claw/index.ts`)

```typescript
// 1. Trong src/modes/claw/index.ts — Thêm class/hàm chạy Pha 0: Đại Cảnh Intro Vũ Trụ "The Void" (2050ms)
//    ngay trước khi mở các Cổng Bé gắp người:

export async function runVoidCosmicIntroPhase(
  ctx: PickModeContext,
  parentContainer: Container,
  dramaFactor = 1.0
): Promise<Container> {
  const introLayer = new Container();
  introLayer.label = 'voidCosmicIntroLayer';
  introLayer.zIndex = 15; // Nằm phía sau nhân vật và cổng gắp nhưng nổi trên nền tối
  parentContainer.addChild(introLayer);

  const starAndBoltGfx = new Graphics();
  const motherPortalGfx = new Graphics();
  const relicsContainer = new Container();
  introLayer.addChild(starAndBoltGfx, motherPortalGfx, relicsContainer);

  const isToktMode = Boolean(ctx.config.toktMode);
  const motherCenterX = 960;
  const motherCenterY = 165;

  // Khởi tạo 16 Vật thể chui ra từ Đại Cổng Hư Không:
  // - Nếu bật Chế độ TOKT: 16 Ký hiệu Toán học cỡ lớn (createSyncedMathPixiText)
  // - Nếu ở Chế độ Thường: 16 Tinh thể Hư Không / Đá Vũ Trụ / Sao Băng
  const mathSymbols = ['∫', '∑', 'π', '∞', '√', 'Δ', 'f(x)', 'eˣ', '∂', 'λ', 'σ', 'lim', '∇', '±', 'μ', '≈'];
  const colors = [0xFFE082, 0xFF8FAB, 0x98E4D6, 0xD8B4E2, 0xFFF7F2, 0xF72585];

  interface EjectedVoidItem {
    node: Container;
    targetX: number;
    targetY: number;
    ejectStartRatio: number;
    rotSpeed: number;
  }
  const ejectedItems: EjectedVoidItem[] = [];

  for (let i = 0; i < 16; i++) {
    const itemWrap = new Container();
    itemWrap.visible = false;

    if (isToktMode) {
      const txt = createSyncedMathPixiText(
        mathSymbols[i % mathSymbols.length]!,
        28,
        colors[i % colors.length]!
      );
      itemWrap.addChild(txt);
    } else {
      // Vật thể Hư Không (Tinh thể Void Diamond, Ngôi sao 4 cánh, Lập phương cổ ngữ):
      const rg = new Graphics();
      const col = colors[i % colors.length]!;
      if (i % 3 === 0) {
        // Tinh thể Hư Không hình thoi đa diện:
        rg.moveTo(0, -14).lineTo(10, 0).lineTo(0, 14).lineTo(-10, 0).closePath()
          .fill({ color: col })
          .stroke({ color: 0x6B3A5B, width: 2.8, join: 'round' });
        rg.moveTo(0, -14).lineTo(0, 14).stroke({ color: 0xFFF7F2, width: 1.6, alpha: 0.7 });
      } else if (i % 3 === 1) {
        // Sao băng 4 cánh phát sáng:
        rg.moveTo(0, -13).quadraticCurveTo(3, -3, 13, 0)
          .quadraticCurveTo(3, 3, 0, 13)
          .quadraticCurveTo(-3, 3, -13, 0)
          .quadraticCurveTo(-3, -3, 0, -13)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 2.5 });
      } else {
        // Khối cổ ngữ Hư Không (Void Rune Orb):
        rg.circle(0, 0, 10)
          .fill({ color: 0x562B46 })
          .stroke({ color: col, width: 3.0 });
        rg.circle(0, 0, 4).fill({ color: 0xFFF7F2 });
      }
      itemWrap.addChild(rg);
    }

    // Phân bố vị trí văng ra từ Đại Cổng Mẹ tỏa rộng khắp bầu trời (x từ 140 đến 1780, y từ 95 đến 360):
    const angle = (Math.PI * 0.06) + (i / 15) * (Math.PI * 0.88);
    const dist = 220 + (i % 3) * 190 + (i % 2) * 85;
    const targetX = Math.max(130, Math.min(1790, motherCenterX + Math.cos(angle - Math.PI * 0.5) * dist * 1.45));
    const targetY = Math.max(85, Math.min(370, motherCenterY + Math.sin(angle) * 165 + (i % 3) * 28));

    relicsContainer.addChild(itemWrap);
    ejectedItems.push({
      node: itemWrap,
      targetX,
      targetY,
      ejectStartRatio: 0.36 + (i / 16) * 0.34,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (2.5 + (i % 3)),
    });
  }

  // Chạy hoạt ảnh Intro Vũ Trụ "The Void" trong 2050ms:
  const introDurationMs = Math.round(2050 * dramaFactor);
  ctx.audio.play('ufo_arrive');
  ctx.stage.camera?.shake?.(5, 320);

  await runSafeAnimationPhase(introDurationMs, (elapsedMs, elapsedSec) => {
    const p = Math.min(1, elapsedMs / Math.max(1, introDurationMs));
    // Làm tối sâu bầu trời sang sắc tím Hư Không:
    ctx.backdrop.dim(Math.min(0.68, p * 0.85));

    starAndBoltGfx.clear();
    motherPortalGfx.clear();

    // 1. Vẽ 32 Ngôi sao Vũ trụ lấp lánh & 28 Cánh hoa anh đào bị hút cuốn ngược từ mặt đất lên Đại Cổng:
    for (let s = 0; s < 32; s++) {
      const sx = 90 + ((s * 173) % 1740);
      const sy = 55 + ((s * 97) % 360);
      const twinkle = 0.35 + Math.abs(Math.sin(elapsedSec * 5 + s)) * 0.65;
      starAndBoltGfx.circle(sx, sy, s % 3 === 0 ? 2.8 : 1.8)
        .fill({ color: s % 2 === 0 ? 0xFFF7F2 : 0xFFE082, alpha: twinkle * Math.min(1, p * 2) });
    }

    // Hoa anh đào & hạt năng lượng bị cuốn xoáy ngược từ dưới phố (y=720) lên tâm Đại Cổng (960, 165):
    for (let f = 0; f < 28; f++) {
      const cycle = (elapsedSec * 0.85 + f / 28) % 1; // 0 (dưới đất) -> 1 (hút vào tâm cổng)
      const startX = 160 + ((f * 137) % 1600);
      const startY = 740 - (f % 4) * 65;
      const swirlX = Math.sin(cycle * Math.PI * 4 + f) * (1 - cycle) * 95;
      const curX = startX + (motherCenterX - startX) * (cycle * cycle) + swirlX;
      const curY = startY + (motherCenterY - startY) * cycle;
      const pSize = 5.5 * (1 - cycle * 0.45);

      starAndBoltGfx.ellipse(curX, curY, pSize, pSize * 0.6)
        .fill({ color: f % 2 === 0 ? 0xFF8FAB : 0xFFC2D1, alpha: 0.85 * (1 - cycle * 0.3) })
        .stroke({ color: 0x6B3A5B, width: 1.2 });
    }

    // 2. Tia Sấm Chớp Hư Không (Void Lightning Bolts) giáng ngang bầu trời:
    if (p < 0.75 && Math.sin(elapsedSec * 28) > -0.2) {
      for (let b = 0; b < 4; b++) {
        const angle = (b * Math.PI * 0.5) + elapsedSec * 1.8;
        let lx = motherCenterX;
        let ly = motherCenterY;
        starAndBoltGfx.moveTo(lx, ly);
        for (let seg = 1; seg <= 5; seg++) {
          const r = seg * 85;
          const jitter = Math.sin(elapsedSec * 45 + b * 7 + seg * 13) * 26;
          lx = motherCenterX + Math.cos(angle) * r + jitter;
          ly = motherCenterY + Math.sin(angle) * (r * 0.38) + jitter * 0.5;
          starAndBoltGfx.lineTo(lx, ly);
        }
        starAndBoltGfx.stroke({
          color: b % 2 === 0 ? 0xF72585 : 0x98E4D6,
          width: 3.2,
          alpha: 0.85,
          cap: 'round',
          join: 'round',
        });
      }
    }

    // 3. Đại Cổng Hư Không Mẹ (Mother Void Portal) mở rộng tại (960, 165):
    const gateOpen = Math.min(1, Math.max(0, (p - 0.12) / 0.35));
    if (gateOpen > 0.01) {
      drawLeagueOfLegendsVoidPortal(
        motherPortalGfx,
        motherCenterX,
        motherCenterY,
        gateOpen * 2.15, // To gấp 2.15 lần cổng đơn!
        elapsedSec,
        99
      );
    }

    // 4. Các Vật thể Hư Không / Ký hiệu Toán học TOKT chui ra từ Đại Cổng Mẹ và tỏa ra bầu trời:
    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      if (p < item.ejectStartRatio) {
        item.node.visible = false;
        continue;
      }
      item.node.visible = true;
      const localT = Math.min(1, (p - item.ejectStartRatio) / 0.38);
      const easeOutBack = 1 + 1.7 * Math.pow(localT - 1, 3) + 0.7 * Math.pow(localT - 1, 2);
      const arcBoostY = Math.sin(localT * Math.PI) * -55;

      item.node.x = motherCenterX + (item.targetX - motherCenterX) * Math.min(1.05, easeOutBack);
      item.node.y =
        motherCenterY +
        (item.targetY - motherCenterY) * Math.min(1.05, easeOutBack) +
        arcBoostY +
        (localT >= 1 ? Math.sin(elapsedSec * 3.5 + i) * 6 : 0);
      item.node.scale.set(Math.min(1, localT * 1.35));
      item.node.rotation = elapsedSec * item.rotSpeed;
    }
  }, ctx.abortSignal);

  return introLayer;
}
```

```typescript
// 2. Trong computeSequentialVoidPortalTimeline() (src/modes/claw/index.ts):
// Giảm thời gian chờ treo người ở cuối (`holdAfterAllAlignedMs`) từ 1800ms xuống 1000ms:
const holdAfterAllAlignedMs = Math.round(1000 * dramaFactor);
// Và bước giữ phụ ở cuối ClawMode.run() giảm từ 900ms xuống 350ms để kết thúc gọn gàng!
```

---

### 3.4. Code mẫu `4V-04` & `4V-05`: Mode Bồ Nông & Mode Gắp Thú — Chậm Lại Nhịp Bay Chuyển Chỗ, Khóa 1 Kích Cỡ Bồ Nông Duy Nhất (`BASE_PELICAN_SCALE = 1.25`), Đánh Rắm Né Người & Căn Chính Giữa (`Center`) Khi Bốc 1 Người (`src/modes/pelican/index.ts`, `src/modes/claw/index.ts`)

```typescript
// 1. HẰNG SỐ KÍCH CỠ BỒ NÔNG ĐỒNG NHẤT 100% XUYÊN SUỐT MỌI PHA (src/modes/pelican/index.ts & pelican-actor.ts):
export const BASE_PELICAN_SCALE = 1.25;

// Trong PelicanActor & PelicanMode:
// MỌI nơi thay đổi scale của Bồ Nông BẮT BUỘC dùng helper này để KHÔNG BAO GIỜ bị lỗi lúc mới ra thì to, lúc gắp thì bé:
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
// 2. Sửa computePelicanMidAirHoverSlot() (src/modes/pelican/index.ts) & computeClawTeleportShowcaseSlot() (src/modes/claw/index.ts):
// A. CĂN CHÍNH GIỮA TUYỆT ĐỐI (x = 960) KHI BỐC 1 NGƯỜI (total === 1) Ở CẢ GẮP THÚ VÀ BỒ NÔNG (4V-05):
// B. HẠ ĐỘ CAO LƠ LỬNG Ở BỒ NÔNG XUỐNG hoverY = 345 ĐỂ NÉ VÙNG MÂY RẮM Ở TRÊN CAO (4V-04):

export function computePelicanMidAirHoverSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { hoverX: number; hoverY: number } {
  const exactCenterX = 960; // Chính giữa màn hình chuẩn 1920x1080
  if (total <= 1) {
    return { hoverX: exactCenterX, hoverY: 345 };
  }

  const safeLeft = stageBounds.xMin + 240;
  const safeRight = stageBounds.xMax - 240;
  const usableW = safeRight - safeLeft;
  const maxCols = 5;
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(320, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  const startX = exactCenterX - rowW * 0.5;

  const hoverX = itemsInRow === 1 ? exactCenterX : Math.round(startX + col * spacingX);
  // Hạ độ cao treo lơ lửng xuống y = 340..375 để Bồ Nông đánh rắm ở y = 108 phía trên KHÔNG BAO GIỜ che người!
  const hoverY = 340 + row * 95 + (col % 2 === 0 ? -12 : 12);
  return { hoverX, hoverY };
}

// Tương tự trong computeClawTeleportShowcaseSlot() (src/modes/claw/index.ts):
// Khi total <= 1: trả về { showcaseX: 960, showcaseY: 300, exitPortalY: 238 } và tắt hoàn toàn dao động ngang (swingX = 0)!
```

```typescript
// 3. Trong PelicanMode.run(ctx) (src/modes/pelican/index.ts):
// A. TĂNG THỜI GIAN BAY CHUYỂN CHỖ GIỮA CÁC NGƯỜI LÊN 1350ms & BAY THEO QUỸ ĐẠO LƯỢN CUNG TRÒN THẬT:
const perVictimSnatchGapMs = Math.round(1350 * dramaFactor); // Chậm rãi, thấy rõ từng nhịp vỗ cánh chuyển chỗ!

// Tính vị trí bay của Bồ Nông từ điểm xuất phát (prevX, prevY) sang mục tiêu (targetX, targetY) bằng easeInOutSine + cung lượn:
const flightMoveProgress = Math.min(1, Math.max(0, localApproachElapsed / (perVictimSnatchGapMs * 0.72)));
const smoothFlightT = 0.5 - 0.5 * Math.cos(flightMoveProgress * Math.PI); // easeInOutSine mượt mà
const swoopArcY = -Math.sin(flightMoveProgress * Math.PI) * 65; // Lượn vồng lên rồi sà xuống mục tiêu như chim thật!
pelicanActor.root.x = fromX + (targetPelicanX - fromX) * smoothFlightT;
pelicanActor.root.y = fromY + (targetPelicanY - fromY) * smoothFlightT + swoopArcY;

// B. TỐI ƯU VỊ TRÍ ĐÁNH RẮM Ở PHA 2 NÉ NGƯỜI RA (KHÔNG CHE NGƯỜI):
// - Đặt fartCloudGfx.zIndex = 30 (NẰM PHÍA SAU capturedVictimsLayer zIndex = 60!).
// - Cho Bồ Nông bay lên vị trí cao thoáng phía trên: fartPos = { x: 760, y: 108 } (cao hơn hàng người ở y = 345 tới 237px!).
// - Trong drawPelicanCartoonFartBlast(): giới hạn các múi mây đặc (puffs) chỉ bung trong khoảng dy ∈ [15, 115]
//   (tức y ∈ [125, 225] trên bầu trời, cách xa phía trên đầu người ở y = 345!), chỉ cho 3 vòng sóng xung kích mảnh
//   lan xuống thổi các nhân vật rơi xuống!
```

---

### 3.5. Code mẫu `4V-06`: Mode Tsunami — Rải Đều Đàn Cá Khắp Màn Hình & Tăng Lên 28 Ký Hiệu Toán Học TOKT Cỡ Lớn Rải Rác (`src/modes/tsunami/underwater.ts`)

```typescript
// Trong src/modes/tsunami/underwater.ts:

// 1. Sửa khởi tạo & cập nhật Đàn Cá (Fish Boids) để RẢI ĐỀU KHẮP MÀN HÌNH, KHÔNG GOM CỤM 1 CHỖ:
// - Khi khởi tạo N con cá, chia thành lưới 6 cột x 4 hàng:
const cols = 6;
const rows = 4;
const colW = 1720 / cols;
const rowH = 720 / rows;
const col = i % cols;
const row = Math.floor(i / cols) % rows;
fish.x = 100 + col * colW + (Math.random() * 0.75 + 0.1) * colW;
fish.baseY = 220 + row * rowH + (Math.random() * 0.75 + 0.1) * rowH;
fish.y = fish.baseY;

// - Trong hàm cập nhật đàn cá mỗi frame:
//   + BỎ lực cohesion (không kéo các con cá tụ về tâm đàn!).
//   + Giữ lực đẩy tách nhau (separationRadius = 110px) để 2 con cá gần nhau tự tách ra.
//   + Cho mỗi con cá bơi ngang qua màn hình quanh tầng độ sâu `fish.baseY + Math.sin(elapsed * 3 + i) * 28`
//     để cá luôn phân bố đều từ đỉnh sóng xuống đáy phố!

// 2. Nâng cấp spawnSwimmingToktMathSymbols() — 28 Ký Hiệu Toán Học Cỡ Lớn Rải Rác Cùng Đàn Cá:
export function spawnSwimmingToktMathSymbols(
  underwaterContainer: Container,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): SwimmingMathItem[] {
  const symbols = [
    '∫', '∑', 'π', '∞', 'f(x)', 'Δ', '√', '∂', 'λ', 'σ', 'eˣ', 'μ', '∇', 'lim',
    '±', '≈', 'α', 'β', 'θ', 'Ω', 'dx', 'dy', '∏', '∈', '∀', '∃', 'ℝ', 'ℚ',
  ];
  const colors = [0xFFE082, 0xFFF7F2, 0xFFB3C6, 0x98E4D6, 0xFF8FAB, 0xD8B4E2];
  const items: SwimmingMathItem[] = [];

  // Chia lưới 7 cột x 4 tầng nước để 28 ký hiệu toán học RẢI RÁC ĐỀU KHẮP MÀN HÌNH (không gom 1 chỗ!):
  const gridCols = 7;
  const gridRows = 4;
  const usableW = (stageBounds.xMax - stageBounds.xMin) - 180; // 1740px
  const usableH = 740; // từ y = 200 đến y = 940
  const cellW = usableW / gridCols;
  const cellH = usableH / gridRows;

  for (let i = 0; i < symbols.length; i++) {
    const cIdx = i % gridCols;
    const rIdx = Math.floor(i / gridCols) % gridRows;
    const dir = (i + rIdx) % 2 === 0 ? 1 : -1;

    // Jitter bán ngẫu nhiên bên trong từng ô lưới để rải rác tự nhiên:
    const jitterX = (((i * 73) % 100) / 100) * 0.7 + 0.15;
    const jitterY = (((i * 41) % 100) / 100) * 0.7 + 0.15;
    const startX = stageBounds.xMin + 90 + cIdx * cellW + jitterX * cellW;
    const baseY = 200 + rIdx * cellH + jitterY * cellH;
    const vx = dir * (95 + (i % 5) * 28);

    try {
      const fontSize = 28 + (i % 3) * 4; // Cỡ chữ lớn 28px - 36px cực rõ nét!
      const txt = createSyncedMathPixiText(
        symbols[i]!,
        fontSize,
        colors[i % colors.length]!
      );
      txt.position.set(startX, baseY);
      underwaterContainer.addChild(txt);
      items.push({
        node: txt,
        x: startX,
        baseY,
        vx,
        phase: i * 0.85,
      });
    } catch {
      // ignore headless
    }
  }
  return items;
}
```

---

### 3.6. Code mẫu `4V-07`: Mode Cụ Chó (`aura-dog`) — Đại Cảnh Intro (Bão Hoa Anh Đào Lướt Qua Màn Hình + Cụ Chó Đi Xuống + Pháp Trận Thái Cực *Kung Fu Panda*) & Outro Cánh Hoa Chuyển Cảnh Điện Ảnh (`src/modes/aura-dog/index.ts`)

```typescript
// Trong src/modes/aura-dog/index.ts:

/**
 * 1. Vẽ Cơn Bão Hoa Anh Đào & Dải Lụa Gió Lướt Ngang Màn Hình (Dùng cho cả Intro & Outro Kung Fu Panda):
 * - Kết hợp 42 cánh hoa anh đào tầm trung + 4 Cánh Hoa Cận Cảnh Cỡ Lớn (Hero Foreground Petals)
 *   bay lướt qua ống kính như cảnh chuyển tiếp điện ảnh!
 */
export function drawCinematicSakuraWindWipe(
  gfx: Graphics,
  progress: number, // 0 -> 1
  elapsedSec: number,
  isOutro = false
): void {
  gfx.clear();
  if (progress <= 0.01 || progress >= 0.99) return;

  const fade = Math.sin(progress * Math.PI);
  const sakuraPalette = [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xF72585];

  // A. 4 Dải lụa gió tiên cảnh (Celestial Wind Streamlines) uốn lượn ngang màn hình:
  for (let w = 0; w < 4; w++) {
    const streamY = 180 + w * 210 + Math.sin(elapsedSec * 3 + w) * 35;
    const headX = 2150 - progress * 2450 + w * 120;
    const tailX = headX + 480;
    gfx.moveTo(tailX, streamY - 25)
      .bezierCurveTo(
        headX + 320, streamY + 45,
        headX + 160, streamY - 45,
        headX, streamY + 15
      )
      .stroke({
        color: w % 2 === 0 ? 0xFFB3C6 : 0xFFE082,
        width: 3.5,
        alpha: 0.55 * fade,
        cap: 'round',
      });
  }

  // B. 42 Cánh hoa anh đào bay lướt theo luồng gió chéo qua toàn màn hình:
  for (let i = 0; i < 42; i++) {
    const speedFactor = 0.75 + (i % 5) * 0.14;
    const startX = 2050 + ((i * 89) % 650);
    const px = startX - progress * 2550 * speedFactor;
    const baseY = 60 + ((i * 131) % 940);
    const py = baseY + Math.sin(progress * Math.PI * 3 + i) * 55;

    if (px < -80 || px > 2000) continue;
    const rot = elapsedSec * 5 + i;
    const sz = 7.5 + (i % 4) * 2.5;
    const col = sakuraPalette[i % sakuraPalette.length]!;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);

    gfx.moveTo(px - ca * sz, py - sa * sz)
      .quadraticCurveTo(px - sa * sz * 0.7, py + ca * sz * 0.7, px + ca * sz, py + sa * sz)
      .quadraticCurveTo(px + sa * sz * 0.7, py - ca * sz * 0.7, px - ca * sz, py - sa * sz)
      .closePath()
      .fill({ color: col, alpha: 0.90 * fade })
      .stroke({ color: 0x6B3A5B, width: 1.5, alpha: 0.80 * fade });
  }

  // C. 3 Cánh Hoa Anh Đào Cận Cảnh Khổng Lồ (Hero Foreground Petals — Chuyển cảnh điện ảnh ở Outro & Intro):
  const heroCount = isOutro ? 4 : 2;
  for (let h = 0; h < heroCount; h++) {
    const hProgress = Math.max(0, Math.min(1, (progress - h * 0.12) / 0.75));
    if (hProgress <= 0 || hProgress >= 1) continue;
    const hx = 2100 - hProgress * 2350;
    const hy = 280 + h * 185 + Math.sin(hProgress * Math.PI * 2) * 90;
    const hSize = isOutro ? 34 + h * 6 : 24 + h * 4;
    const rot = hProgress * 4.5 + h;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);

    gfx.moveTo(hx - ca * hSize, hy - sa * hSize)
      .quadraticCurveTo(hx - sa * hSize * 0.75, hy + ca * hSize * 0.75, hx + ca * hSize, hy + sa * hSize)
      .quadraticCurveTo(hx + sa * hSize * 0.75, hy - ca * hSize * 0.75, hx - ca * hSize, hy - sa * hSize)
      .closePath()
      .fill({ color: 0xFF8FAB, alpha: 0.94 })
      .stroke({ color: 0x6B3A5B, width: 2.6 });
  }
}

/**
 * 2. Vẽ Pháp Trận Thái Cực Hoa Đào Khổng Lồ (Master Oogway Mystic Tai-Chi Peach Mandala)
 *    xoay uy nghiêm phía sau lưng Cụ Chó khi Cụ Chó đi xuống hoàn tất phần Intro:
 */
export function drawOogwayMysticMandala(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number,
  elapsedSec: number
): void {
  gfx.clear();
  if (openProgress <= 0.01) return;

  const r = 135 * Math.min(1, openProgress);
  const rot = elapsedSec * 0.9;

  // Vòng đại pháp trận vàng kim & hồng đào:
  gfx.circle(cx, cy, r)
    .fill({ color: 0xFFE082, alpha: 0.14 * openProgress })
    .stroke({ color: 0xFFE082, width: 3.2, alpha: 0.82 * openProgress });
  gfx.circle(cx, cy, r * 0.78)
    .stroke({ color: 0xFF8FAB, width: 2.2, alpha: 0.75 * openProgress });

  // 8 Cánh sen pháp trận xoay quanh tâm Cụ Chó:
  for (let k = 0; k < 8; k++) {
    const a = rot + (k * Math.PI) / 4;
    const px = cx + Math.cos(a) * (r * 0.88);
    const py = cy + Math.sin(a) * (r * 0.88);
    gfx.circle(px, py, 6.5 * openProgress)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : 0xFF8FAB, alpha: 0.9 * openProgress })
      .stroke({ color: 0x6B3A5B, width: 1.8 });
  }
}
```

---

### 3.7. Code mẫu `4V-08`: Sửa Dứt Điểm Hiệu Ứng Ký Hiệu Toán Học — Đường Viền Liền Mạch Kín 100%, Không Bao Giờ Bị Mất Viền (`src/world/style/font-sync.ts`)

```typescript
// Trong src/world/style/font-sync.ts — Nâng cấp createSyncedPixiText & thêm createSyncedMathPixiText:

export function createSyncedMathPixiText(
  rawSymbol: string,
  fontSize = 22,
  fillColor: number = 0xFFE082,
  strokeColor: number = 0x6B3A5B
): Text {
  ensureFontReadyHook();
  // Thêm khoảng trắng mỏng hai đầu để các ký hiệu nghiêng như f(x), ∫, ∂, ∑ KHÔNG BAO GIỜ bị cắt lẹm viền trái/phải!
  const cleanSymbol = ` ${normalizeVietnameseText(rawSymbol).trim()} `;
  const strokeWidth = Math.max(4.5, Math.round(fontSize * 0.24));

  const style = new TextStyle({
    fontFamily: SYNCED_APP_FONT_FAMILY,
    fontSize,
    fontWeight: '800',
    fill: fillColor,
    align: 'center',
    // BẮT BUỘC đặt join: 'round', cap: 'round', miterLimit: 10 và padding: 18
    // để đường viền bao kín 100% chu vi mọi ký hiệu toán học mà không bị cắt ở đỉnh/đáy/cạnh bên!
    stroke: {
      color: strokeColor,
      width: strokeWidth,
      join: 'round',
      cap: 'round',
      miterLimit: 10,
    },
    dropShadow: {
      color: strokeColor,
      alpha: 0.95,
      blur: 0,
      distance: 1.8,
      angle: Math.PI * 0.25,
    },
    padding: 18,
  });

  const textNode = new Text({
    text: cleanSymbol,
    style,
  });
  textNode.anchor.set(0.5, 0.5);

  registeredPixiTexts.add(textNode);
  textNode.once?.('destroyed', () => {
    registeredPixiTexts.delete(textNode);
  });

  return textNode;
}
```

*(Áp dụng `createSyncedMathPixiText()` cho toàn bộ các ký hiệu toán học ở: Đài biểu tượng `TOKT` trong `src/world/tokt-monument.ts`, hiệu ứng quanh người `src/world/victim-tokt-overlay.ts`, Mode Tsunami `src/modes/tsunami/underwater.ts`, Mode Bồ Nông `src/modes/pelican/index.ts`, và Mode Gắp Thú `src/modes/claw/index.ts`!)*

---

### 3.8. Code mẫu `4V-09` & `4V-10`: Xóa Debug Z-Order Chân Người + Thiết Kế Cây Phân Cấp Cha–Con 3 Cấp Cho Background NEU (Tòa A2 & Nhà Văn Hóa) Trong `F6` & Thêm Công Tắc `"BG NEU"` Trong Setting (`src/world/neu-backdrop.ts`, `src/ui/settings-modal.ts`, `src/ui/backdrop-sandbox-modal.ts`)

```typescript
// 1. Trong src/world/neu-backdrop.ts — Cấu trúc điều khiển 3 Cấp cho Quần thể Kiến trúc NEU (BG NEU):
export interface NEUCampusHierarchyState {
  // Cấp 1 (Cha tổng — BG NEU):
  bgNeuEnabled: boolean;
  // Cấp 2 (2 Tòa nhà con):
  toaA2Enabled: boolean;
  nhaVanHoaEnabled: boolean;
  // Cấp 3 (Các chi tiết con của Tòa A2 & Nhà Văn Hóa):
  a2Details: Record<string, boolean>;
  nvhDetails: Record<string, boolean>;
}

// Trên NEUBackdrop / BackdropController, cung cấp API đồng bộ 3 cấp:
public setBgNeuMasterVisible(visible: boolean): void {
  this.hierarchyState.bgNeuEnabled = visible;
  this.syncCampusHierarchyVisibility();
}

public setBuildingGroupVisible(building: 'toaA2' | 'nhaVanHoa', visible: boolean): void {
  if (building === 'toaA2') {
    this.hierarchyState.toaA2Enabled = visible;
    for (const k of Object.keys(this.hierarchyState.a2Details)) {
      this.hierarchyState.a2Details[k] = visible;
    }
  } else {
    this.hierarchyState.nhaVanHoaEnabled = visible;
    for (const k of Object.keys(this.hierarchyState.nvhDetails)) {
      this.hierarchyState.nvhDetails[k] = visible;
    }
  }
  this.syncCampusHierarchyVisibility();
}

public setBuildingDetailLayerVisible(
  building: 'toaA2' | 'nhaVanHoa',
  detailKey: string,
  visible: boolean
): void {
  if (building === 'toaA2') {
    this.hierarchyState.a2Details[detailKey] = visible;
    this.hierarchyState.toaA2Enabled = Object.values(this.hierarchyState.a2Details).some(Boolean);
  } else {
    this.hierarchyState.nvhDetails[detailKey] = visible;
    this.hierarchyState.nhaVanHoaEnabled = Object.values(this.hierarchyState.nvhDetails).some(Boolean);
  }
  this.hierarchyState.bgNeuEnabled =
    this.hierarchyState.toaA2Enabled || this.hierarchyState.nhaVanHoaEnabled;
  this.syncCampusHierarchyVisibility();
}
```

```typescript
// 2. Trong src/ui/settings-modal.ts — Thêm công tắc "🏫 Nền Trường NEU (BG NEU)" ngay cạnh Băng rôn 20/10 & Chế độ TOKT:
// Trong phần "🌸 Sự Kiện & Chế Độ Đặc Biệt":
// - Công tắc 1: 🌸 Băng rôn & Hiệu ứng Mừng 20/10 (tributeBanner)
// - Công tắc 2: 🎓 Chế độ TOKT — Toán Kinh Tế (toktMode)
// - Công tắc 3 (MỚI - 4V-10): 🏫 Nền Trường NEU — BG NEU (Tòa nhà A2 & Nhà Văn Hóa) (neuBgOn)
neuBgToggleInput.addEventListener('change', () => {
  const enabled = neuBgToggleInput.checked;
  this.store.setConfig({ neuBgOn: enabled } as any);
  window.dispatchEvent(new CustomEvent('app:toggle-bg-neu', { detail: { enabled } }));
});
```

---

### 3.9. Code mẫu `4V-11` & `4V-12`: Tự Động Tắt Dropdown Ở Thanh Dưới Khi Ấn `Space` Roll & Sửa Dứt Điểm Lỗi Lệch Trái Ở Lần Nhấn Đầu Tiên Vào `"Mỗi Lượt: X Người"` (`src/ui/overlay.ts`, `src/ui/index.css`)

```typescript
// 1. Trong src/ui/overlay.ts — Đóng mọi Dropdown & Blur nút ngay khi chọn item hoặc ấn Space để Roll (4V-11):
public closeAllPopoversAndBlur(): void {
  // Đóng toàn bộ các menu/popover ở Thanh Dưới, Thanh Trình Chiếu và Top Bar:
  this.isModeMenuOpen = false;
  this.isPickCountPopoverOpen = false;
  this.isConditionMenuOpen = false;
  this.isDebugMenuOpen = false;

  this.modeMenuEl?.classList.add('hidden');
  if (this.modeMenuEl) this.modeMenuEl.style.display = 'none';

  this.pickCountPopoverEl?.classList.add('hidden');
  if (this.pickCountPopoverEl) this.pickCountPopoverEl.style.display = 'none';

  this.conditionMenuEl?.classList.add('hidden');
  if (this.conditionMenuEl) this.conditionMenuEl.style.display = 'none';

  this.debugMenuEl?.classList.add('hidden');
  if (this.debugMenuEl) this.debugMenuEl.style.display = 'none';

  // Bỏ focus khỏi nút bấm trên thanh công cụ để phím Space luôn kích hoạt Roll mượt mà:
  if (
    typeof document !== 'undefined' &&
    document.activeElement instanceof HTMLElement &&
    (this.bottomBarEl?.contains(document.activeElement) ||
      this.presentationBarEl?.contains(document.activeElement))
  ) {
    document.activeElement.blur();
  }
}

// Trong sự kiện keydown toàn cục (khi nhấn phím Space) VÀ ở dòng đầu tiên của hàm triggerPick() / handlePick():
if (e.code === 'Space' && !this.isAnyModalInputFocused()) {
  e.preventDefault();
  // TỰ ĐỘNG ĐÓNG NGAY MỌI DROPDOWN ĐANG MỞ TRƯỚC KHI ROLL!
  this.closeAllPopoversAndBlur();
  this.handlePick();
}
```

```typescript
// 2. Trong src/ui/overlay.ts — Sửa dứt điểm lỗi lần đầu tiên nhấn vào "Mỗi lượt: X người" bị lệch hẳn sang trái (4V-12):
private openAndCenterBottomBarPopover(
  popoverEl: HTMLElement,
  triggerBtn: HTMLElement
): void {
  // Bước 1: Đặt kiểu hiển thị tạm thời ẩn visibility để trình duyệt tính xong đầy đủ kích thước thật (offsetWidth)
  //         NGAY Ở LẦN CLICK ĐẦU TIÊN!
  popoverEl.classList.remove('hidden');
  popoverEl.style.position = 'fixed';
  popoverEl.style.width = 'max-content';
  popoverEl.style.maxWidth = 'min(92vw, 480px)';
  popoverEl.style.visibility = 'hidden';
  popoverEl.style.display = 'flex';
  popoverEl.style.left = '0px';
  popoverEl.style.top = '0px';
  popoverEl.style.transform = 'none';

  const applyExactCenterPosition = () => {
    const btnRect = triggerBtn.getBoundingClientRect();
    const popRect = popoverEl.getBoundingClientRect();
    const popW = popRect.width || popoverEl.offsetWidth || 340;
    const popH = popRect.height || popoverEl.offsetHeight || 56;

    const btnCenterX = btnRect.left + btnRect.width * 0.5;
    const clampedLeft = Math.max(
      16,
      Math.min(window.innerWidth - popW - 16, Math.round(btnCenterX - popW * 0.5))
    );
    const targetTop = Math.max(16, Math.round(btnRect.top - popH - 12));

    popoverEl.style.left = `${clampedLeft}px`;
    popoverEl.style.top = `${targetTop}px`;
    popoverEl.style.visibility = 'visible';
  };

  // Căn giữa đồng bộ ngay lập tức VÀ khóa lại ở frame kế tiếp để lần đầu tiên bấm vào 100% ở đúng giữa nút!
  applyExactCenterPosition();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(applyExactCenterPosition);
  }
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4V.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.V MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4V.md` | Đặc tả gốc: `docs/phases/PHASE_4V_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4V-01** | Loại bỏ hoàn toàn mục chỉnh **"Tốc độ máy gắp (Claw Speed)"** khỏi `SettingsModal`; khóa tốc độ chuẩn hiện tại | `emil-design-eng`, `impeccable` | [ ] | `src/ui/settings-modal.ts`, `src/core/config.ts` | Mở Setting không còn mục Tốc độ máy gắp; máy gắp chạy đúng tốc độ chuẩn |
| **4V-02** | Thiết kế lại toàn diện **Xe Bán Bánh Mì Que** (`createBanhMiCart` trong `props.ts`): mái bạt sọc Hồng–Kem có diềm lượn sóng + 2 cột góc, tủ kính có bánh mì que khía chéo, pate bốc khói, chai tương ớt, biển `"BÁNH MÌ QUE"`, tay đẩy gỗ & 2 bánh xe nan hoa | `design-taste-frontend`, `impeccable` | [ ] | `src/world/props.ts` | Xe bánh mì que trên vỉa hè đẹp mắt, chi tiết, đồng bộ thẩm mỹ Chibi NEU |
| **4V-03** | Mode Gắp Thú (`claw`): Thêm **Pha 0 Intro Vũ Trụ "The Void"** (`2050ms`: bầu trời sao Hư Không, sấm chớp, hoa cuốn ngược, mở Đại Cổng Hư Không Mẹ phun 16 vật thể vũ trụ / 16 ký hiệu toán học ở chế độ TOKT) rồi mới mở cổng bé gắp người + Giảm nhẹ thời gian treo người ở cuối (`1000ms`) | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `src/modes/claw/index.ts`, `portal-claw-actor.ts` | Có Intro Vũ trụ/The Void hoành tráng phun vật thể/ký hiệu toán; cuối màn treo vừa đủ không chờ lâu |
| **4V-04** | Mode Bồ Nông (`pelican`): Giảm tốc độ bay chuyển chỗ sang người khác (`1350ms`, quỹ đạo lượn cung tròn thật) + Khóa đồng nhất 1 kích cỡ duy nhất (`BASE_PELICAN_SCALE = 1.25`, sửa lỗi mới ra thì to sang gắp thì bé) + Tối ưu vị trí đánh rắm (`y = 108`, layer sau) né người ra, không che người | `animate`, `improve-animations`, `review-animations` | [ ] | `src/modes/pelican/index.ts`, `pelican-actor.ts` | Bồ nông bay lượn thật, giữ nguyên 1 kích cỡ từ đầu đến cuối, đánh rắm không che người |
| **4V-05** | Mode Gắp Thú & Bồ Nông ở chế độ **Gắp 1 Người (`total === 1`)**: Sửa lỗi bị lệch phải, bắt buộc căn người được chọn và bảng tên ở đúng **CENTER (`x = 960`)** | `impeccable`, `review-animations` | [ ] | `src/modes/claw/index.ts`, `src/modes/pelican/index.ts` | Bốc 1 người ở cả Gắp Thú và Bồ Nông đều nằm chính giữa màn hình 100% |
| **4V-06** | Mode Tsunami: Rải đều đàn cá khắp màn hình (tắt `cohesion`, chia lưới 6×4) + Tăng lên **28 Ký hiệu Toán học TOKT cỡ lớn (`28px–35px`)** hiển thị rõ nét, trôi nổi rải rác cùng đàn cá | `design-taste-frontend`, `animate` | [ ] | `src/modes/tsunami/underwater.ts`, `src/modes/tsunami/index.ts` | Cá bơi rải rác khắp màn hình; bật TOKT thấy 28 ký hiệu toán to rõ trôi nổi đều cùng đàn cá |
| **4V-07** | Mode Cụ Chó (`aura-dog`): Thêm **Intro** (`2100ms`: Cụ Chó từ từ đi xuống + bão hoa anh đào lướt ngang màn hình + Pháp Trận Thái Cực *Kung Fu Panda*) rồi mới gắp người + Thêm **Outro** (`950ms`: cánh hoa anh đào cận cảnh lướt chuyển cảnh kiểu phim điện ảnh) | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `src/modes/aura-dog/index.ts`, `aura-dog-actor.ts` | Mở đầu và kết thúc có bão hoa anh đào lướt qua màn hình đậm chất điện ảnh *Kung Fu Panda* |
| **4V-08** | Chỉnh lại hiệu ứng các **Ký hiệu Toán học** (`createSyncedMathPixiText` trong `font-sync.ts`): tăng `padding: 18`, `stroke` tròn kín `join: 'round'`, `cap: 'round'` + `dropShadow` bù góc để đường viền đầy đủ 100%, xóa lỗi viền chỗ có chỗ không | `impeccable`, `design-taste-frontend` | [ ] | `src/world/style/font-sync.ts`, `tokt-monument.ts`, `victim-tokt-overlay.ts` | Mọi ký hiệu toán học có viền bao kín mít 360 độ, sắc nét, dễ nhìn |
| **4V-09** | Xóa bỏ hoàn toàn chế độ Debug **"Z-Order chân người / Track hướng đi"** từ xưa trong menu `Debug` và trên `PersonSprite` | `emil-design-eng`, `break-ui` | [ ] | `src/ui/overlay.ts`, `src/world/scene.ts`, `src/world/person-sprite.ts` | Menu Debug gọn sạch, không còn mục Z-Order chân người cũ |
| **4V-10** | Chế độ Thử Nền `F6` & Setting: Tạo **Cây phân cấp Cha–Con 3 cấp** (Cấp 1: Cả 2 tòa BG NEU; Cấp 2: Tòa A2 & Nhà Văn Hóa; Cấp 3: Các chi tiết từng tòa) + Thêm công tắc bật/tắt **`"🏫 Nền Trường NEU (BG NEU)"`** ngay trong Setting gần mục `20/10` và `TOKT` | `emil-design-eng`, `impeccable` | [ ] | `neu-backdrop.ts`, `backdrop-sandbox-modal.ts`, `settings-modal.ts`, `types.ts`, `config.ts` | Trong F6 bật/tắt được cả 3 cấp Cha-Con cho Tòa A2 & Nhà Văn Hóa; trong Setting có nút bật/tắt nhanh BG NEU |
| **4V-11** | Tối ưu Dropdown ở Thanh Dưới: Tự động đóng sạch mọi dropdown (`closeAllPopoversAndBlur()`) ngay khi chọn xong mục hoặc ngay khi người dùng ấn phím `Space` để Roll | `emil-design-eng`, `break-ui` | [ ] | `src/ui/overlay.ts` | Đổi chế độ xong ấn `Space` là dropdown tự đóng gọn ngay và chạy Roll mượt mà |
| **4V-12** | Khắc phục dứt điểm lỗi **lần đầu tiên nhấn vào `"Mỗi lượt: X người"` ở Thanh Dưới bị lệch hẳn sang trái** (`openAndCenterBottomBarPopover` đo kích thước thực trước khi hiển thị) | `emil-design-eng`, `break-ui` | [ ] | `src/ui/overlay.ts`, `src/ui/index.css` | Ngay lần nhấn đầu tiên sau khi tải trang, popover `"Mỗi lượt"` đã nằm chính giữa hoàn hảo |
| **4V-13** | Viết bộ Unit Test kiểm định tự động Phase 4.V (`test/phase4v-void-intro-sakura-ui-and-fixes.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4v-void-intro-sakura-ui-and-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
