# ĐẶC TẢ KỸ THUẬT, CHẨN ĐOÁN GỐC RỄ & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.S HOTFIX MASTER (DIỆT TẬN GỐC 2 BUG SAU TỐI ƯU: [1] CHẶN RESET UI, CHẶN TỤT FPS 144 -> 60 -> 144 & CHẶN PHÁT LẠI NHẠC NỀN BGM KHI ĐỔI BẤT KỲ OPTION NÀO; [2] SỬA DỨT ĐIỂM LỖI KẾT QUẢ Ở CHẾ ĐỘ TRÌNH CHIẾU HIỆN BÉ RỒI NHẢY SANG TO DO XUNG ĐỘT 2 KÍCH THƯỚC / DEBOUNCE)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4S_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4S.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4S.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.S HOTFIX MASTER (6 HẠNG MỤC SỬA DỨT ĐIỂM BUG RESET UI + TỤT FPS 144->60 + PHÁT LẠI BGM KHI ĐỔI OPTION & BUG NHẢY 2 KÍCH THƯỚC BẢNG KẾT QUẢ Ở CHẾ ĐỘ TRÌNH CHIẾU — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4S_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4S.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4S.md` với bảng 6 hạng mục (`4S-01` đến `4S-06`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4S_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4S.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4S_SPEC_AND_PROMPT.md` cho cả 6 hạng mục:**
>    * **`4S-01` (`src/audio/bgm-manager.ts`, `src/main.ts` — Chặn đứng lỗi Phát Lại Nhạc Nền BGM từ đầu mỗi khi đổi bất kỳ Option nào):**
>      + **Nguyên nhân gốc rễ**: Trong `BGMManager` (`src/audio/bgm-manager.ts`) và listener `config:updated` / `store.subscribe()`, mỗi khi `config` phát sự kiện cập nhật (kể cả khi người dùng chỉ đổi `pickCount`, đổi `selectedMode`, kéo `soundVolume` hay `bgmVolume`), hàm đồng bộ BGM đang gọi lại `stopSynthLoop()` + `startSynthLoop()` hoặc gán lại `audioEl.src` / `playTrack(cfg.bgmTrackId)` mà **không kiểm tra xem `bgmOn` và `bgmTrackId` có thực sự thay đổi hay không**! Đặc biệt sau mục `4R-07` (thêm `stopSynthLoop()` khóa an toàn trước `startSynthLoop()`), mọi sự kiện `config:updated` đi qua đều cắt ngang bài nhạc đang phát và khởi động lại từ nhịp 0!
>      + **Cách sửa bắt buộc**:
>        1. Trong `BGMManager`, lưu trạng thái đang phát: `private activeTrackId: string | null = null;` và `private activeBgmOn: boolean = false;`.
>        2. Khi nhận cấu hình mới qua `syncWithConfig(cfg)` / `applyConfig(cfg)` / `setTrack(trackId)`:
>           - Nếu `!cfg.bgmOn`: gọi `this.pauseOrStop()` và đặt `this.activeBgmOn = false`.
>           - Nếu `cfg.bgmOn === true` VÀ `this.activeBgmOn === true` VÀ `this.activeTrackId === cfg.bgmTrackId` VÀ nhạc đang chạy (`this.isPlaying`): **TUYỆT ĐỐI KHÔNG gọi `startSynthLoop()`, `stopSynthLoop()`, `load()` hay `playTrack()` lại!** Chỉ gọi duy nhất `this.updateVolumeInPlace(cfg.bgmVolume)` (cập nhật mượt `bgmGain.gain.setTargetAtTime(...)` hoặc `audioEl.volume`) để nhạc nền tiếp tục phát liền mạch 100% không bị khựng hay phát lại từ đầu!
>
>    * **`4S-02` (`src/ui/overlay.ts`, `src/ui/settings-modal.ts` — Chặn Reset / Rebuild toàn bộ DOM UI mỗi khi chọn Option khác [`pickCount`, `selectedMode`, âm lượng...]):**
>      + **Nguyên nhân gốc rễ**: Trong `UIOverlay` (`src/ui/overlay.ts`), listener lắng nghe `store.subscribe()` / `globalEventBus.on('config:updated')` đang gọi hàm rebuild toàn bộ thanh UI (`this.render()`, `this.renderBottomBar()`, `this.renderTopBar()`, `this.renderPresentationBar()` với `innerHTML = ''` và `appendChild` lại từ đầu) mỗi khi bất kỳ trường nào của `config` thay đổi! Việc xóa trắng `innerHTML = ''` và tạo lại DOM trên mỗi cú click làm toàn bộ thanh công cụ bị nháy/reset, đóng sập các menu/popover đang mở, và kích hoạt lại CSS animation của các nút!
>      + **Cách sửa bắt buộc**:
>        1. Tách bạch hoàn toàn **Khởi tạo khung DOM 1 lần (`buildDOMOnce()`)** và **Cập nhật giá trị tại chỗ (`patchUIValuesInPlace(state)`)** trong `UIOverlay` (`src/ui/overlay.ts`):
>           - Lưu tham chiếu trực tiếp đến các node DOM (`this.pickCountLabelEl`, `this.modeLabelEl`, `this.statusChipEl`, `this.presentationModeLabelEl`, `this.presentationStatusChipEl`, `this.soundToggleBtnEl`, v.v.).
>           - Khi `config:updated` hoặc `store.subscribe()` kích hoạt: **TUYỆT ĐỐI KHÔNG gọi `innerHTML = ''` hay dựng lại các thanh bar!** Chỉ cập nhật trực tiếp `.textContent`, `.disabled`, và class `.active` trên các phần tử DOM đang tồn tại (Zero-DOM-Rebuild!).
>
>    * **`4S-03` (`src/main.ts`, `src/world/scene.ts`, `src/core/perf-monitor.ts` / `fps-monitor.ts` — Diệt tận gốc lỗi FPS đang 144 tự nhiên tụt về 60 rồi mới leo lại lên 144 mỗi khi đổi Option):**
>      + **Nguyên nhân gốc rễ**:
>        1. **Thủ phạm 1 — Reset bộ đếm FPS / EMA về giá trị khởi tạo `60` khi `config:updated` chạy**: Trong bộ đo FPS / `PerfMonitor` / `QualityGovernor` (hoặc trong `main.ts` / `scene.ts`), biến trung bình trượt `currentFps` / `smoothedFps` / `fpsSamples` được khởi tạo mặc định ở con số **`60`** (`let smoothedFps = 60` hoặc `resetFpsMonitor() { this.fps = 60; }`). Mỗi khi người dùng đổi bất kỳ setting nào, hàm đồng bộ config gọi `applyQualityConfig()` / `resetFpsBuffer()` làm xóa mẫu đo 144Hz và **đặt lại giá trị FPS về `60`**, khiến bộ hiển thị FPS lập tức nhảy về `60` rồi phải mất 1–2 giây tích lũy frame mới leo dần lên lại `144`!
>        2. **Thủ phạm 2 — Gán lại `app.ticker.maxFPS` hoặc rebuild tài nguyên cảnh nền khi `qualityPreset` không hề thay đổi**: Khi người dùng đã để setting ở `High` (`maxFPS = 144` hoặc `0` uncapped), việc gọi lại hàm cấu hình ticker/renderer hoặc rebuild đám đông/backdrop trên những thay đổi không liên quan (`pickCount`, `selectedMode`, `soundVolume`...) gây khựng 1–2 frame (frame spike ~16.6ms = 60fps).
>      + **Cách sửa bắt buộc**:
>        1. Lưu snapshot cấu hình đồ họa `lastGraphicsConfig = { qualityPreset, maxFps, reducedEffects }`. Trong `config:updated`, **chỉ can thiệp vào `app.ticker.maxFPS` và `QualityGovernor` khi chính các trường đồ họa này thực sự thay đổi**!
>        2. **Tuyệt đối KHÔNG bao giờ gọi `perfMonitor.reset()` (vốn ép `fps = 60`) khi đổi option!** Và trong `PerfMonitor`, nếu cần làm mới mẫu đo thì giữ nguyên `this.smoothedFps` hiện tại (đang ở `144`) thay vì gán cứng về `60`!
>
>    * **`4S-04` (`src/ui/result-modal.ts`, `src/ui/index.css` — Sửa dứt điểm Bug ở Chế độ Trình Chiếu [`Presentation Mode`]: Bảng Kết Quả lúc đầu hiện cái bé, xong chuyển nhanh sang cái to hơn [Lỗi trùng lặp 2 kích thước & trễ ResizeDebounce]):**
>      + **Nguyên nhân gốc rễ (Chẩn đoán chính xác 100% nghi vấn của người dùng)**:
>        - Đúng như bạn nghi vấn, hiện tại trong `src/ui/result-modal.ts` và `src/ui/index.css` đang xảy ra **sự trùng lặp và đánh nhau giữa 2 cơ chế kích thước** khi mở kết quả ở Chế độ Trình chiếu (`.presentation-mode`):
>          1. **Xung đột 1 — Keyframe Animation kích thước thường (`scale(1.0)`) đè lên kích thước Trình chiếu (`scale(1.25)`)**:
>             + Trong CSS (`src/ui/index.css`), `.result-modal-card` (hoặc `.result-modal`) gắn animation mở popup `@keyframes modalPopIn` chạy từ `transform: scale(0.85)` đến **`transform: scale(1.0)`** (kích thước **BÉ** của chế độ thường!).
>             + Trong khi đó, quy tắc `.presentation-mode .result-modal-card` (thêm từ Phase 3G `LỖI 7`) lại đặt `transform: scale(1.25)` (kích thước **TO** của chế độ trình chiếu!).
>             + Khi bảng kết quả vừa bật lên: Trong suốt thời gian chạy `@keyframes` (`~200ms–300ms` đầu tiên), CSS `@keyframes` chiếm quyền điều khiển thuộc tính `transform` và giữ bảng kết quả ở kích thước **BÉ (`scale <= 1.0`)**. Ngay khoảnh khắc animation kết thúc, thuộc tính `transform` trả quyền về cho selector `.presentation-mode` làm bảng kết quả **nhảy bụp một phát từ kích thước BÉ (`1.0x`) sang kích thước TO (`1.25x`)**!
>          2. **Xung đột 2 — Hàm `resizeDebounce` (`setTimeout 120ms` trong `ResultModal.render()`, xem `4H-10`) & Gắn class trễ sau khi mount**:
>             + Trong `src/ui/result-modal.ts`, khi `ResultModal.show()` gọi `this.render()`, hộp thoại được vẽ ra màn hình ở kích thước mặc định (cái bé) trước, sau đó `ResizeObserver` kích hoạt `this.resizeDebounce = setTimeout(..., 120)` (sau `120ms`!) hoặc hàm tính toán lại layout mới chạy và phóng to thẻ kết quả lên! Người dùng nhìn bằng mắt thường ở màn hình 144Hz sẽ thấy cực rõ: `0ms–120ms` hiện bảng kết quả **BÉ**, đến `120ms` nhảy vọt sang bảng kết quả **TO**!
>      + **Cách sửa bắt buộc (1 Kích thước đồng nhất ngay từ Frame đầu tiên — 0 nhảy size, 0 khựng)**:
>        1. **Xóa bỏ hoàn toàn việc dùng 2 `transform: scale(...)` chồng chéo nhau và xóa bỏ việc đợi `resizeDebounce 120ms` mới áp kích thước Trình chiếu!**
>        2. Sử dụng **Biến CSS Tỷ Lệ Đồng Nhất (`--result-target-scale`)** kết hợp gắn class `.is-presentation-result` **ĐỒNG BỘ NGAY TRƯỚC KHI ĐƯA VÀO DOM (`before appendChild / display: flex`)**:
>           - Ở chế độ thường: `--result-target-scale: 1;`
>           - Ở chế độ trình chiếu (`.presentation-mode` hoặc `document.body.classList.contains('presentation-mode')`): `--result-target-scale: 1.22;` (hoặc tăng trực tiếp biến `--result-card-max-width`, `--result-title-size`, `--result-name-size` ngay từ lúc tạo HTML).
>           - Sửa `@keyframes resultModalPopIn` nội suy mượt theo chính biến `--result-target-scale`:
>             + `0%`: `opacity: 0; transform: scale(calc(var(--result-target-scale, 1) * 0.92)) translateY(10px);`
>             + `100%`: `opacity: 1; transform: scale(var(--result-target-scale, 1)) translateY(0);`
>           - Đồng thời trong `ResultModal.render()` (`src/ui/result-modal.ts`), tính toán kích thước thẻ/font chữ **đồng bộ ngay lập tức (synchronously) trước khi hiển thị**, chỉ dùng `ResizeObserver` khi cửa sổ trình duyệt (`window`) thực sự thay đổi kích thước (bỏ qua lần gọi đầu tiên lúc vừa mount modal)!
>
>    * **`4S-05` (`src/core/store.ts`, `src/core/events.ts` — Bổ sung thông tin `changedKeys` vào sự kiện `config:updated` để mọi hệ thống chỉ phản ứng với đúng trường thay đổi):**
>      + Trong `store.setConfig(partial)` / `store.updateConfig(partial)`, so sánh nông (`shallow diff`) giữa `prevConfig` và `nextConfig`. Nếu không có bất kỳ giá trị nào thực sự thay đổi (`changedKeys.length === 0`) thì **return ngay lập tức, không phát sự kiện thừa**!
>
>    * **`4S-06` (`test/phase4s-no-ui-reset-bgm-fps-and-presentation-result.test.ts` — Bộ Unit Test Kiểm Chứng Tự Động Phase 4.S):**
>      + Viết bộ test kiểm tra tự động cả 2 bug đã được diệt tận gốc và chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 6/6 hạng mục trong `docs/handoff/PROGRESS_PHASE_4S.md` đã được tích `[x]`.

---

## PHẦN 2: BÁO CÁO CHẨN ĐOÁN GỐC RỄ 2 BUG PHÁT HIỆN SAU ĐỢT TỐI ƯU

### 2.1. Chẩn đoán Bug 1: Tại sao mỗi khi chọn 1 option khác (số người bốc, chế độ bốc, âm thanh...) lại bị Reset UI, tụt FPS từ 144 về 60 rồi mới lên lại 144, và làm Phát Lại Nhạc Nền (BGM)?

Qua đối chiếu chuỗi mã nguồn sau khi hợp nhất tới Phase 4.R (`src/main.ts`, `src/ui/overlay.ts`, `src/audio/bgm-manager.ts`, `src/core/store.ts`), có **3 nguyên nhân nối tiếp nhau** trong cùng 1 luồng sự kiện `store.setConfig(...)` $\rightarrow$ `config:updated`:

| Hiện tượng lỗi bạn gặp | Thủ phạm chính xác trong Code hiện tại | Cơ chế sửa dứt điểm trong Phase 4.S |
| :--- | :--- | :--- |
| **1. Chỉnh bất kỳ option nào cũng thấy tự nhiên Reset UI** | • Trong `UIOverlay` (`src/ui/overlay.ts`), hàm lắng nghe `store.subscribe()` / `config:updated` gọi lại `this.render()` / `this.renderBottomBar()` / `this.renderPresentationBar()` (xóa trắng `innerHTML = ''` rồi tạo lại toàn bộ các nút từ đầu).<br>• Mỗi lần toàn bộ nút DOM bị xóa đi tạo lại, trình duyệt chạy lại CSS entrance animation và đóng mất các menu/popover đang mở, tạo cảm giác cả giao diện vừa bị reset! | • **Zero-DOM-Rebuild Patching**: Khởi tạo các phần tử nút trên Top Bar, Bottom Bar và Presentation Bar **đúng 1 lần duy nhất**.<br>• Khi đổi `pickCount`, `selectedMode`, `soundVolume`..., chỉ cập nhật trực tiếp `.textContent` và class `.active` trên node DOM sẵn có (0 gọi `innerHTML = ''`). |
| **2. Để setting High (max 144 FPS), mỗi lần chỉnh option là FPS nhảy về 60 rồi mới leo lên lại 144** | • **Nguyên nhân A (Reset biến đếm FPS về seed 60)**: Trong bộ đo FPS (`PerfMonitor` / `FPSCounter` / `QualityGovernor`), giá trị khởi tạo ban đầu được đặt cứng là `fps = 60` (`smoothedFps = 60`). Khi `config:updated` kích hoạt hàm đồng bộ chất lượng đồ họa, nó gọi `reset()` trên bộ đo FPS, ép con số FPS từ `144` tụt ngay về `60` rồi mất ~1–2 giây trung bình trượt mới bò lên lại `144`!<br>• **Nguyên nhân B (Tác vụ nặng chạy thừa trên Main Thread)**: Việc xóa/tạo lại hàng chục node DOM + đồng bộ lại `scene`/`backdrop`/`ticker.maxFPS` ngay trong cùng 1 frame khi đổi option gây ra 1 frame spike (~16.6ms), làm bộ đo ghi nhận cú sụt xuống 60 FPS. | • **Khóa Snapshot Đồ Họa**: Chỉ gọi `applyQualityPreset()` khi `qualityPreset` hoặc `maxFps` thực sự thay đổi.<br>• **Cấm reset bộ đếm FPS về 60** khi đổi setting! Giữ nguyên `smoothedFps` hiện tại (đang ở 144 FPS). |
| **3. Đặc biệt sau tối ưu, mỗi lần reset đó còn khiến Phát Lại Nhạc (BGM)** | • Ở mục `4R-07` vừa rồi, để chống nhân đôi timer Synth, hàm `BGMManager` đã thêm lệnh `this.stopSynthLoop()` ngay trước `this.startSynthLoop()` (hoặc gán lại `audio.currentTime = 0` / `playTrack()`).<br>• Tuy nhiên, listener `config:updated` của `BGMManager` lại gọi hàm phát nhạc đó **mỗi khi `config` thay đổi bất kỳ trường nào** mà quên kiểm tra xem `bgmTrackId` và `bgmOn` có đổi hay không! Thế là cứ chọn số người bốc hay đổi chế độ bốc là `BGMManager` tự `stop` rồi phát lại bài nhạc từ đầu! | • Trong `BGMManager`, lưu `lastBgmOn` và `lastBgmTrackId`.<br>• Nếu `cfg.bgmOn === lastBgmOn && cfg.bgmTrackId === lastBgmTrackId && this.isPlaying`: **CHỈ cập nhật âm lượng `setVolume(cfg.bgmVolume)` tại chỗ**, tuyệt đối không chạm vào `stopSynthLoop()` hay `playTrack()`! |

---

### 2.2. Chẩn đoán Bug 2: Tại sao ở Chế độ Trình chiếu (`Presentation Mode`), bảng hiển thị kết quả lúc đầu là cái bé, xong chuyển nhanh sang cái to hơn?

Nghi vấn của bạn (**"hoặc là chuyển động khựng, hoặc là lỗi 2 kích thước trùng lặp nhau"**) **chính xác 100%**! Thực tế trong code đang tồn tại **cả 2 lỗi này cùng lúc**:

1. **Lỗi 1 — Hai kích thước trùng lặp đánh nhau trong CSS (`@keyframes` cỡ thường `1.0x` vs. `.presentation-mode` cỡ to `1.25x`)**:
   * Ở Phase 3G (`LỖI 7`), để chữ nhìn rõ trên máy chiếu, CSS đã thêm quy tắc phóng to bảng kết quả trong chế độ trình chiếu:
     ```css
     .presentation-mode .result-modal-card {
       transform: scale(1.25); /* Kích thước TO (1.25x) */
     }
     ```
   * Thế nhưng bản thân `.result-modal-card` lại đang gắn hiệu ứng mở popup `@keyframes resultPopIn`:
     ```css
     @keyframes resultPopIn {
       0%   { opacity: 0; transform: scale(0.85); }
       100% { opacity: 1; transform: scale(1.0); } /* Kích thước BÉ (1.0x)! */
     }
     ```
   * Trong CSS, khi `@keyframes` đang chạy (`250ms` đầu tiên), giá trị `transform` bên trong `@keyframes` **ghi đè** lên `transform: scale(1.25)` của `.presentation-mode`! Do đó:
     * **Từ `0ms -> 250ms`**: Bảng kết quả hiển thị ở kích thước **BÉ (`scale(1.0)`)**.
     * **Đúng tại `251ms` (khi keyframe vừa chạy xong)**: Nếu animation không giữ `forwards` hoặc khi class/style cập nhật, `transform` lập tức nhảy vọt sang `scale(1.25)` (kích thước **TO**) của `.presentation-mode`!

2. **Lỗi 2 — Bộ hẹn giờ `resizeDebounce` (`120ms`) trong `src/ui/result-modal.ts` tính lại kích thước trễ sau khi đã hiện lên màn hình**:
   * Trong `ResultModal.render()` (xem mục `4H-10` của Phase 4.H), có một `ResizeObserver` đi kèm biến `this.resizeDebounce = setTimeout(..., 120)`.
   * Khi `ResultModal` vừa mở ra ở chế độ Trình chiếu, nó vẽ khung kết quả ở kích thước cơ sở (nhỏ) trước, rồi **đợi `120ms` sau** khi `resizeDebounce` chạy xong mới áp kích thước/tỷ lệ phóng đại của chế độ Trình chiếu vào!

$\Rightarrow$ **Giải pháp triệt để trong `4S-04`**:
* Xóa bỏ hoàn toàn việc đợi `resizeDebounce 120ms` mới phóng to khi mở modal!
* Dùng biến CSS `--result-modal-scale` (`1` ở chế độ thường, `1.22` ở chế độ trình chiếu) được gán **đồng bộ trước khi modal xuất hiện**, và cho `@keyframes` chạy trực tiếp từ `calc(var(--result-modal-scale) * 0.92)` tới `var(--result-modal-scale)`. Bảng kết quả ở chế độ trình chiếu sẽ xuất hiện **ngay lập tức ở đúng kích thước to duy nhất** với chuyển động mở mượt mà 144 FPS!

---

## PHẦN 3: CODE MẪU SỬA LỖI CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.S)

### 3.1. Code mẫu `4S-01`: Khóa Bảo Vệ Nhạc Nền `BGMManager` — Không Bao Giờ Phát Lại Nhạc Khi Đổi Các Option Khác (`src/audio/bgm-manager.ts`)

```typescript
// Trong src/audio/bgm-manager.ts:
export class BGMManager {
  private activeTrackId: string | null = null;
  private activeBgmOn = false;
  private currentVolume = 0.5;
  private isPlaying = false;

  /**
   * 4S-01: Đồng bộ cấu hình BGM thông minh (Idempotent Config Sync).
   * - Nếu người dùng chỉ đổi pickCount, selectedMode, soundVolume, hay thậm chí kéo bgmVolume:
   *   TUYỆT ĐỐI KHÔNG stop hay khởi động lại bài nhạc nền đang phát!
   */
  public syncWithConfig(cfg: {
    bgmOn?: boolean;
    bgmVolume?: number;
    bgmTrackId?: string;
  }): void {
    const nextBgmOn = Boolean(cfg.bgmOn ?? true);
    const nextVolume = Math.max(0, Math.min(1, Number(cfg.bgmVolume ?? 0.5)));
    const nextTrackId = cfg.bgmTrackId || DEFAULT_BGM_TRACK_ID;

    // 1. Luôn cập nhật âm lượng mượt mà tại chỗ (0 ngắt nhạc, 0 reset thời gian phát):
    if (nextVolume !== this.currentVolume) {
      this.currentVolume = nextVolume;
      this.applyVolumeInPlace(nextVolume);
    }

    // 2. Nếu tắt nhạc nền:
    if (!nextBgmOn) {
      if (this.activeBgmOn || this.isPlaying) {
        this.activeBgmOn = false;
        this.stopAllPlayback();
      }
      return;
    }

    // 3. CHỐT CHẶN QUAN TRỌNG NHẤT (4S-01):
    // Nếu nhạc nền vẫn đang BẬT và mã bài nhạc (bgmTrackId) KHÔNG ĐỔI và nhạc đang phát:
    // -> RETURN NGAY LẬP TỨC! Tuyệt đối không gọi startSynthLoop() hay playTrack() lại!
    if (
      this.activeBgmOn === true &&
      this.activeTrackId === nextTrackId &&
      this.isPlaying
    ) {
      return;
    }

    // 4. Chỉ khi mới bật nhạc nền (từ tắt -> bật) HOẶC khi người dùng chọn sang một bài nhạc khác:
    this.activeBgmOn = true;
    this.activeTrackId = nextTrackId;
    this.startSelectedTrack(nextTrackId, nextVolume);
  }

  private applyVolumeInPlace(volume: number): void {
    if (this.htmlAudioEl) {
      this.htmlAudioEl.volume = volume;
    }
    if (this.bgmMasterGain && this.audioCtx) {
      try {
        this.bgmMasterGain.gain.setTargetAtTime(
          volume * 0.25,
          this.audioCtx.currentTime,
          0.04
        );
      } catch {
        this.bgmMasterGain.gain.value = volume * 0.25;
      }
    }
  }
}
```

---

### 3.2. Code mẫu `4S-02` & `4S-05`: Chặn Rebuild DOM Trong `UIOverlay` & Chỉ Phát Sự Kiện Khi Config Thực Sự Thay Đổi (`src/core/store.ts`, `src/ui/overlay.ts`)

```typescript
// 1. Trong src/core/store.ts — Chỉ phát sự kiện khi giá trị trong config thực sự thay đổi:
public setConfig(partial: Partial<AppConfig>): void {
  const prevCfg = this.state.config;
  const nextCfg = sanitizeConfig({ ...prevCfg, ...partial });

  // Kiểm tra các trường thực sự thay đổi:
  const changedKeys = (Object.keys(nextCfg) as Array<keyof AppConfig>).filter(
    (k) => JSON.stringify(prevCfg[k]) !== JSON.stringify(nextCfg[k])
  );

  // Nếu người dùng bấm lại vào đúng option đang được chọn -> Không làm gì cả!
  if (changedKeys.length === 0) {
    return;
  }

  this.state = {
    ...this.state,
    config: nextCfg,
  };
  this.saveToStorage();
  globalEventBus.emit('config:updated', nextCfg, changedKeys);
  this.notifyListeners();
}
```

```typescript
// 2. Trong src/ui/overlay.ts — Cập nhật UI tại chỗ (In-Place DOM Patching), XÓA BỎ rebuild innerHTML = '' khi đổi option:
/**
 * 4S-02: Cập nhật nội dung chữ và trạng thái nút ngay trên các phần tử DOM hiện có.
 * TUYỆT ĐỐI KHÔNG xóa innerHTML = '' hay tạo lại toàn bộ Bottom Bar / Top Bar / Presentation Bar
 * mỗi khi người dùng chọn số người bốc, đổi chế độ bốc hay chỉnh âm lượng!
 */
public syncUIWithStateInPlace(): void {
  const state = this.store.getState();
  const cfg = state.config;
  const aliveCount = state.persons.filter((p) => p.alive).length;
  const totalCount = state.persons.length;

  // 1. Cập nhật nhãn Số người mỗi lượt (không hủy nút DOM):
  if (this.pickCountBtnLabelEl) {
    this.pickCountBtnLabelEl.textContent = `Mỗi lượt: ${cfg.pickCount} người`;
  }
  if (this.pickCountInputEl && document.activeElement !== this.pickCountInputEl) {
    this.pickCountInputEl.value = String(cfg.pickCount);
  }

  // 2. Cập nhật nhãn Chế độ bốc (không hủy nút DOM):
  const cleanModeName = getCleanModeDisplayName(cfg.selectedMode);
  if (this.modeBtnLabelEl) {
    this.modeBtnLabelEl.textContent = `Chế độ: ${cleanModeName}`;
  }
  if (this.presentationModeBtnLabelEl) {
    this.presentationModeBtnLabelEl.textContent = cleanModeName;
  }

  // 3. Cập nhật trạng thái active của các mục bên trong menu chọn chế độ (nếu đang mở):
  if (this.modeMenuContainerEl) {
    const items = this.modeMenuContainerEl.querySelectorAll<HTMLElement>('[data-mode-id]');
    items.forEach((el) => {
      const isSelected = el.getAttribute('data-mode-id') === cfg.selectedMode;
      el.classList.toggle('active', isSelected);
      el.setAttribute('aria-selected', String(isSelected));
    });
  }

  // 4. Cập nhật chip số người còn lại & số vòng:
  if (this.statusChipEl) {
    this.statusChipEl.textContent = `Còn ${aliveCount}/${totalCount} • Vòng ${state.round}`;
  }
  if (this.presentationStatusChipEl) {
    this.presentationStatusChipEl.textContent = `Còn lại: ${aliveCount}/${totalCount} người`;
  }

  // 5. Cập nhật trạng thái nút Bốc! và nút Âm thanh tại chỗ:
  if (this.mainPickBtnEl) {
    this.mainPickBtnEl.disabled = state.isRunning;
  }
  if (this.presentationPickBtnEl) {
    this.presentationPickBtnEl.disabled = state.isRunning;
    this.presentationPickBtnEl.textContent = 'Bốc!';
  }
  if (this.soundToggleBtnEl) {
    this.soundToggleBtnEl.classList.toggle('is-muted', !cfg.soundOn);
  }
}
```

---

### 3.3. Code mẫu `4S-03`: Chặn Reset Bộ Đếm FPS Về 60 & Giữ Ổn Định 144 FPS Khi Đổi Option (`src/main.ts`, `src/core/perf-monitor.ts` / `src/world/scene.ts`)

```typescript
// 1. Trong src/main.ts — Chỉ cập nhật Ticker/Quality khi chính cài đặt đồ họa thay đổi:
let lastCrowdFillerCount = store.getState().config.fillerCount;
let lastShowZeroWeight = store.getState().config.showZeroWeightInScene;
let lastActorScale = store.getState().config.actorScale;
let lastQualityPreset = (store.getState().config as any).qualityPreset;
let lastMaxFps = (store.getState().config as any).maxFps;
let lastReducedEffects = store.getState().config.reducedEffects;
let pendingCrowdRepopulate = false;

globalEventBus.on('config:updated', (newCfg) => {
  // A. Đồng bộ BGM an toàn (chỉ đổi volume hoặc đổi bài nếu bgmTrackId thực sự khác):
  bgmManager.syncWithConfig(newCfg);

  // B. Chỉ áp dụng lại cấu hình FPS / Quality khi người dùng THỰC SỰ đổi mục Chất lượng đồ họa:
  const curQuality = (newCfg as any).qualityPreset;
  const curMaxFps = (newCfg as any).maxFps;
  if (
    curQuality !== lastQualityPreset ||
    curMaxFps !== lastMaxFps ||
    newCfg.reducedEffects !== lastReducedEffects
  ) {
    lastQualityPreset = curQuality;
    lastMaxFps = curMaxFps;
    lastReducedEffects = newCfg.reducedEffects;
    scene.applyGraphicsQualityConfig?.(newCfg);
  }

  // C. Cập nhật nhẹ trạng thái hiển thị Banner 20/10 & Đài TOKT (chỉ khi cờ boolean đổi):
  const tributeOn = Boolean(
    newCfg.tributeBanner ?? (newCfg as any).oct20BannerOn ?? (newCfg as any).showTributeBanner
  );
  scene.setTributeBannerVisible(tributeOn);
  scene.setToktModeEnabled(Boolean(newCfg.toktMode));

  // D. Chỉ đổi actorScale khi thực sự thay đổi:
  if (newCfg.actorScale !== lastActorScale) {
    lastActorScale = newCfg.actorScale;
    if (!store.getState().isRunning) {
      scene.setActorScale(newCfg.actorScale);
    }
  }

  // E. Chỉ gọi repopulateCrowd() khi cấu trúc số lượng đám đông thực sự thay đổi:
  const crowdStructureChanged =
    newCfg.fillerCount !== lastCrowdFillerCount ||
    newCfg.showZeroWeightInScene !== lastShowZeroWeight;

  if (!crowdStructureChanged) {
    return;
  }

  lastCrowdFillerCount = newCfg.fillerCount;
  lastShowZeroWeight = newCfg.showZeroWeightInScene;

  if (store.getState().isRunning) {
    pendingCrowdRepopulate = true;
    return;
  }

  repopulateCrowd();
});
```

```typescript
// 2. Trong bộ đo FPS (src/core/perf-monitor.ts / src/world/scene.ts):
// Sửa hàm reset() hoặc khởi tạo lại của bộ đo FPS để KHÔNG BAO GIỜ ép cứng smoothedFps = 60
// khi màn hình đang chạy ở 144Hz:
public softResetSamplesKeepCurrentFps(): void {
  // Giữ nguyên giá trị smoothedFps hiện tại (ví dụ đang là 144) thay vì gán về 60!
  this.frameCount = 0;
  this.accumulatedMs = 0;
  // TUYỆT ĐỐI KHÔNG gán this.currentFps = 60 hay this.smoothedFps = 60!
}
```

---

### 3.4. Code mẫu `4S-04`: Sửa Dứt Điểm Bảng Kết Quả Ở Chế Độ Trình Chiếu (`Presentation Mode`) — Hiện Ngay Kích Thước To Chuẩn Xác Từ Frame Đầu Tiên, Xóa Lỗi Nhảy Từ Bé Sang To (`src/ui/result-modal.ts`, `src/ui/index.css`)

```typescript
// 1. Trong src/ui/result-modal.ts (Hàm show() và render()):
public show(winners: Person[], round: number, modeName?: string): void {
  if (this.resizeDebounce) {
    clearTimeout(this.resizeDebounce);
    this.resizeDebounce = null;
  }

  // Kiểm tra trạng thái Chế độ Trình chiếu NGAY TRƯỚC KHI tạo/hiển thị DOM:
  const isPresentation =
    document.body.classList.contains('presentation-mode') ||
    document.documentElement.classList.contains('presentation-mode') ||
    Boolean((this.store?.getState()?.config as any)?.presentationMode);

  // Gắn đồng bộ class và biến CSS tỷ lệ TRƯỚC KHI bật hiển thị để frame đầu tiên đã ở đúng kích thước TO!
  this.overlayEl.classList.toggle('is-presentation-result', isPresentation);
  this.overlayEl.style.setProperty(
    '--result-target-scale',
    isPresentation ? '1.22' : '1'
  );

  // Render nội dung thẻ kết quả đồng bộ (KHÔNG dùng setTimeout 120ms để đổi kích thước sau khi mount!):
  this.renderSynchronously(winners, round, modeName, isPresentation);

  this.overlayEl.style.display = 'flex';
  this.overlayEl.classList.remove('hidden');
  this.isOpen = true;
}
```

```css
/* 2. Trong src/ui/index.css — Xóa bỏ xung đột giữa @keyframes scale(1.0) và .presentation-mode scale(1.25): */

.result-modal-overlay {
  --result-target-scale: 1;
}

.presentation-mode .result-modal-overlay,
.result-modal-overlay.is-presentation-result {
  --result-target-scale: 1.22;
}

/* Keyframe mở bảng kết quả chạy mượt theo đúng --result-target-scale (1.0 ở chế độ thường, 1.22 ở Trình chiếu):
   Đảm bảo từ 0% đến 100% và sau khi kết thúc animation đều dùng chung 1 hệ tỷ lệ duy nhất,
   CHẤM DỨT 100% hiện tượng lúc đầu hiện cái bé (1.0) xong nhảy bụp sang cái to (1.25)! */
@keyframes resultModalUnifiedPopIn {
  0% {
    opacity: 0;
    transform: scale(calc(var(--result-target-scale, 1) * 0.92)) translateY(10px);
  }
  70% {
    opacity: 1;
    transform: scale(calc(var(--result-target-scale, 1) * 1.02)) translateY(-2px);
  }
  100% {
    opacity: 1;
    transform: scale(var(--result-target-scale, 1)) translateY(0);
  }
}

.result-modal-card,
.presentation-mode .result-modal-card,
.result-modal-overlay.is-presentation-result .result-modal-card {
  transform-origin: center center;
  transform: scale(var(--result-target-scale, 1));
  animation: resultModalUnifiedPopIn 220ms cubic-bezier(0.22, 1, 0.36, 1) both !important;
  will-change: transform, opacity;
  /* Tuyệt đối không dùng transition: transform chồng lên animation gây giật 2 nhịp! */
  transition: opacity 150ms ease !important;
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4S.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.S HOTFIX MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4S.md` | Đặc tả gốc: `docs/phases/PHASE_4S_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4S-01** | Khóa bảo vệ `BGMManager.syncWithConfig()`: chỉ cập nhật âm lượng tại chỗ khi đổi các option khác; tuyệt đối không `stopSynthLoop()` hay phát lại bài nhạc từ đầu khi `bgmOn` và `bgmTrackId` không đổi | `animation-performance`, `break-ui` | [ ] | `src/audio/bgm-manager.ts`, `src/main.ts` | Đổi số người bốc, đổi chế độ bốc, chỉnh âm lượng... nhạc nền vẫn phát liền mạch 100%, không bị phát lại từ đầu |
| **4S-02** | Chuyển `UIOverlay` sang cơ chế cập nhật DOM tại chỗ (`syncUIWithStateInPlace()`), xóa bỏ việc gọi `innerHTML = ''` rebuild toàn bộ thanh UI mỗi khi đổi option | `emil-design-eng`, `animation-performance` | [ ] | `src/ui/overlay.ts`, `src/ui/settings-modal.ts` | Chọn option bất kỳ không làm nháy/reset thanh UI hay đóng sập popover |
| **4S-03** | Chặn reset bộ đếm FPS về `60` và chỉ gọi cấu hình lại Ticker/Quality khi `qualityPreset` hoặc `maxFps` thực sự thay đổi | `animation-performance`, `review-animations` | [ ] | `src/main.ts`, `src/world/scene.ts`, `src/core/perf-monitor.ts` | Để High (max 144 FPS), đổi option bất kỳ FPS giữ nguyên 144 ổn định, không tụt về 60 |
| **4S-04** | Sửa dứt điểm lỗi Bảng Kết Quả (`ResultModal`) ở Chế độ Trình chiếu hiện cái bé rồi nhảy sang cái to: đồng bộ biến `--result-target-scale: 1.22` trong `@keyframes resultModalUnifiedPopIn` và bỏ trễ `resizeDebounce 120ms` lúc mở modal | `emil-design-eng`, `animate`, `review-animations` | [ ] | `src/ui/result-modal.ts`, `src/ui/index.css` | Ở chế độ Trình chiếu, bảng kết quả mở ra đúng kích thước to ngay từ frame đầu tiên, mượt 144fps, 0 nhảy 2 kích thước |
| **4S-05** | Bổ sung kiểm tra `shallow diff` (`changedKeys`) trong `store.setConfig()` để chặn phát sự kiện `config:updated` thừa khi giá trị không đổi | `animation-performance`, `break-ui` | [ ] | `src/core/store.ts` | Bấm chọn lại option hiện tại không kích hoạt bất kỳ listener dư thừa nào |
| **4S-06** | Viết bộ Unit Test kiểm định tự động Phase 4.S (`test/phase4s-no-ui-reset-bgm-fps-and-presentation-result.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4s-no-ui-reset-bgm-fps-and-presentation-result.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
