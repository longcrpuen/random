Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/aura-dog/\*.



Việc nhỏ (chỉ kiểm tra và chỉnh): đảm bảo Cụ Chó dùng StyleKit (nét thống nhất), to đúng theo actorScale, mọi đường đi nằm trong stage.bounds, thêm mode.abort() và choreo.step() cho từng bước, camera.focus nhẹ vào người được chỉ theo cameraFocus, pose dangle/armsUp... lấy từ pose khóa của agent char (người bị túm thật sự đung đưa), bắt đúng người/giỏ sau lưng vẫn hoạt động ở khung trình chiếu và các cỡ nhân vật. Chạy 30 lượt liên tiếp không lỗi.

