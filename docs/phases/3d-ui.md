Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/ui/\*.



1\. POPUP KẾT QUẢ TRÀN: ở chế độ "Máy chiếu" chữ rất to nhưng khung không to theo, bị thanh cuộn ngang/dọc, nút "Tiếp tục/Xuất ảnh/Bốc lại" bị tràn chữ. Làm lại: khung tự co giãn theo nội dung và theo cỡ hiển thị (CSS clamp/container), TUYỆT ĐỐI không có thanh cuộn. Tên người dùng thuật toán fit-text (đo rồi thu cỡ chữ tới khi vừa khung); nhiều người trúng thì lưới tự chia ô, mỗi ô tự fit. Nút nowrap, hiện đủ nhãn, hàng nút tự xuống dòng khi hẹp. Dùng renderPortrait(person) của agent char thay cho ô vàng trống. Popup không đè thanh tiêu đề, tối đa 90vh/90vw.

2\. DROPDOWN "MỖI LƯỢT" LỖI: mở ra không chọn được, và ô to hơn thanh điều khiển. Làm lại component: render qua portal ở body để không bị overflow:hidden của thanh cắt, tự phát hiện va chạm (thanh nằm dưới nên mở lên trên), z-index cao hơn thanh và popup, chọn được bằng chuột, chạm, bàn phím (mũi tên/Enter/Esc), đóng khi bấm ra ngoài. Chiều cao cố định bằng các nút khác trong thanh (khoảng 40px), canh thẳng hàng. Áp dụng cho MỌI dropdown trong app.

3\. KIỂM TRA TRÀN TEXT TOÀN APP: viết window.\_\_overflowAudit() (dev) quét DOM tìm phần tử có scrollWidth > clientWidth, chữ bị cắt, phần tử ra ngoài viewport. Chạy ở 1920x1080, 1366x768, 1280x720, 390x844, zoom 125% và 150%, cỡ popup "máy chiếu", tên dài 25-30 ký tự, tên có nhiều dấu. Sửa mọi chỗ tràn (thanh tiêu đề, chip, drawer, cài đặt, thanh dưới, popup). Thêm test tự động (Playwright hoặc tương đương) chạy audit này.

4\. ẨN UI KHI DIỄN: nghe sự kiện round:start / round:end, tự mờ và ẩn thanh tiêu đề + thanh điều khiển trong lúc mode diễn (để UFO, bồ nông, sóng không bị che), hiện lại sau khi popup đóng. Giữ Space/Esc như đã làm.

5\. HỆ SỐ TRONG DANH SÁCH: mỗi người có ô "Hệ số" nhập 0-10 (bước 0.5, cho phép 0), hệ số 0 hiện huy hiệu "Loại" rõ ràng, thao tác hàng loạt (đặt tất cả = 1). Thêm công tắc "Người hệ số 0 vẫn hiện trong cảnh (không tên)". Khi không còn ai hợp lệ: nút "Bốc!" vô hiệu hóa kèm lời nhắn dễ thương.

6\. Công tắc "câu thoại" trong cài đặt phải gọi đúng cài đặt của agent logic (captionsEnabled).



Tiêu chí: audit tràn sạch ở mọi kích cỡ, popup không có thanh cuộn ở chế độ máy chiếu, dropdown chọn được ở mọi nơi.

