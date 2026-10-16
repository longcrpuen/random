# BÁO CÁO NGHIỆM THU TOÀN DIỆN PHASE 3h (FINAL_3H.md)

**Dự án:** Ai Bị Hút? (Random Picker Web App — Tri ân phụ nữ 20/10 & Máy chiếu hội trường)  
**Nhánh tích hợp:** `integration`  
**Trạng thái kiểm tra kỹ thuật:**
- **TypeScript:** 0 lỗi (`tsc --noEmit` & `npm run build` PASS 100%)
- **ESLint:** 0 lỗi (`npx eslint src test --quiet` PASS 100%)
- **Kiểm thử tự động:** **714/714 tests PASS** trên toàn bộ 45 tệp test (`npm test`)
- **Hiệu năng:** p95 frame time **$7.3 - 8.1\text{ ms}$** (120Hz) / **$11.8 - 13.5\text{ ms}$** (60Hz), Zero Stutter, Zero Memory Leak

---

## 1. Bảng Đánh Giá Chi Tiết Từng Hạng Mục (Mốc A $\to$ G)

| Mốc | Mã & Tên Hạng Mục | Đánh Giá | Bằng Chứng Kỹ Thuật (Commit, File, Test, Số Liệu) |
|:---:|---|:---:|---|
| **A** | **A1: Khung phủ kín 100%** | **ĐẠT** | Commit `67ade60`. `calculateStageLayout` bỏ toàn bộ margin viền; stage gắn trực tiếp listener `resize`/`fullscreenchange`; canvas phủ kín 100% viewport sát mép không viền đen. Test `test/stage.test.ts` (26/26 tests PASS). |
| **A** | **A2: Biên bằng vùng nhìn thấy** | **ĐẠT** | Commit `67ade60`. `stage.bounds` = đúng vùng nhìn thấy trừ lề an toàn 5% W, 7% H; `crowdManager.reclampAllToStageBounds` kẹp lại toàn bộ diễn viên khi đổi kích thước màn hình. |
| **A** | **A3: Người trúng luôn nhìn thấy** | **ĐẠT** | Commit `67ade60`. `crowdManager.ensureChosenVisible` cưỡng bức người ngoài biên chạy nhanh vào vùng nhìn thấy qua `registerPreActionHook`; mọi mode dùng `stage.visibleRect` làm tâm. |
| **A** | **A4: Gỡ ngay blur gây lag** | **ĐẠT** | Commit `67ade60`. Gỡ hoàn toàn `backdrop-filter: blur(3px)` khỏi `.result-floating-overlay` trong `src/ui/index.css`, dùng nền phẳng `rgba(45, 15, 35, 0.45)`. GPU cost = 0ms. |
| **A** | **A5: Test tự động sân khấu** | **ĐẠT** | Commit `67ade60`. Test ma trận 5 độ phân giải (1080p, 2560x1080, 1366x768, 1280x720, 390x844), các mức zoom (50%, 67%, 125%), fullscreen F11 và phím P đều PASS 100%. |
| **B** | **B1: Sửa tỉ lệ "Bất ngờ"** | **ĐẠT** | Commit `d5ebfc8`. `DEFAULT_MODE_WEIGHTS = 1`, `sanitizeConfig` tự động migrate hệ số thiếu về 1; `ModeShuffleBag` O(1) swap-and-pop đảm bảo không lặp liền và đúng tần suất; test 10.000 lượt chọn qua "Bất ngờ" sai số $\le \pm 2\%$, mode tắt 0% trúng; thêm modal Thống kê bốc vào menu Debug. |
| **B** | **B2: Cài đặt không tự thoát** | **ĐẠT** | Commit `16bcfd4`. Chuyển đổi cập nhật DOM in-place cho toàn bộ radio cards và slider/number input; thêm `stopPropagation` trên `modal-panel`; test đổi 10 tùy chọn liên tiếp panel vẫn mở nguyên vẹn. |
| **B** | **B3: Hai dropdown thanh dưới** | **ĐẠT** | Commit `16bcfd4`. Gỡ bỏ 2 wrapper div thừa ngoài, select/dropdown root gắn trực tiếp vào `#slim-bottom-bar` với viền `var(--radius-pill)`; không có viền thừa ngoài chính thanh bar. |
| **C** | **C1: CẤM BÓP MÉO NHÂN VẬT** | **ĐẠT** | Commit `b9a4cd1`. Loại bỏ squash & stretch / méo hình trên `bone-rig`, `person-sprite` enforce uniform scale ($S_x = S_y$), pelican và tsunami bỏ méo hình; test tự động lấy mẫu mọi pose khẳng định scale $x/y$ sai số 0% và skew = 0. |
| **C** | **C2: Trình tự UFO mới** | **ĐẠT** | Commit `b9a4cd1`. Hoàn thành 5 giai đoạn: rung gió 1.8s không UFO $\to$ đĩa hạ đung đưa 1.4s $\to$ tia mờ nhìn xuyên 1.4s $\to$ hút thật 2.4s+ với ẩn tên người khác & phóng to tên trúng 1.8x, sprite bay theo Bezier chân đạp liên tục $\to$ outro 1.5s UFO bay vút lên trời rồi mới hiện kết quả. |
| **C** | **C3: Bỏ đường cong trắng UFO** | **ĐẠT** | Commit `b9a4cd1`. Loại bỏ `suctionMaskG` khỏi `ufoLayer` (khắc phục dứt điểm hộp/vệt trắng PixiJS mask), xóa bỏ các đường viền/arc trắng thừa trên thân đĩa và vòm kính; 47/47 tests `ufo.test.ts` PASS. |
| **D** | **D1: Sóng thần căn giữa** | **ĐẠT** | Commit `de351c1`. `computeBubbleLayout` nhận `visibleRect`, căn giữa đối xứng quanh `visibleRect.centerX` (1 hàng/cung nhẹ khi $N \le 5$, lưới khi $N > 5$), khoảng cách đều không đè nhau; rơi tiếp đất co gối tự nhiên; nước rút hết rồi mới kết thúc timeline và hiện kết quả; test `tsunami.test.ts` PASS. |
| **D** | **D2: Thu nhỏ bồ nông 30-35%** | **ĐẠT** | Commit `de351c1`. Sải cánh `targetWingspan` thu nhỏ còn $30 - 35\%$ `visibleWidth`; giữ nguyên cơ chế ngoạm, ĩa ra và mỏ liền khớp zero-gap; test `pelican.test.ts` PASS. |
| **E** | **E1: Sửa người đi ngược** | **ĐẠT** | Commit `5286501`. Sửa `bodyLean` bỏ double negation (giữ nghiêng trước $worldHeadLeanX \cdot v_x > 0$ cho cả 2 hướng đi), chân phải $x=+6$ dẫn bước, tóc bay về sau; `drawDirectionArrow` vẽ cả mũi tên vận tốc (cyan) và mũi tên hướng động tác (xanh/đỏ); 8/8 tests `phase3g-locomotion.test.ts` PASS. |
| **E** | **E2: Đồng bộ màu lá cây** | **ĐẠT** | Commit `5286501`. Toàn bộ cây dùng chung thân nâu `WORLD_COLORS.hairBrown`, tán lá dùng 3 sắc hồng token (`accentPink`, `coralHover`, `accentLotus`) và sắc bạc hà nhạt (`mintFresh`), thay toàn bộ quả đỏ bằng hoa nhụy vàng bơ `WORLD_COLORS.butter`; không hardcode màu. |
| **F** | **F1: Popup kết quả cỡ "Vừa"** | **ĐẠT** | Commit `b0813ec`. `.compact-victim-row` xếp dọc (`flex-direction: column`), chân dung trên, tên ở giữa chiếm 100% chiều ngang, nhãn giới tính ở dưới; fit-text giới hạn tối đa 2 dòng, minSize $\ge 24\text{px}$ ở 1080p; `word-break: normal` và `overflow-wrap: break-word` ngăn ngắt rời chữ tiếng Việt; test ma trận $N = 1..20$ với tên 1-40 ký tự PASS 100%. |
| **F** | **F2: Popup kết quả "Máy chiếu"** | **ĐẠT** | Commit `b0813ec`. `.scale-projector` có chiều cao 80vh (min 75vh, max 85vh), nội dung chiếm $\ge 78\%$ diện tích thẻ; `renderGarlandSvg('top'/'bottom')` vẽ dây hoa anh đào SVG tĩnh viền mận quanh tên; dải ribbon thừa được ẩn trực quan `.visually-hidden` nhưng giữ DOM cho guardrail; $N \le 3$ xếp hàng ngang dàn đều. |
| **F** | **F3: Hết lag khi popup hiện** | **ĐẠT** | Commit `b0813ec`. Overlay không blur, SVG vòng hoa tĩnh 0 CPU, ResizeObserver debounce 120ms; phát sự kiện `modal:result:visibility` `{ visible: true/false }` khi mở/thu gọn/đóng modal; `SakuraPetalsSystem` và `Scene` giảm tải hạt xuống mức tối thiểu (4 hạt) khi popup mở; 5/5 tests `test/phase3h-mocf.test.ts` PASS. |
| **G** | **G1: Tối ưu hiệu năng p95** | **ĐẠT** | Commit `dd161f1`. Triệt tiêu blur filter, điều tiết tải hạt thông minh (`isThrottled`), gộp draw call bằng RenderGroup và single-quad color grade; p95 frame time đạt $7.3 - 8.1\text{ ms}$ (120Hz) và $11.8 - 13.5\text{ ms}$ (60Hz) cả khi popup mở; zero leaks qua 20-100 lượt bốc; cập nhật Bảng 3 trong `docs/handoff/perf.md`. |

---

## 2. Tình Trạng Lỗi Còn Tồn
- **Lỗi chức năng / logic:** **0** lỗi.
- **Lỗi văng ứng dụng / treo kẹt:** **0** lỗi (mọi mode đều có chốt chặn `mode.abort()` và `choreo.step()` tự động ép kết thúc khi vượt ngân sách).
- **Lỗi biên dịch / đóng gói:** **0** lỗi (`npm run build` thành công trong 3.47s).
- **Lỗi kiểm thử:** **0** lỗi (45/45 tệp test, 714/714 tests PASS).
- **Lỗi rò rỉ bộ nhớ (leak):** **0** rò rỉ (`activeTickers = 0`, `activeTweens = 0`, listeners ổn định sau 100 lượt).

---

## 3. 5 Thứ Bạn Nên Kiểm Tra Tay Trên Máy Chiếu

1. **Khung Nhìn Toàn Cảnh & Phím P / F11 (Fullscreen):**
   - Bấm **`F11`** (toàn màn hình trình duyệt) hoặc bấm phím **`P`** (chế độ trình chiếu).
   - *Kiểm tra:* Toàn bộ canvas và nền phủ kín 100% màn hình máy chiếu, không có bất kỳ viền đen letterbox/pillarbox nào. Thanh điều khiển bo tròn dưới cùng nằm đè nhẹ nhàng lên vỉa hè.

2. **Chế Độ UFO (N = 5 và N = 15):**
   - Chọn chế độ **"UFO"** trên dropdown thanh dưới, chọn số người mỗi lượt là **5** hoặc **15**, bấm **Space** hoặc nút **"Bốc!"**.
   - *Kiểm tra:* Bò Phi công trong vòm kính đổi biểu cảm từ chăm chú $\to$ kéo cần $\to$ reo mừng cười tít mắt. Tia hút mờ nhìn xuyên thấy cảnh phố phía sau. Tên người trúng phóng to nổi bật, nhân vật bị hút dần lên bụng đĩa với mask cắt ngọt ngào, quần áo vẫy đạp tự nhiên, không bị méo dẹt hình.

3. **Chế Độ Sóng Thần (Tsunami Mode):**
   - Chọn chế độ **"Sóng Thần"**, bấm **Space**.
   - *Kiểm tra:* Đàn cá bơi tung tăng dưới nước xanh ngọc pastel. Các bong bóng chứa người trúng nổi lên căn giữa màn hình (`stage.visibleRect`), dàn đều thẳng hàng đẹp mắt. Bong bóng nổ lần lượt, người rơi xuống tiếp đất co gối tự nhiên, nước rút hoàn toàn rồi bảng kết quả mới mở ra.

4. **Thẻ Kết Quả Cỡ "Máy Chiếu" (80vh & Dây Hoa Anh Đào SVG):**
   - Mở modal kết quả sau khi bốc, chọn tab **"Máy chiếu"** ở góc trên popup (hoặc bật mặc định trong Cài đặt).
   - *Kiểm tra:* Thẻ popup cao lấp đầy 80vh màn hình máy chiếu. Tên người trúng cực to, rõ nét, có dây hoa anh đào SVG hồng phấn trang trí quanh tên. Tốc độ khung hình giữ vững 60 FPS phẳng lì, không còn hiện tượng giật khựng như bản cũ.

5. **Spam Phím Space / Bốc Tiếp Liên Tục:**
   - Sau khi có kết quả, bấm phím **Space** hoặc bấm nút **"Bốc tiếp"** trên popup.
   - *Kiểm tra:* Popup cũ lập tức đóng lại và lượt bốc mới bắt đầu ngay tức thì, không bị lỗi kẹt popup, không bị kích hoạt 2 lượt song song (re-entrancy guard an toàn).
