const CACHE_NAME = 'dua-khang-phan-ngoclam-v7';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './logo-128.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Không cache các yêu cầu xác thực Google / Google Sheets API / Apps Script
  if (
    url.origin !== self.location.origin ||
    url.hostname.includes('google.com') ||
    url.hostname.includes('googleapis.com')
  ) {
    return;
  }

  // Chiến lược Cache-first + cập nhật nền cho file cùng origin (kể cả So_tay_A4.pdf khi đã tải 1 lần)
  event.respondWith(
    caches.match(req).then(cached => {
      const networkFetch = fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(req, copy));
        }
        return res;
      }).catch(() => cached);

      if (cached) return cached;
      return networkFetch.then(res => res || caches.match('./index.html'));
    })
  );
});
