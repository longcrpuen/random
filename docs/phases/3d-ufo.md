Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/ufo/\*.



1\. CHUI VÀO BỤNG ĐĨA: hiện người bị hút bay lên trời rồi biến mất, sai. Phải: UFO nằm ở vị trí mà bụng đĩa nhìn thấy rõ trong khung hình (đáy đĩa cách mép trên màn hình đủ xa; thanh UI đã được agent ui tự ẩn khi diễn), cung cấp ufo.hatchPoint(). Người trúng bay theo đường cong mượt hội tụ về hatchPoint, đến nơi thì cửa bụng đĩa mở (đèn chớp), nhân vật bị MASK cắt theo mép bụng đĩa và chui vào từng chút một (xoay/thu nhỏ nhẹ cho vừa), đĩa nhún một cái và chớp sáng. TUYỆT ĐỐI không để nhân vật bay khỏi mép màn hình hay mờ dần giữa không trung. N>1: lần lượt theo nhịp, mỗi lần một cú nhún.

2\. KHI ĐANG BAY LÊN, NHÂN VẬT VẪN "SỐNG": dùng Pose API của agent char. Nam: setPose armsUp (giơ 2 tay lên trời vẫy, chân đạp); khi quần dài bị gió giật bay mất giữa chừng thì đổi sang coverBoxers (2 tay che quần đùi chấm bi, vừa đạp chân). Nữ: setPose holdSkirt (2 tay ghì váy, váy phấp phới/tốc lên, chân đạp), KHÔNG BAO GIỜ mất quần. Khác: flail với mũ/khăn bay. Custom (ảnh riêng): lắc lư. Người không trúng tiếp tục hoảng loạn chạy rồi dần bình tĩnh.

3\. Thoại hoảng loạn/"???" chỉ hiện khi captionsEnabled(); lấy qua getPanicLine().

4\. Giữ đường hút cong, tia thẳng đứng co giãn, SFX theo các phase trước; dùng choreo.ts để tiếng, hình và trạng thái khớp khung hình.

5\. Dev assertion: người đi vào cửa đĩa chính là chosen (assertTargetIsChosen).



Tiêu chí: N = 1, 2, 5, 15, ở nam/nữ/khác/custom đều thấy người chui hẳn vào bụng đĩa; tư thế đúng giới; không còn người biến mất giữa không trung.

