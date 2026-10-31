# PHASE 5.A MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật & Sửa lỗi trực quan (Phase 5.A Master)**
> **Mục tiêu**: Khắc phục triệt để 7 vấn đề từ bản chụp màn hình thực tế:
> 1. Sửa lỗi giao diện thẻ **Thanh kéo chọn 4 mùa bị cắt cụt** và biến 4 mục cài đặt (`Mode`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`) thành **Dropdown đóng/mở thực sự** (ẩn danh sách thẻ radio khi chưa bấm mở).
> 2. Thiết kế lại bộ âm thanh **Mode Gắp Thú (`ClawMode`)** mang đẳng cấp **"Galaxy Impact / The Void Dimensional Shatter"** (tương tự độ uy lực của Bồ nông One Piece vừa làm nhưng mang màu sắc Hư Vô Vũ Trụ).
> 3. Sửa lỗi **Layer Nền Phía Sau (`Background & Dreamy Horizon Layering`)** khi các khối nhà chữ nhật màu kem đâm xuyên qua tháp đồng hồ, đèn trời, vòng quay và chân đồi tràn xuống vỉa hè.
> 4. Sửa dứt điểm lỗi **Layer Quần Đùi Chấm Bi (`Boxers`) bị 2 nét chân vẽ đè lên trên** ở tư thế `Che quần đùi (coverBoxers)` và `Gag trang phục` trong cả `CrowdSprite` gốc lẫn `CharacterDebugModal`, đồng thời bổ sung động tác đầy đủ cho nhóm `Khác` và `Custom`.
> 5. Đồng bộ 100% trạng thái hành động giữa **NPC và Người chơi thật trong Mode UFO** (và các mode khác): không để NPC tự ý chuyển về động tác đi bộ bình thường ngay khi vừa hút xong người cuối cùng trong khi đĩa bay UFO vẫn còn trên màn hình.
> 6. Tinh chỉnh lại **Động tác Cầm Điện Thoại 2 Khúc (`Two-Segment Arm Phone Pose`)** để cẳng tay gập hướng lên ngực/mặt tự nhiên (xem tin nhắn hoặc giơ cao chụp selfie), không bị dính điện thoại vào cùi chỏ chĩa xuống đất.
> 7. Thiết kế **Hiệu ứng 4 Mùa Biến Hóa Trực Tiếp Lên Các Thanh UI (`Seasonal Living HUD Overlays`)**: Đông (Tuyết đọng dày & nhũ băng), Hè (Hiệu ứng tan chảy `Melt Drips` & sóng nhiệt `Heat Haze` bốc lên), Thu (Chùm lá phong/quả sồi đậu trên gờ thanh bị gió thổi bay ra), Xuân (Dây hoa đào nở & bướm đậu trên thanh UI bay lên khi di chuột).

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ toàn bộ tài liệu này** trước khi sửa bất kỳ file nào.
2. **Làm tuần tự từng hạng mục** từ `5A-01` đến `5A-08`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_5A.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `5A-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_5A.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`5A-02`).
   - Tuyệt đối không làm gộp một mạch đến cuối rồi mới đánh dấu checklist.
4. **Tuân thủ `LayerRegistry` (`src/core/layer-registry.ts`)**: Không dùng số ma thuật `999999`.
5. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi trước khi kết thúc.

---

## CHI TIẾT 8 HẠNG MỤC KỸ THUẬT (PHASE 5.A)

---

### TASK `5A-01`: Sửa Lỗi Thẻ Kéo Thả Chọn Mùa Bị Cắt Cụt & Biến 4 Mục Cài Đặt Thành Dropdown Thu Gọn Thực Sự

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_3160a3.png`)
- **Lỗi 1 — Thẻ `"🎨 Chủ đề 4 Mùa (Season Theme)"` bị bẹp dí và cắt mất nửa chữ**:
  - Trên ảnh `image_3160a3.png`, khung chứa `"🎨 Chủ đề 4 Mùa (Season Theme)"` ở đầu Settings bị giới hạn chiều cao cứng (`height` / `max-height` nhỏ hoặc `overflow: hidden` trên flex item không có `flex-shrink: 0`), khiến toàn bộ thanh kéo 4 mùa bên dưới bị cắt mất hoàn toàn, người dùng không thể nhìn thấy hay kéo chọn mùa được!
- **Lỗi 2 — 4 mục Dropdown (`Chế độ hoạt họa`, `Cỡ nhân vật`, `Mức độ kịch tính`, `Chất lượng đồ họa`) bị hiển thị lặp kép**:
  - Hiện tại mỗi thẻ vừa vẽ nút bấm Dropdown ở trên, vừa hiển thị luôn toàn bộ danh sách các thẻ Radio to đùng kèm thanh cuộn dọc ở ngay bên dưới! Như vậy không gọi là Dropdown thu gọn mà còn tốn diện tích hơn trước.

#### 2. Giải pháp kỹ thuật (`src/ui/settings-modal.ts` & CSS)
1. **Khôi phục chiều cao đầy đủ cho Thẻ Kéo Thả 4 Mùa (`SeasonMorphSlider`)**:
   - Trên thẻ `.season-theme-card` (hoặc phần tử chứa mục Chủ đề 4 Mùa ở đầu `SettingsModal`):
     - Đặt rõ ràng:
       ```css
       .season-theme-card {
         position: relative;
         height: auto !important;
         min-height: 138px;
         max-height: none !important;
         overflow: visible !important;
         flex-shrink: 0 !important;
         padding: 18px 22px 22px 22px;
         margin-bottom: 16px;
       }
       ```
     - Đảm bảo bên trong thẻ hiển thị đầy đủ:
       1. Hàng tiêu đề + Huy hiệu mùa đang chọn (`🌸 Mùa Xuân — Hoa Anh Đào`).
       2. Thanh rãnh trượt ngang (`Season Slider Track`) với 4 mốc bấm trực tiếp & kéo thả mượt mà:
          - Mốc `0`: `🌸 Xuân`
          - Mốc `1`: `☀️ Hạ`
          - Mốc `2`: `🍂 Thu`
          - Mốc `3`: `❄️ Đông`
       3. Cho phép cả **kéo nút trượt (`input`/`change` trên `<input type="range">`)** lẫn **bấm chuột trực tiếp vào từng nhãn/icon mùa** để chuyển mùa ngay lập tức!
2. **Làm Dropdown Đóng/Mở Thực Sự (True Collapsible Popover Select) cho 4 mục cài đặt**:
   - Với 4 mục: **Chế độ hoạt họa (Mode)**, **Cỡ nhân vật (Actor Scale)**, **Mức độ kịch tính (Drama Level)**, và **Chất lượng đồ họa (Graphics Quality)**:
     - **Ở trạng thái bình thường (Closed — Mặc định)**:
       - Mỗi ô trong lưới `2x2` chỉ hiển thị:
         1. Tiêu đề nhóm (ví dụ: `🛸 Chế độ hoạt họa (Mode)`).
         2. Duy nhất **1 nút Dropdown Trigger gọn gàng** (`height: 58px`) hiển thị tên lựa chọn đang active + mô tả 1 dòng + mũi tên `▾`.
       - Phần danh sách các lựa chọn (`.custom-dropdown-menu`) **BẮT BUỘC phải ẩn hoàn toàn (`display: none`)** khi chưa bấm mở! Nhờ đó mỗi thẻ trong lưới `2x2` chỉ cao khoảng `115px`, cực kỳ gọn gàng!
     - **Ở trạng thái mở (Open — Khi click vào nút Trigger)**:
       - Đóng các dropdown khác đang mở.
       - Chuyển `.custom-dropdown-menu` của ô đó sang `display: flex; flex-direction: column; position: absolute; top: calc(100% - 8px); left: 14px; right: 14px; z-index: var(--z-dropdown-popover, 200); max-height: 260px; overflow-y: auto; background: var(--theme-card-bg, #FFF9F5); border: 2.5px solid var(--theme-border-dark, #4A2535); border-radius: 16px; box-shadow: 0 10px 24px rgba(0,0,0,0.18); padding: 8px;`.
       - Khi người dùng bấm chọn 1 mục trong menu (hoặc bấm ra ngoài vùng dropdown), cập nhật giá trị ngay lập tức, **đóng menu lại (`display: none`)**, và xoay mũi tên `▾` về vị trí cũ.
     - *(Lưu ý riêng cho mục `Bất ngờ (Ngẫu nhiên có trọng số)`)*: Chỉ khi `mode === 'random'` thì mới hiển thị một nút nhỏ hoặc khung thu gọn chỉnh tỉ lệ trọng số bên dưới lưới `2x2`.

---

### TASK `5A-02`: Thiết Kế Hiệu Ứng 4 Mùa Sống Động Trực Tiếp Trên Các Thanh UI (`Seasonal Living HUD Overlays`)

#### 1. Bối cảnh & Yêu cầu sáng tạo
- Người dùng kỳ vọng rất cao vào việc **4 mùa phải tác động trực tiếp và biến hóa sinh động lên chính các thanh giao diện UI** (Thanh Top Header Bar, Thanh Bottom Control Dock, và viền trên của các Modal):
  - **❄️ Mùa Đông**: Tuyết đọng thành từng mảng dày phồng trên nóc thanh UI kèm nhũ băng rủ xuống.
  - **☀️ Mùa Hè**: Hiệu ứng **Tan chảy (`Melting Drips`)** như kem/nhựa đường chảy giọt dưới cái nắng gay gắt kết hợp **Sóng hơi nóng bốc lên (`Rising Heat Shimmer / Heat Haze`)** từ thanh điều khiển.
  - **🍂 Mùa Thu**: Dây lá phong đỏ, lá ngân hạnh vàng và quả sồi đậu trên gờ thanh UI, thỉnh thoảng có cơn gió thu lướt qua làm lá rụng từ mép thanh UI bay lượn xuống sân.
  - **🌸 Mùa Xuân**: Dây hoa anh đào nở rộ ôm viền thanh UI, chồi lộc non nhú lên và đôi bướm xuân đậu trên mép thanh (vỗ cánh bay lên khi di chuột lại gần nút `"Bốc!"`).

#### 2. Giải pháp kỹ thuật (`src/ui/seasonal-hud-overlay.ts` & CSS Animations)
Tạo module `SeasonalHudOverlayManager` gắn các lớp trang trí SVG + Canvas/CSS động (`pointer-events: none`, `z-index: var(--z-floating-hud-decor, 10)`) bám sát vào phần tử `#top-bar` (Top Header) và `#bottom-bar` (Bottom Control Dock):

1. **❄️ MÙA ĐÔNG (`winter` — Frost, Piled Snow Caps & Sparkling Icicles)**:
   - **Lớp Tuyết Đọng 3D (`SVG Snow Cap`)**: Dọc theo toàn bộ cạnh trên (`top: -10px`) của `#top-bar` và `#bottom-bar`, vẽ dải tuyết trắng đọng dày uốn lượn tự nhiên (`fill: #FFFFFF`, bóng đáy `#D6ECFA`, viền `#5D4037`), có một chú người tuyết mini nhỏ xíu (`18px`) nằm lấp ló ở góc phải thanh Bottom Dock.
   - **Nhũ Băng Rủ (`Hanging Icicles`)**: Dọc theo cạnh dưới (`bottom: -14px`) của `#top-bar` và hai bên hông `#bottom-bar`, gắn các cụm nhũ băng pha lê nhọn trong suốt (`linear-gradient(180deg, rgba(255,255,255,0.95), rgba(129,212,250,0.65))`) có giọt nước băng nhỏ giọt định kỳ (`@keyframes icicleDrip 3.2s infinite`).
   - **Vân Sương Giá (`Frost Corners`)**: 4 góc bo của thanh UI phủ họa tiết tinh thể băng mờ lấp lánh.

2. **☀️ MÙA HÈ (`summer` — Melting Liquid Drips & Rising Heat-Haze Waves)**:
   - **Hiệu Ứng Tan Chảy (`Summer Melt Drips` trên Top Bar, Bottom Dock & Nút `"Bốc!"`)**:
     - Dọc theo cạnh dưới của `#top-bar`, cạnh dưới của nút `"Bốc!"` và gờ viền `#bottom-bar`, gắn dải **SVG Giọt Tan Chảy (`Melting Gooey Drips`)** có màu đồng bộ với nền thanh/nút (vàng kem nắng ấm `#FFE082` / cam san hô `#FF8A65`).
     - Dùng CSS `@keyframes summerMeltStretch` làm các giọt chảy co giãn dài-ngắn lệch pha nhau (`scaleY(0.85)` -> `scaleY(1.35)`) kèm những giọt nhỏ tách ra rơi nhẹ xuống như que kem đang chảy dưới nắng hè rực rỡ!
   - **Hiệu Ứng Hơi Nóng Bốc Lên (`Rising Heat-Haze Shimmer`)**:
     - Dọc theo mặt trên của `#bottom-bar` và `#top-bar`, render 6–8 làn sóng hơi nóng trong suốt uốn lượn bốc thẳng lên trên (`SVG wavy heat lines` + `@keyframes heatWaveRise 2.4s linear infinite`, `opacity: 0.45 -> 0`), kết hợp ánh nắng chói (`Sunburst Flare`) tỏa nhẹ ở góc trái thanh Top Header!

3. **🍂 MÙA THU (`autumn` — Maple Garland, Acorn Clusters & Wind-Detached Falling Leaves)**:
   - **Dải Lá Phong, Ngân Hạnh & Quả Sồi Đậu Trên Thanh (`Autumn Foliage Rest`)**:
     - Trên gờ trên của `#top-bar` và `#bottom-bar`, vẽ các cụm lá phong đỏ (`#D84315`), lá ngân hạnh hình quạt vàng óng (`#FBC02D`), cành khô uốn lượn và mấy quả sồi nâu (`acorns`) nằm gối lên nhau dọc mép thanh.
   - **Hiệu Ứng Gió Thu Cuốn Lá Rời Khỏi Thanh UI (`Detaching Leaf Gust`)**:
     - Cứ mỗi `2.5s – 4s`, hiệu ứng gió thu làm các cụm lá trên thanh rung nhẹ (`@keyframes leafRustle`), đồng thời 2–3 chiếc lá phong/ngân hạnh tách khỏi gờ thanh UI, xoay tròn lượn theo đường cong hình sin rơi chầm chậm xuống dưới kèm những hạt bụi vàng mùa thu (`Golden Autumn Motes`)!

4. **🌸 MÙA XUÂN (`spring` — Blooming Sakura Vines, Morning Dew & Interactive Butterflies)**:
   - **Dây Hoa Đào & Lộc Non Ôm Viền Thanh (`Blooming Sakura Garland`)**:
     - Góc trái và góc phải của `#top-bar` và `#bottom-bar` có cành đào nhỏ vươn ôm theo đường bo tròn của thanh, các bông hoa Sakura 5 cánh nở phập phồng nhẹ (`@keyframes sakuraPulse`) kèm chồi non xanh biếc và giọt sương mai lấp lánh.
   - **Đôi Bướm Xuân Tương Tác (`Interactive UI Butterflies`)**:
     - Đặt 2 chú bướm xuân cánh hồng-vàng đậu khẽ khàng trên mép trên của nút `"Bốc!"` và góc thanh `#bottom-bar` (cánh vỗ nhịp nhàng `@keyframes butterflyWingFlap`).
     - Khi người dùng di chuột (`mouseenter`) vào vùng `#bottom-bar` hoặc nút `"Bốc!"`, chú bướm tung cánh bay lượn một đường cong duyên dáng sang đậu ở đầu bên kia của thanh!

---

### TASK `5A-03`: Nâng Cấp SFX Mode Gắp Thú (`ClawMode`) Lên Đẳng Cấp "Galaxy Impact / The Void Dimensional Shatter"

#### 1. Bối cảnh & Yêu cầu
- Người dùng rất ấn tượng với âm thanh chấn động không gian One Piece vừa làm cho Bồ nông, và muốn nâng cấp toàn bộ âm thanh của **Mode Gắp Thú (`ClawMode`)**—đặc biệt là khoảnh khắc **Mở Cổng Lớn (`The Void Portal Open`)**, **Phóng/Kéo Càng (`Claw Tension Pull`)**, và **Đóng Cổng (`Void Collapse`)**—lên tầm **"Galaxy Impact / Hư Vô Vũ Trụ (The Void)"** thật uy lực, trầm hùng và nổi da gà.

#### 2. Giải pháp kỹ thuật (`src/audio/sound-manager.ts` & `src/modes/claw-mode.ts`)
Thiết kế bộ 3 hàm âm thanh Web Audio API chuyên biệt cho `ClawMode`:

1. **`playVoidGalaxyImpactPortalOpen()` — Kích hoạt khi Cổng Chính The Void nứt toạc và bung mở**:
   - **Pha 1: Hút Hư Vô Điểm Kỳ Dị (`0ms – 180ms` — Cosmic Singularity Implosion)**:
     - Quét ngược tần số từ cao xuống cực trầm (`1600Hz -> 32Hz` exponential sweep) đi qua bộ lọc `Bandpass` cộng hưởng cao (`Q = 10`) kết hợp điều biến vòng kim loại (`Ring Modulator 210Hz * 340Hz`), tạo tiếng hút xoáy không gian vào hố đen.
     - Ngay tại `180ms – 205ms`: Tạo **khoảng lặng tuyệt đối 25ms (`Anime Void Silence Gap`)**—mọi âm thanh nén lại về 0 trước khi vụ nổ ngân hà bung ra!
   - **Pha 2: Cú Nổ Ngân Hà & Nứt Toạc Chiều Không Gian (`205ms – 780ms` — GALAXY IMPACT Dimensional Shatter)**:
     - **Sub-Bass Hủy Diệt (`Galaxy Sub-Drop`)**: Hai oscillator (`Sine` + `Triangle`) đánh từ `150Hz` tụt sâu xuống `22Hz` với biên độ lớn đi qua bộ méo sóng `WaveShaperNode` (`tanh` saturator drive `3.8x`), tạo tiếng *"ĐÙNGGGG — OẦMMMM!"* rung chuyển lồng ngực.
     - **Tiếng Kính Không Gian Vỡ Vụn (`Dimensional Rift Shatter`)**: Bắn 3 xung `WhiteNoise` lệch nhau `0ms, 35ms, 75ms` qua bộ lọc `Highpass 2200Hz` + `Peaking 4500Hz` kết hợp 3 nốt chuông kim loại FM (`FM Metallic Rift Chime: 195Hz, 293Hz, 412Hz` kéo pitch xuống nửa cung) nghe như mặt gương chiều không gian bị đấm vỡ nát!
   - **Pha 3: Dư Chấn Hư Vô & Sấm Chớp Đen (`350ms – 1500ms` — The Void Drone & Dark Lightning)**:
     - Hợp âm trầm vũ trụ (`Dark Cosmic Pad`: 3 sóng `Sawtooth` detuned ở các tần số `55Hz (A1)`, `82.4Hz (E2)`, `116.5Hz (Bb2 - quãng 5 giảm ma mị)`) đi qua bộ lọc `Lowpass` được điều biến bởi **LFO `18Hz` (`Spatial Tremor Wobble`)** tạo tiếng gợn sóng không gian *"WUUUM-WUUUM-WUUUM"* vang vọng từ cõi hư vô, điểm xuyết các xung sấm chớp điện tử sắc lẹm (`3200Hz -> 400Hz` fast zaps).

2. **`playVoidClawChainLaunchAndPull()` — Kích hoạt khi cổng con phóng càng kim loại xuống và kéo người lên**:
   - Kết hợp tiếng phóng lao cơ khí cao áp (`Hydraulic Beam Whoosh: 420Hz -> 95Hz`), tiếng mắt xích kim loại không gian khóa chặt (`Metallic Ratchet Clank` lặp nhịp `45ms`), và âm trường phản trọng lực nâng người lên (`Rising Void Harmonic Sweep: 65Hz -> 240Hz` với LFO rung `14Hz`).

3. **`playVoidPortalCollapseSlam()` — Kích hoạt ở phần Outro khi cổng Hư Vô đóng sập lại**:
   - Tiếng hút ngược toàn bộ năng lượng về tâm cổng (`Reverse Void Suction: 55Hz -> 1100Hz` trong `260ms`) kết thúc bằng một cú đóng sập ấn chú không gian cực đanh (`Dimensional Seal Slam: 120Hz -> 25Hz` sub-thud + tia sét kết liễu).

---

### TASK `5A-04`: Sửa Lỗi Layer Nền Phía Sau (`Background & Dreamy Horizon Layering`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_3160a5.png` và `image_315104.jpg`)
- Quan sát ảnh `image_3160a5.png`:
  1. **Các khối nhà hình chữ nhật màu kem (`CITY_SILHOUETTE`) bị đè/giao cắt lộn xộn với Tháp Đồng Hồ & Đài Thiên Văn (`DREAMY_HORIZON_PROPS`)**:
     - Đường viền của các khối nhà chữ nhật màu kem đằng sau cắt xuyên qua mặt đồng hồ, cắt ngang qua chiếc đèn trời màu vàng và cắt đè lên mái vòm xanh của đài thiên văn!
  2. **Chân đồi màu xanh của Tháp Đồng Hồ bị tràn xuống dưới đường chân trời vỉa hè**:
     - Trong cả `image_3160a5.png` và `image_315104.jpg`, vòm đồi màu xanh lá dưới chân Tháp Đồng Hồ vẽ tràn qua cả hàng rào/lề đường phía sau, đè lên vùng đứng của cây cối.
  3. **Đèn trời (`Sky Lanterns`) và Vòng quay thiên văn**:
     - Một số đèn trời có cuống/cánh hoa vẽ dính sát hoặc bị mái tháp cắt ngang thiếu tự nhiên.

#### 2. Giải pháp kỹ thuật (`src/rendering/background-renderer.ts`)
1. **Loại bỏ xung đột giữa `CITY_SILHOUETTE` và `DREAMY_HORIZON_PROPS`**:
   - Khi vẽ `CITY_SILHOUETTE` (các khối nhà chữ nhật mờ phía xa):
     - Nếu `Hall A` đang ẩn (nên vùng bên trái `x: 0 -> width * 0.35` đang hiển thị **Tháp Đồng Hồ & Đồi Mộng Mơ**): **KHÔNG vẽ các khối chữ nhật `CITY_SILHOUETTE` trong vùng `x < width * 0.36`**!
     - Nếu `A2 Tower` đang ẩn (nên vùng bên phải `x: width * 0.65 -> width` đang hiển thị **Đảo Mây & Cầu Tàu Cổ Điển**): **KHÔNG vẽ các khối chữ nhật `CITY_SILHOUETTE` trong vùng `x > width * 0.64`**!
     - Nếu cả `bgNeu === false` (ẩn cả 2 tòa nhà): Thay thế hoàn toàn dải hộp chữ nhật cứng nhắc bằng **Dải Núi Mờ Sương & Biển Mây Đa Lớp (`Layered Misty Horizon Hills & Cloud Sea`)** mềm mại, thơ mộng trải dọc đường chân trời!
2. **Clip (Cắt giới hạn) chính xác tại Đường Chân Trời (`horizonY`)**:
   - Trước khi vẽ `CITY_SILHOUETTE` và `DREAMY_HORIZON_PROPS`, thực hiện `ctx.save()`, tạo vùng cắt `ctx.beginPath(); ctx.rect(0, 0, canvasWidth, horizonY); ctx.clip();` (trong đó `horizonY` là mép trên của hàng rào/vỉa hè hậu cảnh), vẽ xong mới `ctx.restore()`.
   - Nhờ đó chân đồi xanh, chân tháp đồng hồ và chân cầu tàu luôn dừng phẳng phiu, sắc nét ngay tại đường chân trời `horizonY`, **không bao giờ tràn xuống lòng đường hay vỉa hè**!
3. **Thứ tự vẽ nội bộ chuẩn xác trong `drawDreamyHorizonProps`**:
   - Vẽ từ xa đến gần:
     1. Quầng sáng hào quang & Vòng tinh cầu / Vòng quay thiên văn phía xa (`Celestial Ring / Ferris Wheel`).
     2. Quả đồi cỏ mềm mại & Đảo mây lơ lửng (`Hill & Floating Island Base`).
     3. Thân Tháp Đồng Hồ, Mái Tháp & Cầu Tàu Cổ Điển (`Clocktower & Viaduct`).
     4. Đèn trời phát sáng (`Floating Sky Lanterns`) đặt ở các tọa độ thoáng trên bầu trời xung quanh tháp (không đè lên cạnh mái tháp) và bay lơ lửng mượt mà.

---

### TASK `5A-05`: Sửa Triệt Để Lỗi Layer Quần Đùi Chấm Bi (`Boxers`) So Với Chân & Đồng Bộ Bảng Debug Nhân Vật (`CharacterDebugModal`)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_31591d.png` & `image_31591b.png`)
- Quan sát kỹ hàng nhân vật `NAM ♂` ở cả 2 ảnh `image_31591d.png` (`Gag trang phục`) và `image_31591b.png` (`Che quần đùi (coverBoxers)`):
  - Hai nét vẽ **chân màu nâu đậm (`legs`)** chạy thẳng từ hông xuống bàn chân đang được vẽ **ĐÈ LÊN TRÊN chiếc quần đùi trắng chấm bi xanh (`boxers`)**, cắt chiếc quần đùi làm 3 mảnh!
- **Tại sao lỗi này vẫn xuất hiện trong Debug?**
  - Có 2 nguyên nhân cần kiểm tra và triệt tiêu tận gốc:
    1. Kiểm tra xem `CharacterDebugModal` (`src/ui/character-debug-modal.ts`) có còn giữ hàm vẽ nhân vật riêng biệt (như `drawPosePreview` / `renderDebugActor`) hay đã gọi `CrowdSprite.draw()` thật chưa. Nếu còn bất kỳ dòng code vẽ tay/chân/quần/váy riêng nào trong `CharacterDebugModal`, **XÓA SẠCH 100%** và bắt buộc gọi trực tiếp `CrowdSprite.draw(ctx)`!
    2. Ngay bên trong `CrowdSprite` / `CharacterRenderer` (`src/entities/crowd-sprite.ts` hoặc `character-renderer.ts`), khi ở trạng thái `coverBoxers` hoặc `gag` (quần dài/quần đùi ngoài bị tụt xuống mắt cá chân, lộ quần sịp chấm bi ở hông):
       - Hàm vẽ hiện tại đang vẽ `drawBoxers()` ở hông **TRƯỚC KHI** vẽ `drawLegs()`, hoặc `drawLegs()` vẽ hai nét dọc từ tận `hipY` đè lên vùng `boxers`!
       - Hơn nữa, ở hàng `KHÁC ⚧` và `CUSTOM` (`Bò, Gà, Vịt, Mèo, Thỏ`) trong `image_31591d.png` & `image_31591b.png`, khi bấm sang `Gag trang phục` hoặc `Che quần đùi`, các nhân vật `CUSTOM` đứng im một tư thế, không thể hiện động tác tương ứng!

#### 2. Giải pháp kỹ thuật (`src/entities/crowd-sprite.ts` & `src/ui/character-debug-modal.ts`)
1. **Sửa thứ tự Layer Giải Phẫu Học Hạ Bộ (`Lower-Body Anatomical Layer Order`) trong `CrowdSprite`**:
   - Khi vẽ phần thân dưới của nhân vật (cho cả ngoài phố lẫn trong Debug), **BẮT BUỘC** thực hiện theo đúng thứ tự 4 bước sau:
     - **Bước 1 — Vẽ 2 Chân Trần & Giày (`drawBareLegsAndShoes`)**:
       - Vẽ 2 cẳng chân màu da viền nâu đậm từ khớp hông (`hipY`) xuống bàn chân (`footY`) và đôi giày **ĐẦU TIÊN** (nằm ở layer thấp nhất của cơ thể).
     - **Bước 2 — Vẽ Quần Lót / Quần Đùi Chấm Bi (`drawBoxers` cho Nam/Khác) HOẶC Quần Bảo Hộ (`drawBloomers` cho Nữ) ĐÈ LÊN TRÊN phần đùi trên**:
       - Sau khi `drawBareLegsAndShoes` đã vẽ xong, mới vẽ chiếc **Quần đùi chấm bi (`Boxer Shorts`)** có cạp quần tại `hipY - 2` và 2 ống quần đùi che phủ hoàn toàn phần đùi trên từ `hipY - 2` đến `hipY + 11` (dùng `ctx.fill()` màu trắng kem `#FFFFFF` + họa tiết chấm bi xanh ngọc + `ctx.stroke()` viền quần đùi bao ngoài).
       - Vì Bước 2 vẽ **SAU** Bước 1 với nền đặc (`opaque fill`), phần quần đùi chấm bi sẽ **che kín hoàn toàn 2 nét chân ở vùng hông/đùi trên**, tuyệt đối không bao giờ còn cảnh 2 nét chân đâm xuyên qua quần đùi như trong `image_31591d.png` và `image_31591b.png`!
     - **Bước 3 — Vẽ Trang Phục Ngoài (`Outer Bottoms`: Quần dài / Shorts / Váy xếp ly A-line)**:
       - Nếu **KHÔNG** bị tụt quần (`!isPantsDropped`): Vẽ quần dài / quần shorts bình thường đè lên trên.
       - Nếu **ĐANG** ở trạng thái `coverBoxers` hoặc `gag` (Nam/Khác): Vẽ chiếc quần ngoài bị tụt sun lại ở cổ chân (`footY - 7px` đến `footY - 2px`) đè lên phần cổ chân, để lộ chiếc quần đùi chấm bi hoàn chỉnh ở Bước 2!
       - Nếu **ĐANG** ở trạng thái `holdSkirt` hoặc `gag` (Nữ): Vẽ tà váy xếp ly bị gió tốc nhẹ ở hai bên và khép ở giữa đè lên trên lớp `bloomers`.
     - **Bước 4 — Vẽ Thân Áo (`Torso`) -> Đầu (`Head`) -> 2 Cánh Tay 2 Khúc (`Two-Segment Arms`)**:
       - Ở tư thế `coverBoxers`: Hai cánh tay 2 khúc gập khuỷu tay đưa 2 bàn tay vào che ngay phía trước quần đùi chấm bi (nằm ở layer trên cùng).
       - Ở tư thế `holdSkirt`: Hai cánh tay 2 khúc gập khuỷu tay đưa 2 bàn tay giữ chặt mép váy trước.
2. **Đảm bảo `CharacterDebugModal` dùng 100% `CrowdSprite` thật & Hỗ trợ đầy đủ động tác cho `Khác` và `Custom`**:
   - Trong `CharacterDebugModal`, mọi ô card đều gọi trực tiếp `sprite.draw(ctx)` của class `CrowdSprite`.
   - Với các nhân vật `Custom` (`Bò, Gà, Vịt, Mèo, Thỏ, Gấu, Chó`):
     - Khi chọn các tư thế `walkRight`, `walkLeft`, `panic`, `armsUp`, `holdSkirt`, `coverBoxers`, `swim`, `dangle`, `flail`, `Gag trang phục`, hàm vẽ thú `Custom` cũng phải phản hồi sinh động theo từng pose (ví dụ: `panic`/`flail` thì vẫy chân/cánh tít mù + toát mồ hôi hột; `dangle` thì chân buông thõng đung đưa; `swim` thì đạp chân bơi; `gag` / `coverBoxers` / `holdSkirt` thì thú mặc thêm chiếc quần đùi chấm bi / váy nhỏ bị tốc và lấy chân trước che cực kỳ hài hước!).

---

### TASK `5A-06`: Sửa Lỗi Bất Đồng Bộ Động Tác Giữa NPC Và Người Chơi Thật Trong Mode UFO (Và Các Mode Khác)

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_315104.jpg`)
- Người dùng phát hiện lỗi rất tinh tế trong `image_315104.jpg`:
  - Trong Mode UFO, sau khi đĩa bay vừa hút xong người được chọn cuối cùng (đĩa bay vẫn đang lơ lửng chiếu chùm sáng và đám đông đang kêu *"Hú hồn chim én!"*), các **nhân vật người chơi thật (`!isNpc`)** thì vẫn giữ động tác vùng vẫy/hoảng hốt/che quần đùi cho đến khi UFO bay đi khuất hẳn, **NHƯNG các nhân vật NPC (`isNpc`)** thì ngay lập tức chuyển về động tác đi bộ bình thường (`walkLeft` / `walkRight`) ngay cả khi vẫn đang tụt quần và UFO vẫn đang ở ngay trên đầu!

#### 2. Giải pháp kỹ thuật (`src/modes/ufo-mode.ts`, `src/entities/crowd-manager.ts` & các Mode khác)
1. **Kiểm tra nguyên nhân tách biệt `playerSprites` và `npcSprites`**:
   - Trong `UfoMode` (và kiểm tra tương tự ở `ClawMode`, `TsunamiMode`, `PelicanMode`, `AuraDogMode`):
     - Khi quản lý danh sách đám đông dưới mặt đất (`bystanders` / `groundCrowd`), code hiện tại đang chỉ cập nhật/khóa pose (`modePoseOverride`, `isPanicking`, `costumeGagActive`) cho danh sách `sprites` (người chơi thật) hoặc trong `CrowdManager.update()` đang cho phép các `npcSprites` tự chạy logic đi dạo (`wander AI`) ngay khi vừa chốt xong kết quả (`chosen`), trước khi pha `outro` của UFO kết thúc!
2. **Đồng bộ tuyệt đối 100% vòng đời hành động giữa NPC và Người chơi thật**:
   - Tạo getter `crowdManager.getAllStreetSprites()` trả về **TẤT CẢ** nhân vật trên phố (`[...playerSprites, ...npcSprites]`).
   - Trong `UfoMode`:
     - Từ lúc UFO xuất hiện (`intro`) -> quét tia sáng (`scan` / `abduct`) -> cho đến khi UFO thu tia sáng và **bay khuất hoàn toàn khỏi màn hình ở cuối pha `outro`**:
       - **TẤT CẢ** nhân vật còn lại dưới mặt đất (cả Người chơi thật lẫn NPC) đều phải nhận cùng một trạng thái động tác (`panic` / `flail` / `holdSkirt` / `coverBoxers` / đứng thở phào *"Hú hồn chim én!"* giữ quần/váy).
       - **CẤM TUYỆT ĐỐI** bất kỳ NPC nào chuyển về trạng thái đi bộ (`walkLeft` / `walkRight`) khi UFO chưa bay khuất khỏi màn hình (tức là chỉ khi `ufoMode.run()` kết thúc hoàn toàn ở cuối pha `outro` mới giải phóng cờ `isModeActive` để cả người chơi thật và NPC cùng trở lại đi dạo bình thường!).
   - Áp dụng quy tắc đồng bộ `getAllStreetSprites()` này cho cả 4 mode còn lại (`ClawMode`, `TsunamiMode`, `PelicanMode`, `AuraDogMode`).

---

### TASK `5A-07`: Tinh Chỉnh Động Tác Cầm Điện Thoại 2 Khúc (`Two-Segment Arm Phone Pose`) Tự Nhiên & Đẹp Mắt

#### 1. Bối cảnh & Nguyên nhân lỗi (Xem ảnh chụp thực tế `image_315215.png`)
- Quan sát nhân vật `Thanh Hà` (áo vàng, váy tím) trong ảnh `image_315215.png`:
  - Tay cầm điện thoại bên trái đang bị vẽ cụt ngủn ngay dưới tay áo phồng màu vàng, còn chiếc điện thoại màu trắng lại gắn chéo hướng xuống đất ở bên hông (`như cái điện thoại dính vào cùi chỏ chĩa xuống dưới`), trong khi tay bên phải buông thẳng đơ, nhìn rất thiếu tự nhiên.

#### 2. Giải pháp kỹ thuật (`src/entities/crowd-sprite.ts` / `character-renderer.ts`)
Thiết kế lại tọa độ khớp vai (`shoulder`), khuỷu tay (`elbow`), cổ tay (`wrist/hand`) và góc nghiêng chiếc điện thoại khi nhân vật ở trạng thái cầm điện thoại (`idle_phone` / `walk_phone`):

1. **Tọa độ Giải Phẫu Chuẩn Cho Tay Cầm Điện Thoại (Tay 2 Khúc Gập Lên Ngực/Mặt)**:
   - Giả sử `shoulderX, shoulderY` là điểm vai của bên tay cầm điện thoại (`side = 1` là tay phải màn hình, `side = -1` là tay trái màn hình):
   - **Khúc 1 — Cánh tay trên (`Upper Arm`: Vai -> Khuỷu tay)**:
     - Khuỷu tay hạ xuống cạnh sườn và hơi mở nhẹ ra ngoài:
       - `elbowX = shoulderX + side * 4.5`
       - `elbowY = shoulderY + 8.5`
     - Vẽ ống tay áo (`sleeve`) từ `(shoulderX, shoulderY)` hướng về `(elbowX, elbowY)`.
   - **Khúc 2 — Cẳng tay (`Forearm`: Khuỷu tay -> Bàn tay)**:
     - **QUAN TRỌNG NHẤT**: Cẳng tay phải **GẬP NGƯỢC LÊN TRÊN VÀ HƯỚNG VÀO TRONG NGỰC/CẰM** (tức là `handY < elbowY`!), chứ tuyệt đối không được chĩa xuống dưới đất!
     - Cụ thể:
       - Ở tư thế **Lướt điện thoại trước ngực (`Texting / Browsing`)**:
         - `bob = Math.sin(time * 3.2) * 1.2`
         - `handX = elbowX - side * 5.5` *(đưa bàn tay từ khuỷu tay hướng vào giữa ngực)*
         - `handY = elbowY - 4.5 + bob` *(nâng bàn tay cao hơn khuỷu tay, nằm ngay trước ngực trên / dưới cằm)*
       - Ở tư thế **Chụp Selfie (`Selfie Pose`)**:
         - `handX = elbowX + side * 3.5`
         - `handY = elbowY - 9.5 + bob` *(nâng bàn tay lên ngang tầm má/mắt)*
     - Vẽ đoạn cẳng tay màu da (`skinColor`, viền nâu đậm `#4A2535`, độ dày `4.2px`, `lineCap = 'round'`) nối rõ ràng từ `(elbowX, elbowY)` đến `(handX, handY)` để người xem nhìn thấy rõ hình chữ **V** gập khuỷu tay 2 khúc mềm mại!
2. **Cách Vẽ Chiếc Điện Thoại & Bàn Tay Nắm Điện Thoại**:
   - Tại `(handX, handY)`:
     - Vẽ chiếc điện thoại **dựng đứng hơi nghiêng nhẹ hướng về phía mặt nhân vật** (`angle = -side * 0.28 rad`, tức nghiêng khoảng `16°` hướng lên trên về phía mắt, kích thước `width: 7.5px, height: 12.5px, borderRadius: 2.2px`), mặt lưng/viền tối `#37474F`, màn hình sáng xanh/hồng dịu `#E0F7FA` quay về phía mặt nhân vật.
     - Vẽ **bàn tay tròn nhỏ (`radius: 2.6px`, màu da `skinColor`, viền `#4A2535`)** đặt đè lên mép dưới/cạnh bên của chiếc điện thoại để nhìn rõ bàn tay đang **cầm/đỡ chiếc điện thoại từ dưới lên**, chứ không phải chiếc điện thoại lơ lửng hay dính vào cùi chỏ!
3. **Cánh Tay Còn Lại & Độ Nghiêng Đầu Đồng Bộ**:
   - Cánh tay không cầm điện thoại cũng phải vẽ 2 khúc hơi cong nhẹ tự nhiên ở khuỷu tay (`elbowX = otherShoulderX - side * 3`, `elbowY = otherShoulderY + 7.5`, `handX = elbowX + side * 1.5`, `handY = elbowY + 6.5`), đánh nhẹ theo nhịp bước chân.
   - Đầu nhân vật hơi nghiêng nhẹ `0.06 rad` (`~3.5°`) hướng về phía màn hình điện thoại kèm ánh sáng dịu từ màn hình hắt nhẹ lên má.

---

### TASK `5A-08`: Viết Bộ Unit Tests (`tests/phase5a-regressions.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase5a-regressions.test.ts` kiểm tra tự động toàn bộ 7 hạng mục sửa lỗi của Phase 5.A:
1. **Settings Season Slider & Collapsible Dropdowns**:
   - Xác nhận thẻ `.season-theme-card` hiển thị đầy đủ thanh kéo 4 mùa (`min="0" max="3"`), không bị clip `max-height` hay `overflow: hidden`.
   - Xác nhận 4 dropdown (`Mode`, `Actor Scale`, `Drama Level`, `Graphics Quality`) mặc định ẩn danh sách lựa chọn (`isOpen === false` / `display: none`) và chỉ mở khi click vào nút trigger, tự đóng khi chọn xong.
2. **Seasonal Living HUD Overlays**:
   - Xác nhận khi đổi qua 4 mùa (`spring`, `summer`, `autumn`, `winter`), `SeasonalHudOverlayManager` cập nhật đúng lớp hiệu ứng UI tương ứng (`winter`: snow caps & icicles; `summer`: melting drips & rising heat haze; `autumn`: maple garland & falling leaves; `spring`: blooming sakura vine & interactive butterflies).
3. **Claw Mode Galaxy Impact / Void SFX**:
   - Xác nhận các hàm `playVoidGalaxyImpactPortalOpen()`, `playVoidClawChainLaunchAndPull()`, và `playVoidPortalCollapseSlam()` chạy mượt mà và được gọi đúng các pha trong `ClawMode`.
4. **Background & Dreamy Horizon Layering**:
   - Xác nhận khi ẩn tòa nhà NEU (`bgNeu === false`), các khối chữ nhật `CITY_SILHOUETTE` không vẽ đè/cắt qua vùng Tháp Đồng Hồ và Đảo Mây, đồng thời `DreamyPoeticHorizon` được clip gọn phía trên `horizonY`.
5. **Boxer Shorts Layer Order & Debug Single Source of Truth**:
   - Xác nhận trong `CrowdSprite`, ở trạng thái `coverBoxers` và `gag`, lớp quần đùi chấm bi (`drawBoxers`) luôn được vẽ **SAU** lớp chân trần (`drawBareLegsAndShoes`) để che phủ hoàn toàn nét chân ở vùng hông/đùi trên.
   - Xác nhận `CharacterDebugModal` gọi trực tiếp `CrowdSprite.draw()` và cập nhật động tác cho cả `Khác` lẫn `Custom`.
6. **UFO Mode Real Player & NPC Synchronization**:
   - Xác nhận trong `UfoMode`, cả `playerSprites` và `npcSprites` đều giữ nguyên trạng thái phản ứng (`panic` / `flail` / `coverBoxers` / `holdSkirt`) cho đến khi UFO hoàn tất pha `outro` và bay khỏi màn hình.
7. **2-Segment Phone Arm Kinematics**:
   - Xác nhận khi nhân vật cầm điện thoại (`hasPhone`), tọa độ cổ tay/bàn tay luôn nằm cao hơn khuỷu tay (`handY < elbowY` — gập khuỷu tay hướng lên ngực/mặt) và tự động cất điện thoại khi vào trạng thái bị bắt/hoảng loạn.

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
