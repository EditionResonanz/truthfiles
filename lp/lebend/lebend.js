/* Truth Files · Lebende Porträts im Verhör und in der Gegenüberstellung
   Hängt sich an das Porträtbild (img bleibt als Grundlage und Rückfall stehen) und lässt die Figur zu den vorhandenen
   Aufnahmen sprechen. Ändert nichts am Spielstand. Fehlt etwas (kein WebGL, Datei nicht da, altes Gerät), bleibt das Gemälde.
   Die Daten liegen je Fall in fall1/ bis fall6/ (Bilder, Teile, Lautspuren je Sprache).
   Aufruf durch das Spiel:
     tfLebend.an({ort:'chat', img, bild:'lotte', lang:'de', jetzt:()=>({k:'p.lotte.q.1-0', t:1.23, l:true}) | null})
     tfLebend.aus('chat')
     tfLebend.an({ort:'raum:seidel', bild:'seidel', lang, jetzt, breite:576, frei:cv=>…, wach:()=>0|1|2})   im begehbaren Raum: kein img, die Figur zeichnet mit durchsichtigem Grund
       auf eine eigene Leinwand, frei(cv) kommt nach jedem Bild, frei(null) am Ende; wach: 0 nicht zu sehen, 1 steht im Raum, 2 im Gespräch.
       Beginnt dort das Verhör mit derselben Person, spricht diese Figur, nicht das Bild im Verhör.
     tfLebend.live(audio)   gesprochene Live-Antwort: Der Mund folgt dem Klang
     tfLebend.bereit(schluessel)   null, wenn die Figur gleich sprechen kann, sonst ein Versprechen: erst die Geste, dann die Stimme */
import{Figur,hoerer,VERZUG}from'./figur.js';
/* Je Fall ein Ordner; die Namen kommen über alle Fälle nur einmal vor, daraus ergibt sich der Ordner. */
const B=new URL('./',import.meta.url).href,FALL=new Map();
['auguste wenzel hofmann krause lotte emil kraemer seidel minna paul rosa lotte_nervoes lotte_gebrochen',
 'callahan callahan_hand dobbs nora reiss briggs maud prewitt ashby ferris pym prewitt_nervoes prewitt_gebrochen',
 'ames julius kitty olaf keough hollis elliot rex flora whitcomb elliot_nervoes elliot_gebrochen rex_nervoes rex_gebrochen',
 'mathilde lucien castel eugenie bastide fournier lasalle irene odile odile_ohne rosalie fournier_nervoes fournier_gebrochen',
 'argia baruzzi bellei bruna conti ginevra livia nerina professor ruggero ruggero_nervoes ruggero_gebrochen',
 'marsh rourke johanna boone gustav mabel pell vroom vale adele rehm adele_nervoes adele_gebrochen rehm_nervoes rehm_gebrochen'].forEach((x,i)=>x.split(' ').forEach(n=>FALL.set(n,'fall'+(i+1)+'/')));
/* Wer im Gemälde etwas im Mund hat, nimmt es heraus, bevor er antwortet: erst der Film …_geste.mp4, dann spricht das zweite Bild (…_hand).
   Bis zur ersten Frage und in allen Listen bleibt das Gemälde. */
const GESTE={callahan:'callahan_hand'};
const VOR=.05;                       /* Mund ist dem Ton voraus: Messung über alle Zeilen plus ein Bild Verzug bis zum Schirm */
const spur={},O={};let AC=null,LV=null,breite=0;
/* Wer am Gerät „Bewegung reduzieren“ eingestellt hat, sieht Mund und Miene, aber kaum Kopfbewegung */
const ruhig=()=>{try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}};
const kann=(()=>{let k;return()=>{if(k==null){try{const c=document.createElement('canvas'),g=c.getContext('webgl');k=!!g&&g.getParameter(g.MAX_TEXTURE_SIZE)>=2048&&g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT).precision>0;const x=g&&g.getExtension('WEBGL_lose_context');if(x)x.loseContext()}catch(e){k=false}}return k}})();
const spuren=(d,l)=>{const k=d+'spur_'+l+'.json';return spur[k]||(spur[k]=fetch(B+k).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{delete spur[k];return{}}))};
/* Eine Aufnahme kann unter mehreren Namen im Spiel stehen: Dann steht statt der Lautspur der Name der Zeile, die sie hat. */
const zeile=(S,k)=>{const s=S&&S[k];return typeof s==='string'?S[s]:s};
/* Im Raum: Mit dem Verhör endet nur das Gespräch, die Figur bleibt stehen. Verlässt man den Raum, endet beides. */
function los(o,ort){if(o.mo){o.mo.disconnect();o.mo=null}o.jetzt=o.sonst;if(LV&&LV.ort===ort)LV=null;o.tu=0;if(o.f)o.f.still()}
function weg(ort){const o=O[ort];if(!o)return;delete O[ort];if(o.frei){if(ort!==o.ort)return los(o,ort);for(const k in O)if(O[k]===o)delete O[k];o.tot=true;if(o.mo)o.mo.disconnect();if(o.f)o.f.ende();o.frei(null);return}o.tot=true;if(o.mo)o.mo.disconnect();for(const x of[o,o.alt,o.g]){if(!x)continue;if(x.cv)x.cv.remove();if(x.f)x.f.ende()}if(o.g)gfertig(o.g)}
const STIL='position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;pointer-events:none;opacity:0;transition:opacity ';
function leinwand(o,dauer){const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.className='leb';cv.style.cssText=STIL+dauer;cv.addEventListener('webglcontextlost',()=>{if(!o.tot&&o.cv===cv)weg(o.ort)});return cv}
/* ---- Geste ---- */
function gfertig(g){g.fertig=true;for(const f of g.wart.splice(0))f()}
const FILM={},film=u=>FILM[u]||(FILM[u]=fetch(u,{priority:'low'}).then(r=>{if(!r.ok)throw 0;return r.blob()}).catch(e=>{delete FILM[u];throw e}));
async function glade(o,d){const g=o.g;try{const cv=g.cv=leinwand(o,'.18s'),v=document.createElement('video');v.muted=v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  const f=await Figur.lade(cv,B+d,g.name,{breite,kopf:ruhig()?.35:1});if(o.tot){f.ende();return}g.f=f;   /* erst das zweite Bild, dann der Film: bei schwachem Netz zählt das Bild */
  const url=B+d+o.wer+'_geste.mp4';g.film=(ruhig()?Promise.resolve(null):film(url).then(b=>new Promise((k,x)=>{v.oncanplaythrough=()=>k(v);v.onerror=()=>{if(v.src.startsWith('blob:')){v.src=url;v.load()}else x()};v.src=URL.createObjectURL(b);v.load();setTimeout(x,6000)})).catch(()=>null)).then(v=>g.v=v);
  g.da=true;if(g.will)geste(o)}catch(e){if(o.f)o.f.steif=false;gfertig(g)}}
/* Ist der Film noch unterwegs, wartet die Geste kurz auf ihn, dann blendet sie ohne ihn über. */
function geste(o){const g=o.g;if(!g||g.an||g.fertig||!o.f)return;g.will=true;if(!g.da){o.f.steif=true;return}
  if(g.v===undefined){const n=performance.now();if(!g.bis){g.bis=n+600;o.f.steif=true;Promise.race([g.film,new Promise(f=>setTimeout(f,610))]).then(()=>{if(!o.tot)geste(o)});return}if(n<g.bis)return}
  g.an=true;const alt=o.alt={f:o.f,cv:o.cv};alt.f.steif=true;o.f=g.f;o.cv=g.cv;g.f=g.cv=null;alt.cv.insertAdjacentElement('afterend',o.cv);if(alt.f.rede)o.f.rede=alt.f.rede;o.f.ziel=alt.f.ziel;o.f.t0=performance.now()/1000;o.pk=o.bk=null;passe(o,1);
  const v=g.v;if(v&&o.f.film){o.f.film(v,()=>gfertig(g));v.currentTime=0;const p=v.play();if(p&&p.catch)p.catch(()=>{o.f.vt=-1e9})}else setTimeout(()=>gfertig(g),250);
  o.f.bild(null);o.cv.offsetWidth;o.cv.style.transitionDelay='.07s';o.cv.style.opacity=1;setTimeout(()=>{alt.cv.remove();alt.f.ende();if(o.alt===alt)o.alt=null},420)}
/* Vor jeder Aufnahme: Hat die Figur noch etwas im Mund, erst die Geste. Wartet höchstens drei Sekunden, und nur halb so lang, wenn das zweite Bild noch gar nicht da ist. */
function bereit(k){for(const o of Object.values(O)){const g=o.g;if(!g||g.fertig||(o.S&&(zeile(o.S,k+'-0')||{}).f!==o.wer)||(!o.S&&!k.includes('.'+o.wer+'.')))continue;
   if(o.f)geste(o);else g.will=true;return new Promise(f=>{g.wart.push(f);setTimeout(()=>g.an?setTimeout(f,1400):f(),g.da?3000:1600)})}return null}
/* Solange noch etwas im Mund ist (Dateien nicht da), bleibt der Mund zu: lieber ein stilles Gemälde als Reden mit Zigarre. */
const voll=o=>!!o.g&&!(o.g.an&&o.g.fertig);
/* Ist die Figur im Fall schon zu sprechen, kommen ihre Dateien vorab und nacheinander in den Speicher. So ist die Geste auch bei schwachem Netz rechtzeitig da. */
const geholt={};
function vorab(){try{if((navigator.connection&&navigator.connection.saveData)||!kann())return;for(const w in GESTE){if(geholt[w]||!document.querySelector('.per:not(.lock) img[src$="/'+w+'.webp"]'))continue;geholt[w]=1;const d=B+FALL.get(w);
  [w,GESTE[w]].flatMap(n=>['.json','.webp','_teile.webp','_grund.webp'].map(e=>d+n+e)).reduce((p,u)=>p.then(()=>fetch(u,{priority:'low'})).then(r=>r.blob()).catch(()=>{}),Promise.resolve()).then(()=>ruhig()?0:film(d+w+'_geste.mp4')).catch(()=>{})}}catch(e){}}
setTimeout(vorab,4000);addEventListener('click',()=>setTimeout(vorab,700),{passive:true,capture:true});
async function frei(x){const d=FALL.get(x.bild);weg(x.ort);if(!d||!kann())return;const o={...x,wer:x.bild.split('_')[0],sonst:x.jetzt,u:{}},cv=document.createElement('canvas');O[x.ort]=o;cv.addEventListener('webglcontextlost',()=>{if(!o.tot)weg(o.ort)});
  try{const[f,S]=await Promise.all([Figur.lade(cv,B+d,x.bild,{breite:x.breite||576,kopf:ruhig()?.35:1,frei:true,licht:[.5,.4,1,0]}),spuren(d,x.lang)]);if(o.tot){f.ende();return}o.f=f;o.cv=cv;o.S=S;f.bild(null);o.frei(cv);start()}catch(e){if(!o.tot)weg(o.ort)}}
async function an(x){if(x.frei)return frei(x);try{
  x={...x,bild:String(x.bild).replace(/_gefasst$/,'')};   /* „gefasst“ ist das gewöhnliche Porträt */
  const r=Object.values(O).find(o=>o.frei&&o.bild===x.bild);if(r){if(O[x.ort]!==r){weg(x.ort);O[x.ort]=r;const e=x.img.parentElement;r.mo=new MutationObserver(()=>{if(e.classList.contains('hit')&&!r.hit&&r.f){r.hit=1;r.f.zucke();setTimeout(()=>r.hit=0,900)}});r.mo.observe(e,{attributes:true,attributeFilter:['class']})}r.jetzt=x.jetzt;return}
  const alt=O[x.ort];if(alt&&alt.bild===x.bild&&alt.img===x.img){alt.jetzt=x.jetzt;return}
  const d=FALL.get(x.bild);if(!d||!kann())return weg(x.ort);
  const o={...x,wer:x.bild.split('_')[0]};
  if(alt&&alt.wer===o.wer){o.vor=alt;alt.ersetzt=true;delete O[x.ort]}else weg(x.ort);   /* gleiche Figur, anderes Bild: altes stehen lassen, bis das neue da ist */
  O[x.ort]=o;if(GESTE[x.bild])o.g={name:GESTE[x.bild],wart:[]};
  const cv=leinwand(o,'.3s');
  if(!breite)breite=Math.min(900,Math.max(480,Math.round((x.img.clientWidth||400)*Math.min(2.2,devicePixelRatio||1))));
  const[f,S]=await Promise.all([Figur.lade(cv,B+d,x.bild,{breite,kopf:ruhig()?.35:1}),spuren(d,x.lang)]);
  if(o.tot){f.ende();return}
  o.f=f;o.cv=cv;o.S=S;o.u={};
  x.img.insertAdjacentElement('afterend',cv);
  o.mo=new MutationObserver(()=>{if(cv.parentElement&&cv.parentElement.classList.contains('hit')&&!o.hit){o.hit=1;o.f.zucke();setTimeout(()=>o.hit=0,900)}});o.mo.observe(cv.parentElement,{attributes:true,attributeFilter:['class']});
  passe(o,1);f.bild(null);cv.offsetWidth;cv.style.opacity=1;if(o.vor){const v=o.vor;o.vor=null;setTimeout(()=>{v.tot=true;if(v.mo)v.mo.disconnect();if(v.cv)v.cv.remove();if(v.f)v.f.ende()},350)}
  if(o.g)glade(o,d);start()}catch(e){const o=O[x.ort];if(o&&o.bild===x.bild&&!o.f)weg(x.ort)}}
/* Ausschnitt vom Bild übernehmen und nur den sichtbaren Streifen zeichnen */
function passe(o,neu){const I=o.img,b=I.offsetLeft+'px,'+I.offsetTop+'px,'+I.offsetWidth+'px,'+I.offsetHeight+'px';if(b!==o.bk&&I.offsetWidth){o.bk=b;[o.cv.style.left,o.cv.style.top,o.cv.style.width,o.cv.style.height]=b.split(',')}   /* liegt immer genau auf dem Bild, auch wenn es kleiner ist als sein Rahmen */
  const c=getComputedStyle(I).objectPosition,w=o.cv.clientWidth,h=o.cv.clientHeight,k=c+w+'x'+h;if(k===o.pk&&!neu)return;o.pk=k;o.cv.style.objectPosition=c;if(!w||!h)return;
  const H=w*4/3;if(H<=h+1){o.f.sicht=null;return}const q=c.split(' ')[1]||'50%',y=q.endsWith('%')?(H-h)*parseFloat(q)/100:-parseFloat(q);o.f.sicht=[y/H-.01,(y+h)/H+.01]}
/* Uhr der Aufnahme glätten: currentTime springt auf manchen Geräten in Stufen */
function uhr(o,z,n){const u=o.u;if(u.k!==z.k||!z.l){u.k=z.k;u.t=z.t;u.n=n;return z.t}
  const e=u.t+(n-u.n)*(z.r||1);u.t=Math.abs(e-z.t)>.09?z.t:e+(z.t-e)*.08;u.n=n;return u.t}
const schwach=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<=4;let sprach=0;
let laeuft=0,zuletzt=0,lang=0,bn=0,takt=0,spricht=0,flott=1,fn=0,fl=0;
function start(){if(!laeuft){laeuft=requestAnimationFrame(bild);zuletzt=0}}
function bild(ms){laeuft=0;const L=[...new Set(Object.values(O))].filter(o=>o.f);if(!L.length&&!Object.keys(O).length)return;laeuft=requestAnimationFrame(bild);
  if(document.hidden||(window.tfSzene&&tfSzene.laeuft&&tfSzene.laeuft()))return;
  /* Beim Sprechen bis 60 Bilder je Sekunde, wenn das Gerät mitkommt, sonst höchstens rund 40; ist es zu langsam, wird das Bild kleiner gerechnet */
  const eil=spricht&&flott;if(spricht)sprach=ms;const ruht=(schwach||!flott)&&ms-sprach>1500;if(ms-takt<(eil?15:ruht?37:22))return;const d=ms-takt;takt=ms;spricht=0;
  if(eil&&d<400){fn++;fl+=d;if(fn>=45){if(fl/fn>21)flott=0;fn=fl=0}}
  if(zuletzt&&d<400&&!ruht){bn++;lang+=d;if(bn>=60){if(lang/bn>45&&breite>480){breite=480;for(const o of L){if(o.frei)continue;o.f.groesse(480);if(o.g&&o.g.f)o.g.f.groesse(480)}}bn=lang=0}}zuletzt=ms;
  const n=ms/1000;for(const o of L){let w=2;if(o.frei){if(!(w=o.wach?o.wach():1))continue}else{if(!o.cv.isConnected||!o.cv.clientWidth)continue;passe(o)}let t=null;
    if(LV&&O[LV.ort]===o&&!voll(o)){if(LV.a.paused||LV.a.ended){if(LV.lief){LV.lief=0;o.f.still()}}else{if(!LV.lief){LV.lief=1;o.tu=0;o.f.spiele({dauer:1e9});o.f.haltung({mi:LV.mi})}o.f.live=LV.h.lies(n);t=1}}
    if(t==null){let z=null;try{z=o.jetzt()}catch(e){}const s=z&&zeile(o.S,z.k);
      if(s&&s.f===o.wer&&!voll(o)){if(o.rk!==z.k||(z.t<.3&&o.rt>1)){o.rk=z.k;o.tu=0;o.f.spiele({dauer:s.d,spur:s.s,regie:(s.r||[]).map(r=>[r[0]/s.d,r[1]]),b:s.b,mund:s.m,haupt:s.h})}t=uhr(o,z,n)+VOR;o.rt=z.t;o.aus=0;if(!z.l)t=null}
      else if(o.tu&&performance.now()>o.tu){o.tu=0;o.f.still()}
      else if(o.rk){if(!o.aus)o.aus=n;if(n-o.aus>.7){o.rk=null;o.f.still()}}}
    if(t!=null)spricht=1;if(o.frei){/* zuhören: rund 30 Bilder je Sekunde, von weitem 20 */if(t==null&&ms-(o.tz||0)<(w>1?schwach?44:27:schwach?60:44))continue;o.tz=ms;o.f.bild(t);o.frei(o.cv);continue}if(o.alt)o.alt.f.bild(null);o.f.bild(t)}}
/* Live-Antwort: Klang mitlesen. Der Ton läuft dabei unverändert weiter; klappt es nicht, bleibt alles beim Alten. */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
/* iPhone und iPad: Läuft Ton durch WebAudio, verstummt er beim Stummschalter. Dort bleibt der Ton unangetastet, und der Mund spricht im Silbentakt mit. */
function takt4(){let z={o:0,w:0,e:.5,s:0},ziel=[0,0],bis=0,i=0,vor=null;return{lies(n){const dt=vor==null?.02:Math.min(.2,n-vor);vor=n;
  if(n>bis){i++;const zu=i%2,p=i>18&&zu&&Math.random()<.25;if(p)i=0;ziel=zu?[p?-.02:.06,ziel[1]*.5]:[.3+Math.random()*.45,Math.random()*1.5-.75];bis=n+(p?.38:zu?.07+Math.random()*.05:.09+Math.random()*.1)}
  const f=1-Math.pow(.62,dt*60);z={o:z.o+(ziel[0]-z.o)*f,w:z.w+(ziel[1]-z.w)*f*.7,e:.5,s:1};return z}}}
/* Lautstärke der Live-Stimme: Die Stimmen kommen sehr verschieden laut an (gemessen 23.12.2026: -33 bis -18 LUFS). Gemessen wird vor der Verzögerung mit
   Ohrgewichtung (wie LUFS), Pausen zählen nicht; der Regler führt auf -18,5 wie die festen Aufnahmen, höchstens +18 und -6 dB. Der Begrenzer fängt Spitzen ab.
   Der Lautstärkeregler des Spiels wirkt schon in der Quelle, deshalb wandert das Ziel mit ihm mit. Klappt etwas nicht, spielt der Ton wie bisher. */
function laut(a,s,d){let g,b;try{const C=AC,p=C.createBiquadFilter(),k=C.createBiquadFilter(),m=C.createAnalyser(),n=C.createGain();g=C.createGain();b=C.createDynamicsCompressor();
  p.type='highshelf';p.frequency.value=1500;p.gain.value=4;k.type='highpass';k.frequency.value=38;k.Q.value=.5;m.fftSize=2048;
  b.threshold.value=-4;b.knee.value=0;b.ratio.value=20;b.attack.value=.002;b.release.value=.12;n.gain.value=.79;
  s.connect(p);p.connect(k);k.connect(m);d.connect(g);g.connect(b);b.connect(n);n.connect(C.destination);
  const x=new Float32Array(2048);let W=[];g.gain.value=1;
  const u=setInterval(()=>{if(a.ended||a.tfAus){clearInterval(u);return}if(a.paused)return;m.getFloatTimeDomainData(x);let e=0;for(let i=0;i<2048;i++)e+=x[i]*x[i];e/=2048;const v=Math.max(.05,a.volume||0);e/=v*v;
    if(e<3e-6)return;W.push(e);const M=W.reduce((q,y)=>q+y,0)/W.length,o=W.filter(y=>y>M*.1),L=-.7+10*Math.log10(o.reduce((q,y)=>q+y,0)/o.length);
    const z=10**(Math.max(-6,Math.min(18,-18.5-L))/20);g.gain.setTargetAtTime(z,C.currentTime,W.length<12?.05:.5)},40)}
  catch(e){try{d.disconnect()}catch(_){}d.connect(AC.destination)}}
async function live(a){try{if(!a||a.tfLeb||!O.chat)return;const mi=['ernst','ruhe','grueb'][Math.random()*3|0];if(IOS){a.tfLeb=1;LV={a,h:takt4(),ort:'chat',mi};return}if(a.crossOrigin!=='anonymous')return;AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')await Promise.race([AC.resume(),new Promise(r=>setTimeout(r,400))]);if(AC.state!=='running')return;
  a.tfLeb=1;const s=AC.createMediaElementSource(a),h=hoerer(AC),d=AC.createDelay(.5);d.delayTime.value=VERZUG;s.connect(d);laut(a,s,d);s.connect(h.a);a.addEventListener('play',()=>{if(AC.state!=='running')AC.resume().catch(()=>{})});LV={a,h,ort:'chat',mi}}catch(e){}}
/* Zuhören und Überlegen: kleine Reaktionen zwischen Frage und Antwort. Für alle Figuren gleich, damit sie nichts verraten. */
function tu(ort,was){const o=O[ort];if(!o||!o.f)return;const s=Math.random()<.5?1:-1;if(was==='ruhe'){if(o.tu){o.tu=0;if(!o.rk&&!(LV&&LV.lief))o.f.still()}return}
  if(was==='denkt')geste(o);o.f.rede=null;o.rk=null;o.tu=performance.now()+(was==='denkt'?9000:2600);o.f.haltung(was==='denkt'?{mi:'grueb',g:.75*s,y:.2*s,n:.12}:{mi:'ernst',gu:.9,n:.4,g:.2*s})}
/* Bedenkzeit bis zur Antwort: mindestens so lang wie die Geste, damit der Text nicht vor ihr da ist */
const warte=(ort,ms)=>{const g=O[ort]&&O[ort].g;return g&&!g.fertig?Math.max(ms,1050):ms};
window.tfLebend={an,aus:weg,live,tu,bereit,warte,vorladen:(l,fall)=>spuren('fall'+(fall||1)+'/',l),stand:()=>Object.fromEntries(Object.entries(O).map(([k,o])=>[k,{bild:o.g&&o.g.an?o.g.name:o.bild,geste:o.g?o.g.fertig?'fertig':o.g.an?'läuft':o.g.da&&o.g.v!==undefined?'bereit':'lädt':null,da:!!o.f,rede:o.rk||null,t:o.u&&o.u.t,mund:o.f?o.f.zuletzt:null,miene:o.f&&o.f.rede?o.f.ci:null}]))};
try{dispatchEvent(new Event('tflebend'))}catch(e){}
