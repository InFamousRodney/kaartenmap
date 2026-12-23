// Kaartenmap: maakt de app offline bruikbaar. Verhoog VERSION bij elke nieuwe versie.
const VERSION="v15", SHELL="shell-"+VERSION, MEDIA="media-v1";
const FILES=["./","index.html","cards.json","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==MEDIA).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.hostname==="api.tcgdex.net")return;                       // prijzen: altijd vers van het net
  if(u.origin===location.origin){                                // de app zelf: eerst net, anders opgeslagen kopie
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(SHELL).then(c=>c.put(r,cp))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));
    return;
  }
  // kaartplaatjes en lettertypes: eerst opgeslagen kopie, anders ophalen en bewaren
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==="opaque"){const cp=res.clone();caches.open(MEDIA).then(c=>c.put(r,cp))}return res})));
});
