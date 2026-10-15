Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/ui/\*.



1\. CÀI ĐẶT DẠNG DỌC: bỏ dropdown trong panel Cài đặt (giữ dropdown "Mỗi lượt" ở màn hình chính vì đã ổn). Thay bằng danh sách lựa chọn xếp DỌC, mỗi lựa chọn một hàng nhìn thấy hết (radio-card hoặc segmented dọc, đánh dấu rõ hàng đang chọn), nhãn đặt trên điều khiển, nhóm theo mục có tiêu đề. Layout cả panel xếp dọc, dễ nhìn trên cả máy chiếu lẫn điện thoại, không thanh cuộn ngang, không text tràn (chạy lại \_\_overflowAudit).

2\. HỆ SỐ CHẾ ĐỘ TRONG CÀI ĐẶT: mỗi chế độ bốc (UFO, máy gắp, sóng thần, bồ nông, Cụ Chó...) một hàng có thanh trượt/ô số 0-10 (bước 0.5); hệ số 0 hiển thị nhãn "Tắt" nổi bật (xám hóa hàng). Khi tất cả bằng 0 thì thông báo thân thiện; nút "Bốc!" vô hiệu kèm lời nhắn. Trong danh sách chọn mode thủ công, mode đang tắt hiện "(đang tắt)" và không chọn được. Hệ số từng người chuyển vào mục "Nâng cao" thu gọn, mặc định ẩn.

3\. NÚT BỐC DƯỚI: sửa lỗi bấm "Bốc!" ở thanh dưới sau khi đã bốc mà popup không tắt. Mọi nút/phím (Space, nút Bốc dưới, Bốc tiếp ở popup, Enter nếu có) đều gọi engine.requestRound() duy nhất của agent logic, popup tự đóng, bấm đúp không gây hai lượt. Viết test UI cho từng cách kích hoạt.

4\. LỖI TỐC ĐỘ TĂNG: cùng điều tra phía UI: phím tắt, mục menu Debug, nút nào có thể đổi tốc độ hoặc thêm bộ lắng nghe mỗi lần bấm; thêm chỉ báo "Tốc độ: 1x" trong Debug và nút đặt lại về 1x. Ghi kết quả vào docs/handoff/ui.md.

5\. XUẤT/NHẬP: nút "Sao lưu danh sách (xuất file)" và "Khôi phục (nhập file)" trong Cài đặt, gọi API của agent logic.



Tiêu chí: Cài đặt đọc dễ, hệ số 0 rõ là "Tắt", bấm Bốc từ đâu cũng đóng popup đúng, audit tràn sạch.

