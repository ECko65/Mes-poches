// Moneo : s'ouvre toujours depuis la copie gardée sur le téléphone (même sans internet),
// et récupère la nouvelle version en arrière-plan quand internet est là.
const V='moneo-v11';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const page=()=>caches.open(V).then(c=>c.match('./index.html').then(h=>h||c.match('./')));
function refresh(){return fetch('./index.html',{cache:'no-cache'}).then(res=>{if(res.ok&&!res.redirected)return caches.open(V).then(c=>c.put('./index.html',res))}).catch(()=>{})}
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 if(r.mode==='navigate'){
  // la page : copie du téléphone tout de suite, mise à jour discrète en arrière-plan
  e.respondWith(page().then(hit=>{if(hit){e.waitUntil(refresh());return hit}
   return fetch(r).then(res=>{if(res.ok&&!res.redirected){const c=res.clone();caches.open(V).then(x=>x.put('./index.html',c))}return res})}));return}
 // le reste (polices, icônes) : copie du téléphone d'abord, sinon internet
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>new Response('',{status:504}))));
});
