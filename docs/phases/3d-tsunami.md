Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/tsunami/\*. ĐƯỢC PHÉP làm lại toàn bộ mode (đập đi xây lại).



Hiện trạng tệ: sóng là một mảng đa giác xanh cạnh thẳng + vài nét trắng, không có hình dạng sóng. Bong bóng thì xuất hiện rỗng rồi người mới hiện ra.



BƯỚC 1 - Thử nghiệm 2 hướng trong một trang sandbox riêng (sandbox/tsunami.html), mỗi hướng một cảnh:

&#x20;  A) "Sóng cuộn khắc gỗ cute": một con sóng khổng lồ dựng lên cao \~70% màn hình từ một phía, đầu sóng cuộn cong có các "ngón bọt" như móng vuốt, nhiều lớp (lớp sau mờ, thân sóng gradient aqua/teal pastel, đầu sóng cuộn, mào bọt kem, hạt nước bắn), đường viền mềm mại bằng bezier, texture hạt/nét sơn rất nhẹ phủ lên; sóng dựng lên rồi đổ ụp quét qua màn hình có camera rung, giọt nước văng, bọt tung tóe.

&#x20;  B) "Nước dâng": mặt nước dâng từ dưới lên với 3-4 lớp sóng lượn (tổng các sóng sin) có viền bọt, hạt nước bắn lên ở đỉnh, đồ vật bắt đầu nổi, kết thúc bằng một đợt sóng lớn quét ngang.

&#x20;  Ảnh tham chiếu sóng (đầu sóng cuộn lớn, mào bọt trắng, nhiều tông xanh, nét sơn mềm) do tôi đính kèm: lấy HÌNH DÁNG và HIỆU ỨNG, KHÔNG sao chép thẻ UI kính mờ trong ảnh (DESIGN.md cấm glassmorphism). Cấm tuyệt đối: đa giác cạnh thẳng, màu phẳng không tầng lớp.

&#x20;  Chụp ảnh/quay clip từng hướng, tự phê bình bằng impeccable + taste, CHỌN một hướng (hoặc lai) và ghi lý do vào docs/handoff/tsunami.md. Giữ hướng còn lại làm tùy chọn "Kiểu sóng" trong cài đặt (báo qua handoff).



BƯỚC 2 - Làm mode hoàn chỉnh:

&#x20;  - Báo hiệu: nước rút, chim tản, trời đổi màu, còi dễ thương. Sóng dựng/đổ. Dưới nước: aqua pastel hợp tông hồng của app, caustic nhẹ, bong bóng nhỏ, cá, đồ vật trôi. Người không trúng bị cuốn trôi hài hước ra khỏi khung.

&#x20;  - BONG BÓNG ÔM ĐÚNG NGƯỜI (liên tục, không dịch chuyển): khi sóng chạm, người trúng bị cuốn xoay tròn NGAY TẠI vị trí của họ; bong bóng phình ra từ chính người đó (scale từ 0 quanh nhân vật, đàn hồi), nhân vật chính là CON của bong bóng (reparent giữ nguyên world transform), thu nhỏ vừa vặn ở giữa, vẫn vùng vẫy; highlight và viền vẽ ĐÈ lên người. Sau đó bong bóng nổi lên và tản ra vị trí đẹp (không đè nhau). Không bao giờ có bong bóng rỗng, không bao giờ tạo người "từ hư không". Chỉ chosen mới có bong bóng; nhân vật custom cũng vậy.

&#x20;  - Bong bóng nổ: mỗi người một nhãn pop\_i trong choreo.ts; đúng khung hình đó bong bóng vỡ thành giọt nước + sparkle, người được nhả ra, bubble\_pop, sự kiện công bố tên. Thoại chỉ hiện nếu captionsEnabled().

&#x20;  - Phiên bản nhẹ cho "giảm hiệu ứng". >= 55fps.

&#x20;  - Dev assertion: người trong bong bóng chính là chosen.



Tiêu chí: sóng nhìn đẹp và có sức nặng, bong bóng ôm đúng người từ đầu tới cuối, nổ đồng bộ, N = 1, 2, 5, 15.

