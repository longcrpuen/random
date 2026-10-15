# HỢP ĐỒNG API VÀ GIAO TIẾP DÙNG CHUNG (SHARED CONTRACTS) — PHASE 3f
*Tài liệu kỹ thuật bắt buộc cho toàn bộ các Agent tham gia Phase 3f*
*Chủ đề: Đồng bộ ngôn ngữ thiết kế, làm to nhân vật trình chiếu, sân khấu & camera, chốt chặn thời gian, tri ân phụ nữ cute hồng*

---

## 1. HỢP ĐỒNG SÂN KHẤU & ĐIỀU KHIỂN CAMERA (`stage` & `camera`) — Agent `stage`

Để đảm bảo hiển thị hoàn hảo trên mọi tỷ lệ màn hình (16:9, siêu rộng 21:9, 32:9, laptop 1366x768, mobile 390x844, và zoom 50%, 67%, 125%), cũng như chế độ Trình Chiếu Máy Chiếu (phím `P` và `F11`):

### 1.1. Kích thước Logic & Stage Bounds
- **Kích thước logic chuẩn:** `1920 x 1080`.
- **`stage.bounds`:** Hình chữ nhật biên an toàn cho mọi diễn viên và mode bay lượn:
  ```typescript
  export interface StageBounds {
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
    width: number;
    height: number;
  }
  ```
- **`stage.clamp(point: { x: number; y: number }): { x: number; y: number }`:**
  Kẹp tọa độ bất kỳ vào bên trong `stage.bounds` (có đệm an toàn padding ~30px) để không bao giờ có nhân vật hay vật thể rơi ra ngoài khung hình.
- **`stage.enterPresentation(): void` / `stage.exitPresentation(): void`:**
  Chuyển đổi chế độ Trình Chiếu toàn cảnh (mở rộng biên, ẩn UI rườm rà, phóng to phông chữ kết quả).

### 1.2. Camera Dynamic Focus (`camera`)
```typescript
export interface CameraFocusOptions {
  zoom?: number;       // Mức zoom (ví dụ: 1.25 -> 1.45, mặc định 1.3)
  duration?: number;   // Thời gian tween (giây, mặc định 0.8s)
}

export interface CameraController {
  focus(actors: Actor[] | { x: number; y: number }[], options?: CameraFocusOptions): Promise<void>;
  reset(duration?: number): Promise<void>;
  readonly isFocused: boolean;
}
```
> **BẮT BUỘC:** Mọi mode hoạt cảnh (UFO, Bồ Nông, Máy Gắp, Sóng Thần, Cụ Chó) **PHẢI** sử dụng `stage.bounds` cho đường bay / quỹ đạo di chuyển, và phối hợp gọi `camera.focus(...)` khi bốc người (nếu `config.cameraFocus === true`).

---

## 2. HỢP ĐỒNG STYLEKIT — ĐỒNG BỘ NÉT VẼ & PHONG CÁCH (`src/world/style/stylekit.ts`)

Toàn bộ các agent vẽ (char, creatures, backdrop, ufo, pelican, claw, tsunami, dog) **BẮT BUỘC** gọi qua StyleKit:
```typescript
import { StyleKit, strokeFor, applyOuterStroke, applyInnerStroke, drawOutlined } from '../world/style/stylekit';
```
- **Màu viền duy nhất:** Mận chín `#6B3A5B` (`0x6B3A5B`).
- **Mối nối và đầu nét:** Luôn bo tròn (`join: 'round'`, `cap: 'round'`).
- **Công thức độ dày nét:**
  - Nét ngoài: `stroke = Math.round(Math.min(Math.max(displayedHeight * 0.03, 2), 5))` px.
  - Nét chi tiết trong: `innerStroke = Math.round(stroke * 0.6)` (60% nét ngoài).
- **Cấm:** Tuyệt đối không hardcode độ dày nét tự do ngoài `src/world/style/`.

---

## 3. HỢP ĐỒNG CẤU HÌNH MỚI (`Config`) & CHỐT CHẶN AN TOÀN — Agent `logic` & `ui`

### 3.1. Các Cài Đặt Mới trong `Config`:
```typescript
export type ActorScaleSetting = 'vua' | 'lon' | 'rat_lon';
export type ClawSpeedSetting = 'cham' | 'vua' | 'nhanh';

export interface Config {
  // ... các cấu hình hiện có
  actorScale: ActorScaleSetting;    // 'vua' (1.0) | 'lon' (1.35, MẶC ĐỊNH) | 'rat_lon' (1.7)
  clawSpeed: ClawSpeedSetting;      // 'cham' (0.6, MẶC ĐỊNH) | 'vua' (0.85) | 'nhanh' (1.1)
  cameraFocus: boolean;             // MẶC ĐỊNH true
}
```

### 3.2. Chốt Chặn An Toàn & Ngân Sách Thời Gian:
1. **`engine.modeBudget(N: number): number`:**
   Trả về ngân sách thời gian tối đa (ms) cho lượt bốc tùy theo số người $N$:
   $\text{budget}(N) = 4500 + N \times 850\text{ ms}$ (tối đa 22000ms).
2. **`PickMode.abort?(reason: string): void`:**
   Phương thức hủy an toàn tùy chọn trên interface `PickMode`. Nếu lượt bốc vượt quá ngân sách thời gian, engine gọi `mode.abort('TIMEOUT')` để dọn dẹp hiện trường và lập tức hiển thị kết quả, không treo app.
3. **`choreo.step(name: string, { maxMs, onTimeout })`:**
   Bảo vệ từng bước animation trong ChoreoTimeline, nếu một bước bị trễ quá `maxMs`, tự động kích hoạt callback `onTimeout` để chuyển bước kế tiếp.

---

## 4. HỢP ĐỒNG POSE KHÓA (`lockPose`) — Agent `char`

Khắc phục tình trạng nhân vật đang diễn hoạt (bị kẹp, bị hút, vùng vẫy, ghì váy) bị vòng lặp đi bộ `walk cycle` hoặc hệ thống né va chạm vô tình ghi đè tư thế:
```typescript
// Trong PersonSprite hoặc character-builder:
setPose(person: Person, pose: PoseType, options?: { lock?: boolean; duration?: number }): void;
unlockPose(person: Person): void;
clearPose(person: Person): void;
```
- Khi `lock: true`: Pose được khóa chặt. `walk cycle` và các hàm update vị trí bình thường **TUYỆT ĐỐI KHÔNG ĐƯỢC** thay đổi pose cho tới khi gọi `unlockPose()` hoặc `clearPose()`.

---

## 5. HỢP ĐỒNG CREATURE FACTORY & CHÚ BÒ PHI CÔNG (`buildCowPilot`) — Agent `creatures`

### 5.1. `buildCreature(kind, variant)`:
Vẽ 100% bằng code vector qua StyleKit cho 7 loài: `'cow' | 'chicken' | 'duck' | 'cat' | 'rabbit' | 'bear' | 'dog'`.
Hỗ trợ co giãn kích thước theo `actorScale`.

### 5.2. `buildCowPilot()` (Chú bò phi công lái UFO):
```typescript
export interface CowPilotActor extends Actor {
  setSteering(direction: number): void; // -1 (trái), 0 (thẳng), 1 (phải)
  setExcited(excited: boolean): void;
}
export function buildCowPilot(): CowPilotActor;
```
- Tạo hình: Chú bò cute đội mũ phi hành gia / kính bảo hộ, ngồi trong vòm kính trong suốt của đĩa bay UFO, hai tay nắm vô lăng / cần gạt lắc lư theo hướng bay của đĩa, biểu cảm tinh nghịch tri ân người xem.

### 5.3. Speech API Mở Rộng:
`speech.say(actorId: string, text: string, options: SpeechOptions): void`
Nhận mọi `actorId` trong cảnh, bao gồm cả NPC và thú cưng (chú cún sủa gâu gâu hài hước khi giật mình).

---

## 6. HỢP ĐỒNG ACTOR REGISTRY & BACKDROP EFFECTS (GIỮ VỮNG TỪ 3e)
- `world.actors.applyEffectToAll(...)` với 7 hiệu ứng chuẩn: `lift`, `wind`, `float`, `panic`, `freeze`, `highlight`, `shake`.
- `backdrop.setEffect(...)` với 9 hiệu ứng toàn cảnh: `shake`, `dim`, `blackout`, `flicker`, `wind`, `tint`, `lightRays`, `glow`, `waterLevel`.
- Dọn sạch 100% trong `finally` qua `backdrop.resetAllEffects()`, `actors.resetAll()`, `speech.clearByOwner(...)`.
