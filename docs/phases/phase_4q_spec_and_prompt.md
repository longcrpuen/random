# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.Q MASTER (5 HẠNG MỤC SÁNG TẠO & SỬA LỖI: SỬA CHỮ TRÊN ĐẦU NGƯỜI Ở MODE UFO KHÔNG CHE MẤT ĐẦU, CHUẨN HÓA ĐỘNG TÁC GẮP-NÉM BỒ NÔNG & BẮT BUỘC BỒ NÔNG BAY ĐI SAU KHI ĐÁNH RẮM MỚI HIỆN KẾT QUẢ, THIẾT KẾ SFX ĐẲNG CẤP HUYỀN ẢO PHONG CÁCH KUNG FU PANDA / ĐẠI SƯ OOGWAY CHO MỖI LẦN BẮT THÊM CỦA MODE CỤ CHÓ, VÀ ĐỘC QUYỀN CHẾ ĐỘ TOKT: QUẢ RẮM HỒNG HOA ANH ĐÀO & KÝ HIỆU TOÁN HỌC CỦA BỒ NÔNG)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4Q_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4Q.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4Q.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.Q MASTER (5 HẠNG MỤC SÁNG TẠO & SỬA LỖI: NÂNG VỊ TRÍ CHỮ TRÊN ĐẦU NGƯỜI Ở MODE UFO KHÔNG CHE MẶT/ĐẦU, CHUẨN HÓA ĐỘNG TÁC GẮP-NÉM BỒ NÔNG + BẮT BUỘC BỒ NÔNG BAY KHUẤT KHỎI MÀN HÌNH SAU KHI ĐÁNH RẮM MỚI HIỆN KẾT QUẢ, SFX HUYỀN ẢO ĐẲNG CẤP KUNG FU PANDA CHO MỖI LẦN BẮT THÊM Ở MODE CỤ CHÓ, VÀ QUẢ RẮM HỒNG HOA ANH ĐÀO KÈM KÝ HIỆU TOÁN HỌC DÀNH RIÊNG CHO CHẾ ĐỘ TOKT — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4Q_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4Q.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4Q.md` với bảng 5 hạng mục (`4Q-01` đến `4Q-05`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4Q_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4Q.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4Q_SPEC_AND_PROMPT.md` cho cả 5 hạng mục:**
>    * **`4Q-01` (`src/world/scene.ts`, `src/world/person-sprite.ts`, `src/modes/ufo/index.ts` — Mode UFO (`ufo`): Sửa dứt điểm lỗi phần chữ `WinnerNamePill` / `NameBubble` trên đầu người đè che mất luôn cả phần đầu khi đang hút):**
>      + **Nguyên nhân gốc rễ**:
>        1. Trong `PersonSprite`, gốc tọa độ `(0, 0)` của `root` nằm ở vùng ngực/eo, phần đầu (`headContainer`) nằm ở `HEAD_Y = -26`, và đỉnh vòm tóc vươn lên tới `localY = -44` (khi nhân với `actorScaleMultiplier = 1.35x` thì đỉnh tóc nằm ở `y ≈ -60px` so với `sprite.root.y`).
>        2. Khi `UfoMode` kéo nhân vật bay lên và gọi `stage.syncWinnerNamePillPosition(victim)`, hàm này đang tính tọa độ `y` của bảng tên từ `sprite.root.y - 28` (hoặc `displayedHeight` bị trả về nhỏ khi `nameBubble` ẩn), cộng thêm việc `resolveWinnerPillCollisions()` đẩy bảng tên xuống dưới (`a.y += pushY`) khi có nhiều bảng tên gần nhau, khiến khung chữ `WinnerNamePill` (cao `46px`) đè sụp xuống che kín toàn bộ khuôn mặt và cái đầu của nhân vật đang bị hút!
>      + **Cách sửa bắt buộc**:
>        1. Trong `PersonSprite` (`src/world/person-sprite.ts`), thêm phương thức chuẩn `getVisualHeadTopPosition(): { x: number; y: number }`:
>           - Tính chính xác đỉnh đầu/tóc thực tế trên màn hình (đã tính cả `actorScaleMultiplier`, `built.root.y` và `floatOffsetY`):
>             `headTopY = this.root.y + (this.built?.root?.y ?? this.floatOffsetY ?? 0) - Math.round(52 * (this.baseScale * this.actorScaleMultiplier))` (với skin ảnh custom `82×82` thì `headTopY = this.root.y - 84`).
>        2. Trong `WorldScene.syncWinnerNamePillPosition(sprite)` (`src/world/scene.ts`):
>           - Neo tâm bảng tên `WinnerNamePill` cao hẳn lên phía trên đỉnh tóc một khoảng thoáng **`34px`** (`targetPillY = headTopY - 34`, tương đương `sprite.root.y - 98px`), để giữa cạnh dưới của khung chữ và đỉnh tóc nhân vật luôn có một khoảng hở rõ ràng `12px–16px`, **lộ trọn vẹn 100% khuôn mặt, mái tóc và cái đầu của người đang bị UFO hút!**
>        3. Trong `WorldScene.resolveWinnerPillCollisions()` (`src/world/scene.ts`):
>           - Khi giải va chạm giữa 2 bảng tên, ưu tiên đẩy tách theo phương ngang (`pushX`) và nếu đẩy dọc thì **chỉ đẩy nhích lên trên (`-Math.abs(pushY)`) hoặc khóa cứng giới hạn dưới `pill.y <= spriteHeadTopY - 26`**, tuyệt đối không bao giờ cho phép `resolveWinnerPillCollisions()` đẩy bảng tên tụt xuống đè lên đầu nhân vật!
>
>    * **`4Q-02` (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts` — Mode Bồ Nông (`pelican`): Chuẩn hóa động tác Gắp & Hất Ném Lên Trời sống động + BẮT BUỘC sau khi đánh rắm và người rơi xong, Bồ Nông phải vỗ cánh BAY VÚT ĐI KHỎI MÀN HÌNH rồi mới hiện kết quả!):**
>      + **1. Chuẩn hóa động tác Gắp & Ném Lên Trời (Pha 1 — `Snatch & Sky-Catapult`)**:
>        - Hiện tại trong Pha 1, Bồ Nông mới chỉ lướt qua gần mục tiêu rồi mục tiêu tự bay lên, thiếu lực gắp vật lý từ mỏ Bồ Nông!
>        - **Sửa lại thành Chu kỳ 3 Nhịp Gắp – Kẹp – Hất Tung rõ rệt cho từng mục tiêu `slot[i]`**:
>          + **Nhịp A — Lao Xuống Há Mỏ (`Approach Dive`, `0 -> 55%` khoảng gắp)**: Bồ Nông lao xuống sát ngay trước mặt mục tiêu `(slot.originX - 52, slot.originY - 18)`, nghiêng người chúi xuống (`rotation = +0.18 rad`), há rộng mỏ (`pelicanActor.setMouthOpen(0.95)`).
>          + **Nhịp B — Ngậm Mỏ Kẹp Chặt (`Beak Clamp`, `55% -> 72%` khoảng gắp)**: Ngay khoảnh khắc chạm mục tiêu, Bồ Nông khép phập mỏ kẹp lấy mục tiêu (`setMouthOpen(0.18)`), mục tiêu gắn theo đầu mỏ Bồ Nông (`slot.victim.root.position = beakTipPos`).
>          + **Nhịp C — Hất Mạnh Đầu Ném Vút Lên Trời (`Head-Flick Sky Toss`, `72% -> 100%`)**: Bồ Nông ngửa mạnh đầu hất tung lên trên (`rotation = -0.28 rad`, `scale.set(0.90, 1.15)`), mở mỏ (`setMouthOpen(0.85)`) phóng nhân vật bay vút theo quỹ đạo Parabol cao vồng lên điểm lơ lửng `(slot.hoverX, slot.hoverY)` kèm đệm gió xoáy dưới chân!
>      + **2. Bổ sung Pha 4 Bắt Buộc — Sau khi đánh rắm, Bồ Nông phải BAY VÚT ĐI KHỎI MÀN HÌNH rồi mới hiện kết quả (`Pha 4: Post-Fart Smug Fly-Away Exit`)**:
>        - Hiện tại sau khi đánh rắm (Pha 2) và người rơi xuống (Pha 3), con Bồ Nông vẫn đứng đơ giữa đỉnh màn hình `(960, 155)` rồi bảng kết quả hiện đè lên luôn!
>        - **Cách sửa bắt buộc**:
>          + Ngay khi Bồ Nông phóng quả rắm khổng lồ ở Pha 2: Áp lực phản lực của quả rắm đẩy Bồ Nông nảy giật về phía trước (`recoilForwardX = +42px`), gương mặt nhẹ nhõm khoái chí.
>          + Sau khi các nạn nhân bắt đầu rơi tự do ở Pha 3 và bước sang **Pha 4 (`durPhase4Ms = Math.round(1150 * dramaFactor)` — Bồ Nông Vỗ Cánh Bay Vút Khỏi Màn Hình)**:
>            - Bồ Nông khép mỏ (`setMouthOpen(0.05)`), nghiêng mình lấy đà rồi **vỗ cánh tăng tốc bay vút theo đường cong hướng lên góc trên bên phải ra khỏi hẳn màn hình (`x` bay từ `960` vượt qua `stage.bounds.xMax + 280 = 2200`, `y` bay vọt lên `-160`, kèm 3 vệt gió trắng lướt theo đuôi)**!
>            - Chỉ khi **cả toàn bộ nạn nhân đã rơi khuất khỏi đáy màn hình VÀ Bồ Nông đã bay khuất hẳn khỏi màn hình (`pelicanActor.root.x > stage.bounds.xMax + 220`)** thì `PelicanMode.run()` mới kết thúc và mở bảng kết quả `ResultModal`!
>
>    * **`4Q-03` (`src/audio/sound-effects.ts`, `src/audio/api.ts`, `src/modes/aura-dog/index.ts` — Mode Cụ Chó (`aura-dog`): Thêm & Đổi SFX riêng biệt cho MỖI LẦN BẮT THÊM NGƯỜI — Âm hưởng Huyền Ảo, Đẳng Cấp kiểu *Kung Fu Panda* / Đại Sư Oogway):**
>      + **Nguyên nhân**: Hiện tại ở Mode Cụ Chó, khi bắt thêm từng người lên bệ hoa (hoặc ở các mode khác), code đang dùng chung tiếng `claw_grip` / `sparkle` nghe giống hệt nhau giữa các mode và thiếu chất tiên cảnh võ học!
>      + **Thiết kế Bộ Tổng Hợp Âm Thanh Độc Quyền Cho Mode Cụ Chó: `"Oogway Celestial Jade & Guzheng Chi Chime"` (`playOogwayMysticPick(stepIndex, totalSteps)` trong `src/audio/sound-effects.ts`)**:
>        - Với **mỗi lần Cụ Chó bắt thêm một người thứ `i` (`i = 0, 1, 2, ..., N - 1`)** trong Pha 2 và khi cả đội hình bay lên trời theo Hình Nón ở Pha 4:
>          1. **Lớp 1 — Chuông Ngọc Bích & Bát Hát Tây Tạng Ngân Vang (`Jade Temple Bell & Tibetan Singing Bowl`)**: Sóng `sine` cơ bản kết hợp họa âm phi điều hòa đặc trưng của chuông ngọc phương Đông (`1.0f` + `2.756f` ở biên độ nhỏ `0.022`), tạo tiếng *"Boong... ngân..."* sâu thẳm, thanh tịnh.
>          2. **Lớp 2 — Tiếng Gảy Đàn Cổ Tranh / Đàn Tỳ Bà Thang Âm Ngũ Cung Cung Đình (`Ascending Pentatonic Guzheng Pluck`)**:
>             - Dùng thang âm Ngũ Cung Phương Đông chuẩn nhạc nền *Oogway Ascends* (*Kung Fu Panda*): **`F# Major / Eb Minor Pentatonic` hoặc `C Major Celestial Pentatonic` (`[261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25, 783.99, 880.00]` Hz — `Đô - Rê - Mi - Sol - La - Đô5 - Rê5 - Mi5 - Sol5 - La5`)**.
>             - **Điểm đắt giá nhất**: Người thứ 1 được bắt vang lên nốt `Đô (C4)` kèm hợp âm rải nhẹ; người thứ 2 được bắt thêm ngân lên nốt `Rê (D4)`; người thứ 3 ngân lên `Mi (E4)`; người thứ 4 ngân lên `Sol (G4)`; người thứ 5 ngân lên `La (A4)`... **Cứ mỗi lần bắt thêm 1 người, âm giai Ngũ Cung lại thăng hoa cao lên 1 bậc như một bản nhạc cổ phong huyền ảo đang được gảy nối tiếp nhau!**
>          3. **Lớp 3 — Tiếng Sáo Trúc & Gió Linh Khí Ngân Mượt (`Mystic Bamboo Xiao Flute Breath`)**: Một làn sóng `triangle` lọc qua `bandpass` mềm mại có nhịp rung `vibrato 5.2Hz` vuốt nhẹ ở đuôi âm thanh (`0.55s`), tạo cảm giác linh khí hoa đào bay lượn quanh người.
>        - Đăng ký tên SFX mới `'aura_dog_pick'` và `'aura_dog_ascend'` trong `src/audio/api.ts`, và gọi `soundEffects.playOogwayMysticPick(i, chosenSprites.length)` tại đúng khoảnh khắc bắt đầu nâng từng người thứ `i` lên trong `src/modes/aura-dog/index.ts`!
>
>    * **`4Q-04` (`src/modes/pelican/index.ts`, `src/audio/sound-effects.ts` — [SÁNG TẠO ĐỘC QUYỀN CHẾ ĐỘ TOKT] Sẽ ra sao nếu Rắm của Bồ Nông màu Hồng, kèm Hoa Anh Đào và Ký Tự Toán Học?):**
>      + **Biến ý tưởng "What-if" thành Tuyệt Kỹ Độc Quyền khi bật Chế Độ `TOKT` (`ctx.config.toktMode === true`) ở Mode Bồ Nông**:
>        - **Khi tắt TOKT (`!ctx.config.toktMode`)**: Giữ nguyên quả rắm mây độc hài hước truyền thống (Xanh bạc hà `#98E4D6` – Vàng bơ `#FFE082` – Tím `#D8B4E2`).
>        - **Khi BẬT Chế độ TOKT (`ctx.config.toktMode === true`) — Kích hoạt tuyệt kỹ `"RẮM HỒNG HỌC THUẬT: BÃO HOA ANH ĐÀO & BẤT ĐẲNG THỨC GIẢI TÍCH" (`drawPelicanToktPinkMathSakuraFartBlast`)`**:
>          1. **Đám Mây Rắm Nước Hoa 5 Sắc Độ Hồng Pastel & Hồng Cánh Sen (`5-Shade Pink Perfume Cloud`)**:
>             - Toàn bộ 12 múi mây rắm khổng lồ và 3 vòng sóng xung kích chuyển sang **bảng màu 5 sắc độ Hồng rực rỡ (`0xFFE5EC` Hồng sương mai, `0xFFC2D1` Hồng phấn, `0xFFB3C6` Hồng anh đào, `0xFF8FAB` Hồng đào tươi, `0xF72585` Hồng cánh sen đậm)** viền mận `#6B3A5B` kèm ánh kim tuyến vàng `#FFE082`!
>          2. **20 Bông Hoa & Cánh Hoa Anh Đào 5 Cánh Xoay Lốc Trong Đám Mây Rắm**:
>             - Từ mông Bồ Nông phun trào ra **20 bông hoa 5 cánh & cánh hoa anh đào hồng phấn** bay xoáy theo luồng sóng xung kích, vừa bay vừa tự xoay tròn mềm mại.
>          3. **14 Ký Tự Toán Kinh Tế (`∑`, `∫`, `π`, `∞`, `√`, `Δ`, `f(x)`, `eˣ`, `∂`, `λ`, `σ`, `lim`, `∇`, `±`) Phóng Ra Từ Quả Rắm Hồng**:
>             - Quản lý một pool gồm **14 `PIXI.Text` ký hiệu toán học cỡ lớn (`fontSize = 24px`, `fontWeight: '800'`, tô màu Hồng Sen `#F72585`, Vàng Bơ `#FFE082`, Trắng Kem `#FFF7F2`, viền đậm `#6B3A5B` dày `4px`)** bắn tung tóe hình rẻ quạt từ mông Bồ Nông xuống thẳng đội hình những người đang lơ lửng!
>             - Các nạn nhân nhìn như bị **"sát thương tâm lý bởi một bầu trời Giải tích, Xác suất Thống kê và Hoa hồng"** thổi bay rơi thẳng khỏi màn hình!
>          4. **Âm thanh Rắm Hồng TOKT (`playPelicanToktPinkMathFartSfx`)**: Kết hợp tiếng rắm trầm hài hước pha lẫn **tiếng chuông lấp lánh (*Magical Sparkle Chime*)** tạo độ tương phản "vừa bựa vừa thơ mộng"!
>
>    * **`4Q-05` (`test/phase4q-creative-and-fixes.test.ts` — Viết bộ Unit Test kiểm định toàn diện Phase 4.Q):**
>      + Viết bộ test `test/phase4q-creative-and-fixes.test.ts` kiểm chứng tự động cả 4 hạng mục trên và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 5/5 hạng mục trong `docs/handoff/PROGRESS_PHASE_4Q.md` đã được tích `[x]`.

---

## PHẦN 2: PHÂN TÍCH SÁNG TẠO & CHẨN ĐOÁN KỸ THUẬT CHO 4 YÊU CẦU MỚI

| Mã | Yêu cầu của Người dùng | Chẩn đoán gốc rễ & Ý tưởng Sáng tạo | Giải pháp kỹ thuật triệt để trong Phase 4.Q |
| :---: | :--- | :--- | :--- |
| **`4Q-01`** | **Mode UFO**: Phần chữ ở trên đầu người đang che mất luôn cả phần đầu, sửa lại đi. | • `WinnerNamePill` cao `46px` nhưng đang neo gần `sprite.root.y - 28` (ngay vị trí đầu `HEAD_Y = -26`), cộng thêm `resolveWinnerPillCollisions()` có thể đẩy chữ tụt xuống mặt. | • Thêm `victim.getVisualHeadTopPosition()` tính đúng đỉnh đầu/tóc đã nhân `actorScale`.<br>• Neo `WinnerNamePill` tại **`headTopY - 34px`** (cách đỉnh tóc `~14px` khoảng thoáng) và khóa cận dưới trong hàm chống va chạm để chữ luôn nổi cao phía trên đầu! |
| **`4Q-02`** | **Mode Bồ Nông**: Check lại động tác gắp và ném lên trời; động tác sau khi đánh rắm phải bay đi rồi mới hiện kết quả. | • Pha 1 thiếu nhịp cúi mỏ kẹp chặt rồi hất cổ ném lên.<br>• Sau Pha 2 (đánh rắm) & Pha 3 (người rơi), Bồ Nông vẫn đứng yên ở `(960, 155)` lúc hiện bảng kết quả. | • **Pha 1**: Chuẩn hóa 3 nhịp *Lao xuống há mỏ $\rightarrow$ Kẹp chặt mỏ $\rightarrow$ Hất mạnh cổ phóng mục tiêu theo đường cong Parabol*.<br>• **Thêm Pha 4 (`1150ms`)**: Sau khi đánh rắm làm mọi người rơi hết, Bồ Nông nảy phản lực rồi **vỗ cánh bay vút ra khỏi hẳn góc trên màn hình (`x > 2200`)** rồi mới hiện kết quả! |
| **`4Q-03`** | **Mode Cụ Chó**: Với mỗi lần bắt thêm hãy thêm SFX, và đổi SFX đi, nghe giống nhau ở các mode quá; làm sao nghe cho nó đẳng cấp, huyền ảo kiểu *Kung Fu Panda*. | • Đang dùng chung SFX `claw_grip` đơn điệu với Máy Gắp và Bồ Nông. | • Thiết kế synthesizer **`playOogwayMysticPick(stepIndex)`** kết hợp **Chuông Ngọc / Bát Hát Tây Tạng + Đàn Cổ Tranh (Guzheng) gảy theo thang âm Ngũ Cung tăng dần từng bậc (`C4 -> D4 -> E4 -> G4 -> A4 -> C5...`) + Sáo Trúc ngân** cho mỗi người được bắt thêm! |
| **`4Q-04`** | **Sáng tạo Mode Bồ Nông (`TOKT`)**: Sẽ ra sao nếu rắm của bồ nông cũng màu hồng, kèm tí hoa và ký tự toán (dành riêng chế độ TOKT)? | • Một cú "Plot Twist" cực kỳ duyên dáng và hài hước: biến cú đánh rắm lầy lội thành **"Bão Nước Hoa Anh Đào & Công Thức Toán Kinh Tế"**! | • Khi `config.toktMode === true`, hàm `drawPelicanCartoonFartBlast` tự động chuyển sang **`drawPelicanToktPinkMathSakuraFartBlast`**: Mây rắm 5 sắc độ Hồng Pastel/Lotus + 20 đóa hoa anh đào xoay lốc + **14 ký hiệu Toán học (`∫, ∑, π, ∞, √, Δ, f(x), eˣ...`)** bắn tung tóe kèm tiếng chuông lấp lánh pha tiếng rắm! |

---

## PHẦN 3: CODE MẪU SỬA LỖI & SÁNG TẠO CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4Q-01`: Sửa Vị Trí Chữ Trên Đầu Người Ở Mode UFO — Nổi Cao Phía Trên Đỉnh Đầu, Tuyệt Đối Không Che Khuôn Mặt Hay Mái Tóc (`src/world/person-sprite.ts`, `src/world/scene.ts`, `src/modes/ufo/index.ts`)

```typescript
// 1. Trong src/world/person-sprite.ts — Thêm phương thức lấy tọa độ Đỉnh Đầu Thực Tế (Visual Head Top Position):
/**
 * 4Q-01: Trả về tọa độ (x, y) của ĐỈNH ĐẦU / ĐỈNH TÓC nhân vật trong không gian parent container,
 * đã tính đầy đủ cả độ lệch bay lơ lửng (built.root.y / floatOffsetY) và hệ số phóng đại (baseScale * actorScaleMultiplier).
 * Giúp đặt bảng tên WinnerNamePill cao hẳn lên trên đầu, KHÔNG BAO GIỜ che mất đầu hay mặt nhân vật!
 */
public getVisualHeadTopPosition(): { x: number; y: number } {
  const rx = typeof this.root?.x === 'number' ? this.root.x : this.x;
  const ry = typeof this.root?.y === 'number' ? this.root.y : this.y;
  const innerOffsetX = typeof this.built?.root?.x === 'number' ? this.built.root.x : 0;
  const innerOffsetY =
    typeof this.built?.root?.y === 'number' && this.built.root.y !== 0
      ? this.built.root.y
      : this.floatOffsetY;

  const totalScale = Math.max(1, (this.baseScale ?? 1) * (this.actorScaleMultiplier ?? 1.35));
  // Nếu là skin ảnh custom (khung 82x82 đặt đáy ở y=44 -> đỉnh ảnh ở y = -38 * totalScale):
  // Nếu là nhân vật Chibi (HEAD_Y = -26, vòm tóc lên tới y = -44 -> nhân totalScale 1.35x là ~ -60px):
  const localHeadTopY = this.built?.customImageRig
    ? -46 * totalScale
    : -48 * totalScale;

  return {
    x: rx + innerOffsetX,
    y: ry + innerOffsetY + localHeadTopY,
  };
}
```

```typescript
// 2. Trong src/world/scene.ts — Sửa hàm syncWinnerNamePillPosition(sprite) và resolveWinnerPillCollisions():
public syncWinnerNamePillPosition(sprite: PersonSprite): void {
  const pill = this.winnerNamePills.get(sprite.id ?? sprite.person?.id);
  if (!pill || !pill.visible) return;

  // Lấy tọa độ đỉnh tóc thực tế của nhân vật:
  const headTop =
    typeof sprite.getVisualHeadTopPosition === 'function'
      ? sprite.getVisualHeadTopPosition()
      : { x: sprite.root.x, y: sprite.root.y - 68 };

  // Quy đổi điểm phía trên đỉnh đầu 36px (đủ chỗ cho nửa chiều cao 23px của WinnerNamePill + 13px khoảng hở thoáng!)
  // sang hệ tọa độ của topmostWinnerNameHUD:
  const parentContainer = sprite.root.parent ?? this.charactersContainer;
  const globalAnchor = parentContainer.toGlobal(new Point(headTop.x, headTop.y - 36));
  const localHudPos = this.topmostWinnerNameHUD.toLocal(globalAnchor);

  const clampedX = Math.max(95, Math.min(1825, localHudPos.x));
  const clampedY = Math.max(36, Math.min(1020, localHudPos.y));

  pill.position.set(clampedX, clampedY);
  // Lưu lại giới hạn Y tối đa (không bao giờ được phép tụt xuống thấp hơn localHudPos.y + 8 làm che đầu nhân vật!):
  (pill as any).__maxAllowedY = clampedY + 6;
}

// Trong WorldScene.resolveWinnerPillCollisions() (src/world/scene.ts):
// Sau vòng lặp tách va chạm, áp dụng khóa cận dưới __maxAllowedY cho mọi pill:
for (const pill of visiblePills) {
  const hw = (((pill as any).__baseWidth ?? 120) * autoScale * 0.5) + 12;
  const hh = (((pill as any).__baseHeight ?? 44) * autoScale * 0.5) + 10;
  const maxAllowedY = typeof (pill as any).__maxAllowedY === 'number' ? (pill as any).__maxAllowedY : 1040 - hh;

  pill.x = Math.max(hw, Math.min(1920 - hw, pill.x));
  // BẮT BUỘC giữ pill.y <= maxAllowedY để bảng tên chỉ có thể nhích lên cao hơn chứ KHÔNG BAO GIỜ đè xuống đầu người!
  pill.y = Math.max(hh, Math.min(maxAllowedY, pill.y));
}
```

---

### 3.2. Code mẫu `4Q-02` & `4Q-04`: Mode Bồ Nông (`pelican`) — Chuẩn Hóa Động Tác Gắp-Ném 3 Nhịp, Thêm Tuyệt Kỹ "Rắm Hồng Hoa Anh Đào & Ký Hiệu Toán Học" Cho Chế Độ TOKT, Và Bắt Buộc Bồ Nông Vỗ Cánh Bay Đi Khỏi Màn Hình Sau Khi Đánh Rắm Rồi Mới Hiện Kết Quả (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts`)

```typescript
// 1. Trong src/modes/pelican/index.ts — Bổ sung bộ vẽ Quả Rắm Hồng Hoa Anh Đào & Ký Hiệu Toán Học (Độc quyền TOKT Mode):
import { Container, Graphics, Text } from 'pixi.js';
import { createSyncedPixiText } from '../../world/style/font-sync';

export class PelicanToktMathFartOverlay {
  public readonly container = new Container();
  private readonly mathTexts: Text[] = [];
  private static readonly MATH_SYMBOLS = [
    '∫', '∑', 'π', '∞', '√', 'Δ', 'f(x)', 'eˣ', '∂', 'λ', 'σ', 'lim', '∇', '±',
  ];
  private static readonly PINK_MATH_COLORS = [
    0xF72585, // Hồng cánh sen đậm
    0xFFE082, // Vàng bơ sáng
    0xFFF7F2, // Trắng kem
    0xFF8FAB, // Hồng đào tươi
    0xFFB3C6, // Hồng anh đào
  ];

  constructor() {
    this.container.label = 'PelicanToktMathFartOverlay';
    this.container.zIndex = 945000;
    this.initMathNodes();
  }

  private initMathNodes(): void {
    for (let i = 0; i < PelicanToktMathFartOverlay.MATH_SYMBOLS.length; i++) {
      const sym = PelicanToktMathFartOverlay.MATH_SYMBOLS[i]!;
      const col = PelicanToktMathFartOverlay.PINK_MATH_COLORS[
        i % PelicanToktMathFartOverlay.PINK_MATH_COLORS.length
      ]!;
      try {
        const txt = createSyncedPixiText(sym, {
          fontSize: 24,
          fontWeight: '800',
          fill: col,
          stroke: { color: 0x6B3A5B, width: 4.0, join: 'round' },
        });
        txt.anchor.set(0.5, 0.5);
        txt.visible = false;
        this.container.addChild(txt);
        this.mathTexts.push(txt);
      } catch {
        // headless fallback
      }
    }
  }

  public updateMathParticles(
    buttX: number,
    buttY: number,
    blastProgress: number,
    isToktMode: boolean
  ): void {
    if (!isToktMode || blastProgress <= 0.01 || blastProgress >= 0.99) {
      for (const t of this.mathTexts) t.visible = false;
      return;
    }

    const easeOut = 1 - Math.pow(1 - blastProgress, 3);
    const fade = Math.max(0, 1 - Math.max(0, (blastProgress - 0.62) / 0.38));
    const total = this.mathTexts.length;

    for (let i = 0; i < total; i++) {
      const tNode = this.mathTexts[i]!;
      // Góc bắn hình rẻ quạt rộng xuống phía dưới và sang 2 bên (từ góc 15 độ đến 165 độ):
      const angle = (Math.PI * 0.08) + (i / Math.max(1, total - 1)) * (Math.PI * 0.84);
      const speedRadius = (110 + (i % 3) * 85) * easeOut;
      const mx = buttX + Math.cos(angle) * speedRadius * 1.45;
      const my = buttY + Math.sin(angle) * speedRadius * 0.95 + (i % 2) * 18;

      tNode.visible = true;
      tNode.position.set(mx, my);
      tNode.alpha = fade;
      tNode.rotation = (blastProgress * 6.5 + i) * (i % 2 === 0 ? 1 : -1);
      tNode.scale.set(0.75 + Math.sin(blastProgress * Math.PI) * 0.55);
    }
  }

  public destroy(): void {
    this.container.destroy({ children: true });
    this.mathTexts.length = 0;
  }
}

/**
 * 4Q-04: Hàm vẽ Quả Rắm Khổng Lồ của Bồ Nông:
 * - Nếu isToktMode === true: Vẽ Đám Mây Rắm Màu Hồng 5 Sắc Độ + 20 Bông Hoa Anh Đào Xoay Lốc!
 * - Nếu isToktMode === false: Vẽ Đám Mây Rắm Hoạt Hình Truyền Thống (Mint / Butter / Lavender).
 */
export function drawPelicanCartoonFartBlast(
  gfx: Graphics,
  buttX: number,
  buttY: number,
  blastProgress: number, // 0 -> 1
  isToktMode = false
): void {
  gfx.clear();
  if (blastProgress <= 0.01 || blastProgress >= 1.0) return;

  const easeOut = 1 - Math.pow(1 - blastProgress, 3);
  const fade = Math.max(0, 1 - Math.max(0, (blastProgress - 0.58) / 0.42));

  // 1. Ba vòng sóng xung kích lan tỏa khắp bầu trời:
  const ringColors = isToktMode
    ? [0xF72585, 0xFF8FAB, 0xFFB3C6]
    : [0x98E4D6, 0xFFE082, 0xD8B4E2];

  for (let r = 0; r < 3; r++) {
    const ringProgress = Math.max(0, Math.min(1, (blastProgress - r * 0.10) / 0.78));
    if (ringProgress <= 0) continue;
    const rx = 70 + ringProgress * 760;
    const ry = 40 + ringProgress * 310;
    const cy = buttY + ringProgress * 195;
    gfx.ellipse(buttX, cy, rx, ry).stroke({
      color: ringColors[r % ringColors.length]!,
      width: Math.max(1.8, 6.0 * (1 - ringProgress)),
      alpha: 0.88 * (1 - ringProgress),
    });
  }

  // 2. 10 Múi Mây Rắm Khổng Lồ Phồng To (Hồng 5 sắc độ nếu bật TOKT!):
  const puffs: Array<[number, number, number, number]> = isToktMode
    ? [
        [0, 22, 42, 0xFFC2D1],
        [-48, 46, 36, 0xFF8FAB],
        [48, 46, 36, 0xFFB3C6],
        [-92, 82, 32, 0xFFE5EC],
        [0, 78, 48, 0xFF8FAB],
        [92, 82, 32, 0xFFE5EC],
        [-54, 118, 35, 0xF72585],
        [54, 118, 35, 0xF72585],
        [0, 128, 40, 0xFFC2D1],
      ]
    : [
        [0, 22, 42, 0x98E4D6],
        [-48, 46, 36, 0xFFE082],
        [48, 46, 36, 0xD8B4E2],
        [-92, 82, 32, 0x98E4D6],
        [0, 78, 48, 0xFFE082],
        [92, 82, 32, 0x98E4D6],
        [-54, 118, 35, 0xD8B4E2],
        [54, 118, 35, 0x98E4D6],
        [0, 128, 40, 0xFFE082],
      ];

  for (const [dx, dy, rad, col] of puffs) {
    const px = buttX + dx * (0.45 + easeOut * 1.25);
    const py = buttY + dy * (0.45 + easeOut * 1.25);
    const pr = rad * (0.55 + easeOut * 0.80);
    gfx.circle(px, py, pr)
      .fill({ color: col, alpha: 0.84 * fade })
      .stroke({ color: 0x6B3A5B, width: 3.0, alpha: 0.92 * fade });
  }

  // 3. Nếu đang ở Chế độ TOKT: Vẽ thêm 18 Đóa Hoa Anh Đào 5 Cánh & Cánh Hoa Hồng bay tung tóe từ đám mây rắm!
  if (isToktMode) {
    const flowerColors = [0xFFF0EA, 0xFFC2D1, 0xFF8FAB, 0xF72585];
    for (let f = 0; f < 18; f++) {
      const fAngle = (Math.PI * 0.05) + (f / 17) * (Math.PI * 0.90);
      const dist = (65 + (f % 4) * 75) * (0.3 + easeOut * 1.35);
      const fx = buttX + Math.cos(fAngle) * dist * 1.35;
      const fy = buttY + Math.sin(fAngle) * dist * 0.90;
      const rot = blastProgress * 8 + f;
      const fColor = flowerColors[f % flowerColors.length]!;

      if (f % 3 === 0) {
        // Vẽ bông hoa anh đào 5 cánh tròn xinh xắn:
        for (let p = 0; p < 5; p++) {
          const pa = rot + (p * Math.PI * 2) / 5;
          gfx.circle(fx + Math.cos(pa) * 5.2, fy + Math.sin(pa) * 5.2, 4.2)
            .fill({ color: fColor, alpha: 0.92 * fade })
            .stroke({ color: 0x6B3A5B, width: 1.4, alpha: 0.85 * fade });
        }
        gfx.circle(fx, fy, 3.0).fill({ color: 0xFFE082, alpha: 0.95 * fade });
      } else {
        // Vẽ cánh hoa anh đào đơn bay lượn:
        const ca = Math.cos(rot);
        const sa = Math.sin(rot);
        const sz = 5.5;
        gfx.moveTo(fx - ca * sz, fy - sa * sz)
          .quadraticCurveTo(fx - sa * sz * 0.7, fy + ca * sz * 0.7, fx + ca * sz, fy + sa * sz)
          .quadraticCurveTo(fx + sa * sz * 0.7, fy - ca * sz * 0.7, fx - ca * sz, fy - sa * sz)
          .closePath()
          .fill({ color: fColor, alpha: 0.90 * fade })
          .stroke({ color: 0x6B3A5B, width: 1.3, alpha: 0.80 * fade });
      }
    }
  }
}
```

```typescript
// 2. Trong PelicanMode.run(ctx) (src/modes/pelican/index.ts):
// A. CHUẨN HÓA ĐỘNG TÁC GẮP & NÉM LÊN TRỜI Ở PHA 1 (Có nhịp cúi mỏ kẹp chặt rồi hất mạnh đầu ném lên!):
// Với mỗi slot[i], mốc thời gian bắt đầu lao xuống là `approachStartMs = i * perVictimSnatchGapMs`,
// mốc kẹp mỏ chính xác tại `clampTimeMs = approachStartMs + 340`:
// - Khi elapsedMs ∈ [approachStartMs, clampTimeMs]:
//   + Bồ Nông lao sát xuống mục tiêu `(slot.originX - 48, slot.originY - 16)`.
//   + Há rộng mỏ đón mồi: `pelicanActor.setMouthOpen?.(0.92)`, nghiêng chúi nhẹ `pelicanActor.root.rotation = 0.16`.
// - Ngay tại `elapsedMs >= clampTimeMs` (`!slot.snatched`):
//   + `slot.snatched = true;`
//   + Bồ Nông khép mỏ kẹp chặt mục tiêu rồi hất mạnh cổ lên trời:
//     `pelicanActor.setMouthOpen?.(0.22);`
//     `pelicanActor.root.rotation = -0.26;` // Hất ngược đầu tung người lên!
//     `pelicanActor.root.scale.set(0.92, 1.14);`
//   + Nhân vật bay vút từ mỏ Bồ Nông theo đường cong Parabol cao vồng (`arcY = Math.sin(tossT * Math.PI) * -125`)
//     lên điểm lơ lửng `(slot.hoverX, slot.hoverY)` và bật `stage.showWinnerNamePill(slot.victim)`.

// B. BỔ SUNG PHA 4 BẮT BUỘC SAU KHI ĐÁNH RẮM — BỒ NÔNG VỖ CÁNH BAY VÚT ĐI KHỎI MÀN HÌNH RỒI MỚI HIỆN KẾT QUẢ!
// Ngay sau Pha 3 (hoặc kết hợp nửa cuối Pha 3 + Pha 4 `durPhase4Ms = Math.round(1150 * dramaFactor)`):
const flyExitStartX = pelicanActor.root.x;
const flyExitStartY = pelicanActor.root.y;
// Hướng bay vút ra khỏi hẳn màn hình (nếu đang quay mặt sang phải thì bay vọt sang phải x = 2240, ngược lại x = -320):
const exitDir = pelicanActor.root.scale.x >= 0 ? 1 : -1;
const flyExitTargetX = exitDir > 0 ? stage.bounds.xMax + 320 : stage.bounds.xMin - 320;
const flyExitTargetY = -140; // Bay vút lên cao khuất khỏi bầu trời!

audio.play('ufo_leave');
await runUninterruptiblePelicanPhase(Math.round(1150 * dramaFactor), (elapsedMs) => {
  const p = Math.min(1, elapsedMs / Math.max(1, Math.round(1150 * dramaFactor)));
  // Đường cong lấy đà rồi phóng vút đi (easeInBack nhẹ ở 20% đầu rồi vọt nhanh easeInCubic):
  const accel = p * p * (2.2 * p - 1.2);

  midAirWindRingGfx.clear();
  fartCloudGfx.clear();
  toktMathFartOverlay.updateMathParticles(0, 0, 1, false); // Tắt hạt sau khi đã tan

  pelicanActor.setMouthOpen?.(0.05);
  pelicanActor.updateFlight?.(0.032); // Vỗ cánh nhanh gấp đôi khi bay vút đi!
  pelicanActor.root.x = flyExitStartX + (flyExitTargetX - flyExitStartX) * Math.max(0, accel);
  pelicanActor.root.y = flyExitStartY + (flyExitTargetY - flyExitStartY) * (p * p);
  pelicanActor.root.rotation = exitDir * -0.22 * p;
});

// Đảm bảo Bồ Nông đã ẩn hoàn toàn ở ngoài màn hình trước khi kết thúc hàm run() và mở bảng kết quả!
pelicanActor.root.visible = false;
```

---

### 3.3. Code mẫu `4Q-03`: Thiết Kế SFX Đẳng Cấp, Huyền Ảo Phong Cách *Kung Fu Panda* (Đại Sư Oogway) Cho Mỗi Lần Bắt Thêm Người Của Mode Cụ Chó (`src/audio/sound-effects.ts`, `src/audio/api.ts`, `src/modes/aura-dog/index.ts`)

```typescript
// 1. Trong src/audio/sound-effects.ts — Thêm hàm tổng hợp âm thanh "Oogway Celestial Jade & Guzheng Pentatonic Pick":
/**
 * 4Q-03: Âm thanh Độc Quyền khi Cụ Chó Đắc Đạo bắt thêm từng người (Kung Fu Panda / Master Oogway Vibe)
 * - Không dùng chung tiếng claw_grip với các mode khác!
 * - Mỗi lần bắt thêm người thứ `stepIndex` (0, 1, 2...), nốt nhạc sẽ leo lên 1 bậc trong Thang Âm Ngũ Cung Tiên Cảnh
 *   (C4 -> D4 -> E4 -> G4 -> A4 -> C5 -> D5 -> E5 -> G5 -> A5), kết hợp 3 lớp âm thanh:
 *   1. Tiếng Chuông Ngọc Bích / Bát Hát Tây Tạng ngân sâu (Jade Singing Bowl)
 *   2. Tiếng Gảy Đàn Cổ Tranh / Tỳ Bà (Celestial Guzheng Pluck + Grace Note trượt nhẹ)
 *   3. Tiếng Sáo Trúc & Gió Linh Khí Hoa Đào (Mystic Bamboo Xiao Shimmer)
 */
public playOogwayMysticPick(stepIndex = 0, _totalSteps = 1): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Thang âm Ngũ Cung Cung Đình Phương Đông (Major Pentatonic Scale: C - D - E - G - A):
  const pentatonicScaleHz = [
    261.63, // C4 (Người thứ 1)
    293.66, // D4 (Người thứ 2)
    329.63, // E4 (Người thứ 3)
    392.00, // G4 (Người thứ 4)
    440.00, // A4 (Người thứ 5)
    523.25, // C5 (Người thứ 6)
    587.33, // D5 (Người thứ 7)
    659.25, // E5 (Người thứ 8)
    783.99, // G5 (Người thứ 9)
    880.00, // A5 (Người thứ 10+)
  ];

  const idx = Math.max(0, Math.floor(stepIndex)) % pentatonicScaleHz.length;
  const rootFreq = pentatonicScaleHz[idx]!;
  const fifthFreq = rootFreq * 1.498; // Quãng 5 hoàn hảo tạo độ mở không gian tiên cảnh

  // --- LỚP 1: TIẾNG GẢY ĐÀN CỔ TRANH (GUZHENG PLUCK CÓ NỐT LƯỚT GRACE NOTE ĐẶC TRƯNG KUNG FU PANDA) ---
  const pluckOsc = ctx.createOscillator();
  const pluckFilter = ctx.createBiquadFilter();
  const pluckGain = ctx.createGain();

  pluckOsc.type = 'triangle';
  // Kỹ thuật "Véo dây" (Pitch Bend nhẹ từ dưới lên nốt chính trong 35ms đầu của đàn Cổ Tranh):
  pluckOsc.frequency.setValueAtTime(rootFreq * 0.94, now);
  pluckOsc.frequency.exponentialRampToValueAtTime(rootFreq, now + 0.035);

  pluckFilter.type = 'lowpass';
  pluckFilter.frequency.setValueAtTime(1650, now);
  pluckFilter.frequency.exponentialRampToValueAtTime(520, now + 0.48);

  pluckGain.gain.setValueAtTime(0.001, now);
  pluckGain.gain.linearRampToValueAtTime(0.085, now + 0.015);
  pluckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

  pluckOsc.connect(pluckFilter);
  pluckFilter.connect(pluckGain);
  pluckGain.connect(ctx.destination);

  pluckOsc.start(now);
  pluckOsc.stop(now + 0.58);

  // --- LỚP 2: CHUÔNG NGỌC BÍCH & HỌA ÂM QUÃNG 5 NGÂN VANG (JADE TEMPLE BELL RESONANCE) ---
  const bellOsc = ctx.createOscillator();
  const bellGain = ctx.createGain();
  bellOsc.type = 'sine';
  bellOsc.frequency.setValueAtTime(fifthFreq, now + 0.03);

  bellGain.gain.setValueAtTime(0.001, now + 0.03);
  bellGain.gain.linearRampToValueAtTime(0.052, now + 0.06);
  bellGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.92);

  bellOsc.connect(bellGain);
  bellGain.connect(ctx.destination);

  bellOsc.start(now + 0.03);
  bellOsc.stop(now + 0.95);

  // --- LỚP 3: HƠI SÁO TRÚC & LINH KHÍ HOA ĐÀO HUYỀN ẢO (BAMBOO FLUTE CHI SHIMMER) ---
  const fluteOsc = ctx.createOscillator();
  const vibratoLfo = ctx.createOscillator();
  const vibratoGain = ctx.createGain();
  const fluteFilter = ctx.createBiquadFilter();
  const fluteGain = ctx.createGain();

  fluteOsc.type = 'sine';
  fluteOsc.frequency.setValueAtTime(rootFreq * 2.0, now + 0.05); // Quãng 8 trên trong trẻo

  // Rung hơi sáo trúc 5.5Hz:
  vibratoLfo.type = 'sine';
  vibratoLfo.frequency.setValueAtTime(5.5, now + 0.05);
  vibratoGain.gain.setValueAtTime(6.5, now + 0.05);
  vibratoLfo.connect(vibratoGain);
  vibratoGain.connect(fluteOsc.frequency);

  fluteFilter.type = 'lowpass';
  fluteFilter.frequency.setValueAtTime(1100, now + 0.05);

  fluteGain.gain.setValueAtTime(0.001, now + 0.05);
  fluteGain.gain.linearRampToValueAtTime(0.036, now + 0.16);
  fluteGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.78);

  fluteOsc.connect(fluteFilter);
  fluteFilter.connect(fluteGain);
  fluteGain.connect(ctx.destination);

  fluteOsc.start(now + 0.05);
  vibratoLfo.start(now + 0.05);
  fluteOsc.stop(now + 0.80);
  vibratoLfo.stop(now + 0.80);
}

/**
 * Âm thanh Đại Hợp Xướng Chuông Ngọc & Cổ Tranh khi cả đội hình cùng Cụ Chó bay vút lên trời ở Pha 4:
 */
public playOogwayAscensionChord(): void {
  const chordNotes = [261.63, 329.63, 392.00, 440.00, 523.25]; // C4 - E4 - G4 - A4 - C5 (Hợp âm Oogway Ascends!)
  chordNotes.forEach((_, idx) => {
    setTimeout(() => {
      this.playOogwayMysticPick(idx, chordNotes.length);
    }, idx * 85);
  });
}
```

```typescript
// 2. Trong src/modes/aura-dog/index.ts — Gọi SFX Kung Fu Panda riêng biệt cho MỖI LẦN BẮT THÊM NGƯỜI:
// Trong Pha 2 (Sequential Lift — Lần lượt bốc từng người lên bệ hoa):
if (!slot.liftStarted && t >= slot.sequentialLiftStartRatio) {
  slot.liftStarted = true;
  // PHÁT NGAY TIẾNG ĐÀN CỔ TRANH & CHUÔNG NGỌC BÍCH THEO BẬC NGŨ CUNG TĂNG DẦN (i = 0, 1, 2...):
  soundEffects.playOogwayMysticPick(i, slots.length);
  slot.victim.markCapturedByMode(true);
  slot.victim.revealAsCapturedWinner();
  stage.showWinnerNamePill(slot.victim);
}

// Và khi bắt đầu Pha 4 (Cùng Cụ Chó bay lên trời theo Đội Hình Hình Nón):
soundEffects.playOogwayAscensionChord();
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4Q.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.Q MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4Q.md` | Đặc tả gốc: `docs/phases/PHASE_4Q_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4Q-01** | Mode UFO (`ufo`): Sửa vị trí bảng tên `WinnerNamePill` trên đầu người (`getVisualHeadTopPosition()`, neo cao hơn đỉnh tóc `36px` và khóa cận dưới trong `resolveWinnerPillCollisions`) để không bao giờ che mất phần đầu nhân vật | `impeccable`, `emil-design-eng`, `review-animations` | [ ] | `person-sprite.ts`, `scene.ts`, `modes/ufo/index.ts` | Khi UFO hút người, bảng tên nổi cao phía trên đỉnh tóc, lộ rõ 100% đầu và khuôn mặt |
| **4Q-02** | Mode Bồ Nông (`pelican`): Chuẩn hóa động tác Gắp & Hất Ném 3 nhịp sống động + Bổ sung **Pha 4 bắt buộc**: sau khi đánh rắm và người rơi xuống, Bồ Nông phải vỗ cánh **bay vút đi khuất khỏi màn hình** rồi mới hiện bảng kết quả | `animate`, `improve-animations`, `review-animations` | [ ] | `modes/pelican/index.ts`, `pelican-actor.ts` | Bồ nông cúi mỏ gắp-hất rõ ràng; đánh rắm xong vỗ cánh bay vút khỏi màn hình rồi mới hiện kết quả |
| **4Q-03** | Mode Cụ Chó (`aura-dog`): Thiết kế SFX mới độc quyền phong cách *Kung Fu Panda* / Đại sư Oogway (`playOogwayMysticPick` & `playOogwayAscensionChord`: Chuông Ngọc Bích + Đàn Cổ Tranh thang âm Ngũ Cung tăng dần theo từng người + Sáo Trúc) cho mỗi lần bắt thêm người | `design-taste-frontend`, `improve-animations` | [ ] | `sound-effects.ts`, `audio/api.ts`, `modes/aura-dog/index.ts` | Mỗi lần Cụ Chó bắt thêm 1 người vang lên nốt Cổ Tranh & Chuông Ngọc thăng hoa đầy huyền ảo, khác biệt hoàn toàn với các mode khác |
| **4Q-04** | Sáng tạo Mode Bồ Nông chế độ `TOKT`: Khi `config.toktMode === true`, biến quả rắm của Bồ Nông thành **Đám Mây Rắm Màu Hồng 5 Sắc Độ kèm 18 Đóa Hoa Anh Đào Xoay Lốc & 14 Ký Tự Toán Học (`∫, ∑, π, ∞, √, Δ, f(x)...`)** bay tung tóe | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `modes/pelican/index.ts`, `sound-effects.ts` | Bật TOKT ở Mode Bồ Nông bắn ra đám rắm hồng rực rỡ kèm hoa anh đào và ký tự toán học thổi bay mọi người |
| **4Q-05** | Viết bộ Unit Test kiểm định toàn diện Phase 4.Q (`test/phase4q-creative-and-fixes.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4q-creative-and-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
