'use strict';
// Versioned app-shell only. Workout records and photos are never cached or sent over the network.
const VERSION = '__GRITY_VERSION__';
const SCOPE = new URL(self.registration.scope);
const CACHE_PREFIX = 'grity-shell-' + encodeURIComponent(SCOPE.pathname) + '-';
const CACHE = CACHE_PREFIX + VERSION;
const app = new URL('./', SCOPE).href;
const assets = ['manifest.webmanifest','pwa.js','grity-192-v2.png','grity-512-v2.png','grity-touch-v2.png'].map(x=>new URL(x,SCOPE).href);
const allowed = new Set(assets);
async function installShell(){
  const cache=await caches.open(CACHE);
  const response=await fetch(new Request(app,{cache:'reload',credentials:'same-origin'}));
  if(!response.ok||!(await response.clone().text()).includes('name="grity-pwa-version" content="'+VERSION+'"'))throw new Error('GRITY app shell not available: open the app online and sign in if required.');
  await cache.put(app,response);
  for(const url of assets){
    const r=await fetch(new Request(url,{cache:'reload',credentials:'same-origin'}));
    if(!r.ok)throw new Error('Unable to cache GRITY asset: '+url);
    const type=(r.headers.get('content-type')||'').toLowerCase();
    if(type.includes('text/html'))throw new Error('Unexpected HTML while caching '+url);
    await cache.put(url,r);
  }
}
self.addEventListener('install',event=>{event.waitUntil(installShell())});
self.addEventListener('message',event=>{if(event.data?.type==='GRITY_APPLY_UPDATE')self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(CACHE_PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})())});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
  if(request.mode==='navigate'&&(url.pathname===SCOPE.pathname||url.pathname===new URL('index.html',SCOPE).pathname||url.pathname===new URL('install-grity.html',SCOPE).pathname||url.pathname===new URL('install-grity',SCOPE).pathname||url.pathname===new URL('iphone',SCOPE).pathname||url.pathname===new URL('iphone.html',SCOPE).pathname)){
    // Serve the complete, internally consistent cached shell even when the network is slow or absent.
    event.respondWith((async()=>{const cache=await caches.open(CACHE),saved=await cache.match(app);if(saved)return saved;return fetch(request)})());return;
  }
  if(allowed.has(url.href))event.respondWith((async()=>{const cache=await caches.open(CACHE),saved=await cache.match(url.href);return saved||fetch(request)})());
});
