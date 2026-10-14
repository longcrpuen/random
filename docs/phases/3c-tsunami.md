Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, và gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/tsunami/\*.

Tôi sẽ đính kèm 1 ảnh tham chiếu sóng thần: dùng làm tham chiếu về HÌNH DÁNG và HIỆU ỨNG (đầu sóng cuộn cong lớn, mào bọt trắng, nhiều lớp nước xanh chuyển tông, nét sơn mềm). KHÔNG sao chép thẻ UI kính mờ trong ảnh (DESIGN.md cấm glassmorphism). Màu nước dùng dải aqua/teal pastel đã có hoặc thêm vào tokens (báo qua handoff) để vẫn hợp tông hồng của app.



1\. Làm lại hiệu ứng sóng tạt qua (hiện tại xấu): sóng thật sự cuộn cong như ảnh, nhiều lớp (ít nhất 4-5 lớp: lớp sau mờ, thân sóng gradient, đầu sóng cuộn, mào bọt, bọt bay/hạt nước) với chuyển động riêng từng lớp, hạt bọt và giọt nước văng, texture hạt/nét sơn nhẹ, sóng nâng lên rồi đổ ụp phủ cả màn hình trong \~1.5-2.5s với camera rung và ease có trọng lượng. Đường viền sóng mượt (bezier/mesh), không răng cưa, không gấp khúc.

2\. Dưới nước: tông aqua pastel, caustic nhẹ, bong bóng nhỏ, cá, đồ vật trôi; người không trúng bị cuốn trôi hài hước ra khỏi khung.

3\. BONG BÓNG GIỮ NGƯỜI (đang lỗi: có bong bóng nhưng người không nằm trong): người trúng phải là CON của bong bóng (cùng container): sprite người được thu nhỏ vừa vặn nằm giữa bong bóng, đang lơ lửng/đạp chân/vẫy tay, cùng chuyển động đung đưa với bong bóng; lớp highlight bóng bẩy và viền bong bóng vẽ ĐÈ lên người (người nằm giữa, bên trong); tên hiển thị trên/dưới bong bóng. Nhân vật custom (ảnh bò) cũng nằm trong bong bóng đúng như vậy.

4\. Bong bóng nổ: dùng choreo.ts, nhãn 'pop\_i' cho từng người: tại ĐÚNG khung hình đó bong bóng vỡ thành giọt nước + sparkle, người được nhả ra, âm bubble\_pop, và trạng thái 'người trúng được công bố' phát sự kiện. Không được lệch giữa hình ảnh, âm thanh và popup.

5\. SFX: wave\_warning, wave\_crash, underwater\_loop. Có phiên bản nhẹ cho chế độ "giảm hiệu ứng".



Tiêu chí: sóng nhìn đẹp, có sức nặng, bong bóng rõ ràng chứa người, nổ đồng bộ; N = 1, 2, 5, 15 sắp xếp bóng không đè nhau; >= 55fps.

