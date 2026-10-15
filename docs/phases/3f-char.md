Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/character/rig/\* và bộ tư thế, trang debug cho người.



1\. NÉT: mọi bộ phận người vẽ qua StyleKit, đường viền thống nhất (hết nét to nét bé).

2\. QUẦN VÀ VÁY THEO CHÂN: khi chạy chỉ thấy chân cử động còn quần đứng im. Làm ống quần là hai đoạn gắn cứng vào xương chân (xoay theo chân, hơi trễ/giãn ở đầu gối), váy lắc ngược pha và trễ theo nhịp chạy; khi bị nhấc lên chân quần vẫn đạp theo.

3\. HAI TAY LUÔN THẤY RÕ: armsUp và panicRun hiện một tay bị thân che. Đặt hai tay ở hai bên thân trên lớp trước (không bị che), armsUp là hình chữ V giơ cao vẫy mạnh, panicRun hai tay vung loạn nhưng đều nhìn thấy. Pose che (holdSkirt, coverBoxers): 1 tay phía TRƯỚC thân, 1 tay phía SAU thân (z đúng lớp).

4\. TƯ THẾ PHẢI THỰC SỰ CHẠY (hiện holdSkirt, coverBoxers, dangle trông như không có gì): dựng bằng xương (vai/khuỷu/cổ tay) hoặc IK; pose khóa (lock:true) không bị chu kỳ đi ghi đè (nguyên nhân người đứng im khi bị UFO hút nằm ở đây). holdSkirt (nữ): hai tay ghì váy, 1 trước 1 sau, váy vẫn phấp phới; coverBoxers (nam): che quần đùi chấm bi, hơi khom; dangle: bị túm cổ áo, tay buông, chân đung đưa, người đung đưa nhẹ; armsUp và panicRun như trên.

&#x20;  BẰNG CHỨNG: unit test so sánh góc xương của từng pose với trạng thái idle (chênh lệch > ngưỡng), và quay clip ngắn mỗi pose x 3 giới lưu docs/handoff/char-poses/.

5\. Trang debug "Soi nhân vật" (phần người): hiển thị từng pose lặp liên tục, nhãn rõ.



Tiêu chí: xem clip thấy rõ động tác từng pose, hai tay thấy được, quần chuyển động theo chân.

