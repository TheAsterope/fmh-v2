// FMH Service Worker - intercepts character file requests based on mode
let currentMode = 'real'; // default

self.addEventListener('message', function(event) {
    if (event.data && event.data.mode) {
        currentMode = event.data.mode;
    }
});

self.addEventListener('install', function(event) {
    self.skipWaiting();
});

self.addEventListener('activate', function(event) {
    event.waitUntil(clients.claim());
});

self.addEventListener('fetch', function(event) {
    const url = new URL(event.request.url);
    const path = url.pathname;

    // Intercept requests to StreamingAssets/Config/Characters/ files
    // But NOT requests to Real/ or Fictional/ subdirectories (those are the actual files)
    const charPath = 'StreamingAssets/Config/Characters/';
    const charIndex = path.indexOf(charPath);

    if (charIndex !== -1) {
        const afterCharPath = path.substring(charIndex + charPath.length);

        // Only intercept top-level files (not already in Real/ or Fictional/)
        if (!afterCharPath.startsWith('Real/') && !afterCharPath.startsWith('Fictional/')) {
            // Redirect to the appropriate subfolder
            const modePath = currentMode === 'fictional' ? 'Fictional/' : 'Real/';
            const newPath = path.substring(0, charIndex + charPath.length) + modePath + afterCharPath;
            const newUrl = url.origin + newPath;

            event.respondWith(fetch(newUrl));
            return;
        }
    }

    // Pass through all other requests
    event.respondWith(fetch(event.request));
});
