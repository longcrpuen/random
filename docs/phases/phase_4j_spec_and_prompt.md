# ĐẶC TẢ KỸ THUẬT & BỘ PROMPT THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.J (7 HẠNG MỤC: QUY LUẬT GẦN XA CHO HÀNG CÂY BÊN KIA ĐƯỜNG, SKIN ẢNH TỰ THÊM TO RỘNG KHÔNG RỐI, MODE CỤ CHÓ BỐC LẦN LƯỢT & BAY HÌNH NÓN, ÂM THANH & HIỆU ỨNG HÚT UFO PHONG CÁCH RICK AND MORTY, QUẦN ĐÙI CHẤM BI TO RÕ & CHUẨN BỊ ĐỢT TỐI ƯU CUỐI CÙNG)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4J_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4J.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4J.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.J (7 HẠNG MỤC SỬA LỖI, UI/UX, LUẬT XA GẦN, RICK & MORTY UFO AUDIO/VFX, CỤ CHÓ ĐỘI HÌNH HÌNH NÓN & QUẦN ĐÙI CHẤM BI — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4J_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4J.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4J.md` với bảng 7 hạng mục (`4J-01` đến `4J-07`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4J_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4J.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4J_SPEC_AND_PROMPT.md` cho cả 7 hạng mục:**
>    * **`4J-01` (`src/world/neu-backdrop.ts`, `src/world/props.ts` — Chỉnh lại hàng cây bên kia đường chuẩn quy luật xa gần, xóa lỗi lòng đường chèn lấp nửa thân cây):**
>      + **Nguyên nhân gốc rễ**: Trong `image_bbdbdf.jpg`, các cây anh đào bên kia đường đang bị đặt ở layer nằm dưới lớp nhựa đường xám (`roadLayer`), khiến mặt đường chèn lấp mất toàn bộ gốc và nửa dưới tán cây (`x ≈ 490`, `x ≈ 1420`)! Trong khi đó 2 cây ở hai đầu (`x ≈ 230`, `x ≈ 1600`) lại bị đặt tràn xuống vỉa hè phía gần với kích thước quá to, đè lên cả bậc thềm Hội trường A và lòng đường!
>      + **Cách sửa bắt buộc theo Quy Luật Xa Gần (`Near-Far Perspective Law`)**:
>        1. **Tách rõ Layer**: Hàng cây ở **bên kia đường** (phía trước các tòa nhà `buildingsLayer` nhưng ở **phía bên kia lòng đường `roadLayer`**) phải được gắn vào một container riêng `farSidewalkTreesLayer` đặt **TRÊN `buildingsLayer` và TRÊN mép trên của `roadLayer` (`zIndex` nằm ngay trên mặt vỉa hè bên kia đường, nhưng DƯỚI xe buýt chạy trên đường và DƯỚI toàn bộ `propsLayer` / `charactersContainer` của vỉa hè phía gần)** để mặt đường nhựa KHÔNG BAO GIỜ chèn cắt ngang tán cây!
>        2. **Đặt đúng cao độ gốc cây bên kia đường**: Gốc cây (kèm bồn cây `planterG`) phải đặt chính xác trên **lề đường phía xa (`farCurbY = roadTopY - 2`)**, để toàn bộ gốc cây và tán cây hiện nguyên vẹn phía trên mép đường bên kia!
>        3. **Tuân thủ tỷ lệ Xa Nhỏ – Gần To**: Các cây ở bên kia đường thu nhỏ về **`scale = 0.72 .. 0.78`** (nhỏ hơn rõ rệt so với cây/đạo cụ ở vỉa hè phía gần) và đặt tại các khoảng trống giữa các tòa nhà (`xRatio = 0.24, 0.42, 0.58, 0.75`), tạo chiều sâu không gian chuẩn mực!
>
>    * **`4J-02` (`src/world/character-builder.ts`, `src/world/person-sprite.ts`, `src/core/db.ts` — Thiết kế lại Skin Custom tự thêm bằng ảnh: Bỏ khung tròn/nhỏ rối mắt, hiển thị bức ảnh TO RỘNG sắc nét):**
>      + **Nguyên nhân gốc rễ**: Trong `image_bbdbdf.jpg` (góc phải dưới `x ≈ 1520, y ≈ 640`), nhân vật ảnh tự thêm (con cua đội mũ cao bồi) đang bị nhốt trong một khung bo tròn nhỏ (`56×56 px`), lại vẽ chồng 2 lớp khung viền + 2 bàn chân đen thò ra dưới đáy làm tổng thể vừa bé vừa rối mắt!
>      + **Cách sửa bắt buộc**:
>        1. **Xóa sạch các chi tiết rườm rà**: Xóa bỏ 2 bàn chân rời (`leftFoot`, `rightFoot`), xóa lớp nền khung đôi (`borderBg` + `innerRim`) và xóa việc ép bo tròn nhỏ!
>        2. **Cho phần hiển thị bức ảnh TO RỘNG ra (`Wide & Large Photo Display`)**:
>           - Tăng kích thước hiển thị của ảnh trên phố lên **`maxWidth = 88px`, `maxHeight = 78px`** (to gấp `~2.2 lần` diện tích cũ!), giữ nguyên tỷ lệ khung hình tự nhiên của bức ảnh (nếu ảnh ngang như bức ảnh con cua thì hiển thị rộng ngang `88×66 px`, nếu ảnh vuông thì `78×78 px`, nếu ảnh dọc thì `68×82 px`).
>           - Bo góc cực nhẹ (`cornerRadius = 8px`) với **duy nhất 1 viền mảnh tinh tế (`width = 2.0px`, màu `#6B3A5B`)** ôm sát mép ảnh (hoặc hiển thị nguyên bức ảnh rộng thoáng), đặt tâm đáy ảnh khớp tại mặt đất (`y = 46`) để nhân vật bằng ảnh to rõ, nổi bật và cực kỳ sạch mắt!
>        3. **Chuyển động trực tiếp trên bức ảnh rộng**: Khi đi bộ (`playWalk`), bức ảnh nhún nhảy đàn hồi *Jelly Bounce* và nghiêng lắc nhẹ; khi hoảng loạn (`playPanic`), bức ảnh nhảy cao lắc nhanh kèm giọt mồ hôi; khi bị bắt (`playFlail`/`playDangle`), bức ảnh co giãn vùng vẫy sống động.
>
>    * **`4J-03` (`src/modes/aura-dog/index.ts` — Nâng cấp Mode Cụ Chó: Bốc từng người lên LẦN LƯỢT, căn chỉnh đội hình, rồi bay lên trời theo ĐỘI HÌNH HÌNH NÓN [Center bay trước, 2 rìa bay sau]):**
>      + **Cách sửa bắt buộc trong `AuraDogMode.run()`**:
>        1. **Pha 2 — Lần Lượt Bốc Lên & Căn Chỉnh (`Sequential Staggered Lift & Align`)**:
>           - **Tuyệt đối KHÔNG bốc tất cả lên cùng 1 lúc!**
>           - Lần lượt nhấc từng người `chosen[i]` lên bệ hoa đào theo thứ tự cách nhau một khoảng trễ **`liftStaggerMs = clamp(Math.round(1400 / Math.max(1, N - 1)), 180, 340)`** (người thứ 1 được bốc lên bệ hoa và trượt vào vị trí đội hình, tiếp theo mới đến người thứ 2, thứ 3... lần lượt rất nhịp nhàng!).
>        2. **Pha 3 — Căn Chỉnh Xong & Tỏa Aura Hoa Xoáy Oogway (`1350ms`)**:
>           - Khi tất cả đã lần lượt lên đủ trên hàng ngang đối xứng dưới Cụ Chó, cả đội hình cùng tỏa hào quang linh khí và vòng hoa đào xoáy nhỏ mờ ảo quanh người.
>        3. **Pha 4 — Cùng Bay Lên Trời Theo Đội Hình Hình Nón / Mũi Tên (`Cone / Spearhead Ascension`)**:
>           - Khi bay vút lên trời, **phần Chính Giữa (`centerX = 960` — Cụ Chó và những người đứng gần tâm nhất) xuất phát bay lên TRƯỚC**, sau đó **hai bên rìa (`left wing & right wing`) mới bay lên trễ dần theo khoảng cách từ tâm ra rìa (`normalizedDistFromCenter = Math.abs(slotX - centerX) / maxHalfSpan`)**!
>           - Công thức trễ pha hình nón:
>             - Độ trễ xuất phát theo vị trí ngang: `coneDelayRatio = normalizedDistFromCenter * 0.36` (người ở tâm `delay = 0`, người ở ngoài cùng 2 rìa `delay = 0.36` thời lượng pha bay).
>             - Đồng thời ở mọi thời điểm đang bay lên trời, người ở tâm luôn bay cao hơn 2 rìa một khoảng `coneLeadY = (1 - normalizedDistFromCenter) * 115px`, tạo thành **đội hình mũi tên / hình nón (`Λ` / Cone Formation)** lao vút lên bầu trời cực kỳ hoành tráng!
>
>    * **`4J-04` (`src/audio/sound-effects.ts`, `src/audio/api.ts`, `src/modes/ufo/index.ts` — Thiết kế lại toàn bộ Âm Thanh UFO học tập từ Tàu Bay của *Rick and Morty*: Có âm thanh rung lắc ngay từ lúc bắt đầu & Sửa âm thanh khi hút êm dịu, không còn ù ù điếc tai):**
>      + **Nghiên cứu chuẩn âm thanh Tàu Bay *Rick and Morty* (*Rick's Space Cruiser* & *Classic Sci-Fi Saucer Warble*)**:
>        1. **Thêm âm thanh ngay từ lúc UFO bắt đầu bay vào & rung lắc (`playUfoArrive` / `playUfoWobbleSequence`)**:
>           - Ngay từ `t = 0ms` khi UFO bắt đầu xuất hiện từ trên trời, phát **tiếng Động Cơ Đĩa Bay Rung Lắc kiểu *Rick and Morty Space Cruiser***: kết hợp âm lướt tần số FM/Vibrato đặc trưng (`Sci-Fi Saucer Warble`: sóng `sine` 320Hz $\rightarrow$ 480Hz được điều biến tần số bởi LFO `6.5Hz` biên độ `±28Hz` tạo tiếng *"wu-wu-wu-wu"* đặc trưng của tàu Rick) kèm các tiếng lạch cạch kim loại vui nhộn (`mechanical rattling pops` ở 180Hz/290Hz với envelope cực ngắn `45ms`) khớp với nhịp đĩa bay lắc lư!
>        2. **Sửa triệt để âm thanh khi hút (`startUfoBeamLoop` & `playLaserBeam`) — Xóa bỏ tiếng ù ù điếc tai**:
>           - **Nguyên nhân gây điếc tai**: Hiện tại `startUfoBeamLoop()` giữ 3 Oscillator kêu liên tục không nghỉ ở `396Hz - 595Hz - 792Hz` với âm lượng lớn (`0.16`), khi kéo dài vài giây sẽ tạo thành tiếng ù ù (continuous drone) gây chói và mỏi tai!
>           - **Cách sửa chuẩn *Rick and Morty* Anti-Gravity Portal Beam**:
>             + Giảm âm lượng nền của loop (`masterBeamGain`) xuống rất êm (**`0.035`** thay vì `0.16` — giảm hơn 75% áp lực âm thanh liên tục!).
>             + Không dùng 3 tần số cố định kêu ù ù nữa; thay bằng **Hiệu Ứng Xung Hạt Lượng Tử Êm Dịu (`Soft Quantum Shimmer Pulses`)**: một lớp đệm trầm ấm áp tần số thấp (`198Hz` Sine qua bộ lọc lowpass `420Hz`, gain nhỏ `0.03`) kết hợp các hạt âm thanh pha lê ngắn (`short envelope pings` dài `90ms` lặp nhẹ nhàng mỗi `220ms` theo thang âm ngũ cung không gian `528Hz - 660Hz - 792Hz - 990Hz` với gain `0.04`). Âm thanh nghe trong vắt, giàu chất công nghệ cao của *Rick and Morty*, tuyệt đối không còn tiếng ù ù điếc tai!
>
>    * **`4J-05` (`src/modes/ufo/index.ts`, `src/modes/ufo/beam.ts` — Sửa lỗi đám sao chỉ kẹt ở người đầu tiên & Thiết kế lại Hiệu ứng Người Được Chọn theo phong cách Lượng Tử *Rick and Morty*):**
>      + **Nguyên nhân gốc rễ làm sao bị kẹt ở người đầu tiên**:
>        - Trong `VictimHighlightManager` (`src/modes/ufo/index.ts`), các ngôi sao / hạt sáng hoặc đang chỉ lấy tọa độ của `chosenSprites[0]`, hoặc dùng chung 1 mảng hạt toàn cục xoay quanh 1 tâm duy nhất mà không cập nhật riêng cho từng `sprite` trong `chosenSprites[0..N-1]`, hoặc bị dừng cập nhật khi người thứ nhất bắt đầu bay lên!
>      + **Cách sửa & Thiết kế lại hiệu ứng Đẳng Cấp theo phong cách *Rick and Morty* (`RickAndMortyQuantumAbductionFX`)**:
>        1. **Đảm bảo 100% người được chọn (`chosenSprites[0..N-1]`) đều có hiệu ứng riêng đi theo**: Mỗi nhân vật trong `chosenSprites` sở hữu một instance `VictimQuantumRig` riêng biệt, cập nhật tọa độ `(sprite.root.x, sprite.root.y + sprite.getFloatingOffsetY())` ở **mọi frame** từ lúc khóa mục tiêu cho đến tận khi người đó chui hẳn vào cửa hầm UFO!
>        2. **Thay thế đám sao cũ đơn điệu bằng bộ 3 chi tiết Sci-Fi từ *Rick and Morty***:
>           - **Chi tiết 1 — Xoáy Cổng Lượng Tử Xanh Ngọc Dưới Chân (`Rick's Portal Vortex Base`)**: Dưới chân mỗi người được chọn là một đĩa xoáy không gian màu xanh ngọc lục bảo pha vàng chanh (`#98E4D6` + `#FFE082` + viền `#6B3A5B`) có 3 vòng xoáy bất đối xứng quay tròn như cổng dịch chuyển của Rick Sanchez!
>           - **Chi tiết 2 — Vòng Khóa Mục Tiêu Holo Đa Giác & Dây Xoắn DNA Phản Trọng Lực (`Holo Target Reticle & Double-Helix Anti-Gravity Rings`)**: Quanh thân mỗi người được chọn có **2 vòng nhẫn năng lượng Holo nghiêng chéo đan chữ X** xoay ngược chiều nhau cùng **6 quả cầu plasma nhỏ (`Quantum Orbs`)** bay xoắn ốc từ chân lên đỉnh đầu!
>           - **Chi tiết 3 — Bóng Phân Thân Lượng Tử (`Chromatic Phase Echo`)**: Khi nhân vật được chọn đang bay vút lên cửa đĩa bay, vẽ 2 bóng mờ lượng tử màu xanh bạc hà (`#98E4D6`, `alpha = 0.28`) và hồng cánh sen (`#F72585`, `alpha = 0.20`) lướt theo sau tạo hiệu ứng dịch chuyển xuyên chiều không gian cực chất!
>
>    * **`4J-06` (`src/world/character-builder.ts` — Thiết kế lại Quần Đùi Chấm Bi khi UFO hút: To hơn, dài hơn, nổi bật rõ nét yếu tố chấm bi):**
>      + **Nguyên nhân gốc rễ**: Trong `drawMultiColorPolkaDotBoxerShorts()` (`src/world/character-builder.ts`), chiếc quần đùi hiện chỉ rộng `16.8px` và cao `10.0px`, các chấm bi bán kính `1.45px` quá nhỏ nên khi nhìn toàn cảnh trên màn hình `1920×1080` thì quần đùi bị ngắn củn và khó nhận ra họa tiết chấm bi!
>      + **Cách sửa bắt buộc**:
>        - Thiết kế lại `drawMultiColorPolkaDotBoxerShorts()` với kích thước **to rộng và dài chuẩn quần đùi Boxer hoạt hình (`width = 22.0px` từ `x = -11.0` đến `+11.0`, `height = 17.5px` kéo dài từ `HIP_Y - 3.5` xuống tới `HIP_Y + 14.0` — phủ dài quá nửa cẳng chân!)**.
>        - Phần ống quần đùi xòe nhẹ thoải mái (`flare`), có đai lưng thun màu vàng bơ `#FFE082` nổi bật, khe tách rõ 2 ống quần đùi ở giữa, và vẽ **8 chấm bi cỡ LỚN (`radius = 2.25px`, viền mảnh hoặc màu tương phản cực mạnh `#F72585`, `#2EC4B6`, `#FF758F`, `#FFE082`, `#562B46`)** trên nền trắng kem `#FFF7F2` để nhìn từ xa vẫn thấy rõ ràng chiếc quần đùi chấm bi hài hước!
>
>    * **`4J-07` (`test/phase4j-features-and-fixes.test.ts` — Bộ Unit Test kiểm định toàn diện Phase 4.J):**
>      + Viết bộ unit test kiểm tra tự động cả 6 hạng mục nâng cấp của Phase 4.J và đảm bảo `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` PASS 100%.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 7/7 hạng mục trong `docs/handoff/PROGRESS_PHASE_4J.md` đã được tích `[x]`.

---

## PHẦN 2: CHẨN ĐOÁN GỐC RỄ 6 YÊU CẦU TỪ ẢNH CHỤP MÀN HÌNH (`image_bbdbdf.jpg`)

1. **Yêu cầu 1 — Hàng cây mới thêm ở bên kia đường bị chèn lấp & sai quy luật xa gần (`image_bbdbdf.jpg`)**:
   * Quan sát `image_bbdbdf.jpg`:
     * Hai cây ở tọa độ `x ≈ 490` (phía trên `Minh An`) và `x ≈ 1420` (phía trên `Kim Ngân`) đang nằm ở layer phía sau dải đường nhựa màu xám (`roadLayer`), làm cho **toàn bộ thân cây và nửa dưới tán hoa bị mặt đường xám cắt ngang đè lên**!
     * Ngược lại, cây ở bên trái (`x ≈ 230`) và bên phải (`x ≈ 1600`) lại có gốc đặt tuốt dưới vỉa hè phía gần với kích thước quá to (`scale ~ 1.0`), tán cây đè lên cả lòng đường lẫn bậc tam cấp của Hội trường A, phá vỡ hoàn toàn quy luật xa gần!
   * **Giải pháp**: Đưa toàn bộ hàng cây bên kia đường vào `farSidewalkTreesLayer` (nằm **trên** `roadLayer` và `buildingsLayer`, nhưng **dưới** xe cộ trên đường và **dưới** `propsLayer` của vỉa hè phía gần), đặt gốc cây đứng ngay trên lề đường phía xa (`y = roadTopY - 2`) và thu nhỏ tỷ lệ về `scale = 0.72 .. 0.78` đúng quy luật **xa nhỏ – gần to**.

2. **Yêu cầu 2 — Skin Custom tự thêm bằng ảnh nhìn hơi rối và bé (`image_bbdbdf.jpg` tại `x ≈ 1520, y ≈ 640`)**:
   * Quan sát nhân vật ảnh con cua đội mũ ở góc phải dưới của `image_bbdbdf.jpg`:
     * Bức ảnh bị thu nhỏ trong một ô tròn/vuông bo góc bé (`56×56`), bên ngoài lại bọc thêm khung trắng kem dày + 2 lớp viền + 2 cái chân đen ngắn ngủn bên dưới làm bức ảnh bị bó hẹp và rối rắm.
   * **Giải pháp**: Bỏ khung bọc kép và bỏ 2 bàn chân giả; cho phép hiển thị **chính bức ảnh đó to và rộng ra (`maxWidth = 88px, maxHeight = 78px`)** theo đúng tỷ lệ ngang/rộng của ảnh với bo góc nhẹ `8px`, giúp bức ảnh tự thêm hiển thị to, rõ, thoáng đãng trên phố!

3. **Yêu cầu 3 — Mode Cụ Chó: Lần lượt bốc từng người lên, căn chỉnh, rồi bay lên trời theo hình nón (`Center` bay trước, `2 rìa` bay sau)**:
   * Hiện tại ở Phase 4.I, Pha 2 đang nhấc đồng loạt tất cả `chosen` lên cùng một lúc, và Pha 4 cả hàng ngang cùng bay lên phẳng lì.
   * **Giải pháp**:
     * Ở **Pha 2**: Bốc **lần lượt từng người một** (`stagger = 180ms..320ms`) lên bệ hoa đào và trượt vào vị trí căn chỉnh.
     * Ở **Pha 4**: Khi cùng bay lên trời, **Cụ Chó và vị trí chính giữa (`center`) bay vọt lên trước, các vị trí hai bên rìa bay lên trễ dần theo khoảng cách tới tâm**, tạo thành đội hình **Mũi Tên / Hình Nón (`Cone Formation`)** bay vút lên trời!

4. **Yêu cầu 4 — Âm thanh UFO: Thêm âm thanh rung lắc ngay từ lúc bắt đầu & Sửa tiếng hút ù ù điếc tai theo phong cách Tàu Bay *Rick and Morty***:
   * Khi đĩa bay UFO mới xuất hiện và lắc lư trên bầu trời cần có tiếng động cơ đĩa bay rung lắc (*saucer warble & mechanical rattle* học từ chiếc *Space Cruiser* của Rick Sanchez).
   * Khi bật tia hút (`startUfoBeamLoop`), xóa bỏ tiếng ngân liên tục (`continuous high-gain oscillators`) gây ù tai; thay bằng âm thanh **Lượng Tử Phản Trọng Lực (*Quantum Anti-Gravity Shimmer*)** êm ái, âm lượng dịu nhẹ (`gain <= 0.04`), có nhịp xung hạt pha lê trong trẻo.

5. **Yêu cầu 5 — Hiệu ứng Ngôi Sao / Highlight người được chọn trong UFO bị kẹt ở người đầu tiên & Nâng cấp theo phong cách *Rick and Morty***:
   * Kiểm tra `VictimHighlightManager` trong `src/modes/ufo/index.ts`: Đảm bảo vòng lặp cập nhật chạy qua **tất cả `chosenSprites[0..N-1]`** (mỗi người được chọn có 1 bộ hiệu ứng độc lập đi theo tọa độ thực tế của người đó, tuyệt đối không kẹt ở người đầu tiên!).
   * Thiết kế lại hiệu ứng người được chọn thành **Xoáy Cổng Lượng Tử Xanh Ngọc & Vòng Khóa Holo Phản Trọng Lực kiểu *Rick and Morty***.

6. **Yêu cầu 6 — Thiết kế lại Quần Đùi Chấm Bi trong lúc UFO hút cho to rõ hơn**:
   * Mở rộng chiều ngang (`22px`), kéo dài ống quần đùi xuống quá nửa đùi (`17.5px`), và tăng kích thước các chấm bi nhiều màu (`radius = 2.25px`) để nhìn rõ 100% yếu tố quần đùi chấm bi vui nhộn.

---

## PHẦN 3: CODE MẪU SỬA LỖI & NÂNG CẤP CHI TIẾT CHO TỪNG HẠNG MỤC

### 3.1. Code mẫu `4J-01`: Quy Hoạch Hàng Cây Bên Kia Đường Đúng Quy Luật Xa Gần, Không Bị Đường Đè Lên (`src/world/neu-backdrop.ts` & `src/world/props.ts`)

```typescript
// Trong buildNEUBackdropLayers() (src/world/neu-backdrop.ts):
// 1. Xác định rõ các mốc chiều sâu (Depth Planes) từ Xa -> Gần:
// - Bầu trời & Mây xa (skyLayer)
// - Dãy tòa nhà trường NEU bên kia đường (buildingsLayer: Hội trường A, dãy nhà pastel, Tòa A2)
// - Vỉa hè & Hàng cây BÊN KIA ĐƯỜNG (farSidewalkTreesLayer) -> Nằm TRƯỚC các tòa nhà nhưng ở BÊN KIA mặt đường nhựa!
// - Lòng đường nhựa xám (roadLayer: từ roadTopY đến sidewalkTopY)
// - Vỉa hè phía gần & Đạo cụ phía gần (propsLayer: ghế đá, trạm buýt 207, quầy Phố Vọng)

// 2. Để mặt đường nhựa (roadLayer) KHÔNG BAO GIỜ chèn lấp nửa dưới của hàng cây bên kia đường:
// Đặt gốc của hàng cây bên kia đường tại `farTreeBaseY = roadTopY + 2` (ngay sát mép lề đường bên kia),
// và thêm `farSidewalkTreesLayer` nằm TRÊN `roadLayer` (hoặc vẽ mặt đường nhựa dưới gốc cây bên kia đường)
// nhưng có zIndex THẤP HƠN xe buýt chạy trên đường và THẤP HƠN toàn bộ vỉa hè phía gần (`propsLayer`)!

const farSidewalkTreesLayer = new Container();
farSidewalkTreesLayer.label = 'farSidewalkTreesLayer';

// Quy luật Xa Gần (Perspective Scale):
// Cây ở bên kia đường (ở xa) có kích thước nhỏ hơn (scale = 0.72 .. 0.78),
// đặt tại các khoảng trống hài hòa giữa Hội trường A và Tòa A2, không che biển hiệu tòa nhà:
const farTreeBaseY = roadTopY + 3;
const farTreesConfig: Array<{ xRatio: number; scale: number }> = [
  { xRatio: 0.22, scale: 0.76 }, // Bên phải Hội trường A (bên kia đường)
  { xRatio: 0.39, scale: 0.72 }, // Khoảng thoáng giữa phố (bên kia đường)
  { xRatio: 0.57, scale: 0.74 }, // Khoảng thoáng trung tâm phải (bên kia đường)
  { xRatio: 0.74, scale: 0.76 }, // Bên trái Tòa nhà A2 (bên kia đường)
];

for (const ft of farTreesConfig) {
  const tree = createCherryBlossomTree(ft.scale);
  tree.position.set(Math.round(width * ft.xRatio), farTreeBaseY);
  farSidewalkTreesLayer.addChild(tree);
}

// Đảm bảo thứ tự addChild trong backdrop từ Xa đến Gần:
// 1. skyLayer
// 2. buildingsLayer (Hội trường A, Tòa A2...)
// 3. roadSurfaceLayer (mặt đường nhựa xám bên dưới)
// 4. farSidewalkTreesLayer (Hàng cây bên kia đường — gốc đặt trên lề đường xa farTreeBaseY, tán cây vươn cao không bị đường cắt!)
// 5. roadTrafficLayer (Xe buýt 207 chạy trên lòng đường -> đi ngang qua trước hàng cây bên kia đường đúng chuẩn xa gần!)
// 6. nearSidewalkLayer & propsLayer (Vỉa hè lát gạch trắng phía gần, ghế đá, trạm chờ buýt, xe bánh mì)
```

---

### 3.2. Code mẫu `4J-02`: Thiết Kế Lại Skin Custom Tự Thêm Bằng Ảnh — Hiển Thị Bức Ảnh To Rộng, Xóa Khung Nhỏ Rối Mắt (`src/world/character-builder.ts` & `src/world/person-sprite.ts`)

```typescript
// Trong src/world/character-builder.ts — Thay thế hàm buildCustomImageRig(dataUrl: string):
export interface CustomImageRig {
  container: Container;
  cardContainer: Container;
  photoSprite: Sprite;
  sweatDrop: Graphics;
  phase: number;
  playWalk(delta: number): void;
  playPanic(delta: number): void;
  playFlail(delta: number): void;
  playDangle(delta: number): void;
  resetPose(): void;
}

/**
 * 4J-02: Hiển thị nhân vật Custom bằng ảnh TO, RỘNG, SẠCH MẮT (Không khung tròn bé, không chân giả rối mắt)
 * - Cho phép bức ảnh hiển thị rộng tới 88x78 px theo đúng tỷ lệ tự nhiên của ảnh.
 * - Đặt tâm đáy của bức ảnh tại mặt đất (y = 46) để bức ảnh đứng vững chãi và thực hiện các động tác nhún nhảy trực tiếp.
 */
export function buildCustomImageRig(dataUrl: string): CustomImageRig {
  const container = new Container();
  container.sortableChildren = true;

  // Container chính của bức ảnh: đặt neo ở sát mặt đất (0, 44) để co giãn Squash & Stretch từ chân lên cực mượt!
  const cardContainer = new Container();
  const baseAnchorY = 44;
  cardContainer.position.set(0, baseAnchorY);
  cardContainer.zIndex = 20;

  // Kích thước hiển thị mặc định TO & RỘNG (82x72 px — lớn gấp đôi khung 56x56 cũ!):
  let displayW = 82;
  let displayH = 72;
  const cornerR = 8; // Bo góc nhẹ hiện đại, KHÔNG bo tròn bé!

  // Viền mỏng gọn gàng ôm sát bức ảnh (chỉ 1 lớp viền mảnh 2px, không làm rối ảnh):
  const borderGfx = new Graphics();
  const maskGfx = new Graphics();

  const photoSprite = new Sprite(Texture.EMPTY);
  photoSprite.anchor.set(0.5, 1.0); // Neo tại chính giữa cạnh đáy của bức ảnh!
  photoSprite.position.set(0, 0);
  photoSprite.mask = maskGfx;

  const redrawFrameForSize = (w: number, h: number): void => {
    displayW = w;
    displayH = h;
    maskGfx.clear();
    maskGfx.roundRect(-w * 0.5, -h, w, h, cornerR).fill({ color: 0xffffff });

    borderGfx.clear();
    borderGfx
      .roundRect(-w * 0.5 - 1.5, -h - 1.5, w + 3, h + 3, cornerR + 1)
      .fill({ color: 0xFFF7F2, alpha: 0.15 })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
  };

  // Khởi tạo khung rộng mặc định trước khi ảnh decode xong:
  redrawFrameForSize(displayW, displayH);
  photoSprite.width = displayW;
  photoSprite.height = displayH;

  // Giọt mồ hôi hoạt hình nhỏ ở góc trên bên phải bức ảnh (chỉ hiện khi hoảng loạn/vùng vẫy):
  const sweatDrop = new Graphics();
  sweatDrop
    .moveTo(0, -6)
    .quadraticCurveTo(5, 1, 0, 6)
    .quadraticCurveTo(-5, 1, 0, -6)
    .closePath()
    .fill({ color: 0x98E4D6 })
    .stroke({ color: 0x6B3A5B, width: 1.8 });
  sweatDrop.position.set(displayW * 0.5 + 6, -displayH + 8);
  sweatDrop.visible = false;

  cardContainer.addChild(borderGfx, maskGfx, photoSprite, sweatDrop);
  container.addChild(cardContainer);

  // Nạp ảnh bất đồng bộ chuẩn PixiJS v8 & Tự động giữ tỷ lệ RỘNG TO của bức ảnh:
  if (typeof Image !== 'undefined' && dataUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const applyLoadedImage = () => {
      try {
        const tex = Texture.from(img);
        tex.source.update?.();
        photoSprite.texture = tex;

        const iw = img.naturalWidth || img.width || 82;
        const ih = img.naturalHeight || img.height || 72;
        const aspect = iw / Math.max(1, ih);

        // Cho phép ảnh rộng tới 90px và cao tới 80px tùy theo tỷ lệ ảnh gốc:
        let targetW = 84;
        let targetH = Math.round(targetW / aspect);
        if (targetH > 80) {
          targetH = 80;
          targetW = Math.round(targetH * aspect);
        }
        targetW = Math.max(68, Math.min(92, targetW));
        targetH = Math.max(60, Math.min(82, targetH));

        redrawFrameForSize(targetW, targetH);
        photoSprite.width = targetW;
        photoSprite.height = targetH;
        sweatDrop.position.set(targetW * 0.5 + 6, -targetH + 8);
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

  const rig: CustomImageRig = {
    container,
    cardContainer,
    photoSprite,
    sweatDrop,
    phase: Math.random() * Math.PI * 2,

    // 1. Đi bộ: Bức ảnh nhún nhảy đàn hồi (Jelly Bounce) & lắc lư qua lại trên phố:
    playWalk(delta: number): void {
      this.phase += delta * 0.19;
      const bounce = Math.abs(Math.sin(this.phase)) * 6.0;
      const squash = Math.cos(this.phase * 2) * 0.06;

      cardContainer.position.set(0, baseAnchorY - bounce);
      cardContainer.rotation = Math.sin(this.phase) * 0.09;
      cardContainer.scale.set(1 + squash, 1 - squash);
      sweatDrop.visible = false;
    },

    // 2. Chạy hoảng loạn: Bức ảnh nhảy dựng liên hồi & lắc mạnh:
    playPanic(delta: number): void {
      this.phase += delta * 0.45;
      const hop = Math.abs(Math.sin(this.phase)) * 11.0;
      const stretch = Math.sin(this.phase * 2) * 0.11;

      cardContainer.position.set(Math.sin(this.phase * 2) * 2.2, baseAnchorY - hop);
      cardContainer.rotation = Math.sin(this.phase * 1.5) * 0.22;
      cardContainer.scale.set(1 - stretch * 0.65, 1 + stretch);
      sweatDrop.visible = true;
    },

    // 3. Vùng vẫy khi bị bắt / bị hút:
    playFlail(delta: number): void {
      this.phase += delta * 0.50;
      cardContainer.position.set(
        Math.sin(this.phase * 2.2) * 3.0,
        baseAnchorY - 6 + Math.cos(this.phase * 2.0) * 3.5
      );
      cardContainer.rotation = Math.sin(this.phase * 1.8) * 0.30;
      const jelly = Math.sin(this.phase * 2.5) * 0.12;
      cardContainer.scale.set(1 + jelly, 1 - jelly);
      sweatDrop.visible = true;
    },

    // 4. Treo lơ lửng dưới Càng Gắp:
    playDangle(delta: number): void {
      this.phase += delta * 0.24;
      cardContainer.position.set(0, baseAnchorY);
      cardContainer.rotation = Math.sin(this.phase) * 0.14;
      cardContainer.scale.set(0.96, 1.05);
      sweatDrop.visible = true;
    },

    resetPose(): void {
      cardContainer.position.set(0, baseAnchorY);
      cardContainer.rotation = 0;
      cardContainer.scale.set(1, 1);
      sweatDrop.visible = false;
    },
  };

  return rig;
}
```

Đồng thời trong `src/core/db.ts` (hoặc nơi resize ảnh upload): Tăng độ phân giải lưu trữ `avatarDataUrl` lên `256×256` (thay vì `128×128`) và giữ nguyên tỷ lệ khung hình gốc (`contain`/`cover` thông minh) để khi hiển thị ở kích thước `88×78 px` bức ảnh sắc nét tuyệt đối!

---

### 3.3. Code mẫu `4J-03`: Mode Cụ Chó — Lần Lượt Bốc Từng Người Lên, Căn Chỉnh Đội Hình & Cùng Bay Lên Trời Theo Hình Nón (`src/modes/aura-dog/index.ts`)

```typescript
// Trong src/modes/aura-dog/index.ts:

/**
 * 4J-03: Tính toán thông số trễ pha cho:
 * 1. Pha 2 (Sequential Lift): Bốc LẦN LƯỢT từng người lên bệ hoa đào và căn chỉnh đội hình.
 * 2. Pha 4 (Cone Ascension): Cùng bay lên trời nhưng phần CENTER bay lên trước, 2 RÌA bay lên sau tạo HÌNH NÓN!
 */
export function computeAuraDogSequentialAndConeMetrics(
  slotX: number,
  index: number,
  total: number,
  centerX = 960,
  maxHalfSpan = 750
): {
  sequentialLiftStartRatio: number; // Thời điểm bắt đầu bốc người thứ `index` trong Pha 2 (0 -> 0.55)
   sequentialLiftEndRatio: number;   // Thời điểm người thứ `index` vào xong vị trí căn chỉnh (0.45 -> 1.0)
  coneNormalizedDist: number;       // Khoảng cách chuẩn hóa từ tâm ra 2 rìa: 0 (ở tâm) -> 1 (ở ngoài cùng 2 rìa)
  coneAscendStartRatio: number;     // Trễ xuất phát bay lên trời trong Pha 4: 0 (ở tâm bay trước) -> 0.36 (ở 2 rìa bay sau)
  coneVerticalLeadPx: number;       // Độ vươn cao dẫn đầu của phần tâm so với 2 rìa khi đang bay tạo mũi hình nón
} {
  // 1. Pha 2 — Lần lượt bốc từng người một (Sequential Stagger):
  const staggerSpan = total <= 1 ? 0 : 0.54; // Dành 54% đầu của Pha 2 để khởi phát lần lượt từng người
  const sequentialLiftStartRatio = total <= 1 ? 0 : (index / (total - 1)) * staggerSpan;
  const sequentialLiftEndRatio = Math.min(1.0, sequentialLiftStartRatio + 0.46);

  // 2. Pha 4 — Đội hình Hình Nón (Center bay lên trước, 2 rìa bay lên sau):
  const distFromCenter = Math.abs(slotX - centerX);
  const coneNormalizedDist = total <= 1 ? 0 : Math.min(1, distFromCenter / Math.max(120, maxHalfSpan));

  // Người ở chính giữa (coneNormalizedDist = 0) bay ngay tại t = 0;
  // Người ở càng xa về 2 rìa (coneNormalizedDist -> 1) bay trễ hơn tới 36% thời lượng pha bay!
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
```

**Cách áp dụng trong 4 Pha của `AuraDogMode.run()` (`src/modes/aura-dog/index.ts`)**:
* **Pha 1 (`1050ms` — Cụ Chó Giáng Lâm Giữa Màn Hình)**: Cụ Chó bay vào `(centerX = 960, dogHoverY = 235)`.
* **Pha 2 (`1400ms + Math.min(1200, chosen.length * 160)` — LẦN LƯỢT BỐC LÊN & CĂN CHỈNH ĐỘI HÌNH)**:
  - Với mỗi mục tiêu `slot[i]` tại tiến độ `t ∈ [0, 1]` của Pha 2:
    - Nếu `t < slot.sequentialLiftStartRatio`: Nhân vật vẫn đứng ở vị trí cũ dưới đất, chưa bị bốc.
    - Ngay khi `t >= slot.sequentialLiftStartRatio`: Phát nhẹ tiếng chuông/hào quang (`audio.play('claw_grip')` / `playSparkle` một lần cho mỗi người), bật `showWinnerNamePill(victim)`, hiện Bệ Hoa Đào dưới chân và nội suy mượt `localT = (t - startRatio) / (endRatio - startRatio)` theo hàm `easeOutBack` để nhấc người đó từ mặt đất lên đúng tọa độ đội hình `(slot.targetX, slot.targetY)`!
* **Pha 3 (`1500ms` — Căn Chỉnh Xong & Tỏa Aura Hoa Đào Xoáy Nhỏ Mờ Ảo Vibe Sư Phụ Oogway)**:
  - Cả đội hình đã xếp ngay ngắn trên bệ hoa dưới Cụ Chó, đồng loạt tỏa hào quang linh khí và 12 cánh hoa đào nhỏ mờ ảo xoáy tròn quanh từng người.
* **Pha 4 (`1650ms` — Cùng Bay Lên Trời Theo Đội Hình Hình Nón)**:
  - Cụ Chó ở chính giữa (`x = 960`) bay vút lên đầu tiên làm đỉnh chóp của Hình Nón!
  - Các nhân vật ở chính giữa (`coneAscendStartRatio ≈ 0`) bay vọt lên ngay theo Cụ Chó, sau đó các nhân vật ở hai bên cánh (`coneAscendStartRatio` lớn hơn) mới lần lượt bứt tốc bay lên theo, tạo thành **đội hình Mũi Tên / Hình Nón (`Λ`)** vươn thẳng lên bầu trời (`y -> -220`)!

---

### 3.4. Code mẫu `4J-04`: Âm Thanh UFO Học Tập Từ Chiếc Tàu Bay Của *Rick and Morty* — Có Tiếng Rung Lắc Từ Lúc Bắt Đầu & Sửa Tiếng Hút Không Còn Ù Ù Điếc Tai (`src/audio/sound-effects.ts`)

```typescript
// Trong class SoundEffectsManager (src/audio/sound-effects.ts):

/**
 * 4J-04A: Âm thanh Tàu Bay UFO xuất hiện & Rung Lắc ngay từ lúc bắt đầu (Rick and Morty Space Cruiser Wobble)
 * - Kết hợp tiếng Saucer FM Warble ("wu-wu-wu-wu" đặc trưng của chiếc tàu bay tự chế của Rick)
 * - Kèm chuỗi tiếng rung lắc cơ khí vui nhộn (Mechanical Cruiser Rattle/Wobble) khớp với hoạt ảnh tàu lắc lư!
 */
public playUfoHum(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Rick's Space Cruiser Sci-Fi Warble (Sóng Sine 280Hz -> 420Hz -> 310Hz điều biến tần số Vibrato 7.5Hz):
  const cruiserOsc = ctx.createOscillator();
  const cruiserGain = ctx.createGain();
  const vibratoLfo = ctx.createOscillator();
  const vibratoDepth = ctx.createGain();

  cruiserOsc.type = 'sine';
  cruiserOsc.frequency.setValueAtTime(280, now);
  cruiserOsc.frequency.exponentialRampToValueAtTime(420, now + 0.45);
  cruiserOsc.frequency.exponentialRampToValueAtTime(310, now + 1.25);

  // LFO 7.5Hz tạo nhịp lắc lư "wobble-wobble" của đĩa bay khi vừa bay vào:
  vibratoLfo.type = 'sine';
  vibratoLfo.frequency.setValueAtTime(7.5, now);
  vibratoDepth.gain.setValueAtTime(32, now); // Độ lệch tần số ±32Hz rõ nét chất hoạt hình Sci-Fi
  vibratoLfo.connect(vibratoDepth);
  vibratoDepth.connect(cruiserOsc.frequency);

  cruiserGain.gain.setValueAtTime(0.001, now);
  cruiserGain.gain.linearRampToValueAtTime(0.085, now + 0.12);
  cruiserGain.gain.setValueAtTime(0.075, now + 0.85);
  cruiserGain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);

  cruiserOsc.connect(cruiserGain);
  cruiserGain.connect(ctx.destination);

  cruiserOsc.start(now);
  vibratoLfo.start(now);
  cruiserOsc.stop(now + 1.36);
  vibratoLfo.stop(now + 1.36);

  // 2. Tiếng Rung Lắc Thân Tàu (Space Cruiser Mechanical Wobble Clicks — 5 nhịp lắc đầu pha):
  const wobbleTimes = [0.06, 0.20, 0.36, 0.54, 0.74];
  wobbleTimes.forEach((offset, idx) => {
    const t0 = now + offset;
    const rattleOsc = ctx.createOscillator();
    const rattleGain = ctx.createGain();
    rattleOsc.type = 'triangle';
    const baseFreq = idx % 2 === 0 ? 210 : 275;
    rattleOsc.frequency.setValueAtTime(baseFreq, t0);
    rattleOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, t0 + 0.065);

    rattleGain.gain.setValueAtTime(0.001, t0);
    rattleGain.gain.linearRampToValueAtTime(0.055, t0 + 0.01);
    rattleGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);

    rattleOsc.connect(rattleGain);
    rattleGain.connect(ctx.destination);
    rattleOsc.start(t0);
    rattleOsc.stop(t0 + 0.075);
  });
}

/**
 * 4J-04B: Âm thanh Khi UFO Bật Tia Hút (Rick and Morty Anti-Gravity Portal Shimmer)
 * - XÓA BỎ HOÀN TOÀN tiếng kêu ù ù điếc tai (continuous high-gain drone)!
 * - Thay bằng đệm hạ âm siêu êm (gain = 0.032) + chuỗi hạt lượng tử lấp lánh (Portal Sparkle Pulses) dễ chịu.
 */
public startUfoBeamLoop(): void {
  const ctx = this.getAudioContext();
  if (!ctx) return;
  this.stopUfoBeamLoop(0.02);

  const now = ctx.currentTime;
  const masterBeamGain = ctx.createGain();
  // GIẢM ÂM LƯỢNG LIÊN TỤC XUỐNG 0.035 ĐỂ ÊM DỊU TUYỆT ĐỐI, KHÔNG BAO GIỜ GÂY Ù TAI!
  masterBeamGain.gain.setValueAtTime(0.001, now);
  masterBeamGain.gain.linearRampToValueAtTime(0.035, now + 0.3);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(680, now);
  filter.Q.setValueAtTime(1.2, now);

  // Chỉ dùng 2 sóng Sine mềm ở quãng trầm-trung ấm áp (220Hz & 330Hz) qua bộ lọc 680Hz:
  const oscWarm = ctx.createOscillator();
  const oscShimmer = ctx.createOscillator();
  oscWarm.type = 'sine';
  oscShimmer.type = 'sine';
  oscWarm.frequency.setValueAtTime(220, now);
  oscShimmer.frequency.setValueAtTime(330, now);

  // LFO điều biến biên độ nhẹ nhàng (nhịp thở cổng lượng tử 2.4Hz):
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(2.4, now);
  lfoGain.gain.setValueAtTime(8, now);
  lfo.connect(lfoGain);
  lfoGain.connect(oscShimmer.frequency);

  oscWarm.connect(filter);
  oscShimmer.connect(filter);
  filter.connect(masterBeamGain);
  masterBeamGain.connect(ctx.destination);

  oscWarm.start(now);
  oscShimmer.start(now);
  lfo.start(now);

  this.ufoBeamNodes = {
    osc1: oscWarm,
    osc2: oscShimmer,
    lfo,
    filter,
    gain: masterBeamGain,
  };
}
```

Đồng thời trong `playLaserBeam()` (`src/audio/sound-effects.ts`), giảm gain cực đại xuống `0.045` và dùng chuỗi 3 nốt chuông lượng tử ngắn (`528Hz -> 792Hz -> 1056Hz`, mỗi nốt dài `110ms`) thay vì tiếng còi kéo dài, đảm bảo hiệu ứng âm thanh khi hút nghe thanh thoát, hiện đại và dễ chịu!

---

### 3.5. Code mẫu `4J-05`: Sửa Lỗi Đám Sao Bị Kẹt Ở Người Đầu Tiên & Thiết Kế Hiệu Ứng Người Được Chọn Theo Phong Cách Lượng Tử *Rick and Morty* (`src/modes/ufo/index.ts`)

```typescript
// Trong class VictimHighlightManager (src/modes/ufo/index.ts):
// 1. NGUYÊN NHÂN KẸT Ở NGƯỜI ĐẦU TIÊN:
// Kiểm tra hàm `attachToVictims(victims: PersonSprite[])` và `update(elapsedSec: number)`:
// Phải lưu danh sách `this.trackedVictims = [...victims]` và tạo 1 `Graphics` riêng (hoặc vẽ trong vòng lặp `for (let i = 0; i < this.trackedVictims.length; i++)`)
// cho TẤT CẢ các nhân vật trong `this.trackedVictims`! Tuyệt đối không chỉ lấy `victims[0]` và không bỏ qua các nhân vật thứ 2, 3... N!

/**
 * 4J-05: Vẽ Hiệu Ứng Khóa Mục Tiêu & Cổng Xoáy Phản Trọng Lực kiểu RICK AND MORTY
 * cho TỪNG NGƯỜI ĐƯỢC CHỌN (`chosenSprites[0..N-1]`) trong chế độ UFO!
 */
export function drawRickAndMortyVictimAbductionFX(
  gfx: Graphics,
  victimX: number,
  victimFootY: number,
  elapsed: number,
  victimIndex: number,
  abductProgress = 0 // 0 (đang khóa mục tiêu) -> 1 (bay vào cửa hầm UFO)
): void {
  // Khi nhân vật đã chui vào trong cửa hầm UFO (abductProgress >= 0.92) thì ẩn hiệu ứng của người đó:
  if (abductProgress >= 0.92) return;

  const fadeOut = abductProgress > 0.75 ? (0.92 - abductProgress) / 0.17 : 1.0;
  const bodyCenterY = victimFootY - 28;
  const spin = elapsed * 5.2 + victimIndex * 1.3;
  const pulse = 1 + Math.sin(elapsed * 7 + victimIndex) * 0.08;

  // 1. XOÁY CỔNG DỊCH CHUYỂN LƯỢNG TỬ DƯỚI CHÂN (Rick's Green/Mint & Butter Portal Swirl):
  // Đĩa cổng xoáy 3 lớp bất đối xứng đặc trưng của súng Portal Gun trong Rick and Morty:
  gfx.ellipse(victimX, victimFootY + 4, 34 * pulse, 12 * pulse)
    .fill({ color: 0x98E4D6, alpha: 0.42 * fadeOut })
    .stroke({ color: 0x6B3A5B, width: 2.2, alpha: 0.85 * fadeOut });

  const swirlOffX = Math.cos(spin) * 4;
  const swirlOffY = Math.sin(spin) * 1.5;
  gfx.ellipse(victimX + swirlOffX, victimFootY + 4 + swirlOffY, 22 * pulse, 7.5 * pulse)
    .fill({ color: 0xFFE082, alpha: 0.55 * fadeOut })
    .stroke({ color: 0x2EC4B6, width: 2.0, alpha: 0.9 * fadeOut });

  gfx.ellipse(victimX - swirlOffX * 0.6, victimFootY + 4, 11 * pulse, 4 * pulse)
    .fill({ color: 0xFFF7F2, alpha: 0.75 * fadeOut });

  // 2. HAI VÒNG NHẪN NĂNG LƯỢNG LƯỢNG TỬ ĐAN CHÉO QUANH NGƯỜI (Gyroscopic Quantum Containment Rings):
  // Thay cho đám sao cũ bị lỗi, 2 vòng nhẫn plasma cùng 6 quả cầu năng lượng xoay 3D quanh từng người được chọn:
  for (let r = 0; r < 2; r++) {
    const ringY = bodyCenterY + (r === 0 ? -6 : 8) + Math.sin(spin + r * Math.PI) * 4;
    const ringRx = (r === 0 ? 27 : 24) * pulse;
    const ringRy = 8.5 * pulse;
    const ringColor = r === 0 ? 0x98E4D6 : 0xF72585;

    gfx.ellipse(victimX, ringY, ringRx, ringRy)
      .stroke({ color: ringColor, width: 2.4, alpha: 0.82 * fadeOut });
  }

  // 3. 6 QUẢ CẦU PLASMA LƯỢNG TỬ (Quantum Portal Orbs) bay xoắn ốc từ chân lên đỉnh đầu của TỪNG người được chọn:
  const orbColors = [0x98E4D6, 0xFFE082, 0xF72585, 0xFFF7F2];
  for (let k = 0; k < 6; k++) {
    const cycle = (elapsed * 1.15 + k / 6 + victimIndex * 0.17) % 1; // 0 (dưới chân) -> 1 (trên đầu)
    const angle = spin * 1.2 + k * ((Math.PI * 2) / 6);
    const radiusX = (28 - cycle * 6) * pulse;
    const ox = victimX + Math.cos(angle) * radiusX;
    const oy = victimFootY + 2 - cycle * 64 + Math.sin(angle) * 4;
    const orbR = (2.8 + Math.sin(cycle * Math.PI) * 1.6) * fadeOut;
    const color = orbColors[k % orbColors.length]!;

    gfx.circle(ox, oy, orbR)
      .fill({ color, alpha: 0.9 * fadeOut })
      .stroke({ color: 0x6B3A5B, width: 1.5, alpha: 0.85 * fadeOut });
  }
}
```

**Lưu ý quan trọng trong `src/modes/ufo/index.ts`**:
* Khi tính tọa độ `victimX` và `victimFootY` cho mỗi `sprite` trong `chosenSprites`:
  ```typescript
  for (let i = 0; i < chosenSprites.length; i++) {
    const sp = chosenSprites[i]!;
    if (!sp.root.visible || sp.root.alpha <= 0.05) continue;
    const vx = sp.root.x;
    const vFootY = sp.getFootY() + sp.getFloatingOffsetY();
    drawRickAndMortyVictimAbductionFX(this.highlightGfx, vx, vFootY, elapsedSec, i, spAbductProgress[i] ?? 0);
  }
  ```
  Nhờ công thức cộng `sp.getFloatingOffsetY()` và duyệt đủ `i = 0 .. chosenSprites.length - 1`, **tất cả những người được chọn (người thứ 1, thứ 2, thứ 3... thứ N)** đều có vòng xoáy lượng tử và quả cầu plasma bám sát theo người mình từ lúc dưới đất đến lúc bay vào đĩa bay!

---

### 3.6. Code mẫu `4J-06`: Thiết Kế Lại Quần Đùi Chấm Bi Trong Lúc UFO Hút — To Rộng, Dài Rõ 2 Ống & Chấm Bi Nổi Bật (`src/world/character-builder.ts`)

```typescript
// Trong src/world/character-builder.ts — Thay thế hàm drawMultiColorPolkaDotBoxerShorts:
/**
 * 4J-06: Quần Đùi Chấm Bi Hoạt Hình Cỡ Lớn (Oversized Cartoon Polka-Dot Boxer Shorts)
 * - Mở rộng bề ngang lên 22px (-11.0 .. +11.0) và kéo dài ống quần xuống 17.5px (từ hipY - 3.5 đến hipY + 14.0)
 * - Có cạp thun vàng bơ (#FFE082), dáng quần đùi 2 ống xòe rộng rõ ràng và 8 chấm bi cỡ lớn (r = 2.25px)
 *   để khi UFO hút tụt quần dài, ai nhìn vào cũng thấy ngay chiếc quần đùi chấm bi siêu hài hước!
 */
export function drawMultiColorPolkaDotBoxerShorts(
  boxersGfx: Graphics,
  hipY: number = HIP_Y // 14.0
): void {
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = 60; // Nằm nổi bật ngay trên 2 chân (30..38), sát dưới gấu áo torso (62)

  const topY = hipY - 3.5;       // 10.5
  const waistBottomY = topY + 3.5; // 14.0
  const legBottomY = hipY + 14.0;  // 28.0 -> Phủ dài xuống quá nửa cẳng chân (tổng chiều cao 17.5px)!
  const crotchY = hipY + 6.5;      // Đũng quần tách rõ 2 ống quần đùi

  // 1. Thân quần đùi 2 ống to rộng (từ x = -11.0 đến +11.0):
  boxersGfx
    .moveTo(-9.8, topY)
    .lineTo(9.8, topY)
    // Ống quần đùi phải xòe rộng ra x = +11.2:
    .lineTo(11.2, legBottomY)
    .lineTo(1.6, legBottomY)
    // Khe chữ Λ tách rõ 2 ống quần đùi ở giữa:
    .lineTo(0, crotchY)
    // Ống quần đùi trái xòe rộng ra x = -11.2:
    .lineTo(-1.6, legBottomY)
    .lineTo(-11.2, legBottomY)
    .closePath()
    .fill({ color: 0xFFF7F2 }) // Nền trắng kem sáng rực
    .stroke({ color: 0x6B3A5B, width: 2.6, join: 'round' });

  // 2. Đai lưng thun (Elastic Boxer Waistband) màu vàng bơ (#FFE082) nổi bật:
  boxersGfx
    .roundRect(-9.8, topY, 19.6, 3.6, 1.5)
    .fill({ color: 0xFFE082 })
    .stroke({ color: 0x6B3A5B, width: 2.0 });

  // 3. 8 Chấm Bi Cỡ Lớn (r = 2.25px) rực rỡ, độ tương phản cao trên cả 2 ống quần đùi:
  const bigPolkaDots: Array<[number, number, number]> = [
    [-6.8, hipY + 3.2, 0xF72585], // Hồng cánh sen đậm (ống trái trên)
    [-3.2, hipY + 5.0, 0x2EC4B6], // Xanh ngọc sáng (ống trái giữa)
    [-7.4, hipY + 9.8, 0xFF758F], // Đỏ san hô (ống trái dưới ngoài)
    [-3.6, hipY + 10.5, 0xFFE082], // Vàng bơ (ống trái dưới trong)
    [3.2,  hipY + 3.5, 0xF72585], // Hồng cánh sen đậm (ống phải trên)
    [6.8,  hipY + 4.8, 0x98E4D6], // Xanh bạc hà (ống phải giữa)
    [3.6,  hipY + 10.2, 0xD8B4E2], // Tím lavender (ống phải dưới trong)
    [7.4,  hipY + 9.8, 0xF72585], // Hồng cánh sen đậm (ống phải dưới ngoài)
  ];

  for (const [dx, dy, dotColor] of bigPolkaDots) {
    boxersGfx
      .circle(dx, dy, 2.25)
      .fill({ color: dotColor })
      .stroke({ color: 0x6B3A5B, width: 1.0, alpha: 0.55 });
  }
}
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4J.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.J — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4J.md` | Đặc tả gốc: `docs/phases/PHASE_4J_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4J-01** | Quy hoạch lại hàng cây bên kia đường theo đúng quy luật gần xa (`farSidewalkTreesLayer`, `scale = 0.72..0.76`, đặt gốc trên lề đường xa không bị lòng đường nhựa chèn lấp) | `design-taste-frontend`, `impeccable` | [ ] | `neu-backdrop.ts`, `props.ts` | Cây bên kia đường hiển thị trọn vẹn gốc & tán, nhỏ hơn phía gần đúng luật xa gần |
| **4J-02** | Thiết kế lại Skin Custom bằng ảnh tự thêm: xóa khung tròn/nhỏ và chân giả rối mắt, mở rộng kích thước hiển thị bức ảnh lên `84×72 px` (tối đa `92×82 px`) giữ đúng tỷ lệ rộng của ảnh | `impeccable`, `animate` | [ ] | `character-builder.ts`, `person-sprite.ts`, `db.ts` | Nhân vật bằng ảnh hiển thị to, rộng, sắc nét, nhún nhảy mượt mà |
| **4J-03** | Nâng cấp Mode Cụ Chó (`aura-dog`): Pha 2 bốc **lần lượt từng người một** lên bệ hoa và căn chỉnh; Pha 4 bay lên trời theo **Đội Hình Hình Nón** (`Center` bay trước, `2 rìa` bay lên sau) | `animate`, `improve-animations` | [ ] | `modes/aura-dog/index.ts` | Bốc từng người nhịp nhàng; bay lên trời tạo mũi tên hình nón đẹp mắt |
| **4J-04** | Thiết kế lại Âm thanh UFO học tập từ Tàu Bay *Rick and Morty*: thêm tiếng rung lắc (*Saucer Warble & Mechanical Wobble*) ngay từ lúc bắt đầu & giảm âm lượng/đổi âm thanh hút sang xung hạt lượng tử êm dịu, 0 còn ù tai | `improve-animations` | [ ] | `sound-effects.ts`, `audio/api.ts`, `modes/ufo/index.ts` | UFO lúc vào có tiếng rung lắc vui tai; lúc hút êm dịu, không còn ù ù điếc tai |
| **4J-05** | Sửa lỗi hiệu ứng ngôi sao bị kẹt ở người đầu tiên trong UFO; thiết kế lại thành hiệu ứng **Cổng Xoáy Lượng Tử & Vòng Khóa Holo Phản Trọng Lực kiểu *Rick and Morty*** đi theo 100% người được chọn | `design-taste-frontend`, `animate`, `review-animations` | [ ] | `modes/ufo/index.ts`, `modes/ufo/beam.ts` | Mọi người được chọn (`chosen[0..N-1]`) đều có cổng xoáy & vòng cầu lượng tử đi theo |
| **4J-06** | Thiết kế lại Quần Đùi Chấm Bi (`drawMultiColorPolkaDotBoxerShorts`) khi UFO hút: tăng bề rộng lên `22px`, chiều dài `17.5px` rõ 2 ống quần đùi & chấm bi cỡ lớn (`r = 2.25px`) | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Quần đùi chấm bi to, dài, nhìn rõ ràng các chấm bi nhiều màu từ xa |
| **4J-07** | Viết bộ Unit Test kiểm định toàn diện Phase 4.J (`test/phase4j-features-and-fixes.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4j-features-and-fixes.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```

---

## PHẦN 5: HƯỚNG DẪN GIT COMMIT & XUẤT TOÀN BỘ MÃ NGUỒN RA 1 FILE TỔNG QUÁT ĐỂ KIỂM TOÁN TỐI ƯU CUỐI CÙNG

Sau khi Coding Agent chạy xong **Phase 4.J** và báo PASS toàn bộ kiểm thử, bạn hãy mở **Windows PowerShell** tại thư mục gốc của dự án và làm theo đúng **2 bước** dưới đây:

### Bước 1: Kiểm tra và Commit toàn bộ code Phase 4.J vào Git

Copy và chạy cụm lệnh sau trong PowerShell:

```powershell
git status
git add -A
git commit -m "feat(phase-4j): perspective trees, wide custom photo avatar, cone aura-dog, rick-and-morty ufo sfx/vfx, oversized polka-dot boxers"
```

### Bước 2: Chạy lệnh PowerShell tạo file tổng quát (`FULL_CODEBASE_SNAPSHOT.txt`) chứa toàn bộ code hiện tại để gửi cho tôi tối ưu

Copy đoạn lệnh **1 dòng duy nhất** dưới đây và dán vào PowerShell. Lệnh này sẽ tự động quét cây thư mục dự án và gom toàn bộ nội dung của tất cả các file mã nguồn (`src/`, `test/`, `docs/`, `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html` — tự động loại bỏ `node_modules`, `dist`, `.git` và file ảnh nặng) vào một file duy nhất tên là **`FULL_CODEBASE_SNAPSHOT.txt`** nằm ngay ở thư mục gốc dự án của bạn:

```powershell
$out = "FULL_CODEBASE_SNAPSHOT.txt"; "=== PROJECT TREE ===" | Set-Content $out -Encoding UTF8; Get-ChildItem -Recurse -File | Where-Object { $_.FullName -notmatch '\\(node_modules|dist|\.git|coverage|\.vite)\\' -and $_.Extension -in '.ts','.tsx','.js','.css','.html','.json','.md' -and $_.Name -ne 'package-lock.json' -and $_.Name -ne $out } | ForEach-Object { $_.FullName.Replace((Get-Location).Path + '\', '') } | Add-Content $out -Encoding UTF8; Get-ChildItem -Path src,test -Recurse -File -Include *.ts,*.css | Sort-Object FullName | ForEach-Object { $rel = $_.FullName.Replace((Get-Location).Path + '\', ''); "`n`n================================================================================`nFILE: $rel`n================================================================================`n" | Add-Content $out -Encoding UTF8; Get-Content $_.FullName -Raw -Encoding UTF8 | Add-Content $out -Encoding UTF8 }; Write-Host "Da xuat thanh cong toan bo code ra file: $out" -ForegroundColor Green
```

*(Sau khi chạy xong dòng lệnh trên, bạn chỉ cần **đính kèm (kéo thả) file `FULL_CODEBASE_SNAPSHOT.txt`** vừa được tạo ra ở thư mục gốc vào khung chat tiếp theo cho tôi. Tôi sẽ đọc trực tiếp 100% từng dòng code thực tế trong dự án của bạn để thực hiện đợt tổng điều tra, rửa sạch nợ kỹ thuật và tối ưu hóa cuối cùng!)*
