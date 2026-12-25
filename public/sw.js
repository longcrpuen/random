/* eslint-disable */
const CACHE_NAME = 'ai-bi-hut-__SW_BUILD_TOKEN__';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
];

// 1. Cài đặt Service Worker và kích hoạt ngay không chờ đóng tab
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('Lỗi khi nạp trước tài sản tĩnh vào cache:', err);
      });
    })
  );
  self.skipWaiting();
});

// Lắng nghe lệnh SKIP_WAITING từ client để cập nhật tức thì
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// 2. Kích hoạt và dọn dẹp các phiên bản cache cũ
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== CACHE_NAME) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Xử lý yêu cầu mạng (Hỗ trợ chạy offline an toàn & không chặn stream audio)
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // Bỏ qua các giao thức đặc biệt (blob:, data:, chrome-extension:)
  if (!req.url.startsWith('http')) return;

  const url = new URL(req.url);
  // Bỏ qua các request sang domain ngoài
  if (url.origin !== self.location.origin) return;

  // 4U-04: BẮT BUỘC BỎ QUA các file âm thanh (.m4a, .mp3, .wav, .ogg, .aac, .flac) và mọi request có Range header
  // để trình duyệt stream nhạc nền BGM mượt 100% không bao giờ gặp lỗi 206 Partial Content!
  if (
    req.headers.has('range') ||
    /\.(m4a|mp3|wav|ogg|aac|flac)$/i.test(url.pathname)
  ) {
    return;
  }

  // 4U-04: Chiến lược NETWORK-FIRST cho trang HTML chính (index.html / navigate / /):
  // Luôn lấy bản mới nhất khi đẩy code mới lên Netlify, chỉ dùng cache khi mất mạng (offline)!
  if (req.mode === 'navigate' || url.pathname === '/' || url.pathname.endsWith('.html')) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return networkRes;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('/index.html') || caches.match('/')))
    );
    return;
  }

  // Đối với assets tĩnh khác (JS, CSS, fonts, SVG, hình ảnh): Stale-While-Revalidate
  event.respondWith(
    caches.match(req).then((cachedResponse) => {
      const fetchPromise = fetch(req)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(req, responseToCache);
            }).catch(() => {});
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
