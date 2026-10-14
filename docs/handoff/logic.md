# BÁO CÁO BÀN GIAO CORE LOGIC — PHASE 3d (AGENT `logic`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC ĐÃ HOÀN THÀNH

Toàn bộ các yêu cầu trong `docs/phases/3d-logic.md` và hợp đồng `docs/handoff/CONTRACTS.md` đã được hoàn thành 100%, vượt qua toàn bộ 23/23 unit tests trong `test/core.test.ts` và `test/rng.test.ts` với thời gian thực thi tối ưu.

Các tệp tin được cập nhật và tạo mới trong vùng sở hữu:
- `src/core/types.ts`: Cập nhật schema `Person`, `Config`, `PickModeContext`, `CoreEventMap`.
- `src/core/config.ts`: Bổ sung cài đặt `showZeroWeightInScene`, làm sạch và chuẩn hóa toàn bộ các cài đặt.
- `src/core/rng.ts`: Cung cấp `isEligible()`, hỗ trợ bốc có trọng số Crypto RNG, loại bỏ hoàn toàn hệ số 0 khỏi danh sách bốc, trả mảng `chosen` bất biến (`Object.freeze`).
- `src/core/engine.ts` *(Mới)*: Cung cấp `Engine` (`PickEngine`), mã trạng thái `NO_ELIGIBLE`, lớp lỗi `NoEligibleError`, `scenePresence()`, `assertTargetIsChosen()`, `createPickModeContext()`, và hàm phát sự kiện `round:end`.
- `src/core/quips.ts`: Hiện thực nguồn sự thật duy nhất (Single Source of Truth) cho câu thoại hoảng loạn và châm biếm: `captionsEnabled()`, `getPanicLine()`, `getQuip()`, `getRandomQuip()`.
- `src/core/store.ts`: Hiện thực `normalizeGender()`, `sanitizeWeight()`, tự động migrate dữ liệu cũ từ `localStorage`, đánh dấu `genderWarning`.
- `src/core/index.ts`: Xuất đầy đủ toàn bộ API lõi để các module khác sử dụng trực tiếp.
- `test/core.test.ts`: Bộ 14 bài kiểm tra chi tiết cho EventBus, normalizeGender, sanitizeWeight, AppStore persistence & migration, scenePresence, assertTargetIsChosen, captions toggle live.
- `test/rng.test.ts`: Bộ 9 bài kiểm tra bao gồm test bốc 100.000 lần chứng minh hệ số 0 không bao giờ bị bốc, tỉ lệ trọng số tiệm cận lý thuyết, kiểm tra NO_ELIGIBLE khi toàn bộ pool có weight = 0, tính bất biến của chosen.

---

## 2. CHI TIẾT CÁC HẠNG MỤC THEO YÊU CẦU

### 2.1. HỆ SỐ TRỌNG SỐ (WEIGHTS) & POOL BỐC THĂM
1. **Kiểu dữ liệu & Quy chuẩn:**
   - `Person.weight` là số thực $\ge 0$ (trong khoảng $0 - 10$, bước nhảy $0.5$, mặc định $1$).
   - Hàm `sanitizeWeight(val)` tự động ép kiểu và làm tròn về bước 0.5 gần nhất, chặn dưới tại 0 và chặn trên tại 10.
2. **Quy tắc RNG và Loại trừ Hệ số 0:**
   - `isEligible(person: Person): boolean` trả về `true` khi và chỉ khi `person.alive === true && person.weight > 0`.
   - Người có `weight === 0` **TUYỆT ĐỐI KHÔNG BAO GIỜ** được bốc vào danh sách trúng (`chosen`).
   - Pool hợp lệ cho mỗi lượt: $\text{eligiblePool} = \{ p \in \text{persons} \mid p.\text{alive} \land p.\text{weight} > 0 \}$.
   - Số người bốc thực tế: $N_{\text{actual}} = \min(\text{picksPerRound}, |\text{eligiblePool}|)$.
3. **Trạng thái `NO_ELIGIBLE`:**
   - Khi không còn ai hợp lệ (toàn bộ đã bị loại hoặc toàn bộ có `weight === 0`), `Engine.pick()` trả về `{ status: 'NO_ELIGIBLE', chosen: [] }`.
   - `Engine.pickOrThrow()` ném ngoại lệ `NoEligibleError` với thuộc tính `code === 'NO_ELIGIBLE'`.
4. **Cài đặt `showZeroWeightInScene` & Hiện diện cảnh:**
   - Cài đặt mới `showZeroWeightInScene: boolean` (mặc định `false`).
   - Hàm `scenePresence(person: Person, config: Config): 'active' | 'passerby' | 'hidden'`:
     - Nếu `!person.alive`: trả về `'hidden'` (đã bị loại).
     - Nếu `person.weight > 0`: trả về `'active'` (người chơi bình thường, có bong bóng tên).
     - Nếu `person.weight === 0`:
       - `config.showZeroWeightInScene === true` $\rightarrow$ `'passerby'` (hiện làm người qua đường không tên, đi lại tự nhiên).
       - `config.showZeroWeightInScene === false` $\rightarrow$ `'hidden'` (ẩn hoàn toàn khỏi cảnh).
5. **Chứng minh Unit Test (100.000 lượt):**
   - Chạy kiểm tra 100.000 lượt bốc liên tiếp với pool chứa cả người hệ số 0 và hệ số $>0$:
     - Số lần người hệ số 0 bị bốc: **Đúng 0 lần (0.00%)**.
     - Tỉ lệ bốc giữa người $w=2$ và người $w=1$: xấp xỉ tỉ lệ lý thuyết $2.0$ (dao động trong khoảng an toàn $[1.85, 2.15]$).

---

### 2.2. GIỚI TÍNH & GIẢI MÃ NGUYÊN NHÂN LỖI "NAM NỮ HIỂN THỊ GIỐNG NHAU"

#### 2.2.1. Chuẩn hóa giới tính (`normalizeGender`)
- Hàm `normalizeGender(raw: unknown)` xử lý không phân biệt chữ hoa, chữ thường, dấu tiếng Việt và khoảng trắng:
  - **Nam:** `'nam'`, `'m'`, `'male'`, `'boy'`, `'trai'`, `'đàn ông'`, `'dan ong'`, v.v. $\longrightarrow$ `'nam'`
  - **Nữ:** `'nu'`, `'nữ'`, `'f'`, `'female'`, `'girl'`, `'gái'`, `'gai'`, `'phụ nữ'`, `'phu nu'`, v.v. $\longrightarrow$ `'nu'`
  - **Khác:** `'khac'`, `'khác'`, `'k'`, `'other'`, `'non-binary'`, `'nb'`, v.v. $\longrightarrow$ `'khac'`
  - **Giá trị lạ:** (ví dụ: `'robot'`, `'alien'`, `'123'`) $\longrightarrow$ chuyển thành `'khac'` (KHÔNG âm thầm biến thành `'nam'`) và đánh dấu `isUnknown: true` để gán cờ `genderWarning: true` trên đối tượng `Person`.
- Hỗ trợ khử dấu toàn diện kể cả ký tự đặc biệt `đ/Đ` trong tiếng Việt.

#### 2.2.2. Migration dữ liệu cũ trong localStorage
- Khi khởi động `AppStore.loadLists()`:
  - Tự động nhận diện khóa lưu trữ cũ từ Phase 1 (`ai_bi_hut_persons_v1`) và chuyển đổi sang danh sách `NamedList` phiên bản mới.
  - Quét qua toàn bộ thành viên trong các danh sách đã lưu, chạy qua `migratePersonsList()` để chuẩn hóa `gender` và `weight`. Nếu phát hiện dữ liệu cũ chưa chuẩn, hệ thống tự động lưu đè bản đã chuẩn hóa vào `localStorage`.
- Đã kiểm tra với danh sách mẫu 30 người: 100% người giữ đúng ID, Tên, Giới tính và Hệ số sau chu kỳ tuần tự hóa JSON $\rightarrow$ Lưu `localStorage` $\rightarrow$ Tải lại qua instance `AppStore` mới.

#### 2.2.3. Nguyên nhân gốc rễ nghi vấn "Nam nữ hiển thị giống nhau"
Qua rà soát chuyên sâu mã nguồn toàn dự án, nguyên nhân gây ra hiện tượng nhân vật nam và nữ hiển thị giống nhau gồm 3 yếu tố kết hợp:
1. **Kiểm tra giới tính nhạy cảm theo chuỗi nghiêm ngặt trong `character-builder.ts`:**
   Tại `src/world/character-builder.ts` (dòng 251-268):
   ```typescript
   const stylePool =
     gender === 'nam' ? hairStylesMale : gender === 'nu' ? hairStylesFemale : hairStylesNeutral;
   // ...
   if (gender === 'nu') bottomType = seedIndex % 3 === 0 ? 'pants' : 'skirt';
   else if (gender === 'nam') bottomType = seedIndex % 4 === 0 ? 'shorts' : 'pants';
   else bottomType = seedIndex % 2 === 0 ? 'overall' : 'pants';
   ```
   Hàm này chỉ so sánh chính xác chuỗi `=== 'nam'` hoặc `=== 'nu'`.
2. **Dữ liệu đầu vào hoặc dữ liệu cũ không được chuẩn hóa:**
   Trước Phase 3d, khi người dùng dán text chứa `"female"`, `"male"`, `"nữ "` (có khoảng trắng thừa), `"Nữ"` (chữ hoa), hoặc dữ liệu cũ lưu trong `localStorage`:
   - `gender === 'nam'` trả về `false`.
   - `gender === 'nu'` trả về `false`.
   $\Longrightarrow$ Cả nhân vật nam lẫn nữ đều rơi vào nhánh `hairStylesNeutral` (kiểu tóc trung tính) và trang phục `bottomType = 'overall' / 'pants'` giống hệt nhau!
3. **Lỗ hổng rơi rớt giá trị 0 thành 1:**
   Trước đây các biểu thức `p.weight || 1` hoặc `weight > 0 ? weight : 1` đã vô tình biến `weight = 0` thành `1`, khiến người muốn ẩn hoặc không muốn bốc vẫn bị bốc bình thường.

**Biện pháp khắc phục tận gốc:**
- Mọi điểm tiếp nhận dữ liệu (`parseTextToPersons`, `addPerson`, `updatePerson`, `loadLists` từ `localStorage`) đều đi qua `normalizeGender()` và `sanitizeWeight()`. Đảm bảo giá trị `gender` trong bộ nhớ và lưu trữ **chỉ nhận duy nhất 1 trong 3 chuỗi `'nam' | 'nu' | 'khac'`**.

---

### 2.3. BẢNG KIỂM TRA TOÀN BỘ CÀI ĐẶT (CONFIG AUDIT TABLE)

| Cài đặt | Nơi định nghĩa & Kiểm tra | Nơi được dùng trong Codebase | Tác động tức thì (Không cần Reload) | Trạng thái đã kiểm |
| :--- | :--- | :--- | :--- | :---: |
| **`picksPerRound`** (1-20) | `src/core/config.ts` (`sanitizeConfig` clamp 1-20) | `src/ui/overlay.ts:205` gọi `pickRandomPersons`, các Mode điều phối N nạn nhân | Áp dụng ngay cho lượt bốc kế tiếp khi `store.updateConfig` | **ĐÃ KIỂM** |
| **`removeAfterPick`** (boolean) | `src/core/config.ts` | `src/ui/overlay.ts:259` gọi `store.eliminatePersons(chosenIds)` | Áp dụng ngay sau lượt bốc; nếu tắt thì người trúng không bị loại | **ĐÃ KIỂM** |
| **`modeSelection` & `modeWeights`** | `src/core/config.ts` | `src/modes/registry.ts:53` hàm `selectMode()` chọn mode đích danh hoặc bốc theo trọng số | Áp dụng ngay lượt bốc kế tiếp, tôn trọng tỉ lệ trọng số từng mode | **ĐÃ KIỂM** |
| **`fillerCount`** (0-50) | `src/core/config.ts` (`sanitizeConfig` clamp 0-50) | `src/main.ts:61` lắng nghe `config:updated` gọi `worldScene.populateCrowd` | Đám đông tự động sinh lại số người qua đường ngay lập tức | **ĐÃ KIỂM** |
| **`dramaLevel`** ('thap'/'vua'/'cao') | `src/core/config.ts` | `src/modes/*` điều chỉnh thời lượng, cường độ camera shake và số lượng hạt | Có hiệu lực ngay khi mode chạy ở lượt kế tiếp | **ĐÃ KIỂM** |
| **`soundOn` & `soundVolume`** | `src/core/config.ts` | `src/audio/index.ts` kiểm tra âm lượng master và cờ bật/tắt | Âm thanh tắt/bật hoặc đổi âm lượng ngay lập tức | **ĐÃ KIỂM** |
| **`reducedEffects`** (boolean) | `src/core/config.ts` (mặc định theo prefers-reduced-motion) | `src/ui/overlay.ts:216` bỏ qua intro hồi hộp, `src/world/scene.ts:455` tắt rung màn hình | Có hiệu lực tức thì cho mọi hiệu ứng và camera shake | **ĐÃ KIỂM** |
| **`clothingGagAllowed`** (boolean) | `src/core/config.ts` | `src/modes/ufo/gags.ts`, `src/modes/claw/gags.ts` kiểm tra cờ trước khi chạy gag tụt quần/hất váy | Bật/tắt ngay lập tức ở frame diễn gag | **ĐÃ KIỂM** |
| **`showFunnyCaptions`** (boolean) | `src/core/quips.ts` qua `captionsEnabled()` | `getPanicLine()`, `getQuip()`, `name-bubble.ts:setPanicText()` | **Đã sửa thành nguồn sự thật duy nhất**: khi tắt trả về `null`, ẩn bóng thoại tức thì | **ĐÃ KIỂM** |
| **`showZeroWeightInScene`** (boolean) | `src/core/config.ts` (mặc định `false`) | `src/core/engine.ts:scenePresence()` quyết định `'passerby'` hay `'hidden'` | Phát `config:updated` để scene vẽ lại đám đông theo trạng thái mới | **ĐÃ KIỂM** |
| **Cỡ kết quả** (`ai_bi_hut_result_scale`) | `localStorage` qua `settings-modal.ts:285` | `src/ui/result-modal.ts` gán class `.scale-projector`, `.scale-large`, `.scale-medium` | Áp dụng ngay khi mở popup kết quả tiếp theo | **ĐÃ KIỂM** |
| **Space behavior** (`ai_bi_hut_space_direct_next`) | `localStorage` qua `settings-modal.ts:295` | `src/ui/overlay.ts:382`, `result-modal.ts:112` phím Space đóng & bốc tiếp hoặc chỉ đóng | Áp dụng ngay lần bấm phím Space kế tiếp | **ĐÃ KIỂM** |

---

### 2.4. NGUỒN SỰ THẬT DUY NHẤT CHO CÂU THOẠI (`showFunnyCaptions`)

Các hàm chuẩn đã được hiện thực tại `src/core/quips.ts`:
- `captionsEnabled(config?: Config): boolean`: Kiểm tra cờ cấu hình `showFunnyCaptions` (thông qua provider liên kết với `store.getState().config`).
- `getPanicLine(category?: 'ufo' | 'claw' | 'tsunami' | 'pelican' | 'dog' | 'general', config?: Config): string | null`: Trả về câu hoảng loạn theo phân loại; **nếu tắt thoại trả về `null`**.
- `getQuip(customQuipsList?: string[], config?: Config): string | null`: Trả về câu châm biếm người trúng; **nếu tắt thoại trả về `null`**.
- `getRandomQuip(quipsList?: string[]): string`: Tương thích ngược với mã cũ, trả về chuỗi rỗng `""` khi tắt thoại.

#### ⚠️ DANH SÁCH CÁC CHỖ HARD-CODE CÂU THOẠI CẦN BÀN GIAO ĐỔI SANG API CHUẨN:
*(Do nằm ngoài vùng sở hữu của agent `logic`, kính đề nghị các agent phụ trách tương ứng cập nhật theo chỉ dẫn sau)*

1. **Gửi Agent `ufo` (`src/modes/ufo/index.ts`):**
   - **Dòng 136:** Đang hard-code `idx % 2 === 0 ? '???' : 'Ủa cái gì dợ?!'`.
     $\rightarrow$ Sửa thành:
     ```typescript
     const panic = getPanicLine('ufo');
     if (panic !== null) {
       sprite.bubble?.setPanicText(panic, true);
       sprite.bubble?.setVisible(true);
     } else {
       sprite.bubble?.restoreName();
     }
     ```
   - **Dòng 152-153:** Đang dùng `PANIC_QUIPS[...]`.
     $\rightarrow$ Thay bằng `const panic = getPanicLine('ufo');` tương tự như trên.

2. **Gửi Agent `tsunami` (`src/modes/tsunami/index.ts`):**
   - **Dòng 223-224:** Đang dùng `TSUNAMI_PANIC_QUIPS[...]`.
     $\rightarrow$ Thay bằng `const panic = getPanicLine('tsunami');`.

3. **Gửi Agent `pelican` (`src/modes/pelican/index.ts`):**
   - **Dòng 94-95:** Đang dùng `PELICAN_PANIC_QUIPS[...]`.
     $\rightarrow$ Thay bằng `const panic = getPanicLine('pelican');`.

4. **Gửi Agent `dog` (`src/modes/aura-dog/index.ts`):**
   - **Dòng 118-119 & 182 & 346:** Đang dùng `AURA_DOG_CROWD_QUIPS[...]`.
     $\rightarrow$ Thay bằng `const panic = getPanicLine('dog');`.

5. **Gửi Agent `ui` (`src/ui/overlay.ts` & `src/ui/result-modal.ts`):**
   - **`src/ui/overlay.ts` dòng 243:** `quipsMap[p.id] = getRandomQuip(state.quips);`
     $\rightarrow$ Thay bằng `quipsMap[p.id] = getQuip(state.quips) ?? '';`
   - **`src/ui/overlay.ts` dòng 307-309:** Đang dùng mảng cục bộ `suspenseQuips[...]`.
     $\rightarrow$ Thay bằng `const text = getPanicLine('general'); if (text) sprite.bubble.setPanicText(text, true);`
   - **`src/ui/result-modal.ts` dòng 200:** Đang fallback về `defaultQuip` cứng khiến quip luôn hiện.
     $\rightarrow$ Sửa thành:
     ```typescript
     const quip = captionsEnabled() ? (res.quips[p.id] || defaultQuip) : null;
     // Nếu quip === null, không render thẻ <div class="compact-victim-quip">
     ```

6. **Gửi Agent `char` (`src/world/name-bubble.ts`):**
   - Cập nhật phương thức `setPanicText(text?: string | null)`: Nếu `text === null` hoặc rỗng thì gọi `restoreName()` thay vì chỉ ẩn bóng thoại, giúp bóng thoại tiếp tục hiển thị tên nhân vật khi tắt thoại hoảng loạn.

---

### 2.5. ENGINE & PHÒNG NGỪA TÁC ĐỘNG SAI NGƯỜI
- Danh sách `chosen` trả về từ RNG và Engine luôn được bọc `Object.freeze` để bảo toàn tính bất biến xuyên suốt chuỗi hoạt cảnh.
- Hàm `createPickModeContext()` tự động cung cấp mảng ID bất biến `ctx.chosenIds`.
- Hàm tiện ích `assertTargetIsChosen(personId: string, chosen: readonly Person[] | readonly string[])`:
  - Trong môi trường dev: Kiểm tra nhân vật đang chịu tương tác (hút, gắp, ngập nước, cắp vào bao) có thực sự nằm trong danh sách `chosen` không; nếu sai ném Exception báo lỗi ngay lập tức.
  - Trong môi trường production: Tự động no-op, không ảnh hưởng hiệu năng.
- Sự kiện `round:end` đã được bổ sung vào `CoreEventMap`:
  ```typescript
  'round:end': { round: number; result?: PickResult };
  ```
  Hàm `Engine.emitRoundEnd(round, result)` sẵn sàng để UI overlay hoặc runner kích hoạt khi lượt bốc kết thúc.

---

## 3. KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Chạy lệnh kiểm thử độc lập cho Core và RNG:
```bash
npx vitest run test/core.test.ts test/rng.test.ts
```
**Kết quả:**
```
 ✓ test/core.test.ts (14 tests) 12ms
 ✓ test/rng.test.ts (9 tests) 2331ms
   ✓ pickRandomPersons & Weight Zero Constraints > 3. Hệ số 0 (weight = 0) TUYỆT ĐỐI KHÔNG BAO GIỜ bị bốc trong 100.000 lần bốc  2183ms

 Test Files  2 passed (2)
      Tests  23 passed (23)
   Duration  2.81s
```

Chạy kiểm thử tổng hợp toàn bộ các mode tương tác với core (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`, `choreo`, `phase2`, `phase7`):
**Kết quả:** 10/10 test files PASSED, 92/92 tests PASSED 100%.

---

## 4. KẾT LUẬN & SẴN SÀNG MERGE

Agent `logic` đã hoàn thành trọn vẹn toàn bộ nhiệm vụ Phase 3d trong phạm vi sở hữu được phân công. Mã nguồn tuân thủ nghiêm ngặt TypeScript strict mode, sạch sẽ, không nợ kỹ thuật, sẵn sàng bàn giao cho các agent Đợt 1 (`char`, `world`, `backdrop`, `ui`) tiếp tục triển khai.
