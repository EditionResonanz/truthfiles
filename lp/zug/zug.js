/* Truth Files – „Der Namenszug“ (zug.js), Fall 1, im Schriftvergleich bei „Der Namenszug ist Buchstabe für Buchstabe gemalt.“
   Der Spieler legt ein leeres Blatt über Carls Unterschrift und zieht sie selbst nach. Wer nachzieht, zittert. Dann schreibt Carl sie in einem Schwung,
   nur der Schatten einer Hand ist zu sehen. Zuletzt gleitet das Testament unter den eigenen Strich: dasselbe Zittern.
   Der Weg der Feder ist einmal aufgeschrieben (ZUEGE); Vorlage, eigener Strich, Testament und Carls Zug entstehen daraus mit demselben Werkzeug.
   Holz, Papier, Siegel und Füller sind aus den Gemälden des Falls geschnitten.
   Nur Bühne: Regeln, Uhr und Spielstand bleiben, wie sie sind. Ohne Ton lösbar, ohne Ziehen lösbar (Antippen, Eingabetaste, Pfeiltasten).
   Wer nichts tut, dem macht die Szene es vor. Wer nachgezogen hat, sagt die Szene nicht.

   tfZug.vor(ac,lang)     Bilder, Klänge, Stimme und Schriften schon vorher holen
   tfZug.geht()           kann das Gerät die Szene zeichnen?
   tfZug.bereit()         … und sind alle Bilder da?
   tfZug.spiele(o)        Promise mit 'gut' (selbst nachgezogen), 'gezeigt' (die Szene hat es vorgemacht), 'weg' (übersprungen) oder 'fehler'.
                          Dann ist die Bühne schwarz und blendet erst danach aus.
        o = {lang, uhr, titel, text (die beiden Sätze des Erzählers), brief:[Datum, Zeile], testament:[Datum, Zeile], gross, ton:()=>({v,f}), ac}
   tfZug.schrift(canvas,'carl'|'test')   malt die beiden Unterschriften für das Rätselblatt
   tfZug.laeuft()         läuft sie gerade? */
(()=>{'use strict';
if(window.tfZug)return;
const BASIS=(document.currentScript&&document.currentScript.src||location.origin+'/lp/zug/zug.js').replace(/[^/]*$/,'');
const SPR=['de','en','fr','it','es'],{hypot,min,max,sin,cos,exp,abs,PI,round,ceil,random,atan2}=Math;
/* Zwei Stücke der Aufnahme je Sprache: Anfang und Dauer in Sekunden */
const ZT={de:[[0.13,2.07],[2.5,2.76]],en:[[0.13,2.21],[2.64,2.58]],fr:[[0.13,2.07],[2.5,3.36]],it:[[0.13,1.73],[2.16,2.29]],es:[[0.13,2.37],[2.8,2.66]]};
/* Der Weg der Feder */
const ZUEGE=[{n:'carl',x:1386,y:176,g:[0,172,265,337,427],d:'gIA3aIA3aII4aYM5aIM7aIU9aYU+aIZAaYZBaYdCaohDaYhFaolGaolIaopLaotQa4xYa4pca41bbY9YbY5Ybo9ZbpBbbpBeb5Fgb5Fib5JlcZJocJJqcZNtcpNwcpRzc5R2dJV5dJV8dJV/dpWCd5eGd5aKeZeOepeTe5iYfpiegZikhpenipalkZCdlYyQl4eAmIJxmH9imHtUlnlIlnU9lXQ1lHMuknApknAmkG4jkG4ij20hjm0gjGshjGwhjGoiimsjiWkliGoniGkphmkrhWgthGkwgmgzgWg2f2g5fGg7emk+d2pAdGtAcm0/bnA9bHI7a3Q5anY4aXk2aXs0aH0zaH4yaH8xaIExaIIxaIIyaYUzaIY1aYY3aok6aok9aotAa4tFbI1KbI5QbY5VbZBcb5Bib5Fpb5FwcZN3cZN+cpOEcpSLdJSSc5WYdZWfdZWldpardpayd5a4eJe9eJfCeZfHepfLepfPe5jSfJfVfJjYfZjafpjbf5jbf5jbgZjag5jZhZfXhpfUiZfPipXJjZXBjpO4kZGtkZGhlI6UlI2HlYt6l4lulodjmIZZl4RQmIJJmIFDmH8/mH08mHs6l3k6lng6l3c6lnc7lXY7lnU6lXQ6lXQ6lXQ6lXQ5lHQ5lXQ5lXQ5lHM6lXQ6lXQ6lHQ6lXQ6lXM6lHQ6lXQ6lXQ7lnY8lXU9lHM9lXQ+lXVAl3hEmHxKl31Pl3hOl3hKl3tFmHxBmH0/mH49mIA8mIM6l4U5an85aH86aH88aIA+aIFBaINEaIRIaYdNaolTa4xZbIxgbI5nbpBtb5FzcJJ4cpN7dJV8dZZ7eJZ5epd2fJhyf5hqhpdgjJVTko9Hl4g9mIE4l3s4lnU6lHM8knE+kW4+j24/j21BjmxFjWxJjWxOjWxTjGtbi2tmjmx2j22HiGqThGiZfpGbeZebeJebeZaceJeeeJehd5ald5aqd5aqe5ihgJiMgJhzhJdclIFLknBCk3I+lXQ9lXQ7lXQ7lXQ6lHM7lXQ7lXQ7lHQ8lXQ9lXU/lnRAlXVAlHRAlXM/lXQ/lHQ/lXM+lHQ+lXM+lXQ+lHQ9lXQ9lHM8lXQ8lXQ9lXU/mH9CiJJHcpNNc5RSdJVXdZVbdpZed5ZgdpZjdpZmd5ZqdpZtd5ZxdpZ1dpZ5dZZ8fod8imp6imp2impyiWpvimprimpniWpkimphimpfimpcimpZjGtVjGxTjGtTjWtUknJSl3dQmH1Vl4Zhko9uipV3gph5fZh0e5dsephkeZddeZZbeJded5Zlc5Rqc5Rrg5dmk4tfl3lYl3hRlnhKlnVElXVAlHM9lHM8lHI6lHM6lXQ6lXQ6lXQ6lHM6lXQ6lHM7lXQ8lHQ8lXQ9lXQ9lXQ+lXQ9lXQ8lXQ6lHQ5lXQ5lHM5lHM6lHI6lHM7lHI8lHM9k3I+k3FAk3FBk3FCknFDk3BEkXBFkW9GkG5Gj21GjWxGiWpEgWhAeGo7bXE3anc0aH0yaH8yaIEyaIM0aIQ3aYY7aYhBa4pIa4xPbI5YbpBhb5FpcZJycZN6c5SCdJWKdZaRdpWYdpaed5ekeJaqeJeweZe4epfBfZjLepfPd5bQeJfQeJfSeJbSfpjMf5jDfZi7fZi2fpiyfpitgJingpiaiZaEkJFrl4VWl3pLlndFlnZBlnU/lXQ9lXU8lXQ7lXQ7lHQ6lXQ6lXQ6lXQ6lHQ5lXQ5'},
 {n:'w',x:3574,y:1041,g:[0,220],d:'gIAaaXwcaHsgaXwkaHopaXotaXowaXkzaXg2ang5aXg9anZAanZDa3VGa3VJa3RLa3RMbXJNbHFObnFPbnBQb29RcG5ScW1Tcm1Uc2xVdWtVdWpWeGlWeWlWe2lWfGhXfmhXgGhXgmlXhWhWiGlVimtSjWtPjm1MkW9IknBElHNAlnU9lnc6l3o6mHw7mH8/l4JGmIVQlolelYtuk49/kZGQjZSfi5arh5ezg5e4gJi6fpi6fJi5e5e4eZe3eJe1eJe0eJazeJezeJeyeJayeJexeJaweJeweJawd5eveJeveZaueJeud5eteJateJeseJaseJeteJawepi4fpjCe5fIdpbFdJW8dZWwdZWidZWVdJaFdZV1h35fk3FVkW9Rj21QjWxPjm1Oj2xNjm1Lj21Kj21Jjm1KjmxLjW1OjmxQjmxSjm1TjWxUjmxVj21Xjm1Zjmxajm1bjmxcjm1cjm1cj2xdjm1djm1dj2xdjm1djm1dj21cjm1bj21ajmxaj21Zjm1Yj21Xjm1Vj21Tj21Rjm1PjmxNjWxMjWxNiGpSf4pfepdzepeLeJejeJe0fZe6hZi3gpiyfpiyfpe0fpi3fZi6fpi8fpi+fZjAfpjBfpjDfpjEfpjEfZfFfpjFfZjFfpjEfpjEfpjDfZjEfpjKgZjVh5bigpjofJjjepfXepfHe5i2e5ekfJiRfJd8g5BljWxXi2tRiWpQiGlSiWpTiWlUiWpUimpUimtVimpWimpXimpYimpYimpZimtZi2pZimpZimtZimpZi2pZimtYi2pYimtYi2pXi2tXimpXi2tXi2pZjGtbi2tdjGtgjGtji2tmjGtqjGtujGxzjWt5jGyBjmyLjmyYjm2oj264k3HHlnfQ'},
 {n:'endler',x:3951,y:1026,g:[0,55,131,247,343,395,464],d:'gIA3lHM5lHM7lXQ8lHQ8lXQ9lnY+l3s/mIFAmIQ/l4Q/l3hAlXRDlHNHk3FLkW9Oj25RimpSgWlOc2xHanhBaINCaYlJbI1VbpBjcJJxc5N+dZaKd5aTepeafJigfJimfpirfpivf5iygZizg5ewiJeljpONlYxxlntblXRPlnZJlXVGlHNElXRDlXRClHNBlHQ/lXM+lXQ8lHQ7lHI7lXQ6lHM6lXQ7lXQ7lHQ7lXM7lHQ7lXQ7lXQ7lXQ8lHQ/lnVFl39Of5RadZVkdpZqd5Zsd5dsd5Zsd5ZueZd0fJh9e5eDd5aCeJd5gJRqj29ajmxPjmxIj25DkG5AkG4/kW9Akm9CkXBEk3FFknFHlHFIk3NJlXNKlHNKlXRKlXZJlnZJl3hKl3pNmHpSl39dloltg5Z+eJeMeJaVd5eZd5abdpaddpafdpWgdpaidZajdpWgdpaXepeDiZZqlIlUl3lHlXZBlXQ/lXQ9lHM8lHM7lHM6lHI5lHM5lHM5lHI5lHM6lXM6lHQ7lXQ7lXQ7lHM8lXQ9lHQ9lXQ+lXQ+lHM+lXU+lXQ9lXU+lnVBl3lGmH1Nl3tTl3hTl3pQmH1McIBKaYRLaIZNaolRa4xWbY5cb5FicJJpcpNvcpR1dJV8dZWCdZaId5aMeZeNfZeJgpiBiJd1jpNllI5Vl4VJmH9ClnhBlXRCk3JFkW9HkG1JjW1LjWtQj21YknFkkG5wi2t5iWp+imqAiWqCiWmEiGqGiGmIimqIjGuGimuEimqDi2qBimuAimp/i2p+imt9i2p7imp6imt4imp0i2twhXdvdZZydZV3dpZ5dZV7dpZ8dpZ9dpV/dZaAdpaBdZWCdpaDdpaFdZWGdZaGd5aGeJaEeJeDdpaBd5aAdpZ/dpZ/dpaBdZWFdpaIeZeFgpd7g5hqg5hak4ZPlndJlnZGlXVDlXVBlXM/lHM/lHM+lHM+lXM9lHM8lHM7lHM7lHM6lHM6lXQ6lXQ7lXQ7lHM7lXQ7lHM7lXQ8lXQ8lHQ9lXU9lXQ9lXQ9lXQ8lXM6lHQ6lHM6lXQ6lHM6lHI7lHM7lHI9k3I+k3I/lHJAk3FBknFCknBDk3BEkXBFkG5GkG5Hjm1HjGtFhmlDfmg/c2w6bHQ2aXozaH4yaH8yaIIzaIM1aYU4aYc9aolDaopLbI1TbY9bbpBkb5FscZN1cpN9dJWEdJWMdZWTdpaad5agd5emeJaseJezepe7e5fFfJjNeZfQd5bQeJfReJfTepfRf5jJfpjAfZe5fZi0f5iwfpisgJijhZiUipV8lI5jl4BSl3hIlnZDlXZAlnU+lXQ8lXU8lXQ7lXQ7lHQ7lXQ6lXQ6lHQ7lXQ7lXQ8lXU7lXM7lHQ7lXQ8lnU9l3k/l39AmINAl4Y/l3tAlnVClHNFk3JJknBNkG5RjWxShGhQeGtJa3RDaYBBaYdGa4tQbY9eb5FscpN6dJWGd5aQeZiXe5eefJikfZeqf5iufpixgZizgpiyhpiqi5SWk497l4FilXVSlXVLlnZHlHRFlXNElXRClHNBlXQ/lHM+lXQ9lHQ+lXQ+lnU/lXQ/lHQ/lXQ/lHM/lXQ/lXQ/lHM+lXQ+lHM+lXQ9lXQ9lHQ9lXM8lHQ9lnY/l3tCjpBHc5NMc5VSdJRXdZZbdZVed5ZgdpZjd5ZmdpZpd5ZtdpZxdpZ0dpZ4dpZ6dJV7i256imp4imp1impxiWptimpqimpmiWpjimphiWpeimpbi2tYjGtUjWxSi2pTjm1TlHRRl3lRmH9Yl4hlkJFxiJd4gJh4fJdyephqepdieZdceZZcd5dgd5ZncpNsdJRrh5dlloVelnhXl3lRl3dJlXZElXRAlHM8lHM5lHI3'},
 {n:'par',x:7528,y:1010,g:[0,331],d:'gIA4lXU4lnU4lnY3lng3l3g2l3o1mHw0mH40mIE0l4c1lIw3kZE6iZY9fphAeJdEdZVGcZNIb5FKbpBLbY5MbI5NbI1Na4xOa4xOa4pOaopOaopOaolOaYlNaohNaYhNaYdNaYdMaYdMaYZLaYZLaIVKaYZKaYVJaIVJaYVIaIVIaIRHaYVHaIRGaYRGaIRGaIRFaIRFaYRFaINEaIREaINEaYNDaINDaINDaINCaINCaIJCaYNCaINBaIJBaIJBaINAaIJAaINAaIJAaII/aII/aYM/aII/aII+aII+aII+aII+aII+aII9aII9aIE9aII9aII9aII8aIE8aII8aIE8aII8aIE8aYI7aIE7aII7aIE7aIE7aII7aIE7aIE6aII6aIE6aIE6aIE6aIE6aII6aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE5aIE4aIE4aIA4aIE4aIE4aIE4aIE4aIA4aIE4aIE4aIA4aIE4aIE3aIA3aIE3aIE3aIA3aIE3aIA3aIE3aIA3aIE3aIA3aIE3aIA3aIA3aIE3aIA3aIE3aIA3aIA3aIE3aIA3aIA3aIE2aIA2aIA2aIA2aIA2aIA2aIA2aIE2aIA2aIA2Z4A2aIA2aIA1aIA1aIA1aIA1aIA1aIA1aIA1aIA1aIA1aIA1aH81aIA1aIA1aIA1aIA1aIA1aIA1aIA1aIA0aH80aIA0aIA0aIA0aIA0aH80aIA0aIA0aIA0aIA0aIA0aH80aIA0aIAzaIAzaH8zaIAzaIAzaIAzaIAzaH8zaIAzaH8zaIAzaIAzaIAzaH8yaIAyaIAyaH8yaIAyaIAyaH8yaIAyaH8yaIAyaIAyaH8yaH8yaIAyaIAyaH8yaH8yaIAyaH8yaIAxaH8xaH8xaIAxaH8xaH8xaIAxaH8xaH8xaH8waIAwaH8waH8waH8waH8waIAwaH8waH8waH8waH8waH8waH8waH8waH8vaH8vaH8vaH8vaH8vaH8vaH8vaH8uaH8uaH8uaH8uaH8uaH8uaH4uaH8uaH8uaH8taH4taH8taH8taH8taH4taH8taH4taH8saH4saH8saH4saH8saH4saH8raH4raH8raH4raH4raH4raH8raX4raH4qaH4qaH8qaH4qaH4qaH4paH4paH4paH4paH4paH4oaH4oaH4oaH4oaX4naH4naH0naH4naH4maH0maH4maH4laH0laH4laX0kaH4kaH0kaH0jaH4jaH0jaH0iaH4haX0haH0gaH0faH0faHweaX0daH0caHwaaHwZaX0YaHwWaHwVaHwUaX0SaHwR'}];

/* ---------- Federstriche: Aus dem Weg der Feder wird Tinte. Vorlage, eigener Strich, Testament und Carls Zug entstehen mit demselben Werkzeug ---------- */
const roh=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
/* Vier Züge in Schreibrichtung, alle 6 Einheiten ein Punkt: „Carl“, „W“, „endler“, der Schwung darunter. Eine Einheit ist 1/240 der Schriftgröße, die Zeile liegt bei 300 */
const ZUG=ZUEGE.map(z=>{const b=roh(z.d),n=b.length/3,P=new Float32Array(n*3);let x=z.x,y=z.y;for(let i=0;i<n;i++){x+=b[i*3]-128;y+=b[i*3+1]-128;P[i*3]=x/4;P[i*3+1]=y/4;P[i*3+2]=b[i*3+2]/7}return{P,n,g:z.g}});
/* Ort, Breite und Laufrichtung auf dem Weg, s in Punkten */
function ort(z,s,o){const P=z.P,i=min(z.n-2,max(0,s|0)),f=s-i,a=i*3;for(let j=0;j<3;j++)o[j]=P[a+j]*(1-f)+P[a+3+j]*f;let tx=P[a+3]-P[a],ty=P[a+4]-P[a+1];if(i>0&&i<z.n-2){tx+=P[a+6]-P[a-3];ty+=P[a+7]-P[a-2]}const l=hypot(tx,ty)||1;o[3]=tx/l;o[4]=ty/l;return o}
/* Ein Stück Strich aus Punkten [x,y,Breite,…] als eine Fläche, damit die Ränder sauber bleiben */
function strang(c,Q){const n=Q.length;if(!n)return;if(n<2){c.beginPath();c.arc(Q[0][0],Q[0][1],Q[0][2]/2,0,7);c.fill();return}
 const l=[],r=[];for(let i=0;i<n;i++){const a=Q[max(0,i-1)],b=Q[min(n-1,i+1)],q=Q[i];let x=b[0]-a[0],y=b[1]-a[1];const h=q[2]/2/(hypot(x,y)||1);x*=h;y*=h;l.push(q[0]+y,q[1]-x);r.push(q[0]-y,q[1]+x)}
 c.beginPath();c.moveTo(l[0],l[1]);for(let i=1;i<n;i++)c.lineTo(l[i*2],l[i*2+1]);for(let i=n-1;i>=0;i--)c.lineTo(r[i*2],r[i*2+1]);c.closePath();c.fill();
 // Gelenke und Enden rund
 c.beginPath();for(let i=0;i<n;i+=i&&i<n-1&&Q[i][2]<7?1:1){const q=Q[i];c.moveTo(q[0]+q[2]/2,q[1]);c.arc(q[0],q[1],max(.1,q[2]/2-.25),0,6.2832)}c.fill()}
/* Das Zittern einer Hand, die langsam nachzieht: kleine, ungleiche Ausschläge, dazu ein träges Verziehen. u ist der Weg der Feder */
const wurf=n=>{const v=sin(n*127.1+11.7)*43758.5453;return(v-Math.floor(v))*2-1},welle=u=>{const i=Math.floor(u),f=u-i;return wurf(i)+(wurf(i+1)-wurf(i))*weich(f)};
const zittern=(u,k)=>(3.1*welle(u/13+k*97)+2.5*welle(u/24+k*53))*(.75+.55*welle(u/170+k*31)),ziehen=(u,k)=>4.2*welle(u/115+k*17);
/* Ein ganzer Namenszug auf einmal: 'carl' ist kräftig und fließt, 'test' ist dünn, zittert und zögert an jedem Buchstaben */
function namenszug(c,art){const o=[],test=art==='test';let u=0;
 for(const z of ZUG){const Q=[];for(let s=0;s<=z.n-1;s+=test?.34:.5){ort(z,s,o);let d=0,w=o[2];
   if(test){let g=1;for(const b of z.g)g=min(g,abs(s-b)/9);u+=.34*6;d=zittern(u,1)*1.05+ziehen(u,1);w=3.6+o[2]*.36+(1-weich(g))*2.4+1.1*welle(u/19+700)}
   Q.push([o[0]-o[4]*d+(test?7*sin(o[0]/310):0),o[1]+o[3]*d+(test?5*sin(o[0]/240+2):0),w])}
  for(let i=0;i<Q.length-1;i+=60)strang(c,Q.slice(max(0,i-1),i+61));
  if(test)for(const[q,r]of[[Q[0],5],[Q[Q.length-1],4.5]]){c.beginPath();c.arc(q[0],q[1],r+q[2]*.25,0,7);c.fill()}}}

/* ---------- Die Bühne: Schreibtisch von oben, Blätter, Tinte, Lampenlicht ---------- */
const RAU=`uniform sampler2D ra;float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(ra,(i+f+.5)/256.).r;}
vec3 lampe(vec2 s,vec4 li,vec2 A){vec2 e=(s-li.xy*A)/(li.z*max(A.x*.62,A.y*.62));e.x*=.86;float l=exp(-dot(e,e));return mix(vec3(.085,.052,.085),vec3(1.10,.985,.835),l)*li.w;}
`;
const VS_Q=`attribute vec2 q;void main(){gl_Position=vec4(q,0.,1.);}`;
const FS_G=`precision highp float;uniform vec2 A;uniform vec4 K,B,C,D,li,wo,wq;uniform vec3 N[8];uniform vec2 sg;uniform float da;uniform sampler2D ho,pa,st,ti,si;
${RAU}
float kasten(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-(b-a)*.5;return length(max(d,0.))+min(max(d.x,d.y),0.);}
vec2 dreh(vec2 p,float w,vec2 m){p-=m;float c=cos(w),s=sin(w);return vec2(p.x*c+p.y*s,p.y*c-p.x*s)+m;}
float rauh(vec2 p){return(rs(p*.0052)-.5)*7.+(rs(p*.031)-.5)*3.2+(rs(p*.14)-.5)*1.5;}
float innen(vec2 u,vec4 r){return step(r.x,u.x)*step(u.x,r.z)*step(r.y,u.y)*step(u.y,r.w);}
// Blätter: was auf ihnen steht, liegt in einem gemeinsamen Bild
float brief(vec2 q){return texture2D(st,vec2(.5+(q.x+40.)/4096.,.5+(q.y+620.)/2048.)).r*innen(q,vec4(-34.,-614.,2002.,398.));}
float durch(vec2 q){return texture2D(st,vec2(.5+(q.x+40.)/4096.,.5+(q.y+620.)/2048.),1.3).r*innen(q,vec4(-34.,-614.,2002.,398.));}
float wille(vec2 q){float a=texture2D(st,vec2((q.x+40.)/2048.,(q.y+70.)/1024.)).r*innen(q,vec4(-38.,-68.,2006.,440.)),b=texture2D(st,vec2((q.x+40.)/4096.,.5+(q.y+1094.)/2048.)).r*innen(q,vec4(-34.,-1088.,2002.,-72.));return max(a,b);}
float zug(vec2 q){return texture2D(ti,(q+vec2(40.,560.))/vec2(2048.,1024.)).r*innen(q,vec4(-39.,-559.,2007.,463.));}
float zug4(vec2 q,float e){return(zug(q+vec2(e,e))+zug(q+vec2(-e,e))+zug(q+vec2(e,-e))+zug(q-vec2(e,e)))*.25;}
vec2 leer(vec2 q,float g){return vec2(q.x/g,.37+.26*abs(fract(q.y/g*1.55)*2.-1.));}
float korn(vec2 q){return texture2D(pa,leer(q+31.,820.)).g*.62+texture2D(pa,leer(q.yx+400.,430.)).g*.38;}
vec3 tinte(vec3 f,float c,float n){float d=.93-.10*n;return mix(f,mix(vec3(.150,.100,.195),vec3(.050,.032,.075),n),c*d);}
float schatten(float d,float h){float b=16.+h*95.;return smoothstep(b,-b*.45,d)*(.66-.26*h);}
void main(){vec2 s=vec2(gl_FragCoord.x,A.y-gl_FragCoord.y),p=(s-vec2(A.x*.5,A.y*.5+K.w))/K.z+K.xy;float px=.8/K.z,schaerfe=.5/max(1.,da);
 vec3 f;float n1=rauh(p),n2=rauh(p+517.);
 vec2 b=dreh(p-B.xy,B.w,vec2(1000.,150.));float db=kasten(b,vec2(-300.,-770.),vec2(2300.,470.))+n1;float mb=smoothstep(px,-px,db);
 vec2 off=vec2(-13.,17.);
 vec2 c=dreh(p-C.xy,C.w,vec2(1000.,150.));float dc=kasten(c,vec2(-340.,-1010.),vec2(2360.,575.))+n2,mc=smoothstep(px,-px,dc);
 float unten=0.;
 if(mb<1.){
  vec2 hu=vec2(p.x+p.y*.03+900.,p.y+2300.)/6300.;f=texture2D(ho,hu).rgb*(.74+.62*texture2D(ho,hu*vec2(4.3,5.1)+.37).g)*.80;
  f*=1.-schatten(kasten(p-C.xy-off*(1.+C.z*9.),vec2(-340.,-1010.),vec2(2360.,575.))+n2,C.z);
  vec3 g=texture2D(pa,(c-vec2(-340.,-1010.))/vec2(2700.,1585.)).rgb*(.55+.52*korn(c));g=tinte(g,smoothstep(.5-schaerfe*.6,.5+schaerfe*.6,brief(c)),0.);f=mix(f,g*vec3(1.,.985,.95),mc);
  vec2 d=dreh(p-D.xy,D.w,vec2(1000.,150.));float dd=kasten(d,vec2(-400.,-1500.),vec2(2400.,705.))+n2,md=smoothstep(px,-px,dd);
  f*=1.-schatten(kasten(p-D.xy-off*(1.+D.z*9.),vec2(-400.,-1500.),vec2(2400.,705.))+n2,D.z);
  if(md>0.){vec2 w=(d-vec2(-400.,-1500.))/vec2(2800.,2205.);vec3 e=texture2D(pa,vec2(1.-w.x,1.-w.y*.985)).rgb*(.52+.54*korn(d+77.));e*=vec3(.985,.925,.815);
   vec2 z=d+(vec2(rs(d*.33),rs(d*.33+9.))-.5)*1.7;e=tinte(e,smoothstep(.5-schaerfe,.5+schaerfe,wille(z)),0.);
   vec2 u=(d-sg)/vec2(304.,287.);vec4 sh=texture2D(si,u+vec2(.045,-.06),1.5)*innen(u+vec2(.045,-.06),vec4(0.,0.,1.,1.)),w1=texture2D(si,u)*innen(u,vec4(0.,0.,1.,1.));e*=1.-.62*sh.a;e=e*(1.-w1.a)+w1.rgb*1.06;
   f=mix(f,e,md);}
  f*=1.-schatten(kasten(p-B.xy-off*(1.+B.z*9.),vec2(-300.,-770.),vec2(2300.,470.))+n1,B.z);
 }
 if(mb>0.){float k=korn(b+900.);vec3 g=texture2D(pa,leer(b+vec2(200.,640.),2700.)).rgb;g=mix(g,vec3(dot(g,vec3(.34,.4,.26))),.30)*vec3(1.045,1.045,1.035)*(.55+.52*k);
  // Dünnes Papier: Was darunter liegt, scheint verwaschen durch
  if(mc>0.){vec2 r=vec2(3.6,1.5);float u=(durch(c+r)+durch(c-r)+durch(c+r.yx*vec2(1.,-1.))+durch(c-r.yx*vec2(1.,-1.)))*.25;u=smoothstep(.02,.86,u);g*=1.-u*vec3(.45,.49,.40);}
  g*=mix(vec3(.945,.935,.94),vec3(1.),mc);
  vec2 z=b+(vec2(rs(b*.33),rs(b*.33+9.))-.5)*1.7;float t=zug4(z,max(.05,.32/da));
  if(t>.02){t=smoothstep(.5-schaerfe,.5+schaerfe,t);float n=0.;for(int i=0;i<8;i++)n=max(n,N[i].z*(1.-smoothstep(16.,64.,distance(b,N[i].xy))));
   g=tinte(g,t,n);if(n>.02){vec2 gr=vec2(zug(z+vec2(2.2,0.))-zug(z-vec2(2.2,0.)),zug(z+vec2(0.,2.2))-zug(z-vec2(0.,2.2)));float gl=smoothstep(.30,.95,dot(gr,vec2(-.62,.78)));g+=vec3(.95,.86,.70)*gl*n*.62*t;}}
  // feine helle Papierkante zur Lampe hin
  g*=1.+.10*smoothstep(-7.*px,-1.*px,db);f=mix(f,g,mb);}
 vec3 l=lampe(s,li,A);
 vec2 w1=(p-wo.xy)*vec2(1.,1.15),w2=(p-wq.xy)*vec2(1.,1.15);l*=1.+vec3(.52,.40,.20)*(wo.w*exp(-dot(w1,w1)/(wo.z*wo.z))+wq.w*exp(-dot(w2,w2)/(wq.z*wq.z)));
 gl_FragColor=vec4(f*l,1.);}`;
const VS_V=`attribute vec4 a;varying vec2 u;void main(){u=a.zw;gl_Position=vec4(a.xy,0.,1.);}`;
const FS_V=`precision highp float;varying vec2 u;uniform sampler2D t;uniform float art;uniform vec4 li,rg;uniform vec2 A;
${RAU}void main(){if(art>.5){vec2 i=step(rg.xy,u)*step(u,rg.zw);float a=texture2D(t,u).r*i.x*i.y*(art-1.);gl_FragColor=vec4(vec3(.030,.016,.034)*a,a);}
 else{vec4 c=texture2D(t,u);vec3 l=lampe(vec2(gl_FragCoord.x,A.y-gl_FragCoord.y),li,A);gl_FragColor=vec4(c.rgb*(l*1.10+.05*c.a),c.a);}}`;
function maler(ca){const g=ca.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)&&!g.isContextLost())throw new Error('Szene: '+g.getProgramInfoLog(p));
  const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i).name.replace(/\[0\]$/,'');u[a]=g.getUniformLocation(p,a)}return{p,u}};
 const G=prog(VS_Q,FS_G),V=prog(VS_V,FS_V),bq=g.createBuffer(),bv=g.createBuffer(),ecken=new Float32Array(16);
 g.bindBuffer(g.ARRAY_BUFFER,bq);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.bindBuffer(g.ARRAY_BUFFER,bv);g.bufferData(g.ARRAY_BUFFER,ecken,g.DYNAMIC_DRAW);
 const tex=(e,q,rep,mip,vor)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+e);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!vor);
   if(q.data&&!q.getContext)g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,q.w,q.h,0,g.LUMINANCE,g.UNSIGNED_BYTE,q.data);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,q);
   for(const s of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,s,rep?g[rep]:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(mip)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);return t};
 const zuPot=(i,w,h)=>{const c=leinwand(w,h);c.getContext('2d').drawImage(i,0,0,w,h);return c};
 {const n=new Uint8Array(65536);let s=77;for(let i=0;i<65536;i++){s=s*16807%2147483647;n[i]=s>>8&255}tex(0,{data:n,w:256,h:256},'REPEAT')}
 let tiEinh=null;
 const licht=(P,z)=>{g.uniform2f(P.u.A,ca.width,ca.height);g.uniform4fv(P.u.li,z.li);g.uniform1i(P.u.ra,0)};
 return{g,
  bilder(b){tex(1,b.holz,'MIRRORED_REPEAT',1);tex(2,b.papier,'MIRRORED_REPEAT',1);tex(5,zuPot(b.siegel,256,256),0,1,1);tex(6,zuPot(b.fueller,1024,128),0,1,1);tex(7,zuPot(b.schatten,512,512),0,1)},
  schrift(c){tex(3,c,0,1)},
  tinte(c){tiEinh=tex(4,c)},
  /* nur das Stück der Leinwand hochladen, auf dem gerade geschrieben wurde */
  nach(d,x,y){g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,tiEinh);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texSubImage2D(g.TEXTURE_2D,0,x,y,g.RGBA,g.UNSIGNED_BYTE,d)},
  zeichne(z){const W=ca.width,H=ca.height,q=z.dpr,K=z.K;g.viewport(0,0,W,H);g.disable(g.BLEND);g.useProgram(G.p);g.bindBuffer(g.ARRAY_BUFFER,bq);const a=g.getAttribLocation(G.p,'q');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
   licht(G,z);g.uniform4f(G.u.K,K.cx,K.cy,K.k*q,K.oy*q);g.uniform1f(G.u.da,K.k*q);g.uniform2fv(G.u.sg,z.sg);for(const n of['B','C','D','wo','wq'])g.uniform4fv(G.u[n],z[n]);g.uniform3fv(G.u.N,z.nass);['ho','pa','st','ti','si'].forEach((n,i)=>g.uniform1i(G.u[n],i+1));g.drawArrays(g.TRIANGLES,0,3);g.disableVertexAttribArray(a);
   if(!z.vier.length)return;g.useProgram(V.p);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.bindBuffer(g.ARRAY_BUFFER,bv);const e=g.getAttribLocation(V.p,'a');g.enableVertexAttribArray(e);g.vertexAttribPointer(e,4,g.FLOAT,false,0,0);licht(V,z);
   for(const v of z.vier){for(let i=0;i<4;i++){const p=v.e[i];ecken[i*4]=((p[0]-K.cx)*K.k*2)*q/W;ecken[i*4+1]=-((p[1]-K.cy)*K.k+K.oy)*2*q/H;ecken[i*4+2]=v.u[i&1?2:0];ecken[i*4+3]=v.u[i>1?3:1]}
    g.bufferSubData(g.ARRAY_BUFFER,0,ecken);g.uniform1i(V.u.t,v.t);g.uniform1f(V.u.art,v.s===undefined?0:1+v.s);g.uniform4fv(V.u.rg,v.u);g.drawArrays(g.TRIANGLE_STRIP,0,4)}g.disableVertexAttribArray(e)},
  weg(){const x=g.getExtension('WEBGL_lose_context');x&&x.loseContext()}}}

/* ---------- Texte: DE, EN, FR, IT, ES. Die beiden Sätze des Erzählers kommen aus dem Rätsel selbst ---------- */
const T={
 leg:['Schieb das leere Blatt über Carls Unterschrift.','Slide the blank sheet over Carl’s signature.','Glisse la feuille blanche sur la signature de Carl.','Fai scivolare il foglio bianco sulla firma di Carl.','Desliza la hoja en blanco sobre la firma de Carl.'],
 nach:['Zieh sie nach, Buchstabe für Buchstabe.','Trace it, letter by letter.','Décalque-la, lettre par lettre.','Ricalcala, lettera per lettera.','Cálcala, letra por letra.'],
 schwung:['Und jetzt in einem Schwung, so wie Carl.','And now in a single stroke, the way Carl did.','Et maintenant d’un seul élan, comme Carl.','E ora di getto, come Carl.','Y ahora de un solo trazo, como Carl.'],
 weg:['Überspringen','Skip','Passer','Salta','Saltar']};
const KLANG=['kratz','zug','tupf','glatt1','glatt2','glatt3'],BI={},klemm=(v,a,b)=>v<a?a:v>b?b:v,weich=t=>t*t*(3-2*t),stufe=(a,b,v)=>weich(klemm((v-a)/(b-a),0,1)),misch=(a,b,t)=>a+(b-a)*t;
const leinwand=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,ceil(w));c.height=max(1,ceil(h));return c};
const BILDER=['holz.webp','papier.webp','siegel.webp','fueller.webp','schatten.webp'];
function bild(n){if(BI[n]&&!BI[n].kaputt)return BI[n];const i=BI[n]=new Image();i.decoding='async';i.onerror=()=>{i.kaputt=1};i.onload=()=>{const da=()=>{i.da=1};i.decode?i.decode().then(da,da):da()};i.src=BASIS+'img/'+n;return i}

/* ---------- Klänge: Die Feder kratzt nur, solange sie sich bewegt, und je schneller, desto heller ---------- */
const Ton={ac:null,buf:{},holt:{},aus:null,red:null,kr:null,
 an(ac,l){if(!ac)return;if(this.ac!==ac){this.ac=ac;this.buf={};this.holt={};this.kr=null;const k=this.aus=ac.createDynamicsCompressor();k.threshold.value=-10;k.ratio.value=8;k.connect(ac.destination)}
  if(ac.state==='suspended'&&!document.hidden)try{const w=ac.resume();w&&w.catch(()=>{})}catch(e){}
  for(const n of[...KLANG,l])if(!this.holt[n])this.holt[n]=(async()=>{try{const r=await fetch(BASIS+'snd/'+n+'.mp3');if(!r.ok)throw 0;const b=await r.arrayBuffer();this.buf[n]=await new Promise((ok,nein)=>ac.decodeAudioData(b,ok,nein))}catch(e){this.holt[n]=null}})()},
 spiel(n,v,r){const A=this.ac,b=this.buf[n],p=O?O.pegel('f'):0;if(!A||!b||!(p>0)||A.state!=='running')return;try{const q=A.createBufferSource(),g=A.createGain();q.buffer=b;q.playbackRate.value=r||1;g.gain.value=v*p;q.connect(g);g.connect(this.aus);q.start()}catch(e){}},
 /* v: Tempo der Feder in Einheiten je Sekunde, 0 = still */
 kratz(v,schnell){const A=this.ac;let k=this.kr;const p=O?O.pegel('f'):0;if(!A||A.state!=='running')return;
  if(!k){if(!(v>0)||!(p>0)||!this.buf.kratz||!this.buf.zug)return;try{k=this.kr={};for(const n of['kratz','zug']){const q=A.createBufferSource(),g=A.createGain();q.buffer=this.buf[n];q.loop=true;g.gain.value=0;q.connect(g);g.connect(this.aus);q.start(0,random()*3);k[n]={q,g}}}catch(e){this.kr=null;return}}
  const c=A.currentTime,l=v>0?p*klemm(.16+v/1500,.16,.62):0,r=klemm(.72+v/2600,.72,1.35);
  k.kratz.g.gain.setTargetAtTime(schnell?0:l,c,.03);k.zug.g.gain.setTargetAtTime(schnell?l*1.25:0,c,.03);k.kratz.q.playbackRate.setTargetAtTime(r,c,.05);k.zug.q.playbackRate.setTargetAtTime(klemm(.8+v/6500,.8,1.5),c,.05)},
 kratzAus(){const k=this.kr;this.kr=null;if(k)try{const c=this.ac.currentTime;for(const n in k){k[n].g.gain.setTargetAtTime(0,c,.03);k[n].q.stop(c+.2)}}catch(e){}},
 /* Stück i der Aufnahme; gibt die Dauer in Sekunden zurück, 0 heißt: Es spricht niemand */
 sprich(i){const A=this.ac,b=this.buf[SPR[nr()]],p=O?O.pegel('v'):0,z=ZT[SPR[nr()]][i];this.still();if(!A||!b||!(p>0)||A.state!=='running'||document.hidden)return 0;try{const q=A.createBufferSource(),g=A.createGain(),c=A.currentTime+.02;q.buffer=b;g.gain.setValueAtTime(p,c);q.connect(g);g.connect(A.destination);q.start(c,z[0],z[1]);this.red={q,g};return z[1]}catch(e){return 0}},
 still(){const r=this.red;this.red=null;if(r)try{const c=this.ac.currentTime;r.g.gain.cancelScheduledValues(c);r.g.gain.setValueAtTime(r.g.gain.value,c);r.g.gain.linearRampToValueAtTime(0,c+.09);r.q.stop(c+.1)}catch(e){}}};
const rascheln=v=>{const o=O,t=performance.now();if(t-o.rasch<240)return;o.rasch=t;let k;do k=1+(random()*3|0);while(k===o.raschK);o.raschK=k;Ton.spiel('glatt'+k,v,.86+random()*.16)};
const spart=()=>!!(navigator.connection&&navigator.connection.saveData);
let kannGl=null;
function kann(){if(kannGl===null)try{const c=leinwand(4,4),g=c.getContext('webgl');kannGl=!!g&&g.getParameter(g.MAX_TEXTURE_SIZE)>=2048&&g.getParameter(g.MAX_TEXTURE_IMAGE_UNITS)>=8&&(g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT)||{precision:0}).precision>0;const l=g&&g.getExtension('WEBGL_lose_context');l&&l.loseContext()}catch(e){kannGl=false}return kannGl}
const sprache=l=>SPR.includes(l)?l:'en';
function vor(ac,l){if(spart()||!kann())return;BILDER.forEach(bild);Ton.an(ac,sprache(l));try{document.fonts.load('60px Meddon','a');document.fonts.load('60px "Mea Culpa"','a')}catch(e){}}
const bereit=()=>!spart()&&!O&&kann()&&BILDER.every(n=>BI[n]&&BI[n].da);

/* ---------- Oberfläche, wie in den anderen Spielszenen: oben die Aufgabe, unten, was der Erzähler sagt ---------- */
const CSS=`
:host{all:initial;position:fixed;inset:0;z-index:70;display:block}*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
.sz{--f:1;--ink:#f6eddd;--gold:#f0c25e;position:absolute;inset:0;overflow:hidden;background:#000;color:var(--ink);font:400 calc(17px*var(--f))/1.4 Inter,system-ui,sans-serif;opacity:0;transition:opacity .4s;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;-webkit-text-size-adjust:100%;touch-action:none;overscroll-behavior:none;cursor:grab}
.sz:focus{outline:none}.sz.an{opacity:1}.sz.greift{cursor:grabbing}p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}button:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
canvas{position:absolute;left:0;top:0;display:block}.schwarz{position:absolute;inset:0;pointer-events:none;background:#000}
.spalte{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;pointer-events:none}
.oben{display:flex;justify-content:center;padding:calc(8px + env(safe-area-inset-top)) 14px 20px;background:linear-gradient(#000000fa 62%,#000000d9 80%,#0000);transition:opacity .6s}.oben>div,.unten>div{width:100%;max-width:640px}
.zeile{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:44px}.stand{font:400 calc(15px*var(--f))/1.25 'Special Elite','Courier New',monospace;color:var(--gold);white-space:nowrap}
.weg{pointer-events:auto;flex:none;min-height:44px;padding:0 0 0 14px;font-weight:600;font-size:calc(15px*var(--f));color:#cbbcae;white-space:nowrap}.weg,.stand{transition:opacity .5s}
.aufgabe{font-weight:650;font-size:calc(19px*var(--f));line-height:1.32;text-wrap:balance}.aufgabe.neu{animation:auf .5s}@keyframes auf{from{color:var(--gold);transform:translateY(-3px)}}
.breit .oben>div{max-width:1180px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr) minmax(0,1fr);gap:0 18px;align-items:center}.breit .zeile{display:contents}.breit .aufgabe{order:1;text-align:center}.breit .weg{order:2;justify-self:end}
.unten{display:flex;justify-content:center;align-items:flex-end;padding:34px 16px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(#0000,#000000a8 40%,#000000ec);opacity:0;transition:opacity .5s}.unten.an{opacity:1}.inh{display:grid;align-items:end}.inh>*{grid-area:1/1}
.satz{text-align:center;font:700 calc(26px*var(--f))/1.25 'Playfair Display',Georgia,serif;text-shadow:0 1px 3px #000,0 0 14px #f0a03c55;text-wrap:balance;padding-bottom:6px;opacity:0;transition:opacity .6s}.satz.an{opacity:1}
.kreis{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;opacity:0;transition:opacity .4s}.kreis.an{opacity:1}
.kreis b{position:absolute;left:0;top:0;width:0;height:0;animation:zug 2.6s ease-in-out infinite}@keyframes zug{0%,12%{transform:none;opacity:0}20%{transform:none;opacity:1}68%{transform:translate(var(--zx),var(--zy));opacity:1}82%,100%{transform:translate(var(--zx),var(--zy));opacity:0}}
.kreis svg{position:absolute;left:-26px;top:-11px;width:64px;height:64px;filter:drop-shadow(0 3px 8px #000)}
@media(prefers-reduced-motion:reduce){.aufgabe.neu{animation:none!important}.kreis b{animation-duration:4.4s}.sz{transition-duration:.01s}}
`,HAND='<svg viewBox="0 0 64 64"><circle cx="26" cy="11" r="9" fill="none" stroke="#f0c25e" stroke-width="3"/><path d="M21 13a5 5 0 0 1 10 0v19l2-1a5 5 0 0 1 7 2 5 5 0 0 1 7 3 5 5 0 0 1 7 5v7c0 9-6 15-15 15h-4c-6 0-9-3-12-8l-9-15a4.6 4.6 0 0 1 7-6z" fill="#f6eddd" stroke="#1b1118" stroke-width="2.4" stroke-linejoin="round"/></svg>',
HTML='<div class="sz" role="dialog" aria-modal="true" tabindex="-1"><canvas></canvas><div class="spalte"><div class="oben"><div><div class="zeile"><span class="stand"></span><button class="weg" type="button"></button></div><p class="aufgabe" aria-live="polite"></p></div></div><div class="unten"><div class="inh"><p class="satz eins" aria-live="polite"></p><p class="satz zwei" aria-live="polite"></p></div></div></div><div class="kreis"><b>'+HAND+'</b></div><div class="schwarz"></div></div>';
let O=null; // die laufende Szene
const ENDE={},ruhig=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,nr=()=>max(0,SPR.indexOf(O.lang)),tx=k=>T[k][nr()];
const schlaf=ms=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein,t:setTimeout(()=>{o.wart.delete(w);ok()},ms)};o.wart.add(w)});
const bis=()=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein};o.wart.add(w);o.weiter=v=>{o.wart.delete(w);o.weiter=null;ok(v)}});
const lauf=(ms,fn,roh)=>new Promise((ok,nein)=>{const o=O;if(!o||o.zu)return nein(ENDE);const w={nein},t0=performance.now();o.wart.add(w);o.laeufe.add({t0,ms:o.ruhig?min(ms,90):ms,fn,roh,ok(){o.wart.delete(w);ok()}})});
const neben=p=>{p.catch(e=>{if(e!==ENDE)throw e})}; // läuft nebenher weiter
addEventListener('unhandledrejection',e=>{if(e.reason===ENDE)e.preventDefault()}); // Überspringen bricht auch das ab, was gerade nebenher lief
const zitter=m=>{try{if(!O.ruhig&&navigator.vibrate)navigator.vibrate(m)}catch(e){}};
function aufgabe(k){const o=O,e=o.d.aufgabe,t=k?tx(k):'';if(e.textContent===t)return;e.textContent=t;e.classList.remove('neu');void e.offsetWidth;if(t)e.classList.add('neu')}
function sage(i){const o=O;o.d.unten.classList.toggle('an',i>=0);o.d.satz.forEach((e,j)=>e.classList.toggle('an',i===j))}

/* ---------- Bühne vermessen ---------- */
const HOCH=-400,TEST=520,CARL=30; // Carls Zug steht über dem eigenen, das Testament liegt darunter
/* Reihenfolge des Schreibens: Zug, von, bis, Bild am Handy, Bild am Tablet */
const WEG=[[0,0,ZUG[0].n-1,'A','A'],[1,0,ZUG[1].n-1,'B','BC'],[2,0,ZUG[2].g[2],'B','BC'],[2,ZUG[2].g[2],ZUG[2].n-1,'C','BC'],[3,0,ZUG[3].n-1,'G','G']];
const sichtVon=i=>O.teile===1?'G':WEG[i][O.teile===2?4:3];
function rahmen(x0,x1,y0,y1,l,r,oben,unten,kmax){const o=O,k=min((o.W-l-r)/(x1-x0),(o.H-oben-unten)/(y1-y0),kmax||9);return{k,cx:(x0+x1)/2-(l-r)/2/k,cy:(y0+y1)/2,oy:(oben-unten)/2}}
function kamera(n){const o=O,W=o.W,ob=o.oh-10,un=14,eng=W<600;
 if(n==='0')return o.quer?rahmen(-420,4980,-1040,940,8,8,ob,un):rahmen(-420,2440,-1040,2790,4,4,ob,un);
 if(n==='G')return rahmen(20,1975,-60,430,eng?10:40,eng?14:90,ob,un,1.02);
 if(n==='S')return rahmen(20,1975,-440,430,eng?10:40,eng?14:90,ob,o.uh,1.02);
 if(n==='T')return rahmen(eng?-10:-120,eng?2010:2380,-430,960,eng?6:20,eng?6:20,ob,o.uh,1);
 if(n==='R0'||n==='R1'){// Nahe Fahrt an beiden Zeilen entlang; die Kopfzeile ist dann weg. Wo Platz ist, bleibt das Siegel ganz im Bild
  const frei=o.H-10-o.uh,k=min((W-20)/(eng?800:1250),frei/930,1.15),b=W/k,h=frei/k,re=o.quer?2375:1995;return{k,cx:b>re+40?(re-20)/2:n==='R0'?-20+b/2:re-b/2,cy:o.quer?445:h>=1600?409:h>=1225?1209-h/2:440,oy:(10-o.uh)/2}}
 const[x0,x1]=n==='A'?[52,748]:n==='B'?[738,1330]:n==='C'?[1296,1900]:[738,1900];return rahmen(x0,x1,-150,450,eng?14:36,eng?52:80,ob,un,1.02)}
function masse(){const o=O;if(!o)return;const d=o.d,s=d.sz,W=o.W=s.clientWidth||innerWidth,H=o.H=s.clientHeight||innerHeight;let f=(o.gross?1.16:1)*(W>=1000&&H>=640?min(1.5,H/690):W>=600&&H>=800?1.2:1);s.classList.toggle('breit',W>=900&&H<820||W>=640&&H<520);
 const a=d.aufgabe.textContent;
 for(let i=0;i<14;i++,f*=.95){s.style.setProperty('--f',f);d.aufgabe.style.minHeight='';let h=0;for(const t of['leg','nach','schwung'].map(tx)){d.aufgabe.textContent=t;h=max(h,d.aufgabe.offsetHeight)}d.aufgabe.style.minHeight=h+'px';o.oh=d.oben.offsetHeight;o.uh=d.inh.offsetHeight+22;if(o.oh+o.uh+min(300,H*.5)<=H)break}
 d.aufgabe.textContent=a;
 o.quer=W/(H-o.oh)>1.25;o.teile=(W-130)/1955>=.5?1:(W-110)/1162>=.5?2:3;
 // Wo das leere Blatt und der Füller am Anfang liegen
 const R=o.quer?[2620,130]:[60,1700];if(!o.blattDa){o.bx=R[0];o.by=R[1]}o.rx=R[0];o.ry=R[1];o.ruhe0=o.quer?[1250,830,4]:[640,2570,-5];if(o.phase<1&&!o.blattDa){[o.nib[0],o.nib[1],o.wi]=o.ruhe0}
 if(o.sicht)o.K=kamera(o.sicht);
 const p=o.dpr=min(2,devicePixelRatio||1)*o.fein;o.ca.width=round(W*p);o.ca.height=round(H*p);o.ca.style.cssText=`width:${W}px;height:${H}px`}
const zwischen=(a,b,t)=>{const k=a.k*(b.k/a.k)**t,q=abs(b.k-a.k)<1e-6?t:(1/a.k-1/k)/(1/a.k-1/b.k);return{k,cx:misch(a.cx,b.cx,q),cy:misch(a.cy,b.cy,q),oy:misch(a.oy,b.oy,t)}};
const schirm=(x,y)=>{const o=O,K=o.K;return[(x-K.cx)*K.k+o.W/2,(y-K.cy)*K.k+o.H/2+K.oy]},welt=(sx,sy)=>{const o=O,K=o.K;return[(sx-o.W/2)/K.k+K.cx,(sy-o.H/2-K.oy)/K.k+K.cy]};
const fahre=(n,ms,roh)=>{const o=O,a={...o.K};o.sicht=n;o.fahrt=true;return lauf(ms,t=>{o.K=zwischen(a,kamera(n),t)},roh).then(()=>{o.fahrt=false})};

/* ---------- Greifen, tippen, Tasten ---------- */
const spielt=()=>O.phase===1||O.phase===2&&O.frei||O.phase===3;
function tat(ich){const o=O;o.ruhe=performance.now();o.wink=false;o.d.kreis.classList.remove('an');if(ich)o.eigen=true}
function runter(e){const o=O;if(!o||o.zu||e.target.closest&&e.target.closest('button')||e.button||o.f)return;if(!spielt()&&!(o.phase===2))return;e.preventDefault();o.f={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,weg:0,los:false,tx:o.nib[0],ty:o.nib[1],bx:o.bx,by:o.by,ph:o.phase,t:performance.now()};if(o.auto){if(o.phase===2)o.ziel=max(o.ziel,o.s);o.auto=null}o.d.sz.classList.add('greift');try{o.d.sz.setPointerCapture(e.pointerId)}catch(q){}}
function zieht(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():0;for(const q of l&&l.length?l:[e])bewege(q.clientX,q.clientY)}
function bewege(cx,cy){const o=O,f=o.f,dx=cx-f.x,dy=cy-f.y,w=hypot(dx,dy);if(!w)return;f.x=cx;f.y=cy;f.weg+=w;if(!f.los){if(hypot(cx-f.x0,cy-f.y0)<6)return;f.los=true}
 if(f.ph!==o.phase||!spielt())return;tat(true);
 if(o.phase===1){o.bx+=dx/o.K.k;o.by+=dy/o.K.k;o.blattV=min(1,o.blattV+w/120);if(w>1.2)rascheln(klemm(.25+w*.03,.3,.8));if(hypot(o.bx,o.by)<330&&o.weiter)o.weiter()}
 else if(o.phase===2)folge(f,dx/o.K.k,dy/o.K.k);
 else if(f.weg>46&&o.weiter)o.weiter()}
function hoch(e){const o=O,f=o&&o.f;if(!f||e.pointerId!==f.id)return;o.f=null;o.d.sz.classList.remove('greift');if(!spielt()||f.ph!==o.phase)return;if(!f.los&&e.type==='pointerup'&&performance.now()-f.t<600){tat(true);vormachen()}else tat()}
/* Ohne Ziehen: antippen oder eine Taste genügt, dann macht die Hand das nächste Stück von selbst */
function vormachen(){const o=O,t=performance.now();if(o.auto)return;if(o.phase===1)o.auto={art:1,t0:t,ms:1100,x:o.bx,y:o.by};else if(o.phase===2&&o.frei){const z=ZUG[WEG[o.stueck][0]],b=WEG[o.stueck][2];o.auto={art:2,bis:min(b,z.g.find(g=>g>o.s+4)||b)}}else if(o.phase===3&&o.weiter)o.weiter()}
function tasten(e){const o=O;if(!o)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(e.type==='keydown')schluss('weg');return}
 const p=e.composedPath&&e.composedPath()[0];if(!['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)||p===o.d.weg&&(e.key==='Enter'||e.key===' '))return;e.preventDefault();e.stopPropagation();if(e.type!=='keydown'||e.repeat||!spielt())return;tat(true);vormachen()}
/* Der Füller hängt am Finger wie an einer kurzen Leine: Er läuft auf dem Weg der Buchstaben, so weit, wie der Finger ihm voraus ist */
function folge(f,dx,dy){const o=O,[zi,,b]=WEG[o.stueck],z=ZUG[zi],P=z.P;f.tx+=dx;f.ty+=dy;const L=max(150,95/o.K.k),ex=f.tx-o.nib[0],ey=f.ty-o.nib[1],e=hypot(ex,ey);if(e>L){f.tx=o.nib[0]+ex/e*L;f.ty=o.nib[1]+ey/e*L}
 const von=max(o.s,0)|0,ende=min(b,ceil(max(o.s,o.ziel)+(zi===3?46:24)));let best=von,bd=1e9;for(let i=von;i<=ende;i++){const d=hypot(P[i*3]-f.tx,P[i*3+1]-f.ty)+(i-von)*.35;if(d<bd){bd=d;best=i}}
 if(b-best<9)best=b;if(best>o.ziel)o.ziel=best;else o.ziel=min(b,o.ziel+hypot(dx,dy)/6*.30); // wer nicht genau trifft, kommt trotzdem voran
 ort(z,o.s,Q5);o.abw=klemm((f.tx-Q5[0])*-Q5[4]+(f.ty-Q5[1])*Q5[3],-60,60)}
const Q5=[0,0,0,0,0];

/* ---------- Jeder Augenblick ---------- */
function schritt(t){const o=O;if(!o||o.zu)return;requestAnimationFrame(schritt);const roh=t-(o.alt||t),s=min(.12,roh/1000),jetzt=performance.now();o.alt=t;
 // Schwache Geräte: Kommt das Bild nicht nach, wird gröber gemalt, statt zu ruckeln
 if(o.fein>.5&&roh<400&&roh>0){o.takt+=roh;if(++o.taktn>=20){if(o.takt/o.taktn>28){o.fein=o.fein>.8?.7:.5;const K=o.K;masse();if(o.fahrt)o.K=K}o.takt=o.taktn=0}}
 for(const l of[...o.laeufe]){const p=klemm((t-l.t0)/l.ms,0,1);l.fn(l.roh?p:p>=1?1:weich(p));if(p>=1){o.laeufe.delete(l);l.ok()}}
 vorgang(s,jetzt);if(spielt())hilfe(jetzt);male(s,jetzt)}
function vorgang(s,jetzt){const o=O,a=o.auto;
 if(o.phase===1){if(a){const p=weich(klemm((jetzt-a.t0)/a.ms,0,1));o.bx=a.x*(1-p);o.by=a.y*(1-p);o.blattV=1;rascheln(.6);if(p>.86&&o.weiter)o.weiter()}else if(!o.f)o.blattV*=exp(-s/.12)}
 if(o.phase===2&&o.schreibt)schreibe(s,jetzt)}
/* Ein Augenblick Schreiben: Tempo aus dem Vorsprung des Fingers, dann in kleinen Schritten mit Zittern über das Papier */
function schreibe(s,jetzt){const o=O,[zi,,b]=WEG[o.stueck],z=ZUG[zi],q=o.stift;let v=0;
 if(o.frei){if(o.auto){v=zi===3?760:560;if(o.s>=o.auto.bis-.02){o.auto=null;o.ruhe=jetzt;v=0}}else if(o.f&&o.f.los)v=min(zi===3?1500:880,(o.ziel-o.s)*6/.075)}
 o.v+=(v-o.v)*(1-exp(-s/.045));if(v===0&&o.v<14)o.v=0;const druck=o.f&&o.frei||o.auto?1:0;o.hz+=((druck||o.v>0?0:.24)-o.hz)*(1-exp(-s/.06));
 if(druck&&!o.auf&&o.hz<.1){o.auf=true;Ton.spiel('tupf',.5,.9+random()*.2);zitter(5)}if(!druck&&o.hz>.15)o.auf=false;
 const S=min(b,o.auto?o.auto.bis:max(o.ziel,o.s)),neu=min(S,o.s+o.v*s/6);o.abwS+=(7*Math.tanh(o.abw/34)-o.abwS)*(1-exp(-s/.14));
 if(neu>o.s+1e-4){const m=ceil((neu-o.s)/.34),h=(neu-o.s)/m,st=q.L;const ruhe=1-.35*stufe(700,1400,o.v);for(let i=0;i<m;i++){o.s+=h;q.u+=h*6;ort(z,o.s,Q5);const d=zittern(q.u,2)*ruhe+ziehen(q.u,2)*.8+o.abwS;st.push([Q5[0]-Q5[4]*d,Q5[1]+Q5[3]*d,3.7+Q5[2]*.42+1.1*welle(q.u/19)+1.4*(1-stufe(60,420,o.v))])}
  tinteLegen(st.slice(-m-2));if(st.length>6)st.splice(0,st.length-3);const e=st[st.length-1];o.nib[0]=e[0];o.nib[1]=e[1];q.steht=0;o.vib+=(neu-o.s+m*h)*6;if(o.vib>70){o.vib=0;zitter(3)}}
 else if(o.frei&&o.f&&o.f.los&&o.auf&&q.L.length){q.steht+=s;if(q.steht>.22&&q.steht<1.5&&!o.ruhig){const e=q.L[q.L.length-1],r=min(e[2]/2+4.2,e[2]*.4+q.steht*7);tinteLegen([[e[0]+.6*sin(q.steht*40),e[1]+.6*cos(q.steht*33),r*2]])}} // wer zögert, macht einen Klecks
 Ton.kratz(o.auf&&o.v>20?o.v:0);if(o.s>=b-.02&&o.weiter)o.weiter()}
/* Tinte auf das Blatt: in die Leinwand malen und nur diesen Fleck ins Bild nachreichen */
function tinteLegen(Q){const o=O,c=o.tc;strang(c,Q);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const p of Q){const r=p[2]/2+2;x0=min(x0,p[0]-r);y0=min(y0,p[1]-r);x1=max(x1,p[0]+r);y1=max(y1,p[1]+r)}
 x0=klemm(Math.floor(x0+40),0,2047);y0=klemm(Math.floor(y0+560),0,1023);x1=klemm(ceil(x1+40),1,2048);y1=klemm(ceil(y1+560),1,1024);if(x1>x0&&y1>y0)o.m.nach(c.getImageData(x0,y0,x1-x0,y1-y0),x0,y0);
 const e=Q[Q.length-1],n=o.nass,j=performance.now();if(!n.length||j-n[n.length-1].t>150||hypot(n[n.length-1].x-e[0],n[n.length-1].y-e[1])>60){n.push({x:e[0],y:e[1],t:j});if(n.length>8)n.shift()}else Object.assign(n[n.length-1],{x:e[0],y:e[1]})}
/* Die Feder springt zum Anfang des nächsten Zuges */
async function setzAn(zi,s,dy,ms){const o=O,z=ZUG[zi],a=[...o.nib];ort(z,s,Q5);const x=Q5[0],y=Q5[1]+dy,w=o.wi;o.auf=false;const h0=o.hz;await lauf(ms,t=>{o.nib[0]=misch(a[0],x,t);o.nib[1]=misch(a[1],y,t);o.hz=misch(h0,.24,t)+.9*sin(PI*t)*klemm(ms/900,.25,1);o.wi=misch(w,o.WI,t)})}
function hilfe(jetzt){const o=O,still=!o.f&&!o.auto,w=jetzt-o.ruhe;if(!still){o.d.kreis.classList.remove('an');o.wink=false;return}
 const an=w>(o.phase===2&&o.s>30?2600:700);if(an&&!o.wink)zeige();o.wink=an;o.d.kreis.classList.toggle('an',an);if(w>(!o.vor?7000:o.phase===2?o.vor===2?1500:5200:o.vor===o.phase?2600:5200)){o.vor=o.phase;tat();vormachen()}}
/* Die Zeigehand: schiebt das Blatt, führt den Füller am Schaft, zieht quer über die Zeile. Nie über Schrift */
function zeige(){const o=O,k=o.d.kreis.style;let x,y,zx,zy;
 if(o.phase===1){[x,y]=schirm(1000+o.bx,(o.quer?-150:150)+o.by);const l=hypot(o.bx,o.by),w=min(170,l*o.K.k*.6);zx=-o.bx/l*w;zy=-o.by/l*w}
 else if(o.phase===2){const[zi,,b]=WEG[o.stueck],z=ZUG[zi],e=min(b,o.s+(zi===3?90:26));[x,y]=schirm(o.nib[0],o.nib[1]);ort(z,e,Q5);const[u,v]=schirm(Q5[0],Q5[1]);zx=u-x;zy=v-y;x+=58;y+=74}
 else{[x,y]=schirm(480,HOCH+30);zx=min(o.W*.55,1250*o.K.k);zy=4} // dort ist das Papier noch leer
 const b=o.d.kreis.firstChild;b.style.animation='none';void b.offsetWidth;b.style.animation='';o.winkT=jetztMs();k.transform=`translate(${klemm(x,26,o.W-46)}px,${klemm(y,o.oh,o.H-60)}px)`;k.setProperty('--zx',zx+'px');k.setProperty('--zy',zy+'px')}
const jetztMs=()=>performance.now();
/* Der Lichtschein läuft im Takt der Zeigehand ein Stück des Weges voraus */
function schein(jetzt){const o=O,p=((jetzt-o.winkT)/(o.ruhig?4400:2600))%1,z=o.wink&&o.phase===2?stufe(.06,.2,p)*(1-stufe(.68,.84,p)):0;o.winkS+=(z-o.winkS)*.22;if(o.wink&&o.phase===2){const[zi,,b]=WEG[o.stueck];ort(ZUG[zi],min(b,o.s+(zi===3?90:26)*weich(klemm((p-.2)/.48,0,1))),Q5);o.winkP=[Q5[0],Q5[1]]}return[...o.winkP,zeichenR(),o.winkS]}
const zeichenR=()=>max(60,34/O.K.k);
const NASS=new Float32Array(24); // Glanz der frischen Tinte
function male(s,jetzt){const o=O,K=o.K,t=jetzt/1000,fl=o.ruhig?1:1+.014*sin(t*2.3)+.009*sin(t*5.7+1);
 for(let i=0;i<8;i++){const n=o.nass[i];NASS[i*3]=n?n.x:0;NASS[i*3+1]=n?n.y:0;NASS[i*3+2]=n?1-stufe(500,2300,jetzt-n.t):0}
 const v=[],FL=o.W<600?1.66:1.95,h=o.hz+(o.phase===2&&o.hz>.02&&!o.ruhig?.05*sin(t*2.1):0);
 if(o.pen>0){// Schatten der Hand, Schatten des Füllers, Füller. Die Lampe steht rechts oben, die Schatten fallen nach links unten
  const n=o.nib,w=(o.wi+(o.ruhig?0:1.1*sin(t*1.3)*min(1,o.schreibt)))*PI/180,ecke=(x0,y0,x1,y1,a,m,ox,oy,q)=>[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].map(([x,y])=>{y*=q||1;return[n[0]+ox+(x*cos(a)-y*sin(a))*m,n[1]+oy+(x*sin(a)+y*cos(a))*m]});
  if(o.hand>.01)v.push({t:7,s:o.hand*.74,u:[0,142/512,370/512,1],e:ecke(-39.57,-26.2,330.43,343.8,w-CARL*PI/180,6.01,-6-150*h,9+190*h)});
  const a=w+(o.liegt?(1-o.liegt)*.33:misch(.33,(78-CARL)*PI/180,o.hand)),k=900/512;v.push({t:7,s:o.pen*(misch(.62,.74,o.hand)-.16*min(1,h)),u:[0,0,1,142/512],e:ecke(-68.5,-109.4,900-68.5,248-109.4,a,FL,-6-150*h-o.liegt*22,9+190*h+o.liegt*30,.94)});
  v.push({t:6,u:[0,0,1,1],e:ecke(-8.5,-49.4,771.5,78.6,w,FL*(1+h*.035),24*h,-60*h)})}
 o.m.zeichne({dpr:o.dpr,K,li:[misch(.60,.52,o.hand),misch(.40,.55,o.hand),1.02*o.weit,o.hell*fl],B:[o.bx,o.by,.05+.55*o.blattV,o.bw],C:[o.cx,o.cy,.03,-.013],D:[o.dx,o.dy,.04+.2*o.testV,.006],wo:schein(jetzt),wq:o.wq,sg:o.quer?[2046,40]:[1500,392],nass:NASS,vier:v})}
const dunkel=(v,ms)=>{const a=O.dunkel;return lauf(ms,t=>{O.dunkel=misch(a,v,t);O.d.schwarz.style.opacity=O.dunkel})};

/* ---------- Der Ablauf ---------- */
const teil=n=>{const o=O;o.phase=n;o.auto=null;o.wink=false;o.d.kreis.classList.remove('an');o.ruhe=performance.now()};
async function ablauf(){const o=O;
 await schlaf(200);aufgabe('leg');await dunkel(0,900);teil(1);await bis();
 // Das leere Blatt liegt auf dem Brief, Carls Unterschrift scheint durch
 teil(0);o.blattDa=true;const bx=o.bx,by=o.by;rascheln(.7);zitter(10);neben(lauf(420,t=>{o.bx=bx*(1-t);o.by=by*(1-t);o.blattV=(1-t)*.6}));await schlaf(260);
 aufgabe('nach');neben(lauf(900,t=>{o.liegt=1-t}));o.stueck=0;neben(setzAn(0,0,0,1150));await fahre(sichtVon(0),1150);
 // Nachziehen, Buchstabe für Buchstabe
 teil(2);o.schreibt=1;for(let i=0;i<WEG.length;i++){const[zi,a]=WEG[i];o.frei=false;o.stueck=i;o.auto=null;const n=sichtVon(i),fahrt=o.sicht!==n,neu=!i||WEG[i-1][0]!==zi;if(i){o.v=0;Ton.kratz(0);if(neu){o.schreibt=0;o.stift.L=[];await Promise.all([fahrt?fahre(n,820):0,setzAn(zi,a,0,fahrt?820:330)]);o.schreibt=1}else if(fahrt)await fahre(n,820)}
  o.s=a;o.ziel=a;o.abw=0;if(neu)o.abwS=0;if(o.f){o.f.tx=o.nib[0];o.f.ty=o.nib[1];o.f.ph=2}o.frei=true;o.ruhe=performance.now();await bis()}
 o.frei=false;o.schreibt=0;Ton.kratz(0);teil(0);aufgabe();zitter(12);
 // Der Brief gleitet weg. Die eigene Schrift steht allein da, und jetzt sieht man das Zittern
 neben(lauf(500,t=>{o.hz=misch(o.hz,.5,t)}));await schlaf(420);rascheln(.7);neben(lauf(1000,t=>{o.cx=-260*t;o.cy=-2900*t*t}));await schlaf(1150);o.cy=-6000;
 // Carl: ein einziger Schwung
 aufgabe('schwung');await Promise.all([fahre('S',900),setzAn(0,0,HOCH,900)]);teil(3);o.ruhe-=300;await bis();
 teil(4);aufgabe();const t0=performance.now();sage(0);const d=Ton.sprich(0)*1000||2300;const wi=o.wi;neben(lauf(620,t=>{o.hell=misch(1,1.12,t);o.weit=misch(1,.76,t);o.hand=t;o.wi=misch(wi,CARL,t)}));await schlaf(o.ruhig?140:700);await schwung();
 neben(lauf(900,t=>{o.hell=misch(1.12,1,t);o.weit=misch(.76,1,t);o.hand=1-t}));{const a=[...o.nib];neben(lauf(1100,t=>{o.hz=t*1.1;o.nib[0]=a[0]+2300*t*t;o.nib[1]=a[1]+2600*t*t;o.pen=1-stufe(.7,1,t)}))}
 const rest=d+500-(performance.now()-t0);await schlaf(max(700,rest));sage(-1);
 // Das Testament kommt unter das Blatt: dieselbe Hand, die nachgezogen hat
 rascheln(.8);neben(fahre('T',1300));await lauf(1300,t=>{o.dy=misch(TEST+2700,TEST,t);o.testV=1-t});zitter(8);await schlaf(500);
 o.d.oben.style.opacity=0;o.d.weg.style.pointerEvents='none';
 await fahre('R0',1100);sage(1);const l=Ton.sprich(1)*1000||2600,ritt=max(l+1300,o.ruhig?1500:4300);neben(lauf(500,t=>{o.wq[3]=o.wr=t}));neben(fahre('R1',ritt));
 await lauf(ritt,t=>{const x=misch(180,1800,t);o.wq=[x,TEST+215,190,o.wr*.9];o.winkP=[x,215];o.winkS=o.wr*.9;o.ritt=true});o.ritt=false;neben(lauf(600,t=>{o.wq[3]=.9*(1-t)}));
 await fahre('T',1200);await schlaf(o.ruhig?2600:1500);await dunkel(1,800);await schlaf(200);return o.eigen?'gut':'gezeigt'}
/* Carls Zug: in einem Schwung, nur der Schatten einer Hand ist zu sehen */
async function schwung(){const o=O;let von=performance.now();
 for(let zi=0;zi<4;zi++){const z=ZUG[zi];if(zi){Ton.kratz(0);await setzAn(zi,0,HOCH,zi===3?40:120)}o.hz=0;const zeit=[0];for(let i=1;i<z.n;i++){const P=z.P,a=i*3,j=min(z.n-1,i+3)*3,k=max(0,i-3)*3,u=atan2(P[a+1]-P[k+1],P[a]-P[k]),w=atan2(P[j+1]-P[a+1],P[j]-P[a]);let c=abs(u-w);if(c>PI)c=2*PI-c;zeit.push(zeit[i-1]+6/(5600/(1+c*2.1)))}
  const T0=zeit[z.n-1]*(o.ruhig?.4:1.18);let i=0,s=0;const L=[],t0=performance.now();Ton.kratz(2600,true);
  await new Promise((ok,nein)=>{const w={nein};o.wart.add(w);const tick=()=>{if(o.zu)return;const t=min(1,(performance.now()-t0)/1000/T0)*zeit[z.n-1];while(i<z.n-2&&zeit[i+1]<t)i++;const e=t>=zeit[z.n-1]?z.n-1:i+(t-zeit[i])/(zeit[i+1]-zeit[i]);const m=ceil((e-s)/.5);const n=L.length;for(let q=1;q<=m;q++){ort(z,s+(e-s)*q/m,Q5);L.push([Q5[0]+9*sin(Q5[0]/330+.6)-4,Q5[1]+7*sin(Q5[0]/420+1.2)+HOCH-3,Q5[2]*1.02])}s=e;if(m>0){tinteLegen(L.slice(max(0,n-2)));const p=L[L.length-1];o.nib[0]=p[0];o.nib[1]=p[1];o.wi+=(CARL+klemm((p[1]-HOCH-200)*.03,-6,6)-o.wi)*.4}if(e>=z.n-1){o.wart.delete(w);ok()}else requestAnimationFrame(tick)};tick()})}
 Ton.kratz(0);zitter(16)}

function weg(){if(document.hidden&&O){O.f=null;O.d.sz.classList.remove('greift');O.ruhe=performance.now();Ton.still();Ton.kratzAus()}}
function aufraeumen(o){removeEventListener('resize',masse);document.removeEventListener('visibilitychange',weg);const m=o.m;setTimeout(()=>{try{m&&m.weg()}catch(e){}},600)}
function schluss(r){const o=O;if(!o||o.zu)return;o.zu=true;for(const w of[...o.wart]){clearTimeout(w.t);w.nein(ENDE)}Ton.still();Ton.kratzAus();aufraeumen(o);try{navigator.vibrate&&navigator.vibrate(0)}catch(e){}
 const s=o.d.sz,voll=r==='gut'||r==='gezeigt';o.d.schwarz.style.transition=voll?'none':'opacity .25s';o.d.schwarz.style.opacity=1;for(const e of[o.d.spalte,o.d.kreis])e.style.opacity=0;
 // Erst schwarz, dann bekommt das Spiel das Wort, dann gibt die Bühne den Blick frei. Wer schnell weitertippt, trifft so nichts darunter.
 setTimeout(()=>{O=null;o.fertig(r);requestAnimationFrame(()=>requestAnimationFrame(()=>s.classList.remove('an')));setTimeout(()=>{o.host.remove();if(!O){removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true)}},520)},voll?0:260)}
/* Alles, was schon geschrieben auf dem Tisch liegt, in ein Bild: Carls Brief und das Testament */
function schriften(o){const c=leinwand(2048,1024),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,1024);g.fillStyle='#fff';g.textBaseline='alphabetic';
 const zeilen=(t,b,font,gr)=>{g.font=gr+'px '+font;const w=String(t).split(' '),r=[];let z='';for(const x of w){const n=z?z+' '+x:x;if(g.measureText(n).width>b&&z){r.push(z);z=x}else z=n}r.push(z);return r};
 const text=(L,x0,x1,y0,y1,font,gr,neig)=>{let s=gr,Z;for(;;){Z=L.map((t,i)=>zeilen(t,x1-x0,font,s));const n=Z.reduce((a,b)=>a+b.length,0);if(y0+n*s*1.62<=y1||s<40)break;s*=.93}g.font=s+'px '+font;let y=y0+s;for(const[i,z]of Z.entries())for(const t of z){g.save();g.translate(i?x0:x1-g.measureText(t).width-60,y);g.rotate(neig);g.fillText(t,0,0);g.restore();y+=s*1.62}};
 // Testament: Namenszug eins zu eins, der Text darüber halb so groß
 g.save();g.beginPath();g.rect(0,0,2048,512);g.clip();g.translate(40,70);namenszug(g,'test');g.restore();
 g.save();g.beginPath();g.rect(0,512,1024,512);g.clip();g.scale(.5,.5);g.translate(40,1024+1094);text(o.test,80,1880,-1000,-130,'"Mea Culpa",cursive',176,-.012);g.restore();
 g.save();g.beginPath();g.rect(1024,512,1024,512);g.clip();g.scale(.5,.5);g.translate(2048+40,1024+620);namenszug(g,'carl');text(o.brief,70,1930,-590,-20,'Meddon,cursive',122,-.008);g.restore();return c}
function spiele(opt){if(O)return Promise.resolve('fehler');return new Promise(fertig=>{
 const host=document.createElement('div');host.id='tf-zug';const s=host.attachShadow({mode:'open'});s.innerHTML='<style>'+CSS+'</style>'+HTML;const q=c=>s.querySelector(c);
 const o=O={...opt,lang:sprache(opt.lang),host,fertig,brief:opt.brief||[],test:opt.testament||[],d:{sz:q('.sz'),schwarz:q('.schwarz'),spalte:q('.spalte'),oben:q('.oben'),unten:q('.unten'),inh:q('.inh'),stand:q('.stand'),weg:q('.weg'),aufgabe:q('.aufgabe'),satz:[q('.eins'),q('.zwei')],kreis:q('.kreis')},ca:q('canvas'),
  zu:false,wart:new Set(),laeufe:new Set(),phase:0,sicht:'0',fahrt:false,fein:1,takt:0,taktn:0,dunkel:1,f:null,auto:null,eigen:false,ruhe:performance.now(),ruhig:ruhig(),rasch:0,raschK:0,vor:0,wink:false,winkT:0,winkS:0,winkP:[0,0],
  bx:0,by:0,bw:.004,blattV:0,blattDa:false,cx:0,cy:0,dx:20,dy:5200,testV:1,wq:[0,0,100,0],wr:0,nib:[0,0],hz:0,wi:0,WI:50,liegt:1,pen:1,hand:0,hell:1,weit:1,
  stueck:0,s:0,ziel:0,v:0,abw:0,abwS:0,frei:false,schreibt:0,auf:false,vib:0,stift:{L:[],u:0,steht:0},nass:[]};
 const satz=String(opt.text||'').match(/[^.!?。]+[.!?]+/g)||[];o.saetze=[satz[0]||'',satz.slice(1).join('')].map(t=>t.trim());
 o.pegel=k=>{try{const t=opt.ton?opt.ton():0;return typeof t==='number'?t:t&&t[k]||0}catch(e){return 0}};
 try{if(!o.saetze[1])throw new Error('Szene: Text fehlt');o.m=maler(o.ca);if(!o.m)throw new Error('Szene: kein WebGL');
  o.m.bilder({holz:BI['holz.webp'],papier:BI['papier.webp'],siegel:BI['siegel.webp'],fueller:BI['fueller.webp'],schatten:BI['schatten.webp']});o.m.schrift(schriften(o));
  const c=leinwand(2048,1024);o.tc=c.getContext('2d',{willReadFrequently:true});o.tc.fillStyle='#000';o.tc.fillRect(0,0,2048,1024);o.tc.fillStyle='#fff';o.m.tinte(c);o.tc.translate(40,560);
  o.d.stand.textContent=opt.uhr||'';o.d.weg.textContent=tx('weg');o.d.satz.forEach((e,i)=>{e.textContent=o.saetze[i]});o.d.sz.setAttribute('aria-label',opt.titel||o.d.stand.textContent);
  document.body.append(host);addEventListener('keydown',tasten,true);addEventListener('keyup',tasten,true);addEventListener('resize',masse);document.addEventListener('visibilitychange',weg);host.addEventListener('wheel',e=>{if(e.cancelable)e.preventDefault()},{passive:false});o.ca.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!o.zu)schluss('fehler')});
  const z=o.d.sz;z.addEventListener('pointerdown',runter);z.addEventListener('pointermove',zieht);z.addEventListener('pointerup',hoch);z.addEventListener('pointercancel',hoch);z.addEventListener('contextmenu',e=>e.preventDefault());z.addEventListener('click',e=>e.stopPropagation());z.addEventListener('dragstart',e=>e.preventDefault());o.d.weg.addEventListener('click',()=>schluss('weg'));
  masse();male(0,performance.now());try{z.focus({preventScroll:true})}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!o.zu)z.classList.add('an')}));requestAnimationFrame(schritt);Ton.an(opt.ac,o.lang);
  ablauf().then(r=>schluss(r)).catch(e=>{if(e!==ENDE){console.error(e);schluss('fehler')}})
 }catch(e){console.error(e);O=null;aufraeumen(o);host.remove();removeEventListener('keydown',tasten,true);removeEventListener('keyup',tasten,true);fertig('fehler')}})}
/* Ein Namenszug für das Rätselblatt, aus denselben Daten: 'carl' oder 'test' */
function schrift(c,art,farbe){const w=c.clientWidth||300,p=min(3,devicePixelRatio||1),k=w/1960;c.width=round(w*p);c.height=round(w*p*.19);const g=c.getContext('2d');g.scale(k*p,k*p);g.translate(-14,-22);g.fillStyle=farbe||'#2b1d3a';namenszug(g,art)}
window.tfZug={vor,bereit,geht:()=>!spart()&&kann(),spiele,schrift,laeuft:()=>!!O,stopp:()=>schluss('weg'),__:{o:()=>O,BI,Ton,T,ZUG,WEG,male,masse,kamera,schirm,welt,vormachen,schriften,schreibe,tinteLegen}};
})();
