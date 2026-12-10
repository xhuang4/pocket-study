const prefix = 'pocket-study:' + self.registration.scope + ':';
const name = prefix + 'd5275041fb8db262';
const page = new URL('index.html', self.registration.scope).href;
self.addEventListener('install', event => event.waitUntil((async () => {
  const response = await fetch(page, { cache: 'reload' });
  if (!response.ok || !(await response.clone().text()).includes('id="brand"')) throw Error('Incomplete study pack');
  await (await caches.open(name)).put(page, response);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== name) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && [self.registration.scope, page].includes(url.origin + url.pathname)) {
    event.respondWith(caches.open(name).then(cache => cache.match(page)).then(hit => hit || fetch(event.request)));
  }
});
