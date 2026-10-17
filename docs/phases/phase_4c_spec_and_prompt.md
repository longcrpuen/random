# ĐẶC TẢ KỸ THUẬT & CODE MẪU THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.C (CHỐT 11 HẠNG MỤC SỬA LỖI, ĐỒNG BỘ ĐỘNG VẬT, NỔ BONG BÓNG RƠI NGƯỜI & LÀM LẠI BỒ NÔNG + CỤ CHÓ)

> **Quy ước đường dẫn bắt buộc trong dự án:**
> - **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4C_SPEC_AND_PROMPT.md`**
> - **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4C.md`**

Tài liệu này là bản đặc tả kỹ thuật kèm **Code TypeScript / PixiJS v8 / CSS hoàn chỉnh** cho **Phase 4.c** của dự án **"Ai Bị Hút?"**, khớp 100% với kiến trúc trong `STATE.md`, `CONTRACTS.md` và `DESIGN.md` (12 Color Tokens). Trước khi sửa bất kỳ dòng code nào, Agent **BẮT BUỘC** đọc toàn bộ tài liệu này tại `docs/phases/PHASE_4C_SPEC_AND_PROMPT.md`, áp dụng đúng **8 Skill trọng tâm** trong `.agents/skills/`, khởi tạo file theo dõi tiến độ tại `docs/handoff/PROGRESS_PHASE_4C.md` và thực thi trọn vẹn **11 hạng mục (`4C-01` đến `4C-11`)**.

## 1. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép đoạn lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.C (11 HẠNG MỤC CHỐT):**
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4C_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
> 2. **Tạo & Cập nhật File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4C.md`):** Khởi tạo ngay file `docs/handoff/PROGRESS_PHASE_4C.md` với bảng 11 hạng mục (`4C-01` đến `4C-11`) theo đúng mẫu trong Mục 3 của `docs/phases/PHASE_4C_SPEC_AND_PROMPT.md`. Đánh dấu `[/]` khi bắt đầu sửa từng mục và `[x]` ngay sau khi sửa xong + chạy pass test của mục đó.
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Mục 2 của `docs/phases/PHASE_4C_SPEC_AND_PROMPT.md` cho cả 11 hạng mục:**
>    - **`4C-01` (`src/ui/overlay.ts`, `src/ui/index.css` — Sửa Thanh Trình Chiếu):** Xóa thẻ `<select>` cũ và xóa lớp khung thừa bọc ngoài dropdown mới để chỉ còn **duy nhất 1 Custom Pill Dropdown**. Nút `"Bốc!"` khi đang quay **giữ nguyên chữ `"Bốc!"`** (tuyệt đối không đổi sang chữ `"Đang bốc..."` gây tràn chữ ra khỏi nút), chỉ chuyển sang trạng thái `:disabled` và làm tối màu đi. Tối ưu `.presentation-bar` (`width: max-content`) và ép `white-space: nowrap` cho chip `"Còn lại"` cùng nút `"× Thoát (P)"` để toàn bộ nằm gọn trên 1 dòng bên trong khung.
>    - **`4C-02` (`src/world/person-sprite.ts`, `src/world/crowd.ts`, `src/world/actor-registry.ts`, `src/modes/*` — Đồng bộ 100% Động vật như Con người, xóa lỗi 2 bản thể hoặc Tele):** Khi nhân vật mang skin động vật (`cow`, `duck`, `chicken`, `cat`, `dog`, `rabbit`, `bear`) bị bốc trong Sóng thần, UFO hay bất kỳ mode nào, tuyệt đối không để tồn tại 2 bản thể hoặc bị dịch chuyển tức thời (tele) giữa vị trí cũ dưới đường và vị trí đang bị bốc! Hợp nhất rig động vật vào `PersonSprite.visualRig`, ngắt 100% cập nhật tọa độ mặt đất trong `CrowdManager` và tắt lệnh kẹp `y >= 296` ngay khi `isCaptured = true`.
>    - **`4C-03` (`src/world/scene.ts`, `src/world/name-bubble.ts`, `src/world/person-sprite.ts`, `src/modes/*` — Boxchat Tên người bị bốc ở Layer Trên Cùng `zIndex = 999999`):** Đưa `NameBubble` của người bị bắt lên `topmostCapturedNameLayer` toàn cục (`zIndex = 999999` trên `WorldScene`, nằm **trên cả `modeContainer`** để đè lên trên viền quả bong bóng nước, sóng thần, càng gắp, bồ nông, cụ chó). Riêng chế độ UFO: bảng tên nổi trên cùng trong suốt lúc đang hút lên, và **tắt đi (`visible = false`) ngay khi nhân vật thu nhỏ chui vào trong cửa UFO**.
>    - **`4C-04` (`src/modes/tsunami/index.ts`, `src/modes/tsunami/bubble-actor.ts` — [ĐẬP ĐI LÀM LẠI 100%] Hiệu ứng Bong Bóng Phát Nổ Anime FX & Người Rơi Xuống):** Đập đi viết lại hoàn toàn pha kết thúc của `TsunamiMode.run()` theo đúng hàm `explodeBubblesAndDropVictims()` trong Mục 2.4: Bong bóng phình căng rung lắc (`250ms`) $\rightarrow$ **Phát nổ tung tóe kiểu Anime 2D FX (`400ms`: tắt vỏ bóng tròn, bung sao 8 cánh Impact + 2 vòng sóng xung kích + 6 lưỡi liềm nước + 18 giọt nước)** $\rightarrow$ **Nhân vật từ trên cao rơi tự do xuống mặt nước theo trọng lực (`vy += gravity * dt`)**, vẫy tay và tạo vệt nước bắn + bật nảy khi tiếp đất rồi mới rút nước và mở bảng kết quả!
>    - **`4C-05` (`src/world/person-sprite.ts` — UFO chạy hoảng loạn đủ 2 tay):** Trong trạng thái chạy hoảng loạn (`panic`), đưa **cả 2 tay (`leftArm` và `rightArm`) lên Layer Trên (`zIndex = 80`)** và giơ cao góc chữ V (`±2.25 rad`) vẫy hai bên đầu để không bao giờ bị mất 1 tay sau thân áo.
>    - **`4C-06` (`src/world/person-sprite.ts`, `src/world/character-builder.ts` — Đồng bộ 100% chân đung đưa lúc hoảng loạn):** Xóa sạch mọi phép cộng/trừ `leftLeg.y` và `rightLeg.y` trong `panicRun` / `walk`; cố định khớp hông và đồng bộ 100% về động tác **chân đung đưa con lắc (`rotation`)**.
>    - **`4C-07` (`src/modes/ufo/gags.ts` — Quần và váy bị UFO hút bay lên cao):** Cho quần dài và chân váy bị UFO hút bay vọt lên cao `75px – 145px` phía trên đầu nhân vật dọc theo phễu tia hút, không để sát người gây khó nhìn.
>    - **`4C-08` (`src/modes/ufo/index.ts`, `src/modes/ufo/beam.ts` — Thay lớp phủ vàng trong `VictimHighlightManager` bằng Hào Quang Viền Sau Lưng + Đĩa Sáng Dưới Chân):** Xóa lớp phủ/spotlight vàng đục đang vẽ đè lên mặt trước làm mờ nhân vật bị bắt; thay bằng vòng hào quang kép (`#FFE082` + `#FFF7F2`) đặt ở **Layer Phía Sau Lưng nhân vật (`zIndex < 0`)** kèm đĩa sáng elip dưới chân để nhân vật giữ nguyên 100% màu sắc gốc rõ nét.
>    - **`4C-09` (`src/world/character-builder.ts`, `src/world/person-sprite.ts` — Sửa lỗi Layer Tay chỉ đúng 1 chiều khi đi bộ):** Xóa bỏ mọi lệnh lật gương `scale.x < 0` trên rig thân; bật `sortableChildren = true` trên đúng container cha trực tiếp của `leftArm`, `rightArm`, `torso` và gọi `sortChildren()` mỗi frame để đi sang Trái (`vx < 0`) thì `rightArm` ở trên (`z=80`), đi sang Phải (`vx > 0`) thì `leftArm` ở trên (`z=80`).
>    - **`4C-10` (`src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts` — Làm lại toàn diện Bồ Nông):** Thiết kế lại Bồ Nông theo cảm hứng **Nigel (*Finding Nemo*) & Pelipper (*Pokémon*)** với mũ ca-lô thủy thủ, kính phi công, túi mỏ khổng lồ in bóng người vùng vẫy bên trong (`drawStruggleBumps`) và pha nén khí bắn pháo cối parabol kèm khói sao Anime.
>    - **`4C-11` (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts` — Làm lại toàn diện Cụ Chó Đội Nón Chống Gậy):** Thiết kế lại Cụ Chó theo cảm hứng **Đại sư Oogway (*Kung Fu Panda*) & Tiên nhân Hồ Lô** với đạo bào kem, nón lá trúc, râu bạc bay trong gió, cưỡi mây trong lốc hoa đào 5 sắc độ hồng mờ ảo, gõ trượng gỗ đào phát sóng âm nâng bổng người trên đài sen hoa đào và mở nút Hồ Lô Tiên hút xoắn ốc.
> 4. **Nghiệm thu:** Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run`, kiểm tra trực quan trên trình duyệt thật và cập nhật hoàn tất `[x]` trong `docs/handoff/PROGRESS_PHASE_4C.md`.

## 2. ĐẶC TẢ KỸ THUẬT & CODE MẪU CHI TIẾT CHO 11 HẠNG MỤC (PHASE 4.C)

### 2.1. HẠNG MỤC `4C-01`: Sửa dứt điểm Thanh Công Cụ Phía Dưới ở Chế Độ Trình Chiếu (`src/ui/overlay.ts`, `src/ui/index.css`)

#### Nguyên nhân lỗi từ Ảnh 1 (`image_fb2db4.jpg`):
1. Trong `src/ui/overlay.ts`, thẻ `<select>` chọn mode cũ vẫn chưa bị xóa mà nằm cạnh Custom Dropdown mới, đồng thời Custom Dropdown mới lại bị bọc dư 1 thẻ `.cartoon-control` bên ngoài tạo thành 2 khung lồng nhau.
2. Khi `store.state.isRunning === true`, hàm cập nhật UI đang đổi `pickBtn.textContent = "Đang bốc: " + modeName`, làm chữ dài gấp 3 lần và tràn dọc ra khỏi nút.
3. Khung `.presentation-bar` bị giới hạn chiều rộng khiến chip `"Còn lại: 30/30 người"` và nút `"× Thoát (P)"` tràn ra ngoài mép phải, chữ `"× Thoát (P)"` bị gãy làm 2 dòng.

#### Code sửa bắt buộc trong `src/ui/overlay.ts` và `src/ui/index.css`:

```typescript
// Trong src/ui/overlay.ts — Hàm khởi tạo & cập nhật Presentation Bar:
private renderPresentationBar(): void {
  // 1. Đảm bảo xóa sạch mọi thẻ <select> cũ hoặc wrapper lồng thừa:
  this.presentationBarEl.innerHTML = '';

  // Nút 1: Nút Bốc! (LUÔN GIỮ NGUYÊN CHỮ "Bốc!", tuyệt đối không đổi sang "Đang bốc: ...")
  const pickBtn = document.createElement('button');
  pickBtn.type = 'button';
  pickBtn.className = 'cartoon-control presentation-pick-btn';
  pickBtn.textContent = 'Bốc!';
  pickBtn.disabled = this.store.state.isRunning;
  pickBtn.addEventListener('click', () => this.handlePick());

  // Nút 2: DUY NHẤT 1 Custom Pill Dropdown chọn chế độ bốc (Không bọc thêm div .cartoon-control bên ngoài!)
  const modeDropdownWrap = document.createElement('div');
  modeDropdownWrap.className = 'presentation-dropdown-anchor'; // Chỉ là neo vị trí menu, KHÔNG có border/shadow

  const modeTriggerBtn = document.createElement('button');
  modeTriggerBtn.type = 'button';
  modeTriggerBtn.className = 'cartoon-control presentation-mode-btn';
  modeTriggerBtn.disabled = this.store.state.isRunning;
  modeTriggerBtn.innerHTML = `<span>${this.getCurrentModeLabel()}</span><span class="caret">▾</span>`;
  modeTriggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    this.togglePresentationModeMenu(modeDropdownWrap);
  });
  modeDropdownWrap.appendChild(modeTriggerBtn);

  // Phần tử 3: Chip trạng thái số người còn lại
  const aliveCount = this.store.state.persons.filter((p) => p.alive).length;
  const totalCount = this.store.state.persons.length;
  const statusChip = document.createElement('div');
  statusChip.className = 'cartoon-control presentation-status-chip';
  statusChip.textContent = `Còn lại: ${aliveCount}/${totalCount} người`;

  // Nút 4: Nút Thoát (P) nằm gọn 1 dòng bên trong thanh
  const exitBtn = document.createElement('button');
  exitBtn.type = 'button';
  exitBtn.className = 'cartoon-control presentation-exit-btn';
  exitBtn.textContent = '× Thoát (P)';
  exitBtn.addEventListener('click', () => this.exitPresentationMode());

  this.presentationBarEl.append(pickBtn, modeDropdownWrap, statusChip, exitBtn);
}

// Trong hàm syncRunningState(isRunning: boolean):
private syncRunningState(isRunning: boolean): void {
  if (this.presentationPickBtn) {
    this.presentationPickBtn.disabled = isRunning;
    // TUYỆT ĐỐI giữ nguyên chữ 'Bốc!', không bao giờ gán 'Đang bốc: ...'
    this.presentationPickBtn.textContent = 'Bốc!';
  }
}
```

```css
/* Trong src/ui/index.css — Chuẩn hóa Thanh Trình Chiếu gọn trên 1 hàng duy nhất */
.presentation-bar {
  position: fixed;
  bottom: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 24px);
  display: inline-flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 8px 14px;
  background: var(--color-bg-cream); /* #FFF7F2 */
  border: 3px solid var(--color-stroke-plum); /* #6B3A5B */
  border-radius: 9999px;
  box-shadow: 0 5px 0 var(--color-stroke-plum);
  z-index: 9500;
  box-sizing: border-box;
}

.presentation-dropdown-anchor {
  position: relative;
  display: inline-flex;
  align-items: center;
  margin: 0;
  padding: 0;
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
}

.presentation-bar .cartoon-control {
  height: 38px;
  padding: 0 18px;
  border-radius: 9999px;
  border: 2.5px solid var(--color-stroke-plum);
  box-shadow: 0 4px 0 var(--color-stroke-plum);
  font-family: 'Baloo 2', cursive, sans-serif;
  font-size: 16px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap !important;
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
}

.presentation-bar .presentation-pick-btn {
  background: var(--color-accent-pink); /* #FF8FAB */
  color: var(--color-text-body);
  min-width: 86px;
  font-size: 18px;
  font-weight: 800;
}

.presentation-bar .presentation-pick-btn:disabled {
  background: var(--color-text-subtle); /* #9C6A8B - tối màu đi khi đang bốc */
  color: var(--color-bg-cream);
  opacity: 0.65;
  box-shadow: 0 2px 0 var(--color-stroke-plum);
  transform: translateY(2px);
  cursor: not-allowed;
  pointer-events: none;
}

.presentation-bar .presentation-status-chip {
  background: var(--color-butter); /* #FFE082 */
  color: var(--color-text-body);
}

.presentation-bar .presentation-exit-btn {
  background: var(--color-surface-card); /* #FFF0EA */
  color: var(--color-text-body);
  white-space: nowrap !important;
}
```

### 2.2. HẠNG MỤC `4C-02`: Đồng Bộ 100% Động Vật / Custom Skin Như Con Người — Xóa Lỗi 2 Bản Thể Hoặc Tele Về Vị Trí Cũ (`src/world/person-sprite.ts`, `src/world/crowd.ts`, `src/modes/*`)

#### Nguyên nhân lỗi từ Ảnh 1 (`image_fb2db4.jpg`):
- Trong Ảnh 1, quả bong bóng của `Hữu Thắng` (nhân vật mang skin Bò hồng) ở trên cao (`y ~ 190`) trống không, còn chú bò hồng lại đứng dưới lòng đường (`y ~ 580`) hoặc bị nhấp nháy tele giữa 2 nơi.
- Lý do:
  1. Trong `PersonSprite.update(dt)` / `CrowdManager.update(dt)`, lệnh kẹp tọa độ mặt đất `this.y = Math.max(296, Math.min(784, this.y))` hoặc phép cộng `this.x += this.vx * dt` vẫn đang chạy lên các nhân vật mang skin động vật ngay cả khi họ đang bị bốc lên cao (`y < 296`), hoặc khi `BubbleActor` reparent `visualRig` mà để lại `creatureRig` ở container cũ!
  2. Hoặc `ActorRegistry` đăng ký thêm một bản thể `creature` riêng biệt ngoài `PersonSprite`.

#### Code sửa bắt buộc trong `src/world/person-sprite.ts`, `src/world/crowd.ts` và các Mode:

```typescript
// 1. Trong src/world/person-sprite.ts:
export class PersonSprite extends PIXI.Container {
  public isCaptured = false;
  public isControlledByMode = false;

  // Khi khởi tạo nhân vật có skin động vật (cow, duck, chicken, cat, dog, rabbit, bear):
  // BẮT BUỘC đặt đồ họa con vật nằm ngay bên trong this.visualRig (thay thế thân người),
  // TUYỆT ĐỐI KHÔNG tạo một Actor/Container thứ 2 ngoài CrowdManager!

  public markCapturedByMode(captured: boolean): void {
    this.isCaptured = captured;
    this.isControlledByMode = captured;
    if (captured) {
      this.vx = 0;
      this.vy = 0;
    }
  }

  public update(dt: number): void {
    this.poseTime += dt;

    // KHI ĐANG BỊ BẮT HOẶC ĐANG DO MODE ĐIỀU KHIỂN TỌA ĐỘ:
    // Chặn đứng 100% cập nhật đi bộ mặt đất và TUYỆT ĐỐI KHÔNG kẹp y trong [296, 784]!
    if (this.isCaptured || this.isControlledByMode) {
      this.updateDynamicPoseAnimation(dt);
      this.syncTopmostCapturedNamePosition();
      return;
    }

    // Chỉ khi đi bộ bình thường trên mặt đất (!isCaptured) mới cập nhật x, y và kẹp vùng đi bộ:
    this.x += this.vx * dt;
    this.y = Math.max(296, Math.min(784, this.y + this.vy * dt));
    this.updateDirectionLayers();
    this.updateWalkCycle(dt);
  }
}
```

```typescript
// 2. Trong BubbleActor (src/modes/tsunami/bubble-actor.ts) và mọi Mode (UFO, Claw, Pelican, AuraDog):
// TUYỆT ĐỐI KHÔNG tách lẻ child bên trong PersonSprite (như chỉ lấy humanRig mà bỏ quên creatureRig)!
// Luôn điều khiển trực tiếp tọa độ của toàn bộ `personSprite` (hoặc reparent nguyên vẹn cả `personSprite`),
// và gọi ngay từ đầu pha bắt:
victimSprite.markCapturedByMode(true);
```

### 2.3. HẠNG MỤC `4C-03`: Đưa Boxchat Tên Người Bị Bốc (`NameBubble`) Lên Layer Trên Cùng Toàn Cục (`zIndex = 999999`) Cho Toàn Bộ Chế Độ (`src/world/scene.ts`, `src/world/person-sprite.ts`)

#### Nguyên nhân lỗi từ Ảnh 1 (`image_fb2db4.jpg`):
- Bảng tên của 5 người bị bắt vẫn nằm dưới viền quả bong bóng nước vì `nameBubble` đang là con của `PersonSprite` (nằm dưới lớp vẽ vỏ bong bóng `shellGraphics` / `modeContainer`).

#### Code sửa bắt buộc trong `src/world/scene.ts` và `src/world/person-sprite.ts`:

```typescript
// 1. Trong src/world/scene.ts (WorldScene):
export class WorldScene {
  public readonly topmostCapturedNameLayer = new PIXI.Container();

  constructor(...) {
    // ... sau khi thêm crowdContainer (z=200) và modeContainer (z=500):
    this.rootContainer.sortableChildren = true;
    this.topmostCapturedNameLayer.label = 'topmost-captured-names';
    this.topmostCapturedNameLayer.zIndex = 999999; // CAO NHẤT TOÀN CẢNH (trên cả modeContainer!)
    this.topmostCapturedNameLayer.sortableChildren = true;
    this.rootContainer.addChild(this.topmostCapturedNameLayer);
  }
}

// 2. Trong src/world/person-sprite.ts:
public revealAsCapturedWinner(): void {
  this.markCapturedByMode(true);
  // Luôn hiển thị đúng HỌ VÀ TÊN nhân vật (xóa câu thoại quip tạm thời nếu có)
  this.nameBubble.setText(this.person.name);
  this.nameBubble.setHighlightedWinnerStyle(true); // Nền #FFE082, viền đôi #F72585 & #6B3A5B dày 4px
  this.nameBubble.visible = true;
  this.nameBubble.alpha = 1;
  this.nameBubble.scale.set(2.25); // Phóng to rõ nét

  // Chuyển NameBubble lên topmostCapturedNameLayer của WorldScene để đè lên trên mọi bong bóng/sóng/UFO:
  if (this.scene?.topmostCapturedNameLayer && this.nameBubble.parent !== this.scene.topmostCapturedNameLayer) {
    this.scene.topmostCapturedNameLayer.addChild(this.nameBubble);
  }
  this.syncTopmostCapturedNamePosition();
}

public hideCapturedWinnerName(): void {
  // Dùng cho chế độ UFO ngay khoảnh khắc nhân vật thu nhỏ chui qua cửa hầm vào trong đĩa bay:
  this.nameBubble.visible = false;
  this.nameBubble.alpha = 0;
}

public syncTopmostCapturedNamePosition(): void {
  if (!this.scene?.topmostCapturedNameLayer || this.nameBubble.parent !== this.scene.topmostCapturedNameLayer) {
    return;
  }
  const headAnchorGlobal = this.toGlobal(new PIXI.Point(0, -this.displayedHeight - 24));
  const localPos = this.scene.topmostCapturedNameLayer.toLocal(headAnchorGlobal);
  this.nameBubble.position.set(localPos.x, localPos.y);
}
```

### 2.4. HẠNG MỤC `4C-04`: [ĐẬP ĐI LÀM LẠI 100%] Hiệu Ứng Bong Bóng Phát Nổ Anime FX & Người Bị Rơi Tự Do Xuống Mặt Nước Ở Chế Độ Sóng Thần (`src/modes/tsunami/index.ts`)

#### Nguyên nhân lỗi từ Ảnh 1 (`image_fb2db4.jpg`):
- Hiện tại các quả bong bóng chỉ đứng im ở hàng ngang phía trên màn hình một lúc lâu rồi nhảy thẳng sang bảng kết quả `ResultModal`, không có hiệu ứng bong bóng nổ và không có cảnh người rơi xuống.

#### Code ĐẬP ĐI LÀM LẠI bắt buộc trong `src/modes/tsunami/index.ts`:

```typescript
// Trong src/modes/tsunami/index.ts — Thay thế toàn bộ đoạn kết thúc sau khi bong bóng đã nổi lên vị trí hàng ngang:
private async explodeBubblesAndDropVictims(
  ctx: PickModeContext,
  capturedBubbles: Array<{
    bubble: BubbleActor;
    victim: PersonSprite;
    hoverX: number;
    hoverY: number;
    landingY: number;
  }>
): Promise<void> {
  const fxLayer = new PIXI.Graphics();
  fxLayer.zIndex = 98000;
  ctx.container.sortableChildren = true;
  ctx.container.addChild(fxLayer);

  // BƯỚC 1: Bong bóng phình căng & rung lắc dữ dội báo hiệu sắp nổ (260ms)
  await this.runTimelineStep(260, (p) => {
    for (const item of capturedBubbles) {
      const swell = 1 + 0.38 * p;
      const shakeX = Math.sin(p * Math.PI * 12) * 5 * p;
      item.bubble.setShellTransform(item.hoverX + shakeX, item.hoverY, swell);
      item.bubble.setWarningStroke(true); // Đổi viền sang Hồng cánh sen #F72585
    }
  });

  // BƯỚC 2: PHÁT NỔ TUNG TÓE KIỂU ANIME + NGƯỜI RƠI TỰ DO XUỐNG MẶT NƯỚC (750ms)
  playBubblePop();
  if (!ctx.config.reducedEffects) {
    ctx.stage.shake?.(4.5, 180);
  }

  // TẮT NGAY LẬP TỨC VỎ BONG BÓNG TRÒN để thấy rõ bóng đã vỡ!
  for (const item of capturedBubbles) {
    item.bubble.hideBubbleShellImmediately(); // shellGraphics.visible = false; shellGraphics.alpha = 0;
    item.victim.setPose('flail', { lock: true });
  }

  await this.runTimelineStep(750, (p) => {
    fxLayer.clear();

    // 2A. Vẽ Hiệu ứng Nổ Anime 2D FX trong 420ms đầu (u từ 0 -> 1)
    const u = Math.min(1, p / 0.56);
    const easeOut = 1 - Math.pow(1 - u, 3);

    for (let idx = 0; idx < capturedBubbles.length; idx++) {
      const { hoverX: cx, hoverY: cy } = capturedBubbles[idx];
      const baseR = 56;

      if (u < 1) {
        // Chớp Ngôi Sao Nổ 8 Cánh Anime Impact Frame trong 90ms đầu (u < 0.22)
        if (u < 0.22) {
          const starScale = 1 + (u / 0.22) * 0.85;
          this.drawAnimeImpactStar8(fxLayer, cx, cy, baseR * starScale, 0xFFF7F2, 0xF72585);
        }

        // 2 Vòng Sóng Xung Kích Đồng Tâm (Double Shockwave Rings)
        const rOuter = baseR * (0.9 + 2.0 * easeOut);
        const rInner = baseR * (0.6 + 1.5 * easeOut);
        const ringAlpha = Math.max(0, 1 - u);
        fxLayer.circle(cx, cy, rOuter).stroke({
          color: 0x98E4D6,
          width: Math.max(1, 6 * (1 - u)),
          alpha: ringAlpha,
        });
        fxLayer.circle(cx, cy, rInner).stroke({
          color: 0xFF8FAB,
          width: Math.max(1, 4 * (1 - u)),
          alpha: ringAlpha * 0.9,
        });

        // 6 Lưỡi Liềm Nước (Anime Crescent Splash Arcs) + 18 Giọt Nước Bắn 360 Độ
        for (let k = 0; k < 18; k++) {
          const angle = (k * Math.PI * 2) / 18 + (idx * 0.35);
          const speedDist = baseR * (0.8 + (k % 3 === 0 ? 2.4 : 1.75) * easeOut);
          const dropX = cx + Math.cos(angle) * speedDist;
          const dropY = cy + Math.sin(angle) * speedDist + 95 * u * u; // Trọng lực uốn cong giọt nước
          const dropR = Math.max(2, (k % 2 === 0 ? 7.5 : 5) * (1 - u * 0.65));
          const dropColor = k % 3 === 0 ? 0x98E4D6 : k % 3 === 1 ? 0xFFF7F2 : 0xFFE082;

          fxLayer.circle(dropX, dropY, dropR)
            .fill({ color: dropColor, alpha: ringAlpha })
            .stroke({ color: 0x6B3A5B, width: 2, alpha: ringAlpha });
        }
      }

      // 2B. NGƯỜI BỊ RƠI TỰ DO TỪ TRÊN CAO XUỐNG MẶT NƯỚC / VỈA HÈ THEO TRỌNG LỰC
      const item = capturedBubbles[idx];
      const dropProgress = Math.min(1, p / 0.68); // Rơi chạm mặt nước tại 68% (~510ms)
      if (dropProgress < 1) {
        // Gia tốc trọng lực t^2:
        const fallT = dropProgress * dropProgress;
        item.victim.x = cx;
        item.victim.y = cy + (item.landingY - cy) * fallT;
        // Stretch nhẹ theo chiều dọc khi đang rơi nhanh:
        item.victim.scale.set(0.92, 1.10);
      } else {
        // ĐÃ CHẠM MẶT NƯỚC: Bắn cột nước dưới chân + Squash & Bounce đàn hồi!
        const bounceU = (p - 0.68) / 0.32; // 0 -> 1
        item.victim.x = cx;
        item.victim.y = item.landingY - Math.sin(bounceU * Math.PI) * 24 * (1 - bounceU);

        const squashX = 1 + Math.cos(bounceU * Math.PI * 2) * 0.22 * (1 - bounceU);
        const squashY = 1 - Math.cos(bounceU * Math.PI * 2) * 0.22 * (1 - bounceU);
        item.victim.scale.set(squashX, squashY);
        item.victim.setPose('armsUp', { lock: true });

        // Vẽ vòng nước bắn tung tóe tại điểm rơi:
        const splashRadius = 28 + 52 * bounceU;
        fxLayer.ellipse(cx, item.landingY + 6, splashRadius, splashRadius * 0.32).stroke({
          color: 0xFFF7F2,
          width: Math.max(1, 4 * (1 - bounceU)),
          alpha: 1 - bounceU,
        });
      }
      item.victim.syncTopmostCapturedNamePosition();
    }
  });

  fxLayer.destroy();
}
```

### 2.5. HẠNG MỤC `4C-05` & `4C-06`: Chế Độ UFO — Người Chạy Hoảng Loạn (`panic`) Hiển Thị Đủ 2 Tay & Chân Đung Đưa Con Lắc 100% (`src/world/person-sprite.ts`, `src/world/character-builder.ts`)

#### Nguyên nhân lỗi:
- Lúc chạy hoảng loạn (`panic`), 1 tay bị để ở `zIndex = 20` sau thân áo nên bị che mất, còn 2 chân vẫn dùng công thức cũ cộng/trừ `leftLeg.y` và `rightLeg.y` gây "chân thấp chân cao".

#### Code sửa bắt buộc trong `src/world/person-sprite.ts`:

```typescript
// Trong src/world/person-sprite.ts — Hàm cập nhật khi đang chạy hoảng loạn (panic / panicRun):
private updatePanicRunAnimation(dt: number): void {
  this.walkPhase += dt * 15; // Nhịp chân nhanh hoảng loạn

  // 1. (4C-05) BẮT BUỘC HIỂN THỊ ĐỦ CẢ 2 TAY Ở LAYER TRÊN (zIndex = 80):
  this.leftArm.zIndex = 80;
  this.rightArm.zIndex = 80;
  this.leftArm.parent?.sortChildren();

  // Hai tay giơ cao sang 2 bên đầu (hình chữ V rộng ngoài thân) và vẫy liên hồi:
  const armWave = Math.sin(this.walkPhase * 1.3) * 0.45;
  this.leftArm.rotation = 2.25 + armWave;   // Giơ cao bên trái
  this.rightArm.rotation = -2.25 - armWave; // Giơ cao bên phải

  // 2. (4C-06) CHÂN ĐUNG ĐƯA CON LẮC 100% — XÓA BỎ HOÀN TOÀN CHÂN THẤP CHÂN CAO:
  // Tuyệt đối giữ cố định y tại khớp hông (hipY), KHÔNG cộng trừ leftLeg.y hay rightLeg.y!
  this.leftLeg.position.set(-4.5, this.hipY);
  this.rightLeg.position.set(4.5, this.hipY);

  const legSwing = Math.sin(this.walkPhase) * 0.34;
  this.leftLeg.rotation = legSwing;
  this.rightLeg.rotation = -legSwing;
}
```

### 2.6. HẠNG MỤC `4C-07` & `4C-08`: Chế Độ UFO — Quần/Váy Bay Cao Hơn & Thay Lớp Phủ Vàng Đè Lên Người Bằng Hào Quang Viền Sau Lưng (`src/modes/ufo/gags.ts`, `src/modes/ufo/index.ts`)

#### Code sửa bắt buộc cho `4C-07` (`src/modes/ufo/gags.ts`):
- Khi quần dài hoặc chân váy bị tia UFO hút tuột khỏi người:
  ```typescript
  // Đặt vị trí bay của quần/váy cao hẳn lên phía trên đầu nhân vật từ 85px -> 145px dọc theo phễu tia hút:
  const floatHeightAboveHead = 85 + Math.sin(elapsed * 4 + idx) * 25 + progress * 60;
  flyingGarment.x = victim.x + Math.sin(elapsed * 7 + idx) * 14;
  flyingGarment.y = victim.y - victim.displayedHeight - floatHeightAboveHead;
  flyingGarment.rotation = Math.sin(elapsed * 8 + idx) * 0.55;
  flyingGarment.zIndex = 9000; // Nổi rõ trên tia sáng, tách biệt hẳn khỏi người bên dưới
  ```

#### Code sửa bắt buộc cho `4C-08` (`VictimHighlightManager` trong `src/modes/ufo/index.ts` / `beam.ts`):
- **Xóa bỏ hoàn toàn** hình nón/elip màu vàng đang vẽ đè lên phía trước mặt (`zIndex > victim.zIndex`) hoặc `tint` vàng trên `victim`!
- Thay bằng **Hào Quang Viền Sau Lưng (`backRimAura`) + Đĩa Sáng Dưới Chân (`groundRing`)** đặt ở **`zIndex` THẤP HƠN `victim`**:
  ```typescript
  // Vẽ trong container nằm PHÍA SAU LƯNG nhân vật (auraContainer.zIndex = victim.zIndex - 2):
  // 1. Đĩa sáng Spotlight dưới bàn chân:
  auraGfx.ellipse(victim.x, victim.y + 4, 30, 11)
    .fill({ color: 0xFFE082, alpha: 0.78 })
    .stroke({ color: 0x6B3A5B, width: 2.5 });

  // 2. Vòng hào quang Rim-Light ôm phía sau lưng (không đè lên mặt hay quần áo nhân vật!):
  const pulse = 1 + Math.sin(elapsed * 10) * 0.06;
  const centerY = victim.y - victim.displayedHeight * 0.52;
  auraGfx.ellipse(victim.x, centerY, 26 * pulse, 42 * pulse)
    .fill({ color: 0xFFF7F2, alpha: 0.35 })
    .stroke({ color: 0xFFE082, width: 5, alpha: 0.9 });
  auraGfx.ellipse(victim.x, centerY, 29 * pulse, 45 * pulse)
    .stroke({ color: 0xF72585, width: 2.5, alpha: 0.85 });
  ```

### 2.7. HẠNG MỤC `4C-09`: Động Tác Người Di Chuyển — Đảo Layer Tay Chuẩn Xác Cho Cả 2 Chiều Đi Trái (`vx < 0`) & Đi Phải (`vx > 0`) (`src/world/character-builder.ts`, `src/world/person-sprite.ts`)

#### Nguyên nhân tại sao trước đó chỉ đúng 1 chiều:
- Do code đang lật gương `scale.x = -1` khi đổi chiều (làm `leftArm` và `rightArm` tự đổi chỗ trên màn hình, triệt tiêu lệnh đảo `zIndex`), hoặc `leftArm`/`rightArm` không nằm trực tiếp trong cùng container cha với `torso` có bật `sortableChildren = true`.

#### Code khóa cứng bắt buộc trong `src/world/character-builder.ts` và `src/world/person-sprite.ts`:

```typescript
// 1. Trong character-builder.ts:
// Đảm bảo leftArm, rightArm, leftLeg, rightLeg, torso, bottoms, neck, head đều là con trực tiếp (direct children)
// của cùng 1 container `bodyContainer` và bật:
bodyContainer.sortableChildren = true;

// 2. Trong person-sprite.ts — Hàm updateDirectionLayers() gọi ở MỌI FRAME khi đi bộ:
private updateDirectionLayers(): void {
  // TUYỆT ĐỐI KHÔNG lật âm scale.x của bodyContainer (luôn giữ scale.x > 0 cố định)
  if (this.bodyContainer.scale.x < 0) {
    this.bodyContainer.scale.x = Math.abs(this.bodyContainer.scale.x);
  }
  this.bodyContainer.sortableChildren = true;

  if (this.vx < -0.01) {
    // ĐI SANG TRÁI (vx < 0):
    // Nhìn từ màn hình vào: Tay bên PHẢI (rightArm, x > 0) ở Layer TRÊN (80), Tay bên TRÁI (leftArm, x < 0) ở Layer DƯỚI (20)
    this.rightArm.zIndex = 80;
    this.leftArm.zIndex = 20;
    this.rightLeg.zIndex = 38;
    this.leftLeg.zIndex = 30;
  } else if (this.vx > 0.01) {
    // ĐI SANG PHẢI (vx > 0):
    // Nhìn từ màn hình vào: Tay bên TRÁI (leftArm, x < 0) ở Layer TRÊN (80), Tay bên PHẢI (rightArm, x > 0) ở Layer DƯỚI (20)
    this.leftArm.zIndex = 80;
    this.rightArm.zIndex = 20;
    this.leftLeg.zIndex = 38;
    this.rightLeg.zIndex = 30;
  }

  this.bodyContainer.sortChildren();
}
```

### 2.8. HẠNG MỤC `4C-10`: Thiết Kế Lại Toàn Diện Chế Độ Bồ Nông (`src/modes/pelican/pelican-actor.ts`, `src/modes/pelican/index.ts`)

Lấy cảm hứng từ **Nigel** (*Finding Nemo*) và **Pelipper** (*Pokémon*) kết hợp 8 Skill UI/Animation:

1. **Nâng cấp tạo hình Vector trong `src/modes/pelican/pelican-actor.ts`**:
   - **Mũ Thủy Thủ & Kính Phi Công (Seaplane Aviator Accessories)**:
     - Trên đỉnh đầu Bồ Nông vẽ chiếc **mũ ca-lô thủy thủ màu trắng kem `#FFF7F2`** có dải ruy-băng xanh bạc hà `#98E4D6` và viền mận `#6B3A5B` dày `3px`.
     - Ngay dưới vành mũ là **cặp kính phi công (Aviator Goggles)**: dây đeo `#562B46`, hai gọng kính tròn màu vàng bơ `#FFE082`, mặt kính xanh bạc hà `#98E4D6` có vệt lóa sáng trắng `#FFF7F2`.
   - **Túi Mỏ Khổng Lồ Đàn Hồi Có Bóng Người Vùng Vẫy Bên Trong (`drawStrugglePouch`)**:
     - Khi `pouchCount > 0` (đã nuốt các nhân vật `chosen` vào trong túi mỏ), ngoài việc phình to túi mỏ màu vàng bơ `#FFE082` pha má hồng đào `#FF8FAB`, vẽ thêm **`min(pouchCount, 4)` vết lồi tròn đung đưa (`struggleBumps`)** trên bề mặt túi mỏ kèm các bóng mờ (`silhouettes` màu `#9C6A8B` với `alpha = 0.22`) đang đạp vùng vẫy từ bên trong túi mỏ theo thời gian `t`:
       ```typescript
       // Hiệu ứng bóng người & vết lồi vùng vẫy bên trong túi mỏ Bồ Nông:
       for (let i = 0; i < Math.min(this.pouchCount, 4); i++) {
         const phase = this.elapsed * 11 + i * 1.7;
         const bumpX = pouchCenterX + Math.cos(phase * 0.8) * 22 + (i - 1.5) * 16;
         const bumpY = pouchCenterY + Math.sin(phase) * 14 + 10;
         // Bóng hình tròn đầu + 2 tay đang khua bên trong lớp da túi mỏ:
         this.pouchOverlayGfx.circle(bumpX, bumpY, 14)
           .fill({ color: 0xFF8FAB, alpha: 0.35 })
           .stroke({ color: 0x6B3A5B, width: 2, alpha: 0.45 });
       }
       ```
2. **Nâng cấp Kịch bản Bốc *"Cú Đớp Thủy Phi Cơ & Pháo Cối Bồ Nông"* trong `src/modes/pelican/index.ts`**:
   - **Pha 1 (Lượn Phanh Gấp & Há Mỏ — `1700ms`)**: Bồ nông lượn vòng xuống giữa phố, đạp 2 chân phanh trên không, mỏ dưới mở rộng hết cỡ (`jawDeg = 54°`).
   - **Pha 2 (Xúc Gọn & Núng Nính Túi Mỏ — `1400ms`)**: Bồ nông lướt qua xúc gọn toàn bộ `chosen` vào túi mỏ, ngậm mỏ cái **"Ực!"**, dừng lơ lửng giữa màn hình `550ms` với túi mỏ phình to rung núng nính hiện rõ các vết lồi người đang đạp bên trong + giọt mồ hôi Anime trên thái dương chú chim!
   - **Pha 3 (Nén Khí Đỏ Mặt & Bắn Pháo Cối Parabol — `1100ms` mỗi người)**:
     - Bồ nông hít hơi làm ngực phồng căng, má đỏ ửng `#FF758F` (`450ms`) $\rightarrow$ chúi tới trước há to mỏ bắn **"BÙM!"** từng người bay ra theo cung parabol cao vút kèm **chùm khói sao hoạt hình (`Cartoon Star Puff`)** tại miệng mỏ.
     - Người được bắn ra hiển thị bảng tên phóng to `2.25x` trên `topmostCapturedNameLayer` (`zIndex = 999999`), tiếp đất *squash & bounce* với vòng 3 ngôi sao vàng xoay trên đầu!

### 2.9. HẠNG MỤC `4C-11`: Thiết Kế Lại Toàn Diện Chế Độ Cụ Chó Đội Nón Chống Gậy (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts`)

Lấy cảm hứng từ **Đại sư Oogway** (*Kung Fu Panda*) và **Tiên nhân Hồ Lô** (*Anime Tu Tiên*):

1. **Nâng cấp tạo hình Vector "Đại Sư Cẩu Tông" trong `src/modes/aura-dog/aura-dog-actor.ts`**:
   - **Đạo Bào Lụa & Nón Lá Trúc**:
     - Chú chó Shiba màu vàng bơ `#FFE082` má phúng phính `#FFF7F2`, khoác **áo đạo bào cổ chéo màu kem `#FFF7F2` viền xanh bạc hà `#98E4D6`**, thắt **đai lưng lụa hồng đào `#FF8FAB`**.
     - Đầu đội **nón lá trúc uốn cong mềm mại**, có **đôi lông mày trắng dài và chòm râu bạc bay phấp phới theo hàm sóng sin (`Math.sin(t * 4.5) * 0.16`)**.
   - **Trượng Gỗ Đào Oogway & Bầu Hồ Lô Tiên (`Mystic Peach Staff & Gourd`)**:
     - Tay cầm cây trượng gỗ đào uốn khúc có **2 nhánh hoa đào hồng `#FF8FAB`** nở trên đầu gậy.
     - Treo ở đầu gậy là **Bầu Hồ Lô Tiên hình số 8 màu vàng bơ `#FFE082`** buộc dây tua rua hồng cánh sen `#F72585` và có nút gỗ đỏ (`gourdCork`) đóng/mở được!
2. **Nâng cấp Kịch bản Bốc *"Tuyệt Kỹ Gõ Trượng Định Thân & Hồ Lô Tiên Thu Người"* trong `src/modes/aura-dog/index.ts`**:
   - **Pha 1 — Giáng Trần Trên Đám Mây Tiên & Lốc Xoáy Hoa Đào (`1300ms`)**:
     - Cụ Chó cưỡi đám mây xoắn ốc trắng kem `#FFF7F2` đáp xuống giữa phố, bao quanh bởi cơn lốc xoáy `OogwayPeachVortex` gồm 55 cánh hoa đào **100% tông Hồng 5 sắc độ (`0xFFE5EC`, `0xFFC2D1`, `0xFFB3C6`, `0xFF8FAB`, `0xF72585`)** với độ trong suốt mờ ảo (`alpha = 0.32 – 0.62`).
   - **Pha 2 — Gõ Trượng Gỗ Đào Phát Sóng Âm Định Thân (`1200ms`)**:
     - Cụ Chó nhấc cây trượng gỗ đào lên rồi **gõ nhẹ đầu trượng "CỐC!" xuống mặt đất**.
     - Bung ra **3 vòng sóng âm ánh hồng-vàng (`Zen Ripple Rings`)** lan tỏa khắp mặt đường.
     - Ngay khi sóng chạm tới các nhân vật `chosen`: dưới chân mỗi người hiện lên một **Đài Sen Hoa Đào Phát Sáng (`Lotus Pedestal`)** nâng bổng họ bay lơ lửng lên độ cao `y ~ 320px` (bảng tên lập tức phóng to `2.25x` trên `topmostCapturedNameLayer`!).
   - **Pha 3 — Mở Nút Hồ Lô Tiên & Dải Lụa Ánh Sáng Cuốn Xoắn Ốc (`1600ms`)**:
     - Nút Bầu Hồ Lô Tiên trên đầu gậy bật mở **"BỐP!"**, phóng ra **dải lụa ánh sáng hồng phấn `#FF8FAB` + vàng bơ `#FFE082`** cuốn lấy từng mục tiêu đang lơ lửng.
     - Các nhân vật `chosen` bay theo đường xoắn ốc Bézier về phía miệng Bầu Hồ Lô và **thu nhỏ dần (`scale: 1.0 -> 0.0`) chui tọt vào trong Bầu Hồ Lô Tiên**!
     - Bầu Hồ Lô nảy tưng tưng (`scale: 1.35 -> 1.0`), đóng nút lại, Cụ Chó vuốt râu cười hiền từ rồi cưỡi mây bay đi!

## 3. BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4C.md`)

Agent phải khởi tạo file `docs/handoff/PROGRESS_PHASE_4C.md` và cập nhật trạng thái (`[ ]` $\rightarrow$ `[/]` $\rightarrow$ `[x]`) theo thời gian thực:

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.C — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4C.md` | Đặc tả gốc: `docs/phases/PHASE_4C_SPEC_AND_PROMPT.md`*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4C-01** | Sửa Thanh Trình Chiếu: xóa `<select>` cũ & khung lồng thừa (chỉ để 1 dropdown); nút `"Bốc!"` giữ nguyên chữ `"Bốc!"` khi đang quay (chỉ tối màu + khóa bấm); ép `nowrap` & gói gọn nút `"× Thoát (P)"` trong khung | `emil-design-eng`, `impeccable`, `break-ui` | [ ] | `overlay.ts`, `index.css` | 1 dropdown duy nhất; chữ không tràn; nút Thoát nằm gọn 1 dòng trong khung |
| **4C-02** | Đồng bộ 100% Động vật / Custom Skin như Con người: hợp nhất vào `PersonSprite.visualRig`, khóa cập nhật mặt đất & bỏ kẹp `y >= 296` khi `isCaptured = true` (xóa lỗi 2 bản thể hoặc tele ở Tsunami, UFO...) | `animate`, `review-animations` | [ ] | `person-sprite.ts`, `creatures.ts`, `crowd.ts`, `modes/*` | Bò/thú nằm gọn trong bóng/tia hút, 0 phân thân, 0 tele về đường |
| **4C-03** | Đưa Boxchat Tên người bị bắt lên `topmostCapturedNameLayer` (`zIndex = 999999` trên `Scene`) cho mọi chế độ; riêng UFO nổi trên cùng lúc hút rồi tắt khi chui vào tàu | `emil-design-eng`, `animate` | [ ] | `scene.ts`, `name-bubble.ts`, `person-sprite.ts`, `modes/*` | Tên to rõ nằm đè lên trên viền bong bóng nước & mọi hiệu ứng |
| **4C-04** | [ĐẬP ĐI LÀM LẠI] Sóng Thần: Bong bóng phình căng -> Phát nổ Anime FX (tắt vỏ bóng, bung sao 8 cánh + sóng xung kích + giọt nước) -> Người rơi tự do xuống mặt nước + bắn nước | `animate`, `animation-performance`, `review-animations` | [ ] | `tsunami/index.ts`, `bubble-actor.ts` | Thấy rõ 100% bóng vỡ tung và người rơi từ trên cao xuống nước |
| **4C-05** | UFO: Người chạy hoảng loạn (`panic`) hiển thị đủ 2 tay (đặt cả `leftArm` & `rightArm` ở `zIndex = 80`, giơ chữ V vẫy 2 bên đầu) | `animate`, `improve-animations` | [ ] | `person-sprite.ts`, `character-builder.ts` | Chạy hoảng loạn luôn nhìn thấy rõ cả 2 tay vẫy |
| **4C-06** | UFO: Đồng bộ 100% chân đung đưa lúc chạy hoảng loạn (`panic`), xóa hoàn toàn cộng/trừ `leg.y` gây "chân thấp chân cao" | `animate`, `review-animations` | [ ] | `person-sprite.ts`, `character-builder.ts` | Chạy hoảng loạn chân đung đưa đều, 0 chân thấp chân cao |
| **4C-07** | UFO: Cho quần dài và chân váy bị hút bay vọt lên cao `75px–145px` phía trên đầu nhân vật dọc theo tia hút | `animate`, `improve-animations` | [ ] | `ufo/gags.ts`, `ufo/index.ts` | Quần/váy bay cao tách biệt khỏi người, nhìn rõ 100% |
| **4C-08** | UFO: Xóa lớp phủ vàng đè lên mặt người bị bắt; thay bằng Hào quang viền sau lưng (`zIndex < 0`) + Đĩa sáng dưới chân để giữ nguyên màu gốc rõ nét | `design-taste-frontend`, `impeccable` | [ ] | `ufo/index.ts`, `ufo/beam.ts`, `person-sprite.ts` | Nhân vật bị bắt giữ nguyên 100% màu sắc gốc rõ nét, nổi bật |
| **4C-09** | Động tác người đi bộ: Xóa `scale.x < 0` gây loạn tay, bật `sortableChildren` đúng cấp cha và đảo `zIndex` tay ở mọi frame cho cả 2 chiều Trái (`vx < 0`) & Phải (`vx > 0`) | `animate`, `review-animations` | [ ] | `character-builder.ts`, `person-sprite.ts`, `test/*` | Đi trái: tay phải ở trên; Đi phải: tay trái ở trên (đúng cả 2 chiều) |
| **4C-10** | Thiết kế lại Bồ Nông (`pelican`) theo cảm hứng Nigel & Pelipper: Mũ thủy thủ + kính phi công, túi mỏ khổng lồ in bóng người vùng vẫy bên trong, nén khí bắn pháo cối parabol | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `pelican/pelican-actor.ts`, `pelican/index.ts` | Ngoại hình chibi đẹp mắt, túi mỏ núng nính có bóng người, bắn parabol mượt |
| **4C-11** | Thiết kế lại Cụ Chó (`aura-dog`) theo cảm hứng Đại sư Oogway & Tiên nhân Hồ Lô: Đạo bào kem, nón lá trúc, râu bạc, gõ trượng gỗ đào phát sóng âm nâng người & mở Hồ Lô Tiên hút xoắn ốc | `design-taste-frontend`, `animate`, `improve-animations` | [ ] | `aura-dog/aura-dog-actor.ts`, `aura-dog/index.ts` | Cụ Chó cưỡi mây trong lốc hoa đào, gõ trượng nâng người & hút vào Hồ Lô |
```
