// The build script inserts a content-based version and the static asset list.
const prefix = "studentos-web-";
const version = prefix + "BUILD_ID";
const assets = ASSET_LIST;
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(version)
      .then((cache) =>
        cache.addAll(
          assets.map(
            (file) =>
              new Request(new URL(file, self.registration.scope), {
                cache: "reload",
              }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(prefix) && key !== version)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin)
    return;
  const file = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  if (!assets.includes(file)) return;
  event.respondWith(
    caches
      .open(version)
      .then(async (cache) => (await cache.match(file)) || fetch(event.request)),
  );
});
