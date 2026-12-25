/* Truth Files · Faden
   Die Pinnwand zum Anfassen: den Faden mit Finger oder Maus von Nadel zu Nadel ziehen, Bilder umhängen.
   Ob eine Schnur hält, entscheidet weiter allein das Spiel (pinLink). Hier liegen nur Bewegung, Klang und Licht;
   fehlt diese Datei, läuft die Pinnwand wie vorher über Antippen. */
(()=>{'use strict';
const NS='http://www.w3.org/2000/svg',N=15,DT=1/120;
const T={
 de:{zieh:a=>`Schnur von <b>${a}</b>: Zieh sie zum Gegenstück.`,los:(a,b)=>`<b>${a}</b> – <b>${b}</b>: Loslassen verbindet.`,tipp:'Zieh hier den Faden',um:'Zieh das Bild auf einen anderen Platz.',umlos:'Loslassen hängt das Bild hier auf.',mehr:'Du kannst den Faden auch von Nadel zu Nadel ziehen und Bilder durch Festhalten umhängen.'},
 en:{zieh:a=>`String from <b>${a}</b>: pull it to the other end.`,los:(a,b)=>`<b>${a}</b> – <b>${b}</b>: let go to connect.`,tipp:'Pull the string from here',um:'Drag the picture to another space.',umlos:'Let go to pin the picture here.',mehr:'You can also pull the string from pin to pin, and hold a picture to move it.'},
 fr:{zieh:a=>`Fil depuis <b>${a}</b>\u202f: tire-le jusqu’à l’autre élément.`,los:(a,b)=>`<b>${a}</b> – <b>${b}</b>\u202f: relâche pour relier.`,tipp:'Tire le fil d’ici',um:'Fais glisser la photo vers une autre place.',umlos:'Relâche pour épingler la photo ici.',mehr:'Tu peux aussi tirer le fil d’une punaise à l’autre, et maintenir une photo pour la déplacer.'},
 it:{zieh:a=>`Filo da <b>${a}</b>: tiralo fino all’altro capo.`,los:(a,b)=>`<b>${a}</b> – <b>${b}</b>: rilascia per collegare.`,tipp:'Tira il filo da qui',um:'Trascina la foto in un altro posto.',umlos:'Rilascia per appuntare qui la foto.',mehr:'Puoi anche tirare il filo da una puntina all’altra e tenere premuta una foto per spostarla.'},
 es:{zieh:a=>`Hilo desde <b>${a}</b>: llévalo hasta su pareja.`,los:(a,b)=>`<b>${a}</b> – <b>${b}</b>: suelta para conectar.`,tipp:'Tira del hilo desde aquí',um:'Arrastra la foto a otro sitio.',umlos:'Suelta para colgar la foto aquí.',mehr:'También puedes tirar del hilo de chincheta a chincheta, y mantener pulsada una foto para cambiarla de sitio.'}};
const CSS=`.fdn{position:absolute;z-index:8;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;pointer-events:auto;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent}
.fdn::before{content:"";position:absolute;inset:7px;border-radius:50%;background:radial-gradient(#ffd98a99,#ffc25a33 45%,#0000 70%);opacity:0;transition:opacity .15s}
@media(hover:hover){.fdn:hover::before{opacity:1}}.fdn.an::before{opacity:1}
.fdsv{position:absolute;left:0;top:0;z-index:6;pointer-events:none;overflow:visible}
.fdsv .fs1{fill:none;stroke:#000;stroke-opacity:.13;stroke-width:7;stroke-linecap:round}.fdsv .fs2{fill:none;stroke:#000;stroke-opacity:.34;stroke-width:3;stroke-linecap:round}
.pwk.zieht,.pwk.zieht *{cursor:grabbing!important}.pwk.zieht .pwc:hover{--s:1}
.pwk{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.pwk img{-webkit-user-drag:none}
.pwc.fdz,.pwc.fdz:hover{--s:1.06!important;z-index:3;box-shadow:0 0 0 2px #e9b949,3px 14px 22px #000c}
.pwc.fdg,.pwc.fdg:hover{--s:1.07!important;z-index:7;box-shadow:0 2px 2px #0005,9px 24px 30px #000b;transition:none;pointer-events:none}
.pwl{width:max-content}.pwe.fdp{border-color:#ffe2a8;background:#ffd98a2b;color:#fff}.pwc.fdp{box-shadow:0 0 0 2px #ffe2a8,3px 9px 14px #000a}
.pwsel.fdst{pointer-events:none;animation:fdein .16s ease-out}.pwsel.fdst.ob{bottom:auto;top:var(--fdo,130px);animation-name:fdein2}.pwsel.fdst.k span{min-height:2.72em}@keyframes fdein{from{opacity:0}}@keyframes fdein2{from{opacity:0}}.pwsel.weg{visibility:hidden}
.fdt{position:absolute;z-index:8;pointer-events:auto;touch-action:none;cursor:grab;-webkit-tap-highlight-color:transparent;white-space:nowrap;background:#f6f0e2;color:#7c0f15;font:700 11px/1.2 Inter,sans-serif;padding:4px 8px;border-radius:1px;box-shadow:0 2px 5px #000a;border-left:3px solid #c4141d;animation:fdt 1.5s .5s 3 ease-in-out backwards}
html.big .fdt{font-size:13px}@media(min-width:1000px){.fdt{font-size:12.5px}}
@keyframes fdt{0%,100%{transform:none}50%{transform:translateX(var(--w,5px))}}
@media(prefers-reduced-motion:reduce){.fdt{animation:none}}`;
let o=null,K=null,ov=null,probe=null,raf=0,uhr=0,rest=0,zug=null,um=null,flug=null,erw=null,wurf=null,sperr=0,alt=null,lehre=false;
try{lehre=localStorage.getItem('tf_fd')==='1'}catch(e){}
const ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const rk=(...m)=>{try{navigator.vibrate&&navigator.vibrate(m.length>1?m:m[0])}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const t=()=>T[o&&o.lang]||T.de,f1=n=>n.toFixed(1),klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
const gelernt=()=>{if(!lehre){lehre=true;try{localStorage.setItem('tf_fd','1')}catch(e){}}const x=K&&K.querySelector('.fdt');x&&x.remove();probe&&probe.weg();probe=null};

/* ---------- Klang: ein kurzer Zupfer (Karplus-Strong), ein Klick, ein dumpfes Schnalzen ---------- */
function kl(art,x){const g=o&&o.ton?o.ton().f:0,ac=o&&o.ac&&o.ac();if(!(g>0)||!ac||ac.state!=='running')return;
  try{const j=ac.currentTime,sr=ac.sampleRate,v=ac.createGain();v.connect(ac.destination);
    if(art==='zupf'){const f=klemm(46000/(x||200),130,430),d=.5,n=Math.floor(sr*d),b=ac.createBuffer(1,n,sr),y=b.getChannelData(0),P=Math.max(2,Math.round(sr/f));let l=0;
      for(let i=0;i<P;i++){l+=.38*(Math.random()*2-1-l);y[i]=l}for(let i=P;i<n;i++)y[i]=.4935*(y[i-P]+y[i-P+1>=0?i-P+1:0]);
      const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=b;q.type='lowpass';q.frequency.value=1700;v.gain.setValueAtTime(.34*g,j);v.gain.exponentialRampToValueAtTime(.001,j+d);s.connect(q).connect(v);s.start(j);return}
    const d=art==='klick'?.028:.11,n=Math.floor(sr*d),b=ac.createBuffer(1,n,sr),y=b.getChannelData(0);for(let i=0;i<n;i++)y[i]=(Math.random()*2-1)*Math.pow(1-i/n,art==='klick'?5:2.2);
    const s=ac.createBufferSource(),q=ac.createBiquadFilter();s.buffer=b;q.type='bandpass';q.Q.value=art==='klick'?1.6:.8;q.frequency.setValueAtTime(art==='klick'?1900:900,j);if(art!=='klick')q.frequency.exponentialRampToValueAtTime(260,j+d);v.gain.value=(art==='klick'?.13:art==='riss'?.3:.09)*g;s.connect(q).connect(v);s.start(j)}catch(e){}}

/* ---------- Seil: Punkte mit Trägheit, Schwerkraft und fester Länge ---------- */
const halt=p=>{const L=o.hr*2.05;return [p[0]-.12*L,p[1]-.276*L]}; // dort liegt die Schnur um den Nadelschaft, wie in pinSvg
function seil(a,b,durch){const p=[];for(let i=0;i<N;i++){const u=i/(N-1),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u+4*durch*u*(1-u);p.push([x,y,x,y])}return{p,L:Math.hypot(b[0]-a[0],b[1]-a[1])*1.04+durch,A:a,B:b}}
function schritt(s){const g=2500*DT*DT;for(const q of s.p){const vx=(q[0]-q[2])*.986,vy=(q[1]-q[3])*.986;q[2]=q[0];q[3]=q[1];q[0]+=vx;q[1]+=vy+g}
  const l=s.L/(N-1),e=N-1;for(let k=0;k<14;k++){if(s.A){s.p[0][0]=s.A[0];s.p[0][1]=s.A[1]}if(s.B){s.p[e][0]=s.B[0];s.p[e][1]=s.B[1]}
    for(let i=0;i<e;i++){const a=s.p[i],b=s.p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1e-4,z=(d-l)/d,fa=s.A&&i===0?0:s.B&&i+1===e?1:.5;a[0]+=dx*z*fa;a[1]+=dy*z*fa;b[0]-=dx*z*(1-fa);b[1]-=dy*z*(1-fa)}}}
const weg=p=>{let d=`M${f1(p[0][0])},${f1(p[0][1])}`;for(let i=1;i<p.length-1;i++){const m=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];d+=` Q${f1(p[i][0])},${f1(p[i][1])} ${f1(m[0])},${f1(m[1])}`}return d};
const bogen=(a,b,s,quer=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return `M${f1(a[0])},${f1(a[1])} Q${f1((a[0]+b[0])/2-dy/l*2*quer)},${f1((a[1]+b[1])/2+2*s+dx/l*2*quer)} ${f1(b[0])},${f1(b[1])}`};
const ruheS=l=>Math.min(8,1+l*.01); // derselbe Durchhang wie in pinSvg

/* ---------- Zeichenfläche über den Bildern ---------- */
const el=(n,k,z)=>{const e=document.createElementNS(NS,n);if(k)e.setAttribute('class',k);z&&z.appendChild(e);return e};
function flaeche(){if(!ov){ov=el('svg','fdsv');ov.setAttribute('aria-hidden','true')}const s=K.querySelector('.pwsv');if(s)for(const a of ['width','height','viewBox'])ov.setAttribute(a,s.getAttribute(a));if(ov.parentNode!==K)K.appendChild(ov);return ov}
function strang(){const g=el('g','',flaeche()),a=[el('path','fs1',g),el('path','fs2',g),el('path','pwr',g),el('path','pwy',g)];a[0].setAttribute('transform','translate(3 7)');a[1].setAttribute('transform','translate(2 4.5)');return{g,setz(d){for(const x of a)x.setAttribute('d',d)},weg(){g.remove()}}}
function lauf(z){raf=0;const dt=Math.min(.05,(z-(uhr||z))/1000);uhr=z;
  if(zug)zugBild(z);if(um)umBild(z);if(flug)flug(z,dt);
  if(zug||um||flug)raf=requestAnimationFrame(lauf);else{uhr=0;rest=0}}
const an=()=>{if(!raf){uhr=0;raf=requestAnimationFrame(lauf)}};
const takt=(s,dt)=>{rest+=dt;while(rest>=DT){schritt(s);rest-=DT}};
const lage=(x,y)=>{const r=K.getBoundingClientRect();return[x-r.left-K.clientLeft,y-r.top-K.clientTop]};
// Am oberen und unteren Rand rollt die Ansicht mit
const kopf=()=>{const c=document.querySelector('#case .chead');return c?Math.max(0,c.getBoundingClientRect().bottom):0};
function rollen(q){const y=q.cy,h=innerHeight,o1=kopf(),z=h<700?42:54,u1=h-(h<700?58:78);q.y0??=y;if(y>o1+z+6||y<q.y0-18)q.ro=1;if(y<u1-6||y>q.y0+18)q.ru=1;const u=y<o1+z&&q.ro?(y-o1-z)/z:y>u1&&q.ru?(y-u1)/(h-u1):0;if(u)scrollBy(0,klemm(u,-1,1)*13)}

/* ---------- Ein Faden wird gezogen ---------- */
const karten=()=>[...K.querySelectorAll('.pwc[data-pc]')].map(e=>({e,id:e.dataset.pc,x:parseFloat(e.style.left),y:parseFloat(e.style.top),w:parseFloat(e.style.width),h:parseFloat(e.style.height)}));
function ziel(x,y,von){let b=null,bd=1e9;for(const k of zug.k){if(k.id===von)continue;const r=zug.z===k.id?16:4,n=o.pt[k.id];if(!n)continue;const nah=Math.hypot(x-n[0],y-n[1]+8);if((x>k.x-r&&x<k.x+k.w+r&&y>k.y-22-r&&y<k.y+k.h+r)||nah<30){const d=nah<30?nah-1000:Math.hypot(x-k.x-k.w/2,y-k.y-k.h/2);if(d<bd){bd=d;b=k}}}return b}
function leiste(h,kost){let s=o.p.querySelector('.fdst');if(!h){s&&s.remove();const a=o.p.querySelector('.pwsel.weg');a&&a.classList.remove('weg');return}
  if(!s){const a=o.p.querySelector('.pwsel');a&&a.classList.add('weg');s=document.createElement('div');s.className='pwsel fdst';s.setAttribute('role','status');o.p.appendChild(s)}
  s.classList.toggle('k',!!kost);const v=`<span>${h}${kost?`<small class="pwko">${o.kost()}</small>`:''}</span>`;if(s.dataset.v!==v){s.dataset.v=v;s.innerHTML=v}}
// Sie liegt immer dort, wo der Finger gerade nicht ist
function weichen(y){const s=o.p.querySelector('.fdst');if(!s)return;const ob=s.classList.contains('ob');if(!ob&&y>innerHeight*.56){s.style.setProperty('--fdo',Math.round(kopf()+8)+'px');s.classList.add('ob')}else if(ob&&y<innerHeight*.42)s.classList.remove('ob')}
function zugAn(id,e){const a=halt(o.pt[id]),m=lage(e.clientX,e.clientY);if(flug)flugAus();zug={id,cx:e.clientX,cy:e.clientY,a,s:seil(a,m,14),st:strang(),k:karten(),z:null,seit:0,fest:false,v:[[e.clientX,e.clientY,e.timeStamp]],ende:m};
  K.classList.add('zieht');gelernt();rk(7);kl('los');leiste(t().zieh(esc(o.name(id))),1);an()}
function zugBild(z){const q=zug,dt=Math.min(.05,q.t?(z-q.t)/1000:.016);q.t=z;rollen(q);weichen(q.cy);const m=lage(q.cx,q.cy),b=ziel(m[0],m[1],q.id);
  if((b&&b.id)!==q.z){q.fest&&q.e&&q.e.classList.remove('fdz');q.z=b?b.id:null;q.e=b?b.e:null;q.seit=z;q.fest=false;leiste(t().zieh(esc(o.name(q.id))),1)}
  if(q.z&&!q.fest&&z-q.seit>90){q.fest=true;q.e.classList.add('fdz');rk(9);kl('klick');leiste(t().los(esc(o.name(q.id)),esc(o.name(q.z))),1)}
  // Das Ende folgt dem Finger und springt an die Nadel, sobald ein Bild gefasst ist
  const w=q.fest?halt(o.pt[q.z]):m,zz=1-Math.pow(q.fest?1e-7:1e-14,dt);q.ende=[q.ende[0]+(w[0]-q.ende[0])*zz,q.ende[1]+(w[1]-q.ende[1])*zz];
  q.s.B=q.ende;q.s.A=q.a;const d=Math.hypot(q.ende[0]-q.a[0],q.ende[1]-q.a[1]),L=d*(q.fest?1.012:1.05)+(q.fest?2:12);q.s.L+=(L-q.s.L)*Math.min(1,dt*22);if(q.s.L<d)q.s.L=d;
  if(ruhig())q.st.setz(bogen(q.a,q.ende,ruheS(d)));else{takt(q.s,dt);q.st.setz(weg(q.s.p))}}
function zugAus(e,ab){const q=zug;if(!q)return;zug=null;K.classList.remove('zieht');q.e&&q.e.classList.remove('fdz');leiste();sperr=performance.now()+350;
  // Tempo kurz vor dem Loslassen in Pixel je Millisekunde; zu wenig Bewegungen aufgezeichnet heißt: gewischt, nicht gezogen
  const v=q.v,l=v[v.length-1],f=v.filter(x=>l[2]-x[2]>=24).pop(),tempo=f?Math.hypot(l[0]-f[0],l[1]-f[1])/(l[2]-f[2]):9;
  const u=ab?null:document.elementFromPoint(e.clientX,e.clientY),frei=!ab&&u&&o.p.contains(u);
  if(frei&&q.z&&(q.fest||tempo<.7)&&o.pt[q.z]){spannen(q.id,q.z,q.st,klemm(q.s.p[N>>1][1]-(q.a[1]+q.ende[1])/2,0,46),o.link);return}
  fallen(q.s,q.st,null)}

/* ---------- Der Faden spannt sich, zittert kurz, dann entscheidet das Spiel ---------- */
function flugAus(){const f=flug;flug=null;f&&f.aus&&f.aus()}
function spannen(a,b,st,durch,link){const A=halt(o.pt[a]),B=halt(o.pt[b]),l=Math.hypot(B[0]-A[0],B[1]-A[1]),R=ruheS(l);let t0=0,ton=false,fertig=false;
  const schluss=()=>{if(fertig)return;fertig=true;flug=null;erw={a,b,st};link(a,b);if(erw){erw=null;st.weg()}};
  if(o.l.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a))||ruhig()){st.weg();link(a,b);return}
  K.classList.add('fest');
  flug=z=>{t0=t0||z;const u=z-t0;if(u<130){const k=u/130;st.setz(bogen(A,B,durch+(0-durch)*k*k*k))}
    else{if(!ton){ton=true;rk(12);kl('zupf',l)}const k=(u-130)/1000;st.setz(bogen(A,B,R*(1-Math.exp(-k*9)),Math.min(6,2+l*.012)*Math.exp(-k*6.5)*Math.sin(k*2*Math.PI*11)))}
    if(u>560)schluss()};
  flug.aus=schluss;an()}
// Antippen statt ziehen: Der Faden läuft von selbst hinüber
function hinueber(a,b,link){if(!o||!K||!K.isConnected||!o.pt[a]||!o.pt[b]||ruhig()||o.l.some(([x,y])=>(x===a&&y===b)||(x===b&&y===a)))return link(a,b);
  if(flug)flugAus();gelernt();const A=halt(o.pt[a]),B=halt(o.pt[b]),st=strang(),l=Math.hypot(B[0]-A[0],B[1]-A[1]);let t0=0;sperr=performance.now()+1e4;kl('los');
  const weiter=()=>{flug=null;sperr=performance.now()+650;spannen(a,b,st,Math.min(30,l*.1),link)};
  flug=z=>{t0=t0||z;const k=Math.min(1,(z-t0)/klemm(l*.55,130,260)),e=1-(1-k)*(1-k),p=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e];st.setz(bogen(A,p,Math.min(30,l*.1)*e));if(k>=1)weiter()};flug.aus=()=>{st.weg();sperr=0;link(a,b)};an()}
// Richtig: Die Schnur hängt schon, wie das Spiel sie zeichnet; sie schwingt aus, dann erscheint das Schild
function haelt(q){q.st.weg();const n=o.links.length-1,x=o.links[n];if(!x)return;const p=['.pws','.pwr','.pwy'].map(k=>K.querySelectorAll('.pwsv '+k)[n]),A=halt(x[0]),B=halt(x[1]),l=Math.hypot(B[0]-A[0],B[1]-A[1]),R=ruheS(l),d=p[1]&&p[1].getAttribute('d');
  const s=x[2]&&[...K.querySelectorAll('.pwl')].pop();if(s&&s.animate)try{s.animate([{opacity:0,scale:'1.5'},{opacity:1,scale:'.95',offset:.7},{opacity:1,scale:'1'}],{duration:300,delay:90,easing:'ease-out',fill:'backwards'})}catch(e){}
  rk(16);let t0=0;flug=z=>{t0=t0||z;const k=(z-t0)/1000;if(k>.55)return flugAus();const g=bogen(A,B,R,Math.min(4,1.5+l*.008)*Math.exp(-k*8)*Math.sin(k*2*Math.PI*11));for(const y of p)y&&y.setAttribute('d',g)};
  flug.aus=()=>{for(const y of p)y&&d&&y.setAttribute('d',d)};an()}
// Falsch: Das Ende springt von der Nadel, die Schnur schnellt zurück und fällt vom Brett
function reisst(q){const A=halt(o.pt[q.a]||[0,0]),B=halt(o.pt[q.b]||[0,0]),l=Math.hypot(B[0]-A[0],B[1]-A[1])||1,s=seil(A,B,1);s.L=l*.96;s.B=null;const v=Math.min(9,3+l*.014);
  s.p.forEach((p,i)=>{const u=i/(N-1);p[2]=p[0]+(B[0]-A[0])/l*v*u;p[3]=p[1]+(B[1]-A[1])/l*v*u+2.2*u});flaeche().appendChild(q.st.g);kl('riss');rk(28,40,28);fallen(s,q.st,s.p)}
function fallen(s,st){if(ruhig()||!K){st.weg();return}if(flug)flugAus();s.B=null;let u=0;flug=(z,dt)=>{u+=dt;if(u>.34&&s.A){s.A=null;s.L*=.98}takt(s,dt);st.setz(weg(s.p));st.g.style.opacity=u<.5?1:Math.max(0,1-(u-.5)/.45);if(u>.95)flugAus()};flug.aus=()=>st.weg();an()}

/* ---------- Ein Bild umhängen: Schnüre und Nadel gehen mit ---------- */
function umAn(w){const i=o.s.indexOf(w.id),e=K.querySelector(`.pwc[data-pc="${CSS_(w.id)}"]`);if(i<0||!e)return;if(flug)flugAus();gelernt();
  const n=o.pt[w.id],sv=K.querySelector('.pwsv'),j=o.pins.findIndex(p=>p[0]===n[0]&&p[1]===n[1]),teile=j<0?[]:['.pwho','.pwne','.pwnh','.pwhd','.pwsp'].map(k=>sv.querySelectorAll(k)[j]).filter(Boolean),schatten=j<0?[]:['.pwps','.pwns'].map(k=>sv.querySelectorAll(k)[j]).filter(Boolean);
  const g=el('g'),L=[];o.links.forEach((l,k)=>{const a=l[0]===n,b=l[1]===n;if(!a&&!b)return;const p=halt(a?l[1]:l[0]),h=halt(n),d=Math.hypot(p[0]-h[0],p[1]-h[1]);L.push({p,d:d+3,st:strang(),s:ruheS(d)});for(const x of ['.pws','.pwr','.pwy']){const y=sv.querySelectorAll(x)[k];y&&(y.style.visibility='hidden')}});
  flaeche().appendChild(g);for(const x of teile){g.appendChild(x.cloneNode(true));x.style.visibility='hidden'}for(const x of schatten)x.style.visibility='hidden';
  const ls=K.querySelector('.pwls');if(L.length&&ls)ls.style.opacity=.0;e.classList.add('fdg');K.classList.add('zieht');const m=lage(w.cx,w.cy),x0=parseFloat(e.style.left),y0=parseFloat(e.style.top);
  const pl=[...K.querySelectorAll('.pwe,.pwc[data-pc]')].map(y=>({y,i:y.dataset.pe!=null?+y.dataset.pe:o.s.indexOf(y.dataset.pc),x:parseFloat(y.style.left)+parseFloat(y.style.width)/2,h:parseFloat(y.style.top)+parseFloat(y.style.height)/2})).filter(y=>y.i>=0);
  um={...w,i,e,g,L,n,x0,y0,dx:m[0]-x0,dy:m[1]-y0,pl,j:i,w:parseFloat(e.style.width),h:parseFloat(e.style.height)};rk(14);kl('klick');leiste(t().um);an()}
function umBild(){const q=um;rollen(q);weichen(q.cy);const m=lage(q.cx,q.cy),x=klemm(m[0]-q.dx,-q.w*.3,K.clientWidth-q.w*.7),y=klemm(m[1]-q.dy,-10,K.clientHeight-q.h*.6),dx=x-q.x0,dy=y-q.y0;q.x=x;q.y=y;q.e.style.left=x+'px';q.e.style.top=y+'px';q.g.setAttribute('transform',`translate(${f1(dx)} ${f1(dy)})`);
  const h=halt([q.n[0]+dx,q.n[1]+dy]);for(const l of q.L){const d=Math.hypot(l.p[0]-h[0],l.p[1]-h[1]),z=d<l.d?Math.min(90,Math.sqrt(3*d*(l.d-d)/8)):1;l.s+=(z-l.s)*.25;l.st.setz(bogen(l.p,h,l.s))}
  let b=null,bd=1e9;for(const p of q.pl){const d=Math.hypot(p.x-x-q.w/2,(p.h-y-q.h/2)*.85);if(d<bd){bd=d;b=p}}if(b&&bd>q.w*1.05)b=null;const j=b?b.i:q.i;if(j!==q.j){q.py&&q.py.classList.remove('fdp');q.py=j!==q.i?b.y:null;q.py&&q.py.classList.add('fdp');q.j=j;if(j!==q.i){rk(6);kl('klick')}leiste(j!==q.i?t().umlos:t().um)}}
function umAus(e,ab){const q=um;if(!q)return;um=null;K.classList.remove('zieht');leiste();sperr=performance.now()+350;for(const l of q.L)l.st.weg();q.g.remove();
  const u=ab?null:document.elementFromPoint(e.clientX,e.clientY),gut=!ab&&u&&o.p.contains(u);wurf={id:q.id,x:q.x,y:q.y};if(gut&&q.j!==q.i)o.um(q.i,q.j);else o.neu();wurf=null}
const CSS_=s=>window.CSS&&CSS.escape?s.replace(/["\\]/g,'\\$&'):s;

/* ---------- Schilder: an die freieste Stelle ihrer Schnur, nicht auf Gesichter, Zettel, Unterschriften und Nadeln ---------- */
function schilder(){const l=[...K.querySelectorAll('.pwl')];if(!l.length)return;for(const e of l)e.setAttribute('data-nofit','');const zonen=[],zu=(x,y,w,h,g)=>zonen.push([x,y,x+w,y+h,g]);
  for(const e of K.querySelectorAll('.pwc[data-pc],.pwx')){const c=e.style,x=parseFloat(c.left),y=parseFloat(c.top),w=parseFloat(c.width),h=e.offsetHeight,u=parseFloat(c.getPropertyValue('--lh'))*2+8||30;if(e.matches('.d,.pwix'))zu(x,y+8,w,h-8,5);else{zu(x,y+h-u,w,u,5);zu(x+w*.1,y+8,w*.8,(h-u)*(e.matches('.p')?.72:1),e.matches('.p')?4:1.2)}}
  for(const id in o.pt){const p=halt(o.pt[id]);zu(p[0]-11,p[1]-15,22,24,9)}
  const gr=l.map(e=>[e.offsetWidth,e.offsetHeight]);let n=0;for(const x of o.links){if(!x[2])continue;const e=l[n],[w,h]=gr[n]||[0,0];n++;if(!e||!w)continue;const A=halt(x[0]),B=halt(x[1]),R=ruheS(Math.hypot(B[0]-A[0],B[1]-A[1]));let b=null,bk=1e9;
    for(let i=0;i<=20;i++){const q=.5+(i%2?-1:1)*Math.ceil(i/2)*.04,u=1-q,px=u*u*A[0]+u*q*(A[0]+B[0])+q*q*B[0],py=u*u*A[1]+u*q*(A[1]+B[1]+4*R)+q*q*B[1],x0=px-w/2,y0=py-h/2;let k=Math.abs(q-.5)*1.1+(x0<3||x0+w>K.clientWidth-3?50:0);
      for(const z of zonen){const a=Math.min(x0+w,z[2])-Math.max(x0,z[0]),c=Math.min(y0+h,z[3])-Math.max(y0,z[1]);if(a>0&&c>0)k+=z[4]*(z[4]>=9?Math.min(1,a*c/90):a*c/(w*h))}if(k<bk-1e-6){bk=k;b=[px,py]}}
    e.style.left=f1(b[0])+'px';e.style.top=f1(b[1])+'px';zu(b[0]-w/2-3,b[1]-h/2-2,w+6,h+4,40)}}

// Der Zettel hängt am losen Ende eines kurzen Fadens; auch an ihm lässt sich ziehen
function hinweis(frisch,da){const e=document.createElement('span');e.className='fdt';e.textContent=t().tipp;K.appendChild(e);const b=e.offsetWidth,h=e.offsetHeight,W=K.clientWidth,zu=[...K.querySelectorAll('.pwl')].map(l=>[parseFloat(l.style.left)-l.offsetWidth/2,parseFloat(l.style.top)-14,l.offsetWidth,28]);
  for(const id in o.pt){const p=halt(o.pt[id]);zu.push([p[0]-12,p[1]-15,24,24])}for(const x of karten())zu.push([x.x,x.y+(x.id.startsWith('p:')?14:30),x.w,x.h]);
  const wahl=[frisch,...da.filter(x=>!o.l.some(y=>y.includes(x))),...da].filter((x,i,a)=>x&&o.pt[x]&&a.indexOf(x)===i).slice(0,9);let best=null;
  wahl.forEach((id,i)=>{const p=o.pt[id];for(const r of [1,0])for(const [dx,dy] of [[30,17],[24,30],[34,6]]){const x=r?p[0]+dx:p[0]-dx-6-b,y=p[1]-dy-h;if(x<4||x+b>W-4||y<4)continue;let k=i*.12+(r?0:.05)+(dy===17?0:.04);for(const z of zu){const a=Math.min(x+b+2,z[0]+z[2])-Math.max(x-2,z[0]),c=Math.min(y+h+2,z[1]+z[3])-Math.max(y-2,z[1]);if(a>0&&c>0)k+=.3+a*c/(b*h)*2}if(!best||k<best.k)best={k,x,y,r,id}}});
  if(!best){e.remove();return}e.dataset.fd=best.id;e.style.left=best.x+'px';e.style.top=best.y+'px';if(!best.r)e.style.setProperty('--w','-4px');probe=strang();probe.setz(bogen(halt(o.pt[best.id]),[best.r?best.x+1:best.x+b-1,best.y+h*.62],5))}
// Namen auf den Bildern: lieber eine Spur kleiner als mit „…“ abgeschnitten
function namen(){for(const e of K.querySelectorAll('.pwc b,.pwc .pwd')){const c=e.closest('.pwc'),d=e.matches('.pwd'),zu=()=>e.scrollHeight>e.clientHeight+2||(d&&c.scrollHeight>c.clientHeight+1);if(!zu())continue;const g=parseFloat(getComputedStyle(e).fontSize);for(const s of [.93,.87,.82,.77]){e.style.fontSize=(g*s).toFixed(2)+'px';if(d)e.style.lineHeight='1.16';if(!zu())break}}}

/* ---------- Finger und Maus ---------- */
let w=null; // wartet: gedrückt, aber noch nichts entschieden
function runter(e){if(zug||um||w||(e.button>0)||!K||!K.contains(e.target))return;if(performance.now()<sperr)return;const n=e.target.closest('.fdn,.fdt'),c=e.target.closest('.pwc[data-pc]');if(!n&&!c)return;
  const id=n?n.dataset.fd:c.dataset.pc;if(!n&&o.s.indexOf(id)<0)return;w={art:n?'z':'u',id,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,pid:e.pointerId,typ:e.pointerType,n};
  if(n){n.classList.add('an');try{n.setPointerCapture(e.pointerId)}catch(x){}}else if(e.pointerType!=='mouse')w.h=setTimeout(()=>{const v=w;w=null;v&&umAn(v)},340)}
function bewegt(e){const q=zug||um;if(q){if(e.pointerId!==(q.pid??e.pointerId))return;q.cx=e.clientX;q.cy=e.clientY;if(q.v){q.v.push([e.clientX,e.clientY,e.timeStamp]);if(q.v.length>14)q.v.shift()}return}
  if(!w||e.pointerId!==w.pid)return;w.cx=e.clientX;w.cy=e.clientY;const d=Math.hypot(e.clientX-w.x,e.clientY-w.y);
  if(w.art==='z'){if(d>6){const v=w;w=null;zugAn(v.id,e);zug.pid=v.pid;zug.n=v.n}}
  else if(w.typ==='mouse'){if(d>7){const v=w;w=null;umAn(v)}}else if(d>9){clearTimeout(w.h);w=null}}
function hoch(e){const ab=e.type==='pointercancel';if(w&&e.pointerId===w.pid){clearTimeout(w.h);w.n&&w.n.classList.remove('an');w=null}
  if(zug&&e.pointerId===zug.pid){zug.n&&zug.n.classList.remove('an');zugAus(e,ab)}if(um&&e.pointerId===um.pid)umAus(e,ab)}
addEventListener('pointermove',bewegt,{passive:true});addEventListener('pointerup',hoch);addEventListener('pointercancel',hoch);
addEventListener('keydown',e=>{if(e.key==='Escape'&&(zug||um)){e.stopPropagation();zug?zugAus({},1):umAus({},1)}},true);
addEventListener('blur',()=>{if(zug)zugAus({},1);if(um)umAus({},1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(zug)zugAus({},1);if(um)umAus({},1);if(flug)flugAus()}});

/* ---------- Anschluss: nach jedem Zeichnen der Pinnwand ---------- */
function anschluss(n){probe&&probe.weg();probe=null;o=n;const neu=K!==n.k;K=n.k;
  if(!document.getElementById('fdcss')){const s=document.createElement('style');s.id='fdcss';s.textContent=CSS;document.head.appendChild(s)}
  if(neu){K.addEventListener('pointerdown',runter);K.addEventListener('touchmove',e=>{if((um||zug)&&e.cancelable)e.preventDefault()},{passive:false});
    K.addEventListener('contextmenu',e=>{if(um||zug||w)e.preventDefault()});K.addEventListener('dragstart',e=>e.preventDefault());
    K.addEventListener('click',e=>{if(performance.now()<sperr){e.stopPropagation();e.preventDefault();return}const g=e.target.closest('.fdn,.fdt');if(g){e.stopPropagation();const c=[...K.querySelectorAll('.pwc[data-pc]')].find(x=>x.dataset.pc===g.dataset.fd);c&&c.click()}},true)}
  const L=o.hr*2.05;for(const id in o.pt){const h=document.createElement('span'),p=o.pt[id];h.className='fdn';h.dataset.fd=id;h.setAttribute('aria-hidden','true');h.style.left=p[0]-.24*L+'px';h.style.top=p[1]-.55*L+'px';K.appendChild(h)}
  try{namen();schilder()}catch(e){}
  const an_=o.p.querySelector('.pwcap');if(an_&&!an_.dataset.fd){an_.dataset.fd=1;an_.append(' '+t().mehr)}
  // Hinweis am zuletzt angehefteten Bild, solange noch nie ein Faden gezogen wurde
  const da=o.s.filter(Boolean),frisch=alt&&da.find(x=>!alt.includes(x));alt=da;
  if(!lehre&&!o.sel&&da.length&&!zug&&!um&&!erw)hinweis(frisch,da)
  if(wurf&&o.pt[wurf.id]){const c=karten().find(x=>x.id===wurf.id);if(c&&c.e.animate&&!ruhig())try{c.e.animate([{translate:`${wurf.x-c.x}px ${wurf.y-c.y}px`},{translate:'0 0'}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'})}catch(e){}}
  if(zug){if(!o.pt[zug.id])zugAus({},1);else{zug.a=halt(o.pt[zug.id]);zug.k=karten();zug.z=null;flaeche().appendChild(zug.st.g);K.classList.add('zieht')}}
  if(erw){const q=erw;erw=null;const ok=o.l.some(([x,y])=>(x===q.a&&y===q.b)||(x===q.b&&y===q.a));if(ok)haelt(q);else reisst(q)}}
window.tfFaden={v:1,an:n=>{try{anschluss(n)}catch(e){console.warn('Faden:',e)}},zug:(a,b,link)=>{try{hinueber(a,b,link)}catch(e){link(a,b)}},stand:()=>({zug:!!zug,um:!!um,flug:!!flug,fest:!!(zug&&zug.fest),ziel:zug&&zug.z,platz:um&&um.j})};
})();
