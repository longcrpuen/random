# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.N MASTER (9 HẠNG MỤC SỬA LỖI & SÁNG TẠO: KHÓA VỊ TRÍ LƠ LỬNG & KÉO DÀI TIMELINE ĐÁNH RẮM MODE BỒ NÔNG, CHỐNG LỘ KHUNG TÊN VÀNG-HỒNG SỚM Ở MỌI MODE, ĐƯA THOẠI BÒ UFO LÊN TRƯỚC LAYER KÍNH, DỌN TEXT CAMERA FOCUS + SỬA CÔNG TẮC BĂNG RÔN 20/10 & THÊM HIỆU ỨNG MỪNG 20/10 LƠ LỬNG GẦN TOKT, VẼ LẠI CHỮ K ĐÀI TOKT CHUẨN KHỐI 3D, GIẢM TỐC ĐỘ GẮP THÚ + LÀM DỊU SFX CHÓE TAI, ĐỒNG BỘ SÓNG RÚT TSUNAMI SAU KHI NGƯỜI RƠI XONG)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4N_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4N.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4N.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.N MASTER (9 HẠNG MỤC SỬA LỖI & SÁNG TẠO TỪ 3 ẢNH CHỤP MÀN HÌNH — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4N_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4N.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4N.md` với bảng 9 hạng mục (`4N-01` đến `4N-09`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4N_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4N.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4N_SPEC_AND_PROMPT.md` cho cả 9 hạng mục:**
>    * **`4N-01` (`src/modes/pelican/index.ts`, `src/world/person-sprite.ts`, `src/world/crowd.ts`, `src/core/engine.ts` — Sửa dứt điểm 2 lỗi nghiêm trọng của Mode Bồ Nông: [1] Người bị gắp ném lên bị giật/nháy ở 2 vị trí rồi lại chạy hoảng loạn dưới đất & [2] Chưa gắp đủ người, chưa thấy quả rắm khổng lồ đâu đã kết thúc hiện kết quả):**
>      + **Nguyên nhân lỗi 1 (Ảnh giật giật ở 2 vị trí liên tục rồi lại chạy hoảng loạn dưới đất)**:
>        - Khi Bồ Nông gắp và ném `victim` lên tọa độ không trung `(hoverX, hoverY)`, trong `PelicanMode.run()` chỉ gán `victim.root.x = ...; victim.root.y = ...` (hoặc `victim.x / victim.y`), NHƯNG ở mỗi frame của Pixi Ticker, `CrowdManager.update()` / `PersonSprite.update()` và hiệu ứng `panic` từ `ActorRegistry` vẫn đang chạy ngầm trên `victim`!
>        - Cụ thể: `PersonSprite.update()` mỗi frame vẫn cộng `this.x += this.vx * dt`, kẹp `this.y = clamp(this.y, 296, 784)` (kéo nhân vật tụt về vỉa hè `y >= 296`!) và ghi đè `this.root.position.set(this.x, this.y)` kèm pose `'panic'`! Trong khi đó ticker của `PelicanMode` lại gán `victim.root.y = hoverY` (`~225px`), làm nhân vật nhấp nháy giật liên tục giữa 2 vị trí (trên trời `y=225` và dưới đất `y=600`) rồi chạy bộ hoảng loạn dưới đất như trong ảnh chụp màn hình!
>      + **Cách sửa bắt buộc cho Lỗi 1 (Khóa cứng trạng thái bị bắt trên không 100%)**:
>        - Ngay tại khoảnh khắc Bồ Nông chạm vào và bắt đầu gắp `slot.victim` (`slot.tossed = true`):
>          1. Gọi ngay `slot.victim.markCapturedByMode(true)` (đặt đồng thời `isCaptured = true`, `isControlledByMode = true`, `isControlled = true`, `isPanicking = false`).
>          2. Xóa bỏ hiệu ứng `'panic'` đang gắn trên actor đó trong `ActorRegistry`: `ctx.actors.clearEffectsOnActor?.(slot.victim.id)` (hoặc trong `PersonSprite.update()` đặt chốt chặn ở dòng đầu tiên: **nếu `this.isCaptured || this.isControlledByMode || this.isControlled` thì RETURN NGAY LẬP TỨC sau khi chạy `playFlail(delta)`, TUYỆT ĐỐI KHÔNG chạy logic `panic`, KHÔNG cộng `vx/vy`, KHÔNG kẹp `y` vào `[296, 784]`, và KHÔNG ghi đè `this.root.x / this.root.y` bằng tọa độ mặt đất cũ!**).
>          3. Trong `PelicanMode`, cập nhật đồng bộ cả 2 cặp thuộc tính mỗi frame:
>             ```ts
>             slot.victim.x = currentX;
>             slot.victim.y = currentY;
>             slot.victim.root.x = currentX;
>             slot.victim.root.y = currentY;
>             slot.victim.setPose('flail', { lock: true, force: true });
>             ```
>      + **Nguyên nhân lỗi 2 (Chưa kịp gắp hết đủ người, chưa kịp thấy quả rắm khổng lồ đã kết thúc hiện kết quả)**:
>        - Trong `src/core/engine.ts` (hoặc `PelicanMode.expectedDurationMs`), ngân sách thời gian `modeBudget` / `expectedDurationMs` đang tính quá ngắn (hoặc vòng lặp trong `PelicanMode.run()` dùng chung 1 biến `progress` bị cắt sớm / bị timeout của `engine` ngắt ngang khi mới gắp được 2–3 người đầu tiên!).
>      + **Cách sửa bắt buộc cho Lỗi 2 (Đảm bảo chạy trọn vẹn 100% cả 3 Pha: Gắp đủ $N$ người $\rightarrow$ Đánh rắm khổng lồ $\rightarrow$ Rơi hết khỏi màn hình rồi mới kết thúc)**:
>        - Thiết kế `PelicanMode.run()` chạy tuần tự bằng **`await` từng Pha rõ ràng** (không thoát sớm!):
>          + **Pha 1 (`await runPhase1_SnatchAndTossAll`)**: Thời lượng `dur1Ms = (1200 + chosen.length * 720) * dramaFactor`. Mỗi người `chosen[i]` có cửa sổ gắp riêng: Bồ Nông bay đến tận tọa độ của `chosen[i]`, kẹp mỏ và hất tung `chosen[i]` bay theo đường Parabol (`480ms`) lên điểm lơ lửng `(hoverX[i], hoverY[i])`. **Phải đợi người cuối cùng `chosen[N - 1]` bay lên tới điểm lơ lửng xong (`tossProgress === 1`) và giữ thêm `450ms` trên không thì Pha 1 mới kết thúc!**
>          + **Pha 2 (`await runPhase2_AimButtAndMegaFartBlast`)**: Thời lượng `dur2Ms = 1350 * dramaFactor`.
>            - Trong `450ms` đầu (`p ∈ [0, 0.33]`): Bồ Nông bay vọt lên chính giữa phía trên đám người đang lơ lửng (`x = 960, y = 165`), xoay hướng quay mông xuống dưới, co người rặn đỏ mặt (`scaleX = 1.22, scaleY = 0.82`).
>            - Đúng tại `p = 0.33`: Phát nổ tiếng rắm sấm sét `soundEffects.playCartoonFartBlast()` + `stage.camera.shake(7, 320)`.
>            - Trong `900ms` tiếp theo (`p ∈ [0.33, 1.0]`): Vẽ **Đám Mây Rắm Khổng Lồ (`drawPelicanCartoonFartBlast` phóng to gấp 1.6x, bán kính sóng xung kích `850px`, 12 múi mây độc xanh bạc hà `#98E4D6` – vàng bơ `#FFE082` – tím `#D8B4E2` viền `#6B3A5B` dày `3.2px` cực kỳ rõ nét giữa màn hình)**!
>          + **Pha 3 (`await runPhase3_MassFreeFallOffScreen`)**: Thời lượng `dur3Ms = 1150 * dramaFactor`. Luồng mây rắm thổi toàn bộ $N$ người đang lơ lửng vừa xoay tít (`rotation += dt * 9`) vừa rơi thẳng từ `hoverY` xuyên qua đáy màn hình (`y > stage.bounds.yMax + 220`), trong khi đám mây rắm vẫn lan tỏa rồi tan dần. Khi tất cả đã rơi khuất hẳn dưới đáy màn hình mới kết thúc `PelicanMode.run()`!
>        - Cập nhật `PelicanMode.expectedDurationMs(n, config)` trả về tổng `dur1Ms + dur2Ms + dur3Ms + 800` và trong `src/core/engine.ts` nâng `modeBudget` tối thiểu bằng `mode.expectedDurationMs(chosen.length, config) + 3000` để `engine` **KHÔNG BAO GIỜ cắt ngang** giữa chừng!
>
>    * **`4N-02` (`src/world/person-sprite.ts`, `src/world/scene.ts`, `src/world/crowd.ts`, `src/core/engine.ts`, `src/modes/*` — Sửa Bug Lộ Kết Quả Sớm: Cấm đổi khung tên trên đầu người được chọn từ trắng sang vàng-hồng ngay khi bắt đầu lượt bốc!):**
>      + **Chẩn đoán từ ảnh chụp màn hình 1 (`image_d9e01f.jpg`)**:
>        - Ngay khi vừa bấm `"Bốc!"`, đối với những người nằm trong danh sách `chosen` (`Minh Khang`, `Thanh Hà`, `Hữu Thắng`, `Văn Long`), phần chữ trên đầu họ **lập tức đổi từ khung trắng nhỏ bình thường sang khung `WinnerNamePill` màu vàng viền hồng to đùng** ngay cả khi Bồ Nông / UFO / Càng Gắp / Cụ Chó chưa hề chạm tới họ! Điều này làm lộ sạch kết quả ngay giây đầu tiên, mất hết tính kịch tính!
>      + **Nguyên nhân gốc rễ trong code**:
>        - Kiểm tra toàn bộ `src/core/engine.ts`, `src/world/crowd.ts`, `src/world/scene.ts` và đầu hàm `run()` của cả 5 mode (`pelican`, `ufo`, `claw`, `aura-dog`, `tsunami`):
>          1. Đầu hàm `run()` hoặc lúc khởi tạo danh sách mục tiêu đang gọi sớm `stage.showWinnerNamePill(victim)` / `victim.revealAsCapturedWinner()` / `victim.nameBubble.setHighlightedWinnerStyle(true)` cho toàn bộ mảng `chosen`!
>          2. Hoặc trong `PelicanMode` / `UfoMode` / `ClawMode` / `AuraDogMode`, lệnh `stage.showWinnerNamePill(slot.victim)` đang nằm **bên ngoài** điều kiện kiểm tra xem nhân vật thứ `i` đã thực sự bị gắp/hút hay chưa!
>      + **Cách sửa bắt buộc (Kỷ luật Giấu Tên Tuyệt Đối Đến Đúng Khoảnh Khắc Bị Bắt)**:
>        1. **Khi bắt đầu lượt bốc (`t = 0`)**: Gọi `stage.clearAllWinnerNamePills()`. Toàn bộ 100% nhân vật trên phố (bao gồm cả những người trong `chosen` lẫn người không được chọn) **BẮT BUỘC giữ nguyên khung tên màu trắng nhỏ mặc định (`nameBubble`) giống hệt nhau 100%**! Tuyệt đối cấm đổi màu, cấm phóng to, cấm bật `WinnerNamePill` trước!
>        2. **Chỉ đổi sang khung tên Vàng-Hồng (`showWinnerNamePill`) cho từng người `chosen[i]` tại ĐÚNG KHOẢNH KHẮC người thứ `i` đó bị bắt**:
>           - **Mode Bồ Nông (`pelican`)**: Khi `slot[i].tossed === false` (Bồ Nông chưa bay tới gắp người thứ `i`), `slot[i].victim` phải giữ nguyên khung tên trắng nhỏ dưới đất. Chỉ ngay khoảnh khắc mỏ Bồ Nông kẹp trúng và hất người thứ `i` lên trời (`slot[i].tossed = true`), mới gọi `slot[i].victim.revealAsCapturedWinner()` / `stage.showWinnerNamePill(slot[i].victim)` cho riêng người thứ `i` đó!
>           - **Mode UFO (`ufo`)**: Khi `phaseProgress < startR[i]` (tia hút chưa kéo đến người thứ `i`), người thứ `i` giữ nguyên khung tên trắng nhỏ. Chỉ khi `phaseProgress >= startR[i]` (bắt đầu nhấc người thứ `i` lên không trung) mới bật `stage.showWinnerNamePill(chosenSprites[i])`!
>           - **Mode Máy Gắp (`claw`)**: Chỉ khi ngàm kẹp của Càng thứ `i` chạm đáy và kẹp trúng người thứ `i` (`slot.attached = true`) mới bật `stage.showWinnerNamePill(slot.victim)`!
>           - **Mode Cụ Chó (`aura-dog`)**: Chỉ khi đến lượt bốc của người thứ `i` (`t >= slot.sequentialLiftStartRatio`) mới bật `stage.showWinnerNamePill(slot.victim)`!
>           - **Mode Sóng Thần (`tsunami`)**: Trong lúc sóng đang dâng và mọi người đang vùng vẫy dưới nước, tất cả đều giữ khung tên trắng nhỏ. Chỉ khi quả bong bóng bắt đầu phình ra nhốt lấy người thứ `i` và nổi lên mới bật `stage.showWinnerNamePill(item.victim)`!
>
>    * **`4N-03` (`src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/index.ts`, `src/world/speech-manager.ts` — Mode UFO: Đưa dòng thoại của Con Bò Phi Công lên TRƯỚC Layer Kính để đọc rõ 100%):**
>      + **Nguyên nhân gốc rễ**:
>        - Trong `UfoActor` (`src/modes/ufo/ufo-actor.ts`), bong bóng thoại của con bò phi công (hoặc container gắn thoại của `cowPilot`) đang nằm bên trong `cockpitContainer` ở `zIndex` thấp hơn `domeGlassGfx` / `domeRim` (`zIndex = 50`), hoặc `SpeechManager` đang đặt bong bóng thoại ở layer dưới `modeContainer` của `UfoActor`, khiến lớp kính vòm của đĩa bay đè lên làm mờ/che khuất dòng chữ thoại của con bò!
>      + **Cách sửa bắt buộc**:
>        1. Trong `UfoActor` (`src/modes/ufo/ufo-actor.ts`): Nếu bong bóng thoại được vẽ/gắn trên `UfoActor`, phải đặt nó trong một container riêng `pilotSpeechOverlayContainer` có **`zIndex = 999` (cao hơn `domeGlassGfx`, `domeRim` và mọi bộ phận của đĩa bay)**, với tọa độ neo tại `(0, -68)` (ngay phía trước/trên vòm kính buồng lái).
>        2. Trong `SpeechManager` (`src/world/speech-manager.ts`) và `WorldScene` (`src/world/scene.ts`): Đưa layer chứa toàn bộ bong bóng thoại (`speechLayer`) lên **`zIndex = 960000`** (nằm **TRÊN `modeContainer` / `ufoLayer`**, chỉ dưới `topmostWinnerNameHUD = 9999999`), để khi `speech.say('ufo_pilot', ...)` hoặc `ufoActor.say(...)` được kích hoạt, dòng thoại của con bò nổi sắc nét 100% ở **phía trước layer kính UFO**!
>
>    * **`4N-04` (`src/ui/settings-modal.ts`, `src/ui/overlay.ts`, `src/core/config.ts`, `src/core/store.ts`, `src/world/scene.ts`, `src/world/neu-backdrop.ts`, `src/world/tokt-monument.ts` — Xóa chữ Camera Focus trong Setting, sửa lỗi bật Băng rôn 20/10 trong Setting không ăn & Thêm Hiệu Ứng Mừng 20/10 Lơ Lửng Gần Phần TOKT [Ảnh 2 `image_d9e3e2.png`]):**
>      + **1. Xóa sạch chữ `"Camera Focus"` và `"Zoom cận cảnh kịch tính"` trong `SettingsModal` (`image_d9e3e2.png`)**:
>        - Trong `src/ui/settings-modal.ts`, tìm tiêu đề mục `"Camera Focus & Băng Rôn Tri Ân"` và dòng mô tả `"Zoom cận cảnh kịch tính và dải băng rôn hoa chúc mừng 20/10"`.
>        - Đổi thành:
>          + Tiêu đề mục: **`"🌸 Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT)"`** (đổi icon máy ảnh sang icon bông hoa anh đào / lấp lánh).
>          + Mô tả phụ: **`"Hiệu ứng chúc mừng Ngày Phụ Nữ Việt Nam 20/10 và không gian Toán Kinh Tế NEU"`**.
>      + **2. Sửa dứt điểm lỗi bật `"Băng rôn tri ân 20/10"` trong Setting không hoạt động (phải sang Debug bật mới được)**:
>        - **Nguyên nhân gốc rễ**: Trong `SettingsModal`, công tắc `"Băng rôn tri ân 20/10 (Tribute Banner)"` đang ghi vào một trường config (ví dụ `config.tributeBanner` hoặc `config.oct20BannerOn`), nhưng trong `WorldScene` / `NEUBackdrop` / `UIOverlay` lại chỉ lắng nghe sự kiện từ nút Debug (hoặc kiểm tra một tên biến khác như `config.show2010Banner` / `scene.setTributeBanner(true)` mà không đăng ký cập nhật trong `store.subscribe()`!).
>        - **Cách sửa bắt buộc**:
>          + Đồng bộ 100% tên trường trong `AppConfig` (`src/core/types.ts` & `src/core/config.ts`) và trong `store.subscribe()` tại `src/main.ts` / `src/world/scene.ts`: Ngay khi người dùng gạt công tắc `"Băng rôn tri ân 20/10"` trong `SettingsModal` (hoặc bấm trong menu `Debug`), hàm `store.setConfig(...)` lập tức gọi `scene.setOct20TributeEnabled(enabled)` / `backdrop.setOct20TributeEnabled(enabled)` để **bật/tắt tức thì ngay trên màn hình mà không cần vào Debug**! Đồng bộ cả trạng thái dấu tích giữa `SettingsModal` và menu `Debug`.
>      + **3. Sáng tạo & Thêm Hiệu Ứng Mừng 20/10 Lơ Lửng Ở Gần Phần `TOKT` (`Oct20FloatingCelebrationFX`)**:
>        - Khi tính năng Băng rôn / Tri ân 20/10 được bật (trong `SettingsModal` hoặc `Debug`), bên cạnh dải băng rôn chính, tạo thêm cụm **Hiệu Ứng Mừng 20/10 Lơ Lửng (`Oct20FloatingCelebrationContainer`)** đặt ở khu vực không trung gần/phía trên **Đài biểu tượng `TOKT`** (`x ≈ 960, y ≈ roadTopY - 95` trong `neu-backdrop.ts` / `tokt-monument.ts`):
>          1. **Dải Ruy-Băng Lụa Hồng Lơ Lửng (`Floating Silk Ribbon Emblem`)**: Uốn lượn mềm mại theo sóng sin (`y = baseY + Math.sin(t * 2.4) * 5px`) mang dòng chữ **`"✿ Chúc Mừng 20/10 ✿"`** (font `Baloo 2 ExtraBold`, màu `#FFF7F2` viền kép `#F72585` & `#6B3A5B`).
>          2. **6 Đóa Hoa Hồng Pastel & Hoa Anh Đào + 6 Trái Tim Nhỏ Bay Lơ Lửng Quanh Khu Vực TOKT**: Các bông hoa hồng phấn (`#FF8FAB`, `#FFB3C6`), hộp quà nhỏ xinh màu vàng bơ (`#FFE082` buộc nơ `#F72585`) và trái tim hồng bay bồng bềnh đối xứng hai bên vòm chữ `TOKT` (`x ∈ [-165, +165]`, `y ∈ [-115, -65]`), tỏa hạt lấp lánh nhẹ nhàng cực kỳ ấm áp và lãng mạn!
>
>    * **`4N-05` (`src/world/tokt-monument.ts` — Thiết kế lại Chữ `K` trong Đài Biểu Tượng `TOKT` chuẩn Hình Học Khối 3D Sắc Nét [Ảnh 3 `image_d9eac0.png`]):**
>      + **Chẩn đoán từ ảnh chụp màn hình 3 (`image_d9eac0.png`)**:
>        - Nhìn vào ảnh `image_d9eac0.png`, chữ `T` và chữ `O` rất tròn trịa, vuông vức chuẩn khối 3D, nhưng chữ **`K`** lại bị vẽ bằng một đa giác `moveTo/lineTo` méo mó: nhánh chéo trên và nhánh chéo dưới dính bết vào nhau ở ngã ba giữa thân, độ dày 2 nhánh không đều, góc cắt bị lệch và phần bóng khối 3D phía sau (`#D8B4E2`) chỉ có ở cột dọc mà thiếu ở 2 nhánh chéo!
>      + **Cách sửa bắt buộc trong `TOKTSignatureMonument.buildSoftPastelTOKTLetters()` (`src/world/tokt-monument.ts`)**:
>        - Thiết kế lại chữ **`K`** bằng **cấu trúc 3 thanh bo góc (`Rounded 3D Varsity Block Strokes`) có đầy đủ cả lớp khối 3D đổ bóng phía sau (`+4, +4` màu Tím Lavender `0xD8B4E2`) LẪN lớp mặt chữ kem hồng phía trước (`0xFFF0EA`)**:
>          1. **Cột dọc chính của chữ K (`Vertical Stem`)**: `roundRect(12, -62, 10.5, 46, 4)` (cao đúng `46px` từ `y = -62` đến `y = -16`, bằng hệt chiều cao của 2 chữ `T`!).
>          2. **Nhánh chéo trên của chữ K (`Upper Diagonal Arm`)**: Xuất phát từ điểm giữa cột dọc `(19, -38)` vươn chéo góc `42°` lên đỉnh phải `(39, -62)` với bề dày chuẩn `9.5px`, đầu nhánh bo tròn gọn gàng.
>          3. **Nhánh chéo dưới của chữ K (`Lower Diagonal Leg`)**: Xuất phát từ khớp nối `(24, -41)` vươn chéo đối xứng xuống chân phải `(41, -16)` với bề dày chuẩn `9.5px`, chân nhánh chạm đúng đường cơ sở `y = -16` ngang bằng với cột dọc!
>          4. Vẽ **toàn bộ phần bóng 3D dịch `(+4, +4)` màu `0xD8B4E2`** của cả cột dọc + nhánh trên + nhánh dưới ở Layer dưới trước, sau đó vẽ **mặt trước chữ `K` liền khối màu `0xFFF0EA` viền `#6B3A5B` dày `2.6px`** ở Layer trên (tạo thành hình chữ `K` liền mạch, không có nét cắt thừa ở ngã ba giữa thân chữ `K`!).
>
>    * **`4N-06` (`src/modes/claw/index.ts`, `src/audio/sound-effects.ts`, `src/audio/api.ts` — Chế độ Máy Gắp Thú: Giảm tốc độ gắp thêm một chút cho kịch tính & Sửa lại SFX khi bị bốc trúng hết chóe/điếc tai):**
>      + **1. Giảm tốc độ gắp của Chế độ Máy Gắp (`src/modes/claw/index.ts`)**:
>        - Trong `computeSequentialVoidPortalTimeline()` và `ClawMode.run()`:
>          + Tăng thời gian mở mỗi Cổng Hư Không (`portalOpenDurMs`) từ `540ms` lên **`720ms`**.
>          + Tăng thời gian Càng Gắp phóng xuống (`clawDropDurMs`) từ `460ms` lên **`680ms`** (hạ xuống có nhịp lấy đà rồi mới kẹp).
>          + Thêm nhịp dừng giữ ngàm kẹp (`gripHoldPauseMs = 240ms`) ngay khi kẹp trúng mục tiêu dưới đất trước khi kéo lên.
>          + Tăng thời gian kéo mục tiêu từ mặt đất lên treo dưới cổng (`clawLiftDurMs`) từ `720ms` lên **`960ms`**.
>          + Tăng khoảng cách delay giữa 2 cổng liên tiếp (`staggerBetweenPortalsMs`) lên **`680ms .. 950ms`**.
>      + **2. Sửa lại SFX khi bị bốc trúng (`playClawGrip`, `playClawWin`, `playResultPop`, `playSparkle` trong `src/audio/sound-effects.ts`) — Xóa sạch âm tần cao gây chóe & điếc tai**:
>        - **Nguyên nhân gây chóe/điếc tai**: Hiện tại khi một nhân vật bị bốc trúng (`claw_grip`, `claw_win`, `result_pop`, `sparkle`), code trong `src/audio/sound-effects.ts` đang dùng sóng `square` / `sawtooth` hoặc sóng `sine` ở tần số quá cao (`1400Hz – 3200Hz` — đúng vùng nhạy cảm nhất của tai người 2kHz–4kHz!) với `gain = 0.18 – 0.30` mà không có bộ lọc thông thấp (`lowpass`), tạo ra tiếng "chíu/chóe" chói gắt!
>        - **Cách sửa bắt buộc trong `src/audio/sound-effects.ts`**:
>          + Chuyển toàn bộ âm thanh khi bắt trúng / kẹp trúng (`playClawGrip`, `playClawWin`, `playResultPop`, `playSparkle`, `playBell`) sang **sóng `sine` và `triangle` ấm áp ở quãng trung trầm – trung (`261.6Hz C4` đến tối đa `784Hz G5`)**.
>          + **Bắt buộc đi qua bộ lọc `BiquadFilterNode` (`type = 'lowpass'`, `frequency = 950Hz`, `Q = 0.7`)** để cắt sạch 100% dải tần số chói trên `1kHz`!
>          + Giảm âm lượng đỉnh (`peak gain`) của các SFX này xuống mức **êm dịu (`0.055 – 0.075`)** với attack mềm (`0.018s`) như tiếng chuông gỗ / marimba ấm áp!
>
>    * **`4N-07` (`src/modes/tsunami/index.ts` — Mode Tsunami: Chỉnh lại nhịp Sóng Rút — Phải đợi người rơi xong khỏi màn hình rồi sóng mới rút!):**
>      + **Nguyên nhân gốc rễ**:
>        - Ở `4M-07`, do cho mặt nước rút (`backdrop.setWaterLevel(1 - p)`) chạy **song song cùng lúc** với pha nổ bong bóng & người rơi (`explodeBubblesAndDropVictims`), cộng với việc rút ngắn thời gian rút nước xuống `520ms`, nên khi nhân vật vừa nổ bóng ở trên cao và mới rơi được nửa đường trên màn hình thì mặt nước đã rút sạch về `0` (lộ nguyên đường phố khô ráo trong khi người vẫn đang rơi giữa không trung!).
>      + **Cách sửa bắt buộc trong `TsunamiMode.run()` (`src/modes/tsunami/index.ts`)**:
>        - **Tách bạch rõ ràng trình tự thời gian giữa Pha Người Rơi và Pha Nước Rút**:
>          1. **Bước A — Nổ Bong Bóng & Người Rơi Xuyên Qua Nước Ra Khỏi Màn Hình (`780ms`)**:
>             - Trong suốt `780ms` khi bong bóng phát nổ và các nhân vật `chosen` rơi từ trên cao xuyên qua làn nước xuống đáy màn hình (`offscreenDropY = stage.bounds.yMax + 200`), **BẮT BUỘC giữ nguyên mực nước đầy (`backdrop.setWaterLevel(1.0)`)** (hoặc chỉ hạ cực nhẹ từ `1.0` xuống `0.90` theo nhịp chấn động nổ bóng)!
>          2. **Bước B — Sóng Rút Mượt Mà Sau Khi Người Đã Rơi Xong (`680ms`)**:
>             - Chỉ **SAU KHI toàn bộ các nhân vật bị bắt đã rơi khuất hẳn qua mép dưới màn hình (`victim.y >= stage.bounds.yMax + 40`, `victim.root.visible = false`)**: mới bắt đầu chạy bước **Sóng Rút (`await runTimelineStep(680, p => backdrop.setWaterLevel(0.90 * (1 - easeInOutCubic(p))))`)** trong `680ms` để mặt nước rút xuống mượt mà, tự nhiên rồi mở ngay `ResultModal`!
>
>    * **`4N-08` (`src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts` — Tinh chỉnh Hoạt Ảnh Bồ Nông Gắp Ném & Đám Mây Rắm Khổng Lồ Kịch Tính):**
>      + Đảm bảo khi Bồ Nông bay đến gắp từng người `chosen[i]`, đầu Bồ Nông cúi xuống kẹp trúng người đó rồi **hất mạnh mỏ lên** phóng người đó theo đường cong Parabol lên vị trí treo trên trời `(hoverX[i], hoverY[i])` kèm đệm gió xoáy dưới chân giữ người đó lơ lửng cố định trên cao (không bao giờ rơi xuống đất đi bộ lại!).
>
>    * **`4N-09` (`test/phase4n-fixes-and-polish.test.ts` — Viết bộ Unit Test kiểm định toàn diện Phase 4.N):**
>      + Viết bộ test `test/phase4n-fixes-and-polish.test.ts` kiểm chứng tự động cả 8 hạng mục trên và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 9/9 hạng mục trong `docs/handoff/PROGRESS_PHASE_4N.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 8 YÊU CẦU TỪ NGƯỜI DÙNG & 3 ẢNH CHỤP MÀN HÌNH

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ từ Ảnh chụp & Code | Giải pháp kỹ thuật triệt để trong Phase 4.N |
| :---: | :--- | :--- | :--- |
| **`4N-01`** | **Mode Bồ Nông (Lỗi 1 & 2)**:<br>1. Bồ nông gắp người ném lên rồi mà người vẫn hoảng loạn đi bộ ở dưới, ảnh giật giật ở 2 vị trí liên tục rồi lại chạy hoảng loạn.<br>2. Chưa kịp gắp hết đủ người đã kết thúc hiện kết quả, chưa kịp thấy rắm khổng lồ đâu. | • **Ảnh 1 (`image_d9e01f.jpg`)**: Các bảng tên `Minh Khang`, `Thanh Hà` đã bay lên trời nhưng thân nhân vật vẫn chạy dưới đất vì `PersonSprite.update()` / `CrowdManager` vẫn chạy hiệu ứng `panic` mặt đất và kẹp `y ∈ [296, 784]`, xung đột với tọa độ `hoverY = 225` của `PelicanMode` ở mỗi frame!<br>• Thời lượng `PelicanMode` / `modeBudget` trong `engine.ts` quá ngắn nên bị ngắt trước khi gắp hết người và trước Pha 2 (đánh rắm). | • Ngay khi gắp `victim`, gọi `victim.markCapturedByMode(true)`, xóa hiệu ứng `panic`, và trong `PersonSprite.update()` chặn 100% logic đi bộ/kẹp `y` mặt đất khi `isCaptured === true`.<br>• Nâng `modeBudget` và `await` tuần tự đủ 3 Pha: Gắp đủ $N$ người lên trời $\rightarrow$ Rặn & Đánh rắm mây độc khổng lồ (`1350ms`) $\rightarrow$ Tất cả rơi khỏi màn hình (`1150ms`). |
| **`4N-02`** | **Bug Lộ Kết Quả Sớm**: Đối với những người được chọn, phần chữ trên đầu họ lập tức đổi sang khung hiện tên (từ trắng sang vàng hồng luôn), làm lộ, mất kịch tính. | • Trong `image_d9e01f.jpg`, cả 4 người được chọn đều hiện khung vàng-hồng `WinnerNamePill` ngay từ đầu lượt bốc do code gọi `showWinnerNamePill` cho cả mảng `chosen` trước khi từng người thực sự bị gắp/hút. | • Cấm tuyệt đối việc bật `WinnerNamePill` ở đầu lượt bốc.<br>• Giữ nguyên khung tên trắng nhỏ cho toàn bộ `chosen` giống hệt đám đông; **chỉ khi mỏ bồ nông / tia UFO / càng gắp / bệ hoa / bong bóng thực sự chạm và bắt đến người thứ `i` nào thì mới đổi khung tên của người thứ `i` đó sang vàng-hồng**! |
| **`4N-03`** | **Mode UFO**: Cho dòng thoại của con bò lên trước layer kính để thấy được thoại của nó. | • Bong bóng thoại của `cowPilot` đang nằm dưới layer vòm kính `domeGlassGfx` hoặc dưới `ufoLayer`. | • Đặt `speechLayer` ở `zIndex = 960000` (trên `modeContainer`/`ufoActor`) và `pilotSpeechOverlay` ở `zIndex = 999` trên `UfoActor` để thoại con bò nổi sắc nét trước mặt kính. |
| **`4N-04`** | **Setting & Sự kiện 20/10** (`image_d9e3e2.png`):<br>1. Xóa chữ `Camera Focus` đã bỏ.<br>2. Sửa lỗi bật Băng rôn 20/10 trong Setting không được, phải sang Debug bật mới được.<br>3. Thêm hiệu ứng mừng 20/10 lơ lửng gần phần `TOKT`. | • Trong `image_d9e3e2.png`, tiêu đề vẫn ghi `"Camera Focus & Băng Rôn Tri Ân"`.<br>• Toggle trong `SettingsModal` chỉ đổi state mà chưa gọi `scene.setTributeBannerVisible()` / `backdrop` như nút trong `Debug`. | • Đổi tiêu đề Setting thành `"🌸 Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT)"`.<br>• Kết nối trực tiếp công tắc 20/10 trong `SettingsModal` & `store.subscribe()` với `scene`/`backdrop`.<br>• Thêm cụm ruy-băng & hoa hồng/trái tim **`"✿ Chúc Mừng 20/10 ✿"`** bay lơ lửng gần khối `TOKT`. |
| **`4N-05`** | **Phần `TOKT` — Chữ `K`** (`image_d9eac0.png`): Chữ `K` vẫn chưa chuẩn lắm, làm lại đi. | • Trong `image_d9eac0.png`, 2 nhánh chéo của chữ `K` bị lệch góc, dính cục ở giữa và thiếu khối 3D đổ bóng phía sau cho 2 nhánh chéo. | • Vẽ lại chữ `K` bằng 3 thanh bo góc cân đối (1 cột dọc + 2 nhánh chéo góc chuẩn) có đầy đủ khối 3D tím lavender `#D8B4E2` phía sau và mặt chữ kem hồng `#FFF0EA` liền mạch phía trước. |
| **`4N-06`** | **Chế độ Gắp Thú (`claw`) & SFX**:<br>1. Tốc độ gắp vẫn hơi nhanh, chỉnh chậm lại một chút.<br>2. Sửa lại SFX khi bị bốc trúng, hiện tại nghe hơi chóe, điếc tai. | • Thời gian phóng càng (`460ms`) và kéo lên (`720ms`) còn nhanh.<br>• SFX `claw_grip`, `claw_win`, `result_pop` đang dùng tần số cao (`>1400Hz`) biên độ lớn gây chói tai. | • Tăng thời gian mở cổng (`720ms`), hạ càng (`680ms`), dừng kẹp (`240ms`), kéo lên (`960ms`), delay giữa các cổng (`680..950ms`).<br>• Đổi SFX khi bắt trúng sang âm chuông trầm ấm (`392Hz–784Hz`) qua bộ lọc `lowpass 950Hz`, giảm gain xuống `0.06`. |
| **`4N-07`** | **Mode Tsunami**: Sóng rút hơi nhanh; đang ở màn hình chế độ thường, khi người chưa rơi xong, sóng đã rút rồi, chỉnh lại đi. | • Pha rút nước đang chạy song song với pha người rơi nên người mới rơi nửa đường thì nước đã rút cạn. | • Giữ nguyên mực nước cao (`waterLevel = 1.0`) trong suốt `780ms` lúc nổ bóng và người rơi khuất khỏi đáy màn hình; **chỉ sau khi người đã rơi xong mới cho sóng rút mượt trong `680ms`**. |

---

## PHẦN 3: CODE MẪU SỬA LỖI & SÁNG TẠO CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4N-01` & `4N-02`: Sửa Mode Bồ Nông (Khóa Chặt Người Trên Không Không Bị Giật/Đi Bộ Lại Dưới Đất + Kéo Dài Timeline Đủ 3 Pha Gắp Hết Người $\rightarrow$ Đánh Rắm Khổng Lồ $\rightarrow$ Rơi Khỏi Màn Hình + Chỉ Hiện Khung Tên Vàng-Hồng Đúng Lúc Bị Gắp) (`src/world/person-sprite.ts`, `src/modes/pelican/index.ts`, `src/core/engine.ts`)

```typescript
// 1. Trong src/world/person-sprite.ts — CHỐT CHẶN BẤT KHẢ XÂM PHẠM Ở ĐẦU HÀM update():
// Ngăn chặn tuyệt đối việc nhân vật bị giật/nháy giữa vị trí trên không (hoverY) và vị trí đi bộ dưới đất (groundY)!
public markCapturedByMode(captured: boolean): void {
  this.isCaptured = captured;
  this.isControlledByMode = captured;
  this.isControlled = captured;
  if (captured) {
    this.isPanicking = false;
    this.vx = 0;
    this.vy = 0;
    this.floatOffsetY = 0;
    this.floatRotation = 0;
    // KHÔNG tự động bật WinnerNamePill ở đây nếu chỉ mới đánh dấu điều khiển;
    // chỉ khi gọi revealAsCapturedWinner() tại đúng frame bị bắt mới bật WinnerNamePill!
  }
}

// Trong PersonSprite.update(delta, screenWidth, minX, maxX, obstacles):
// ĐẶT ĐOẠN KIỂM TRA NÀY Ở NGAY DÒNG ĐẦU TIÊN CỦA HÀM update():
if (this.isCaptured || this.isControlledByMode || this.isControlled) {
  // Chỉ chạy hoạt ảnh cử động tay chân tại chỗ (như vùng vẫy 'flail' hoặc treo 'dangle'),
  // TUYỆT ĐỐI KHÔNG chạy logic panic, KHÔNG cộng this.x += this.vx,
  // KHÔNG kẹp this.y vào [296, 784], và KHÔNG gán đè this.root.y về mặt đất!
  if (this.built.creature) {
    this.built.creature.playFlail(delta);
  } else if (this.built.customImageRig) {
    this.built.customImageRig.playFlail(delta);
  } else {
    this.applyCapturedLimbAnimation(delta);
  }
  this.syncTopmostCapturedNamePosition();
  return; // <-- BẮT BUỘC RETURN NGAY LẬP TỨC!
}
```

```typescript
// 2. Trong src/modes/pelican/index.ts — Kịch bản 3 Pha Tuần Tự Đầy Đủ (Gắp Hết Người -> Đánh Rắm Khổng Lồ -> Rơi Khỏi Màn Hình):
// Đảm bảo:
// - Đầu hàm run(): Gọi `stage.clearAllWinnerNamePills()` và KHÔNG bật WinnerNamePill cho bất kỳ ai trong `chosen`!
//   Mọi người trong `chosen` vẫn giữ nguyên bảng tên màu trắng nhỏ và chạy dưới đất cho đến đúng lượt Bồ Nông bay tới gắp!

export interface PelicanVictimSlot {
  victim: PersonSprite;
  originX: number;
  originY: number;
  hoverX: number;
  hoverY: number;
  snatchStartRatio: number; // Thời điểm Bồ Nông bay tới kẹp người thứ i
  tossEndRatio: number;     // Thời điểm người thứ i bay lên tới điểm lơ lửng (hoverX, hoverY)
  snatched: boolean;
  rotationSpeed: number;
}

export function buildPelicanSequentialSlots(
  chosenSprites: PersonSprite[],
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): PelicanVictimSlot[] {
  const total = chosenSprites.length;
  // Sắp xếp theo tọa độ X tăng dần để Bồ Nông bay lượn gắp lần lượt từ trái sang phải:
  const sorted = [...chosenSprites].sort((a, b) => a.root.x - b.root.x);

  return sorted.map((victim, i) => {
    const { hoverX, hoverY } = computePelicanMidAirHoverSlot(i, total, stageBounds);
    // Chia đều thời điểm gắp trong khoảng [0.10 .. 0.76] của Pha 1 để người cuối cùng luôn kịp bay lên tới nơi ở 0.94!
    const snatchWindow = 0.66;
    const snatchStartRatio =
      total <= 1 ? 0.18 : 0.10 + (i / (total - 1)) * snatchWindow;
    const tossEndRatio = Math.min(0.95, snatchStartRatio + 0.18);

    return {
      victim,
      originX: victim.root.x,
      originY: victim.root.y,
      hoverX,
      hoverY,
      snatchStartRatio,
      tossEndRatio,
      snatched: false,
      rotationSpeed: (i % 2 === 0 ? 1 : -1) * (6.5 + (i % 3) * 1.5),
    };
  });
}
```

```typescript
// 3. Trong PelicanMode.run(ctx) (src/modes/pelican/index.ts):
// BẮT BUỘC chạy đủ 3 Pha tuần tự bằng await, KHÔNG kết thúc sớm:

// A. Khởi tạo sạch sẽ — CHƯA AI HIỆN KHUNG TÊN VÀNG-HỒNG (Chống lộ kết quả 100%!):
stage.clearAllWinnerNamePills();
const slots = buildPelicanSequentialSlots(chosenSprites, stage.bounds);

// Thời lượng đủ rộng cho từng pha:
const durPhase1Ms = Math.round((1500 + Math.max(1, slots.length) * 680) * dramaFactor); // Đủ thời gian gắp hết N người!
const durPhase2Ms = Math.round(1450 * dramaFactor); // Rặn đỏ mặt (450ms) + Đánh Quả Rắm Khổng Lồ (1000ms)!
const durPhase3Ms = Math.round(1150 * dramaFactor); // Trúng độc rơi thẳng ra khỏi màn hình!

// --- PHA 1: BỒ NÔNG BAY LƯỢN GẮP LẦN LƯỢT TỪNG NGƯỜI & HẤT TUNG LÊN TRỜI LƠ LỬNG ---
await runTimelinePhase(durPhase1Ms, (p, elapsedSec) => {
  MidAirWindRingGfx.clear();

  // Tìm mục tiêu hiện tại mà Bồ Nông đang lao tới gắp:
  const activeSlot =
    slots.find((s) => p < s.snatchStartRatio + 0.04) ?? slots[slots.length - 1]!;

  // Cập nhật đường bay của Bồ Nông lướt tới mổ từng người:
  const pelicanTargetX = activeSlot ? activeSlot.originX - 42 : 960;
  const pelicanTargetY = activeSlot ? activeSlot.originY - 36 : 260;
  pelicanActor.smoothFlyTowards(pelicanTargetX, pelicanTargetY, 0.16);

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;

    // 1. TRƯỚC KHI BỒ NÔNG GẮP ĐẾN NGƯỜI THỨ i:
    // Giữ nguyên người thứ i chạy dưới đất với khung tên trắng nhỏ bình thường (KHÔNG LỘ TÊN!):
    if (p < slot.snatchStartRatio) {
      continue;
    }

    // 2. ĐÚNG KHOẢNH KHẮC BỒ NÔNG GẮP TRÚNG NGƯỜI THỨ i:
    if (!slot.snatched) {
      slot.snatched = true;
      // Ghi nhận vị trí thực tế ngay lúc bị gắp:
      slot.originX = slot.victim.root.x;
      slot.originY = slot.victim.root.y;

      // KHÓA CHẶT TRẠNG THÁI BỊ BẮT để không bao giờ bị giật về mặt đất hay chạy bộ lại!
      slot.victim.markCapturedByMode(true);
      slot.victim.setPose('flail', { lock: true, force: true });

      // ĐÚNG LÚC NÀY MỚI BẬT KHUNG TÊN VÀNG-HỒNG CỦA NGƯỜI THỨ i:
      slot.victim.revealAsCapturedWinner();
      stage.showWinnerNamePill(slot.victim);

      // Hiệu ứng Bồ Nông há mỏ kẹp & hất đầu:
      pelicanActor.triggerSnatchAndTossPulse();
      audio.play('claw_grip');
    }

    // 3. QUỸ ĐẠO BAY VÚT LÊN TRỜI & TREO LƠ LỬNG CỐ ĐỊNH TRÊN CAO:
    const tossT = Math.min(1, (p - slot.snatchStartRatio) / Math.max(0.01, slot.tossEndRatio - slot.snatchStartRatio));
    const easeOut = 1 - Math.pow(1 - tossT, 3);
    // Độ vồng Parabol khi bị Bồ Nông hất tung lên trời:
    const arcBoostY = Math.sin(tossT * Math.PI) * -95;
    // Nhấp nhô lơ lửng trên không sau khi đã lên tới đỉnh:
    const hoverBobY = tossT >= 1 ? Math.sin(elapsedSec * 5.2 + i * 1.1) * 9 : 0;
    const hoverBobX = tossT >= 1 ? Math.cos(elapsedSec * 3.6 + i * 0.9) * 5 : 0;

    const curX = slot.originX + (slot.hoverX - slot.originX) * easeOut + hoverBobX;
    const curY = slot.originY + (slot.hoverY - slot.originY) * easeOut + arcBoostY + hoverBobY;

    // Khóa đồng bộ cả .x/.y lẫn .root.x/.root.y để triệt tiêu 100% hiện tượng giật 2 vị trí!
    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    slot.victim.root.rotation = Math.sin(elapsedSec * 8 + i) * 0.18;

    // Vẽ vòng đệm gió xoáy nhỏ dưới chân giữ nhân vật lơ lửng trên bầu trời:
    MidAirWindRingGfx
      .ellipse(curX, curY + 48, 26, 8)
      .stroke({ color: 0x98E4D6, width: 2.5, alpha: 0.78 });

    stage.syncWinnerNamePillPosition(slot.victim);
  }
  stage.resolveWinnerPillCollisions();
});

// --- PHA 2: BỒ NÔNG BAY LÊN ĐỈNH MÀN HÌNH, QUAY MÔNG RẶN ĐỎ MẶT & ĐÁNH QUẢ RẮM KHỔNG LỒ ---
let fartSoundTriggered = false;
await runTimelinePhase(durPhase2Ms, (p, elapsedSec) => {
  MidAirWindRingGfx.clear();

  // Giữ toàn bộ các nạn nhân đang lơ lửng trên không trung:
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const curX = slot.hoverX + Math.cos(elapsedSec * 4 + i) * 5;
    const curY = slot.hoverY + Math.sin(elapsedSec * 5.5 + i) * 9;
    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    MidAirWindRingGfx.ellipse(curX, curY + 48, 26, 8).stroke({ color: 0x98E4D6, width: 2.5, alpha: 0.75 });
    stage.syncWinnerNamePillPosition(slot.victim);
  }
  stage.resolveWinnerPillCollisions();

  // Bồ Nông bay ra chính giữa phía trên đội hình (x = 960, y = 160) và quay mông xuống:
  pelicanActor.smoothFlyTowards(960, 160, 0.22);

  if (p < 0.32) {
    // Giai đoạn rặn lấy đà (Anticipation Squash):
    const charge = p / 0.32;
    pelicanActor.root.scale.set(1 + charge * 0.22, 1 - charge * 0.18);
    pelicanActor.root.rotation = Math.sin(charge * Math.PI * 10) * 0.08;
  } else {
    // BÙM! ĐÁNH QUẢ RẮM KHỔNG LỒ!
    if (!fartSoundTriggered) {
      fartSoundTriggered = true;
      soundEffects.playCartoonFartBlast();
      stage.camera?.shake?.(7, 320);
    }
    const blastP = (p - 0.32) / 0.68; // 0 -> 1
    pelicanActor.root.scale.set(0.88 + 0.12 * blastP, 1.14 - 0.14 * blastP);
    pelicanActor.root.rotation = 0;

    // Vẽ Đám Mây Rắm Hoạt Hình Khổng Lồ lan tỏa khắp bầu trời:
    drawPelicanCartoonFartBlast(fartCloudGfx, pelicanActor.root.x - 35, pelicanActor.root.y + 20, blastP * 0.85);
  }
});

// --- PHA 3: TRÚNG KHÍ ĐỘC QUẢ RẮM, MỌI NGƯỜI RƠI TỰ DO XUYÊN QUA ĐÁY MÀN HÌNH ---
const offscreenDropY = stage.bounds.yMax + 240;
await runTimelinePhase(durPhase3Ms, (p, elapsedSec) => {
  MidAirWindRingGfx.clear();
  // Đám mây rắm tiếp tục bung rộng và tan dần ở nửa đầu Pha 3:
  drawPelicanCartoonFartBlast(fartCloudGfx, pelicanActor.root.x - 35, pelicanActor.root.y + 20, Math.min(0.99, 0.85 + p * 0.14));

  // Gia tốc trọng lực rơi nhanh dần:
  const fallAccel = p * p;
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const curX = slot.hoverX + Math.sin(p * Math.PI * 3 + i) * 18;
    const curY = slot.hoverY + (offscreenDropY - slot.hoverY) * fallAccel;

    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    slot.victim.root.rotation += 0.16 * (i % 2 === 0 ? 1 : -1);

    if (curY >= stage.bounds.yMax + 45) {
      slot.victim.root.visible = false;
      stage.hideWinnerNamePill(slot.victim.id);
    } else {
      stage.syncWinnerNamePillPosition(slot.victim);
    }
  }
  stage.resolveWinnerPillCollisions();
});
```

---

### 3.2. Code mẫu `4N-03`: Mode UFO — Đưa Dòng Thoại Của Con Bò Lên Trước Layer Kính (`src/modes/ufo/ufo-actor.ts`, `src/world/speech-manager.ts`, `src/world/scene.ts`)

```typescript
// 1. Trong WorldScene (src/world/scene.ts):
// Đảm bảo container của SpeechManager (`speechLayer`) có zIndex = 960000
// (Cao hơn `modeContainer` / `ufoLayer` vốn ở zIndex = 500..1000, chỉ thấp hơn `topmostWinnerNameHUD = 9999999`):
this.speechLayer.zIndex = 960000;
this.rootContainer.sortableChildren = true;
this.rootContainer.sortChildren();

// 2. Trong UfoActor (src/modes/ufo/ufo-actor.ts):
// Nếu câu thoại của con bò phi công được vẽ hoặc neo bên trong UfoActor:
// - Bật `this.root.sortableChildren = true` và `this.cockpitContainer.sortableChildren = true`.
// - Đặt `domeGlassGfx.zIndex = 45` và `domeRimGfx.zIndex = 50`.
// - Đặt `pilotSpeechBubbleContainer.zIndex = 950` (NẰM TRÊN CÙNG, ĐÈ LÊN TRƯỚC LAYER KÍNH `domeGlassGfx`!).
// - Đồng thời khi đăng ký actor `'ufo_pilot'` (hoặc gọi `speech.say` cho con bò), đặt điểm neo bong bóng thoại
//   tại `(ufoActor.x, ufoActor.y - 64)` trên `speechLayer` (`zIndex = 960000`) để khung thoại màu vàng/hồng
//   nằm nổi hoàn toàn phía trước mặt kính UFO, thấy rõ 100% từng chữ!
```

---

### 3.3. Code mẫu `4N-04`: Xóa Chữ Camera Focus Trong Setting, Sửa Lỗi Bật Băng Rôn 20/10 Trong Setting Không Ăn & Thêm Hiệu Ứng Mừng 20/10 Lơ Lửng Gần Phần `TOKT` (`src/ui/settings-modal.ts`, `src/world/neu-backdrop.ts`, `src/world/tokt-monument.ts`)

```typescript
// 1. Trong src/ui/settings-modal.ts (Sửa phần tiêu đề & công tắc trong Ảnh 2 image_d9e3e2.png):
// A. Đổi tiêu đề mục (XÓA BỎ HOÀN TOÀN chữ "Camera Focus" và "Zoom cận cảnh kịch tính"):
// - Tiêu đề mới: "🌸 Sự Kiện & Chế Độ Đặc Biệt (20/10 & TOKT)"
// - Mô tả phụ mới: "Hiển thị băng rôn, hiệu ứng hoa lơ lửng mừng 20/10 và Đài biểu tượng TOKT"

// B. Sửa sự kiện change của công tắc "Băng rôn tri ân 20/10 (Tribute Banner)" trong SettingsModal:
// Nguyên nhân trước đây bật trong Setting không được mà phải sang Debug bật mới được:
// Do Debug gọi trực tiếp hàm cập nhật Scene/Backdrop (hoặc ghi vào biến khác), còn Setting chỉ đổi config mà Scene không lắng nghe!
// Cách sửa bắt buộc:
tributeToggleInput.addEventListener('change', () => {
  const enabled = tributeToggleInput.checked;
  // Cập nhật tất cả các alias trong config để tương thích 100% với cả Scene, Backdrop và Debug Menu:
  store.setConfig({
    tributeBanner: enabled,
    oct20BannerOn: enabled,
    showTributeBanner: enabled,
  } as any);
  // Gọi trực tiếp callback đồng bộ xuống WorldScene / NEUBackdrop ngay lập tức:
  this.onToggleTributeBanner?.(enabled);
  window.dispatchEvent(new CustomEvent('app:toggle-tribute-2010', { detail: { enabled } }));
});

// Đồng thời trong src/main.ts & src/world/scene.ts:
// Lắng nghe cả `store.subscribe()` LẪN sự kiện `'app:toggle-tribute-2010'` để gọi:
// `scene.setTributeBannerVisible(Boolean(cfg.tributeBanner ?? cfg.oct20BannerOn))` ngay lập tức!
```

```typescript
// 2. Thêm Hiệu Ứng Mừng 20/10 Lơ Lửng Gần Phần TOKT (`src/world/tokt-monument.ts` & `src/world/neu-backdrop.ts`):
export class FloatingOct20CelebrationFX {
  public readonly container = new Container();
  private readonly ribbonGfx = new Graphics();
  private readonly floatingItems: Array<{
    node: Container;
    baseX: number;
    baseY: number;
    phase: number;
    speed: number;
  }> = [];
  private titleText: Text | null = null;

  constructor() {
    this.container.label = 'FloatingOct20CelebrationFX';
    this.container.sortableChildren = true;
    this.container.zIndex = 65; // Nổi rõ phía trên/xung quanh khu vực Đài TOKT
    this.buildFloating2010Elements();
  }

  private buildFloating2010Elements(): void {
    this.container.removeChildren();
    this.floatingItems.length = 0;

    // A. Dải Ruy-Băng Lụa Hồng Lơ Lửng Phía Trên Khu Vực TOKT (y = -118):
    const bannerCluster = new Container();
    bannerCluster.position.set(0, -118);

    const g = this.ribbonGfx;
    g.clear();
    // Hai đuôi ruy-băng lụa hồng đào (#FF8FAB) hai bên:
    g.moveTo(-118, 4)
      .lineTo(-142, -6)
      .lineTo(-134, 8)
      .lineTo(-144, 18)
      .lineTo(-114, 14)
      .closePath()
      .fill({ color: 0xFF8FAB })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

    g.moveTo(118, 4)
      .lineTo(142, -6)
      .lineTo(134, 8)
      .lineTo(144, 18)
      .lineTo(114, 14)
      .closePath()
      .fill({ color: 0xFF8FAB })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

    // Thân biển lụa uốn vòm mềm mại màu Kem Hồng (#FFF0EA) viền Hồng Cánh Sen (#F72585) + Mận (#6B3A5B):
    g.roundRect(-122, -16, 244, 32, 16)
      .fill({ color: 0xFFF0EA })
      .stroke({ color: 0x6B3A5B, width: 2.8 });
    g.roundRect(-118, -12, 236, 24, 12)
      .stroke({ color: 0xF72585, width: 1.8, alpha: 0.85 });

    // Hai bông hoa hồng nhỏ đính ở 2 đầu ruy-băng (-104, 0) và (+104, 0):
    for (const rx of [-104, 104]) {
      g.circle(rx, 0, 7.5).fill({ color: 0xFF8FAB }).stroke({ color: 0x6B3A5B, width: 1.8 });
      g.circle(rx, 0, 3.8).fill({ color: 0xFFE082 });
    }
    bannerCluster.addChild(g);

    try {
      this.titleText = new Text({
        text: '✿ MỪNG NGÀY 20/10 ✿',
        style: {
          fontFamily: "'Baloo 2', 'Nunito', sans-serif",
          fontSize: 15,
          fontWeight: '900',
          fill: 0xF72585,
          stroke: { color: 0xFFF7F2, width: 3.0 },
        },
      });
      this.titleText.anchor.set(0.5, 0.5);
      this.titleText.position.set(0, 0);
      bannerCluster.addChild(this.titleText);
    } catch {
      // headless fallback
    }

    this.container.addChild(bannerCluster);
    this.floatingItems.push({
      node: bannerCluster,
      baseX: 0,
      baseY: -118,
      phase: 0,
      speed: 2.2,
    });

    // B. 8 Biểu Tượng Hoa Hồng, Trái Tim & Hộp Quà 20/10 Lơ Lửng Xung Quanh Phần TOKT:
    const decoSpots: Array<{ x: number; y: number; kind: 'rose' | 'heart' | 'gift' }> = [
      { x: -168, y: -88, kind: 'rose' },
      { x: -135, y: -52, kind: 'heart' },
      { x: -158, y: -22, kind: 'gift' },
      { x: -62,  y: -96, kind: 'heart' },
      { x: 62,   y: -96, kind: 'heart' },
      { x: 135,  y: -52, kind: 'heart' },
      { x: 168,  y: -88, kind: 'rose' },
      { x: 158,  y: -22, kind: 'gift' },
    ];

    decoSpots.forEach((spot, idx) => {
      const itemC = new Container();
      const ig = new Graphics();

      if (spot.kind === 'heart') {
        ig.moveTo(0, 5)
          .bezierCurveTo(-8, -1, -9, -7, -4, -7)
          .bezierCurveTo(-1.5, -7, 0, -4.5, 0, -3)
          .bezierCurveTo(0, -4.5, 1.5, -7, 4, -7)
          .bezierCurveTo(9, -7, 8, -1, 0, 5)
          .closePath()
          .fill({ color: idx % 2 === 0 ? 0xF72585 : 0xFF8FAB })
          .stroke({ color: 0x6B3A5B, width: 1.8 });
      } else if (spot.kind === 'rose') {
        for (let p = 0; p < 5; p++) {
          const a = (p * Math.PI * 2) / 5;
          ig.circle(Math.cos(a) * 4.5, Math.sin(a) * 4.5, 4.5)
            .fill({ color: 0xFFB3C6 })
            .stroke({ color: 0x6B3A5B, width: 1.5 });
        }
        ig.circle(0, 0, 3.5).fill({ color: 0xFFE082 });
      } else {
        // Hộp quà nhỏ 20/10 xinh xắn:
        ig.roundRect(-7, -6, 14, 12, 2.5)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });
        ig.moveTo(0, -6).lineTo(0, 6).moveTo(-7, 0).lineTo(7, 0)
          .stroke({ color: 0xF72585, width: 2.2 });
      }

      itemC.addChild(ig);
      itemC.position.set(spot.x, spot.y);
      this.container.addChild(itemC);
      this.floatingItems.push({
        node: itemC,
        baseX: spot.x,
        baseY: spot.y,
        phase: idx * 0.85,
        speed: 2.6 + (idx % 3) * 0.4,
      });
    });
  }

  public update(elapsedSec: number): void {
    if (!this.container.visible) return;
    for (let i = 0; i < this.floatingItems.length; i++) {
      const it = this.floatingItems[i]!;
      it.node.x = it.baseX + Math.sin(elapsedSec * 1.6 + it.phase) * (i === 0 ? 3.5 : 5.0);
      it.node.y = it.baseY + Math.cos(elapsedSec * it.speed + it.phase) * (i === 0 ? 4.5 : 6.0);
      it.node.rotation = Math.sin(elapsedSec * 2.0 + it.phase) * (i === 0 ? 0.03 : 0.14);
    }
  }
}
```

---

### 3.4. Code mẫu `4N-05`: Thiết Kế Lại Chữ `K` Trong Đài Biểu Tượng `TOKT` Chuẩn Hình Học Khối 3D Sắc Nét (`src/world/tokt-monument.ts`)

```typescript
// Trong TOKTSignatureMonument.buildSoftPastelTOKTLetters() (src/world/tokt-monument.ts):
// Thay thế đoạn vẽ `letterK` bị méo ở Ảnh 3 (image_d9eac0.png) bằng hình học khối 3D chuẩn mực:

const letterK = new Graphics();

/**
 * Hàm vẽ hình bóng chữ K chuẩn Varsity Block Font:
 * - Cột đứng trái: x từ 12 đến 22.5, y từ -62 đến -16 (cao đúng 46px bằng chữ T)
 * - Nhánh chéo trên: từ khớp (20, -40) vươn đều lên đỉnh phải (38, -62) -> (46, -56) -> (28, -36)
 * - Nhánh chéo dưới: từ khớp (26, -39) vươn đều xuống chân phải (46, -16) -> (36, -16) -> (20, -34)
 */
const drawLetterKShape = (
  g: Graphics,
  ox: number,
  oy: number,
  fillColor: number
) => {
  // 1. Cột đứng của chữ K (bo góc 3.5px):
  g.roundRect(12 + ox, -62 + oy, 10.5, 46, 3.5)
    .fill({ color: fillColor })
    .stroke(stroke3D);

  // 2. Nhánh chéo trên + Nhánh chéo dưới hợp thành hình cánh chữ K cân đối tuyệt đối:
  g.moveTo(20.5 + ox, -42 + oy)
    // Cạnh trên của nhánh chéo trên vươn lên (37, -62):
    .lineTo(36.5 + ox, -62 + oy)
    .lineTo(45.5 + ox, -62 + oy)
    .lineTo(45.5 + ox, -57 + oy)
    // Cạnh dưới của nhánh chéo trên thu về điểm thắt eo (29.5, -39):
    .lineTo(29.5 + ox, -39 + oy)
    // Cạnh trên của nhánh chéo dưới phóng xuống chân phải (46, -16):
    .lineTo(46.0 + ox, -19 + oy)
    .lineTo(46.0 + ox, -16 + oy)
    .lineTo(36.5 + ox, -16 + oy)
    // Cạnh dưới của nhánh chéo dưới nối êm về cột đứng tại (20.5, -34):
    .lineTo(20.5 + ox, -34 + oy)
    .closePath()
    .fill({ color: fillColor })
    .stroke(stroke3D);

  // 3. Phủ nhẹ lòng cột đứng để xóa đường kẻ ngăn cách giữa cột đứng và 2 nhánh chéo,
  //    giúp toàn bộ mặt chữ K liền thành 1 khối thống nhất:
  g.roundRect(13.2 + ox, -60.5 + oy, 8.8, 43, 2.5)
    .fill({ color: fillColor });
};

// Bước 1: Vẽ khối 3D đổ bóng phía sau (dịch +4, +4) màu Tím Lavender dịu (0xD8B4E2):
drawLetterKShape(letterK, 4, 4, 0xD8B4E2);

// Bước 2: Vẽ mặt chữ chính phía trước (ox = 0, oy = 0) màu Kem Hồng Sương Mai (0xFFF0EA):
drawLetterKShape(letterK, 0, 0, 0xFFF0EA);
```

---

### 3.5. Code mẫu `4N-06`: Giảm Tốc Độ Gắp Của Chế Độ Máy Gắp (`claw`) & Sửa Lại SFX Khi Bị Bốc Trúng Hết Chóe/Điếc Tai (`src/modes/claw/index.ts`, `src/audio/sound-effects.ts`)

```typescript
// 1. Trong src/modes/claw/index.ts — Chỉnh tốc độ gắp chậm lại, có nhịp nghỉ khi kẹp:
export function computeSequentialVoidPortalTimeline(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  portalOpenStartMs: number;
  portalOpenDurMs: number;
  clawDropStartMs: number;
  clawDropDurMs: number;
  gripHoldDurMs: number;
  clawLiftDurMs: number;
  totalSequenceMs: number;
} {
  // Tăng khoảng delay giữa 2 cổng liên tiếp mở ra (680ms .. 960ms):
  const staggerBetweenPortalsMs =
    total <= 1
      ? 0
      : Math.round(Math.max(680, Math.min(960, Math.round(3600 / (total - 1)))) * dramaFactor);

  const portalOpenDurMs = Math.round(720 * dramaFactor); // Mở cổng chậm rãi, uy lực (từ 540ms -> 720ms)
  const clawDropDurMs = Math.round(680 * dramaFactor);   // Phóng càng xuống có sức nặng (từ 460ms -> 680ms)
  const gripHoldDurMs = Math.round(240 * dramaFactor);   // Dừng 240ms ngay khi ngàm kẹp chặt mục tiêu
  const clawLiftDurMs = Math.round(960 * dramaFactor);   // Kéo người lên từ từ (từ 720ms -> 960ms)

  const portalOpenStartMs = index * staggerBetweenPortalsMs;
  const clawDropStartMs = portalOpenStartMs + Math.round(portalOpenDurMs * 0.78);
  const singleSlotTotalMs =
    Math.round(portalOpenDurMs * 0.78) + clawDropDurMs + gripHoldDurMs + clawLiftDurMs;
  const totalSequenceMs =
    (total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs + Math.round(800 * dramaFactor);

  return {
    portalOpenStartMs,
    portalOpenDurMs,
    clawDropStartMs,
    clawDropDurMs,
    gripHoldDurMs,
    clawLiftDurMs,
    totalSequenceMs,
  };
}
```

```typescript
// 2. Trong src/audio/sound-effects.ts — Sửa lại toàn bộ SFX khi bị bốc trúng (`playClawGrip`, `playClawWin`, `playResultPop`, `playSparkle`):
// XÓA BỎ HOÀN TOÀN sóng square/sawtooth và các tần số cao > 1000Hz gây chóe, điếc tai!
// Thay bằng âm Marimba / Chuông Ấm (Warm Rounded Sine/Triangle + Lowpass Filter 900Hz, gain êm 0.055..0.070):

public playClawGrip(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Âm kẹp trúng êm ấm (Warm Soft Pluck: G4 392Hz -> C5 523.25Hz qua bộ lọc Lowpass 880Hz):
  const notes = [392.0, 523.25];
  notes.forEach((freq, idx) => {
    const t0 = now + idx * 0.055;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(880, t0);

    // Gain cực êm (0.06), attack mềm 18ms không bao giờ gây chói tai:
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.06, t0 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.24);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + 0.26);
  });
}

public playClawWin(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Hợp âm arpeggio ấm áp quãng trung (C4 - E4 - G4 - C5: 261.6Hz -> 523.25Hz, Lowpass 920Hz):
  const warmChord = [261.63, 329.63, 392.0, 523.25];
  warmChord.forEach((freq, idx) => {
    const t0 = now + idx * 0.07;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.058, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + 0.38);
  });
}
```

---

### 3.6. Code mẫu `4N-07`: Mode Tsunami — Giữ Sóng Nước Khi Người Đang Rơi, Chỉ Rút Sóng Sau Khi Người Đã Rơi Xong (`src/modes/tsunami/index.ts`)

```typescript
// Trong src/modes/tsunami/index.ts — Sửa trình tự nổ bong bóng, người rơi và sóng rút:
// TUYỆT ĐỐI KHÔNG cho mặt nước rút về 0 trong lúc người vẫn đang rơi giữa màn hình!

// 1. BƯỚC NỔ BONG BÓNG & NGƯỜI RƠI TỰ DO XUYÊN QUA MẶT NƯỚC (780ms):
// Trong suốt 780ms này, GIỮ NGUYÊN mặt nước ở mức ngập cao (waterLevel từ 1.0 -> 0.92)
// để người rơi xuyên qua làn nước một cách chân thực:
const offscreenDropY = stage.bounds.yMax + 220;
await this.runTimelineStep(780, (p) => {
  // Giữ nước vẫn đang ngập phố khi người đang rơi!
  backdrop.setWaterLevel(1.0 - p * 0.08);

  const fallCurve = p * p;
  for (const item of capturedBubbles) {
    item.victim.x = item.hoverX;
    item.victim.y = item.hoverY + (offscreenDropY - item.hoverY) * fallCurve;
    item.victim.root.x = item.victim.x;
    item.victim.root.y = item.victim.y;
    item.victim.root.rotation = Math.sin(p * Math.PI * 5) * 0.32;

    if (item.victim.y >= stage.bounds.yMax + 45) {
      item.victim.root.visible = false;
      stage.hideWinnerNamePill(item.victim.id);
    } else {
      stage.syncWinnerNamePillPosition(item.victim);
    }
  }
  stage.resolveWinnerPillCollisions();
});

// 2. BƯỚC SÓNG RÚT SAU KHI NGƯỜI ĐÃ RƠI KHUẤT HẲN KHỎI MÀN HÌNH (680ms):
// Lúc này toàn bộ người bị bắt đã rơi xong (y > stage.bounds.yMax + 45),
// mới cho sóng rút mượt từ 0.92 về 0.0 trong 680ms:
await this.runTimelineStep(680, (p) => {
  const easeInOut = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  backdrop.setWaterLevel(0.92 * (1 - easeInOut));
});
backdrop.setWaterLevel(0);
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4N.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.N MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4N.md` | Đặc tả gốc: `docs/phases/PHASE_4N_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4N-01** | Mode Bồ Nông (`pelican`): Khóa chặt `isCaptured` & chặn `PersonSprite.update()` chạy `panic` mặt đất (xóa lỗi người bị ném lên giật ở 2 vị trí rồi lại đi bộ dưới đất) + Nâng `modeBudget` và `await` trọn vẹn 3 pha (Gắp đủ hết người $\rightarrow$ Đánh rắm khổng lồ $\rightarrow$ Rơi khỏi màn hình) | `animate`, `improve-animations`, `review-animations` | [ ] | `modes/pelican/index.ts`, `person-sprite.ts`, `engine.ts` | Người bị gắp bay lên đứng lơ lửng mượt mà, 0 giật về mặt đất; gắp đủ hết người rồi mới đánh rắm khổng lồ và rơi khỏi màn |
| **4N-02** | Sửa Bug Lộ Kết Quả Sớm ở mọi Mode: Cấm đổi khung tên trên đầu `chosen` sang vàng-hồng (`WinnerNamePill`) ngay đầu lượt; giữ nguyên khung trắng nhỏ cho đến đúng khoảnh khắc từng người `chosen[i]` thực sự bị bắt | `review-animations`, `break-ui` | [ ] | `person-sprite.ts`, `scene.ts`, `modes/*` | Bấm Bốc không ai bị đổi màu khung tên trước; bắt đến ai mới đổi khung vàng-hồng của người đó |
| **4N-03** | Mode UFO: Đưa dòng thoại của Con Bò Phi Công lên TRƯỚC layer kính (`speechLayer.zIndex = 960000` / `pilotSpeechOverlay.zIndex = 950`) để đọc rõ 100% thoại của bò | `impeccable`, `emil-design-eng` | [ ] | `ufo-actor.ts`, `speech-manager.ts`, `scene.ts` | Thoại của con bò trong UFO nổi rõ phía trước lớp kính buồng lái |
| **4N-04** | Setting & Sự kiện 20/10: Xóa chữ `Camera Focus` trong Setting; sửa lỗi bật công tắc Băng rôn 20/10 trong Setting không ăn (đồng bộ tức thì với Scene/Backdrop như Debug) + Thêm hiệu ứng mừng 20/10 lơ lửng gần phần `TOKT` | `design-taste-frontend`, `emil-design-eng`, `animate` | [ ] | `settings-modal.ts`, `scene.ts`, `neu-backdrop.ts`, `tokt-monument.ts` | Setting sạch chữ Camera Focus; bật 20/10 trong Setting ăn ngay; có hiệu ứng mừng 20/10 lơ lửng đẹp mắt gần TOKT |
| **4N-05** | Phần `TOKT`: Vẽ lại chữ **`K`** trong `TOKTSignatureMonument` chuẩn hình học khối 3D (cột đứng + 2 nhánh chéo cân đối có đủ bóng khối 3D `#D8B4E2` và mặt trước `#FFF0EA` liền khối) | `design-taste-frontend`, `impeccable` | [ ] | `tokt-monument.ts` | Chữ `K` cân đối, sắc nét, đồng bộ hoàn hảo với `T - O - T` |
| **4N-06** | Chế độ Máy Gắp (`claw`) & SFX: Giảm tốc độ gắp chậm lại một chút (`portalOpen = 720ms`, `drop = 680ms`, `hold = 240ms`, `lift = 960ms`) + Sửa lại SFX khi bị bốc trúng (`playClawGrip`, `playClawWin`) sang âm trầm ấm qua bộ lọc `lowpass 900Hz`, hết chóe/điếc tai | `improve-animations`, `review-animations` | [ ] | `modes/claw/index.ts`, `sound-effects.ts` | Nhịp gắp thú khoan thai, kịch tính; âm thanh khi bốc trúng êm ấm, dễ chịu |
| **4N-07** | Mode Tsunami: Giữ nguyên mực nước cao (`waterLevel = 1.0..0.92`) trong suốt `780ms` khi nổ bóng và người đang rơi; chỉ sau khi người đã rơi khuất khỏi màn hình mới cho sóng rút mượt trong `680ms` | `animate`, `review-animations` | [ ] | `modes/tsunami/index.ts` | Người rơi xuyên qua nước xong xuôi rồi sóng mới rút xuống |
| **4N-08** | Tinh chỉnh hoạt ảnh mỏ Bồ Nông hất tung mục tiêu & tăng kích thước/độ rõ của Đám Mây Rắm Khổng Lồ ở Pha 2 Mode Bồ Nông | `design-taste-frontend`, `animate` | [ ] | `pelican-actor.ts`, `modes/pelican/index.ts` | Đám mây rắm khổng lồ hiển thị rõ nét, hài hước giữa bầu trời |
| **4N-09** | Viết bộ Unit Test kiểm định toàn diện Phase 4.N (`test/phase4n-fixes-and-polish.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4n-fixes-and-polish.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
