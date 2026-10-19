# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.P MASTER (6 HẠNG MỤC SỬA LỖI TRIỆT ĐỂ & SÁNG TẠO: ĐỒNG BỘ FONT TOÀN CỤC + SỬA DỨT ĐIỂM LỖI FONT RUY BĂNG 20/10, MODE GẮP THÚ TĂNG DELAY GIỮA CÁC LẦN GẮP & ĐỢI TẤT CẢ VÀO ĐÚNG VỊ TRÍ CĂN CHỈNH MỚI KẾT THÚC, MODE UFO TĂNG DELAY GIỮA CÁC LẦN HÚT, LỤC TÌM & XÓA SẠCH MỌI GIỚI HẠN THỜI GIAN LÀM MODE BỒ NÔNG KẾT THÚC SỚM TRƯỚC KHI BỐC XONG & ĐÁNH RẮM, PHÓNG TO CHỮ THOẠI CON BÒ LÁI UFO TƯƠNG THÍCH MỤC CUSTOM)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4P_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4P.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4P.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.P MASTER (6 HẠNG MỤC SỬA DỨT ĐIỂM LỖI FONT RUY BĂNG 20/10, DELAY GẮP THÚ & ĐỢI ĐỦ ĐỘI HÌNH CĂN CHỈNH, DELAY HÚT UFO, DIỆT TẬN GỐC GIỚI HẠN THỜI GIAN LÀM MODE BỒ NÔNG END SỚM & PHÓNG TO CHỮ CON BÒ LÁI UFO TƯƠNG THÍCH CUSTOM — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4P_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4P.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4P.md` với bảng 6 hạng mục (`4P-01` đến `4P-06`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4P_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4P.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4P_SPEC_AND_PROMPT.md` cho cả 6 hạng mục:**
>    * **`4P-01` (`src/world/style/font-sync.ts` [MỚI], `src/world/tokt-monument.ts`, `src/world/neu-backdrop.ts`, `src/world/props.ts`, `index.html` — Đồng bộ Font toàn cục & Sửa dứt điểm 100% lỗi font trên Ruy băng `20/10` ở trên `TOKT` và Hội trường A [Ảnh `image_e71a3f.jpg`]):**
>      + **Chẩn đoán tại sao sửa rồi mà chữ `"MỪNG NGÀY 20/10"` trên ruy băng vẫn lỗi font ở chữ `Ừ` (`image_e71a3f.jpg`)**:
>        1. **Lỗi 1 — Yêu cầu `fontWeight: '900'` trên font `'Baloo 2'`**: Google Font `'Baloo 2'` chỉ hỗ trợ dải weight từ `400` đến `800` (KHÔNG CÓ weight `900`!). Khi `FloatingOct20CelebrationFX` đặt `fontWeight: '900'` (hoặc khi trình duyệt chưa nạp xong bộ glyph tiếng Việt mở rộng của `Nunito`), Canvas 2D của Windows lập tức fallback riêng ký tự tiếng Việt có dấu phức hợp (`Ừ`, `Ầ`, `Ặ`) sang font có chân mặc định (`Times New Roman` / `MS Sans Serif`), làm chữ `Ừ` trong `"MỪNG NGÀY 20/10"` bị mảnh, lệch phông và vỡ nét như trong ảnh chụp `image_e71a3f.jpg`!
>        2. **Lỗi 2 — Chuỗi Unicode tổ hợp (NFD) vs dựng sẵn (NFC) & Khởi tạo `PIXI.Text` trước khi `document.fonts.ready` hoàn tất**: Nếu chuỗi chứa ký tự tổ hợp hoặc được vẽ lên texture của PixiJS ngay lúc trang mới mở (khi font web chưa tải xong), PixiJS sẽ đóng băng (cache) texture bằng font lỗi của hệ thống và không tự vẽ lại nếu không gọi `updateText` / đổi `style` sau khi font đã nạp!
>      + **Cách sửa bắt buộc (Đồng bộ Font toàn cục + Bảo hiểm kép không bao giờ lỗi)**:
>        1. Tạo module chuẩn hóa Font toàn cục **`src/world/style/font-sync.ts`**:
>           - Khai báo hằng số `SYNCED_APP_FONT_FAMILY = "'Nunito', 'Baloo 2', 'Segoe UI', Arial, sans-serif"`. (Ưu tiên `'Nunito'` và `'Baloo 2'` ở `fontWeight: '800'` — vì `'Nunito'` hỗ trợ 100% bảng mã Tiếng Việt Unicode NFC ở mọi trọng số và đồng bộ hoàn hảo với toàn bộ nút bấm UI trên màn hình!).
>           - Viết hàm `createSyncedPixiText(rawText: string, styleOverrides: Partial<TextStyleOptions>): Text`:
>             + Tự động chuẩn hóa chuỗi bằng **`rawText.normalize('NFC')`** (biến mọi ký tự rời thành ký tự dựng sẵn chuẩn mực: `Ừ = \u1EEA`).
>             + Khóa `fontWeight: '800'` (tuyệt đối cấm dùng `'900'` gây lỗi tổng hợp glyph trên Canvas!), `padding: 8`, `lineJoin: 'round'`.
>             + Tự động đăng ký vào danh sách `registeredTexts: Set<Text>`: ngay khi `document.fonts.ready` hoàn tất (và lặp lại sau `150ms`, `600ms`), cưỡng bức làm tươi (`dirty / style clone`) toàn bộ các `PIXI.Text` trên cảnh để 100% chữ trên Canvas đồng bộ cùng 1 font đẹp!
>        2. Trong `FloatingOct20CelebrationFX` (`src/world/tokt-monument.ts`) và băng rôn `Chúc mừng 20/10` trên Hội trường A (`src/world/neu-backdrop.ts` / `src/world/props.ts`):
>           - Thay toàn bộ `new Text(...)` bằng `createSyncedPixiText('MỪNG NGÀY 20/10', { fontSize: 16, fill: 0xF72585, stroke: { color: 0xFFF7F2, width: 3.6, join: 'round' } })`.
>           - Kiểm tra trong `index.html`: đảm bảo thẻ `<link>` Google Fonts nạp đủ cả `Baloo+2:wght@600;700;800` và `Nunito:wght@600;700;800;900` với `&subset=vietnamese`.
>
>    * **`4P-02` (`src/modes/claw/index.ts`, `src/modes/claw/portal-claw-actor.ts`, `src/core/engine.ts` — Mode Gắp Thú (`claw`): Tăng mạnh delay giữa các lần gắp & BẮT BUỘC tất cả các gắp phải vào đúng vị trí căn chỉnh xong xuôi thì mới kết thúc!):**
>      + **Chẩn đoán tại sao Mode Gắp Thú đang bị nhanh quá và chưa căn chỉnh xong hết đã kết thúc**:
>        1. Trong hàm `computeSequentialVoidPortalTimeline(index, total, dramaFactor)` (`src/modes/claw/index.ts`), công thức cũ đang tính `Math.round(4400 / (total - 1))`! Khi người dùng chọn `"Mỗi lượt: 7 người"` (như trong ảnh `image_e71a3f.jpg`), `4400 / 6 = 733ms` (hoặc ở code cũ là `2800 / 6 = 466ms`), làm 7 chiếc càng gắp phóng xuống dồn dập sát nút nhau!
>        2. Nguy hiểm hơn: Hàm `ClawMode.expectedDurationMs(n, config)` hoặc biến `totalSequenceMs` đang trả về thời gian ngắn hơn tổng thời gian thực tế để cái gắp cuối cùng (`index = total - 1`) hoàn thành bước Tele ra hàng ngang căn chỉnh (`teleportShowcaseDurMs`), khiến vòng lặp kết thúc ngay khi những người cuối còn đang lơ lửng ở cổng cũ hoặc chưa kịp hiện ra ở vị trí căn chỉnh!
>      + **Cách sửa bắt buộc (Chậm rãi, rõ ràng từng lượt gắp & Chốt chặn Đợi 100% Đã Vào Vị Trí Căn Chỉnh)**:
>        1. **Tăng thời gian delay cố định giữa các lần gắp (`staggerBetweenPortalsMs`) — KHÔNG chia nhỏ theo `(total - 1)` nữa**:
>           - Đặt khoảng delay bắt đầu giữa người thứ `i` và người thứ `i + 1` là cố định **`staggerBetweenPortalsMs = total <= 1 ? 0 : Math.round(1450 * dramaFactor)`** (`1.45 giây` giữa mỗi lần mở cổng gắp người tiếp theo!).
>           - Tăng thời gian từng bước của 1 lượt gắp:
>             + Mở cổng vào: `portalOpenDurMs = Math.round(900 * dramaFactor)` (`900ms`).
>             + Phóng càng xuống mục tiêu: `clawDropDurMs = Math.round(920 * dramaFactor)` (`920ms`).
>             + Kẹp giữ mục tiêu dưới đất: `gripHoldDurMs = Math.round(380 * dramaFactor)` (`380ms`).
>             + Kéo mục tiêu chui hẳn qua Cổng Vào: `clawLiftDurMs = Math.round(1150 * dramaFactor)` (`1150ms`).
>             + Tele sang Cổng Đích & hạ vào vị trí Hàng Ngang Căn Chỉnh: `teleportShowcaseDurMs = Math.round(720 * dramaFactor)` (`720ms`).
>             + Thời gian giữ đội hình sau khi **NGƯỜI CUỐI CÙNG ĐÃ VÀO ĐÚNG VỊ TRÍ CĂN CHỈNH**: `holdAllAlignedShowcaseMs = Math.round(1800 * dramaFactor)` (`1.8 giây` đứng nghiêm chỉnh trên hàng ngang cho cả khán phòng nhìn rõ đủ 100% tên!).
>        2. **Đặt Chốt Chặn Bất Biến (`Hard Alignment Completion Gate`) trước khi kết thúc `ClawMode.run()`**:
>           - Vòng lặp diễn hoạt chính của `ClawMode.run()` phải chạy đủ `totalSequenceMs = (total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs + holdAllAlignedShowcaseMs`.
>           - Ngay sau vòng lặp chính, thêm bước kiểm tra & giữ đội hình bắt buộc: **Cưỡng bức 100% `slot` trong `slots` đều phải ở trạng thái `slot.teleported = true`, `slot.victim.root.position = (slot.showcaseX, slot.showcaseY)`, `slot.victim.root.scale = (1, 1)`, `slot.victim.root.visible = true`, và hiện đủ 100% `WinnerNamePill` đã tách va chạm trên hàng ngang trong ít nhất `1500ms` rồi mới được phép return khỏi `ClawMode.run()`!**
>        3. **Đồng bộ `ClawMode.expectedDurationMs(n, config)`**:
>           - Bắt buộc `expectedDurationMs(n, config)` gọi trực tiếp `computeSequentialVoidPortalTimeline(Math.max(0, n - 1), Math.max(1, n), dramaFactor).totalSequenceMs + 3000` để `engine.ts` cấp đủ 100% thời gian khi bốc 7–20 người!
>
>    * **`4P-03` (`src/modes/ufo/index.ts`, `src/core/engine.ts` — Mode UFO (`ufo`): Tăng thời gian delay giữa các lần hút, chỉnh lại cho khoan thai kịch tính):**
>      + **Nguyên nhân**: Trong `UfoMode.run()` (`src/modes/ufo/index.ts`), pha hút người lên đĩa bay đang gói gọn toàn bộ $N$ người vào một khoảng thời gian ngắn hoặc dùng tỷ lệ `staggerSpan = 0.68` trên một pha cố định (`~3000ms`), dẫn đến khi bốc 7 người (như trong ảnh `image_e71a3f.jpg`), các nhân vật bị hút nối đuôi nhau quá sát (chỉ cách nhau `~300ms`), thiếu độ trễ hồi hộp giữa từng người!
>      + **Cách sửa bắt buộc**:
>        1. Chuyển thời gian Pha Hút Tuần Tự của `UfoMode` sang công thức tính theo số lượng người thực tế $N = \text{chosenSprites.length}$ với **khoảng delay rõ rệt giữa mỗi lần hút**:
>           - Khoảng delay (`stagger`) từ lúc bắt đầu hút người thứ `i` đến lúc bắt đầu hút người thứ `i + 1`: **`abductStaggerMs = total <= 1 ? 0 : Math.round(1250 * dramaFactor)`** (`1.25 giây` delay giữa mỗi lần hút một người!).
>           - Thời gian bay từ mặt đất lên cửa hầm UFO của mỗi người: **`singleAbductFlightMs = Math.round(1650 * dramaFactor)`** (`1.65 giây`).
>           - Tổng thời gian Pha Hút Tuần Tự: **`abductPhaseDurationMs = (total - 1) * abductStaggerMs + singleAbductFlightMs + Math.round(550 * dramaFactor)`**.
>        2. Với mỗi nhân vật thứ `i` (`i = 0 .. total - 1`), mốc thời gian bắt đầu bị hút tính bằng mili-giây tuyệt đối là `startMs = i * abductStaggerMs` và kết thúc tại `endMs = startMs + singleAbductFlightMs`:
>           - Khi `elapsedMs < startMs`: Nhân vật thứ `i` **chưa bị hút lên** và **chưa hiện `WinnerNamePill`** (giữ nguyên kịch tính!).
>           - Khi `elapsedMs >= startMs`: Bắt đầu bật bệ xoáy lượng tử, ký hiệu toán học TOKT và `WinnerNamePill` cho người thứ `i`, kéo người thứ `i` bay lên cửa hầm UFO theo cả trục `X` lẫn trục `Y`, và ẩn tên khi chui vào cửa hầm (`localAbductT >= 0.78`).
>        3. Cập nhật `UfoMode.expectedDurationMs(n, config)` trả về đúng tổng thời gian mới (`approachMs + beamOpenMs + abductPhaseDurationMs + departMs + 3000`) để không bao giờ bị ngắt sớm!
>
>    * **`4P-04` (`src/core/engine.ts`, `src/core/choreographer.ts`, `src/core/timeline.ts`, `src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts` — [ƯU TIÊN TỐI ĐA] Lục tìm & Xóa sạch MỌI giới hạn thời gian / lỗi ngầm khiến Mode Bồ Nông chưa gắp xong, chưa đánh rắm đã chuyển sang kết quả bốc!):**
>      + **Điều tra toàn diện 4 nguyên nhân gốc rễ trong Codebase khiến Mode Bồ Nông cứ kết thúc sớm**:
>        - Qua kiểm tra kiến trúc thực thi lượt bốc (`engine.requestRound` $\rightarrow$ `choreo` / `timeline` $\rightarrow$ `PelicanMode.run`), có **4 "thủ phạm" giới hạn thời gian / ngắt luồng** phải lục tìm và diệt sạch 100%:
>          1. **Thủ phạm 1 — Giới hạn thời gian cứng (`modeBudget` / `MAX_DURATION` / `Promise.race` timeout) trong `src/core/engine.ts` hoặc `src/core/choreographer.ts`**:
>             + Tìm trong toàn bộ `src/core/` (`grep` các từ khóa `expectedDurationMs`, `modeBudget`, `timeout`, `Promise.race`, `setTimeout`, `abort`, `maxDuration`, `8000`, `10000`, `12000`, `15000`).
>             + Nếu trong `engine.ts` hoặc `choreographer.ts` có bất kỳ `Math.min(MAX_BUDGET, ...)` hay `Promise.race([mode.run(ctx), timeoutPromise])` nào đang cắt ở `5s–15s`: **PHẢI GỠ BỎ HOẶC NÂNG TRẦN LÊN TỐI THIỂU `90.000ms` (`90 giây`)**!
>          2. **Thủ phạm 2 — Hàm `PelicanMode.expectedDurationMs(n, config)` trả về giá trị cũ quá nhỏ**:
>             + Nếu `PelicanMode.expectedDurationMs` trả về một số nhỏ (hoặc chưa cộng đủ `n * perVictimSnatchGapMs`), `engine.ts` sẽ tưởng mode chỉ chạy vài giây và kích hoạt `abortSignal` / timeout ngay khi Bồ Nông mới gắp được 2–3 người!
>          3. **Thủ phạm 3 — Lỗi Runtime Exception ngầm bên trong `PelicanMode.run()` nhảy thẳng vào `finally`**:
>             + Trong `PelicanMode.run()`, khối `try { ... } finally { cleanup(); }` không có `catch` (hoặc `engine.ts` bắt `catch` rồi mở luôn `ResultModal`!). Chỉ cần 1 dòng lệnh bên trong Pha 1 của `PelicanMode` ném ra `TypeError` (ví dụ gọi hàm `pelicanActor.smoothFlyTowards` chưa định nghĩa trên class `PelicanActor`, hoặc gọi `ctx.stage.resolveWinnerPillCollisions` / `victim.revealAsCapturedWinner` bị lỗi trên 1 sprite), JavaScript sẽ **ngay lập tức thoát khỏi Pha 1, bỏ qua hoàn toàn phần gắp những người còn lại, bỏ qua hoàn toàn Pha 2 (Đánh Rắm) và Pha 3 (Rơi), nhảy thẳng vào `finally` rồi bật bảng Kết Quả ngay lập tức!**
>          4. **Thủ phạm 4 — Dùng `Timeline` cũ hoặc `ctx.abortSignal` bị kích hoạt nhầm**:
>             + Nếu `PelicanMode` vẫn dùng `Timeline` cũ có tổng thời lượng cố định ngắn, hoặc vòng lặp kiểm tra một điều kiện thoát sai (`if (done) break`), nó sẽ resolve Promise sớm.
>      + **Cách sửa bắt buộc (Chắc chắn 100% không bao giờ kết thúc sớm!)**:
>        1. **Rà soát & Gỡ bỏ giới hạn thời gian trong `src/core/engine.ts` và `src/core/choreographer.ts`**:
>           - Tìm mọi chỗ tính timeout / budget của round trong `src/core/engine.ts` và `src/core/choreographer.ts`: đặt `const safeTimeoutMs = Math.max(90000, expectedMs + 25000);`.
>        2. **Viết `PelicanMode.run()` hoàn toàn độc lập, bọc `try/catch` bảo vệ từng lệnh nhỏ bên trong vòng lặp frame (`Zero-Crash Frame Loop`)**:
>           - **Không gọi bất kỳ phương thức ngoài nào chưa kiểm tra tồn tại (`typeof fn === 'function'`)**! Di chuyển trực tiếp `pelicanActor.root.x` và `pelicanActor.root.y` bằng phép nội suy toán học ngay trong `src/modes/pelican/index.ts` (không phụ thuộc vào việc `pelicanActor.smoothFlyTowards` có tồn tại hay không!).
>           - Bọc `try { ... } catch (err) { console.warn('[Pelican Frame Tick Safe Catch]', err); }` ngay bên trong callback mỗi frame để **dù có bất kỳ lỗi phụ nào xảy ra trên 1 sprite, vòng lặp 3 Pha của Bồ Nông VẪN CHẠY TIẾP ĐẾN CÙNG, TUYỆT ĐỐI KHÔNG BAO GIỜ NHẢY VÀO `finally` SỚM!**
>           - **Tăng thời gian & Khóa chặt trình tự 3 Pha Bắt Buộc của Bồ Nông**:
>             + **Pha 1 — Gắp Tuần Tự Đủ 100% $N$ Người Lên Không Trung**:
>               - Mỗi người có `perVictimSnatchGapMs = Math.round(950 * dramaFactor)` (`950ms` cho mỗi người để Bồ Nông bay tới tận nơi, há mỏ kẹp và hất tung lên trời!) + `tossFlightDurMs = Math.round(650 * dramaFactor)` + `holdAfterLastTossMs = Math.round(900 * dramaFactor)` (dừng `900ms` sau khi người cuối cùng đã bay lên tới đỉnh lơ lửng!).
>               - Tổng thời gian Pha 1: `durPhase1Ms = 600 + slots.length * perVictimSnatchGapMs + tossFlightDurMs + holdAfterLastTossMs`.
>             + **Pha 2 — Bồ Nông Bay Ra Giữa Đỉnh Màn Hình, Rặn Đỏ Mặt & ĐÁNH QUẢ RẮM KHỔNG LỒ (`2100ms`)**:
>               - `0ms -> 650ms`: Bồ Nông bay ra chính giữa đỉnh màn hình `(960, 155)` phía trên hàng người đang lơ lửng, quay mông xuống, co người rặn đỏ mặt.
>               - Tại `650ms`: Phát nổ tiếng **Rắm Sấm Sét (`playGuaranteedPelicanFartBlastSfx()`)** + rung màn hình + bung **Đám Mây Rắm Khổng Lồ 12 Múi Độc & 3 Vòng Sóng Xung Kích (`650ms -> 2100ms`)** bao phủ bầu trời!
>             + **Pha 3 — Trúng Khí Độc Quả Rắm, Toàn Bộ $N$ Người Xoay Tít Rơi Thẳng Khỏi Đáy Màn Hình (`1500ms`)**:
>               - Đợi cả $N$ người rơi khuất hẳn qua đáy màn hình (`y > stage.bounds.yMax + 220`) rồi mới kết thúc `PelicanMode.run()` và mở bảng kết quả!
>
>    * **`4P-05` (`src/world/speech-manager.ts`, `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/index.ts`, `src/core/quips.ts` — Phóng TO phần chữ của Con Bò lái UFO & Tương thích 100% với mục Custom Thoại Con Bò mới tách ra):**
>      + **Bối cảnh quan trọng từ người dùng**: *"cho phần chữ của con bò lái ufo to lên (tôi mới đẩy thoại con bò ra mục custom, không biết có ảnh hưởng không)"*.
>      + **Giải pháp tương thích 100% với Mục Custom Thoại Con Bò của người dùng**:
>        1. **Tuyệt đối giữ nguyên toàn bộ code/cấu hình mục Custom Thoại Con Bò** mà người dùng vừa thêm (trong `types.ts`, `config.ts`, `quips.ts`, `settings-modal.ts`, `ufo/index.ts` hay `ufo-actor.ts`). Kiểm tra xem hàm lấy câu thoại của con bò hiện đang lấy từ đâu (ví dụ `config.customCowQuips`, `getCowPilotLine(config)`, `getUfoPilotLine(config)`, v.v.) và **giữ nguyên 100% nguồn dữ liệu thoại custom đó**!
>        2. **Phóng TO phần chữ và khung bong bóng thoại của Con Bò ở TẤT CẢ các đầu ra hiển thị (Cả `SpeechManager` lẫn `UfoActor`)**:
>           - **Trường hợp 1 — Thoại con bò hiển thị qua `SpeechManager.say(id, text, opts)` (`src/world/speech-manager.ts`)**:
>             + Nhận diện tự động mọi bong bóng thoại thuộc về Con Bò lái UFO: khi `id === 'ufo_pilot' || id === 'cow_pilot' || id === 'ufo' || id.includes('cow') || id.includes('ufo') || opts?.owner === 'ufo_pilot' || opts?.owner === 'ufo' && !personSprites.has(id)`.
>             + Áp dụng **Style Đặc Biệt Cỡ Lớn Cho Con Bò Lái UFO (`COW_PILOT_SPEECH_STYLE`)**:
>               - **`fontSize: 24`** (To gấp gần 2 lần cỡ chữ `13px–14px` mặc định của người đi đường! Đọc rõ mồn một từ xa!).
>               - `fontFamily: SYNCED_APP_FONT_FAMILY` (`'Nunito', 'Baloo 2', sans-serif`), `fontWeight: '800'`, chuẩn hóa `.normalize('NFC')`.
>               - Khung bong bóng rộng rãi (`maxWidth: 420`, `paddingX: 22`, `paddingY: 14`, `borderRadius: 20`), nền Vàng Bơ Sáng `#FFE082`, viền kép Hồng Cánh Sen `#F72585` (`3.5px`) + Mận `#6B3A5B` (`3.0px`).
>               - Đặt `zIndex = 985000` (nằm **TRƯỚC** lớp kính UFO và trên mọi hiệu ứng, không bao giờ bị che!).
>           - **Trường hợp 2 — Thoại con bò hiển thị trực tiếp bằng `Text` / `Container` bên trong `UfoActor` (`src/modes/ufo/ufo-actor.ts`) hoặc `UfoMode` (`src/modes/ufo/index.ts`)**:
>             + Tìm mọi đối tượng `Text` hoặc bong bóng thoại gắn trên `UfoActor` / `cowPilot` và nâng **`fontSize` lên `24px`** (`fontWeight: '800'`), đồng thời nếu `ufoActor.root.scale` nhỏ hơn `1` lúc đang bay xa thì tự động bù tỷ lệ (`counterScale = 1 / Math.max(0.5, ufoActor.root.scale.x)`) để chữ của con bò luôn to rõ chuẩn `24px` trên màn hình!
>
>    * **`4P-06` (`test/phase4p-comprehensive-fixes.test.ts` — Viết bộ Unit Test kiểm định toàn diện Phase 4.P):**
>      + Viết bộ test `test/phase4p-comprehensive-fixes.test.ts` kiểm chứng tự động cả 5 hạng mục trên và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 6/6 hạng mục trong `docs/handoff/PROGRESS_PHASE_4P.md` đã được tích `[x]`.

---

## PHẦN 2: BẢNG CHẨN ĐOÁN GỐC RỄ 5 VẤN ĐỀ TỪ NGƯỜI DÙNG & ẢNH CHỤP (`image_e71a3f.jpg`)

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ trong Code hiện tại | Giải pháp triệt để trong Phase 4.P |
| :---: | :--- | :--- | :--- |
| **`4P-01`** | **Ruy băng `20/10` bị lỗi font**: Sao bảo rồi mà không sửa vậy, đồng bộ font luôn đi cho đỡ lỗi, hoặc làm gì đi. | • Trong `image_e71a3f.jpg`, chữ `"MỪNG NGÀY 20/10"` bị lỗi fallback font ở chữ `Ừ` do dùng `fontWeight: '900'` (font `Baloo 2` chỉ có tới weight `800`, không có `900` nên Windows ép chữ `Ừ` về font serif lỗi!) + khởi tạo `PIXI.Text` trước khi Google Fonts tải xong glyph tiếng Việt và chưa normalize Unicode `NFC`. | • Tạo `src/world/style/font-sync.ts` đồng bộ toàn bộ `PIXI.Text` về `SYNCED_APP_FONT_FAMILY = "'Nunito', 'Baloo 2', sans-serif"`, khóa `fontWeight: '800'`, ép `.normalize('NFC')`, và tự động re-render toàn bộ text ngay khi `document.fonts.ready` hoàn tất! |
| **`4P-02`** | **Phần Gắp Thú (`claw`)**: Phải tất cả các gắp vào đúng vị trí căn chỉnh thì mới kết thúc; đang bị nhanh quá, delay giữa các lần gắp cho nhiều hơn, tăng lên. | • Công thức `4400 / (total - 1)` làm delay giữa các lần gắp bị chia nhỏ còn vài trăm ms khi bốc đông người (7 người).<br>• Thời gian tổng `totalSequenceMs` / `expectedDurationMs` kết thúc trước khi chiếc gắp cuối cùng kịp tele về hàng ngang căn chỉnh. | • Đặt delay cố định giữa 2 lần gắp liên tiếp **`staggerBetweenPortalsMs = 1450ms * dramaFactor`** (không chia cho `total - 1`!).<br>• Thêm chốt chặn bắt buộc: **100% các gắp phải tele xong về đúng vị trí căn chỉnh `(showcaseX, showcaseY)` và đứng giữ đội hình thêm `1800ms` rồi mới kết thúc!** |
| **`4P-03`** | **Mode UFO (`ufo`)**: Tăng thời gian delay giữa các lần hút, chỉnh lại đi. | • Pha hút đang dùng tỷ lệ chuẩn hóa trong một khoảng thời gian cố định ngắn, nên khi bốc 7 người các lượt hút diễn ra dồn dập sát nhau. | • Chuyển sang tính bằng mili-giây theo từng người: mỗi lần hút cách nhau **`abductStaggerMs = 1250ms * dramaFactor`**, thời gian bay lên cửa tàu của mỗi người `1650ms`, đồng bộ vào `expectedDurationMs`. |
| **`4P-04`** | **Mode Bồ Nông (`pelican`)**: Vẫn rất tệ, chưa gắp xong đã chuyển sang kết quả bốc, chưa kịp bốc xong, đánh rắm mà đã end. Lục xem có cái nào giới hạn thời gian không! | • **3 thủ phạm kết hợp**:<br>1. Giới hạn timeout `modeBudget` / `Promise.race` trong `engine.ts` / `choreographer.ts`.<br>2. `PelicanMode.expectedDurationMs` trả về số quá nhỏ.<br>3. Lỗi runtime exception ngầm bên trong vòng lặp Pha 1 (gọi hàm thiếu trên `pelicanActor`/sprite) làm luồng nhảy thẳng vào khối `finally` và kết thúc ngay lập tức! | • Lục tìm và nâng mọi timeout trong `engine.ts` & `choreographer.ts` lên $\ge 90.000\text{ms}$.<br>• Bọc `try/catch` an toàn quanh từng lệnh trong vòng lặp frame của `PelicanMode` để không bao giờ văng vào `finally` sớm.<br>• Cưỡng bức hoàn tất đủ 3 Pha: Gắp đủ 100% $N$ người (`950ms/người`) $\rightarrow$ Rặn & Đánh Rắm Khổng Lồ (`2100ms`) $\rightarrow$ Tất cả rơi khỏi đáy màn hình (`1500ms`) rồi mới return! |
| **`4P-05`** | **Chữ của Con Bò lái UFO**: Cho phần chữ của con bò lái UFO to lên (mới đẩy thoại con bò ra mục custom, không biết có ảnh hưởng không). | • Khi đẩy thoại con bò ra mục custom, câu thoại được truyền vào `SpeechManager` (hoặc `UfoActor`) vẫn dùng style mặc định cỡ nhỏ (`fontSize: 13–14px`), nên nhìn trên màn hình `1920×1080` bị bé. | • Giữ nguyên 100% logic mục Custom thoại con bò của bạn.<br>• Nhận diện thoại của Con Bò ở cả `SpeechManager` lẫn `UfoActor`, nâng **`fontSize` lên `24px` (`fontWeight: '800'`, `maxWidth: 420`, `padding: 22x14`, `zIndex = 985000`)** nổi bật rõ nét phía trước vòm kính UFO! |

---

## PHẦN 3: CODE MẪU SỬA LỖI & SÁNG TẠO CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4P-01`: Đồng Bộ Font Toàn Cục & Sửa Dứt Điểm Lỗi Font Ruy Băng `20/10` (`src/world/style/font-sync.ts`, `src/world/tokt-monument.ts`, `index.html`)

```typescript
// 1. Tạo file mới src/world/style/font-sync.ts — Bộ Quản Lý & Đồng Bộ Font Chữ Toàn Cục Cho PixiJS Canvas:
import { Text, TextStyle, type TextStyleOptions } from 'pixi.js';

/**
 * 4P-01: Font chuẩn đồng bộ xuyên suốt toàn bộ UI và PixiJS Canvas.
 * Lưu ý quan trọng:
 * - Đặt 'Nunito' và 'Baloo 2' đầu tiên (đã nạp đủ subset=vietnamese trong index.html).
 * - Khóa fontWeight tối đa ở '800' (vì 'Baloo 2' chỉ có weight 400..800; dùng '900' sẽ làm
 *   Canvas 2D trên Windows fallback chữ 'Ừ', 'Ầ', 'Ặ' về font hệ thống bị lỗi nét!).
 */
export const SYNCED_APP_FONT_FAMILY = "'Nunito', 'Baloo 2', 'Segoe UI', sans-serif";

const registeredPixiTexts = new Set<Text>();
let fontReadyListenerAttached = false;

export function normalizeVietnameseText(input: string): string {
  // Chuẩn hóa mọi ký tự tiếng Việt tổ hợp (NFD) về dựng sẵn (NFC) để không bao giờ tách dấu!
  return (input ?? '').normalize('NFC');
}

export function refreshAllRegisteredPixiTexts(): void {
  for (const txt of Array.from(registeredPixiTexts)) {
    if (!txt || txt.destroyed) {
      registeredPixiTexts.delete(txt);
      continue;
    }
    try {
      const normalized = normalizeVietnameseText(txt.text);
      txt.style.fontFamily = SYNCED_APP_FONT_FAMILY;
      if (txt.style.fontWeight === '900') {
        txt.style.fontWeight = '800';
      }
      // Gán lại text và kích hoạt render lại texture sau khi font web đã sẵn sàng:
      txt.text = normalized + ' ';
      txt.text = normalized;
    } catch {
      // ignore headless
    }
  }
}

function ensureFontReadyHook(): void {
  if (fontReadyListenerAttached || typeof document === 'undefined') return;
  fontReadyListenerAttached = true;

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        refreshAllRegisteredPixiTexts();
        setTimeout(refreshAllRegisteredPixiTexts, 150);
        setTimeout(refreshAllRegisteredPixiTexts, 600);
      })
      .catch(() => {});
  }
}

/**
 * Tạo đối tượng PIXI.Text đã được đồng bộ font chuẩn Tiếng Việt NFC và tự động làm tươi khi Google Fonts tải xong.
 */
export function createSyncedPixiText(
  rawText: string,
  styleOptions: Partial<TextStyleOptions> = {}
): Text {
  ensureFontReadyHook();
  const cleanText = normalizeVietnameseText(rawText);

  const safeWeight =
    styleOptions.fontWeight === '900' ? '800' : (styleOptions.fontWeight ?? '800');

  const style = new TextStyle({
    ...styleOptions,
    fontFamily: SYNCED_APP_FONT_FAMILY,
    fontWeight: safeWeight,
    padding: Math.max(8, Number(styleOptions.padding ?? 8)),
  });

  const textNode = new Text({
    text: cleanText,
    style,
  });

  registeredPixiTexts.add(textNode);
  return textNode;
}
```

```typescript
// 2. Trong src/world/tokt-monument.ts (FloatingOct20CelebrationFX) & src/world/neu-backdrop.ts:
// Sử dụng `createSyncedPixiText` cho dòng chữ trên Ruy băng 20/10:
import { createSyncedPixiText, SYNCED_APP_FONT_FAMILY } from './style/font-sync';

// Bên trong FloatingOct20CelebrationFX.buildFloating2010Elements():
try {
  this.titleText = createSyncedPixiText('MỪNG NGÀY 20/10', {
    fontSize: 16,
    fontWeight: '800', // TUYỆT ĐỐI dùng '800', KHÔNG dùng '900'!
    letterSpacing: 0.4,
    fill: 0xF72585,
    stroke: { color: 0xFFF7F2, width: 3.6, join: 'round' },
  });
  this.titleText.anchor.set(0.5, 0.5);
  this.titleText.position.set(0, -0.5);
  bannerCluster.addChild(this.titleText);
} catch {
  // fallback headless
}
```

```html
<!-- 3. Kiểm tra trong index.html: Đảm bảo link Google Fonts có &subset=vietnamese đầy đủ: -->
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Nunito:wght@600;700;800;900&display=swap&subset=vietnamese" rel="stylesheet">
```

---

### 3.2. Code mẫu `4P-02`: Mode Gắp Thú (`claw`) — Tăng Mạnh Delay Giữa Các Lần Gắp & Bắt Buộc Tất Cả Các Gắp Vào Đúng Vị Trí Căn Chỉnh Rồi Mới Kết Thúc (`src/modes/claw/index.ts`)

```typescript
// 1. Trong src/modes/claw/index.ts — Sửa hàm computeSequentialVoidPortalTimeline:
// XÓA BỎ công thức `4400 / (total - 1)` làm giảm delay khi bốc đông người!
// Dùng khoảng delay cố định hào phóng giữa mỗi lần gắp để người xem theo dõi trọn vẹn từng chiếc càng:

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
  teleportShowcaseDurMs: number;
  slotAlignedCompleteMs: number; // Thời điểm chiếc gắp thứ `index` ĐÃ VÀO XONG vị trí căn chỉnh!
  holdAfterAllAlignedMs: number; // Thời gian đứng trưng bày sau khi TẤT CẢ đã vào đúng vị trí căn chỉnh!
  totalSequenceMs: number;
} {
  // DELAY GIỮA CÁC LẦN GẮP: Tăng lên 1450ms cố định cho mỗi lượt gắp tiếp theo (chậm rãi, kịch tính!):
  const staggerBetweenPortalsMs =
    total <= 1 ? 0 : Math.round(1450 * dramaFactor);

  const portalOpenDurMs = Math.round(900 * dramaFactor);        // Mở cổng hư không (900ms)
  const clawDropDurMs = Math.round(920 * dramaFactor);          // Hạ càng xuống mục tiêu (920ms)
  const gripHoldDurMs = Math.round(380 * dramaFactor);          // Kẹp giữ mục tiêu dưới đất (380ms)
  const clawLiftDurMs = Math.round(1150 * dramaFactor);         // Kéo mục tiêu chui hẳn qua Cổng Vào (1150ms)
  const teleportShowcaseDurMs = Math.round(720 * dramaFactor);  // Tele ra Cổng Đích & vào đúng vị trí căn chỉnh (720ms)

  const portalOpenStartMs = index * staggerBetweenPortalsMs;
  const clawDropStartMs = portalOpenStartMs + Math.round(portalOpenDurMs * 0.78);

  const singleSlotTotalMs =
    Math.round(portalOpenDurMs * 0.78) +
    clawDropDurMs +
    gripHoldDurMs +
    clawLiftDurMs +
    teleportShowcaseDurMs;

  // Thời điểm chiếc gắp thứ `index` hoàn tất 100% việc đưa người vào vị trí căn chỉnh:
  const slotAlignedCompleteMs = portalOpenStartMs + singleSlotTotalMs;

  // Thời điểm chiếc gắp CUỐI CÙNG (index = total - 1) đã vào đúng vị trí căn chỉnh:
  const lastSlotAlignedMs = Math.max(0, total - 1) * staggerBetweenPortalsMs + singleSlotTotalMs;

  // Sau khi TẤT CẢ các gắp đã vào đúng vị trí căn chỉnh, giữ thêm 1800ms để xem rõ toàn bộ tên rồi mới kết thúc!
  const holdAfterAllAlignedMs = Math.round(1800 * dramaFactor);
  const totalSequenceMs = lastSlotAlignedMs + holdAfterAllAlignedMs;

  return {
    portalOpenStartMs,
    portalOpenDurMs,
    clawDropStartMs,
    clawDropDurMs,
    gripHoldDurMs,
    clawLiftDurMs,
    teleportShowcaseDurMs,
    slotAlignedCompleteMs,
    holdAfterAllAlignedMs,
    totalSequenceMs,
  };
}
```

```typescript
// 2. Trong ClawMode.run(ctx) & ClawMode.expectedDurationMs(n, config) (src/modes/claw/index.ts):
// A. Đồng bộ expectedDurationMs để Engine KHÔNG BAO GIỜ ngắt sớm:
expectedDurationMs(n: number, config?: any): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const timeline = computeSequentialVoidPortalTimeline(count - 1, count, dramaFactor);
  return timeline.totalSequenceMs + 4000;
}

// B. CHỐT CHẶN BẮT BUỘC Ở CUỐI ClawMode.run(ctx):
// Không bao giờ cho phép kết thúc khi vẫn còn bất kỳ chiếc gắp nào chưa vào đúng vị trí căn chỉnh (showcaseX, showcaseY)!
// Ngay sau khi chạy hết `totalSequenceMs` (hoặc trong điều kiện hoàn tất của vòng lặp frame):
for (let i = 0; i < portalSlots.length; i++) {
  const slot = portalSlots[i]!;
  // Đảm bảo 100% người được gắp đã ở đúng tọa độ căn chỉnh hàng ngang (showcaseX, showcaseY):
  slot.attached = true;
  slot.teleported = true;
  slot.victim.markCapturedByMode(true);
  slot.victim.revealAsCapturedWinner();
  if (slot.victim.root.parent !== capturedVictimsFrontLayer) {
    capturedVictimsFrontLayer.addChild(slot.victim.root);
  }
  slot.victim.root.visible = true;
  slot.victim.root.alpha = 1;
  slot.victim.root.scale.set(1, 1);
  slot.victim.x = slot.showcaseX;
  slot.victim.y = slot.showcaseY;
  slot.victim.root.x = slot.showcaseX;
  slot.victim.root.y = slot.showcaseY;

  // Đặt chiếc càng gắp ở ngay phía sau lưng nhân vật tại đúng vị trí căn chỉnh:
  slot.actor.setPosition(slot.showcaseX, slot.showcaseY - 26);
  stage.showWinnerNamePill(slot.victim);
  stage.syncWinnerNamePillPosition(slot.victim);
}
stage.resolveWinnerPillCollisions();

// Giữ đội hình đã căn chỉnh hoàn chỉnh thêm 900ms bảo hiểm để người dùng nhìn thấy 100% các gắp đã vào hàng ngay ngắn trước khi hiện bảng kết quả!
await runClawPhaseMs(900, (elapsedMs, elapsedSec) => {
  for (let i = 0; i < portalSlots.length; i++) {
    const slot = portalSlots[i]!;
    const gentleBob = Math.sin(elapsedSec * 4.5 + i) * 4;
    slot.victim.x = slot.showcaseX;
    slot.victim.y = slot.showcaseY + gentleBob;
    slot.victim.root.x = slot.showcaseX;
    slot.victim.root.y = slot.showcaseY + gentleBob;
    stage.syncWinnerNamePillPosition(slot.victim);
  }
  stage.resolveWinnerPillCollisions();
});
```

---

### 3.3. Code mẫu `4P-03`: Mode UFO (`ufo`) — Tăng Thời Gian Delay Giữa Các Lần Hút (`src/modes/ufo/index.ts`)

```typescript
// Trong src/modes/ufo/index.ts — Thiết lập thông số Thời gian Hút Tuần Tự với Delay lớn giữa mỗi lần hút:
export function computeUfoSequentialAbductionTiming(
  index: number,
  total: number,
  dramaFactor = 1.0
): {
  abductStartMs: number;
  abductEndMs: number;
  singleAbductFlightMs: number;
  abductStaggerMs: number;
  totalAbductPhaseMs: number;
} {
  // 4P-03: Tăng thời gian delay giữa các lần hút liên tiếp lên 1250ms (1.25 giây mỗi người):
  const abductStaggerMs = total <= 1 ? 0 : Math.round(1250 * dramaFactor);
  // Thời gian 1 người bay từ mặt đất lên chui vào cửa bụng UFO (1650ms):
  const singleAbductFlightMs = Math.round(1650 * dramaFactor);
  const holdAfterLastAbductMs = Math.round(550 * dramaFactor);

  const abductStartMs = index * abductStaggerMs;
  const abductEndMs = abductStartMs + singleAbductFlightMs;
  const totalAbductPhaseMs =
    Math.max(0, total - 1) * abductStaggerMs + singleAbductFlightMs + holdAfterLastAbductMs;

  return {
    abductStartMs,
    abductEndMs,
    singleAbductFlightMs,
    abductStaggerMs,
    totalAbductPhaseMs,
  };
}

// Trong Pha Hút Tuần Tự của UfoMode.run(ctx):
// Chạy vòng lặp theo `totalAbductPhaseMs` (mili-giây thực tế, KHÔNG ép vào 1 khoảng 2.5s cố định!):
const totalVictims = chosenSprites.length;
const { totalAbductPhaseMs } = computeUfoSequentialAbductionTiming(0, totalVictims, dramaFactor);

await runUfoPhaseMs(totalAbductPhaseMs, (elapsedMs, elapsedSec) => {
  const activeVictimFXList: Array<{ x: number; footY: number; progress: number }> = [];
  this.highlightGfx.clear();

  for (let i = 0; i < totalVictims; i++) {
    const victim = chosenSprites[i]!;
    const timing = computeUfoSequentialAbductionTiming(i, totalVictims, dramaFactor);

    // Chưa đến lượt hút của người thứ i -> CHƯA hiện tên, CHƯA bay lên!
    if (elapsedMs < timing.abductStartMs) {
      stage.hideWinnerNamePill(victim.id);
      continue;
    }

    const localAbductT = Math.min(
      1,
      (elapsedMs - timing.abductStartMs) / Math.max(1, timing.singleAbductFlightMs)
    );
    const easeInQuad = localAbductT * localAbductT;

    const startX = initialPositions[i]!.x;
    const startY = initialPositions[i]!.y;
    const targetX = ufoActor.hatchPoint().x;
    const targetY = ufoActor.hatchPoint().y - 24;

    const currentX =
      startX + (targetX - startX) * localAbductT + Math.sin(elapsedSec * 9 + i) * 6 * (1 - localAbductT);
    const currentY = startY + (targetY - startY) * easeInQuad;

    victim.markCapturedByMode(true);
    victim.floatOffsetY = 0;
    if (victim.built?.root) victim.built.root.y = 0;
    victim.x = currentX;
    victim.y = currentY;
    victim.root.x = currentX;
    victim.root.y = currentY;

    if (localAbductT >= 0.72) {
      const shrink = Math.max(0, 1 - (localAbductT - 0.72) / 0.28);
      victim.root.scale.set(shrink, shrink);
    } else {
      victim.root.scale.set(1, 1);
    }

    const { x: actualFootX, y: actualFootY } = victim.getVisualFootPosition();
    if (localAbductT < 0.90) {
      drawRickAndMortyVictimAbductionFX(
        this.highlightGfx,
        actualFootX,
        actualFootY,
        elapsedSec,
        i,
        localAbductT
      );
      activeVictimFXList.push({
        x: actualFootX,
        footY: actualFootY,
        progress: 1 - localAbductT * 0.5,
      });
    }

    if (localAbductT < 0.78) {
      stage.showWinnerNamePill(victim);
      stage.syncWinnerNamePillPosition(victim);
    } else {
      stage.hideWinnerNamePill(victim.id);
    }
  }

  this.victimToktOverlay.renderForActiveVictims(
    activeVictimFXList,
    elapsedSec,
    Boolean(ctx.config.toktMode)
  );
  stage.resolveWinnerPillCollisions();
});

// Đồng thời cập nhật UfoMode.expectedDurationMs(n, config):
expectedDurationMs(n: number, config?: any): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const { totalAbductPhaseMs } = computeUfoSequentialAbductionTiming(0, count, dramaFactor);
  return Math.round(3800 * dramaFactor) + totalAbductPhaseMs + 4000;
}
```

---

### 3.4. Code mẫu `4P-04`: Lục Tìm & Xóa Sạch Mọi Giới Hạn Thời Gian Làm Mode Bồ Nông (`pelican`) Kết Thúc Sớm Trước Khi Bốc Xong & Đánh Rắm (`src/core/engine.ts`, `src/core/choreographer.ts`, `src/modes/pelican/index.ts`)

```typescript
// 1. KIỂM TOÁN TOÀN BỘ src/core/engine.ts, src/core/choreographer.ts, src/core/timeline.ts:
// Tìm TẤT CẢ các chỗ có `setTimeout`, `Promise.race`, `modeBudget`, `maxDuration`, `abortController`:
// - Trong src/core/engine.ts:
const rawExpectedMs =
  typeof mode.expectedDurationMs === 'function'
    ? mode.expectedDurationMs(chosen.length, config)
    : 25000;
// NÂNG TRẦN TIMEOUT LÊN TỐI THIỂU 90.000ms (90 GIÂY) ĐỂ KHÔNG BAO GIỜ CẮT NGANG BỒ NÔNG HAY GẮP THÚ!
const modeBudgetMs = Math.max(90000, rawExpectedMs + 30000);
```

```typescript
// 2. Trong src/modes/pelican/index.ts — BẢN CÀI ĐẶT CHỐNG NGẮT SỚM TUYỆT ĐỐI (ZERO-EARLY-EXIT PELICAN MODE):
// Tại sao trước đây Bồ Nông vẫn bị kết thúc sớm khi chưa gắp xong:
// - Do bên trong vòng lặp frame gọi một hàm (như `pelicanActor.smoothFlyTowards` hoặc `pelicanActor.triggerSnatchAndTossPulse`)
//   bị ném lỗi TypeError (vì method đó chưa có trên PelicanActor), làm hàm `run()` văng thẳng vào khối `finally` và kết thúc ngay!
// - Hoặc do dùng `Timeline` cũ có thời lượng cố định ngắn!
//
// CÁCH SỬA TRIỆT ĐỂ 100%:
// [A] Viết hàm `runUninterruptiblePelicanPhase(durationMs, onTick)` bằng `performance.now()` + `requestAnimationFrame`,
//     BỌC `try { onTick(...) } catch (err) { console.warn(err); }` NGAY BÊN TRONG MỖI FRAME để không một lỗi phụ nào
//     có thể làm đứt gãy luồng `await` của 3 Pha!
// [B] Điều khiển tọa độ `pelicanActor.root.x` và `pelicanActor.root.y` trực tiếp bằng phép nội suy toán học ngay tại chỗ,
//     không phụ thuộc vào bất kỳ hàm ngoài nào có nguy cơ undefined!

function runUninterruptiblePelicanPhase(
  durationMs: number,
  onTick: (elapsedMs: number, elapsedSec: number) => void
): Promise<void> {
  const safeDurationMs = Math.max(100, durationMs);
  return new Promise<void>((resolve) => {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let finished = false;

    const step = () => {
      if (finished) return;
      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsedMs = Math.max(0, now - startTime);
      const elapsedSec = elapsedMs * 0.001;

      try {
        onTick(Math.min(elapsedMs, safeDurationMs), elapsedSec);
      } catch (err) {
        // Bắt gọn mọi lỗi nhỏ bên trong frame để TUYỆT ĐỐI KHÔNG BAO GIỜ nhảy vào finally làm kết thúc sớm!
        console.warn('[PelicanMode safe tick error]', err);
      }

      if (elapsedMs >= safeDurationMs) {
        finished = true;
        try {
          onTick(safeDurationMs, safeDurationMs * 0.001);
        } catch {
          // ignore
        }
        resolve();
        return;
      }

      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(step);
      } else {
        setTimeout(step, 16);
      }
    };

    step();
  });
}

// Trong PelicanMode.run(ctx) (src/modes/pelican/index.ts):
// Khoảng cách thời gian gắp từng người rõ ràng, khoan thai:
const perVictimSnatchGapMs = Math.round(920 * dramaFactor); // 920ms cho mỗi người!
const tossFlightDurMs = Math.round(620 * dramaFactor);      // 620ms bay vút lên điểm lơ lửng
const holdAfterLastTossMs = Math.round(850 * dramaFactor);  // Đợi 850ms sau khi người cuối cùng đã lên tới đỉnh!

// Tổng thời gian Pha 1 BẮT BUỘC đủ cho TẤT CẢ N người bị gắp xong 100%:
const durPhase1Ms =
  400 + Math.max(0, slots.length - 1) * perVictimSnatchGapMs + tossFlightDurMs + holdAfterLastTossMs;
const durPhase2Ms = Math.round(2100 * dramaFactor); // 650ms bay ra giữa rặn đỏ mặt + 1450ms nổ Quả Rắm Khổng Lồ!
const durPhase3Ms = Math.round(1450 * dramaFactor); // 1450ms rơi tự do xuyên qua đáy màn hình!

// --- PHA 1: GẮP TUẦN TỰ ĐỦ 100% N NGƯỜI LÊN KHÔNG TRUNG ---
await runUninterruptiblePelicanPhase(durPhase1Ms, (elapsedMs, elapsedSec) => {
  midAirWindRingGfx.clear();

  // Tìm người tiếp theo đang chuẩn bị được Bồ Nông bay tới gắp:
  let currentTargetSlot = slots[slots.length - 1]!;
  for (let i = 0; i < slots.length; i++) {
    const snatchTimeMs = 300 + i * perVictimSnatchGapMs;
    if (elapsedMs < snatchTimeMs + 100) {
      currentTargetSlot = slots[i]!;
      break;
    }
  }

  if (currentTargetSlot && !currentTargetSlot.snatched) {
    currentTargetSlot.originX = currentTargetSlot.victim.root.x;
    currentTargetSlot.originY = currentTargetSlot.victim.root.y;
  }

  // Di chuyển trực tiếp pelicanActor.root tới mục tiêu (Không phụ thuộc hàm ngoài!):
  const targetPelicanX = currentTargetSlot ? currentTargetSlot.originX - 45 : 960;
  const targetPelicanY = currentTargetSlot ? currentTargetSlot.originY - 38 : 230;
  pelicanActor.root.x += (targetPelicanX - pelicanActor.root.x) * 0.18;
  pelicanActor.root.y += (targetPelicanY - pelicanActor.root.y) * 0.18;
  pelicanActor.updateFlight?.(0.016);

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const snatchTimeMs = 300 + i * perVictimSnatchGapMs;

    // Chưa đến lượt gắp người thứ i -> Giữ nguyên dưới đất, chưa hiện khung vàng!
    if (elapsedMs < snatchTimeMs) {
      continue;
    }

    if (!slot.snatched) {
      slot.snatched = true;
      slot.originX = slot.victim.root.x;
      slot.originY = slot.victim.root.y;
      slot.victim.markCapturedByMode(true);
      slot.victim.floatOffsetY = 0;
      if (slot.victim.built?.root) slot.victim.built.root.y = 0;
      slot.victim.setPose('flail', { lock: true, force: true });
      slot.victim.revealAsCapturedWinner();
      stage.showWinnerNamePill(slot.victim);
      pelicanActor.setMouthOpen?.(0.95);
      audio.play('claw_grip');
    }

    const timeSinceSnatch = elapsedMs - snatchTimeMs;
    const tossT = Math.min(1, Math.max(0, timeSinceSnatch / tossFlightDurMs));
    const easeOut = 1 - Math.pow(1 - tossT, 3);
    const arcY = Math.sin(tossT * Math.PI) * -110;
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

// Chốt chặn sau Pha 1: Đảm bảo 100% số người trong `slots` đều đã bị gắp lên vị trí lơ lửng `(hoverX, hoverY)`!
for (const slot of slots) {
  slot.snatched = true;
  slot.victim.markCapturedByMode(true);
  slot.victim.revealAsCapturedWinner();
  stage.showWinnerNamePill(slot.victim);
  slot.victim.x = slot.hoverX;
  slot.victim.y = slot.hoverY;
  slot.victim.root.x = slot.hoverX;
  slot.victim.root.y = slot.hoverY;
  stage.syncWinnerNamePillPosition(slot.victim);
}
stage.resolveWinnerPillCollisions();

// --- PHA 2: BỒ NÔNG BAY RA GIỮA ĐỈNH MÀN HÌNH, RẶN ĐỎ MẶT & ĐÁNH QUẢ RẮM KHỔNG LỒ (2100ms) ---
let megaFartFired = false;
await runUninterruptiblePelicanPhase(durPhase2Ms, (elapsedMs, elapsedSec) => {
  const p = Math.min(1, elapsedMs / durPhase2Ms);
  midAirWindRingGfx.clear();
  fartCloudGfx.clear();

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

  // Di chuyển trực tiếp Bồ Nông tới chính giữa đỉnh màn hình (960, 155):
  pelicanActor.root.x += (960 - pelicanActor.root.x) * 0.22;
  pelicanActor.root.y += (155 - pelicanActor.root.y) * 0.22;
  pelicanActor.setMouthOpen?.(0.1);
  pelicanActor.updateFlight?.(0.016);

  if (p < 0.30) {
    // Rặn lấy đà (630ms đầu):
    const charge = p / 0.30;
    pelicanActor.root.scale.set(1 + charge * 0.26, 1 - charge * 0.22);
    pelicanActor.root.rotation = Math.sin(charge * Math.PI * 12) * 0.09;
  } else {
    // ĐÁNH QUẢ RẮM KHỔNG LỒ!
    if (!megaFartFired) {
      megaFartFired = true;
      playGuaranteedPelicanFartBlastSfx();
      stage.camera?.shake?.(8, 420);
    }
    const blastP = (p - 0.30) / 0.70;
    pelicanActor.root.scale.set(0.86 + 0.14 * blastP, 1.16 - 0.16 * blastP);
    pelicanActor.root.rotation = 0;

    drawPelicanCartoonFartBlast(
      fartCloudGfx,
      pelicanActor.root.x - 30,
      pelicanActor.root.y + 18,
      blastP * 0.90
    );
  }
});

// --- PHA 3: TOÀN BỘ N NGƯỜI RƠI TỰ DO XUYÊN QUA ĐÁY MÀN HÌNH (1450ms) ---
const offscreenDropY = stage.bounds.yMax + 260;
await runUninterruptiblePelicanPhase(durPhase3Ms, (elapsedMs) => {
  const p = Math.min(1, elapsedMs / durPhase3Ms);
  midAirWindRingGfx.clear();
  fartCloudGfx.clear();

  drawPelicanCartoonFartBlast(
    fartCloudGfx,
    pelicanActor.root.x - 30,
    pelicanActor.root.y + 18,
    Math.min(0.99, 0.90 + p * 0.09)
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

// Đồng bộ PelicanMode.expectedDurationMs(n, config):
expectedDurationMs(n: number, config?: any): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.8;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const d1 = 400 + Math.max(0, count - 1) * Math.round(920 * dramaFactor) + Math.round(620 * dramaFactor) + Math.round(850 * dramaFactor);
  const d2 = Math.round(2100 * dramaFactor);
  const d3 = Math.round(1450 * dramaFactor);
  return d1 + d2 + d3 + 5000;
}
```

---

### 3.5. Code mẫu `4P-05`: Phóng To Phần Chữ Của Con Bò Lái UFO & Tương Thích 100% Với Mục Custom Thoại Con Bò (`src/world/speech-manager.ts`, `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/index.ts`, `src/core/quips.ts`)

```typescript
// 1. Kiểm tra mục Custom Thoại Con Bò mà người dùng vừa tách ra (trong src/core/quips.ts, src/core/config.ts, src/ui/settings-modal.ts):
// - GIỮ NGUYÊN 100% cấu trúc dữ liệu và hàm lấy câu thoại custom của con bò mà người dùng vừa thêm!
// - Đảm bảo khi UfoMode / UfoActor lấy câu thoại cho con bò, nó ưu tiên đọc từ danh sách custom của người dùng
//   (ví dụ `config.customCowQuips`, `config.cowQuips`, `getCowPilotLine(config)`...) và chuẩn hóa `.normalize('NFC')`.

// 2. Trong src/world/speech-manager.ts (Hàm tạo & vẽ bong bóng thoại `SpeechBubble` / `say()`):
// Kiểm tra nếu actor phát thoại là Con Bò Lái UFO:
export function isUfoCowPilotSpeech(actorId: string, opts?: { owner?: string; isCowPilot?: boolean }): boolean {
  const idLower = (actorId ?? '').toLowerCase();
  return (
    Boolean(opts?.isCowPilot) ||
    idLower === 'ufo_pilot' ||
    idLower === 'cow_pilot' ||
    idLower === 'ufo' ||
    idLower.includes('cow') ||
    idLower.includes('pilot') ||
    opts?.owner === 'ufo_pilot' ||
    opts?.owner === 'cow_pilot'
  );
}

// Khi vẽ bong bóng thoại trong SpeechManager (hoặc SpeechBubble):
const isCowPilot = isUfoCowPilotSpeech(actorId, opts);

// NÂNG CỠ CHỮ CỦA CON BÒ LÁI UFO LÊN 24px (To rõ gấp đôi chữ 13px-14px thông thường!):
const fontSize = isCowPilot ? 24 : 14;
const maxBubbleWidth = isCowPilot ? 440 : 240;
const padX = isCowPilot ? 22 : 12;
const padY = isCowPilot ? 13 : 8;
const borderRadius = isCowPilot ? 20 : 12;
const bgFillColor = isCowPilot ? 0xFFE082 : 0xFFF7F2; // Nền vàng bơ nổi bật cho phi công Bò!
const borderStrokeColor = isCowPilot ? 0xF72585 : 0x6B3A5B;
const borderStrokeWidth = isCowPilot ? 3.4 : 2.4;

// Đặt zIndex của bong bóng thoại Con Bò ở 985000 (nằm TRƯỚC lớp kính buồng lái UFO!):
if (isCowPilot) {
  bubbleContainer.zIndex = 985000;
}
```

```typescript
// 3. Trường hợp UfoActor (src/modes/ufo/ufo-actor.ts) có hàm vẽ bong bóng thoại riêng trên đĩa bay:
// Tìm mọi `new Text(...)` hoặc `pilotSpeechText` bên trong `src/modes/ufo/ufo-actor.ts` và `src/modes/ufo/index.ts`:
// - Nâng `fontSize` từ `12..15` lên **`24`** (`fontWeight: '800'`, `fontFamily: SYNCED_APP_FONT_FAMILY`).
// - Mở rộng khung `roundRect` của bong bóng thoại theo đúng `text.width + 44` và `text.height + 26` để câu thoại Custom dài hay ngắn đều nằm gọn đẹp trong khung!
// - Đặt `pilotSpeechContainer.zIndex = 999` (nằm trên `domeGlass` và `domeRim`) tại vị trí `(0, -76)` phía trên vòm kính buồng lái!
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4P.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.P MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4P.md` | Đặc tả gốc: `docs/phases/PHASE_4P_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4P-01** | Đồng bộ Font chữ toàn cục (`src/world/style/font-sync.ts`) & Sửa dứt điểm lỗi font chữ `Ừ` trên Ruy băng `20/10` (`fontWeight: '800'`, chuẩn hóa Unicode `NFC`, tự động refresh khi `document.fonts.ready` hoàn tất) | `design-taste-frontend`, `impeccable` | [ ] | `font-sync.ts`, `tokt-monument.ts`, `neu-backdrop.ts`, `index.html` | Ruy băng `MỪNG NGÀY 20/10` hiển thị đồng bộ 100% font chữ tròn đẹp, 0 còn lỗi chữ `Ừ` |
| **4P-02** | Mode Gắp Thú (`claw`): Tăng delay giữa các lần gắp lên `1450ms` cố định + Bắt buộc đợi **tất cả các gắp tele vào đúng vị trí căn chỉnh hàng ngang** và giữ thêm `1800ms` rồi mới kết thúc | `animate`, `improve-animations`, `review-animations` | [ ] | `modes/claw/index.ts`, `portal-claw-actor.ts`, `engine.ts` | Các lần gắp cách nhau rõ ràng; 100% người được gắp vào đủ hàng ngang căn chỉnh rồi mới hiện kết quả |
| **4P-03** | Mode UFO (`ufo`): Tăng thời gian delay giữa các lần hút liên tiếp lên `1250ms` (`computeUfoSequentialAbductionTiming`), chỉnh lại nhịp hút khoan thai và đồng bộ `expectedDurationMs` | `animate`, `improve-animations` | [ ] | `modes/ufo/index.ts`, `engine.ts` | Khi hút nhiều người, từng người bay lên cách nhau `1.25s` rõ rệt, kịch tính |
| **4P-04** | Mode Bồ Nông (`pelican`): Lục tìm & xóa sạch mọi giới hạn thời gian (`modeBudget >= 90s` trong `engine.ts`/`choreographer.ts`) + Bọc `try/catch` chống văng `finally` sớm, đảm bảo chạy đủ 100% Gắp hết người $\rightarrow$ Đánh rắm khổng lồ $\rightarrow$ Rơi khỏi màn hình rồi mới kết thúc | `animate`, `review-animations`, `break-ui` | [ ] | `modes/pelican/index.ts`, `engine.ts`, `choreographer.ts` | Bốc 7–15 người ở Mode Bồ Nông gắp đủ 100% người lên trời, đánh rắm mây độc khổng lồ và rơi hết rồi mới hiện kết quả |
| **4P-05** | Phóng TO phần chữ thoại của Con Bò lái UFO (`fontSize: 24px`, `fontWeight: '800'`, khung rộng nổi trước mặt kính UFO) & tương thích 100% với mục Custom Thoại Con Bò mới tách ra | `design-taste-frontend`, `emil-design-eng` | [ ] | `speech-manager.ts`, `ufo-actor.ts`, `modes/ufo/index.ts`, `quips.ts` | Chữ thoại custom của con bò lái UFO hiển thị to, rõ nét, nổi bật phía trước vòm kính |
| **4P-06** | Viết bộ Unit Test kiểm định toàn diện Phase 4.P (`test/phase4p-comprehensive-fixes.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4p-comprehensive-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
