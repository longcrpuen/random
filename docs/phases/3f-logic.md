Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/core/\* (ủy quyền tạm).



1\. CHỐT CHẶN THỜI GIAN: mỗi mode có ngân sách thời gian = nền + theo số người (engine.modeBudget(N)). Quá ngân sách thì Engine gọi mode.abort(reason), ép kết thúc (đưa mọi diễn viên về trạng thái cuối, dọn hiệu ứng nền) rồi vẫn hiện kết quả của chosen đã chốt; ghi log vào overlay debug. Người chơi không bao giờ bị kẹt chờ. Thêm choreo.step(name,{maxMs,onTimeout}) cho các mode dùng cho từng bước.

2\. CÀI ĐẶT MỚI (lưu, áp dụng ngay, nằm trong xuất/nhập): actorScale, clawSpeed, cameraFocus, cùng bật/tắt băng rôn tri ân.

3\. Giữ engine.requestRound() là cổng duy nhất, kiểm lại bug tốc độ tăng dần đã sửa; test 30 lượt (kể cả có chốt chặn kích hoạt cưỡng bức bằng một mode giả bị kẹt) cho thấy thời lượng ổn định và không rò listener/ticker/tween.



Tiêu chí: mode giả bị kẹt vẫn kết thúc đúng ngân sách và hiện kết quả; cài đặt mới hoạt động.

