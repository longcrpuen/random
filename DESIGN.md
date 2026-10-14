# DESIGN.md — Style Guide & Quy tắc Thiết kế Độc quyền

> **Nguồn duy nhất (Single Source of Truth) cho toàn bộ màu sắc, phông chữ, nét vẽ và chuyển động của dự án "Ai Bị Hút?". Tuyệt đối không tự ý thêm màu hoặc phông chữ bên ngoài tài liệu này.**

---

## 1. Bảng màu Cố định (Color Tokens)

Hệ màu 12 tokens được tuyển chọn chặt chẽ theo phong cách hoạt hình ấm áp "buổi sáng nắng nhẹ", tươi vui và nữ tính nhưng tinh tế, không chói gắt.

| Token CSS | Mã Hex | Tên biểu cảm | Vai trò & Ứng dụng |
| :--- | :--- | :--- | :--- |
| `--color-stroke-plum` | `#6B3A5B` | **Mận đậm viền mực** | Nét viền toàn bộ nhân vật, khung UI, nút bấm, bong bóng tên (Thay thế hoàn toàn viền đen) |
| `--color-bg-cream` | `#FFF7F2` | **Kem nắng sớm** | Nền chính của toàn trang và canvas bầu trời buổi sáng |
| `--color-surface-card` | `#FFF0EA` | **Hồng phấn nhạt** | Bề mặt nền panel điều khiển, hộp thông tin, bảng danh sách |
| `--color-surface-elevated` | `#FFE6DD` | **Hồng cam phấn** | Bề mặt lớp thứ hai, chip người tham gia, thanh trạng thái |
| `--color-accent-pink` | `#FF8FAB` | **Hồng đào tươi** | Màu nền nút bấm hành động chính ("Bốc!"), điểm nhấn năng lượng |
| `--color-coral-hover` | `#FF758F` | **San hô ấm** | Trạng thái hover và active của nút hành động chính |
| `--color-accent-lotus` | `#F72585` | **Hồng cánh sen** | Điểm nhấn nổi bật, viền tên người trúng giải, hiệu ứng spotlight |
| `--color-mint` | `#98E4D6` | **Xanh bạc hà** | Màu tươi mát đối lập: phụ kiện, trang phục nam/nữ, badge tích cực |
| `--color-butter` | `#FFE082` | **Vàng bơ** | Tia nắng, sao lấp lánh, hiệu ứng chú ý, icon hoạt hình |
| `--color-lavender` | `#D8B4E2` | **Tím oải hương** | Mây bồng bềnh, áo quần phụ, hiệu ứng hút bay kỳ ảo |
| `--color-text-body` | `#562B46` | **Mận sẫm đọc chữ** | Màu chữ nội dung chính trên nền sáng (Độ tương phản WCAG AAA) |
| `--color-text-subtle` | `#9C6A8B` | **Mận phấn nhạt** | Màu chữ phụ trợ, nhãn mô tả, thông số phụ |
| `--color-danger-soft` | `#E63946` | **Đỏ dâu tây** | Nút làm mới danh sách, trạng thái bị loại, cảnh báo |

---

## 2. Hệ Thống Phông Chữ (Typography)

Sử dụng 2 họ phông chữ bo tròn thân thiện, hiển thị tiếng Việt hoàn mỹ 100%:

- **Tiêu đề, Tên nhân vật, Nút bấm lớn**: `Baloo 2`
  - Nét chữ bụ bẫm, tròn trịa, đậm chất hoạt hình.
  - Các cấp độ: Semibold 600, Bold 700, ExtraBold 800.
  - Cấu hình: `font-family: 'Baloo 2', cursive, sans-serif;`

- **Nội dung, Giao diện UI, Bảng cấu hình**: `Nunito`
  - Đọc êm mắt, các đầu mút ký tự bo tròn hài hòa với Baloo 2.
  - Các cấp độ: Medium 500, SemiBold 600, Bold 700.
  - Cấu hình: `font-family: 'Nunito', -apple-system, sans-serif;`

*Quy tắc*: Tuyệt đối không dùng Inter, Roboto, Arial hay system fonts trần trụi.

---

## 3. Độ Dày Nét Viền & Hình Khối (Strokes & Geometry)

- **Màu nét viền**: 100% sử dụng `--color-stroke-plum` (`#6B3A5B`).
- **Độ dày nét chuẩn**:
  - `--stroke-thick`: `3px` — Viền nút bấm chính, viền panel, viền bong bóng tên người trúng.
  - `--stroke-character`: `2.5px` — Viền cơ thể nhân vật, trang phục, xe cộ, đồ vật.
  - `--stroke-thin`: `1.5px` — Chi tiết nhỏ (mắt, miệng, khuy áo, hoa văn).
- **Hình khối bo tròn**:
  - Nút bấm: Bo tròn dạng viên thuốc (`border-radius: 9999px`).
  - Panel / Card UI: Bo góc hoạt hình (`border-radius: 20px` đến `24px`).
  - Bong bóng thoại / Tên: Bo góc mềm mại (`border-radius: 16px`).
  - Đổ bóng: Không đổ bóng mờ ảo (soft blur shadow). Sử dụng **Hard Cartoon Offset Shadow**:
    `box-shadow: 0 4px 0 var(--color-stroke-plum);`

---

## 4. Quy Tắc Chuyển Động (Motion & Animation)

- **Trọng lượng & Đàn hồi**: Mọi chuyển động phải có "khối lượng" vật lý hoạt hình:
  - **Anticipation (Lấy đà)**: Nhân vật co lại nhẹ trước khi phóng vút lên.
  - **Squash & Stretch (Co giãn)**: Kéo dãn theo phương chuyển động khi bay nhanh, dẹt ra khi rơi chạm đất.
  - **Overshoot & Settle (Bật nảy quá đà)**: Bay vọt quá đích 5-10% rồi nảy giật lại vị trí cân bằng.
- **Timing Tokens**:
  - `--ease-overshoot`: `cubic-bezier(0.34, 1.56, 0.64, 1)`
  - `--ease-anticipate`: `cubic-bezier(0.68, -0.6, 0.32, 1.6)`
  - `--ease-squash`: `cubic-bezier(0.25, 1, 0.5, 1)`
- **Sự kiện lớn**:
  - Camera shake nhẹ (rung giật 2-4px trong 150-200ms).
  - Bắn hạt confetti hoặc khói bụi hoạt hình (cartoon puffs).
  - Âm thanh púp/boing/whoosh ăn khớp thời điểm đỉnh điểm.
- **Chế độ trợ năng & giảm chuyển động**:
  - Tuân thủ `prefers-reduced-motion` và cài đặt `reducedEffects = true`.
  - Tắt camera shake, thay các cú ném bay phức tạp bằng hiệu ứng phóng to nhẹ và mờ dần nhẹ nhàng.

---

## 5. Danh Sách Cấm Tuyệt Đối (Strict Anti-Slop List)

1. ❌ **Cấm nét viền đen thuần `#000000`**: Toàn bộ viền phải dùng `#6B3A5B` (Mận đậm).
2. ❌ **Cấm gradient tím - xanh neon mặc định (Default SaaS Cyan-Purple Gradient)**: Không dùng các dải chuyển màu rẻ tiền.
3. ❌ **Cấm Glassmorphism**: Không dùng lớp kính mờ mịt `backdrop-filter: blur()`.
4. ❌ **Cấm Glow neon / Cyberpunk**: Không dùng `box-shadow` phát sáng đa sắc màu.
5. ❌ **Cấm Card bo góc mỏng manh kiểu Dashboard quản trị**: Mọi panel phải có nét viền đậm hoặc màu nền tương phản rõ rệt.
6. ❌ **Cấm lưới chấm / lưới ô cờ trang trí nền (AI Grid / Dot Matrix)**.
7. ❌ **Cấm dùng Emoji làm nhân vật hoặc icon UI**: Nhân vật phải vẽ bằng code vector, icon vẽ bằng SVG hoặc nét hoạt hình.
8. ❌ **Cấm ảnh do AI tạo hình lạc tông**: Không chèn các hình ảnh AI phong cách khác nhau.
9. ❌ **Cấm văn bản tiếng Anh giả lập (Lorem Ipsum)** hoặc câu từ vô hồn rập khuôn ("Khám phá ngay", "Giải pháp tối ưu"): 100% tiếng Việt tự nhiên, ấm cúng và vui tươi.
10. ❌ **Cấm trò đùa phản cảm**: Các tình huống tụt quần / váy phải luôn có lớp bảo hộ lịch sự bên trong (quần đùi chấm bi, short), có nút tắt mở trong cài đặt.

---

## 6. Quy Chuẩn Diễn Xuất Hoạt Họa Mode UFO (Phase 3 Impeccable Spec)

Mode UFO là chế độ bốc thăm chủ lực ("Ai Bị Hút?"), được thiết kế theo 5 giai đoạn hoạt hình tấu hài chuẩn mực:

1. **Giai đoạn A — Báo hiệu (~2s)**:
   - **Bóng UFO (Shadow Anticipation)**: Bóng râm elip to dần trên mặt đường vỉa hè (`WORLD_COLORS.strokePlum` với alpha tăng dần từ 0 đến 0.25).
   - **Đèn chớp**: 8 bóng đèn viền đĩa bay chớp nháy luân phiên theo 4 màu token: Vàng bơ (`butter`), Xanh bạc hà (`mint`), Hồng đào (`accentPink`), Hồng cánh sen (`accentLotus`).
   - **Phản ứng đám đông**: Tất cả nhân vật dừng bước đi ngang, ngẩng đầu nhìn lên trời (`rotation = -0.38 rad`).
   - **Bong bóng hoảng hốt**: Chuyển tạm thời sang câu thoại hoảng hốt dí dỏm bằng tiếng Việt tự nhiên (`"???"`, `"Ủa cái gì dợ?!"`, `"Á á á!"`, `"UFO tới rồi!"`, `"Cứu tui với!"`). Tuyệt đối chưa lộ ai sẽ là người bị bốc!

2. **Giai đoạn B — Hút thật (~2.4s)**:
   - **Chùm sáng phản trọng lực (Tractor Beam)**: Cone gradient 3 lớp mềm mại (vàng bơ ngoài, xanh mint giữa, kem sáng trong lõi) kết hợp vệt tiếp đất elip và 4 vòng xoáy năng lượng.
   - **Hạt xoáy (Swirl Particles)**: 35 hạt hoạt hình bao gồm trái tim (`heart`), lá cây (`leaf`), sao lấp lánh (`sparkle`) và bong bóng (`bubble`) xoáy ngược lên miệng đĩa bay.
   - **Camera Shake**: Rung lắc 3.8px có độ tắt dần tự nhiên (decay) trong 1400ms (tự động tắt khi bật giảm hiệu ứng trợ năng).
   - **Trọng lượng vật lý phân tầng**:
     - Vật nhẹ (chú chó nhỏ, xe đạp, thùng rác): Bị hút nhấc bổng 30-50px, xoay lắc nghiêng ngả.
     - Người đi bộ: Bồng bềnh bay lên 35-45px với độ lệch pha sinh học (`sin(t * 2.8 + offset)`).
     - Cây to, cột đèn, cửa tiệm: Rung rinh, nhấc nhẹ 5-10px biểu đạt sức hút cực mạnh của UFO.

3. **Giai đoạn C — Chốt & Tiếp Đất Đàn Hồi (~2.2s)**:
   - **Hút người trúng (Staggered Snatch)**: N người trúng bị hút vút vào bụng đĩa bay với nhịp điệu so le cách nhau 120-180ms (tránh tình trạng bay chùm vô hồn). Khi bị hút vút lên, nhân vật kéo giãn hoạt hình (`scale.y = 1.45`, `scale.x = 0.65`).
   - **Tiếp đất đàn hồi (Squash & Bounce)**: Những người không trúng và toàn bộ đồ vật rơi tự do xuống vỉa hè, chạm đất dẹp người (`scale.y = 0.7`, `scale.x = 1.25`), sau đó nảy tưng lên nhẹ (`scale.y = 1.05`) trước khi đứng vững trở lại.

4. **Giai đoạn D — Trò Đùa Trang Phục Hài Hước (Clothing Gags)**:
   - **Nam**: Quần dài tuột bay mất, xoay tít theo gió lốc; lộ quần đùi chấm bi. Mỗi người nam trong cùng một lượt được cấp một màu chấm bi độc nhất từ bảng 6 token màu.
   - **Nữ**: Gió hất váy với 6 biến thể khác nhau (`umbrella` xòe dù, `fan_spin` cánh quạt, `flag_flutter` cờ bay, `flip_up` úp che mặt, `wave` uốn sóng, `balloon` phồng bóng), chọn ngẫu nhiên và không lặp lại 2 lần liên tiếp. Luôn có quần bí/short bảo hộ bên trong.
   - **Khác/Trung tính**: Mũ beret / khăn quàng bay thẳng vào không trung.
   - **Nhân vật custom (sticker/meme/bò)**: Nhún nhảy, xoay tròn, squash & stretch tưng tưng, miễn trừ gag quần áo.

5. **Giai đoạn E — Reveal & Bay Màu (~1.2s)**:
   - **Buồng lái vòm kính**: Người trúng xuất hiện phía sau lớp kính vòm UFO với biểu cảm mắt xoay tít `@_@` vui nhộn.
   - **UFO Phóng đi**: Nhún lấy đà rồi vút thẳng lên không trung ngoài màn hình với gia tốc cực lớn.
   - **Màn hình kết quả**: Mở `ResultModal` hiển thị danh thiếp từng người trúng cùng câu thoại hài hước ngẫu nhiên.
   - **Hiệu ứng "Bay Màu"**: Nếu bật `removeAfterPick`, nhân vật bị loại trên phố sẽ nổ nhẹ chùm sao lấp lánh (star-burst poof) 4 màu pastel và mờ dần biến mất một cách cực kỳ dễ thương.

