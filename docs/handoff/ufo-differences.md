# BÁO CÁO PHÂN TÍCH KHÁC BIỆT UFO GIỮA SANDBOX VÀ APP (MỐC H1)

Tài liệu này ghi nhận toàn diện các điểm khác biệt giữa UFO trong `sandbox/ufo.html` và UFO trong ứng dụng chính (`src/modes/ufo/*`), kèm phân tích nguyên nhân gốc rễ và giải pháp triệt để.

---

## 1. Bảng Đối Chiếu Chi Tiết Giữa Sandbox & App

| Thuộc Tính / Thành Phần | UFO trong Sandbox (`sandbox/ufo.html`) | UFO trong App (`src/modes/ufo/*`) | Nguyên Nhân Gốc Rễ & Tác Động Thực Tế |
|---|---|---|---|
| **Cơ chế dựng & Nguồn code** | Vẽ SVG độc lập trong sandbox HTML | Dựng qua PixiJS (`UFOActor` + `buildCowPilot`) | Hai nguồn cài đặt riêng rẽ, dẫn đến sai lệch tọa độ và logic hiển thị. |
| **Độ cao của Bò Phi Công** | Bò ngồi tại $y = -32$, đầu tại $y = -54$, dashboard $y = -26 \to -4$, joystick $y = -18 \to -4$. Thấy rõ trọn vẹn cả cần gạt và hai móng. | Ban đầu đặt $y = -32$, nhưng trong vòng lặp `pilot.update()` lại gán đè `root.y = this.y` (vốn bằng 0). Bò bị tụt xuống 32px! | **LỖI TỤT BÒ 32px:** Hàm `update()` của CowPilot ghi đè vị trí gốc của root Container, làm bò chìm sâu xuống đáy đĩa bay và bị thân đĩa che mất cần gạt và móng. |
| **Đăng ký Actor Registry (`world.actors`)** | Không có (chạy trong khung SVG riêng) | Bị gọi `actors.register(ufo.pilot)` trong `src/modes/ufo/index.ts` | **XÔ LỆCH TỌA ĐỘ & SCALE:** Khi đăng ký vào `actors`, bò bị `actors.applyEffectToAll('lift'/'wind'/'panic')` can thiệp làm méo mó, biến dạng tỷ lệ và bị ảnh hưởng bởi `actorScale` của đám đông. |
| **Thứ tự Layer (Z-Order)** | 9 tầng tách biệt: Tia hút $\to$ Ăng-ten $\to$ Phông buồng lái $\to$ Thân bò $\to$ Dashboard $\to$ Joystick + Móng $\to$ Kính mái $\to$ Thân đĩa $\to$ Cửa bụng | Các layer bị gộp chung vào `pilotContainer` và thứ tự thêm `addChild` lộn xộn; ăng-ten bị thêm sau thân trước. | Cần gạt joystick và móng không tách lớp khỏi thân bò và dashboard, khiến thân trước che mất cần gạt; highlight kính không bị clip. |
| **Hình dáng Mái Kính (Dome)** | Vòm elip cắt ngang mép thân đĩa | Vẽ `ellipse(0, -42, 108, 70)` trọn vẹn 360 độ với viền nét đậm chạy cả xuống nửa dưới ($y = +28$). | **ĐƯỜNG CONG LẠ:** Nửa dưới của elip kính có stroke đậm chạy ngang qua thân đĩa, tạo thành vệt cong lạ mắt không mong muốn. |
| **Cắt gọt Mái Kính (Masking)** | Giới hạn trực quan theo SVG clip-path | Không có mask; các chi tiết bên trong thò ra ngoài nếu vượt khung | Các chi tiết của buồng lái có nguy cơ lem ra ngoài mái kính. |
| **Cửa bụng đĩa (Hatch)** | Có slider điều khiển `curHatch` $0 \to 100\%$, co giãn 3 tầng plasma | Chỉ có biến `hatchOpen` nhưng không có hoạt cảnh mở dần | Cửa bụng không mở trước khi bật tia hút, làm mất tính logic của cơ chế hút người. |
| **Tọa độ & Kích thước UFO** | Rộng 460px, đặt tại trung tâm khung nhìn sandbox | Rộng 40-50% màn hình, đặt tại $y = \text{bounds.yMin} + 140$ | **CẮT ĂNG-TEN:** Đỉnh ăng-ten nằm ở $y = -158$. Khi UFO ở $y = \text{bounds.yMin} + 140$, đỉnh ăng-ten vươn lên tới $\text{bounds.yMin} - 18$, bị mép trên màn hình cắt cụt! |

---

## 2. Giải Pháp Triệt Để Của Mốc H

1. **Một nguồn dựng duy nhất (`buildUfo`):**
   - Tạo hàm chuẩn `buildUfo(options)` trong `src/modes/ufo/ufo-actor.ts`.
   - Cả app chính và sandbox đều dùng chung hàm `buildUfo` này.
2. **Loại bỏ Bò Phi Công khỏi `world.actors`:**
   - Xóa bỏ `actors.register(ufo.pilot)` và `actors.unregister(...)`.
   - Bò phi công là con thuần túy của `ufo.root`, không chịu bất kỳ effect hay scale nào từ đám đông.
   - Thêm cơ chế `externalSpeakers` trong `SpeechManager` để Bò vẫn phát ngôn câu thoại dí dỏm bình thường.
3. **Cố định vị trí buồng lái không bị `update()` ghi đè:**
   - Cố định `pilot.y = -44` (nâng cao hơn 12px so với ban đầu để đảm bảo cần gạt và móng bò nằm hoàn toàn trên đường đáy kính).
   - Trong `CowPilotActor`, bảo toàn tọa độ tương đối bên trong buồng lái.
4. **Mái kính bán cung có đáy thẳng:**
   - Vẽ bán cung từ $(-108, 0)$ qua $(0, -112)$ đến $(108, 0)$ với đáy thẳng nằm ngang tại $y = 0$.
   - Nét viền StyleKit chỉ vẽ dọc cung cong trên, KHÔNG vẽ nét ở đáy.
   - Mask bán cung bao trùm toàn bộ buồng lái.
5. **Thứ tự 9 lớp `UFO_LAYERS` nghiêm ngặt:**
   Tia hút $\to$ Ăng-ten $\to$ Phông buồng lái $\to$ Thân bò $\to$ Dashboard $\to$ Joystick + Móng $\to$ Kính mái $\to$ Thân đĩa $\to$ Cửa bụng.
6. **Thu nhỏ UFO và hạ thấp vị trí lơ lửng:**
   - UFO rộng $30 - 34\%$ `stage.visibleRect.width`.
   - Tọa độ đỉnh ăng-ten cách mép trên màn hình tối thiểu $4\%$ chiều cao khung nhìn.
7. **Cửa bụng mở mượt mà:**
   - Hoạt cảnh `hatchOpen` $0 \to 1$ mở khẩu độ từ từ đồng bộ Choreo `lever_pull` $\to$ `hatch_open`.
