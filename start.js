'use strict';
/* Otwiera zaszyfrowaną paczkę z aplikacją. Hasła nie ma w kodzie i nigdzie się go nie wysyła. */
(async()=>{
const PACZKA='tresc-282c7a89ca3e.bin', $=i=>document.getElementById(i);
const naZadanie=r=>new Promise((ok,zle)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>zle(r.error)});
const sejf=async(tryb,co)=>{const o=indexedDB.open('etykieta-klucz',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');const b=await naZadanie(o);try{return await naZadanie(co(b.transaction('k',tryb).objectStore('k')))}finally{b.close()}};
self.__WERSJA='30 grudnia 2026 17:50';
/* Aktualizacja bez zamykania aplikacji: telefon sprawdza nową wersję przy każdym powrocie do aplikacji i co godzinę.
   Wczytuje ją od razu, a w trakcie ćwiczenia dopiero po wyjściu z niego, żeby nic nie zginęło. */
if('serviceWorker' in navigator){ const sw=navigator.serviceWorker, byla=!!sw.controller; let nowa=false, rej=null;
  const zajeta=()=>/^#(sesja|gra-)/.test(location.hash)||[...document.querySelectorAll('textarea,input[type=password],input:not([type])')].some(x=>x.value&&x===document.activeElement);
  const wczytaj=()=>{ if(nowa&&!zajeta()){ nowa=false; location.reload() } }, sprawdz=()=>{ if(!document.hidden) rej?.update().catch(()=>{}) };
  sw.addEventListener('controllerchange',()=>{ if(byla){ nowa=true; wczytaj() } });
  sw.onmessage=e=>{ if(e.data==='sama?') e.ports[0].postMessage('tak') };
  addEventListener('hashchange',()=>setTimeout(wczytaj,50)); document.addEventListener('visibilitychange',()=>{ sprawdz(); wczytaj() });
  document.addEventListener('focusout',()=>setTimeout(wczytaj,300)); setInterval(sprawdz,36e5);
  sw.register('sw.js',{updateViaCache:'none'}).then(r=>{rej=r}).catch(()=>{}) }
const brama=$('brama'), blad=t=>{$('blad').textContent=t};
/* paczka: 4 bajty liczby iteracji, 16 bajtów soli, 12 bajtów IV, szyfrogram */
let dane; const pobierz=async()=>{ if(dane) return dane; const r=await fetch(PACZKA); if(!r.ok) throw Error('siec'); return dane=new Uint8Array(await r.arrayBuffer()) };
const norm=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
async function klucz(h){ const d=await pobierz(), it=new DataView(d.buffer).getUint32(0);
  const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(norm(h)),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:d.slice(4,20),iterations:it},m,{name:'AES-GCM',length:256},false,['decrypt']) }
async function otworz(k){ const d=await pobierz(); return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(20,32)},k,d.slice(32))) }
/* Obrazki galerii: osobne zaszyfrowane pliki, trzymane w telefonie w swoim schowku, niezależnie od wersji aplikacji. */
function obrazy(k,mapa){ const pl=Object.values(mapa), skrzynka=caches.open('obr-ewg'), czeka={};
  const wez=f=>czeka[f]||(czeka[f]=(async()=>{ const c=await skrzynka.catch(()=>null); let r=await c?.match('o/'+f); if(!r){ r=await fetch('o/'+f); if(!r.ok) throw Error('siec'); await c?.put('o/'+f,r.clone()).catch(()=>{}) } return new Uint8Array(await r.arrayBuffer()) })().finally(()=>{delete czeka[f]}));
  const odszyfruj=async n=>{ const d=await wez(mapa[n]); return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.slice(0,12)},k,d.slice(12))) };
  const adres=b=>URL.createObjectURL(new Blob([b],{type:'image/webp'})), o={stan:{jest:0,ile:pl.length}, duzy:async n=>adres(await odszyfruj(n)),
    async mini(){ const b=await odszyfruj('*'), n=new DataView(b.buffer).getUint32(0); let p=4+n; const w={}; for(const [x,dl] of JSON.parse(new TextDecoder().decode(b.slice(4,4+n)))){ w[x]=adres(b.slice(p,p+dl)); p+=dl } return w }};
  /* w tle, po otwarciu aplikacji, zapisuje w telefonie brakujące obrazki i usuwa nieużywane */
  let idzie=false; const zapiszWszystkie=async()=>{ if(idzie) return; idzie=true; try{ const c=await skrzynka; const jest=new Set((await c.keys()).map(r=>r.url.split('/').pop()));
      for(const f of jest) if(!pl.includes(f)) await c.delete('o/'+f);
      const powiedz=()=>dispatchEvent(new Event('obrazki-stan')); o.stan.jest=pl.filter(f=>jest.has(f)).length; powiedz();
      for(const f of pl) if(!jest.has(f)){ await wez(f); o.stan.jest++; powiedz() } }catch(e){} idzie=false };
  setTimeout(zapiszWszystkie,2500); addEventListener('online',zapiszWszystkie); document.addEventListener('visibilitychange',()=>{if(!document.hidden&&o.stan.jest<pl.length)zapiszWszystkie()});
  return o }
function uruchom(b,k){ /* 4 bajty długości spisu, spis JSON, pliki */
  const n=new DataView(b.buffer).getUint32(0), spis=JSON.parse(new TextDecoder().decode(b.slice(4,4+n))); let p=4+n; const pl={}, obr={};
  for(const [nazwa,dl,typ] of spis){ const c=b.slice(p,p+dl); p+=dl; if(typ==='text') pl[nazwa]=new TextDecoder().decode(c); else obr[nazwa.replace('img/','')]=URL.createObjectURL(new Blob([c],{type:typ})) }
  self.__OBR=obr; self.__OBRAZY=obrazy(k,JSON.parse(pl.mapa)); brama.remove(); $('zamek').remove();
  const st=document.createElement('style'); st.textContent=pl['styl.css']; document.head.append(st);
  document.body.insertAdjacentHTML('beforeend','<main id="ekran"></main><nav id="pasek" aria-label="Menu"></nav>');
  const s=document.createElement('script'); s.textContent=['baza.js','pytania.js','silnik.js','podpowiedzi.js','wzory.js','galeria.js','cwicz.js','app.js'].map(x=>pl[x]).join('\n;\n'); document.body.append(s);
  navigator.storage?.persist?.().catch(()=>{}) }
brama.onsubmit=async e=>{ e.preventDefault(); const g=brama.querySelector('button'), h=$('haslo').value; if(!norm(h)) return blad('Wpisz hasło.');
  g.disabled=true; g.textContent='Otwieram…'; blad(''); let k,b;
  try{ await pobierz() }catch(x){ blad('Nie mogę pobrać aplikacji. Sprawdź internet i spróbuj jeszcze raz.') }
  if(dane) try{ k=await klucz(h); b=await otworz(k) }catch(x){ blad('To nie to hasło. Sprawdź litery i spróbuj jeszcze raz.') }
  g.disabled=false; g.textContent='Otwórz';
  if(b){ try{ await sejf('readwrite',s=>s.put(k,'k')) }catch(x){} uruchom(b,k) } };
$('pokaz').onchange=e=>{$('haslo').type=e.target.checked?'text':'password'};
let k=null; try{ k=await sejf('readonly',s=>s.get('k')) }catch(x){}
if(k){ let b=null; try{ b=await otworz(k) }catch(x){ if(!dane) blad('Nie mogę pobrać aplikacji. Sprawdź internet i otwórz ją ponownie.') } if(b) return uruchom(b,k) }
brama.hidden=false;
})();
