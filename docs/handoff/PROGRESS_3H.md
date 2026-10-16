# Tiến Độ Triển Khai Phase 3h

Theo dõi tiến độ thực hiện theo `docs/phases/3h.md`.

## MỐC A: SÂN KHẤU VÀ BIÊN
- [ ] A1 Khung phủ kín (Canvas và nền phủ kín 100% khung nhìn, sát mép, không viền, thanh điều khiển nằm đè lên cảnh, resize/fullscreen phản hồi tức thì)
- [ ] A2 Biên bằng vùng nhìn thấy (stage.bounds = đúng vùng nhìn thấy trừ lề an toàn 4-6% W, 6-8% H; mọi diễn viên chỉ sinh ra và di chuyển trong biên)
- [ ] A3 Người trúng luôn nhìn thấy (người trúng ngoài biên đi nhanh vào vùng nhìn thấy; mode dùng stage.visibleRect làm tâm)
- [ ] A4 Gỡ ngay thứ gây lag đã biết (bỏ hoàn toàn hiệu ứng blur/backdrop-filter phía sau popup kết quả; chỉ dùng nền tối mờ phẳng)
- [ ] A5 Test tự động (sân khấu và biên: 1920x1080, 2560x1080, 1366x768, 1280x720, 390x844; zoom 67%, 100%, 125%; vào/ra P và F11)

## MỐC B: CHỌN CHẾ ĐỘ VÀ CÀI ĐẶT
- [ ] B1 Tỉ lệ "Bất ngờ" bị lệch (migrate hệ số mặc định 1, giỏ xáo shuffle bag theo hệ số, test 10.000 lần sai số <= 2%, thêm Thống kê bốc vào Debug)
- [ ] B2 Cài đặt tự thoát (panel giữ nguyên trạng thái mở, cuộn và focus khi đổi tùy chọn; không dựng lại cả panel, kéo slider mượt)
- [ ] B3 Hai dropdown "Mỗi lượt" và "Chế độ" trên thanh dưới (bỏ hộp viền bao ngoài thừa, mỗi dropdown đúng một viên thuốc cùng chiều cao thẳng hàng)

## MỐC C: UFO VÀ QUY TẮC CẤM BÓP MÉO
- [ ] C1 CẤM BÓP MÉO NHÂN VẬT (bỏ squash & stretch/méo lên người ở mọi mode, chỉ scale đều x=y; thay bằng pose/động tác thật; test sample scale x/y và skew)
- [ ] C2 TRÌNH TỰ UFO MỚI (rung loạn và gió mạnh 1.5-2s trước khi hạ; đĩa hạ đung đưa; tia mờ loang lổ nhìn xuyên; ẩn tên người khác và phóng to tên người trúng; sprite bay lên thật; pose đạp chân liên tục; chui bụng có mask; đĩa bay xa rồi mới hiện popup)
- [ ] C3 Bỏ ngay ĐƯỜNG CONG TRẮNG lớn và viền thừa quanh UFO (xóa vệt/đường cong trắng nội suy debug và viền thừa)

## MỐC D: SÓNG THẦN VÀ BỒ NÔNG
- [ ] D1 Sóng thần (người trúng từ vùng nhìn thấy, bong bóng nổi lên xếp đều căn giữa stage.visibleRect, vỡ lần lượt, rơi co gối không méo hình, nước rút hết rồi mới hiện kết quả)
- [ ] D2 Thu nhỏ bồ nông (chỉ còn khoảng 30-35% chiều rộng vùng nhìn thấy, giữ nguyên cơ chế ngoạm, ĩa và mỏ liền khớp)

## MỐC E: NGƯỜI ĐI NGƯỢC VÀ MÀU CÂY
- [ ] E1 Người đi ngược (sửa động tác bước, nghiêng thân cùng chiều vận tốc, tóc/túi bay ra sau; thêm overlay debug mũi tên vận tốc và hướng động tác; test tự động)
- [ ] E2 Đồng bộ màu lá cây (toàn bộ tán lá dùng 1 bảng màu hồng 3 sắc từ token hoặc bạc hà nhạt; thân cây nâu thống nhất; bỏ cây xanh ngọc riêng lẻ và quả đỏ)

## MỐC F: POPUP KẾT QUẢ
- [ ] F1 Popup kết quả cỡ "Vừa" (thẻ xếp DỌC: chân dung trên, tên dưới, không ngắt giữa từ, tối đa 2 dòng, font >= 24px ở 1080p, test N=1..20)
- [ ] F2 Popup kết quả cỡ "Máy chiếu" (thẻ lớn lấp đầy khung cao 80vh, vòng hoa/dây hoa hồng phấn trang trí quanh tên, bỏ dải thừa, vùng nội dung >= 70% diện tích thẻ)
- [ ] F3 Hết lag khi popup hiện (không blur, không filter hoạt hình, hoa tĩnh, fit-text 1 lần, hạ tần số hoặc tạm dừng cảnh nền khi mở popup)

## MỐC G: HIỆU NĂNG
- [ ] G1 Tối ưu hiệu năng (đo Chrome Performance bản production, bake color grade/texture, gộp draw call, pooling, p95 < 16.6ms, ghi bảng docs/handoff/perf.md)

## KẾT THÚC VÀ TÍCH HỢP
- [ ] K1 Chạy kiểm chuẩn toàn bộ và tạo docs/handoff/FINAL_3H.md
- [ ] K2 Tích hợp / merge vào thư mục chính theo quy trình mục "KẾT THÚC VÀ TÍCH HỢP"
