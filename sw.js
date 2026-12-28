const C='tvcn-v5-ai-v1';
const SHELL=["/offline.html","/en/offline.html","/en/404.html"];
const CORE=['/','/offline.html','/en/offline.html','/assets/v5.css','/assets/tokens.css','/assets/v5.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL).catch(()=>{})).then(()=>Promise.all(CORE.map(u=>caches.open(C).then(c=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('tvcn-v5-ai-')===0&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(C).then(c=>c.put(req,cp)); } return res; }).catch(()=>caches.match(req).then(hit=>hit||caches.match(url.pathname.indexOf('/en/')===0?'/en/offline.html':'/offline.html')))));
    return;
  }
  if(url.pathname.indexOf('/assets/')===0){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(C).then(c=>c.put(req,cp)); } return res; })));
  }
});
self.addEventListener('message',e=>{ if(e.data==='SKIP_WAITING') self.skipWaiting(); });
