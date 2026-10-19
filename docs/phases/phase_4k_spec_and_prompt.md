# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.K MASTER (12 HẠNG MỤC: HỆ THỐNG NHẠC NỀN BGM FADE-IN, ĐÀI BIỂU TƯỢNG & CHẾ ĐỘ LỚP "TOKT" TOÁN KINH TẾ NEU, CHỮ "O" BỊ UFO HÚT & RƠI NỨT ĐẤT, QUẦN ĐÙI CHẤM BI ĐỒNG BỘ MÀU CHO CẢ NAM & NỮ, SKIN ẢNH TRÀN VIỀN 100%, LOGIC LAYER CÂY XA/GẦN, THIẾT KẾ LẠI BỒ NÔNG CUTE ĐÚNG LAYER, SỬA LAYER CUỐNG CHÂN ĐỘNG VẬT + EASTER EGG PHIM/GAME, SỬA AURA CỤ CHÓ & QUANG HỌC TIA SÁNG UFO)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4K_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4K.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4K.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.K MASTER (12 HẠNG MỤC HỢP NHẤT: BGM FADE-IN, CHẾ ĐỘ & ĐÀI KỶ NIỆM LỚP TOKT - TOÁN KINH TẾ NEU, UFO HÚT CHỮ "O" RƠI NỨT ĐẤT, XÓA ĐỐM SAO KẸT Ở NGƯỜI ĐẦU TIÊN, QUẦN ĐÙI CHẤM BI ĐỒNG BỘ MÀU CHO CẢ NAM & NỮ, CÂY BÊN KIA ĐƯỜNG + CÂY VỈA HÈ CHO GÀ CHIM TỤ LẠI, SKIN ẢNH TRÀN VIỀN 100%, SFX UFO TỪ LÚC GIÓ NỔI & ÂM THANH HÚT CỰC QUANG, THIẾT KẾ LẠI BỒ NÔNG CUTE ĐÚNG LAYER, SỬA LAYER CUỐNG CHÂN ĐỘNG VẬT + EASTER EGG & SỬA TIA SÁNG UFO QUA KHE CỬA ĐÓNG MỞ — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4K_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4K.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4K.md` với bảng 12 hạng mục (`4K-01` đến `4K-12`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4K_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4K.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4K_SPEC_AND_PROMPT.md` cho cả 12 hạng mục:**
>    * **`4K-01` (`src/audio/bgm-tracks.ts`, `src/audio/bgm-manager.ts`, `src/core/types.ts`, `src/core/config.ts`, `src/ui/settings-modal.ts`, `src/main.ts` — Hệ thống Nhạc Nền BGM dễ chỉnh sửa, tự động Fade-In khi vào web, chọn bài, thêm bài & tắt/bật nhạc nền):**
>      + Tạo `src/audio/bgm-tracks.ts` có `DEFAULT_BGM_TRACK_ID` và mảng `BGM_TRACKS` dễ chỉnh sửa, kèm comment hướng dẫn chi tiết cách gắn file `.mp3` trong `public/audio/bgm/`.
>      + Tạo `src/audio/bgm-manager.ts` hỗ trợ phát cả file `.mp3/.ogg/.wav` lẫn bộ tổng hợp giai điệu WebAudio Synth tích hợp sẵn (`neu-lofi`, `tokt-upbeat`, `sakura-musicbox`), tự động **Fade-In mượt mà (`2500ms`)** ngay khi vào web (kèm auto-unlock ở tương tác đầu tiên nếu trình duyệt chặn autoplay).
>      + Bổ sung `bgmOn: boolean`, `bgmVolume: number`, `bgmTrackId: string` vào `AppConfig` và thêm cụm điều khiển Nhạc nền (Bật/Tắt nhạc nền, Chọn bài nhạc, Thanh trượt âm lượng, Nút `"+ Thêm nhạc từ máy"`) vào `SettingsModal`.
>
>    * **`4K-02` (`src/world/tokt-monument.ts`, `src/world/neu-backdrop.ts`, `src/core/types.ts`, `src/core/config.ts`, `src/ui/settings-modal.ts`, `src/ui/overlay.ts` — Khối Biểu Tượng Chữ Ký `"T O K T"` Tri Ân Lớp & Ngành Toán Kinh Tế NEU ở chính giữa Background + Tùy chọn Chế độ TOKT):**
>      + Thêm `toktMode: boolean` vào `AppConfig` và thêm nút bật/tắt **"🎓 Chế độ TOKT (Toán Kinh Tế)"** trong cả `SettingsModal` lẫn menu `Debug` trên Top Bar.
>      + Tạo `TOKTSignatureMonument` (`src/world/tokt-monument.ts`) đặt ở **chính giữa Background** (`x = width * 0.5 = 960`, `y = roadTopY - 4`, giữa Hội trường A và Tòa A2 NEU): có bệ đá khắc `"♥ TOÁN KINH TẾ • NEU ♥"`, đồ thị Cung - Cầu ($S-D$), đường phân phối chuẩn Gauss, khối chữ 3D `T - O - K - T` (trong đó chữ `O` là `letterOContainer` độc lập đính Trái Tim & ký hiệu Vô Cực $\infty$), cùng các ký hiệu Toán Kinh Tế ($\int, \sum, \pi, \infty, \sigma, \nabla, \beta$) bay lơ lửng xung quanh. Chỉ hiển thị đài kỷ niệm này khi `config.toktMode === true`.
>
>    * **`4K-03` (`src/modes/ufo/index.ts`, `src/modes/ufo/beam.ts`, `src/world/tokt-monument.ts`, `src/world/scene.ts` — Sửa dứt điểm lỗi Đốm Sao đứng im tại người đầu tiên [Ảnh 1 `image_c97abf.jpg`] + Hiệu ứng Chế độ TOKT trong Mode UFO: Bụi Ký hiệu Toán học & Chữ `"O"` bị hút lên trời rồi rơi Nứt Đất khi UFO rời đi):**
>      + **Xóa đốm sao bị kẹt ở người đầu tiên (`image_c97abf.jpg` góc phải dưới `x ≈ 1470, y ≈ 740`)**: Kiểm tra trong `src/modes/ufo/index.ts` và `src/modes/ufo/beam.ts`, tìm cụm hạt ngôi sao cũ (`VictimHighlightManager` / `sparkleParticles` / `starCluster`) đang bị vẽ đứng im tại tọa độ ban đầu của `chosenSprites[0]` và **XÓA BỎ HOÀN TOÀN** (hoặc gộp 100% vào hiệu ứng đi theo từng người `chosenSprites[0..N-1]` về tận cửa hầm UFO!).
>      + Đảm bảo không xung đột với `toktMode`:
>        - Khi `!config.toktMode` (Chế độ thường): Mỗi người được chọn có vòng xoáy lượng tử *Rick and Morty* + 6 quả cầu năng lượng bay theo người đó từ mặt đất lên tận cửa hầm tàu UFO.
>        - Khi `config.toktMode === true` (Chế độ TOKT): Các hạt bay quanh người được chọn và bay trong phễu tia hút biến thành **các ký hiệu Toán Kinh Tế nhỏ (`π, ∑, ∞, Δ, ∫, σ, β`)** bay theo người đó lên tàu! Đồng thời **chữ `O` (`letterOContainer`) của khối `TOKT` ở background bị hút bay vút lên trời**, đến khi UFO đóng cửa rời đi thì **chữ `O` rơi thẳng từ trên trời xuống đập mạnh về lại vị trí cũ**, phát âm thanh va chạm trầm, **rung chấn màn hình (`stage.camera.shake`)** và vẽ **vết nứt mặt đất zíc-zắc + khói bụi (`triggerGroundImpactCracks`)**!
>
>    * **`4K-04` (`src/world/character-builder.ts`, `src/world/person-sprite.ts` — Thêm Quần Đùi Chấm Bi cho cả Con Gái [Ảnh 1], giảm kích thước chấm bi nhỏ vừa mắt & ĐỒNG BỘ MÀU CHẤM BI TRONG CÙNG 1 QUẦN [Mỗi người 1 màu khác nhau, nhưng trong 1 quần các chấm phải cùng màu]):**
>      + **Nguyên nhân từ Ảnh 1 (`image_c97abf.jpg`)**: Các bạn Nữ đang chỉ mặc quần bảo hộ trơn màu hồng nhạt không có chấm bi; còn quần đùi của Nam thì các chấm bi hơi to (`r = 2.25px`) và lại pha tạp nhiều màu lộn xộn trong cùng 1 chiếc quần!
>      + **Cách sửa bắt buộc**:
>        1. **Cả Nam VÀ Nữ đều mặc Quần Đùi Chấm Bi khi bị UFO hút bay quần/váy ngoài**: Cập nhật cả `drawMultiColorPolkaDotBoxerShorts` (Nam) và `drawFemaleInnerSafetyShorts` (Nữ) dùng chung thiết kế **Quần Đùi Chấm Bi 2 Ống Cân Đối (`drawSyncedPolkaDotShorts`)** (`width = 19.6px` từ `x = -9.8` đến `+9.8`, `height = 14.5px` từ `HIP_Y - 3.0` đến `HIP_Y + 11.5`, có đai thun và khe tách rõ 2 ống quần đùi).
>        2. **Thu nhỏ chấm bi vừa mắt (`radius = 1.40px`)**: Giảm bán kính chấm bi từ `2.25px` xuống **`1.40px`** (8 chấm bi nhỏ xinh, sắc nét, phân bố đều trên 2 ống quần đùi, không bị thô).
>        3. **Quy tắc Đồng Bộ Màu Chấm Bi Trên Từng Người (`Single-Color Synced Dots per Shorts, Distinct Across People`)**:
>           - Mỗi nhân vật được cấp **1 màu chủ đạo chấm bi riêng (`dotThemeColor`)** dựa theo mã định danh/màu áo của nhân vật đó từ bảng 8 màu nổi bật (`0xF72585` Hồng sen, `0x2EC4B6` Xanh ngọc, `0xFF758F` Đỏ san hô, `0x3A86FF` Xanh dương, `0x9B5DE5` Tím môn, `0xFB8500` Cam tươi, `0x06D6A0` Xanh lục bảo, `0xE63946` Đỏ dâu).
>           - **Trong cùng 1 chiếc quần đùi của 1 người: TẤT CẢ 8 chấm bi và viền đai thun BẮT BUỘC phải cùng 1 màu `dotThemeColor` đồng bộ 100%** trên nền quần trắng kem `#FFF7F2` (hoặc hồng kem `#FFF0EA` cho Nữ), còn giữa các người khác nhau trên phố thì mỗi người mang một màu chấm bi khác nhau!
>
>    * **`4K-05` (`src/world/neu-backdrop.ts`, `src/world/props.ts`, `src/world/scene.ts` — Quy hoạch chuẩn Hàng Cây Phía Xa [Đẩy sang bên kia đường để hợp logic nằm dưới Layer Xe Buýt] + Bổ sung Hàng Cây Trên Vỉa Hè Phía Gần để Gà và Chim tụ lại [Ảnh 2 & Ảnh 4]):**
>      + **Nguyên nhân từ Ảnh 2 (`image_c97e27.jpg`)**:
>        1. Hàng cây phía xa đang đặt gốc ở `y ≈ 468` (mép vỉa hè phía gần đường), nhưng layer của cây lại nằm **DƯỚI layer xe buýt**! Khi xe buýt chạy qua, chiếc xe đè lên thân cây đang mọc ở vỉa hè phía trước nó — sai hoàn toàn logic không gian!
>        2. Do đẩy hết cây ra phía xa nên trên vỉa hè lát gạch trắng phía gần không còn bóng cây nào cho đàn gà và đàn chim tụ tập!
>      + **Cách sửa bắt buộc (Đúng 100% Logic Vật Lý & Chiều Sâu)**:
>        1. **Hàng Cây Phía Xa Bên Kia Đường (`farSidewalkTreesLayer` — Nằm DƯỚI Layer Xe Buýt `roadTrafficLayer`)**:
>           - Đẩy gốc của các cây ở xa sang hẳn **lề đường BÊN KIA ĐƯỜNG (`farCurbY = roadTopY + 2`, tức mép trên của dải nhựa đường xám, sát chân các tòa nhà Hội trường A / Tòa A2, `scale = 0.72..0.76`)**!
>           - Khi cây mọc ở vỉa hè bên kia đường, xe buýt chạy trên lòng đường đi ngang qua **phía trước** hàng cây đó là chuẩn logic 100%! (Lưu ý: Đặt tại `xRatio = 0.21, 0.34, 0.66, 0.78` để chừa khoảng trống chính giữa `0.38..0.62` cho Đài biểu tượng `TOKT`!).
>        2. **Hàng Cây Anh Đào Trên Vỉa Hè Phía Gần (`nearSidewalkTrees` trong `propsLayer` — Nằm TRÊN Layer Xe Buýt)**:
>           - Thêm **3 cây anh đào lớn (`scale = 0.96..1.02`, có bồn cây đá `planterG`)** mọc ngay trên **vỉa hè lát gạch trắng phía gần (`nearTreeY = sidewalkTopY + 22`, tại `xRatio = 0.16, 0.50, 0.84`)**!
>           - Cập nhật điểm tụ tập (`roost/gather points`) của các chú **Gà và Chim bồ câu** trên vỉa hè quây quần dưới bóng mát của 3 gốc cây vỉa hè này!
>
>    * **`4K-06` (`src/core/db.ts`, `src/ui/list-modal.ts`, `src/world/character-builder.ts` — Sửa dứt điểm Custom Skin Bằng Ảnh Tự Thêm: Xóa cắt tròn trong `db.ts`, bỏ khung bao ngoài, cho Ảnh TRÀN VIỀN 100% [`Full-Bleed` — Ảnh 2 `Phương Thảo`]):**
>      + **Nguyên nhân gốc rễ từ Ảnh 2 (`image_c97e27.jpg` tại `Phương Thảo`)**:
>        - Khi người dùng tải ảnh lên trong `src/core/db.ts` (hoặc `src/ui/list-modal.ts`), hàm xử lý ảnh đang vẽ một `ctx.arc(...)` cắt tròn bức ảnh và tô nền màu kem xung quanh trước khi lưu vào `avatarDataUrl`! Đồng thời trong `buildCustomImageRig()` vẫn còn `borderGfx` vẽ khung chữ nhật bên ngoài làm xuất hiện "hình tròn nằm trong khung chữ nhật"!
>      + **Cách sửa bắt buộc để Ảnh TRÀN VIỀN 100% (`Full-Bleed Photo Sprite`)**:
>        1. Trong `src/core/db.ts` và `src/ui/list-modal.ts`: **Xóa bỏ mọi lệnh `ctx.arc(...)` cắt tròn và xóa nền lót** khi xử lý ảnh upload! Lưu nguyên bức ảnh chữ nhật/vuông đầy khung (`ctx.drawImage` theo chế độ `cover` kín 100% khung `256×256`).
>        2. Trong `buildCustomImageRig(dataUrl)` (`src/world/character-builder.ts`):
>           - **Xóa bỏ khung nền lót bên ngoài**!
>           - Dùng một `maskGfx` hình chữ nhật bo góc nhẹ (`w = 82, h = 82, cornerRadius = 10`) và phóng `photoSprite` theo chế độ **Tràn Viền (`Full-Bleed Cover`)** phủ kín 100% diện tích `82×82` của `maskGfx` (và nếu phát hiện ảnh cũ đã lỡ bị lưu viền tròn trong DB thì tự động phóng `bleedScale = 1.36` để phần ảnh bên trong tràn kín ra tận 4 cạnh của khung `82×82`, xóa sạch vòng tròn bên trong!), chỉ vẽ 1 đường viền mảnh `2.0px` nằm đè đúng lên mép cắt của ảnh!
>
>    * **`4K-07` (`src/modes/ufo/index.ts`, `src/audio/sound-effects.ts`, `src/audio/api.ts` — Chế độ UFO: Phát SFX Đĩa Bay Hạ Cánh ngay từ lúc vừa chọn hiệu ứng [khi gió nổi & người chạy loạn] + Nâng cấp Âm Thanh Khi Hút thành Hợp Âm Cực Quang & Chuông Pha Lê Đa Tầng Huyền Ảo Đẳng Cấp):**
>      + **1. Phát SFX UFO Bay Đến Chuẩn Bị Hạ Cánh ngay từ `t = 0ms` (khi gió nổi, người chạy loạn)**:
>        - Trong `src/modes/ufo/index.ts`, ngay ở dòng đầu tiên khi bắt đầu chế độ UFO (lúc gió bắt đầu thổi, hoa bay và đám đông chạy hoảng loạn — trước cả khi UFO hạ cánh xong), gọi ngay `audio.play('ufo_arrive')` (`playUfoHum()`).
>        - Nâng cấp `playUfoHum()` kéo dài `2.0s` gồm: **Tiếng Gió Lốc Khí Quyển (`Wind Whoosh Bandpass Sweep`)** + **Tiếng Đĩa Bay *Rick and Morty* Lướt Tần Số Đáp Xuống (`Doppler FM Saucer Warble 480Hz -> 240Hz`)** + **Tiếng Đệm Phản Trọng Lực Trầm Ấm**!
>      + **2. Thiết kế lại Âm Thanh Khi Hút (`startUfoBeamLoop` & `playLaserBeam`) — Huyền Ảo, Đẳng Cấp (`Cosmic Aurora & Lydian Crystal Choir`)**:
>        - Kết hợp **4 lớp âm thanh Sci-Fi Điện Ảnh**:
>          + **Lớp 1 (Binaural Gravity Pad)**: Hợp âm 3 nốt sóng Sine/Triangle lệch pha nhẹ (`174.6Hz F3` + `261.6Hz C4` + `329.6Hz E4` detune `+1.8Hz`) tạo hiệu ứng ngân Chorus vũ trụ sâu thẳm.
>          + **Lớp 2 (Aurora Filter Sweep)**: Bộ lọc thông dải/thông thấp quét mượt giữa `380Hz` và `1450Hz` theo chu kỳ thở `0.6Hz` tạo tiếng sóng cực quang huyền ảo.
>          + **Lớp 3 (Celestial Lydian Crystal Arpeggiator)**: Cứ mỗi `160ms` trong lúc tia hút đang bật, điểm xuyết các hạt âm thanh **Chuông Pha Lê thang âm Lydian không gian (`C5 - E5 - G5 - B5 - D6 - F#6`)** ngân vang trong trẻo với `gain = 0.045` (vừa cực kỳ êm tai, vừa huyền ảo như nhạc phim *Interstellar* / *Zelda* / *Rick and Morty*!).
>
>    * **`4K-08` (`src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts` — Thiết kế lại Miệng/Túi Mỏ & Ngoại hình Bồ Nông Cute, Đẳng Cấp + Sửa chuẩn Thứ Tự Layer [Ảnh 3 `image_c98a65.jpg`]):**
>      + **Chẩn đoán 3 lỗi trực quan trong Ảnh 3 (`image_c98a65.jpg`)**:
>        1. Túi mỏ dưới đang vẽ bằng các đoạn thẳng gấp khúc cứng đờ như cái phễu/túi giấy.
>        2. Cánh gần (`nearWingG`) đang đè cắt ngang qua phần túi mỏ, còn các vòng tròn bóng người (`"Mỹ Uyên"`) lại bị tràn lòi hẳn ra ngoài đáy túi mỏ!
>        3. 3 hình tròn màu vàng/xanh tĩnh vẽ đè trên mặt túi mỏ nhìn giả và lạc lõng.
>      + **Cách sửa bắt buộc trong `PelicanActor` (`src/modes/pelican/pelican-actor.ts`)**:
>        1. **Thiết kế lại Mỏ & Túi Mỏ Bầu Bĩnh Đàn Hồi (*Pelipper / Studio Ghibli Cute Seaplane Captain*)**:
>           - **Mỏ Trên (`upperBeakG`)**: Dày dặn, uốn cong mượt mà màu Vàng Cam Ấm (`#FFE082` + sống mỏ `#FFB703`), đầu mỏ có móc tròn nhỏ màu hồng san hô `#FF758F`.
>           - **Túi Mỏ Dưới (`pouchG`)**: Vẽ bằng **đường cong Bézier bầu bĩnh, tròn căng núng nính như chiếc võng mây (`rounded elastic hammock pouch`)** màu kem vàng `#FFE082` chuyển sắc hồng đào `#FFC2D1` ở đáy túi, xóa bỏ 3 hình tròn màu vô nghĩa trên mặt túi! Khi há mỏ lộ khoang miệng hồng ấm `#FF758F` và chiếc lưỡi nhỏ hình trái tim `#FF8FAB`.
>           - **Mask Bóng Người Bên Trong Túi Mỏ (`pouchClipMaskG`)**: Tạo một `Graphics` mask có hình dáng khớp 100% với lòng túi mỏ và gán `this.pouchVictimsContainer.mask = this.pouchClipMaskG` để các bóng chibi và tên người bên trong túi mỏ **KHÔNG BAO GIỜ bị tràn ra ngoài ме́p túi mỏ như ở Ảnh 3**!
>        2. **Khóa chuẩn Thứ Tự Layer (`zIndex`) của Bồ Nông**:
>           - `farWingContainer` (`z = 10`) < `tailAndFeetG` (`z = 20`) < `bodyG` (`z = 30`) < **`beakAndPouchContainer` (`z = 45`)** < `headAndAviatorCapContainer` (`z = 55`) < `nearWingContainer` (`z = 60`, đặt khớp vai lùi về `x = -26, y = -6` phía sau ngực để khi vỗ cánh **tuyệt đối không đè lên túi mỏ**!).
>
>    * **`4K-09` (`src/world/creatures.ts`, `src/core/quips.ts` — Sửa Thứ Tự Layer Cuống Chân của TẤT CẢ các loài động vật [Cuống chân phải nằm DƯỚI Layer Thân — Ảnh 4 `image_c98de3.jpg`] + Thêm Phụ Kiện Easter Egg Phim/Game thú vị):**
>      + **Nguyên nhân từ Ảnh 4 (`image_c98de3.jpg`)**: Ở tất cả các loài động vật (`dog`, `cat`, `duck`, `rabbit`, `chicken`, `cow`, `bear`), 4 cái chân (`legFL, legFR, legBL, legBR`) đang được `addChild` sau `body` (hoặc có `zIndex > body.zIndex`), làm phần đầu trên của cuống chân đè lên mặt trước của thân con vật!
>      + **Cách sửa bắt buộc trong `buildCreature()` (`src/world/creatures.ts`)**:
>        1. Bật `root.sortableChildren = true` cho tất cả 7 loài thú!
>        2. Gán `zIndex` chuẩn giải phẫu:
>           - `shadow.zIndex = 5`
>           - `tail.zIndex = 15`, `wingL.zIndex = 18`
>           - **Tất cả các chân (`legBL, legBR, legFL, legFR`) đặt ở `zIndex = 20..25` — BẮT BUỘC NẰM DƯỚI LAYER THÂN (`body.zIndex = 40`)!** Nhờ đó toàn bộ phần cuống chân được thân con vật che kín tự nhiên!
>           - **`body.zIndex = 40`** (Nằm TRÊN toàn bộ cuống chân!)
>           - `wingR.zIndex = 45` (Cánh gần nằm trên thân)
>           - **`head.zIndex = 60`** (Đầu nằm trên thân)
>        3. **Thêm chi tiết Easter Egg Phim/Game cực vui trên các loài thú (`creatures.ts`)**:
>           - **Cún Vàng (`dog` — *Pochita / Chainsaw Man*)**: Thêm chiếc tay cầm nhỏ màu cam trên đỉnh đầu hoặc khăn choàng thợ săn!
>           - **Mèo Tím (`cat` — *The Void / League of Legends*)**: Thêm ấn ký ngôi sao Hư Không nhỏ màu hồng `#F72585` trên trán!
>           - **Vịt Vàng (`duck` — *Rick and Morty Portal Duck*)**: Thêm chiếc kính bảo hộ khoa học nhỏ trên trán!
>           - **Gà Trắng (`chicken` — *Kung Fu Panda / One-Punch*)**: Thêm dải băng đô võ thuật màu đỏ hồng `#F72585` quấn ngang trán!
>
>    * **`4K-10` (`src/modes/aura-dog/index.ts`, `src/world/person-sprite.ts` — Mode Cụ Chó: Xóa sạch 100% Layer Vàng đè lên người được chọn [nhìn "suy gan"], khôi phục đầy đủ Hoa/Aura ở chế độ thường & đổi sang Ký hiệu Toán học ở chế độ TOKT):**
>      + Xóa bỏ hoàn toàn mọi lệnh gán `.tint` vàng hoặc vẽ hình elip màu vàng (`0xFFE082`) đè lên người được chọn (đảm bảo `victim.root.tint = 0xffffff`, chấm dứt hiện tượng nhân vật nhìn bị ám vàng "suy gan").
>      + Đặt `victimAuraBackGfx` ngay phía sau nhân vật (trên lớp `backdrop.dim`) với tông Hồng Anh Đào & Xanh Ngọc Bạc Hà (`0xFFB3C6` + `0x98E4D6`) trong trẻo và `victimSwirlFrontGfx` phía trước nhân vật, cập nhật liên tục từ lúc bốc lên (Pha 2), căn chỉnh (Pha 3) đến lúc bay lên trời theo hình nón (Pha 4).
>      + Ở Chế độ Thường (`!config.toktMode`): Vẽ 14 cánh hoa anh đào hồng xoáy quanh từng người được chọn.
>      + Ở Chế độ TOKT (`config.toktMode === true`): Cụ Chó vẫn giữ nguyên lốc hoa anh đào hồng truyền thống, còn những người được chọn (`chosen`) có Aura và 14 ký hiệu Toán học Vector (`π, ∑, ∞, Δ, ∫`) bay xoáy xung quanh!
>
>    * **`4K-11` (`src/modes/ufo/beam.ts`, `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/index.ts` — Sửa lỗi Tia sáng UFO chạy vọt sang bên trái màn hình & Thiết kế đúng Nguyên lý Quang học Ánh sáng lọt qua Khe cửa Đóng/Mở):**
>      + Xóa bỏ hoàn toàn việc co `beam.container.scale.x` (nguyên nhân làm nhân tọa độ `ufoX = 960` với `scale.x -> 0` kéo tia sáng chạy vọt về mép trái màn hình `x = 0`). Luôn khóa `beam.container.scale.set(1, 1)` và `position.set(0, 0)`.
>      + Cài đặt `beam.setApertureOpenRatio(ratio)` đồng bộ với độ mở cửa hầm `ufoActor.setHatchOpen(ratio)`: khi mở hoặc đóng cửa hầm, bề rộng đỉnh tia (`topHalfW = maxTopHalfW * a`) và bề rộng đáy tia dưới đất (`bottomHalfW = maxBottomHalfW * Math.pow(a, 0.85)`) mở rộng / thu hẹp đối xứng hoàn hảo quanh trục tâm `x = ufoX`, biến thành khe sáng mảnh thẳng đứng ở tâm cửa bụng rồi tắt hẳn (`a = 0`) khi cửa đóng kín, TRƯỚC KHI UFO bay lên!
>
>    * **`4K-12` (`docs/AUDIO_BGM_GUIDE.md`, `test/phase4k-tokt-bgm-and-fixes.test.ts` — Tài liệu hướng dẫn BGM & Bộ Unit Test kiểm định toàn diện 12 hạng mục Phase 4.K):**
>      + Tạo `docs/AUDIO_BGM_GUIDE.md` và viết bộ test `test/phase4k-tokt-bgm-and-fixes.test.ts` kiểm chứng tự động toàn bộ 12 hạng mục của Phase 4.K.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 12/12 hạng mục trong `docs/handoff/PROGRESS_PHASE_4K.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 7 LỖI MỚI TỪ 4 ẢNH CHỤP SAU PHASE 4.J (`image_c97abf.jpg` .. `image_c98de3.jpg`)

1. **Ảnh 1 (`image_c97abf.jpg`) — Đốm sao vẫn đứng im tại vị trí ban đầu của người đầu tiên (`x ≈ 1470, y ≈ 740`)**:
   * Dù 5 người được chọn đã có vòng xoáy lượng tử *Rick and Morty* đi theo dưới chân, ở góc phải dưới (`x ≈ 1470, y ≈ 740`, ngay dưới `Anh Tuấn`) vẫn còn sót lại một đám ngôi sao màu vàng-xanh-hồng từ code cũ đứng chôn chân tại vị trí mặt đất của người đầu tiên!
   * **Giải pháp**: Xóa bỏ hoàn toàn cụm hạt ngôi sao tĩnh cũ đó trong `src/modes/ufo/index.ts` (hoặc `beam.ts`) để chỉ giữ lại hiệu ứng bay theo từng người về tận tàu UFO và tương thích 100% với cả chế độ thường lẫn chế độ TOKT!

2. **Ảnh 1 (`image_c97abf.jpg`) — Thiếu quần đùi chấm bi của Nữ + Chấm bi hơi to & lộn xộn màu trong 1 quần**:
   * Hiện tại khi váy Nữ bay lên, nhân vật Nữ chỉ mặc quần đùi hồng trơn (`drawFemaleInnerSafetyShorts`), còn quần đùi của Nam thì các chấm bi bán kính `2.25px` hơi to và trộn 5 màu khác nhau trên cùng 1 chiếc quần.
   * **Giải pháp**: Cho **cả Nam và Nữ** đều mặc **Quần Đùi Chấm Bi (`drawSyncedPolkaDotShorts`)**, giảm bán kính chấm bi xuống **`r = 1.40px`** cho thanh thoát, và áp dụng quy tắc **Đồng Bộ Màu Chấm Bi**: mỗi nhân vật có 1 màu chấm bi riêng (`dotColor` lấy theo hash của nhân vật), nhưng **tất cả các chấm bi trên cùng 1 chiếc quần đùi phải cùng 1 màu đó**!

3. **Ảnh 2 (`image_c97e27.jpg`) — Logic Layer Cây ở xa vs. Xe buýt & Thiếu cây trên vỉa hè cho Gà/Chim tụ lại**:
   * Hàng cây phía xa đang đặt gốc ở mép vỉa hè phía gần (`y ≈ 468`) nhưng layer lại nằm dưới xe buýt (`y ≈ 445`), khiến xe buýt chạy đè qua thân cây đứng trước mặt nó!
   * **Giải pháp**:
     * Đẩy gốc hàng cây phía xa (`farSidewalkTreesLayer`) sang hẳn **bên kia đường (`farCurbY = roadTopY + 2 ≈ 420`, phía trên mặt đường nhựa xám)** để hợp logic nằm dưới layer xe buýt!
     * Đồng thời bổ sung **3 cây anh đào lớn trên vỉa hè lát gạch trắng phía gần (`propsLayer`, `y = sidewalkTopY + 22 ≈ 488`, nằm trên layer xe buýt)** để đàn gà và đàn chim tụ tập quanh gốc cây!

4. **Ảnh 2 (`image_c97e27.jpg`) — Custom Skin bằng ảnh (`Phương Thảo`) vẫn còn khung ngoài và ảnh bị cắt tròn**:
   * Do hàm lưu ảnh trong `src/core/db.ts` (hoặc `list-modal.ts`) đang cắt tròn `ctx.arc(...)` khi tạo `avatarDataUrl`, cộng thêm `borderGfx` trong `buildCustomImageRig`.
   * **Giải pháp**: Xóa bỏ cắt tròn trong `db.ts` / `list-modal.ts`, xóa khung lót ngoài trong `buildCustomImageRig`, và cho `photoSprite` **tràn viền 100% (`Full-Bleed`)** kín khung bo góc nhẹ `82×82 px` (kèm tự động zoom `1.36x` nếu ảnh cũ trong DB đã bị cắt tròn để bức ảnh tràn sát 4 cạnh khung!).

5. **Âm thanh UFO — Phải có SFX từ lúc gió nổi/người chạy loạn & Nâng cấp âm thanh lúc hút huyền ảo, đẳng cấp hơn**:
   * Kích hoạt `playUfoHum()` ngay tại `t = 0ms` khi vừa vào chế độ UFO (lúc gió nổi và người bắt đầu chạy loạn).
   * Nâng cấp `startUfoBeamLoop()` thành **Hợp Âm Cực Quang Vũ Trụ & Chuông Pha Lê Thang Âm Lydian (`Cosmic Aurora & Lydian Crystal Arpeggio`)** đa tầng huyền ảo.

6. **Ảnh 3 (`image_c98a65.jpg`) — Miệng/Túi mỏ Bồ Nông cứng & Lỗi Layer Cánh đè Túi Mỏ, Bóng người tràn khỏi Túi Mỏ**:
   * Vẽ lại mỏ trên và túi mỏ dưới của `PelicanActor` bằng đường cong Bézier bầu bĩnh, cute, gắn `mask` cho các bóng người bên trong túi mỏ để không bao giờ tràn ra ngoài, và đặt `nearWingContainer` lùi về sau vai để không đè cắt ngang túi mỏ!

7. **Ảnh 4 (`image_c98de3.jpg`) — Cuống chân của tất cả các loài động vật đang nằm đè lên trên Layer Thân**:
   * Trong `src/world/creatures.ts`, bật `sortableChildren = true` và đặt toàn bộ chân (`legFL, legFR, legBL, legBR`) ở `zIndex = 20` **DƯỚI Layer Thân (`body.zIndex = 40`)**, kèm thêm các phụ kiện Easter Egg từ *Chainsaw Man*, *Rick and Morty*, *League of Legends*, *Kung Fu Panda*!

---

## PHẦN 3: CODE MẪU CHI TIẾT CHO CÁC HẠNG MỤC MỚI & CẬP NHẬT TRONG PHASE 4.K

*(Lưu ý: Các đoạn code mẫu cho `4K-01` [BGM System], `4K-02` & `4K-03` [Đài biểu tượng `TOKT` & chữ `O` rơi nứt đất], `4K-10` [Aura Cụ Chó] và `4K-11` [Quang học tia sáng UFO qua khe cửa] kết hợp trực tiếp với các khối code bổ sung dưới đây)*:

### 3.1. Code mẫu `4K-04`: Quần Đùi Chấm Bi Đồng Bộ 1 Màu Cho Cả Nam & Nữ (`src/world/character-builder.ts`)

```typescript
// Trong src/world/character-builder.ts:
export const POLKA_DOT_THEME_PALETTE = [
  0xF72585, // Hồng cánh sen đậm
  0x2EC4B6, // Xanh ngọc lục bảo
  0xFF758F, // Đỏ san hô
  0x3A86FF, // Xanh dương sáng
  0x9B5DE5, // Tím oải hương đậm
  0xFB8500, // Cam tươi
  0x06D6A0, // Xanh bạc hà đậm
  0xE63946, // Đỏ dâu
] as const;

/**
 * 4K-04: Vẽ Quần Đùi Chấm Bi 2 Ống Cân Đối cho CẢ NAM VÀ NỮ khi bị UFO hút!
 * - Chấm bi nhỏ vừa mắt (radius = 1.40px, không bị quá to).
 * - ĐỒNG BỘ MÀU CHẤM BI TRONG CÙNG 1 QUẦN: Tất cả 8 chấm bi và viền cạp thun trên 1 chiếc quần
 *   đều mang CÙNG 1 MÀU (`dotThemeColor`), còn mỗi người khác nhau sẽ có `dotThemeColor` khác nhau!
 */
export function drawSyncedPolkaDotShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y, // 14.0
  personSeedColor: number = 0xF72585,
  isFemale: boolean = false
): void {
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = 60; // Nằm trên 2 chân (30..38), sát dưới gấu áo torso (62)

  // Chọn 1 màu chấm bi đồng bộ duy nhất cho chiếc quần của nhân vật này:
  const paletteIdx = Math.abs(Math.round(personSeedColor)) % POLKA_DOT_THEME_PALETTE.length;
  const dotColor = POLKA_DOT_THEME_PALETTE[paletteIdx]!;
  const baseFabricColor = isFemale ? 0xFFF0EA : 0xFFF7F2;

  const topY = hipY - 3.0;        // 11.0
  const legBottomY = hipY + 11.5; // 25.5 (Tổng chiều cao 14.5px vừa vặn, duyên dáng cho cả Nam & Nữ)
  const crotchY = hipY + 5.2;     // Khe chữ Λ tách rõ 2 ống quần đùi

  // 1. Thân quần đùi 2 ống cân đối (rộng 19.6px: từ -9.8 đến +9.8):
  boxersGfx
    .moveTo(-9.0, topY)
    .lineTo(9.0, topY)
    .lineTo(9.8, legBottomY)
    .lineTo(1.4, legBottomY)
    .lineTo(0, crotchY)
    .lineTo(-1.4, legBottomY)
    .lineTo(-9.8, legBottomY)
    .closePath()
    .fill({ color: baseFabricColor })
    .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });

  // 2. Đai lưng thun đồng bộ màu với chấm bi (hoặc vàng bơ viền mảnh):
  boxersGfx
    .roundRect(-9.0, topY, 18.0, 2.8, 1.2)
    .fill({ color: dotColor, alpha: 0.28 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });

  // 3. 8 Chấm Bi Nhỏ Xinh (radius = 1.40px) ĐỒNG BỘ 100% CÙNG 1 MÀU `dotColor` trên cả 2 ống quần:
  const dotPositions: Array<[number, number]> = [
    [-6.0, hipY + 2.2],
    [-2.8, hipY + 3.6],
    [-6.4, hipY + 7.8],
    [-3.2, hipY + 8.4],
    [2.8,  hipY + 2.4],
    [6.0,  hipY + 3.4],
    [3.2,  hipY + 8.2],
    [6.4,  hipY + 7.8],
  ];

  for (const [dx, dy] of dotPositions) {
    boxersGfx
      .circle(dx, dy, 1.40)
      .fill({ color: dotColor });
  }
}

// Lưu ý: Gọi `drawSyncedPolkaDotShorts(underwearGraphics, HIP_Y, config.shirtColor ^ config.bottomColor, config.gender === 'nu')`
// cho CẢ nhân vật Nam lẫn nhân vật Nữ để khi UFO hút bay quần dài / chân váy ngoài, cả con trai lẫn con gái đều lộ quần đùi chấm bi đồng bộ!
```

---

### 3.2. Code mẫu `4K-05`: Quy Hoạch Chuẩn Hàng Cây Bên Kia Đường (Dưới Layer Xe Buýt) & Thêm Hàng Cây Trên Vỉa Hè Phía Gần Cho Gà Chim Tụ Lại (`src/world/neu-backdrop.ts`)

```typescript
// Trong buildNEUBackdropLayers() (src/world/neu-backdrop.ts):

// 1. HÀNG CÂY PHÍA XA BÊN KIA ĐƯỜNG (`farSidewalkTreesLayer` — Nằm DƯỚI Layer Xe Buýt `roadTrafficLayer`):
// BẮT BUỘC đặt gốc cây tại `farCurbY = roadTopY + 2` (tức mép TRÊN của lòng đường nhựa xám,
// ở vỉa hè phía bên kia đường sát chân các tòa nhà!).
// Tuyệt đối KHÔNG đặt ở `sidewalkTopY` (mép dưới lòng đường)!
// Nhờ đặt ở `roadTopY + 2`, khi xe buýt chạy trên lòng đường (y = roadTopY + 24),
// xe buýt đi ngang qua PHÍA TRƯỚC hàng cây bên kia đường — đúng logic không gian 100%!
const farCurbY = roadTopY + 2;
const farTreesConfig: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.21, scale: 0.74 }, // Bên phải Hội trường A (bên kia đường)
  { xRatio: 0.34, scale: 0.70 }, // Bên trái khu vực Đài TOKT (bên kia đường)
  { xRatio: 0.66, scale: 0.70 }, // Bên phải khu vực Đài TOKT (bên kia đường)
  { xRatio: 0.77, scale: 0.74 }, // Bên trái Tòa nhà A2 (bên kia đường)
];

for (const ft of farTreesConfig) {
  const tree = createCherryBlossomTree(ft.scale);
  tree.position.set(Math.round(width * ft.xRatio), farCurbY);
  farSidewalkTreesLayer.addChild(tree);
}

// 2. HÀNG CÂY ANH ĐÀO TRÊN VỈA HÈ PHÍA GẦN (`propsLayer` — Nằm TRÊN Layer Xe Buýt):
// Đặt 3 cây anh đào lớn (scale = 0.96 .. 1.02) ngay trên mặt vỉa hè lát gạch trắng phía gần
// (`nearSidewalkTreeY = sidewalkTopY + 22`) để tỏa bóng mát trên vỉa hè cho đàn Gà và Chim tụ tập!
const nearSidewalkTreeY = sidewalkTopY + 22;
const nearSidewalkTreesConfig: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.15, scale: 0.98 }, // Vỉa hè phía trái (nơi đàn gà & chim tụ tập)
  { xRatio: 0.51, scale: 1.00 }, // Vỉa hè trung tâm cạnh ghế đá NEU (nơi gà & chim tụ tập)
  { xRatio: 0.85, scale: 0.96 }, // Vỉa hè phía phải gần xe bánh mì/ghế đá (nơi gà & chim tụ tập)
];

for (const nt of nearSidewalkTreesConfig) {
  const nearTree = createCherryBlossomTree(nt.scale);
  nearTree.position.set(Math.round(width * nt.xRatio), nearSidewalkTreeY);
  propsLayer.addChild(nearTree);
}
```

---

### 3.3. Code mẫu `4K-06`: Sửa Dứt Điểm Custom Skin Bằng Ảnh — Tràn Viền 100% (`Full-Bleed`), Xóa Bỏ Cắt Tròn & Xóa Khung Thừa (`src/core/db.ts`, `src/ui/list-modal.ts`, `src/world/character-builder.ts`)

```typescript
// 1. Trong src/core/db.ts & src/ui/list-modal.ts (Hàm đọc & nén ảnh khi người dùng tải ảnh lên):
// BẮT BUỘC XÓA BỎ mọi lệnh `ctx.arc(...)` + `ctx.clip()` cắt tròn ảnh!
// Vẽ bức ảnh tràn kín 100% khung Canvas chữ nhật/vuông (Center-Cover Full-Bleed):
export async function processUploadedAvatarToFullBleedDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Failed to decode image'));
      img.onload = () => {
        const targetW = 240;
        const targetH = 240;
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        // Center-cover tràn viền 100% không cắt tròn, không tô nền trắng/kem:
        const iw = img.naturalWidth || img.width || targetW;
        const ih = img.naturalHeight || img.height || targetH;
        const scale = Math.max(targetW / iw, targetH / ih);
        const drawW = iw * scale;
        const drawH = ih * scale;
        const dx = (targetW - drawW) * 0.5;
        const dy = (targetH - drawH) * 0.5;
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, dx, dy, drawW, drawH);
        resolve(canvas.toDataURL('image/png', 0.92));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

// 2. Trong buildCustomImageRig(dataUrl: string) (src/world/character-builder.ts):
// Hiển thị bức ảnh TRÀN VIỀN 100% (Full-Bleed) bằng đúng kích thước khung 82x82 px:
const boxW = 82;
const boxH = 82;
const cornerR = 10;

// Mask bo góc nhẹ đúng bằng kích thước hiển thị (82x82):
maskGfx.clear();
maskGfx.roundRect(-boxW * 0.5, -boxH, boxW, boxH, cornerR).fill({ color: 0xffffff });

// Sprite đặt tâm tại chính giữa khung (-boxH * 0.5) và phóng phủ kín 100% (kèm phóng 1.38x nếu ảnh cũ trong DB từng bị cắt tròn ở tâm):
photoSprite.anchor.set(0.5, 0.5);
photoSprite.position.set(0, -boxH * 0.5);
photoSprite.mask = maskGfx;

// Trong applyLoadedImage():
const iw = img.naturalWidth || img.width || boxW;
const ih = img.naturalHeight || img.height || boxH;
// Phóng tràn viền (nhân 1.38 nếu ảnh vuông 1:1 cũ có viền tròn lưu trong DB để phần ảnh tràn lấp kín 4 góc khung!):
const baseCoverScale = Math.max(boxW / iw, boxH / ih);
const fullBleedZoom = Math.abs(iw - ih) <= 2 && iw <= 256 ? 1.38 : 1.04;
photoSprite.scale.set(baseCoverScale * fullBleedZoom, baseCoverScale * fullBleedZoom);

// Viền mảnh 2px ôm sát đúng mép ngoài của mask (KHÔNG vẽ nền lót, KHÔNG mở rộng ra ngoài ảnh!):
borderGfx.clear();
borderGfx
  .roundRect(-boxW * 0.5, -boxH, boxW, boxH, cornerR)
  .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
```

---

### 3.4. Code mẫu `4K-08`: Thiết Kế Lại Miệng/Túi Mỏ Bồ Nông Cute, Đẳng Cấp & Sửa Chuẩn Thứ Tự Layer + Mask Túi Mỏ (`src/modes/pelican/pelican-actor.ts`)

```typescript
// Trong src/modes/pelican/pelican-actor.ts:
// 1. SỬA CHUẨN THỨ TỰ LAYER (zIndex) CỦA PELICAN ACTOR (Không để cánh đè lên túi mỏ, không để bóng người tràn khỏi túi mỏ!):
// Bật `this.root.sortableChildren = true;` và gán cứng zIndex:
// - farWingContainer.zIndex = 10;   // Cánh xa nằm sau lưng
// - tailAndFeetG.zIndex = 20;       // Đuôi & chân màng vàng
// - bodyG.zIndex = 30;              // Thân tròn mũm mĩm + khăn quàng cổ phi công
// - beakAndPouchContainer.zIndex = 45; // Miệng, Túi Mỏ Bầu Bĩnh & Bóng người (được mask gọn trong lòng túi!)
// - headContainer.zIndex = 55;      // Đầu, má hồng, mắt to long lanh, kính phi công & mũ thuyền trưởng
// - nearWingContainer.zIndex = 60;  // Cánh gần (Đặt gốc vai tại x = -28, y = -8 phía sau ngực để KHÔNG đè lên túi mỏ!)

// 2. THIẾT KẾ LẠI MIỆNG & TÚI MỎ BỒ NÔNG BẦU BĨNH CUTE (Thay thế hình thang góc cạnh ở Ảnh 3):
private updateBeakAndPouch(): void {
  const open = Math.max(0, Math.min(1, this.mouthOpen));
  const count = this.swallowedVictims.length;
  const jiggle = Math.sin(this.flightTime * 14) * this.pouchJiggle * 6;

  // Độ phồng bầu bĩnh của chiếc túi mỏ khi chứa người bên trong:
  const fullness = Math.min(1.35, 0.35 + count * 0.14 + open * 0.45);
  const pouchDepthY = 54 + fullness * 46 + jiggle;
  const pouchBulgeX = 78 + fullness * 24;

  const strokeOuter = getOuterStrokeOptions(150);
  const strokeInner = getInnerStrokeOptions(120);

  // A. Vòm Miệng Trong & Chiếc Lưỡi Trái Tim Cute (hiện ra khi há mỏ):
  this.mouthInteriorG.clear();
  if (open > 0.05) {
    this.mouthInteriorG
      .moveTo(14, -6)
      .quadraticCurveTo(56, -8, 92, -4 - open * 10)
      .bezierCurveTo(96, 26 + open * 28, 36, 34 + open * 22, 14, 10)
      .closePath()
      .fill({ color: 0xFF758F }) // Khoang miệng hồng ấm
      .stroke(strokeInner);

    // Lưỡi hồng phấn nhỏ xinh bên trong miệng:
    this.mouthInteriorG
      .ellipse(38, 10 + open * 8, 16, 7)
      .fill({ color: 0xFFB3C6 });
  }

  // B. Túi Mỏ Dưới Bầu Bĩnh Đàn Hồi Như Chiếc Võng Mây (Plump Rounded Gular Pouch — 0 góc nhọn!):
  const jawDropY = open * 18;
  const drawPouchPath = (g: Graphics) => {
    g.moveTo(10, 4)
      // Sống hàm dưới hơi võng nhẹ:
      .quadraticCurveTo(54, 4 + jawDropY * 0.5, 96, -2 + jawDropY)
      // Đường cong tròn căng núng nính của đáy túi mỏ (Bézier mượt mà 100%, không dùng lineTo gấp khúc!):
      .bezierCurveTo(
        pouchBulgeX + 18,
        pouchDepthY * 0.55 + jawDropY,
        pouchBulgeX - 8,
        pouchDepthY + 16 + jawDropY,
        36,
        pouchDepthY + 10
      )
      // Đường cong ôm tròn về cổ họng:
      .bezierCurveTo(8, pouchDepthY + 4, 2, 34, 10, 4)
      .closePath();
  };

  this.lowerPouchG.clear();
  drawPouchPath(this.lowerPouchG);
  this.lowerPouchG
    .fill({ color: WORLD_COLORS.butter }) // Vàng bơ ấm áp #FFE082
    .stroke(strokeOuter);

  // Má hồng phấn dịu nhẹ dưới đáy túi mỏ + 2 đường vân co giãn mềm mại (XÓA BỎ 3 hình tròn vô nghĩa ở Ảnh 3!):
  this.lowerPouchG
    .ellipse(48, pouchDepthY * 0.68 + jawDropY * 0.4, 24, 12)
    .fill({ color: 0xFF8FAB, alpha: 0.35 });
  this.lowerPouchG
    .moveTo(26, 18)
    .quadraticCurveTo(34, pouchDepthY * 0.62, 54, pouchDepthY * 0.78)
    .stroke({ color: 0x6B3A5B, width: 2.0, alpha: 0.45, cap: 'round' });

  // C. Cập nhật Mask Cắt Cứng (`pouchClipMaskG`) ôm khít lòng túi mỏ để bóng người KHÔNG BAO GIỜ tràn ra ngoài:
  if (this.pouchClipMaskG) {
    this.pouchClipMaskG.clear();
    drawPouchPath(this.pouchClipMaskG);
    this.pouchClipMaskG.fill({ color: 0xffffff });
    this.pouchVictimsContainer.mask = this.pouchClipMaskG;
  }

  // D. Mỏ Trên Dày Dặn, Uốn Cong Mềm Mại & Có Đầu Móc Cute (`upperBeakG`):
  const upperLiftDeg = -open * 0.24;
  this.upperBeakG.clear();
  this.upperBeakG.rotation = upperLiftDeg;
  this.upperBeakG
    .moveTo(8, -14)
    .bezierCurveTo(38, -24, 76, -18, 98, -6)
    // Đầu mỏ móc tròn đáng yêu:
    .quadraticCurveTo(104, 0, 96, 4)
    .quadraticCurveTo(54, 0, 10, 4)
    .closePath()
    .fill({ color: 0xFFE082 })
    .stroke(strokeOuter);

  // Chóp mỏ màu hồng đào & Lỗ mũi nhỏ xinh trên sống mỏ:
  this.upperBeakG
    .circle(95, -2, 4.2)
    .fill({ color: 0xFF8FAB });
  this.upperBeakG
    .ellipse(34, -12, 3.2, 1.8)
    .fill({ color: 0x6B3A5B });

  // Cập nhật tọa độ các bóng người nằm GỌN TRONG TÂM TÚI MỎ:
  const bellyCenterX = 48;
  const bellyCenterY = Math.min(pouchDepthY * 0.58, 52);
  this.renderVictimsInPouch(bellyCenterX, bellyCenterY);
}
```

---

### 3.5. Code mẫu `4K-09`: Sửa Thứ Tự Layer Cuống Chân Của Tất Cả Động Vật (Nằm Dưới Thân) & Thêm Phụ Kiện Easter Egg Phim/Game (`src/world/creatures.ts`)

```typescript
// Trong hàm buildCreature(kind: CreatureKind, scale = 1) (src/world/creatures.ts):
// 1. BẮT BUỘC bật sortableChildren trên container gốc của con vật:
root.sortableChildren = true;

// 2. Đặt thứ tự Layer (zIndex) chuẩn giải phẫu để CUỐNG CHÂN LUÔN NẰM DƯỚI LAYER THÂN (Ảnh 4):
shadow.zIndex = 5;
if (tail) tail.zIndex = 15;
if (wingL) wingL.zIndex = 18;

// TẤT CẢ 4 CHÂN (legBL, legBR, legFL, legFR) BẮT BUỘC ĐẶT Ở zIndex = 20..25 (NHỎ HƠN body.zIndex = 40!):
for (const leg of [legBL, legBR]) {
  if (leg) leg.zIndex = 20;
}
for (const leg of [legFL, legFR]) {
  if (leg) leg.zIndex = 25;
}

// THÂN CON VẬT (body) ĐẶT Ở zIndex = 40 -> ĐÈ LÊN TRÊN PHẦN CUỐNG CHÂN, XÓA SẠCH LỖI LỘ CUỐNG CHÂN Ở ẢNH 4!
body.zIndex = 40;

if (wingR) wingR.zIndex = 45;
head.zIndex = 60;
root.sortChildren();

// 3. THÊM PHỤ KIỆN POP-CULTURE EASTER EGG VUI NHỘN TRÊN ĐẦU THÚ (Rick & Morty, Chainsaw Man, LOL, Kung Fu Panda):
switch (kind) {
  case 'dog': {
    // Pochita (Chainsaw Man) / Đạo sư nhí: Tay cầm dây giật nhỏ màu vàng cam đáng yêu trên đỉnh đầu
    const pochitaHandle = new Graphics();
    pochitaHandle
      .moveTo(-4, -18).lineTo(-4, -25).lineTo(4, -25).lineTo(4, -18)
      .stroke({ color: 0x6B3A5B, width: 2.2, cap: 'round', join: 'round' });
    head.addChild(pochitaHandle);
    break;
  }
  case 'cat': {
    // Mèo Hư Không (The Void — League of Legends): Ấn ký ngôi sao 4 cánh màu hồng tím (#F72585) trên trán
    const voidGem = new Graphics();
    voidGem
      .moveTo(0, -13).lineTo(2.8, -10).lineTo(0, -7).lineTo(-2.8, -10).closePath()
      .fill({ color: 0xF72585 })
      .stroke({ color: 0x6B3A5B, width: 1.2 });
    head.addChild(voidGem);
    break;
  }
  case 'chicken': {
    // Gà Chiến Kung Fu (Kung Fu Panda / One-Punch): Dải băng đô võ sĩ màu đỏ hồng (#F72585) quấn trán
    const headband = new Graphics();
    headband
      .roundRect(-8.5, -11, 17, 3.2, 1.5)
      .fill({ color: 0xF72585 })
      .stroke({ color: 0x6B3A5B, width: 1.5 });
    head.addChild(headband);
    break;
  }
  case 'duck': {
    // Vịt Khoa Học (Rick Sanchez Goggles): Cặp kính bảo hộ xanh bạc hà (#98E4D6) vắt trên trán
    const goggles = new Graphics();
    goggles
      .circle(-4.2, -11, 3.2)
      .circle(4.2, -11, 3.2)
      .fill({ color: 0x98E4D6 })
      .stroke({ color: 0x6B3A5B, width: 1.6 });
    head.addChild(goggles);
    break;
  }
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4K.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.K MASTER — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4K.md` | Đặc tả gốc: `docs/phases/PHASE_4K_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4K-01** | Tạo hệ thống Nhạc Nền (`bgm-tracks.ts`, `bgm-manager.ts`): có bài mặc định tự động Fade-In khi vào web, dễ dàng chỉnh sửa/thêm bài trong code hoặc tải file `.mp3` trực tiếp trên web, chọn bài & bật/tắt nhạc nền trong Cài đặt | `emil-design-eng`, `improve-animations` | [ ] | `bgm-tracks.ts`, `bgm-manager.ts`, `types.ts`, `config.ts`, `settings-modal.ts`, `main.ts` | Mở web có nhạc nền Fade-In êm ái; đổi bài, thêm bài & tắt/bật nhạc nền mượt mà |
| **4K-02** | Thiết kế Khối Biểu Tượng Chữ Ký **`T O K T`** (Tri ân ngành Toán Kinh Tế NEU) ở chính giữa Background kèm đồ thị Cung-Cầu, phân phối Gauss, trái tim, hoa đào & ký hiệu Toán học + Tùy chọn bật/tắt **Chế độ TOKT** trong Option & Debug | `design-taste-frontend`, `impeccable` | [ ] | `tokt-monument.ts`, `neu-backdrop.ts`, `scene.ts`, `settings-modal.ts`, `overlay.ts` | Bật Chế độ TOKT hiện đài kỷ niệm `TOKT` hoành tráng giữa phố NEU |
| **4K-03** | Xóa đốm sao bị kẹt đứng im ở người đầu tiên trong UFO (Ảnh 1); đồng bộ hiệu ứng bay theo từng người về tàu + Chế độ TOKT trong UFO: hạt Toán học bay lên & chữ **`O`** bị hút lên trời rồi rơi xuống làm **nứt mặt đất & rung màn hình** | `animate`, `improve-animations`, `review-animations` | [ ] | `modes/ufo/index.ts`, `modes/ufo/beam.ts`, `tokt-monument.ts` | 0 còn đốm sao đứng im ở người đầu; chữ `O` bị hút và rơi nứt đất khi UFO đi |
| **4K-04** | Thêm Quần Đùi Chấm Bi cho cả Con Gái (Ảnh 1); thu nhỏ chấm bi (`r = 1.40px`) vừa mắt & **đồng bộ màu chấm bi trong cùng 1 quần** (mỗi người 1 màu khác nhau, nhưng trong 1 quần các chấm cùng 1 màu) | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts`, `person-sprite.ts` | Cả Nam & Nữ đều có quần đùi chấm bi; mỗi quần đồng bộ 1 màu chấm bi |
| **4K-05** | Đẩy gốc hàng cây phía xa sang hẳn bên kia đường (`y = roadTopY + 2`) để hợp logic nằm dưới layer xe buýt + Thêm 3 cây anh đào trên vỉa hè phía gần (`propsLayer`) để đàn Gà và Chim tụ tập (Ảnh 2) | `design-taste-frontend`, `impeccable` | [ ] | `neu-backdrop.ts`, `props.ts`, `scene.ts` | Cây xa đứng bên kia đường sau xe buýt; vỉa hè gần có cây cho gà & chim tụ lại |
| **4K-06** | Sửa dứt điểm Custom Skin bằng ảnh (`Phương Thảo` — Ảnh 2): xóa cắt tròn trong `db.ts`/`list-modal.ts`, bỏ khung thừa, cho bức ảnh **tràn viền 100% (`Full-Bleed`)** bằng đúng kích thước khung `82×82 px` | `impeccable`, `animate` | [ ] | `db.ts`, `list-modal.ts`, `character-builder.ts` | Ảnh tự thêm hiển thị tràn viền kín khung, 0 còn bị bó trong hình tròn |
| **4K-07** | Chế độ UFO: Phát SFX UFO bay đến hạ cánh ngay từ lúc vừa chọn hiệu ứng (khi gió nổi, người chạy loạn) + Nâng cấp Âm thanh khi hút thành **Hợp Âm Cực Quang & Chuông Pha Lê Lydian Đa Tầng** huyền ảo, đẳng cấp | `improve-animations` | [ ] | `modes/ufo/index.ts`, `sound-effects.ts`, `audio/api.ts` | Gió nổi là có tiếng UFO bay đến; âm thanh lúc hút huyền ảo, cuốn hút |
| **4K-08** | Thiết kế lại Miệng/Túi Mỏ & Ngoại hình Bồ Nông (`PelicanActor` — Ảnh 3) bầu bĩnh cute kiểu Studio Ghibli/Pelipper + gắn `mask` lòng túi mỏ (0 tràn bóng người ra ngoài) & sửa chuẩn thứ tự Layer (`nearWing` không đè túi mỏ) | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `modes/pelican/pelican-actor.ts`, `modes/pelican/index.ts` | Bồ nông cute, túi mỏ tròn căng đẹp, 0 bị cánh đè hay tràn bóng người |
| **4K-09** | Sửa Thứ tự Layer Cuống Chân của TẤT CẢ 7 loài động vật (`leg.zIndex = 20..25 < body.zIndex = 40` — Ảnh 4) để cuống chân nằm dưới thân + Thêm phụ kiện Easter Egg Phim/Game (*Chainsaw Man*, *LOL*, *Rick & Morty*, *Kung Fu Panda*) | `design-taste-frontend`, `impeccable`, `animate` | [ ] | `world/creatures.ts`, `core/quips.ts` | 100% động vật cuống chân nằm gọn dưới thân; có phụ kiện Easter Egg vui nhộn |
| **4K-10** | Sửa **Mode Cụ Chó (`aura-dog`)**: Xóa sạch 100% Layer/Tint vàng đè lên người được chọn (nhìn "suy gan"); khôi phục đầy đủ Hoa & Aura quanh người được chọn ở chế độ thường; ở Chế độ TOKT đổi Aura người được chọn sang Ký hiệu Toán học | `design-taste-frontend`, `animate`, `impeccable` | [ ] | `modes/aura-dog/index.ts`, `person-sprite.ts` | Nhân vật sáng hồng tự nhiên 0 bị ám vàng; chế độ thường có hoa, TOKT có ký hiệu Toán |
| **4K-11** | Sửa lỗi **Tia sáng UFO chạy vọt sang bên trái màn hình** khi UFO bắt đầu bay lên: xóa `container.scale.x`, thiết kế lại theo đúng **Nguyên lý Quang học Ánh sáng lọt qua Khe cửa đóng mở** (`setApertureOpenRatio` thu hẹp đối xứng vào tâm `ufoX`) | `animate`, `review-animations` | [ ] | `modes/ufo/beam.ts`, `modes/ufo/ufo-actor.ts`, `modes/ufo/index.ts` | Khi đóng cửa UFO, tia sáng thu hẹp đối xứng vào chính giữa cửa bụng rồi tắt, 0 chạy sang trái |
| **4K-12** | Tạo tài liệu hướng dẫn nhạc nền `docs/AUDIO_BGM_GUIDE.md` & Viết bộ Unit Test kiểm định toàn diện Phase 4.K (`test/phase4k-tokt-bgm-and-fixes.test.ts`), chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `docs/AUDIO_BGM_GUIDE.md`, `test/phase4k-tokt-bgm-and-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```