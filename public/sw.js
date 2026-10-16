/* eslint-disable */
const CACHE_NAME = 'ai-bi-hut-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
];

// 1. Cài đặt Service Worker và nạp trước tài sản cốt lõi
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
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. Xử lý yêu cầu mạng (Hỗ trợ chạy hoàn toàn offline)
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Bỏ qua các yêu cầu không phải GET hoặc chrome-extension
  if (request.method !== 'GET' || !request.url.startsWith('http')) {
    return;
  }

  // Đối với navigation (tải trang HTML chính): network-first với fallback sang cache
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((res) => res || caches.match('/')))
    );
    return;
  }

  // Đối với assets (JS, CSS, fonts, SVG): Stale-While-Revalidate hoặc Cache-First
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
