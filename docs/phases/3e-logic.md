Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/core/\* (ủy quyền tạm).



1\. HỆ SỐ CHẾ ĐỘ: modeWeights: Record<modeId, number> với số >= 0 (khoảng 0-10, bước 0.5). Khi chọn "Bất ngờ": chọn mode theo trọng số; mode có hệ số 0 TUYỆT ĐỐI không bao giờ được chọn; quy tắc "không lặp liền mode" vẫn đúng nhưng chỉ khi còn >= 2 mode hệ số > 0. Nếu tất cả bằng 0, Engine trả trạng thái NO\_MODE\_ENABLED để UI báo. Khi người dùng tự chọn một mode cụ thể mà hệ số đang là 0, mode đó hiện "đang tắt" và không chọn được. Test: mode hệ số 0 không bao giờ trúng sau 100.000 lần chọn; tỉ lệ theo trọng số đúng xấp xỉ. Hệ số từng người (đã có) giữ nguyên logic nhưng gắn cờ "nâng cao".

2\. CỔNG BẮT ĐẦU LƯỢT DUY NHẤT: engine.requestRound(): (a) phát sự kiện đóng popup kết quả hiện tại nếu có, (b) chặn bấm trùng/đang chạy (re-entrancy guard, không cho hai lượt chạy chồng), (c) chốt chosen, chọn mode, chạy. Mọi nút/phím gọi hàm này. (Lỗi hiện tại: bấm nút "Bốc!" ở thanh dưới sau khi đã bốc thì popup người trúng KHÔNG tắt, khác với Space hay "Bốc tiếp".)

3\. LỖI TỐC ĐỘ BỐC TĂNG DẦN (chưa rõ do nút nào): điều tra phía core: choreo.timeScale/ticker/tween bị chồng, bộ lắng nghe sự kiện bị đăng ký thêm mỗi lượt không gỡ (khiến nhiều bản cùng chạy), timeScale bị đổi bởi chế độ tự giảm hiệu ứng hoặc mục debug. Chỉ để MỘT timeScale (mặc định 1), thêm engine.metrics (số ticker/tween/listener đang hoạt động) hiển thị trong debug, mỗi mode cleanup phải đưa metrics về mức ban đầu. Test: 30 lượt liên tiếp, thời lượng mỗi lượt ổn định (sai số < 10%) và metrics không tăng. Ghi nguyên nhân tìm được vào docs/handoff/logic.md (agent ui cùng điều tra phía UI/phím tắt).

4\. XUẤT/NHẬP DỮ LIỆU: xuất toàn bộ danh sách, giới tính, ảnh riêng (base64), cài đặt, hệ số ra một file JSON; nhập lại từ file (kiểm tra định dạng, hỏi trước khi ghi đè). Cung cấp API cho agent ui.



Tiêu chí: test xanh, 30 lượt không tăng tốc, bấm từ nút nào cũng bắt đầu lượt mới đúng.

