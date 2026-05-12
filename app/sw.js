// ============================================================
// sw.js — Service Worker | สน.ปทุมวัน Patrol App
// Sprint 1: Cache shell only
// Sprint 2: Offline report queue (IndexedDB)
// ============================================================

const CACHE   = 'ptw-v1';
const SHELL   = [
  '/app/',
  '/app/index.html',
  '/app/manifest.json',
];

// ─── Install ─────────────────────────────────────────────────
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL))
  );
  self.skipWaiting();
});

// ─── Activate ────────────────────────────────────────────────
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// ─── Fetch — Shell first, network fallback ───────────────────
self.addEventListener('fetch', e => {
  // ไม่ cache Firebase / LINE / Nominatim requests
  const url = e.request.url;
  if (url.includes('firebasedatabase') ||
      url.includes('firebaseauth')     ||
      url.includes('googleapis')       ||
      url.includes('nominatim')        ||
      url.includes('script.google')    ||
      url.includes('line.me')) {
    return;
  }

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

// ─── Sprint 2 placeholder — Offline queue ────────────────────
// TODO: รับ message { type: 'QUEUE_REPORT', payload } จาก app
// บันทึกลง IndexedDB → sync เมื่อ online
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
