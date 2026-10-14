Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh có kèm âm thanh/trạng thái, gọi SFX qua src/audio/api.ts. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/aura-dog/\*.



Lỗi hiện tại: Cụ Chó bốc "ngáo": dây và bong bóng gắn nhầm người, không túm đúng người trúng, và không có cảnh lôi người vào giỏ.



1\. KHÓA MỤC TIÊU THEO ID: với mỗi người trong chosen (theo personId), Cụ Chó lần lượt đi/lơ lửng tới sát người đó, dùng gậy chỉ vào đúng người (người đó phát sáng, bubble tên đánh dấu đúng người này). Dev assertion bằng assertTargetIsChosen; thêm test: tập người bị bắt = tập chosen, đúng thứ tự.

2\. THÒNG LỌNG: Cụ quăng thòng lọng từ đầu gậy, móc đúng người đó (đầu dây bám vào điểm cổ áo của người theo từng frame, độ dài dây tính theo khoảng cách thực mỗi frame, KHÔNG tween rời), người bị giật nhẹ, vùng vẫy, rồi dây kéo người về sát Cụ.

3\. TÚM VÀ BỎ VÀO GIỎ: Cụ dùng tay/chân túm cổ áo (pose dangle), nhấc bổng, quay người quăng ra sau BỎ VÀO GIỎ TRE ĐEO LƯNG (gùi). Giỏ nằm SAU LƯNG đúng layer (thuộc nhóm lớp phía sau thân, bám lưng, không đè mặt/thân, kiểm tra cả khi Cụ quay ngang), giỏ phồng/rung mỗi lần có người, thấy đầu người thò ra rồi chìm xuống; bubble tên đi theo người vào giỏ. Cuối cùng giỏ đậy nắp hoặc thít dây miệng giỏ, hoạt ảnh đậy/thít khớp với giỏ. N>1: lần lượt, mỗi người một chu kỳ: chỉ - quăng dây - kéo - túm - bỏ giỏ.

4\. Aura: giữ vầng sáng, tia xoay, hạt lấp lánh nhưng KHÔNG che khuất người được chỉ định và không đè lên giỏ/Cụ sai layer. Cụ cao khoảng 40-50% chiều cao màn hình. Nón lá + gậy (hằng số dễ đổi kiểu nón).

5\. Đồng bộ: toàn bộ chuỗi (chỉ, quăng, kéo, túm, bỏ giỏ, đậy giỏ) đi qua choreo.ts với nhãn, SFX dog\_aura/dog\_tap/sack\_pull trùng khung hình, thoại chỉ hiện khi captionsEnabled().

6\. Hoạt động với nhân vật custom (bò), nam/nữ/khác, N = 1, 2, 5, 15.



Tiêu chí: người bị bắt đúng là người được chỉ, dây và bong bóng đúng người, thấy rõ cảnh bỏ vào giỏ sau lưng.

