/* Truth Files – „Die Büroklammer“ (klammer.js), Fall 3, beim ersten Öffnen des Beweisstücks „Das Haftbuch der Wache Hyde Park“.
   Der Spieler blättert im Haftbuch zum Mittwoch. Nach Dienstag kommt Donnerstag: Ein Blatt ist zu dick. Beim Zurückblättern bleibt es aufrecht stehen,
   da kommen Schritte über den Flur, Keough löscht die Lampe, und durch die Milchglasscheibe fällt der Schatten eines Mannes über das Buch.
   Danach blitzt an der Kante eine Büroklammer. Der Spieler zieht sie ab, die Blätter fallen auseinander, und da steht der Mittwoch: elf Namen, einer ist echt.
   Buch, Papier, Tinte und Licht sind das Gemälde des Falls; Kamera und Wölbung der Seiten sind daraus zurückgerechnet. Handschrift: La Belle Aurore (OFL).
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor. Wer sich vor der Tür rührt, wird gehört, verliert aber nichts.

   tfKlammer.vor(ac,lang)   Bilder, Klänge, Stimme und Schriften schon vorher holen
   tfKlammer.geht()         kann das Gerät die Szene zeichnen?
   tfKlammer.bereit()       … und sind alle Bilder da?
   tfKlammer.spiele(o)      Promise mit 'gut' (selbst gemacht), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                            Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, text (der Text des Beweisstücks), gross, ton:()=>({v,f}), ac}
   tfKlammer.laeuft()       läuft sie gerade? */
(()=>{'use strict';
if(window.tfKlammer)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/klammer/klammer.js').replace(/[^/]*$/,'');
const SPR=['de','en','fr','it','es'],{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,random,atan2,sqrt}=Math;
const klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),misch=(a,b,t)=>a+(b-a)*t;
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
/* Sechs Stücke der Aufnahme je Sprache: Anfang und Dauer in Sekunden; ab welchem Teil des fünften der Name fällt */
const ZT={de:[[0.13,2.054],[2.484,4.337],[7.121,2.742],[10.163,4.288],[14.751,3.291],[18.342,5.012]],en:[[0.13,1.783],[2.213,3.415],[5.928,2.447],[8.675,3.445],[12.42,3.084],[15.803,4.244]],fr:[[0.13,1.581],[2.011,4.277],[6.588,2.597],[9.484,4.42],[14.204,3.576],[18.08,4.659]],it:[[0.13,1.703],[2.133,4.234],[6.667,2.849],[9.816,4.263],[14.379,3.557],[18.236,5.074]],es:[[0.13,1.822],[2.252,4.368],[6.92,3.202],[10.422,5.255],[15.977,3.794],[20.071,5.273]]},
 NAMEAB={de:0.408,en:0.421,fr:0.387,it:0.381,es:0.407};
/* Die vier Tage des Buchs, und in welchen Zeilen der Mittwochsseite die gesprochenen Stücke stehen */
const TAGE={de:["Montag, 19. Mai","Dienstag, 20. Mai","Mittwoch, 21. Mai","Donnerstag, 22. Mai"],en:["Monday, May 19","Tuesday, May 20","Wednesday, May 21","Thursday, May 22"],fr:["Lundi 19 mai","Mardi 20 mai","Mercredi 21 mai","Jeudi 22 mai"],it:["Lunedì 19 maggio","Martedì 20 maggio","Mercoledì 21 maggio","Giovedì 22 maggio"],es:["Lunes 19 de mayo","Martes 20 de mayo","Miércoles 21 de mayo","Jueves 22 de mayo"]},
 ZEILE={de:[[0,0],[2,4],[4,5],[5,7]],en:[[0,0],[2,4],[4,5],[5,7]],fr:[[0,0],[2,4],[4,5],[5,7]],it:[[0,0],[2,4],[4,5],[5,7]],es:[[0,0],[2,3],[4,5],[5,7]]};
/* Aus dem Gemälde zurückgerechnet: Kamera (R, t, f, C) und je Seite Falz, Länge, Neigungen, Versatz, erste und letzte Zeile */
const GEO={"R":[0.916468,-0.397593,0.044799,-0.258487,-0.673817,-0.69221,0.305404,0.622808,-0.720304],"t":[0.306549,0.618599,4.556107],"f":3483.423,"H":1.56398,"C":[-1.5125,-2.29888,3.69625],"r":{"x0":-0.00101,"z0":0.0,"L":1.00148,"a":[0.6233,0.5972,0.5654,0.531,0.4905,0.4383,0.3748,0.3062,0.2375,0.1716,0.1094,0.0517,0.0008,-0.0395,-0.0674,-0.0863,-0.1032,-0.1237,-0.1488,-0.1744,-0.194,-0.2013,-0.1925,-0.1692,-0.1379,-0.1086,-0.0888,-0.0792,-0.074,-0.0667,-0.0551,-0.0408,-0.0272,-0.0188,-0.019,-0.0259,-0.029,-0.0173,0.0077,0.0344],"d":[1.2,2.0,-0.8,1.5,-1.8,1.5,-2.0,1.0,-1.8,0.3,-2.0,0.0,-2.1,-0.3,-1.6,-0.6,-0.7,-1.0,-0.1,-0.8,1.2,-0.8,2.8,-0.5,4.3,-0.2,0.7,0.4,-1.1,-0.0,-2.1,0.2,-2.3,0.0,-2.1,-0.4,-2.3,-0.5,-2.2,-0.7,-1.6,-0.9,-0.6,-1.1,0.1,-0.8,1.3,-0.3,2.9,0.2,4.2,0.9,0.7,-0.5,-0.9,-0.9,-2.0,-0.4,-2.2,-0.3,-2.0,-0.5,-2.1,-0.4,-1.9,-0.4,-1.1,-0.5,-0.0,-0.5,0.7,0.1,1.8,0.8,3.3,1.7,4.6,2.9,1.7,0.2,-0.3,-1.1,-1.8,-0.8,-2.3,-0.9,-2.3,-1.0,-2.5,-0.9,-2.3,-0.8,-1.5,-1.0,-0.5,-1.2,-0.2,-1.0,0.1,-0.8,0.8,-1.0,2.4,1.7,2.6,0.6,0.5,-1.0,-1.2,-0.7,-1.9,-0.8,-2.1,-1.0,-2.4,-0.8,-2.2,-0.8,-1.4,-1.0,-0.4,-1.2,-0.2,-0.8,0.1,-0.3,0.7,-0.2,0.3,-0.2,2.9,0.2,1.5,-0.6,-0.5,-0.3,-1.5,-0.4,-1.8,-0.6,-2.2,-0.5,-2.1,-0.6,-1.3,-0.9,-0.4,-1.1,-0.3,-0.7,-0.3,-0.1,0.1,0.1,-0.9,-0.1,2.6,-1.5,2.2,-0.9,0.0,-0.4,-1.0,-0.5,-1.6,-0.6,-2.1,-0.5,-1.9,-0.6,-1.2,-1.0,-0.3,-1.2,-0.3,-0.8,-0.6,-0.0,-0.4,0.2,-1.2,1.1,2.3,-1.7,2.5,-0.5,0.3,0.3,-0.9,0.3,-1.5,0.2,-2.1,0.3,-1.9,0.0,-1.2,-0.4,-0.3,-0.7,-0.4,-0.3,-0.9,0.5,-0.9,0.9,-1.6,2.4,2.3,-1.2,2.6,-0.1,0.3,0.7,-0.9,0.7,-1.6,0.7,-2.1,0.6,-1.9,0.3,-1.1,-0.3,-0.3,-0.8,-0.4,-0.5,-1.1,0.4,-1.1,0.7,-2.1,2.4,2.6,-0.2,2.8,0.1,0.3,0.8,-1.0,0.7,-1.7,0.5,-2.2,0.4,-1.9,-0.1,-1.0,-0.9,-0.0,-1.5,-0.2,-1.3,-1.0,-0.5,-1.1,-0.4,-2.2,1.2,2.6,0.5,2.7,0.2,-0.0,0.7,-1.4,0.5,-2.2,0.3,-2.6,0.3,-2.1,-0.2,-0.9,-0.9,0.2,-1.5,0.2,-1.2,-0.7,-0.3,-0.9,-0.2,-2.0,1.8,2.2,1.1,2.4,0.7,-0.5,1.0,-2.0,0.7,-2.8,0.5,-3.2,0.5,-2.5,0.1,-1.1,-0.5,0.3,-1.0,0.4,-0.5,-0.5,0.6,-0.7,0.7,-1.7,3.2,1.7,1.7,2.3,1.4,-0.8,1.7,-2.5,1.2,-3.3,1.0,-3.6,1.0,-2.8,0.6,-1.2,-0.0,0.3,-0.4,0.5,0.2,-0.4,1.4,-0.6,1.7,-1.6,4.4,1.3,0.7,2.4,0.9,-0.7,1.3,-2.4,0.9,-3.3,0.8,-3.6,0.7,-2.7,0.3,-1.0,-0.5,0.6,-1.0,0.7,-0.4,-0.3,1.0,-0.5,1.3,-2.0,3.8,0.8,0.2,2.4,0.7,-0.6,1.4,-2.1,1.3,-2.9,1.2,-3.1,1.1,-2.2,0.4,-0.5,-0.6,1.1,-1.3,1.0,-1.0,-0.3,0.2,-0.6,0.3,-2.9,2.0,0.1,0.1,2.1,0.7,-0.8,1.9,-2.0,2.1,-2.7,2.2,-2.8,2.1,-1.7,1.3,0.0,0.1,1.5,-1.0,1.2,-0.9,-0.4,-0.0,-1.1,-0.3,-4.1,0.6,-0.3,-0.1,2.1,0.6,-0.8,2.0,-2.0,2.3,-2.7,2.6,-2.6,2.5,-1.4,1.7,0.4,0.4,1.9,-0.8,1.4,-0.8,-0.5,-0.1,-1.5,-0.8,-4.7,0.2,-0.1,-0.6,3.1,1.0,-0.4,1.9,-2.1,1.7,-3.0,1.8,-3.1,1.7,-1.8,0.9,0.2,-0.3,1.9,-1.3,1.5,-1.1,-0.5,-0.2,-1.6,-0.7,-4.2,1.6,0.3,-0.9,4.3,1.5,0.3,2.0,-1.9,1.2,-3.3,0.9,-3.6,0.5,-2.4,-0.5,-0.4,-1.7,1.4,-2.7,1.3,-2.3,-0.7,-0.9,-1.6,-1.0,-3.3,3.0,-0.4,-0.3,3.3,1.4,-0.2,2.8,-1.9,2.8,-3.0,3.0,-3.2,2.7,-1.9,1.6,0.0,0.1,1.6,-1.2,1.1,-1.1,-1.2,0.0,-2.4,-0.3,-3.8,4.4,0.9,2.6,4.6,3.5,0.8,4.5,-1.1,4.0,-2.5,3.6,-2.8,2.8,-1.7,1.1,0.1,-1.2,1.6,-3.1,0.9,-3.7,-1.8,-3.1,-3.3,-4.0,-5.1,0.1],"k0":-3.9444,"k1":23.9952},"l":{"x0":-0.02268,"z0":0.0276,"L":0.99774,"a":[2.2706,2.3445,2.4381,2.5364,2.6306,2.7199,2.8037,2.8804,2.9499,3.0132,3.0696,3.1179,3.1606,3.2016,3.2423,3.2789,3.3047,3.3158,3.3175,3.3217,3.3363,3.3585,3.3819,3.4045,3.4268,3.4414,3.4324,3.3911,3.3304,3.2766,3.2485,3.2443,3.2493,3.2502,3.2415,3.2181,3.1659,3.0688,2.9341,2.8005],"d":[2.9,3.9,-4.2,-4.3,-6.3,-2.1,-5.2,-1.6,-2.8,-2.2,-1.9,-2.1,-2.1,-1.5,-2.2,-0.8,-0.9,-0.6,0.5,-0.1,2.7,0.5,5.5,1.5,13.3,7.4,5.4,5.3,-1.7,-3.2,-3.8,-1.4,-2.7,-1.2,-0.4,-2.2,0.3,-2.5,-0.1,-2.2,-0.5,-1.9,0.4,-2.1,1.4,-2.0,3.2,-1.8,5.5,-1.3,12.6,4.1,5.1,5.1,-1.6,-3.1,-3.2,-0.6,-1.6,0.3,0.8,-0.4,1.2,-0.6,0.4,-0.6,-0.6,-0.8,-0.5,-1.5,-0.2,-2.0,0.9,-2.4,2.5,-2.2,8.4,2.5,5.7,3.5,-0.4,-3.8,-2.0,-1.5,-0.6,-0.7,1.7,-1.3,2.0,-1.3,1.0,-1.1,-0.2,-0.9,-0.4,-1.3,-0.5,-1.5,0.1,-1.8,1.1,-1.6,6.0,2.9,5.1,2.8,0.3,-2.5,-1.2,-0.7,0.0,-0.4,2.1,-1.2,2.3,-1.3,1.2,-1.0,-0.2,-0.7,-0.7,-1.0,-1.1,-1.2,-0.9,-1.5,-0.5,-1.7,4.0,3.4,3.9,-0.0,0.6,-3.0,-0.5,-1.0,0.9,-0.6,3.0,-1.3,3.1,-1.2,1.9,-0.7,0.3,-0.2,-0.5,-0.2,-1.2,-0.2,-1.4,-0.4,-1.4,-0.5,2.5,5.0,2.5,-0.9,0.2,-2.8,-0.4,-0.9,1.2,-0.5,3.5,-1.1,3.7,-0.9,2.4,-0.3,0.8,0.3,-0.1,0.4,-1.0,0.6,-1.2,0.6,-1.3,0.8,1.2,4.6,1.8,-0.1,-0.2,-2.4,-0.5,-0.9,1.2,-0.7,3.7,-1.4,4.0,-1.2,2.9,-0.6,1.3,0.2,0.3,0.5,-0.5,0.9,-0.7,1.2,-0.9,1.6,-0.5,2.2,1.0,1.3,-0.9,-1.8,-0.8,-0.7,1.1,-0.8,3.8,-1.5,4.4,-1.4,3.4,-0.6,1.9,0.3,0.8,0.8,0.0,1.3,-0.1,1.5,-0.6,1.9,-2.1,-0.7,-0.0,1.9,-1.3,-1.0,-0.8,-0.1,1.4,-0.1,4.4,-0.7,5.2,-0.4,4.3,0.6,2.8,1.6,1.7,2.2,0.7,2.7,0.4,2.8,-0.4,2.8,-3.0,-1.2,-1.5,1.1,-1.5,-0.4,-0.5,0.4,2.0,0.3,5.1,-0.4,5.9,-0.3,5.0,0.5,3.3,1.2,1.8,1.5,0.4,1.4,-0.4,0.7,-1.8,-0.2,-4.6,-4.0,-3.3,-0.4,-1.6,0.6,-0.1,1.3,2.6,1.1,5.8,0.2,6.7,0.3,5.7,1.0,3.9,1.6,2.1,1.6,0.5,1.1,-0.6,-0.1,-2.5,-1.7,-5.0,-3.8,-5.2,-1.7,-2.0,1.3,-0.1,1.7,2.5,0.9,5.9,-0.2,6.9,-0.1,6.0,0.5,4.1,1.3,2.3,1.5,0.7,1.2,-0.5,0.0,-2.5,-1.7,-4.6,-2.2,-5.4,0.2,-1.6,3.3,0.3,2.7,2.7,1.0,6.0,-0.7,7.0,-1.1,6.2,-0.5,4.3,0.3,2.5,0.8,0.8,0.8,-0.3,-0.0,-2.4,-1.4,-4.8,-1.9,-4.4,4.8,-1.0,6.0,1.0,4.6,3.3,2.2,6.6,0.1,7.8,-0.7,7.0,-0.2,5.2,0.8,3.2,1.6,1.7,2.0,0.6,1.7,-1.4,0.9,-4.7,-0.7,-5.5,3.9,-2.7,2.8,-0.2,1.6,2.7,-0.2,6.4,-2.0,7.9,-2.4,7.3,-1.7,5.5,-0.4,3.6,0.8,2.0,1.6,1.1,1.9,-0.7,1.9,-4.6,-0.2,-7.2,2.4,-4.7,-0.2,-1.2,-0.5,2.6,-1.1,6.8,-2.1,8.6,-2.2,8.0,-1.4,6.1,-0.3,3.9,0.7,2.1,1.3,1.0,1.3,-0.9,1.4,-4.8,0.3,-9.2,0.4,-5.8,-1.5,-1.5,-1.0,2.9,-0.7,7.6,-1.1,9.6,-0.8,9.1,0.1,7.0,1.1,4.5,1.9,2.5,2.1,1.1,1.7,-1.1,1.2,-4.1,3.4,-10.4,0.7,-5.8,0.2,-1.3,-0.1,2.9,-0.6,7.5,-1.6,9.7,-1.6,9.2,-0.7,7.2,0.5,4.7,1.4,2.6,1.7,1.0,1.3,-1.4,0.5,-3.6,6.0,-10.9,3.5,-6.9,0.8,-1.1,2.2,4.2,3.4,9.3,3.0,11.3,2.8,10.5,2.8,8.0,2.8,4.9,2.7,2.4,2.3,0.6,1.8,-1.5,2.0,-3.8,8.6,-11.5,11.4,-7.9,5.2,-0.4,7.2,6.4,9.3,12.3,8.3,14.1,6.2,12.9,3.3,9.7,-0.1,5.8,-3.9,2.6,-8.0,0.5,-11.6,-1.8,-13.7,-4.5,-9.4],"k0":-4.2269,"k1":23.879}};

/* ---------- Die Bühne: das Gemälde vom Haftbuch. Kamera und Wölbung der Seiten sind aus dem Bild zurückgerechnet, darum liegen die beweglichen Blätter genau auf den gemalten ----------
   Eine Einheit ist eine Seitenbreite: x nach rechts, y am Falz entlang nach hinten, z nach oben. Auf einem Blatt läuft s vom Falz (0) zur Außenkante (1), v von oben (0) nach unten (1). */
const NX=40,NY=24,HO=GEO.H,CA=GEO.C,RM=GEO.R,TI=GEO.t,FO=GEO.f,TISCH=-.095,LS=(()=>{const l=hypot(.80,.20,.56);return[.80/l,.20/l,.56/l]})();
/* Punkt der Welt -> Bildpunkt im Gemälde (2048 x 2048) und Tiefe */
const bildpunkt=(x,y,z)=>{const a=RM[0]*x+RM[1]*y+RM[2]*z+TI[0],b=RM[3]*x+RM[4]*y+RM[5]*z+TI[1],c=RM[6]*x+RM[7]*y+RM[8]*z+TI[2];return[FO*a/c+1024,FO*b/c+1024,c]};
/* Bildpunkt im Gemälde -> Punkt auf der waagerechten Ebene in Höhe h */
const ebene=(px,py,h)=>{const a=(px-1024)/FO,b=(py-1024)/FO,d=[RM[0]*a+RM[3]*b+RM[6],RM[1]*a+RM[4]*b+RM[7],RM[2]*a+RM[5]*b+RM[8]],k=(h-CA[2])/d[2];return[CA[0]+d[0]*k,CA[1]+d[1]*k,h]};
const versatz=(q,s,v,i)=>{const a=klemm(s,0,1)*20,b=klemm(v,0,1)*12,m=min(19,a|0),n=min(11,b|0),f=a-m,g=b-n,d=q.d,k=(m*13+n)*2+i;return(d[k]*(1-f)+d[k+26]*f)*(1-g)+(d[k+2]*(1-f)+d[k+28]*f)*g};

const G0=`precision highp float;uniform vec3 C,gq,gr,gu,gf;uniform vec4 la,ma,mb,fl;uniform sampler2D tu;
const vec3 LI=vec3(${LS.map(v=>v.toFixed(5)).join()});const float HO=${HO.toFixed(5)};
float ka(vec2 p,vec2 o,float b){return texture2D(tu,(o+clamp(p,vec2(.014),vec2(.986)))*.5,b).r;}
// Das Licht vom Flur fällt durch die Milchglasscheibe: ein helles Feld, darin die Schrift der Tür und der Schatten dessen, der davor steht
vec3 flur(vec3 w){vec3 q=w-gq;float z=dot(q,gf);vec2 g=vec2(dot(q,gr),dot(q,gu))/z/fl.xy;if(z<.1||la.y<=0.)return vec3(0.);
 float e=.045,f=smoothstep(1.+e,1.-e,abs(g.x))*smoothstep(1.+e,1.-e,abs(g.y));vec2 s=vec2((g.x-.125)*1.15+.5,(.80-g.y)*fl.y/fl.x*1.15);float t=s.y>0.&&s.y<.36&&s.x>0.&&s.x<1.?ka(s,vec2(1.,1.),1.2):0.;
 vec2 m=vec2((g.x*fl.x-ma.x)/ma.y+.5,(ma.w-g.y*fl.y)/ma.y);float k=0.;if(m.x>.02&&m.x<.98&&m.y>0.){m.y=min(m.y,.97);k=mb.x*ka(m,vec2(0.,0.),ma.z)+mb.y*ka(m,vec2(1.,0.),ma.z)+mb.z*ka(m,vec2(0.,1.),ma.z);}
 vec3 c=vec3(1.,.945,.77)*f*(1.-.80*t)*(1.-.955*k)*la.y;vec2 d=vec2(g.x*fl.x-ma.x-.36*ma.y,g.y*fl.y-ma.w+.53*ma.y)/ma.y;c+=vec3(1.,.50,.16)*mb.w*(exp(-dot(d,d)*26.)*1.5+exp(-dot(d,d)*3.)*.34)*mix(.35,1.,f);return c;}
// Schatten des aufgestellten Blatts: la.z ist sein Saum, la.w seine Kraft
float schatten(vec3 w){if(la.w<=0.)return 0.;float x=la.z,d=max(0.,fl.z-w.x),so=.018+.045*abs(x),a=x<0.?smoothstep(x-so,x+so,w.x)*(1.-smoothstep(-.01,.05,w.x)):smoothstep(x+so,x-so,w.x)*smoothstep(-.02,.02,w.x);
 float k=LI.y/LI.x*d,sy=.02+.06*d;a*=smoothstep(HO-k+sy,HO-k-sy,w.y)*smoothstep(-k-sy,-k+sy,w.y);return a*la.w;}
// gemalte Farbe im Lampenlicht, im Dunkeln, im Licht vom Flur
vec3 licht(vec3 c,vec3 eigen,vec3 w,float zu,float sch){vec3 l=c*(1.-sch*vec3(.60,.645,.655));vec3 n=c*vec3(.050,.062,.100);return mix(n+eigen*flur(w)*zu,l,la.x);}
`;
const VS_H='attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}';
const FS_H=G0+`uniform vec2 A,ce,mi;uniform vec4 an;uniform mat3 Rt;uniform sampler2D bu;
void main(){vec2 s=vec2(gl_FragCoord.x-mi.x,A.y-gl_FragCoord.y-mi.y),p=vec2(dot(s,an.xy),dot(s,an.zw))+ce,u=p/2048.,r=min(u,1.-u);float rd=smoothstep(.0,.085,r.x)*smoothstep(.0,.06,r.y);if(rd<=0.){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 c=texture2D(bu,u).rgb,D=Rt*vec3((p-1024.)/${FO.toFixed(2)},1.);float k=-C.z/min(D.z,-.05);vec3 w=C+D*k;c=licht(c,c*1.12+.012,w,.95,schatten(w));gl_FragColor=vec4(c*rd,1.);}`;
/* Ein Blatt: p Bildpunkt und Tiefe, w Ort, n Vorderseite, k Anteile der gemalten Ruhelage rechts und links */
const VS_S=`attribute vec4 p;attribute vec3 w,n;attribute vec4 u;uniform vec2 A,ce,mi;uniform vec4 vo;varying vec4 k;varying vec3 W,N;
void main(){k=u;W=w;N=n;vec2 q=p.xy-ce,s=vec2(dot(q,vo.xy),dot(q,vo.zw))+mi;gl_Position=vec4(vec2(s.x/A.x*2.-1.,1.-s.y/A.y*2.)*p.z,1.571429*p.z-5.142857,p.z);}`;
const FS_S=G0+`uniform sampler2D pa,ti,tb,li;uniform vec4 sk,ze;uniform float sb;varying vec4 k;varying vec3 W,N;
void main(){vec2 u=k.xy;vec3 V=normalize(C-W),n=normalize(N);bool vorn=dot(n,V)>0.;if(!vorn)n=-n;vec2 ub=vec2(1.-u.x,u.y);
 vec3 d=texture2D(pa,u).rgb*1.5;float a=vorn?texture2D(ti,u).r*sk.x:texture2D(tb,ub).r*sk.y,b=vorn?texture2D(tb,ub,2.4).r*sk.y:texture2D(ti,u,2.2).r*sk.x;
 // In Ruhe trägt das Blatt das gemalte Licht seiner Seite, dazwischen das Licht aus seiner Neigung
 vec3 R=texture2D(li,vec2(clamp(u.x,.01,.99)*.5,u.y)).rgb,L=texture2D(li,vec2(.5+clamp(u.x,.01,.99)*.5,u.y)).rgb;float dl=dot(n,LI),h=smoothstep(-.10,.10,dl);
 vec3 hell=vec3(.99,.92,.765)*(.30+.74*max(dl,0.)),durch=vec3(.90,.68,.43)*(max(-dl,0.)*sk.z)*(.80+.34*W.z)+vec3(.215,.195,.19),M=mix(durch,hell,h)*mix(1.,dot(R,vec3(.42)),.42);float ru=k.z+k.w;vec3 l=R*k.z+L*k.w+M*(1.-ru);
 float gegen=(1.-h)*(1.-ru)*sk.z,kt=smoothstep(.010,.002,min(1.-u.x,min(u.y,1.-u.y)*1.56))*(1.-ru);vec3 t=vec3(.115,.115,.14);d*=mix(1.,.5+.5*dot(d,vec3(.333)),gegen*.6);
 vec3 c=d*l;c*=1.-b*mix(.07,.42,gegen)*sk.w;c=mix(c,t*(.35+.65*l),a*.93);c=mix(c,vec3(.80,.72,.56)*(l+.10),kt*.45);
 float ka=smoothstep(.0,.055,u.x);c*=mix(.42,1.,ka);// der Falz
 if(ze.z>0.){float q=(u.y-ze.x)/ze.y;c*=mix(1.,.62+.62*exp(-q*q),ze.z);}
 vec3 e=d*vec3(.93,.87,.74)*(1.-a*.9)*(1.-b*.10*sk.w)*mix(.42,1.,ka);float zu=mix(.95,.35+.75*max(0.,dot(n,normalize(gq-W))),1.-ru);
 c=licht(c,e,W,zu,sb>0.?schatten(W)*sb:0.);gl_FragColor=vec4(c,1.);}`;
/* Die Klammer: Stahldraht. st.x Glanz, st.y Deckkraft als Schatten */
const FS_K=G0+`uniform vec4 st;varying vec4 k;varying vec3 W,N;
void main(){if(st.y>0.){float a=st.y*k.z*(.35+.65*la.x);gl_FragColor=vec4(vec3(.03,.02,.02)*a,a);return;}vec3 V=normalize(C-W),n=normalize(N),r=reflect(-V,n);float d=dot(n,LI),e=smoothstep(-.35,.95,dot(r,normalize(vec3(.5,.5,.8)))),g=pow(max(dot(r,LI),0.),22.),kz=pow(max(dot(n,V),0.),.6);
 vec3 c=mix(vec3(.21,.21,.23),vec3(.88,.89,.92),e*(.42+.58*max(d,0.)))*mix(.45,1.,kz)+vec3(1.,.95,.86)*g*(.95+2.2*st.x)+vec3(.9,.86,.78)*st.x*.28*kz;c=licht(c,vec3(.50,.52,.55)*(.25+.95*pow(max(dot(n,normalize(normalize(gq-W)+V)),0.),6.)),W,1.,0.);gl_FragColor=vec4(c,1.);}`;
/* Winkel des Blatts an der Stelle s: rechts liegend, links liegend, dazwischen führt die Außenkante */
const ANTEIL=(T,s,c,h)=>klemm(T+c*(T+h*(s-1)-(1-h)*s),0,1);
/* Form eines Blatts: T 0 rechts bis 1 links, c Biegung, h 1 vorwärts, 0 zurück geblättert, w Verwindung um vg, kl Aufklaffen neben der Klammer */
function form(z,s0,v0){const T=klemm(z.T+z.w*(v0-z.vg)-z.kl*abs(v0-KV)*1.6,0,1),r=GEO.r,l=GEO.l,q=T;let x=misch(r.x0,l.x0,q),y=HO*(1-v0),h=misch(r.z0,l.z0,q);const n=klemm(s0,0,1)*NX,L=misch(r.L,l.L,q)/NX;let a=0,m=0;
 for(let i=0;i<max(1,ceil(n));i++){const j=min(i,NX-1),t=min(1,n-i);m=ANTEIL(T,(j+.5)/NX,z.c,z.h);a=r.a[j]*(1-m)+l.a[j]*m+(z.welle||0)*sin(j*.17+z.ph);if(t>0){x+=cos(a)*L*t;h+=sin(a)*L*t}}
 if(s0>1){x+=cos(a)*(s0-1);h+=sin(a)*(s0-1)}return{x,y,z:h,a,m}}
function maler(ca){const g=ca.getContext('webgl',{alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'high-performance'});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getProgramInfoLog(p));
  const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name;u[a]=g.getUniformLocation(p,a)}return{p,u,a:['p','w','n','u'].map(n=>g.getAttribLocation(p,n))}};
 const P0='precision highp float;',H=prog(VS_H,FS_H),S=prog(P0+VS_S,FS_S),K=prog(P0+VS_S,FS_K),an=g.getExtension('EXT_texture_filter_anisotropic'),bq=g.createBuffer(),bi=g.createBuffer(),bk=g.createBuffer(),bd=g.createBuffer(),bdk=g.createBuffer(),ST=14;
 g.bindBuffer(g.ARRAY_BUFFER,bq);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
 {const ix=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const a=y*(NX+1)+x,b=a+NX+1;ix.push(a,b,a+1,a+1,b,b+1)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW)}
 {const ix=[];for(let i=0;i<KN-1;i++)for(let j=0;j<KR;j++){const a=i*KR+j,b=i*KR+(j+1)%KR;ix.push(a,b,a+KR,b,b+KR,a+KR)}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bk);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW)}
 const tex=(e,q,{mip,grau,an:sch}={})=>{const t=g.createTexture(),F=grau?g.LUMINANCE:g.RGB;g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);if(q.roh)g.texImage2D(g.TEXTURE_2D,0,F,q.w,q.h,0,F,g.UNSIGNED_BYTE,q.roh);else g.texImage2D(g.TEXTURE_2D,0,F,F,g.UNSIGNED_BYTE,q);
   for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);if(sch&&an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,min(8,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t};
 const hang=(e,t)=>{g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t)},leer=tex(7,{roh:new Uint8Array(4),w:2,h:2},{grau:1});
 const feld=new Float32Array((NX+1)*(NY+1)*ST),kf=new Float32Array(KN*KR*ST);
 /* Netz eines Blatts in der Lage z rechnen: je Punkt Bildpunkt (3+1), Ort (3), Richtung (3), Stelle und Ruheanteile (4) */
 function netz(z){const r=GEO.r,l=GEO.l;let o=0;for(let j=0;j<=NY;j++){const v=j/NY,T=klemm(z.T+z.w*(v-z.vg)-z.kl*abs(v-KV)*1.6,0,1),L=misch(r.L,l.L,T)/NX,y=HO*(1-v);let x=misch(r.x0,l.x0,T),h=misch(r.z0,l.z0,T),va=0;
   for(let i=0;i<=NX;i++){const s=i/NX,k=min(i,NX-1),m=ANTEIL(T,(k+.5)/NX,z.c,z.h),a=r.a[k]*(1-m)+l.a[k]*m+z.welle*sin(k*.17+z.ph),na=i?(i<NX?(a+va)/2:va):a,q=bildpunkt(x,y,h),m2=ANTEIL(T,s,z.c,z.h),kr=1-stufe(0,.10,m2),kl=stufe(.90,1,m2);
    feld[o]=q[0]+(kr?versatz(r,s,v,0)*kr:0)+(kl?versatz(l,s,v,0)*kl:0);feld[o+1]=q[1]+(kr?versatz(r,s,v,1)*kr:0)+(kl?versatz(l,s,v,1)*kl:0);feld[o+2]=q[2];feld[o+3]=0;feld[o+4]=x;feld[o+5]=y;feld[o+6]=h;feld[o+7]=-sin(na);feld[o+8]=z.w*.6;feld[o+9]=cos(na);feld[o+10]=s;feld[o+11]=v;feld[o+12]=kr;feld[o+13]=kl;o+=ST;va=a;x+=cos(a)*L;h+=sin(a)*L}}return feld}
 const zeiger=(P,b)=>{g.bindBuffer(g.ARRAY_BUFFER,b);[[4,0],[3,4],[3,7],[4,10]].forEach(([n,o],i)=>{const a=P.a[i];if(a>=0){g.enableVertexAttribArray(a);g.vertexAttribPointer(a,n,g.FLOAT,false,ST*4,o*4)}})};
 const setz=(P,z)=>{const u=P.u,p=z.dpr,k=z.K,c=cos(k.r),s=sin(k.r),zo=k.z*p;g.uniform2f(u.A,ca.width,ca.height);g.uniform2f(u.ce,k.x,k.y);g.uniform2f(u.mi,ca.width/2+k.ox*p,ca.height/2+k.oy*p);g.uniform4f(u.vo,c*zo,-s*zo,s*zo,c*zo);g.uniform4f(u.an,c/zo,s/zo,-s/zo,c/zo);
  g.uniform3fv(u.C,CA);const q=z.flur;g.uniform3fv(u.gq,q.q);g.uniform3fv(u.gr,q.r);g.uniform3fv(u.gu,q.u);g.uniform3fv(u.gf,q.f);g.uniform4fv(u.la,z.la);g.uniform4fv(u.ma,q.ma);g.uniform4fv(u.mb,q.mb);g.uniform4f(u.fl,q.b,q.h,z.sx||0,0);g.uniform1i(u.tu,5)};
 let papier,schrift={};
 return{g,
  bilder(b){tex(0,b.buch,{mip:1});papier=tex(1,b.papier,{mip:1,an:1});tex(2,b.licht);tex(5,b.flur,{mip:1,grau:1});for(const n in b.schrift)schrift[n]=tex(3,b.schrift[n],{mip:1,grau:1,an:1})},
  zeichne(z){g.viewport(0,0,ca.width,ca.height);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.depthMask(true);g.clearColor(0,0,0,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
   g.useProgram(H.p);g.bindBuffer(g.ARRAY_BUFFER,bq);const a=g.getAttribLocation(H.p,'q');for(let i=0;i<8;i++)if(i!==a)g.disableVertexAttribArray(i);g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);setz(H,z);g.uniformMatrix3fv(H.u.Rt,false,RM);g.uniform1i(H.u.bu,0);g.drawArrays(g.TRIANGLES,0,3);
   g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);
   for(const b of z.blaetter){g.useProgram(S.p);setz(S,z);g.uniform1i(S.u.pa,1);g.uniform1i(S.u.li,2);g.uniform1i(S.u.ti,3);g.uniform1i(S.u.tb,4);hang(3,schrift[b.vorn]||leer);hang(4,schrift[b.hinten]||leer);g.uniform4f(S.u.sk,b.vorn?1:0,b.hinten?1:0,b.durch,b.scheint);g.uniform4f(S.u.ze,...(b.zeile||[0,1,0]),0);g.uniform1f(S.u.sb,b.sch||0);if(b.la)g.uniform4fv(S.u.la,b.la);
    netz(b);g.bindBuffer(g.ARRAY_BUFFER,bd);g.bufferData(g.ARRAY_BUFFER,feld,g.DYNAMIC_DRAW);zeiger(S,bd);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bi);g.drawElements(g.TRIANGLES,NX*NY*6,g.UNSIGNED_SHORT,0)}
   if(z.klammer){g.useProgram(K.p);setz(K,z);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const t of z.klammer){kf.set(t.feld);g.bindBuffer(g.ARRAY_BUFFER,bdk);g.bufferData(g.ARRAY_BUFFER,kf,g.DYNAMIC_DRAW);zeiger(K,bdk);g.uniform4f(K.u.st,t.glanz||0,t.schatten||0,0,0);if(t.schatten)g.depthMask(false);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,bk);g.drawElements(g.TRIANGLES,(KN-1)*KR*6,g.UNSIGNED_SHORT,0);g.depthMask(true)}}},
  weg(){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}}}

/* ---------- Die Klammer: ein Draht mit drei Bögen. KV ist ihre Höhe am Blatt, KL ihre Länge ---------- */
const KV=.62,KL=.215,KN=72,KR=7,KD=.0052;
/* Mittellinie: a von der Zunge (0) zum Bogen über der Kante (KL), b quer, c auf welcher Seite des Papiers (1 vorn, -1 hinten) */
const DRAHT=(()=>{const p=[],w=KL/3.2,bog=(x,y,r,a0,a1,n)=>{for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n;p.push([x+cos(a)*r,y+sin(a)*r])}},ger=(x,y0,y1,n)=>{for(let i=1;i<=n;i++)p.push([x,y0+(y1-y0)*i/n])};
 p.push([-.27,2.25]);ger(-.27,2.25,.78,8);bog(0,.78,.27,PI,2*PI,10);ger(.27,.78,2.82,11);bog(-.07,2.82,.34,0,PI,12);ger(-.41,2.82,.42,12);bog(0,.42,.41,PI,2*PI,12);ger(.41,.42,2.05,6);
 // auf KN Punkte gleichen Abstands bringen
 const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const o=[];for(let i=0,k=0;i<KN;i++){const s=l[l.length-1]*i/(KN-1);while(k<l.length-2&&l[k+1]<s)k++;const t=(s-l[k])/(l[k+1]-l[k]||1),x=misch(p[k][0],p[k+1][0],t),y=misch(p[k][1],p[k+1][1],t);o.push([y*w,x*w,s])}
 const a0=l[8+10+6],a1=l[8+10+11+14];return o.map(q=>[q[0],q[1],1-2*stufe(a0,a1,q[2])])})();
/* Röhre um eine Linie aus Punkten der Welt legen */
const KFELD=()=>new Float32Array(KN*KR*14);
function roehre(P,f,schatten){let o=0,nx=0,ny=0,nz=1;for(let i=0;i<KN;i++){const a=P[max(0,i-1)],b=P[min(KN-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;const k=nx*tx+ny*ty+nz*tz;nx-=k*tx;ny-=k*ty;nz-=k*tz;l=hypot(nx,ny,nz);if(l<1e-4){nx=ty;ny=-tx;nz=0;l=hypot(nx,ny)||1}nx/=l;ny/=l;nz/=l;const bx=ty*nz-tz*ny,by=tz*nx-tx*nz,bz=tx*ny-ty*nx;
  for(let j=0;j<KR;j++){const w=j/KR*2*PI,c=cos(w),s=sin(w),ux=nx*c+bx*s,uy=ny*c+by*s,uz=nz*c+bz*s;let x=P[i][0]+ux*KD,y=P[i][1]+uy*KD,z=P[i][2]+uz*KD,wd=1;
   if(schatten){const h=max(0,z-schatten.z);x-=LS[0]/LS[2]*h;y-=LS[1]/LS[2]*h;z=schatten.z+.002;wd=1/(1+h*9)}
   const q=bildpunkt(x,y,z);f[o]=q[0]+(schatten&&schatten.v?schatten.v[0]:P.v?P.v[0]:0);f[o+1]=q[1]+(schatten&&schatten.v?schatten.v[1]:P.v?P.v[1]:0);f[o+2]=q[2];f[o+3]=0;f[o+4]=x;f[o+5]=y;f[o+6]=z;f[o+7]=ux;f[o+8]=uy;f[o+9]=uz;f[o+10]=f[o+11]=0;f[o+12]=wd;f[o+13]=0;o+=14}}return f}
/* Die Klammer am Blattpaar: z ist die Lage des vorderen Blatts, zug wie weit sie schon herausgezogen ist */
function klammerAn(z,zug,quer){const P=[],E=form(z,1,KV),kr=1-stufe(0,.10,E.m),kl=stufe(.90,1,E.m);for(const[a,b,c]of DRAHT){const q=form(z,1.018-(3.16*KL/3.2-a)+zug,KV+(b+(quer||0)*(a/KL-.5))/HO),n=c*.0072;P.push([q.x-sin(q.a)*n,q.y,q.z+cos(q.a)*n])}if(kr||kl)P.v=[0,1].map(i=>(kr?versatz(GEO.r,1,KV,i)*kr:0)+(kl?versatz(GEO.l,1,KV,i)*kl:0));return P}
/* Die Klammer frei im Raum: Mitte m, Achsen x (Länge) und y (Breite) */
const klammerFrei=(m,x,y)=>DRAHT.map(([a,b,c])=>{const l=a-KL/2,h=c*.0035,n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];return[m[0]+x[0]*l+y[0]*b+n[0]*h,m[1]+x[1]*l+y[1]*b+n[1]*h,m[2]+x[2]*l+y[2]*b+n[2]*h]});

/* ---------- Die beschriebenen Seiten: das Datum in der Sprache des Spiels, darunter die gemalten Kritzel der Wache in immer neuer Reihenfolge ---------- */
const ZEILEN={a:[2,7,0,13,4,18,9,15,1,11,20],b:[16,5,10,3,19,8,12,0,17,6,14,2,21],c:[9,14,1,6,12,20,4],h1:[11,3,17,7,0,15],h2:[5,13,18]};
function schriften(kr,mi){const B=1024,H=2048,f=H/1600,yl=k=>(k-GEO.l.k0)/(GEO.l.k1-GEO.l.k0)*1600,yr=k=>(k-GEO.r.k0)/(GEO.r.k1-GEO.r.k0)*1600,neu=()=>{const c=leinwand(B,H),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,B,H);x.globalCompositeOperation='lighten';return[c,x]};
 const z=leinwand(B,96),zx=z.getContext('2d'),v=zx.createLinearGradient(0,0,0,96);v.addColorStop(0,'#0000');v.addColorStop(.22,'#000');v.addColorStop(.78,'#000');v.addColorStop(1,'#0000');
 const reihen=(x,l,ab,kl)=>l.forEach((q,i)=>{zx.globalCompositeOperation='copy';zx.drawImage(kr,0,yl(q)-66,B,96,0,0,B,96);zx.globalCompositeOperation='destination-in';zx.fillStyle=v;zx.fillRect(0,0,B,96);x.globalAlpha=kl;x.drawImage(z,0,0,B,96,60+(q*37%26),(yr(ab+i)-66)*f,B*.94,96*f);x.globalAlpha=1});
 const tag=(x,i)=>x.drawImage(mi,0,1600+110*i,B,110,0,(yr(0)-7-78)*f,B,110*f),S={};
 for(const[n,l,i]of[['mo',ZEILEN.a,0],['di',ZEILEN.b,1],['do',ZEILEN.c,2]]){const[c,x]=neu();reihen(x,l,2,.92);tag(x,i);S[n]=c}
 for(const[n,l]of[['h1',ZEILEN.h1],['h2',ZEILEN.h2]]){const[c,x]=neu();reihen(x,l,1,.86);S[n]=c}
 {const[c,x]=neu();x.drawImage(mi,0,0,B,1600,0,0,B,H);S.mi=c}return S}
const gedehnt=(q,w,h)=>{const c=leinwand(w,h);c.getContext('2d').drawImage(q,0,0,w,h);return c};

/* ---------- Texte: DE, EN, FR, IT, ES. Was gesprochen wird, steht im Beweisstück „Haftbuch“ ---------- */
const T={
 blatt:['Blättere bis zum Mittwoch.','Turn the pages to Wednesday.','Tourne les pages jusqu’à mercredi.','Sfoglia fino a mercoledì.','Pasa las páginas hasta el miércoles.'],
 zurueck:['Nach Dienstag kommt Donnerstag. Blättere zurück.','Tuesday, then Thursday. Turn back.','Après mardi vient jeudi. Reviens en arrière.','Dopo martedì viene giovedì. Torna indietro.','Después del martes viene el jueves. Vuelve atrás.'],
 still:['Halt still.','Hold still.','Ne bouge plus.','Non muoverti.','No te muevas.'],
 klammer:['Zieh die Klammer ab.','Pull off the paper clip.','Retire le trombone.','Togli la graffetta.','Quita el clip.'],
 namen:['Fahr mit dem Finger die Namen entlang.','Run your finger down the names.','Suis les noms du doigt.','Scorri i nomi con il dito.','Recorre los nombres con el dedo.'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
const FLUR=[['Schritte auf dem Flur.','Keough löscht die Lampe.'],['Footsteps in the hall.','Keough puts out the lamp.'],['Des pas dans le couloir.','Keough éteint la lampe.'],['Passi nel corridoio.','Keough spegne la lampada.'],['Pasos en el pasillo.','Keough apaga la lámpara.']],
 TUER=['Jemand bleibt vor der Tür stehen.','Someone stops outside the door.','Quelqu’un s’arrête devant la porte.','Qualcuno si ferma davanti alla porta.','Alguien se detiene ante la puerta.'];
/* Die elf Namen der Seite. Nur einer hat seinen richtigen genannt */
const NAMEN=['John Smith','John Smith','Joe Brown','John Smith','J. Smith','John Smith',null,'John Smith','Bill Jones','John Smith','John Smith'],N1=9;
const KLANG=['heb','wende1','wende2','schwer','leg','rasch1','rasch2','klick','zieh','klirr','schritt1','schritt2','schalter','streich','tupf','uhr'],BI={};
const bilder=l=>['buch.webp','papier.webp','licht.webp','kritzel.webp','flur.webp','mi_'+l+'.webp'];
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n;return i}

/* ---------- Klänge ---------- */
const Ton={ac:null,buf:{},holt:{},aus:null,flur:null,red:null,
 an(ac,l){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination);
   // Was vor der Tür geschieht, kommt gedämpft und mit dem Hall des Flurs
   const t=this.flur=ac.createBiquadFilter();t.type='lowpass';t.frequency.value=1500;t.Q.value=.4;t.connect(k);for(const[d,g]of[[.071,.30],[.149,.19],[.263,.10]]){const e=ac.createDelay(.5),h=ac.createGain();e.delayTime.value=d;h.gain.value=g;t.connect(e);e.connect(h);h.connect(k)}}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  for(const n of[...KLANG,l])if(!this.holt[n])this.holt[n]=(async()=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){this.holt[n]=null}})()},
 /* n Klang, v Lautstärke, r Tempo, wo: Seite von -1 bis 1, draussen: durch die Tür gehört */
 spiel(n,v,r,wo,draussen){const A=this.ac,b=this.buf[n],p=O?O.pegel('f'):0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=r||1;g.gain.value=v*p;q.connect(g);let z=g;if(wo&&A.createStereoPanner){z=A.createStereoPanner();z.pan.value=wo;g.connect(z)}z.connect(draussen?this.flur:this.aus);q.start()}catch(e){}},
 /* Stück i der Aufnahme; gibt die Dauer in Sekunden zurück, 0 heißt: Es spricht niemand */
 sprich(i){const A=this.ac,b=this.buf[SPR[nr()]],p=O?O.pegel('v'):0,z=ZT[SPR[nr()]][i];this.still();if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return 0;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime+.02;q.buffer=b;g.gain.setValueAtTime(p,c);q.connect(g);g.connect(A.destination);q.start(c,z[0],z[1]);this.red={q,g};return z[1]}catch(e){return 0}},
 still(){const r=this.red;this.red=null;if(r)try{const c=this.ac.currentTime;r.g.gain.cancelScheduledValues(c);r.g.gain.setValueAtTime(r.g.gain.value,c);r.g.gain.linearRampToValueAtTime(0,c+.09);r.q.stop(c+.1)}catch(e){}}};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
let kannGl=null,vorL='de';
function kann(){if(kannGl===null)try{const c=leinwand(4,4),g=c.getContext('webgl');kannGl=!!g&&g.getParameter(g.MAX_TEXTURE_SIZE)>=2048&&g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)>=8&&(g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)||{precision:0}).precision>0;const l=g&&g.getExtension('WEBGL_lose_context');l&&l.loseContext()}catch(e){kannGl=false}return kannGl}
const sprache=l=>SPR.includes(l)?l:'en';
function vor(ac,l){if(spart()||!kann())return;vorL=sprache(l);bilder(vorL).forEach(bild);Ton.an(ac,vorL);try{document.fonts.load('700 26px "Playfair Display"','a');document.fonts.load('17px "Special Elite"','a')}catch(e){}}
const bereit=()=>!spart()&&!O&&kann()&&bilder(vorL).every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten die gesprochenen Sätze ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000fa 62%,#000000d9 80%,#0000);transition:background .6s}.oben>div,.unten>div{width:100%;max-width:640px}
.oben,.weg,.stand{transition:opacity .6s}.leer .oben{background:linear-gradient(#000000b0,#00000060 60%,#0000)}.nacht .oben{background:linear-gradient(#000000d8,#00000070 60%,#0000)}.nacht .stand{opacity:.35}.nacht .weg{opacity:.55}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold);white-space:nowrap}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:38px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000a8 40%,#000000ec);opacity:0;transition:opacity .5s;position:relative;isolation:isolate}.unten.an{opacity:1}.unten:before{content:"";position:absolute;inset:-30px 0 0;z-index:-1;background:linear-gradient(#0000,#000000d0 34%,#000000f4 60%,#000);opacity:0;transition:opacity .6s}.seite .unten:before{opacity:1}.breit .unten>div{max-width:900px}.inh{display:grid;align-items:end}.inh>*{grid-area:1/1}
.satz{text-align:center;font:700 calc(24px*var(--f))/1.27 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 14px #f0a03c55;text-wrap:balance;padding-bottom:6px;opacity:0;transition:opacity .45s}.satz.an{opacity:1}.satz span{opacity:0;transition:opacity .45s}.satz span.an{opacity:1}
.gang{font-style:italic;font-weight:400;color:#dccdb8}.tag{color:var(--gold)}.name{font-size:calc(29px*var(--f))}.breit .satz{font-size:calc(28px*var(--f))}.breit .name{font-size:calc(34px*var(--f))}
.funke{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}.funke:before,.funke:after{content:"";position:absolute;left:-60px;top:-60px;width:120px;height:120px;background:radial-gradient(closest-side,#fff 0,#fff3d8 7%,#ffe9b055 20%,#ffe2a000 60%);transform:scaleY(.09)}.funke:after{transform:rotate(90deg) scaleY(.09)}
.funke b{position:absolute;left:-24px;top:-24px;width:48px;height:48px;border-radius:50%;background:radial-gradient(closest-side,#fffbe8,#ffe9b088 40%,#ffe2a000)}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zug 2.6s ease-in-out infinite}@keyframes zug{0%,12%{transform:none;opacity:0}20%{transform:none;opacity:1}68%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:4.4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="funke" hidden><b></b></div><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div class="inh"></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>max(0,SPR.indexOf(O.lang)),tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn,roh)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,roh,ok(){o.wart.delete(w);ok()}})});
const neben=p=>{p.catch(e=>{if(e!==ENDE)throw e})}; // läuft nebenher weiter
addEventListener('unhandledrejection',e=>{if(e.reason===ENDE)e.preventDefault()}); // Überspringen bricht auch das ab, was gerade nebenher lief
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';o.d.sz.classList.toggle('leer',!t);if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
/* Satz i unten zeigen, die ersten n Teile davon; ohne i ist die Zeile leer. t: neuer Wortlaut (Datum, Name) */
function sage(i,n,t){const o=O;o.d.unten.classList.toggle('an',i>=0);o.d.satz.forEach((e,j)=>{if(i===j&&t!==undefined&&e.firstChild.textContent!==t)e.firstChild.textContent=t;e.classList.toggle('an',i===j);if(i===j)[...e.children].forEach((s,k)=>s.classList.toggle('an',n===undefined||k<n))})}
/* Stück i der Aufnahme sprechen; wie lange es dauert, auch wenn niemand spricht */
const rede=(i,t)=>{const l=Ton.sprich(i)*1000;return l||max(1100,t.length*(O.ruhig?70:64))};
const rascheln=v=>{const o=O;o.raschK=!o.raschK;Ton.spiel(o.raschK?'rasch1':'rasch2',v,.9+random()*.2)};

/* ---------- Blick auf das Gemälde: Punkt in der Mitte, Vergrößerung, Drehung ---------- */
const schirm=(p,K=O.K)=>{const c=cos(K.r)*K.z,s=sin(K.r)*K.z,x=p[0]-K.x,y=p[1]-K.y;return[O.W/2+K.ox+c*x-s*y,O.H/2+K.oy+s*x+c*y]};
const malort=(sx,sy,K=O.K)=>{const c=cos(K.r)/K.z,s=sin(K.r)/K.z,x=sx-O.W/2-K.ox,y=sy-O.H/2-K.oy;return[K.x+c*x+s*y,K.y-s*x+c*y]};
const LAGE=T=>({T,w:0,vg:.7,kl:0,c:.14,h:1,welle:0,ph:0}),stelle=(z,s,v)=>{const q=form(z,s,v);return bildpunkt(q.x,q.y,q.z)};
const RUHE=LAGE(0),reihe=r=>(r-GEO.r.k0)/(GEO.r.k1-GEO.r.k0),flaeche=(s0,s1,v0,v1,T=0)=>[[s0,v0],[s1,v0],[s1,v1],[s0,v1],[(s0+s1)/2,v0],[(s0+s1)/2,v1]].map(([s,v])=>stelle(LAGE(T),s,v));
/* Ausschnitt, in dem alle Punkte zwischen der Zeile oben und der Schrift unten zu sehen sind */
/* Q: andere Punkte für oben und unten */
function rahmen(P,r,oben,unten,rand,zmax,Q){const o=O,c=cos(r),s=sin(r);let a=1e9,b=-1e9,d=1e9,e=-1e9;for(const[x,y]of P){const u=c*x-s*y,v=s*x+c*y;a=min(a,u);b=max(b,u);if(!Q){d=min(d,v);e=max(e,v)}}for(const[x,y]of Q||[]){const v=s*x+c*y;d=min(d,v);e=max(e,v)}const z=min((o.W-2*rand)/(b-a),(o.H-oben-unten)/(e-d),zmax||9),u=(a+b)/2,v=(d+e)/2;return{x:c*u+s*v,y:-s*u+c*v,z,r,ox:0,oy:oben+(o.H-oben-unten)/2-o.H/2}}
/* A Ankunft, R zum Blättern, S das Licht vom Flur, K die Klammer, P die Klammer auf der liegenden Seite, E der Eintrag, N die Namen, Z der siebte Name */
function kamera(n){const o=O,ob=o.oh-10,un=o.uh,h=o.W<o.H*.9,b=o.W>=900;
 switch(n){case'A':{const k=kamera('R');return{...k,z:k.z*.88,y:k.y-20}}
  case'S':return rahmen([[660,190],[1500,190],[1500,1560],[660,1560]],0,h?30:ob*.55,h?un*.7:un*.35,h?0:20);
  case'K':{const p=stelle(LAGE(.5),1,KV),w=h?205:260;return rahmen([[p[0]-w,p[1]-190],[p[0]+w,p[1]+170]],0,ob,un,0,2.2)}
  case'P':{const p=stelle(RUHE,.93,KV);return rahmen([[p[0]-230,p[1]-190],[p[0]+190,p[1]+170]],.1,ob,un,0,2)}
  case'E':return rahmen(flaeche(.05,.985,reihe(-1.7),reihe(7.7)),.25,ob*.7,un,h?4:30,1.7);
  case'N':return rahmen(flaeche(.05,h?.76:.90,reihe(7.5),reihe(20)),.25,ob,un,h?4:30,1.5);
  case'Z':{const v=reihe(N1+5.65),q=flaeche(.05,.78,v-.10,v+.10);return h?rahmen([...q,stelle(RUHE,.055,reihe(1.6))],.26,ob*.5,un,8,1.9,q):rahmen(q,.27,ob*.5,un,60,1.7)}
  default:return h?rahmen([[700,420],[1840,420],[1840,1560],[700,1560]],0,ob,un*.6,0):rahmen([[560,190],[1900,190],[1900,1530],[560,1530]],0,ob*.6,un*.55,0)}}
const zwischen=(a,b,t)=>{const z=a.z*(b.z/a.z)**t,k=abs(b.z-a.z)<1e-3?t:(1/a.z-1/z)/(1/a.z-1/b.z);return{x:misch(a.x,b.x,k),y:misch(a.y,b.y,k),z,r:misch(a.r,b.r,t),ox:misch(a.ox,b.ox,t),oy:misch(a.oy,b.oy,t)}};
const fahre=(n,ms,roh)=>{const o=O,a={...o.K};o.sicht=n;o.d.sz.classList.toggle('seite',n==='E');const id=o.fahrt=(o.fahrtNr=(o.fahrtNr||0)+1);return lauf(ms,t=>{if(o.fahrt===id)o.K=zwischen(a,kamera(n),t)},roh).then(()=>{if(o.fahrt===id)o.fahrt=0})};
function masse(){const o=O;if(!o)return;const d=o.d,s=d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.5,H/690):W>=600&&H>=800?1.2:1);o.breit=W>=900&&H<820||W>=640&&H<520;s.classList.toggle('breit',o.breit);
 const a=d.aufgabe.textContent;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight='';let h=0;for(const t of['blatt','zurueck','still','klammer','namen'].map(tx)){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';o.oh=d.oben.offsetHeight;o.uh=d.inh.offsetHeight+26;if(o.oh+o.uh+min(290,H*.46)<=H)break}
 d.aufgabe.textContent=a;if(o.sicht)o.K=kamera(o.sicht);
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`}

/* ---------- Blättern: Man fasst eine Seite an, und sie folgt dem Finger ---------- */
const BLAETTERT={1:1,2:1,3:1,6:1},spielt=()=>O.phase>0&&O.phase!==4;
/* Weg des angefassten Punkts durch das Bild, für jede Stellung des Blatts */
function fasse(px,py){const o=O,d=o.dreh,q=ebene(px,py,.07),rechts=d.b.T<.5,s=klemm(rechts?q[0]:-q[0],.62,1),v=klemm(1-q[1]/HO,.04,.96),w=[];for(let i=0;i<=40;i++)w.push(stelle({...LAGE(i/40),h:d.nach>d.von?1:0,c:biegung(i/40)},s,v));const n=wegstelle(w,d.b.T);return{w,dx:px-n[0],dy:py-n[1],v}}
const wegstelle=(w,T)=>{const n=klemm(T,0,1)*40,i=min(39,n|0),t=n-i;return[misch(w[i][0],w[i+1][0],t),misch(w[i][1],w[i+1][1],t)]};
const anteil=()=>(O.tz-O.dreh.von)/(O.dreh.nach-O.dreh.von);
const biegung=T=>.13+.40*(1-4*T*(1-T))**2;
function folge(px,py){const o=O,d=o.dreh,g=o.f.g;if(!g)return;const x=px-g.dx,y=py-g.dy;let b=1e12,T=o.tz;for(let i=0;i<40;i++){const p=g.w[i],q=g.w[i+1],ax=q[0]-p[0],ay=q[1]-p[1],t=klemm(((x-p[0])*ax+(y-p[1])*ay)/(ax*ax+ay*ay||1),0,1),n=(i+t)/40,e=hypot(p[0]+ax*t-x,p[1]+ay*t-y)+abs(n-o.tz)*260;if(e<b){b=e;T=n}}o.tz=d.nach>d.von?klemm(T,d.von,1):klemm(T,0,d.von)}
/* Blatt b (und was daran hängt) von einer Seite auf die andere */
const anfang=(b,nach,art)=>{const o=O;o.dreh={b,von:b.T,nach,art};o.tz=b.T;o.gehoben=false};
const klammerOrt=()=>{const o=O,q=klammerAn(o.bl[1],o.zug),m=q[KN>>1],p=bildpunkt(...m);return schirm([p[0]+(q.v?q.v[0]:0),p[1]+(q.v?q.v[1]:0)])};
/* Wohin die Klammer rutscht: Bildpunkte je Seitenbreite */
function zugweg(){const o=O,b=o.bl[1],p=schirm(stelle(b,1,KV)),q=schirm(stelle(b,1.1,KV)),l=hypot(q[0]-p[0],q[1]-p[1])||1;return{x:(q[0]-p[0])/l,y:(q[1]-p[1])/l,l:l*10}}

/* ---------- Greifen, tippen, Tasten ---------- */
function tat(ich){const o=O;o.ruhe=performance.now();o.wink=false;o.d.kreis.classList.remove('an');if(ich)o.eigen=true}
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button||o.f)return;e.preventDefault();const p=malort(e.clientX,e.clientY);
 const f=o.f={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,los:false,t:performance.now(),ph:o.phase,finger:e.pointerType!=='mouse',K:o.K,weit:0,z0:o.zug};
 // Wer die Klammer schon auf der Dienstagsseite entdeckt, darf sie gleich dort abziehen
 if(o.phase===2&&o.bl[1].T<.02){const k=klammerOrt();if(hypot(k[0]-f.x,k[1]-f.y)<(f.finger?46:30)){f.ph=5;tat(true);o.weiter('klammer');return}}
 if(o.phase===4)gehoert(.4);else if(spielt()&&!(o.auto&&BLAETTERT[o.phase]&&anteil()>.5&&o.auto.z===o.dreh.nach)){o.auto=null;tat();if(BLAETTERT[o.phase]){f.g=fasse(...p)}else if(o.phase===7)finger(e.clientX,e.clientY)}
 o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O;if(!o||!o.f||e.pointerId!==o.f.id)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():0;for(const q of l&&l.length?l:[e])bewege(q.clientX,q.clientY)}
function bewege(cx,cy){const o=O,f=o.f;if(cx===f.x&&cy===f.y)return;const d=hypot(cx-f.x,cy-f.y);f.x=cx;f.y=cy;if(o.phase===4){f.weit+=d;if(f.weit>16){f.weit=0;gehoert(1)}return}
 if(!f.los){if(hypot(cx-f.x0,cy-f.y0)<6)return;f.los=true}if(f.ph!==o.phase||!spielt())return;tat(true);
 if(BLAETTERT[o.phase]){if(!o.gehoben){o.gehoben=true;Ton.spiel('heb',.5,.95+random()*.1)}folge(...malort(cx,cy,f.K));o.lauft=performance.now();if(anteil()>.90){f.g=null;f.ph=0;wende(o.dreh.nach)}}
 else if(o.phase===5){const w=zugweg();o.zz=klemm(f.z0+((cx-f.x0)*w.x+(cy-f.y0)*w.y)/w.l*1.05,0,.4)}
 else if(o.phase===7)finger(cx,cy)}
function hoch(e){const o=O;if(!o||!o.f||e.pointerId!==o.f.id)return;const f=o.f;o.f=null;o.d.sz.classList.remove('greift');if(!spielt()||f.ph!==o.phase)return;
 if(!f.los){if(e.type==='pointerup'&&performance.now()-f.t<700&&o.phase!==7){tat(true);vormachen()}else tat();return}tat();
 // Losgelassen: weit genug gehoben fällt die Seite von selbst hinüber, sonst zurück
 if(BLAETTERT[o.phase]){const d=o.dreh;wende(anteil()>.24?d.nach:d.von)}}
function rad(e){const o=O;if(e.cancelable)e.preventDefault();if(!o||o.zu||o.auto||!spielt()||abs(e.deltaY)+abs(e.deltaX)<8)return;tat(true);vormachen()}
/* Ohne Ziehen: antippen oder eine Taste genügt */
const FREI=.165;
function wende(nach){const o=O,d=o.dreh,a=o.tz,w=abs(nach-a);if(o.auto||w<1e-3)return;if(nach===d.nach&&!o.gehoben){o.gehoben=true;Ton.spiel(d.art==='schwer'?'schwer':random()<.5?'wende1':'wende2',.8,.95+random()*.1)}o.auto={t0:performance.now(),ms:o.ruhig?160:(d.art==='schwer'?1250:980)*(.35+.65*w),a,z:nach}}
function vormachen(){const o=O,t=performance.now();if(o.auto||!spielt())return;if(BLAETTERT[o.phase])wende(o.dreh.nach);else if(o.phase===5)o.auto={t0:t,ms:o.ruhig?120:620,a:o.zug,z:o.zug+FREI/3+.004};else if(o.phase===7)o.auto={t0:t,ms:o.ruhig?200:1150,a:max(-1,o.wo),z:min(6,max(-1,o.wo)+2.4)}}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0];if(!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||p===o.d.weg&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat)return;if(o.phase===4)return gehoert(1);if(!spielt())return;tat(true);vormachen()}
/* Der Finger auf der Namensliste: Unter ihm wird die Zeile hell */
function finger(cx,cy){const o=O,p=malort(cx,cy-(o.f&&o.f.finger?24:0)),q=ebene(p[0],p[1],.06),r=GEO.r.k0+(GEO.r.k1-GEO.r.k0)*(1-q[1]/HO);tat(true);zeig(klemm(r+.35-N1,-1,11))}
/* w: Zeile der Liste, 0 ist der erste Name */
function zeig(w){const o=O,a=o.wo,n=klemm(round(w),0,10);o.wo=w;o.lauft=performance.now();if(w<-.6)return;
 if(o.weiter&&(n===6||a<5.5&&w>6.5)){o.wo=6;o.weiter();return}
 if(n!==o.zeileNr){o.zeileNr=n;Ton.spiel('tupf',.34,.92+n*.012);zitter(4);sage(8,undefined,(n+1)+'. '+NAMEN[n])}}
/* Wer sich rührt, solange jemand vor der Tür steht: Das Papier raschelt, draußen wendet sich der Kopf */
function gehoert(v){const o=O,t=performance.now();if(t-o.lautT<650)return;o.lautT=t;o.laut++;rascheln(.35+.4*v);zitter(14);o.beben=t;o.lauft=t}

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),s=min(.12,roh/1000),jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird gröber gemalt, statt zu ruckeln
 if(o.fein>.5&&roh<400&&roh>0&&o.malt){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>28){o.fein=o.fein>.8?.7:.5;const K=o.K;masse();if(o.fahrt)o.K=K}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(l.roh?p:p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 vorgang(s,jetzt);if(spielt())hilfe(jetzt);
 // Auf dem Tisch rührt sich nichts von selbst: Gemalt wird nur, solange sich etwas bewegt
 o.malt=o.laeufe.size||o.f||o.auto||o.phase===4||jetzt-o.lauft<700;if(o.malt||o.neu){o.neu=false;male(jetzt)}}
function vorgang(s,jetzt){const o=O,a=o.auto;
 if(BLAETTERT[o.phase]){const d=o.dreh,b=d.b,vw=d.nach>d.von;if(a){const p=klemm((jetzt-a.t0)/a.ms,0,1);o.tz=misch(a.a,a.z,p<.5?2*p*p:1-2*(1-p)*(1-p));o.lauft=jetzt;if(p>=1){o.auto=null;o.ruhe=jetzt;if(a.z===d.von)o.gehoben=false}}
  const alt=b.T;b.T+=(o.tz-b.T)*(1-exp(-s/(d.art==='schwer'?.085:.05)));if(abs(o.tz-b.T)<.0008)b.T=o.tz;const v=(b.T-alt)/max(s,.008);o.v+=(v-o.v)*(1-exp(-s/.07));b.h=vw?1:0;b.c=biegung(b.T);b.w=klemm(o.v*.035,-.05,.05)*sin(PI*b.T)*(o.f&&o.f.g?.6+1.2*abs(o.f.g.v-.5):1);b.vg=o.f&&o.f.g?o.f.g.v:.75;
  if(o.gehoben&&!o.rausch&&abs(b.T-d.von)>.22&&o.f){o.rausch=true;Ton.spiel(d.art==='schwer'?'schwer':'wende2',klemm(.25+abs(o.v)*.22,.25,.75),1)}
  // Die beiden Blätter sind schwerer als eins, und etwas klickt leise
  if(d.art==='schwer'&&!o.klickt&&(b.T-.5)*(alt-.5)<=0&&alt!==b.T){o.klickt=true;Ton.spiel('klick',.30)}
  if(d.halt!==undefined&&(vw?b.T>=d.halt-.02:b.T<=d.halt+.02)&&o.weiter){o.auto=null;o.weiter()}else if(abs(b.T-d.nach)<.004&&o.weiter){b.T=d.nach;o.auto=null;Ton.spiel('leg',.5,.95+random()*.1);zitter(5);o.weiter()}}
 else if(o.phase===5){if(a){const p=klemm((jetzt-a.t0)/a.ms,0,1);o.zz=misch(a.a,a.z,weich(p));o.lauft=jetzt;if(p>=1){o.auto=null;o.ruhe=jetzt}}
  // Der Draht klemmt: erst ein Ruck, dann rutscht er
  const z=o.zz<.012?o.zz*.4:o.zz,alt=o.zug;o.zug=max(o.zug,alt+(z-alt)*(1-exp(-s/.06)));if(o.zug>.004&&!o.zog){o.zog=true;Ton.spiel('zieh',.55);zitter(8)}if(o.zug-alt>.0004)o.lauft=jetzt;if(o.zug>=FREI&&o.weiter)o.weiter()}
 else if(o.phase===7){if(o.wo>-.6){const C=o.bl[2],r=reihe(1)-reihe(0),z=[reihe(N1+klemm(o.wo,0,10)-.35),r*.80,1];C.zeile=(C.zeile||z).map((v,i)=>{const n=v+(z[i]-v)*(1-exp(-s/.08));if(abs(n-v)>5e-4)o.lauft=jetzt;return n})}
  if(a){const p=klemm((jetzt-a.t0)/a.ms,0,1);if(p>=1){o.auto=null;o.ruhe=jetzt}zeig(misch(a.a,a.z,p))}}}
function hilfe(jetzt){const o=O,still=!o.f&&!o.auto,w=jetzt-o.ruhe;if(!still){o.d.kreis.classList.remove('an');o.wink=false;return}
 const an=w>700;if(an&&!o.wink)zeige();o.wink=an;o.d.kreis.classList.toggle('an',an);if(w>(!o.vor?6500:o.vor===o.phase?1300:4800)){o.vor=o.phase;tat();vormachen()}}
/* Die Zeigehand: fasst die freie Kante und blättert, zieht die Klammer, fährt neben der Liste hinab. Nie über Schrift */
function zeige(){const o=O,k=o.d.kreis.style;let x,y,zx,zy;if(BLAETTERT[o.phase]){const d=o.dreh,r=d.b.T<.5,p=schirm(stelle(LAGE(r?0:1),.97,.86)),q=schirm(stelle({...LAGE(r?.42:.58),c:.13},.97,.86));[x,y]=p;if(!r&&x<30)x=30;const l=max(1,hypot(q[0]-x,q[1]-y)),n=min(l,o.W*.42);zx=(q[0]-x)/l*n;zy=(q[1]-y)/l*n}
 else if(o.phase===5){[x,y]=klammerOrt();const w=zugweg(),l=min(90,.2*w.l);zx=w.x*l;zy=w.y*l}
 else{const s=.70,p=schirm(stelle(RUHE,s,reihe(N1+max(0,o.wo)-.3))),q=schirm(stelle(RUHE,s,reihe(N1+5.7)));[x,y]=p;zx=q[0]-x;zy=q[1]-y}
 const e=o.d.kreis.firstChild;e.style.animation='none';void e.offsetWidth;e.style.animation='';k.transform=`translate(${klemm(x,26,o.W-46)}px,${klemm(y,o.oh,o.H-62)}px)`;k.setProperty('--zx',zx+'px');k.setProperty('--zy',zy+'px')}

/* ---------- Malen ---------- */
/* Wie weit der Schatten eines Blatts reicht: links bis l, rechts bis r */
function saum(z){let l=0,r=0;if(z.T>.002&&z.T<.998){for(let i=2;i<=10;i++){const q=form(z,i/10,.5),x=q.x-(q.z-.07)*LS[0]/LS[2];l=min(l,x);if(i===10)r=x}}return[l<-.03?l:0,r>.03?r:0]}
/* Der Flur: Das Licht steht hinter dem Betrachter, etwas links und höher */
const FL=(()=>{const q=[CA[0]-.9,CA[1]-.5,CA[2]+.5],f=[.1-q[0],.75-q[1],.35-q[2]],l=hypot(...f);f.forEach((v,i)=>f[i]=v/l);const k=RM[0]*f[0]+RM[1]*f[1]+RM[2]*f[2],r=[0,1,2].map(i=>RM[i]-k*f[i]),n=hypot(...r);r.forEach((v,i)=>r[i]=v/n);return{q,f,r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]],b:.125,h:.186}})();
function male(jetzt){const o=O,[A,B,C]=o.bl,t=jetzt/1000,m=o.mn;
 // Das Blattpaar: das hintere hängt am vorderen und klafft neben der Klammer auf
 if(o.paar){const o1=sin(PI*klemm(B.T,0,1));Object.assign(C,{T:B.T-.005*o1,w:B.w,vg:B.vg,c:B.c,h:B.h,kl:.017*o1});B.kl=-.006*o1}
 for(const b of[B,C])b.durch+=((o.paar?.36:.60)-b.durch)*.12;
 const beb=o.beben?max(0,1-(jetzt-o.beben)/600):0,atem=o.phase===4&&!o.ruhig?.0035:0;for(const b of o.bl){b.welle=beb*.05+(b.T>.2&&b.T<.8?atem:0);b.ph=t*(beb?34:2.2)}
 const bew=o.bl.filter(b=>b.T>.002&&b.T<.998),sch=bew.map(saum),L=min(0,...sch.map(s=>s[0])),R=max(0,...sch.map(s=>s[1])),kr=.86;
 const ruht=b=>({...b,T:b.T<.5?0:1,w:0,kl:0,la:b.T<.5?[o.la,o.fl,R,R?kr:0]:[o.la,o.fl,L,L?kr:0],sch:1});
 // Reihenfolge: links von unten nach oben, dann rechts von unten nach oben
 const li=[],re=[ruht({...LAGE(0),vorn:'do',durch:0,scheint:0})];if(o.bl[0].T>.5)li.push(A);if(B.T>.5)li.push(B);if(C.T>.5)li.push(C);if(C.T<=.5)re.push(C);if(B.T<=.5)re.push(B);if(A.T<=.5)re.push(A);
 if(C.T<=.002&&C.zeile&&!o.paar)B.zeile=C.zeile;
 const bl=[...li,...re].map(b=>b.T<=.002||b.T>=.998?ruht(b):b);
 const kl=[],zu=o.bl[0].T<.05,P=o.kf?klammerFrei(o.kf.m,o.kf.x,o.kf.y):klammerAn(B,o.zug);if(o.liegen);else if(o.kf)kl.push({feld:roehre(P,o.kS,{z:o.kf.b}),schatten:.62*o.kf.a});else if(!zu&&(B.T<.1||B.T>.9))kl.push({feld:roehre(P,o.kS,{z:P[0][2]-.012,v:P.v}),schatten:.5});if(!o.liegen&&(!zu||o.kf))kl.push({feld:roehre(P,o.kD),glanz:o.glanz});
 const w=o.ruhig?0:sin(t*7.3)*.5+sin(t*11.9)*.3+sin(t*23)*.2;
 o.m.zeichne({dpr:o.dpr,K:o.K,la:[o.la,o.fl,L,L?kr:0],sx:0,flur:{...FL,ma:[m.x,m.s,m.u,m.y],mb:[m.p,m.v,m.z,m.f*(1+.16*w)]},blaetter:bl,klammer:kl});
 const e=o.d.funke;if(o.funkeln>0){const p=klammerOrt();e.hidden=false;e.style.transform=`translate(${p[0]}px,${p[1]}px) rotate(${20+o.funkeln*30}deg) scale(${sin(PI*o.funkeln)*1.15})`;e.style.opacity=sin(PI*o.funkeln)}else e.hidden=true}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=misch(a,v,t);O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
const teil=n=>{const o=O;o.phase=n;o.auto=null;o.wink=false;o.rausch=false;o.klickt=false;o.d.kreis.classList.remove('an');o.ruhe=performance.now();if(o.f&&n!==o.f.ph)o.f.g=null};
const lichtzeile=(r0,r1,k)=>{const o=O,C=o.bl[2],a=C.zeile||[reihe((r0+r1)/2-.35),reihe(1)-reihe(0),0],z=[reihe((r0+r1)/2-.35),(r1-r0+1.25)*(reihe(1)-reihe(0))*.62,k];return lauf(420,t=>{C.zeile=a.map((v,i)=>misch(v,z[i],t))})};
const legt=(b,nach,ms)=>{const a=b.T,h=nach>a?1:0,h0=b.h,k0=b.kl;return lauf(ms,t=>{b.T=misch(a,nach,t*t*(1.7-.7*t));b.h=misch(h0,h,min(1,t*3));b.kl=k0*(1-t);b.c=biegung(b.T);b.w=.05*sin(PI*b.T)*(h?1:-1)*min(1,t*4)},1)};
async function ablauf(){const o=O,[A,B,C]=o.bl,S=o.stuecke,G=o.tage;
 await schlaf(140);o.K=kamera('A');neben(fahre('R',2200));await dunkel(0,1000);sage(8,undefined,G[0]);
 // Montag liegt offen
 aufgabe('blatt');anfang(A,1);teil(1);await bis();teil(0);sage(8,undefined,G[1]);await schlaf(o.ruhig?200:420);
 // Dienstag: Das nächste Blatt ist seltsam schwer
 o.paar=true;anfang(B,1,'schwer');teil(2);const kurz=await bis()==='klammer';
 if(!kurz){teil(0);sage(8,undefined,G[3]);await schlaf(o.ruhig?500:1150);aufgabe('zurueck');anfang(B,0,'schwer');o.dreh.halt=.5;teil(3);await bis();teil(4);aufgabe();sage(-1);await steht([B]);await flur()}
 else{await klammerAb();sage(8,undefined,G[1]);aufgabe('blatt');neben(fahre('R',900));o.paar=false;C.T=0;anfang(B,1);o.dreh.halt=.5;teil(6);await bis();teil(4);aufgabe();sage(-1);await steht([B]);await flur()}
 if(!kurz){// Das Licht geht an, und an der Kante blitzt etwas
  await schlaf(260);Ton.spiel('klick',.4,1.3);neben(fahre('K',1500));await lauf(620,t=>{o.funkeln=t;o.glanz=sin(PI*t)},1);o.funkeln=0;await klammerAb()}
 teil(0);aufgabe();neben(fahre('R',1100));
 // Die beiden Blätter fallen auseinander: Dienstag nach links, Mittwoch nach rechts
 o.paar=false;Ton.spiel('wende1',.75);neben(legt(B,1,900).then(()=>{Ton.spiel('leg',.45)}));if(C.T>.002){await schlaf(90);await legt(C,0,820);Ton.spiel('leg',.5,.9)}else await schlaf(760);zitter(6);await schlaf(o.ruhig?150:380);
 // Mittwoch, 21. Mai: Zeile für Zeile
 neben(fahre('E',1700).then(()=>{o.liegen=true}));await schlaf(o.ruhig?300:900);for(let i=0;i<4;i++){const z=ZEILE[o.lang][i];neben(lichtzeile(z[0],z[1],1));sage(3+i);const l=rede(i,S[i]);await schlaf(l+(i?300:420))}sage(-1);
 neben(lichtzeile(9,19,.55));neben(fahre('N',1500));await schlaf(o.ruhig?300:900);aufgabe('namen');o.wo=-1;teil(7);await bis();
 // Lauter falsche Namen. Und einer, der seinen richtigen genannt hat
 teil(0);aufgabe();o.zeileNr=6;zitter([18,60,30]);Ton.spiel('tupf',.6,.7);neben(lichtzeile(15,15,1));neben(fahre('Z',2600));sage(7,1);const l=rede(4,S[4]);await schlaf(l*NAMEAB[o.lang]);sage(7,2);await schlaf(l*(1-NAMEAB[o.lang])+1500);sage(-1);await dunkel(1,800);await schlaf(160);return o.eigen?'gut':'gezeigt'}
/* Das Blatt bleibt aufrecht stehen */
const steht=l=>{const a=l.map(b=>({b,T:b.T,h:b.h,c:b.c}));neben(lauf(420,t=>{for(const q of a){q.b.T=misch(q.T,.5,t);q.b.h=misch(q.h,.5,t);q.b.c=misch(q.c,.13,t);q.b.w=misch(q.b.w,.015,t)}}));return schlaf(60)};
/* Vor der Tür: Schritte, ein Schatten mit Schirmmütze, ein Streichholz. Wer sich rührt, wird gehört */
async function flur(){const o=O,m=o.mn,R=o.ruhig,gehe=async(von,nach,n,v0,v1,u0,u1)=>{for(let i=0;i<n;i++){const a=misch(von,nach,i/n),z=misch(von,nach,(i+1)/n),x=(i+1)/n;Ton.spiel(i%2?'schritt2':'schritt1',misch(v0,v1,x),.94+random()*.08,klemm(a*3.4,-.9,.9),true);neben(lauf(590,t=>{m.x=misch(a,z,t);m.y=m.y0+.0042*sin(PI*t);m.u=misch(misch(u0,u1,i/n),misch(u0,u1,x),t)}));await schlaf(600)}};
 // Noch bei Licht: zwei Schritte, weit weg
 sage(0,1);Ton.spiel('schritt1',.16,.92,-.8,true);await schlaf(620);Ton.spiel('schritt2',.22,.95,-.75,true);await schlaf(620);sage(0,2);await schlaf(o.ruhig?250:380);
 Ton.spiel('schalter',.7);zitter(10);o.d.sz.classList.add('nacht');neben(fahre('S',1500));await lauf(110,t=>{o.la=1-t});neben(lauf(650,t=>{o.fl=t}));m.x=-.30;neben((async()=>{while(o.la<.5||o.phase===4){Ton.spiel('uhr',.30,1,-.5);await schlaf(1960)}})());
 await gehe(-.30,-.012,5,.26,.62,4.2,2.0);await schlaf(160);sage(1);aufgabe('still');const t0=performance.now();o.laut=0;await schlaf(R?700:1250);
 // Er bleibt stehen, weil er sich eine Zigarette anzündet
 neben(lauf(420,t=>{m.z=t;m.p=1-t}));await schlaf(520);Ton.spiel('streich',.55,1,.05,true);await schlaf(210);neben(lauf(160,t=>{m.f=t}));await schlaf(1250);neben(lauf(260,t=>{m.f=1-t}));await schlaf(420);neben(lauf(420,t=>{m.z=1-t;m.p=t}));await schlaf(560);
 // Hat er etwas gehört, wendet er den Kopf und horcht, höchstens dreimal
 for(let i=0;o.laut>0&&i<3;i++){o.laut=0;neben(lauf(260,t=>{m.v=t;m.p=1-t}));await schlaf(1250);if(!o.laut||i===2){neben(lauf(300,t=>{m.v=1-t;m.p=t}));await schlaf(420)}}
 aufgabe();sage(-1);await gehe(-.012,.30,5,.56,.20,2.0,4.2);await schlaf(R?200:520);
 Ton.spiel('schalter',.6,1.06);neben(lauf(90,t=>{o.la=t}));neben(lauf(300,t=>{o.fl=1-t}));o.d.sz.classList.remove('nacht');teil(0)}
/* Die Klammer: erst der Satz, dann der Zug, dann springt sie klirrend auf den Tisch */
async function klammerAb(){const o=O,B=o.bl[1],S=o.stuecke,liegt=B.T<.1,satz=async()=>{sage(2);await schlaf(rede(5,S[5])+250);sage(-1)};if(liegt){sage(-1);neben(fahre('P',700))}else await satz();aufgabe('klammer');o.zz=o.zug;teil(5);if(o.f){o.f.ph=5;o.f.x0=o.f.x;o.f.y0=o.f.y;o.f.z0=0}await bis();teil(0);aufgabe();
 const P=klammerAn(B,o.zug),a=P[8],b=P[KN>>1],E=form(B,1,KV),x=[cos(E.a),0,sin(E.a)],m0=[0,1,2].map(i=>{const q=form(B,1.018-3.16*KL/3.2+KL/2+o.zug,KV);return[q.x,q.y,q.z][i]}),y=[0,-1,0],ziel=liegt?[1.27,.16,TISCH+.006]:[.42,-.23,TISCH+.006],hoch=liegt?.42:.30,ganz=liegt?2*PI:4*PI;
 o.kf={m:m0,x,y,b:TISCH,a:0};zitter([10,40,14]);const flug=liegt?620:700,al=E.a;neben(schlaf(flug-20).then(()=>{Ton.spiel('klirr',.75);zitter(16)}));
 neben((async()=>{const kipp=(w,g,h)=>{const c=cos(w),s=sin(w),e=cos(g),f=sin(g);return[[c*e,f,s*e],[c*f,-e,s*f]]};
  await lauf(flug,t=>{const h=misch(m0[2],ziel[2],t*t)+hoch*4*t*(1-t)*.55;const[u,v]=kipp(misch(al,ganz,t*(1.18-.18*t)),2.2*t);o.kf={m:[misch(m0[0],ziel[0],t),misch(m0[1],ziel[1],t),h],x:u,y:v,b:TISCH,a:stufe(.3,1,t)}},1);
  const e=ziel,g0=2.2;for(const[ms,hh,dx,dg]of[[230,.055,.05,.9],[150,.02,.02,.35]]){const s=o.kf.m,g=atan2(o.kf.x[1],o.kf.x[0]);await lauf(ms,t=>{const n=g+dg*t,k=.5*(1-t)*sin(t*9)*hh*8;o.kf={m:[s[0]+dx*t,s[1]-dx*.4*t,e[2]+hh*4*t*(1-t)],x:[cos(n)*cos(k),sin(n)*cos(k),sin(k)],y:[sin(n),-cos(n),0],b:TISCH,a:1}},1)}})());
 await schlaf(liegt?700:160);if(liegt)await satz()}

function weg(){if(document.hidden&&O){O.f=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();Ton.still()}else if(O)O.neu=true}
function aufraeumen(o){removeEventListener('resize',neuMass);document.removeEventListener('visibilitychange',weg);const m=o.m;setTimeout(()=>{try{m&&m.weg()}catch(e){}},600)}
const neuMass=()=>{masse();if(O)O.neu=true};
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.still();aufraeumen(o);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis,o.d.funke])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
/* Der Text des Beweisstücks in sechs Stücken, genau wie die Aufnahme geschnitten ist: Datum, drei Sätze des Eintrags, der siebte Name, die Klammer */
function zerlege(t){const m=String(t||'').match(/^(.*?)\s?:\s*[„“”"«]\s?([\s\S]*?)\s?[“”"»]\s*([\s\S]*)$/);if(!m)return null;const e=m[2].split(/\s+(?=(?:Elf|Eleven|Onze|Undici|Once|Entlassen|Released|Relâchées|Rilasciate|Puestas) )/),r=m[3].match(/^(.*?[.])\s+(.*)$/);return e.length===3&&r?[m[1],...e,r[1],r[2].trim()]:null}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-klammer';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c);
 const bl=(vorn,hinten,scheint)=>({...LAGE(0),vorn,hinten,durch:.60,scheint});
 const o=O={...opt,lang:sprache(opt.lang),host,fertig,d:{sz:q('.sz'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),inh:q('.inh'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),satz:[],kreis:q('.kreis'),funke:q('.funke')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,sicht:'A',fahrt:0,fein:1,takt:0,taktn:0,malt:true,neu:true,dunkel:1,f:null,auto:null,eigen:false,ruhe:performance.now(),ruhig:ruhig(),raschK:false,vor:0,wink:false,lauft:0,
  bl:[bl('mo','h1',1),bl('di','h2',1),bl('mi',null,1)],dreh:null,tz:0,v:0,paar:true,gehoben:false,rausch:false,klickt:false,zug:0,zz:0,zog:false,kf:null,kS:KFELD(),kD:KFELD(),glanz:0,funkeln:0,la:1,fl:0,laut:0,lautT:0,beben:0,wo:-1,zeileNr:-1,
  mn:{x:-.3,s:.185,u:3,y:.088,y0:.088,p:1,v:0,z:0,f:0}};
 o.stuecke=zerlege(opt.text);o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{if(!o.stuecke)throw new Error('Szene: Text fehlt');o.tage=TAGE[o.lang].map((t,i)=>i===2?o.stuecke[0]:t);o.m=maler(o.ca);if(!o.m)throw new Error('Szene: kein WebGL');const B=n=>BI[n+'.webp'];
  o.m.bilder({buch:B('buch'),papier:gedehnt(B('papier'),1024,2048),licht:B('licht'),flur:B('flur'),schrift:schriften(B('kritzel'),B('mi_'+o.lang))});
  const n=nr(),S=o.stuecke,na=S[4].match(/^(.*?:)\s*(.*)$/)||[0,S[4],''],Z=[FLUR[n],[TUER[n]],[S[5]],[S[0]],[S[1]],[S[2]],[S[3]],[na[1],na[2]],[o.tage[3]]];Z.forEach((z,i)=>{const p=document.createElement('p');p.className='satz'+(i<2?' gang':i===7?' name':i===8?' tag':'');p.setAttribute('aria-live','polite');z.forEach((t,k)=>{if(k)p.append(i===7&&n===2?'\u00a0':' ');const e=document.createElement('span');e.textContent=t.replace(/-(?=\S)/g,'-\u2060');p.append(e)});o.d.inh.append(p);o.d.satz.push(p)});
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',neuMass);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',rad,{passive:false});o.ca.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!o.zu)schluss('fehler')});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male(performance.now());try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac,o.lang);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen(o);host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
window.tfKlammer={vor,bereit,geht:()=>!spart()&&kann(),spiele,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,male,masse,kamera,schirm,malort,vormachen,zerlege,sage,aufgabe,klammerOrt,stelle,LAGE,reihe,N1,zugweg}};
})();
