# ĐẶC TẢ KỸ THUẬT & CHỈ THỊ THỰC THI — TIẾN TRÌNH PHASE 4.A (MERGE CHUẨN, PHÂN LUỒNG SKILL EMIL KOWALSKI & SỬA DỨT ĐIỂM 15 LỖI THỰC TẾ)

Tài liệu này là bản chỉ thị kỹ thuật bắt buộc cho **Phase 4.a** của dự án **"Ai Bị Hút?"**, được đúc kết trực tiếp từ ảnh chụp kiểm thử thực tế và cấu trúc thư mục `.agents/skills/` của dự án. Agent **BẮT BUỘC** đọc toàn bộ tài liệu này, thực hiện quy trình Git Merge chuẩn, tạo file theo dõi tiến độ `PROGRESS_PHASE_4A.md`, đọc đúng danh sách **8 Skill chọn lọc** trong `.agents/skills/` theo phân luồng bên dưới, và sửa triệt để 15 hạng mục kỹ thuật.

## 1. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO AGENT

Sao chép đoạn lệnh dưới đây và dán cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — BƯỚC SANG TIẾN TRÌNH PHASE 4.A:**
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ mục nào:
> 1. **Đọc tài liệu gốc:** Đọc toàn bộ file `PHASE_4A_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`.
> 2. **Đọc có chọn lọc đúng 8 Skill trọng tâm trong `.agents/skills/` (CẤM đọc tràn lan các skill khác tech-stack):**
>    Trong thư mục `.agents/skills/` hiện có 17 thư mục (bao gồm `design-taste-frontend`, `impeccable` và bộ `emilkowalski/skills`). Để tránh tràn bộ nhớ ngữ cảnh (context bloat), **TUYỆT ĐỐI BỎ QUA** các skill không thuộc nền tảng Web Vanilla TS/PixiJS (`write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`, `pick-ui-library`, `prototype`). Ngược lại, **BẮT BUỘC ĐỌC ĐẦY ĐỦ FILE `SKILL.md` CỦA ĐÚNG 8 SKILL SAU ĐÂY** và áp dụng theo phân luồng trong Mục 2.1 của `PHASE_4A_SPEC_AND_PROMPT.md`:
>    - Nhóm UI & Anti-Slop: `.agents/skills/design-taste-frontend/SKILL.md`, `.agents/skills/impeccable/SKILL.md`, `.agents/skills/emil-design-eng/SKILL.md`.
>    - Nhóm Thiết kế & Sửa lỗi Chuyển động: `.agents/skills/animate/SKILL.md`, `.agents/skills/improve-animations/SKILL.md`, `.agents/skills/animation-performance/SKILL.md`.
>    - Nhóm Kiểm định & Phá vỡ giao diện cuối pha: `.agents/skills/review-animations/SKILL.md`, `.agents/skills/break-ui/SKILL.md`.
> 3. **Kiểm toán & Merge Git chuẩn chỉnh:** Chạy `git status`, `git branch -a`, `git worktree list`, `git log --all --oneline --graph` để kiểm tra toàn bộ các nhánh/worktree từ các phase gần đây (3e, 3f, 3g...) chưa được merge đồng bộ. Thực hiện merge chuẩn toàn bộ thay đổi hợp lệ về nhánh tích hợp chính, giải quyết sạch mọi conflict mà không làm mất tính năng, chạy test xác nhận xanh 100%, sau đó tạo nhánh `feature/phase-4a-fixes-and-polish`.
> 4. **Khởi tạo & Cập nhật File Theo Dõi Tiến Độ (`PROGRESS_PHASE_4A.md`):** Tạo ngay file `PROGRESS_PHASE_4A.md` ở thư mục gốc theo đúng mẫu bảng 16 mục (`4A-00` đến `4A-15`) trong Mục 2.3 của `PHASE_4A_SPEC_AND_PROMPT.md`. Trước khi bắt đầu sửa từng hạng mục, đánh dấu `[/] Đang xử lý`, và ngay sau khi sửa xong + chạy test pass cho hạng mục đó, cập nhật thành `[x] Hoàn tất` kèm ghi chú file đã sửa.
> 5. **Sửa triệt để 15 lỗi kỹ thuật trong Mục 3 của `PHASE_4A_SPEC_AND_PROMPT.md`:** Đặc biệt lưu ý:
>    - Sửa lại tư duy hướng đi Trái/Phải và đảo động thứ tự layer tay trái/tay phải theo chiều đi, sửa dứt điểm lỗi chân bị "tật" chữ X và lỗi ống quần/chân đè sai layer.
>    - Dỡ bỏ mọi cơ chế `lock`/`freeze` đang làm nhân vật đứng đơ như tượng trong UFO và Sóng Thần: người bị bắt phải vùng vẫy liên tục, người không bị bắt phải chạy động tác che quần đùi (nam) / ghì váy (nữ) / đập nước (sóng thần); đám đông chạy hỗn loạn chạm biên trái/phải phải tự động bật ngược lại (`vx = -vx`).
>    - **[CẢNH BÁO ĐỎ — LẦN THỨ 5]:** Bắt buộc phải hiển thị rõ ràng hiệu ứng **Nổ Bong Bóng Bắt Người (`BubbleActor.pop()`)** kéo dài `900ms` ở cuối chế độ Sóng Thần trước khi rút nước và kết thúc lượt!
>    - Sửa dứt điểm lỗi mất toàn bộ khung UI trong Chế độ Trình Chiếu (`Presentation Mode`).
> 6. **Nghiệm thu bằng `review-animations` & `break-ui`:** Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run` và mở trình duyệt thật kiểm tra trực quan cả 15 hạng mục trước khi báo cáo hoàn tất Phase 4.a.

## 2. CHIẾN LƯỢC PHÂN LUỒNG ĐỌC SKILL (`.agents/skills/`), GIT MERGE & FILE `PROGRESS_PHASE_4A.md`

### 2.1. Phân luồng đọc và áp dụng bộ Skill trong `.agents/skills/` (Chống loãng Context)

Thư mục `.agents/skills/` của dự án hiện chứa 17 skill (gồm `design-taste-frontend`, `impeccable` và bộ [emilkowalski/skills](https://www.google.com/search?q=https%3A%2F%2Fagenticskills.io%2Fskills%2Femilkowalski-skills)). Agent **PHẢI** tuân thủ bảng phân luồng dưới đây để đọc đúng skill cho đúng đầu việc:

| Phân nhóm | Đường dẫn file Skill trong `.agents/skills/` | Thời điểm đọc & Hạng mục áp dụng bắt buộc |
| :--- | :--- | :--- |
| **1. Nhóm UI Polish & Anti-Slop** | • `.agents/skills/design-taste-frontend/SKILL.md`<br>• `.agents/skills/impeccable/SKILL.md`<br>• `.agents/skills/emil-design-eng/SKILL.md` | **Đọc ngay đầu Phase 4.a.** Áp dụng trực tiếp vào:<br>• `4A-06`: Tinh chỉnh nút "Bốc tiếp" và lưới thẻ `ResultModal` (optical alignment, hierarchy).<br>• `4A-11`: Cân đối bố cục Tòa nhà A2 NEU & Hội trường A.<br>• `4A-12`: Thiết kế thanh Bottom Bar thu gọn và Popup trong `Presentation Mode`.<br>• `4A-13`: Phóng to Boxchat Tên người bị bắt nổi bật nhưng không thô. |
| **2. Nhóm Xây dựng & Cải thiện Animation** | • `.agents/skills/animate/SKILL.md`<br>• `.agents/skills/improve-animations/SKILL.md`<br>• `.agents/skills/animation-performance/SKILL.md` | **Đọc trước khi sửa code ở `src/world/` và `src/modes/`.** Áp dụng vào:<br>• `4A-01 & 4A-02`: Chu kỳ đi bộ 2D Walk Cycle, đảo layer tay/chân, khớp ống quần.<br>• `4A-03, 4A-04, 4A-05`: Chú bò gạt cần, tốc độ hút UFO ổn định, cửa bụng đóng/mở.<br>• `4A-07 & 4A-08`: Đám đông bật ngược ở biên; động tác vùng vẫy, che quần, ghì váy, đập nước.<br>• `4A-09`: Chuỗi 3 pha Phình căng $\rightarrow$ Nổ Bụp $\rightarrow$ Sóng xung kích của bong bóng Sóng Thần.<br>• `4A-14 & 4A-15`: Lốc xoáy hoa đào Oogway (`aura-dog`) và nhánh hoa bị hút (`ufo`). |
| **3. Nhóm Kiểm định Chuyển động & Phá vỡ UI** | • `.agents/skills/review-animations/SKILL.md`<br>• `.agents/skills/break-ui/SKILL.md` | **Đọc và thực thi ở bước Nghiệm thu cuối cùng.**<br>• Dùng [review-animations](https://www.google.com/search?q=https%3A%2F%2Fuichemy.com%2Fdesign-skills%2Freview-animations%2F) để rà soát toàn bộ đường cong easing, thời lượng, tính liên tục (không giật frame, không đứt quãng khi hủy/cleanup).<br>• Dùng `break-ui` để ép kiểm thử các ca cực hạn: tên dài 40 ký tự, bốc 20 người cùng lúc, bật/tắt Trình chiếu liên tục giữa lúc đang hút/đang nổ bong bóng, spam phím `Space`. |
| **4. Nhóm Tham khảo Phụ trợ (Chỉ đọc khi cần)** | • `.agents/skills/apple-design/SKILL.md`<br>• `.agents/skills/animation-vocabulary/SKILL.md`<br>• `.agents/skills/find-animation-opportunities/SKILL.md` | Chỉ tra cứu nhanh khi cần kiểm tra nguyên tắc đàn hồi vật lý (`spring/damping`) hoặc `prefers-reduced-motion`. |
| **5. Nhóm CẤM ĐỌC (Lệch Tech-Stack)** | • `animate-expo`, `write-swift`, `mobile-native`, `ask-sonner`, `pick-ui-library`, `prototype` | **TUYỆT ĐỐI BỎ QUA KHÔNG ĐỌC** (vì dành cho React Native Expo, iOS Swift, và React Sonner Toast — đọc vào sẽ làm nhiễu bộ nhớ ngữ cảnh). |

### 2.2. Quy trình Git Merge chuẩn trước khi code Phase 4.a
1. Kiểm tra toàn bộ nhánh và worktree hiện tại:
   ```bash
   git status
   git worktree list
   git branch -a
   git log --all --graph --oneline -n 30
   ```
2. Nếu tồn tại các nhánh từ các đợt trước chưa merge (ví dụ `feature/phase3e-*`, `feature/phase3f-*`, `feature/phase3g-*` hoặc các nhánh agent con), hãy kiểm tra diff và merge tuần tự vào nhánh tích hợp chính (`main` hoặc `integration`), giữ lại phiên bản mới nhất của `StyleKit`, `CONTRACTS.md`, `BackdropController`, `ActorRegistry`, `SpeechManager`.
3. Chạy `npx tsc --noEmit && npx vitest run` ngay sau khi merge để xác nhận nền tảng sạch 100%, rồi checkout nhánh `feature/phase-4a-fixes-and-polish`.

### 2.3. Mẫu file `PROGRESS_PHASE_4A.md` bắt buộc khởi tạo và cập nhật liên tục
Agent phải tạo file `PROGRESS_PHASE_4A.md` tại thư mục gốc dự án với bảng trạng thái sau và cập nhật theo thời gian thực khi hoàn thành từng mục:

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.A — "AI BỊ HÚT?"

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử (Unit + Visual) |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4A-00** | Đọc 8 Skill trọng tâm, Merge chuẩn các nhánh Phase cũ & lập nhánh Phase 4.a | 8 Core Skills | [ ] | Git repo | Build & Test pass sau merge |
| **4A-01** | Tư duy lại hướng đi Trái/Phải & đảo Layer Tay Trái / Tay Phải theo hướng đi | `animate`, `improve-animations` | [ ] | `character-builder.ts`, `person-sprite.ts` | Đi trái: tay trái layer trên; Đi phải: tay phải layer trên |
| **4A-02** | Sửa dáng chân bị "tật" (chữ X) & lỗi Layer chân trong quần / chân ngoài quần | `animate`, `impeccable` | [ ] | `character-builder.ts`, `person-sprite.ts` | Ống quần gắn theo chân, không lòi chân đè lên quần/váy |
| **4A-03** | UFO Cockpit Layer: Bảng điều khiển nằm dưới mặt bò, lộ rõ biểu cảm & tay gạt cần | `impeccable`, `animate` | [ ] | `ufo-actor.ts`, `creatures.ts` | Nhìn rõ mặt bò, mắt, mõm và 2 tay lắc cần gạt |
| **4A-04** | UFO: Đồng bộ tốc độ hút mọi lượt (chậm như lần 1) & đưa người lên khoang tàu sau khi hút | `review-animations`, `animate` | [ ] | `modes/ufo/index.ts`, `ufo-actor.ts` | Lần 1 = Lần 2 = Lần N; người hiện trong vòm kính UFO |
| **4A-05** | UFO Bụng dưới: Đèn nằm sau cửa hầm & sửa hình elip trắng bị to/lệch layer khi đóng cửa | `impeccable`, `emil-design-eng` | [ ] | `ufo-actor.ts` | Cửa đóng che kín elip trắng; đèn không đè lên cửa |
| **4A-06** | ResultModal: Xóa cục `[Space]` lòi ở nút Bốc tiếp, tăng cỡ chữ tên & hỗ trợ N người | `emil-design-eng`, `break-ui` | [ ] | `result-modal.ts`, `index.css` | Nút Bốc tiếp sạch đẹp, tên to rõ, không tràn khi N=1..20 |
| **4A-07** | Sửa lỗi đám đông hỗn loạn (`panic`) bị dồn dính cứng vào 2 mép màn hình | `improve-animations` | [ ] | `person-sprite.ts`, `crowd.ts` | Chạm biên trái/phải tự động đảo chiều `vx = -vx` chạy ngược lại |
| **4A-08** | Mở khóa cử động UFO & Tsunami: Người bị bắt vùng vẫy, người ngoài che quần/ghì váy/đập nước | `animate`, `improve-animations` | [ ] | `person-sprite.ts`, `ufo/index.ts`, `tsunami/index.ts` | 0 người đứng đơ; chạy pose animation liên tục mỗi frame |
| **4A-09** | [BÁO ĐỘNG ĐỎ - LẦN 5] Hiệu ứng Nổ Bong Bóng Bắt Người ở cuối chế độ Sóng Thần | `animate`, `review-animations` | [ ] | `tsunami/index.ts`, `bubble-actor.ts` | Await trọn vẹn 900ms phình to -> nổ sóng xung kích + giọt nước |
| **4A-10** | Đồng bộ nét vẽ đàn cá & sinh vật biển trong Sóng Thần với `StyleKit` toàn app | `design-taste-frontend`, `impeccable` | [ ] | `tsunami/underwater.ts` | Viền mận `#6B3A5B` 2.5px, bảng màu 12 tokens chuẩn `DESIGN.md` |
| **4A-11** | Hạ thấp & chỉnh tỷ lệ Tòa nhà A2 NEU + Hội trường A để hiển thị trọn vẹn nóc | `impeccable`, `emil-design-eng` | [ ] | `scene.ts`, `props.ts` | Thấy rõ 100% nóc tòa A2 NEU và Hội trường A ở chế độ thường |
| **4A-12** | Sửa lỗi Chế độ Trình Chiếu: Ẩn Top Bar, thu nhỏ Bottom Bar, giữ nguyên Roll Mode & Popup Kết quả | `emil-design-eng`, `break-ui` | [ ] | `overlay.ts`, `result-modal.ts`, `index.css` | Không gọi fullscreen riêng trên `<canvas>`; hiện đủ popup & roll |
| **4A-13** | Phóng to Boxchat/Bảng tên trên đầu người bị bắt (2.35x) rồi mới biến mất | `animate`, `emil-design-eng` | [ ] | `name-bubble.ts`, `person-sprite.ts`, `modes/*` | Bị bắt -> phóng to tên 2.35x nổi bật -> giữ 1.5s -> biến mất |
| **4A-14** | Hiệu ứng Hoa Đào Lốc Xoáy tụ quanh người Cụ Chó như Đại sư Oogway (Kung Fu Panda) | `animate`, `animation-performance` | [ ] | `modes/aura-dog/` | Lốc xoáy cánh hoa đào 3D xoắn ốc cuốn quanh thân Cụ Chó |
| **4A-15** | Map UFO: Cho 6–10 cánh/nhánh hoa rơi bị hút ngược lên theo tia sáng UFO | `animate`, `animation-performance` | [ ] | `modes/ufo/beam.ts`, `scene.ts` | 6–10 nhánh/cánh hoa bay xoáy ngược lên miệng đĩa bay |
```

## 3. ĐẶC TẢ KỸ THUẬT CHI TIẾT CHO 15 HẠNG MỤC SỬA LỖI (PHASE 4.A)

### HẠNG MỤC 1 (4A-01): Tư duy lại Hướng đi (Trái / Phải) & Đảo Layer Tay Trái / Tay Phải theo chiều di chuyển
- **Phân tích lỗi từ ảnh chụp thực tế**:
  - Hiện tại nhân vật có hai cánh tay gắn ở hai bên vai (`leftArm` bên trái thân `x < 0`, `rightArm` bên phải thân `x > 0`) và luôn giữ cố định thứ tự layer bất kể nhân vật đang đi sang trái hay sang phải, đồng thời hai tay chĩa ngang ra hai bên sườn như hình nộm chữ A. Điều này làm cho khi nhân vật đổi hướng đi, tay ở phía trước ngực và tay ở phía sau lưng bị ngược chiều sâu, gây ảo giác nhân vật đang đi giật lùi (nhìn ngược hướng đi).
- **Cách sửa bắt buộc trong `src/world/character-builder.ts` và `src/world/person-sprite.ts`**:
  1. **Đảo động thứ tự Layer (`zIndex`) của Hai Tay và Hai Chân theo hướng di chuyển (`dir = Math.sign(vx)`)**:
     - Khi nhân vật **đi về bên TRÁI (`dir = -1`, tức `vx < 0`)**:
       - Người nhân vật xoay nghiêng hướng về bên trái: **Tay bên trái (`leftArm`)** phải nằm ở **Layer Trên cùng (`zIndex = 80`)** đè lên trước thân/áo, còn **Tay bên phải (`rightArm`)** nằm ở **Layer Dưới (`zIndex = 20`)** khuất một phần sau thân!
       - Tương tự cho chân: `leftLeg` là chân phía gần camera hơn (`zIndex = 42`), `rightLeg` là chân phía xa camera hơn (`zIndex = 32`).
       - Khuôn mặt (mắt, miệng, má hồng, mái tóc) và thân áo dịch nhẹ (`faceOffsetX = -2.5px`, `torso.rotation = -0.04 rad`) hướng rõ về phía bên trái.
     - Khi nhân vật **đi về bên PHẢI (`dir = +1`, tức `vx > 0`)**:
       - Người nhân vật xoay nghiêng hướng về bên phải: **Tay bên phải (`rightArm`)** phải nằm ở **Layer Trên cùng (`zIndex = 80`)** đè lên trước thân/áo, còn **Tay bên trái (`leftArm`)** nằm ở **Layer Dưới (`zIndex = 20`)** khuất một phần sau thân!
       - Tương tự cho chân: `rightLeg` ở `zIndex = 42`, `leftLeg` ở `zIndex = 32`.
       - Khuôn mặt và thân áo dịch nhẹ (`faceOffsetX = +2.5px`, `torso.rotation = +0.04 rad`) hướng rõ về phía bên phải.
  2. **Sửa góc buông tay và chiều đánh tay dọc theo hướng bước đi ([RebusFarm Walk Cycle Guide](https://www.google.com/search?q=https%3A%2F%2Frebusfarm.net%2Fblog%2Fwalking-animation-fundamentals-how-to-create-natural-character-movement))**:
     - Xóa bỏ góc dang tay 45 độ cứng đờ ra 2 bên sườn! Ở trạng thái nghỉ, hai tay buông xuôi tự nhiên sát thân (`baseArmAngle = ±0.10 rad`).
     - Khi bước đi theo pha `phi`, hai tay đánh **dọc theo phương ngang của con phố** (một tay vung về phía hướng đi trước ngực, một tay đánh ra phía sau lưng, ngược pha 180 độ với chân cùng bên).

### HẠNG MỤC 2 (4A-02): Sửa phần Chân bị "tật" (bắt chéo chữ X) & Lỗi Layer Chân trong quần / Chân ngoài quần
- **Phân tích lỗi từ ảnh chụp thực tế**:
  - Trong ảnh chụp hiện tại, một số nhân vật có hai chân xoay bắt chéo vào nhau như chân chữ X (trông bị "tật").
  - Nghiêm trọng hơn, phần quần/váy (`bottoms`) đang được vẽ tách rời khỏi hai chân với `zIndex = 55`, trong khi một chân ở `zIndex = 30` (nằm dưới quần) và chân kia ở `zIndex = 65` (nằm **ĐÈ LÊN TRÊN** mặt trước của chiếc quần/váy!), tạo ra cảnh tượng vô lý: một chân nằm trong quần, một chân lòi ra ngoài đè lên trên ống quần!
- **Cách sửa bắt buộc trong `src/world/character-builder.ts` và `src/world/person-sprite.ts`**:
  1. **Sửa triệt để cấu trúc phân cấp & Layer giữa Quần/Váy và Hai Chân**:
     - **Đối với nhân vật mặc Váy (`skirt`) hoặc Quần đùi (`shorts`)**:
       - Lớp `skirt` / `shorts` (`zIndex = 58`) **BẮT BUỘC phải có `zIndex` CAO HƠN CẢ HAI CHÂN** (`leftLeg` và `rightLeg` chỉ được phép có `zIndex` trong khoảng `30..45`, nằm dưới `torso` `zIndex = 60` và dưới `skirt/shorts` `zIndex = 58`). Như vậy phần đùi trên của cả 2 chân luôn chui gọn vào bên trong gấu váy/ống quần đùi, **không bao giờ có chuyện cẳng chân hay đùi vẽ đè lên mặt ngoài của váy/quần**!
     - **Đối với nhân vật mặc Quần dài (`pants`)**:
       - Không vẽ 2 ống quần dài đứng yên một chỗ trên `torso`! Hãy gắn mỗi **ống quần dài (`leftPantSleeve`, `rightPantSleeve`) làm con trực tiếp của chính container chân đó (`leftLeg`, `rightLeg`)** (vẽ ống quần phủ trên cẳng chân, chỉ lộ bàn giày ở dưới cổ chân), và vẽ thêm phần cạp quần (`waistband/pelvis`) ở `zIndex = 56` che khớp nối hông.
       - Khi xảy ra gag tụt quần (`clothingGag`), ẩn `leftPantSleeve` + `rightPantSleeve` + `waistband`, bật lớp `polkaDotBoxers` (quần đùi chấm bi ở `zIndex = 56` nằm trên cả 2 chân) và bắn sprite chiếc quần dài bay ra ngoài!
  2. **Sửa động học bước chân chống dáng chân "tật" chữ X**:
     - Đặt khớp hông của 2 chân cách nhau chuẩn `hipOffsetX = -4.5px` (chân trái) và `+4.5px` (chân phải), gốc xoay (`pivot`) đặt chính xác tại đỉnh đùi (khớp hông).
     - Thay vì xoay chéo hai chân cắt qua trục giữa làm chân bị vẹo chữ X, khi đi bộ sang trái hoặc phải, kết hợp dịch chuyển bước chân theo phương ngang (`leg.x = baseHipX + Math.sin(phi) * stridePx * dir`, với `stridePx = 5..7px`), nâng nhẹ bàn chân ở pha Passing (`leg.y = baseHipY - Math.max(0, Math.cos(phi)) * 4px`), và giới hạn góc xoay cẳng chân vừa phải (`leg.rotation = Math.sin(phi) * 0.24 * dir`). Chân bước đi sẽ thẳng thắn, khỏe khoắn, tròn trịa chuẩn chibi hoạt hình.

### HẠNG MỤC 3 (4A-03): Tàu bay UFO — Sửa thứ tự Layer buồng lái để nhìn rõ biểu cảm & động tác gạt cần của Chú Bò (`buildCowPilot`)
- **Phân tích lỗi từ ảnh chụp Hình 1 & Hình 2**:
  - Trong vòm kính UFO hiện tại, khối bảng điều khiển màu xám đen (`control console`) đang vẽ **ĐÈ LÊN TRƯỚC** mặt chú bò phi công, che khuất toàn bộ mắt, mũi/mõm và hai tay chú bò (chỉ thấy mỗi chỏm sừng nhô lên). Ngoài ra câu thoại của chú bò đè lên ngay viền đỉnh kính.
- **Cách sửa bắt buộc trong `src/modes/ufo/ufo-actor.ts` và `src/world/creatures.ts` (`buildCowPilot`)**:
  1. **Sắp xếp lại Z-Index và Tọa độ Y trong `cockpitContainer`**:
     - Nâng vị trí `cowPilot.y` cao lên thêm `16px – 22px` và hạ thấp bảng điều khiển `consolePanel.y` xuống sát đáy vòm kính (thu gọn chiều cao bảng điều khiển chỉ che phần bụng dưới của chú bò).
     - Thứ tự layer bắt buộc từ sau ra trước (`sortableChildren = true`):
       - `zIndex = 10`: Nền trong vòm kính (`cockpitBackInterior`).
       - `zIndex = 20`: Thân và Đầu Chú Bò Phi Công (`cowPilot.body`, `cowPilot.head` — đảm bảo **toàn bộ khuôn mặt, đôi mắt to biểu cảm, lông mày, 2 má hồng và cái mõm hồng của chú bò hoàn toàn lộ thiên 100% phía trên bảng điều khiển**, không bị bất kỳ vật gì che!).
       - `zIndex = 30`: Thân bảng điều khiển (`consoleBase` nằm thấp dưới ngực bò).
       - `zIndex = 40`: **Cần gạt (`controlJoystick`) và Hai Bàn Tay / Móng Bò (`cowHands`)** nắm lấy đầu cần gạt! Đặt ở `zIndex = 40` (trước bảng điều khiển) và cho cần gạt cùng 2 tay chú bò lắc qua trái – phải liên tục (`angle = Math.sin(t * 6) * 0.38`) mỗi khi UFO bay lượn hoặc bật máy hút, để người xem nhìn thấy rõ ràng động tác chú bò đang gạt cần điều khiển và biểu cảm tinh nghịch của chú bò!
       - `zIndex = 50`: Viền vòm kính (`domeRim`) và một vệt phản sáng cong mảnh ở góc rìa kính (độ mờ `alpha = 0.25`, tuyệt đối không vẽ vệt trắng đè ngang mặt bò).
  2. **Vị trí câu thoại của chú bò**: Đặt `anchor/offset` của bong bóng thoại chú bò cao hẳn lên phía trên vòm kính (`y = -domeHeight - 28px`) để không che vào trong buồng lái.

### HẠNG MỤC 4 (4A-04): Hoạt ảnh UFO — Đồng bộ tốc độ hút giữa các lượt (chậm rãi như lần 1) & Đưa nhân vật lên tàu sau khi bị hút
- **Phân tích lỗi**:
  - Lượt bốc thứ 2 trở đi có tốc độ hút nhanh hơn hẳn lượt bốc thứ 1.
  - Sau khi nhân vật bị hút lên chạm bụng đĩa bay thì biến mất luôn thay vì xuất hiện trên khoang tàu UFO.
- **Cách sửa bắt buộc trong `src/modes/ufo/index.ts` và `src/modes/ufo/ufo-actor.ts`**:
  1. **Cố định tốc độ hút ở mọi lượt bốc (bằng đúng tốc độ chậm rãi của Lần 1)**:
     - Kiểm tra và xóa bỏ mọi logic rút ngắn thời gian theo `round`, hoặc rò rỉ ticker / `choreo.timeScale` tăng dần sau mỗi lượt.
     - Trước khi bắt đầu `ufoMode.run()`, ép `choreo.timeScale = 1.0`.
     - Đặt hằng số thời gian cố định cho Pha C (hút người lên): mỗi nhân vật bay từ mặt đất lên cửa bụng đĩa trong đúng **`1650ms – 1850ms`** (chậm rãi, mượt mà để kịp nhìn rõ biểu cảm vùng vẫy và tên người bị bắt).
  2. **Đưa nhân vật vừa bị hút lên ngồi/nổi bên trong khoang tàu UFO (`ufoActor.boardPassenger(person)`)**:
     - Ngay khi mỗi nhân vật `chosen[i]` bay chạm tới `ufoActor.hatchPoint()` và chui qua cửa bụng đĩa:
       - Gọi `ufoActor.addCapturedPassenger(person)` để hiển thị ngay hình ảnh nhân vật đó (thu nhỏ `scale = 0.48`, phần đầu và thân trên với biểu cảm mắt xoáy `@_@` hoặc hai tay đập vào mặt kính vòm) **bên trong vòm kính buồng lái UFO** (xếp hai bên cạnh chú bò phi công).
       - Khi toàn bộ `chosen` đã lên tàu đầy đủ, giữ nhịp `450ms` để người xem thấy các nạn nhân đang ở trong khoang đĩa bay cùng chú bò, rồi UFO mới nhún lấy đà và phóng vút lên bầu trời!

### HẠNG MỤC 5 (4A-05): Bụng dưới UFO — Sửa Layer Đèn & Hình Elip Trắng khi cửa đóng/mở
- **Phân tích lỗi từ ảnh chụp Hình 1 & Hình 2**:
  - Ở phần bụng dưới UFO (Hình 1), có một **hình elip màu trắng kem** phình to vượt ra ngoài cả kích thước của cửa bụng đĩa bay, và **4 bóng đèn tròn màu vàng** lại vẽ đè lên trên mặt hình elip trắng và đè lên trên cánh cửa đóng/mở.
- **Cách sửa bắt buộc trong `src/modes/ufo/ufo-actor.ts`**:
  1. **Sửa thứ tự Layer (`zIndex`) dưới bụng đĩa**:
     - Các bóng đèn gầm đĩa (`underbellyLights` / `rimLights`) **BẮT BUỘC phải bố trí dọc theo vành đĩa ngoài** hoặc nằm ở layer **PHÍA SAU/DƯỚI phần cửa hầm đóng mở (`hatchDoor`)**, tuyệt đối không được vẽ 4 bóng đèn đè ngang qua mặt cửa hầm!
  2. **Sửa kích thước & Mask của Hình Elip Trắng (`hatchInnerGlow`) khi cửa đóng/mở**:
     - Hình elip phát sáng trắng kem ở miệng hút (`hatchInnerGlow`) chỉ là **lõi bên trong của hốc cửa bụng**. Bán kính của nó (`rx_glow`, `ry_glow`) phải **nhỏ hơn hoặc bằng đúng bán kính khung cửa hầm (`rx_hatch`, `ry_hatch`)**, tuyệt đối không được vẽ to hơn khung cửa!
     - Áp dụng một `Graphics` mask hình elip bằng đúng khung cửa hầm (`hatchMask`) cho cả `hatchInnerGlow` và `hatchDoorPanels`.
     - Khi cửa hầm đóng lại (`openProgress -> 0`), hai cánh cửa hầm (`hatchDoorPanels` màu vàng/xám viền `#6B3A5B`) khép vào che kín hoàn toàn elip trắng bên trong (`hatchInnerGlow.alpha = openProgress`, `hatchInnerGlow.scale.set(openProgress)`). Khi cửa đã đóng kín (`openProgress === 0`), `hatchInnerGlow.visible = false`, hoàn toàn không còn vệt elip trắng nào thừa ra ngoài!

### HẠNG MỤC 6 (4A-06): Sửa Khung Hiển Thị Kết Quả (`ResultModal` - Hình 3) — Xóa cục `[Space]` lòi ở nút Bốc tiếp, Tăng cỡ chữ Tên & Hỗ trợ bốc nhiều người
- **Phân tích lỗi từ ảnh chụp Hình 3 (`image_991767.png`)**:
  - Bên trong nút **"Bốc tiếp"** màu hồng tự nhiên lòi ra một cục viên thuốc màu trắng kem (`Space`) với chữ trắng gần như tàng hình, làm nút bị lệch và xấu.
  - Ở góc trên bên trái của popup, ngay dưới mép trái của badge `"Vòng 7 • 2 người bị hút"`, có một icon tròn màu hồng bị đè lấp lửng một nửa.
  - Cần tăng kích thước font chữ Tên người trúng giải to hơn một chút để nhìn rõ từ xa, đồng thời đảm bảo hiển thị hết tên dài và tương thích hoàn hảo khi bốc nhiều người cùng lúc ($N = 1..20$).
- **Cách sửa bắt buộc (áp dụng `emil-design-eng` & `break-ui`) trong `src/ui/result-modal.ts` và `src/ui/index.css`**:
  1. **Nút "Bốc tiếp"**: Xóa bỏ hoàn toàn thẻ `<span class="kbd">Space</span>` (cục trắng lòi ra) bên trong nút **"Bốc tiếp"**. Chỉ giữ lại chữ **`Bốc tiếp`** căn giữa hoàn hảo bằng font `Baloo 2 Bold`. (Phím tắt `Space` vẫn hoạt động ngầm qua event listener).
  2. **Xóa icon thừa bị đè dưới badge `"Vòng X • Y người bị hút"`**: Kiểm tra phần tử trang trí ở góc trên trái của `.result-modal` đang bị badge đè lên và xóa bỏ hoặc đặt lại vị trí cho sạch sẽ.
  3. **Tăng cỡ chữ Tên người trúng & Bố cục lưới tự thích ứng cho $N = 1..20$ người**:
     - Tăng `font-size` của `.winner-name` lên `28px` (khi $N = 1..2$), `24px` (khi $N = 3..4$), và `20px` (khi $N \ge 5$), `font-family: 'Baloo 2', cursive`, `font-weight: 800`, `line-height: 1.2`.
     - **Tuyệt đối cấm cắt chữ (`text-overflow: ellipsis` hay `white-space: nowrap`) trên tên người trúng!** Cho phép tên tự xuống dòng nguyên từ (`white-space: normal; overflow-wrap: break-word; text-align: center`) để dù tên dài 4–5 chữ vẫn hiển thị đầy đủ 100%.
     - Khi $N > 4$, vùng danh sách thẻ `.winner-cards-grid` tự động chia lưới (`grid-template-columns: repeat(auto-fit, minmax(185px, 1fr))`) có `max-height: 58vh; overflow-y: auto` để dù bốc 10 hay 20 người một lượt thì toàn bộ thẻ vẫn hiển thị rõ tên và thanh nút bấm bên dưới không bao giờ bị đẩy tràn khỏi màn hình.

### HẠNG MỤC 7 (4A-07): Sửa lỗi Đám đông chạy hỗn loạn (`panic`) bị dồn dính hết vào 2 mép màn hình (Hình 1 & Hình 2)
- **Phân tích lỗi từ ảnh chụp Hình 1 & Hình 2**:
  - Khi UFO hoặc Sóng thần xuất hiện, các NPC chạy tán loạn về 2 phía trái và phải. Khi chạm vào mép màn hình trái (`xMin`) hoặc phải (`xMax`), họ không quay đầu chạy ngược lại như lúc đi bộ bình thường mà bị kẹp cứng ở `xMin` và `xMax`, làm toàn bộ NPC xếp chồng lên nhau thành 2 cột dọc dính chặt ở 2 viền màn hình!
- **Cách sửa bắt buộc trong `src/world/person-sprite.ts` và `src/world/crowd.ts`**:
  1. **Bắt buộc phản xạ bật ngược lại (Bounce / Turn-around) tại biên trong MỌI trạng thái (kể cả `panic` / `flee`)**:
     - Kiểm tra nơi xử lý hiệu ứng `'panic'` trong `PersonSprite` / `ActorRegistry`:
     - Hiện tại code đang gán lại mỗi frame `vx = Math.sign(this.x - centerX) * panicSpeed` (luôn ép chạy ra xa tâm màn hình, nên khi chạm biên sẽ bị ép dính chặt vào biên mãi mãi!).
     - **Sửa lại**: Khi bắt đầu trạng thái `panic`, chỉ khởi tạo vận tốc chạy hoảng loạn ban đầu `this.vx = (Math.random() < 0.5 ? -1 : 1) * panicSpeed` (hoặc hướng ra xa tâm ở frame đầu tiên), sau đó trong suốt quá trình chạy:
       ```ts
       if (this.x <= bounds.xMin + pad && this.vx < 0) {
         this.x = bounds.xMin + pad;
         this.vx = Math.abs(this.vx) * (0.9 + Math.random() * 0.2); // Bật ngược sang phải!
       } else if (this.x >= bounds.xMax - pad && this.vx > 0) {
         this.x = bounds.xMax - pad;
         this.vx = -Math.abs(this.vx) * (0.9 + Math.random() * 0.2); // Bật ngược sang trái!
       }
       ```
     - Ngoài ra, cứ mỗi `1.2s – 2.2s` trong lúc `panic`, cho một xác suất nhỏ đổi hướng chạy ngẫu nhiên để đám đông chạy qua chạy lại hỗn loạn khắp giữa phố một cách sống động, tuyệt đối không bao giờ dồn cục ở 2 mép màn hình!

### HẠNG MỤC 8 (4A-08): Sửa dứt điểm Hành động Vùng Vẫy (Người bị bắt) & Che Quần / Ghì Váy / Đập Nước (Người không bị bắt) trong UFO & Sóng Thần
- **Phân tích lỗi gốc rễ (Tại sao cả người bị bắt lẫn người không bị bắt đều đứng đơ?)**:
  - Trong `PersonSprite` / `CrowdManager` đang tồn tại một cơ chế **khóa cứng (`isPoseLocked` hoặc hiệu ứng `'freeze'` / `'lift'` / `'float'`)** làm cho hàm cập nhật hoạt ảnh tay chân bị ngắt hoàn toàn! Khi gọi `setPose('flail', { lock: true })` hoặc `setPose('holdSkirt', { lock: true })`, nhân vật chỉ được gán góc xoay tĩnh ở 1 frame duy nhất rồi đứng đơ như tượng gỗ suốt cả lượt bốc!
- **Cách sửa bắt buộc trong `src/world/person-sprite.ts`, `src/world/character-builder.ts`, `src/modes/ufo/index.ts`, và `src/modes/tsunami/index.ts`**:
  1. **Tìm và gỡ bỏ ngay cơ chế khóa tĩnh làm đứng hình nhân vật**:
     - Trong `PersonSprite.update(dt)`: Khi `isPoseLocked === true`, chỉ chặn `updateWalkCycle(dt)` (không cho bước đi bộ thường ghi đè), **NHƯNG BẮT BUỘC phải gọi `this.updateDynamicPoseAnimation(dt)` ở MỌI FRAME**!
     - Kiểm tra `ufo/index.ts` và `tsunami/index.ts`: **CẤM gọi `actors.applyEffectToAll('freeze')`** lên đám đông trong UFO và Sóng Thần!
  2. **Cài đặt 4 Động tác Hoạt hình Động liên tục theo thời gian `t` (`this.poseTime += dt`)**:
     - **A. Động tác Vùng Vẫy (`'flail'`) — Bắt buộc cho Nạn nhân bị bắt (`chosen`) trong UFO, Claw, Pelican, Aura Dog**:
       - Hai tay giơ lên cao quạt vùng vẫy liên tục:
         `leftArm.rotation = -2.1 + Math.sin(t * 15) * 0.7`, `rightArm.rotation = -2.1 + Math.cos(t * 15) * 0.7`.
       - Hai chân đạp loạn xạ giữa không trung:
         `leftLeg.rotation = Math.sin(t * 18) * 0.55`, `rightLeg.rotation = -Math.sin(t * 18) * 0.55`.
       - Thân và đầu lắc lư mạnh: `torso.rotation = Math.sin(t * 11) * 0.15`.
     - **B. Động tác Đập Nước Vùng Vẫy (`'waterFlail'` / `'swim'`) — Bắt buộc cho TẤT CẢ mọi người trong chế độ Sóng Thần (cả người bị bắt trong bong bóng LẪN toàn bộ người không bị bắt đang nổi trong nước! ([Vecteezy Cartoon Flailing in Water](https://www.google.com/search?q=https%3A%2F%2Fwww.vecteezy.com%2Fvector-art%2F71369256-cartoon-boy-flailing-arms-in-water-looking-scared-and-drowning-with-open-mouth), [Dreamstime Swimming Panic](https://www.google.com/search?q=https%3A%2F%2Fwww.dreamstime.com%2Fillustration%2Fswimming-panic.html)))**:
       - Khi sóng thần dâng ngập phố, **100% nhân vật trên màn hình** phải chuyển sang tư thế vùng vẫy đập nước liên tục (tuyệt đối không một ai đứng yên!):
       - Hai tay quạt đập mặt nước lên xuống:
         `leftArm.rotation = -1.25 + Math.sin(t * 10 + phaseOffset) * 0.85`, `rightArm.rotation = -1.25 + Math.sin(t * 10 + phaseOffset + Math.PI) * 0.85`.
       - Hai chân đạp nước liên hồi:
         `leftLeg.rotation = Math.sin(t * 13 + phaseOffset) * 0.5`, `rightLeg.rotation = -Math.sin(t * 13 + phaseOffset) * 0.5`.
       - Thân người nhấp nhô nghiêng ngả theo sóng: `torso.rotation = Math.sin(t * 4 + phaseOffset) * 0.18`.
     - **C. Động tác Nữ Ghì Váy (`'holdSkirt'`) — Bắt buộc cho các nhân vật Nữ không bị bắt trong chế độ UFO (khi gió lốc và tia hút bật lên)**:
       - Hai tay đưa xuống trước đùi ấn giữ gấu váy, khuỷu tay nhịp nhẹ chống lại sức gió:
         `leftArm.rotation = 0.38 + Math.sin(t * 12) * 0.12`, `rightArm.rotation = -0.38 - Math.sin(t * 12) * 0.12`.
       - Chân váy bị gió thổi phập phồng liên tục (`skirt.scale.x = 1.18 + Math.sin(t * 16) * 0.12`, `skirt.rotation = Math.sin(t * 14) * 0.09`, luôn có quần bảo hộ bên trong), hai chân khép nhẹ run rẩy (`leftLeg.rotation = 0.14`, `rightLeg.rotation = -0.14`), thân lắc nhẹ.
     - **D. Động tác Nam Che Quần Đùi (`'coverBoxers'`) — Bắt buộc cho các nhân vật Nam không bị bắt trong chế độ UFO (khi bị gió thổi tốc/bay quần dài lộ quần đùi chấm bi)**:
       - Hai tay bắt chéo che trước quần đùi chấm bi, người run cầm cập hài hước:
         `leftArm.rotation = 0.52 + Math.sin(t * 16) * 0.1`, `rightArm.rotation = -0.52 - Math.sin(t * 16) * 0.1`.
       - Hai chân khép vào nhau lắc lư (`leftLeg.rotation = 0.16 + Math.sin(t * 16) * 0.06`, `rightLeg.rotation = -0.16 - Math.sin(t * 16) * 0.06`), toàn thân nhún nhảy bối rối.

### HẠNG MỤC 9 (4A-09): [BÁO ĐỘNG ĐỎ — LẦN THỨ 5] Chế độ Sóng Thần — BẮT BUỘC hiển thị Hiệu Ứng Bong Bóng Nổ ở cuối!
- **Tầm nghiêm trọng tối đa**: Đây là **LẦN THỨ 5** người dùng yêu cầu sửa lỗi thiếu hiệu ứng nổ quả bong bóng bắt người (`BubbleActor`) ở cuối chế độ Sóng Thần! Agent phải kiểm tra từng dòng code trong `src/modes/tsunami/index.ts` và `src/modes/tsunami/bubble-actor.ts` để tìm ra lý do tại sao 4 lần trước hiệu ứng này bị nuốt mất.
- **3 Nguyên nhân kỹ thuật khiến bong bóng không nổ trên màn hình cần kiểm tra & diệt tận gốc**:
  1. `modeBudget` hoặc `choreo` timeout cắt ngang trước khi chạy tới bước `pop()`.
  2. Hàm `pop()` chỉ ẩn `bubble.visible = false` hoặc resolve Promise ngay lập tức khiến khối `finally` xóa toàn bộ container trước khi mắt người kịp thấy bất kỳ frame nổ nào!
  3. Các hạt nổ được vẽ vào bên trong một container con đã bị đặt `visible = false` hoặc `alpha = 0` khi ẩn vỏ bong bóng!
- **Cách cài đặt bắt buộc (Đảm bảo nhìn thấy 100% bằng mắt thường trong 900ms)**:
  - Trong `BubbleActor`, tách riêng 2 container con độc lập bên trong `this.container`:
    - `this.shellGraphics`: Chỉ vẽ quả cầu bong bóng trong suốt và vệt phản quang.
    - `this.popExplosionContainer` (`zIndex = 9999`): Chứa các vòng sóng xung kích và giọt nước bắn tung tóe. **Khi bong bóng nổ, chỉ đặt `this.shellGraphics.visible = false`, TUYỆT ĐỐI KHÔNG đặt `this.container.visible = false`!**
  - Viết hàm `async pop(): Promise<void>` trả về một `Promise` chỉ resolve sau khi đã chạy đủ **`900ms` (54 frames ở 60fps)** qua `requestAnimationFrame` / Pixi Ticker:
    - **Pha 1 (`0ms -> 250ms` — Phình căng sắp vỡ)**: `this.shellGraphics.scale.set(1 + 0.38 * p)`, rung lắc biên độ `±5px`, viền chuyển sang hồng sáng `#F72585`.
    - **Pha 2 (`tại 250ms` — Nổ BỤP!)**:
      - Gọi `playBubblePop()` (âm thanh nổ giòn).
      - Đặt `this.shellGraphics.visible = false`.
      - Kích hoạt phóng to Boxchat tên trên đầu nạn nhân (`victim.revealAsCapturedWinner()`).
    - **Pha 3 (`250ms -> 900ms` — Vòng nổ & Bắn giọt nước 360 độ)**:
      - Trong suốt `650ms` này, vẽ trực tiếp mỗi frame lên `this.popExplosionContainer`:
        1. **2 Vòng sóng xung kích (Shockwave Rings)** viền `#FF8FAB` và `#98E4D6` dày `4.5px` bung rộng từ bán kính `R` ra `2.6 * R`.
        2. **24 Giọt nước & Ngôi sao bọt biển lớn** (bán kính `6px – 12px`, màu `#98E4D6`, `#FFE082`, `#FF8FAB`, `#FFF7F2`, viền đậm `#6B3A5B` dày `2.5px`) bắn tỏa ra 360 độ quanh nhân vật.
        3. **12 Tia nổ hoạt hình (Comic Burst Lines)** vạch quanh chu vi quả bóng vừa vỡ.
  - Trong `tsunami/index.ts`: Bắt buộc `await Promise.all(capturedBubbles.map(b => b.pop()))`, sau đó `await delay(400)` rồi mới cho nước rút và kết thúc hàm `run()`. Tăng `modeBudget` thêm `2500ms` để không bao giờ bị timeout cắt ngang!

### HẠNG MỤC 10 (4A-10): Đồng bộ nét vẽ Đàn Cá & Sinh vật biển trong Sóng Thần với `StyleKit` toàn App
- **Phạm vi file**: `src/modes/tsunami/underwater.ts` (và các file vẽ cá/sinh vật biển trong `src/modes/tsunami/`).
- **Yêu cầu kỹ thuật bắt buộc**:
  - Kiểm tra toàn bộ hàm vẽ đàn cá Boids, sứa biển, rùa biển, cá mập con trong chế độ Sóng Thần.
  - Thay thế mọi nét vẽ không viền hoặc màu sắc lạc tông bằng `StyleKit` (`src/world/style/stylekit.ts`):
    - **100% cá và sinh vật biển phải có viền ngoài màu Mận đậm `#6B3A5B` (`0x6B3A5B`) dày `2.5px` (`join: 'round'`, `cap: 'round'`)**.
    - Màu thân và vây cá chỉ lấy từ bảng 12 Color Tokens trong `DESIGN.md`: Hồng đào (`0xFF8FAB`), Xanh bạc hà (`0x98E4D6`), Vàng bơ (`0xFFE082`), Tím oải hương (`0xD8B4E2`), Hồng phấn (`0xFFF0EA`), San hô (`0xFF758F`).
    - Thêm mắt tròn chibi màu `#6B3A5B` có chấm sáng trắng và má hồng đào nhỏ xinh để đàn cá hòa quyện 100% với nét vẽ nhân vật của toàn bộ ứng dụng.

### HẠNG MỤC 11 (4A-11): Chỉnh lại Tỷ lệ & Vị trí Tòa nhà A2 NEU + Hội trường A để hiển thị trọn vẹn (Hình 4)
- **Phân tích lỗi từ ảnh chụp Hình 4 (`image_997d7c.jpg`)**:
  - Ở chế độ màn hình bình thường, đỉnh của **Tòa nhà A2 NEU** (bên phải) và đỉnh mái **Hội trường A** (bên trái) bị nhô quá cao, bị cắt mất phần nóc ở mép trên màn hình và bị thanh Top Bar che khuất.
- **Cách sửa bắt buộc trong `src/world/scene.ts` và `src/world/props.ts`**:
  1. Hạ thấp trục mặt đất nền của dãy công trình kiến trúc (`buildingGroundY` / `sidewalkTopY`) xuống khoảng `40px – 55px` (hoặc điều chỉnh hợp lý chiều cao vỉa hè/lòng đường).
  2. Điều chỉnh tỷ lệ (`scale`) của cụm **Tòa nhà A2 NEU** và **Hội trường A** về khoảng `0.84 – 0.88` so với kích thước hiện tại sao cho:
     - Đỉnh cao nhất của mái Hội trường A và đỉnh biển hiệu `"NEU"` của tòa A2 nằm ở tọa độ `y >= 78px` (tức nằm **bên dưới thanh Top Bar** hoặc có khoảng trời hở rõ ràng phía trên nóc tòa nhà ngay ở chế độ mặc định, không cần bật Trình chiếu vẫn thấy trọn vẹn 100% tòa nhà A2 NEU!).

### HẠNG MỤC 12 (4A-12): Sửa dứt điểm Chế độ Trình Chiếu (`Presentation Mode`) — Ẩn Top Bar, Thu nhỏ Bottom Bar, Giữ nguyên Roll Mode & Popup Kết quả
- **Phân tích lỗi từ người dùng**:
  - Khi bấm vào nút **"Trình chiếu"**, hiện tại toàn bộ các khối giao diện biến mất sạch (không thấy thanh dưới thu gọn, không thấy khung quay random chọn chế độ bốc, không thấy cả popup thông báo bốc trúng `ResultModal`).
- **Truy tìm & Sửa dứt điểm 2 nguyên nhân gốc rễ trong `src/ui/overlay.ts`, `src/ui/result-modal.ts`, `src/ui/index.css`**:
  1. **Nguyên nhân 1 — Lỗi gọi `requestFullscreen()` sai phần tử**:
     - Kiểm tra xem khi vào chế độ trình chiếu, code có gọi `canvas.requestFullscreen()` hay `stageContainer.requestFullscreen()` không. Nếu gọi Fullscreen chỉ trên thẻ `<canvas>`, trình duyệt sẽ che toàn bộ các thẻ HTML DOM khác (`#ui-overlay`, `.result-modal`, `.surprise-banner`)!
     - **Sửa bắt buộc**: Nếu sử dụng Fullscreen API, **BẮT BUỘC gọi `document.documentElement.requestFullscreen()`** (hoặc thẻ gốc `document.body` chứa cả `<canvas>` và toàn bộ các lớp DOM UI/Modal!).
  2. **Nguyên nhân 2 — CSS / DOM ẩn nhầm toàn bộ container trong `.presentation-mode`**:
     - Kiểm tra mọi quy tắc CSS `.presentation-mode` trong `src/ui/index.css` và logic ẩn/hiện trong `src/ui/overlay.ts`.
     - **Thiết lập đúng chuẩn hành vi Chế độ Trình Chiếu theo yêu cầu người dùng**:
       - **Thanh ở trên (Top Bar / `.top-bar`)**: **ẨN ĐI** (`display: none` hoặc `opacity: 0; pointer-events: none; transform: translateY(-100%)`) để nhìn toàn cảnh phố xá và tòa nhà NEU.
       - **Thanh ở dưới (Bottom Bar / `.bottom-bar`)**: **KHÔNG ĐƯỢC XÓA MẤT**, mà tự động chuyển sang **chế độ thu gọn / thu bé lại (`collapsed / mini-mode`)** (nút FAB / thanh pill nhỏ gọn ở cạnh dưới kèm nút mở lại hoặc nút Bốc nhanh + nút thoát Trình chiếu `P`).
       - **Khung Roll Chế Độ Bốc ("Bất ngờ" / Surprise Mode Roulette)** và **Khung Thông Báo Bốc Trúng (`ResultModal` + Winner Corner Chip)** cùng các Popup chức năng: **BẮT BUỘC HIỂN THỊ ĐẦY ĐỦ 100%** như bình thường (`display`, `visibility`, `opacity`, `z-index` giữ nguyên không bị `.presentation-mode` tác động ẩn đi!).

### HẠNG MỤC 13 (4A-13): QUAN TRỌNG — Phóng to Boxchat / Bảng tên trên đầu nhân vật khi bị bắt rồi mới biến mất
- **Mô tả yêu cầu**:
  - Trên phố có nhiều người cùng đang hiện bảng tên (`NameBubble`) trên đầu. Khi một (hoặc nhiều) nhân vật bị bắt, cần **phóng to cái boxchat trên đầu của chính nhân vật đó ra, hiển thị rõ tên của họ** để mọi người dễ dàng quan sát ngay trên cảnh là đã bắt được ai, giữ đủ lâu rồi mới biến mất.
- **Cách cài đặt bắt buộc trong `src/world/name-bubble.ts`, `src/world/person-sprite.ts` và cả 5 Mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`)**:
  1. Thêm phương thức `personSprite.triggerCaptureNameZoom(durationMs = 1600)` trên `PersonSprite` / `NameBubble`:
     - Ngay tại khoảnh khắc nhân vật `chosen` bị bắt (bị tia UFO nhấc lên, bị càng gắp kẹp trúng, bị bong bóng Sóng thần bọc lại, bị Bồ nông ngoạm/phun, bị Cụ Chó quăng dây bắt):
       - **Bắt buộc đổi nội dung hiển thị trên Boxchat về đúng HỌ VÀ TÊN CỦA NHÂN VẬT (`person.name`)** (tắt ngay câu thoại quip tạm thời trên đầu người đó nếu đang hiện quip, để người xem đọc được **TÊN** của họ chứ không phải câu cảm thán!).
       - Đưa `personSprite.zIndex = 9500` và `nameBubble.zIndex = 10000` (nổi đè lên trên mọi nhân vật và bảng tên khác).
       - **Phóng to Boxchat (`nameBubble.scale`) vọt từ `1.0` lên `2.35x`** (với hiệu ứng đàn hồi overshoot: `1.0 -> 2.6 -> 2.35` trong `220ms`), đổi màu nền Boxchat sang **Vàng bơ nổi bật (`#FFE082`)** và viền ngoài **Hồng cánh sen đậm (`#F72585`, dày `4px`)** + viền mận `#6B3A5B`.
       - Giữ Boxchat tên khổng lồ (`2.35x`) này đi theo trên đầu nhân vật trong suốt pha bắt (`~1.4s – 1.8s`) để cả phòng nhìn rõ tên người vừa bị bắt so với các bảng tên nhỏ (`1.0x`) của những người không bị bắt.
       - Khi nhân vật đã hoàn tất pha bị thu vào tàu / vào giỏ / kết thúc pha bắt, tween thu nhỏ Boxchat (`scale: 2.35 -> 0`, `alpha: 1 -> 0` trong `250ms`) để biến mất mượt mà.

### HẠNG MỤC 14 (4A-14): Hiệu ứng Hoa Đào Rơi cho Mode "Cụ Chó Đội Nón" (`aura-dog`) — Lốc xoáy cánh hoa tụ quanh người Cụ Chó như cảnh Đại sư Oogway (Kung Fu Panda)
- **Mô tả cảnh mẫu từ bộ phim *Kung Fu Panda (2008)* ([Oogway Ascends Scene](https://www.google.com/search?q=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DgTbXiyWYcHM), [Sacred Peach Tree Animation Details](https://www.google.com/search?q=https%3A%2F%2Fwww.reddit.com%2Fr%2FMovieDetails%2Fcomments%2Fql8j58%2Fin_kung_fu_panda_2008_the_animators_chose_a_peach%2F))**:
  - Trong phân cảnh huyền thoại khi Đại sư Oogway đắc đạo dưới gốc Cây Đào Tiên, hàng trăm cánh hoa đào hồng phấn không rơi thẳng từ trên xuống mà bị một luồng khí nội công huyền diệu cuốn thành **một cơn lốc xoáy hình xoắn ốc trụ (helical vortex stream)** tụ về bao quanh lấy cơ thể Oogway: các cánh hoa từ khắp không gian bị hút hội tụ về quanh chân và thân, xoay vòng tròn theo chiều sâu 3D (lúc lượn qua trước ngực, lúc vòng ra sau lưng) đồng thời bốc xoáy từ dưới đất lên quanh chiếc nón lá và hào quang vàng!
- **Cách cài đặt bắt buộc trong `src/modes/aura-dog/`**:
  - Tạo class/hiệu ứng `OogwayPeachVortex` với `50 – 65` cánh hoa đào vector (vẽ hình cánh hoa đào bầu dục có khía chữ V nhỏ ở đầu cánh, màu `#FF8FAB`, `#FFF0EA`, `#F72585` và ánh vàng `#FFE082`, viền mảnh `#6B3A5B`).
  - Khi Cụ Chó xuất hiện và vận nội công hào quang, cập nhật từng cánh hoa $i \in [0, N)$ ở mỗi frame theo hệ phương trình xoắn ốc hội tụ lấy tọa độ Cụ Chó $(X_{\text{dog}}, Y_{\text{dog}})$ làm tâm:
    ```ts
    // Bán kính thu hẹp dần từ ngoài xa (260px) tụ sát vào quanh thân Cụ Chó (40px..75px)
    const targetRadius = 40 + (i % 5) * 9 + Math.sin(elapsed * 2 + i) * 8;
    petal.radius += (targetRadius - petal.radius) * Math.min(1, dt * 2.8);

    // Góc quay quanh trục dọc của Cụ Chó
    petal.angle += petal.angularSpeed * dt; // angularSpeed ~ 3.8 .. 5.5 rad/s

    // Chiều cao xoáy cuộn từ dưới chân (Y_dog + 25) bốc lên qua nón lá (Y_dog - 135) rồi vòng lại
    petal.heightOffset -= petal.climbSpeed * dt; // climbSpeed ~ 75 .. 120 px/s
    if (petal.heightOffset < -140) {
      petal.heightOffset = 30;
      petal.radius = 180 + Math.random() * 80; // Tái nhập từ vòng ngoài cuốn vào tâm
    }

    // Tọa độ màn hình + sóng lượn mềm mại như dải lụa Kung Fu Panda
    const depthZ = Math.sin(petal.angle); // -1 (sau lưng Cụ Chó) .. +1 (trước mặt Cụ Chó)
    petal.sprite.x = dogX + Math.cos(petal.angle) * petal.radius;
    petal.sprite.y = dogY + petal.heightOffset + Math.cos(petal.angle * 2) * 10;

    // Giả lập chiều sâu 3D và tự xoay cánh hoa trong gió lốc
    const depthScale = 0.82 + 0.32 * ((depthZ + 1) * 0.5);
    petal.sprite.scale.set(depthScale * Math.cos(elapsed * 5 + i), depthScale);
    petal.sprite.rotation = petal.angle * 0.5 + Math.sin(elapsed * 4 + i) * 0.4;
    // Đổi layer trước/sau Cụ Chó tùy theo depthZ > 0 hay < 0
    petal.sprite.zIndex = depthZ >= 0 ? dogZIndex + 5 : dogZIndex - 5;
    ```

### HẠNG MỤC 15 (4A-15): Hiệu ứng Hoa Rơi trong Map UFO — Cho vài nhánh/cánh hoa bị hút ngược lên theo tia UFO
- **Mô tả yêu cầu**:
  - Trong cảnh phố khi chạy chế độ UFO, bên cạnh các cánh hoa rơi tự nhiên, hãy cho **một vài nhánh hoa / cánh hoa đào (số lượng vừa phải: `6 – 10` nhánh/cánh hoa, tuyệt đối không làm quá nhiều gây rối mắt)** nằm trong vùng phễu tia hút bị lực phản trọng lực của UFO kéo bay ngược từ dưới lên trên!
- **Cách cài đặt bắt buộc trong `src/modes/ufo/beam.ts` hoặc `src/modes/ufo/index.ts`**:
  - Tạo **đúng `6 – 9` nhánh hoa nhỏ / cánh hoa đào** (`suckedBlossomBranches`: gồm 2–3 bông hoa nhỏ gắn trên nhánh mảnh hoặc cánh hoa đơn lẻ vẽ chuẩn `StyleKit`).
  - Trong Pha B và Pha C (khi `TractorBeam` đang bật), cho `6 – 9` nhánh/cánh hoa này xuất hiện từ vùng vỉa hè/tán cây bên dưới tia sáng và **bay lơ lửng ngược từ dưới lên (`vy < 0`)**, vừa bay lên vừa đung đưa xoáy nhẹ theo hình phễu thu hẹp dần về phía cửa bụng đĩa bay `ufoActor.hatchPoint()`, tạo cảm giác lực hút của UFO tác động thật sự lên cả cảnh vật xung quanh một cách tinh tế.

## 4. TIÊU CHÍ NGHIỆM THU BẮT BUỘC CHO PHASE 4.A (ÁP DỤNG `review-animations` & `break-ui`)

Trước khi kết thúc nhiệm vụ, Agent phải đảm bảo:
1. File `PROGRESS_PHASE_4A.md` đã được cập nhật `[x]` toàn bộ 16 dòng (từ `4A-00` đến `4A-15`).
2. `npx tsc --noEmit` đạt **0 lỗi**, `npm run lint` đạt **0 lỗi**, `npm run build` thành công.
3. Toàn bộ test cũ + test mới cho Phase 4.a trong `npx vitest run` đều **PASS 100%**.
4. Mở trình duyệt kiểm tra thực tế theo checklist của `review-animations` và `break-ui`:
   - Đi sang trái: tay trái ở layer trên; đi sang phải: tay phải ở layer trên; chân bước thẳng đẹp trong ống quần/váy, không lòi chân đè lên quần.
   - Bò phi công lộ rõ mặt, biểu cảm và hai tay gạt cần trên bảng điều khiển; cửa bụng UFO đóng kín không thừa elip trắng, đèn nằm sau cửa; tốc độ hút lần 2 chậm bằng lần 1 và người bị hút hiện lên trong khoang tàu.
   - Nút "Bốc tiếp" không còn cục trắng `Space` thừa; chữ tên to rõ; chế độ Trình chiếu ẩn Top Bar, thu gọn Bottom Bar nhưng hiện đầy đủ Roll Mode và `ResultModal`.
   - Khi bị bắt: Boxchat tên trên đầu phóng to `2.35x` nổi bật rồi mới biến mất; người bị bắt vùng vẫy liên tục; người không bị bắt chạy động tác che quần đùi / ghì váy / đập nước (không ai đứng đơ); đám đông chạm biên trái/phải tự quay đầu chạy ngược lại.
   - Chế độ Sóng thần có **hiệu ứng nổ bong bóng bắt người rõ ràng ở cuối** và đàn cá đồng bộ viền mận `#6B3A5B`; Cụ Chó có lốc xoáy hoa đào kiểu Oogway; UFO hút nhẹ 6–9 nhánh/cánh hoa lên.