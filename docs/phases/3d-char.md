Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/character/\* (kể cả bảng debug nhân vật).



1\. LỖI GIỚI TÍNH: bảng debug đang hiển thị nam và nữ giống hệt nhau, và nhân vật nữ đôi khi có quần/quần đùi chấm bi như nam. Kiểm tra toàn bộ đường đi của person.gender (đã chuẩn hóa 'nam'|'nu'|'khac' theo CONTRACTS.md) vào CharacterBuilder, bảng debug, và các nhánh gag. Quy tắc cứng: chỉ NAM mới có quần dài tách rời và quần đùi chấm bi mỗi người một màu khác nhau; NỮ chỉ có váy (váy tốc lên theo gió, luôn có quần bí/short bên trong, KHÔNG BAO GIỜ bị mất quần/váy để lộ quần đùi chấm bi); KHÁC dùng mũ/khăn/hoodie; CUSTOM (ảnh riêng) chỉ lắc lư, xoay. Bảng debug phải hiển thị đúng 3 giới x mọi trạng thái, thêm nhãn giới tính trên mỗi ô; chụp ảnh chứng minh khác nhau.

2\. POSE API: setPose(person, pose, opts) với pose: walk, panicRun, armsUp (2 tay giơ thẳng lên trời, vẫy), holdSkirt (2 tay ghì váy xuống, váy vẫn phấp phới), coverBoxers (2 tay che phía trước quần đùi, hơi khom), dangle (bị túm cổ áo, chân đung đưa), flail. Chuyển pose phải mượt (blend), khi bay lên chân vẫn đạp. Nhân vật custom dùng biến thể lắc lư tương ứng.

3\. renderPortrait(person, size): vẽ bán thân/đầu của ĐÚNG nhân vật đó (tóc, mặt, áo; hoặc ảnh sticker nếu custom) ra texture/dataURL, để popup kết quả dùng thay cho ô vàng trống hiện tại.

4\. Rà lại: tóc nữ không còn lòi ra như bờm, không hở khe đầu-thân ở mọi tổ hợp (bảng debug).



Tiêu chí: nhìn bảng debug phân biệt rõ nam/nữ/khác; tạo được mọi pose cho cả 3 giới; chân dung đúng người.

