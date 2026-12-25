// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.16.0-78cca6c58d";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"c2878f7a96\"","./index.html":"has:content=\"c2878f7a96\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-JSOXNQR3.js":"2dc74ee86e2f6c2a","./assets/chunk-I4PK43LX.js":"4a22efc128f90997","./assets/chunk-HJ3QJPYF.js":"2bc6bf3eb2b7d1e9","./assets/chunk-DIZPJE5L.js":"b71a219b194cb623","./assets/chunk-RFQYXCR2.js":"e4c86ddd6a1d536e","./assets/chunk-HNALU6W5.js":"8bf988808ee3dad0","./assets/app-5EQLDG2Y.js":"f11f2f34d9ac8464","./assets/chunk-Z7I4DAET.js":"3bce8e7699417365","./assets/chunk-TPWD2PCK.js":"b5d653777e26a496","./assets/chunk-GVBDNIKO.js":"bd738bfeeb5ad69b","./assets/chunk-KYTCNKWL.js":"81ff8d5999d0b0ea","./assets/chunk-3VN6UI4X.js":"bb46672cc4efc57a","./assets/chunk-FUAKNHTF.js":"b2cbcce7adc61437","./assets/chunk-P3VMCSYB.js":"6cfffa5991fc76ed","./assets/chunk-FN5P5ONS.js":"01e3a3eadfe0f20c","./assets/chunk-UL4MFO5Z.js":"a28da4049fcac55b","./assets/chunk-5P454CGG.js":"11e4fae3d4a3e2d7","./assets/chunk-BRBFYD56.js":"4080a550da7eca83","./assets/chunk-DA4RT74W.js":"9948054a72ae451a","./assets/chunk-QYX275EU.js":"ba21d4250794f423","./assets/chunk-2S424BO2.js":"7c67af62f416fb71","./assets/chunk-HA32XYN5.js":"894e8c20a8b6832e","./assets/chunk-KLHOSDUB.js":"02525c32b3f98e7b","./assets/chunk-352XYVCS.js":"42083887b565e3a4","./assets/chunk-HS6NCG2X.js":"00ccafe4fd22c74e","./assets/chunk-6IUN5I73.js":"e05c863f006ccbe1","./assets/chunk-JL4BY4AI.js":"7192a8d227d75a76","./assets/chunk-6QHNBM5X.js":"2f34099313e30797","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-STENFGHU.js":"e0588a9e3bc39eae","./assets/chunk-ZUC6LJIQ.js":"330d2f0d4cc88645","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-IZA545RU.js":"8255e1984f6e90be","./assets/chunk-WGRQSVD7.js":"b35d21bbb35cb545","./assets/chunk-XAOEF76X.js":"8baef2bc02507bc5","./assets/chunk-2HMHV5YF.js":"79a915b7595f9b1e","./assets/chunk-4DP2DQSH.js":"6bcc6a4dd3a8063f","./assets/chunk-HCO2K7WY.js":"aafe3df3b8c6db57","./assets/chunk-5CWGK22M.js":"4adefb1e0c226ca8","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-FFX3TIUW.js":"f36a37b394a13bb8","./assets/chunk-DNU7WZGF.js":"284585062cb87d93","./assets/chunk-REKFY7GS.js":"d08ba1a7a2546953","./assets/chunk-SCIMYAG6.js":"bb7bfb6fd108a1cf","./assets/chunk-ALN2VDXK.js":"9898ea8c9575a9fc","./assets/app-ef40a17760.css":"ef40a17760eba482","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
