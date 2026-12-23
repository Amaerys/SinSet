// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.8.0-69eb880bdb";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"d3e6eebdac\"","./index.html":"has:content=\"d3e6eebdac\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-2UQE6WTC.js":"9c0bb82ef56dfcc4","./assets/chunk-DD3A536F.js":"28a821853a72aee4","./assets/chunk-Z3RQ2YEY.js":"f8f604911366b45c","./assets/chunk-NQTOMQEO.js":"d6541112c658ec04","./assets/app-X4X4AMT4.js":"4ecd32c6eed30202","./assets/chunk-VBPWRCWP.js":"ce822582f33eda6f","./assets/chunk-ST5Y4HEZ.js":"b807364ec8a6ffb5","./assets/chunk-U4ITOPBL.js":"d9f68b2febc8395f","./assets/chunk-TWKJGJCH.js":"4be5adb9a9687f7a","./assets/chunk-U7LXJO3W.js":"00bc72314b02eaa9","./assets/chunk-GDM2RYI5.js":"03a25252550d6ceb","./assets/chunk-QT5TDH7T.js":"d41eceb71b5fe76f","./assets/chunk-NOZVPCVM.js":"399f458f645c2ad5","./assets/chunk-DZNATQPB.js":"287b48f4849ec7a9","./assets/chunk-D7B352H6.js":"f4d5d4b617805cc8","./assets/chunk-MYKS5ORV.js":"101d5595e3173251","./assets/chunk-TL2V7X6F.js":"be91e85e9c7556fc","./assets/chunk-3BRAWTYE.js":"6721fe80e79cc498","./assets/chunk-2BRTPOU6.js":"09116880a19ca515","./assets/chunk-SN3266MO.js":"c453899a1b4f72b4","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-M5LJA3D2.js":"d2f6279f30ecd7cc","./assets/chunk-PRQ5UFGY.js":"90b96c6b88a40770","./assets/chunk-LBLELZBQ.js":"ed1e1d2a42656e40","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-H4GEHZR3.js":"c12f3e486904021c","./assets/chunk-RS2M2GJH.js":"28e0fa67d2d52697","./assets/chunk-JVNOOFL5.js":"7067b89dd1aa43df","./assets/chunk-I4H6LJUL.js":"be43ad96af892ca9","./assets/chunk-KJ6WXEON.js":"d06950b61184dd93","./assets/chunk-YWWS5AHW.js":"be7dc71dcd48034b","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-MZPFG3SC.js":"52859e58ff625aa4","./assets/chunk-RPQHKGH2.js":"bdb4c63e4699621b","./assets/chunk-FJZSTC6H.js":"b65e3edcf9e71ffc","./assets/chunk-54VVGVV6.js":"d237e00a18f88335","./assets/chunk-PPVA4PWJ.js":"ca8caefb0001e05c","./assets/app-64de722f70.css":"64de722f70693c0e","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
