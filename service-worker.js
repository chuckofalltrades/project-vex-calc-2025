const CACHE_VERSION = 'mix-match-cache-v3';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/service-worker.js',
  '/vendor/bootstrap-5.3.8-dist/css/bootstrap.min.css',
  '/vendor/bootstrap-5.3.8-dist/js/bootstrap.bundle.min.js',
  '/vendor/bootstrap-icons-1.13.1/bootstrap-icons.min.css',
  '/vendor/bootstrap-icons-1.13.1/fonts/bootstrap-icons.woff2?e34853135f9e39acf64315236852cd5a',
  '/vendor/bootstrap-icons-1.13.1/fonts/bootstrap-icons.woff?e34853135f9e39acf64315236852cd5a',
  '/icons/web/icon-192.png',
  '/icons/web/icon-192-maskable.png',
  '/icons/web/icon-512.png',
  '/icons/web/icon-512-maskable.png',
  '/icons/web/apple-touch-icon.png',
  '/icons/web/favicon.ico',
  '/images/connected_pins.png',
  '/images/connected_beams.png',
  '/images/2_color_stacks.png',
  '/images/3_color_stacks.png',
  '/images/stacks_in_matching_goal_or_beam.png',
  '/images/stacks_placed_on_standoff_goal.png',
  '/images/cleared_starting_pins.png',
  '/images/robots_contacting_2_objects.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(cache => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).then(response => {
        const responseClone = response.clone();
        caches.open(CACHE_VERSION).then(cache => cache.put(event.request, responseClone));
        return response;
      }).catch(() => caches.match('/index.html'))
    )
  );
});
