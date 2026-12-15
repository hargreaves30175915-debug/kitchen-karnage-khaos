// Kitchen Karnage Khaos: serves the saved offline copy when there is one, and keeps that copy up to date by itself.
const C='karnage-offline-v1',MARK='kk-saved-version';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim().then(()=>refresh()).catch(()=>{})));
const bust=u=>{const x=new URL(u);x.searchParams.set('_',Date.now());return x.href};
let last=0;
async function refresh(){const now=Date.now();if(now-last<45000)return;last=now;
 try{const c=await caches.open(C);if(!(await c.match('./')))return;
  const vr=await fetch(bust(new URL('version.txt',self.registration.scope).href),{cache:'no-store'});if(!vr.ok)return;const v=(await vr.text()).trim();if(!v)return;
  const m=await c.match(MARK),have=m?(await m.text()).trim():'';if(have===v)return;
  const pr=await fetch(bust(new URL('index.html',self.registration.scope).href),{cache:'no-store'});if(!pr.ok)return;const t=await pr.text();
  if(t.indexOf('KK_BUILD="'+v+'"')<0)return;
  const mk=()=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});
  await c.put('./',mk());await c.put('index.html',mk());await c.put(MARK,new Response(v));
  const cl=await self.clients.matchAll({type:'window'});for(const w of cl)w.postMessage({kk:'updated',v})}catch(_){}}
self.addEventListener('message',e=>{if(e.data&&e.data.kk==='refresh'){last=0;e.waitUntil(refresh())}});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;let u;try{u=new URL(r.url)}catch(_){return}
 if(u.pathname.endsWith('version.txt')||u.pathname.endsWith('sw.js')||/script\.google|googleusercontent|peerjs\.com/.test(u.hostname))return;
 const own=u.origin===self.location.origin,nav=r.mode==='navigate';
 if(own&&!nav&&(r.cache==='reload'||r.cache==='no-store'||u.searchParams.has('fresh'))){e.respondWith(fetch(bust(r.url),{cache:'no-store'}));return}
 e.respondWith((async()=>{try{const c=await caches.open(C);
   let hit=await c.match(r.url,{ignoreSearch:nav||own});if(!hit&&nav)hit=await c.match('./');
   if(hit){if(nav)e.waitUntil(refresh());const rg=r.headers.get('range');if(rg&&hit.status===200&&hit.type!=='opaque'){const m=/bytes=(\d+)-(\d*)/.exec(rg);if(m){const b=await hit.blob(),s=+m[1],en=m[2]?Math.min(+m[2],b.size-1):b.size-1;
      return new Response(b.slice(s,en+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream','Content-Range':'bytes '+s+'-'+en+'/'+b.size,'Content-Length':String(en-s+1),'Accept-Ranges':'bytes'}})}}
    return hit}}catch(_){}
  return fetch(r)})())});
