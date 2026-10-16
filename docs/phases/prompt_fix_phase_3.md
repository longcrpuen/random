# ĐẶC TẢ KỸ THUẬT \& PROMPT SỬA LỖI TOÀN DIỆN — DỰ ÁN "AI BỊ HÚT?" (PHASE 3 HOTFIX \& POLISH)

Tài liệu này là bản chỉ thị kỹ thuật bắt buộc (Single Source of Truth cho đợt sửa lỗi Phase 3). Trước khi sửa bất kỳ dòng code nào, Agent **BẮT BUỘC** phải đọc toàn bộ tài liệu này kết hợp với các file gốc của dự án và **cả 3 skill UI Design** hiện có trong workspace.

## 1\. LỆNH PROMPT COPY-PASTE CHO CODING AGENT

Sao chép đoạn lệnh dưới đây và gửi trực tiếp cho Coding Agent của bạn:

> \*\*LỆNH BẮT BUỘC CHO AGENT:\*\* Trước khi viết hoặc sửa bất kỳ dòng code nào, hãy thực hiện nghiêm ngặt theo đúng thứ tự sau:
>
> 1. Đọc toàn bộ file đặc tả sửa lỗi `PROMPT\_FIX\_PHASE\_3.md` cùng 4 tài liệu gốc của dự án: `PROJECT\_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, và `STATE.md`.
>
> 2. Quét thư mục chứa skills của workspace (`.claude/skills/`, `.agents/skills/`, `.cursor/skills/` hoặc thư mục skills hiện hành) và \*\*ĐỌC LẠI TOÀN BỘ NỘI DUNG CỦA CẢ 3 SKILL UI DESIGN ĐANG CÓ\*\* (bao gồm `design-taste-frontend`, `impeccable`, và skill thiết kế UI/frontend thứ 3 trong thư mục). Tóm tắt ngắn gọn các nguyên tắc cốt lõi từ 3 skill này trước khi lập kế hoạch sửa code để áp dụng trực tiếp vào thiết kế giao diện (NameBubble, Presentation Mode, ResultModal) và chuyển động hoạt hình (Walk Cycle, UFO, Claw, Tsunami, Pelican).
>
> 3. Thực hiện sửa triệt để và chính xác 7 lỗi được mô tả chi tiết trong `PROMPT\_FIX\_PHASE\_3.md`. Tuyệt đối không tạo AI slop, không phá vỡ các hợp đồng trong `CONTRACTS.md`, không dùng `Math.random()` mỗi frame gây giật hình, và không bỏ sót hiệu ứng nổ bong bóng ở chế độ Sóng Thần (đây là lần sửa thứ 4).
>
> 4. Sau khi sửa xong, chạy đầy đủ `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run` và kiểm tra trực quan trên trình duyệt thật ở cả 7 hạng mục trước khi báo cáo kết quả.

## 2\. QUY TẮC BẮT BUỘC VỀ 3 SKILL UI DESIGN \& CHỐNG AI SLOP (STRICT ANTI-SLOP)

Khi áp dụng **3 skill UI Design** (`design-taste-frontend`, `impeccable`, và skill UI/frontend thứ 3 trong workspace) cùng `DESIGN.md` và `CONTRACTS.md`, mọi thay đổi về giao diện và hoạt họa phải tuân thủ tuyệt đối các giới hạn sau:

|Hạng mục|Quy chuẩn bắt buộc áp dụng|Điều cấm tuyệt đối (Zero-Tolerance Anti-Slop)|
|-|-|-|
|**Bảng màu (12 Tokens)**|Chỉ sử dụng 12 biến màu trong `DESIGN.md` (`--color-stroke-plum: #6B3A5B`, `--color-bg-cream: #FFF7F2`, `--color-surface-card: #FFF0EA`, `--color-surface-elevated: #FFE6DD`, `--color-accent-pink: #FF8FAB`, `--color-coral-hover: #FF758F`, `--color-accent-lotus: #F72585`, `--color-mint: #98E4D6`, `--color-butter: #FFE082`, `--color-lavender: #D8B4E2`, `--color-text-body: #562B46`, `--color-text-subtle: #9C6A8B`, `--color-danger-soft: #E63946`).|Cấm viền đen `#000000`, cấm mã màu hex tự chế ngoài bảng, cấm gradient tím-xanh SaaS mặc định.|
|**Nét vẽ \& Đổ bóng**|Mọi nét vẽ PixiJS phải đi qua `StyleKit` (`src/world/style/stylekit.ts`) với màu `#6B3A5B`, `join: 'round'`, `cap: 'round'`. UI DOM dùng viền `3px solid var(--color-stroke-plum)` và Hard Cartoon Offset Shadow (`0 4px 0 var(--color-stroke-plum)`).|Cấm `backdrop-filter: blur()` (glassmorphism), cấm bóng mờ đa sắc (neon glow), cấm card viền mảnh 1px kiểu dashboard quản trị.|
|**Phông chữ \& Ngôn ngữ**|Tiêu đề, nút bấm lớn, bong bóng tên người trúng dùng `Baloo 2` (600–800). Nội dung UI dùng `Nunito` (500–700). 100% tiếng Việt tự nhiên, dí dỏm.|Cấm Inter, Roboto, Arial, system font trần trụi; cấm emoji làm nhân vật/icon; cấm chữ tiếng Anh placeholder.|
|**Chuyển động (Motion)**|Áp dụng đầy đủ *Anticipation* (lấy đà), *Squash \& Stretch* (co giãn bảo toàn thể tích), *Overshoot \& Settle* (`cubic-bezier(0.34, 1.56, 0.64, 1)`), và *Overlapping Action* (trễ pha tự nhiên).|Cấm tween tuyến tính đều đều vô hồn; cấm cập nhật góc xoay ngẫu nhiên mỗi frame gây rung giật (jitter).|

## 3\. ĐẶC TẢ KỸ THUẬT CHI TIẾT CHO 7 LỖI CẦN KHẮC PHỤC

### LỖI 1: Xây lại toàn bộ cấu trúc di chuyển (Walk Cycle \& Locomotion) của nhân vật 2D

* **Phạm vi file**: `src/world/character-builder.ts`, `src/world/person-sprite.ts`, `src/world/crowd.ts`.
* **Hiện trạng lỗi**: Cử động bước đi của nhân vật 2D chưa tự nhiên, thứ tự lớp (z-order) và pha đung đưa của hai tay chưa chuẩn theo giải phẫu chuyển động hoạt hình 2D, khớp vai/hông hoặc tốc độ bước chưa ăn khớp hoàn toàn với vận tốc di chuyển.
* **Yêu cầu kỹ thuật bắt buộc (dựa trên chuẩn 2D Walk Cycle —** [**RebusFarm Walk Cycle Guide**](https://www.google.com/search?q=https://rebusfarm.net/blog/walking-animation-fundamentals-how-to-create-natural-character-movement) **\&** [**AnimSchool Walk Cycle Tips**](https://www.google.com/search?q=https://blog.animschool.edu/2024/03/14/walk-cycle-animation-tips/)**)**:

  1. **Thứ tự phân lớp chiều sâu (Strict 2D Layer Z-Order) trong `character-builder.ts`**:

     * Bật `sortableChildren = true` trên container gốc của nhân vật và gắn cứng thứ tự các lớp từ xa tới gần camera:

       * `backArm` (Tay sau — xa camera nhất): `zIndex = 20` (nằm phía sau hoàn toàn `torso` và `backLeg`).
       * `backLeg` (Chân sau — xa camera): `zIndex = 30`.
       * `torso` \& `bottoms` / `skirt` (Thân áo và quần/váy): `zIndex = 50..60`.
       * `frontLeg` (Chân trước — gần camera): `zIndex = 65` (bước đè qua trước `backLeg` ở pha Passing).
       * `head` \& `hair` (Đầu và tóc): `zIndex = 70`.
       * `frontArm` (Tay trước — gần camera nhất): `zIndex = 80` (luôn đung đưa phía trước toàn bộ `torso` và `bottoms/skirt`, không bao giờ bị thân hoặc váy che khuất).
  2. **Đặt chuẩn Điểm xoay (Pivot / Anchor Point) tại khớp nối**:

     * `frontArm` và `backArm` **BẮT BUỘC** đặt `pivot` ngay tại **khớp vai (shoulder joint)** phía trên cánh tay (không đặt ở tâm hình chữ nhật cánh tay), để khi xoay `rotation`, đầu vai luôn gắn chặt vào thân áo.
     * `frontLeg` và `backLeg` **BẮT BUỘC** đặt `pivot` ngay tại **khớp hông (hip joint)** dưới thân.
  3. **Nguyên lý Đối nghịch Tay - Chân (Contralateral Arm-Leg Opposition) \& Trễ pha (Overlapping Action)**:

     * Trong một chu kỳ bước đi $\\phi \\in \[0, 2\\pi)$, tay và chân cùng một bên cơ thể luôn vung **ngược chiều nhau** để cân bằng trọng lượng:

       * Chân trước (`frontLeg`) bước về phía trước $\\Longleftrightarrow$ Tay trước (`frontArm`) đánh về **phía sau**.
       * Chân sau (`backLeg`) đạp về phía sau $\\Longleftrightarrow$ Tay sau (`backArm`) đánh về **phía trước**.
     * Áp dụng công thức động học theo pha $\\phi$ (có độ trễ pha nhẹ $\\delta\_{\\text{lag}} = 0.18\\text{ rad}$ ở cánh tay để tạo *Overlapping Action* mềm mại và bất đối xứng nhẹ giữa vung trước/vung sau để chống lỗi *Twinning*):

```
       const legSwing = Math.sin(phi);
       // Chân trước và chân sau ngược pha nhau 180 độ (PI)
       frontLeg.rotation = legSwing \* maxLegAngle;
       backLeg.rotation = -legSwing \* maxLegAngle;
       
       // Chân đang đưa về phía trước (pha Passing, cos(phi) > 0) nhấc nhẹ gối lên để chống trượt chân (foot sliding)
       frontLeg.y = hipY - Math.max(0, Math.cos(phi)) \* stepLiftPx;
       backLeg.y = hipY - Math.max(0, -Math.cos(phi)) \* stepLiftPx;
       
       // Tay trước ngược pha với chân trước, tay sau ngược pha với chân sau + trễ pha nhẹ (overlapping action)
       const frontArmWave = Math.sin(phi + Math.PI - 0.18);
       const backArmWave = Math.sin(phi - 0.18);
       // Biên độ vung ra phía trước rộng hơn nhẹ (1.15x) so với vung ra sau (0.85x)
       frontArm.rotation = frontArmWave \* maxArmAngle \* (frontArmWave > 0 ? 1.15 : 0.85);
       backArm.rotation = backArmWave \* maxArmAngle \* (backArmWave > 0 ? 1.15 : 0.85);
       
       ```

  4. **Đầy đủ 4 Pha Trọng Lượng (Contact – Down – Passing – High Point)**:

     * Vì 1 chu kỳ $\\phi \\in \[0, 2\\pi)$ gồm **2 bước chân** (trái và phải), thân người (`torso`) và đầu (`head`) phải nhấp nhô theo tần số **gấp đôi** tần số chân ($2\\phi$):

       * Hạ thấp trọng tâm ở pha **Down** ($\\phi = \\pi/4, 5\\pi/4$) và nâng cao ở pha **Up / High Point** ($\\phi = 3\\pi/4, 7\\pi/4$):

```
         const verticalBob = -Math.cos(2 \* phi) \* bobAmplitudePx; // bobAmplitudePx \~ 2.5px..3.5px
         bodyRoot.y = baseGroundY + verticalBob;
         head.y = baseHeadY + verticalBob \* 0.35 - Math.sin(2 \* phi - 0.3) \* 1.2; // đầu trễ pha nhẹ so với thân
         torso.rotation = (movingDirection \* 0.04) + Math.sin(phi) \* 0.025; // nghiêng nhẹ theo hướng đi
         
         ```

  5. **Đồng bộ vận tốc thực tế \& Tôn trọng `lockPose`**:

     * Tốc độ tăng pha `phi += (speed / strideLength) \* dt` phải tỷ lệ thuận với vận tốc dịch chuyển thực tế của nhân vật trên phố. Khi đứng yên (`speed === 0`), nội suy mượt `frontLeg`, `backLeg`, `frontArm`, `backArm` về `0`.
     * Khi nhân vật đang có `isPoseLocked === true` (theo `CONTRACTS.md` Mục 4), hàm cập nhật `walk cycle` **TUYỆT ĐỐI KHÔNG ĐƯỢC** chạy hay ghi đè góc xoay tứ chi.

### LỖI 2: Sửa lại cơ chế Hiện Tên — Chỉ hiện tên TO, RÕ ở đúng khoảnh khắc BỊ BẮT

* **Phạm vi file**: `src/world/name-bubble.ts`, `src/world/person-sprite.ts`, `src/world/crowd.ts`, và cả 5 mode trong `src/modes/\*/index.ts`.
* **Hiện trạng lỗi**: Khi bấm nút **"Bốc!"**, hệ thống ẩn tên ngay lập tức hoặc xử lý ẩn/hiện tên quá sớm ngay từ lúc khởi đầu lượt bốc, làm mất sạch sự hồi hộp kịch tính; khi nhân vật bị bắt thì tên lại chưa đủ to và nổi bật để nhìn rõ từ xa.
* **Yêu cầu kỹ thuật bắt buộc**:

  1. **Giữ nguyên kịch tính lúc mới bấm "Bốc!" (Pha Dạo đầu / Rình mồi)**:

     * Khi người dùng bấm **"Bốc!"** (`engine.requestRound()`), **CẤM ẩn ngay lập tức** các bong bóng tên trên phố và **CẤM làm lộ trước** ai là `chosen`.
     * Trong suốt pha dạo đầu của mọi mode (UFO đang bay xuống rọi đèn tìm kiếm, Càng gắp đang lắc lư dò mồi hoặc gắp hụt NPC, Sóng thần đang dâng nước, Bồ nông đang lượn tìm, Cụ Chó đang vung gậy), toàn bộ đám đông giữ nguyên trạng thái hiển thị bình thường như nhau.
  2. **Trigger Hiện Tên Đúng Khoảnh Khắc "Bị Bắt" (Capture Climax Trigger)**:

     * Thêm phương thức chuẩn trên `PersonSprite` / `NameBubble`: `revealAsCapturedWinner(): void` (và trên `CrowdManager`: `onTargetCaptured(capturedIds: string\[])`).
     * Chỉ gọi hàm này tại **ĐÚNG FRAME NHÂN VẬT THỰC SỰ BỊ TÓM**:

       * **Mode UFO**: Ngay khi tia hút khóa mục tiêu và nhấc nạn nhân lên khỏi mặt đất vào bụng đĩa (bắt đầu Pha C).
       * **Mode Máy Gắp (Claw)**: Ngay khi ngàm móc khép chặt vào cổ áo nạn nhân thật và bắt đầu kéo lên.
       * **Mode Sóng Thần (Tsunami)**: Ngay khi quả bong bóng khí (`BubbleActor`) phình ra bao bọc trọn lấy nạn nhân.
       * **Mode Bồ Nông (Pelican)**: Khi mỏ bồ nông ngoạm trúng nạn nhân (và giữ hiển thị rõ ràng khi phun từng người ra).
       * **Mode Cụ Chó (Aura Dog)**: Ngay khi thòng lọng từ hồ lô thít trúng cổ áo nạn nhân.
  3. **Phóng to \& Làm nổi bật Tên Người Bị Bắt**:

     * Ngay tại thời điểm `revealAsCapturedWinner()` được kích hoạt:

       * Làm mờ nhẹ (`alpha -> 0` trong 250ms) bong bóng tên của những người **không bị bắt** xung quanh để tránh rối mắt.
       * Bong bóng tên (`NameBubble`) của người bị bắt lập tức bật hiển thị (`visible = true`, `alpha = 1`), **phóng to kích thước lên `1.55x - 1.75x` (hoặc tăng font `Baloo 2 ExtraBold 800` lên tối thiểu `24px - 28px`)** với hiệu ứng nảy đàn hồi (`--ease-overshoot`), nền màu vàng bơ sáng (`#FFE082`) hoặc trắng kem (`#FFF7F2`), viền đôi màu hồng cánh sen (`#F72585`) và mận đậm (`#6B3A5B`) dày `3.5px`, luôn nổi ở tầng `zIndex` cao nhất phía trên đầu nạn nhân để cả khán phòng nhìn rõ tên ngay lập tức.

### LỖI 3: Sửa lỗi vị trí Đĩa Bay UFO bị lệch góc trên bên phải màn hình

* **Phạm vi file**: `src/modes/ufo/ufo-actor.ts`, `src/modes/ufo/beam.ts`, `src/modes/ufo/index.ts`.
* **Hiện trạng lỗi**: Khi chạy mode UFO, các nhân vật bị hút bay lên đúng vị trí giữa màn hình nhưng bản thân chiếc đĩa bay (`UfoActor`) lại nằm lệch ở góc trên bên phải màn hình, khiến người bị hút vào khoảng không vô lý.
* **Yêu cầu kỹ thuật bắt buộc**:

  1. **Căn chuẩn UFO bay từ Chính Giữa Đỉnh Màn Hình xuống (Top-Center Descent)**:

     * Tính tọa độ tâm ngang chuẩn từ `stage.bounds` (hoặc kích thước logic/viewport đồng nhất của `ctx.container`):

```
       const centerX = (stage.bounds.xMin + stage.bounds.xMax) \* 0.5; // 960 trong không gian 1920x1080
       const startY = stage.bounds.yMin - 180; // Xuất phát phía trên đỉnh màn hình, chính giữa
       const hoverY = stage.bounds.yMin + stage.bounds.height \* 0.22; // Dừng lơ lửng ở 22% từ trên xuống, chính giữa
       
       ```

     * Kiểm tra và xóa bỏ mọi phép cộng/trừ offset sai hoặc gán nhầm tọa độ local/global trên `ufoActor` hay container cha khiến `ufoActor.x` bị đẩy sang góc phải.
     * Trong Pha A (Xuất hiện), UFO phải bay thẳng **từ chính giữa phía trên màn hình (`centerX, startY`) hạ xuống giữa màn hình (`centerX, hoverY`)** với hiệu ứng *anticipation \& overshoot*.
  2. **Khóa chặt Điểm Hội Tụ Hút Người vào đúng Cửa Bụng Đĩa (`ufoActor.hatchPoint()`)**:

     * `TractorBeam` và đường cong hút từng nạn nhân (`chosen`) **BẮT BUỘC** lấy tọa độ đích trực tiếp từ `ufoActor.hatchPoint()` trong cùng một hệ quy chiếu tọa độ (`ctx.container`):

       * Đỉnh chùm tia hút (`beamTopX, beamTopY`) = `ufoActor.hatchPoint()`.
       * Điểm kết thúc đường bay của nạn nhân khi bị hút lên = `ufoActor.hatchPoint()`.
       * Mask cắt nhân vật khi chui vào bụng đĩa phải đặt khớp 100% với mép dưới của `ufoActor` tại `(ufoActor.x, ufoActor.y)`.
     * Viết kiểm tra bất biến (invariant assertion): Trong suốt Pha B và Pha C, `Math.abs(beam.x - ufoActor.x) < 1` và điểm cuối quỹ đạo hút người phải có `Math.abs(targetEndPos.x - ufoActor.hatchPoint().x) < 2`.

### LỖI 4: Sửa lỗi Chế độ Máy Gắp Thú (Claw Mode) — Móc kéo lên phải lôi người theo

* **Phạm vi file**: `src/modes/claw/claw-actor.ts`, `src/modes/claw/index.ts`, `src/world/crowd.ts`.
* **Hiện trạng lỗi**: Càng gắp hạ xuống vị trí nhân vật và đóng ngàm rồi kéo lên, nhưng nhân vật không bay lên theo móc mà vẫn ở lại dưới mặt đất.
* **Yêu cầu kỹ thuật bắt buộc**:

  1. **Ngắt cập nhật mặt đất và Khóa Pose ngay khi ngàm móc khép lại**:

     * Ngay tại thời điểm móc chạm đáy và khép ngàm bắt mục tiêu (`chosen`):

       * Gọi `personSprite.setPose('dangle', { lock: true })` để khóa chặt tư thế bị treo (chân buông thõng đung đưa).
       * Đánh dấu trạng thái bị bắt (`personSprite.isCaptured = true` hoặc tạm tách khỏi vòng lặp cập nhật vị trí đi bộ của `CrowdManager`) để `CrowdManager` tuyệt đối không ghi đè lại `x, y` của nhân vật về vỉa hè.
  2. **Ràng buộc vị trí Nhân vật theo Điểm Kẹp (`claw.getGripPoint()`) trên từng frame**:

     * Trong suốt pha kéo cáp lên (`ascend` / `retract`) và pha di chuyển ngang trên ray (`carry`), cập nhật trực tiếp tọa độ của `personSprite` theo điểm kẹp giữa hai ngàm móc ở **mỗi frame của ticker**:

```
       const grip = clawActor.getGripWorldPoint(); // Tọa độ điểm kẹp thực tế giữa 2 ngàm móc trong cùng không gian container
       victimSprite.x = grip.x + Math.sin(clawActor.swingAngle) \* 4;
       victimSprite.y = grip.y + victimCollarOffsetY; // Khớp đúng vị trí cổ áo/vai nhân vật nằm giữa ngàm kẹp
       victimSprite.rotation = clawActor.swingAngle \* 0.85; // Đung đưa mềm mại theo góc lắc con lắc của móc
       
       ```

     * Đảm bảo cả khi gắp 1 người lẫn khi gắp nhiều người ($N > 1$, đa càng độc lập), mỗi càng (`ClawActor\[i]`) đều lôi chính xác nạn nhân `chosen\[i]` của càng đó từ mặt đất lên tận đỉnh màn hình / buồng thả quà.
     * Thêm bài test tự động trong `test/claw.test.ts`: Kiểm chứng rằng trong pha `ascend`, khi `clawActor.y` giảm đi $\\ge 200\\text{px}$ thì `victimSprite.y` cũng phải giảm đi tương ứng $\\ge 200\\text{px}$ (sai số so với `grip.y + offset` $< 2\\text{px}$).

### LỖI 5: Sửa dứt điểm Chế độ Sóng Thần (Tsunami Mode) — Chống giật tay chân (Động tác Bơi) \& Bắt buộc có Hiệu ứng Bong Bóng Nổ (CẢNH BÁO NGHIÊM TRỌNG: LẦN THỨ 4!)

* **Phạm vi file**: `src/modes/tsunami/index.ts`, `src/modes/tsunami/bubble-actor.ts`, `src/world/person-sprite.ts`, `src/world/character-builder.ts`.
* **Tầm nghiêm trọng**: **ĐÂY LÀ LẦN THỨ 4 NGƯỜI DÙNG PHẢI NHẮC LẠI LỖI NÀY!** Tuyệt đối không được làm qua loa hay để sót bất kỳ chi tiết nào dưới đây.
* **Hiện trạng 2 lỗi nghiêm trọng trong Tsunami Mode**:

  1. Khi nhân vật bị bắt vào trong quả bong bóng nước, tay chân nhân vật bị **giật cục liên hồi (jitter/flicker)** thay vì khua khoắng mượt mà như đang bơi.
  2. Quả bong bóng bắt người (`BubbleActor`) **vẫn thiếu hiệu ứng nổ tung (bubble pop)** ở cuối màn trước khi giải phóng nhân vật và rút nước.
* **Yêu cầu kỹ thuật bắt buộc để xử lý triệt để 100%**:

  1. **Chấm dứt hoàn toàn hiện tượng giật tay chân — Xây dựng Pose `'swim'` mượt mà**:

     * **Nguyên nhân gây giật**: Do xung đột giữa vòng lặp `walk cycle` / `panic` của `CrowdManager` với pose trong bong bóng, hoặc do dùng `Math.random()` / bước nhảy góc rời rạc trên mỗi frame.
     * **Cách sửa bắt buộc**:

       * Ngay khi nhân vật được đưa vào `BubbleActor`, gọi `personSprite.setPose('swim', { lock: true })` và đặt `personSprite.isCaptured = true` để **chặn đứng 100%** mọi can thiệp từ `CrowdManager` và `walk cycle`.
       * Trong `character-builder.ts` / `person-sprite.ts`, cài đặt động tác `'swim'` (bơi / khua khoắng tay chân trong nước) chỉ dùng **hàm lượng giác liên tục theo biến thời gian tích lũy `elapsedSec` (tuyệt đối CẤM dùng `Math.random()` trong hàm update per-frame)**:

```
         // Động tác bơi / khua nước mượt mà liên tục (C1 smooth sinusoidal motion):
         const swimPhase = elapsedSec \* 5.2 + personPhaseOffset;
         // Thân người nghiêng lượn sóng nhẹ như đang nổi trong nước
         torso.rotation = Math.sin(swimPhase \* 0.5) \* 0.16;
         head.rotation = Math.sin(swimPhase \* 0.5 - 0.3) \* 0.1;
         
         // Hai tay quạt nước luân phiên nhịp nhàng (vươn lên quạt xuống)
         frontArm.rotation = -0.95 + Math.sin(swimPhase) \* 0.85;
         backArm.rotation = -0.95 + Math.sin(swimPhase + Math.PI) \* 0.85;
         
         // Hai chân đạp nước so le mềm mại (flutter kick)
         frontLeg.rotation = Math.sin(swimPhase \* 1.35) \* 0.5;
         backLeg.rotation = Math.sin(swimPhase \* 1.35 + Math.PI) \* 0.5;
         
         ```

       * Kiểm tra trên mọi frame: độ lệch góc giữa 2 frame liên tiếp $\\vert{}\\Delta \\theta\\vert{} \\le \\omega \\cdot \\Delta t$, không bao giờ có bước nhảy giật cục.
  2. **Bắt buộc thực thi Hiệu ứng Nổ Bong Bóng Bắt Người (`BubbleActor.pop()`) rõ ràng, hoành tráng**:

     * Sau khi các quả bong bóng nhốt người (`BubbleActor` chứa `chosen`) đã nổi lên vị trí trung tâm màn hình và dừng lại đủ nhịp để người xem quan sát nhân vật đang bơi bên trong:
     * **TUYỆT ĐỐI KHÔNG ĐƯỢC** kết thúc mode ngay hoặc xóa/ẩn bong bóng đột ngột trong `finally`. Phải `await` trọn vẹn pha **`popCapturedBubbles()`** kéo dài `700ms – 900ms` cho **chính các quả bong bóng đang nhốt người (`BubbleActor`)**:

       * **Giai đoạn 1 — Phình căng sắp nổ (Swell \& Wobble, `220ms`)**:

         * Quả bong bóng nhốt người phình to từ `scale = 1.0` lên `scale = 1.32` theo trục elip co giãn (`scaleX = 1.35, scaleY = 1.28`), viền hồng/xanh mint sáng rực lên.
       * **Giai đoạn 2 — Nổ BỤP! (`Bubble Pop Explosion`, `500ms`)**:

         * Tại đúng tích tắc nổ:

           1. Phát âm thanh `playBubblePop()` rõ giòn.
           2. Ẩn lớp màng cầu của quả bong bóng (`bubbleSphere.visible = false`), **NHƯNG GIỮ NGUYÊN container hiệu ứng nổ (`popEffectsLayer`) hiển thị trên màn hình**.
           3. Vẽ đồng thời 3 lớp hiệu ứng thị giác ngay tại tâm quả bong bóng vừa vỡ:

              * **2 vòng sóng xung kích (Expanding Shockwave Rings)**: Vẽ bằng `StyleKit` với màu `--color-mint` (`#98E4D6`) và `--color-accent-pink` (`#FF8FAB`) bung từ bán kính `1.0 \* R` ra `2.2 \* R`, độ dày nét giảm dần từ `4px -> 1px` và `alpha` từ `1.0 -> 0`.
              * **20 Giọt nước bắn tung tóe (Radial Water Droplets \& Foam Splash)**: 20 hạt giọt nước lớn nhỏ (màu `#98E4D6`, `#FFF7F2`, `#FFE082` có viền mận `#6B3A5B` dày `2px`) phóng vút từ ме́p bong bóng ra 360 độ theo vận tốc hướng tâm $v\_r = 180\\text{..}320\\text{ px/s}$ kèm trọng lực rơi nhẹ.
              * **8 Tia vỡ hoạt hình (Cartoon Pop Lines / Star Sparks)**: Các vạch tia nổ ngắn xung quanh chu vi quả bóng tạo cảm giác "BỤP!" đậm chất hoạt hình 2D.
           4. **Giải phóng nhân vật \& Hiện tên to**: Ngay khi bong bóng vừa nổ tung, nhân vật chuyển sang tư thế `'armsUp'` (hoặc bật nảy *squash \& stretch*), kích hoạt `revealAsCapturedWinner()` hiện bong bóng tên thật to trên đầu trong ít nhất `600ms` trước khi nước rút hoàn toàn và mở bảng kết quả.

### LỖI 6: Chế độ Bồ Nông (Pelican Mode) — Làm chậm nhịp độ diễn hoạt

* **Phạm vi file**: `src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts`.
* **Hiện trạng lỗi**: Toàn bộ chuỗi hành động của Bồ Nông (bay sà xuống, ngoạm người, ngửa cổ lấy đà, há mỏ phun người ra) đang diễn ra quá nhanh, người xem không kịp thưởng thức biểu cảm hài hước và quỹ đạo parabol.
* **Yêu cầu kỹ thuật bắt buộc**:

  * Giảm tốc độ chuyển động / tăng thời lượng (`duration`) của toàn bộ các pha trong `PelicanMode` lên **1.6x – 1.8x** (tức chậm lại khoảng 40%):

    1. **Pha Bay Lượn \& Sà Xuống (Swoop Approach)**: Tăng thời lượng lên `1.7s – 2.0s` (nhịp đập cánh chậm rãi, có sức nặng).
    2. **Pha Ngoạm Người \& Phồng Túi Mỏ (Scoop \& Pouch Gulp)**: Tăng thời lượng ngoạm lên `1.2s – 1.4s`, và thêm một khoảng **nghỉ tạo điểm nhấn (`hold / dramatic pause` 350ms–450ms)** khi bồ nông đứng/bay giữa màn hình với chiếc túi mỏ phồng to núng nính chứa người bên trong.
    3. **Pha Ngửa Cổ Lấy Đà (Wind-up Anticipation)**: Tăng thời lượng vươn cổ ngửa ra sau lấy đà lên `0.9s – 1.1s` trước khi chúi đầu về phía trước.
    4. **Pha Phun Từng Người (Parabolic Spit \& Landing)**:

       * Tăng thời gian bay trên không theo đường parabol của mỗi người từ mỏ bồ nông xuống mặt đất lên `1.0s – 1.2s`.
       * Giãn khoảng cách giữa 2 lần phun liên tiếp (`stagger interval`) lên `550ms – 700ms`.
       * Khi tiếp đất (*squash \& bounce*), giữ nhịp choáng váng với vòng 3 ngôi sao xoay trên đầu và bong bóng tên phóng to đủ lâu (`800ms`) trước khi kết thúc lượt.
  * Đảm bảo ngân sách thời gian `engine.modeBudget(N)` đủ rộng để không cắt ngang hoạt ảnh của Bồ Nông khi $N$ lớn.

### LỖI 7: Sửa lỗi Chế độ Trình Chiếu (`Presentation Mode`) làm mất khung bốc random và khung kết quả

* **Phạm vi file**: `src/ui/overlay.ts`, `src/ui/result-modal.ts`, `src/ui/index.css`, `src/world/scene.ts`.
* **Hiện trạng lỗi**: Khi bật chế độ Trình Chiếu, toàn bộ khung giao diện biến mất hết, làm **mất luôn cả khung điều khiển khi bốc random** lẫn **khung hiện kết quả (`ResultModal`)** sau khi bốc xong.
* **Yêu cầu kỹ thuật bắt buộc**:

  1. **Phân tách rõ phần tử cần ẩn và phần tử BẮT BUỘC GIỮ LẠI trong `Presentation Mode`**:

     * **Tuyệt đối CẤM** đặt `display: none` hoặc `visibility: hidden` hoặc `opacity: 0` lên toàn bộ `#app-ui` / `.ui-overlay` gốc!
     * Khi ở chế độ Trình Chiếu (`.presentation-mode` hoặc `stage.isPresentation === true`):

       * **CHỈ ẨN** các bảng quản trị/cấu hình phụ trợ:

         * Side Drawer danh sách người chơi (`.side-drawer`, `.drawer-toggle`).
         * Các nút mở Modal Cài Đặt, Modal Quản lý Danh sách, các thanh công cụ Debug (`F2`–`F8`), thông số kỹ thuật phụ.
       * **BẮT BUỘC HIỂN THỊ ĐẦY ĐỦ 100%**:

         1. **Khung Bốc Random (Presentation Pick Bar / HUD)**:

            * Hiển thị một thanh/khung điều khiển nổi gọn gàng, thẩm mỹ đúng chuẩn `DESIGN.md` ở chính giữa cạnh dưới màn hình (nền `--color-surface-card` `#FFF0EA`, viền `3px solid #6B3A5B`, `box-shadow: 0 4px 0 #6B3A5B`, bo tròn `9999px`), bao gồm:

              * Nút **"Bốc!"** nổi bật (hoặc hiển thị trạng thái *"Đang bốc: \[Tên Mode]..."* khi lượt bốc đang diễn ra).
              * Chip hiển thị số người còn lại (`Còn lại: X người`).
              * Nút nhỏ gọn để **Thoát chế độ trình chiếu** (biểu tượng thu nhỏ / phím tắt `P`).
         2. **Banner / Khung Quay Chọn Mode Ngẫu Nhiên ("Bất ngờ" / Surprise Roulette)**:

            * Khi ở chế độ chọn mode `"Bất ngờ"`, khung hiệu ứng quay/chọn mode random trên màn hình **phải hiển thị đầy đủ, rõ nét** giữa màn hình, không được phép bị CSS của `.presentation-mode` ẩn mất.
         3. **Khung Hiện Kết Quả (`ResultModal` \& Winner Corner Chip)**:

            * Đảm bảo `.result-modal` và `.result-chip` có `z-index` độc lập và **luôn hiển thị (`display: flex`)** bất kể đang ở chế độ thường hay chế độ Trình Chiếu.
            * Đặc biệt trong `.presentation-mode .result-modal`: Phóng to kích thước thẻ kết quả và cỡ chữ tên người trúng giải lên `1.25x` để nhìn từ xa trên máy chiếu cực kỳ sắc nét, giữ nguyên các nút **"Bốc tiếp"** và **"Đóng"**.

## 4\. QUY TRÌNH KIỂM THỬ \& NGHIỆM THU BẮT BUỘC TRƯỚC KHI HOÀN TẤT

Agent **KHÔNG ĐƯỢC** báo cáo hoàn thành nếu chưa vượt qua toàn bộ 6 bước kiểm định sau:

1. **Đọc \& Áp dụng 3 Skill UI Design**: Liệt kê tên 3 skill đã đọc trong workspace và các quy tắc thiết kế đã áp dụng vào bản vá.
2. **Kiểm tra Biên dịch \& Tĩnh**:

   * `npx tsc --noEmit` $\\rightarrow$ **0 lỗi**.
   * `npm run lint` $\\rightarrow$ **0 lỗi, 0 cảnh báo**.
   * `npm run build` $\\rightarrow$ **Build thành công 100%**.
3. **Bổ sung \& Chạy Unit/Integration Tests (`npx vitest run`)**:

   * Thêm test cho **Walk Cycle**: Kiểm chứng `frontArm` và `frontLeg` ngược pha nhau ($\\sin(\\phi) \\cdot \\sin(\\phi + \\pi - \\delta) < 0$ tại điểm cực đại), `zIndex` tuân thủ `backArm < backLeg < torso < frontLeg < frontArm`, và `lockPose` chặn hoàn toàn `walk cycle`.
   * Thêm test cho **Name Reveal**: Kiểm chứng lúc mới gọi `mode.run()` tên người được chọn chưa bị phóng to/tách biệt, chỉ sau khi qua mốc capture mới kích hoạt `revealAsCapturedWinner()`.
   * Thêm test cho **UFO Center**: Kiểm chứng `ufoActor.x` tại pha hover nằm chính giữa `stage.bounds` ($\\pm 5\\text{px}$) và trùng trục ngang với `beam` + `hatchPoint()`.
   * Thêm test cho **Claw Payload**: Kiểm chứng `victimSprite.y` đi lên đồng bộ với `clawActor.getGripWorldPoint().y` trong suốt pha kéo lên.
   * Thêm test cho **Tsunami Swim \& Bubble Pop**: Kiểm chứng pose `'swim'` biến thiên mượt không dùng `Math.random()`, và `BubbleActor.pop()` được gọi + hoàn tất hiệu ứng vỡ bong bóng trước khi `tsunamiMode.run()` kết thúc.
   * Thêm test cho **Presentation Mode DOM**: Kiểm chứng khi bật `.presentation-mode`, phần tử nút Bốc / khung bốc random và `.result-modal` vẫn có `display !== 'none'` và `visibility !== 'hidden'`.
4. **Kiểm tra trực quan trên trình duyệt thật (Chrome / Playwright)**: Mở từng mode (`ufo`, `claw`, `tsunami`, `pelican`) và chế độ Trình chiếu (`P`) để xác nhận bằng mắt thường mọi chuyển động đều mượt mà ở 60 FPS.

