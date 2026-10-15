Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/modes/tsunami/\*. LÀM LẠI TỪ ĐẦU theo ý tưởng mới: NƯỚC TRÀO TỪ DƯỚI LÊN (bỏ sóng cuộn).



Trình tự:

A. Báo hiệu ngắn: mặt đất rung nhẹ, nước rỉ ra từ cống/mép đường, chim bay tán loạn, còi dễ thương, NPC/thú hoảng.

B. Nước dâng từ dưới đáy màn hình lên: 3-4 lớp mặt nước lượn (tổng sin) trong suốt chồng nhau, có viền bọt kem, gradient aqua/teal pastel hợp tông hồng của app, hạt nước bắn ở mặt, ánh sáng caustic; backdrop.setEffect waterLevel + tint aqua + lightRays dưới nước. Dâng kèm lực nổi: mọi actor bị nhấc bồng bềnh (applyEffect float): người, NPC, thú, props (xe đẩy, thùng rác, ghế, xe buýt), bong bóng khí và rác nhỏ trôi.

C. Toàn cảnh chìm dưới nước: NỀN TOÀN CÁ (đàn cá bơi theo boids rẻ tiền, vài sinh vật cute như sứa, rùa, cá mập nhỏ hiền), bong bóng khí liên tục; những người KHÔNG trúng trôi nổi mềm mại ở lớp sau (làm nhạt/nhỏ hơn theo chiều sâu, vẫy tay chân chậm); những người TRÚNG ở lớp trước, mỗi người nằm trong BONG BÓNG KHÍ ôm đúng người đó (bong bóng phình ra quanh chính nhân vật tại vị trí của họ, nhân vật là con của bong bóng, thu nhỏ vừa vặn, vẫn vùng vẫy; highlight vẽ đè lên người; viền sáng + tên nổi bật), rồi nổi lên giữa và tản đẹp, không đè nhau. Không bao giờ có bong bóng rỗng hay người hiện ra từ hư không.

D. Công bố: bong bóng nổ lần lượt (nhãn pop\_i trong choreo): vỡ thành giọt nước + sparkle, người được nhả ra cùng khung hình, tiếng bubble\_pop, sự kiện công bố tên. Sau đó nước rút xuống mượt, mọi actor và nền hạ cánh về chỗ cũ, tint/mực nước về 0.



Kỹ thuật: dùng shader/quad đơn cho nước thay vì filter trên từng sprite; filter chỉ ở độ phân giải thấp trên vùng giới hạn; phiên bản nhẹ cho "giảm hiệu ứng"; >= 55fps. Thoại qua speech API (owner = 'tsunami'). Tự phê bình bằng impeccable + taste, chụp ảnh từng giai đoạn. Dev assertion: người trong bong bóng chính là chosen.



Tiêu chí: nước dâng đẹp có tầng lớp, nền toàn cá và người trôi nổi, chỉ người được chọn nằm trong bong bóng ở phía trước, nổ đồng bộ; N = 1, 2, 5, 15.

