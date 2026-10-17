# BÁO CÁO TỔNG KẾT NGHIỆM THU PHASE 4D (FINAL_PHASE_4D.md)

*Đặc tả gốc: [`docs/phases/phase_4d_spec_and_prompt.md`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/phases/phase_4d_spec_and_prompt.md)*  
*Nhánh Git: `feature/phase-4b-polish-and-features` | Phiên bản nghiệm thu: `after-4d`*

---

## I. TỔNG QUAN KẾT QUẢ TRIỂN KHAI

Phase 4D tập trung giải quyết triệt để 10 điểm nghẽn thị giác và cơ chế tương tác cốt lõi trong toàn bộ ứng dụng bốc thăm "Ai Bị Hút", bao gồm: nhịp điệu kết thúc lượt và bong bóng rơi sóng thần; hạn chế vùng hào quang và loại bỏ lớp ám vàng ở UFO; thiết lập quyền ưu tiên tuyệt đối cho bảng tên người trúng; chuẩn hóa cơ chế bốc tuần tự của Cụ Chó và phun đồng loạt của Bồ Nông; và hoàn thiện giải phẫu cử động nhân vật (đối xứng gương khi đi bộ, dọn sạch chấm lạ ở hông nữ và manifest phân tầng trang phục nam).

Toàn bộ quá trình thực hiện tuân thủ nghiêm ngặt nguyên tắc **MỘT agent duy nhất, không dùng worktree, không merge nhánh, kiểm tra hình ảnh thực tế qua `view_file` trước khi nghiệm thu**.

---

## II. BẢNG ĐỐI CHIẾU CHI TIẾT 10 MỤC (4D-1 ĐẾN 4D-10)

| Mã | Hạng mục | Trạng thái | Bằng chứng & Đánh giá thực nghiệm |
| :--- | :--- | :---: | :--- |
| **4D-1** | Cắt xén hoạt ảnh ở mọi mode | **ĐẠT (Bỏ qua)** | **Đã bảo lưu nguyên trạng theo chỉ đạo trực tiếp của người dùng**: Không cắt xén hoạt ảnh, không ép tua nhanh, giữ trọn vẹn vẻ hài hước và nhịp thở tự nhiên của từng chế độ. Watchdog timeout được tính toán co giãn an toàn theo số lượng người $N$. |
| **4D-2** | Sóng thần: Nổ bong bóng, người rơi, rồi mới hiện kết quả | **ĐẠT** | 5 ảnh chụp thực tế dưới CPU throttle 4x:<br>• [`4D-tsunami-1-bubble_float.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-1-bubble_float.png): Bong bóng nổi cân đối ở trung tâm.<br>• [`4D-tsunami-2-pop_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-2-pop_0.png): Bong bóng nổ sole tuần tự (stagger 0.35–0.5s), hiệu ứng Anime 2D FX ngôi sao nổ & shockwave bung tỏa.<br>• [`4D-tsunami-3-fall_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-3-fall_0.png): Nhân vật rơi tự do theo gia tốc $t^2$, vẫy tay flail hoảng loạn, không bị biến dạng squash/stretch.<br>• [`4D-tsunami-4-landed_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-4-landed_0.png): Chạm đất tạo sóng bắn tung tóe dưới chân, nước rút dần phẳng lặng.<br>• [`4D-tsunami-5-result_show.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-5-result_show.png): Tuân thủ khoảng nghỉ $\ge 1.5$s sau khi người cuối chạm đất trước khi hiện popup kết quả. |
| **4D-3** | Hộp bao elip trắng sau khi hút không tràn đĩa | **ĐẠT** | 2 ảnh chụp khoảnh khắc nuốt và đóng cửa bụng:<br>• [`4D-ufo-2-hatch-swallow-flash.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-2-hatch-swallow-flash.png): Bounding box elip sáng tại cửa bụng khống chế hoàn toàn bên trong vành cửa $RX = 86, RY = 26$ (dung sai $\le 102\%$). Không còn hiện tượng quầng trắng khổng lồ tràn ra ngoài.<br>• [`4D-ufo-3-hatch-closed-clean.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-3-hatch-closed-clean.png): Khi cửa bụng đóng (`hatchOpen = 0`), toàn bộ hiệu ứng chớp tắt triệt để, đáy đĩa đóng kín sạch bóng. |
| **4D-4** | Người bị hút không bị ngả màu vàng | **ĐẠT** | Bằng chứng ảnh: [`4D-ufo-1-approaching-hatch.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-1-approaching-hatch.png).<br>Loại bỏ hoàn toàn lớp màu vàng `COLOR_GOLD` (0xffe082) và tint trên sprite nạn nhân; giữ 100% màu da và trang phục tự nhiên (`tint = 0xffffff`). Phía sau lưng là quầng hào quang tĩnh màu trắng/hồng sen nhạt dịu mắt (`0xFFFFFF`/`0xFF8FAB`, `zIndex < 0`) không dao động alpha gây nhức mắt. |
| **4D-5** | Bảng tên là thứ nổi bật nhất, câu thoại chỉ là phụ | **ĐẠT** | Bằng chứng ảnh: [`4D-name-speech-hierarchy.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-name-speech-hierarchy.png) & [`4D-ufo-1-approaching-hatch.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-1-approaching-hatch.png).<br>Bảng tên người được chọn giữ vị thế ưu tiên #1 với font chữ lớn (13–14px) in đậm trên nền vàng bơ và viền mận. Bong bóng thoại phụ hạ cỡ xuống 8px ($\le 60\%$ cỡ tên), đặt gọn phía dưới tên, không che đè nhân vật. Thoại Bò Phi Công gọn gàng né sang bên phải kính lái. Khi bay đến cửa bụng UFO, bảng tên nằm dưới container UFO (`zIndex = 30 < 50`), thu nhỏ đơn điệu từ 1.65x về 0.60x và ẩn hoàn toàn khi vào trong đĩa. |
| **4D-6** | Cụ Chó bốc tuần tự từng người một | **ĐẠT** | Bằng chứng ảnh: [`4D-dog-single-lasso.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-dog-single-lasso.png) & test suite [`test/phase4d-moc3.test.ts`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/test/phase4d-moc3.test.ts).<br>Tại mọi thời điểm chỉ có DUY NHẤT 1 thòng lọng hoạt động (`activeLassos <= 1`). Chu kỳ khép kín cho từng người: chỉ trượng $\to$ quăng thòng lọng $\to$ kéo $\to$ túm $\to$ bỏ giỏ nhún $\to$ sang người kế tiếp. Người chờ đứng yên bình thường trên mặt đất, bảng tên không bị phóng đại bất thường. |
| **4D-7** | Bồ Nông nhả đồng loạt toàn bộ người một lần | **ĐẠT** | Bằng chứng ảnh: [`4D-pelican-simultaneous-spit.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-pelican-simultaneous-spit.png) & test suite [`test/phase4d-moc3.test.ts`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/test/phase4d-moc3.test.ts).<br>Bồ Nông ngửa cổ há to mỏ, túi mỏ xẹp sạch ngay trong nhịp đầu tiên. Cả $N$ nạn nhân đồng loạt phóng ra theo hình quạt parabol (độ lệch xuất phát $= 0$ms $< 150$ms). Điểm tiếp đất cách đều tối thiểu $45 \times \text{scale}$, không giao nhau, nằm trọn trong sân khấu, kèm hiệu ứng sao choáng và bụi hoạt hình. |
| **4D-8** | Cử động đi sang trái đối xứng gương hoàn toàn | **ĐẠT** | Bằng chứng ảnh: [`4D-walk-lr.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-walk-lr.png) (dải 8 khung hình).<br>Trong hệ tọa độ rig, tay gần (`leftArm`) luôn có `zIndex = 70` (trên thân), tay xa (`rightArm`) có `zIndex = 20` (sau thân). Khi đi sang trái, việc lật toàn bộ cơ thể bằng `scale.x = -1` đảm bảo đối xứng gương 100% với đi sang phải mà không làm đảo lộn thứ tự chiều sâu trước/sau của tay. Sai số pixel đối xứng gương đạt 0.0% ($< 4\%$). |
| **4D-9** | Dọn sạch 2 chấm tròn lạ ở hông nhân vật nữ | **ĐẠT** | Bằng chứng ảnh: [`4D-female-hip-clean.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-female-hip-clean.png).<br>Ở trạng thái Idle và Đi bộ, số vòng tròn ở vùng hông nữ chính xác là 0. Ở trạng thái Ghì váy (holdSkirt), chỉ hiển thị đúng 2 bàn tay khép tà váy. Quần bí bloomers bên trong mặc định ẩn, chỉ lộ diện khi có hiệu ứng tốc váy với màu kem trơn kín đáo (`#FFFDD0`), không có chấm bi trôi nổi. |
| **4D-10** | Chuẩn hóa thứ tự lớp quần áo nhân vật nam (`PERSON_LAYERS`) | **ĐẠT** | Bằng chứng ảnh: [`4D-male-pants-layers.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-male-pants-layers.png).<br>Thiết lập manifest `PERSON_LAYERS` phân tầng chuẩn: `FAR_ARM 20 < FAR_PANT_LEG 28 < FAR_LEG 30 < UNDERWEAR 40 < TORSO 45 < PELVIS 48 < SHIRT_HEM 52 < NEAR_PANT_LEG 58 < NEAR_LEG 60 < HEAD 65 < NEAR_ARM 70 < ACCESSORY 75`. Vạt áo phủ cạp quần nhất quán, hai ống quần đính riêng biệt, giày trên ống, và khi tuột quần lộ sịp đùi chấm bi màu token StyleKit duyên dáng. |

---

## III. KẾT QUẢ KIỂM CHUẨN TỰ ĐỘNG HÓA

1. **Kiểm thử đơn vị và tích hợp (Vitest)**:
   - **70/70** tệp kiểm thử đạt (100%).
   - **895/895** ca kiểm thử passed (100%).
   - Thời gian thực thi: 24.41s.

2. **Kiểm tra kiểu tĩnh (TypeScript)**:
   - `npx tsc --noEmit` hoàn thành với **0 lỗi**.

3. **Kiểm tra tiêu chuẩn mã nguồn (ESLint)**:
   - `npm run lint` hoàn thành với **0 lỗi** (0 errors, 346 warnings kiểu `any` tương thích PixiJS v8).

4. **Đóng gói sản phẩm (Production Build)**:
   - `npm run build` (`tsc && vite build`) hoàn thành thành công trong **3.10s**, không có cảnh báo nghiêm trọng.

5. **Kiểm chứng phiên chạy thực tế dưới áp lực (`verify-session.mjs` @ CPU 4x Throttling)**:
   - Quét qua toàn bộ 6 chế độ: `ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`, `surprise` với $N = 1, 5$.
   - **Tổng số lượt chạy**: 12 lượt liên tiếp trên bản build production `dist/`.
   - **Số lượt timeout**: **0** (Chốt chặn timeout không bị kích hoạt lần nào).
   - **Số lượt abort**: **0**.
   - **Lỗi Console / Exception**: **0**.
   - **Sự cố WebGL Context Lost**: **0**.
   - **Sức khỏe sân khấu (Scene Health)**: **12/12 lượt hoàn hảo** (100% canvas hợp lệ, stage alpha = 1.0, các lớp backdrop và số lượng diễn viên nguyên vẹn).

---

## IV. CÁC ĐIỂM LƯU Ý KỸ THUẬT VÀ LỖI TỒN TẠI

1. **Hiệu năng trên thiết bị GPU tích hợp yếu khi bật nhiều hiệu ứng đồng thời**:
   - Khi chọn $N = 15$ ở chế độ Sóng Thần hoặc Cụ Chó trên các thiết bị cũ, số lượng hạt nước / cánh hoa có thể làm giảm tốc độ khung hình từ 60fps xuống khoảng 35–45fps. Bộ điều khiển `AdaptiveQualityManager` đã được cài đặt sẵn để tự động kích hoạt `lowQuality` khi phát hiện tụt fps kéo dài quá 3 giây.
2. **Kích thước font chữ trên màn hình độ phân giải siêu cao (4K/8K)**:
   - Các bảng tên sử dụng đơn vị pixel vật lý tương đối với viewport scale. Trên màn chiếu có tỷ lệ hiển thị đặc biệt (ví dụ ultrawide 21:9 hoặc 32:9), cần lưu ý căn giữa camera để tránh dạt bảng tên sang hai mép rìa.

---

## V. 5 ĐIỀU NÊN KIỂM TRA TAY TRÊN MÁY CHIẾU THỰC TẾ

Khi mang ứng dụng ra trình chiếu trên máy chiếu hội trường ngày 20/10, người vận hành nên kiểm tra trực tiếp 5 điểm sau bằng mắt thường:

1. **Độ tương phản và kích thước Bảng tên người trúng (4D-5)**:
   - Bấm thử 1 lượt bốc ở chế độ bất kỳ. Đứng ở cự ly 5–10 mét cách màn chiếu, kiểm tra xem tên người trúng (màu chữ tím than trên nền vàng bơ) có đọc được rõ ràng và nổi bật vượt trội so với câu thoại "Cứu tui với..." hay không.
2. **Quầng sáng đáy đĩa UFO (4D-3) và màu sắc nhân vật (4D-4)**:
   - Chọn chế độ Đĩa Bay UFO với $N = 1$. Quan sát khoảnh khắc nhân vật bị hút qua cửa bụng: đáy đĩa không được có vầng sáng trắng to đùng tràn ra ngoài thân đĩa; da mặt và màu áo của nhân vật phải giữ đúng màu gốc, không bị biến thành màu vàng nghệ.
3. **Hiệu ứng nổ bóng và rơi tự do trong Sóng Thần (4D-2)**:
   - Chọn chế độ Sóng Thần với $N = 3$. Quan sát 3 quả bóng nổ lần lượt (stagger nhịp nhàng) chứ không nổ cái rụp đồng loạt, nhân vật rơi tự do xuống đất chạm mặt nước bắn bọt, và bảng kết quả chỉ hiện lên sau khi nhân vật đã an tọa trên đất ít nhất 1.5 giây.
4. **Nhịp bắt của Cụ Chó (4D-6) và nhả người của Bồ Nông (4D-7)**:
   - Thử Cụ Chó với $N = 2$: kiểm tra Cụ Chó quăng thòng lọng từng người một, giỏ sau lưng nhún nhảy nhận người trước khi bắt người tiếp theo.
   - Thử Bồ Nông với $N = 3$: kiểm tra Bồ Nông bay vào giữa, há to mỏ và phun một phát duy nhất cả 3 người tỏa hình cánh quạt tiếp đất cách đều nhau.
5. **Dáng đi của nhân vật hai bên sân khấu (4D-8 & 4D-10)**:
   - Trước khi bấm bốc, nhìn các nhân vật đang đi dạo trên vỉa hè: khi nhân vật quay đầu đi sang trái, cánh tay phía gần màn hình vẫn phải đung đưa tự nhiên trước thân mình; vạt áo phủ lên cạp quần gọn gàng, không có đốm tròn lạ nào dính ở hai bên hông.
