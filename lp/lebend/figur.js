/* Truth Files · Lebendes Porträt
   Ein <canvas> ersetzt das Porträtbild. Grundlage ist das Gemälde selbst; dazu kommen je Figur ein Blatt mit
   Mund- und Augenteilen (…_teile.webp) und ein Bewegungsgitter für den Kopf (….json).
   …_grund.webp (wenn gd in der json steht) trennt Figur und Hintergrund: Nur die Figur bewegt sich, das Gemälde dahinter steht still.
   Mit opt.frei bleibt der Hintergrund ganz weg (durchsichtig), unten und an den Schultern hält die Figur still: So steht sie als Mensch in einem begehbaren Raum (lp/tatort).
   figur.spiele({dauer, spur, regie}) spricht eine Aufnahme, die Zeit kommt je Bild von außen: figur.bild(sekunden).
   spur ist die Lautspur (siehe LAUT). Ohne spur folgt der Mund figur.live = {o, w, e} aus dem Klang (hoerer).
   b ist die Betonungsspur (siehe betont): Kopf, Brauen, Blick und Atem folgen der Sprachmelodie. Fehlt sie, wird sie aus der Lautspur geschätzt. */
const RA=['r','m','b'], ST=[-.2,.03,.22,.42,.66,.96], MU=[...RA.flatMap(b=>ST.map((x,i)=>b+i)),'laech','bitter'], NM=8, MI=['ernst','hart','zorn','trauer','schreck','angst','kalt','spott','grueb'], AU=['lid1','lid2','gl','gr','gu',...MI,'hoch','skepl','skepr','freu','zug'], NA=8;
const VS=`attribute vec2 p,y,n,r,o;uniform vec3 k,zo;uniform vec2 s;uniform vec3 b;varying vec2 u,x;
/* Kopf auf dem Hals (y n r, auf der Kleidung null), Schultern beim Atmen (b.x), dann der ganze Oberkörper als EIN Stück um die Hüfte weit unter dem Bild (b.y) */
void main(){u=p/s;vec2 q=p+o+y*k.x+n*k.y+r*k.z;q.y-=b.x*mix(.45,1.,smoothstep(.34,.6,u.y))*smoothstep(1.08,.6,u.y);vec2 h=vec2(360.,1555.),d=q-h;q=h+d+vec2(-d.y,d.x)*b.y;q=(q-zo.xy)*zo.z+zo.xy;
#ifdef FREI
q=mix(p,q,(1.-smoothstep(.74,.97,u.y))*mix(1.,smoothstep(0.,.14,u.x)*(1.-smoothstep(.86,1.,u.x)),smoothstep(.45,.6,u.y)));
#endif
x=q/s;gl_Position=vec4(q.x/s.x*2.-1.,1.-q.y/s.y*2.,0,1);}`;
const FS=`precision highp float;varying vec2 u,x;uniform sampler2D B,T,F,H,V,E;uniform float gd,vm;uniform vec2 s,ts;uniform vec4 c,mb,ab;uniform vec2 mn,an,mz,mo[8],ao[8],lo[2];uniform float mw[8],mi[8],aw[8],ai[8],ef;uniform vec4 l;
#ifdef NETZ
uniform sampler2D N;
#endif
uniform float l2,li,le;
#ifdef RAUCH
uniform sampler2D R;uniform vec4 rr;uniform vec3 rf;
#endif
float m(vec2 q,vec2 g){vec2 a=q/g,e=min(a,1.-a);vec2 f=smoothstep(0.,.17,e);return f.x*f.y;}
vec3 t(vec2 o,vec2 q){return texture2D(T,(o+q)/ts).rgb;}
/* H: links der Hintergrund (am Rand der Figur nach innen weitergemalt), rechts der Freisteller. a = Anteil der Figur, h = Hintergrund an fester Stelle */
vec2 z(vec2 q,float o){return vec2((clamp(q.x,.002,.998)+o)*.5,q.y);}
float a(vec2 q){return clamp((texture2D(H,z(q,1.)).g-.02)*1.042,0.,1.);}
vec3 h(vec2 q){return mix(texture2D(B,q).rgb,texture2D(H,z(q,0.)).rgb,smoothstep(0.,.1,a(q)));}
/* Hintergrund an fester Stelle, davor der Rauch und davor die Figur */
#ifdef RAUCH
vec3 hx(){vec3 k=h(x);vec2 q=(x*s-rr.xy)/rr.zw,e=min(q,1.-q);if(min(e.x,e.y)>0.){float d=texture2D(R,q).r*smoothstep(0.,.07,min(e.x,e.y))*(.82+k.g*.9);k=mix(k,rf,1.-exp(-2.2*d));}return k;}
#define HX hx()
#else
#define HX h(x)
#endif
void main(){vec3 k=texture2D(B,u).rgb;vec2 f=(u*s-c.xy)/c.z*512.,J=vec2(0);vec2 q=f-mb.xy;float jm=0.;
if(q.x>0.&&q.y>0.&&q.x<mb.z&&q.y<mb.w){
/* Erst die Lage der Lippen mitteln, dann jede Form dorthin ziehen: so gibt es zwischen zwei Mundformen keine doppelten Lippen */
vec2 h=(q/mb.zw*23.+.5)/24.,g[8],D=vec2(0);float r=1.;for(int i=0;i<8;i++){g[i]=vec2(0);if(mw[i]>.004){g[i]=(texture2D(F,vec2((mi[i]+h.x)/20.,h.y)).rg*255.-128.)/4.;D+=g[i]*mw[i];r-=mw[i];}}
/* Lächeln und Bitterkeit bleiben auch beim Sprechen in den Mundwinkeln */
if(mz.x+mz.y>.004)D+=((texture2D(F,vec2((18.+h.x)/20.,h.y)).rg*255.-128.)*mz.x+(texture2D(F,vec2((19.+h.x)/20.,h.y)).rg*255.-128.)*mz.y)/4.;
vec3 d=vec3(0);
#ifdef NETZ
/* an den Lippen gilt das Netz, zu Kinn, Hals und Kragen hin geht es in das feinere Bewegungsfeld über */
vec4 nz=texture2D(N,q/mb.zw);if(nz.a<.996){
#endif
if(r>.004)d=t(mn,clamp(q-D,vec2(-1),mb.zw+1.))*r;for(int i=0;i<8;i++)if(mw[i]>.004)d+=t(mo[i],clamp(q+g[i]-D,vec2(-1),mb.zw+1.))*mw[i];
#ifdef NETZ
}d=mix(d,nz.rgb,nz.a);
#endif
jm=m(q,mb.zw)*l2;J=D*jm;k=mix(k,d,jm);}
q=f-ab.xy;if(q.x>0.&&q.y>0.&&q.x<ab.z&&q.y<ab.w){/* Wie beim Mund: erst Brauen, Lider und Augäpfel an ihren Platz schieben, dann die Unterschiede dazugeben. So gleitet jede Miene in jeder Stärke */
vec2 h=(q/ab.zw*23.+.5)/24.,g[8],D=vec2(0),M=vec2(0);for(int i=0;i<8;i++){g[i]=vec2(0);if(aw[i]>.004&&ef>0.){g[i]=(texture2D(E,vec2((ai[i]+h.x)/19.,h.y)).rg*255.-128.)/4.;D+=g[i]*aw[i];if(ai[i]>4.5)M+=g[i]*aw[i];}}
vec3 n=t(an,clamp(q-D,vec2(-1),ab.zw+1.)),d=vec3(0),u0=n,u1=n;for(int i=0;i<8;i++)if(aw[i]>.004){vec3 w=t(ao[i],clamp(q+g[i]-D,vec2(-1),ab.zw+1.));d+=(w-n)*aw[i];u0=min(u0,w);u1=max(u1,w);}
/* nie heller oder dunkler als die beteiligten Bilder: zwei gesenkte Lider ergeben kein drittes */
d=clamp(n+d,u0,u1)-n;M=clamp(q-M,vec2(-1),ab.zw+1.);
vec3 e=mix(n+d,mix(t(lo[0],M),t(lo[1],M),clamp(li*2.-1.,0.,1.)),clamp(li*2.,0.,1.)*smoothstep(le-.17,le-.05,M.y/ab.w));k=mix(k,e,m(q,ab.zw)*l2);}
/* Der Umriss geht mit dem Kiefer mit (J). Wo eine Mundform trotzdem über ihn hinausragt, blendet sie weich in den Hintergrund, sonst entsteht eine gezackte Kante */
#ifdef FREI
/* Farbe der Figur ohne den gemalten Grund, dazu ihr Anteil als Deckung */
{float w=a(u-J*c.z/512./s),e=smoothstep(0.,.85,w),d=clamp((w-.08)*1.19,0.,1.),j=clamp(jm*4.,0.,1.),A=mix(d,e,j);k=mix(max(k-(1.-w)*h(u),0.)*(d/max(w,.004)),k*e,j)*l.z;gl_FragColor=vec4(min(k,vec3(A)),A);return;}
#endif
if(gd>0.){float w=a(u-J*c.z/512./s);vec3 g=HX;k=w<.004?g:mix(k+(1.-w)*(g-h(u)),mix(g,k,smoothstep(0.,.85,w)),clamp(jm*4.,0.,1.));}
if(vm>0.)k=mix(k,texture2D(V,x).rgb,vm);
float g2=distance(x,l.xy);k*=l.z+l.w*exp(-g2*g2*5.);gl_FragColor=vec4(k,1);}`;
/* ---- Lippen ---- Der Mund wird vorab in ein kleines Bild gemalt: ein Netz, dessen Punkte in jeder Mundform auf derselben Stelle der Lippen liegen (J.ln).
   So decken sich die Lippen beim Übergang genau. Im offenen Mund stehen die oberen Zähne fest am Schädel, die unteren gehen mit dem Kiefer (J.zn = Blatt mit oberen Zähnen, Mundhöhle und Deckung).
   e = Abstand zur Ober- und zur Unterlippe in Bildpunkten */
const VL=`attribute vec4 g,a,b,c,d;attribute vec2 e;uniform vec2 mb;varying vec4 A,B,C,D,R;varying vec2 E;void main(){A=a;B=b;C=c;D=d;R=g;E=e;gl_Position=vec4(g.xy/mb*2.-1.,0,1);}`;
const FL=`precision highp float;varying vec4 A,B,C,D,R;varying vec2 E;uniform sampler2D T,Z;uniform vec2 ts,mb,mn,mo[8],kf;uniform vec4 zo;uniform float mw[8],st;
vec3 t(vec2 o,vec2 q){return texture2D(T,(o+clamp(q,vec2(-1),mb+1.))/ts).rgb;}
vec3 z(float i,vec2 q){return texture2D(Z,vec2((clamp(q.x,.004,.996)+i)/3.,clamp(q.y,.01,.99))).rgb;}
void main(){vec3 k=vec3(0);float r=1.;
if(mw[0]>.004){k+=t(mo[0],A.xy)*mw[0];r-=mw[0];}if(mw[1]>.004){k+=t(mo[1],A.zw)*mw[1];r-=mw[1];}if(mw[2]>.004){k+=t(mo[2],B.xy)*mw[2];r-=mw[2];}if(mw[3]>.004){k+=t(mo[3],B.zw)*mw[3];r-=mw[3];}
if(mw[4]>.004){k+=t(mo[4],C.xy)*mw[4];r-=mw[4];}if(mw[5]>.004){k+=t(mo[5],C.zw)*mw[5];r-=mw[5];}if(mw[6]>.004){k+=t(mo[6],D.xy)*mw[6];r-=mw[6];}if(mw[7]>.004){k+=t(mo[7],D.zw)*mw[7];r-=mw[7];}
if(r>.004)k+=t(mn,R.zw)*r;
if(st>0.){vec2 q=(R.xy-zo.xy)/zo.zw;float H=E.x+E.y,i=smoothstep(.2,1.8,min(E.x,E.y))*st,a=z(2.,q).g;
float w=smoothstep(7.,32.,H);vec3 n=mix(z(1.,q-(kf+vec2(0.,(1.-w)*5.))/zo.zw)*mix(.32,.94,w),z(0.,q)*mix(.6,1.,smoothstep(0.,6.,E.x)),a)*mix(.55,1.,smoothstep(2.,12.,H));k=mix(k,n,i);}
gl_FragColor=vec4(k,1.+min(E.x,0.));}`;
class Lippen{
 constructor(G,J,sh,zb){const L=J.ln,r=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer,P=this.P=G.createProgram(),V=this.V=L.n;this.G=G;this.J=J;this.p=new Int16Array(r(L.p));this.h=L.h;this.i=L.i;const I=new Uint16Array(r(L.t));this.n=I.length;
  G.attachShader(P,sh(G.VERTEX_SHADER,VL));G.attachShader(P,sh(G.FRAGMENT_SHADER,FL));['g','a','b','c','d','e'].forEach((x,i)=>G.bindAttribLocation(P,i,x));G.linkProgram(P);G.useProgram(P);
  this.U={};for(let i=0,n=G.getProgramParameter(P,G.ACTIVE_UNIFORMS);i<n;i++){const x=G.getActiveUniform(P,i).name.replace('[0]','');this.U[x]=G.getUniformLocation(P,x)}
  this.v=new Float32Array(V*22);this.vb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,this.vb);G.bufferData(G.ARRAY_BUFFER,this.v,G.DYNAMIC_DRAW);this.ib=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,I,G.STATIC_DRAW);
  const w=this.b=J.mb[2]*2,h=this.ho=J.mb[3]*2,tx=(i,f)=>{G.activeTexture(G.TEXTURE0+i);const x=G.createTexture();G.bindTexture(G.TEXTURE_2D,x);f();for(const[a,v]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,v);return x};
  const x=tx(6,()=>G.texImage2D(G.TEXTURE_2D,0,G.RGBA,w,h,0,G.RGBA,G.UNSIGNED_BYTE,null));this.fb=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,this.fb);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,x,0);G.bindFramebuffer(G.FRAMEBUFFER,null);
  this.z=zb&&J.zn;if(this.z)tx(7,()=>G.texImage2D(G.TEXTURE_2D,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,zb));
  const U=this.U;G.uniform1i(U.T,1);G.uniform1i(U.Z,this.z?7:1);G.uniform2f(U.ts,J.W,J.H);G.uniform2f(U.mb,J.mb[2],J.mb[3]);G.uniform2f(U.mn,...J.mu.n);if(this.z)G.uniform4f(U.zo,...J.zn.o)}
 /* M = [[Form, Gewicht], …], z = Lächeln und Bitterkeit in den Mundwinkeln */
 male(M,z){const{G,U,V,v,p,h}=this,F=M.map(x=>MU.indexOf(x[0])+1),W=M.map(x=>x[1]),r=1-W.reduce((a,b)=>a+b,0),X=new Float32Array(V*2);
  for(let i=0;i<V*2;i++){let s=p[i]*r;for(let f=0;f<F.length;f++)s+=p[F[f]*V*2+i]*W[f];if(z[0]>.004)s+=(p[19*V*2+i]-p[i])*z[0];if(z[1]>.004)s+=(p[20*V*2+i]-p[i])*z[1];X[i]=s/16}
  for(let i=0,o=0;i<V;i++,o+=22){v[o]=X[i*2];v[o+1]=X[i*2+1];v[o+2]=p[i*2]/16;v[o+3]=p[i*2+1]/16;for(let f=0;f<8;f++){const k=f<F.length?F[f]*V*2+i*2:0;v[o+4+f*2]=p[k]/16;v[o+5+f*2]=p[k+1]/16}v[o+20]=i<h*6?0:-1;v[o+21]=0}
  let H=0;for(let j=1;j<h;j++){const u=h+j,d=Math.max(0,X[u*2+1]-X[j*2+1]);v[j*22+21]=d;v[u*22+20]=d;H=Math.max(H,d)}
  G.useProgram(this.P);G.bindFramebuffer(G.FRAMEBUFFER,this.fb);G.viewport(0,0,this.b,this.ho);G.disable(G.SCISSOR_TEST);
  G.bindBuffer(G.ARRAY_BUFFER,this.vb);G.bufferSubData(G.ARRAY_BUFFER,0,v);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib);
  for(let i=0;i<6;i++){G.enableVertexAttribArray(i);G.vertexAttribPointer(i,i<5?4:2,G.FLOAT,false,88,i*16)}
  G.uniform2fv(U.mo,Array.from({length:NM},(_,i)=>this.J.mu[M[i]?M[i][0]:'n']).flat());G.uniform1fv(U.mw,Array.from({length:NM},(_,i)=>M[i]?M[i][1]:0));
  G.uniform1f(U.st,0);G.drawElements(G.TRIANGLES,this.n-this.i,G.UNSIGNED_SHORT,this.i*2);
  if(this.z){const u=(h+h/2)*2,q=this.J.zn;G.uniform1f(U.st,glatt((H-1.5)/3.5));G.uniform2f(U.kf,X[u]-q.k[0],X[u+1]-q.k[1])}
  G.drawElements(G.TRIANGLES,this.i,G.UNSIGNED_SHORT,0);G.bindFramebuffer(G.FRAMEBUFFER,null)}
}
/* ---- Rauch ---- Von der Glut steigt ein Band aus feinen Fäden auf. Jeder Faden besteht aus Punkten, die nacheinander an der Spitze entstehen und mit der Luft steigen:
   Bewegt sich die Hand, wandert der Bogen im Rauch mit nach oben. J.ra = {p Glut, r Feld, b dasselbe Feld im Gemälde ohne Rauch, f Farbe, s Stärke, w Breite der Glut, n Neigung}.
   Zuerst steht der gemalte Rauch da. Er zieht nach oben ab, während der bewegte von der Glut her nachwächst. */
const VR=`attribute vec4 g;uniform vec4 r;varying vec2 k;void main(){k=g.zw;gl_Position=vec4((g.xy-r.xy)/r.zw*2.-1.,0,1);}`;
const FRA=`precision highp float;varying vec2 k;uniform sampler2D M;uniform float m;void main(){float a=1.-k.x*k.x;gl_FragColor=vec4(m>0.?(k.y>1.||k.y<0.?0.:texture2D(M,k).r)*m:a*a*k.y);}`;
class Rauch{
 constructor(G,J,sh,b,klar){const R=this.R=J.ra,[x,y,w,h]=R.r,P=this.P=G.createProgram(),S=this.S=16,N=this.N=132;this.G=G;
  Object.assign(this,{x:new Float32Array(S*N),y:new Float32Array(S*N),z:new Float32Array(S*N),v:new Float32Array(S*N*8),be:new Float32Array(N),zahl:0,rest:0,an:0,zug:0,t:0,te:.042,ax:new Float32Array(S),ay:new Float32Array(S),nx:new Float32Array(S),ny:new Float32Array(S)});
  G.attachShader(P,sh(G.VERTEX_SHADER,VR));G.attachShader(P,sh(G.FRAGMENT_SHADER,FRA));G.bindAttribLocation(P,0,'g');G.linkProgram(P);G.useProgram(P);this.ur=G.getUniformLocation(P,'r');this.um=G.getUniformLocation(P,'m');G.uniform1i(G.getUniformLocation(P,'M'),7);
  const I=[];for(let i=0;i<S;i++)for(let j=0;j<N-1;j++){const a=(j*S+i)*2,c=a+S*2;I.push(a,a+1,c,a+1,c+1,c)}
  this.vb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,this.vb);G.bufferData(G.ARRAY_BUFFER,this.v.byteLength+64,G.DYNAMIC_DRAW);this.ib=G.createBuffer();G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib);G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),G.STATIC_DRAW);
  /* gemalter Rauch als Dichte: Unterschied zwischen dem Gemälde und demselben Feld ohne Rauch */
  const W=this.b=Math.round(w*1.25),H=this.h=Math.round(h*1.25),bl=q=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.drawImage(q,x/720*q.width,y/960*q.height,w/720*q.width,h/960*q.height,0,0,W,H);return g},o=bl(b),A=o.getImageData(0,0,W,H).data;o.drawImage(klar,0,0,W,H);
  const B=o.getImageData(0,0,W,H).data,D=new Uint8Array(W*H*4),f=R.f.map(v=>v*255);for(let i=0;i<W*H*4;i+=4){let a=0,q=0;for(let c=0;c<3;c++){const e=f[c]-B[i+c];a+=(A[i+c]-B[i+c])*e;q+=e*e}D[i]=klemm(-Math.log(1-klemm((a/q-.05)/.95,0,.95))/2.2)*255;D[i+3]=255}
  const tx=d=>{const t=G.createTexture();G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,t);G.texImage2D(G.TEXTURE_2D,0,G.RGBA,W,H,0,G.RGBA,G.UNSIGNED_BYTE,d);for(const[a,v]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,v);return t};
  this.alt=tx(D);this.neu=tx(null);this.fb=G.createFramebuffer();G.bindFramebuffer(G.FRAMEBUFFER,this.fb);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,this.neu,0);G.bindFramebuffer(G.FRAMEBUFFER,null);
  /* Luftwirbel: einige Wellen in alle Richtungen, die langsam mit nach oben ziehen (quellfrei, damit der Rauch sich faltet statt zu klumpen) */
  let q=R.p[0]*7.3+R.p[1];const z=()=>{q=(q*16807+11)%2147483647;return q/2147483647*2-1};
  this.we=[[260,13],[170,13],[115,13],[80,12],[56,9],[38,6]].map(([l,a])=>{let k=[z(),z()*.8,z()],n=Math.hypot(...k)||1;k=k.map(v=>v/n);let c=[z(),z(),z()];c=[k[1]*c[2]-k[2]*c[1],k[2]*c[0]-k[0]*c[2],k[0]*c[1]-k[1]*c[0]];n=Math.hypot(...c)||1;return[...k.map(v=>v*6.283/l),...c.map(v=>v/n*a*1.35),z()*3.14,z()*.35]});
  /* je Faden: Lage im Band, Lebensdauer; dazu Körnung, damit die Fäden wie Pinselstriche an- und absetzen */
  this.la=Array.from({length:S},(_,i)=>(i/(S-1)-.5)*1.8+z()*.28);this.br=Array.from({length:S},(_,i)=>i%3?1.1+.8*Math.abs(z()):.55+.25*Math.abs(z()));this.le=Array.from({length:S},()=>.62+.38*Math.abs(z()));this.fl=Float32Array.from({length:512},()=>.5+.5*z())}
 schritt(dt,px,py){const{x,y,z,S,N,R,we}=this;this.t+=dt;this.rest+=dt;const t=this.t,n=we.length;
  if(this.rest>=this.te){this.rest-=this.te;for(const a of[x,y,z])a.copyWithin(S,0,S*(N-1));this.be.copyWithin(1,0,N-1);this.zahl=Math.min(N,this.zahl+1);this.nr=(this.nr||0)+1}
  if(!this.zahl)this.zahl=1;
  for(let j=1;j<this.zahl;j++){const a=(j-1)*this.te+this.rest,u=a<.35?mix(46,104,glatt(a/.35)):mix(104,64,glatt((a-.35)/3.2)),w=glatt((a-.12)/1.5)*(1+a*.1),sx=(R.n||0)*glatt(a/1.2)*13+Math.sin(t*.43+1)*5*glatt(a/1.5)+Math.sin(t*1.9-a*3.1)*5*glatt(a/.5);
   for(let i=j*S,e=i+S;i<e;i++){const X=x[i],Y=y[i]+t*56,Z=z[i];let vx=sx,vy=-u,vz=0;for(let k=0;k<n;k++){const q=we[k],c=Math.cos(X*q[0]+Y*q[1]+Z*q[2]+q[6]+t*q[7])*w;vx+=q[3]*c;vy+=q[4]*c;vz+=q[5]*c}x[i]+=vx*dt;y[i]+=vy*dt;z[i]+=vz*dt}}
  this.be[0]=t*1.7+Math.sin(t*.83)*1.1+Math.sin(t*2.1)*.45;for(let i=0;i<S;i++){x[i]=px;y[i]=py;z[i]=this.la[i]*9}}
 /* aus = der gemalte Rauch soll stehen (Geste, stilles Bild) */
 bild(dt,px,py,aus){const{G,S,N,x,y,v,R}=this;
  if(aus){this.an=Math.max(0,this.an-dt/.22);if(!this.an){this.zahl=0;this.zug=0}}else{this.an=Math.min(1,this.an+dt/.3);this.zug+=dt;for(let k=Math.ceil(dt/.034),i=0;i<k;i++)this.schritt(dt/k,px,py)}
  const zu=this.zug,ge=aus?1-this.an:1-glatt((zu-.5)/2.7);
  G.useProgram(this.P);G.bindFramebuffer(G.FRAMEBUFFER,this.fb);G.viewport(0,0,this.b,this.h);G.disable(G.SCISSOR_TEST);G.clearColor(0,0,0,0);G.clear(G.COLOR_BUFFER_BIT);G.enable(G.BLEND);G.blendFunc(G.ONE,G.ONE);
  G.bindBuffer(G.ARRAY_BUFFER,this.vb);G.enableVertexAttribArray(0);G.vertexAttribPointer(0,4,G.FLOAT,false,0,0);G.uniform4f(this.ur,...R.r);G.activeTexture(G.TEXTURE7);G.bindTexture(G.TEXTURE_2D,this.alt);
  if(ge>.003){const[a,b,w,h]=R.r,o=aus?0:18*zu+20*zu*zu;G.uniform1f(this.um,ge);G.bufferSubData(G.ARRAY_BUFFER,0,new Float32Array([a,b,0,o/h,a+w,b,1,o/h,a,b+h,0,1+o/h,a+w,b+h,1,1+o/h]));G.drawArrays(G.TRIANGLE_STRIP,0,4)}
  if(this.an>0&&this.zahl>2){const M=this.zahl,L=N*this.te;let o=0;const{ax,ay}=this;this.nx.fill(1);this.ny.fill(0);
   const fl=this.fl,na=(this.nr||0)+512*50;
   for(let j=0;j<M;j++){const a=Math.max(0,(j-1)*this.te+this.rest),e=R.s*this.an*glatt((a+.03)/.14)*(j>M-14&&M<N?(M-1-j)/13:1),b0=.75+a*1.2,W=R.w*.5+8.5*Math.pow(a,1.15),B=this.be[j]+a*.25,c=Math.cos(B)*W,s=Math.sin(B)*W*.4,h=j?-S:0,r=j<M-1?S:0;
    for(let i=0;i<S;i++){const q=j*S+i,O=this.la[i];ax[i]=x[q]+O*c;ay[i]=y[q]+O*s}
    for(let i=0;i<S;i++){const q=j*S+i,px=ax[i],py=ay[i],i0=i?i-1:0,i1=i<S-1?i+1:i,dx=x[q+r]-x[q+h],dy=y[q+r]-y[q+h],l=Math.hypot(dx,dy);if(l>.4){this.nx[i]=-dy/l;this.ny[i]=dx/l}
     const b=Math.min(17,Math.max(b0*this.br[i],Math.hypot(ax[i1]-ax[i0],ay[i1]-ay[i0])*.62*this.br[i])),n=(na-j)/7+i*31.7,k=n&511,u=n-(n|0),g=mix(fl[k],fl[k+1&511],glatt(u)),d=e*Math.pow(klemm(1-a/L/this.le[i]),1.1)*(.25+1.1*g)*klemm(6.5/(l+1.2),.45,1.25)/(.35+b*.62),X=this.nx[i]*b,Y=this.ny[i]*b;v[o++]=px-X;v[o++]=py-Y;v[o++]=-1;v[o++]=d;v[o++]=px+X;v[o++]=py+Y;v[o++]=1;v[o++]=d}}
   G.uniform1f(this.um,0);G.bufferSubData(G.ARRAY_BUFFER,0,v.subarray(0,o));G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib);for(let i=0;i<S;i++)G.drawElements(G.TRIANGLES,(M-1)*6,G.UNSIGNED_SHORT,i*(N-1)*12)}
  G.disable(G.BLEND);G.bindFramebuffer(G.FRAMEBUFFER,null);G.bindTexture(G.TEXTURE_2D,this.neu)}}
/* Zu manchen Mienen gehört ein eigener geschlossener Mund */
const MUND={hart:'bitter',zorn:'bitter',trauer:'bitter',spott:'laech'};
/* Spielart je Miene: a Lebhaftigkeit, n Kinn (+ gesenkt), l schwere Lider, x Lächeln und y Bitterkeit in den Mundwinkeln beim Reden */
const ART={ruhe:[1,0,0,0,0],ernst:[.95,.03,0,0,.15],hart:[.9,.08,.05,0,.45],zorn:[1.25,.14,0,0,.5],trauer:[.6,.18,.22,0,.7],schreck:[1.1,-.26,0,0,.1],angst:[.9,-.06,0,0,.4],kalt:[.45,-.1,.16,0,.28],spott:[.85,-.08,.04,.7,0],grueb:[.6,.08,.06,0,.1]};
/* Wie sehr eine Miene die Brauen unten hält */
const TIEF={ernst:.2,hart:.55,zorn:.75,kalt:.45};
const glatt=x=>{x=klemm(x);return x*x*(3-2*x)}, zuf=(a,b)=>{const x=Math.sin(a*12.9898+b*78.233)*43758.5453;return(x-Math.floor(x))*2-1};
const bild=u=>new Promise((g,x)=>{const i=new Image;i.onload=()=>g(i);i.onerror=x;i.src=u});
const mix=(a,b,t)=>a+(b-a)*t, klemm=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rausch=(t,s)=>Math.sin(t*.61+s)*.5+Math.sin(t*1.07+s*2.3)*.3+Math.sin(t*1.83+s*4.1)*.2;

/* ---- Körper ---- Bewegung eines sprechenden Menschen (aufgenommen, je Figur eigene Felder): lb = {n Bilder, K Anteile, gw gh Gitter, s Maß, m Felder, c Verlauf}.
   Je Satz wird die Stelle gesucht, deren Nicken am besten auf die betonten Silben fällt; Übergänge laufen weich aus, nach dem Satz geht es zurück in die Haltung des Gemäldes */
class Leib{
 constructor(G,P,L,V,B){const N=V.length/8,{K,n,gw,gh}=L,r=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer,F=new Int8Array(r(L.m)),c=new Int16Array(r(L.c));Object.assign(this,{G,K,n,N,an:0,f:0,jetzt:new Float32Array(K),ab:new Float32Array(K),va:new Float32Array(K),tp:new Float32Array(K),om:6,ko:0,o:new Float32Array(N*2),D:new Float32Array(N*2*K),C:new Float32Array(n*K),rede:null,naechst:-1});
  for(let i=0;i<n*K;i++)this.C[i]=c[i]*L.cs;
  for(let v=0;v<N;v++){const x=klemm(V[v*8]/720)*(gw-1),y=klemm(V[v*8+1]/960)*(gh-1),i=Math.min(x|0,gw-2),j=Math.min(y|0,gh-2),u=x-i,w=y-j;
   for(let k=0;k<K;k++)for(let d=0;d<2;d++){const q=(a,b)=>F[((k*gh+b)*gw+a)*2+d];this.D[(k*N+v)*2+d]=mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),w)*L.s[k]}}
  /* ko = Punkt mitten im Gesicht, an ihm wird der Weg des Kopfes gemessen */
  let na=1e9;for(let v=0;v<N;v++){const q=Math.hypot(V[v*8]-B[0]-B[2]/2,V[v*8+1]-B[1]-B[2]/2);if(q<na){na=q;this.ko=v}}
  /* wie lebhaft Kopf und Rumpf je Bild sind, für das Zusammenspiel mit der Betonung */
  this.e=new Float32Array(n);for(let i=1;i<n;i++){let s=0;for(let k=0;k<K;k++)s+=(this.C[i*K+k]-this.C[i*K-K+k])**2;this.e[i]=Math.sqrt(s)}
  this.b=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,this.b);G.bufferData(G.ARRAY_BUFFER,this.o,G.DYNAMIC_DRAW);const l=G.getAttribLocation(P,'o');G.enableVertexAttribArray(l);G.vertexAttribPointer(l,2,G.FLOAT,false,0,0)}
 wert(f,k){const i=Math.min(f|0,this.n-2),u=Math.min(1,f-i);return mix(this.C[i*this.K+k],this.C[(i+1)*this.K+k],u)}
 /* Stelle suchen: Nicken auf Betonung, kurzer Weg von der jetzigen Haltung, nicht zweimal dasselbe */
 suche(R,ts){const K=this.K,n=this.n,rest=Math.max(20,Math.min(n-2,((R.dauer||4)-ts)*25)),B=[];
  if(R.E)for(const q of R.E)if((q.k==='a'||q.k==='h')&&q.t>=ts&&q.t<ts+rest/25)B.push([(q.t-ts)*25,q.v/9]);
  let best=-1e9,wo=0;for(let s=0;s<Math.max(1,n-Math.min(rest,n*.45));s+=2){let p=0,z=0;for(const[x,v]of B){const i=Math.round(s+x);if(i<n-1){p+=v*(this.e[i]+this.e[Math.max(0,i-2)]);z+=v}}
   let w=0;for(let k=0;k<K;k++)w+=(this.C[s*K+k]-this.jetzt[k])**2;const g=(z?p/z/this.mittel():0)-.0035*Math.sqrt(w)*this.enge()-(Math.abs(s-this.f)<25&&this.naechst>=0?.35:0)+Math.min(0,(n-s-rest)/n)*.5;if(g>best){best=g;wo=s}}
  return wo}
 mittel(){return this.m_||(this.m_=this.e.reduce((a,b)=>a+b,0)/this.n||1)}
 enge(){if(!this.w_){let s=0;for(const x of this.C)s+=x*x;this.w_=100/Math.sqrt(s/this.n)}return this.w_}
 /* Übergang an eine andere Stelle: Haltung und Tempo laufen ohne Ruck weiter, und je weiter der Weg, desto mehr Zeit bekommt der Kopf dafür */
 sprung(s){const{K,N,D}=this,leer=this.an<.04;let x=0,y=0;for(let k=0;k<K;k++){this.ab[k]=leer?0:this.jetzt[k]-this.wert(s,k);this.va[k]=leer?0:this.tp[k]-(this.wert(s+1,k)-this.wert(s,k))*25;x+=this.ab[k]*D[(k*N+this.ko)*2];y+=this.ab[k]*D[(k*N+this.ko)*2+1]}
  this.om=Math.min(6,Math.max(2.2,82/(Math.hypot(x,y)+1e-3)));this.f=s;this.naechst=1}
 schritt(dt,R,ts,kraft,spr){const K=this.K,an=R&&ts!=null&&ts>-.25&&ts<R.dauer+.1&&kraft>0;
  if(an&&this.rede!==R){this.rede=R;this.sprung(this.suche(R,Math.max(0,ts)))}
  if(an){this.f+=dt*25;if(this.f>=this.n-2)this.sprung(this.suche(R,ts))}
  const z=an?kraft:0,w=an?4.5:kraft?2.6:9;this.vk=(this.vk||0)+((z-this.an)*w*w-2*w*(this.vk||0))*dt;this.an+=this.vk*dt;
  const o=this.om;for(let k=0;k<K;k++){this.va[k]+=(-this.ab[k]*o*o-2*o*this.va[k])*dt;this.ab[k]+=this.va[k]*dt;const x=this.wert(this.f,k)+this.ab[k];if(dt>0)this.tp[k]=an?(x-this.jetzt[k])/dt:0;this.jetzt[k]=x}
  if(!an&&this.rede&&this.an<.02&&!R)this.rede=null}
 setze(kopf){const{G,K,N,o,D}=this;o.fill(0);for(let k=0;k<K;k++){const c=this.jetzt[k]*this.an*kopf,a=k*N*2;if(Math.abs(c)>1e-6)for(let i=0;i<N*2;i++)o[i]+=D[a+i]*c}
  G.bindBuffer(G.ARRAY_BUFFER,this.b);G.bufferSubData(G.ARRAY_BUFFER,0,o)}}

export class Figur{
 static async lade(cv,basis,name,opt={}){
  const gr=bild(`${basis}${name}_grund.webp`).catch(()=>null); /* gleich mitladen, nicht erst nach den anderen */
  const [J,b,t]=await Promise.all([fetch(`${basis}${name}.json`).then(r=>r.json()),bild(`${basis}${name}.webp`),bild(`${basis}${name}_teile.webp`)]);
  const[h,z,r]=await Promise.all([J.gd?gr:null,J.zn?bild(J.zn.b).catch(()=>null):null,J.ra?bild(J.ra.b).catch(()=>null):null]);
  return new Figur(cv,J,b,t,{name,...opt},h,z,r)}
 constructor(cv,J,b,t,opt,grund,zahn,klar){
  this.cv=cv;this.J=J;this.o={kopf:1,...opt};this.t0=performance.now()/1000;this.lebt=true;
  this.ziel={mi:'ruhe',y:0,n:0,r:0,g:0,gu:0};this.p={y:0,n:0,r:0,g:0,gu:0};this.v={y:0,n:0,r:0,g:0,gu:0};this.a={};this.stoss=0;this.lid=0;this.blinz=1.4;this.sak={g:0,gu:0,t:2};this.x={y:0,n:0,r:0};this.hal={y:0,n:0,r:0};this.kraft=.85;this.lz={n:0,v:.3};this.lg={n:0,v:.3,a:0,b:0};this.at=0;this.nach=0;this.neben={k:'',t:0,d:0,z:0,in:3+Math.random()*3};this.H=this.luft=this.lach=this.vor=0;this.seite=[...(this.o.name||'a').split('_')[0]].reduce((a,c)=>a+c.charCodeAt(0),0)%2?'skepl':'skepr';
  cv.width=opt.breite||900;cv.height=Math.round(cv.width*4/3);
  if(opt.frei&&!grund)throw Error('kein Freisteller');/* wer weniger Bewegung möchte, behält den gemalten Rauch */const rau=klar&&grund&&!opt.frei&&this.o.kopf===1,vor=(opt.frei?'#define FREI\n':'')+(J.ln?'#define NETZ\n':'')+(rau?'#define RAUCH\n':''),G=this.gl=cv.getContext('webgl',{alpha:!!opt.frei,antialias:true,preserveDrawingBuffer:!!opt.probe});if(!G)throw Error('kein WebGL');
  const sh=(y,q)=>{const s=G.createShader(y);G.shaderSource(s,q);G.compileShader(s);if(!G.getShaderParameter(s,G.COMPILE_STATUS))throw Error(G.getShaderInfoLog(s));return s};
  const P=this.P=G.createProgram();G.attachShader(P,sh(G.VERTEX_SHADER,vor+VS));G.attachShader(P,sh(G.FRAGMENT_SHADER,vor+FS));G.linkProgram(P);G.useProgram(P);
  this.U={};for(let i=0,n=G.getProgramParameter(P,G.ACTIVE_UNIFORMS);i<n;i++){const x=G.getActiveUniform(P,i).name.replace('[0]','');this.U[x]=G.getUniformLocation(P,x)}
  /* Netz über das ganze Bild und ein Feld darüber hinaus (damit beim Atmen am Rand nichts aufreißt), Verschiebung aus dem Bewegungsgitter */
  /* kb = Lage und Teilung des Gitters, ks = Einheiten je Bildpunkt, kf = Werte: Kopf samt Haar, Hut und Helm bewegt sich als ein Stück.
     Dateien ohne kb haben nur das ältere Gitter über dem Gesichtsausschnitt (g, fl) */
  const X=54,Y=72,[cx,cy,cs]=J.crop,[bx,by,bw,bh,gw,gh]=J.kb||[cx,cy,cs,cs,J.g,J.g],ks=J.kb?J.ks:4*512/cs,F=Int8Array.from(atob(J.kb?J.kf:J.fl),c=>c.charCodeAt(0)),V=[];
  const fl=(a,px,py)=>{const x=(px-bx)/bw*(gw-1),y=(py-by)/bh*(gh-1);if(x<=0||y<=0||x>=gw-1||y>=gh-1)return[0,0];const i=x|0,j=y|0,u=x-i,w=y-j;
   return[0,1].map(d=>{const q=(i,j)=>F[(a*gw*gh+j*gw+i)*2+d];return mix(mix(q(i,j),q(i+1,j),u),mix(q(i,j+1),q(i+1,j+1),u),w)/ks})};
  for(let j=-1;j<=Y+1;j++)for(let i=-1;i<=X+1;i++){const x=i/X*720,y=j/Y*960;V.push(x,y,...fl(0,x,y),...fl(1,x,y),...fl(2,x,y))}
  const I=[],Q=X+3;for(let j=0;j<Y+2;j++)for(let i=0;i<X+2;i++){const a=j*Q+i;I.push(a,a+1,a+Q,a+1,a+Q+1,a+Q)}this.n=I.length;
  this.vb=G.createBuffer();G.bindBuffer(G.ARRAY_BUFFER,this.vb);G.bufferData(G.ARRAY_BUFFER,new Float32Array(V),G.STATIC_DRAW);
  G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib=G.createBuffer());G.bufferData(G.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),G.STATIC_DRAW);
  this.leib=J.lb?new Leib(G,P,J.lb,V,J.crop):null;G.bindBuffer(G.ARRAY_BUFFER,this.vb);
  ['p','y','n','r'].forEach((q,i)=>{const l=G.getAttribLocation(P,q);G.enableVertexAttribArray(l);G.vertexAttribPointer(l,2,G.FLOAT,false,32,i*8)});
  /* bei bewegtem Rauch: Gemälde und Hintergrund ohne den gemalten */
  const ohne=im=>{if(!rau||!im)return im;const c=document.createElement('canvas'),[x,y,w,h]=J.ra.r,f=im===grund?im.width/2:im.width;c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.drawImage(klar,x/720*f,y/960*im.height,w/720*f,h/960*im.height);return c};
  [ohne(b),t,null,ohne(grund)].forEach((im,i)=>{if(!im)return;G.activeTexture(G.TEXTURE0+i);G.bindTexture(G.TEXTURE_2D,G.createTexture());G.texImage2D(G.TEXTURE_2D,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,im);
   for(const[a,w]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,w)});
  {const q=Uint8Array.from(atob(J.mf),c=>c.charCodeAt(0)),w=480,p=new Uint8Array(w*24*4);for(let i=0;i<w*24;i++){p[i*4]=q[i*2];p[i*4+1]=q[i*2+1];p[i*4+3]=255}
   G.activeTexture(G.TEXTURE2);G.bindTexture(G.TEXTURE_2D,G.createTexture());G.texImage2D(G.TEXTURE_2D,0,G.RGBA,w,24,0,G.RGBA,G.UNSIGNED_BYTE,p);
   for(const[a,v]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,v)}
  const U=this.U;G.uniform1i(U.B,0);G.uniform1i(U.F,2);G.uniform1i(U.T,1);G.uniform1i(U.H,3);G.uniform1f(U.gd,grund?1:0);this.gd=!!grund;G.uniform2f(U.s,720,960);G.uniform2f(U.ts,J.W,J.H);G.uniform4f(U.c,cx,cy,cs,0);G.uniform4f(U.mb,...J.mb);G.uniform4f(U.ab,...J.ab);
  G.uniform2f(U.mn,...J.mu.n);G.uniform2f(U.an,...J.au.n);G.uniform2fv(U.lo,[...J.au.lid1,...J.au.lid2]);G.uniform1i(U.E,5);G.uniform1f(U.ef,J.af?1:0);this.au=AU.filter(k=>J.au[k]);
  if(J.af){const q=Uint8Array.from(atob(J.af),c=>c.charCodeAt(0)),w=AU.length*24,p=new Uint8Array(w*24*4);for(let i=0;i<w*24;i++){p[i*4]=q[i*2];p[i*4+1]=q[i*2+1];p[i*4+3]=255}
   G.activeTexture(G.TEXTURE5);G.bindTexture(G.TEXTURE_2D,G.createTexture());G.texImage2D(G.TEXTURE_2D,0,G.RGBA,w,24,0,G.RGBA,G.UNSIGNED_BYTE,p);
   for(const[a,v]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,v)}
  if(J.ln){this.lippen=new Lippen(G,J,sh,zahn);G.useProgram(P);G.uniform1i(U.N,6)}
  if(rau){const p=J.ra.p,x=p[0]/720*X,y=p[1]/960*Y,i=x|0,j=y|0,a=(j+1)*Q+i+1;this.ko=[[a,(1-x+i)*(1-y+j)],[a+1,(x-i)*(1-y+j)],[a+Q,(1-x+i)*(y-j)],[a+Q+1,(x-i)*(y-j)]];this.kh=[0,1,2].map(q=>fl(q,...p));
   this.rauch=new Rauch(G,J,sh,b,klar);G.useProgram(P);G.uniform1i(U.R,7);G.uniform4f(U.rr,...J.ra.r);G.uniform3f(U.rf,...J.ra.f);this.zeiger()}
  G.viewport(0,0,cv.width,cv.height);this.zeichne({},{},0)}
 /* Wo die Glut gerade ist: dieselbe Rechnung wie im Netz (VS), für einen Punkt */
 glut(k,b,z){const[px,py]=this.J.ra.p,u=py/960;let x=px,y=py;for(let i=0;i<3;i++){x+=this.kh[i][0]*k[i];y+=this.kh[i][1]*k[i]}if(this.leib)for(const[i,w]of this.ko){x+=this.leib.o[i*2]*w;y+=this.leib.o[i*2+1]*w}
  y-=b[0]*mix(.45,1,glatt((u-.34)/.26))*glatt((1.08-u)/.48);const dx=x-360,dy=y-1555;x-=dy*b[1];y+=dx*b[1];return[(x-z[0])*z[2]+z[0],(y-z[1])*z[2]+z[1]]}
 /* ---- Geste ---- Ein kurzer Film (video) liegt über der Figur, bis er zu Ende ist, und geht dann weich in sie über.
    Das letzte Filmbild ist das Gemälde dieser Figur, deshalb sieht man keinen Wechsel. fertig() kommt, sobald die Figur sprechen kann. */
 film(v,fertig){this.vf=v;this.fm=1;this.vt=performance.now();this.vd=fertig;const G=this.gl;G.activeTexture(G.TEXTURE4);if(!this.vx){this.vx=G.createTexture();G.bindTexture(G.TEXTURE_2D,this.vx);
   for(const[a,w]of[[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR]])G.texParameteri(G.TEXTURE_2D,a,w)}
  G.uniform1i(this.U.V,4);this.filmbild(0)}
 filmbild(dt){const v=this.vf,G=this.gl;if(v.readyState>=2){G.activeTexture(G.TEXTURE4);G.texImage2D(G.TEXTURE_2D,0,G.RGB,G.RGB,G.UNSIGNED_BYTE,v)}
  const T=v.ended||v.error||performance.now()-this.vt>3500?9:v.currentTime-v.duration;if(this.vd&&T>-.22){const f=this.vd;this.vd=null;f()}   /* die Stimme braucht einen Augenblick zum Anlaufen */
  if(T>-.03){this.fm=Math.max(0,this.fm-dt/.16);if(!this.fm){this.vf=null;v.pause()}}}
/* ---- Sprechen ---- */
 spiele(x){this.rede=x;this.ci=this.pj=this.bj=-1;this.ei=0;this.nach=0;this.neben.k='';if(x.spur&&!x.kurve)x.kurve=x.mund?gelernt(x.mund,x.spur,x.dauer):kurve(x.spur,x.dauer);if(x.haupt&&!x.K)x.K=kopfspur(x.haupt);if(!x.E)x.E=x.b?betont(x.b):x.spur?geschaetzt(x.spur,x.dauer):null}
 /* Nach dem letzten Wort bleibt die Miene noch einen Augenblick stehen und löst sich langsam */
 still(){if(this.rede)this.nach=2.2;this.rede=null;this.neben.in=.7+Math.random()*.9;this.ziel={mi:'ruhe',y:0,n:0,r:0,g:0,gu:0}}
 haltung(z){this.ziel={mi:'ruhe',y:0,n:0,r:0,g:0,gu:0,...z}}
 /* Mundstellung zur Zeit t: o Öffnung, w Breite, e Lautstärke, s = spricht (0 bis 1) */
 stellung(t){const R=this.rede;if(!R||t==null||t<-.2||t>R.dauer+.15)return null;
  if(!R.kurve)return this.live||null;const K=R.kurve,x=klemm(t*100+20,0,K.n-1.001),i=x|0,u=x-i,g=a=>mix(a[i],a[i+1],u);return{o:g(K.o),w:g(K.w),e:g(K.e),s:g(K.s)}}
 mund(t){const p=this.stellung(t),w={};if(!p||p.s<.01)return w;
  const teil=(x,a)=>{let i=0;while(i<a.length-2&&x>a[i+1])i++;const u=klemm((x-a[i])/(a[i+1]-a[i]));return[i,u]};
  const[i,u]=teil(p.o,ST),[j,v]=teil(p.w,[-1,0,1]);
  for(const[y,z]of[[0,1-v],[1,v]])for(const[x,q]of[[0,1-u],[1,u]])if(z*q>.004)w[RA[j+y]+(i+x)]=z*q*p.s;return w}
 /* ---- Ein Bild ---- */
 schritt(dt,t,ts){const Z=this.ziel,R=this.rede;
  if(R&&R.regie&&ts!=null){let i=this.ci;while(i+1<R.regie.length&&ts>=R.regie[i+1][0]*R.dauer-(this.J.af?.2:.12))i++;if(i!==this.ci){this.ci=i;this.zt=0;this.haltung(R.regie[i][1]);if(this.seitb>1&&Math.random()<.4)this.blinz=Math.min(this.blinz,.05)}}
  const spr=R&&ts!=null&&ts>0&&ts<R.dauer,e=spr?(this.stellung(ts)||{e:0}).e:0,mi=ART[Z.mi]||ART.ruhe,le=mi[0];
  this.stoss+=((spr&&!R.E?Math.max(0,e-.45)*1.8:0)-this.stoss)*Math.min(1,dt*7);
  const X={y:0,n:0,r:0};let H=0,K=spr?.95:.8,luft=0,at=.5-.5*Math.cos(t*1.45),lach=0,seufz=0,wein=0;
  /* ---- Betonung ---- Vor der betonten Silbe hebt sich der Kopf ein wenig, auf ihr nickt er, bei hoher Stimme gehen die Brauen mit */
  const gk=R&&R.K&&spr?R.K(ts):null;if(gk){const f=glatt(ts/.35)*(1-glatt((ts-R.dauer+.4)/.4));X.n+=gk.n*f*1.2;X.y+=gk.y*f*1.9}
  if(R&&R.E&&ts!=null){const E=R.E;while(this.ei<E.length&&E[this.ei].t+4<ts)this.ei++;at=.25;
   for(let j=this.ei;j<E.length&&E[j].t<ts+.7;j++){const q=E[j],x=ts-q.t,v=q.v/9;
    if(q.k==='a'||q.k==='h'){if(x>.7)continue;const k=x<-.34?0:x<-.12?-.26*Math.sin((x+.34)/.22*Math.PI):x<0?glatt((x+.12)/.12):1-glatt(x/.42);if(gk)X.n+=k*v*.18;else{X.n+=k*v*.6;X.y+=k*v*.2*zuf(q.t,j)}X.r+=k*v*.16*zuf(j,q.t);
     if(q.k==='h')H=Math.max(H,(x<0?glatt((x+.2)/.2):1-glatt(x/.6))*(.3+.65*v))}
    else if(q.k==='P'){if(x>=-.18&&j!==this.pj){this.pj=j;const g=.55+.5*v,l=R.K?.8:1;if(zuf(q.t,23)>-.15){const z=zuf(q.t,29)>0?1:-1;this.lz={n:z*(.25+.45*Math.abs(zuf(q.t,31))),v:.2+.8*klemm(v*.7+.3*Math.abs(zuf(q.t,37)))}}this.hal={y:zuf(q.t,3)*.34*g*l,n:zuf(q.t,5)*.14*g*l,r:zuf(q.t,7)*.3*g};this.kz=klemm(.95+.115*(q.v-5.3),.62,1.3);
      if(!Z.g&&!Z.gu&&zuf(q.t,11)>.25)this.sak={g:zuf(q.t,13)*.55,gu:Math.max(0,zuf(q.t,17))*.35,t:.35+.4*Math.abs(zuf(q.t,19))}}
     if(q.l){if(x>-.45&&x<.1)luft=Math.max(luft,Math.sin(klemm((x+.45)/.5)*Math.PI));if(x>-.45&&x<2.4)at=Math.max(at,x<0?.25+.75*glatt((x+.45)/.42):1-.75*glatt(x/2.4))}}
    else if(q.k==='e'){const h=x<-.4?0:x<.1?glatt((x+.4)/.42):1-glatt((x-.1)/.5);if(q.v>=7){H=Math.max(H,h*.6);X.n-=h*(gk?.1:.26);X.r+=h*.2*(zuf(q.t,2)>0?1:-1)}else if(q.v<=2&&!gk)X.n+=h*.12;
     if(x>0&&j!==this.bj){this.bj=j;if(this.seitb>1.5&&Math.random()<.45)this.blinz=Math.min(this.blinz,.04)}}
    else{const d=q.v*.25,h=x<-.1||x>d+.3?0:glatt((x+.1)/.2)*(1-glatt((x-d)/.3));if(q.k==='L')lach=Math.max(lach,h);if(q.k==='S')seufz=Math.max(seufz,h);if(q.k==='W')wein=Math.max(wein,h)}}
   K=this.kz||.95}
  if(lach){X.n+=Math.sin(t*29)*.2*lach-.18*lach;X.r+=.2*lach;at=Math.max(at,.5+.4*Math.sin(t*29+1)*lach)}
  if(seufz){X.n+=.3*seufz;at*=1-.8*seufz}
  if(wein){X.n+=(.35+Math.sin(t*19)*.1)*wein;at=Math.max(at,.5+.35*Math.sin(t*19+1)*wein)}
  /* ---- Nebenbei ---- Kleine Regungen, wenn niemand spricht. Für alle Figuren gleich verteilt, damit sie nichts verraten */
  const W=this.neben;let press=0;if(spr){W.k='';W.in=Math.max(W.in,.8)}else if(W.k){W.t+=dt;const h=glatt(W.t/.28)*(1-glatt((W.t-W.d+.35)/.35));
    if(W.k==='press')press=h*.6;if(W.k==='schluck'){press=h*.4;X.n+=(W.t<W.d*.45?-.16:.14)*h}if(W.k==='braue')H=Math.max(H,h*.34);if(W.k==='neig')X.r+=.34*W.z*h;if(W.k==='atem'){at=Math.max(at,h);X.n-=.12*h}if(W.t>W.d)W.k=''}
   else if((W.in-=dt)<0){W.k=['press','schluck','braue','neig','atem','blick'][Math.random()*6|0];W.t=0;W.z=Math.random()<.5?1:-1;W.d={press:.9,schluck:.7,braue:.9,neig:2.6+Math.random()*2,atem:1.8,blick:.2}[W.k];W.in=2.4+Math.random()*4.2;if(W.k==='neig')this.lz={n:W.z*.5,v:.4};if(W.k==='blick')this.sak={g:W.z*(.45+Math.random()*.4),gu:Math.random()*.4,t:.5+Math.random()*.9}}
  const f1=Math.min(1,dt*13);this.H+=(H-this.H)*Math.min(1,dt*16);this.luft+=(luft-this.luft)*f1;this.lach+=(lach-this.lach)*f1;this.wein=(this.wein||0)+(wein-(this.wein||0))*f1;this.seufz=(this.seufz||0)+(seufz-(this.seufz||0))*f1;this.press=(this.press||0)+(press-(this.press||0))*f1;
  this.at+=(at-this.at)*Math.min(1,dt*7);this.kraft+=(K*(.92+.16*e)-this.kraft)*Math.min(1,dt*5);
  if(!R||ts==null)this.hal={y:0,n:0,r:0};
  /* Wer wegsieht, schaut nach gut einer Sekunde wieder her, der Kopf bleibt abgewandt */
  this.zt=(R?this.zt||0:0)+dt;
  /* Blick springt, statt zu gleiten. Meist hält er die Ermittler fest und zittert nur ein wenig; dreht sich der Kopf, drehen die Augen dagegen */
  this.sak.t-=dt;if(this.sak.t<0)this.sak={g:(Math.random()-.5)*.14,gu:Math.random()*.08,t:.35+Math.random()*1.3};
  const S0=this.steif||this.vf,M_=S0?0:le;for(const k in X)this.x[k]+=((S0?0:X[k]*(k==='n'||!spr?1:le)*(spr?.35+.65*le:1))-this.x[k])*Math.min(1,dt*26);
  const w=Z.g?.3:1,zi={y:Z.y+rausch(t,1)*.07+this.hal.y*M_+(spr&&!R.E?rausch(t*2.6,5)*.2:0),n:Z.n+mi[1]*this.kraft+rausch(t,7)*.05+this.hal.n*M_+this.stoss*.5,r:Z.r+rausch(t*.8,3)*.06+this.hal.r*M_+(spr&&!R.E?rausch(t*2.1,9)*.14:0),g:Z.g*(this.zt<1.3?1:.45)+this.sak.g*w-(this.p.y-Z.y+this.x.y)*.34,gu:Z.gu*(this.zt<1.7?1:.35)+this.sak.gu*(Z.gu?.3:1)+Math.max(0,-this.x.n-this.p.n+Z.n)*.2+this.seufz_()};
  const S=this.steif||this.vf;if(S)for(const k in zi)zi[k]=0;
  /* Oberkörper: geht zügig in die neue Haltung, schwingt nicht nach und hält sie */
  {const L=this.lg,z=this.lz,f=S?0:!R||ts==null||ts>R.dauer+.15?.35:.55+.45*le,w=S?14:3.5;for(const[k,v]of[['n','a'],['v','b']]){L[v]+=((z[k]*f-L[k])*w*w-2*w*L[v])*dt;L[k]+=L[v]*dt}}   /* vor und während der Geste hält der Kopf still */
  if(this.leib)this.leib.schritt(dt,R,ts,S?0:.72+.28*klemm(le,.4,1.2),spr);
  for(const k in zi){const f=k[0]==='g'?1900:S?260:46,d=2*Math.sqrt(f);this.v[k]+=((zi[k]-this.p[k])*f-this.v[k]*d)*dt;this.p[k]+=this.v[k]*dt}
  /* Miene wechselt zügig, damit nie lange zwei Gesichter übereinander liegen */
  if(this.schock>0)this.schock-=dt;
  for(const k of MI){const z=(this.schock>0?'schreck':Z.mi)===k&&!S?1:0,a=this.a[k]||0;this.a[k]=a+(z-a)*Math.min(1,dt*(!this.J.af||this.schock>0?11:z>a?7.5:this.nach>0?1.5:6))}
  this.nach-=dt;this.seitb=(this.seitb||0)+dt;
  /* Lidschlag */
  this.blinz-=dt;if(this.blinz<0){const q=-this.blinz;this.lid=q<.05?q/.05:q<.09?1:q<.2?1-(q-.09)/.11:0;if(q>.2){this.seitb=0;this.blinz=Math.random()<.1?.12:2.2+Math.random()*4.2}}else this.lid=0}
 seufz_(){return(this.seufz||0)*.5+(this.wein||0)*.45}
 bild(ton){const jetzt=performance.now()/1000;let dt=Math.min(.05,jetzt-(this.letzt||jetzt));this.letzt=jetzt;this.setze(jetzt-this.t0,dt,ton)}
 setze(t,dt,ts){this.dt=dt;if(this.vf)this.filmbild(dt);
  if(!this.lebt){this.zeichne({},{},t,true);return}
  const n=Math.max(1,Math.ceil(dt/.008));for(let i=0;i<n;i++)this.schritt(dt/n,t,ts);
  const m=ts==null?{}:this.mund(ts),A={...this.a},auf=klemm(Object.entries(m).reduce((s,[k,v])=>s+v,0)),L=this.lid;
  const zu=1-auf,I=this.J.af?this.kraft:1,H=this.J.af?this.H:0,z=this.z=[0,0];let lid=0,tief=0;
  for(const k in MUND)m[MUND[k]]=(m[MUND[k]]||0)+(this.a[k]||0)*zu*Math.min(1,I);
  for(const k of MI){const a=this.a[k]||0,q=ART[k];if(!a)continue;z[0]+=q[3]*a*auf*I;z[1]+=q[4]*a*auf*I;lid+=q[2]*a;tief+=a*(TIEF[k]||0);A[k]=a*I*(k==='trauer'||k==='angst'||k==='schreck'?1+.25*H:k==='zorn'||k==='hart'?1+.3*H:1)}
  if(this.J.af){const s=(A.spott||0)+(A.grueb||0)*.6,h=H*(1-klemm(tief));A.hoch=h*(1-klemm(s))*(1-.6*klemm((A.trauer||0)+(A.angst||0)+(A.schreck||0)));A[this.seite]=h*klemm(s)*.85+(A.spott||0)*.2;if(A.spott)A.spott*=1-.4*h;A.freu=klemm(this.lach+(A.spott||0)*.2);A.zug=(this.wein||0)*.5;A.lid1=klemm(lid*I+(this.seufz||0)*.3+(this.wein||0)*.35-H*.2,0,.6)}
  z[0]+=this.lach*.8;if(this.lach>.02){const h=this.lach*zu*(.5+.3*Math.sin(t*29));m.b2=(m.b2||0)+h*.6;m.b3=(m.b3||0)+h*.5}if((this.wein||0)>.02){const h=this.wein*zu*(.4+.25*Math.sin(t*19));m.m2=(m.m2||0)+h}if((this.seufz||0)>.02)m.r1=(m.r1||0)+this.seufz*zu*.5;z[1]+=(this.wein||0)*.6*auf;if(this.luft>.02&&zu>.2)m.m2=(m.m2||0)+this.luft*.42*zu*klemm((zu-.2)/.4);if(this.press>.02)m.m0=(m.m0||0)+this.press*zu*(1-klemm((m.bitter||0)+(m.laech||0)));
  const g=this.p.g+(this.a.angst?Math.sin(t*23)*.02*this.a.angst:0);A.gl=klemm(g);A.gr=klemm(-g);A.gu=klemm(this.p.gu);
  this.zeichne(m,A,t,false,L)}
 /* Zusammenzucken, wenn eine Lüge fällt oder ein Beweis trifft */
 zucke(){this.v.n-=5;this.v.y+=(Math.random()<.5?-1:1)*3;this.blinz=.02;this.schock=.7}
 groesse(b){this.cv.width=b;this.cv.height=Math.round(b*4/3);this.gl.viewport(0,0,this.cv.width,this.cv.height)}
 ende(){this.lebt=false;const x=this.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}
 /* Zeiger und Programm der Figur wiederherstellen, nachdem die Lippen gemalt sind */
 zeiger(){const G=this.gl,P=this.P;G.useProgram(P);G.viewport(0,0,this.cv.width,this.cv.height);G.bindBuffer(G.ELEMENT_ARRAY_BUFFER,this.ib);const l=x=>G.getAttribLocation(P,x);this.zg=this.zg||['p','y','n','r','o'].map(l);
  G.bindBuffer(G.ARRAY_BUFFER,this.vb);for(let i=0;i<4;i++)G.vertexAttribPointer(this.zg[i],2,G.FLOAT,false,32,i*8);
  if(this.leib){G.bindBuffer(G.ARRAY_BUFFER,this.leib.b);G.vertexAttribPointer(this.zg[4],2,G.FLOAT,false,0,0)}else if(this.zg[4]>=0){G.disableVertexAttribArray(this.zg[4]);G.vertexAttrib2f(this.zg[4],0,0)}}
 zeichne(m,A,t,fest,L=0){this.zuletzt=m;const G=this.gl,U=this.U,k=this.o.kopf,p=this.p;
  const M=Object.entries(m).filter(x=>x[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,NM),su=M.reduce((a,x)=>a+x[1],0);if(su>1)M.forEach(x=>{x[1]/=su});if(this.lippen){this.lippen.male(M,this.z||[0,0]);this.zeiger()}   /* zusammen nie über 1, sonst blitzt das Gesicht hell auf */
  G.uniform2fv(U.mo,Array.from({length:NM},(_,i)=>this.J.mu[M[i]?M[i][0]:'n']).flat());G.uniform1fv(U.mw,Array.from({length:NM},(_,i)=>M[i]?M[i][1]:0));G.uniform1fv(U.mi,Array.from({length:NM},(_,i)=>M[i]?MU.indexOf(M[i][0]):0));G.uniform2f(U.mz,...(this.z||[0,0]));
  const N=this.au.map(x=>[x,A[x]||0]).filter(x=>x[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,NA),nz=(f,o)=>Array.from({length:NA},(_,i)=>N[i]?f(N[i]):o);G.uniform2fv(U.ao,nz(x=>this.J.au[x[0]],[0,0]).flat());G.uniform1fv(U.aw,nz(x=>x[1],0));G.uniform1fv(U.ai,nz(x=>AU.indexOf(x[0]),0));
  G.uniform1f(U.l2,fest?0:1);G.uniform1f(U.vm,this.fm||0);G.uniform1f(U.li,L);G.uniform1f(U.le,this.J.auge);
  if(fest&&this.leib)this.leib.setze(0);
  let rk=[0,0,0],rb=[0,0],rz=[360,700,1];
  if(fest){G.uniform3f(U.k,0,0,0);G.uniform3f(U.zo,360,700,1);G.uniform3f(U.b,0,0,0);G.uniform4f(U.l,.5,.4,1,0)}
  else{const x=this.x,a=this.at*2-1;/* weiche Grenze: weiter als gut sieben Grad trägt das Gemälde keine Drehung */const so=v=>1.15*Math.tanh(v/1.15)*k;const lb=this.leib,h=lb?1-.55*lb.an:1;if(lb)lb.setze(k);rk=[so(p.y+x.y)*h,so(p.n+x.n)*h,so(p.r+x.r)*h];rb=[a*(lb?1.9:2.4)*k,lb?0:this.lg.n*.0096*k];G.uniform3f(U.k,...rk);G.uniform3f(U.b,...rb,0);
   /* Wer mit Nachdruck spricht, kommt ein wenig näher */
   rz=[360,1008,this.o.nah===0||!this.gd?1:1.003+.011*klemm(this.lg.v)*k];G.uniform3f(U.zo,...rz);
   const f=Math.sin(t*.9)*.5+Math.sin(t*2.3+1)*.2;G.uniform4f(U.l,...(this.o.licht||[.48+Math.sin(t*.9)*.09,.3,.86,.2+.035*f]))}
  if(this.rauch){this.rauch.bild(this.dt||0,...this.glut(rk,rb,rz),fest||!!this.vf||!!this.steif);this.zeiger()}
  if(this.sicht){const h=this.cv.height,a=Math.max(0,Math.floor(this.sicht[0]*h)),b=Math.min(h,Math.ceil(this.sicht[1]*h));G.enable(G.SCISSOR_TEST);G.scissor(0,h-b,this.cv.width,Math.max(1,b-a))}else G.disable(G.SCISSOR_TEST);
  G.drawElements(G.TRIANGLES,this.n,G.UNSIGNED_SHORT,0)}
}
/* Lautklassen: Öffnung, Breite (-1 rund, 1 breit), Kraft auf Öffnung und Breite, höchste Öffnung (nur Lippen- und Zahnlaute).
   m = m b p, f = f v, s = s z, S = sch, t = t d n th, k = k g ng ch h und deutsches r, R = englisches r, _ = Pause */
const LAUT={a:[.72,.12,1,.5],e:[.5,.45,1,.7],E:[.32,.7,1,.9],'@':[.28,.1,.6,.3],3:[.33,-.3,.9,.7],I:[.27,.8,.9,1],O:[.55,-.55,1,1],o:[.4,-.95,1,1.3],U:[.26,-1,1,1.4],Y:[.2,-1,.9,1.3],Q:[.38,-.85,1,1.2],
 m:[-.2,0,2.4,.15,-.2],f:[.02,.35,2,.6,.04],s:[.08,.4,1.5,.5,.14],S:[.14,-.65,1.4,1,.24],t:[.14,.15,.8,.2,.3],l:[.24,.15,.7,.2],k:[.25,.1,.35,.12],j:[.17,.55,.8,.7],w:[.1,-1,1.4,1.5,.2],R:[.2,-.5,.8,.8],_:[.0,0,.55,.35]};
/* Betonungsspur, je Ereignis drei Zeichen wie bei der Lautspur: P Satzteil beginnt (Ziffer Nachdruck 1 bis 9), a betonte Silbe, h betont mit hoher Stimme,
   e Satzteil endet (0 Stimme fällt, 9 steigt), L Lachen, S Seufzen, W Weinen (Ziffer mal 0,25 s). l = davor ist Zeit zum Luftholen */
const holt=E=>{let z=-1;for(const x of E){if(x.k==='P')x.l=x.t-z>.3;if(x.k==='e')z=x.t}return E};
export function betont(s){const E=[];let t=0;for(let i=0;i<s.length;i+=3){t+=(s.charCodeAt(i)-35)/100;if(s[i+1]!=='_')E.push({t,k:s[i+1],v:+s[i+2]})}return holt(E)}
/* Ohne Betonungsspur: laute, lange Vokale gelten als betont */
export function geschaetzt(s,d){const L=[],E=[];let t=0;for(let i=0;i<s.length;i+=3){t+=(s.charCodeAt(i)-35)/100;L.push({t,k:s[i+1],v:+s[i+2]})}
 let an=null,V=[];const zu=b=>{if(an!=null&&b-an>.05){E.push({t:an,k:'P',v:5},{t:b,k:'e',v:4})}an=null};
 L.forEach((x,i)=>{const b=i+1<L.length?L[i+1].t:d;x.d=b-x.t;if(x.k==='_'){if(x.d>.16||i===L.length-1)zu(x.t)}else{if(an==null)an=x.t;if('aeE@3IOoUYQ'.includes(x.k))V.push(x)}});zu(d);
 V.forEach(x=>x.p=x.v/9+Math.min(x.d,.25)*2.2);const G=[];for(const x of[...V].sort((a,b)=>b.p-a.p)){if(G.length>d/.95||x.p<.75)break;if(G.every(y=>Math.abs(y.t-x.t)>.5))G.push(x)}
 for(const x of G)E.push({t:x.t+x.d*.4,k:x.p>1.25?'h':'a',v:klemm(Math.round(x.p*5),2,8)});return holt(E.sort((a,b)=>a.t-b.t))}
/* Lautspur -> Kurven mit 100 Werten je Sekunde, 0,2 s Vorlauf. Je Laut drei Zeichen: Abstand zum vorigen Beginn (10 ms, ab '#'), Klasse, Lautstärke 0-9.
   Nachbarlaute färben aufeinander ab (der Mund ist rund, bevor das u klingt), Lippenlaute schließen den Mund immer ganz. */
/* T = Tempo der Übergänge (kleiner = flinker), W1 = Breite, A1 = Öffnung, mit dem Messnetz bestimmt */
export function kurve(s,dauer,[T,W1,A1]=[.73,1,1]){const hb=.72*Math.pow(T,-.7);const L=[];let t=0;for(let i=0;i<s.length;i+=3){t+=(s.charCodeAt(i)-35)/100;L.push({a:t,k:s[i+1],v:+s[i+2]/9})}
 L.forEach((x,i)=>{x.b=i+1<L.length?L[i+1].a:dauer;x.l=LAUT[x.k]||LAUT.k;x.o=x.l[0]>.2&&x.k!=='k'?x.l[0]*(.76+.7*x.v)*A1:x.l[0]});
 const n=Math.ceil(dauer*100)+36,o=new Float32Array(n),w=new Float32Array(n),e=new Float32Array(n),sp=new Float32Array(n);let i0=0;
 for(let i=0;i<n;i++){const z=(i-20)/100;while(i0<L.length&&L[i0].b<z-.3)i0++;let O=0,Q=0,W=0,V=0,E=0,F=0,s=0;
  for(let j=i0;j<L.length&&L[j].a<z+.36;j++){const x=L[j],m=Math.min(.03,(x.b-x.a)*.25),d=z<x.a+m?(x.a+m-z)/(.062*T):z>x.b-m?(z-x.b+m)/(.05*T):0,q=Math.exp(-Math.pow(d,1.25)),g=q*x.l[2],h=Math.exp(-d*hb)*x.l[3];
   O+=g*x.o;Q+=g;W+=h*x.l[1]*W1;V+=h;E+=q*(x.k==='_'?0:x.v);F+=q;if(x.k!=='_'){const y=z<x.a?1-(x.a-z)/.2:z>x.b?1-(z-x.b)/.24:1;if(y>s)s=y}}
  let y=Q>1e-6?O/Q:0;for(let j=i0;j<L.length&&L[j].a<z+.2;j++){const x=L[j];if(x.l[4]==null)continue;const c=(x.a+x.b)/2,h=Math.min(x.k==='m'?.028:.02,(x.b-x.a)/2);y=Math.min(y,x.l[4]+Math.max(0,Math.abs(z-c)-h)*8)}
  o[i]=y;w[i]=V>1e-6?W/V:0;e[i]=F>1e-6?E/F:0;const u=klemm(s);sp[i]=u*u*(3-2*u)}
 return{n,o:weich(o),w:weich(w),e,s:sp}}
/* Gelernte Spuren: 91 Stufen je Zeichen. Mund 25 Bilder je Sekunde ab 0,3 s vor der Aufnahme, je Bild Öffnung (-0,2 bis 1,2) und Breite (-1 bis 1);
   Kopf 6,25 Bilder je Sekunde, Nicken und Wenden (-1,2 bis 1,2). Nachdruck und Redepausen kommen weiter aus der Lautspur, bei Lachen, Seufzen und Brummen (dort ohne Laut) geht der Mund trotzdem mit */
const stufe=(s,i)=>{const c=s.charCodeAt(i);return(c-35-(c>92?1:0))/90},reihe=(s,j,a,b)=>Array.from({length:s.length>>1},(_,i)=>a+(b-a)*stufe(s,2*i+j)),
 fluss=(a,x)=>{const n=a.length-1,i=Math.floor(x),u=x-i,q=j=>a[Math.max(0,Math.min(n,i+j))],p=q(-1),b=q(0),c=q(1),d=q(2);return b+.5*u*(c-p+u*(2*p-5*b+4*c-d+u*(3*(b-c)+d-p)))};
export function gelernt(m,spur,dauer){const k=kurve(spur,dauer),O=reihe(m,0,-.2,1.2),W=reihe(m,1,-1,1);for(let i=0;i<k.n;i++){const x=(i+10)/4;k.o[i]=fluss(O,x);k.w[i]=fluss(W,x);k.s[i]=Math.max(k.s[i],klemm((k.o[i]-.07)*12))}return k}
export function kopfspur(h){const N=reihe(h,0,-1.2,1.2),Y=reihe(h,1,-1.2,1.2);return t=>({n:fluss(N,(t+.3)*6.25),y:fluss(Y,(t+.3)*6.25)})}
/* Lippen haben Masse: harte Ecken der Kurve abrunden */
function weich(a,s=.012){const k=[],r=Math.ceil(s*300);let g=0;for(let i=-r;i<=r;i++){const x=Math.exp(-.5*(i/100/s)**2);k.push(x);g+=x}
 return a.map((_,i)=>{let y=0;for(let j=-r;j<=r;j++)y+=k[j+r]*a[Math.min(a.length-1,Math.max(0,i+j))];return y/g})}
/* Mund live aus dem Klang, für Antworten, zu denen es keine Lautspur gibt: 14 Klangbänder, jetzt, vor 40 und 80 ms und geglättet, durch ein
   kleines Netz (72 Zellen), gelernt an den genauen Lautspuren aller Verhör-Aufnahmen. lies(sekunden) -> {o, w, e, s}
   Der hörbare Ton muss 80 ms verzögert werden (VERZUG), damit das Netz etwas voraushört. */
export const VERZUG=.08;
const NETZ={"a":[[0.08,-0.07,0.04,-0.05,-0.08,0.16,0.29,-0.05,-0.25,0.04,-0.0,-0.2,-0.07,-0.04,0.06,0.06,-0.06,-0.03,-0.1,-0.07,-0.01,0.01,0.11,0.01,0.01,0.04,0.13,0.23,-0.05,0.08,0.02,-0.2,-0.29,-0.09,0.16,0.02,0.14,0.08,-0.11,0.12,0.06,-0.1,-0.33,0.12,0.08,-0.19,-0.43,-0.37,0.2,0.07,0.0,-0.03,0.08,-0.15,0.12,-0.22,-0.03,-0.13],[0.15,0.1,-0.03,-0.03,-0.03,0.22,0.12,0.13,-0.07,0.22,0.45,0.35,-0.14,-0.24,0.07,-0.07,-0.08,0.06,0.04,-0.03,-0.22,0.19,0.17,-0.01,0.02,0.18,-0.14,-0.13,0.22,-0.05,0.02,-0.04,-0.09,0.03,-0.01,0.05,-0.0,-0.14,0.09,0.3,-0.24,-0.07,-0.22,-0.09,0.11,-0.12,-0.22,-0.0,-0.08,0.26,0.18,-0.02,-0.15,0.38,-0.36,-0.36,-0.1,0.15],[0.05,-0.0,0.0,0.01,-0.05,-0.04,0.02,0.0,-0.0,0.04,-0.06,0.1,-0.12,-0.02,-0.04,-0.08,0.18,-0.11,0.05,0.1,-0.0,0.01,-0.09,0.09,-0.04,0.03,-0.07,0.02,0.03,0.06,-0.05,-0.01,-0.01,0.05,-0.09,0.11,-0.08,0.12,-0.05,-0.05,-0.07,0.05,-0.03,-0.07,-0.08,0.05,0.1,-0.14,0.07,-0.06,0.2,-0.15,0.08,-0.03,0.32,-0.11,0.02,-0.08],[-0.06,0.16,0.07,0.0,0.01,-0.06,0.05,-0.02,0.11,0.01,-0.02,-0.19,0.25,-0.12,-0.01,0.03,-0.1,0.07,0.07,-0.28,0.14,-0.09,-0.29,0.09,0.12,-0.32,0.12,0.32,-0.06,0.1,-0.07,-0.08,-0.05,-0.04,0.1,-0.14,-0.4,0.25,0.18,-0.16,0.27,0.07,-0.3,-0.18,-0.24,0.07,-0.19,0.14,0.2,-0.1,-0.27,0.72,-0.06,-0.61,0.16,0.22,-0.09,0.15],[-0.07,-0.07,-0.06,-0.0,0.07,0.05,-0.12,-0.1,0.0,-0.04,-0.06,-0.11,0.1,-0.06,-0.05,0.19,0.08,0.31,0.25,0.11,-0.03,0.32,0.14,-0.05,0.04,-0.1,-0.2,-0.18,-0.01,0.01,-0.07,0.0,0.07,-0.17,-0.2,0.09,0.01,-0.03,-0.03,-0.11,-0.06,-0.2,0.01,0.14,0.05,0.19,0.32,-0.14,-0.19,0.19,0.03,0.21,0.15,0.01,-0.01,-0.22,-0.01,0.27],[0.05,-0.15,-0.2,0.16,0.22,0.02,-0.17,0.02,-0.14,-0.04,0.1,-0.17,0.49,0.1,-0.32,-0.27,-0.31,0.2,0.26,0.06,-0.05,0.01,-0.24,0.03,0.04,-0.29,0.26,0.12,0.01,-0.31,-0.24,0.04,0.19,0.05,0.04,0.14,-0.25,0.09,0.15,-0.05,0.07,-0.0,0.15,-0.05,-0.32,0.3,0.58,0.23,-0.06,-0.17,-0.11,-0.2,0.26,-0.49,-0.12,0.2,-0.02,0.01],[-0.08,-0.05,-0.07,-0.25,-0.05,0.08,-0.13,-0.27,-0.01,0.02,-0.03,0.13,0.3,0.06,-0.17,0.1,-0.2,0.06,0.04,0.28,0.05,0.01,-0.13,-0.08,0.1,0.05,0.4,0.25,-0.01,0.17,0.02,0.14,-0.06,0.24,0.04,-0.07,0.03,-0.01,-0.2,-0.08,0.14,-0.3,0.08,-0.01,-0.29,-0.11,-0.11,-0.04,-0.12,0.03,0.19,-0.18,-0.24,-0.09,-0.19,0.01,-0.15,0.05],[0.02,0.03,0.0,-0.0,-0.03,-0.08,-0.03,0.04,0.03,-0.07,0.04,-0.02,-0.14,-0.03,0.01,-0.0,-0.14,-0.09,-0.01,0.03,-0.0,0.12,0.11,-0.01,-0.18,0.01,0.17,-0.31,-0.09,-0.1,-0.15,0.04,0.15,-0.32,-0.27,-0.31,-0.11,-0.68,-0.7,-0.01,0.13,-0.09,0.07,0.17,0.13,0.16,0.6,-0.03,0.02,-0.08,-0.13,-0.13,0.33,0.2,0.49,0.33,-0.09,0.04],[0.15,0.05,0.06,0.08,0.08,-0.04,-0.04,-0.0,-0.04,-0.07,-0.07,0.03,-0.16,0.07,0.04,-0.04,-0.03,0.01,-0.01,0.02,0.09,-0.05,-0.06,-0.1,-0.08,0.04,0.11,-0.11,-0.08,-0.01,-0.19,-0.17,-0.16,0.14,0.05,-0.12,0.17,-0.0,0.18,-0.01,0.01,0.39,-0.01,-0.25,-0.39,-0.57,-0.08,0.37,0.07,0.08,0.12,0.02,0.05,0.26,0.04,0.17,-0.08,-0.04],[-0.0,-0.0,-0.18,-0.08,-0.02,0.08,-0.03,0.09,0.16,-0.06,0.08,-0.04,-0.17,0.01,-0.03,0.05,0.01,-0.18,-0.11,-0.07,-0.07,-0.01,-0.09,-0.01,0.08,0.57,0.5,0.52,-0.12,0.05,0.03,0.03,-0.12,-0.04,-0.22,0.42,0.34,-0.22,-0.1,-0.1,-0.06,-0.37,-0.05,0.02,-0.08,0.03,0.28,0.02,-0.25,0.25,0.08,-0.76,-0.11,0.22,0.16,-0.14,0.07,0.05],[0.02,-0.14,-0.01,-0.18,0.05,0.07,0.11,0.02,0.03,-0.08,0.07,-0.27,0.15,0.05,-0.02,-0.02,-0.0,-0.15,0.14,-0.27,-0.29,-0.24,-0.16,-0.33,-0.64,-0.13,0.09,0.15,-0.1,0.17,0.04,0.09,0.09,0.33,0.17,-0.28,-0.03,0.12,0.11,0.2,0.18,-0.1,0.03,-0.01,0.05,-0.06,0.09,0.0,-0.04,-0.03,0.03,-0.17,-0.11,0.18,0.29,-0.05,-0.11,-0.4],[0.01,-0.09,0.09,0.04,0.12,-0.03,0.07,-0.24,-0.27,0.04,0.04,-0.17,0.16,0.17,-0.11,-0.06,-0.07,-0.05,-0.04,-0.01,-0.14,-0.22,0.14,-0.09,-0.02,-0.06,-0.08,0.12,0.0,0.15,-0.04,-0.08,-0.13,-0.19,-0.54,0.02,0.13,-0.01,-0.09,-0.32,0.01,-0.12,0.03,-0.23,0.06,-0.19,0.26,0.31,0.15,-0.26,0.02,0.46,-0.07,0.26,0.75,-0.04,-0.29,0.3],[0.11,0.19,0.01,0.03,-0.01,0.1,0.14,-0.07,-0.11,-0.04,0.18,0.11,-0.05,0.14,0.24,-0.08,-0.02,0.06,-0.16,0.31,0.14,-0.26,0.04,-0.26,0.16,0.15,-0.19,0.07,0.41,0.16,0.2,0.05,-0.17,0.38,-0.12,-0.48,0.09,0.04,0.22,-0.12,0.12,-0.16,0.29,-0.13,-0.23,-0.1,-0.08,0.18,-0.06,-0.77,-0.34,-0.2,0.34,0.11,0.05,-0.35,-0.07,-0.14],[-0.07,-0.03,-0.09,-0.02,0.04,0.07,0.04,-0.06,0.06,-0.12,-0.01,0.02,-0.15,-0.11,-0.01,-0.03,0.17,-0.01,-0.0,-0.08,0.07,-0.24,-0.14,-0.26,0.09,0.27,-0.0,-0.01,-0.02,-0.0,0.15,-0.02,0.15,0.21,-0.21,-0.29,-0.08,-0.07,0.38,0.46,0.16,0.0,0.01,-0.04,-0.01,0.2,-0.13,-0.07,-0.11,-0.5,0.34,-0.09,-0.1,0.4,-0.02,0.02,-0.07,-0.04],[-0.17,-0.07,-0.31,0.12,0.24,-0.07,-0.05,-0.21,-0.27,0.26,-0.12,-0.04,0.17,-0.11,-0.04,-0.22,-0.07,0.18,0.23,-0.12,-0.13,0.05,-0.16,-0.01,-0.29,-0.24,0.03,0.11,-0.02,-0.01,0.02,-0.07,0.06,-0.22,0.09,0.39,-0.23,0.03,-0.24,0.07,0.07,0.14,0.26,0.08,0.07,0.28,0.21,0.11,0.14,-0.01,-0.11,-0.11,0.2,-0.02,0.02,0.21,-0.07,-0.1],[0.08,0.04,0.08,0.07,0.03,-0.02,0.02,-0.07,0.08,-0.17,-0.06,-0.23,0.01,-0.15,0.16,0.05,0.28,-0.02,0.22,-0.03,0.1,-0.0,0.13,0.1,-0.0,-0.03,-0.17,-0.07,-0.03,-0.0,-0.04,0.03,-0.05,0.03,0.25,0.05,0.07,-0.03,0.48,-0.07,-0.21,-0.03,0.03,-0.11,-0.26,-0.09,-0.13,0.44,0.29,-0.01,-0.02,0.01,0.46,-0.12,-0.29,-0.29,0.27,-0.13],[0.04,0.07,0.03,-0.01,0.04,0.02,0.05,-0.09,-0.12,-0.18,0.31,-0.02,-0.4,0.0,0.04,-0.01,0.16,-0.05,0.13,0.1,0.25,-0.2,-0.28,0.03,0.55,0.41,-0.07,-0.0,0.23,-0.09,-0.06,0.04,-0.08,0.05,0.19,0.12,0.05,0.17,0.22,0.29,-0.03,-0.34,0.2,0.09,-0.14,-0.02,-0.16,-0.15,0.17,0.09,-0.33,-0.05,0.03,0.05,-0.37,-0.1,0.21,0.1],[0.0,0.04,0.02,-0.17,-0.19,0.01,0.28,0.11,-0.24,-0.18,-0.22,0.19,0.07,-0.2,0.0,-0.04,0.03,0.11,0.06,0.04,0.24,-0.17,0.08,-0.02,-0.12,0.09,-0.13,0.08,0.09,-0.17,0.03,0.14,0.16,0.21,0.46,0.14,-0.04,-0.31,0.13,-0.2,-0.38,0.19,0.14,-0.04,0.06,-0.14,-0.16,-0.02,0.03,-0.11,0.18,-0.05,0.29,0.59,-0.16,0.02,-0.13,-0.0],[-0.06,-0.01,-0.01,0.11,0.1,-0.18,0.05,-0.16,-0.24,0.19,0.09,-0.29,0.05,0.1,0.1,0.04,-0.09,0.11,-0.17,0.02,0.15,0.27,-0.11,0.14,0.11,-0.31,-0.29,-0.01,-0.01,0.01,0.07,-0.12,-0.28,-0.01,0.18,0.19,0.17,0.1,0.35,-0.06,-0.08,0.03,0.2,-0.1,-0.14,-0.23,-0.1,0.11,-0.13,0.21,0.09,-0.4,0.04,-0.24,0.09,0.09,0.06,0.15],[0.08,0.02,0.01,0.04,-0.01,0.08,0.11,0.14,-0.13,-0.07,-0.37,-0.13,0.14,0.2,0.07,-0.07,0.1,-0.08,0.11,0.11,0.24,-0.07,-0.02,-0.19,-0.29,-0.04,0.19,-0.04,0.06,-0.08,0.07,-0.02,0.03,-0.01,-0.04,0.22,0.12,-0.22,-0.27,-0.03,0.27,-0.07,0.17,0.03,0.26,-0.28,-0.23,-0.11,0.01,-0.28,-0.05,-0.12,-0.38,-0.02,0.52,0.32,0.11,-0.19],[0.03,-0.02,0.09,-0.12,0.08,-0.02,-0.09,0.21,-0.01,0.0,-0.19,-0.07,-0.04,-0.14,0.08,-0.08,-0.09,0.09,0.15,-0.12,0.01,0.0,-0.04,-0.09,-0.04,-0.2,-0.12,0.04,-0.08,0.09,-0.1,-0.24,-0.03,0.12,0.21,-0.05,-0.29,-0.05,0.06,0.1,0.09,0.33,-0.07,-0.02,-0.26,-0.12,0.19,0.13,-0.39,0.04,-0.0,0.05,0.14,0.26,0.2,0.19,0.12,-0.43],[0.01,0.04,0.08,0.17,0.14,0.06,0.03,-0.21,-0.24,-0.06,0.16,0.22,0.39,0.24,0.07,0.05,0.01,0.09,0.01,0.01,0.0,-0.02,-0.02,0.27,0.05,0.07,0.16,0.09,-0.13,0.11,-0.01,0.0,0.07,-0.12,0.13,-0.15,0.14,0.31,0.04,-0.22,-0.03,0.03,-0.09,0.07,-0.05,-0.01,0.16,-0.13,0.03,-0.35,-0.14,0.08,-0.31,-0.24,-0.09,-0.05,-0.11,0.05],[-0.05,-0.06,0.04,-0.04,-0.02,0.07,-0.07,0.03,0.03,-0.11,-0.07,0.18,0.08,-0.02,-0.02,-0.02,0.06,0.07,-0.02,-0.09,-0.16,0.22,-0.15,0.03,0.01,0.2,-0.06,-0.13,0.12,0.08,0.16,0.03,-0.12,-0.41,-0.1,0.19,-0.16,-0.02,-0.0,-0.09,-0.0,-0.3,0.19,0.25,-0.05,0.07,-0.14,-0.03,0.01,0.32,0.14,0.06,0.04,-0.09,-0.2,0.05,0.07,0.19],[0.09,-0.08,-0.03,-0.07,0.08,0.01,0.05,0.22,0.01,-0.0,-0.19,-0.14,-0.02,0.03,-0.03,-0.03,0.15,0.05,0.1,-0.2,-0.08,0.01,0.08,0.07,-0.08,0.15,0.07,-0.18,-0.05,-0.12,-0.14,-0.04,0.1,-0.06,-0.5,-0.28,-0.29,-0.04,0.38,0.61,0.11,0.21,-0.33,-0.05,0.11,-0.12,0.01,-0.22,0.09,-0.1,0.4,0.06,-0.02,0.36,-0.16,-0.68,0.01,-0.23],[-0.15,0.06,-0.03,0.05,0.04,-0.1,0.05,-0.34,-0.05,0.11,-0.21,-0.1,-0.23,0.03,0.04,0.11,-0.08,-0.17,-0.21,-0.33,-0.06,0.4,-0.05,-0.06,0.0,0.16,0.33,0.51,0.14,0.04,-0.1,-0.15,-0.19,-0.14,0.06,-0.19,0.04,0.12,-0.22,0.21,0.05,0.04,0.11,-0.12,-0.14,0.06,-0.37,-0.8,0.21,0.01,-0.12,-0.42,-0.77,-0.01,-0.14,0.3,0.21,0.25],[-0.11,0.05,-0.02,-0.05,-0.09,-0.05,0.21,-0.14,0.13,0.01,0.05,-0.05,0.22,-0.26,-0.0,-0.02,-0.03,-0.12,0.03,0.1,0.07,-0.11,0.15,0.21,0.07,-0.22,0.03,-0.04,-0.02,-0.11,-0.1,-0.2,0.1,0.43,0.19,0.02,0.14,-0.07,-0.19,0.12,0.26,0.01,0.05,-0.03,-0.31,-0.44,0.16,0.02,0.22,-0.1,0.13,0.03,0.13,0.27,-0.43,-0.01,-0.16,-0.19],[-0.05,-0.06,-0.02,-0.15,-0.05,0.07,-0.01,-0.23,0.19,0.0,0.1,-0.09,0.29,0.2,0.01,0.1,0.03,0.07,0.08,0.11,-0.25,0.08,-0.0,0.01,-0.05,0.08,0.11,-0.24,-0.08,-0.08,0.14,0.05,-0.01,-0.02,0.09,-0.01,0.07,-0.06,-0.04,-0.14,-0.1,-0.08,-0.28,-0.05,0.15,-0.14,0.07,0.4,0.05,-0.14,0.29,-0.12,0.02,0.14,-0.06,0.34,0.22,-0.02],[-0.04,-0.02,-0.04,0.01,-0.03,0.16,0.22,0.03,-0.13,-0.04,0.12,0.09,0.0,-0.08,0.08,-0.07,-0.03,-0.19,-0.28,-0.04,0.06,0.13,0.01,0.05,0.22,0.27,0.01,-0.01,0.1,0.01,0.01,-0.15,-0.08,-0.01,0.0,-0.03,-0.04,-0.03,0.63,0.41,0.03,0.4,-0.02,0.04,-0.27,0.17,0.05,0.04,-0.33,0.48,0.11,-0.17,0.07,-0.07,-0.43,-0.63,-0.05,-0.04],[0.02,-0.12,0.08,0.29,-0.03,0.2,0.27,-0.07,-0.17,-0.24,-0.22,-0.01,-0.35,-0.14,0.09,0.03,0.34,0.24,0.04,-0.11,0.11,0.13,0.29,0.39,0.04,0.08,-0.34,0.12,-0.03,0.0,-0.12,-0.13,0.03,-0.17,-0.28,0.04,0.1,0.3,0.11,0.25,0.05,0.02,-0.03,0.22,-0.13,0.05,-0.06,0.2,-0.26,-0.01,-0.01,-0.05,0.31,0.18,-0.15,-0.03,-0.03,-0.05],[-0.04,0.07,0.03,-0.04,-0.01,-0.04,-0.05,-0.03,0.15,0.05,-0.09,-0.03,-0.02,0.07,-0.16,0.06,-0.12,0.11,0.0,0.01,-0.03,0.14,-0.1,-0.05,-0.01,0.01,-0.1,0.03,-0.03,-0.0,-0.01,-0.07,0.06,0.02,-0.03,0.01,0.05,0.03,-0.11,-0.02,0.05,-0.0,0.26,-0.03,0.03,0.02,-0.11,0.06,0.05,-0.12,-0.2,-0.02,-0.05,0.06,-0.02,-0.03,0.02,0.09],[0.08,-0.14,-0.2,0.05,0.08,0.09,-0.04,-0.25,-0.24,-0.07,0.12,-0.1,0.09,0.07,-0.06,0.12,0.03,0.02,-0.04,0.07,-0.12,-0.12,-0.25,-0.02,-0.09,0.03,-0.0,0.09,0.09,0.13,-0.01,-0.09,-0.29,-0.17,0.19,0.35,0.43,0.21,-0.53,0.05,-0.09,-0.17,-0.12,0.03,0.14,-0.19,0.08,-0.19,0.35,0.73,0.62,0.11,-0.15,-0.06,-0.22,0.21,0.06,-0.05],[-0.12,0.12,0.23,0.3,0.18,0.26,0.14,0.09,0.22,-0.29,-0.16,-0.05,-0.06,-0.34,-0.1,0.05,-0.28,0.06,-0.11,-0.19,-0.05,0.12,0.45,0.34,0.04,-0.12,0.15,-0.11,-0.01,0.09,-0.07,0.03,-0.13,-0.19,-0.16,-0.4,0.08,0.38,0.44,-0.02,-0.08,-0.15,-0.02,-0.18,-0.01,-0.03,0.02,0.06,-0.33,-0.5,0.34,0.23,0.57,0.07,0.07,-0.01,0.12,0.2],[-0.0,0.1,-0.07,0.0,0.07,0.07,0.03,0.03,-0.14,-0.12,0.13,0.13,-0.03,0.0,0.01,-0.06,-0.03,0.19,0.02,0.06,0.01,0.0,-0.25,0.09,-0.13,-0.03,0.07,-0.08,0.13,0.1,0.04,-0.11,-0.04,-0.11,0.05,0.05,-0.1,-0.04,0.11,-0.15,0.03,-0.01,0.07,0.17,-0.1,-0.1,-0.28,-0.31,-0.26,0.18,-0.31,0.05,0.11,0.26,0.23,0.33,-0.02,0.02],[0.28,0.03,-0.07,-0.06,-0.13,-0.05,0.02,0.19,0.06,0.17,-0.08,0.06,-0.12,-0.13,-0.24,0.03,-0.1,0.04,0.05,0.01,-0.09,-0.18,0.09,-0.01,-0.29,-0.2,-0.07,0.01,0.08,0.01,0.03,0.09,0.06,0.16,-0.03,-0.35,-0.03,0.18,-0.24,-0.3,0.12,0.29,0.13,0.03,0.33,-0.04,0.16,0.02,-0.09,-0.84,-0.01,0.79,-0.08,-0.22,0.16,0.5,-0.07,-0.29],[0.18,-0.04,0.06,0.0,-0.02,0.12,0.26,0.39,0.57,-0.12,-0.47,-0.27,0.03,-0.26,0.04,-0.13,0.05,0.19,-0.1,0.12,-0.01,0.09,0.23,-0.22,-0.11,-0.03,-0.04,0.03,0.13,-0.09,-0.08,0.17,-0.03,-0.08,-0.07,-0.12,-0.1,-0.05,-0.03,0.23,-0.03,0.37,0.26,-0.04,0.0,0.18,0.08,-0.1,0.04,-0.05,-0.28,0.03,-0.13,0.17,0.15,0.01,0.04,-0.2],[0.05,-0.12,0.11,0.06,0.06,-0.24,-0.11,0.17,-0.06,0.35,0.03,0.21,-0.26,0.04,-0.22,0.06,0.02,0.12,0.09,-0.28,-0.15,0.12,-0.04,0.07,0.05,-0.1,-0.07,0.17,0.15,0.05,-0.11,0.12,-0.15,-0.27,-0.1,0.41,0.1,-0.07,0.09,-0.05,0.02,0.26,-0.29,-0.0,-0.08,-0.04,0.13,-0.09,-0.23,0.2,-0.13,0.1,-0.3,-0.04,-0.27,-0.02,-0.02,-0.1],[-0.01,0.13,0.06,0.24,0.18,0.14,0.1,-0.14,-0.02,0.13,0.14,0.07,-0.05,-0.27,0.07,0.06,-0.05,0.11,-0.15,0.26,0.08,-0.05,-0.03,-0.2,0.14,0.03,0.12,-0.15,0.06,-0.03,0.12,0.04,-0.29,0.01,0.1,-0.01,0.1,-0.1,-0.13,-0.1,0.19,-0.09,0.01,0.18,-0.04,0.25,0.01,0.23,0.32,-0.03,0.05,-0.28,-0.18,-0.07,-0.01,-0.48,-0.12,-0.07],[-0.11,0.04,0.12,0.11,-0.03,-0.04,-0.07,0.09,-0.21,0.14,-0.22,0.02,0.15,-0.2,0.09,0.13,0.1,0.12,-0.05,-0.2,-0.04,0.05,-0.07,-0.03,-0.24,-0.18,-0.11,-0.24,-0.2,-0.17,-0.02,0.01,0.0,-0.05,-0.01,-0.1,0.08,-0.05,0.01,-0.18,0.28,0.14,0.24,-0.04,0.06,-0.06,0.12,-0.1,0.12,-0.26,0.11,0.01,0.19,0.13,-0.03,0.29,0.06,0.05],[-0.03,-0.09,-0.1,0.04,-0.12,0.01,0.02,-0.08,0.1,0.2,0.06,0.16,0.08,0.2,0.06,0.13,-0.1,-0.0,-0.08,-0.03,0.1,0.04,-0.1,-0.19,-0.11,-0.14,-0.09,-0.22,0.11,-0.0,0.1,-0.08,-0.04,-0.25,-0.09,0.16,0.0,-0.08,-0.12,0.06,0.06,-0.01,-0.19,0.26,0.07,0.06,0.02,-0.14,0.11,-0.07,-0.1,0.07,-0.04,-0.3,0.07,-0.2,0.2,-0.17],[0.09,0.0,0.3,-0.02,-0.16,-0.08,-0.15,-0.05,0.0,0.03,0.11,-0.06,0.19,0.25,-0.13,-0.04,0.08,-0.11,-0.32,-0.03,-0.01,0.11,-0.06,0.03,0.16,0.16,0.18,0.03,-0.14,-0.07,0.04,-0.12,-0.07,0.12,0.22,0.03,-0.07,-0.15,0.07,0.04,-0.01,0.02,0.01,-0.13,-0.05,-0.24,-0.01,0.04,0.04,-0.16,0.12,-0.28,-0.04,-0.01,0.08,-0.12,0.17,-0.08],[0.0,0.14,0.23,-0.1,-0.08,-0.4,-0.06,0.26,-0.03,0.23,-0.1,-0.09,0.02,0.09,0.12,-0.03,0.0,-0.01,-0.14,-0.08,-0.11,0.33,-0.05,-0.03,-0.01,0.05,-0.09,0.04,0.07,-0.02,-0.1,0.04,0.01,-0.11,0.38,0.35,-0.4,-0.24,-0.02,0.03,-0.09,0.11,0.43,0.11,0.28,0.02,-0.09,-0.65,0.66,0.48,-0.5,0.25,0.31,0.47,-0.51,0.49,-0.23,-0.02],[-0.08,0.03,-0.12,-0.04,0.05,0.09,0.0,0.14,-0.03,-0.29,-0.04,0.13,-0.1,-0.16,-0.08,0.03,0.03,0.04,0.07,-0.04,0.12,0.25,0.07,-0.22,-0.03,-0.15,-0.1,-0.25,-0.02,-0.15,0.02,0.09,-0.13,-0.07,-0.22,0.33,0.6,0.3,0.06,-0.17,0.13,-0.28,0.08,0.06,0.02,-0.02,-0.06,0.07,-0.47,-0.43,0.11,0.61,0.41,-0.58,0.48,0.0,0.04,0.12],[-0.04,-0.06,0.02,0.07,0.19,-0.25,-0.01,-0.05,-0.09,-0.32,-0.16,0.08,-0.17,0.12,-0.13,-0.05,0.08,0.04,0.16,-0.34,0.08,0.12,-0.07,-0.37,-0.11,-0.02,-0.26,-0.03,0.01,-0.13,0.04,-0.29,0.08,-0.08,0.25,-0.01,-0.29,-0.26,0.41,0.05,0.14,0.0,-0.05,0.23,0.15,0.26,0.45,-0.05,0.44,0.04,-0.35,-0.35,-0.04,-0.01,0.19,0.29,0.11,0.06],[-0.03,0.11,0.1,-0.06,0.01,0.18,0.02,-0.21,0.09,0.14,-0.16,-0.26,-0.19,-0.17,-0.2,-0.01,-0.0,-0.01,0.02,0.18,-0.06,-0.09,-0.06,-0.06,0.32,-0.03,0.28,0.22,0.11,0.07,-0.06,0.05,0.08,-0.14,-0.01,0.28,0.01,0.27,0.2,0.07,0.06,0.04,-0.37,0.09,0.11,-0.03,-0.24,0.01,0.04,-0.25,0.06,-0.1,-0.49,0.18,-0.29,0.12,-0.11,-0.07],[-0.06,-0.02,-0.12,-0.09,-0.09,-0.31,-0.11,-0.04,0.33,0.19,0.14,0.04,0.13,-0.2,-0.15,-0.05,-0.1,-0.08,0.1,-0.27,0.03,0.25,0.13,-0.01,0.17,0.09,0.13,-0.01,0.06,-0.11,-0.19,-0.07,0.11,0.08,0.21,-0.03,-0.18,-0.12,-0.13,0.08,0.13,0.05,0.3,0.18,0.07,0.63,0.3,0.35,-0.16,-0.22,-0.2,0.0,-0.46,-0.54,-0.47,0.0,0.01,0.02],[-0.05,0.11,0.03,0.02,-0.08,0.2,0.06,0.24,-0.04,-0.08,0.08,0.01,-0.01,-0.26,0.08,0.13,-0.08,0.18,-0.05,0.03,0.06,0.43,0.17,-0.54,0.06,-0.19,-0.43,-0.03,-0.02,0.05,0.05,0.03,-0.08,0.09,-0.07,0.15,0.03,-0.35,0.09,0.15,-0.05,0.04,0.04,-0.0,0.09,0.1,0.26,-0.22,-0.06,0.05,-0.21,-0.17,0.1,0.18,-0.41,-0.05,-0.02,-0.01],[-0.01,-0.1,-0.07,-0.04,0.09,-0.02,0.01,-0.11,0.02,0.23,0.04,-0.17,-0.0,0.05,-0.04,-0.02,-0.05,0.06,0.05,-0.08,-0.01,0.02,-0.1,-0.1,0.07,-0.07,-0.08,0.3,-0.11,-0.12,-0.02,0.07,0.09,-0.02,-0.08,-0.01,-0.48,-0.21,0.15,-0.03,-0.08,0.68,-0.01,-0.1,0.1,-0.18,0.41,-0.41,-0.35,-0.28,-0.42,0.4,-0.2,-0.08,0.12,0.41,0.23,0.26],[-0.08,0.06,0.04,-0.16,-0.06,0.03,-0.21,-0.25,-0.24,0.11,0.44,0.31,0.47,0.42,-0.14,0.07,0.05,-0.04,0.03,0.01,0.03,0.14,0.43,0.02,0.06,-0.17,-0.28,-0.01,0.0,-0.06,0.01,-0.01,0.2,-0.06,-0.01,0.06,-0.03,0.29,-0.04,-0.13,-0.07,-0.2,0.13,-0.09,-0.01,-0.01,-0.03,0.08,-0.14,-0.09,-0.11,-0.12,0.27,0.34,-0.09,-0.22,-0.15,-0.04],[0.23,-0.05,-0.01,-0.09,-0.08,0.14,-0.0,-0.02,0.02,-0.08,0.15,0.04,0.07,-0.03,0.06,-0.09,0.01,0.08,-0.13,0.15,0.08,-0.01,-0.18,0.02,-0.06,0.17,0.14,-0.01,0.01,-0.18,-0.3,-0.7,-0.34,0.06,0.05,-0.35,0.39,0.11,-0.05,0.2,0.67,0.3,0.01,0.13,-0.18,-0.21,0.01,0.42,0.13,-0.12,-0.1,-0.47,-0.05,-0.55,0.36,-0.48,0.07,-0.28],[0.11,-0.14,-0.38,-0.12,0.16,0.05,0.2,0.01,0.11,-0.11,-0.06,0.22,-0.2,0.25,-0.01,-0.13,-0.15,-0.07,-0.13,0.19,-0.09,-0.25,0.02,0.52,0.09,0.1,0.09,0.09,0.03,0.13,0.28,0.34,0.06,-0.17,-0.15,-0.27,-0.28,0.03,-0.09,0.1,-0.16,-0.12,-0.09,0.2,0.03,0.16,0.02,-0.04,0.17,-0.18,0.2,-0.05,-0.3,-0.02,-0.05,-0.16,-0.03,0.16],[0.05,-0.08,0.05,0.09,-0.11,-0.1,0.06,0.06,0.05,-0.11,-0.01,-0.02,-0.04,-0.05,-0.09,-0.04,0.04,0.06,0.01,-0.0,-0.26,-0.09,-0.0,0.01,0.1,-0.12,0.02,0.09,-0.02,0.06,-0.18,-0.1,-0.01,0.1,-0.11,-0.3,-0.42,0.23,0.65,0.35,0.29,0.56,-0.02,0.12,0.06,-0.08,0.3,-0.14,-0.45,-0.22,-0.01,0.0,0.14,-0.15,-0.03,0.09,0.15,-0.34],[-0.06,0.1,-0.23,-0.08,-0.34,0.02,-0.01,-0.04,0.56,0.0,0.38,-0.16,0.15,-0.19,0.04,0.02,-0.08,-0.1,-0.23,0.12,0.01,-0.4,0.12,0.24,0.06,-0.09,0.51,0.14,-0.12,-0.09,-0.1,0.08,-0.13,0.16,0.46,-0.06,-0.03,-0.14,-0.33,-0.31,0.17,-0.22,0.12,0.04,0.28,0.07,0.09,0.51,0.38,-0.4,0.08,-0.22,-0.46,-0.73,0.21,-0.11,0.05,-0.31],[0.03,0.23,0.09,-0.03,-0.14,-0.07,0.3,0.39,0.29,-0.09,-0.39,-0.01,-0.19,-0.03,-0.02,0.24,0.0,0.06,-0.08,-0.13,0.1,0.32,0.21,0.12,-0.24,-0.26,-0.03,-0.27,0.04,-0.07,0.02,0.02,-0.09,0.22,0.02,0.03,0.12,-0.04,-0.0,0.02,0.13,-0.11,0.11,-0.19,-0.03,-0.19,-0.17,0.02,0.01,0.34,0.25,-0.11,-0.68,-0.1,-0.02,0.07,-0.06,0.04],[-0.17,-0.06,0.1,-0.15,0.03,0.1,0.03,0.09,0.02,-0.07,-0.27,0.1,-0.06,0.26,-0.03,-0.02,0.05,0.08,0.05,0.09,0.11,0.21,0.09,0.41,0.41,0.38,0.06,0.13,-0.28,-0.02,-0.19,-0.1,0.1,0.12,-0.03,-0.16,-0.2,0.13,0.26,-0.13,-0.03,-0.21,0.1,0.15,-0.08,-0.12,-0.1,-0.18,-0.28,-0.12,0.01,0.32,-0.31,-0.35,-0.06,-0.33,-0.04,0.08],[0.05,-0.17,0.12,0.06,0.08,-0.07,0.07,0.03,-0.01,-0.28,0.2,0.17,-0.03,0.01,-0.22,-0.06,-0.06,0.1,-0.04,-0.22,-0.34,-0.18,-0.53,-0.12,0.49,0.15,0.03,0.22,-0.0,0.13,-0.14,-0.04,-0.15,0.08,0.25,-0.16,0.04,0.1,0.07,0.08,-0.14,0.04,-0.13,-0.15,-0.16,0.07,-0.17,-0.35,0.31,-0.16,0.04,0.52,0.17,-0.17,-0.03,-0.21,0.12,-0.13],[-0.02,0.03,-0.11,0.01,-0.04,0.18,0.3,0.01,-0.07,-0.46,-0.25,-0.1,0.42,0.14,-0.04,0.0,-0.1,-0.04,-0.0,0.12,0.11,0.09,0.39,-0.15,-0.32,-0.29,-0.08,-0.09,0.11,-0.02,-0.05,0.08,0.09,0.07,0.23,-0.18,0.45,-0.01,-0.43,0.07,0.07,0.02,0.25,-0.03,0.13,0.19,-0.18,0.29,0.12,-0.04,0.44,-0.37,-0.4,-0.18,-0.04,0.1,-0.13,-0.01],[0.1,0.0,0.24,-0.05,-0.03,0.11,0.18,-0.27,-0.37,-0.16,0.11,0.01,0.0,-0.08,0.14,0.19,0.12,0.31,-0.14,-0.03,-0.09,-0.19,-0.14,0.08,0.12,-0.07,-0.19,-0.04,-0.23,-0.13,0.08,0.23,-0.02,-0.06,0.07,0.44,-0.07,0.05,-0.35,0.15,-0.22,0.07,0.09,-0.09,-0.09,-0.15,-0.14,-0.13,-0.06,-0.32,0.08,-0.07,0.04,0.02,-0.01,0.15,-0.11,0.04],[-0.02,-0.03,0.17,0.23,0.06,-0.08,0.16,0.19,-0.07,-0.04,-0.5,-0.57,-0.18,-0.19,0.17,-0.04,-0.05,-0.1,0.1,0.19,0.27,0.02,-0.16,-0.03,0.33,0.05,0.1,0.2,-0.0,-0.01,0.1,-0.08,-0.09,0.1,-0.06,-0.31,-0.09,0.01,0.05,0.01,0.0,0.07,-0.21,0.1,-0.08,-0.07,0.04,0.11,0.31,-0.31,0.13,0.36,-0.28,0.06,-0.11,-0.06,0.1,-0.01],[-0.21,0.0,0.06,-0.15,0.02,0.11,-0.34,-0.13,0.03,0.08,-0.03,-0.22,0.3,-0.18,0.06,-0.04,0.04,-0.04,-0.13,-0.02,-0.24,0.19,0.11,0.14,0.04,-0.01,0.07,-0.26,-0.05,0.05,-0.09,0.13,-0.06,0.1,-0.1,0.1,-0.25,-0.06,-0.1,-0.06,0.34,-0.09,-0.21,0.07,0.05,-0.03,0.28,-0.03,-0.27,-0.08,0.09,0.19,0.11,-0.09,0.5,-0.02,-0.15,0.06],[-0.04,-0.04,-0.03,-0.03,-0.14,-0.23,-0.04,0.08,-0.19,-0.22,-0.1,0.01,-0.04,-0.01,-0.03,-0.08,-0.04,-0.01,0.25,0.37,0.15,-0.43,-0.15,0.2,0.37,0.34,0.19,0.12,-0.05,0.07,0.1,-0.04,-0.11,0.01,0.02,-0.07,0.19,0.23,-0.03,-0.32,-0.07,0.08,0.28,-0.09,-0.05,-0.16,-0.02,-0.12,-0.09,-0.32,-0.1,0.21,-0.09,0.22,-0.2,-0.18,0.22,-0.02],[0.05,-0.03,-0.15,-0.04,0.1,0.27,0.39,0.41,-0.09,-0.51,-0.08,0.14,-0.22,-0.17,0.07,0.01,0.1,-0.14,-0.01,0.23,0.18,0.21,-0.04,-0.4,-0.2,0.13,0.01,0.1,0.04,-0.08,0.04,-0.14,-0.05,0.13,-0.26,-0.06,-0.19,0.32,-0.2,0.02,0.1,0.16,0.19,0.1,-0.14,0.1,-0.28,0.21,0.07,0.41,0.09,-0.48,-0.21,0.21,-0.6,0.0,-0.43,0.07],[-0.01,0.04,0.05,0.05,-0.03,0.15,0.04,-0.15,-0.09,0.18,0.16,-0.01,0.07,-0.03,-0.13,-0.12,-0.03,-0.12,0.08,0.32,0.27,0.19,-0.02,0.07,0.05,0.13,0.32,0.3,0.06,0.03,-0.08,0.05,-0.21,-0.24,0.11,0.01,-0.05,-0.12,-0.01,-0.21,-0.19,-0.26,0.03,-0.03,0.03,-0.02,0.08,-0.34,-0.15,-0.12,-0.26,0.02,-0.11,-0.4,-0.13,0.17,-0.07,-0.12],[0.03,-0.04,0.05,-0.08,-0.04,0.01,-0.01,-0.08,0.04,0.11,0.07,-0.06,0.18,0.04,0.09,-0.07,-0.13,-0.06,-0.06,0.01,0.2,0.09,-0.04,-0.19,-0.01,0.17,-0.03,-0.09,0.19,-0.13,0.06,-0.01,-0.01,0.26,0.21,0.47,0.03,-0.59,-0.3,0.09,-0.12,0.05,0.21,-0.06,-0.05,-0.15,0.07,0.74,0.18,0.37,-0.06,-0.56,-0.16,-0.18,-0.43,-0.07,-0.02,-0.21],[-0.03,0.07,-0.01,-0.01,-0.25,-0.09,0.02,-0.18,0.01,0.1,-0.12,0.06,0.06,-0.16,-0.03,0.12,-0.16,0.05,0.02,-0.27,0.16,-0.23,0.03,0.13,-0.25,0.14,0.05,-0.16,-0.13,0.08,-0.02,0.2,0.04,0.08,-0.09,-0.21,-0.08,-0.06,-0.01,0.19,0.04,0.15,0.07,0.05,-0.19,0.78,0.47,0.15,0.45,0.32,0.58,-0.05,-0.16,0.41,0.08,0.19,-0.01,0.19],[0.05,0.01,0.03,0.18,0.14,-0.15,-0.03,0.02,0.05,0.12,0.02,0.06,-0.17,-0.18,-0.03,0.02,0.22,0.21,0.08,-0.18,0.23,0.52,0.24,0.01,-0.04,0.04,-0.27,-0.07,-0.04,-0.07,0.14,-0.0,0.05,0.02,0.24,-0.06,0.07,-0.18,-0.12,0.09,0.02,0.0,-0.16,-0.06,-0.11,-0.16,-0.24,-0.25,0.01,0.43,-0.19,-0.01,-0.05,0.16,-0.28,0.32,-0.05,0.11],[0.09,0.05,-0.04,-0.09,-0.08,-0.16,-0.31,-0.27,0.26,0.29,0.04,0.17,0.15,-0.04,-0.09,0.07,0.04,-0.07,0.12,-0.31,-0.23,-0.27,0.32,0.3,0.04,-0.08,0.26,-0.19,-0.14,0.09,-0.02,0.13,0.19,-0.09,0.09,-0.07,-0.22,0.04,0.2,-0.09,0.16,-0.12,-0.17,0.29,-0.16,0.08,-0.12,-0.38,-0.36,0.06,0.37,0.56,0.23,0.0,0.44,-0.2,0.02,-0.09],[-0.16,-0.1,0.01,-0.01,-0.01,0.15,0.12,0.11,0.06,-0.16,-0.4,-0.1,-0.06,-0.1,-0.01,0.01,-0.03,0.08,-0.04,0.14,0.04,-0.09,-0.03,-0.31,-0.16,-0.08,0.03,-0.04,0.04,0.19,0.33,0.06,-0.29,-0.06,0.12,-0.06,0.09,-0.03,-0.01,-0.04,0.34,0.02,0.12,0.05,0.06,0.15,-0.22,0.08,0.13,0.01,0.09,-0.08,-0.26,0.11,0.58,0.47,-0.03,0.1],[0.15,-0.01,0.0,0.02,0.02,0.02,-0.02,0.14,0.0,0.05,-0.02,0.05,-0.08,0.06,0.04,-0.01,-0.05,-0.1,-0.05,-0.02,0.17,-0.04,0.26,0.2,-0.23,0.04,-0.12,0.11,0.01,-0.05,-0.01,-0.06,-0.08,0.13,0.26,0.19,0.18,0.22,-0.46,-0.06,0.05,0.06,-0.25,-0.01,-0.26,-0.26,-0.22,0.48,0.17,0.29,-0.12,0.11,-0.62,-0.08,-0.04,-0.01,-0.02,-0.07],[-0.07,-0.05,-0.02,-0.06,0.15,0.01,-0.16,0.18,-0.18,-0.18,0.15,0.47,-0.05,-0.43,-0.09,0.22,-0.04,0.11,-0.04,-0.03,0.06,0.0,-0.17,-0.09,0.14,0.18,-0.05,0.06,-0.07,0.1,-0.19,0.09,0.12,0.05,-0.01,0.11,-0.17,-0.35,0.2,0.3,0.01,-0.11,-0.04,0.06,-0.06,-0.04,-0.12,0.12,0.04,0.05,-0.13,-0.57,0.16,0.29,-0.33,-0.02,0.12,-0.01],[0.01,0.17,-0.01,-0.05,-0.02,0.12,0.24,0.01,-0.26,0.05,0.13,-0.02,-0.3,-0.18,-0.05,-0.02,0.05,0.04,0.01,-0.18,0.02,-0.04,-0.17,0.16,0.06,0.01,-0.12,0.1,-0.07,0.21,-0.04,-0.05,-0.14,-0.46,-0.34,-0.11,0.33,0.51,0.15,-0.01,0.14,0.06,-0.03,-0.08,-0.09,-0.01,-0.06,-0.39,-0.34,-0.05,0.29,0.33,0.06,0.13,0.31,0.35,0.04,-0.04],[-0.04,-0.03,-0.1,-0.14,0.09,0.26,-0.07,-0.28,-0.43,0.04,-0.25,-0.26,0.12,0.39,-0.02,-0.06,0.07,-0.04,-0.03,0.08,0.17,-0.4,-0.4,0.09,0.03,-0.18,0.11,0.27,-0.11,0.16,0.06,-0.05,-0.12,-0.14,0.09,-0.16,0.04,0.01,-0.09,-0.13,-0.11,-0.19,0.1,0.3,0.25,0.19,0.39,0.56,-0.3,-0.46,0.16,-0.0,0.14,0.2,0.37,-0.1,0.04,0.21],[0.03,0.02,-0.17,-0.08,0.11,0.03,-0.11,-0.19,0.01,0.06,0.05,0.01,-0.08,0.03,-0.02,-0.09,-0.09,-0.27,0.13,0.31,0.14,-0.14,-0.34,0.32,0.36,0.37,0.04,0.12,0.03,0.01,0.06,-0.07,0.0,0.06,0.07,0.03,0.07,0.13,-0.01,0.22,-0.05,0.36,-0.06,-0.04,-0.04,-0.35,-0.25,0.12,0.12,-0.1,-0.08,-0.23,-0.12,-0.08,-0.25,0.07,-0.21,-0.21]],"b":[-2.698,2.094,0.228,-0.685,0.851,0.609,-1.407,-2.96,0.954,0.9,-2.745,-1.034,-0.031,0.401,-0.542,2.262,2.721,2.496,-0.789,0.674,-0.685,2.764,0.325,-2.009,-6.559,0.813,2.189,2.019,3.269,-0.71,2.407,2.775,0.138,-0.486,2.545,-1.667,0.879,-1.248,-2.206,-0.723,5.239,1.188,-1.121,-0.539,-0.159,-1.23,-0.906,1.931,-1.287,-0.011,0.432,-1.431,0.784,-0.107,-2.067,0.682,-2.018,-0.689,-1.579,-0.115,-1.394,-1.666,-0.722,6.81,2.353,1.795,2.352,-0.204,-1.72,1.235,0.049,0.496],"c":[[0.073,-0.025,0.008,0.042,0.063,-0.008,-0.041,0.025,0.127,-0.007,-0.018,-0.079,0.019,0.028,0.077,-0.06,0.02,-0.024,0.06,-0.009,-0.094,0.024,0.134,0.006,-0.015,0.087,0.067,0.002,-0.022,-0.024,-0.086,-0.017,-0.08,0.065,0.004,0.037,-0.008,-0.101,-0.077,0.039,0.002,-0.019,-0.003,-0.041,-0.044,-0.046,0.003,-0.009,-0.043,-0.074,-0.025,0.001,-0.012,-0.028,-0.03,0.017,-0.019,0.022,-0.017,0.001,0.009,-0.053,-0.003,-0.003,-0.047,0.004,0.004,0.043,0.074,0.018,0.053,-0.049],[-0.002,-0.123,0.002,0.137,0.062,-0.076,-0.034,0.09,0.059,0.12,0.075,-0.001,0.09,-0.092,0.03,-0.059,-0.083,0.095,0.027,0.133,0.033,-0.141,0.03,0.13,-0.063,-0.019,0.066,0.127,0.076,0.006,-0.077,0.086,-0.039,0.103,-0.103,-0.124,0.093,-0.003,0.01,-0.094,0.106,0.141,-0.126,-0.02,0.178,-0.093,-0.132,0.077,-0.095,-0.023,0.142,-0.094,-0.107,-0.024,0.089,-0.11,0.073,-0.095,-0.134,-0.101,-0.133,0.047,-0.181,-0.097,0.089,-0.162,0.085,0.112,0.001,-0.169,0.042,0.105]],"d":[0.272,-0.032]};
export function hoerer(ctx){const a=ctx.createAnalyser();a.fftSize=1024;a.smoothingTimeConstant=0;const d=new Float32Array(a.frequencyBinCount),hz=ctx.sampleRate/1024,K=Array.from({length:15},(_,i)=>120*Math.pow(7500/120,i/14));
 let R=[],ref=-45,sl=null,vor=null,z={o:0,w:0,e:0,s:0},still=0;
 return{a,lies(n){const dt=vor==null?.02:klemm(n-vor,.001,.2);vor=n;a.getFloatFrequencyData(d);const b=[];let tot=0;
  for(let i=0;i<14;i++){let s=0;for(let j=Math.ceil(K[i]/hz);j*hz<K[i+1]&&j<d.length;j++)s+=10**(d[j]/10);tot+=s;b.push(10*Math.log10(s+1e-12))}
  const T=10*Math.log10(tot+1e-12);ref=Math.max(ref-2*dt,T,-45);for(let i=0;i<14;i++)b[i]=klemm((b[i]-ref)/15,-4,1);
  const q=1-Math.pow(.88,dt*100);sl=sl?sl.map((x,i)=>x+(b[i]-x)*q):[...b];const l=T-ref>-60?(T-ref)/15:-4,fr=q=>{let r=R[0];for(const k of R)if(k[0]<=n-q)r=k;return r||[n,b,l]};R.push([n,b,l]);while(R.length>2&&R[1][0]<n-.1)R.shift();const x=[...b,...fr(.04)[1],...fr(.08)[1],...sl,l,fr(.08)[2]],h=NETZ.b.map((y,i)=>{let s=y;const r=NETZ.a[i];for(let j=0;j<58;j++)s+=r[j]*x[j];return Math.tanh(s)}),
   y=NETZ.d.map((c,i)=>h.reduce((s,v,j)=>s+v*NETZ.c[i][j],c)),laut=l>-2.2;still=laut?0:still+dt;
  const f=1-Math.pow(.45,dt*60),o=laut?y[0]*1.15:-.02;z={o:mix(z.o,klemm(o,-.2,.96),f),w:mix(z.w,klemm(y[1]*1.15,-1,1),f),e:klemm(1+l/1.6),s:mix(z.s,still>.25?0:1,1-Math.pow(.85,dt*60))};return z}}}
