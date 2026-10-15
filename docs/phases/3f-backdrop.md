Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/scene/backdrop/\*, src/world/props/\*.



1\. TÒA A2 LỖI LAYER: sửa thứ tự lớp (khối tháp, tháp trụ, mặt kính, bậc, hồ nước + phản chiếu, cây, biển "NEU"). Định nghĩa thứ tự lớp từ dưới lên trong một manifest, thêm chế độ debug "xem lớp" để kiểm tra.

2\. CHỮ LỆCH: chữ trên ghế đá, xe bán đồ ăn dạo ("BÁNH MÌ QUE"), biển quán... đang căn chỉnh sai. Làm text auto-fit: đo chữ rồi co để vừa khung biển, căn giữa theo neo của biển, không bao giờ tràn; test tiếng Việt có dấu ở nhiều tỷ lệ.

3\. ĐỒNG BỘ NGÔN NGỮ THIẾT KẾ: vẽ lại xe đẩy, ghế đá, trạm xe buýt, xe buýt, cột đèn, thùng rác, cửa hàng... qua StyleKit (hết nét to nét bé), cùng tỷ lệ cute với nhân vật. Thêm tông hồng ấm tinh tế phủ lên cả cảnh (color grade nhẹ) nhưng giữ nhận dạng các địa danh (vàng Nhà Văn hóa, kính xanh A2). Tạo trang "Kiểm tra phong cách" hiển thị mọi tài sản cạnh nhau cùng tỷ lệ.

4\. TRI ÂN PHỤ NỮ + CÂY CỐI: thêm hàng cây cao dọc vỉa hè và ở các góc tiền cảnh (không che nhân vật), cây hoa giấy/hoa anh đào hồng phấn, bồn hoa, chậu hoa, bó hoa hồng trên xe đẩy, vài trái tim nhỏ; băng rôn tùy chọn "Chúc mừng 20/10" (hằng số TRIBUTE\_TEXT, bật/tắt trong cài đặt qua handoff). Cây lay theo gió khi có hiệu ứng wind.

5\. NỀN MỞ RỘNG ĐƯỢC cho khung siêu rộng đến 21:9 (bầu trời, mặt đất, nhà lặp thưa), phối hợp agent stage.

6\. PANEL "THỬ NỀN" (chế độ thử hiệu ứng nền): ẩn mặc định, mở bằng Ctrl+Shift+B hoặc trong menu Debug, nhỏ gọn (rộng tối đa 240px, thu gọn được).



Tiêu chí: A2 đúng lớp, mọi chữ căn chuẩn, cảnh đồng bộ nét, đáng yêu và hợp tri ân phụ nữ, panel thử nền không còn che màn hình.

