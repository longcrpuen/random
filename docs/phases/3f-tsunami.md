Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/tsunami/\*.



1\. KHI NƯỚC BẮT ĐẦU RÚT: thêm hiệu ứng BONG BÓNG VỠ rồi người trong bong bóng RƠI HẲN XUỐNG. Trình tự cho từng người (nhãn pop\_i / fall\_i trong choreo): bong bóng vỡ thành giọt nước + sparkle + tiếng bubble\_pop, người ở trong bị nhả ra RƠI theo trọng lực xuống mặt đất khi nước hạ dần (không dịch chuyển tức thời), bắn nước khi chạm đất, squash \& bounce, choáng váng, vòng sao. Công bố tên NGAY khi người chạm đất (khớp hình, tiếng, popup). N>1: so le theo nhịp.

2\. Các actor còn lại hạ cánh về chỗ cũ khi nước rút, nền và tint trở về, mọi thứ sạch.

3\. Giữ: nước trào từ dưới lên, nền đầy cá, người khác trôi nổi, chỉ chosen trong bong bóng ở phía trước ôm đúng người, nét StyleKit, theo actorScale, stage.bounds, abort().



Tiêu chí: bong bóng vỡ rồi người rơi thật, công bố đúng lúc, N = 1, 2, 5, 15.

