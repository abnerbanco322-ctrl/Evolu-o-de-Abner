// Evolua 2.8 — instalação atômica e atualização mediante confirmação.
const CACHE='evolua-shell-v24';
const FILES=['./reminders-v293.css','./reminders-v293.js','./assets/qr-evolua.png','./assets/og-image.png','./settings-v29.css','./settings-v29.js','./','./index.html','./style.css','./visual.css?v=12','./visual.js?v=12','./app.js?v=12','./safety.js?v=12','./safety.css?v=12','./foods-extra.js','./meal-tools.js','./manifest.json','./reminder-engine.js?v=12','./reminders.js?v=12','./reminders.css?v=12','./notifications.js?v=12','./assets/icon-256.png','./push/onesignal/OneSignalSDKWorker.js','./assets/logo.png','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(p=>new Request(p,{cache:'reload'}))))));

self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting();});

self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('evolua-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));

self.addEventListener('fetch', e => {
    const u = new URL(e.request.url);

    if (e.request.method !== 'GET' ||
        u.origin !== self.location.origin ||
        !u.href.startsWith(self.registration.scope)) {
        return;
    }

    // Não interferir no OneSignal
    if (u.pathname.startsWith('/Evolu-o-de-Abner/push/')) {
        return;
    }

    const c = caches.open(CACHE);

    if (e.request.mode === 'navigate') {
        e.respondWith(
            c.then(x => x.match('./index.html'))
             .then(r => r || fetch(e.request))
        );
        return;
    }

    e.respondWith(
        c.then(x => x.match(e.request))
         .then(r => r || fetch(e.request))
    );
});
