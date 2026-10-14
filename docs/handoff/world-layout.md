# Báo Cáo Handoff: Agent World Layout (Phase 3c)

## 1. Vùng sở hữu & Tệp thay đổi
- **Tệp thay đổi**:
  - `src/world/scene.ts`: Mở rộng mặt đất thành khu đi bộ sâu 55-60% màn hình, chia 2 phân khu vỉa hè (Promenade lát gạch hoa văn pastel) và đại lộ quảng trường (Boulevard rộng thênh thang), bố trí 10 đạo cụ theo 3 tầng chiều sâu.
  - `src/world/crowd.ts`: Tích hợp thuật toán Poisson-disk sampling thích ứng (`generatePoissonCrowdPoints`), cập nhật scale phối cảnh xa gần (0.74 đến 1.12), off-screen culling, và thuật toán chống chồng lấn bong bóng tên theo chiều sâu camera.
  - `src/world/person-sprite.ts`: Bổ sung cử động lang thang đa hướng (vertical drift) và đổi làn nhẹ khi wrap-around qua cạnh màn hình.
  - `test/world.test.ts`: Bổ sung bộ test kiểm tra Poisson-disk, độ sâu vỉa hè >500px trên 1080p, scale và off-screen culling.
- **Nhánh**: `agent/world-layout`

## 2. Các tính năng & Cải tiến chi tiết
1. **Mở rộng khu đi bộ sâu (55% - 60% chiều cao màn hình)**:
   - `plazaTopY = Math.max(180, Math.round(height * 0.40))`.
   - Vỉa hè đi bộ trước tiệm phố (Promenade) lát gạch đá màu kem nhạt hoa văn pastel với gờ đá mận `#6B3A5B`.
   - Đại lộ quảng trường đi bộ (Boulevard) mở rộng xuống tận sát đáy màn hình, có vạch hoa văn trang trí chỉ dẫn.

2. **Rải nhân vật bằng thuật toán Poisson-disk Sampling**:
   - `generatePoissonCrowdPoints`: Tạo tọa độ spawn với khoảng cách tối thiểu tự thích ứng theo mật độ (trọng số trục Y cao gấp 1.5 lần trục X để chống chồng lấn bubble tên).
   - Đảm bảo đám đông phân bổ tự nhiên, đông vui, đồng đều, không còn dải ngang hẹp hay những khoảng trống bất thường dù là 5 hay 80 người.

3. **Lang thang đa hướng & Chuyển làn (Wandering & Lane Shifting)**:
   - Nhân vật có độ trôi dạt nhẹ theo trục Y khi bước đi (`wander = sin(walkPhase * 0.45 + seed) * 5.5px`).
   - Khi đi hết biên màn hình và xuất hiện lại (wrap-around), nhân vật tự động dịch chuyển làn ngẫu nhiên.

4. **Tỉ lệ phối cảnh xa gần (Depth Scaling)**:
   - Nhân vật ở xa: `scale = 0.74`, độ mờ khí quyển `alpha = 0.88`.
   - Nhân vật ở gần: `scale = 1.12`, `alpha = 1.0`.
   - Scale và alpha cập nhật liên tục theo làn đi hiện tại.

5. **Chống chồng lấn NameBubble ưu tiên góc nhìn Camera**:
   - Bong bóng tên của người gần camera hơn (Y lớn hơn) được ưu tiên tuyệt đối giữ vị trí chuẩn.
   - Người đứng phía sau tự động so le độ cao (-20px, -38px) khi đứng sát nhau theo trục ngang.
   - Sắp xếp z-index của container bong bóng theo trục Y, đảm bảo tên người phía trước không bao giờ bị che lấp bởi người phía sau.

6. **Phân bổ đạo cụ 3 tầng chiều sâu & Y-sorting**:
   - Tầng xa: 2 cây xanh lớn, biển báo phố, thùng rác nhỏ.
   - Tầng giữa: 2 cột đèn đường, xe đạp dựng cạnh cột đèn.
   - Tầng cận cảnh: cột đèn lớn (scale 1.15), thùng rác lớn (scale 1.10), chú chó nhỏ lon ton dọc gờ dưới màn hình (scale 1.05, `isPet = true` luôn nằm dưới người).

7. **Tối ưu hiệu năng (Off-screen Culling)**:
   - Tự động ẩn `visible = false` với cả sprite và bong bóng tên khi vượt ra khỏi tầm nhìn màn hình ($x < -110$ hoặc $x > screenWidth + 110$).
   - Đảm bảo $\ge 55$ FPS mượt mà kể cả khi có 80 người chơi + 20 người qua đường.

## 3. Kết quả kiểm tra
- **Type-check & Lint**: `npm run lint` $\rightarrow$ 0 lỗi, 0 cảnh báo.
- **Unit test**: 15 test suites passed (91/91 tests pass).
