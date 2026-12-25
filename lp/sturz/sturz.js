/* Truth Files – „Der siebte Sturz“ (sturz.js), Fall 3, das Indiz „Ein Versuch im Revier“
   Elliot ist sechsmal gestürzt, die Brille blieb jedes Mal in der Brusttasche. Jetzt nimmt der Spieler das Tweedjackett selbst vom Stuhl, lässt es
   fallen und hebt es wieder auf. Beim Fallen passiert nichts. Erst beim Aufheben, wenn das Jackett kopfüber hängt, rutscht die Brille heraus.
   Der Stoff ist ein Netz aus Punkten und Fäden, das fällt, schwingt und Falten wirft; gemalt ist alles aus dem Bild des Indizes.
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor.

   tfSturz.vor(ac)     Bilder und Klänge schon vorher holen
   tfSturz.geht()      kann das Gerät die Szene zeichnen?
   tfSturz.bereit()    … und sind alle Bilder da?
   tfSturz.spiele(o)   Promise mit 'gut' (selbst aufgehoben), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                       Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, gross, ton:()=>({f}), ac}
   tfSturz.laeuft()    läuft sie gerade? */
(()=>{'use strict';
if(window.tfSturz)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/sturz/sturz.js').replace(/[^/]*$/,'');

/* ---------- Maße: das Gemälde hat 2048 × 2048 Einheiten, das Jackett ist ein Ausschnitt daraus. Der Blick geht waagerecht, der Boden liegt tief ---------- */
const BILD=2048,AX=850,AY=100,AB=1000,AH=1450,BX=1024,BY=-300,BD=5764,BODEN=1610,VORN=770,G=7200,{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,atan2,sqrt,random}=Math;
const TASCHE=[546,506,.942,-.336],BRILLE=[606,452,236,126],LIEGT=[1560,650]; // Taschenkante, Brille darin, Ruheplatz der Brille am Boden (x, Tiefe)
const T={ // DE, EN, FR, IT, ES
 zieh:['Zieh das Jackett vom Stuhl hoch und lass es fallen.','Lift the jacket off the chair and let it drop.','Soulève la veste de la chaise et laisse-la tomber.','Solleva la giacca dalla sedia e lasciala cadere.','Levanta la chaqueta de la silla y déjala caer.'],
 los:['Jetzt lass es los.','Now let go of it.','Maintenant, lâche-la.','Ora lasciala andare.','Ahora suéltala.'],
 sieben:['Siebter Sturz. Die Brille bleibt in der Tasche.','Seventh fall. The glasses stay in the pocket.','Septième chute. Les lunettes restent dans la poche.','Settima caduta. Gli occhiali restano nel taschino.','Séptima caída. Los anteojos siguen en el bolsillo.'],
 heb:['Heb das Jackett wieder auf.','Pick the jacket up again.','Ramasse la veste.','Raccogli la giacca.','Recoge la chaqueta.'],
 anders:['Sie bleibt drin. Lass los und fass das Jackett woanders an.','They stay in. Let go and take hold of the jacket somewhere else.','Elles restent dedans. Lâche la veste et attrape-la ailleurs.','Restano dentro. Lascia la giacca e prendila in un altro punto.','Siguen dentro. Suelta la chaqueta y agárrala por otro lado.'],
 nichts:['Wieder nichts. Die Brille sitzt fest.','Nothing again. The glasses sit tight.','Toujours rien. Les lunettes tiennent bon.','Ancora niente. Gli occhiali non si muovono.','Otra vez nada. Los anteojos no se mueven.'],
 saum:['Heb es noch einmal auf, diesmal unten am Saum.','Pick it up once more, this time by the hem.','Ramasse-la encore une fois, cette fois par le bas.','Raccoglila ancora una volta, stavolta dall’orlo.','Recógela una vez más, ahora por el borde de abajo.'],
 ende:['Nicht beim Stürzen.|Beim Aufheben.','It wasn’t the fall.|It was the picking up.','Pas en tombant.|En ramassant la veste.','Non cadendo.|Raccogliendo la giacca.','No fue al caer.|Fue al recoger la chaqueta.'],
 zahl:['Stürze:','Falls:','Chutes\u00a0:','Cadute:','Caídas:'],elliot:['Elliot','Elliot','Elliot','Elliot','Elliot'],du:['Du','You','Toi','Tu','Tú'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
const LICHT=[160,2060],BILDER=['raum','jacke','ruecken','arm','brille'],KLANG=['stoff1','stoff2','stoff3','stoff4','fall1','fall2','klirr','klapp'],BI={},klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),kurz=w=>atan2(sin(w),cos(w));
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n+'.webp';return i}

/* ---------- Klänge: Stoff, dumpfer Fall, Hornbrille auf Dielen ---------- */
const Ton={ac:null,buf:{},holt:null,aus:null,
 an(ac){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  this.holt=this.holt||Promise.all(KLANG.map(async n=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)return;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){/* ohne diesen Klang weiter */}}))},
 spiel(n,v,r){const A=this.ac,b=this.buf[n],p=O?O.pegel():0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime;q.buffer=b;q.playbackRate.value=r||1;g.gain.setValueAtTime(v*p,c);q.connect(g);g.connect(this.aus);q.start(c)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
let kannGl=null;
function kann(){if(kannGl===null)try{const c=leinwand(4,4),g=c.getContext('webgl2')||c.getContext('webgl');kannGl=!!g;const l=g&&g.getExtension('WEBGL_lose_context');l&&l.loseContext()}catch(e){kannGl=false}return kannGl}
function vor(ac){if(spart()||!kann())return;BILDER.forEach(bild);Ton.an(ac)}
const bereit=()=>!spart()&&!O&&kann()&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten die Strichliste ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{transition:opacity .5s;display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000f5 55%,#000000c4 78%,#0000)}.oben>div,.unten>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold)}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:26px 16px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000b8 42%,#000000f2)}.inh{display:grid;align-items:end}.inh>*{grid-area:1/1}
.liste{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:2px 20px;font:400 calc(15px*var(--f))/1.3 'Special Elite','Courier New',monospace;color:#d9cbb8;transition:opacity .4s}.liste span{display:inline-flex;align-items:center;gap:9px;white-space:nowrap}.liste svg{height:calc(24px*var(--f));width:auto;overflow:visible}.liste path{fill:none;stroke:#e9dcc6;stroke-width:3.2;stroke-linecap:round}.liste .du path{stroke:var(--gold)}.liste path.neu{stroke-dasharray:34;animation:strich .4s ease-out both}@keyframes strich{from{stroke-dashoffset:34}}
.satz{text-align:center;font:700 calc(27px*var(--f))/1.25 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 14px #f0a03c55;text-wrap:balance;padding-bottom:6px;opacity:0;transition:opacity .8s}.satz.an{opacity:1}.satz span{display:inline-block}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zug 2.6s ease-in-out infinite}@keyframes zug{0%,12%{transform:none;opacity:0}20%{transform:none;opacity:1}68%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu,.liste path.neu{animation:none!important}.kreis b{animation-duration:4.4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div class="inh"><p class="liste" aria-hidden="true"></p><p class="satz" aria-live="polite"></p></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>({de:0,fr:2,it:3,es:4})[O.lang]??1,tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,ok(){o.wart.delete(w);ok()}})});
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';o.aufk=k;if(e.textContent===t)return;o.auft=performance.now();e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
/* Strichliste: Elliots sechs Stürze, daneben die eigenen */
function liste(){const o=O,strich=(n,neu)=>{let p='',x=4;for(let i=0;i<n;i++){const f=i%5===4,c=i===n-1&&neu?' class="neu"':'',s=(i*37%7-3)*.35;p+=f?`<path${c} d="M${x-41+s} 21L${x-3} ${6+s}"/>`:`<path${c} d="M${x+s} 3L${x-1-s*.6} 25"/>`;if(f)x+=5;else x+=9}return`<svg viewBox="0 0 ${x-2} 28">${p}</svg>`};
 o.d.liste.innerHTML=`<span>${tx('zahl')}\u2002${tx('elliot')} ${strich(6)}</span>`+(o.stuerze?`<span class="du">${tx('du')} ${strich(o.stuerze,1)}</span>`:'')}

/* ---------- Der Stoff: ein Netz im Umriss des gemalten Jacketts ---------- */
const NX=20,NY=29,ZE=50,MASKE='0 780 7f0 3fc 7fc 7fc 7fc ffe ffe 1ffe 1ffe 3ffe 7ffe 7ffe 7fff ffff ffff 3ffff 7fffe ffffe 7c3fe 3fe 3fe 1fe 1fe f8 f8 e0 0'.split(' ').map(h=>parseInt(h,16)),
 // An diesen Punkten ist wirklich Stoff gemalt, nur dort kann man zugreifen
 FEST='0 0 300 3e0 3f0 3f8 7f8 7f8 ff8 ffc 1ffc 1ffc 3ffc 7ffc 7ffc 7ffc 7ffe fffc 1fffc 7f7fc 183fc 3fc 1fc 1fc 1fc f0 e0 40 0 0'.split(' ').map(h=>parseInt(h,16));
/* Ab Zeile 8 läuft neben Spalte 9 ein Schnitt genau an der Vorderkante entlang: Der linke Ärmel hängt nur noch an der Schulter und schwingt frei */
const SA=8,SE=20,NAHT=[13,3,-5,-15,-22,-28,-35,-45,-43,-32,-15,-1,18,26],dx=(x,y)=>y<SA-1||y>SE||x>9&&y>18?0:NAHT[y-SA+1]*([1,.66,.33][abs(x-9)]||0);
let N=null;
function netz(){if(N)return N;const an=(x,y)=>x>=0&&y>=0&&x<NX&&y<NY&&(MASKE[y]>>(NX-1-x)&1)===1,id=new Int16Array((NX+1)*(NY+1)).fill(-1),il=new Int16Array(NY+1).fill(-1),P=[],L=[],arm=[],da=[];
 // l: von der Ärmelseite her gesehen. Über den Schnitt hinweg gibt es keinen Nachbarn, am Schnitt selbst zwei Punkte
 const nr=(x,y,l=x<9)=>x<0||y<0||x>NX||y>NY?-1:y<SA||y>SE?id[y*(NX+1)+x]:x===9&&l?il[y]:(l?x>9:x<9)?-1:id[y*(NX+1)+x];
 const neu=(x,y,l)=>{const f=l&&x===9&&y>=SA&&y<=SE?il:id,i=f===il?y:y*(NX+1)+x;if(f[i]<0){f[i]=P.length;P.push([x*ZE+dx(x,y),y*ZE]);da.push(FEST[y]>>(NX-x)&1);arm.push(f===il||x<9&&y>=SA-1&&y<=SE+1?1:0)}};
 const faden=(a,b,k)=>L.push([a,b,hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),k]);
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(an(x,y))for(let i=0;i<4;i++)neu(x+(i&1),y+(i>>1),x<9);
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)if(an(x,y)){const l=x<9,a=nr(x,y,l),b=nr(x+1,y,l),c=nr(x,y+1,l),d=nr(x+1,y+1,l);faden(a,b,1);faden(a,c,1);faden(a,d,.55);faden(b,c,.55);if(!an(x,y+1))faden(c,d,1);if(!an(x+1,y)||x===8&&y>=SA-1)faden(b,d,1)}
 // Tweed ist steif: auch jeder zweite Punkt hält Abstand, so werden die Falten groß und weich
 for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)for(const l of x===9&&y>=SA-2?[false,true]:[x<9]){const a=nr(x,y,l);if(a<0)continue;let b=nr(x+1,y,l),c=nr(x+2,y,l);if(b>=0&&c>=0&&!(x===8&&y===SA-1)&&(x<9||!l))faden(a,c,.22);b=nr(x,y+1,l);c=nr(x,y+2,l);if(b>=0&&c>=0)faden(a,c,.22)}
 // Rumpf und Ärmel haben je einen eigenen Schwerpunkt
 const n=P.length,mitte=(t,k)=>{let s=0,m=0;P.forEach((p,i)=>{if(arm[i]===t){s+=p[k];m++}});return s/m},mx=mitte(0,0),my=mitte(0,1),ex=mitte(1,0)-mx,ey=mitte(1,1)-my,qx=Float32Array.from(P,p=>p[0]-mx),qy=Float32Array.from(P,p=>p[1]-my),na=arm.reduce((a,b)=>a+b,0),qh=Float32Array.from(P,p=>{const y=klemm(round(p[1]/ZE)-SA+1,0,NAHT.length-1);return 2*(450+NAHT[y])-p[0]-mx+30});
 const nr0=nr;
 // Feines Netz fürs Auge: jeder Faden wird geteilt, die Zwischenpunkte liegen auf weichen Bögen
 const F=new Map(),fp=[],fu=[],fk=(x,y,l)=>{if(x===18)l=l&&y>2*SA-2&&y<=2*SE;const k=(y*(2*NX+1)+x)*2+(l?1:0);let i=F.get(k);if(i!==undefined)return i;i=fp.length;F.set(k,i);const ux=x&1,uy=y&1,X=x>>1,Y=y>>1,nr=(x,y)=>nr0(x,y,l);fu.push((x*ZE/2+(dx(X,Y)+dx(X+ux,Y)+dx(X,Y+uy)+dx(X+ux,Y+uy))/4)/AB,y*ZE/2/AH);
   const bogen=(a,b,c,d)=>{let wb=9,wc=9,w=[];if(a>=0)w.push([a,-1]);else{wb-=2;wc+=1}if(d>=0)w.push([d,-1]);else{wc-=2;wb+=1}w.push([b,wb],[c,wc]);return w.map(v=>[v[0],v[1]/16])};
   let w;if(!ux&&!uy)w=[[nr(X,Y),1]];else if(ux&&!uy)w=bogen(nr(X-1,Y),nr(X,Y),nr(X+1,Y),nr(X+2,Y));else if(!ux)w=bogen(nr(X,Y-1),nr(X,Y),nr(X,Y+1),nr(X,Y+2));
   else{w=[];const mal=(l,f)=>l.forEach(v=>w.push([v[0],v[1]*f]));mal(bogen(nr(X-1,Y),nr(X,Y),nr(X+1,Y),nr(X+2,Y)),.5);mal(bogen(nr(X-1,Y+1),nr(X,Y+1),nr(X+1,Y+1),nr(X+2,Y+1)),.5);mal(bogen(nr(X,Y-1),nr(X,Y),nr(X,Y+1),nr(X,Y+2)),.5);mal(bogen(nr(X+1,Y-1),nr(X+1,Y),nr(X+1,Y+1),nr(X+1,Y+2)),.5);for(const e of[nr(X,Y),nr(X+1,Y),nr(X,Y+1),nr(X+1,Y+1)])w.push([e,-.25])}
   fp.push(w);return i};
 const tri=[],ta=[];for(let y=0;y<NY*2;y++)for(let x=0;x<NX*2;x++)if(an(x>>1,y>>1)){const l=x<18,a=fk(x,y,l),b=fk(x+1,y,l),c=fk(x,y+1,l),d=fk(x+1,y+1,l),t=l&&y>=2*SA-2&&y<2*SE+2?1:0;if((x+y)&1)tri.push(a,b,c,b,d,c);else tri.push(a,b,d,a,d,c);ta.push(t,t)}
 const ab=new Int32Array(fp.length+1),wi=[],wg=[];fp.forEach((w,i)=>{ab[i]=wi.length;for(const v of w){wi.push(v[0]);wg.push(v[1])}});ab[fp.length]=wi.length;
 return N={n,nr,P,da,qx,qy,mx,my,arm:Uint8Array.from(arm),na,ex,ey,qh,gelenk:nr(9,SA-1),nk:L.length,ka:Int16Array.from(L,l=>l[0]),kb:Int16Array.from(L,l=>l[1]),kl:Float32Array.from(L,l=>l[2]),ks:Float32Array.from(L,l=>l[3]*.5),f:fp.length,ab,wi:Int16Array.from(wi),wg:Float32Array.from(wg),uv:Float32Array.from(fu),tri:Uint16Array.from(tri),ta:Uint8Array.from(ta),nt:tri.length/3,
  t1:nr(12,8),t2:nr(12,12),q1:nr(11,9),q2:nr(13,9),kragen:nr(12,2),saum:nr(13,26)}}

/* So kommt das Jackett zu liegen: auf der Seite, Vorderteil oben, der Rücken trägt es wie ein kleiner Hügel, unten Falten. seite −1: Kragen links */
function lage(seite){const o=O,{n,qx,qy,arm}=N,r=random()*6,X=o.lx=new Float32Array(n),Y=o.ly=new Float32Array(n),Z=o.lz=new Float32Array(n),dir=-seite;
 const weit=s=>s<-60?s*.90:-54+(s+60)*.40;let a=1e9,b=-1e9;for(let i=0;i<n;i++){const v=weit(qy[i]-22);a=min(a,v);b=max(b,v)}
 // Der Haufen liegt immer ganz im Bild, auch am schmalen Handy
 const m=BD/(BD-VORN+40),frei=max(0,o.halb-(b-a)/2*m-24),xm=BX+(klemm(BX+(o.cx-BX)*m,max(o.V0.x-frei,LICHT[0]+260),min(o.V0.x+frei,LICHT[1]-160))-BX)/m;
 for(let i=0;i<n;i++){const s=qy[i]-22,w=qx[i]+89,f=dir*w,falte=stufe(-170,230,s),ph=s*.0118+w*.0052*dir+r*.35+1.2;
  X[i]=xm+dir*(weit(s)-(a+b)/2+falte*44*sin(ph))+w*.05;
  const hang=min(250,max(0,f+330)*.40)*(1-.45*falte)*(1-.7*arm[i]*stufe(-330,-90,s)),h=hang+falte*(70+78*cos(ph+.5))+22*stufe(-430,-640,s)+(6+6*falte)*sin(w*.011+s*.009+r*2);
  Y[i]=BODEN-9-h;Z[i]=VORN-40-f*.66+falte*30*sin(ph*.6+1)}}

/* ---------- Bewegung ---------- */
function anfassen(i,zx,zy){const o=O;o.griff=i;o.art='hand';o.haelt=0;o.zeitArt=0;o.zz=o.z[i];o.tx=o.x[i];o.ty=o.y[i];if(!o.los)o.losT=performance.now();o.los=1;for(let k=0;k<N.n;k++)o.az[k]+=(random()-.5)*1.6}
function loslassen(){const o=O;if(o.art!=='hand')return;o.art='faellt';o.zeitArt=0;o.boden=0;o.griff=-1;const w=o.winkel;o.seite=abs(w)>.5?(w<0?-1:1):(o.seite===-1?1:-1);o.cx=o.mx;lage(o.seite)}
/* Ein Rechenschritt: Schwerkraft, die Steifheit des Tweeds, die Fäden, der Boden */
const haengt=h=>-PI/2-atan2(N.qy[h]+(N.qy[h]>-218?170:0),N.qx[h]); // so dreht sich das Jackett, wenn es am Punkt h hängt
function sim(dt){const o=O,{n,qx,qy,nk,ka,kb,kl,ks,arm,na,ex,ey,qh,gelenk}=N,{x,y,z,ax,ay,az}=o,hand=o.art==='hand'||o.art==='weg',g=G*dt*dt,d1=hand?.983:.990,dq=hand?o.br.v?.955:.972:.990,d3=hand?.93:.95,t=o.zeitArt+=dt;let mx=0,my=0,ux=0,uy=0,i;
 for(i=0;i<n;i++){const vx=(x[i]-ax[i])*dq,vy=(y[i]-ay[i])*d1,vz=(z[i]-az[i])*d3;ax[i]=x[i];ay[i]=y[i];az[i]=z[i];x[i]+=vx;y[i]+=vy+g;z[i]+=vz;if(arm[i]){ux+=x[i];uy+=y[i]}else{mx+=x[i];my+=y[i]}}
 mx/=n-na;my/=n-na;ux/=na;uy/=na;o.mx=mx;o.my=my;let s=0,k=0,sa=0,ck=0;for(i=0;i<n;i++)if(arm[i]){const X=x[i]-ux,Y=y[i]-uy,p=qx[i]-ex,q=qy[i]-ey;sa+=p*Y-q*X;ck+=p*X+q*Y}else{const X=x[i]-mx,Y=y[i]-my;s+=qx[i]*Y-qy[i]*X;k+=qx[i]*X+qy[i]*Y}let w=atan2(s,k);const wa=atan2(sa,ck),Ca=cos(wa),Sa=sin(wa);o.winkel=w;
 const h=o.griff;
 if(hand){ // hängt an einem Punkt: der Schwerpunkt will darunter
  const am=arm[h],hh=am?gelenk:h,d=kurz(haengt(hh)-w);w+=klemm(d*.34,-.085,.085);const C=cos(w),S=sin(w),zz=o.zz,B=BODEN-10,fest=.2+.8*stufe(0,.7,t),um=am?0:stufe(-.2,-.75,C)*stufe(.05,.5,t);
  for(i=0;i<n;i++){const m=arm[i],r=hypot(qx[i]-qx[h],qy[i]-qy[h]),a=m?.03*fest+.035*um:(.085-.06*min(1,r/1000))*fest;let gx,gy,gz;if(m){const p=(qx[i]-ex)*.92,q=qy[i]-ey;gx=ux+Ca*p-Sa*q;gy=uy+Sa*p+Ca*q;gz=zz-(am?-30:85)*min(1,r*.004);if(um){const X=mx+C*qh[i]-S*qy[i],Y=my+S*qh[i]+C*qy[i];gx+=(X-gx)*um;gy+=(Y-gy)*um}}else{gx=mx+C*qx[i]*.95-S*qy[i];gy=my+S*qx[i]*.95+C*qy[i];gz=zz+9*sin(qx[i]*.02+qy[i]*.006)}if(gy>B){gz+=(gy-B)*.72;gy=B-6}x[i]+=(gx-x[i])*a;y[i]+=(gy-y[i])*a;z[i]+=(gz-z[i])*.075}}
 else if(!o.boden){ // fällt und kippt dabei zur Seite
  const d=kurz(o.seite*PI/2-w);w+=klemm(d*.10,-.05,.05)*stufe(0,.12,t);const C=cos(w),S=sin(w);for(i=0;i<n;i++){if(arm[i]){const p=qx[i]-ex,q=qy[i]-ey;x[i]+=(ux+Ca*p-Sa*q-x[i])*.03;y[i]+=(uy+Sa*p+Ca*q-y[i])*.03}else{x[i]+=(mx+C*qx[i]-S*qy[i]-x[i])*.05;y[i]+=(my+S*qx[i]+C*qy[i]-y[i])*.05}z[i]+=(VORN-60*sin(qy[i]*.01)-z[i])*.05}}
 else{const X=o.lx,Y=o.ly,Z=o.lz,b=.012+.13*stufe(0,.42,t),v=1-.12*stufe(0,.5,t);for(i=0;i<n;i++){const px=(X[i]-x[i])*b,py=(Y[i]-y[i])*b*.6,pz=(Z[i]-z[i])*b;x[i]+=px;y[i]+=py;z[i]+=pz;ax[i]=x[i]-(x[i]-ax[i])*v+px*.35;ay[i]=y[i]-(y[i]-ay[i])*v+py*.35;az[i]=z[i]-(z[i]-az[i])*v+pz*.35}}
 for(let r=0,R=o.boden&&t>.3?4:7;r<R;r++){for(k=0;k<nk;k++){const a=ka[k],b=kb[k],dx=x[b]-x[a],dy=y[b]-y[a],dz=z[b]-z[a],l=sqrt(dx*dx+dy*dy+dz*dz)||1,f=(l-kl[k])/l*(l<kl[k]?ks[k]*.45:ks[k]);x[a]+=dx*f;y[a]+=dy*f;z[a]+=dz*f;x[b]-=dx*f;y[b]-=dy*f;z[b]-=dz*f}
  if(h>=0){x[h]=o.tx;y[h]=o.ty;z[h]=o.zz}}
 let tief=0;for(i=0;i<n;i++){const B=hand?BODEN-6:min(BODEN-6,o.ly[i]+5);if(y[i]>B){y[i]=B;tief++;if(!hand){ax[i]+=(x[i]-ax[i])*.3;az[i]+=(z[i]-az[i])*.3}ay[i]=y[i]}}
 return tief}
function schrittStoff(s){const o=O;if(o.art==='haengt'||o.art==='liegt'||o.art==='fort')return;
 const h=o.griff;if(h>=0){const e=1-exp(-s/.17),z=o.zz+=((o.art==='weg'?VORN+240:VORN)-o.zz)*e,m=BD/(BD-z);let px,py;
  if(o.auto){const a=o.auto;a.t+=s*o.zeit;const p=weich(klemm(a.t/a.d,0,1));px=a.x0+(a.x1-a.x0)*p;py=a.y0+(a.y1-a.y0)*p}else{px=o.fx;py=o.fy}
  const frei=o.br.v&&o.art==='hand';let zx=BX+(px-BX)/m,zy=min(BODEN-30,BY+(py-BY)/m);
  // Die Brille rutscht: Das Jackett hebt sich weiter, bis die Tasche hoch über den Dielen hängt
  if(frei){if(!o.auf){const g=N.arm[h]?N.gelenk:h,w=haengt(g),t=N.t1;o.auf0=o.hy;o.aufx=o.hx;o.auf2=klemm(1500-(cos(w)*(N.qx[t]-N.qx[g])-sin(w)*(N.qy[t]-N.qy[g])),o.hx-420,o.hx+420);o.auf1=max(-60,min(o.hy-160,130,BODEN-525-(sin(w)*(N.qx[t]-N.qx[g])+cos(w)*(N.qy[t]-N.qy[g]))));o.aufd=.55+(o.auf0-o.auf1)/1500}o.auf+=s*o.zeit;zx=o.aufx+(o.auf2-o.aufx)*stufe(0,o.aufd,o.auf);zy=o.auf0+(o.auf1-o.auf0)*stufe(-.15*o.aufd,o.aufd,o.auf)-(o.auf1-o.auf0)*stufe(-.15,1,0)*(1-klemm(o.auf/o.aufd,0,1))}
  o.hx=zx;o.hy=zy}
 o.rest=min(o.rest+s*o.zeit,.05);const D=1/120;while(o.rest>=D){o.rest-=D;if(h>=0){const k=1-exp(-D/.035);o.tx+=(o.hx-o.tx)*k;o.ty+=(o.hy-o.ty)*k}const tief=sim(D);
  if(o.art==='faellt'&&!o.boden&&(tief>14||o.zeitArt>1.2)){o.boden=1;o.zeitArt=0}if(o.boden===1&&(tief>N.n*.4||o.zeitArt>.24)){o.boden=2;aufprall()}
  if(o.art==='faellt'&&o.boden&&o.zeitArt>1.5){o.art='liegt';break}}}
function aufprall(){const o=O;o.stuerze++;liste();Ton.spiel(o.stuerze%2?'fall1':'fall2',.95,.96+random()*.08);zitter(28);o.wucht=1;for(let i=0;i<26;i++)o.staub.push({x:o.mx+(random()-.5)*760,y:BODEN-10-random()*50,z:VORN+(random()-.5)*420,vx:(random()-.5)*260,vy:-60-random()*230,t:0,d:1.6+random()*1.9,g:3+random()*6,a:.10+random()*.22});o.nachT=performance.now();aufgabe(o.stuerze===1?'sieben':'nichts')}

/* Feines Netz, Lichtrichtung und Reihenfolge von hinten nach vorn */
function fein(){const o=O,{f,ab,wi,wg,tri,ta,nt}=N,{x,y,z,v,no,key,kopf,naechst,idx}=o,hinten=o.hinten*900;let i,k;
 for(i=0;i<f;i++){let a=0,b=0,c=0;for(k=ab[i];k<ab[i+1];k++){const j=wi[k],g=wg[k];a+=x[j]*g;b+=y[j]*g;c+=z[j]*g}const p=i*6;v[p]=a;v[p+1]=b;v[p+2]=c}
 no.fill(0);let mi=1e9,ma=-1e9;for(i=0;i<nt;i++){const a=tri[i*3],b=tri[i*3+1],c=tri[i*3+2],p=a*6,q=b*6,r=c*6,x1=v[q]-v[p],y1=v[q+1]-v[p+1],z1=v[q+2]-v[p+2],x2=v[r]-v[p],y2=v[r+1]-v[p+1],z2=v[r+2]-v[p+2],nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;
  no[a*3]+=nx;no[a*3+1]+=ny;no[a*3+2]+=nz;no[b*3]+=nx;no[b*3+1]+=ny;no[b*3+2]+=nz;no[c*3]+=nx;no[c*3+1]+=ny;no[c*3+2]+=nz;
  const t=v[p+2]+v[q+2]+v[r+2]-(v[p+1]+v[q+1]+v[r+1])*.33-ta[i]*hinten;key[i]=t;if(t<mi)mi=t;if(t>ma)ma=t}
 for(i=0;i<f;i++){const p=i*6;v[p+3]=no[i*3];v[p+4]=no[i*3+1];v[p+5]=no[i*3+2]}
 kopf.fill(-1);const F=1023/max(1,ma-mi);for(i=nt-1;i>=0;i--){const b=(key[i]-mi)*F|0;naechst[i]=kopf[b];kopf[b]=i}
 let m=0;for(let b=0;b<1024;b++)for(i=kopf[b];i>=0;i=naechst[i]){idx[m++]=tri[i*3];idx[m++]=tri[i*3+1];idx[m++]=tri[i*3+2]}}

/* ---------- Die Brille: erst in der Tasche, dann rutscht sie, dann fällt sie ---------- */
function brille(s){const o=O,b=o.br,{x,y,z}=o;if(b.art==='tasche'){const a=N.t1,c=N.t2,dx=x[a]-x[c],dy=y[a]-y[c],dz=z[a]-z[c],kopfueber=dy/(hypot(dx,dy,dz)||1);
  if(b.v||o.art==='hand'&&kopfueber>.3&&(b.t+=s)>.16){if(!b.v){b.v=60;o.eigen=!(o.auto&&o.auto.demo);o.f=null;o.d.sz.classList.remove('greift');Ton.spiel('stoff3',.5,1.15);aufgabe()}b.v+=1500*max(.35,kopfueber)*s;b.rut+=b.v*s;
    // Einen Augenblick hängt sie noch mit dem Bügel am Taschenrand, bis das Jackett hoch genug ist
    if(b.rut>112&&BODEN-y[a]<470&&o.auf<1.8){b.rut=112+min(14,(b.rut-112)*.2);b.v=min(b.v,150)}if(b.rut>150)heraus()}else if(kopfueber<=.3){b.t=0}}
 else if(b.art==='faellt'){b.t+=s*o.zeit;const t=b.t;let y=0,am=0;if(t<b.t1){const p=t/b.t1;y=b.y0+(BODEN-b.y0)*p*p;b.w=b.w0+b.dw*t;b.kipp=1-.62*sin(p*PI)*(1-p*.4)}
   else{let u=t-b.t1,d=b.t2,h=b.h1;if(!b.auf){b.auf=1;Ton.spiel('klirr',1);zitter([16,30,9]);o.zeitZ=1;b.landT=performance.now();staubchen(b)}if(u>d){u-=d;d*=.46;h*=.2;if(b.auf<2){b.auf=2;Ton.spiel('klapp',.55)}}if(u>d){y=BODEN;b.art='liegt';b.w=b.we;b.kipp=1;b.t=b.ende}else{const p=u/d;y=BODEN-h*4*p*(1-p);b.kipp=1-.22*sin(p*PI);b.w=b.w0+b.dw*min(t,b.ende)}}
   const p=klemm(t/b.ende,0,1),q=1-(1-p)*(1-p*.6);b.x=b.x0+(LIEGT[0]-b.x0)*q;b.z=b.z0+(LIEGT[1]-b.z0)*q;b.y=y-0}}
function heraus(){const o=O,b=o.br,{x,y,z}=o,{q1,q2,t1}=N,s1=BD/(BD-z[q1]);b.art='faellt';b.x0=(x[q1]+x[q2])/2;b.y0=min((y[q1]+y[q2])/2,BODEN-120);b.z0=max(z[q1],z[t1])+30;b.w0=atan2(y[q2]-y[q1],x[q2]-x[q1])-.05;const h=BODEN-b.y0;b.t1=sqrt(2*h/G);b.h1=min(120,h*.17);b.t2=2*sqrt(2*b.h1/G);b.ende=b.t1+b.t2*1.46;b.we=-.07;let d=kurz(b.we-b.w0);if(abs(d)<1.2)d+=d<0?-2*PI:2*PI;b.dw=d/b.ende;b.t=0;o.zeitZ=o.ruhig?1:.36;o.d.kreis.classList.remove('an')}
function staubchen(b){for(let i=0;i<9;i++)O.staub.push({x:LIEGT[0]+(random()-.5)*150,y:BODEN-6,z:LIEGT[1]+(random()-.5)*60,vx:(random()-.5)*150,vy:-40-random()*120,t:0,d:1.2+random()*1.4,g:2+random()*3,a:.12+random()*.2})}

/* ---------- Zeichnen ---------- */
const FK='precision highp float;',SH={
raum:['attribute vec2 p;uniform vec4 v;varying vec2 q;void main(){gl_Position=vec4(p,0.,1.);q=vec2(v.x+p.x/v.z,v.y-p.y/v.w);}',
 FK+`uniform sampler2D a,s;uniform vec4 l;uniform vec3 w;uniform float o0;varying vec2 q;void main(){vec2 u=q/2048.;float d=u.y-1.;u.x=u.x<0.?-u.x:u.x>1.?2.-u.x:u.x;float o=smoothstep(-.16,.03,u.y);u.y=u.y>1.?2.-u.y:abs(u.y);
 float r=(q.y-1040.)/1000.;r*=r*340.;vec3 c=texture2D(a,clamp(u,0.,1.),w.z).rgb*o*(1.-.975*max(1.-smoothstep(-640.,60.,q.x-r),smoothstep(1880.,2540.,q.x+r)))*(1.-smoothstep(-.04,.02,d));c*=1.-min(1.,w.z*1.65)*smoothstep(1800.,2010.,q.x);vec2 e=(q-l.xy)/l.z*vec2(1.,o0);float h=exp(-dot(e,e)),m=w.x+l.w*h;
 if(w.y>0.){vec2 z=(q-vec2(200.,1440.))/vec2(2200.,860.);if(z.x>0.&&z.y>0.&&z.x<1.&&z.y<1.){float f=texture2D(s,z,2.2).a*.4+(texture2D(s,z+vec2(.011,.017),2.).a+texture2D(s,z+vec2(-.011,.017),2.).a+texture2D(s,z+vec2(.011,-.017),2.).a+texture2D(s,z+vec2(-.011,-.017),2.).a)*.15;m*=1.-.80*w.y*min(1.,f);}}
 gl_FragColor=vec4(c*m*mix(vec3(1.),vec3(1.06,1.,.90),l.w*h),1.);}`],
stoff:['attribute vec3 p,n;attribute vec2 t;uniform vec4 v;varying vec2 u;varying vec3 m;varying vec2 h;void main(){float s=5764./(5764.-p.z);vec2 q=vec2(1024.,-300.)+(p.xy-vec2(1024.,-300.))*s;gl_Position=vec4((q.x-v.x)*v.z,(v.y-q.y)*v.w,0.,1.);u=t;m=n;h=vec2(p.y,q.x);}',
 FK+`uniform sampler2D a,r,b;uniform vec4 g,k;uniform vec3 w;varying vec2 u;varying vec3 m;varying vec2 h;const vec3 L=vec3(-.46,-.56,.69);
 void main(){vec4 c=texture2D(a,u);if(c.a<.004)discard;vec3 n=normalize(m);if(gl_FrontFacing){if(w.z>0.){vec2 p=u*vec2(1000.,1450.),e=p-vec2(546.,506.),o=p-g.xy;float t=dot(e,vec2(.942,-.336)),f=dot(e,vec2(-.336,-.942)),s=1.-(1.-smoothstep(-1.6,1.6,f))*smoothstep(-2.,2.,t)*(1.-smoothstep(164.,169.,t));
  vec2 z=vec2(dot(o,g.zw),dot(o,vec2(-g.w,g.z)))/k.xy+.5,y=z-vec2(.022,.07);if(y.x>0.&&y.x<1.&&y.y>0.&&y.y<1.)c.rgb*=1.-.5*s*texture2D(b,y,1.6).a;if(z.x>0.&&z.x<1.&&z.y>0.&&z.y<1.){vec4 d=texture2D(b,z)*s;c=d*1.08+c*(1.-d.a);}}}
 else{n=-n;c.rgb=texture2D(r,u).rgb*c.a;}
 float l=(.34+.94*max(0.,dot(n,L)))/(.34+.94*.69);l*=(1.-.2*w.y*smoothstep(1350.,1610.,h.x))*(1.-.8*max(1.-smoothstep(-640.,60.,h.y),smoothstep(1880.,2540.,h.y)));gl_FragColor=vec4(c.rgb*l*w.x,c.a);}`],
schatten:['attribute vec3 p;attribute vec2 t;varying vec2 u;varying float d;void main(){float f=1610.-p.y,z=p.z+f*.10,s=5764./(5764.-z);vec2 q=vec2(1024.+(p.x+f*.30-1024.)*s,-300.+1910.*s),k=(q-vec2(200.,1440.))/vec2(2200.,860.);gl_Position=vec4(k*2.-1.,0.,1.);u=t;d=exp(-f/620.);}',
 FK+'uniform sampler2D a;varying vec2 u;varying float d;void main(){float c=texture2D(a,u).a*d*.62;gl_FragColor=vec4(c);}'],
tafel:['attribute vec4 p;uniform vec4 v;varying vec2 u;void main(){gl_Position=vec4((p.x-v.x)*v.z,(v.y-p.y)*v.w,0.,1.);u=p.zw;}',FK+'uniform sampler2D a;uniform vec4 f;uniform float b;varying vec2 u;void main(){vec4 c=texture2D(a,u,b);gl_FragColor=vec4(c.rgb*f.rgb,c.a)*f.a;}'],
staub:['attribute vec4 p;uniform vec4 v;varying float a;void main(){gl_Position=vec4((p.x-v.x)*v.z,(v.y-p.y)*v.w,0.,1.);gl_PointSize=max(1.,abs(p.z));a=p.w*sign(p.z);}',
 FK+'varying float a;void main(){vec2 e=gl_PointCoord*2.-1.;float r=dot(e,e),k=a<0.?-a*exp(-r*5.):a*exp(-r*3.4);gl_FragColor=vec4(vec3(1.,.90,.72)*k,0.);}']};
function werk(){const o=O,g=o.gl,P=o.P={};for(const n in SH){const p=P[n]={p:g.createProgram()};SH[n].forEach((q,i)=>{const s=g.createShader(i?g.FRAGMENT_SHADER:g.VERTEX_SHADER);g.shaderSource(s,q);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error('Szene: '+n+' '+g.getShaderInfoLog(s));g.attachShader(p.p,s)});['p','n','t'].forEach((a,i)=>g.bindAttribLocation(p.p,i,a));g.linkProgram(p.p);if(!g.getProgramParameter(p.p,g.LINK_STATUS))throw new Error('Szene: '+n+' '+g.getProgramInfoLog(p.p));for(let i=0,m=g.getProgramParameter(p.p,g.ACTIVE_UNIFORMS);i<m;i++){const u=g.getActiveUniform(p.p,i).name;p[u]=g.getUniformLocation(p.p,u)}}
 const an=g.getExtension('EXT_texture_filter_anisotropic'),pot=v=>{let a=64;while(a*1.4<v)a*=2;return min(a,2048)};o.tex={};for(const n of BILDER){const i=BI[n],t=o.tex[n]=g.createTexture();let q=i;if(!o.zwei){q=leinwand(pot(i.naturalWidth),pot(i.naturalHeight));q.getContext('2d').drawImage(i,0,0,q.width,q.height)}
  g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,q);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(an&&n!=='raum')g.texParameteri(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,min(8,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}
 const st=o.tex.schatten=g.createTexture();g.bindTexture(g.TEXTURE_2D,st);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,512,256,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.generateMipmap(g.TEXTURE_2D);
 o.fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,o.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,st,0);g.bindFramebuffer(g.FRAMEBUFFER,null);
 const puf=(d,a=g.ARRAY_BUFFER,w=g.STATIC_DRAW)=>{const b=g.createBuffer();g.bindBuffer(a,b);g.bufferData(a,d,w);return b};o.pf={flaeche:puf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),uv:puf(N.uv),netz:puf(o.v,g.ARRAY_BUFFER,g.DYNAMIC_DRAW),idx:puf(o.idx,g.ELEMENT_ARRAY_BUFFER,g.DYNAMIC_DRAW),tafel:puf(new Float32Array(16),g.ARRAY_BUFFER,g.DYNAMIC_DRAW),staub:puf(new Float32Array(4*120),g.ARRAY_BUFFER,g.DYNAMIC_DRAW)};
 g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.frontFace(g.CW)}
const wohin=(x,y,z)=>{const s=BD/(BD-z);return[BX+(x-BX)*s,BY+(y-BY)*s,s]};
function male(){const o=O,g=o.gl,{P,tex,pf,V}=o,vv=[V.x,V.y,2*V.k/o.W,2*V.k/o.H],nimm=(p,...t)=>{g.useProgram(p.p);t.forEach(([u,x],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(p[u],i)});if(p.v)g.uniform4fv(p.v,vv)},att=(n,b,k,s=0,o2=0)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(n);g.vertexAttribPointer(n,k,g.FLOAT,false,s,o2)},nur=n=>{for(let i=0;i<3;i++)if(!(n>>i&1))g.disableVertexAttribArray(i)};
 const da=o.art!=='fort';
 if(da&&o.neu){fein();g.bindBuffer(g.ARRAY_BUFFER,pf.netz);g.bufferSubData(g.ARRAY_BUFFER,0,o.v);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,pf.idx);g.bufferSubData(g.ELEMENT_ARRAY_BUFFER,0,o.idx)}
 if(o.losS>0&&(o.neu||!da)){g.bindFramebuffer(g.FRAMEBUFFER,o.fb);g.viewport(0,0,512,256);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(da){nimm(P.schatten,['a',tex.jacke]);att(0,pf.netz,3,24);att(2,pf.uv,2);nur(5);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,pf.idx);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.drawElements(g.TRIANGLES,N.nt*3,g.UNSIGNED_SHORT,0)}g.bindFramebuffer(g.FRAMEBUFFER,null);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tex.schatten);g.generateMipmap(g.TEXTURE_2D)}
 g.viewport(0,0,o.ca.width,o.ca.height);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 nimm(P.raum,['a',tex.raum],['s',tex.schatten]);g.uniform4f(P.raum.l,o.lx0,o.ly0,o.lr,o.lh);g.uniform3f(P.raum.w,o.hell,o.losS,o.unscharf);g.uniform1f(P.raum.o0,o.flach);att(0,pf.flaeche,2);nur(1);g.drawArrays(g.TRIANGLE_STRIP,0,4);
 const tafel=(t,q,f,b=0)=>{nimm(P.tafel,['a',t]);g.uniform4f(P.tafel.f,...f);g.uniform1f(P.tafel.b,b);g.bindBuffer(g.ARRAY_BUFFER,pf.tafel);g.bufferSubData(g.ARRAY_BUFFER,0,new Float32Array(q));att(0,pf.tafel,4);nur(1);g.drawArrays(g.TRIANGLE_STRIP,0,4)};
 const b=o.br,glas=(dx,dy,f,bl,gr=1)=>{const[px,py,s]=wohin(b.x,b.y,b.z),C=cos(b.w)*s*gr,S=sin(b.w)*s*gr,hx=BRILLE[2]/2,hy=BRILLE[3]/2*(.9*b.kipp),q=[];for(const[u,v]of[[-1,-1],[1,-1],[-1,1],[1,1]])q.push(px+dx+u*hx*C-v*hy*S,py+dy+(u*hx*S+v*hy*C),(u+1)/2,(v+1)/2);tafel(tex.brille,q,f,bl)};
 if(b.art==='faellt'||b.art==='liegt'){const h=BODEN-b.y,y=b.y;b.y=BODEN;glas(10+h*.3,8+h*.02,[0,0,0,klemm(.72-h/700,.0,.72)],2.4+h/160,1.02);b.y=y}
 if(da){nimm(P.stoff,['a',tex.jacke],['r',tex.ruecken],['b',tex.brille]);g.uniform4f(P.stoff.g,BRILLE[0]+TASCHE[3]*b.rut,BRILLE[1]-TASCHE[2]*b.rut,cos(-.05),sin(-.05));g.uniform4f(P.stoff.k,BRILLE[2],BRILLE[3],0,0);g.uniform3f(P.stoff.w,o.stoffHell,o.losS,b.art==='tasche'?1:0);att(0,pf.netz,3,24);att(1,pf.netz,3,24,12);att(2,pf.uv,2);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,pf.idx);g.drawElements(g.TRIANGLES,N.nt*3,g.UNSIGNED_SHORT,0)}
 if(o.lehne>0){const X=AX+470,Y=AY+590;tafel(tex.arm,[X,Y,0,0,X+325,Y,1,0,X,Y+625,0,1,X+325,Y+625,1,1],[o.hell,o.hell,o.hell,o.lehne])}
 if(b.art==='faellt'||b.art==='liegt')glas(0,0,[o.glasHell,o.glasHell,o.glasHell,1],0);
 // Staub im Licht, Glanz auf dem Glas
 const q=o.sb;let m=0;const kl=V.k*o.dpr;for(const s of o.staub){if(m>=118)break;const[px,py,k]=wohin(s.x,s.y,s.z),p=s.t/s.d;q[m*4]=px;q[m*4+1]=py;q[m*4+2]=max(1.2,s.g*k*kl*2.2);q[m*4+3]=s.a*klemm(p*6,0,1)*(1-p)*o.staubHell;m++}
 if(b.art==='liegt'&&o.glanz>0&&o.glanz<1){const[px,py]=wohin(b.x,b.y,b.z);q[m*4]=px-74+o.glanz*46;q[m*4+1]=py-38+o.glanz*10;q[m*4+2]=-150*kl;q[m*4+3]=.95*sin(o.glanz*PI);m++}
 if(m){nimm(P.staub);g.bindBuffer(g.ARRAY_BUFFER,pf.staub);g.bufferSubData(g.ARRAY_BUFFER,0,q);att(0,pf.staub,4);nur(1);g.blendFunc(g.ONE,g.ONE);g.drawArrays(g.POINTS,0,m)}
 o.neu=false}

/* ---------- Bühne vermessen ---------- */
function masse(){const o=O;if(!o)return;const s=o.d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight,d=o.d;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.25,H/690):W>=600&&H>=800?1.2:1);s.classList.toggle('breit',W>=900&&H<820);
 const a=d.aufgabe.textContent,auf=['zieh','los','sieben','heb','anders','nichts','saum'].map(tx);
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight='';let h=0;for(const t of auf){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';o.oh=d.oben.offsetHeight;o.uh=d.liste.offsetHeight+26;if(o.oh+o.uh+min(300,H*.5)<=H)break}
 d.aufgabe.textContent=a;
 // Das ganze Jackett am Stuhl steht unter der Aufgabe, der Boden reicht bis zur Strichliste
 const k=min((H-o.oh-4-o.uh*.6)/(BILD-135),W/860),hoch=W/k<1500;o.V0={x:hoch?1335:1210,y:BILD-(H/2-o.uh*.6)/k,k};o.halb=W/k/2;
 const ke=min(W*.6/(BRILLE[2]*1.12),430/(BRILLE[2]*1.12),H*.42/170),[px,py]=wohin(LIEGT[0],BODEN,LIEGT[1]);o.V1={x:px,y:py+H*(H<560?.04:.05)/ke,k:max(ke,k*1.35)};
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`;blick();zeige()}
function blick(){const o=O,p=o.fahrt,a=o.V0,b=o.V1,k=a.k*(b.k/a.k)**p,q=b.k===a.k?p:(1/a.k-1/k)/(1/a.k-1/b.k),r=o.wucht*(o.ruhig?0:1),t=performance.now();o.V={k,x:a.x+(b.x-a.x)*q+sin(t*.09)*r*5,y:a.y+(b.y-a.y)*q+cos(t*.11)*r*7}}
const schirm=(px,py)=>{const o=O,v=o.V;return[(px-v.x)*v.k+o.W/2,(py-v.y)*v.k+o.H/2]},gemaelde=(sx,sy)=>{const o=O,v=o.V;return[(sx-o.W/2)/v.k+v.x,(sy-o.H/2)/v.k+v.y]};
/* Wo die Zeigehand steht: am Stuhl an der Schulter, am Boden dort, wo man das Jackett am besten fasst */
function zeige(){const o=O;if(!o.x)return;const i=o.art==='haengt'?N.nr(14,4):N.saum,[px,py]=wohin(o.x[i],o.y[i],o.z[i]),[sx,sy]=schirm(px,py),k=o.d.kreis.style;k.transform=`translate(${klemm(sx,30,o.W-50)}px,${klemm(sy,o.oh,o.H-70)}px)`;k.setProperty('--zx',(o.art==='haengt'?-10:0)+'px');k.setProperty('--zy',-(o.art==='haengt'?min(70,o.H*.09):min(190,o.H*.24))+'px')}

/* ---------- Greifen, tippen, Tasten ---------- */
function tat(){const o=O;o.ruhe=performance.now();o.d.kreis.classList.remove('an')}
/* Welcher Punkt des Stoffs liegt am Finger? Am Stuhl fasst man das Jackett immer oben, am Boden genau dort, wo man hingreift.
   Am Saum darf man etwas danebengreifen, erst recht, wenn die Aufgabe ihn nennt */
function naechster(sx,sy){const o=O,[px,py]=gemaelde(sx,sy),oben=o.art==='haengt',gern=o.stuerze?o.tipp?14000:4000:0;let b=0,d=1e18;for(let i=0;i<N.n;i++){if(!N.da[i]||oben&&(N.qy[i]>-308||N.qx[i]<-149))continue;const[x,y]=wohin(o.x[i],o.y[i],o.z[i]),e=(x-px)**2+(y-py)**2-(oben?0:o.z[i]*9)-(N.qy[i]>=82?gern:0);if(e<d){d=e;b=i}}return b}
function runter(e){const o=O;if(!o||o.zu||o.phase!==1||e.target.closest&&e.target.closest('button')||e.button||o.f)return;e.preventDefault();o.f={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t0:performance.now(),weg:0,los:false};try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function greif(){const o=O,f=o.f;if(f.los||o.br.art!=='tasche'||o.br.v)return;f.los=true;o.auto=null;tat();const i=naechster(f.x0,f.y0),[px,py]=wohin(o.x[i],o.y[i],o.z[i]),[gx,gy]=gemaelde(f.x0,f.y0);f.dx=px-gx;f.dy=py-gy;f.nah=o.art!=='haengt';anfassen(i);o.d.sz.classList.add('greift');Ton.spiel('stoff'+(1+(random()*2|0)),.6,.95+random()*.1);ziel()}
function ziel(){const o=O,f=o.f;if(!f||!f.los)return;const[gx,gy]=gemaelde(f.x,f.y);o.fx=klemm(gx+f.dx,max(o.V0.x-o.halb+90,LICHT[0]),min(o.V0.x+o.halb-90,LICHT[1]));o.fy=gy+f.dy}
function zieht(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;f.x=e.clientX;f.y=e.clientY;f.weg=max(f.weg,hypot(f.x-f.x0,f.y-f.y0));if(!f.los&&f.weg>7&&o.phase===1)greif();ziel()}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.f=null;o.d.sz.classList.remove('greift');if(o.phase!==1)return;tat();if(f.los)loslassen();else if(e.type==='pointerup'&&f.weg<=7&&!o.auto)hebe(o.art==='haengt'?N.kragen:naechster(f.x,f.y))}
/* Ohne Ziehen: Das Jackett hebt sich von selbst, an der Stelle, die man antippt. Am Kragen gefasst fällt es wieder, am Saum bleibt es in der Luft, bis die Brille rutscht */
function hebe(i,demo){const o=O;if(o.zu||o.phase!==1||o.auto||o.br.art!=='tasche'||o.br.v||o.art==='hand')return;const[px,py]=wohin(o.x[i],o.y[i],o.z[i]),oben=N.qy[i]<82;tat();anfassen(i);Ton.spiel('stoff'+(1+(random()*2|0)),.55);o.auto={demo,t:0,d:oben?.95:1.35,x0:px,y0:py,x1:klemm(px,o.V0.x-120,o.V0.x+120),y1:o.stuerze||oben?(oben?330:300):330,halt:oben?.45:3.2}}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0],i={ArrowUp:N.kragen,ArrowDown:N.saum,Enter:-1,' ':-1}[e.key];if(i===undefined||p===o.d.weg&&i<0)return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat||o.phase!==1)return;tat();hebe(o.art==='haengt'?N.kragen:i<0?N.saum:i)}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),dt=min(50,roh),s=dt/1000,jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird gröber gemalt, statt zu ruckeln
 if((o.art==='hand'||o.art==='faellt')&&o.fein>.5&&roh<400){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>28){o.fein=o.fein>.8?.7:.5;masse()}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 const f=o.f;if(f&&!f.los&&o.phase===1&&jetzt-f.t0>170)greif();
 o.zeit+=(o.zeitZ-o.zeit)*(1-exp(-s/(o.zeitZ<o.zeit?.05:.12)));const bew=o.art==='hand'||o.art==='faellt'||o.art==='weg';
 const ax=o.mx,ay=o.my;if(bew){schrittStoff(s);o.neu=true;if(f&&f.los&&f.nah){const k=exp(-s/.25);f.dx*=k;f.dy*=k;ziel()}}
 const v=s?hypot(o.mx-ax,o.my-ay)/s:0;o.tempo+=(v-o.tempo)*(1-exp(-s/.08));if(o.art==='hand'&&o.tempo>1500&&jetzt-o.rasch>520){o.rasch=jetzt;Ton.spiel('stoff'+(3+(random()*2|0)),.34,.95+random()*.12)}
 brille(s);if(o.phase===1)regie(s,jetzt);
 // Licht: Das Zimmer tritt zurück, sobald man das Jackett hält
 const z=(k,w,tau)=>{o[k]+=(w-o[k])*(1-exp(-s/tau))};z('losS',o.los?1:0,.28);if(o.losS<.004)o.losS=0;z('lehne',o.los?0:1,.13);if(o.lehne<.01)o.lehne=0;z('hinten',o.art==='haengt'||o.art==='liegt'||o.boden?0:1,o.boden?.09:.03);if(o.phase<2){const b=o.br,g=b.art!=='tasche';z('hell',g?.36:o.los?.62:1,g?.22:.5);z('lh',g?1.15:o.los?.34:0,g?.18:.5);z('stoffHell',g?.72:o.los?1.1:1,g?.3:.4);if(g){const[x,y]=wohin(b.x,b.y,b.z);z('lx0',x,.05);z('ly0',y,.05);z('lr',330,.2);z('flach',b.auf?2.1:1.2,.25);z('glasHell',1.5,.15);if(!o.ruhig)z('fahrt',.34,.55)}else{z('lx0',o.los?o.mx:1300,.3);o.ly0=1650;o.lr=760}}
 o.wucht*=exp(-s/.11);for(const p of o.staub){p.t+=s*o.zeit;p.x+=p.vx*s*o.zeit;p.y=min(BODEN,p.y+p.vy*s*o.zeit);p.vx*=exp(-s*1.7);p.vy=p.vy*exp(-s*2.2)-6*s}o.staub=o.staub.filter(p=>p.t<p.d);
 // Ein paar Staubkörner schweben immer im Licht des Fensters
 if(o.staub.length<26&&random()<s*6&&o.phase<2){o.staub.push({x:500+random()*1250,y:200+random()*1300,z:random()*700,vx:14+random()*16,vy:4+random()*8,t:0,d:4+random()*5,g:1.6+random()*2.2,a:.10+random()*.22})}
 blick();male()}
function regie(s,jetzt){const o=O,h=o.art==='hand',alt=jetzt-o.auft;
 if(o.auto&&h){const a=o.auto;if(a.t>a.d+a.halt&&!o.br.v&&o.br.art==='tasche'){const i=o.griff;o.auto=null;loslassen();if(N.qy[i]>=82)o.tipp=1}}
 if(h){o.haelt+=s;const frei=o.br.art==='tasche'&&!o.br.v;if(!o.stuerze){if(o.haelt>1.9&&!o.auto&&frei)aufgabe('los')}else if(o.haelt>1.3&&!o.auto&&frei&&o.br.t<=0)aufgabe('anders')}
 else if(o.art==='haengt'){if(o.aufk!=='zieh')aufgabe('zieh')}
 else if((o.aufk==='sieben'||o.aufk==='nichts')&&alt>(o.aufk==='sieben'?2500:1700)){if(o.stuerze>=2)o.tipp=1;aufgabe(o.tipp?'saum':'heb')}
 if(o.br.art==='liegt'&&o.weiter)return o.weiter();
 // Hilfe: erst die Zeigehand, dann macht die Szene es vor
 const still=!o.f&&!o.auto&&(o.art==='haengt'||o.art==='liegt'),w=jetzt-max(o.ruhe,o.nachT);if(still&&w>400)zeige();o.d.kreis.classList.toggle('an',still&&w>(o.art==='haengt'?900:o.tipp?2000:5200));if(still&&w>(o.art==='haengt'?12000:14000)){o.ruhe=jetzt;hebe(o.art==='haengt'?N.kragen:N.saum,true)}}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=a+(v-a)*t;O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
async function ablauf(){const o=O;await schlaf(200);aufgabe('zieh');await dunkel(0,900);o.phase=1;o.ruhe=performance.now();
 await bis(); // die Brille liegt auf den Dielen
 o.phase=2;o.f=null;o.d.sz.classList.remove('greift');o.d.kreis.classList.remove('an');aufgabe();o.zeitZ=1;
 // Das Jackett verschwindet nach oben aus dem Bild, der Blick geht zur Brille
 if(o.griff>=0){const[px,py]=wohin(o.x[o.griff],o.y[o.griff],o.z[o.griff]);o.auto={t:0,d:1.05,x0:px,y0:py,x1:px+140,y1:-1700,halt:9};o.art='weg'}
 o.d.oben.style.opacity=0;o.d.weg.style.pointerEvents='none';o.d.liste.style.opacity=0;const h=o.hell,l=o.lh,x=o.lx0,y=o.ly0,r=o.lr,e=o.flach,v=o.fahrt,sh=o.stoffHell,gh=o.glasHell,[bx,by]=wohin(o.br.x,BODEN,o.br.z);
 lauf(900,t=>{o.stoffHell=sh+(.35-sh)*t}).catch(()=>{});await lauf(o.ruhig?90:1700,t=>{o.fahrt=v+(1-v)*t;o.hell=h+(.30-h)*t;o.lh=l+(1.25-l)*t;o.lx0=x+(bx-x)*t;o.ly0=y+(by-y)*t;o.lr=r+(300-r)*t;o.flach=e+(2.2-e)*t;o.unscharf=.6*t;o.glasHell=gh+(1.45-gh)*t;o.staubHell=1+.3*t});
 o.art='fort';o.neu=true;o.d.satz.innerHTML=tx('ende').split('|').map(t=>`<span>${t}</span>`).join(' ');void o.d.satz.offsetWidth;o.d.satz.classList.add('an');Promise.resolve().then(()=>lauf(1500,t=>{o.glanz=t})).catch(()=>{});
 await schlaf(o.ruhig?3300:3000);await dunkel(1,700);await schlaf(200);return o.eigen?'gut':'gezeigt'}

function weg(){if(document.hidden&&O&&O.phase===1){O.f=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();if(O.art==='hand'&&!O.auto)loslassen()}}
function aufraeumen(o){removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);const l=o.gl&&o.gl.getExtension('WEBGL_lose_context');setTimeout(()=>{try{l&&l.loseContext()}catch(e){}},600)}
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}aufraeumen(o);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-sturz';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c),jetzt=performance.now();netz();const n=N.n,F=()=>new Float32Array(n);
 const o=O={...opt,host,fertig,d:{sz:q('.sz'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),liste:q('.liste'),satz:q('.satz'),kreis:q('.kreis')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,fein:1,takt:0,taktn:0,dunkel:1,f:null,auto:null,eigen:false,auft:0,ruhe:jetzt,nachT:0,ruhig:ruhig(),stuerze:0,tipp:0,haelt:0,rasch:0,tempo:0,
  x:F(),y:F(),z:F(),ax:F(),ay:F(),az:F(),art:'haengt',zeitArt:0,griff:-1,winkel:0,seite:0,boden:0,mx:0,my:0,cx:1330,zz:0,tx:0,ty:0,hx:0,hy:0,fx:0,fy:0,rest:0,zeit:1,zeitZ:1,los:0,losS:0,hinten:0,auf:0,auf0:0,auf1:0,auf2:0,aufx:0,aufd:1,lehne:1,wucht:0,neu:true,
  v:new Float32Array(N.f*6),no:new Float32Array(N.f*3),key:new Float32Array(N.nt),kopf:new Int32Array(1024),naechst:new Int32Array(N.nt),idx:new Uint16Array(N.nt*3),sb:new Float32Array(4*120),staub:[],
  br:{art:'tasche',rut:0,v:0,t:0,x:0,y:0,z:0,w:0,kipp:1,auf:0},fahrt:0,hell:1,lh:0,lx0:1300,ly0:1650,lr:760,flach:1.35,unscharf:0,stoffHell:1,glasHell:1,staubHell:1,glanz:0};
 for(let i=0;i<n;i++){o.x[i]=o.ax[i]=AX+N.P[i][0];o.y[i]=o.ay[i]=AY+N.P[i][1]}o.mx=AX+N.mx;o.my=AY+N.my;
 o.pegel=()=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t.f||0}catch(e){return 0}};
 try{const a={alpha:false,antialias:true,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance'};o.gl=o.ca.getContext('webgl2',a);o.zwei=!!o.gl;o.gl=o.gl||o.ca.getContext('webgl',a);if(!o.gl)throw new Error('Szene: kein WebGL');
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);liste();werk();
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault()},{passive:false});o.ca.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!o.zu)schluss('fehler')});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male();try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen(o);host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfSturz={vor,bereit,geht:()=>!spart()&&kann(),spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,n:()=>N,BI,Ton,T,sim:schrittStoff,male,masse,hebe,naechster}};
})();
