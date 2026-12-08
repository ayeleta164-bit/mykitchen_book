/* שומר את הספר בטלפון כדי שיעבוד גם בלי אינטרנט.
   כשמעדכנים קבצים — להעלות את מספר הגרסה כדי שכולם יקבלו את החדש. */
// כמה ספרים באותה כתובת github.io חולקים את הזיכרון בטלפון — לכן לכל ספר שם משלו
var APP = 'mykitchen';
var VERSION = APP + '-v37';
var FILES = [
  './', 'index.html', 'styles.css', 'app.js', 'data.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/cook-cover.webp',
  'fonts/amatic-sc-hebrew-700-normal.woff2', 'fonts/caveat-latin-400-normal.woff2', 'fonts/caveat-latin-600-normal.woff2',
  'fonts/assistant-hebrew-400-normal.woff2', 'fonts/assistant-hebrew-600-normal.woff2',
  'fonts/assistant-latin-400-normal.woff2', 'fonts/assistant-latin-600-normal.woff2'
];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k.indexOf(APP + '-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
// קודם מהרשת (כדי לקבל עדכונים), ואם אין אינטרנט — מהשמור בטלפון
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  // no-cache: תמיד לבדוק מול האתר אם יש גרסה חדשה, ולא להסתפק בעותק ישן של הדפדפן
  var req = new URL(e.request.url).origin === self.location.origin ? new Request(e.request, { cache: 'no-cache' }) : e.request;
  e.respondWith(fetch(req).then(function (res) {
    var copy = res.clone();
    caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match('index.html'); });
  }));
});
