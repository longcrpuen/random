# ĐẶC TẢ KỸ THUẬT & CODE MẪU THỰC THI TOÀN DIỆN — TIẾN TRÌNH PHASE 4.F (11 HẠNG MỤC: TÓC MỚI KHÔNG CHE MẮT + PLOT TWIST TÓC HOÀNG CỬU BẢO, SỬA LAYER ÁO/QUẦN NAM & VÁY NỮ, 2 MỨC ĐỘ ĐỘNG TÁC UFO, HỐ ĐEN VŨ TRỤ ANIME, MÂY CƯỠI CUTE CỤ CHÓ & FIX TRÙNG 2 BẢNG TÊN)

> **Quy ước đường dẫn bắt buộc trong dự án:**
> - **File đặc tả Phase (`.md`)**: lưu tại **`docs/phases/PHASE_4F_SPEC_AND_PROMPT.md`**
> - **File theo dõi tiến độ (`progress`)**: khởi tạo và cập nhật tại **`docs/handoff/PROGRESS_PHASE_4F.md`**

Tài liệu này là bản đặc tả kỹ thuật kèm **Code TypeScript / PixiJS v8 hoàn chỉnh** cho **Phase 4.f** của dự án **"Ai Bị Hút?"**, giải quyết triệt để 11 vấn đề thực tế từ 5 ảnh chụp màn hình mới nhất (`d93b17fd.png`, `78c655e2.png`, `83f5030c.png`, `22682839.png`, `c3406c9c.png`), kết hợp các ý tưởng Anime mới và plot twist **Tóc Hoàng Cửu Bảo**. Trước khi sửa bất kỳ dòng code nào, Agent **BẮT BUỘC** đọc toàn bộ tài liệu này tại `docs/phases/PHASE_4F_SPEC_AND_PROMPT.md`, áp dụng đúng **8 Skill trọng tâm** trong `.agents/skills/`, khởi tạo file theo dõi tiến độ tại `docs/handoff/PROGRESS_PHASE_4F.md` và thực thi trọn vẹn **11 hạng mục (`4F-01` đến `4F-11`)**.

---

## 1. LỆNH PROMPT COPY-PASTE GỬI TRỰC TIẾP CHO CODING AGENT

Sao chép đoạn lệnh dưới đây và dán trực tiếp cho Coding Agent của bạn:

> **CHỈ THỊ BẮT BUỘC — THỰC THI TOÀN DIỆN TIẾN TRÌNH PHASE 4.F (11 HẠNG MỤC CHỐT):**
> Hãy thực hiện nghiêm ngặt và tuần tự các bước sau, tuyệt đối không bỏ sót bất kỳ chi tiết nào:
> 1. **Đọc tài liệu & Áp dụng 8 Skill trọng tâm:** Đọc toàn bộ file đặc tả `docs/phases/PHASE_4F_SPEC_AND_PROMPT.md` cùng `PROJECT_BRIEF.md`, `DESIGN.md`, `CONTRACTS.md`, `STATE.md`. Mở và áp dụng đúng 8 skill trọng tâm trong `.agents/skills/` (`design-taste-frontend`, `impeccable`, `emil-design-eng`, `animate`, `improve-animations`, `animation-performance`, `review-animations`, `break-ui`; bỏ qua các skill lệch tech-stack như `write-swift`, `animate-expo`, `mobile-native`, `ask-sonner`).
> 2. **Tạo & Cập nhật File Theo Dõi Tiến Độ (`docs/handoff/PROGRESS_PHASE_4F.md`):** Khởi tạo ngay file `docs/handoff/PROGRESS_PHASE_4F.md` với bảng 11 hạng mục (`4F-01` đến `4F-11`) theo đúng mẫu trong Mục 3 của `docs/phases/PHASE_4F_SPEC_AND_PROMPT.md`. Đánh dấu `[/]` khi bắt đầu sửa từng mục và `[x]` ngay sau khi sửa xong + chạy pass test của mục đó.
> 3. **Áp dụng chính xác giải pháp và Code mẫu trong Mục 2 của `docs/phases/PHASE_4F_SPEC_AND_PROMPT.md` cho cả 11 hạng mục:**
>    - **`4F-01` (`src/world/character-builder.ts` — Thiết kế lại 10 Kiểu Tóc Nam/Nữ Thịnh Hành KHÔNG CHE MẮT + Plot Twist "Tóc Hoàng Cửu Bảo"):**
>      + **Quy tắc bất khả xâm phạm (Eye-Clearance Rule)**: Mắt nhân vật nằm ở `y = -3.5`. Toàn bộ đường mép dưới của mái tóc trước trán trong vùng `x ∈ [-10.5, +10.5]` **BẮT BUỘC phải nằm cao hơn `y = -7.5`** (tức từ `y = -15` đến `-7.5`) để lộ rõ 100% đôi mắt và hàng lông mày! Tuyệt đối không vẽ mái tóc phủ xuống vùng `y > -6.5` che mắt như Ảnh 1!
>      + Thiết kế **5 kiểu tóc Nam thịnh hành** (*Two-Block Comma Hair*, *Spiky Anime Gojo/Megumi*, *Curtain Middle-Part*, *Slicked-Back Pompadour*, và **Plot Twist Style 4: "Tóc Hoàng Cửu Bảo — Quả Đầu Lúa Đổ Miền Quê / Mào Gà Trống Choai Boy Phố"** với 2 bên mai fade gọn, chỏm tóc đỉnh đầu vuốt nhọn đổ vắt chéo sang 1 bên nhuộm 2 tông màu *"nửa lúa chín vàng `#FFE082` nửa củ khoai tím `#562B46`"* kèm đuôi gà vểnh sau gáy) và **5 kiểu tóc Nữ thịnh hành** (*Hime Cut mái cao*, *High Twin-Tails Anime*, *Korean Butterfly Waves*, *Double Odango Buns*, *Short Bob kẹp ngôi sao*).
>    - **`4F-02` (`src/world/character-builder.ts` — Xóa đường kẻ ngang thừa trên bụng áo nhân vật Nam):** Đặt `torso` (thân áo) ở `zIndex = 62` nằm **TRÊN** `pelvisWaistband` (`zIndex = 48`) và xóa mọi nét vẽ gấu áo/đai bụng thừa để thân áo nhân vật Nam liền mạch, không còn đường line ngang cắt qua bụng như Ảnh 1.
>    - **`4F-03` (`src/world/character-builder.ts` — Xóa khối block lòi ra ở 1 bên quần Nam & Sửa lỗi ống quần bên dài bên ngắn khi UFO hút):**
>      + Xóa sạch 100% hình vẽ `bottoms` cũ còn sót lại làm lòi 1 block chữ nhật ở hông quần Nam (Ảnh 1). Thu gọn `pelvisWaistband` nằm gọn trong khoảng `x ∈ [-7.2, +7.2]` dưới gấu áo.
>      + Đồng bộ 2 ống quần `leftPantSleeve` và `rightPantSleeve` bằng chung 1 hàm vẽ đối xứng tuyệt đối (cùng chiều dài, cùng màu, xóa vạch trang trí lệch 1 bên chân làm ống quần nhìn bên dài bên ngắn ở Ảnh 3 & Ảnh 4).
>    - **`4F-04` (`src/world/person-sprite.ts`, `src/ui/pose-gallery-modal.ts`, `src/ui/character-matrix-modal.ts` — Sửa động tác vùng vẫy DANG RỘNG 2 TAY RA 2 BÊN & Xóa khối vuông trắng lỗi trong Debug Modal):**
>      + Trong hệ tọa độ PixiJS (cánh tay vẽ từ vai `(0,0)` xuống `(0, +13)`): Để 2 tay dang rộng sang 2 bên ngoài thân, bắt buộc gán `leftArm.rotation = +1.85 + Math.sin(t * 15) * 0.45` (chĩa hẳn sang trái) và `rightArm.rotation = -1.85 - Math.sin(t * 15) * 0.45` (chĩa hẳn sang phải), đặt cả 2 tay ở `zIndex = 80`. Tuyệt đối không gán góc nhỏ ngược dấu làm 2 tay bắt chéo trước ngực như Ảnh 2!
>      + Trong các Modal Debug (`F3`, `F6`), ẩn hoàn toàn `flyingGarment` / placeholder trắng để không xuất hiện các hình vuông trắng to đùng đè lên nhân vật (Ảnh 2).
>    - **`4F-05` (`src/world/character-builder.ts`, `src/modes/ufo/gags.ts` — Sửa phần chân trắng bất thường của Nữ khi ghì váy & Đẩy quần/váy bị hút bay cao hẳn lên):**
>      + Xóa bỏ mảng màu trắng to đùng đang vẽ đè lên 2 chân nhân vật Nữ khi ghì váy (Ảnh 3)! Khi váy bị tốc hoặc bị hút, bên dưới chỉ hiển thị đôi chân da bình thường kèm quần bảo hộ nhỏ gọn màu hồng phấn `#FFC2D1` cao đúng `5px` sát hông.
>      + Cho quần dài và chân váy bị UFO hút (`flyingGarment`) bay vọt cao hẳn lên **`140px – 220px` phía trên đỉnh đầu nhân vật** (vào sát miệng phễu UFO và thu nhỏ dần), không để bay thấp chồng đè lên mặt/ngực nhân vật.
>    - **`4F-06` (`src/world/person-sprite.ts`, `src/modes/ufo/gags.ts`, `src/modes/ufo/index.ts` — Giữ nguyên trạng thái Nam bị lột quần mặc Quần Đùi Chấm Bi đến hết lượt bốc):**
>      + Khi nhân vật Nam bị UFO hút tuột quần dài ở Mức độ 2, bật cờ `this.isBottomsStripped = true` và hiển thị **Quần Đùi Chấm Bi (`polkaDotBoxers`: nền trắng kem `#FFF7F2` chấm bi hồng `#F72585`)** xuyên suốt cho đến khi **KẾT THÚC HOÀN TOÀN LƯỢT BỐC (`finally` của `ufoMode.run()`)**! Tuyệt đối không dùng timer ngắn tự mặc lại quần dài khi UFO vẫn đang hút!
>    - **`4F-07` (`src/modes/ufo/index.ts`, `src/world/person-sprite.ts` — [QUAN TRỌNG] Thiết lập chuẩn 2 Mức Độ Động Tác trong chế độ UFO, chấm dứt tình trạng nhân vật đứng im):**
>      + **Mức độ 1 (Khi UFO mới bay xuống & rọi đèn tìm kiếm — Pha A)**: Toàn bộ đám đông dưới đất **chỉ chạy hoảng loạn (`panicRun`)** qua lại trên phố, 2 tay dang rộng chữ V vẫy cao, quần và váy vẫn mặc nguyên trên người.
>      + **Mức độ 2 (Khi UFO BẮT ĐẦU BẬT TIA HÚT — Pha B & Pha C)**: Mọi người trong vùng tia hút đều **bị nhấc bổng lơ lửng khỏi mặt đất (`levitateY = -30px .. -55px` nhấp nhô phản trọng lực)**. Đúng lúc này quần dài (Nam) và váy (Nữ) mới bị hút bay vọt lên cao! Trong suốt Mức độ 2, **CẤM ĐỂ BẤT KỲ NHÂN VẬT NÀO ĐỨNG IM**: Nhân vật **NAM** (lộ quần đùi chấm bi) phải **vùng vẫy khua tay múa chân liên tục trên không (`ufoMaleFlail`: 2 tay dang rộng quạt mạnh, 2 chân đạp liên hồi)**; nhân vật **NỮ** phải **che quần/váy kèm lắc người và đạp chân rung rinh liên tục trên không (`ufoFemaleCover`)**!
>    - **`4F-08` (`src/modes/claw/index.ts` — Mode Máy Gắp Thú: Kéo dài thời gian mở Hố Đen Vũ Trụ & Thêm hiệu ứng Đĩa Bồi Tụ + Hạt Ánh Sáng Xoắn Ốc câu thời gian kịch tính):**
>      + Tăng thời gian mở Hố Đen Vũ Trụ từ `550ms` lên **`1250ms`** (câu thời gian vừa đẹp, kịch tính kiểu *One-Punch Man* & *Jujutsu Kaisen Hollow Purple*): Tia chớp nứt không gian (`300ms`) $\rightarrow$ Hố đen xoáy mở rộng kèm **Đĩa bồi tụ năng lượng kép**, **16 hạt sao hút xoắn ốc từ ngoài vào tâm hố đen** và **vòng sóng biến dạng trọng lực** (`950ms`) $\rightarrow$ Càng gắp phóng xuống bốc người treo lơ lửng (`1500ms`).
>    - **`4F-09` (`src/world/person-sprite.ts`, `src/world/scene.ts`, `src/modes/*` — Sửa lỗi hiện 2 lần bảng tên khi bị bốc ở tất cả các mode, chỉ giữ 1 ô TO HƠN):**
>      + Khi nhân vật bị bắt (`isCaptured = true`), **tắt hoàn toàn bảng tên nhỏ gốc `sprite.nameBubble.visible = false; sprite.nameBubble.renderable = false;`** (chặn mọi hàm trong `PersonSprite` / `CrowdManager` bật lại `nameBubble` khi `isCaptured === true`). Chỉ hiển thị **DUY NHẤT 1 ô tên TO (`WinnerNamePill`) trên `topmostWinnerNameHUD`**!
>    - **`4F-10` (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts` — Thiết kế lại Bệ Nâng của Mode Cụ Chó thành "Đệm Mây Kẹo Bông Hồng Có Cánh Thiên Thần Cute & Sao Băng" gọn sạch, không rối nét):**
>      + Xóa bỏ bệ hoa/vòng tròn nhiều nét chồng chéo gây rối mắt. Thay bằng **Đệm Mây Kẹo Bông Hồng Bầu Bĩnh (`FluffyPinkCloudMount`)** chỉ có **1 đường viền bao ngoài duy nhất** (bên trong tô màu hồng phấn `#FFE5EC` + má hồng `#FFB3C6`), hai bên gắn **Đôi Cánh Thiên Thần Nhỏ màu kem `#FFF7F2` vỗ nhịp nhàng** và 3 ngôi sao vàng `#FFE082` lấp lánh dưới đáy mây.
>    - **`4F-11` (`src/modes/tsunami/index.ts`, `src/modes/tsunami/bubble-actor.ts`, `src/world/scene.ts` — Mode Sóng Thần: Hiện Tên trên cùng đè lên trước quả bong bóng xuyên suốt từ lúc nổi bong bóng đến lúc vỡ bong bóng):**
>      + Ngay từ lúc quả bong bóng vừa tạo ra và bắt đầu nổi lên cùng nhân vật (`chosen`), gọi ngay `ctx.stage.showWinnerNamePill(victim)` trên `topmostWinnerNameHUD` (`zIndex = 9999999`, nằm **TRÊN CÙNG, đè lên phía trước mặt kính quả bong bóng**) và cập nhật tọa độ ở mọi frame từ lúc nổi bóng $\rightarrow$ dừng giữa màn hình $\rightarrow$ cho tới khi bóng vỡ tung!
> 4. **Nghiệm thu:** Chạy `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npx vitest run`, kiểm tra trực quan trên trình duyệt thật và cập nhật hoàn tất `[x]` trong `docs/handoff/PROGRESS_PHASE_4F.md`.

---

## 2. ĐẶC TẢ KỸ THUẬT & CODE MẪU CHI TIẾT CHO 11 HẠNG MỤC (PHASE 4.F)

### 2.1. HẠNG MỤC `4F-01`: Thiết Kế Lại 10 Kiểu Tóc Thịnh Hành Cho Nam & Nữ (Tuyệt Đối Không Che Mắt!) + Plot Twist "Tóc Hoàng Cửu Bảo" (`src/world/character-builder.ts`)

#### Nguyên nhân tại sao tóc ở Ảnh 1 (`d93b17fd.png`) che hết mắt:
- Trong `character-builder.ts`, đôi mắt nhân vật được vẽ tại `y = -3.5` (bán kính `2.2px`, tức chiếm từ `y = -5.7` đến `-1.3`).
- Ở bản trước, đường cong dưới của mái tóc (`frontHairGfx`, `zIndex = 74` nằm trên `head` `zIndex = 70`) đi từ `y = -6` võng xuống tận `y = -1..+2`! Vì vậy mảng màu tóc che lấp hoàn toàn cả 2 con mắt, nhìn như nhân vật đội mũ bảo hiểm sụp kín mặt!

#### Quy tắc Bất Khả Xâm Phạm khi vẽ Tóc Mái (`Eye-Clearance Rule`):
- Trong toàn bộ vùng ngang khuôn mặt `x ∈ [-10.5, +10.5]`, **mép dưới của mái tóc (`frontHairGfx`) BẮT BUỘC phải có tọa độ `y <= -7.5` (tức nằm từ `y = -15` đến `-7.5`, cao hơn mắt ít nhất `3px`)**!
- Chỉ có 2 lọn tóc mai mỏng ở sát rìa ngoài thái dương (`|x| >= 11.5`) mới được ôm xuống hai bên má (`y = -7..+3`).

#### Code mẫu hoàn chỉnh cho 10 Kiểu Tóc (5 Nam có Tóc Hoàng Cửu Bảo + 5 Nữ) trong `src/world/character-builder.ts`:

```typescript
// Trong src/world/character-builder.ts:
export function drawTrendyAnimeHair(
  backHairGfx: PIXI.Graphics,
  frontHairGfx: PIXI.Graphics,
  gender: Gender,
  styleIndex: number,
  hairColor: number
): void {
  backHairGfx.clear();
  frontHairGfx.clear();
  const strokeOpts = { color: 0x6B3A5B, width: 2.5, join: 'round' as const, cap: 'round' as const };
  const variant = ((styleIndex % 5) + 5) % 5; // 5 kiểu Nam + 5 kiểu Nữ

  // LƯU Ý TỌA ĐỘ MẶT:
  // Tâm đầu: (0, 0), Bán kính đầu: 14px (đỉnh sọ ở y = -14)
  // Mắt: y = -3.5 (từ y = -5.7 đến y = -1.3)
  // -> MỌI ĐƯỜNG MÁI TÓC Ở GIỮA MẶT (x từ -10 đến +10) PHẢI NẰM Ở y <= -8.0 ĐỂ LỘ 100% MẮT!

  if (gender === 'nam') {
    switch (variant) {
      case 0: {
        // Kiểu Nam 0: Korean Comma / Two-Block (Tóc rẽ ngôi 6/4 Hàn Quốc, mái cao trên mắt)
        frontHairGfx
          .moveTo(-14.5, -5)
          .bezierCurveTo(-16.5, -16, -9, -23, 0, -23)
          .bezierCurveTo(9, -23, 16.5, -16, 14.5, -5)
          // Mai phải mỏng ở rìa x = 12..14.5:
          .lineTo(12.5, -2)
          .lineTo(11.5, -8.5)
          // Đường mái uốn chữ C cao ở y = -8.5 .. -12 (LỘ RÕ 100% MẮT Ở y = -3.5!):
          .bezierCurveTo(7, -8, 4, -9.5, 2, -13)
          .bezierCurveTo(-1, -9.5, -6, -8, -11.5, -8.5)
          // Mai trái mỏng:
          .lineTo(-12.5, -2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nam 1: Spiky Anime Shonen (Kiểu Gojo / Megumi — Tóc tỉa nhọn phồng lên trên, trán thoáng)
        frontHairGfx
          .moveTo(-14.5, -6)
          .lineTo(-17, -14)
          .lineTo(-13, -15)
          .lineTo(-11, -24)
          .lineTo(-5, -19)
          .lineTo(0, -26)
          .lineTo(5, -19)
          .lineTo(11, -24)
          .lineTo(13, -15)
          .lineTo(17, -14)
          .lineTo(14.5, -6)
          // Đường chân tóc cao ở y = -8.5 .. -11 (Không bao giờ chạm vào mắt!):
          .lineTo(11.5, -9)
          .lineTo(6, -8)
          .lineTo(2, -10.5)
          .lineTo(-2, -8)
          .lineTo(-7, -10.5)
          .lineTo(-11.5, -9)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nam 2: Curtain Middle-Part (Tóc rẽ ngôi giữa lãng tử kiểu Levi, vén gọn sang 2 bên)
        frontHairGfx
          .moveTo(-15, -4)
          .bezierCurveTo(-17, -16, -9, -23, 0, -21.5)
          .bezierCurveTo(9, -23, 17, -16, 15, -4)
          .lineTo(12.5, -3)
          // Vén mái phải cao từ ngôi giữa (0, -14) sang thái dương (11.5, -8):
          .bezierCurveTo(10, -8, 5, -9.5, 0, -14)
          // Vén mái trái đối xứng từ (0, -14) sang (-11.5, -8):
          .bezierCurveTo(-5, -9.5, -10, -8, -12.5, -3)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Kiểu Nam 3: Slicked-Back Pompadour / Undercut (Tóc vuốt ngược lịch lãm lộ 100% trán)
        frontHairGfx
          .moveTo(-13.5, -6)
          .bezierCurveTo(-15.5, -19, -6, -25, 2, -24.5)
          .bezierCurveTo(11, -24, 16, -17, 13.5, -6)
          .lineTo(11.5, -8.5)
          // Đường chân tóc vòng cao trên trán (y = -11):
          .bezierCurveTo(6, -12, -6, -12, -11.5, -8.5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // KIỂU NAM 4 (PLOT TWIST HUYỀN THOẠI):
        // "TÓC HOÀNG CỬU BẢO — QUẢ ĐẦU LÚA ĐỔ MIỀN QUÊ / MÀO GÀ TRỐNG CHOAI BOY PHỐ"
        // Đặc trưng:
        // 1. Đuôi gà (Mullet / Rooster Tail) vểnh nhọn ra phía sau gáy ở backHairGfx
        // 2. Hai bên mai cạo fade gọn gàng
        // 3. Chỏm tóc trên đỉnh vuốt sáp AKUMA dựng cao rồi đổ vắt chéo sang bên phải như bông lúa trĩu hạt,
        //    nhuộm 2 tông màu: chân tóc Tím Khoai (#562B46) + ngọn tóc Vàng Lúa Chín (#FFE082) viền Hồng (#F72585)!
        backHairGfx
          // Đuôi gà Hoàng Cửu Bảo vểnh ra sau gáy bên dưới:
          .moveTo(6, 2)
          .quadraticCurveTo(19, 4, 22, 11)
          .quadraticCurveTo(14, 12, 8, 7)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Lớp chân tóc Undercut tím khoai (#562B46) cao trên trán (y = -10):
        frontHairGfx
          .moveTo(-12, -9)
          .bezierCurveTo(-12, -18, 8, -18, 12, -9)
          .bezierCurveTo(6, -11.5, -6, -11.5, -12, -9)
          .closePath()
          .fill({ color: 0x562B46 })
          .stroke(strokeOpts);

        // Ngọn tóc "Lúa Đổ Miền Quê" màu Vàng Lúa Chín (#FFE082) vổng cao rồi đổ vắt chéo sang bên phải:
        frontHairGfx
          .moveTo(-9, -12)
          .bezierCurveTo(-11, -25, -1, -30, 8, -26)
          // 3 mũi nhọn bông lúa đổ chéo sang phải (không che mắt!):
          .lineTo(20, -18)
          .lineTo(14, -15)
          .lineTo(19, -11)
          .bezierCurveTo(11, -9, 3, -10, -9, -12)
          .closePath()
          .fill({ color: 0xFFE082 })
          .stroke(strokeOpts);

        // Vệt highlight Hồng cánh sen (#F72585) đặc trưng boy phố trên ngọn lúa đổ:
        frontHairGfx
          .moveTo(-3, -21)
          .quadraticCurveTo(6, -23, 14, -17)
          .stroke({ color: 0xF72585, width: 2.4, cap: 'round' });
        break;
      }
    }
  } else {
    // 5 KIỂU TÓC NỮ ANIME THỊNH HÀNH (Mái cao y <= -8.0, lộ rõ 100% đôi mắt to tròn!)
    switch (variant) {
      case 0: {
        // Kiểu Nữ 0: Anime Hime Cut & High Bangs (Tóc Hime thẳng mượt, mái bằng cao trên mắt)
        backHairGfx
          .roundRect(-16.5, -14, 33, 28, 10)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-15.5, 5)
          .bezierCurveTo(-17.5, -12, -12, -23, 0, -23)
          .bezierCurveTo(12, -23, 17.5, -12, 15.5, 5)
          // Lọn mai Hime bên phải (chỉ nằm ở x = 12..15.5 ngoài rìa má):
          .lineTo(12, 5)
          .lineTo(11.5, -8.5)
          // Đường mái bằng cong nhẹ ở y = -8.5 .. -9.5 (CAO HƠN MẮT 5PX!):
          .bezierCurveTo(5, -8, -5, -8, -11.5, -8.5)
          // Lọn mai Hime bên trái (x = -12..-15.5):
          .lineTo(-12, 5)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 1: {
        // Kiểu Nữ 1: High Anime Twin-Tails (Tóc buộc 2 chùm cao vểnh năng động + nơ hồng)
        backHairGfx
          // Chùm tóc đuôi ngựa cao bên trái & bên phải:
          .moveTo(-13, -14)
          .bezierCurveTo(-26, -20, -28, -2, -20, 10)
          .bezierCurveTo(-15, 6, -14, -4, -13, -14)
          .moveTo(13, -14)
          .bezierCurveTo(26, -20, 28, -2, 20, 10)
          .bezierCurveTo(15, 6, 14, -4, 13, -14)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        // Hai chiếc nơ buộc tóc hồng cánh sen (#F72585):
        backHairGfx
          .circle(-14, -14, 3.8)
          .circle(14, -14, 3.8)
          .fill({ color: 0xF72585 })
          .stroke({ color: 0x6B3A5B, width: 2 });

        frontHairGfx
          .moveTo(-14.5, 1)
          .bezierCurveTo(-16.5, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 16.5, -14, 14.5, 1)
          .lineTo(12, 1)
          .lineTo(11.5, -8.5)
          // Mái rẽ ngôi giữa cao ở y = -8.5 .. -12:
          .quadraticCurveTo(5, -8, 0, -12)
          .quadraticCurveTo(-5, -8, -11.5, -8.5)
          .lineTo(-12, 1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 2: {
        // Kiểu Nữ 2: Korean Butterfly Long Wavy Hair (Tóc xoăn sóng bồng bềnh + mái bay vén cao)
        backHairGfx
          .moveTo(-16, -12)
          .bezierCurveTo(-22, -2, -21, 13, -13, 17)
          .bezierCurveTo(-5, 20, 5, 20, 13, 17)
          .bezierCurveTo(21, 13, 22, -2, 16, -12)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-15, 3)
          .bezierCurveTo(-17, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 17, -14, 15, 3)
          .lineTo(12, 2)
          .bezierCurveTo(11, -8, 6, -9.5, 0, -13)
          .bezierCurveTo(-6, -9.5, -11, -8, -12, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      case 3: {
        // Kiểu Nữ 3: Double Odango Space Buns (Tóc búi củ tỏi đôi Na Tra + ruy-băng vàng)
        backHairGfx
          .circle(-11, -22, 6.5)
          .circle(11, -22, 6.5)
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        backHairGfx
          .circle(-11, -17, 2.8)
          .circle(11, -17, 2.8)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0x6B3A5B, width: 1.8 });

        frontHairGfx
          .moveTo(-14.5, 2)
          .bezierCurveTo(-16.5, -14, -10, -22, 0, -22)
          .bezierCurveTo(10, -22, 16.5, -14, 14.5, 2)
          .lineTo(12, 2)
          .lineTo(11.5, -8.5)
          .bezierCurveTo(5, -8, -5, -8, -11.5, -8.5)
          .lineTo(-12, 2)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);
        break;
      }
      default: {
        // Kiểu Nữ 4: Cute Short Bob With Star Hairpin (Tóc Bob ngắn vén tai cài kẹp ngôi sao vàng)
        backHairGfx
          .roundRect(-16, -13, 32, 21, 10)
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        frontHairGfx
          .moveTo(-14.5, 2)
          .bezierCurveTo(-16.5, -14, -10, -23, 0, -23)
          .bezierCurveTo(10, -23, 16.5, -14, 14.5, 2)
          .lineTo(12, 1)
          // Mái chéo vén cao từ (-4, -12) sang (11.5, -8.5) lộ trọn cả 2 mắt:
          .bezierCurveTo(8, -8.5, 1, -9, -4, -12.5)
          .bezierCurveTo(-7, -9, -10, -8.5, -11.5, -8.5)
          .lineTo(-12, 1)
          .closePath()
          .fill({ color: hairColor })
          .stroke(strokeOpts);

        // Kẹp tóc vàng bơ (#FFE082) viền hồng (#F72585) bên thái dương trái:
        frontHairGfx
          .circle(-10.5, -11, 2.8)
          .fill({ color: 0xFFE082 })
          .stroke({ color: 0xF72585, width: 1.8 });
        break;
      }
    }
  }

  // Vệt sáng bóng tóc (Anime Hair Highlight Arc) trên vòm đầu (y = -17):
  frontHairGfx
    .moveTo(-5.5, -16.5)
    .quadraticCurveTo(0, -19, 5.5, -16.5)
    .stroke({ color: 0xFFF7F2, width: 2, alpha: 0.65, cap: 'round' });
}
```

---

### 2.2. HẠNG MỤC `4F-02` & `4F-03`: Sửa Dứt Điểm Lỗi Áo Nhân Vật Nam Có Đường Ngang, Quần Nam Có Block Lòi Ra 1 Bên & Ống Quần Bên Dài Bên Ngắn (`src/world/character-builder.ts`)

#### Nguyên nhân từ Ảnh 1 (`d93b17fd.png`), Ảnh 3 (`83f5030c.png`) & Ảnh 4 (`22682839.png`):
1. **Đường line ngang trên bụng áo Nam (Ảnh 1)**: Do `pelvisWaistband` (cạp quần) hoặc `bottoms` cũ có `zIndex >= torso.zIndex`, nên đường viền trên của cạp quần vẽ đè ngang qua bụng chiếc áo `torso`, tạo thành 2 đường kẻ ngang song song!
2. **Block lòi ra ở 1 bên quần Nam (Ảnh 1)**: Do hình vẽ chiếc quần cũ trong `bottoms` (vốn bị lệch sang phải ở Phase trước) vẫn chưa được xóa đi khi thêm `pantSleeveGfx`, nên nó thò ra 1 cục vuông ở bên cạnh đùi!
3. **Ống quần Nam bên dài bên ngắn khi UFO đang hút (Ảnh 3 & Ảnh 4)**: Trong `character-builder.ts`, code vẽ thêm chi tiết sọc/túi/xắn gấu quần trên 1 chân hoặc vẽ chiều cao `pantSleeve` của `leftLeg` khác `rightLeg`.

#### Code sửa bắt buộc trong `src/world/character-builder.ts`:

```typescript
// 1. XÓA SẠCH 100% hình vẽ quần cũ trong container `bottoms` đối với nhân vật Nam!
// 2. Thứ tự Z-Index chuẩn giữa Thân Áo (torso), Cạp Quần (pelvisWaistband) và Hai Chân (leftLeg, rightLeg):
// - leftLeg, rightLeg: zIndex = 30 .. 38
// - pelvisWaistband (nối đũng quần giữa 2 đùi): zIndex = 48 (NẰM DƯỚI TORSO!)
// - polkaDotBoxers (quần đùi chấm bi khi bị lột quần): zIndex = 50 (NẰM DƯỚI TORSO, TRÊN 2 CHÂN!)
// - torso (thân áo): zIndex = 62 (NẰM TRÊN CẠP QUẦN -> Che kín đường viền trên của cạp quần, xóa sạch line ngang bụng!)

// 3. Kích thước pelvisWaistband vừa khít giữa 2 đùi (-7.2 .. +7.2), TUYỆT ĐỐI KHÔNG LÒI BLOCK RA HÔNG:
pelvisWaistbandGfx
  .clear()
  .roundRect(-7.2, hipY - 4, 14.4, 7.5, 2.5)
  .fill({ color: bottomColor })
  .stroke({ color: 0x6B3A5B, width: 2.4 });
pelvisWaistbandGfx.zIndex = 48;

// 4. Hai ống quần (leftPantSleeve & rightPantSleeve) GIỐNG HỆT NHAU 100% ĐẾN TỪNG PIXEL:
export function drawSymmetricalPantSleeve(
  sleeveGfx: PIXI.Graphics,
  pantStyle: 'shorts' | 'pants',
  bottomColor: number
): void {
  sleeveGfx.clear();
  const h = pantStyle === 'pants' ? 11.5 : 7.0; // Cả 2 chân có cùng chiều dài h chính xác 100%!
  sleeveGfx
    .roundRect(-4.2, -1, 8.4, h, 2.2)
    .fill({ color: bottomColor })
    .stroke({ color: 0x6B3A5B, width: 2.4 });
  // TUYỆT ĐỐI KHÔNG vẽ thêm vạch ngang hay block lệch trên 1 ống chân!
}
```

---

### 2.3. HẠNG MỤC `4F-04`: Sửa Động Tác Vùng Vẫy Dang Rộng 2 Tay Ra 2 Bên (Ảnh 2 `78c655e2.png`) & Xóa Khối Vuông Trắng Lỗi Trong Debug Modal (`src/world/person-sprite.ts`, `src/ui/pose-gallery-modal.ts`, `src/ui/character-matrix-modal.ts`)

#### Nguyên nhân từ Ảnh 2 (`78c655e2.png`):
1. Trong PixiJS, mỗi cánh tay (`leftArm` ở `x = -9`, `rightArm` ở `x = +9`) được vẽ dọc từ khớp vai `(0, 0)` thẳng xuống dưới `(0, +13)`.
   - Khi `rotation = 0`, tay buông xuôi xuống dưới.
   - Nếu gán `leftArm.rotation = -0.5` và `rightArm.rotation = +0.5`, cả 2 tay sẽ **quay quặt vào trong bụng và bắt chéo trước ngực** như Ảnh 2!
   - Ngược lại, để **2 TAY DANG RỘNG SANG 2 BÊN SƯỜN / GIƠ CAO CHỮ V RA NGOÀI THÂN**:
     - **`leftArm` (vai trái `x = -9`)** phải xoay **DƯƠNG (`+1.65 rad` đến `+2.35 rad`, tức `95° – 135°`)** để chĩa sang bên TRÁI!
     - **`rightArm` (vai phải `x = +9`)** phải xoay **ÂM (`-1.65 rad` đến `-2.35 rad`, tức `-95° – -135°`)** để chĩa sang bên PHẢI!
2. Trong Ảnh 2 (Modal Debug), bên dưới các nhân vật đang hiện một hình vuông trắng bo góc khổng lồ (`roundRect` trắng viền mận) che lấp nửa dưới người — đó là graphic `flyingGarment` / `speechBox` / `testBox` bị bật mặc định khi khởi tạo rig trong modal.

#### Code sửa bắt buộc trong `src/world/person-sprite.ts` & Debug Modals:

```typescript
// Trong src/world/person-sprite.ts — Bảng góc xoay tay chuẩn (Cánh tay vẽ từ (0,0) xuống (0, +13)):
// QUY TẮC DẤU GÓC XOAY TAY:
// - DANG RA NGOÀI THÂN (Outward Spread): leftArm.rotation > 0 (+1.6 .. +2.4), rightArm.rotation < 0 (-1.6 .. -2.4)
// - KHÉP VÀO TRONG ĐÙI (Inward Cover):   leftArm.rotation < 0 (-0.38),        rightArm.rotation > 0 (+0.38)

// 1. Động tác Vùng Vẫy / Đập Nước / Bị Hút ('flail' | 'swim' | 'waterFlail' | 'ufoMaleFlail'):
// BẮT BUỘC DANG RỘNG 2 TAY RA 2 BÊN SƯỜN VÀ VẪY LÊN XUỐNG:
this.leftArm.zIndex = 80;
this.rightArm.zIndex = 80;
this.bodyContainer.sortChildren();

const wave = Math.sin(this.poseTime * 15 + this.phaseOffset) * 0.48;
this.leftArm.rotation = 1.95 + wave;   // Chĩa rộng sang bên TRÁI (~112 độ) và quạt lên xuống
this.rightArm.rotation = -1.95 - wave; // Chĩa rộng sang bên PHẢI (~-112 độ) và quạt lên xuống

// 2. Trong CharacterMatrixModal (F3) & PoseGalleryModal (F6):
// Đảm bảo tắt mọi đối tượng phụ trợ (như flyingGarment, debugHitbox, blank speech bubble) khi render preview!
```

---

### 2.4. HẠNG MỤC `4F-05` & `4F-06`: Sửa Phần Trắng Ở Chân Nhân Vật Nữ Khi Ghì Váy (Ảnh 3 `83f5030c.png`), Cho Quần/Váy Bị Hút Bay Cao Lên & Giữ Quần Đùi Chấm Bi Của Nam Đến Hết Lượt Bốc (`src/world/character-builder.ts`, `src/modes/ufo/gags.ts`, `src/modes/ufo/index.ts`)

#### Nguyên nhân từ Ảnh 3 (`83f5030c.png`):
1. Khi nhân vật Nữ vào trạng thái giữ váy (`holdSkirt`) hoặc bị tốc váy trong UFO, code đang vẽ một khối màu trắng kem (`underSkirt` / `petticoat`) dài xuống tận cổ chân, làm 2 chân nhân vật Nữ biến thành một mảng màu trắng dị thường!
2. Chiếc quần/váy bay ra (`flyingGarment`) đang bay quá thấp nên đè lên người nhân vật.
3. Nhân vật Nam bị tụt quần nhưng lại tự động mặc lại quần dài quá sớm ngay khi lượt bốc chưa kết thúc.

#### Code sửa bắt buộc:

```typescript
// 1. Trong src/world/character-builder.ts — XÓA BỎ mảng trắng dưới chân nhân vật Nữ!
// Khi nhân vật Nữ bị hút bay chân váy (isSkirtStripped = true), bên dưới chỉ vẽ chiếc quần đùi bảo hộ nhỏ gọn
// màu hồng phấn (#FFC2D1) cao đúng 5.5px ở sát hông (zIndex = 50, dưới torso z=62), lộ rõ 2 chân da bình thường:
femaleSafetyShortsGfx
  .clear()
  .roundRect(-7.2, hipY - 3, 14.4, 5.5, 2.2)
  .fill({ color: 0xFFC2D1 })
  .stroke({ color: 0x6B3A5B, width: 2.2 });

// 2. Đối với nhân vật Nam khi bị lột quần dài (isPantsStripped = true):
// Ẩn leftPantSleeve, rightPantSleeve, pelvisWaistband và bật Quần Đùi Chấm Bi (polkaDotBoxersGfx):
polkaDotBoxersGfx
  .clear()
  .roundRect(-7.8, hipY - 3, 15.6, 7.5, 2.5)
  .fill({ color: 0xFFF7F2 })
  .stroke({ color: 0x6B3A5B, width: 2.4 });
// 5 chấm bi hồng cánh sen (#F72585) nổi bật trên quần đùi:
for (const [dx, dy] of [[-4.5, -0.5], [0, -1], [4.5, -0.5], [-2.5, 2.2], [2.5, 2.2]]) {
  polkaDotBoxersGfx.circle(dx, hipY + dy, 1.35).fill({ color: 0xF72585 });
}

// 3. Khóa trạng thái mặc quần đùi chấm bi của Nam XUYÊN SUỐT ĐẾN KHI KẾT THÚC BỐC:
// Trong PersonSprite:
public stripOuterBottomsForRound(): void {
  this.isBottomsStripped = true; // Giữ true suốt cả lượt bốc, KHÔNG dùng setTimeout tự tắt!
  this.syncBottomsVisibility();
}

public restoreOuterBottomsAfterRound(): void {
  // CHỈ gọi hàm này trong khối `finally` khi kết thúc hoàn toàn lượt bốc!
  this.isBottomsStripped = false;
  this.syncBottomsVisibility();
}

// 4. Trong src/modes/ufo/gags.ts — Cho quần và váy bị hút bay CAO HẲN LÊN (140px - 230px trên đầu):
const highLiftY = 140 + progress * 90 + Math.sin(elapsed * 5 + idx) * 18;
flyingGarment.x = victim.x + (hatchX - victim.x) * 0.35 + Math.sin(elapsed * 7 + idx) * 16;
flyingGarment.y = Math.min(victim.y - 140, victim.y - highLiftY);
flyingGarment.scale.set(Math.max(0.45, 0.85 - progress * 0.35)); // Thu nhỏ nhẹ khi bay cao về phía đĩa bay
```

---

### 2.5. HẠNG MỤC `4F-07`: [QUAN TRỌNG] Thiết Lập Chuẩn 2 Mức Độ Động Tác Trong Chế Độ UFO — Mức Độ 2 Mọi Người Đều Bị Nhấc Bổng, Lột Quần/Váy & Cử Động Liên Tục (`src/modes/ufo/index.ts`, `src/world/person-sprite.ts`)

#### Kịch bản 2 Mức Độ bắt buộc thực thi chính xác 100%:

| Mức độ | Thời điểm trong `UfoMode.run()` | Trạng thái Vị trí & Quần áo | Động tác Tay & Chân (Cập nhật liên tục mỗi frame!) |
| :--- | :--- | :--- | :--- |
| **MỨC ĐỘ 1: UFO Hạ Xuống** | Khi UFO bay từ đỉnh màn hình xuống và rọi đèn dò tìm (**Pha A** — chưa bật tia hút phản trọng lực) | • Đám đông chạy dưới mặt đất (`levitateOffsetY = 0`).<br>• **Quần dài và váy VẪN MẶC NGUYÊN TRÊN NGƯỜI** (`isBottomsStripped = false`). | • **Chạy hoảng loạn (`panicRun`)**: Chạy nhanh qua lại (chạm biên tự quay đầu), 2 tay dang rộng chữ V lên cao (`±2.15 rad`) vẫy liên tục, 2 chân đung đưa chạy nhanh. |
| **MỨC ĐỘ 2: UFO Bắt Đầu Hút** | Ngay khi UFO mở cửa bụng và **BẬT TIA HÚT PHẢN TRỌNG LỰC** (**Pha B & Pha C**) | • **MỌI NGƯỜI đều bị nhấc bổng lơ lửng khỏi mặt đất** (`levitateOffsetY = -32px .. -58px` nhấp nhô trên không).<br>• **Đúng lúc này quần dài (Nam) và váy (Nữ) mới bị hút tuột hết lên cao**, Nam lộ quần đùi chấm bi đến hết lượt bốc! | • **TUYỆT ĐỐI KHÔNG AI ĐỨNG IM!**<br>• **Nhân vật NAM**: Chạy động tác **`ufoMaleFlail`** — 2 tay dang rộng sang 2 bên khua khoắng liên tục, 2 chân đạp múa loạn xạ giữa không trung!<br>• **Nhân vật NỮ**: Chạy động tác **`ufoFemaleCover`** — 2 tay khép che quần bảo hộ trước hông, thân người lắc lư và 2 chân đạp rung rinh liên tục giữa không trung! |

#### Code mẫu điều khiển Mức Độ 1 & Mức Độ 2 trong `src/modes/ufo/index.ts`:

```typescript
// TRONG MỨC ĐỘ 1 (Pha A — UFO bay xuống, chưa bật tia hút):
for (const sprite of ctx.stage.crowd.getAllAliveSprites()) {
  sprite.restoreOuterBottomsAfterRound(); // Quần váy vẫn mặc nguyên
  sprite.setLevitationOffset(0);          // Chạy trên mặt đất
  sprite.setPose('panic', { lock: false }); // Chạy hoảng loạn qua lại
}

// CHUYỂN SANG MỨC ĐỘ 2 (Pha B & Pha C — Ngay khi UFO bật tia hút TractorBeam):
for (let i = 0; i < allSprites.length; i++) {
  const sprite = allSprites[i];
  // 1. Lột quần dài (Nam -> lộ quần đùi chấm bi) và hút váy (Nữ) bay vọt lên cao 140-220px:
  sprite.stripOuterBottomsForRound();
  this.gagsManager.spawnHighFlyingGarment(sprite, ufoActor.hatchPoint());

  // 2. Đặt động tác liên tục theo giới tính (CẤM ĐỨNG IM!):
  if (sprite.person.gender === 'nu') {
    sprite.setPose('ufoFemaleCover', { lock: true }); // Nữ che quần + lắc người đạp chân liên tục
  } else {
    sprite.setPose('ufoMaleFlail', { lock: true });   // Nam khua tay múa chân vùng vẫy liên tục
  }
}

// Trong vòng lặp mỗi frame của Mức Độ 2 (Pha B & Pha C):
for (let i = 0; i < allSprites.length; i++) {
  const sprite = allSprites[i];
  if (!sprite.isCaptured) {
    // Mọi người xung quanh đều bị nhấc bổng lơ lửng trên không (-32px .. -56px) và nhấp nhô:
    const hoverLift = -36 - (i % 3) * 7 + Math.sin(elapsed * 6.5 + i) * 9;
    sprite.setLevitationOffset(hoverLift);
    sprite.updateDynamicPoseAnimation(dt); // Bắt buộc gọi mỗi frame để khua tay múa chân / che váy liên tục!
  }
}
```

---

### 2.6. HẠNG MỤC `4F-08`: Mode Máy Gắp Thú (`claw`) — Kéo Dài Thời Gian Mở Hố Đen Vũ Trụ & Thêm Hiệu Ứng Đĩa Bồi Tụ + Hạt Sao Xoắn Ốc Kiểu Anime (`src/modes/claw/index.ts`)

#### Ý tưởng Anime nâng cấp (Tham khảo [Hyperspace Gate — One-Punch Man](https://www.google.com/search?q=https%3A%2F%2Fonepunchman.fandom.com%2Fwiki%2FHyperspace) & [Hollow Technique: Purple — Jujutsu Kaisen](https://www.google.com/search?q=https%3A%2F%2Fjujutsu-kaisen.fandom.com%2Fwiki%2FHollow_Technique%3A_Purple)):
- Tăng thời gian mở Hố Đen Vũ Trụ lên **`1250ms`** (câu thời gian vừa đủ hồi hộp trước khi cắp phóng xuống):
  1. **Giai đoạn 1 (`0ms -> 320ms` — Tia Chớp Rạn Nứt Không-Thời Gian)**: Trên đầu các nhân vật xuất hiện vết nứt không gian zíc-zắc màu hồng cánh sen `#F72585` và xanh bạc hà `#98E4D6` kèm các vòng gợn sóng chấn động.
  2. **Giai đoạn 2 (`320ms -> 1250ms` — Hố Đen Vũ Trụ Xoáy Mở Rộng & Hút Bụi Sao Xoắn Ốc)**:
     - Hố đen mở to dần với **Đĩa Bồi Tụ (Accretion Disk)** elip nghiêng phát sáng vàng `#FFE082` + hồng `#F72585`.
     - **16 Hạt Bụi Sao & Mảnh Không Gian (`Inward Spiraling Singularity Particles`)** từ bán kính `110px` bên ngoài bị lực hấp dẫn của hố đen hút xoắn ốc lao vút vào tâm lỗ đen!
     - Các nhân vật đứng dưới đất bị lực hấp dẫn của hố đen làm rung nhẹ trước khi chiếc Càng Gắp Năng Lượng bất ngờ phóng vọt từ tâm hố đen xuống tóm gọn mục tiêu!

```typescript
// Trong src/modes/claw/index.ts — Vẽ Hố Đen Vũ Trụ kèm 16 hạt sao hút xoắn ốc vào tâm (1250ms):
private drawAnimeSingularityBlackHole(
  gfx: PIXI.Graphics,
  cx: number,
  cy: number,
  openProgress: number, // 0 -> 1 trong 1250ms
  elapsed: number,
  seed: number
): void {
  // Giai đoạn đầu (0 -> 0.25): Vết nứt tia sét không-thời gian
  if (openProgress < 0.25) {
    const crackLen = 75 * (openProgress / 0.25);
    gfx.moveTo(cx - crackLen, cy - 6)
      .lineTo(cx - crackLen * 0.3, cy + 7)
      .lineTo(cx + crackLen * 0.3, cy - 5)
      .lineTo(cx + crackLen, cy + 4)
      .stroke({ color: 0xF72585, width: 4, cap: 'round' });
    return;
  }

  const scale = Math.min(1, (openProgress - 0.2) / 0.65);
  const rx = 68 * scale;
  const ry = 25 * scale;

  // 1. Vòng sóng biến dạng trọng lực (Gravitational Lensing Ripple) lan ra ngoài:
  const rippleP = (elapsed * 1.8 + seed) % 1;
  gfx.ellipse(cx, cy, rx * (1.1 + rippleP * 0.6), ry * (1.1 + rippleP * 0.6))
    .stroke({ color: 0x98E4D6, width: 2.5 * (1 - rippleP), alpha: 0.75 * (1 - rippleP) });

  // 2. Đĩa Bồi Tụ Vũ Trụ (Accretion Disk) & Lõi Hố Đen (#562B46):
  gfx.ellipse(cx, cy, rx * 1.25, ry * 1.3)
    .fill({ color: 0xF72585, alpha: 0.32 })
    .stroke({ color: 0xFFE082, width: 3, alpha: 0.9 });
  gfx.ellipse(cx, cy, rx, ry)
    .fill({ color: 0x562B46 })
    .stroke({ color: 0x6B3A5B, width: 3.5 });

  // 3. 16 Hạt Bụi Sao Vũ Trụ bị hút xoắn ốc từ ngoài vào tâm Hố Đen (Inward Spiral):
  for (let k = 0; k < 16; k++) {
    const cycle = ((elapsed * 1.6 + k / 16 + seed * 0.1) % 1);
    const distFactor = 1.45 * (1 - cycle); // Thu hẹp từ 1.45x bán kính vào tâm 0
    const angle = elapsed * 6 + k * ((Math.PI * 2) / 16) + (1 - distFactor) * 3.5;
    const px = cx + Math.cos(angle) * rx * distFactor;
    const py = cy + Math.sin(angle) * ry * distFactor;
    const r = Math.max(1.5, 4.2 * distFactor);
    gfx.circle(px, py, r)
      .fill({ color: k % 2 === 0 ? 0xFFE082 : 0x98E4D6, alpha: Math.min(1, cycle * 3) });
  }
}
```

---

### 2.7. HẠNG MỤC `4F-09` & `4F-11`: Sửa Lỗi Hiện 2 Lần Tên Khi Bị Bốc (Ảnh 5 `c3406c9c.png` — Chỉ Giữ 1 Ô To Hơn) & Sóng Thần Hiện Tên Trên Cùng Đè Lên Trước Bong Bóng Từ Lúc Nổi Đến Lúc Vỡ (`src/world/person-sprite.ts`, `src/world/scene.ts`, `src/modes/tsunami/index.ts`)

#### Nguyên nhân từ Ảnh 5 (`c3406c9c.png`):
- Trong Ảnh 5, trên đầu `Bảo Ngọc` và `Gia Bảo` hiện cùng lúc **2 ô tên**: 1 ô nhỏ hơn có mũi nhọn ở dưới (`personSprite.nameBubble`) và 1 ô to hình viên thuốc ở trên (`WinnerNamePill` của `topmostWinnerNameHUD`).
- Lý do: Khi gọi `revealAsCapturedWinner()`, hoặc `personSprite.nameBubble` chưa bị ẩn, hoặc trong `CrowdManager.update()` / `PersonSprite.update()` có dòng code tự động bật lại `this.nameBubble.visible = true` mỗi frame!
- Còn ở **Mode Sóng Thần (`tsunami`)**: Lúc nhân vật đang nằm trong quả bong bóng nổi lên, code chưa gọi `ctx.stage.showWinnerNamePill(victim)` trên `topmostWinnerNameHUD` (mà vẫn để `victim.nameBubble` nằm bên trong `BubbleActor` dưới lớp kính bong bóng mờ), khiến tên bị chìm dưới lớp bong bóng!

#### Code sửa bắt buộc trong `src/world/person-sprite.ts` và `src/modes/tsunami/index.ts`:

```typescript
// 1. Trong src/world/person-sprite.ts — CHẶN TUYỆT ĐỐI VIỆC HIỆN 2 Ô TÊN CÙNG LÚC:
public markCapturedByMode(captured: boolean): void {
  this.isCaptured = captured;
  this.isControlledByMode = captured;
  if (captured) {
    this.vx = 0;
    this.vy = 0;
    // BẮT BUỘC TẮT NGAY LẬP TỨC Ô TÊN NHỎ GỐC (nameBubble) VÀ BONG BÓNG THOẠI:
    this.nameBubble.visible = false;
    this.nameBubble.renderable = false;
    this.nameBubble.alpha = 0;
    this.clearSpeechBubble?.();
  } else {
    this.nameBubble.renderable = true;
    this.nameBubble.visible = true;
    this.nameBubble.alpha = 1;
  }
}

public revealAsCapturedWinner(): void {
  this.markCapturedByMode(true);
  // Đảm bảo ô tên nhỏ gốc tắt 100%:
  this.nameBubble.visible = false;
  this.nameBubble.renderable = false;
  // CHỈ BẬT DUY NHẤT 1 Ô TÊN TO HƠN (WinnerNamePill) TRÊN topmostWinnerNameHUD:
  this.scene?.showWinnerNamePill(this);
}

// Trong PersonSprite.update(dt) và CrowdManager:
// Thêm chốt chặn ở đầu mọi hàm cập nhật nameBubble:
if (this.isCaptured) {
  this.nameBubble.visible = false;
  this.nameBubble.renderable = false;
}
```

```typescript
// 2. Trong src/modes/tsunami/index.ts — Hiện tên trên cùng (topmostWinnerNameHUD) NGAY TỪ LÚC BONG BÓNG NỔI LÊN:
// Ngay khi tạo BubbleActor bọc lấy từng nhân vật chosen[i] (bắt đầu pha nổi bong bóng):
for (const item of capturedBubbles) {
  item.victim.revealAsCapturedWinner(); // Tắt ô tên nhỏ, bật ngay WinnerNamePill trên topmostWinnerNameHUD (zIndex = 9999999)
}

// Trong suốt pha bong bóng nổi từ dưới nước lên + pha lơ lửng + pha phình căng + pha nổ bóng:
// Ở MỌI FRAME đều gọi:
for (const item of capturedBubbles) {
  // Đảm bảo tên to rõ nằm ở layer trên cùng (trước cả mặt kính quả bong bóng!), đi theo nhân vật từ lúc nổi đến lúc vỡ:
  ctx.stage.showWinnerNamePill(item.victim);
  ctx.stage.syncWinnerNamePillPosition(item.victim);
}
```

---

### 2.8. HẠNG MỤC `4F-10`: Thiết Kế Lại Bệ Nâng Của Mode Cụ Chó (`aura-dog`) — "Đệm Mây Kẹo Bông Hồng Có Cánh Thiên Thần Cute" (Gọn Sạch, Không Chồng Nét Rối Mắt) (`src/modes/aura-dog/aura-dog-actor.ts`, `src/modes/aura-dog/index.ts`)

#### Nguyên nhân tại sao bệ nâng cũ bị rối và xấu:
- Bệ nâng trước đó vẽ nhiều vòng elip đồng tâm, 8 chấm tròn và các đường thẳng cắt chồng lên nhau dưới chân nhân vật làm các nét viền `#6B3A5B` đè chằng chịt.

#### Thiết kế Anime Mới: **"Đệm Mây Kẹo Bông Hồng Có Cánh Nhỏ (`FluffyPinkAngelCloudMount`)"** (Cảm hứng từ [Flying Nimbus / Cân Đẩu Vân](https://www.google.com/search?q=https%3A%2F%2Fdragonball.fandom.com%2Fwiki%2FFlying_Nimbus) & [Kirby's Warp Star](https://www.google.com/search?q=https%3A%2F%2Fkirby.fandom.com%2Fwiki%2FWarp_Star)):
- Nhân vật bị bắt được nâng lên cưỡi trên một **Đám Mây Kẹo Bông Bầu Bĩnh màu hồng phấn `#FFE5EC` có 2 má hồng `#FFB3C6`**:
  - **Chỉ có DUY NHẤT 1 đường viền bao ngoài (`silhouette contour`)** ôm quanh đám mây — **bên trong hoàn toàn trong trẻo, không có bất kỳ nét gạch chồng chéo nào!**
  - Hai bên hông đám mây có **2 chiếc Cánh Thiên Thần Nhỏ Xinh màu trắng kem `#FFF7F2`** vỗ nhẹ nhịp nhàng (`Math.sin(elapsed * 8 + idx) * 0.22 rad`).
  - Phía dưới đáy đám mây thả rơi 3 hạt sao nhỏ màu vàng bơ `#FFE082` lấp lánh.

```typescript
// Trong src/modes/aura-dog/index.ts — Hàm vẽ Đệm Mây Kẹo Bông Hồng Có Cánh Nhỏ Cute (Không chồng nét!):
export function drawCutePinkAngelCloudMount(
  gfx: PIXI.Graphics,
  x: number,
  footY: number,
  elapsed: number,
  idx: number
): void {
  const bob = Math.sin(elapsed * 5 + idx) * 3;
  const cy = footY + 6 + bob;
  const wingFlap = Math.sin(elapsed * 9 + idx) * 5;

  // 1. Vầng sáng hồng đào dịu nhẹ phía dưới đám mây (không viền):
  gfx.ellipse(x, cy + 5, 36, 12)
    .fill({ color: 0xFF8FAB, alpha: 0.28 });

  // 2. Đôi Cánh Thiên Thần Nhỏ (Mini Chibi Angel Wings) vỗ nhẹ ở 2 bên đám mây:
  for (const side of [-1, 1]) {
    gfx.moveTo(x + side * 22, cy - 2)
      .quadraticCurveTo(x + side * 38, cy - 14 - wingFlap, x + side * 34, cy + 2 - wingFlap * 0.5)
      .quadraticCurveTo(x + side * 28, cy + 8, x + side * 20, cy + 4)
      .closePath()
      .fill({ color: 0xFFF7F2 })
      .stroke({ color: 0x6B3A5B, width: 2.2, join: 'round' });
  }

  // 3. Thân Đám Mây Kẹo Bông Hồng Bầu Bĩnh — VẼ BẰNG 1 ĐƯỜNG BAO DUY NHẤT (0 nét chồng chéo bên trong!):
  gfx.moveTo(x - 26, cy + 6)
    .bezierCurveTo(x - 32, cy - 2, x - 22, cy - 11, x - 12, cy - 8)
    .bezierCurveTo(x - 6, cy - 16, x + 6, cy - 16, x + 12, cy - 8)
    .bezierCurveTo(x + 22, cy - 11, x + 32, cy - 2, x + 26, cy + 6)
    .bezierCurveTo(x + 14, cy + 12, x - 14, cy + 12, x - 26, cy + 6)
    .closePath()
    .fill({ color: 0xFFE5EC })
    .stroke({ color: 0x6B3A5B, width: 2.6, join: 'round', cap: 'round' });

  // 4. Hai chấm má hồng đào (#FF8FAB) đáng yêu trên mặt đám mây (không viền):
  gfx.ellipse(x - 11, cy + 1, 4.5, 2.5).fill({ color: 0xFF8FAB, alpha: 0.65 });
  gfx.ellipse(x + 11, cy + 1, 4.5, 2.5).fill({ color: 0xFF8FAB, alpha: 0.65 });

  // 5. Ba hạt sao vàng bơ (#FFE082) nhỏ lấp lánh dưới đáy mây:
  for (let s = -1; s <= 1; s++) {
    const sy = cy + 14 + ((elapsed * 22 + s * 7 + idx * 5) % 12);
    const sx = x + s * 14;
    gfx.circle(sx, sy, 2.4).fill({ color: 0xFFE082, alpha: 0.85 });
  }
}
```

---

## 3. BẢNG THEO DÕI TIẾN ĐỘ BẮT BUỘC (`docs/handoff/PROGRESS_PHASE_4F.md`)

Agent phải khởi tạo file `docs/handoff/PROGRESS_PHASE_4F.md` và cập nhật trạng thái (`[ ]` $\rightarrow$ `[/]` $\rightarrow$ `[x]`) theo thời gian thực:

```markdown
# THEO DÕI TIẾN ĐỘ PHASE 4.F — "AI BỊ HÚT?"

*Đường dẫn chuẩn: `docs/handoff/PROGRESS_PHASE_4F.md` | Đặc tả gốc: `docs/phases/PHASE_4F_SPEC_AND_PROMPT.md`*

| Mã | Hạng mục công việc | Skill áp dụng | Trạng thái | File tác động | Kiểm thử nghiệm thu |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **4F-01** | Thiết kế lại 10 kiểu tóc thịnh hành cho Nam & Nữ (mái cao `y <= -8.0` tuyệt đối không che mắt) + Plot Twist **Tóc Hoàng Cửu Bảo** (quả đầu lúa đổ miền quê + đuôi gà) | `design-taste-frontend`, `impeccable` | [ ] | `character-builder.ts` | 100% nhân vật lộ rõ 2 mắt; có kiểu tóc Hoàng Cửu Bảo cực chất |
| **4F-02** | Xóa đường kẻ ngang (`line ngang`) trên bụng áo nhân vật Nam (đặt `torso` ở `zIndex = 62` nằm trên `pelvisWaistband` `zIndex = 48`) | `impeccable` | [ ] | `character-builder.ts` | Thân áo nhân vật Nam liền mạch, 0 có đường kẻ ngang bụng |
| **4F-03** | Xóa block thừa lòi ra ở 1 bên quần Nam (xóa `bottoms` cũ, thu gọn `pelvisWaistband`) & đồng bộ 2 ống quần dài/ngắn bằng nhau 100% | `impeccable`, `animate` | [ ] | `character-builder.ts` | Quần Nam gọn đẹp, 2 ống quần bằng nhau chuẩn xác |
| **4F-04** | Sửa động tác vùng vẫy dang rộng 2 tay ra 2 bên (`leftArm = +1.95 rad`, `rightArm = -1.95 rad`) & xóa các khối vuông trắng lỗi trong Debug Modal (`F3`, `F6`) | `animate`, `review-animations` | [ ] | `person-sprite.ts`, `pose-gallery-modal.ts`, `character-matrix-modal.ts` | Tay dang rộng ra ngoài, Debug Modal sạch đẹp 0 có ô trắng |
| **4F-05** | Xóa mảng trắng to đùng ở chân Nữ khi ghì váy (chỉ vẽ quần bảo hộ nhỏ `5.5px` sát hông) & đẩy quần/váy bị UFO hút bay cao `140px–230px` trên đầu | `impeccable`, `animate` | [ ] | `character-builder.ts`, `ufo/gags.ts` | Chân Nữ bình thường, quần/váy bay cao không đè lên người |
| **4F-06** | Giữ nguyên trạng thái nhân vật Nam bị lột quần mặc **Quần Đùi Chấm Bi (`polkaDotBoxers`)** xuyên suốt đến khi kết thúc hoàn toàn lượt bốc | `animate`, `review-animations` | [ ] | `person-sprite.ts`, `ufo/gags.ts`, `ufo/index.ts` | Nam mặc quần đùi chấm bi suốt lúc hút đến hết lượt |
| **4F-07** | Thiết lập chuẩn 2 Mức Độ Động Tác trong UFO: Mức 1 (UFO xuống) chỉ chạy hoảng loạn mặc nguyên đồ; Mức 2 (UFO hút) mọi người bị nhấc bổng, bay quần váy, Nam khua tay múa chân, Nữ che váy liên tục (0 ai đứng im) | `animate`, `improve-animations` | [ ] | `ufo/index.ts`, `person-sprite.ts` | Đúng 2 mức độ rõ rệt; Mức 2 100% người lơ lửng & cử động liên tục |
| **4F-08** | Mode Máy Gắp (`claw`): Tăng thời gian mở Hố Đen Vũ Trụ lên `1250ms` kèm hiệu ứng tia sét nứt không gian, Đĩa Bồi Tụ & 16 hạt sao hút xoắn ốc vào tâm | `design-taste-frontend`, `animate` | [ ] | `claw/index.ts` | Hố đen mở lâu hơn, hút hạt sao xoắn ốc cực cuốn hút |
| **4F-09** | Sửa lỗi hiện 2 lần bảng tên khi bị bốc ở tất cả các mode (tắt hẳn `nameBubble` nhỏ khi `isCaptured = true`, chỉ giữ duy nhất 1 ô `WinnerNamePill` to hơn) | `emil-design-eng`, `break-ui` | [ ] | `person-sprite.ts`, `scene.ts`, `crowd.ts`, `modes/*` | Khi bị bắt chỉ hiện đúng 1 ô tên to rõ duy nhất |
| **4F-10** | Thiết kế lại Bệ Nâng của Cụ Chó (`aura-dog`) thành **Đệm Mây Kẹo Bông Hồng Có Cánh Thiên Thần Cute** (1 đường bao duy nhất, 0 chồng nét rối mắt) | `design-taste-frontend`, `impeccable` | [ ] | `aura-dog/index.ts`, `aura-dog-actor.ts` | Bệ mây hồng có cánh cực cute, trong trẻo, không rối nét |
| **4F-11** | Mode Sóng Thần (`tsunami`): Hiển thị Tên trên `topmostWinnerNameHUD` (đè lên trước quả bong bóng) xuyên suốt từ lúc nổi bong bóng đến lúc vỡ bong bóng | `emil-design-eng`, `animate` | [ ] | `tsunami/index.ts`, `bubble-actor.ts`, `scene.ts` | Tên nổi rõ trên cùng trước mặt bong bóng từ lúc nổi tới lúc nổ |
```
