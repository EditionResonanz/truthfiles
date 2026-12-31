/* Truth Files – „Etwas kommt auf den Tisch“ (bote.js)
   Bevor im Fall eine Meldung aufgeht, kündigt sie sich an: Es klopft, ein Brief gleitet unter der Tür durch, die Morsetaste
   rattert, eine Zeitung landet auf dem Tisch, das Telefon klingelt, am Abend geht die Lampe an. Erst ein Tippen öffnet die Meldung.
   Nur Bühne: Text, Regeln, Uhr und Spielstand bleiben, wie sie sind. Fehlt ein Bild, ist der Schalter „Spielszenen“ aus oder
   geht etwas schief, erscheint die Meldung sofort, wie ohne dieses Modul.

   tfBote.gibt(fall,key)        gibt es zu diesem Ereignis eine Ankündigung?
   tfBote.vor(fall,key,ac)      Bilder und Klänge schon vorher holen
   tfBote.bereit(fall,key)      sind alle Bilder da?
   tfBote.zeige(fall,key,o,fn)  zeigen; fn() kommt genau einmal, sobald die Meldung aufgehen soll
        o = {lang, uhr, titel, wer, gross, ton:()=>({f}), ac}
   tfBote.laeuft()              läuft gerade eine? */
(()=>{'use strict';
if(window.tfBote)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/bote/bote.js').replace(/[^/]*$/,''),SZENEN=BASIS.replace(/bote\/$/,'szenen/');

/* ---------- Was kommt wann? Schlüssel ist die Nummer des Ereignisses, in Fall 4 seine Kennung ---------- */
const PLAN={
 1:{0:{a:'brief',w:'schirm',hand:'feder'},1:{a:'licht'},2:{a:'depesche'}},
 2:{0:{a:'brief',w:'helm',hand:'tinte',kopf:'On His Majesty’s Service',fuss:'Metropolitan Police'},1:{a:'zeitung',b:'t2'},3:{a:'besuch',w:'junge'}},
 3:{0:{a:'telefon',hin:1},5:{a:'zeitung',b:'t3'},6:{a:'brief',w:'junge',hand:'maschine',kopf:'Chicago Daily Ledger'},8:{a:'besuch',w:'schirm'},9:{a:'telefon'},10:{a:'telefon'}},
 4:{courrier:{a:'zeitung',b:'t4'},dec_zeitung:{a:'besuch',w:'hut'},laden_zu:{a:'besuch',w:'melone'},mathilde_fort:{a:'telefon'}},
 6:{zwei_jungen:{a:'zeitung',b:'t6'},ente:{a:'besuch',w:'hut'},flucht_c:{a:'besuch',w:'junge'},flucht_l:{a:'besuch',w:'junge'}}};
const T={ // DE, EN, FR, IT
 klopft:['Es klopft.','A knock at the door.','On frappe à la porte.',"Bussano alla porta.","Llaman a la puerta."],herein:['Herein!','Come in!','Entrez\u202f!',"Avanti!","¡Adelante!"],
 brief:['Unter der Tür liegt ein Brief.','A letter has been slipped under the door.','Une lettre a été glissée sous la porte.',"Sotto la porta c’è una lettera.","Hay una carta debajo de la puerta."],aufheben:['Aufheben','Pick it up','Ramasser',"Raccogli","Recogerla"],
 telegramm:['Ein Telegramm.','A telegram.','Un télégramme.',"Un telegramma.","Un telegrama."],oeffnen:['Öffnen','Open it','Ouvrir',"Apri","Abrirlo"],
 zeitung:['Draußen rufen die Zeitungsjungen.','Newsboys are shouting outside.','Dehors, les crieurs de journaux s’égosillent.',"Fuori gridano gli strilloni.","Fuera vocean los vendedores de periódicos."],aufschlagen:['Aufschlagen','Unfold it','Ouvrir le journal',"Apri il giornale","Abrir el periódico"],
 telefon:['Das Telefon klingelt.','The telephone rings.','Le téléphone sonne.',"Squilla il telefono.","Suena el teléfono."],abheben:['Abheben','Pick up','Décrocher',"Rispondi","Descolgar"],hinhoeren:['Hinhören','Listen in','Écouter',"Ascolta","Escuchar"],
 dunkel:['Es wird dunkel.','It is getting dark.','La nuit tombe.',"Si fa buio.","Está oscureciendo."],licht:['Licht machen','Light the lamp','Allumer la lampe',"Accendi la lampada","Encender la lámpara"],
 boten:['Durch Boten','By hand','Par porteur',"Tramite fattorino","En mano"],privat:['Persönlich','Personal','Personnel',"Personale","Personal"],schild:['Ermittlungen','Investigations','Enquêtes',"Investigazioni","Investigaciones"]};

/* ---------- Bilder und Klänge ---------- */
const BI={},TISCH={t1:['t1_an'],t2:['t2_an','t2_zeit'],t3:['t3_an','t3_zeit'],t4:['t4_an'],t6:['t6_an']};
const bilder=p=>({brief:()=>['tuer',p.w+'_f',p.w+'_n',p.w+'_a','brief_v','brief_t','brief_k','siegel_o','siegel_u'],besuch:()=>['tuer','flur',p.w+'_f',p.w+'_n',p.w+'_a',p.w+'_v'],
 licht:()=>['t1_aus','t1_an'],depesche:()=>['t1_an','t1_brief','t1_taste'],zeitung:()=>TISCH[p.b],telefon:()=>['tel','tel_h','tel_k','tel_g']})[p.a]();
const laden=p=>({brief:()=>[klopf(p).n,'b_schieb','b_siegel','x_schritte_innen','x_papier'],besuch:()=>[klopf(p).n,'x_tuer','x_schritte_innen'],
 licht:()=>['x_schalter'],depesche:()=>['b_morse','b_schieb','b_auf'],zeitung:()=>[p.b==='t3'?'b_wurf':'b_zeit','b_auf'],telefon:()=>['x_klingel','b_hoerer']})[p.a]();
const klopf=p=>p.w==='junge'?{n:'b_klopf2',v:1.25,s:[35,265,475,1155,1375,1585],e:1800}:{n:'b_klopf',v:1.6,s:[25,455,915],e:1100};
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n+'.webp';return i}
const Ton={roh:{},buf:{},holt:{},ac:null,
 hole(n){return this.holt[n]||(this.holt[n]=fetch((n[0]==='x'?SZENEN:BASIS)+'snd/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>{this.roh[n]=b;return this.lies(n)}).catch(()=>{delete this.holt[n]}))},
 lies(n){const b=this.roh[n];if(!this.ac||!b||this.buf[n])return;delete this.roh[n];return new Promise(ok=>{try{this.ac.decodeAudioData(b,q=>{this.buf[n]=q;ok()},()=>ok())}catch(e){ok()}})},
 an(ac){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-8;k.knee.value=4;k.ratio.value=12;k.attack.value=.002;k.release.value=.15;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}this.fertig()},
 fertig(){return Promise.all(Object.keys(this.roh).map(n=>this.lies(n)))},
 // v = Lautstärke, ab = Anfang in Sekunden, dauer in Sekunden, tief = Tiefpass in Hertz (hinter der Tür), weg = Ausblenden in Sekunden
 spiel(n,v=1,{ab=0,dauer=0,tief=0,weg=.08}={}){const A=this.ac,b=this.buf[n],f=O&&O.ton?O.ton():0;if(!A||!b||!(f>0)||O.stumm)return null;
  try{const q=A.createBufferSource(),g=A.createGain(),t=A.currentTime,ende=Math.min(dauer||99,b.duration-ab);q.buffer=b;g.gain.setValueAtTime(v*f,t);if(dauer){g.gain.setValueAtTime(v*f,t+Math.max(0,ende-weg));g.gain.linearRampToValueAtTime(.0001,t+ende)}
   let z=q;if(tief){const p=A.createBiquadFilter();p.type='lowpass';p.frequency.value=tief;p.Q.value=.5;q.connect(p);z=p}z.connect(g);g.connect(this.aus);q.start(t,ab,ende+.02);
   const k={halt(s=.12){try{const c=A.currentTime;g.gain.cancelScheduledValues(c);g.gain.setValueAtTime(g.gain.value,c);g.gain.linearRampToValueAtTime(.0001,c+s);q.stop(c+s+.03)}catch(e){}O2.delete(k)}},O2=O.klang;O2.add(k);q.onended=()=>O2.delete(k);return k}catch(e){return null}}};
const SCHRIFT={feder:['TF Feder','pinyon'],tinte:['TF Tinte','apple']};
function schrift(p){const s=SCHRIFT[p.hand];if(!s||s.an)return;s.an=1;try{const f=new FontFace(s[0],`url("${BASIS}schrift/${s[1]}.woff2")`);document.fonts.add(f);f.load().catch(()=>{s.an=0})}catch(e){}}
const spart=()=>!!(navigator.connection&&navigator.connection.saveData),plan=(f,k)=>spart()?null:PLAN[f]&&PLAN[f][k]; // Datensparer an: keine Ankündigung
function vor(f,k,ac){const p=plan(f,k);if(!p)return;bilder(p).forEach(bild);schrift(p);Ton.an(ac);laden(p).forEach(n=>Ton.hole(n))}
const bereit=(f,k)=>{const p=plan(f,k);return!!p&&!O&&bilder(p).every(n=>BI[n]&&BI[n].da)};

/* ---------- Oberfläche ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:50;display:block}
*{box-sizing:border-box;min-width:0}
.b{--f:1;position:absolute;inset:0;overflow:hidden;background:#000;color:#f6eddd;opacity:0;transition:opacity .28s;cursor:pointer;font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none}
.b:focus{outline:none}.b.an{opacity:1}
p{margin:0}img{position:absolute;display:block;-webkit-user-drag:none}
.tuer{-webkit-mask-image:linear-gradient(#0000 2%,#000 9%,#000 84%,#0000 99%);mask-image:linear-gradient(#0000 2%,#000 9%,#000 84%,#0000 99%)}
.b *{pointer-events:none}.b .los{pointer-events:auto}
.uhr{position:absolute;left:0;right:0;top:calc(13px + env(safe-area-inset-top));text-align:center;font:400 calc(15px*var(--f))/1.3 'Special Elite','Courier New',monospace;color:#d8b064}
.unten{position:absolute;left:0;right:0;bottom:0;padding:26px 18px calc(max(22px,3.4vh) + env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:center;gap:calc(14px*var(--f));background:linear-gradient(#0000,#000000c0 34%,#000);transition:opacity .2s}
.satz{width:100%;max-width:560px;display:grid;place-items:center;font:600 calc(24px*var(--f))/1.26 'Playfair Display',Georgia,serif;text-align:center;text-wrap:balance;text-shadow:0 2px 5px #000,0 0 16px #000}.satz span{opacity:0;transition:opacity .16s}
.los{min-height:calc(54px*var(--f));min-width:min(250px,100%);max-width:100%;padding:10px 28px;border:0;border-radius:10px;background:#e9b949;color:#1d130a;font:700 calc(18px*var(--f))/1.2 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:inset 0 1px 0 #fff3c9b3,0 2px 3px #0006,0 10px 26px -6px #000c;opacity:0;transform:translateY(8px);transition:opacity .22s,transform .22s;touch-action:manipulation}
.los.da{opacity:1;transform:none}.los:focus{outline:none}.los:focus-visible{outline:3px solid #f6eddd;outline-offset:3px}
.b.quer .unten{left:59%;right:3%;top:0;bottom:0;justify-content:center;background:none;padding:16px 10px}.b.quer .uhr{position:static}.b.quer .satz{max-width:480px}
.bild{position:absolute;left:0;top:0;transform-origin:0 0}
.b .flaeche{position:absolute;inset:0}
.glas{position:absolute;inset:0;clip-path:polygon(189px 86px,353px 94px,353px 369px,188px 371px)}
.blatt{position:absolute;inset:0;transform-origin:391px 340px}
.blatt>img{clip-path:polygon(149px 47px,391px 60px,391px 632px,149px 650px)}
.flur{position:absolute;inset:0;overflow:hidden;clip-path:polygon(149px 47px,391px 60px,391px 634px,149px 652px);background:#000;visibility:hidden}
.kegel{position:absolute;left:0;top:633px;width:540px;height:307px;opacity:0;filter:blur(3.5px);mix-blend-mode:screen}.kegel i{position:absolute;inset:0;overflow:hidden;clip-path:polygon(152px 17px,388px 0,500px 307px,46px 307px);background:radial-gradient(270px 262px at 268px 0,#ffc76a99,#ffb14a40 50%,#ffb14a00)}
.kegel img{transform-origin:50% 0;transform:translate(-4px,2px) skewX(-4deg) scaleY(-.52) translateY(-97%);filter:brightness(0) blur(5px);opacity:.9}
.schild{position:absolute;left:189px;top:94px;width:164px;height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:scaleX(-1) rotate(-1.6deg);color:#1c0e07;opacity:.86;text-transform:uppercase;white-space:nowrap;text-align:center}
.schild small{font:600 10px/1.15 'Playfair Display',Georgia,serif;letter-spacing:.16em}.schild b{font:700 19px/1.12 'Playfair Display',Georgia,serif;letter-spacing:.05em}
.schein{position:absolute;inset:0;background:radial-gradient(60px 60px at 219px 128px,#fff1b0b0,#ffdf8000),radial-gradient(120px 150px at 262px 170px,#ffd27a50,#ffd27a00);mix-blend-mode:screen;opacity:.4}
.boden{position:absolute;left:0;top:0;width:540px;height:940px;clip-path:polygon(0 662px,150px 651.5px,388px 634.5px,540px 624px,540px 940px,0 940px)}
.boden img{filter:sepia(.25) brightness(1) drop-shadow(0 3px 2px #000b)}
.kuvert,.auf{position:absolute;left:0;top:0;width:1000px;height:625px;margin:0;transform-origin:0 0;visibility:hidden}
.seite{position:absolute;inset:0;transform-origin:50% 50%}.seite>i{position:absolute;inset:0;z-index:9;background:linear-gradient(158deg,#ffe9b814 8%,#1a0c0800 34%,#1a0c0859 78%,#1a0c088c);-webkit-mask:var(--m) 0 0/100% 100%;mask:var(--m) 0 0/100% 100%}.seite img{left:0;top:0;width:100%;height:100%}
.anschrift{position:absolute;left:130px;top:228px;width:740px;height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;color:#2b1a24}
.anschrift b{display:block;max-width:100%;font-weight:400;text-wrap:balance}.anschrift span{display:block;margin-top:14px;padding-bottom:4px;border-bottom:3px solid currentColor}
.feder{font:400 84px/1.05 'TF Feder','Playfair Display',Georgia,serif}.feder span{font-size:46px}
.tinte{font:400 54px/1.35 'TF Tinte','Playfair Display',Georgia,serif;color:#1d2238}.tinte span{font-size:32px;margin-top:4px}
.maschine{font:400 48px/1.25 'Special Elite','Courier New',monospace;color:#2a2020}.maschine span{font-size:30px}
.boten{position:absolute;right:92px;top:66px;color:#2b1a24;transform:rotate(-3deg)}.boten.feder{font-size:50px}.boten.tinte{font-size:32px;color:#1d2238}.boten.maschine{font-size:28px;border:3px solid #8d2a22;color:#8d2a22;padding:8px 16px 4px;transform:rotate(-5deg)}
.kopf{position:absolute;left:86px;top:72px;max-width:480px;font:600 30px/1.2 'Playfair Display',Georgia,serif;letter-spacing:.1em;text-transform:uppercase;color:#3a2a22}.fuss{position:absolute;left:86px;bottom:62px;font:600 24px/1.2 'Playfair Display',Georgia,serif;letter-spacing:.1em;text-transform:uppercase;color:#3a2a22}
.innen{position:absolute;left:8px;right:8px;top:8px;height:400px;clip-path:polygon(0 0,100% 0,50% 96%);background:linear-gradient(#5d4732,#2c1f17)}
.bogen{position:absolute;left:58px;top:36px;width:884px;height:560px;background:repeating-linear-gradient(#0000 0 43px,#6d523026 43px 45px) 0 60px,linear-gradient(100deg,#eee0c2,#f6ecd6 46%,#e2d1ac);box-shadow:0 -2px 14px #0006,inset 0 0 40px #b8965a40;border-radius:3px}
.klappe{position:absolute;inset:0;transform-origin:50% 1.6%}
.tisch{position:absolute;left:0;top:0;-webkit-mask-image:linear-gradient(90deg,#0000 .6%,#000 13%,#000 87%,#0000 99.4%),linear-gradient(#0000 .6%,#000 12%,#000 84%,#0000 99.4%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,#0000 .6%,#000 13%,#000 87%,#0000 99.4%),linear-gradient(#0000 .6%,#000 12%,#000 84%,#0000 99.4%);mask-composite:intersect}
.tisch img,.fon img{width:100%;height:100%;left:0;top:0}
.hof{position:absolute;left:0;top:0;transform-origin:0 0;background-size:100% 100%;filter:blur(30px) brightness(.42) saturate(.9);opacity:.9}
.fon{position:absolute;left:0;top:0}
@media(prefers-reduced-motion:reduce){.b,.satz span,.los,.unten{transition-duration:.01s}}
`;
const el=(t,k,p)=>{const e=document.createElement(t);if(k)e.className=k;if(p)p.append(e);return e};
const bi=(n,p,r,e='px')=>{const i=el('img','',p);i.src=BI[n].src;i.alt='';i.draggable=false;if(r)Object.assign(i.style,{left:r[0]+e,top:r[1]+e,width:r[2]+e,height:r[3]?r[3]+e:'auto'});return i};
let O=null; // die laufende Ankündigung
const ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const tx=k=>T[k][O.lang==='de'?0:O.lang==='fr'?2:O.lang==='it'?3:O.lang==='es'?4:1];
/* Ein Ablauf aus Schritten. Wer tippt, während noch etwas läuft, springt ans Ende des Schritts (schnell). */
function zeit(ms,ganz){return new Promise(ok=>{const o=O;if(!o||o.eile||o.zu)return ok();let t=0;const f=()=>{clearTimeout(t);o.wart.delete(f);ok()};t=setTimeout(f,o.ruhig&&!ganz?Math.min(ms,o.ruhigMs):ms);o.wart.add(f)})}
function beweg(e,kf,ms,{nach=0,art='ease',mal=1}={}){const o=O;if(!o||o.zu)return Promise.resolve();const a=e.animate(kf,{duration:o.ruhig?1:ms,delay:o.ruhig?0:nach,easing:art,fill:'both',iterations:o.ruhig?1:mal});if(o.eile&&mal!==Infinity)a.finish();else{o.anim.add(a);a.onfinish=()=>o.anim.delete(a)}return zeit(ms+nach)}
function schnell(){const o=O;o.eile=true;for(const a of[...o.anim])try{a.finish()}catch(e){}for(const f of[...o.wart])f()}
function spaeter(ms,fn){const o=O,t=setTimeout(()=>{o.uhren.delete(t);if(O===o&&!o.zu)fn()},ms);o.uhren.add(t);return t}
/* Alle Texte einer Ankündigung vorab: Der längste bestimmt den Platz unten, so springt das Bild nie */
function texte(saetze,k){O.saetze=saetze.map(tx);O.d.los.textContent=tx(k);O.d.b.setAttribute('aria-label',O.saetze[0])}
function satz(k){const s=O.d.satz.firstChild,t=tx(k),neu=()=>{if(O.leise)return;s.textContent=t;s.style.opacity=1};if(!s.textContent||O.ruhig||O.eile)return neu();s.style.opacity=0;spaeter(150,neu)}
function still(){O.leise=true;O.d.unten.style.opacity=0} // nach dem Tippen: Knopf und Satz weichen dem Bild
function knopf(){const k=O.d.los;k.classList.add('da');O.knopf=true}
const tipp=()=>new Promise(ok=>{const o=O;o.eile=false;if(o.vor){o.phase='geht';return ok()}o.phase='wartet';o.los=ok});
function zitter(m){try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}}
function druck(aufKnopf){const o=O;if(!o||o.zu)return;if(o.phase==='wartet'){o.phase='geht';o.eile=false;o.los()}else if(o.phase==='geht')schnell();else{if(aufKnopf&&o.knopf&&performance.now()-o.t0>450)o.vor=true;schnell()}}

/* ---------- Die Tür: gemaltes Milchglas, dahinter steht jemand ---------- */
function tuer(p){const d=O.d,b=el('div','bild tuer',d.b),fuss=p.a==='brief'?726:664;b.style.cssText='width:540px;height:940px';d.b.insertBefore(b,d.unten);bi('tuer',b,[0,0,540,940]);
 const t={b};if(p.a==='besuch'){t.flur=el('div','flur',b);bi('flur',t.flur,[149,46,242,608]);t.figur=bi(p.w+'_v',t.flur,[99,98,248,560]);t.figur.style.transformOrigin='50% 97%';t.kegel=el('div','kegel',b);bi(p.w+'_v',el('i','',t.kegel),[92,0,262,592])}
 t.blatt=el('div','blatt',b);bi('tuer',t.blatt,[0,0,540,940]);t.glas=el('div','glas',t.blatt);t.schein=el('div','schein',t.glas);
 t.f=bi(p.w+'_f',t.glas,[148,45,247,360]);t.g=el('div','flaeche',t.glas);t.n=bi(p.w+'_n',t.g,[148,45,247,360]);t.a=bi(p.w+'_a',t.g,[148,45,247,360]);t.f.style.opacity=t.g.style.opacity=0;t.f.style.transformOrigin=t.g.style.transformOrigin='270px 410px';t.a.style.transformOrigin='28% 82%';
 const s=el('div','schild',t.glas),k=O.titel&&O.wer?[O.titel,O.wer]:['',O.wer||O.titel||tx('schild')];s.setAttribute('aria-hidden','true');if(k[0])el('small','',s).textContent=k[0];const w=el('b','',s);w.textContent=k[1];let g=k[0]?19:20;w.style.fontSize=g+'px';while(g>8&&w.offsetWidth>150){g-=.5;w.style.fontSize=g+'px'}
 O.masse=(W,H,u,q)=>{const oben=q?H*.012:O.d.uhr.offsetHeight+14,frei=(q?H*.976:H-u)-oben,m=Math.min(q?W*.5/300:W/395,(frei+(q?0:10))/(fuss-36)),y=oben+Math.max(0,(frei-(fuss-36)*m)/2)-36*m,x=(q?W*.36:W/2)-270*m;t.k=m;t.x=x;t.y=y;b.style.transform=`translate(${x}px,${y}px) scale(${m})`};
 return t}
/* Schritte kommen näher, der Schatten wird groß und scharf */
function kommt(t,ms=380){Ton.spiel('x_schritte_innen',1.1,{ab:.32,dauer:.75,tief:650,weg:.3});beweg(t.schein,[{opacity:.25},{opacity:.6},{opacity:.4}],1500);
 beweg(t.f,[{opacity:0,transform:'translate(16px,-4px) scale(.7)'},{opacity:.6,offset:.45},{opacity:0,transform:'scale(.95)'}],ms+90);return beweg(t.g,[{opacity:0,transform:'translate(9px,-2px) scale(.8)'},{opacity:.95,transform:'none'}],ms,{nach:60,art:'cubic-bezier(.3,.6,.4,1)'})}
function geht(t){Ton.spiel('x_schritte_innen',.9,{ab:2.8,dauer:2.1,tief:560,weg:1.6});beweg(t.g,[{opacity:.95,transform:'none'},{opacity:0,transform:'translate(-26px,-6px) scale(.84)'}],620,{nach:60,art:'ease-in'});beweg(t.f,[{opacity:0,transform:'translate(-8px,0) scale(.97)'},{opacity:.55,transform:'translate(-34px,-8px) scale(.82)',offset:.45},{opacity:0,transform:'translate(-92px,-14px) scale(.66)'}],1500,{nach:120})}
function klopfen(t,p){const k=klopf(p);Ton.spiel(k.n,k.v);zitter(k.s.reduce((a,s,i)=>{a.push(24);if(i<k.s.length-1)a.push(k.s[i+1]-s-24);return a},[]));
 for(const s of k.s){beweg(t.a,[{transform:'none'},{transform:'translate(5px,3px) rotate(5deg)',offset:.42,easing:'ease-out'},{transform:'none'}],190,{nach:Math.max(0,s-60),art:'ease-in'});beweg(t.blatt,[{transform:'none'},{transform:'translate(.9px,.4px)',offset:.2},{transform:'translate(-.5px,0)',offset:.5},{transform:'none'}],150,{nach:s})}return zeit(k.e)}
/* Noch einmal klopfen, wenn niemand aufmacht: nach fünf und nach elf Sekunden, dann ist Ruhe */
function nochmal(fn,ms){for(const m of ms)spaeter(m,()=>{if(O.phase==='wartet'&&!document.hidden)fn()})}

const STUECK={
/* Ein Brief gleitet unter der Tür durch, der Schatten geht. Aufheben, die eigene Anschrift, das Siegel bricht. */
async brief(p){texte(['klopft','brief'],'aufheben');const t=tuer(p),o=O,boden=el('div','boden',t.b),liegt=bi('brief_v',boden,[0,0,104,65]),lage='translate(214px,664px) rotate(5deg) skewX(-24deg) scaleY(.5)';liegt.style.transformOrigin='50% 50%';liegt.style.transform='translate(206px,604px) rotate(4deg) skewX(-24deg) scaleY(.42)';masse();
 kommt(t);await zeit(430);satz('klopft');await klopfen(t,p);
 satz('brief');knopf();Ton.spiel('b_schieb',1.7);const da=beweg(liegt,[{transform:'translate(206px,604px) rotate(4deg) skewX(-24deg) scaleY(.42)'},{transform:lage}],520,{art:'cubic-bezier(.15,.75,.3,1)'});spaeter(260,()=>geht(t));await da;
 if(!o.ruhig)beweg(liegt,[1,1.32,1].map(h=>({filter:`sepia(.25) brightness(${h}) drop-shadow(0 3px 2px #000b)`})),1900,{mal:Infinity,nach:500});
 await tipp();await kuvert(p,t,liegt)},
/* Besuch: Herein! Die Tür geht auf, Licht fällt ins Zimmer. */
async besuch(p){texte(['klopft'],'herein');const t=tuer(p);masse();kommt(t);await zeit(430);satz('klopft');knopf();await klopfen(t,p);nochmal(()=>klopfen(t,p),[4200,10500]);await tipp();
 still();Ton.spiel('x_tuer',.62,{ab:.95,dauer:2.4,weg:.9});t.flur.style.visibility='visible';beweg(t.g,[{opacity:.95},{opacity:0}],260,{nach:160});beweg(t.a,[{transform:'none'},{transform:'translate(-6px,60px) rotate(-30deg)'}],260);
 beweg(t.kegel,[{opacity:0},{opacity:1}],900,{nach:260});beweg(t.figur,[{transform:'translate(5px,-3px) scale(.95)'},{transform:'translate(0,3px) scale(1.05)'}],1350,{nach:420,art:'cubic-bezier(.3,.2,.3,1)'});
 beweg(t.blatt,[{transform:'perspective(1400px) rotateY(0deg)',filter:'brightness(1)'},{transform:'perspective(1400px) rotateY(4deg)',filter:'brightness(1)',offset:.12},{transform:'perspective(1400px) rotateY(66deg)',filter:'brightness(.5)'}],1050,{nach:180,art:'cubic-bezier(.35,.05,.25,1)'});await zeit(1650)},
/* Abend in Fall 1: Mondlicht auf dem Tisch, dann geht die Lampe an. */
async licht(){texte(['dunkel'],'licht');const t=tisch(['t1_aus','t1_an'],{z:1.12}),an=t.i[1];an.style.opacity=0;t.hof.style.opacity=.25;masse();satz('dunkel');await zeit(420);knopf();await zeit(120);await tipp();
 still();Ton.spiel('x_schalter',2.2);zitter(18);const kf=[0,.9,.12,.85,.45,1].map((v,i)=>({opacity:v,offset:[0,.16,.36,.55,.72,1][i]}));beweg(t.hof,kf,380,{art:'linear'});beweg(an,kf,380,{art:'linear'});await zeit(1050)},
/* Die Morsetaste rattert, ein Telegramm liegt auf dem Tisch. */
async depesche(){texte(['telegramm'],'oeffnen');const t=tisch(['t1_an','t1_taste','t1_brief'],{z:1.1,lage:{t1_taste:[55.43,25.86,37.57,21.57],t1_brief:[2.64,29.36,82.36,69.35]}}),[,taste,brief]=t.i;taste.style.opacity=0;brief.style.opacity=0;masse();await zeit(160);
 const M=[[.02,.071],[.174,.078],[.336,.078],[.648,.237],[.959,.08],[1.115,.081],[1.262,.075],[1.884,.074],[2.037,.082],[2.192,.082],[2.509,.241],[2.824,.081],[2.982,.081],[3.143,.082]],G=3460,kf=[{opacity:0,offset:0}];
 for(const[a,d]of M){const x=a*1000/G,y=(a+d)*1000/G;kf.push({opacity:0,offset:x},{opacity:1,offset:Math.min(1,x+.001)},{opacity:1,offset:y},{opacity:0,offset:Math.min(1,y+.001)})}kf.push({opacity:0,offset:1});
 const morsen=()=>{Ton.spiel('b_morse',1.9);if(!O.ruhig)taste.animate(kf,{duration:G,easing:'linear'})};morsen();await zeit(560);satz('telegramm');Ton.spiel('b_schieb',1.5);
 beweg(brief,[{opacity:0,transform:'translate(-34%,34%) rotate(-13deg) scale(1.12)'},{opacity:1,offset:.25},{opacity:1,transform:'none'}],480,{art:'cubic-bezier(.15,.75,.3,1)'});await zeit(300);knopf();await zeit(240);nochmal(morsen,[6200]);await tipp();
 Ton.spiel('b_auf',1.9);await hebe(brief,t)},
/* Draußen rufen die Zeitungsjungen, die Zeitung landet auf dem Tisch. */
async zeitung(p){texte(['zeitung'],'aufschlagen');const L={t2:{z:1.42,fx:.4,lage:{t2_zeit:[8.07,47.21,55.72,44.5]}},t3:{z:1.12,lage:{t3_zeit:[5.43,39.79,71.43,50.57]}},t4:{z:1.12},t6:{z:1.12}}[p.b]||{},t=tisch(TISCH[p.b],L),z=t.i[1];masse();
 if(z){z.style.opacity=0;await zeit(260);const wurf=beweg(z,[{opacity:0,transform:'translate(-6%,-46%) rotate(-16deg) scale(1.55)'},{opacity:1,offset:.35},{opacity:1,transform:'translate(0,0) rotate(.6deg) scale(1.01)'}],300,{art:'cubic-bezier(.5,0,.9,.6)'});await zeit(262);Ton.spiel(p.b==='t3'?'b_wurf':'b_zeit',p.b==='t3'?1.9:1.7);zitter(p.b==='t3'?45:25);await wurf;
  beweg(z,[{transform:'translate(0,0) rotate(.6deg) scale(1.01)'},{transform:'none'}],160);if(!O.ruhig)beweg(t.b,[{filter:'brightness(1)'},{filter:'brightness(.78)'},{filter:'brightness(1.08)'},{filter:'brightness(.94)'},{filter:'brightness(1)'}],420,{art:'linear'})}
 else{beweg(t.b,[{opacity:0},{opacity:1}],420);await zeit(160);Ton.spiel('b_zeit',1.7);zitter(25);await zeit(200)}
 satz('zeitung');knopf();await zeit(200);await tipp();Ton.spiel('b_auf',2.1);await(z?hebe(z,t):zoom(t))},
/* Das Telefon klingelt. Abheben, der Hörer geht hoch. */
async telefon(p){texte(['telefon'],p.hin?'hinhoeren':'abheben');const d=O.d,b=el('div','fon');d.b.insertBefore(b,d.unten);const g=el('div','flaeche',b);bi('tel',g,[0,0,100,100],'%');const k=bi('tel_k',g,[23.01,34.92,21.17],'%'),h=bi('tel_h',g,[30.39,37.5,24.37],'%'),gb=bi('tel_g',g,[35.92,40.24,21.94],'%');for(const i of[k,h,gb])i.style.height='auto';k.style.transformOrigin='50% 100%';
 O.masse=(W,H,u,q)=>{const oben=q?0:d.uhr.offsetHeight+10,f=(q?H:H-u)-oben+(q?0:16),hh=Math.min(f*1.02,(q?W*.56:W*1.16)*1083/900,1083),ww=hh*900/1083;b.style.width=ww+'px';b.style.height=hh+'px';b.style.transform=`translate(${(q?W*.34:W/2)-ww/2}px,${oben+(f-hh)/2}px)`};masse();
 let r=null;const klingel=()=>{r=Ton.spiel('x_klingel',1.5,{dauer:2.3,weg:.4});zitter([60,40,60,40,60,40,60,40,60]);if(!O.ruhig){O.kl=[h.animate([{transform:'none'},{transform:'translate(.9px,-.6px) rotate(.7deg)'},{transform:'translate(-.7px,.4px) rotate(-.5deg)'},{transform:'none'}],{duration:84,iterations:25}),gb.animate([{transform:'none'},{transform:'translate(.6px,-.4px)'},{transform:'none'}],{duration:84,iterations:25})]}};
 await zeit(140);klingel();satz('telefon');await zeit(300);knopf();await zeit(260);nochmal(klingel,[2900,6500,10100,13700]);await tipp();
 if(r)r.halt(.04);for(const a of O.kl||[])a.cancel();try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}still();Ton.spiel('b_hoerer',1.7);gb.style.opacity=0;beweg(k,[{transform:'none'},{transform:'scaleY(1.42)'}],360,{art:'cubic-bezier(.2,.7,.3,1)'});beweg(h,[{transform:'none'},{transform:'translate(3%,-23.6%) rotate(2.5deg)'}],360,{art:'cubic-bezier(.2,.7,.3,1)'});await zeit(900)}};

/* Der Umschlag kommt nach vorn, dreht sich, das Siegel bricht, die Klappe geht auf, das Blatt gleitet heraus. */
async function kuvert(p,t,liegt){const d=O.d,b=el('div','kuvert');d.b.insertBefore(b,d.unten);still();
 const v=el('div','seite',b);bi('brief_v',v);const an=el('div','anschrift '+p.hand,v),name=el('b','',an);name.textContent=[O.titel,O.wer].filter(Boolean).join(' ')||tx('privat');if(O.titel||O.wer)el('span','',an).textContent=tx('privat');el('div','boten '+p.hand,v).textContent=tx('boten');if(p.kopf)el('div','kopf',v).textContent=p.kopf;if(p.fuss)el('div','fuss',v).textContent=p.fuss;
 const h=el('div','seite',b);el('div','innen',h);const bogen=el('div','bogen',h),tasche=bi('brief_t',h),klappe=el('div','klappe',h);bi('brief_k',klappe);const so=bi('siegel_o',klappe,[37.411,38.143,23.839,35.714],'%'),su=bi('siegel_u',h,[37.411,38.143,23.839,35.714],'%');h.style.opacity=0;bogen.style.zIndex=1;tasche.style.zIndex=2;su.style.zIndex=3;klappe.style.zIndex=4;
 let g=parseFloat(getComputedStyle(name).fontSize);while(g>26&&(name.offsetHeight>g*2.75||name.scrollWidth>742)){g-=2;name.style.fontSize=g+'px'}
 for(const e of[v,h]){e.style.setProperty('--m',`url("${BI.brief_v.src}")`);el('i','',e)}
 let z={};O.masse2=(W,H)=>{const w=Math.min(W*.92,H*.9,620),m=w/1000;z={x:W/2-w/2,y:H*.5-w*.3125,m};b.style.transform=`translate(${z.x}px,${z.y}px) scale(${z.m})`};masse();
 const m0=t.k*104/1000,x0=t.x+214*t.k,y0=t.y+664*t.k;b.style.visibility='visible';liegt.style.visibility='hidden';beweg(t.b,[{opacity:1},{opacity:.16}],420);Ton.spiel('x_papier',1.1,{ab:.35,dauer:.6,weg:.3});
 await beweg(b,[{transform:`translate(${x0+22*t.k}px,${y0+16*t.k}px) rotate(5deg) skewX(-24deg) scale(${m0},${m0*.5})`},{transform:`translate(${z.x}px,${z.y}px) scale(${z.m})`}],460,{art:'cubic-bezier(.2,.7,.25,1)'});
 await zeit(820,true);
 if(O&&O.ruhig){v.style.visibility='hidden';h.style.opacity=1;klappe.style.zIndex=0;klappe.style.transform='perspective(1500px) rotateX(178deg)';klappe.style.filter='brightness(.78)';so.style.opacity=0;bogen.style.transform='translateY(-38%)';Ton.spiel('b_siegel',1.8);return zeit(650,true)}
 await beweg(v,[{transform:'perspective(1900px) rotateY(0)'},{transform:'perspective(1900px) rotateY(90deg)'}],170,{art:'ease-in'});v.style.visibility='hidden';h.style.opacity=1;await beweg(h,[{transform:'perspective(1900px) rotateY(-90deg)'},{transform:'perspective(1900px) rotateY(0)'}],190,{art:'ease-out'});await zeit(120);
 Ton.spiel('b_siegel',1.8);zitter(30);beweg(su,[{transform:'none'},{transform:'translate(-1.5%,4%) rotate(-2.5deg)'}],150);await beweg(so,[{transform:'none'},{transform:'translate(1.5%,-5%) rotate(3deg)'}],150);
 await beweg(klappe,[{transform:'perspective(1500px) rotateX(0deg)'},{transform:'perspective(1500px) rotateX(90deg)',filter:'brightness(.7)'}],150,{nach:60,art:'ease-in'});klappe.style.zIndex=0;so.style.opacity=0;
 beweg(klappe,[{transform:'perspective(1500px) rotateX(90deg)',filter:'brightness(.6)'},{transform:'perspective(1500px) rotateX(178deg)',filter:'brightness(.78)'}],170,{art:'ease-out'});await beweg(bogen,[{transform:'none'},{transform:'translateY(-38%)'}],330,{nach:90,art:'cubic-bezier(.3,.1,.3,1)'});await zeit(90)}
/* Tisch von oben: das gemalte Stillleben, seine Ränder laufen weich ins Dunkle */
function tisch(n,{z=1.1,fx=.5,lage={}}){const d=O.d,hof=el('div','hof'),b=el('div','tisch');d.b.insertBefore(hof,d.b.firstChild);d.b.insertBefore(b,d.unten);hof.style.backgroundImage=`url("${BI[n[n[0]==='t1_aus'?1:0]].src}")`;const i=n.map(k=>bi(k,b,lage[k]||[0,0,100,100],'%'));
 O.masse=(W,H,u,q)=>{const oben=q?0:d.uhr.offsetHeight+4,f=(q?H:H-u)-oben+(q?0:26),s=q?Math.min(H*1.1,W*.62,1180):Math.min(f*1.04,W*z,860),x=q?W*.35-s/2:s>W?klemm(W/2-fx*s,W-s,0):W/2-s/2;const y=oben+(f-s)/2,r=s*.085;b.style.width=b.style.height=s+'px';b.style.transform=`translate(${x}px,${y}px)`;hof.style.width=hof.style.height=s+2*r+'px';hof.style.transform=`translate(${x-r}px,${y-r}px)`};return{b,i,hof}}
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v));
/* Das Papier kommt vom Tisch hoch, der Tisch tritt zurück */
async function hebe(e,t){still();for(const i of t.i)if(i!==e)beweg(i,[{filter:'brightness(1)'},{filter:'brightness(.35)'}],360);beweg(t.hof,[{opacity:.9},{opacity:.3}],360);await beweg(e,[{transform:'none'},{transform:'translate(4%,-9%) scale(1.22)'}],400,{art:'cubic-bezier(.25,.6,.3,1)'})}
async function zoom(t){still();await beweg(t.b.firstChild,[{transform:'none'},{transform:'scale(1.14)'}],400,{art:'cubic-bezier(.25,.6,.3,1)'})}

/* ---------- Rahmen ---------- */
function masse(){const o=O;if(!o)return;const d=o.d,W=d.b.clientWidth||innerWidth,H=d.b.clientHeight||innerHeight,q=W>H*1.22;if(q!==d.b.classList.contains('quer')){d.b.classList.toggle('quer',q);if(q)d.unten.prepend(d.uhr);else d.b.prepend(d.uhr)}let f=(o.gross?1.16:1)*(q&&H>600?Math.min(1.35,H/600):1);d.b.style.setProperty('--f',f);const s=d.satz,z=s.firstChild,jetzt=z.textContent,platz=()=>{let m=0;s.style.minHeight='0';for(const t of o.saetze||[]){z.textContent=t;m=Math.max(m,s.offsetHeight)}z.textContent=jetzt;s.style.minHeight=m+'px'};platz();for(let i=0;i<9&&d.unten.offsetHeight>H*(q?1:.4);i++){f*=.93;d.b.style.setProperty('--f',f);platz()}
 const u=q?0:d.unten.offsetHeight||150;if(o.masse)o.masse(W,H,Math.max(u-24,120),q);if(o.masse2)o.masse2(W,H)}
function taste(e){if(!['Enter',' ','Spacebar','Escape'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(O&&!O.zu&&e.type==='keydown'&&!e.repeat)druck(true)}
const rad=e=>{if(e.cancelable)e.preventDefault()};
function schluss(o){if(o.zu)return;o.zu=true;for(const t of o.uhren)clearTimeout(t);o.eile=true;for(const f of[...o.wart])f();for(const k of[...o.klang])k.halt(.45);removeEventListener('resize',masse);
 // Die Bühne blendet aus und fängt noch kurz jedes Tippen ab: Wer schnell weitertippt, darf die Meldung darunter nicht versehentlich schließen
 O=null;try{o.fn()}catch(e){console.error(e)}requestAnimationFrame(()=>o.d.b.classList.remove('an'));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',taste,true);removeEventListener('keyup',taste,true)}},450);if(o.fokus&&o.fokus.isConnected&&o.fokus!==document.body)try{o.fokus.focus({preventScroll:true})}catch(e){}}
function zeige(f,k,opt,fn){const p=plan(f,k);if(!p||!bereit(f,k))return false;
 const host=document.createElement('div');host.id='tf-bote';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style><div class="b" role="dialog" aria-modal="true" tabindex="-1"><p class="uhr"></p><div class="unten"><p class="satz" aria-live="assertive"><span></span></p><button class="los" type="button"></button></div></div>';
 const q=c=>s.querySelector(c),fokus=document.activeElement,o=O={...opt,host,fn,d:{b:q('.b'),uhr:q('.uhr'),unten:q('.unten'),satz:q('.satz'),los:q('.los')},t0:performance.now(),phase:'kommt',eile:false,zu:false,vor:false,wart:new Set(),anim:new Set(),uhren:new Set(),klang:new Set(),ruhig:ruhig(),ruhigMs:260};
 const roh=opt.ton;o.ton=()=>{try{const t=roh?roh():0;return typeof t==='number'?t:t&&t.f||0}catch(e){return 0}};o.d.uhr.textContent=opt.uhr||'';Ton.an(opt.ac);
 document.body.append(host);addEventListener('keydown',taste,true);addEventListener('keyup',taste,true);addEventListener('resize',masse);host.addEventListener('wheel',rad,{passive:false});o.d.b.addEventListener('click',e=>{e.stopPropagation();druck(e.target===o.d.los)});
 o.fokus=fokus;try{o.d.b.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)o.d.b.classList.add('an')}));
 Promise.race([Ton.fertig(),new Promise(ok=>setTimeout(ok,180))]).then(()=>{if(!o.zu)return STUECK[p.a](p)}).catch(e=>{if(!o.zu)console.error(e)}).then(()=>schluss(o));return true}
window.tfBote={gibt:(f,k)=>!!plan(f,k),vor,bereit,zeige,laeuft:()=>!!O,stopp:()=>{if(O)schluss(O)},__:{PLAN,T,BI,Ton,o:()=>O,druck}};
})();
