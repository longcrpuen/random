# THEO DÕI TIẾN ĐỘ PHASE 4.T MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4T.md` | Đặc tả gốc: `docs/phases/PHASE_4T_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4T-01** | Thiết kế lại phần UI **"Điều kiện kết hợp (khi bốc ≥ 2 người)"** trong `SettingsModal` sang bố cục Lưới 2 Cột Cân Đối (`.condition-options-grid`, `gap: 10px`, 4 mục đầu xếp 2×2, mục thứ 5 trải ngang kèm ô nhập `X Nam + Y Nữ`), xóa lỗi 5 nút xếp chồng dính viền | `emil-design-eng`, `design-taste-frontend`, `impeccable` | [x] | `src/ui/settings-modal.ts`, `src/ui/index.css` | Mở Cài đặt thấy phần Điều kiện kết hợp chia lưới 2 cột cân đối, khoảng cách thoáng đều, không dính viền |
| **4T-02** | Xóa bỏ nút chọn Nam - Nữ mới bị thừa (cái bé hơn, lệch thiết kế `[ 👫 1 Nam - 1 Nữ v ]`) trên Thanh Công Cụ Phía Dưới (`.bottom-bar`); chỉ giữ lại **duy nhất 1 nút cũ (`[ Ghép: ... v ]`)** đồng bộ chiều cao `42px` và đổ bóng 3D với toàn bộ thanh dưới | `emil-design-eng`, `impeccable`, `break-ui` | [x] | `src/ui/overlay.ts`, `src/ui/index.css` | Thanh dưới chỉ còn đúng 1 nút `"Ghép: ..."` duy nhất đồng bộ thiết kế với các nút còn lại |
| **4T-03** | Viết bộ Unit Test kiểm định tự động Phase 4.T (`test/phase4t-ui-condition-balance-and-single-bottom-button.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [x] | `test/phase4t-ui-condition-balance-and-single-bottom-button.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
