# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.W MASTER (5 HẠNG MỤC CHỐT HẠ: SỬA MASK CẮT NGANG TẦM Ở MODE UFO CHỈ CẮT KHI CHUI VÀO CỬA HẦM, PHÓNG TO ĐẠI CỔNG HƯ KHÔNG MẸ + CĂN ĐÚNG TÂM MÀN HÌNH ĐỘNG `stage.bounds` + CHO KÝ HIỆU TOÁN LƠ LỬNG SUỐT LƯỢT & TĂNG THỜI GIAN TREO CUỐI Ở MODE GẮP THÚ, KÉO DÀI INTRO + TĂNG GẤP ĐÔI MƯA HOA ANH ĐÀO & KÉO DÀI THỜI GIAN BẮT TỪNG NGƯỜI Ở MODE CỤ CHÓ)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4W_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4W.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4W.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.W MASTER (5 HẠNG MỤC SỬA LỖI CẮT NGANG TẦM UFO, PHÓNG TO & CĂN GIỮA ĐẠI CỔNG HƯ KHÔNG + KÝ HIỆU TOÁN LƠ LỬNG + TĂNG THỜI GIAN TREO CUỐI Ở GẮP THÚ, VÀ KÉO DÀI INTRO + TĂNG MƯA HOA ANH ĐÀO + KÉO DÀI ĐỘNG TÁC BẮT TỪNG NGƯỜI Ở CỤ CHÓ — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4W_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4W.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4W.md` với bảng 5 hạng mục (`4W-01` đến `4W-05`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4W_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4W.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4W_SPEC_AND_PROMPT.md` cho cả 5 hạng mục:**
>
>    * **`4W-01` (`src/modes/ufo/index.ts`, `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/beam.ts` — Mode UFO (`ufo`): Sửa dứt điểm lỗi nhân vật bị bắt ở ngang tầm bị cắt mất đầu/thân giữa không trung [Ảnh 1 `image_eba413.jpg`] — Chỉ được cắt khi thực sự chui vào trong cửa hầm UFO):**
>      + **Chẩn đoán chính xác nguyên nhân từ Ảnh 1 (`image_eba413.jpg`)**:
>        1. Nhìn vào nhân vật `Thùy Dương` ở bên phải đĩa bay trong `image_eba413.jpg`: `Thùy Dương` đang đứng/bay ở bên phải (`x` cách tâm cửa hầm UFO tới `~220px`), nhưng do ở gần mép trên vỉa hè (ngang tầm cao với đáy đĩa bay `hatchY`), **toàn bộ phần đầu và thân trên của `Thùy Dương` bị cắt cụt phẳng lì theo một đường ngang vô hình giữa không trung**, chỉ còn lại 2 cái chân và vòng ký hiệu toán học!
>        2. **Thủ phạm trong code**: Trong `src/modes/ufo/index.ts`, đang có một `Graphics` mask (`abductionClipMask` / `hatchMask` vẽ hình chữ nhật `rect(-2000, hatchY, 6000, 3000)`) áp lên các nhân vật bị hút (hoặc container chứa nạn nhân). Chiếc mask hình chữ nhật ngang toàn màn hình này **cắt bỏ mọi điểm ảnh có `y < hatchY` trên toàn bộ chiều ngang màn hình**! Vì vậy, bất kỳ nhân vật nào xuất phát ở vỉa hè cao hoặc đang bay chéo từ hai bên về phía UFO mà có đỉnh đầu cao hơn `hatchY` đều bị "chém ngang người" dù còn cách cửa hầm UFO rất xa!
>      + **Cách sửa bắt buộc (Chấm dứt 100% hiện tượng cắt ngang tầm ngoài cửa hầm)**:
>        1. **Thiết kế lại Hình học Mask Cửa Hầm dạng "Hốc Phễu Cục Bộ" (`Localized Hatch-Only Clipping Mask`) HOẶC chỉ gắn mask khi nhân vật đã bay vào trong bán kính cửa hầm (`|victim.x - hatchX| <= 48`)**:
>           - Nếu dùng `Graphics` mask (`updateUfoHatchClipMask(maskGfx, hatchX, hatchY)`):
>             + **Ngoài phạm vi ngang của cửa hầm (`x < hatchX - 52` và `x > hatchX + 52`)**: Vẽ vùng cho phép hiển thị cao vút lên tận đỉnh màn hình (`y` từ `-500` đến `+2500`) $\rightarrow$ Nhân vật đứng hoặc bay ở hai bên đĩa bay **KHÔNG BAO GIỜ bị cắt đầu hay thân dù ở ngang tầm hay cao hơn đĩa bay**!
>             + **Chỉ đúng trong phạm vi ngang của miệng cửa hầm (`x ∈ [hatchX - 52, hatchX + 52]`)**: Mới giới hạn trần hiển thị tại `y >= hatchY - 6` để khi nhân vật bay chui thẳng từ dưới lên lọt vào lòng cửa hầm thì đầu và thân mới chui khuất dần vào trong bụng tàu!
>        2. **Tinh chỉnh Quỹ đạo Bay Hình Phễu (`Funnel-First Abduction Curve`)**:
>           - Khi kéo nhân vật từ `(startX, startY)` về `(hatchX, hatchY)`:
>             + Nếu nhân vật xuất phát ở vị trí cao (`startY < hatchY + 75`), trong `35%` thời gian đầu (`localAbductT ∈ [0, 0.35]`), kéo nhân vật **hội tụ nhanh theo phương ngang `X` vào vùng phễu tia sáng phía dưới cửa hầm (`y = Math.max(startY, hatchY + 65)`) trước**, sau đó mới hút thẳng đứng lên xuyên qua tâm cửa hầm `(hatchX, hatchY)` ở `localAbductT ∈ [0.35, 1.0]`!
>           - Nhờ kết hợp cả **Mask Hốc Cửa Hầm Cục Bộ** lẫn **Quỹ Đạo Hội Tụ Hình Phễu**, 100% nhân vật ở mọi vị trí trên phố đều giữ nguyên vẹn toàn bộ đầu, tóc và cơ thể, **chỉ bị cắt và thu nhỏ đúng khoảnh khắc chui tọt vào trong cửa hầm UFO**!
>
>    * **`4W-02` (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts`, `src/modes/pelican/index.ts`, `src/modes/aura-dog/index.ts`, `src/modes/ufo/index.ts`, `src/modes/tsunami/index.ts` — Sửa lỗi Cổng Hư Không Ban Đầu bị bé & bị lệch phải [Ảnh 2 `image_eba7d7.jpg`] + Đồng bộ Tâm Màn Hình Động `getStageCenterX(stage)` trên toàn bộ 5 Mode):**
>      + **Chẩn đoán chính xác nguyên nhân từ Ảnh 2 (`image_eba7d7.jpg`)**:
>        1. **Tại sao Cổng Ban Đầu (và vị trí căn giữa) lại bị LỆCH PHẢI trong `image_eba7d7.jpg`?**
>           - Nhìn vào `image_eba7d7.jpg`: Đài biểu tượng `TOKT` (vốn đặt tại `width * 0.5`) nằm ở chính giữa cửa sổ trình duyệt (`x ≈ 683px` trên màn hình `1366×768`), NHƯNG cụm cổng Hư Không và các ký hiệu toán học lại dồn hết sang bên phải (chỗ cột xe buýt `207` và cây bên phải, tức tại `x = 960px`)!
>           - **Thủ phạm**: Trong `ClawMode` (và một số hàm ở `PelicanMode`, `AuraDogMode`), tọa độ tâm ngang màn hình đang bị **gán cứng là con số `960`** (`const motherCenterX = 960;` hoặc `const exactCenterX = 960;`), trong khi thực tế `WorldScene` khởi tạo theo kích thước thực của cửa sổ trình duyệt (`stage.bounds.xMin` đến `stage.bounds.xMax`, ví dụ `0..1366` hoặc `0..1280` hoặc `0..1536`)! Trên màn hình `1366px`, tọa độ `960` nằm ở `70.3%` về bên phải màn hình!
>        2. **Tại sao Cổng Hư Không Ban Đầu (`Mother Void Portal`) lại BÉ tí như cổng thường?**
>           - Trong hàm `drawLeagueOfLegendsVoidPortal(gfx, cx, cy, openProgress, elapsed, seed)`, dòng code bên trong đang viết:
>             `const scale = Math.min(1, (openProgress - 0.18) / 0.68); const rx = 74 * scale; const ry = 27 * scale;`
>           - Do có hàm kẹp trần **`Math.min(1, ...)`**, nên dù ở `4V-03` có truyền `openProgress = gateOpen * 2.15` vào thì biến `scale` bên trong vẫn bị kẹp cứng ở **`1.0`** (`rx = 74px, ry = 27px`), khiến Đại Cổng Mẹ bé tẹo y hệt cái cổng con!
>      + **Cách sửa bắt buộc**:
>        1. **Tuyệt đối CẤM gán cứng `960` làm tâm màn hình!** Tạo hàm chuẩn `getStageCenterX(stage)` dùng chung cho mọi mode:
>           ```ts
>           export function getStageCenterX(stage: { bounds?: { xMin: number; xMax: number } }): number {
>             const xMin = stage?.bounds?.xMin ?? 0;
>             const xMax = stage?.bounds?.xMax ?? (typeof window !== 'undefined' ? window.innerWidth : 1920);
>             return Math.round((xMin + xMax) * 0.5);
>           }
>           ```
>           - Áp dụng `getStageCenterX(stage)` cho:
>             + Tọa độ `motherCenterX` của Đại Cổng Hư Không Mẹ trong `ClawMode` (nằm **chính giữa đỉnh bầu trời ngay phía trên Đài `TOKT`**!).
>             + Tọa độ `showcaseX` khi bốc 1 người (`total === 1`) và tâm hàng ngang khi bốc $N$ người ở `ClawMode` (`computeClawTeleportShowcaseSlot`).
>             + Tọa độ `hoverX` và vị trí Bồ Nông ở `PelicanMode` (`computePelicanMidAirHoverSlot`).
>             + Tọa độ `centerX` của Cụ Chó ở `AuraDogMode` (`computeAuraDogFormationSlots`).
>        2. **Phóng TO Đại Cổng Hư Không Ban Đầu (`Mother Void Gate`) gấp 3 lần cổng thường (`radiusScale = 2.85`, rộng `420px × 150px` hoành tráng giữa bầu trời!)**:
>           - Thêm tham số thứ 7 `radiusMultiplier = 1.0` vào `drawLeagueOfLegendsVoidPortal(gfx, cx, cy, openProgress, elapsed, seed, radiusMultiplier = 1.0)`:
>             `const rx = 74 * scale * radiusMultiplier; const ry = 27 * scale * radiusMultiplier;`
>           - Khi vẽ Đại Cổng Hư Không Mẹ ở Intro: truyền **`radiusMultiplier = 2.85`** (bán kính ngang `rx ≈ 211px` $\rightarrow$ **bề rộng cổng `422px`, cao `154px`**, có vòng xoáy vực thẳm kép, con mắt Hư Không khổng lồ và 8 xúc tu sét vươn rộng khắp bầu trời trung tâm!).
>
>    * **`4W-03` (`src/modes/claw/index.ts` — Mode Gắp Thú (`claw`): Cho các Ký hiệu Toán học / Vật thể Hư Không lòi ra từ Đại Cổng Mẹ bay LƠ LỬNG RẢI RÁC suốt lượt bốc + Tăng thời gian treo người ở cuối lâu hơn tí nữa):**
>      + **1. Cho các Ký hiệu Toán học / Vật thể chui ra từ Đại Cổng Mẹ bay LƠ LỬNG (`Floating Zero-Gravity Drift`) khắp bầu trời**:
>        - Trong `image_eba7d7.jpg`, các ký hiệu toán học đang bị tụm lại thành một cục đè lên cái cây bên phải.
>        - **Cách sửa bắt buộc**:
>          + Khi 18 Ký hiệu Toán học (ở chế độ `TOKT`) hoặc 18 Vật thể Vũ trụ (ở chế độ thường) chui ra từ Đại Cổng Mẹ tại `(motherCenterX, motherCenterY)`:
>            - Phân bổ tọa độ đích `(hoverX, hoverY)` của 18 vật thể **tỏa đều đối xứng 2 bên trái–phải quanh `motherCenterX` trên toàn bộ bề ngang màn hình `x ∈ [stage.bounds.xMin + 90, stage.bounds.xMax - 90]` và độ cao `y ∈ [85, 340]`** (không bao giờ dồn cục về 1 phía!).
>            - **QUAN TRỌNG NHẤT**: Sau khi kết thúc Pha 0 Intro và bước sang các pha mở Cổng Bé gắp người, kéo lên và tele ra hàng ngang, **GIỮ NGUYÊN `introLayer` hiển thị và tiếp tục gọi hàm `updateFloatingVoidItems(elapsedSec)` ở MỌI FRAME trong suốt toàn bộ lượt gắp thú** để 18 ký hiệu toán học / vật thể vũ trụ cùng Đại Cổng Mẹ (thu nhẹ về `alpha = 0.55` ở hậu cảnh) **trôi nổi bồng bềnh lơ lửng (`x = targetX + Math.sin(elapsedSec * 2.2 + i) * 18`, `y = targetY + Math.cos(elapsedSec * 2.8 + i) * 14`, tự xoay nhẹ)** giữa không trung cho tới tận khi kết thúc lượt bốc!
>      + **2. Tăng thời gian treo người ở cuối Mode Gắp Thú lâu hơn tí nữa**:
>        - Trong `computeSequentialVoidPortalTimeline()` (`src/modes/claw/index.ts`):
>          + Tăng `holdAfterAllAlignedMs` từ `1000ms` lên **`1750ms * dramaFactor`**.
>          + Tăng bước giữ đội hình đã căn chỉnh ở cuối `ClawMode.run()` từ `350ms` lên **`850ms`** (tổng thời gian treo trưng bày đội hình sau khi người cuối cùng đã tele vào hàng ngang đạt **`~2.5 giây`** — thoải mái để cả lớp nhìn rõ mặt và đọc hết tên từng người!).
>
>    * **`4W-04` (`src/modes/aura-dog/index.ts`, `src/modes/aura-dog/aura-dog-actor.ts` — Mode Cụ Chó (`aura-dog`): Kéo dài thời gian Intro lâu hơn + Cho NHIỀU HOA ANH ĐÀO hơn nữa + Kéo dài thời gian động tác bắt từng người [mỗi lần bắt chậm rãi, rõ ràng]):**
>      + **1. Kéo dài Intro lâu hơn (`3300ms * dramaFactor`) & Tăng số lượng Hoa Anh Đào lên gấp đôi (`96 cánh hoa + 6 dải lụa gió + 5 cánh hoa cận cảnh`)**:
>        - Hiện tại Intro của Cụ Chó diễn ra vẫn hơi vội và số lượng hoa còn ít.
>        - **Thiết kế lại Pha 1 Intro (`durIntroMs = Math.round(3300 * dramaFactor)` — `3.3 giây` đầy chất thơ *Kung Fu Panda*)**:
>          + **Tăng mật độ Bão Hoa Anh Đào (`drawCinematicSakuraWindWipe`)**:
>            - Tăng từ `42` lên **96 Cánh Hoa Anh Đào 5 Sắc Độ Hồng (`0xFFE5EC`, `0xFFC2D1`, `0xFFB3C6`, `0xFF8FAB`, `0xF72585`)** + **24 Đóa Hoa Đào 5 Cánh nguyên bông xoay tròn** + **6 Dải Lụa Gió Tiên Cảnh (`Celestial Wind Streamlines`)** + **5 Cánh Hoa Cận Cảnh Khổng Lồ (`Hero Foreground Petals`)** lướt cuộn волнами qua toàn bộ màn hình!
>          + **Nhịp độ Intro 3 giai đoạn khoan thai (`3300ms`)**:
>            - `0ms -> 950ms`: Bầu trời chuyển sắc tiên cảnh, cơn bão 96 cánh hoa anh đào đầu tiên ùa qua màn hình trong tiếng sáo trúc ngân vang.
>            - `650ms -> 2450ms` (`1800ms` giáng trần): Cụ Chó cưỡi Đài Vân Vũ từ từ bay xuống từ đỉnh màn hình (`x = getStageCenterX(stage)`, `y` đi chậm rãi từ `-150` xuống `230` theo hàm `easeInOutSine`).
>            - `2150ms -> 3300ms` (`1150ms` khai mở Pháp Trận): Cụ Chó dừng giữa không trung, khai mở **Đại Pháp Trận Thái Cực Hoa Đào (`rx = 165px`)** tỏa sáng sau lưng và gõ trượng gỗ đào phát 3 vòng sóng âm linh khí lan tỏa chậm rãi khắp phố rồi mới bắt đầu điểm hóa bắt người!
>      + **2. Kéo dài thời gian Động Tác Bắt Từng Người (`Sequential Capture` — Mỗi lần bắt kéo dài rõ rệt, không bắt vèo vèo!)**:
>        - **Nguyên nhân**: Hiện tại Pha 2 đang dùng tỷ lệ chuẩn hóa `t ∈ [0, 1]` với khoảng cách giữa 2 lần bắt chỉ `~550ms–620ms` và thời gian nâng người lên quá ngắn nên cảm giác mỗi lần bắt vẫn diễn ra quá nhanh!
>        - **Cách sửa bắt buộc (Tính bằng Mili-giây Tuyệt Đối cho từng lần bắt — Chuẩn nhịp Đàn Cổ Tranh & Chuông Ngọc)**:
>          + Khoảng thời gian giãn cách từ lúc bắt đầu bắt người thứ `i` đến lúc bắt đầu bắt người thứ `i + 1`:
>            **`perPersonPickGapMs = count <= 1 ? 0 : Math.round(1450 * dramaFactor)`** (**`1.45 giây`** cho mỗi lần bắt một người!).
>          + Thời gian diễn hoạt nâng 1 người từ mặt đất lên Bệ Hoa Đào và trượt vào vị trí đội hình:
>            **`singlePersonCaptureDurMs = Math.round(1650 * dramaFactor)`** (**`1.65 giây`** cho mỗi người!), chia làm 2 nhịp uyển chuyển:
>            - **Nhịp A (`0ms -> 480ms` — Linh Khí Điểm Hóa Dưới Chân)**: Khi tiếng đàn Cổ Tranh & Chuông Ngọc (`playOogwayMysticPick(i)`) vang lên, tại chân người thứ `i` bung nở **Đài Sen / Đệm Mây Hoa Đào** kèm cột sáng linh khí hồng-vàng và 18 cánh hoa anh đào xoáy quanh người dưới đất, bật bảng tên `WinnerNamePill`.
>            - **Nhịp B (`480ms -> 1650ms` — Cưỡi Mây Từ Từ Bay Lên Đội Hình)**: Nhân vật thứ `i` đứng trên bệ hoa từ từ bay lượn theo đường cong mượt mà (`easeInOutCubic`) lên vị trí đội hình `(slot.targetX, slot.targetY)`!
>          + Tổng thời gian Pha 2:
>            **`durPhase2Ms = Math.max(0, count - 1) * perPersonPickGapMs + singlePersonCaptureDurMs + Math.round(650 * dramaFactor)`**.
>      + **3. Kéo dài nhẹ Outro Chuyển Cảnh Hoa Anh Đào ở cuối (`1300ms * dramaFactor`)**:
>        - Cuối màn khi Cụ Chó và đội hình bay lên trời xong, cho cơn bão **96 cánh hoa anh đào + 6 cánh hoa cận cảnh khổng lồ** lướt qua ống kính trong **`1300ms`** để chuyển cảnh mượt như phim điện ảnh!
>
>    * **`4W-05` (`test/phase4w-ufo-mask-claw-portal-and-dog-pacing.test.ts` — Bộ Unit Test Kiểm Chứng Toàn Diện Phase 4.W):**
>      + Viết bộ test kiểm chứng tự động cả 4 hạng mục trên và chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 5/5 hạng mục trong `docs/handoff/PROGRESS_PHASE_4W.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 3 VẤN ĐỀ TỪ 2 ẢNH CHỤP MÀN HÌNH (`image_eba413.jpg` & `image_eba7d7.jpg`)

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ từ Ảnh chụp & Code | Giải pháp kỹ thuật triệt để trong Phase 4.W |
| :---: | :--- | :--- | :--- |
| **`4W-01`** | **Mode UFO** (`image_eba413.jpg`): Nếu nhân vật bị bắt ở ngang tầm, nó bị cắt như ở ảnh; hãy làm sao mà chỉ bị cắt khi chui vào cửa thôi, đừng cắt ngang tầm như thế mất hết hình nhân vật. | • Trong `image_eba413.jpg`, `Thùy Dương` ở bên phải đĩa bay bị cắt mất nửa người trên theo một đường ngang phẳng lì.<br>• Do mask cắt của UFO đang vẽ một hình chữ nhật rộng toàn màn hình `rect(-2000, hatchY, 6000, 3000)` cắt mọi điểm ảnh có `y < hatchY` kể cả khi nhân vật còn ở tít bên trái/bên phải ngoài cửa hầm! | • Đổi sang **Mask Hốc Cửa Hầm Cục Bộ (`Localized Hatch-Only Mask`)**: ngoài phạm vi cửa hầm (`|x - hatchX| > 52`), mask mở thông lên tận đỉnh màn hình (`y = -500`) để không bao giờ cắt người ở hai bên; **chỉ đúng tại miệng cửa hầm (`|x - hatchX| <= 52`) mới cắt ở `y = hatchY`**.<br>• Kết hợp quỹ đạo hút hội tụ vào trục phễu trước khi rút lên cửa hầm. |
| **`4W-02` & `4W-03`** | **Mode Gắp Thú (`claw`)** (`image_eba7d7.jpg`):<br>1. Cổng ban đầu sao bé vậy, lại còn lệch phải nữa, sửa đi.<br>2. Mấy ký hiệu toán học lòi ra từ cổng cho nó lơ lửng đi.<br>3. Cho thời gian treo ở cuối lâu hơn tí nữa. | • Trong `image_eba7d7.jpg` (cửa sổ `1366×768`), tâm màn hình thật là `x = 683`, nhưng code gán cứng `motherCenterX = 960` làm cổng và ký hiệu toán bị lệch hẳn sang phải!<br>• Hàm `drawLeagueOfLegendsVoidPortal` có `Math.min(1, ...)` kẹp cứng bán kính ở `74px` nên cổng mẹ bị bé bằng cổng con.<br>• Các ký hiệu toán dừng cập nhật sau Intro và thời gian treo cuối `1000ms` hơi ngắn. | • Dùng `getStageCenterX(stage)` (`(xMin + xMax) / 2`) để cổng luôn nằm **chính giữa màn hình trên mọi độ phân giải**.<br>• Thêm `radiusMultiplier = 2.85` phóng to Đại Cổng Mẹ lên **`422px × 154px`**.<br>• Giữ 18 ký hiệu toán học **bay lơ lửng bồng bềnh suốt cả lượt gắp** và tăng thời gian treo đội hình cuối màn lên **`~2.5 giây`**. |
| **`4W-04`** | **Mode Cụ Chó (`aura-dog`)**: Vẫn có cảm giác nhanh quá; Intro lâu hơn tí, cho nhiều hoa hơn tí nữa; động tác bắt người kéo dài thời gian ra 1 chút nữa (mỗi lần bắt í). | • Intro `2100ms` với 42 cánh hoa trôi qua nhanh; Pha 2 bốc người dùng tiến độ `t` chung nên mỗi lần bắt chỉ cách nhau `~600ms`. | • Kéo dài Intro lên **`3300ms`** với **96 cánh hoa anh đào + 24 bông hoa + 6 dải lụa gió + 5 cánh hoa cận cảnh**.<br>• Chuyển Pha 2 sang tính bằng mili-giây từng người: mỗi lần bắt cách nhau **`1450ms`**, mỗi người bay lên bệ hoa trong **`1650ms`** (480ms điểm hóa + 1170ms cưỡi mây bay lên). |

---

## PHẦN 3: CODE MẪU SỬA LỖI CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.W)

### 3.1. Code mẫu `4W-01`: Mode UFO — Sửa Dứt Điểm Lỗi Nhân Vật Ngang Tầm Bị Cắt Giữa Không Trung, Chỉ Cắt Khi Thực Sự Chui Vào Cửa Hầm (`src/modes/ufo/index.ts`)

```typescript
// Trong src/modes/ufo/index.ts:

/**
 * 4W-01: Vẽ Mask Cửa Hầm Cục Bộ (Localized Hatch-Only Entry Mask)
 * - Giải quyết triệt để lỗi ở ảnh `image_eba413.jpg` (nhân vật `Thùy Dương` ở bên phải bị cắt mất đầu và thân
 *   khi ở ngang tầm độ cao với đáy UFO).
 * - Nguyên lý:
 *   + Ở hai bên trái và phải ngoài miệng cửa hầm (`x < hatchX - 52` và `x > hatchX + 52`):
 *     Mask mở thông từ `y = -600` đến `y = 2400` -> Nhân vật dù đứng cao ngang tầm đĩa bay hay bay chéo
 *     ở hai bên đều HIỂN THỊ NGUYÊN VẸN 100% ĐẦU VÀ THÂN, tuyệt đối không bị cắt ngang tầm!
 *   + Chỉ đúng trong phạm vi miệng cửa hầm (`x` từ `hatchX - 52` đến `hatchX + 52`):
 *     Trần của mask mới hạ xuống `y = hatchY - 4` để khi nhân vật bay chui từ dưới lên đúng miệng cửa hầm
 *     thì mới bị cắt dần như đang chui tọt vào trong khoang tàu UFO!
 */
export function updateLocalizedUfoHatchClipMask(
  maskGfx: Graphics,
  hatchX: number,
  hatchY: number,
  hatchHalfWidth = 52
): void {
  maskGfx.clear();

  // 1. Vùng bên trái ngoài cửa hầm (Không cắt theo chiều dọc!):
  maskGfx
    .rect(-2000, -600, (hatchX - hatchHalfWidth) - (-2000), 3000)
    .fill({ color: 0xffffff });

  // 2. Vùng bên phải ngoài cửa hầm (Không cắt theo chiều dọc!):
  maskGfx
    .rect(hatchX + hatchHalfWidth, -600, 6000, 3000)
    .fill({ color: 0xffffff });

  // 3. Vùng chính giữa ngay dưới miệng cửa hầm (Chỉ cắt phần nhô lên trên `hatchY - 4` khi đang chui vào cửa!):
  maskGfx
    .rect(
      hatchX - hatchHalfWidth - 2,
      hatchY - 4,
      (hatchHalfWidth + 2) * 2,
      3000 - (hatchY - 4)
    )
    .fill({ color: 0xffffff });
}
```

```typescript
// Đồng thời trong vòng lặp Pha Hút Tuần Tự của UfoMode.run(ctx) (src/modes/ufo/index.ts):
// Cập nhật quỹ đạo bay Hình Phễu (Funnel-First Trajectory) để những nhân vật đứng ở ngang tầm cao
// được hút lượn vào trục giữa của chùm tia sáng trước rồi mới bay thẳng đứng chui vào cửa hầm:

const hatchPt = ufoActor.hatchPoint();
const targetX = hatchPt.x;
const targetY = hatchPt.y - 22;

// Cập nhật mask cục bộ mỗi frame theo đúng vị trí cửa hầm UFO:
updateLocalizedUfoHatchClipMask(this.abductionMaskGfx, targetX, hatchPt.y, 52);

// Trong vòng lặp từng nhân vật chosenSprites[i]:
// - Phương ngang X hội tụ nhanh vào tâm phễu tia hút (easeOutQuad):
const horizontalT = 1 - Math.pow(1 - localAbductT, 2.2);
const spiralWobbleX = Math.sin(elapsedSec * 9 + i) * 6 * (1 - localAbductT);
const currentX = startX + (targetX - startX) * horizontalT + spiralWobbleX;

// - Phương dọc Y: Nếu nhân vật xuất phát ở vị trí quá cao (startY < hatchPt.y + 85),
//   nhịp đầu nhẹ nhàng giữ/hạ nhẹ vào lòng chùm tia rồi mới vút thẳng lên cửa hầm ở nửa sau:
const safeStartY = Math.max(startY, hatchPt.y + 70);
const verticalT = Math.pow(localAbductT, 1.85);
const entryDipY = startY < hatchPt.y + 70
  ? startY + (safeStartY - startY) * Math.min(1, localAbductT * 2.5)
  : startY;
const currentY = entryDipY + (targetY - entryDipY) * verticalT;

// Chỉ thu nhỏ nhân vật khi đã bay sát vào trong miệng cửa hầm (localAbductT >= 0.78):
if (localAbductT >= 0.78) {
  const shrink = Math.max(0, 1 - (localAbductT - 0.78) / 0.22);
  victim.root.scale.set(shrink, shrink);
} else {
  victim.root.scale.set(1, 1);
}
```

---

### 3.2. Code mẫu `4W-02` & `4W-03`: Mode Gắp Thú (`claw`) — Căn Chính Giữa Tâm Màn Hình Động `getStageCenterX`, Phóng To Đại Cổng Hư Không Ban Đầu Gấp 2.85 Lần, Cho Ký Hiệu Toán Học Bay Lơ Lửng Suốt Lượt & Tăng Thời Gian Treo Cuối (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts`)

```typescript
// 1. Trong src/modes/claw/portal-claw-actor.ts (hoặc src/modes/claw/index.ts):
// Sửa hàm drawLeagueOfLegendsVoidPortal để hỗ trợ tham số `sizeMultiplier = 1.0`
// (Xóa bỏ việc bị Math.min(1, ...) kẹp cứng làm Đại Cổng Mẹ bị bé như cổng con!):

export function drawLeagueOfLegendsVoidPortal(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number, // 0 -> 1
  elapsed: number,
  seed: number,
  sizeMultiplier = 1.0 // <-- MỚI (4W-02): Truyền 2.85 cho Đại Cổng Hư Không Ban Đầu!
): void {
  if (openProgress <= 0.01) return;

  if (openProgress < 0.20) {
    const p = openProgress / 0.20;
    const len = 88 * p * sizeMultiplier;
    gfx.moveTo(cx - len, cy - 8 * sizeMultiplier)
      .lineTo(cx - len * 0.45, cy + 9 * sizeMultiplier)
      .lineTo(cx, cy - 7 * sizeMultiplier)
      .lineTo(cx + len * 0.45, cy + 8 * sizeMultiplier)
      .lineTo(cx + len, cy - 4 * sizeMultiplier)
      .stroke({ color: 0xD8B4E2, width: 6 * p * Math.sqrt(sizeMultiplier), cap: 'round' });
    gfx.moveTo(cx - len, cy - 8 * sizeMultiplier)
      .lineTo(cx + len, cy - 4 * sizeMultiplier)
      .stroke({ color: 0xF72585, width: 3 * p * Math.sqrt(sizeMultiplier), cap: 'round' });
    return;
  }

  const openScale = Math.min(1, (openProgress - 0.16) / 0.68);
  const scale = openScale * sizeMultiplier;
  const rx = 74 * scale; // Khi sizeMultiplier = 2.85 -> rx = 211px (Cổng rộng 422px hoành tráng!)
  const ry = 27 * scale; // Khi sizeMultiplier = 2.85 -> ry = 77px  (Cổng cao 154px!)

  const pulse = 1 + Math.sin(elapsed * 5 + seed) * 0.06;
  gfx.ellipse(cx, cy, rx * 1.38 * pulse, ry * 1.48 * pulse)
    .fill({ color: 0x562B46, alpha: 0.28 });
  gfx.ellipse(cx, cy, rx * 1.22 * pulse, ry * 1.30 * pulse)
    .fill({ color: 0xF72585, alpha: 0.22 })
    .stroke({ color: 0xD8B4E2, width: 2.2 * Math.sqrt(sizeMultiplier), alpha: 0.68 });

  const numSpikes = 12;
  for (let i = 0; i <= numSpikes; i++) {
    const a = (i / numSpikes) * Math.PI * 2 + elapsed * 0.8;
    const spikeWave = i % 2 === 0 ? 1.14 + Math.sin(elapsed * 6 + i) * 0.06 : 0.88;
    const px = cx + Math.cos(a) * rx * spikeWave;
    const py = cy + Math.sin(a) * ry * spikeWave;
    if (i === 0) gfx.moveTo(px, py);
    else gfx.lineTo(px, py);
  }
  gfx.closePath()
    .fill({ color: 0x562B46 })
    .stroke({ color: 0xF72585, width: 3.2 * Math.sqrt(sizeMultiplier), join: 'round' });

  for (let ring = 1; ring <= 2; ring++) {
    const factor = ring === 1 ? 0.72 : 0.46;
    gfx.ellipse(cx, cy, rx * factor, ry * factor).stroke({
      color: ring === 1 ? 0xD8B4E2 : 0x98E4D6,
      width: 2.2 * Math.sqrt(sizeMultiplier),
      alpha: 0.85,
    });
  }

  // Con mắt Hư Không ở tâm cổng:
  const eyePulse = 0.85 + Math.sin(elapsed * 8 + seed) * 0.15;
  gfx.moveTo(cx - 18 * scale, cy)
    .quadraticCurveTo(cx, cy - 10 * scale * eyePulse, cx + 18 * scale, cy)
    .quadraticCurveTo(cx, cy + 10 * scale * eyePulse, cx - 18 * scale, cy)
    .closePath()
    .fill({ color: 0xF72585, alpha: 0.92 })
    .stroke({ color: 0xFFE082, width: 1.8 * Math.sqrt(sizeMultiplier) });
  gfx.circle(cx, cy, 4.2 * scale).fill({ color: 0xFFF7F2 });
}
```

```typescript
// 2. Trong src/modes/claw/index.ts — Sửa Đại Cổng Mẹ căn đúng TÂM MÀN HÌNH ĐỘNG `getStageCenterX(stage)`,
//    phóng to `sizeMultiplier = 2.85`, và trả về hàm `updateFloatingIntroItems(elapsedSec)` để các Ký hiệu Toán học
//    tiếp tục BAY LƠ LỬNG BỒNG BỀNH suốt cả lượt gắp thú!

export function getDynamicStageCenterX(stageBounds?: { xMin: number; xMax: number }): number {
  const xMin = stageBounds?.xMin ?? 0;
  const xMax =
    stageBounds?.xMax && stageBounds.xMax > 100
      ? stageBounds.xMax
      : typeof window !== 'undefined' && window.innerWidth > 100
        ? window.innerWidth
        : 1920;
  return Math.round((xMin + xMax) * 0.5);
}

export interface VoidIntroController {
  introLayer: Container;
  /** Gọi ở MỌI FRAME trong suốt Pha Gắp Người & Pha Treo Cuối để các ký hiệu toán học luôn lơ lửng sống động! */
  updateFloatingRelics: (elapsedSec: number, portalAlpha?: number) => void;
  destroy: () => void;
}

export async function runVoidCosmicIntroPhase(
  ctx: PickModeContext,
  parentContainer: Container,
  dramaFactor = 1.0
): Promise<VoidIntroController> {
  const introLayer = new Container();
  introLayer.label = 'voidCosmicIntroLayer';
  introLayer.zIndex = 12;
  parentContainer.addChild(introLayer);

  const starAndBoltGfx = new Graphics();
  const motherPortalGfx = new Graphics();
  const relicsContainer = new Container();
  introLayer.addChild(starAndBoltGfx, motherPortalGfx, relicsContainer);

  const isToktMode = Boolean(ctx.config.toktMode);
  const stageBounds = ctx.stage.bounds ?? { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 };
  const stageW = Math.max(800, stageBounds.xMax - stageBounds.xMin);

  // [4W-02 FIX]: Căn chính giữa tuyệt đối theo kích thước thực của màn hình (KHÔNG gán cứng 960 gây lệch phải!):
  const motherCenterX = getDynamicStageCenterX(stageBounds);
  const motherCenterY = 150;
  const MOTHER_PORTAL_SIZE_MULT = 2.85; // To gấp gần 3 lần cổng thường!

  const mathSymbols = [
    '∫', '∑', 'π', '∞', '√', 'Δ', 'f(x)', 'eˣ', '∂', 'λ', 'σ', 'lim', '∇', '±', 'μ', '≈', 'α', 'Ω',
  ];
  const colors = [0xFFE082, 0xFF8FAB, 0x98E4D6, 0xD8B4E2, 0xFFF7F2, 0xFFB3C6];

  interface EjectedVoidItem {
    node: Container;
    targetX: number;
    targetY: number;
    ejectStartRatio: number;
    rotSpeed: number;
    floatPhase: number;
    floatAmpX: number;
    floatAmpY: number;
  }
  const ejectedItems: EjectedVoidItem[] = [];
  const totalItems = 18;

  for (let i = 0; i < totalItems; i++) {
    const itemWrap = new Container();
    itemWrap.visible = false;

    if (isToktMode) {
      const txt = createSyncedMathPixiText(
        mathSymbols[i % mathSymbols.length]!,
        30,
        colors[i % colors.length]!
      );
      itemWrap.addChild(txt);
    } else {
      const rg = new Graphics();
      const col = colors[i % colors.length]!;
      rg.moveTo(0, -15).lineTo(11, 0).lineTo(0, 15).lineTo(-11, 0).closePath()
        .fill({ color: col })
        .stroke({ color: 0x6B3A5B, width: 2.8, join: 'round' });
      itemWrap.addChild(rg);
    }

    // Phân bố 18 ký hiệu toán học tỏa ra RẢI RÁC ĐỐI XỨNG 2 BÊN TRÁI-PHẢI quanh motherCenterX
    // để lơ lửng khắp bầu trời (từ 8% đến 92% chiều rộng màn hình thực tế):
    const spreadRatio = i / (totalItems - 1); // 0.0 -> 1.0
    const targetX = Math.round(
      stageBounds.xMin + stageW * 0.08 + spreadRatio * (stageW * 0.84)
    );
    const targetY = Math.round(
      95 + (i % 4) * 62 + Math.sin(i * 1.7) * 24
    );

    relicsContainer.addChild(itemWrap);
    ejectedItems.push({
      node: itemWrap,
      targetX,
      targetY,
      ejectStartRatio: 0.30 + (i / totalItems) * 0.36,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (0.6 + (i % 3) * 0.35),
      floatPhase: i * 0.95,
      floatAmpX: 14 + (i % 3) * 6,
      floatAmpY: 12 + (i % 4) * 5,
    });
  }

  // Hàm cập nhật trạng thái LƠ LỬNG BỒNG BỀNH (gọi cả trong Intro LẪN trong suốt quá trình Gắp Người sau đó!):
  const updateFloatingRelics = (elapsedSec: number, portalAlpha = 0.65) => {
    motherPortalGfx.clear();
    motherPortalGfx.alpha = portalAlpha;
    drawLeagueOfLegendsVoidPortal(
      motherPortalGfx,
      motherCenterX,
      motherCenterY,
      1.0,
      elapsedSec,
      99,
      MOTHER_PORTAL_SIZE_MULT
    );

    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      item.node.visible = true;
      item.node.x =
        item.targetX + Math.sin(elapsedSec * 2.1 + item.floatPhase) * item.floatAmpX;
      item.node.y =
        item.targetY + Math.cos(elapsedSec * 2.6 + item.floatPhase) * item.floatAmpY;
      item.node.rotation = Math.sin(elapsedSec * 1.8 + item.floatPhase) * 0.28;
      const pulseScale = 0.95 + Math.sin(elapsedSec * 3.2 + item.floatPhase) * 0.10;
      item.node.scale.set(pulseScale, pulseScale);
    }
  };

  // Chạy Pha 0 Intro (2250ms):
  const introDurationMs = Math.round(2250 * dramaFactor);
  ctx.audio.play('ufo_arrive');
  ctx.stage.camera?.shake?.(5, 340);

  await runSafeAnimationPhase(introDurationMs, (elapsedMs, elapsedSec) => {
    const p = Math.min(1, elapsedMs / Math.max(1, introDurationMs));
    ctx.backdrop.dim(Math.min(0.68, p * 0.85));

    starAndBoltGfx.clear();
    motherPortalGfx.clear();
    motherPortalGfx.alpha = 1;

    // Sao vũ trụ & Hoa anh đào cuốn ngược về đúng tâm motherCenterX:
    for (let f = 0; f < 28; f++) {
      const cycle = (elapsedSec * 0.85 + f / 28) % 1;
      const startX = stageBounds.xMin + stageW * 0.08 + ((f * 137) % Math.round(stageW * 0.84));
      const startY = 740 - (f % 4) * 65;
      const swirlX = Math.sin(cycle * Math.PI * 4 + f) * (1 - cycle) * 95;
      const curX = startX + (motherCenterX - startX) * (cycle * cycle) + swirlX;
      const curY = startY + (motherCenterY - startY) * cycle;
      const pSize = 5.5 * (1 - cycle * 0.45);

      starAndBoltGfx
        .ellipse(curX, curY, pSize, pSize * 0.6)
        .fill({ color: f % 2 === 0 ? 0xFF8FAB : 0xFFC2D1, alpha: 0.85 * (1 - cycle * 0.3) })
        .stroke({ color: 0x6B3A5B, width: 1.2 });
    }

    // Đại Cổng Hư Không Mẹ TO GẤP 2.85 LẦN ở chính giữa đỉnh màn hình:
    const gateOpen = Math.min(1, Math.max(0, (p - 0.08) / 0.35));
    if (gateOpen > 0.01) {
      drawLeagueOfLegendsVoidPortal(
        motherPortalGfx,
        motherCenterX,
        motherCenterY,
        gateOpen,
        elapsedSec,
        99,
        MOTHER_PORTAL_SIZE_MULT
      );
    }

    // Các ký hiệu toán học chui ra từ Đại Cổng Mẹ rồi chuyển sang bay lơ lửng:
    for (let i = 0; i < ejectedItems.length; i++) {
      const item = ejectedItems[i]!;
      if (p < item.ejectStartRatio) {
        item.node.visible = false;
        continue;
      }
      item.node.visible = true;
      const localT = Math.min(1, (p - item.ejectStartRatio) / 0.34);
      const easeOut = 1 - Math.pow(1 - localT, 3);
      const arcBoostY = Math.sin(localT * Math.PI) * -65;

      const baseX = motherCenterX + (item.targetX - motherCenterX) * easeOut;
      const baseY = motherCenterY + (item.targetY - motherCenterY) * easeOut + arcBoostY;

      // Ngay khi văng ra, cộng luôn dao động lơ lửng không trọng lực:
      const floatWeight = localT * localT;
      item.node.x =
        baseX + Math.sin(elapsedSec * 2.1 + item.floatPhase) * item.floatAmpX * floatWeight;
      item.node.y =
        baseY + Math.cos(elapsedSec * 2.6 + item.floatPhase) * item.floatAmpY * floatWeight;
      item.node.scale.set(Math.min(1, 0.3 + localT * 0.7));
      item.node.rotation = Math.sin(elapsedSec * 1.8 + item.floatPhase) * 0.28;
    }
  }, ctx.abortSignal);

  starAndBoltGfx.clear();

  return {
    introLayer,
    updateFloatingRelics,
    destroy: () => {
      introLayer.destroy({ children: true });
    },
  };
}
```

```typescript
// 3. Trong ClawMode.run(ctx) & computeSequentialVoidPortalTimeline() (src/modes/claw/index.ts):
// A. Trong suốt vòng lặp chính của ClawMode.run() và vòng lặp giữ đội hình cuối:
//    Gọi `voidIntroCtrl.updateFloatingRelics(elapsedSec, 0.55);` ở MỌI FRAME để 18 ký hiệu toán học
//    luôn bay lơ lửng bồng bềnh trên bầu trời phía sau đội hình!
// B. TĂNG THỜI GIAN TREO NGƯỜI Ở CUỐI (`holdAfterAllAlignedMs` tăng lên 1750ms + bước giữ cuối 850ms = ~2.6 giây):
const holdAfterAllAlignedMs = Math.round(1750 * dramaFactor);
```

---

### 3.3. Code mẫu `4W-04`: Mode Cụ Chó (`aura-dog`) — Kéo Dài Intro (`3300ms`), Tăng Gấp Đôi Bão Hoa Anh Đào (`96 Cánh Hoa + 24 Đóa Hoa + 6 Dải Lụa`) & Kéo Dài Động Tác Bắt Từng Người (`1450ms Delay / 1650ms Nâng Mượt`) (`src/modes/aura-dog/index.ts`)

```typescript
// 1. Trong src/modes/aura-dog/index.ts — Nâng cấp Bão Hoa Anh Đào Dày Đặc Rực Rỡ (96 cánh hoa + 24 bông hoa 5 cánh + 6 dải lụa gió):
export function drawCinematicSakuraWindWipe(
  gfx: Graphics,
  progress: number, // 0 -> 1
  elapsedSec: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 },
  isOutro = false
): void {
  gfx.clear();
  if (progress <= 0.01 || progress >= 0.99) return;

  const w = Math.max(800, stageBounds.xMax - stageBounds.xMin);
  const h = Math.max(600, stageBounds.yMax - stageBounds.yMin);
  const fade = Math.min(1, Math.sin(progress * Math.PI) * 1.35);
  const sakuraPalette = [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xF72585];

  // A. 6 Dải lụa gió tiên cảnh (Celestial Wind Ribbons) uốn lượn ngang màn hình:
  for (let s = 0; s < 6; s++) {
    const streamY = 110 + s * (h / 6.5) + Math.sin(elapsedSec * 3.2 + s) * 38;
    const headX = stageBounds.xMax + 260 - progress * (w + 950) + s * 95;
    const tailX = headX + 520;
    gfx.moveTo(tailX, streamY - 28)
      .bezierCurveTo(
        headX + 350, streamY + 52,
        headX + 170, streamY - 52,
        headX, streamY + 18
      )
      .stroke({
        color: s % 2 === 0 ? 0xFFB3C6 : 0xFFE082,
        width: 3.6,
        alpha: 0.58 * fade,
        cap: 'round',
      });
  }

  // B. 96 Cánh Hoa Anh Đào bay dày đặc theo luồng gió lốc qua toàn màn hình:
  const totalPetals = 96;
  for (let i = 0; i < totalPetals; i++) {
    const speedFactor = 0.68 + (i % 7) * 0.11;
    const startX = stageBounds.xMax + 80 + ((i * 79) % Math.round(w * 0.65));
    const px = startX - progress * (w + 1050) * speedFactor;
    const baseY = 35 + ((i * 113) % (h - 70));
    const py = baseY + Math.sin(progress * Math.PI * 3.5 + i * 0.7) * 62;

    if (px < stageBounds.xMin - 80 || px > stageBounds.xMax + 80) continue;

    const rot = elapsedSec * 5.5 + i * 0.9;
    const sz = 7.0 + (i % 5) * 2.4;
    const col = sakuraPalette[i % sakuraPalette.length]!;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);

    if (i % 4 === 0) {
      // Cứ mỗi 4 hạt thì vẽ 1 Đóa Hoa Anh Đào 5 Cánh nguyên bông xoay tròn tuyệt đẹp (24 bông hoa!):
      for (let p = 0; p < 5; p++) {
        const pa = rot + (p * Math.PI * 2) / 5;
        gfx.circle(px + Math.cos(pa) * (sz * 0.62), py + Math.sin(pa) * (sz * 0.62), sz * 0.48)
          .fill({ color: col, alpha: 0.92 * fade })
          .stroke({ color: 0x6B3A5B, width: 1.3, alpha: 0.82 * fade });
      }
      gfx.circle(px, py, sz * 0.28).fill({ color: 0xFFE082, alpha: 0.95 * fade });
    } else {
      // Cánh hoa anh đào đơn uốn lượn:
      gfx.moveTo(px - ca * sz, py - sa * sz)
        .quadraticCurveTo(px - sa * sz * 0.72, py + ca * sz * 0.72, px + ca * sz, py + sa * sz)
        .quadraticCurveTo(px + sa * sz * 0.72, py - ca * sz * 0.72, px - ca * sz, py - sa * sz)
        .closePath()
        .fill({ color: col, alpha: 0.90 * fade })
        .stroke({ color: 0x6B3A5B, width: 1.4, alpha: 0.80 * fade });
    }
  }

  // C. 5 Cánh Hoa Anh Đào Cận Cảnh Khổng Lồ (Hero Foreground Petals) lướt sát ống kính camera:
  const heroCount = isOutro ? 6 : 5;
  for (let hIdx = 0; hIdx < heroCount; hIdx++) {
    const hProgress = Math.max(0, Math.min(1, (progress - hIdx * 0.11) / 0.72));
    if (hProgress <= 0 || hProgress >= 1) continue;
    const hx = stageBounds.xMax + 140 - hProgress * (w + 320);
    const hy = 160 + hIdx * 145 + Math.sin(hProgress * Math.PI * 2 + hIdx) * 85;
    const hSize = isOutro ? 34 + (hIdx % 3) * 7 : 28 + (hIdx % 3) * 6;
    const rot = hProgress * 4.8 + hIdx;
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
```

```typescript
// 2. Trong src/modes/aura-dog/index.ts — Kéo dài thời gian Intro (3300ms) VÀ Kéo dài thời gian Bắt Từng Người ở Pha 2:
export function computeAuraDogSlowSequentialTiming(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  pickStartMs: number;          // Thời điểm bắt đầu điểm hóa người thứ `index`
  groundBlessingDurMs: number;  // 480ms tỏa đài sen & cột sáng dưới chân trước khi nhấc lên
  liftFlightDurMs: number;      // 1220ms từ từ cưỡi mây bay lên vị trí đội hình
  singleCaptureTotalMs: number; // Tổng 1700ms cho 1 người
  perPersonStaggerMs: number;   // 1450ms delay giữa mỗi lần bắt người tiếp theo!
  totalPhase2DurationMs: number;
} {
  // [4W-04 FIX]: Mỗi lần bắt cách nhau 1450ms (1.45 giây) và mỗi người bay lên trong 1700ms (1.7 giây)
  // để từng cú bắt diễn ra khoan thai, uy nghiêm đúng chất Đại sư Oogway!
  const perPersonStaggerMs = total <= 1 ? 0 : Math.round(1450 * dramaFactor);
  const groundBlessingDurMs = Math.round(480 * dramaFactor);
  const liftFlightDurMs = Math.round(1220 * dramaFactor);
  const singleCaptureTotalMs = groundBlessingDurMs + liftFlightDurMs; // 1700ms
  const holdAfterLastMs = Math.round(650 * dramaFactor);

  const pickStartMs = index * perPersonStaggerMs;
  const totalPhase2DurationMs =
    Math.max(0, total - 1) * perPersonStaggerMs + singleCaptureTotalMs + holdAfterLastMs;

  return {
    pickStartMs,
    groundBlessingDurMs,
    liftFlightDurMs,
    singleCaptureTotalMs,
    perPersonStaggerMs,
    totalPhase2DurationMs,
  };
}

// Trong AuraDogMode.run(ctx):
// - Pha 1 Intro: chạy `durIntroMs = Math.round(3300 * dramaFactor)` (3.3 giây: Bão 96 cánh hoa anh đào lướt qua + Cụ Chó từ từ đi xuống tại `centerX = getDynamicStageCenterX(stage.bounds)` + Mở Pháp Trận Thái Cực Hoa Đào).
// - Pha 2 Bắt Từng Người: chạy theo `totalPhase2DurationMs` bằng mili-giây thực tế:
//   + Khi `elapsedMs < timing.pickStartMs`: người thứ `i` chưa bị bắt.
//   + Ngay khi `elapsedMs >= timing.pickStartMs`: phát `soundEffects.playOogwayMysticPick(i, total)`, bật `WinnerNamePill`.
//   + Trong `groundBlessingDurMs` (480ms đầu): hiện Đệm Mây Hoa Đào & vòng xoáy 18 cánh hoa dưới chân người thứ `i` tại mặt đất, nhân vật nhún nhẹ lấy đà.
//   + Trong `liftFlightDurMs` (1220ms tiếp theo): nâng mượt nhân vật thứ `i` theo hàm `easeInOutCubic` từ `(originX, originY)` lên `(slot.targetX, slot.targetY)`!
// - Đồng bộ `AuraDogMode.expectedDurationMs(n, config)` cộng đủ `durIntroMs + totalPhase2DurationMs + dur3Ms + dur4Ms + durOutroMs + 4000`.
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4W.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.W MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4W.md` | Đặc tả gốc: `docs/phases/PHASE_4W_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4W-01** | Mode UFO (`ufo`): Sửa lỗi nhân vật ở ngang tầm bị cắt mất đầu/thân giữa không trung (Ảnh 1 `image_eba413.jpg`) bằng **Mask Hốc Cửa Hầm Cục Bộ (`updateLocalizedUfoHatchClipMask`)** kết hợp quỹ đạo hội tụ hình phễu — đảm bảo chỉ cắt khi thực sự chui vào trong cửa hầm UFO | `impeccable`, `animate`, `review-animations` | [ ] | `src/modes/ufo/index.ts`, `ufo-actor.ts` | Nhân vật đứng hoặc bay ở ngang tầm hai bên UFO hiển thị nguyên vẹn 100%, chỉ bị cắt khi chui vào cửa bụng UFO |
| **4W-02** | Mode Gắp Thú (`claw`) & Toàn bộ Mode: Sửa lỗi Cổng Hư Không ban đầu bị bé và bị lệch phải (Ảnh 2 `image_eba7d7.jpg`) — dùng tâm màn hình động `getDynamicStageCenterX(stage.bounds)` thay cho số cứng `960` & truyền `sizeMultiplier = 2.85` phóng to Đại Cổng Mẹ lên `422×154 px` | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `src/modes/claw/index.ts`, `portal-claw-actor.ts`, `pelican/index.ts`, `aura-dog/index.ts` | Đại Cổng Hư Không ban đầu to hoành tráng gấp gần 3 lần cổng con và nằm chính giữa đỉnh màn hình trên mọi độ phân giải |
| **4W-03** | Mode Gắp Thú (`claw`): Cho 18 Ký hiệu Toán học / Vật thể Hư Không chui ra từ Đại Cổng Mẹ tỏa đều 2 bên và **bay lơ lửng bồng bềnh suốt cả lượt gắp** + Tăng thời gian treo đội hình ở cuối lên `~2.5 giây` (`holdAfterAllAlignedMs = 1750ms` + `850ms`) | `animate`, `improve-animations` | [ ] | `src/modes/claw/index.ts` | Ký hiệu toán học trôi nổi lơ lửng khắp bầu trời suốt lượt bốc; cuối màn treo đội hình đủ lâu để đọc rõ tên |
| **4W-04** | Mode Cụ Chó (`aura-dog`): Kéo dài Intro lên **`3300ms`** + Tăng gấp đôi Bão Hoa Anh Đào (**96 cánh hoa + 24 bông hoa 5 cánh + 6 dải lụa gió + 5 cánh hoa cận cảnh**) + Kéo dài động tác bắt từng người (`perPersonStaggerMs = 1450ms`, `singleCaptureTotalMs = 1700ms` gồm 480ms điểm hóa dưới chân + 1220ms cưỡi mây bay lên) | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `src/modes/aura-dog/index.ts`, `aura-dog-actor.ts` | Intro Cụ Chó đi xuống khoan thai trong mưa hoa anh đào dày đặc; mỗi lần bắt 1 người diễn ra chậm rãi, uyển chuyển |
| **4W-05** | Viết bộ Unit Test kiểm định tự động Phase 4.W (`test/phase4w-ufo-mask-claw-portal-and-dog-pacing.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4w-ufo-mask-claw-portal-and-dog-pacing.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
