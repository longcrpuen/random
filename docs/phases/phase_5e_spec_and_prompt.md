# PHASE 5.E MASTER SPECIFICATION & IMPLEMENTATION PROMPT — "AI BỊ HÚT?"

> **Tài liệu bàn giao kỹ thuật & Sửa lỗi dứt điểm (Phase 5.E Master)**
> **Mục tiêu**: Giải quyết triệt để 2 lỗi logic nghiêm trọng vừa phát hiện khi chơi thực tế:
> 1. **Sửa tận gốc lỗi mất Danh sách người chơi mới sau khi chơi thử rồi Reload (`F5`)**: Đảm bảo khi người dùng tạo/nhập một danh sách người chơi mới, ra ngoài bấm `"Bốc!"` chơi thử 1 hoặc nhiều lượt, sau đó ấn `F5` (reload trang web), ứng dụng **BẮT BUỘC giữ nguyên danh sách người chơi mới đó** (cùng trạng thái những ai còn/đã bốc), tuyệt đối không bao giờ quay về danh sách mặc định (`"Nhóm Bạn Thân"`).
> 2. **Sửa tận gốc lỗi NPC trong Mode Cụ Chó (`AuraDogMode`) bị dính trạng thái Treo Người (`dangle`) trong lúc đang chọn**: Đồng bộ 100% trạng thái giữa NPC (`isNpc === true`) và Người chơi thật (`isNpc === false`) dưới mặt đất trong `AuraDogMode` — chỉ người đang bị dây thừng của Cụ Chó quăng trúng/kéo vào giỏ mới ở trạng thái `dangle`, còn mọi NPC và người chơi chưa bị bắt dưới mặt đất phải cùng chạy hoảng loạn (`panic`), tuyệt đối không để NPC bị treo người (`dangle`) dưới đất.

---

## QUY TẮC BẮT BUỘC CHO CODING AGENT (MANDATORY WORKFLOW)

1. **Đọc kỹ phân tích nguyên nhân gốc rễ bên dưới** trước khi sửa bất kỳ dòng code nào.
2. **Làm tuần tự từng hạng mục** từ `5E-01` đến `5E-03`.
3. **CẬP NHẬT FILE TIẾN ĐỘ TỨC THỜI (`docs/handoff/PROGRESS_PHASE_5E.md`)**:
   - Ngay sau khi hoàn thành xong **mỗi một task** (ví dụ xong `5E-01`), bạn **BẮT BUỘC** phải mở file `docs/handoff/PROGRESS_PHASE_5E.md` và đánh dấu `[x]` vào các mục con của task đó cũng như cập nhật trạng thái bảng Tổng quan **TRƯỚC KHI** chuyển sang làm task tiếp theo (`5E-02`).
4. **Đảm bảo 100% bài test pass & build sạch**: Chạy `npx vitest run` và `npm run build` không có lỗi trước khi kết thúc.

---

## CHI TIẾT 3 HẠNG MỤC KỸ THUẬT (PHASE 5.E)

---

### TASK `5E-01`: Sửa Tận Gốc Lỗi Nhập Danh Sách Mới -> Chơi Thử -> Reload (`F5`) Bị Quay Về Danh Sách Mặc Định

#### 1. Chẩn đoán chính xác 3 nguyên nhân gốc rễ trong luồng `Nhập danh sách -> Chơi thử -> Reload`
Tại sao các bài test đơn lẻ trước đây pass nhưng khi người dùng **nhập danh sách mới -> bấm chơi thử -> reload trang web (`F5`)** lại bị mất danh sách mới và quay về danh sách mặc định? Hãy kiểm tra cả **3 lỗ hổng** sau trong codebase (`src/main.ts`, `src/ui/list-modal.ts`, `src/core/config-store.ts` / `state.ts`):

1. **Lỗ hổng A — Ghi đè chéo khi kết thúc lượt chơi (`Play Round Overwrite Bug`)**:
   - Khi người dùng mở `ListModal` và nhập/tạo danh sách mới, `ListModal` lưu `savedLists` và `activeListId` vào `localStorage`.
   - **NHƯNG** khi người dùng đóng `ListModal` và bấm **`"Bốc!"` để chơi thử**:
     - Sau khi lượt bốc kết thúc (người trúng bị đánh dấu `eliminated = true` / `vòng + 1`), hàm lưu trạng thái của `main.ts` hoặc `ConfigStore.save()` được gọi!
     - Nếu `ConfigStore` (hoặc `App`) đang giữ một bản copy `config.savedLists` / `config.activeListId` cũ trong bộ nhớ RAM (được khởi tạo từ lúc mở trang là `'default'`), thì lệnh `configStore.save()` sau lượt chơi sẽ **ghi đè dữ liệu cũ trong RAM của `ConfigStore` đè lên `localStorage`**, xóa sạch danh sách mới mà `ListModal` vừa lưu trước đó!
     - Hoặc khi người dùng chỉ sửa/nhập đè danh sách nhanh (`Quick Import / Ghi đè danh sách`) mà không bấm `+ Tạo mới`, code chỉ cập nhật mảng `people` tạm thời trên sân chứ không cập nhật lại `members` của `activeList` bên trong `savedLists`, nên khi `F5` thì `ListModal` lại lôi `members` gốc của `DEFAULT_LIST` ra đè lại!
2. **Lỗ hổng B — Thứ tự khởi tạo (`Boot Hydration Order`) trong `main.ts` bị ngược**:
   - Khi trang web reload (`F5`), trong `main.ts`:
     - Nếu `main.ts` khởi tạo `let people = [...DEFAULT_PEOPLE]` (hoặc đọc từ một key cũ như `ai_bi_hut_people` / `config.people` vốn không được cập nhật khi đổi danh sách), rồi truyền `people` đó vào `listModal.setPeople(people)` hoặc `crowdManager.setPeople(people)` **SAU KHI** `ListModal` khởi tạo, thì mảng `DEFAULT_PEOPLE` từ `main.ts` sẽ **ghi đè ngược lại** lên danh sách đã lưu trong `ListModal`!
3. **Lỗ hổng C — Reset `activeListId` hoặc ghi đè `default` list khi khởi tạo `ListModal`**:
   - Khi `ListModal` khởi tạo lúc `F5`, nếu code viết:
     - `this.activeListId = this.savedLists[0].id` (luôn chọn phần tử đầu tiên là danh sách mặc định thay vì đọc `savedActiveListId`), HOẶC
     - Nếu người dùng nhập danh sách mới trực tiếp vào nhóm đang chọn (kể cả khi nhóm đang chọn có `id === 'default'`) mà lúc `loadSavedLists()` lại có dòng code kiểu `if (!hasDefault) lists.unshift(DEFAULT_LIST)` hoặc強制 (cưỡng bức) reset nhóm `'default'` về 30 người mặc định ban đầu!

#### 2. Giải pháp kỹ thuật bắt buộc (`Single Source of Truth Roster Manager`)
1. **Tạo hoặc chuẩn hóa module quản lý duy nhất cho Danh sách người chơi (`RosterStorage` trong `src/core/config-store.ts` hoặc `src/core/roster-storage.ts`)**:
   - Sử dụng 2 key chuyên biệt, độc lập hoàn toàn với các cài đặt đồ họa/âm thanh để `ConfigStore.save()` không bao giờ vô tình ghi đè làm mất danh sách:
     - `KEY_SAVED_LISTS = 'ai_bi_hut_saved_lists_cache_v2'`
     - `KEY_ACTIVE_LIST_ID = 'ai_bi_hut_active_list_id_v2'`
     - `KEY_ACTIVE_PEOPLE_SNAPSHOT = 'ai_bi_hut_active_people_snapshot_v2'`
2. **Quy tắc Lưu (`saveRosterState`) — Gọi ở MỌI nơi thay đổi danh sách HOẶC trạng thái người chơi**:
   - Viết hàm trung tâm `saveRosterState(savedLists, activeListId, currentPeople)`:
     1. Tìm nhóm đang active trong `savedLists` theo `activeListId` (nếu không tìm thấy thì cập nhật vào nhóm hiện tại hoặc tạo mục tương ứng) và **cập nhật `activeGroup.members = cloneDeep(currentPeople)`** ngay lập tức! *(Điều này cực kỳ quan trọng: dù người dùng bấm `+ Tạo mới` hay nhập đè thẳng vào nhóm hiện tại qua ô Nhập nhanh, hay vừa chơi thử 1 ván làm thay đổi trạng thái người chơi, thì `activeGroup.members` trong `savedLists` luôn chứa đúng danh sách người chơi mới nhất!)*.
     2. Ghi ngay xuống `localStorage`:
        - `localStorage.setItem(KEY_SAVED_LISTS, JSON.stringify(savedLists))`
        - `localStorage.setItem(KEY_ACTIVE_LIST_ID, activeListId)`
        - `localStorage.setItem(KEY_ACTIVE_PEOPLE_SNAPSHOT, JSON.stringify(currentPeople))`
     3. Đồng bộ luôn vào bộ nhớ RAM của `ConfigStore` (`config.savedLists = savedLists; config.activeListId = activeListId; config.people = currentPeople;`) để khi người dùng chơi thử 1 ván và `ConfigStore.save()` chạy, nó **không bao giờ** lấy dữ liệu cũ trong RAM ghi đè lên `localStorage`!
3. **Quy tắc Đọc khi khởi động trang (`loadRosterStateOnBoot` khi ấn `F5`)**:
   - Khi trang web vừa load (`main.ts` / `App.init()`):
     1. Đọc `savedLists` từ `KEY_SAVED_LISTS` (fallback sang `config.savedLists`).
     2. **QUY TẮC CỨNG**: Nếu `savedLists` đọc từ `localStorage` là mảng có ít nhất 1 danh sách (`savedLists.length > 0`), **GIỮ NGUYÊN 100% dữ liệu của từng danh sách trong đó** (kể cả khi danh sách có `id === 'default'` nhưng người dùng đã sửa/nhập người chơi mới vào đó — **TUYỆT ĐỐI KHÔNG ĐƯỢC** reset danh sách `'default'` về 30 cái tên mẫu ban đầu!). Chỉ dùng 30 cái tên mẫu ban đầu khi `localStorage` hoàn toàn chưa có dữ liệu (`null`).
     3. Đọc `activeListId` từ `KEY_ACTIVE_LIST_ID` (fallback sang `config.activeListId`). Tìm đúng danh sách `activeList = savedLists.find(l => l.id === activeListId) || savedLists[savedLists.length - 1]`.
     4. Lấy danh sách người chơi từ `activeList.members` (hoặc `KEY_ACTIVE_PEOPLE_SNAPSHOT` nếu khớp).
     5. Truyền chính `activeList.members` này làm nguồn dữ liệu khởi tạo duy nhất cho `App`, `CrowdManager`, thanh Top Bar (hiển thị đúng tên danh sách đang chọn `📋 ${activeList.name}`), và `ListModal`!
     6. Kiểm tra kỹ toàn bộ `main.ts`: **XÓA BỎ** mọi đoạn code gán lại `DEFAULT_PEOPLE` hay gọi `resetToDefaultList()` sau khi `ListModal` đã khởi tạo!

---

### TASK `5E-02`: Sửa Lỗi NPC Trong Mode Cụ Chó (`AuraDogMode`) Bị Dính Trạng Thái Treo Người (`dangle`) Trong Lúc Đang Chọn

#### 1. Bối cảnh & Nguyên nhân lỗi
- Người dùng phản ánh: *"mode chó, npc kp người chơi trong lúc đang chọn lại bị trạng thái treo người, trong khi người chơi không bị, không đồng nhất, cập nhật lại đi"*.
- **Nguyên nhân gốc rễ trong `src/modes/aura-dog.ts` (hoặc `crowd-sprite.ts` / `crowd-manager.ts`)**:
  - Trong lúc Cụ Chó đang làm phép và quăng dây thừng bắt người:
    - Những người chơi thật chưa bị bắt (`!isNpc`) thì đang ở trạng thái chạy hoảng loạn dưới mặt đất (`pose = 'panic'`).
    - Nhưng các nhân vật **NPC quần chúng (`isNpc === true`)** lại bị gán nhầm sang trạng thái **`pose = 'dangle'` (trạng thái treo người lơ lửng — hai tay giơ lên bị túm cổ, chân buông thõng đung đưa)** dù họ đang đứng dưới đất và không hề bị Cụ Chó bắt!
    - Tại sao? Hãy kiểm tra trong `AuraDogMode`:
      1. Khi phân loại ai đang đứng dưới đất (`groundCrowd` / `bystanders`) và ai đang bị treo/bắt (`captured` / `dangling`), code đã kiểm tra sai điều kiện (ví dụ: kiểm tra xem sprite có nằm trong mảng `activePlayerPool` hay không; vì NPC không nằm trong `activePlayerPool` nên bị đẩy vào nhánh `else` -> gán `pose = 'dangle'`, HOẶC hàm đồng bộ đám đông trong `AuraDogMode` gán nhầm `pose = 'dangle'` cho các `npcSprites`)!

#### 2. Giải pháp kỹ thuật (`src/modes/aura-dog.ts`)
1. **Định nghĩa rõ ràng 2 nhóm nhân vật trong `AuraDogMode`**:
   - **Nhóm A — Người Đang Bị Bắt / Đang Treo Trên Dây Hoặc Giỏ (`capturedOrLassoedSet`)**:
     - Chỉ bao gồm **duy nhất** những nhân vật trong danh sách trúng thưởng (`chosen`) mà Cụ Chó **đã hoặc đang trực tiếp quăng thòng lọng kéo lên / bỏ vào giỏ tre** tại thời điểm hiện tại!
     - Chỉ Nhóm A mới được phép mang tư thế `pose = 'dangle'` (hoặc `'flail'` khi đang bị dây thừng kéo trên không).
   - **Nhóm B — Toàn Bộ Đám Đông Dưới Mặt Đất (`groundBystanders`)**:
     - Bao gồm **TẤT CẢ** người chơi thật chưa bị bắt (`!isNpc && !capturedOrLassoedSet.has(s.id)`) **CỘNG VỚI TẤT CẢ** nhân vật NPC quần chúng trên phố (`isNpc === true`)!
2. **Đồng bộ 100% hành động giữa NPC và Người chơi thật dưới mặt đất trong suốt `AuraDogMode`**:
   - Trong toàn bộ các pha `intro`, `lasso` (đang chọn/kéo từng người), và `outro` của `AuraDogMode`:
     - Mọi nhân vật thuộc **Nhóm B (`groundBystanders` — cả Người chơi thật chưa bị bắt LẪN toàn bộ NPC)** đều phải nhận **cùng một trạng thái dưới mặt đất**:
       - `sprite.setPose('panic')` (hoặc chạy né sang hai bên với động tác `panic` / `walkLeft` / `walkRight` đồng bộ, chân chạm đất bình thường, **TUYỆT ĐỐI KHÔNG BAO GIỜ** có `pose === 'dangle'`!).
     - Tuyệt đối không bao giờ quăng dây vào NPC và không bao giờ đặt `npc.pose = 'dangle'` ở bất kỳ pha nào của `AuraDogMode`!

---

### TASK `5E-03`: Viết Bộ Unit & Integration Tests (`tests/phase5e-regressions.test.ts`) & Kiểm Tra Build Production

Tạo file `tests/phase5e-regressions.test.ts` kiểm tra tự động và sát thực tế nhất cho cả 2 lỗi trên:

1. **Test 1 — End-to-End Flow: `Nhập danh sách mới -> Chơi thử 1 ván -> Reload trang (F5)`**:
   - Bước 1: Khởi tạo hệ thống lưu trữ (`ConfigStore` + `ListModal` / `RosterStorage`).
   - Bước 2: Giả lập người dùng tạo danh sách mới (hoặc nhập nhanh danh sách mới gồm 5 người: `["An", "Bình", "Chi", "Dũng", "Em"]`).
   - Bước 3: Giả lập người dùng **chơi thử 1 lượt bốc**: đánh dấu `"An"` bị loại (`eliminated = true`), tăng số vòng (`round = 2`), và gọi toàn bộ các hàm lưu sau ván đấu (`configStore.save()`, `saveRosterState()`...).
   - Bước 4: **Giả lập Reload trang web (`F5`)**: Hủy toàn bộ biến trong RAM, khởi tạo lại từ đầu `ConfigStore`, `ListModal` và hàm `loadRosterStateOnBoot()` chỉ đọc từ `window.localStorage`.
   - Bước 5: **Assert (Khẳng định)**:
     - Danh sách đang active sau khi `F5` **BẮT BUỘC** vẫn là danh sách 5 người `["An", "Bình", "Chi", "Dũng", "Em"]` (tuyệt đối không được quay về 30 người của `"Nhóm Bạn Thân"` mặc định!).
     - Trạng thái của `"An"` (`eliminated === true`) và 4 người còn lại (`eliminated === false`) cũng được giữ nguyên chính xác!
2. **Test 2 — Test ghi đè trực tiếp vào danh sách đang mở bằng Quick Import rồi `F5`**:
   - Ngay cả khi người dùng không bấm `+ Tạo mới` mà dùng ngay ô **Nhập nhanh** để ghi đè danh sách hiện tại thành 4 cái tên mới, chơi thử 1 ván rồi ấn `F5`, danh sách sau khi reload vẫn phải là 4 cái tên mới đó!
3. **Test 3 — `AuraDogMode` NPC vs Real Player Pose Consistency**:
   - Khởi tạo danh sách gồm 5 người chơi thật (`isNpc = false`) và 5 NPC (`isNpc = true`).
   - Chạy `AuraDogMode` qua các bước `intro` và `lasso` (trong lúc đang chọn người):
     - Kiểm tra ở mọi frame trong lúc đang chọn: **100% các NPC (`isNpc === true`) KHÔNG BAO GIỜ có `pose === 'dangle'`**, mà luôn có cùng trạng thái dưới đất (`'panic'` / chạy né) giống hệt như những người chơi thật chưa bị chọn!

Chạy kiểm tra cuối cùng:
```bash
npx vitest run
npm run build
```
Đảm bảo tất cả test suites đều **PASS** và build thành công 100%.
