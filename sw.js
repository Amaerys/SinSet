// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.10.0-ac9e07a38d";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"184e57bc87\"","./index.html":"has:content=\"184e57bc87\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-5KOYCK2I.js":"b86734fd7c30c838","./assets/chunk-DC5HKZ6E.js":"2ade9522d4b698d4","./assets/chunk-UWJUED46.js":"dd85cd19aaee60ff","./assets/chunk-7XJ6WJM4.js":"c727e4084b26f6dc","./assets/chunk-KPCB2L3T.js":"6dbf2a89774abcb4","./assets/chunk-TZXIX7ZM.js":"90cce80d77aee3d6","./assets/app-M55VFJWZ.js":"48f7890dfbbfb721","./assets/chunk-GK4T4UP7.js":"edf494b051390898","./assets/chunk-KFQNDPKT.js":"de055a55c84b99b2","./assets/chunk-7GYETKVR.js":"a0217c0353c10604","./assets/chunk-TQ2X2CZC.js":"b177c5335bdda172","./assets/chunk-PF46Q4BF.js":"0d5db1495f9423c1","./assets/chunk-JH7ITQVA.js":"6ef5f77c4e6acba5","./assets/chunk-JQOCP5TP.js":"d2902b1cc5241ca8","./assets/chunk-O2NCDMTQ.js":"099b5ff16ddccb1f","./assets/chunk-G3IBXNXM.js":"a39af052ced63c15","./assets/chunk-M7VCKAIS.js":"7045b96c186499ee","./assets/chunk-LZ5WUIS5.js":"591d959755c837e7","./assets/chunk-K4FXV45X.js":"59e1181ccd159441","./assets/chunk-55F267GO.js":"3c4ca79fb3a98aff","./assets/chunk-73DTWYJM.js":"f79dc7fd6211c449","./assets/chunk-DS4MSSEP.js":"b18769c306786411","./assets/chunk-4X45EDQK.js":"0c300a0ec0751fbd","./assets/chunk-VVOO5MAV.js":"82ab36f16947a6b7","./assets/chunk-VHWXRARG.js":"d57e9e23a55e2b1d","./assets/chunk-DMTRHV42.js":"8b9a34016bb7c2f4","./assets/chunk-N4GUIHMW.js":"f81efcbb00db1202","./assets/chunk-2B273ZTV.js":"c086714f704634aa","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-D4SZKST7.js":"94876ec3c418b224","./assets/chunk-IJXNLZBD.js":"5ef4badfef85a58c","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-EBB6HW6Z.js":"36bcc1ba4a1f09d2","./assets/chunk-AK5MVYKQ.js":"f5dd5de2220a3981","./assets/chunk-3ES25EGH.js":"a95f468caa36a62c","./assets/chunk-A5ROLO6A.js":"b95b0a11c942aa6e","./assets/chunk-24YCIGC2.js":"5b083aa7b71d7bfa","./assets/chunk-UW556TPD.js":"900aadf2fae77263","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-QFLJ5TGY.js":"52234ac88870bd78","./assets/chunk-LVXZZWSV.js":"95b0a81e2112ec01","./assets/chunk-OVIM5LLA.js":"23ee2d2a7301c897","./assets/chunk-HPIGHQQF.js":"98f0112bd0c5ff7d","./assets/app-9ec595b590.css":"9ec595b59062d4d4","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
