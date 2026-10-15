# Báo Cáo Handoff Track UI (agent/ui) — Phase 3f

**Dự án**: "Ai Bị Hút?" — Mini-game bốc thăm ngẫu nhiên hoạt cảnh hỗn loạn  
**Giai đoạn**: Phase 3f — Giao diện UI Đỉnh Cao: Thanh Điều Khiển Đơn Khối, Popup Máy Chiếu N=1..20, Cài Đặt Dọc Mới & StyleKit Inspector  
**Phạm vi sở hữu**: `src/ui/*`, `src/ui/index.css`, `test/ui.test.ts`, `docs/handoff/ui.md`  

---

## 1. Tóm Tắt Nhiệm Vụ & Kết Quả Đạt Được

Theo yêu cầu từ `docs/phases/3f-ui.md`, agent `ui` đã hoàn thành xuất sắc 5 nhiệm vụ trọng tâm:

1. **Thanh Điều Khiển Dưới Làm Lại Thành Một Khối Bo Tròn Duy Nhất (Single Rounded Bar)**:
   - Khắc phục triệt để hiện tượng rối mắt trước đây (nhãn "Mỗi lượt" từng là object nằm đè lên thanh, chế độ có 3 object chồng nhau, chữ căn lệch).
   - Gom toàn bộ thanh điều khiển thành một khối bo tròn duy nhất (`#slim-bottom-bar`), chiều cao ~64px ở 1080p, tất cả các mục xếp cùng một hàng, cùng chiều cao (42px), canh giữa theo baseline.
   - Nhãn nằm trọn vẹn TRONG từng điều khiển:
     - Dropdown mỗi lượt: `Mỗi lượt: N người ▾` (Một dropdown duy nhất).
     - Dropdown chế độ: `Chế độ: Bất ngờ ▾` (Kèm icon vector độc quyền, chế độ đang tắt có nhãn `(đang tắt)` và chuyển `disabled`).
   - Màn hình hẹp (`< 900px`): Tự động gom các mục phụ (Hồi sinh, Còn X/Y · Vòng Z, Danh sách, Thu gọn) vào menu ba chấm `"⋯"` (`#btn-bottom-bar-more`), giữ lại 3 nút thiết yếu nhất: `Bốc! + Mỗi lượt + Chế độ`.
   - Chạy `window.__overflowAudit`: **0 lỗi tràn**.

2. **Popup Kết Quả Cho Trình Chiếu Máy Chiếu (ResultModal - Projector Mode)**:
   - Tối ưu hóa kích thước khung kết quả: Mở rộng tối đa lên **92vw × 88vh** khi ở chế độ máy chiếu hoặc màn hình lớn hội trường, dành trọn không gian cho thông tin người trúng.
   - **Lưới Tự Chia Ô Tự Động (Auto-Dividing Grid)**: Hỗ trợ hoàn hảo $N = 1..20$ người trúng (`grid-n-1` đến `grid-n-20`), tự động cân đối số cột và hàng để lấp đầy khung hiển thị.
   - **Fit-Text Đa Dòng**: Tự động đo bề rộng tên và giảm font-size từng bước, hỗ trợ xuống dòng an toàn cho tên dài từ 1 đến 40 ký tự tiếng Việt đầy đủ dấu; cỡ chữ tối thiểu $\ge 32\text{px}$ ở 1080p khi không gian cho phép.
   - **Lan Can Bảo Vệ 3 Tầng (3-Tier Guardrails Fallback)**: Sau khi render, hệ thống tự động kiểm tra:
     1. $100\%$ tên người được chọn có mặt trong DOM.
     2. `getBoundingClientRect()` nằm trọn vẹn trong viewport.
     3. `scrollWidth <= clientWidth` (không bị cắt chữ, không tràn).
     - Nếu phát hiện vi phạm:
       - **Tier 1**: Tự động step-down hạ cỡ chữ toàn bộ tên.
       - **Tier 2**: Chuyển đổi sang bố cục danh sách gọn (`layout-list`).
       - **Tier 3**: Bố cục chữ khẩn cấp danh dự (`layout-emergency-text`) với badge huy chương 🏆 đảm bảo $100\%$ không bao giờ mất bất kỳ tên nào.
   - **Dải Băng Thông Báo Dự Phòng (Backup Ribbon)**: Dải băng an toàn dưới đáy popup kết quả (`.result-backup-ribbon`) luôn hiển thị đầy đủ danh sách tên người trúng dạng chuỗi, bảo hiểm kép cho người thuyết trình máy chiếu.

3. **Cài Đặt Dạng Dọc Bổ Sung Các Tùy Chọn Mới (Phase 3f - Vertical Settings)**:
   - **Cỡ nhân vật (Actor Scale)**: Vertical radio-cards với 3 mức:
     - 🧸 Vừa (`vua` — 1.0x)
     - 🌟 Lớn (`lon` — 1.35x, **Mặc định**)
     - 🚀 Rất lớn (`rat_lon` — 1.7x)
   - **Tốc độ máy gắp (Claw Speed)**: Vertical radio-cards với 3 mức:
     - 🐢 Chậm (`cham` — 0.6x, **Mặc định**)
     - 🐇 Vừa (`vua` — 0.85x)
     - ⚡ Nhanh (`nhanh` — 1.1x)
   - **Zoom vào cảnh quan trọng (Camera Focus)**: Switch toggle (Mặc định bật `true`).
   - **Băng rôn tri ân 20/10 (Tribute Banner)**: Switch toggle (Mặc định bật `true`).
   - Tự động lưu cấu hình vào `localStorage` và đồng bộ tức thời với `store.config`.

4. **StyleKit Inspector Modal (F4) & Backdrop Lab (F6)**:
   - Xây dựng `StyleInspectorModal` chuyên trách kiểm tra tính nhất quán giao diện:
     - Kiểm tra nét viền mận đậm `#6B3A5B`, công thức stroke scaling `d / 60 * 2.5`.
     - Kiểm tra font chữ hợp lệ (họ Baloo 2 / Quicksand) và bo góc mềm mại ($\ge 4\text{px}$).
     - Bảng mã màu StyleKit mẫu trực quan (Plum `#6B3A5B`, Bubble Gum `#FF6B97`, Butter `#FFE17D`, Mint `#88E5BE`, Sky Blue `#A3E1FF`, Lilac `#D4B8FF`).
   - Tích hợp phím tắt F4 để mở nhanh Style Inspector và F6 để mở Backdrop Lab trong menu Debug.

5. **Bộ Kiểm Thử Tự Động Vitest Toàn Diện**:
   - Mở rộng `test/ui.test.ts` lên **44 ca kiểm thử** tự động bao phủ trọn vẹn Phase 3e và Phase 3f.
   - Kiểm tra $N = 1, 2, 3, 4, 6, 8, 10, 12, 16, 20$ với tên từ 1 đến 45 ký tự.
   - Giả lập đa độ phân giải: 1080p Full HD (1920x1080), 720p HD (1280x720), Mobile Phone (390x844).
   - Tỉ lệ vượt qua: **44/44 tests PASSED (100%)**.

---

## 2. Chi Tiết Kiến Trúc & Cải Tiến Kỹ Thuật

### 2.1. Thanh Điều Khiển Đơn Khối (Unified Single Block Bottom Bar)
- **Vấn đề cũ**: Thanh điều khiển có nhiều phần tử nổi, dropdown "Mỗi lượt" có nhãn nằm bên ngoài đè lên thanh bar, dropdown "Chế độ" có nhiều layer chồng lấn, gây lệch baseline khi zoom hoặc thay đổi màn hình.
- **Giải pháp Phase 3f**:
  - `div.slim-bottom-bar`: Đóng vai trò là thanh nền duy nhất (`background: rgba(255, 255, 255, 0.94)`, `border: 2px solid #6B3A5B`, `border-radius: 9999px`, `box-shadow: 0 10px 28px rgba(107, 58, 91, 0.16)`).
  - Từng item con đều có chiều cao cố định `42px` và canh giữa `align-items: center`:
    - `btn-pick-action`: Nút bốc gradient kẹo ngọt, có phím tắt `Space`.
    - `bottom-bar-picks-wrapper`: Chứa `CustomDropdown` với nhãn `Mỗi lượt: N người ▾`.
    - `bottom-bar-mode-wrapper`: Chứa `CustomDropdown` với nhãn `Chế độ: [Tên Mode] ▾` kèm icon vector.
    - `btn-revive-action`: Nút hồi sinh phụ.
    - `status-chip-compact`: Chip hiển thị "Còn X/Y · Vòng Z".
    - `btn-open-drawer`: Nút mở danh sách.
    - `btn-collapse-bar`: Nút thu gọn thanh bar.
    - `bottom-bar-more-container`: Nút ba chấm `"⋯"` hiển thị khi màn hình `< 900px`.
- **Responsive Media Query**:
  ```css
  @media (max-width: 900px) {
    .bottom-bar-secondary-item {
      display: none !important;
    }
    .bottom-bar-more-container {
      display: block;
    }
  }
  ```

### 2.2. Popup Kết Quả Trình Chiếu (ResultModal - Projector Optimization)
- **Tỉ lệ khung hình máy chiếu**:
  ```css
  .result-compact-card.scale-projector {
    width: 92vw;
    max-width: 1400px;
    height: 88vh;
    max-height: 900px;
  }
  ```
- **Hệ thống chia lưới tự động N = 1..20**:
  - $N=1$: `grid-n-1` (1 cột trung tâm cực lớn)
  - $N=2$: `grid-n-2` (2 cột cân đối)
  - $N=3$: `grid-n-3` (3 cột)
  - $N=4$: `grid-n-4` (lưới $2 \times 2$)
  - $N=5..6$: `grid-n-6` (lưới $3 \times 2$)
  - $N=7..8$: `grid-n-8` (lưới $4 \times 2$)
  - $N=9..10$: `grid-n-10` (lưới $5 \times 2$)
  - $N=11..12$: `grid-n-12` (lưới $4 \times 3$ hoặc $6 \times 2$)
  - $N=13..16$: `grid-n-16` (lưới $4 \times 4$)
  - $N=17..20$: `grid-n-20` (lưới $5 \times 4$)
- **Fit-Text Algorithm**:
  - Khởi điểm cỡ chữ cho máy chiếu từ $56\text{px}$ (cho $N \le 2$), $44\text{px}$ ($N \le 4$), $36\text{px}$ ($N \le 8$) xuống đến $32\text{px}$ ($N \ge 9$).
  - Cho phép tên tự động xuống dòng (`white-space: normal`, `word-break: break-word`, `line-height: 1.15`) khi tên dài đến 40 ký tự.
  - Vòng lặp đo lường step-down:
    ```ts
    while ((el.scrollWidth > availableWidth || el.scrollHeight > 140) && currentSize > minSize) {
      currentSize -= 1;
      el.style.fontSize = `${currentSize}px`;
    }
    ```
- **3-Tier Guardrails Fallback**:
  - Tầng 1: Hạ cỡ chữ toàn bộ tên theo từng bước nhỏ.
  - Tầng 2: Chuyển sang bố cục danh sách dọc (`layout-list`).
  - Tầng 3: Bố cục chữ khẩn cấp (`layout-emergency-text`) với thẻ huy chương 🏆 đảm bảo $100\%$ tên người trúng luôn hiển thị không bao giờ bị tràn.
  - Dải băng dự phòng (`.result-backup-ribbon`) hiển thị chuỗi tên đầy đủ ở cuối modal làm tầng bảo hiểm tối hậu.

### 2.3. Cài Đặt Dạng Dọc Bổ Sung (Phase 3f Vertical Settings)
- Bổ sung 4 trường cấu hình mới vào `SettingsModal`:
  1. `actorScale`: `'vua' | 'lon' | 'rat_lon'` (lưu key `ai_bi_hut_actor_scale`, đồng bộ `store.config.actorScale`).
  2. `clawSpeed`: `'cham' | 'vua' | 'nhanh'` (lưu key `ai_bi_hut_claw_speed`, đồng bộ `store.config.clawSpeed`).
  3. `cameraFocus`: `boolean` (lưu key `ai_bi_hut_camera_focus`, đồng bộ `store.config.cameraFocus`).
  4. `showTributeBanner`: `boolean` (lưu key `ai_bi_hut_tribute_banner`, đồng bộ `store.config.showTributeBanner`).
- Toàn bộ thiết kế nhất quán dạng radio-cards dọc và switch-toggles mềm mại.

### 2.4. Style Inspector Modal (F4) & StyleKit Consistency Audit
- Khởi tạo modal độc lập qua `src/ui/style-inspector-modal.ts`.
- Cung cấp:
  - Bảng mẫu công thức nét viền: `d / 60 * 2.5` với viền `#6B3A5B`.
  - Bảng màu pastel StyleKit chính thức kèm mã hex.
  - Hàm kiểm toán tự động `runConsistencyAudit()` quét toàn bộ DOM kiểm tra:
    - Font chữ họ `Baloo 2` / `Quicksand`.
    - Bo góc mềm mại `border-radius >= 4px`.
    - Màu stroke tuân thủ `#6B3A5B`.

---

## 3. Danh Sách Tệp Đã Chỉnh Sửa Trong Phase 3f

| Tệp | Mô Tả Thay Đổi |
|---|---|
| `src/ui/icons.ts` | Thêm vector icons chuẩn StyleKit: `moreHorizontal`, `wave`, `claw`, `pelican`, `dog`, `flower`. |
| `src/ui/custom-dropdown.ts` | Thêm hỗ trợ `formatTriggerLabel`, `ReplaceSelectOptions`, sửa `escapeHtml` không phụ thuộc DOM giả lập, fallback an toàn cho `selectedValue`. |
| `src/ui/style-inspector-modal.ts` | Tạo mới modal kiểm tra StyleKit (F4), hiển thị thông số kỹ thuật, swatches bảng màu và hàm audit tự động. |
| `src/ui/settings-modal.ts` | Bổ sung vertical radio-cards cho `actorScale`, `clawSpeed`; switch toggle cho `cameraFocus`, `showTributeBanner`; sửa `escapeHtml` an toàn chuỗi. |
| `src/ui/overlay.ts` | Tái cấu trúc thanh đáy thành một khối bo tròn duy nhất `#slim-bottom-bar`; tích hợp dropdown nhãn nội bộ; menu `"⋯"` co giãn `< 900px`; sửa `escapeHtml`. |
| `src/ui/result-modal.ts` | Tối ưu hóa cỡ máy chiếu 92vw × 88vh; lưới tự động N=1..20; fit-text tên dài 1-40 ký tự; Lan Can Bảo Vệ 3 tầng và Backup Ribbon; sửa `escapeHtml`. |
| `src/ui/list-modal.ts` | Sửa `escapeHtml` an toàn chuỗi. |
| `src/ui/index.css` | Thêm CSS cho thanh điều khiển đơn khối, responsive `< 900px`, layout máy chiếu, lưới `grid-n-1` đến `grid-n-20`, backup ribbon, emergency pills, style inspector cards. |
| `test/ui.test.ts` | Bổ sung bộ test Phase 3f: kiểm thử N=1..20, đa độ phân giải (1080p, 720p, 390x844), vertical settings mới, F4 Style Inspector, nâng tổng số test lên **44 tests (100% pass)**. |
| `docs/handoff/ui.md` | Tài liệu bàn giao hoàn chỉnh cho Phase 3f. |

---

## 4. Kết Quả Kiểm Thử & Tiêu Chuẩn Kỹ Thuật

1. **Kiểm thử tự động Vitest (`npx vitest run test/ui.test.ts`)**:
   - **44 / 44 tests PASSED (100%)** trong `0.52s`:
     - *Thanh điều khiển đơn khối*: Khối bo tròn `#slim-bottom-bar` chứa trọn vẹn controls, nhãn nằm trong dropdown (`Mỗi lượt: N người`, `Chế độ: [Tên Mode]`), mode tắt có nhãn `(đang tắt)` và disabled, menu `"⋯"` mở menu phụ khi click.
     - *Popup kết quả máy chiếu*: Hiển thị đầy đủ $100\%$ tên người trúng cho tất cả $N \in [1, 2, 3, 4, 6, 8, 10, 12, 16, 20]$ với tên 1-45 ký tự; dải băng dự phòng `.result-backup-ribbon` luôn có đủ tên; hoạt động trơn tru trên 1080p, 720p, mobile 390x844; kích hoạt Lan Can Bảo Vệ chuyển layout khẩn cấp an toàn tuyệt đối; chuyển đổi cỡ hiển thị Vừa/Lớn/Máy chiếu lưu `localStorage`.
     - *Cài đặt dạng dọc mới*: `actorScale` chọn `rat_lon`, `clawSpeed` chọn `nhanh`, switch `cameraFocus` và `showTributeBanner` bật/tắt chuẩn xác và lưu cấu hình.
     - *Style Inspector*: Mở modal F4, chạy `runConsistencyAudit()` đạt chuẩn StyleKit stroke và font.
     - *Anti-Overflow Audit*: Không có bất kỳ cảnh báo tràn ngang nào (`overflowAudit` trả về 0 lỗi).

2. **TypeScript Compilation trong Vùng Sở Hữu**:
   - `src/ui/*`, `src/ui/index.css` và `test/ui.test.ts` đạt **0 lỗi TypeScript**.

---

## 5. Hướng Dẫn Tương Tác & Bàn Giao Cho Các Agent Khác

1. **Cho Agent `stage`**:
   - Khi kích hoạt chế độ trình chiếu (P / F11), UI Overlay sẽ tự động ẩn các thanh công cụ không cần thiết và tôn trọng vùng an toàn trình chiếu (Safe Zone).
   - Nút bốc lớn nổi ở góc trên hoặc thanh gọn dưới đáy được kích hoạt qua `engine.requestRound()`.
2. **Cho Agent `world` & `creature`**:
   - `actorScale`: Lấy giá trị từ `store.getState().config.actorScale` (`'vua' | 'lon' | 'rat_lon'`) để áp dụng scale tương ứng cho nhân vật (1.0x, 1.35x, 1.7x).
   - `clawSpeed`: Lấy giá trị từ `store.getState().config.clawSpeed` (`'cham' | 'vua' | 'nhanh'`) để điều chỉnh vận tốc di chuyển và hạ càng máy gắp (0.6x, 0.85x, 1.1x).
   - `cameraFocus`: Kiểm tra `store.getState().config.cameraFocus` để bật/tắt camera pan & zoom khi bốc trúng người.
   - `showTributeBanner`: Kiểm tra `store.getState().config.showTributeBanner` để vẽ dải băng hoa chúc mừng 20/10 trên bầu trời sân khấu.
3. **Phím tắt hỗ trợ người dùng**:
   - `Space`: Bốc ngay hoặc chuyển tiếp lượt mới.
   - `Esc`: Đóng mọi popup / modal đang mở.
   - `F4`: Mở nhanh Style Inspector modal kiểm tra StyleKit.
   - `F6`: Mở nhanh Backdrop Lab trong Debug tools.
