/* Lumi root service worker. Replaces the former Reaktor worker. */
const CACHE = 'lumi-root-v17-20261202';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg','./challenges.js','./specialized.js','./specialized.css','./privacy.html','./winter-forest.svg','./winter-cabin.svg','./pet-fox.webp','./pet-cat.webp','./pet-rabbit.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('osnova-pwa-shell-')||key.startsWith('reaktor-')||key.startsWith('reactor-')||(key.startsWith('lumi-root-')&&key!==CACHE)).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
 if(!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request,{cache:'no-store'}).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
   return response;
  }).catch(()=>caches.match(request).then(hit=>hit||caches.match('./index.html'))));
  return;
 }
 event.respondWith(caches.match(request).then(hit=>hit||fetch(request).then(response=>{
  if(response.ok&&request.url.startsWith(self.registration.scope)){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}
  return response;
 })));
});