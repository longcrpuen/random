# HỢP ĐỒNG API VÀ GIAO TIẾP DÙNG CHUNG (SHARED CONTRACTS) — PHASE 3e
*Tài liệu kỹ thuật bắt buộc cho toàn bộ các Agent tham gia Phase 3e*

---

## 1. HỢP ĐỒNG ACTOR REGISTRY & DIỄN VIÊN TOÀN CẢNH (`world.actors`)

Để loại bỏ hoàn toàn tình trạng NPC, thú và props nhìn "khác họ", đơ cứng hoặc không bị ảnh hưởng bởi các mode (UFO, sóng thần, bồ nông, cụ chó, máy gắp), toàn bộ thực thể trong thế giới game **PHẢI** đăng ký vào `world.actors` và hiện thực interface `Actor`.

### 1.1. Interface `Actor`
```typescript
import type { Container } from 'pixi.js';
import type { PoseType, PoseOptions } from './character';

export type ActorKind = 'person' | 'npc' | 'creature' | 'prop';

export type ActorEffectName =
  | 'lift'       // Bay lên/nhấc bổng lơ lửng, xoay nhẹ
  | 'wind'       // Bị gió thổi lay giật theo hướng gió
  | 'float'      // Trôi nổi bồng bềnh dưới nước (nước dâng sóng thần)
  | 'panic'      // Hoảng loạn, chạy tán loạn, vẫy tay chân/đập cánh
  | 'freeze'     // Đóng băng, đứng sững, quỳ gối chiêm bái
  | 'highlight'  // Phát sáng hào quang / viền sáng rực rỡ
  | 'shake';     // Rung lắc dữ dội tại chỗ

export interface ActorEffectOptions {
  intensity?: number;  // Cường độ 0.0 -> 1.0 (mặc định 1.0)
  duration?: number;   // Thời lượng tính bằng giây
  direction?: number;  // Hướng tác động: -1 (trái) hoặc 1 (phải)
  phase?: number;      // Pha dao động cho wave/sin
  color?: number;      // Màu sắc viền sáng / tint (nếu có)
  [key: string]: unknown;
}

export interface Actor {
  id: string;
  kind: ActorKind;
  root: Container;
  x: number;
  y: number;
  getFootY?(): number;
  applyEffect(effect: ActorEffectName, opts?: ActorEffectOptions): void;
  setPose?(pose: PoseType, opts?: PoseOptions): void;
  resetActor?(): void;
}
```

### 1.2. Đăng ký & Tác động qua `world.actors`
- **Registry:** `worldScene.actors` (hoặc `world.actors`) cung cấp các hàm:
  - `register(actor: Actor): void;`
  - `unregister(id: string): void;`
  - `get(id: string): Actor | undefined;`
  - `getAll(): Actor[];`
  - `getByKind(kind: ActorKind): Actor[];`
  - `applyEffectToAll(effect: ActorEffectName, opts?: ActorEffectOptions): void;`
  - `applyEffectToKind(kind: ActorKind, effect: ActorEffectName, opts?: ActorEffectOptions): void;`
  - `resetAll(): void;`
- **Quy tắc cho các Mode:** Mode **BẮT BUỘC** tác động lên cảnh thông qua `world.actors.applyEffectToAll(...)` hoặc `world.actors.get(id).applyEffect(...)`. Tuyệt đối không can thiệp trực tiếp làm biến dạng tùy tiện các container PIXI nội bộ.

---

## 2. HỢP ĐỒNG VÒNG ĐỜI THOẠI (SPEECH API) — Agent `world`

Khắc phục triệt để lỗi vi phạm `INVALID_BUBBLE` (câu thoại rò rỉ sau lượt diễn hoặc hiện sai nhân vật ngoài lượt).

### 2.1. Chữ ký phương thức `speech.say`
```typescript
export interface SpeechOptions {
  owner: string;       // ID của mode hoặc hệ thống phát ngôn: 'ufo' | 'tsunami' | 'pelican' | 'aura-dog' | 'claw' | 'ambient'
  ttl?: number;        // Thời gian tồn tại tính bằng mili-giây (mặc định: 3000ms)
  priority?: number;   // Mức ưu tiên (ghi đè câu thoại cũ nếu priority cao hơn)
}

export class SpeechManager {
  /**
   * Nói một câu thoại cho nhân vật
   */
  public say(personId: string, text: string, options: SpeechOptions): void;

  /**
   * Xóa toàn bộ thoại của một owner cụ thể (gọi khi mode kết thúc / cleanup)
   */
  public clearByOwner(owner: string): void;

  /**
   * Xóa toàn bộ thoại trong cảnh và khôi phục bong bóng về tên chuẩn
   */
  public clearAll(): void;
}

export const speech: SpeechManager;
```

### 2.2. Quy tắc thực thi:
1. **Kiểm tra công tắc câu thoại:** `speech.say` **BẮT BUỘC** kiểm tra `captionsEnabled()`. Nếu `captionsEnabled() === false` thì hàm lập tức trở về (no-op), không tạo bóng thoại, không rò text.
2. **Tự động dọn dẹp:**
   - Khi hết thời gian `ttl`: Bong bóng tự động biến mất hoặc trở về hiển thị `displayName` chuẩn.
   - Khi sự kiện `'round:end'` phát ra hoặc khi Mode gọi `cleanup()`: Toàn bộ thoại của owner đó bị thu hồi sạch sẽ.
3. **Bộ kiểm tra bất thường (Scene Invariants):** Chỉ kiểm tra theo `owner` đang hoạt động (không báo lỗi nhầm khi mode đang diễn thoại hợp lệ).

---

## 3. HỢP ĐỒNG HIỆU ỨNG NỀN (BACKDROP EFFECTS API) — Agent `backdrop`

Đảm bảo bối cảnh trường NEU và toàn cảnh môi trường phản ứng sống động với mọi mode diễn hoạt thay vì là một bức tranh dán tĩnh.

### 3.1. Chữ ký phương thức `backdrop.setEffect`
```typescript
export type BackdropEffectName =
  | 'shake'        // Nhà cửa, biển hiệu rung theo các tầng parallax
  | 'dim'          // Bầu trời và cảnh tối dần (mất điện, mây che)
  | 'blackout'     // Mất điện đột ngột, đèn đường & biển hiệu chớp tắt
  | 'flicker'      // Ánh sáng chập chờn (hiệu ứng máy gắp arcade, đĩa bay)
  | 'wind'         // Gió mạnh: cờ phướn, dây cờ "70 NĂM", băng rôn, lá cây lay mạnh; lá bay ngang
  | 'tint'         // Đổi tông màu cả cảnh: tím nhạt (UFO), aqua (dưới nước), vàng ấm (Cụ Chó), hồng neon (Claw)
  | 'lightRays'    // Tia sáng thần thánh / tia UFO chiếu từ trên xuống hoặc từ phía sau
  | 'glow'         // Viền sáng rực quanh các tòa nhà, mái ngói
  | 'waterLevel';  // Mực nước dâng ngập các lớp nền từ dưới lên (0.0 -> 1.0), có bọt sóng & phản chiếu

export interface BackdropEffectOptions {
  intensity?: number;  // 0.0 đến 1.0 (mặc định 1.0)
  duration?: number;   // Thời gian tồn tại tính bằng giây (0 = giữ nguyên cho tới khi reset)
  color?: number;      // Mã màu tint (hex)
}

export interface BackdropController {
  setEffect(name: BackdropEffectName, options?: BackdropEffectOptions): void;
  resetEffect(name: BackdropEffectName): void;
  resetAllEffects(): void;
}

export const backdrop: BackdropController;
```

### 3.2. Quy tắc thực thi:
- Hỗ trợ phối hợp nhiều hiệu ứng cùng lúc (ví dụ: `backdrop.setEffect('dim')` + `backdrop.setEffect('wind')` + `backdrop.setEffect('shake')`).
- Mỗi hiệu ứng phải có phiên bản nhẹ khi `config.reducedEffects = true`.
- Khi Mode kết thúc, gọi `backdrop.resetAllEffects()` đưa toàn bộ môi trường về trạng thái ban đầu.

---

## 4. HỢP ĐỒNG CỔNG BẮT ĐẦU LƯỢT & CẤU HÌNH TRỌNG SỐ MODE — Agent `logic` & `ui`

### 4.1. Cổng bắt đầu lượt duy nhất: `engine.requestRound()`
Để triệt tiêu lỗi bấm nút "Bốc!" mà popup cũ không tắt, hoặc bấm đúp sinh ra hai lượt chạy chồng lấn:
```typescript
// Trên PickEngine:
public requestRound(): Promise<PickResult | null>;
```
**Trình tự thực thi bắt buộc bên trong `engine.requestRound()`:**
1. **Đóng popup kết quả cũ:** Phát sự kiện `'modal:result:close'` hoặc trực tiếp đóng `resultModal` nếu đang mở.
2. **Re-entrancy Guard (Chống chạy chồng):** Nếu `store.getState().isRunning === true` $\to$ lập tức bỏ qua (reject / return null).
3. **Kiểm tra ứng viên hợp lệ:** Nếu không còn ai hợp lệ (`weight > 0` và `alive === true`) $\to$ phát cảnh báo `NO_ELIGIBLE`.
4. **Kiểm tra chế độ hợp lệ:** Nếu tất cả mode có trọng số bằng 0 $\to$ phát cảnh báo `NO_MODE_ENABLED`.
5. **Chốt danh sách `chosen`** theo thuật toán Crypto RNG.
6. **Chọn mode theo `modeWeights`** (nếu mode là "Bất ngờ").
7. **Kích hoạt mode hoạt cảnh** và cập nhật `store.setIsRunning(true)`.

> **BẮT BUỘC:** Mọi nút và phím bấm kích hoạt lượt mới (phím `Space`, nút "Bốc!" ở thanh điều khiển, nút "Tiếp tục / Bốc tiếp" ở popup kết quả, phím `Enter`) **ĐỀU PHẢI GỌI `engine.requestRound()`**.

### 4.2. Hệ số chế độ `modeWeights` trong Config
```typescript
export interface Config {
  // ... các cài đặt hiện có
  modeWeights: Record<string, number>; // modeId -> số thực 0..10, bước 0.5 (mặc định 1)
}
```
- Khi chọn chế độ "Bất ngờ": Mode có `modeWeights[id] === 0` **TUYỆT ĐỐI KHÔNG BAO GIỜ ĐƯỢC CHỌN**.
- Quy tắc "không lặp liền mode" được duy trì khi còn $\ge 2$ mode có trọng số $> 0$.
- Trong UI Cài đặt: Mode có trọng số 0 hiển thị nhãn **"Tắt"** (hàng xám hóa). Người dùng chọn thủ công mode đang tắt sẽ thấy `(đang tắt)` và nút "Bốc!" bị vô hiệu hóa.

---

## 5. HỢP ĐỒNG THÚ PRESET & FACTORY SINH VẬT (`buildCreature`) — Agent `char`

Khắc phục lỗi khi chọn preset con vật (bò, gà, vịt...) chỉ hiện khối trắng bo góc; đồng thời đồng bộ toàn bộ thú nền (chó, mèo, chim) về cùng một họ hình ảnh vector style guide.

```typescript
export type CreatureKind = 'cow' | 'chicken' | 'duck' | 'cat' | 'rabbit' | 'bear' | 'dog';

export interface CreatureActor extends Actor {
  kind: 'creature';
  creatureKind: CreatureKind;
  variant: number;
  playWalk(delta: number): void;
  playFlail(delta: number): void;
}

/**
 * Hàm xuất xưởng sinh vật chuẩn vector style guide
 */
export function buildCreature(kind: CreatureKind, variant?: number): CreatureActor;
```
- **Tạo hình chuẩn style guide:**
  - Bò: Đốm đen/nâu, sừng vàng bo tròn, mũi hồng có lỗ mũi, tai vểnh, đuôi có chỏm lông.
  - Gà / Vịt: Mỏ vàng cam, mào đỏ (với gà), cánh xòe, chân vịt có màng / chân gà có ngón.
  - Chó / Mèo / Thỏ / Gấu: Tai vểnh, má hồng, mắt tròn có highlight, viền mận tím `#6B3A5B`, bóng đổ mềm.
- **Tương thích 2 trong 1:** Dùng được cả làm **Avatar người chơi** (trong danh sách bốc thăm) lẫn **Thú cưng đi dạo trên phố**.

---

## 6. HỢP ĐỒNG TỐC ĐỘ HOẠT ẢNH & THỜI LƯỢNG (`choreo.timeScale`) — Agent `logic` & `perf`

Để loại bỏ triệt để lỗi hoạt cảnh bốc bị tăng tốc dần qua các lượt chơi:
1. **MỘT nguồn duy nhất `choreo.timeScale`:**
   ```typescript
   export function setChoreoTimeScale(scale: number): void;
   export function getChoreoTimeScale(): number;
   ```
   Mặc định luôn là `1.0`. Tuyệt đối không để mode tự ý nhân dồn `timeScale *= 1.2` hoặc ticker chạy chồng lấn.
2. **Cung cấp `engine.metrics`:**
   ```typescript
   export interface EngineMetrics {
     activeTickers: number;
     activeTweens: number;
     activeListeners: number;
     registeredActors: number;
     speechActiveCount: number;
   }
   export function getEngineMetrics(): EngineMetrics;
   ```
   Sau mỗi lượt bốc (khi `cleanup()` hoàn tất), mọi chỉ số `activeTickers`, `activeTweens` phải trở về mức nền ban đầu ($\Delta = 0$). Test 30 lượt liên tiếp chứng minh thời lượng mỗi lượt ổn định với sai số $< 10\%$.

---

## 7. BẢNG TỔNG HỢP SFX VÀ PHÂN LỚP HOẠT CẢNH
- **Âm thanh chuẩn qua `src/audio/api.ts`:**
  - SFX UFO: `ufo_arrive`, `ufo_beam_loop`, `ufo_pull`, `ufo_swallow`, `panic_scream`
  - SFX Sóng Thần: `wave_warning`, `underwater_ambient`, `bubble_encapsulate`, `bubble_pop`, `wave_recede`
  - SFX Bồ Nông: `pelican_swoop`, `pelican_gulp`, `pelican_spit`, `pelican_splat`
  - SFX Cụ Chó: `dog_aura`, `dog_lasso_cast`, `dog_lasso_pull`, `dog_sack_drop`, `dog_sack_cinch`
  - SFX Máy Gắp: `claw_move`, `claw_drop`, `claw_grip`, `claw_miss`, `claw_win`
- Mọi mốc hoạt cảnh **BẮT BUỘC** định thời qua `ChoreoTimeline` (`src/core/choreo.ts`).
