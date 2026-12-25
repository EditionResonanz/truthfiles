/* Truth Files – „Kreide“ (kreide.js), Fall 2, sobald feststeht, wer Mr. Merrill ist und wer der Sohn.
   Auf dem Schreibtisch liegt die Zeitung mit dem Steckbrief. Satz für Satz kommt der Funkspruch, und der Spieler macht mit den Fotos, was dort steht:
   Mit der Kreide streicht er dem Mann Schnurrbart und Brille weg, der Abdruck auf der Nase bleibt. Mit dem Kohlestift zeichnet er der Frau Mütze und Jacke auf.
   Dann liegen die Namen aus der Passagierliste über den gedruckten, und wenn die Lampe wieder angeht, sehen die Fotos woanders hin.
   Die Fotos sind die gemalten Porträts des Falls im Druckraster von 1910, Schreibtisch, Zettel, Karten und Stift sind aus den Gemälden der Beweisstücke geschnitten.
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor.

   tfKreide.vor(ac,lang)   Bilder, Klänge, Stimme und Schriften schon vorher holen
   tfKreide.geht()         kann das Gerät die Szene zeichnen?
   tfKreide.bereit()       … und sind alle Bilder da?
   tfKreide.spiele(o)      Promise mit 'gut' (selbst gemacht), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                           Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, teil:'mann'|'junge'|'beide', schon:{mann,junge} (was früher schon gemacht wurde), funk:[die vier Sätze des Funkspruchs],
             kopf, namen:[2], besch:[2], lohn (alles aus dem Steckbrief), liste (der Eintrag der Passagierliste), gross, ton:()=>({v,f}), ac}
   tfKreide.laeuft()       läuft sie gerade? */
(()=>{'use strict';
if(window.tfKreide)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/kreide/kreide.js').replace(/[^/]*$/,'');
const SPR=['de','en','fr','it','es'],{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,random}=Math;
/* Sechs Stücke der Aufnahme je Sprache: Anfang und Dauer in Sekunden */
const ZT={de:[[0.13,2.285],[2.715,2.545],[5.56,2.85],[8.71,3.351],[12.361,1.99],[14.65,2.345]],en:[[0.13,2.352],[2.782,2.64],[5.722,2.771],[8.793,3.223],[12.316,2.04],[14.656,2.088]],fr:[[0.13,2.02],[2.45,2.461],[5.211,2.732],[8.242,3.548],[12.091,2.266],[14.657,2.421]],it:[[0.13,1.844],[2.274,2.339],[4.913,2.681],[7.894,3.395],[11.589,2.148],[14.037,2.647]],es:[[0.13,2.197],[2.627,2.797],[5.724,3.16],[9.184,3.326],[12.809,2.033],[15.142,2.5]]};

/* ---------- Die Bühne: Schreibtisch mit Morsetaste, Zeitungsblatt, zwei Fotos im alten Druckraster, Kreide und Kohle, Lampenlicht ----------
   Eine Einheit ist ein halber Punkt des Bildbogens. Das Foto des Mannes liegt um (0,0), das der Frau um (1180,0), das Blatt reicht von (-1080,-1500) bis (2266,1700). */
const RAU=`uniform sampler2D ra;float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(ra,(i+f+.5)/256.).r;}
vec3 lampe(vec2 s,vec4 li,vec2 A){vec2 e=(s-li.xy*A)/(li.z*max(A.x*.62,A.y*.62));e.x*=.86;float l=exp(-dot(e,e));return mix(vec3(.085,.052,.085),vec3(1.10,.985,.835),l)*li.w;}
`;
const VS_Q=`attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
const FS_G=`precision highp float;uniform vec2 A;uniform vec4 K,li,fe,wo;uniform vec3 ed,en;uniform vec2 se;uniform sampler2D ho,pa,fo,ma,tx;
${RAU}
float kasten(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-(b-a)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float bogen(vec2 p){return texture2D(fo,p/vec2(1040.,1710.)).r;}
float zone(float i,vec2 t){return bogen(clamp(t,2.,658.)*.25+vec2(130.*i,1320.));}
float zoneW(float i,vec2 t){return zone(i,t)*.28+(zone(i,t+vec2(15.,6.))+zone(i,t-vec2(15.,6.))+zone(i,t+vec2(-6.,15.))+zone(i,t+vec2(6.,-15.)))*.18;}
// Augenpaar einsetzen: a Platz im Foto, b Platz im Bogen, w wie sehr
float paar(float T,vec2 t,vec4 a,vec2 b,float w){vec2 d=min(t-a.xy,a.xy+a.zw-t);float m=clamp(min(d.x,d.y)/7.,0.,1.)*w;return m>0.?mix(T,bogen(t-a.xy+b),m):T;}
// Druckraster unter 45 Grad: große Punkte im Dunkeln, kleine im Hellen; von weitem nur noch Grau
float druck(vec2 q,float T,float px){vec2 u=vec2(q.x+q.y,q.x-q.y)*(.70710678*6.2831853/9.);float t=(cos(u.x)+cos(u.y))*.25+.5,w=px*.27+.015;return mix(smoothstep(-w,w,t-T),1.-T,smoothstep(1.7,3.1,px));}
float rand(vec2 p){return(rs(p*.0052)-.5)*9.+(rs(p*.031)-.5)*3.4+(rs(p*.14)-.5)*1.6;}
float schatten(float d,float h){float b=16.+h*95.;return smoothstep(b,-b*.45,d)*(.66-.26*h);}
float zahn(vec2 q){return rs(q*.17)*.42+rs(q*.41+9.)*.30+rs(q*.062+31.)*.28;}      // Zahn des Papiers: daran bleibt Kreide und Kohle hängen
float fleck(vec2 q,float f){float n=rs(q*.021+3.)*.6+rs(q*.06+11.)*.4;return smoothstep(n-.10,n+.10,f*1.3-.15);}
void main(){vec2 s=vec2(gl_FragCoord.x,A.y-gl_FragCoord.y),p=(s-vec2(A.x*.5,A.y*.5+K.w))/K.z+K.xy;float px=1./K.z;
 vec2 tp=(p+vec2(1080.,1500.))/1.75+vec2(432.,520.);vec3 f=texture2D(ho,tp/vec2(3600.,3000.)).rgb;
 const vec2 a0=vec2(-1080.,-1500.),b0=vec2(2266.,1700.);float n1=rand(p),d=kasten(p,a0,b0)+n1,m=smoothstep(px,-px,d);
 float d2=kasten(p-vec2(-15.,17.),a0,b0)+rand(p+517.),d3=kasten(p-vec2(-29.,35.),a0,b0)+rand(p+1311.);
 if(m<1.){f*=1.-schatten(kasten(p-vec2(-52.,62.),a0,b0),.30);f=mix(f,vec3(.50,.455,.375)*(.86+.2*rs(p*.05)),smoothstep(px,-px,d3));f*=1.-.45*smoothstep(16.,-4.,d2);
  f=mix(f,vec3(.60,.555,.465)*(.88+.18*rs(p*.05+7.)),smoothstep(px,-px,d2));f*=1.-.45*smoothstep(16.,-4.,d);}
 if(m>0.){// Zeitungspapier: dünn, grau, zweimal gefaltet; die Rückseite scheint eine Spur durch
  vec2 pu=vec2((p.x+1500.)/4620.,(p.y+700.)/4620.+.33);vec3 g=texture2D(pa,pu).rgb;g=mix(g,vec3(dot(g,vec3(.34,.42,.24))),.52)*vec3(.925,.895,.835);
  float fa=(rs(p*vec2(.09,.022))-.5)*.05+(rs(p*vec2(.31,.31))-.5)*.05;g*=1.+fa;
  float kn=p.x-590.+(rs(vec2(p.y*.01,3.))-.5)*8.;g*=1.-.16*exp(-kn*kn/90.)+.07*exp(-(kn-16.)*(kn-16.)/160.)-.05*exp(-(kn+60.)*(kn+60.)/9000.);
  vec2 tu=(p+vec2(1116.,1512.))*.6/2048.;g*=1.-.055*texture2D(tx,vec2(.98-tu.x,tu.y),2.6).r;
  vec2 r2=vec2(rs(p*.21),rs(p*.21+9.))-.5;const vec3 druckfarbe=vec3(.118,.103,.112);
  float ti=smoothstep(.30,.70,texture2D(tx,tu+r2*.0010).r)*(.90-.16*rs(p*.33)),alt=ti;
  // die beiden Fotos
  bool sie=p.x>590.;vec2 q=p-vec2(sie?1180.:0.,0.);float ov=length(q/vec2(498.,636.));
  float kr=(ov-1.)*560.,ring=smoothstep(3.6+px,3.6,abs(kr-13.))*.86;ti=max(ti,ring*(.9-.2*rs(p*.3)));
  float ko=zahn(q);vec3 kreide=vec3(.915,.905,.875)*(.90+.18*ko);float staub=0.,kohle=0.;
  vec2 t=clamp(q*.5+vec2(260.,330.),vec2(1.),vec2(519.,659.));vec4 M=texture2D(ma,vec2(clamp(q.x*.5+260.,1.,519.)+(sie?520.:0.),clamp(q.y*.5+330.,1.,659.))/vec2(1040.,660.));float innen=step(abs(q.x),519.)*step(abs(q.y),659.);
  float bild=smoothstep(1.2*px+1.,-1.2*px-1.,kr);
  if(!sie){
   float z0=smoothstep(.02,.40,zone(0.,t)),z1=smoothstep(.02,.40,zone(1.,t)),a=fleck(q,fe.x)*z0,b=fleck(q,fe.y)*z1;
   float kn=(ko-.5)*.36,weg=max(max(smoothstep(.20,.74,M.r+kn)*z0,a),max(smoothstep(.16,.62,M.g+kn)*z1,b));
   if(bild>0.){float T=bogen(t),R=bogen(t+vec2(520.,0.));const vec4 au=vec4(126.,234.,224.,86.);
    R=paar(R,t,au,vec2(520.,1320.),ed.x);R=paar(R,t,au,vec2(760.,1320.),ed.y);R=paar(R,t,au,vec2(520.,1408.),ed.z);ti=mix(ti,druck(q,mix(T,R,weg),px)*.93,bild);}
   // Kreide: Blau zählt langsamer, daran sieht man die Spuren der Hand. Danach mit dem Handballen verrieben: ein heller Schleier, ein paar Krümel
   float voll=max(a,b)*(.62+.5*rs(q*vec2(.013,.06)+7.)),dick=min(1.,M.b*1.55+voll*.45)*innen;
   if(se.x<1.)staub=smoothstep(ko-.17,ko+.17,dick*1.12-.03)*step(.02,dick)*(.56+.38*dick);
   if(se.x>0.){float w=0.;for(int i=0;i<8;i++){float an=float(i)*2.4,ra=5.+float(i)*3.6;w+=texture2D(ma,(clamp(q*.5+vec2(260.,330.)+vec2(cos(an)*1.7,sin(an))*ra,vec2(1.),vec2(519.,659.)))/vec2(1040.,660.)).b;}
    w=min(1.,w*.17)*innen;float wisch=.74*w*(.10+.26*rs(q*vec2(.011,.045)+3.)+.10*(rs(q*vec2(.05,.4))-.5)+.12*(.5-ko)),kr2=step(.905,rs(q*.27+50.))*step(.62,rs(q*.071+20.))*smoothstep(.05,.4,w)*.8;
    staub=mix(staub,clamp(max(wisch,kr2),0.,1.),se.x);}
  }else{
   float wb=(rs(q*.011)-.5)*22.+(rs(q*.047)-.5)*7.,l1=abs(fract((q.y*.80+q.x*.60+wb)/14.)-.5)*2.,l2=abs(fract((q.y*.94-q.x*.34+wb*1.3)/17.)-.5)*2.,rf=l1*.34;
   float z2=smoothstep(.02+rf,.20+rf,zoneW(2.,t)),z3=smoothstep(.02+rf,.20+rf,zoneW(3.,t)),drin=smoothstep(26.,-10.,kr+(rs(q*.045)-.5)*30.-l1*14.),aus=smoothstep(130.,30.,kr+(rs(q*.03)-.5)*70.-l1*34.)*smoothstep(0.,46.,659.-abs(q.y)-l1*34.)*smoothstep(0.,40.,519.-abs(q.x)-l1*28.);
   float c=max(max(smoothstep(.05,.50,M.r+(ko-.5)*.35-rf*.25)*z2*aus,fleck(q,fe.z)*z2*drin),max(smoothstep(.05,.50,M.g+(ko-.5)*.35-rf*.25)*z3*aus,fleck(q,fe.w)*z3*drin))*innen;
   if(bild>0.){float T=bogen(t+vec2(0.,660.));const vec4 au=vec4(199.,247.,192.,60.);T=paar(T,t,au,vec2(760.,1408.),en.x);T=paar(T,t,au,vec2(0.,1490.),en.y);T=paar(T,t,au,vec2(230.,1490.),en.z);ti=mix(ti,druck(q,T,px)*.93,bild);}
   if(c>0.){// Kohlestift: schraffiert in zwei Richtungen, zieht Kanten nach, bleibt am Papier hängen
    vec2 u=t+vec2(520.,660.);float J=bogen(u),gx=bogen(u+vec2(1.6,0.))-bogen(u-vec2(1.6,0.)),gy=bogen(u+vec2(0.,1.6))-bogen(u-vec2(0.,1.6)),ka=smoothstep(.10,.34,length(vec2(gx,gy))),du=1.-J;
    float w=.16+px*.13;
    float s1=smoothstep(l1-w,l1+w,(du-.16)*1.75),s2=smoothstep(l2-w,l2+w,(du-.50)*1.9);float k=max(max(s1*.80,s2*.92),ka*.95);k=mix(k,du,smoothstep(1.9,3.6,px)*.8);
    kohle=max(k,du*.34)*smoothstep(.05,.42,1.02-ko*.62+k*.12)*(.80+.34*(1.-ko));kohle=clamp(kohle,0.,1.);ti=mix(ti,0.,c*bild);kohle*=c*mix(.55,1.,bild);}
  }
  g=mix(g,druckfarbe,ti*.95);g=mix(g,vec3(.098,.086,.096),kohle*.94);
  if(staub>0.){vec2 e=vec2(2.2,-2.2);float hk=(zahn(q+e)-ko)*.9;g=mix(g,kreide*(1.+hk*.35),clamp(staub,0.,1.));}
  // Die Morsetaste steht auf dem Blatt
  vec2 ks=(tp-vec2(1900.,700.))*.25;if(ks.x>1.&&ks.y>1.&&ks.y<224.&&ks.x<129.){g*=1.-.74*bogen(vec2(280.+ks.y,1560.+ks.x));}
  vec2 ke=(tp-vec2(2120.,800.))*.5;float taste=0.;if(ke.x>1.&&ke.y>1.&&ke.y<259.&&ke.x<149.)taste=smoothstep(.35,.65,bogen(vec2(ke.y,1560.+ke.x)));
  g*=1.+.08*smoothstep(-9.*px,-1.*px,d);f=mix(f,g,m*(1.-taste));}
 vec3 l=lampe(s,li,A);vec2 w1=(p-wo.xy)*vec2(1.,1.2);l*=1.+vec3(.30,.31,.30)*(wo.w*exp(-dot(w1,w1)/(wo.z*wo.z)));
 gl_FragColor=vec4(f*l,1.);}`;
const VS_V=`attribute vec4 a;varying vec2 u;void main(){u=a.zw;gl_Position=vec4(a.xy,0.,1.);}`;
const FS_V=`precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 art;uniform vec4 li,rg;uniform vec2 A;
${RAU}void main(){if(art.x>0.){vec2 i=step(rg.xy,u)*step(u,rg.zw);float a=texture2D(t,u,art.x).a*i.x*i.y*art.y;gl_FragColor=vec4(vec3(.030,.016,.034)*a,a);}
 else{vec4 c=texture2D(t,u);vec3 l=lampe(vec2(gl_FragCoord.x,A.y-gl_FragCoord.y),li,A);gl_FragColor=vec4(c.rgb*(l*1.02+.03*c.a),c.a);}}`;
function maler(ca){const g=ca.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getProgramInfoLog(p));
  const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}return{p,u}};
 const G=prog(VS_Q,FS_G),V=prog(VS_V,FS_V),bq=g.createBuffer(),bv=g.createBuffer(),ecken=new Float32Array(16);
 g.bindBuffer(g.ARRAY_BUFFER,bq);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.bindBuffer(g.ARRAY_BUFFER,bv);g.bufferData(g.ARRAY_BUFFER,ecken,g.DYNAMIC_DRAW);
 const tex=(e,q,{rep,mip,vor,grau}={})=>{const t=g.createTexture(),F=grau?g.LUMINANCE:g.RGBA;g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!vor);g.pixelStorei(g.UNPACK_ALIGNMENT,1);
   if(q.data&&!q.getContext)g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,q.w,q.h,0,g.LUMINANCE,g.UNSIGNED_BYTE,q.data);else g.texImage2D(g.TEXTURE_2D,0,F,F,g.UNSIGNED_BYTE,q);
   for(const s of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,s,rep?g[rep]:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);return t};
 {const n=new Uint8Array(65536);let s=77;for(let i=0;i<65536;i++){s=s*16807%2147483647;n[i]=s>>8&255}tex(0,{data:n,w:256,h:256},{rep:'REPEAT'})}
 let maEinh=null;
 const licht=(P,z)=>{g.uniform2f(P.u.A,ca.width,ca.height);g.uniform4fv(P.u.li,z.li);g.uniform1i(P.u.ra,0)};
 return{g,
  bilder(b){tex(1,b.tisch);tex(2,b.papier,{rep:'MIRRORED_REPEAT',mip:1});tex(3,b.fotos,{grau:1});tex(6,b.stifte,{mip:1,vor:1});tex(7,b.karten,{mip:1,vor:1})},
  schrift(c){tex(5,c,{mip:1,grau:1})},
  spur(c){maEinh=tex(4,c)},
  /* nur das Stück der Leinwand hochladen, auf dem gerade gestrichen wurde */
  nach(d,x,y){g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,maEinh);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,d)},
  zeichne(z){const W=ca.width,H=ca.height,q=z.dpr,K=z.K;g.viewport(0,0,W,H);g.disable(g.BLEND);g.useProgram(G.p);g.bindBuffer(g.ARRAY_BUFFER,bq);const a=g.getAttribLocation(G.p,'q');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
   licht(G,z);g.uniform4f(G.u.K,K.cx,K.cy,K.k*q,K.oy*q);for(const n of['fe','wo'])g.uniform4fv(G.u[n],z[n]);for(const n of['ed','en'])g.uniform3fv(G.u[n],z[n]);g.uniform2fv(G.u.se,z.se);['ho','pa','fo','ma','tx'].forEach((n,i)=>g.uniform1i(G.u[n],i+1));g.drawArrays(g.TRIANGLES,0,3);g.disableVertexAttribArray(a);
   if(!z.vier.length)return;g.useProgram(V.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindBuffer(g.ARRAY_BUFFER,bv);const e=g.getAttribLocation(V.p,'a');g.enableVertexAttribArray(e);g.vertexAttribPointer(e,4,g.FLOAT,false,0,0);licht(V,z);
   for(const v of z.vier){for(let i=0;i<4;i++){const p=v.e[i];ecken[i*4]=((p[0]-K.cx)*K.k*2)*q/W;ecken[i*4+1]=-((p[1]-K.cy)*K.k+K.oy)*2*q/H;ecken[i*4+2]=v.u[i&1?2:0];ecken[i*4+3]=v.u[i>1?3:1]}
    g.bufferSubData(g.ARRAY_BUFFER,0,ecken);g.uniform1i(V.u.t,v.t);g.uniform2f(V.u.art,v.b||0,v.s||0);g.uniform4fv(V.u.rg,v.u);g.drawArrays(g.TRIANGLE_STRIP,0,4)}g.disableVertexAttribArray(e)},
  weg(){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}}}

/* ---------- Texte: DE, EN, FR, IT, ES. Funkspruch, Steckbrief und Passagierliste kommen aus der Akte selbst ---------- */
const T={
 bart:['Nimm die Kreide und streich den Schnurrbart weg.','Take the chalk and rub out the moustache.','Prends la craie et efface la moustache.','Prendi il gesso e cancella i baffi.','Toma la tiza y borra el bigote.'],
 brille:['Und jetzt die Brille.','And now the spectacles.','Et maintenant les lunettes.','E adesso gli occhiali.','Y ahora los anteojos.'],
 muetze:['Nimm den Kohlestift und zeichne ihr eine Mütze auf.','Take the charcoal and draw a cap on her.','Prends le fusain et dessine-lui une casquette.','Prendi il carboncino e disegnale un berretto.','Toma el carboncillo y dibújale una gorra.'],
 jacke:['Und jetzt die Jacke.','And now the jacket.','Et maintenant la veste.','E adesso la giacca.','Y ahora la chaqueta.'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
/* Die vier Stellen: in welchem Foto, mit welchem Werkzeug, Breite des Strichs in Einheiten und in Bildschirmpunkten, welcher Teil genügt, wie lange an einem Fleck gerieben wird (in Strichbreiten) */
const ST=[{n:'bart',x:0,w:0,r:42,rp:24,genug:.82,lang:3},{n:'brille',x:0,w:0,r:46,rp:25,genug:.80,lang:1.9},{n:'muetze',x:1180,w:1,r:66,rp:28,genug:.68,lang:.9},{n:'jacke',x:1180,w:1,r:66,rp:28,genug:.66,lang:.9}];
const KLANG=['kreide','kohle','horn','lampe','tupf','glatt1','glatt2','glatt3'],BI={},klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),misch=(a,b,t)=>a+(b-a)*t;
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
const BILDER=['tisch.webp','papier.webp','fotos.webp','stifte.webp','karte1.webp','karte2.webp','funk.webp'];
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n;return i}

/* ---------- Klänge: Kreide und Kohle sind nur zu hören, solange sie sich bewegen, und je schneller, desto heller ---------- */
const Ton={ac:null,buf:{},holt:{},aus:null,red:null,kr:null,
 an(ac,l){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};this.kr=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  for(const n of[...KLANG,l])if(!this.holt[n])this.holt[n]=(async()=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){this.holt[n]=null}})()},
 spiel(n,v,r){const A=this.ac,b=this.buf[n],p=O?O.pegel('f'):0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=r||1;g.gain.value=v*p;q.connect(g);g.connect(this.aus);q.start()}catch(e){}},
 /* v: Tempo der Hand in Bildschirmpunkten je Sekunde, 0 = still */
 reib(v,n){const A=this.ac;let k=this.kr;const p=O?O.pegel('f'):0;if(!A||A.state!=='running')return;
  if(!k){if(!(v>0)||!(p>0)||!this.buf.kreide||!this.buf.kohle)return;try{k=this.kr={};for(const n of['kreide','kohle']){const q=A.createBufferSource(),g=A.createGain();q.buffer=this.buf[n];q.loop=true;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start(0,random()*2);k[n]={q,g}}}catch(e){this.kr=null;return}}
  const c=A.currentTime,l=v>0?p*klemm(.14+v/2600,.14,.55):0,r=klemm(.74+v/3400,.74,1.22);for(const m of['kreide','kohle']){k[m].g.gain.setTargetAtTime(m===n?l:0,c,.035);k[m].q.playbackRate.setTargetAtTime(r,c,.06)}},
 reibAus(){const k=this.kr;this.kr=null;if(k)try{const c=this.ac.currentTime;for(const n in k){k[n].g.gain.setTargetAtTime(0,c,.03);k[n].q.stop(c+.2)}}catch(e){}},
 /* Der Funker bittet um Aufmerksamkeit: lang, kurz, lang, kurz, lang. Derselbe Ton wie im Rätsel mit den Morsezeichen */
 morse(){const A=this.ac,p=O?O.pegel('f'):0;if(!A||!(p>0)||A.state!=='running')return;try{let t=A.currentTime+.12;const u=.062;for(const d of[3,1,3,1,3]){const o=A.createOscillator(),g=A.createGain(),v=.075*p;o.frequency.value=640;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.setValueAtTime(v,t+d*u-.012);g.gain.exponentialRampToValueAtTime(.0001,t+d*u);o.connect(g);g.connect(this.aus);o.start(t);o.stop(t+d*u+.03);t+=(d+1)*u}}catch(e){}},
 /* Stück i der Aufnahme; gibt die Dauer in Sekunden zurück, 0 heißt: Es spricht niemand */
 sprich(i){const A=this.ac,b=this.buf[SPR[nr()]],p=O?O.pegel('v'):0,z=ZT[SPR[nr()]][i];this.still();if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return 0;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime+.02;q.buffer=b;g.gain.setValueAtTime(p,c);q.connect(g);g.connect(A.destination);q.start(c,z[0],z[1]);this.red={q,g};return z[1]}catch(e){return 0}},
 still(){const r=this.red;this.red=null;if(r)try{const c=this.ac.currentTime;r.g.gain.cancelScheduledValues(c);r.g.gain.setValueAtTime(r.g.gain.value,c);r.g.gain.linearRampToValueAtTime(0,c+.09);r.q.stop(c+.1)}catch(e){}}};
const rascheln=v=>{const o=O;let k;do k=1+(random()*3|0);while(k===o.raschK);o.raschK=k;Ton.spiel('glatt'+k,v,.86+random()*.16)};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
let kannGl=null;
function kann(){if(kannGl===null)try{const c=leinwand(4,4),g=c.getContext('webgl');kannGl=!!g&&g.getParameter(g.MAX_TEXTURE_SIZE)>=2048&&g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)>=8&&(g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)||{precision:0}).precision>0;const l=g&&g.getExtension('WEBGL_lose_context');l&&l.loseContext()}catch(e){kannGl=false}return kannGl}
const sprache=l=>SPR.includes(l)?l:'en';
function vor(ac,l){if(spart()||!kann())return;BILDER.forEach(bild);Ton.an(ac,sprache(l));try{document.fonts.load('60px "Mea Culpa"','a');document.fonts.load('900 60px "Playfair Display"','a');document.fonts.load('17px "Special Elite"','a');document.fonts.load('700 60px "UnifrakturCook"','a')}catch(e){}}
const bereit=()=>!spart()&&!O&&kann()&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten der Funkspruch auf seinem Zettel ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:none}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000fa 62%,#000000d9 80%,#0000);transition:opacity .6s}.oben>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold);white-space:nowrap}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:0 10px calc(10px + env(safe-area-inset-bottom))}.breit .unten{justify-content:flex-start;padding-left:max(18px,3vw);padding-right:max(18px,3vw);padding-bottom:22px}.breit.rechts .unten{justify-content:flex-end}
.funk{width:min(100%,calc(470px*var(--f)));border-style:solid;border-width:14px 34px 26px 38px;border-image:url("${BASIS}img/funk.webp") 34 178 104 206 fill/15px 48px 28px 56px stretch;padding:7px 8px 9px;color:#2b1c13;font:400 calc(17.5px*var(--f))/1.32 'Special Elite','Courier New',monospace;letter-spacing:.02em;display:flex;align-items:center;justify-content:center;text-align:center;text-wrap:balance;filter:drop-shadow(-5px 8px 7px #000000b0);transform:translateY(calc(100% + 40px)) rotate(-4deg);opacity:0;transition:transform .55s cubic-bezier(.2,.85,.3,1),opacity .2s}.funk.an{transform:rotate(-.7deg);opacity:1}.funk em,.funk i{font-style:normal}.funk i{visibility:hidden}.breit .funk{width:min(29vw,calc(400px*var(--f)));font-size:calc(18.5px*var(--f))}
.unten{position:relative;z-index:0}.grund{position:absolute;z-index:-1;left:0;right:0;bottom:0;height:78px;background:linear-gradient(#0000,#000000d0 62%,#000000f2);opacity:0;transition:opacity .6s}.funk.an~.grund{opacity:1}.breit .grund{display:none}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:reib 3s ease-in-out infinite}@keyframes reib{0%,8%{transform:none;opacity:0}15%{transform:none;opacity:1}34%{transform:translate(var(--zx),var(--zy))}52%{transform:translate(0,calc(var(--zy) + var(--zz)))}70%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:5s}.sz,.funk{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><p class="funk"><em><span></span><i></i></em></p><div class="grund"></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>max(0,SPR.indexOf(O.lang)),tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn,roh)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,roh,ok(){o.wart.delete(w);ok()}})});
const neben=p=>{p.catch(e=>{if(e!==ENDE)throw e})}; // läuft nebenher weiter
addEventListener('unhandledrejection',e=>{if(e.reason===ENDE)e.preventDefault()}); // Überspringen bricht auch das ab, was gerade nebenher lief
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}

/* ---------- Bühne vermessen ---------- */
function rahmen(x0,x1,y0,y1,l,r,oben,unten,kmax){const o=O,k=min((o.W-l-r)/(x1-x0),(o.H-oben-unten)/(y1-y0),kmax||9);return{k,cx:(x0+x1)/2-(l-r)/2/k,cy:(y0+y1)/2,oy:(oben-unten)/2}}
/* W beide Fotos, 0–3 die vier Stellen, N näher an der Nase, K und L Foto mit Namen, P beide zusammen */
function kamera(n){const o=O,ob=o.oh-8,un=o.breit?14:o.uh+6,z=o.W<600?6:20;
 switch(n){case'0':case'1':return rahmen(-345,325,-600,340,z,z,ob,un,1.02);
  case'2':return rahmen(690,1650,-670,300,z,z,ob,un,.95);case'3':return rahmen(660,1700,-600,690,z,z,ob,un,.95);
  case'N':{const a=kamera('0'),k=a.k*1.34;return{k,cx:a.cx+(-50-a.cx)*.5,cy:a.cy+(-72-a.cy)*.6,oy:a.oy}}case'K':return rahmen(-560,560,-640,o.W>o.H?1262:1100,z,z,ob,18,.9);case'L':return rahmen(620,1740,-640,o.W>o.H?1262:1100,z,z,ob,18,.9);
  case'P':return rahmen(-520,1700,-660,1262,z,z,ob,18,.6);
  case'V':return rahmen(-620,1800,-1060,1090,z,z,ob,un,.6);default:return rahmen(-540,1720,-960,1010,z,z,ob,un,.6)}}
function masse(){const o=O;if(!o)return;const d=o.d,s=d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.5,H/690):W>=600&&H>=800?1.2:1);o.breit=W>=900&&H<820||W>=640&&H<520;s.classList.toggle('breit',o.breit);
 const a=d.aufgabe.textContent,b=[d.da.textContent,d.fehlt.textContent];
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight=d.funk.style.minHeight='';let h=0,u=0;for(const t of ST.map(q=>tx(q.n))){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';d.fehlt.textContent='';for(const t of o.saetze){d.da.textContent=t;u=max(u,d.funk.offsetHeight)}d.funk.style.minHeight=u+'px';o.oh=d.oben.offsetHeight;o.uh=u+14;if(o.oh+o.uh+min(300,H*.48)<=H||o.breit&&o.oh+u+40<=H)break}
 d.aufgabe.textContent=a;[d.da.textContent,d.fehlt.textContent]=b;if(o.sicht)o.K=kamera(o.sicht);
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`}
const zwischen=(a,b,t)=>{const k=a.k*(b.k/a.k)**t,q=abs(b.k-a.k)<1e-6?t:(1/a.k-1/k)/(1/a.k-1/b.k);return{k,cx:misch(a.cx,b.cx,q),cy:misch(a.cy,b.cy,q),oy:misch(a.oy,b.oy,t)}};
const schirm=(x,y)=>{const o=O,K=o.K;return[(x-K.cx)*K.k+o.W/2,(y-K.cy)*K.k+o.H/2+K.oy]},welt=(sx,sy)=>{const o=O,K=o.K;return[(sx-o.W/2)/K.k+K.cx,(sy-o.H/2-K.oy)/K.k+K.cy]};
const fahre=(n,ms,roh)=>{const o=O,a={...o.K};o.sicht=n;const id=o.fahrt=(o.fahrtNr=(o.fahrtNr||0)+1);return lauf(ms,t=>{if(o.fahrt===id)o.K=zwischen(a,kamera(n),t)},roh).then(()=>{if(o.fahrt===id)o.fahrt=0})};

/* ---------- Streichen und Zeichnen ---------- */
const wurf=n=>{const v=sin(n*127.1+11.7)*43758.5453;return v-Math.floor(v)};
const breite=()=>{const S=ST[O.st];return max(S.r,S.rp/O.K.k)};
/* Felder jeder Stelle aus dem Bildbogen: daran misst die Szene, wie viel schon weg oder gezeichnet ist */
function felder(){const c=leinwand(520,165),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(BI['fotos.webp'],0,1320,520,165,0,0,520,165);const d=g.getImageData(0,0,520,165).data;
 return ST.map((S,i)=>{const L=[];for(let y=0;y<165;y++)for(let x=0;x<130;x++)if(d[(y*520+x+130*i)*4]>140)L.push(8*x-516,8*y-656);const n=L.length/2,j=max(1,Math.floor(n/420)),P=[];for(let k=0;k<n;k+=j)P.push(L[k*2],L[k*2+1]);
  // Zeilen für das Vormachen: hin und her über die ganze Stelle
  const zeilen=[],h=S.w?104:62;let y0=1e9,y1=-1e9;for(let k=1;k<L.length;k+=2){y0=min(y0,L[k]);y1=max(y1,L[k])}const m=max(1,round((y1-y0)/h));for(let q=0;q<=m;q++){const y=misch(y0+h*.32,y1-h*.32,m?q/m:.5);let a=1e9,b=-1e9;for(let k=0;k<L.length;k+=2)if(abs(L[k+1]-y)<h*.6){a=min(a,L[k]);b=max(b,L[k])}if(b>a)zeilen.push(q%2?[b,y]:[a,y],q%2?[a,y]:[b,y])}
  return{P,n:P.length/2,da:new Float32Array(P.length/2),nz:0,zeilen,y0,y1}})}
/* Ein Stück Strich, aus einzelnen Borstenspuren, damit man die Richtung der Hand sieht */
function streiche(ax,ay,bx,by,br){const o=O,S=ST[o.st],r=br||breite(),c=o.sc,ox=S.x?780:260,l=hypot(bx-ax,by-ay)||1,nx=-(by-ay)/l,ny=(bx-ax)/l,N=11,rot=o.st%2?'0,255,62':'255,0,62';o.weg+=l;
 c.save();c.beginPath();c.rect(S.x?520:0,0,520,660);c.clip();c.globalCompositeOperation='lighter';c.lineCap='butt';c.lineWidth=r/N*1.8;
 for(let i=0;i<N;i++){const f=i/(N-1)*2-1,q=o.weg/70+i*9.7,z=misch(wurf(Math.floor(q)+i*31),wurf(Math.floor(q)+1+i*31),q%1),al=(.10+.42*z*z)*(1-.35*f*f);c.strokeStyle=`rgba(${rot},${al.toFixed(3)})`;const u=nx*f*r*.86,v=ny*f*r*.86;c.beginPath();c.moveTo(ox+(ax+u)/2,330+(ay+v)/2);c.lineTo(ox+(bx+u)/2,330+(by+v)/2);c.stroke()}c.restore();
 const m=r/2+3,x0=klemm(Math.floor(ox+min(ax,bx)/2-m),0,1039),y0=klemm(Math.floor(330+min(ay,by)/2-m),0,659),x1=klemm(ceil(ox+max(ax,bx)/2+m),1,1040),y1=klemm(ceil(330+max(ay,by)/2+m),1,660);if(x1>x0&&y1>y0)o.m.nach(c.getImageData(x0,y0,x1-x0,y1-y0),x0,y0);
 const F=o.F[o.st],R=(r*.86)**2,dx=bx-ax,dy=by-ay,ll=dx*dx+dy*dy||1;for(let i=0;i<F.n;i++)if(F.da[i]<S.lang){const px=F.P[i*2]-ax,py=F.P[i*2+1]-ay,t=klemm((px*dx+py*dy)/ll,0,1);if((px-dx*t)**2+(py-dy*t)**2<R&&(F.da[i]+=l/r)>=S.lang)F.nz++}
 if(!br){o.vib+=l*o.K.k;if(o.vib>54){o.vib=0;zitter(3)}}}
/* Was der Spieler früher schon gestrichen hat, liegt fertig auf dem Foto */
const schonDa=i=>{const o=O,Z=o.F[i].zeilen;o.st=i;for(let k=1;k<Z.length;k++)streiche(Z[k-1][0],Z[k-1][1]+random()*8,Z[k][0],Z[k][1]+random()*8,ST[i].r*1.05)};
/* ---------- Greifen, tippen, Tasten ---------- */
const spielt=()=>O.phase===1;
function tat(ich){const o=O;o.ruhe=performance.now();o.wink=false;o.d.kreis.classList.remove('an');if(ich)o.eigen=true}
const spitze=(x,y,t)=>{const o=O,q=welt(x,y-(t==='touch'?16:0));q[0]-=ST[o.st].x;return q};
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button||o.f)return;e.preventDefault();o.f={id:e.pointerId,art:e.pointerType,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,los:false,t:performance.now(),p:null};o.auto=null;if(spielt())tat();o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O;if(!o)return;const f=o.f;o.zeiger=e.pointerType;if(!f){if(e.pointerType==='mouse')o.maus=[e.clientX,e.clientY];return}if(e.pointerId!==f.id)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():0;for(const q of l&&l.length?l:[e])bewege(q.clientX,q.clientY)}
function bewege(cx,cy){const o=O,f=o.f,w=hypot(cx-f.x,cy-f.y);if(!w)return;f.x=cx;f.y=cy;o.maus=[cx,cy];if(!f.los){if(hypot(cx-f.x0,cy-f.y0)<5)return;f.los=true}
 if(!spielt()){f.p=null;return}tat(true);const q=spitze(cx,cy,f.art);if(f.p){streiche(f.p[0],f.p[1],q[0],q[1]);o.v=max(o.v,min(2600,w/.016));o.lauft=performance.now();genug()}else if(hypot(f.x0-cx,f.y0-cy)<40){const a=spitze(f.x0,f.y0,f.art);streiche(a[0],a[1],q[0],q[1])}f.p=q;o.wz.x=q[0]+ST[o.st].x;o.wz.y=q[1]}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.f=null;o.d.sz.classList.remove('greift');if(!spielt())return;if(!f.los&&e.type==='pointerup'&&performance.now()-f.t<600){tat(true);vormachen()}else tat()}
const genug=()=>{const o=O,F=o.F[o.st];if(o.weiter&&F.nz/F.n>=ST[o.st].genug)o.weiter()};
/* Ohne Ziehen: antippen oder eine Taste genügt, dann macht die Hand das nächste Drittel von selbst */
function vormachen(){const o=O;if(o.auto||!spielt())return;const F=o.F[o.st],Z=F.zeilen;let l=0;for(let i=1;i<Z.length;i++)l+=hypot(Z[i][0]-Z[i-1][0],Z[i][1]-Z[i-1][1]);o.auto={Z,l,s:F.auto||0,bis:min(l,(F.auto||0)+l/3+1),p:null}}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0];if(!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||p===o.d.weg&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat||!spielt())return;tat(true);vormachen()}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),s=min(.12,roh/1000),jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird gröber gemalt, statt zu ruckeln
 if(o.fein>.5&&roh<400&&roh>0){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>28){o.fein=o.fein>.8?.7:.5;const K=o.K;masse();if(o.fahrt)o.K=K}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(l.roh?p:p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 vorgang(s,jetzt);if(spielt())hilfe(jetzt);
 // Bewegt sich nichts, genügt jedes dritte Bild: Nur die Lampe atmet
 const los=o.laeufe.size||o.f||o.auto||o.v||jetzt-o.lauft<400;if(los||o.pause++%3===0){if(los)o.pause=0;male(s,jetzt)}}
function vorgang(s,jetzt){const o=O,a=o.auto,S=ST[o.st],w=o.wz;
 if(a&&spielt()){const v=(S.w?2500:1150)*(o.ruhig?1.6:1),n=min(a.bis,a.s+v*s);let l=0;for(let i=1;i<a.Z.length;i++){const p=a.Z[i-1],q=a.Z[i],d=hypot(q[0]-p[0],q[1]-p[1]);const u0=max(a.s,l),u1=min(n,l+d);if(u1>=u0&&d>0){const A=[misch(p[0],q[0],(u0-l)/d),misch(p[1],q[1],(u0-l)/d)],B=[misch(p[0],q[0],(u1-l)/d),misch(p[1],q[1],(u1-l)/d)];if(u1>u0)streiche(A[0],A[1],B[0],B[1]);w.x=B[0]+S.x;w.y=B[1]}l+=d}
  a.s=n;o.F[o.st].auto=n;o.v=v*o.K.k;o.lauft=jetzt;if(n>=a.bis-.5){o.auto=null;o.ruhe=jetzt;if(n>=a.l-1&&o.weiter)o.weiter();else genug()}else genug()}
 if(jetzt-o.lauft>70)o.v*=exp(-s/.05);if(o.v<30)o.v=0;Ton.reib(o.v,S.w?'kohle':'kreide');
 // Das Werkzeug: drückt, solange gestrichen wird, sonst wartet es neben der Stelle; mit der Maus folgt es dem Zeiger
 const an=o.f&&o.f.p&&spielt()||a;if(!an&&w.da&&spielt()){let z=o.heim;if(o.maus&&!o.f){const q=welt(...o.maus);z=q}const g=1-exp(-s/(o.maus?.04:.16));w.x+=(z[0]-w.x)*g;w.y+=(z[1]-w.y)*g}w.h+=((an?0:.42)-w.h)*(1-exp(-s/.06))}
function hilfe(jetzt){const o=O,still=!o.f&&!o.auto,w=jetzt-o.ruhe,F=o.F[o.st];if(!still){o.d.kreis.classList.remove('an');o.wink=false;return}
 const an=w>(F.nz>F.n*.25?2600:700);if(an&&!o.wink)zeige();o.wink=an;o.d.kreis.classList.toggle('an',an);if(w>(!o.vor?7000:F.auto?1300:5200)){o.vor=1;tat();vormachen()}}
/* Die Zeigehand reibt über die Stelle, die noch fehlt */
function zeige(){const o=O,k=o.d.kreis.style,F=o.F[o.st],S=ST[o.st];let x0=1e9,x1=-1e9,ys=0,n=0;for(let i=0;i<F.n;i++)if(F.da[i]<S.lang){x0=min(x0,F.P[i*2]);x1=max(x1,F.P[i*2]);ys+=F.P[i*2+1];n++}if(!n)return;const y=ys/n,b=min(x1-x0,300/o.K.k),mi=(x0+x1)/2,[sx,sy]=schirm(mi-b*.40+S.x,y),zx=b*.80*o.K.k;
 const e=o.d.kreis.firstChild;e.style.animation='none';void e.offsetWidth;e.style.animation='';k.transform=`translate(${klemm(sx,26,o.W-60)}px,${klemm(sy,o.oh,o.H-70)}px)`;k.setProperty('--zx',zx+'px');k.setProperty('--zy',-4+'px');k.setProperty('--zz',min(34,(F.y1-F.y0)*.3*o.K.k)+'px')}
function male(s,jetzt){const o=O,K=o.K,t=jetzt/1000,fl=o.ruhig?1:1+.014*sin(t*2.3)+.009*sin(t*5.7+1),v=[],w=o.wz;
 const ecke=(mx,my,x0,y0,x1,y1,a,m)=>[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>[mx+(x*cos(a)-y*sin(a))*m,my+(x*sin(a)+y*cos(a))*m]);
 // Die Karten der Reederei, die über die gedruckten Namen gelegt werden
 o.ka.forEach((c,i)=>{if(!c.da)return;const u=[31/1024,(35+512*i)/1024,993/1024,(477+512*i)/1024],h=c.h;v.push({t:7,b:3.1,s:.62-.2*h,u,e:ecke(c.x-14-70*h,c.y+18+90*h,-481,-221,481,221,c.w,.985)},{t:7,u,e:ecke(c.x,c.y,-481,-221,481,221,c.w,.98*(1+h*.05))})});
 if(w.da>0){const kohle=w.art===1,m=(kohle?o.W<600?.27:.33:o.W<600?.36:.43)*o.wzk/K.k,h=w.h+(1-w.da)*2.2,a=w.w*PI/180+(o.ruhig?0:.012*sin(t*1.7)),u=kohle?[0,.5,1,1]:[0,0,600/1024,.5],L=kohle?[-16,-59,1008,69]:[-40,-62,560,66],x=w.x+(1-w.da)*420/K.k,y=w.y+(1-w.da)*380/K.k;
  v.push({t:6,b:2.6,s:.66*w.da-.12*min(1,h),u,e:ecke(x-(5+46*h)/K.k,y+(5+58*h)/K.k,...L,a+.13,m*.97)},{t:6,u,e:ecke(x+14*h/K.k,y-26*h/K.k,...L,a,m*(1+.04*h))})}
 o.m.zeichne({dpr:o.dpr,K,li:[o.lx,o.ly,o.weit,o.hell*fl],fe:o.fe,se:o.se,ed:o.ed,en:o.en,wo:o.wo,vier:v})}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=misch(a,v,t);O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
const teil=n=>{const o=O;o.phase=n;o.auto=null;o.wink=false;o.d.kreis.classList.remove('an');o.ruhe=performance.now()};
/* Der Zettel aus dem Funkraum: Satz i, Morsezeichen, dann die Stimme, und die Buchstaben laufen mit */
async function funk(i){const o=O,d=o.d,t=o.saetze[i];if(d.funk.classList.contains('an')){d.funk.classList.remove('an');await schlaf(330)}d.da.textContent='';d.fehlt.textContent=t;d.funk.setAttribute('aria-label',t);d.funk.classList.add('an');rascheln(.6);Ton.morse();await schlaf(o.ruhig?500:920);
 const l=Ton.sprich(i)*1000||t.length*62,ms=max(500,l*.86);let n=0;await new Promise((ok,nein)=>{const w={nein};o.wart.add(w);const t0=performance.now(),f=()=>{if(o.zu)return;const m=min(t.length,ceil((performance.now()-t0)/ms*t.length));if(m!==n){n=m;d.da.textContent=t.slice(0,n);d.fehlt.textContent=t.slice(n)}if(n>=t.length){o.wart.delete(w);ok()}else setTimeout(f,40)};f()})}
/* Kreide oder Kohlestift: arbeiten lassen, bis genug weg oder gezeichnet ist, dann macht die Szene den Rest */
async function stelle(i){const o=O,S=ST[i],F=o.F[i],w=o.wz;o.st=i;o.wzk=o.breit||o.W>=900?1.15:1;const u=o.d.funk.getBoundingClientRect(),yu=min(F.y1+(S.w?-60:46),welt(0,u.top-70)[1]);let xr=-1e9;for(let k=0;k<F.P.length;k+=2)xr=max(xr,F.P[k]);
 // Das Werkzeug wartet neben der Stelle, auf breiten Fenstern neben dem Foto. Nach dem Finger kommt es dorthin zurück, der Maus folgt es
 o.heim=o.breit?[S.x+(S.w?448:462),welt(0,o.H*(S.w?.4:.55))[1]]:[S.x+min(xr*(S.w?.35:.62)+40,welt(o.W-90,0)[0]-S.x),max(F.y0+40,yu)];if(o.zeiger!=='mouse')o.maus=null;w.art=S.w;w.w=S.w?38:41;if(!w.da){w.x=o.heim[0];w.y=o.heim[1];w.h=.42;neben(lauf(520,t=>{w.da=t}))}
 aufgabe(S.n);if(o.f){o.f.p=null}teil(1);await bis();teil(0);aufgabe();Ton.reib(0);o.v=0;zitter(14);Ton.spiel('tupf',.5,.8);await lauf(620,t=>{o.fe[i]=t})}
const wegLegen=()=>{const w=O.wz;return lauf(420,t=>{w.da=1-t}).then(()=>{w.da=0})};
/* Die Augen: 0 offen, 1 halb, 2 zu, 3 zur Seite. Zwei Fotos, wie im Verhör gemalt */
const auge=(e,n)=>{e[0]=n===1?1:0;e[1]=n===2?1:0;e[2]=n===3?1:0};
async function blinzeln(e,n){auge(e,1);await schlaf(45);auge(e,2);await schlaf(110);auge(e,1);await schlaf(50);auge(e,n)}
/* Die Lampe setzt aus. Beim ersten Aufglimmen sind die Augen zu, dann ist es wieder hell */
async function aussetzer(zu,auf){const o=O;Ton.spiel('lampe',.75);if(o.ruhig){o.hell=.5;await schlaf(260);zu();await schlaf(320);auf();o.hell=1;return}
 await lauf(100,t=>{o.hell=1-.4*t},1);o.hell=.05;await schlaf(240);zu();await schlaf(280);o.hell=.52;await schlaf(100);o.hell=.04;await schlaf(140);auf();o.hell=1.07;neben(lauf(600,t=>{o.hell=misch(1.07,1,t)}))}
/* Karte i gleitet über den gedruckten Namen, dazu die Stimme */
async function karte(i){const o=O,c=o.ka[i],E=KARTE[i];rascheln(.7);c.da=1;const l=Ton.sprich(4+i)*1000||1900;const t0=performance.now();await lauf(760,t=>{c.x=misch(E[0]+1500,E[0],t);c.y=misch(E[1]+1150,E[1],t);c.w=misch(E[2]-.5,E[2],t);c.h=1-t});Ton.spiel('tupf',.7,.62);zitter(10);return max(0,l-(performance.now()-t0))}
const KARTE=[[4,872,-.021],[1184,880,.017]];
async function derMann(){const o=O;let f=funk(0);await schlaf(o.ruhig?300:700);await fahre('0',1900);await f;await stelle(0);neben(lauf(900,t=>{o.se[0]=t*.92}));await schlaf(450);
 f=funk(1);await schlaf(500);await f;await stelle(1);neben(wegLegen());neben(lauf(1100,t=>{o.se[0]=misch(.92,1,t);o.se[1]=t}));
 // Der Abdruck auf der Nase ist da: Das Licht bleibt kurz daran hängen
 o.wo=[-50,-72,118,0];neben(lauf(900,t=>{o.wo[3]=t*.72}));neben(fahre('N',1500));await schlaf(2300);neben(lauf(800,t=>{o.wo[3]=(1-t)*.72}));o.d.funk.classList.remove('an');
 await fahre('K',1300);const r=await karte(0);await schlaf(r+650);
 await aussetzer(()=>{auge(o.ed,2);if(o.schon.junge)auge(o.en,2)},()=>{auge(o.ed,3);if(o.schon.junge)auge(o.en,3)});await schlaf(900);Ton.spiel('horn',.30);neben(fahre('P',2600));await schlaf(o.ruhig?2600:3300)}
async function dasKind(){const o=O;o.d.sz.classList.add('rechts');let f=funk(2);await schlaf(o.ruhig?300:700);await fahre('2',1900);await f;await stelle(2);await schlaf(250);
 aufgabe('jacke');await fahre('3',900);await stelle(3);neben(wegLegen());await schlaf(500);
 f=funk(3);await schlaf(450);await fahre('L',1500);await f;await schlaf(900);o.d.funk.classList.remove('an');const r=await karte(1);await schlaf(r+650);
 await aussetzer(()=>{auge(o.en,2);if(o.schon.mann)auge(o.ed,2)},()=>{auge(o.en,3);if(o.schon.mann)auge(o.ed,3)});await schlaf(900);Ton.spiel('horn',.30);
 if(o.schon.mann){neben(fahre('P',2000));await schlaf(2700);neben(blinzeln(o.ed,0));await blinzeln(o.en,0);await schlaf(o.ruhig?1800:1500)}else{neben(fahre('P',2600));await schlaf(o.ruhig?2600:3300)}}
async function ablauf(){const o=O;await schlaf(150);await dunkel(0,800);neben(fahre('W',2600));
 if(o.teil!=='junge'){await derMann();o.schon.mann=1}
 if(o.teil==='beide'){auge(o.ed,0);neben(fahre('W',1200));await schlaf(500)}
 if(o.teil!=='mann')await dasKind();
 await dunkel(1,900);await schlaf(150);return o.eigen?'gut':'gezeigt'}

function weg(){if(document.hidden&&O){O.f=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();Ton.still();Ton.reibAus()}}
function aufraeumen(o){removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);const m=o.m;setTimeout(()=>{try{m&&m.weg()}catch(e){}},600)}
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.still();Ton.reibAus();aufraeumen(o);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}

/* ---------- Was gedruckt und geschrieben ist ---------- */
/* Das Zeitungsblatt: Schlagzeile, Namen, Personenbeschreibung und Belohnung aus dem Steckbrief, ringsum Spalten wie auf dem Gemälde nur angedeutet. 0,6 Punkte je Einheit */
function blatt(o){const c=leinwand(2048,2048),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,2048);g.fillStyle=g.strokeStyle='#fff';g.scale(.6,.6);g.translate(1116,1512);g.textAlign='center';g.textBaseline='alphabetic';const PF='"Playfair Display",Georgia,serif';let sa=7;const zu=()=>{sa=sa*16807%2147483647;return sa/2147483647};
 const passt=(t,b,gr,art)=>{for(;;){g.font=`${art} ${gr}px ${PF}`;if(g.measureText(t).width<=b||gr<20)return gr;gr*=.97}},reihe=(t,x,y,b,gr,art)=>{const s=passt(t,b,gr,art);g.fillText(t,x,y);return s},strich=(x0,x1,y,h)=>g.fillRect(x0,y,x1-x0,h);
 const absatz=(t,x,y,b,gr,art,zh)=>{g.font=`${art} ${gr}px ${PF}`;let z='';for(const w of t.split(/\s+/)){const n=z?z+' '+w:w;if(g.measureText(n).width>b&&z){g.fillText(z,x,y);y+=zh;z=w}else z=n}if(z)g.fillText(z,x,y);return y+zh};
 // Kopf der Seite: Balken wie auf dem Gemälde
 const balken=(x,y,b,h)=>{g.save();g.globalAlpha=.82;g.beginPath();const n=ceil(b/60);g.moveTo(x,y+zu()*8);for(let i=1;i<=n;i++)g.lineTo(x+b*i/n,y+zu()*9);for(let i=n;i>=0;i--)g.lineTo(x+b*i/n,y+h-zu()*9);g.closePath();g.fill();g.restore()};
 {let gr=330;for(;;){g.font=`700 ${gr}px "UnifrakturCook","Playfair Display",serif`;if(g.measureText('The Evening Chronicle').width<=2060||gr<80)break;gr*=.97}g.fillText('The Evening Chronicle',590,-1238)}
 for(const x of[-1000,1790]){strich(x,x+390,-1420,4);strich(x,x+390,-1246,4);balken(x+40,-1384,310,22);balken(x+70,-1338,250,22);balken(x+40,-1292,310,22)}strich(-1020,2200,-1192,9);strich(-1020,2200,-1174,3);balken(-1010,-1146,430,26);balken(330,-1146,520,26);balken(1800,-1146,390,26);strich(-1020,2200,-1098,4);
 const spalte=(x0,x1,y0,y1)=>{let y=y0,rest=0;while(y<y1){if(rest<=0){if(zu()<.34&&y1-y>240){balken(x0+zu()*30,y,(x1-x0)*(.72+.2*zu()),44);y+=74;balken(x0+20,y,(x1-x0)*(.5+.3*zu()),24);y+=54}rest=5+(zu()*9|0)}let x=x0+(rest>12?26:0);const e=--rest?x1:x0+(x1-x0)*(.3+.5*zu());while(x<e-16){const b=min(e-x,18+zu()*74);g.save();g.globalAlpha=.62+.3*zu();g.lineCap='round';g.lineWidth=11+zu()*4;g.beginPath();g.moveTo(x+6,y+9+zu()*3);g.lineTo(x+max(8,b-7),y+9+zu()*3);g.stroke();g.restore();x+=b+9}y+=rest?30:46}};
 for(const[x0,x1]of[[-1020,-800],[-770,-565],[1746,1950],[1980,2200]])spalte(x0,x1,-1050,1640);strich(-786,-783,-1050,1);for(const x of[-785,-548,1728,1965])g.fillRect(x,-1070,3,2730);
 g.font='900 10px '+PF;const kopf=String(o.kopf||'').toLocaleUpperCase(o.lang);reihe(kopf,590,-800,2180,206,'900');strich(-520,1700,-1024,0);strich(-480,1660,-748,5);
 [0,1180].forEach((x,i)=>{reihe(o.namen[i]||'',x,786,1000,98,'800');absatz(o.besch[i]||'',x,846,860,38,'500',48)});
 strich(-500,1680,1086,5);const s=reihe(o.lohn||'',590,1206,1500,112,'900');strich(-500,1680,1246,5);
 for(const x0 of[-500,60,620,1180])spalte(x0,x0+500,1290,1640);for(const x of[30,590,1150])g.fillRect(x,1280,3,380);return c}
/* Die beiden Karten der Reederei mit dem Eintrag aus der Passagierliste */
function karten(o){const c=leinwand(1024,1024),g=c.getContext('2d');['karte1.webp','karte2.webp'].forEach((n,i)=>g.drawImage(BI[n],31,35+512*i,962,442));g.fillStyle='#231a2e';g.textAlign='center';g.textBaseline='alphabetic';
 const zeile=(t,x,y,b,gr)=>{for(;;){g.font=gr+'px "Mea Culpa",cursive';if(g.measureText(t).width<=b||gr<40)break;gr*=.97}g.fillText(t,x,y)},L=o.liste;
 zeile(L[0]||'',548,250,700,196);zeile(L[1]||'',548,372,560,132);zeile(L[2]||'',472,512+178,560,136);zeile(L[3]||'',472,512+326,710,186);return c}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-kreide';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c);
 const o=O={...opt,lang:sprache(opt.lang),host,fertig,d:{sz:q('.sz'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),funk:q('.funk'),da:q('.funk span'),fehlt:q('.funk i'),kreis:q('.kreis')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,sicht:'V',fahrt:0,fein:1,takt:0,taktn:0,pause:0,dunkel:1,f:null,maus:null,auto:null,eigen:false,ruhe:performance.now(),ruhig:ruhig(),raschK:0,vor:0,wink:false,
  st:0,v:0,lauft:0,weg:0,vib:0,heim:[0,0],wz:{x:0,y:0,h:.42,w:40,da:0,art:0},wzk:1,fe:[0,0,0,0],se:[0,0],ed:[0,0,0],en:[0,0,0],wo:[0,0,100,0],lx:.5,ly:.47,weit:.84,hell:1,ka:[0,1].map(i=>({x:KARTE[i][0],y:KARTE[i][1],w:KARTE[i][2],h:0,da:0}))};
 o.schon={...opt.schon};o.saetze=(opt.funk||[]).slice(0,4);const lt=String(opt.liste||'').split(/,\s*/);o.liste=[lt[0]+(lt[1]?',':''),(lt[1]||'')+(lt[2]?',':''),(lt[2]||'')+(lt[3]?',':''),lt.slice(3).join(', ')];
 o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{if(o.saetze.length<4||!lt[3]||!o.namen||!o.namen[1])throw new Error('Szene: Text fehlt');o.m=maler(o.ca);if(!o.m)throw new Error('Szene: kein WebGL');
  o.m.bilder({tisch:BI['tisch.webp'],papier:BI['papier.webp'],fotos:BI['fotos.webp'],stifte:BI['stifte.webp'],karten:karten(o)});o.m.schrift(blatt(o));o.F=felder();
  const c=leinwand(1040,660);o.sc=c.getContext('2d',{willReadFrequently:true});o.sc.fillStyle='#000';o.sc.fillRect(0,0,1040,660);o.m.spur(c);
  if(o.teil==='beide')o.schon={};else{if(o.schon.mann&&o.teil!=='mann'){schonDa(0);schonDa(1);o.fe[0]=o.fe[1]=o.se[0]=o.se[1]=1;o.ka[0].da=1}if(o.schon.junge&&o.teil!=='junge'){schonDa(2);schonDa(3);o.fe[2]=o.fe[3]=1;o.ka[1].da=1}}
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault()},{passive:false});o.ca.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!o.zu)schluss('fehler')});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male(0,performance.now());try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac,o.lang);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen(o);host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfKreide={vor,bereit,geht:()=>!spart()&&kann(),spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,ST,male,masse,kamera,schirm,welt,vormachen,streiche,auge,blatt,karten}};
})();
