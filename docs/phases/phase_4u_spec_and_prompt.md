# ĐẶC TẢ KỸ THUẬT, BÁO CÁO KIỂM TOÁN BUG/LOOP/LOGIC & BỘ PROMPT TỐI ƯU CUỐI CÙNG — TIẾN TRÌNH PHASE 4.U MASTER (CHỐT HẠ TRƯỚC KHI DEPLOY WEB: ĐỒNG BỘ 2 THƯ MỤC `custom/`, CHỐNG TREO LOOP `rAF` KHI ẨN TAB & CHỐNG LẶP VÔ HẠN RNG/MÀU SẮC, SỬA BẪY CACHE SERVICE WORKER `sw.js` + AUDIO `.m4a` & ĐÓNG GÓI CẤU HÌNH PRODUCTION `netlify.toml` / `vite.config.ts`)

> **Quy ước đường dẫn & Kỷ luật tích `[x]` bắt buộc trong dự án:**
>
> * **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4U_SPEC_AND_PROMPT.md`**
> * **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4U.md`**
> * **Lưu ý Shell trên Windows PowerShell**: Sử dụng dấu `;` (hoặc chạy từng lệnh riêng) thay vì `&&` để tương thích 100% với mọi phiên bản Windows PowerShell.
> * **QUY TẮC BẤT KHẢ XÂM PHẠM**: **XONG TASK NÀO PHẢI TÍCH `[x]` VÀO Ô ĐẤY LUÔN TRONG `docs/handoff/PROGRESS_PHASE_4U.md` NGAY LẬP TỨC** trước khi chuyển sang sửa task tiếp theo! Tuyệt đối cấm làm gộp nhiều task rồi mới tích một thể ở cuối!

---

## PHẦN 1: LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT (ANTIGRAVITY)

Sao chép toàn bộ khối lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.U MASTER (6 HẠNG MỤC KIỂM TOÁN BUG, LOOP, LOGIC CUỐI CÙNG & ĐÓNG GÓI PRODUCTION SẴN SÀNG ĐẨY LÊN NETLIFY — TÍCH `[x]` TỨC THỜI TỪNG TASK):**
>
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
>
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4U_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
>
> 2. **Khởi tạo File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4U.md`) & KỶ LUẬT TÍCH `[x]` NGAY KHI XONG TỪNG TASK:**
>    * Tạo ngay file `docs/handoff/PROGRESS_PHASE_4U.md` với bảng 6 hạng mục (`4U-01` đến `4U-06`) theo đúng mẫu trong Phần 4 của `docs/phases/PHASE_4U_SPEC_AND_PROMPT.md`.
>    * **BẮT BUỘC**: Trước khi làm mục nào phải đổi trạng thái mục đó sang `[/]`; **NGAY KHI VỪA SỬA XONG MỤC ĐÓ, PHẢI MỞ FILE `docs/handoff/PROGRESS_PHASE_4U.md` TÍCH `[x]` VÀO Ô ĐẤY LUÔN** rồi mới được phép chuyển sang mục kế tiếp!
>    * **Lưu ý lệnh trên PowerShell**: Khi chạy lệnh kiểm tra trên Windows PowerShell, tuyệt đối **KHÔNG dùng toán tử `&&`**; hãy chạy từng lệnh riêng biệt hoặc nối bằng dấu chấm phẩy `;`.
>
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Phần 3 của `docs/phases/PHASE_4U_SPEC_AND_PROMPT.md` cho cả 6 hạng mục:**
>    * **`4U-01` (`custom/*` vs `src/custom/*` — Hợp nhất Nguồn Dữ Liệu Duy Nhất [`Single Source of Truth`] cho Thoại Con Bò & Nhạc Nền Custom):**
>      + **Phát hiện kiểm toán cấu trúc**: Hiện trong dự án đang tồn tại **2 thư mục `custom` song song**: một ở thư mục gốc (`custom/background-music.ts`, `custom/cow-dialogue.ts`, `custom/index.ts`) và một ở trong `src/` (`src/custom/background-music.ts`, `src/custom/cow-dialogue.ts`, `src/custom/index.ts`). Nếu người dùng sửa câu thoại con bò hoặc thêm bài nhạc ở một nơi mà `src/` lại import từ nơi kia thì thay đổi sẽ không có tác dụng (hoặc bị lệch dữ liệu)!
>      + **Cách sửa bắt buộc**:
>        1. So sánh nội dung giữa `custom/` (gốc) và `src/custom/`. Giữ bản đầy đủ nhất (bao gồm cả track nhạc `public/audio/bgm/edcptk.m4a` và toàn bộ câu thoại custom của con bò) ở `src/custom/`.
>        2. Biến các file trong `custom/` ở thư mục gốc (`custom/index.ts`, `custom/cow-dialogue.ts`, `custom/background-music.ts`) thành các module **re-export trực tiếp** từ `../src/custom/...` (hoặc ngược lại cho `src/custom/` re-export từ `../../custom/...` kèm cấu hình `vite.config.ts`) để **dù người dùng sửa ở `custom/` hay `src/custom/` thì 100% dữ liệu đều đồng bộ tuyệt đối**!
>
>    * **`4U-02` (`src/modes/pelican/index.ts`, `src/modes/claw/index.ts`, `src/modes/ufo/index.ts`, `src/modes/tsunami/index.ts`, `src/modes/aura-dog/index.ts`, `src/world/scene.ts` — Chống Treo Vòng Lặp `requestAnimationFrame` Khi Ẩn Tab Trình Duyệt & Kẹp `delta` Chống Văng Tọa Độ Vật Lý):**
>      + **Phát hiện kiểm toán Loop & Async**:
>        1. Trong cả 5 mode (`pelican`, `claw`, `ufo`, `tsunami`, `aura-dog`), các hàm chạy pha hoạt ảnh (`runUninterruptiblePelicanPhase`, `runClawPhaseMs`, `runTimelineStep`...) đang dùng `requestAnimationFrame(step)` thuần túy. Trên trình duyệt thật, nếu người thuyết trình bấm `"Bốc!"` rồi vô tình `Alt+Tab` sang cửa sổ khác (làm `document.hidden === true`), trình duyệt sẽ **đóng băng hoàn toàn `requestAnimationFrame`**, khiến Promise của lượt bốc bị treo lơ lửng; hoặc khi quay lại tab sau vài giây, `delta` của Pixi Ticker vọt lên hàng trăm frame làm nhân vật bay văng khỏi màn hình!
>        2. Nếu một vòng bốc bị hủy sớm qua `abortSignal`, vòng lặp `rAF` cần thoát ngay lập tức để không chạy ngầm tốn CPU.
>      + **Cách sửa bắt buộc**:
>        1. Trong mọi hàm `runPhaseMs(durationMs, onTick, abortSignal)` của 5 mode:
>           - Kiểm tra `if (abortSignal?.aborted) { resolve(); return; }` ở đầu mỗi bước.
>           - Khi `typeof document !== 'undefined' && document.hidden === true`, tự động chuyển sang `setTimeout(step, 32)` thay vì đợi `requestAnimationFrame` bị đóng băng, đảm bảo lượt bốc không bao giờ bị treo cứng khi ẩn tab!
>        2. Trong `WorldScene.update(delta)` (`src/world/scene.ts`) và `PersonSprite.update(delta)` (`src/world/person-sprite.ts`):
>           - Kẹp chặt `const safeDelta = Math.min(Math.max(0.01, delta), 2.5);` ở ngay đầu hàm `update()` để khi người dùng chuyển tab quay lại, nhân vật trên phố vẫn đi bộ mượt mà, tuyệt đối không bị nhảy vọt tọa độ (`teleport`)!
>
>    * **`4U-03` (`src/core/rng.ts`, `src/core/shuffle-bag.ts`, `src/world/character-builder.ts` — Khóa An Toàn Chống Lặp Vô Hạn [`Infinite Loop Guards`] & Sửa Logic Bốc Thiếu Giới Tính Khi Hết Người):**
>      + **Phát hiện kiểm toán Logic & Vòng lặp**:
>        1. **Logic ghép cặp giới tính (`pickRandomPersons` trong `src/core/rng.ts`)**: Khi người dùng bật điều kiện `pair_mf` (`1 Nam - 1 Nữ`), `only_female` (`Chỉ Nữ`), `only_male` (`Chỉ Nam`) hoặc `custom_quota` (`X Nam + Y Nữ`), nếu danh sách người còn sống (`alivePersons`) trên phố chỉ còn toàn Nam (0 Nữ) hoặc số lượng Nam/Nữ còn sống ít hơn số lượng yêu cầu, bất kỳ vòng lặp `while` tìm kiếm ngẫu nhiên nào không có điều kiện thoát chắc chắn sẽ gây **Treo Đơ Trình Duyệt (Infinite Loop)**!
>        2. **Vòng lặp `while` chọn màu khác biệt (`enforceDistinctHairShirtBottomColors` trong `src/world/character-builder.ts`)**: Cần khóa giới hạn số bước lặp tối đa `MAX_COLOR_STEPS = 12` để đảm bảo dừng trong $O(1)$ với mọi bảng màu.
>      + **Cách sửa bắt buộc**:
>        1. Trong `src/core/rng.ts`, cài đặt thuật toán **Phân Nhóm Một Lượt Không Lặp (`Single-Pass Deterministic Quota Allocation with Graceful Fallback`)**:
>           - Tách `aliveEligible` thành `males`, `females`, `others` trong đúng 1 vòng duyệt `for` ($O(N)$).
>           - Rút ngẫu nhiên có trọng số (Weighted Reservoir Sampling Efraimidis–Spirakis, không dùng `while` thử-sai!) từ từng nhóm theo đúng hạn ngạch (`quotaMale`, `quotaFemale`).
>           - Nếu một nhóm không đủ người để lấp đầy hạn ngạch, **tự động bù số suất còn thiếu từ các người còn sống của nhóm còn lại** trong 1 lượt rút duy nhất để **luôn trả về đủ `min(pickCount, aliveEligible.length)` người trong $O(N \log N)$, 0% nguy cơ lặp vô hạn!**
>
>    * **`4U-04` (`public/sw.js`, `src/audio/bgm-manager.ts` — Sửa Bẫy Cache Service Worker `sw.js` Khi Đẩy Lên Netlify & Tương Thích File Audio `.m4a`):**
>      + **Phát hiện kiểm toán Production / Web Hosting**:
>        1. Dự án có file `public/sw.js` (Service Worker) và file nhạc `public/audio/bgm/edcptk.m4a`.
>        2. **Bẫy chết người khi đưa lên Netlify**: Nếu `public/sw.js` dùng chiến lược *Cache-First* cho `index.html` hoặc chặn các request có header `Range: bytes=...` (trình duyệt luôn gửi HTTP `206 Partial Content Range` khi phát file âm thanh `.m4a`/`.mp3` và các URL `blob:`/`data:`), thì:
>           - Khi bạn cập nhật code mới lên Netlify, trình duyệt của người dùng vẫn giữ `index.html` cũ trỏ tới file `.js` đã xóa $\rightarrow$ **Màn hình trắng xóa (White Screen of Death)**!
>           - File nhạc nền `edcptk.m4a` hoặc nhạc tải từ máy (`blob:`) sẽ bị lỗi không phát được trên Safari/Chrome khi Service Worker can thiệp vào stream audio!
>      + **Cách sửa bắt buộc trong `public/sw.js`**:
>        1. Bỏ qua ngay lập tức (`return;` để trình duyệt tự xử lý trực tiếp) đối với:
>           - Mọi request không phải `GET` hoặc có scheme khác `http:`/`https:` (như `blob:`, `data:`, `chrome-extension:`).
>           - Mọi request có header `Range` hoặc đường dẫn kết thúc bằng `.m4a`, `.mp3`, `.wav`, `.ogg` (đảm bảo nhạc nền `edcptk.m4a` phát mượt 100% trên mọi trình duyệt!).
>        2. Áp dụng chiến lược **Network-First (Ưu tiên mạng, chỉ dùng cache khi mất mạng)** cho `index.html` và các tài nguyên điều hướng (`request.mode === 'navigate'`), kèm `self.skipWaiting()` và `self.clients.claim()` + tự động xóa sạch các cache đời cũ trong sự kiện `activate`!
>
>    * **`4U-05` (`netlify.toml` [MỚI], `vite.config.ts`, `index.html` — Tạo Cấu Hình Chuẩn Cho Netlify & Tối Ưu Hóa Đóng Gói Production Build):**
>      + Tạo ngay file **`netlify.toml`** ở thư mục gốc của dự án:
>        - Khai báo chuẩn `command = "npm run build"`, `publish = "dist"`, `NODE_VERSION = "20"`.
>        - Cấu hình Header chống lưu cache cũ cho `/index.html` và `/sw.js` (`Cache-Control: no-cache, no-store, must-revalidate`), cache dài hạn 1 năm cho `/assets/*`, thêm MIME chuẩn cho `.webmanifest` và `.m4a`, kèm SPA redirect `/* -> /index.html (200)`.
>      + Trong `vite.config.ts`:
>        - Tối ưu `build.rollupOptions.output.manualChunks` tách riêng `pixi.js` thành chunk độc lập (`vendor-pixi`) để tải song song siêu tốc và đặt `chunkSizeWarningLimit: 1500`.
>
>    * **`4U-06` (`test/phase4u-final-audit-loop-and-deploy.test.ts` — Bộ Unit Test Kiểm Chứng Tổng Thể Trước Khi Lên Web):**
>      + Viết bộ test tự động kiểm tra:
>        1. Đồng bộ 100% dữ liệu giữa `custom/` và `src/custom/`.
>        2. `pickRandomPersons` xử lý mượt mọi trường hợp cực hạn (0 Nam, 0 Nữ, thiếu người, `pickCount > alive.length`) trong $< 5\text{ms}$, không bao giờ treo loop.
>        3. Kẹp `delta` an toàn trong `PersonSprite.update()` và các mode thoát sạch khi `abortSignal` kích hoạt.
>        4. File `netlify.toml` và `public/sw.js` tồn tại và cấu hình đúng chuẩn Production.
>      + Chạy pass 100% `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run`.
>
> 4. **Nghiệm thu:** Chạy lần lượt `npx tsc --noEmit`; `npm run lint`; `npm run build`; `npx vitest run` và xác nhận 6/6 hạng mục trong `docs/handoff/PROGRESS_PHASE_4U.md` đã được tích `[x]`.

---

## PHẦN 2: BÁO CÁO KIỂM TOÁN TOÀN DIỆN (BUG, LOOP, LOGIC & RỦI RO KHI ĐẨY LÊN WEB)

Qua rà soát toàn bộ cấu trúc cây thư mục dự án (`FINAL_WEBAPP_CODEBASE_SNAPSHOT.txt`) và chuỗi logic từ Phase 3 đến Phase 4.T, dưới đây là **5 điểm tiềm ẩn rủi ro cuối cùng** được phát hiện và khóa chặt trong **Phase 4.U**:

| Mã | Loại vấn đề | Phát hiện thực tế trong Codebase | Giải pháp khóa an toàn tuyệt đối (Phase 4.U) |
| :---: | :---: | :--- | :--- |
| **`4U-01`** | **Bug Cấu trúc (Trùng lặp 2 thư mục `custom`)** | • Trong cây thư mục có cả `custom/background-music.ts`, `custom/cow-dialogue.ts`, `custom/index.ts` (ở gốc) VÀ `src/custom/background-music.ts`, `src/custom/cow-dialogue.ts`, `src/custom/index.ts` (trong `src/`).<br>• Nếu sửa file ở thư mục `custom/` ngoài gốc mà code trong `src/` lại import `./custom`, nội dung sửa sẽ không được cập nhật vào bản build! | • Hợp nhất thành **1 nguồn dữ liệu duy nhất (Single Source of Truth)**: Cho `custom/` và `src/custom/` re-export trực tiếp lẫn nhau để sửa ở bất kỳ đâu cũng ăn ngay 100%. |
| **`4U-02`** | **Rủi ro Treo Loop & Văng Vật Lý khi `Alt+Tab`** | • Các vòng lặp pha trong 5 mode dùng `requestAnimationFrame`. Khi người dùng ẩn tab trình duyệt (`document.hidden === true`), `rAF` bị trình duyệt tạm dừng hoàn toàn làm treo Promise lượt bốc.<br>• Khi mở lại tab, `delta` tăng vọt làm `x += vx * delta` nhảy vọt ra ngoài biên. | • Tự động chuyển sang `setTimeout(32ms)` khi `document.hidden === true` để vòng bốc luôn hoàn tất đúng hạn.<br>• Kẹp `delta <= 2.5` ở đầu `WorldScene.update()` và `PersonSprite.update()`. |
| **`4U-03`** | **Lỗi Logic Cực Hạn (Khi cạn người 1 giới tính)** | • Khi chọn chế độ `1 Nam - 1 Nữ`, `Chỉ Nữ`, `Chỉ Nam` hoặc `X Nam + Y Nữ`, đến các vòng cuối khi danh sách sống không còn đủ số Nam hoặc Nữ yêu cầu, nếu dùng vòng lặp tìm kiếm sẽ bị kẹt hoặc trả về thiếu người. | • Dùng thuật toán **Phân Nhóm 1 Lượt + Tự Động Bù Suất Còn Thiếu (Graceful Quota Fallback)** không dùng vòng lặp `while`, đảm bảo luôn chạy trong $O(N \log N)$. |
| **`4U-04`** | **Bẫy Cache `sw.js` & Lỗi Nhạc `.m4a` trên Web** | • `public/sw.js` nếu cache cứng `index.html` hoặc chặn stream `Range` của file nhạc `public/audio/bgm/edcptk.m4a` sẽ gây lỗi trắng trang sau khi update bản mới lên Netlify hoặc mất tiếng nhạc nền trên Safari/iOS. | • Cấu hình `public/sw.js` bỏ qua mọi request audio (`.m4a`, `.mp3`, `Range`, `blob:`) và dùng **Network-First** cho `index.html`. |
| **`4U-05`** | **Thiếu cấu hình Deploy Netlify (`netlify.toml`)** | • Chưa có file `netlify.toml` định nghĩa sẵn lệnh build, thư mục `dist`, và header chống cache `sw.js` / `index.html`. | • Tạo sẵn `netlify.toml` chuẩn mực ở thư mục gốc và tách chunk `pixi.js` trong `vite.config.ts`. |

---

## PHẦN 3: CODE MẪU CHI TIẾT CHO TỪNG HẠNG MỤC (PHASE 4.U)

### 3.1. Code mẫu `4U-01`: Hợp Nhất 2 Thư Mục `custom/` (Gốc) & `src/custom/` (`custom/index.ts`, `custom/cow-dialogue.ts`, `custom/background-music.ts`)

```typescript
// 1. Kiểm tra nội dung trong `custom/` (gốc) và `src/custom/`:
// Hợp nhất toàn bộ danh sách câu thoại con bò và danh sách nhạc nền (bao gồm cả '/audio/bgm/edcptk.m4a')
// vào `src/custom/cow-dialogue.ts`, `src/custom/background-music.ts`, `src/custom/index.ts`.

// 2. Tại thư mục gốc `custom/cow-dialogue.ts`:
export * from '../src/custom/cow-dialogue';

// 3. Tại thư mục gốc `custom/background-music.ts`:
export * from '../src/custom/background-music';

// 4. Tại thư mục gốc `custom/index.ts`:
export * from '../src/custom/index';
```

*(Lưu ý: Nếu người dùng đang để dữ liệu mới nhất ở `custom/` ngoài thư mục gốc, hãy copy toàn bộ dữ liệu mới nhất đó vào `src/custom/` trước, hoặc cho `src/custom/*` export ngược từ `../../custom/*` để cả 2 nơi luôn trỏ về cùng 1 nguồn duy nhất!)*

---

### 3.2. Code mẫu `4U-02`: Chống Treo Vòng Lặp `rAF` Khi Ẩn Tab & Kẹp `delta` An Toàn (`src/modes/*`, `src/world/scene.ts`, `src/world/person-sprite.ts`)

```typescript
// 1. Helper chạy Phase hoạt ảnh an toàn tuyệt đối (Không bao giờ treo khi người dùng Alt+Tab ẩn trình duyệt!):
export function runSafeAnimationPhase(
  durationMs: number,
  onTick: (elapsedMs: number, elapsedSec: number) => void,
  abortSignal?: AbortSignal
): Promise<void> {
  const safeDurationMs = Math.max(50, Math.min(90000, durationMs));
  return new Promise<void>((resolve) => {
    const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
    let finished = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let rafId: number | null = null;

    const cleanup = () => {
      if (timerId !== null) clearTimeout(timerId);
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
    };

    // Bảo hiểm cứng (Hard Watchdog Ceiling): Dù tab bị đóng băng hoàn toàn bởi OS,
    // Promise vẫn tự động hoàn tất sau safeDurationMs + 1500ms, tuyệt đối không bao giờ treo app!
    const watchdogId = setTimeout(() => {
      if (!finished) {
        finished = true;
        cleanup();
        try {
          onTick(safeDurationMs, safeDurationMs * 0.001);
        } catch {
          // ignore
        }
        resolve();
      }
    }, safeDurationMs + 1500);

    const step = () => {
      if (finished) return;
      if (abortSignal?.aborted) {
        finished = true;
        clearTimeout(watchdogId);
        cleanup();
        resolve();
        return;
      }

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      const elapsedMs = Math.max(0, now - startTime);
      const elapsedSec = elapsedMs * 0.001;

      try {
        onTick(Math.min(elapsedMs, safeDurationMs), elapsedSec);
      } catch (err) {
        console.warn('[SafeAnimationPhase tick caught]', err);
      }

      if (elapsedMs >= safeDurationMs) {
        finished = true;
        clearTimeout(watchdogId);
        cleanup();
        try {
          onTick(safeDurationMs, safeDurationMs * 0.001);
        } catch {
          // ignore
        }
        resolve();
        return;
      }

      // Nếu tab đang bị ẩn (document.hidden === true), requestAnimationFrame sẽ bị dừng bởi trình duyệt ->
      // Tự động dùng setTimeout(32ms) để hoạt ảnh vẫn trôi đúng thời gian thực!
      const isTabHidden = typeof document !== 'undefined' && document.hidden === true;
      if (!isTabHidden && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(step);
      } else {
        timerId = setTimeout(step, 32);
      }
    };

    step();
  });
}
```

```typescript
// 2. Trong src/world/person-sprite.ts & src/world/scene.ts:
// Ngay dòng đầu tiên của hàm update(delta, ...):
delta = Number.isFinite(delta) ? Math.min(Math.max(0.01, delta), 2.5) : 1.0;
```

---

### 3.3. Code mẫu `4U-03`: Khóa An Toàn Thuật Toán Bốc Theo Điều Kiện Giới Tính — Không Dùng Vòng Lặp `while`, Tự Động Bù Suất Khi Thiếu Người (`src/core/rng.ts`)

```typescript
// Trong src/core/rng.ts — Đảm bảo hàm bốc theo điều kiện (1 Nam 1 Nữ, Chỉ Nữ, Chỉ Nam, X Nam + Y Nữ)
// chạy trong đúng 1 lượt phân nhóm O(N log N), 0 dùng vòng lặp while thử-sai, không bao giờ treo khi thiếu giới tính:

export function pickWithGenderConditionSafe(
  candidates: Person[],
  count: number,
  mode: PickConditionMode = 'none',
  customMinMale = 1,
  customMinFemale = 1,
  pickWeightedFn: (pool: Person[], k: number) => Person[]
): Person[] {
  const eligible = candidates.filter((p) => p.alive && (p.weight ?? 1) > 0);
  const targetCount = Math.min(Math.max(1, count), eligible.length);
  if (targetCount === 0) return [];
  if (mode === 'none' || (targetCount === 1 && mode === 'pair_mf')) {
    return pickWeightedFn(eligible, targetCount);
  }

  const males = eligible.filter((p) => p.gender === 'nam');
  const females = eligible.filter((p) => p.gender === 'nu');

  let desiredMales = 0;
  let desiredFemales = 0;

  switch (mode) {
    case 'only_female':
      desiredFemales = targetCount;
      break;
    case 'only_male':
      desiredMales = targetCount;
      break;
    case 'pair_mf':
      desiredMales = Math.floor(targetCount / 2);
      desiredFemales = Math.floor(targetCount / 2);
      break;
    case 'custom_quota':
      desiredMales = Math.min(targetCount, Math.max(0, customMinMale));
      desiredFemales = Math.min(Math.max(0, targetCount - desiredMales), Math.max(0, customMinFemale));
      break;
  }

  const pickedMales = pickWeightedFn(males, Math.min(desiredMales, males.length));
  const pickedFemales = pickWeightedFn(females, Math.min(desiredFemales, females.length));

  const selectedIds = new Set<string>([
    ...pickedMales.map((p) => p.id),
    ...pickedFemales.map((p) => p.id),
  ]);

  const result: Person[] = [...pickedMales, ...pickedFemales];

  // Nếu còn thiếu suất (do số lẻ hoặc do một giới tính đã hết người trên phố),
  // tự động bù từ những người còn lại trong `eligible` chỉ bằng 1 lần rút duy nhất:
  const remainingNeeded = targetCount - result.length;
  if (remainingNeeded > 0) {
    const remainingPool = eligible.filter((p) => !selectedIds.has(p.id));
    constfallbackPicks = pickWeightedFn(remainingPool, Math.min(remainingNeeded, remainingPool.length));
    result.push(...fallbackPicks);
  }

  return result;
}
```

---

### 3.4. Code mẫu `4U-04`: Chuẩn Hóa Service Worker `public/sw.js` — Không Phá Luồng Audio `.m4a` & Không Bị Kẹt Cache Cũ Khi Cập Nhật Web (`public/sw.js`)

```javascript
// Trong public/sw.js:
const CACHE_NAME = 'ai-bi-hut-v4u-prod';

self.addEventListener('install', () => {
  // Kích hoạt ngay phiên bản Service Worker mới nhất mà không bắt người dùng đóng tab:
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // 1. Bỏ qua hoàn toàn các giao thức đặc biệt (blob:, data:, chrome-extension:) và domain ngoài:
  if (url.origin !== self.location.origin) return;

  // 2. BẮT BUỘC BỎ QUA các file âm thanh (.m4a, .mp3, .wav, .ogg) và mọi request có Range header
  //    để trình duyệt stream nhạc nền BGM mượt 100% không bao giờ lỗi 206 Partial Content!
  if (
    req.headers.has('range') ||
    /\.(m4a|mp3|wav|ogg|aac|flac)$/i.test(url.pathname)
  ) {
    return;
  }

  // 3. Chiến lược NETWORK-FIRST cho trang HTML chính (index.html / navigate):
  //    Luôn lấy bản mới nhất khi đẩy code mới lên Netlify, chỉ dùng cache khi mất mạng (offline)!
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return networkRes;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html')))
    );
    return;
  }
});
```

---

### 3.5. Code mẫu `4U-05`: Cấu Hình Chuẩn `netlify.toml` & Tối Ưu Hóa Đóng Gói `vite.config.ts`

```toml
# Tạo file mới: netlify.toml (ở ngay thư mục gốc của dự án)
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "20"

# Đảm bảo mọi đường dẫn con đều trỏ về Single Page App index.html
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

# Luôn kiểm tra bản mới nhất cho index.html và Service Worker (chống lỗi kẹt bản cũ sau khi deploy)
[[headers]]
  for = "/index.html"
  [headers.values]
    Cache-Control = "no-cache, no-store, must-revalidate"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "no-cache, no-store, must-revalidate"

# Cache siêu tốc 1 năm cho các bundle JS/CSS đã gắn mã băm (hash) của Vite
[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

# Đảm bảo MIME type chuẩn cho file nhạc .m4a
[[headers]]
  for = "/audio/bgm/*.m4a"
  [headers.values]
    Content-Type = "audio/mp4"
    Cache-Control = "public, max-age=604800"
```

```typescript
// Trong vite.config.ts — Bổ sung cấu hình tách chunk PixiJS giúp tải trang siêu tốc trên web:
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/pixi.js') || id.includes('node_modules/@pixi')) {
            return 'vendor-pixi';
          }
        },
      },
    },
  },
});
```

---

## PHẦN 4: BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4U.md`)

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.U MASTER (KIỂM TOÁN CUỐI CÙNG & ĐÓNG GÓI LÊN WEB) — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4U.md` | Đặc tả gốc: `docs/phases/PHASE_4U_SPEC_AND_PROMPT.md`*
*Quy tắc bắt buộc: Xong hạng mục nào phải cập nhật ngay `[x]` vào hạng mục đó trước khi chuyển sang hạng mục kế tiếp!*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4U-01** | Hợp nhất 2 thư mục `custom/` (gốc) và `src/custom/` thành 1 nguồn dữ liệu duy nhất (Single Source of Truth) cho Thoại Con Bò và Nhạc Nền BGM (`edcptk.m4a`) | `break-ui` | [ ] | `custom/*`, `src/custom/*` | Sửa thoại con bò hoặc nhạc ở `custom/` đồng bộ 100% vào app |
| **4U-02** | Chống treo vòng lặp `requestAnimationFrame` khi ẩn tab (`document.hidden` fallback sang `setTimeout` + watchdog timer) & Kẹp `delta <= 2.5` trong `scene.ts`/`person-sprite.ts` | `animation-performance`, `review-animations` | [ ] | `modes/*`, `scene.ts`, `person-sprite.ts` | Đang bốc mà `Alt+Tab` ra ngoài rồi quay lại không bị treo lượt bốc hay văng nhân vật |
| **4U-03** | Khóa an toàn thuật toán bốc theo điều kiện giới tính (`pickRandomPersons` trong `rng.ts`) bằng phân nhóm 1 lượt + tự động bù suất khi cạn người 1 giới tính (0 dùng vòng lặp `while` gây nguy cơ treo máy) | `break-ui` | [ ] | `src/core/rng.ts`, `character-builder.ts` | Bốc `Chỉ Nữ` / `1 Nam - 1 Nữ` khi danh sách chỉ còn 0 Nữ vẫn trả kết quả mượt trong `< 5ms` |
| **4U-04** | Sửa Service Worker `public/sw.js`: bỏ qua stream audio `.m4a`/`.mp3`/`Range`/`blob:` và áp dụng `Network-First` cho `index.html` để không bao giờ bị kẹt cache cũ khi cập nhật web trên Netlify | `break-ui` | [ ] | `public/sw.js` | Nhạc `edcptk.m4a` phát mượt trên mọi trình duyệt; đẩy bản mới lên web nhận ngay không cần xóa cache |
| **4U-05** | Tạo file cấu hình `netlify.toml` chuẩn Production (build command, publish `dist`, cache headers, MIME `.m4a`, SPA redirect) & tối ưu tách chunk `vendor-pixi` trong `vite.config.ts` | `animation-performance` | [ ] | `netlify.toml`, `vite.config.ts` | Chạy `npm run build` tạo thư mục `dist/` sạch gọn, sẵn sàng kéo thả hoặc auto-deploy lên Netlify |
| **4U-06** | Viết bộ Unit Test Tổng Kiểm Toán Trước Khi Lên Web (`test/phase4u-final-audit-loop-and-deploy.test.ts`) và chạy pass 100% `tsc`, `lint`, `build`, `vitest run` | `review-animations`, `break-ui` | [ ] | `test/phase4u-final-audit-loop-and-deploy.test.ts` | Toàn bộ test suites PASS 100% trên Windows PowerShell |
```
