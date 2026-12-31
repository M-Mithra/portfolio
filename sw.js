// Stores nothing and changes nothing. Browsers skip it only on a force refresh, which is how the page knows to start again from the opening.
addEventListener('install', () => skipWaiting());
addEventListener('activate', (e) => e.waitUntil(clients.claim()));
