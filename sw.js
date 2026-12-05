const CACHE = "warungmadura-v2";
const FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon_192.png",
  "./icon_512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((k) => (k !== CACHE ? caches.delete(k) : null)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  var url = new URL(e.request.url);
  var isHTML = url.pathname === "/" || url.pathname.endsWith("/index.html") || url.pathname.endsWith("/404.html") || url.pathname.endsWith(".html");
  if (isHTML) {
    e.respondWith(
      fetch(e.request).then(function(res){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
        return res;
      }).catch(function(){ return caches.match(e.request); })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((r) => r || fetch(e.request))
  );
});
