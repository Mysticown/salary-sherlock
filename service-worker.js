const cacheName = 'salary-cache-v2';
const appFiles = ['index.html', 'manifest.json', 'app-icon.png'];
const appUrl = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', event => {
    event.waitUntil(caches.open(cacheName).then(cache => {
        return cache.addAll(appFiles.map(file => new Request(file, { cache: 'reload' })));
    }).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
    event.waitUntil(caches.delete('salary-cache').then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

    if (request.mode === 'navigate') {
        event.respondWith(fetch(request).catch(async () => {
            const cache = await caches.open(cacheName);
            return (await cache.match(appUrl)) ?? Response.error();
        }));
    } else {
        event.respondWith(caches.open(cacheName).then(async cache => {
            return (await cache.match(request)) ?? fetch(request);
        }));
    }
});
