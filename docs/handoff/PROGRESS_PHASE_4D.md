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
- [x] 4D-3 ELIP TRẮNG SAU KHI HÚT QUÁ TO
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-ufo-2-hatch-swallow-flash.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-2-hatch-swallow-flash.png): Hộp bao elip sáng tại cửa bụng nằm gọn gàng bên trong vành cửa đĩa `HATCH_RX = 86`, `HATCH_RY = 26` (sai số bounding box <= 102% vành cửa). Đã xóa sạch lỗi elip trắng khổng lồ tràn ra ngoài vành đĩa che lấp thân đĩa UFO.
    2. [`4D-ufo-3-hatch-closed-clean.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-3-hatch-closed-clean.png): Khi cửa bụng đĩa đóng (`hatchOpen = 0`), toàn bộ hiệu ứng `hatchFlashG` được dọn sạch hoàn toàn (`g.clear()`), mặt dưới đáy đĩa và các cánh cửa iris đóng kín, bóng bẩy và sạch bong không sót bất kỳ pixel trắng nào.
- [x] 4D-4 NGƯỜI BỊ HÚT KHÔNG ĐƯỢC NGẢ MÀU VÀNG
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-ufo-1-approaching-hatch.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-1-approaching-hatch.png): Nhân vật tiếp cận cửa đĩa giữ 100% màu sắc trang phục và làn da tự nhiên nguyên bản (`tint = 0xffffff`), hoàn toàn loại bỏ lớp tint/spotlight vàng đục `COLOR_GOLD` (0xffe082). Phía sau lưng là quầng hào quang tĩnh màu trắng/hồng nhạt dịu mắt (`0xFFFFFF`/`0xFF8FAB`, `zIndex < 0`) làm nổi bật nhân vật mà không biến nhân vật thành màu vàng.
- [x] 4D-5 TÊN LÀ THỨ NỔI BẬT NHẤT, KHÔNG PHẢI THOẠI
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-name-speech-hierarchy.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-name-speech-hierarchy.png): Hệ thống phân cấp thị giác Tên vs Thoại tuân thủ tuyệt đối: Bảng tên chính của người được chọn giữ nguyên tên gốc "Trần Thu Hà", kích thước lớn (13-14px) in đậm nổi bật trên nền vàng bơ và viền cánh sen/mận. Câu thoại phụ "Cứu tui với bà con ơi!" nằm gọn gàng bên dưới có cỡ chữ 8px (<= 60% cỡ tên), không bao giờ đè lên hoặc che lấp tên nhân vật. Thoại của Bò Phi Công nhỏ gọn, dịch sang phải (+125px) cạnh vòm kính, không che khuất cabin hay ăng-ten.
    2. [`4D-ufo-1-approaching-hatch.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-ufo-1-approaching-hatch.png): Trong UFO mode, bảng tên của nhân vật nằm trong `suctionContainer` (dưới thân đĩa UFO `zIndex = 30 < 50`) và thu nhỏ dần từ 1.65x về 0.60x theo độ cao, đồng thời bị mặt nạ `suctionMaskG` cắt ngọt tại miệng cửa bụng, không bao giờ bị nhảy/nổi lên trên nóc đĩa bay.
  - Commit: `feat(4D-moc2): ufo hatch flash constrained, natural victim colors, prominent name and monotonic shrink`

## MỐC 3: CƠ CHẾ CỤ CHÓ VÀ BỒ NÔNG
- [ ] 4D-6 CỤ CHÓ BỐC TỪNG NGƯỜI MỘT (Mỗi người 1 chu kỳ tuần tự: chỉ gậy -> thòng lọng -> kéo -> túm -> giỏ nhún -> sang người kế; tại mọi thời điểm chỉ 1 dây).
- [ ] 4D-7 BỒ NÔNG NHẢ MỘT LẦN TOÀN BỘ (Bay vào giữa ngửa cổ, 1 cú phun mạnh nhả đồng loạt N người tỏa quạt parabol không đè nhau, tiếp đất co gối sao choáng).

## MỐC 4: NHÂN VẬT
- [ ] 4D-8 ĐI SANG TRÁI: LỚP TAY PHẢI ĐẢO CHO ĐÚNG HƯỚNG ĐI (Đối xứng gương hoàn toàn với đi phải, tay gần camera luôn ở trên, tạo dải ảnh 8 khung mở xem).
- [ ] 4D-9 HAI CHẤM TRÒN LẠ Ở VÙNG QUẦN/HÔNG NHÂN VẬT NỮ (Loại bỏ triệt để 2 chấm tròn thừa ở hông nữ lúc idle và đi bộ, ảnh trước/sau mở xem).
- [ ] 4D-10 THỨ TỰ LỚP QUẦN CỦA NHÂN VẬT NAM (Manifest PERSON_LAYERS chuẩn hóa vạt áo phủ cạp quần, 2 ống tách biệt, giày trên ống, đúng cả khi tuột quần lộ sịp chấm bi).
