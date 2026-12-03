const CACHE='bohoka-static-v11';
const ASSETS=['./','./index.html','./style.css?v=11','./app.js?v=11','./manifest.json','./icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).catch(()=>{}).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('bohoka-static-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(request.mode==='navigate'){
  event.respondWith(fetch(request).then(response=>{
   if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put('./index.html',response.clone()));
   return response;
  }).catch(()=>caches.match('./index.html')));
  return;
 }
 if(/\\.(?:css|js|json|svg)$/.test(url.pathname)){
  event.respondWith(fetch(request).then(response=>{
   if(response&&response.ok)caches.open(CACHE).then(cache=>cache.put(url.pathname,response.clone()));
   return response;
  }).catch(async()=>{const cached=await caches.match(url.pathname);return cached||Response.error();}));
 }
});