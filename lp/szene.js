/* Truth Files · bewegte Startszene
   Ein gemaltes Bild mit Tiefenkarte, in WebGL gerendert:
   Tiefe bei Maus, Finger und Neigung, Fahrt in die Gasse beim Scrollen,
   Nebel, Regen, flackernde Laternen, Lichtkegel, Wetterleuchten.
   Zum Anfassen: Fenster antippen (die Kamera geht nah heran, dahinter geschieht etwas), am Handy seitlich wischen,
   um sich in der Gasse umzusehen. Texte dazu in src/i18n/xx.json unter "fenster". */
(() => {
'use strict';
const wrap = document.querySelector('.hwrap');
const cv = wrap && wrap.querySelector('canvas.scn');
if (!cv) return;
const caps = [...wrap.querySelectorAll('.cap')];
// Titel und Sätze nach Scroll-Stand (läuft auch ohne WebGL)
function ui(){
  const r = wrap.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
  wrap.classList.toggle('s1', p > .07);
  const k = p < .16 ? -1 : p < .42 ? 0 : p < .64 ? 1 : p < .88 ? 2 : -1;
  caps.forEach((c, i) => c.classList.toggle('on', i === k));
}
addEventListener('scroll', ui, {passive:true}); addEventListener('resize', ui, {passive:true}); ui();
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Ersatz ohne WebGL (manche Handy-Ansichten): Regen und Blitze auf einer 2D-Fläche
function regen2d(){
  if (wrap.classList.contains('gl') || wrap.querySelector('canvas.r2d')) return;
  const c = document.createElement('canvas'); c.className = 'r2d'; c.setAttribute('aria-hidden', 'true');
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;opacity:1';
  cv.parentNode.insertBefore(c, cv.nextSibling);
  const x = c.getContext('2d'); if (!x) return;
  let w = 0, hh = 0, dpr = 1, drops = [], fl = 0, nf = performance.now() + 4000, lt = performance.now();
  function rs(){ dpr = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; hh = c.clientHeight; c.width = w * dpr; c.height = hh * dpr;
    const n = Math.round(w * hh / 2600); drops = [];
    for (let i = 0; i < n; i++){ const z = Math.random(); drops.push({x:Math.random() * w, y:Math.random() * hh, z, v:(.55 + z * .9) * hh * 1.1, l:8 + z * 26}); } }
  rs(); addEventListener('resize', rs, {passive:true});
  function fr(now){
    const dt = Math.min(.05, (now - lt) / 1000); lt = now;
    if (!still && now > nf){ fl = 1; nf = now + 9000 + Math.random() * 9000; if (window.tfDonner) tfDonner(); }
    fl *= .9;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, hh);
    if (fl > .02){ x.fillStyle = 'rgba(170,185,230,' + (fl * .35) + ')'; x.fillRect(0, 0, w, hh); }
    x.lineCap = 'round';
    for (const d of drops){
      if (!still){ d.y += d.v * dt; d.x += d.v * dt * .16; if (d.y > hh){ d.y = -d.l; d.x = Math.random() * w * 1.1 - w * .1; } }
      x.strokeStyle = 'rgba(200,210,230,' + (.18 + d.z * .32 + fl * .3) + ')'; x.lineWidth = .6 + d.z * 1.1;
      x.beginPath(); x.moveTo(d.x, d.y); x.lineTo(d.x - d.l * .16, d.y - d.l); x.stroke();
    }
    if (!still) requestAnimationFrame(fr);
  }
  requestAnimationFrame(fr);
  if (!still) wrap.addEventListener('pointerdown', e => { if (e.target.closest('a,button')) return; fl = 1; if (window.tfDonner) tfDonner('nah'); });
}
setTimeout(regen2d, 3000);
const gl = cv.getContext('webgl', {alpha:false, antialias:false, premultipliedAlpha:false, powerPreference:'high-performance'});
if (!gl) return;

const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;
uniform sampler2D T,D,N;
uniform vec2 R,P,L,F,V,Q;
uniform vec4 W[11],S,G,M;
uniform float nb;
uniform float B[11],K[11];
uniform float A,t,z,fl,dk,li,it;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){
  vec2 s=vec2(v.x,1.-v.y);
  float ra=R.x/R.y;
  vec2 sc=ra>A?vec2(1.,A/ra):vec2(ra/A,1.);
  vec2 c=clamp(F,sc*.5,1.-sc*.5);
  vec2 uv=c+(s-.5)*sc;
  float d=texture2D(D,uv).r;
  vec2 u=uv;
  for(int i=0;i<3;i++){
    float k=1.+z*(.25+1.05*d);
    u=V+(uv-Q)/k+P*(d-.35)*vec2(.028,.018)*sc;
    d=texture2D(D,u).r;
  }
  u=clamp(u,.001,.999);
  vec3 col=texture2D(T,u).rgb;
  col=mix(col,col*vec3(1.06,.95,.84),.35)*.62;
  // Laternen und Fenster flackern
  float fk=.82+.18*n(vec2(t*7.,1.))+.08*sin(t*31.);
  vec2 asp=vec2(A,1.);
  float g=exp(-length((u-vec2(.406,.49))*asp)*13.)*1.1+exp(-length((u-vec2(.594,.6))*asp)*22.)*.7+exp(-length((u-vec2(.316,.47))*asp)*26.)*.35;
  col+=vec3(1.,.72,.38)*g*fk*.55;
  // Fenster: Licht hinter den gemalten Scheiben, Sprossen im Gegenlicht, davor Gestalten hinter dem Vorhang
  for(int i=0;i<11;i++){
    float b=B[i],fi=float(i);
    vec4 w=W[i];vec2 q=(u-w.xy);q.y-=q.x*K[i];q/=w.zw;
    float nah=exp(-length((u-w.xy)*asp)*(i==0?30.:22.));
    col+=vec3(1.,.70,.36)*nah*b*.34;
    if(abs(q.x)<1.12&&abs(q.y)<1.06){
      float m=smoothstep(1.08,.96,abs(q.x))*smoothstep(1.04,.98,abs(q.y));
      vec3 tx=texture2D(T,u).rgb;float tl=dot(tx,vec3(.3,.59,.11));
      float sch=i==0?smoothstep(.45,.62,tl):1.-smoothstep(.17,.33,tl);        // Scheibe oder Sprosse (Fenster 0 ist hell gemalt)
      vec2 e=q-vec2(.1,.25);
      vec3 li=mix(vec3(.93,.52,.20),vec3(1.12,.86,.52),exp(-dot(e,e)*1.5));
      li*=mix(1.,.72+.28*sin(q.x*15.+sin(q.y*2.6)*1.4),smoothstep(.2,.75,abs(q.x)));        // Vorhang an den Seiten
      float a=w.z*A/w.w,ge=0.;
      if(abs(S.x-fi)<.5){
        // zwei Gestalten: S (Fenster, x, y, Stärke), G (x, y, Stärke, Kopf gesenkt)
        vec2 g=vec2((q.x-S.y)*a,q.y-S.z);
        ge=max(ge,S.w*max(smoothstep(1.12,.88,length((g-vec2(G.w*.10,G.w*.09))/vec2(.15,.19))),max(smoothstep(1.1,.9,length((g-vec2(0.,.60))/vec2(.37,.38))),smoothstep(.40,.34,abs(g.x))*step(.6,g.y))));
        g=vec2((q.x-G.x)*a,q.y-G.y);
        ge=max(ge,G.z*max(smoothstep(1.12,.88,length(g/vec2(.14,.185))),max(smoothstep(1.1,.9,length((g-vec2(0.,.58))/vec2(.33,.36))),smoothstep(.36,.30,abs(g.x))*step(.58,g.y))));
      }
      li*=1.-ge*.93;
      vec3 an=mix(tx*vec3(.42,.26,.15),li,sch);
      col=mix(col,an,m*b*(i==0?.9:.96));
      if(i==0)col*=mix(1.,.2,m*(1.-b));
    }
  }
  // nasses Pflaster glitzert, Tropfen schlagen auf
  float gr=smoothstep(.66,.8,u.y);
  float lum=dot(col,vec3(.3,.59,.11));
  col+=vec3(.9,.85,.8)*gr*smoothstep(.18,.4,lum)*pow(n(u*vec2(90.,40.)+vec2(0.,t*1.5)),6.)*.5;
  vec2 gc=u*vec2(A*34.,68.);vec2 gi=floor(gc);vec2 gf=(fract(gc)-.5)*vec2(1.,.5);
  float rp=h(gi+3.7);float rt=fract(t*1.1+rp*9.);
  float road=smoothstep(.2,.3,u.x)*smoothstep(.84,.74,u.x)*smoothstep(.72,.8,u.y);
  float ring=smoothstep(.03,0.,abs(length(gf)-rt*.3))*(1.-rt)*(1.-rt)*step(.72,rp);
  col+=vec3(.75,.77,.85)*ring*road*.28;
  // Mond
  col+=vec3(.75,.8,.95)*exp(-length((u-vec2(.553,.12))*asp)*9.)*.25;
  // Nebel in der Ferne, dichter beim Hineinfahren
  float fg=fbm(u*vec2(3.,7.)+vec2(t*.035,t*.01))*fbm(u*vec2(5.,2.)-vec2(t*.02,0.));
  col=mix(col,vec3(.36,.34,.38),clamp(fg*(1.15-d)*.9+nb,0.,.8)*(1.-M.x));
  // Ganz nah am Fenster: gemalte Nahaufnahme. M = Deckung, Szene (1 Streit, 2 Blick, 3 Mutter), Licht aus, Maßstab
  if(M.x>.003){
    vec2 p=(s-vec2(.5,.5))*vec2(ra,1.)/M.w+.5,w=p;
    float mw=smoothstep(.29,.36,p.x)*smoothstep(.71,.64,p.x)*smoothstep(.2,.3,p.y)*smoothstep(.82,.74,p.y);
    if(M.y<1.5){float se=smoothstep(.44,.56,p.x);w.x+=mw*mix(sin(t*2.3)*.0035+sin(t*5.1)*.0012,sin(t*1.9+2.)*.003+sin(t*6.3)*.001,se);w.y+=mw*mix(sin(t*4.7),sin(t*3.9+1.),se)*.0016;}
    else if(M.y<2.5){w.x+=mw*sin(t*.9)*.0012;w.y+=mw*sin(t*1.4)*.0014;}
    else{w.y+=mw*smoothstep(.72,.42,p.y)*(abs(sin(t*2.1))*.0065*(.35+.65*pow(sin(t*.8),2.)));w.x+=mw*sin(t*.7)*.0012;}
    vec3 g=texture2D(N,clamp(w,.002,.998)).rgb;float gl=dot(g,vec3(.3,.59,.11));
    g*=1.+(.16*n(vec2(t*5.,2.))-.08)*smoothstep(.12,.5,gl);
    g=mix(g,gl*vec3(.10,.115,.17),M.z);
    float rd=smoothstep(0.,.16,p.x)*smoothstep(1.,.84,p.x)*smoothstep(-.02,.06,p.y)*smoothstep(1.02,.94,p.y);
    col=mix(col,mix(col*.12,g,rd),M.x);
  }
  // Lichtkegel der Lampe
  vec2 q=(s-L)*vec2(ra,1.);
  float lc=exp(-dot(q,q)*7.)*li*(1.-M.x*.85);
  col*=1.+lc*1.3;
  col+=vec3(1.,.85,.6)*lc*.05;
  // Wetterleuchten
  col+=fl*(1.15-d)*vec3(.55,.6,.78)*.9;
  col*=1.+fl*.35;
  // Regen
  // drei Schichten in Bildschirm-Proportion: nah (grob, schnell), mittel, fern (fein)
  vec2 rq=vec2(s.x*ra,s.y);
  float rn=0.;
  for(int i=0;i<3;i++){
    float fi=float(i);
    float k=mix(55.,170.,fi*.5);              // Spalten je Bildhöhe
    float x=(rq.x+rq.y*.16)*k;                 // leicht schräg
    float cx=floor(x), fx=fract(x);
    float sp=h(vec2(cx,3.1+fi*7.));
    float sp2=h(vec2(cx,8.7+fi*3.));
    float ln=mix(.13,.05,fi*.5);               // Strichlänge
    float y=fract(rq.y*(1.+sp2*.5)-t*mix(1.9,.95,fi*.5)*(1.+sp*.5)+sp*9.);
    float line=smoothstep(.12,.5,fx)*smoothstep(.88,.5,fx);
    float d=step(mix(.45,.3,fi*.5),sp)*smoothstep(0.,.02,y)*smoothstep(ln,ln*.3,y)*line;
    rn+=d*mix(.55,.24,fi*.5);
  }
  col=mix(col,vec3(.78,.82,.9),clamp(rn,0.,.6)*(1.+fl*.8));
  // Korn und Abdunkeln
  col+=(h(s*R+t)-.5)*.045;
  float vg=smoothstep(1.25,.35,length((s-.5)*vec2(ra*.75,1.)));
  col*=mix(.55,1.,vg)*(1.-dk)*(1.-it);
  gl_FragColor=vec4(col,1.);
}`;

function sh(type, src){ const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
let pr;
try {
  pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('link');
} catch (e) { return; }
gl.useProgram(pr);
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
const U = {}; ['T','D','R','P','L','F','A','t','z','fl','dk','li','it','V','Q','W','B','K','S','G','M','N','nb'].forEach(k => U[k] = gl.getUniformLocation(pr, k));

function tex(unit, img){
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Zustand
let fein = 1, zeiten = [];                        // fein: Anteil der vollen Auflösung, sinkt auf Geräten, die nicht mitkommen
let W = 0, H = 0, aspect = 16/9, vis = true, raf = 0, t0 = performance.now();
const par = {x:0, y:0, tx:0, ty:0};               // Tiefe (Maus, Finger, Neigung)
const lamp = {x:.62, y:.55, tx:.62, ty:.55, on:0, ton:.0, last:0};
let intro = still ? 0 : 1, introT = 0, last = performance.now(), zoom = 0, tzoom = 0, dark = 0, flash = 0, nextFlash = performance.now() + 4500;

// ---------- Fenster der Gasse: Mitte und halbe Größe (in Pixeln des Gemäldes 1500 × 844), Neigung ----------
const FEN = [[474.9,407.7,18,29.5,0],[656,419,6.6,26.5,.1],[692.3,422.7,5.4,23,.1],[771.9,481.4,8.3,15.6,0],[281.8,501.3,13.8,64.8,.08],[1207.5,514.2,6.5,54.7,-.1],
  [1277.8,201.9,12.7,58.9,-.62],[1388,135.7,18.4,66,-.45],[137.7,143.7,21.3,49,.35],[1103,455,12,21.8,0],[1399,531,20.6,83,.08]]
  .map(f => ({x: f[0] / 1500, y: f[1] / 844, w: f[2] / 1500, h: f[3] / 844, n: f[4] * 1500 / 844, b: 0, z: 0, d: .4}));
FEN[0].b = FEN[0].z = 1;
let blick = {x: 0, tx: 0};                         // Umsehen am Handy: Verschiebung der Bildmitte
const schau = {s: 0, z: 0, i: -1, V: [.62, .62], Q: [.62, .62], zz: 0};   // Kamera am Fenster
const gest = {S: [-1, 0, 0, 0], G: [0, 0, 0, 0]}, nahe = {da: 0, zu: 0, art: 0, aus: 0, auszu: 0, mass: 1, bild: {}, liegt: 0};   // gemalte Nahaufnahme
const MITTE = {x: .62, y: .62};
let V = [.62, .62], Q = [.62, .62], c = [.5, .5], sc = [1, 1];
// Bildausschnitt auf dem Schirm, für Shader, Spaziergänger und Fenster gleich
function lage(){
  const ra = W / H; sc = ra > aspect ? [1, aspect / ra] : [ra / aspect, 1];
  const fx = (W < 700 ? .54 : .55) + blick.x;
  c = [Math.min(Math.max(fx, sc[0] / 2), 1 - sc[0] / 2), Math.min(Math.max(.5, sc[1] / 2), 1 - sc[1] / 2)];
}
// Punkt des Gemäldes (Anteile) → Punkt auf dem Schirm; d = Tiefe an der Stelle
function schirm(ux, uy, d, z){
  const k = 1 + z * (.25 + 1.05 * d), px = par.x * (d - .35) * .028 * sc[0], py = par.y * (d - .35) * .018 * sc[1];
  return [((Q[0] + (ux - V[0] - px) * k) - c[0]) / sc[0] * W + W / 2, ((Q[1] + (uy - V[1] - py) * k) - c[1]) / sc[1] * H + H / 2, k];
}

// Für die Katze (lp/katze.js): Was auf dem Pflaster steht, bleibt an seiner Stelle im Gemälde, auch bei Fahrt, Umsehen und Neigung.
// merke() hält den jetzigen Ausschnitt fest, ort() sagt, wo ein damals gewählter Punkt des Schirms gerade liegt: [x, y, Vergrößerung]
let karte = null, zJetzt = 0;
function tiefe(ux, uy){
  const x = Math.min(Math.max(ux, 0), 1) * (karte.b - 1), y = Math.min(Math.max(uy, 0), 1) * (karte.h - 1), i = Math.min(x | 0, karte.b - 2), j = Math.min(y | 0, karte.h - 2), a = x - i, b = y - j, p = (m, n) => karte.d[(n * karte.b + m) * 4] / 255;
  return (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) + (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b;
}
window.tfGasse = {
  bereit: () => !!karte && W > 0, fahrt: () => Math.max(zoom, tzoom),
  merke: () => ({c: [...c], sc: [...sc], W, H}),
  ort(m, x, y){ const ux = m.c[0] + (x / m.W - .5) * m.sc[0], uy = m.c[1] + (y / m.H - .5) * m.sc[1], [X, Y, k] = schirm(ux, uy, tiefe(ux, uy), zJetzt); return [X, Y, k * (H / sc[1]) / (m.H / m.sc[1])]; }
};

function size(){
  const dpr = Math.min(devicePixelRatio || 1, W > 900 ? 1.25 : 1.5);
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
  cv.width = Math.round(W * dpr * fein); cv.height = Math.round(H * dpr * fein);
  gl.viewport(0, 0, cv.width, cv.height);
}
function prog(){
  const r = wrap.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
  const p = Math.min(1, Math.max(0, -r.top / span));
  tzoom = still ? 0 : Math.min(1, p / .9) * 1.25;
  dark = Math.max(0, (p - .86) / .14);

}
const BA = new Float32Array(11), ie0 = () => intro * intro;
schau.schwarz = 0;
function frame(now){
  raf = 0;
  if (fein > .6 && now - last < 400 && !document.hidden){ zeiten.push(now - last);      // 40 Bilder messen: unter 30 je Sekunde wird etwas gröber gerechnet
    if (zeiten.length >= 40){ const m = [...zeiten].sort((a, b) => a - b)[20]; zeiten = []; if (m > 34){ fein = Math.max(.6, fein * (m > 60 ? .6 : .78)); size(); } } }
  const t = (now - t0) / 1000, dt = Math.min(.1, (now - last) / 1000) * 60; last = now;
  par.x += (par.tx - par.x) * .06; par.y += (par.ty - par.y) * .06;
  if (now - lamp.last > 3500){ // ohne Bewegung wandert das Licht von selbst durch die Gasse
    lamp.tx = .58 + Math.sin(t * .37) * .22; lamp.ty = .6 + Math.sin(t * .23) * .12;
    if (!gyro){ par.tx = Math.sin(t * .21) * .6; par.ty = Math.sin(t * .17) * .35; }
  }
  lamp.x += (lamp.tx - lamp.x) * .08; lamp.y += (lamp.ty - lamp.y) * .08;
  lamp.on += ((lamp.ton || .55) - lamp.on) * .05;
  zoom += (tzoom - zoom) * .1;
  if (!still && now > nextFlash){ flash = 1; nextFlash = now + 9000 + Math.random() * 9000; if (window.tfDonner) tfDonner(); }
  flash *= Math.pow(flash > .4 ? .82 : .9, dt);
  const fl = flash > .02 ? flash * (.6 + .4 * Math.sin(now * .09)) : 0;

  gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.A, aspect);
  blick.x += (blick.tx - blick.x) * .14; lage();
  // Kamera zwischen Straße und Fenster
  schau.s += (schau.z - schau.s) * (1 - Math.pow(schau.z ? .945 : .93, dt)); if (Math.abs(schau.z - schau.s) < .002) schau.s = schau.z;
  const e = schau.s * schau.s * (3 - 2 * schau.s), zges = (zoom + ie0() * .45) * (1 - e) + schau.zz * e;
  if (e > 0){
    V = [MITTE.x + (schau.V[0] - MITTE.x) * e, MITTE.y + (schau.V[1] - MITTE.y) * e];
    const k0 = 1 + zges * .25;                     // kleinste Vergrößerung: der Rand des Gemäldes darf nie zu sehen sein
    Q = [0, 1].map(n => { const q = MITTE[n ? 'y' : 'x'] + (schau.Q[n] - MITTE[n ? 'y' : 'x']) * e; return Math.max(c[n] + sc[n] / 2 - (1 - V[n]) * k0, Math.min(V[n] * k0 + c[n] - sc[n] / 2, q)); });
  } else { V = [MITTE.x, MITTE.y]; Q = [MITTE.x, MITTE.y]; }
  gl.uniform2f(U.F, c[0], c[1]); gl.uniform2f(U.V, V[0], V[1]); gl.uniform2f(U.Q, Q[0], Q[1]);
  FEN.forEach((f, n) => { f.b += (f.z - f.b) * Math.min(1, (f.jaeh ? .5 : .07) * dt); BA[n] = f.b * (.93 + .07 * Math.sin(t * (2.3 + n * .37) + n * 2)); });
  nahe.da += ((schau.z && nahe.liegt && schau.s > .62 ? 1 : 0) - nahe.da) * Math.min(1, (schau.z ? .085 : .16) * dt); if (nahe.da < .004) nahe.da = 0;
  nahe.aus += (nahe.auszu - nahe.aus) * Math.min(1, .45 * dt); if (schau.i >= 0) nahe.mass += dt * .00016;
  gl.uniform4f(U.M, nahe.da, nahe.art, nahe.aus, nahe.mass); gl.uniform1f(U.nb, (zoom + ie0() * .45) * .12 * (1 - e));
  gl.uniform1fv(U.B, BA); gl.uniform4f(U.S, ...gest.S); gl.uniform4f(U.G, ...gest.G);
  gl.uniform2f(U.P, par.x, par.y); gl.uniform2f(U.L, lamp.x, lamp.y);
  if (intro > 0){ introT += dt / 60; intro = Math.max(0, 1 - introT / 2.4);
    if (introT > .55 && introT < .62) flash = 1; }
  const ie = intro * intro;
  gl.uniform1f(U.it, Math.min(1, ie * 1.15 + schau.schwarz));
  gl.uniform1f(U.t, t % 600); gl.uniform1f(U.z, zges); gl.uniform1f(U.fl, fl); gl.uniform1f(U.dk, dark); gl.uniform1f(U.li, lamp.on);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  zJetzt = zges; walk(t, zges, e); fensterLage(zges, e); if (window.tfKatze) tfKatze.setz();
  if (!still && vis && !window.tfRuht) raf = requestAnimationFrame(frame);      // tfRuht: Eine Szene verdeckt die Straße (lp/auftritt.js)
}
// Ein Mann mit Schirm geht die Gasse hinunter in den Nebel. Sein Gang ist eine vorab gerechnete Bildfolge (lp/strasse/mann.webp),
// Schrittlänge und Tempo passen zur Entfernung, seine Schritte hallen leiser, je weiter er weg ist.
const walker = wrap.querySelector('.walker'), GANG = {n: 24, s: 6, b: 200, h: 434, fx: 72, fy: 428, takt: .84, tritt: [5, 16]};
let gangBild = -1;
if (walker){ walker.innerHTML = '<span class="wr"></span><span class="wb"></span>';
  for (const e of walker.children){ e.style.width = GANG.b + 'px'; e.style.height = GANG.h + 'px'; e.style.left = -GANG.fx + 'px'; e.style.backgroundSize = GANG.b * GANG.s + 'px auto'; }
  walker.children[0].style.top = GANG.fy - GANG.h + 'px'; walker.children[1].style.top = -GANG.fy + 'px'; }
function walk(t, z, e){
  if (!walker) return;
  const T = 40, ph = ((t - 3) % T + T) % T, go = ph / 32;
  if (t < 3 || go > 1){ walker.style.opacity = 0; return; }
  const D = 2 + go * 12;                                  // Entfernung 2 bis 14
  const ux = .6 + ((W < H ? .67 : .47) - .6) / D,   // im Hochformat rechts neben der Überschrift
     uy = .662 + .35 / D, hImg = .52 / D;
  const d = Math.min(1, Math.max(0, (uy - .65) / .35)), [X, Y, k] = schirm(ux + par.x * (d - .35) * .028 * sc[0], uy + par.y * (d - .35) * .018 * sc[1], d, z);
  const g = hImg * k / sc[1] * H / GANG.fy, sicht = Math.max(0, Math.min(1, go * 8, 1.25 - go * 1.15)) * (1 - dark) * (1 - Math.min(1, intro * 1.2)) * (1 - Math.min(1, e * 1.6));
  const i = Math.floor(ph * GANG.takt * GANG.n) % GANG.n;
  if (i !== gangBild){ gangBild = i; const p = `${-(i % GANG.s) * GANG.b}px ${-Math.floor(i / GANG.s) * GANG.h}px`; for (const x of walker.children) x.style.backgroundPosition = p;
    const f = GANG.tritt.indexOf(i); if (f >= 0 && sicht > .3 && D < 9 && window.tfTon && tfTon.laeuft && tfTon.laeuft()) ton('schritt_' + (f + 1), .5 / D); }
  walker.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) scale(${g.toFixed(4)})`;
  walker.style.opacity = sicht;
}

// ---------- Hinter den Fenstern ----------
const roh = document.getElementById('i18n'), X = roh ? (JSON.parse(roh.textContent) || {}).fenster : null;
const titel = wrap.querySelector('.htitle'), ziel = wrap.querySelector('.htitle .acts a.btn') || wrap.querySelector('.htitle a.hint');
const spielbar = !!X && !still && !!titel;
const maus = matchMedia('(hover: hover)').matches, zeile = document.createElement('p'), hin = document.createElement('div'), knoepfe = [];
let akt = 0, sicht = 0, ziehtHin = false;
if (spielbar){
  zeile.className = 'faufgabe'; zeile.setAttribute('role', 'status'); zeile.textContent = maus ? X.auf_maus : X.auf;
  FEN.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'fen'; b.setAttribute('aria-label', X.fenster + ' ' + (i + 1)); b.hidden = true; b.addEventListener('click', () => oeffne(i)); hin.appendChild(b); knoepfe.push(b); f.naechste = 0; });
  hin.className = 'fens'; titel.parentNode.appendChild(hin); titel.parentNode.appendChild(zeile);
  hin.insertAdjacentHTML('beforeend', '<div class="fhin"><a class="btn big"></a><button type="button" class="fzur"></button></div>');
  const a = hin.querySelector('.fhin a'), z = hin.querySelector('.fzur');
  a.textContent = X.hinein; a.href = ziel ? ziel.href : '#'; z.textContent = X.zurueck;
  a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); hinein(); });
  z.addEventListener('click', () => zurueck());
}
const warte = ms => new Promise(r => setTimeout(r, ms));
// Knöpfe über den Fenstern mitführen: nur, wo keine Schrift steht
function fensterLage(z, e){
  if (!spielbar) return;
  const now = performance.now();
  // Lichter gehen von selbst an und aus, eines in Reichweite bleibt immer hell
  if (akt < 3) FEN.forEach((f, i) => { if (i && i !== schau.i && now > f.naechste){ f.jaeh = false; f.z = f.lock ? 1 : Math.random() < .5 ? .75 + Math.random() * .25 : 0; f.naechste = now + 5000 + Math.random() * 14000; } });
  if (now - sicht < 120 && !e) return; sicht = now;
  const frei = e < .01 && zoom < .06 && !dark && intro < .2, r0 = cv.getBoundingClientRect();
  const text = frei ? [...titel.querySelectorAll('.kicker,h1,.acts a,.hint'), zeile].map(x => x.getBoundingClientRect()) : [];
  let lock = -1, best = 1e9;
  FEN.forEach((f, i) => {
    const [x, y, k] = schirm(f.x, f.y, f.d, z), b = knoepfe[i], hw = Math.max(26, f.w * k / sc[0] * W), hh = Math.max(28, f.h * k / sc[1] * H);
    f.sx = x + r0.left; f.sy = y + r0.top; f.rx = hw; f.ry = hh;
    f.da = frei && x > 22 && x < W - 22 && y > 76 && y < H - 60 && !text.some(t => t.right > f.sx - 14 && t.left < f.sx + 14 && t.bottom > f.sy - Math.min(hh, 40) && t.top < f.sy + Math.min(hh, 40));
    if (b.hidden === f.da) b.hidden = !f.da;
    if (f.da){ b.style.transform = `translate(${x - hw}px,${y - hh}px)`; b.style.width = hw * 2 + 'px'; b.style.height = hh * 2 + 'px';
      const m = Math.abs(x - W * (W < 700 ? .5 : .72)) + (f.war ? 1e6 : 0) + (i ? 0 : 200); if (m < best){ best = m; lock = i; } }
  });
  FEN.forEach((f, i) => { const l = i === lock && akt < 3; if (l !== !!f.lock){ f.lock = l; knoepfe[i].classList.toggle('lock', l); if (l){ f.z = 1; f.jaeh = false; } } });
  wrap.classList.toggle('kannfenster', lock >= 0 || e > 0);
}
function fensterBei(x, y){
  if (!spielbar || schau.i >= 0) return false;
  let b = -1, m = 1e9; FEN.forEach((f, i) => { if (!f.da) return; const d = Math.hypot(Math.max(0, Math.abs(x - f.sx) - f.rx), Math.max(0, Math.abs(y - f.sy) - f.ry)); if (d < 26 && d + Math.abs(x - f.sx) * .1 < m){ m = d + Math.abs(x - f.sx) * .1; b = i; } });
  if (b < 0) return false; oeffne(b); return true;
}
const sag = (t, neu) => { zeile.classList.remove('an'); setTimeout(() => { zeile.textContent = t; zeile.classList.add('an'); }, neu ? 0 : 260); };
const ton = (n, l) => window.tfTon && tfTon.spiele ? tfTon.spiele(cv.dataset.klang + n + '.mp3', l) : Promise.resolve(null);
// Gemalte Nahaufnahmen (lp/strasse/nah_1 bis nah_3): die nächste wird immer schon geholt
const nahBild = n => cv.dataset.klang && (nahe.bild[n] = nahe.bild[n] || load(cv.dataset.klang + 'nah_' + n + '.webp').catch(() => null));
function nahLegen(n){ nahe.liegt = 0; nahe.art = n; nahe.aus = nahe.auszu = 0; nahe.mass = W / H > 1 ? 1.02 : Math.max(.98, W / H * 1.9); const l = lauf; Promise.resolve(nahBild(n)).then(i => { if (i && l === lauf){ tex(2, i); nahe.liegt = n; } if (n < 3) nahBild(n + 1); }); }
let lauf = 0;
function heran(i){
  const f = FEN[i], kz = Math.max(1.55, Math.min(W < 700 ? 3.4 : 3, .36 * sc[1] / (2 * f.h)));
  schau.i = i; schau.V = [f.x, f.y]; schau.Q = [c[0], c[1] - sc[1] * .04]; schau.zz = (kz - 1) / (.25 + 1.05 * f.d); schau.z = 1; wrap.classList.add('schau'); knoepfe.forEach(b => { b.hidden = true; });
}
function zurueck(){ lauf++; schau.z = 0; schau.i = -1; gest.S[3] = 0; gest.G[2] = 0; wrap.classList.remove('schau', 'fertig'); if (schau.klang) schau.klang.aus(); schau.klang = null; if (window.tfTon && tfTon.leise) tfTon.leise(1, 2); }
const weich = (ms, f) => new Promise(ok => { const l = lauf, t0 = performance.now(), g = n => { if (l !== lauf) return ok(); const p = Math.min(1, (n - t0) / ms); f(p * p * (3 - 2 * p), (n - t0) / 1000); p < 1 ? requestAnimationFrame(g) : ok(); }; requestAnimationFrame(g); });
async function oeffne(i){
  if (!spielbar || schau.i >= 0 || ziehtHin) return;
  const f = FEN[i], l = ++lauf, n = akt = Math.min(3, akt + 1); f.war = true; f.jaeh = true; f.z = 1; f.naechste = 1e15;
  heran(i); nahLegen(n); if (window.tfTon){ tfTon.start(); if (tfTon.leise) tfTon.leise(.45, 1); }
  gest.S = [i, n === 1 ? -.42 : 0, n === 1 ? -.12 : n === 2 ? -.18 : .02, 0]; gest.G = [.5, -.02, 0, n === 3 ? 1 : 0];
  zeile.classList.remove('an');
  if (n === 1){
    // Zwei Stimmen hinter dem Vorhang, dann Stille
    weich(700, p => { gest.S[3] = p; gest.G[2] = p; }); await warte(450); if (l !== lauf) return;
    schau.klang = await ton('fenster_stimmen', 1.5);
    const D = 3700; weich(D, (p, t) => { gest.S[1] = -.42 + Math.sin(t * 5.1) * .035 + Math.sin(t * 1.7) * .05; gest.S[2] = -.12 + Math.sin(t * 7.3) * .012; gest.G[0] = .5 - Math.sin(t * 4.3 + 1) * .04; gest.G[1] = -.02 + Math.sin(t * 6.1) * .014; });
    await warte(1100); if (l !== lauf) return; sag(X.s1); await warte(D - 700); if (l !== lauf) return;
    // beide drehen sich zum Fenster und erstarren
    await weich(500, p => { gest.S[1] = -.42 + p * .06; gest.G[0] = .5 - p * .06; }); await warte(1300);
  } else if (n === 2){
    // Jemand tritt ans Fenster, sieht herunter und löscht das Licht
    await warte(700); if (l !== lauf) return;
    await weich(1500, (p, t) => { gest.S[1] = .75 - p * .75; gest.S[2] = -.05 - p * .13 + Math.abs(Math.sin(t * 5)) * .02; gest.S[3] = Math.min(1, p * 3); });
    await warte(900); if (l !== lauf) return;
    ton('lampe_aus', 1.6); nahe.auszu = 1; f.z = 0; f.jaeh = true; gest.S[3] = 1; await warte(350); if (l !== lauf) return; sag(X.s2); await warte(2300);
  } else {
    // Eine Frau, den Kopf in den Händen
    weich(900, p => { gest.S[3] = p; }); schau.klang = await ton('fenster_weinen', 1.7);
    (async () => { while (l === lauf) await weich(9000, (p, t) => { gest.S[2] = .02 + Math.abs(Math.sin(t * 2.1)) * .03 * (.4 + .6 * Math.sin(t * .8) ** 2); gest.S[1] = Math.sin(t * .6) * .03; gest.G[3] = 1 + Math.sin(t * 2.1) * .15; }); })();
    await warte(1200); if (l !== lauf) return; sag(X.s3); wrap.classList.add('fertig'); return;     // hier entscheidet der Besucher
  }
  if (l !== lauf) return; zurueck(); f.naechste = performance.now() + (n === 2 ? 60000 : 9000); sag(X.noch);
}
// Fahrt durch das Fenster: beim ersten Mal zu Wachtmeister und Mutter (lp/auftritt.js), danach gleich in den Fall
function hinein(){
  if (ziehtHin) return; ziehtHin = true; const los = () => { location.href = ziel.href; }, seite = ziel && !/#/.test(ziel.getAttribute('href'));
  if (window.tfTon && tfTon.leise) tfTon.leise(0, .9); zeile.classList.remove('an'); wrap.classList.remove('fertig');
  lauf++; const z0 = schau.zz; const m0 = nahe.mass; weich(950, p => { schau.zz = z0 + p * p * 9; nahe.mass = m0 * (1 + p * p * 4); schau.schwarz = Math.max(0, (p - .45) / .55); });
  setTimeout(() => { if (window.tfAppell && !tfAppell.fertig()){ tfAppell.auf(); setTimeout(() => { ziehtHin = false; schau.schwarz = 0; zurueck(); akt = 0; }, 900); } else if (seite) los(); else { ziel.click(); setTimeout(() => { ziehtHin = false; schau.schwarz = 0; zurueck(); akt = 0; }, 900); } }, 980);
}
addEventListener('pageshow', e => { if (e.persisted && spielbar){ ziehtHin = false; schau.schwarz = 0; akt = 0; FEN.forEach(f => { f.war = false; }); zurueck(); sag(maus ? X.auf_maus : X.auf); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && schau.i >= 0 && !ziehtHin) zurueck(); });
addEventListener('scroll', () => { if (schau.i >= 0 && !ziehtHin && wrap.getBoundingClientRect().top < -innerHeight * .06) zurueck(); }, {passive: true});
const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

// Eingaben
let gyro = false, lastTap = 0;
function aim(x, y){
  const r = cv.getBoundingClientRect();
  const nx = (x - r.left) / r.width, ny = (y - r.top) / r.height;
  lamp.tx = nx; lamp.ty = ny; lamp.ton = .9; lamp.last = performance.now();
  if (!gyro){ par.tx = (nx - .5) * 2; par.ty = (ny - .5) * 2; }
}
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pointerType === 'pen') aim(e.clientX, e.clientY); }, {passive:true});
addEventListener('touchmove', e => { const t = e.touches[0]; if (t) aim(t.clientX, t.clientY); }, {passive:true});
let druck = null;
addEventListener('pointerdown', e => {
  if (e.target.closest('a,button')) return;
  const r = wrap.getBoundingClientRect(); if (r.bottom < innerHeight * .5 || r.top > innerHeight) return;
  aim(e.clientX, e.clientY);
  druck = {id: e.pointerId, x: e.clientX, y: e.clientY, b: blick.tx, t: performance.now(), zieht: false};
}, {passive:true});
// Seitlich wischen: sich in der Gasse umsehen (nur, wo mehr Bild da ist, als auf den Schirm passt)
addEventListener('pointermove', e => {
  if (!druck || e.pointerId !== druck.id || schau.i >= 0) return;
  const dx = e.clientX - druck.x;
  if (!druck.zieht && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(e.clientY - druck.y)) druck.zieht = true;
  if (druck.zieht && sc[0] < .98){ const m = W < 700 ? .54 : .55; blick.tx = Math.min(1 - sc[0] / 2, Math.max(sc[0] / 2, m + druck.b - dx / W * sc[0])) - m; wrap.classList.add('umgesehen'); }
}, {passive:true});
addEventListener('pointercancel', () => { druck = null; });
addEventListener('pointerup', e => {
  const d = druck; druck = null;
  if (!d || e.pointerId !== d.id || d.zieht || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) return;
  if (fensterBei(e.clientX, e.clientY)) return;
  const now = performance.now();
  if (!still && flash < .1 && now - lastTap > 2500){ lastTap = now; flash = 1; nextFlash = now + 9000 + Math.random() * 6000; if (window.tfDonner) tfDonner('nah'); }
}, {passive:true});
addEventListener('deviceorientation', e => {
  if (e.gamma == null) return;
  gyro = true;
  par.tx = Math.max(-1, Math.min(1, e.gamma / 25));
  par.ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
}, {passive:true});

addEventListener('resize', () => { size(); prog(); kick(); }, {passive:true});
addEventListener('scroll', () => { prog(); kick(); }, {passive:true}); addEventListener('tf-weiter', kick);
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(wrap);

Promise.all([load(cv.dataset.img), load(cv.dataset.depth)]).then(([img, dep]) => {
  aspect = img.naturalWidth / img.naturalHeight;
  tex(0, img); tex(1, dep);
  try { // Tiefe an jedem Fenster, damit Kamera und Knöpfe genau sitzen
    const h = document.createElement('canvas'); h.width = dep.naturalWidth; h.height = dep.naturalHeight; const g = h.getContext('2d', {willReadFrequently: true}); g.drawImage(dep, 0, 0);
    karte = {b: h.width, h: h.height, d: g.getImageData(0, 0, h.width, h.height).data};
    FEN.forEach(f => { f.d = g.getImageData(Math.round(f.x * h.width), Math.round(f.y * h.height), 1, 1).data[0] / 255; });
  } catch (e) {}
  const w4 = new Float32Array(44); FEN.forEach((f, i) => w4.set([f.x, f.y, f.w, f.h], i * 4)); gl.uniform4fv(U.W, w4); gl.uniform1fv(U.K, new Float32Array(FEN.map(f => f.n)));
  gl.uniform1i(U.T, 0); gl.uniform1i(U.D, 1); gl.uniform1i(U.N, 2); tex(2, dep);
  size(); prog(); wrap.classList.add('gl'); if (spielbar){ setTimeout(() => zeile.classList.add('an'), 3000); setTimeout(() => nahBild(1), 4500); } const r2 = wrap.querySelector('canvas.r2d'); if (r2) r2.remove(); kick();
}).catch(() => {});
})();
