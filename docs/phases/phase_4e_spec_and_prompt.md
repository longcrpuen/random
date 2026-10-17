# ĐẶC TẢ KỸ THUẬT \& CODE MẪU THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.E (11 HẠNG MỤC: SỬA CHẾ ĐỘ GHÉP, THIẾT KẾ LẠI TÓC \& QUẦN VÁY, ĐỒNG BỘ DEBUG, CỤ CHÓ CHAINSAW MAN VIBE, MÁY GẮP CỔNG KHÔNG GIAN ONE-PUNCH MAN, TÊN LAYER ƯU TIÊN TUYỆT ĐỐI \& XÓA CAMERA FOCUS)

> \*\*Quy ước đường dẫn bắt buộc trong dự án:\*\*
> - \*\*File đặc tả Phase (`.md`)\*\*: lưu tại \*\*`docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md`\*\*
> - \*\*File theo dõi tiến độ (`progress`)\*\*: khởi tạo và cập nhật tại \*\*`docs/handoff/PROGRESS\_PHASE\_4E.md`\*\*

Tài liệu này là bản đặc tả kỹ thuật kèm **Code TypeScript / PixiJS v8 / CSS hoàn chỉnh** cho **Phase 4.E** của dự án **"Ai Bị Hút?"**, giải quyết dứt điểm 11 vấn đề thực tế từ ảnh chụp kiểm thử mới nhất (`image\_267685.png` và `image\_2676a2.png`), khớp 100% với kiến trúc trong `STATE.md`, `CONTRACTS.md` và `DESIGN.md` (12 Color Tokens). Trước khi sửa bất kỳ dòng code nào, Agent **BẮT BUỘC** đọc toàn bộ tài liệu này tại `docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md`, áp dụng đúng **8 Skill trọng tâm** trong `.agents/skills/`, khởi tạo file theo dõi tiến độ tại `docs/handoff/PROGRESS\_PHASE\_4E.md` và thực thi trọn vẹn **11 hạng mục (`4E-01` đến `4E-11`)**.

\---

## 1\. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép đoạn lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> \*\*CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.E (11 HẠNG MỤC CHỐT):\*\*
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
> 1. \*\*Đọc tài liệu \& Áp dụng 8 Skill trọng tâm:\*\* Đọc toàn bộ file đặc tả `docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md` cùng `PROJECT\_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
> 2. \*\*Tạo \& Cập nhật File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS\_PHASE\_4E.md`):\*\* Khởi tạo ngay file `docs/handoff/PROGRESS\_PHASE\_4E.md` với bảng 11 hạng mục (`4E-01` đến `4E-11`) theo đúng mẫu trong Mục 3 của `docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md`. Đánh dấu `\[/]` khi bắt đầu sửa từng mục và `\[x]` ngay sau khi sửa xong + chạy pass test của mục đó.
> 3. \*\*Áp dụng chính xác giải pháp và Code mẫu trong Mục 2 của `docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md` cho cả 11 hạng mục:\*\*
>    - \*\*`4E-01` (`src/core/config.ts`, `src/core/store.ts`, `src/core/rng.ts`, `src/ui/overlay.ts`, `src/ui/settings-modal.ts` — Sửa lỗi chọn Chế độ Ghép luôn bị reset về Ngẫu nhiên):\*\* Giữ nguyên `pickConditionMode`, `customMinMale`, `customMinFemale` bên trong `sanitizeConfig()` (tuyệt đối không làm rơi trường khi lưu state!). Đồng bộ 2 chiều trạng thái active giữa popup `Mỗi lượt` ở Thanh dưới (Bottom Bar) và `SettingsModal`, đồng thời truyền `config.pickConditionMode` vào `pickRandomPersons()` trong `engine.requestRound()`.
>    - \*\*`4E-02` (`src/world/character-builder.ts` — Nghiên cứu \& Thiết kế lại toàn bộ Tóc cho cả 2 giới tính Nam \& Nữ):\*\* Xóa bỏ kiểu vẽ tóc hình tam giác/hình thang phẳng lơ lửng trên đỉnh đầu hoặc cục chữ L vuông vức. Thiết kế lại trọn bộ \*\*8 kiểu tóc Chibi Vector 2 lớp (`backHair` ở `zIndex = 12` sau đầu + `frontHair` ở `zIndex = 74` ôm trán và thái dương)\*\*: 4 kiểu tóc Nam (\*Layered Side-Swept\*, \*Fluffy Messy Shag\*, \*Korean Comma / Curtain Part\*, \*Soft Spiky Crop\*) và 4 kiểu tóc Nữ (\*Curved Hime Bob\*, \*Twin Low Pigtails\*, \*Wavy Cloud Long Hair\*, \*High Ribbon Bun\*).
>    - \*\*`4E-03` (`src/world/character-builder.ts` — Sửa lỗi Quần Nam "1 chân có 1 chân không" \& Váy Nữ bị chéo/bất đối xứng):\*\*
>      + \*\*Quần Nam (`pants` \& `shorts`)\*\*: Gắn đối xứng cả 2 ống quần `leftPantSleeve` (tâm `x = 0` trong `leftLeg`) và `rightPantSleeve` (tâm `x = 0` trong `rightLeg`) kèm phần cạp quần `pelvisWaistband` đối xứng tại `x = -9..+9` để cả 2 chân đều mặc quần đều đặn, tuyệt đối không còn cảnh 1 chân có quần 1 chân trần trụi!
>      + \*\*Váy Nữ (`skirt`)\*\*: Vẽ lại bằng hình thang xòe chữ A (A-line Pleated Skirt) \*\*đối xứng gương 100% qua trục `x = 0`\*\* (`top: -8.5..+8.5`, `bottom: -14.5..+14.5`) với gấu váy lượn sóng mềm và 2 đường xếp ly đối xứng tại `x = ±4.5`.
>    - \*\*`4E-04` (`src/ui/character-matrix-modal.ts`, `src/ui/pose-gallery-modal.ts`, `src/ui/actor-gallery-modal.ts` — Đồng bộ toàn bộ Chế độ Debug / Xem Nhân Vật):\*\* Cập nhật các modal debug (`F3`, `F6`, `F7`) dùng trực tiếp `buildCharacter()` / `PersonSprite` mới nhất (có đủ tóc mới, quần 2 ống, váy đối xứng), chạy ticker cập nhật `update(dt)` để preview đúng động tác mới và áp dụng style `.cartoon-control` đồng bộ với UI chính.
>    - \*\*`4E-05` (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts`, `src/world/scene.ts` — Nâng cấp Cụ Chó Đội Nón theo vibe \*Chainsaw Man\*, Bệ nâng huyền ảo tông hồng \& Đưa Layer Người bị bắt lên TRÊN nền tối):\*\*
>      + Đưa các nhân vật bị bắt (`chosen`) lên layer cao hơn lớp làm tối nền (`backdrop.dim`) để người bị bắt luôn sáng rõ rực rỡ trên nền tối.
>      + Thay bệ nâng bông hoa đơn điệu bằng \*\*Ấn Chú Hồ Ly \& Dải Lụa Hồng Huyền Ảo (`Mystic Pink Kon Seal \& Floating Silk Pedestal`)\*\* tông hồng chủ đạo (`#FFE5EC`, `#FFB3C6`, `#FF8FAB`, `#F72585`).
>      + Thiết kế lại đám mây dưới chân Cụ Chó thành \*\*Mây Cuộn Phù Thế (`Ornate Ukiyo-e Swirling Cloud`)\*\* nhiều tầng xoắn ốc hoa mỹ; sửa bao đựng sau lưng Cụ Chó thành \*\*Tráp Phong Ấn \& Bầu Hồ Lô Thợ Săn Quỷ (`Chainsaw Man Sealed Scroll-Gourd Case`)\*\* quấn dây thừng đỏ hồng `#F72585` kèm lá bùa chú (\*Ofuda\*) bay trong gió.
>    - \*\*`4E-06` (`src/modes/tsunami/index.ts`, `src/modes/pelican/index.ts`, `src/world/scene.ts` — Sửa bug thả nhiều người chỉ hiện tên người cuối cùng + Sóng Thần nổ bóng cho người rơi thẳng khỏi vùng đất):\*\*
>      + Lưu trữ bảng tên người bị bắt trong `Map<string, PIXI.Container>` theo `person.id` (tuyệt đối không ghi đè biến đơn lẻ hay gọi `clear()` làm mất tên của những người thả trước!).
>      + Ở chế độ \*\*Sóng Thần (`tsunami`)\*\*: Khi bong bóng phát nổ ở trên cao, cho các nhân vật bị bắt \*\*rơi tự do xuyên thẳng xuống dưới và văng ra khỏi vùng đất / khỏi màn hình (`y > stage.bounds.yMax + 160`)\*\*, không ở lại trên đường phố.
>    - \*\*`4E-07` \& `4E-10` (`src/world/scene.ts`, `src/world/person-sprite.ts`, `src/modes/tsunami/index.ts`, `src/modes/ufo/index.ts` — Layer Tên Ưu Tiên Tuyệt Đối trên toàn bộ các Layer ở mọi chế độ + UFO ẩn tên khi chui vào cửa):\*\*
>      + Gắn `topmostWinnerNameHUD` làm con cuối cùng trực tiếp trên `app.stage` (`zIndex = 9999999`, nằm \*\*trên cả `worldContainer`, `modeContainer`, mặt nước Sóng thần và vỏ bong bóng\*\*).
>      + Thiết kế lại `WinnerNamePill` ở trạng thái bị bắt với nền vàng bơ `#FFE082`, viền kép hồng cánh sen `#F72585` (`4px`) + mận `#6B3A5B` (`3px`), chữ `Baloo 2 ExtraBold` cực dễ nhìn trong Sóng Thần.
>      + Riêng ở \*\*chế độ UFO\*\*: Ngay khi từng nhân vật bị hút bay chạm tới cửa hầm đĩa bay và thu nhỏ chui vào cửa (`progress >= 0.78`), \*\*lập tức ẩn bảng tên của người đó (`hideWinnerNamePill(victim.id)`)\*\* để các bảng tên không đè chồng lên nhau che mất phi thuyền UFO!
>    - \*\*`4E-08` (`src/modes/claw/portal-claw-actor.ts`, `src/modes/claw/index.ts` — Đập đi làm lại Máy Gắp Thú theo cơ chế Cổng Không Gian Đa Chiều kiểu \*One-Punch Man\*):\*\*
>      + Xóa cơ chế thanh ray cũ và sửa dứt điểm lỗi người thứ nhất bị gắp vẫn ở vị trí cũ (`victim.markCapturedByMode(true)` ngay khi gắp).
>      + Cho xuất hiện ngẫu nhiên các \*\*Cổng Không Gian Xoáy Đa Chiều (`HyperspacePortal`)\*\* (học cách hình họa cổng không gian của Blast / God trong \*One-Punch Man\*) ngay trên không trung phía trên từng mục tiêu; từ trong cổng không gian, các càng gắp phóng xuống bốc mục tiêu lên \*\*treo lơ lửng giữa không trung ngay dưới cổng không gian\*\*, đồng thời hiện bảng tên nhân vật thật to và rõ!
>    - \*\*`4E-09` (`src/world/person-sprite.ts`, `src/world/speech-manager.ts`, `src/modes/\*` — Giữ nguyên kích cỡ nhân vật bình thường `1.0x` khi bị bắt \& Tắt sạch câu thoại, chỉ hiện Tên):\*\*
>      + Xóa bỏ toàn bộ lệnh phóng to cơ thể nhân vật (`scale = 1.35x` hay `1.7x`) khi bị bắt — \*\*giữ nhân vật ở đúng kích cỡ bình thường (`scale = 1.0x`)\*\*!
>      + Khi nhân vật bị bắt, \*\*xóa và khóa ngay mọi câu thoại (`speech` / `quip`)\*\* của nhân vật đó, \*\*CHỈ hiển thị duy nhất Bảng Tên (`person.name`) phóng to rõ nét\*\* trên đầu!
>    - \*\*`4E-11` (`src/world/camera.ts`, `src/world/scene.ts`, `src/modes/\*`, `src/ui/settings-modal.ts` — Xóa bỏ hoàn toàn tính năng Dynamic Camera Focus):\*\* Biến `camera.focus()` và `camera.reset()` thành no-op trả về `Promise.resolve()` ngay lập tức, khóa `worldContainer.scale.set(1, 1)` và `position.set(0, 0)`, xóa toàn bộ lời gọi `camera.focus` trong các mode và xóa toggle trong Settings để tránh làm lệch tọa độ hay cắt góc nhìn.
> 4. \*\*Nghiệm thu:\*\* Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run`, kiểm tra trực quan trên trình duyệt thật và cập nhật hoàn tất `\[x]` trong `docs/handoff/PROGRESS\_PHASE\_4E.md`.

\---

## 2\. ĐẶC TẢ KỸ THUẬT \& CODE MẪU CHI TIẾT CHO 11 HẠNG MỤC (PHASE 4.E)

### 2.1. HẠNG MỤC `4E-01`: Sửa Lỗi Chọn Chế Độ Ghép (`pickConditionMode`) Luôn Bị Mặc Định Về Ngẫu Nhiên (`src/core/config.ts`, `src/core/store.ts`, `src/core/rng.ts`, `src/ui/overlay.ts`, `src/ui/settings-modal.ts`)

#### Nguyên nhân gốc rễ:

1. Trong `src/core/config.ts`, hàm `sanitizeConfig(raw)` tạo object kết quả bằng cách liệt kê thủ công các trường cũ nhưng **bỏ sót `pickConditionMode`, `customMinMale`, `customMinFemale`** (hoặc kiểm tra sai mảng hợp lệ), khiến mỗi lần `store.updateConfig({ pickConditionMode: 'pair\_mf' })` chạy qua `sanitizeConfig` đều bị ghi đè ngược về `'none'` (Ngẫu nhiên)!
2. Trong `src/ui/overlay.ts` và `src/ui/settings-modal.ts`, sự kiện click nút chọn chế độ ghép chỉ cập nhật biến cục bộ hoặc chưa gọi `this.store.updateConfig({ pickConditionMode })` kèm `this.syncConditionUI()`, hoặc `engine.requestRound()` chưa truyền `this.store.state.config.pickConditionMode` vào hàm `pickRandomPersons()`.

#### Code sửa bắt buộc:

```typescript
// 1. Trong src/core/types.ts:
export type PickConditionMode =
  | 'none'          // Ngẫu nhiên tự do
  | 'pair\_mf'       // Cân bằng Nam - Nữ (1 Nam 1 Nữ / chia đều)
  | 'only\_female'   // Chỉ bốc Nữ
  | 'only\_male'     // Chỉ bốc Nam
  | 'custom\_quota'; // Tùy chỉnh X Nam + Y Nữ

// 2. Trong src/core/config.ts — BẮT BUỘC giữ nguyên pickConditionMode trong sanitizeConfig:
const VALID\_CONDITION\_MODES: readonly PickConditionMode\[] = \[
  'none',
  'pair\_mf',
  'only\_female',
  'only\_male',
  'custom\_quota',
];

export function sanitizeConfig(raw: Partial<AppConfig> | undefined | null): AppConfig {
  const src = raw ?? {};
  const pickConditionMode: PickConditionMode = VALID\_CONDITION\_MODES.includes(
    src.pickConditionMode as PickConditionMode
  )
    ? (src.pickConditionMode as PickConditionMode)
    : 'none';

  return {
    ...DEFAULT\_CONFIG,
    ...src,
    pickCount: Math.max(1, Math.min(20, Number(src.pickCount) || DEFAULT\_CONFIG.pickCount)),
    pickConditionMode,
    customMinMale: Math.max(0, Math.min(20, Number(src.customMinMale) || 0)),
    customMinFemale: Math.max(0, Math.min(20, Number(src.customMinFemale) || 0)),
  };
}
```

```typescript
// 3. Trong src/ui/overlay.ts \& src/ui/settings-modal.ts — Khi người dùng bấm chọn chế độ ghép:
private handleSelectConditionMode(mode: PickConditionMode): void {
  // Cập nhật ngay vào Store (Store tự lưu localStorage và phát sự kiện cho cả Bottom Bar \& SettingsModal)
  this.store.updateConfig({ pickConditionMode: mode });
  this.renderPickCountPopover(); // Cập nhật ngay class .active và nhãn hiển thị
}

// 4. Trong src/core/engine.ts (hoặc nơi gọi pickRandomPersons):
const chosen = pickRandomPersons(alivePersons, config.pickCount, {
  conditionMode: config.pickConditionMode,
  customMinMale: config.customMinMale,
  customMinFemale: config.customMinFemale,
});
```

\---

### 2.2. HẠNG MỤC `4E-02`: Nghiên Cứu \& Thiết Kế Lại Toàn Bộ Tóc Của Nhân Vật Ở Cả 2 Giới Tính (`src/world/character-builder.ts`)

#### Phân tích lỗi trực quan từ Ảnh chụp (`image\_267685.png` \& `image\_2676a2.png`) và Nghiên cứu Chibi Vector Design:

* Qua ảnh chụp hiện tại:

  * **Tóc Nam** (`Đức Phong`, `Tuệ Lâm`, `Minh Khang`): Đang vẽ bằng một đa giác hình tam giác/hình thang phẳng lì đặt chênh vênh trên chóp đầu, không có mai tóc hai bên thái dương (`sideburns`), nhìn như đội mảnh bìa cứng.
  * **Tóc Nữ** (`Thảo Nguyên`, `Mỹ Uyên`, `Trọng Nghĩa`): Kiểu tóc suôn (`Thảo Nguyên`) bị vẽ thành hình chữ L vuông góc cứng nhắc; kiểu tóc xoăn (`Trọng Nghĩa`) là các hình tròn rời rạc xếp chồng lên nhau; kiểu tóc buộc (`Mỹ Uyên`) như đội mũ bảo hiểm vuông màu xanh.
* **Giải pháp Thiết kế Chibi 2D Hiện Đại (Tham khảo chuẩn** [**Vecteezy Chibi Hair Vector**](https://www.google.com/search?q=https://www.vecteezy.com/free-vector/chibi-hair) **\&** [**VectorStock Chibi Hairstyles**](https://www.google.com/search?q=https://www.vectorstock.com/royalty-free-vectors/chibi-hair-vectors)**)**:

  * Mọi kiểu tóc **BẮT BUỘC chia làm 2 Layer**:

    1. **`backHairGfx` (`zIndex = 12`, nằm PHÍA SAU `head` `zIndex = 70`)**: Tạo độ phồng sau gáy, đuôi tóc dài, bím tóc hai bên hoặc tóc xõa ngang vai.
    2. **`frontHairGfx` (`zIndex = 74`, nằm PHÍA TRƯỚC `head` `zIndex = 70`)**: Vẽ vòm tóc trên đỉnh đầu cao hơn hộp sọ `4–6px` (tạo cranial volume mềm mại bằng `bezierCurveTo`), **tóc mái uốn cong che trán** và **2 lọn tóc mai (`temple sidelocks`) ôm sát hai bên má** để khuôn mặt nhân vật bầu bĩnh, đáng yêu!

#### Code thiết kế lại 8 Kiểu Tóc (4 Nam + 4 Nữ) trong `src/world/character-builder.ts`:

```typescript
// Trong src/world/character-builder.ts — Hệ thống 2 lớp tóc (backHairGfx z=12 \& frontHairGfx z=74):
export function drawRedesignedHair(
  backHairGfx: PIXI.Graphics,
  frontHairGfx: PIXI.Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  backHairGfx.clear();
  frontHairGfx.clear();
  const strokeOpts = { color: 0x6B3A5B, width: 2.6, join: 'round' as const, cap: 'round' as const };
  const variant = ((styleIndex % 4) + 4) % 4;

  if (gender === 'nam') {
    // 4 KIỂU TÓC NAM CHIBI HIỆN ĐẠI (Ôm trọn đỉnh đầu + có mai tóc 2 bên thái dương)
    switch (variant) {
      case 0: {
        // Kiểu Nam 0: Layered Side-Swept (Tóc tỉa layer mái chéo Hàn Quốc mềm mại)
        frontHairGfx
          .moveTo(-15, -4)
          .bezierCurveTo(-17, -16, -9, -23, 0, -23)
          .bezierCurveTo(10, -23, 17, -16, 15, -3)
          // Mai tóc phải
          .lineTo(13, 1)
          .lineTo(11, -6)
          // Mái chéo 3 lọn cong mềm qua trán
          .bezierCurveTo(6, -3, 1, -2, -3, -6)
          .bezierCurveTo(-6, -3, -10, -3, -12, -6)
          // Mai tóc trái
          .lineTo(-13, 1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nam 1: Fluffy Two-Block Comma / Curtain Part (Tóc rẽ ngôi 2 mái phồng bồng bềnh)
        frontHairGfx
          .moveTo(-15, -2)
          .bezierCurveTo(-18, -15, -10, -24, 0, -22)
          .bezierCurveTo(10, -24, 18, -15, 15, -2)
          // Lọn mái phải uốn cong chữ C
          .bezierCurveTo(12, -1, 7, -3, 2, -9)
          // Ngôi giữa trán
          .lineTo(0, -12)
          // Lọn mái trái uốn cong chữ C đối xứng
          .bezierCurveTo(-2, -9, -7, -3, -12, -1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nam 2: Soft Anime Shag With Ahoge (Tóc rối phồng tự nhiên có lọn tóc vểnh đỉnh đầu)
        frontHairGfx
          .moveTo(-15, -2)
          .bezierCurveTo(-17, -13, -12, -21, -3, -22)
          // Lọn tóc Ahoge cong mềm trên đỉnh
          .quadraticCurveTo(0, -27, 4, -22)
          .bezierCurveTo(12, -21, 17, -13, 15, -2)
          .lineTo(13, 2)
          .lineTo(10, -5)
          .lineTo(5, -2)
          .lineTo(0, -6)
          .lineTo(-5, -2)
          .lineTo(-10, -5)
          .lineTo(-13, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Kiểu Nam 3: Rounded Pompadour / Clean Undercut (Tóc vuốt phồng tròn lịch lãm, không nhọn góc)
        frontHairGfx
          .moveTo(-14, -4)
          .bezierCurveTo(-16, -18, -7, -25, 2, -24)
          .bezierCurveTo(12, -24, 17, -16, 14, -4)
          .lineTo(13, 0)
          .lineTo(11, -7)
          .bezierCurveTo(5, -10, -5, -10, -11, -7)
          .lineTo(-13, 0)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
    }
  } else {
    // 4 KIỂU TÓC NỮ CHIBI DỄ THƯƠNG (Có lớp tóc sau backHairGfx + mái cong + 2 lọn tóc mai ôm má)
    switch (variant) {
      case 0: {
        // Kiểu Nữ 0: Curved Hime Bob (Tóc Bob ngắn uốn cụp chữ C ôm trọn 2 bên má + mái bằng cong)
        backHairGfx
          .roundRect(-17, -16, 34, 26, 12)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-16, 6)
          .bezierCurveTo(-18, -12, -12, -23, 0, -23)
          .bezierCurveTo(12, -23, 18, -12, 16, 6)
          // Lọn mai phải cụp vào má
          .quadraticCurveTo(13, 8, 12, 2)
          .lineTo(11, -6)
          // Mái vòm cong mềm mại
          .bezierCurveTo(5, -4, -5, -4, -11, -6)
          .lineTo(-12, 2)
          .quadraticCurveTo(-13, 8, -16, 6)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nữ 1: Twin Pigtails \& Ribbon Clips (Tóc buộc 2 chùm thấp đối xứng + mái rẽ mềm)
        // Hai chùm tóc buộc 2 bên ở lớp sau:
        backHairGfx
          .ellipse(-18, 2, 6, 11)
          .ellipse(18, 2, 6, 11)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        // Hai nơ buộc tóc hồng đào (#FF8FAB):
        backHairGfx
          .circle(-15, -6, 3.2)
          .circle(15, -6, 3.2)
          .fill({ color: 0xFF8FAB })
          .stroke({ color: 0x6B3A5B, width: 2 });

        frontHairGfx
          .moveTo(-15, 2)
          .bezierCurveTo(-17, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 17, -14, 15, 2)
          .lineTo(12, 2)
          .lineTo(11, -5)
          .quadraticCurveTo(5, -3, 0, -8)
          .quadraticCurveTo(-5, -3, -11, -5)
          .lineTo(-12, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nữ 2: Wavy Cloud Long Hair (Tóc dài gợn sóng bồng bềnh đối xứng sau lưng — thay thế cục tròn cũ)
        backHairGfx
          .moveTo(-16, -12)
          .bezierCurveTo(-21, -2, -20, 12, -13, 16)
          .bezierCurveTo(-5, 19, 5, 19, 13, 16)
          .bezierCurveTo(20, 12, 21, -2, 16, -12)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-15, 4)
          .bezierCurveTo(-17, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 17, -14, 15, 4)
          .lineTo(12, 3)
          .lineTo(11, -6)
          .bezierCurveTo(6, -3, -6, -3, -11, -6)
          .lineTo(-12, 3)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Kiểu Nữ 3: High Cute Odango Bun \& Side Locks (Tóc búi củ tỏi tròn trên đỉnh + dải ruy-băng)
        // Búi tóc tròn trên đỉnh (lớp sau):
        backHairGfx
          .circle(0, -25, 7.5)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        // Dải nơ vàng bơ (#FFE082) ôm chân búi tóc:
        backHairGfx
          .roundRect(-7, -21, 14, 4, 2)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 2 });

        frontHairGfx
          .moveTo(-15, 4)
          .bezierCurveTo(-17, -14, -10, -22, 0, -22)
          .bezierCurveTo(10, -22, 17, -14, 15, 4)
          .lineTo(12, 3)
          .lineTo(11, -5)
          .quadraticCurveTo(4, -3, 0, -7)
          .quadraticCurveTo(-4, -3, -11, -5)
          .lineTo(-12, 3)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
    }
  }

  // Vệt sáng bóng tóc (Anime Hair Highlight Arc) mềm mại trên đỉnh đầu:
  frontHairGfx
    .moveTo(-6, -16)
    .quadraticCurveTo(0, -19, 6, -16)
    .stroke({ color: 0xFFF7F2, width: 2, alpha: 0.65, cap: 'round' });
}
```

\---

### 2.3. HẠNG MỤC `4E-03`: Sửa Dứt Điểm Lỗi Quần Nam "1 Chân Có 1 Chân Không" \& Váy Nữ Bị Chéo / Bất Đối Xứng (`src/world/character-builder.ts`)

#### Nguyên nhân lỗi từ Ảnh chụp (`image\_267685.png` \& `image\_2676a2.png`):

1. **Lỗi quần Nam 1 chân có 1 chân không (`Đức Phong`, `Minh An`)**:

   * Trong `character-builder.ts`, khi vẽ quần đùi/quần dài cho nhân vật Nam, code hiện tại chỉ vẽ ống quần trên 1 chân hoặc vẽ cả 2 ống quần trong `bottoms` nhưng đặt lệch tọa độ `x` về bên phải (`x > 0`), khiến chân bên trái hoàn toàn không có ống quần (trông như mặc quần 1 ống!).
2. **Lỗi váy Nữ bị chéo / lệch một bên (`Thảo Nguyên`, `Thùy Dương`, `Mỹ Uyên`)**:

   * Đa giác chân váy (`skirt`) đang có tọa độ các đỉnh trái-phải không đối xứng qua trục `x = 0` (ví dụ cạnh trái thẳng đứng còn cạnh phải choãi rộng ra, hoặc `bottoms.rotation !== 0`), làm chiếc váy bị méo xệch.

#### Code sửa bắt buộc trong `src/world/character-builder.ts` (Tham khảo chuẩn [2D Character Rigging Symmetry](https://www.google.com/search?q=https://www.skillshare.com/en/classes/quick-and-easy-2d-character-rigging/1741281823)):

```typescript
// Trong src/world/character-builder.ts:
// 1. HÀM VẼ CHÂN + ỐNG QUẦN NAM ĐỐI XỨNG TUYỆT ĐỐI CHO CẢ 2 CHÂN (leftLeg VÀ rightLeg):
export function buildSymmetricalLeg(
  isMale: boolean,
  pantStyle: 'shorts' | 'pants' | 'skirt',
  skinColor: number,
  bottomColor: number,
  shoeColor: number
): { legContainer: PIXI.Container; pantSleeveGfx: PIXI.Graphics } {
  const legContainer = new PIXI.Container();
  // Pivot đặt chính xác tại khớp hông (0, 0) của từng chân:
  legContainer.pivot.set(0, 0);

  // A. Cẳng chân (da): vẽ đối xứng quanh trục x = 0 của chân đó (-3.5 .. +3.5)
  const limbGfx = new PIXI.Graphics();
  limbGfx
    .roundRect(-3.5, 0, 7, 15, 3.5)
    .fill({ color: skinColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });

  // B. Giày chibi tròn ở cổ chân:
  limbGfx
    .roundRect(-4.5, 12, 9, 5.5, 2.8)
    .fill({ color: shoeColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
  legContainer.addChild(limbGfx);

  // C. ỐNG QUẦN (pantSleeveGfx) — BẮT BUỘC VẼ TRÊN CẢ leftLeg LẪN rightLeg tại tâm x = 0!
  const pantSleeveGfx = new PIXI.Graphics();
  if (isMale || pantStyle !== 'skirt') {
    const sleeveHeight = pantStyle === 'pants' ? 12.5 : 7.5; // Quần dài (12.5px) hoặc Quần đùi (7.5px)
    pantSleeveGfx
      .roundRect(-4.6, -1, 9.2, sleeveHeight, 2.5)
      .fill({ color: bottomColor })
      .stroke({ color: 0x6B3A5B, width: 2.4 });
  }
  legContainer.addChild(pantSleeveGfx);

  return { legContainer, pantSleeveGfx };
}

// Khởi tạo 2 chân đối xứng qua trục hông x = 0:
// leftLeg đặt tại (-4.8, hipY), rightLeg đặt tại (+4.8, hipY)
// CẢ 2 CHÂN ĐỀU GỌI buildSymmetricalLeg(...) -> Đảm bảo 100% cả 2 chân đều có ống quần giống hệt nhau!
// Thêm phần cạp quần (pelvisWaistband) ở zIndex = 56 nối liền giữa 2 đùi:
waistbandGfx
  .roundRect(-9.5, hipY - 3, 19, 6.5, 3)
  .fill({ color: bottomColor })
  .stroke({ color: 0x6B3A5B, width: 2.4 });
```

```typescript
// 2. HÀM VẼ VÁY NỮ ĐỐI XỨNG GƯƠNG 100% QUA TRỤC X = 0 (KHÔNG BAO GIỜ BỊ CHÉO):
export function drawSymmetricalFemaleSkirt(
  skirtGfx: PIXI.Graphics,
  hipY: number,
  skirtColor: number
): void {
  skirtGfx.clear();
  skirtGfx.position.set(0, hipY - 2);
  skirtGfx.rotation = 0; // Khóa góc xoay cơ sở = 0 để không bao giờ bị nghiêng chéo!

  const topHalfW = 8.5;    // Bề ngang eo váy: từ -8.5 đến +8.5 (tổng 17px)
  const bottomHalfW = 14.5; // Bề ngang gấu váy xòe chữ A: từ -14.5 đến +14.5 (tổng 29px)
  const skirtH = 12.5;     // Chiều dài chân váy

  // Thân váy hình thang xòe chữ A đối xứng tuyệt đối qua x = 0:
  skirtGfx
    .moveTo(-topHalfW, 0)
    .lineTo(topHalfW, 0)
    .lineTo(bottomHalfW, skirtH)
    // Gấu váy lượn sóng nhẹ đối xứng:
    .bezierCurveTo(bottomHalfW \* 0.4, skirtH + 2.2, -bottomHalfW \* 0.4, skirtH + 2.2, -bottomHalfW, skirtH)
    .closePath()
    .fill({ color: skirtColor })
    .stroke({ color: 0x6B3A5B, width: 2.5, join: 'round' });

  // Hai đường xếp ly (Pleat lines) đối xứng gương tại x = -4.2 và x = +4.2:
  skirtGfx
    .moveTo(-4.2, 2.5)
    .lineTo(-6.8, skirtH - 1.5)
    .moveTo(4.2, 2.5)
    .lineTo(6.8, skirtH - 1.5)
    .stroke({ color: 0x6B3A5B, width: 1.8, cap: 'round', alpha: 0.75 });
}
```

\---

### 2.4. HẠNG MỤC `4E-04`: Đồng Bộ Hóa Chế Độ Debug / Xem Nhân Vật (`F3`, `F6`, `F7`) Với UI, Trang Phục \& Động Tác Mới (`src/ui/character-matrix-modal.ts`, `src/ui/pose-gallery-modal.ts`, `src/ui/actor-gallery-modal.ts`)

#### Nguyên nhân lỗi:

* Các bảng Debug xem nhân vật (`CharacterMatrixModal` `F3`, `PoseGalleryModal` `F6`, `ActorGalleryModal` `F7`) đang render bản vẽ tĩnh cũ hoặc dùng danh sách pose cũ và các nút bấm chưa có class `.cartoon-control`, nên khi mở lên xem thì nhân vật, tóc, quần váy và động tác không khớp với những gì đã sửa trên màn hình chính.

#### Giải pháp \& Code bắt buộc:

1. Trong `character-matrix-modal.ts`, `pose-gallery-modal.ts` và `actor-gallery-modal.ts`:

   * Xóa bỏ mọi hàm vẽ nhân vật giả lập riêng lẻ trong file modal; **BẮT BUỘC khởi tạo trực tiếp instance `new PersonSprite(person, styleKit)`** từ `src/world/person-sprite.ts`.
   * Gắn một `PIXI.Ticker` (hoặc dùng chung ticker của `app`) gọi `sprite.update(dt)` ở mỗi frame khi Modal đang mở (`isOpen === true`) để xem trực tiếp các động tác mới đã sửa:

     * `'walkLeft'` (`vx = -65`), `'walkRight'` (`vx = +65`) — kiểm chứng đảo layer tay trái/phải và chân đung đưa con lắc.
     * `'panic'` — kiểm chứng 2 tay giơ chữ V ở layer trên.
     * `'holdSkirt'` (Nữ che váy), `'coverBoxers'` (Nam che quần đùi), `'swim'` (giang 2 tay vùng vẫy Sóng thần), `'dangle'` (treo lơ lửng Cổng không gian), `'flail'`.
   * Toàn bộ nút chuyển tab, chọn giới tính, chọn pose và nút Đóng trong các Modal Debug đều phải gắn class `cartoon-control` (`border: 2.5px solid #6B3A5B; box-shadow: 0 4px 0 #6B3A5B`).

\---

### 2.5. HẠNG MỤC `4E-05`: Nâng Cấp Chế Độ Chó Đội Nón (`aura-dog`) — Bệ Nâng Huyền Ảo Tông Hồng, Layer Người Bị Bắt Nổi TRÊN Nền Tối, Đám Mây Hoa Mỹ \& Bao Đựng Sau Lưng Vibe *Chainsaw Man* (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts`, `src/world/scene.ts`)

#### Các yêu cầu cụ thể từ người dùng \& Nghiên cứu thiết kế:

1. **Layer người bị bắt phải nằm TRÊN layer hiệu ứng làm tối background (`backdrop.dim`)**:

   * Hiện tại khi Cụ Chó xuất hiện và gọi `backdrop.dim(0.45)`, lớp màng tối đang đè lên cả những nhân vật đang được nâng lên khiến họ bị tối sầm theo nền.
   * **Cách sửa**: Trong `AuraDogMode.run()`, ngay khi bắt đầu nâng các nhân vật `chosen`, tạm thời chuyển (`reparent`) các `victimSprite` sang `ctx.container` (hoặc `elevatedVictimLayer` nằm trong `modeContainer` ở `zIndex = 600`, cao hơn `backdrop.dim` ở `zIndex = 450`), và trả họ về `crowdContainer` trong khối `finally`!
2. **Thiết kế lại Bệ Nâng Nhân Vật (`MysticPinkKonPedestal`) — Huyền ảo, thơ mộng tông Hồng chủ đạo + Vibe *Chainsaw Man***:

   * Thay thế bông hoa đơn điệu dưới chân người bị bắt bằng **Ấn Chú Hồ Ly \& Dải Lụa Hồng Huyền Ảo** (kết hợp cảm hứng vòng ấn chú triệu hồi [Fox Devil "Kon" trong Chainsaw Man](https://www.google.com/search?q=https://chainsaw-man.fandom.com/wiki/Fox_Devil) với dải lụa tiên cảnh tông hồng 5 sắc độ `0xFFE5EC`, `0xFFC2D1`, `0xFFB3C6`, `0xFF8FAB`, `0xF72585`):

     * Dưới chân mỗi nhân vật bị bắt là **2 vòng tròn ma trận đồng tâm xoay ngược chiều nhau** phát sáng màu hồng phấn `#FFB3C6` và hồng cánh sen `#F72585` (`alpha = 0.75`), ở giữa có ngôi sao 8 cánh mảnh và hoa văn hình học.
     * Từ vòng ấn chú dưới chân, **2 dải lụa ánh sáng màu hồng đào `#FF8FAB` và hồng sương mai `#FFE5EC` (`alpha = 0.48`)** uốn lượn hình sóng sin bay vút lên quấn nhẹ quanh người cùng các hạt linh quang hồng lấp lánh bay lên.
3. **Thiết kế lại Đám Mây Dưới Chân Cụ Chó (`OrnateUkiyoeCloud`) — Hoa mỹ hơn**:

   * Thay đám mây tròn đơn giản bằng **Vân Đằng Cuộn Xoáy (`Ukiyo-e / Anime Stylized Scroll Cloud`)**: Gồm thân mây chính nhiều múi phồng đối xứng màu trắng kem `#FFF7F2`, lớp bóng mây hồng phấn `#FFC2D1` ở đáy, **3 đường vân xoắn ốc nghệ thuật (`Spiral Cloud Volutes`)** vẽ bằng nét mận `#6B3A5B` dày `2.8px` cuốn vào trong thân mây, và dải đuôi mây uốn lượn phía sau.
4. **Thiết kế lại Bao Đựng Đằng Sau Lưng Cụ Chó (`DemonHunterSealedPack`) — Vibe *Chainsaw Man***:

   * Thay chiếc giỏ cũ sau lưng (`dogBodyContainer\[0]`) bằng **Tráp Phong Ấn \& Bầu Hồ Lô Thợ Săn Quỷ** mang đậm phong cách *Chainsaw Man* (tương tự hộp kiếm/tráp phong ấn của Aki Hayakawa kết hợp Hồ Lô Tiên):

     * Một **Tráp gỗ/hồ lô phong ấn màu tím mận sẫm `#562B46` \& vàng bơ `#FFE082`** đeo chéo sau lưng Cụ Chó.
     * Quấn quanh thân tráp là **dây thừng phong ấn màu hồng cánh sen `#F72585` đan chữ X (`crisscross binding cords`)**.
     * Dán trên thân tráp và bay phấp phới ở đầu tráp là **2 lá bùa chú giấy trắng kem `#FFF7F2` (`Ofuda Talisman Tags`)** có vẽ ký hiệu chu sa hồng đậm `#F72585` rung rinh theo gió (`Math.sin(t \* 9) \* 0.22`).

#### Code mẫu cho Bệ nâng Huyền ảo Tông Hồng, Đám mây Hoa mỹ \& Tráp Phong Ấn *Chainsaw Man*:

```typescript
// Trong src/modes/aura-dog/aura-dog-actor.ts \& index.ts:

// 1. Vẽ Bệ Nâng Ấn Chú \& Dải Lụa Hồng Huyền Ảo (Mystic Pink Kon Seal \& Silk Pedestal) dưới chân mỗi người bị bắt:
export function drawMysticPinkPedestal(
  gfx: PIXI.Graphics,
  x: number,
  footY: number,
  elapsed: number,
  idx: number
): void {
  const pulse = 1 + Math.sin(elapsed \* 5 + idx) \* 0.08;
  const rot = elapsed \* 2.2 + idx;

  // Lớp 1: Hào quang elip hồng sương mai mờ ảo lan tỏa dưới chân (alpha thấp thơ mộng)
  gfx.ellipse(x, footY + 4, 42 \* pulse, 15 \* pulse)
    .fill({ color: 0xFFE5EC, alpha: 0.38 });
  gfx.ellipse(x, footY + 4, 34 \* pulse, 12 \* pulse)
    .fill({ color: 0xFFB3C6, alpha: 0.45 })
    .stroke({ color: 0xFF8FAB, width: 2.5, alpha: 0.85 });

  // Lớp 2: Vòng Ấn Chú Kép (Chainsaw Man Sacred/Cursed Geometric Ring) xoay quanh chân:
  gfx.ellipse(x, footY + 4, 26 \* pulse, 9 \* pulse)
    .stroke({ color: 0xF72585, width: 2.2, alpha: 0.9 });

  // 8 điểm linh quang hồng xoay tròn trên vành ấn chú:
  for (let k = 0; k < 8; k++) {
    const a = rot + (k \* Math.PI) / 4;
    const px = x + Math.cos(a) \* 32 \* pulse;
    const py = footY + 4 + Math.sin(a) \* 11 \* pulse;
    gfx.circle(px, py, k % 2 === 0 ? 3.2 : 2.0)
      .fill({ color: k % 2 === 0 ? 0xF72585 : 0xFFE5EC, alpha: 0.85 });
  }

  // Lớp 3: Hai dải lụa tiên màu hồng đào (#FF8FAB) \& hồng phấn (#FFC2D1) uốn lượn bay vút lên quanh thân:
  for (const side of \[-1, 1]) {
    const ribbonStartX = x + side \* 24;
    const ctrl1X = x + side \* (34 + Math.sin(elapsed \* 6 + idx) \* 8);
    const ctrl2X = x - side \* (20 + Math.cos(elapsed \* 6 + idx) \* 8);
    const topX = x + side \* 14;
    gfx.moveTo(ribbonStartX, footY + 2)
      .bezierCurveTo(ctrl1X, footY - 28, ctrl2X, footY - 58, topX, footY - 86)
      .stroke({
        color: side === -1 ? 0xFF8FAB : 0xFFC2D1,
        width: 3.5,
        alpha: 0.55,
        cap: 'round',
      });
  }
}

// 2. Vẽ Đám Mây Cuộn Hoa Mỹ (Ornate Ukiyo-e / Anime Swirling Cloud) dưới chân Cụ Chó:
export function drawOrnateSwirlingCloud(gfx: PIXI.Graphics, elapsed: number): void {
  gfx.clear();
  const breath = Math.sin(elapsed \* 4) \* 2.5;

  // Lớp bóng đáy mây màu hồng đào nhạt (#FFC2D1):
  gfx.ellipse(0, 10 + breath \* 0.3, 62, 18)
    .fill({ color: 0xFFC2D1, alpha: 0.85 })
    .stroke({ color: 0x6B3A5B, width: 2.5 });

  // Thân mây chính nhiều múi phồng uốn lượn (#FFF7F2):
  gfx.circle(-38, 2 + breath \* 0.4, 20)
    .circle(-16, -6 + breath \* 0.5, 25)
    .circle(14, -5 + breath \* 0.5, 24)
    .circle(38, 3 + breath \* 0.4, 19)
    .ellipse(0, 6 + breath \* 0.3, 52, 16)
    .fill({ color: 0xFFF7F2 })
    .stroke({ color: 0x6B3A5B, width: 3, join: 'round' });

  // 3 Đường vân xoắn ốc hoa mỹ (Ukiyo-e Cloud Spirals) bên trong thân mây:
  for (const \[sx, sy, r] of \[\[-26, 2, 9], \[0, -2, 11], \[26, 2, 9]]) {
    gfx.arc(sx, sy + breath \* 0.4, r, 0, Math.PI \* 1.45)
      .stroke({ color: 0xFF8FAB, width: 2.5, cap: 'round' });
    gfx.arc(sx, sy + breath \* 0.4, r \* 0.55, Math.PI \* 0.4, Math.PI \* 1.85)
      .stroke({ color: 0x6B3A5B, width: 2.2, cap: 'round' });
  }
}

// 3. Vẽ Bao Đựng Sau Lưng Cụ Chó (Chainsaw Man Demon-Hunter Sealed Scroll-Gourd Pack):
export function drawDemonHunterBackPack(gfx: PIXI.Graphics, elapsed: number): void {
  gfx.clear();
  // Đặt ở layer sau lưng Cụ Chó (x = -22, y = -34, nghiêng chéo -0.28 rad):
  // Thân tráp/bầu phong ấn bọc vải tím mận (#562B46) \& nắp đồng vàng bơ (#FFE082):
  gfx.roundRect(-14, -36, 28, 56, 10)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3 });

  // Nắp miệng tráp mạ vàng (#FFE082) phát quang hồng cánh sen khi mở thu người:
  gfx.roundRect(-16, -42, 32, 10, 4)
    .fill({ color: 0xFFE082 })
    .stroke({ color: 0x6B3A5B, width: 2.8 });

  // Dây thừng phong ấn đỏ hồng (#F72585) đan chéo chữ X quanh thân bao đựng:
  gfx.moveTo(-13, -24).lineTo(13, -6)
    .moveTo(13, -24).lineTo(-13, -6)
    .moveTo(-13, -4).lineTo(13, 14)
    .moveTo(13, -4).lineTo(-13, 14)
    .stroke({ color: 0xF72585, width: 3.2, cap: 'round' });

  // Lá bùa chú (Ofuda Talisman) màu kem (#FFF7F2) bay phấp phới bên hông tráp:
  const flap = Math.sin(elapsed \* 9) \* 4;
  gfx.moveTo(12, -18)
    .quadraticCurveTo(22, -14 + flap \* 0.5, 26, -4 + flap)
    .lineTo(19, 2 + flap)
    .quadraticCurveTo(16, -8 + flap \* 0.5, 10, -12)
    .closePath()
    .fill({ color: 0xFFF7F2 })
    .stroke({ color: 0x6B3A5B, width: 2 });
  // Chữ bùa chu sa đỏ hồng trên lá bùa:
  gfx.moveTo(15, -12).lineTo(21, -2 + flap \* 0.7)
    .stroke({ color: 0xF72585, width: 2 });
}
```

\---

### 2.6. HẠNG MỤC `4E-06`: Sửa Lỗi Thả Nhiều Người Chỉ Hiện Tên Người Cuối Cùng (Ở Sóng Thần \& Bồ Nông) + Sóng Thần Nổ Bóng Cho Người Rơi Thẳng Ra Khỏi Vùng Đất (`src/modes/tsunami/index.ts`, `src/modes/pelican/index.ts`, `src/world/scene.ts`)

#### Nguyên nhân 2 lỗi:

1. **Tại sao khi thả nhiều người ($N > 1$) ở Bồ Nông và Sóng Thần thì người đầu tiên mất tên, chỉ còn tên người cuối cùng?**

   * Do hàm hiển thị tên người bị bắt đang dùng **1 biến/container đơn lẻ** hoặc gọi `topmostLayer.removeChildren()` / `crowd.clearWinnerHighlights()` mỗi lần gọi `revealAsCapturedWinner()` cho người tiếp theo! Khi người thứ 2 được thả ra, lệnh đó xóa mất bảng tên của người thứ 1!
   * **Cách sửa bắt buộc**: Quản lý bảng tên người bị bắt bằng `Map<string, PIXI.Container>` (`capturedNamePillsByPersonId`). Khi gọi `revealAsCapturedWinner()` cho người thứ $k$, **chỉ thêm hoặc cập nhật đúng key `person.id` của người thứ $k$ vào `Map`**, tuyệt đối không xóa hay ẩn bảng tên của những người đã bị bắt trước đó trong cùng lượt! Chỉ khi kết thúc toàn bộ lượt bốc (`finally` của `mode.run()`) mới dọn sạch `Map`.
2. **Thay đổi cơ chế rơi của Sóng Thần (`tsunami`)**:

   * Khi quả bong bóng phát nổ ở trên cao, **cho các nhân vật bị bắt rơi thẳng từ trên cao xuyên qua mặt nước ra khỏi vùng đất (rơi vượt qua đáy màn hình `y = stage.bounds.yMax + 180` và ẩn đi `visible = false`)**, không giữ lại đứng trên phố nữa!

#### Code sửa bắt buộc trong `src/modes/tsunami/index.ts`:

```typescript
// Trong src/modes/tsunami/index.ts — Pha rơi sau khi bong bóng nổ:
// Thay vì dừng lại ở landingY trên mặt đường, cho người rơi thẳng ra khỏi vùng đất (out of bounds):
const offscreenDropY = ctx.stage.bounds.yMax + 180; // Rơi hẳn ra ngoài cạnh dưới màn hình

// Trong vòng lặp 750ms của explodeBubblesAndDropVictims:
const fallT = Math.min(1, p / 0.85);
const gravityCurve = fallT \* fallT; // Gia tốc trọng lực rơi nhanh dần
item.victim.x = cx;
item.victim.y = cy + (offscreenDropY - cy) \* gravityCurve;
item.victim.rotation = Math.sin(p \* Math.PI \* 6) \* 0.35; // Xoay nhẹ khi rơi tự do
item.victim.scale.set(1, 1); // Giữ kích cỡ nhân vật bình thường 1.0x!

// Bảng tên to rõ trên topmostWinnerNameHUD đi theo đầu nhân vật cho tới khi chạm mép dưới màn hình:
if (item.victim.y >= ctx.stage.bounds.yMax + 40) {
  item.victim.visible = false;
  ctx.stage.hideWinnerNamePill(item.victim.person.id);
} else {
  ctx.stage.syncWinnerNamePillPosition(item.victim);
}
```

\---

### 2.7. HẠNG MỤC `4E-07` \& `4E-10`: Yêu Cầu Tối Quan Trọng — Layer Tên Trên Đầu Nhân Vật Là Layer Ưu Tiên Tuyệt Đối Ở Mọi Chế Độ (Đặc Biệt Là Sóng Thần) \& Chế Độ UFO Tự Động Ẩn Tên Khi Người Chui Vào Cửa (`src/world/scene.ts`, `src/modes/ufo/index.ts`, `src/modes/tsunami/index.ts`)

#### Nguyên nhân tại sao ở Sóng Thần vẫn chưa thấy bảng tên và ở UFO tên bị đè lên nhau che mất phi thuyền:

1. Ở **Sóng Thần (`tsunami`)**: `modeContainer` hoặc lớp sóng nước/bong bóng được add vào `stage` sau `crowdContainer`, hoặc `NameBubble` nằm bên trong `PersonSprite` mà `PersonSprite` lại bị đặt dưới `shellGraphics` của quả bong bóng nên bị che khuất.
2. Ở **UFO (`ufo`)**: Khi hút nhiều người ($N > 1$), sau khi từng người đã bay vào cửa bụng đĩa bay (`hatchPoint`), các bảng tên phóng to `2.25x` của họ vẫn đứng nguyên tại vị trí cửa bụng UFO, đè chồng chất lên nhau và che kín cả chiếc đĩa bay!

#### Giải pháp kiến trúc dứt điểm 100% (`TopmostWinnerNameHUD` gắn trực tiếp ở đỉnh `app.stage`):

```typescript
// 1. Trong src/world/scene.ts (WorldScene):
// Tạo một lớp HUD chuyên biệt nằm TRÊN CÙNG của toàn bộ Pixi Stage (trên cả modeContainer, backdrop, tsunami water, bubble):
export class WorldScene {
  public readonly topmostWinnerNameHUD = new PIXI.Container();
  private readonly winnerNamePills = new Map<string, PIXI.Container>();

  public attachTopmostHUDToAppStage(appStage: PIXI.Container): void {
    appStage.sortableChildren = true;
    this.topmostWinnerNameHUD.label = 'topmost-winner-name-hud';
    this.topmostWinnerNameHUD.zIndex = 9999999; // ƯU TIÊN SỐ 1 TOÀN CỤC — Không một layer nào đè lên được!
    this.topmostWinnerNameHUD.sortableChildren = true;
    appStage.addChild(this.topmostWinnerNameHUD);
  }

  /\*\*
   \* Hiển thị Bảng Tên Ưu Tiên của người bị bắt (Hỗ trợ nhiều người cùng lúc mà không xóa người trước!)
   \*/
  public showWinnerNamePill(sprite: PersonSprite): void {
    const id = sprite.person.id;
    let pill = this.winnerNamePills.get(id);
    if (!pill) {
      pill = this.buildHighContrastWinnerPill(sprite.person.name);
      this.winnerNamePills.set(id, pill);
      this.topmostWinnerNameHUD.addChild(pill);
    }
    pill.visible = true;
    pill.alpha = 1;
    this.syncWinnerNamePillPosition(sprite);
  }

  /\*\*
   \* Ẩn bảng tên của 1 nhân vật cụ thể (Dùng ngay khi người đó chui vào cửa UFO hoặc rơi khỏi màn hình Tsunami)
   \*/
  public hideWinnerNamePill(personId: string): void {
    const pill = this.winnerNamePills.get(personId);
    if (pill) {
      pill.visible = false;
      pill.alpha = 0;
    }
  }

  /\*\*
   \* Dọn toàn bộ bảng tên khi kết thúc lượt bốc
   \*/
  public clearAllWinnerNamePills(): void {
    for (const pill of this.winnerNamePills.values()) {
      pill.destroy({ children: true });
    }
    this.winnerNamePills.clear();
  }

  public syncWinnerNamePillPosition(sprite: PersonSprite): void {
    const pill = this.winnerNamePills.get(sprite.person.id);
    if (!pill || !pill.visible) return;
    // Lấy tọa độ đỉnh đầu nhân vật quy đổi sang hệ tọa độ của topmostWinnerNameHUD:
    const globalHead = sprite.toGlobal(new PIXI.Point(0, -sprite.displayedHeight - 28));
    const localPos = this.topmostWinnerNameHUD.toLocal(globalHead);
    // Kẹp nhẹ trong khung nhìn để tên ở Tsunami/Claw không bao giờ bị tràn khuất khỏi mép trên màn hình:
    pill.position.set(
      Math.max(90, Math.min(1830, localPos.x)),
      Math.max(46, localPos.y)
    );
  }

  private buildHighContrastWinnerPill(name: string): PIXI.Container {
    const container = new PIXI.Container();
    const txt = new PIXI.Text({
      text: name,
      style: {
        fontFamily: 'Baloo 2, cursive, sans-serif',
        fontSize: 26,
        fontWeight: '800',
        fill: 0x562B46,
        align: 'center',
      },
    });
    txt.anchor.set(0.5, 0.5);

    const padX = 20;
    const padY = 10;
    const w = Math.max(110, txt.width + padX \* 2);
    const h = txt.height + padY \* 2;

    const bg = new PIXI.Graphics();
    // Đổ bóng cứng Cartoon 3D màu mận (#6B3A5B) giúp nổi bật tuyệt đối trên nền nước xanh Tsunami:
    bg.roundRect(-w / 2 + 3, -h / 2 + 4, w, h, 999)
      .fill({ color: 0x6B3A5B });
    // Viền ngoài hồng cánh sen (#F72585) + Nền vàng bơ (#FFE082) độ tương phản cực cao:
    bg.roundRect(-w / 2, -h / 2, w, h, 999)
      .fill({ color: 0xFFE082 })
      .stroke({ color: 0xF72585, width: 4 });
    bg.roundRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 999)
      .stroke({ color: 0x6B3A5B, width: 2.5 });

    container.addChild(bg, txt);
    return container;
  }
}
```

```typescript
// 2. Trong src/modes/ufo/index.ts — BẮT BUỘC tắt tên ngay khi nhân vật chui vào cửa UFO:
// Trong vòng lặp kéo từng nhân vật chosen\[i] lên cửa bụng UFO (progress từ 0 -> 1):
if (progress < 0.78) {
  ctx.stage.showWinnerNamePill(victimSprite);
  ctx.stage.syncWinnerNamePillPosition(victimSprite);
} else {
  // NGAY KHI BẮT ĐẦU CHUI VÀO CỬA HẦM ĐĨA BAY (progress >= 0.78):
  // Tắt ngay bảng tên của người đó để không đè lên nhau và không che mất phi thuyền UFO!
  ctx.stage.hideWinnerNamePill(victimSprite.person.id);
  victimSprite.nameBubble.visible = false;
}
```

\---

### 2.8. HẠNG MỤC `4E-08`: Đập Đi Làm Lại Chế Độ Máy Gắp Thú (`claw`) — Cơ Chế "Cổng Không Gian Đa Chiều" (*One-Punch Man* Hyperspace Gate) Treo Người Lơ Lửng Giữa Không Trung (`src/modes/claw/portal-claw-actor.ts`, `src/modes/claw/index.ts`)

#### Phân tích lỗi cũ \& Ý tưởng thiết kế mới:

* **Lỗi cũ**: Khi gắp nhiều người, người thứ nhất bị gắp vẫn đứng nguyên ở vị trí cũ dưới đường (hoặc bị rơi về chỗ cũ khi càng thứ 2 chạy).
* **Cơ chế mới đột phá theo yêu cầu người dùng (Học cách hình họa Cổng Không Gian trong** [**One-Punch Man — Blast's Hyperspace Gate**](https://www.google.com/search?q=https://onepunchman.fandom.com/wiki/Hyperspace) **\& Anime Sci-Fi)**:

  1. **Mở Cổng Không Gian Ngẫu Nhiên Trên Không Trung (`HyperspacePortal` — `550ms`)**:

     * Không dùng thanh ray ngang đơn điệu nữa! Phía trên mỗi mục tiêu `chosen\[i]` (ở độ cao ngẫu nhiên `portalY = 175 + (i % 2) \* 38`, `portalX = targetX + randomOffset`), không gian bất ngờ nứt toạc ra một tia chớp không gian rồi bung mở thành một **Cổng Không Gian Xoáy Đa Chiều hình elip nằm ngang (`rx = 64px, ry = 24px`)**:

       * Lõi cổng là hố đen vũ trụ màu tím mận thẫm `#562B46` có các chấm sao lấp lánh `#FFF7F2` và `#FFE082`.
       * Bao quanh mép cổng là **2 vòng năng lượng hình học đứt đoạn xoay ngược chiều nhau** màu xanh bạc hà `#98E4E6` và hồng cánh sen `#F72585` kèm các tia sét không gian ngắn vạch quanh vành cổng!
  2. **Càng Gắp Phóng Từ Cổng Không Gian Xuống Bốc Người (`Portal Snatch` — `650ms`)**:

     * Từ chính giữa lõi Cổng Không Gian, dây cáp năng lượng và chiếc Càng Gắp 3 Ngàm phóng vút xuống chụp lấy nhân vật `chosen\[i]`.
     * Ngay khoảnh khắc ngàm kẹp đóng lại: Gọi `victimSprite.markCapturedByMode(true)` cho **TẤT CẢ `chosen\[i]`** (khóa chặt 100% cập nhật mặt đất để người thứ nhất không bao giờ còn ở vị trí cũ!).
  3. **Kéo Lên \& Treo Lơ Lửng Giữa Không Trung Dưới Cổng Không Gian (`Mid-Air Suspension \& Big Name Reveal` — `1350ms`)**:

     * Các càng gắp rút ngắn dây cáp về lại độ cao lưng chừng trời (`suspendY = portalY + 105`), **treo toàn bộ các nhân vật bị bắt đung đưa lơ lửng giữa không trung ngay bên dưới các Cổng Không Gian đang xoáy sáng rực**!
     * Trong khoảnh khắc treo lơ lửng đó: Nhân vật giữ kích thước chuẩn `1.0x` ở tư thế `'dangle'` (2 chân đung đưa), còn **Bảng Tên (`WinnerNamePill`) hiện TO, RÕ NÉT trên `topmostWinnerNameHUD`** ngay phía trên đầu!
  4. **Thu Vào Cổng Không Gian \& Khép Cổng (`Portal Warp Out` — `450ms`)**:

     * Cuối màn, dây cáp rút nốt nhân vật chui tọt vào trong lõi Cổng Không Gian (`scale -> 0`, ẩn bảng tên khi chui vào cổng), rồi Cổng Không Gian khép sập lại thành một tia sáng ngang và biến mất!

#### Code mẫu hoàn chỉnh cho Cổng Không Gian \& Càng Gắp (`src/modes/claw/index.ts`):

```typescript
// Trong src/modes/claw/index.ts — Hàm vẽ Cổng Không Gian kiểu One-Punch Man (Hyperspace Gate):
private drawOnePunchHyperspacePortal(
  gfx: PIXI.Graphics,
  cx: number,
  cy: number,
  openScale: number,
  elapsed: number,
  seed: number
): void {
  if (openScale <= 0.01) return;
  const rx = 64 \* openScale;
  const ry = 23 \* openScale;

  // 1. Vành hào quang không gian bẻ cong ánh sáng bên ngoài:
  gfx.ellipse(cx, cy, rx \* 1.22, ry \* 1.28)
    .fill({ color: 0xF72585, alpha: 0.28 })
    .stroke({ color: 0x98E4E6, width: 3, alpha: 0.85 });

  // 2. Lõi Hố Đen Không Gian Đa Chiều (Void Core):
  gfx.ellipse(cx, cy, rx, ry)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3.5 });

  // 3. Các vòng xoáy năng lượng đồng tâm bên trong cổng:
  const pulse = 0.72 + Math.sin(elapsed \* 10 + seed) \* 0.12;
  gfx.ellipse(cx, cy, rx \* pulse, ry \* pulse)
    .stroke({ color: 0xF72585, width: 2.5, alpha: 0.9 });
  gfx.ellipse(cx, cy, rx \* 0.45, ry \* 0.45)
    .fill({ color: 0x98E4E6, alpha: 0.35 })
    .stroke({ color: 0xFFE082, width: 2, alpha: 0.95 });

  // 4. Các hạt sao \& mảnh năng lượng hình học xoay quanh mép cổng (Blast Hyperspace motif):
  for (let k = 0; k < 8; k++) {
    const angle = elapsed \* 4.5 \* (k % 2 === 0 ? 1 : -1) + (k \* Math.PI) / 4 + seed;
    const sx = cx + Math.cos(angle) \* rx \* (k % 2 === 0 ? 0.82 : 1.08);
    const sy = cy + Math.sin(angle) \* ry \* (k % 2 === 0 ? 0.82 : 1.08);
    gfx.rect(sx - 2.5, sy - 2.5, 5, 5)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : 0x98E4E6 })
      .stroke({ color: 0x6B3A5B, width: 1.5 });
  }
}

// Ràng buộc tọa độ MỌI người bị gắp (chosen\[0..N-1]) trong suốt pha kéo lên \& treo lơ lửng:
// Đảm bảo người thứ 1, thứ 2... thứ N đều được khóa markCapturedByMode(true) và cập nhật ở MỌI frame:
for (const slot of portalSlots) {
  slot.victim.markCapturedByMode(true);
  slot.victim.scale.set(1, 1); // Giữ kích cỡ nhân vật bình thường 1.0x!
  const swing = Math.sin(elapsed \* 5.5 + slot.seed) \* 0.14;
  slot.victim.x = slot.portalX + Math.sin(swing) \* 14;
  slot.victim.y = slot.currentClawTipY + 26;
  slot.victim.rotation = swing \* 0.75;
  ctx.stage.showWinnerNamePill(slot.victim);
  ctx.stage.syncWinnerNamePillPosition(slot.victim);
}
```

\---

### 2.9. HẠNG MỤC `4E-09`: Sửa Lại Cơ Chế Khi Bị Bắt — Giữ Nguyên Kích Cỡ Nhân Vật Bình Thường (`1.0x`), Bỏ Toàn Bộ Câu Thoại Khi Bị Bắt, Chỉ Hiển Thị Tên To Rõ (`src/world/person-sprite.ts`, `src/world/speech-manager.ts`, `src/modes/\*`)

#### Nguyên nhân lỗi:

* Trước đây yêu cầu *"khi bị bắt hiện to, rõ"* bị hiểu nhầm thành phóng to cả cơ thể nhân vật (`victim.scale.set(1.35)` hoặc `1.7`) khiến nhân vật bị biến dạng to đùng bất thường, đồng thời nhân vật bị bắt vẫn bật các câu thoại cảm thán (`"Á cứu tôi!"`, `"Ơ kìa!"`) làm che mất hoặc ghi đè lên Tên của nhân vật!

#### Quy tắc khóa cứng bắt buộc trên toàn bộ dự án:

1. **Nhân vật giữ nguyên kích cỡ bình thường (`scale = 1.0x`) khi bị bắt / bị gắp**:

   * Kiểm tra tất cả 5 mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`) và `person-sprite.ts`: **Xóa sạch mọi lệnh phóng to `victim.scale.set(1.35)` / `1.5` / `1.7` khi bị bắt!**
   * Cơ thể nhân vật (`PersonSprite`) luôn giữ nguyên tỷ lệ chuẩn `scale.set(1, 1)` (chỉ duy nhất lúc đang chui tọt vào cửa hầm UFO, miệng Hồ Lô hoặc Cổng Không Gian ở cuối pha thì thu nhỏ dần từ `1.0 -> 0.0`).
2. **Bỏ hoàn toàn câu thoại (`speech` / `quip`) của nhân vật khi bị bắt — Chỉ hiện duy nhất TÊN**:

   * Trong `PersonSprite.revealAsCapturedWinner()` và `SpeechManager`:

```typescript
     public revealAsCapturedWinner(): void {
       this.markCapturedByMode(true);
       // 1. Giữ nguyên kích thước nhân vật bình thường 1.0x:
       this.scale.set(1, 1);

       // 2. XÓA SẠCH VÀ CHẶN MỌI CÂU THOẠI (QUIP/SPEECH) TRÊN NHÂN VẬT BỊ BẮT:
       this.clearSpeechBubble?.();
       this.isSpeechBlocked = true; // Không nhận bất kỳ câu thoại nào khi đang bị bắt!

       // 3. Ẩn bảng tên nhỏ mặc định của sprite và bật Bảng Tên Ưu Tiên To Rõ trên topmostWinnerNameHUD:
       this.nameBubble.visible = false;
       this.scene?.showWinnerNamePill(this);
     }
     ```

   * Trong `SpeechManager.say(actorId, text)`: Nếu `actor.isCaptured === true` hoặc nằm trong danh sách `chosen`, **bỏ qua ngay lập tức (`return;`)**, tuyệt đối không tạo bong bóng thoại!

\---

### 2.10. HẠNG MỤC `4E-11`: Kiểm Toán \& Xóa Bỏ Hoàn Toàn Tính Năng `Dynamic Camera Focus` (`src/world/camera.ts`, `src/world/scene.ts`, `src/modes/\*`, `src/ui/settings-modal.ts`)

#### Kết quả tìm hiểu \& Đánh giá kỹ thuật trong dự án:

* **Hiện trạng**: Tính năng `Dynamic Camera Focus` (`stage.camera.focus(target, zoom)` trong `src/world/camera.ts` / `scene.ts` và công tắc trong Settings) được thêm từ Phase 3f với ý định zoom nhẹ (`1.06x – 1.12x`) vào khu vực bắt người.
* **Tác hại thực tế**:

  1. Khi bốc nhiều người ($N \\ge 2$) đứng ở 2 đầu con phố hoặc khi Cổng Không Gian / Sóng Thần diễn ra trên toàn màn hình `1920x1080`, việc zoom/pan `worldContainer` làm cắt mất các nhân vật ở rìa màn hình và làm lệch tâm của UFO / Sóng Thần.
  2. Gây lệch hệ quy chiếu tọa độ (`local` vs `global`) giữa `worldContainer` (bị zoom) và các lớp HUD / hiệu ứng mode, làm tăng độ phức tạp không cần thiết trong khi hiệu quả thị giác hầu như không đáng kể.
* **Quyết định kỹ thuật dứt khoát**: **XÓA BỎ HOÀN TOÀN tác động của `Dynamic Camera Focus`!**

  1. Trong `src/world/camera.ts` (hoặc `stage.camera` trong `src/world/scene.ts`):

     * Biến `focus()` và `reset()` thành hàm rỗng (no-op) trả về `Promise.resolve()` ngay lập tức, và luôn khóa cứng `worldContainer.scale.set(1, 1)`, `worldContainer.position.set(0, 0)` (chỉ giữ lại `shake()` rung nhẹ màn hình khi nổ bong bóng nếu `!reducedEffects`).
  2. Trong cả 5 mode (`ufo`, `claw`, `tsunami`, `pelican`, `aura-dog`): Xóa mọi lời gọi `stage.camera.focus(...)`.
  3. Trong `src/ui/settings-modal.ts`: Xóa dòng bật/tắt `"Dynamic Camera Focus"` khỏi giao diện Cài đặt để giao diện gọn sạch, tránh gây hiểu lầm cho người dùng.

\---

## 3\. BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS\_PHASE\_4E.md`)

Agent phải khởi tạo file `docs/handoff/PROGRESS\_PHASE\_4E.md` và cập nhật trạng thái (`\[ ]` $\\rightarrow$ `\[/]` $\\rightarrow$ `\[x]`) theo thời gian thực:

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.E — "AI BỊ HÚT?"

\*Đường dẫn chuẩn: `docs/handoff/PROGRESS\_PHASE\_4E.md` | Đặc tả gốc: `docs/phases/PHASE\_4E\_SPEC\_AND\_PROMPT.md`\*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| \*\*4E-01\*\* | Sửa lỗi chọn Chế độ Ghép (`pickConditionMode`) bị reset về Ngẫu nhiên ở cả Settings và Thanh dưới; giữ trường trong `sanitizeConfig()` \& truyền vào `pickRandomPersons()` | `emil-design-eng`, `break-ui` | \[ ] | `config.ts`, `store.ts`, `rng.ts`, `overlay.ts`, `settings-modal.ts` | Chọn ở cả 2 nơi đều lưu đúng \& bốc đúng điều kiện |
| \*\*4E-02\*\* | Thiết kế lại toàn bộ 8 kiểu tóc cho 2 giới tính Nam \& Nữ (2 lớp `backHair` z=12 + `frontHair` z=74 ôm hộp sọ, mái cong, tóc mai 2 bên má) | `design-taste-frontend`, `impeccable` | \[ ] | `character-builder.ts` | Tóc Nam \& Nữ mềm mại, ôm đầu đẹp, 0 còn tóc tam giác/chữ L |
| \*\*4E-03\*\* | Sửa quần Nam "1 chân có 1 chân không" (vẽ đủ 2 ống quần đối xứng trên cả `leftLeg` \& `rightLeg`) và sửa váy Nữ bị chéo thành hình thang chữ A đối xứng gương 100% | `impeccable`, `animate` | \[ ] | `character-builder.ts`, `person-sprite.ts` | Nam đủ 2 ống quần đều đặn; Váy nữ cân đối 100% |
| \*\*4E-04\*\* | Đồng bộ các chế độ Debug xem nhân vật (`F3`, `F6`, `F7`) với tạo hình tóc/quần váy mới, động tác mới (chạy ticker live) \& nút bấm `.cartoon-control` | `emil-design-eng`, `review-animations` | \[ ] | `character-matrix-modal.ts`, `pose-gallery-modal.ts`, `actor-gallery-modal.ts` | Mở Debug thấy đúng nhân vật, tóc, quần váy \& động tác mới |
| \*\*4E-05\*\* | Cụ Chó Đội Nón (`aura-dog`): Đưa người bị bắt lên TRÊN layer làm tối nền; sửa bệ nâng thành Ấn Chú \& Lụa Hồng huyền ảo; sửa đám mây hoa mỹ \& Tráp Phong Ấn sau lưng vibe \*Chainsaw Man\* | `design-taste-frontend`, `animate`, `improve-animations` | \[ ] | `aura-dog-actor.ts`, `aura-dog/index.ts`, `scene.ts` | Người sáng rõ trên nền tối; bệ hồng thơ mộng; mây \& tráp đẹp |
| \*\*4E-06\*\* | Sửa lỗi thả nhiều người chỉ hiện tên người cuối ở Tsunami \& Bồ Nông (lưu `Map` theo `person.id`); ở Tsunami khi bóng nổ cho người rơi thẳng khỏi vùng đất | `animate`, `review-animations` | \[ ] | `tsunami/index.ts`, `pelican/index.ts`, `scene.ts` | Thả N người hiện đủ N tên; Tsunami nổ bóng người rơi khỏi màn |
| \*\*4E-07\*\* | Đặt `topmostWinnerNameHUD` trực tiếp trên đỉnh `app.stage` (`zIndex = 9999999`) ưu tiên tuyệt đối ở mọi chế độ; riêng UFO tự động tắt tên ngay khi người chui vào cửa tàu | `emil-design-eng`, `animate` | \[ ] | `scene.ts`, `ufo/index.ts`, `modes/\*` | Tên luôn ở layer cao nhất; UFO không bị tên đè che tàu |
| \*\*4E-08\*\* | Đập đi làm lại Máy Gắp Thú (`claw`): Mở Cổng Không Gian Đa Chiều kiểu \*One-Punch Man\* ngẫu nhiên trên không, phóng cắp bốc người treo lơ lửng kèm tên to rõ (xóa bug người 1 ở lại vị trí cũ) | `design-taste-frontend`, `animate`, `improve-animations` | \[ ] | `claw/index.ts`, `claw/claw-actor.ts` | Cổng không gian đẹp, treo người lơ lửng, 0 ai kẹt ở vị trí cũ |
| \*\*4E-09\*\* | Sửa cơ chế khi bị bắt: Giữ nguyên kích cỡ nhân vật bình thường (`scale = 1.0x`), tắt sạch mọi câu thoại (`speech/quip`) khi bị bắt, CHỈ hiển thị Tên to rõ | `impeccable`, `review-animations` | \[ ] | `person-sprite.ts`, `speech-manager.ts`, `modes/\*` | Nhân vật giữ cỡ 1.0x bình thường, 0 hiện thoại, chỉ hiện tên to |
| \*\*4E-10\*\* | Sóng Thần (`tsunami`): Hiển thị rõ nét Layer Tên trên đầu nhân vật bị bắt (nền vàng bơ `#FFE082`, viền kép `#F72585` + `#6B3A5B`) đè lên trên mặt nước và vỏ bong bóng | `emil-design-eng`, `impeccable` | \[ ] | `tsunami/index.ts`, `scene.ts` | Nhìn rõ 100% tên người trong bong bóng Sóng thần |
| \*\*4E-11\*\* | Xóa bỏ hoàn toàn tính năng `Dynamic Camera Focus` (`camera.focus` thành no-op, khóa `worldContainer` scale = 1, xóa toggle trong Settings) để tránh lệch tọa độ \& cắt khung hình | `review-animations`, `break-ui` | \[ ] | `camera.ts`, `scene.ts`, `modes/\*`, `settings-modal.ts` | Khung hình 1920x1080 ổn định tuyệt đối, 0 lệch tọa độ |
```

