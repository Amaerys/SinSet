// SinSet service worker. Generated at build time: VERSION and PRECACHE are filled in.
// Strategy: precache the whole app shell on install, serve it cache-first so the app
// opens with no network (including after a full close), and keep the old version
// until the user taps "Update" (no surprise reloads mid-workout).

const VERSION = "10.13.0-e40c1b08c6";
const CACHE = `orange-${VERSION}`;
// Every file and the start of its SHA-256 (the page: the release's name it must carry, since a proxy may add to it). In the minute after
// a release the server may still hand out old files beside new ones: a release is taken whole or not at all, never mixed.
const PRECACHE = {"./":"has:content=\"8467129a14\"","./index.html":"has:content=\"8467129a14\"","./manifest.webmanifest":"4b235cb0369fce6f","./assets/chunk-MHVE7KR6.js":"55edd34aae3f87ef","./assets/chunk-4CGTNRIB.js":"6a75d9470b99bdd7","./assets/chunk-UOMCEGRX.js":"b20aee072e0bfd1a","./assets/chunk-XJMJNKW5.js":"c7124e6e403e8fb9","./assets/chunk-L676U4BY.js":"c4e31dfe4fe6a365","./assets/chunk-CTIYTEZH.js":"b57fded4741783e3","./assets/app-IAT2SEHV.js":"d3d7c2e206bdb8be","./assets/chunk-S7MQNICJ.js":"d99213c67b93e526","./assets/chunk-327RBF7X.js":"a280fb87ed1c771f","./assets/chunk-SOTHDJZT.js":"bbe2865f154d2707","./assets/chunk-OYJ77O2C.js":"ff0c8056e689fa2b","./assets/chunk-MXSDBX4Z.js":"a6780b0c71adbdfa","./assets/chunk-AKULUP5Q.js":"faaa3f81b6709d20","./assets/chunk-BHZ32MIB.js":"a19da43700f841b9","./assets/chunk-IJGWRHQL.js":"b8b48f3413e9320d","./assets/chunk-SSYLU7YK.js":"5b36162105133b64","./assets/chunk-3CMI2QMI.js":"142b762328278c11","./assets/chunk-JXVI4PYJ.js":"630d9e51f2496d38","./assets/chunk-LSAS2TR5.js":"22c0b32180a6a9d5","./assets/chunk-OUKHJYSJ.js":"a59c7eecb0d1d951","./assets/chunk-K26ZN5RI.js":"03eff44c43ecb090","./assets/chunk-HPA6CUZ6.js":"1ae14ea24d64830e","./assets/chunk-LQYL45Z3.js":"eb216a0517081e93","./assets/chunk-5PIVSJ5P.js":"23f509a51cb953bc","./assets/chunk-2JCFNZZH.js":"d739fd1f137dbb1d","./assets/chunk-6RQ4OD2H.js":"c07cf06970abc92d","./assets/chunk-3XMHUJQZ.js":"8103a5d96d3df395","./assets/chunk-T6QBYQ3K.js":"5ea02d45b789c091","./assets/chunk-UYSGVHC6.js":"49c8b87b7d022edb","./assets/chunk-2EY4GACV.js":"9eb4ce1816d13913","./assets/chunk-5UUTP4Q5.js":"ca47f6e744894cb0","./assets/chunk-TZNW3NHU.js":"908f456a01b35130","./assets/chunk-AGPOTRVY.js":"0a0ce459d812e281","./assets/chunk-KPTQA5E7.js":"fff16d5c0d6059ae","./assets/chunk-BNUX6SQG.js":"b48b205142fd6d20","./assets/chunk-D5AZJAUN.js":"1928eca3e128549b","./assets/chunk-45K7VYCX.js":"ed553821b53b5bea","./assets/chunk-Y3JEDNMN.js":"32a1bf782ced7c46","./assets/chunk-W3A2I2PS.js":"fc87f35da5ebf418","./assets/chunk-FUFYV35M.js":"0855976b02ce8ae5","./assets/chunk-M2CEZMPT.js":"5097e4e6f07f1caa","./assets/chunk-OGDL6A6G.js":"83206a89e17f9ea9","./assets/app-0bf74f5370.css":"0bf74f53708920ad","./icons/icon-192.png":"3939b2bcdfb6a80d","./icons/icon-512.png":"25b402d98fecfddf","./icons/maskable-512.png":"951eb9c9c0b55614","./icons/apple-touch-icon.png":"186fb84a0431a0fe","./icons/icon.svg":"6d7eb33d1a9e3a91","./fonts/orange-pixel.woff":"a559350d6a7a29f8"};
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
