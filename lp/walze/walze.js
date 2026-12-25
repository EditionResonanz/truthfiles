/* Truth Files – „Die Walze“ (walze.js), Fall 2, der Phonograph im Salon
   Stellas Stimme lebt nur, solange der Spieler dreht: Er fährt mit dem Finger (oder der Maus) im Kreis, die Walze läuft, ihre Stimme
   kommt aus dem Trichter und ihr Bild spiegelt sich im Messing. Wird er langsamer, sinkt die Stimme; lässt er los, ist es dunkel und still.
   Am Ende kratzt nur noch die Nadel. Dann muss er selbst loslassen.
   Nur Bühne: Aufnahme und Text kommen aus dem Fall, Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar (jeder Satz steht
   da), ohne Kreisen lösbar (Antippen gibt Schwung), mit Tastatur lösbar (Eingabetaste halten). Dreht nach einer Weile von selbst.

   tfWalze.vor(ac,url)   Bilder und Aufnahme schon vorher holen
   tfWalze.bereit()      sind alle Bilder da?
   tfWalze.spiele(o)     Promise mit 'gut' (zu Ende gehört), 'weg' (übersprungen) oder 'fehler'. Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, url, absaetze:[7 Absätze der Walze], cue:[7 Einsätze in Sekunden], gross, ton:()=>({v,f}), ac}
   tfWalze.laeuft()      läuft sie gerade? */
(()=>{'use strict';
if(window.tfWalze)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/walze/walze.js').replace(/[^/]*$/,'');

/* ---------- Das Gemälde: Einheiten des Originals (2048 × 2048) ---------- */
const GRUND=[300,0,1748,1500],MUND=[1040,100,620,760],RAND={x:1325.5,y:487,a:243,b:342,w:-.047},SCHLUND=[1470,500];
/* Einsatzzeiten in Sekunden, an den Aufnahmen gemessen. s = die Sätze der ersten Nachricht, u = Uhrenschläge, rest = Summen, Tür, Mann, Stella, Nadel, Ende */
const ZEIT={it:{s:[1.8,3.5,7.25,9.3,11.05],u:[12.75,14.05],rest:[12.6,15.6,18.2,20.65,23.8,25.4]},
 es:{s:[2.6,4.65,9.05,10.65,13],u:[13.4,14.7],rest:[14.75,16.8,19.3,21.8,24.8,26.2]},de:{s:[1.55,3.75,8.5,10.55,12.75],u:[15.4,16.75],rest:[15.1,18.75,21.75,23.85,27.25,28.8]},
 en:{s:[1.5,4.35,8.65,10.8,13],u:[13.85,15.2],rest:[14.95,17.2,19.75,22,25.15,26.6]},
 fr:{s:[1.6,3.55,8,10.1,12.3],u:[12.85,14.2],rest:[14.1,16.2,18.6,21.45,24.6,26.1]}};
const T={ // DE, EN, FR; m = mit der Maus, l = ohne Ton
 feder:['Die Feder ist gebrochen. Die Walze läuft nur, solange du sie drehst.','The spring is broken. The cylinder only runs while you keep turning it.','Le ressort est cassé. Le cylindre ne tourne que si tu l’entraînes toi-même.',"La molla è rotta. Il cilindro gira solo finché lo fai girare tu.","El resorte está roto. El cilindro solo suena mientras lo hagas girar."],
 dreh:['Dreh den Phonographen von Hand. Fahr mit dem Finger im Kreis.','Turn the phonograph by hand. Move your finger in a circle.','Fais tourner le phonographe à la main. Décris des cercles avec le doigt.',"Fai girare il fonografo a mano. Muovi il dito in cerchio.","Haz girar el fonógrafo a mano. Traza círculos con el dedo."],
 drehm:['Dreh den Phonographen von Hand. Fahr mit der Maus im Kreis.','Turn the phonograph by hand. Move the mouse in a circle.','Fais tourner le phonographe à la main. Décris des cercles avec la souris.',"Fai girare il fonografo a mano. Muovi il mouse in cerchio.","Haz girar el fonógrafo a mano. Traza círculos con el ratón."],
 gut:['Gleichmäßig weiter. Hör genau hin.','Nice and steady. Listen closely.','Garde le rythme. Écoute bien.',"Continua così, regolare. Ascolta bene.","Sigue a ese ritmo. Escucha con atención."],
 gutl:['Gleichmäßig weiter. Lies mit.','Nice and steady. Read along.','Garde le rythme. Lis en même temps.',"Continua così, regolare. Leggi intanto.","Sigue a ese ritmo. Lee mientras gira."],
 schnell:['Etwas langsamer.','A little slower.','Un peu moins vite.',"Un po’ più lentamente.","Un poco más despacio."],
 weiter:['Dreh weiter, sonst verstummt sie.','Keep turning, or she falls silent.','Continue de tourner, sinon elle se tait.',"Continua a girare, altrimenti la voce tace.","Sigue girando o su voz se apagará."],
 los:['Mehr ist nicht auf der Walze. Lass los.','That is all there is on the cylinder. Let go.','Il n’y a rien de plus sur le cylindre. Lâche-le.',"Sul cilindro non c’è altro. Lascia andare.","No hay nada más en el cilindro. Suéltalo."],
 losm:['Mehr ist nicht auf der Walze. Halt an.','That is all there is on the cylinder. Stop turning.','Il n’y a rien de plus sur le cylindre. Arrête-toi.',"Sul cilindro non c’è altro. Fermati.","No hay nada más en el cilindro. Detente."],
 weg:['Überspringen','Skip','Passer',"Salta","Saltar"]};
const BILDER=['grund','geist','tuer','mann'],BI={},{hypot,min,max,sin,cos,atan2,exp,abs,sqrt,PI,round,ceil}=Math,klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t);
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n+'.webp';return i}

/* ---------- Die Aufnahme ---------- */
const Ton={ac:null,url:'',roh:null,buf:null,holt:null,kurve:null,
 hole(url){if(!url)return Promise.resolve();if(this.url!==url){this.url=url;this.roh=this.buf=this.holt=this.kurve=null}
  return this.holt||(this.holt=fetch(url).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>{if(this.url===url){this.roh=b;return this.lies()}}).catch(()=>{if(this.url===url)this.holt=null}))},
 lies(){const b=this.roh;if(!this.ac||!b||this.buf)return;this.roh=null;const u=this.url;return new Promise(ok=>{try{this.ac.decodeAudioData(b.slice(0),q=>{if(this.url===u){this.buf=q;this.miss(q)}else this.roh=null;ok()},()=>ok())}catch(e){ok()}})},
 /* Lautstärke alle 20 ms: daran atmet das Licht im Trichter */
 miss(q){const d=q.getChannelData(0),n=round(q.sampleRate*.02),k=new Float32Array(ceil(d.length/n));let m=.001;for(let i=0;i<k.length;i++){let s=0;for(let j=i*n,e=min(d.length,j+n);j<e;j+=3)s+=d[j]*d[j];k[i]=sqrt(s*3/n);if(k[i]>m)m=k[i]}for(let i=0;i<k.length;i++)k[i]=klemm((k[i]/m-.09)/.5,0,1);this.kurve=k},
 an(ac){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf=null;this.kurve=null;if(!this.roh)this.holt=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-8;k.knee.value=4;k.ratio.value=12;k.attack.value=.002;k.release.value=.15;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}},
 halt(t=.05){const o=O,q=o&&o.q;if(!q)return;o.q=null;try{const c=this.ac.currentTime;q[1].gain.cancelScheduledValues(c);q[1].gain.setTargetAtTime(0,c,t/3);q[0].stop(c+t+.05)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
function vor(ac,url){if(spart())return;BILDER.forEach(bild);Ton.an(ac);Ton.hole(url);if(ac)Ton.lies()}
const bereit=()=>!spart()&&!O&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten der Text des Falls ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.lage{position:absolute;inset:0;pointer-events:none}.schwarz{background:#000}.nacht{background:#020103}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 18px;background:linear-gradient(#000000f5 58%,#000000c4 80%,#0000)}.oben>div,.unten>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold)}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.unten{display:flex;justify-content:center;padding:26px 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000d0 34%,#000000f5)}
.text{transition:opacity .25s;display:flex;flex-direction:column;gap:5px}.wer{font:400 calc(15px*var(--f))/1.3 'Special Elite','Courier New',monospace;color:var(--gold)}.wer.allein{font-size:calc(18px*var(--f));line-height:1.36}.was{font:400 calc(21px*var(--f))/1.36 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 10px #000;text-wrap:balance}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}.kreis i{position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;border:3px solid #f0c25e;opacity:.5;box-shadow:0 0 14px #000,inset 0 0 14px #000}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:rund 1.7s linear infinite}@keyframes rund{from{transform:rotate(-90deg) translate(46px) rotate(90deg)}to{transform:rotate(270deg) translate(46px) rotate(-270deg)}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:62px;height:62px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas class="ca"></canvas><canvas class="cb"></canvas><div class="lage nacht"></div><div class="lage schwarz"></div><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div><p class="text" aria-live="polite"><span class="wer"></span><span class="was"></span></p></div></div></div><div class="kreis"><i></i><b>'+HAND+'</b></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,tx=k=>T[k][O.lang==='it'?3:O.lang==='de'?0:O.lang==='fr'?2:O.lang==='es'?4:1];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,ok(){o.wart.delete(w);ok()}})});
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;o.auft=performance.now();e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
function zeile(z){const o=O;if(o.zl===z)return;o.zl=z;const e=o.d.text,rein=()=>{o.d.wer.textContent=z?z.l||'':'';o.d.was.textContent=z?z.t:'';o.d.wer.hidden=!(z&&z.l);o.d.was.hidden=!(z&&z.t);o.d.wer.classList.toggle('allein',!(z&&z.t))};clearTimeout(o.zlt);if(o.ruhig||!e.textContent){rein();e.style.opacity=1;return}e.style.opacity=0;o.zlt=setTimeout(()=>{if(O!==o)return;rein();e.style.opacity=1},150)}
/* Aus den sieben Absätzen der Walze werden kurze Zeilen mit Einsatzzeit. Regieanweisungen in Klammern stehen golden da, Gesprochenes in Anführungszeichen. */
function zeilen(abs,cue,lang){abs=abs.map(p=>p.replace(/(\w)'(\w)/g,'$1’$2'));const Z=ZEIT[lang]||{s:null,u:[cue[2]+.1,cue[2]+1.45],rest:[...cue.slice(2),cue[6]+1.4]},l=[],klar=s=>s.replace(/\]\.\s*$/,'.').replace(/^\s*\[|\]\s*$/g,'').trim(),satz=s=>s.match(/[^.!?…]+[.!?…]+[\s\u00a0\u202f]*/g)||[s],
  rede=p=>{const m=p.match(/[„“"«]/);if(!m)return{l:'',a:'',z:'',s:[klar(p)]};const i=m.index,q=p.slice(i).trim(),a=q.match(/^[„“"«][\s\u00a0\u202f]*/)[0],z=(q.match(/[\s\u00a0\u202f]*[“”"»]$/)||[''])[0];return{l:p.slice(0,i).replace(/[\s\u00a0\u202f:]+$/,''),a:a.replace('"','“'),z:z.replace('"','”'),s:satz(q.slice(a.length,q.length-z.length)).map(x=>x.trim())}};
 l.push({ab:0,l:klar(abs[0]||''),t:''});
 const n=rede(abs[1]||''),S=Z.s&&Z.s.length===n.s.length?Z.s:(()=>{const g=n.s.reduce((x,y)=>x+y.length,0)||1,d=Z.rest[0]-cue[1];let v=0;return n.s.map(x=>{const t=cue[1]+d*v/g;v+=x.length;return t})})();
 n.s.forEach((x,i)=>l.push({ab:S[i],l:i?'':n.l,t:n.a+x+n.z}));
 const[su,tu,ma,st,na,en]=Z.rest;l.push({ab:su,l:klar(abs[2]||''),t:''},{ab:tu,l:klar(abs[3]||''),t:''});for(const[t,p]of[[ma,abs[4]],[st,abs[5]]]){const r=rede(p||'');l.push({ab:t,l:r.l,t:r.a+r.s.join(' ')+r.z})}
 const k=satz(klar(abs[6]||'')).map(x=>x.trim());l.push({ab:na,l:k[0]||'',t:''});
 return{l,schluss:{l:k.slice(1).join(' '),t:''},an:S[0],u:Z.u,tuer:tu,mann:ma,sie:st,nadel:na,ende:en}}

/* ---------- Bild ---------- */
function masse(){const o=O;if(!o)return;const s=o.d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.25,H/690):W>=600&&H>=800?1.2:1);const d=o.d,a=d.aufgabe.textContent,wer=d.wer.textContent,was=d.was.textContent,hw=d.wer.hidden,hs=d.was.hidden;
 // Kopf und Fuß behalten während der ganzen Szene ihre Höhe: Maß nimmt jeweils der längste Text
 const alle=[...o.Z.l,o.Z.schluss,{l:'',t:tx('feder')}],auf=[o.maus?'drehm':'dreh','gut','weiter',o.maus?'losm':'los'].map(tx);d.wer.hidden=d.was.hidden=false;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight=d.text.style.minHeight='';let ha=0,ht=0;for(const t of auf){d.aufgabe.textContent=t;ha=max(ha,d.aufgabe.offsetHeight)}for(const z of alle){d.wer.textContent=z.l||'';d.was.textContent=z.t||'';d.wer.hidden=!z.l;d.was.hidden=!z.t;d.wer.classList.toggle('allein',!z.t);ht=max(ht,d.text.offsetHeight)}
  d.aufgabe.style.minHeight=ha+'px';d.text.style.minHeight=ht+'px';o.oh=d.oben.offsetHeight;o.uh=d.unten.offsetHeight;if(o.oh+o.uh+min(300,H*.48)<=H)break}
 d.aufgabe.textContent=a;d.wer.textContent=wer;d.was.textContent=was;d.wer.hidden=hw;d.was.hidden=hs;d.wer.classList.toggle('allein',hs);
 // Kamera: der Trichter füllt die freie Mitte, am Handy bleibt darunter Platz für den Daumen
 const hoch=W/H<.95,fr=H-o.oh-o.uh,platz=hoch?klemm(fr*.27,70,150):0,S=o.S=max(.24,min(W*(hoch?.8:.5)/512,(fr-platz+14)/716));o.ox=W/2-1330*S;o.oy=o.oh-4+(hoch?max(0,(fr-platz-716*S)*.4):(fr-716*S)/2)-128*S;
 const hu=o.oy+846*S,tief=H-o.uh+20-hu,kk=hoch?klemm(tief/143,.6,1):1,ky=hoch?hu+46*kk+max(0,(tief-143*kk)/2):o.oy+(RAND.y+90)*S,kx=hoch?W/2:W/2+min(W*.32,430*S);o.d.kreis.style.transform=`translate(${kx}px,${ky}px) scale(${kk})`;
 const p=o.dpr=min(2,devicePixelRatio||1);o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.width=W+'px';o.ca.style.height=H+'px';
 // Die bewegte Leinwand deckt nur den Trichter ab
 const R=o.R=[round(o.ox+(MUND[0]-20)*S),round(o.oy+(MUND[1]-20)*S),ceil((MUND[2]+40)*S),ceil((MUND[3]+40)*S)];const pc=o.pc=p*o.fein;o.cb.width=round(R[2]*pc);o.cb.height=round(R[3]*pc);o.cb.style.cssText=`left:${R[0]}px;top:${R[1]}px;width:${R[2]}px;height:${R[3]}px`;
 const c=o.ca.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,o.ca.width,o.ca.height);c.setTransform(S*p,0,0,S*p,o.ox*p,o.oy*p);c.imageSmoothingQuality='high';c.drawImage(BI.grund,...GRUND);
 // Der Trichter selbst, einmal in Bildschirmgröße gemalt: spart in jedem Bild das Verkleinern
 const fertig=(n,schatten)=>{const e=document.createElement('canvas');e.width=o.cb.width;e.height=o.cb.height;const g=e.getContext('2d');g.setTransform(S*pc,0,0,S*pc,(o.ox-R[0])*pc,(o.oy-R[1])*pc);g.imageSmoothingQuality='high';if(n==='grund')g.drawImage(BI.grund,...GRUND);else g.drawImage(BI[n],...MUND);if(schatten){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,e.width,e.height)}return e};
 o.F={grund:fertig('grund'),geist:fertig('geist'),dunkel:fertig('geist',1),tuer:fertig('tuer'),mann:fertig('mann')};o.malt=true}
/* Ein Lichtfleck wandert auf dem Trichterrand mit der Kurbel: weiche Bögen, nur Helligkeit */
function glanz(c,phi,staerke,breit){const{x,y,a,b,w}=RAND;c.lineCap='round';for(const[l,d,s]of[[.62,15,.10],[.40,12,.16],[.20,8,.30],[.09,5,.42]]){c.strokeStyle=`rgba(255,226,160,${s*staerke})`;c.lineWidth=d*breit;c.beginPath();c.ellipse(x,y,a,b,w,phi-l,phi+l);c.stroke()}}
function male(){const o=O,c=o.cb.getContext('2d'),p=o.pc,S=o.S,F=o.F;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,o.cb.width,o.cb.height);c.drawImage(F.grund,0,0);
 if(o.tuer>.01){c.globalAlpha=o.tuer*.5;c.globalCompositeOperation='source-over';c.globalCompositeOperation='screen';c.globalAlpha=o.tuer;c.drawImage(F.tuer,0,0);c.globalCompositeOperation='source-over'}
 if(o.mann>.01){c.globalAlpha=o.mann;c.drawImage(F.mann,(1-o.mann)*15*S*p,0)}
 if(o.g>.01){c.globalAlpha=.55*o.g;c.drawImage(F.dunkel,0,0);c.globalCompositeOperation='screen';c.globalAlpha=.82*o.g;c.drawImage(F.geist,0,0)}
 const k=()=>c.setTransform(S*p,0,0,S*p,(o.ox-o.R[0])*p,(o.oy-o.R[1])*p);
 if(o.hl>.01){k();c.globalAlpha=1;c.globalCompositeOperation='screen';const r=250+90*o.lv,v=c.createRadialGradient(...SCHLUND,0,SCHLUND[0]-60,SCHLUND[1],r),h=o.hl*(.10+.30*o.lv);v.addColorStop(0,`rgba(255,190,98,${h})`);v.addColorStop(.45,`rgba(255,160,70,${h*.45})`);v.addColorStop(1,'rgba(255,140,50,0)');c.fillStyle=v;c.beginPath();c.ellipse(RAND.x,RAND.y,RAND.a-8,RAND.b-8,RAND.w,0,7);c.fill();
  c.globalCompositeOperation='lighter';const st=o.hl*(.62+.3*o.lv)+o.puls*.5;glanz(c,o.phi,st,1);glanz(c,o.phi+PI,st*.45,.8);if(o.puls>.02){c.globalAlpha=o.puls*.5;c.strokeStyle='rgba(255,224,160,.5)';c.lineWidth=10;c.beginPath();c.ellipse(RAND.x,RAND.y,RAND.a,RAND.b,RAND.w,0,7);c.stroke()}}
 c.globalAlpha=1;c.globalCompositeOperation='source-over'}

/* ---------- Drehen: gezählt wird, wie schnell sich die Richtung des Fingers ändert. So ist egal, wo und wie groß der Kreis ist. ---------- */
function fahr(x,y,t){const o=O,f=o.f;if(!f)return;const dx=x-f.x,dy=y-f.y;if(hypot(dx,dy)<4)return;const h=atan2(dy,dx),dt=max(1,t-f.t);f.weg+=hypot(dx,dy);
 if(f.h!=null&&dt<160){let d=h-f.h;d=atan2(sin(d),cos(d));if(abs(d)<1.9){const w=klemm(d/dt*1000,-30,30);o.w+=(w-o.w)*min(1,dt/100);if(abs(o.w)>1.2){o.wt=t;o.richt=o.w<0?-1:1;tat()}}else o.w*=.4}
 f.h=h;f.x=x;f.y=y;f.t=t}
/* Der Spieler tut etwas: Die Hilfe tritt zurück */
function tat(){const o=O;o.ruhe=performance.now();o.selbst=false;o.selbstMal=true}
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button)return;e.preventDefault();o.f={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),t0:performance.now(),weg:0,h:null,druck:1};o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O;if(!o||o.zu)return;const t=performance.now();if(!o.f&&e.pointerType==='mouse')o.f={id:e.pointerId,x:e.clientX,y:e.clientY,t,t0:t,weg:0,h:null};const f=o.f;if(!f||e.pointerId!==f.id)return;fahr(e.clientX,e.clientY,t)}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.d.sz.classList.remove('greift');if(e.type==='pointerup'&&f.druck&&f.weg<14&&performance.now()-f.t0<400)schwung(.62);o.f=null;o.w=0}
/* Antippen oder Mausrad: ein Stoß, wie an einem Schwungrad */
function schwung(v){const o=O;if(o.zu||o.phase<1)return;o.om=min(1.2,o.om+v);tat()}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}if(!['Enter',' ','ArrowRight','ArrowUp'].includes(e.key)||e.target===o.d.weg||e.composedPath&&e.composedPath()[0]===o.d.weg)return;e.preventDefault();e.stopPropagation();o.taste=e.type==='keydown';if(o.taste)tat()}

/* Umdrehungen je Sekunde → Abspieltempo. In einem breiten Bereich klingt sie richtig, darunter sinkt die Stimme, darüber wird sie hell. */
const tempo=u=>u<.05?0:u<.42?(u/.42)**.8:u<=2?1+(u-1)*.015:min(1.4,1.015+(u-2)*.3);
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),dt=min(50,roh),s=dt/1000,jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt der Trichter nicht nach, wird er gröber gemalt, statt zu ruckeln
 if(o.om>.3&&o.fein>.5&&roh<400){o.takt+=roh;if(++o.taktn>=16){if(o.takt/o.taktn>30){o.fein=o.fein>.8?.7:.5;masse()}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 if(!o.phase)return;
 // Schwungrad
 if(jetzt-o.wt>70)o.w*=exp(-s/.07);let u=abs(o.w)/(2*PI);if(o.taste||o.selbst)u=max(u,.95);const zug=o.taste||o.selbst||u>.14&&jetzt-o.wt<150;
 if(zug)o.om+=(min(u,3.2)-o.om)*(1-exp(-s/(u>o.om?.15:.35)));else o.om*=exp(-s/.42);if(o.om<.05&&!zug)o.om=0;o.phi+=o.om*2*PI*s*o.richt;
 const r=o.phase===3?0:tempo(o.om);laufwerk(r,s);buehne(r,s,jetzt)}
/* Die Aufnahme folgt dem Schwungrad. Am Ende läuft die Nadel in der leeren Rille im Kreis. */
function laufwerk(r,s){const o=O,Z=o.Z,A=Ton.ac,b=Ton.buf,v=o.pegel('v'),a=Z.nadel+.22,e=min(Z.ende,b?b.duration-.12:Z.ende);o.hoerbar=!!(A&&b&&v>0&&A.state==='running');
 if(r>0&&!o.q&&o.hoerbar)try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.loop=true;q.loopStart=a;q.loopEnd=e;q.playbackRate.value=r;g.gain.value=0;q.connect(g);g.connect(Ton.aus);q.start(0,klemm(o.pos,0,e-.05));o.q=[q,g]}catch(x){}
 if(o.q){const c=A.currentTime;if(!(r>0)||!o.hoerbar)Ton.halt(.06);else{o.q[0].playbackRate.setTargetAtTime(r,c,.012);o.q[1].gain.setTargetAtTime(v*weich(klemm((r-.16)/.5,0,1)),c,.03)}}
 o.pos+=r*s;while(o.pos>e)o.pos-=e-a;if(o.pos>o.weit)o.weit=o.pos;if(o.pos>=Z.nadel)o.durch=true}
function buehne(r,s,jetzt){const o=O,Z=o.Z,p=o.pos,geht=(a,z,auf,ab)=>a+(z-a)*(1-exp(-s/(z>a?auf:ab))),hell=weich(klemm((o.om-.08)/.34,0,1));
 const k=Ton.kurve,laut=o.hoerbar&&k?k[min(k.length-1,p/.02|0)]||0:.35+.3*sin(p*9)*sin(p*3.7);
 o.lv=geht(o.lv,r>0?laut*hell:0,.05,.16);o.hl=geht(o.hl,hell,.2,.34);
 const da=!o.durch&&p>Z.an-.35,rein=!o.durch&&p>Z.tuer+.1&&p<Z.nadel-.15,er=rein&&p>Z.tuer+1.15&&p<Z.nadel-.45,redetEr=p>Z.mann-.1&&p<Z.sie-.1;
 o.g=geht(o.g,da?hell*(redetEr?.62:.82+.18*o.lv):0,.4,o.durch?1.1:.36);o.tuer=geht(o.tuer,rein?hell*.92:0,.45,.3);o.mann=geht(o.mann,er?hell:0,.7,.3);
 o.puls*=exp(-s/.42);Z.u.forEach((z,i)=>{if(!o.schlag[i]&&p>=z&&!o.durch){o.schlag[i]=1;o.puls=1;zitter(22)}});if(!o.tuerk&&p>=Z.tuer&&!o.durch){o.tuerk=1;zitter([14,60,10])}
 male();const n=(.5*(1-o.hl)).toFixed(3);if(n!==o.nalt){o.nalt=n;o.d.nacht.style.opacity=n}
 // Untertitel: die Zeile, die gerade läuft
 if(o.phase<3){let z=null;if(o.weit>.12)for(const q of Z.l)if(p>=q.ab)z=q;if(o.durch)z=Z.l[Z.l.length-1];if(z)zeile(z)}
 // Aufgabe
 const alt=jetzt-o.auft;if(o.om>.3){o.lief+=s;o.still=0}else o.still+=s;o.zuschn=o.om>2.25?o.zuschn+s:0;
 if(o.phase===1){if(o.still>.75&&o.weit>.12){aufgabe('weiter');o.lief=0}else if(o.zuschn>.7&&alt>900)aufgabe('schnell');else if(o.lief>1.1&&o.zuschn===0&&alt>900)aufgabe(o.hoerbar?'gut':'gutl')
  if(o.durch&&(o.nadelt+=s)>.7){o.phase=2;aufgabe(o.maus?'losm':'los');o.d.kreis.classList.remove('an')}}
 if(o.phase===2){o.nadelt+=s;if(o.selbst&&o.nadelt>2.6)o.selbst=false;if(o.nadelt>11){o.taste=false;o.f=null;o.w=0;o.wt=0;o.stopp=true}if(o.stopp)o.om*=exp(-s/.2);if(o.om<.05&&o.weiter)o.weiter()}
 // Kreisende Hand zeigt, was zu tun ist. Wer nichts tut, dem dreht die Szene erst spät, danach zügiger.
 if(o.phase===1){o.d.kreis.classList.toggle('an',!o.selbst&&o.still>(o.weit>.12?1.6:.9));if(!o.selbst&&!o.taste&&jetzt-o.ruhe>(o.selbstMal?9000:16000)&&o.om===0)o.selbst=true}}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=a+(v-a)*t;O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
async function ablauf(){const o=O;await schlaf(250);zeile({l:'',t:tx('feder')});await dunkel(0,900);aufgabe(o.maus?'drehm':'dreh');o.phase=1;o.ruhe=performance.now();
 await bis(); // zu Ende gehört und losgelassen
 o.phase=3;Ton.halt(.1);zeile(o.Z.schluss);aufgabe();await schlaf(1900);await dunkel(1,700);await schlaf(250);return'gut'}

function weg(){if(document.hidden&&O){Ton.halt(.03);O.om=0;O.w=0;O.taste=false;O.ruhe=performance.now()}}
function schluss(r){const o=O;if(!o||o.zu)return;Ton.halt(.25);o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz;o.d.schwarz.style.transition=r==='gut'?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},r==='gut'?0:260)}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-walze';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c),jetzt=performance.now();
 const o=O={...opt,host,fertig,d:{sz:q('.sz'),nacht:q('.nacht'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),text:q('.text'),wer:q('.wer'),was:q('.was'),kreis:q('.kreis')},ca:q('.ca'),cb:q('.cb'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,fein:1,takt:0,taktn:0,dunkel:1,f:null,w:0,wt:0,om:0,phi:-1.9,richt:1,pos:0,weit:0,durch:false,nadelt:0,lv:0,hl:0,g:0,tuer:0,mann:0,puls:0,schlag:[],lief:0,still:0,zuschn:0,auft:0,ruhe:jetzt,selbst:false,selbstMal:false,taste:false,ruhig:ruhig(),maus:matchMedia('(hover:hover) and (pointer:fine)').matches,Z:null};
 o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{o.Z=zeilen(opt.absaetze||[],opt.cue||[0,1.8,15,18.8,21.8,23.9,27.3],o.lang);o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.wer.hidden=o.d.was.hidden=true;o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);document.body.append(host);
  addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault();schwung(min(.5,abs(e.deltaY)/420))},{passive:false});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male();try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);
  Ton.an(opt.ac);Promise.race([Promise.resolve(Ton.hole(opt.url)).then(()=>Ton.lies()),new Promise(ok=>setTimeout(ok,2500))]).then(ablauf).then(()=>schluss('gut')).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;host.remove();fertig('fehler')}})}
window.tfWalze={vor,bereit,spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,zeilen,tempo}};
})();
