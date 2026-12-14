const CACHE='yume-no-atosaki-v36';
const FILES=['./','./index.html','./sound.js','./bgm-friday-night.mp3.mp3','./manifest.webmanifest','./icon-192.png','./icon-512.png','./audio/footstep-user.mp3','./audio/button.mp3','./audio/Footsteps03-1L.mp3','./audio/Footsteps03-2L.mp3','./audio/Footsteps03-3L.mp3','./audio/Footsteps03-4.mp3','./audio/Footsteps03-5.mp3','./audio/Footsteps03-6.mp3','./assets/map.webp','./assets/hero.webp','./assets/collision.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request)))});
