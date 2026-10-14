Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



Bạn là agent REVIEW ĐỘC LẬP, chưa từng thấy quá trình code. KHÔNG sửa code. Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/handoff/\*. Chạy app, quay clip/chụp ảnh từng mode (UFO, máy gắp, sóng thần, bồ nông, Cụ Chó) với N = 1, 2, 5, 15, có nam/nữ/khác/bò custom, ở 1920x1080, 1366x768, 1280x720, 390x844.

Kiểm tra từng lỗi tôi đã nêu: hệ số 0 (không bao giờ trúng, ẩn khỏi cảnh theo công tắc); không còn nhân vật lạ ở góc (chạy 30 lượt liên tiếp); popup không thanh cuộn ở chế độ máy chiếu, chân dung đúng người; dropdown chọn được và đúng kích thước; không text nào tràn; sóng thần đẹp và bong bóng ôm đúng người liên tục; bồ nông đẹp và ngoạm đúng người; Cụ Chó bắt đúng người, dây và bong bóng đúng người, bỏ vào giỏ sau lưng; UFO: người chui hẳn vào bụng đĩa, nam giơ 2 tay (rồi che quần khi mất quần), nữ ghì váy và không bao giờ mất quần; bảng debug nam/nữ khác nhau; công tắc thoại thực sự tắt mọi thoại; background nhận ra NEU, còn cute; FPS >= 55.

Chạy /impeccable critique + /impeccable audit và taste skill. Ghi docs/review/3d.md: bảng đạt/chưa đạt kèm ảnh/clip, 5 điểm giống slop nhất, danh sách sửa xếp theo ưu tiên.

