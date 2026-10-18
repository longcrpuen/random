# THEO DÕI TIẾN ĐỘ PHASE 4.G — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4G.md` | Đặc tả gốc: `docs/phases/PHASE_4G_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4G-01** | Nghiên cứu Hình họa Chibi 2D: Mở rộng khuôn mặt bầu bĩnh (`rx = 15.5, ry = 13.0`), cân đối lại tỷ lệ đầu-thân-chân và làm lại phần Cổ (`neck` `zIndex = 55` kẹp dưới `head` `70` & `torso` `62`, xóa sạch nét thừa ở cổ) | `design-taste-frontend`, `impeccable` | [x] | `character-builder.ts` | Mặt nhân vật rộng bầu đáng yêu, cổ gọn sạch 0 có nét thừa |
| **4G-02** | Thiết kế lại toàn bộ 10 kiểu tóc Nam & Nữ (bao gồm Tóc Hoàng Cửu Bảo tinh chỉnh): phồng ngoài hộp sọ (`rx = 17.5`), mái cao mềm mại (`y <= -7.5`), để trống 100% vùng má `[-13.5, +13.5]` không bó hẹp mặt | `design-taste-frontend`, `impeccable` | [x] | `character-builder.ts` | Tóc bồng bềnh đẹp mắt, lộ trọn khuôn mặt rộng & 2 mắt |
| **4G-03** | Truy tìm & xóa tận gốc khối block thừa lòi ra ở 1 bên quần nhân vật Nam (xóa `bottoms` cũ bị lệch, đặt `pelvisBridge` rộng `13.0px` căn giữa `x = 0` dưới `torso`) | `impeccable`, `animate` | [x] | `character-builder.ts`, `person-sprite.ts` | Hông và quần nhân vật Nam gọn khít 100%, 0 còn block lòi ra |
| **4G-04** | Khi UFO hút: Váy ngoài của Nữ phải bị hút bay hết lên không trung (`skirt.visible = false`) như quần Nam (tuyệt đối không để váy thành layer sau chân!), lộ quần đùi mặc trong váy & khôi phục quần/váy bay lơ lửng rải rác trên không (không che người) | `animate`, `improve-animations` | [x] | `character-builder.ts`, `person-sprite.ts`, `ufo/gags.ts`, `ufo/index.ts` | Váy nữ bay lên trời, lộ quần đùi trong; quần váy bay rải rác không che người |
| **4G-05** | Thiết kế lại Quần Đùi Chấm Bi Nhiều Màu của Nam (`polkaDotBoxers`): kích thước to rõ (`16.8px × 10.5px`), có khe tách **rõ 2 ống quần đùi** và 8 chấm bi nhiều màu rực rỡ | `design-taste-frontend`, `impeccable` | [x] | `character-builder.ts` | Quần đùi chấm bi nhiều màu rõ 2 ống quần đùi, không bị bé như bỉm |
| **4G-06** | Khóa chuẩn 2 Giai Đoạn UFO: Giai đoạn 1 (UFO từ trên trời xuống) TẤT CẢ Nam & Nữ đều chạy hoảng loạn mặc nguyên đồ; Giai đoạn 2 (UFO bật tia hút) mới bay quần/váy rải rác, Nữ che quần đùi trong, Nam khua tay múa chân | `animate`, `review-animations` | [x] | `ufo/index.ts`, `person-sprite.ts` | Giai đoạn 1 100% chạy hoảng loạn; Giai đoạn 2 mới bay đồ & che/vùng vẫy |
| **4G-07** | Mode Máy Gắp Thú (`claw`): Sửa thành kéo **từng người lên một** (`singleSnatchAndLiftMs = 820ms`) với khoảng cách giữa các lần kéo ngắn gọn (`stagger = 220ms–450ms`) để vừa rõ từng người vừa không làm cả quá trình bị lâu | `animate`, `improve-animations` | [x] | `claw/index.ts` | Kéo từng người lên một nhịp nhàng, tổng thời gian gọn gàng |
| **4G-08** | Mode Cụ Chó (`aura-dog`): Tối ưu tốc độ bỏ vào giỏ khi bốc nhiều người (giảm thời gian bay vào giỏ xuống `480ms`, tự động co ngắn delay giữa mỗi người `<= 150ms` để tổng pha thu vào giỏ `< 1.4s`) | `animation-performance`, `improve-animations` | [x] | `aura-dog/index.ts` | Bốc nhiều người thu vào giỏ nhanh gọn, mượt mà, không bị chờ lâu |
| **4G-09** | Mode Sóng Thần (`tsunami`): Trải rộng lưới bong bóng toàn màn hình (`x ∈ [185, 1735]`, tối đa 5 bóng/hàng со le tổ ong) + Giải va chạm `resolveWinnerPillCollisions()` để bốc nhiều người không bị đè mất chữ (Ảnh 3) | `emil-design-eng`, `break-ui` | [x] | `tsunami/index.ts`, `scene.ts` | Bốc 15-20 người ở Sóng Thần nhìn rõ 100% họ tên của tất cả mọi người |
| **4G-10** | Mode Bồ Nông (`pelican`): Trải rộng vị trí thả người ra khắp chiều ngang phố (`x ∈ [190, 1730]`, cách nhau `>= 310px` hoặc chia hàng so le) + chống đè bảng tên để đọc rõ hết chữ (Ảnh 4) | `emil-design-eng`, `break-ui` | [x] | `pelican/index.ts`, `scene.ts` | Bồ nông thả nhiều người tách biệt rõ ràng, không đè bảng tên |

---

### TỔNG KẾT TIẾN ĐỘ PHASE 4.G: 10/10 HẠNG MỤC HOÀN THÀNH (100%)
- **4G-01**: Hoàn thành tỷ lệ Chibi 2.1 đầu phúng phính (`rx=15.5, ry=13.0`), làm sạch cổ (`neck` zIndex 55).
- **4G-02**: Hoàn thành toàn bộ 10 kiểu tóc Nam/Nữ phồng ngoài sọ, không che mắt, hở rộng 2 má.
- **4G-03**: Xóa triệt để block thừa ở quần nam, tinh chỉnh `pelvisBridge` và ống quần cân đối.
- **4G-04**: Váy nữ bay lên trời hoàn toàn khi UFO hút, lộ quần bảo hộ trong, quần áo bay rải rác.
- **4G-05**: Quần đùi chấm bi nam đa sắc rõ 2 ống quần chữ V (`16.8px x 10.5px`).
- **4G-06**: Phân tách 2 giai đoạn UFO: Giai đoạn 1 nguyên đồ chạy hoảng loạn; Giai đoạn 2 mới bay đồ & che/flail.
- **4G-07**: Máy gắp thú kéo từng người tuần tự nhịp nhàng (`820ms`, stagger `220-460ms`).
- **4G-08**: Cụ chó bay vào giỏ siêu tốc (`480ms`, delay `<= 150ms`, tổng pha `< 1.4s`).
- **4G-09**: Sóng thần dàn lưới bong bóng tổ ong (`x ∈ [185, 1735]`, max 5/hàng) + giải va chạm bảng tên.
- **4G-10**: Bồ nông nhả người hình quạt (`x ∈ [190, 1730]`, gap `>= 310px`, so le Y) + giải va chạm bảng tên.

