/* Truth Files – „Gegen das Licht“ (licht.js), Fall 1, der Valetti-Brief vor der Petroleumlampe
   Der Spieler hält den Liebesbrief selbst vor die Flamme: Das Zimmer wird dunkel, das Papier glüht von hinten auf, und zwischen den Zeilen
   steht hell ein Name, den man nur Stück für Stück lesen kann. Wer zu lange an einer Stelle bleibt, versengt das Papier.
   Nur Bühne: Briefsatz und Firma kommen aus dem Fall, Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar
   (Antippen oder Eingabetaste: der Brief hebt sich an die nächste Stelle). Wer nichts tut, dem macht die Szene es vor.

   tfLicht.vor(ac)     Bilder, Handschrift und Klänge schon vorher holen
   tfLicht.bereit()    sind alle Bilder da?
   tfLicht.spiele(o)   Promise mit 'gut' (selbst gelesen), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                       Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, brief:'der Satz aus dem Brief', firma:['Brettschneider','& Söhne'], gross, ton:()=>({f}), ac}
   tfLicht.laeuft()    läuft sie gerade? */
(()=>{'use strict';
if(window.tfLicht)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/licht/licht.js').replace(/[^/]*$/,'');

/* ---------- Maße: der Bogen hat 880 × 1040 Einheiten, die gemalte Lampe 1200 × 1200, ihre Flamme steht bei 594, 186 ---------- */
const PB=880,PH=1040,LAMPE=1200,FLAMME=[594,186],SCHEIN=296,LESEN=156,NAME=[440,612],KIPP=-.1;
const T={ // DE, EN, FR; m = mit der Maus
 zieh:['Zieh den Brief mit dem Finger vor die Lampe.','Drag the letter in front of the lamp with your finger.','Fais glisser la lettre devant la lampe avec le doigt.',"Trascina la lettera davanti alla lampada con il dito.","Arrastra la carta con el dedo hasta ponerla delante de la lámpara."],
 ziehm:['Zieh den Brief mit der Maus vor die Lampe.','Drag the letter in front of the lamp with the mouse.','Fais glisser la lettre devant la lampe avec la souris.',"Trascina la lettera davanti alla lampada con il mouse.","Arrastra la carta con el ratón hasta ponerla delante de la lámpara."],
 such:['Das Licht scheint durch. Beweg den Brief langsam vor der Flamme.','The light shines through. Move the letter slowly in front of the flame.','La lumière passe au travers. Déplace lentement la lettre devant la flamme.',"La luce passa attraverso la carta. Muovi piano la lettera davanti alla fiamma.","La luz atraviesa el papel. Mueve la carta despacio delante de la llama."],
 lies:['Da steht ein Name im Papier. Lies ihn ganz.','There is a name in the paper. Read all of it.','Il y a un nom dans le papier. Lis-le en entier.',"Nella carta c’è un nome. Leggilo per intero.","Hay un nombre en el papel. Léelo entero."],
 heiss:['Vorsicht, das Papier wird braun! Zieh es kurz weg.','Careful, the paper is turning brown! Pull it away for a moment.','Attention, le papier brunit\u202f! Éloigne-le un instant.',"Attenzione, la carta si scurisce! Allontanala un momento.","¡Cuidado, el papel se está tostando! Apártalo un momento."],
 knapp:['Das war knapp. Halt ihn noch einmal vor die Lampe.','That was close. Hold it up to the lamp once more.','C’était juste. Remets-la devant la lampe.',"C’è mancato poco. Rimettila davanti alla lampada.","Ha faltado poco. Vuelve a poner la carta delante de la lámpara."],
 wieder:['Halt den Brief wieder vor die Lampe.','Hold the letter up to the lamp again.','Remets la lettre devant la lampe.',"Rimetti la lettera davanti alla lampada.","Vuelve a poner la carta delante de la lámpara."],
 heft:['Im Papier steht:','In the paper:','Dans le papier\u00a0:',"Nella carta si legge:","En el papel dice:"],
 weg:['Überspringen','Skip','Passer',"Salta","Saltar"]};
const FIRMA=[['Brettschneider','& Söhne'],['Brettschneider','& Sons'],['Brettschneider','& Fils'],["Brettschneider", "& Figli"],['Brettschneider','& Söhne']],BRIEF=['Mein Engel, nur noch wenige Tage, dann bist du frei …','My angel, only a few more days, and then you will be free …','Mon ange, encore quelques jours, et tu seras libre…',"Angelo mio, ancora pochi giorni e sarai libera…",'Ángel mío, solo unos días más y serás libre…'];
const BILDER=['lampe','bogen','durch'],KLANG=['papier','glut','taste1','taste2','taste3','taste4'],BI={},{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,floor,random}=Math,klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t);
let schrift=null;
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n+'.webp';return i}
/* Die Handschrift „Enricos“. Fehlt sie, steht der Brief in der Schreibschrift des Geräts da. */
function schriften(){return schrift||(schrift=(async()=>{try{const f=new FontFace('TF Valetti',`url(${BASIS}valetti.woff2)`);document.fonts.add(await f.load())}catch(e){}try{await document.fonts.load('700 60px "Playfair Display"','BRETSCHNID&ÖOFLS')}catch(e){}schrift.da=1})())}

/* ---------- Klänge: Papier, Knistern, Schreibmaschine ---------- */
const Ton={ac:null,buf:{},holt:null,aus:null,lauf:null,
 an(ac){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  this.holt=this.holt||Promise.all(KLANG.map(async n=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)return;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){/* ohne diesen Klang weiter */}}))},
 spiel(n,v,o={}){const A=this.ac,b=this.buf[n],p=O?O.pegel():0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime,ab=o.ab||0,d=min(o.dauer||9,b.duration-ab);q.buffer=b;q.playbackRate.value=o.r||1;g.gain.setValueAtTime(0,c);g.gain.linearRampToValueAtTime(v*p,c+.012);if(o.dauer)g.gain.setTargetAtTime(0,c+d*.6,d*.16);q.connect(g);g.connect(this.aus);q.start(c,ab,d+.05)}catch(e){}},
 glut(v){const A=this.ac,b=this.buf.glut,p=O?O.pegel():0;v*=p;if(!A||!b)return;if(!this.lauf){if(!(v>.01)||A.state!=='running')return;const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.loop=true;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start();this.lauf=[q,g]}this.lauf[1].gain.setTargetAtTime(v,A.currentTime,.12)},
 halt(){const l=this.lauf;this.lauf=null;if(l)try{const c=this.ac.currentTime;l[1].gain.setTargetAtTime(0,c,.06);l[0].stop(c+.4)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
function vor(ac){if(spart())return;BILDER.forEach(bild);schriften();Ton.an(ac)}
const bereit=()=>!spart()&&!O&&BILDER.every(n=>BI[n]&&BI[n].da)&&!!(schrift&&schrift.da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten, was man schon gelesen hat ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.lage{position:absolute;inset:0;pointer-events:none}.schwarz{background:#000}.nacht{background:#030102;opacity:0}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{transition:opacity .5s;display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 18px;background:linear-gradient(#000000f5 58%,#000000c4 80%,#0000)}.oben>div,.unten>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold)}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}.aufgabe.rot{color:#ffb08a}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.unten{opacity:0;transition:opacity .5s;display:flex;justify-content:center;padding:30px 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000d0 34%,#000000f5)}.unten.an{opacity:1}
.wer{font:400 calc(15px*var(--f))/1.3 'Special Elite','Courier New',monospace;color:var(--gold)}
.buch{display:flex;flex-wrap:wrap;gap:0 .62em;font:400 calc(25px*var(--f))/1.3 'Special Elite','Courier New',monospace;margin-top:2px}.buch span{white-space:nowrap}.buch i{display:inline-block;width:.68em;text-align:center;font-style:normal;color:#f6eddd59}.buch i.da{color:var(--ink);animation:schlag .16s}@keyframes schlag{from{transform:translateY(-5px);color:#fff}}
.firma{text-align:center;font:700 calc(28px*var(--f))/1.25 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 14px #f0a03c66;text-wrap:balance;opacity:0;transition:opacity .7s}.firma.an{opacity:1}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zug 2.6s ease-in-out infinite}@keyframes zug{0%,12%{transform:none;opacity:0}20%{transform:none;opacity:1}68%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu,.buch i.da{animation:none!important}.kreis b{animation-duration:4.4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas class="ca"></canvas><div class="lage nacht"></div><canvas class="cb"></canvas><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div class="inh"><p class="wer"></p><p class="buch" aria-hidden="true"></p><p class="firma" aria-live="polite" hidden></p></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="lage schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>O.lang==='it'?3:O.lang==='de'?0:O.lang==='fr'?2:O.lang==='es'?4:1,tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,ok(){o.wart.delete(w);ok()}})});
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;o.auft=performance.now();o.aufk=k;e.textContent=t;e.classList.toggle('rot',k==='heiss');e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
const strahl=(r,st)=>{const c=leinwand(r*2,r*2),g=c.getContext('2d'),v=g.createRadialGradient(r,r,0,r,r,r);for(const[a,f]of st)v.addColorStop(a,f);g.fillStyle=v;g.fillRect(0,0,c.width,c.height);return c};

/* ---------- Der Brief: Zeilen in Enricos Hand, der Name als Wasserzeichen ---------- */
/* Jeder Buchstabe des Namens bekommt seinen Platz auf einem flachen Bogen, der leicht schräg im Papier sitzt */
function setze(){const o=O,c=leinwand(4,4).getContext('2d'),[wort,zusatz]=o.firma.map(s=>s.toLocaleUpperCase(o.lang==='de'?'de':o.lang==='fr'?'fr':o.lang==='es'?'es':'en')),B=[];
 const reihe=(w,gr,breit,my,R,n)=>{c.font=`700 ${gr}px "Playfair Display",Georgia,serif`;const z=[...w],m=z.map(x=>c.measureText(x).width+gr*.1),s=m.reduce((a,b)=>a+b,0),q=min(breit/s,1.35);let x=-s*q/2;z.forEach((k,i)=>{const b=m[i]*q,w0=(x+b/2)/R;x+=b;if(k===' ')return;const dx=R*sin(w0),dy=R-R*cos(w0),C=cos(KIPP),D=sin(KIPP),py=my+dy;B.push({z:k,wort:n,x:NAME[0]+dx*C-py*D,y:NAME[1]+dx*D+py*C,w:w0+KIPP,g:gr*q,t:0,da:false})})};
 reihe(wort,70,742,0,2100,0);reihe(zusatz,58,360,102,2100,1);o.B=B}
function buchstabe(c,b,voll){c.save();c.translate(b.x,b.y);c.rotate(b.w);c.font=`700 ${b.g}px "Playfair Display",Georgia,serif`;c.textAlign='center';c.textBaseline='alphabetic';
 if(voll){c.lineWidth=2.4;c.strokeStyle='rgba(120,48,2,.62)';c.strokeText(b.z,1.2,1.5);c.shadowColor='rgba(255,186,104,1)';c.shadowBlur=11*O.q;c.fillStyle='#ffe6c6';c.fillText(b.z,0,0);c.fillText(b.z,0,0);c.shadowBlur=0;c.fillStyle='#fff1dc';c.fillText(b.z,0,0)}
 else{c.fillStyle='rgba(255,232,186,.30)';c.fillText(b.z,-.7,-.7);c.fillStyle='rgba(120,74,30,.20)';c.fillText(b.z,.9,1.1)}c.restore()}
/* Handelsmarke über dem Namen, wie sie Kontore führten: Stab, Querbalken, Kreis mit den Anfangsbuchstaben */
function marke(c){const o=O;c.save();c.translate(NAME[0]+122*sin(KIPP),NAME[1]-122);c.rotate(KIPP);c.lineWidth=4.6;c.lineCap=c.lineJoin='round';c.strokeStyle='#ffe4c2';c.shadowColor='rgba(255,186,104,.95)';c.shadowBlur=9*o.q;c.beginPath();c.moveTo(0,16);c.lineTo(0,-62);c.lineTo(-30,-22);c.lineTo(28,-22);c.moveTo(28,-32);c.lineTo(28,-12);c.moveTo(27,42);c.arc(0,42,27,0,7);c.moveTo(0,16);c.lineTo(0,69);c.stroke();
 c.font='700 25px "Playfair Display",Georgia,serif';c.textAlign='center';c.fillStyle='#ffe4c2';c.fillText(o.firma[0][0],-12.5,51);c.fillText((o.firma[1].match(/\p{L}/u)||['S'])[0],13,51);c.restore()}
function tinte(c,farbe,dicht){const o=O,F='"TF Valetti","Segoe Script","Snell Roundhand",cursive';c.save();c.fillStyle=c.strokeStyle=farbe;c.textBaseline='alphabetic';c.lineJoin='round';
 const z=o.zeilen,xs=[86,118,150];z.forEach((t,i)=>{let g=116;c.font=`${g}px ${F}`;const b=c.measureText(t).width,mx=PB-xs[i%3]-54;if(b>mx){g*=mx/b;c.font=`${g}px ${F}`}c.save();c.translate(xs[i%3],o.zy[i]);c.rotate(-.018-.004*i);c.lineWidth=dicht;c.strokeText(t,0,0);c.fillText(t,0,0);c.restore()});
 c.save();c.translate(PB-92,918);c.rotate(-.05);c.font=`142px ${F}`;c.textAlign='right';c.lineWidth=dicht;c.strokeText('Enrico',0,0);c.fillText('Enrico',0,0);c.lineWidth=2.6;c.lineCap='round';c.beginPath();c.moveTo(-300,34);c.bezierCurveTo(-200,14,-90,40,-14,20);c.stroke();c.restore();c.restore()}
function zeichne(){const o=O,q=o.q=o.k*o.pc,neu=()=>{const e=leinwand(PB*q,PH*q),c=e.getContext('2d');c.setTransform(e.width/PB,0,0,e.height/PH,0,0);c.imageSmoothingQuality='high';return[e,c]};
 // Vorderseite: Papier, Tinte, der Name nur als Hauch einer Prägung
 let[e,c]=neu();c.drawImage(BI.bogen,0,0,PB,PH);c.globalCompositeOperation='multiply';c.fillStyle='#ffe0b0';c.fillRect(0,0,PB,PH);c.globalCompositeOperation='destination-in';c.drawImage(BI.bogen,0,0,PB,PH);c.globalCompositeOperation='source-over';tinte(c,'#33190f',1.1);o.V=e;o.Vc=c;for(const b of o.B)if(b.da)buchstabe(c,b,false);
 // Durchlicht ohne und mit Tinte
 [e,c]=neu();c.drawImage(BI.durch,0,0,PB,PH);marke(c);for(const b of o.B)buchstabe(c,b,true);o.D0=e;o.D0c=c;
 [e,c]=neu();c.drawImage(o.D0,0,0,PB,PH);tinte(c,'rgba(58,20,6,.9)',1.7);o.D=e;o.Dc=c;
 // Schattenriss: macht die Vorderseite dunkel, unten etwas mehr als oben
 [e,c]=neu();c.drawImage(BI.bogen,0,0,PB,PH);c.globalCompositeOperation='source-in';c.fillStyle='#080304';c.fillRect(0,0,PB,PH);o.S=e;
 [e,c]=neu();c.drawImage(o.S,0,0,PB,PH);c.globalCompositeOperation='destination-in';const v=c.createLinearGradient(0,0,0,PH);v.addColorStop(0,'#0000');v.addColorStop(1,'#000000a6');c.fillStyle=v;c.fillRect(0,0,PB,PH);o.S2=e;
 for(const f of o.flecken)brenne(f.x,f.y,f.s);
 const R=o.Rp=ceil(SCHEIN*q);o.L=leinwand(R*2,R*2);o.Lc=o.L.getContext('2d');o.M=strahl(R,[[0,'#fff'],[.34,'rgba(255,255,255,.98)'],[.56,'rgba(255,255,255,.74)'],[.76,'rgba(255,255,255,.34)'],[.9,'rgba(255,255,255,.1)'],[1,'#fff0']]);
 o.K=strahl(ceil(R*.6),[[0,'rgba(255,190,128,.34)'],[.25,'rgba(255,172,100,.20)'],[.6,'rgba(255,150,70,.07)'],[1,'rgba(255,136,50,0)']]);o.Hf=strahl(ceil(R*1.5),[[0,'rgba(255,170,74,.26)'],[.5,'rgba(255,140,50,.09)'],[1,'rgba(255,120,40,0)']]);
 o.Q=strahl(48,[[0,'rgba(196,186,176,.20)'],[.5,'rgba(176,166,158,.09)'],[1,'rgba(160,150,140,0)']])}
/* Versengte Stelle: bleibt für den Rest der Szene im Papier */
function brenne(x,y,s){const o=O;for(const c of[o.Vc,o.Dc,o.D0c]){c.save();c.globalCompositeOperation='multiply';glut(c,x,y,s);c.restore()}}
function glut(c,x,y,s){const r=100,v=c.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,`rgba(104,38,8,${.94*s})`);v.addColorStop(.30,`rgba(150,66,16,${.84*s})`);v.addColorStop(.58,`rgba(206,120,48,${.6*s})`);v.addColorStop(.8,`rgba(232,170,100,${.3*s})`);v.addColorStop(1,'rgba(255,220,170,0)');c.fillStyle=v;c.beginPath();c.arc(x,y,r,0,7);c.fill()}

/* ---------- Bühne vermessen ---------- */
function masse(){const o=O;if(!o)return;const s=o.d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight,d=o.d;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.25,H/690):W>=600&&H>=800?1.2:1);
 const a=d.aufgabe.textContent,auf=[o.maus?'ziehm':'zieh','such','lies','heiss','knapp','wieder'].map(tx),fv=d.firma.hidden;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight=d.inh.style.minHeight='';let h=0;for(const t of auf){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';
  d.firma.hidden=true;d.wer.hidden=d.buch.hidden=false;let u=d.inh.offsetHeight;d.firma.hidden=false;d.wer.hidden=d.buch.hidden=true;u=max(u,d.firma.offsetHeight);d.firma.hidden=fv;d.wer.hidden=d.buch.hidden=!fv;d.inh.style.minHeight=u+'px';o.oh=d.oben.offsetHeight;o.uh=d.unten.offsetHeight;if(o.oh+o.uh+min(290,H*.44)<=H&&d.buch.scrollWidth<=d.buch.clientWidth+1)break}
 d.aufgabe.textContent=a;const V=PH/PB,frei=H-o.oh,hoch=o.hoch=W/H<.95;let B,S,lx;
 if(hoch){B=min(W*.88,W>=600?600:480,(frei-(W>=600?H*.33:klemm(H*.2,120,250)))/V);const oben=H-10-B*V-o.oh;S=klemm(oben/500,.34,.8);lx=W/2;o.ruhx=W/2;o.ruhy=H-10-B*V/2}
 else{B=min(620,frei*.8/V);S=klemm((frei+26)/1040,.34,1.05);lx=W/2-B*.6;o.ruhx=W/2+B*.56;o.ruhy=o.oh+(frei-10)/2}
 o.k=B/PB;o.Bw=B;o.Bh=B*V;o.S0=S;o.FX=lx;const oy=o.oh-20;o.FY=oy+FLAMME[1]*S;
 const p=o.dpr=min(2,devicePixelRatio||1),pc=o.pc=p*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.cb.width=round(W*pc);o.cb.height=round(H*pc);for(const c of[o.ca,o.cb])c.style.cssText=`width:${W}px;height:${H}px`;
 const c=o.ca.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,o.ca.width,o.ca.height);c.setTransform(S*p,0,0,S*p,(lx-FLAMME[0]*S)*p,oy*p);c.imageSmoothingQuality='high';c.drawImage(BI.lampe,0,0,LAMPE,LAMPE);
 // Zeilenabstand richtet sich nach der Zahl der Zeilen
 const n=o.zeilen.length;o.zy=o.zeilen.map((_,i)=>n<=3?[172,306,432][i]:150+i*(300/(n-1)));
 ruheplatz();setzeNeu();zeichne();if(!o.lag||!o.f&&!o.auto&&o.phase<2){o.x=o.zx=o.ruhx;o.y=o.zy2=o.ruhy;o.lag=1}
}
/* Wo der Brief liegt, wenn ihn niemand hält. Die Zeigehand startet auf dem Bogen, wo nichts geschrieben steht, und zieht zur Lampe */
function ruheplatz(){const o=O,B=o.Bw,h=o.hoch;if(h){const tief=o.H-10-o.Bh/2;o.ruhy=o.heft?min(tief,max(o.H-o.uh+34-o.Bh/2,o.FY+96*o.S0+o.Bh/2)):tief}
 const u=o.heft?o.H-o.uh-52:o.H-60,ky=min(o.ruhy+o.Bh*.32,u),k=o.d.kreis.style;k.transform=`translate(${o.ruhx-B*(h?.2:.16)}px,${ky}px)`;k.setProperty('--zx',(h?0:-B*.42)+'px');k.setProperty('--zy',-(h?min(B*.34,ky-o.ruhy+B*.02):B*.12)+'px')}
function setzeNeu(){const o=O,alt=o.B;setze();if(alt)o.B.forEach((b,i)=>{b.da=alt[i].da;b.t=alt[i].t})}

/* ---------- Bild ---------- */
/* Wo die Flamme hinter dem Bogen steht, in Einheiten des Bogens */
function stelle(){const o=O,C=cos(o.w),D=sin(o.w),dx=o.FX-o.x,dy=o.FY-o.y;return[(dx*C+dy*D)/o.k+PB/2,(-dx*D+dy*C)/o.k+PH/2]}
function male(jetzt){const o=O,c=o.cb.getContext('2d'),p=o.pc,k=o.k,q=o.q;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.clearRect(0,0,o.cb.width,o.cb.height);
 // Schein der Flamme an der Lampe
 const hs=o.S0*300*p*(1+.04*(o.fl-1));c.globalCompositeOperation='lighter';c.globalAlpha=klemm((.55+.9*(o.fl-1))*(1-.75*o.zug),0,1);c.drawImage(o.Hf,o.FX*p-hs,o.FY*p-hs,hs*2,hs*2);c.globalCompositeOperation='source-over';
 const C=cos(o.w)*k*p,D=sin(o.w)*k*p;c.setTransform(C,D,-D,C,o.x*p,o.y*p);c.translate(-PB/2,-PH/2);
 c.globalAlpha=1;c.drawImage(o.V,0,0,PB,PH);c.globalAlpha=.75;c.drawImage(o.S2,0,0,PB,PH);c.globalAlpha=klemm(.26+.60*o.deck,0,.9);c.drawImage(o.S,0,0,PB,PH);
 const a=klemm(o.deck*(1-.62*o.zug)*(1+(o.fl-1)*.8),0,1);
 if(a>.01){const[fx,fy]=o.end?[PB/2,PH*.52]:o.st;
  if(o.end){ // am Schluss leuchtet der ganze Bogen
   c.globalAlpha=o.end*.96;c.drawImage(o.D,0,0,PB,PH);if(o.blass){c.globalAlpha=o.end*o.blass*.8;c.drawImage(o.D0,0,0,PB,PH)}}
  if(!o.end||o.end<1){const g=o.Lc,R=o.Rp,x0=fx*q-R,y0=fy*q-R,w=o.D.width,h=o.D.height,sx=max(0,x0),sy=max(0,y0),ex=min(w,x0+2*R),ey=min(h,y0+2*R);
   if(ex>sx+1&&ey>sy+1){g.globalCompositeOperation='copy';g.drawImage(o.D,sx,sy,ex-sx,ey-sy,sx-x0,sy-y0,ex-sx,ey-sy);g.globalCompositeOperation='destination-in';g.drawImage(o.M,0,0);c.globalAlpha=a*(o.end?1-o.end:1);c.drawImage(o.L,fx-R/q,fy-R/q,2*R/q,2*R/q)}}
  c.globalCompositeOperation='screen';const kr=SCHEIN*.6*(o.end?1+1.2*o.end:1);c.globalAlpha=a*(o.end?1-.45*o.end:1);c.drawImage(o.K,fx-kr*.72,fy-kr*1.15,1.44*kr,2.1*kr);const hr=SCHEIN*1.5*(o.end?1.3:1);c.globalAlpha=a*.7;c.drawImage(o.Hf,fx-hr,fy-hr,2*hr,2*hr);c.globalCompositeOperation='source-over';
  // Hitze: die Stelle wird braun, dünner Rauch steigt auf
  if(o.braun>.01&&!o.end){c.globalAlpha=1;c.globalCompositeOperation='multiply';glut(c,o.herd.x,o.herd.y,o.braun);c.globalCompositeOperation='source-over'}}
 if(o.rauch.length){c.setTransform(p,0,0,p,0,0);for(const r of o.rauch){const t=r.t/r.d,g=(16+46*t)*o.k*2.2;c.globalAlpha=klemm(t*5,0,1)*(1-t);c.drawImage(o.Q,r.x-g,r.y-g,2*g,2*g)}}
 c.globalAlpha=1}

/* ---------- Greifen, tippen, Tasten ---------- */
function tat(){const o=O;o.ruhe=performance.now();o.selbstMal=true;o.demo=false;o.d.kreis.classList.remove('an')}
function runter(e){const o=O;if(!o||o.zu||o.phase!==1||e.target.closest&&e.target.closest('button')||e.button||o.f)return;e.preventDefault();if(performance.now()<o.sperre)return;const x=e.clientX,y=e.clientY,finger=e.pointerType!=='mouse';
 const drin=abs(x-o.x)<o.Bw/2&&abs(y-o.y)<o.Bh/2,f=o.f={id:e.pointerId,x,y,x0:x,y0:y,t0:performance.now(),weg:0,los:false};
 // Der Finger hält den Bogen am unteren Rand, damit er nichts verdeckt. Die Maus fasst ihn, wo sie ihn trifft.
 if(finger||!drin){f.ax=(.5-klemm((x-(o.x-o.Bw/2))/o.Bw,.16,.84))*o.Bw;f.ay=-o.Bh*.49}else{f.ax=o.x-x;f.ay=o.y-y}
 try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function greif(){const o=O,f=o.f;if(f.los)return;f.los=true;o.auto=null;tat();o.d.sz.classList.add('greift');Ton.spiel('papier',.5,{r:.94+random()*.12});if(o.aufk==='zieh'||o.aufk==='ziehm'||o.aufk==='wieder'||o.aufk==='knapp')o.gegriffen=true}
function zieht(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;f.x=e.clientX;f.y=e.clientY;f.weg=max(f.weg,hypot(f.x-f.x0,f.y-f.y0));if(!f.los&&f.weg>7)greif()}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.d.sz.classList.remove('greift');o.f=null;if(e.type==='pointerup'&&!f.los&&f.weg<=7){tat();hebe(false)}else o.ruhe=performance.now()}
/* Ohne Ziehen: Der Brief hebt sich von selbst an die nächste Stelle, die noch nicht gelesen ist, und sinkt danach zurück */
function hebe(demo){const o=O;if(o.zu||o.phase!==1||performance.now()<o.sperre)return;const i=o.B.findIndex(b=>!b.da);if(i<0)return;const w=o.B[i].wort,l=o.B.slice(i).filter(b=>b.wort===w&&!b.da).slice(0,5),x=l.reduce((a,b)=>a+b.x,0)/l.length,y=l.reduce((a,b)=>a+b.y,0)/l.length;
 if(!o.auto)Ton.spiel('papier',.42,{r:.95+random()*.1});o.auto={x,y,l,t:0};o.demo=demo;o.d.kreis.classList.remove('an')}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0],pf={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(p===o.d.weg&&!pf||!pf&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||o.phase!==1||performance.now()<o.sperre)return;tat();
 if(!pf){if(!e.repeat)hebe(false);return}
 // Pfeiltasten schieben den Bogen vor der Flamme; ohne weitere Taste sinkt er nach drei Sekunden zurück
 const a=o.auto&&o.auto.hand?o.auto:o.auto={hand:true,x:o.auto?o.auto.x:PB/2,y:o.auto?o.auto.y:PH*.4,t:0,l:[]};a.x=klemm(a.x-pf[0]*46,20,PB-20);a.y=klemm(a.y-pf[1]*46,20,PH-20);a.t=0}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),dt=min(50,roh),s=dt/1000,jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird der Bogen gröber gemalt, statt zu ruckeln
 if((o.f||o.auto)&&o.fein>.5&&roh<400){o.takt+=roh;if(++o.taktn>=18){if(o.takt/o.taktn>30){o.fein=o.fein>.8?.7:.5;masse()}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 const f=o.f;if(f&&!f.los&&o.phase===1&&jetzt-f.t0>170)greif();
 // Wohin will der Bogen?
 let zx=o.ruhx,zy=o.ruhy,tr=.26;if(o.phase===2){zx=o.ex;zy=o.ey;tr=.34}else if(f&&f.los){zx=klemm(f.x+f.ax,-o.Bw*.3,o.W+o.Bw*.3);zy=klemm(f.y+f.ay,-o.Bh*.4,o.H+o.Bh*.3);tr=.06}
 else if(o.auto){const a=o.auto;zx=o.FX-(a.x-PB/2)*o.k;zy=o.FY-(a.y-PH/2)*o.k;tr=.2;a.t+=s;if(a.hand?a.t>3:a.l.every(b=>b.da)&&(a.nach=(a.nach||0)+s)>.75||a.t>4.2)o.auto=null}
 const ax=o.x,ay=o.y,e=1-exp(-s/tr);o.x+=(zx-o.x)*e;o.y+=(zy-o.y)*e;const vx=s?(o.x-ax)/s:0,vy=s?(o.y-ay)/s:0,v=hypot(vx,vy);o.v+=(v-o.v)*(1-exp(-s/.09));
 const zw=o.phase===2?0:klemm(vx*.00022,-.085,.085)+(f||o.auto?0:-.028);o.w+=(zw-o.w)*(1-exp(-s/.13));
 if(o.v>900&&jetzt-o.rasch>620&&f){o.rasch=jetzt;Ton.spiel('papier',.2,{ab:.25+random()*.7,dauer:.4,r:1.05})}
 // Deckt der Bogen die Flamme?
 const[fx,fy]=o.st=stelle(),d=min(fx,PB-fx,fy,PH-fy),deck=o.phase===2?1:weich(klemm((d+26)/70,0,1));o.deck+=(deck-o.deck)*(1-exp(-s/.07));
 // Die Flamme lebt; ein schnell bewegter Bogen macht Zugluft
 const ruh=o.ruhig?.35:1,z=klemm((o.v-1100)/1700,0,1)*klemm(1-hypot(o.x-o.FX,o.y-o.FY)/(o.Bh*1.1),0,1);o.zug+=(z-o.zug)*(1-exp(-s/(z>o.zug?.05:.32)));o.fl=1+ruh*(.045*sin(t*.0071)+.035*sin(t*.0117+1)+.03*sin(t*.0193+2.2)-(o.zug>.1?.14*random():0));
 if(o.phase===1)lies(s,jetzt,fx,fy);
 for(const r of o.rauch){r.t+=s;r.x+=(sin(r.t*2.4+r.p)*9+r.vx)*s;r.y-=34*s*(1+r.t*.3)}o.rauch=o.rauch.filter(r=>r.t<r.d);
 male(jetzt);const n=klemm(.52*o.deck+.34*o.zug-(o.fl-1)*.5,0,.9).toFixed(3);if(n!==o.nalt){o.nalt=n;o.d.nacht.style.opacity=n}}
function lies(s,jetzt,fx,fy){const o=O,hell=o.deck>.6&&o.zug<.5;
 // Nahe am hellen Kern wird Buchstabe für Buchstabe lesbar
 if(hell){let nah=0;for(const b of o.B){const d=hypot(b.x-fx,b.y-10-fy);if(d<SCHEIN*.8)nah++;if(!b.da&&d<LESEN){b.t+=s*(1.25-d/LESEN*.6);if(b.t>.26&&jetzt-o.letzt>75){gelesen(b,jetzt)}}}
  // Lücken schließen sich: Steht links und rechts schon etwas, liest man den Buchstaben mit
  o.B.forEach((b,i)=>{if(!b.da&&b.t>.04&&(o.B[i-1]||{da:1}).da&&(o.B[i+1]||{da:1}).da&&jetzt-o.letzt>90)gelesen(b,jetzt)});
  if(nah>=2&&!o.namen)o.namen=1}
 // Hitze: Wer an einer Stelle bleibt, versengt das Papier
 const h=o.herd,wd=hypot(fx-h.x,fy-h.y);if(o.deck>.6&&!o.auto){if(wd>78){versengt();o.herd={x:fx,y:fy};o.hitze*=.35}else o.hitze+=s*(wd<40?1:.75)}else o.hitze=max(0,o.hitze-s*1.7);
 const br=klemm((o.hitze-2.9)/3.3,0,1);if(br>=o.braun||o.deck>.6)o.braun=br;else if(o.braun>0)versengt();
 Ton.glut(klemm((o.hitze-2.6)/2.4,0,1)*(o.deck>.5?.9:0));
 if(o.hitze>3&&o.deck>.6&&jetzt-o.rt>(o.hitze>4.6?90:170)){o.rt=jetzt;o.rauch.push({x:o.FX+(random()-.5)*22,y:o.FY-6,t:0,d:1.5+random()*.8,p:random()*6,vx:(random()-.5)*12})}
 if(o.hitze>3.5&&!o.warn){o.warn=1;zitter([18,40,18])}if(o.hitze<.8)o.warn=0;
 if(o.hitze>6.4){ // gerade noch gerettet
  versengt();o.hitze=0;o.warn=0;o.f=null;o.d.sz.classList.remove('greift');o.auto=null;o.sperre=jetzt+650;o.knapp=1;o.ruhe=jetzt;Ton.spiel('papier',.7,{r:1.12});zitter([40,30,40])}
 // Aufgabe
 if(o.deck>.55){o.knapp=0;o.oft=1}const n=o.B.filter(b=>b.da).length,alt=jetzt-o.auft,k=o.warn?'heiss':o.knapp?'knapp':o.deck>.4||(o.f&&o.f.los||o.auto)&&o.oft?(o.namen?'lies':'such'):o.oft?'wieder':o.maus?'ziehm':'zieh';
 if(k!==o.aufk&&(k==='heiss'||k==='knapp'||alt>850))aufgabe(k);
 if(n&&!o.heft){o.heft=1;o.d.unten.classList.add('an');ruheplatz()}
 if(n===o.B.length&&o.weiter){versengt();return o.weiter()}
 // Hilfe: erst die Zeigehand, dann macht der Bogen es vor
 const still=!o.f&&!o.auto,w=jetzt-o.ruhe;o.d.kreis.classList.toggle('an',still&&o.deck<.1&&hypot(o.x-o.ruhx,o.y-o.ruhy)<30&&w>(o.selbstMal?2600:700));
 if(still&&w>(o.selbstMal?12000:14000)){o.ruhe=jetzt;hebe(true)}}
function versengt(){const o=O;if(o.braun>.06){o.flecken.push({x:o.herd.x,y:o.herd.y,s:o.braun*.9});brenne(o.herd.x,o.herd.y,o.braun*.9)}o.braun=0;if(o.hitze>2.9)o.hitze=2.2}
function gelesen(b,jetzt){const o=O,i=o.B.indexOf(b);b.da=true;o.letzt=jetzt;if(!o.demo)o.eigen++;const e=o.d.buch.querySelectorAll('i')[i];if(e){e.textContent=b.z;e.classList.add('da')}buchstabe(o.Vc,b,false);Ton.spiel('taste'+(1+floor(random()*4)),.34,{r:.96+random()*.08});zitter(7)}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=a+(v-a)*t;O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
async function ablauf(){const o=O;await schlaf(200);aufgabe(o.maus?'ziehm':'zieh');await dunkel(0,900);o.phase=1;o.ruhe=performance.now();
 await bis(); // der ganze Name ist gelesen
 o.phase=2;o.f=null;o.auto=null;o.d.sz.classList.remove('greift');o.d.kreis.classList.remove('an');Ton.halt();o.hitze=0;o.ex=o.W/2;o.ey=min(o.oh*.55+(o.H-o.oh*.55-o.uh)/2,o.H-o.uh-o.Bh/2+30);aufgabe();
 await schlaf(420);o.d.oben.style.opacity=0;o.d.weg.style.pointerEvents='none';Ton.spiel('papier',.3,{r:.9});await lauf(1100,t=>{o.end=max(.001,t)});
 o.d.inh.style.transition='opacity .35s';o.d.inh.style.opacity=0;await schlaf(360);o.d.wer.hidden=o.d.buch.hidden=true;o.d.firma.hidden=false;o.d.inh.style.opacity=1;o.d.firma.textContent=o.anf[0]+o.firma.join(' ')+o.anf[1];void o.d.firma.offsetWidth;o.d.firma.classList.add('an');
 await lauf(900,t=>{o.blass=t});await schlaf(o.ruhig?2600:2100);await dunkel(1,700);await schlaf(200);return o.eigen*2>=o.B.length?'gut':'gezeigt'}

function weg(){if(document.hidden&&O){Ton.halt();O.f=null;O.auto=null;O.hitze=0;O.ruhe=performance.now();O.d.sz.classList.remove('greift')}}
function schluss(r){const o=O;if(!o||o.zu)return;Ton.halt();o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-licht';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c),jetzt=performance.now(),i=opt.lang==='it'?3:opt.lang==='de'?0:opt.lang==='fr'?2:opt.lang==='es'?4:1;
 const o=O={...opt,host,fertig,d:{sz:q('.sz'),nacht:q('.nacht'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),inh:q('.inh'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),wer:q('.wer'),buch:q('.buch'),firma:q('.firma'),kreis:q('.kreis')},ca:q('.ca'),cb:q('.cb'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,fein:1,takt:0,taktn:0,dunkel:1,f:null,auto:null,demo:false,x:0,y:0,w:-.028,v:0,st:[0,0],deck:0,zug:0,fl:1,hitze:0,herd:{x:-999,y:-999},braun:0,flecken:[],rauch:[],rt:0,rasch:0,letzt:0,eigen:0,end:0,blass:0,auft:0,ruhe:jetzt,sperre:0,selbstMal:false,ruhig:ruhig(),maus:matchMedia('(hover:hover) and (pointer:fine)').matches,
  firma:opt.firma||FIRMA[i],anf:[['„','“'],['“','”'],['«\u00a0','\u00a0»'],['«','»'],['“','”']][i]};
 // Der Satz aus dem Brief, an seinen Kommas in Zeilen geteilt
 o.zeilen=(opt.brief||BRIEF[i]).replace(/\s+/g,' ').trim().replace(/, /g,',\n').split('\n').slice(0,4);
 o.pegel=()=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t.f||0}catch(e){return 0}};
 try{o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.wer.textContent=tx('heft');o.d.firma.textContent=o.anf[0]+o.firma.join(' ')+o.anf[1];o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  for(const w of o.firma){const e=document.createElement('span');for(const z of w.toLocaleUpperCase('de').replace(/ /g,'\u00a0')){if(z==='\u00a0'){e.append('\u00a0');continue}const b=document.createElement('i');b.textContent='·';e.append(b)}o.d.buch.append(e)}
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male(jetzt);try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfLicht={vor,bereit,spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T}};
})();
