const CACHE='bohoka-static-v50';
const ASSETS=['./','./index.html','./style.css','./app.js','./manifest.json','./icon.svg'];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await Promise.all(ASSETS.map(async asset=>{
   try{const response=await fetch(asset,{cache:'reload'});if(response.ok)await cache.put(asset,response);}catch(error){console.warn('BOHOKA cache skipped:',asset,error);}
  }));
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('bohoka-static-')&&key!==CACHE).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;

 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE);await cache.put('./index.html',response.clone());}
    return response;
   }catch(error){return (await caches.match('./index.html'))||Response.error();}
  })());
  return;
 }

 if(/\.(?:css|js|json|svg)$/.test(url.pathname)){
  event.respondWith((async()=>{
   try{
    const response=await fetch(request);
    if(response.ok){const cache=await caches.open(CACHE);await cache.put(url.pathname,response.clone());}
    return response;
   }catch(error){return (await caches.match(url.pathname))||Response.error();}
  })());
 }
});