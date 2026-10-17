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
- [x] 4D-6 CỤ CHÓ BỐC TỪNG NGƯỜI MỘT (Mỗi người 1 chu kỳ tuần tự: chỉ gậy -> thòng lọng -> kéo -> túm -> giỏ nhún -> sang người kế; tại mọi thời điểm chỉ 1 dây).
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-dog-single-lasso.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-dog-single-lasso.png): Cụ Chó ngự trên mây với đạo bào, nón lá, gậy trúc và giỏ tre sau lưng. Tại mọi thời điểm chỉ duy nhất 1 thòng lọng phát sáng (viền mận #6B3A5B, lõi hồng #FF8FAB và vàng bơ #FFE082) vươn từ đầu trượng tới cổ áo mục tiêu 0 đang nâng bổng trên đài sen hoa đào. Bảng tên của mục tiêu 0 phóng to nổi bật nhất 1.65x. Trong khi đó, người chờ (mục tiêu 1) đứng yên bình thường trên đất, bảng tên 1.0x vừa vặn và tuyệt đối không có dây thòng lọng nào móc vào.
- [x] 4D-7 BỒ NÔNG NHẢ MỘT LẦN TOÀN BỘ (Bay vào giữa ngửa cổ, 1 cú phun mạnh nhả đồng loạt N người tỏa quạt parabol không đè nhau, tiếp đất co gối sao choáng).
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-pelican-simultaneous-spit.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-pelican-simultaneous-spit.png): Bồ Nông đứng tại trung tâm sân khấu, ngửa cổ há mỏ to (`beakOpenRatio = 1.0`, góc nghiêng 0.35 rad), túi mỏ xẹp sạch hoàn toàn (`pouchLevel = 0`) ngay trong nhịp phun đầu tiên. Tất cả 4 nạn nhân đồng loạt bay trên không trung theo các cung parabol tỏa hình quạt khác nhau (chênh lệch thời điểm bắt đầu bay = 0ms < 150ms; các điểm đáp x = 380, 680, 1240, 1540 cách đều không giao nhau, nằm gọn trong stage.bounds). Nhân vật flail xoay tít trên không giữ nguyên tỷ lệ không bị méo hình; tại miệng mỏ bung khói sao hoạt hình và giọt nước bọt sinh động.
  - Test tự động: bộ test `test/phase4d-moc3.test.ts` (6 tests) cùng toàn bộ `test/aura-dog.test.ts` (25 tests) và `test/pelican.test.ts` (22 tests) đều xanh 100%, xác nhận bất biến dây thòng lọng <= 1, thứ tự bốc FIFO, nhả người đồng loạt < 150ms và destX cách nhau >= 45px.
  - Commit: `feat(4D-moc3): aura dog sequential single-lasso capture and pelican simultaneous spit`

## MỐC 4: NHÂN VẬT
- [x] 4D-8 ĐI SANG TRÁI: LỚP TAY PHẢI ĐẢO CHO ĐÚNG HƯỚNG ĐI (Đối xứng gương hoàn toàn với đi phải, tay gần camera luôn ở trên, tạo dải ảnh 8 khung mở xem).
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-walk-lr.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-walk-lr.png): Dải ảnh 8 khung (4 khung Nữ váy, 4 khung Nam quần) thể hiện 2 pha bước chân khi Đi Phải và Đi Trái. Khi đi sang phải, tay gần (`leftArm`, zIndex = 70) nằm trước thân và váy/quần; tay xa (`rightArm`, zIndex = 20) nằm sau lưng. Khi đi sang trái, `scale.x = -1` lật gương tự nhiên toàn bộ hình học mà không tráo đổi zIndex một cách sai lệch, giữ cho tay hướng về phía người xem luôn ở phía trước. Đo đạc sai số đối xứng gương qua ma trận pixel đạt 0.0% (hoàn toàn đối xứng gương, thỏa mãn < 4% dung sai đặc tả).
- [x] 4D-9 HAI CHẤM TRÒN LẠ Ở VÙNG QUẦN/HÔNG NHÂN VẬT NỮ (Loại bỏ triệt để 2 chấm tròn thừa ở hông nữ lúc idle và đi bộ, ảnh trước/sau mở xem).
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-female-hip-clean.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-female-hip-clean.png): Cận cảnh 4x vùng hông nhân vật nữ trong 4 trạng thái:
       - 1. Idle (Đứng nghỉ): Hai tay buông xuôi sát thân, vùng hông sạch hoàn toàn, đúng 0 hình tròn lạ.
       - 2. Walk (Đi bộ): Hai tay đung đưa tự nhiên nhịp nhàng, 0 hình tròn lạ xuất hiện ở vùng hông.
       - 3. Ghì váy (Hold Skirt): Đúng 2 bàn tay đặt lên che giữ váy, không có bất kỳ chấm tròn trôi nổi nào.
       - 4. Tốc váy (Bloomers lộ diện): Quần bí bloomers màu kem trơn (`#FFFDD0`) che chắn kín đáo, không có chấm bi hay vòng tròn lạ, đảm bảo tính thẩm mỹ thanh lịch và dễ thương.
- [x] 4D-10 THỨ TỰ LỚP QUẦN CỦA NHÂN VẬT NAM (Manifest PERSON_LAYERS chuẩn hóa vạt áo phủ cạp quần, 2 ống tách biệt, giày trên ống, đúng cả khi tuột quần lộ sịp chấm bi).
  - Bằng chứng ảnh và nhận xét thực tế sau khi mở xem qua `view_file`:
    1. [`4D-male-pants-layers.png`](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/evidence/4D-male-pants-layers.png): Cận cảnh 4x thứ tự phân lớp trang phục nhân vật nam trong 4 trạng thái:
       - 1. Idle: Vạt áo (`shirtHemContainer`, zIndex 52) phủ tự nhiên lên cạp quần (zIndex 48), 2 ống quần tách biệt đính trực tiếp vào gốc thân y = 18, giày nằm trên ống quần.
       - 2. Đi bộ sang phải: Ống chân gần (`nearPantLeg`, zIndex 58) vung về phía trước đè lên vạt áo (52); ống chân xa (`farPantLeg`, zIndex 28) lùi về sau ẩn dưới thân (45), tạo cảm giác 2.5D có chiều sâu rõ rệt.
       - 3. Đi bộ sang trái: Đối xứng gương 100% với đi phải, ống chân gần và tay gần luôn nổi lên phía trước.
       - 4. Tuột quần: Gag tuột quần ẩn toàn bộ 2 ống quần và vạt áo, hiển thị quần boxer sịp đùi chấm bi màu token (`#FF6B8B`), giữ nguyên sự hài hước dí dỏm chuẩn phong cách StyleKit.
  - Commit: `feat(4D-moc4): walk mirror symmetry, clean female hip, and person layers manifest`

