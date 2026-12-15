// Kitchen Karnage Khaos: serves the saved offline copy when there is one.
const C='karnage-offline-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url)}catch(_){return}
 if(u.pathname.endsWith('version.txt')||u.pathname.endsWith('sw.js')||/script\.google|googleusercontent|peerjs\.com/.test(u.hostname))return;
 e.respondWith((async()=>{try{const c=await caches.open(C),nav=r.mode==='navigate';
   let hit=await c.match(r.url,{ignoreSearch:nav||u.origin===self.location.origin});if(!hit&&nav)hit=await c.match('./');
   if(hit){const rg=r.headers.get('range');if(rg&&hit.status===200&&hit.type!=='opaque'){const m=/bytes=(\d+)-(\d*)/.exec(rg);if(m){const b=await hit.blob(),s=+m[1],en=m[2]?Math.min(+m[2],b.size-1):b.size-1;
      return new Response(b.slice(s,en+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream','Content-Range':'bytes '+s+'-'+en+'/'+b.size,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}})}}
    return hit}}catch(_){}
  return fetch(r)})())});
