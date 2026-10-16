# Trạng Thái Khôi Phục & Bàn Giao Dự Án (Phase 3g — Hoàn Tất Toàn Bộ Mốc 1 - 5)

## 1. Trạng Thái Hiện Tại
- **Nhánh:** `implement_phase_3g`
- **Tình trạng:** **HOÀN TẤT 100% CẢ 5 MỐC CỦA PHASE 3G**:
  - **Mốc 1 (Ổn định):** Hợp đồng vòng đời intro/action/outro/result; chốt chặn watchdog 8s + trần cứng x3; xử lý contextlost/restored & kiểm tra sức khỏe cảnh; cơ chế locomotion hysteresis khử đi lùi; sửa buồng lái UFO và thêm Bò phi công (`buildCowPilot`).
  - **Mốc 2 (Lỗi hình ảnh):** Chuẩn hóa nét nhân vật StyleKit `[1.5, 3.0]`; sửa khối trụ Tòa A2 khử triệt để đường chéo; Stanford Phố Vọng xuống vỉa hè cùng cao độ với người đi bộ; xe buýt chạy đúng tầng lòng đường theo manifest 5 tầng; chữ mờ được khắc phục bằng DPR x scale.
  - **Mốc 3 (Tính năng & Nền):** Vòng quay slot machine chọn kiểu bốc cho chế độ "Bất ngờ" (1.5-2.5s, âm thanh tick-tick); nền tone hồng đào-phấn ấm áp 20/10 với mặt trời hoạt hình chuyển động; nhiều cây anh đào tán hồng vỉa hè/tiền cảnh và hạt sakura rơi lay theo gió; chim bồ câu mổ đất/bay lượn và đàn gà đặc trưng NEU.
  - **Mốc 4 (UI Kết Quả):** Bố cục liền lạc ở giữa sân khấu, phân cấp chữ rõ ràng (chip -> chân dung tròn viền hồng -> TÊN cực lớn font hiển thị mận đậm -> quip vừa cỡ -> nút Bốc tiếp rực rỡ); lưới thẻ N>1 tự chia cột đều nhau; họa tiết cute cánh hoa/trái tim/confetti tri ân 20/10; bảo toàn 100% tên với 3-tier guardrails.
  - **Mốc 5 (Hiệu năng 120 FPS):** Module `detectDisplayRefreshRate` đo tần số quét rAF và chuẩn hóa phần cứng; giải thích nguyên lý V-Sync trong báo cáo; bỏ trần FPS tự đặt (`maxFPS = 0`); tách logic 120Hz cố định khỏi render với bộ tích lũy thời gian; cài đặt Chất lượng đồ họa 5 mức (Tự động / Tối đa / Cao / Vừa / Thấp); ngủ actor ngoài màn hình (`sleep offscreen actors`); cache texture chữ bubble; typed arrays Float32Array cho hạt sakura; RenderGroup cho các lớp nền tĩnh; 100 lượt bốc liên tiếp zero-leak; tài liệu `docs/handoff/perf.md` hoàn chỉnh.

## 2. Việc Tiếp Theo
- Chạy toàn bộ các bước nghiệm thu cuối cùng (Step 54 trong `docs/phases/3g.md`):
  1. Type-check: `npx tsc --noEmit`
  2. Lint: `npm run lint`
  3. Test suite toàn diện: `npm test`
  4. Production build: `npm run build`
  5. Script verify toàn diện cuối cùng: `node scripts/verify-session.mjs`
  6. Tạo tài liệu `docs/handoff/FINAL_3G.md`
  7. Báo cáo kết thúc Phase 3g tối đa 10 dòng.
