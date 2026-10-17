# TIẾN ĐỘ THỰC HIỆN PHASE 4D (PROGRESS_PHASE_4D.md)

*Đặc tả gốc: `docs/phases/phase_4d_spec_and_prompt.md` | Nhánh: `feature/phase-4b-polish-and-features`*

## BƯỚC 0: Khởi tạo & Kế thừa
- [x] BƯỚC 0: Đọc tài liệu, kiểm tra git, cập nhật STATUS_RESUME.md, xác định giao thoa 4B/4C (ưu tiên 4D > 4C > 4B > 4A > 3i).

## MỐC 1: KẾT THÚC LƯỢT
- [x] 4D-1 CẮT XÉN HOẠT ẢNH Ở MỌI MODE (Bỏ qua theo chỉ đạo của người dùng: khôi phục nguyên trạng codebase trước 4D-1, không can thiệp watchdog/cắt xén hoạt ảnh).
- [x] 4D-2 SÓNG THẦN: BONG BÓNG PHẢI NỔ, NGƯỜI RƠI, RỒI MỚI HIỆN KẾT QUẢ
  - Commit: `feat(4D-2): sequential bubble pop, free-fall landing without distortion and 1.5s delay`
  - Bằng chứng 5 ảnh chụp ở CPU throttle 4x và nhận xét thực tế sau khi xem qua `view_file`:
    1. [`4D-tsunami-1-bubble_float.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-1-bubble_float.png): Bong bóng nổi ổn định ở trung tâm sân khấu, N=2 bố trí dàn đều không đè nhau, nhân vật bên trong hiển thị rõ nét với tư thế swim cân đối 72% đường kính; đám đông không trúng chìm mờ phía dưới nước.
    2. [`4D-tsunami-2-pop_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-2-pop_0.png): Bong bóng thứ nhất (i=0) phát nổ Anime 2D FX ấn tượng (ngôi sao nổ 8 cánh impact frame, 2 vòng shockwave đồng tâm, 18 giọt nước bắn 360 độ), vỏ bóng tắt ngay lập tức; bóng thứ 2 bên cạnh vẫn nguyên vẹn chứng minh nổ tuần tự sole có độ trễ (stagger 0.35s - 0.5s).
    3. [`4D-tsunami-3-fall_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-3-fall_0.png): Nhân vật rơi tự do theo gia tốc trọng trường $t^2$, vẫy tay hoảng loạn flail, giữ tỉ lệ cơ thể chuẩn không bị méo/squash lệch; vòng sóng xung kích mở rộng và tan biến.
    4. [`4D-tsunami-4-landed_0.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-4-landed_0.png): Nhân vật chạm đất an toàn với gợn sóng elip bắn tung tóe dưới chân, mực nước rút dần phẳng lặng, người dân đường phố bắt đầu định hình hạ cánh về vỉa hè.
    5. [`4D-tsunami-5-result_show.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-tsunami-5-result_show.png): Nước rút sạch 100%, đường phố và hiệu ứng khôi phục hoàn hảo, khoảng nghỉ > 1.5s giữa cú nổ cuối và kết quả được tuân thủ nghiêm ngặt, thanh công cụ trở về trạng thái sẵn sàng vòng tiếp.

## MỐC 2: UFO VÀ TÊN NỔI BẬT
- [ ] 4D-3 ELIP TRẮNG SAU KHI HÚT QUÁ TO (Hộp bao elip sáng/trắng ở cửa bụng không vượt quá hộp bao vành cửa HATCH_RX/HATCH_RY, chụp ảnh mở xem).
- [ ] 4D-4 NGƯỜI BỊ HÚT KHÔNG ĐƯỢC NGẢ MÀU VÀNG (Bỏ toàn bộ tint/halo vàng đè lên người, giữ màu tự nhiên, chỉ dùng quầng trắng/hồng nhạt phía sau).
- [ ] 4D-5 TÊN LÀ THỨ NỔI BẬT NHẤT, KHÔNG PHẢI THOẠI (Bảng tên to và ưu tiên số 1; bubble thoại nhỏ hơn <= 0.6 cỡ tên và không che tên/UFO; UFO: tên thu nhỏ dần dưới container UFO khi đến sát cửa bụng).

## MỐC 3: CƠ CHẾ CỤ CHÓ VÀ BỒ NÔNG
- [ ] 4D-6 CỤ CHÓ BỐC TỪNG NGƯỜI MỘT (Mỗi người 1 chu kỳ tuần tự: chỉ gậy -> thòng lọng -> kéo -> túm -> giỏ nhún -> sang người kế; tại mọi thời điểm chỉ 1 dây).
- [ ] 4D-7 BỒ NÔNG NHẢ MỘT LẦN TOÀN BỘ (Bay vào giữa ngửa cổ, 1 cú phun mạnh nhả đồng loạt N người tỏa quạt parabol không đè nhau, tiếp đất co gối sao choáng).

## MỐC 4: NHÂN VẬT
- [ ] 4D-8 ĐI SANG TRÁI: LỚP TAY PHẢI ĐẢO CHO ĐÚNG HƯỚNG ĐI (Đối xứng gương hoàn toàn với đi phải, tay gần camera luôn ở trên, tạo dải ảnh 8 khung mở xem).
- [ ] 4D-9 HAI CHẤM TRÒN LẠ Ở VÙNG QUẦN/HÔNG NHÂN VẬT NỮ (Loại bỏ triệt để 2 chấm tròn thừa ở hông nữ lúc idle và đi bộ, ảnh trước/sau mở xem).
- [ ] 4D-10 THỨ TỰ LỚP QUẦN CỦA NHÂN VẬT NAM (Manifest PERSON_LAYERS chuẩn hóa vạt áo phủ cạp quần, 2 ống tách biệt, giày trên ống, đúng cả khi tuột quần lộ sịp chấm bi).
