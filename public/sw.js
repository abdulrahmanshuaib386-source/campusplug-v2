const CACHE_NAME = "campusplug-v2";
const APP_CACHE = "campusplug-app-v2";

const OFFLINE_URL = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(APP_CACHE).then(async (cache) => {
      await cache.add(OFFLINE_URL);
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("campusplug-") &&
              key !== CACHE_NAME &&
              key !== APP_CACHE
          )
          .map((key) => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Ignore external services, including Supabase.
  if (url.origin !== self.location.origin) return;

  // Never cache API or authentication requests.
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.includes("auth")
  ) {
    return;
  }

  // Network-first for website navigation.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();

            caches.open(APP_CACHE).then((cache) => {
              cache.put(OFFLINE_URL, copy);
            });
          }

          return response;
        })
        .catch(async () => {
          return (
            await caches.match(OFFLINE_URL)
          );
        })
    );

    return;
  }

  // Cache only static assets.
  const isStaticAsset = [
    "script",
    "style",
    "image",
    "font"
  ].includes(request.destination);

  if (!isStaticAsset) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);

      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        return new Response("Offline", {
          status: 503,
          statusText: "Service Unavailable"
        });
      }
    })
  );
});