# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.I (8 HẠNG MỤC: FIX ĐẦU THÚ CUSTOM SKIN KHI HOẢNG LOẠN, QUY HOẠCH LẠI HÀNG CÂY ANH ĐÀO, NÂNG CẤP ÂM THANH UFO SCI-FI ĐẲNG CẤP, SỬA DROPDOWN & SCROLL CUSTOM SKIN, HOÀN THIỆN CUSTOM NHÂN VẬT BẰNG ẢNH BẤT KỲ + ĐỘNG TÁC RIÊNG, ĐẠI CẢNH CỤ CHÓ OOGWAY PHI THĂNG & CỔNG HƯ KHÔNG THE VOID — LEAGUE OF LEGENDS)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4I_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4I.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4I.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.I (8 HẠNG MỤC SỬA LỖI, UI/UX, CUSTOM ẢNH, ĐẠI CẢNH CỤ CHÓ OOGWAY & CỔNG HƯ KHÔNG THE VOID — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4I_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4I.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4I.md` với bảng 8 hạng mục (`4I-01` đến `4I-08`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4I_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4I.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4I_SPEC_AND_PROMPT.md` cho cả 8 hạng mục:**
>    * **`4I-01` (`src/world/creatures.ts`, `src/world/person-sprite.ts` — Sửa dứt điểm lỗi Nhân vật Skin Custom Thú [Gà, Bò, Mèo, Vịt, Thỏ, Gấu, Cún] bị kéo đầu về giữa thân trong và sau khi chạy hoảng loạn):**
>      + **Nguyên nhân gốc rễ**: Trong `buildCreature()` (`src/world/creatures.ts`), `head` của từng loài thú được đặt tại tọa độ giải phẫu riêng `(baseHeadX, baseHeadY)` (ví dụ `y = -18` hoặc `(-12, -14)`), nhưng trong `playPanic()`, `playFlail()`, `playWalk()`, `resetPose()` của `creatures.ts` và trong `PersonSprite.update()` / `resetPose()` (`src/world/person-sprite.ts`), code lại gán đè `head.y = Math.sin(...) * 2` (tức lấy gốc `0` thay vì `baseHeadY`!) hoặc gọi `head.position.set(0, 0)` / `head.position.set(0, HEAD_Y)` của người, khiến đầu con gà/bò/mèo bị tụt thẳng xuống giữa bụng `(0, 0)` trong và sau khi chạy hoảng loạn!
>      + **Cách sửa bắt buộc**:
>        1. Lưu `readonly baseHeadX: number`, `readonly baseHeadY: number`, `readonly baseBodyY: number` ngay khi khởi tạo từng loài trong `buildCreature()` (`src/world/creatures.ts`).
>        2. Mọi hàm diễn hoạt của `CreatureInstance` (`playWalk`, `playPanic`, `playFlail`, `setPose`, `resetPose`) **BẮT BUỘC** cộng độ lệch vào `baseHeadX` và `baseHeadY` (`head.x = baseHeadX + ...`, `head.y = baseHeadY + ...`), và `resetPose()` phải khôi phục chính xác `head.position.set(baseHeadX, baseHeadY)`, `head.rotation = 0`, `body.position.set(0, baseBodyY)`, `body.rotation = 0`.
>        3. Trong `PersonSprite` (`src/world/person-sprite.ts`), khi `this.built.creature` tồn tại, tuyệt đối không áp tọa độ `HEAD_Y` / `ARM_Y` / `LEG_Y` của người lên `this.built.head`, và khi kết thúc hiệu ứng `panic` hoặc gọi `resetPose()`, phải gọi `this.built.creature.resetPose()`!
>    * **`4I-02` (`src/world/neu-backdrop.ts`, `src/world/props.ts` — Sửa vị trí các gốc cây anh đào mới thêm vào cho hợp lý, tự nhiên):**
>      + **Nguyên nhân gốc rễ**: Cây `campusCherryTree` thêm vào trong `createToaA2()` đang bị đặt ở tọa độ cục bộ của tòa nhà khiến gốc cây bay lơ lửng giữa trời ngang tầng 4 Tòa A2! Còn 2 cây `cherryTreeLeftInner` và `cherryTreeRightInner` lại đặt ở `sidewalkTopY + 6` ngay giữa mặt lát gạch trắng nơi người đi bộ, lệch hẳn với hàng cây phía sau vỉa hè!
>      + **Cách sửa bắt buộc**:
>        1. **Xóa ngay** cây `campusCherryTree` bị bay lơ lửng trên tường Tòa nhà A2 trong `createToaA2()`.
>        2. Quy hoạch lại toàn bộ hàng cây anh đào đứng thẳng hàng trên **dải bồn cây sát mép sau vỉa hè (`y = sidewalkTopY - 6`, ngay ranh giới tiếp giáp giữa mép trên vỉa hè và tường/đường sau)** tại các vị trí trống giữa các tòa nhà và biển báo (`x = width * 0.08`, `width * 0.31`, `width * 0.64`, `width * 0.92`), không đè lên ghế đá, trạm xe buýt hay xe bánh mì.
>        3. Vẽ thêm **Bồn Cây Viền Đá Bo Tròn (`Planter Curb Ring`)** dưới gốc mỗi cây anh đào trong `createCherryBlossomTree()` để gốc cây mọc từ bồn đất trên vỉa hè cực kỳ hợp lý và thẩm mỹ!
>    * **`4I-03` (`src/audio/sound-effects.ts` — Thiết kế lại toàn bộ Âm Thanh UFO (`playUfoHum`, `startUfoBeamLoop`, `playLaserBeam`, `playPopVacuum`, `playUfoFlyAway`) nghe đẳng cấp Sci-Fi Vũ Trụ):**
>      + **Nguyên nhân gốc rễ**: Code hiện tại dùng sóng răng cưa (`sawtooth`) và sóng vuông (`square`) ở tần số trầm (`55Hz – 140Hz`) kết hợp LFO rung nhanh (`8Hz – 12Hz`), tạo ra tiếng rè trầm đục nghe giống hệt tiếng "đánh rắm"!
>      + **Cách sửa bắt buộc**: Xóa bỏ hoàn toàn sóng `sawtooth`/`square` trầm trong âm thanh UFO! Thay bằng **Bộ Tổng Hợp Hòa Âm Pha Lê Vũ Trụ (`Crystalline Cosmic Harmonic Synth`)** dùng sóng `sine` và `triangle` ở dải tần trong trẻo (`330Hz – 1760Hz`), hợp âm quãng 5 hoàn hảo (`C5 528Hz + G5 792Hz` + `C6 1056Hz`) kết hợp hiệu ứng ngân chuông đĩa bay (`Sci-Fi Crystalline Arpeggio Shimmer`) và luồng gió từ trường mượt mà.
>    * **`4I-04` (`src/ui/list-modal.ts`, `src/ui/index.css` — Sửa lỗi thừa khung ngoài ở Dropdown Danh sách & Dropdown Giới tính; chuyển Dropdown thành chiều dọc & thêm Scroll dọc cho Dropdown Custom Skin):**
>      + Trong `ListModal` (`src/ui/list-modal.ts` & `src/ui/index.css`):
>        1. **Dropdown chọn Nhóm danh sách (`Danh sách: [Nhóm Bạn Thân v]`)**: Xóa bỏ thẻ wrapper ngoài đang có border/shadow `.cartoon-control` bọc quanh `<select>` / nút bấm làm xuất hiện 2 khung lồng nhau! Chuyển thành **1 nút bấm Pill duy nhất** mở ra danh sách lựa chọn **xếp theo chiều dọc (`flex-direction: column`)** có thanh cuộn mượt.
>        2. **Dropdown chọn Giới tính (`Nam` / `Nữ` / `Khác`) trên từng dòng thành viên**: Xóa bỏ khung viền `.cartoon-control` thừa của thẻ `div` bọc ngoài, chỉ giữ **1 khung Pill duy nhất** và mở menu chọn giới tính theo chiều dọc.
>        3. **Dropdown chọn Custom Skin (`showPresetPicker` / `.preset-popover`)**: Giữ bố cục danh sách **chiều dọc (`flex-direction: column`)**, giới hạn chiều cao `max-height: 220px; overflow-y: auto; overscroll-behavior: contain;` (có thanh cuộn dọc mượt mà), và **tự động tính toán tọa độ (`position: fixed`) lật lên trên (`flip-up`) khi nhân vật nằm ở gần cuối danh sách/cuối màn hình** để người dùng luôn nhìn thấy và cuộn chọn được 100% các skin!
>    * **`4I-05` (`src/core/db.ts`, `src/ui/list-modal.ts`, `src/world/character-builder.ts`, `src/world/person-sprite.ts` — Làm lại toàn diện tính năng Custom Nhân Vật Bằng Ảnh: Nhận mọi loại ảnh bất kỳ, xóa lỗi khung trắng & Tạo bộ động tác riêng sống động):**
>      + **Không yêu cầu cấu trúc ảnh**: Nhận bất kỳ file ảnh nào người dùng chọn (`PNG, JPG, JPEG, WEBP, GIF...`, mọi tỷ lệ ngang/dọc/vuông). Tự động crop tâm / co giãn về chuẩn khung Sticker Chibi `128×128 px` (hiển thị `54×54 px` trên phố) có viền trắng kem `#FFF7F2` + viền mận `#6B3A5B` và lưu trực tiếp `avatarDataUrl` vào `person` (đồng bộ cùng IndexedDB) để có hiệu lực tức thì.
>      + **Sửa dứt điểm lỗi "chỉ hiện 1 khung trắng" trong PixiJS v8**: Trong `character-builder.ts`, nạp ảnh từ `dataUrl` thông qua `new Image()` $\rightarrow$ `img.onload` / `img.decode()` $\rightarrow$ `Texture.from(img)` và cập nhật `avatarSprite.texture = tex` kèm `roundRect` mask + đôi chân nhỏ xinh dưới đáy sticker (`leftFoot`, `rightFoot`).
>      + **Tạo bộ động tác di chuyển riêng (`CustomImageRig`) cho nhân vật bằng ảnh**:
>        - **Khi đi bộ (`walk`)**: Nhún nhảy đàn hồi *Jelly Bounce* (`y = -Math.abs(Math.sin(phase)) * 6.5px`), co giãn *Squash & Stretch* (`scaleX/scaleY`), nghiêng qua lại (`±0.11 rad`) và 2 bàn chân nhỏ bước lạch bạch dưới khung ảnh.
>        - **Khi chạy hoảng loạn (`panic`)**: Nhảy dựng liên hồi cao `11px` tần số nhanh, lắc mạnh (`±0.24 rad`) kèm giọt mồ hôi hoạt hình.
>        - **Khi vùng vẫy / bị bắt (`flail`, `swim`, `dangle`)**: Lắc xoáy *Wiggle*, co giãn đàn hồi và đập 2 chân nhỏ liên tục.
>    * **`4I-06` (`src/modes/aura-dog/index.ts`, `src/modes/aura-dog/aura-dog-actor.ts` — Thiết kế lại Đại Cảnh Mode Cụ Chó theo phong cách Sư Phụ Oogway [*Kung Fu Panda*]: Cụ Chó vào giữa màn hình không che người, căn chỉnh đội hình trên bệ hoa, tỏa Aura + hoa đào rơi xoáy nhỏ mờ ảo rồi cùng Cụ Chó bay lên trời):**
>      + Thay đổi hoàn toàn kịch bản `AuraDogMode.run()` sang **4 Pha Đắc Đạo Phi Thăng Đẳng Cấp**:
>        - **Pha 1 (`1050ms` — Cụ Chó Giáng Lâm Giữa Màn Hình)**: Cụ Chó cưỡi Đài Vân Vũ Hoàng Gia bay vào vị trí trung tâm phía trên (`dogX = centerX = 960`, `dogY = 235`), tách biệt hoàn toàn phía trên đám đông để **không bao giờ che khuất bất kỳ nhân vật nào**!
>        - **Pha 2 (`1150ms` — Chia Đều Đội Hình & Căn Chỉnh Trên Bệ Hoa Đào)**: Cụ Chó gõ trượng phát sóng âm vàng kim. Các nhân vật được chọn (`chosen`) hiện **Bệ Hoa Đào Tiên** dưới chân và **di chuyển căn chỉnh chia đều thành đội hình vòng cung đối xứng ở độ cao `formationY = 460..510`** (nằm dưới Cụ Chó, giãn cách đều để rõ mặt và rõ tên từng người).
>        - **Pha 3 (`1550ms` — Tỏa Hào Quang Linh Khí & Hoa Đào Xoáy Nhỏ Mờ Ảo Vibe Sư Phụ Oogway)**: Khi đã căn chỉnh đội hình xong, từng người được chọn tỏa ra **Aura Linh Khí Oogway** (vầng hào quang elip kép màu vàng kim `#FFE082` & hồng đào `#FF8FAB` mờ dịu `alpha = 0.22..0.32` phía sau lưng) kèm **12 cánh hoa đào nhỏ (`3.5px..5.5px`), mờ ảo (`alpha = 0.28..0.52`) bay lượn xoáy tròn nhẹ nhàng quanh từng nhân vật**.
>        - **Pha 4 (`1400ms` — Cùng Cụ Chó Cưỡi Mây Hoa Đào Bay Lên Trời)**: Thay vì hút vào giỏ như cũ, **Cụ Chó cùng toàn bộ những người được chọn (đứng trên bệ hoa đào có aura và hoa xoáy quanh người) đồng loạt bay vút lên bầu trời (`y -> -180`)** trong làn mưa cánh hoa đào và bụi sao vàng kim!
>    * **`4I-07` (`src/modes/claw/portal-claw-actor.ts`, `src/modes/claw/index.ts` — Thiết kế lại Cổng Dịch Chuyển Chế Độ Máy Gắp theo phong cách Hư Không [*The Void* — *League of Legends*]):**
>      + Lấy cảm hứng từ **Vết Rách Hư Không (*The Void Rift* của Malzahar / Bel'Veth / Sứ Giả Khe Nứt trong *League of Legends*)**:
>        1. **Vết Rách Không Gian Đa Giác Góc Cạnh (`Jagged Dimensional Void Tear`)**: Thay hình bầu dục đơn điệu bằng vết nứt không gian 12 đỉnh răng cưa bất đối xứng co giãn như thực thể sống, bao quanh bởi quầng sương mù Hư Không tím-hồng (`#562B46`, `#D8B4E2`, `#F72585`).
>        2. **Lõi Vực Thẳm & Con Mắt Hư Không (`Abyssal Vortex & Eye of the Void`)**: Bên trong cổng là vòng xoáy vực thẳm tối thẫm kèm **Nhãn Hư Không phát sáng ở tâm** nơi chiếc Càng Gắp Sinh Học/Năng Lượng Hư Không phóng xuống.
>        3. **Mảnh Vỡ Tinh Thể, Ấn Ký Hư Không & Xúc Tu Sét (`Void Crystals, Runes & Arcane Tendrils`)**: 8 mảnh tinh thể Hư Không lơ lửng bị hút vào vết rách cùng 6 tia sét/xúc tu năng lượng tím-hồng-xanh ngọc phóng điện quanh mép cổng.
>    * **`4I-08` (`test/phase4i-features-and-fixes.test.ts` — Bộ Unit Test kiểm định toàn diện Phase 4.I):**
>      + Viết bộ test tự động kiểm tra đủ các tính năng và bản vá của Phase 4.I, đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 8/8 hạng mục trong `docs/handoff/PROGRESS_PHASE_4I.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 8 YÊU CẦU TỪ ẢNH CHỤP MÀN HÌNH (`image_adc403.jpg` & `image_adcf41.jpg`)

1. **Lỗi 1 — Nhân vật skin thú custom (`Gà`, `Bò`, `Mèo`...) trong và sau khi chạy hoảng loạn bị kéo đầu về giữa thân (`image_adc403.jpg`)**:
   * Nhìn vào `image_adc403.jpg` tại vị trí ghế đá giữa phố (`Ngọc Mai` — skin Bò Sữa) và dưới tiền cảnh (`Gà Mào Đỏ`): Đầu của con bò và con gà bị tụt hẳn xuống tọa độ `(0, 0)` (ngay chính giữa thân mình) thay vì nằm ở trên cổ!
   * **Nguyên nhân trong code**:
     * Trong `src/world/creatures.ts`, khi `buildCreature()` tạo ra con vật, `head` được đặt tại tọa độ gốc khác `(0, 0)` (ví dụ `head.position.set(0, -18)` hoặc `(-12, -14)`).
     * Thế nhưng trong `playPanic(delta)` / `playFlail(delta)` / `resetPose()` của `creatures.ts` (hoặc trong `PersonSprite.update()` khi xử lý `panic`), code lại gán `head.y = Math.sin(this.phase * 2.5) * 2.5` (tức lấy gốc `y = 0` thay vì `baseHeadY`!) hoặc gọi `head.position.set(0, 0)` khi reset pose! Hệ quả là ngay khi vào `panic` và sau khi hết `panic`, đầu con thú bị kéo tụt về `(0, 0)` nằm đè giữa bụng!
2. **Lỗi 2 — Vị trí mấy gốc cây anh đào mới thêm vào bất hợp lý (`image_adc403.jpg`)**:
   * Nhìn vào góc phải trên của `image_adc403.jpg`: Cây anh đào `campusCherryTree` thêm vào trong `createToaA2()` bị đặt ở tọa độ cục bộ của tòa nhà nên **bay lơ lửng giữa không trung ngang tầng 4 của Tòa A2**!
   * Còn 2 cây anh đào trên vỉa hè (`x ≈ 230` và `x ≈ 1600`) lại cắm gốc ngay giữa lối đi lát gạch trắng của người đi bộ (`y ≈ 515`), lệch hẳn so với hàng cây phía sau vỉa hè (`y ≈ 420`) và không có bồn cây dưới gốc.
3. **Lỗi 3 — Âm thanh UFO nghe như tiếng đánh rắm (`src/audio/sound-effects.ts`)**:
   * Trong `src/audio/sound-effects.ts`, `startUfoBeamLoop()` và `playUfoHum()` đang dùng sóng răng cưa `sawtooth` ở tần số trầm (`60Hz – 130Hz`) cộng với bộ điều biến LFO rung nhanh (`8Hz – 12Hz`). Trong tổng hợp âm thanh WebAudio, sóng `sawtooth` tần số thấp bị ngắt quãng bởi LFO tạo ra tiếng phạch-phạch-rè-rè giống hệt tiếng đánh rắm!
4. **Lỗi 4 & 5 — Thừa khung viền ngoài ở Dropdown Danh sách & Giới tính; Dropdown Custom Skin quá dài bị tràn đáy màn hình (`image_adcf41.jpg`)**:
   * Nhìn vào `image_adcf41.jpg`:
     * Ô `Danh sách: [Nhóm Bạn Thân (30 người) v]` và các ô `[ Nữ v ]` đều có **2 lớp khung viền `.cartoon-control` lồng vào nhau** (1 khung của thẻ `div` bọc ngoài + 1 khung của nút/select bên trong).
     * Menu chọn Custom Skin (`Bò Sữa Siêu Cute`, `Gà Mào Đỏ Năng Động`...) hiện đang xổ thẳng xuống dưới dài hơn `320px` và **không có thanh cuộn (`overflow-y: auto`)**, nên nếu bấm vào nhân vật ở gần cuối màn hình thì nửa dưới của menu bị cắt mất không thể chọn được.
5. **Lỗi 6 — Custom nhân vật bằng ảnh chỉ hiện 1 khung trắng & thiếu động tác riêng (`src/world/character-builder.ts`, `src/world/person-sprite.ts`)**:
   * Trong PixiJS v8, gọi `Texture.from(dataUrl)` trực tiếp trên chuỗi Base64 `data:image/...` khi ảnh chưa decode xong sẽ trả về `Texture.EMPTY`, khiến nhân vật chỉ hiện mỗi tấm bảng lót màu trắng kem trống trơn! Đồng thời nhân vật bằng ảnh chưa có hệ thống động tác nhún nhảy, hoảng loạn, vùng vẫy riêng biệt.
6. **Yêu cầu 7 — Nâng cấp Đại Cảnh Mode Cụ Chó (`aura-dog`) chuẩn Vibe Sư Phụ Oogway (*Kung Fu Panda*)**:
   * Thay vì để Cụ Chó đứng lệch và hút người vào giỏ ngay gây nhàm chán hoặc che khuất nhân vật, cho Cụ Chó bay vào giữa màn hình phía trên, các nhân vật được chọn hiện bệ hoa dưới chân rồi chia đều căn chỉnh đội hình đối xứng bên dưới Cụ Chó, sau đó tỏa hào quang linh khí + hoa đào rơi xoáy nhỏ mờ ảo quanh người rồi **cùng Cụ Chó bay lên trời**.
7. **Yêu cầu 8 — Nâng cấp Cổng Dịch Chuyển Mode Máy Gắp (`claw`) theo phong cách Hư Không (*The Void* — *League of Legends*)**:
   * Thiết kế lại cổng không gian thành **Vết Rách Hư Không (*Void Rift*)** đa giác góc cạnh, có lõi vực thẳm, Nhãn Hư Không, mảnh vỡ tinh thể trôi nổi và xúc tu sét năng lượng tím-hồng-ngọc.

---

## PHẦN 3: CODE MẪU SỬA LỖI & NÂNG CẤP CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4I-01`: Sửa Dứt Điểm Lỗi Đầu Nhân Vật Skin Thú Custom Bị Kéo Về Giữa Thân Khi Hoảng Loạn (`src/world/creatures.ts` & `src/world/person-sprite.ts`)

```typescript
// 1. Trong src/world/creatures.ts:
// Ngay sau khi dựng xong các bộ phận (body, head, wingL, wingR, legFL, legFR, legBL, legBR) trong buildCreature():
const baseHeadX = head.x;
const baseHeadY = head.y;
const baseBodyX = body.x;
const baseBodyY = body.y;
const baseWingLY = wingL ? wingL.y : 0;
const baseWingRY = wingR ? wingR.y : 0;

const resetCreaturePose = (): void => {
  body.position.set(baseBodyX, baseBodyY);
  body.rotation = 0;
  body.scale.set(1, 1);
  head.position.set(baseHeadX, baseHeadY);
  head.rotation = 0;
  head.scale.set(1, 1);
  if (wingL) {
    wingL.y = baseWingLY;
    wingL.rotation = 0;
  }
  if (wingR) {
    wingR.y = baseWingRY;
    wingR.rotation = 0;
  }
  for (const leg of [legFL, legFR, legBL, legBR]) {
    if (leg) leg.rotation = 0;
  }
};

// Trong các hàm diễn hoạt của CreatureInstance:
// TUYỆT ĐỐI KHÔNG BAO GIỜ gán `head.y = ...` quanh 0! Luôn cộng từ `baseHeadX` và `baseHeadY`:
playWalk(delta: number): void {
  this.phase += delta * 0.18;
  const bob = Math.abs(Math.sin(this.phase)) * 2.5;
  body.position.set(baseBodyX, baseBodyY - bob);
  body.rotation = Math.sin(this.phase * 0.5) * 0.05;

  // Giữ đúng vị trí đầu giải phẫu (baseHeadX, baseHeadY) + nhịp gật nhẹ:
  head.position.set(
    baseHeadX + Math.sin(this.phase) * 0.8,
    baseHeadY - bob * 0.85 + Math.cos(this.phase * 2) * 1.0
  );
  head.rotation = Math.sin(this.phase) * 0.06;

  const swing = Math.sin(this.phase) * 0.28;
  if (legFL) legFL.rotation = swing;
  if (legBR) legBR.rotation = swing;
  if (legFR) legFR.rotation = -swing;
  if (legBL) legBL.rotation = -swing;
  if (wingL) wingL.rotation = Math.sin(this.phase * 2) * 0.12;
  if (wingR) wingR.rotation = -Math.sin(this.phase * 2) * 0.12;
},

playPanic(delta: number): void {
  this.phase += delta * 0.42; // Tần số chạy hoảng loạn nhanh
  const hop = Math.abs(Math.sin(this.phase)) * 5.5;
  body.position.set(baseBodyX, baseBodyY - hop);
  body.rotation = Math.sin(this.phase) * 0.14;

  // [4I-01 FIX]: BẮT BUỘC giữ nguyên baseHeadX, baseHeadY để đầu KHÔNG bị kéo tụt về giữa thân (0, 0)!
  head.position.set(
    baseHeadX + Math.sin(this.phase * 1.5) * 1.8,
    baseHeadY - hop * 0.95 - Math.abs(Math.cos(this.phase)) * 2.2
  );
  head.rotation = Math.sin(this.phase * 1.5) * 0.18;

  const fastSwing = Math.sin(this.phase * 1.4) * 0.52;
  if (legFL) legFL.rotation = fastSwing;
  if (legBR) legBR.rotation = fastSwing;
  if (legFR) legFR.rotation = -fastSwing;
  if (legBL) legBL.rotation = -fastSwing;
  if (wingL) wingL.rotation = 0.45 + Math.sin(this.phase * 2.2) * 0.45;
  if (wingR) wingR.rotation = -0.45 - Math.sin(this.phase * 2.2) * 0.45;
},

playFlail(delta: number): void {
  this.phase += delta * 0.48;
  body.position.set(baseBodyX, baseBodyY + Math.sin(this.phase * 2) * 2.0);
  body.rotation = Math.sin(this.phase * 1.2) * 0.22;

  // [4I-01 FIX]: Giữ nguyên baseHeadX, baseHeadY khi vùng vẫy trên không:
  head.position.set(
    baseHeadX + Math.sin(this.phase * 2) * 2.0,
    baseHeadY + Math.cos(this.phase * 2) * 2.0
  );
  head.rotation = Math.sin(this.phase * 1.8) * 0.25;

  const flailSwing = Math.sin(this.phase * 2.0) * 0.65;
  if (legFL) legFL.rotation = flailSwing;
  if (legFR) legFR.rotation = -flailSwing;
  if (legBL) legBL.rotation = -flailSwing * 0.9;
  if (legBR) legBR.rotation = flailSwing * 0.9;
  if (wingL) wingL.rotation = 0.6 + Math.sin(this.phase * 2.5) * 0.55;
  if (wingR) wingR.rotation = -0.6 - Math.sin(this.phase * 2.5) * 0.55;
},

resetPose(): void {
  resetCreaturePose();
}
```

Đồng thời trong `src/world/person-sprite.ts`:
* Trong nhánh đi bộ mặt đất của `if (this.built.creature)` (dòng 329–395):
  * Khi `this.isPanicking || this.currentPose === 'panic' || this.currentPose === 'panicRun'`, gọi `c.playPanic(delta)` thay vì can thiệp trực tiếp vào `this.built.head.y`!
  * Khi không hoảng loạn (`!this.isPanicking`), gọi `c.playWalk(delta)`.
  * Trong `PersonSprite.resetPose()` và `PersonSprite.setPose()`: Nếu `this.built.creature` tồn tại, gọi `this.built.creature.resetPose()` khi về `'walk'` / `'idle'`, và **TUYỆT ĐỐI KHÔNG** gán `this.built.head.y = -26` hay `0` đè lên `head` của `creature`!

---

### 3.2. Code mẫu `4I-02`: Sửa Vị Trí Gốc Cây Anh Đào Mới Thêm Vào & Vẽ Bồn Cây Viền Đá (`src/world/neu-backdrop.ts` & `src/world/props.ts`)

```typescript
// 1. Trong createCherryBlossomTree(scale = 1) (src/world/props.ts):
// Thêm Bồn Cây Viền Đá Bo Tròn (Stone Planter Curb) ngay dưới gốc cây (y = 0) để gốc cây đứng vững chãi, tự nhiên:
const planterG = new Graphics();
planterG
  .ellipse(0, 2 * scale, 22 * scale, 7 * scale)
  .fill({ color: WORLD_COLORS.strokePlum, alpha: 0.18 });
planterG
  .roundRect(-18 * scale, -4 * scale, 36 * scale, 8 * scale, 4 * scale)
  .fill(WORLD_COLORS.surfaceElevated) // Viền đá màu kem hồng ấm #FFE6DD
  .stroke(inner);
planterG
  .ellipse(0, -4 * scale, 14 * scale, 3.2 * scale)
  .fill(0x7F4F6A); // Lớp đất nâu tím trong bồn cây
c.addChildAt(planterG, 0); // Đặt dưới cùng của container cây

// 2. Trong createToaA2() (src/world/neu-backdrop.ts):
// XÓA BỎ ĐOẠN CODE tạo `campusCherryTree` bên trong `createToaA2()` (vì làm cây bay lơ lửng ngang tầng 4 Tòa A2!).

// 3. Trong buildNEUBackdropLayers() (src/world/neu-backdrop.ts):
// Quy hoạch lại toàn bộ 5 cây anh đào đứng thẳng hàng trên DẢI BỒN CÂY MÉP TRÊN VỈA HÈ (treeLineY = sidewalkTopY - 4),
// bố trí tại các khoảng trống kiến trúc hợp lý, không che cửa Hội trường A, không đè Tòa A2 và không chắn giữa đường đi bộ:
const treeLineY = sidewalkTopY - 4;
const treePositions: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.055, scale: 0.96 }, // Rìa trái cạnh Hội trường A
  { xRatio: 0.235, scale: 1.04 }, // Khoảng trống giữa Hội trường A và Quầy স্ট্যানফোর্ড Phố Vọng
  { xRatio: 0.485, scale: 1.00 }, // Khoảng trống trung tâm phía sau ghế đá
  { xRatio: 0.715, scale: 1.04 }, // Khoảng trống giữa Trạm buýt 207 và Tòa A2
  { xRatio: 0.945, scale: 0.95 }, // Rìa phải cạnh Tòa A2
];

for (const tp of treePositions) {
  const tree = createCherryBlossomTree(tp.scale);
  tree.position.set(Math.round(width * tp.xRatio), treeLineY);
  propsLayer.addChild(tree);
}
```

---

### 3.3. Code mẫu `4I-03`: Thiết Kế Lại Âm Thanh UFO Nghe Đẳng Cấp Sci-Fi Vũ Trụ (`src/audio/sound-effects.ts`)

```typescript
// Trong class SoundEffectsManager (src/audio/sound-effects.ts):
// XÓA BỎ sóng sawtooth/square trầm gây tiếng "đánh rắm"!
// Thay bằng bộ tổng hợp Hòa Âm Pha Lê Vũ Trụ (Crystalline Cosmic Anti-Gravity Synth):

public playUfoHum(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Đệm từ trường Sine tinh khiết (Pure Magnetic Glide: 264Hz -> 528Hz -> 396Hz):
  const padOsc = ctx.createOscillator();
  const padGain = ctx.createGain();
  padOsc.type = 'sine';
  padOsc.frequency.setValueAtTime(264, now);
  padOsc.frequency.exponentialRampToValueAtTime(528, now + 0.35);
  padOsc.frequency.exponentialRampToValueAtTime(396, now + 1.1);

  padGain.gain.setValueAtTime(0.001, now);
  padGain.gain.linearRampToValueAtTime(0.14, now + 0.12);
  padGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

  padOsc.connect(padGain);
  padGain.connect(ctx.destination);
  padOsc.start(now);
  padOsc.stop(now + 1.15);

  // 2. Chuỗi chuông pha lê phi thuyền (Crystalline Saucer Arpeggio Chime — 4 nốt sáng lấp lánh):
  const chimeNotes = [528, 660, 792, 1056]; // C5 - E5 - G5 - C6
  chimeNotes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    const t0 = now + idx * 0.075;
    osc.frequency.setValueAtTime(freq, t0);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.02, t0 + 0.32);

    g.gain.setValueAtTime(0.001, t0);
    g.gain.linearRampToValueAtTime(0.11, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.42);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.44);
  });
}

public startUfoBeamLoop(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  this.stopUfoBeamLoop(0.02);

  const now = ctx.currentTime;
  const masterBeamGain = ctx.createGain();
  masterBeamGain.gain.setValueAtTime(0.001, now);
  masterBeamGain.gain.linearRampToValueAtTime(0.16, now + 0.25);

  // Bộ lọc thông thấp mượt mà tạo hiệu ứng hào quang không gian (Aurora Filter):
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1650, now);
  filter.Q.setValueAtTime(2.5, now);

  // Ba giọng hòa âm Sine & Triangle quãng 5 vũ trụ (396Hz G4 + 594Hz D5 + 792Hz G5 — 0% tiếng rè!):
  const oscRoot = ctx.createOscillator();
  const oscFifth = ctx.createOscillator();
  const oscOctave = ctx.createOscillator();

  oscRoot.type = 'sine';
  oscFifth.type = 'sine';
  oscOctave.type = 'triangle';

  oscRoot.frequency.setValueAtTime(396, now);
  oscFifth.frequency.setValueAtTime(595.5, now); // Detune nhẹ +1.5Hz tạo hiệu ứng Chorus không gian
  oscOctave.frequency.setValueAtTime(792, now);

  // LFO êm ái (3.2Hz) điều biến nhẹ độ sáng của tia sáng:
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(3.2, now);
  lfoGain.gain.setValueAtTime(12, now);
  lfo.connect(lfoGain);
  lfoGain.connect(oscOctave.frequency);

  const gRoot = ctx.createGain();
  const gFifth = ctx.createGain();
  const gOct = ctx.createGain();
  gRoot.gain.setValueAtTime(0.45, now);
  gFifth.gain.setValueAtTime(0.35, now);
  gOct.gain.setValueAtTime(0.20, now);

  oscRoot.connect(gRoot);
  oscFifth.connect(gFifth);
  oscOctave.connect(gOct);
  gRoot.connect(filter);
  gFifth.connect(filter);
  gOct.connect(filter);
  filter.connect(masterBeamGain);
  masterBeamGain.connect(ctx.destination);

  oscRoot.start(now);
  oscFifth.start(now);
  oscOctave.start(now);
  lfo.start(now);

  this.ufoBeamNodes = {
    osc1: oscRoot,
    osc2: oscFifth,
    osc3: oscOctave,
    lfo,
    filter,
    gain: masterBeamGain,
  };
}
```

---

### 3.4. Code mẫu `4I-04`: Sửa Dropdown Danh Sách, Dropdown Giới Tính (Bỏ Khung Thừa) & Thêm Scroll Dọc Cho Dropdown Custom Skin (`src/ui/list-modal.ts` & `src/ui/index.css`)

```css
/* Trong src/ui/index.css: */

/* 1. Xóa khung thừa bên ngoài của Dropdown Danh sách & Dropdown Giới tính trong ListModal: */
.list-select-wrapper,
.member-gender-wrapper,
.custom-dropdown-container {
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin: 0;
  display: inline-flex;
  align-items: center;
  position: relative;
}

/* 2. Menu xổ dọc cho Dropdown Danh sách & Giới tính (Chiều dọc 1 cột chuẩn mực): */
.vertical-dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  min-width: 100%;
  max-height: 220px;
  overflow-y: auto;
  overscroll-behavior: contain;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--color-bg-cream);
  border: 2.5px solid var(--color-stroke-plum);
  border-radius: 16px;
  box-shadow: 0 5px 0 var(--color-stroke-plum);
  z-index: 10050;
}

/* 3. Dropdown Custom Skin (preset-popover): Chiều dọc + Scroll mượt + Không bao giờ tràn khỏi màn hình! */
.preset-popover {
  position: fixed !important;
  width: 220px;
  max-height: 225px !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  overscroll-behavior: contain;
  display: flex !important;
  flex-direction: column !important;
  gap: 6px;
  padding: 10px;
  background: var(--color-bg-cream);
  border: 2.5px solid var(--color-stroke-plum);
  border-radius: 16px;
  box-shadow: 0 5px 0 var(--color-stroke-plum);
  z-index: 10080;
  scrollbar-width: thin;
  scrollbar-color: var(--color-accent-pink) var(--color-surface-card);
}

.preset-popover::-webkit-scrollbar {
  width: 6px;
}
.preset-popover::-webkit-scrollbar-track {
  background: var(--color-surface-card);
  border-radius: 999px;
}
.preset-popover::-webkit-scrollbar-thumb {
  background: var(--color-accent-pink);
  border-radius: 999px;
  border: 1.5px solid var(--color-stroke-plum);
}
```

Trong `src/ui/list-modal.ts`:
* Ở phần render `Danh sách: [Nhóm Bạn Thân (30 người) v]` và phần render ô chọn giới tính `[ Nữ v ]`:
  * **Xóa class `.cartoon-control` (hoặc style border/shadow) trên thẻ `div` bọc ngoài**, chỉ gắn `.cartoon-control` lên đúng nút bấm trigger (`button` hoặc `select`) bên trong để không bao giờ xuất hiện 2 khung lồng nhau như trong `image_adcf41.jpg`!
  * Khi mở menu chọn nhóm danh sách hoặc chọn giới tính, hiển thị các mục xếp theo **1 cột dọc (`flex-direction: column`)**.
* Trong hàm `showPresetPicker(anchorBtn, person)` (`src/ui/list-modal.ts`):
  * Đặt `popover.className = 'preset-popover'`, gắn `document.body.appendChild(popover)` (hoặc trong modal root với `position: fixed`), rồi tính toán vị trí tự động lật lên trên nếu gần mép dưới màn hình:
    ```typescript
    const rect = anchorBtn.getBoundingClientRect();
    const menuMaxH = 225;
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const topPos =
      spaceBelow >= menuMaxH
        ? rect.bottom + 6
        : Math.max(12, rect.top - menuMaxH - 6);
    const leftPos = Math.min(window.innerWidth - 236, Math.max(12, rect.left));
    popover.style.top = `${topPos}px`;
    popover.style.left = `${leftPos}px`;
    ```

---

### 3.5. Code mẫu `4I-05`: Hoàn Thiện Tính Năng Custom Nhân Vật Bằng Ảnh Bất Kỳ — Xóa Lỗi Khung Trắng & Tạo Động Tác Riêng (`src/core/db.ts`, `src/world/character-builder.ts`, `src/world/person-sprite.ts`)

#### A. Chuẩn hóa mọi ảnh bất kỳ không giới hạn cấu trúc (`src/core/db.ts` & `src/ui/list-modal.ts`):
* Nhận bất kỳ file ảnh nào (`image/*`). Khi người dùng chọn ảnh, tự động đọc qua `HTMLImageElement`, vẽ vào một `HTMLCanvasElement` kích thước chuẩn `128×128` theo chế độ **Center-Cover thông minh** (nếu ảnh gần vuông thì cover tràn khung bo tròn, nếu ảnh dọc/ngang lệch lớn thì fit gọn đẹp), xuất ra `dataUrl` (`image/png`), lưu vào cả `person.avatarDataUrl` trong Store lẫn IndexedDB để hiển thị tức thì trên phố!

#### B. Sửa dứt điểm lỗi "chỉ hiện 1 khung trắng" trong PixiJS v8 (`src/world/character-builder.ts`):

```typescript
// Trong src/world/character-builder.ts:
export interface CustomImageRig {
  container: Container;
  cardContainer: Container;
  leftFoot: Graphics;
  rightFoot: Graphics;
  sweatDrop: Graphics;
  phase: number;
  playWalk(delta: number): void;
  playPanic(delta: number): void;
  playFlail(delta: number): void;
  playDangle(delta: number): void;
  resetPose(): void;
}

export function buildCustomImageRig(dataUrl: string): CustomImageRig {
  const container = new Container();
  container.sortableChildren = true;

  // 1. Hai bàn chân Chibi nhỏ xinh dưới đáy khung ảnh (giúp sticker đi bộ lạch bạch cực đáng yêu!):
  const leftFoot = new Graphics();
  leftFoot
    .roundRect(-5.5, 0, 11, 7.5, 3.8)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 2.2 });
  leftFoot.position.set(-10, 38);
  leftFoot.zIndex = 10;

  const rightFoot = new Graphics();
  rightFoot
    .roundRect(-5.5, 0, 11, 7.5, 3.8)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 2.2 });
  rightFoot.position.set(10, 38);
  rightFoot.zIndex = 10;

  // 2. Khung Sticker Ảnh Chibi (cardContainer đặt tâm tại (0, 10), kích thước chuẩn 56x56 px):
  const cardContainer = new Container();
  cardContainer.position.set(0, 10);
  cardContainer.zIndex = 20;

  const boxSize = 56;
  const half = boxSize / 2; // 28
  const cornerR = 14;

  // Nền viền trắng kem Sticker (#FFF7F2) + Viền ngoài mận chín (#6B3A5B):
  const borderBg = new Graphics();
  borderBg
    .roundRect(-half - 3.5, -half - 3.5, boxSize + 7, boxSize + 7, cornerR + 2.5)
    .fill({ color: 0xFFF7F2 })
    .stroke({ color: 0x6B3A5B, width: 3.0, join: 'round' });
  cardContainer.addChild(borderBg);

  // Mask bo góc cho bức ảnh bên trong:
  const maskGfx = new Graphics();
  maskGfx.roundRect(-half, -half, boxSize, boxSize, cornerR).fill({ color: 0xffffff });
  cardContainer.addChild(maskGfx);

  // Sprite chứa ảnh của người dùng:
  const photoSprite = new Sprite(Texture.EMPTY);
  photoSprite.anchor.set(0.5, 0.5);
  photoSprite.width = boxSize;
  photoSprite.height = boxSize;
  photoSprite.mask = maskGfx;
  cardContainer.addChild(photoSprite);

  // Viền trong sắc nét ôm sát mép ảnh:
  const innerRim = new Graphics();
  innerRim
    .roundRect(-half, -half, boxSize, boxSize, cornerR)
    .stroke({ color: 0x6B3A5B, width: 2.0 });
  cardContainer.addChild(innerRim);

  // Giọt mồ hôi hoạt hình (chỉ bật khi chạy hoảng loạn hoặc vùng vẫy):
  const sweatDrop = new Graphics();
  sweatDrop
    .moveTo(0, -6)
    .quadraticCurveTo(5, 1, 0, 6)
    .quadraticCurveTo(-5, 1, 0, -6)
    .closePath()
    .fill({ color: 0x98E4D6 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });
  sweatDrop.position.set(half + 7, -half + 6);
  sweatDrop.visible = false;
  cardContainer.addChild(sweatDrop);

  // [4I-05 PIXI V8 FIX]: Nạp HTMLImageElement bất đồng bộ và tạo ImageSource/Texture chuẩn PixiJS v8!
  if (typeof Image !== 'undefined' && dataUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const applyLoadedImage = () => {
      try {
        const tex = Texture.from(img);
        tex.source.Update?.();
        photoSprite.texture = tex;
        // Center-cover giữ nguyên tỷ lệ khung hình ảnh gốc không bị méo:
        const iw = img.naturalWidth || img.width || boxSize;
        const ih = img.naturalHeight || img.height || boxSize;
        const scale = Math.max(boxSize / iw, boxSize / ih);
        photoSprite.scale.set(scale, scale);
      } catch {
        // fallback headless
      }
    };
    img.onload = applyLoadedImage;
    img.src = dataUrl;
    if (img.complete && img.naturalWidth > 0) {
      applyLoadedImage();
    }
  }

  container.addChild(leftFoot, rightFoot, cardContainer);

  const rig: CustomImageRig = {
    container,
    cardContainer,
    leftFoot,
    rightFoot,
    sweatDrop,
    phase: Math.random() * Math.PI * 2,

    // 1. Động tác Đi bộ: Nhún nhảy đàn hồi (Jelly Bounce) + Lắc lư + 2 chân bước lạch bạch:
    playWalk(delta: number): void {
      this.phase += delta * 0.20;
      const bounce = Math.abs(Math.sin(this.phase)) * 6.5;
      const squash = Math.cos(this.phase * 2) * 0.07;

      cardContainer.position.set(0, 10 - bounce);
      cardContainer.rotation = Math.sin(this.phase) * 0.11;
      cardContainer.scale.set(1 + squash, 1 - squash);

      leftFoot.position.set(-10, 38 - Math.max(0, Math.sin(this.phase)) * 5);
      rightFoot.position.set(10, 38 - Math.max(0, -Math.sin(this.phase)) * 5);
      leftFoot.rotation = Math.sin(this.phase) * 0.22;
      rightFoot.rotation = -Math.sin(this.phase) * 0.22;
      sweatDrop.visible = false;
    },

    // 2. Động tác Hoảng loạn: Nhảy dựng cao tần + Lắc mạnh + Toát mồ hôi:
    playPanic(delta: number): void {
      this.phase += delta * 0.46;
      const highHop = Math.abs(Math.sin(this.phase)) * 11.5;
      const stretch = Math.sin(this.phase * 2) * 0.12;

      cardContainer.position.set(Math.sin(this.phase * 2) * 2.0, 8 - highHop);
      cardContainer.rotation = Math.sin(this.phase * 1.5) * 0.24;
      cardContainer.scale.set(1 - stretch * 0.7, 1 + stretch);

      leftFoot.position.set(-11, 36 - Math.abs(Math.sin(this.phase * 1.5)) * 8);
      rightFoot.position.set(11, 36 - Math.abs(Math.cos(this.phase * 1.5)) * 8);
      leftFoot.rotation = Math.sin(this.phase * 2) * 0.45;
      rightFoot.rotation = -Math.sin(this.phase * 2) * 0.45;
      sweatDrop.visible = true;
      sweatDrop.y = -half + 6 + Math.sin(this.phase * 2) * 3;
    },

    // 3. Động tác Vùng vẫy khi bị bắt / bị hút / bơi trong Sóng Thần:
    playFlail(delta: number): void {
      this.phase += delta * 0.52;
      cardContainer.position.set(
        Math.sin(this.phase * 2.2) * 3.0,
        10 + Math.cos(this.phase * 2.0) * 3.5
      );
      cardContainer.rotation = Math.sin(this.phase * 1.8) * 0.34;
      const jelly = Math.sin(this.phase * 2.6) * 0.13;
      cardContainer.scale.set(1 + jelly, 1 - jelly);

      leftFoot.position.set(-12, 37 + Math.sin(this.phase * 2.5) * 4);
      rightFoot.position.set(12, 37 - Math.sin(this.phase * 2.5) * 4);
      leftFoot.rotation = 0.35 + Math.sin(this.phase * 2.5) * 0.5;
      rightFoot.rotation = -0.35 - Math.sin(this.phase * 2.5) * 0.5;
      sweatDrop.visible = true;
    },

    // 4. Động tác Treo lơ lửng dưới Càng Gắp Hư Không:
    playDangle(delta: number): void {
      this.phase += delta * 0.25;
      cardContainer.position.set(0, 12);
      cardContainer.rotation = Math.sin(this.phase) * 0.14;
      cardContainer.scale.set(0.95, 1.06);
      leftFoot.position.set(-8, 41);
      rightFoot.position.set(8, 41);
      leftFoot.rotation = 0.2 + Math.sin(this.phase * 2) * 0.18;
      rightFoot.rotation = -0.2 - Math.sin(this.phase * 2) * 0.18;
      sweatDrop.visible = true;
    },

    resetPose(): void {
      cardContainer.position.set(0, 10);
      cardContainer.rotation = 0;
      cardContainer.scale.set(1, 1);
      leftFoot.position.set(-10, 38);
      rightFoot.position.set(10, 38);
      leftFoot.rotation = 0;
      rightFoot.rotation = 0;
      sweatDrop.visible = false;
    },
  };

  return rig;
}
```

---

### 3.6. Code mẫu `4I-06`: Đại Cảnh Mode Cụ Chó Chuẩn Vibe Sư Phụ Oogway (*Kung Fu Panda*) — Cụ Chó Ở Giữa Màn Hình, Chia Đều Đội Hình Bệ Hoa, Tỏa Aura + Hoa Xoáy Nhỏ Mờ Ảo Rồi Cùng Bay Lên Trời (`src/modes/aura-dog/index.ts`)

```typescript
// Trong src/modes/aura-dog/index.ts:
/**
 * 4I-06: Vẽ Hào Quang Linh Khí Oogway & Lốc Xoáy Hoa Đào Nhỏ Mờ Ảo quanh từng người được chọn
 * (Vibe Sư phụ Oogway đắc đạo dưới gốc đào tiên trong Kung Fu Panda)
 */
export function drawVictimOogwayAuraAndMiniPetals(
  gfx: Graphics,
  cx: number,
  footY: number,
  elapsed: number,
  idx: number,
  auraProgress: number // 0 -> 1 khi kích hoạt Aura
): void {
  if (auraProgress <= 0.01) return;
  const bodyCenterY = footY - 26;
  const pulse = 1 + Math.sin(elapsed * 4.5 + idx) * 0.06;

  // 1. Vầng hào quang linh khí mờ ảo sau lưng nhân vật (Oogway Soft Chi Glow — alpha thấp tinh tế):
  gfx.ellipse(cx, bodyCenterY, 30 * pulse * auraProgress, 44 * pulse * auraProgress)
    .fill({ color: 0xFFE082, alpha: 0.18 * auraProgress });
  gfx.ellipse(cx, bodyCenterY, 24 * pulse * auraProgress, 36 * pulse * auraProgress)
    .fill({ color: 0xFF8FAB, alpha: 0.22 * auraProgress })
    .stroke({ color: 0xFFE082, width: 1.8, alpha: 0.55 * auraProgress });

  // 2. Vòng sóng linh khí nhỏ dưới bệ hoa:
  const ringR = (28 + ((elapsed * 24 + idx * 9) % 18)) * auraProgress;
  gfx.ellipse(cx, footY + 4, ringR, ringR * 0.32)
    .stroke({ color: 0xFFC2D1, width: 1.6, alpha: 0.45 * auraProgress });

  // 3. 12 Cánh Hoa Đào Nhỏ Xinh, Mờ Ảo (alpha = 0.28..0.50) xoáy tròn nhẹ nhàng quanh nhân vật:
  const petalColors = [0xFFE5EC, 0xFFC2D1, 0xFFB3C6, 0xFF8FAB, 0xFFE082];
  for (let p = 0; p < 12; p++) {
    const cycle = (elapsed * 0.65 + p / 12 + idx * 0.13) % 1; // 0 (dưới chân) -> 1 (trên đầu)
    const angle = elapsed * 3.4 + p * ((Math.PI * 2) / 12) + cycle * 2.2;
    const spiralRadius = (26 - cycle * 8 + Math.sin(elapsed * 3 + p) * 4) * auraProgress;

    const px = cx + Math.cos(angle) * spiralRadius;
    const py = footY + 6 - cycle * 68 + Math.sin(angle * 2) * 3;
    const fadeEdge = Math.sin(cycle * Math.PI); // Mờ dần ở đáy và đỉnh, rõ nhẹ ở giữa
    const alpha = (0.24 + 0.26 * fadeEdge) * auraProgress;
    const color = petalColors[p % petalColors.length]!;

    // Vẽ cánh hoa đào nhỏ 4.5x2.6px xoay theo chiều gió xoắn ốc:
    const ca = Math.cos(angle * 0.7);
    const sa = Math.sin(angle * 0.7);
    gfx.moveTo(px - ca * 3.2, py - sa * 3.2)
      .quadraticCurveTo(px - sa * 2.2, py + ca * 2.2, px + ca * 3.2, py + sa * 3.2)
      .quadraticCurveTo(px + sa * 2.2, py - ca * 2.2, px - ca * 3.2, py - sa * 3.2)
      .closePath()
      .fill({ color, alpha });
  }
}

/**
 * Tính toán vị trí Đội Hình Chia Đều & Căn Chỉnh cho N người được chọn
 * để Cụ Chó đứng ở chính giữa phía trên (960, 235) KHÔNG BAO GIỜ che mất bất kỳ nhân vật nào!
 */
export function computeAuraDogFormationSlots(
  count: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): Array<{ targetX: number; targetY: number }> {
  const centerX = (stageBounds.xMin + stageBounds.xMax) * 0.5; // 960
  const safeLeft = stageBounds.xMin + 210;
  const safeRight = stageBounds.xMax - 210;
  const usableW = safeRight - safeLeft; // 1500px

  const maxCols = 6;
  const slots: Array<{ targetX: number; targetY: number }> = [];

  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / maxCols);
    const col = i % maxCols;
    const itemsInRow = Math.min(maxCols, count - row * maxCols);

    const spacingX = itemsInRow <= 1 ? 0 : Math.min(260, usableW / (itemsInRow - 1));
    const rowW = spacingX * (itemsInRow - 1);
    const startX = centerX - rowW * 0.5;

    const targetX = itemsInRow === 1 ? centerX : startX + col * spacingX;
    // Đội hình xếp hình vòng cung nhẹ ở y = 475..540 (thấp hơn Cụ Chó ở y = 235 tới 240px -> 0 bao giờ bị che!):
    const archOffset = Math.abs(targetX - centerX) * 0.035;
    const targetY = 475 + row * 105 + archOffset;
    slots.push({ targetX, targetY });
  }

  return slots;
}
```

**Kịch bản 4 Pha trong `AuraDogMode.run()` (`src/modes/aura-dog/index.ts`)**:
1. **Pha 1 (`1050ms` — Cụ Chó Giáng Lâm Chính Giữa Màn Hình)**:
   * Cụ Chó cưỡi Đài Vân Vũ Hoàng Gia bay từ trên cao xuống tọa độ chính giữa **`(centerX = 960, dogHoverY = 235)`** (cao hơn hẳn đội hình người bên dưới để không che khuất ai!).
2. **Pha 2 (`1150ms` — Hiện Bệ Hoa Đào & Chia Đều Căn Chỉnh Đội Hình)**:
   * Cụ Chó gõ trượng gỗ đào phát 3 vòng sóng âm vàng kim.
   * Những người được chọn (`chosen[i]`) hiện **Bệ Hoa / Đệm Mây Tiên** dưới chân, bật `showWinnerNamePill`, và **trượt mượt mà (`easeOutCubic`) từ vị trí cũ trên phố về đúng tọa độ `formationSlots[i]` (`targetX, targetY`)** chia đều đối xứng ngang màn hình!
3. **Pha 3 (`1550ms` — Tỏa Hào Quang Linh Khí & Hoa Đào Xoáy Nhỏ Mờ Ảo Quanh Từng Người)**:
   * Khi cả đội hình đã căn chỉnh ngay ngắn trên bệ hoa: kích hoạt `drawVictimOogwayAuraAndMiniPetals()` (`auraProgress` tăng từ `0 -> 1`).
   * Mỗi người được chọn tỏa ra vầng hào quang linh khí vàng-hồng dịu nhẹ và **12 cánh hoa đào nhỏ mờ ảo xoay vòng xoắn ốc quanh người** đúng chất Sư phụ Oogway trong *Kung Fu Panda*!
4. **Pha 4 (`1400ms` — Cùng Cụ Chó Cưỡi Mây Hoa Đào Bay Vút Lên Trời)**:
   * Cụ Chó vung nhẹ trượng gỗ đào dẫn đầu: **Cả Cụ Chó lẫn toàn bộ các nhân vật được chọn (cùng bệ hoa và vòng xoáy hoa đào quanh người) đồng loạt bay vút từ dưới lên bầu trời (`y` bay mượt theo hàm gia tốc `easeInBack/easeInCubic` lên tới `y = -180` phía trên đỉnh màn hình)**, để lại vệt hoa đào và hạt linh quang vàng bay theo!

---

### 3.7. Code mẫu `4I-07`: Thiết Kế Cổng Dịch Chuyển Hư Không — *The Void Rift* (*League of Legends*) Cho Chế Độ Máy Gắp (`src/modes/claw/portal-claw-actor.ts` & `src/modes/claw/index.ts`)

Lấy cảm hứng trực tiếp từ tạo hình **Vết Rách Hư Không (*The Void* trong *League of Legends* — Malzahar / Bel'Veth / Sứ Giả Khe Nứt)**:

```typescript
// Trong src/modes/claw/portal-claw-actor.ts (hoặc src/modes/claw/index.ts):
/**
 * 4I-07: Cổng Dịch Chuyển Hư Không — "THE VOID RIFT" (Cảm hứng League of Legends)
 * - Vết rách không gian đa giác 12 đỉnh răng cưa sống động (Jagged Dimensional Rift)
 * - Quầng sương mù Hư Không (Void Nebula Distortion) + Xoáy Vực Thẳm (Abyssal Spiral)
 * - Nhãn Hư Không (Eye of the Void) ở tâm cổng + 8 Mảnh Vỡ Tinh Thể & Ấn Ký Hư Không trôi nổi
 * - 6 Xúc Tu Sét Hư Không (Void Lightning Tendrils) phóng điện quanh mép vết rách
 */
export function drawLeagueOfLegendsVoidPortal(
  gfx: Graphics,
  cx: number,
  cy: number,
  openProgress: number, // 0 -> 1
  elapsed: number,
  seed: number
): void {
  if (openProgress <= 0.01) return;

  // Pha đầu (0 -> 0.22): Vết nứt Hư Không rạch toạc không gian (Void Dimensional Slash)
  if (openProgress < 0.22) {
    const p = openProgress / 0.22;
    const len = 88 * p;
    gfx.moveTo(cx - len, cy - 8)
      .lineTo(cx - len * 0.45, cy + 9)
      .lineTo(cx, cy - 7)
      .lineTo(cx + len * 0.45, cy + 8)
      .lineTo(cx + len, cy - 4)
      .stroke({ color: 0xD8B4E2, width: 6 * p, cap: 'round' });
    gfx.moveTo(cx - len, cy - 8)
      .lineTo(cx + len, cy - 4)
      .stroke({ color: 0xF72585, width: 3 * p, cap: 'round' });
    return;
  }

  const scale = Math.min(1, (openProgress - 0.18) / 0.68);
  const rx = 74 * scale;
  const ry = 27 * scale;

  // 1. Quầng Sương Mù & Sóng Biến Dạng Trọng Lực Hư Không (Void Nebula & Distortion Ripples):
  const pulse = 1 + Math.sin(elapsed * 5 + seed) * 0.06;
  gfx.ellipse(cx, cy, rx * 1.38 * pulse, ry * 1.48 * pulse)
    .fill({ color: 0x562B46, alpha: 0.28 });
  gfx.ellipse(cx, cy, rx * 1.22 * pulse, ry * 1.30 * pulse)
    .fill({ color: 0xF72585, alpha: 0.22 })
    .stroke({ color: 0xD8B4E2, width: 2.0, alpha: 0.65 });

  // 2. Vành Vết Rách Hư Không Đa Giác 12 Đỉnh Góc Cạnh (Jagged Void Rift Carapace Rim):
  const numSpikes = 12;
  for (let i = 0; i <= numSpikes; i++) {
    const a = (i / numSpikes) * Math.PI * 2 + elapsed * 0.8;
    const spikeWave = i % 2 === 0 ? 1.14 + Math.sin(elapsed * 6 + i) * 0.06 : 0.88;
    const px = cx + Math.cos(a) * rx * spikeWave;
    const py = cy + Math.sin(a) * ry * spikeWave;
    if (i === 0) gfx.moveTo(px, py);
    else gfx.lineTo(px, py);
  }
  gfx.closePath()
    .fill({ color: 0x562B46 }) // Lõi vực thẳm tím mận đen sâu thẳm
    .stroke({ color: 0xF72585, width: 3.2, join: 'round' });

  // 3. Vòng Xoáy Vực Thẳm Hư Không Bên Trong (Inner Abyssal Vortex Rings):
  const innerSpin = elapsed * 4.5 + seed;
  for (let ring = 1; ring <= 2; ring++) {
    const factor = ring === 1 ? 0.72 : 0.46;
    gfx.ellipse(cx, cy, rx * factor, ry * factor)
      .stroke({
        color: ring === 1 ? 0xD8B4E2 : 0x98E4D6,
        width: 2.2,
        alpha: 0.85,
      });
  }

  // 4. Nhãn Hư Không Ở Tâm Cổng (The Eye of the Void Core):
  const eyePulse = 0.85 + Math.sin(elapsed * 8 + seed) * 0.15;
  gfx.moveTo(cx - 18 * scale, cy)
    .quadraticCurveTo(cx, cy - 10 * scale * eyePulse, cx + 18 * scale, cy)
    .quadraticCurveTo(cx, cy + 10 * scale * eyePulse, cx - 18 * scale, cy)
    .closePath()
    .fill({ color: 0xF72585, alpha: 0.9 })
    .stroke({ color: 0xFFE082, width: 1.8 });
  gfx.circle(cx, cy, 4.2 * scale)
    .fill({ color: 0xFFF7F2 });

  // 5. 6 Xúc Tu Sét Năng Lượng Hư Không (Void Arcane Lightning Tendrils) vươn quanh mép cổng:
  for (let t = 0; t < 6; t++) {
    const baseAngle = (t * Math.PI) / 3 - elapsed * 2.2 + seed;
    const x1 = cx + Math.cos(baseAngle) * rx * 0.85;
    const y1 = cy + Math.sin(baseAngle) * ry * 0.85;
    const midAngle = baseAngle + Math.sin(elapsed * 10 + t) * 0.28;
    const x2 = cx + Math.cos(midAngle) * rx * 1.18;
    const y2 = cy + Math.sin(midAngle) * ry * 1.22;
    const tipAngle = baseAngle - Math.cos(elapsed * 12 + t) * 0.22;
    const x3 = cx + Math.cos(tipAngle) * rx * 1.42;
    const y3 = cy + Math.sin(tipAngle) * ry * 1.48;

    gfx.moveTo(x1, y1)
      .quadraticCurveTo(x2, y2, x3, y3)
      .stroke({
        color: t % 2 === 0 ? 0xF72585 : 0xD8B4E2,
        width: 2.4,
        alpha: 0.8,
        cap: 'round',
      });
  }

  // 6. 10 Mảnh Vỡ Tinh Thể Hư Không (Floating Void Crystal Shards) bị hút xoắn ốc vào vết rách:
  for (let k = 0; k < 10; k++) {
    const cycle = (elapsed * 1.35 + k / 10 + seed * 0.1) % 1;
    const dist = 1.55 * (1 - cycle * 0.82);
    const a = elapsed * 3.8 + k * ((Math.PI * 2) / 10) + (1 - dist) * 2.5;
    const sx = cx + Math.cos(a) * rx * dist;
    const sy = cy + Math.sin(a) * ry * dist;
    const sz = Math.max(2.2, 5.2 * (1 - cycle * 0.5) * scale);

    // Vẽ mảnh tinh thể hình thoi sắc cạnh (Void Diamond Shard):
    gfx.moveTo(sx, sy - sz)
      .lineTo(sx + sz * 0.65, sy)
      .lineTo(sx, sy + sz)
      .lineTo(sx - sz * 0.65, sy)
      .closePath()
      .fill({ color: k % 3 === 0 ? 0xF72585 : k % 3 === 1 ? 0xD8B4E2 : 0x98E4D6, alpha: 0.9 })
      .stroke({ color: 0x6B3A5B, width: 1.4 });
  }
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4I.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.I — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4I.md` | Đặc tả gốc: `docs/phases/PHASE_4I_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4I-01** | Sửa dứt điểm lỗi Nhân vật Skin Thú Custom (Gà, Bò, Mèo, Vịt, Thỏ, Gấu, Cún) bị kéo đầu về giữa thân trong và sau khi chạy hoảng loạn (`baseHeadX`, `baseHeadY` bất biến) | `animate`, `review-animations` | [ ] | `creatures.ts`, `person-sprite.ts` | 100% thú custom giữ nguyên vị trí đầu chuẩn trên cổ cả trước, trong và sau khi hoảng loạn |
| **4I-02** | Xóa gốc cây bay lơ lửng trên Tòa A2; quy hoạch lại hàng cây anh đào thẳng hàng trên dải bồn cây mép trên vỉa hè kèm vẽ Bồn Cây Viền Đá (`Planter Curb Ring`) | `design-taste-frontend`, `impeccable` | [ ] | `neu-backdrop.ts`, `props.ts` | Cây anh đào đứng đúng bồn cây trên vỉa hè, 0 còn cây bay trên tường hay chắn giữa đường |
| **4I-03** | Thiết kế lại toàn bộ Âm thanh UFO (`playUfoHum`, `startUfoBeamLoop`, `playLaserBeam`, `playPopVacuum`) bằng Hòa âm Pha lê Vũ trụ (`sine`/`triangle` quãng 5), xóa sạch tiếng rè trầm | `improve-animations` | [ ] | `sound-effects.ts` | Âm thanh UFO trong trẻo, huyền ảo, chuẩn Sci-Fi đẳng cấp |
| **4I-04** | Sửa Modal Quản Lý Danh Sách: xóa khung viền thừa ở Dropdown Danh sách & Giới tính; chuyển Dropdown thành chiều dọc & thêm Scroll dọc + tự lật lên (`flip-up`) cho Dropdown Custom Skin | `emil-design-eng`, `impeccable`, `break-ui` | [ ] | `list-modal.ts`, `index.css` | 1 khung duy nhất; Custom Skin cuộn dọc mượt, chọn ở cuối màn hình vẫn thấy đủ 100% |
| **4I-05** | Hoàn thiện Custom Nhân vật bằng Ảnh: nhận mọi loại ảnh bất kỳ, sửa lỗi khung trắng trong PixiJS v8 (`HTMLImageElement` async load) & tạo bộ động tác riêng (đi nhún nhảy, hoảng loạn, vùng vẫy) | `animate`, `impeccable` | [ ] | `db.ts`, `list-modal.ts`, `character-builder.ts`, `person-sprite.ts` | Thêm bất kỳ ảnh nào cũng hiện rõ nét ngay lập tức và có động tác nhún/hoảng loạn/vùng vẫy riêng |
| **4I-06** | Nâng cấp Đại Cảnh Mode Cụ Chó (`aura-dog`) chuẩn Vibe Sư Phụ Oogway (*Kung Fu Panda*): Cụ Chó vào giữa màn hình không che người, căn chỉnh đội hình bệ hoa, tỏa Aura + hoa đào xoáy nhỏ mờ ảo rồi cùng bay lên trời | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `modes/aura-dog/index.ts`, `aura-dog-actor.ts` | Cụ Chó ở giữa không che người; đội hình bệ hoa đều đẹp, tỏa Aura hoa xoáy Oogway rồi cùng bay lên trời |
| **4I-07** | Thiết kế lại Cổng Dịch Chuyển Chế độ Máy Gắp (`claw`) theo phong cách Hư Không (*The Void* — *League of Legends*): vết rách đa giác 12 đỉnh, Nhãn Hư Không, tinh thể & xúc tu sét | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `modes/claw/portal-claw-actor.ts`, `modes/claw/index.ts` | Cổng Hư Không huyền ảo, sắc nét, đậm chất *The Void* (Liên Minh Huyền Thoại) |
| **4I-08** | Viết bộ Unit Test kiểm định toàn diện Phase 4.I (`test/phase4i-features-and-fixes.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4i-features-and-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
