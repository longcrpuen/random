Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/stage/\* (camera, resize, fullscreen, biên thế giới).



1\. SÂN KHẤU CỐ ĐỊNH: kích thước logic 1920x1080, co theo khung nhìn kiểu "contain". Phần nền được phép kéo dài sang hai bên tối đa đến tỷ lệ 21:9 (agent backdrop cung cấp phần nền mở rộng được); vượt quá thì viền (pillarbox/letterbox) bằng khung màu hồng của app, KHÔNG viền đen.

2\. BIÊN THẾ GIỚI: lỗi hiện tại: khi thu nhỏ trình duyệt thấy nền rộng kinh khủng và có người ở xa tít. Mọi diễn viên (người, NPC, thú, props động) chỉ được tồn tại và di chuyển trong stage.bounds; cung cấp stage.bounds, stage.clamp(point). Kiểm tra spawn/di chuyển/mode bay đều tôn trọng (báo các chỗ vi phạm vào handoff cho agent chủ sở hữu).

3\. CHẾ ĐỘ TRÌNH CHIẾU (phím P và F11, kể cả Fullscreen API): lỗi hiện tại nền không hiển thị hết, bị thiếu. Xử lý resize, fullscreenchange, đổi devicePixelRatio, zoom trình duyệt; bố cục lại canvas, nền, vùng an toàn UI ngay lập tức, không cần tải lại (ResizeObserver, debounce \~50ms). Nền luôn phủ kín khung nhìn, không còn mảng thiếu.

4\. CỠ NHÂN VẬT (actorScale): Vừa 1.0 / Lớn 1.35 / Rất lớn 1.7, mặc định Lớn, để khi chiếu nhìn rõ tiểu tiết (che quần, bay quần...). Áp dụng ở tầng hiển thị (không sửa từng file): khoảng cách, kích thước bubble, mật độ người tự thích nghi, nhìn ít người hơn nhưng to hơn.

5\. CAMERA: camera.focus(actors,{zoom,duration,ease}) đẩy sát nhẹ vào nhóm người, camera.reset(); không bao giờ lộ phần nằm ngoài nền; theo cài đặt cameraFocus.

6\. Test: các khung nhìn và mức zoom trong BỘ TEST CHÉO; chụp ảnh so sánh chứng minh nền không thiếu; khẳng định vị trí mọi diễn viên nằm trong biên qua 30 lượt.



Tiêu chí: zoom out hay F11 đều thấy nền đầy đủ, không người ở xa, nhân vật to rõ.

