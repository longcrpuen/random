# MỐC H: SỬA UFO CHO KHỚP SANDBOX VÀ ĐÚNG THỨ TỰ LAYER

Hiện trạng: UFO trong sandbox đúng, còn UFO trong app thì sai: bò không hiện đủ phần cần gạt điều khiển, bò thấp hơn so với sandbox, ăng-ten bị cắt ở mép trên màn hình, mái kính có đường cong lạ chạy qua thân đĩa, cửa bụng đĩa không có độ mở.

H1. MỘT NGUỒN DUY NHẤT. Sandbox và app phải dùng CHUNG một hàm dựng UFO (buildUfo) với cùng tùy chọn; sandbox chỉ là nơi đặt UFO trong khung riêng. Việc đầu tiên: liệt kê MỌI điểm khác nhau giữa UFO trong sandbox và trong app (tỉ lệ, actorScale, filter/color grade phủ lên, mask, cha của container, sắp xếp độ sâu theo đường chân, cache texture, thứ tự thêm con, cài đặt chất lượng). Nghi vấn mạnh: bò phi công đang được đăng ký vào world.actors nên bị sắp theo đường chân và bị phóng theo actorScale, hoặc bị tính tọa độ lệch. Bò và mọi bộ phận UFO phải là CON của container UFO, KHÔNG thuộc world.actors và KHÔNG chịu actorScale riêng (cả UFO scale như một khối). Sửa tận gốc, ghi nguyên nhân vào docs/handoff/. Thêm test hồi quy ảnh: chụp UFO ở trạng thái tĩnh cố định (cùng kích thước, cùng thời điểm) trong sandbox và trong app (ví dụ tham số ?ufo=still), so sánh điểm ảnh, sai khác phải dưới ngưỡng nhỏ.

H2. THỨ TỰ LAYER (quan trọng nhất, định nghĩa thành mảng UFO_LAYERS có tên và chỉ số, không để thứ tự phụ thuộc thứ tự thêm ngẫu nhiên). Từ SAU ra TRƯỚC:
 1. tia hút (phía sau thân đĩa, người bị hút vẫn vẽ TRÊN tia theo quy tắc cũ)
 2. ăng-ten (gốc ăng-ten nằm sát đỉnh mái kính, thân ăng-ten mọc lên trên)
 3. phông buồng lái (nền tối bên trong mái kính)
 4. THÂN BÒ (đầu, tai, sừng, mũ/kính, vai, hai chân trước)
 5. bảng điều khiển/bàn điều khiển (che phần thân dưới của bò)
 6. CẦN GẠT và hai móng bò đang nắm cần (nằm TRƯỚC bảng điều khiển, nhìn thấy trọn vẹn)
 7. kính mái (highlight, vệt phản chiếu, viền kính); highlight bị cắt (clip) vào đúng bên trong mái kính, không vẽ ra ngoài
 8. THÂN ĐĨA (mặt trên và mặt dưới, vòng đèn xoay, đường viền) vẽ TRÊN CÙNG của các bộ phận trên để che mép đáy của mái kính
 9. cửa bụng đĩa và ánh sáng cửa (trên thân đĩa, vì nằm ở đáy)
Test tự động: khẳng định thứ tự con của container UFO khớp UFO_LAYERS (cả trong sandbox lẫn app).

H3. HÌNH DẠNG MÁI KÍNH: là BÁN CUNG có ĐÁY THẲNG. Đường đáy thẳng nằm NGANG đúng với đường mép trên của thân đĩa; thân đĩa (layer 8) vẽ đè lên để che hoàn toàn mép đáy, nên phần thân bò và bất cứ gì nằm dưới đường đáy đó bị thân đĩa che là ĐÚNG và có chủ ý. Viền (stroke) của mái kính CHỈ chạy dọc cung cong, KHÔNG có nét dọc đáy. Xóa toàn bộ đường cong lạ nằm ngoài mái kính, đặc biệt đường cong chạy ngang qua thân đĩa (có thể là highlight không bị clip, đường dẫn thừa, hoặc đường nội suy debug). Mái kính, bò, bàn điều khiển, cần gạt dùng chung một mask hình mái kính để không thò ra ngoài. Vẽ qua StyleKit.

H4. BÒ HIỆN ĐỦ: bò phải ngồi ĐỦ CAO để toàn bộ đầu, tai, sừng, kính, hai móng, bàn điều khiển và CẦN GẠT nằm HẲN TRÊN đường đáy mái kính (không bị thân đĩa che mất). Nếu cần thì tăng chiều cao mái kính hoặc thu nhỏ bò cho vừa, nhưng so khớp bố cục với sandbox. Test bằng hộp bao (getBounds): hộp bao của (đầu bò + hai móng + cần gạt + mặt trên bàn điều khiển) nằm trọn trong hộp bao mái kính và nằm trên đường đáy. Nếu sandbox có ăng-ten gắn trên đầu bò hoặc mũ phi công, so khớp đúng.

H5. CỬA BỤNG CÓ ĐỘ MỞ: thêm tham số hatchOpen từ 0 đến 1, mở TỪ TỪ (cánh cửa trượt ra hai bên hoặc màng mở kiểu khẩu độ, ánh sáng bên trong tăng dần theo độ mở), đóng lại từ từ khi kết thúc. Đồng bộ qua choreo.ts với nhãn: lever_pull (bò KÉO CẦN GẠT: móng nắm cần, cần nghiêng về phía trước khoảng 30 độ, vai và đầu bò hơi ngả theo, mặt chăm chú) rồi hatch_open (mở trong khoảng 0.8 đến 1.2 giây) rồi tia hút bắt đầu hiện khi cửa mở khoảng 60%. Khi kết thúc: tia tắt dần, cửa đóng, cần gạt trả về, bò giơ móng reo mừng. Bò có động tác thật (không chỉ đổi biểu cảm). Cửa chui vào của người bị hút nằm đúng cửa này và chỉ nhận người khi cửa đã mở đủ.

H6. THU NHỎ UFO để hiện đủ thông tin: bề rộng UFO khoảng 30 đến 34 phần trăm bề rộng vùng nhìn thấy (stage.visibleRect), đặt vị trí lơ lửng sao cho ĂNG-TEN CÓ ĐỦ và cách mép trên vùng nhìn thấy tối thiểu khoảng 4 phần trăm chiều cao, toàn bộ UFO nằm trong vùng nhìn thấy ở pha lơ lửng. Tia hút vẫn đủ rộng (tỉ lệ riêng, không thu nhỏ theo UFO). Test: hộp bao toàn UFO nằm trong visibleRect (có lề) ở pha lơ lửng, kiểm ở 1920x1080, 1366x768, 1280x720 và chế độ fullscreen.

H7. KIỂM TRA CUỐI: chạy UFO qua N = 1, 3, 5, 15, nam/nữ/khác/thú preset, vài khung nhìn: không lỗi console, thứ tự layer đúng, UFO trong app và sandbox khớp (test ảnh), bò thấy đủ cần gạt khi kéo cần, cửa mở dần, người bị hút vẫn vùng vẫy tay chân bằng pose khóa (không méo hình, cấm squash/stretch) và các quy tắc UFO ở Mốc C của docs/phases/3h.md vẫn giữ. Chụp ảnh UFO ở 4 trạng thái (lơ lửng cửa đóng, kéo cần, cửa mở với tia, đang hút) lưu vào docs/handoff/ufo-states/, kèm bảng ĐẠT / CHƯA trong PROGRESS_3H.md.

Quy tắc khi làm: một agent, không agent con; sửa nguyên nhân gốc thay vì vá riêng cho app; không làm hỏng các mục khác; commit sau mỗi mục; nếu sắp hết quota thì cập nhật PROGRESS_3H.md và commit trước khi dừng.
