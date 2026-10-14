Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/pelican/\*, src/modes/aura-dog/\*.

Hai nhân vật này là THIẾT KẾ GỐC theo style guide của app. Tuyệt đối KHÔNG dùng hoặc mô phỏng nhân vật/asset của game nào khác (kể cả Goose Goose Duck). Hướng thiết kế: hình khối tròn mập, silhouette dễ đọc từ xa, nét viền mận dày, mắt to biểu cảm hài, 1 tông bóng đổ mềm, màu từ tokens.



1\. Phóng to cả hai: bồ nông sải cánh khoảng 50-60% chiều rộng màn hình; Cụ Chó cao khoảng 40-50% chiều cao màn hình, aura (vầng sáng, tia sáng xoay, hạt lấp lánh) phủ rộng tương ứng. Thiết kế lại cho có cá tính hơn (tư thế, biểu cảm, phụ kiện: Cụ Chó nón lá + gậy; để hằng số dễ đổi kiểu nón).

2\. Cụ Chó: cái bao/ba lô nằm SAU LƯNG (layer đúng: bao thuộc nhóm phía sau thân, bám vào lưng, không đè lên mặt hay thân; kiểm tra cả khi cụ quay ngang). Bắt người: cụ TÚM LẤY người (chó dùng tay/chân túm cổ áo hoặc gậy móc lấy, nhấc bổng, người vùng vẫy), rồi vung ra sau BỎ VÀO BAO; bao phồng lên mỗi lần có người vào, rung nhẹ, tiếng sack. Cuối cùng cụ kéo dây rút bao: hoạt ảnh dây rút và bao thu miệng phải khớp với nhau (độ dài dây tính từ vị trí tay/bao mỗi frame, không tween rời). N>1: lần lượt từng người, mỗi người một chu kỳ túm - nhấc - bỏ.

3\. Bồ nông: bay vào đủ to, sà xuống, ngoạm người trúng vào bọc mỏ (thấy hình người bên trong, bubble tên), bọc phồng dần theo số người, vỗ cánh bay vào giữa, há mỏ nhả ra. Cũng phải đồng bộ (mỏ đóng - người biến mất khỏi mặt đất - bọc phồng cùng một nhãn).

4\. Mọi chuỗi qua choreo.ts, SFX qua api: pelican\_swoop, pelican\_gulp, dog\_aura, dog\_tap, sack\_pull, result\_pop. Nhân vật custom (bò) túm/ngoạm được như người thường.



Tiêu chí: hai nhân vật to, rõ cá tính, bao chó ở sau lưng đúng layer, dây kéo và bao đồng bộ, N = 1, 2, 5, 15 chạy mượt.

