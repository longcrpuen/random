Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/aura-dog/\*.



1\. Rà lại mọi yêu cầu Phase 3d đã giao cho Cụ Chó (khóa mục tiêu theo personId, thòng lọng móc đúng người, kéo về, túm cổ áo bằng pose dangle, bỏ vào giỏ tre đeo lưng đúng layer, đậy/thít giỏ khớp) và sửa những phần chưa đạt; chụp ảnh chứng minh từng bước.

2\. LỖI THOẠI: câu thoại của Cụ Chó bị bubble giữ lại ('Aura đỉnh nóc kịch trần!', 'Bái kiến tiền bối!'...) và bị bộ kiểm tra bắt. Chuyển TOÀN BỘ thoại sang speech.say(personId, text, {owner:'aura-dog', ttl}); không tự set bubble.text. Kết thúc mode thì thoại sạch.

3\. TÁC ĐỘNG LÊN TẤT CẢ DIỄN VIÊN: aura làm NPC, thú, props lơ lửng/quỳ/phát sáng nhẹ (applyEffect highlight/lift nhẹ/freeze), chỉ người được chỉ định mới bị bắt.

4\. HIỆU ỨNG NỀN: backdrop.setEffect dim cảnh tối đi, tint vàng ấm/ tím, lightRays xoay từ Cụ, glow viền các tòa nhà, hạt lấp lánh/cánh hoa bay; phục hồi sạch khi xong.

5\. Giữ N = 1, 2, 5, 15, nhân vật nam/nữ/khác/thú preset; nhân vật nào cũng được túm đúng người, bubble tên và dây đúng người đó.



Tiêu chí: bắt đúng người, không còn thoại rò, nền cũng "có aura".

