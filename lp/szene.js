/* Truth Files · bewegte Startszene
   Ein gemaltes Bild mit Tiefenkarte, in WebGL gerendert:
   Tiefe bei Maus, Finger und Neigung, Fahrt in die Gasse beim Scrollen,
   Nebel, Regen, flackernde Laternen, Lichtkegel, Wetterleuchten. */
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
uniform sampler2D T,D;
uniform vec2 R,P,L,F;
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
  vec2 vp=vec2(.62,.62);
  float d=texture2D(D,uv).r;
  vec2 u=uv;
  for(int i=0;i<3;i++){
    float k=1.+z*(.25+1.05*d);
    u=vp+(uv-vp)/k+P*(d-.35)*vec2(.028,.018)*sc;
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
  // Fenster gehen an und aus (irgendwo hinter diesen Fenstern ...)
  vec2 W[7];W[0]=vec2(.088,.17);W[1]=vec2(.19,.59);W[2]=vec2(.28,.32);W[3]=vec2(.508,.56);W[4]=vec2(.79,.58);W[5]=vec2(.92,.13);W[6]=vec2(.735,.53);
  for(int i=0;i<7;i++){
    float fi=float(i);
    float ph=floor(t/6.+fi*.37);
    float on=step(.55,h(vec2(ph,fi)));
    float fade=smoothstep(0.,.6,fract(t/6.+fi*.37)*6.);
    on*=fade*(.85+.15*n(vec2(t*3.,fi)));
    col+=vec3(1.,.74,.4)*exp(-length((u-W[i])*asp)*38.)*on*.55;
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
  col=mix(col,vec3(.36,.34,.38),clamp(fg*(1.15-d)*.9+z*.12,0.,.8));
  // Lichtkegel der Lampe
  vec2 q=(s-L)*vec2(ra,1.);
  float lc=exp(-dot(q,q)*7.)*li;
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
const U = {}; ['T','D','R','P','L','F','A','t','z','fl','dk','li','it'].forEach(k => U[k] = gl.getUniformLocation(pr, k));

function tex(unit, img){
  const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
}
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

// Zustand
let W = 0, H = 0, aspect = 16/9, vis = true, raf = 0, t0 = performance.now();
const par = {x:0, y:0, tx:0, ty:0};               // Tiefe (Maus, Finger, Neigung)
const lamp = {x:.62, y:.55, tx:.62, ty:.55, on:0, ton:.0, last:0};
let intro = still ? 0 : 1, introT = 0, last = performance.now(), zoom = 0, tzoom = 0, dark = 0, flash = 0, nextFlash = performance.now() + 4500;

function size(){
  const dpr = Math.min(devicePixelRatio || 1, W > 900 ? 1.25 : 1.5);
  const r = cv.getBoundingClientRect(); W = r.width; H = r.height;
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  gl.viewport(0, 0, cv.width, cv.height);
}
function prog(){
  const r = wrap.getBoundingClientRect(), span = Math.max(1, r.height - innerHeight);
  const p = Math.min(1, Math.max(0, -r.top / span));
  tzoom = still ? 0 : Math.min(1, p / .9) * 1.25;
  dark = Math.max(0, (p - .86) / .14);

}
function frame(now){
  raf = 0;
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
  gl.uniform2f(U.F, W < 700 ? .6 : .55, .5);
  gl.uniform2f(U.P, par.x, par.y); gl.uniform2f(U.L, lamp.x, lamp.y);
  if (intro > 0){ introT += dt / 60; intro = Math.max(0, 1 - introT / 2.4);
    if (introT > .55 && introT < .62) flash = 1; }
  const ie = intro * intro;
  gl.uniform1f(U.it, Math.min(1, ie * 1.15));
  gl.uniform1f(U.t, t % 600); gl.uniform1f(U.z, zoom + ie * .45); gl.uniform1f(U.fl, fl); gl.uniform1f(U.dk, dark); gl.uniform1f(U.li, lamp.on);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  walk(t, zoom + ie * .45);
  if (!still && vis) raf = requestAnimationFrame(frame);
}
// Eine Gestalt mit Schirm geht die Gasse hinunter in den Nebel
const walker = wrap.querySelector('.walker');
function walk(t, z){
  if (!walker) return;
  const T = 40, ph = ((t - 3) % T + T) % T, go = ph / 32;
  if (t < 3 || go > 1){ walker.style.opacity = 0; return; }
  const D = 2 + go * 12;                                  // Entfernung 2 bis 14
  const ux = .6 + (.47 - .6) / D, uy = .662 + .35 / D, hImg = .52 / D;
  const ra = W / H, sc = ra > aspect ? [1, aspect / ra] : [ra / aspect, 1];
  const F = [W < 700 ? .6 : .55, .5];
  const c = [Math.min(Math.max(F[0], sc[0] / 2), 1 - sc[0] / 2), Math.min(Math.max(F[1], sc[1] / 2), 1 - sc[1] / 2)];
  const d = Math.min(1, Math.max(0, (uy - .65) / .35)), k = 1 + z * (.25 + 1.05 * d);
  const vx = .62, vy = .62;
  const sx = ((vx + (ux - vx) * k) - c[0]) / sc[0] + .5, sy = ((vy + (uy - vy) * k) - c[1]) / sc[1] + .5;
  const hp = hImg * k / sc[1] * H;
  const bob = Math.abs(Math.sin(t * 5.2)) * hp * .012;
  walker.style.height = hp + 'px';
  walker.style.transform = `translate(${sx * W - hp * .24}px, ${sy * H - hp - bob}px) rotate(${Math.sin(t * 2.6) * 1.2}deg)`;
  walker.style.opacity = Math.max(0, Math.min(1, go * 8, 1.25 - go * 1.15)) * (1 - dark) * (1 - Math.min(1, intro * 1.2));
}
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
addEventListener('pointerdown', e => {
  if (e.target.closest('a,button')) return;
  const r = wrap.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  aim(e.clientX, e.clientY);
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
addEventListener('scroll', () => { prog(); kick(); }, {passive:true});
new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(wrap);

Promise.all([load(cv.dataset.img), load(cv.dataset.depth)]).then(([img, dep]) => {
  aspect = img.naturalWidth / img.naturalHeight;
  tex(0, img); tex(1, dep);
  gl.uniform1i(U.T, 0); gl.uniform1i(U.D, 1);
  size(); prog(); wrap.classList.add('gl'); const r2 = wrap.querySelector('canvas.r2d'); if (r2) r2.remove(); kick();
}).catch(() => {});
})();
