# ĐẶC TẢ KỸ THUẬT & CODE MẪU THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.G (10 HẠNG MỤC: TÁI CẤU TRÚC HÌNH HỌA CHIBI 2D MẶT RỘNG – CỔ GỌN – TÓC ĐẸP, XÓA BLOCK QUẦN NAM, QUẦN ĐÙI CHẤM BI 2 ỐNG, VÁY QUẦN BAY RẢI RÁC UFO, KÉO TUẦN TỰ MÁY GẮP, TĂNG TỐC CỤ CHÓ & DÀN BẢNG TÊN KHÔNG ĐÈ CHỮ Ở SÓNG THẦN + BỒ NÔNG)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4G_SPEC_AND_PROMPT.md`**
>
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4G.md`**
>
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4G.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

Tài liệu này là bản đặc tả kỹ thuật kèm **Code TypeScript / PixiJS v8 hoàn chỉnh** cho **Phase 4.g** của dự án **"Ai Bị Hút?"**, giải quyết dứt điểm 10 vấn đề thực tế từ 4 ảnh chụp màn hình mới nhất (`image_421074.jpg`, `image_421700.png`, `image_421f3d.jpg`, `image_4222a2.jpg`), dựa trên nghiên cứu chuẩn về **Giải phẫu Hình họa Nhân vật Chibi 2D (2D Chibi Character Proportions & Cut-Out Rigging)**.

## 1. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép đoạn lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.G (10 HẠNG MỤC CHỐT & TÍCH `[x]` TỨC THỜI TỪNG TASK):** Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4G_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4G.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4G.md` với bảng 10 hạng mục (`4G-01` đến `4G-10`) theo đúng mẫu trong Mục 3 của `docs/phases/PHASE_4G_SPEC_AND_PROMPT.md`.
>
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4G.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp! Tuyệt đối không được đợi làm xong hết mới tích `[x]` một lần!
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Mục 2 của `docs/phases/PHASE_4G_SPEC_AND_PROMPT.md` cho cả 10 hạng mục:**
>
>    * **`4G-01` & `4G-02` (`src/world/character-builder.ts` — Nghiên cứu Hình họa Chibi 2D: Mở rộng khuôn mặt bầu bĩnh, làm lại phần Cổ gọn sạch đúng Layer, cân đối tỷ lệ cơ thể & vẽ lại toàn bộ Tóc đẹp không bó hẹp mặt):**
>
>      * **Tỷ lệ Chibi 2 đầu chuẩn (`2.1-Head Chibi Ratio`)**: Mở rộng đầu thành hình bầu dục ngang phúng phính (`headRx = 15.5px`, `headRy = 13.0px`, tức rộng `31px` x cao `26px`, đặt tại `headY = -27`), giúp khuôn mặt rộng rãi, sáng sủa, lộ trọn 2 má hồng và đôi mắt to tròn (không còn bị bé tí như Ảnh 1!).
>
>      * **Làm lại phần Cổ (`neck`) gọn sạch 100%, xóa hết các chi tiết thừa sai layer**: Xóa bỏ mọi đường viền cổ áo/dây chuyền/khối cổ vẽ đè lên cằm hoặc ngực! Chỉ vẽ **1 khối cổ nhỏ gọn duy nhất (`width = 6.5px, height = 6px` tại `y = -16.5`) đặt ở `zIndex = 55` nằm KẸP PHÍA SAU cả Đầu (`head.zIndex = 70`) lẫn Thân Áo (`torso.zIndex = 62`)** để cằm gối tự nhiên lên cổ áo, không bao giờ có nét thừa vớ vẩn ở cổ!
>
>      * **Thiết kế lại toàn bộ Tóc Nam & Nữ theo nguyên lý "Outer Cranial Volume & Open Cheek Framing"**: Tóc phải phồng ra **bên ngoài hộp sọ (`x` từ `-18` đến `+18`, đỉnh tóc `y = -42`)**, phần mái trước uốn lượn mềm mại bằng các lọn cong tự nhiên ở vùng trán cao (`y <= -7.5`), và **2 bên mai tóc chỉ nằm ở rìa ngoài (`|x| >= 13.8`)**, tuyệt đối không lấn vào vùng má `x ∈ [-13.5, +13.5]` để gương mặt luôn rộng thoáng!
>
>    * **`4G-03` (`src/world/character-builder.ts`, `src/world/person-sprite.ts` — Xóa tận gốc khối block thừa ở quần nhân vật Nam):**
>
>      * Truy tìm và **xóa sạch 100% lệnh vẽ hình chữ nhật quần cũ trong `bottoms` / `waistband`** đang bị lệch tọa độ làm lòi 1 cục vuông bên hông đùi nhân vật Nam (như ở `Nhật Minh`, `Quốc Anh`, `Anh Tuấn` trong Ảnh 1).
>
>      * Phần nối đũng quần (`pelvisBridge`) của Nam bắt buộc căn giữa tuyệt đối tại `x = -6.8 .. +6.8` (rộng `13.6px`, **nhỏ hơn bề ngang 2 ống quần `15.4px` và nhỏ hơn bề ngang áo `17.6px`**) và nằm ở `zIndex = 48` (dưới `torso` `zIndex = 62`), đảm bảo không bao giờ có bất kỳ block nào thò ra bên hông! Immediately mark `[x]` on `4G-03` once verified.
>
>    * **`4G-04` (`src/world/character-builder.ts`, `src/world/person-sprite.ts`, `src/modes/ufo/gags.ts`, `src/modes/ufo/index.ts` — Khi UFO hút: Váy Nữ phải bị hút bay lên như quần Nam (không để váy thành layer sau chân!) & Khôi phục quần/váy bay lơ lửng RẢI RÁC trên không):**
>
>      * Sửa ngay lỗi ở Ảnh 2: Khi UFO bắt đầu hút (Giai đoạn 2), **chân váy ngoài (`skirt`) của nhân vật Nữ PHẢI BỊ HÚT BAY HẾT LÊN KHÔNG TRUNG (`skirt.visible = false`) giống hệt như quần dài của Nam**, tuyệt đối không đẩy `skirt` ra layer phía sau 2 chân nhìn như áo choàng lỗi!
>
>      * Khi váy ngoài đã bay lên, nhân vật Nữ lộ **Quần Đùi Mặc Trong Váy (`femaleInnerShorts`: rõ 2 ống quần đùi màu hồng phấn `#FFC2D1` viền `#6B3A5B`)** và lấy 2 tay che quần đùi bên trong!
>
>      * **Khôi phục & Tối ưu Quần/Váy Bay Lơ Lửng Rải Rác Trên Không (`ScatteredMidAirGarments`)**: Khi UFO hút, các chiếc quần dài (Nam) và chân váy (Nữ) bị hút lên phải **hiển thị rõ ràng và phân bố RẢI RÁC trên không trung** (tự động rải đều vào các tọa độ trống `x ∈ [160, 1760]`, `y ∈ [135, 290]`, dịch lệch khỏi trục đứng của nhân vật tối thiểu `±55px` để **không bao giờ đè lên che mất mặt hay người nhân vật**!).
>
>    * **`4G-05` (`src/world/character-builder.ts` — Thiết kế lại Quần Đùi Chấm Bi Nhiều Màu của Nam: To rõ, chuẩn dáng Quần Đùi RÕ 2 ỐNG):**
>
>      * Sửa lỗi quần đùi chấm bi ở Ảnh 2 nhìn bé tí như bỉm trẻ em!
>
>      * Vẽ **`polkaDotBoxers` là chiếc Quần Đùi Rộng Rãi RÕ 2 ỐNG QUẦN (`width = 16.8px, height = 10.5px`)**: có cạp quần chun, có đường rãnh chữ `Λ` tách rõ **Ống Quần Đùi Trái (`x = -8.2 .. -0.8`)** và **Ống Quần Đùi Phải (`x = +0.8 .. +8.2`)** ôm xuống nửa đùi trên của 2 chân, điểm xuyết **8 chấm bi NHIỀU MÀU rực rỡ** (`#F72585` Hồng cánh sen, `#98E4D6` Xanh mint, `#FFE082` Vàng bơ, `#FF758F` San hô, `#D8B4E2` Tím lavender) trên nền trắng kem `#FFF7F2`!
>
>    * **`4G-06` (`src/modes/ufo/index.ts`, `src/world/person-sprite.ts` — Khóa chuẩn 2 Giai Đoạn UFO: Giai đoạn 1 UFO từ trên trời xuống TẤT CẢ Nam & Nữ đều chạy hoảng loạn mặc nguyên đồ; Giai đoạn 2 UFO bật tia hút mới bay quần/váy rải rác & Nữ che quần đùi trong, Nam vùng vẫy):**
>
>      * Trong **Giai đoạn 1 (UFO đang bay từ trên trời xuống & lượn dò tìm — chưa bật tia hút)**: **100% nhân vật (cả Nam lẫn Nữ)** chạy hoảng loạn (`panicRun`) dưới mặt đất, mặc nguyên quần dài và váy, chưa một ai bị lột đồ hay đứng che váy sớm!
>
>      * Chỉ khi bước sang **Giai đoạn 2 (UFO dừng lại mở cửa bụng và BẮT ĐẦU BẬT TIA HÚT)**: Quần dài Nam và Váy Nữ mới đồng loạt bay lên lơ lửng rải rác trên không trung; mọi người bị nhấc bổng khỏi mặt đất; Nam mặc quần đùi chấm bi nhiều màu 2 ống khua tay múa chân liên tục (`ufoMaleFlail`), Nữ lấy tay che quần đùi bên trong váy và đập chân liên tục (`ufoFemaleCover`).
>
>    * **`4G-07` (`src/modes/claw/index.ts` — Mode Máy Gắp Thú: Kéo TỪNG NGƯỜI LÊN MỘT với khoảng cách giữa các lần kéo ngắn gọn, tổng thời gian hợp lý):**
>
>      * Thay vì kéo đồng loạt tất cả lên cùng lúc quá nhanh, sau khi mở cổng không gian (`1100ms`), cho các càng gắp **kéo tuần tự từng người `chosen[i]` lên một**: thời gian kéo 1 người lên vị trí treo là `750ms`, khoảng cách bắt đầu kéo giữa người thứ $i$ và người thứ $i+1$ là `staggerMs = clamp(Math.round(1700 / Math.max(1, N - 1)), 220, 450)` (cách nhau `220ms–450ms` nối tiếp nhau nhịp nhàng: vừa thấy rõ từng người bị nhấc lên một, vừa giữ tổng thời gian toàn bộ lượt gắp chỉ khoảng `3.2s–4.2s`!).
>
>    * **`4G-08` (`src/modes/aura-dog/index.ts` — Mode Cụ Chó: Tối ưu tốc độ thu người vào giỏ/hồ lô khi bốc nhiều người):**
>
>      * Sửa lỗi khi bốc nhiều người bị chờ lâu do delay tuần tự cộng dồn sau mỗi người!
>
>      * Sau khi nâng các mục tiêu lên Đệm Mây Hồng, thu các nhân vật vào Bao Đựng / Hồ Lô bằng **luồng bay gối đầu nhanh (`Overlapping Fast Stream`)**: thời gian bay vào giỏ của mỗi người là `500ms`, độ trễ lệch pha giữa 2 người liên tiếp tự động co ngắn theo $N$: `staggerMs = N <= 1 ? 0 : Math.min(160, Math.round(850 / (N - 1)))` — đảm bảo dù bốc 2 người hay 15 người thì toàn bộ pha bỏ vào giỏ cũng hoàn tất gọn gàng trong **chưa đầy `1.4 giây`**!
>
>    * **`4G-09` (`src/modes/tsunami/index.ts`, `src/world/scene.ts` — Mode Sóng Thần: Dàn rộng lưới Bong Bóng & Giải va chạm Bảng Tên khi bốc nhiều người để đọc rõ 100% chữ — Ảnh 3):**
>
>      * Sửa triệt để lỗi ở Ảnh 3 (`image_421f3d.jpg`) khi bốc 10–15 người các quả bong bóng co cụm ở giữa màn hình làm bảng tên đè kín lên nhau!
>
>      * Trải rộng lưới bong bóng ra toàn bộ chiều ngang màn hình `x ∈ [180, 1740]` (rộng `1560px`), tối đa `5 bóng / hàng` (khoảng cách ngang giữa 2 tâm bóng $\ge 310\text{px}$), các hàng chẵn/lẻ xếp so le tổ ong (`honeycomb stagger`), kết hợp tự động điều chỉnh cỡ `WinnerNamePill` theo $N$ và hàm **Chống Đè Nhãn (`resolveWinnerPillCollisions`)** trên `topmostWinnerNameHUD` để **100% tên hiển thị trọn vẹn không mất một chữ cái nào**!
>
>    * **`4G-10` (`src/modes/pelican/index.ts`, `src/world/scene.ts` — Mode Bồ Nông: Trải rộng tọa độ thả người & Tách so le Bảng Tên không còn đè chồng lên nhau — Ảnh 4):**
>
>      * Sửa triệt để lỗi ở Ảnh 4 (`image_4222a2.jpg`) khi Bồ Nông thả người rơi sát sạt nhau làm 5 bảng tên đè chồng lên nhau!
>
>      * Phân bổ điểm tiếp đất của $N$ người trải rộng đều khắp chiều ngang con phố `x ∈ [200, 1720]` (khoảng cách giữa 2 người kế tiếp $\ge 260\text{px} - 300\text{px}$ khi $N \le 6$; hoặc chia 2–3 hàng so le độ cao `y` kèm đặt so le độ cao bảng tên chẵn/lẻ khi $N > 6$), đảm bảo **mọi bảng tên tách rời hoàn toàn, đọc rõ 100% họ tên của từng người**!
>
> 4. **Nghiệm thu:** Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run`, kiểm tra trực quan trên trình duyệt thật và xác nhận cả 10 ô trong `docs/handoff/PROGRESS_PHASE_4G.md` đã được tích `[x]`.

## 2. ĐẶC TẢ KỸ THUẬT & CODE MẪU CHI TIẾT CHO 10 HẠNG MỤC (PHASE 4.G)

### 2.1. HẠNG MỤC `4G-01` & `4G-02`: Nghiên Cứu Cấu Trúc Hình Họa Chibi 2D — Mở Rộng Khuôn Mặt Bầu Bĩnh, Làm Lại Cổ Gọn Sạch Đúng Layer, Cân Đối Tỷ Lệ Người & Thiết Kế Lại Toàn Bộ Tóc (`src/world/character-builder.ts`)

#### A. Kết quả Nghiên cứu Cấu trúc Hình họa Chibi 2D ([Clip Studio Chibi Proportion Guide](https://www.google.com/search?q=https%3A%2F%2Ftips.clip-studio.com%2Fen-us%2Farticles%2F4829), [How to Draw a Chibi Face & Hair](https://www.google.com/search?q=https%3A%2F%2Fdrawcartoonstyle.com%2Fhow-to-draw-a-chibi-face%2F), [2D Character Cut-Out Rigging](https://www.google.com/search?q=https%3A%2F%2Fwww.skillshare.com%2Fen%2Fclasses%2Fanimating-with-character-rigging%2F1435213963)):

Tại sao nhân vật ở Ảnh 1 (`image_421074.jpg`) nhìn mặt bé tí, tỷ lệ người bị lệch, cổ nhiều nét vớ vẩn và tóc xấu?

1. **Lỗi Khuôn mặt quá hẹp (`Face Width Squish`)**:

   * Hình đầu hiện tại vẽ gần như tròn nhỏ (`r = 13px`), sau đó hai lọn tóc mai của `frontHairGfx` lại vẽ dày cộp đè vào trong mặt tới tận `x = ±9.5px`, làm chiều ngang khuôn mặt lộ ra chỉ còn `~18px` — bé hơn cả cái cổ và thân áo!

   * **Chuẩn Hình họa Chibi 2D**: Đầu nhân vật Chibi phải là **Hình Elip Bầu Ngang / Squircle có 2 má phúng phính (`headWidth = 31px` tức `rx = 15.5px`, `headHeight = 26px` tức `ry = 13.0px`)**, rộng gấp `1.75 lần` bề ngang thân áo (`torsoWidth = 17.6px`).

   * Toàn bộ vùng mặt từ `x = -13.5` đến `x = +13.5` **PHẢI ĐỂ TRỐNG 100% CHO LÀN DA MẶT**, tuyệt đối không vẽ tóc đè vào vùng má này!

2. **Lỗi Phần Cổ nhiều chi tiết thừa & Sai Layer (`Neck Layer Clutter`)**:

   * Ở Ảnh 1, giữa đầu và áo có tới 3 lớp nét vẽ chồng lên nhau (hình trụ cổ + hình cổ áo chữ V/tròn + đường viền vai áo + viền cằm), lại đặt `neck.zIndex` hoặc `collar.zIndex` cao hơn `head`/`torso`, tạo ra một đống nét đen rối rắm ngay dưới cằm!

   * **Chuẩn Rigging 2D**:

     * Xóa sạch mọi hình vẽ cổ áo (`collar`) rườm rà tách rời!

     * Chiếc cổ (`neckGfx`) chỉ là một khối trụ bo góc nhỏ gọn (`width = 6.4px, height = 6px` tại `x = -3.2, y = -17.5`) có **`zIndex = 55` — NẰM PHÍA SAU CẢ THÂN ÁO (`torso.zIndex = 62`) LẪN ĐẦU (`head.zIndex = 70`)**!

     * Đáy cằm của `head` (`y = -14.0`) phủ nhẹ qua mép trên của `neck`, và mép trên của `torso` (`y = -15.5`) phủ nhẹ qua mép dưới của `neck` $\rightarrow$ Phần cổ nối giữa đầu và thân **chỉ lộ ra một khe da cổ thanh thoát `1.5px` không có bất kỳ nét viền ngang thừa thãi nào**!

3. **Lỗi Tóc xấu như đội mũ bơi / bìa cứng (`Hair Silhouette & Bangs`)**:

   * Tóc đẹp trong Chibi 2D bắt buộc phải tuân thủ 3 nguyên tắc:

     1. **Độ phồng hộp sọ ngoài (`Outer Cranial Volume`)**: Vòm tóc ngoài phải phình rộng hơn đầu `2.5px – 3.5px` (`x` từ `-18` đến `+18`, đỉnh tóc `y = -42`), ôm vòng qua đỉnh sọ.

     2. **Mái tóc phân lọn mềm mại (`Tapered Curved Bangs`)**: Thay vì 1 đường cắt ngang cứng đờ như mũ bảo hiểm, mái tóc phải có 2–3 lọn cong mềm (`quadraticCurveTo` / `bezierCurveTo`) nằm ở vùng trán cao (`y` từ `-39` đến `-35`, tức trong hệ tọa độ tâm đầu `(0, -27)` là `localY ∈ [-12, -8.0]`), lộ rõ 100% đôi mắt (`localY = -2.0`) và đôi má bầu bĩnh!

     3. **Mai tóc ôm ngoài rìa má (`Outer Temple Framing`)**: Hai lọn tóc mai chỉ được nằm ở `|x| ∈ [13.8, 18.0]`, ôm sát rìa ngoài của khuôn mặt bầu bĩnh!

#### B. Bảng Tọa Độ & Tỷ Lệ Giải Phẫu Chibi 2D Chuẩn Hóa (`Total Height = 56px`, Gốc `(0, 0)` tại mặt đất giữa 2 bàn chân):

| Bộ phận | Tọa độ Y (so với mặt đất `0`) | Kích thước (`Rộng × Cao`) | `zIndex` chuẩn | Ghi chú Hình họa | 
| ----- | ----- | ----- | ----- | ----- | 
| **`backHair`** (Tóc lớp sau) | `y = -27` (gắn theo `head`) | `36px × 28px` | **`10`** | Nằm sau cùng, tạo độ dày tóc sau gáy / bím tóc | 
| **`leftArm` / `rightArm`** | Vai tại `x = ±9.2, y = -14` | `5.8px × 12.5px` | **`20` / `80`** | Pivot tại đỉnh vai `(0, 0)` | 
| **`leftLeg` / `rightLeg`** | Hông tại `x = ±4.2, y = -4` | `7.0px × 14.0px` | **`30` / `38`** | Pivot tại khớp hông `(0, 0)`, bàn chân chạm `y = +10` | 
| **`pelvisBridge` / `boxers`** | `y = -6.5` | `13.6px × 6.0px` (hoặc `16.8px × 10.5px`) | **`48` / `50`** | Nằm **DƯỚI `torso` (`62`)**, trên 2 chân (`30..38`) | 
| **`femaleSkirt`** | `y = -6.0` | Eo `16px`, Gấu váy `26px`, Cao `11px` | **`52`** | Nằm **TRÊN 2 chân (`38`)**, **DƯỚI `torso` (`62`)** | 
| **`neck`** (Cổ) | `y = -17.5` | `6.4px × 6.0px` | **`55`** | **Nằm KẸP DƯỚI cả `torso` (`62`) và `head` (`70`)!** | 
| **`torso`** (Thân áo) | `y = -15.8` đến `-3.8` | `17.6px × 12.0px` (bo góc `5px`) | **`62`** | Che kín mép dưới cổ & mép trên cạp quần | 
| **`head`** (Khuôn mặt bầu) | Tâm `(0, -27.0)` | **`31.0px × 26.0px`** (`rx=15.5, ry=13.0`) | **`70`** | Mặt rộng bầu bĩnh, mắt tại `localY = -1.8`, má hồng `x = ±9.2` | 
| **`frontHair`** (Tóc mái) | Tâm `(0, -27.0)` (trong `head`) | Vòm ngoài `36px`, Mái `localY <= -7.8` | **`75`** | Lộ 100% mặt rộng `[-13.5, +13.5]` và lộ 100% mắt | 

#### C. Code mẫu hoàn chỉnh cho Cấu trúc Đầu Bầu Rộng, Cổ Kẹp Giữa & 10 Kiểu Tóc Chibi Mới trong `src/world/character-builder.ts`:

```
// Trong src/world/character-builder.ts:

// 1. VẼ CỔ (neckGfx) VÀ THÂN ÁO (torsoGfx) SẠCH SẼ 100%, KHÔNG CÓ NÉT VỚ VẨN Ở CỔ:
export function drawCleanChibiNeckAndTorso(
  neckGfx: PIXI.Graphics,
  torsoGfx: PIXI.Graphics,
  skinColor: number,
  shirtColor: number
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.4, join: 'round' as const, cap: 'round' as const };

  // A. CỔ (zIndex = 55 — Nằm DƯỚI cả head z=70 và torso z=62):
  // Chỉ là 1 hình trụ nhỏ gọn nối giữa đầu và ngực, không vẽ thêm bất kỳ vòng cổ hay nét cắt ngang nào!
  neckGfx.clear();
  neckGfx
    .roundRect(-3.2, -18.0, 6.4, 6.0, 2.0)
    .fill({ color: skinColor })
    .stroke(strokeOpts);
  neckGfx.zIndex = 55;

  // B. THÂN ÁO (zIndex = 62 — Nằm TRÊN neck z=55 và TRÊN pelvisBridge z=48):
  // Một khối bo tròn mềm mại duy nhất từ y = -15.8 đến y = -3.8 (rộng 17.6px: từ -8.8 đến +8.8)
  torsoGfx.clear();
  torsoGfx
    .roundRect(-8.8, -15.8, 17.6, 12.0, 4.8)
    .fill({ color: shirtColor })
    .stroke(strokeOpts);
  torsoGfx.zIndex = 62;
}

// 2. VẼ KHUÔN MẶT BẦU BĨNH RỘNG RÃI (headGfx, zIndex = 70, đặt tại headContainer.position.set(0, -27)):
export function drawWideChibiHeadAndFace(
  headGfx: PIXI.Graphics,
  skinColor: number,
  isFemale: boolean
): void {
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  headGfx.clear();

  // Hai tai nhỏ xinh ở rìa ngoài x = ±15.2, y = +0.5:
  headGfx
    .circle(-15.2, 0.5, 3.2)
    .circle(15.2, 0.5, 3.2)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Hộp sọ & Khuôn mặt BẦU RỘNG NGANG (Chubby Chibi Oval: rx = 15.5px -> rộng 31px, ry = 13.0px -> cao 26px):
  headGfx
    .ellipse(0, 0, 15.5, 13.0)
    .fill({ color: skinColor })
    .stroke(strokeOpts);

  // Hai má hồng đào (#FF8FAB) bầu bĩnh đặt rộng sang 2 bên má (x = ±9.2, y = +2.2):
  headGfx
    .ellipse(-9.2, 2.2, 3.4, 1.9)
    .ellipse(9.2, 2.2, 3.4, 1.9)
    .fill({ color: 0xFF8FAB, alpha: 0.65 });

  // Đôi mắt Chibi to tròn long lanh đặt rộng tại x = ±5.4, y = -1.5 (rõ ràng, thoáng đãng):
  headGfx
    .ellipse(-5.4, -1.5, 2.3, 2.6)
    .ellipse(5.4, -1.5, 2.3, 2.6)
    .fill({ color: 0x562B46 });

  // Chấm sáng trắng (Eye Catchlight) trong mắt tạo hồn cốt Anime:
  headGfx
    .circle(-6.0, -2.4, 0.95)
    .circle(4.8, -2.4, 0.95)
    .fill({ color: 0xFFF7F2 });

  // Lông mi nhỏ bên ngoài cho nhân vật Nữ:
  if (isFemale) {
    headGfx
      .moveTo(-7.5, -3.2).lineTo(-8.8, -4.2)
      .moveTo(7.5, -3.2).lineTo(8.8, -4.2)
      .stroke({ color: 0x562B46, width: 1.8, cap: 'round' });
  }

  // Miệng cười nhỏ xinh tại y = +3.2:
  headGfx
    .arc(0, 2.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI)
    .stroke({ color: 0x6B3A5B, width: 2.0, cap: 'round' });
}

```

```
// 3. VẼ TÓC CHIBI MỚI (ÔM NGOÀI HỘP SỌ rx=17.5px, LỘ RÕ MẶT RỘNG [-13.5, +13.5] & MẮT Ở y = -1.5):
// Lưu ý: backHairGfx (zIndex = 10) và frontHairGfx (zIndex = 75) cùng đặt trong headContainer (tâm 0,0 của đầu)
export function drawChibiAnimeHairV2(
  backHairGfx: PIXI.Graphics,
  frontHairGfx: PIXI.Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  backHairGfx.clear();
  frontHairGfx.clear();
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  const variant = ((styleIndex % 5) + 5) % 5;

  // QUY TẮC VÀNG CHO KHUÔN MẶT RỘNG (rx = 15.5, ry = 13.0, mắt ở y = -1.5):
  // 1. Vòm tóc trên đỉnh đầu phồng lên tới y = -17.5, bề ngang vòm tóc ra tới x = ±17.2.
  // 2. Đường mái trước trán nằm ở y ∈ [-11.5, -7.2] (cao hơn mắt ít nhất 5px) và uốn lượn mềm mại.
  // 3. Hai bên má từ x = -13.5 đến +13.5 ở độ cao y > -6.5 PHẢI ĐỂ TRỐNG 100% ĐỂ KHUÔN MẶT BẦU RỘNG!

  if (gender === 'nam') {
    switch (variant) {
      case 0: {
        // Nam 0: Fluffy Two-Block Comma Hair (Tóc Hàn Quốc phồng mềm, rẽ ngôi lệch thoáng trán)
        frontHairGfx
          .moveTo(-15.5, -3.5)
          .bezierCurveTo(-18.5, -13, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -13, 15.5, -3.5)
          // Mai phải ôm sát rìa ngoài x = 14.0..15.5:
          .lineTo(14.0, -2.0)
          .lineTo(13.6, -7.5)
          // Mái cong 2 nhịp mềm trên trán (y = -7.5 .. -11.5):
          .quadraticCurveTo(8, -7.0, 3.5, -11.2)
          .quadraticCurveTo(-3, -6.8, -13.6, -7.5)
          .lineTo(-14.0, -2.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Nam 1: Soft Spiky Shonen Hair (Tóc Anime tỉa lọn mềm mại kiểu Hinata/Naruto, vòm tròn đẹp)
        frontHairGfx
          .moveTo(-15.5, -4.0)
          .quadraticCurveTo(-19, -10, -15, -13.5)
          .quadraticCurveTo(-14, -19, -7, -17.5)
          .quadraticCurveTo(0, -21.5, 7, -17.5)
          .quadraticCurveTo(14, -19, 15, -13.5)
          .quadraticCurveTo(19, -10, 15.5, -4.0)
          .lineTo(13.8, -7.5)
          // 3 lọn mái nhỏ mềm mại ở y = -7.2 .. -10.0:
          .quadraticCurveTo(8, -7.0, 4.5, -9.8)
          .quadraticCurveTo(0, -6.8, -4.5, -9.8)
          .quadraticCurveTo(-8, -7.0, -13.8, -7.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Nam 2: Airy Curtain Middle-Part (Tóc 2 mái rẽ ngôi giữa bồng bềnh lãng tử)
        frontHairGfx
          .moveTo(-16.0, -2.5)
          .bezierCurveTo(-18.5, -13, -10, -18.5, 0, -17.5)
          .bezierCurveTo(10, -18.5, 18.5, -13, 16.0, -2.5)
          .lineTo(13.8, -2.5)
          .bezierCurveTo(13.2, -7.5, 6, -8.2, 0, -12.5)
          .bezierCurveTo(-6, -8.2, -13.2, -7.5, -13.8, -2.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Nam 3: Clean Rounded Pompadour (Tóc vuốt phồng vòm tròn hiện đại, lộ trán sáng sủa)
        frontHairGfx
          .moveTo(-15.2, -4.5)
          .bezierCurveTo(-17.5, -15, -8, -19.5, 2, -19.0)
          .bezierCurveTo(12, -18.5, 17.5, -14, 15.2, -4.5)
          .lineTo(13.6, -7.5)
          .bezierCurveTo(6, -10.2, -6, -10.2, -13.6, -7.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Nam 4 (Plot Twist): TÓC HOÀNG CỬU BẢO — Quả Đầu Lúa Đổ Miền Quê + Đuôi Gà Mullet (Bản Tinh Chỉnh Cân Đối)
        backHairGfx
          .moveTo(9, 3)
          .quadraticCurveTo(20, 5, 22, 11)
          .quadraticCurveTo(14, 12, 10, 7)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Chân tóc fade tím mận (#562B46) ôm gọn đỉnh trán (y = -8.5 .. -15):
        frontHairGfx
          .moveTo(-14.5, -6.5)
          .bezierCurveTo(-16, -15, 16, -15, 14.5, -6.5)
          .bezierCurveTo(8, -9.5, -8, -9.5, -14.5, -6.5)
          .closePath()
          .fill({ color: 0x562B46 })
          .stroke(strokeOpts);

        // Bông lúa chín vàng (#FFE082) vuốt phồng đổ chéo sang phải (mượt mà, cân đối với khuôn mặt rộng):
        frontHairGfx
          .moveTo(-11, -10)
          .bezierCurveTo(-12, -19, 0, -22, 10, -18.5)
          .quadraticCurveTo(19, -15, 18.5, -10.5)
          .quadraticCurveTo(14, -9.5, 17, -7.5)
          .bezierCurveTo(9, -7.2, -2, -8.2, -11, -10)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-4, -15.5)
          .quadraticCurveTo(5, -17, 13, -12.5)
          .stroke({ color: 0xF72585, width: 2.2, cap: 'round' });
        break;
      }
    }
  } else {
    // 5 KIỂU TÓC NỮ CHIBI ĐÁNG YÊU (Ôm ngoài khuôn mặt rộng rx = 15.5, lộ trọn 2 má phúng phính!)
    switch (variant) {
      case 0: {
        // Nữ 0: Rounded Hime Bob (Tóc Bob dài suôn mượt phía sau + mái vòm cong cao trên mắt)
        backHairGfx
          .roundRect(-18.0, -13.0, 36.0, 27.0, 12.0)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.8, 3.5)
          .bezierCurveTo(-19.0, -11, -12, -18.5, 0, -18.5)
          .bezierCurveTo(12, -18.5, 19.0, -11, 16.8, 3.5)
          // Mai Hime mỏng nằm ngoài rìa má (x = 13.8 .. 16.8):
          .lineTo(13.8, 3.0)
          .lineTo(13.5, -7.5)
          // Mái vòm cao ở y = -7.5 .. -8.5 (Lộ 100% mắt và má!):
          .bezierCurveTo(6, -6.8, -6, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 3.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Nữ 1: Fluffy Anime Twin-Tails (Tóc buộc 2 chùm bông xòe 2 bên + nơ hồng đào)
        backHairGfx
          .ellipse(-19.5, -1.0, 6.5, 11.5)
          .ellipse(19.5, -1.0, 6.5, 11.5)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-15.5, -8.5, 3.5)
          .circle(15.5, -8.5, 3.5)
          .fill({ color: 0xF72585 })
          .stroke({ color: 0x6B3A5B, width: 2.0 });

        frontHairGfx
          .moveTo(-16.2, 1.0)
          .bezierCurveTo(-18.5, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -12, 16.2, 1.0)
          .lineTo(13.8, 0.5)
          .lineTo(13.5, -7.5)
          .quadraticCurveTo(6, -6.8, 0, -10.8)
          .quadraticCurveTo(-6, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 0.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Nữ 2: Cloud Wavy Long Hair (Tóc xoăn sóng đám mây bồng bềnh sau lưng + mái rẽ mềm)
        backHairGfx
          .moveTo(-17.5, -10)
          .bezierCurveTo(-23, -1, -22, 13, -14, 16.5)
          .bezierCurveTo(-5, 19, 5, 19, 14, 16.5)
          .bezierCurveTo(22, 13, 23, -1, 17.5, -10)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.5, 2.0)
          .bezierCurveTo(-18.5, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.5, -12, 16.5, 2.0)
          .lineTo(13.8, 1.5)
          .bezierCurveTo(13.2, -7.2, 6, -8.0, 0, -11.5)
          .bezierCurveTo(-6, -8.0, -13.2, -7.2, -13.8, 1.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Nữ 3: Double Odango Chibi Buns (Tóc búi củ tỏi đôi tròn xoe trên đỉnh đầu)
        backHairGfx
          .circle(-12.0, -17.5, 6.2)
          .circle(12.0, -17.5, 6.2)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-12.0, -13.5, 2.6)
          .circle(12.0, -13.5, 2.6)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });

        frontHairGfx
          .moveTo(-16.0, 1.5)
          .bezierCurveTo(-18.0, -12, -11, -18.0, 0, -18.0)
          .bezierCurveTo(11, -18.0, 18.0, -12, 16.0, 1.5)
          .lineTo(13.8, 1.0)
          .lineTo(13.5, -7.5)
          .bezierCurveTo(5, -6.8, -5, -6.8, -13.5, -7.5)
          .lineTo(-13.8, 1.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Nữ 4: Side-Swept Chibi Bob With Cute Hairclip (Tóc Bob mái vén cài kẹp hồng/vàng)
        backHairGfx
          .roundRect(-17.5, -12.0, 35.0, 22.0, 11.0)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16.2, 1.5)
          .bezierCurveTo(-18.2, -12, -11, -18.5, 0, -18.5)
          .bezierCurveTo(11, -18.5, 18.2, -12, 16.2, 1.5)
          .lineTo(13.8, 1.0)
          .bezierCurveTo(11, -7.2, 2, -7.8, -5, -11.2)
          .bezierCurveTo(-8, -7.8, -12, -7.2, -13.8, 1.0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .circle(-11.8, -9.2, 2.6)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0xF72585, width: 1.8 });
        break;
      }
    }
  }

  // Vệt bóng sáng vòm tóc (Chibi Glossy Hair Arc) ở y = -14.2:
  frontHairGfx
    .moveTo(-6.0, -13.8)
    .quadraticCurveTo(0, -16.2, 6.0, -13.8)
    .stroke({ color: 0xFFF7F2, width: 2.0, alpha: 0.65, cap: 'round' });
}

```

### 2.2. HẠNG MỤC `4G-03` & `4G-05`: Xóa Dứt Điểm Block Thừa Ở Quần Nam (Ảnh 1 `image_421074.jpg`) & Thiết Kế Quần Đùi Chấm Bi Nhiều Màu Rõ 2 Ống (Ảnh 2 `image_421700.png`) (`src/world/character-builder.ts`, `src/world/person-sprite.ts`)

#### A. Tại sao ở Ảnh 1 (`image_421074.jpg`) quần nhân vật Nam VẪN thừa 1 block lòi ra ở bên trái hông (`Nhật Minh`, `Quốc Anh`, `Anh Tuấn`, `Tiến Đạt`)?

* Nhìn kỹ Ảnh 1: Hai ống quần trên 2 chân (`leftPantSleeve`, `rightPantSleeve`) đã thẳng với 2 chân, **NHƯNG ở vùng hông phía trên đùi trái lại có một hình chữ nhật màu quần thò hẳn sang bên trái (`x` lòi ra tới `-11px`)**!

* **Nguyên nhân chính xác trong code**:

  1. Trong `character-builder.ts`, container/graphic `bottoms` (hoặc `pelvisWaistband`) đang được gán `bottoms.position.x = -3.5` (hoặc bên trong hàm vẽ gọi `.roundRect(-10.5, ...)` hoặc vẫn còn đoạn code cũ vẽ ống quần bên trái trong `bottoms` chưa được xóa!).

  2. **Cách diệt tận gốc 100%**:

     * Tìm tất cả nơi khởi tạo và vẽ `bottoms`, `waistband`, `pelvis`, `shorts`, `pants` trong `src/world/character-builder.ts` và `src/world/person-sprite.ts`.

     * Đối với nhân vật Nam (`gender === 'nam'`):

       * **Đặt `bottoms.position.set(0, 0)`** (tuyệt đối không gán `x !== 0`!).

       * Chỉ vẽ duy nhất một dải nối đũng quần nhỏ gọn (`pelvisBridge`) căn giữa hoàn hảo từ `x = -6.5` đến `x = +6.5` (`width = 13.0px`, `height = 5.5px` tại `y = -6.5`, `zIndex = 48` nằm dưới `torso` `zIndex = 62`). Vì hai chân đặt tại `x = -4.2` và `x = +4.2` (mép ngoài 2 ống quần là `-8.2` và `+8.2`), dải `pelvisBridge` rộng `13.0px` (`-6.5 .. +6.5`) nằm **lọt thỏm hoàn toàn bên trong phạm vi 2 ống quần**, không bao giờ có bất kỳ góc hay block nào lòi ra ngoài hông!

#### B. Thiết kế lại Quần Đùi Chấm Bi Nhiều Màu Của Nam (`polkaDotBoxers`) — To Rõ & RÕ 2 ỐNG QUẦN ĐÙI (Ảnh 2 `image_421700.png`):

* Ở Ảnh 2, quần đùi chấm bi của Nam đang vẽ như một vạch trắng mỏng dính ở bụng, không có 2 ống quần đùi!

* **Code vẽ Quần Đùi Chấm Bi Nhiều Màu Rõ 2 Ống (`drawMultiColorPolkaDotBoxerShorts`)**:

```
// Trong src/world/character-builder.ts:
export function drawMultiColorPolkaDotBoxerShorts(
  boxersGfx: PIXI.Graphics,
  hipY: number // thường là y = -5.5
): void {
  boxersGfx.clear();
  boxersGfx.position.set(0, 0);
  boxersGfx.zIndex = 52; // Nằm trên 2 chân (30..38), dưới thân áo torso (62)

  const topY = hipY - 2.5;
  const legBottomY = hipY + 7.5; // Dài 10px phủ rõ xuống nửa đùi tạo dáng quần đùi thực thụ!

  // Vẽ dáng Quần Đùi 2 Ống Rõ Ràng (có khe tách ống quần hình chữ Λ ở giữa đũng quần x = 0):
  boxersGfx
    .moveTo(-8.2, topY)
    .lineTo(8.2, topY)
    // Cạnh ngoài ống quần đùi phải:
    .lineTo(8.6, legBottomY)
    // Gấu ống quần đùi phải:
    .lineTo(1.2, legBottomY)
    // Khe giữa tách rõ 2 ống quần đùi (đũng quần chữ Λ tại x = 0, y = hipY + 3.0):
    .lineTo(0, hipY + 3.0)
    // Gấu ống quần đùi trái:
    .lineTo(-1.2, legBottomY)
    // Cạnh ngoài ống quần đùi trái:
    .lineTo(-8.6, legBottomY)
    .closePath()
    .fill({ color: 0xFFF7F2 }) // Nền trắng kem sáng
    .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });

  // Đường thun cạp quần đùi màu hồng phấn (#FFB3C6):
  boxersGfx
    .moveTo(-8.0, topY + 2.2)
    .lineTo(8.0, topY + 2.2)
    .stroke({ color: 0x6B3A5B, width: 1.6 });

  // 8 Chấm Bi NHIỀU MÀU Rực Rỡ rải đều trên cả 2 ống quần đùi:
  const multiColorDots: Array<[number, number, number]> = [
    [-5.8, hipY + 1.2, 0xF72585], // Hồng cánh sen (ống trái trên)
    [-3.0, hipY + 2.0, 0x2EC4B6], // Xanh ngọc mint (ống trái giữa)
    [-6.0, hipY + 4.8, 0xFFE082], // Vàng bơ (ống trái dưới)
    [-2.8, hipY + 5.2, 0xFF758F], // San hô (ống trái trong)
    [3.0,  hipY + 1.5, 0xF72585], // Hồng cánh sen (ống phải trên)
    [5.8,  hipY + 1.8, 0xD8B4E2], // Tím oải hương (ống phải giữa)
    [2.8,  hipY + 5.0, 0x98E4D6], // Xanh bạc hà (ống phải trong)
    [5.8,  hipY + 5.0, 0xFFE082], // Vàng bơ (ống phải dưới)
  ];

  for (const [dx, dy, dotColor] of multiColorDots) {
    boxersGfx.circle(dx, dy, 1.45).fill({ color: dotColor });
  }
}

```

### 2.3. HẠNG MỤC `4G-04` & `4G-06`: Chế Độ UFO — Váy Nữ Bị Hút Bay Lên Như Quần Nam (Không Để Váy Ở Layer Sau Chân!), Quần/Váy Bay Lơ Lửng Rải Rác Trên Không & Khóa Chuẩn 2 Giai Đoạn UFO (`src/modes/ufo/index.ts`, `src/modes/ufo/gags.ts`, `src/world/person-sprite.ts`)

#### A. Phân tích 3 lỗi nghiêm trọng trong Ảnh 2 (`image_421700.png`):

1. **Lỗi 1 — Tại sao váy của Nữ lại thành layer ở đằng sau chân mà không bị hút bay lên như quần của Nam?**:

   * Nhìn các nhân vật Nữ ở Ảnh 2 (`Tự nhiên chân lơ lửng rồi!`, `Ủa cái gì dợ?!`): Hình tam giác của chiếc váy vẫn dính ở mông nhưng bị đẩy xuống `zIndex` thấp hơn 2 chân, khiến 2 chân vẽ đè lên trước chiếc váy nhìn như mặc áo choàng sau lưng!

   * **Cách sửa bắt buộc**:

     * Khi bình thường (chưa bị hút): Váy Nữ (`skirtGfx`) nằm ở `zIndex = 52` (**TRÊN 2 chân `zIndex = 30..38`**).

     * Khi UFO bắt đầu hút (Giai đoạn 2 — gọi `stripOuterBottomsForRound()`): **ẨN HOÀN TOÀN chiếc váy ngoài của Nữ (`skirtGfx.visible = false`) vì chiếc váy đã bị UFO hút văng lên không trung giống hệt chiếc quần dài của Nam!**

     * Khi chiếc váy ngoài đã bay lên không trung, trên người nhân vật Nữ hiển thị **Quần Đùi Bảo Hộ Mặc Trong Váy (`femaleInnerShortsGfx` tại `zIndex = 52`, vẽ rõ 2 ống quần đùi màu hồng phấn `#FFC2D1` viền `#6B3A5B`)**, và nhân vật Nữ lấy 2 tay che trước chiếc quần đùi trong đó (`ufoFemaleCover`)!

2. **Lỗi 2 — Tại sao chi tiết quần và váy bị hút bay lơ lửng trên không lại bị bỏ mất ở Ảnh 2?**:

   * Do ở đợt sửa trước, `flyingGarment` bị đẩy đi quá xa hoặc bị tắt hiển thị.

   * **Yêu cầu chuẩn của người dùng**: Khi UFO bắt đầu hút (Giai đoạn 2), quần dài của Nam và chân váy của Nữ phải **bay hết lên và LƠ LỬNG RẢI RÁC TRÊN KHÔNG TRUNG (`scattered in mid-air`)**, **nhưng tuyệt đối không được bay đè lên che mất người hay mặt nhân vật**!

3. **Lỗi 3 — Khóa chặt 2 Giai Đoạn của UFO**:

   * **Giai đoạn 1 (UFO từ trên trời bay xuống — `Pha A`)**: **TẤT CẢ MỌI NGƯỜI (cả Nam lẫn Nữ)** đều mặc nguyên quần dài và váy (`isBottomsStripped = false`), chạy dưới đất (`levitationOffset = 0`) với hành động **Chạy Hoảng Loạn (`panicRun`)**!

   * **Giai đoạn 2 (Khi UFO bắt đầu bật tia hút — `Pha B & Pha C`)**: Mọi người bị nhấc bổng lơ lửng; quần dài của Nam và váy ngoài của Nữ bay hết lên **lơ lửng rải rác trên không trung**; Nam mặc **quần đùi chấm bi nhiều màu 2 ống** vùng vẫy khua tay múa chân (`ufoMaleFlail`); Nữ mặc **quần đùi trong váy** lấy tay che và đạp chân liên tục (`ufoFemaleCover`)!

#### B. Code mẫu Quần Đùi Trong Váy của Nữ & Hệ Thống Quần/Váy Bay Lơ Lửng Rải Rác Không Che Người (`src/modes/ufo/gags.ts`):

```
// 1. Trong src/world/character-builder.ts — Vẽ Quần Đùi Mặc Trong Váy của Nữ (hiện ra khi váy ngoài bị UFO hút bay lên):
export function drawFemaleInnerSafetyShorts(
  innerShortsGfx: PIXI.Graphics,
  hipY: number
): void {
  innerShortsGfx.clear();
  innerShortsGfx.zIndex = 52; // Nằm TRÊN 2 chân (30..38), DƯỚI torso (62) và DƯỚI 2 bàn tay che (80)

  const topY = hipY - 2.0;
  const botY = hipY + 6.2; // Rõ 2 ống quần đùi nhỏ xinh

  innerShortsGfx
    .moveTo(-7.6, topY)
    .lineTo(7.6, topY)
    .lineTo(7.8, botY)
    .lineTo(1.0, botY)
    .lineTo(0, hipY + 2.5) // Khe tách rõ 2 ống quần đùi
    .lineTo(-1.0, botY)
    .lineTo(-7.8, botY)
    .closePath()
    .fill({ color: 0xFFC2D1 }) // Hồng phấn pastel dễ thương
    .stroke({ color: 0x6B3A5B, width: 2.3, join: 'round' });
}

// Khi gọi syncBottomsVisibility() trên PersonSprite:
// - Nếu !this.isBottomsStripped (Bình thường & Giai đoạn 1 UFO):
//   + Nam: hiện leftPantSleeve, rightPantSleeve, pelvisBridge; ẩn polkaDotBoxers.
//   + Nữ:  hiện skirtGfx (ở zIndex = 52 TRÊN 2 chân!); ẩn femaleInnerShortsGfx.
// - Nếu this.isBottomsStripped (Giai đoạn 2 UFO đang hút — giữ nguyên đến hết lượt bốc!):
//   + Nam: ẩn leftPantSleeve, rightPantSleeve, pelvisBridge; HIỆN polkaDotBoxers (quần đùi chấm bi nhiều màu 2 ống).
//   + Nữ:  ẨN HOÀN TOÀN skirtGfx (vì váy đã bay lên trời!); HIỆN femaleInnerShortsGfx (quần đùi hồng mặc trong váy).

```

```
// 2. Trong src/modes/ufo/gags.ts — Hệ thống Quần & Váy bị hút bay LƠ LỬNG RẢI RÁC TRÊN KHÔNG (Không che người!):
export interface FloatingGarmentItem {
  gfx: PIXI.Graphics;
  isSkirt: boolean;
  color: number;
  startX: number;
  startY: number;
  targetHoverX: number; // Tọa độ rải rác trên không (tránh xa vị trí đứng của các nhân vật!)
  targetHoverY: number; // Cao độ rải rác từ y = 130px đến y = 285px
  phase: number;
}

export function spawnScatteredFloatingGarments(
  layer: PIXI.Container,
  sprites: PersonSprite[],
  stageBounds: { xMin: number; xMax: number; yMin: number; yMax: number }
): FloatingGarmentItem[] {
  const items: FloatingGarmentItem[] = [];
  const count = Math.min(sprites.length, 18); // Rải rác 12-18 chiếc quần & váy bay lơ lửng trên bầu trời

  for (let i = 0; i < count; i++) {
    const sp = sprites[i];
    const isSkirt = sp.person.gender === 'nu';
    const color = sp.bottomColor ?? (isSkirt ? 0xFF8FAB : 0x98E4D6);

    const gfx = new PIXI.Graphics();
    if (isSkirt) {
      // Vẽ chiếc Chân Váy Xếp Ly chữ A đang bay lơ lửng:
      gfx
        .moveTo(-8, -6)
        .lineTo(8, -6)
        .lineTo(14, 6)
        .bezierCurveTo(5, 8, -5, 8, -14, 6)
        .closePath()
        .fill({ color })
        .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });
      gfx.moveTo(-3.5, -3).lineTo(-5.5, 5).moveTo(3.5, -3).lineTo(5.5, 5)
        .stroke({ color: 0x6B3A5B, width: 1.6 });
    } else {
      // Vẽ chiếc Quần Dài 2 Ống của Nam đang bay lơ lửng:
      gfx
        .moveTo(-8.5, -7)
        .lineTo(8.5, -7)
        .lineTo(9.0, 7)
        .lineTo(1.8, 7)
        .lineTo(0, -1)
        .lineTo(-1.8, 7)
        .lineTo(-9.0, 7)
        .closePath()
        .fill({ color })
        .stroke({ color: 0x6B3A5B, width: 2.4, join: 'round' });
    }

    // Tính vị trí lơ lửng RẢI RÁC trên vùng trời (y từ 135px đến 285px, x chia đều + lệch khỏi đầu người):
    const slotW = (stageBounds.xMax - stageBounds.xMin - 240) / Math.max(1, count);
    const targetHoverX = stageBounds.xMin + 120 + i * slotW + ((i % 2 === 0 ? 1 : -1) * 32);
    const targetHoverY = 135 + (i % 4) * 38; // 4 tầng độ cao rải rác trên bầu trời (cao hơn hẳn đám đông y >= 320!)

    gfx.position.set(sp.x, sp.y - 20);
    layer.addChild(gfx);

    items.push({
      gfx,
      isSkirt,
      color,
      startX: sp.x,
      startY: sp.y - 20,
      targetHoverX,
      targetHoverY,
      phase: i * 0.85,
    });
  }
  return items;
}

// Cập nhật mỗi frame trong Giai đoạn 2 của UFO:
export function updateScatteredFloatingGarments(
  items: FloatingGarmentItem[],
  suckElapsed: number // giây tính từ lúc UFO bắt đầu bật tia hút
): void {
  const liftT = Math.min(1, suckElapsed / 0.65); // Bay vọt từ người lên vị trí rải rác trên không trong 0.65s đầu
  const easeOut = 1 - Math.pow(1 - liftT, 3);

  for (const item of items) {
    const baseX = item.startX + (item.targetHoverX - item.startX) * easeOut;
    const baseY = item.startY + (item.targetHoverY - item.startY) * easeOut;

    // Lơ lửng bồng bềnh phản trọng lực trên bầu trời mà KHÔNG BAO GIỜ đè lên mặt nhân vật:
    item.gfx.x = baseX + Math.sin(suckElapsed * 3.2 + item.phase) * 14;
    item.gfx.y = baseY + Math.cos(suckElapsed * 4.0 + item.phase) * 10;
    item.gfx.rotation = Math.sin(suckElapsed * 3.8 + item.phase) * 0.45;
  }
}

```

### 2.4. HẠNG MỤC `4G-07`: Mode Máy Gắp Thú (`claw`) — Kéo Từng Người Lên Một Với Khoảng Cách Ngắn Gọn Hợp Lý (`src/modes/claw/index.ts`)

#### Nguyên nhân & Giải pháp:

* Hiện tại sau khi Hố Đen mở ra, tất cả các càng gắp cùng phóng xuống và kéo tất cả các nhân vật lên cùng một lúc (`parallel lift`) khiến người xem thấy vèo một cái là xong, không kịp nhìn từng người bị gắp.

* **Giải pháp Kéo Tuần Tự Nhịp Nhàng (`Staggered Sequential Snatch & Lift`)**:

  * Giữ thời gian mở Hố Đen Vũ Trụ là `1100ms`.

  * Khi kéo $N$ mục tiêu `chosen[0..N-1]`:

    * Mỗi mục tiêu `chosen[i]` có thời điểm bắt đầu phóng càng & kéo lên riêng biệt `startOffsetMs(i) = i * staggerIntervalMs`.

    * Công thức tính `staggerIntervalMs` tự thích ứng theo $N$ để **không bao giờ quá lâu**:

      ```
      // Thời gian kéo 1 người từ dưới đất lên treo dưới cổng không gian:
      const singleSnatchAndLiftMs = 820; // 260ms phóng càng xuống + 560ms kéo người lên
      // Khoảng cách giữa 2 lần kéo liên tiếp (tự động co ngắn khi N lớn để tổng thời gian luôn <= 3.5s):
      const staggerIntervalMs = chosen.length <= 1
        ? 0
        : Math.max(220, Math.min(460, Math.round(1750 / (chosen.length - 1))));
      const totalSequentialLiftMs = singleSnatchAndLiftMs + (chosen.length - 1) * staggerIntervalMs;
      
      ```

    * Như vậy:

      * Khi bốc $N = 2..4$ người: Càng 1 kéo người thứ nhất lên được nửa đường (`450ms`) thì Càng 2 bắt đầu kéo người thứ hai lên, rồi đến Càng 3... Mắt người xem theo dõi được từng người bị nhấc lên một cực kỳ đã mắt!

      * Khi bốc $N = 8..15$ người: Các càng kéo nối đuôi nhau cách nhau `220ms` như làn sóng liên hoàn, tổng thời gian kéo tất cả lên chỉ khoảng `2.3s – 3.5s`, hoàn toàn không bị lê thê!

### 2.5. HẠNG MỤC `4G-08`: Mode Cụ Chó (`aura-dog`) — Tối Ưu Tốc Độ Bỏ Vào Giỏ / Hồ Lô Khi Bốc Nhiều Người (`src/modes/aura-dog/index.ts`)

#### Nguyên nhân & Giải pháp:

* Hiện tại sau khi nâng các nhân vật lên Đệm Mây Hồng, lúc thu từng người bay vào giỏ/hồ lô sau lưng Cụ Chó đang có một khoảng delay cố định giữa mỗi lần thu, nên khi bốc nhiều người ($N = 5..15$) thời gian chờ bị cộng dồn rất lâu.

* **Code tối ưu bắt buộc trong `src/modes/aura-dog/index.ts`**:

  ```
  // Pha thu người từ Đệm Mây Hồng vào Giỏ / Bao Đựng sau lưng Cụ Chó:
  // 1. Giảm thời gian bay của mỗi nhân vật vào giỏ xuống 480ms (nhanh, gọn, dứt khoát).
  // 2. Khoảng cách lệch pha giữa 2 người liên tiếp (collectStaggerMs) co giãn theo N,
  //    khóa trần tổng thời gian lệch pha KHÔNG BAO GIỜ vượt quá 850ms dù N = 20!
  const singleCollectFlightMs = 480;
  const collectStaggerMs = chosen.length <= 1
    ? 0
    : Math.min(150, Math.round(850 / (chosen.length - 1)));
  const totalCollectPhaseMs = singleCollectFlightMs + (chosen.length - 1) * collectStaggerMs;
  // -> Với N = 1: 480ms; Với N = 3: 780ms; Với N = 10..20: tối đa chỉ 1330ms (~1.3 giây)!
  
  ```

### 2.6. HẠNG MỤC `4G-09` & `4G-10`: Giải Quyết Triệt Để Lỗi Bảng Tên Đè Chồng Lên Nhau Khi Bốc Nhiều Người Ở Mode Sóng Thần (Ảnh 3 `image_421f3d.jpg`) & Mode Bồ Nông (Ảnh 4 `image_4222a2.jpg`) (`src/modes/tsunami/index.ts`, `src/modes/pelican/index.ts`, `src/world/scene.ts`)

#### A. Phân tích trực quan từ Ảnh 3 (`image_421f3d.jpg`) và Ảnh 4 (`image_4222a2.jpg`):

1. **Ở Ảnh 3 (Mode Sóng Thần — `image_421f3d.jpg`)**:

   * Khi bốc 15 người, cả 15 quả bong bóng bị gom vào một cụm hẹp ở chính giữa màn hình (`x` chỉ từ `650` đến `1150`), mỗi bóng cách nhau có `~125px` trong khi mỗi bảng tên `WinnerNamePill` rộng `~200px`! Hệ quả là các bảng tên đè kín lên nhau (`"Thu T..."`, `"Phương T..."`, `"Than..."`, `"Bảo Ngọ..."`, `"Hải Y..."`).

2. **Ở Ảnh 4 (Mode Bồ Nông — `image_4222a2.jpg`)**:

   * Khi Bồ Nông thả 5 người, cả 5 người rơi chụm vào một chỗ ngay dưới bụng Bồ Nông (`x` từ `660` đến `1060`), làm 5 bảng tên xếp chồng lên nhau như xấp bài (`"Vă..."`, `"Hoàn..."`, `"Th..."`, `"Thảo..."`, `"Quang Huy"`).

#### B. Giải pháp Kiến trúc 3 Lớp Chống Đè Chữ 100% (Áp dụng cho cả Sóng Thần, Bồ Nông và `topmostWinnerNameHUD`):

##### Lớp 1: Thuật toán Dàn Lưới Bong Bóng Toàn Màn Hình Cho Mode Sóng Thần (`computeTsunamiBubbleGridLayout` trong `src/modes/tsunami/index.ts`)

* Sử dụng toàn bộ chiều ngang an toàn của màn hình `1920x1080`: từ `xMin = 175` đến `xMax = 1745` (**bề rộng `1570px`**, rộng gấp 3 lần cụm cũ!).

* Giới hạn số cột mỗi hàng `maxCols = 5` để khoảng cách ngang giữa 2 quả bong bóng cùng hàng **luôn đạt `310px – 360px`** (rộng hơn bất kỳ bảng tên nào!).

* Các hàng xếp **so le tổ ong (`honeycomb stagger`)** và đặt ở khoảng cách dọc `rowGapY = 152px` để cả quả bóng lẫn bảng tên giữa các hàng hoàn toàn tách biệt:

```
// Trong src/modes/tsunami/index.ts:
export function computeTsunamiBubbleSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { hoverX: number; hoverY: number; bubbleScale: number } {
  const safeLeft = stageBounds.xMin + 185;
  const safeRight = stageBounds.xMax - 185;
  const usableWidth = safeRight - safeLeft; // 1550px

  // Tối đa 5 bong bóng trên 1 hàng ngang để mỗi bong bóng có >= 310px không gian ngang cho bảng tên!
  const maxCols = total <= 5 ? total : total <= 10 ? 5 : 5;
  const totalRows = Math.ceil(total / maxCols);
  const row = Math.floor(index / maxCols);
  const colInRow = index % maxCols;
  const itemsInThisRow = Math.min(maxCols, total - row * maxCols);

  // Khoảng cách ngang rộng rãi giữa các cột trong hàng:
  const colSpacing = itemsInThisRow <= 1
    ? 0
    : Math.min(340, usableWidth / (itemsInThisRow - 1));
  const rowTotalW = colSpacing * (itemsInThisRow - 1);
  let rowStartX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowTotalW * 0.5;

  // Dịch so le tổ ong (Honeycomb Offset) giữa hàng chẵn và hàng lẻ khi có >= 2 hàng:
  if (totalRows >= 2 && itemsInThisRow === maxCols) {
    rowStartX += (row % 2 === 0 ? -28 : 28);
  }

  const hoverX = rowStartX + colInRow * colSpacing;

  // Phân bố chiều dọc từ y = 155px xuống, cách nhau 155px mỗi hàng:
  const topBaseY = totalRows <= 1 ? 260 : totalRows === 2 ? 205 : totalRows === 3 ? 165 : 140;
  const rowGapY = totalRows <= 2 ? 170 : totalRows === 3 ? 152 : 132;
  const hoverY = topBaseY + row * rowGapY;

  const bubbleScale = total <= 6 ? 1.0 : total <= 12 ? 0.90 : 0.82;
  return { hoverX, hoverY, bubbleScale };
}

```

##### Lớp 2: Thuật toán Trải Rộng Điểm Rơi Hình Quạt Cho Mode Bồ Nông (`computePelicanLandingSlot` trong `src/modes/pelican/index.ts`)

* Thay vì thả các nhân vật rơi chụm dưới bụng Bồ Nông, Bồ Nông bắn các nhân vật tỏa ra như hình rẻ quạt trải đều từ `x = 190` đến `x = 1730` (`usableWidth = 1540px`), mỗi hàng tối đa `5 người` (mỗi người cách nhau `>= 310px`!), nếu $N > 5$ thì chia thành các hàng sâu dần trên phố (`landingY = 420 + row * 125`):

```
// Trong src/modes/pelican/index.ts:
export function computePelicanLandingSlot(
  index: number,
  total: number,
  stageBounds = { xMin: 0, xMax: 1920, yMin: 0, yMax: 1080 }
): { landX: number; landY: number } {
  const usableWidth = (stageBounds.xMax - stageBounds.xMin) - 380; // 1540px (từ x=190 đến x=1730)
  const maxCols = 5; // Tối đa 5 người trên 1 hàng ngang -> cách nhau >= 310px!
  const row = Math.floor(index / maxCols);
  const col = index % maxCols;
  const countInRow = Math.min(maxCols, total - row * maxCols);

  const spacingX = countInRow <= 1 ? 0 : Math.min(330, usableWidth / (countInRow - 1));
  const rowWidth = spacingX * (countInRow - 1);
  const startX = (stageBounds.xMin + stageBounds.xMax) * 0.5 - rowWidth * 0.5 + (row % 2 === 1 ? 30 : 0);

  const landX = startX + col * spacingX;
  const landY = 435 + row * 120 + (col % 2) * 26; // So le nhẹ độ cao y giữa người chẵn và lẻ!
  return { landX, landY };
}

```

##### Lớp 3: Bộ Giải Va Chạm Bảng Tên Toàn Cục Trên `topmostWinnerNameHUD` (`resolveWinnerPillCollisions` trong `src/world/scene.ts`)

* Bất kể ở chế độ nào (Sóng Thần, Bồ Nông, Máy Gắp, Cụ Chó, UFO), mỗi khi cập nhật vị trí các `WinnerNamePill` trên `topmostWinnerNameHUD`, chạy ngay hàm **Chống Đè Nhãn 2 Chiều (`resolveWinnerPillCollisions`)** và tự động thu gọn nhẹ kích thước pill khi số lượng bảng tên đang hiển thị $> 6$:

```
// Trong src/world/scene.ts (WorldScene):
public resolveWinnerPillCollisions(): void {
  const visiblePills = Array.from(this.winnerNamePills.values()).filter((p) => p.visible && p.alpha > 0.05);
  const n = visiblePills.length;
  if (n <= 1) return;

  // 1. Tự động điều chỉnh tỷ lệ thu phóng nhẹ của các bảng tên khi hiển thị đông người (N > 6):
  const autoScale = n <= 5 ? 1.0 : n <= 10 ? 0.88 : 0.78;
  for (const pill of visiblePills) {
    pill.scale.set(autoScale);
  }

  // 2. Giải va chạm AABB (Iterative Separation Solver - 4 vòng lặp siêu nhẹ):
  const padX = 10;
  const padY = 6;
  for (let iter = 0; iter < 4; iter++) {
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = visiblePills[i];
        const b = visiblePills[j];
        const halfWa = (a.width * 0.5) + padX;
        const halfWb = (b.width * 0.5) + padX;
        const halfHa = (a.height * 0.5) + padY;
        const halfHb = (b.height * 0.5) + padY;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const overlapX = (halfWa + halfWb) - Math.abs(dx);
        const overlapY = (halfHa + halfHb) - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          // Nếu 2 bảng tên đang đè lên nhau: ưu tiên tách theo phương có độ chồng lấp nhỏ hơn (hoặc so le dọc + đẩy ngang)
          if (overlapX < overlapY * 1.8) {
            const pushX = (overlapX * 0.52) * (dx >= 0 ? 1 : -1);
            a.x -= pushX;
            b.x += pushX;
          } else {
            const pushY = (overlapY * 0.52) * (dy >= 0 ? 1 : -1);
            a.y -= pushY;
            b.y += pushY;
          }
        }
      }
    }
  }

  // 3. Kẹp an toàn trong khung màn hình 1920x1080 sau khi tách va chạm:
  for (const pill of visiblePills) {
    const hw = pill.width * 0.5 + 12;
    const hh = pill.height * 0.5 + 10;
    pill.x = Math.max(hw, Math.min(1920 - hw, pill.x));
    pill.y = Math.max(hh, Math.min(1040 - hh, pill.y));
  }
}

```

## 3. BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4G.md`)

> **QUY TẮC BẮT BUỘC CHO CODING AGENT:**
>
> * Khởi tạo file `docs/handoff/PROGRESS_PHASE_4G.md` ngay trước khi sửa code.
>
> * **XONG TASK NÀO PHẢI MỞ `docs/handoff/PROGRESS_PHASE_4G.md` TÍCH `[x]` VÀO Ô ĐẤY NGAY LẬP TỨC** trước khi bắt đầu task tiếp theo! Tuyệt đối không làm gộp rồi mới tích!

```
# THEO DÕI TIẾN ĐỘ PHASE 4.G — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4G.md` | Đặc tả gốc: `docs/phases/PHASE_4G_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4G-01** | Nghiên cứu Hình họa Chibi 2D: Mở rộng khuôn mặt bầu bĩnh (`rx = 15.5, ry = 13.0`), cân đối lại tỷ lệ đầu-thân-chân và làm lại phần Cổ (`neck` `zIndex = 55` kẹp dưới `head` `70` & `torso` `62`, xóa sạch nét thừa ở cổ) | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Mặt nhân vật rộng bầu đáng yêu, cổ gọn sạch 0 có nét thừa |
| **4G-02** | Thiết kế lại toàn bộ 10 kiểu tóc Nam & Nữ (bao gồm Tóc Hoàng Cửu Bảo tinh chỉnh): phồng ngoài hộp sọ (`rx = 17.5`), mái cao mềm mại (`y <= -7.5`), để trống 100% vùng má `[-13.5, +13.5]` không bó hẹp mặt | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Tóc bồng bềnh đẹp mắt, lộ trọn khuôn mặt rộng & 2 mắt |
| **4G-03** | Truy tìm & xóa tận gốc khối block thừa lòi ra ở 1 bên quần nhân vật Nam (xóa `bottoms` cũ bị lệch, đặt `pelvisBridge` rộng `13.0px` căn giữa `x = 0` dưới `torso`) | `impeccable`, `animate` | [ ] | `character-builder.ts`, `person-sprite.ts` | Hông và quần nhân vật Nam gọn khít 100%, 0 còn block lòi ra |
| **4G-04** | Khi UFO hút: Váy ngoài của Nữ phải bị hút bay hết lên không trung (`skirt.visible = false`) như quần Nam (tuyệt đối không để váy thành layer sau chân!), lộ quần đùi mặc trong váy & khôi phục quần/váy bay lơ lửng rải rác trên không (không che người) | `animate`, `improve-animations` | [ ] | `character-builder.ts`, `person-sprite.ts`, `ufo/gags.ts`, `ufo/index.ts` | Váy nữ bay lên trời, lộ quần đùi trong; quần váy bay rải rác không che người |
| **4G-05** | Thiết kế lại Quần Đùi Chấm Bi Nhiều Màu của Nam (`polkaDotBoxers`): kích thước to rõ (`16.8px × 10.5px`), có khe tách **rõ 2 ống quần đùi** và 8 chấm bi nhiều màu rực rỡ | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | Quần đùi chấm bi nhiều màu rõ 2 ống quần đùi, không bị bé như bỉm |
| **4G-06** | Khóa chuẩn 2 Giai Đoạn UFO: Giai đoạn 1 (UFO từ trên trời xuống) TẤT CẢ Nam & Nữ đều chạy hoảng loạn mặc nguyên đồ; Giai đoạn 2 (UFO bật tia hút) mới bay quần/váy rải rác, Nữ che quần đùi trong, Nam khua tay múa chân | `animate`, `review-animations` | [ ] | `ufo/index.ts`, `person-sprite.ts` | Giai đoạn 1 100% chạy hoảng loạn; Giai đoạn 2 mới bay đồ & che/vùng vẫy |
| **4G-07** | Mode Máy Gắp Thú (`claw`): Sửa thành kéo **từng người lên một** (`singleSnatchAndLiftMs = 820ms`) với khoảng cách giữa các lần kéo ngắn gọn (`stagger = 220ms–450ms`) để vừa rõ từng người vừa không làm cả quá trình bị lâu | `animate`, `improve-animations` | [ ] | `claw/index.ts` | Kéo từng người lên một nhịp nhàng, tổng thời gian gọn gàng |
| **4G-08** | Mode Cụ Chó (`aura-dog`): Tối ưu tốc độ bỏ vào giỏ khi bốc nhiều người (giảm thời gian bay vào giỏ xuống `480ms`, tự động co ngắn delay giữa mỗi người `<= 150ms` để tổng pha thu vào giỏ `< 1.4s`) | `animation-performance`, `improve-animations` | [ ] | `aura-dog/index.ts` | Bốc nhiều người thu vào giỏ nhanh gọn, mượt mà, không bị chờ lâu |
| **4G-09** | Mode Sóng Thần (`tsunami`): Trải rộng lưới bong bóng toàn màn hình (`x ∈ [185, 1735]`, tối đa 5 bóng/hàng со le tổ ong) + Giải va chạm `resolveWinnerPillCollisions()` để bốc nhiều người không bị đè mất chữ (Ảnh 3) | `emil-design-eng`, `break-ui` | [ ] | `tsunami/index.ts`, `scene.ts` | Bốc 15-20 người ở Sóng Thần nhìn rõ 100% họ tên của tất cả mọi người |
| **4G-10** | Mode Bồ Nông (`pelican`): Trải rộng vị trí thả người ra khắp chiều ngang phố (`x ∈ [190, 1730]`, cách nhau `>= 310px` hoặc chia hàng so le) + chống đè bảng tên để đọc rõ hết chữ (Ảnh 4) | `emil-design-eng`, `break-ui` | [ ] | `pelican/index.ts`, `scene.ts` | Bồ nông thả nhiều người tách biệt rõ ràng, không đè bảng tên |

```