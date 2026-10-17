# ĐẶC TẢ KỸ THUẬT & CHỈ THỊ THỰC THI TỔNG HỢP — TIẾN TRÌNH PHASE 4.B (CHỐT TOÀN BỘ 10 HẠNG MỤC SỬA LỖI, ĐỒNG BỘ UI, POSE & HIỆU ỨNG ANIME)

Tài liệu này là bản tổng hợp hoàn chỉnh, đã chắt lọc và cập nhật đầy đủ các yêu cầu mới nhất của người dùng cho **Phase 4.b** của dự án **"Ai Bị Hút?"**. Trước khi sửa bất kỳ dòng code nào, Agent **BẮT BUỘC** đọc toàn bộ tài liệu này, áp dụng đúng **8 Skill trọng tâm** trong `.agents/skills/`, tạo file theo dõi tiến độ `PROGRESS_PHASE_4B.md` và hoàn thành triệt để cả **10 hạng mục (`4B-01` đến `4B-10`)** dưới đây.

## 1. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO AGENT

Sao chép đoạn lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.B (10 HẠNG MỤC CHỐT):**
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file `PHASE_4B_SPEC_AND_PROMPT.md` cùng `DESIGN.md`, `CONTRACTS.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
> 2. **Tạo & Cập nhật File Theo Dõi Tiến Độ (`PROGRESS_PHASE_4B.md`):** Khởi tạo ngay file `PROGRESS_PHASE_4B.md` ở thư mục gốc với bảng 10 hạng mục (`4B-01` đến `4B-10`) theo đúng mẫu trong Mục 3 của `PHASE_4B_SPEC_AND_PROMPT.md`. Đánh dấu `[/]` khi bắt đầu sửa từng mục và `[x]` ngay sau khi sửa xong + chạy pass test của mục đó.
> 3. **Thực thi chính xác và triệt để 10 hạng mục trong Mục 2 của `PHASE_4B_SPEC_AND_PROMPT.md`:**
>    - **`4B-01` (Lật thứ tự Layer Tay & Chân khi đi sang Phải vs đi sang Trái — GIỮ NGUYÊN LAYER CỔ):** Layer cổ hiện tại đã ổn, **không sửa layer cổ**. Khi nhân vật đi sang TRÁI (`vx < 0`), nhìn từ phía người dùng thì tay bên phải (`rightArm`, `x > 0`) đang ở Layer Trên (`zIndex = 80`) là **đúng rồi**; nhưng khi đi sang PHẢI (`vx > 0`), **bắt buộc phải lật lại**: đưa **tay bên trái (`leftArm`, `x < 0`) lên Layer Trên (`zIndex = 80`)** và hạ tay bên phải (`rightArm`, `x > 0`) xuống Layer Dưới (`zIndex = 20`, sau thân), đồng thời đảo tương ứng cho 2 chân và gọi `sortChildren()`!
>    - **`4B-02` (Chân đung đưa con lắc đơn giản + Xóa lỗi `INVALID_POSITION`):** Không làm bước chân dịch chuyển phức tạp gây lệch/tật chân; giữ cố định khớp hông và chỉ cho 2 chân **đung đưa con lắc nhẹ nhàng (`±0.20 rad`)**. Kẹp tọa độ `y` trong `[296, 784]` để xóa sạch cảnh báo đỏ `[INVALID_POSITION]`.
>    - **`4B-03` (Pose đặc thù trong UFO & Sóng Thần — NHẮC NHIỀU LẦN):**
>      * **Trong UFO (lúc đang hút):** Nhân vật **NỮ** bắt buộc ở pose **2 tay đưa xuống che/ghì váy quần (`holdSkirt`)** (đặt 2 tay ở layer trên trước váy để thấy rõ tay đang che quần/váy); còn nhân vật **NAM** thì **2 tay đung đưa / quạt qua lại liên tục**!
>      * **Trong Sóng Thần (người bị bắt vùng vẫy):** Bắt buộc để **2 tay giang rộng sang 2 bên sườn** (cả 2 tay đều chĩa ra ngoài thân và ở layer trên để không bao giờ bị thân che lấp mất 1 tay!).
>    - **`4B-04` ([CẢNH BÁO ĐỎ TỐI ĐA] Hiệu ứng Bong Bóng Nước Phát Nổ kiểu Hoạt Hình Anime ở cuối Sóng Thần):** Bắt buộc làm kỹ hiệu ứng quả bong bóng bắt người phát nổ ở cuối màn Sóng Thần theo phong cách **Anime 2D FX** (Phình căng rung lắc $\rightarrow$ Chớp sao 8 cánh Impact Frame $\rightarrow$ 2 Vòng sóng xung kích + 6 Lưỡi liềm nước Crescent Splash + 16 Giọt nước bắn 360 độ trong `950ms`), tối ưu hiệu năng bằng 1 `PIXI.Graphics` và `await` trọn vẹn trước khi rút nước!
>    - **`4B-05` (Cụ Chó Hoa Đào Bao Quanh — Full tông hồng đa sắc độ, giảm Opacity huyền ảo):** Đổi toàn bộ cánh hoa lốc xoáy quanh Cụ Chó sang **100% tông màu Hồng với 5 sắc độ đậm nhạt khác nhau**, giảm `alpha` (opacity) xuống **`0.35 – 0.65`** để tạo độ trong suốt mờ ảo như tiên cảnh.
>    - **`4B-06` (UFO: Layer Cửa Mở < Tia Sáng Loe < Nhân Vật Thu Nhỏ Lên Tàu & Fade Tia Sáng Kịp Thời):** Hạ cửa mở bụng UFO xuống `10–14px`; xếp Layer: `Cửa mở (z=20)` < `Tia sáng loe (z=30, đè lên trên cửa mở)` < `Nhân vật bị hút (z=40)`. Nhân vật bay tới cửa mở thì thu bé dần (`scale -> 0`) rồi hiện lên trong buồng lái cùng chú bò. **Ngay khi người cuối cùng đã lên tàu, tia sáng loe phải fade dần (`alpha -> 0` trong `320ms`) biến mất ngay**, không để tồn tại lâu!
>    - **`4B-07` (Ưu tiên Layer Bảng tên người bị bắt trên cùng):** Đưa `NameBubble` của người bị bắt lên Layer cao nhất toàn cảnh (`zIndex = 999999`), không bị người khác hay UFO/bong bóng che khuất.
>    - **`4B-08` (Thiết kế lại Thanh Trình Chiếu & Đồng bộ 100% Nút bấm Nổi khối 3D):** Thu gọn nút `"Bốc!"` (`38px`) và đưa nút `"Thoát (P)"` vào gọn bên trong thanh trình chiếu; thay `<select>` mặc định bằng Custom Cartoon Pill Dropdown. Đồng bộ toàn bộ nút bấm và chip trên Bottom Bar, Top Bar, Presentation Bar và Modals có cùng viền `2.5px solid #6B3A5B` và cùng độ dày bóng đổ `0 4px 0 #6B3A5B` (xóa cục `Space` thừa trong nút `Bốc!`).
>    - **`4B-09` (Tính năng Điều kiện Kết hợp khi bốc $\ge 2$ người):** Thêm bộ chọn điều kiện ghép cặp (`Ngẫu nhiên`, `Cân bằng 1 Nam - 1 Nữ`, `Chỉ Nữ`, `Chỉ Nam`, `Tùy chỉnh X Nam + Y Nữ`) có fallback an toàn.
>    - **`4B-10` (Đồng bộ Hiển thị & Hành động cho Skin Custom / Thú Preset):** Đồng bộ phóng to bảng tên, thu nhỏ lên buồng lái UFO, nổ bong bóng Sóng thần cho mọi skin thú/custom; giữ nguyên hành động đặc trưng của loài thú (không áp pose che quần/váy của người lên con bò/thú).
> 4. **Nghiệm thu:** Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run` và kiểm tra trực quan trên trình duyệt thật trước khi báo cáo.

## 2. ĐẶC TẢ KỸ THUẬT CHI TIẾT CHO 10 HẠNG MỤC CHỐT (PHASE 4.B)

### HẠNG MỤC 1 (4B-01): Lật Thứ Tự Layer Tay & Chân khi đi sang Phải (`vx > 0`) so với đi sang Trái (`vx < 0`) — GIỮ NGUYÊN LAYER CỔ
- **Lưu ý quan trọng**: **Layer Cổ (`neck`) hiện tại đã chuẩn, TUYỆT ĐỐI KHÔNG SỬA layer cổ!**
- **Phân tích lỗi từ quan sát thực tế ([Toon Boom Harmony Cut-out Character Hierarchy](https://www.google.com/search?q=https%3A%2F%2Fdocs.toonboom.com%2Fhelp%2Fharmony-25%2Fessentials%2Fgetting-started%2Fcharacter-building.html))**:
  - Khi nhân vật **đi về phía bên TRÁI (`vx < 0`)**: Nhìn từ phía người dùng vào màn hình, **tay bên phải (`rightArm`, gắn ở `x > 0`) đang nằm ở Layer Trên (trước thân)** và đung đưa đã **ĐÚNG RỒI**.
  - Tuy nhiên, khi nhân vật **đi về phía bên PHẢI (`vx > 0`)**, code hiện tại chưa đảo lại layer tay và chân! Khi đi sang phải, nhìn từ phía người dùng vào màn hình thì **tay bên trái (`leftArm`, gắn ở `x < 0`) mới là tay gần người xem và BẮT BUỘC phải nằm ở Layer Trên (`zIndex = 80`)**, còn tay bên phải (`rightArm`, `x > 0`) phải chuyển xuống Layer Dưới (`zIndex = 20`, khuất sau thân)!
- **Code bắt buộc trong `src/world/person-sprite.ts` / `src/world/character-builder.ts`**:
  - Đảm bảo container thân nhân vật (`bodyContainer` / `visualRig`) bật `sortableChildren = true`.
  - Ở mỗi frame (hoặc mỗi khi `vx` đổi dấu giữa `< 0` và `> 0`):
    ```ts
    // Giữ nguyên zIndex của neck, torso (z=60), bottoms/skirt (z=56), head (z=70) như hiện tại!
    if (this.vx < 0) {
      // ĐI SANG TRÁI (vx < 0): Nhìn từ màn hình vào, Tay Phải (x > 0) ở Layer Trên (80), Tay Trái (x < 0) ở Layer Dưới (20)
      this.rightArm.zIndex = 80;
      this.leftArm.zIndex = 20;
      this.rightLeg.zIndex = 38;
      this.leftLeg.zIndex = 30;
    } else if (this.vx > 0) {
      // ĐI SANG PHẢI (vx > 0): LẬT LẠI! Nhìn từ màn hình vào, Tay Trái (x < 0) ở Layer Trên (80), Tay Phải (x > 0) ở Layer Dưới (20)
      this.leftArm.zIndex = 80;
      this.rightArm.zIndex = 20;
      this.leftLeg.zIndex = 38;
      this.rightLeg.zIndex = 30;
    }
    this.bodyContainer.sortChildren(); // Bắt buộc gọi để cập nhật thứ tự vẽ ngay lập tức!
    ```

### HẠNG MỤC 2 (4B-02): Sửa động tác di chuyển thành Chân Đung Đưa Con Lắc Đơn Giản + Xóa lỗi `[INVALID_POSITION]`
- **Phạm vi file**: `src/world/character-builder.ts`, `src/world/person-sprite.ts`, `src/world/crowd.ts`.
- **Yêu cầu kỹ thuật bắt buộc ([RebusFarm Walk Cycle Guide](https://www.google.com/search?q=https%3A%2F%2Frebusfarm.net%2Fblog%2Fwalking-animation-fundamentals-how-to-create-natural-character-movement))**:
  1. **Chân Đung Đưa Con Lắc Đơn Giản (Simple Pendulum Swing — Không dịch chuyển `leg.x` / `leg.y`)**:
     - Xóa bỏ kiểu bước chân tịnh tiến `leg.x` / nhấc `leg.y` phức tạp làm một chân bị co ngắn lệch hông.
     - Khóa cố định vị trí khớp hông của hai chân tại `leftLeg.position.set(-4.5, hipY)` và `rightLeg.position.set(4.5, hipY)` (`pivot` đặt tại đỉnh đùi).
     - Khi đi bộ, hai chân chỉ **đung đưa con lắc nhẹ nhàng quanh khớp hông (`rotation`) ngược pha nhau**, và hai tay đung đưa ngược pha với chân cùng phía:
       ```ts
       const swing = Math.sin(this.walkPhase) * 0.20; // ±11.5 độ mượt mà
       this.leftLeg.rotation = swing;
       this.rightLeg.rotation = -swing;

       const armSwing = Math.sin(this.walkPhase) * 0.28;
       this.leftArm.rotation = -armSwing;
       this.rightArm.rotation = armSwing;

       // Nhún nhẹ trên visualRig.y (tuyệt đối không cộng vào this.y gốc):
       this.visualRig.y = -Math.abs(Math.sin(this.walkPhase)) * 1.8;
       ```
  2. **Xóa sổ cảnh báo đỏ `[INVALID_POSITION]`**:
     - Trong `PersonSprite.update()` và `CrowdManager`, khi nhân vật đi bộ/chạy trên mặt đất (`!this.isCaptured`), luôn kẹp `this.y = Math.max(296, Math.min(784, this.y))` để không bao giờ vượt ra ngoài vùng đi bộ `[295, 785]`. Ẩn khung cảnh báo đỏ debug khi không bật `F2`.

### HẠNG MỤC 3 (4B-03): Sửa dứt điểm Pose Tay trong UFO (Nữ che quần/váy, Nam đung đưa tay) & trong Sóng Thần (Người bị bắt giang 2 tay sang 2 bên)
- **Phạm vi file**: `src/world/person-sprite.ts`, `src/world/character-builder.ts`, `src/modes/ufo/index.ts`, `src/modes/ufo/gags.ts`, `src/modes/tsunami/index.ts`.
- **1. Chế độ UFO — Lúc đang hút (Pha B & Pha C)**:
  - Đã nhắc nhiều lần nhưng chưa sửa đúng: Trong suốt lúc UFO đang bật tia hút (cho cả người đang bị hút lên lẫn người đang bị gió/lực hút tác động dưới đất):
    - **Đối với Nhân vật NỮ (`person.gender === 'nu'`) — BẮT BUỘC ở Pose Che Váy / Quần (`'holdSkirt'`)**:
      - Đặt **CẢ 2 TAY (`leftArm` và `rightArm`) lên Layer Trên (`zIndex = 80`)** nằm đè lên phía trước thân và váy (gọi `sortChildren()`).
      - Hai cánh tay khép chéo từ hai vai hướng xuống vùng giữa đùi/váy để **che giữ váy/quần**, kèm nhịp rung nhẹ chống gió:
        ```ts
        // Tay trái (x < 0) xoay chéo vào trong đùi; Tay phải (x > 0) xoay chéo vào trong đùi:
        this.leftArm.zIndex = 80;
        this.rightArm.zIndex = 80;
        this.leftArm.rotation = -0.45 + Math.sin(t * 14) * 0.08;
        this.rightArm.rotation = 0.45 - Math.sin(t * 14) * 0.08;
        // Hai chân khép nhẹ lịch sự:
        this.leftLeg.rotation = -0.12 + Math.sin(t * 14) * 0.04;
        this.rightLeg.rotation = 0.12 - Math.sin(t * 14) * 0.04;
        ```
    - **Đối với Nhân vật NAM (`person.gender === 'nam'`) (và `'khac'`) — BẮT BUỘC Tay Đung Đưa Liên Tục**:
      - Trong suốt lúc đang hút, hai tay của nhân vật Nam **đung đưa / quạt qua lại liên tục** ở hai bên thân:
        ```ts
        this.leftArm.zIndex = 80;
        this.rightArm.zIndex = 80;
        this.leftArm.rotation = Math.sin(t * 12 + phase) * 0.75;
        this.rightArm.rotation = -Math.sin(t * 12 + phase) * 0.75;
        this.leftLeg.rotation = Math.sin(t * 14 + phase) * 0.35;
        this.rightLeg.rotation = -Math.sin(t * 14 + phase) * 0.35;
        ```
      - Đảm bảo không có bất kỳ lệnh `resetPose()` hay `walkCycle` nào ghi đè làm tay Nữ hoặc tay Nam đứng yên trong lúc UFO đang hút!
- **2. Chế độ Sóng Thần (`tsunami`) — Người bị bắt vùng vẫy phải GIANG 2 TAY SANG 2 BÊN**:
  - **Lý do**: Nếu để 1 tay ở layer dưới thân và góc hơi thấp thì cánh tay đó sẽ bị thân áo che lấp mất, nhìn cụt tay rất xấu!
  - **Cách sửa bắt buộc cho pose vùng vẫy trong Sóng Thần (`'swim'` / `'waterFlail'`)**:
    - Đặt **CẢ 2 TAY (`leftArm` và `rightArm`) ở Layer Trên (`zIndex = 80`)** và **giang rộng hẳn sang 2 bên sườn (hướng ra ngoài thân người, góc ngang vai ~ `±1.35 rad` đến `±1.85 rad`)** rồi vẫy lên xuống đối xứng ở hai bên ([Vecteezy Cartoon Flailing Arms in Water](https://www.google.com/search?q=https%3A%2F%2Fwww.vecteezy.com%2Fvector-art%2F71369256-cartoon-boy-flailing-arms-in-water-looking-scared-and-drowning-with-open-mouth)):
      ```ts
      // Cả 2 tay đều ở layer trên và giang rộng sang 2 bên ngoài thân, vẫy lên xuống không bao giờ bị thân che:
      this.leftArm.zIndex = 80;
      this.rightArm.zIndex = 80;
      // Tay trái (x < 0) giang sang bên trái (góc dương hướng ra ngoài bên trái) và quạt lên xuống:
      this.leftArm.rotation = 1.45 + Math.sin(t * 13 + phase) * 0.50;
      // Tay phải (x > 0) giang sang bên phải (góc âm hướng ra ngoài bên phải) và quạt lên xuống:
      this.rightArm.rotation = -1.45 - Math.sin(t * 13 + phase) * 0.50;

      // Hai chân đạp nước so le:
      this.leftLeg.rotation = Math.sin(t * 15 + phase) * 0.42;
      this.rightLeg.rotation = -Math.sin(t * 15 + phase) * 0.42;
      ```

### HẠNG MỤC 4 (4B-04): [BÁO ĐỘNG ĐỎ TỐI ĐA] Chế độ Sóng Thần — Hiệu Ứng Bong Bóng Nước Phát Nổ Kiểu Hoạt Hình Anime (Tối ưu Hiệu năng 60–144 FPS)
- **Phạm vi file**: `src/modes/tsunami/index.ts`, `src/modes/tsunami/bubble-actor.ts`.
- **Tầm nghiêm trọng**: Người dùng đã nhắc **rất nhiều lần** nhưng trên màn hình vẫn chưa thấy quả bong bóng bắt người phát nổ!
- **Kiểm toán bắt buộc trong `src/modes/tsunami/index.ts`**:
  - Kiểm tra ngay luồng chạy của `TsunamiMode.run(ctx, chosen)`:
    1. Tìm chính xác đối tượng/container đang vẽ cái vòng tròn bong bóng bao quanh nhân vật `chosen` (dù nó nằm trong `BubbleActor` hay được vẽ trực tiếp trong `tsunami/index.ts`).
    2. Kiểm tra xem tại sao pha nổ bị bỏ qua: Có phải do `modeBudget` hết giờ cắt ngang? Hay do không có `await` trên Promise của hàm nổ? Hay do ẩn `bubble.visible = false` làm ẩn luôn cả hiệu ứng nổ bên trong?
- **Cài đặt Hiệu Ứng Nổ Bong Bóng Nước Phong Cách Anime 2D FX ([Adobe Animate Water Bubble Burst Explosion](https://www.google.com/search?q=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DmW7QH6Baifc), [AE Circle Burst to Splash Effect](https://www.google.com/search?q=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3D4Z5pBda_mEY), [Magnific 2D Anime Shockwave FX](https://www.google.com/search?q=https%3A%2F%2Fwww.magnific.com%2Ffree-photos-vectors%2Fshockwave-animation))**:
  - Ngay sau khi các quả bong bóng nhốt `chosen` đã nổi lên giữa màn hình, dừng lại `500ms` cho mọi người nhìn rõ người bên trong đang giang 2 tay vùng vẫy, sau đó **BẮT BUỘC `await this.explodeCapturedBubblesAnimeFX(capturedBubbles)`** kéo dài **`950ms` thực tế trên màn hình** (trước khi rút nước và trước khi thoát hàm `run()`):
  - **Tối ưu hiệu năng tuyệt đối**: Mỗi quả bong bóng chỉ dùng **đúng 1 đối tượng `PIXI.Graphics` (`fxGraphics`, đặt ở `zIndex = 99999` trên cùng của container mode)** và mảng `Float32Array` khởi tạo sẵn 1 lần (0 cấp phát object trong vòng lặp frame) để vẽ 3 giai đoạn Anime Sakuga sau:
    1. **Giai đoạn 1 — Phình Căng Rung Lắc Sắp Vỡ (`0ms -> 220ms`, Anime Boil & Swell)**:
       - Vỏ bong bóng (`shellGraphics`) phình to dần từ `scale = 1.0` lên `1.38x`, rung lắc cao tần (`x += Math.sin(t * 60) * 4px`) và nhấp nháy viền hồng cánh sen `#F72585` + trắng `#FFF7F2`.
    2. **Giai đoạn 2 — Chớp Sáng Anime Impact Frame (`220ms -> 280ms`, 3-4 frames Sakuga Impact Star)**:
       - Đúng tại `220ms`:
         - Phát âm thanh `playBubblePop()` rõ giòn + rung nhẹ màn hình `camera.shake(3.5, 140)`.
         - Đặt `shellGraphics.visible = false` (tắt vỏ bóng tròn, **nhưng giữ `fxGraphics.visible = true`**!).
         - Vẽ trên `fxGraphics` một **Ngôi Sao Nổ 8 Cánh Sắc Nhọn (8-Point Anime Impact Starburst)** màu trắng kem `#FFF7F2` viền hồng `#F72585` dày `3.5px` kèm vòng tròn chớp sáng trắng (`alpha = 0.9`) bung ra gấp `1.75x` bán kính quả bóng!
    3. **Giai đoạn 3 — Sóng Xung Kích Kép + Lưỡi Liềm Nước & Giọt Bắn 360° (`280ms -> 950ms`, Anime Water Splash Burst)**:
       - Tính tiến độ nổ `u = (elapsed - 280) / 670` ($u \in [0, 1]$) với đường cong nổ Anime nhanh đầu chậm cuối `easeOutExpo = 1 - Math.pow(2, -10 * u)`. Xóa và vẽ lại trên `fxGraphics` ở mỗi frame:
         - **2 Vòng Sóng Xung Kích Đồng Tâm (Double Shockwave Rings)**:
           - Vòng ngoài màu xanh mint `#98E4D6` (viền `#6B3A5B`) bung từ bán kính $R \to 2.8R$, độ dày nét giảm từ `6px -> 0.5px`, `alpha = 1 - u`.
           - Vòng trong màu hồng đào `#FF8FAB` bung từ $0.7R \to 2.1R$, độ dày `4px -> 0.5px`.
         - **6 Vệt Nước Hình Lưỡi Liềm (6 Anime Crescent Splash Arcs)**:
           - 6 cung tròn hình trăng khuyết màu trắng kem `#FFF7F2` và `#98E4D6` có viền mận `#6B3A5B` dày `2px` bay tỏa ra 6 góc đều nhau quanh tâm nổ (khoảng cách $r(u) = 0.8R + 1.8R \cdot \text{easeOutExpo}$), tự co mỏng dần khi tan vào không trung.
         - **18 Giọt Nước Kéo Đuôi (Teardrop Water Droplets) + 10 Tia Tốc Độ Anime (Speed Burst Lines)**:
           - 18 giọt nước màu `#98E4D6`, `#FFF7F2`, `#FFE082` (viền `#6B3A5B` `2px`) bắn vọt ra 360 độ kèm trọng lực rơi parabol nhẹ ở nửa cuối ($y += 120 \cdot u^2$).
           - 10 vạch tia nổ thẳng sắc nét (`Anime Speed Lines`) phóng dọc theo phương bán kính từ $1.1R \to 2.5R$.
         - **Phản ứng nhân vật**: Ngay khi bong bóng nổ tung ở `220ms`, nhân vật bật nảy đàn hồi (*squash & stretch*), giơ 2 tay ăn mừng và giữ bảng tên phóng to `2.35x` trên đầu cho tới hết `950ms`!

### HẠNG MỤC 5 (4B-05): Hiệu Ứng Hoa Đào Bao Quanh Cụ Chó (`aura-dog`) — Full Tông Màu Hồng Đa Sắc Độ & Giảm Opacity Trong Suốt Huyền Ảo
- **Phạm vi file**: `src/modes/aura-dog/` (`aura-dog-actor.ts` / `index.ts`).
- **Yêu cầu kỹ thuật bắt buộc**:
  1. **Bảng màu 100% Tông Hồng Đa Sắc Độ (5 Shades of Pink — Không pha màu vàng hay xanh vào cánh hoa)**:
     - Mỗi cánh hoa đào trong lốc xoáy `OogwayPeachVortex` quanh Cụ Chó được chọn ngẫu nhiên từ **5 sắc độ hồng** sau:
       - Sắc độ 1 (Hồng sương mai): `0xFFE5EC`
       - Sắc độ 2 (Hồng phấn nhạt): `0xFFC2D1`
       - Sắc độ 3 (Hồng anh đào): `0xFFB3C6`
       - Sắc độ 4 (Hồng đào tươi): `0xFF8FAB`
       - Sắc độ 5 (Hồng cánh sen điểm nhấn): `0xF72585`
  2. **Giảm Opacity tạo độ Trong Suốt Huyền Ảo (Ethereal Translucent Petals)**:
     - Giảm `alpha` (opacity) cơ sở của cánh hoa xuống khoảng **`0.32 – 0.62`**:
       - Khi cánh hoa xoáy ở nửa vòng phía sau lưng Cụ Chó (`depthZ < 0`): `petal.alpha = 0.28 + 0.14 * petal.baseAlpha` (mờ dịu tạo chiều sâu xa).
       - Khi cánh hoa xoáy ở nửa vòng phía trước ngực Cụ Chó (`depthZ >= 0`): `petal.alpha = 0.45 + 0.18 * petal.baseAlpha` (trong trẻo, nhìn xuyên qua cánh hoa vẫn thấy rõ nét bộ đồ và gương mặt Cụ Chó!).
     - Viền cánh hoa dùng màu hồng mận nhạt (`0x9C6A8B`) với `strokeAlpha = 0.35` (mảnh và mềm mại, không dùng viền đậm cứng làm mất chất thơ huyền ảo).

### HẠNG MỤC 6 (4B-06): Đĩa Bay UFO — Hạ Cửa Mở, Xếp Layer `Cửa Mở < Tia Sáng Loe < Nhân Vật`, Thu Nhỏ Chui Vào Tàu & Fade Tia Sáng Ngay Khi Người Cuối Lên Tàu
- **Phạm vi file**: `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/beam.ts`, `src/modes/ufo/index.ts`.
- **Yêu cầu kỹ thuật bắt buộc**:
  1. **Dịch Cửa Mở (`hatchContainer`) xuống dưới một chút**:
     - Hạ tọa độ `y` của cụm cửa mở dưới bụng đĩa (`hatchContainer.y` và `ufoActor.hatchPoint().y`) xuống thấp hơn hiện tại **`10px – 14px`** để cửa nằm đúng đáy bụng đĩa.
  2. **Thứ tự Layer (`zIndex`) chuẩn xác tại vùng Cửa Mở**:
     - **Layer 1 (`zIndex = 10`)**: Thân đĩa bay và đèn gầm đĩa (nằm sau cửa).
     - **Layer 2 (`zIndex = 20`)**: **Cửa Mở bụng đĩa (`hatchDoor` / `hatchOpening`)**.
     - **Layer 3 (`zIndex = 30`)**: **Chùm Tia Sáng (`TractorBeam`) và phần loe ra ở đỉnh tia (`beamTopFlare`)** — nằm **TRÊN layer cửa mở** để ánh sáng loe phủ mượt qua mép cửa mở.
     - **Layer 4 (`zIndex = 40`)**: **Các Nhân Vật bị hút (`capturedVictims`)** — nằm **TRÊN cả layer cửa mở và tia sáng**.
  3. **Nhân vật thu bé dần chui vào cửa $\rightarrow$ Hiện trên buồng lái cùng Con Bò**:
     - Khi nhân vật bay lên gần chạm tâm cửa mở (`progress` từ `0.72 -> 1.00`), cho nhân vật **thu bé dần lại (`scale` từ `0.85 -> 0.0`)** ngay trên mặt cửa mở, rồi lập tức gọi `ufoActor.addCapturedPassenger(person)` để nhân vật **nảy hiện ra (`scale = 0.50`) bên trong vòm kính buồng lái cạnh chú bò phi công**.
  4. **Tia sáng loe phải FADE DẦN ĐI NGAY khi người cuối cùng đã lên tàu**:
     - **Tuyệt đối không để tia sáng tồn tại lâu sau khi hút xong!**
     - Ngay tại khoảnh khắc **nhân vật cuối cùng trong `chosen` vừa thu nhỏ chui qua cửa mở và hiện lên trên buồng lái**:
       - Lập tức chạy tween `TractorBeam.fadeOut(300ms)` (giảm `beam.alpha` từ `1.0 -> 0.0` và thu nhỏ chiều ngang `beam.scale.x` từ `1.0 -> 0.0` trong đúng **`300ms`**) song song với việc khép cửa bụng đĩa, rồi cho UFO bay vút đi!

### HẠNG MỤC 7 (4B-07): Ưu tiên Bảng Tên (`NameBubble`) của người bị bắt luôn ở Layer Trên Cùng
- **Phạm vi file**: `src/world/scene.ts`, `src/world/crowd.ts`, `src/world/name-bubble.ts`, `src/world/person-sprite.ts`.
- **Yêu cầu kỹ thuật bắt buộc**:
  - Khi nhân vật bị bắt (`isCaptured = true` / `triggerCaptureNameZoom()`), bảng tên (`NameBubble`) của người bị bắt phải được đặt ở **Layer cao nhất toàn cảnh (`zIndex = 999999` trên `capturedNameOverlayLayer`)**, nổi đè lên trên toàn bộ các nhân vật khác, bảng tên người khác, cây cối, sóng nước và cả thân tàu UFO để không bao giờ bị che khuất!

### HẠNG MỤC 8 (4B-08): Thiết kế lại Thanh Trình Chiếu (`Presentation Mode`) & Đồng bộ 100% Nút Bấm Nổi Khối 3D trên Toàn App
- **Phạm vi file**: `src/ui/overlay.ts`, `src/ui/index.css`, `src/ui/result-modal.ts`, `src/ui/settings-modal.ts`, `src/ui/list-modal.ts`.
- **1. Sửa lại Thanh Trình Chiếu (Ảnh 1)**:
  - Thu gọn chiều cao nút `"Bốc!"` bằng đúng các phần tử khác trong thanh trình chiếu (`height: 38px`, `padding: 0 22px`, font `Baloo 2` `17px` — xóa bỏ kiểu nút to tổ bố như Ảnh 1).
  - Đưa nút `"Thoát (P)"` nằm gọn **bên trong** khung viên thuốc của thanh trình chiếu (`height: 38px`, flex item cuối cùng, không bị tràn lệch ra ngoài viền).
  - Thay thế hoàn toàn thẻ `<select>` mặc định của trình duyệt bằng **Custom Cartoon Pill Dropdown** (`border: 2.5px solid #6B3A5B`, `box-shadow: 0 3px 0 #6B3A5B`, `background: #FFF0EA`, `border-radius: 9999px`, mở menu bo tròn viền mận phía trên thanh) ăn khớp 100% với vibe của app.
- **2. Đồng bộ 100% Nút Bấm Nổi Khối & Đổ Bóng trên Toàn App (Ảnh 2)**:
  - Tạo quy chuẩn `.cartoon-control` thống nhất cho **TẤT CẢ** các nút bấm và chip trên Bottom Bar (`Bốc!`, `Mỗi lượt`, `Chế độ`, `Hồi sinh`, `Còn X/Y • Vòng Z`, `Danh sách`, và nút thu gọn `v`), Top Bar và Modals:
    - Cùng chiều cao (`42px` trên Bottom Bar, `36px` trên Top Bar, `38px` trên Presentation Bar).
    - Cùng độ dày viền: `border: 2.5px solid var(--color-stroke-plum)` (`#6B3A5B`).
    - Cùng độ dày bóng đổ nổi khối 3D: `box-shadow: 0 4px 0 var(--color-stroke-plum)` (`4px` đều tăm tắp, không cái dày cái mỏng, không cái nào bị thiếu bóng đổ!).
    - Xóa bỏ cục `<span class="kbd">Space</span>` thừa bên trong nút `Bốc!` ở Bottom Bar và nút `Bốc tiếp` ở `ResultModal`.

### HẠNG MỤC 9 (4B-09): Tính năng Điều Kiện Kết Hợp khi Bốc Nhiều Người ($\ge 2$ người — Ví dụ: 1 Nam 1 Nữ)
- **Phạm vi file**: `src/core/types.ts`, `src/core/config.ts`, `src/core/rng.ts`, `src/ui/overlay.ts`, `src/ui/settings-modal.ts`.
- **Yêu cầu kỹ thuật bắt buộc**:
  - Bổ sung cấu hình `pickConditionMode: 'none' | 'pair_mf' | 'only_female' | 'only_male' | 'custom_quota'` (cùng `customMinMale`, `customMinFemale`).
  - Khi chọn `pair_mf` (Cân bằng Nam - Nữ) với $N = 2$: Dùng thuật toán Efraimidis-Spirakis (`crypto.getRandomValues`) bốc chính xác **1 Nam + 1 Nữ** (với $N > 2$ thì chia đều $\lfloor N/2 \rfloor$ Nam + $\lfloor N/2 \rfloor$ Nữ, nếu một giới tính không còn đủ người trong danh sách sống thì tự động bù suất còn thiếu từ giới tính còn lại để không bao giờ lỗi).
  - Thêm bộ nút chọn nhanh điều kiện ngay trong popup `Mỗi lượt: X người` trên Bottom Bar và trong `SettingsModal`.

### HẠNG MỤC 10 (4B-10): Đồng bộ Hóa Hiển Thị & Hành Động Đặc Biệt cho Skin Custom / Thú Preset (Giữ nguyên hành động loài thú)
- **Phạm vi file**: `src/world/person-sprite.ts`, `src/world/creatures.ts`, và cả 5 Mode.
- **Yêu cầu kỹ thuật bắt buộc**:
  - Đảm bảo mọi nhân vật dùng skin thú (`cow`, `chicken`, `duck`, `cat`, `rabbit`, `bear`, `dog`) hoặc custom avatar cũng được:
    1. Phóng to bảng tên `2.35x` ở Layer trên cùng (`zIndex = 999999`) khi bị bắt.
    2. Thu nhỏ dần chui vào cửa mở UFO rồi **hiện đúng hình con thú / custom skin đó trên buồng lái UFO** cùng chú bò phi công.
    3. Bị móc gắp kéo lên, nhốt vào bong bóng Sóng thần (và nổ bong bóng Anime FX ở cuối), bay parabol trong Bồ nông, chui vào giỏ Cụ Chó.
  - **Giữ nguyên hành động đặc trưng của loài thú**: Khi bị hút UFO hoặc ngập Sóng thần, con bò/thú chạy hoạt ảnh quẫy 4 chân / vỗ cánh / rạp mình trước gió / bơi chó (`dogPaddle`) của riêng loài thú đó — **TUYỆT ĐỐI KHÔNG lấy hành động che quần/ghì váy của người áp vào con bò/thú!**

## 3. BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`PROGRESS_PHASE_4B.md`)

Agent phải tạo file `PROGRESS_PHASE_4B.md` ở thư mục gốc và cập nhật hoàn tất `[x]` toàn bộ 10 mục sau:

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.B (BẢN CHỐT 10 HẠNG MỤC) — "AI BỊ HÚT?"

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4B-01** | Lật Layer Tay & Chân khi đi sang Phải (`vx > 0`: tay trái `x < 0` lên layer trên) so với đi sang Trái (`vx < 0`: tay phải `x > 0` ở layer trên); giữ nguyên layer cổ | `animate`, `impeccable` | [ ] | `character-builder.ts`, `person-sprite.ts` | Đi trái & đi phải đều đúng tay gần camera ở trên |
| **4B-02** | Chân đung đưa con lắc đơn giản quanh khớp hông cố định + Kẹp `y` trong `[296, 784]` xóa lỗi `[INVALID_POSITION]` | `animate`, `review-animations` | [ ] | `character-builder.ts`, `person-sprite.ts`, `crowd.ts` | Chân đều đẹp, 0 lỗi đỏ trên màn hình |
| **4B-03** | Pose UFO & Sóng Thần: UFO đang hút Nữ che quần/váy (`holdSkirt`), Nam đung đưa tay; Sóng thần người bị bắt giang 2 tay sang 2 bên (không bị thân che) | `animate`, `improve-animations` | [ ] | `person-sprite.ts`, `ufo/index.ts`, `tsunami/index.ts` | Nữ che váy, Nam vung tay; Tsunami 2 tay giang rộng |
| **4B-04** | [BÁO ĐỘNG ĐỎ] Hiệu ứng Bong bóng nước phát nổ kiểu Anime 2D FX ở cuối Sóng Thần (Phình căng -> Sao 8 cánh Impact -> Sóng xung kích + Lưỡi liềm nước 950ms) | `animate`, `animation-performance` | [ ] | `tsunami/index.ts`, `bubble-actor.ts` | Thấy rõ 100% vụ nổ bong bóng Anime 60fps |
| **4B-05** | Hoa đào lốc xoáy quanh Cụ Chó: 100% tông Hồng 5 sắc độ, giảm opacity (`0.32–0.62`) trong suốt huyền ảo | `design-taste-frontend`, `animate` | [ ] | `modes/aura-dog/` | Hoa hồng đa sắc độ mờ ảo, không che Cụ Chó |
| **4B-06** | UFO: Hạ cửa mở `10-14px`; Layer `Cửa mở < Tia sáng loe < Nhân vật`; thu nhỏ chui vào cửa lên buồng lái; **Tia sáng fade mất ngay (`300ms`) khi người cuối lên tàu** | `animate`, `review-animations` | [ ] | `ufo-actor.ts`, `beam.ts`, `ufo/index.ts` | Tia sáng tắt mượt ngay khi hút xong người cuối |
| **4B-07** | Ưu tiên Bảng tên (`NameBubble`) người bị bắt ở Layer trên cùng (`zIndex = 999999`), không bị che khuất | `emil-design-eng` | [ ] | `scene.ts`, `name-bubble.ts`, `person-sprite.ts` | Bảng tên người bị bắt nổi trên mọi vật thể |
| **4B-08** | Sửa Thanh Trình Chiếu (nút Bốc `38px`, nút Thoát nằm trong thanh, Custom Pill Dropdown) & Đồng bộ 100% bóng đổ `4px` mọi nút trên toàn App | `emil-design-eng`, `impeccable` | [ ] | `index.css`, `overlay.ts`, `*-modal.ts` | Mọi nút đều có viền `2.5px` + bóng `4px` đồng nhất |
| **4B-09** | Tính năng Điều kiện Kết hợp khi bốc $\ge 2$ người (`Cân bằng 1 Nam - 1 Nữ`, `Chỉ Nữ`, `Chỉ Nam`, `Tùy chỉnh X Nam + Y Nữ`) | `emil-design-eng`, `break-ui` | [ ] | `types.ts`, `rng.ts`, `overlay.ts`, `settings-modal.ts` | Bốc 2 người ra đúng 1 Nam 1 Nữ + fallback an toàn |
| **4B-10** | Đồng bộ Hiển thị & Hành động đặc biệt cho Skin Custom / Thú Preset (giữ nguyên hành động loài thú, không áp pose người lên bò/thú) | `animate`, `improve-animations` | [ ] | `person-sprite.ts`, `creatures.ts`, `modes/*` | Bò/thú phóng to tên, lên buồng lái, vẫy kiểu thú |
```