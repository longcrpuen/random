# BÁO CÁO BÀN GIAO CORE LOGIC — PHASE 3f (AGENT `logic`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3f

Toàn bộ 4 nhiệm vụ cốt lõi được giao phó trong `docs/phases/3f-logic.md` và hợp đồng `docs/handoff/CONTRACTS.md` đã được Agent `logic` hoàn thành 100%, vượt qua **53/53 unit tests** trong `test/core.test.ts` và `test/rng.test.ts` với **0 lỗi lint** và **0 lỗi TypeScript** trên toàn bộ vùng sở hữu duy nhất.

### Danh mục tệp tin được chỉnh sửa trong vùng sở hữu duy nhất (`src/core/*`, `test/*`, `docs/handoff/*`):
1. **`src/core/types.ts`:**
   - Thêm kiểu `ActorScaleSetting = 'vua' | 'lon' | 'rat_lon'`.
   - Thêm kiểu `ClawSpeedSetting = 'cham' | 'vua' | 'nhanh'`.
   - Mở rộng `Config` với 4 cài đặt mới: `actorScale`, `clawSpeed`, `cameraFocus`, `showTributeBanner`, kèm index signature `[key: string]: unknown` đảm bảo tương thích 100% với các mock/test cũ.
   - Thêm phương thức hủy an toàn tùy chọn `PickMode.abort?(reason?: string): void`.
   - Thêm sự kiện `'round:timeout'` và `'debug:warning'` vào `CoreEventMap`.
2. **`src/core/config.ts`:**
   - Cung cấp hằng số và bảng tra cứu tỉ lệ:
     - `ACTOR_SCALE_VALUES`: `'vua'` (1.0), `'lon'` (1.35, mặc định), `'rat_lon'` (1.7).
     - `CLAW_SPEED_VALUES`: `'cham'` (0.6, mặc định), `'vua'` (0.85), `'nhanh'` (1.1).
     - Hàm tiện ích: `getActorScaleMultiplier(setting?)`, `getClawSpeedMultiplier(setting?)`.
   - Cập nhật `DEFAULT_CONFIG` với các giá trị chuẩn:
     - `actorScale: 'lon'`
     - `clawSpeed: 'cham'`
     - `cameraFocus: true`
     - `showTributeBanner: true` (Băng rôn tri ân phụ nữ 20/10).
   - Nâng cấp `sanitizeConfig` để chuẩn hóa, xác thực và fallback an toàn cho cả 4 cài đặt mới.
3. **`src/core/choreo.ts`:**
   - Cung cấp `stopAllTimelines()`: Dừng khẩn cấp toàn bộ các animation timelines đang chạy, xóa sạch tickers/tweens chống rò rỉ khi mode bị hủy hoặc abort.
   - Hiện thực `choreo.step(name, { maxMs, onTimeout }, action?)` và `ChoreoTimeline.prototype.step(...)`:
     - Hỗ trợ cả 2 phong cách: bọc Promise (`await choreo.step(...)`) hoặc lấy handle guard (`const h = choreo.step(...); h.finish();`).
     - Nếu một bước animation bị kẹt quá `maxMs`, tự động kích hoạt callback `onTimeout(name)` và giải phóng (unblock) để chuyển bước kế tiếp, không bao giờ làm treo luồng hoạt cảnh.
   - Xuất namespace `choreo` gồm: `step`, `timeline`, `Timeline`, `Ease`, `setTimeScale`, `getTimeScale`, `resetTimeScale`, `stopAll`.
4. **`src/core/engine.ts`:**
   - Hiện thực công thức tính toán ngân sách thời gian:
     `calculateModeBudget(N)` & `Engine.modeBudget(N)` & `engine.modeBudget(N)`:
     $$\text{budget}(N) = 4500 + N \times 850\text{ ms} \quad (\text{kẹp tối đa } 22000\text{ms})$$
   - Cung cấp cơ chế đăng ký dọn dẹp tập trung: `Engine.registerCleanupHandler(handler)` và `Engine.logDebugWarning(message, round)`.
   - Bảo vệ chốt chặn an toàn trong cổng duy nhất `Engine.requestRound()`:
     - Chạy mode hoạt cảnh đua với timeout timer `modeBudget(N)`.
     - Nếu vượt quá ngân sách:
       1. Gọi `mode.abort(reason)` nếu mode cài đặt (hoặc `customRunner.abort`).
       2. Gọi `stopAllTimelines()` dừng ngay toàn bộ timeline đang chạy.
       3. Gọi `cleanupHandler(reason)` đưa diễn viên về trạng thái cuối, dọn hiệu ứng nền.
       4. Ghi cảnh báo vào overlay debug (`Engine.logDebugWarning`) và phát sự kiện `'round:timeout'`.
       5. Vẫn công bố và lưu trữ kết quả cho danh sách `chosen` đã chốt.
       6. Giải phóng `store.setIsRunning(false)` trong khối `finally` đảm bảo người chơi không bao giờ bị kẹt.
5. **`src/core/store.ts`:**
   - Cập nhật `importFromJSON` hỗ trợ nhập và sanitize đầy đủ 4 cấu hình mới ở cả chế độ ghi đè (`'overwrite'`) và hợp nhất (`'merge'`).
   - Cập nhật `exportToJSON` tự động đóng gói toàn bộ 4 cấu hình mới vào tệp JSON sao lưu.
   - Xuất lại `DEFAULT_CONFIG` từ `src/core/config.ts`.
6. **`test/core.test.ts`:**
   - Bổ sung 3 test suites chuyên sâu với 12 test cases mới:
     - `CHỐT CHẶN THỜI GIAN: modeBudget(N) & choreo.step & Engine Timeout Guard`
     - `CẤU HÌNH MỚI: actorScale, clawSpeed, cameraFocus, showTributeBanner`
     - `BẢO VỆ ĐƠN CỔNG ENGINE & CHỐNG RÒ RỈ (30 LƯỢT LIÊN TIẾP KÈM ABORT)`
7. **`docs/handoff/logic.md`:** Báo cáo kỹ thuật chi tiết bàn giao Phase 3f.

---

## 2. CHI TIẾT KỸ THUẬT VÀ CÁC CHỐT CHẶN AN TOÀN

### 2.1. Ngân sách thời gian `modeBudget(N)` & Chốt chặn `Engine.requestRound()`
- **Công thức:**
  - $N = 1$: $4500 + 1 \times 850 = 5350\text{ms}$
  - $N = 5$: $4500 + 5 \times 850 = 8750\text{ms}$
  - $N = 10$: $4500 + 10 \times 850 = 13000\text{ms}$
  - $N = 20$: $4500 + 20 \times 850 = 21500\text{ms}$
  - $N \ge 21$: Kẹp tối đa ở $22000\text{ms}$
- **Cơ chế Abort bảo vệ đa tầng:**
  ```typescript
  const budget = options?.budgetMs ?? this.modeBudget(chosen.length);
  // Promise.race giữa mode runner và timeoutTimer
  if (outcome === 'TIMEOUT') {
    mode.abort?.(reason);
    stopAllTimelines();
    cleanupHandler?.(reason);
    this.logDebugWarning(reason, round);
    globalEventBus.emit('round:timeout', { round, modeId, modeName, budgetMs, reason });
  }
  // Vẫn hoàn tất và trả về PickResult cho danh sách chosen đã chốt
  ```

### 2.2. Chốt chặn từng bước hoạt cảnh: `choreo.step()`
```typescript
import { choreo } from '../core/choreo';

// Cách 1: Bọc trực tiếp hàm bất đồng bộ
await choreo.step('beam_down', {
  maxMs: 3000,
  onTimeout: (stepName) => {
    console.warn(`Bước ${stepName} bị quá thời gian, chuyển bước ngay!`);
    beam.forceFull();
  }
}, async () => {
  await beam.animateExpand();
});

// Cách 2: Handle guard độc lập
const guard = choreo.step('fly_in', {
  maxMs: 2500,
  onTimeout: () => ufo.teleportToCenter()
});
// ... sau khi xong:
guard.finish();
```

### 2.3. Cài đặt mới & Bảng tra cứu tỉ lệ
```typescript
import {
  ACTOR_SCALE_VALUES,
  CLAW_SPEED_VALUES,
  getActorScaleMultiplier,
  getClawSpeedMultiplier
} from '../core/config';

// Tỉ lệ nhân vật:
const scale = getActorScaleMultiplier(config.actorScale); // 'vua': 1.0, 'lon': 1.35 (mặc định), 'rat_lon': 1.7

// Tốc độ càng gắp:
const speed = getClawSpeedMultiplier(config.clawSpeed);   // 'cham': 0.6 (mặc định), 'vua': 0.85, 'nhanh': 1.1

// Camera focus và băng rôn:
const isFocusEnabled = config.cameraFocus !== false;       // mặc định true
const showBanner = config.showTributeBanner !== false;     // mặc định true
```

---

## 3. KẾT QUẢ KIỂM THỬ THỰC TẾ (TEST VERIFICATION)

### 3.1. Chạy Vitest (`test/core.test.ts` & `test/rng.test.ts`):
```bash
npx vitest run test/core.test.ts test/rng.test.ts
```
**Kết quả: 100% PASS (53/53 tests)**
```
 ✓ test/core.test.ts (44 tests) 2557ms
   ✓ ĐIỀU TRA TỐC ĐỘ BỐC & METRICS RÒ RỈ (30 Lượt Hoạt Ảnh) > Chạy 30 lượt liên tiếp: Thời lượng mỗi lượt ổn định (sai số < 10%) và metrics không rò rỉ  1033ms
   ✓ BẢO VỆ ĐƠN CỔNG ENGINE & CHỐNG RÒ RỈ (30 LƯỢT LIÊN TIẾP KÈM ABORT) > Chạy 30 lượt liên tiếp qua engine.requestRound() (kể cả có mode giả bị kẹt kích hoạt abort): thời lượng ổn định và không rò rỉ tickers/tweens/listeners  913ms
 ✓ test/rng.test.ts (9 tests) 3225ms
   ✓ pickRandomPersons & Weight Zero Constraints > 3. Hệ số 0 (weight = 0) TUYỆT ĐỐI KHÔNG BAO GIỜ bị bốc trong 100.000 lần bốc  3013ms

 Test Files  2 passed (2)
      Tests  53 passed (53)
   Duration  3.84s
```

### 3.2. Chạy Linter trên vùng sở hữu:
```bash
npx eslint src/core/ test/core.test.ts test/rng.test.ts
```
**Kết quả: 0 LỖI (0 errors).**

### 3.3. Kiểm thử 30 lượt liên tiếp mô phỏng có mode bị kẹt:
- Chạy 30 lượt liên tục qua `Engine.requestRound()`.
- Các lượt 6, 12, 18, 24, 30 cố tình gọi mode kẹt vô hạn:
  - `mode.abort` được kích hoạt chuẩn xác 5/5 lần.
  - Cảnh báo được ghi vào overlay debug log (`Engine.getDebugWarnings()`).
  - Toàn bộ 30 lượt đều trả về kết quả `PickResult` đầy đủ cho `chosen`.
  - `activeTickers` sau mỗi lượt: **0**.
  - `activeTweens` sau mỗi lượt: **0**.
  - `activeListeners` sau 30 lượt: **giữ nguyên mức ban đầu ($\Delta = 0$)**.

---

## 4. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT KẾ TIẾP

1. **Dành cho Agent `char` (`src/world/character/*`):**
   - Đọc kích thước nhân vật qua `getActorScaleMultiplier(config.actorScale)` (hoặc `ACTOR_SCALE_VALUES[config.actorScale || 'lon']`).
   - Đảm bảo nhân vật phóng to theo tỉ lệ 1.0 / 1.35 / 1.7 mà chân vẫn chạm đất đúng `footY`.
2. **Dành cho Agent `stage` & `camera` (`src/world/stage.ts`, `src/world/camera.ts`):**
   - Tôn trọng cờ `config.cameraFocus`: nếu `false` thì không zoom cận cảnh vào người trúng.
3. **Dành cho Agent `ui` (`src/ui/*`):**
   - Thêm dropdown/radio trong Cài Đặt:
     - Cỡ nhân vật: Vừa (1.0) / Lớn (1.35, mặc định) / Rất lớn (1.7)
     - Tốc độ gắp: Chậm (0.6, mặc định) / Vừa (0.85) / Nhanh (1.1)
     - Camera Focus: Toggle On/Off (mặc định On)
     - Băng rôn 20/10 tri ân: Toggle On/Off (mặc định On)
   - Lắng nghe sự kiện `'round:timeout'` hoặc `'debug:warning'` trên `globalEventBus` để hiển thị trên overlay / HUD gỡ lỗi.
4. **Dành cho 5 Mode Hoạt Cảnh (`ufo`, `pelican`, `claw`, `tsunami`, `dog`):**
   - Có thể cài đặt tùy chọn `abort(reason: string): void` trên instance mode để giải phóng ngay khi Engine báo timeout.
   - Có thể dùng `choreo.step(name, { maxMs, onTimeout }, action)` để bảo vệ từng đoạn chuyển cảnh con.

---

## 5. KẾT LUẬN

Agent `logic` đã hoàn thành trọn vẹn và an toàn mọi yêu cầu của Phase 3f theo đúng hợp đồng `CONTRACTS.md` và bảng phân công `OWNERSHIP.md`. Toàn bộ mã nguồn cốt lõi trong `src/core/*` sẵn sàng phục vụ các agent `stage`, `char`, `creatures`, `world`, `backdrop`, `ui` trong Đợt 1 và các mode trong Đợt 2.
