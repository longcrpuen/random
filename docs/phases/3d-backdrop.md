Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/scene/backdrop/\* (các lớp nền xa/giữa/props). Không đụng mặt đất và đám đông.



MỤC TIÊU: background mang dấu ấn Đại học Kinh tế Quốc dân (NEU, 207 Giải Phóng, Hà Nội) theo phong cách cute vector của app. Ảnh tham chiếu ở assets/reference/neu/ (nha-van-hoa.jpg, toa-a2.jpg, và các ảnh khác nếu có). Hãy mở và nhìn các ảnh rồi cách điệu lại (KHÔNG vẽ đồ lại từng chi tiết như ảnh chụp, KHÔNG sao chép logo/biểu tượng chính thức của trường hay Đoàn/Hội; chữ trên biển chỉ là chữ đơn giản).



1\. NHÀ VĂN HÓA / HỘI TRƯỜNG A: tòa nhà màu vàng với hàng cột lớn ở mặt tiền, bậc thềm phía trước, dây cờ đỏ treo trước mặt, băng rôn. Một mặt tiền nổi bật làm "điểm nhấn" ở một bên cảnh.

2\. TÒA A2: hai khối tháp cao tường kem, mặt kính xanh, tháp cầu thang hình trụ ở một bên, biển chữ "NEU" đơn giản trên đỉnh, phía trước có mảng hồ nước xanh phản chiếu, cây cọ/cây xanh. Đặt phía đối diện hoặc xa hơn để có chiều sâu. Nếu hợp bố cục, thêm một cầu nối nhỏ giữa hai khối (gợi thư viện nối A1-A2).

3\. CHI TIẾT GẮN VỚI NEU (làm nhỏ, dễ thương, nằm đúng lớp parallax): băng rôn/dây cờ "70 NĂM NEU 1956-2026" (đặt chữ này trong một hằng số dễ sửa); biển quán nước "Stanford Phố Vọng" (đùa theo biệt danh của trường); trạm xe buýt có biển "207 Giải Phóng" và một chiếc xe buýt cute chạy ngang thỉnh thoảng; xe đẩy trà đá/bánh mì; vài sinh viên đeo balo làm người qua đường. Chỉ thêm các địa điểm khác (cổng trường, thư viện, căng tin...) khi có ảnh tham chiếu trong thư mục. Cuối việc, liệt kê trong docs/handoff/backdrop.md những chi tiết bạn đã thêm để tôi xác nhận.

4\. KỸ THUẬT: màu lấy từ tokens trong DESIGN.md (vàng nhà văn hóa quy về vàng bơ trong bảng màu, kính xanh quy về aqua trong bảng màu), nét viền mận dày như style guide, chất lượng nét bằng với nhân vật. Mỗi địa danh là một "bộ cảnh" độc lập; thêm cài đặt "Bối cảnh: NEU / Phố chung" (mặc định NEU) để chuyển lại cảnh cũ. Khu đi bộ phía dưới phải còn trống, không che nhân vật. Giữ >= 55fps (dùng spritesheet/cache texture).



Tiêu chí: nhìn lướt là nhận ra NEU (Nhà Văn hóa vàng + tòa A2 kính xanh), vẫn cute đồng bộ với nhân vật, không phản cảm hay như dán ảnh vào.

