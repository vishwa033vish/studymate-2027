const CACHE_NAME = 'studymate-2027-v1';

const CORE_ASSETS = [
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/dm-sans-latin.woff2',
  './fonts/fraunces-latin.woff2',
  './fonts/fraunces-italic-latin.woff2',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await cache.addAll(CORE_ASSETS);

      // Read index.html so the built, hashed CSS and JS files can be cached too.
      const pageResponse = await fetch('./', { cache: 'reload' });
      if (pageResponse.ok) {
        const html = await pageResponse.clone().text();
        await cache.put('./', pageResponse.clone());
        await cache.put('./index.html', pageResponse.clone());

        const assetUrls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
          .map((match) => new URL(match[1], self.location.href))
          .filter((url) => {
            if (url.origin !== self.location.origin) return false;
            if (url.pathname === '/') return false;
            return !url.pathname.endsWith('/sw.js');
          })
          .map((url) => `${url.pathname}${url.search}`);

        if (assetUrls.length) {
          await cache.addAll([...new Set(assetUrls)]);
        }
      }

      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('studymate-2027-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

async function getCachedPage() {
  const cache = await caches.open(CACHE_NAME);
  return (
    (await cache.match('./index.html', { ignoreVary: true })) ||
    (await cache.match('./', { ignoreVary: true })) ||
    null
  );
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  // Pages: try the network first, then use the saved page when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then(async (response) => {
          if (!response.ok) {
            const cached = await getCachedPage();
            return cached || response;
          }

          const copy = response.clone();
          const cache = await caches.open(CACHE_NAME);
          await Promise.all([cache.put('./', copy.clone()), cache.put('./index.html', copy)]);
          return response;
        })
        .catch(async () => (await getCachedPage()) || Response.error()),
    );
    return;
  }

  // Built files and static assets: use the cached copy, or save a new copy.
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached;

      return fetch(request).then(async (response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, copy);
        }
        return response;
      });
    }),
  );
});
