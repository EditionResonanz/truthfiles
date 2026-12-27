/* Truth Files – Stimmen voraus (/lp/voraus/voraus.js, 27.12.2026)
   Die Aufnahmen liegen in Sammeldateien von mehreren hundert Kilobyte. Bisher holte der Spieler erst beim Antippen den Kopf der Datei und dann die Stelle darin:
   zwei bis vier Wege durchs Netz, bei schwachem Empfang ein bis fünf Sekunden Stille, dazu viel Ton, den niemand hört.
   Hier kommt nur der Satz selbst (Range-Anfrage, meist 40 bis 200 KB) und spielt ab dem ersten Paket, während der Rest noch lädt (MediaSource).
   Ist das Netz langsam, liegt außerdem schon bereit, was als Nächstes gesprochen werden kann.
   Nur in Chrome und seinen Verwandten samt Android-App, dort geprüft. Safari und Firefox laden wie bisher.
   hol(schluessel,teil,v,dauer)  → fertiges Stück {src,off,end,d,vor:1}, ein Versprechen darauf oder null (dann lädt der Spieler wie bisher)
   gleich([[…]])                 → dieser Satz kommt sicher gleich (Denkpause im Verhör)
   aus(v,hart)                   → dieses Stück kam nicht: die Sammeldatei bleibt auf dem alten Weg, nach dem dritten echten Abspielfehler (hart) alles
   Die Seite sagt über tfVorausCtx() → [[schluessel,teil,v,dauer],…], was als Nächstes kommen kann, das Wichtigste zuerst.
   Fehlt diese Datei, läuft jede Seite wie vorher. */
(()=>{'use strict';
if(window.tfVoraus||!/Chrome\/\d/.test(navigator.userAgent)||!window.MediaSource||!window.AbortController)return;
try{if(!MediaSource.isTypeSupported('audio/mpeg'))return}catch(e){return}
const VORLAUF=.16,NACHLAUF=.6,LANG=27,MAX=40,FREI=1.5e6,LAHM=230;
const ST=new Map(),KB={},GAR={};let tot=false,fehl=0,laeuft=null,strom=null,uhr=0,voll=0,genutzt=0,weg1=0,jetzt='';
const RATE=[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320],HZ=[44100,48000,32000];
/* MPEG 1, Layer III: Takt und Länge eines Rahmens */
function rahmen(b,i){if(i+4>b.length||b[i]!==255||(b[i+1]&254)!==250)return null;const r=RATE[b[i+2]>>4],h=HZ[b[i+2]>>2&3];return r&&h?{r,h,n:Math.floor(144e3*r/h)+(b[i+2]>>1&1)}:null}
function erster(b){for(let i=0;i<Math.min(b.length-4,7000);i++){const a=rahmen(b,i);if(!a)continue;let j=i,g=0;while(g<4){const q=rahmen(b,j);if(!q||q.r!==a.r)break;j+=q.n;g++}if(g===4)return{i,...a}}return null}
/* Welcher Rahmen der Datei ist das? Vor dem ersten liegen 45 Bytes Kopf, bei manchen Dateien 5847. Die Rahmen sind gleich lang, also verrät die Lage den Kopf.
   Passt beides nicht genau, bleibt die Datei auf dem alten Weg: lieber später als falsch geschnitten. */
function nummer(p,f){const l=144e3*f.r/f.h;let o=null;for(const k of[45,5847]){const n=(p-k)/l,a=Math.abs(n-Math.round(n))*l;if(n>-.01&&a<3&&(!o||a<o.a))o={n:Math.round(n),a}}return o}
/* Fall 1 bis 3 deutsch, englisch, französisch in 128 kbit/s, der Rest in 96; stimmt es nicht, lernt lies() es je Datei */
const kbps=u=>KB[u]||(/audio\/(it|es)\//.test(u)||/^\/fall[4-6]/.test(location.pathname)?96:128);
const weck=x=>x.wach.forEach(f=>f());
async function lies(x,eil){const v=x.v,sig=x.c.signal;for(let mal=0;mal<2;mal++){const r=kbps(v.src),bs=r*125,a=Math.max(0,Math.floor(45+(v.off-VORLAUF)*bs)),z=Math.ceil(45+(v.off+x.dur+NACHLAUF)*bs);
    const t0=performance.now(),q=await fetch(v.src,{headers:{Range:'bytes='+a+'-'+z},signal:sig,priority:eil?'high':'low'});
    const w=performance.now()-t0;weg1=weg1?weg1*.6+w*.4:w;
    if(q.status===416){KB[v.src]=r===128?96:128;continue}
    if(q.status!==206){try{q.body&&q.body.cancel()}catch(e){}throw Error('ohne Range')}
    const le=q.body&&q.body.getReader?q.body.getReader():null;let vorn=new Uint8Array(0),falsch=false;
    const nimm=b=>{voll+=b.length;x.n+=b.length;if(x.kopf)return void x.t.push(b);
      const w=new Uint8Array(vorn.length+b.length);w.set(vorn);w.set(b,vorn.length);vorn=w;const f=erster(w);if(!f)return;
      if(f.r!==r){falsch=true;KB[v.src]=f.r;return}
      const n=nummer(a+f.i,f);if(!n)throw Error('Lage');
      /* Der erste Rahmen der Datei trägt nur Angaben und fliegt raus. Die ersten 1105 Werte (25 ms) schneidet der Spieler dort weg, im Stück nicht. d = Zeit in der Datei, bei der das Stück beginnt */
      x.d=((n.n||1)-1)*1152/f.h-1105/f.h;x.t.push(w.subarray(n.n?f.i:f.i+f.n));x.kopf=1;x.da(1)};
    if(le)for(;;){const{done,value}=await le.read();if(done)break;nimm(value);if(falsch)break;weck(x)}else nimm(new Uint8Array(await q.arrayBuffer()));
    if(falsch){if(le)le.cancel().catch(()=>{});genutzt+=x.n;x.n=0;continue}
    if(!x.kopf)throw Error('kein Ton');return}
  throw Error('Takt')}
const teil=(x,src)=>({src,off:x.v.off-x.d,end:x.v.off-x.d+x.dur,d:x.d,vor:1,von:x.v.src,pack:x.v.src.split('/').pop()});
function lade(k,v,dur,eil){const x={k,v,dur,c:new AbortController(),t:[],n:0,d:0,kopf:0,s:null,zu:0,wach:[]};ST.set(k,x);x.auf=new Promise(r=>x.da=r);
  x.p=lies(x,eil).then(()=>{x.s=teil(x,URL.createObjectURL(new Blob(x.t,{type:'audio/mpeg'})));x.zu=1;if(x.g)genutzt+=x.n;weck(x);x.wach=[];raeume();return x.s},
    e=>{ST.delete(k);const m=e&&e.message;if(m==='Lage'||m==='kein Ton'||m==='Takt')GAR[v.src]=1;if(m==='ohne Range')tot=true;x.zu=2;genutzt+=x.n;x.da(0);weck(x);x.wach=[];return null});return x}
/* Spielt schon, während der Rest noch kommt */
function fluss(x){const ms=new MediaSource(),src=URL.createObjectURL(ms);let j=0,sb=null;
  const pump=()=>{if(!sb||sb.updating||ms.readyState!=='open')return;try{if(j<x.t.length)sb.appendBuffer(x.t[j++]);else if(x.zu)x.zu===2?ms.endOfStream('network'):ms.endOfStream()}catch(e){}};
  ms.addEventListener('sourceopen',()=>{URL.revokeObjectURL(src);try{sb=ms.addSourceBuffer('audio/mpeg');/* Ohne Länge kann der Spieler nur bis zum schon Geladenen springen und finge zu früh an */ms.duration=x.v.off-x.d+x.dur+NACHLAUF;sb.addEventListener('updateend',pump);pump()}catch(e){try{ms.endOfStream('decode')}catch(e){}}},{once:true});x.wach.push(pump);return teil(x,src)}
function raeume(){if(ST.size<=MAX)return;for(const[k,x]of ST){if(ST.size<=MAX)break;if(k===jetzt||!x.s)continue;URL.revokeObjectURL(x.s.src);ST.delete(k)}}
function nutz(x){if(!x.g){x.g=1;if(x.s)genutzt+=x.n}ST.delete(x.k);ST.set(x.k,x);jetzt=x.k}
function hol(key,i,v,dur){if(tot||!v||!v.end||GAR[v.src])return null;const k=v.src+'|'+key+'|'+i;let x=ST.get(k);if(laeuft!==x)halt();
  if(strom!==x)weg(strom);strom=null;
  if(x&&x.s){nutz(x);bald(60);return x.s}
  if(!x)x=lade(k,v,dur,1);
  laeuft=null;strom=x;x.p.then(()=>{if(strom===x){strom=null;bald(60)}});
  return new Promise(r=>{let da=0;const w=s=>{if(da)return;da=1;clearTimeout(h);if(s)nutz(x);r(s||null)},h=setTimeout(()=>{weg(x);w(null)},7000);
    x.auf.then(ok=>w(ok?x.s||fluss(x):null))})}
/* Selbst abgebrochen heißt: braucht keiner mehr. Das darf dem Spieler nicht als Fehler gemeldet werden */
function weg(x){if(x&&!x.zu){x.wach=[];try{x.c.abort()}catch(e){}}}
/* Dieser Satz kommt sicher, gleich nach der Denkpause: jetzt schon holen, in jedem Netz */
function gleich(L){const[key,i,v,dur]=L&&L[0]||[];if(tot||!v||!v.end||GAR[v.src])return;const k=v.src+'|'+key+'|'+i;if(ST.has(k))return;halt();const x=laeuft=lade(k,v,dur,1);x.p.then(()=>{if(laeuft===x){laeuft=null;bald(60)}})}
function halt(){const x=laeuft;laeuft=null;weg(x)}
/* Im Voraus nur, wenn es etwas bringt (mehr als LAHM ms bis zum ersten Paket), und nie mehr als FREI Bytes, die noch keiner gehört hat: Wer wenig hört, lädt wenig */
const darf=()=>{const n=navigator.connection||{};return !tot&&!strom&&!laeuft&&!document.hidden&&!n.saveData&&n.effectiveType!=='slow-2g'&&(weg1?weg1>LAHM:n.rtt>LAHM)&&voll-genutzt<FREI};
function weiter(){clearTimeout(uhr);if(!darf())return;let L=[];try{L=window.tfVorausCtx?window.tfVorausCtx()||[]:[]}catch(e){}
  for(const[key,i,v,dur]of L){if(!v||!v.end||dur>LANG||GAR[v.src])continue;const k=v.src+'|'+key+'|'+i;if(ST.has(k))continue;const x=laeuft=lade(k,v,dur,0);x.p.then(()=>{if(laeuft===x){laeuft=null;bald(30)}});return}}
function bald(ms){clearTimeout(uhr);uhr=setTimeout(weiter,ms==null?350:ms)}
document.addEventListener('click',()=>bald(),true);document.addEventListener('visibilitychange',()=>{if(!document.hidden)bald()});addEventListener('pagehide',halt);
window.tfVoraus={hol,bald,gleich,aus(v,hart){if(v&&v.von)GAR[v.von]=1;if(hart&&++fehl>2)tot=true;halt()},stand:()=>({stuecke:ST.size,geladen:voll,genutzt,tot,fehl,weg:Math.round(weg1),takt:{...KB},gar:Object.keys(GAR)})};
bald(1500)})();
