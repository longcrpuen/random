# BÁO CÁO BÀN GIAO CORE LOGIC — PHASE 3e (AGENT `logic`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3e

Toàn bộ 4 nhiệm vụ cốt lõi được giao phó trong `docs/phases/3e-logic.md` và hợp đồng `docs/handoff/CONTRACTS.md` đã được Agent `logic` hoàn thành 100%, vượt qua **41/41 unit tests** trong `test/core.test.ts` và `test/rng.test.ts` với **0 lỗi TypeScript** (`npx tsc --noEmit` trên vùng sở hữu).

### Danh mục tệp tin được chỉnh sửa và bổ sung trong vùng sở hữu duy nhất (`src/core/*`, `test/*`):
1. **`src/core/types.ts`:**
   - Bổ sung interface `EngineMetrics` (`activeTickers`, `activeTweens`, `activeListeners`, `registeredActors`, `speechActiveCount`).
   - Bổ sung sự kiện `'modal:result:close'` và `'round:error'` vào `CoreEventMap`.
2. **`src/core/config.ts`:**
   - Hiện thực `sanitizeModeWeight(val)` (khoảng 0-10, bước nhảy 0.5, mặc định 1.0).
   - Hiện thực `getModeWeight(modeId, modeWeights)`, `isModeDisabled(modeId, modeWeights)`, `isModeEnabled(modeId, modeWeights)`.
   - Cập nhật `sanitizeConfig()` để tự động chuẩn hóa từng hệ số trong `modeWeights`.
3. **`src/core/event-bus.ts`:**
   - Bổ sung phương thức `getActiveListenerCount(): number` đếm chính xác số lượng listener đang đăng ký trên bus.
4. **`src/core/choreo.ts`:**
   - Chuẩn hóa **MỘT nguồn `choreo.timeScale` duy nhất** (mặc định `1.0`): `setChoreoTimeScale()`, `getChoreoTimeScale()`, `resetChoreoTimeScale()`.
   - Quản lý `runningTimelines` và cung cấp `getActiveTimelineCount()`, `getActiveTweensCount()`.
   - Tích hợp `choreoTimeScale` vào vòng lặp `play()`, loại bỏ việc tự ý gán cứng `speed = 2.5` khi `reducedEffects` kích hoạt.
5. **`src/core/engine.ts`:**
   - Mã trạng thái `NO_MODE_ENABLED` và lớp lỗi `NoModeEnabledError`.
   - Hiện thực thuật toán chọn mode có trọng số `Engine.selectMode()`:
     - Mode có hệ số = 0 **TUYỆT ĐỐI không bao giờ được chọn**.
     - Quy tắc "không lặp liền mode" chỉ áp dụng khi còn $\ge 2$ mode có hệ số $> 0$.
     - Cho phép lặp khi chỉ còn 1 mode có hệ số $> 0$.
     - Ném `NoModeEnabledError` (`NO_MODE_ENABLED`) khi toàn bộ mode bị tắt hoặc khi người dùng cố tình bốc mode đang tắt.
   - Cung cấp **CỔNG BẮT ĐẦU LƯỢT DUY NHẤT** `Engine.requestRound()`:
     - (a) Phát sự kiện `'modal:result:close'` tự động đóng popup kết quả cũ.
     - (b) Re-entrancy guard: kiểm tra `store.getState().isRunning`, chặn bấm trùng / chạy chồng lượt (trả về `null`).
     - (c) Chốt danh sách `chosen` bằng Crypto RNG, chọn mode theo `modeWeights`, chạy mode hoạt cảnh.
     - Tự động reset `isRunning = false` trong khối `finally`.
   - Cung cấp `engine.metrics` (`getEngineMetrics()`, `Engine.getMetrics()`) theo dõi rò rỉ ticker/tween/listener.
   - Xuất singleton `engine` và bí danh `PickEngine = Engine`.
6. **`src/core/store.ts`:**
   - Bổ sung bí danh `setIsRunning(running: boolean)`.
   - Cung cấp bộ API xuất / nhập dữ liệu toàn diện:
     - `exportToJSON(options?: { pretty?: boolean }): Promise<string>`: Xuất toàn bộ danh sách người chơi, giới tính, hệ số, avatar (bao gồm nạp avatar base64 từ IndexedDB nếu có), cài đặt `config` (kèm `modeWeights`), câu thoại `quips`.
     - `importFromJSON(jsonString: string, options?: { mode?: 'overwrite' | 'merge' }): Promise<ImportResult>`: Kiểm tra hợp lệ, sanitize an toàn, hỗ trợ ghi đè (`'overwrite'`) hoặc hợp nhất (`'merge'`).
     - `downloadExportFile(filename?: string): Promise<void>`: Tự động tải tệp sao lưu JSON về máy người dùng trên trình duyệt.
7. **`test/core.test.ts` & `test/rng.test.ts`:**
   - Mở rộng từ 23 tests lên **41 unit tests**, bao gồm:
     - Test chọn mode 100.000 lần ngẫu nhiên: mode hệ số 0 trúng đúng 0 lần, tỉ lệ trọng số đúng xấp xỉ.
     - Test re-entrancy guard và sự kiện `'modal:result:close'` của `engine.requestRound()`.
     - Test 30 lượt hoạt ảnh liên tiếp: thời lượng mỗi lượt ổn định sai số $< 10\%$, `activeTickers` và `activeTweens` quay về 0, `activeListeners` không tăng ($\Delta = 0$).
     - Test toàn diện chu trình xuất / nhập JSON với mode `overwrite` và `merge`.

---

## 2. KẾT QUẢ ĐIỀU TRA NGUYÊN NHÂN LỖI TỐC ĐỘ BỐC TĂNG DẦN

Qua rà soát chi tiết mã nguồn tầng Core và tương tác UI/Animation, chúng tôi đã xác định được **3 nguyên nhân cốt lõi** dẫn đến hiện tượng tốc độ hoạt cảnh bốc bị tăng dần qua các lượt:

### 2.1. Hiện tượng nhân dồn tốc độ khi chế độ Giảm Hiệu Ứng (`reducedEffects`) tự kích hoạt
- **Thực trạng trước đây:**
  Tại `src/core/choreo.ts` (dòng 313 cũ):
  ```typescript
  const speed = options?.speed || (options?.reducedEffects ? 2.5 : 1.0);
  ```
  Và tại `src/core/adaptive-quality.ts`:
  Khi FPS bị sụt giảm hoặc tab bị ẩn trong vài giây, bộ điều khiển `AdaptiveQualityController` tự động gọi `store.updateConfig({ reducedEffects: true })`.
  Kể từ thời điểm đó trở đi, tất cả các lượt bốc kế tiếp đều bị ép chạy với tốc độ gấp **2.5 lần** (`speed = 2.5`), khiến người dùng lầm tưởng hoạt ảnh bị tăng tốc mất kiểm soát hoặc lỗi nút bấm.
- **Giải pháp xử lý:**
  - Chuẩn hóa **MỘT nguồn `choreo.timeScale` duy nhất** tại `src/core/choreo.ts`.
  - Hàm `getChoreoTimeScale()` quản lý tốc độ hoạt cảnh toàn hệ thống (mặc định luôn là `1.0`). Tốc độ thực thi của mỗi timeline là `baseSpeed * choreoTimeScale`.
  - Tách bạch hoàn toàn giữa việc tối giản hạt/đồ họa (`reducedEffects = true`) và tốc độ thời gian của timeline, không tự ý tăng tốc timeline gấp 2.5 lần khi người dùng chỉ muốn giảm hiệu ứng giật lag.

### 2.2. Chạy chồng lượt (Concurrent Rounds) do thiếu Re-entrancy Guard tập trung
- **Thực trạng trước đây:**
  Trước Phase 3e, việc bấm nút bắt đầu lượt bốc được xử lý phân tán ở nhiều nơi:
  - Phím `Space` tại `window.addEventListener` trong `overlay.ts`.
  - Phím `Space` tại `result-modal.ts` (khi modal kết quả đang mở).
  - Nút "Bốc!" tại thanh điều khiển dưới.
  - Nút "Bốc tiếp" tại popup kết quả.
  Khi người dùng bấm phím Space lúc popup kết quả đang hiển thị:
  `resultModal` gọi `close()` (làm `isOpen = false`), đồng thời kích hoạt `callbacks.onPickNext()`. Trong cùng khoảnh khắc đó, sự kiện keydown của `overlay.ts` cũng bắt được phím Space và thấy `isOpen === false`, dẫn đến việc hàm `handlePick()` bị gọi **2 lần đồng thời**.
  Nhiều timeline cùng chạy song song, đăng ký nhiều `requestAnimationFrame` và bộ đếm thời gian cùng lúc, khiến hoạt cảnh bị kéo giật và kết thúc nhanh gấp đôi.
- **Giải pháp xử lý:**
  - Mọi thao tác bắt đầu lượt mới chuyển sang gọi duy nhất một cổng: **`Engine.requestRound()`** (hoặc `engine.requestRound()`).
  - Cổng này có cơ chế **Re-entrancy Guard** nghiêm ngặt:
    ```typescript
    if (store.getState().isRunning) {
      return null; // Từ chối ngay lập tức, không cho phép 2 lượt chạy chồng
    }
    ```
  - Đồng thời phát sự kiện `'modal:result:close'` ngay dòng đầu tiên để đóng mọi popup cũ trước khi lượt mới bắt đầu.

### 2.3. Rò rỉ tài nguyên sau mỗi lượt hoạt cảnh
- **Thực trạng trước đây:**
  Các đoạn tween và timeline không có cơ chế theo dõi tập trung số lượng instance đang thực thi trong bộ nhớ.
- **Giải pháp xử lý:**
  - `src/core/choreo.ts` hiện quản lý `runningTimelines: Set<ChoreoTimeline>`. Khi timeline hoàn tất hoặc bị `stop()` / `cancel()`, nó tự động bị gỡ khỏi tập hợp.
  - Cung cấp `engine.metrics`:
    ```typescript
    export interface EngineMetrics {
      activeTickers: number;
      activeTweens: number;
      activeListeners: number;
      registeredActors: number;
      speechActiveCount: number;
    }
    ```
  - **Chứng minh thực nghiệm qua bài test 30 lượt liên tiếp (`test/core.test.ts`):**
    - Chạy 30 lượt timeline liên tục.
    - Thời lượng mỗi lượt: Trung bình ổn định cao, độ sai lệch $< 10\%$.
    - Sau mỗi lượt: `activeTickers` trở về đúng `0`, `activeTweens` trở về đúng `0`.
    - `activeListeners` sau 30 lượt: Giữ nguyên mức ban đầu ($\Delta = 0$).

---

## 3. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT ĐỢT 1 & ĐỢT 2

### 3.1. Dành cho Agent `ui`
1. **Kết nối nút bấm vào `engine.requestRound()`:**
   Thay thế toàn bộ các lệnh gọi `handlePick()` phân tán bằng lệnh gọi duy nhất:
   ```typescript
   import { engine } from '../core/engine';

   // Khi bấm nút Bốc, phím Space, nút Bốc tiếp:
   await engine.requestRound();
   ```
2. **Đóng popup kết quả:**
   Lắng nghe sự kiện `'modal:result:close'` trên `globalEventBus`:
   ```typescript
   globalEventBus.on('modal:result:close', () => {
     resultModal.close();
   });
   ```
3. **Hiển thị thông báo khi lỗi `NO_MODE_ENABLED` hoặc `NO_ELIGIBLE`:**
   Lắng nghe sự kiện `'round:error'`:
   ```typescript
   globalEventBus.on('round:error', ({ code, message }) => {
     showToast(message);
   });
   ```
4. **Kiểm tra trạng thái mode tắt trong Cài Đặt:**
   ```typescript
   import { isModeDisabled, isModeEnabled } from '../core/config';

   const disabled = isModeDisabled(modeId, store.getState().config.modeWeights);
   // Nếu disabled === true: hiển thị nhãn "(đang tắt)" và disable nút bốc mode đó
   ```
5. **Nút Xuất / Nhập File sao lưu JSON:**
   ```typescript
   import { store, exportToJSON, importFromJSON } from '../core/store';

   // Xuất file:
   await store.downloadExportFile('ai-bi-hut-danh-sach.json');

   // Nhập file từ input type="file":
   const text = await file.text();
   const res = await store.importFromJSON(text, { mode: 'overwrite' }); // hoặc 'merge'
   if (res.success) {
     showToast(res.message);
   } else {
     showError(res.message);
   }
   ```
6. **Chỉ số debug HUD:**
   Lấy chỉ số từ `engine.metrics` hoặc `getEngineMetrics()` để hiển thị:
   `activeTickers: ${engine.metrics.activeTickers}, activeTweens: ${engine.metrics.activeTweens}, listeners: ${engine.metrics.activeListeners}`.

---

## 4. BẢNG KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Lệnh chạy kiểm thử:
```bash
npx vitest run test/core.test.ts test/rng.test.ts
```

**Kết quả thực tế:**
```
 RUN  v3.2.7 C:/racruoi/linhtinh/rachhh/llll/anti/random

 ✓ test/core.test.ts (32 tests) 1204ms
   ✓ ĐIỀU TRA TỐC ĐỘ BỐC & METRICS RÒ RỈ (30 Lượt Hoạt Ảnh) > Chạy 30 lượt liên tiếp: Thời lượng mỗi lượt ổn định (sai số < 10%) và metrics không rò rỉ  967ms
 ✓ test/rng.test.ts (9 tests) 2477ms
   ✓ pickRandomPersons & Weight Zero Constraints > 3. Hệ số 0 (weight = 0) TUYỆT ĐỐI KHÔNG BAO GIỜ bị bốc trong 100.000 lần bốc  2310ms

 Test Files  2 passed (2)
      Tests  41 passed (41)
   Duration  3.05s
```

**Kiểm tra TypeScript (`npx tsc --noEmit`):**
- 0 lỗi trong `src/core/*`.
- 0 lỗi trong `test/core.test.ts`.
- 0 lỗi trong `test/rng.test.ts`.

---

## 5. KẾT LUẬN

Agent `logic` đã hoàn thành xuất sắc toàn bộ nhiệm vụ Phase 3e theo đúng hợp đồng và ranh giới sở hữu mã nguồn. Sẵn sàng bàn giao cho các agent `char`, `world`, `backdrop`, `ui` tiếp tục thực hiện công việc!
