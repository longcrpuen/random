# PHASE 5.D MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật & Tinh chỉnh UI/VFX (Phase 5.D Master)**
> **Mục tiêu**: Giải quyết triệt để 6 vấn đề từ 3 ảnh chụp màn hình thực tế (`image_975e21.png`, `image_975dc7.png`, `image_9759ca.png`):
> 1. **Sửa lỗi Hiệu ứng Chuyển Mùa từ dưới lên (`BottomUpSeasonalSurgeFX`) chỉ chạy ở lần đầu tiên**: Đảm bảo mọi lần chuyển mùa (lần 2, lần 3, lần N...) đều kích hoạt đầy đủ đợt sóng/cơn lốc dâng từ dưới màn hình lên.
> 2. **Bổ sung hiệu ứng Fade-in & Fade-out mượt mà cho đợt trượt từ dưới lên**: Không để layer sóng/gió trượt lên rồi biến mất đột ngột; phải có biên độ mờ dần (`smooth opacity fade-out` + `soft gradient tail`) tan vào không gian ở cuối hành trình.
> 3. **Căn đúng tâm Hiệu ứng Bong Bóng & Hoa Lá Nổ Ra ngay tại Nút Tròn Thanh Trượt (`Slider Thumb`)**: Sửa lỗi bong bóng và hoa lá nổ lệch ra giữa màn hình thay vì nổ ra từ đúng vị trí nút tròn của mùa vừa chọn.
> 4. **Đưa Làn Sóng Tròn Lan Tỏa (`Expanding Shockwave Rings`) lên tầng Overlay không bị cắt cụt (`image_975e21.png`)**: Sửa lỗi vòng tròn sóng nổ ra vừa bị lệch tâm vừa bị cắt cụt phẳng lì ở mép trên và mép dưới khung thẻ (`Season Theme Card`).
> 5. **Thiết kế lại hình dáng 4 Dropdown trong Settings (`image_975dc7.png`)**: Đồng bộ độ bo góc (`concentric rounded geometry`), bỏ kiểu nút chính hình tròn (`999px`) nhưng menu con lại là hộp chữ nhật chứa các thẻ radio `○` thô kệch và thanh cuộn xám.
> 6. **Đồng bộ màu nút chọn Nhạc Nền (`BGM Track Pill`) theo 4 mùa & dịu mắt hơn (`image_9759ca.png`)**: Xóa màu hồng neon chói mắt (`#FF1493` / `#E91E63`) đang gán cứng trên nút bài nhạc nền đang chọn (`edcptk`), chuyển sang tông pastel dịu mắt đồng bộ 100% theo mùa.

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ toàn bộ tài liệu này** trước khi sửa bất kỳ file nào.
2. **Làm tuần tự từng hạng mục** từ `5D-01` đến `5D-06`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_5D.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `5D-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_5D.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`5D-02`).
4. **Giữ vững hiệu năng 144 FPS từ Phase 5.C**: Tuyệt đối không dùng lại `ctx.shadowBlur` trong vòng lặp hạt.
5. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi trước khi kết thúc.

---

## CHI TIẾT 6 HẠNG MỤC KỸ THUẬT (PHASE 5.D)

---

### TASK `5D-01`: Sửa Lỗi `BottomUpSeasonalSurgeFX` Chỉ Chạy Ở Lần Đầu Tiên & Thêm Hiệu Ứng Fade-Out Mượt Mà

#### 1. Bối cảnh & Nguyên nhân lỗi
- **Lỗi 1 — Chỉ lần chuyển mùa đầu tiên mới có hiệu ứng trượt từ dưới lên**:
  - Từ lần chuyển mùa thứ 2 trở đi, chỉ còn hiệu ứng nổ nhỏ ở nút bấm, còn đợt sóng/cơn lốc trượt từ dưới màn hình lên (`BottomUpSeasonalSurgeFX`) không xuất hiện nữa.
  - **Nguyên nhân**:
    - Trong `BottomUpSeasonalSurgeFX` (hoặc `SeasonThemeManager`), sau khi lần chạy đầu tiên kết thúc (`progress >= 1`), một trong các trạng thái sau đã không được reset hoặc bị khóa:
      1. Vòng lặp `requestAnimationFrame` riêng của `BottomUpSeasonalSurgeFX` đã dừng khi `active = false`, nhưng ở lần gọi `trigger(season)` thứ 2, biến `rafId` cũ vẫn khác `null` (hoặc hàm `startLoop()` không được gọi lại!), khiến canvas không được vẽ ở các lần sau.
      2. Hoặc các hạt/dải sóng trong `Object Pool` sau khi bay lên vượt quá `y < -100` đã bị đánh dấu `active = false`, nhưng hàm `trigger(season)` lần 2 không reset lại tọa độ `y = canvasHeight + offset` và `progress = 0` cho toàn bộ pool!
      3. Hoặc bộ chặn `throttle/cooldown` trong `5C-02` đặt điều kiện sai khiến các lần chuyển mùa tiếp theo bị `return` sớm.
- **Lỗi 2 — Lớp trượt từ dưới lên biến mất đột ngột thiếu hiệu ứng Fade**:
  - Khi dải sóng/lốc trượt lên hết hành trình (`progress = 1`), toàn bộ layer đang ở độ đậm `100%` tự nhiên tắt phụp (`display: none`), gây cảm giác cụt và không mượt.

#### 2. Giải pháp kỹ thuật (`src/effects/seasonal-surge-transition.ts`)
1. **Đảm bảo `trigger(season)` Chạy 100% Ở MỌI Lần Chuyển Mùa (Lần 1, 2, 3... N)**:
   - Viết lại hàm `trigger(season: SeasonId, originX?: number, originY?: number)` với cơ chế **Full State Reset**:
     ```typescript
     public trigger(season: SeasonId, originX?: number, originY?: number): void {
       this.currentSeason = season;
       this.isActive = true;
       this.startTime = performance.now();
       this.elapsed = 0;
       this.progress = 0;

       // Hiển thị lại canvas overlay ngay lập tức
       this.canvas.style.display = 'block';
       this.canvas.style.opacity = '1';

       // Reset toàn bộ Object Pool cho đợt sóng từ dưới lên
       this.reseedBottomUpSurgeParticles(season);

       // Nếu có tọa độ nút trượt (originX, originY), kích hoạt luôn vòng sóng tròn + hạt nổ tại đúng nút trượt
       if (typeof originX === 'number' && typeof originY === 'number') {
         this.spawnThumbBurstAndRings(season, originX, originY);
       }

       // BẮT BUỘC khởi động lại vòng lặp render nếu đang dừng
       if (this.rafId === null) {
         this.lastFrameTime = performance.now();
         this.rafId = requestAnimationFrame(this.tick);
       }
     }
     ```
   - Khi kết thúc hiệu ứng (`this.progress >= 1 && this.thumbRings.every(r => !r.active) && this.thumbBurstParticles.every(p => !p.active)`):
     - Đặt `this.isActive = false;`
     - **BẮT BUỘC đặt `this.rafId = null;`** trước khi `return` để lần gọi `trigger()` tiếp theo luôn khởi động lại vòng lặp `requestAnimationFrame` thành công!
2. **Thiết Kế Đường Cong Độ Mờ 3 Pha (`Smooth Fade-In & Fade-Out Envelope`) + Đuôi Sóng Mờ Dần (`Feathered Gradient Tail`)**:
   - Tổng thời lượng đợt trượt từ dưới lên: `DURATION = 1300ms`.
   - Tính hệ số `surgeAlpha` theo `progress = Math.min(1, elapsed / DURATION)`:
     - **Pha 1 — Khởi đầu mượt (`progress: 0.00 -> 0.12`)**:
       - `surgeAlpha = progress / 0.12` (tăng mượt từ `0.0 -> 1.0`).
     - **Pha 2 — Dâng trào đỉnh cao (`progress: 0.12 -> 0.55`)**:
       - `surgeAlpha = 1.0`.
     - **Pha 3 — Tan dần vào không trung (`progress: 0.55 -> 1.00`)**:
       - Dùng hàm easing mượt `const t = (progress - 0.55) / 0.45;`
       - `surgeAlpha = Math.max(0, Math.pow(1 - t, 1.8));` (giảm mượt mà từ `1.0` về `0.0` khi đợt sóng/cơn lốc trôi lên nửa trên màn hình!).
   - **Làm mềm đuôi dải sóng/lốc (`Feathered Vertical Gradient`)**:
     - Khi vẽ dải sóng biển (Mùa Hè) hoặc dải lụa gió (Xuân/Thu/Đông) trượt từ dưới lên:
       - Đỉnh sóng phía trên (`crestY`) có màu sắc rõ nét, nhưng phần thân sóng kéo xuống phía dưới (`crestY -> crestY + 320px`) phải dùng `LinearGradient` dọc chuyển độ trong suốt từ `rgba(r, g, b, 0.78 * surgeAlpha)` ở đỉnh sóng về **`rgba(r, g, b, 0.0)` ở đáy dải sóng**!
       - Nhờ vậy, dải sóng lướt qua màn hình như một làn nước/làn gió có đầu có đuôi mềm mại rồi tan biến hoàn toàn (`opacity -> 0`) trước khi kết thúc, không bao giờ bị cắt ngang hay biến mất đột ngột!

---

### TASK `5D-02`: Căn Đúng Tâm Hiệu Ứng Bong Bóng, Hoa Lá Nổ Ra & Vòng Sóng Tròn Ngay Tại Nút Tròn Thanh Trượt (`Slider Thumb`) + Không Bị Cắt Cụt (`image_975e21.png`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_975e21.png`)
- Quan sát ảnh `image_975e21.png`:
  1. **Vòng sóng tròn (`Shockwave Rings`) và Bong bóng / Hoa lá nổ ra bị lệch tâm ra giữa màn hình/giữa thẻ**:
     - Trong `image_975e21.png`, nút tròn của thanh trượt đang nằm ở vị trí **Mùa Thu** (bên phải), nhưng 2 vòng tròn màu cam lại tỏa ra từ **chính giữa thẻ** (giữa mùa Hạ và mùa Thu)! Tương tự, các bong bóng và hoa lá nổ ra cũng bị bắn ra ở giữa màn hình thay vì bắn ra từ chính tâm nút tròn trên thanh trượt.
  2. **Vòng sóng tròn bị dồn xuống layer dưới và bị cắt cụt ở mép trên & mép dưới khối thẻ**:
     - Trong `image_975e21.png`, vòng tròn màu cam bị vẽ chìm bên dưới các nút `Xuân, Hạ, Thu, Đông` và khi lan rộng ra tới mép trên của thanh trượt hoặc mép dưới của khung `.season-theme-card` thì bị **cắt cụt phẳng lì (`overflow: hidden`)** nhìn rất mất tự nhiên!

#### 2. Giải pháp kỹ thuật (`src/ui/settings-modal.ts` & `src/effects/seasonal-surge-transition.ts`)
1. **Xóa Bỏ Mọi Hiệu Ứng Vòng Sóng / Nổ Hạt Bị Nhốt Bên Trong DOM Của Thẻ `.season-theme-card`**:
   - Nếu trong `SettingsModal` đang có các phần tử DOM/SVG/Canvas con nằm bên trong `.season-theme-card` hoặc `.season-slider-container` để vẽ vòng tròn lan tỏa (`ripple` / `shockwave` / `bubble burst`), **hãy gỡ bỏ chúng khỏi DOM bên trong thẻ** và chuyển 100% lên vẽ trên **`#fx-overlay-canvas` toàn màn hình** (`position: fixed; inset: 0; z-index: 950; pointer-events: none;`)!
   - Vì `#fx-overlay-canvas` phủ toàn bộ cửa sổ trình duyệt và nằm trên cùng (`z-index: 950`), các vòng sóng tròn và cánh hoa/bong bóng nổ ra từ nút trượt sẽ **lan tỏa tự do ra cả bên ngoài khung thẻ mà không bao giờ bị cắt cụt hay bị các nút bên dưới đè lên**!
2. **Tính Chính Xác Tọa Độ Tâm Của Nút Tròn Thanh Trượt (`Exact Thumb Target Coordinates`)**:
   - Tại sao trước đó tọa độ lại bị lệch ra giữa hoặc lệch về vị trí cũ?
     - Vì khi người dùng vừa bấm chọn mùa mới (ví dụ từ `Hạ (index = 1)` sang `Thu (index = 2)`), nút tròn `.season-slider-thumb` có hiệu ứng CSS `transition: left 0.4s` nên tại mili-giây `t = 0` khi gọi `thumb.getBoundingClientRect()`, nút tròn vẫn đang ở vị trí cũ hoặc ở giữa! Hoặc code cũ lấy `card.getBoundingClientRect()` (tâm của cả thẻ) thay vì tâm của nút tròn tại mốc mùa mới!
   - **Công thức tính tâm nút tròn chính xác 100% tại mốc mùa đích (`seasonIndex: 0 | 1 | 2 | 3`)**:
     ```typescript
     function getSeasonThumbTargetScreenCenter(
       sliderTrackEl: HTMLElement,
       seasonIndex: number // 0: Xuân, 1: Hạ, 2: Thu, 3: Đông
     ): { x: number; y: number } {
       const rect = sliderTrackEl.getBoundingClientRect();
       // Tỉ lệ vị trí tâm nút tròn dọc theo thanh trượt (có tính padding đầu/cuối của thumb 26px)
       const thumbRadius = 26;
       const usableWidth = Math.max(1, rect.width - thumbRadius * 2);
       const ratio = seasonIndex / 3; // 0, 0.3333, 0.6667, 1.0
       const x = rect.left + thumbRadius + usableWidth * ratio;
       const y = rect.top + rect.height / 2;
       return { x, y };
     }
     ```
     *(Lưu ý: Nếu người dùng đặt con trỏ kéo trực tiếp nút tròn `.season-slider-thumb`, hãy căn chỉnh sao cho vị trí CSS `left` của `.season-slider-thumb` trên thanh trượt cũng dùng đúng công thức `calc(${(seasonIndex / 3) * 100}% ...)` hoặc lấy trực tiếp tâm thực tế của `.season-slider-thumb` sau khi đã cập nhật vị trí!)*
3. **Vẽ Tổ Hợp Nổ Tại Tâm Nút Tròn (`Thumb Shockwave Rings + Bubbles + Seasonal Flora Burst`)**:
   - Tại đúng tọa độ `(originX, originY)` vừa tính được của nút tròn thanh trượt trên `#fx-overlay-canvas`:
     1. **3 Vòng Sóng Tròn Đồng Tâm (`3 Expanding Concentric Rings`)**:
        - Khởi tạo tại chính tâm `(originX, originY)` với bán kính ban đầu `r = 22px` (bằng đúng bán kính nút tròn thanh trượt!) và nở rộng mượt mà ra `rMax = 165px`, `220px`, `275px` trong `650ms`.
        - Độ dày nét giảm dần `lineWidth = 4 * (1 - p)` và độ mờ giảm mượt `alpha = Math.pow(1 - p, 1.5) * 0.75` — lan tỏa tròn trịa hoàn hảo vượt ra ngoài viền thẻ mà không hề bị cắt cụt!
     2. **Hiệu Ứng Bong Bóng & Hoa Lá Nở Bung (`Thumb Bubble & Flora Bloom Burst`)**:
        - Bắn ra `20–24` hạt (gồm các **bong bóng tròn trong suốt lấp lánh** xen lẫn **hoa anh đào / nắng & sao biển / lá phong & ngân hạnh / bông tuyết băng** tùy theo mùa) xuất phát **100% từ đúng tâm `(originX, originY)` của nút tròn thanh trượt**, tỏa ra 360 độ với vận tốc ban đầu nhanh rồi giảm tốc nhẹ (`drag = 0.94`) và mờ dần (`fade-out`).

---

### TASK `5D-03`: Thiết Kế Lại 4 Dropdown Trong Settings Đồng Bộ Hình Khối & Thẩm Mỹ Cao Cấp (`image_975dc7.png`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_975dc7.png`)
- Quan sát ảnh `image_975dc7.png`:
  - Trong mỗi ô cài đặt (`Chế độ hoạt họa`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`), nút bấm chính (`Cụ Chó...`) đang bo tròn kiểu viên thuốc (`border-radius: 999px`), nhưng khi mở menu xổ xuống bên dưới thì khung menu và các thẻ option bên trong lại là **hình chữ nhật bo góc nhỏ**, bên trong mỗi option lại có một **vòng tròn radio `○` to đùng** và một **thanh cuộn dọc màu xám thô kệch của Windows**, khiến tổng thể nhìn rất lệch lạc và kém sang.

#### 2. Giải pháp kỹ thuật (`src/ui/settings-modal.ts` & `src/style.css`)
1. **Đồng Bộ Hóa Hình Học Bo Góc Đồng Tâm (`Concentric Rounded Geometry`)**:
   - **Khung thẻ ngoài (`.settings-grid-card`)**: `border-radius: 18px; padding: 14px 16px;`.
   - **Nút bấm Dropdown chính (`.settings-dropdown-trigger`)**:
     - Đổi `border-radius` từ `999px` (hình tròn/viên thuốc) thành **`border-radius: 14px`** để song song và đồng tâm tuyệt đối với 4 góc của khung thẻ ngoài và khung menu xổ xuống!
     - Viền `2px solid var(--theme-border-dark)`, bóng khối đáy `0 3px 0 var(--theme-border-dark)`, `padding: 10px 14px`, chiều cao vừa vặn `54px`.
     - Bên trái nút trigger hiển thị **Huy hiệu Icon của lựa chọn đang active** (ví dụ `🐕` trong ô vuông bo góc mềm `32px x 32px`, `border-radius: 9px`, nền `var(--theme-selected-card-bg)`), ở giữa là **Tên lựa chọn in đậm** + **Mô tả ngắn 1 dòng**, bên phải là **Nút mũi tên `▾` nằm trong ô bo góc nhẹ `26px x 26px`**.
2. **Làm Mới Hoàn Toàn Menu Xổ Xuống (`.settings-dropdown-menu`) & Các Mục Chọn (`.settings-dropdown-option`)**:
   - **Khung Menu Popover**:
     - Đặt `border-radius: 14px` (khớp 100% với nút trigger ở trên!), `border: 2.5px solid var(--theme-border-dark)`, `box-shadow: 0 8px 20px rgba(0, 0, 0, 0.16), 0 4px 0 var(--theme-border-dark)`, `padding: 6px`, `gap: 5px`.
   - **Mỗi Mục Option Bên Trong Menu**:
     - **XÓA BỎ HOÀN TOÀN vòng tròn radio `○` thô kệch bên trái!**
     - Thiết kế mỗi option là một hàng ngang gọn đẹp (`border-radius: 10px; padding: 9px 12px; display: flex; align-items: center; gap: 10px; transition: all 0.15s ease; border: 1.5px solid transparent;`):
       - **Cột trái**: Icon đặc trưng của option (`🎲`, `🛸`, `🏗️`, `🌊`, `🦤`, `🐕` hoặc `🚶`, `🏃`, `🧍`...) đặt trong badge bo góc `30px x 30px` (`border-radius: 8px`).
       - **Cột giữa (`flex: 1; min-width: 0`)**:
         - Dòng trên: Tên chế độ/mức độ (`font-weight: 700; font-size: 13.5px; color: var(--theme-text-primary)`).
         - Dòng dưới: Mô tả ngắn gọn (`font-size: 11.5px; opacity: 0.75; line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;`).
       - **Cột phải**: Nếu là option đang được chọn (`.selected`), hiển thị huy hiệu dấu tích **`✓`** (`width: 22px; height: 22px; border-radius: 7px; background: var(--theme-primary-btn); color: #fff; font-size: 12px; font-weight: 900; display: flex; align-items: center; justify-content: center;`), đồng thời tô nền hàng đó bằng `var(--theme-selected-card-bg)` và viền `1.5px solid var(--theme-primary-btn)`.
   - **Làm đẹp thanh cuộn (`Custom Sleek Scrollbar`)**:
     - Thay thanh cuộn xám to bản của trình duyệt trong `.settings-dropdown-menu` bằng CSS scrollbar mảnh 5px đồng bộ màu mùa:
       ```css
       .settings-dropdown-menu::-webkit-scrollbar {
         width: 6px;
       }
       .settings-dropdown-menu::-webkit-scrollbar-track {
         background: transparent;
         margin: 6px 0;
       }
       .settings-dropdown-menu::-webkit-scrollbar-thumb {
         background: var(--theme-primary-btn);
         border-radius: 999px;
       }
       ```

---

### TASK `5D-04`: Đồng Bộ Màu Trạng Thái Chọn Của Nhạc Nền (`BGM Track Selector`) Theo 4 Mùa & Dịu Mắt Hơn (`image_9759ca.png`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_9759ca.png`)
- Quan sát ảnh `image_9759ca.png` tại mục **"Chọn bài nhạc nền"**:
  - Nút bài nhạc đang được chọn (`edcptk`) vẫn bị gán cứng màu **hồng cánh sen neon cực đậm (`#FF1493` / `#E91E63`)** kèm chữ trắng, vừa quá chói mắt vừa không hề đổi màu khi người dùng đang ở Mùa Hạ, Mùa Thu hay Mùa Đông!

#### 2. Giải pháp kỹ thuật (`src/ui/settings-modal.ts` & `src/style.css`)
- Tìm các nút chọn bài nhạc nền trong `SettingsModal` (ví dụ `.bgm-track-btn`, `.bgm-preset-btn`, hoặc style inline trên nút active của danh sách nhạc nền):
  1. **Xóa hoàn toàn mã màu hồng đậm cố định (`#FF1493`, `#E91E63`, `#EC407A`, `#FF2A85`)**.
  2. **Đồng bộ trạng thái đang chọn (`.active` / `.selected`) của nút BGM theo đúng bảng màu dịu mắt của từng mùa**:
     - Áp dụng style nút 3D nhẹ nhàng, thanh lịch:
       - `background: var(--theme-bgm-active-bg)`
       - `color: var(--theme-bgm-active-text)`
       - `border: 2px solid var(--theme-primary-btn)`
       - `box-shadow: 0 2.5px 0 var(--theme-border-dark)`
       - `font-weight: 700`
     - Cụ thể bảng màu `--theme-bgm-active-bg` và `--theme-bgm-active-text` cho 4 mùa (tất cả đều là tông pastel ấm/mát dịu mắt, độ tương phản chữ cao, không bao giờ chói):
       - **🌸 Mùa Xuân (`spring`)**: Nền hồng phấn hoa đào dịu `#FCE4EC` (chuyển nhẹ `#F8BBD0`), viền `#D81B60`, chữ tím nâu đậm `#4A2535`.
       - **☀️ Mùa Hạ (`summer`)**: Nền xanh bạc hà nắng dịu `#E0F2F1` (chuyển nhẹ `#B2DFDB`), viền `#00897B`, chữ xanh rừng đậm `#004D40`.
       - **🍂 Mùa Thu (`autumn`)**: Nền vàng kem mật ong `#FFF3E0` (chuyển nhẹ `#FFE0B2`), viền `#E65100`, chữ nâu trầm `#4E342E`.
       - **❄️ Mùa Đông (`winter`)**: Nền xanh băng tuyết `#E1F5FE` (chuyển nhẹ `#B3E5FC`), viền `#0288D1`, chữ xanh biển sâu `#01579B`.
     - Đồng bộ luôn màu của thanh kéo **Âm lượng nhạc nền (`BGM Volume Slider`)** ngay bên dưới theo `var(--theme-primary-btn)` của mùa hiện tại.

---

### TASK `5D-05`: Rà Soát Chéo Toàn Bộ Hiệu Ứng Nút Kéo Mùa, Sóng Trượt & Dropdown

- Kiểm tra thực tế chuỗi thao tác sau:
  1. Mở bảng **Cài đặt (`SettingsModal`)**.
  2. Bấm hoặc kéo lần lượt qua lại nhiều vòng: `Xuân -> Hạ -> Thu -> Đông -> Xuân -> Thu -> Hạ`:
     - Ở **MỌI lần chuyển** (lần 1, 2, 3, 4, 5, 6...):
       - Đợt sóng/cơn lốc biểu tượng của mùa đó **luôn trượt từ đáy màn hình lên** và **mờ dần (`fade-out`) mượt mà** khi lên cao, không bao giờ bị mất ở các lần sau hay biến mất đột ngột.
       - Vòng sóng tròn (`Shockwave Rings`) và chùm **bong bóng + hoa lá nổ ra** luôn xuất phát **chính xác 100% từ tâm nút tròn trên thanh trượt** tại vị trí mùa vừa chọn, và **lan tỏa trọn vẹn ra ngoài mà không bị cắt cụt** bởi viền trên/dưới của khung thẻ.
  3. Mở từng Dropdown trong 4 ô cài đặt (`Chế độ hoạt họa`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`):
     - Nút chính và menu xổ xuống đều bo góc `14px` đồng bộ, các lựa chọn bên trong gọn đẹp có icon badge + dấu tích `✓` (không còn vòng tròn radio `○` và thanh cuộn xám thô).
  4. Kiểm tra mục **Chọn bài nhạc nền**:
     - Nút bài nhạc đang chọn đổi màu pastel dịu mắt theo đúng mùa (`Xuân / Hạ / Thu / Đông`), không còn màu hồng đậm chói mắt.

---

### TASK `5D-06`: Viết Bộ Unit Tests (`tests/phase5d-regressions.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase5d-regressions.test.ts` kiểm tra tự động toàn bộ 6 yêu cầu của Phase 5.D:
1. **Repeated Bottom-Up Surge Execution**:
   - Gọi chuyển mùa liên tiếp 5 lần (`spring -> summer -> autumn -> winter -> spring`) và xác nhận ở cả 5 lần, `BottomUpSeasonalSurgeFX.isActive` đều được bật thành `true`, `progress` reset về `0`, và các hạt trượt từ dưới lên đều được khởi tạo lại đầy đủ.
2. **Smooth Fade-In & Fade-Out Opacity Curve**:
   - Kiểm tra hàm tính `surgeAlpha(progress)` của `BottomUpSeasonalSurgeFX`: tại `progress = 0` (`alpha = 0`), tại `progress = 0.35` (`alpha = 1`), tại `progress = 0.8` (`0 < alpha < 0.5`), và tại `progress = 1.0` (`alpha === 0`).
3. **Exact Slider Thumb Origin & Unclipped Overlay Rendering**:
   - Kiểm tra hàm `getSeasonThumbTargetScreenCenter(trackEl, seasonIdx)` trả về tọa độ `x` tăng dần chính xác theo 4 mốc `0, 1, 2, 3` dọc theo thanh trượt (không bao giờ cố định ở tâm màn hình), và xác nhận cả vòng sóng tròn (`thumbRings`) lẫn hạt bong bóng/hoa lá nổ (`thumbBurstParticles`) đều được vẽ trên `#fx-overlay-canvas` toàn màn hình tại đúng tọa độ `(originX, originY)` đó.
4. **Settings Dropdown Concentric Geometry & No Radio Circles**:
   - Kiểm tra DOM của 4 Dropdown trong `SettingsModal` dùng class bo góc đồng bộ (`border-radius: 14px`), không chứa vòng tròn radio giả `.radio-circle` bên trong menu dropdown.
5. **BGM Active Button Seasonal Sync & Soft Pastel Palette**:
   - Xác nhận nút bài nhạc nền đang chọn (`.bgm-track-btn.active`) sử dụng biến màu theo mùa (`--theme-bgm-active-bg`), không chứa mã màu hồng neon cố định (`#ff1493`, `#e91e63`, `#ff1e8a`).

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
