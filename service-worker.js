// Service worker: lets the installed app start and run offline.
//
// Strategy is network first: when online every request goes to the server
// (so edits show up on a normal reload while developing) and the response is
// saved in the cache. When offline, the cached copy is used instead.
//
// Add new files to APP_FILES so they are available offline from the first
// visit, and bump CACHE_NAME when that list changes.

const CACHE_NAME = "sudoku-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./styles.css",
    "./main.js",
    "./manifest.webmanifest",
    "./modules/Cell.js",
    "./modules/debug.js",
    "./modules/icons.js",
    "./modules/main_menu.js",
    "./modules/sudoku_board.js",
    "./modules/sudoku_buttons.js",
    "./modules/sudoku_controller.js",
    "./modules/sudoku_map.js",
    "./modules/sudoku_store.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/apple-touch-icon.png",
    "./icons/favicon-32.png",
    "https://ajax.googleapis.com/ajax/libs/jquery/3.7.1/jquery.min.js",
];

// Save the app files when the service worker is first installed
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(APP_FILES.map((url) => new Request(url, {cache: "reload"}))))
            .then(() => self.skipWaiting())
    );
});

// Remove caches from older versions
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys()
            .then((names) => Promise.all(names
                .filter((name) => name !== CACHE_NAME)
                .map((name) => caches.delete(name))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET")
        return;

    // "no-cache" asks the server whether our own files changed. Without it the
    // browser's HTTP cache may answer, mixing old and new files after an update.
    const ownFile = new URL(event.request.url).origin === self.location.origin;

    event.respondWith(
        fetch(event.request, ownFile ? {cache: "no-cache"} : {})
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                }
                return response;
            })
            .catch(() => caches.match(event.request, {ignoreSearch: true}))
    );
});
