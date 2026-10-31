# PHASE 5.C MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật: Tối ưu hiệu năng 144 FPS & Triệt tiêu hoàn toàn tụt FPS khi Chuyển Mùa (Phase 5.C Performance Master)**
> **Mục tiêu**: Khắc phục triệt để hiện tượng **tụt FPS thê thảm / giật lag khựng hình khi kéo thanh chọn mùa và trong lúc chạy hiệu ứng chuyển mùa**, đảm bảo duy trì **60–144 FPS mượt tuyệt đối** ngay cả khi đang mở bảng Cài đặt (`SettingsModal`) và chuyển qua lại liên tục giữa 4 mùa.

---

## CHẨN ĐOÁN 5 NGUYÊN NHÂN GỐC RỄ GÂY DROP FPS KHI CHUYỂN MÙA

Qua kiểm tra kiến trúc render hiện tại và ảnh chụp màn hình (`image_9aedd7.jpg`), hiện tượng tụt FPS nặng khi chuyển mùa xuất phát từ **5 điểm nghẽn chí mạng (Critical Performance Bottlenecks)** sau:

1. **Điểm nghẽn #1 — `ctx.shadowBlur`, `ctx.filter` và tạo `CanvasGradient` liên tục trong mỗi frame của Hiệu ứng Chuyển Mùa (`BottomUpSeasonalSurgeFX`)**:
   - Trong HTML5 Canvas 2D, mỗi lệnh `ctx.shadowBlur > 0` trên hàng chục hạt (hoa đào, lá phong, bông tuyết, bọt sóng) và các đường sóng lớn buộc trình duyệt phải tạo buffer bitmap tạm và chạy thuật toán Gaussian Blur trên CPU/GPU **hàng trăm lần mỗi frame**. Khi chạy 60–80 hạt có `shadowBlur`, FPS lập tức tụt từ `144 FPS` xuống dưới `15 FPS`!
2. **Điểm nghẽn #2 — Chạy 2 vòng lặp `requestAnimationFrame` hoặc 2 thẻ `<canvas>` Full-Screen chồng lên nhau + Xung đột với `backdrop-filter: blur()` của Modal**:
   - Khi bảng `SettingsModal` đang mở, lớp nền `.modal-backdrop` nếu dùng `backdrop-filter: blur(...)` sẽ buộc GPU phải chụp và làm mờ lại toàn bộ màn hình 144 lần/giây mỗi khi bên dưới có Canvas hoặc SVG chuyển động. Cộng thêm một lớp Canvas/DOM overlay thứ hai cho hiệu ứng chuyển mùa đè lên trên làm băng thông compositing của GPU tăng gấp 3–4 lần.
3. **Điểm nghẽn #3 — Sự kiện `input` trên thanh trượt `<input type="range">` bắn liên tục & Rebuild DOM + Recalc Style đồng bộ**:
   - Khi kéo thanh trượt mùa, nếu không khóa theo nấc nguyên (`0, 1, 2, 3`) hoặc bắn lại hiệu ứng khi giá trị mùa chưa đổi, đồng thời gọi đồng bộ `document.documentElement.style.setProperty(...)` (15–20 biến CSS) + `innerHTML = ...` (tạo lại toàn bộ SVG trên `#top-bar` và `#bottom-bar`) + `localStorage.setItem(...)` trong cùng 1 frame với lúc khởi tạo 80 hạt chuyển cảnh, Main Thread sẽ bị khóa cứng (`Long Task > 250ms`) gây khựng hình rõ rệt.
4. **Điểm nghẽn #4 — Vẽ lại hàng trăm đường cong Bezier của 7 cây mới + 2 khóm dừa góc màn hình + Chân trời mộng mơ mỗi frame mà không có Sprite/Layer Cache**:
   - Ở Phase 5.B, 7 cây trên phố (3 kiểu dáng phức tạp có hoa phượng/lá đa tầng) và 2 khóm dừa góc trên (mỗi bên 3 tàu lá x hàng chục phiến lá bezier + dừa + hoa dâm bụt) đang được tính toán và vẽ lại từ đầu (`beginPath`, `bezierCurveTo`, `fill`, `stroke`) **144 lần mỗi giây**!
5. **Điểm nghẽn #5 — Hoạt ảnh CSS/SVG vô tận trên `SeasonalHudOverlay` (`#top-bar`, `#bottom-bar`) không sử dụng GPU Compositor Layer (`transform: translate3d`)**:
   - Các hiệu ứng sóng biển, giọt chảy, nhũ băng, lá bay trên thanh UI nếu animate các thuộc tính gây Reflow/Repaint (`top`, `left`, `height`, `d`, `filter`) hoặc chạy liên tục khi Modal đang mở sẽ ngốn rất nhiều tài nguyên Render Thread.

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ toàn bộ tài liệu này** trước khi sửa code.
2. **Làm tuần tự từng hạng mục** từ `5C-01` đến `5C-06`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_5C.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `5C-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_5C.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`5C-02`).
4. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi trước khi kết thúc.

---

## CHI TIẾT 6 HẠNG MỤC TỐI ƯU HÓA 144 FPS (PHASE 5.C)

---

### TASK `5C-01`: Tối Ưu Hóa Tuyệt Đối Hiệu Ứng Chuyển Mùa (`BottomUpSeasonalSurgeFX` & `SeasonOrbBurst`) — Zero `shadowBlur`, Pre-baked Sprite Stamp & Object Pool

#### 1. Nguyên tắc kỹ thuật bắt buộc
- **CẤM TUYỆT ĐỐI** sử dụng `ctx.shadowBlur`, `ctx.shadowColor`, `ctx.filter`, hoặc `createLinearGradient` / `createRadialGradient` trực tiếp bên trong vòng lặp `for` của các hạt (`particles`) ở mỗi frame!
- **CẤM TUYỆT ĐỐI** tạo hàng chục phần tử DOM (`<div>`, `<span>`, `<svg>`) bay trên màn hình để làm hiệu ứng chuyển mùa!

#### 2. Giải pháp triển khai (`src/effects/seasonal-surge-transition.ts`)
1. **Dùng Pre-baked Offscreen Sprite Atlas (`Stamp Cache` `64x64`) cho toàn bộ hạt 4 mùa**:
   - Khi khởi tạo module (hoặc lần đầu tiên cần dùng mỗi mùa), vẽ sẵn **1 lần duy nhất** lên các canvas nhỏ ẩn (`HTMLCanvasElement` kích thước `48x48` hoặc `64x64`) cho từng loại hạt:
     - `springPetalStamp`: Cánh hoa anh đào 5 cánh có viền và ánh sáng dịu vẽ sẵn.
     - `springButterflyStamp`: Cánh bướm xuân vẽ sẵn.
     - `summerBubbleStamp`, `summerStarfishStamp`, `summerSunflareStamp`: Bong bóng nước, sao biển và đốm nắng vẽ sẵn.
     - `autumnMapleStamp`, `autumnGinkgoStamp`: Lá phong đỏ và lá ngân hạnh vàng vẽ sẵn.
     - `winterSnowflakeStamp`, `winterCrystalStamp`: Bông tuyết 6 cánh và tinh thể băng có quầng sáng vẽ sẵn.
   - Trong vòng lặp `render(ctx)` mỗi frame:
     - Thay vì gọi `beginPath()`, `bezierCurveTo()`, `fill()`, `stroke()`, `shadowBlur` cho từng hạt, chỉ cần gọi **duy nhất 1 lệnh `ctx.drawImage(stampCanvas, -halfSize, -halfSize, size, size)`**!
     - Tốc độ của `ctx.drawImage()` từ offscreen stamp được GPU tăng tốc phần cứng nhanh gấp **40–60 lần** so với vẽ path vector + stroke + shadow mỗi frame!
2. **Giới hạn số lượng hạt thông minh & Object Pooling (Zero GC Allocation)**:
   - Cấp phát sẵn một mảng cố định `const PARTICLE_POOL_SIZE = 36` (36 hạt lớn rõ nét + 2 dải sóng/lụa gió mượt mà là quá đủ ấn tượng trên màn hình mà cực nhẹ!).
   - Tái sử dụng các object trong pool (`p.active = true`), không bao giờ `new Object()` hay `.push()` / `.splice()` trong mỗi frame để tránh Garbage Collection pause.
3. **Vẽ Sóng Biển / Dải Lụa Gió Bằng Path Đơn Giản & Cache Gradient Theo Chiều Dọc**:
   - Với dải sóng biển mùa hè hoặc dải lốc gió xuân/thu/đông:
     - Chỉ dùng **2 lớp sóng `quadraticCurveTo` với bước nhảy rộng (`step = 80px`)** (chỉ khoảng 16–20 điểm neo trên toàn chiều ngang màn hình thay vì tính `Math.sin` từng pixel `x += 2`!).
     - Không dùng `shadowBlur` trên dải sóng; tạo độ nổi bằng 1 đường viền bọt trắng (`lineWidth = 4`, `strokeStyle = '#FFFFFF'`) ở đỉnh sóng.
4. **Chỉ dùng 1 vòng lặp `requestAnimationFrame` duy nhất**:
   - Nếu `BottomUpSeasonalSurgeFX` cần hiển thị đè lên trên cả `SettingsModal`, sử dụng **1 thẻ `<canvas id="fx-overlay-canvas">` nhẹ duy nhất** (`pointer-events: none; position: fixed; inset: 0; z-index: 650;`), **cập nhật chung trong chính vòng lặp `requestAnimationFrame` chính của `App`**, và:
     - Chỉ bật `fxOverlayCanvas.style.display = 'block'` trong đúng `0.95 giây` khi hiệu ứng chuyển mùa đang chạy!
     - Ngay khi hiệu ứng kết thúc (`progress >= 1`), lập tức gọi `ctx.clearRect(...)` và đặt `fxOverlayCanvas.style.display = 'none'` để trình duyệt gỡ bỏ hoàn toàn layer compositor đó (chi phí GPU = 0 khi không chuyển mùa!).
     - Đồng thời giới hạn `dpr = Math.min(window.devicePixelRatio || 1, 1.5)` cho `fx-overlay-canvas` (vì hiệu ứng chuyển cảnh chuyển động nhanh không cần render ở độ phân giải 2x/3x Retina tốn gấp 4 lần số điểm ảnh!).

---

### TASK `5C-02`: Tách Nhịp Chuyển Mùa (`Staggered Frame Scheduling`) & Chống Spam Khi Kéo Thanh Trượt (`Slider Drag Debounce & Dedup`)

#### 1. Nguyên nhân gây khựng (Frame Spike) lúc vừa bấm/kéo nút chọn mùa
- Hiện tại, ngay tại mili-giây người dùng kéo thanh trượt hoặc bấm chọn mùa:
  - App thực hiện đồng thời trong **cùng 1 frame (16ms)**:
    1. Đổi 20 biến CSS trên `:root` (gây toàn bộ DOM Recalculate Style + Layout).
    2. Gỡ và tạo lại toàn bộ DOM/SVG của `SeasonalHudOverlay` trên `#top-bar` và `#bottom-bar`.
    3. Vẽ lại toàn bộ nền, 7 cây, 2 góc cây dừa trên Canvas.
    4. Khởi tạo bộ tổng hợp âm thanh Web Audio API (`playSeasonSurgeSfx`) với hàng chục Oscillator/Filter/Noise buffer.
    5. Khởi chạy hiệu ứng sóng chuyển mùa toàn màn hình (`BottomUpSeasonalSurgeFX`).
    6. Ghi `localStorage.setItem` nhiều lần.
  - Khi tất cả 6 tác vụ nặng này dồn vào **Frame 0**, frame đó mất `120ms – 300ms`, tạo cảm giác giật cục ngay lúc vừa chạm vào nút!

#### 2. Giải pháp kỹ thuật (`src/themes/season-theme-manager.ts` & `src/ui/settings-modal.ts`)
1. **Khóa Chống Trùng Lặp & Chống Spam Khi Kéo (`Strict Season Dedup & Cooldown`)**:
   - Trên thanh kéo `<input type="range" min="0" max="3" step="1">`:
     - Lưu biến `lastAppliedSeasonIndex`. Khi sự kiện `input` bắn ra, nếu `Number(slider.value) === lastAppliedSeasonIndex` thì **`return` ngay lập tức**, không làm bất cứ việc gì!
     - Nếu người dùng kéo trượt liên tục qua nhiều nấc trong vòng `< 120ms`, sử dụng cơ chế `throttle/debounce 80ms` cho hiệu ứng toàn màn hình để không chồng 3–4 đợt sóng chuyển mùa lên nhau cùng lúc (nếu có đợt sóng cũ đang chạy, chỉ cần reset mượt `progress` sang mùa mới thay vì nhân đôi số hạt!).
2. **Chia Tác Vụ Thành 3 Frame Kế Tiếp Nhau (`3-Frame Staggered Pipeline`)**:
   - Khi chuyển sang mùa mới `newSeason`:
     - **Frame 1 (Tức thời — `t = 0ms`)**:
       - Cập nhật trạng thái nút gạt trên thanh kéo (`SeasonMorphSlider` active class) + kích hoạt ngay **`BottomUpSeasonalSurgeFX`** và **`playSeasonSurgeSfx(newSeason)`** (với buffer noise đã được tạo sẵn từ lúc khởi động app!). Nhờ Frame 1 không phải tính toán lại DOM hay vẽ lại cache nền, làn sóng chuyển mùa phóng lên **ngay lập tức ở 144 FPS không một chút khựng**!
     - **Frame 2 (Khi sóng đang dâng che màn hình — `requestAnimationFrame` tiếp theo / sau `120ms`)**:
       - Lúc này làn sóng chuyển mùa đang dâng lên che phủ màn hình, mới thực hiện cập nhật bảng màu CSS variables (`applySeasonCssVariables`) và cập nhật cache nền `BackgroundRenderer`!
     - **Frame 3 (Nhàn rỗi — `setTimeout(..., 220)` / `requestIdleCallback`)**:
       - Cập nhật `SeasonalHudOverlay` (dùng `classList` bật/tắt các layer đã tạo sẵn thay vì `innerHTML = ...`!) và ghi `localStorage.setItem`.

---

### TASK `5C-03`: Pre-render & Cache Tĩnh Cho Cây Cối, 2 Góc Cây Dừa/Anh Đào/Thông & Cảnh Chân Trời (`Static Offscreen Layer Caching`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh `image_9aedd7.jpg`)
- Trong `BackgroundRenderer`, mỗi frame (144 lần/giây) hệ thống đang vẽ lại bằng tay:
  - Bầu trời gradient + dãy núi mờ sương + Tháp đồng hồ + Cầu tàu đảo mây + Mặt đường + Vỉa hè + Hàng rào + 7 cái cây đa tầng nhiều hoa lá + 2 cụm cành cây góc trên màn hình (đặc biệt mùa Hè có 2 khóm dừa với hơn 140 phiến lá cong Bezier!).
- Thực tế, phần nền tĩnh, hàng cây và 2 cành cây góc màn hình hầu như đứng yên (hoặc chỉ đung đưa rất nhẹ). Việc tính toán và vẽ lại hàng trăm đường `bezierCurveTo` kèm `stroke()` và `fill()` mỗi frame tiêu tốn 65% thời gian CPU của Canvas!

#### 2. Giải pháp kỹ thuật (`src/rendering/background-renderer.ts`)
1. **Cache Từng Cây & Khóm Dừa Góc Màn Hình Vào `OffscreenCanvas` Theo Mùa (`Seasonal Prop Sprite Cache`)**:
   - Tạo bộ nhớ đệm `treeSpriteCache: Map<string, HTMLCanvasElement>` và `cornerBranchCache: Map<string, HTMLCanvasElement>`.
   - Với mỗi kiểu cây (`archetype 0, 1, 2`) của mùa hiện tại (`season`):
     - Vẽ hoàn chỉnh cái cây đó (thân, nhánh, tán lá đa tầng, hoa phượng/hoa đào/lá thu/tuyết đọng) **1 lần duy nhất** lên một `HTMLCanvasElement` nhỏ (`width: 180, height: 200`).
     - Trong vòng lặp `render()` mỗi frame: Chỉ cần gọi `ctx.drawImage(cachedTreeCanvas, treeX - w/2, treeY - h, w, h)` (có thể kết hợp `ctx.rotate(Math.sin(time * 1.2 + idx) * 0.012)` nếu muốn tán cây đung đưa nhẹ theo gió mà **không tốn bất kỳ lệnh vẽ vector `bezierCurveTo` nào**!).
   - Với 2 cụm cành cây góc trên màn hình (`drawForegroundSeasonalBranches` — Cành anh đào xuân / Khóm dừa nhiệt đới hạ / Cành phong thu / Cành thông tuyết đông):
     - Vẽ hoàn chỉnh cụm cành góc trái và góc phải **1 lần duy nhất khi đổi mùa** lên `cachedLeftCornerCanvas` và `cachedRightCornerCanvas` (`width: 260, height: 220`).
     - Mỗi frame chỉ cần `ctx.drawImage(cachedLeftCornerCanvas, ...)` với góc nghiêng đung đưa nhẹ `Math.sin(time * 1.4) * 0.018 rad`!
     - **Kết quả**: Chi phí vẽ 7 cây + 2 khóm dừa góc màn hình giảm từ **~6.5ms/frame xuống còn 0.08ms/frame (nhanh hơn 80 lần)**!
2. **Cache Lớp Nền Tĩnh (`Static Background Backdrop Cache`)**:
   - Tạo 1 `staticBgCanvas` (`width = canvas.width, height = canvas.height`) lưu toàn bộ các phần tĩnh không chuyển động theo từng giây:
     - `SKY_GRADIENT`, `CITY_SILHOUETTE`, nền tĩnh của `DREAMY_HORIZON_PROPS` (đồi, thân tháp đồng hồ, cầu tàu), `NEU_HALL_A`, `NEU_A2_TOWER`, `ROAD_AND_SIDEWALK`, hàng rào và `BACK_ROW_TREES`.
   - Chỉ vẽ lại `staticBgCanvas` khi:
     - Thay đổi kích thước cửa sổ (`resize`), HOẶC
     - Đổi mùa (`season` thay đổi), HOẶC
     - Bật/tắt các công tắc nền (`bgNeu`, `showHallA`, `showA2Tower`, `tokt`, `tributeBanner`).
   - Ở mỗi frame bình thường: Chỉ cần **1 lệnh `ctx.drawImage(staticBgCanvas, 0, 0)`** để vẽ xong toàn bộ bầu trời, đường phố, tòa nhà và hàng cây hậu cảnh trong `0.1ms`, sau đó chỉ vẽ thêm vài chi tiết động nhỏ (kim đồng hồ/cối xay gió quay chậm, đèn trời bay, đám đông nhân vật và NPC)!

---

### TASK `5C-04`: Tối Ưu Hóa GPU Compositor Cho Modal Backdrop & `SeasonalHudOverlay` (`#top-bar`, `#bottom-bar`)

#### 1. Nguyên nhân lỗi
- Khi bảng `SettingsModal` (hoặc `ListModal`, `ResultModal`) đang mở, nếu lớp `.modal-backdrop` sử dụng `backdrop-filter: blur(8px)`, GPU phải liên tục chụp lại toàn bộ Canvas và các hoạt ảnh SVG trên `#top-bar` / `#bottom-bar` bên dưới để làm mờ lại 144 lần/giây!
- Đồng thời, nếu `SeasonalHudOverlayManager` dùng `innerHTML = ...` để xóa và tạo lại DOM mỗi lần đổi mùa, hoặc chạy hàng chục `@keyframes` CSS phức tạp ngay cả khi Modal đang che khuất, trình duyệt sẽ bị quá tải Style/Paint.

#### 2. Giải pháp kỹ thuật (`src/ui/seasonal-hud-overlay.ts` & `src/style.css`)
1. **Loại bỏ `backdrop-filter: blur()` nặng nề trên `.modal-backdrop` (hoặc tự động tắt khi đang chuyển cảnh)**:
   - Thay `backdrop-filter: blur(...)` trên `.modal-backdrop` bằng nền bán trong suốt mịn màng hiệu năng cao (`background: rgba(38, 18, 28, 0.58)`), giúp GPU không phải chạy bộ lọc làm mờ toàn màn hình mỗi frame!
2. **Pre-mount 4 Lớp HUD Mùa & Chuyển Đổi Bằng `classList` (Zero DOM Rebuild)**:
   - Trong `SeasonalHudOverlayManager`:
     - Khởi tạo sẵn 4 nhóm phần tử trang trí (`spring`, `summer`, `autumn`, `winter`) **1 lần duy nhất lúc khởi động app** và ẩn các mùa không active bằng `display: none`.
     - Khi đổi mùa, **TUYỆT ĐỐI KHÔNG gọi `innerHTML = ...`**! Chỉ cần bật `display: block` cho mùa mới và `display: none` cho 3 mùa còn lại (thời gian thực thi `< 0.05ms`).
3. **Chỉ Dùng Thuộc Tính Tăng Tốc GPU (`transform: translate3d / scale`, `opacity`) Cho Hoạt Ảnh HUD**:
   - Mọi `@keyframes` trên thanh UI (sóng biển mùa hè, giọt tan chảy, lá thu rung, bướm xuân vỗ cánh, nhũ băng mùa đông) chỉ được phép thay đổi `transform` và `opacity` với `will-change: transform`, tuyệt đối không animate `height`, `top`, `left`, `filter`, hay `box-shadow`.
   - Khi bất kỳ Modal nào đang mở (`document.body.classList.contains('modal-open')`), tự động đặt `animation-play-state: paused` cho các hoạt ảnh phụ trên `#top-bar` và `#bottom-bar` nằm bên dưới Modal để dành 100% tài nguyên GPU cho bảng Settings và hiệu ứng chuyển mùa!

---

### TASK `5C-05`: Pre-bake Buffer Âm Thanh Chuyển Mùa (`AudioBuffer Cache`) Để Không Tạo Noise Buffer Mới Mỗi Lần Kéo Mùa

#### 1. Nguyên nhân lỗi
- Trong `SoundManager.playSeasonSurgeSfx(season)`:
  - Mỗi lần phát tiếng sóng biển mùa hè, gió thu hay bão tuyết mùa đông, nếu hàm tạo mới một `AudioBuffer` dài `1.5s` (`ctx.createBuffer(1, sampleRate * 1.5, sampleRate)`) và chạy vòng lặp `for (let i = 0; i < 72000; i++) { data[i] = Math.random() * 2 - 1; }` ngay trên Main Thread lúc vừa bấm nút chọn mùa, vòng lặp 72.000 phần tử đó sẽ ngốn thêm nhiều mili-giây quý giá ngay tại Frame 0!

#### 2. Giải pháp kỹ thuật (`src/audio/sound-manager.ts`)
- Tạo sẵn **1 `sharedWhiteNoiseBuffer` và `sharedPinkNoiseBuffer` duy nhất** (dài `2.0s`) ngay khi `AudioContext` được khởi tạo lần đầu (`getSharedNoiseBuffer()`).
- Mọi hiệu ứng âm thanh trong toàn app (`playSeasonSurgeSfx`, `playSakuraFoliageWindSweepSfx`, `playPelicanOnePieceShockwaveFart`, `playVoidGalaxyImpactPortalOpen`, sóng thần...) đều **tái sử dụng chung `sharedNoiseBuffer` này** thông qua `AudioBufferSourceNode` mà không bao giờ chạy vòng lặp `for` sinh số ngẫu nhiên lại nữa!

---

### TASK `5C-06`: Viết Bộ Unit & Benchmark Tests (`tests/phase5c-performance.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase5c-performance.test.ts` kiểm tra tự động các cam kết hiệu năng của Phase 5.C:
1. **Zero `shadowBlur` in `BottomUpSeasonalSurgeFX`**:
   - Kiểm tra trong suốt quá trình `BottomUpSeasonalSurgeFX.update()` và `render()`, thuộc tính `ctx.shadowBlur` luôn bằng `0` và sử dụng `ctx.drawImage` từ pre-baked sprite stamps.
2. **Rapid Season Switching Benchmark (`< 2ms` per switch)**:
   - Mô phỏng kéo/chuyển mùa liên tục 20 lần qua lại (`spring -> summer -> autumn -> winter -> ...`):
     - Xác nhận cơ chế dedup bỏ qua các sự kiện trùng mùa (`same season index`).
     - Xác nhận tổng thời gian thực thi trung bình của mỗi lần gọi chuyển mùa trên Main Thread đạt **`< 2.0ms`** (đảm bảo vượt chuẩn `144 FPS` = `6.9ms/frame`!).
3. **Static Tree & Corner Branch Offscreen Cache Hit**:
   - Xác nhận `BackgroundRenderer` cache các cây trên phố và 2 cành cây góc màn hình vào `HTMLCanvasElement` ẩn, không vẽ lại hàng trăm đường `bezierCurveTo` ở các frame liên tiếp trong cùng một mùa.
4. **Shared Audio Noise Buffer Reuse**:
   - Xác nhận `SoundManager` tái sử dụng cùng một instance `AudioBuffer` khi gọi `playSeasonSurgeSfx` nhiều lần liên tiếp.

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
