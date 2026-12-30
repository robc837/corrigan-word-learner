// Offline support. The app files are cached together under one version; recordings have their own cache.
const APP='app-19400cfdeb',CLIPS='clips-1f919b4792';
const FILES=["./", "install.js", "manifest.webmanifest", "words.json", "clips.json", "fonts/caslon-700.woff2", "fonts/figtree.woff2", "img/icon-192.png", "img/icon-512.png"];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(app|clips)-/.test(n)&&n!==APP&&n!==CLIPS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  if(e.request.mode==='navigate'){const p=await caches.match('./',{cacheName:APP});return p||fetch(e.request)}
  const hit=await caches.match(e.request,{ignoreSearch:true});if(hit)return hit;
  const r=await fetch(e.request);
  if(r.ok&&u.pathname.includes('/clips/')){const c=r.clone();e.waitUntil(caches.open(CLIPS).then(x=>x.put(e.request,c)).catch(()=>{}))}
  return r;
 })());
});
