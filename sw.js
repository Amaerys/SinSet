// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.12.0-8674bfe021";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"8824d0780e\"","./index.html":"has:content=\"8824d0780e\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-T2NNYV3W.js":"ece9e375edb5a5af","./assets/chunk-4CGTNRIB.js":"6a75d9470b99bdd7","./assets/chunk-HWJV5QHC.js":"c41324880fd0e097","./assets/chunk-TE5BLKOI.js":"54b08f08021b3a7d","./assets/chunk-YCQBVKIS.js":"28175a354f14565b","./assets/chunk-D7NPSPGF.js":"e421d3350f4b6709","./assets/app-4LYMDROL.js":"8cb164317b327b6d","./assets/chunk-S7MQNICJ.js":"d99213c67b93e526","./assets/chunk-UMOPSUUZ.js":"be5595fd193e9545","./assets/chunk-ZQOEB3U2.js":"6eebd88c7ad7c8fa","./assets/chunk-7BV76SJ6.js":"ecf31469077734de","./assets/chunk-QU6GW3ZN.js":"fd3c768b274a8bc1","./assets/chunk-FETPBOBM.js":"8db24a943a2ca863","./assets/chunk-TUHTBZR3.js":"452b2f32179b1cc2","./assets/chunk-5JKRSJ6L.js":"37de73be9050681d","./assets/chunk-SSYLU7YK.js":"5b36162105133b64","./assets/chunk-VQNN26HD.js":"fad517e6da5d49ae","./assets/chunk-BI6S2BRR.js":"3e7da3fed05478a7","./assets/chunk-YQY2M3ZO.js":"8266fea6283d75bf","./assets/chunk-QYN4OLDK.js":"0f03afc9f1780eab","./assets/chunk-IICBHCYF.js":"f8c1b1950049a6bf","./assets/chunk-7SEK3S4U.js":"db1c10cf4cd3ed6b","./assets/chunk-TEZ6GPWG.js":"a0f52abe1c59924a","./assets/chunk-U4PFQU4V.js":"bbdc657d1f672899","./assets/chunk-ZUF6H4ZB.js":"36bc643398cd8f75","./assets/chunk-6RQ4OD2H.js":"c07cf06970abc92d","./assets/chunk-3XMHUJQZ.js":"8103a5d96d3df395","./assets/chunk-T33MITRJ.js":"44fe35aecb5a50a2","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-HNWVRMOR.js":"c0c0df121c2c38f8","./assets/chunk-YFBHEMWN.js":"49b593041acf3802","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-IQF5R5DI.js":"9ba098314b0087dc","./assets/chunk-LFFMQ6UW.js":"a3d25a551df342c9","./assets/chunk-IQDTTI2R.js":"1c30e5e0b0797f87","./assets/chunk-UU5LMP4Q.js":"9dec1894c46830df","./assets/chunk-MWJHRXPH.js":"285bd026dc85bb2d","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-W3A2I2PS.js":"fc87f35da5ebf418","./assets/chunk-KAZO5RPL.js":"096d67a18ade3b65","./assets/chunk-H3Z2QWJN.js":"2d986a37a2eedc71","./assets/chunk-OGDL6A6G.js":"83206a89e17f9ea9","./assets/app-0bf74f5370.css":"0bf74f53708920ad","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
