/* Truth Files: ein Bogen Papier, der sich wirklich falten lässt.
   Die Bewegung vom flachen Blatt zum Windrad ist vorher gerechnet (falten.json, Kanten bleiben gleich lang),
   die vier Klappen rechnet diese Datei selbst. Zeichnet mit WebGL2, ohne fremde Bibliothek.
   Maß: ein Feld des Bogens = 1, der Bogen reicht von -1.5 bis 1.5. Seite A = innen (Herz), Seite B = außen. */
(function () {
  'use strict';
  var PI = Math.PI, LAGE = .006, NEIG = .045, HOCH = .08;
  /* Klappe 1 bis 4 liegen unten, links, oben, rechts */
  var ARM = [2, 1, 0, 3];
  function mix(a, b, t) { return a + (b - a) * t; }
  function sanft(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  /* ---------- kleine Matrizen (spaltenweise) ---------- */
  function mal(a, b) { var o = new Float32Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
  function perspektive(f, seite, n, w) { var t = 1 / Math.tan(f / 2); return new Float32Array([t / seite, 0, 0, 0, 0, t, 0, 0, 0, 0, (w + n) / (n - w), -1, 0, 0, 2 * w * n / (n - w), 0]); }
  function parallel(b, n, w) { return new Float32Array([1 / b, 0, 0, 0, 0, 1 / b, 0, 0, 0, 0, 2 / (n - w), 0, 0, 0, (w + n) / (n - w), 1]); }
  function hin(auge, ziel, oben) {
    var z = norm([auge[0] - ziel[0], auge[1] - ziel[1], auge[2] - ziel[2]]), x = norm(kreuz(oben, z)), y = kreuz(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -skalar(x, auge), -skalar(y, auge), -skalar(z, auge), 1]);
  }
  function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function skalar(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  /* ---------- das Netz ---------- */
  function diag(cx, cy) { if (cx !== 1 && cy !== 1) return cx === cy ? 1 : -1; if (cx === 1 && cy === 1) return 1; return cx === 1 ? -1 : 1; }
  function dreh(k, x, y) { k = (k % 4 + 4) % 4; return k === 0 ? [x, y] : k === 1 ? [-y, x] : k === 2 ? [-x, -y] : [y, -x]; }
  function Netz(M) {
    var N = 3 * M + 1, H = 1 / M, i, j, P = [], ecken = [], karte = {}, drei = [], blatt = [], uv = [];
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) P.push([i * H - 1.5, j * H - 1.5]);
    function id(i, j) { return j * N + i; }
    function ecke(v, f) { var s = v + '_' + f; if (karte[s] === undefined) { karte[s] = ecken.length; ecken.push(v); uv.push(P[v][0], P[v][1]); blatt.push(f); } return karte[s]; }
    for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) {
      var cx = Math.floor(i / M), cy = Math.floor(j / M), s = diag(cx, cy), a = id(i, j), b = id(i + 1, j), c = id(i + 1, j + 1), d = id(i, j + 1), u = i % M, v = j % M;
      (s === 1 ? [[a, b, c, v < u || (u === v)], [a, c, d, v < u]] : [[a, b, d, u + v < M], [b, c, d, u + v < M - 1]]).forEach(function (t) {
        var f = cx === 1 && cy === 1 ? 0 : 1 + (cy * 3 + cx) * 2 + (t[3] ? 1 : 0); drei.push(ecke(t[0], f), ecke(t[1], f), ecke(t[2], f));
      });
    }
    return { M: M, N: N, P: P, id: id, ecken: ecken, uv: new Float32Array(uv), drei: new Uint16Array(drei), blatt: blatt };
  }

  /* Zu welchem Viertel gehört ein Punkt des Bogens, und liegt er auf einer Klappe (Eckfeld)? */
  var E = 1e-9;
  function viertel(p) {
    if (Math.abs(p[0]) <= .5 + E && Math.abs(p[1]) <= .5 + E) return { k: 0, arm: false };
    for (var k = 0; k < 4; k++) { var q = dreh(-k, p[0], p[1]); if (q[0] >= -.5 - E && q[1] >= .5 - E && (q[0] <= .5 + E || q[1] >= .5 - E) && q[0] <= 1.5 + E) return { k: k, arm: q[0] >= .5 - E }; }
  }

  function Papier(daten) {
    var M = daten.m, netz = Netz(M), n = netz.P.length, wr = netz.P.map(viertel), pos = new Float32Array(n * 3), bild = {}, hebe = [0, 0, 0, 0];
    ['auf', 'schachtel', 'dreh', 'ecken', 'rand'].forEach(function (w) {
      var b = atob(daten[w]), a = new Int16Array(b.length / 2), i; for (i = 0; i < a.length; i++) a[i] = (b.charCodeAt(2 * i) | b.charCodeAt(2 * i + 1) << 8) << 16 >> 16;
      var je = 2 * M * (M + 1), F = a.length / 3 / je, alle = [];
      for (var f = 0; f < F; f++) {
        var X = new Float32Array(n * 3);
        for (var jj = 0; jj <= M; jj++) for (var ii = 0; ii < 2 * M; ii++) {
          var o = (f * je + jj * 2 * M + ii) * 3, x = a[o] / daten.s, y = a[o + 1] / daten.s, z = a[o + 2] / daten.s, u = ii + M + 1, v = jj + 2 * M, m = 1.5 * M;
          for (var k = 0; k < 4; k++) { var g = dreh(k, u - m, v - m), q = netz.id(Math.round(g[0] + m), Math.round(g[1] + m)) * 3, p = dreh(k, x, y); X[q] = p[0]; X[q + 1] = p[1]; X[q + 2] = z; }
        }
        for (var t = 0; t < n; t++) if (Math.abs(netz.P[t][0]) <= .5 + E && Math.abs(netz.P[t][1]) <= .5 + E) { X[t * 3] = netz.P[t][0]; X[t * 3 + 1] = netz.P[t][1]; X[t * 3 + 2] = 0; }
        alle.push(X);
      }
      bild[w] = alle;
    });
    /* weich durch die Schlüsselbilder */
    function weg(w, u) {
      var F = bild[w], s = Math.max(0, Math.min(1, u)) * (F.length - 1), i = Math.min(Math.floor(s), F.length - 2), t = s - i, a = F[Math.max(0, i - 1)], b = F[i], c = F[i + 1], d = F[Math.min(F.length - 1, i + 2)], t2 = t * t, t3 = t2 * t;
      var wa = -.5 * t3 + t2 - .5 * t, wb = 1.5 * t3 - 2.5 * t2 + 1, wc = -1.5 * t3 + 2 * t2 + .5 * t, wd = .5 * t3 - .5 * t2;
      for (var k = 0; k < pos.length; k++) pos[k] = wa * a[k] + wb * b[k] + wc * c[k] + wd * d[k];
      hebe.fill(0);
    }
    /* Das ruhende Windrad kommt aus der Rechnung; Klappen drehen darin um ihre Kante.
       phi 0 = liegt außen, 1 = liegt zu; bogen = Biegung beim Bewegen. Zu fällt jede Klappe zur Spitze hin ab, so steckt reihum jede unter der nächsten */
    function klappen(phi, bogen) {
      var R = bild.auf[bild.auf.length - 1], drauf = 1.7 * LAGE;
      for (var i = 0; i < n; i++) {
        var w = wr[i], o = i * 3; if (!w.arm) { pos[o] = R[o]; pos[o + 1] = R[o + 1]; pos[o + 2] = R[o + 2]; continue; }
        var r = dreh(-w.k, R[o], R[o + 1]), f = phi[w.k], a = f * (PI + NEIG), kr = (bogen ? bogen[w.k] : 0) || 0, d = Math.max(0, r[1] - .5), e = a + kr * d, off = R[o + 2] - drauf, dy, dz;
        if (Math.abs(kr) < 1e-4) { dy = d * Math.cos(a); dz = d * Math.sin(a); } else { dy = (Math.sin(e) - Math.sin(a)) / kr; dz = (Math.cos(a) - Math.cos(e)) / kr; }
        var p = dreh(w.k, r[0], .5 + dy - Math.sin(e) * off); pos[o] = p[0]; pos[o + 1] = p[1]; pos[o + 2] = Math.max(mix(drauf, HOCH, sanft(f)) + dz + Math.cos(e) * off, .001);
      }
      for (var k = 0; k < 4; k++) hebe[k] = (HOCH + .6 * LAGE) * sanft(phi[k]);
    }
    /* Drittel falten: links, rechts, oben, unten je 0 bis 1 (1 = liegt über der Mitte) */
    function drittel(s) {
      hebe.fill(0);
      for (var i = 0; i < n; i++) {
        var x = netz.P[i][0], y = netz.P[i][1], z = 0, ach = s.links || s.rechts ? 0 : 1, v = ach ? y : x, seite = v < 0 ? -1 : 1, d = Math.abs(v) - .5, f = ach ? (seite < 0 ? s.unten : s.oben) || 0 : (seite < 0 ? s.links : s.rechts) || 0;
        if (d > 0 && f > 0) { var a = f * PI, kr = .9 * Math.sin(a) * (s.auf ? -1 : 1), e = a + kr * d, dv = Math.abs(kr) < 1e-4 ? d * Math.cos(a) : (Math.sin(e) - Math.sin(a)) / kr, dz = Math.abs(kr) < 1e-4 ? d * Math.sin(a) : (Math.cos(a) - Math.cos(e)) / kr; v = seite * (.5 + dv); z = Math.max(0, dz) + sanft(f) * (seite < 0 ? .012 : .024); if (ach) y = v; else x = v; }
        pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      }
    }
    /* die Spitze jeder Klappe hängt an einer Ecke der Mitte; auf der Klappe hebt sie sich mit an */
    netz.spitze = netz.ecken.map(function (v, i) { var p = netz.P[v], f = netz.blatt[i]; if (Math.abs(Math.abs(p[0]) - .5) > E || Math.abs(Math.abs(p[1]) - .5) > E || !f) return -1; var c = (f - 1) >> 1, cx = c % 3, cy = (c - cx) / 3; if (cx === 1 || cy === 1) return -1; return cx === 2 ? (cy === 2 ? 0 : 3) : (cy === 2 ? 1 : 2); });
    return { netz: netz, pos: pos, hebe: hebe, weg: weg, klappen: klappen, drittel: drittel };
  }

  /* ---------- Schattierer ---------- */
  var KOPF = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';
  var V_SCHATTEN = KOPF + 'in vec3 p;uniform mat4 m;void main(){gl_Position=m*vec4(p,1.);}', F_SCHATTEN = KOPF + 'void main(){}';
  var V_PAPIER = KOPF + 'in vec3 p,n;in vec2 b;uniform mat4 m,w;uniform mat4 l0,l1;out vec3 q,N,s0,s1;out vec2 u;void main(){vec4 a=w*vec4(p,1.);q=a.xyz;N=mat3(w)*n;u=b;vec3 v=a.xyz;vec4 c=l0*vec4(v,1.);s0=c.xyz*.5+.5;c=l1*vec4(v,1.);s1=c.xyz*.5+.5;gl_Position=m*a;}';
  var SCHATTEN = 'uniform sampler2DShadow t0,t1;uniform float korn;' +
    'const vec2 D[16]=vec2[16](vec2(-.94,-.40),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,.99),vec2(-.81,.91),vec2(.20,.79),vec2(.14,-.14));' +
    'float zufall(vec2 c){return fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);}' +
    'float dunkel(sampler2DShadow t,vec3 s,float r,float v,float w){float a=0.;float o=zufall(gl_FragCoord.xy)*6.2832*korn+w;mat2 R=mat2(cos(o),sin(o),-sin(o),cos(o));for(int i=0;i<16;i++)a+=texture(t,vec3(s.xy+R*D[i]*r,s.z-v));return a/16.;}';
  var F_PAPIER = KOPF + 'in vec3 q,N,s0,s1;in vec2 u;out vec4 f;uniform vec3 auge,licht;uniform sampler2D A,B,G;uniform vec4 linie;uniform float kniff,hell;uniform vec2 zeige;' + SCHATTEN +
    /* Abstand zu den Falzen: x Mitte und Gitter, y Eckdiagonale, z Randdiagonale; w = Lauflänge */
    'float feld(float a,float b,float c){return step(b,a)*step(a,c);}' +
    'vec4 falz(vec2 p){vec2 a=abs(p);float g=min(abs(a.x-.5),abs(a.y-.5));float e=a.x>.5&&a.y>.5?abs(a.x-a.y)*.7071:9.;vec2 r=p;if(p.y<-.5&&a.x<.5)r=-p;else if(p.x<-.5&&a.y<.5)r=vec2(p.y,-p.x);else if(p.x>.5&&a.y<.5)r=vec2(-p.y,p.x);float d=9.;if(r.y>.5&&abs(r.x)<.5)d=abs(r.x+r.y-1.)*.7071;return vec4(g,e,d,0.);}' +
    'void main(){bool vorn=gl_FrontFacing;vec3 n=normalize(N)*(vorn?1.:-1.),v=normalize(auge-q),L=normalize(licht-q);vec2 t=u/3.+.5;' +
    'vec3 a=texture(A,t).rgb,b=texture(B,vec2(1.-t.x,t.y)).rgb,tinte=vorn?a:b,durch=vorn?b:a;vec3 pap=texture(G,(vorn?u:u.yx+.37)*.31).rgb;pap=mix(vec3(.955,.915,.835),pap*1.12,.38);' +
    'vec4 z=falz(u);float breit=max(fwidth(u.x)+fwidth(u.y),.004);float k=(1.-smoothstep(0.,.012+breit,z.x))*linie.x+(1.-smoothstep(0.,.010+breit,z.y))*linie.y+(1.-smoothstep(0.,.010+breit,z.z))*linie.z;' +
    'vec3 farbe=pap*tinte*mix(vec3(1.),durch,.055);farbe=mix(farbe,farbe*1.05+vec3(.05,.045,.035),k*.55);farbe*=1.-k*.05*kniff;' +
    'float ab=vorn?zeige.x:zeige.y;if(ab>0.){float lauf=(u.x+u.y)*9.,strich=step(.42,fract((abs(z.x)<.02?(abs(abs(u.x)-.5)<.02?u.y:u.x)*13.:lauf)));float gr=(1.-smoothstep(.004,.004+breit,z.x))*linie.w;float ec=(1.-smoothstep(.005,.005+breit,z.y));float ra=(1.-smoothstep(.005,.005+breit,z.z));float w=ab>2.5?ra:ab>1.5?ec:gr;farbe=mix(farbe,vec3(.62,.10,.10),w*strich*.95);}' +
    'float nl=dot(n,L),s=dunkel(t0,s0,.0042,.0016+.004*(1.-abs(nl)),0.);float d=max(nl,0.)*s;float hinten=max(-nl,0.)*.34*s;float ao=mix(.42,1.,dunkel(t1,s1,.022,.004,1.3));' +
    'vec3 h=normalize(L+v);float gl=pow(max(dot(n,h),0.),18.)*.07*s;float ab2=1./(1.+.018*dot(licht-q,licht-q));' +
    'vec3 warm=vec3(1.24,1.06,.86),kalt=vec3(.32,.315,.35);vec3 c=farbe*(warm*(d*1.02+.05)*ab2*1.38+warm*vec3(1.05,.82,.58)*hinten*ab2*1.1+kalt*ao*(.55+.45*max(n.z,0.)))+gl*warm*ab2*.75;c*=hell;' +
    'c=c/(1.+c*.12);c=mix(c,.70+.30*(1.-exp((.70-c)/.30)),step(.70,c));f=vec4(pow(clamp(c,0.,1.),vec3(.94)),1.);}';
  var V_TISCH = KOPF + 'in vec2 p;uniform mat4 m;uniform mat4 l0,l1;uniform float tief;out vec3 q,s0,s1;void main(){q=vec3(p,tief);vec4 c=l0*vec4(q,1.);s0=c.xyz*.5+.5;c=l1*vec4(q,1.);s1=c.xyz*.5+.5;gl_Position=m*vec4(q,1.);}';
  var F_TISCH = KOPF + 'in vec3 q,s0,s1;out vec4 f;uniform sampler2D T;uniform vec3 licht,auge;uniform float hell;uniform vec2 gross;uniform vec4 rand;' + SCHATTEN +
    'float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zufall(i),zufall(i+vec2(1.,0.)),f.x),mix(zufall(i+vec2(0.,1.)),zufall(i+1.),f.x),f.y);}' +
    'void main(){vec2 u=q.xy/gross+.5;vec3 h=texture(T,u).rgb;h=mix(vec3(dot(h,vec3(.3,.59,.11))),h,.66);vec2 w=vec2(q.x*.9+rausch(q.xy*vec2(.7,2.6))*.5,q.y+rausch(q.xy*vec2(.8,1.7))*.10);float mf=1.-smoothstep(.006,.030,fwidth(q.y));h*=1.+mf*(.30*(rausch(w*vec2(2.2,46.))-.5)+.20*(rausch(w*vec2(5.,120.))-.5));vec3 L=normalize(licht-q);float ab=1./(1.+.035*dot(licht-q,licht-q));float s=dunkel(t0,s0,.0050,.0012,0.),ao=mix(.30,1.,dunkel(t1,s1,.030,.002,.7));' +
    'vec3 v=normalize(auge-q),hh=normalize(L+v);float gl=pow(max(hh.z,0.),26.)*(.25+h.r*1.4)*.16;vec3 c=h*(vec3(1.36,1.14,.90)*L.z*s*ab*1.55+vec3(.30,.32,.37)*ao)+gl*vec3(1.,.80,.58)*s*ab*.6;c*=hell;' +
    'float r=length((gl_FragCoord.xy-rand.xy)/rand.zw);float al=1.-smoothstep(.62,1.,r);f=vec4(c*al,al);}';

  function Buehne(leinwand, daten, o) {
    o = o || {}; var gl = leinwand.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: !!o.halten }); if (!gl) return null;
    var P = Papier(daten), netz = P.netz, nE = netz.ecken.length, ort = new Float32Array(nE * 3), nor = new Float32Array(nE * 3), los = false;
    function prog(v, f) {
      var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (a) { var s = gl.createShader(a[0]); gl.shaderSource(s, a[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u };
    }
    var g = {}, tex = {}, bilder = {}, SG = o.schatten || 1024;
    function textur(name, quelle, wdh) {
      bilder[name] = [quelle, wdh]; if (!g.pap) return; if (!tex[name]) tex[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex[name]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      if (quelle) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, quelle); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
      gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); var w = wdh ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
      var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    }
    function bauen() {
      g.sch = prog(V_SCHATTEN, F_SCHATTEN); g.pap = prog(V_PAPIER, F_PAPIER); g.tis = prog(V_TISCH, F_TISCH); g.ort = gl.createBuffer(); g.nor = gl.createBuffer(); g.uv = gl.createBuffer(); g.ix = gl.createBuffer(); g.eck = gl.createBuffer(); tex = {};
      /* der Tisch endet vorn bei -4.5: Ecken hinter der Kamera ließen in manchen Fenstern ein Dreieck ausfallen */
      gl.bindBuffer(gl.ARRAY_BUFFER, g.uv); gl.bufferData(gl.ARRAY_BUFFER, netz.uv, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, g.eck); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-9, -4.5, 9, -4.5, -9, 9, 9, 9]), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ix); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, netz.drei, gl.STATIC_DRAW);
      g.tief = [0, 1].map(function () {
        var t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SG, SG, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
        gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return { t: t, f: f };
      });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); ['A', 'B', 'G', 'T'].forEach(function (n) { textur(n, bilder[n] && bilder[n][0], bilder[n] && bilder[n][1]); });
    }
    leinwand.addEventListener('webglcontextlost', function (e) { e.preventDefault(); los = true; }); leinwand.addEventListener('webglcontextrestored', function () { los = false; bauen(); zeichne(); });

    var z = { neig: .5, dreh: 0, weit: 6.2, x: 0, y: 0, tisch: 1, wende: 0, rolle: 0, hell: 1, linie: [1, 1, 1, 1], zeige: [0, 0], kniff: 1 }, licht = [-2.3, 2.7, 3.7], sicht = 26 * PI / 180, letzte = null;
    function normalen() {
      var e = netz.ecken, d = netz.drei, p = P.pos, i, k; for (i = 0; i < nE; i++) { k = e[i] * 3; ort[i * 3] = p[k]; ort[i * 3 + 1] = p[k + 1]; ort[i * 3 + 2] = p[k + 2] + (netz.spitze[i] < 0 ? 0 : P.hebe[netz.spitze[i]]); } nor.fill(0);
      for (i = 0; i < d.length; i += 3) {
        var a = d[i] * 3, b = d[i + 1] * 3, c = d[i + 2] * 3, ux = ort[b] - ort[a], uy = ort[b + 1] - ort[a + 1], uz = ort[b + 2] - ort[a + 2], vx = ort[c] - ort[a], vy = ort[c + 1] - ort[a + 1], vz = ort[c + 2] - ort[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        [a, b, c].forEach(function (q) { nor[q] += nx; nor[q + 1] += ny; nor[q + 2] += nz; });
      }
    }
    function modell() {   /* drehen auf dem Tisch, dann wenden (um die y-Achse) */
      var c = Math.cos(z.rolle), s = Math.sin(z.rolle), cw = Math.cos(z.wende), sw = Math.sin(z.wende), hoch = Math.abs(sw) * (z.halb || 1.5) + (z.wende > 0 ? (1 - cw) / 2 * (z.dicke || .03) : 0);
      return mal(new Float32Array([cw, 0, -sw, 0, 0, 1, 0, 0, sw, 0, cw, 0, 0, 0, hoch, 1]), new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    }
    function kamera() {
      var b = leinwand.width, h = leinwand.height, seite = b / h, w = z.weit * Math.max(1, 1 / seite), a = [z.x + Math.sin(z.dreh) * Math.sin(z.neig) * w, z.y - Math.cos(z.dreh) * Math.sin(z.neig) * w, Math.cos(z.neig) * w], v = hin(a, [z.x, z.y, z.zz || 0], [-Math.sin(z.dreh) * Math.cos(z.neig), Math.cos(z.dreh) * Math.cos(z.neig), Math.sin(z.neig)]), pr = perspektive(sicht, seite, .5, 60);
      if (z.schub) { pr[8] -= z.schub[0]; pr[9] -= z.schub[1]; } return { auge: a, m: mal(pr, v) };
    }
    function attr(p, name, puffer, n) { var l = gl.getAttribLocation(p, name); if (l < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, puffer); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }
    function zeichne() {
      if (los || !g.pap || gl.isContextLost()) return; normalen(); var W = modell(), K = kamera(), i;
      var L0 = mal(parallel(2.35, .1, 12), hin(licht, [0, 0, 0], [0, 0, 1])), L1 = mal(parallel(2.6, .1, 12), hin([.25, -.2, 6], [0, 0, 0], [0, 1, 0]));
      gl.bindBuffer(gl.ARRAY_BUFFER, g.ort); gl.bufferData(gl.ARRAY_BUFFER, ort, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, g.nor); gl.bufferData(gl.ARRAY_BUFFER, nor, gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ix);
      gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.useProgram(g.sch.p); gl.viewport(0, 0, SG, SG);
      [L0, L1].forEach(function (L, j) { gl.bindFramebuffer(gl.FRAMEBUFFER, g.tief[j].f); gl.clear(gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(g.sch.u.m, false, mal(L, W)); attr(g.sch.p, 'p', g.ort, 3); gl.drawElements(gl.TRIANGLES, netz.drei.length, gl.UNSIGNED_SHORT, 0); });
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, leinwand.width, leinwand.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      function gemein(p) {
        gl.useProgram(p.p); gl.uniformMatrix4fv(p.u.m, false, K.m); gl.uniformMatrix4fv(p.u.l0, false, L0); gl.uniformMatrix4fv(p.u.l1, false, L1); gl.uniform3fv(p.u.licht, licht); gl.uniform3fv(p.u.auge, K.auge); gl.uniform1f(p.u.hell, z.hell); gl.uniform1f(p.u.korn, 1);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.tief[0].t); gl.uniform1i(p.u.t0, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g.tief[1].t); gl.uniform1i(p.u.t1, 1);
      }
      if (z.tisch) {
        gemein(g.tis); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.T); gl.uniform1i(g.tis.u.T, 2); gl.uniform1f(g.tis.u.tief, -.004); gl.uniform2f(g.tis.u.gross, 9.6, 6); var b = leinwand.width, h = leinwand.height, r = z.rand || [.5, .5, .62, .62]; gl.uniform4f(g.tis.u.rand, b * r[0], h * r[1], b * r[2], h * r[3]);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); attr(g.tis.p, 'p', g.eck, 2); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
      }
      gemein(g.pap); gl.uniformMatrix4fv(g.pap.u.w, false, W); ['A', 'B', 'G'].forEach(function (n, j) { gl.activeTexture(gl.TEXTURE2 + j); gl.bindTexture(gl.TEXTURE_2D, tex[n]); gl.uniform1i(g.pap.u[n], 2 + j); }); gl.uniform4fv(g.pap.u.linie, z.linie); gl.uniform1f(g.pap.u.kniff, z.kniff); gl.uniform2fv(g.pap.u.zeige, z.zeige);
      attr(g.pap.p, 'p', g.ort, 3); attr(g.pap.p, 'n', g.nor, 3); attr(g.pap.p, 'b', g.uv, 2); gl.drawElements(gl.TRIANGLES, netz.drei.length, gl.UNSIGNED_SHORT, 0); letzte = { K: K, W: W };
    }
    function groesse() { var r = leinwand.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1) * (o.fein || 1), b = Math.max(2, Math.round(r.width * d)), h = Math.max(2, Math.round(r.height * d)); if (leinwand.width !== b || leinwand.height !== h) { leinwand.width = b; leinwand.height = h; return true; } return false; }
    /* Welches Blatt liegt unter dem Zeiger? Gibt Bogenkoordinate, Seite und Klappe zurück */
    function treffer(cx, cy) {
      if (!letzte) return null; var r = leinwand.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = 1 - (cy - r.top) / r.height * 2, m = mal(letzte.K.m, letzte.W), d = netz.drei, best = null, e = netz.ecken, p = P.pos, s = new Float32Array(nE * 3), i;
      for (i = 0; i < nE; i++) { var a = e[i] * 3, x = p[a], y = p[a + 1], q = p[a + 2], w = m[3] * x + m[7] * y + m[11] * q + m[15]; s[i * 3] = (m[0] * x + m[4] * y + m[8] * q + m[12]) / w; s[i * 3 + 1] = (m[1] * x + m[5] * y + m[9] * q + m[13]) / w; s[i * 3 + 2] = (m[2] * x + m[6] * y + m[10] * q + m[14]) / w; }
      for (i = 0; i < d.length; i += 3) {
        var A = d[i] * 3, B = d[i + 1] * 3, C = d[i + 2] * 3, D = (s[B] - s[A]) * (s[C + 1] - s[A + 1]) - (s[C] - s[A]) * (s[B + 1] - s[A + 1]); if (Math.abs(D) < 1e-9) continue;
        var u = ((nx - s[A]) * (s[C + 1] - s[A + 1]) - (s[C] - s[A]) * (ny - s[A + 1])) / D, v = ((s[B] - s[A]) * (ny - s[A + 1]) - (nx - s[A]) * (s[B + 1] - s[A + 1])) / D; if (u < 0 || v < 0 || u + v > 1) continue; var t = s[A + 2] * (1 - u - v) + s[B + 2] * u + s[C + 2] * v; if (best && best.t <= t) continue;
        var a0 = netz.P[e[d[i]]], a1 = netz.P[e[d[i + 1]]], a2 = netz.P[e[d[i + 2]]], bx = a0[0] * (1 - u - v) + a1[0] * u + a2[0] * v, by = a0[1] * (1 - u - v) + a1[1] * u + a2[1] * v; best = { t: t, x: bx, y: by, vorn: D > 0 };
      }
      if (!best) return null; best.klappe = 0; if (Math.abs(best.x) > .5 && Math.abs(best.y) > .5) for (var k = 0; k < 4; k++) { var c = dreh(-k, best.x, best.y); if (c[0] > .5 && c[1] > .5) best.klappe = ARM.indexOf(k) + 1; } return best;
    }
    try { bauen(); } catch (x) { if (window.console) console.warn('Papier:', x.message); return null; }
    return { z: z, P: P, ARM: ARM, licht: licht, textur: textur, zeichne: zeichne, groesse: groesse, treffer: treffer, leinwand: leinwand, verloren: function () { return los; } };
  }
  window.TFPapier = { Buehne: Buehne, Papier: Papier, sanft: sanft, mix: mix, ARM: ARM };
})();
/* Truth Files: die beiden Seiten des Faltbriefs. Zeichnet den gemalten Schmuck und die eigenen Worte in Handschrift auf eine Leinwand,
   dieselbe Zeichnung dient dem Papier in 3D und dem Ausdruck. Maß: ein Feld des Bogens = 1.
   Seite A = innen, von oben gesehen. Seite B = außen, von hinten gesehen (so kommt Druckseite 2 aus dem Drucker). */
(function () {
  'use strict';
  var TAU = Math.PI / 2, TINTE = '#33211a', ROT = '#a02a1c';
  /* halbe freie Breite im Herzen, von y = .22 abwärts in Schritten von .02 */
  var HERZ = [.690, .690, .690, .688, .683, .678, .672, .663, .655, .648, .637, .625, .615, .600, .582, .563, .543, .522, .502, .480, .457, .432, .405, .373, .343, .315, .283, .252, .218, .187, .158, .128];
  function herzbreite(y) { var s = (.22 - y) / .02, i = Math.floor(s); if (s < 0 || i >= HERZ.length - 1) return s < 0 && s > -.6 ? HERZ[0] : 0; return HERZ[i] + (HERZ[i + 1] - HERZ[i]) * (s - i); }
  /* Klappe k = 1 bis 4 liegt unten, links, oben, rechts. Drehung in Vierteln (gegen den Uhrzeiger) und Ort auf Seite B */
  var ARM = [[1, 0, 0], [0, 1, 1], [-1, 0, 2], [0, -1, -1]], KLAPPE = [[1, -1, -1], [1, 1, 0], [-1, 1, 1], [-1, -1, -2]];

  /* Schriften: Familie, Größe gegenüber den anderen, Zeilenabstand, Wortabstand; apo = wie viel der Apostroph davor und dahinter enger rückt (Anteil der Schriftgröße) */
  var HAND = {
    feder: { f: 'TF Feder', g: .74, z: 1.2, w: .34, apo: [.11, .25] }, schraeg: { f: 'TF Schraeg', g: 1.08, z: .98 }, schwung: { f: 'TF Schwung', g: 1.16, z: .94 }, flink: { f: 'TF Flink', g: .86, z: 1.12 }, schule: { f: 'TF Schule', g: .8, z: 1.2 }
  };
  /* Wörter einzeln messen und setzen: so stimmt der Wortabstand in jeder Schrift und in jedem Browser. Das geschützte Leerzeichen zählt wie ein Wortabstand, das schmale halb */
  var G = 100, luecke = .25, apo = null, gross = 1, KASTEN = '\u2610', kasten = .5;   // das Kästchen zum Ankreuzen wird gezeichnet, keine der Schriften hat eins
  function roh(c, w) { return c.measureText(w).width / G; }
  function stuecke(c, t) {   // eine Zeile als Liste [Text, Ort] mit ihrer Breite
    var x = 0, aus = [], nimmt = function (w) { aus.push([w, x]); x += roh(c, w); };
    t.split(/([ \u00a0\u202f])/).forEach(function (w) {
      if (!w) return; if (w === ' ' || w === '\u00a0') x += luecke; else if (w === '\u202f') x += luecke * .45; else if (w === KASTEN) { aus.push([w, x]); x += kasten * 1.12; }
      else if (!apo || w.indexOf('\u2019') < 0) nimmt(w); else w.split(/(\u2019)/).forEach(function (s, i, a) { if (!s) return; if (s !== '\u2019') return nimmt(s); if (a[i - 1]) x -= apo[0] * gross; nimmt(s); x -= apo[1] * gross; });
    });
    return { b: x, s: aus };
  }
  function breit(c, t) { return stuecke(c, t).b; }
  function setze(c, t, x, y) { var z = stuecke(c, t), p = x - z.b / 2; c.textAlign = 'left'; z.s.forEach(function (w) { if (w[0] === KASTEN) kreuz(c, p + w[1], y); else wort(c, w[0], p + w[1], y); }); }
  function wort(c, w, x, y) { c.save(); c.scale(1 / G, 1 / G); c.fillText(w, x * G, y * G); c.restore(); }   // Schriftgrößen unter einem Bildpunkt rechnet nicht jeder Browser genau, darum hundertfach und verkleinert
  function kreuz(c, x, y) { var k = kasten; c.save(); c.strokeStyle = c.fillStyle; c.lineWidth = k * .09; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(x + k * .05, y - k * .93); c.lineTo(x + k * .98, y - k * .97); c.lineTo(x + k * .94, y + k * .03); c.lineTo(x, y); c.lineTo(x + k * .04, y - k * .99); c.stroke(); c.restore(); }
  function nimm(c, h, s) { var a = HAND[h] || HAND.schraeg; c.font = hand(h, s); luecke = s * (a.w || .28); kasten = s * .62; apo = a.apo; gross = s * a.g; }
  function hand(h, s) { var a = HAND[h] || HAND.schraeg; return '400 ' + (s * a.g * G).toFixed(2) + 'px "' + a.f + '", cursive'; }

  /* Wörter so auf Zeilen verteilen, dass jede in ihre Breite passt. breite(i, n) = Platz der Zeile i von n. Gibt null, wenn es nicht passt */
  function umbruch(c, text, n, breite) {
    var absatz = text.split('\n'), i = 0, aus = [];
    for (var a = 0; a < absatz.length; a++) {
      var w = absatz[a].trim().split(/[ \t]+/).filter(Boolean), z = '';
      if (!w.length) { if (a < absatz.length - 1 && aus.length) { aus.push(''); i++; } continue; }
      for (var j = 0; j < w.length; j++) {
        var neu = z ? z + ' ' + w[j] : w[j]; if (i >= n) return null;
        if (breit(c, neu) <= breite(i, n)) { z = neu; continue; }
        if (!z) return null; aus.push(z); i++; z = w[j]; if (i >= n || breit(c, z) > breite(i, n)) return null;
      }
      aus.push(z); i++;
    }
    return aus.length <= n ? aus : null;
  }
  /* größte Schrift suchen, mit der alles passt: probiere(größe, text) gibt Zeilen [{t,x,y}] oder null. Passt der Text nicht, kommt sein Anfang aufs Papier und die Stelle wird gemeldet */
  function groesste(max, min, text, probiere) {
    for (var s = max; s >= min; s *= .965) { var r = probiere(s, text); if (r) return { s: s, z: r }; }
    var w = text.split(' '), n = w.length; while (--n > 0) { r = probiere(min, w.slice(0, n).join(' ') + '…'); if (r) return { s: min, z: r, lang: true }; } return { s: min, z: [], lang: true };
  }
  /* Zeilen möglichst ausgeglichen: Text mittig, kürzeste letzte Zeile vermeiden */
  function mittig(c, text, n, breite) {
    var best = umbruch(c, text, n, breite); if (!best || text.indexOf('\n') >= 0 || best.length < 2) return best;
    for (var f = .96; f > .55; f -= .04) { var r = umbruch(c, text, n, function (i, m) { return breite(i, m) * f; }); if (!r || r.length > best.length) break; best = r; }
    return best;
  }

  function schreibe(c, h, r, farbe) {
    nimm(c, h, r.s); c.fillStyle = farbe || TINTE; c.textBaseline = 'alphabetic';
    r.z.forEach(function (z) { if (z.t) setze(c, z.t, z.x, z.y); }); return !r.lang;
  }
  /* die vier Klappen außen: Zahl und ein, zwei kurze Zeilen */
  function klappe(c, h, nr, text) {
    c.font = '700 6.2px "Playfair Display", serif'; c.fillStyle = ROT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; wort(c, String(nr), 0, .253);
    if (!text) return true; var za = (HAND[h] || HAND.schraeg).z;
    return schreibe(c, h, groesste(.112, .044, text, function (s, text) {
      nimm(c, h, s); var n = Math.floor(.135 / (s * za) + .36); n = Math.max(1, Math.min(3, n));
      for (var m = 1; m <= n; m++) {
        var oben = .342 - (m - 1) * s * za / 2 + s * .30, w = function (i) { return 2 * (oben + i * s * za - s * .55 - .052); };
        if (oben + (m - 1) * s * za > .412 || oben - s * .62 < .262) continue; var r = mittig(c, text, m, w);
        if (r) return r.map(function (t, i) { return { t: t, x: 0, y: oben + (i + (m - r.length) / 2) * s * za }; });
      }
      return null;
    }));
  }
  /* die vier Arme des Windrads: ein Vers, der dem Dreieck folgt */
  function arm(c, h, text) {
    if (!text) return true; var za = (HAND[h] || HAND.schraeg).z, R = .398, L = -.5 + .115;
    return schreibe(c, h, groesste(.098, .042, text, function (s, text) {
      nimm(c, h, s); var erst = .075 + s * .55, n = Math.floor((.585 - erst) / (s * za)) + 1; if (n < 1) return null;
      for (var m = 1; m <= Math.min(n, 7); m++) {
        var tief = erst + (m < 4 ? (4 - m) * .028 : 0), l = function (i) { return L + tief + i * s * za + s * .08; }, r = umbruch(c, text, m, function (i) { return R - l(i); });
        if (r) return r.map(function (t, i) { return { t: t, x: (R + l(i)) / 2, y: .5 + tief + i * s * za }; });
      }
      return null;
    }));
  }
  /* Bleibt am Ende ein einzelnes kurzes Wort übrig, darf die Schrift bis zu einem Achtel kleiner werden, wenn die letzte Zeile dadurch voller wird */
  function ohneRest(c, h, r, text, name, probiere) {
    var voll = function (z, s) { nimm(c, h, s); var t = z.slice(0, z.length - (name ? 1 : 0)).map(function (q) { return breit(c, q.t); }); return t.length < 3 || t[t.length - 1] > .42 * Math.max.apply(null, t); };
    if (r.lang || !text || text.indexOf('\n') >= 0 || voll(r.z, r.s)) return r;
    for (var s = r.s * .985; s > r.s * .87; s *= .985) { var z = probiere(s, text); if (z && voll(z, s)) return { s: s, z: z }; }
    return r;
  }
  /* die Botschaft im Herzen, am Schluss der Name */
  function herz(c, h, text, von) {
    if (!text && !von) return true; var za = (HAND[h] || HAND.schraeg).z, probiere = function (s, text) {
      nimm(c, h, s); var zh = s * za, n = Math.floor(.62 / zh) + 1;
      for (var m = 1; m <= n; m++) {
        var ganz = (m - 1) * zh + (von ? zh * 1.3 : 0), start = -.06 - ganz / 2 + s * .30; start = Math.max(-.225 + s * .72, start);
        var w = function (i) { var y = start + i * zh; return 2 * Math.min(herzbreite(-(y - s * .62)), herzbreite(-(y + s * .12))); }, r = mittig(c, text || '', m, w); if (!r) continue;
        var aus = r.map(function (t, i) { return { t: t, x: 0, y: start + i * zh }; });
        if (von) { var y = start + (r.length - 1) * zh + (r.length ? zh * 1.3 : 0); if (breit(c, von) > 2 * herzbreite(-(y + s * .12))) continue; aus.push({ t: von, x: 0, y: y }); if (y > .44) continue; } else if (aus.length && aus[aus.length - 1].y > .44) continue;
        return aus;
      }
      return null;
    };
    return schreibe(c, h, ohneRest(c, h, groesste(.15, .046, text || '', probiere), text, von, probiere));
  }
  /* Rückseite: für wen, dazu eine kleine Zeile */
  function anschrift(c, h, fuer, name, klein) {
    var oben = -.10, gut = [true, true]; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    if (name) {
      var r = groesste(.2, .06, name, function (s, name) { nimm(c, h, s); var z = mittig(c, name, s > .1 ? 1 : 2, function () { return .78; }); return z && z.map(function (t, i) { return { t: t, x: 0, y: oben + s * .25 + (i - (z.length - 1) / 2) * s * 1.05 }; }); }); gut[0] = schreibe(c, h, r);
      if (fuer) { nimm(c, h, .068); setze(c, fuer, 0, r.z.length ? r.z[0].y - r.s * .84 - .02 : oben); }
    }
    if (klein) gut[1] = schreibe(c, h, groesste(.056, .036, klein, function (s, klein) { nimm(c, h, s); var z = mittig(c, klein, 2, function () { return .74; }); return z && z.map(function (t, i) { return { t: t, x: 0, y: .155 + (i - (z.length - 1)) * s * 1.05 }; }); }));
    return gut;
  }

  /* c: Zeichenfläche; seite 'A' oder 'B'; n: Kantenlänge in Bildpunkten; bild: gemalter Schmuck; t: { an, fuer, von, klappen[4], arme[4], herz, klein, ziehen, hand }.
     Gibt die Stellen zurück, an denen der Text zu lang war (an, klein, herz, k0 bis k3, a0 bis a3) */
  function male(c, seite, n, bild, t, o) {
    o = o || {}; t = JSON.parse(JSON.stringify(t).replace(/'/g, '\u2019')); var F = n / 3, lang = [], pruefe = function (k, gut) { if (!gut) lang.push(k); }; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, n, n); if (bild) c.drawImage(bild, 0, 0, n, n);
    function in_(x, y, viertel, f) { c.save(); c.setTransform(F, 0, 0, F, n / 2 + x * F, n / 2 - y * F); c.rotate(-viertel * TAU); f(); c.restore(); }
    c.fontKerning = 'normal';
    if (seite === 'A') in_(0, 0, 0, function () { pruefe('herz', herz(c, t.hand, t.herz, t.von)); });
    else {
      in_(0, 0, 0, function () { var g = anschrift(c, t.hand, t.fuer, t.an, t.klein); pruefe('an', g[0]); pruefe('klein', g[1]); });
      for (var k = 0; k < 4; k++) (function (k) {
        in_(KLAPPE[k][0], KLAPPE[k][1], KLAPPE[k][2], function () { pruefe('k' + k, klappe(c, t.hand, k + 1, t.klappen[k])); });
        in_(ARM[k][0], ARM[k][1], ARM[k][2], function () { pruefe('a' + k, arm(c, t.hand, t.arme[k])); if (t.ziehen && k % 2 === 0) { nimm(c, t.hand, .047); c.fillStyle = ROT; c.translate(.352, 1.165); c.rotate(TAU); setze(c, t.ziehen, 0, 0); } });
      })(k);
    }
    if (o.falz) falze(c, seite, n, o.falz); c.restore(); return lang;
  }
  /* feine Hilfslinien zum Falten: Seite A Drittel und Eckdiagonalen, Seite B die vier Randdiagonalen */
  function falze(c, seite, n, farbe) {
    var F = n / 3, p = function (x, y) { return [n / 2 + x * F, n / 2 - y * F]; }, l = function (a, b, d, e) { var u = p(a, b), v = p(d, e); c.beginPath(); c.moveTo(u[0], u[1]); c.lineTo(v[0], v[1]); c.stroke(); }; c.setTransform(1, 0, 0, 1, 0, 0); c.strokeStyle = farbe; c.lineWidth = Math.max(1, n / 1150); c.setLineDash([n / 230, n / 170]);
    if (seite === 'A') { [-.5, .5].forEach(function (g) { l(g, -1.5, g, 1.5); l(-1.5, g, 1.5, g); }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (g) { l(.5 * g[0], .5 * g[1], 1.5 * g[0], 1.5 * g[1]); }); }
    else [[-.5, .5, .5, 1.5], [-.5, -.5, -1.5, .5], [.5, -.5, -.5, -1.5], [.5, .5, 1.5, -.5]].forEach(function (g) { l(g[0], g[1], g[2], g[3]); });
  }
  window.TFBlatt = { male: male, HAND: HAND, wortweise: { nimm: nimm, setze: setze, breit: breit, umbruch: umbruch } };
})();
/* Liebesbrief zum Falten, wie um 1800 (tools/themen.py falt(), falt.css): ein Bogen Papier, der sich öffnen, beschriften, drucken und mitfalten lässt.
   papier.js rechnet und zeichnet das Papier, blatt.js den Schmuck und die Handschrift, druck.js das PDF, dieses Skript die Seite dazu.
   Alles bleibt im Browser: Der Entwurf liegt bis zum Schließen des Fensters in sessionStorage (tf_falt_entwurf), das PDF entsteht auf dem Gerät. */
(() => {
  const daten = document.getElementById('falt-daten'); if (!daten) return;
  const D = JSON.parse(daten.textContent), U = D.ui, ENTWURF = 'tf_falt_entwurf', ORT = document.currentScript.src.replace(/[^/]*$/, ''), PI = Math.PI;
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], an = (e, a, f, o) => e && e.addEventListener(a, f, o);
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; return e; };
  const setze = (s, w) => s.replace(/\{(\w+)\}/g, (m, k) => w[k] ?? m), klemm = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sanft = t => t * t * (3 - 2 * t), lin = t => t;
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, klein = matchMedia('(max-width:859px)');
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Faltbrief', a, w || D.l]); } catch (e) {} };
  const lade = u => new Promise((f, w) => { const i = new Image(); i.decoding = 'async'; i.onload = () => f(i); i.onerror = w; i.src = ORT + u; });
  const hin = e => e.scrollIntoView({ behavior: ruhig() ? 'auto' : 'smooth', block: 'start' });

  // ---------- Die Worte ----------
  const leer = () => ({ an: '', von: '', klein: '', klappen: ['', '', '', ''], arme: ['', '', '', ''], herz: '', hand: 'feder' });
  const satz = i => { const s = D.saetze[i]; return { ...leer(), klappen: [...s.k], arme: [...s.a], herz: s.h, klein: s.r || '', hand: s.s || 'feder' }; };
  const muster = { ...satz(D.muster.satz), an: D.muster.an, von: D.muster.von }; let T = satz(D.muster.satz), eigen = false, gewaehlt = D.muster.satz;
  try { const e = JSON.parse(sessionStorage.getItem(ENTWURF)); if (e && Array.isArray(e.t.klappen) && Array.isArray(e.t.arme)) { T = { ...leer(), ...e.t }; eigen = !!e.e; gewaehlt = e.s; } } catch (e) {}
  const blattText = t => ({ ...t, fuer: t.an ? U.fuer : '', ziehen: U.ziehen });
  const sichern = () => { try { sessionStorage.setItem(ENTWURF, JSON.stringify({ t: T, e: eigen, s: gewaehlt })); } catch (e) {} };

  // ---------- Bühne ----------
  const wand = neu('canvas'), plaetze = $$('.pp-platz'), L = { art: 'brief', u: 1, phi: [1, 1, 1, 1], bogen: [0, 0, 0, 0], w: 0, d: {}, wende: 0, rolle: 0, dreh: 0, weit: 2.9, neig: .45, x: 0, y: 0, linie: [1, 1, 1, 0], zeige: [0, 0] };
  let B = null, bildA = null, bildB = null, ort = '', lauf = 0, fertig = null; wand.setAttribute('aria-hidden', 'true');
  /* Kamera: weit = Abstand, neig = Blick von schräg (0 = senkrecht), x und y = Mitte */
  const KAM = {
    zu: { weit: 2.95, neig: .46, x: 0, y: -.02 }, auf: { weit: 4.75, neig: .40, x: 0, y: -.5 }, auf2: { weit: 5, neig: .38, x: .45, y: -.48 }, auf3: { weit: 6.7, neig: .34, x: .2, y: 0 }, auf4: { weit: 6.8, neig: .32, x: 0, y: 0 }, rad: { weit: 6.8, neig: .32, x: 0, y: 0 }, flach: { weit: 6.7, neig: .34, x: 0, y: 0 },
    herz: { weit: 3.55, neig: .16, x: 0, y: -.04 }, klappe: { weit: 2.05, neig: .16, x: 0, y: -.24 }, arm: { weit: 2.75, neig: .16, x: .04, y: -.84 }, rueck: { weit: 2.75, neig: .3, x: 0, y: 0 }, bogen: { weit: 7.85, neig: .46, x: 0, y: -.1 }, kiste: { weit: 7.9, neig: .62, x: 0, y: .16 }
  };
  /* Am Rechner steht oben links Text: dort bleibt der Bogen rechts davon und immer ganz im Bild */
  const BREIT = { auf: { weit: 4.9, neig: .40, x: 0, y: -.44 }, auf2: { weit: 5.7, neig: .38, x: .32, y: -.36 }, auf3: { weit: 6.7, neig: .36, x: .24, y: 0 }, auf4: { weit: 7.25, neig: .34, x: 0, y: 0 }, rad: { weit: 7.25, neig: .34, x: 0, y: 0 }, flach: { weit: 7.8, neig: .32, x: 0, y: 0 }, herz: { weit: 7.6, neig: .14, x: 0, y: -.02 } };
  const HANDY = { zu: { weit: 2.72, neig: .46, x: 0, y: -.02 } };   // eigene, flachere Bühne: der geschlossene Brief darf sie füllen
  const FELDER = ['weit', 'neig', 'x', 'y'], kam = k => ort === 'start' && (B.z.schub ? BREIT : HANDY)[k] || KAM[k] || KAM.auf, STUFE = ['zu', 'auf', 'auf2', 'auf3', 'auf4', 'herz'];
  const P4 = a => { const r = [0, 0, 0, 0]; for (let k = 0; k < 4; k++) r[TFPapier.ARM[k]] = a[k]; return r; };   // Klappe 1 bis 4 zu den Armen im Netz
  function male() {
    if (!B || B.verloren()) return; const z = B.z, P = B.P;
    if (L.art === 'brief') { if (L.u < .9995) P.weg('auf', L.u); else P.klappen(P4(L.phi), P4(L.bogen)); } else if (L.art === 'drittel') P.drittel(L.d); else P.weg(L.art, L.w);
    let h = 0; if (L.wende) for (let i = 2; i < P.pos.length; i += 3) if (P.pos[i] > h) h = P.pos[i];
    Object.assign(z, { weit: L.weit * (L.faktor || 1), neig: L.neig, dreh: L.dreh, x: L.x, y: L.y, wende: L.wende, rolle: L.rolle, linie: L.linie, zeige: L.zeige, dicke: h + .004, halb: L.art === 'brief' && L.u > .99 ? .62 : 1.55 }); B.zeichne();
  }

  /* Ein Ablauf ist eine Liste von Teilen [Beginn, Dauer, Funktion(t), Kurve]. Ein neuer Ablauf bringt den laufenden sofort ans Ende */
  function spiele(teile) {
    if (fertig) fertig(); const nr = ++lauf, ende = Math.max(0, ...teile.map(t => t[0] + t[1])), t0 = performance.now(), offen = new Set(teile);
    return new Promise(ok => {
      const schluss = () => { if (fertig !== schluss) return; fertig = null; for (const t of offen) t[2](1); male(); ok(); }; fertig = schluss; if (ruhig() || !B || document.hidden) return schluss();
      const bild = jetzt => { if (nr !== lauf || fertig !== schluss) return; const d = jetzt - t0; for (const t of offen) if (d >= t[0]) { const u = klemm((d - t[0]) / t[1]); t[2]((t[3] || sanft)(u)); if (u >= 1) offen.delete(t); } male(); if (d >= ende) schluss(); else requestAnimationFrame(bild); }; requestAnimationFrame(bild);
    });
  }
  const nach = (feld, ziel) => { let a = null; return t => { if (a === null) a = L[feld]; L[feld] = a + (ziel - a) * t; }; };
  const kamera = (k, ab, ms) => [...FELDER.map(f => [ab, ms, nach(f, kam(k)[f])]), [ab, ms, nach('dreh', 0)]];
  const setzeKamera = k => { FELDER.forEach(f => { L[f] = kam(k)[f]; }); L.dreh = 0; };
  const rolle = (ziel, ab, ms) => [ab, ms, nach('rolle', ziel)];
  const linien = (ziel, ab, ms) => { let a = null; return [ab, ms, t => { a = a || [...L.linie]; L.linie = a.map((x, i) => x + (ziel[i] - x) * t); }]; };
  const jetzt = (ab, f) => { let getan = false; return [ab, 1, () => { if (!getan) { getan = true; f(); } }, lin]; };
  function klappe(k, ziel, ab, ms) { let a = null; return [ab, ms, t => { if (a === null) a = L.phi[k]; L.phi[k] = a + (ziel - a) * t; L.bogen[k] = Math.sin(PI * t) * .95 * (a - ziel) * -1; }, x => x < .5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2]; }
  /* Die Spitze von Klappe 1 steckt unter Klappe 4: die hebt sich kurz an */
  const luepfe = (ab, ms) => [ab, ms, t => { if (L.phi[3] > .5) L.phi[3] = 1 - .11 * Math.sin(PI * klemm(t * 1.1)); }, lin];
  const auf1 = (k, ab, ms) => [...(k === 0 ? [luepfe(ab, ms * .8)] : []), klappe(k, 0, ab + (k === 0 ? ms * .14 : 0), ms), jetzt(ab + 40, () => raschel(.5, .5))];
  const zu1 = (k, ab, ms) => [...(k === 0 ? [luepfe(ab + ms * .25, ms * .95)] : []), klappe(k, 1, ab, ms), jetzt(ab + 40, () => raschel(.45, .4))];
  const rund = (r, ziel) => { let d = (ziel - r) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return r + d; };

  // ---------- Papier rascheln: kurze Rauschkörner, nur nach einem Tippen ----------
  let ton = null, tonAn = true, getippt = false; ['pointerdown', 'keydown'].forEach(a => addEventListener(a, () => { getippt = true; }, { once: true, passive: true }));
  const tonknopf = neu('button', 'pp-ton'); tonknopf.type = 'button'; tonknopf.setAttribute('aria-label', U.ton); tonknopf.title = U.ton; tonknopf.setAttribute('aria-pressed', 'true'); an(tonknopf, 'click', () => { tonAn = !tonAn; tonknopf.setAttribute('aria-pressed', tonAn); if (tonAn) raschel(.4, .5); });
  function raschel(dauer, laut) {
    if (!tonAn || !getippt || ruhig()) return; try {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ton = ton || new A(); if (ton.state === 'suspended') ton.resume(); const n = Math.floor(ton.sampleRate * dauer), p = ton.createBuffer(1, n, ton.sampleRate), d = p.getChannelData(0); let h = 0, g = 0;
      for (let i = 0; i < n; i++) { if (Math.random() < .0022) h = .3 + Math.random() * .7; h *= .9982; const r = Math.random() * 2 - 1; g = .78 * g + .22 * r; d[i] = (r - g) * h * Math.sin(PI * i / n) ** .7; }
      const q = ton.createBufferSource(), f = ton.createBiquadFilter(), v = ton.createGain(); q.buffer = p; f.type = 'bandpass'; f.frequency.value = 3400 + Math.random() * 1200; f.Q.value = .5; v.gain.value = laut * .22; q.connect(f).connect(v).connect(ton.destination); q.start();
    } catch (e) {}
  }

  // ---------- Oben: der Brief zum Aufklappen ----------
  let stufe = 0, zupf = 0;   // stufe: 0 zu, 1 bis 4 Klappen offen, 5 Bogen offen
  const start = { zeile: $('.pp-zeile'), knopf: $('.pp-weiter'), zurueck: $('.pp-zurueck'), selbst: $('.pp-selbst') };
  const zeile = (z, s) => z.replaceChildren(...(s && s < 5 ? [neu('b', '', String(s))] : []), neu('span', '', (s === 0 ? U.tipp : s < 5 ? muster.arme[s - 1] : muster.herz).replace(/\n/g, ' ')));
  {   // Alle Zeilen liegen unsichtbar übereinander: So bleibt der Knopf stehen, wenn man Klappe für Klappe öffnet
    const r = neu('div', 'pp-zeilen'); start.zeile.before(r); r.append(start.zeile, ...[0, 1, 2, 3, 4, 5].map(s => { const g = neu('p', 'pp-zeile pp-geist'); g.setAttribute('aria-hidden', 'true'); zeile(g, s); return g; }));
  }
  function sageStufe() {
    zeile(start.zeile, stufe); start.knopf.textContent = stufe < 4 ? setze(U.oeffne, { n: stufe + 1 }) : stufe === 4 ? U.zieh : U.schreib; start.selbst.hidden = stufe === 5; start.zurueck.hidden = stufe === 0; start.zurueck.textContent = stufe === 5 ? U.zufalten : U.zurueck;
  }
  const naechste = () => { const s = stufe++; if (s === 0) zaehl('aufgeklappt'); if (s === 4) zaehl('ganz offen'); zupf = 9; return s; };
  const aufdrehen = ab => [[ab, 2100, nach('u', 0), x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2], jetzt(ab + 50, () => raschel(1.5, .7))];
  function weiter() {
    if (stufe >= 5) return hin($('#schreiben')); const s = naechste(); let teile;
    if (s < 4) { const dreh = s ? 620 : 0; teile = [...(s ? [rolle(s * PI / 2, 0, dreh)] : []), ...kamera(STUFE[s + 1], 0, dreh + 900), ...auf1(s, dreh + (s ? 260 : 0), 1000)]; }
    else teile = [rolle(2 * PI, 0, 900), ...kamera('rad', 0, 900), ...aufdrehen(950), ...kamera('flach', 900, 1500), ...kamera('herz', 2900, 1100)];
    sageStufe(); return spiele(teile).then(() => { if (stufe === 5) L.rolle = 0; });
  }
  const zufalten = (ab = 0) => [...kamera('rad', ab, 700), [ab + 250, 1500, nach('u', 1)], jetzt(ab + 260, () => raschel(1.2, .6)), ...[3, 2, 1, 0].flatMap((k, i) => zu1(k, ab + 1750 + i * 420, 700)), ...kamera('zu', ab + 1900, 1700)];
  function zurueck() {
    if (stufe === 5) { stufe = 0; sageStufe(); return spiele(zufalten()); }
    const k = --stufe; sageStufe(); return spiele([...zu1(k, 0, 800), rolle((stufe ? stufe - 1 : 0) * PI / 2, 300, 700), ...kamera(STUFE[stufe], 0, 1000)]);
  }
  /* Wer nur schaut, sieht nach einer Weile, wo es aufgeht: die Spitze von Klappe 1 hebt sich */
  function locken() {
    if (zupf >= 3 || stufe || ort !== 'start' || fertig || zug || document.hidden || ruhig()) return; zupf++;
    const heb = (ab, ms, w) => [ab, ms, t => { const s = Math.sin(PI * t) * w; L.phi[0] = 1 - s; L.bogen[0] = s * 2.2; L.phi[3] = 1 - s * .7; }, lin]; spiele([heb(0, 900, .13), heb(980, 700, .07), jetzt(1700, () => { L.phi = [1, 1, 1, 1]; L.bogen = [0, 0, 0, 0]; })]);
  }

  // ---------- Mit der Hand: Klappe ziehen, an den Ecken drehen, um das Papier herumschauen ----------
  let zug = null;
  const RAUS = [[0, -1], [-1, 0], [0, 1], [1, 0]];
  const jeFeld = () => { const r = wand.getBoundingClientRect(); return r.height / (2 * L.weit * (L.faktor || 1) * Math.max(1, r.height / r.width) * Math.tan(13 * PI / 180)); };
  function fasse(x, y) {
    if (!B) return null; const r = wand.getBoundingClientRect(), t = B.treffer(x, y); if (ort === 'falten') return { art: 'schau', x, y, w0: L.dreh, b: r.width };
    if (!t) return null; if (ort === 'werk') return { art: 'tipp', t, x, y }; if (stufe > 4) return null;
    if (stufe === 4) { const m = [r.left + r.width * (.5 + (B.z.schub ? B.z.schub[0] / 2 : 0)), r.top + r.height / 2]; return { art: 'ecken', x, y, m, a: Math.hypot(x - m[0], y - m[1]), e: jeFeld() }; }
    const c = Math.cos(L.rolle), s = Math.sin(L.rolle), v = RAUS[stufe]; return { art: 'klappe', k: stufe, x, y, v: [c * v[0] - s * v[1], -(s * v[0] + c * v[1])], e: jeFeld() };
  }
  /* Gibt true zurück, sobald die Bewegung zum Papier gehört (dann scrollt die Seite nicht) */
  function ziehe(x, y) {
    const g = zug, dx = x - g.x, dy = y - g.y; if (g.art === 'tipp') return false;
    if (!g.los) { if (Math.hypot(dx, dy) < 7) return false; const gut = g.art === 'schau' ? Math.abs(dx) > Math.abs(dy) * 1.2 : g.art === 'klappe' ? dx * g.v[0] + dy * g.v[1] > Math.abs(dx * g.v[1] - dy * g.v[0]) * .7 : Math.hypot(x - g.m[0], y - g.m[1]) > g.a + 3; if (!gut) { g.weg = true; return false; } if (fertig) fertig(); g.los = true; zupf = 9; if (g.art !== 'schau') raschel(.5, .4); }
    if (g.art === 'schau') L.dreh = klemm(g.w0 - dx / g.b * 2.2, -1.1, 1.1);
    else if (g.art === 'klappe') { const p = klemm((dx * g.v[0] + dy * g.v[1]) / (g.e * 1.75)); g.p = p; L.phi[g.k] = 1 - p; L.bogen[g.k] = -.9 * Math.sin(PI * klemm(p * 1.1)); if (g.k === 0) L.phi[3] = 1 - .11 * Math.sin(PI * klemm(p * 3)); }
    else { const p = klemm((Math.hypot(x - g.m[0], y - g.m[1]) - g.a) / (g.e * 1.15)); g.p = p; L.u = 1 - p * .999; }
    male(); return true;
  }
  function lasse(x, y, ms) {
    const g = zug; zug = null; if (!g || g.weg) return; if (!g.los) { if (ms < 600 && Math.hypot(x - g.x, y - g.y) < 9) tippe(g); return; } if (g.art === 'schau') return;
    if (g.art === 'klappe') { if (g.p > .28) { const k = naechste(); sageStufe(); spiele([klappe(k, 0, 0, 260 + 500 * (1 - g.p)), ...kamera(STUFE[k + 1], 0, 900), rolle(rund(L.rolle, k * PI / 2), 120, 800)]); } else spiele([klappe(g.k, 1, 0, 360), [0, 200, nach('dreh', 0)]]); return; }
    if (g.p > .2) { naechste(); sageStufe(); spiele([[0, 500 + 1200 * (1 - g.p), nach('u', 0)], jetzt(20, () => raschel(1, .6)), rolle(rund(L.rolle, 0), 0, 900), ...kamera('flach', 0, 900), ...kamera('herz', 1500, 1000)]); } else spiele([[0, 420, nach('u', 1)]]);
  }
  function tippe(g) {
    if (ort === 'start') { weiter(); return; } if (ort !== 'werk' || !form) return;
    const t = g.t, k = t.klappe, f = L.wende > 1 ? 'an' : L.u < .5 ? 'herz' : k ? (L.phi[k - 1] > .5 ? 'k' : 'a') + (k - 1) : 'herz'; const e = form.elements[f]; if (e) { e.focus({ preventScroll: !klein.matches }); }
  }
  function hand() {
    let t0 = 0; const los = (x, y) => { zug = fasse(x, y); t0 = performance.now(); return zug; };
    an(wand, 'pointerdown', e => { if (e.pointerType === 'touch' || e.button) return; if (los(e.clientX, e.clientY)) { wand.setPointerCapture(e.pointerId); wand.classList.add('zieht'); } });
    an(wand, 'pointermove', e => { if (e.pointerType === 'touch') return; if (zug && !zug.weg) ziehe(e.clientX, e.clientY); else if (!zug) wand.classList.toggle('fass', !!(ort === 'falten' || stufe < 5 && B && B.treffer(e.clientX, e.clientY))); });
    an(wand, 'pointerup', e => { if (e.pointerType === 'touch') return; wand.classList.remove('zieht'); lasse(e.clientX, e.clientY, performance.now() - t0); });
    an(wand, 'pointercancel', e => { if (e.pointerType !== 'touch') { wand.classList.remove('zieht'); lasse(e.clientX, e.clientY, 9999); } });
    an(wand, 'touchstart', e => { if (e.touches.length === 1) los(e.touches[0].clientX, e.touches[0].clientY); else if (zug) { zug.weg = !zug.los; } }, { passive: true });
    an(wand, 'touchmove', e => { if (zug && !zug.weg && ziehe(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
    an(wand, 'touchend', e => { const t = e.changedTouches[0], ms = performance.now() - t0; if (zug && !zug.weg && e.cancelable) e.preventDefault(); lasse(t.clientX, t.clientY, ms); }); an(wand, 'touchcancel', () => { if (zug && zug.los) lasse(0, 0, 9999); zug = null; });
  }

  // ---------- Schreiben: das Papier dreht sich an die Stelle, die gerade beschrieben wird ----------
  const form = $('.pp-form'), F = form.elements, meld = $('.pp-meld'); let vorher = null, uhr = 0;
  function stelleZiel(s) { const k = +s[1]; return s[0] === 'k' ? { u: 1, phi: 1, wende: 0, rolle: k * PI / 2, kam: 'klappe' } : s[0] === 'a' ? { u: 1, phi: 0, wende: 0, rolle: k * PI / 2, kam: 'arm' } : s === 'r' ? { u: 1, phi: 1, wende: PI, rolle: 0, kam: 'rueck' } : s === 'zu' ? { u: 1, phi: 1, wende: 0, rolle: 0, kam: 'zu' } : s === 'rad' ? { u: 1, phi: 0, wende: 0, rolle: 0, kam: 'rad' } : { u: 0, phi: 0, wende: 0, rolle: 0, kam: s === 'ganz' ? 'flach' : 'herz' }; }
  function gehZu(s) {
    const z = stelleZiel(s), t = []; let ab = 0; if (fertig) fertig(); L.art = 'brief'; L.zeige = [0, 0]; L.linie = [1, 1, 1, 0];
    if (L.wende && !z.wende) { t.push([0, 620, nach('wende', 0)]); ab = 560; }
    if (L.u < 1 && z.u === 1) { t.push([ab, 760, nach('u', 1)]); ab += 700; } if (z.phi === 1 || z.u === 1 || L.u === 1) { const f = z.phi ? [3, 2, 1, 0] : [0, 1, 2, 3], m = f.filter(k => L.phi[k] !== z.phi); m.forEach((k, i) => t.push(...(z.phi ? zu1 : auf1)(k, ab + i * 130, 480))); if (m.length) ab += (m.length - 1) * 130 + 440; }
    if (z.u === 0 && L.u > 0) { t.push([ab, 1000, nach('u', 0)]); ab += 900; } if (z.wende && !L.wende) { t.push([ab, 720, nach('wende', PI)]); ab += 660; }
    const ms = Math.max(620, ab); t.push(rolle(rund(L.rolle, z.rolle), 0, ms), ...kamera(z.kam, 0, ms)); return spiele(t);
  }
  /* Felder wachsen mit dem Text; wo der Browser das nicht selbst kann, hilft das Skript */
  const wachse = CSS.supports('field-sizing', 'content') ? () => {} : () => $$('textarea', form).forEach(e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; });
  const STELLE = n => n === 'an' || n === 'klein' ? 'r' : n === 'von' || n === 'herz' ? 'h' : /^[ka][0-3]$/.test(n) ? n : '';
  function fuelle() { F.an.value = T.an; F.von.value = T.von; F.klein.value = T.klein; F.herz.value = T.herz; for (let i = 0; i < 4; i++) { F['k' + i].value = T.klappen[i]; F['a' + i].value = T.arme[i]; } $$('[name=hand]', form).forEach(e => { e.checked = e.value === T.hand; }); $$('[name=satz]', form).forEach(e => { e.checked = +e.value === gewaehlt; }); wachse(); }
  function lies() { T = { an: F.an.value.trim(), von: F.von.value.trim(), klein: F.klein.value.trim(), herz: F.herz.value.trim(), klappen: [0, 1, 2, 3].map(i => F['k' + i].value.trim()), arme: [0, 1, 2, 3].map(i => F['a' + i].value.trim()), hand: ($('[name=hand]:checked', form) || {}).value || 'feder' }; }
  const zu = neu('p', 'pp-meld pp-zulang'); zu.setAttribute('role', 'status');
  function melde(text, knopf, f) { meld.replaceChildren(text ? document.createTextNode(text + ' ') : ''); if (knopf) { const b = neu('button', '', knopf); b.type = 'button'; an(b, 'click', f); meld.append(b); } }
  /* neue Worte: eigene bleiben einen Tipp weit entfernt */
  function nimm(t, nr, text) { const alt = { t: T, s: gewaehlt }; const an_ = T.an, von_ = T.von, war = eigen; if (eigen) vorher = alt; T = { ...t, an: an_, von: von_ }; gewaehlt = nr; eigen = false; fuelle(); neuAufsBlatt(); melde(text, war || nr < 0 ? U.zurueckholen : '', () => { T = alt.t; gewaehlt = alt.s; eigen = true; fuelle(); neuAufsBlatt(); melde(''); }); }
  async function neuAufsBlatt() { sichern(); await schrift(T.hand); if (ort !== 'start') { T_bild(T); male(); } vorschau(); }
  const bald = () => { clearTimeout(uhr); uhr = setTimeout(neuAufsBlatt, 110); };
  an(form, 'input', e => { const n = e.target.name; if (n === 'satz') { nimm(satz(+e.target.value), +e.target.value, U.ersetzt); if (ort === 'werk') gehZu('zu'); zaehl('Vorlage', String(+e.target.value + 1)); return; } if (n === 'papier' || n === 'linien' || n === 'karte') { $('.pp-gut').hidden = !$('[name=karte][value=gutschein]').checked; vorschau(); return; } wachse(); lies(); eigen = eigen || n !== 'hand'; bald(); });
  an(form, 'focusin', e => { const s = STELLE(e.target.name || ''); if (s && ort === 'werk') gehZu(s); }); an(form, 'change', e => { if (e.target.name === 'hand' && ort === 'werk' && L.kam !== 'zu') gehZu('zu'); });
  an($('.pp-neu'), 'click', () => { nimm(leer(), -1, U.geleert); if (ort === 'werk') gehZu('zu'); F.k0.focus(); });
  $$('.pp-worte [data-satz]').forEach(b => an(b, 'click', () => { const i = +b.dataset.satz; nimm(satz(i), i, U.ersetzt); zaehl('Vorlage', String(i + 1)); hin($('#schreiben')); setTimeout(() => ort === 'werk' && gehZu('zu'), 900); }));

  // ---------- Drucken ----------
  const druck = $('.pp-druck'), stand = $('.pp-stand'), danach = $('.pp-danach'), bogen = Object.assign(neu('canvas', 'pp-bogen'), { width: 612, height: 792 }); let werk = null, datei = null, vuhr = 0, sichtbar = false; bogen.setAttribute('aria-hidden', 'true'); druck.insertBefore(bogen, $('.pp-pdf'));
  const skript = u => new Promise((f, w) => { const s = neu('script'); s.src = ORT + u + (D.v ? '?v=' + D.v : ''); s.onload = f; s.onerror = w; document.head.append(s); });
  const drucker = () => werk = werk || (async () => { if (!window.TFDruck) await skript('druck.js'); const [A, C] = await Promise.all([bildA && bildA.naturalWidth > 2000 ? bildA : lade('innen_2304.webp'), bildB && bildB.naturalWidth > 2000 ? bildB : lade('aussen_2304.webp')]); return TFDruck.Drucker(D, { A, B: C }, ORT); })().catch(e => { werk = null; throw e; });
  const wahl = () => ({ papier: ($('[name=papier]:checked', form) || {}).value || 'a4', linien: F.linien.checked, karten: $$('[name=karte]:checked', form).map(e => e.value) });
  function vorschau() { datei = null; if (!sichtbar) return; clearTimeout(vuhr); vuhr = setTimeout(async () => { try { const d = await drucker(); await schrift(T.hand); await d.seite(1, blattText(T), wahl(), 72, bogen); } catch (e) { bogen.hidden = true; } }, 160); }
  new IntersectionObserver((l, o) => { if (l.some(e => e.isIntersecting)) { sichtbar = true; vorschau(); o.disconnect(); } }, { rootMargin: '500px' }).observe(druck);
  an(form, 'submit', async e => {
    e.preventDefault(); lies(); sichern(); const k = $('.pp-pdf'); if (k.disabled) return; k.disabled = true; danach.hidden = true; stand.textContent = U.laeuft; zaehl('PDF', wahl().papier);
    try {
      const d = await drucker(); await schrift(T.hand); const blob = await d.pdf(blattText(T), wahl(), klein.matches && (navigator.deviceMemory || 4) < 4 ? 220 : 300), name = D.pdf.datei + '.pdf', a = $('a', danach); if (a.href.startsWith('blob:')) URL.revokeObjectURL(a.href);
      a.href = URL.createObjectURL(blob); a.download = name; a.click(); stand.textContent = U.fertig; datei = new File([blob], name, { type: 'application/pdf' }); $('.pp-teilen').hidden = !(navigator.canShare && navigator.canShare({ files: [datei] })); danach.hidden = false;
    } catch (x) { stand.textContent = U.fehler; if (window.console) console.warn(x); } k.disabled = false;
  });
  an($('.pp-teilen'), 'click', () => { if (datei) navigator.share({ files: [datei], title: D.pdf.titel }).catch(() => {}); });

  // ---------- Mitfalten ----------
  const falt = { liste: $$('.pp-schritte > li'), nr: 0, zahl: $('.pp-nr'), vor: $('.pp-vor'), rueck: $('.pp-rueck'), wieder: $('.pp-wieder'), text: $('.pp-jetzt') };
  const flach = () => { Object.assign(L, { art: 'drittel', d: {}, u: 0, phi: [0, 0, 0, 0], bogen: [0, 0, 0, 0], wende: 0, rolle: 0, zeige: [0, 0] }); };
  const drittel = (feld, von, bis, ab, ms) => [ab, ms, t => { L.art = 'drittel'; L.d = { ...L.d, [feld]: von + (bis - von) * t }; }];
  const weg = (art, von, bis, ab, ms, kurve) => [ab, ms, t => { L.art = art; L.w = von + (bis - von) * t; }, kurve];
  const knister = (ab, d, l) => jetzt(ab, () => raschel(d, l));
  /* a() stellt den Zustand vor dem Schritt her, t() ist die Bewegung, v und k die Kamera davor und danach */
  /* HALT: die eine Haltung, die den Schritt erklärt, für alle, die sich weniger Bewegung wünschen */
  const HALT = [{ zeige: [1, 0], linie: [0, 0, 0, 1] }, { d: { links: .66 } }, { d: { unten: .66 } }, { art: 'ecken', w: .62 }, { art: 'rand', w: .5, wende: PI, zeige: [0, 3], linie: [1, 1, 1, 0] }, { art: 'schachtel', w: .92, wende: 0 }, { art: 'dreh', w: .5 }, { phi: [.12, .62, 1, 1], bogen: [-.3, -.7, 0, 0] }, { wende: PI }];
  const SCHRITTE = [
    { a() { flach(); L.linie = [0, 0, 0, 0]; }, k: 'bogen', t: () => [linien([0, 0, 0, 1], 200, 300), jetzt(200, () => { L.zeige = [1, 0]; }), knister(100, .4, .3)] },
    { a() { flach(); L.linie = [0, 0, 0, 0]; }, k: 'bogen', t: () => [drittel('links', 0, 1, 200, 1100), knister(260, .8, .5), drittel('rechts', 0, 1, 1200, 1100), knister(1260, .8, .5), linien([.5, 0, 0, 0], 2300, 200), drittel('rechts', 1, 0, 2900, 900), drittel('links', 1, 0, 3600, 900), knister(3000, 1, .4)] },
    { a() { flach(); L.linie = [.5, 0, 0, 0]; }, k: 'bogen', t: () => [drittel('unten', 0, 1, 200, 1100), knister(260, .8, .5), drittel('oben', 0, 1, 1200, 1100), knister(1260, .8, .5), linien([1, 0, 0, 0], 2300, 200), drittel('oben', 1, 0, 2900, 900), drittel('unten', 1, 0, 3600, 900), knister(3000, 1, .4)] },
    { a() { flach(); L.linie = [1, 0, 0, 0]; L.zeige = [2, 0]; }, k: 'bogen', t: () => [weg('ecken', 0, 1, 900, 1300), knister(950, 1, .5), linien([1, 1, 0, 0], 1700, 500), weg('ecken', 1, 0, 2700, 1100)] },
    { a() { flach(); L.linie = [1, 1, 0, 0]; }, k: 'bogen', t: () => [[200, 1300, t => { L.art = 'drittel'; L.d = {}; L.wende = PI * t; }], knister(300, .9, .5), jetzt(1550, () => { L.zeige = [0, 3]; }), weg('rand', 0, 1, 2300, 1300), knister(2350, 1, .5), linien([1, 1, 1, 0], 3100, 500), weg('rand', 1, 0, 4100, 1100)] },
    { a() { flach(); L.linie = [1, 1, 1, 0]; L.wende = PI; }, k: 'kiste', v: 'bogen', t: () => [[200, 1200, t => { L.wende = PI * (1 - t); }], knister(300, .8, .4), weg('schachtel', 0, 1, 1500, 2000), knister(1600, 1.6, .5)] },
    { a() { flach(); L.linie = [1, 1, 1, 0]; L.art = 'schachtel'; L.w = 1; }, k: 'rad', v: 'kiste', t: () => [weg('dreh', 0, 1, 500, 2900), knister(600, 2.4, .6)] },
    { a() { Object.assign(L, { art: 'brief', u: 1, phi: [0, 0, 0, 0], bogen: [0, 0, 0, 0], wende: 0, rolle: 0, zeige: [0, 0], linie: [1, 1, 1, 0] }); }, k: 'zu', v: 'rad', t: () => [...zu1(3, 500, 900), ...zu1(2, 1500, 900), ...zu1(1, 2500, 900), ...zu1(0, 3600, 1200)] },
    { a() { Object.assign(L, { art: 'brief', u: 1, phi: [1, 1, 1, 1], bogen: [0, 0, 0, 0], wende: 0, rolle: 0, zeige: [0, 0], linie: [1, 1, 1, 0] }); }, k: 'rueck', v: 'zu', t: () => [[400, 1300, nach('wende', PI)], knister(500, .7, .5)] }
  ];
  function schritt(i, still) {
    falt.nr = i = klemm(i, 0, SCHRITTE.length - 1); const s = SCHRITTE[i], li = falt.liste[i], h = $('h3', li).cloneNode(true); $('b', h).remove(); falt.zahl.textContent = setze(U.schritt, { n: i + 1, m: SCHRITTE.length }); falt.text.replaceChildren(neu('h3', '', h.textContent.trim()), neu('p', '', $('p', li).textContent));
    falt.rueck.disabled = i === 0; falt.vor.textContent = i === SCHRITTE.length - 1 ? U.vonvorn : U.weiter; if (ort !== 'falten' || !B) return;
    if (fertig) fertig(); s.a(); if (ruhig()) { Object.assign(L, HALT[i]); setzeKamera(i === 7 ? 'auf2' : s.k); male(); return; } setzeKamera(s.v || s.k); male(); if (still) return; const teile = s.t(), ende = Math.max(...teile.map(t => t[0] + t[1])); return spiele([...teile, ...(s.v ? kamera(s.k, 300, Math.max(900, ende - 500)) : [])]);
  }
  /* Beim Falten sind die Hände beschäftigt: solange der Abschnitt zu sehen ist, bleibt der Bildschirm an */
  let wach = null; async function wachen(ja) { try { if (ja && !wach && navigator.wakeLock) { wach = await navigator.wakeLock.request('screen'); an(wach, 'release', () => { wach = null; }); } else if (!ja && wach) { wach.release(); wach = null; } } catch (e) { wach = null; } }
  an(document, 'visibilitychange', () => { if (!document.hidden && ort === 'falten') wachen(true); });

  // ---------- Wo die Bühne gerade steht ----------
  function stell(p) {   // die eine Leinwand zieht in den Abschnitt um, der zu sehen ist
    const n = p.dataset.platz; if (!B || ort === n) return; const vorher_ = ort; if (fertig) fertig(); if (zug) zug = null; ort = n; p.append(wand, tonknopf); plaetze.forEach(x => x.classList.toggle('lebt', x === p)); passe(); wachen(n === 'falten'); L.dreh = 0;
    if (n === 'start') { T_bild(muster); Object.assign(L, { art: 'brief', zeige: [0, 0], linie: [1, 1, 1, 0], bogen: [0, 0, 0, 0], wende: 0 }); stufeSofort(); }
    else if (n === 'werk') { T_bild(T); if (vorher_ !== 'werk') { Object.assign(L, { art: 'brief', u: 1, phi: [1, 1, 1, 1], bogen: [0, 0, 0, 0], wende: 0, rolle: 0, zeige: [0, 0], linie: [1, 1, 1, 0] }); setzeKamera('zu'); } male(); }
    else { T_bild(T.an || T.von ? T : { ...T, an: muster.an, von: muster.von }); schritt(falt.nr, true); }   // ohne Namen stünde die Rückseite leer da
  }
  function stufeSofort() { const s = stufe; Object.assign(L, { u: s === 5 ? 0 : 1, phi: [0, 1, 2, 3].map(k => s > k ? 0 : 1), rolle: s && s < 5 ? (s - 1) * PI / 2 : 0 }); setzeKamera(STUFE[s]); male(); }
  /* Ab 860 px steht der Text links (bis 47 % der Breite) und der Brief daneben: je schmaler das Fenster, desto weiter rückt die Kamera ab */
  function passe() {
    if (!B || !wand.parentNode) return; B.groesse(); const r = wand.parentNode.getBoundingClientRect(), w = r.width / Math.max(1, r.height), z = B.z; L.faktor = 1; z.schub = null; z.rand = [.5, .5, .78, .78]; if (ort !== 'start') return;
    if (!matchMedia('(min-width:860px)').matches) { z.rand = [.5, .5, .72, .66]; return; }
    const s = Math.max(.42, Math.min(.48, .2 + (w - 1.25) * .4)); z.schub = [s, 0]; L.faktor = 1.06 * Math.max(1, .9 / (w * .53)); z.rand = [.5 + s / 2, .5, .78, .86];
  }
  const HAUT = {};
  function T_bild(t) {   // Worte aufs Papier; gezeichnet wird nur, was sich geändert hat
    if (!B || !bildA) return; const a = JSON.stringify([t.hand, t.herz, t.von]), b = JSON.stringify([t.hand, t.an, t.klein, t.klappen, t.arme]), n = B.fein;
    for (const [s, w, bild] of [['A', a, bildA], ['B', b, bildB]]) if (HAUT[s] !== w) { HAUT[s] = w; const c = B.leinen[s] = B.leinen[s] || Object.assign(document.createElement('canvas'), { width: n, height: n }); HAUT['l' + s] = TFBlatt.male(c.getContext('2d'), s, n, bild, blattText(t)); B.textur(s, c); }
    if (t === T) zuLang([...(HAUT.lA || []), ...(HAUT.lB || [])]);
  }
  function zuLang(l) { ['an', 'klein', 'herz', 'k0', 'k1', 'k2', 'k3', 'a0', 'a1', 'a2', 'a3'].forEach(n => F[n].classList.toggle('zulang', l.includes(n))); if (!l.length) { zu.remove(); return; } const e = F[l.includes(document.activeElement.name) ? document.activeElement.name : l[0]], o = e.closest('li,label,.pp-feld'); if (zu.previousElementSibling !== o) o.after(zu); if (!zu.textContent) zu.textContent = U.zulang; }
  const FAM = { feder: 'TF Feder', schraeg: 'TF Schraeg', schwung: 'TF Schwung', flink: 'TF Flink', schule: 'TF Schule' }, geladen = {};
  const schrift = h => geladen[h] = geladen[h] || Promise.all([document.fonts.load(`40px "${FAM[h] || FAM.feder}"`), document.fonts.load('700 20px "Playfair Display"')]).catch(() => {});

  // ---------- Los ----------
  /* Kein WebGL: Vorlagen, Formular und PDF gehen trotzdem, statt der Bühne zeigen die neun Bilder den Weg */
  function ohne3d() { document.documentElement.classList.add('ohne3d'); if (location.hash === '#falten') $('#schritte').scrollIntoView(); }
  async function los() {
    if (!window.TFPapier) return ohne3d(); const wenig = klein.matches || (navigator.deviceMemory || 8) < 4;
    const [d, a, b, g, t] = await Promise.all([fetch(ORT + 'falten.json').then(r => r.json()), lade(wenig ? 'innen_1536.webp' : 'innen_2304.webp'), lade(wenig ? 'aussen_1536.webp' : 'aussen_2304.webp'), lade('papier.webp'), lade('tisch.webp'), schrift(muster.hand), schrift(T.hand)]);
    bildA = a; bildB = b; plaetze[0].append(wand); B = TFPapier.Buehne(wand, d, { schatten: wenig ? 768 : 1280, halten: !!window.PRUEFUNG }); if (!B) { wand.remove(); ohne3d(); return; }
    B.fein = wenig ? 1536 : 2304; B.leinen = {}; B.textur('G', g, true); B.textur('T', t); hand();
    const sicht = new Map(), io = new IntersectionObserver(l => { l.forEach(e => sicht.set(e.target, e.intersectionRatio * e.boundingClientRect.height)); const p = plaetze.reduce((x, y) => (sicht.get(y) || 0) > (sicht.get(x) || 0) ? y : x); if (sicht.get(p) > 40) stell(p); }, { threshold: [0, .1, .25, .4, .55, .7, .85, 1] });
    stell(plaetze[0]); plaetze.forEach(p => io.observe(p)); new ResizeObserver(() => { passe(); male(); }).observe(wand); setTimeout(locken, 2400); setInterval(locken, 6500); return true;
  }
  /* US Letter oder A4: Das Land in der Browsersprache weiß es genauer als die Sprache der Seite */
  const land = ((navigator.language || '').match(/-([a-z]{2}|419)$/i) || [])[1]; if (land) $(`[name=papier][value=${/^(US|CA|MX|GT|HN|SV|NI|CR|PA|CO|VE|CL|DO|PR|PH|419)$/i.test(land) ? 'letter' : 'a4'}]`, form).checked = true;
  if (wahl().papier === 'a4') Object.assign(bogen, { width: 595, height: 842 });   // gleich die richtige Höhe, sonst rückt beim ersten Zeichnen alles darunter weiter
  /* Store-App: kein Hinweis auf Gutscheine, die es nur im Web zu kaufen gibt (gleiche Merkmale wie in lp/geschenk.js) */
  let app = /[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || ''); try { app = app || sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
  if (app) $('[name=karte][value=gutschein]').closest('label').hidden = true;
  sageStufe(); fuelle(); $('.pp-gut').hidden = !$('[name=karte][value=gutschein]').checked; an(start.knopf, 'click', weiter); an(start.zurueck, 'click', zurueck);
  an(falt.vor, 'click', () => { zaehl('Schritt', String(falt.nr + 1)); schritt(falt.nr === SCHRITTE.length - 1 ? 0 : falt.nr + 1); }); an(falt.rueck, 'click', () => schritt(falt.nr - 1)); an(falt.wieder, 'click', () => schritt(falt.nr)); falt.liste.forEach((l, i) => an($('button', l), 'click', () => { hin($('#falten')); setTimeout(() => schritt(i), ruhig() ? 60 : 700); })); schritt(0, true);
  window.TFFalt = { L, KAM, HANDY, D, male, spiele, schritt, weiter, zurueck, gehZu, stell, T_bild, stufeSofort, blattText, satz, muster, drucker, schrift, plaetze, stufe(s) { stufe = s; sageStufe(); }, fertig() { if (fertig) fertig(); }, get T() { return T; }, set T(t) { T = t; }, get B() { return B; }, get ort() { return ort; }, get zahl() { return stufe; } };   // für die Prüfungen, die Standbilder und die fertigen Vorlagen
  window.TFFalt.bereit = los().catch(e => { ohne3d(); if (window.console) console.warn('Faltbrief:', e.message); });
})();
