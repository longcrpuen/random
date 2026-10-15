Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/ui/\*.



1\. THANH ĐIỀU KHIỂN DƯỚI LÀM LẠI THÀNH MỘT KHỐI DUY NHẤT (hiện rối: nhãn "Mỗi lượt" là một object nằm đè trên thanh rồi mới tới dropdown, chế độ thì 3 object chồng nhau, chữ căn không chuẩn). Một thanh bo tròn duy nhất, cao \~64px ở 1080p, các mục xếp một hàng, cùng chiều cao, canh giữa theo baseline, KHÔNG có object chồng nhau hay nằm ngoài thanh:

&#x20;  \[Bốc! (nút chính, có gợi ý Space)] \[Mỗi lượt: N người ▾] \[Chế độ: Bất ngờ ▾] \[Hồi sinh (n)] \[Còn 20/30 · Vòng 7] \[Danh sách] \[thu gọn]

&#x20;  Nhãn nằm TRONG từng điều khiển, mỗi điều khiển là MỘT dropdown duy nhất (chỉ mục nào cần chọn mới là dropdown); dropdown chế độ liệt kê "Bất ngờ" và từng mode kèm biểu tượng, mode đang tắt hiện "(đang tắt)". Màn hình hẹp (< 900px) gom mục phụ vào menu "⋯", giữ Bốc! + Mỗi lượt + Chế độ. Chạy lại \_\_overflowAudit.

2\. POPUP KẾT QUẢ: TÊN NGƯỜI CHƠI BỊ THIẾU khi trình chiếu cỡ lớn (điều tối kỵ). Cho hộp kết quả to hơn (tối đa 92vw x 88vh) để dành diện tích cho thông tin; N người trúng thì lưới tự chia ô lấp đầy khung; tên dùng fit-text, nhiều dòng nếu cần, cỡ tối thiểu 32px ở 1080p. Thêm LAN CAN: sau khi dựng, tự kiểm (getBoundingClientRect nằm trong viewport, scrollWidth <= clientWidth, mọi tên của chosen có trong DOM); vi phạm thì tự thu cỡ chữ, rồi đổi sang bố cục danh sách, rồi cuối cùng bố cục chỉ-chữ khẩn cấp cho đến khi đạt. Tên cũng luôn hiển thị lại ở dải thông báo phía dưới như dự phòng. Test tự động: N = 1..20, tên 1-40 ký tự, viewport/zoom trong BỘ TEST CHÉO.

3\. Cài đặt (xếp dọc): thêm "Cỡ nhân vật", "Tốc độ máy gắp", "Zoom vào cảnh quan trọng", "Băng rôn tri ân".

4\. P/F11 do agent stage xử lý; UI tự ẩn trong chế độ trình chiếu và tôn trọng vùng an toàn. Mục "Thử nền" nằm trong menu Debug.



Tiêu chí: thanh dưới gọn một khối, chữ thẳng hàng; popup kết quả luôn thấy đủ tên ở mọi cỡ.

