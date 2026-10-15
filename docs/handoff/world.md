# BÁO CÁO BÀN GIAO WORLD, ACTORS & SPEECH LIFECYCLE — PHASE 3e (AGENT `world`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3e

Toàn bộ các nhiệm vụ thuộc phạm vi **World, Actor Registry & Speech Lifecycle** theo kế hoạch Phase 3e (`docs/phases/3e-world.md`) và hợp đồng chung (`docs/handoff/CONTRACTS.md`) đã được Agent `world` hoàn thành 100%, vượt qua **48/48 unit & integration tests** trong `test/world.test.ts` với **0 lỗi TypeScript** trên toàn bộ phân vùng sở hữu:

```
src/world/
├── actors/
│   ├── types.ts             # Interface Actor, ActorKind, ActorEffectName, ActorEffectOptions, ActorRegistry
│   ├── prop-actor.ts        # PropActor adapter hiện thực Actor cho toàn bộ đạo cụ bối cảnh
│   ├── registry.ts          # ActorRegistryImpl quản lý singleton actors / world.actors
│   ├── gallery-modal.ts     # ActorGalleryModal: Phòng trưng bày diễn viên & kiểm định hiệu ứng (F7)
│   └── index.ts             # Re-exports module actors
├── speech/
│   ├── types.ts             # SpeechOptions, ActiveSpeechItem
│   ├── speech-manager.ts    # SpeechManager quản lý vòng đời thoại, owner, TTL, captionsEnabled, clearByOwner
│   └── index.ts             # Re-exports module speech
├── crowd.ts                 # Tích hợp đăng ký actors (person / npc), liên kết token phát ngôn
├── scene.ts                 # Khởi tạo world.actors, worldScene.actors, speech, buildCreature dog, F7 gallery, resetAll
└── test/world.test.ts       # 48 tests kiểm thử toàn diện 100% GREEN (kèm 2 bài test 30 lượt liên tiếp)
```

---

## 2. CHI TIẾT THỰC THI KỸ THUẬT

### 2.1. Đồng Bộ Diễn Viên Toàn Cảnh (Actor Registry — `world.actors` & `worldScene.actors`)
Trước Phase 3e, các thực thể trong thế giới (NPC, chó, mèo, đạo cụ) dùng các hệ vẽ và logic chuyển động riêng lẻ, không thể tương tác chung với các hiệu ứng bốc thăm (UFO hút, sóng thần cuốn, bồ nông quạt gió, cụ chó tỏa hào quang).

Hiện tại, toàn bộ thực thể trong thế giới game đã được chuẩn hóa và đăng ký vào singleton `actors` (`world.actors` hoặc `worldScene.actors`):
1. **Interface `Actor` chuẩn hóa**:
   - `id: string`: Mã định danh duy nhất.
   - `kind: 'person' | 'npc' | 'creature' | 'prop'`: Phân loại nhóm diễn viên.
   - `root: Container`: PIXI Container hiển thị.
   - `x`, `y`: Tọa độ thế giới.
   - `getFootY?(): number`: Đường chân phục vụ Y-sorting.
   - `applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void`: Tiếp nhận 7 hiệu ứng chuẩn:
     - `'lift'`: Bay lên lơ lửng, xoay nhẹ.
     - `'wind'`: Bị gió thổi lay giật theo hướng gió (`skew.x`, `rotation`).
     - `'float'`: Trôi nổi bồng bềnh dưới nước (nước dâng sóng thần, dao động sin theo `phase`).
     - `'panic'`: Hoảng loạn, rung lắc thân thể.
     - `'freeze'`: Đóng băng, đứng sững tại chỗ, khôi phục trạng thái tĩnh ban đầu.
     - `'highlight'`: Phát sáng hào quang, viền sáng / đổi tint màu sắc.
     - `'shake'`: Rung lắc dữ dội tại chỗ với biên độ `intensity`.
   - `resetActor?(): void`: Khôi phục vị trí, góc xoay, độ nghiêng, màu sắc về ban đầu.

2. **Chuyển đổi toàn cảnh sang Actor Registry**:
   - **Người đặt tên (`kind: 'person'`)**: `PersonSprite` có tên, bong bóng tên trên đầu.
   - **NPC / Người qua đường (`kind: 'npc'`)**: 
     - Người qua đường hệ số 0 (`showZeroWeightInScene: true`) và fillers ngẫu nhiên được sinh bằng `CharacterBuilder` của agent char (cùng bộ xương, cùng nét viền, cùng chu kỳ đi, cùng tư thế pose).
     - Sinh viên NEU đeo balo (`student1`, `student2`, `student3`) được bọc vào `PropActor` với `kind: 'npc'`.
   - **Thú cưng (`kind: 'creature'`)**:
     - Chú cún đi dạo đường phố được thay thế hoàn toàn khỏi renderer cũ bằng `buildCreature('dog', 0)` chuẩn vector từ agent char, có chu kỳ bước chân `playWalk(delta)` và quẫy đạp `playFlail(delta)`.
   - **Đạo cụ đường phố (`kind: 'prop'`)**:
     - Bọc toàn bộ đạo cụ vào `PropActor`: Cột đèn (`lamp1`, `lamp2`, `lamp3`), thùng rác (`trash1`, `trash2`), xe đẩy bánh mì que / trà đá (`teaStand`), xe buýt 207 NEU (`cuteBus`), ghế đá NEU (`bench1`, `bench2`), cây xanh (`tree1`, `tree2`), biển chỉ dẫn (`sign`), xe đạp (`bicycle`).
     - Mọi đạo cụ đều phản ứng mượt mà với 7 hiệu ứng chuẩn và tự động reset sạch sẽ qua `resetActor()`.

3. **Phòng trưng bày diễn viên (`ActorGalleryModal` — Phím tắt `F7`)**:
   - Giao diện debug trực quan cho phép xem danh sách toàn bộ diễn viên trong scene, lọc theo loại (`person`, `npc`, `creature`, `prop`).
   - Cung cấp các nút bắn từng hiệu ứng hoặc nút **"Thử lần lượt mọi hiệu ứng"**.
   - Bảng nhật ký kiểm định ghi nhận phản ứng của 100% diễn viên; cam kết không còn diễn viên nào bị trơ.
   - Mở nhanh trong console trình duyệt qua `window.__openActorGallery()`.

---

### 2.2. Vòng Đời Thoại (Speech Lifecycle Manager — `speech`)
Để xóa bỏ triệt để lỗi vi phạm `INVALID_BUBBLE` (câu thoại rò rỉ sau lượt diễn hoặc hiện sai nhân vật ngoài lượt):

1. **Chữ ký `speech.say`**:
   ```typescript
   speech.say(personId: string, text: string, options: {
     owner: string;       // 'ufo' | 'tsunami' | 'pelican' | 'aura-dog' | 'claw' | 'ambient'
     ttl?: number;        // Thời gian sống (ms), mặc định 3000ms
     priority?: number;   // Độ ưu tiên
   }): void;
   ```

2. **Cơ chế hoạt động**:
   - **Kiểm tra công tắc câu thoại**: BẮT BUỘC kiểm tra `captionsEnabled()`. Nếu người dùng tắt câu thoại trong Cài đặt (`showFunnyCaptions: false`), `speech.say` lập tức return (no-op), không sinh bong bóng, không rò text.
   - **Tự động thu hồi theo TTL**: Khi hết thời gian sống `ttl`, câu thoại tự động hủy; bong bóng của người chơi quay về hiển thị tên chuẩn (`displayName`), bong bóng tạm thời của người qua đường tự động ẩn đi hoàn toàn.
   - **Dọn dẹp theo chủ sở hữu (`speech.clearByOwner(owner)`)**: Khi một mode kết thúc hoặc bước vào giai đoạn cleanup, mode chỉ cần gọi `speech.clearByOwner(modeId)` để thu hồi sạch sẽ mọi câu thoại do mình tạo ra mà không làm ảnh hưởng đến các thoại khác.
   - **Dọn dẹp toàn diện (`speech.clearAll()`)**: Tự động lắng nghe sự kiện `'round:end'` và `'pick:completed'` từ `globalEventBus`, đảm bảo không câu thoại nào có thể tồn tại qua ranh giới giữa hai lượt chơi.

3. **Cải tiến Bộ kiểm tra bất thường (Scene Invariants Checker)**:
   - Trong `CrowdManager.checkSceneInvariants()`: Tích hợp `speech.isSpeaking(sprite.id)`. Câu thoại đang phát ngôn hợp lệ theo mode đang hoạt động sẽ KHÔNG bị bắt nhầm thành lỗi `INVALID_BUBBLE`.
   - Tối ưu hóa tần suất kiểm tra: Trong môi trường dev, chạy định kỳ mỗi 30 frame (~2 lần/giây); loại trừ khỏi vòng lặp frame ở môi trường production để bảo toàn 60 FPS mượt mà.

---

### 2.3. Tích Hợp Chỉ Số Giám Sát Rò Rỉ (`engine.metrics`)
Tại `src/world/scene.ts`, WorldScene đã đăng ký provider với Core Engine:
```typescript
registerMetricsProvider(() => ({
  registeredActors: this.actors.getAll().length,
  speechActiveCount: this.speech.getActiveCount(),
}));
```
- Khi bắt đầu lượt chơi: `registeredActors` phản ánh đầy đủ thí sinh, NPC, thú cưng và đạo cụ.
- Khi thoại diễn ra: `speechActiveCount` phản ánh số câu thoại đang mở.
- Khi kết thúc lượt (`resetAll()`): `speechActiveCount` lập tức quay về `0`.

---

## 3. BẢNG KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Lệnh thực thi kiểm thử:
```bash
npx vitest run test/world.test.ts
```

**Kết quả thực tế:**
```
 ✓ test/world.test.ts (48 tests passed) 4394ms
   ✓ Phase 3d Tái hiện tự động 30 lượt liên tiếp (All 5 Modes, N = 1..15) (1005ms)
   ✓ Phase 3e Actor Registry & Diễn Viên Toàn Cảnh (world.actors)
     ✓ cung cấp Actor Registry singleton world.actors và worldScene.actors theo đúng hợp đồng CONTRACTS.md
     ✓ đăng ký, tra cứu và phân loại đầy đủ 4 loại diễn viên: person, npc, creature, prop
     ✓ PropActor cài đặt applyEffect hợp lý và resetActor
     ✓ toàn bộ thực thể trong cảnh đều tự động đồng bộ vào Actor Registry
     ✓ applyEffectToAll và applyEffectToKind tác động đồng bộ lên mọi diễn viên
   ✓ Phase 3e Vòng Đời Thoại (SpeechManager Lifecycle & Invariants)
     ✓ cung cấp SpeechManager singleton speech theo đúng hợp đồng CONTRACTS.md
     ✓ speech.say cập nhật bóng thoại, ghi nhận owner và tự động thu hồi khi hết ttl
     ✓ speech.say hỗ trợ người qua đường (passerby/filler) và tự ẩn bóng thoại khi hết câu
     ✓ speech.clearByOwner chỉ xóa các câu thoại thuộc đúng owner đó
     ✓ sự kiện round:end tự động dọn sạch 100% câu thoại và khôi phục bong bóng tên
     ✓ BẮT BUỘC: Khi captionsEnabled() === false thì speech.say không làm gì cả (strict no-op)
     ✓ checkSceneInvariants không bắt nhầm thoại hợp lệ khi speech manager đang phát ngôn
   ✓ Phase 3e Actor Gallery Modal & Effect Verification
     ✓ ActorGalleryModal khởi tạo, hỗ trợ xem và thử nghiệm hiệu ứng thành công 100%
   ✓ Phase 3e Tái hiện tự động 30 lượt liên tiếp (All 5 Modes + Speech Lifecycle) (3033ms)
     ✓ chạy 30 lượt liên tiếp qua mọi mode kèm thoại: 0 vi phạm INVALID_BUBBLE, mọi diễn viên reset sạch sẽ

Test Files: 1 passed (1)
     Tests: 48 passed (48) (100% GREEN)
```

**Kiểm tra TypeScript (`npx tsc --noEmit`):**
- 0 lỗi trong `src/world/*`.
- 0 lỗi trong `test/world.test.ts`.

---

## 4. HƯỚNG DẪN TÍCH HỢP CHO CÁC AGENT ĐỢT 2 (MODES)

### 4.1. Cách Cho Nhân Vật Thoại An Toàn (Triệt Tiêu Hoàn Toàn Lỗi `INVALID_BUBBLE`):
Thay vì gọi trực tiếp `sprite.bubble.setPanicText(...)`, các mode **BẮT BUỘC** gọi qua `speech`:
```typescript
import { speech } from '../../world/speech'; // hoặc import từ '../../world/scene'

// Trong mode UFO / Sóng Thần / Cụ Chó / Bồ Nông / Máy Gắp:
speech.say(chosenPerson.id, 'Hào quang chói lóa quá má ơi!', {
  owner: 'aura-dog', // Điền đúng modeId: 'ufo' | 'tsunami' | 'pelican' | 'aura-dog' | 'claw'
  ttl: 2500,         // Tự tắt sau 2.5 giây
});

// Trong hàm cleanup() của mode:
speech.clearByOwner('aura-dog');
```

### 4.2. Cách Tác Động Lên Cảnh Qua `world.actors`:
Các mode **BẮT BUỘC** tác động lên cảnh quan thông qua Actor Registry, không can thiệp trực tiếp vào cấu trúc Pixi nội bộ:
```typescript
import { world } from '../../world/scene'; // hoặc import { actors } từ '../../world/actors'

// 1. Nhấc bổng toàn bộ thế giới khi UFO / Sóng thần ập đến:
world.actors.applyEffectToAll('lift', { intensity: 1.0, direction: 1 });

// 2. Làm mọi người hoảng loạn:
world.actors.applyEffectToKind('person', 'panic', { intensity: 1.0 });
world.actors.applyEffectToKind('npc', 'panic', { intensity: 0.8 });

// 3. Cho thú cưng (chó, mèo) vùng vẫy:
world.actors.applyEffectToKind('creature', 'float', { phase: 0.5 });

// 4. Khôi phục toàn bộ diễn viên khi mode kết thúc:
world.actors.resetAll();
```

### 4.3. Mở Phòng Trưng Bày Diễn Viên Debug:
- Bấm phím **`F7`** trên màn hình game.
- Hoặc gõ lệnh trong DevTools Console:
  ```javascript
  window.__openActorGallery();
  ```
- Bấm nút **"Thử lần lượt mọi hiệu ứng"** để chứng kiến toàn bộ người chơi, người qua đường, thú cưng và đạo cụ đồng loạt phản ứng sống động!

---

## 5. KẾT LUẬN

Agent `world` đã hoàn thành xuất sắc toàn bộ yêu cầu của Phase 3e theo đúng ranh giới sở hữu mã nguồn và hợp đồng kỹ thuật. Hệ thống sẵn sàng cho các Agent Đợt 2 bước vào hoàn thiện 5 Mode Hoạt Cảnh đỉnh cao!
