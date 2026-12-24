// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.11.0-b978b77338";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"bf1cb81c14\"","./index.html":"has:content=\"bf1cb81c14\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-BCYQWQLT.js":"81bc17c49a6a3ddc","./assets/chunk-2PLNZUAK.js":"809276ca6e289e43","./assets/chunk-U2OTZHMN.js":"3ddf3b046ab466e9","./assets/chunk-6GTZKCN4.js":"d6fc600306579b9f","./assets/chunk-N35ROXF6.js":"877a4485aea28c42","./assets/chunk-4XPI2GUF.js":"3b1a3074784461c5","./assets/app-ATEGLT33.js":"af6145f53113f491","./assets/chunk-IWUL4G3T.js":"d9f791e90699fece","./assets/chunk-FX5VBWQI.js":"892000593bc76cb5","./assets/chunk-NW66BUO2.js":"5a2c1c805a6241bc","./assets/chunk-ULUIRM2T.js":"a31099449456c86b","./assets/chunk-6NKXTJBJ.js":"965ed01f713a2679","./assets/chunk-T7U5MXHJ.js":"8e80c8bb478f3692","./assets/chunk-EJ4A3RVF.js":"de8fd9e17c3da13b","./assets/chunk-VLXJIN3G.js":"6f1535b3a78e14d7","./assets/chunk-VVJGWIYW.js":"64b6fd25ff7dc9d9","./assets/chunk-QMVUKNKB.js":"e6b3f7a794c09133","./assets/chunk-4JUSFEXK.js":"f413ff9bd92f57ed","./assets/chunk-FHL6VQR5.js":"e8398797199490c2","./assets/chunk-MQHVABDK.js":"8e91033a9a403383","./assets/chunk-KDOPJCJZ.js":"3c6ca03c3b67481f","./assets/chunk-LA2WO3I7.js":"2103bc0cd3b3f6d2","./assets/chunk-SUFIGK2G.js":"aaf6843caa63fca2","./assets/chunk-LQWBF3AS.js":"05176993c18a19f3","./assets/chunk-3HA4WO3N.js":"5b7991ad338c3b7d","./assets/chunk-VPOW3Q5M.js":"3d69df2400dfd516","./assets/chunk-Z6S42BPW.js":"8bd66be4c7df8ce4","./assets/chunk-HHV6ZFYJ.js":"b74f5dcad1f7476b","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-SPGUJ7TL.js":"06ff246ca5705d24","./assets/chunk-S32MEA5F.js":"650b83c359f14bcd","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-OUCQUK2R.js":"120e73b9126af721","./assets/chunk-LW3CIGER.js":"f32eadeae8d74897","./assets/chunk-DU25PZSW.js":"1721a9e475697858","./assets/chunk-5ZL325V2.js":"3ade60117a69c4cc","./assets/chunk-W7K64RKL.js":"43c00c721df00c19","./assets/chunk-Y5Z4YXVE.js":"a45cd79f1d1684fe","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-EL65YCJD.js":"dd0b99b6c3f51a70","./assets/chunk-P6RDTVMS.js":"0adb268e55e75fb1","./assets/chunk-ZF7QA54Y.js":"fe8c884a966de745","./assets/chunk-S5I2GXVT.js":"d4721b1b2ffe2d3b","./assets/app-a2862610df.css":"a2862610df7683f6","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
