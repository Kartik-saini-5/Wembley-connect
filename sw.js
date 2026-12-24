/* ============================================================
   WEMBLEY CONNECT — SERVICE WORKER (Minimal Pass-Through)
   Purpose: PWA installability criterion only.
   Full offline caching (diary, timetable, homework, notices)
   will be added in Phase 5/8.
   ============================================================ */

self.addEventListener('install', function() {
  // Activate immediately on next load; full precache in Phase 5.
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', function(event) {
  // Pass-through: browser performs its normal network request.
  // (A fetch handler is required for Chrome's install prompt.)
});