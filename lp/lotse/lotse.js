/* Truth Files – „Der Lotse“ (lotse.js), Fall 2, die Festnahme auf der Rosemount.
   Der Spieler setzt die Lotsenmütze auf, geht im Nebel die Reling entlang, findet unter den Reisenden den Mann ohne Bart und Brille
   und nimmt vor ihm die Mütze ab. Dann erkennt er, wer vor ihm steht.
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor.

   tfLotse.vor(ac,lang)   Bilder, Klänge und Stimme schon vorher holen
   tfLotse.geht()         kann das Gerät die Szene zeigen?
   tfLotse.bereit()       … und sind alle Bilder da?
   tfLotse.spiele(o)      Promise mit 'gut' (selbst gemacht), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'
        o = {lang, uhr (Zeile oben links), titel, text (VERHAFTUNG.x aus der Akte), gross, ton:()=>({v,a,f}), ac}
   tfLotse.laeuft()       läuft sie gerade? */
(()=>{'use strict';
if(window.tfLotse)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/lotse/lotse.js').replace(/[^/]*$/,'');
const SPR=['de','en','fr','it','es'],{hypot,min,max,sin,exp,abs,round,random}=Math;
/* Sechs Stücke der Aufnahme je Sprache: Anfang und Dauer in Sekunden */
const ZT={de:[[0.13,2.5],[2.93,4.0],[7.23,3.87],[11.4,2.7],[14.4,1.36],[16.06,3.81]],en:[[0.13,2.38],[2.81,3.04],[6.15,3.46],[9.91,2.82],[13.03,1.89],[15.22,4.0]],fr:[[0.13,2.16],[2.59,3.78],[6.67,4.49],[11.46,3.12],[14.88,1.57],[16.75,4.21]],it:[[0.13,2.26],[2.69,3.92],[6.91,4.91],[12.12,2.73],[15.15,1.18],[16.63,3.75]],es:[[0.13,2.58],[3.01,4.49],[7.8,4.63],[12.73,2.92],[15.95,2.35],[18.6,4.65]]};
/* Maße aus den Gemälden (bau/bilder.py): Gesicht des Doktors, Plätze an der Reling */
const MASSE={m:{f:[328,185,245,342]},l:[{x:330,h:500,e:0.08},{x:715,h:545,e:0.083},{x:1085,h:505,e:0.08},{x:1800,h:545,e:0.117}],mx:1445,mh:470};

/* ---------- Aufgaben: DE, EN, FR, IT, ES. Was der Erzähler spricht, kommt aus der Akte ---------- */
const T={
 auf:['Setz die Lotsenmütze auf. Zieh sie nach oben.','Put on the pilot’s cap. Pull it up.','Mets la casquette du pilote. Tire-la vers le haut.','Mettiti il berretto del pilota. Tiralo verso l’alto.','Ponte la gorra del práctico. Súbela.'],
 such:['Such Dr. Prewitt: ohne Bart, ohne Brille. Zieh zur Seite und tippe ihn an.','Find Dr Prewitt: no beard, no spectacles. Drag sideways and tap him.','Cherche le Dr\u00a0Prewitt\u00a0: sans barbe, sans lunettes. Glisse sur le côté et touche-le.','Cerca il dottor Prewitt: senza barba, senza occhiali. Scorri di lato e toccalo.','Busca al doctor Prewitt: sin barba, sin anteojos. Desliza hacia un lado y tócalo.'],
 ab:['Zeig ihm, wer du bist. Zieh die Mütze nach unten.','Show him who you are. Pull the cap down.','Montre-lui qui tu es. Tire la casquette vers le bas.','Fagli vedere chi sei. Tira il berretto verso il basso.','Muéstrale quién eres. Baja la gorra.'],
 n0:['Ein weißer Vollbart. Das ist er nicht.','A full white beard. That is not him.','Une grande barbe blanche. Ce n’est pas lui.','Una folta barba bianca. Non è lui.','Una barba blanca y espesa. No es él.'],
 n1:['Jung, rotblond, mit Brille. Das ist er nicht.','Young, red-haired, with spectacles. That is not him.','Jeune, roux, avec des lunettes. Ce n’est pas lui.','Giovane, rossiccio, con gli occhiali. Non è lui.','Joven, pelirrojo, con anteojos. No es él.'],
 n2:['Ein mächtiger Schnurrbart. Das ist er nicht.','A mighty moustache. That is not him.','Une moustache imposante. Ce n’est pas lui.','Un paio di baffi imponenti. Non è lui.','Un bigote imponente. No es él.'],
 n3:['Backenbart und Monokel. Das ist er nicht.','Side whiskers and a monocle. That is not him.','Des favoris et un monocle. Ce n’est pas lui.','Basettoni e monocolo. Non è lui.','Patillas y monóculo. No es él.'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
const KLANG=['see','horn','stoff1','stoff2'],BILDER=['deck.webp','l0.webp','l1.webp','l2.webp','l3.webp','m0.webp','m1.webp','muetze.webp'],BI={};
const klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),misch=(a,b,t)=>a+(b-a)*t;
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n;return i}

/* ---------- Klang: Wasser an der Bordwand, ein Nebelhorn, der Stoff der Mütze; dazu die Stimme aus der Akte ---------- */
const Ton={ac:null,buf:{},holt:{},aus:null,red:null,bett:null,
 an(ac,l){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};this.bett=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  for(const n of[...KLANG,l])if(!this.holt[n])this.holt[n]=(async()=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){this.holt[n]=null}})()},
 spiel(n,v,r){const A=this.ac,b=this.buf[n],p=O?O.pegel('f'):0;if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=r||1;g.gain.value=v*p;q.connect(g);g.connect(this.aus);q.start()}catch(e){}},
 see(){const A=this.ac,b=this.buf.see;if(!A||!O||A.state!=='running')return;const z=document.hidden?0:.5*(O.pegel('a')||0);if(!this.bett){if(!b||!(z>0))return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.loop=true;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start(0,random()*b.duration*.8);this.bett={q,g}}catch(e){return}}this.bett.g.gain.setTargetAtTime(z,A.currentTime,.8)},
 seeAus(){const k=this.bett;this.bett=null;if(k)try{const c=this.ac.currentTime;k.g.gain.cancelScheduledValues(c);k.g.gain.setTargetAtTime(0,c,.25);k.q.stop(c+1.6)}catch(e){}},
 /* Stück i der Aufnahme; gibt die Dauer in Sekunden zurück, 0 heißt: Es spricht niemand */
 sprich(i){const A=this.ac,b=this.buf[SPR[nr()]],p=O?O.pegel('v'):0,z=ZT[SPR[nr()]][i];this.still();if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return 0;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime+.02;q.buffer=b;g.gain.setValueAtTime(p,c);q.connect(g);g.connect(A.destination);q.start(c,z[0],z[1]);this.red={q,g};return z[1]}catch(e){return 0}},
 still(){const r=this.red;this.red=null;if(r)try{const c=this.ac.currentTime;r.g.gain.cancelScheduledValues(c);r.g.gain.setValueAtTime(r.g.gain.value,c);r.g.gain.linearRampToValueAtTime(0,c+.09);r.q.stop(c+.1)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData),sprache=l=>SPR.includes(l)?l:'en';
function vor(ac,l){if(spart())return;BILDER.forEach(bild);Ton.an(ac,sprache(l));try{document.fonts.load('17px "Special Elite"','a')}catch(e){}}
const bereit=()=>!spart()&&!O&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche wie in den anderen Spielszenen: oben die Aufgabe, unten der Erzähler ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000fa 62%,#000000d9 80%,#0000)}.oben>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold)}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:46px 18px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000b8 42%,#000000ec);opacity:0;transition:opacity .45s}.unten.an{opacity:1}
.satz{width:100%;max-width:calc(620px*var(--f));font:400 calc(18px*var(--f))/1.42 'Special Elite','Courier New',monospace;text-align:center;text-wrap:balance;text-shadow:0 1px 3px #000;display:flex;flex-direction:column;justify-content:flex-end}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zieh 2.4s ease-in-out infinite}@keyframes zieh{0%{transform:none;opacity:0}14%,24%{transform:none;opacity:1}72%{transform:translate(var(--zx),var(--zy));opacity:1}90%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:5s}.sz,.unten{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><p class="satz" aria-live="polite"></p></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';

let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>max(0,SPR.indexOf(O.lang)),tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn,roh)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,roh,ok(){o.wart.delete(w);ok()}})});
const neben=p=>{p.catch(e=>{if(e!==ENDE)throw e})};
addEventListener('unhandledrejection',e=>{if(e.reason===ENDE)e.preventDefault()});
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const e=O.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
function zeile(t){const d=O.d;if(t)d.satz.textContent=t;d.unten.classList.toggle('an',!!t)}
/* Satz i des Erzählers: Text und Stimme zugleich; ohne Stimme bleibt er so lange, wie man zum Lesen braucht */
async function satz(i,rest){const o=O,t=o.saetze[i];zeile(t);const s=Ton.sprich(i);await schlaf(s?s*1000+(rest||350):1100+t.length*52)}

/* ---------- Das Deck: 2048 × 1152 Einheiten, die Augen aller Reisenden auf Höhe des Horizonts ---------- */
const WB=2048,HB=1152,AUGE=578,F=MASSE,MF=F.m.f; // MF: Gesicht in Bildpunkten des Gemäldes (Mitte x, Mitte y, Breite, Höhe)
const kopfH=F.mh/7.4,mk=kopfH/MF[3],LEUTE=[...F.l.map((p,i)=>({...p,i,n:'l'+i+'.webp'})),{x:F.mx,h:F.mh,i:4}].sort((a,b)=>a.x-b.x);
const sicht=()=>{const o=O;return max(o.W/WB/.62,o.H/HB)};
/* So tief reicht der Schirm der Mütze unter die Kopfzeile: Kein Haar darf darunter verschwinden */
const schirmH=()=>min(max(O.W*1.12,520)*240/900,O.H*.3);
function kamera(n){const o=O,H=o.H,W=o.W,ob=o.oh+schirmH()*.26,mi=(ob+H-o.uh*.8)/2,frei=H-ob-o.uh*.8;
 if(n==='D'){const k=sicht(),hb=H/2/k,cy=klemm(AUGE+(H/2-(o.oh+(H-o.oh)*.40))/k,hb,HB-hb);return{k,cx:klemm(o.sx,W/2/k,WB-W/2/k),cy}}
 if(n==='M'||n==='N'){const g=n==='N'?1.16:1,k=min(frei*.60/kopfH,W*.56/(MF[2]*mk),7)*g;return{k,cx:F.mx,cy:AUGE+8+(H/2-mi)/k+kopfH*.10}}
 const p=LEUTE.find(q=>q.i===n),k=max(sicht()*.9,min(frei/(p.h*.62),W/(p.h*.62)));return{k,cx:p.x,cy:AUGE+p.h*.22+(H/2-mi)/k}}
function masse(){const o=O;if(!o)return;const d=o.d,s=d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.5,H/690):W>=600&&H>=800?1.2:1);o.breit=W>=900&&H<820||W>=640&&H<520;s.classList.toggle('breit',o.breit);
 const a=d.aufgabe.textContent,b=d.satz.textContent;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight=d.satz.style.minHeight='';let h=0,u=0;for(const k of['auf','such','ab']){d.aufgabe.textContent=tx(k);h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';for(const t of o.saetze){d.satz.textContent=t;u=max(u,d.satz.offsetHeight)}d.satz.style.minHeight=u+'px';o.oh=d.oben.offsetHeight;o.uh=d.unten.offsetHeight;if(o.oh+o.uh+max(150,H*.40)<=H)break}
 d.aufgabe.textContent=a;d.satz.textContent=b;if(o.ort&&!o.fahrt)o.K=kamera(o.ort);
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`}
const zwischen=(a,b,t)=>{const k=a.k*(b.k/a.k)**t,q=abs(b.k-a.k)<1e-6?t:(1/a.k-1/k)/(1/a.k-1/b.k);return{k,cx:misch(a.cx,b.cx,q),cy:misch(a.cy,b.cy,q)}};
const schirm=(x,y)=>{const o=O,K=o.K;return[(x-K.cx)*K.k+o.W/2,(y-K.cy)*K.k+o.H/2]},welt=(sx,sy)=>{const o=O,K=o.K;return[(sx-o.W/2)/K.k+K.cx,(sy-o.H/2)/K.k+K.cy]};
const fahre=(n,ms)=>{const o=O,a={...o.K};o.ort=n;const id=o.fahrt=(o.fahrtNr=(o.fahrtNr||0)+1);return lauf(ms,t=>{if(o.fahrt===id)o.K=zwischen(a,kamera(n),t)}).then(()=>{if(o.fahrt===id)o.fahrt=0})};

/* ---------- Gerechnetes Beiwerk: Nebelschwaden, Umrisse im Nebelton, unscharfes Deck ---------- */
function rauschen(n,saat){const r=k=>{let s=k;return()=>(s=s*16807%2147483647)/2147483647},v=new Float32Array(n*n);let su=0;
 for(const[g,a]of[[4,1],[8,.55],[16,.3],[32,.14],[64,.06]]){const z=r(saat+g*7919),L=Array.from({length:g*g},z);su+=a;for(let y=0;y<n;y++){const fy=y/n*g,iy=fy|0,ty=weich(fy-iy);for(let x=0;x<n;x++){const fx=x/n*g,ix=fx|0,tx=weich(fx-ix),q=(i,j)=>L[(j%g)*g+i%g];v[y*n+x]+=a*misch(misch(q(ix,iy),q(ix+1,iy),tx),misch(q(ix,iy+1),q(ix+1,iy+1),tx),ty)}}}
 for(let i=0;i<v.length;i++)v[i]/=su;return v}
function beiwerk(){const o=O,D=BI['deck.webp'],k=leinwand(64,36),g=k.getContext('2d',{willReadFrequently:true});g.drawImage(D,0,0,64,36);const d=g.getImageData(8,8,48,9).data,f=[0,0,0];for(let i=0;i<d.length;i++)if(i%4<3)f[i%4]+=d[i]/(d.length/4);o.nb=f.map(v=>round(v));const rgb=o.nb.join();
 const n=256,v=rauschen(n,11),mach=(h,al)=>{const c=leinwand(n,h),q=c.getContext('2d'),I=q.createImageData(n,h);for(let y=0;y<h;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;I.data[i]=min(255,f[0]*1.05+6);I.data[i+1]=min(255,f[1]*1.05+6);I.data[i+2]=min(255,f[2]*1.05+7);I.data[i+3]=255*al(v[(y%n)*n+x],y/h)}q.putImageData(I,0,0);return c};
 o.schwade=mach(256,(r,y)=>stufe(.44,.74,r)*.85*stufe(0,.24,y)*stufe(1,.76,y));o.bank=mach(128,(r,y)=>stufe(.02,.62,y+(r-.5)*.62));
 o.weichD=leinwand(512,288);const w=o.weichD.getContext('2d');w.imageSmoothingQuality='high';w.drawImage(D,0,0,512,288);for(let i=0;i<2;i++){const t=leinwand(256>>i,144>>i);t.getContext('2d').drawImage(o.weichD,0,0,t.width,t.height);w.drawImage(t,0,0,512,288)}
 o.um={};for(const m of['l0','l1','l2','l3','m0']){const b=BI[m+'.webp'],h=min(420,b.naturalHeight),c=leinwand(b.naturalWidth*h/b.naturalHeight,h),q=c.getContext('2d');q.drawImage(b,0,0,c.width,h);q.globalCompositeOperation='source-in';q.fillStyle=`rgb(${rgb})`;q.fillRect(0,0,c.width,h);o.um[m]=c}
 // Der Schirm der Mütze, von unten gesehen: dunkles Leder, vorn am tiefsten
 const s=o.schirmB=leinwand(900,240),q=s.getContext('2d');q.filter='blur(7px)';q.fillStyle='#0b090d';q.beginPath();q.moveTo(-60,-20);q.lineTo(-60,92);q.bezierCurveTo(180,196,720,196,960,92);q.lineTo(960,-20);q.fill();q.filter='blur(3px)';q.strokeStyle='#4b434c66';q.lineWidth=3;q.beginPath();q.moveTo(-60,84);q.bezierCurveTo(180,188,720,188,960,84);q.stroke()}

/* ---------- Greifen, tippen, Tasten ---------- */
function tat(ich){const o=O;o.ruhe=performance.now();o.d.kreis.classList.remove('an');o.wink=0;if(ich)o.eigen=true}
const mw=()=>max(150,min(O.H*.40,300));  // so weit wird die Mütze gezogen
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button||o.f)return;e.preventDefault();o.f={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),los:false,q0:o.q};o.vx=0;if(o.phase){tat();o.auto=null}o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;const dx=e.clientX-f.x,dy=e.clientY-f.y;f.x=e.clientX;f.y=e.clientY;if(!f.los){if(hypot(f.x-f.x0,f.y-f.y0)<6)return;f.los=true;if(o.phase==='auf'||o.phase==='ab')Ton.spiel('stoff1',.5)}
 if(!o.phase)return;tat(true);
 if(o.phase==='such'){o.sx=klemm(o.sx-dx/o.K.k,o.W/2/o.K.k,WB-o.W/2/o.K.k);o.vx=misch(o.vx,-dx/o.K.k*60,.4);o.vt=performance.now()}
 else{o.q=klemm(f.q0-(f.y-f.y0)/mw(),0,1);if(o.phase==='auf'?o.q>.72:o.q<.42)o.weiter&&o.weiter()}}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.f=null;o.d.sz.classList.remove('greift');if(!o.phase)return;tat();if(performance.now()-(o.vt||0)>90)o.vx=0;
 if(!f.los&&e.type==='pointerup'){tat(true);if(o.phase==='such')tippe(...welt(f.x,f.y));else o.weiter&&o.weiter()}}
function tippe(x,y){const o=O;let p=null,b=1e9;for(const q of LEUTE){const d=abs(q.x-x);if(d<b){b=d;p=q}}if(p&&b<max(130,46/o.K.k)&&y>AUGE-120&&o.weiter)o.weiter(p.i)}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0];if(!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||p===o.d.weg&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||!o.phase)return;
 const seite=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;if(o.phase==='such'){tat(true);o.auto=null;if(seite){const c=o.ziel??o.K.cx,n=LEUTE.filter(q=>(q.x-c)*seite>40);if(n.length)o.ziel=(seite>0?n[0]:n[n.length-1]).x;return}if(e.repeat)return;if(e.key==='Enter'||e.key===' '){const c=o.ziel??o.K.cx;let b=LEUTE[0];for(const q of LEUTE)if(abs(q.x-c)<abs(b.x-c))b=q;o.weiter&&o.weiter(b.i)}return}
 if(!e.repeat&&!seite){tat(true);o.weiter&&o.weiter()}}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),s=min(.12,roh/1000),jetzt=performance.now();o.alt=t;
 if(o.fein>.5&&roh<400&&roh>0){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>30){o.fein=o.fein>.8?.7:.5;masse()}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(l.roh?p:p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 Ton.see();if(o.phase)hilfe(jetzt,s);
 if(o.phase==='such'&&!o.fahrt){const lo=o.W/2/o.K.k;if(o.f)o.ziel=undefined;else if(o.ziel!==undefined){const z=klemm(o.ziel,lo,WB-lo);o.sx=misch(o.sx,z,1-exp(-s/.22))}else if(o.vx){o.sx=klemm(o.sx+o.vx*s,lo,WB-lo);o.vx*=exp(-s/.16);if(abs(o.vx)<4)o.vx=0}o.K=kamera('D')}
 if((o.phase==='auf'||o.phase==='ab')&&!o.f){const z=o.phase==='auf'?0:1;o.q=misch(o.q,z,1-exp(-s/.14))}
 male(jetzt)}
/* Wer nichts tut, sieht nach kurzer Zeit die Hand; danach macht die Szene es selbst */
function hilfe(jetzt,s){const o=O,w=jetzt-o.ruhe;if(o.f)return;const an=w>(o.phase==='such'?(o.eigen?4200:1500):900);if(an&&!o.wink)zeige();o.wink=an;o.d.kreis.classList.toggle('an',an&&!o.auto);
 if(o.phase==='such'){if(w>(o.gez?2500:8500)&&!o.auto){o.auto=1;o.gez=1;o.ziel=F.mx}if(o.auto&&abs(o.K.cx-klemm(F.mx,o.W/2/o.K.k,WB-o.W/2/o.K.k))<14&&o.weiter)o.weiter(4)}
 else if(w>(o.gez?3000:7000)){o.gez=1;o.weiter&&o.weiter()}}
function zeige(){const o=O,e=o.d.kreis,b=e.firstChild;let x=o.W/2,y,zx=0,zy=0;if(o.phase==='such'){y=o.oh+(o.H-o.oh)*.62;const li=o.K.cx>F.mx;zx=(li?1:-1)*min(170,o.W*.4);x-=zx/2}else if(o.phase==='auf'){y=o.H*.62;zy=-min(190,o.H*.28)}else{y=o.oh+34;zy=min(190,o.H*.28)}
 b.style.animation='none';void b.offsetWidth;b.style.animation='';e.style.transform=`translate(${x}px,${y}px)`;e.style.setProperty('--zx',zx+'px');e.style.setProperty('--zy',zy+'px')}

function male(jetzt){const o=O,c=o.g,K=o.K,W=o.W,H=o.H,p=o.dpr,t=o.ruhig?3:jetzt/1000,rgb=o.nb.join();c.setTransform(p,0,0,p,0,0);c.globalAlpha=1;c.imageSmoothingQuality='high';c.fillStyle='#000';c.fillRect(0,0,W,H);
 const X=x=>(x-K.cx)*K.k+W/2,wieg=o.ruhig?0:sin(t*.55)*3.2,Y=y=>(y-K.cy)*K.k+H/2+wieg,nah=stufe(1.25,2.6,K.k/sicht()),ub=6/K.k;
 // Deck; je näher am Menschen, desto weicher dahinter
 const dx=X(-ub*3),dy=Y(-ub),dw=(WB+ub*6)*K.k,dh=(HB+ub*2)*K.k;if(nah<1)c.drawImage(BI['deck.webp'],dx,dy,dw,dh);if(nah>0){c.globalAlpha=nah;c.drawImage(o.weichD,dx,dy,dw,dh);c.globalAlpha=1}
 const schwaden=(b,v,al,y0,sk)=>{const br=1500*sk*K.k,ho=620*sk*K.k,ph=((t*v*K.k-K.cx*K.k*.12)%br+br)%br;c.globalAlpha=al;for(let x=ph-br;x<W;x+=br)c.drawImage(b,round(x),Y(y0),round(x+br)-round(x),ho);c.globalAlpha=1};
 schwaden(o.schwade,16,.75*(1-.35*nah),270,1);
 // Die Reisenden: Je weiter weg vom Blick, desto tiefer stecken sie im Nebel
 for(const q of LEUTE){const mr=q.i===4,sx=X(q.x);if(sx<-W*.4-200||sx>W*1.4+200)continue;const at=o.ruhig?0:sin(t*1.3+q.i*2.1)*.0022,e=abs(sx-W/2)/max(W*.5,190),fok=o.nah===q.i?1:0;let f=misch(stufe(.12,1.05,e)*.80+.20,.03,fok*o.nahT);if(o.nah!==null&&!fok)f=misch(f,1,o.nahT*.9);const da=(1-o.leer)*(1-.55*stufe(.8,1,f));if(da<=0)continue;
  if(mr){const b=BI[o.blick?'m1.webp':'m0.webp'],w=b.naturalWidth*mk*K.k,h=b.naturalHeight*mk*K.k*(1+at),x=sx-MF[0]*mk*K.k,y=Y(AUGE+8)-MF[1]*mk*K.k-h*at;c.globalAlpha=da;c.drawImage(b,x,y,w,h);if(f>.02){c.globalAlpha=f*da;c.drawImage(o.um.m0,x,y,w,h)}}
  else{const b=BI[q.n],h=q.h*K.k*(1+at),w=b.naturalWidth/b.naturalHeight*q.h*K.k,x=sx-w/2,y=Y(AUGE-q.h*(q.e||.075))-q.h*K.k*at;c.globalAlpha=da;c.drawImage(b,x,y,w,h);if(f>.02){c.globalAlpha=f*da;c.drawImage(o.um['l'+q.i],x,y,w,h)}}c.globalAlpha=1}
 // Nebelbank über den Planken, sie verdeckt auch die Beine
 {const br=1300*K.k,ph=((-t*11*K.k-K.cx*K.k*.1)%br+br)%br,y=Y(800);if(y<H)for(let x=ph-br;x<W;x+=br)c.drawImage(o.bank,round(x),y,round(x+br)-round(x),max(HB*K.k*.31,H-y+4))}
 schwaden(o.schwade,-27,.34*(1-.8*nah)+.1,430,1.35);
 if(o.dicht>0){c.globalAlpha=min(1,o.dicht);const br=max(W*2.4,H*1.7),x=misch(W*1.05,-br*.95,o.zug);const g=c.createRadialGradient(x+br/2,H*.46,br*.16,x+br/2,H*.46,br*.5);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.55,`rgba(${rgb},.93)`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(0,0,W,H);c.globalAlpha=min(1,o.dicht)*.5;c.drawImage(o.schwade,x-br*.1,-H*.1,br*1.2,H*1.2);c.globalAlpha=1}
 // Abdruck der Brille: Das Licht bleibt kurz daran hängen
 if(o.druck>0){const x=X(F.mx),y=Y(AUGE+8),r=kopfH*K.k*.42,g=c.createRadialGradient(x,y,r*.3,x,y,max(W,H)*.75);g.addColorStop(0,'rgba(10,6,12,0)');g.addColorStop(1,`rgba(10,6,12,${.55*o.druck})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
 // Unter der Mütze ist es dunkler; ohne sie fällt das Morgenlicht ins Gesicht
 const q=o.q,an=stufe(.5,1,q),m=BI['muetze.webp'];
 if(o.kappe){if(an>0){c.fillStyle=`rgba(12,8,16,${.26*an})`;c.fillRect(0,0,W,H);const sb=max(W*1.12,520),sh=schirmH(),u=o.oh-sh*.50-(1-an)*sh*1.1;c.drawImage(o.schirmB,W/2-sb/2,u,sb,sh)}
  if(o.oh){const mb=min(W*.80,H*.62,560),gr=1+.75*stufe(.25,1,q),a=1-stufe(.62,.92,q),yu=o.kappe===1?misch(o.oh+(H-o.oh)*.52,o.oh+20,q):misch(H*.86,o.oh+20,q);if(a>0){const w=mb*gr,h=w*m.naturalHeight/m.naturalWidth;c.globalAlpha=a*o.kappeT;if(o.kappe===1&&o.kappeT>0){const g=c.createRadialGradient(W/2,yu+h*.1,0,W/2,yu+h*.1,w*.62);g.addColorStop(0,'rgba(12,8,16,.42)');g.addColorStop(1,'rgba(12,8,16,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}c.drawImage(m,W/2-w/2,yu-h/2+(o.kappe===2?(1-o.kappeT)*H*.3:0),w,h);c.globalAlpha=1}}}
 if(o.glanz>0){c.fillStyle=`rgba(255,248,236,${.62*o.glanz})`;c.fillRect(0,0,W,H)}
 {const g=c.createRadialGradient(W/2,H*.48,min(W,H)*.42,W/2,H*.48,hypot(W,H)*.62);g.addColorStop(0,'rgba(8,4,10,0)');g.addColorStop(1,'rgba(8,4,10,.62)');c.fillStyle=g;c.fillRect(0,0,W,H)}}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=misch(a,v,t);O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
const tu=async k=>{const o=O;aufgabe(k);o.phase=k;o.auto=null;o.wink=0;o.ruhe=performance.now();const r=await bis();o.phase='';o.auto=null;o.ziel=undefined;o.vx=0;o.d.kreis.classList.remove('an');aufgabe();return r};
async function ablauf(){const o=O;o.kappe=1;o.kappeT=0;await schlaf(200);neben(dunkel(0,1700));Ton.spiel('horn',.34);await satz(0,250);
 // Die Mütze: aufsetzen, dann geht man als Lotse an Bord
 neben(lauf(700,t=>{o.kappeT=t}));await schlaf(300);await tu('auf');zitter(12);Ton.spiel('stoff2',.6);o.f=null;zeile();const q0=o.q;await lauf(520,t=>{o.q=misch(q0,1,t)});o.ort='D';o.K=kamera('D');
 {const f=satz(1,300);neben(lauf(4200,t=>{o.leer=1-t}));const a=o.sx;neben(lauf(3000,t=>{o.sx=misch(a,F.l[0].x+80,t);if(!o.fahrt)o.K=kamera('D')}));await f}
 await satz(2,200);zeile();
 // Suchen
 for(;;){const i=await tu('such');Ton.spiel('stoff1',.3,.8);o.nah=i;o.nahT=0;neben(lauf(900,t=>{o.nahT=t}));if(i===4)break;o.sx=klemm(LEUTE.find(q=>q.i===i).x,o.W/2/sicht(),WB-o.W/2/sicht());neben(fahre(i,1000));await schlaf(450);zeile(tx('n'+i));await schlaf(o.ruhig?2200:2500);zeile();neben(lauf(700,t=>{o.nahT=1-t}));await fahre('D',800);o.nah=null}
 zitter(16);neben(fahre('M',2300));await schlaf(1700);await lauf(900,t=>{o.druck=t});await schlaf(700);
 // Er erkennt die Mütze, nicht das Gesicht darunter
 o.kappe=2;o.kappeT=1;await tu('ab');o.f=null;Ton.spiel('stoff2',.6);zitter(20);const q1=o.q;neben(lauf(900,t=>{o.druck=1-t}));neben(lauf(260,t=>{o.glanz=t}).then(()=>lauf(1300,t=>{o.glanz=1-t})));await lauf(520,t=>{o.q=misch(q1,0,t)});neben(lauf(900,t=>{o.kappeT=1-t}).then(()=>{o.kappe=0}));await schlaf(650);
 await satz(3,150);
 // Eine Nebelschwade zieht vorbei. Als sie aufreißt, sieht er herüber
 Ton.spiel('horn',.30);neben(lauf(2500,t=>{o.zug=t;o.dicht=stufe(0,.22,t)*stufe(1,.8,t)},1));await schlaf(o.ruhig?60:1250);o.blick=1;zeile();await schlaf(o.ruhig?300:1150);zitter([10,60,10]);neben(fahre('N',7000));await satz(4,1100);await satz(5,900);
 neben(lauf(900,()=>0));await schlaf(500);zeile();await dunkel(1,1100);await schlaf(150);return o.eigen?'gut':'gezeigt'}

function weg(){if(document.hidden&&O){O.f=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();Ton.still();Ton.see()}}
function aufraeumen(){removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);Ton.seeAus()}
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.still();aufraeumen();try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
/* Der Text der Akte in sechs Sätzen: Nebel, an Bord, Kapitän | Begrüßung | Blick, Antwort */
function teile(x){const a=String(x||'').split(/\n\n+/),s=(a[0]||'').match(/[^.]+\.\s*/g)||[],b=(a[2]||'').match(/^([^.]+\.)\s+([^]+)$/);if(s.length!==3||!a[1]||!b)return null;return[...s.map(v=>v.trim()),a[1].trim(),b[1],b[2].trim()]}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-lotse';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c);
 const o=O={...opt,lang:sprache(opt.lang),host,fertig,d:{sz:q('.sz'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),satz:q('.satz'),kreis:q('.kreis')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:'',ort:'D',fahrt:0,fein:1,takt:0,taktn:0,dunkel:1,f:null,auto:null,eigen:false,ruhe:performance.now(),ruhig:ruhig(),gez:0,wink:0,sx:120,vx:0,q:0,kappe:0,kappeT:0,nah:null,nahT:0,druck:0,glanz:0,dicht:0,zug:0,blick:0,leer:1};
 o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{o.saetze=teile(opt.text);if(!o.saetze)throw new Error('Szene: Text fehlt');o.g=o.ca.getContext('2d',{alpha:false});beiwerk();
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault();const o=O;if(o&&o.phase==='such'){tat(true);o.ziel=undefined;o.sx+=(abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY)/o.K.k;o.vx=0;const l=o.W/2/o.K.k;o.sx=klemm(o.sx,l,WB-l)}},{passive:false});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();o.sx=o.W/2/sicht();o.K=kamera('D');male(performance.now());try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac,o.lang);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen();host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfLotse={vor,bereit,geht:()=>!spart(),spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,LEUTE,schirm,teile,male,masse}};
})();
