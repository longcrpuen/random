# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.O MASTER (7 HẠNG MỤC SỬA LỖI & SÁNG TẠO: ĐỒNG BỘ TRỤC X-Y CHO BỆ & KÝ HIỆU TOÁN BAO QUANH NGƯỜI KHI UFO HÚT, SỬA LỖI FONT BANNER 20/10 + PHÓNG TO CHỮ O ĐÀI TOKT, SỬA DỨT ĐIỂM MODE BỒ NÔNG CHỐNG LỘ KHUNG/THOẠI VÀNG SỚM + CHẠY ĐỦ QUÁ TRÌNH GẮP HẾT NGƯỜI & NỔ QUẢ RẮM KHỔNG LỒ, ĐỒNG BỘ SÓNG RÚT DẦN Ở MODE TSUNAMI ĐẾN KHI BÓNG CUỐI NỔ RƠI, MODE GẮP THÚ CHẬM HƠN + ĐƯA LAYER GẮP RA SAU NGƯỜI + KÉO QUA CỔNG RỒI TELE RA HÀNG NGANG HIỆN ĐỦ TẤT CẢ TÊN, LOẠI BỎ ICON Ở RANDOM MODE CHỐNG AI SLOP)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4O_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4O.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4O.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.O MASTER (7 HẠNG MỤC SỬA LỖI & SÁNG TẠO TỪ 2 ẢNH CHỤP MÀN HÌNH — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4O_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4O.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4O.md` với bảng 7 hạng mục (`4O-01` đến `4O-07`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4O_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4O.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4O_SPEC_AND_PROMPT.md` cho cả 7 hạng mục:**
>    * **`4O-01` (`src/modes/ufo/index.ts`, `src/modes/ufo/beam.ts`, `src/world/person-sprite.ts` — Mode UFO: Sửa lỗi phần Bệ xoáy & Hiệu ứng bao quanh người chỉ di chuyển theo trục X dưới mặt đất mà không bay lên theo trục Y cùng người [Ảnh 1 `image_e5a6a3.jpg`]):**
>      + **Nguyên nhân gốc rễ từ Ảnh 1 (`image_e5a6a3.jpg`)**:
>        - Nhìn vào ảnh `image_e5a6a3.jpg`: Ba nhân vật đang bị hút (`Mỹ Uyên`, `Tiến Đạt`, `Anh Tuấn`) đã bay cao lên giữa không trung gần đĩa bay (`y ≈ 360..580`), NHƯNG 2 chiếc bệ xoáy lượng tử kèm các ký hiệu toán học (`eˣ, ∑, F(x), Δ`) lại vẫn nằm bẹp dí ở dưới mặt đất (`y ≈ 820..920`)! Chúng chỉ dịch chuyển ngang theo trục `X` hướng về tâm đĩa bay chứ hoàn toàn không đi lên theo trục `Y` của nhân vật!
>        - **Lý do trong code**: Khi `UfoMode` kéo nhân vật bay lên cao, code hoặc chỉ thay đổi `victim.root.y` (trong khi `victim.getFootY()` lại tính bằng `this.y + 48`, mà `this.y` vẫn giữ nguyên giá trị mặt đất cũ!), hoặc kéo nhân vật lên bằng `victim.setFloatingOffset(offsetY)` / `victim.built.root.y` mà lúc truyền tọa độ cho `drawRickAndMortyVictimAbductionFX` và `VictimToktAndSakuraOverlay.renderForActiveVictims` lại truyền `victim.y + 48` (thiếu độ dời thực tế trên trục `Y`)!
>      + **Cách sửa bắt buộc**:
>        1. Trong `PersonSprite` (`src/world/person-sprite.ts`), thêm phương thức chuẩn `getVisualFootPosition(): { x: number; y: number }`:
>           ```ts
>           public getVisualFootPosition(): { x: number; y: number } {
>             const visualX = this.root.x + (this.built?.root?.x ?? 0);
>             const visualY = this.root.y + (this.built?.root?.y ?? this.floatOffsetY ?? 0) + 48;
>             return { x: visualX, y: visualY };
>           }
>           ```
>        2. Trong `UfoMode` (`src/modes/ufo/index.ts`), khi cập nhật đường bay hút từng người `victim` lên cửa hầm UFO (`hatchPoint`):
>           - Đồng bộ cả `victim.x = curX; victim.y = curY; victim.root.x = curX; victim.root.y = curY;` ở mỗi frame.
>           - Khi vẽ phần Bệ xoáy dưới chân (`drawRickAndMortyVictimAbductionFX`) và hiệu ứng bao quanh (`VictimToktAndSakuraOverlay.renderForActiveVictims`), **BẮT BUỘC lấy tọa độ từ `const { x: vx, y: vFootY } = victim.getVisualFootPosition()`** để cả chiếc bệ dưới chân, vòng nhẫn năng lượng và các ký hiệu toán học `∑, ∫, π, F(x), Δ, eˣ` bám dính 100% theo gót chân và thân nhân vật bay từ dưới đất lên tận cửa hầm đĩa bay theo cả **trục X lẫn trục Y**!
>
>    * **`4O-02` (`src/world/tokt-monument.ts`, `src/world/neu-backdrop.ts` — Sửa lỗi Font trên Banner `20/10` ở trên `TOKT` & Phóng to chữ `O` của Đài `TOKT` lên một chút [Ảnh 2 `image_e5ad49.jpg`]):**
>      + **1. Sửa lỗi Font trên Banner `MỪNG NGÀY 20/10` (`image_e5ad49.jpg`)**:
>        - **Nguyên nhân gốc rễ**: Trong `FloatingOct20CelebrationFX` (`src/world/tokt-monument.ts`), chuỗi text `'✿ MỪNG NGÀY 20/10 ✿'` đang chứa ký tự đặc biệt Unicode `✿` (`U+273F`) kết hợp `fontWeight: '900'`. Font `'Baloo 2'` và `'Nunito'` không có glyph cho ký tự `✿`, khiến Canvas 2D của PixiJS bị lỗi fallback font (chữ bị vỡ nét, lệch baseline và biến sang font hệ thống lỗi như trong Ảnh 2!).
>        - **Cách sửa bắt buộc**:
>          + **Xóa bỏ hoàn toàn ký tự Unicode `✿` khỏi chuỗi `PIXI.Text`!** Chỉ truyền chuỗi thuần tiếng Việt **`'MỪNG NGÀY 20/10'`** với `fontFamily: "'Baloo 2', 'Nunito', sans-serif"`, `fontSize: 15.5`, `fontWeight: '800'`, `padding: 6`, `fill: 0xF72585`, `stroke: { color: 0xFFF7F2, width: 3.5, join: 'round' }`.
>          + Vẽ 2 bông hoa 5 cánh nhỏ xinh ở 2 bên dòng chữ (`x = -96` và `x = +96`) bằng **`PIXI.Graphics` thuần Vector** (5 cánh tròn hồng `#FF8FAB` + nhụy vàng `#FFE082` viền `#6B3A5B`) — sắc nét 100%, không bao giờ lỗi font!
>          + Bổ sung `document.fonts?.ready?.then(() => { if (this.titleText) { this.titleText.style.fontFamily = "'Baloo 2', 'Nunito', sans-serif"; this.titleText.text = 'MỪNG NGÀY 20/10'; } })` để đảm bảo render đúng font web ngay cả khi tải trang lần đầu.
>      + **2. Cho chữ `O` ở Đài biểu tượng `TOKT` to lên một chút (`src/world/tokt-monument.ts`)**:
>        - **Nguyên nhân**: Trong thiết kế typography, chữ tròn (`O`) có cùng chiều cao toán học hoặc nhỏ hơn (`radius = 21` $\rightarrow$ cao `42px`) so với chữ vuông (`T`, `K` cao `46px`) sẽ luôn bị cảm giác mắt nhìn (optical illusion) thấy nhỏ hơn.
>        - **Cách sửa bắt buộc**: Trong `buildSoftPastelTOKTLetters()` (`src/world/tokt-monument.ts`), tăng bán kính ngoài của chữ **`O`** từ `21px` lên **`24.5px`** (đường kính `49px`, có độ nhô thị giác *optical overshoot* vượt nhẹ 1.5px ở đỉnh và đáy so với chữ `T` và `K`), tăng bán kính lỗ trong lên `10.5px`, phóng to hình trái tim ở tâm chữ `O` lên `1.25x`, và tinh chỉnh nhẹ khoảng cách ngang (`T1` dịch sang `-95`, `O` tại `-23`, `K` từ `+15`, `T2` từ `+64`) để chữ `O` nổi bật, tròn đầy và cân đối hoàn hảo giữa cụm `T - O - K - T`!
>
>    * **`4O-03` (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts`, `src/world/speech-manager.ts`, `src/world/person-sprite.ts`, `src/core/engine.ts` — Mode Bồ Nông: Sửa dứt điểm Bug người chuẩn bị được chọn hiện thoại/khung màu vàng sớm & Sửa lỗi chưa bốc đủ người, chưa đánh rắm đã kết thúc hiện kết quả):**
>      + **Chẩn đoán 2 lỗi nghiêm trọng lặp lại ở Mode Bồ Nông**:
>        1. **Lỗi 1 — Người chuẩn bị được chọn hiện thoại màu vàng / khung vàng (`speech` hoặc `WinnerNamePill` / `highlighted nameBubble`) ngay trước khi Bồ Nông chạm tới**:
>           - Trong `src/modes/pelican/index.ts` (hoặc `src/core/engine.ts` / `src/world/speech-manager.ts`), khi bắt đầu lượt bốc hoặc khi Bồ Nông đang bay hướng tới mục tiêu, code đang gọi `speech.say(victim.id, ...)` cho các nhân vật trong `chosen` (mà bong bóng thoại `SpeechBubble` lại có **nền màu vàng `#FFE082` viền hồng/mận**!), HOẶC gọi sớm `victim.nameBubble.setHighlightedWinnerStyle(true)` / `stage.showWinnerNamePill(victim)` trước khi Bồ Nông thực sự gắp trúng người đó!
>        2. **Lỗi 2 — Chưa hoàn thành việc bốc đủ người, chưa có quả rắm khổng lồ đâu đã kết thúc và hiện bảng kết quả**:
>           - Nguyên nhân 1: Bên trong `PelicanMode.run()` đang xảy ra một lỗi runtime ngầm (ví dụ gọi hàm không tồn tại trên `pelicanActor` / `soundEffects` hoặc `timeline` cũ kết thúc sớm), khiến luồng thực thi nhảy thẳng vào khối `finally` và trả kết quả về cho `engine` khi mới bốc được nửa chừng!
>           - Nguyên nhân 2: Trong `src/core/engine.ts`, biến `modeBudget` / timeout `Promise.race` đang giới hạn thời gian quá ngắn (`~4000ms–5000ms`), nên khi bốc nhiều người ($N = 5..10$), `engine` cưỡng bức cắt ngang `PelicanMode.run()` trước khi kịp bốc hết người và trước khi kịp bước sang Pha 2 (Đánh Rắm)!
>      + **Cách sửa bắt buộc (Triệt để 100%, Tự chứa hoàn toàn không phụ thuộc hàm ngoài dễ lỗi)**:
>        1. **Cấm tuyệt đối hiện Thoại Vàng / Khung Vàng cho `chosen` trước khi bị gắp**:
>           - Ngay đầu `PelicanMode.run()`: Gọi `stage.clearAllWinnerNamePills()`. Duyệt qua toàn bộ `chosenSprites`:
>             + Đặt `sp.isSpeechBlocked = true;` và gọi `sp.clearSpeechBubble?.(); speech.clearForActor?.(sp.id);` ngay lập tức để **KHÔNG BAO GIỜ có bất kỳ bong bóng thoại màu vàng nào hiện lên trên đầu những người sắp được chọn**! (Chỉ những người KHÔNG nằm trong `chosen` mới được phép hiện thoại hoảng loạn nếu cần, hoặc tắt hẳn thoại cá nhân của `chosen`!).
>             + Đảm bảo `sp.nameBubble` giữ nguyên khung trắng nhỏ bình thường (`sp.nameBubble.setHighlightedWinnerStyle?.(false)`).
>           - Chỉ tại đúng khoảnh khắc mỏ Bồ Nông chạm vào người thứ `i` (`p >= slot.snatchStartRatio && !slot.snatched`), mới bật `stage.showWinnerNamePill(slot.victim)` cho riêng người thứ `i` đó!
>        2. **Viết lại `PelicanMode.run()` bằng 3 Pha `async/await` độc lập, tự chứa 100% (Full Self-Contained Implementation)**:
>           - Không dùng `Timeline` cũ dễ bị lệch cue; dùng hàm `runPhaseMs(durationMs, onTick, abortSignal)` chạy bằng `requestAnimationFrame` đảm bảo **chạy đủ 100% thời gian từng pha**:
>             + **Pha 1 (`durPhase1Ms = 1600 + slots.length * 750 ms` — Gắp Tuần Tự Đủ 100% $N$ Người Lên Trời)**: Bồ Nông bay đến tận nơi từng người `slots[0]`, `slots[1]`... đến `slots[N-1]`, kẹp mỏ và hất tung từng người lên tọa độ lơ lửng `(hoverX, hoverY)`. Kiểm tra bất biến cuối Pha 1: **Cưỡng bức mọi `slot` trong `slots` đều phải có `slot.snatched = true` và đã nằm yên trên không trung `(hoverX, hoverY)` trước khi sang Pha 2!**
>             + **Pha 2 (`durPhase2Ms = 1600 ms` — Bồ Nông Bay Ra Giữa Đỉnh Màn Hình, Rặn Đỏ Mặt & ĐÁNH QUẢ RẮM KHỔNG LỒ)**:
>               - `0ms -> 500ms`: Bồ Nông bay tới `(960, 165)` phía trên đám người đang lơ lửng, quay mông xuống dưới, co người rặn đỏ mặt.
>               - Tại `500ms`: Kích hoạt ngay hàm âm thanh **`triggerGuaranteedMegaFartSound()`** (viết trực tiếp WebAudio Synthesizer ngay trong `pelican/index.ts` dùng `window.AudioContext` để **100% phát ra tiếng rắm sấm sét hài hước mà không sợ lỗi thiếu hàm ở file khác!**) + rung chấn màn hình `stage.camera?.shake?.(8, 380)`.
>               - `500ms -> 1600ms`: Vẽ **Đám Mây Rắm Hoạt Hình Khổng Lồ (`drawMegaCartoonFartCloud`)** ngay trên `fartCloudGfx` (`zIndex = 940000` nổi rõ trên cùng!) với 3 vòng sóng xung kích xanh-vàng cực đại (`bán kính 880px`) và 12 múi mây độc xanh bạc hà `#98E4D6` – vàng bơ `#FFE082` – tím `#D8B4E2` viền `#6B3A5B` dày `3.5px` bao trùm bầu trời!
>             + **Pha 3 (`durPhase3Ms = 1250 ms` — Trúng Khí Độc Quả Rắm, Toàn Bộ $N$ Người Xoay Tít Rơi Thẳng Khỏi Đáy Màn Hình)**:
>               - Luồng sóng quả rắm thổi toàn bộ $N$ người đang lơ lửng rơi tự do xuyên qua đáy màn hình (`y > stage.bounds.yMax + 240`). Chỉ khi tất cả đã rơi khuất hẳn khỏi màn hình mới kết thúc hàm `run()` và hiện bảng kết quả!
>        3. **Mở rộng `modeBudget` trong `src/core/engine.ts`**:
>           - Trong `src/core/engine.ts`, đảm bảo timeout tối đa của một lượt bốc luôn $\ge \text{mode.expectedDurationMs}(N, \text{config}) + 8000\text{ms}$ (tối thiểu `20.000ms`), tuyệt đối không cắt ngang `PelicanMode` hay `ClawMode` khi bốc đông người!
>
>    * **`4O-04` (`src/modes/tsunami/index.ts` — Mode Tsunami: Khi bóng chuẩn bị vỡ nước cũng rút dần, đến khi bong bóng cuối nổ rơi xuống thì nước rút hẳn rồi hiện kết quả):**
>      + **Cách sửa bắt buộc trong `explodeBubblesAndDropVictims()` & `TsunamiMode.run()` (`src/modes/tsunami/index.ts`)**:
>        - Thiết kế nhịp **Nước Rút Đồng Bộ 3 Giai Đoạn (`Progressive Synchronized Water Recession`)** ăn khớp tuyệt đối với quá trình bóng vỡ và người rơi:
>          1. **Giai đoạn 1 — Bong Bóng Phình Căng Chuẩn Bị Vỡ & Nước Bắt Đầu Rút Dần (`420ms`)**:
>             - Khi các quả bong bóng phình to (`swell = 1 + 0.38 * p`) và rung lắc báo hiệu sắp nổ: mặt nước **bắt đầu rút dần từ `1.00` xuống `0.76`** (`backdrop.setWaterLevel(1.0 - p * 0.24)`).
>          2. **Giai đoạn 2 — Bong Bóng Nổ Lần Lượt Đến Quả Cuối & Người Rơi Trong Lúc Nước Tiếp Tục Rút Xuống Gần Hết (`880ms`)**:
>             - Các quả bong bóng phát nổ (lệch pha nhẹ từ quả đầu tiên đến quả cuối cùng `lastBubblePopRatio = 0.28`), toàn bộ nhân vật rơi tự do từ trên cao xuống xuyên qua đáy màn hình.
>             - Trong suốt `880ms` này, mặt nước **tiếp tục rút mượt mà từ `0.76` xuống `0.16` (gần cạn hết)** (`backdrop.setWaterLevel(0.76 - p * 0.60)`).
>          3. **Giai đoạn 3 — Khi Bong Bóng Cuối Cùng Đã Nổ & Người Cuối Cùng Vừa Rơi Khuất, Nước Rút Hẳn Về `0` Rồi Hiện Kết Quả Ngay (`320ms`)**:
>             - Ngay khi người ở quả bong bóng cuối cùng vừa rơi khuất khỏi đáy màn hình, mặt nước **rút nốt từ `0.16` về `0.0` (rút hẳn 100%)** trong `320ms` (`backdrop.setWaterLevel(0.16 * (1 - p))`), đặt `backdrop.setWaterLevel(0)` và mở ngay `ResultModal`!
>
>    * **`4O-05` (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts`, `src/world/scene.ts` — Mode Gắp Thú (`claw`): Cho chậm thêm chút nữa + Chỉnh Layer cái gắp ra SAU người được gắp + Cơ chế Mới: Kéo người nào xong thì kéo hẳn qua cổng rồi Tele ra vị trí Hàng Ngang Căn Chỉnh để hiện được hết tất cả các tên không đè lên nhau!):**
>      + **1. Giảm tốc độ gắp chậm thêm một chút nữa cho khoan thai, rõ ràng**:
>        - Mở cổng: `portalOpenDurMs = 840ms`.
>        - Phóng càng xuống: `clawDropDurMs = 820ms`.
>        - Dừng kẹp giữ mục tiêu dưới đất: `gripHoldDurMs = 320ms`.
>        - Kéo mục tiêu từ dưới đất chui hẳn lên qua cổng hư không: `clawPullIntoPortalDurMs = 1050ms`.
>        - Tele sang cổng trưng bày & hạ xuống vị trí hàng ngang căn chỉnh: `teleportShowcaseDurMs = 560ms`.
>        - Khoảng trễ giữa 2 lần gắp liên tiếp: `staggerBetweenPortalsMs = 920ms .. 1200ms`.
>      + **2. Chỉnh Layer của Cái Gắp (`PortalClawActor`) nằm RA SAU người được gắp**:
>        - Trong `ClawMode` (`src/modes/claw/index.ts`) và `PortalClawActor` (`src/modes/claw/portal-claw-actor.ts`):
>          + Tạo 2 container tách biệt trong `ctx.container` (`sortableChildren = true`):
>            - `clawAndPortalBackLayer` có **`zIndex = 20`** (chứa toàn bộ Cổng Hư Không, Dây Cáp và Ngàm Càng Gắp!).
>            - `capturedVictimsFrontLayer` có **`zIndex = 60`** (chứa các nhân vật `victim.root` khi đang bị gắp và khi treo ở hàng ngang trưng bày!).
>          + Ngay khi Càng gắp kẹp trúng `victim`, chuyển (`reparent`) `victim.root` sang `capturedVictimsFrontLayer` (`zIndex = 60 > 20`) — hoặc nếu giữ trong `PortalClawActor` thì đặt `victimContainer.zIndex = 80` cao hơn `clawHeadGfx.zIndex = 25` và `cableGfx.zIndex = 15` — để **toàn bộ cơ thể và khuôn mặt của người được gắp luôn nằm PHÍA TRƯỚC (đè lên trên) cái gắp**, tuyệt đối không bị ngàm gắp che mặt hay che thân người! (Nhớ trả `victim.root` về container gốc trong khối `finally`).
>      + **3. Giải pháp Sáng tạo đột phá xóa bỏ nhược điểm vị trí Random đè lên nhau: KÉO HẲN QUA CỔNG RỒI TELE RA VỊ TRÍ HÀNG NGANG CĂN CHỈNH HIỆN ĐỦ TẤT CẢ CÁC TÊN (`Pull-Through-Portal & Teleport to Aligned Showcase Lineup`)**:
>        - **Vấn đề thực tế**: Do các nhân vật đứng ở vị trí random dưới phố (nhiều người đứng trùng hoặc sát tọa độ `X` của nhau), nếu chỉ kéo thẳng đứng lên rồi treo nguyên tại tọa độ `X` random đó thì các cổng, càng gắp, thân người và bảng tên chắc chắn sẽ chèn đè lên nhau!
>        - **Cơ chế 2 Cổng Dịch Chuyển (`Entrance Snatch Portal` $\rightarrow$ `Teleport Showcase Lineup Portal`)**:
>          1. **Bước 1 — Gắp tại vị trí Random & Kéo Hẳn Qua Cổng Hư Không (`Pull Through Entrance Portal`)**:
>             - Cổng Hư Không Vào (`Entrance Portal`) mở ra ngay phía trên vị trí thực tế `(originX, originY)` của nhân vật thứ `i` (tại độ cao `entrancePortalY = 250`).
>             - Càng gắp (ở layer sau lưng nhân vật) phóng xuống `(originX, originY)`, kẹp lấy nhân vật thứ `i`, rồi **kéo thẳng nhân vật thứ `i` bay vút lên chui HẲN QUA LÕI CỔNG HƯ KHÔNG (`y` đi từ `originY` lên `entrancePortalY = 250`, khi chạm cổng ở `liftProgress ∈ [0.78, 1.0]` thì nhân vật thu nhỏ `scale` từ `1.0 -> 0.0` chui tọt vào trong Cổng Hư Không, và Cổng Vào khép lại!)**.
>          2. **Bước 2 — Tele (`Teleport`) Ra Vị Trí Khác Đã Được Căn Chỉnh Dàn Đều Để Hiện Hết Tất Cả Các Tên (`Showcase Lineup Teleport`)**:
>             - Ngay khi nhân vật thứ `i` vừa chui qua Cổng Vào, họ lập tức được **Dịch Chuyển Tức Thời (`Tele`) sang vị trí Đội Hình Trưng Bày Trên Cao `(showcaseX[i], showcaseY[i])`** đã được tính toán chia đều hoàn hảo trên toàn chiều ngang màn hình `x ∈ [195, 1725]` (tối đa `5 người / hàng`, khoảng cách ngang giữa 2 người $\ge 310\text{px}$, nếu $> 5$ người thì xếp 2 hàng so le tổ ong ở `y = 235` và `y = 395`)!
>             - Tại `(showcaseX[i], showcaseY[i] - 58)`, một **Cổng Hư Không Đích (`Exit Showcase Portal`)** mở bung ra, chiếc Càng Gắp (nằm ở layer phía sau nhân vật) thả nhân vật thứ `i` từ trong cổng hiện ra (`scale` phóng mượt từ `0.0 -> 1.0`) treo lơ lửng ngay ngắn tại `(showcaseX[i], showcaseY[i])`, đồng thời bật **Bảng Tên `WinnerNamePill` to rõ** ngay phía trên đầu!
>             - Nhờ cơ chế **"Kéo qua cổng tại chỗ random $\rightarrow$ Tele ra đội hình căn chỉnh"**, dù ban đầu 5 hay 15 người đứng chồng khít lên nhau ở 1 góc phố thì sau khi kéo qua cổng và tele ra, **100% nhân vật và 100% bảng tên đều đứng tách biệt thành hàng lối thẳng tắp, hiển thị rõ ràng tất cả các tên không bao giờ đè lên nhau**!
>
>    * **`4O-06` (`src/ui/overlay.ts`, `src/ui/settings-modal.ts`, `src/ui/index.css` — Loại bỏ Icon / Emoji ở phần Random Mode [`Bất ngờ` / `Ngẫu nhiên`] cho đỡ AI Slop):**
>      + **Nguyên nhân**: Trong các nút chọn chế độ bốc (`Chế độ: ...` trên Bottom Bar, Presentation Bar, Top Bar badge, Settings Modal và Banner quay chọn mode ngẫu nhiên `Surprise Mode`), mục Random Mode (`"🎲 Bất ngờ"` / `"🎰 Ngẫu nhiên"` / `"✨ Random"`) đang gắn các icon/emoji xúc xắc, máy xèng, lấp lánh... tạo cảm giác "AI slop" điển hình!
>      + **Cách sửa bắt buộc (Tuân thủ triệt để `design-taste-frontend`, `impeccable` & `DESIGN.md` Zero-Emoji Rule)**:
>        - Rà soát toàn bộ `src/ui/overlay.ts`, `src/ui/settings-modal.ts`, `src/core/config.ts` và các file UI:
>          1. **Xóa sạch 100% các emoji/icon** (`🎲`, `🎰`, `✨`, `🔀`, `❓`, `🎯` hoặc SVG icon xúc xắc rườm rà) ở chế độ Random Mode (`mode === 'surprise'` / `'random'`) cũng như trong danh sách dropdown chọn chế độ và trong Banner thông báo khi quay Random Mode!
>          2. Chỉ sử dụng **Typography thuần Việt sắc nét, tinh gọn** (ví dụ: **`"Chế độ: Ngẫu nhiên"`** hoặc **`"Ngẫu nhiên"`** / **`"Bất ngờ"`** viết bằng font `'Baloo 2', sans-serif` đậm `700–800`, phân tách bằng dấu chấm tròn nhỏ `•` hoặc badge màu Lavender `#D8B4E2` / Vàng bơ `#FFE082` viền mận `#6B3A5B` dày `2.5px`).
>
>    * **`4O-07` (`test/phase4o-fixes-and-creative.test.ts` — Viết bộ Unit Test kiểm định toàn diện Phase 4.O):**
>      + Viết bộ test `test/phase4o-fixes-and-creative.test.ts` kiểm chứng tự động cả 6 hạng mục trên và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 7/7 hạng mục trong `docs/handoff/PROGRESS_PHASE_4O.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 6 YÊU CẦU TỪ NGƯỜI DÙNG & 2 ẢNH CHỤP MÀN HÌNH (`image_e5a6a3.jpg`, `image_e5ad49.jpg`)

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ từ Ảnh chụp & Code | Giải pháp kỹ thuật & Sáng tạo trong Phase 4.O |
| :---: | :--- | :--- | :--- |
| **`4O-01`** | **Mode UFO** (`image_e5a6a3.jpg`): Phần bệ và hiệu ứng khi hút bao quanh người đang chỉ ở dưới đất, không theo người bay lên trên (chỉ di chuyển trục `X`, trục `Y` không di chuyển). | • Trong `image_e5a6a3.jpg`, `Mỹ Uyên`, `Tiến Đạt`, `Anh Tuấn` đã bay lên cao (`y ≈ 360..580`), nhưng 2 chiếc bệ xoáy và ký hiệu toán học (`eˣ, ∑, F(x), Δ`) vẫn nằm dưới mặt đất (`y ≈ 820..900`).<br>• Do `UfoMode` di chuyển nhân vật lên bằng `floatOffsetY` / `root.y`, nhưng hàm vẽ bệ lại lấy `victim.getFootY()` tính từ `victim.y` (vẫn giữ tọa độ `Y` mặt đất cũ!). | • Tạo hàm `victim.getVisualFootPosition()` trả về đúng tọa độ thực tế cả `X` lẫn `Y`: `x = victim.root.x + built.root.x`, `y = victim.root.y + built.root.y + 48`.<br>• Đồng bộ `victim.x/y` và `victim.root.x/y` mỗi frame khi bay lên UFO để bệ xoáy và ký hiệu toán học bay lên theo người trên cả trục `X` và `Y`! |
| **`4O-02`** | **Banner `20/10` & Chữ `O` ở `TOKT`** (`image_e5ad49.jpg`):<br>1. Banner `20/10` ở trên `TOKT` đang bị lỗi font.<br>2. Cân nhắc cho chữ `O` ở `TOKT` to lên 1 chút. | • Trong `image_e5ad49.jpg`, chuỗi `'✿ MỪNG NGÀY 20/10 ✿'` chứa ký tự Unicode `✿` không có trong font `Baloo 2`, làm trình duyệt fallback cả dòng chữ sang font hệ thống bị lỗi nét.<br>• Chữ `O` tròn (`r = 21`, cao `42px`) thấp hơn chữ `T` và `K` (`46px`) nên nhìn bị bé. | • Xóa ký tự `✿` khỏi `PIXI.Text`, chỉ để chữ thuần `'MỪNG NGÀY 20/10'` (`Baloo 2 ExtraBold`), còn 2 bông hoa 5 cánh hai bên vẽ bằng `PIXI.Graphics` vector.<br>• Tăng bán kính chữ `O` từ `21px` lên **`24.5px`** (đường kính `49px`) kèm phóng to trái tim ở tâm lên `1.25x`. |
| **`4O-03`** | **Mode Bồ Nông (`pelican`)**:<br>1. Vẫn dính bug người chuẩn bị được chọn hiện thoại màu vàng / khung vàng.<br>2. Chưa hoàn thành việc bốc đủ người đã hiện kết quả rồi, mất cả quả rắm khổng lồ. | • `chosen` vẫn bị `SpeechManager` gắn bong bóng thoại màu vàng (hoặc bật `WinnerNamePill` sớm) ở đầu lượt.<br>• `PelicanMode.run()` bị ngắt giữa chừng do `modeBudget` trong `engine.ts` quá ngắn hoặc do lỗi gọi hàm làm nhảy thẳng vào `finally` trước khi gắp đủ người và trước Pha 2 (đánh rắm). | • Khóa `sp.isSpeechBlocked = true` và `clearSpeechBubble()` cho toàn bộ `chosen` ngay từ `t = 0`; chỉ bật `WinnerNamePill` đúng frame mỏ Bồ Nông kẹp trúng từng người.<br>• Viết lại `PelicanMode.run()` bằng 3 pha `await` tự chứa 100% + tích hợp trực tiếp bộ phát âm thanh/đám mây Rắm Khổng Lồ và nâng `modeBudget` lên $\ge 22.000\text{ms}$. |
| **`4O-04`** | **Mode Tsunami**: Khi bóng chuẩn bị vỡ, nước cũng phải rút dần rồi; đợi đến gần hết, khi bong bóng cuối nổ rơi thì rút hẳn, rồi hiện kết quả. | • Hiện tại trong lúc bóng phình căng và lúc người đang rơi, mực nước giữ nguyên `1.0..0.92`, đợi người rơi xong hết mới bắt đầu rút nước trong `680ms` nên nhịp hơi tách rời. | • **Pha Bóng Chuẩn Bị Vỡ (`420ms`)**: Nước rút dần từ `1.00 -> 0.76`.<br>• **Pha Bóng Nổ & Người Rơi (`880ms`)**: Nước tiếp tục rút đều từ `0.76 -> 0.16`.<br>• **Khi Bóng Cuối Nổ & Rơi Khuất (`320ms`)**: Nước rút nốt từ `0.16 -> 0.0` (rút hẳn) rồi hiện kết quả ngay! |
| **`4O-05`** | **Mode Gắp Thú (`claw`)**:<br>1. Vẫn hơi nhanh, cho chậm tí nữa.<br>2. Chỉnh layer cái gắp ra sau người được gắp.<br>3. Kéo cái nào xong thì kéo hẳn qua cổng rồi tele ra vị trí khác, căn chỉnh cho hiện được hết tất cả các tên. | • Nhịp hạ càng/kéo lên vẫn còn nhanh; ngàm gắp vẽ đè trước mặt người.<br>• Các nhân vật đứng ở vị trí random dưới phố nên khi kéo thẳng lên tại chỗ sẽ bị chồng đè người và bảng tên lên nhau. | • Tăng thời gian mở cổng (`840ms`), hạ càng (`820ms`), kẹp (`320ms`), kéo lên (`1050ms`).<br>• Đặt `clawLayer` (`zIndex = 20`) nằm **SAU** `capturedVictimLayer` (`zIndex = 60`).<br>• **Kéo nhân vật chui hẳn qua Cổng Vào tại vị trí random $\rightarrow$ Tele sang Cổng Đích xếp thành Hàng Ngang Căn Chỉnh Đều (`x ∈ [195, 1725]`)** để hiện rõ 100% tất cả các tên! |
| **`4O-06`** | **Random Mode**: Loại bỏ icon ở cái random mode, cho đỡ AI slop. | • Nút chọn chế độ Random (`🎲 Bất ngờ` / `🎰 Ngẫu nhiên`) và banner quay random đang chèn emoji xúc xắc/máy xèng gây cảm giác AI slop. | • Xóa sạch toàn bộ emoji/icon ở chế độ Random Mode trên Bottom Bar, Presentation Bar, Top Bar, Settings và Surprise Banner; dùng typography thuần Việt sắc nét. |

---

## PHẦN 3: CODE MẪU SỬA LỖI & SÁNG TẠO CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4O-01`: Mode UFO — Đồng Bộ Tọa Độ Trục X & Trục Y Cho Phần Bệ Xoáy & Ký Hiệu Toán Học Đi Theo Người Lên Tận Đĩa Bay (`src/world/person-sprite.ts`, `src/modes/ufo/index.ts`)

```typescript
// 1. Trong src/world/person-sprite.ts — Thêm hàm lấy tọa độ bàn chân thực tế trên màn hình (Visual Foot Position):
/**
 * 4O-01: Trả về tọa độ (x, y) thực tế của bàn chân nhân vật sau khi đã tính cả
 * tọa độ container gốc (this.root.x, this.root.y) LẪN độ dời bay lơ lửng (this.built.root.y / this.floatOffsetY).
 * Dùng hàm này cho mọi hiệu ứng bệ đứng, vòng xoáy dưới chân và ký hiệu toán học TOKT!
 */
public getVisualFootPosition(): { x: number; y: number } {
  const rx = typeof this.root?.x === 'number' ? this.root.x : this.x;
  const ry = typeof this.root?.y === 'number' ? this.root.y : this.y;
  const innerOffsetX = typeof this.built?.root?.x === 'number' ? this.built.root.x : 0;
  const innerOffsetY =
    typeof this.built?.root?.y === 'number' && this.built.root.y !== 0
      ? this.built.root.y
      : this.floatOffsetY;

  return {
    x: rx + innerOffsetX,
    y: ry + innerOffsetY + 48,
  };
}
```

```typescript
// 2. Trong src/modes/ufo/index.ts — Cập nhật đồng bộ cả trục X và trục Y khi hút nhân vật & khi vẽ Bệ Xoáy / Ký hiệu Toán:
// Trong vòng lặp mỗi frame của Pha Hút Tuần Tự (Sequential Abduction Loop):
const activeVictimFXList: Array<{ x: number; footY: number; progress: number }> = [];
this.highlightGfx.clear();

for (let i = 0; i < chosenSprites.length; i++) {
  const victim = chosenSprites[i]!;
  const startR = abductStartRatio[i]!;
  const endR = abductEndRatio[i]!;

  // Trước khi đến lượt hút của người thứ i: CHƯA hiện tên và CHƯA vẽ bệ!
  if (phaseProgress < startR) {
    stage.hideWinnerNamePill(victim.id);
    continue;
  }

  const localAbductT = Math.min(1, (phaseProgress - startR) / Math.max(0.01, endR - startR));
  const easeInQuad = localAbductT * localAbductT;

  // Tọa độ xuất phát thực tế của nhân vật thứ i và tọa độ cửa hầm UFO:
  const startX = initialPositions[i]!.x;
  const startY = initialPositions[i]!.y;
  const targetX = ufoActor.hatchPoint().x;
  const targetY = ufoActor.hatchPoint().y - 24;

  // Nội suy đồng thời CẢ TRỤC X LẪN TRỤC Y từ mặt đất lên cửa hầm UFO:
  const currentX = startX + (targetX - startX) * localAbductT + Math.sin(elapsedSec * 9 + i) * 6 * (1 - localAbductT);
  const currentY = startY + (targetY - startY) * easeInQuad;

  // BẮT BUỘC cập nhật đồng bộ cả victim.x/y và victim.root.x/y, đồng thời đưa floatOffsetY về 0
  // để toàn bộ hệ tọa độ của nhân vật thống nhất 100% ở (currentX, currentY):
  victim.markCapturedByMode(true);
  victim.floatOffsetY = 0;
  if (victim.built?.root) {
    victim.built.root.y = 0;
  }
  victim.x = currentX;
  victim.y = currentY;
  victim.root.x = currentX;
  victim.root.y = currentY;

  // Thu nhỏ dần khi chui vào cửa bụng UFO (localAbductT từ 0.72 -> 1.0):
  if (localAbductT >= 0.72) {
    const shrink = Math.max(0, 1 - (localAbductT - 0.72) / 0.28);
    victim.root.scale.set(shrink, shrink);
  } else {
    victim.root.scale.set(1, 1);
  }

  // Lấy tọa độ chân thực tế (di chuyển chuẩn theo CẢ TRỤC X VÀ TRỤC Y cùng nhân vật!):
  const { x: actualFootX, y: actualFootY } = victim.getVisualFootPosition();

  if (localAbductT < 0.90) {
    // Vẽ bệ xoáy lượng tử dưới chân bay lên theo đúng (actualFootX, actualFootY):
    drawRickAndMortyVictimAbductionFX(
      this.highlightGfx,
      actualFootX,
      actualFootY,
      elapsedSec,
      i,
      localAbductT
    );

    // Đưa đúng (actualFootX, actualFootY) vào bộ vẽ Ký hiệu Toán học TOKT / Vòng xoáy trên Layer trước mặt người:
    activeVictimFXList.push({
      x: actualFootX,
      footY: actualFootY,
      progress: 1 - localAbductT * 0.5,
    });
  }

  // Hiển thị Bảng Tên khi đang bay lên và ẩn ngay khi chui vào cửa hầm (localAbductT >= 0.78):
  if (localAbductT < 0.78) {
    stage.showWinnerNamePill(victim);
    stage.syncWinnerNamePillPosition(victim);
  } else {
    stage.hideWinnerNamePill(victim.id);
  }
}

// Render Ký hiệu Toán học TOKT bám sát theo (actualFootX, actualFootY) của từng người đang bay lên:
this.victimToktOverlay.renderForActiveVictims(
  activeVictimFXList,
  elapsedSec,
  Boolean(ctx.config.toktMode)
);
stage.resolveWinnerPillCollisions();
```

---

### 3.2. Code mẫu `4O-02`: Sửa Lỗi Font Trên Banner `20/10` Ở Trên `TOKT` & Phóng To Chữ `O` Ở Đài `TOKT` (`src/world/tokt-monument.ts`)

```typescript
// 1. Trong class FloatingOct20CelebrationFX (src/world/tokt-monument.ts):
// XÓA BỎ ký tự Unicode '✿' bên trong chuỗi Text (nguyên nhân làm lỗi fallback font ở Ảnh 2 image_e5ad49.jpg)!
// Thay bằng chữ thuần 'MỪNG NGÀY 20/10' với font Baloo 2 ExtraBold và vẽ 2 bông hoa 5 cánh bằng Graphics Vector:

private buildFloating2010Elements(): void {
  this.container.removeChildren();
  this.floatingItems.length = 0;

  const bannerCluster = new Container();
  bannerCluster.position.set(0, -122);

  const g = this.ribbonGfx;
  g.clear();

  // Hai đuôi ruy-băng lụa hồng đào (#FF8FAB) hai bên:
  g.moveTo(-124, 4)
    .lineTo(-148, -6)
    .lineTo(-140, 8)
    .lineTo(-150, 18)
    .lineTo(-120, 14)
    .closePath()
    .fill({ color: 0xFF8FAB })
    .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

  g.moveTo(124, 4)
    .lineTo(148, -6)
    .lineTo(140, 8)
    .lineTo(150, 18)
    .lineTo(120, 14)
    .closePath()
    .fill({ color: 0xFF8FAB })
    .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });

  // Thân biển lụa uốn vòm mềm mại màu Kem Hồng (#FFF0EA):
  g.roundRect(-128, -17, 256, 34, 17)
    .fill({ color: 0xFFF0EA })
    .stroke({ color: 0x6B3A5B, width: 2.8 });
  g.roundRect(-123, -12.5, 246, 25, 12.5)
    .stroke({ color: 0xF72585, width: 1.8, alpha: 0.85 });

  // Vẽ 2 Bông Hoa 5 Cánh bằng Vector Graphics tại (-104, 0) và (+104, 0) (Thay cho ký tự Unicode ✿ gây lỗi font!):
  for (const flowerX of [-104, 104]) {
    for (let p = 0; p < 5; p++) {
      const angle = (p * Math.PI * 2) / 5 - Math.PI * 0.5;
      g.circle(flowerX + Math.cos(angle) * 4.2, Math.sin(angle) * 4.2, 3.6)
        .fill({ color: 0xFF8FAB })
        .stroke({ color: 0x6B3A5B, width: 1.4 });
    }
    g.circle(flowerX, 0, 2.8).fill({ color: 0xFFE082 }).stroke({ color: 0x6B3A5B, width: 1.2 });
  }
  bannerCluster.addChild(g);

  // Chữ thuần Tiếng Việt 'MỪNG NGÀY 20/10' (0 chứa ký tự lạ Unicode -> Chuẩn font Baloo 2 100%!):
  try {
    this.titleText = new Text({
      text: 'MỪNG NGÀY 20/10',
      style: {
        fontFamily: "'Baloo 2', 'Nunito', sans-serif",
        fontSize: 15.5,
        fontWeight: '800',
        padding: 6,
        fill: 0xF72585,
        stroke: { color: 0xFFF7F2, width: 3.2, join: 'round' },
      },
    });
    this.titleText.anchor.set(0.5, 0.5);
    this.titleText.position.set(0, -0.5);
    bannerCluster.addChild(this.titleText);

    // Đảm bảo đồng bộ lại font ngay khi Google Fonts tải xong:
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (this.titleText && !this.titleText.destroyed) {
          this.titleText.style.fontFamily = "'Baloo 2', 'Nunito', sans-serif";
          this.titleText.text = 'MỪNG NGÀY 20/10';
        }
      }).catch(() => {});
    }
  } catch {
    // headless fallback
  }

  this.container.addChild(bannerCluster);
  this.floatingItems.push({
    node: bannerCluster,
    baseX: 0,
    baseY: -122,
    phase: 0,
    speed: 2.2,
  });
  // ... giữ nguyên các biểu tượng hoa hồng, trái tim, hộp quà xung quanh ...
}
```

```typescript
// 2. Trong TOKTSignatureMonument.buildSoftPastelTOKTLetters() (src/world/tokt-monument.ts):
// PHÓNG TO CHỮ "O" LÊN MỘT CHÚT (Bán kính ngoài từ 21 -> 24.5px, đường kính 49px, lỗ trong 10.5px, trái tim tâm 1.25x):
// Đồng thời đặt baseLetterOX = -23, baseLetterOY = -39 để chữ O cân đối rực rỡ giữa T1 (-96) và K (+16):

private readonly baseLetterOX = -23;
private readonly baseLetterOY = -39;

private buildSoftPastelTOKTLetters(): void {
  this.lettersContainer.removeChildren();
  const stroke3D = { color: 0x6B3A5B, width: 2.6, join: 'round' as const, cap: 'round' as const };

  const drawExtrudedRect = (
    g: Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    frontColor: number,
    sideColor: number
  ) => {
    g.roundRect(x + 4, y + 4, w, h, 4).fill({ color: sideColor }).stroke(stroke3D);
    g.roundRect(x, y, w, h, 4).fill({ color: frontColor }).stroke(stroke3D);
  };

  // 1. Chữ T đầu tiên (dịch nhẹ sang trái 4px tại x = -96..-64 để nhường không gian cho chữ O to hơn):
  const letterT1 = new Graphics();
  drawExtrudedRect(letterT1, -96, -62, 32, 10, 0xFFF0EA, 0xFFB3C6);
  drawExtrudedRect(letterT1, -85, -54, 10, 38, 0xFFF0EA, 0xFFB3C6);

  // 2. Chữ O ở giữa — PHÓNG TO BÁN KÍNH NGOÀI LÊN 24.5px (Đường kính 49px, có optical overshoot chuẩn Typography!):
  this.letterOContainer.removeChildren();
  this.letterOContainer.position.set(this.baseLetterOX, this.baseLetterOY);
  const letterOGfx = new Graphics();
  const outerR = 24.5; // To hơn rõ rệt so với 21px cũ!
  const innerR = 10.5;

  // Khối 3D chữ O màu Tím Lavender dịu (#D8B4E2):
  letterOGfx.circle(4.5, 4.5, outerR).fill({ color: 0xD8B4E2 }).stroke(stroke3D);
  // Mặt trước chữ O màu Xanh Mint Kem dịu (#E8F8F5):
  letterOGfx.circle(0, 0, outerR).fill({ color: 0xE8F8F5 }).stroke(stroke3D);
  // Lòng trong chữ O màu Hồng Sương Mai (#FFE5EC):
  letterOGfx.circle(0, 0, innerR).fill({ color: 0xFFE5EC }).stroke(stroke3D);

  // Trái tim nhỏ hồng phấn dịu ở tâm chữ O (phóng to tương ứng 1.25x):
  letterOGfx
    .moveTo(0, 4.5)
    .bezierCurveTo(-6.2, -0.6, -6.8, -5.6, -3.1, -5.6)
    .bezierCurveTo(-1.2, -5.6, 0, -3.8, 0, -2.5)
    .bezierCurveTo(0, -3.8, 1.2, -5.6, 3.1, -5.6)
    .bezierCurveTo(6.8, -5.6, 6.2, -0.6, 0, 4.5)
    .fill({ color: 0xFF8FAB });
  this.letterOContainer.addChild(letterOGfx);

  // 3. Chữ K (x từ +16 đến +49) & 4. Chữ T2 (x từ +64 đến +96) giữ chuẩn khối 3D sắc nét:
  // ...
}
```

---

### 3.3. Code mẫu `4O-03`: Mode Bồ Nông (`pelican`) — Xóa Tận Gốc Bug Hiện Thoại Vàng / Khung Vàng Sớm & Đảm Bảo Chạy Trọn Vẹn 100% Quá Trình Bốc Đủ Người + Đánh Quả Rắm Khổng Lồ Rồi Mới Kết Thúc (`src/modes/pelican/index.ts`, `src/core/engine.ts`)

```typescript
// 1. Trong src/core/engine.ts — Đảm bảo Engine KHÔNG BAO GIỜ cắt ngang Mode Bồ Nông hay Máy Gắp bằng timeout ngắn:
// Tìm nơi tính `modeBudget` hoặc timeout trong `engine.ts` và nâng lên tối thiểu:
const expectedMs = typeof mode.expectedDurationMs === 'function'
  ? mode.expectedDurationMs(chosen.length, config)
  : 12000;
const modeBudgetMs = Math.max(22000, expectedMs + 8000);
```

```typescript
// 2. Trong src/modes/pelican/index.ts — BẢN CÀI ĐẶT TỰ CHỨA HOÀN CHỈNH (SELF-CONTAINED 3-PHASE PELICAN MODE):
// Cam kết:
// [A] Khi bắt đầu lượt bốc: Xóa sạch mọi WinnerNamePill VÀ khóa `isSpeechBlocked = true` + xóa thoại của toàn bộ `chosen`
//     để KHÔNG BAO GIỜ có chuyện người chuẩn bị được chọn hiện thoại màu vàng hay khung vàng trước khi bị gắp!
// [B] Chạy tuần tự đủ 3 Pha bằng `await runPelicanPhase(...)` độc lập, không phụ thuộc Timeline cũ,
//     bắt buộc gắp đủ 100% số người được chọn lên trời, sau đó Bồ Nông bay ra giữa rặn đỏ mặt và ĐÁNH QUẢ RẮM KHỔNG LỒ
//     (kèm âm thanh WebAudio trực tiếp + đám mây độc khổng lồ), thổi tất cả rơi hết khỏi màn hình rồi mới kết thúc!

function playGuaranteedPelicanFartBlastSfx(): void {
  try {
    soundEffects.playCartoonFartBlast?.();
  } catch {
    // ignore
  }
  // Dự phòng phát trực tiếp bằng WebAudio để 100% luôn nghe thấy tiếng Rắm Sấm Sét hài hước:
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.68);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(32, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(540, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
    gain.gain.setValueAtTime(0.14, now + 0.48);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.74);
    lfo.stop(now + 0.74);
    setTimeout(() => ctx.close().catch(() => {}), 900);
  } catch {
    // ignore headless
  }
}

// Bên trong PelicanMode.run(ctx):
// BƯỚC 0: CHỐNG LỘ KẾT QUẢ TUYỆT ĐỐI (Không khung vàng, không thoại vàng trên đầu người sắp được chọn!):
stage.clearAllWinnerNamePills();
for (const sp of allSprites) {
  stage.hideWinnerNamePill(sp.id);
  sp.nameBubble?.setHighlightedWinnerStyle?.(false);
}
for (const victim of chosenSprites) {
  // CHẶN ĐỨNG 100% việc SpeechManager gắn bong bóng thoại màu vàng lên đầu người chuẩn bị được chọn!
  victim.isSpeechBlocked = true;
  victim.clearSpeechBubble?.();
  speech.clearForActor?.(victim.id);
  stage.hideWinnerNamePill(victim.id);
  victim.nameBubble.visible = true;
  victim.nameBubble.alpha = 1;
}

// Chỉ cho tối đa 2 người KHÔNG NẰM TRONG CHOSEN (bystanders) phát thoại hoảng loạn:
const bystanders = allSprites.filter((s) => !chosenIds.has(s.id));
if (captionsEnabled(ctx.config) && bystanders.length > 0) {
  speech.say(bystanders[0]!.id, 'Á con bồ nông khổng lồ bay tới kìa!', { owner: 'pelican', ttl: 1800 });
}

// Sắp xếp các mục tiêu theo thứ tự từ trái sang phải để Bồ Nông bay lượn gắp lần lượt từng người:
const slots = buildPelicanSequentialSlots(chosenSprites, stage.bounds);

// Chia khoảng thời gian gắp từng người rõ ràng:
// Mỗi người có 650ms để Bồ Nông bay tới mổ và 480ms để bay vút lên điểm lơ lửng (hoverX, hoverY):
const perVictimSnatchGapMs = Math.round(680 * dramaFactor);
const tossFlightDurMs = Math.round(520 * dramaFactor);
const holdAfterLastTossMs = Math.round(500 * dramaFactor);
const durPhase1Ms =
  Math.max(1, slots.length - 1) * perVictimSnatchGapMs + tossFlightDurMs + holdAfterLastTossMs + 400;
const durPhase2Ms = Math.round(1600 * dramaFactor); // Rặn đỏ mặt (500ms) + Nổ Quả Rắm Khổng Lồ (1100ms)
const durPhase3Ms = Math.round(1250 * dramaFactor); // Rơi tự do khỏi đáy màn hình

// --- PHA 1: BỒ NÔNG BAY ĐẾN GẮP ĐỦ TỪNG NGƯỜI MỘT & HẤT LÊN TRỜI LƠ LỬNG ---
await runPelicanPhase(durPhase1Ms, (elapsedMs, elapsedSec) => {
  midAirWindRingGfx.clear();

  // Xác định người tiếp theo Bồ Nông đang lao tới gắp:
  let currentTargetSlot = slots[slots.length - 1]!;
  for (let i = 0; i < slots.length; i++) {
    const snatchTimeMs = 250 + i * perVictimSnatchGapMs;
    if (elapsedMs < snatchTimeMs + 80) {
      currentTargetSlot = slots[i]!;
      break;
    }
  }

  if (currentTargetSlot && !currentTargetSlot.snatched) {
    // Cập nhật tọa độ thực tế của mục tiêu chưa bị gắp:
    currentTargetSlot.originX = currentTargetSlot.victim.root.x;
    currentTargetSlot.originY = currentTargetSlot.victim.root.y;
  }

  const targetPelicanX = currentTargetSlot ? currentTargetSlot.originX - 45 : 960;
  const targetPelicanY = currentTargetSlot ? currentTargetSlot.originY - 38 : 240;
  pelicanActor.smoothFlyTowards(targetPelicanX, targetPelicanY, 0.18);

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const snatchTimeMs = 250 + i * perVictimSnatchGapMs;

    // CHƯA ĐẾN LƯỢT GẮP NGƯỜI THỨ i -> Giữ nguyên khung tên trắng nhỏ dưới đất, TUYỆT ĐỐI KHÔNG HIỆN KHUNG VÀNG!
    if (elapsedMs < snatchTimeMs) {
      continue;
    }

    // ĐÚNG KHOẢNH KHẮC BỒ NÔNG CHẠM VÀO GẮP NGƯỜI THỨ i:
    if (!slot.snatched) {
      slot.snatched = true;
      slot.originX = slot.victim.root.x;
      slot.originY = slot.victim.root.y;

      // Khóa chặt trạng thái bị bắt để không bao giờ chạy bộ lại dưới đất:
      slot.victim.markCapturedByMode(true);
      slot.victim.floatOffsetY = 0;
      if (slot.victim.built?.root) slot.victim.built.root.y = 0;
      slot.victim.setPose('flail', { lock: true, force: true });

      // ĐÚNG LÚC NÀY MỚI HIỆN KHUNG TÊN VÀNG-HỒNG CỦA NGƯỜI THỨ i:
      slot.victim.revealAsCapturedWinner();
      stage.showWinnerNamePill(slot.victim);

      pelicanActor.triggerSnatchAndTossPulse?.();
      audio.play('claw_grip');
    }

    const timeSinceSnatch = elapsedMs - snatchTimeMs;
    const tossT = Math.min(1, Math.max(0, timeSinceSnatch / tossFlightDurMs));
    const easeOut = 1 - Math.pow(1 - tossT, 3);
    const arcY = Math.sin(tossT * Math.PI) * -105;
    const bobY = tossT >= 1 ? Math.sin(elapsedSec * 5.2 + i) * 8 : 0;
    const bobX = tossT >= 1 ? Math.cos(elapsedSec * 3.8 + i) * 5 : 0;

    const curX = slot.originX + (slot.hoverX - slot.originX) * easeOut + bobX;
    const curY = slot.originY + (slot.hoverY - slot.originY) * easeOut + arcY + bobY;

    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    slot.victim.root.rotation = Math.sin(elapsedSec * 8 + i) * 0.18;

    midAirWindRingGfx
      .ellipse(curX, curY + 48, 28, 9)
      .stroke({ color: 0x98E4D6, width: 2.6, alpha: 0.8 });

    stage.syncWinnerNamePillPosition(slot.victim);
  }
  stage.resolveWinnerPillCollisions();
});

// Chốt chặn bảo hiểm cuối Pha 1: Đảm bảo 100% số người trong `slots` đều đã bị gắp và hiện đủ tên trên trời!
for (const slot of slots) {
  if (!slot.snatched) {
    slot.snatched = true;
    slot.victim.markCapturedByMode(true);
    slot.victim.revealAsCapturedWinner();
    stage.showWinnerNamePill(slot.victim);
  }
  slot.victim.x = slot.hoverX;
  slot.victim.y = slot.hoverY;
  slot.victim.root.x = slot.hoverX;
  slot.victim.root.y = slot.hoverY;
  stage.syncWinnerNamePillPosition(slot.victim);
}
stage.resolveWinnerPillCollisions();

// --- PHA 2: BỒ NÔNG BAY LÊN ĐỈNH MÀN HÌNH, QUAY MÔNG RẶN ĐỎ MẶT & ĐÁNH QUẢ RẮM KHỔNG LỒ (1600ms) ---
let megaFartFired = false;
await runPelicanPhase(durPhase2Ms, (elapsedMs, elapsedSec) => {
  const p = Math.min(1, elapsedMs / durPhase2Ms);
  midAirWindRingGfx.clear();
  fartCloudGfx.clear();

  // Giữ toàn bộ N người đang lơ lửng trên không trung:
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const curX = slot.hoverX + Math.cos(elapsedSec * 4 + i) * 5;
    const curY = slot.hoverY + Math.sin(elapsedSec * 5.5 + i) * 8;
    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    midAirWindRingGfx.ellipse(curX, curY + 48, 28, 9).stroke({ color: 0x98E4D6, width: 2.6, alpha: 0.75 });
    stage.syncWinnerNamePillPosition(slot.victim);
  }
  stage.resolveWinnerPillCollisions();

  // Bồ Nông bay ra chính giữa phía trên đội hình (960, 155):
  pelicanActor.smoothFlyTowards(960, 155, 0.25);

  if (p < 0.30) {
    // Rặn đỏ mặt lấy đà (Anticipation Squash):
    const charge = p / 0.30;
    pelicanActor.root.scale.set(1 + charge * 0.25, 1 - charge * 0.20);
    pelicanActor.root.rotation = Math.sin(charge * Math.PI * 12) * 0.09;
  } else {
    // BÙM! ĐÁNH QUẢ RẮM KHỔNG LỒ!
    if (!megaFartFired) {
      megaFartFired = true;
      playGuaranteedPelicanFartBlastSfx();
      stage.camera?.shake?.(8, 380);
    }
    const blastP = (p - 0.30) / 0.70; // 0 -> 1
    pelicanActor.root.scale.set(0.86 + 0.14 * blastP, 1.16 - 0.16 * blastP);
    pelicanActor.root.rotation = 0;

    // Vẽ Đám Mây Rắm Khổng Lồ (12 múi mây độc xanh-vàng-tím + 3 vòng sóng xung kích):
    drawPelicanCartoonFartBlast(
      fartCloudGfx,
      pelicanActor.root.x - 30,
      pelicanActor.root.y + 18,
      blastP * 0.88
    );
  }
});

// --- PHA 3: TRÚNG KHÍ ĐỘC QUẢ RẮM, TẤT CẢ RƠI TỰ DO XUYÊN QUA ĐÁY MÀN HÌNH (1250ms) ---
const offscreenDropY = stage.bounds.yMax + 250;
await runPelicanPhase(durPhase3Ms, (elapsedMs) => {
  const p = Math.min(1, elapsedMs / durPhase3Ms);
  midAirWindRingGfx.clear();
  fartCloudGfx.clear();

  drawPelicanCartoonFartBlast(
    fartCloudGfx,
    pelicanActor.root.x - 30,
    pelicanActor.root.y + 18,
    Math.min(0.99, 0.88 + p * 0.11)
  );

  const fallAccel = p * p;
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const curX = slot.hoverX + Math.sin(p * Math.PI * 3 + i) * 20;
    const curY = slot.hoverY + (offscreenDropY - slot.hoverY) * fallAccel;

    slot.victim.x = curX;
    slot.victim.y = curY;
    slot.victim.root.x = curX;
    slot.victim.root.y = curY;
    slot.victim.root.rotation += 0.18 * (i % 2 === 0 ? 1 : -1);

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

### 3.4. Code mẫu `4O-04`: Mode Tsunami — Nước Rút Dần Ngay Từ Khi Bong Bóng Chuẩn Bị Vỡ, Khi Bong Bóng Cuối Nổ Rơi Xuống Thì Nước Rút Hẳn Rồi Hiện Kết Quả (`src/modes/tsunami/index.ts`)

```typescript
// Trong src/modes/tsunami/index.ts — Thay thế pha nổ bóng & rút nước cuối hàm run():

// GIAI ĐOẠN 1: Khi các quả bong bóng phình căng chuẩn bị vỡ (420ms) -> NƯỚC ĐÃ BẮT ĐẦU RÚT DẦN (1.00 -> 0.76)!
await this.runTimelineStep(420, (p) => {
  // Mặt nước bắt đầu hạ dần từ 1.00 xuống 0.76 ngay khi bóng chuẩn bị nổ:
  backdrop.setWaterLevel(1.0 - p * 0.24);

  for (const item of capturedBubbles) {
    const swell = 1 + 0.36 * p;
    const shakeX = Math.sin(p * Math.PI * 14) * 5.5 * p;
    item.bubble.setShellTransform(item.hoverX + shakeX, item.hoverY, swell);
    item.bubble.setWarningStroke(true);
    stage.syncWinnerNamePillPosition(item.victim);
  }
  stage.resolveWinnerPillCollisions();
});

// GIAI ĐOẠN 2: Bong bóng nổ (lệch pha nhẹ đến quả bóng cuối cùng) & Người rơi xuống trong lúc Nước Tiếp Tục Rút Đến Gần Hết (880ms):
const totalBubbles = capturedBubbles.length;
const offscreenDropY = stage.bounds.yMax + 220;

for (const item of capturedBubbles) {
  (item as any).__popped = false;
}

await this.runTimelineStep(880, (p) => {
  // Nước rút mượt mà từ 0.76 xuống 0.16 (gần hết) trong suốt quá trình các bóng nổ và rơi:
  backdrop.setWaterLevel(0.76 - p * 0.60);
  fxLayer.clear();

  for (let i = 0; i < totalBubbles; i++) {
    const item = capturedBubbles[i]!;
    // Quả bóng đầu nổ tại p = 0, quả bóng cuối nổ tại p = 0.26:
    const popStartP = totalBubbles <= 1 ? 0 : (i / (totalBubbles - 1)) * 0.26;

    if (p < popStartP) {
      // Quả bóng thứ i đang căng hết cỡ chờ nổ:
      const shakeX = Math.sin(p * Math.PI * 24 + i) * 6;
      item.bubble.setShellTransform(item.hoverX + shakeX, item.hoverY, 1.36);
      stage.syncWinnerNamePillPosition(item.victim);
      continue;
    }

    if (!(item as any).__popped) {
      (item as any).__popped = true;
      item.bubble.hideBubbleShellImmediately();
      item.victim.setPose('flail', { lock: true, force: true });
      audio.play('bubble_pop');
      if (i === 0 || i === totalBubbles - 1) {
        stage.camera?.shake?.(4.5, 160);
      }
    }

    const localFallP = Math.min(1, (p - popStartP) / Math.max(0.01, 1 - popStartP));
    const fallCurve = localFallP * localFallP;

    // Vẽ vòng nổ Anime FX xung quanh tâm quả bóng vừa vỡ:
    if (localFallP < 0.55) {
      const burstU = localFallP / 0.55;
      drawBubbleBurstShockwaveAndDrops(fxLayer, item.hoverX, item.hoverY, burstU, i);
    }

    // Nhân vật rơi thẳng từ trên cao xuyên qua làn nước đang rút:
    const curY = item.hoverY + (offscreenDropY - item.hoverY) * fallCurve;
    item.victim.x = item.hoverX;
    item.victim.y = curY;
    item.victim.root.x = item.hoverX;
    item.victim.root.y = curY;
    item.victim.root.rotation = Math.sin(localFallP * Math.PI * 5 + i) * 0.34;

    if (curY >= stage.bounds.yMax + 45) {
      item.victim.root.visible = false;
      stage.hideWinnerNamePill(item.victim.id);
    } else {
      stage.syncWinnerNamePillPosition(item.victim);
    }
  }
  stage.resolveWinnerPillCollisions();
});

// GIAI ĐOẠN 3: Khi bong bóng cuối cùng đã nổ và rơi khuất -> Nước rút hẳn từ 0.16 về 0.0 (300ms) rồi hiện kết quả ngay!
await this.runTimelineStep(300, (p) => {
  backdrop.setWaterLevel(0.16 * (1 - p));
});
backdrop.setWaterLevel(0);
```

---

### 3.5. Code mẫu `4O-05`: Mode Gắp Thú (`claw`) — Cho Chậm Thêm, Chỉnh Layer Cái Gắp Ra Sau Người Được Gắp & Kéo Hẳn Qua Cổng Rồi Tele Ra Hàng Ngang Căn Chỉnh Để Hiện Đủ Tất Cả Các Tên (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts`)

```typescript
// 1. Tính toán vị trí Hàng Ngang Căn Chỉnh Đều (Showcase Lineup Slots) sau khi Tele qua cổng
//    để TẤT CẢ CÁC TÊN đều hiện trọn vẹn 100%, không bao giờ đè lên nhau!
export function computeClawTeleportShowcaseSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { showcaseX: number; showcaseY: number; exitPortalY: number } {
  const safeLeft = stageBounds.xMin + 195;
  const safeRight = stageBounds.xMax - 195;
  const usableW = safeRight - safeLeft; // 1530px

  // Tối đa 5 người trên 1 hàng ngang (khoảng cách ngang >= 310px -> đủ rộng cho mọi WinnerNamePill!):
  const maxCols = 5;
  const totalRows = Math.ceil(total / maxCols);
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(335, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  let startX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowW * 0.5;

  // So le tổ ong giữa hàng chẵn và hàng lẻ khi có >= 2 hàng:
  if (totalRows >= 2 && itemsInRow === maxCols) {
    startX += row % 2 === 0 ? -26 : 26;
  }

  const showcaseX = itemsInRow === 1 ? 960 : startX + col * spacingX;
  const baseTopY = totalRows <= 1 ? 300 : totalRows === 2 ? 245 : 210;
  const rowGapY = totalRows <= 2 ? 165 : 140;
  const showcaseY = baseTopY + row * rowGapY;
  const exitPortalY = showcaseY - 62;

  return { showcaseX, showcaseY, exitPortalY };
}
```

```typescript
// 2. Trong src/modes/claw/index.ts — Timeline chậm rãi hơn, Càng Gắp ở Layer SAU người được gắp,
//    và Kéo hẳn qua Cổng Vào (tại vị trí random) rồi Tele sang Cổng Đích (tại vị trí căn chỉnh hàng ngang):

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
  clawLiftDurMs: number;      // Kéo thẳng lên chui hẳn qua Cổng Vào
  teleportShowcaseDurMs: number; // Tele sang Cổng Đích ở vị trí căn chỉnh & hiện rõ tên
  totalSequenceMs: number;
} {
  // Nhịp độ chậm rãi hơn để người xem thưởng thức rõ từng cú gắp & dịch chuyển:
  const staggerBetweenPortalsMs =
    total <= 1
      ? 0
      : Math.round(Math.max(880, Math.min(1180, Math.round(4400 / (total - 1)))) * dramaFactor);

  const portalOpenDurMs = Math.round(840 * dramaFactor);       // Mở cổng (tăng từ 720ms -> 840ms)
  const clawDropDurMs = Math.round(820 * dramaFactor);         // Phóng càng xuống (tăng từ 680ms -> 820ms)
  const gripHoldDurMs = Math.round(320 * dramaFactor);         // Kẹp giữ mục tiêu dưới đất (tăng từ 240ms -> 320ms)
  const clawLiftDurMs = Math.round(1060 * dramaFactor);        // Kéo mục tiêu chui hẳn qua Cổng Vào (tăng lên 1060ms)
  const teleportShowcaseDurMs = Math.round(560 * dramaFactor); // Tele ra Cổng Đích hàng ngang căn chỉnh (560ms)

  const portalOpenStartMs = index * staggerBetweenPortalsMs;
  const clawDropStartMs = portalOpenStartMs + Math.round(portalOpenDurMs * 0.76);
  const singleSlotTotalMs =
    Math.round(portalOpenDurMs * 0.76) +
    clawDropDurMs +
    gripHoldDurMs +
    clawLiftDurMs +
    teleportShowcaseDurMs;
  const totalSequenceMs =
    (total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs + Math.round(950 * dramaFactor);

  return {
    portalOpenStartMs,
    portalOpenDurMs,
    clawDropStartMs,
    clawDropDurMs,
    gripHoldDurMs,
    clawLiftDurMs,
    teleportShowcaseDurMs,
    totalSequenceMs,
  };
}
```

```typescript
// 3. Thứ tự Layer & Logic "Kéo Qua Cổng Vào -> Tele Ra Cổng Đích Căn Chỉnh" trong ClawMode.run() (src/modes/claw/index.ts):

// A. Khởi tạo 2 Layer tách biệt trong ctx.container để CÁI GẮP LUÔN NẰM SAU NGƯỜI ĐƯỢC GẮP:
ctx.container.sortableChildren = true;
const clawAndPortalBackLayer = new Container();
clawAndPortalBackLayer.label = 'clawAndPortalBackLayer';
clawAndPortalBackLayer.zIndex = 20; // LAYER PHÍA SAU: Chứa Cổng Hư Không, Dây Cáp và Cái Gắp!

const capturedVictimsFrontLayer = new Container();
capturedVictimsFrontLayer.label = 'capturedVictimsFrontLayer';
capturedVictimsFrontLayer.zIndex = 60; // LAYER PHÍA TRƯỚC: Chứa Người Được Gắp (Nằm đè lên trước cái gắp!)

ctx.container.addChild(clawAndPortalBackLayer, capturedVictimsFrontLayer);
ctx.container.sortChildren();

// Đồng thời bên trong PortalClawActor (src/modes/claw/portal-claw-actor.ts):
// Đảm bảo clawContainer / jawsGraphics có zIndex = 15..25 thấp hơn victimContainer (zIndex = 60)!

// B. Chu kỳ của mỗi slot[i] trong ClawMode.run():
// - Khi bắt đầu kẹp trúng người thứ i (`!slot.attached`):
//   1. Gọi `slot.victim.markCapturedByMode(true)` và `slot.victim.revealAsCapturedWinner()`.
//   2. Chuyển `slot.victim.root` sang `capturedVictimsFrontLayer` (`zIndex = 60`) để CÁI GẮP NẰM PHÍA SAU LƯNG NGƯỜI ĐƯỢC GẮP!
//   3. Bật `stage.showWinnerNamePill(slot.victim)`.
//
// - Trong pha Kéo Lên Qua Cổng Vào (`liftProgress` từ 0 -> 1 trong `clawLiftDurMs = 1060ms`):
//   + Nhân vật thứ i được kéo từ `(slot.originX, slot.originY)` thẳng lên tâm Cổng Vào `(slot.originX, slot.entrancePortalY = 250)`.
//   + Khi `liftProgress` đi từ `0.75 -> 1.0` (chui qua Cổng Vào):
//     - Thu nhỏ `slot.victim.root.scale` từ `1.0 -> 0.05` (chui tọt qua cổng hư không!).
//     - Cổng Vào (`entrancePortal`) tại `slot.originX` thu nhỏ khép lại (`openScale = 1 - (liftProgress - 0.75) / 0.25`).
//
// - Ngay khi `liftProgress >= 1.0` -> BƯỚC SANG PHA TELE RA VỊ TRÍ CĂN CHỈNH (`teleportProgress` từ 0 -> 1 trong `560ms`):
//   + Mở **Cổng Đích (`exitShowcasePortal`)** tại `(slot.showcaseX, slot.exitPortalY)`.
//   + Dịch chuyển tức thời (`Tele`) `slot.victim` và `slot.clawActor` sang tọa độ đã căn chỉnh `(slot.showcaseX, slot.showcaseY)`!
//   + Phóng mượt `slot.victim.root.scale` từ `0.05 -> 1.0` bước ra từ Cổng Đích, treo lơ lửng ngay ngắn phía trước Càng Gắp tại `(slot.showcaseX, slot.showcaseY)`.
//   + Cập nhật `stage.syncWinnerNamePillPosition(slot.victim)` và gọi `stage.resolveWinnerPillCollisions()`
//     -> Toàn bộ N người đã được tele ra hàng ngang thẳng tắp, HIỆN ĐỦ 100% TẤT CẢ CÁC TÊN không đè lên nhau!
```

---

### 3.6. Code mẫu `4O-06`: Loại Bỏ Icon Ở Chế Độ Random Mode (`Bất ngờ` / `Ngẫu nhiên`) Cho Đỡ AI Slop (`src/ui/overlay.ts`, `src/ui/settings-modal.ts`)

```typescript
// Trong src/ui/overlay.ts & src/ui/settings-modal.ts:
// 1. Kiểm tra hàm lấy nhãn hiển thị của chế độ bốc (Mode Label) và danh sách选项 trong Dropdown:
// XÓA SẠCH các icon/emoji AI slop như '🎲', '🎰', '✨', '🔀', '❓' ở chế độ Random / Bất ngờ!

export function getCleanModeDisplayName(modeId: string): string {
  switch (modeId) {
    case 'surprise':
    case 'random':
      return 'Ngẫu nhiên'; // HOẶC 'Bất ngờ' — TUYỆT ĐỐI KHÔNG gắn icon '🎲' hay '✨'!
    case 'ufo':
      return 'Đĩa Bay UFO';
    case 'claw':
      return 'Máy Gắp Hư Không';
    case 'tsunami':
      return 'Sóng Thần Bong Bóng';
    case 'pelican':
      return 'Bồ Nông Pháo Cối';
    case 'aura-dog':
      return 'Cụ Chó Đắc Đạo';
    default:
      return modeId;
  }
}

// 2. Trong Banner / Popup quay chọn chế độ ngẫu nhiên (Surprise Mode Roulette Banner trong src/ui/overlay.ts):
// Xóa bỏ thẻ <span class="surprise-icon">🎲</span> hoặc mọi emoji trang trí thừa;
// chỉ hiển thị chữ thuần Việt sắc nét: "Đang chọn chế độ: [Tên Chế Độ]" trên nền thẻ Cartoon Pill chuẩn DESIGN.md!
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4O.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.O MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4O.md` | Đặc tả gốc: `docs/phases/PHASE_4O_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4O-01** | Mode UFO (`ufo`): Sửa lỗi phần Bệ xoáy & Ký hiệu toán học bao quanh người chỉ di chuyển theo trục `X` dưới đất mà không bay lên theo trục `Y` cùng người (`getVisualFootPosition()` đồng bộ cả `X` và `Y`) | `animate`, `review-animations` | [ ] | `modes/ufo/index.ts`, `person-sprite.ts` | Khi UFO hút người bay lên cao, cả bệ xoáy và ký hiệu toán đều bay lên theo chân người trên cả trục X và Y |
| **4O-02** | Banner `20/10` & Đài `TOKT`: Xóa ký tự Unicode `✿` gây lỗi fallback font trên Banner `20/10` (thay bằng hoa 5 cánh vẽ bằng `Graphics` vector + chữ `Baloo 2` chuẩn) & Phóng to chữ **`O`** ở `TOKT` lên `r = 24.5px` | `design-taste-frontend`, `impeccable` | [ ] | `tokt-monument.ts`, `neu-backdrop.ts` | Banner `MỪNG NGÀY 20/10` hiển thị đúng font tròn đẹp 100%; chữ `O` ở `TOKT` to tròn cân đối |
| **4O-03** | Mode Bồ Nông (`pelican`): Chặn đứng bug người sắp được chọn hiện thoại vàng / khung vàng sớm (`isSpeechBlocked = true`, xóa thoại đầu lượt) + Viết lại 3 pha `await` tự chứa đảm bảo gắp đủ 100% người, nổ Quả Rắm Khổng Lồ rồi mới kết thúc & nâng `modeBudget` | `animate`, `improve-animations`, `break-ui` | [ ] | `modes/pelican/index.ts`, `engine.ts`, `speech-manager.ts` | Không ai hiện thoại/khung vàng trước khi bị gắp; bồ nông gắp đủ hết người, đánh rắm mây độc khổng lồ làm tất cả rơi khỏi màn rồi mới hiện kết quả |
| **4O-04** | Mode Tsunami (`tsunami`): Khi bóng chuẩn bị vỡ nước bắt đầu rút dần (`1.0 -> 0.76`), trong lúc bóng nổ và người rơi nước rút đến gần hết (`0.76 -> 0.16`), khi bóng cuối nổ rơi khuất thì nước rút hẳn (`0.0`) rồi hiện kết quả | `animate`, `improve-animations` | [ ] | `modes/tsunami/index.ts` | Nước rút dần từ lúc bóng chuẩn bị vỡ và cạn hẳn ngay khi quả bóng cuối nổ rơi xong |
| **4O-05** | Mode Gắp Thú (`claw`): Giảm tốc độ chậm thêm chút nữa + Đưa Layer cái gắp ra SAU người được gắp (`zIndex 20 < 60`) + Kéo người nào xong thì kéo hẳn qua Cổng Vào rồi Tele ra Cổng Đích xếp hàng ngang căn chỉnh hiện đủ 100% các tên | `design-taste-frontend`, `animate`, `emil-design-eng` | [ ] | `modes/claw/index.ts`, `portal-claw-actor.ts` | Nhịp gắp khoan thai; cái gắp nằm sau lưng người; kéo chui qua cổng rồi tele ra vị trí hàng ngang hiện rõ hết tất cả các tên không đè nhau |
| **4O-06** | Random Mode UI: Loại bỏ toàn bộ icon/emoji (`🎲`, `🎰`, `✨`...) ở chế độ Random Mode (`Ngẫu nhiên` / `Bất ngờ`) trên các thanh điều khiển, dropdown và banner để chống AI slop | `design-taste-frontend`, `impeccable`, `emil-design-eng` | [ ] | `overlay.ts`, `settings-modal.ts`, `index.css` | Random mode sạch bóng icon/emoji AI slop, đồng bộ phong cách Typography thuần Việt |
| **4O-07** | Viết bộ Unit Test kiểm định toàn diện Phase 4.O (`test/phase4o-fixes-and-creative.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4o-fixes-and-creative.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
