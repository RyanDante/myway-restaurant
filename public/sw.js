// Shows the offline page when a page cannot be reached. Everything else goes straight to the
// internet, so visitors never see an old menu, an old price or a booking that was not sent.
const CACHE = "offline-v1";
const FILES = ["/en/offline.html", "/fr/offline.html", "/icons/icon-192.png"];

const keepFiles = async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES.map((file) => new Request(file, { cache: "no-cache" })));
};

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(keepFiles());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      // Lets the browser ask for a page while this file is still starting, so it adds no wait
      await self.registration.navigationPreload?.enable();
      await self.clients.claim();
    })(),
  );
});

// Opening hours and the phone number can change, so the kept copy is renewed now and then
const RENEW_AFTER_MS = 24 * 60 * 60 * 1000;
const renewFiles = async () => {
  const kept = await caches.match(FILES[0]);
  const age = Date.now() - Date.parse(kept?.headers.get("date") ?? "");
  if (!(age < RENEW_AFTER_MS)) await keepFiles();
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);

  if (request.mode === "navigate") {
    if (pathname.startsWith("/admin")) return;
    event.respondWith(
      (async () => {
        try {
          const page = (await event.preloadResponse) ?? (await fetch(request));
          event.waitUntil(renewFiles().catch(() => {}));
          return page;
        } catch {
          const language = /^\/fr(\/|$)/.test(pathname) ? "fr" : "en";
          return (await caches.match(`/${language}/offline.html`)) ?? Response.error();
        }
      })(),
    );
  } else if (origin === self.location.origin && pathname === "/icons/icon-192.png") {
    event.respondWith(fetch(request).catch(async () => (await caches.match(pathname)) ?? Response.error()));
  }
});
