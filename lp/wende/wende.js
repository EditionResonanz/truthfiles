/* Truth Files – Der Wendepunkt (/lp/wende/)
   Am Ende von Akt I bekommt die Wendung der Geschichte eine Bühne im Kapitelblatt, bevor das Kaufblatt kommt:
   Fall 1: Drei Verdächtige stehen als Schatten im Dunkeln. Nennt die Stimme sie, fällt kurz Licht auf sie.
   Fall 2: Die Praxis ist leer. Hinter dem Kaufblatt verschwinden zwei Schatten im Dunkeln.
   Fall 3: Ein Lichtkegel findet die Brille ohne Besitzer und bleibt an ihrem Scharnier hängen.
   Fall 4: Zwei Fahrkarten auf dem Schaltertisch. Das Licht bleibt auf der kürzeren, dann fällt der Schatten eines Mannes darüber.
   Ist der Fall frei, geht das Licht an. Nur Bühne: kein Falltext, keine Regel, keine Uhr, kein Preis. Fehlt das Modul oder ein Bild, läuft alles wie bisher.
   tfWende.an({fall,ort,lang,art,zeit,stimme,klang})   Bühne ins Kapitelblatt; art 'vor' (mit Ansage) | 'still' (ohne Text, gleich kommt das Kaufblatt) | 'kauf'; zeit() = Sekunden in der Ansage oder null, stimme() = kommt noch eine?
   tfWende.warte(fn)     ruft fn, sobald das Kaufblatt da ist      tfWende.kauf()   das Kaufblatt liegt davor
   tfWende.licht({namen})  Licht an, Namen dazu                    tfWende.zu()     Bühne weg
   tfWende.hat(fall)     gibt es eine Bühne?                       tfWende.stand()  '' | 'vor' | 'still' | 'kauf' | 'licht' */
(()=>{'use strict';
const HIER=(document.currentScript&&document.currentScript.src||'/lp/wende/wende.js').replace(/[^/]*$/,'');
/* f: Figuren von hinten nach vorn: Name, Platz (-1 links, 0 Mitte, 1 rechts), Größe, Sekunde in der Ansage je Sprache; aus: „jeder lügt“, das Licht flackert und stirbt.
   s: ein Gegenstand: Bild, Mitte und Größe im Bild, Takte in der Ansage (gefunden, Einzelheit, Licht aus), Ziele des Lichtkegels, Glanzpunkte [x, y, Größe, Neigung].
   schatten: Statt „Licht aus“ fällt erst dieses Bild als Schatten über den Gegenstand, das Licht stirbt so viele Millisekunden später.
   tief: Der Gegenstand liegt weit unten im Bild; das Bild rückt so weit herunter, dass es die Bühne unten füllt.
   ohne: dieselben Takte ohne Stimme, in Sekunden nach dem Öffnen */
const PLAN={
  fall1:{f:[['kraemer',0,.95,{de:7.3,en:8,fr:8.7,it:8.9,es:8.9}],['lotte',-1,1,{de:6.35,en:7.1,fr:7.6,it:7.6,es:7.95}],['emil',1,1,{de:9.2,en:9.4,fr:10.5,it:10.9,es:10.5}]],aus:{de:12.5,en:12.55,fr:14.7,it:14.2,es:14.9},ohne:[3.6,2.4,4.8,6.8]},
  fall2:{f:[['nora',.62,.95],['prewitt',-.62,1]],fort:1},
  fall3:{s:{b:'brille',m:[.455,.592],g:[.65,.355],z:{de:[5.5,10.1,14.2],en:[5.7,11.8,14.5],fr:[5.3,11,14.3],it:[6.6, 11.8, 14.2],es:[6.9,10.8,14.3]},ohne:[2.8,5.6,8.4],ziel:[[.46,.57],[.69,.455]],glanz:[[.372,.512,.11,-24],[.652,.452,.1,-24],[.711,.441,.045,0]]}},
  fall4:{s:{b:'karten',m:[.583,.685],g:[.62,.35],tief:1,schatten:['schatten',2350],z:{de:[5.5,12.2,14.3],en:[4.7,10.9,12.6],fr:[4.75,11.3,13.15],it:[4.8,11.95,13.45],es:[5.2,12.9,14.6]},ohne:[2.8,6.4,8.6],ziel:[[.56,.66],[.69,.735]],glanz:[[.226,.634,.06,0],[.346,.572,.06,0],[.5,.52,.05,0]]}}
};
const CSS=`.wdb{position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:0;transition:opacity 1.4s ease}
.wdb.an{opacity:1}
.wdb.weg{display:none}
.wdb.fig::before{content:"";position:absolute;inset:0;background:radial-gradient(90% 60% at 50% 38%,#e39a3c30,#0000 72%);opacity:0;transition:opacity 1.6s ease}
.wdb.licht::before{opacity:1}
.wdf{position:absolute;left:0;top:0;width:540px;height:720px;transform-origin:0 0;transition:transform .9s cubic-bezier(.22,.7,.2,1)}
.wdb.fest .wdf{transition:none}
.wdf i{position:absolute;inset:0;transform-origin:50% 42%}
.wdf img{position:absolute;inset:0;width:100%;height:100%}
.wdf .l{opacity:0;transition:opacity .55s ease;-webkit-mask-image:linear-gradient(#000 50%,#0005 70%,#0000 90%);mask-image:linear-gradient(#000 50%,#0005 70%,#0000 90%)}
.wdf.hell .l{opacity:.62;transition:opacity .4s ease}
.wdf.halb .l{opacity:.2;transition:opacity 1.6s ease}
.wdb.licht .wdf .l{opacity:1;transition:opacity 1.1s ease var(--v,0s)}
.wdb.fort .wdf i{animation:wdFort 24s 1s cubic-bezier(.35,.05,.6,1) both}
@keyframes wdFort{0%{opacity:1;transform:none}45%{opacity:.86}100%{opacity:0;transform:translateY(-3%) scale(.6)}}
.wdn{position:absolute;left:0;top:0;text-align:center;color:#f3ebe1;opacity:0;transform:translate(-50%,8px);transition:opacity .7s ease calc(var(--v,0s) + .55s),transform .7s ease calc(var(--v,0s) + .55s);text-shadow:0 1px 2px #000,0 0 12px #000,0 0 22px #000}
.wdb.licht .wdn{opacity:1;transform:translate(-50%,0)}
.wdn b{display:block;font:700 16px/1.15 "Playfair Display",Georgia,serif}
.wdn span{display:block;font:500 12.5px/1.3 Inter,system-ui,sans-serif;color:#e8d3a6;margin-top:3px;text-wrap:balance}
.wds{position:absolute;left:0;top:0;width:1000px;height:1000px;transform-origin:0 0;overflow:hidden;opacity:0;transition:opacity 1.1s ease,transform .9s cubic-bezier(.22,.7,.2,1);-webkit-mask-image:linear-gradient(#000 calc(var(--zk,1000px) - var(--zw,90px)),#0000 var(--zk,1000px));mask-image:linear-gradient(#000 calc(var(--zk,1000px) - var(--zw,90px)),#0000 var(--zk,1000px))}
.wds.eng>img{-webkit-mask-image:linear-gradient(90deg,#0000 1%,#000 22%,#000 78%,#0000 99%);mask-image:linear-gradient(90deg,#0000 1%,#000 22%,#000 78%,#0000 99%)}
.wdb.fest .wds{transition:opacity 1.1s ease}
.wds.da{opacity:1}
.wds>img{position:absolute;inset:0;width:100%;height:100%}
.wdo{position:absolute;left:0;top:0;width:500px;height:500px;transform-origin:0 0;will-change:transform,opacity;background:radial-gradient(closest-side,#0000 0,#0000 11%,#0503066b 17%,#050306d9 25%,#050306f2 33%,#050306f2 100%);transition:transform 1.5s cubic-bezier(.4,.1,.2,1),opacity 1.6s ease}
.wdz{position:absolute;inset:0;background:#050306;opacity:0;transition:opacity .5s ease}
.wds.aus .wdz{opacity:.9}
.wds.aus.leer .wdz{opacity:.97}
.wdg{position:absolute;opacity:0;background:radial-gradient(closest-side,#fffdf4 0,#ffeecb99 26%,#0000 72%)}
.wdg.k{border-radius:50%;background:radial-gradient(closest-side,#fff 0,#fff6dccc 18%,#ffe3a64d 42%,#0000 74%)}
.wdg.an{animation:wdGl 1.5s ease both}
@keyframes wdGl{0%{opacity:0}35%{opacity:.95}100%{opacity:0}}
.wdu{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transform:translate(-13%,36%) scale(1.1);transition:transform .9s ease-in,opacity .8s ease;will-change:transform,opacity}
.wds.sch .wdu{opacity:1;transform:none;transition:transform 2.5s cubic-bezier(.25,.1,.3,1),opacity 1.2s ease}
.wdb.licht .wdo,.wdb.licht .wdz,.wdb.licht .wdu{opacity:0}
.chap.wdk .in,.chap.wdh .in{visibility:hidden;opacity:0}
.chap.wda .bgi{transition:opacity 1.2s ease}
.chap.wdk .bgi{opacity:.4}
.chap.wdh.wdr .bgi{opacity:.85;animation:none}
.chap.wdr.wdd .bgi{opacity:.42}
.chap.wdl .in p,.chap.wdl.st .in .cst{display:none}
.chap.wdl .in .cf{margin-top:12px}
.chap.wdl.on .in small,.chap.wdl.on .in h2,.chap.wdl.on .in .cf,.chap.wdl.on .in .btn{animation:wdIn .8s 1.1s both}
.chap.wdl .bgi{opacity:.72}
.chap.wdt .bgi{opacity:0}
.chap.wdt.wdx .bgi{opacity:.4}
@keyframes wdIn{from{opacity:0}to{opacity:1}}
html.wdk .tfk{background:none;-webkit-backdrop-filter:none;backdrop-filter:none}
html.wdk .tfk .tfkb{animation:wdAuf .6s cubic-bezier(.2,.8,.2,1) both;box-shadow:0 -24px 60px #000c}
@keyframes wdAuf{from{opacity:0;transform:translateY(46px)}to{opacity:1;transform:none}}
@media(max-width:999px){html.wdk .tfk{align-items:flex-end}.chap{max-width:none}
.chap .in{padding-left:max(22px,calc(50vw - 300px));padding-right:max(22px,calc(50vw - 300px))}
.chap.wdk.wdr .bgi{bottom:auto;height:calc(var(--wz,40%) + 70px);animation:none;-webkit-mask-image:linear-gradient(#000 60%,#0000);mask-image:linear-gradient(#000 60%,#0000)}
html.wdk .tfk .tfkb{border-radius:16px 16px 0 0}}
/* Schmale Handys: Das Kaufblatt rückt etwas zusammen, damit man darüber etwas sieht. Kein Wort und kein Preis fehlt. */
@media(max-width:480px){html.wdk .tfk .tfkb{padding:20px 20px calc(12px + env(safe-area-inset-bottom))}
html.wdk .tfk h2{margin-bottom:6px;font-size:25px}
html.wdk .tfk .tfkt{font-size:15px;line-height:1.45;margin-bottom:13px}
html.wdk .tfk .tfkk{padding-top:12px;padding-bottom:12px;margin-bottom:8px}
html.wdk .tfk .tfkf{font-size:12px;line-height:1.42;margin:5px 0 8px}
html.wdk .tfk .tfkl button{font-size:13px}
html.wdk .tfk .tfkm:empty{min-height:0;margin:0}}
@media(min-width:1000px){html.wdk .tfk{justify-content:flex-start;padding-left:max(56px,calc(50vw - 560px))}
.chap.wda .in{background:none}
.chap.wda .bgi::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#000e 0,#000b 34%,#0000 70%),linear-gradient(0deg,#000 0,#0000 40%)}
.chap.wda .in>*{max-width:min(560px,calc(50vw - 76px))}
.wds{-webkit-mask-image:linear-gradient(90deg,#0000 var(--xk,0px),#000 calc(var(--xk,0px) + 260px));mask-image:linear-gradient(90deg,#0000 var(--xk,0px),#000 calc(var(--xk,0px) + 260px))}
.wdn b{font-size:21px}.wdn span{font-size:14px}}
@media(prefers-reduced-motion:reduce){.wdb *,.wdb,.wdb::before{transition:none!important;animation:none!important}.wdb.fort .wdf i{opacity:.7}}`;
let o=null,B=null,F=[],G=null,art='',uhr=0,ro=null,mo=null,lauf=0;
const ruhig=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}},P=()=>PLAN[o.fall];
function stil(){if(document.getElementById('wdCss'))return;const s=document.createElement('style');s.id='wdCss';s.textContent=CSS;document.head.appendChild(s)}
const el=(k,t)=>{const e=document.createElement(t||'div');e.className=k;return e};
function bild(n,k){return new Promise((ja,nein)=>{const i=new Image();i.alt='';i.decoding='async';if(k)i.className=k;i.draggable=false;i.onload=()=>ja(i);i.onerror=nein;i.src=`${HIER}${o.fall}/${n}.webp`})}

/* Lage: Kopf und Schultern (oder der Gegenstand) stehen frei über dem Text oder über dem Kaufblatt, am Rechner rechts daneben.
   Reicht der Platz nicht für ganze Köpfe, bleibt die Bühne leer. */
function lage(){if(!B||!o)return;const r=o.ort.getBoundingClientRect(),W=r.width,H=r.height;if(!W||!H)return;const weit=innerWidth>=1000,tk=document.querySelector('body>.tfk .tfkb'),inn=o.ort.querySelector('.in');
  let x0=0,x1=W,Z=H;
  if(art==='kauf'&&tk){const h=tk.offsetHeight,wb=tk.offsetWidth,l=tk.offsetLeft;if(weit)x0=l+wb-r.left+8;else Z=innerHeight-h-r.top}
  else if(art==='kauf'&&B.dataset.lage)return;   // zwischen zwei Kaufblättern bleibt alles stehen
  else if(art==='still'){if(weit)x0=W*.4;else Z=H*.8}
  else if(weit)x0=W*.47;
  else{const e=[...inn.children].find(x=>x.offsetHeight&&getComputedStyle(x).display!=='none');Z=inn.offsetTop+(e?e.offsetTop:0)}
  const Wz=x1-x0,klein=Z<(weit?300:art==='kauf'?84:138)||Wz<250;B.classList.toggle('weg',klein);o.ort.classList.toggle('wdx',klein);o.ort.style.setProperty('--wz',Math.round(klein?H:Z)+'px');if(klein)return;B.dataset.lage=1;
  if(G)return lageG(x0,Wz,Z,weit);
  const kauf=art==='kauf'&&!weit,fh=weit?Math.min(Z*.94,Wz*.64*4/3,860):Math.min(Z*(kauf?1.46:1.3),Math.min(Wz,520)*(art==='licht'?.7:.66)*4/3,720),fw=fh*.75,mx=(x0+x1)/2,
    dx=Math.min(fw*.44,Wz/2-fw*.27-4),oben=weit?Z-fh*1.0:Math.max(kauf?2:10,kauf?Z-fh*.7:Math.min(Z-fh*.84,(Z-fh*.6)*.62));
  F.forEach(f=>{const s=f.k*fh/720,x=mx+f.p*dx-f.k*fw/2,y=oben+(f.p?0:-fh*.012)+(1-f.k)*fh*.12;f.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
    if(f.n){f.n.style.left=(mx+f.p*(weit?dx*1.08:Math.min(Wz/3,170))).toFixed(1)+'px';f.n.style.width=(weit?dx*1.02:Math.min(Wz/3-8,166)).toFixed(0)+'px'}});
  /* Namen auf Brusthöhe, nie über dem Kinn und nie über dem Text darunter */
  const nh=Math.max(0,...F.map(f=>f.n?f.n.offsetHeight:0)),ny=Math.min(oben+fh*(weit?.7:.69),(weit?H-30:Z-4)-nh);F.forEach(f=>{if(f.n){f.n.style.top=ny.toFixed(1)+'px';f.n.style.visibility=ny<oben+fh*.55?'hidden':''}})}
function lageG(x0,Wz,Z,weit){const p=P().s,S=weit?Math.max(Wz*1.1,Z*1.26):Math.min(Math.max(Wz*1.42,Z*1.2),Z*.84/p.g[1]),s=S/1000,e=G.e,x=x0+Wz/2-p.m[0]*S,y0=Z*(weit?.5:.51)-p.m[1]*S,y=p.tief?Math.max(y0,Z+12-S):y0;
  e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${s.toFixed(4)})`;e.classList.toggle('eng',!weit&&(x>2||x+S<Wz-2));e.style.setProperty('--zk',((Z+26-y)/s).toFixed(0)+'px');e.style.setProperty('--zw',(Math.min(110,Z*.3)/s).toFixed(0)+'px');e.style.setProperty('--xk',Math.max(0,(x0-30-x)/s).toFixed(0)+'px')}

/* Lichtkegel: ein dunkler Schleier mit einem Loch, bewegt wird nur der Schleier */
function kegel(x,y,sofort){if(!G)return;const q=G.o;if(sofort)q.style.transition='none';q.style.transform=`translate(${((x-1.5)*1000).toFixed(0)}px,${((y-1.5)*1000).toFixed(0)}px) scale(6)`;if(sofort){void q.offsetWidth;q.style.transition=''}}
function glanz(...i){if(ruhig()||!G)return;i.forEach((n,j)=>setTimeout(()=>{const g=G&&G.g[n];if(!g)return;g.classList.remove('an');void g.offsetWidth;g.classList.add('an')},j*170))}
function finde(){const p=P().s;kegel(-.18,.1,true);G.e.classList.remove('aus','leer');G.e.classList.add('da');o.ort.classList.add('wdt');requestAnimationFrame(()=>kegel(...p.ziel[0]));const L=lauf;setTimeout(()=>{if(L===lauf)glanz(0,1)},1000)}

/* Takte der Ansage. Läuft keine Stimme, gilt eine eigene Uhr. */
function takte(Zs,Zo,tu){let t=0,da=false,n=0,Z=Zs,s1=0;const s0=Date.now();clearInterval(uhr);uhr=setInterval(()=>{if(!o||art!=='vor')return clearInterval(uhr);
    const z=o.zeit?o.zeit():null;if(z!=null){da=true;t=z;Z=Zs}else if(da){if(!(o.stimme&&o.stimme()))t=99}
    else{const j=Date.now();if(o.stimme&&o.stimme()&&j-s0<6000)return;s1=s1||j;Z=Zo;t=(j-s1)/1000}   // eine Ansage, die nicht lädt, hält die Bühne nicht auf
    while(n<Z.length&&t>=Z[n][0]){const q=Z[n++];tu(q[1],t-q[0]>3)}
    if(n>=Z.length)clearInterval(uhr)},70)}
function takt(){const p=P(),l=p.s?p.s.z[o.lang]?o.lang:'en':p.aus&&p.aus[o.lang]?o.lang:'en',ord=a=>a.sort((x,y)=>x[0]-y[0]);
  if(G)return takte(p.s.z[l].map((z,i)=>[z,i]),p.s.ohne.map((z,i)=>[z,i]),i=>{if(i===0)finde();else if(!G.e.classList.contains('da')){if(i===2){finde();erlischt()}}else if(i===1){kegel(...p.s.ziel[1]);const L=lauf;setTimeout(()=>{if(L===lauf)glanz(2)},900)}else schatten()});
  if(!p.aus)return;
  takte(ord([...p.f.map((f,i)=>[f[3][l],i]),[p.aus[l],-1]]),ord([...p.f.map((f,i)=>[p.ohne[i],i]),[p.ohne[p.f.length],-1]]),(i,alt)=>{if(i<0)return flacker();if(alt)return;
    F.forEach((f,j)=>{f.e.classList.toggle('hell',j===i);f.e.classList.toggle('halb',j!==i&&!!f.w);if(j===i)f.w=1})})}
/* „Und jeder von ihnen lügt.“ Alle stehen einen Augenblick im Licht, dann stirbt die Flamme. */
function flacker(){const a=k=>F.forEach(f=>{f.e.classList.remove('hell','halb');if(k)f.e.classList.add(k)}),L=++lauf,A=art;if(ruhig())return a('');
  if(o.klang)o.klang('flack');[[0,'hell'],[430,'halb'],[560,'hell'],[980,'']].forEach(([ms,k])=>setTimeout(()=>{if(L===lauf&&art===A)a(k)},ms))}
/* „… bevor er merkt, wer Sie sind.“ Jemand tritt hinter dich vor die Lampe, dann stirbt das Licht. */
function schatten(){const s=P().s.schatten;if(!s||!G||!G.u||ruhig())return erlischt();G.e.classList.add('sch');const L=lauf;setTimeout(()=>{if(L===lauf)erlischt()},s[1])}
function erlischt(){const L=++lauf,a=k=>G&&G.e.classList.toggle('aus',k);if(ruhig())return;if(o.klang)o.klang('flack');[[0,true],[150,false],[420,true]].forEach(([ms,k])=>setTimeout(()=>{if(L===lauf)a(k)},ms))}

/* Vor dem Kaufblatt streift das Licht ab und zu ein Gesicht oder die Brille, so schwach, dass man es nur ahnt. */
function ahnen(){const L=++lauf,p=P(),gilt=()=>L===lauf&&art==='kauf'&&!!B;
  if(G){G.e.classList.add('da','aus');o.ort.classList.add('wdt');if(ruhig()){G.e.classList.remove('aus');return kegel(...p.s.ziel[0],true)}let i=0;
    const g=()=>{if(!gilt())return;const li=i++%2===0;kegel(li?-.12:1.08,li?.2:.86,true);G.e.classList.remove('aus');requestAnimationFrame(()=>kegel(...p.s.ziel[0]));setTimeout(()=>{if(gilt())glanz(0,1)},1000);
      setTimeout(()=>{if(gilt())kegel(...p.s.ziel[1])},2300);setTimeout(()=>{if(gilt())glanz(2)},3300);const u=G.u?1500:0;if(u)setTimeout(()=>{if(gilt())G.e.classList.add('sch')},3400);setTimeout(()=>{if(gilt())G.e.classList.add('aus')},4300+u);if(u)setTimeout(()=>{if(gilt())G.e.classList.remove('sch')},5400+u);setTimeout(g,7600+u)};return void setTimeout(()=>{if(gilt())G.e.classList.remove('sch');g()},700)}
  if(ruhig())return;
  let i=1;const g=()=>{if(!gilt())return;F.forEach((f,j)=>f.e.classList.toggle('halb',j===i%F.length));i++;setTimeout(()=>{if(gilt())F.forEach(f=>f.e.classList.remove('halb'))},1900);setTimeout(g,4600)};setTimeout(g,1500)}

/* Fall 2: Einen Augenblick lang stehen beide noch im Lampenlicht. Dann stirbt die Flamme, und sie entfernen sich. */
function gehen(){const M=o,b=B,da=()=>o===M&&B===b,a=k=>F.forEach(f=>{f.e.classList.remove('hell','halb');if(k)f.e.classList.add(k)});if(M.weg)return;M.weg=1;if(ruhig()){M.ort.classList.add('wdd');b.classList.add('fort');return}
  a('hell');setTimeout(()=>{if(!da())return;if(M.klang)M.klang('flack');[[0,'halb'],[150,'hell'],[620,'']].forEach(([ms,k])=>setTimeout(()=>{if(da()){a(k);if(!k){M.ort.classList.add('wdd');b.classList.add('fort')}}},ms))},1900)}

function klassen(){const k=o.ort.classList;k.add('wda');k.toggle('wdk',art==='kauf');k.toggle('wdh',art==='still');k.toggle('wdl',art==='licht'&&!!B);k.toggle('wdr',!!P().fort);if(P().s&&art!=='vor'&&B)k.add('wdt');document.documentElement.classList.toggle('wdk',art==='kauf');if(B)B.classList.toggle('licht',art==='licht')}
function an(x){zu();if(!PLAN[x.fall]||!x.ort)return false;o=x;art=x.art||'vor';const p=P(),b=el('wdb fest'+(p.f?' fig':'')),M=o;b.setAttribute('aria-hidden','true');B=b;klassen();
  const los=()=>{o.ort.insertBefore(b,o.ort.querySelector('.in'));if(o.namen)namen(o.namen);lage();void b.offsetWidth;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(B===b){b.classList.remove('fest');b.classList.add('an');if(art==='licht')b.classList.add('licht')}}));
      try{ro=new ResizeObserver(lage);ro.observe(o.ort);ro.observe(o.ort.querySelector('.in'));F.forEach(f=>f.n&&ro.observe(f.n))}catch(e){}
      addEventListener('resize',lage);if(art==='vor')takt();if(P().fort)gehen();if(art==='kauf'||art==='still')kaufB()},
    weg=()=>{if(o===M){B=null;F=[];G=null;o.ort.classList.remove('wdt','wdr','wdd');klassen()}};   // ohne Bild bleibt das Kapitelblatt, wie es war
  if(p.s)bild(p.s.b).then(i=>{if(o!==M)return;const e=el('wds'),q=el('wdo'),z=el('wdz');e.append(i,q,z);const gl=p.s.glanz.map(([x,y,s,w])=>{const g=el('wdg'+(w?'':' k'));g.style.cssText=`left:${(x-s/2)*100}%;top:${(y-(w?s*.22:s/2))*100}%;width:${s*100}%;height:${(w?s*.44:s)*100}%;transform:rotate(${w}deg)`;e.appendChild(g);return g});b.appendChild(e);G={e,o:q,g:gl};if(p.s.schatten)bild(p.s.schatten[0],'wdu').then(u=>{if(o===M&&G&&G.e===e){e.insertBefore(u,q);G.u=u}}).catch(()=>{});kegel(...p.s.ziel[0],true);los()}).catch(weg);
  else Promise.all(p.f.map(f=>bild(f[0]+'_d','d'))).then(im=>{if(o!==M)return;F=p.f.map((f,i)=>{const e=el('wdf'),k=el('','i');k.appendChild(im[i]);e.appendChild(k);e.style.setProperty('--v',(f[1]+1)*.42+'s');b.appendChild(e);return{id:f[0],p:f[1],k:f[2],e,i:k,w:0}});los();
      F.forEach(f=>bild(f.id+'_l','l').then(i=>{if(o===M)f.i.appendChild(i)}).catch(()=>{}))}).catch(weg);
  return true}
function kaufB(){if(!mo)try{mo=new MutationObserver(()=>{const k=document.querySelector('body>.tfk .tfkb');if(k&&!k._wd){k._wd=1;try{ro&&ro.observe(k)}catch(e){}}lage()});mo.observe(document.body,{childList:true})}catch(e){}
  const k=document.querySelector('body>.tfk .tfkb');if(k&&!k._wd){k._wd=1;try{ro&&ro.observe(k)}catch(e){}}if(!P().fort)ahnen()}
function kauf(){if(!o)return;art='kauf';lauf++;clearInterval(uhr);if(!P().fort)F.forEach(f=>f.e.classList.remove('hell','halb'));klassen();if(!B)return;lage();if(B.parentNode)kaufB()}
/* Das Kaufblatt fragt erst die Kasse und kommt manchmal erst nach Sekunden. Bis dahin bleibt alles, wie es ist. */
function warte(fn){try{const m=new MutationObserver(()=>{if(document.querySelector('body>.tfk')){m.disconnect();fn()}});m.observe(document.body,{childList:true});setTimeout(()=>m.disconnect(),60000)}catch(e){fn()}}
function namen(n){if(!B)return;F.forEach(f=>{const q=n&&n[f.id];if(!q||f.n)return;const d=el('wdn'),b=el('','b'),s=el('','span');d.style.setProperty('--v',(f.p+1)*.42+'s');b.textContent=q[0];s.textContent=(q[1]||'').replace(/, \d+(?: ans| Jahre)?$/,'');d.append(b,s);B.appendChild(d);f.n=d;try{ro&&ro.observe(d)}catch(e){}})}
function licht(x){if(!o)return;art='licht';lauf++;clearInterval(uhr);F.forEach(f=>f.e.classList.remove('hell','halb'));if(B)B.classList.remove('fort');if(G)G.e.classList.add('da');if(x&&x.namen){o.namen=x.namen;namen(x.namen)}klassen();if(o.klang)o.klang('zuend');requestAnimationFrame(lage)}
function zu(){lauf++;clearInterval(uhr);if(ro){ro.disconnect();ro=null}if(mo){mo.disconnect();mo=null}removeEventListener('resize',lage);if(B)B.remove();if(o)o.ort.classList.remove('wda','wdk','wdh','wdl','wdt','wdr','wdd','wdx');document.documentElement.classList.remove('wdk');o=B=G=null;F=[];art=''}
stil();
window.tfWende={an,kauf,licht,zu,warte,lage,hat:f=>!!PLAN[f],stand:()=>art,laden:f=>{const p=PLAN[f];if(p)(p.s?[p.s.b,...(p.s.schatten?[p.s.schatten[0]]:[])]:p.f.flatMap(q=>[q[0]+'_d',q[0]+'_l'])).forEach(n=>{new Image().src=`${HIER}${f}/${n}.webp`})}};
try{dispatchEvent(new Event('tfwende'))}catch(e){}
})();
