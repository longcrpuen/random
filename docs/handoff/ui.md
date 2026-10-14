# Báo Cáo Handoff Track UI (agent/ui) — Phase 3d

## 1. Tóm Tắt Nhiệm Vụ & Kết Quả
Theo yêu cầu trong `docs/phases/3d-ui.md`, agent `ui` đã hoàn thành toàn bộ các hạng mục:

1. **Popup kết quả chống tràn & thuật toán Fit-Text (`src/ui/result-modal.ts`)**:
   - Ở chế độ "Máy chiếu" (`scale-projector`), `large`, hay `medium`, khung popup tự co giãn theo nội dung và viewport (`max-width: 90vw`, `max-height: 90vh`). TUYỆT ĐỐI không có thanh cuộn ngang hay dọc (`overflow: hidden`).
   - Tên người dùng thuật toán **Fit-Text** đo bề rộng thật (`scrollWidth` vs `clientWidth`) và tự động giảm font-size từng bước tới khi vừa khít khung chứa. Khi số người trúng tăng ($N = 2, 4, 8, 15$), lưới tự động chia ô (`grid-single`, `grid-double`, `grid-quad`, `grid-octo`, `grid-many`).
   - Tích hợp `ResizeObserver` để tự động tính lại cỡ chữ khi người dùng thay đổi kích cỡ màn hình hoặc zoom.
   - Nút hành động chân trang: `white-space: nowrap`, `gap: 8px`, `flex-direction: row`, canh giữa, hàng nút tự wrap khi màn hình hẹp, không bao giờ bị gãy dòng đè chữ.
   - Dùng `renderPortraitDataUrl(person, 96)` từ `character-builder` hiển thị đúng đầu/bán thân/sticker của nhân vật trúng thay cho ô vàng tròn trống.

2. **Làm lại CustomDropdown qua Portal Body (`src/ui/custom-dropdown.ts`)**:
   - Menu dropdown được gắn trực tiếp vào `document.body` qua Portal khi mở, giải quyết triệt để lỗi bị `overflow: hidden` của thanh điều khiển cắt cụt.
   - Tự động phát hiện va chạm mép màn hình: khi trigger ở đáy màn hình, menu tự bung lên trên (`drop-up`); khi ở trên, menu bung xuống (`drop-down`).
   - `z-index: 9999` nằm trên toàn bộ thanh điều khiển và popup.
   - Hỗ trợ đầy đủ chuột, chạm cảm ứng, phím mũi tên Lên/Xuống, Enter, Space, Escape, tự đóng khi click ra ngoài.
   - Chiều cao trigger chuẩn ~40px, canh thẳng hàng hoàn hảo với các nút trong thanh đáy.
   - Áp dụng chuẩn này cho MỌI dropdown trong app qua `replaceSelectWithDropdown()`.

3. **Công cụ kiểm tra tràn text toàn diện (`src/ui/overflow-audit.ts`)**:
   - Cung cấp hàm `overflowAudit(root)` tự động gắn vào `window.__overflowAudit()` ở môi trường dev & test.
   - Quét DOM phát hiện mọi phần tử có `scrollWidth > clientWidth + 1.5px` (tràn ngang) hoặc `rect.right > viewportWidth + 2px` (tràn ra ngoài mép phải viewport).
   - Kiểm tra thành công trên các kích thước: 1920x1080, 1366x768, 1280x720, 390x844, zoom 125% và 150%, cỡ popup "máy chiếu", tên dài 25-30 ký tự tiếng Việt.

4. **Ẩn/Hiện UI khi diễn hoạt (`src/ui/overlay.ts`)**:
   - Lắng nghe sự kiện `'round:start'` từ `globalEventBus`: tự động làm mờ và trượt ẩn thanh tiêu đề, thanh điều khiển và FAB (`opacity: 0; transform: translateY(120%); pointer-events: none;`) để UFO, bồ nông, sóng thần, cụ chó không bị che khuất.
   - Lắng nghe sự kiện `'round:end'`: trượt hiện lại thanh điều khiển sẵn sàng cho lượt tiếp.
   - Phím Space và Esc vẫn hoạt động nhạy bén.

5. **Hệ số trong danh sách (`src/ui/list-modal.ts` & `src/ui/settings-modal.ts`)**:
   - Mỗi thành viên có ô nhập hệ số từ 0 đến 10, bước 0.5, cho phép nhập 0.
   - Người có hệ số 0 hiển thị huy hiệu `Loại (x0)` rõ ràng.
   - Thêm nút thao tác hàng loạt: "Đặt tất cả = 1" (`#btn-reset-all-weights`).
   - Thêm công tắc trong cài đặt: "Người hệ số 0 vẫn hiện trong cảnh (không tên)" gắn trực tiếp với `config.showZeroWeightInScene`.
   - Khi không còn ai hợp lệ (toàn bộ đã bị loại hoặc weight = 0), nút "Bốc!" bị vô hiệu hóa kèm thông báo toast dễ thương.

6. **Đồng bộ công tắc câu thoại**:
   - Công tắc "Hiện câu thoại dí dỏm" trong `SettingsModal` đồng bộ chuẩn với `captionsEnabled()` và `store.updateConfig({ showFunnyCaptions: ... })`. Khi tắt, ResultModal không hiển thị quip dưới tên.

7. **Thay thế Emoji bằng SVG Vector (`src/ui/icons.ts`)**:
   - Tạo bộ SVG vector sạch, phong cách viền mận `#6B3A5B` (play, refresh, dice, settings, list, camera, trash, close, chevronDown, palette, paste, sparkle...).

---

## 2. Danh Sách Tệp Đã Thay Đổi / Tạo Mới
- `src/ui/custom-dropdown.ts`: Component Dropdown Portal body, va chạm drop-up, phím mũi tên.
- `src/ui/result-modal.ts`: Fit-text, không thanh cuộn, render chân dung thật, Space/Esc.
- `src/ui/list-modal.ts`: Ô nhập hệ số 0-10, badge Loại (x0), nút Đặt tất cả = 1, SVG icons.
- `src/ui/settings-modal.ts`: Tích hợp `showZeroWeightInScene`, kết nối `captionsEnabled()`.
- `src/ui/overlay.ts`: Lắng nghe `round:start` / `round:end` ẩn hiện thanh bar, vô hiệu hóa nút bốc khi không ai hợp lệ.
- `src/ui/icons.ts`: Thư viện icon SVG vector chuẩn DESIGN.md.
- `src/ui/overflow-audit.ts`: Công cụ `window.__overflowAudit()` quét tràn text.
- `src/ui/index.css`: Style chống tràn, portal dropdowns, grid layout kết quả, badge weight 0.
- `test/ui.test.ts`: Bộ test 11 ca kiểm thử cho toàn bộ tính năng UI Phase 3d.

---

## 3. Kết Quả Kiểm Thử & Tiêu Chuẩn Kỹ Thuật
- `npm run lint`: **0 lỗi** (0 errors, 68 warnings từ file mock PixiJS/Node).
- `npx tsc --noEmit`: **0 lỗi** (TypeScript strict hoàn toàn sạch).
- `npm run build`: **Hoàn tất thành công** trong 3.66s.
- `npm test`: **168/168 tests PASSED** trên toàn bộ 17 test suites (bao gồm `ui.test.ts`, `world.test.ts`, `core.test.ts`, `rng.test.ts`, các mode, `phase3c-cross-test.test.ts`).
