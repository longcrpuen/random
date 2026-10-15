Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Mọi hình vẽ phải đi qua StyleKit (src/world/style/stylekit.ts), mọi chuỗi hoạt ảnh qua src/core/choreo.ts, thoại qua speech API, tác động lên cảnh qua world.actors/backdrop/stage. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/claw/\*.



1\. Làm chậm máy gắp: đọc cài đặt clawSpeed (Chậm 0.6 mặc định / Vừa 0.85 / Nhanh 1.1) áp vào mọi thời lượng/vận tốc của càng; chậm mà vẫn kịch tính, không nhàm.

2\. Dây cáp vẫn tính từ vị trí càng mỗi frame, mọi bước qua choreo, SFX theo nhịp mới. Ngân sách thời gian của mode theo clawSpeed.

3\. Giữ nhiều càng độc lập, tác động mọi diễn viên, hiệu ứng nền, speech, StyleKit, stage.bounds, actorScale, abort().



Tiêu chí: gắp chậm rõ rệt, mọi chuỗi còn khớp, N = 1, 2, 3, 5, 15.

