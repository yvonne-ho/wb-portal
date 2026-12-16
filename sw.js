const version='wb-portal-v1'
const shell=['./index.html','./manifest.webmanifest','./hills.png','./data.json','./content.json',
 ...[180,192,512,'maskable-512'].map(n=>'./icon-'+n+'.png')]
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('wb-portal-')&&k!==version).map(k=>caches.delete(k)))).then(()=>clients.claim()))
self.onfetch=e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
  const c=await caches.open(version)
  const nav=r.mode==='navigate', key=nav?'./index.html':r
  const cached=await c.match(key)
  if(cached&&!nav&&!/\/(data|content)\.json$/.test(r.url))return cached
  try{
   const res=await fetch(r)
   if(res.ok){
    if(!nav||res.headers.get('content-type')?.includes('text/html'))await c.put(key,res.clone())
    return res
   }
   return cached||res
  }catch(err){if(cached)return cached;throw err}
 })())
}
