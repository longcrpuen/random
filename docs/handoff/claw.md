# Báo Cáo Handoff: Agent Claw (Phase 3c: Máy Gắp Thú Arcade)

## 1. Vùng sở hữu & Tệp thay đổi
- **Tệp thay đổi**:
  - `src/modes/claw/state-machine.ts`: **(Mới)** Xây dựng máy trạng thái độc lập cho từng càng gắp, hàm phân bổ đợt gắp `planClawBatch`, tính toán tỉ lệ hụt ngẫu nhiên theo `dramaLevel`, chống va chạm (khoảng cách tối thiểu $\ge 68\text{px}$), phân làn xả giải riêng biệt, và dựng kịch bản `ChoreoTimeline` với đầy đủ các nhãn đồng bộ và âm thanh chuẩn.
  - `src/modes/claw/claw-actor.ts`: Tinh chỉnh cơ học con lắc và tính toán dây cáp kim loại chính xác theo từng frame. Tọa độ đầu nối cáp xoay khớp 100% với góc con lắc của vòng móc càng $\left(x + 22\sin\theta, y - 22\cos\theta\right)$, loại bỏ hoàn toàn hiện tượng lệch hoặc rời dây cáp.
  - `src/modes/claw/enclosure.ts`: Bổ sung vé trúng thưởng parchment (`ticketG`) trồi lên từ lòng quả cầu capsule gashapon khi bung nắp, nhấp nháy đèn marquee và phễu ống mica.
  - `src/modes/claw/index.ts`: Tái cấu trúc hoàn toàn `clawMode.run` theo kiến trúc `ChoreoTimeline`, hỗ trợ chạy đa càng độc lập so le, chia đợt tự động khi $N > 4$, dọn dẹp sạch sẽ tài nguyên.
  - `test/claw.test.ts`: Nâng cấp từ 6 lên 12 unit tests toàn diện, kiểm thử máy trạng thái, chống va chạm, phân làn, dramaLevel, timeline cues, SFX, và chạy thử $N = 0, 1, 2, 3, 5$.
- **Tệp tài liệu**:
  - `docs/handoff/claw.md`: Báo cáo bàn giao nhiệm vụ Phase 3c.
- **Nhánh**: `agent/claw`

---

## 2. Các tính năng & Sửa lỗi chi tiết

### 1. Cơ chế Mỗi Người Trúng Một Càng Riêng & Máy Trạng Thái Độc Lập
- **Khắc phục lỗi cũ**: Trước đây cơ chế gắp mặc định áp đặt "lần đầu luôn luôn hụt, lần hai mới gắp", dẫn đến khi $N \ge 2$ các càng bị rối loạn hoặc trùng lặp.
- **Hiện thực mới**:
  - Mỗi người trúng trong đợt được giao phó cho **MỘT CÀNG RIÊNG** với chu trình máy trạng thái hoàn chỉnh:
    $$\text{Quét \& Ngắm (Aim)} \longrightarrow \text{Xòe càng (Anticipate)} \longrightarrow [\text{Hạ hụt} \to \text{Gag} \to \text{Kéo lên} \to \text{Căn lại}]^* \longrightarrow \text{Hạ chốt} \longrightarrow \text{Kẹp (Grip)} \longrightarrow \text{Nhấc lên (Lift)} \longrightarrow \text{Vận chuyển (Transport)} \longrightarrow \text{Xả vào phễu (Release)}$$
  - Mỗi càng quyết định số lần hụt độc lập nhưng **LUÔN KẾT THÚC BẰNG CÚ GẮP TRÚNG CHÍNH XÁC** mục tiêu được giao.

### 2. Tỉ lệ hụt ngẫu nhiên theo `config.dramaLevel` & Chặn vòng lặp vô hạn
- Tích hợp hàm `determineMissCount(dramaLevel, rng)`:
  - `thap` (Thấp): **0 lần hụt** (gắp trúng ngay lần đầu tiên).
  - `vua` (Vừa): **0 đến 1 lần hụt** ngẫu nhiên ($50\%/50\%$).
  - `cao` (Cao): **0 đến 2 lần hụt** ngẫu nhiên (tăng độ kịch tính và hồi hộp).
- Số lần hụt được chốt trước theo từng càng, sau khi thực hiện xong số lần hụt định mức thì lượt hạ tiếp theo **chắc chắn là cú gắp trúng mục tiêu**. Không có vòng lặp vô tận (infinite loop prevention).

### 3. Khởi đầu so le (Stagger), Giới hạn 4 càng và Chống va chạm / đè xuyên nhau
- **Giới hạn đồng thời**: Tối đa 4 càng hoạt động cùng một lúc (`BATCH_SIZE = 4`). Với $N > 4$ (ví dụ $N = 5$), hệ thống tự động chia thành các đợt nối tiếp nhịp nhàng ($4 + 1$).
- **Stagger**: Các càng khởi động so le nhau $280\text{ms}$ ($i \times 0.28\text{s}$), tạo cảm giác nhộn nhịp, tự nhiên của máy arcade nhiều người chơi.
- **Chống va chạm (Anti-collision)**:
  - Hai càng không bao giờ nhắm cùng 1 người ($1:1$ mapping).
  - Thuật toán `planClawBatch` kiểm tra khoảng cách giữa các mục tiêu: nếu khoảng cách ban đầu $< \text{MIN\_CLAW\_SEPARATION}$ ($68\text{px}$), hệ thống tự động giãn tọa độ ngắm sang hai phía để các thân xe đẩy và càng kim loại không bao giờ đâm xuyên qua nhau.
  - Phân làn xả giải riêng biệt: Tại miệng phễu ống trả giải (`enclosure.chuteX`), mỗi càng được bố trí một làn đỗ riêng (`chuteSlotX = chuteX + (i - (count-1)/2) * 24`), các nạn nhân lần lượt rơi vào phễu theo thứ tự so le đẹp mắt.

### 4. Các biến thể "Hụt" hài hước (Funny Miss Gags)
- Càng chụp trượt xuống sát đất, tạo ra các tình huống tấu hài:
  - **Người né kẹp**: Người qua đường hoặc chính nạn nhân nhảy vọt sang bên kèm câu thoại hoảng hốt (`CLAW_PANIC_QUIPS`: "Né được rùi nha!", "Hụt rồi le le!", "Càng gì mà lỏng le!").
  - **Kẹp trúng rồi tuột**: Càng nhấc một người qua đường lên một đoạn ngắn rồi họ giãy giụa tuột rơi lại vỉa hè ("Tuột rùi le le!", "Ủa tha tui ra!").
  - Càng kim loại khép hờ, giật rung nảy con lắc phản lực sau khi hụt.

### 5. Dây cáp nối khớp tuyệt đối & Diễn hoạt qua ChoreoTimeline
- **Dây cáp**: Chiều dài và vị trí dây cáp được tính toán thuần túy từ tọa độ xe đẩy $\left(x_{\text{carriage}}, y_{\text{carriage}} + 8\right)$ đến tâm móc treo kim loại của đầu càng $\left(x_{\text{claw}} + 22\sin\theta, y_{\text{claw}} - 22\cos\theta\right)$ ở **MỖI FRAME**. Không tween dây rời, dây luôn bám sát đầu càng dù con lắc đu đưa ở bất kỳ góc nào.
- **ChoreoTimeline**: Toàn bộ chuỗi hoạt cảnh được liên kết chặt chẽ qua các nhãn đồng bộ (`claw_${i}_aim`, `claw_${i}_miss_drop`, `claw_${i}_grip`, `claw_${i}_lift`, `claw_${i}_transport`, `claw_${i}_release`, `capsule_drop`, `capsule_open`).
- **Hệ thống SFX chuẩn qua `audio` API**:
  - `claw_move`: Phát khi xe đẩy di chuyển ngắm hoặc di chuyển về ống quà.
  - `claw_drop`: Phát khi càng lao vút xuống mặt đất.
  - `claw_grip`: Phát khoảnh khắc càng kẹp chặt lấy người trúng (kèm rung màn hình).
  - `claw_miss`: Phát khi càng kẹp hụt vào không khí.
  - `claw_win`: Phát khi thả người trúng rơi vào lòng phễu trả quà.
  - `result_pop`: Kích hoạt chính xác khi viên capsule nảy lên và bung nắp để lộ vé trúng thưởng.

### 6. Viên Capsule phần thưởng bung mở
- Viên capsule gashapon pastel nảy tưng khỏi khay lấy quà (`enclosure.chuteBottomY`).
- Bung nắp mở đôi, vé trúng thưởng vàng kem vươn lên, các hạt sao confetti tỏa ra cùng nhịp với SFX `result_pop`.
- Tổng thời lượng diễn hoạt cho $N = 1$ được tối ưu gọn gàng, kịch tính trong khoảng $4.5\text{s} - 6.5\text{s}$ (hoàn toàn thỏa mãn yêu cầu $\le 12\text{s}$).

---

## 3. Kết quả kiểm tra chất lượng

1. **Unit Tests (`npx vitest run test/claw.test.ts`)**:
   - **12/12 tests PASS 100%** (thời gian thực thi: $523\text{ms}$).
   - Bao gồm kiểm tra: Plugin registry, cơ khí & con lắc vật lý, khung máy & capsule, trò đùa trang phục nam/nữ/khác/custom avatar, tỷ lệ dramaLevel, chia đợt $N=1,2,3,5$, chống đâm xuyên xe đẩy, nhãn thời gian ChoreoTimeline, đồng bộ SFX, và câu thoại tiếng Việt.
2. **ESLint (`npx eslint src/modes/claw/** test/claw.test.ts`)**:
   - **0 lỗi, 0 cảnh báo**.
3. **TypeScript Type-check (`tsc`)**:
   - Toàn bộ các file trong vùng sở hữu `src/modes/claw/*` và `test/claw.test.ts` hoàn toàn không có lỗi TypeScript nào.

---

## 4. Đề xuất cho Agent Tích Hợp (Integration)
Khi chạy lệnh `npm run build` root của dự án, có một số lỗi TS nhỏ phát sinh từ các file mode khác ngoài vùng sở hữu của agent `claw`:
- `src/modes/aura-dog/index.ts`: Biến `audio` import nhưng chưa dùng.
- `src/modes/pelican/index.ts`: Thiếu import hoặc khai báo `PelicanActor`, tham số `item`, `idx` thiếu type.
- `src/modes/tsunami/index.ts`: Biến `totalGridWidth` khai báo nhưng chưa dùng.
Đề xuất agent Tích Hợp hoặc các agent phụ trách tương ứng điều chỉnh để bản build root thông qua toàn bộ.
