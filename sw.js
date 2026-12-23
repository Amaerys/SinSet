// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.7.0-03abe21d2d";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"d9c3712294\"","./index.html":"has:content=\"d9c3712294\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-2QU47JGC.js":"480ada0b3549a0ea","./assets/chunk-2FK6BIOM.js":"99cc3da74ab28d5a","./assets/chunk-NO2VBL7C.js":"e23d0e34f345b0a0","./assets/app-M5YRVZTH.js":"a11eab1f82b0feb0","./assets/chunk-IK7LZ54X.js":"91e56e390d147df6","./assets/chunk-KDC34GYS.js":"ea6f05373f23d9da","./assets/chunk-OT6OA2AH.js":"f8ee755ce66255b9","./assets/chunk-DRKZOCAC.js":"048a73860c9cafe6","./assets/chunk-TLFGOGKU.js":"f9edd759925e81a9","./assets/chunk-6KTS2XLZ.js":"1ceb6dd3eb1c67b2","./assets/chunk-XIPRP4U2.js":"f4ab3b87b24b1a84","./assets/chunk-2QM6R2WO.js":"be3ce3b04351b294","./assets/chunk-426CDJJG.js":"a8c951e47d08cea1","./assets/chunk-LZTQWWEI.js":"61f3b4e235d85e99","./assets/chunk-LR27MUAG.js":"adfc97cfa9f6369f","./assets/chunk-OF3LXGVB.js":"201548c8c6ddb58c","./assets/chunk-GTNKTY67.js":"985b7e4f0e905a3c","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-QRTCJJAX.js":"5575514579e68e10","./assets/chunk-FAFM7KFU.js":"8d96b98d5f021df4","./assets/chunk-NBNBPDOY.js":"dc8e49416eb989e6","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-XUI25SJR.js":"98d3f4e10d21ec9e","./assets/chunk-AD56ZTCO.js":"4864a1d732e95121","./assets/chunk-OO5UG4GQ.js":"2ffcd8782991c729","./assets/chunk-FWSX7EPG.js":"929a682cf9b0e1d4","./assets/chunk-IZNQTWIB.js":"d2eca3b7dfc110e5","./assets/chunk-L6YTU3OA.js":"dd8aca109e04c4b6","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-5XNSEOLU.js":"c06d61a026aff078","./assets/chunk-HCPDFEQW.js":"2b4be197dba9883c","./assets/chunk-BSSCII6I.js":"f7b8c52ca99acb9c","./assets/chunk-XW43JI6H.js":"07983489f83f0d3f","./assets/chunk-KPV3SZZY.js":"c47d074c8e42e465","./assets/app-ac44913825.css":"ac44913825734b16","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
const TRIES = 6;
const PAUSE = 1500;
async function right(res, want) {
  if (want.startsWith("has:")) return (await res.clone().text()).includes(want.slice(4));
  const d = new Uint8Array(await crypto.subtle.digest("SHA-256", await res.clone().arrayBuffer()));
  return [...d].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 16) === want;
}
/** One file of this release: from the last release's cache when it did not change, else from the network until it is the right one. */
async function get(p, want) {
  const had = await caches.match(p);
  if (had && (await right(had, want))) return had;
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(new Request(p, { cache: "reload" }));
      if (res.ok && (await right(res, want))) return plain(res);
    } catch {
      /* no connection: try again below */
    }
    if (i >= TRIES) throw new Error(`this release is not complete yet: ${p}`);
    await new Promise((go) => setTimeout(go, PAUSE * i));
  }
}

// A response that arrived through a redirect can't be used to answer a page load (Chrome fails the
// navigation). Cloudflare Pages answers /index.html with a 308 to / ("clean URLs"), so every precached
// response is stored as a plain copy with the redirect history dropped.
const plain = async (res) => (res.redirected ? new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers }) : res);
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const all = await Promise.all(Object.entries(PRECACHE).map(async ([p, want]) => [p, await get(p, want)]));
      const cache = await caches.open(CACHE);
      for (const [p, res] of all) await cache.put(p, res);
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
