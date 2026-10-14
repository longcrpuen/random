# BÁO CÁO BÀN GIAO: MODE ĐĨA BAY UFO (PHASE 3d)
*Dự án: "Ai Bị Hút?" — Subagent: `ufo`*

---

## 1. VÙNG SỞ HỮU & CÁC TỆP TIN ĐÃ THỰC HIỆN
- **Vùng sở hữu duy nhất**: `src/modes/ufo/*`, `test/ufo.test.ts`, `docs/handoff/ufo.md`
- **Các tệp tin chỉnh sửa**:
  1. `src/modes/ufo/ufo-actor.ts`:
     - Cung cấp phương thức chuẩn `public hatchPoint(): { x: number; y: number }` trả về tọa độ thế giới (world coordinates) của tâm cửa hút ở đáy bụng đĩa bay theo thời gian thực (tính đến độ nghiêng, độ nhún và tỷ lệ co giãn của đĩa).
     - Bổ sung hiệu ứng chớp sáng viền cửa (`hatchFlashAlpha`, `flashRimTimer`) ngay khi cửa bụng đĩa mở (`setHatchOpen(1.0)`).
     - Tối ưu hóa hiệu ứng nuốt nạn nhân (`triggerSwallow()`) với nhún đàn hồi squash & stretch mạnh mẽ ($y = 0.82, x = 1.18$) và sóng xung kích tỏa tròn.
  2. `src/modes/ufo/index.ts`:
     - Định vị UFO ở tọa độ tối ưu (`ufoTargetY = Math.max(160, Math.min(groundY - 200, Math.round(screenHeight * 0.25)))`), đảm bảo bụng đĩa và cửa hút luôn nằm hoàn toàn trong khung hình, cách mép trên màn hình đủ xa.
     - Cung cấp giao diện `ufoMode.hatchPoint()` đáp ứng chuẩn `CONTRACTS.md` Section 4.
     - Hiện thực hóa cơ chế **MASK cắt theo mép bụng đĩa**: Sử dụng `suctionContainer` và `suctionMaskG` để cắt sạch phần cơ thể khi vượt qua tọa độ `hp.y`. Nhân vật chui vào bụng đĩa từng chút một (xoay nhẹ và thu nhỏ về tỉ lệ ~0.62 cho vừa miệng cửa), TUYỆT ĐỐI không bao giờ bay khỏi mép màn hình hay mờ dần giữa không trung.
     - Điều phối Pose API đầy đủ theo giới tính (`armsUp` $\rightarrow$ `coverBoxers`, `holdSkirt`, `flail`) với cử động chân đạp và tay vẫy liên tục sống động.
     - Tích hợp kiểm tra công tắc câu thoại qua `captionsEnabled(ctx.config)` và `getPanicLine('ufo', ctx.config)`, ẩn bóng thoại hoàn toàn khi tắt.
     - Gọi Dev assertion `assertTargetIsChosen(sprite.id, chosen)` từ `src/core/engine.ts` trước mỗi cú nuốt người.
     - Xử lý nhịp điệu hút so le linh hoạt cho mọi số lượng $N \in \{1, 2, 5, 15\}$, mỗi lần nuốt là một cú nhún đĩa rõ ràng kèm SFX `ufo_swallow`.
  3. `src/modes/ufo/gags.ts`:
     - Tích hợp linh hoạt với `sprite.person?.gender` chuẩn hóa và gọi an toàn các hàm `setPose('holdSkirt')`, `setPose('flail')`.
  4. `test/ufo.test.ts`:
     - Mở rộng từ 14 tests lên 28 tests, bao phủ 100% các yêu cầu mới của Phase 3d: `hatchPoint()`, `setHatchOpen()`, các tư thế Pose API theo từng giới tính, tuân thủ `captionsEnabled`, Dev assertion `assertTargetIsChosen`, và kịch bản $N = 1, 2, 5, 15$.

---

## 2. CHI TIẾT HIỆN THỰC THEO CÁC YÊU CẦU CỦA PHASE 3d

### 2.1. Chui vào bụng đĩa qua MASK (`docs/phases/3d-ufo.md` Yêu cầu 1)
- **Vị trí UFO**: Đĩa bay xuất hiện và hạ độ cao ổn định tại `ufoTargetY`, đảm bảo phần buồng lái, thân đĩa và bụng đĩa đều nhìn thấy rõ trong tầm nhìn máy ảnh (thanh UI đã được agent `ui` tự động ẩn khi bốc thăm).
- **Hatch Point**: Phương thức `ufo.hatchPoint()` tính toán chính xác tâm cửa hút ở đáy đĩa bay theo tọa độ thế giới:
  $$\begin{aligned}
  x_{\text{world}} &= x_{\text{root}} + x_{\text{body}} - \sin(\text{rot}) \cdot (y_{\text{local}} \cdot s_y) \\
  y_{\text{world}} &= y_{\text{root}} + y_{\text{body}} + \cos(\text{rot}) \cdot (y_{\text{local}} \cdot s_y)
  \end{aligned}$$
  với $y_{\text{local}} = 46$.
- **Quỹ đạo hội tụ**: Người trúng bay theo đường cong spline mượt mà:
  - Trục Y nhấc lên êm rồi vút gia tốc vào cửa theo hàm lũy thừa $p^{1.85}$.
  - Trục X uốn lượn cong theo luồng xoáy hội tụ về $x_{\text{hatch}}$.
- **Cơ chế MASK**:
  - Nhân vật được đưa vào `suctionContainer` trên `worldScene.ufoLayer`.
  - Một `Graphics` mask (`suctionMaskG`) định vị tại `hp.y`, chỉ cho phép hiển thị các pixel nằm *bên dưới* đáy cửa hút.
  - Khi nhân vật bay vút qua `hp.y`: Đầu chui vào trước $\rightarrow$ đầu bị mask cắt; thân chui vào $\rightarrow$ thân bị cắt; chân chui vào $\rightarrow$ chân bị cắt. Nhân vật lọt vào bụng đĩa từng chút một trước mắt người xem.
  - Khi tiến sát cửa, nhân vật xoay nhẹ góc $0.28\text{ rad}$ và thu nhỏ dần về $62\%$ để chui vừa vặn vào miệng phễu.
  - Khi vào trọn vẹn trong bụng đĩa: Đĩa bay nhún nảy (squash $y=0.82$, stretch $x=1.18$), chớp sáng trắng chói lòa, phát SFX `ufo_swallow` và khuôn mặt chibi của nhân vật xuất hiện bên trong buồng lái kính.

### 2.2. Nhân vật vẫn "sống" khi đang bay lên (`docs/phases/3d-ufo.md` Yêu cầu 2)
- **Nam (`nam`)**:
  - Khi vừa bị nhấc bổng vào chùm tia: `sprite.setPose('armsUp')` (hai tay giơ lên trời vẫy cuống cuồng, chân đạp liên tục).
  - Khi gag trang phục kích hoạt: Quần dài bị gió giật bay mất, nhân vật đỏ mặt e thẹn, đổi ngay sang `sprite.setPose('coverBoxers', { keepGag: true })` (hai tay ôm khom che quần đùi bảo hộ chấm bi, chân vẫn đạp không ngừng).
  - Mỗi người nam trong cùng một lượt được cấp một màu chấm bi khác biệt từ bảng màu token.
- **Nữ (`nu`)**:
  - Kích hoạt `sprite.setPose('holdSkirt', { keepGag: true })`: Hai tay ghì chặt váy tránh gió cuốn, chân đạp liên tục, má ửng hồng.
  - Váy phấp phới/tốc lên theo 1 trong 6 biến thể (ô hứng gió, cánh quạt, lá cờ, lật úp, gợn sóng, quả bóng) không lặp liên tiếp.
  - **Quy tắc cứng**: Nữ KHÔNG BAO GIỜ bị mất váy/quần.
- **Khác (`khac`)**:
  - Kích hoạt `sprite.setPose('flail')`: Vùng vẫy đạp chân quẫy tay dữ dội, mũ/khăn quàng bay thẳng vào không trung.
- **Custom Avatar (ảnh riêng / Bò)**:
  - Giữ nguyên hình ảnh avatar tùy chỉnh, setPose `'flail'` kích hoạt nhún nhảy / lắc lư tự động qua ticker. Không kích hoạt tuột quần áo.
- **Người không trúng**:
  - Rơi xuống đất nảy đàn hồi (`applyLandingBounce`).
  - Chạy tán loạn một đoạn ngắn (`startCalmingRun`), kêu "Hú hồn!" (nếu bật câu thoại), rồi dần bình tĩnh trở lại dáng đi bộ bình thường (`resetPose`).

### 2.3. Câu thoại & Âm thanh SFX (`docs/phases/3d-ufo.md` Yêu cầu 3)
- **Công tắc câu thoại (`captionsEnabled`)**:
  - Mọi thao tác hiển thị chữ trên `NameBubble` đều kiểm tra `captionsEnabled(ctx.config)`.
  - Lấy câu thoại hoảng loạn qua `getPanicLine('ufo', ctx.config)`.
  - Khi công tắc tắt (`showFunnyCaptions: false`) hoặc hàm trả `null`: Ẩn 100% bóng thoại, không để icon hay text trống mồ côi.
- **Âm thanh SFX**:
  - `ufo_arrive`: Khi đĩa bay vừa xuất hiện phủ bóng.
  - `panic_scream`: Khi đám đông bắt đầu hoảng loạn chạy tán loạn.
  - `ufo_beam_loop`: Lặp vô tận trong suốt giai đoạn chùm tia sáng bật mở.
  - `ufo_pull`: Kích hoạt riêng theo nhịp từng người được kéo lên với pitch tăng dần.
  - `ufo_swallow`: Phát ra đồng bộ với cú nhún đĩa mỗi khi một người chui hẳn vào bụng đĩa.
  - `result_pop`: Khi đĩa bay phóng vút lên trời chuẩn bị hiển thị kết quả.
- **ChoreoTimeline**: Toàn bộ chuỗi hoạt cảnh diễn ra trên một trục thời gian duy nhất (`ChoreoTimeline`), đảm bảo âm thanh, hình ảnh và trạng thái dữ liệu luôn khớp từng mili-giây.

### 2.4. Dev Assertion (`docs/phases/3d-ufo.md` Yêu cầu 4)
- Trước khi thực hiện hành động nuốt người vào bụng đĩa:
  ```typescript
  assertTargetIsChosen(sprite.id, chosen);
  ```
- Đảm bảo trong môi trường phát triển (dev/test), nếu có bất kỳ lỗi logic nào dẫn đến việc nuốt nhầm người qua đường hoặc người không được chọn, hệ thống sẽ ném lỗi ngay lập tức để cảnh báo.

### 2.5. Xử lý kịch bản số lượng linh hoạt $N = 1, 2, 5, 15$
- **$N = 1$**: Hút thẳng mượt mà, hội tụ về `hatchPoint()`, 1 cú nhún đĩa rõ ràng.
- **$N = 2$**: Lần lượt hút 2 người so le nhịp điệu, mỗi người một cú nhún và chớp sáng riêng biệt.
- **$N = 5$**: Nhịp hút phân bổ đều đặn, mỗi người được kéo lên và chui vào bụng đĩa theo chuỗi nhịp nháy.
- **$N = 15$**: Nhịp hút popcorn tốc độ cao vui nhộn, liên tục nuốt từng người vào đĩa, buồng lái hiển thị tối đa 5 người đại diện qua kính vòm.

---

## 3. KẾT QUẢ KIỂM THỬ & CHẤT LƯỢNG MÃ NGUỒN

1. **Unit Tests (`test/ufo.test.ts`)**:
   - **28 / 28 tests PASS** (100% thành công).
   - Kiểm tra đầy đủ: Đăng ký mode, chạy $N = 1, 2, 5, 15$, gag nam/nữ/khác/custom, tính đối xứng thẳng đứng của TractorBeam, nhịp thở `ufo:beam-pulse`, `ufo.hatchPoint()`, `ufoMode.hatchPoint()`, các tư thế Pose API theo từng giới tính, Captions API toggle, và Dev assertion `assertTargetIsChosen`.

2. **Toàn bộ Test Suite Dự Án**:
   - **18 / 18 test files PASS** (100%).
   - **272 / 272 tests PASS** (bao gồm bài test chéo 30 lượt liên tiếp `phase3d-cross-test.test.ts`).

3. **Kiểm tra TypeScript (`npx tsc --noEmit`)**:
   - **0 lỗi** trong toàn bộ phạm vi sở hữu của UFO (`src/modes/ufo/*` và `test/ufo.test.ts`).

---

## 4. TỰ PHÊ BÌNH & ĐÁNH GIÁ (IMPECCABLE & ANTI-SLOP)
- **Về thị giác & hoạt cảnh**:
  - Khắc phục triệt để hiện tượng người bị biến mất đột ngột giữa không trung: Nhờ cơ chế MASK, người xem thấy rõ từng bộ phận của nhân vật chui qua miệng cửa đĩa bay.
  - Cú nhún đĩa khi nuốt kết hợp cùng hiệu ứng chớp sáng trắng viền cửa và âm thanh SFX `ufo_swallow` tạo cảm giác thỏa mãn (satisfying cartoon impact).
- **Về tính nhất quán**:
  - Đảm bảo đĩa bay luôn nằm trong tầm nhìn an toàn, không bị che bởi thanh điều khiển (nhờ UI tự ẩn) và không bị cắt cụt bởi mép trên màn hình.
  - Giữ trọn vẹn văn hóa thiết kế Anti-Slop: Không emoji tùy tiện, màu sắc bảng màu ấm áp chuẩn NEU, tư thế nhân vật hài hước dễ thương và tôn trọng tuyệt đối các quy tắc giới tính.
