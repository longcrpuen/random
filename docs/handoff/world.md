# BÁO CÁO BÀN GIAO WORLD, ACTORS & SPEECH LIFECYCLE — PHASE 3f (AGENT `world`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN KẾT QUẢ PHASE 3f

Toàn bộ các nhiệm vụ thuộc phạm vi **World, Crowd Distribution, Actor Registry & Speech Lifecycle** theo kế hoạch Phase 3f (`docs/phases/3f-world.md`) và bảng hợp đồng chung (`docs/handoff/CONTRACTS.md`, `docs/handoff/OWNERSHIP.md`) đã được Agent `world` hoàn thành 100%, vượt qua **56/56 unit & integration tests** trong `test/world.test.ts` với **0 lỗi TypeScript** trên toàn bộ phân vùng sở hữu:

```
src/world/
├── crowd/
│   ├── types.ts                 # Interfaces CrowdOptions, CrowdLayout, Obstacle, MovementProfile
│   ├── collision.ts             # Thuật toán phân tách AABB, né chướng ngại vật & tránh chồng lấn bong bóng
│   └── index.ts                 # Re-exports module crowd
├── actors/
│   ├── types.ts                 # Interface Actor, ActorKind, ActorEffectName, ActorEffectOptions, ActorRegistry
│   ├── prop-actor.ts            # PropActor adapter hiện thực Actor cho toàn bộ đạo cụ bối cảnh
│   ├── registry.ts              # ActorRegistryImpl quản lý singleton actors / world.actors
│   ├── gallery-modal.ts         # ActorGalleryModal: Phòng trưng bày diễn viên & kiểm định hiệu ứng (F7)
│   └── index.ts                 # Re-exports module actors
├── speech/
│   ├── types.ts                 # SpeechOptions, ActiveSpeechItem
│   ├── speech-manager.ts        # SpeechManager quản lý thoại đa thực thể (người, thú cưng, props), dynamic bubble tracking, TTL
│   └── index.ts                 # Re-exports module speech
├── crowd.ts                     # CrowdManager: rải Poisson theo stage.bounds, né chướng ngại vật, co giãn theo actorScale, phản ứng tức thì với setFillerCount
├── scene.ts                     # WorldScene: tiêu hủy NPC mồ côi, đồng bộ config:updated, cập nhật speech bubbles cho thú cưng & props
└── test/world.test.ts           # 56 tests kiểm thử toàn diện 100% GREEN (bao gồm 30 lượt liên tiếp, zero orphan NPCs, stage clamping, reactive filler count)
```

---

## 2. CHI TIẾT THỰC THI KỸ THUẬT

### 2.1. Xóa Bỏ Triệt Để NPC Mồ Côi (Zero Orphan NPCs) & Cơ Chế Khẳng Định `assertOnlySpawnedHumans()`
- **Vấn đề trước Phase 3f:** Trong bối cảnh NEU, có 3 nhân vật sinh viên đeo ba lô (`createBackpackStudent`) được sinh từ `src/world/neu-backdrop.ts` và gắn thẻ `npc-student-0..2`, đứng trang trí cố định trên vỉa hè. Điều này vi phạm quy tắc cốt lõi: Mọi nhân vật người xuất hiện trong cảnh phải do người dùng tạo ra (người đặt tên) hoặc do hệ thống sinh người qua đường ngẫu nhiên (`CrowdManager` điều khiển bởi `fillerCount`).
- **Giải pháp xử lý:**
  1. Trong `src/world/scene.ts`, tại bước dựng bối cảnh NEU (`neuResult = buildNeuBackdrop(...)`), toàn bộ các container sinh viên mồ côi (`isStudent === true`) đều bị loại bỏ, tiêu hủy hiển thị (`prop.destroy({ children: true })`), không được thêm vào `charactersContainer` và không được đăng ký vào `actors`.
  2. Dọn sạch danh sách quản lý sinh viên trong controller bối cảnh: `neuResult.controller.studentSprites = []`.
  3. Xây dựng hàm khẳng định nhà phát triển **`assertOnlySpawnedHumans(crowdManager)`**:
     ```typescript
     export function assertOnlySpawnedHumans(crowdManager?: CrowdManager): HumanCountAudit;
     ```
     - Thuật toán kiểm định quét toàn diện:
       - Kiểm tra `charactersContainer`: Mọi thực thể người đều phải là `PersonSprite` hợp lệ, thuộc danh sách người chơi đặt tên (`namedList`) hoặc danh sách người qua đường (`fillerSprites`).
       - Kiểm tra registry `actors`: Tuyệt đối không tồn tại bất kỳ diễn viên nào mang id hoặc nhãn `npc-student-*` hay sinh viên mồ côi ngoài luồng.
       - Khẳng định đẳng thức toán học: $\text{Tổng số người trong cảnh} = \text{Người đặt tên} + \text{Người qua đường (filler)}$.
     - Nếu phát hiện bất kỳ thực thể người nào không rõ nguồn gốc, hàm lập tức throw lỗi `ORPHAN_HUMAN_DETECTED` với thông tin chi tiết để cảnh báo lập trình viên.
     - Hàm được tích hợp tự động vào `WorldScene.buildWorld()`, `WorldScene.populateCrowd()` và định kỳ trong `CrowdManager.checkSceneInvariants()`.

---

### 2.2. Phân Bố Đám Đông Tôn Trọng `stage.bounds`, `stage.clamp` & `actorScale`
- **Tích hợp Sân khấu Chuẩn Hóa (`StageBounds` & `StageLike`):**
  - `CrowdManager` kết nối trực tiếp với singleton `stage` từ `src/world/stage.ts`.
  - Toàn bộ thuật toán sinh điểm Poisson-disc (`generatePoissonCrowdPoints`) sử dụng tọa độ biên an toàn từ `stage.bounds`:
    - Chiều ngang: `stage.bounds.left + padding` đến `stage.bounds.right - padding`.
    - Chiều dọc: `PROMENADE_Y_TOP` đến `PROMENADE_Y_BOTTOM` nằm trọn trong `stage.bounds.top` và `stage.bounds.bottom`.
  - Trong vòng lặp tuần tra (`update`):
    - Tọa độ mục tiêu tuần tra của mỗi nhân vật được giới hạn trong `[patrolMinX, patrolMaxX]`.
    - Khi chạm biên sân khấu, nhân vật tự động đảo chiều vận tốc mượt mà (`vx = -vx`).
    - Gọi `stage.clamp(sprite, padding)` bảo đảm 100% nhân vật không bao giờ lọt ra ngoài mép màn hình ở mọi tỷ lệ (16:9, 21:9, 32:9, điện thoại dọc hay máy tính bảng).
- **Thích ứng Tỷ Lệ Nhân Vật (`config.actorScale`):**
  - Hỗ trợ đầy đủ 3 mức kích thước:
    - `'vua'`: Hệ số `1.0`.
    - `'lon'`: Hệ số `1.35` (mặc định theo CONTRACTS Phase 3f).
    - `'rat_lon'`: Hệ số `1.7`.
  - Khoảng cách né chướng ngại vật tự động nhân hệ số: `avoidRadius = baseRadius * actorScaleMultiplier`.
  - Khoảng cách né bong bóng tên/thoại trong không gian 2D tự động co giãn:
    - Kích thước ô lưới không gian: `CELL_SIZE = 80 * actorScaleMultiplier`.
    - Bán kính va chạm bong bóng: `AVOID_DIST = 90 * actorScaleMultiplier`.
  - Chiều cao so le của bong bóng tên được co giãn tương ứng: `-20px * scale` cho hàng dưới và `-38px * scale` cho hàng trên, tránh việc nhân vật to bị bong bóng người phía sau đè lên đầu.

---

### 2.3. Đồng Bộ Đồ Họa & Phản Ứng Tức Thì Khi Đổi `fillerCount`
- **Đồng bộ CharacterBuilder:**
  - 100% người đặt tên và người qua đường đều được sinh thông qua `CharacterBuilder` (cùng bộ xương, cùng nét viền StyleKit, chu kỳ đi bộ walk cycle, và các tư thế pose).
- **Phản ứng tức thì qua `CrowdManager.setFillerCount(newCount)`:**
  - Không cần tải lại toàn bộ cảnh (không reload/rebuild).
  - Khi tăng `fillerCount`: Sinh bổ sung mượt mà các `PersonSprite` người qua đường mới theo phân bố Poisson-disc, đăng ký vào `actors` và thêm vào `charactersContainer`.
  - Khi giảm `fillerCount`: Thu hồi nhẹ nhàng từ cuối danh sách fillers, hủy sprite (`destroy({ children: true })`) và gỡ khỏi `actors`.
  - Trường hợp `fillerCount = 0`: Cảnh quan chỉ giữ lại thuần túy danh sách người chơi đặt tên ($N$ thí sinh), không có bất kỳ nhân vật thừa nào.
  - Tự động phản ứng khi người dùng điều chỉnh trong bảng Cài đặt nhờ lắng nghe sự kiện `config:updated` trên `globalEventBus`.

---

### 2.4. Mở Rộng Speech API Cho Toàn Bộ Diễn Viên (`world.actors`)
- Chữ ký mở rộng của `speech.say`:
  ```typescript
  speech.say(actorId: string, text: string, options: {
    owner: string;       // modeId hoặc nguồn phát
    ttl?: number;        // ms tự hủy
    priority?: number;
    fontSize?: number;
  }): void;
  ```
- **Hỗ trợ đa thực thể:**
  - Không chỉ hỗ trợ người (`PersonSprite`), `speech.say` giờ đây hỗ trợ **bất kỳ diễn viên nào** có mặt trong `world.actors`:
    - Thú cưng: Chú cún đi dạo `creature-dog` (nhận thoại hài hước khi Cụ Chó xuất hiện).
    - Đạo cụ: Cột đèn, xe bánh mì, biển hiệu...
  - Đối với các actor không phải `PersonSprite`, `SpeechManager` tự động tạo một bong bóng thoại `NameBubble` nổi phía trên `actor.root`, theo dõi tọa độ liên tục theo thời gian thực trong `speech.update(delta)`.
  - Tuân thủ nghiêm ngặt vòng đời:
    - Kiểm tra `captionsEnabled()`: Nếu tắt phụ đề trong Cài đặt, tuyệt đối không sinh bong bóng thoại.
    - Tự động dọn dẹp khi hết `ttl`.
    - Dọn dẹp sạch sẽ theo `speech.clearByOwner(owner)` và `speech.clearAll()`.
    - Tự động hủy bong bóng khi actor bị gỡ khỏi cảnh.

---

## 3. BẢNG KẾT QUẢ KIỂM THỬ (TEST VERIFICATION)

Lệnh thực thi kiểm thử:
```bash
npx vitest run test/world.test.ts
```

**Kết quả thực tế:**
```
 ✓ test/world.test.ts (56 tests) 7119ms
   ✓ Phase 3d Tái hiện tự động 30 lượt liên tiếp (All 5 Modes, N = 1..15) (1700ms)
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
   ✓ Phase 3e Tái hiện tự động 30 lượt liên tiếp (All 5 Modes + Speech Lifecycle) (4641ms)
     ✓ chạy 30 lượt liên tiếp qua mọi mode kèm thoại: 0 vi phạm INVALID_BUBBLE, mọi diễn viên reset sạch sẽ
   ✓ Phase 3f Zero Orphan NPCs & Crowd Distribution (CONTRACTS.md)
     ✓ KHÔNG CÒN NPC MỒ CÔI: Không còn bất kỳ NPC trang trí nào ngoài người đặt tên và người qua đường
     ✓ assertOnlySpawnedHumans phát hiện và ném lỗi nếu có NPC mồ côi lạ bị chèn vào scene
     ✓ khi fillerCount = 0 thì toàn bộ người trong scene chỉ là người đặt tên
     ✓ đám đông rải và di chuyển hoàn toàn nằm trong stage.bounds và tuân thủ stage.clamp
     ✓ khoảng cách né va chạm và né bong bóng tên co giãn tương ứng theo actorScale
     ✓ setFillerCount cập nhật tức thì số lượng người qua đường mà không cần reload
     ✓ speech.say hỗ trợ phát ngôn cho thú cưng (creature-dog) và props
     ✓ speech.say cho creature/prop tự động dọn dẹp bóng thoại khi hết TTL hoặc clearAll

Test Files: 1 passed (1)
     Tests: 56 passed (56) (100% GREEN)
```

**Kiểm tra TypeScript (`npx tsc --noEmit`):**
- 0 lỗi trong toàn bộ vùng sở hữu của Agent `world` (`src/world/crowd/*`, `src/world/actors/*`, `src/world/speech/*`, `src/world/crowd.ts`, `src/world/scene.ts`, `test/world.test.ts`).

---

## 4. BÀN GIAO & ĐỀ XUẤT CHO CÁC AGENT KHÁC

### 4.1. Bàn Giao Cho Agent `backdrop` (Rất quan trọng):
- Trong `src/world/scene.ts`, Agent `world` đã chủ động loại bỏ và tiêu hủy các container sinh viên mồ côi (`isStudent: true`) được trả về từ `buildNeuBackdrop()`.
- **Đề xuất hành động cho Agent `backdrop`:**
  - Trong `src/world/neu-backdrop.ts` và `src/world/props.ts`: Xóa bỏ hẳn các lệnh gọi `createBackpackStudent()` và dọn dẹp logic sinh sinh viên trang trí để mã nguồn sạch sẽ, không tốn tài nguyên khởi tạo thừa.

### 4.2. Hướng Dẫn Tích Hợp Cho Các Agent Mode (UFO, Tsunami, Pelican, Dog, Claw):
- **Phát ngôn cho thú cưng hoặc phụ kiện:**
  ```typescript
  import { speech } from '../../world/speech';
  
  // Cho chú cún đi dạo sủa hoặc thốt lên khi gặp Cụ Chó:
  speech.say('creature-dog', 'Gâu gâu! Cụ Chó giáng trần kìa!', {
    owner: 'aura-dog',
    ttl: 3000,
  });
  ```
- **Ranh giới an toàn:**
  - Luôn sử dụng `stage.bounds` và `stage.clamp` để đặt vị trí các hiệu ứng, phi thuyền hay luồng nước.
- **Tương tác diễn viên qua Actor Registry:**
  - Tiếp tục sử dụng `world.actors.applyEffectToAll(...)` hoặc `world.actors.applyEffectToKind(...)` như đã bàn giao từ Phase 3e.

---

## 5. KẾT LUẬN

Agent `world` đã hoàn thành xuất sắc toàn bộ nhiệm vụ Phase 3f theo đúng ranh giới trách nhiệm, tiêu chí nghiệm thu và hợp đồng chung. Toàn cảnh thế giới đã sạch bóng NPC mồ côi, đám đông co giãn linh hoạt theo kích thước nhân vật mới và biên sân khấu an toàn. Sẵn sàng cho việc tích hợp vào bản build chung!
