import type { PickResult } from '../core/types';

const MODE_META: Record<string, { icon: string; label: string }> = {
  ufo: { icon: '🛸', label: 'UFO Bắt Cóc' },
  claw: { icon: '🕹️', label: 'Máy Gắp Thú' },
  tsunami: { icon: '🌊', label: 'Sóng Thần' },
  pelican: { icon: '🦤', label: 'Bồ Nông' },
  'aura-dog': { icon: '🐕', label: 'Cụ Chó' },
  placeholder: { icon: '✨', label: 'Mặc Định' },
};

/**
 * Vẽ hình chữ nhật bo góc với nét vẽ và màu nền tùy chọn
 */
function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fillColor?: string,
  strokeColor?: string,
  lineWidth: number = 0,
  shadowOffset: number = 0
): void {
  ctx.save();

  // Vẽ bóng đổ cứng hoạt hình (Hard cartoon shadow)
  if (shadowOffset > 0) {
    ctx.beginPath();
    ctx.roundRect(x, y + shadowOffset, w, h, r);
    ctx.fillStyle = '#6B3A5B';
    ctx.fill();
  }

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fillColor) {
    ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (strokeColor && lineWidth > 0) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Tải ảnh từ URL dạng Promise
 */
function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/**
 * Xuất kết quả lượt bốc thành ảnh PNG hoạt hình độ nét cao để chia sẻ
 */
export async function exportResultToCanvas(result: PickResult): Promise<void> {
  if (typeof document === 'undefined') return;

  const width = 1080;
  // Chiều cao tự động điều chỉnh theo số lượng người trúng
  const count = result.chosen.length;
  const height = Math.max(760, 420 + Math.min(10, count) * 110);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Đảm bảo font chữ đã tải
  if ('fonts' in document) {
    try {
      await (document as unknown as { fonts?: { ready: Promise<unknown> } }).fonts?.ready;
    } catch {
      /* ignore font load error in offline mode */
    }
  }

  // 1. NỀN TOÀN CẢNH: Gradient kem nắng ấm (#FFF7F2 -> #FFE6DD)
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#FFF7F2');
  bgGrad.addColorStop(1, '#FFE6DD');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. KHUNG VIỀN NGOÀI HOẠT HÌNH
  drawRoundRect(ctx, 24, 24, width - 48, height - 48, 32, undefined, '#6B3A5B', 6);

  // Các đốm chấm sao trang trí góc
  ctx.fillStyle = '#FFE082';
  [-1, 1].forEach((dx) => {
    [-1, 1].forEach((dy) => {
      const cx = dx === 1 ? width - 56 : 56;
      const cy = dy === 1 ? height - 56 : 56;
      ctx.beginPath();
      ctx.arc(cx, cy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6B3A5B';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
  });

  // 3. TIÊU ĐỀ & HUY HIỆU VÒNG BỐC
  const meta = MODE_META[result.modeId] || { icon: '', label: result.modeName || 'Bốc Thăm' };

  // Pill badge chế độ
  const pillText = `${meta.icon ? meta.icon + ' ' : ''}${meta.label} · Vòng ${result.round}`;
  ctx.font = 'bold 22px Nunito, sans-serif';
  const pillMetrics = ctx.measureText(pillText);
  const pillW = pillMetrics.width + 48;
  const pillX = (width - pillW) / 2;
  drawRoundRect(ctx, pillX, 60, pillW, 44, 22, '#FF8FAB', '#6B3A5B', 3, 3);

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(pillText, width / 2, 82);

  // Tiêu đề chính
  ctx.font = '800 48px "Baloo 2", cursive, sans-serif';
  ctx.fillStyle = '#6B3A5B';
  ctx.fillText('AI BỊ HÚT? — KẾT QUẢ', width / 2, 142);

  // Phụ đề ngày giờ
  const dateStr = new Date(result.timestamp).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  ctx.font = '600 20px Nunito, sans-serif';
  ctx.fillStyle = '#9C6A8B';
  ctx.fillText(`Thời gian: ${dateStr} · Số người trúng: ${count}`, width / 2, 180);

  // 4. DANH SÁCH THẺ NẠN NHÂN (VICTIM CARDS)
  const cardW = width - 120;
  const cardH = 92;
  const startY = 220;
  const maxDisplay = Math.min(8, count);

  for (let i = 0; i < maxDisplay; i++) {
    const person = result.chosen[i];
    if (!person) continue;

    const cardY = startY + i * (cardH + 16);
    const cardX = 60;

    // Thẻ bo góc hồng nhạt có bóng cứng
    drawRoundRect(ctx, cardX, cardY, cardW, cardH, 20, '#FFF0EA', '#6B3A5B', 3, 4);

    // Ảnh đại diện avatar hoặc biểu tượng giới tính
    const avatarX = cardX + 20;
    const avatarY = cardY + 16;
    const avatarSize = 60;

    let img: HTMLImageElement | null = null;
    if (person.avatar) {
      img = await loadImage(person.avatar);
    }

    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(avatarX, avatarY, avatarSize, avatarSize, 14);
      ctx.clip();
      ctx.drawImage(img, avatarX, avatarY, avatarSize, avatarSize);
      ctx.restore();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#6B3A5B';
      ctx.strokeRect(avatarX, avatarY, avatarSize, avatarSize);
    } else {
      drawRoundRect(
        ctx,
        avatarX,
        avatarY,
        avatarSize,
        avatarSize,
        14,
        person.gender === 'nu' ? '#FF8FAB' : person.gender === 'nam' ? '#98E4D6' : '#FFE082',
        '#6B3A5B',
        2.5
      );
      ctx.font = 'bold 28px Nunito, sans-serif';
      ctx.fillStyle = '#6B3A5B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const icon = person.gender === 'nu' ? '♀' : person.gender === 'nam' ? '♂' : '★';
      ctx.fillText(icon, avatarX + avatarSize / 2, avatarY + avatarSize / 2);
    }

    // Tên người trúng
    const textStartX = avatarX + avatarSize + 22;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = '700 28px "Baloo 2", cursive, sans-serif';
    ctx.fillStyle = '#6B3A5B';
    ctx.fillText(person.name, textStartX, cardY + 16);

    // Giới tính tag
    const genderLabel = person.gender === 'nu' ? 'Nữ' : person.gender === 'nam' ? 'Nam' : 'Khác';
    ctx.font = '600 15px Nunito, sans-serif';
    ctx.fillStyle = '#9C6A8B';
    ctx.fillText(`(${genderLabel})`, textStartX + ctx.measureText(person.name).width + 12, cardY + 24);

    // Câu quip hài hước
    const quip = result.quips[person.id] || 'Đã bị bắt cóc mất tiêu!';
    ctx.font = 'italic 500 19px Nunito, sans-serif';
    ctx.fillStyle = '#562B46';
    ctx.fillText(`“${quip}”`, textStartX, cardY + 54);
  }

  // Nếu vượt quá 8 người, hiện dòng chữ thu gọn
  if (count > maxDisplay) {
    const extraY = startY + maxDisplay * (cardH + 16) + 12;
    ctx.font = 'bold 20px Nunito, sans-serif';
    ctx.fillStyle = '#9C6A8B';
    ctx.textAlign = 'center';
    ctx.fillText(`...và còn ${count - maxDisplay} người may mắn khác!`, width / 2, extraY);
  }

  // 5. CHÂN TRANG FOOTER
  ctx.font = '600 17px Nunito, sans-serif';
  ctx.fillStyle = '#6B3A5B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText('✨ Ai Bị Hút? · Web Bốc Người Hoạt Hình Cho Nhóm Bạn', width / 2, height - 42);

  // 6. XUẤT RA FILE HOẶC CHIA SẺ
  canvas.toBlob(async (blob) => {
    if (!blob) return;

    const fileName = `ai-bi-hut-vong-${result.round}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });

    // Hỗ trợ Web Share API trên điện thoại nếu khả dụng
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: `Ai Bị Hút? — Kết Quả Vòng ${result.round}`,
          text: `Xem danh sách người trúng giải trong vòng ${result.round}!`,
          files: [file],
        });
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.warn('Lỗi chia sẻ Web Share, chuyển sang tải file:', err);
        } else if (err instanceof Error && err.name === 'AbortError') {
          return; // Người dùng tự hủy share
        }
      }
    }

    // Tự động tải về máy
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }, 'image/png');
}
