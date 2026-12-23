// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.4.0-f900c2c31a";
const CACHE = `orange-${VERSION}`;
const PRECACHE = ["./","./index.html","./manifest.webmanifest","./assets/app-yk2qe42b.js","./assets/chunk-3fk7ftdc.js","./assets/chunk-8xck8jmp.js","./assets/chunk-92zxc4sq.js","./assets/chunk-d8xc6bw1.js","./assets/chunk-ksdb1vrj.js","./assets/chunk-mgnhpbjx.js","./assets/chunk-qg4hg8jp.js","./assets/chunk-v3j09eae.js","./assets/chunk-zqgxs4cq.js","./assets/app-d21bb5aa65.css","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./icons/apple-touch-icon.png","./icons/icon.svg","./fonts/orange-pixel.woff"];

// A response that arrived through a redirect can't be used to answer a page load (Chrome fails the
// navigation). Cloudflare Pages answers /index.html with a 308 to / ("clean URLs"), so every precached
// response is stored as a plain copy with the redirect history dropped.
const plain = async (res) => (res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        PRECACHE.map(async (p) => {
          const res = await fetch(new Request(p, { cache: "reload" }));
          if (!res.ok) throw new Error(`precache ${p}: ${res.status}`); // all or nothing, as addAll was
          await cache.put(p, await plain(res));
        })
      );
    })()
  );
  // No skipWaiting here: the page asks for it when the user taps Update.
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      // Drop older versions, including caches left by the earlier "ironlog-" builds.
      await Promise.all(keys.filter((k) => (k.startsWith("orange-") || k.startsWith("ironlog-")) && k !== CACHE && k !== SHARE_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

// A schedule shared to SinSet (Android share sheet): keep the file for the page, then open the app.
const SHARE_CACHE = "orange-share";
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method === "POST" && new URL(req.url).pathname.endsWith("/share-target")) {
    event.respondWith(
      (async () => {
        try {
          const form = await req.formData();
          const file = form.get("file");
          if (file && typeof file !== "string") {
            const cache = await caches.open(SHARE_CACHE);
            await cache.put("./shared-file", new Response(file, { headers: { "x-name": encodeURIComponent(file.name || "schedule.xlsx") } }));
          }
        } catch {
          /* nothing usable was shared */
        }
        return Response.redirect("./?shared=rota", 303);
      })()
    );
    return;
  }
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Google's and GitHub's APIs go straight to the network

  if (req.mode === "navigate") {
    // Only the app's own address gets the cached app shell; other pages under this
    // scope (e.g. the retired /v5/ forwarder) load normally, falling back offline.
    const scopePath = new URL(self.registration.scope).pathname;
    if (url.pathname !== scopePath && url.pathname !== `${scopePath}index.html`) {
      event.respondWith(fetch(req).catch(async () => (await caches.match("./", { ignoreSearch: true })) || caches.match("./index.html", { ignoreSearch: true })));
      return;
    }
    // App shell: always the cached page, so launching offline works. "./" first: it is the address every
    // host serves directly (index.html is a redirect on Cloudflare Pages).
    event.respondWith(
      (async () => (await caches.match("./", { ignoreSearch: true })) || (await caches.match("./index.html", { ignoreSearch: true })) || fetch(req))()
    );
    return;
  }

  // The manifest is network-first: Chrome reads it to decide install state and icons, so it
  // must see the current one, not the copy cached with an older version.
  if (url.pathname.endsWith("/manifest.webmanifest")) {
    event.respondWith(fetch(req, { cache: "no-store" }).catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req))
  );
});

// Tapping the "rest over" notification brings SinSet back to the front.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    (async () => {
      const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      const open = all.find((c) => "focus" in c);
      if (open) return open.focus();
      return self.clients.openWindow("./");
    })()
  );
});
