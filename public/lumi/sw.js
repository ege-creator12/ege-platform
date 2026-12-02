/* Lumi service worker: isolated scope and cache from Reaktor. */
const CACHE = 'lumi-sub-v16-20261202';
const CORE = ['./','./index.html','./manifest.webmanifest','./icon.svg','./challenges.js','./specialized.js','./specialized.css','./privacy.html','./winter-forest.svg','./winter-cabin.svg','./pet-fox.webp','./pet-cat.webp','./pet-rabbit.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('lumi-sub-')||k==='lumi-v1-20261014')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  if(request.mode==='navigate'){
    event.respondWith(fetch(request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put('./index.html',copy));}
      return response;
    }).catch(()=>caches.match('./index.html')));
  } else {
    event.respondWith(caches.match(request).then(hit=>hit||fetch(request)));
  }
});