Đọc PROJECT\_BRIEF.md, DESIGN.md, docs/STATE.md, docs/handoff/OWNERSHIP.md, docs/handoff/CONTRACTS.md. Làm trên nhánh riêng, CHỈ sửa trong vùng sở hữu của bạn; muốn đổi file dùng chung thì ghi đề xuất vào docs/handoff/<tên-bạn>.md. Dùng src/core/choreo.ts cho mọi chuỗi hoạt ảnh, âm thanh qua src/audio/api.ts, thoại qua speech API, tác động lên cảnh qua world.actors và backdrop.setEffect. Không đổi interface PickMode. Làm theo quy trình 7 bước trong brief, rồi DỪNG.



VÙNG SỞ HỮU: src/world/scene/backdrop/\*.



Hiệu ứng của các mode cần tác động cả BACKGROUND (hiện nền đứng yên, trông như tranh dán). Xây backdrop.setEffect(name, {intensity 0-1, duration}) theo hợp đồng, với các hiệu ứng: 

\- shake (nhà, biển hiệu rung theo parallax), dim/blackout (tối dần hoặc mất điện, đèn đường và biển hiệu chớp), flicker, wind (cờ phướn, dây cờ, băng rôn, lá cây, tán cây lay mạnh; bụi/lá bay ngang), tint (đổi tông màu cả cảnh: tím nhạt khi UFO, aqua khi dưới nước, vàng ấm khi aura), lightRays (tia sáng từ trên chiếu xuống/từ phía sau), glow (viền sáng quanh các tòa nhà, mái), waterLevel (mực nước dâng ngập các lớp nền từ dưới lên, có bóng phản chiếu, bọt ở mép nước, vật thể nền như cây/xe buýt bắt đầu lềnh bềnh).

Làm cho các vật thể nền thực sự phản ứng: dây cờ và băng rôn lay theo gió, biển "NEU"/"Stanford Phố Vọng" chớp, cửa sổ tòa A2 tối/sáng từng ô, cây lay, xe buýt rung. Mọi hiệu ứng có phiên bản nhẹ cho "giảm hiệu ứng", cache texture cho các lớp tĩnh, không làm giảm FPS. Tạo trang debug "Phòng thử hiệu ứng nền" có nút/thanh trượt cho từng hiệu ứng để agent mode thử.



Tiêu chí: mỗi hiệu ứng nhìn rõ, mượt, phối hợp được nhiều hiệu ứng cùng lúc (vd. dim + wind + shake), không giật FPS.

