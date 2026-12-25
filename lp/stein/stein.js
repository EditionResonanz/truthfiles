/* Truth Files – „Stein für Stein“ (stein.js), Fall 2, Akt II, Kohlenkeller
   Der Spieler findet die Stelle im Kellerboden selbst: Ziegel abklopfen, Kohle wegschieben, noch einmal klopfen, drei lose Ziegel
   herausziehen. Dann löscht ein Luftzug die Kerze, und ein Streichholz zeigt für einen Augenblick, was in der Grube liegt: ein Fetzen
   gestreifter Stoff. Mehr zeigt die Szene nicht. Nur Bühne: Text, Regeln, Uhr und Spielstand bleiben, wie sie sind.
   Ohne Ton lösbar, ohne Ziehen lösbar (Antippen genügt), mit Tastatur lösbar (Eingabetaste). Hilft nach einer Weile selbst nach.

   tfStein.vor(ac)      Bilder und Klänge schon vorher holen
   tfStein.bereit()     sind alle Bilder da?
   tfStein.spiele(o)    Promise mit 'gut' (gefunden), 'weg' (übersprungen) oder 'fehler'. Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, saetze:[drei Sätze], sag:i=>{}, gross, ton:()=>({f,a}), ac}
   tfStein.laeuft()     läuft sie gerade? */
(()=>{'use strict';
if(window.tfStein)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/stein/stein.js').replace(/[^/]*$/,''),SZENEN=BASIS.replace(/stein\/$/,'szenen/');

/* ---------- Die gemalte Welt: 1536 × 1536 Einheiten ---------- */
const N=1536,AUS=[182,318,1128,1292],KERZE=[1038,395],FETZEN=[655,1140],BETT=[40,505,1280,900];
/* p = Umriss des losen Ziegels, r = vorderer Rand der Grube, hin = wohin er gelegt wird (dx, dy, Drehung) */
const Z=[
 {n:'a',x:264,y:645,w:465,h:342,hin:[44,-262,-.02],p:[719,756,659,714,675,688,668,667,647,655,607,656,584,667,552,668,512,695,502,710,464,726,441,727,290,782,273,809,283,831,319,853,339,906,365,916,425,896,443,868,459,858,549,848,585,830,611,804,715,765],r:[273,809,285,832,321,857,333,897,345,909,369,915,417,899,453,861,477,853,549,848,585,830,609,806,657,791,719,760]},
 {n:'c',x:138,y:884,w:482,h:383,hin:[-78,262,.015],p:[558,902,533,893,510,899,503,933,485,946,433,944,410,953,392,974,368,971,299,1004,169,1021,147,1044,149,1065,189,1135,202,1178,223,1195,255,1188,323,1154,350,1123,409,1119,506,1060,515,1038,571,1036,604,1021,607,997],r:[147,1049,207,1183,231,1195,315,1159,351,1123,423,1113,507,1059,519,1037,543,1040,579,1034,609,1013]},
 {n:'d',x:448,y:958,w:508,h:395,hin:[506,-34,.03],p:[914,1016,882,991,857,987,848,973,811,969,784,985,749,989,713,1004,682,1027,669,1058,568,1085,461,1137,457,1148,481,1172,491,1229,521,1266,553,1280,588,1278,667,1206,683,1199,758,1195,812,1161,816,1151,807,1125,818,1114,863,1109,910,1117,940,1111,946,1093],r:[457,1148,481,1174,493,1232,529,1272,565,1282,601,1269,673,1204,685,1199,721,1201,769,1188,805,1164,817,1115,853,1109,913,1116,937,1112,946,1101]}];
for(const z of Z){z.m=[0,0];for(let i=0;i<z.p.length;i+=2){z.m[0]+=z.p[i]*2/z.p.length;z.m[1]+=z.p[i+1]*2/z.p.length}}
const STUECKE=[[177,117],[220,150],[189,145],[176,170],[196,170],[191,157],[154,149],[196,126],[175,157],[196,149],[160,86],[138,124],[141,110],[170,92]],FELD=224;
const T={ // DE, EN, FR; m = mit der Maus
 klopf:['Klopf den Boden ab. Tippe auf die Ziegel.','Knock on the floor. Tap the bricks.','Sonde le sol. Touche les briques.',"Batti sul pavimento. Tocca i mattoni.","Golpea el suelo. Toca los ladrillos."],klopfm:['Klopf den Boden ab. Klicke auf die Ziegel.','Knock on the floor. Click the bricks.','Sonde le sol. Clique sur les briques.',"Batti sul pavimento. Clicca sui mattoni.","Golpea el suelo. Haz clic en los ladrillos."],
 kohle:['Schieb die Kohle beiseite.','Push the coal aside.','Écarte le charbon.',"Sposta il carbone.","Aparta el carbón."],noch:['Klopf noch einmal.','Knock again.','Frappe encore une fois.',"Batti ancora una volta.","Golpea otra vez."],
 zieh:['Zieh die losen Ziegel heraus.','Pull out the loose bricks.','Retire les briques descellées.',"Togli i mattoni smossi.","Saca los ladrillos sueltos."],licht:['Zünde ein Streichholz an.','Strike a match.','Craque une allumette.',"Accendi un fiammifero.","Enciende una cerilla."],
 fest:['Fest.','Solid.','Ça sonne plein.',"Suona pieno.","Macizo."],dumpf:['Dumpf.','A dull thud.','Un bruit sourd.',"Un colpo sordo.","Un golpe sordo."],hohl:['Hohl!','Hollow!','Creux\u202f!',"Vuoto!","¡Hueco!"],weg:['Überspringen','Skip','Passer',"Salta","Saltar"]};
const BILDER=['boden','bett','kohle','la','lc','ld','lh','za','zc','zd'],KLAENGE=['streich','fest1','fest2','fest3','dumpf','hohl1','hohl2','kohle1','kohle2','kohle3','kohle4','schab1','schab2','ablegen','aus','tropf1','tropf2','keller','x_herz','x_sting'];
const BI={},{hypot,min,max,sin,cos,PI,round,ceil,random}=Math,klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t);
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n+'.webp';return i}
const Ton={roh:{},buf:{},holt:{},ac:null,
 hole(n){return this.holt[n]||(this.holt[n]=fetch((n[0]==='x'?SZENEN:BASIS)+'snd/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>{this.roh[n]=b;return this.lies(n)}).catch(()=>{delete this.holt[n]}))},
 lies(n){const b=this.roh[n];if(!this.ac||!b||this.buf[n])return;delete this.roh[n];return new Promise(ok=>{try{this.ac.decodeAudioData(b,q=>{this.buf[n]=q;ok()},()=>ok())}catch(e){ok()}})},
 an(ac){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-8;k.knee.value=4;k.ratio.value=12;k.attack.value=.002;k.release.value=.15;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}return Promise.all(Object.keys(this.roh).map(n=>this.lies(n)))},
 // v = Lautstärke, rate = Tonhöhe, wo = Lage links/rechts (-1 bis 1)
 spiel(n,v=1,rate=1,wo=0){const A=this.ac,b=this.buf[n],f=O?O.pegel('f'):0;if(!A||!b||!(f>0))return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=rate;g.gain.value=v*f;q.connect(g);let z=g;if(wo&&A.createStereoPanner){z=A.createStereoPanner();z.pan.value=klemm(wo,-1,1);g.connect(z)}z.connect(this.aus);q.start();const s=O.klang,k=[q,g];s.add(k);q.onended=()=>s.delete(k)}catch(e){}},
 schleife(n,v,t=1.5){const A=this.ac,b=this.buf[n],f=O?O.pegel('a'):0;if(!A||!b)return;try{let s=O.bett;if(!s){if(!(f>0)||!v)return;const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.loop=true;q.loopStart=.2;q.loopEnd=15.2;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start(0,.2);s=O.bett=[q,g];O.klang.add(s)}const c=A.currentTime,p=s[1].gain;p.cancelScheduledValues(c);p.setValueAtTime(p.value,c);p.linearRampToValueAtTime(v*f,c+t)}catch(e){}},
 stille(o,t=.4){const A=this.ac;if(!A)return;const c=A.currentTime;for(const[q,g]of[...o.klang])try{g.gain.cancelScheduledValues(c);g.gain.setValueAtTime(g.gain.value,c);g.gain.linearRampToValueAtTime(.0001,c+t);q.stop(c+t+.03)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
function vor(ac){if(spart())return;BILDER.forEach(bild);Ton.an(ac);KLAENGE.forEach(n=>Ton.hole(n))}
const bereit=()=>!spart()&&!O&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten der Text des Falls ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:50;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:crosshair}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greif{cursor:grab}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.sz.nah .ca{filter:brightness(1.38) contrast(1.05)}.sz.nah .cb{filter:brightness(1.1)}.lage{position:absolute;inset:0;pointer-events:none}.schwarz{background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 22px;background:linear-gradient(#000000f5 58%,#000000c4 80%,#0000)}.oben>div,.unten>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold)}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:pretty}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.unten{display:flex;justify-content:center;padding:34px 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000d0 40%,#000000f5)}
.text{font:400 calc(20px*var(--f))/1.38 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 10px #000;transition:opacity .2s;text-wrap:pretty}
.wort{position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;font:400 calc(22px*var(--f))/1 'Special Elite','Courier New',monospace;color:var(--ink);text-shadow:0 0 3px #000,0 2px 4px #000,0 0 14px #000}.wort.gold{color:var(--gold);font-size:calc(27px*var(--f))}
.hand{position:absolute;left:0;top:0;width:64px;height:64px;margin:-10px 0 0 -26px;pointer-events:none;opacity:0;transition:opacity .4s;filter:drop-shadow(0 3px 8px #000)}.hand.an{opacity:.96}.hand svg{display:block;width:100%;height:100%}
.hand.tipp svg{animation:htipp 1s ease-in-out infinite}@keyframes htipp{0%,100%{transform:scale(1.1)}45%{transform:scale(.86)}}
.hand.quer svg{animation:hquer 2.2s ease-in-out infinite}@keyframes hquer{0%,100%{transform:translate(-78px,22px)}50%{transform:translate(78px,-18px)}}
.hand.rauf svg{animation:hrauf 1.6s ease-in-out infinite}@keyframes hrauf{0%{transform:translate(0,34px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translate(0,-58px);opacity:0}}
@media(prefers-reduced-motion:reduce){.hand svg,.aufgabe.neu{animation:none!important}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas class="ca"></canvas><canvas class="cb"></canvas><div class="lage nacht"></div><div class="lage glut"></div><div class="lage schwarz"></div><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div><p class="text" aria-live="polite"></p></div></div></div><div class="hand">'+HAND+'</div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,tx=k=>T[k][O.lang==='it'?3:O.lang==='de'?0:O.lang==='fr'?2:O.lang==='es'?4:1];
const leinwand=(b,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(b));c.height=max(1,ceil(h));return c};
/* Warten, das beim Überspringen sofort abbricht */
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
/* Bewegung über ms Millisekunden, fn bekommt 0 bis 1 */
const lauf=(ms,fn,art=weich)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,art,ok(){o.wart.delete(w);ok()}})});
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const e=O.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
function satz(i){const e=O.d.text,t=i==null?'':O.saetze[i]||'';e.style.opacity=0;setTimeout(()=>{if(O&&O.d.text===e){e.textContent=t;e.style.opacity=1}},e.textContent&&!O.ruhig?190:0);if(t&&O.sag)try{O.sag(i)}catch(x){}}
function wort(k,x,y,gold){const e=document.createElement('span');e.className='wort'+(gold?' gold':'');e.textContent=tx(k);O.d.sz.append(e);const b=e.offsetWidth,X=klemm(x-b/2,10,O.W-b-10),Y=klemm(y-46,O.oh,O.H-O.uh-30);
 const a=e.animate(O.ruhig?[{opacity:1,transform:`translate(${X}px,${Y}px)`},{opacity:1,transform:`translate(${X}px,${Y}px)`,offset:.8},{opacity:0,transform:`translate(${X}px,${Y}px)`}]:[{opacity:0,transform:`translate(${X}px,${Y+12}px)`},{opacity:1,transform:`translate(${X}px,${Y}px)`,offset:.14},{opacity:1,transform:`translate(${X}px,${Y-6}px)`,offset:.68},{opacity:0,transform:`translate(${X}px,${Y-20}px)`}],{duration:gold?1500:1050,easing:'ease-out',fill:'both'});a.onfinish=()=>e.remove()}

/* ---------- Bild ---------- */
function masse(){const o=O;if(!o)return;const s=o.d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.25,H/690):1);const a=o.d.aufgabe.textContent,t=o.d.text.textContent;
 // Kopf und Fuß behalten während der ganzen Szene ihre Höhe: Maß nimmt jeweils der längste Text
 o.d.aufgabe.style.minHeight=o.d.text.style.minHeight='';const lang=l=>l.reduce((x,y)=>y.length>x.length?y:x,'');
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);o.d.aufgabe.textContent=lang([tx(o.maus?'klopfm':'klopf'),tx('kohle'),tx('zieh'),tx('licht')]);o.d.text.textContent=lang(o.saetze);o.oh=o.d.oben.offsetHeight;o.uh=o.d.unten.offsetHeight;if(o.oh+o.uh+min(300,H*.5)<=H)break}
 o.d.aufgabe.style.minHeight=o.d.aufgabe.offsetHeight+'px';o.d.text.style.minHeight=o.d.text.offsetHeight+'px';o.d.aufgabe.textContent=a;o.d.text.textContent=t;
 const d=o.dpr=min(2,devicePixelRatio||1);for(const c of[o.ca,o.cb]){c.width=round(W*d);c.height=round(H*d)}kamera()}
/* weit: der ganze Fleck; nah: über die Grube gebeugt */
function kamera(){const o=O,fr=o.H-o.oh-o.uh+36,S=max(min(o.W/(AUS[2]-AUS[0]),fr/(AUS[3]-AUS[1])),.24),my=o.oh-18+fr/2;
 if(o.nah){o.S=max(S*1.72,o.W/760>1.9?1.25:0);o.S=min(o.S,(o.H*.62)/330,(o.W*1.04)/470);o.ox=o.W/2-FETZEN[0]*o.S;o.oy=o.H*.5-FETZEN[1]*o.S}else{o.S=S;o.ox=o.W/2-(AUS[0]+AUS[2])/2*S;o.oy=my-(AUS[1]+AUS[3])/2*S}
 for(const g of o.gelegt)g.b=null;o.neuA=o.neuB=true;schleier(true)}
const RAND=[[0,0,150,N,0,0,150,0],[N-150,0,150,N,N,0,N-150,0],[0,0,N,150,0,0,0,150],[0,N-150,N,150,0,N,0,N-150]];
function rand(c,aus){for(const[x,y,w,h,...g]of RAND){const v=c.createLinearGradient(...g);v.addColorStop(0,'#000');v.addColorStop(.35,'rgba(0,0,0,.62)');v.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=v;const e=aus?400:1;c.fillRect(x-(x?0:e),y-(y?0:e),w+(w<N?e:2*e),h+(h<N?e:2*e))}}
function maleA(){const o=O,c=o.ca.getContext('2d'),k=o.S*o.dpr;c.setTransform(1,0,0,1,0,0);c.fillStyle='#000';c.fillRect(0,0,o.ca.width,o.ca.height);c.setTransform(k,0,0,k,o.ox*o.dpr,o.oy*o.dpr);c.imageSmoothingQuality='high';c.drawImage(BI.boden,0,0,N,N);
 Z.forEach((z,i)=>{if(o.offen[i]){const p=o.nah&&z.n==='d'?BI.lh:BI['l'+z.n];c.drawImage(p,z.x,z.y,p.naturalWidth,p.naturalHeight)}});
 rand(c)}
/* Ein Ziegel, um dx, dy verschoben; Schatten fällt von der Kerze weg nach links unten, je höher der Ziegel, desto weicher */
function ziegel(c,z,dx,dy,w,s,hoch){const o=O,b=BI['z'+z.n],k=o.S*o.dpr;c.save();c.translate(z.x+z.w/2+dx,z.y+z.h/2+dy);if(w)c.rotate(w);if(s!==1)c.scale(s,s);if(hoch>=0){c.shadowColor='rgba(0,0,0,.82)';c.shadowBlur=(16+hoch*34)*k;c.shadowOffsetX=-(12+hoch*30)*k;c.shadowOffsetY=(16+hoch*44)*k}c.drawImage(b,-z.w/2,-z.h/2,z.w,z.h);c.restore()}
function maleB(){const o=O,c=o.cb.getContext('2d'),d=o.dpr,k=o.S*d,welt=()=>c.setTransform(k,0,0,k,o.ox*d,o.oy*d);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,o.cb.width,o.cb.height);welt();c.imageSmoothingQuality='high';
 c.globalAlpha=.5;c.drawImage(o.russ,...BETT);c.globalAlpha=1;c.drawImage(o.kohlebett,...BETT);
 o.K.sort((a,b)=>a.y-b.y);const x0=-o.ox/o.S-120,x1=x0+o.W/o.S+240,y0=-o.oy/o.S-120,y1=y0+o.H/o.S+240;
 for(const q of o.K){if(q.x<x0||q.x>x1||q.y<y0||q.y>y1)continue;const[b,h]=STUECKE[q.i],f=q.b/b;c.globalAlpha=.75;c.drawImage(o.fleck,q.x-q.b*.62,q.y-q.b*.32,q.b*1.12,q.b*.86);c.globalAlpha=1;const C=cos(q.w)*f*k,s=sin(q.w)*f*k;c.setTransform(C,s,-s,C,o.ox*d+q.x*k,o.oy*d+q.y*k);c.drawImage(BI.kohle,q.i%4*FELD+2,(q.i>>2)*FELD+2,b,h,-b/2,-h/2,b,h);welt()}
 for(const g of o.gelegt)ziegel(c,Z[g.i],...Z[g.i].hin,1,0);
 Z.forEach((z,i)=>{const q=o.los[i];if(!q)return;if(q.flug){ziegel(c,z,q.x,q.y,q.w,q.s,q.hoch);return}
  c.save();c.beginPath();const r=z.r,n=r.length;c.moveTo(r[0]-90,r[1]);for(let j=0;j<n;j+=2)c.lineTo(r[j]+(q.x>0?0:q.x),r[j+1]);c.lineTo(r[n-2]+90,r[n-1]);c.lineTo(r[n-2]+90,-400);c.lineTo(r[0]-90,-400);c.closePath();c.clip();c.globalAlpha=q.al==null?1:q.al;ziegel(c,z,q.x,-q.h,q.w||0,1+q.h*.0002,q.h>4?q.h/260:-1);c.restore()});
 for(const s of o.staub){c.globalAlpha=s.a*min(1,s.t/s.T*3);const r=s.r*(1.6-.6*s.t/s.T);c.drawImage(s.k?o.korn:o.wolke,s.x-r,s.y-r,2*r,2*r)}c.globalAlpha=1;c.globalCompositeOperation='destination-out';rand(c,1);c.globalCompositeOperation='source-over'}
/* Licht: rund um die Kerze (oder das Streichholz) hell, dahinter Nacht. o.r = Reichweite in Welteinheiten */
function schleier(sofort){const o=O,r=o.r*o.S,[x,y]=o.nah?[FETZEN[0]+40,FETZEN[1]-30]:[KERZE[0]-190,KERZE[1]+330],X=o.ox+x*o.S,Y=o.oy+y*o.S;if(!sofort&&o.rAlt&&Math.abs(r/o.rAlt-1)<.006)return;o.rAlt=r;
 o.d.nacht.style.background=`radial-gradient(circle ${max(4,r)}px at ${X}px ${Y}px,rgba(3,1,2,0) 0,rgba(3,1,2,.05) 32%,rgba(3,1,2,.34) 58%,rgba(3,1,2,.74) 82%,rgba(3,1,2,.95) 100%)`;
 const K=o.nah?[X,Y]:[o.ox+KERZE[0]*o.S,o.oy+KERZE[1]*o.S],g=(o.nah?620:900)*o.S;o.d.glut.style.background=`radial-gradient(circle ${g}px at ${K[0]}px ${K[1]}px,rgba(255,176,88,${o.nah?.09:.3}) 0,rgba(255,142,58,${o.nah?.04:.1}) 38%,rgba(255,120,40,0) 78%)`}
function staub(x,y,n,k=1){const o=O;if(o.ruhig)n=min(n,2);for(let i=0;i<n;i++){const w=random()*2*PI,v=.4+random()*1.8,T=420+random()*520;o.staub.push({x:x+(random()-.5)*34*k,y:y+(random()-.5)*20*k,vx:cos(w)*v*k,vy:sin(w)*v*.55*k-.55,r:(16+random()*30)*k,a:.16+random()*.2,t:T,T});if(i%2)o.staub.push({k:1,x,y,vx:cos(w)*v*3.4,vy:sin(w)*v*2-2.6,g:.24,r:2.4+random()*3.4,a:.95,t:T*.7,T:T*.7})}o.neuB=true}

/* ---------- Die Kohle: gemalte Stücke, die sich schieben lassen ---------- */
const form=(x,y)=>{const u=((x-640)*.94-(y-960)*.34)/545,v=((x-640)*.3+(y-960)*.95)/372;return hypot(u,v)};
function haufen(){let s=20100705;const z=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},K=[],ART=[0,1,2,3,4,5,6,7,8,10,11,12,13,0,5,7];
 for(const[n,b0,b1,g]of[[700,150,205,.74],[1700,96,150,.97]])for(let i=0;i<n;i++){const x=60+z()*1200,y=540+z()*860;if(form(x,y)>g)continue;const b=b0+(b1-b0)*z(),r=b*.42;if(K.some(q=>hypot(q.x-x,q.y-y)<(q.r+r)*.64))continue;const k={x,y,b,r,i:ART[z()*16|0],w:(z()-.5)*.6,vx:0,vy:0,wach:0},X=k.x;kerze(k);if(k.x===X)K.push(k)}return K}
/* Prüfpunkte auf den drei losen Ziegeln: Sind sie frei? */
const PUNKTE=(()=>{const l=[],drin=(p,x,y)=>{let d=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])d=!d;return d};for(let y=660;y<1290;y+=40)for(let x=150;x<960;x+=40)if(Z.some(z=>drin(z.p,x,y)))l.push([x,y]);l.drin=drin;return l})();
const ZELLE=24,ZW=ceil(BETT[2]/ZELLE);
const zelle=(x,y)=>((y-BETT[1])/ZELLE|0)*ZW+((x-BETT[0])/ZELLE|0);
function wisch(x,y,R=112){const o=O,c=o.kohlebett.getContext('2d'),f=o.kohlebett.width/BETT[2];c.globalCompositeOperation='destination-out';c.drawImage(o.pinsel,(x-BETT[0]-R)*f,(y-BETT[1]-R)*f,2*R*f,2*R*f);c.globalCompositeOperation='source-over';
 for(let j=y-R;j<=y+R;j+=ZELLE)for(let i=x-R;i<=x+R;i+=ZELLE)if(i>BETT[0]&&j>BETT[1]&&i<BETT[0]+BETT[2]&&j<BETT[1]+BETT[3]){const d=hypot(i-x,j-y)/R;if(d<1)o.rest[zelle(i,j)]*=1-.92*min(1,(1-d)*1.9)}}
/* Die Kerze steht fest: Kohle rutscht um sie herum */
function kerze(k){for(const[x,y,R]of[[1038,420,96],[1038,560,112]]){const dx=k.x-x,dy=k.y-y,D=hypot(dx,dy)||1,m=R+k.b*.4;if(D<m){k.x=x+dx/D*m;k.y=y+dy/D*m}}}
function ruecke(){const K=O.K,n=K.length;for(const k of K)if(k.wach)kerze(k);for(let q=0;q<2;q++)for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=K[i],b=K[j];if(!a.wach&&!b.wach)continue;const dx=b.x-a.x,dy=b.y-a.y,m=(a.r+b.r)*.64;if(dx>m||dx<-m||dy>m||dy<-m)continue;const D=hypot(dx,dy)||1;if(D>=m)continue;const p=(m-D)/D,A=a.wach?b.wach?.5:.35:.65;a.x-=dx*p*A;a.y-=dy*p*A;b.x+=dx*p*(1-A);b.y+=dy*p*(1-A);a.wach=max(a.wach,6);b.wach=max(b.wach,6)}}
function schieb(x0,y0,x1,y1,R=96){const o=O,L=hypot(x1-x0,y1-y0),n=max(1,ceil(L/24)),ux=L?(x1-x0)/L:0,uy=L?(y1-y0)/L:0;let weg=0;
 for(let s=1;s<=n;s++){const x=x0+(x1-x0)*s/n,y=y0+(y1-y0)*s/n;wisch(x,y);let da=0;for(const k of o.K){const dx=k.x-x,dy=k.y-y,D=hypot(dx,dy)||1,M=R+k.r*.7;if(D>=M)continue;const p=M-D;let nx=dx/D*.72+ux*.5,ny=dy/D*.72+uy*.5;const l=hypot(nx,ny)||1;nx/=l;ny/=l;k.x+=nx*p;k.y+=ny*p;k.vx=nx*min(p,16)*.55;k.vy=ny*min(p,16)*.55;k.w+=klemm((ux*dy-uy*dx)/D*p*.006,-.09,.09);k.wach=14;weg+=p;da=1}if(da)ruecke()}
 o.neuB=true;if(weg>10){o.weg+=weg;const j=performance.now();if(j-o.kt>95+random()*70){o.kt=j;Ton.spiel('kohle'+(1+(random()*4|0)),klemm(weg/150,.22,.85),.88+random()*.26,(o.ox+x1*o.S)/o.W*1.2-.6);if(random()<.5)staub(x1,y1,2,.8);if(weg>70)zitter(8)}}}
function traege(){let an=false;for(const k of O.K){if(k.vx||k.vy){k.x+=k.vx;k.y+=k.vy;k.w+=(k.vx-k.vy)*.0014;k.vx*=.84;k.vy*=.84;if(hypot(k.vx,k.vy)<.25)k.vx=k.vy=0;an=true}if(k.wach){k.wach--;an=true}}if(an){ruecke();O.neuB=true}}
const frei=()=>PUNKTE.filter(([x,y])=>O.rest[zelle(x,y)]<.4&&!O.K.some(k=>hypot(k.x-x,k.y-y)<k.b*.34)).length/PUNKTE.length;
/* Den Rest räumt das Spiel selbst zur Seite */
async function raeume(){const B=[[300,700,760,560],[1010,640,250,900],[170,940,880,760],[980,860,130,1080],[230,1180,960,930],[1020,1080,440,1290]];for(const[a,b,c,d]of B){let x=a,y=b;Ton.spiel('kohle'+(1+(random()*4|0)),.6,.9+random()*.2);await lauf(170,t=>{const X=a+(c-a)*t,Y=b+(d-b)*t;schieb(x,y,X,Y,104);x=X;y=Y},t=>t)}
 for(const[x,y]of PUNKTE)wisch(x,y,74);const M=[545,980];const im=O.K.filter(k=>PUNKTE.some(([x,y])=>hypot(k.x-x,k.y-y)<k.b*.46)).map(k=>{const w=Math.atan2(k.y-M[1],k.x-M[0]);let r=0,X=k.x,Y=k.y;while(PUNKTE.some(([x,y])=>hypot(X-x,Y-y)<k.b*.46)&&r<700){r+=12;X=k.x+cos(w)*r;Y=k.y+sin(w)*r}return[k,k.x,k.y,X,Y]});
 if(im.length)await lauf(320,t=>{for(const[k,a,b,c,d]of im){k.x=a+(c-a)*t;k.y=b+(d-b)*t}O.neuB=true})}

/* ---------- Eingaben ---------- */
const loserZiegel=(x,y,t=0)=>{let b=-1,D=t+.01;Z.forEach((z,i)=>{if(O.gelegt.some(g=>g.i===i)||O.los[i]&&O.los[i].flug)return;const d=PUNKTE.drin(z.p,x,y)?0:min(...z.p.map((v,j)=>j%2?1e9:hypot(v-x,z.p[j+1]-y)));if(d<D){D=d;b=i}});return b};
function geste(art,x,y,nach=3200){O.geste=art?{art,x,y,nach}:null;O.ruhe=performance.now();O.d.hand.className='hand'}
function hand(t){const o=O,g=o.geste,h=o.d.hand;if(!g||o.finger||t-o.ruhe<g.nach){if(h.classList.contains('an'))h.classList.remove('an');return}const e=g.art==='mitte'?[o.W/2,o.H/2]:[o.ox+g.x*o.S,o.oy+g.y*o.S];h.style.left=e[0]+'px';h.style.top=e[1]+'px';const k='hand an '+(g.art==='mitte'?'tipp':g.art);if(h.className!==k)h.className=k}
function klopf(x,y,sx,sy){const o=O,i=loserZiegel(x,y),inKohle=form(x,y)<.98&&(o.phase===1||o.rest[zelle(klemm(x,41,1319),klemm(y,506,1404))]>.5),wo=sx/o.W*1.2-.6;
 if(inKohle){Ton.spiel('dumpf',.95,.96+random()*.08,wo);zitter(14);staub(x,y,5,1.1);wort('dumpf',sx,sy);for(const k of o.K)if(hypot(k.x-x,k.y-y)<130){k.vx=(k.x-x)*.02;k.vy=-1.6;k.wach=8}return'kohle'}
 if(i>=0&&o.phase>=3){Ton.spiel(random()<.5?'hohl1':'hohl2',1,.95+random()*.1,wo);zitter([18,30,12]);wort('hohl',sx,sy,1);wackle(i);staub(x,y,5);return'hohl'}
 Ton.spiel('fest'+(1+(random()*3|0)),.8,.92+random()*.16,wo);zitter(9);staub(x,y,4,.8);wort('fest',sx,sy);return'fest'}
function locker(i){const o=O;if(!o.los[i])o.los[i]={x:0,h:0,w:0};o.los[i].al=null;if(!o.offen[i]){o.offen[i]=true;o.neuA=true}return o.los[i]}
function wackle(i){const q=locker(i),z=Z[i];staub(z.m[0],z.r[1],3);lauf(420,t=>{const s=(1-t)*(1-t);q.x=sin(t*24)*5.5*s;q.h=Math.abs(sin(t*17))*5*s;q.w=sin(t*20)*.008*s;if(t>=1)q.x=q.h=q.w=0;O.neuB=true},t=>t).catch(()=>{})}
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button'))return;if(e.button)return;e.preventDefault();o.selbst=false;o.ruhe=performance.now();const x=(e.clientX-o.ox)/o.S,y=(e.clientY-o.oy)/o.S;o.finger={id:e.pointerId,x,y,sx:e.clientX,sy:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}
 if(o.phase===1||o.phase===3){const r=klopf(x,y,e.clientX,e.clientY);if(o.weiter&&o.phase===1){o.fest+=r==='fest'?1:0;if(r==='kohle'||o.fest>=3)o.weiter(r)}else if(o.weiter&&r==='hohl')o.weiter(r)}
 else if(o.phase===2)schieb(x,y,x,y,112);
 else if(o.phase===4){const i=loserZiegel(x,y,120);if(i>=0&&!o.zug){const q=locker(i);o.zug={i,h:q.h};o.d.sz.classList.add('greift');Ton.spiel(o.gelegt.length%2?'schab2':'schab1',.62,.94+random()*.1)}}
 else if(o.phase===5&&o.weiter)o.weiter()}
function zieht(e){const o=O,f=o&&o.finger;if(!f||e.pointerId!==f.id||o.zu)return;const x=(e.clientX-o.ox)/o.S,y=(e.clientY-o.oy)/o.S;o.ruhe=performance.now();
 if(o.phase===2){for(const p of(e.getCoalescedEvents?e.getCoalescedEvents():[]).slice(-6)){const X=(p.clientX-o.ox)/o.S,Y=(p.clientY-o.oy)/o.S;if(hypot(X-f.x,Y-f.y)<6)continue;schieb(f.x,f.y,X,Y);f.x=X;f.y=Y}if(hypot(x-f.x,y-f.y)>=2){schieb(f.x,f.y,x,y);f.x=x;f.y=y}if(o.weiter&&performance.now()-o.pruef>120){o.pruef=performance.now();if(frei()>.88)o.weiter()}}
 else if(o.zug&&o.phase===4){const q=o.los[o.zug.i],D=hypot(e.clientX-f.x0,e.clientY-f.y0),h=klemm(D/(88*max(o.S,.42)),0,1);q.h=h*104;q.x=klemm((e.clientX-f.x0)/o.S*.3,-34,34)*h;o.neuB=true;if(h>=1)hebe(o.zug.i)}}
function hoch(e){const o=O,f=o&&o.finger;if(!f||e.pointerId!==f.id)return;o.finger=null;o.ruhe=performance.now();if(o.phase===2&&o.weiter&&frei()>.76)o.weiter();
 if(o.zug){const z=o.zug,q=o.los[z.i],D=hypot(e.clientX-f.x0,e.clientY-f.y0);o.d.sz.classList.remove('greift');if(D<12||q.h>36)hebe(z.i);else{o.zug=null;const h=q.h,x=q.x;lauf(150,t=>{q.h=h*(1-t);q.x=x*(1-t);O.neuB=true}).then(()=>Ton.spiel('ablegen',.4,1.1)).catch(()=>{})}}}
/* Ein Ziegel kommt heraus und wird zur Seite gelegt */
async function hebe(i){const o=O,z=Z[i],q=o.los[i];o.zug=null;o.d.sz.classList.remove('greift');if(q.flug||q.geht)return;q.geht=true;
 try{if(q.h<100){const h=q.h;await lauf(330*(1-h/104)+60,t=>{q.h=h+(104-h)*t;O.neuB=true})}
  const x=q.x,[hx,hy,hw]=z.hin;q.flug=true;q.s=1;q.w=0;await lauf(470,t=>{q.x=x+(hx-x)*t;q.y=-104+(hy+104)*t-sin(t*PI)*70;q.w=hw*t;q.s=1+sin(t*PI)*.05;q.hoch=.4+sin(t*PI)*.7-.4*t;O.neuB=true});
  o.los[i]=null;o.gelegt.push({i});const m=[z.m[0]+hx,z.m[1]+hy+z.h*.3];Ton.spiel('ablegen',.95,.93+random()*.12,(o.ox+m[0]*o.S)/o.W*1.2-.6);zitter(34);staub(m[0]-110,m[1],4,1.2);staub(m[0]+90,m[1]-30,4,1.2);if(o.weiter)o.weiter(i)}catch(e){if(e!==ENDE)console.error(e)}}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}if(!['Enter',' '].includes(e.key)||e.target===o.d.weg||e.composedPath&&e.composedPath()[0]===o.d.weg)return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat||!o.weiter)return;o.selbst=false;o.ruhe=performance.now();
 const P=(x,y)=>[x,y,o.ox+x*o.S,o.oy+y*o.S];if(o.phase===1)o.weiter(klopf(...P(640,960)));else if(o.phase===2)o.weiter();else if(o.phase===3){klopf(...P(...Z[2].m));o.weiter('hohl')}else if(o.phase===4){const i=[0,1,2].find(j=>!o.gelegt.some(g=>g.i===j)&&!(o.los[j]&&o.los[j].geht));if(i!=null){locker(i);hebe(i)}}else if(o.phase===5)o.weiter()}

/* ---------- Jedes Bild ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const dt=min(50,t-(o.alt||t));o.alt=t;
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(p>=1?1:l.art(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 if(o.K)traege();
 if(o.staub.length){for(const s of o.staub){s.t-=dt;s.x+=s.vx*dt/16;s.y+=s.vy*dt/16;if(s.g)s.vy+=s.g*dt/16;else{s.vx*=.97;s.vy*=.97}}o.staub=o.staub.filter(s=>s.t>0);o.neuB=true}
 if(o.neuA){o.neuA=false;maleA()}if(o.neuB){o.neuB=false;maleB()}
 // Flackern: nur Helligkeit, das Bild steht still
 const u=t/1000,w=o.wild;let g=.74+.1*sin(u*7.3)+.07*sin(u*12.9+1.4)+.05*sin(u*21.7);if(w)g=klemm(g-w*(.35+.4*sin(u*31)*sin(u*17.3)),.04,1);if(o.ruhig)g=.78;o.d.glut.style.opacity=(g*o.hell).toFixed(3);o.d.nacht.style.opacity=(o.ruhig?1:klemm(.97+.05*sin(u*5.1+.8)+.03*sin(u*13.1)+(w?w*.2:0),0,1)).toFixed(3);
 if(w&&o.dunkel<1)o.d.schwarz.style.opacity=klemm(o.dunkel+w*(.32+.34*sin(u*27)*sin(u*19)),0,1).toFixed(3);
 if(o.bpm&&t-o.herzT>60000/o.bpm){o.herzT=t;Ton.spiel('x_herz',o.herzV)}
 if(o.tropf&&t>o.tropf){o.tropf=t+5200+random()*7000;Ton.spiel(random()<.5?'tropf1':'tropf2',.34,.94+random()*.12,random()<.5?-.7:.6)}
 hand(t)}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=a+(v-a)*t;O.d.schwarz.style.opacity=O.dunkel})};
const reich=(v,ms)=>{const a=O.r;return lauf(ms,t=>{O.r=a+(v-a)*t;schleier()})};
/* Eine Flamme springt an: kurz hell, kurz zurück, dann ruhig */
const flamme=async()=>{const s=O.d.schwarz.style;for(const[v,ms]of O.ruhig?[[0,60]]:[[.35,60],[.72,70],[.18,80],[.44,70],[0,360]])await dunkel(v,ms);s.opacity=0};

/* ---------- Der Ablauf ---------- */
/* Im Dunkeln rücken Kohlestücke zur Seite, die sonst über dem Stoff lägen */
function frei2(){for(const k of O.K){const dx=k.x-FETZEN[0],dy=k.y-FETZEN[1],D=hypot(dx,dy)||1,m=215+k.b*.5;if(D<m){k.x=FETZEN[0]+dx/D*m;k.y=FETZEN[1]+dy/D*m;k.vx=k.vy=0}}O.neuB=true}
async function ablauf(){const o=O;
 // Dunkel. Ein Streichholz, die Kerze brennt.
 await schlaf(260);Ton.spiel('streich',.85);await schlaf(420);Ton.schleife('keller',.3,2.5);o.tropf=performance.now()+3800;await flamme();
 // Klopfen. Wer nichts tut, dem hilft die Szene weiter: erst nach langer Pause, danach zügiger, bis er selbst etwas anfasst.
 const selbst=(ph,ms,tu)=>{const p=voll=>{if(O!==o||o.zu||o.phase!==ph||!o.weiter)return;if(!voll&&!o.selbst)return void setTimeout(p,ms*.55,true);o.selbst=true;tu()};setTimeout(p,o.selbst?ms*.45:ms,!o.selbst)};
 o.phase=1;aufgabe(o.maus?'klopfm':'klopf');satz(0);geste('tipp',430,560,2600);const w1=bis();selbst(1,17000,()=>o.weiter());await w1;
 // Unter der Kohle klingt es anders
 geste();await schlaf(o.fest>=3?620:480);satz(1);aufgabe('kohle');o.phase=2;o.pruef=0;geste('quer',600,960,2600);const w2=bis();selbst(2,30000,()=>o.weiter());await w2;
 o.phase=0;geste();o.finger=null;aufgabe();await raeume();await schlaf(160);
 // Hohl. Die Ziegel sind lose.
 satz();aufgabe('noch');o.phase=3;geste('tipp',...Z[2].m,2600);const w3=bis();selbst(3,14000,()=>{klopf(...Z[2].m,o.ox+Z[2].m[0]*o.S,o.oy+Z[2].m[1]*o.S);o.weiter&&o.weiter()});await w3;
 geste();await schlaf(520);satz(2);aufgabe('zieh');o.phase=4;o.d.sz.classList.add('greif');for(let i=0;i<3;i++)if(!o.los[i])o.los[i]={x:0,h:0,w:0,al:0};
 lauf(900,t=>{for(const q of o.los)if(q&&q.al!=null)q.al=t;o.neuB=true}).then(()=>{for(const q of o.los)if(q)q.al=null;for(let i=0;i<3;i++)if(o.los[i])locker(i)}).catch(()=>{});
 const naechster=()=>{const j=[2,0,1].find(q=>!o.gelegt.some(g=>g.i===q));if(j!=null)geste('rauf',...Z[j].m,o.gelegt.length?4200:2600)};
 for(let n=1;n<=3;n++){naechster();if(o.gelegt.length<n){const w=bis(),h=setInterval(()=>{if(O!==o||o.zu)return clearInterval(h);if(performance.now()-o.ruhe>(o.selbst?6500:15000)&&o.phase===4){o.selbst=true;const j=[2,0,1].find(q=>!o.gelegt.some(g=>g.i===q));clearInterval(h);if(j!=null){locker(j);hebe(j)}}},800);await w;clearInterval(h)}
  // Mit jedem Ziegel wird es enger, dunkler und stiller
  reich([0,1220,980,760][n],900).catch(()=>{});Ton.schleife('keller',[0,.2,.1,.03][n],1.2);if(n===1)satz();o.bpm=[0,54,70,88][n];o.herzV=[0,.4,.62,.85][n];if(n===2)o.tropf=0}
 // Ein Luftzug, die Kerze geht aus
 o.phase=0;geste();o.d.sz.classList.remove('greif');aufgabe();await schlaf(520);o.wild=.55;await schlaf(420);o.wild=1;await schlaf(480);Ton.spiel('aus',.9);o.wild=0;o.dunkel=1;o.d.schwarz.style.opacity=1;o.hell=0;Ton.schleife('keller',0,.3);o.bpm=46;await schlaf(1150);
 // Ein Streichholz: für einen Augenblick sieht man, was dort liegt
 o.nah=true;o.r=500;frei2();o.d.sz.classList.add('nah');kamera();aufgabe('licht');o.phase=5;geste('mitte',0,0,1700);const w5=bis();selbst(5,9000,()=>o.weiter());await w5;
 o.phase=0;geste();aufgabe();o.bpm=0;Ton.spiel('streich',.95);await schlaf(430);o.hell=1;await flamme();Ton.spiel('x_sting',.42);await schlaf(2150);reich(250,1100).catch(()=>{});await schlaf(620);o.wild=.45;await schlaf(420);o.wild=0;await dunkel(1,260);await schlaf(620);return'gut'}

function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.stille(o);removeEventListener('resize',masse);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz;o.d.schwarz.style.transition=r==='gut'?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.hand])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},r==='gut'?0:260)}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-stein';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c),jetzt=performance.now();
 const o=O={...opt,host,fertig,d:{sz:q('.sz'),nacht:q('.nacht'),glut:q('.glut'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),text:q('.text'),hand:q('.hand')},ca:q('.ca'),cb:q('.cb'),
  zu:false,wart:new Set(),laeufe:new Set(),klang:new Set(),staub:[],K:null,offen:[],los:[],gelegt:[],phase:0,fest:0,weg:0,kt:0,pruef:0,r:1500,hell:1,dunkel:1,wild:0,bpm:0,herzV:0,herzT:0,tropf:0,selbst:false,ruhe:jetzt,ruhig:ruhig(),maus:matchMedia('(hover:hover) and (pointer:fine)').matches,rest:new Float32Array(ZW*(ceil(BETT[3]/ZELLE)+1)).fill(1)};
 o.saetze=opt.saetze||[];o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{const b=BI.bett,w=b.naturalWidth,h=b.naturalHeight;o.kohlebett=leinwand(w,h);o.kohlebett.getContext('2d').drawImage(b,0,0);
  o.russ=leinwand(48,34);let c=o.russ.getContext('2d');c.drawImage(b,0,0,48,34);c.globalCompositeOperation='source-in';c.fillStyle='#0c090b';c.fillRect(0,0,48,34);
  const rund=(g,st)=>{const e=leinwand(g,g),c=e.getContext('2d'),v=c.createRadialGradient(g/2,g/2,0,g/2,g/2,g/2);for(const[p,f]of st)v.addColorStop(p,f);c.fillStyle=v;c.fillRect(0,0,g,g);return e};
  o.pinsel=rund(128,[[0,'rgba(0,0,0,.95)'],[.55,'rgba(0,0,0,.82)'],[1,'rgba(0,0,0,0)']]);o.fleck=rund(64,[[0,'rgba(0,0,0,.85)'],[.5,'rgba(0,0,0,.5)'],[1,'rgba(0,0,0,0)']]);o.wolke=rund(64,[[0,'rgba(160,138,122,.8)'],[.5,'rgba(140,118,104,.35)'],[1,'rgba(130,110,96,0)']]);o.korn=rund(16,[[0,'#8d6f60'],[.7,'#5a4238'],[1,'rgba(60,40,34,0)']]);
  o.K=haufen();o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);document.body.append(host);
  addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);
  Promise.race([Promise.resolve(Ton.an(opt.ac)),new Promise(ok=>setTimeout(ok,250))]).then(ablauf).then(()=>schluss('gut')).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;host.remove();fertig('fehler')}})}
window.tfStein={vor,bereit,spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,Z,BI,Ton,frei,T,PUNKTE}};
})();
