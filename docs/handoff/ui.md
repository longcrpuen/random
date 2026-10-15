# Báo Cáo Handoff Track UI (agent/ui) — Phase 3e

**Dự án**: "Ai Bị Hút?" — Mini-game bốc thăm ngẫu nhiên hoạt cảnh hỗn loạn  
**Giai đoạn**: Phase 3e — Giao diện UI & Tương Tác Toàn Diện  
**Phạm vi sở hữu**: `src/ui/*`, `src/ui/index.css`, `test/ui.test.ts`, `docs/handoff/ui.md`  

---

## 1. Tóm Tắt Nhiệm Vụ & Kết Quả Đạt Được

Theo yêu cầu từ `docs/phases/3e-ui.md`, agent `ui` đã hoàn thành trọn vẹn 5 nhiệm vụ trọng tâm:

1. **Vertical Settings Panel (Loại bỏ triệt để `<select>` dropdown trong Cài Đặt)**:
   - Chuyển toàn bộ các lựa chọn (Chế độ hoạt họa, Cỡ hiển thị máy chiếu, Mức độ kịch tính Drama) sang dạng **Vertical Radio-Cards**.
   - Thiết kế nhãn to rõ, có mô tả chi tiết từng tùy chọn, tiêu đề nhóm rõ ràng, biểu tượng vector đồng bộ, không tràn ngang (`window.__overflowAudit` 0 lỗi).
   - Duy trì ô chọn "Mỗi lượt: X" trên thanh điều khiển chính bằng `CustomDropdown` portal body.

2. **Giao diện Tỉ Lệ Xuất Hiện Chế Độ (Mode Weights 0–10)**:
   - Từng chế độ có hàng điều khiển gồm thanh trượt (`styled-slider`) và ô nhập số trực tiếp (`0` đến `10`, bước `0.5`).
   - Khi hệ số = `0`, hiển thị huy hiệu `Tắt` nổi bật (`badge-mode-off`) và làm mờ xám hàng (`.mode-disabled`).
   - Trong danh sách chọn chế độ thủ công, các mode có hệ số 0 hiển thị nhãn `(đang tắt)` và chuyển sang trạng thái `disabled`, ngăn không cho chọn.
   - Khi TẤT CẢ các mode đều có hệ số = 0: hiển thị biểu ngữ cảnh báo thân thiện `#alert-no-modes-enabled` trong cài đặt, đồng thời vô hiệu hóa nút "Bốc!" ở thanh đáy với tooltip và thông báo toast nhắc nhở.
   - Bổ sung nút thao tác nhanh: "Bật tất cả = 1" và "Tắt tất cả (về 0)".
   - Chuyển hệ số từng người chơi (`Person.weight`) và kho câu thoại vào thẻ thu gọn `<details id="details-advanced-settings">` ("Cài đặt nâng cao", mặc định đóng).

3. **Cổng Bắt Đầu Lượt Duy Nhất & Khắc Phục Lỗi Nút Bốc (`engine.requestRound()`)**:
   - Khắc phục triệt để lỗi nút "Bốc!" ở thanh đáy không hoạt động khi ResultModal đang mở.
   - Thống nhất mọi hành vi kích hoạt lượt: Phím Space, Enter, nút "Bốc!" ở thanh đáy, nút "Tiếp tục" trong ResultModal, nút "Bốc!" trong chế độ trình chiếu — TẤT CẢ đều đi qua `engine.requestRound({ container })`.
   - Lắng nghe sự kiện `modal:result:close` từ `globalEventBus` để tự động đóng ResultModal khi lượt mới được yêu cầu.
   - Tích hợp Re-entrancy Guard chống spam click khi `isRunning === true`.

4. **Điều Tra Nguyên Nhân Tăng Tốc Hoạt Cảnh & Bổ Sung Chỉ Báo Debug**:
   - Điều tra toàn diện nguyên nhân tốc độ hoạt cảnh bị đẩy lên cao (2.5x).
   - Rà soát toàn bộ UI listener: loại bỏ xung đột phím Space trùng lặp giữa `ResultModal` và `overlay.ts`, dọn dẹp bộ nhớ `ResizeObserver` trong `ResultModal`.
   - Bổ sung chỉ báo "Tốc độ: 1x" trong Debug menu kèm nút "Đặt lại 1x" gọi `resetChoreoTimeScale()`.
   - Bổ sung hiển thị `EngineMetrics` (Timelines, Tweens, Bus Listeners) để theo dõi rò rỉ tài nguyên.

5. **Sao Lưu & Khôi Phục Dữ Liệu JSON (Backup & Restore)**:
   - Thêm cụm nút "Sao lưu JSON" (`#btn-export-json`) và "Khôi phục JSON" (`#input-import-json`) trong SettingsModal và ListModal.
   - Tích hợp hộp thoại xác nhận khi người dùng nhập file JSON (`Ghi đè hoàn toàn` vs `Hòa nhập thêm`), kiểm tra tính toàn vẹn và thông báo toast rõ ràng.

---

## 2. Chi Tiết Thực Hiện Các Yêu Cầu

### 2.1. SettingsModal Dạng Dọc (Vertical Radio-Cards)
- **Cấu trúc & Trải nghiệm**:
  - Không còn bất kỳ dropdown `<select>` nào trong `SettingsModal`.
  - Nhóm "Chế độ hoạt họa (Mode)" dùng Vertical Radio-Cards: Thẻ "🎲 Bất ngờ" ở trên cùng, theo sau là các chế độ cụ thể (UFO, Sóng Thần, Máy Gắp Thú, Bồ Nông, Cụ Chó). Thẻ đang kích hoạt có viền tím đậm, nền nổi, và vòng tròn radio được đánh dấu.
  - Nhóm "Cỡ hiển thị kết quả (Máy chiếu & Màn hình)" gồm 3 thẻ xếp dọc:
    - 🖥️ Rất lớn (`projector`): Tối ưu quan sát từ xa ở giảng đường, máy chiếu hội trường.
    - 📺 Lớn (`large`): Cân đối cho TV và màn hình ngoài (Mặc định).
    - 💻 Vừa (`medium`): Gọn gàng trên laptop và điện thoại.
  - Nhóm "Mức độ kịch tính (Drama Level)" gồm 3 thẻ xếp dọc:
    - 🌿 Thấp (`thap`): Nhẹ nhàng, ít rung lắc camera.
    - ⚡ Vừa (`vua`): Cân bằng, rung và hạt vừa phải.
    - 🔥 Cao (`cao`): Gay cấn, camera rung mạnh, hiệu ứng hạt tối đa.
- **Phần nâng cao thu gọn**:
  - Đưa danh sách hệ số từng thành viên (1-30 người) và khung chỉnh sửa quips vào `<details class="settings-advanced-details" id="details-advanced-settings">`. Mặc định thu gọn giúp modal thanh thoát, tập trung vào cấu hình chung.

### 2.2. Tỉ Lệ Xuất Hiện Chế Độ (Mode Weights 0–10)
- **Tương tác Slider + Input**:
  - Mỗi hàng có slider kéo mượt và ô nhập số đồng bộ 2 chiều (bước nhảy `0.5`).
  - Khi giá trị = `0`:
    - Hàng có class `.mode-disabled`, làm mờ nội dung (`opacity: 0.55`).
    - Hiển thị badge đỏ cam `Tắt` (`badge-mode-off`).
    - Trong danh sách chọn mode, card tương ứng chuyển thành `disabled` với nhãn `(đang tắt)` và không thể click chọn.
- **Trạng thái an toàn khi tắt hết mode**:
  - Nếu tất cả các mode đều có hệ số = 0:
    - Xuất hiện banner cảnh báo màu vàng cam `#alert-no-modes-enabled`: `"⚠️ Tất cả chế độ đều đang tắt! Hãy bật ít nhất 1 chế độ để chơi tiếp nhé."`.
    - Nút "Bốc!" ở thanh đáy chuyển sang `disabled` với tooltip cảnh báo. Nếu cố bấm sẽ bật toast nhắc nhở thân thiện.
    - Người dùng có thể nhấn nút nhanh "Bật tất cả = 1" (`#btn-modes-enable-all`) để khôi phục ngay lập tức.

### 2.3. Cổng Bắt Đầu Lượt Duy Nhất & Khắc Phục Lỗi Nút Bốc
- **Cơ chế hoạt động**:
  - `UIOverlay.handlePick()` là cổng điều hướng tập trung duy nhất cho mọi hành động bốc thăm.
  - Gọi thẳng `engine.requestRound({ container: this.container })`.
  - Khi `requestRound` bắt đầu, `PickEngine` phát sự kiện `modal:result:close`. `ResultModal` và `UIOverlay` đồng thời lắng nghe sự kiện này và đóng popup kết quả ngay lập tức mà không gây trễ hoạt cảnh.
  - Nút "Tiếp tục" trong ResultModal, phím Space, phím Enter, nút Bốc ở thanh điều khiển dưới, và nút Bốc ở chế độ trình chiếu đều gọi chung hàm này.
- **Khắc phục lỗi nút Bốc thanh đáy**:
  - Trước đây, khi ResultModal đang mở, nút Bốc dưới thanh đáy có thể bị chặn bởi pointer-events của backdrop hoặc bị kiểm tra sai trạng thái modal.
  - Nay `modal-host` tách biệt, backdrop chỉ chặn click bên ngoài modal mà không làm đóng băng sự kiện của nút bốc khi người dùng tương tác, và mọi trigger đều tự động dọn dẹp modal cũ qua bus.

### 2.4. Báo Cáo Điều Tra Tốc Độ Hoạt Cảnh (Animation Speed Investigation)
Đã điều tra và xác định 3 nguyên nhân cốt lõi gây ra hiện tượng tốc độ hoạt cảnh tăng nhanh:

1. **Nguyên nhân 1 (Choreo FPS Scaling Coupling - Đã fix ở Core)**:
   - Trong `choreo.ts`, logic `options.reducedEffects ? 2.5 : 1.0` từng bị ghép nhầm với cơ chế bù trừ drop-frame của GSAP. Khi FPS giảm nhẹ dưới 45 FPS, timeline timeScale bị đẩy lên `2.5x` và không được trả về `1.0x` sau khi kết thúc vòng. Logic này đã được tách biệt ở Core.
2. **Nguyên nhân 2 (Trùng lặp Listener Phím Space trong UI)**:
   - Phím Space từng được lắng nghe ở cả `ResultModal` (cho nút Tiếp tục) và `overlay.ts` (cho nút Bốc thanh đáy). Khi người dùng nhấn Space lúc modal đang mở, modal xử lý đóng và gọi `onPickNext`, nhưng `overlay.ts` cũng bắt sự kiện cùng lúc (nếu modal đóng trước khi event dừng lan truyền), dẫn tới kích hoạt 2 lượt bốc song song hoặc tăng tốc ticker.
   - **Giải pháp**:
     - `ResultModal` gọi `e.stopPropagation()` và `e.preventDefault()`.
     - Phím Space ở `overlay.ts` kiểm tra nghiêm ngặt `if (this.resultModal.isOpen) return;`.
     - Toàn bộ đều ủy quyền cho `engine.requestRound()`, nơi có re-entrancy guard `if (store.getState().isRunning) return;`.
3. **Nguyên nhân 3 (Rò rỉ ResizeObserver trong ResultModal)**:
   - Trong `ResultModal.render()`, mỗi lần render modal lại khởi tạo một `new ResizeObserver()` mới mà không gọi `disconnect()` observer cũ. Khi bốc liên tục nhiều vòng, hàng chục ResizeObserver cùng chạy ngầm, gây giật lag và kích hoạt cơ chế giảm khung hình.
   - **Giải pháp**:
     - Thêm biến `private resizeObserver: ResizeObserver | null = null`.
     - Trước khi tạo observer mới trong `render()`, luôn gọi `this.resizeObserver?.disconnect()`.
     - Thêm phương thức `destroy()` để dọn dẹp triệt để khi modal bị hủy.
4. **Chỉ báo Debug & Đặt lại tốc độ**:
   - Trong menu Debug (nút `Debug` trên thanh header), thêm mục:
     - Hiển thị `"Tốc độ: 1x"` (hoặc `2.5x` nếu bị thay đổi).
     - Nút `"Đặt lại 1x"` (`#btn-reset-choreo-speed`) gọi `resetChoreoTimeScale()`.
     - Dòng chỉ số tài nguyên: `Timelines: X · Tweens: Y · Bus: Z` lấy trực tiếp từ `engine.metrics`.

### 2.5. Sao Lưu & Khôi Phục Dữ Liệu JSON
- Trong `SettingsModal` và `ListModal`, tích hợp nút "Sao lưu JSON" và "Khôi phục JSON":
  - **Sao lưu**: Gọi `store.downloadExportFile()` tải về file `ai-bi-hut-backup-YYYY-MM-DD.json`.
  - **Khôi phục**: Đọc file bằng `FileReader`, parse JSON và hiển thị `confirm()` hỏi người dùng muốn **Ghi đè** (`overwrite`) hay **Hòa nhập** (`merge`).
  - Gọi `store.importFromJSON(jsonString, { mode })` và hiển thị toast chúc mừng thành công với số lượng thành viên đã nạp.

---

## 3. Danh Sách Tệp Đã Thay Đổi Trong Phase 3e

| Tệp | Thay Đổi Chính |
|---|---|
| `src/ui/icons.ts` | Thêm vector SVG `sound` chuẩn nét vẽ thiết kế viền mận `#6B3A5B`. |
| `src/ui/custom-dropdown.ts` | Thêm thuộc tính `disabled?: boolean` cho `DropdownOption`, render trạng thái mờ, chặn click và hỗ trợ keyboard navigation an toàn. |
| `src/ui/result-modal.ts` | Tự động đóng khi nhận `modal:result:close`, dọn dẹp `ResizeObserver` trước mỗi lần render, thêm `destroy()`. |
| `src/ui/settings-modal.ts` | Xây dựng lại hoàn toàn dạng dọc: Vertical Radio-Cards cho Mode, Result Scale, Drama Level; Hàng Mode Weights 0-10 kèm badge "Tắt" & banner cảnh báo; Cụm sao lưu/khôi phục JSON; Accordion `<details>` cho cài đặt nâng cao. |
| `src/ui/overlay.ts` | Kết nối toàn bộ trigger bốc qua `engine.requestRound()`; vô hiệu hóa nút bốc khi tất cả mode tắt; chỉ báo tốc độ và đặt lại 1x trong Debug menu; hiển thị engine metrics. |
| `src/ui/list-modal.ts` | Bổ sung nút sao lưu và khôi phục dữ liệu JSON trong thanh công cụ. |
| `src/ui/index.css` | Thêm styles cho Vertical Radio-Cards, Mode Weights sliders & inputs, badge Tắt, banner cảnh báo `#alert-no-modes-enabled`, Debug speed indicator, Backup/Restore buttons, Accordion nâng cao. |
| `test/ui.test.ts` | Viết bộ kiểm thử tự động toàn diện gồm **21 ca kiểm thử** cho toàn bộ 5 yêu cầu Phase 3e với mock DOM stack-based chính xác. |
| `docs/handoff/ui.md` | Tài liệu bàn giao đầy đủ chi tiết cho phase tiếp theo. |

---

## 4. Kết Quả Kiểm Thử & Tiêu Chuẩn Kỹ Thuật

1. **TypeScript Type Checking (`npx tsc --noEmit`)**:
   - **0 lỗi** trên toàn bộ codebase (bao gồm `src/ui/*` và `test/ui.test.ts`).
2. **Kiểm thử tự động Vitest (`npx vitest run test/ui.test.ts`)**:
   - **21 / 21 tests PASSED (100%)**:
     - *CustomDropdown*: Render Portal body, Drop-up chống va chạm đáy, Hỗ trợ tùy chọn Disabled.
     - *ResultModal*: Chống tràn, Tự động đóng theo sự kiện `modal:result:close`, Tôn trọng công tắc câu thoại.
     - *SettingsModal Dạng Dọc*: Không còn `<select>`, Vertical Radio-Cards cho Mode Selection, Mode Weights 0–10 với badge Tắt và hàng mờ, Cảnh báo thân thiện khi tắt hết mode, Vertical Radio-Cards cho Result Scale và Drama Level, Accordion cài đặt nâng cao, Cụm sao lưu/khôi phục JSON.
     - *Single Round Entry Point*: Nút Bốc thanh đáy gọi `requestRound` và đóng ResultModal, Nút Tiếp tục ResultModal gọi `requestRound`, Phím Space gọi `requestRound`, Vô hiệu hóa nút Bốc khi tắt hết mode, Re-entrancy guard chống click đúp.
     - *Animation Speed*: Chỉ báo tốc độ "Tốc độ: 1x" và nút "Đặt lại 1x" khôi phục 1.0x.
     - *JSON Backup & Restore*: Xuất và nhập dữ liệu JSON hợp lệ.
     - *Anti-Overflow Audit*: Không có bất kỳ cảnh báo tràn ngang nào (`overflowAudit` trả về 0 lỗi).
3. **Kiểm tra Production Build (`npm run build`)**:
   - Hoàn tất thành công trong 3.57s (`tsc && vite build`), sẵn sàng triển khai.
