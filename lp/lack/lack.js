/* Truth Files – „Der Schritt im Lack“ (lack.js), Fall 4, sobald der Umriss des Schusters und der Abdruck in der Akte zusammengehören.
   Im Hof von Fourniers Laden trocknet die lackierte Tischplatte. Der Spieler legt den Bogen mit dem Umriss auf den Abdruck und dreht ihn, bis er passt.
   Der nasse Lack zieht durch das Papier: außen schief, Halbmond, zwei Nägel vorn, einer hinten. Dann zieht er das Blatt ab, daneben steht die Kreide,
   und im Spiegel des Lacks kommt jemand an den Tisch, mit dem Schritt, den Lucien beschrieben hat.
   Abdruck, Blatt, Holz, Himmel und Fournier sind aus den Gemälden des Falls geschnitten, die Kreide ist in jeder Sprache neu geschrieben.
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor.

   tfLack.vor(ac,lang)   Bilder, Klänge, Stimme und Schriften schon vorher holen
   tfLack.geht()         kann das Gerät die Szene zeichnen?
   tfLack.bereit()       … und sind alle Bilder da?
   tfLack.spiele(o)      Promise mit 'gut' (selbst gemacht), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                         Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, text (die Erkenntnis „Der Mann ohne Gesicht“), hof (das geladene Bild vom Hof, darf fehlen),
             mann (false, wenn Fournier in der Geschichte schon fort ist), gross, ton:()=>({v,f}), ac}
   tfLack.laeuft()       läuft sie gerade? */
(()=>{'use strict';
if(window.tfLack)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/lack/lack.js').replace(/[^/]*$/,'');
const SPR=['de','en','fr','it','es'],{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,random,atan2,sqrt}=Math;
/* Acht Stücke der Aufnahme je Sprache: Anfang und Dauer in Sekunden */
const ZT={de:[[0.13,1.141],[1.571,1.009],[2.88,1.305],[4.485,0.912],[5.697,4.389],[10.387,2.914],[13.601,3.735],[17.637,1.619]],en:[[0.13,1.403],[1.833,0.798],[2.931,1.157],[4.387,0.963],[5.65,4.478],[10.428,2.922],[13.65,3.379],[17.329,1.907]],fr:[[0.13,1.556],[1.986,1.007],[3.293,1.15],[4.743,0.944],[5.987,3.799],[10.086,2.746],[13.132,3.096],[16.528,1.964]],it:[[0.13,1.468],[1.898,1.041],[3.239,1.369],[4.908,0.883],[6.09,4.357],[10.747,3.022],[14.068,3.418],[17.787,1.714]],es:[[0.13,1.35],[1.78,1.094],[3.174,1.401],[4.875,0.962],[6.137,4.319],[10.756,3.25],[14.307,3.911],[18.518,1.791]]};

/* ---------- Die Bühne: Tischplatte im Hof von Clichy, vorn rohes Holz mit Kreide, dahinter nasser Lack, der den Abendhimmel spiegelt, darauf der Bogen des Schusters ----------
   Eine Einheit ist ein Zentimeter: x nach rechts, y vom Betrachter weg, z nach oben. Der Abdruck liegt um (0,0), im Uhrzeigersinn gedreht.
   Blatt und Abdruck haben dieselben eigenen Koordinaten (Mitte des linken Fußes, Zehen nach oben): Liegt das Blatt wie der Abdruck, passt alles aufeinander. */
const DREH=-40*PI/180,CD=cos(DREH),SD=sin(DREH),BX0=-15.6,BX1=26.7,BY0=-17,BY1=18.9;
const G0=`precision highp float;uniform vec2 A;uniform vec3 C,rx,up,vo,F;uniform sampler2D ra;
const vec2 DR=vec2(${CD.toFixed(6)},${SD.toFixed(6)});const vec3 LI=vec3(-.7437,.4198,.5201);
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(ra,(i+f+.5)/256.).r;}
vec2 spur(vec2 l){return vec2((l.x+8.)/16.,(16.-l.y)/32.);}
vec2 eigen(vec2 p){return vec2(p.x*DR.x+p.y*DR.y,p.y*DR.x-p.x*DR.y);}
float drin(vec2 u){vec2 d=min(u,1.-u);return step(0.,min(d.x,d.y));}
`;
const VS_Q=`attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
const FS_T=G0+`uniform sampler2D ho,st,sp,ma,kr,re,mk,bl;uniform vec4 sh,pe,mn,lt;uniform vec2 uc,uu;uniform vec3 kd;
vec3 holz(vec2 u){return mix(texture2D(ho,u).rgb,texture2D(ho,vec2(u.x+.5,u.y)).rgb,smoothstep(.34,.49,abs(fract(u.x)-.5)+(rs(vec2(u.y*37.,3.))-.5)*.05));}
void main(){vec2 s=gl_FragCoord.xy-.5*A;vec3 D=vo+rx*((s.x-F.y)/F.x)+up*((s.y+F.z)/F.x);float t=-C.z/min(D.z,-.03);vec3 P=C+D*t,V=-normalize(D);float px=t/F.x;vec2 p=P.xy;
 // Bretter: vorn roh, dahinter lackiert
 float ro=step(p.y,-16.),yb=ro>.5?(-16.-p.y)/21.33:(p.y+16.)/10.5,n=floor(yb),fy=yb-n,hb=ro>.5?21.33:10.5;vec2 hu;
 float wa=(rs(p*vec2(.055,.09)+n*7.)-.5)*.16;if(ro>.5)hu=vec2(p.x/42.67+.5+n*.09+wa*step(.5,n),(mod(n,2.)<.5?fy:1.-fy)*.4985+.0008);else hu=vec2(p.x/42.67+.5+n*.62+wa,(mod(n,2.)<.5?.5:.75)+(1.-fy)*.248+.001);
 vec3 h=holz(hu);float fu=min(fy,1.-fy)*hb,fuge=smoothstep(.13+px,.03,fu+(rs(p*vec2(.7,.1))-.5)*.05);
 // Lackkante: unregelmäßig, mit ausgelaufenen Pinselzügen
 float zu=rs(vec2(p.y*2.6+40.,p.x*.05)),e=p.y+16.9+(rs(vec2(p.x*.14,1.))-.5)*2.+(rs(vec2(p.x*.8,5.))-.5)*.55,la=smoothstep(-.05-px,.05+px,e+(zu-.5)*.5);
 // Schatten des Blatts und seiner Rolle
 float sch=0.;if(sh.z*sh.z+sh.w*sh.w>.5&&pe.w>0.){vec2 o=p-vec2(1.43,-.81)*(pe.x+.10)-sh.xy,l=vec2(o.x*sh.z+o.y*sh.w,o.y*sh.z-o.x*sh.w),u=vec2((l.x+15.6)/42.3,(18.9-l.y)/35.9);float ss=dot(p-uc,uu);
  float a=texture2D(bl,clamp(u,.004,.996),min(5.5,1.6+pe.x*2.2)).a*smoothstep(-.03-pe.x*.03,.03,min(min(u.x,1.-u.x),min(u.y,1.-u.y)));sch=a*(.80-.16*min(pe.x,2.));if(pe.y>0.){float d=pe.y-ss;sch=d>0.?texture2D(bl,clamp(u,.004,.996),3.).a*drin(u)*.86*exp(-d*d/110.):sch;}sch*=pe.w;}
 vec3 c;
 // rohes Holz: matt, staubig, mit Kreide beschrieben
 {vec3 r=h*vec3(1.02,.89,.80)*1.02;r*=1.-.80*fuge;vec2 ku=vec2(p.x/42.67+.5,(-16.-p.y)/21.33);
  if(drin(ku)>.5){float k=texture2D(kr,ku).r,so=smoothstep(.555,.585,ku.y+(ku.x-.5)*.05);k*=mix(kd.x,kd.y,so);float ko=.86+.22*rs(p*7.);r=mix(r,vec3(.93,.905,.85)*ko,clamp(k*1.04,0.,1.));}
  c=r;}
 if(la>0.){vec2 l=eigen(p),su=spur(l),sm=min(su,1.-su);float da=smoothstep(.004,.03,min(sm.x,sm.y));su=clamp(su,.004,.996);vec4 re4=mix(vec4(.5,.5,.5,0.),texture2D(re,su),da),m=texture2D(mk,su)*da;vec2 q=(re4.rg*3.2-1.6)*1.25;q*=smoothstep(.26,.62,length(q));
  vec2 zn=(texture2D(st,p*vec2(.030,.043),kd.z*2.1).rg-.5)*2.,w1=vec2(rs(p*.11)-.5,rs(p*.11+31.)-.5);
  vec2 qw=vec2(q.x*DR.x-q.y*DR.y,q.x*DR.y+q.y*DR.x);vec3 N=vec3(qw,1.);N.xy+=(zn*vec2(.022,.040)*(1.-.75*m.a)+w1*.017)*(1.-.62*kd.z)+m.a*(vec2(rs(p*.8),rs(p*.8+17.))-.5)*.016;
  float kn=smoothstep(.9,0.,e)*(1.-ro);N.y-=kn*.35;N=normalize(N);
  vec3 R=reflect(-V,N);float el=asin(clamp(R.z,0.,1.))*57.2958,az=atan(R.x,R.y+.35*R.z);
  vec2 eu=vec2(.5+az*lt.w+.02,clamp((88.-el)/78.,.004,.996));vec3 S=texture2D(sp,eu,1.1).rgb;S=mix(S,texture2D(sp,eu,4.).rgb,.30);
  // Der Mann steht hinter dem Tisch und kommt kopfüber in den Lack
  float ma2=0.;
  if(kd.z>0.&&R.y>.02){float t2=(mn.y-p.y)/R.y;vec2 b=vec2((p.x+R.x*t2-mn.x)/mn.z+.5,1.-(R.z*t2-mn.w)/mn.z);if(drin(b)>.5){vec4 f=texture2D(ma,b,-.4);S=S*(1.-f.a*kd.z)+mix(vec3(dot(f.rgb,vec3(.3,.55,.15))),f.rgb,.72)*vec3(.95,1.02,1.08)*kd.z;ma2=f.a*kd.z;}}
  // Die Pinselzüge spiegeln in Flecken, wie auf dem Gemälde: hier hell, dort fällt der Blick bis aufs Holz
  float nv=max(dot(N,V),0.),fr=mix(.62,1.14,pow(1.-nv,1.5)),fk=rs(vec2(p.x*.075+3.,p.y*.31))*.6+rs(vec2(p.x*.19+9.,p.y*.72+4.))*.4+(zn.x+zn.y)*.10;fr*=mix(.58,1.12,smoothstep(.30,.66,fk));fr*=1.-.40*m.a;fr=mix(fr,.94,ma2);
  vec3 tief=pow(h,vec3(1.25))*vec3(.60,.41,.32)*(1.-.12*m.a);tief*=1.-.75*fuge;
  vec3 k=tief*(1.-.35*fr)+S*fr*vec3(1.05,1.,1.02)*lt.x;
  // Relief: die Lichtseite des Wulsts hell, die andere dunkel
  float dl=dot(qw,LI.xy);k*=1.+clamp(dl*1.15,-.72,1.1);k*=1.-.30*re4.a*step(dl,0.);
  c=mix(c,k,la);
  vec3 H=normalize(LI+V),H2=normalize(vec3(.52,.55,.65)+V);float g1=max(dot(N,H),0.),g2=max(dot(N,H2),0.);c+=la*(vec3(1.,.88,.72)*(pow(g1,90.)*1.25+pow(g1,16.)*.10)+vec3(.74,.68,.84)*(pow(g2,60.)*.70+pow(g2,14.)*.05))*lt.y*(1.-sch*.8);
  c*=1.-.45*clamp(-(re4.b-.5)*3.,0.,1.);}
 c*=1.-sch*vec3(.84,.86,.80);
 // Abendsonne streift über den Tisch; wer sich davorstellt, nimmt sie weg
 float so=smoothstep(-7.,5.,p.y*.80+p.x*.42+10.+(rs(p*.12)-.5)*5.)*smoothstep(27.,14.,p.y*.80+p.x*.42+3.+(rs(p*.10+9.)-.5)*6.);c*=mix(vec3(.84,.79,.86),vec3(1.20,1.05,.88),so*lt.y);
 vec2 vi=s/A*vec2(1.,1.);c*=lt.z*(1.-.62*smoothstep(.10,.78,dot(vi,vi)*2.1));gl_FragColor=vec4(c,1.);}`;
/* Das Blatt: ein Netz, das flach liegt, beim Ziehen eine Beule wirft und sich beim Abziehen um eine Walze rollt */
const GP=`uniform vec4 sh,pe,ro;uniform vec2 uc,uu;uniform vec3 gr;varying vec2 u;varying vec3 n,w;varying float dd;`;
const VS_B=`attribute vec2 q;uniform vec2 A;uniform vec3 C,rx,up,vo,F;${GP}
void main(){u=vec2(q.x,1.-q.y);vec2 l=vec2(mix(-15.6,26.7,q.x),mix(-17.,18.9,q.y));vec3 P=vec3(sh.x+l.x*sh.z-l.y*sh.w,sh.y+l.x*sh.w+l.y*sh.z,.10);n=vec3(0.,0.,1.);
 vec2 g=P.xy-gr.xy;float gg=exp(-dot(g,g)/70.)*gr.z;P.z+=pe.x*.35+gg;n=normalize(vec3(g*gg/35.,1.));
 dd=pe.y-dot(P.xy-uc,uu);if(pe.y>0.&&dd>0.){float r=ro.x,ph=ro.y,a=min(dd/r,ph),ex=max(0.,dd-r*ph),bo=ex*ex*ro.z;vec2 qu=P.xy-uu*(pe.y-dd);P.xy=qu+uu*(pe.y-r*sin(a)-ex*cos(ph)+bo);P.z=.10+r*(1.-cos(a))+ex*sin(ph)-bo*.35;float a2=a+min(1.,ex*ro.z*2.);n=vec3(uu*sin(a2),cos(a2));P.xy+=ro.w*uu;}
 w=P;vec3 v=P-C;float z=dot(v,vo);gl_Position=vec4((F.x*dot(v,rx)+F.y*z)*2./A.x,(F.x*dot(v,up)-F.z*z)*2./A.y,(z/260.-1.)*z,z);}`;
const FS_B=G0+GP.replace('uniform vec4 sh,pe,ro;','uniform vec4 sh,pe,ro,sk,lt;uniform float sg;uniform sampler2D bl,re,mk;')+`
float saug(float m,float x,float r){float th=mix(1.25,.34,x);return x<=0.?0.:smoothstep(th-.09,th+.09,m+r);}
void main(){vec4 t=texture2D(bl,u);if(t.a<.03)discard;vec2 l=vec2(mix(-15.6,26.7,u.x),mix(18.9,-17.,u.y));bool vorn=dot(n,C-w)>0.;vec3 N=vorn?n:-n;
 float r=(rs(l*1.6)-.5)*.34+(rs(l*4.7+9.)-.5)*.20,nass=0.,na=0.;vec2 su=spur(l);
 // Der Lack zieht durch: außen der Rand, das Eisen, zwei Nägel, einer, am Ende der ganze Fuß
 if(drin(su)>.5&&(sk.x>0.||sg>0.)){vec4 m=texture2D(mk,su),mb=texture2D(mk,su,2.6);float rd=texture2D(re,su).a,rb=texture2D(re,su,2.4).a,au=smoothstep(1.6,-2.2,l.x+.10*l.y);
  nass=max(saug(max(rd,rb*1.5)*au*1.15,sk.x,r),max(saug(max(m.r*.9,mb.r)*1.05,sk.y,r*.8),max(saug(max(m.g*.9,mb.g*1.3)*1.05,sk.z,r*.7),saug(max(m.b*.9,mb.b*1.3)*1.05,sk.w,r*.7))));na=max(saug(m.g*1.1,sk.z,r*.3),saug(m.b*1.1,sk.w,r*.3));
  nass=max(nass,saug(max(rd,rb*1.4)*1.2,sg,r)*.92);nass=max(nass,saug(mb.a*.80,sg*.80,r*1.6)*.42);}
 vec3 c;float hoch=clamp(w.z/6.,0.,1.);
 if(vorn){// Relief des Abdrucks drückt sich durch das Papier
  vec2 pu=spur(eigen(w.xy));vec2 q=vec2(0.);float hh=0.;if(drin(pu)>.5&&w.z<1.2){vec4 e=texture2D(re,pu,.8);q=(e.rg*3.2-1.6);hh=e.a;q=vec2(q.x*DR.x-q.y*DR.y,q.x*DR.y+q.y*DR.x)*(1.-hoch);}
  vec3 M=normalize(N+vec3(q*.95,0.));float d=dot(M,LI)-LI.z;c=t.rgb*vec3(.93,.86,.80)*(1.+d*1.45);c*=1.-.10*hh*(1.-nass);
  float f=-dd;if(pe.y>0.&&f>0.)c*=1.-.50*exp(-f*f/14.);}
 else{// Rückseite: gegen das Abendlicht, die Lackflecken stehen dunkel darin
  vec3 b=texture2D(bl,u,3.6).rgb/max(.2,texture2D(bl,u,3.6).a);b=mix(b,vec3(dot(b,vec3(.33))),.10);float k=rs(l*.42)*.5+rs(l*1.1+5.)*.32+rs(l*2.9+3.)*.18;vec4 fa=texture2D(bl,u,1.3);float kn=clamp(dot(fa.rgb/max(.2,fa.a),vec3(.33))/max(.05,dot(b,vec3(.33))),.62,1.3);
  c=b*vec3(1.,.855,.69)*(.68+.38*k)*mix(1.,kn,.62)*(1.+.28*max(0.,dot(N,-LI)+.4));}
 float ra2=nass*(1.-nass)*4.;c=mix(c,c*vec3(.36,.25,.175),nass*(vorn?.90:.97));c*=1.-.18*ra2;c*=1.-.72*na;
 vec3 V=normalize(C-w),H=normalize(LI+V);float g=max(dot(normalize(N+vec3((rs(l*3.)-.5)*.22,(rs(l*3.+40.)-.5)*.22,0.)),H),0.);c+=nass*(vec3(1.,.82,.62)*pow(g,26.)*.34+vec3(.16,.13,.19)*.45);
 vec2 p=w.xy;float so=smoothstep(-7.,5.,p.y*.80+p.x*.42+10.+(rs(p*.12)-.5)*5.)*smoothstep(27.,14.,p.y*.80+p.x*.42+3.+(rs(p*.10+9.)-.5)*6.);c*=mix(vec3(.80,.77,.88),vec3(1.20,1.06,.88),max(so,hoch*.8)*lt.y);
 vec2 vi=(gl_FragCoord.xy-.5*A)/A;c*=lt.z*(1.-.62*smoothstep(.10,.78,dot(vi,vi)*2.1));gl_FragColor=vec4(c*t.a,t.a);}`;
function maler(ca){const g=ca.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getProgramInfoLog(p));
  const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}return{p,u}};
 const T=prog(VS_Q,FS_T),B=prog('precision highp float;'+VS_B,FS_B),bq=g.createBuffer(),bn=g.createBuffer(),bi=g.createBuffer(),NX=52,NY=44;
 g.bindBuffer(g.ARRAY_BUFFER,bq);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 {const v=[],ix=[];for(let y=0;y<=NY;y++)for(let x=0;x<=NX;x++)v.push(x/NX,y/NY);for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x,b=a+NX+1;ix.push(a,a+1,b,b,a+1,b+1)}g.bindBuffer(g.ARRAY_BUFFER,bn);g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW)}
 const tex=(e,q,{rep,mip,vor,grau}={})=>{const t=g.createTexture(),K=grau?g.LUMINANCE:g.RGBA;g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!vor);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
   if(q.roh)g.texImage2D(g.TEXTURE_2D,0,K,q.w,q.h,0,K,g.UNSIGNED_BYTE,q.roh);else g.texImage2D(g.TEXTURE_2D,0,K,K,g.UNSIGNED_BYTE,q);
   [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach((w,i)=>g.texParameteri(g.TEXTURE_2D,w,rep&&rep[i]?g[rep[i]]:g.CLAMP_TO_EDGE));g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);return t};
 {const n=new Uint8Array(65536);let s=77;for(let i=0;i<65536;i++){s=s*16807%2147483647;n[i]=s>>8&255}tex(0,{roh:n,w:256,h:256},{rep:['REPEAT','REPEAT'],grau:1})}
 const daten=(q,w,h)=>{const c=leinwand(w,h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(q,0,0,w,h);return x.getImageData(0,0,w,h).data};
 const setz=(P,z)=>{const K=z.K,q=z.dpr,u=P.u;g.uniform2f(u.A,ca.width,ca.height);g.uniform3fv(u.C,K.C);g.uniform3fv(u.rx,K.rx);g.uniform3fv(u.up,K.up);g.uniform3fv(u.vo,K.vo);g.uniform3f(u.F,K.F*q,K.ox*q,K.oy*q);g.uniform1i(u.ra,0);const b=z.b;g.uniform4f(u.sh,b.x,b.y,cos(b.w),sin(b.w));g.uniform4f(u.pe,b.h,b.s,b.r,b.da);g.uniform2f(u.uc,b.ecke[0],b.ecke[1]);g.uniform2f(u.uu,b.zug[0],b.zug[1]);g.uniform4fv(u.lt,z.lt)};
 let mt=null;
 return{g,
  bilder(b){// Neigung, Höhe und Masken des Abdrucks liegen als acht graue Kacheln in einem Bild: hier zu zwei Bildern mit je vier Kanälen gepackt
   const d=daten(b.spur,1536,1536),kach=i=>{const o=new Uint8Array(512*1024*4),c=leinwand(512,1024),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';for(let k=0;k<4;k++){x.drawImage(b.spur,384*k,768*i,384,768,0,0,512,1024);const e=x.getImageData(0,0,512,1024).data;for(let n=0;n<e.length;n+=4)o[n+k]=e[n]}return{roh:o,w:512,h:1024}};
   tex(6,kach(0),{mip:1});tex(7,kach(1),{mip:1});
   // Pinselstriche: aus dem Graubild die Neigung
   {const S=512,e=daten(b.striche,S,S),o=new Uint8Array(S*S*4);const v=(x,y)=>e[((y+S)%S*S+(x+S)%S)*4];for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=(y*S+x)*4;o[n]=klemm(128-(v(x+1,y)-v(x-1,y))*.9,0,255);o[n+1]=klemm(128+(v(x,y+1)-v(x,y-1))*.9,0,255);o[n+2]=v(x,y);o[n+3]=255}tex(2,{roh:o,w:S,h:S},{rep:['MIRRORED_REPEAT','MIRRORED_REPEAT'],mip:1})}
   tex(1,b.holz,{rep:['REPEAT'],mip:1});tex(3,b.spiegel,{rep:['MIRRORED_REPEAT'],mip:1});mt=tex(4,b.mann,{mip:1,vor:1});tex(5,b.kreide,{mip:1,grau:1});this.papier(b.blatt)},
  papier(c){tex(8,c,{mip:1,vor:1})},
  mann(c){g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,mt);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D)},
  zeichne(z){const W=ca.width,H=ca.height;g.viewport(0,0,W,H);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);
   g.useProgram(T.p);g.bindBuffer(g.ARRAY_BUFFER,bq);let a=g.getAttribLocation(T.p,'q');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);setz(T,z);['ho','st','sp','ma','kr','re','mk','bl'].forEach((n,i)=>g.uniform1i(T.u[n],i+1));g.uniform4fv(T.u.mn,z.mn);g.uniform3fv(T.u.kd,z.kd);g.drawArrays(g.TRIANGLES,0,3);
   if(!(z.b.da>0))return;g.useProgram(B.p);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindBuffer(g.ARRAY_BUFFER,bn);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);a=g.getAttribLocation(B.p,'q');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
   setz(B,z);const b=z.b;g.uniform1i(B.u.bl,8);g.uniform1i(B.u.re,6);g.uniform1i(B.u.mk,7);g.uniform4f(B.u.ro,b.r,b.phi,b.bieg,b.weg);g.uniform3fv(B.u.gr,b.griff);g.uniform4fv(B.u.sk,b.sk);g.uniform1f(B.u.sg,b.sg);g.drawElements(g.TRIANGLES,NX*NY*6,g.UNSIGNED_SHORT,0)},
  weg(){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}}}

/* ---------- Texte: DE, EN, FR, IT, ES. Was gesprochen wird, kommt aus der Erkenntnis in der Akte ---------- */
const T={
 leg:['Leg den linken Umriss auf den Abdruck und dreh das Blatt, bis er passt.','Lay the left outline over the footprint and turn the sheet until it fits.','Pose le contour gauche sur l’empreinte et tourne la feuille jusqu’à ce qu’ils coïncident.','Metti la sagoma sinistra sull’impronta e gira il foglio finché non combacia.','Pon el contorno izquierdo sobre la huella y gira la hoja hasta que encaje.'],
 zieh:['Zieh das Blatt wieder ab.','Now peel the sheet off.','Décolle la feuille.','Stacca il foglio.','Despega la hoja.'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
/* Luciens Worte für diesen Schritt: das Eisen, das nachgezogene Bein */
const GANG=[['Klack,','schleif.','Klack.'],['Click,','drag.','Click.'],['Clac,','il traîne.','Clac.'],['Clac,','striscia.','Clac.'],['Clac,','arrastra.','Clac.']];
const KLANG=['schieb','kleb','los','satt','tupf','glatt1','glatt2','glatt3'],BI={},klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),misch=(a,b,t)=>a+(b-a)*t,winkel=a=>atan2(sin(a),cos(a));
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
const bilder=l=>['blatt.webp','spur.webp','holz.webp','striche.webp','spiegel.webp','mann.webp','augen.webp','kreide_'+l+'.webp'];
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n;return i}

/* ---------- Klänge: Papier und Lack sind nur zu hören, solange sie sich bewegen ---------- */
const Ton={ac:null,buf:{},holt:{},aus:null,hof:null,red:null,rb:null,rau:null,
 an(ac,l){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};this.rb=this.rau=this.hof=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  for(const n of[...KLANG,l])if(!this.holt[n])this.holt[n]=(async()=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){this.holt[n]=null}})()},
 spiel(n,v,r){const A=this.ac,b=this.buf[n],p=O?O.pegel('f'):0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=r||1;g.gain.value=v*p;q.connect(g);g.connect(this.aus);q.start()}catch(e){}},
 /* v: Tempo des Papiers in Zentimetern je Sekunde, 0 = still. n: schieb (über das Holz) oder kleb (vom Lack) */
 reib(v,n){const A=this.ac;let k=this.rb;const p=O?O.pegel('f'):0;if(!A||A.state!=='running')return;
  if(!k){if(!(v>0)||!(p>0)||!this.buf.schieb||!this.buf.kleb)return;try{k=this.rb={};for(const m of['schieb','kleb']){const q=A.createBufferSource(),g=A.createGain();q.buffer=this.buf[m];q.loop=true;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start(0,random()*1.5);k[m]={q,g}}}catch(e){this.rb=null;return}}
  const c=A.currentTime,kl=n==='kleb',l=v>0?p*(kl?klemm(.16+v/70,.16,.66):klemm(.06+v/210,.06,.42)):0,r=kl?klemm(.72+v/60,.72,1.35):klemm(.78+v/260,.78,1.18);for(const m of['schieb','kleb']){k[m].g.gain.setTargetAtTime(m===n?l:0,c,.04);k[m].q.playbackRate.setTargetAtTime(r,c,.07)}},
 reibAus(){const k=this.rb;this.rb=null;if(k)try{const c=this.ac.currentTime;for(const n in k){k[n].g.gain.setTargetAtTime(0,c,.03);k[n].q.stop(c+.2)}}catch(e){}},
 /* Ein Schritt auf dem Pflaster, gerechnet wie in „Was Lucien hörte“: links klingt das Eisen, rechts zieht die Sohle nach. Der Hof wirft ihn leise zurück */
 tritt(eisen,v,seite){const A=this.ac,p=O?O.pegel('f'):0;if(!A||!(p>0)||A.state!=='running')return;try{const t=A.currentTime+.012,s=A.createGain();s.gain.value=v*p;let z=s;if(A.createStereoPanner){z=A.createStereoPanner();z.pan.value=seite;s.connect(z)}z.connect(this.aus);
   if(!this.hof){const f=this.hof=A.createBiquadFilter();f.type='lowpass';f.frequency.value=1700;for(const[d,g]of[[.115,.20],[.235,.09]]){const e=A.createDelay(.5),h=A.createGain();e.delayTime.value=d;h.gain.value=g;f.connect(e);e.connect(h);h.connect(this.aus)}}z.connect(this.hof);
   if(!this.rau){const b=A.createBuffer(1,A.sampleRate,A.sampleRate),d=b.getChannelData(0);let x=7;for(let i=0;i<d.length;i++){x=x*16807%2147483647;d[i]=x/1073741823.5-1}this.rau=b}
   const h=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)},
   raus=(art,f,q,t,a,p,d)=>{const n=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();n.buffer=this.rau;b.type=art;b.frequency.value=f;b.Q.value=q;h(g,t,a,p,d);n.connect(b);b.connect(g);g.connect(s);n.start(t,random()*.4);n.stop(t+a+d+.05)},
   osz=(f,t,a,p,d)=>{const n=A.createOscillator(),g=A.createGain();n.frequency.value=f;h(g,t,a,p,d);n.connect(g);g.connect(s);n.start(t);n.stop(t+a+d+.05)};
   raus('lowpass',eisen?260:200,1,t,.004,eisen?1.5:.8,.13);raus('bandpass',900,1.2,t+.05,.004,.22,.07);
   if(eisen){osz(2350,t,.001,.2,.09);osz(3710,t,.001,.11,.06);raus('highpass',3000,.7,t,.001,.32,.03)}
   else if(this.buf.schieb){const n=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();n.buffer=this.buf.schieb;n.playbackRate.value=.52;b.type='lowpass';b.frequency.value=1500;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(2.2,t+.09);g.gain.linearRampToValueAtTime(1.4,t+.26);g.gain.exponentialRampToValueAtTime(.0001,t+.46);n.connect(b);b.connect(g);g.connect(s);n.start(t,.3+random()*1.4);n.stop(t+.5)}}catch(e){}},
 /* Ein Hauch von Eisen, wenn Halbmond und Nägel im Papier erscheinen */
 eisen(v,f){const A=this.ac,p=O?O.pegel('f'):0;if(!A||!(p>0)||A.state!=='running')return;try{const t=A.currentTime+.01;for(const[q,l]of[[f,1],[f*1.58,.5]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=q;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*l*p,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.22);o.connect(g);g.connect(this.aus);o.start(t);o.stop(t+.26)}}catch(e){}},
 /* Stück i der Aufnahme; gibt die Dauer in Sekunden zurück, 0 heißt: Es spricht niemand */
 sprich(i){const A=this.ac,b=this.buf[SPR[nr()]],p=O?O.pegel('v'):0,z=ZT[SPR[nr()]][i];this.still();if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return 0;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime+.02;q.buffer=b;g.gain.setValueAtTime(p,c);q.connect(g);g.connect(A.destination);q.start(c,z[0],z[1]);this.red={q,g};return z[1]}catch(e){return 0}},
 still(){const r=this.red;this.red=null;if(r)try{const c=this.ac.currentTime;r.g.gain.cancelScheduledValues(c);r.g.gain.setValueAtTime(r.g.gain.value,c);r.g.gain.linearRampToValueAtTime(0,c+.09);r.q.stop(c+.1)}catch(e){}}};
const rascheln=v=>{const o=O;let k;do k=1+(random()*3|0);while(k===o.raschK);o.raschK=k;Ton.spiel('glatt'+k,v,.86+random()*.16)};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
let kannGl=null,vorL='de';
function kann(){if(kannGl===null)try{const c=leinwand(4,4),g=c.getContext('webgl');kannGl=!!g&&g.getParameter(g.MAX_TEXTURE_SIZE)>=2048&&g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)>=9&&(g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)||{precision:0}).precision>0;const l=g&&g.getExtension('WEBGL_lose_context');l&&l.loseContext()}catch(e){kannGl=false}return kannGl}
const sprache=l=>SPR.includes(l)?l:'en';
function vor(ac,l){if(spart()||!kann())return;vorL=sprache(l);bilder(vorL).forEach(bild);Ton.an(ac,vorL);try{document.fonts.load('700 26px "Playfair Display"','a');document.fonts.load('17px "Special Elite"','a')}catch(e){}}
const bereit=()=>!spart()&&!O&&kann()&&bilder(vorL).every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten die gesprochenen Sätze ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.hof{position:absolute;inset:0;overflow:hidden;pointer-events:none;background:#000}.hof canvas{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}.hof:after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 52%,#0000 42%,#000000b8 100%)}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000fa 62%,#000000d9 80%,#0000)}.oben>div,.unten>div{width:100%;max-width:640px}
.oben,.weg,.stand{transition:opacity .6s}.leer .oben{background:linear-gradient(#000000b0,#00000060 60%,#0000)}.still .oben{background:none}.still .stand{opacity:0}.still .weg{opacity:.62}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold);white-space:nowrap}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:34px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000a8 40%,#000000ec);opacity:0;transition:opacity .5s}.unten.an{opacity:1}.breit .unten>div{max-width:900px}.inh{display:grid;align-items:end}.inh>*{grid-area:1/1}
.satz{text-align:center;font:700 calc(25px*var(--f))/1.25 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 14px #f0a03c55;text-wrap:balance;padding-bottom:6px;opacity:0;transition:opacity .5s}.satz.an{opacity:1}.satz span{opacity:0;transition:opacity .45s}.satz span.an{opacity:1}
.gang{font-style:italic;font-weight:400;color:#dccdb8}.gang span{transition-duration:.06s}.name{font-size:calc(31px*var(--f))}.breit .satz{font-size:calc(29px*var(--f))}.breit .name{font-size:calc(36px*var(--f))}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zug 2.6s ease-in-out infinite}@keyframes zug{0%,12%{transform:none;opacity:0}20%{transform:none;opacity:1}68%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:4.4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="hof" hidden></div><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div class="inh"></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>max(0,SPR.indexOf(O.lang)),tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn,roh)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,roh,ok(){o.wart.delete(w);ok()}})});
const neben=p=>{p.catch(e=>{if(e!==ENDE)throw e})}; // läuft nebenher weiter
addEventListener('unhandledrejection',e=>{if(e.reason===ENDE)e.preventDefault()}); // Überspringen bricht auch das ab, was gerade nebenher lief
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';o.d.sz.classList.toggle('leer',!t);if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
/* Satz i unten zeigen, die ersten n Teile davon; ohne i ist die Zeile leer */
function sage(i,n){const o=O;o.d.unten.classList.toggle('an',i>=0);o.d.satz.forEach((e,j)=>{e.classList.toggle('an',i===j);if(i===j)[...e.children].forEach((s,k)=>s.classList.toggle('an',n===undefined||k<n))})}
/* Stück i der Aufnahme sprechen; wie lange es dauert, auch wenn niemand spricht */
const rede=(i,t)=>{const l=Ton.sprich(i)*1000;return l||max(1100,t.length*(O.ruhig?70:64))};

/* ---------- Die Kamera blickt schräg auf den Tisch: Punkt auf der Platte, Abstand, Winkel, Bildmitte ---------- */
const linse=k=>{const e=k.e*PI/180,c=cos(e),s=sin(e);return{C:[k.tx+(k.sx||0),k.ty-k.d*c,k.d*s+(k.sz||0)],rx:[1,0,0],up:[0,s,c],vo:[0,c,-s],F:1.15*max(O.W,O.H),ox:k.ox-(k.sx||0)*-1.15*max(O.W,O.H)/k.d,oy:k.oy+(k.sz||0)*c*1.15*max(O.W,O.H)/k.d}};
const hin=(L,x,y,z)=>{const a=x-L.C[0],b=y-L.C[1],c=(z||0)-L.C[2],t=b*L.vo[1]+c*L.vo[2];return[O.W/2+L.F*a/t+L.ox,O.H/2-L.F*(b*L.up[1]+c*L.up[2])/t+L.oy]};
const schirm=(x,y,z)=>hin(linse(O.K),x,y,z),welt=(sx,sy)=>{const o=O,L=linse(o.K),a=(sx-o.W/2-L.ox)/L.F,b=(o.H/2-sy+L.oy)/L.F,t=-L.C[2]/min(L.vo[2]+L.up[2]*b,-.05);return[L.C[0]+a*t,L.C[1]+(L.vo[1]+L.up[1]*b)*t]};
/* Eine Kamera, in der alle Punkte ganz zu sehen sind, zwischen der Zeile oben und der Schrift unten */
function rahmen(P,e,oben,unten,rand,dmin){const o=O,l=rand,bw=o.W-2*l,bh=o.H-oben-unten;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[x,y]of P){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
 const k={tx:(x0+x1)/2,ty:(y0+y1)/2,d:0,e,ox:0,oy:0},mess=d=>{k.d=d;const L=linse(k),r=[1e9,-1e9,1e9,-1e9];for(const[x,y]of P){const s=hin(L,x,y);r[0]=min(r[0],s[0]);r[1]=max(r[1],s[0]);r[2]=min(r[2],s[1]);r[3]=max(r[3],s[1])}return r};
 let a=dmin||42,b=420;for(let i=0;i<20;i++){const m=sqrt(a*b),r=mess(m);if(r[1]-r[0]>bw||r[3]-r[2]>bh)a=m;else b=m}const r=mess(b);k.ox=o.W/2-(r[0]+r[1])/2;k.oy=oben+bh/2-(r[2]+r[3])/2;return k}
const lage=(b,x,y)=>{const c=cos(b.w),s=sin(b.w);return[b.x+x*c-y*s,b.y+x*s+y*c]},ZIEL={x:0,y:0,w:DREH};
const kasten=(b,x0,x1,y0,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>lage(b,...p));
/* W Blatt und Abdruck, F der Fuß, H der Absatz, Z das Blatt beim Abziehen, C die Kreide, S flach über den Lack */
function kamera(n){const o=O,ob=o.oh-12,un=o.uh,z=o.W<600?8:26;
 switch(n){case'F':return rahmen(kasten(ZIEL,-7,7,-14.5,14.5),62,ob,un,z,50);
  case'H':return rahmen(kasten(ZIEL,-6.6,6.6,-14.6,1.5),64,ob,un,z,44);
  case'Z':return rahmen([...kasten(ZIEL,BX0,BX1,BY0,BY1),...(o.quer?[[-42,0],[0,-36.4]]:[])],58,ob,24,o.quer?z:-14,60);
  case'C':return rahmen([[-20,-36],[20,-36],[20,-15],[-20,-15]],62,ob,un,z,50);
  case'S':{const tief=(k,y)=>{k.oy+=max(0,o.H-o.uh+y-hin(linse(k),0,-16)[1]);return k};if(o.quer)return tief(rahmen([[-46,-14],[20,-14],[20,32],[-46,32]],40,24,un,z,78),-6);
   // Am Handy rückt der Abdruck nach unten, darüber ist Platz für den, der kommt
   const k=rahmen([[-18,-15],[18,-15],[18,42],[-18,42]],40,34,un,4,78),r=hin(linse(k),0,-15);k.oy+=o.H-o.uh+34-r[1];return k}
  case'A':{const k=kamera('W');return{...k,d:k.d*1.22,e:46}}
  default:return rahmen([...kasten(o.start,BX0,BX1,BY0,BY1),...kasten(ZIEL,-7,7,-15,15)],60,ob,14,o.quer?z:-16,60)}}
function masse(){const o=O;if(!o)return;const d=o.d,s=d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.5,H/690):W>=600&&H>=800?1.2:1);o.breit=W>=900&&H<820||W>=640&&H<520;s.classList.toggle('breit',o.breit);
 const a=d.aufgabe.textContent;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight='';let h=0;for(const t of['leg','zieh'].map(tx)){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';o.oh=d.oben.offsetHeight;o.uh=d.inh.offsetHeight+26;if(o.oh+o.uh+min(290,H*.46)<=H)break}
 d.aufgabe.textContent=a;
 // Wo das Blatt am Anfang liegt: am Handy unter dem Abdruck über der Kreide, auf breiten Bildschirmen links daneben
 const q=W/(H-o.oh)>1.05;if(o.quer!==q){o.quer=q;o.start=q?{x:-38,y:-6.5,w:.23}:{x:-4,y:-34.5,w:.15};if(!o.eigenLage)Object.assign(o.b,o.start)}
 if(o.sicht)o.K=kamera(o.sicht);hofMal();
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`}
const zwischen=(a,b,t)=>({tx:misch(a.tx,b.tx,t),ty:misch(a.ty,b.ty,t),d:a.d*(b.d/a.d)**t,e:misch(a.e,b.e,t),ox:misch(a.ox,b.ox,t),oy:misch(a.oy,b.oy,t)});
const fahre=(n,ms,roh)=>{const o=O,a={...o.K};o.sicht=n;const id=o.fahrt=(o.fahrtNr=(o.fahrtNr||0)+1);return lauf(ms,t=>{if(o.fahrt===id)o.K=zwischen(a,kamera(n),t)},roh).then(()=>{if(o.fahrt===id)o.fahrt=0})};

/* ---------- Das Blatt schieben: Man zieht an einem Punkt, der Rest schleift nach und dreht sich dabei ---------- */
const SX=(BX0+BX1)/2,SY=(BY0+BY1)/2,drehe=(px,py,a)=>{const b=O.b,c=cos(a),s=sin(a),x=b.x-px,y=b.y-py;b.x=px+x*c-y*s;b.y=py+x*s+y*c;b.w=winkel(b.w+a)};
function schiebe(gx,gy,dx,dy){const o=O,b=o.b;b.x+=dx;b.y+=dy;const m=lage(b,SX,SY),ax=m[0]-gx,ay=m[1]-gy,l=hypot(dx,dy);let a=(ay*dx-ax*dy)/(ax*ax+ay*ay+256);
 a+=winkel(DREH-b.w)*(1-exp(-l/6))*(1-stufe(4,20,hypot(b.x,b.y))); // nahe am Abdruck dreht es sich von selbst passend
 drehe(gx,gy,a);bleib();o.v=max(o.v,l/.016);o.lauft=performance.now();o.eigenLage=true}
/* Es rutscht nie ganz aus dem Bild */
function bleib(){const o=O,b=o.b,m=lage(b,SX,SY),[sx,sy]=schirm(...m),x=klemm(sx,o.W*.06,o.W*.94),y=klemm(sy,o.oh,o.H-24);if(x!==sx||y!==sy){const q=welt(x,y);b.x+=q[0]-m[0];b.y+=q[1]-m[1]}}
const passt=()=>{const b=O.b;return hypot(b.x,b.y)<4.4&&abs(winkel(DREH-b.w))<.42};

/* ---------- Greifen, tippen, Tasten ---------- */
const spielt=()=>O.phase===1||O.phase===2;
function tat(ich){const o=O;o.ruhe=performance.now();o.wink=false;o.d.kreis.classList.remove('an');if(ich)o.eigen=true}
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button)return;e.preventDefault();const q=welt(e.clientX,e.clientY);
 if(o.f){if(!o.f2&&e.pointerId!==o.f.id&&o.phase===1)o.f2={id:e.pointerId,x:e.clientX,y:e.clientY};return}
 o.f={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,los:false,t:performance.now(),p:q,ph:o.phase,s:o.sz};o.auto=null;if(spielt()){tat();if(o.phase===1)rascheln(.3)}o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O;if(!o||!o.f)return;if(o.f2&&(e.pointerId===o.f2.id||e.pointerId===o.f.id))return zweiFinger(e);if(e.pointerId!==o.f.id)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():0;for(const q of l&&l.length?l:[e])bewege(q.clientX,q.clientY)}
function bewege(cx,cy){const o=O,f=o.f;if(cx===f.x&&cy===f.y)return;f.x=cx;f.y=cy;if(!f.los){if(hypot(cx-f.x0,cy-f.y0)<5)return;f.los=true}
 if(f.ph!==o.phase||!spielt())return;tat(true);const q=welt(cx,cy);
 if(o.phase===1){const dx=q[0]-f.p[0],dy=q[1]-f.p[1];f.p=q;schiebe(q[0],q[1],dx,dy);if(passt()&&o.weiter)o.weiter()}
 else{const z=o.b.zug;o.sz=max(LOSE,f.s+((q[0]-f.p[0])*z[0]+(q[1]-f.p[1])*z[1])*.72)}}
/* Zwei Finger: schieben und drehen zugleich */
function zweiFinger(e){const o=O,a=o.f,b=o.f2,x=(a.x+b.x)/2,y=(a.y+b.y)/2,p=welt(x,y),A=welt(a.x,a.y),B=welt(b.x,b.y),w0=atan2(B[1]-A[1],B[0]-A[0]);const f=e.pointerId===a.id?a:b;f.x=e.clientX;f.y=e.clientY;if(o.phase!==1)return;tat(true);a.los=true;
 const C=welt(a.x,a.y),D=welt(b.x,b.y),q=[(C[0]+D[0])/2,(C[1]+D[1])/2],m=[(A[0]+B[0])/2,(A[1]+B[1])/2],w=winkel(atan2(D[1]-C[1],D[0]-C[0])-w0);o.b.x+=q[0]-m[0];o.b.y+=q[1]-m[1];drehe(q[0],q[1],w);bleib();o.v=max(o.v,(hypot(q[0]-m[0],q[1]-m[1])+abs(w)*12)/.016);o.lauft=performance.now();o.eigenLage=true;a.p=C;if(passt()&&o.weiter)o.weiter()}
function hoch(e){const o=O;if(!o||!o.f)return;if(o.f2&&(e.pointerId===o.f2.id||e.pointerId===o.f.id)){if(e.pointerId===o.f.id)Object.assign(o.f,{id:o.f2.id,x:o.f2.x,y:o.f2.y});o.f2=null;o.f.p=welt(o.f.x,o.f.y);return}
 const f=o.f;if(e.pointerId!==f.id)return;o.f=null;o.d.sz.classList.remove('greift');if(!spielt()||f.ph!==o.phase)return;if(!f.los&&e.type==='pointerup'&&performance.now()-f.t<600){tat(true);vormachen()}else tat()}
function rad(e){const o=O;if(e.cancelable)e.preventDefault();if(!o||o.zu||o.phase!==1)return;tat(true);o.auto=null;const q=welt(e.clientX,e.clientY),m=lage(o.b,0,0),nah=hypot(q[0]-m[0],q[1]-m[1])<30?q:m;drehe(nah[0],nah[1],-klemm(e.deltaY,-60,60)*.0022);bleib();o.v=max(o.v,14);o.lauft=performance.now();o.eigenLage=true;if(passt()&&o.weiter)o.weiter()}
/* Ohne Ziehen: antippen oder eine Taste genügt, dann macht die Hand das nächste Drittel von selbst */
const LOSE=5.2,FREI=34;
function vormachen(){const o=O,b=o.b,t=performance.now();if(o.auto||!spielt())return;if(o.phase===1){const n=o.schritte=min(3,(o.schritte||0)+1),p=n>=3?1:1/(4-n);o.auto={t0:t,ms:o.ruhig?120:980,a:{x:b.x,y:b.y,w:b.w},z:{x:b.x*(1-p),y:b.y*(1-p),w:b.w+winkel(DREH-b.w)*p}};rascheln(.4)}else o.auto={t0:t,ms:o.ruhig?120:900,a:{s:o.sz},z:{s:o.sz+(FREI+1-LOSE)/3}}}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0];if(!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||p===o.d.weg&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat||!spielt())return;tat(true);vormachen()}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),s=min(.12,roh/1000),jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird gröber gemalt, statt zu ruckeln
 if(o.fein>.5&&roh<400&&roh>0){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>28){o.fein=o.fein>.8?.7:.5;const K=o.K;masse();if(o.fahrt)o.K=K}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(l.roh?p:p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 vorgang(s,jetzt);if(spielt())hilfe(jetzt);
 // Bewegt sich nichts, genügt jedes zweite Bild: Nur der Himmel im Lack atmet
 const los=o.laeufe.size||o.f||o.auto||o.v||jetzt-o.lauft<300;if(los||o.pause++%2===0){if(los)o.pause=0;male(s,jetzt)}}
function vorgang(s,jetzt){const o=O,a=o.auto,b=o.b;
 if(o.phase===1){if(a){const p=weich(klemm((jetzt-a.t0)/a.ms,0,1)),x=b.x,y=b.y;b.x=misch(a.a.x,a.z.x,p);b.y=misch(a.a.y,a.z.y,p);b.w=misch(a.a.w,a.z.w,p);o.eigenLage=true;o.v=max(o.v,hypot(b.x-x,b.y-y)/max(s,.008));o.lauft=jetzt;if(p>=1){o.auto=null;o.ruhe=jetzt}if(passt()&&o.weiter)o.weiter()}
  const an=o.f&&o.f.los||a?1:0;b.h+=(an*.55-b.h)*(1-exp(-s/.08));const g=b.griff,z=o.f&&o.f.los&&!o.f2?1.15:0;g[2]+=(z-g[2])*(1-exp(-s/.09));if(z){g[0]=o.f.p[0];g[1]=o.f.p[1]}
  if(jetzt-o.lauft>60)o.v*=exp(-s/.06);if(o.v<1.5)o.v=0;Ton.reib(o.v,'schieb')}
 else if(o.phase===2){if(a){const p=klemm((jetzt-a.t0)/a.ms,0,1);o.sz=misch(a.a.s,a.z.s,weich(p));o.lauft=jetzt;if(p>=1){o.auto=null;o.ruhe=jetzt}}
  // Der Lack hält fest: Das Blatt folgt dem Finger zäh, am zähesten über dem Abdruck
  const fest=stufe(9,17,b.s)*(1-stufe(29,35,b.s)),alt=b.s;b.s+=(o.sz-b.s)*(1-exp(-s/misch(.055,.17,fest)));const v=max(0,b.s-alt)/max(s,.008);o.v+=(v-o.v)*(1-exp(-s/.05));if(o.v<.8)o.v=0;Ton.reib(o.v,'kleb');
  o.vib+=max(0,b.s-alt);if(o.vib>1.5){o.vib=0;zitter(4);if(random()<.22*fest+.05)Ton.spiel('los',.16+.2*fest,1.1+random()*.5)}if(b.s>=FREI&&o.weiter)o.weiter()}}
function hilfe(jetzt){const o=O,still=!o.f&&!o.auto,w=jetzt-o.ruhe;if(!still){o.d.kreis.classList.remove('an');o.wink=false;return}
 const an=w>700;if(an&&!o.wink)zeige();o.wink=an;o.d.kreis.classList.toggle('an',an);if(w>(!o.vor?7000:o.vor===o.phase?1500:5200)){o.vor=o.phase;tat();vormachen()}}
/* Die Zeigehand: schiebt das Blatt am Umriss auf den Abdruck zu, zieht an der freien Ecke. Nie über Schrift */
function zeige(){const o=O,k=o.d.kreis.style;let x,y,zx,zy;if(o.phase===1){[x,y]=schirm(o.b.x,o.b.y);const[u,v]=schirm(0,0),l=hypot(u-x,v-y)||1,w=min(210,l*.75);zx=(u-x)/l*w;zy=(v-y)/l*w}
 else{const b=o.b,p=[b.ecke[0]+b.zug[0]*b.s*1.75,b.ecke[1]+b.zug[1]*b.s*1.75],q=[p[0]+b.zug[0]*20,p[1]+b.zug[1]*20];[x,y]=schirm(...p);const[u,v]=schirm(...q);zx=u-x;zy=v-y}
 const e=o.d.kreis.firstChild;e.style.animation='none';void e.offsetWidth;e.style.animation='';k.transform=`translate(${klemm(x,26,o.W-46)}px,${klemm(y,o.oh,o.H-62)}px)`;k.setProperty('--zx',zx+'px');k.setProperty('--zy',zy+'px')}
function male(s,jetzt){const o=O,b=o.b,t=jetzt/1000;
 // Quer legt sich das Blatt beim Abziehen weiter um, sonst sähe man seine Rückseite nur von der Kante
 b.phi=o.eck?1.9+.85*stufe(12,44,b.s):1.9;b.ecke=lage(b,BX1,o.eck?BY1:BY0);const p=lage(b,BX0,o.eck?BY0:BY1),n=hypot(p[0]-b.ecke[0],p[1]-b.ecke[1]);b.zug=[(p[0]-b.ecke[0])/n,(p[1]-b.ecke[1])/n];
 // Wer zusieht, steht nie ganz still: Der Himmel wandert ein wenig im Lack. Unter der Hand ruht das Bild
 const w=o.schw=o.ruhig?0:klemm((o.schw||0)+(spielt()?-s:s)/1.2,0,1),K={...o.K,sx:w*1.3*sin(t*.47),sz:w*.9*sin(t*.36+1)};
 o.m.zeichne({dpr:o.dpr,K:linse(K),b,lt:[o.spieg,o.sonne,o.hell,.8],mn:o.mn,kd:[o.kv,1,o.mann]})}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=misch(a,v,t);O.d.schwarz.style.opacity=O.dunkel})};
/* Das Gemälde des Hofs: füllt das Bild, fährt auf den Tisch zu und gibt dann den Blick von oben frei */
function hofMal(){const o=O,i=o.hofB;if(!i)return;const W=o.W,H=o.H,bw=i.width,bh=i.height,g=max(W/bw,H/bh),z=misch(1,o.quer?1.9:1.55,o.hofZ),k=g*z,t=o.hofZ;let x=misch(klemm(W/2-.513*bw*k,W-bw*k,0),W/2-.513*bw*k,t),y=misch(klemm(H/2-.56*bh*k,H-bh*k,0),H*.54-.625*bh*k,t);x=klemm(x,W-bw*k,0);y=klemm(y,H-bh*k,0);i.style.width=bw*g+'px';i.style.height=bh*g+'px';i.style.transform=`translate(${x}px,${y}px) scale(${z})`}
/* Fourniers Gesicht: erst die Lider gesenkt, dann halb, dann offen. Zuletzt ist das Lächeln weg */
const FLICK=[[0,0,162,118,180,128],[162,0,162,118,180,128],[324,0,134,133,188,225]];
function miene(halb,zu,ernst){const o=O,g=o.mc;g.globalAlpha=1;g.globalCompositeOperation='copy';g.drawImage(BI['mann.webp'],0,0,512,512);g.globalCompositeOperation='source-atop';[halb,zu,ernst].forEach((a,i)=>{if(a>0){const f=FLICK[i];g.globalAlpha=a;g.drawImage(BI['augen.webp'],f[0],f[1],f[2],f[3],f[4],f[5],f[2],f[3])}});o.m.mann(g.canvas)}
/* Wo Fournier hinter dem Tisch steht: x,y ist der Punkt im Lack, an dem sein Gesicht erscheint, Y sein Abstand. Je näher er kommt, desto größer wird es */
function steh(x,y,Y){const L=linse({...O.K,sx:0,sz:0}),g=104,a=y-L.C[1],Z=(Y-y)*L.C[2]/a,X=x+(x-L.C[0])/a*(Y-y);O.mn=[X-.015*g,Y,g,Z-.62*g]}
/* Sein Weg: hinten aus dem Hof bis an den Tisch, zuletzt beugt er sich über den Abdruck */
const GEHT={hoch:[[-15,82,360],[-12,68,310],[-8,52,255],[-4,38,205],[-1,28,150],[0,25,92]],quer:[[-50,19,330],[-46,15,290],[-41,11,240],[-36,7,200],[-30,3,150],[-27,0,100]]},weg3=()=>GEHT[O.quer?'quer':'hoch'];

/* ---------- Der Ablauf ---------- */
const teil=n=>{const o=O;o.phase=n;o.auto=null;o.wink=false;o.d.kreis.classList.remove('an');o.ruhe=performance.now();if(o.f){o.f.p=welt(o.f.x,o.f.y);o.f.s=o.sz}};
async function ablauf(){const o=O,b=o.b,S=o.stuecke;
 // Ankunft: der Hof am Abend, der Tisch, dann der Blick von oben
 if(o.hofB){o.d.hof.hidden=false;o.hofZ=0;hofMal();await schlaf(120);neben(dunkel(0,700));const ms=o.ruhig?900:2500;neben(lauf(ms,t=>{o.hofZ=o.ruhig?0:t;hofMal()}));await schlaf(ms*.62);o.K=kamera('A');neben(fahre('W',1500));await lauf(ms*.34,t=>{o.d.hof.style.opacity=1-t});o.d.hof.hidden=true}
 else{await schlaf(120);o.K=kamera('A');neben(fahre('W',1400));await dunkel(0,800)}
 // Das Blatt des Schusters kommt auf den Tisch
 rascheln(.75);const st=o.start;b.da=1;neben(schlaf(520).then(()=>{Ton.spiel('tupf',.5,.7)}));await lauf(680,t=>{b.x=st.x+(o.quer?-46:-8)*(1-t);b.y=st.y+(o.quer?-10:-48)*(1-t);b.w=st.w+.35*(1-t);b.h=(1-t)*2});zitter(6);
 aufgabe('leg');teil(1);await bis();
 // Es passt: Das Blatt sinkt in den nassen Lack
 teil(0);aufgabe();Ton.reib(0);o.v=0;{const a={x:b.x,y:b.y,w:b.w,h:b.h,g:b.griff[2]},dw=winkel(DREH-a.w);await lauf(340,t=>{b.x=a.x*(1-t);b.y=a.y*(1-t);b.w=a.w+dw*t;b.h=a.h*(1-t);b.griff[2]=a.g*(1-t)})}Ton.spiel('satt',.9);zitter(22);
 neben(fahre('F',1700));await schlaf(o.ruhig?500:1150);
 // Merkmal für Merkmal zieht der Lack durch das Papier, im Takt von Bastides Notizen
 for(let i=0;i<4;i++){if(i===1)neben(fahre('H',2600));if(i)Ton.eisen(i===1?.030:.022,i===1?1180:2350);if(i===2)neben(schlaf(130).then(()=>Ton.eisen(.022,2350)));const j=i;neben(lauf(i?820:1150,t=>{b.sk[j]=t}));sage(0,i+1);const l=rede(i,S[i]);await schlaf(l+(i===3?420:240))}
 neben(fahre('F',1800));neben(lauf(2400,t=>{b.sg=t}));zitter(12);sage(1);await schlaf(rede(4,S[4])+500);sage(-1);
 // Wieder abziehen: Das Papier hat sich den Schritt gemerkt
 o.eck=o.quer;neben(fahre('Z',1300));neben(lauf(700,t=>{o.sz=b.s=LOSE*t;b.h=0}));Ton.spiel('los',.22,1.3);await schlaf(450);aufgabe('zieh');await schlaf(280);o.sz=b.s=LOSE;teil(2);await bis();
 teil(0);aufgabe();Ton.reib(0);Ton.spiel('los',.85);zitter(26);{const s0=b.s;neben(schlaf(120).then(()=>rascheln(.7)));await lauf(620,t=>{b.s=misch(s0,50,1-(1-t)**2)},1);await schlaf(o.ruhig?1100:650);await lauf(520,t=>{b.s=50+8*t;b.weg=64*t*t},1);b.da=0}
 // „Sie selbst, Papa.“
 neben(fahre('C',1500));await schlaf(o.ruhig?500:1050);sage(2);{const l=rede(5,S[5]);neben(schlaf(l*.42).then(()=>lauf(500,t=>{o.kv=1-.5*t})));await schlaf(l+750)}sage(-1);
 // Flach über den Lack: der leere Hof, der Himmel. Dann kommt jemand
 neben(lauf(1400,t=>{o.kv=misch(.5,1,t)}));o.d.sz.classList.add('still');await fahre('S',o.ruhig?600:2100);await schlaf(o.ruhig?400:900);
 if(o.mitMann)await erKommt();else neben(lauf(900,t=>{o.kv=misch(1,.3,t)}));
 sage(4);let l=rede(6,S[6]);if(o.mitMann){const[a,z]=weg3().slice(4);neben(lauf(l+500,t=>steh(misch(a[0],z[0],t),misch(a[1],z[1],t),misch(a[2],z[2],t))))}await schlaf(l+260);sage(5);l=rede(7,S[7]);
 if(o.mitMann){await schlaf(180);miene(1,0,0);await schlaf(70);miene(0,0,0);neben(schlaf(o.ruhig?200:520).then(()=>o.ruhig?miene(0,0,1):lauf(900,t=>miene(0,0,t))));l-=250}
 await schlaf(l+(o.mitMann?1350:700));sage(-1);await dunkel(1,o.mitMann?420:900);await schlaf(160);return o.eigen?'gut':'gezeigt'}
/* Klack, schleif. Er kommt aus dem hinteren Hof, kopfüber im Lack, mit jedem Schritt größer, und bleibt am Tisch stehen */
async function erKommt(){const o=O,W=weg3(),ton=[.26,.26,.42,.40,.74],seite=[-.5,-.4,-.3,-.15,0],dauer=[540,780,540,780,900];miene(0,1,0);steh(...W[0]);o.mann=0;neben(lauf(1100,t=>{o.mann=t}));neben(lauf(3200,t=>{o.sonne=misch(1,.16,t);o.hell=misch(1,.92,t);o.kv=misch(1,.26,t)}));
 for(let i=0;i<5;i++){const eisen=i%2===0,a=W[max(0,i-1)],z=W[i];sage(3,i+1);Ton.tritt(eisen,ton[i],seite[i]);if(eisen)zitter(i===4?18:7);
  // Links kürzer: Auf dem Eisen sinkt er ein, das andere Bein zieht er nach
  if(i)neben(lauf(eisen?330:640,t=>{const p=[0,1,2].map(k=>misch(a[k],z[k],t)),h=sin(PI*t)*p[2]/150;steh(p[0]+(eisen?-1.1:.8)*h,p[1]+(eisen?.9:-.7)*h,p[2])}));await schlaf(dauer[i])}
 await schlaf(o.ruhig?300:700);sage(-1);await schlaf(250)}

function weg(){if(document.hidden&&O){O.f=O.f2=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();Ton.still();Ton.reibAus()}}
function aufraeumen(o){removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);const m=o.m;setTimeout(()=>{try{m&&m.weg()}catch(e){}},600)}
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.still();Ton.reibAus();aufraeumen(o);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
/* Der Text der Erkenntnis in acht Stücken, genau wie die Aufnahme geschnitten ist: vier Merkmale, dann vier Sätze */
function zerlege(t){const m=String(t||'').match(/^(.*?[.])\s+(.*?[.])\s+(.*?(?:[“”"»]\.?))\s+(.*?[.])\s+(.*)$/);if(!m)return null;const a=m[1].split(/,\s+/);if(a.length!==4)return null;return[...a.map((s,i)=>i<3?s+',':s),m[2],m[3],m[4],m[5].trim()]}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-lack';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c);
 const o=O={...opt,lang:sprache(opt.lang),host,fertig,d:{sz:q('.sz'),schwarz:q('.schwarz'),hof:q('.hof'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),inh:q('.inh'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),satz:[],kreis:q('.kreis')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,sicht:'W',fahrt:0,fein:1,takt:0,taktn:0,pause:0,dunkel:1,f:null,f2:null,auto:null,eigen:false,ruhe:performance.now(),ruhig:ruhig(),raschK:0,vor:0,wink:false,
  v:0,lauft:0,vib:0,sz:0,schritte:0,quer:null,eck:false,start:null,eigenLage:false,mitMann:opt.mann!==false,mann:0,mn:[0,70,50,0],spieg:1,sonne:1,hell:1,kv:1,hofB:null,hofZ:0,
  b:{x:0,y:0,w:0,h:0,s:0,r:2.6,phi:1.9,bieg:0,weg:0,da:0,ecke:[0,0],zug:[0,1],griff:[0,0,0],sk:[0,0,0,0],sg:0}};
 o.stuecke=zerlege(opt.text);o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{if(!o.stuecke)throw new Error('Szene: Text fehlt');o.m=maler(o.ca);if(!o.m)throw new Error('Szene: kein WebGL');const B=n=>BI[n+'.webp'];
  o.m.bilder({blatt:B('blatt'),spur:B('spur'),holz:B('holz'),striche:B('striche'),spiegel:B('spiegel'),mann:B('mann'),kreide:B('kreide_'+o.lang)});{const c=leinwand(512,512);o.mc=c.getContext('2d')}
  // Unten: die vier Merkmale in einer Zeile, dann Satz für Satz; dazwischen der Schritt, so wie Lucien ihn beschrieben hat
  const G=GANG[nr()],Z=[o.stuecke.slice(0,4),[o.stuecke[4]],[o.stuecke[5]],[G[0],G[1],G[0],G[1],G[2]],[o.stuecke[6]],[o.stuecke[7]]];Z.forEach((z,i)=>{const p=document.createElement('p');p.className='satz'+(i===3?' gang':i===5?' name':'');p.setAttribute('aria-live','polite');z.forEach((t,k)=>{if(k)p.append(' ');const e=document.createElement('span');e.textContent=t;p.append(e)});o.d.inh.append(p);o.d.satz.push(p)});
  // Das Gemälde vom Hof ist schon geladen: auf eine eigene Leinwand malen, dann ist es sicher sofort da
   if(opt.hof&&opt.hof.naturalWidth&&opt.hof.complete)try{const i=opt.hof,g=min(1,2048/i.naturalWidth),c=leinwand(Math.round(i.naturalWidth*g),Math.round(i.naturalHeight*g));c.getContext('2d').drawImage(i,0,0,c.width,c.height);o.hofB=c;o.d.hof.append(c)}catch(e){}
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',rad,{passive:false});o.ca.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!o.zu)schluss('fehler')});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male(0,performance.now());try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac,o.lang);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen(o);host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfLack={vor,bereit,geht:()=>!spart()&&kann(),spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,male,masse,kamera,schirm,welt,vormachen,miene,steh,weg3,zerlege,linse,sage,aufgabe}};
})();
