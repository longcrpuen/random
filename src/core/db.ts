const DB_NAME = 'ai_bi_hut_avatars_db';
const DB_VERSION = 1;
const STORE_NAME = 'avatars';

// Bộ nhớ cache tạm thời trong RAM
const memoryCache = new Map<string, string>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

/**
 * Mở kết nối IndexedDB một cách an toàn (Cache singleton Promise<IDBDatabase> - AUDIT-21)
 */
function openDB(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => {
        const db = request.result;
        if (db) {
          db.onclose = () => {
            dbPromise = null;
          };
        }
        resolve(db);
      };
      request.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });
  return dbPromise;
}

/**
 * Xử lý ảnh: Resize về kích thước tối đa 160x160, kiểm tra kênh alpha trong suốt
 * và áp dụng hiệu ứng sticker viền trắng.
 */
export async function processAvatarImage(fileOrDataUrl: File | string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const maxDim = 256;
      let w = img.width;
      let h = img.height;

      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }

      // Tạo canvas với padding để thêm viền sticker trắng
      const padding = 8;
      const canvasW = w + padding * 2;
      const canvasH = h + padding * 2;

      const canvas = document.createElement('canvas');
      canvas.width = canvasW;
      canvas.height = canvasH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      if (!ctx) {
        resolve(img.src);
        return;
      }

      // Vẽ ảnh lên canvas tạm để kiểm tra độ trong suốt
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = w;
      tempCanvas.height = h;
      const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true });
      if (!tempCtx) {
        resolve(img.src);
        return;
      }

      tempCtx.drawImage(img, 0, 0, w, h);
      const imgData = tempCtx.getImageData(0, 0, w, h);
      const pixels = imgData.data;

      // Kiểm tra xem ảnh có nhiều điểm ảnh trong suốt (transparent) không
      let transparentCount = 0;
      const totalPixels = w * h;
      for (let i = 3; i < pixels.length; i += 4) {
        if ((pixels[i] ?? 255) < 200) {
          transparentCount++;
        }
      }
      const isTransparentPng = transparentCount / totalPixels > 0.05;

      if (isTransparentPng) {
        // 1. Ảnh PNG trong suốt: Thêm viền trắng sticker bao quanh hình thể
        // AUDIT-41: Bỏ shadowBlur = 4 thừa trước vòng lặp 29 lượt drawImage() vì ngay sau đó bị source-in tô trắng đè lên
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Vẽ lớp viền trắng dày bằng cách dịch chuyển 8 hướng
        const strokeWidth = 3;
        for (let dx = -strokeWidth; dx <= strokeWidth; dx++) {
          for (let dy = -strokeWidth; dy <= strokeWidth; dy++) {
            if (dx * dx + dy * dy <= strokeWidth * strokeWidth) {
              ctx.drawImage(tempCanvas, padding + dx, padding + dy, w, h);
            }
          }
        }
        // Phủ màu trắng lên lớp viền
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Vẽ ảnh gốc lên chính giữa
        ctx.globalCompositeOperation = 'source-over';
        ctx.shadowColor = 'transparent';
        ctx.drawImage(tempCanvas, padding, padding, w, h);
      } else {
        // 2. Ảnh chữ nhật / vuông tự nhiên: Bo góc nhẹ, viền sticker trắng sang trọng, KHÔNG cắt thành hình tròn nhỏ!
        const cornerR = Math.min(14, Math.max(6, Math.round(Math.min(w, h) * 0.08)));

        ctx.shadowColor = 'rgba(107, 58, 91, 0.22)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 3;

        // Viền trắng ngoài
        ctx.beginPath();
        if (typeof (ctx as any).roundRect === 'function') {
          (ctx as any).roundRect(padding - 2, padding - 2, w + 4, h + 4, cornerR + 2);
        } else {
          ctx.rect(padding - 2, padding - 2, w + 4, h + 4);
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        // Cắt bo góc nhẹ cho ảnh
        ctx.shadowColor = 'transparent';
        ctx.save();
        ctx.beginPath();
        if (typeof (ctx as any).roundRect === 'function') {
          (ctx as any).roundRect(padding, padding, w, h, cornerR);
        } else {
          ctx.rect(padding, padding, w, h);
        }
        ctx.clip();
        ctx.drawImage(tempCanvas, padding, padding, w, h);
        ctx.restore();

        // Nét viền mận thanh lịch ôm sát mép ảnh
        ctx.beginPath();
        if (typeof (ctx as any).roundRect === 'function') {
          (ctx as any).roundRect(padding, padding, w, h, cornerR);
        } else {
          ctx.rect(padding, padding, w, h);
        }
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#6B3A5B';
        ctx.stroke();
      }

      const finalDataUrl = canvas.toDataURL('image/png', 0.92);
      resolve(finalDataUrl);
    };

    img.onerror = () => reject(new Error('Không thể nạp tệp ảnh'));

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

/**
 * Lưu ảnh avatar vào IndexedDB và bộ nhớ đệm
 */
export async function saveAvatar(personId: string, dataUrl: string): Promise<string> {
  memoryCache.set(personId, dataUrl);
  const db = await openDB();
  if (db) {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put({ id: personId, dataUrl, updatedAt: Date.now() });
    } catch (e) {
      console.warn('Lỗi khi ghi avatar vào IndexedDB:', e);
    }
  }
  return dataUrl;
}

/**
 * Lấy ảnh avatar từ RAM hoặc IndexedDB
 */
export async function getAvatar(personId: string): Promise<string | null> {
  if (memoryCache.has(personId)) {
    return memoryCache.get(personId) || null;
  }

  const db = await openDB();
  if (!db) {
    return null;
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(personId);
      req.onsuccess = () => {
        const val = req.result?.dataUrl || null;
        if (val) {
          memoryCache.set(personId, val);
        }
        resolve(val);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

/**
 * Xóa avatar của người chơi
 */
export async function deleteAvatar(personId: string): Promise<void> {
  memoryCache.delete(personId);
  const db = await openDB();
  if (db) {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(personId);
    } catch (e) {
      console.warn('Lỗi khi xóa avatar từ IndexedDB:', e);
    }
  }
}

/**
 * 4K-06: Đọc và xử lý ảnh tải lên thành ảnh Full-Bleed tràn viền
 */
export async function processUploadedAvatarToFullBleedDataUrl(fileOrDataUrl: File | string): Promise<string> {
  return processAvatarImage(fileOrDataUrl);
}
