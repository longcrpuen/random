# Báo Cáo Handoff: Agent Sóng Thần (Tsunami Mode — Phase 3c)

## 1. Vùng sở hữu & Tệp tin thay đổi

- **Danh sách tệp tin thay đổi thuộc vùng sở hữu**:
  - `src/modes/tsunami/wave-actor.ts`: Làm lại toàn bộ con sóng thành 6 tầng vector mượt mà (sóng nền xa mờ deep ocean, thân sóng teal pastel, thân sóng chính aqua pastel, vòm sóng cuộn ngược barrel lip bezier, mào bọt kem với các ngón bọt mộc bản anime, giọt nước văng và bọt tuyết).
  - `src/modes/tsunami/underwater.ts`: Nâng cấp môi trường nước tông aqua/teal pastel hòa hợp với nền hồng, ánh sáng khúc xạ caustics vàng bơ lấp lánh, bọt khí li ti sủi tăm, đàn cá chibi bơi lượn vẫy đuôi, và các đồ vật đường phố trôi dạt hài hước (vịt cao su, giày thể thao, lon nước, phao cứu sinh).
  - `src/modes/tsunami/bubble-actor.ts`: Sửa triệt để lỗi người không nằm trong bong bóng. Sprite người trúng trở thành con trực tiếp của `personHolder`, tự động co giãn vừa vặn chính giữa bóng (hỗ trợ cả người chuẩn và avatar custom bò), viền mận đậm và highlight phản quang vẽ ĐÈ lên người; nổ "POP!" tức thì giải phóng người kèm chùm sao và giọt nước lấp lánh.
  - `src/modes/tsunami/index.ts`: Chuyển đổi toàn bộ hoạt cảnh sang điều phối bằng `ChoreoTimeline`, gắn các nhãn `pop_i` đồng bộ khung hình với âm thanh `bubble_pop` qua `audio` API; hỗ trợ thuật toán sắp xếp bóng `computeBubbleLayout` thông minh chống đè nhau cho $N = 1 \dots 20$; cuốn trôi người không trúng dí dỏm; dọn dẹp sạch sẽ tài nguyên và dừng loop âm thanh khi kết thúc.
  - `test/tsunami.test.ts`: Bổ sung bộ kiểm thử 8 bài test chi tiết (kiểm tra 6 tầng sóng vector, môi trường nước & caustics, bong bóng chứa người trực tiếp, hỗ trợ avatar bò, thuật toán grid $N=1, 2, 5, 15, 20$ không đè nhau, ChoreoTimeline và Audio API).
  - `docs/handoff/tsunami.md`: Tài liệu bàn giao chuẩn quy trình 7 bước.
- **Nhánh thực hiện**: `agent/tsunami` (hoặc nhánh công việc hiện tại).

---

## 2. Các tính năng & Khắc phục lỗi chi tiết

### 1. Hiệu ứng sóng thần cuộn cong 6 tầng uy dũng (The Great Wave Style)
- **Khắc phục lỗi cũ**: Trước đây sóng chỉ là 2-3 khối hình đơn điệu thô cứng, mép sóng thẳng đuỗn thiếu sức sống.
- **Hiện thực mới**:
  - Tối thiểu 6 tầng vector xếp lớp theo độ sâu không gian:
    1. **Tầng 1 (Deep Ocean Swell)**: Tông xanh biển sâu pha mờ, lệch pha 80px tạo chiều sâu thị giác.
    2. **Tầng 2 (Mid Wave Body)**: Tông teal pastel đậm hơn, tạo lớp chuyển tiếp màu nước phong phú.
    3. **Tầng 3 (Main Wave Body)**: Tông aqua pastel tươi sáng, sườn sóng dựng đứng mạnh mẽ phủ kín phố xá.
    4. **Tầng 4 (Curling Barrel Lip)**: Vòm sóng cuộn cong ngược hình móc câu hoạt hình, có lòng hốc bóng râm 3D bên trong.
    5. **Tầng 5 (Foam Crest & Claws)**: Dải mào bọt trắng kem với các ngón bọt mềm mại uốn lượn theo phong cách mộc bản anime, viền mận đậm `#6B3A5B` bo tròn mượt mà, không răng cưa, không gấp khúc.
    6. **Tầng 6 (Spray & Mist Droplets)**: 36 giọt nước và hạt bọt bắn tung tóe theo quán tính về phía trước.
  - Camera rung giật có trọng lượng hoạt hình (`worldScene.shake(1200 * dramaFactor, 4.0)`), tự động tắt khi bật `reducedEffects`.

### 2. Môi trường dưới nước & Đám đông trôi dạt hài hước
- Tông nước aqua pastel (`#78D6CA` / `#ABEEE5`) tươi sáng, không làm tối cảnh phố, hòa sắc êm ái với nền hồng kem của app.
- Ánh sáng khúc xạ Caustics vàng bơ (`WORLD_COLORS.butter`) uốn lượn dạng sóng rực rỡ dưới đáy nước.
- 5 chú cá chibi bơi lượn vẫy đuôi với mắt tròn anime và các đồ vật đường phố (vịt cao su vàng, giày thể thao lộn ngược, lon soda, phao cứu sinh) trôi dạt theo dòng nước ngầm.
- Những người không trúng bị dòng nước cuốn trôi lềnh bềnh, lộn nhào xoay tròn trôi dần ra khỏi mép trái màn hình cực kỳ hài hước.

### 3. Sửa dứt điểm lỗi "Người không nằm trong bong bóng"
- **Nguyên nhân lỗi cũ**: Sprite người trúng bị ghi đè tọa độ `root.x, root.y` theo tọa độ thế giới trong vòng lặp cập nhật của `CrowdManager`, khiến nhân vật bay vọt ra ngoài vị trí của bong bóng.
- **Giải pháp dứt điểm**:
  - Sprite nhân vật được đưa vào làm con trực tiếp của `personHolder` bên trong `AirBubbleActor`.
  - Khóa chặt tọa độ cục bộ `(0, personOffsetY)` và scale thích ứng trong suốt quá trình đung đưa.
  - **Thứ tự vẽ lớp hoàn mỹ**:
    $$\text{Nền nước sau} \longrightarrow \text{Người trúng bơi lội/vẫy tay} \longrightarrow \text{Vỏ bóng viền mận} \longrightarrow \text{Highlight cong phản quang} \longrightarrow \text{Thẻ tên}$$
  - Điểm sáng highlight cong lưỡi liềm trắng sáng vẽ **ĐÈ LÊN NGƯỜI**, tạo cảm giác thị giác quang học 100% người nằm bên trong quả cầu nước trong suốt.
  - Hỗ trợ hoàn hảo cả nhân vật người chuẩn lẫn nhân vật avatar custom (bò/sticker) với tỉ lệ căn chỉnh tự động.

### 4. Đồng bộ bong bóng nổ bằng ChoreoTimeline & Audio API
- Sử dụng duy nhất `ChoreoTimeline` (`src/core/choreo.ts`) để điều phối toàn bộ chuỗi sự kiện.
- Gắn các nhãn `pop_i` cho từng người trúng:
  - Đúng khung hình đó, bóng vỡ tung thành 24 giọt nước và ngôi sao lấp lánh 4 màu token (`butter`, `mint`, `accentPink`, `accentLotus`).
  - Âm thanh `bubble_pop` phát qua `audio.play('bubble_pop')`.
  - Nhân vật được giải phóng ăn mừng giơ tay chữ V phấn khích.
  - Không có bất kỳ độ lệch nhịp nào giữa đồ họa, âm thanh và sự kiện công bố người trúng.
- Gọi các âm thanh chuẩn khác qua `audio`: `wave_warning`, `wave_crash`, `underwater_loop` (loop liên tục và dừng chuẩn xác khi nước rút qua `audio.stop('underwater_loop')`).

### 5. Thuật toán phân bổ bong bóng thông minh (`computeBubbleLayout`)
- Hỗ trợ số lượng người bốc linh hoạt từ 1 đến 20 ($N = 1, 2, 5, 15, 20$):
  - Tự động tính toán số cột, số hàng, căn giữa hàng cuối.
  - Tự động điều chỉnh bán kính bóng thích ứng ($R = 34 \dots 74\text{px}$) dựa trên kích thước màn hình.
  - Khoảng cách giữa 2 quả bóng bất kỳ luôn $\ge 2 \times R$, bảo đảm **không bao giờ đè chồng lên nhau**.

---

## 3. Hướng dẫn tự kiểm tra (Verification Steps)

1. **Chạy bộ kiểm thử Tsunami**:
   ```bash
   npx vitest run test/tsunami.test.ts
   ```
   *Kết quả*: 8/8 tests pass (100% thành công).

2. **Kiểm tra cú pháp & Linting**:
   ```bash
   npx eslint src/modes/tsunami test/tsunami.test.ts
   ```
   *Kết quả*: 0 lỗi, 0 cảnh báo.

3. **Kiểm tra Typescript Typecheck**:
   ```bash
   npx tsc --noEmit --project tsconfig.json
   ```
   *Kết quả*: 0 lỗi.

---

## 4. Tự phê bình theo Impeccable & Anti-Slop (DESIGN.md)

| Tiêu chuẩn Anti-Slop | Đánh giá đạt chuẩn |
| :--- | :--- |
| **Nét viền mực `#6B3A5B`** | 100% viền sóng, bọt nước, bong bóng và thẻ tên dùng `WORLD_COLORS.strokePlum`. Tuyệt đối không dùng viền đen `#000000`. |
| **Bảng màu 12 Tokens** | Dải màu nước sử dụng `TSUNAMI_COLORS` (aqua pastel, teal pastel, foam cream, foam white) tương thích hoàn toàn với nền hồng kem `bgCream`, `surfaceCard`, `mint`, `butter`. |
| **Không Glassmorphism** | Bong bóng vẽ bằng vector phẳng có độ trong suốt và viền mận sắc nét, không dùng bộ lọc mờ mịt `backdrop-filter: blur()`. |
| **Chuyển động có trọng lượng** | Sóng cuộn dâng theo hàm mũ gia tốc, đỉnh sóng vươn dài quặp xuống rồi đổ ụp; bong bóng nổi lên có độ nảy overshoot `easeOutBack`. |
| **100% Tiếng Việt tự nhiên** | Các câu thoại hoảng hốt tiếng Việt tự nhiên, dí dỏm: *"Ủa biển dâng lên phố?!"*, *"Cứu tui, tui chưa biết bơi!"*, v.v. |

---

## 5. Đề xuất cho Agent Tích Hợp (`integration`)

- Không yêu cầu thay đổi bất kỳ tệp dùng chung nào trong `src/core/*` hay `src/audio/*`.
- Chế độ Sóng Thần đã sẵn sàng 100% để merge vào nhánh `integration`.
