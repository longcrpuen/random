# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.M MASTER (8 HẠNG MỤC SÁNG TẠO & SỬA LỖI: BỒ NÔNG GẮP NÉM LƠ LỬNG GIỮA KHÔNG TRUNG + ĐÁNH RẮM RƠI KHỎI MÀN HÌNH, UFO HIỆN TÊN LẦN LƯỢT, CÂY CAO THOÁNG + KHÔI PHỤC CÂY VỈA HÈ GẦN, QUẦN CHẤM BI CÓ NỬA CHẤM Ở VIỀN SIÊU REAL, KÝ HIỆU TOÁN TOKT NỔI TRÊN LAYER NGƯỜI Ở UFO & CHÓ, HOA ANH ĐÀO ĐẲNG CẤP & GIẢM TỐC ĐỘ BỐC CỤ CHÓ, SÓNG THẦN BƠI CÙNG TOÁN HỌC & RÚT NGẮN THỜI GIAN ĐỢI KẾT QUẢ)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4M_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4M.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4M.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.M MASTER (8 HẠNG MỤC THIẾT KẾ SÁNG TẠO & SỬA LỖI TỪ ẢNH CHỤP MÀN HÌNH — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4M_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4M.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4M.md` với bảng 8 hạng mục (`4M-01` đến `4M-08`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4M_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4M.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4M_SPEC_AND_PROMPT.md` cho cả 8 hạng mục:**
>    * **`4M-01` (`src/modes/pelican/index.ts`, `src/modes/pelican/pelican-actor.ts`, `src/audio/sound-effects.ts`, `src/audio/api.ts` — Thiết kế lại toàn bộ Kịch bản Mode Bồ Nông: Gắp & Ném từng người lên Lơ Lửng Giữa Không Trung kèm Hiện Tên $\rightarrow$ Bồ Nông Đánh Quả Rắm Cực Mạnh $\rightarrow$ Mọi người rơi hết ra khỏi màn hình):**
>      + **Xóa bỏ cơ chế cũ** (gắp nuốt vào bụng rồi nhổ thả xuống đất đánh dấu không hấp dẫn).
>      + **Thiết kế kịch bản 3 Pha Siêu Hài Hước & Kịch Tính**:
>        1. **Pha 1 — Lần Lượt Gắp & Hất Tung Lên Không Trung (`Sequential Snatch & Sky-Toss`)**:
>           - Bồ Nông bay lượn đến từng người được chọn `chosen[i]` (`i = 0, 1, ..., N - 1`).
>           - Khi mỏ Bồ Nông kẹp trúng người thứ `i`: phát tiếng gắp `"KẸP!"` (`audio.play('claw_grip')`), Bồ Nông hất mạnh đầu tung người thứ `i` bay vút theo đường cong lên **vị trí lơ lửng trên không trung (`hoverX[i], hoverY[i] ∈ [185, 265]`)**!
>           - **Ngay khi người thứ `i` bay lên không trung**: Bật ngay `stage.showWinnerNamePill(victim)` (hiển thị tên người thứ `i` ngay lúc đó!), cho người thứ `i` **lơ lửng bồng bềnh trên không trung** (vùng vẫy `playFlail`, dưới chân có đệm gió xoáy nhỏ giữ lơ lửng) trong lúc Bồ Nông tiếp tục bay đi gắp và ném lần lượt người thứ `i + 1`, `i + 2`... lên treo lơ lửng thành hàng trên bầu trời!
>        2. **Pha 2 — Bồ Nông Quay Mông Đánh Quả Rắm Sấm Sét (`The Mega Cartoon Fart Blast`)**:
>           - Khi toàn bộ `chosen` đã đang lơ lửng trên không trung và hiện đủ tên: Bồ Nông bay vòng ra giữa màn hình phía trên đội hình (`x = 960, y = 175`), quay phắt mông về phía đám người đang lơ lửng, rặn đỏ mặt (`350ms` anticipation squash) rồi **ĐÁNH MỘT QUẢ RẮM KHỔNG LỒ (`playPelicanFartBlastSfx()` + `drawCartoonFartCloudBlast()`)**!
>           - Vẽ đám mây rắm hoạt hình nhiều múi phồng màu Xanh Bạc Hà pha Vàng Bơ & Tím Oải Hương (`0x98E4D6`, `0xFFE082`, `0xD8B4E2`, viền `#6B3A5B`) cùng 3 vòng sóng xung kích và các đường khói lượn sóng tỏa ra từ mông Bồ Nông kèm rung màn hình `stage.camera.shake(6, 260)`.
>        3. **Pha 3 — Trúng Độc Rơi Tự Do Ra Khỏi Màn Hình (`Mass Free-Fall Off-Screen`)**:
>           - Ngay khi luồng sóng quả rắm ập tới, toàn bộ những người đang lơ lửng trên không bị thổi bay, quay cuồng (`rotation += dt * 8`) và **rơi thẳng một mạch xuyên qua đáy màn hình (`offscreenDropY = stage.bounds.yMax + 200`, `visible = false`)**! Bảng tên đi theo nhân vật cho đến khi rơi khuất khỏi mép dưới màn hình thì tự ẩn đi.
>
>    * **`4M-02` (`src/modes/ufo/index.ts` — Sửa dứt điểm lỗi Mode UFO hiện tên tất cả cùng 1 lúc thay vì hiện lần lượt):**
>      + **Nguyên nhân gốc rễ**: Trong `src/modes/ufo/index.ts`, trước khi bước vào vòng lặp kéo từng người ở Pha C (hoặc ngay đầu Pha B khi bật tia sáng), vẫn còn đoạn code gọi trước `stage.showWinnerNamePill(sp)` / `sp.revealAsCapturedWinner()` cho toàn bộ mảng `chosenSprites`, khiến tất cả bảng tên bật lên cùng một thể ngay từ đầu!
>      + **Cách sửa bắt buộc**:
>        - **Xóa sạch 100%** mọi lời gọi `showWinnerNamePill()` hoặc `revealAsCapturedWinner()` nằm trước vòng lặp kéo tuần tự của Pha C!
>        - Khi bắt đầu bật tia sáng, đảm bảo gọi `stage.clearAllWinnerNamePills()` để chưa một ai hiện tên.
>        - Trong vòng lặp kéo tuần tự từng người `chosenSprites[i]` (`i = 0 .. N - 1`), mỗi người có mốc bắt đầu bay lên riêng `startR = abductStartRatio[i]`:
>          + Khi `phaseProgress < startR`: **Tuyệt đối CHƯA gọi `showWinnerNamePill(chosenSprites[i])`** (người thứ `i` chưa đến lượt bị hút thì chưa hiện tên!).
>          + Chỉ ngay tại khoảnh khắc **`phaseProgress >= startR`** (bắt đầu hút đến người thứ `i`): mới gọi `stage.showWinnerNamePill(chosenSprites[i])` và bật hiệu ứng khóa mục tiêu của người thứ `i`! Khi người thứ `i` bay lên chạm cửa hầm UFO (`localAbductT >= 0.78`) thì gọi `stage.hideWinnerNamePill(chosenSprites[i].id)`.
>
>    * **`4M-03` (`src/world/props.ts`, `src/world/neu-backdrop.ts`, `src/world/scene.ts` — Sửa lại Hàng Cây Anh Đào: Làm cây CAO HƠN, CÁCH XA NHAU RA [không để sát nhau] & Khôi phục Cây ở Vỉa Hè Phía Gần):**
>      + **Chẩn đoán từ ảnh chụp `image_d7ffbb.jpg`**:
>        1. Các cây bên kia đường hiện đang quá thấp lùn (`scale = 0.70..0.74`, thân cây ngắn ngủn khiến tán lá sà sát mặt đất) và lại bị đặt sát rạt nhau thành từng cặp (cặp bên trái chỗ `Hoàng Nam` – `Khánh Linh` dính sát nhau; cặp bên phải chỗ `Hữu Thắng` dính sát nhau)!
>        2. Cây ở vỉa hè phía gần đã bị xóa mất hoàn toàn khiến cả dải vỉa hè phía trước trống trải!
>      + **Cách sửa bắt buộc**:
>        1. **Nâng chiều cao thân cây & tán cây trong `createCherryBlossomTree(scale)` (`src/world/props.ts`)**:
>           - Kéo dài thân gỗ cao vươn lên từ `y = 0` đến `y = -68 * scale` (cao hơn ~45% so với thân lùn cũ!) và nâng toàn bộ cụm tán hoa anh đào nở rộ ở độ cao `y = -62 * scale` đến `-118 * scale` để dáng cây cao ráo, thanh thoát, lộ rõ thân gỗ phía dưới và vòm tán hoa bồng bềnh phía trên! (Tuyệt đối không vẽ chậu cây phụ nhỏ lẻ bên cạnh gốc!).
>        2. **Tách khoảng cách Hàng Cây Bên Kia Đường (`farSidewalkTreesLayer`) thật thoáng, cách đều nhau**:
>           - Đặt **4 cây bên kia đường** tại `farTreeY = roadTopY - 2` với tỷ lệ **`scale = 0.88 .. 0.94`**, phân bố **cách xa nhau đều đặn** tại **`xRatio = 0.17, 0.34, 0.66, 0.83`** (khoảng cách giữa 2 cây liên tiếp tối thiểu **`325px`**, xóa bỏ hoàn toàn tình trạng 2 cây mọc sát dính vào nhau như trong ảnh!).
>        3. **Khôi phục 2 Cây Anh Đào Lớn ở Vỉa Hè Phía Gần (`nearSidewalkTrees` trong `propsLayer`)**:
>           - Đặt **2 cây anh đào lớn (`scale = 1.06 .. 1.10`)** trên vỉa hè lát gạch trắng phía gần tại **`nearTreeY = sidewalkTopY + 24`** ở 2 đầu thoáng đãng **`xRatio = 0.11` (bên trái)** và **`xRatio = 0.89` (bên phải)** (cách xa nhau hơn `1490px`, không che khuất quầy Phố Vọng, trạm buýt 207 hay Đài TOKT, đồng thời nằm **DƯỚI `dimOverlay`** để tối đi đồng bộ 100% khi chạy hiệu ứng!).
>
>    * **`4M-04` (`src/world/character-builder.ts` — Nghiên cứu & Thiết kế lại Họa Tiết Quần Đùi Chấm Bi Siêu Real: Có các chấm tròn ở giữa VÀ các "Nửa Chấm Bi" bị cắt ở sát đường viền quần):**
>      + **Kết quả Research thực tế từ thiết kế vải may mặc (Seamless Polka-Dot Textile Pattern Clipping)**:
>        - Trên một chiếc quần đùi chấm bi thật ngoài đời, họa tiết chấm bi được in tràn trên tấm vải lớn trước khi cắt may. Vì vậy, ngoài các chấm bi tròn nguyên vẹn nằm ở giữa ống quần, **dọc theo mép viền sườn quần hai bên, viền gấu quần dưới và viền đũng quần LUÔN LUÔN có các chấm bi bị cắt một nửa (`half-dots` / cung tròn khuyết nằm sát ме́p đường viền vải)**! Chính các chấm khuyết ở viền này tạo nên cảm giác "vải chấm bi thật" cho mắt người nhìn.
>      + **Cách cài đặt trong `drawSyncedPolkaDotShorts()` (`src/world/character-builder.ts`)**:
>        - Giữ dáng quần đùi bo góc tròn mềm mại (`strokeWidth = 2.3px`, `color = 0x6B3A5B`).
>        - Vẽ **6 chấm bi nguyên (`full dots`, `r = 1.55px`)** nằm ở vùng giữa của 2 ống quần.
>        - Vẽ thêm **6 "Nửa Chấm Bi Viền" (`edge-clipped half-dots` / cung bán nguyệt `arc()` bán kính `r = 1.65px` có cạnh phẳng ôm khít dọc theo ме́p sườn trái `x = -9.2`, mép sườn phải `x = +9.2`, mép gấu quần trái/phải `y = legBottomY - 0.3`, và mép dưới đai lưng `y = topY + 2.8`)**, sau đó vẽ đè đường viền quần `stroke({ color: 0x6B3A5B, width: 2.3 })` lên trên cùng để các nửa chấm bi tiệp 100% vào mép vải nhìn cực kỳ chân thực!
>
>    * **`4M-05` (`src/modes/ufo/index.ts`, `src/modes/aura-dog/index.ts`, `src/world/tokt-fx.ts` — Sửa triệt để Ký Hiệu Toán Học ở Chế Độ TOKT cho cả Mode UFO & Mode Cụ Chó: Đưa lên Layer TRÊN CÙNG trước mặt người được bốc, to nét & rõ ràng 100%):**
>      + **Nguyên nhân tại sao ở UFO bị chìm sau người và ở Cụ Chó không thấy đâu**:
>        - Ở Mode UFO: Nhân vật được chọn đang có `zIndex` động rất cao hoặc được nâng lên layer trên, trong khi container vẽ ký hiệu toán lại được `addChild` trước nhân vật (nằm dưới thân người!).
>        - Ở Mode Cụ Chó: Các nhân vật `chosen` được reparent sang `elevatedVictimLayer` (`zIndex = 600`), còn hình vẽ ký hiệu toán lại nằm ở layer thấp hơn hoặc bị hàm clear xóa mất trước khi render!
>      + **Giải pháp kiến trúc dứt điểm (`TOKTMathOrbitOverlay` ở `zIndex = 950000`)**:
>        - Tạo helper dùng chung `TOKTMathOrbitOverlay` (trong `src/world/tokt-fx.ts` hoặc trực tiếp trong `ufo/index.ts` & `aura-dog/index.ts`) gắn vào một `Container` đặt ở **`zIndex = 950000`** (cao hơn cả `elevatedVictimLayer = 600`, cao hơn `ufoActor`, chỉ thấp hơn `topmostWinnerNameHUD = 9999999`!).
>        - Mỗi người được chọn (khi đã đến lượt bị hút ở UFO, hoặc ngay khi được nâng lên ở Cụ Chó) có **8 Ký Hiệu Toán Học `PIXI.Text` sắc nét (`∑`, `∫`, `π`, `∞`, `√`, `Δ`, `f(x)`, `eˣ`)** với `fontSize = 19px`, `fontWeight = '900'`, màu Pastel rực rỡ (`#98E4D6`, `#FFB3C6`, `#FFE082`, `#D8B4E2`) kèm **viền kép (`stroke: #6B3A5B` dày `3.8px`)** và vòng hào quang toán học phát sáng quay xung quanh người ở bán kính rộng `rx = 44..62px, ry = 30..44px` (chừa trống vùng bảng tên phía trên đầu), đảm bảo **nhìn thấy rõ mồn một 100% ở cả UFO lẫn Cụ Chó**!
>
>    * **`4M-06` (`src/modes/aura-dog/index.ts` — Mode Cụ Chó Default: Nâng cấp Hiệu Ứng Hoa Anh Đào Xung Quanh Người Được Chọn Hiện Rõ, Đẳng Cấp Ngang Tầm Sư Phụ & Giảm Tốc Độ Bốc, Tăng Thời Gian Delay Giữa Các Lần Bốc):**
>      + **1. Làm hiệu ứng Hoa Anh Đào & Linh Khí quanh người được chọn hiện RÕ HƠN, ĐẲNG CẤP HƠN**:
>        - Đặt `victimSakuraFrontGfx` ở **Layer TRÊN người được chọn (`zIndex = 920000 > elevatedVictimLayer`)** kết hợp với `victimAuraBackGfx` ở ngay sau lưng người đó.
>        - Thay vì các chấm mờ nhạt, vẽ cho **mỗi người được chọn**:
>          + **Vòng Xoáy Lụa Linh Khí Kép (`Double Silk Chi Vortex`)**: 2 dải lụa năng lượng màu Hồng Đào (`#FF8FAB`) & Vàng Kim (`#FFE082`) uốn xoắn ốc 3D từ dưới bệ hoa vút lên quanh thân người.
>          + **18 Cánh Hoa Anh Đào 5 Sắc Độ Hồng Rõ Nét (`size = 6.5px..9.5px`, `alpha = 0.82..0.96`, có khía chữ V đầu cánh hoa và viền mảnh `#6B3A5B` / `#FFF7F2`)** bay lượn xoáy tròn cả phía trước ngực lẫn phía sau lưng nhân vật, kèm 6 hạt kim tuyến vàng lấp lánh — nhìn đẳng cấp ngang ngửa Đại sư Oogway!
>      + **2. Giảm tốc độ bốc của Cụ Chó & Tăng thời gian delay giữa các lần bốc**:
>        - Trong `AuraDogMode`:
>          + Tăng khoảng thời gian delay (`stagger`) giữa 2 người liên tiếp được bốc lên từ `180..340ms` lên **`550ms .. 820ms`** (`liftStaggerMs = count <= 1 ? 0 : Math.round(Math.max(550, Math.min(820, 2600 / (count - 1))) * dramaFactor)`).
>          + Tăng thời gian nhấc mỗi người từ mặt đất lên bệ hoa (`singleLiftDurMs`) lên **`980ms`** (bay lên khoan thai, uyển chuyển).
>          + Giữ nhịp chiêm ngưỡng đội hình tỏa Aura hoa anh đào / ký hiệu toán (`Pha 3`) trong **`1650ms`** rồi mới bay lên trời theo đội hình hình nón trong **`1850ms`**.
>
>    * **`4M-07` (`src/modes/tsunami/index.ts`, `src/modes/tsunami/underwater.ts` — Chế Độ Tsunami: Thêm Ký Hiệu Toán Học Bơi Cùng Cá khi bật Chế Độ TOKT & Rút Ngắn Thời Gian Chờ Hiển Thị Kết Quả Sau Khi Nước Rút):**
>      + **1. Khi bật Chế độ TOKT (`config.toktMode === true`), thêm 12 Ký Hiệu Toán Học Bơi Cùng Đàn Cá**:
>        - Trong `UnderwaterManager` (`src/modes/tsunami/underwater.ts`) hoặc `TsunamiMode.run()` (`src/modes/tsunami/index.ts`), khi `ctx.config.toktMode === true`, khởi tạo **12 thực thể Ký Hiệu Toán Học Bơi Lội (`SwimmingMathSymbol`: `∫`, `∑`, `π`, `∞`, `f(x)`, `Δ`, `√`, `∂`, `λ`, `σ`, `α`, `β`)** kích thước lớn (`fontSize = 24px..30px`, tô màu `#FFE082`, `#FF8FAB`, `#98E4D6`, `#D8B4E2` viền `#6B3A5B` dày `4px` kèm bóng bong bóng nhỏ ở đuôi).
>        - Cho các ký hiệu toán học này **bơi lượn sóng ngang qua màn hình cùng đàn cá (`x += vx * dt`, `y = baseY + Math.sin(t * 4 + phase) * 18`, `rotation = Math.sin(t * 5 + phase) * 0.22`)** trong suốt lúc nước dâng và lúc ngập nước!
>      + **2. Rút ngắn thời gian đợi hiển thị kết quả sau khi nước rút**:
>        - Trong `src/modes/tsunami/index.ts`, sau khi bong bóng nổ và người rơi xuống kết hợp nước rút (`recede`), **rút ngắn thời gian pha nước rút xuống còn `550ms` (thay vì `1100ms–1500ms`) và xóa bỏ mọi lệnh `delay()` / `wait()` thừa ở cuối hàm `run()`** để ngay khi nước vừa rút xuống đáy màn hình là bảng kết quả `ResultModal` bật lên ngay lập tức!
>
>    * **`4M-08` (`test/phase4m-creative-overhaul.test.ts` — Viết bộ Unit Test kiểm định toàn diện Phase 4.M):**
>      + Viết bộ test `test/phase4m-creative-overhaul.test.ts` kiểm chứng tự động cả 7 hạng mục nâng cấp trên và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 8/8 hạng mục trong `docs/handoff/PROGRESS_PHASE_4M.md` đã được tích `[x]`.

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 7 YÊU CẦU TỪ NGƯỜI DÙNG & ẢNH CHỤP `image_d7ffbb.jpg`

| Mã | Yêu cầu của Người dùng | Nguyên nhân gốc rễ hiện tại | Giải pháp thiết kế trong Phase 4.M |
| :---: | :--- | :--- | :--- |
| **`4M-01`** | **Mode Bồ Nông**: Khi bị chọn, bồ nông gắp và ném người lên không trung, cho lơ lửng trên đấy + hiện tên, lần lượt gắp các người tiếp theo, rồi đánh quả rắm làm mọi người rơi hết ra khỏi màn hình. | Hiện tại Bồ Nông nuốt người vào túi mỏ rồi nhổ rơi xuống vỉa hè đứng tại chỗ, thiếu sự bất ngờ và kịch tính. | • **Pha 1**: Bồ Nông bay tới gắp từng người `chosen[i]` và **hất tung lên không trung (`y = 185..265`)**, cho **lơ lửng trên không + hiện ngay `WinnerNamePill`** của người đó, rồi lần lượt gắp ném người tiếp theo.<br>• **Pha 2**: Bồ Nông quay mông **đánh quả rắm khổng lồ** (mây độc xanh-vàng-tím + sóng xung kích + SFX rắm hài hước).<br>• **Pha 3**: Tất cả người đang lơ lửng bị thổi rơi thẳng ra khỏi cạnh dưới màn hình (`y > 1260`)! |
| **`4M-02`** | **Mode UFO**: Thứ tự hút đã lần lượt rồi nhưng tên vẫn hiện 1 thể cùng lúc, phải sửa để tên cũng lần lượt hiện. | Đầu Pha B/C trong `src/modes/ufo/index.ts` vẫn còn vòng lặp gọi trước `showWinnerNamePill` / `revealAsCapturedWinner` cho toàn bộ `chosenSprites`. | • Xóa sạch mọi lệnh hiện tên trước vòng lặp kéo tuần tự.<br>• Chỉ gọi `stage.showWinnerNamePill(chosenSprites[i])` khi `phaseProgress >= abductStartRatio[i]` (hút tới ai mới hiện tên người đó!). |
| **`4M-03`** | **Hàng cây**: Cây bên kia đường quá thấp và mọc sát dính vào nhau; cây ở vỉa hè gần bị mất đâu hết. | Trong `image_d7ffbb.jpg`, thân cây ngắn và `scale = 0.70` làm cây lùn tẹt; `xRatio = 0.21, 0.34` & `0.66, 0.77` làm 2 cặp cây dính sát nhau; cây vỉa hè gần bị xóa ở 4L-04. | • Kéo cao thân gỗ (`68px`) & tán hoa trong `createCherryBlossomTree`, tăng `scale = 0.88..0.94`.<br>• Giãn đều 4 cây bên kia đường (`xRatio = 0.17, 0.34, 0.66, 0.83`, cách nhau `> 320px`).<br>• Khôi phục **2 cây anh đào lớn ở vỉa hè gần (`xRatio = 0.11, 0.89`, `y = sidewalkTopY + 24`, dưới `dimOverlay`)**. |
| **`4M-04`** | **Quần đùi chấm bi**: Chưa real lắm, research để thêm mấy chấm không phải chấm tròn nguyên ở viền (kiểu 1 nửa chấm ở viền) nhìn cho real. | Hiện chỉ có 8 chấm tròn nằm lọt thỏm bên trong, viền quần trống trơn nên nhìn như dán sticker. | • Giữa ống quần vẽ **6 chấm tròn nguyên (`r = 1.55px`)**.<br>• Sát mép viền sườn quần, gấu quần và cạp quần vẽ **6 nửa chấm bi (`arc()` bán nguyệt bị cắt phẳng theo mép đường may)** rồi đè nét viền mận `#6B3A5B` lên trên, chuẩn họa tiết vải cắt may thật! |
| **`4M-05`** | **Ký hiệu toán ở chế độ TOKT**: Mode UFO thấy 1 tí nhưng layer vẫn nằm sau người được bốc; Mode Chó thì không thấy đâu luôn. | Container vẽ ký hiệu toán có `zIndex` thấp hơn nhân vật đang bay lên (`elevatedVictimLayer` / `victim.zIndex`), hoặc vẽ quá nhỏ bị thân người che khuất. | • Tạo `TOKTMathOrbitOverlay` đặt ở **`zIndex = 950000`** (nằm **TRÊN** toàn bộ nhân vật ở cả UFO lẫn Cụ Chó, chỉ dưới `topmostWinnerNameHUD`).<br>• Dùng `PIXI.Text` cỡ lớn `19px` có viền kép phát sáng quay quanh từng người được chọn ở bán kính `44..64px`. |
| **`4M-06`** | **Mode Chó Default**: Chưa thấy rõ hiệu ứng hoa anh đào xung quanh người được chọn so với sư phụ; cần hiện rõ, đẳng cấp hơn + giảm tốc độ bốc, tăng delay giữa các lần bốc. | Cánh hoa quanh người đang vẽ quá nhỏ (`3.2px`) và mờ (`alpha = 0.24`), lại nằm ở layer sau; tốc độ bốc `stagger = 180..340ms` còn hơi vội. | • Vẽ **Lốc Hoa Anh Đào 18 Cánh Cỡ Lớn (`6.5..9.5px`, `alpha = 0.85`) + 2 Dải Lụa Linh Khí Xoắn Ốc** ở cả **Layer TRƯỚC và SAU nhân vật**.<br>• Tăng delay giữa mỗi lần bốc lên **`550ms..820ms`**, thời gian nhấc mỗi người lên **`980ms`**. |
| **`4M-07`** | **Chế độ Tsunami**: Nếu bật TOKT thì thêm 1 vài ký hiệu toán học bơi cùng; sau khi nước rút vẫn phải đợi 1 lúc mới hiện kết quả, hãy rút ngắn đi 1 chút. | Tsunami chưa có hiệu ứng riêng cho chế độ TOKT; pha nước rút và chờ cuối hàm `run()` còn kéo dài dư `~800ms`. | • Khi `config.toktMode === true`, thả **12 ký hiệu toán học lớn (`∫, ∑, π, ∞, f(x), Δ, √...`) bơi lượn sóng cùng đàn cá**.<br>• Rút ngắn thời gian nước rút xuống `550ms` và bỏ delay thừa cuối hàm để hiện kết quả ngay khi nước vừa rút. |

## PHẦN 3: CODE MẪU SỬA LỖI & SÁNG TẠO CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4M-01`: Mode Bồ Nông Mới — Gắp & Ném Lên Không Trung Lơ Lửng Hiện Tên Lần Lượt $\rightarrow$ Đánh Quả Rắm Cực Mạnh $\rightarrow$ Mọi Người Rơi Hết Khỏi Màn Hình (`src/modes/pelican/index.ts`, `src/audio/sound-effects.ts`)

```typescript
// 1. Trong src/audio/sound-effects.ts (hoặc gọi trực tiếp từ PelicanMode):
// Thêm hiệu ứng âm thanh Quả Rắm Hoạt Hình Sấm Sét (Comical Cartoon Trombone Fart Blast):
public playCartoonFartBlast(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Осcillator răng cưa trầm (Sawtooth Bass Ripper 115Hz -> 48Hz rung flutter 18Hz):
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(125, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.55);

  // LFO tạo tiếng "phành-phạch-phạch" hài hước:
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(22, now);
  lfoGain.gain.setValueAtTime(28, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(520, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
  gain.gain.setValueAtTime(0.16, now + 0.38);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + 0.64);
  lfo.stop(now + 0.64);
}
```

```typescript
// 2. Trong src/modes/pelican/index.ts — Kịch bản 3 Pha: Gắp Ném Lơ Lửng -> Đánh Rắm -> Rơi Khỏi Màn Hình:
export interface PelicanMidAirSlot {
  victim: PersonSprite;
  startX: number;
  startY: number;
  hoverX: number;       // Vị trí treo lơ lửng trên bầu trời (x dàn đều từ 240 đến 1680)
  hoverY: number;       // Độ cao lơ lửng trên không (y từ 210 đến 275)
  snatchTimeRatio: number;
  tossed: boolean;
  tossProgress: number; // 0 (vừa bị gắp) -> 1 (đã bay lên điểm lơ lửng trên không)
}

export function computePelicanMidAirHoverSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { hoverX: number; hoverY: number } {
  const safeLeft = stageBounds.xMin + 240;
  const safeRight = stageBounds.xMax - 240;
  const usableW = safeRight - safeLeft; // 1440px
  const maxCols = 5;
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const itemsInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = itemsInRow <= 1 ? 0 : Math.min(320, usableW / (itemsInRow - 1));
  const rowW = spacingX * (itemsInRow - 1);
  const startX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowW * 0.5;

  const hoverX = itemsInRow === 1 ? 960 : startX + col * spacingX;
  const hoverY = 225 + row * 95 + (col % 2 === 0 ? -14 : 14);
  return { hoverX, hoverY };
}

/**
 * Vẽ Đám Mây Rắm Hoạt Hình & Sóng Xung Kích từ mông Bồ Nông (Pha 2 & Pha 3):
 */
export function drawPelicanCartoonFartBlast(
  gfx: Graphics,
  buttX: number,
  buttY: number,
  blastProgress: number // 0 -> 1
): void {
  gfx.clear();
  if (blastProgress <= 0.01 || blastProgress >= 1.0) return;

  const easeOut = 1 - Math.pow(1 - blastProgress, 3);
  const fade = Math.max(0, 1 - Math.max(0, (blastProgress - 0.55) / 0.45));

  // 1. Ba vòng sóng xung kích mùi hương (Fart Shockwave Rings) lan tỏa xuống đám người đang lơ lửng:
  for (let r = 0; r < 3; r++) {
    const ringProgress = Math.max(0, Math.min(1, (blastProgress - r * 0.12) / 0.75));
    if (ringProgress <= 0) continue;
    const rx = 60 + ringProgress * 680;
    const ry = 35 + ringProgress * 280;
    const cy = buttY + ringProgress * 180;
    gfx.ellipse(buttX, cy, rx, ry)
      .stroke({
        color: r % 2 === 0 ? 0x98E4D6 : 0xFFE082,
        width: Math.max(1.5, 5.5 * (1 - ringProgress)),
        alpha: 0.85 * (1 - ringProgress),
      });
  }

  // 2. Chùm mây rắm hoạt hình 7 múi phồng (Puffy Toxic-Pastel Fart Cloud):
  const puffs: Array<[number, number, number, number]> = [
    [0, 24, 38, 0x98E4D6],
    [-44, 48, 32, 0xFFE082],
    [44, 48, 32, 0xD8B4E2],
    [-82, 82, 28, 0x98E4D6],
    [0, 76, 42, 0xFFE082],
    [82, 82, 28, 0x98E4D6],
    [0, 120, 34, 0xD8B4E2],
  ];

  for (const [dx, dy, rad, col] of puffs) {
    const px = buttX + dx * (0.4 + easeOut * 1.15);
    const py = buttY + dy * (0.4 + easeOut * 1.15);
    const pr = rad * (0.5 + easeOut * 0.75);
    gfx.circle(px, py, pr)
      .fill({ color: col, alpha: 0.78 * fade })
      .stroke({ color: 0x6B3A5B, width: 2.8, alpha: 0.9 * fade });
  }
}
```

**Luồng thực thi chi tiết trong `PelicanMode.run()` (`src/modes/pelican/index.ts`)**:
1. **Pha 1 (`1800ms + chosen.length * 420ms` — Lần Lượt Gắp & Ném Lên Không Trung Lơ Lửng)**:
   - Bồ Nông bay lướt qua từng mục tiêu `chosen[i]` theo thứ tự từ trái sang phải.
   - Ngay khi Bồ Nông chạm tới `chosen[i]` (`progress >= slot.snatchTimeRatio`):
     - Phát `audio.play('claw_grip')`, mỏ Bồ Nông há ra kẹp và hất tung `chosen[i]` bay vút theo đường cong Parabol lên điểm lơ lửng `(slot.hoverX, slot.hoverY)` trên bầu trời trong `480ms`!
     - **Bật ngay lập tức Bảng Tên `stage.showWinnerNamePill(slot.victim)`** (gắn đi theo người đó trên bầu trời)!
     - Trong suốt thời gian chờ Bồ Nông đi gắp những người tiếp theo, những người đã bị ném lên trời **lơ lửng nhấp nhô tại `(hoverX, hoverY + Math.sin(elapsed * 5 + i) * 10)`**, tay chân khua khoắng vùng vẫy (`playFlail`) kèm vòng gió xoáy nhỏ dưới chân!
2. **Pha 2 (`650ms` — Bồ Nông Bay Lên Đỉnh, Rặn Đỏ Mặt & Đánh Quả Rắm Khổng Lồ)**:
   - Bồ Nông bay vọt lên vị trí trung tâm phía trên đội hình đang lơ lửng (`x = 960, y = 165`), xoay hướng quay đuôi về phía các nạn nhân, co người nén khí `350ms` rồi **phát nổ quả rắm (`soundEffects.playCartoonFartBlast()` / `audio.play('result_pop')`)** + rung chấn `stage.camera.shake(6, 260)`!
3. **Pha 3 (`950ms` — Mọi Người Bị Thổi Rơi Thẳng Ra Khỏi Màn Hình)**:
   - Quả rắm bung đám mây `drawPelicanCartoonFartBlast()` đẩy toàn bộ các nạn nhân đang lơ lửng **rơi thẳng từ `hoverY` xuyên qua đáy màn hình (`offscreenDropY = stage.bounds.yMax + 200`)** theo gia tốc trọng lực `fallT * fallT`, vừa rơi vừa xoay tít!
   - Khi `victim.root.y >= stage.bounds.yMax + 40`, đặt `victim.root.visible = false` và gọi `stage.hideWinnerNamePill(victim.id)`.

---

### 3.2. Code mẫu `4M-02`: Sửa Chế Độ UFO — Tên Chỉ Hiện Lần Lượt Khi Hút Đến Từng Người (`src/modes/ufo/index.ts`)

```typescript
// Trong src/modes/ufo/index.ts:
// 1. KIỂM TRA TOÀN BỘ FILE src/modes/ufo/index.ts:
// XÓA BỎ HOÀN TOÀN mọi lệnh gọi `stage.showWinnerNamePill(...)` hoặc `sprite.revealAsCapturedWinner()`
// ở đầu hàm `run()`, ở Pha A (UFO hạ cánh), hoặc ở đầu Pha B (khi mới mở cửa bật tia sáng)!
// Ngay trước khi bắt đầu Pha Hút Tuần Tự (Sequential Abduction Phase), đảm bảo chưa ai hiện WinnerNamePill:
stage.clearAllWinnerNamePills();

// 2. Trong vòng lặp mỗi frame của Pha Hút Tuần Tự (Sequential Abduction Loop):
// Giả sử có N người trong chosenSprites, người thứ i có khoảng thời gian hút [startR, endR]:
for (let i = 0; i < chosenSprites.length; i++) {
  const victim = chosenSprites[i]!;
  const total = chosenSprites.length;
  const staggerSpan = total <= 1 ? 0 : 0.68;
  const startR = total <= 1 ? 0 : (i / (total - 1)) * staggerSpan;
  const endR = Math.min(1.0, startR + (total <= 1 ? 0.92 : 0.32));

  // TRƯỚC KHI ĐẾN LƯỢT HÚT CỦA NGƯỜI THỨ i (phaseProgress < startR):
  // Tuyệt đối KHÔNG hiện WinnerNamePill và KHÔNG vẽ vòng khóa mục tiêu của người thứ i!
  if (phaseProgress < startR) {
    stage.hideWinnerNamePill(victim.id);
    continue;
  }

  // ĐÃ ĐẾN LƯỢT HÚT NGƯỜI THỨ i (phaseProgress >= startR):
  const localAbductT = Math.min(1, (phaseProgress - startR) / Math.max(0.01, endR - startR));

  // Chỉ hiện Bảng Tên To Rõ của người thứ i từ lúc bắt đầu nhấc lên (localAbductT >= 0)
  // cho đến khi bay chui vào cửa bụng UFO (localAbductT < 0.78):
  if (localAbductT < 0.78) {
    stage.showWinnerNamePill(victim);
    stage.syncWinnerNamePillPosition(victim);
  } else {
    stage.hideWinnerNamePill(victim.id);
  }
}
stage.resolveWinnerPillCollisions();
```

---

### 3.3. Code mẫu `4M-03`: Sửa Lại Cây Anh Đào — Nâng Cao Thân & Tán Cây, Giãn Cách Đều Không Dính Sát Nhau & Khôi Phục Cây Ở Vỉa Hè Gần (`src/world/props.ts`, `src/world/neu-backdrop.ts`)

```typescript
// 1. Trong src/world/props.ts — Cập nhật createCherryBlossomTree(scale = 1) để CÂY CAO RÁO, TÁN RỘNG ĐẸP:
export function createCherryBlossomTree(scale = 1): Container {
  const c = new Container();
  const s = scale;
  const outer = StyleKit.getOuterStrokeOptions(130 * s);
  const inner = StyleKit.getInnerStrokeOptions(130 * s);

  // A. Bồn cây viền đá gọn gàng ngay dưới gốc (KHÔNG vẽ thêm bất kỳ chậu phụ nào bên cạnh!):
  const planterG = new Graphics();
  planterG
    .ellipse(0, 3 * s, 24 * s, 7.5 * s)
    .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
  planterG
    .roundRect(-19 * s, -4 * s, 38 * s, 8 * s, 4 * s)
    .fill(WORLD_COLORS.surfaceElevated)
    .stroke(inner);
  c.addChild(planterG);

  // B. Thân gỗ & Cành cây VƯƠN CAO RÁO (Cao tới -72*s thay vì lùn tẹt -38*s như cũ!):
  const trunkG = new Graphics();
  trunkG
    .moveTo(-7.5 * s, -2 * s)
    .quadraticCurveTo(-5.5 * s, -36 * s, -4.5 * s, -68 * s)
    .lineTo(4.5 * s, -68 * s)
    .quadraticCurveTo(5.5 * s, -36 * s, 7.5 * s, -2 * s)
    .closePath()
    .fill(0x7F4F6A)
    .stroke(outer);

  // Hai nhánh cành vươn rộng nâng đỡ tán hoa ở độ cao -52*s .. -74*s:
  trunkG
    .moveTo(-3 * s, -48 * s)
    .quadraticCurveTo(-18 * s, -60 * s, -26 * s, -72 * s)
    .moveTo(3 * s, -50 * s)
    .quadraticCurveTo(18 * s, -62 * s, 26 * s, -74 * s)
    .stroke({ color: 0x6B3A5B, width: 5.5 * s, cap: 'round' });
  c.addChild(trunkG);

  // C. Tán Hoa Anh Đào 3 Tầng Bồng Bềnh ở độ cao -64*s đến -124*s (Cao thoáng trên đầu người!):
  const canopyG = new Graphics();
  // Lớp tán sau màu hồng đậm vừa (#FF8FAB):
  canopyG
    .circle(-30 * s, -76 * s, 24 * s)
    .circle(30 * s, -76 * s, 24 * s)
    .circle(0 * s, -98 * s, 28 * s)
    .fill(WORLD_COLORS.accentPink)
    .stroke(outer);

  // Lớp tán chính màu hồng phấn (#FFB3C6):
  canopyG
    .circle(-18 * s, -84 * s, 25 * s)
    .circle(18 * s, -84 * s, 25 * s)
    .circle(0 * s, -74 * s, 24 * s)
    .fill(0xFFB3C6)
    .stroke(outer);

  // Lớp đỉnh tán sáng hồng sương mai (#FFE5EC):
  canopyG
    .circle(-10 * s, -96 * s, 16 * s)
    .circle(12 * s, -94 * s, 15 * s)
    .fill(0xFFE5EC);

  c.addChild(canopyG);
  return c;
}
```

```typescript
// 2. Trong buildNEUBackdropLayers() (src/world/neu-backdrop.ts):
// A. HÀNG CÂY BÊN KIA ĐƯỜNG (farSidewalkTreesLayer — Nằm DƯỚI Layer Xe Buýt & DƯỚI dimOverlay):
// Giãn cách đều 4 cây (xRatio = 0.17, 0.34, 0.66, 0.83 -> mỗi cây cách nhau >= 325px, KHÔNG BAO GIỜ dính sát nhau!)
// và tăng scale lên 0.90..0.95 để cây cao ráo nổi bật phía bên kia đường:
const farSidewalkCurbY = roadTopY - 2;
const farTreesConfig: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.17, scale: 0.94 }, // Bên phải Hội trường A (cách cây thứ 2 tới 326px!)
  { xRatio: 0.34, scale: 0.90 }, // Bên trái Đài TOKT
  { xRatio: 0.66, scale: 0.90 }, // Bên phải Đài TOKT (cách cây thứ 4 tới 326px!)
  { xRatio: 0.83, scale: 0.94 }, // Bên trái Tòa A2 NEU
];

for (const ft of farTreesConfig) {
  const tree = createCherryBlossomTree(ft.scale);
  tree.position.set(Math.round(width * ft.xRatio), farSidewalkCurbY);
  farSidewalkTreesLayer.addChild(tree);
}

// B. KHÔI PHỤC CÂY ANH ĐÀO Ở VỈA HÈ PHÍA GẦN (Đặt trong propsLayer, nằm TRÊN Layer Xe Buýt nhưng DƯỚI dimOverlay!):
// Đặt 2 cây anh đào cao lớn (scale = 1.08) ở 2 đầu vỉa hè lát gạch trắng phía gần (xRatio = 0.105 và 0.895)
// để vỉa hè gần có bóng cây tự nhiên cho đàn Gà & Chim tụ tập mà không che khuất tầm nhìn trung tâm:
const nearSidewalkTreeY = sidewalkTopY + 24;
const nearSidewalkTreesConfig: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.105, scale: 1.08 }, // Vỉa hè phía gần bên trái
  { xRatio: 0.895, scale: 1.08 }, // Vỉa hè phía gần bên phải
];

for (const nt of nearSidewalkTreesConfig) {
  const nearTree = createCherryBlossomTree(nt.scale);
  nearTree.position.set(Math.round(width * nt.xRatio), nearSidewalkTreeY);
  propsLayer.addChild(nearTree);
}
```

---

### 3.4. Code mẫu `4M-04`: Họa Tiết Quần Đùi Chấm Bi Siêu Real — Có Chấm Tròn Nguyên Ở Giữa & Các "Nửa Chấm Bi" Bị Cắt Ở Viền Quần (`src/world/character-builder.ts`)

```typescript
// Trong src/world/character-builder.ts — Thay thế hàm drawSyncedPolkaDotShorts:
/**
 * 4M-04: Quần Đùi Chấm Bi Chân Thực (Authentic Cut-Fabric Polka-Dot Shorts)
 * - Kết hợp các chấm tròn nguyên ở giữa ống quần (Full interior dots)
 * - VÀ các "Nửa Chấm Bi" (Half-dots / Edge-clipped semicircular dots) nằm sát mép viền sườn quần,
 *   gấu quần và đai quần như vải in chấm bi thật được cắt may!
 */
export function drawSyncedPolkaDotShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y, // 14.0
  personSeedColor: number = 0xF72585,
  isFemale: boolean = false
): void {
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = 60;

  const paletteIdx = Math.abs(Math.round(personSeedColor)) % POLKA_DOT_THEME_PALETTE.length;
  const dotColor = POLKA_DOT_THEME_PALETTE[paletteIdx]!;
  const baseFabricColor = isFemale ? 0xFFF0EA : 0xFFF7F2;

  const topY = hipY - 3.0;        // 11.0
  const waistBottomY = topY + 2.8; // 13.8
  const legBottomY = hipY + 11.2; // 25.2
  const crotchY = hipY + 5.8;

  // Hàm dựng đường bao thân quần đùi bo góc tròn mềm mại:
  const traceShortsOutline = (g: Graphics) => {
    g.moveTo(-6.5, topY)
      .lineTo(6.5, topY)
      .quadraticCurveTo(9.2, topY, 9.5, topY + 3.0)
      .quadraticCurveTo(9.8, legBottomY - 3.2, 9.4, legBottomY - 2.4)
      .quadraticCurveTo(9.2, legBottomY, 6.8, legBottomY)
      .lineTo(3.6, legBottomY)
      .quadraticCurveTo(1.6, legBottomY, 1.2, legBottomY - 2.2)
      .quadraticCurveTo(0, crotchY, -1.2, legBottomY - 2.2)
      .quadraticCurveTo(-1.6, legBottomY, -3.6, legBottomY)
      .lineTo(-6.8, legBottomY)
      .quadraticCurveTo(-9.2, legBottomY, -9.4, legBottomY - 2.4)
      .quadraticCurveTo(-9.8, legBottomY - 3.2, -9.5, topY + 3.0)
      .quadraticCurveTo(-9.2, topY, -6.5, topY)
      .closePath();
  };

  // 1. Tô nền vải quần đùi:
  traceShortsOutline(boxersGfx);
  boxersGfx.fill({ color: baseFabricColor });

  // 2. Vẽ 5 Chấm Bi Tròn Nguyên Vẹn (Full Dots, r = 1.55px) ở phần giữa 2 ống quần:
  const fullDots: Array<[number, number]> = [
    [-5.2, hipY + 2.6],
    [-3.4, hipY + 6.8],
    [0.0,  hipY + 1.8],
    [4.8,  hipY + 3.0],
    [3.6,  hipY + 7.0],
  ];
  for (const [dx, dy] of fullDots) {
    boxersGfx.circle(dx, dy, 1.55).fill({ color: dotColor });
  }

  // 3. Vẽ 6 "NỬA CHẤM BI Ở VIỀN" (Edge-Clipped Half-Dots / Semicircles, r = 1.70px)
  //    ôm khít mép sườn trái, sườn phải, gấu quần dưới và mép đai quần để nhìn chuẩn vải cắt may thật:
  const halfR = 1.70;

  // 3A. Nửa chấm bi ở mép sườn ngoài ống trái (x = -9.3, mở sang phải từ -PI/2 đến +PI/2):
  boxersGfx
    .moveTo(-9.3, hipY + 4.8 - halfR)
    .arc(-9.3, hipY + 4.8, halfR, -Math.PI * 0.5, Math.PI * 0.5, false)
    .closePath()
    .fill({ color: dotColor });

  // 3B. Nửa chấm bi ở mép sườn ngoài ống phải (x = +9.3, mở sang trái từ +PI/2 đến +3PI/2):
  boxersGfx
    .moveTo(9.3, hipY + 5.2 + halfR)
    .arc(9.3, hipY + 5.2, halfR, Math.PI * 0.5, Math.PI * 1.5, false)
    .closePath()
    .fill({ color: dotColor });

  // 3C. Hai nửa chấm bi bị cắt ở mép gấu quần dưới (y = legBottomY - 0.2, mở hướng lên trên từ PI đến 2*PI):
  for (const hemX of [-6.2, 5.8]) {
    boxersGfx
      .moveTo(hemX - halfR, legBottomY - 0.2)
      .arc(hemX, legBottomY - 0.2, halfR, Math.PI, Math.PI * 2, false)
      .closePath()
      .fill({ color: dotColor });
  }

  // 3D. Hai nửa chấm bi bị cắt ở mép dưới đai lưng thun (y = waistBottomY, mở hướng xuống từ 0 đến PI):
  for (const waistX of [-3.2, 3.8]) {
    boxersGfx
      .moveTo(waistX + halfR, waistBottomY)
      .arc(waistX, waistBottomY, halfR, 0, Math.PI, false)
      .closePath()
      .fill({ color: dotColor });
  }

  // 4. Đai lưng thun bo tròn:
  boxersGfx
    .roundRect(-9.0, topY, 18.0, 2.8, 1.4)
    .fill({ color: dotColor, alpha: 0.30 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });

  // 5. Vẽ đè đường viền ngoài của chiếc quần đùi lên trên cùng để khóa gọn các nửa chấm bi ở mép vải:
  traceShortsOutline(boxersGfx);
  boxersGfx.stroke({ color: 0x6B3A5B, width: 2.3, join: 'round', cap: 'round' });
}
```

---

### 3.5. Code mẫu `4M-05` & `4M-06`: Ký Hiệu Toán Học TOKT Nổi Rõ Trên Layer Trước Mặt Người Được Bốc (Ở Cả UFO & Cụ Chó) + Hoa Anh Đào Đẳng Cấp & Giảm Tốc Độ Bốc Ở Mode Cụ Chó Default (`src/modes/ufo/index.ts`, `src/modes/aura-dog/index.ts`)

```typescript
// Tạo class / bộ quản lý hiển thị Ký Hiệu Toán Học TOKT & Hoa Anh Đào Đẳng Cấp ở LAYER TRÊN CÙNG (zIndex = 950000):
// Lưu ý: Gắn `frontVictimFXContainer` vào cuối `ctx.container` với `ctx.container.sortableChildren = true`
// và `frontVictimFXContainer.zIndex = 950000` (Cao hơn mọi nhân vật `elevatedVictimLayer = 600` và `ufoActor`!).

export class VictimToktAndSakuraOverlay {
  public readonly container = new Container();
  public readonly backGlowGfx = new Graphics();
  public readonly frontRibbonAndPetalsGfx = new Graphics();
  public readonly mathTextContainer = new Container();
  private mathPool: Text[] = [];

  private static readonly SYMBOLS = ['∑', '∫', 'π', '∞', 'f(x)', 'Δ', '√', 'eˣ'];
  private static readonly COLORS = [0x98E4D6, 0xFFB3C6, 0xFFE082, 0xD8B4E2, 0xFF8FAB, 0x72C3DC];

  constructor() {
    this.container.label = 'VictimToktAndSakuraOverlay';
    this.container.sortableChildren = true;
    this.container.zIndex = 950000; // BẮT BUỘC NẰM TRÊN LAYER NGƯỜI ĐƯỢC BỐC!

    this.frontRibbonAndPetalsGfx.zIndex = 10;
    this.mathTextContainer.zIndex = 20;
    this.container.addChild(this.frontRibbonAndPetalsGfx, this.mathTextContainer);
  }

  private ensureMathPool(requiredCount: number): void {
    while (this.mathPool.length < requiredCount) {
      const idx = this.mathPool.length;
      const sym = VictimToktAndSakuraOverlay.SYMBOLS[idx % VictimToktAndSakuraOverlay.SYMBOLS.length]!;
      const col = VictimToktAndSakuraOverlay.COLORS[idx % VictimToktAndSakuraOverlay.COLORS.length]!;
      try {
        const t = new Text({
          text: sym,
          style: {
            fontFamily: "'Baloo 2', 'Nunito', sans-serif",
            fontSize: 20,
            fontWeight: '900',
            fill: col,
            stroke: { color: 0x6B3A5B, width: 4.0 },
          },
        });
        t.anchor.set(0.5, 0.5);
        t.visible = false;
        this.mathTextContainer.addChild(t);
        this.mathPool.push(t);
      } catch {
        break;
      }
    }
  }

  /**
   * Gọi mỗi frame trong cả UFO Mode (cho các nạn nhân đã đến lượt hút)
   * VÀ trong Aura-Dog Mode (cho các nạn nhân đang được nâng lên / căn chỉnh / bay hình nón):
   */
  public renderForActiveVictims(
    victims: Array<{ x: number; footY: number; progress: number }>,
    elapsedSec: number,
    isToktMode: boolean
  ): void {
    this.frontRibbonAndPetalsGfx.clear();
    const symbolsPerVictim = 7;

    if (isToktMode) {
      this.ensureMathPool(victims.length * symbolsPerVictim);
    }
    for (const node of this.mathPool) {
      node.visible = false;
    }

    victims.forEach((v, vIdx) => {
      if (v.progress <= 0.01) return;
      const alpha = Math.min(1, v.progress * 1.5);
      const bodyCenterY = v.footY - 28;

      if (isToktMode) {
        // CHẾ ĐỘ TOKT (Áp dụng cho cả UFO và Cụ Chó — Nổi rõ 100% trên Layer TRƯỚC nhân vật!):
        // 1. Vẽ 2 vòng quỹ đạo năng lượng toán học đan chéo quanh người:
        this.frontRibbonAndPetalsGfx
          .ellipse(v.x, bodyCenterY, 46, 16)
          .stroke({ color: 0x98E4D6, width: 2.5, alpha: 0.78 * alpha });
        this.frontRibbonAndPetalsGfx
          .ellipse(v.x, v.footY + 2, 36, 11)
          .stroke({ color: 0xFFB3C6, width: 2.4, alpha: 0.82 * alpha });

        // 2. Đặt 7 Ký Hiệu Toán Học Text to rõ (20px) bay xoắn ốc xung quanh người (né vùng bảng tên trên đỉnh đầu):
        for (let k = 0; k < symbolsPerVictim; k++) {
          const poolIdx = vIdx * symbolsPerVictim + k;
          const txtNode = this.mathPool[poolIdx];
          if (!txtNode) continue;

          const angle = elapsedSec * 2.8 + (k * Math.PI * 2) / symbolsPerVictim + vIdx * 0.9;
          const rx = 44 + (k % 2) * 14;
          const ry = 26 + (k % 3) * 7;
          let ox = v.x + Math.cos(angle) * rx;
          let oy = bodyCenterY + Math.sin(angle) * ry;

          // Chừa trống vùng Bảng Tên phía trên đầu (dy từ -95 đến -42 so với footY):
          if (oy < v.footY - 42 && Math.abs(ox - v.x) < 62) {
            ox += ox >= v.x ? 48 : -48;
          }

          txtNode.visible = true;
          txtNode.position.set(ox, oy);
          txtNode.alpha = alpha;
          txtNode.scale.set(0.92 + Math.sin(elapsedSec * 5 + k) * 0.14);
          txtNode.rotation = Math.sin(elapsedSec * 3 + k) * 0.18;
        }
      } else {
        // CHẾ ĐỘ CỤ CHÓ DEFAULT (!isToktMode):
        // HIỆU ỨNG LỐC XOÁY HOA ANH ĐÀO & DẢI LỤA LINH KHÍ ĐẲNG CẤP NGANG SƯ PHỤ OOGWAY!
        const g = this.frontRibbonAndPetalsGfx;

        // 1. Hai Dải Lụa Linh Khí Hồng Đào & Vàng Kim (Oogway Silk Chi Ribbons) uốn xoắn quanh thân người:
        for (const side of [-1, 1]) {
          const wave = Math.sin(elapsedSec * 5 + vIdx + side) * 14;
          g.moveTo(v.x + side * 28, v.footY + 4)
            .bezierCurveTo(
              v.x + side * (42 + wave),
              v.footY - 18,
              v.x - side * (36 - wave),
              v.footY - 42,
              v.x + side * 22,
              v.footY - 62
            )
            .stroke({
              color: side === -1 ? 0xFF8FAB : 0xFFE082,
              width: 3.4,
              alpha: 0.78 * alpha,
              cap: 'round',
            });
        }

        // 2. 18 Cánh Hoa Anh Đào Cỡ Lớn Sắc Nét (6.5px..9.5px, alpha = 0.85..0.95, có viền mảnh) xoáy quanh người:
        const sakuraColors = [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xF72585];
        for (let p = 0; p < 18; p++) {
          const cycle = (elapsedSec * 0.58 + p / 18 + vIdx * 0.11) % 1;
          const angle = elapsedSec * 3.8 + p * ((Math.PI * 2) / 18) + cycle * 2.6;
          const radius = (38 - cycle * 10 + Math.sin(elapsedSec * 4 + p) * 6) * Math.min(1, alpha * 1.1);

          const px = v.x + Math.cos(angle) * radius;
          const py = v.footY + 6 - cycle * 70 + Math.sin(angle * 2) * 4;
          // Né vùng bảng tên ngay trên đỉnh đầu:
          if (py < v.footY - 46 && Math.abs(px - v.x) < 52) continue;

          const pSize = 4.6 + (p % 3) * 1.1; // Cánh hoa to rõ gấp đôi bản cũ!
          const ca = Math.cos(angle * 0.8);
          const sa = Math.sin(angle * 0.8);
          const col = sakuraColors[p % sakuraColors.length]!;

          g.moveTo(px - ca * pSize, py - sa * pSize)
            .quadraticCurveTo(px - sa * pSize * 0.72, py + ca * pSize * 0.72, px + ca * pSize, py + sa * pSize)
            .quadraticCurveTo(px + sa * pSize * 0.72, py - ca * pSize * 0.72, px - ca * pSize, py - sa * pSize)
            .closePath()
            .fill({ color: col, alpha: 0.90 * alpha })
            .stroke({ color: 0x6B3A5B, width: 1.3, alpha: 0.75 * alpha });
        }
      }
    });
  }

  public destroy(): void {
    this.container.destroy({ children: true });
    this.mathPool = [];
  }
}
```

```typescript
// 3. Trong src/modes/aura-dog/index.ts — Giảm tốc độ bốc của Cụ Chó & Tăng thời gian delay giữa các lần bốc:
export function computeAuraDogSequentialAndConeMetrics(
  slotX: number,
  index: number,
  total: number,
  centerX = 960,
  maxHalfSpan = 750
) {
  // TĂNG KHOẢNG DELAY GIỮA CÁC LẦN BỐC (staggerSpan = 0.68, mỗi người cách nhau 550ms..820ms):
  const staggerSpan = total <= 1 ? 0 : 0.68;
  const sequentialLiftStartRatio = total <= 1 ? 0 : (index / (total - 1)) * staggerSpan;
  const sequentialLiftEndRatio = Math.min(1.0, sequentialLiftStartRatio + 0.32);

  const distFromCenter = Math.abs(slotX - centerX);
  const coneNormalizedDist = total <= 1 ? 0 : Math.min(1, distFromCenter / Math.max(120, maxHalfSpan));
  const coneAscendStartRatio = coneNormalizedDist * 0.36;
  const coneVerticalLeadPx = (1 - coneNormalizedDist) * 115;

  return {
    sequentialLiftStartRatio,
    sequentialLiftEndRatio,
    coneNormalizedDist,
    coneAscendStartRatio,
    coneVerticalLeadPx,
  };
}

// Thời lượng Pha 2 (Bốc từng người lên chậm rãi, có delay rõ rệt giữa mỗi người):
// const dur2Ms = Math.round((1500 + Math.max(0, chosen.length - 1) * 620) * dramaFactor);
// Thời lượng Pha 3 (Dừng ngắm Aura Hoa Anh Đào / Ký hiệu Toán TOKT):
// const dur3Ms = Math.round(1650 * dramaFactor);
```

---

### 3.6. Code mẫu `4M-07`: Chế Độ Tsunami — Thêm Ký Hiệu Toán Học Bơi Cùng Đàn Cá Khi Bật Chế Độ TOKT & Rút Ngắn Thời Gian Đợi Kết Quả Sau Khi Nước Rút (`src/modes/tsunami/underwater.ts`, `src/modes/tsunami/index.ts`)

```typescript
// 1. Trong src/modes/tsunami/underwater.ts (hoặc src/modes/tsunami/index.ts):
// Khi `config.toktMode === true`, thêm 12 Ký Hiệu Toán Học Bơi Cùng Đàn Cá dưới làn nước Sóng Thần:
export interface SwimmingMathItem {
  node: Text;
  x: number;
  baseY: number;
  vx: number;
  phase: number;
}

export function spawnSwimmingToktMathSymbols(
  underwaterContainer: Container,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): SwimmingMathItem[] {
  const symbols = ['∫', '∑', 'π', '∞', 'f(x)', 'Δ', '√', '∂', 'λ', 'σ', 'eˣ', 'μ'];
  const colors = [0xFFE082, 0xFF8FAB, 0x98E4D6, 0xD8B4E2, 0xFFF7F2, 0xFFB3C6];
  const items: SwimmingMathItem[] = [];

  for (let i = 0; i < symbols.length; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const startX = stageBounds.xMin + 150 + ((i * 145) % 1600);
    const baseY = 340 + (i % 5) * 115;
    const vx = dir * (110 + (i % 4) * 35); // Bơi ngang cùng tốc độ với đàn cá

    try {
      const txt = new Text({
        text: symbols[i]!,
        style: {
          fontFamily: "'Baloo 2', 'Nunito', sans-serif",
          fontSize: 26,
          fontWeight: '900',
          fill: colors[i % colors.length]!,
          stroke: { color: 0x6B3A5B, width: 4.2 },
        },
      });
      txt.anchor.set(0.5, 0.5);
      txt.position.set(startX, baseY);
      underwaterContainer.addChild(txt);
      items.push({
        node: txt,
        x: startX,
        baseY,
        vx,
        phase: i * 0.75,
      });
    } catch {
      // fallback headless
    }
  }
  return items;
}

export function updateSwimmingToktMathSymbols(
  items: SwimmingMathItem[],
  dtSec: number,
  elapsedSec: number,
  waterSurfaceY: number
): void {
  for (const item of items) {
    item.x += item.vx * dtSec;
    if (item.x > 2020) item.x = -100;
    if (item.x < -100) item.x = 2020;

    const swimY = item.baseY + Math.sin(elapsedSec * 4.2 + item.phase) * 18;
    item.node.x = item.x;
    item.node.y = Math.max(waterSurfaceY + 36, swimY);
    // Quẫy đuôi lượn sóng như cá bơi trong nước:
    item.node.rotation = Math.sin(elapsedSec * 6.0 + item.phase) * 0.24;
    item.node.scale.set(
      1 + Math.sin(elapsedSec * 5 + item.phase) * 0.08,
      1 - Math.sin(elapsedSec * 5 + item.phase) * 0.08
    );
    // Chỉ hiển thị khi đang nằm dưới mặt nước:
    item.node.visible = item.node.y > waterSurfaceY + 20 && waterSurfaceY < 980;
  }
}
```

```typescript
// 2. Trong src/modes/tsunami/index.ts — Rút ngắn thời gian chờ sau khi nước rút để hiện kết quả nhanh gọn:
// Kiểm tra pha cuối của TsunamiMode.run():
// - Ngay khi bong bóng phát nổ và các nhân vật bị bắt rơi xuyên qua đáy màn hình (`explodeBubblesAndDropVictims`),
//   cho mặt nước rút xuống (`backdrop.setWaterLevel(1 - p)`) song song hoặc trong đúng `520ms` (thay vì 1200ms+).
// - XÓA BỎ mọi lệnh `await delay(...)` hoặc bước timeline chờ trống sau khi nước đã rút (`waterLevel === 0`)
//   để hàm `TsunamiMode.run()` kết thúc ngay lập tức và bật `ResultModal` không phải chờ đợi!
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4M.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.M MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4M.md` | Đặc tả gốc: `docs/phases/PHASE_4M_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4M-01** | Thiết kế lại Mode Bồ Nông (`pelican`): Lần lượt gắp và ném từng người lên lơ lửng trên không trung kèm hiện tên ngay lúc đó $\rightarrow$ Bồ Nông quay mông đánh quả rắm khổng lồ $\rightarrow$ Mọi người rơi hết ra khỏi màn hình | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `modes/pelican/index.ts`, `pelican-actor.ts`, `sound-effects.ts` | Gắp ném từng người lơ lửng + hiện tên; đánh rắm mây độc làm tất cả rơi khỏi màn hình |
| **4M-02** | Sửa Mode UFO: Xóa lệnh bật tên đồng loạt đầu pha; đảm bảo hút đến người thứ `i` nào (`phaseProgress >= startR[i]`) thì lúc đó mới hiện Bảng Tên của người thứ `i` đó | `animate`, `review-animations` | [ ] | `modes/ufo/index.ts` | Tên người bị hút hiện lên tuần tự từng người một đúng theo nhịp tia hút |
| **4M-03** | Sửa lại Hàng Cây Anh Đào: Kéo cao thân & tán cây (`createCherryBlossomTree`), giãn cách đều 4 cây bên kia đường (`xRatio = 0.17, 0.34, 0.66, 0.83`) không dính sát nhau, và khôi phục 2 cây anh đào lớn ở vỉa hè gần (`xRatio = 0.105, 0.895`) | `design-taste-frontend`, `impeccable` | [ ] | `props.ts`, `neu-backdrop.ts`, `scene.ts` | Cây cao ráo, đứng cách xa nhau thoáng đẹp; vỉa hè gần có 2 cây anh đào lớn |
| **4M-04** | Thiết kế lại Quần Đùi Chấm Bi (`drawSyncedPolkaDotShorts`) siêu real: Kết hợp 5 chấm tròn nguyên ở giữa ống quần VÀ 6 "nửa chấm bi" (`arc()` bán nguyệt) bị cắt ở sát mép viền sườn quần, gấu quần, cạp quần | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Quần đùi chấm bi có các nửa chấm ở sát viền vải nhìn chân thực như vải cắt may thật |
| **4M-05** | Sửa Ký Hiệu Toán Học ở Chế độ TOKT cho cả Mode UFO và Mode Cụ Chó: Đặt trên `VictimToktAndSakuraOverlay` (`zIndex = 950000` TRÊN layer người được bốc), chữ `20px` viền kép sắc nét bay quanh người | `animate`, `impeccable` | [ ] | `modes/ufo/index.ts`, `modes/aura-dog/index.ts` | Bật TOKT thấy rõ mồn một các ký hiệu toán học bay phía trước/xung quanh người ở cả UFO & Chó |
| **4M-06** | Mode Cụ Chó Default: Nâng cấp hiệu ứng Hoa Anh Đào (18 cánh hoa to rõ `6.5..9.5px` + 2 dải lụa linh khí xoắn ốc ở cả layer trước & sau người được chọn) đẳng cấp ngang Sư phụ + Giảm tốc độ bốc, tăng delay giữa các lần bốc (`550..820ms`) | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `modes/aura-dog/index.ts` | Hoa anh đào & lụa hồng quanh người rực rỡ rõ nét; nhịp bốc khoan thai có delay rõ ràng |
| **4M-07** | Chế độ Tsunami: Khi bật Chế độ TOKT thêm 12 ký hiệu toán học bơi lượn sóng cùng đàn cá + Rút ngắn thời gian nước rút (`520ms`) và bỏ delay thừa cuối hàm để hiện kết quả nhanh gọn ngay sau khi nước rút | `animate`, `improve-animations` | [ ] | `modes/tsunami/index.ts`, `modes/tsunami/underwater.ts` | Chế độ TOKT có ký hiệu toán bơi cùng cá; nước vừa rút xong là hiện bảng kết quả ngay |
| **4M-08** | Viết bộ Unit Test kiểm định toàn diện Phase 4.M (`test/phase4m-creative-overhaul.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4m-creative-overhaul.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
