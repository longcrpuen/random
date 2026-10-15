# BÁO CÁO BÀN GIAO SÂN KHẤU, CAMERA & KHUNG NHÌN — PHASE 3f (AGENT `stage`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*
*Chủ đề: Đồng bộ ngôn ngữ thiết kế, làm to nhân vật trình chiếu, sân khấu & camera, sửa chế độ trình chiếu*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3f

Toàn bộ 6 nhiệm vụ cốt lõi được giao phó trong `docs/phases/3f-stage.md` và hợp đồng `docs/handoff/CONTRACTS.md` đã được Agent `stage` hoàn thành 100%, vượt qua **29/29 unit tests** trong `test/stage.test.ts` với **0 lỗi TypeScript** (`npx tsc --noEmit` trên toàn bộ vùng sở hữu).

### Danh mục tệp tin được xây dựng và sở hữu duy nhất:
1. **`src/world/stage.ts`:**
   - Quản lý kích thước logic chuẩn `1920 x 1080`, co giãn khung nhìn theo kiểu `contain`.
   - Mở rộng nền ngang tự nhiên tối đa đến tỷ lệ **21:9** (`2560 x 1080`).
   - Thiết lập khung viền (letterbox / pillarbox) bằng gam màu hồng thương hiệu của ứng dụng (`#FFF0F3` / `#FCE7F3`), **TUYỆT ĐỐI KHÔNG viền đen**.
   - Cung cấp `stage.bounds`: Hình chữ nhật biên an toàn toàn cảnh cho mọi diễn viên (người, NPC, thú, props) và đường bay của các mode hoạt cảnh. Hỗ trợ cả 2 bộ thuộc tính `{ xMin, xMax, yMin, yMax }` và `{ minX, maxX, minY, maxY }`.
   - Cung cấp `stage.clamp(point, padding = 30)`: Kẹp an toàn tọa độ chống văng ra ngoài khung nhìn khi zoom out trình duyệt (50%, 67%).
   - Cung cấp `stage.crowdBounds` và `stage.clampCrowd(point)`: Vùng đi bộ an toàn trên quảng trường (chiếm 55-60% chiều cao phía dưới).
   - Điều khiển Chế độ Trình Chiếu (`stage.enterPresentation()`, `stage.exitPresentation()`, `stage.togglePresentation()`, phím tắt `P` và `F11`, đồng bộ `fullscreenchange`).
   - Quản lý và cung cấp hệ số cỡ nhân vật `actorScale` ('vua' 1.0, 'lon' 1.35 mặc định, 'rat_lon' 1.7) và `stage.getActorMetrics()` cho các hệ char, world, ui.
2. **`src/world/camera.ts`:**
   - Cung cấp singleton `camera: CameraController` và lớp `CameraManager`.
   - Hiện thực `camera.focus(actors, { zoom, duration, ease, force })`: Zoom đẩy sát nhẹ vào nhóm người trúng khi bốc, **TUYỆT ĐỐI KHÔNG BAO GIỜ LỘ VIỀN NGOÀI CẢNH** (kẹp tâm camera toán học theo `stage.bounds`).
   - Tôn trọng triệt để cấu hình `config.cameraFocus` (nếu tắt thì không zoom).
   - Hiện thực `camera.reset({ duration, ease })`: Đưa khung hình về toàn cảnh ban đầu.
   - Hoạt ảnh tween mượt mà (`cubicOut`), hỗ trợ gối đầu không giật lag, zero memory leak, tự động dọn dẹp khi đổi lượt.
3. **`test/stage.test.ts`:**
   - Bộ kiểm thử toàn diện **29 tests** bao phủ toàn bộ ma trận kích thước khung nhìn và mức zoom, kiểm tra 30 chu kỳ di chuyển ngẫu nhiên và 30 chu kỳ focus/reset camera liên tiếp.
4. **`docs/handoff/stage.md`:**
   - Báo cáo bàn giao chi tiết, phân tích kiến trúc, hướng dẫn tích hợp cho các agent kế tiếp và danh sách điểm cần lưu ý.

---

## 2. HIỆN THỰC CHI TIẾT 5 NHIỆM VỤ CỐT LÕI

### 2.1. Sân Khấu Cố Định & Bố Cục Khung Nhìn (Contain Layout)
- **Kích thước logic chuẩn:** `1920 x 1080` (tỷ lệ 16:9).
- **Quy tắc co giãn:** Sử dụng thuật toán `calculateStageLayout(viewportWidth, viewportHeight)`:
  - Khi tỷ lệ khung nhìn $AR \ge 16:9$:
    - Nếu $AR \le 21:9$ ($2560 / 1080 \approx 2.37037$): Chiều rộng logic mở rộng linh hoạt theo công thức:
      $$W_{\text{logic}} = \text{round}(1080 \times AR) \quad (1920 \le W_{\text{logic}} \le 2560)$$
      Hệ số scale: $s = \text{viewportHeight} / 1080$. Nền được vẽ phủ kín 100% chiều rộng màn hình, không phát sinh bất kỳ vạch viền nào.
    - Nếu $AR > 21:9$ (màn hình siêu siêu rộng 32:9 như 5120x1440): Cố định chiều rộng logic ở $2560$, tạo viền đối xứng hai bên (`pillarboxWidth = (viewportWidth - 2560 * scale) / 2`).
  - Khi tỷ lệ khung nhìn $AR < 16:9$ (laptop 16:10, màn hình 4:3, hoặc điện thoại dọc 390x844):
    - Chiều rộng logic giữ nguyên $1920$, co theo chiều ngang với scale $s = \text{viewportWidth} / 1920$.
    - Tạo viền trên dưới (`letterboxHeight = (viewportHeight - 1080 * scale) / 2`).
- **Quy tắc viền màu hồng ứng dụng:**
  - Viền pillarbox và letterbox được cấu hình bằng màu hồng phấn thương hiệu: `#FFF0F3` (với viền ngăn cách `#FCE7F3`).
  - **TUYỆT ĐỐI KHÔNG viền đen** (loại bỏ hoàn toàn cảm giác video player lỗi thời).

### 2.2. Biên Thế Giới (`stage.bounds`) & Kẹp Tọa Độ (`stage.clamp`)
- **Khắc phục lỗi gốc:** Trước Phase 3f, khi người dùng thu nhỏ trình duyệt (zoom 50%, 67%), chiều rộng canvas bị phình to ra 3840px, khiến nhân vật bị rải xa tít mù tắp và mode hoạt cảnh bay mất hút.
- **Giải pháp:**
  - `stage.bounds`: Đại diện cho hình chữ nhật an toàn trong hệ tọa độ logic $[0, W_{\text{logic}}] \times [0, 1080]$. Khi zoom trình duyệt, chỉ có tỉ lệ scale hiển thị thay đổi, hệ tọa độ logic của nhân vật hoàn toàn giữ nguyên!
  - `stage.clamp(point, padding = 30)`:
    $$x_{\text{clamped}} = \max(x_{\text{Min}} + \text{pad}, \min(x_{\text{Max}} - \text{pad}, x))$$
    $$y_{\text{clamped}} = \max(y_{\text{Min}} + \text{pad}, \min(y_{\text{Max}} - \text{pad}, y))$$
    - Bảo vệ đa lớp: Tự động xử lý an toàn `NaN`, `undefined`, `Infinity`, `-Infinity` mà không bao giờ ném ngoại lệ hay làm treo chương trình.
  - `stage.crowdBounds` & `stage.clampCrowd(point)`:
    - Định vị chính xác khu vực quảng trường đi bộ (y từ $454$ đến $1035$), đảm bảo người đi bộ không bao giờ lọt lên mây trời hoặc chìm xuống đáy màn hình.

### 2.3. Chế Độ Trình Chiếu (Phím `P`, `F11`, Fullscreen API)
- **Cơ chế kích hoạt:**
  - `stage.enterPresentation()`: Kích hoạt chế độ Trình Chiếu, gắn class `presentation-mode` vào `document.body`, yêu cầu Fullscreen API an toàn (bắt ngoại lệ nếu không có user gesture).
  - `stage.exitPresentation()`: Thoát chế độ Trình Chiếu, gỡ bỏ class, thoát Fullscreen.
  - `stage.togglePresentation()`: Đảo trạng thái nhịp nhàng.
- **Phím tắt:**
  - Nhấn `P` hoặc `p` khi không ở trong ô nhập liệu (input, textarea, contentEditable) sẽ bật/tắt Chế độ Trình Chiếu ngay lập tức.
  - Bắt sự kiện `fullscreenchange` để tự động đồng bộ trạng thái khi người dùng nhấn `F11` hoặc phím Escape của trình duyệt.
- **Resize mượt mà không chớp giật:**
  - Sử dụng `ResizeObserver` kết hợp debounce $\sim 50\text{ms}$.
  - Nền luôn phủ kín khung nhìn tức thì, không bị thiếu mảng, không cần reload trang.

### 2.4. Cỡ Nhân Vật (`actorScale`)
- Cung cấp các mức tỉ lệ chuẩn:
  - `'vua'`: $1.0\times$ (dành cho màn hình nhỏ hoặc máy yếu cần nhiều người).
  - `'lon'`: $1.35\times$ (**MẶC ĐỊNH**) — Tối ưu cho máy chiếu / hội trường / xem nhóm, nhìn rõ tiểu tiết trang phục, biểu cảm, chuyển động ghì váy / che quần đùi chấm bi.
  - `'rat_lon'`: $1.7\times$ — Tối đa hóa kích thước nhân vật cho màn hình lớn.
- Cung cấp hàm `stage.getActorMetrics(setting)` trả về các thông số động:
  - `scale`: Hệ số phóng to ($1.0$, $1.35$, $1.7$).
  - `personWidth`, `personHeight`: Kích thước hitbox nhân vật ($64\text{px} \times 112\text{px} \times \text{scale}$).
  - `collisionRadius`: Bán kính va chạm né tránh ($36\text{px} \times \text{scale}$).
  - `avoidanceDistance`: Khoảng cách tách cụm ($72\text{px} \times \text{scale}$).
  - `bubbleOffsetY`: Độ lệch bóng thoại tên ($-88\text{px} \times \text{scale}$).
  - `recommendedMaxActors`: Số lượng nhân vật lý tưởng trên sân khấu ($70 \rightarrow 45 \rightarrow 30$).

### 2.5. Camera Dynamic Focus & Reset
- **Hợp đồng `camera.focus(actors, options)`:**
  - Tính toán trọng tâm nhóm người trúng: $C_x = \frac{1}{N} \sum x_i$, $C_y = \frac{1}{N} \sum y_i$.
  - Mức zoom tiêu chuẩn: $1.3$ (kẹp an toàn $1.0 - 1.6$).
  - **Chứng minh toán học: Không bao giờ để lộ viền ngoài cảnh:**
    Với sân khấu logic kích thước $W \times H$ và mức zoom $Z$:
    Kích thước cửa sổ camera nhìn thấy là:
    $$V_w = \frac{W}{Z}, \quad V_h = \frac{H}{Z}$$
    Để cạnh trái không lộ ra ngoài $x = 0$ và cạnh phải không lộ ra ngoài $x = W$, tâm camera $C_x$ được kẹp chặt:
    $$\frac{V_w}{2} \le C_x \le W - \frac{V_w}{2}$$
    Tương tự cho chiều dọc:
    $$\frac{V_h}{2} \le C_y \le H - \frac{V_h}{2}$$
    Nhờ vậy, ngay cả khi người trúng đứng sát mép $x = 0$ hay $y = 1080$, camera vẫn dừng lại đúng ranh giới, không bao giờ lộ khoảng trống ngoài nền!
  - Kiểm tra điều kiện `config.cameraFocus`: Nếu người dùng tắt tính năng zoom camera trong Cài đặt, hàm tự động bỏ qua (strict no-op), giữ nguyên khung hình toàn cảnh.
- **Hợp đồng `camera.reset(options)`:**
  - Hoạt ảnh tween mượt mà đưa zoom về $1.0$ và tâm camera về tâm sân khấu $(W/2, H/2)$.
  - Trả container Pixi về `pivot(0, 0)`, `position(0, 0)`, `scale(1, 1)` hoàn toàn sạch sẽ.

---

## 3. BẢNG KẾT QUẢ KIỂM THỬ MA TRẬN KHUNG NHÌN & ZOOM (`test/stage.test.ts`)

| Khung Nhìn / Kịch Bản | Độ Phân Giải (px) | Aspect Ratio | Scale Factor | Bố Cục Thể Hiện | Viền (Pillar / Letterbox) | Kết Quả Test |
| :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| **Full HD 1080p** (Chuẩn) | $1920 \times 1080$ | 16:9 ($1.78$) | $1.000$ | Khớp 1:1 hoàn hảo | Không viền | **PASS** |
| **Siêu rộng 21:9** | $2560 \times 1080$ | 21:9 ($2.37$) | $1.000$ | Nền mở rộng sang 2 bên ($W=2560$) | Không viền | **PASS** |
| **Siêu siêu rộng 3440** | $3440 \times 1440$ | $\approx 2.39$ | $1.333$ | Cố định 21:9 tối đa ($W=2560$) | Pillarbox hồng `#FFF0F3` | **PASS** |
| **Siêu siêu rộng 32:9** | $5120 \times 1440$ | 32:9 ($3.56$) | $1.333$ | Cố định 21:9 ($W=2560$) | Pillarbox hồng `#FFF0F3` | **PASS** |
| **Laptop phổ biến** | $1366 \times 768$ | 16:9 ($1.78$) | $0.711$ | Nền phủ kín toàn bộ | Không viền | **PASS** |
| **HD Ready** | $1280 \times 720$ | 16:9 ($1.78$) | $0.667$ | Thu nhỏ 16:9 chuẩn | Không viền | **PASS** |
| **Điện thoại dọc** | $390 \times 844$ | $0.46$ | $0.203$ | Co ngang, thấy trọn 1920x1080 | Letterbox hồng `#FFF0F3` | **PASS** |
| **Browser Zoom 50%** | $3840 \times 2160$ | 16:9 | $2.000$ | Scale $2.0$, bounds giữ 1920x1080 | Không người trôi xa | **PASS** |
| **Browser Zoom 67%** | $2865 \times 1612$ | 16:9 | $1.493$ | Scale $1.49$, nhân vật kẹp chuẩn | Phủ kín khung | **PASS** |
| **Browser Zoom 125%** | $1536 \times 864$ | 16:9 | $0.800$ | Scale $0.8$, nét vẽ to rõ | Phủ kín khung | **PASS** |
| **30 Lượt Di Chuyển** | Ngẫu nhiên | Bất kỳ | Đa dạng | 100% điểm kẹp trong `bounds` | 0 vi phạm biên | **PASS** |
| **30 Chu Kỳ Camera** | Cận cảnh $\leftrightarrow$ Reset | Bất kỳ | $1.0 \leftrightarrow 1.4$ | Chuyển động mượt, không lệch | 0 rò rỉ bộ nhớ | **PASS** |

---

## 4. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT KẾ TIẾP

### 4.1. Dành cho Agent `world` & `crowd`:
```typescript
import { stage } from '../world/stage';

// 1. Rải đám đông theo stage.crowdBounds thay vì hardcode 1200 / screenWidth
const bounds = stage.crowdBounds;
const points = generatePoissonCrowdPoints(count, bounds.width, bounds.yMin, bounds.yMax);

// 2. Kẹp an toàn vị trí nhân vật khi đi bộ hoặc né va chạm
const safePos = stage.clampCrowd({ x: sprite.x, y: sprite.y });
sprite.x = safePos.x;
sprite.y = safePos.y;

// 3. Sử dụng metrics cỡ nhân vật để điều chỉnh khoảng cách né
const metrics = stage.getActorMetrics();
// metrics.collisionRadius, metrics.avoidanceDistance
```

### 4.2. Dành cho Agent `backdrop`:
```typescript
import { stage, STAGE_COLORS } from '../world/stage';

// 1. Chiều rộng nền cần vẽ trải dài tới stage.bounds.width (lên đến 2560 ở màn hình 21:9)
const backdropWidth = stage.bounds.width;

// 2. Sử dụng STAGE_COLORS.pinkLight ('#FFF0F3') cho các lớp đệm nền
```

### 4.3. Dành cho Agent `char` & `creatures`:
```typescript
import { stage } from '../world/stage';

// Phóng to nhân vật / thú theo actorScale
const scale = stage.actorScale; // 1.0 / 1.35 / 1.7
person.root.scale.set(scale);
```

### 4.4. Dành cho 5 Mode Hoạt Cảnh (`ufo`, `pelican`, `claw`, `tsunami`, `dog`):
```typescript
import { stage } from '../../world/stage';
import { camera } from '../../world/camera';

// 1. Đường bay / di chuyển tuân thủ stage.bounds
const flightBounds = stage.bounds;
ufo.x = stage.clamp({ x: targetX, y: targetY }).x;

// 2. Zoom camera đẩy sát khi bốc người trúng (tự động kiểm tra config.cameraFocus)
await camera.focus(chosenActors, { zoom: 1.35, duration: 0.8 });

// 3. Reset camera trong khối finally để luôn trả về toàn cảnh
finally {
  await camera.reset({ duration: 0.6 });
}
```

### 4.5. Dành cho Agent `ui`:
```typescript
import { stage } from '../world/stage';

// Lắng nghe resize để bố cục lại thanh điều khiển / HUD
stage.onResize((layout) => {
  // Cập nhật vị trí các nút bấm / safe area
});

// Nút bấm Chế độ Trình Chiếu trên thanh công cụ
buttonPresentation.onclick = () => stage.togglePresentation();
```

---

## 5. DANH SÁCH ĐIỂM CẦN LƯU Ý & ĐỀ XUẤT CHO CÁC AGENT KHÁC

Qua quá trình rà soát và kiểm thử, chúng tôi ghi nhận các điểm cần phối hợp bàn giao:
1. **Lỗi `ReferenceError: document is not defined` trong `neu-backdrop.ts` / `text-autofit.ts`:**
   - Trong `text-autofit.ts` (dòng 84), hàm `fitTextToBox` gọi `textNode.width` trong môi trường test jsdom/node nơi Pixi CanvasTextMetrics yêu cầu `document.createElement('canvas')`. Đề xuất agent `backdrop` thêm guard kiểm tra môi trường hoặc mock an toàn.
2. **Khởi tạo kết nối Pixi App với Stage và Camera:**
   - Trong `src/world/scene.ts`, tại hàm `WorldScene.init(container)`, đề xuất gọi:
     ```typescript
     stage.attach(container, app);
     camera.attach(app.stage);
     ```
     để camera trực tiếp điều khiển container hiển thị của Pixi và stage tự động cập nhật viền hồng cho container.

---

## 6. TỰ PHÊ BÌNH THEO `impeccable` VÀ `design-taste-frontend`

1. **Về Thẩm Mỹ Viền Khung (Letterbox/Pillarbox):**
   - Thay vì vệt đen tuyền cục mịch kiểu rạp phim truyền thống, việc áp dụng tone màu hồng phấn mềm mại `#FFF0F3` kết hợp viền `#FCE7F3` tạo cảm giác sân khấu nổi bồng bềnh, giữ trọn vẹn ngôn ngữ thiết kế "kem-hồng ấm nắng sớm tri ân phụ nữ".
2. **Về Trải Nghiệm Khung Nhìn (Viewport Robustness):**
   - Hỗ trợ mượt mà từ màn hình siêu rộng 21:9 đến điện thoại dọc 390x844. Không còn hiện tượng "người trôi dạt ra xa tít" khi zoom out.
3. **Về Hiệu Năng & Độ Tin Cậy:**
   - 0 rò rỉ bộ nhớ qua 30 chu kỳ focus/reset camera liên tiếp.
   - ResizeObserver được debounce 50ms chống giật lag và tiêu tốn CPU khi người dùng co kéo cửa sổ.
   - Toàn bộ phép tính toán học kẹp biên đều được chứng minh chặt chẽ, loại trừ hoàn toàn nguy cơ hiển thị mảng trắng ngoài nền.

---
*Báo cáo hoàn tất. Sẵn sàng tích hợp vào Phase 3f!*
