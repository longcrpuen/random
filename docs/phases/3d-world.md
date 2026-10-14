Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/crowd/\* (và logic spawn/đặt nhân vật).



1\. NHÂN VẬT LẠ Ở GÓC: thỉnh thoảng có 1 nhân vật bị kẹt ở góc màn hình kèm bubble "???" (giống bubble của giai đoạn báo hiệu UFO). Tìm NGUYÊN NHÂN GỐC, các giả thuyết cần loại trừ: Person/NameBubble trong pool không được reset sau mode (thoại cũ còn lại), người đã bị loại vẫn được render, vị trí NaN/undefined rơi về (0,0) hoặc kẹt ở biên, người qua đường bị gán bubble, người hệ số 0 bị xử lý sai. Sửa tận gốc, không che bằng cách ẩn.

2\. BẤT BIẾN CẢNH (dev): mỗi frame kiểm tra mọi nhân vật đang render đều tồn tại trong store (còn sống hoặc là người qua đường), vị trí hữu hạn và nằm trong biên thế giới, bubble chỉ chứa tên trừ khi có token "đang nói" từ mode đang hoạt động. Vi phạm thì log kèm id và chụp ảnh, hiện trong overlay debug "Bất thường". Thêm world.resetAll() chạy cuối mỗi lượt, kiểm tra cảnh sạch rồi mới cho phép lượt sau.

3\. Tái hiện bằng script tự động: chạy 30 lượt liên tiếp qua mọi mode, N = 1..15; không còn vi phạm nào.

4\. Tích hợp scenePresence(person) của agent logic: người hệ số 0 bị ẩn hoặc hiện như người qua đường không tên theo công tắc.



Tiêu chí: chạy 30 lượt liên tiếp không còn nhân vật ma, không vi phạm bất biến.

