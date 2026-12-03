const CACHE_NAME = "campusplug-static-v3";
const APP_CACHE = "campusplug-app-v3";

const OFFLINE_URL = "/";

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(APP_CACHE);
        const response = await fetch(OFFLINE_URL, {
          cache: "reload"
        });

        if (response.ok) {
          await cache.put(OFFLINE_URL, response);
        }
      } catch (error) {
        console.warn("Offline page not cached:", error);
      }
    })()
  );

  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter(
            (key) =>
              key.startsWith("campusplug-") &&
              key !== CACHE_NAME &&
              key !== APP_CACHE
          )
          .map((key) => caches.delete(key))
      );

      await self.clients.claim();
    })()
  );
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
      (async () => {
        try {
          const response = await fetch(request);

          if (response.ok) {
            const cache = await caches.open(APP_CACHE);
            await cache.put(OFFLINE_URL, response.clone());
          }

          return response;
        } catch (error) {
          const cached = await caches.match(OFFLINE_URL);

          return cached || new Response(
            "<h1>CampusPlug</h1><p>You are offline. Please reconnect.</p>",
            {
              status: 503,
              headers: {
                "Content-Type": "text/html"
              }
            }
          );
        }
      })()
    );

    return;
  }

  // Only handle static assets.
  const isStaticAsset = [
    "script",
    "style",
    "image",
    "font"
  ].includes(request.destination);

  if (!isStaticAsset) return;

  // Network-first prevents outdated assets being served.
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(request);

        if (response.ok) {
          await cache.put(request, response.clone());
        }

        return response;
      } catch (error) {
        const cached = await cache.match(request);

        return cached || new Response("Offline", {
          status: 503,
          statusText: "Service Unavailable"
        });
      }
    })()
  );
});