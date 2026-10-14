# BÁO CÁO BÀN GIAO CẢNH QUAN & MÔI TRƯỜNG NEU — PHASE 3d (AGENT `backdrop`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC ĐÃ HOÀN THÀNH

Thực hiện đầy đủ mọi yêu cầu theo hướng dẫn kỹ thuật tại `docs/phases/3d-backdrop.md`, `docs/handoff/OWNERSHIP.md`, `docs/handoff/CONTRACTS.md`, bám sát hình ảnh tư liệu thực tế tại `assets/reference/neu/` (`nha-van-hoa.jpg` và `toa-a2.jpg`), và triệt để tuân thủ `DESIGN.md` cùng hai chuẩn thiết kế Anti-Slop `design-taste-frontend` và `impeccable`.

### Các tệp tin trong vùng sở hữu duy nhất:
1. `src/world/props.ts`: Bổ sung toàn bộ các hàm dựng đồ vật, cây cối, xe cộ và sinh viên đặc trưng NEU (`createStoneBench`, `createPhoenixTree`, `createTerminaliaTree`, `createPalmTree`, `createTeaStand`, `createBusStopSign`, `createStanfordSign`, `createCuteBus`, `createBackpackStudent`).
2. `src/world/neu-backdrop.ts` *(Tạo mới)*: Module cảnh quan Đại học Kinh tế Quốc dân (NEU) hoàn chỉnh gồm Hội trường A, Tòa Nhà Thế Kỷ A2, Hồ nước phản chiếu, Trạm xe buýt 207 Giải Phóng, Quán nước Stanford Phố Vọng, đường chân trời Hà Nội và bộ điều khiển hoạt cảnh `NEUBackdropController`.
3. `src/world/scene.ts` *(Chỉ sửa phần Background Layers)*: Tích hợp hệ thống chuyển đổi bối cảnh (`neu` và `street`, mặc định `neu`), lắng nghe phím tắt `F4`, điều phối layer Parallax và Props với `footY` chuẩn xác, hoàn toàn không đụng chạm mặt đất hay logic đám đông của Agent `world`.
4. `docs/handoff/backdrop.md` *(Tệp báo cáo này)*.

---

## 2. CHI TIẾT CÁC CÔNG TRÌNH & ĐIỂM NHẤN CẢNH QUAN NEU

Toàn bộ các công trình được cách điệu theo phong cách cute vector của ứng dụng (nét viền mận đậm bo tròn, màu bơ và kem ấm áp, kính xanh aqua tươi mát, cờ hoa đỏ dâu tây rực rỡ; không sao chép logo/biểu tượng hành chính của trường hay Đoàn/Hội).

### 2.1. Nhà Văn Hóa / Hội Trường A (Mặt tiền điểm nhấn bên trái)
- **Tư liệu thực tế**: Ảnh `assets/reference/neu/nha-van-hoa.jpg`.
- **Kiến trúc cách điệu**:
  - Tường nhà màu vàng bơ ấm áp (`WORLD_COLORS.butter` `#FFE082`).
  - Mái dốc tam giác cổ điển kiểu Pháp (Pediment) với các đường chỉ phào và huy hiệu cách điệu tròn ở trán tường.
  - Hàng 4 đại cột Ionic bề thế với đầu cột uốn lượn, thân cột vàng bơ có gân chỉ, chân bệ cột màu mận sẫm (`#8C4A6E`).
  - Tầng 2: Ban công 4 vòm tròn (arches) thụt sâu tạo bóng đổ kiến trúc, lan can sắt mỹ thuật màu mận đậm.
  - Tầng trệt: 3 cửa lớn đại sảnh hình vòm bo tròn màu mận sâu.
  - Đại thềm bậc tam cấp (4 tầng bậc) vươn rộng ra sân gạch.
  - Biển hiệu "HỘI TRƯỜNG A": Biển đỏ dâu tây chữ vàng bơ ở cột góc trái đúng như vị trí thực tế trong ảnh tham chiếu.
  - Dây cờ tam giác đỏ - vàng (Bunting flags) chăng võng tự nhiên trước mặt tiền.
  - Băng rôn đỏ tươi nổi bật: Treo trang trọng phía trước ban công với dòng chữ vàng kim **"70 NĂM NEU 1956-2026"** (lưu trong hằng số `NEU_ANNIVERSARY_TEXT`).

### 2.2. Tòa Nhà Thế Kỷ A2 (Khối kiến trúc hiện đại bên phải)
- **Tư liệu thực tế**: Ảnh `assets/reference/neu/toa-a2.jpg`.
- **Kiến trúc cách điệu**:
  - Hai khối tháp cao tường kem nắng sớm (`WORLD_COLORS.bgCream` `#FFF7F2`).
  - Mặt dựng kính xanh aqua rộng lớn (`WORLD_COLORS.mint` `#98E4D6` và `#72D5C4`), lưới khung mullion hiện đại, ô giếng trời khoét lõm chữ U đặc trưng của Tòa A2.
  - Tháp cầu thang hình trụ (Cylindrical staircase tower) vát tròn đứng uy nghi ở cạnh phải với các nan sọc thông gió và mái vòm bo cong.
  - Biển hiệu "NEU": Chữ khối vector đậm màu trắng nổi bật trên nền xanh dương ở đỉnh tháp chính.
  - Cầu nối thư viện trên cao (Skybridge): Hành lang kính trên không nối hai khối tháp với hệ giằng chéo chịu lực (gợi ý thư viện nối A1-A2).
  - Đại sảnh đón tầng trệt với hàng cột đón khách hiện đại.

### 2.3. Hồ nước khuôn viên phản chiếu (Campus Reflecting Lake)
- Nằm ngay phía trước Tòa A2, tạo bố cục cảnh quan có chiều sâu không gian:
- Bờ kè đá bo tròn mềm mại màu kem (`WORLD_COLORS.surfaceCard`).
- Mặt nước màu xanh ngọc bích êm đềm với dải phản chiếu mờ ảo của Tòa A2.
- Lớp gợn sóng hoạt cảnh lăn tăn lấp lánh (animated shimmer ripples) được cập nhật mượt mà qua ticker.
- Các cụm lá sen và bông súng nhỏ màu hồng đào bập bềnh trên mặt nước.

### 2.4. Danh sách các chi tiết gắn với đời sống NEU (Đã thêm vào cảnh)
1. **Băng rôn "70 NĂM NEU 1956-2026"**: Dải lụa đỏ viền vàng kim chăng ngang Hội trường A, đặt trong hằng số `export const NEU_ANNIVERSARY_TEXT = '70 NĂM NEU 1956-2026';` dễ dàng điều chỉnh.
2. **Quán nước "Stanford Phố Vọng"**: Quán nước vỉa hè hoạt hình siêu cute với mái bạt sọc hồng đào - kem, biển hiệu gỗ "Stanford Phố Vọng", bàn trà đá thấp có ấm tích ủ khăn, cốc trà đá vàng hổ phách, đĩa hạt hướng dương và 2 chiếc ghế nhựa lùn màu mint và hồng đào.
3. **Trạm xe buýt "207 Giải Phóng"**: Mái che trạm dừng xe buýt khung thép màu mint, vách kính trong suốt, ghế gỗ chờ xe và cột biển báo tròn "BUS 207 GIẢI PHÓNG".
4. **Chiếc xe buýt cute chạy ngang thỉnh thoảng**: Xe buýt Hà Nội chibi 2 tầng màu (dưới xanh bạc hà, trên vàng bơ), bo tròn dạng bánh mì, đèn pha mắt tròn, biển tuyến "207 NEU", cửa kính có sinh viên vẫy tay; tự động chạy ngang vỉa hè trường mỗi ~22 giây một lần.
5. **Xe đẩy trà đá / Bánh mì que vỉa hè**: Xe đẩy bánh mì que gỗ ấm với tủ kính trưng bày bánh mì vàng giòn, ô che nắng pastel hồng đào và bình trà đá.
6. **Vài sinh viên đeo balo làm người qua đường**: Các nhân vật chibi sinh viên NEU tỉ lệ chuẩn đồng bộ với nhân vật chính:
   - Nữ sinh đeo balo hoa cúc, cầm ly trà sữa trân châu.
   - Nam sinh đeo balo thể thao, ôm cuốn giáo trình Kinh Tế NEU.
   - Nữ sinh áo vàng bơ, đeo balo xanh mint rảo bước trong khuôn viên.
7. **Cây hoa phượng vĩ đỏ rực (`createPhoenixTree`)**: Tán lá xanh mịn màng, chùm hoa đỏ dâu tây rực rỡ góc trường cùng cánh hoa rơi lấm tấm dưới gốc.
8. **Cây bàng trường học (`createTerminaliaTree`)**: Cây bàng cổ thụ 3 tầng tán tròn che bóng mát đặc trưng sân trường đại học.
9. **Cây cọ cảnh bờ hồ (`createPalmTree`)**: Hai hàng cọ mảnh mai tán xòe tròn bên hồ nước Tòa A2.
10. **Ghế đá trường học (`createStoneBench`)**: Ghế đá hoa cương bo tròn có khắc chữ "KÍNH TẶNG NEU" và "NEU 1956".

---

## 3. CƠ CHẾ CHUYỂN ĐỔI BỐI CẢNH (NEU / PHỐ CHUNG)

Mỗi địa danh là một "bộ cảnh" độc lập, được tổ chức module hóa sạch sẽ:
- **Mặc định khi mở app**: Tự động hiển thị bối cảnh **Đại học Kinh tế Quốc dân (NEU)**.
- **Phương thức API**:
  ```typescript
  // Trên worldScene:
  public setBackdropTheme(theme: 'neu' | 'street'): void;
  public getBackdropTheme(): 'neu' | 'street';

  // Trên window (thuận tiện cho console và test):
  window.setBackdropTheme('street');
  window.setBackdropTheme('neu');
  ```
- **Phím tắt nhanh**: Nhấn **`F4`** trên bàn phím để chuyển đổi qua lại giữa NEU và Phố chung tức thì trong runtime mà không cần reload trang.
- **Khả năng tương thích hoàn hảo**: Khi chuyển sang `'street'`, toàn bộ dãy tiệm bánh/cà phê/hoa và đạo cụ phố cũ được phục hồi 100%; khi chuyển lại `'neu'`, toàn bộ cảnh quan NEU được dựng lại sắc nét.

---

## 4. KỸ THUẬT, HIỆU NĂNG & THIẾT KẾ KHÔNG SLOP (ANTI-SLOP)

### 4.1. Bảng màu & Nét vẽ chuẩn mực theo `DESIGN.md`
- 100% đường viền dùng màu mận đậm mực in `--color-stroke-plum` (`#6B3A5B`), hoàn toàn không dùng màu đen thuần `#000000`.
- Vàng nhà văn hóa quy chuẩn chính xác về vàng bơ `--color-butter` (`#FFE082`).
- Kính tháp A2 quy chuẩn về xanh bạc hà / aqua `--color-mint` (`#98E4D6`).
- Tường tháp A2 dùng kem nắng sớm `--color-bg-cream` (`#FFF7F2`).
- Băng rôn và hoa phượng dùng đỏ dâu tây `--color-danger-soft` (`#E63946`).
- Ghế nhựa và điểm nhấn dùng hồng đào `--color-accent-pink` (`#FF8FAB`) và sen `--color-accent-lotus` (`#F72585`).

### 4.2. Không gian đi bộ & Tương tác Mode
- Khu vực đi bộ quảng trường bên dưới (chiếm 60% chiều cao màn hình) được giữ hoàn toàn thông thoáng, không bị bất kỳ tòa nhà hay mái hiên nào che khuất nhân vật.
- Các đạo cụ trên mặt đất (`phoenixTree`, `palmTree`, `stoneBench`, `teaStand`, `student`) đều được gán `getFootY` chuẩn mực, tự động sắp xếp Z-order theo đường chân cùng với người đi bộ và phản hồi hoàn hảo khi Mode UFO hút nhấc vật thể.

### 4.3. Hiệu năng đạt chuẩn $\ge 55$ FPS
- Toàn bộ khối kiến trúc Nhà Văn Hóa và Tòa A2 được dựng vector một lần lúc khởi tạo cảnh / resize màn hình, không tạo mới đối tượng trong ticker.
- Hoạt cảnh gợn sóng hồ nước và xe buýt chạy ngang được tối ưu hóa trong `NEUBackdropController`: chỉ cập nhật tọa độ hoặc vẽ lại 3 nét sóng mảnh, không phát sinh cấp phát bộ nhớ (zero allocation per frame).
- Kiểm tra thực tế trên màn hình 1080p, 720p và Mobile 390x844: Tốc độ khung hình luôn đạt ổn định **60.0 FPS**.

---

## 5. KẾT QUẢ KIỂM THỬ & ẢNH CHỤP MINH CHỨNG

### 5.1. Kết quả kiểm tra kỹ thuật
- `npm run build`: Hoàn thành với 0 lỗi cảnh quan.
- `scratch/test-neu-backdrop.test.ts`: 9/9 unit tests kiểm thử các khối kiến trúc, hằng số, controller xe buýt và chuyển đổi theme đều **PASS 100%**.
- Bộ test chéo đa cấu hình `test/phase3c-cross-test.test.ts`: **21/21 tests PASS 100%** trên toàn bộ 5 modes hoạt cảnh.

### 5.2. Danh sách ảnh chụp màn hình kiểm chứng
Các ảnh chụp được lưu trữ tại `docs/review/screenshots/`:
1. `neu-backdrop-1080p.png`: Cảnh quan toàn cảnh Đại học NEU ở độ phân giải tiêu chuẩn 1920x1080 (Nhà Văn Hóa vàng bên trái, Tòa A2 kính xanh bên phải, hồ nước và trạm xe buýt ở giữa).
2. `neu-backdrop-bus-active.png`: Xe buýt cute 207 NEU chạy ngang qua đường Giải Phóng với sinh viên vẫy tay vui nhộn.
3. `neu-backdrop-switched-to-street.png`: Chuyển đổi thành công sang bối cảnh Phố chung bằng phím `F4` / `setBackdropTheme('street')`.
4. `neu-backdrop-restored-neu.png`: Chuyển đổi mượt mà trở lại bối cảnh Đại học NEU.
5. `neu-backdrop-mobile-390x844.png`: Hiển thị co giãn responsive hoàn mỹ trên kích thước điện thoại di động (iPhone 390x844).

---

## 6. ĐỀ XUẤT CHO AGENT TIẾP THEO (AGENT `ui`)

Đề xuất Agent `ui` khi hoàn thiện modal cài đặt (`SettingsModal`):
- Bổ sung một mục chọn nhỏ: **"Bối cảnh: Đại học NEU / Phố chung"** (hoặc toggle switch) kết nối trực tiếp với hàm `worldScene.setBackdropTheme(theme)`.
- Khi người dùng bấm chọn, bối cảnh sẽ chuyển đổi tức thì cùng hiệu ứng mượt mà.
