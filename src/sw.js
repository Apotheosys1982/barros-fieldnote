const name='fieldnote-shell-'+VERSION

self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name)
 // AI-only workers and WASM are cached on first use, never as guide assets.
 // Preserve previously cached binaries only if they still match this build.
 // A failed installation must leave the last active version untouched.
 try{
   for(const path of FILES){
     if(!OPTIONAL[path]){await c.add(path);continue}
     const prior=await caches.match(path)
     if(!prior)continue
     const hash=await crypto.subtle.digest('SHA-256',await prior.clone().arrayBuffer())
     if(Array.from(new Uint8Array(hash),byte=>byte.toString(16).padStart(2,'0')).join('')===OPTIONAL[path])await c.put(path,prior)
   }
 }catch(e){
   await caches.delete(name)
   throw e
 }
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('fieldnote-shell-')&&key!==name)await caches.delete(key)
 await clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url)
 if(url.origin!==location.origin||e.request.method!=='GET')return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(!FILES.includes(path))return
 e.respondWith((async()=>{
   const c=await caches.open(name)
   const saved=await c.match(path)
   if(saved)return saved
   const r=await fetch(e.request)
   if(r.ok)try{await c.put(path,r.clone())}catch{}
   return r
 })())
})
