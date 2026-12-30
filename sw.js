/* Trzyma całą aplikację w telefonie, żeby działała bez internetu. */
const WERSJA='ewg-9c0d51f07b37', PLIKI=["./","baloo-2-latin-600-normal.woff2","baloo-2-latin-700-normal.woff2","baloo-2-latin-800-normal.woff2","baloo-2-latin-ext-600-normal.woff2","baloo-2-latin-ext-700-normal.woff2","baloo-2-latin-ext-800-normal.woff2","czcionki.css","ikona-192.png","ikona-512.png","ikona-maska-512.png","manifest.webmanifest","nunito-latin-500-normal.woff2","nunito-latin-700-normal.woff2","nunito-latin-800-normal.woff2","nunito-latin-ext-500-normal.woff2","nunito-latin-ext-700-normal.woff2","nunito-latin-ext-800-normal.woff2","start.js","tresc-af329e2d2abb.bin"];
self.addEventListener('install',e=>e.waitUntil(caches.open(WERSJA).then(c=>c.addAll(PLIKI.map(p=>new Request(p+'?w='+WERSJA,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ewg-')&&n!==WERSJA).map(n=>caches.delete(n)))).then(()=>self.clients.claim()).then(()=>{odswiezStare()})));
/* Strona sprzed 27.12.2026 nie umie odświeżyć się sama, więc robi to za nią ten plik.
   Nie wolno na to czekać w activate: nawigacja czeka na koniec activate i całość by się zawiesiła. */
const sama=c=>new Promise(ok=>{const m=new MessageChannel();m.port1.onmessage=()=>ok(true);setTimeout(()=>ok(false),3000);c.postMessage('sama?',[m.port2])});
const odswiezStare=async()=>{ for(const c of await self.clients.matchAll({type:'window'})) if(!await sama(c)) await c.navigate(self.registration.scope+'?w='+WERSJA).catch(()=>{}) };
self.addEventListener('fetch',e=>{ if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(WERSJA).then(async c=>(await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true}))||fetch(e.request))) });
