// הספר של ביבו עבר לכתובת חדשה. ה־service worker הישן מוחק את עצמו.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function () {
  caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf('vivokitchen-') === 0; }).map(function (x) { return caches.delete(x); })); });
  self.registration.unregister();
});
