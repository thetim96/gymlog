const prefix='gymlog-'+self.registration.scope+'-',version=prefix+'11';
const files=['./','./index.html','./manifest.webmanifest','./192.png','./180.png','./512.png'];
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(files.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{
 const cache=await caches.open(version);
 try{
 const res=await Promise.race([fetch(req),new Promise((_,fail)=>setTimeout(()=>fail(Error()),3200))]);
 if(res.ok){if(files.some(f=>new URL(f,self.registration.scope).href===req.url))await cache.put(req,res.clone()).catch(()=>{});return res}
 return await cache.match(req,{ignoreSearch:true})||res
 }catch{return await cache.match(req,{ignoreSearch:true})||(req.mode==='navigate'?await cache.match('./index.html'):Response.error())}
 })())
};
