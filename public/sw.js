// Ruajme vetem dokumentin offline, ikonat dhe listen publike.
const CACHE = "rideshare-public-v1";
const API = "/api/udhetimet";
const SHELL = ["/offline.html", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith("rideshare-public-") && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function readPublicList(request) {
  const cache = await caches.open(CACHE);

  try {
    const response = await fetch(request, { signal: AbortSignal.timeout(8000) });

    if (!response.ok ||
        !response.headers.get("content-type")?.includes("application/json")) {
      throw new Error("Lista nuk erdhi nga serveri");
    }

    const headers = new Headers({ "Content-Type": "application/json" });
    headers.set("x-rideshare-source", "network");
    headers.set("x-rideshare-saved-at", new Date().toISOString());

    const fresh = new Response(await response.text(), {
      status: 200,
      headers
    });

    try {
      await cache.put(API, fresh.clone());
    } catch {
      fresh.headers.delete("x-rideshare-saved-at");
    }

    return fresh;
  } catch {
    const saved = await cache.match(API);

    if (!saved) {
      return new Response(JSON.stringify({ error: "no_snapshot" }), {
        status: 503,
        headers: { "content-type": "application/json" }
      });
    }

    const headers = new Headers({ "Content-Type": "application/json" });
    const savedAt = saved.headers.get("x-rideshare-saved-at");
    if (savedAt) headers.set("x-rideshare-saved-at", savedAt);
    headers.set("x-rideshare-source", "cache");

    return new Response(await saved.text(), {
      status: 200,
      headers
    });
  }
}

self.addEventListener("message", event => {
  if (!event.source?.url ||
      new URL(event.source.url).pathname !== "/" ||
      event.data?.type !== "save-public-trips" ||
      !Array.isArray(event.data.trips)) {
    return;
  }

  const trips = event.data.trips.map(
    ({ id, nisja, destinacioni, ora, vendtakimi, vende }) =>
      ({ id, nisja, destinacioni, ora, vendtakimi, vende })
  );
  event.waitUntil(caches.open(CACHE).then(cache => cache.put(API, Response.json(
    { trips },
    { headers: { "x-rideshare-saved-at": new Date().toISOString() } }
  ))));
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname === API && !url.search) {
    event.respondWith(readPublicList(request));
  } else if (
    request.mode === "navigate" &&
    ["/", "/offline.html"].includes(url.pathname)
  ) {
    event.respondWith(
      fetch(request).catch(async () => {
        const saved = await caches.match("/offline.html");
        return saved || new Response(
          "Hape RideShare nje here me internet.",
          { status: 503 }
        );
      })
    );
  }

  // Paneli, hyrja dhe veprimet private nuk ruhen.
});
