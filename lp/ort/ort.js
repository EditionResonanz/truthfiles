/* Truth Files: Schauplätze zum Umsehen (23.12.2026)
   Am Handy steht das Gemälde groß im Bild, man wischt sich darin um. Am Rechner bleibt es, wie es ist.
   Beim Untersuchen zeigt das Blatt die Stelle aus der Nähe und den Fund als Foto. Nur Ansicht: Regeln, Uhr, Texte und Spielstand bleiben.
   Das Spiel ruft nach dem Zeichnen tfOrt.an({ort, lang, offen, personen, zeig, ende}) auf und nach dem Untersuchen tfOrt.neu().
   tfOrt.nah(bild, x, y) und tfOrt.fotos(liste) liefern Bausteine für das Blatt. Fehlt das Modul, sieht alles aus wie vorher. */
(()=>{'use strict';
if(window.tfOrt)return;
/* Von diesen Gemälden gibt es eine größere Fassung (img/<name>_g.webp) */
const GROSS=['salon','praxis','tatort','tatort_vor','cover','schule_tor','optiker','hotel','villa','garage','lagune','zigarrenladen','zimmer_lepic','valcreuse','bahnhof','laden_clichy','trait_union','cafe','schule','hof_clichy','bank','wohnung_fournier','garderobe','halle7','kueche_villiers'];
const T={
 de:{wei:'Weiter suchen',wisch:'Wisch zur Seite und sieh dich um.',zieh:'Zieh das Bild zur Seite und sieh dich um.',links:n=>n?`Nach links, dort ${n===1?'ist eine Stelle':'sind '+n+' Stellen'} offen`:'Nach links',rechts:n=>n?`Nach rechts, dort ${n===1?'ist eine Stelle':'sind '+n+' Stellen'} offen`:'Nach rechts',
  offen:n=>n===1?'eine Stelle offen':n+' Stellen offen',fertig:'Hier hast du alles gesehen.',alles:'Alles untersucht. Jetzt müssen die Leute reden.',pers:'Zu den Personen',weiter:o=>`Weiter: ${o}`,ein:'Einstecken',lies:'Genauer ansehen'},
 en:{wei:'Keep searching',wisch:'Swipe sideways to look around.',zieh:'Drag the picture sideways to look around.',links:n=>n?`Look left, ${n===1?'one spot':n+' spots'} still open`:'Look left',rechts:n=>n?`Look right, ${n===1?'one spot':n+' spots'} still open`:'Look right',
  offen:n=>n===1?'one spot open':n+' spots open',fertig:'You have seen everything here.',alles:'Nothing left to search. Time to get people talking.',pers:'Go to People',weiter:o=>`Next: ${o}`,ein:'Take with you',lies:'Look closer'},
 it:{wei:'Continua a cercare',wisch:'Scorri di lato per guardarti intorno.',zieh:'Trascina l’immagine di lato per guardarti intorno.',links:n=>n?`A sinistra ${n===1?'resta un punto':'restano '+n+' punti'} da esaminare`:'Guarda a sinistra',rechts:n=>n?`A destra ${n===1?'resta un punto':'restano '+n+' punti'} da esaminare`:'Guarda a destra',
  offen:n=>n===1?'un punto da esaminare':n+' punti da esaminare',fertig:'Qui hai visto tutto.',alles:'Non c’è altro da esaminare. Ora tocca alle persone parlare.',pers:'Vai alle persone',weiter:o=>`Prossimo luogo: ${o}`,ein:'Prendilo con te',lies:'Guarda più da vicino'},
 es:{wei:'Seguir buscando',wisch:'Desliza hacia los lados para mirar a tu alrededor.',zieh:'Arrastra la imagen hacia los lados para mirar a tu alrededor.',links:n=>n?`A la izquierda ${n===1?'queda un punto':'quedan '+n+' puntos'} por examinar`:'Mirar a la izquierda',rechts:n=>n?`A la derecha ${n===1?'queda un punto':'quedan '+n+' puntos'} por examinar`:'Mirar a la derecha',
  offen:n=>n===1?'queda un punto por examinar':'quedan '+n+' puntos por examinar',fertig:'Aquí ya lo has visto todo.',alles:'No queda nada por registrar. Ahora le toca hablar a la gente.',pers:'Ir a Personas',weiter:o=>`Siguiente: ${o}`,ein:'Llevárselo',lies:'Mirar más de cerca'},
 fr:{wei:'Continuer à chercher',wisch:'Glisse pour regarder autour de toi.',zieh:'Fais glisser l’image pour regarder autour de toi.',links:n=>n?`À gauche, il reste ${n===1?'un endroit':n+' endroits'} à examiner`:'Regarder à gauche',rechts:n=>n?`À droite, il reste ${n===1?'un endroit':n+' endroits'} à examiner`:'Regarder à droite',
  offen:n=>n===1?'un endroit à examiner':n+' endroits à examiner',fertig:'Tu as tout vu ici.',alles:'Plus rien à fouiller. Il est temps de faire parler les gens.',pers:'Voir les témoins',weiter:o=>`Ensuite\u202f: ${o}`,ein:'Emporter',lies:'Regarder de plus près'}};
const CSS=`
#p-ort .hs{background:radial-gradient(circle,#0000 50%,#00000052 74%);border:2.5px solid #fff;filter:drop-shadow(0 0 5px #000c)}
#p-ort .hs.done{width:28px;height:28px;margin:-14px 0 0 -14px;border-width:1.5px;border-color:#fff8;background:#0009;filter:none}#p-ort .hs.done::after{color:#fffc;font-size:14px}
#p-ort .hs::before{content:"";position:absolute;inset:-7px;border-radius:50%}
#p-ort .regs .ozl{display:inline-grid;place-items:center;min-width:21px;height:21px;margin:-3px -4px -3px 8px;padding:0 5px;border-radius:99px;background:#96281f;color:#fff;font:700 12.5px/1 Inter,sans-serif}
#p-ort .ofw{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:14px 0 0;padding:13px 16px;background:var(--pap2,#e2d3ae);color:#24170d;border-radius:2px;box-shadow:0 8px 20px #0009;animation:up .35s ease}
#p-ort .ofw p{margin:0;flex:1 1 190px;font:italic 400 17px/1.4 "Playfair Display",Georgia,serif}#p-ort .ofw button{flex:none;min-height:46px;padding:9px 18px;border:0;border-radius:99px;background:#1d1219;color:#f3ebe1;font:600 15.5px/1.2 Inter,sans-serif;max-width:100%}
html.big #p-ort .ofw p{font-size:19px}html.big #p-ort .ofw button{font-size:17px}
@media(min-width:1000px){#p-ort .regs~.ofr .scene{--or:246px}#p-ort .ofr .ofk,#p-ort .ofr .ofh{display:none}#p-ort .ofw{max-width:760px;margin:16px auto 0}#p-ort .hs:hover{border-color:#ffd980}}
@media(max-width:999.98px){
#p-ort .ofr{--oh:clamp(210px,56dvh,520px);position:relative;margin:0 -14px;box-shadow:0 -5px 0 #e6d8bb,0 5px 0 #e6d8bb,0 18px 26px 2px #000b;background:#0b0709}
#p-ort .osc{overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior-x:contain;-webkit-overflow-scrolling:touch}#p-ort .osc::-webkit-scrollbar{display:none}
#case #p-ort .osc .scene{width:max(100%,calc(var(--oh)*1.7778));max-width:none;aspect-ratio:16/9;margin:0;border-radius:0;box-shadow:none}#p-ort .osc .scene>img{width:100%;height:100%;aspect-ratio:auto;-webkit-user-drag:none;user-select:none}
#p-ort .osc.zieht{cursor:grabbing}#p-ort .osc.zieht *{pointer-events:none}
#p-ort .ofr::before,#p-ort .ofr::after{content:"";position:absolute;top:0;bottom:0;width:64px;pointer-events:none;opacity:0;transition:opacity .3s;z-index:3}#p-ort .ofr::before{left:0;background:linear-gradient(90deg,#000b,#0000)}#p-ort .ofr::after{right:0;background:linear-gradient(-90deg,#000b,#0000)}
#p-ort .ofr.li::before,#p-ort .ofr.re::after{opacity:1}
#p-ort .ofk{position:absolute;top:50%;z-index:4;display:flex;align-items:center;justify-content:center;gap:3px;min-width:46px;height:56px;margin-top:-28px;padding:0 6px;border:0;background:none;color:#fff;font:700 15px/1 Inter,sans-serif;opacity:0;pointer-events:none;transition:opacity .25s;filter:drop-shadow(0 1px 3px #000)}
#p-ort .ofk.l{left:0}#p-ort .ofk.r{right:0}#p-ort .ofr.li .ofk.l,#p-ort .ofr.re .ofk.r{opacity:1;pointer-events:auto}#p-ort .ofk svg{width:17px;height:26px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
#p-ort .ofk b{display:grid;place-items:center;min-width:24px;height:24px;padding:0 5px;border-radius:99px;background:#96281f;border:1.5px solid #fff}#p-ort .ofk b:empty{display:none}
#p-ort .ofh{position:absolute;left:50%;top:14px;z-index:5;transform:translateX(-50%);width:max-content;max-width:calc(100% - 28px);padding:10px 16px 10px 12px;display:flex;align-items:center;gap:10px;border-radius:99px;background:#120b10e6;color:#f6eddd;font:600 15px/1.3 Inter,sans-serif;pointer-events:none;transition:opacity .4s}
#p-ort .ofh.u{top:auto;bottom:14px}#p-ort .ofh svg{flex:none;width:30px;height:30px;animation:ofhin 1.9s ease-in-out infinite}@keyframes ofhin{0%,100%{transform:translateX(-7px)}50%{transform:translateX(7px)}}#p-ort .ofh.weg{opacity:0}
}
#sheet .onah{position:relative;overflow:hidden;aspect-ratio:16/9;max-height:min(25dvh,300px);width:calc(100% + 36px);margin:-16px -18px 12px;background:#0b0709}
#sheet .grab+.onah{margin-top:-34px}#sheet .onah>div{position:absolute;left:0;right:0;top:50%;aspect-ratio:16/9;margin-top:-28.125%}#sheet .onah img{display:block;width:100%;height:100%;object-fit:cover;transform:scale(var(--z)) translate(var(--tx),var(--ty));animation:onah 2.4s cubic-bezier(.2,.65,.25,1) both}
@keyframes onah{from{transform:scale(1.12) translate(calc(var(--tx)*.12),calc(var(--ty)*.12));filter:brightness(.7)}}
#sheet .onah::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 62% 74% at 50% 48%,#0000 38%,#0b0709b8 100%);pointer-events:none}
#sheet .ofo{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 16px;margin:16px 0 4px}#sheet .ofo>*{position:relative;flex:0 1 140px;min-width:0;padding:7px 7px 9px;border:0;border-radius:2px;background:#f1e8d3;color:#2a1b10;box-shadow:0 1px 2px #0008,0 12px 22px -6px #000c;transform:rotate(-1.6deg);animation:ofo .5s .5s cubic-bezier(.2,.9,.3,1.15) both;text-align:center}
#sheet .ofo>*:nth-child(2){transform:rotate(1.4deg);animation-delay:.68s}#sheet .ofo>*:nth-child(3){transform:rotate(-.6deg);animation-delay:.86s}@keyframes ofo{from{opacity:0;transform:translateY(22px) rotate(4deg) scale(.94)}}
#sheet .ofo img{display:block;width:100%;aspect-ratio:1;object-fit:cover}#sheet .ofo b{display:block;margin-top:8px;font:400 14.5px/1.25 "Special Elite",monospace;overflow-wrap:break-word;hyphens:manual}
#sheet .ofo.n1>*{flex-basis:158px}#sheet .ofo.n3>*{flex-basis:calc(33% - 12px)}
#sheet .ofs{position:sticky;bottom:-26px;z-index:2;margin:10px -18px -26px;padding:16px 18px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#d3bb8f00,#d3bb8fe6 30%,#d3bb8f)}#sheet .ofs .btn{margin:0}
html.big #sheet .ofo b{font-size:16.5px}
/* Fall 1, Kakaotasse: Unter dem goldenen Knopf steht noch „Nach Fingerabdrücken suchen“, der bleibt frei. */
#sheet .ofs:has(+#rsE){position:static;margin-bottom:0;padding-bottom:0;background:none}
#sheet.ttr .ofs{background:linear-gradient(#120b0d00,#120b0df2 34%,#120b0d)}
@media(min-width:1000px){#sheet .onah{width:calc(100% + 56px);margin:-22px -28px 18px;max-height:min(31dvh,330px)}#sheet .grab+.onah{margin-top:-22px}#sheet .ofo>*,#sheet .ofo.n1>*{flex-basis:164px}#sheet .ofs{bottom:-30px;margin:14px -28px -30px;padding:16px 28px 24px}}
/* Niedriges Fenster (Laptop, quer gehaltenes Handy): Das Blatt liegt aufgeschlagen, links die Stelle, rechts Text, Foto und Knopf. Untereinander verschwände der Fund hinter dem Knopf. */
@media(min-width:1000px) and (max-height:820px),(min-width:600px) and (max-height:700px){
#sheet #shBody:has(>.onah){max-width:min(980px,94vw);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto 1fr auto;column-gap:30px}
#sheet #shBody:has(>.onah)>.grab{display:none}#sheet #shBody:has(>.onah)>*{grid-column:2;min-width:0}
#sheet #shBody:has(>.onah)>.onah{grid-column:1;grid-row:1/span 5;width:auto;max-height:none;aspect-ratio:auto;min-height:min(360px,78dvh);margin:-16px 0 -26px -18px}
#sheet .onah>div{left:50%;right:auto;top:0;height:100%;margin:0;transform:translateX(-50%)}#sheet .onah img{--z:1.5!important;--tx:var(--tq)!important;--ty:var(--tr)!important}
#sheet #shBody:has(>.onah)>.ofo{align-self:center;margin:12px 0 2px}#sheet #shBody:has(>.onah)>.ofs{align-self:end;margin-left:-30px;padding-left:30px}
}
@media(min-width:1000px) and (max-height:820px){#sheet #shBody:has(>.onah)>.onah{margin:-22px 0 -30px -28px}#sheet .ofo.n3>*{flex-basis:calc(33% - 12px)}}
@media(min-width:600px) and (max-height:480px){#sheet #shBody:has(>.onah){grid-template-columns:minmax(0,.5fr) minmax(0,1fr);column-gap:22px}#sheet #shBody:has(>.onah)>.ofs{margin-left:-22px;padding-left:22px}#sheet #shBody:has(>.onah)>.ofo{margin:6px 0 0}#sheet .ofo>*,#sheet .ofo.n1>*,#sheet .ofo.n3>*{flex-basis:104px}#sheet #shBody:has(>.onah)>.ofs{margin-top:4px;padding-top:8px;padding-bottom:12px}}
/* Im begehbaren Raum ist das Blatt schmal und niedrig: Text links, Foto rechts daneben */
@media(max-height:820px){#sheet #shBody:has(>.ttm):has(>.ofo){display:grid;grid-template-columns:minmax(0,1fr) minmax(0,132px);column-gap:14px;align-content:start}#sheet #shBody:has(>.ttm):has(>.ofo)>*{grid-column:1/-1;min-width:0}#sheet #shBody:has(>.ttm):has(>.ofo)>p{grid-column:1}#sheet #shBody:has(>.ttm)>.ofo{grid-column:2;margin:2px 0 6px;align-self:start}#sheet #shBody:has(>.ttm)>.ofo.n1>*{flex:1 1 100%}}
@media(prefers-reduced-motion:reduce){#sheet .onah img,#sheet .ofo>*,#p-ort .ofh svg,#p-ort .ofw{animation:none!important}}
`;
const HAND='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const PF=d=>`<svg viewBox="0 0 17 26" aria-hidden="true"><path d="${d}"/></svg>`,L=PF('M13 4 4 13l9 9'),R=PF('M4 4l9 9-9 9');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),pane=()=>document.getElementById('p-ort'),ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,schmal=()=>innerWidth<1000;
const klemm=(v,a,b)=>v<a?a:v>b?b:v,spart=()=>!!(navigator.connection&&navigator.connection.saveData),merk=k=>{try{return localStorage.getItem(k)}catch(e){return'1'}},setz=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let O=null,stil=0,fahrt=0;const LAGE={},DA={};
const tx=()=>T[O&&O.lang||(document.documentElement.lang||'').slice(0,2)]||T.en;
function css(){if(stil)return;stil=1;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
/* Die größere Fassung kommt nach, das kleine Bild steht sofort da. src bleibt, damit andere Module das Gemälde wiederfinden. */
function gross(img){const n=((img.getAttribute('src')||'').match(/^(.*?)([a-z_0-9]+)\.webp/i)||[]),v=n[1],k=n[2];if(!k||!GROSS.includes(k)||spart())return;const u=v+k+'_g.webp',los=()=>{img.srcset=u+' 2000w, '+img.getAttribute('src')+' 1280w';img.sizes=Math.ceil(img.clientWidth||innerWidth)+'px'};
 if(DA[u])return los();const i=new Image();i.decoding='async';i.onload=()=>{const f=()=>{DA[u]=1;if(img.isConnected)los()};i.decode?i.decode().then(f,f):f()};i.src=u}
const offene=sc=>[...sc.querySelectorAll('.hs:not(.done)')].map(e=>parseFloat(e.style.left)/100*sc.offsetWidth);
/* Pfeile am Rand: Geht es dort weiter, und wie viele Stellen warten? */
function rand(){const p=pane(),f=p&&p.querySelector('.ofr');if(!f||!schmal())return;const o=f.firstElementChild,sc=o.firstElementChild,x=o.scrollLeft,m=o.scrollWidth-o.clientWidth,q=offene(sc),l=q.filter(v=>v<x+34).length,r=q.filter(v=>v>x+o.clientWidth-34).length,t=tx();
 f.classList.toggle('li',x>10);f.classList.toggle('re',x<m-10);for(const[k,n,s]of[['l',l,t.links(l)],['r',r,t.rechts(r)]]){const b=f.querySelector('.ofk.'+k),z=b.querySelector('b'),w=n?String(n):'';if(z.textContent!==w)z.textContent=w;if(b.getAttribute('aria-label')!==s)b.setAttribute('aria-label',s)}
 if(O&&m>0&&!fahrt)LAGE[O.ort]=x/m}
function fahre(o,ziel,ms){cancelAnimationFrame(fahrt);fahrt=0;ziel=klemm(ziel,0,o.scrollWidth-o.clientWidth);if(ruhig()||!ms){o.scrollLeft=ziel;rand();return}const a=o.scrollLeft,t0=performance.now();const s=t=>{if(!o.isConnected){fahrt=0;return}const u=klemm((t-t0)/ms,0,1),e=u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;o.scrollLeft=a+(ziel-a)*e;if(u<1)fahrt=requestAnimationFrame(s);else{fahrt=0;rand()}};fahrt=requestAnimationFrame(s)}
const halt=()=>{if(fahrt){cancelAnimationFrame(fahrt);fahrt=0;rand()}};
function blick(d){const o=pane().querySelector('.osc'),sc=o.firstElementChild,x=o.scrollLeft,w=o.clientWidth,q=offene(sc).sort((a,b)=>a-b),z=d<0?q.filter(v=>v<x+34).pop():q.find(v=>v>x+w-34);hinweisWeg();fahre(o,z!=null?z-w/2:x+d*w*.72,520)}
function hinweisWeg(){const h=pane()&&pane().querySelector('.ofh');if(h&&!h.classList.contains('weg')){setz('tf_ow','1');h.classList.add('weg');setTimeout(()=>h.remove(),450)}}
/* Mit der Maus in einem schmalen Fenster: ziehen statt wischen */
function maus(o){let z=null;o.addEventListener('pointerdown',e=>{halt();if(e.pointerType!=='mouse'||e.button)return;z={x:e.clientX,s:o.scrollLeft,w:0}});
 addEventListener('pointermove',e=>{if(!z)return;if(!o.isConnected){z=null;return}const d=e.clientX-z.x;if(!z.w&&Math.abs(d)>6){z.w=1;o.classList.add('zieht')}if(z.w)o.scrollLeft=z.s-d});
 addEventListener('pointerup',()=>{if(!z)return;const w=z.w;z=null;if(w)setTimeout(()=>o.classList.remove('zieht'),0)});o.addEventListener('dragstart',e=>e.preventDefault())}
/* Der Zettel zur Katze gehört unter das Gemälde, nicht in den wischbaren Streifen */
function zettel(o,f){new MutationObserver(l=>{for(const m of l)for(const n of m.addedNodes)if(n.classList&&n.classList.contains('pfn')){const alt=f.parentNode&&f.parentNode.querySelector(':scope>.pfn');if(alt){alt.remove();n.remove()}else f.after(n)}}).observe(o,{childList:true})}
function zahlen(){const p=pane();if(!p||!O)return;for(const b of p.querySelectorAll('.regs [data-loc]')){const n=O.offen(b.dataset.loc),a=b.querySelector('.ozl');if(!n){if(a)a.remove();continue}const e=a||document.createElement('i');e.className='ozl';e.textContent=n;e.title=tx().offen(n);if(!a)b.append(e)}}
/* Alles gesehen? Dann steht da, wohin es weitergeht. */
function weiter(){const p=pane();if(!p||!O)return;const alt=p.querySelector('.ofw');if(O.ende&&O.ende()||O.offen(O.ort)||!p.querySelector('.hs')){if(alt)alt.remove();return}if(alt)return;const t=tx(),n=[...p.querySelectorAll('.regs [data-loc]')].find(b=>b.dataset.loc!==O.ort&&O.offen(b.dataset.loc)),e=document.createElement('div');e.className='ofw';
 const name=n&&(n.firstChild&&n.firstChild.nodeType===3?n.firstChild.data:n.textContent).trim();e.innerHTML=`<p>${n?t.fertig:t.alles}</p><button type="button">${n?esc(t.weiter(name)):t.pers} ›</button>`;e.querySelector('button').onclick=()=>n&&n.isConnected?n.click():O.personen&&O.personen();const c=p.querySelector('.cap2');c?c.after(e):p.append(e)}
function an(o){O=o;css();const p=pane(),sc=p&&p.querySelector('.scene');if(!sc)return;if(sc.closest('.ofr'))return neu();const img=sc.querySelector('img'),f=document.createElement('div'),z=document.createElement('div'),t=tx();f.className='ofr';z.className='osc';sc.before(f);z.append(sc);f.append(z);
 f.insertAdjacentHTML('beforeend',`<button type="button" class="ofk l">${L}<b></b></button><button type="button" class="ofk r"><b></b>${R}</button>`);f.querySelector('.ofk.l').onclick=()=>blick(-1);f.querySelector('.ofk.r').onclick=()=>blick(1);
 maus(z);zettel(z,f);let raf=0;z.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;rand()})},{passive:true});for(const e of['touchstart','wheel'])z.addEventListener(e,()=>{halt()},{passive:true});
 if(img)gross(img);zahlen();weiter();reiter();
 if(!schmal())return;const m=z.scrollWidth-z.clientWidth;if(m<20){rand();return}
 const alt=LAGE[o.ort];z.scrollLeft=alt!=null?alt*m:ruhig()?m/2:0;rand();
 if(alt==null&&!ruhig())setTimeout(()=>{if(z.isConnected&&!fahrt&&z.scrollLeft<4&&document.getElementById('p-ort').classList.contains('on'))fahre(z,m/2,2300)},450);
 if(!merk('tf_ow')){const h=document.createElement('div');h.className='ofh';h.innerHTML=HAND+`<span>${matchMedia('(hover:hover) and (pointer:fine)').matches?t.zieh:t.wisch}</span>`;const Y=[...sc.querySelectorAll('.hs')].map(e=>parseFloat(e.style.top));if(Y.some(y=>y<27)&&!Y.some(y=>y>74))h.classList.add('u');f.append(h);let s0=z.scrollLeft;const pr=()=>{if(fahrt)s0=z.scrollLeft;else if(Math.abs(z.scrollLeft-s0)>30){hinweisWeg();z.removeEventListener('scroll',pr)}};z.addEventListener('scroll',pr,{passive:true})}}
function reiter(){const r=pane().querySelector('.regs'),b=r&&r.querySelector('button.on');if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-(r.clientWidth-b.offsetWidth)/2}
function neu(){zahlen();weiter();rand();hinweisWeg()}
/* Die Stelle aus der Nähe: Ausschnitt des Gemäldes, die Lampe wandert hin. x und y in Prozent. */
function nah(bild,x,y,z=2.35){css();const r=50/z,cx=klemm(+x,r,100-r),cy=klemm(+y,r,100-r),n=(bild.match(/([a-z_0-9]+)\.webp/i)||[])[1],g=GROSS.includes(n)&&!spart()?bild.replace(/\.webp/,'_g.webp'):bild,i=DA[g]?g:bild;
 if(g!==i){const q=new Image();q.onload=()=>{DA[g]=1;const e=document.querySelector('#sheet .onah img');if(e&&e.getAttribute('src')===bild)e.src=g};q.src=g}
 return`<div class="onah" aria-hidden="true"><div><img src="${esc(i)}" alt="" style="--z:${z};--tx:${(50-cx).toFixed(2)}%;--ty:${(50-cy).toFixed(2)}%;--tq:${(50-klemm(+x,22,78)).toFixed(2)}%;--tr:${(50-klemm(+y,33.4,66.6)).toFixed(2)}%"></div></div>`}
/* Der Fund als Foto. Antippen öffnet das Blatt des Indizes. */
let zeig=null;
/* o.zeig: was beim Antippen eines Fotos geschieht; o.fest: nur ansehen (im begehbaren Raum) */
function fotos(l,o){css();zeig=o&&o.zeig||null;const fest=o&&o.fest;l=(l||[]).filter(e=>e&&e.t);return l.length?`<div class="ofo n${l.length}">${l.map(e=>(fest?'<div>':`<button type="button" data-ofo="${esc(e.k)}" aria-label="${esc(tx().lies+': '+e.t)}">`)+(e.img?`<img src="${esc(e.img)}" alt="">`:'')+`<b>${esc(e.t).replace(/([A-ZÀ-Ý]\.) (?=[A-ZÀ-Ý]\.)/g,'$1\u00a0')}</b>`+(fest?'</div>':'</button>')).join('')}</div>`:''}
const knopf=(t,a='data-close')=>{css();return`<div class="ofs"><button class="btn gold" ${a}>${t||tx().ein}</button></div>`};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#shBody [data-ofo]');const z=zeig||O&&O.zeig;if(b&&z)z(b.dataset.ofo)});
addEventListener('resize',()=>{const p=pane(),z=p&&p.querySelector('.osc');if(z&&O&&schmal()){const m=z.scrollWidth-z.clientWidth,a=LAGE[O.ort];if(a!=null)z.scrollLeft=a*m}rand()});
window.tfOrt={an,neu,nah,fotos,knopf,weiter:()=>knopf(tx().wei),__:{LAGE,T}};
})();
