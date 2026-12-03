const CACHE='bohoka-static-v10';
const ASSETS=['./','./index.html','./style.css','./app.js','./manifest.json','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bohoka-static-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 // Never intercept Supabase, CDNs, or other cross-origin requests.
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{
   if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put('./index.html',response.clone()));
   return response;
  }).catch(()=>caches.match('./index.html')));
  return;
 }
 if(/\.(?:css|js|json|svg)$/.test(url.pathname)){
  event.respondWith(caches.open(CACHE).then(async cache=>{
   const key=new Request(url.origin+url.pathname);
   const cached=await cache.match(key);
   const network=fetch(request).then(response=>{
    if(response&&response.ok)cache.put(key,response.clone());
    return response;
   });
   return cached||network.catch(()=>Response.error());
  }));
 }
});
