# ĐẶC TẢ KỸ THUẬT, BÁO CÁO TỔNG KIỂM TOÁN & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.R MASTER (TỔNG KIỂM TOÁN & TỐI ƯU HÓA CUỐI CÙNG: CHẶN REBUILD ĐÁM ĐÔNG THỪA KHI ĐỔI SETTING, DỌN RÒ RỈ BỘ NHỚ `registeredPixiTexts` & ĐỒNG BỘ 100% FONT UNICODE NFC, KHÔI PHỤC TRẠNG THÁI NHÂN VẬT `resetAfterRoundCleanup()` KHI TẮT LOẠI NGƯỜI, ĐỊNH TUYẾN SFX BỒ NÔNG QUA MASTER LIMITER TUÂN THỦ MUTE/VOLUME, ĐỒNG BỘ `calculateModeBudget` + `AuraDogMode.expectedDurationMs`, TỐI ƯU IDLE TICKER ĐÀI `TOKT` & QUẢN LÝ VÒNG ĐỜI BGM)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4R_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4R.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4R.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.R MASTER (8 HẠNG MỤC TỔNG KIỂM TOÁN & TỐI ƯU HÓA CUỐI CÙNG TRÊN TOÀN BỘ CODEBASE — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4R_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4R.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4R.md` với bảng 8 hạng mục (`4R-01` đến `4R-08`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4R_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4R.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4R_SPEC_AND_PROMPT.md` cho cả 8 hạng mục:**
>    * **`4R-01` (`src/main.ts` — Chặn `repopulateCrowd()` chạy vô điều kiện trên mọi sự kiện `config:updated` gây giật lag và phá hủy Sprite khi đang bốc):**
>      + **Phát hiện kiểm toán (`src/main.ts` dòng 87–96)**: Hiện tại listener `globalEventBus.on('config:updated', (newCfg) => { repopulateCrowd(); ... })` đang gọi `repopulateCrowd()` mỗi khi **bất kỳ** trường nào trong `config` thay đổi! Hệ quả là chỉ cần người dùng kéo thanh trượt âm lượng `soundVolume`/`bgmVolume` trong Setting, đổi `pickCount`, hoặc bật/tắt `toktMode` / `tributeBanner` / `soundOn`, toàn bộ 45 nhân vật `PersonSprite` trên phố bị `destroy()` và khởi tạo lại từ đầu (gây giật frame nặng khi kéo slider!). Nguy hiểm hơn, nếu người dùng bật/tắt âm thanh hay băng rôn **trong lúc lượt bốc đang diễn ra (`store.getState().isRunning === true`)**, `repopulateCrowd()` sẽ xóa sổ toàn bộ các `PersonSprite` đang bay giữa chừng!
>      + **Cách sửa bắt buộc**:
>        - Lưu快照 cấu hình đám đông `lastCrowdSnapshot = { fillerCount, showZeroWeightInScene }` trong `src/main.ts`.
>        - Khi `config:updated` kích hoạt:
>          1. Luôn cập nhật nhẹ `scene.setTributeBannerVisible(...)` và `scene.setToktModeEnabled(...)`.
>          2. Nếu `newCfg.actorScale !== lastActorScale` và `!store.getState().isRunning`, chỉ cần gọi `scene.setActorScale(newCfg.actorScale)`.
>          3. **Chỉ gọi `repopulateCrowd()` khi `!store.getState().isRunning` VÀ (`newCfg.fillerCount !== lastCrowdSnapshot.fillerCount` hoặc `newCfg.showZeroWeightInScene !== lastCrowdSnapshot.showZeroWeightInScene`)**! Nếu đang trong lượt bốc (`isRunning === true`), đánh dấu cờ `pendingCrowdRepopulate = true` để tự động cập nhật ngay sau khi lượt bốc kết thúc (`round:finished`).
>
>    * **`4R-02` (`src/world/style/font-sync.ts`, `src/world/victim-tokt-overlay.ts`, `src/modes/tsunami/underwater.ts`, `src/world/scene.ts`, `src/world/tokt-monument.ts`, `src/world/name-bubble.ts`, `src/modes/ufo/ufo-actor.ts` — Triệt tiêu rò rỉ bộ nhớ `registeredPixiTexts` & Đồng bộ 100% `createSyncedPixiText`, xóa sạch mọi `fontWeight: '900'` còn sót):**
>      + **Phát hiện kiểm toán**:
>        1. Trong `src/world/style/font-sync.ts`, tập hợp `registeredPixiTexts = new Set<Text>()` giữ tham chiếu mạnh (strong reference) tới mọi đối tượng `Text` được tạo qua `createSyncedPixiText()`. Khi các `Text` tạm thời trong mỗi lượt bốc (như 14 ký hiệu toán của `PelicanToktMathFartOverlay`, các `SpeechBubble`, `WinnerNamePill` khi xóa) gọi `.destroy()`, chúng không tự gỡ khỏi `registeredPixiTexts` cho đến khi `refreshAllRegisteredPixiTexts()` tình cờ chạy lại, gây tích tụ bộ nhớ qua nhiều vòng bốc.
>        2. Quét toàn bộ codebase phát hiện **6 vị trí vẫn còn dùng `new Text(...)` thô và `fontWeight: '900'`** (nguyên nhân làm lỗi fallback chữ tiếng Việt có dấu và lệch font trên Windows Canvas):
>           - `src/world/victim-tokt-overlay.ts` (dòng 35: `new Text` + `fontWeight: '900'`)
>           - `src/modes/tsunami/underwater.ts` (dòng 48: `new Text` + `fontWeight: '900'`)
>           - `src/world/scene.ts` (`buildHighContrastWinnerPill` dòng 267: `new Text` thô)
>           - `src/world/tokt-monument.ts` (`buildEvenlyDistributedMathSymbols` dòng 206: `new Text` thô)
>           - `src/world/name-bubble.ts` (dòng 70 & 128: `new Text` thô)
>           - `src/modes/ufo/ufo-actor.ts` (dòng 215: `new Text` thô)
>      + **Cách sửa bắt buộc**:
>        1. Trong `createSyncedPixiText()` (`src/world/style/font-sync.ts`), đăng ký ngay listener tự dọn dẹp: `textNode.once?.('destroyed', () => { registeredPixiTexts.delete(textNode); });` và xuất thêm hàm `unregisterSyncedPixiText(txt)` + `getRegisteredPixiTextsCount()` để kiểm thử.
>        2. Thay thế toàn bộ 6 vị trí `new Text(...)` và `fontWeight: '900'` nêu trên bằng `createSyncedPixiText(..., { fontWeight: '800', ... })` để 100% chữ trên PixiJS Canvas đều chuẩn hóa Unicode `NFC` và đồng bộ font toàn cục!
>
>    * **`4R-03` (`src/world/person-sprite.ts`, `src/modes/claw/index.ts`, `src/modes/ufo/index.ts`, `src/modes/pelican/index.ts`, `src/modes/tsunami/index.ts`, `src/modes/aura-dog/index.ts` — Khôi phục toàn vẹn 100% trạng thái nhân vật `resetAfterRoundCleanup()` khi tắt tùy chọn "Loại người trúng sau lượt" [`removeAfterPick === false`]):**
>      + **Phát hiện kiểm toán**:
>        - Trong `PersonSprite.update()` (`src/world/person-sprite.ts` dòng 761), có chốt chặn: `if (this.isCaptured || this.isControlledByMode || this.isControlled) return;`.
>        - Thế nhưng khi người dùng tắt `"Loại người trúng sau lượt"` (`config.removeAfterPick === false`), khối `finally` của:
>          + `src/modes/claw/index.ts` (dòng 671–679): chỉ gọi `unlockPose()` và `resetPose()`, **quên đặt lại `isCaptured = false`, `isControlledByMode = false`, `isControlled = false`, `isSpeechBlocked = false`**, khiến những người vừa được gắp xong đứng bất động vĩnh viễn trên phố ở các vòng sau!
>          + `src/modes/pelican/index.ts` (dòng 1091–1102): **quên đặt lại `sp.root.visible = true` và `sp.isSpeechBlocked = false`** sau khi nhân vật rơi khuất đáy màn hình (`slot.victim.root.visible = false`), làm những người được chọn biến mất vĩnh viễn khỏi màn hình dù vẫn còn trong danh sách sống!
>          + `src/modes/tsunami/index.ts` (dòng 610–625): **quên đặt lại `sp.isSpeechBlocked = false` và khôi phục tọa độ `y` hợp lệ trên vỉa hè** sau khi rơi xuống `offscreenDropY = 1300`.
>          + `src/modes/ufo/index.ts` (dòng 1152–1175): **quên gọi `sp.restoreOuterBottomsAfterRound()` và `sp.isSpeechBlocked = false`** cho toàn bộ đám đông trong khối `finally`.
>      + **Cách sửa bắt buộc**:
>        1. Thêm phương thức chuẩn hóa `public resetAfterRoundCleanup(restorePos?: { x: number; y: number }): void` trên `PersonSprite` (`src/world/person-sprite.ts`):
>           - Đặt lại toàn bộ cờ: `this.isCaptured = false; this.isControlledByMode = false; this.isControlled = false; this.isPanicking = false; this.isStrugglingFloating = false; this.isSpeechBlocked = false;`.
>           - Khôi phục hiển thị & biến đổi: `this.root.visible = true; this.root.alpha = 1; this.root.rotation = 0; this.root.scale.set(1, 1); this.root.tint = 0xffffff; this.setFloatingOffset(0, 0, 1, 1);`.
>           - Khôi phục trang phục & bảng tên: `this.restoreOuterBottomsAfterRound(); this.unlockPose(); this.resetPose(); this.nameBubble.setHighlightedWinnerStyle(false); this.nameBubble.renderable = true; this.nameBubble.visible = true; this.nameBubble.alpha = 1; this.nameBubble.scale.set(1, 1);`.
>           - Nếu truyền `restorePos` (hoặc nếu `this.y` nằm ngoài dải đi bộ `[296, 784]`), kẹp lại `this.x` và `this.y` về vùng phố hợp lệ và đồng bộ `this.root.position.set(this.x, this.y)`.
>        2. Gọi `sp.resetAfterRoundCleanup(...)` trong khối `finally` của cả 5 mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`)!
>
>    * **`4R-04` (`src/modes/pelican/index.ts`, `src/audio/sound-effects.ts`, `src/audio/api.ts` — Xóa bỏ khởi tạo `new AudioContext()` thô vượt rào trong `PelicanMode`, định tuyến 100% qua `SoundEffectsManager` để tuân thủ `soundOn`, `soundVolume` & Master Limiter):**
>      + **Phát hiện kiểm toán (`src/modes/pelican/index.ts` dòng 815–870)**: Hàm `playGuaranteedPelicanFartBlastSfx()` hiện đang tự gọi `new AudioCtx()` độc lập và nối thẳng vào `ctx.destination` với `gain = 0.16` mà **không kiểm tra `store.getState().config.soundOn` và `soundVolume`**! Hệ quả là kể cả khi người dùng đã TẮT âm thanh (`soundOn = false`) trong lúc thuyết trình, Bồ Nông vẫn phát nổ tiếng rắm to đùng qua loa! Đồng thời ở chế độ `TOKT`, quả rắm hồng hoa anh đào chưa phát kèm âm chuông lấp lánh (*Magical Sparkle Chime*) như đặc tả `4Q-04`.
>      + **Cách sửa bắt buộc**:
>        1. Trong `SoundEffectsManager` (`src/audio/sound-effects.ts`), bổ sung phương thức `playPelicanToktPinkMathFartSfx()` (kết hợp tiếng rắm trầm hài hước qua `this.getAudioContext()` với chuỗi 5 nốt chuông pha lê lấp lánh `C6 - E6 - G6 - B6 - D7` tạo độ tương phản "vừa bựa vừa thơ mộng").
>        2. Trong `playGuaranteedPelicanFartBlastSfx(isToktMode = false)` (`src/modes/pelican/index.ts`), kiểm tra nghiêm ngặt `const cfg = store.getState().config; if (!cfg.soundOn || cfg.soundVolume <= 0) return;` và gọi trực tiếp `isToktMode ? soundEffects.playPelicanToktPinkMathFartSfx() : soundEffects.playCartoonFartBlast()`, xóa bỏ hoàn toàn việc tạo `new AudioContext()` thô bên ngoài `SoundEffectsManager`!
>
>    * **`4R-05` (`src/core/engine.ts`, `src/modes/aura-dog/index.ts` — Đồng bộ `calculateModeBudget` $\ge 90.000\text{ms}$ & Cập nhật `AuraDogMode.expectedDurationMs` khớp 100% với 4 Pha thực tế):**
>      + **Phát hiện kiểm toán**:
>        1. Trong `src/core/engine.ts` (dòng 71–78), hàm `calculateModeBudget(n)` có comment ghi `Nâng trần lên tối thiểu 90.000ms` nhưng code bên dưới vẫn viết `return Math.min(22000, Math.round(raw));`!
>        2. Trong `src/modes/aura-dog/index.ts` (dòng 1095–1105), hàm `AuraDogMode.expectedDurationMs(n, config)` vẫn tính theo công thức cũ (`dur1Ms + dur2Ms + totalCollectPhaseMs + dur4Ms`), trong khi hàm `run()` thực tế chạy 4 pha (`dur1Ms = 1050`, `dur2Ms = 1500 + (count - 1) * 620`, `dur3Ms = 1650`, `dur4Ms = 1850`).
>      + **Cách sửa bắt buộc**:
>        1. Trong `src/core/engine.ts`, sửa `calculateModeBudget(n)` nâng trần lên `90000` (`Math.min(90000, Math.max(25000, Math.round(raw)))`).
>        2. Trong `src/modes/aura-dog/index.ts`, cập nhật `expectedDurationMs(n, config)` tính đúng tổng 4 pha thực tế cộng `4000ms` đệm an toàn.
>
>    * **`4R-06` (`src/world/tokt-monument.ts`, `src/world/neu-backdrop.ts` — Tối ưu hóa Idle Ticker cho `TOKTSignatureMonument` & `FloatingOct20CelebrationFX` khi đang ẩn):**
>      + **Phát hiện kiểm toán**: Trong `TOKTSignatureMonument.updateIdle(elapsedSec)` (`src/world/tokt-monument.ts` dòng 234), vòng lặp tính `Math.sin` / `Math.cos` cho 12 ký hiệu toán học vẫn chạy ở mọi frame ngay cả khi `this.root.visible === false` (khi chưa bật chế độ `TOKT`).
>      + **Cách sửa bắt buộc**: Thêm chốt chặn `if (!this.root.visible) return;` ngay dòng đầu tiên của `TOKTSignatureMonument.updateIdle()`, và bổ sung phương thức `destroy()` dọn sạch các `Text` đã đăng ký.
>
>    * **`4R-07` (`src/audio/bgm-manager.ts` — Quản lý vòng đời `ObjectURL` khi thêm nhạc từ máy & Chống nhân đôi Timer Synth khi chuyển bài nhanh):**
>      + **Phát hiện kiểm toán**: Trong `BGMManager` (`src/audio/bgm-manager.ts`), khi người dùng tải nhiều file nhạc `.mp3` từ máy lên hoặc xóa track custom, các chuỗi `blob:` URL tạo từ `URL.createObjectURL(file)` chưa được thu hồi bằng `URL.revokeObjectURL()`, và khi chuyển đổi nhanh liên tiếp giữa các bài Synth cần đảm bảo dọn sạch `synthLoopTimer` trước khi khởi tạo timer mới.
>      + **Cách sửa bắt buộc**: Thêm hàm `removeCustomTrack(trackId)` có gọi `URL.revokeObjectURL(url)` cho các blob URL và khóa an toàn `stopSynthLoop()` trước mỗi lần `startSynthLoop()`.
>
>    * **`4R-08` (`test/phase4r-final-audit-and-optimization.test.ts` — Bộ Unit Test Tổng Kiểm Toán & Nghiệm Thu Cuối Cùng Phase 4.R):**
>      + Viết bộ test `test/phase4r-final-audit-and-optimization.test.ts` kiểm chứng tự động toàn bộ 7 hạng mục tối ưu & sửa lỗi trên (`4R-01` đến `4R-07`) và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 8/8 hạng mục trong `docs/handoff/PROGRESS_PHASE_4R.md` đã được tích `[x]`.

---

## PHẦN 2: BÁO CÁO TỔNG KIỂM TOÁN TOÀN DIỆN MÃ NGUỒN (FINAL CODEBASE AUDIT REPORT)

Qua rà soát trực tiếp 121 file mã nguồn và kiểm thử trong `FINAL_CODEBASE_SNAPSHOT.txt` (sau khi hoàn tất chuỗi nâng cấp từ Phase 4.A đến Phase 4.Q), kiến trúc cốt lõi của **"Ai Bị Hút?"** đã đạt độ hoàn thiện rất cao. Tuy nhiên, cuộc tổng kiểm toán cuối cùng đã phát hiện **7 lỗi tiềm ẩn & điểm nghẽn hiệu năng/bộ nhớ thực tế** cần được khóa chặt trong **Phase 4.R Master**:

| Mã | Mức độ | File & Dòng code thực tế | Chẩn đoán Gốc rễ từ Codebase hiện tại | Giải pháp Tối ưu hóa Triệt để trong Phase 4.R |
| :---: | :---: | :--- | :--- | :--- |
| **`4R-01`** | **Cao (Hiệu năng & An toàn luồng)** | `src/main.ts` (dòng 87–96) | • `globalEventBus.on('config:updated')` gọi `repopulateCrowd()` vô điều kiện.<br>• Kéo thanh trượt âm lượng `soundVolume`/`bgmVolume` hoặc đổi `pickCount` cũng phá hủy và dựng lại toàn bộ 45 `PersonSprite`.<br>• Nếu đổi setting khi đang chạy lượt bốc (`isRunning === true`), `repopulateCrowd()` xóa mất các sprite đang diễn hoạt! | • Chỉ gọi `repopulateCrowd()` khi `!store.getState().isRunning` VÀ cấu hình số lượng/hiển thị đám đông (`fillerCount`, `showZeroWeightInScene`) thực sự thay đổi.<br>• Nếu đổi `actorScale` khi idle thì gọi `scene.setActorScale()`. |
| **`4R-02`** | **Cao (Memory Leak & Font Sync)** | `src/world/style/font-sync.ts`, `victim-tokt-overlay.ts`, `underwater.ts`, `scene.ts`, `name-bubble.ts`, `tokt-monument.ts`, `ufo-actor.ts` | • `registeredPixiTexts: Set<Text>` trong `font-sync.ts` không xóa các `Text` tạm thời ngay lúc `.destroy()`, gây rò rỉ bộ nhớ.<br>• Còn sót **6 chỗ dùng `new Text(...)` thô và `fontWeight: '900'`** (`victim-tokt-overlay.ts` dòng 35, `underwater.ts` dòng 48, `scene.ts` dòng 267, `tokt-monument.ts` dòng 206, `name-bubble.ts` dòng 70/128, `ufo-actor.ts` dòng 215). | • Gắn `textNode.once('destroyed', ...)` tự động gỡ khỏi `registeredPixiTexts` ngay lập tức.<br>• Chuyển toàn bộ 6 vị trí còn sót sang `createSyncedPixiText(..., { fontWeight: '800' })` chuẩn Unicode `NFC`. |
| **`4R-03`** | **Nghiêm trọng (Logic khi `removeAfterPick = false`)** | `src/world/person-sprite.ts` (dòng 761), `claw/index.ts`, `pelican/index.ts`, `tsunami/index.ts`, `ufo/index.ts` | • Khi tắt *"Loại người trúng sau lượt"* (`removeAfterPick = false`), khối `finally` của `ClawMode` quên reset `isCaptured = false` làm người trúng đứng đơ vĩnh viễn ở vòng sau; `PelicanMode` quên bật lại `root.visible = true` và `isSpeechBlocked = false` làm người trúng tàng hình vĩnh viễn; `UfoMode` quên khôi phục quần/váy ngoài cho đám đông. | • Tạo hàm chuẩn `sprite.resetAfterRoundCleanup(restorePos)` trên `PersonSprite` khôi phục 100% cờ trạng thái, độ hiển thị, trang phục, tọa độ hợp lệ và gọi đồng bộ ở `finally` của cả 5 mode. |
| **`4R-04`** | **Cao (Audio Policy & TOKT SFX)** | `src/modes/pelican/index.ts` (dòng 815–870), `src/audio/sound-effects.ts` | • `playGuaranteedPelicanFartBlastSfx()` tự tạo `new AudioContext()` phát thẳng ra loa mà không kiểm tra `config.soundOn` hay `config.soundVolume` (tắt tiếng rồi vẫn kêu to!).<br>• Chế độ `TOKT` ở Bồ Nông chưa phát tiếng chuông lấp lánh pha tiếng rắm (`playPelicanToktPinkMathFartSfx`). | • Xóa `new AudioContext()` thô trong `pelican/index.ts`; định tuyến 100% qua `soundEffects.playCartoonFartBlast()` và `soundEffects.playPelicanToktPinkMathFartSfx()` tuân thủ `soundOn`, `soundVolume` & Master Limiter. |
| **`4R-05`** | **Trung bình (Đồng bộ Thời lượng)** | `src/core/engine.ts` (dòng 71–78), `src/modes/aura-dog/index.ts` (dòng 1095–1105) | • `calculateModeBudget()` vẫn kẹp `Math.min(22000, ...)` trái với comment `>= 90.000ms`.<br>• `AuraDogMode.expectedDurationMs()` vẫn tính theo công thức 3 pha cũ thay vì 4 pha thực tế. | • Cập nhật `calculateModeBudget` cho phép tới `90.000ms` và đồng bộ `AuraDogMode.expectedDurationMs` khớp 100% với tổng 4 pha thực tế. |
| **`4R-06`** | **Trung bình (Tối ưu CPU Idle)** | `src/world/tokt-monument.ts` (dòng 234) | • `TOKTSignatureMonument.updateIdle()` vẫn chạy vòng lặp lượng giác trên 12 `Text` mỗi frame ngay cả khi `this.root.visible === false`. | • Thêm chốt chặn `if (!this.root.visible) return;` ở đầu `updateIdle()` để tốn 0% CPU khi tắt chế độ `TOKT`. |
| **`4R-07`** | **Thấp (Quản lý RAM BGM)** | `src/audio/bgm-manager.ts` | • Các `ObjectURL` tạo cho nhạc `.mp3` tải từ máy cần hàm thu hồi `URL.revokeObjectURL()` khi xóa để giải phóng RAM. | • Bổ sung `revokeCustomTrackUrls()` và đảm bảo `stopSynthLoop()` sạch sẽ trước khi tạo timer mới. |

---

## PHẦN 3: CODE MẪU SỬA LỖI & TỐI ƯU HÓA CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4R-01`: Chặn `repopulateCrowd()` Chạy Thừa Khi Đổi Setting & Bảo Vệ Sprite Đang Diễn Hoạt (`src/main.ts`)

```typescript
// Trong src/main.ts (thay thế đoạn xử lý globalEventBus.on('config:updated') ở dòng 85–97):
let lastCrowdFillerCount = store.getState().config.fillerCount;
let lastShowZeroWeight = store.getState().config.showZeroWeightInScene;
let lastActorScale = store.getState().config.actorScale;
let pendingCrowdRepopulate = false;

globalEventBus.on('config:updated', (newCfg) => {
  // 1. Cập nhật tức thì các hiệu ứng cảnh nền nhẹ (0 phá hủy PersonSprite):
  const tributeOn = Boolean(
    newCfg.tributeBanner ?? (newCfg as any).oct20BannerOn ?? (newCfg as any).showTributeBanner
  );
  scene.setTributeBannerVisible(tributeOn);
  scene.setToktModeEnabled(Boolean(newCfg.toktMode));

  // 2. Nếu chỉ đổi kích thước nhân vật (actorScale) khi đang rảnh:
  if (newCfg.actorScale !== lastActorScale) {
    lastActorScale = newCfg.actorScale;
    if (!store.getState().isRunning) {
      scene.setActorScale(newCfg.actorScale);
    }
  }

  // 3. Kiểm tra xem các tham số cấu trúc đám đông có thực sự thay đổi hay không:
  const crowdStructureChanged =
    newCfg.fillerCount !== lastCrowdFillerCount ||
    newCfg.showZeroWeightInScene !== lastShowZeroWeight;

  if (!crowdStructureChanged) {
    // Kéo thanh trượt âm lượng, đổi pickCount, bật/tắt âm thanh, đổi mode...
    // TUYỆT ĐỐI KHÔNG gọi repopulateCrowd() để tránh giật lag và tránh reset vị trí người trên phố!
    return;
  }

  lastCrowdFillerCount = newCfg.fillerCount;
  lastShowZeroWeight = newCfg.showZeroWeightInScene;

  // 4. Bảo vệ tuyệt đối: Nếu đang trong lượt bốc (isRunning === true), hoãn repopulateCrowd() đến khi kết thúc vòng!
  if (store.getState().isRunning) {
    pendingCrowdRepopulate = true;
    return;
  }

  repopulateCrowd();
});

globalEventBus.on('round:finished', () => {
  if (pendingCrowdRepopulate) {
    pendingCrowdRepopulate = false;
    repopulateCrowd();
  }
});
```

---

### 3.2. Code mẫu `4R-02`: Triệt Tiêu Rò Rỉ Bộ Nhớ `registeredPixiTexts` & Đồng Bộ 100% `createSyncedPixiText` (`src/world/style/font-sync.ts` & 6 File Liên Quan)

```typescript
// 1. Trong src/world/style/font-sync.ts:
import { Text, TextStyle, type TextStyleOptions } from 'pixi.js';

export const SYNCED_APP_FONT_FAMILY = "'Nunito', 'Baloo 2', 'Segoe UI', Arial, sans-serif";

const registeredPixiTexts = new Set<Text>();
let fontReadyListenerAttached = false;

export function normalizeVietnameseText(input: string): string {
  return (input ?? '').normalize('NFC');
}

export function unregisterSyncedPixiText(txt: Text | null | undefined): void {
  if (txt) {
    registeredPixiTexts.delete(txt);
  }
}

export function getRegisteredPixiTextsCount(): number {
  for (const txt of Array.from(registeredPixiTexts)) {
    if (!txt || txt.destroyed) {
      registeredPixiTexts.delete(txt);
    }
  }
  return registeredPixiTexts.size;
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
  // 4R-02: Tự động gỡ khỏi Set ngay khi Text bị destroy để triệt tiêu 100% rò rỉ bộ nhớ qua nhiều vòng bốc!
  textNode.once?.('destroyed', () => {
    registeredPixiTexts.delete(textNode);
  });

  return textNode;
}
```

```typescript
// 2. Cập nhật 6 vị trí còn dùng `new Text` thô hoặc `fontWeight: '900'`:
// A. Trong src/world/victim-tokt-overlay.ts (dòng 35):
// Thay `new Text({ text: sym, style: { ..., fontWeight: '900' } })` bằng:
const t = createSyncedPixiText(sym, {
  fontSize: 20,
  fontWeight: '800',
  fill: col,
  stroke: { color: 0x6b3a5b, width: 4.0, join: 'round' },
});

// B. Trong src/modes/tsunami/underwater.ts (dòng 48):
// Thay `new Text({ text: symbols[i]!, style: { ..., fontWeight: '900' } })` bằng:
const txt = createSyncedPixiText(symbols[i]!, {
  fontSize: 26,
  fontWeight: '800',
  fill: colors[i % colors.length]!,
  stroke: { color: 0x6b3a5b, width: 4.2, join: 'round' },
});

// C. Trong src/world/scene.ts (`buildHighContrastWinnerPill` dòng 267):
// Thay `new Text({ text: name, style: ... })` bằng:
const txt = createSyncedPixiText(name, {
  fontSize: 26,
  fontWeight: '800',
  fill: 0x562b46,
  align: 'center',
});

// D. Trong src/world/tokt-monument.ts (`buildEvenlyDistributedMathSymbols` dòng 206):
// Thay `new Text({ text: symbols[i]!, style: ... })` bằng:
const txt = createSyncedPixiText(symbols[i]!, {
  fontSize: 16,
  fontWeight: '800',
  fill: colors[i % colors.length]!,
  stroke: { color: 0x6b3a5b, width: 3.0, join: 'round' },
});

// E. Trong src/world/name-bubble.ts (dòng 70 & 128) và src/modes/ufo/ufo-actor.ts (dòng 215):
// Dùng `createSyncedPixiText(...)` và `normalizeVietnameseText(...)` khi cập nhật `.text`.
```

---

### 3.3. Code mẫu `4R-03`: Khôi Phục Toàn Vẹn Trạng Thái Nhân Vật `resetAfterRoundCleanup()` Khi `removeAfterPick === false` (`src/world/person-sprite.ts` & 5 Mode)

```typescript
// 1. Trong src/world/person-sprite.ts — Thêm phương thức khôi phục toàn diện sau mỗi vòng bốc:
/**
 * 4R-03: Khôi phục toàn vẹn 100% trạng thái của PersonSprite trong khối `finally` của mọi Mode.
 * Đảm bảo khi `removeAfterPick === false`, các nhân vật vừa trúng giải hoặc vừa hoảng loạn
 * sẽ lập tức quay lại đi bộ bình thường trên vỉa hè, hiển thị rõ ràng, mặc lại đủ trang phục và phát thoại bình thường!
 */
public resetAfterRoundCleanup(restorePos?: { x: number; y: number }): void {
  this.isCaptured = false;
  this.isControlledByMode = false;
  this.isControlled = false;
  this.isPanicking = false;
  this.isStrugglingFloating = false;
  this.isSpeechBlocked = false;

  this.setFloatingOffset(0, 0, 1, 1);
  this.restoreOuterBottomsAfterRound();
  this.unlockPose();
  this.resetPose();
  this.clearClothingGag();

  this.root.visible = true;
  this.root.alpha = 1;
  this.root.rotation = 0;
  this.root.scale.set(1, 1);
  this.root.tint = 0xffffff;

  if (this.built?.root) {
    this.built.root.y = 0;
    this.built.root.rotation = 0;
  }

  this.nameBubble.setHighlightedWinnerStyle(false);
  this.nameBubble.renderable = true;
  this.nameBubble.visible = true;
  this.nameBubble.alpha = 1;
  this.nameBubble.scale.set(1, 1);

  if (restorePos && Number.isFinite(restorePos.x) && Number.isFinite(restorePos.y)) {
    this.x = Math.max(60, Math.min(1860, restorePos.x));
    this.y = Math.max(296, Math.min(784, restorePos.y));
  } else {
    this.x = Math.max(60, Math.min(1860, Number.isFinite(this.x) ? this.x : 960));
    this.y = Math.max(296, Math.min(784, Number.isFinite(this.y) ? this.y : 520));
  }

  this.root.position.set(this.x, this.y);
  if (Math.abs(this.vx) < 0.05) {
    this.vx = (this.direction >= 0 ? 1 : -1) * 0.45;
  }
}
```

```typescript
// 2. Trong khối `finally` của cả 5 Mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`):
// Gọi `sp.resetAfterRoundCleanup(initialPos)` cho toàn bộ `allSprites` / `chosenSprites`
// và trả `sp.root` về `charactersContainer` nếu đã reparent sang layer của mode!
```

---

### 3.4. Code mẫu `4R-04`: Định Tuyến 100% Âm Thanh Quả Rắm Bồ Nông (Thường & TOKT) Qua `SoundEffectsManager` Tuân Thủ `soundOn` & `soundVolume` (`src/audio/sound-effects.ts`, `src/modes/pelican/index.ts`)

```typescript
// 1. Trong src/audio/sound-effects.ts — Thêm hàm âm thanh Rắm Hồng Toán Học & Hoa Anh Đào cho chế độ TOKT:
/**
 * 4R-04 & 4Q-04: Âm thanh Quả Rắm Hồng Hoa Anh Đào & Ký Hiệu Toán Học (Độc quyền Chế độ TOKT ở Mode Bồ Nông)
 * - Kết hợp tiếng rắm trầm hài hước với chuỗi Chuông Pha Lê Lấp Lánh (Magical Sakura Sparkle Chime),
 *   đi qua getAudioContext() để tuân thủ 100% config.soundOn, config.soundVolume và Master Limiter!
 */
public playPelicanToktPinkMathFartSfx(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;

  // Lớp 1: Tiếng rắm hoạt hình trầm ấm nền:
  this.playCartoonFartBlast();

  // Lớp 2: Chuỗi 5 nốt Chuông Hoa Anh Đào & Toán Học lấp lánh (C5 - E5 - G5 - B5 - E6):
  const now = ctx.currentTime;
  const sparkleNotes = [523.25, 659.25, 783.99, 987.77, 1318.51];
  sparkleNotes.forEach((freq, idx) => {
    const t0 = now + 0.04 + idx * 0.065;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t0);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, t0);

    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(0.055, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t0);
    osc.stop(t0 + 0.38);
  });
}
```

```typescript
// 2. Trong src/modes/pelican/index.ts — Thay thế hàm playGuaranteedPelicanFartBlastSfx():
export function playGuaranteedPelicanFartBlastSfx(isToktMode = false): void {
  try {
    if (isToktMode && typeof soundEffects.playPelicanToktPinkMathFartSfx === 'function') {
      soundEffects.playPelicanToktPinkMathFartSfx();
    } else {
      soundEffects.playCartoonFartBlast?.();
    }
  } catch {
    // ignore headless
  }
}
// Và tại Pha 2 của PelicanMode.run(ctx) khi phát nổ quả rắm:
playGuaranteedPelicanFartBlastSfx(Boolean(ctx.config.toktMode));
```

---

### 3.5. Code mẫu `4R-05`, `4R-06` & `4R-07`: Đồng Bộ `calculateModeBudget` + `AuraDogMode.expectedDurationMs`, Tối Ưu Idle `TOKTSignatureMonument` & Quản Lý BGM `ObjectURL`

```typescript
// 1. Trong src/core/engine.ts (dòng 71–78):
export function calculateModeBudget(n: number): number {
  const safeN = Math.max(1, n);
  const raw = (8.0 + 2.2 * safeN) * 1000;
  // 4R-05: Đồng bộ trần 90.000ms đúng như thiết kế để không bao giờ cắt ngang các mode khi bốc đông người:
  return Math.min(90000, Math.max(22000, Math.round(raw)));
}

// 2. Trong src/modes/aura-dog/index.ts (dòng 1095–1105):
expectedDurationMs(n: number, config?: any): number {
  let dramaFactor = 1.0;
  if (config?.dramaLevel === 'thap') dramaFactor = 0.75;
  if (config?.dramaLevel === 'cao') dramaFactor = 1.25;
  const count = Math.max(1, n);
  const dur1Ms = Math.round(1050 * dramaFactor);
  const dur2Ms = Math.round((1500 + Math.max(0, count - 1) * 620) * dramaFactor);
  const dur3Ms = Math.round(1650 * dramaFactor);
  const dur4Ms = Math.round(1850 * dramaFactor);
  return dur1Ms + dur2Ms + dur3Ms + dur4Ms + 4000;
}

// 3. Trong src/world/tokt-monument.ts (TOKTSignatureMonument.updateIdle):
public updateIdle(elapsedSec: number): void {
  // 4R-06: Không tốn CPU tính toán sin/cos cho 12 Text khi Đài TOKT đang ẩn (!config.toktMode):
  if (!this.root.visible) return;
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
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4R.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.R MASTER (TỔNG KIỂM TOÁN & TỐI ƯU HÓA CUỐI CÙNG) — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4R.md` | Đặc tả gốc: `docs/phases/PHASE_4R_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4R-01** | Chặn `repopulateCrowd()` chạy thừa khi đổi các setting không liên quan (`soundVolume`, `bgmVolume`, `pickCount`, `toktMode`...) & hoãn an toàn nếu đang chạy lượt bốc (`isRunning === true`) | `animation-performance`, `break-ui` | [ ] | `src/main.ts` | Kéo thanh trượt âm lượng hoặc đổi số người bốc mượt 60fps, không rebuild lại 45 `PersonSprite` |
| **4R-02** | Tự động gỡ `Text` đã `.destroy()` khỏi `registeredPixiTexts` (`font-sync.ts`) & Chuyển toàn bộ 6 vị trí `new Text` thô / `fontWeight: '900'` còn sót sang `createSyncedPixiText` (`fontWeight: '800'`) | `design-taste-frontend`, `impeccable`, `animation-performance` | [ ] | `font-sync.ts`, `victim-tokt-overlay.ts`, `underwater.ts`, `scene.ts`, `tokt-monument.ts`, `name-bubble.ts`, `ufo-actor.ts` | 0 rò rỉ `Text` trong `registeredPixiTexts`; 100% chữ Canvas đồng bộ font chuẩn tiếng Việt NFC |
| **4R-03** | Cài đặt `PersonSprite.resetAfterRoundCleanup()` & gọi trong `finally` của cả 5 mode để khôi phục 100% trạng thái đi bộ, độ hiển thị, trang phục và thoại khi `removeAfterPick === false` | `review-animations`, `break-ui` | [ ] | `person-sprite.ts`, `modes/ufo/index.ts`, `modes/claw/index.ts`, `modes/pelican/index.ts`, `modes/tsunami/index.ts`, `modes/aura-dog/index.ts` | Khi tắt "Loại người trúng sau lượt", người vừa trúng ở mọi mode quay lại đi bộ và phát thoại bình thường ở lượt sau |
| **4R-04** | Xóa `new AudioContext()` vượt rào trong `PelicanMode`; định tuyến qua `soundEffects.playCartoonFartBlast()` & `playPelicanToktPinkMathFartSfx()` tuân thủ 100% `soundOn`, `soundVolume` và Master Limiter | `improve-animations`, `break-ui` | [ ] | `modes/pelican/index.ts`, `sound-effects.ts` | Khi tắt âm thanh (`soundOn = false`), Bồ Nông im lặng 100%; khi bật TOKT có tiếng chuông lấp lánh pha tiếng rắm |
| **4R-05** | Đồng bộ `calculateModeBudget` ($\le 90.000\text{ms}$) trong `engine.ts` & Cập nhật `AuraDogMode.expectedDurationMs` khớp chính xác với 4 pha thực tế | `review-animations` | [ ] | `core/engine.ts`, `modes/aura-dog/index.ts` | `calculateModeBudget` và `AuraDogMode.expectedDurationMs` trả về đúng thời lượng 4 pha thực tế |
| **4R-06** | Tối ưu hóa Idle Ticker cho `TOKTSignatureMonument.updateIdle()`: ngắt tính toán lượng giác ngay khi `!this.root.visible` và dọn sạch tài nguyên khi `destroy()` | `animation-performance` | [ ] | `world/tokt-monument.ts` | Khi tắt chế độ TOKT, `TOKTSignatureMonument.updateIdle()` tốn 0% CPU |
| **4R-07** | Quản lý vòng đời `ObjectURL` (`URL.revokeObjectURL`) cho nhạc nền custom tải từ máy & khóa an toàn timer Synth trong `BGMManager` | `animation-performance`, `break-ui` | [ ] | `audio/bgm-manager.ts` | Xóa hoặc thay thế nhạc custom thu hồi sạch `blob:` URL, không trùng lặp timer Synth |
| **4R-08** | Viết bộ Unit Test Tổng Kiểm Toán Cuối Cùng (`test/phase4r-final-audit-and-optimization.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4r-final-audit-and-optimization.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
