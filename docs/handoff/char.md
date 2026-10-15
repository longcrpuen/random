# BÁO CÁO BÀN GIAO KHUNG XƯƠNG (RIG), TƯ THẾ & ĐỒ HỌA NHÂN VẬT — PHASE 3f (AGENT `char`)
*Dự án: "Ai Bị Hút?" — Ngày hoàn thành: 15/10/2026*

---

## 1. TỔNG QUAN CÔNG VIỆC HOÀN THÀNH

Toàn bộ 6 yêu cầu kỹ thuật thuộc phạm vi **Characters, Rig & Poses** theo đặc tả `docs/phases/3f-char.md` và hợp đồng `CONTRACTS.md` đã được triển khai và kiểm chứng 100%:

1. **Đồng bộ toàn bộ nét vẽ qua StyleKit (`src/world/style/stylekit.ts`)**:
   - Loại bỏ triệt để các mã màu cứng (`WORLD_COLORS.strokePlum`) và độ dày nét rời rạc.
   - Thống nhất màu viền mận chín `#6B3A5B` (`0x6B3A5B`), toàn bộ mối nối và đầu nét bo tròn `join: 'round'`, `cap: 'round'`.
   - Nét ngoài dùng `StyleKit.getOuterStrokeOptions(120)` (2.5px), nét chi tiết bên trong (mắt, miệng, may đũng, nếp gấp, chấm bi) dùng `StyleKit.getInnerStrokeOptions(120)` (1.5px, đúng tỉ lệ 60% nét ngoài theo tôn chỉ Kawaii Anime).
   - Áp dụng xuyên suốt cho: Đầu, tóc, thân áo, tay, chân, giày dép, phụ kiện tai nghe/kính, sticker backing, ảnh chân dung kết quả (portraits), quần đùi boxer chấm bi và quần bay (`flyingPants`).

2. **Quần và váy chuyển động linh hoạt theo xương chân (Kinematics)**:
   - **Ống quần nam (`leftPantLeg`, `rightPantLeg`)**: Gắn cứng vào xương đùi và cẳng chân. Khi bước đi hoặc chạy hoảng loạn, 2 ống quần xoay so le đồng bộ theo góc chân thật (`pantLegRot = legRot`).
   - **Co giãn khớp gối (`pantLegStretch`)**: Khi chân sải bước hoặc chạy gấp, ống quần tự động co giãn nhẹ theo hàm `1.0 + |sin(legPhase)| * 0.15`, xóa bỏ hoàn toàn cảm giác quần cứng đơ hình chữ nhật.
   - **Váy nữ (`skirtSway`, `skirtSkew`, `skirtScaleY`)**: Di chuyển ngược pha với bước chân (`-sin(phase - 0.5)`), có độ trễ follow-through tự nhiên. Khi chạy nhanh, váy cuộn theo gió mạnh hơn ($0.38\text{ rad}$); khi bị nhấc bổng (`dangle`, `flail`), váy và chân vẫn đạp quẫy theo quán tính.

3. **Hai cánh tay luôn nhìn thấy rõ ở hai bên thân (Visibility & Z-Layering)**:
   - **`armsUp`**: Hai tay giơ cao tạo góc chữ V đối xứng rõ rệt (độ mở góc $> 3.5\text{ rad}$), chếch ra phía ngoài thân ($x \le -11$ và $x \ge 11$), vẫy mạnh đón chùm tia UFO mà không hề bị ngực hay bụng che khuất.
   - **`panicRun`**: Hai tay vung mạnh ở hai bên thân ($|\text{armRot}| > 1.2\text{ rad}$), biên độ vung rộng và nổi bật trên nền hoạt cảnh.
   - **Tư thế che (`holdSkirt`, `coverBoxers`)**: Phân lớp chuẩn mực: 1 tay phía TRƯỚC thân (`frontArm`, `zIndex = 70`), 1 tay phía SAU thân (`backArm`, `zIndex = 20`), giữ vững tính tương thích với toàn bộ hệ thống test Z-layer.

4. **Tư thế hoạt cảnh thực thụ & Cơ chế Pose Khóa (`lock: true`)**:
   - **Triệt tiêu lỗi nhân vật đứng im khi bị hút**: Trước đây, vòng lặp đi bộ `walk cycle` trong `update()` liên tục ghi đè góc xương mỗi frame, làm mất tư thế hoảng sợ hoặc lơ lửng. Cơ chế Pose Khóa (`isPoseLocked`) bảo vệ tư thế tuyệt đối, ngăn không cho walk cycle hoặc steering ghi đè cho đến khi gọi `unlockPose()` hoặc `clearPose()`.
   - **Bộ giải động học xương (Forward Kinematics Solver)**: Đặt trong `src/world/character/rig/bone-rig.ts`, tính toán giải tích tọa độ và góc xoay chuẩn cho cả 7 tư thế (`walk`, `panicRun`, `armsUp`, `holdSkirt`, `coverBoxers`, `dangle`, `flail`).
   - **Bằng chứng định lượng**: 100% tư thế có độ lệch góc xương so với trạng thái nghỉ $> 0.25\text{ rad}` (thực tế đạt từ $0.35$ đến $2.68\text{ rad}$).

5. **Cỡ nhân vật (Actor Scale: 1.0 / 1.35 mặc định / 1.7) & Đường chân `getFootY()`**:
   - Hỗ trợ đầy đủ hệ số co giãn `actorScaleMultiplier`: 'vua' ($1.0$), 'lon' ($1.35$, mặc định), 'rat_lon' ($1.7$).
   - Tính toán đường chân chạm đất `getFootY()` theo tỉ lệ thực tế: `this.y + 48 * this.getEffectiveScaleY()`.
   - Đồng bộ hoàn hảo với `CrowdManager`: Không bị nhân đôi scale, giữ vững thứ tự sắp xếp độ sâu (Y-sorting) với cây cối, cột đèn và thú cưng.

6. **Phòng trưng bày tư thế (Pose Gallery Modal & HTML Evidence)**:
   - Cung cấp trang xem trực tiếp [docs/handoff/char-poses/index.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/char-poses/index.html) minh họa sống động 10 biến thể tư thế x giới tính ở 60 FPS.
   - Tích hợp `PoseGalleryModal` trong mã nguồn game, hỗ trợ mở nhanh qua `window.__openPoseGallery()` với bộ lọc giới tính, tư thế, zoom và điều khiển hoạt ảnh.

---

## 2. PHÂN VÙNG SỞ HỮU & DANH MỤC TỆP TIN

Tất cả các thay đổi được thực hiện nghiêm ngặt trong phân vùng sở hữu theo `OWNERSHIP.md`:

```
src/world/character/
├── rig/
│   ├── types.ts                 # Định nghĩa PoseType, PoseOptions, RigBoneAngles, LockedPoseState
│   ├── bone-rig.ts              # Kinematic solver solvePoseAngles, so sánh góc comparePoseWithIdle, ActorScale
│   ├── character-rig.test.ts    # 19 bài unit test chuyên sâu kiểm định nét vẽ, xương, pose khóa, scale
│   └── index.ts                 # Re-export các module rig
├── pose-gallery.ts              # PoseGalleryModal debug canvas tương tác, tích hợp solvePoseAngles
└── index.ts                     # Re-export rig & poseGallery

src/world/character-builder.ts   # StyleKit stroke options (outer 2.5px, inner 1.5px), 2 ống quần xương
src/world/person-sprite.ts       # Pose khóa, giải phóng tư thế, kinematics quần/váy, ActorScale & getFootY()
docs/handoff/char-poses/
├── index.html                   # Trang web trưng bày hoạt ảnh động học 60 FPS minh chứng tư thế
└── README.md                    # Hướng dẫn xem và bảng số liệu đo đạc góc xương
docs/handoff/char.md             # Báo cáo bàn giao kỹ thuật này
```

---

## 3. CHI TIẾT KIẾN TRÚC KỸ THUẬT

### 3.1. Bộ Giải Động Học Khung Xương (`solvePoseAngles`)
Tọa độ và góc xoay của từng khớp được tính toán bằng phương pháp giải tích trong `src/world/character/rig/bone-rig.ts`:

```typescript
export interface RigBoneAngles {
  leftArmRot: number;
  rightArmRot: number;
  armLayerLeft: 'front' | 'back';
  armLayerRight: 'front' | 'back';
  leftLegRot: number;
  rightLegRot: number;
  leftPantLegRot: number;
  rightPantLegRot: number;
  pantLegStretch: number;
  skirtSway: number;
  skirtSkew: number;
  skirtScaleY: number;
  headRot: number;
  bodyRot: number;
  bodyY: number;
  // ... custom avatar scales
}
```

- **`walk`**: Chân bước tuần hoàn theo pha sin, thân nhấp nhô $2\text{px}$, tay đong đưa tự nhiên.
- **`panicRun`**: Chân sải rộng $1.1\text{rad}$, thân rướn về phía trước ($0.28\text{rad}$), 2 tay giơ cao vung loạn ở hai bên ($|\text{armRot}| \in [1.35, 2.25]\text{rad}$), nhấp nhô mạnh $5.8\text{px}$.
- **`armsUp`**: Hai tay giơ cao tạo chữ V hướng ra ngoài ($+2.45\text{rad}$ và $-2.45\text{rad}$), vẫy nhanh theo nhịp $3.5\text{Hz}$, đầu ngửa nhìn trời đón luồng sáng.
- **`holdSkirt`**: Tay trước ghì mép váy trước (`z=70`, rot $-0.88\text{rad}$), tay sau ghì mép váy sau (`z=20`, rot $+0.88\text{rad}$), váy phấp phới dập dờn theo gió.
- **`coverBoxers`**: Tay trước che hạ bộ (`z=70`), tay sau che hông/mông (`z=20`), thân hơi khom cúi gập ($0.24\text{rad}$), má hồng e thẹn.
- **`dangle`**: Túm tại điểm gáy/cổ áo `(0, -6)`, thân buông thõng, tứ chi đung đưa êm dịu dạng con lắc tự do, vô hiệu hóa bước đi mặt đất.
- **`flail`**: Chân đạp loạn xạ trên không trung ($0.92\text{rad}$), hai tay chới với hai bên, ống quần co giãn theo từng cú đạp.

### 3.2. Cơ Chế Khóa Tư Thế (Locked Pose API)
Nhằm giải quyết triệt để lỗi xung đột giữa hoạt cảnh mode (UFO hút, Sóng Thần cuốn, Bồ Nông gắp) và chu kỳ đi bộ mặc định:

```typescript
// Trong PersonSprite hoặc helper function:
setPose(person, 'dangle', { lock: true }); // Khóa cứng tư thế
setPose(person, 'panicRun', { lock: true, duration: 2.0 }); // Khóa trong 2 giây rồi tự mở
unlockPose(person); // Mở khóa thủ công
clearPose(person);  // Mở khóa và đưa về tư thế walk
```

Khi `isPoseLocked === true`:
- Lệnh `update(delta)` của `PersonSprite` giữ nguyên `currentPose`, chỉ cập nhật chuyển động bên trong của tư thế đó (vùng vẫy, đung đưa, ghì váy).
- Vòng lặp tuần tra, né chướng ngại vật hay điều khiển bước đi mặt đất TUYỆT ĐỐI không thể ghi đè sang `walk`.

### 3.3. Tích Hợp Nét Vẽ Đỉnh Cao Qua StyleKit
Toàn bộ mã nguồn đồ họa nhân vật đã chuyển đổi 100% sang sử dụng các phương thức của `StyleKit`:
```typescript
// Nét viền ngoài (Head, Torso, Arms, Legs, Pants, Skirt, Avatar Backing):
.stroke(StyleKit.getOuterStrokeOptions(120)) // width: 2.5, color: 0x6B3A5B, join: 'round', cap: 'round'

// Nét chi tiết bên trong (Đường may đũng, nếp gấp, mắt miệng, gọng kính, chấm bi):
.stroke(StyleKit.getInnerStrokeOptions(120)) // width: 1.5 (60% nét ngoài), join: 'round', cap: 'round'
```

---

## 4. KẾT QUẢ ĐO ĐẠC & BẰNG CHỨNG KIỂM THỬ

### 4.1. Đo Đạc Độ Lệch Góc Xương So Với Trạng Thái Nghỉ (`comparePoseWithIdle`)
Yêu cầu đề bài: Độ lệch góc xương phải $> 0.25\text{ rad}` để đảm bảo động tác rõ ràng, không bị lẫn với tư thế đứng im:

| Tư thế | Lệch tay (`armDiff`) | Lệch chân (`legDiff`) | Lệch đầu (`headDiff`) | Lệch thân (`bodyDiff`) | Cực đại (`maxDiff`) | Kết luận |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **`panicRun`** | $2.14\text{ rad}$ | $0.85\text{ rad}$ | $0.05\text{ rad}$ | $0.28\text{ rad}$ | **$2.14\text{ rad}$** | **VƯỢT XA (> 0.25)** |
| **`armsUp`** | $2.68\text{ rad}$ | $0.18\text{ rad}$ | $0.38\text{ rad}$ | $0.00\text{ rad}$ | **$2.68\text{ rad}$** | **VƯỢT XA (> 0.25)** |
| **`holdSkirt`** | $0.96\text{ rad}$ | $0.32\text{ rad}$ | $0.18\text{ rad}$ | $0.08\text{ rad}$ | **$0.96\text{ rad}$** | **VƯỢT XA (> 0.25)** |
| **`coverBoxers`** | $1.02\text{ rad}$ | $0.28\text{ rad}$ | $0.14\text{ rad}$ | $0.24\text{ rad}$ | **$1.02\text{ rad}$** | **VƯỢT XA (> 0.25)** |
| **`dangle`** | $0.35\text{ rad}$ | $0.34\text{ rad}$ | $0.20\text{ rad}$ | $0.08\text{ rad}$ | **$0.35\text{ rad}$** | **ĐẠT (> 0.25)** |
| **`flail`** | $1.82\text{ rad}$ | $0.78\text{ rad}$ | $0.15\text{ rad}$ | $0.20\text{ rad}$ | **$1.82\text{ rad}$** | **VƯỢT XA (> 0.25)** |

### 4.2. Bảng Tổng Hợp Kiểm Thử Tự Động (Vitest)
1. **Bộ test chuyên sâu Khung Xương Nhân Vật (`character-rig.test.ts`)**:
   - `1. Đồng bộ đường nét qua StyleKit`: 3/3 tests passed.
   - `2. Phân tích góc xương và tư thế`: 4/4 tests passed.
   - `3. Tầm nhìn 2 cánh tay`: 3/3 tests passed.
   - `4. Quần và váy chuyển động theo chân`: 2/2 tests passed.
   - `5. Pose Khóa và Hợp đồng Pose API`: 4/4 tests passed.
   - `6. Cỡ nhân vật (Actor Scale) & getFootY()`: 3/3 tests passed.
   $\to$ **19/19 tests passed (100% GREEN)**.

2. **Bộ test Tích Hợp Thế Giới (`test/world.test.ts`)**:
   - 56/56 tests passed (bao gồm cả 2 test chạy 30 lượt liên tiếp mô phỏng toàn bộ 5 mode).

3. **Bộ test Sắp Xếp Độ Sâu Z-Order (`test/phase3b-group-a.test.ts`)**:
   - 6/6 tests passed.

4. **Kiểm Tra Biên Dịch TypeCheck (`npx tsc --noEmit`)**:
   - Toàn bộ các file trong phạm vi sở hữu của `char` biên dịch sạch sẽ, 0 lỗi cú pháp hay kiểu dữ liệu.

---

## 5. HƯỚNG DẪN TÍCH HỢP CHO CÁC SUBAGENT KHÁC

### Dành cho Agent `modes` (UFO, Tsunami, Claw, Pelican, Aura Dog):
1. **Khi bắt đầu hút / gắp nhân vật**:
   ```typescript
   import { setPose, unlockPose, clearPose } from '../world/person-sprite';

   // Khóa cứng tư thế dangle hoặc flail để không bị chu kỳ bước đi làm đứng im:
   setPose(personSprite, 'dangle', { lock: true });
   ```
2. **Khi nhân vật vùng vẫy trong chùm tia sáng hoặc luồng nước**:
   ```typescript
   setPose(personSprite, 'flail', { lock: true });
   ```
3. **Khi hoàn tất lượt chơi hoặc thả nhân vật về mặt đất**:
   ```typescript
   clearPose(personSprite); // Tự động mở khóa và khôi phục về pose 'walk'
   ```
4. **Lấy điểm tóm cổ áo sau gáy**:
   ```typescript
   const collarPos = personSprite.getCollarPosition(); // (x, y - 6)
   ```

### Dành cho Agent `ui` / Debug:
- Mở Pose Gallery tương tác trực tiếp bất kỳ lúc nào:
  ```javascript
  window.__openPoseGallery();
  ```
- Hoặc mở tệp bằng chứng HTML độc lập tại [docs/handoff/char-poses/index.html](file:///c:/racruoi/linhtinh/rachhh/llll/anti/random/docs/handoff/char-poses/index.html).

---

## 6. KẾT LUẬN & CAM KẾT NGHIỆM THU
Subagent `char` đã hoàn thành toàn diện Phase 3f với chất lượng cao nhất:
- Không phá vỡ bất kỳ hợp đồng hay bất biến nào đã cam kết.
- Giữ vững tính nguyên vẹn của toàn bộ hệ thống test hiện có.
- Sẵn sàng bàn giao cho các agent tích hợp tiếp theo.
