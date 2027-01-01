var dc=0,Ho=1,pc=2;var tr=1,mc=2,bs=3,Ii=0,dn=1,Rn=2,Hi=0,ws=1,Wo=2,Xo=3,qo=4,ma=5;var mi=100,gc=101,xc=102,vc=103,_c=104,yc=200,ga=201,Mc=202,xa=203,Yo=204,Zo=205,Sc=206,bc=207,wc=208,Ac=209,Ec=210,Tc=211,Cc=212,Rc=213,Pc=214,zr=0,Br=1,kr=2,us=3,Vr=4,Gr=5,Hr=6,Wr=7,Jo=0,Ic=1,Lc=2,ei=0,$o=1,Ko=2,jo=3,Qo=4,el=5,tl=6,nl=7;var il=300,Wi=301,As=302,va=303,_a=304,fs=1e3,Kn=1001,Xr=1002,Kt=1003,Nc=1004;var nr=1005;var un=1006,ya=1007;var Pn=1008;var bn=1009,sl=1010,rl=1011,Es=1012,Ma=1013,Gn=1014,Hn=1015,Wn=1016,Sa=1017,ba=1018,Xi=1020,al=35902,ol=35899,ll=1021,cl=1022,Xn=1023,di=1026,gi=1027,hl=1028,wa=1029,Li=1030,Aa=1031;var Ea=1033,ir=33776,sr=33777,rr=33778,ar=33779,Ta=35840,Ca=35841,Ra=35842,Pa=35843,Ia=36196,La=37492,Na=37496,Da=37488,Ua=37489,or=37490,Fa=37491,Oa=37808,za=37809,Ba=37810,ka=37811,Va=37812,Ga=37813,Ha=37814,Wa=37815,Xa=37816,qa=37817,Ya=37818,Za=37819,Ja=37820,$a=37821,Ka=36492,ja=36494,Qa=36495,eo=36283,to=36284,lr=36285,no=36286;var Os=2300,qr=2301,Fr=2302,Uo=2303,Fo=2400,Oo=2401,zo=2402;var Dc=3200;var ul=0,Uc=1,qn="",_n="srgb",Bi="srgb-linear",zs="linear",Nt="srgb";var Or=7680;var Fc=519,Oc=512,zc=513,Bc=514,fl=515,kc=516,Vc=517,dl=518,pl=519,Gc=35044;var ml="300 es",An=2e3,Bs=2001;function Uh(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Fh(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ks(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Hc(){let i=ks("canvas");return i.style.display="block",i}var kl={},ds=null;function gl(...i){let e="THREE."+i.shift();ds?ds("log",e,...i):console.log(e,...i)}function Wc(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ht(...i){i=Wc(i);let e="THREE."+i.shift();if(ds)ds("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function ut(...i){i=Wc(i);let e="THREE."+i.shift();if(ds)ds("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Fs(...i){let e=i.join(" ");e in kl||(kl[e]=!0,ht(...i))}function Xc(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var qc={[zr]:zr,[kr]:Hr,[Vr]:Vr,[us]:Gr,[Br]:Br,[Hr]:kr,[Wr]:Wr,[Gr]:us},jn=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,e);e.target=null}}},an=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var ho=Math.PI/180,Yr=180/Math.PI;function cr(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(an[i&255]+an[i>>8&255]+an[i>>16&255]+an[i>>24&255]+"-"+an[e&255]+an[e>>8&255]+"-"+an[e>>16&15|64]+an[e>>24&255]+"-"+an[t&63|128]+an[t>>8&255]+"-"+an[t>>16&255]+an[t>>24&255]+an[n&255]+an[n>>8&255]+an[n>>16&255]+an[n>>24&255]).toLowerCase()}function bt(i,e,t){return Math.max(e,Math.min(t,i))}function Oh(i,e){return(i%e+e)%e}function uo(i,e,t){return(1-t)*i+t*e}function Yc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function xl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function zh(i,e){if(e.constructor===Float32Array)return i;let t=xl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function Bh(i,e){if(e.constructor===Float32Array)return i;let t=xl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var bl=class bl{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(bt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,a=this.y-e.y;return this.x=r*n-a*s+e.x,this.y=r*s+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};bl.prototype.isVector2=!0;var St=bl,Qn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,a,o){let c=n[s+0],l=n[s+1],f=n[s+2],m=n[s+3],u=r[a+0],h=r[a+1],_=r[a+2],E=r[a+3];if(m!==E||c!==u||l!==h||f!==_){let p=c*u+l*h+f*_+m*E;p<0&&(u=-u,h=-h,_=-_,E=-E,p=-p);let g=1-o;if(p<.9995){let T=Math.acos(p),D=Math.sin(T);g=Math.sin(g*T)/D,o=Math.sin(o*T)/D,c=c*g+u*o,l=l*g+h*o,f=f*g+_*o,m=m*g+E*o}else{c=c*g+u*o,l=l*g+h*o,f=f*g+_*o,m=m*g+E*o;let T=1/Math.sqrt(c*c+l*l+f*f+m*m);c*=T,l*=T,f*=T,m*=T}}e[t]=c,e[t+1]=l,e[t+2]=f,e[t+3]=m}static multiplyQuaternionsFlat(e,t,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],f=n[s+3],m=r[a],u=r[a+1],h=r[a+2],_=r[a+3];return e[t]=o*_+f*m+c*h-l*u,e[t+1]=c*_+f*u+l*m-o*h,e[t+2]=l*_+f*h+o*u-c*m,e[t+3]=f*_-o*m-c*u-l*h,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,a=e._order,o=Math.cos,c=Math.sin,l=o(n/2),f=o(s/2),m=o(r/2),u=c(n/2),h=c(s/2),_=c(r/2);switch(a){case"XYZ":this._x=u*f*m+l*h*_,this._y=l*h*m-u*f*_,this._z=l*f*_+u*h*m,this._w=l*f*m-u*h*_;break;case"YXZ":this._x=u*f*m+l*h*_,this._y=l*h*m-u*f*_,this._z=l*f*_-u*h*m,this._w=l*f*m+u*h*_;break;case"ZXY":this._x=u*f*m-l*h*_,this._y=l*h*m+u*f*_,this._z=l*f*_+u*h*m,this._w=l*f*m-u*h*_;break;case"ZYX":this._x=u*f*m-l*h*_,this._y=l*h*m+u*f*_,this._z=l*f*_-u*h*m,this._w=l*f*m+u*h*_;break;case"YZX":this._x=u*f*m+l*h*_,this._y=l*h*m+u*f*_,this._z=l*f*_-u*h*m,this._w=l*f*m-u*h*_;break;case"XZY":this._x=u*f*m-l*h*_,this._y=l*h*m-u*f*_,this._z=l*f*_+u*h*m,this._w=l*f*m+u*h*_;break;default:ht("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],a=t[1],o=t[5],c=t[9],l=t[2],f=t[6],m=t[10],u=n+o+m;if(u>0){let h=.5/Math.sqrt(u+1);this._w=.25/h,this._x=(f-c)*h,this._y=(r-l)*h,this._z=(a-s)*h}else if(n>o&&n>m){let h=2*Math.sqrt(1+n-o-m);this._w=(f-c)/h,this._x=.25*h,this._y=(s+a)/h,this._z=(r+l)/h}else if(o>m){let h=2*Math.sqrt(1+o-n-m);this._w=(r-l)/h,this._x=(s+a)/h,this._y=.25*h,this._z=(c+f)/h}else{let h=2*Math.sqrt(1+m-n-o);this._w=(a-s)/h,this._x=(r+l)/h,this._y=(c+f)/h,this._z=.25*h}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(bt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=t._x,c=t._y,l=t._z,f=t._w;return this._x=n*f+a*o+s*l-r*c,this._y=s*f+a*c+r*o-n*l,this._z=r*f+a*l+n*c-s*o,this._w=a*f-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-t;if(o<.9995){let l=Math.acos(o),f=Math.sin(l);c=Math.sin(c*l)/f,t=Math.sin(t*l)/f,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},wl=class wl{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Vl.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Vl.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,a=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,a=e.y,o=e.z,c=e.w,l=2*(a*s-o*n),f=2*(o*t-r*s),m=2*(r*n-a*t);return this.x=t+c*l+a*m-o*f,this.y=n+c*f+o*l-r*m,this.z=s+c*m+r*f-a*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,a=t.x,o=t.y,c=t.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return fo.copy(this).projectOnVector(e),this.sub(fo)}reflect(e){return this.sub(fo.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(bt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};wl.prototype.isVector3=!0;var ae=wl,fo=new ae,Vl=new Qn,Al=class Al{constructor(e,t,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l)}set(e,t,n,s,r,a,o,c,l){let f=this.elements;return f[0]=e,f[1]=s,f[2]=o,f[3]=t,f[4]=r,f[5]=c,f[6]=n,f[7]=a,f[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],f=n[4],m=n[7],u=n[2],h=n[5],_=n[8],E=s[0],p=s[3],g=s[6],T=s[1],D=s[4],A=s[7],L=s[2],w=s[5],x=s[8];return r[0]=a*E+o*T+c*L,r[3]=a*p+o*D+c*w,r[6]=a*g+o*A+c*x,r[1]=l*E+f*T+m*L,r[4]=l*p+f*D+m*w,r[7]=l*g+f*A+m*x,r[2]=u*E+h*T+_*L,r[5]=u*p+h*D+_*w,r[8]=u*g+h*A+_*x,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8];return t*a*f-t*o*l-n*r*f+n*o*c+s*r*l-s*a*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8],m=f*a-o*l,u=o*c-f*r,h=l*r-a*c,_=t*m+n*u+s*h;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let E=1/_;return e[0]=m*E,e[1]=(s*l-f*n)*E,e[2]=(o*n-s*a)*E,e[3]=u*E,e[4]=(f*t-s*c)*E,e[5]=(s*r-o*t)*E,e[6]=h*E,e[7]=(n*c-l*t)*E,e[8]=(a*t-n*r)*E,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+e,-s*l,s*c,-s*(-l*a+c*o)+o+t,0,0,1),this}scale(e,t){return Fs("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(po.makeScale(e,t)),this}rotate(e){return Fs("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(po.makeRotation(-e)),this}translate(e,t){return Fs("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(po.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}};Al.prototype.isMatrix3=!0;var dt=Al,po=new dt,Gl=new dt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hl=new dt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function kh(){let i={enabled:!0,workingColorSpace:Bi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Nt&&(s.r=fi(s.r),s.g=fi(s.g),s.b=fi(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Nt&&(s.r=hs(s.r),s.g=hs(s.g),s.b=hs(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===qn?zs:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Bi]:{primaries:e,whitePoint:n,transfer:zs,toXYZ:Gl,fromXYZ:Hl,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:_n},outputColorSpaceConfig:{drawingBufferColorSpace:_n}},[_n]:{primaries:e,whitePoint:n,transfer:Nt,toXYZ:Gl,fromXYZ:Hl,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:_n}}}),i}var Mt=kh();function fi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function hs(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ki,Zr=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ki===void 0&&(Ki=ks("canvas")),Ki.width=e.width,Ki.height=e.height;let s=Ki.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ki}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=ks("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=fi(r[a]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(fi(t[n]/255)*255):t[n]=fi(t[n]);return{data:t,width:e.width,height:e.height}}else return ht("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Vh=0,ps=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Vh++}),this.uuid=cr(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(mo(s[a].image)):r.push(mo(s[a]))}else r=mo(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function mo(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Zr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ht("Texture: Unable to serialize Texture."),{})}var Gh=0,go=new ae,sn=class i extends jn{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Kn,s=Kn,r=un,a=Pn,o=Xn,c=bn,l=i.DEFAULT_ANISOTROPY,f=qn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Gh++}),this.uuid=cr(),this.name="",this.source=new ps(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new St(0,0),this.repeat=new St(1,1),this.center=new St(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new dt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=f,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(go).x}get height(){return this.source.getSize(go).y}get depth(){return this.source.getSize(go).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){ht(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ht(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==il)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case fs:e.x=e.x-Math.floor(e.x);break;case Kn:e.x=e.x<0?0:1;break;case Xr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case fs:e.y=e.y-Math.floor(e.y);break;case Kn:e.y=e.y<0?0:1;break;case Xr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};sn.DEFAULT_IMAGE=null;sn.DEFAULT_MAPPING=il;sn.DEFAULT_ANISOTROPY=1;var El=class El{constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*t+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*t+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*t+a[7]*n+a[11]*s+a[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],f=c[4],m=c[8],u=c[1],h=c[5],_=c[9],E=c[2],p=c[6],g=c[10];if(Math.abs(f-u)<.01&&Math.abs(m-E)<.01&&Math.abs(_-p)<.01){if(Math.abs(f+u)<.1&&Math.abs(m+E)<.1&&Math.abs(_+p)<.1&&Math.abs(l+h+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let D=(l+1)/2,A=(h+1)/2,L=(g+1)/2,w=(f+u)/4,x=(m+E)/4,S=(_+p)/4;return D>A&&D>L?D<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(D),s=w/n,r=x/n):A>L?A<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(A),n=w/s,r=S/s):L<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(L),n=x/r,s=S/r),this.set(n,s,r,t),this}let T=Math.sqrt((p-_)*(p-_)+(m-E)*(m-E)+(u-f)*(u-f));return Math.abs(T)<.001&&(T=1),this.x=(p-_)/T,this.y=(m-E)/T,this.z=(u-f)/T,this.w=Math.acos((l+h+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=bt(this.x,e.x,t.x),this.y=bt(this.y,e.y,t.y),this.z=bt(this.z,e.z,t.z),this.w=bt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=bt(this.x,e,t),this.y=bt(this.y,e,t),this.z=bt(this.z,e,t),this.w=bt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(bt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};El.prototype.isVector4=!0;var Gt=El,Jr=class extends jn{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:un,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Gt(0,0,e,t),this.scissorTest=!1,this.viewport=new Gt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new sn({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:un,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ps(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},fn=class extends Jr{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Vs=class extends sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=Kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var $r=class extends sn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=Kt,this.minFilter=Kt,this.wrapR=Kn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var pa=class pa{constructor(e,t,n,s,r,a,o,c,l,f,m,u,h,_,E,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,a,o,c,l,f,m,u,h,_,E,p)}set(e,t,n,s,r,a,o,c,l,f,m,u,h,_,E,p){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=f,g[10]=m,g[14]=u,g[3]=h,g[7]=_,g[11]=E,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new pa().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/ji.setFromMatrixColumn(e,0).length(),r=1/ji.setFromMatrixColumn(e,1).length(),a=1/ji.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),f=Math.cos(r),m=Math.sin(r);if(e.order==="XYZ"){let u=a*f,h=a*m,_=o*f,E=o*m;t[0]=c*f,t[4]=-c*m,t[8]=l,t[1]=h+_*l,t[5]=u-E*l,t[9]=-o*c,t[2]=E-u*l,t[6]=_+h*l,t[10]=a*c}else if(e.order==="YXZ"){let u=c*f,h=c*m,_=l*f,E=l*m;t[0]=u+E*o,t[4]=_*o-h,t[8]=a*l,t[1]=a*m,t[5]=a*f,t[9]=-o,t[2]=h*o-_,t[6]=E+u*o,t[10]=a*c}else if(e.order==="ZXY"){let u=c*f,h=c*m,_=l*f,E=l*m;t[0]=u-E*o,t[4]=-a*m,t[8]=_+h*o,t[1]=h+_*o,t[5]=a*f,t[9]=E-u*o,t[2]=-a*l,t[6]=o,t[10]=a*c}else if(e.order==="ZYX"){let u=a*f,h=a*m,_=o*f,E=o*m;t[0]=c*f,t[4]=_*l-h,t[8]=u*l+E,t[1]=c*m,t[5]=E*l+u,t[9]=h*l-_,t[2]=-l,t[6]=o*c,t[10]=a*c}else if(e.order==="YZX"){let u=a*c,h=a*l,_=o*c,E=o*l;t[0]=c*f,t[4]=E-u*m,t[8]=_*m+h,t[1]=m,t[5]=a*f,t[9]=-o*f,t[2]=-l*f,t[6]=h*m+_,t[10]=u-E*m}else if(e.order==="XZY"){let u=a*c,h=a*l,_=o*c,E=o*l;t[0]=c*f,t[4]=-m,t[8]=l*f,t[1]=u*m+E,t[5]=a*f,t[9]=h*m-_,t[2]=_*m-h,t[6]=o*f,t[10]=E*m+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Hh,e,Wh)}lookAt(e,t,n){let s=this.elements;return xn.subVectors(e,t),xn.lengthSq()===0&&(xn.z=1),xn.normalize(),_i.crossVectors(n,xn),_i.lengthSq()===0&&(Math.abs(n.z)===1?xn.x+=1e-4:xn.z+=1e-4,xn.normalize(),_i.crossVectors(n,xn)),_i.normalize(),pr.crossVectors(xn,_i),s[0]=_i.x,s[4]=pr.x,s[8]=xn.x,s[1]=_i.y,s[5]=pr.y,s[9]=xn.y,s[2]=_i.z,s[6]=pr.z,s[10]=xn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],f=n[1],m=n[5],u=n[9],h=n[13],_=n[2],E=n[6],p=n[10],g=n[14],T=n[3],D=n[7],A=n[11],L=n[15],w=s[0],x=s[4],S=s[8],H=s[12],P=s[1],z=s[5],Z=s[9],ee=s[13],N=s[2],K=s[6],le=s[10],ne=s[14],B=s[3],G=s[7],te=s[11],ue=s[15];return r[0]=a*w+o*P+c*N+l*B,r[4]=a*x+o*z+c*K+l*G,r[8]=a*S+o*Z+c*le+l*te,r[12]=a*H+o*ee+c*ne+l*ue,r[1]=f*w+m*P+u*N+h*B,r[5]=f*x+m*z+u*K+h*G,r[9]=f*S+m*Z+u*le+h*te,r[13]=f*H+m*ee+u*ne+h*ue,r[2]=_*w+E*P+p*N+g*B,r[6]=_*x+E*z+p*K+g*G,r[10]=_*S+E*Z+p*le+g*te,r[14]=_*H+E*ee+p*ne+g*ue,r[3]=T*w+D*P+A*N+L*B,r[7]=T*x+D*z+A*K+L*G,r[11]=T*S+D*Z+A*le+L*te,r[15]=T*H+D*ee+A*ne+L*ue,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],a=e[1],o=e[5],c=e[9],l=e[13],f=e[2],m=e[6],u=e[10],h=e[14],_=e[3],E=e[7],p=e[11],g=e[15],T=c*h-l*u,D=o*h-l*m,A=o*u-c*m,L=a*h-l*f,w=a*u-c*f,x=a*m-o*f;return t*(E*T-p*D+g*A)-n*(_*T-p*L+g*w)+s*(_*D-E*L+g*x)-r*(_*A-E*w+p*x)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],a=e[5],o=e[9],c=e[2],l=e[6],f=e[10];return t*(a*f-o*l)-n*(r*f-o*c)+s*(r*l-a*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],a=e[4],o=e[5],c=e[6],l=e[7],f=e[8],m=e[9],u=e[10],h=e[11],_=e[12],E=e[13],p=e[14],g=e[15],T=t*o-n*a,D=t*c-s*a,A=t*l-r*a,L=n*c-s*o,w=n*l-r*o,x=s*l-r*c,S=f*E-m*_,H=f*p-u*_,P=f*g-h*_,z=m*p-u*E,Z=m*g-h*E,ee=u*g-h*p,N=T*ee-D*Z+A*z+L*P-w*H+x*S;if(N===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let K=1/N;return e[0]=(o*ee-c*Z+l*z)*K,e[1]=(s*Z-n*ee-r*z)*K,e[2]=(E*x-p*w+g*L)*K,e[3]=(u*w-m*x-h*L)*K,e[4]=(c*P-a*ee-l*H)*K,e[5]=(t*ee-s*P+r*H)*K,e[6]=(p*A-_*x-g*D)*K,e[7]=(f*x-u*A+h*D)*K,e[8]=(a*Z-o*P+l*S)*K,e[9]=(n*P-t*Z-r*S)*K,e[10]=(_*w-E*A+g*T)*K,e[11]=(m*A-f*w-h*T)*K,e[12]=(o*H-a*z-c*S)*K,e[13]=(t*z-n*H+s*S)*K,e[14]=(E*D-_*L-p*T)*K,e[15]=(f*L-m*D+u*T)*K,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,a=e.x,o=e.y,c=e.z,l=r*a,f=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,f*o+n,f*c-s*a,0,l*c-s*o,f*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,a){return this.set(1,n,r,0,e,1,a,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,a=t._y,o=t._z,c=t._w,l=r+r,f=a+a,m=o+o,u=r*l,h=r*f,_=r*m,E=a*f,p=a*m,g=o*m,T=c*l,D=c*f,A=c*m,L=n.x,w=n.y,x=n.z;return s[0]=(1-(E+g))*L,s[1]=(h+A)*L,s[2]=(_-D)*L,s[3]=0,s[4]=(h-A)*w,s[5]=(1-(u+g))*w,s[6]=(p+T)*w,s[7]=0,s[8]=(_+D)*x,s[9]=(p-T)*x,s[10]=(1-(u+E))*x,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let a=ji.set(s[0],s[1],s[2]).length(),o=ji.set(s[4],s[5],s[6]).length(),c=ji.set(s[8],s[9],s[10]).length();r<0&&(a=-a),zn.copy(this);let l=1/a,f=1/o,m=1/c;return zn.elements[0]*=l,zn.elements[1]*=l,zn.elements[2]*=l,zn.elements[4]*=f,zn.elements[5]*=f,zn.elements[6]*=f,zn.elements[8]*=m,zn.elements[9]*=m,zn.elements[10]*=m,t.setFromRotationMatrix(zn),n.x=a,n.y=o,n.z=c,this}makePerspective(e,t,n,s,r,a,o=An,c=!1){let l=this.elements,f=2*r/(t-e),m=2*r/(n-s),u=(t+e)/(t-e),h=(n+s)/(n-s),_,E;if(c)_=r/(a-r),E=a*r/(a-r);else if(o===An)_=-(a+r)/(a-r),E=-2*a*r/(a-r);else if(o===Bs)_=-a/(a-r),E=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=f,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=m,l[9]=h,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=E,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,a,o=An,c=!1){let l=this.elements,f=2/(t-e),m=2/(n-s),u=-(t+e)/(t-e),h=-(n+s)/(n-s),_,E;if(c)_=1/(a-r),E=a/(a-r);else if(o===An)_=-2/(a-r),E=-(a+r)/(a-r);else if(o===Bs)_=-1/(a-r),E=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=f,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=m,l[9]=0,l[13]=h,l[2]=0,l[6]=0,l[10]=_,l[14]=E,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}};pa.prototype.isMatrix4=!0;var zt=pa,ji=new ae,zn=new zt,Hh=new ae(0,0,0),Wh=new ae(1,1,1),_i=new ae,pr=new ae,xn=new ae,Wl=new zt,Xl=new Qn,Ai=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],f=s[9],m=s[2],u=s[6],h=s[10];switch(t){case"XYZ":this._y=Math.asin(bt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-f,h),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-bt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(o,h),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-m,r),this._z=0);break;case"ZXY":this._x=Math.asin(bt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-m,h),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-bt(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(u,h),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(bt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-f,l),this._y=Math.atan2(-m,r)):(this._x=0,this._y=Math.atan2(o,h));break;case"XZY":this._z=Math.asin(-bt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-f,h),this._y=0);break;default:ht("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Wl.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Wl,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Xl.setFromEuler(this),this.setFromQuaternion(Xl,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ai.DEFAULT_ORDER="XYZ";var ms=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},Xh=0,ql=new ae,Qi=new Qn,ai=new zt,mr=new ae,Ls=new ae,qh=new ae,Yh=new Qn,Yl=new ae(1,0,0),Zl=new ae(0,1,0),Jl=new ae(0,0,1),$l={type:"added"},Zh={type:"removed"},es={type:"childadded",child:null},xo={type:"childremoved",child:null},yn=class i extends jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Xh++}),this.uuid=cr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new ae,t=new Ai,n=new Qn,s=new ae(1,1,1);function r(){n.setFromEuler(t,!1)}function a(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new zt},normalMatrix:{value:new dt}}),this.matrix=new zt,this.matrixWorld=new zt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ms,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.multiply(Qi),this}rotateOnWorldAxis(e,t){return Qi.setFromAxisAngle(e,t),this.quaternion.premultiply(Qi),this}rotateX(e){return this.rotateOnAxis(Yl,e)}rotateY(e){return this.rotateOnAxis(Zl,e)}rotateZ(e){return this.rotateOnAxis(Jl,e)}translateOnAxis(e,t){return ql.copy(e).applyQuaternion(this.quaternion),this.position.add(ql.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Yl,e)}translateY(e){return this.translateOnAxis(Zl,e)}translateZ(e){return this.translateOnAxis(Jl,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ai.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?mr.copy(e):mr.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Ls.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ai.lookAt(Ls,mr,this.up):ai.lookAt(mr,Ls,this.up),this.quaternion.setFromRotationMatrix(ai),s&&(ai.extractRotation(s.matrixWorld),Qi.setFromRotationMatrix(ai),this.quaternion.premultiply(Qi.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(ut("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent($l),es.child=e,this.dispatchEvent(es),es.child=null):ut("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Zh),xo.child=e,this.dispatchEvent(xo),xo.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ai.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ai.multiply(e.parent.matrixWorld)),e.applyMatrix4(ai),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent($l),es.child=e,this.dispatchEvent(es),es.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(e,t);if(a!==void 0)return a}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,e,qh),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ls,Yh,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,f=c.length;l<f;l++){let m=c[l];r(e.shapes,m)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(e.materials,this.material[c]));s.material=o}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(e.animations,c))}}if(t){let o=a(e.geometries),c=a(e.materials),l=a(e.textures),f=a(e.images),m=a(e.shapes),u=a(e.skeletons),h=a(e.animations),_=a(e.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),f.length>0&&(n.images=f),m.length>0&&(n.shapes=m),u.length>0&&(n.skeletons=u),h.length>0&&(n.animations=h),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){let c=[];for(let l in o){let f=o[l];delete f.metadata,c.push(f)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};yn.DEFAULT_UP=new ae(0,1,0);yn.DEFAULT_MATRIX_AUTO_UPDATE=!0;yn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ui=class extends yn{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jh={type:"move"},gs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new ae,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new ae),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new ae,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new ae,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){a=!0;for(let E of e.hand.values()){let p=t.getJointPose(E,n),g=this._getHandJoint(l,E);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let f=l.joints["index-finger-tip"],m=l.joints["thumb-tip"],u=f.position.distanceTo(m.position),h=.02,_=.005;l.inputState.pinching&&u>h+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&u<=h-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));o!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jh)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Zc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},yi={h:0,s:0,l:0},gr={h:0,s:0,l:0};function vo(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var It=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=_n){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Mt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=Mt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Mt.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=Mt.workingColorSpace){if(e=Oh(e,1),t=bt(t,0,1),n=bt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,a=2*n-r;this.r=vo(a,r,e+1/3),this.g=vo(a,r,e),this.b=vo(a,r,e-1/3)}return Mt.colorSpaceToWorking(this,s),this}setStyle(e,t=_n){function n(r){r!==void 0&&parseFloat(r)<1&&ht("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:ht("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(r,16),t);ht("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=_n){let n=Zc[e.toLowerCase()];return n!==void 0?this.setHex(n,t):ht("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=fi(e.r),this.g=fi(e.g),this.b=fi(e.b),this}copyLinearToSRGB(e){return this.r=hs(e.r),this.g=hs(e.g),this.b=hs(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=_n){return Mt.workingToColorSpace(on.copy(this),e),Math.round(bt(on.r*255,0,255))*65536+Math.round(bt(on.g*255,0,255))*256+Math.round(bt(on.b*255,0,255))}getHexString(e=_n){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Mt.workingColorSpace){Mt.workingToColorSpace(on.copy(this),t);let n=on.r,s=on.g,r=on.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,f=(o+a)/2;if(o===a)c=0,l=0;else{let m=a-o;switch(l=f<=.5?m/(a+o):m/(2-a-o),a){case n:c=(s-r)/m+(s<r?6:0);break;case s:c=(r-n)/m+2;break;case r:c=(n-s)/m+4;break}c/=6}return e.h=c,e.s=l,e.l=f,e}getRGB(e,t=Mt.workingColorSpace){return Mt.workingToColorSpace(on.copy(this),t),e.r=on.r,e.g=on.g,e.b=on.b,e}getStyle(e=_n){Mt.workingToColorSpace(on.copy(this),e);let t=on.r,n=on.g,s=on.b;return e!==_n?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(yi),this.setHSL(yi.h+e,yi.s+t,yi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(yi),e.getHSL(gr);let n=uo(yi.h,gr.h,t),s=uo(yi.s,gr.s,t),r=uo(yi.l,gr.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},on=new It;It.NAMES=Zc;var xs=class extends yn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ai,this.environmentIntensity=1,this.environmentRotation=new Ai,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Bn=new ae,oi=new ae,_o=new ae,li=new ae,ts=new ae,ns=new ae,Kl=new ae,yo=new ae,Mo=new ae,So=new ae,bo=new Gt,wo=new Gt,Ao=new Gt,wi=class i{constructor(e=new ae,t=new ae,n=new ae){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),Bn.subVectors(e,t),s.cross(Bn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){Bn.subVectors(s,t),oi.subVectors(n,t),_o.subVectors(e,t);let a=Bn.dot(Bn),o=Bn.dot(oi),c=Bn.dot(_o),l=oi.dot(oi),f=oi.dot(_o),m=a*l-o*o;if(m===0)return r.set(0,0,0),null;let u=1/m,h=(l*c-o*f)*u,_=(a*f-o*c)*u;return r.set(1-h-_,_,h)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,li)===null?!1:li.x>=0&&li.y>=0&&li.x+li.y<=1}static getInterpolation(e,t,n,s,r,a,o,c){return this.getBarycoord(e,t,n,s,li)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,li.x),c.addScaledVector(a,li.y),c.addScaledVector(o,li.z),c)}static getInterpolatedAttribute(e,t,n,s,r,a){return bo.setScalar(0),wo.setScalar(0),Ao.setScalar(0),bo.fromBufferAttribute(e,t),wo.fromBufferAttribute(e,n),Ao.fromBufferAttribute(e,s),a.setScalar(0),a.addScaledVector(bo,r.x),a.addScaledVector(wo,r.y),a.addScaledVector(Ao,r.z),a}static isFrontFacing(e,t,n,s){return Bn.subVectors(n,t),oi.subVectors(e,t),Bn.cross(oi).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Bn.subVectors(this.c,this.b),oi.subVectors(this.a,this.b),Bn.cross(oi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,a,o;ts.subVectors(s,n),ns.subVectors(r,n),yo.subVectors(e,n);let c=ts.dot(yo),l=ns.dot(yo);if(c<=0&&l<=0)return t.copy(n);Mo.subVectors(e,s);let f=ts.dot(Mo),m=ns.dot(Mo);if(f>=0&&m<=f)return t.copy(s);let u=c*m-f*l;if(u<=0&&c>=0&&f<=0&&c-f>0)return a=c/(c-f),t.copy(n).addScaledVector(ts,a);So.subVectors(e,r);let h=ts.dot(So),_=ns.dot(So);if(_>=0&&h<=_)return t.copy(r);let E=h*l-c*_;if(E<=0&&l>=0&&_<=0)return o=l/(l-_),t.copy(n).addScaledVector(ns,o);let p=f*_-h*m;if(p<=0&&m-f>=0&&h-_>=0)return Kl.subVectors(r,s),o=(m-f)/(m-f+(h-_)),t.copy(s).addScaledVector(Kl,o);let g=1/(p+E+u);return a=E*g,o=u*g,t.copy(n).addScaledVector(ts,a).addScaledVector(ns,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Ei=class{constructor(e=new ae(1/0,1/0,1/0),t=new ae(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(kn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(kn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=kn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,kn):kn.fromBufferAttribute(r,a),kn.applyMatrix4(e.matrixWorld),this.expandByPoint(kn);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),xr.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),xr.copy(n.boundingBox)),xr.applyMatrix4(e.matrixWorld),this.union(xr)}let s=e.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,kn),kn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ns),vr.subVectors(this.max,Ns),is.subVectors(e.a,Ns),ss.subVectors(e.b,Ns),rs.subVectors(e.c,Ns),Mi.subVectors(ss,is),Si.subVectors(rs,ss),Ui.subVectors(is,rs);let t=[0,-Mi.z,Mi.y,0,-Si.z,Si.y,0,-Ui.z,Ui.y,Mi.z,0,-Mi.x,Si.z,0,-Si.x,Ui.z,0,-Ui.x,-Mi.y,Mi.x,0,-Si.y,Si.x,0,-Ui.y,Ui.x,0];return!Eo(t,is,ss,rs,vr)||(t=[1,0,0,0,1,0,0,0,1],!Eo(t,is,ss,rs,vr))?!1:(_r.crossVectors(Mi,Si),t=[_r.x,_r.y,_r.z],Eo(t,is,ss,rs,vr))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,kn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(kn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ci[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ci[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ci[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ci[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ci[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ci[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ci[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ci[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ci),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ci=[new ae,new ae,new ae,new ae,new ae,new ae,new ae,new ae],kn=new ae,xr=new Ei,is=new ae,ss=new ae,rs=new ae,Mi=new ae,Si=new ae,Ui=new ae,Ns=new ae,vr=new ae,_r=new ae,Fi=new ae;function Eo(i,e,t,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Fi.fromArray(i,r);let o=s.x*Math.abs(Fi.x)+s.y*Math.abs(Fi.y)+s.z*Math.abs(Fi.z),c=e.dot(Fi),l=t.dot(Fi),f=n.dot(Fi);if(Math.max(-Math.max(c,l,f),Math.min(c,l,f))>o)return!1}return!0}var $t=new ae,yr=new St,$h=0,En=class extends jn{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:$h++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Gc,this.updateRanges=[],this.gpuType=Hn,this.version=0,this._normalizationScale=e!==void 0?xl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)yr.fromBufferAttribute(this,t),yr.applyMatrix3(e),this.setXY(t,yr.x,yr.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix3(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyMatrix4(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.applyNormalMatrix(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)$t.fromBufferAttribute(this,t),$t.transformDirection(e),this.setXYZ(t,$t.x,$t.y,$t.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):zh(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Bh(e,this.array)}};var Gs=class extends En{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Hs=class extends En{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var hn=class extends En{constructor(e,t,n){super(new Float32Array(e),t,n)}},Kh=new Ei,Ds=new ae,To=new ae,ki=class{constructor(e=new ae,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):Kh.setFromPoints(e).getCenter(n);let s=0;for(let r=0,a=e.length;r<a;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Ds.subVectors(e,this.center);let t=Ds.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(Ds,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(To.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Ds.copy(e.center).add(To)),this.expandByPoint(Ds.copy(e.center).sub(To))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},jh=0,wn=new zt,Co=new yn,as=new ae,vn=new Ei,Us=new Ei,nn=new ae,Tn=class i extends jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:jh++}),this.uuid=cr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Uh(e)?Hs:Gs)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new dt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return wn.makeRotationFromQuaternion(e),this.applyMatrix4(wn),this}rotateX(e){return wn.makeRotationX(e),this.applyMatrix4(wn),this}rotateY(e){return wn.makeRotationY(e),this.applyMatrix4(wn),this}rotateZ(e){return wn.makeRotationZ(e),this.applyMatrix4(wn),this}translate(e,t,n){return wn.makeTranslation(e,t,n),this.applyMatrix4(wn),this}scale(e,t,n){return wn.makeScale(e,t,n),this.applyMatrix4(wn),this}lookAt(e){return Co.lookAt(e),Co.updateMatrix(),this.applyMatrix4(Co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(as).negate(),this.translate(as.x,as.y,as.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let a=e[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new hn(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&ht("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ei);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new ae(-1/0,-1/0,-1/0),new ae(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];vn.setFromBufferAttribute(r),this.morphTargetsRelative?(nn.addVectors(this.boundingBox.min,vn.min),this.boundingBox.expandByPoint(nn),nn.addVectors(this.boundingBox.max,vn.max),this.boundingBox.expandByPoint(nn)):(this.boundingBox.expandByPoint(vn.min),this.boundingBox.expandByPoint(vn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&ut('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ki);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){ut("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new ae,1/0);return}if(e){let n=this.boundingSphere.center;if(vn.setFromBufferAttribute(e),t)for(let r=0,a=t.length;r<a;r++){let o=t[r];Us.setFromBufferAttribute(o),this.morphTargetsRelative?(nn.addVectors(vn.min,Us.min),vn.expandByPoint(nn),nn.addVectors(vn.max,Us.max),vn.expandByPoint(nn)):(vn.expandByPoint(Us.min),vn.expandByPoint(Us.max))}vn.getCenter(n);let s=0;for(let r=0,a=e.count;r<a;r++)nn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(nn));if(t)for(let r=0,a=t.length;r<a;r++){let o=t[r],c=this.morphTargetsRelative;for(let l=0,f=o.count;l<f;l++)nn.fromBufferAttribute(o,l),c&&(as.fromBufferAttribute(e,l),nn.add(as)),s=Math.max(s,n.distanceToSquared(nn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&ut('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){ut("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new En(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let H=0;H<n.count;H++)o[H]=new ae,c[H]=new ae;let f=new ae,m=new ae,u=new ae,h=new St,_=new St,E=new St,p=new ae,g=new ae;function T(H,P,z){l[H]=l[P]=l[z]=1,f.fromBufferAttribute(n,H),m.fromBufferAttribute(n,P),u.fromBufferAttribute(n,z),h.fromBufferAttribute(r,H),_.fromBufferAttribute(r,P),E.fromBufferAttribute(r,z),m.sub(f),u.sub(f),_.sub(h),E.sub(h);let Z=1/(_.x*E.y-E.x*_.y);isFinite(Z)&&(p.copy(m).multiplyScalar(E.y).addScaledVector(u,-_.y).multiplyScalar(Z),g.copy(u).multiplyScalar(_.x).addScaledVector(m,-E.x).multiplyScalar(Z),o[H].add(p),o[P].add(p),o[z].add(p),c[H].add(g),c[P].add(g),c[z].add(g))}let D=this.groups;D.length===0&&(D=[{start:0,count:e.count}]);for(let H=0,P=D.length;H<P;++H){let z=D[H],Z=z.start,ee=z.count;for(let N=Z,K=Z+ee;N<K;N+=3)T(e.getX(N+0),e.getX(N+1),e.getX(N+2))}let A=new ae,L=new ae,w=new ae,x=new ae;function S(H){w.fromBufferAttribute(s,H),x.copy(w);let P=o[H];A.copy(P),A.sub(w.multiplyScalar(w.dot(P))).normalize(),L.crossVectors(x,P);let Z=L.dot(c[H])<0?-1:1;a.setXYZW(H,A.x,A.y,A.z,Z)}for(let H=0,P=n.count;H<P;++H)l[H]&&S(H);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new En(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let u=0,h=n.count;u<h;u++)n.setXYZ(u,0,0,0);let s=new ae,r=new ae,a=new ae,o=new ae,c=new ae,l=new ae,f=new ae,m=new ae;if(e)for(let u=0,h=e.count;u<h;u+=3){let _=e.getX(u+0),E=e.getX(u+1),p=e.getX(u+2);s.fromBufferAttribute(t,_),r.fromBufferAttribute(t,E),a.fromBufferAttribute(t,p),f.subVectors(a,r),m.subVectors(s,r),f.cross(m),o.fromBufferAttribute(n,_),c.fromBufferAttribute(n,E),l.fromBufferAttribute(n,p),o.add(f),c.add(f),l.add(f),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(E,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let u=0,h=t.count;u<h;u+=3)s.fromBufferAttribute(t,u+0),r.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),f.subVectors(a,r),m.subVectors(s,r),f.cross(m),n.setXYZ(u+0,f.x,f.y,f.z),n.setXYZ(u+1,f.x,f.y,f.z),n.setXYZ(u+2,f.x,f.y,f.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)nn.fromBufferAttribute(e,t),nn.normalize(),e.setXYZ(t,nn.x,nn.y,nn.z)}toNonIndexed(){function e(o,c){let l=o.array,f=o.itemSize,m=o.normalized,u=new l.constructor(c.length*f),h=0,_=0;for(let E=0,p=c.length;E<p;E++){o.isInterleavedBufferAttribute?h=c[E]*o.data.stride+o.offset:h=c[E]*f;for(let g=0;g<f;g++)u[_++]=l[h++]}return new En(u,f,m)}if(this.index===null)return ht("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=e(c,n);t.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let f=0,m=l.length;f<m;f++){let u=l[f],h=e(u,n);c.push(h)}t.morphAttributes[o]=c}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],f=[];for(let m=0,u=l.length;m<u;m++){let h=l[m];f.push(h.toJSON(e.data))}f.length>0&&(s[c]=f,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let f=s[l];this.setAttribute(l,f.clone(t))}let r=e.morphAttributes;for(let l in r){let f=[],m=r[l];for(let u=0,h=m.length;u<h;u++)f.push(m[u].clone(t));this.morphAttributes[l]=f}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let l=0,f=a.length;l<f;l++){let m=a[l];this.addGroup(m.start,m.count,m.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ro=new ae,Qh=new ae,eu=new dt,Vn=class{constructor(e=new ae(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Ro.subVectors(n,t).cross(Qh.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Ro),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(s,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||eu.getNormalMatrix(e),s=this.coplanarPoint(Ro).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},tu=0,Ti=class extends jn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:tu++}),this.uuid=cr(),this.name="",this.type="Material",this.blending=ws,this.side=Ii,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Yo,this.blendDst=Zo,this.blendEquation=mi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new It(0,0,0),this.blendAlpha=0,this.depthFunc=us,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Fc,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Or,this.stencilZFail=Or,this.stencilZPass=Or,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){ht(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){ht(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(t){let r=s(e.textures),a=s(e.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new It().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new Vn().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new St().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new St().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var hi=new ae,Po=new ae,Mr=new ae,Sr=new ae,vs=class{constructor(e=new ae,t=new ae(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,hi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=hi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(hi.copy(this.origin).addScaledVector(this.direction,t),hi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Po.copy(e).add(t).multiplyScalar(.5),Mr.copy(t).sub(e).normalize(),Sr.copy(this.origin).sub(Po);let r=e.distanceTo(t)*.5,a=-this.direction.dot(Mr),o=Sr.dot(this.direction),c=-Sr.dot(Mr),l=Sr.lengthSq(),f=Math.abs(1-a*a),m,u,h,_;if(f>0)if(m=a*c-o,u=a*o-c,_=r*f,m>=0)if(u>=-_)if(u<=_){let E=1/f;m*=E,u*=E,h=m*(m+a*u+2*o)+u*(a*m+u+2*c)+l}else u=r,m=Math.max(0,-(a*u+o)),h=-m*m+u*(u+2*c)+l;else u=-r,m=Math.max(0,-(a*u+o)),h=-m*m+u*(u+2*c)+l;else u<=-_?(m=Math.max(0,-(-a*r+o)),u=m>0?-r:Math.min(Math.max(-r,-c),r),h=-m*m+u*(u+2*c)+l):u<=_?(m=0,u=Math.min(Math.max(-r,-c),r),h=u*(u+2*c)+l):(m=Math.max(0,-(a*r+o)),u=m>0?r:Math.min(Math.max(-r,-c),r),h=-m*m+u*(u+2*c)+l);else u=a>0?-r:r,m=Math.max(0,-(a*u+o)),h=-m*m+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,m),s&&s.copy(Po).addScaledVector(Mr,u),h}intersectSphere(e,t){if(e.radius<0)return null;hi.subVectors(e.center,this.origin);let n=hi.dot(this.direction),s=hi.dot(hi)-n*n,r=e.radius*e.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,a,o,c,l=1/this.direction.x,f=1/this.direction.y,m=1/this.direction.z,u=this.origin;return l>=0?(n=(e.min.x-u.x)*l,s=(e.max.x-u.x)*l):(n=(e.max.x-u.x)*l,s=(e.min.x-u.x)*l),f>=0?(r=(e.min.y-u.y)*f,a=(e.max.y-u.y)*f):(r=(e.max.y-u.y)*f,a=(e.min.y-u.y)*f),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),m>=0?(o=(e.min.z-u.z)*m,c=(e.max.z-u.z)*m):(o=(e.max.z-u.z)*m,c=(e.min.z-u.z)*m),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,hi)!==null}intersectTriangle(e,t,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,f=o.z,m=e.x-a.x,u=e.y-a.y,h=e.z-a.z,_=t.x-a.x,E=t.y-a.y,p=t.z-a.z,g=n.x-a.x,T=n.y-a.y,D=n.z-a.z,A=Math.abs(c),L=Math.abs(l),w=Math.abs(f),x,S,H,P,z,Z,ee,N,K,le,ne,B;if(A>=L&&A>=w?(H=c,Z=m,K=_,B=g,c>=0?(x=l,S=f,P=u,z=h,ee=E,N=p,le=T,ne=D):(x=f,S=l,P=h,z=u,ee=p,N=E,le=D,ne=T)):L>=w?(H=l,Z=u,K=E,B=T,l>=0?(x=f,S=c,P=h,z=m,ee=p,N=_,le=D,ne=g):(x=c,S=f,P=m,z=h,ee=_,N=p,le=g,ne=D)):(H=f,Z=h,K=p,B=D,f>=0?(x=c,S=l,P=m,z=u,ee=_,N=E,le=g,ne=T):(x=l,S=c,P=u,z=m,ee=E,N=_,le=T,ne=g)),H===0)return null;let G=x/H,te=S/H,ue=1/H,ce=P-G*Z,xe=z-te*Z,Y=ee-G*K,fe=N-te*K,de=le-G*B,he=ne-te*B,ge=de*fe-he*Y,De=ce*he-xe*de,lt=Y*xe-fe*ce;if(s){if(ge<0||De<0||lt<0)return null}else if((ge<0||De<0||lt<0)&&(ge>0||De>0||lt>0))return null;let Me=ge+De+lt;if(Me===0)return null;let He=ue*(ge*Z+De*K+lt*B);return(Me>0?He<0:He>0)?null:this.at(He/Me,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},_s=class extends Ti{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new It(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ai,this.combine=Jo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},jl=new zt,Oi=new vs,br=new ki,Ql=new ae,wr=new ae,Ar=new ae,Er=new ae,Io=new ae,Tr=new ae,ec=new ae,Cr=new ae,Mn=class extends yn{constructor(e=new Tn,t=new _s){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let o=this.morphTargetInfluences;if(r&&o){Tr.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let f=o[c],m=r[c];f!==0&&(Io.fromBufferAttribute(m,e),a?Tr.addScaledVector(Io,f):Tr.addScaledVector(Io.sub(t),f))}t.add(Tr)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),br.copy(n.boundingSphere),br.applyMatrix4(r),Oi.copy(e.ray).recast(e.near),!(br.containsPoint(Oi.origin)===!1&&(Oi.intersectSphere(br,Ql)===null||Oi.origin.distanceToSquared(Ql)>(e.far-e.near)**2))&&(jl.copy(r).invert(),Oi.copy(e.ray).applyMatrix4(jl),!(n.boundingBox!==null&&Oi.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Oi)))}_computeIntersections(e,t,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,f=r.attributes.uv1,m=r.attributes.normal,u=r.groups,h=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,E=u.length;_<E;_++){let p=u[_],g=a[p.materialIndex],T=Math.max(p.start,h.start),D=Math.min(o.count,Math.min(p.start+p.count,h.start+h.count));for(let A=T,L=D;A<L;A+=3){let w=o.getX(A),x=o.getX(A+1),S=o.getX(A+2);s=Rr(this,g,e,n,l,f,m,w,x,S),s&&(s.faceIndex=Math.floor(A/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let _=Math.max(0,h.start),E=Math.min(o.count,h.start+h.count);for(let p=_,g=E;p<g;p+=3){let T=o.getX(p),D=o.getX(p+1),A=o.getX(p+2);s=Rr(this,a,e,n,l,f,m,T,D,A),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let _=0,E=u.length;_<E;_++){let p=u[_],g=a[p.materialIndex],T=Math.max(p.start,h.start),D=Math.min(c.count,Math.min(p.start+p.count,h.start+h.count));for(let A=T,L=D;A<L;A+=3){let w=A,x=A+1,S=A+2;s=Rr(this,g,e,n,l,f,m,w,x,S),s&&(s.faceIndex=Math.floor(A/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let _=Math.max(0,h.start),E=Math.min(c.count,h.start+h.count);for(let p=_,g=E;p<g;p+=3){let T=p,D=p+1,A=p+2;s=Rr(this,a,e,n,l,f,m,T,D,A),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function nu(i,e,t,n,s,r,a,o){let c;if(e.side===dn?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,e.side===Ii,o),c===null)return null;Cr.copy(o),Cr.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Cr);return l<t.near||l>t.far?null:{distance:l,point:Cr.clone(),object:i}}function Rr(i,e,t,n,s,r,a,o,c,l){i.getVertexPosition(o,wr),i.getVertexPosition(c,Ar),i.getVertexPosition(l,Er);let f=nu(i,e,t,n,wr,Ar,Er,ec);if(f){let m=new ae;wi.getBarycoord(ec,wr,Ar,Er,m),s&&(f.uv=wi.getInterpolatedAttribute(s,o,c,l,m,new St)),r&&(f.uv1=wi.getInterpolatedAttribute(r,o,c,l,m,new St)),a&&(f.normal=wi.getInterpolatedAttribute(a,o,c,l,m,new ae),f.normal.dot(n.direction)>0&&f.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new ae,materialIndex:0};wi.getNormal(wr,Ar,Er,u.normal),f.face=u,f.barycoord=m}return f}var Kr=class extends sn{constructor(e=null,t=1,n=1,s,r,a,o,c,l=Kt,f=Kt,m,u){super(null,a,o,c,l,f,s,r,m,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zi=new ki,iu=new St(.5,.5),Pr=new ae,Vi=class{constructor(e=new Vn,t=new Vn,n=new Vn,s=new Vn,r=new Vn,a=new Vn){this.planes=[e,t,n,s,r,a]}set(e,t,n,s,r,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=An,n=!1){let s=this.planes,r=e.elements,a=r[0],o=r[1],c=r[2],l=r[3],f=r[4],m=r[5],u=r[6],h=r[7],_=r[8],E=r[9],p=r[10],g=r[11],T=r[12],D=r[13],A=r[14],L=r[15];if(s[0].setComponents(l-a,h-f,g-_,L-T).normalize(),s[1].setComponents(l+a,h+f,g+_,L+T).normalize(),s[2].setComponents(l+o,h+m,g+E,L+D).normalize(),s[3].setComponents(l-o,h-m,g-E,L-D).normalize(),n)s[4].setComponents(c,u,p,A).normalize(),s[5].setComponents(l-c,h-u,g-p,L-A).normalize();else if(s[4].setComponents(l-c,h-u,g-p,L-A).normalize(),t===An)s[5].setComponents(l+c,h+u,g+p,L+A).normalize();else if(t===Bs)s[5].setComponents(c,u,p,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),zi.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),zi.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(zi)}intersectsSprite(e){zi.center.set(0,0,0);let t=iu.distanceTo(e.center);return zi.radius=.7071067811865476+t,zi.applyMatrix4(e.matrixWorld),this.intersectsSphere(zi)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Pr.x=s.normal.x>0?e.max.x:e.min.x,Pr.y=s.normal.y>0?e.max.y:e.min.y,Pr.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Pr)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},tc=new zt,jr=class i{constructor(){this.coordinateSystem=An,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];tc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Vi),n[s].setFromProjectionMatrix(tc,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new Vi),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Qr=class extends Ti{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new It(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},nc=new zt,Bo=new vs,Ir=new ki,Lr=new ae,Ws=class extends yn{constructor(e=new Tn,t=new Qr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ir.copy(n.boundingSphere),Ir.applyMatrix4(s),Ir.radius+=r,e.ray.intersectsSphere(Ir)===!1)return;nc.copy(s).invert(),Bo.copy(e.ray).applyMatrix4(nc);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,m=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),h=Math.min(l.count,a.start+a.count);for(let _=u,E=h;_<E;_++){let p=l.getX(_);Lr.fromBufferAttribute(m,p),ic(Lr,p,c,s,e,t,this)}}else{let u=Math.max(0,a.start),h=Math.min(m.count,a.start+a.count);for(let _=u,E=h;_<E;_++)Lr.fromBufferAttribute(m,_),ic(Lr,_,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ic(i,e,t,n,s,r,a){let o=Bo.distanceSqToPoint(i);if(o<t){let c=new ae;Bo.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:a})}}var Xs=class extends sn{constructor(e=[],t=Wi,n,s,r,a,o,c,l,f){super(e,t,n,s,r,a,o,c,l,f),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}};var pi=class extends sn{constructor(e,t,n=Gn,s,r,a,o=Kt,c=Kt,l,f=di,m=1){if(f!==di&&f!==gi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:e,height:t,depth:m};super(u,s,r,a,o,c,f,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ps(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},qs=class extends pi{constructor(e,t=Gn,n=Wi,s,r,a=Kt,o=Kt,c,l=di){let f={width:e,height:e,depth:1},m=[f,f,f,f,f,f];super(e,e,t,n,s,r,a,o,c,l),this.image=m,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ys=class extends sn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ys=class i extends Tn{constructor(e=1,t=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],f=[],m=[],u=0,h=0;_("z","y","x",-1,-1,n,t,e,a,r,0),_("z","y","x",1,-1,n,t,-e,a,r,1),_("x","z","y",1,1,e,n,t,s,a,2),_("x","z","y",1,-1,e,n,-t,s,a,3),_("x","y","z",1,-1,e,t,n,s,r,4),_("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new hn(l,3)),this.setAttribute("normal",new hn(f,3)),this.setAttribute("uv",new hn(m,2));function _(E,p,g,T,D,A,L,w,x,S,H){let P=A/x,z=L/S,Z=A/2,ee=L/2,N=w/2,K=x+1,le=S+1,ne=0,B=0,G=new ae;for(let te=0;te<le;te++){let ue=te*z-ee;for(let ce=0;ce<K;ce++){let xe=ce*P-Z;G[E]=xe*T,G[p]=ue*D,G[g]=N,l.push(G.x,G.y,G.z),G[E]=0,G[p]=0,G[g]=w>0?1:-1,f.push(G.x,G.y,G.z),m.push(ce/x),m.push(1-te/S),ne+=1}}for(let te=0;te<S;te++)for(let ue=0;ue<x;ue++){let ce=u+ue+K*te,xe=u+ue+K*(te+1),Y=u+(ue+1)+K*(te+1),fe=u+(ue+1)+K*te;c.push(ce,xe,fe),c.push(xe,Y,fe),B+=6}o.addGroup(h,B,H),h+=B,u+=ne}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Zs=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ht("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,a;t?a=t:a=e*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let f=n[s],u=n[s+1]-f,h=(a-f)/u;return(s+h)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=t||(a.isVector2?new St:new ae);return c.copy(o).sub(a).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new ae,s=[],r=[],a=[],o=new ae,c=new zt;for(let h=0;h<=e;h++){let _=h/e;s[h]=this.getTangentAt(_,new ae)}r[0]=new ae,a[0]=new ae;let l=Number.MAX_VALUE,f=Math.abs(s[0].x),m=Math.abs(s[0].y),u=Math.abs(s[0].z);f<=l&&(l=f,n.set(1,0,0)),m<=l&&(l=m,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let h=1;h<=e;h++){if(r[h]=r[h-1].clone(),a[h]=a[h-1].clone(),o.crossVectors(s[h-1],s[h]),o.length()>Number.EPSILON){o.normalize();let _=Math.acos(bt(s[h-1].dot(s[h]),-1,1));r[h].applyMatrix4(c.makeRotationAxis(o,_))}a[h].crossVectors(s[h],r[h])}if(t===!0){let h=Math.acos(bt(r[0].dot(r[e]),-1,1));h/=e,s[0].dot(o.crossVectors(r[0],r[e]))>0&&(h=-h);for(let _=1;_<=e;_++)r[_].applyMatrix4(c.makeRotationAxis(s[_],h*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}};function vl(){let i=0,e=0,t=0,n=0;function s(r,a,o,c){i=r,e=o,t=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,f,m){let u=(a-r)/l-(o-r)/(l+f)+(o-a)/f,h=(o-a)/f-(c-a)/(f+m)+(c-o)/m;u*=f,h*=f,s(a,o,u,h)},calc:function(r){let a=r*r,o=a*r;return i+e*r+t*a+n*o}}}var sc=new ae,rc=new ae,Lo=new vl,No=new vl,Do=new vl,Js=class extends Zs{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new ae){let n=t,s=this.points,r=s.length,a=(r-(this.closed?0:1))*e,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,f;this.closed||o>0?l=s[(o-1)%r]:(rc.subVectors(s[0],s[1]).add(s[0]),l=rc);let m=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?f=s[(o+2)%r]:(sc.subVectors(s[r-1],s[r-2]).add(s[r-1]),f=sc),this.curveType==="centripetal"||this.curveType==="chordal"){let h=this.curveType==="chordal"?.5:.25,_=Math.pow(l.distanceToSquared(m),h),E=Math.pow(m.distanceToSquared(u),h),p=Math.pow(u.distanceToSquared(f),h);E<1e-4&&(E=1),_<1e-4&&(_=E),p<1e-4&&(p=E),Lo.initNonuniformCatmullRom(l.x,m.x,u.x,f.x,_,E,p),No.initNonuniformCatmullRom(l.y,m.y,u.y,f.y,_,E,p),Do.initNonuniformCatmullRom(l.z,m.z,u.z,f.z,_,E,p)}else this.curveType==="catmullrom"&&(Lo.initCatmullRom(l.x,m.x,u.x,f.x,this.tension),No.initCatmullRom(l.y,m.y,u.y,f.y,this.tension),Do.initCatmullRom(l.z,m.z,u.z,f.z,this.tension));return n.set(Lo.calc(c),No.calc(c),Do.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new ae().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var $s=class extends Zs{constructor(e=new ae,t=new ae){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new ae){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ae){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}};var Gi=class i extends Tn{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,a=t/2,o=Math.floor(n),c=Math.floor(s),l=o+1,f=c+1,m=e/o,u=t/c,h=[],_=[],E=[],p=[];for(let g=0;g<f;g++){let T=g*u-a;for(let D=0;D<l;D++){let A=D*m-r;_.push(A,-T,0),E.push(0,0,1),p.push(D/o),p.push(1-g/c)}}for(let g=0;g<c;g++)for(let T=0;T<o;T++){let D=T+l*g,A=T+l*(g+1),L=T+1+l*(g+1),w=T+1+l*g;h.push(D,A,w),h.push(A,L,w)}this.setIndex(h),this.setAttribute("position",new hn(_,3)),this.setAttribute("normal",new hn(E,3)),this.setAttribute("uv",new hn(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Ks=class i extends Tn{constructor(e=.5,t=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],c=[],l=[],f=[],m=e,u=(t-e)/s,h=new ae,_=new St;for(let E=0;E<=s;E++){for(let p=0;p<=n;p++){let g=r+p/n*a;h.x=m*Math.cos(g),h.y=m*Math.sin(g),c.push(h.x,h.y,h.z),l.push(0,0,1),_.x=(h.x/t+1)/2,_.y=(h.y/t+1)/2,f.push(_.x,_.y)}m+=u}for(let E=0;E<s;E++){let p=E*(n+1);for(let g=0;g<n;g++){let T=g+p,D=T,A=T+n+1,L=T+n+2,w=T+1;o.push(D,A,w),o.push(A,L,w)}}this.setIndex(o),this.setAttribute("position",new hn(c,3)),this.setAttribute("normal",new hn(l,3)),this.setAttribute("uv",new hn(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};function qi(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(ac(s))s.isRenderTargetTexture?(ht("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(ac(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function cn(i){let e={};for(let t=0;t<i.length;t++){let n=qi(i[t]);for(let s in n)e[s]=n[s]}return e}function ac(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function su(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function _l(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Mt.workingColorSpace}var Jc={clone:qi,merge:cn},ru=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,au=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Cn=class extends Ti{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ru,this.fragmentShader=au,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=qi(e.uniforms),this.uniformsGroups=su(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?t.uniforms[s]={type:"t",value:a.toJSON(e).uuid}:a&&a.isColor?t.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?t.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?t.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?t.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?t.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?t.uniforms[s]={type:"m4",value:a.toArray()}:t.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new It().setHex(s.value);break;case"v2":this.uniforms[n].value=new St().fromArray(s.value);break;case"v3":this.uniforms[n].value=new ae().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Gt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new dt().fromArray(s.value);break;case"m4":this.uniforms[n].value=new zt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},ea=class extends Cn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var ta=class extends Ti{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Dc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},na=class extends Ti{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function os(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function Nr(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var Ci=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let a;t:{i:if(!(e<s)){for(let o=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=t[++n],e<s)break e}a=t.length;break t}if(!(e>=r)){let o=t[1];e<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}a=n,n=0;break t}break n}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let a=0;a!==s;++a)t[a]=n[r+a];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ia=class extends Ci{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Fo,endingEnd:Fo}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,a=e+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Oo:r=e,o=2*t-n;break;case zo:r=s.length-2,o=t+s[r]-s[r+1];break;default:r=e,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Oo:a=e,c=2*n-t;break;case zo:a=1,c=n+s[1]-s[0];break;default:a=e-1,c=t}let l=(n-t)*.5,f=this.valueSize;this._weightPrev=l/(t-o),this._weightNext=l/(c-n),this._offsetPrev=r*f,this._offsetNext=a*f}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,f=this._offsetPrev,m=this._offsetNext,u=this._weightPrev,h=this._weightNext,_=(n-t)/(s-t),E=_*_,p=E*_,g=-u*p+2*u*E-u*_,T=(1+u)*p+(-1.5-2*u)*E+(-.5+u)*_+1,D=(-1-h)*p+(1.5+h)*E+.5*_,A=h*p-h*E;for(let L=0;L!==o;++L)r[L]=g*a[f+L]+T*a[l+L]+D*a[c+L]+A*a[m+L];return r}},sa=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,f=(n-t)/(s-t),m=1-f;for(let u=0;u!==o;++u)r[u]=a[l+u]*m+a[c+u]*f;return r}},ra=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},aa=class extends Ci{interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=e*o,l=c-o,f=this.inTangents,m=this.outTangents;if(!f||!m){let _=(n-t)/(s-t),E=1-_;for(let p=0;p!==o;++p)r[p]=a[l+p]*E+a[c+p]*_;return r}let u=o*2,h=e-1;for(let _=0;_!==o;++_){let E=a[l+_],p=a[c+_],g=h*u+_*2,T=m[g],D=m[g+1],A=e*u+_*2,L=f[A],w=f[A+1],x=lu(n,t,T,L,s);r[_]=$c(x,E,D,w,p)}return r}};function $c(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function ou(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function lu(i,e,t,n,s){let r=(i-e)/(s-e);for(let a=0;a<8;a++){let o=$c(r,e,t,n,s)-i;if(Math.abs(o)<1e-10)break;let c=ou(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Sn=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=os(t,this.TimeBufferType),this.values=os(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:os(e.times,Array),values:os(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),Nr(e.settings)&&(n.settings={inTangents:os(e.settings.inTangents,Array),outTangents:os(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ra(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new sa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ia(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new aa(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Os:t=this.InterpolantFactoryMethodDiscrete;break;case qr:t=this.InterpolantFactoryMethodLinear;break;case Fr:t=this.InterpolantFactoryMethodSmooth;break;case Uo:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ht("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Os;case this.InterpolantFactoryMethodLinear:return qr;case this.InterpolantFactoryMethodSmooth:return Fr;case this.InterpolantFactoryMethodBezier:return Uo}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;Nr(this.settings)&&(oc(this.settings.inTangents,e),oc(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;Nr(this.settings)&&(lc(this.settings.inTangents,e),lc(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<e;)++r;for(;a!==-1&&n[a]>t;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(ut("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(ut("KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){ut("KeyframeTrack: Time is not a valid number.",this,o,c),e=!1;break}if(a!==null&&a>c){ut("KeyframeTrack: Out of order keys.",this,o,c,a),e=!1;break}a=c}if(s!==void 0&&Fh(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){ut("KeyframeTrack: Value is not a valid number.",this,o,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Fr,r=e.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=e[o],f=e[o+1];if(l!==f&&(o!==1||l!==e[0]))if(s)c=!0;else{let m=o*n,u=m-n,h=m+n;for(let _=0;_!==n;++_){let E=t[m+_];if(E!==t[u+_]||E!==t[h+_]){c=!0;break}}}if(c){if(o!==a){e[a]=e[o];let m=o*n,u=a*n;for(let h=0;h!==n;++h)t[u+h]=t[m+h]}++a}}if(r>0){e[a]=e[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)t[c+l]=t[o+l];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,Nr(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function oc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function lc(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}Sn.prototype.ValueTypeName="";Sn.prototype.TimeBufferType=Float32Array;Sn.prototype.ValueBufferType=Float32Array;Sn.prototype.DefaultInterpolation=qr;var Ri=class extends Sn{constructor(e,t,n){super(e,t,n)}};Ri.prototype.ValueTypeName="bool";Ri.prototype.ValueBufferType=Array;Ri.prototype.DefaultInterpolation=Os;Ri.prototype.InterpolantFactoryMethodLinear=void 0;Ri.prototype.InterpolantFactoryMethodSmooth=void 0;var oa=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};oa.prototype.ValueTypeName="color";var la=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};la.prototype.ValueTypeName="number";var ca=class extends Ci{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-t)/(s-t),l=e*o;for(let f=l+o;l!==f;l+=4)Qn.slerpFlat(r,0,a,l-o,a,l,c);return r}},js=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new ca(this.times,this.values,this.getValueSize(),e)}};js.prototype.ValueTypeName="quaternion";js.prototype.InterpolantFactoryMethodSmooth=void 0;var Pi=class extends Sn{constructor(e,t,n){super(e,t,n)}};Pi.prototype.ValueTypeName="string";Pi.prototype.ValueBufferType=Array;Pi.prototype.DefaultInterpolation=Os;Pi.prototype.InterpolantFactoryMethodLinear=void 0;Pi.prototype.InterpolantFactoryMethodSmooth=void 0;var ha=class extends Sn{constructor(e,t,n,s){super(e,t,n,s)}};ha.prototype.ValueTypeName="vector";var ua=class{constructor(e,t,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(f){o++,r===!1&&s.onStart!==void 0&&s.onStart(f,a,o),r=!0},this.itemEnd=function(f){a++,s.onProgress!==void 0&&s.onProgress(f,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(f){s.onError!==void 0&&s.onError(f)},this.resolveURL=function(f){return f=f.normalize("NFC"),c?c(f):f},this.setURLModifier=function(f){return c=f,this},this.addHandler=function(f,m){return l.push(f,m),this},this.removeHandler=function(f){let m=l.indexOf(f);return m!==-1&&l.splice(m,2),this},this.getHandler=function(f){for(let m=0,u=l.length;m<u;m+=2){let h=l[m],_=l[m+1];if(h.global&&(h.lastIndex=0),h.test(f))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Kc=new ua,fa=class{constructor(e){this.manager=e!==void 0?e:Kc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};fa.DEFAULT_MATERIAL_NAME="__DEFAULT";var Dr=new ae,Ur=new Qn,$n=new ae,Qs=class extends yn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new zt,this.projectionMatrix=new zt,this.projectionMatrixInverse=new zt,this.coordinateSystem=An,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Dr,Ur,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Dr,Ur,$n.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Dr,Ur,$n),$n.x===1&&$n.y===1&&$n.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Dr,Ur,$n.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},bi=new ae,cc=new St,hc=new St,ln=class extends Qs{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Yr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ho*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Yr*2*Math.atan(Math.tan(ho*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){bi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(bi.x,bi.y).multiplyScalar(-e/bi.z),bi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(bi.x,bi.y).multiplyScalar(-e/bi.z)}getViewSize(e,t){return this.getViewBounds(e,cc,hc),t.subVectors(hc,cc)}setViewOffset(e,t,n,s,r,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ho*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,t-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}};var Ms=class extends Qs{constructor(e=-1,t=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,a=n+e,o=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,f=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=f*this.view.offsetY,c=o-f*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}};var ls=-90,cs=1,Ss=class extends yn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new ln(ls,cs,e,t);s.layers=this.layers,this.add(s);let r=new ln(ls,cs,e,t);r.layers=this.layers,this.add(r);let a=new ln(ls,cs,e,t);a.layers=this.layers,this.add(a);let o=new ln(ls,cs,e,t);o.layers=this.layers,this.add(o);let c=new ln(ls,cs,e,t);c.layers=this.layers,this.add(c);let l=new ln(ls,cs,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,a,o,c]=t;for(let l of t)this.remove(l);if(e===An)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===Bs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,f]=this.children,m=e.getRenderTarget(),u=e.getActiveCubeFace(),h=e.getActiveMipmapLevel(),_=e.xr.enabled;e.xr.enabled=!1;let E=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;e.isWebGLRenderer===!0?p=e.state.buffers.depth.getReversed():p=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=E,e.setRenderTarget(n,5,s),p&&e.autoClear===!1&&e.clearDepth(),e.render(t,f),e.setRenderTarget(m,u,h),e.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},da=class extends ln{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var yl="\\[\\]\\.:\\/",cu=new RegExp("["+yl+"]","g"),Ml="[^"+yl+"]",hu="[^"+yl.replace("\\.","")+"]",uu=/((?:WC+[\/:])*)/.source.replace("WC",Ml),fu=/(WCOD+)?/.source.replace("WCOD",hu),du=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ml),pu=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ml),mu=new RegExp("^"+uu+fu+du+pu+"$"),gu=["material","materials","bones","map"],ko=class{constructor(e,t,n){let s=n||Vt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Vt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(cu,"")}static parseTrackName(e){let t=mu.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);gu.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===t||o.uuid===t)return o;let c=n(o.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){ht("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){ut("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){ut("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let f=0;f<e.length;f++)if(e[f].name===l){l=f;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){ut("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){ut("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){ut("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){ut("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let a=e[s];if(a===void 0){let l=t.nodeName;ut("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let o=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?o=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){ut("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Vt.Composite=ko;Vt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Vt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Vt.prototype.GetterByBindingType=[Vt.prototype._getValue_direct,Vt.prototype._getValue_array,Vt.prototype._getValue_arrayElement,Vt.prototype._getValue_toArray];Vt.prototype.SetterByBindingTypeAndVersioning=[[Vt.prototype._setValue_direct,Vt.prototype._setValue_direct_setNeedsUpdate,Vt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_array,Vt.prototype._setValue_array_setNeedsUpdate,Vt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_arrayElement,Vt.prototype._setValue_arrayElement_setNeedsUpdate,Vt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Vt.prototype._setValue_fromArray,Vt.prototype._setValue_fromArray_setNeedsUpdate,Vt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var hg=new Float32Array(1);var uc=new zt,er=class{constructor(e,t,n=0,s=1/0){this.ray=new vs(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new ms,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):ut("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return uc.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(uc),this}intersectObject(e,t=!0,n=[]){return Vo(e,this,n,t),n.sort(fc),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Vo(e[s],this,n,t);return n.sort(fc),n}};function fc(i,e){return i.distance-e.distance}function Vo(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Vo(r[a],e,t,!0)}}var Tl=class Tl{constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};Tl.prototype.isMatrix2=!0;var Go=Tl;function Sl(i,e,t,n){let s=xu(n);switch(t){case ll:return i*e;case hl:return i*e/s.components*s.byteLength;case wa:return i*e/s.components*s.byteLength;case Li:return i*e*2/s.components*s.byteLength;case Aa:return i*e*2/s.components*s.byteLength;case cl:return i*e*3/s.components*s.byteLength;case Xn:return i*e*4/s.components*s.byteLength;case Ea:return i*e*4/s.components*s.byteLength;case ir:case sr:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case rr:case ar:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ca:case Pa:return Math.max(i,16)*Math.max(e,8)/4;case Ta:case Ra:return Math.max(i,8)*Math.max(e,8)/2;case Ia:case La:case Da:case Ua:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Na:case or:case Fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case za:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Ba:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case ka:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Va:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Ga:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Ha:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Wa:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Xa:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case qa:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Ya:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Za:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Ja:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case $a:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Ka:case ja:case Qa:return Math.ceil(i/4)*Math.ceil(e/4)*16;case eo:case to:return Math.ceil(i/4)*Math.ceil(e/4)*8;case lr:case no:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function xu(i){switch(i){case bn:case sl:return{byteLength:1,components:1};case Es:case rl:case Wn:return{byteLength:2,components:1};case Sa:case ba:return{byteLength:2,components:4};case Gn:case Ma:case Hn:return{byteLength:4,components:1};case al:case ol:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?ht("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function _h(){let i=null,e=!1,t=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),t(r,a)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function _u(i){let e=new WeakMap;function t(o,c){let l=o.array,f=o.usage,m=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,f),o.onUploadCallback();let h;if(l instanceof Float32Array)h=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)h=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?h=i.HALF_FLOAT:h=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)h=i.SHORT;else if(l instanceof Uint32Array)h=i.UNSIGNED_INT;else if(l instanceof Int32Array)h=i.INT;else if(l instanceof Int8Array)h=i.BYTE;else if(l instanceof Uint8Array)h=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)h=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:h,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:m}}function n(o,c,l){let f=c.array,m=c.updateRanges;if(i.bindBuffer(l,o),m.length===0)i.bufferSubData(l,0,f);else{m.sort((h,_)=>h.start-_.start);let u=0;for(let h=1;h<m.length;h++){let _=m[u],E=m[h];E.start<=_.start+_.count+1?_.count=Math.max(_.count,E.start+E.count-_.start):(++u,m[u]=E)}m.length=u+1;for(let h=0,_=m.length;h<_;h++){let E=m[h];i.bufferSubData(l,E.start*f.BYTES_PER_ELEMENT,f,E.start,E.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),e.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=e.get(o);c&&(i.deleteBuffer(c.buffer),e.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let f=e.get(o);(!f||f.version<o.version)&&e.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=e.get(o);if(l===void 0)e.set(o,t(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var yu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Mu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Su=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,bu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,wu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Au=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Eu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Tu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Cu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Ru=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Pu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Iu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Lu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Nu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Du=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Uu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Fu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ou=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Bu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,ku=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Vu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Gu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Hu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Wu=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Xu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,qu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zu=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ju="gl_FragColor = linearToOutputTexel( gl_FragColor );",$u=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Ku=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,ju=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Qu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,ef=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,tf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,nf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,af=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,of=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,cf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,hf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,uf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,ff=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,df=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,pf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,mf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,gf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,xf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,vf=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,_f=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,yf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Mf=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Sf=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,bf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,wf=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Af=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ef=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Tf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Cf=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Rf=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Pf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,If=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Lf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Nf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Df=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Uf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ff=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Of=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Bf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,kf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Hf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Wf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Xf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Zf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Jf=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,$f=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Kf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,jf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Qf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ed=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,td=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,nd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,id=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,sd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,rd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,ad=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,od=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,ld=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,cd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,hd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,ud=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,dd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,pd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,md=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,gd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,xd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,vd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,_d=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,yd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Md=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Sd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,bd=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ad=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ed=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Td=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Cd=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Rd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Pd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Id=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ld=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Nd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Dd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Ud=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Fd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Od=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Bd=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Vd=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Gd=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hd=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wd=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Xd=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qd=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yd=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zd=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Jd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$d=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Kd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jd=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Qd=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,_t={alphahash_fragment:yu,alphahash_pars_fragment:Mu,alphamap_fragment:Su,alphamap_pars_fragment:bu,alphatest_fragment:wu,alphatest_pars_fragment:Au,aomap_fragment:Eu,aomap_pars_fragment:Tu,batching_pars_vertex:Cu,batching_vertex:Ru,begin_vertex:Pu,beginnormal_vertex:Iu,bsdfs:Lu,iridescence_fragment:Nu,bumpmap_pars_fragment:Du,clipping_planes_fragment:Uu,clipping_planes_pars_fragment:Fu,clipping_planes_pars_vertex:Ou,clipping_planes_vertex:zu,color_fragment:Bu,color_pars_fragment:ku,color_pars_vertex:Vu,color_vertex:Gu,common:Hu,defaultnormal_vertex:Wu,displacementmap_pars_vertex:Xu,displacementmap_vertex:qu,emissivemap_fragment:Yu,emissivemap_pars_fragment:Zu,colorspace_fragment:Ju,colorspace_pars_fragment:$u,envmap_fragment:Ku,envmap_common_pars_fragment:ju,envmap_pars_fragment:Qu,envmap_pars_vertex:ef,envmap_physical_pars_fragment:ff,envmap_vertex:tf,fog_vertex:nf,fog_pars_vertex:sf,fog_fragment:rf,fog_pars_fragment:af,gradientmap_pars_fragment:of,lightmap_pars_fragment:lf,lights_lambert_fragment:cf,lights_lambert_pars_fragment:hf,lights_pars_begin:uf,lights_toon_fragment:df,lights_toon_pars_fragment:pf,lights_phong_fragment:mf,lights_phong_pars_fragment:gf,lights_physical_fragment:xf,lights_physical_pars_fragment:vf,lights_fragment_begin:_f,lights_fragment_maps:yf,lights_fragment_end:Mf,lightprobes_pars_fragment:Sf,logdepthbuf_fragment:bf,logdepthbuf_pars_fragment:wf,logdepthbuf_pars_vertex:Af,logdepthbuf_vertex:Ef,map_fragment:Tf,map_pars_fragment:Cf,map_particle_fragment:Rf,map_particle_pars_fragment:Pf,metalnessmap_fragment:If,metalnessmap_pars_fragment:Lf,morphinstance_vertex:Nf,morphcolor_vertex:Df,morphnormal_vertex:Uf,morphtarget_pars_vertex:Ff,morphtarget_vertex:Of,normal_fragment_begin:zf,normal_fragment_maps:Bf,normal_pars_fragment:kf,normal_pars_vertex:Vf,normal_vertex:Gf,normalmap_pars_fragment:Hf,clearcoat_normal_fragment_begin:Wf,clearcoat_normal_fragment_maps:Xf,clearcoat_pars_fragment:qf,iridescence_pars_fragment:Yf,opaque_fragment:Zf,packing:Jf,premultiplied_alpha_fragment:$f,project_vertex:Kf,dithering_fragment:jf,dithering_pars_fragment:Qf,roughnessmap_fragment:ed,roughnessmap_pars_fragment:td,shadowmap_pars_fragment:nd,shadowmap_pars_vertex:id,shadowmap_vertex:sd,shadowmask_pars_fragment:rd,skinbase_vertex:ad,skinning_pars_vertex:od,skinning_vertex:ld,skinnormal_vertex:cd,specularmap_fragment:hd,specularmap_pars_fragment:ud,tonemapping_fragment:fd,tonemapping_pars_fragment:dd,transmission_fragment:pd,transmission_pars_fragment:md,uv_pars_fragment:gd,uv_pars_vertex:xd,uv_vertex:vd,worldpos_vertex:_d,background_vert:yd,background_frag:Md,backgroundCube_vert:Sd,backgroundCube_frag:bd,cube_vert:wd,cube_frag:Ad,depth_vert:Ed,depth_frag:Td,distance_vert:Cd,distance_frag:Rd,equirect_vert:Pd,equirect_frag:Id,linedashed_vert:Ld,linedashed_frag:Nd,meshbasic_vert:Dd,meshbasic_frag:Ud,meshlambert_vert:Fd,meshlambert_frag:Od,meshmatcap_vert:zd,meshmatcap_frag:Bd,meshnormal_vert:kd,meshnormal_frag:Vd,meshphong_vert:Gd,meshphong_frag:Hd,meshphysical_vert:Wd,meshphysical_frag:Xd,meshtoon_vert:qd,meshtoon_frag:Yd,points_vert:Zd,points_frag:Jd,shadow_vert:$d,shadow_frag:Kd,sprite_vert:jd,sprite_frag:Qd},Je={common:{diffuse:{value:new It(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new dt},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new dt}},envmap:{envMap:{value:null},envMapRotation:{value:new dt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new dt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new dt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new dt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new dt},normalScale:{value:new St(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new dt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new dt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new dt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new dt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new It(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new It(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0},uvTransform:{value:new dt}},sprite:{diffuse:{value:new It(16777215)},opacity:{value:1},center:{value:new St(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new dt},alphaMap:{value:null},alphaMapTransform:{value:new dt},alphaTest:{value:0}}},ni={basic:{uniforms:cn([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.fog]),vertexShader:_t.meshbasic_vert,fragmentShader:_t.meshbasic_frag},lambert:{uniforms:cn([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,Je.lights,{emissive:{value:new It(0)},envMapIntensity:{value:1}}]),vertexShader:_t.meshlambert_vert,fragmentShader:_t.meshlambert_frag},phong:{uniforms:cn([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,Je.lights,{emissive:{value:new It(0)},specular:{value:new It(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:_t.meshphong_vert,fragmentShader:_t.meshphong_frag},standard:{uniforms:cn([Je.common,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.roughnessmap,Je.metalnessmap,Je.fog,Je.lights,{emissive:{value:new It(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:_t.meshphysical_vert,fragmentShader:_t.meshphysical_frag},toon:{uniforms:cn([Je.common,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.gradientmap,Je.fog,Je.lights,{emissive:{value:new It(0)}}]),vertexShader:_t.meshtoon_vert,fragmentShader:_t.meshtoon_frag},matcap:{uniforms:cn([Je.common,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,{matcap:{value:null}}]),vertexShader:_t.meshmatcap_vert,fragmentShader:_t.meshmatcap_frag},points:{uniforms:cn([Je.points,Je.fog]),vertexShader:_t.points_vert,fragmentShader:_t.points_frag},dashed:{uniforms:cn([Je.common,Je.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:_t.linedashed_vert,fragmentShader:_t.linedashed_frag},depth:{uniforms:cn([Je.common,Je.displacementmap]),vertexShader:_t.depth_vert,fragmentShader:_t.depth_frag},normal:{uniforms:cn([Je.common,Je.bumpmap,Je.normalmap,Je.displacementmap,{opacity:{value:1}}]),vertexShader:_t.meshnormal_vert,fragmentShader:_t.meshnormal_frag},sprite:{uniforms:cn([Je.sprite,Je.fog]),vertexShader:_t.sprite_vert,fragmentShader:_t.sprite_frag},background:{uniforms:{uvTransform:{value:new dt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:_t.background_vert,fragmentShader:_t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new dt}},vertexShader:_t.backgroundCube_vert,fragmentShader:_t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:_t.cube_vert,fragmentShader:_t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:_t.equirect_vert,fragmentShader:_t.equirect_frag},distance:{uniforms:cn([Je.common,Je.displacementmap,{referencePosition:{value:new ae},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:_t.distance_vert,fragmentShader:_t.distance_frag},shadow:{uniforms:cn([Je.lights,Je.fog,{color:{value:new It(0)},opacity:{value:1}}]),vertexShader:_t.shadow_vert,fragmentShader:_t.shadow_frag}};ni.physical={uniforms:cn([ni.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new dt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new dt},clearcoatNormalScale:{value:new St(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new dt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new dt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new dt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new dt},sheen:{value:0},sheenColor:{value:new It(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new dt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new dt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new dt},transmissionSamplerSize:{value:new St},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new dt},attenuationDistance:{value:0},attenuationColor:{value:new It(0)},specularColor:{value:new It(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new dt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new dt},anisotropyVector:{value:new St},anisotropyMap:{value:null},anisotropyMapTransform:{value:new dt}}]),vertexShader:_t.meshphysical_vert,fragmentShader:_t.meshphysical_frag};var io={r:0,b:0,g:0},ep=new zt,yh=new dt;yh.set(-1,0,0,0,1,0,0,0,1);function tp(i,e,t,n,s,r){let a=new It(0),o=s===!0?0:1,c,l,f=null,m=0,u=null;function h(T){let D=T.isScene===!0?T.background:null;if(D&&D.isTexture){let A=T.backgroundBlurriness>0;D=e.get(D,A)}return D}function _(T){let D=!1,A=h(T);A===null?p(a,o):A&&A.isColor&&(p(A,1),D=!0);let L=i.xr.getEnvironmentBlendMode();L==="additive"?t.buffers.color.setClear(0,0,0,1,r):L==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||D)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function E(T,D){let A=h(D);A&&A.isCubeTexture?(l===void 0&&(l=new Mn(new ys(1,1,1),new Cn({name:"BackgroundCubeMaterial",uniforms:qi(ni.backgroundCube.uniforms),vertexShader:ni.backgroundCube.vertexShader,fragmentShader:ni.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(L,w,x){this.matrixWorld.copyPosition(x.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=A,l.material.uniforms.backgroundBlurriness.value=D.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(ep.makeRotationFromEuler(D.backgroundRotation)).transpose(),A.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(yh),l.material.toneMapped=Mt.getTransfer(A.colorSpace)!==Nt,(f!==A||m!==A.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,f=A,m=A.version,u=i.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null)):A&&A.isTexture&&(c===void 0&&(c=new Mn(new Gi(2,2),new Cn({name:"BackgroundMaterial",uniforms:qi(ni.background.uniforms),vertexShader:ni.background.vertexShader,fragmentShader:ni.background.fragmentShader,side:Ii,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=A,c.material.uniforms.backgroundIntensity.value=D.backgroundIntensity,c.material.toneMapped=Mt.getTransfer(A.colorSpace)!==Nt,A.matrixAutoUpdate===!0&&A.updateMatrix(),c.material.uniforms.uvTransform.value.copy(A.matrix),(f!==A||m!==A.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,f=A,m=A.version,u=i.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function p(T,D){T.getRGB(io,_l(i)),t.buffers.color.setClear(io.r,io.g,io.b,D,r)}function g(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(T,D=1){a.set(T),o=D,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,p(a,o)},render:_,addToRenderList:E,dispose:g}}function np(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(z,Z,ee,N,K){let le=!1,ne=m(z,N,ee,Z);r!==ne&&(r=ne,l(r.object)),le=h(z,N,ee,K),le&&_(z,N,ee,K),K!==null&&e.update(K,i.ELEMENT_ARRAY_BUFFER),(le||a)&&(a=!1,A(z,Z,ee,N),K!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(K).buffer))}function c(){return i.createVertexArray()}function l(z){return i.bindVertexArray(z)}function f(z){return i.deleteVertexArray(z)}function m(z,Z,ee,N){let K=N.wireframe===!0,le=n[Z.id];le===void 0&&(le={},n[Z.id]=le);let ne=z.isInstancedMesh===!0?z.id:0,B=le[ne];B===void 0&&(B={},le[ne]=B);let G=B[ee.id];G===void 0&&(G={},B[ee.id]=G);let te=G[K];return te===void 0&&(te=u(c()),G[K]=te),te}function u(z){let Z=[],ee=[],N=[];for(let K=0;K<t;K++)Z[K]=0,ee[K]=0,N[K]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:Z,enabledAttributes:ee,attributeDivisors:N,object:z,attributes:{},index:null}}function h(z,Z,ee,N){let K=r.attributes,le=Z.attributes,ne=0,B=ee.getAttributes();for(let G in B)if(B[G].location>=0){let ue=K[G],ce=le[G];if(ce===void 0&&(G==="instanceMatrix"&&z.instanceMatrix&&(ce=z.instanceMatrix),G==="instanceColor"&&z.instanceColor&&(ce=z.instanceColor)),ue===void 0||ue.attribute!==ce||ce&&ue.data!==ce.data)return!0;ne++}return r.attributesNum!==ne||r.index!==N}function _(z,Z,ee,N){let K={},le=Z.attributes,ne=0,B=ee.getAttributes();for(let G in B)if(B[G].location>=0){let ue=le[G];ue===void 0&&(G==="instanceMatrix"&&z.instanceMatrix&&(ue=z.instanceMatrix),G==="instanceColor"&&z.instanceColor&&(ue=z.instanceColor));let ce={};ce.attribute=ue,ue&&ue.data&&(ce.data=ue.data),K[G]=ce,ne++}r.attributes=K,r.attributesNum=ne,r.index=N}function E(){let z=r.newAttributes;for(let Z=0,ee=z.length;Z<ee;Z++)z[Z]=0}function p(z){g(z,0)}function g(z,Z){let ee=r.newAttributes,N=r.enabledAttributes,K=r.attributeDivisors;ee[z]=1,N[z]===0&&(i.enableVertexAttribArray(z),N[z]=1),K[z]!==Z&&(i.vertexAttribDivisor(z,Z),K[z]=Z)}function T(){let z=r.newAttributes,Z=r.enabledAttributes;for(let ee=0,N=Z.length;ee<N;ee++)Z[ee]!==z[ee]&&(i.disableVertexAttribArray(ee),Z[ee]=0)}function D(z,Z,ee,N,K,le,ne){ne===!0?i.vertexAttribIPointer(z,Z,ee,K,le):i.vertexAttribPointer(z,Z,ee,N,K,le)}function A(z,Z,ee,N){E();let K=N.attributes,le=ee.getAttributes(),ne=Z.defaultAttributeValues;for(let B in le){let G=le[B];if(G.location>=0){let te=K[B];if(te===void 0&&(B==="instanceMatrix"&&z.instanceMatrix&&(te=z.instanceMatrix),B==="instanceColor"&&z.instanceColor&&(te=z.instanceColor)),te!==void 0){let ue=te.normalized,ce=te.itemSize,xe=e.get(te);if(xe===void 0)continue;let Y=xe.buffer,fe=xe.type,de=xe.bytesPerElement,he=fe===i.INT||fe===i.UNSIGNED_INT||te.gpuType===Ma;if(te.isInterleavedBufferAttribute){let ge=te.data,De=ge.isInterleavedBuffer===!0?ge.stride:ge.itemSize,lt=te.offset;if(ge.isInstancedInterleavedBuffer||ge.isInstancedBufferAttribute){for(let Me=0;Me<G.locationSize;Me++)g(G.location+Me,ge.meshPerAttribute);z.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let Me=0;Me<G.locationSize;Me++)p(G.location+Me);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let Me=0;Me<G.locationSize;Me++)D(G.location+Me,ce/G.locationSize,fe,ue,De*de,(lt+ce/G.locationSize*Me)*de,he)}else{if(te.isInstancedBufferAttribute){for(let ge=0;ge<G.locationSize;ge++)g(G.location+ge,te.meshPerAttribute);z.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=te.meshPerAttribute*te.count)}else for(let ge=0;ge<G.locationSize;ge++)p(G.location+ge);i.bindBuffer(i.ARRAY_BUFFER,Y);for(let ge=0;ge<G.locationSize;ge++)D(G.location+ge,ce/G.locationSize,fe,ue,ce*de,ce/G.locationSize*ge*de,he)}}else if(ne!==void 0){let ue=ne[B];if(ue!==void 0)switch(ue.length){case 2:i.vertexAttrib2fv(G.location,ue);break;case 3:i.vertexAttrib3fv(G.location,ue);break;case 4:i.vertexAttrib4fv(G.location,ue);break;default:i.vertexAttrib1fv(G.location,ue)}}}}T()}function L(){H();for(let z in n){let Z=n[z];for(let ee in Z){let N=Z[ee];for(let K in N){let le=N[K];for(let ne in le)f(le[ne].object),delete le[ne];delete N[K]}}delete n[z]}}function w(z){if(n[z.id]===void 0)return;let Z=n[z.id];for(let ee in Z){let N=Z[ee];for(let K in N){let le=N[K];for(let ne in le)f(le[ne].object),delete le[ne];delete N[K]}}delete n[z.id]}function x(z){for(let Z in n){let ee=n[Z];for(let N in ee){let K=ee[N];if(K[z.id]===void 0)continue;let le=K[z.id];for(let ne in le)f(le[ne].object),delete le[ne];delete K[z.id]}}}function S(z){for(let Z in n){let ee=n[Z],N=z.isInstancedMesh===!0?z.id:0,K=ee[N];if(K!==void 0){for(let le in K){let ne=K[le];for(let B in ne)f(ne[B].object),delete ne[B];delete K[le]}delete ee[N],Object.keys(ee).length===0&&delete n[Z]}}}function H(){P(),a=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:H,resetDefaultState:P,dispose:L,releaseStatesOfGeometry:w,releaseStatesOfObject:S,releaseStatesOfProgram:x,initAttributes:E,enableAttribute:p,disableUnusedAttributes:T}}function ip(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function a(c,l,f){f!==0&&(i.drawArraysInstanced(n,c,l,f),t.update(l,n,f))}function o(c,l,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,f);let u=0;for(let h=0;h<f;h++)u+=l[h];t.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function sp(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(x){return!(x!==Xn&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let S=x===Wn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(x!==bn&&x!==Hn&&!S&&n.convert(x)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",f=c(l);f!==l&&(ht("WebGLRenderer:",l,"not supported, using",f,"instead."),l=f);let m=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),u=t.logarithmicDepthBuffer===!0&&m===!1;t.reversedDepthBuffer===!0&&m===!1&&ht("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&m===!0&&ht("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),E=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),D=i.getParameter(i.MAX_VARYING_VECTORS),A=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),L=i.getParameter(i.MAX_SAMPLES),w=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:m,maxTextures:h,maxVertexTextures:_,maxTextureSize:E,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:T,maxVaryings:D,maxFragmentUniforms:A,maxSamples:L,samples:w}}function rp(i){let e=this,t=null,n=0,s=!1,r=!1,a=new Vn,o=new dt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(m,u){let h=m.length!==0||u||n!==0||s;return s=u,n=m.length,h},this.beginShadows=function(){r=!0,f(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(m,u){t=f(m,u,0)},this.setState=function(m,u,h){let _=m.clippingPlanes,E=m.clipIntersection,p=m.clipShadows,g=i.get(m);if(!s||_===null||_.length===0||r&&!p)r?f(null):l();else{let T=r?0:n,D=T*4,A=g.clippingState||null;c.value=A,A=f(_,u,D,h);for(let L=0;L!==D;++L)A[L]=t[L];g.clippingState=A,this.numIntersection=E?this.numPlanes:0,this.numPlanes+=T}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function f(m,u,h,_){let E=m!==null?m.length:0,p=null;if(E!==0){if(p=c.value,_!==!0||p===null){let g=h+E*4,T=u.matrixWorldInverse;o.getNormalMatrix(T),(p===null||p.length<g)&&(p=new Float32Array(g));for(let D=0,A=h;D!==E;++D,A+=4)a.copy(m[D]).applyMatrix4(T,o),a.normal.toArray(p,A),p[A+3]=a.constant}c.value=p,c.needsUpdate=!0}return e.numPlanes=E,e.numIntersection=0,p}}var fr=class extends fn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Xs(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ys(5,5,5),r=new Cn({name:"CubemapFromEquirect",uniforms:qi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Hi});r.uniforms.tEquirect.value=t;let a=new Mn(s,r),o=t.minFilter;return t.minFilter===Pn&&(t.minFilter=un),new Ss(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,s);e.setRenderTarget(r)}},jc=256,ap=3,op=20,Mh=256,Sh=16,lp=3,cp=new ae,hp=new It,ro=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ss(1,10,null),this._boxMesh=new Mn(new ys(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:a=256,position:o=cp}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),f=this._getSourceTarget(!0);t>0&&(f.texture.mipmapsAutoUpdate=!1);let m=c.autoClear,u=c.autoClearColor,h=c.autoClearDepth,_=c.autoClearStencil,E=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,E===null&&(e.background=c.getClearColor(hp));let p=new Ss(n,s,f);return p.position.copy(o),p.update(c,e),c.autoClear=m,c.autoClearColor=u,c.autoClearDepth=h,c.autoClearStencil=_,e.background=E,t>0&&(f.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=th(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=eh(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(jc,Yc(e))}_fromTexture(e,t){e.mapping===Wi||e.mapping===As?this._setSize(e.image.length===0?jc:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Qc(e,!1,!1),n=Math.log2(e)-ap;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Qc(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Wi||e.mapping===As?(this._cubemapMaterial===null&&(this._cubemapMaterial=th()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=eh()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=up(),this._integrationMaterial=fp());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Sh);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-lp)r.roughness.value=o,this._renderCube(e,a,this._integrationMaterial);else{let c=o>0?Math.log2(t)+.5*Math.log2(6/(Mh*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(e,a,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=dp());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function Qc(i,e,t){return new fr(i,{minFilter:Pn,generateMipmaps:e,type:Wn,colorSpace:Bi,depthBuffer:t})}function dr(i,e,t){return new Cn({name:i,uniforms:e,vertexShader:_t.cube_vert,fragmentShader:t,side:dn,blending:Hi,depthTest:!1,depthWrite:!1})}function up(){return dr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Mh}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function fp(){return dr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Sh}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function dp(){return dr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${op}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function eh(){return dr("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function th(){return dr("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function pp(i){let e=new WeakMap,t=new WeakMap,n=null;function s(u,h=!1){return u==null?null:h?a(u):r(u)}function r(u){if(u&&u.isTexture){let h=u.mapping;if(h===va||h===_a)if(e.has(u)){let _=e.get(u).texture;return o(_,u.mapping)}else{let _=u.image;if(_&&_.height>0){let E=new fr(_.height);return E.fromEquirectangularTexture(i,u),e.set(u,E),u.addEventListener("dispose",l),o(E.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let h=u.mapping,_=h===va||h===_a,E=h===Wi||h===As;if(_||E){let p=t.get(u),g=p!==void 0?p.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new ro(i)),p=_?n.fromEquirectangular(u,p):n.fromCubemap(u,p),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),p.texture;if(p!==void 0)return p.texture;{let T=u.image;return _&&T&&T.height>0||E&&T&&c(T)?(n===null&&(n=new ro(i)),p=_?n.fromEquirectangular(u):n.fromCubemap(u),p.texture.pmremVersion=u.pmremVersion,t.set(u,p),u.addEventListener("dispose",f),p.texture):null}}}return u}function o(u,h){return h===va?u.mapping=Wi:h===_a&&(u.mapping=As),u}function c(u){let h=0,_=6;for(let E=0;E<_;E++)u[E]!==void 0&&h++;return h===_}function l(u){let h=u.target;h.removeEventListener("dispose",l);let _=e.get(h);_!==void 0&&(e.delete(h),_.dispose())}function f(u){let h=u.target;h.removeEventListener("dispose",f);let _=t.get(h);_!==void 0&&(t.delete(h),_.dispose())}function m(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:m}}function mp(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Fs("WebGLRenderer: "+n+" extension not supported."),s}}}function gp(i,e,t,n){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){c(_.target)}function c(_){_.index!==null&&e.remove(_.index);for(let p in _.attributes)e.remove(_.attributes[p]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let E=r.get(_);E&&(e.remove(E),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,t.memory.geometries--}function l(_,E){return s[E.id]!==void 0||(E.addEventListener("dispose",o),s[E.id]=new WeakRef(E),a.register(E,E.id,E),t.memory.geometries++),E}function f(_){let E=_.attributes;for(let p in E)e.update(E[p],i.ARRAY_BUFFER)}function m(_){let E=_.index,p=_.attributes.position,g=0;if(p===void 0)return;let T=E!==null?E.array.length:p.array.length/3-1,D=p.count>=65535?Hs:Gs,A=new D(Math.ceil(T/3)*6,1),L=A.array;if(E!==null){let x=E.array;g=E.version;for(let S=0,H=0;S<T;S+=3){let P=x[S+0],z=x[S+1],Z=x[S+2];L[H++]=P,L[H++]=z,L[H++]=z,L[H++]=Z,L[H++]=Z,L[H++]=P}}else{g=p.version;for(let x=0,S=0;x<T;x+=3){let H=x+0,P=x+1,z=x+2;L[S++]=H,L[S++]=P,L[S++]=P,L[S++]=z,L[S++]=z,L[S++]=H}}A.version=g;let w=r.get(_);w&&e.remove(w),r.set(_,A)}function u(_){let E=r.get(_);if(E){let p=_.index;p!==null&&E.version<p.version&&m(_)}else m(_);return r.get(_)}function h(){for(let _ in s){let E=s[_].deref();E!==void 0&&c(E)}}return{get:l,update:f,getWireframeAttribute:u,dispose:h}}function xp(i,e,t){let n;function s(m){n=m}let r,a;function o(m){r=m.type,a=m.bytesPerElement}function c(m,u){i.drawElements(n,u,r,m*a),t.update(u,n,1)}function l(m,u,h){h!==0&&(i.drawElementsInstanced(n,u,r,m*a,h),t.update(u,n,h))}function f(m,u,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,m,0,h);let E=0;for(let p=0;p<h;p++)E+=u[p];t.update(E,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=f}function vp(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(t.calls++,a){case i.TRIANGLES:t.triangles+=o*(r/3);break;case i.LINES:t.lines+=o*(r/2);break;case i.LINE_STRIP:t.lines+=o*(r-1);break;case i.LINE_LOOP:t.lines+=o*r;break;case i.POINTS:t.points+=o*r;break;default:ut("WebGLInfo: Unknown draw mode:",a);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function _p(i,e,t){let n=new WeakMap,s=new Gt;function r(a,o,c){let l=a.morphTargetInfluences,f=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,m=f!==void 0?f.length:0,u=n.get(o);if(u===void 0||u.count!==m){let H=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",H)};u!==void 0&&u.texture.dispose();let h=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,E=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],T=o.morphAttributes.color||[],D=0;h===!0&&(D=1),_===!0&&(D=2),E===!0&&(D=3);let A=o.attributes.position.count*D,L=1;A>e.maxTextureSize&&(L=Math.ceil(A/e.maxTextureSize),A=e.maxTextureSize);let w=new Float32Array(A*L*4*m),x=new Vs(w,A,L,m);x.type=Hn,x.needsUpdate=!0;let S=D*4;for(let P=0;P<m;P++){let z=p[P],Z=g[P],ee=T[P],N=A*L*4*P;for(let K=0;K<z.count;K++){let le=K*S;h===!0&&(s.fromBufferAttribute(z,K),w[N+le+0]=s.x,w[N+le+1]=s.y,w[N+le+2]=s.z,w[N+le+3]=0),_===!0&&(s.fromBufferAttribute(Z,K),w[N+le+4]=s.x,w[N+le+5]=s.y,w[N+le+6]=s.z,w[N+le+7]=0),E===!0&&(s.fromBufferAttribute(ee,K),w[N+le+8]=s.x,w[N+le+9]=s.y,w[N+le+10]=s.z,w[N+le+11]=ee.itemSize===4?s.w:1)}}u={count:m,texture:x,size:new St(A,L)},n.set(o,u),o.addEventListener("dispose",H)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,t);else{let h=0;for(let E=0;E<l.length;E++)h+=l[E];let _=o.morphTargetsRelative?1:1-h;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function yp(i,e,t,n,s){let r=new WeakMap;function a(l){let f=s.render.frame,m=l.geometry,u=e.get(l,m);if(r.get(u)!==f&&(e.update(u),r.set(u,f)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==f&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,f))),l.isSkinnedMesh){let h=l.skeleton;r.get(h)!==f&&(h.update(),r.set(h,f))}return u}function o(){r=new WeakMap}function c(l){let f=l.target;f.removeEventListener("dispose",c),n.releaseStatesOfObject(f),t.remove(f.instanceMatrix),f.instanceColor!==null&&t.remove(f.instanceColor)}return{update:a,dispose:o}}var Mp={[$o]:"LINEAR_TONE_MAPPING",[Ko]:"REINHARD_TONE_MAPPING",[jo]:"CINEON_TONE_MAPPING",[Qo]:"ACES_FILMIC_TONE_MAPPING",[tl]:"AGX_TONE_MAPPING",[nl]:"NEUTRAL_TONE_MAPPING",[el]:"CUSTOM_TONE_MAPPING"};function Sp(i,e,t,n,s,r){let a=new fn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,f=new Tn;f.setAttribute("position",new hn([-1,3,0,-1,-1,0,3,-1,0],3)),f.setAttribute("uv",new hn([0,2,0,0,2,0],2));let m=new ea({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Mn(f,m),h=new Ms(-1,1,1,-1,0,1),_=null,E=null,p=!1,g,T=null,D=[],A=!1;this.setSize=function(L,w){a.setSize(L,w),o!==null&&o.setSize(L,w),c!==null&&c.setSize(L,w);for(let x=0;x<D.length;x++){let S=D[x];S.setSize&&S.setSize(L,w)}},this.setEffects=function(L){D=L,A=D.length>0&&D[0].isRenderPass===!0;let w=a.width,x=a.height;D.length>0&&o===null&&(o=new fn(w,x,{type:Wn,depthBuffer:!1,stencilBuffer:!1}),c=new fn(w,x,{type:Wn,depthBuffer:!1,stencilBuffer:!1}));let S=s===!0&&D.some(H=>H.needsDepthTexture===!0);S!==(a.depthTexture!==null)&&(S===!0&&l===null&&(l=new pi(w,x),r===!0&&(l.format=gi,l.type=Xi)),a.dispose(),a.depthTexture=S?l:null,a.resolveDepthBuffer=S,a.storeMultisampledDepthBuffer=S);for(let H=0;H<D.length;H++){let P=D[H];P.setSize&&P.setSize(w,x),S&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(L,w){if(p||L.toneMapping===ei&&D.length===0)return!1;if(T=w,w!==null){let x=w.width,S=w.height;(a.width!==x||a.height!==S)&&this.setSize(x,S)}return A===!1&&L.setRenderTarget(a),g=L.toneMapping,L.toneMapping=ei,!0},this.hasRenderPass=function(){return A},this.end=function(L,w){L.toneMapping=g,p=!0;let x=a,S=o;for(let H=0;H<D.length;H++){let P=D[H];P.enabled!==!1&&(P.render(L,S,x,w),P.needsSwap!==!1&&(x=S,S=S===o?c:o))}if(_!==L.outputColorSpace||E!==L.toneMapping){_=L.outputColorSpace,E=L.toneMapping,m.defines={},Mt.getTransfer(_)===Nt&&(m.defines.SRGB_TRANSFER="");let H=Mp[E];H&&(m.defines[H]=""),m.needsUpdate=!0}m.uniforms.tDiffuse.value=x.texture,L.setRenderTarget(T),L.render(u,h),T=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),f.dispose(),m.dispose()}}var bh=new sn,wh=new pi(1,1),Ah=new qs(1),Eh=new Vs,Th=new $r,Ch=new Xs,nh=[],ih=[],sh=new Float32Array(16),rh=new Float32Array(9),ah=new Float32Array(4);function Cs(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=nh[s];if(r===void 0&&(r=new Float32Array(s),nh[s]=r),e!==0){n.toArray(r,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(r,o)}return r}function Qt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function en(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function oo(i,e){let t=ih[e];t===void 0&&(t=new Int32Array(e),ih[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function bp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function wp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;i.uniform2fv(this.addr,e),en(t,e)}}function Ap(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Qt(t,e))return;i.uniform3fv(this.addr,e),en(t,e)}}function Ep(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;i.uniform4fv(this.addr,e),en(t,e)}}function Tp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Qt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,n))return;ah.set(n),i.uniformMatrix2fv(this.addr,!1,ah),en(t,n)}}function Cp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Qt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,n))return;rh.set(n),i.uniformMatrix3fv(this.addr,!1,rh),en(t,n)}}function Rp(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(Qt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),en(t,e)}else{if(Qt(t,n))return;sh.set(n),i.uniformMatrix4fv(this.addr,!1,sh),en(t,n)}}function Pp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function Ip(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;i.uniform2iv(this.addr,e),en(t,e)}}function Lp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Qt(t,e))return;i.uniform3iv(this.addr,e),en(t,e)}}function Np(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;i.uniform4iv(this.addr,e),en(t,e)}}function Dp(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Up(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Qt(t,e))return;i.uniform2uiv(this.addr,e),en(t,e)}}function Fp(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Qt(t,e))return;i.uniform3uiv(this.addr,e),en(t,e)}}function Op(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Qt(t,e))return;i.uniform4uiv(this.addr,e),en(t,e)}}function lo(i){return i.version===0&&(i.compareFunction=pl,i.needsUpdate=!0),i}function zp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=lo(wh):r=bh,t.setTexture2D(e||r,s)}function Bp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Th,s)}function kp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=lo(Ah):r=Ch,t.setTextureCube(e||r,s)}function Vp(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Eh,s)}function Gp(i){switch(i){case 5126:return bp;case 35664:return wp;case 35665:return Ap;case 35666:return Ep;case 35674:return Tp;case 35675:return Cp;case 35676:return Rp;case 5124:case 35670:return Pp;case 35667:case 35671:return Ip;case 35668:case 35672:return Lp;case 35669:case 35673:return Np;case 5125:return Dp;case 36294:return Up;case 36295:return Fp;case 36296:return Op;case 35678:case 36198:case 36298:case 36306:case 35682:return zp;case 35679:case 36299:case 36307:return Bp;case 35680:case 36300:case 36308:case 36293:return kp;case 36289:case 36303:case 36311:case 36292:return Vp}}function Hp(i,e){i.uniform1fv(this.addr,e)}function Wp(i,e){let t=Cs(e,this.size,2);i.uniform2fv(this.addr,t)}function Xp(i,e){let t=Cs(e,this.size,3);i.uniform3fv(this.addr,t)}function qp(i,e){let t=Cs(e,this.size,4);i.uniform4fv(this.addr,t)}function Yp(i,e){let t=Cs(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Zp(i,e){let t=Cs(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Jp(i,e){let t=Cs(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function $p(i,e){i.uniform1iv(this.addr,e)}function Kp(i,e){i.uniform2iv(this.addr,e)}function jp(i,e){i.uniform3iv(this.addr,e)}function Qp(i,e){i.uniform4iv(this.addr,e)}function em(i,e){i.uniform1uiv(this.addr,e)}function tm(i,e){i.uniform2uiv(this.addr,e)}function nm(i,e){i.uniform3uiv(this.addr,e)}function im(i,e){i.uniform4uiv(this.addr,e)}function sm(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Qt(n,r)||(i.uniform1iv(this.addr,r),en(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=lo(wh):a=bh;for(let o=0;o!==s;++o)t.setTexture2D(e[o]||a,r[o])}function rm(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Qt(n,r)||(i.uniform1iv(this.addr,r),en(n,r));for(let a=0;a!==s;++a)t.setTexture3D(e[a]||Th,r[a])}function am(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Qt(n,r)||(i.uniform1iv(this.addr,r),en(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=lo(Ah):a=Ch;for(let o=0;o!==s;++o)t.setTextureCube(e[o]||a,r[o])}function om(i,e,t){let n=this.cache,s=e.length,r=oo(t,s);Qt(n,r)||(i.uniform1iv(this.addr,r),en(n,r));for(let a=0;a!==s;++a)t.setTexture2DArray(e[a]||Eh,r[a])}function lm(i){switch(i){case 5126:return Hp;case 35664:return Wp;case 35665:return Xp;case 35666:return qp;case 35674:return Yp;case 35675:return Zp;case 35676:return Jp;case 5124:case 35670:return $p;case 35667:case 35671:return Kp;case 35668:case 35672:return jp;case 35669:case 35673:return Qp;case 5125:return em;case 36294:return tm;case 36295:return nm;case 36296:return im;case 35678:case 36198:case 36298:case 36306:case 35682:return sm;case 35679:case 36299:case 36307:return rm;case 35680:case 36300:case 36308:case 36293:return am;case 36289:case 36303:case 36311:case 36292:return om}}var Pl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Gp(t.type)}},Il=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=lm(t.type)}},Ll=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(e,t[o.id],n)}}},Cl=/(\w+)(\])?(\[|\.)?/g;function oh(i,e){i.seq.push(e),i.map[e.id]=e}function cm(i,e,t){let n=i.name,s=n.length;for(Cl.lastIndex=0;;){let r=Cl.exec(n),a=Cl.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){oh(t,l===void 0?new Pl(o,i,e):new Il(o,i,e));break}else{let m=t.map[o];m===void 0&&(m=new Ll(o),oh(t,m)),t=m}}}var Ts=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=e.getActiveUniform(t,a),c=e.getUniformLocation(t,o.name);cm(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===e.SAMPLER_2D_SHADOW||a.type===e.SAMPLER_CUBE_SHADOW||a.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,a=t.length;r!==a;++r){let o=t[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let a=e[s];a.id in t&&n.push(a)}return n}};function lh(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var hm=37297,um=0;function fm(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===e?">":" "} ${o}: ${t[a]}`)}return n.join(`
`)}var ch=new dt;function dm(i){Mt._getMatrix(ch,Mt.workingColorSpace,i);let e=`mat3( ${ch.elements.map(t=>t.toFixed(4))} )`;switch(Mt.getTransfer(i)){case zs:return[e,"LinearTransferOETF"];case Nt:return[e,"sRGBTransferOETF"];default:return ht("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function hh(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return t.toUpperCase()+`

`+r+`

`+fm(i.getShaderSource(e),o)}else return r}function pm(i,e){let t=dm(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var mm={[$o]:"Linear",[Ko]:"Reinhard",[jo]:"Cineon",[Qo]:"ACESFilmic",[tl]:"AgX",[nl]:"Neutral",[el]:"Custom"};function gm(i,e){let t=mm[e];return t===void 0?(ht("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var so=new ae;function xm(){Mt.getLuminanceCoefficients(so);let i=so.x.toFixed(4),e=so.y.toFixed(4),t=so.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function vm(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ur).join(`
`)}function _m(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function ym(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),t[a]={type:r.type,location:i.getAttribLocation(e,a),locationSize:o}}return t}function ur(i){return i!==""}function uh(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function fh(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Mm=/^[ \t]*#include +<([\w\d./]+)>/gm;function Nl(i){return i.replace(Mm,Sm)}function Sm(i,e){let t=_t[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Nl(t)}var bm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function dh(i){return i.replace(bm,wm)}function wm(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function ph(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var Am={[tr]:"SHADOWMAP_TYPE_PCF",[bs]:"SHADOWMAP_TYPE_VSM"};function Em(i){return Am[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var Tm={[As]:"ENVMAP_MODE_REFRACTION"};function Cm(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":Tm[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Rm={[Jo]:"ENVMAP_BLENDING_MULTIPLY",[Ic]:"ENVMAP_BLENDING_MIX",[Lc]:"ENVMAP_BLENDING_ADD"};function Pm(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":Rm[i.combine]||"ENVMAP_BLENDING_NONE"}function Im(i,e,t,n){let s=i.getContext(),r=t.defines,a=t.vertexShader,o=t.fragmentShader,c=Em(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",f=Cm(t),m=Pm(t),u=vm(t),h=_m(r),_=s.createProgram(),E,p,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(E=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,h].filter(ur).join(`
`),E.length>0&&(E+=`
`),p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,h].filter(ur).join(`
`),p.length>0&&(p+=`
`)):(E=[ph(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,h,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+f:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ur).join(`
`),p=[ph(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,h,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+f:"",t.envMap?"#define "+m:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ei?"#define TONE_MAPPING":"",t.toneMapping!==ei?_t.tonemapping_pars_fragment:"",t.toneMapping!==ei?gm("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",_t.colorspace_pars_fragment,pm("linearToOutputTexel",t.outputColorSpace),xm(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ur).join(`
`)),a=Nl(a),a=uh(a,t),a=fh(a,t),o=Nl(o),o=uh(o,t),o=fh(o,t),a=dh(a),o=dh(o),t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,E=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+E,p=["#define varying in",t.glslVersion===ml?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===ml?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let T=g+E+a,D=g+p+o,A=lh(s,s.VERTEX_SHADER,T),L=lh(s,s.FRAGMENT_SHADER,D);s.attachShader(_,A),s.attachShader(_,L),t.index0AttributeName!==void 0?s.bindAttribLocation(_,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function w(P){if(i.debug.checkShaderErrors){let z=s.getProgramInfoLog(_)||"",Z=s.getShaderInfoLog(A)||"",ee=s.getShaderInfoLog(L)||"",N=z.trim(),K=Z.trim(),le=ee.trim(),ne=!0,B=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(ne=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,A,L);else{let G=hh(s,A,"vertex"),te=hh(s,L,"fragment");ut("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+N+`
`+G+`
`+te)}else N!==""?ht("WebGLProgram: Program Info Log:",N):(K===""||le==="")&&(B=!1);B&&(P.diagnostics={runnable:ne,programLog:N,vertexShader:{log:K,prefix:E},fragmentShader:{log:le,prefix:p}})}s.deleteShader(A),s.deleteShader(L),x=new Ts(s,_),S=ym(s,_)}let x;this.getUniforms=function(){return x===void 0&&w(this),x};let S;this.getAttributes=function(){return S===void 0&&w(this),S};let H=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return H===!1&&(H=s.getProgramParameter(_,hm)),H},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=um++,this.cacheKey=e,this.usedTimes=1,this.program=_,this.vertexShader=A,this.fragmentShader=L,this}var Lm=0,Dl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ul(e),t.set(e,n)),n}},Ul=class{constructor(e){this.id=Lm++,this.code=e,this.usedTimes=0}};function Nm(i){return i===Li||i===or||i===lr}function Dm(i,e,t,n,s,r){let a=new ms,o=new Dl,c=new Set,l=[],f=new Map,m=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function h(x){return c.add(x),x===0?"uv":`uv${x}`}function _(x,S,H,P,z,Z){let ee=P.fog,N=z.geometry,K=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?P.environment:null,le=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,ne=e.get(x.envMap||K,le),B=u[x.type],G=n.precision;x.precision!==null&&(G=n.getMaxPrecision(x.precision),G!==x.precision&&ht("WebGLProgram.getParameters:",x.precision,"not supported, using",G,"instead."));let te=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,ue=te!==void 0?te.length:0,ce=0;N.morphAttributes.position!==void 0&&(ce=1),N.morphAttributes.normal!==void 0&&(ce=2),N.morphAttributes.color!==void 0&&(ce=3);let xe,Y,fe,de;if(B){let Ue=ni[B];xe=Ue.vertexShader,Y=Ue.fragmentShader}else{xe=x.vertexShader,Y=x.fragmentShader;let Ue=o.getVertexShaderStage(x),yt=o.getFragmentShaderStage(x);o.update(x,Ue,yt),fe=Ue.id,de=yt.id}let he=i.getRenderTarget(),ge=i.state.buffers.depth.getReversed(),De=z.isInstancedMesh===!0,lt=z.isBatchedMesh===!0,Me=!!x.map,He=!!x.matcap,d=!!ne,Le=d&&ne.isPMREMTexture===!0,qe=!!x.aoMap,Ge=!!x.lightMap,$e=!!x.bumpMap&&x.wireframe===!1,Ve=!!x.normalMap,Xe=!!x.displacementMap,tt=!!x.emissiveMap,wt=!!x.metalnessMap,mt=!!x.roughnessMap,Dt=x.anisotropy>0,k=x.clearcoat>0,pt=x.diffuseRoughness>0,ct=x.dispersion>0,st=x.retroreflectivity>0,Fe=x.iridescence>0,Lt=x.sheen>0,rt=x.transmission>0,ot=Dt&&!!x.anisotropyMap,v=k&&!!x.clearcoatMap,b=k&&!!x.clearcoatNormalMap,se=k&&!!x.clearcoatRoughnessMap,Re=pt&&!!x.diffuseRoughnessMap,ve=Fe&&!!x.iridescenceMap,ze=Fe&&!!x.iridescenceThicknessMap,Be=Lt&&!!x.sheenColorMap,U=Lt&&!!x.sheenRoughnessMap,q=!!x.specularMap,pe=!!x.specularColorMap,R=!!x.specularIntensityMap,re=rt&&!!x.transmissionMap,oe=rt&&!!x.thicknessMap,Te=!!x.gradientMap,Ae=!!x.alphaMap,Ne=x.alphaTest>0,nt=!!x.alphaHash,Ye=!!x.extensions,Se=ei;x.toneMapped&&(he===null||he.isXRRenderTarget===!0)&&(Se=i.toneMapping);let et=Le?ne.isCompressedCubeTexture?ne.image[0].mipmaps:ne.mipmaps:null,ke={shaderID:B,shaderType:x.type,shaderName:x.name,vertexShader:xe,fragmentShader:Y,defines:x.defines,customVertexShaderID:fe,customFragmentShaderID:de,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:G,batching:lt,batchingColor:lt&&z._colorsTexture!==null,instancing:De,instancingColor:De&&z.instanceColor!==null,instancingMorph:De&&z.morphTexture!==null,outputColorSpace:he===null?i.outputColorSpace:he.isXRRenderTarget===!0?he.texture.colorSpace:Mt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:Me,matcap:He,envMap:d,envMapMode:d&&ne.mapping,envMapPMREM:Le,envMapMaxLod:Le?et.length-1:null,envMapSize:Le?et[0].width:null,aoMap:qe,lightMap:Ge,bumpMap:$e,normalMap:Ve,displacementMap:Xe,emissiveMap:tt,normalMapObjectSpace:Ve&&x.normalMapType===Uc,normalMapTangentSpace:Ve&&x.normalMapType===ul,packedNormalMap:Ve&&x.normalMapType===ul&&Nm(x.normalMap.format),metalnessMap:wt,roughnessMap:mt,anisotropy:Dt,anisotropyMap:ot,clearcoat:k,clearcoatMap:v,clearcoatNormalMap:b,clearcoatRoughnessMap:se,diffuseRoughness:pt,diffuseRoughnessMap:Re,dispersion:ct,retroreflection:st,iridescence:Fe,iridescenceMap:ve,iridescenceThicknessMap:ze,sheen:Lt,sheenColorMap:Be,sheenRoughnessMap:U,specularMap:q,specularColorMap:pe,specularIntensityMap:R,transmission:rt,transmissionMap:re,thicknessMap:oe,gradientMap:Te,opaque:x.transparent===!1&&x.blending===ws&&x.alphaToCoverage===!1,alphaMap:Ae,alphaTest:Ne,alphaHash:nt,combine:x.combine,mapUv:Me&&h(x.map.channel),aoMapUv:qe&&h(x.aoMap.channel),lightMapUv:Ge&&h(x.lightMap.channel),bumpMapUv:$e&&h(x.bumpMap.channel),normalMapUv:Ve&&h(x.normalMap.channel),displacementMapUv:Xe&&h(x.displacementMap.channel),emissiveMapUv:tt&&h(x.emissiveMap.channel),metalnessMapUv:wt&&h(x.metalnessMap.channel),roughnessMapUv:mt&&h(x.roughnessMap.channel),anisotropyMapUv:ot&&h(x.anisotropyMap.channel),clearcoatMapUv:v&&h(x.clearcoatMap.channel),clearcoatNormalMapUv:b&&h(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:se&&h(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Re&&h(x.diffuseRoughnessMap.channel),iridescenceMapUv:ve&&h(x.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&h(x.iridescenceThicknessMap.channel),sheenColorMapUv:Be&&h(x.sheenColorMap.channel),sheenRoughnessMapUv:U&&h(x.sheenRoughnessMap.channel),specularMapUv:q&&h(x.specularMap.channel),specularColorMapUv:pe&&h(x.specularColorMap.channel),specularIntensityMapUv:R&&h(x.specularIntensityMap.channel),transmissionMapUv:re&&h(x.transmissionMap.channel),thicknessMapUv:oe&&h(x.thicknessMap.channel),alphaMapUv:Ae&&h(x.alphaMap.channel),vertexTangents:!!N.attributes.tangent&&(Ve||Dt),vertexNormals:!!N.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!N.attributes.uv&&(Me||Ae),fog:!!ee,useFog:x.fog===!0,fogExp2:!!ee&&ee.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||N.attributes.normal===void 0&&Ve===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:m,reversedDepthBuffer:ge,skinning:z.isSkinnedMesh===!0,hasPositionAttribute:N.attributes.position!==void 0,morphTargets:N.morphAttributes.position!==void 0,morphNormals:N.morphAttributes.normal!==void 0,morphColors:N.morphAttributes.color!==void 0,morphTargetsCount:ue,morphTextureStride:ce,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numLightProbeGrids:Z.filter(Ue=>Ue.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&H.length>0,shadowMapType:i.shadowMap.type,toneMapping:Se,decodeVideoTexture:Me&&x.map.isVideoTexture===!0&&Mt.getTransfer(x.map.colorSpace)===Nt,decodeVideoTextureEmissive:tt&&x.emissiveMap.isVideoTexture===!0&&Mt.getTransfer(x.emissiveMap.colorSpace)===Nt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Rn,flipSided:x.side===dn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Ye&&x.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ye&&x.extensions.multiDraw===!0||lt)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return ke.vertexUv1s=c.has(1),ke.vertexUv2s=c.has(2),ke.vertexUv3s=c.has(3),c.clear(),ke}function E(x){let S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(let H in x.defines)S.push(H),S.push(x.defines[H]);return x.isRawShaderMaterial===!1&&(p(S,x),g(S,x),S.push(i.outputColorSpace)),S.push(x.customProgramCacheKey),S.join()}function p(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapPMREM),x.push(S.envMapMaxLod),x.push(S.envMapSize),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.diffuseRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.numSunLights),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numSunLightShadows),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbes),x.push(S.numLightProbeGrids),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function g(x,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function T(x){let S=u[x.type],H;if(S){let P=ni[S];H=Jc.clone(P.uniforms)}else H=x.uniforms;return H}function D(x,S){let H=f.get(S);return H!==void 0?++H.usedTimes:(H=new Im(i,S,x,s),l.push(H),f.set(S,H)),H}function A(x){if(--x.usedTimes===0){let S=l.indexOf(x);l[S]=l[l.length-1],l.pop(),f.delete(x.cacheKey),x.destroy()}}function L(x){o.remove(x)}function w(){o.dispose()}return{getParameters:_,getProgramCacheKey:E,getUniforms:T,acquireProgram:D,releaseProgram:A,releaseShaderCache:L,programs:l,dispose:w}}function Um(){let i=new WeakMap;function e(a){return i.has(a)}function t(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Fm(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function mh(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function gh(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function a(u){let h=0;return u.isInstancedMesh&&(h+=2),u.isSkinnedMesh&&(h+=1),h}function o(u,h,_,E,p,g){let T=i[e];return T===void 0?(T={id:u.id,object:u,geometry:h,material:_,materialVariant:a(u),groupOrder:E,renderOrder:u.renderOrder,z:p,group:g},i[e]=T):(T.id=u.id,T.object=u,T.geometry=h,T.material=_,T.materialVariant=a(u),T.groupOrder=E,T.renderOrder=u.renderOrder,T.z=p,T.group=g),e++,T}function c(u,h,_,E,p,g,T){T.reversedDepth===!0&&(p=-p);let D=o(u,h,_,E,p,g);_.transmission>0?n.push(D):_.transparent===!0?s.push(D):t.push(D)}function l(u,h,_,E,p,g){let T=o(u,h,_,E,p,g);_.transmission>0?n.unshift(T):_.transparent===!0?s.unshift(T):t.unshift(T)}function f(u,h){t.length>1&&t.sort(u||Fm),n.length>1&&n.sort(h||mh),s.length>1&&s.sort(h||mh)}function m(){for(let u=e,h=i.length;u<h;u++){let _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:m,sort:f}}function Om(){let i=new WeakMap;function e(n,s){let r=i.get(n),a;return r===void 0?(a=new gh,i.set(n,[a])):s>=r.length?(a=new gh,r.push(a)):a=r[s],a}function t(){i=new WeakMap}return{get:e,dispose:t}}function zm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new ae,color:new It};break;case"SpotLight":t={position:new ae,direction:new ae,color:new It,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new ae,color:new It,distance:0,decay:0};break;case"HemisphereLight":t={direction:new ae,skyColor:new It,groundColor:new It};break;case"RectAreaLight":t={color:new It,position:new ae,halfWidth:new ae,halfHeight:new ae};break}return i[e.id]=t,t}}}function Bm(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new St,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var km=0;function Vm(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Gm(i){let e=new zm,t=Bm(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new ae);let s=new ae,r=new zt,a=new zt;function o(l){let f=0,m=0,u=0;for(let Z=0;Z<9;Z++)n.probe[Z].set(0,0,0);let h=0,_=0,E=0,p=0,g=0,T=0,D=0,A=0,L=0,w=0,x=0,S=0,H=0,P=0;l.sort(Vm);for(let Z=0,ee=l.length;Z<ee;Z++){let N=l[Z],K=N.color,le=N.intensity,ne=N.distance,B=null;if(N.shadow&&N.shadow.map&&(N.shadow.map.texture.format===Li?B=N.shadow.map.texture:B=N.shadow.map.depthTexture||N.shadow.map.texture),N.isAmbientLight)f+=K.r*le,m+=K.g*le,u+=K.b*le;else if(N.isLightProbe){for(let G=0;G<9;G++)n.probe[G].addScaledVector(N.sh.coefficients[G],le);P++}else if(N.isSunLight){let G=e.get(N);if(G.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let te=N.shadow,ue=t.get(N);ue.shadowIntensity=te.intensity,ue.shadowBias=te.bias,ue.shadowNormalBias=te.normalBias,ue.shadowRadius=te.radius,ue.shadowMapSize.copy(te.mapSize).multiply(te.getFrameExtents()),n.sunShadow[_]=ue,n.sunShadowMap[_]=B;let ce=te.getViewportCount();for(let xe=0;xe<ce;xe++)n.sunShadowMatrix[E+xe]=te.getMatrix(xe),n.sunShadowCascade[E+xe]=te._cascadeData[xe];E+=ce,_++}n.sun[h]=G,h++}else if(N.isDirectionalLight){let G=e.get(N);if(G.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let te=N.shadow,ue=t.get(N);ue.shadowIntensity=te.intensity,ue.shadowBias=te.bias,ue.shadowNormalBias=te.normalBias,ue.shadowRadius=te.radius,ue.shadowMapSize=te.mapSize,n.directionalShadow[p]=ue,n.directionalShadowMap[p]=B,n.directionalShadowMatrix[p]=N.shadow.matrix,L++}n.directional[p]=G,p++}else if(N.isSpotLight){let G=e.get(N);G.position.setFromMatrixPosition(N.matrixWorld),G.color.copy(K).multiplyScalar(le),G.distance=ne,G.coneCos=Math.cos(N.angle),G.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),G.decay=N.decay,n.spot[T]=G;let te=N.shadow;if(N.map&&(n.spotLightMap[S]=N.map,S++,te.updateMatrices(N),N.castShadow&&H++),n.spotLightMatrix[T]=te.matrix,N.castShadow){let ue=t.get(N);ue.shadowIntensity=te.intensity,ue.shadowBias=te.bias,ue.shadowNormalBias=te.normalBias,ue.shadowRadius=te.radius,ue.shadowMapSize=te.mapSize,n.spotShadow[T]=ue,n.spotShadowMap[T]=B,x++}T++}else if(N.isRectAreaLight){let G=e.get(N);G.color.copy(K).multiplyScalar(le),G.halfWidth.set(N.width*.5,0,0),G.halfHeight.set(0,N.height*.5,0),n.rectArea[D]=G,D++}else if(N.isPointLight){let G=e.get(N);if(G.color.copy(N.color).multiplyScalar(N.intensity),G.distance=N.distance,G.decay=N.decay,N.castShadow){let te=N.shadow,ue=t.get(N);ue.shadowIntensity=te.intensity,ue.shadowBias=te.bias,ue.shadowNormalBias=te.normalBias,ue.shadowRadius=te.radius,ue.shadowMapSize=te.mapSize,ue.shadowCameraNear=te.camera.near,ue.shadowCameraFar=te.camera.far,n.pointShadow[g]=ue,n.pointShadowMap[g]=B,n.pointShadowMatrix[g]=N.shadow.matrix,w++}n.point[g]=G,g++}else if(N.isHemisphereLight){let G=e.get(N);G.skyColor.copy(N.color).multiplyScalar(le),G.groundColor.copy(N.groundColor).multiplyScalar(le),n.hemi[A]=G,A++}}D>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Je.LTC_FLOAT_1,n.rectAreaLTC2=Je.LTC_FLOAT_2):(n.rectAreaLTC1=Je.LTC_HALF_1,n.rectAreaLTC2=Je.LTC_HALF_2)),n.ambient[0]=f,n.ambient[1]=m,n.ambient[2]=u;let z=n.hash;(z.sunLength!==h||z.directionalLength!==p||z.pointLength!==g||z.spotLength!==T||z.rectAreaLength!==D||z.hemiLength!==A||z.numSunShadows!==_||z.numDirectionalShadows!==L||z.numPointShadows!==w||z.numSpotShadows!==x||z.numSpotMaps!==S||z.numLightProbes!==P)&&(n.sun.length=h,n.directional.length=p,n.spot.length=T,n.rectArea.length=D,n.point.length=g,n.hemi.length=A,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=E,n.sunShadowCascade.length=E,n.directionalShadow.length=L,n.directionalShadowMap.length=L,n.directionalShadowMatrix.length=L,n.pointShadow.length=w,n.pointShadowMap.length=w,n.pointShadowMatrix.length=w,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+S-H,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=H,n.numLightProbes=P,z.sunLength=h,z.directionalLength=p,z.pointLength=g,z.spotLength=T,z.rectAreaLength=D,z.hemiLength=A,z.numSunShadows=_,z.numDirectionalShadows=L,z.numPointShadows=w,z.numSpotShadows=x,z.numSpotMaps=S,z.numLightProbes=P,n.version=km++)}function c(l,f){let m=0,u=0,h=0,_=0,E=0,p=0,g=f.matrixWorldInverse;for(let T=0,D=l.length;T<D;T++){let A=l[T];if(A.isSunLight){let L=n.sun[m];L.direction.setFromMatrixPosition(A.matrixWorld),L.direction.transformDirection(g),m++}else if(A.isDirectionalLight){let L=n.directional[u];L.direction.setFromMatrixPosition(A.matrixWorld),s.setFromMatrixPosition(A.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(g),u++}else if(A.isSpotLight){let L=n.spot[_];L.position.setFromMatrixPosition(A.matrixWorld),L.position.applyMatrix4(g),L.direction.setFromMatrixPosition(A.matrixWorld),s.setFromMatrixPosition(A.target.matrixWorld),L.direction.sub(s),L.direction.transformDirection(g),_++}else if(A.isRectAreaLight){let L=n.rectArea[E];L.position.setFromMatrixPosition(A.matrixWorld),L.position.applyMatrix4(g),a.identity(),r.copy(A.matrixWorld),r.premultiply(g),a.extractRotation(r),L.halfWidth.set(A.width*.5,0,0),L.halfHeight.set(0,A.height*.5,0),L.halfWidth.applyMatrix4(a),L.halfHeight.applyMatrix4(a),E++}else if(A.isPointLight){let L=n.point[h];L.position.setFromMatrixPosition(A.matrixWorld),L.position.applyMatrix4(g),h++}else if(A.isHemisphereLight){let L=n.hemi[p];L.direction.setFromMatrixPosition(A.matrixWorld),L.direction.transformDirection(g),p++}}}return{setup:o,setupView:c,state:n}}function xh(i){let e=new Gm(i),t=[],n=[],s=[];function r(m){f.camera=m,t.length=0,n.length=0,s.length=0}function a(m){m.isLightProbeGrid?s.push(m):t.push(m)}function o(m){n.push(m)}function c(){e.setup(t),s.sort((m,u)=>m.priority-u.priority||m.id-u.id)}function l(m){e.setupView(t,m)}let f={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function Hm(i){let e=new WeakMap;function t(s,r=0){let a=e.get(s),o;return a===void 0?(o=new xh(i),e.set(s,[o])):r>=a.length?(o=new xh(i),a.push(o)):o=a[r],o}function n(){e=new WeakMap}return{get:t,dispose:n}}var Wm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Xm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,qm=[new ae(1,0,0),new ae(-1,0,0),new ae(0,1,0),new ae(0,-1,0),new ae(0,0,1),new ae(0,0,-1)],Ym=[new ae(0,-1,0),new ae(0,-1,0),new ae(0,0,1),new ae(0,0,-1),new ae(0,-1,0),new ae(0,-1,0)],vh=new zt,hr=new ae,Rl=new ae;function Zm(i,e,t){let n=new Vi,s=new St,r=new St,a=new Gt,o=new ta,c=new na,l={},f=t.maxTextureSize,m={[Ii]:dn,[dn]:Ii,[Rn]:Rn},u=new Cn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new St},radius:{value:4}},vertexShader:Wm,fragmentShader:Xm}),h=u.clone();h.defines.HORIZONTAL_PASS=1;let _=new Tn;_.setAttribute("position",new En(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let E=new Mn(_,u),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=tr;let g=this.type;this.render=function(w,x,S){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||w.length===0)return;this.type===mc&&(ht("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=tr);let H=i.getRenderTarget(),P=i.getActiveCubeFace(),z=i.getActiveMipmapLevel(),Z=i.state;Z.setBlending(Hi),Z.buffers.depth.getReversed()===!0?Z.buffers.color.setClear(0,0,0,0):Z.buffers.color.setClear(1,1,1,1),Z.buffers.depth.setTest(!0),Z.setScissorTest(!1);let ee=g!==this.type;ee&&x.traverse(function(N){N.material&&(Array.isArray(N.material)?N.material.forEach(K=>K.needsUpdate=!0):N.material.needsUpdate=!0)});for(let N=0,K=w.length;N<K;N++){let le=w[N],ne=le.shadow;if(ne===void 0){ht("WebGLShadowMap:",le,"has no shadow.");continue}if(ne.autoUpdate===!1&&ne.needsUpdate===!1)continue;s.copy(ne.mapSize);let B=ne.getFrameExtents();s.multiply(B),r.copy(ne.mapSize),(s.x>f||s.y>f)&&(s.x>f&&(r.x=Math.floor(f/B.x),s.x=r.x*B.x,ne.mapSize.x=r.x),s.y>f&&(r.y=Math.floor(f/B.y),s.y=r.y*B.y,ne.mapSize.y=r.y));let G=i.state.buffers.depth.getReversed();if(ne.camera._reversedDepth=G,ne.map===null||ee===!0){if(ne.map!==null&&(ne.map.depthTexture!==null&&(ne.map.depthTexture.dispose(),ne.map.depthTexture=null),ne.map.dispose()),this.type===bs){if(le.isPointLight){ht("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}ne.map=new fn(s.x,s.y,{format:Li,type:Wn,minFilter:un,magFilter:un,generateMipmaps:!1}),ne.map.texture.name=le.name+".shadowMap",ne.map.depthTexture=new pi(s.x,s.y,Hn),ne.map.depthTexture.name=le.name+".shadowMapDepth",ne.map.depthTexture.format=di,ne.map.depthTexture.compareFunction=null,ne.map.depthTexture.minFilter=Kt,ne.map.depthTexture.magFilter=Kt}else le.isPointLight?(ne.map=new fr(s.x),ne.map.depthTexture=new qs(s.x,Gn)):(ne.map=new fn(s.x,s.y),ne.map.depthTexture=new pi(s.x,s.y,Gn)),ne.map.depthTexture.name=le.name+".shadowMap",ne.map.depthTexture.format=di,this.type===tr?(ne.map.depthTexture.compareFunction=G?dl:fl,ne.map.depthTexture.minFilter=un,ne.map.depthTexture.magFilter=un):(ne.map.depthTexture.compareFunction=null,ne.map.depthTexture.minFilter=Kt,ne.map.depthTexture.magFilter=Kt);ne.camera.updateProjectionMatrix()}ne.map.isWebGLCubeRenderTarget!==!0&&(ne.map.width!==s.x||ne.map.height!==s.y)&&ne.map.setSize(s.x,s.y);let te=ne.map.isWebGLCubeRenderTarget?6:ne.getViewportCount();le.isPointLight!==!0&&ne.updateMatrices(le,S);let ue=(ne.camera.layers.mask&4294967294)!==0?ne.camera.layers:S.layers;for(let ce=0;ce<te;ce++){let xe=ne.getCamera(ce);if(le.isPointLight){let Y=ne.camera,fe=ne.matrix,de=le.distance||Y.far;de!==Y.far&&(Y.far=de,Y.updateProjectionMatrix()),hr.setFromMatrixPosition(le.matrixWorld),Y.position.copy(hr),Rl.copy(Y.position),Rl.add(qm[ce]),Y.up.copy(Ym[ce]),Y.lookAt(Rl),Y.updateMatrixWorld(),fe.makeTranslation(-hr.x,-hr.y,-hr.z),vh.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),ne._frustum.setFromProjectionMatrix(vh,Y.coordinateSystem,Y.reversedDepth)}if(ne.map.isWebGLCubeRenderTarget)i.setRenderTarget(ne.map,ce),i.clear();else{ce===0&&(i.setRenderTarget(ne.map),i.clear());let Y=ne.getViewport(ce);a.set(r.x*Y.x,r.y*Y.y,r.x*Y.z,r.y*Y.w),Z.viewport(a)}n=ne.getFrustum(ce),A(x,S,xe,le,ue,this.type)}ne.isPointLightShadow!==!0&&this.type===bs&&T(ne,S),ne.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(H,P,z)};function T(w,x){let S=e.update(E);u.defines.VSM_SAMPLES!==w.blurSamples&&(u.defines.VSM_SAMPLES=w.blurSamples,h.defines.VSM_SAMPLES=w.blurSamples,u.needsUpdate=!0,h.needsUpdate=!0),w.mapPass===null?w.mapPass=new fn(s.x,s.y,{format:Li,type:Wn}):(w.mapPass.width!==w.map.width||w.mapPass.height!==w.map.height)&&w.mapPass.setSize(w.map.width,w.map.height),u.uniforms.shadow_pass.value=w.map.depthTexture,u.uniforms.resolution.value.set(w.map.width,w.map.height),u.uniforms.radius.value=w.radius,i.setRenderTarget(w.mapPass),i.clear(),i.renderBufferDirect(x,null,S,u,E,null),h.uniforms.shadow_pass.value=w.mapPass.texture,h.uniforms.resolution.value.set(w.map.width,w.map.height),h.uniforms.radius.value=w.radius,i.setRenderTarget(w.map),i.clear(),i.renderBufferDirect(x,null,S,h,E,null)}function D(w,x,S,H){let P=null,z=S.isPointLight===!0?w.customDistanceMaterial:w.customDepthMaterial;if(z!==void 0)P=z;else if(P=S.isPointLight===!0?c:o,i.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let Z=P.uuid,ee=x.uuid,N=l[Z];N===void 0&&(N={},l[Z]=N);let K=N[ee];K===void 0&&(K=P.clone(),N[ee]=K,x.addEventListener("dispose",L)),P=K}if(P.visible=x.visible,P.wireframe=x.wireframe,H===bs?P.side=x.shadowSide!==null?x.shadowSide:x.side:P.side=x.shadowSide!==null?x.shadowSide:m[x.side],P.alphaMap=x.alphaMap,P.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,P.map=x.map,P.clipShadows=x.clipShadows,P.clippingPlanes=x.clippingPlanes,P.clipIntersection=x.clipIntersection,P.displacementMap=x.displacementMap,P.displacementScale=x.displacementScale,P.displacementBias=x.displacementBias,P.wireframeLinewidth=x.wireframeLinewidth,P.linewidth=x.linewidth,S.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let Z=i.properties.get(P);Z.light=S}return P}function A(w,x,S,H,P,z){if(w.visible===!1)return;if(w.layers.test(P)&&(w.isMesh||w.isLine||w.isPoints)&&(w.castShadow||w.receiveShadow&&z===bs)&&(!w.frustumCulled||w.intersectsFrustum(n))){w.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,w.matrixWorld);let N=e.update(w),K=w.material;if(Array.isArray(K)){let le=N.groups;for(let ne=0,B=le.length;ne<B;ne++){let G=le[ne],te=K[G.materialIndex];if(te&&te.visible){let ue=D(w,te,H,z);w.onBeforeShadow(i,w,x,S,N,ue,G),i.renderBufferDirect(S,null,N,ue,w,G),w.onAfterShadow(i,w,x,S,N,ue,G)}}}else if(K.visible){let le=D(w,K,H,z);w.onBeforeShadow(i,w,x,S,N,le,null),i.renderBufferDirect(S,null,N,le,w,null),w.onAfterShadow(i,w,x,S,N,le,null)}}let ee=w.children;for(let N=0,K=ee.length;N<K;N++)A(ee[N],x,S,H,P,z)}function L(w){w.target.removeEventListener("dispose",L);for(let S in l){let H=l[S],P=w.target.uuid;P in H&&(H[P].dispose(),delete H[P])}}}function Jm(i,e){function t(){let R=!1,re=new Gt,oe=null,Te=new Gt(0,0,0,0);return{setMask:function(Ae){oe!==Ae&&!R&&(i.colorMask(Ae,Ae,Ae,Ae),oe=Ae)},setLocked:function(Ae){R=Ae},setClear:function(Ae,Ne,nt,Ye,Se){Se===!0&&(Ae*=Ye,Ne*=Ye,nt*=Ye),re.set(Ae,Ne,nt,Ye),Te.equals(re)===!1&&(i.clearColor(Ae,Ne,nt,Ye),Te.copy(re))},reset:function(){R=!1,oe=null,Te.set(-1,0,0,0)}}}function n(){let R=!1,re=!1,oe=null,Te=null,Ae=null;return{setReversed:function(Ne){if(re!==Ne){let nt=e.get("EXT_clip_control");Ne?nt.clipControlEXT(nt.LOWER_LEFT_EXT,nt.ZERO_TO_ONE_EXT):nt.clipControlEXT(nt.LOWER_LEFT_EXT,nt.NEGATIVE_ONE_TO_ONE_EXT),re=Ne;let Ye=Ae;Ae=null,this.setClear(Ye)}},getReversed:function(){return re},setTest:function(Ne){Ne?ge(i.DEPTH_TEST):De(i.DEPTH_TEST)},setMask:function(Ne){oe!==Ne&&!R&&(i.depthMask(Ne),oe=Ne)},setFunc:function(Ne){if(re&&(Ne=qc[Ne]),Te!==Ne){switch(Ne){case zr:i.depthFunc(i.NEVER);break;case Br:i.depthFunc(i.ALWAYS);break;case kr:i.depthFunc(i.LESS);break;case us:i.depthFunc(i.LEQUAL);break;case Vr:i.depthFunc(i.EQUAL);break;case Gr:i.depthFunc(i.GEQUAL);break;case Hr:i.depthFunc(i.GREATER);break;case Wr:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Te=Ne}},setLocked:function(Ne){R=Ne},setClear:function(Ne){Ae!==Ne&&(Ae=Ne,re&&(Ne=1-Ne),i.clearDepth(Ne))},reset:function(){R=!1,oe=null,Te=null,Ae=null,re=!1}}}function s(){let R=!1,re=null,oe=null,Te=null,Ae=null,Ne=null,nt=null,Ye=null,Se=null;return{setTest:function(et){R||(et?ge(i.STENCIL_TEST):De(i.STENCIL_TEST))},setMask:function(et){re!==et&&!R&&(i.stencilMask(et),re=et)},setFunc:function(et,ke,Ue){(oe!==et||Te!==ke||Ae!==Ue)&&(i.stencilFunc(et,ke,Ue),oe=et,Te=ke,Ae=Ue)},setOp:function(et,ke,Ue){(Ne!==et||nt!==ke||Ye!==Ue)&&(i.stencilOp(et,ke,Ue),Ne=et,nt=ke,Ye=Ue)},setLocked:function(et){R=et},setClear:function(et){Se!==et&&(i.clearStencil(et),Se=et)},reset:function(){R=!1,re=null,oe=null,Te=null,Ae=null,Ne=null,nt=null,Ye=null,Se=null}}}let r=new t,a=new n,o=new s,c={},l=new WeakMap,f={},m={},u={},h=new WeakMap,_=[],E=null,p=!1,g=null,T=null,D=null,A=null,L=null,w=null,x=null,S=new It(0,0,0),H=0,P=!1,z=null,Z=null,ee=null,N=null,K=null,le=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ne=!1,B=0,G=i.getParameter(i.VERSION);G.indexOf("WebGL")!==-1?(B=parseFloat(/^WebGL (\d)/.exec(G)[1]),ne=B>=1):G.indexOf("OpenGL ES")!==-1&&(B=parseFloat(/^OpenGL ES (\d)/.exec(G)[1]),ne=B>=2);let te=null,ue={},ce=i.getParameter(i.SCISSOR_BOX),xe=i.getParameter(i.VIEWPORT),Y=new Gt().fromArray(ce),fe=new Gt().fromArray(xe);function de(R,re,oe,Te){let Ae=new Uint8Array(4),Ne=i.createTexture();i.bindTexture(R,Ne),i.texParameteri(R,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(R,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let nt=0;nt<oe;nt++)R===i.TEXTURE_3D||R===i.TEXTURE_2D_ARRAY?i.texImage3D(re,0,i.RGBA,1,1,Te,0,i.RGBA,i.UNSIGNED_BYTE,Ae):i.texImage2D(re+nt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Ae);return Ne}let he={};he[i.TEXTURE_2D]=de(i.TEXTURE_2D,i.TEXTURE_2D,1),he[i.TEXTURE_CUBE_MAP]=de(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),he[i.TEXTURE_2D_ARRAY]=de(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),he[i.TEXTURE_3D]=de(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),ge(i.DEPTH_TEST),a.setFunc(us),$e(!1),Ve(Ho),ge(i.CULL_FACE),qe(Hi);function ge(R){f[R]!==!0&&(i.enable(R),f[R]=!0)}function De(R){f[R]!==!1&&(i.disable(R),f[R]=!1)}function lt(R,re){return u[R]!==re?(i.bindFramebuffer(R,re),u[R]=re,R===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=re),R===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=re),!0):!1}function Me(R,re){let oe=_,Te=!1;if(R){oe=h.get(re),oe===void 0&&(oe=[],h.set(re,oe));let Ae=R.textures;if(oe.length!==Ae.length||oe[0]!==i.COLOR_ATTACHMENT0){for(let Ne=0,nt=Ae.length;Ne<nt;Ne++)oe[Ne]=i.COLOR_ATTACHMENT0+Ne;oe.length=Ae.length,Te=!0}}else oe[0]!==i.BACK&&(oe[0]=i.BACK,Te=!0);Te&&i.drawBuffers(oe)}function He(R){return E!==R?(i.useProgram(R),E=R,!0):!1}let d={[mi]:i.FUNC_ADD,[gc]:i.FUNC_SUBTRACT,[xc]:i.FUNC_REVERSE_SUBTRACT};d[vc]=i.MIN,d[_c]=i.MAX;let Le={[yc]:i.ZERO,[ga]:i.ONE,[Mc]:i.SRC_COLOR,[Yo]:i.SRC_ALPHA,[Ec]:i.SRC_ALPHA_SATURATE,[wc]:i.DST_COLOR,[Sc]:i.DST_ALPHA,[xa]:i.ONE_MINUS_SRC_COLOR,[Zo]:i.ONE_MINUS_SRC_ALPHA,[Ac]:i.ONE_MINUS_DST_COLOR,[bc]:i.ONE_MINUS_DST_ALPHA,[Tc]:i.CONSTANT_COLOR,[Cc]:i.ONE_MINUS_CONSTANT_COLOR,[Rc]:i.CONSTANT_ALPHA,[Pc]:i.ONE_MINUS_CONSTANT_ALPHA};function qe(R,re,oe,Te,Ae,Ne,nt,Ye,Se,et){if(R===Hi){p===!0&&(De(i.BLEND),p=!1);return}if(p===!1&&(ge(i.BLEND),p=!0),R!==ma){if(R!==g||et!==P){if((T!==mi||L!==mi)&&(i.blendEquation(i.FUNC_ADD),T=mi,L=mi),et)switch(R){case ws:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Wo:i.blendFunc(i.ONE,i.ONE);break;case Xo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case qo:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:ut("WebGLState: Invalid blending: ",R);break}else switch(R){case ws:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Wo:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Xo:ut("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case qo:ut("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:ut("WebGLState: Invalid blending: ",R);break}D=null,A=null,w=null,x=null,S.set(0,0,0),H=0,g=R,P=et}return}Ae=Ae||re,Ne=Ne||oe,nt=nt||Te,(re!==T||Ae!==L)&&(i.blendEquationSeparate(d[re],d[Ae]),T=re,L=Ae),(oe!==D||Te!==A||Ne!==w||nt!==x)&&(i.blendFuncSeparate(Le[oe],Le[Te],Le[Ne],Le[nt]),D=oe,A=Te,w=Ne,x=nt),(Ye.equals(S)===!1||Se!==H)&&(i.blendColor(Ye.r,Ye.g,Ye.b,Se),S.copy(Ye),H=Se),g=R,P=!1}function Ge(R,re){R.side===Rn?De(i.CULL_FACE):ge(i.CULL_FACE);let oe=R.side===dn;re&&(oe=!oe),$e(oe),R.blending===ws&&R.transparent===!1?qe(Hi):qe(R.blending,R.blendEquation,R.blendSrc,R.blendDst,R.blendEquationAlpha,R.blendSrcAlpha,R.blendDstAlpha,R.blendColor,R.blendAlpha,R.premultipliedAlpha),a.setFunc(R.depthFunc),a.setTest(R.depthTest),a.setMask(R.depthWrite),r.setMask(R.colorWrite);let Te=R.stencilWrite;o.setTest(Te),Te&&(o.setMask(R.stencilWriteMask),o.setFunc(R.stencilFunc,R.stencilRef,R.stencilFuncMask),o.setOp(R.stencilFail,R.stencilZFail,R.stencilZPass)),tt(R.polygonOffset,R.polygonOffsetFactor,R.polygonOffsetUnits),R.alphaToCoverage===!0?ge(i.SAMPLE_ALPHA_TO_COVERAGE):De(i.SAMPLE_ALPHA_TO_COVERAGE)}function $e(R){z!==R&&(R?i.frontFace(i.CW):i.frontFace(i.CCW),z=R)}function Ve(R){R!==dc?(ge(i.CULL_FACE),R!==Z&&(R===Ho?i.cullFace(i.BACK):R===pc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):De(i.CULL_FACE),Z=R}function Xe(R){R!==ee&&(ne&&i.lineWidth(R),ee=R)}function tt(R,re,oe){R?(ge(i.POLYGON_OFFSET_FILL),(N!==re||K!==oe)&&(N=re,K=oe,a.getReversed()&&(re=-re,oe=-oe),i.polygonOffset(re,oe))):De(i.POLYGON_OFFSET_FILL)}function wt(R){R?ge(i.SCISSOR_TEST):De(i.SCISSOR_TEST)}function mt(R){R===void 0&&(R=i.TEXTURE0+le-1),te!==R&&(i.activeTexture(R),te=R)}function Dt(R,re,oe){oe===void 0&&(te===null?oe=i.TEXTURE0+le-1:oe=te);let Te=ue[oe];Te===void 0&&(Te={type:void 0,texture:void 0},ue[oe]=Te),(Te.type!==R||Te.texture!==re)&&(te!==oe&&(i.activeTexture(oe),te=oe),i.bindTexture(R,re||he[R]),Te.type=R,Te.texture=re)}function k(){let R=ue[te];R!==void 0&&R.type!==void 0&&(i.bindTexture(R.type,null),R.type=void 0,R.texture=void 0)}function pt(){try{i.compressedTexImage2D(...arguments)}catch(R){ut("WebGLState:",R)}}function ct(){try{i.compressedTexImage3D(...arguments)}catch(R){ut("WebGLState:",R)}}function st(){try{i.texSubImage2D(...arguments)}catch(R){ut("WebGLState:",R)}}function Fe(){try{i.texSubImage3D(...arguments)}catch(R){ut("WebGLState:",R)}}function Lt(){try{i.compressedTexSubImage2D(...arguments)}catch(R){ut("WebGLState:",R)}}function rt(){try{i.compressedTexSubImage3D(...arguments)}catch(R){ut("WebGLState:",R)}}function ot(){try{i.texStorage2D(...arguments)}catch(R){ut("WebGLState:",R)}}function v(){try{i.texStorage3D(...arguments)}catch(R){ut("WebGLState:",R)}}function b(){try{i.texImage2D(...arguments)}catch(R){ut("WebGLState:",R)}}function se(){try{i.texImage3D(...arguments)}catch(R){ut("WebGLState:",R)}}function Re(R){return m[R]!==void 0?m[R]:i.getParameter(R)}function ve(R,re){m[R]!==re&&(i.pixelStorei(R,re),m[R]=re)}function ze(R){Y.equals(R)===!1&&(i.scissor(R.x,R.y,R.z,R.w),Y.copy(R))}function Be(R){fe.equals(R)===!1&&(i.viewport(R.x,R.y,R.z,R.w),fe.copy(R))}function U(R,re){let oe=l.get(re);oe===void 0&&(oe=new WeakMap,l.set(re,oe));let Te=oe.get(R);Te===void 0&&(Te=i.getUniformBlockIndex(re,R.name),i.uniformBlockBinding(re,Te,Te),oe.set(R,Te))}function q(R,re,oe){let Ae=l.get(re).get(R);c[Ae]!==oe&&(i.bindBufferBase(i.UNIFORM_BUFFER,Ae,oe),c[Ae]=oe)}function pe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),f={},m={},te=null,ue={},u={},c={},h=new WeakMap,_=[],E=null,p=!1,g=null,T=null,D=null,A=null,L=null,w=null,x=null,S=new It(0,0,0),H=0,P=!1,z=null,Z=null,ee=null,N=null,K=null,Y.set(0,0,i.canvas.width,i.canvas.height),fe.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:ge,disable:De,bindFramebuffer:lt,drawBuffers:Me,useProgram:He,setBlending:qe,setMaterial:Ge,setFlipSided:$e,setCullFace:Ve,setLineWidth:Xe,setPolygonOffset:tt,setScissorTest:wt,activeTexture:mt,bindTexture:Dt,unbindTexture:k,compressedTexImage2D:pt,compressedTexImage3D:ct,texImage2D:b,texImage3D:se,pixelStorei:ve,getParameter:Re,updateUBOMapping:U,uniformBlockBinding:q,texStorage2D:ot,texStorage3D:v,texSubImage2D:st,texSubImage3D:Fe,compressedTexSubImage2D:Lt,compressedTexSubImage3D:rt,scissor:ze,viewport:Be,reset:pe}}function $m(i,e,t,n,s,r,a){let o=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new St,f=new WeakMap,m=new Set,u,h=new WeakMap,_=new Set,E=new FinalizationRegistry(v=>_.delete(v)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(v,b){return p?new OffscreenCanvas(v,b):ks("canvas")}function T(v,b,se){let Re=1,ve=ot(v);if((ve.width>se||ve.height>se)&&(Re=se/Math.max(ve.width,ve.height)),Re<1)if(typeof HTMLImageElement<"u"&&v instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&v instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&v instanceof ImageBitmap||typeof VideoFrame<"u"&&v instanceof VideoFrame){let ze=Math.floor(Re*ve.width),Be=Math.floor(Re*ve.height);u===void 0&&(u=g(ze,Be));let U=b?g(ze,Be):u;return U.width=ze,U.height=Be,U.getContext("2d").drawImage(v,0,0,ze,Be),ht("WebGLRenderer: Texture has been resized from ("+ve.width+"x"+ve.height+") to ("+ze+"x"+Be+")."),U}else return"data"in v&&ht("WebGLRenderer: Image in DataTexture is too big ("+ve.width+"x"+ve.height+")."),v;return v}function D(v){return v.generateMipmaps}function A(v){i.generateMipmap(v)}function L(v){return v.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:v.isWebGL3DRenderTarget?i.TEXTURE_3D:v.isWebGLArrayRenderTarget||v.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function w(v,b,se,Re,ve,ze=!1){if(v!==null){if(i[v]!==void 0)return i[v];ht("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+v+"'")}let Be;Re&&(Be=e.get("EXT_texture_norm16"),Be||ht("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let U=b;if(b===i.RED&&(se===i.FLOAT&&(U=i.R32F),se===i.HALF_FLOAT&&(U=i.R16F),se===i.UNSIGNED_BYTE&&(U=i.R8),se===i.UNSIGNED_SHORT&&Be&&(U=Be.R16_EXT),se===i.SHORT&&Be&&(U=Be.R16_SNORM_EXT)),b===i.RED_INTEGER&&(se===i.UNSIGNED_BYTE&&(U=i.R8UI),se===i.UNSIGNED_SHORT&&(U=i.R16UI),se===i.UNSIGNED_INT&&(U=i.R32UI),se===i.BYTE&&(U=i.R8I),se===i.SHORT&&(U=i.R16I),se===i.INT&&(U=i.R32I)),b===i.RG&&(se===i.FLOAT&&(U=i.RG32F),se===i.HALF_FLOAT&&(U=i.RG16F),se===i.UNSIGNED_BYTE&&(U=i.RG8),se===i.UNSIGNED_SHORT&&Be&&(U=Be.RG16_EXT),se===i.SHORT&&Be&&(U=Be.RG16_SNORM_EXT)),b===i.RG_INTEGER&&(se===i.UNSIGNED_BYTE&&(U=i.RG8UI),se===i.UNSIGNED_SHORT&&(U=i.RG16UI),se===i.UNSIGNED_INT&&(U=i.RG32UI),se===i.BYTE&&(U=i.RG8I),se===i.SHORT&&(U=i.RG16I),se===i.INT&&(U=i.RG32I)),b===i.RGB_INTEGER&&(se===i.UNSIGNED_BYTE&&(U=i.RGB8UI),se===i.UNSIGNED_SHORT&&(U=i.RGB16UI),se===i.UNSIGNED_INT&&(U=i.RGB32UI),se===i.BYTE&&(U=i.RGB8I),se===i.SHORT&&(U=i.RGB16I),se===i.INT&&(U=i.RGB32I)),b===i.RGBA_INTEGER&&(se===i.UNSIGNED_BYTE&&(U=i.RGBA8UI),se===i.UNSIGNED_SHORT&&(U=i.RGBA16UI),se===i.UNSIGNED_INT&&(U=i.RGBA32UI),se===i.BYTE&&(U=i.RGBA8I),se===i.SHORT&&(U=i.RGBA16I),se===i.INT&&(U=i.RGBA32I)),b===i.RGB&&(se===i.UNSIGNED_SHORT&&Be&&(U=Be.RGB16_EXT),se===i.SHORT&&Be&&(U=Be.RGB16_SNORM_EXT),se===i.UNSIGNED_INT_5_9_9_9_REV&&(U=i.RGB9_E5),se===i.UNSIGNED_INT_10F_11F_11F_REV&&(U=i.R11F_G11F_B10F)),b===i.RGBA){let q=ze?zs:Mt.getTransfer(ve);se===i.FLOAT&&(U=i.RGBA32F),se===i.HALF_FLOAT&&(U=i.RGBA16F),se===i.UNSIGNED_BYTE&&(U=q===Nt?i.SRGB8_ALPHA8:i.RGBA8),se===i.UNSIGNED_SHORT&&Be&&(U=Be.RGBA16_EXT),se===i.SHORT&&Be&&(U=Be.RGBA16_SNORM_EXT),se===i.UNSIGNED_SHORT_4_4_4_4&&(U=i.RGBA4),se===i.UNSIGNED_SHORT_5_5_5_1&&(U=i.RGB5_A1)}return(U===i.R16F||U===i.R32F||U===i.RG16F||U===i.RG32F||U===i.RGBA16F||U===i.RGBA32F)&&e.get("EXT_color_buffer_float"),U}function x(v,b){let se;return v?b===null||b===Gn||b===Xi?se=i.DEPTH24_STENCIL8:b===Hn?se=i.DEPTH32F_STENCIL8:b===Es&&(se=i.DEPTH24_STENCIL8,ht("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Gn||b===Xi?se=i.DEPTH_COMPONENT24:b===Hn?se=i.DEPTH_COMPONENT32F:b===Es&&(se=i.DEPTH_COMPONENT16),se}function S(v,b){return D(v)===!0||v.isFramebufferTexture&&v.minFilter!==Kt&&v.minFilter!==un?Math.log2(Math.max(b.width,b.height))+1:v.mipmaps.length>0?v.mipmaps.length:v.isCompressedTexture&&Array.isArray(v.image)?b.mipmaps.length:1}function H(v){let b=new WeakRef(v);n.get(v).__ref=b,_.add(b),E.register(v,b,b)}function P(v){let b=n.get(v).__ref;b!==void 0&&(_.delete(b),E.unregister(b))}function z(v){ee(v.target)}function Z(v){N(v.target)}function ee(v){v.removeEventListener("dispose",z),P(v),le(v),v.isVideoTexture&&f.delete(v),v.isHTMLTexture&&m.delete(v)}function N(v){v.removeEventListener("dispose",Z),P(v),B(v)}function K(){for(let v of _){let b=v.deref();b!==void 0&&(b.isRenderTarget===!0?N(b):ee(b))}_.clear(),m.clear()}function le(v){let b=n.get(v);if(b.__webglInit===void 0)return;let se=v.source,Re=h.get(se);if(Re){let ve=Re[b.__cacheKey];ve.usedTimes--,ve.usedTimes===0&&ne(v),Object.keys(Re).length===0&&h.delete(se)}n.remove(v)}function ne(v){let b=n.get(v);i.deleteTexture(b.__webglTexture);let se=v.source,Re=h.get(se);delete Re[b.__cacheKey],a.memory.textures--}function B(v){let b=n.get(v);b.__depthDisposeCallback&&b.__depthDisposeCallback();let se=v.depthTexture;if(se&&se.renderTarget===v&&ee(se),v.isWebGLCubeRenderTarget)for(let ve=0;ve<6;ve++){if(Array.isArray(b.__webglFramebuffer[ve]))for(let ze=0;ze<b.__webglFramebuffer[ve].length;ze++)i.deleteFramebuffer(b.__webglFramebuffer[ve][ze]);else i.deleteFramebuffer(b.__webglFramebuffer[ve]);b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer[ve])}else{if(Array.isArray(b.__webglFramebuffer))for(let ve=0;ve<b.__webglFramebuffer.length;ve++)i.deleteFramebuffer(b.__webglFramebuffer[ve]);else i.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&i.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&i.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let ve=0;ve<b.__webglColorRenderbuffer.length;ve++)b.__webglColorRenderbuffer[ve]&&i.deleteRenderbuffer(b.__webglColorRenderbuffer[ve]);b.__webglDepthRenderbuffer&&i.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let Re=v.textures;for(let ve=0,ze=Re.length;ve<ze;ve++){let Be=n.get(Re[ve]);Be.__webglTexture&&(i.deleteTexture(Be.__webglTexture),a.memory.textures--),n.remove(Re[ve])}n.remove(v)}let G=0;function te(){G=0}function ue(){return G}function ce(v){G=v}function xe(){let v=G;return v>=s.maxTextures&&ht("WebGLTextures: Trying to use "+(v+1)+" texture units while this GPU supports only "+s.maxTextures),G+=1,v}function Y(v){let b=[];return b.push(v.wrapS),b.push(v.wrapT),b.push(v.wrapR||0),b.push(v.magFilter),b.push(v.minFilter),b.push(v.anisotropy),b.push(v.internalFormat),b.push(v.format),b.push(v.type),b.push(v.generateMipmaps),b.push(v.mipmapsAutoUpdate),b.push(v.premultiplyAlpha),b.push(v.flipY),b.push(v.unpackAlignment),b.push(v.colorSpace),b.join()}function fe(v,b){let se=n.get(v);if(v.isVideoTexture&&Lt(v),v.isRenderTargetTexture===!1&&v.isExternalTexture!==!0&&v.version>0&&se.__version!==v.version){let Re=v.image;if(Re===null)ht("WebGLRenderer: Texture marked for update but no image data found.");else if(Re.complete===!1)ht("WebGLRenderer: Texture marked for update but image is incomplete");else{Ge(se,v,b);return}}else v.isExternalTexture&&(se.__webglTexture=v.sourceTexture?v.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,se.__webglTexture,i.TEXTURE0+b)}function de(v,b){let se=n.get(v);if(v.isRenderTargetTexture===!1&&v.version>0&&se.__version!==v.version){Ge(se,v,b);return}else v.isExternalTexture&&(se.__webglTexture=v.sourceTexture?v.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,se.__webglTexture,i.TEXTURE0+b)}function he(v,b){let se=n.get(v);if(v.isRenderTargetTexture===!1&&v.version>0&&se.__version!==v.version){Ge(se,v,b);return}t.bindTexture(i.TEXTURE_3D,se.__webglTexture,i.TEXTURE0+b)}function ge(v,b){let se=n.get(v);if(v.version>0&&se.__version!==v.version){$e(se,v,b);return}t.bindTexture(i.TEXTURE_CUBE_MAP,se.__webglTexture,i.TEXTURE0+b)}let De={[fs]:i.REPEAT,[Kn]:i.CLAMP_TO_EDGE,[Xr]:i.MIRRORED_REPEAT},lt={[Kt]:i.NEAREST,[Nc]:i.NEAREST_MIPMAP_NEAREST,[nr]:i.NEAREST_MIPMAP_LINEAR,[un]:i.LINEAR,[ya]:i.LINEAR_MIPMAP_NEAREST,[Pn]:i.LINEAR_MIPMAP_LINEAR},Me={[Oc]:i.NEVER,[pl]:i.ALWAYS,[zc]:i.LESS,[fl]:i.LEQUAL,[Bc]:i.EQUAL,[dl]:i.GEQUAL,[kc]:i.GREATER,[Vc]:i.NOTEQUAL};function He(v,b){if(b.type===Hn&&e.has("OES_texture_float_linear")===!1&&(b.magFilter===un||b.magFilter===ya||b.magFilter===nr||b.magFilter===Pn||b.minFilter===un||b.minFilter===ya||b.minFilter===nr||b.minFilter===Pn)&&ht("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(v,i.TEXTURE_WRAP_S,De[b.wrapS]),i.texParameteri(v,i.TEXTURE_WRAP_T,De[b.wrapT]),(v===i.TEXTURE_3D||v===i.TEXTURE_2D_ARRAY)&&i.texParameteri(v,i.TEXTURE_WRAP_R,De[b.wrapR]),i.texParameteri(v,i.TEXTURE_MAG_FILTER,lt[b.magFilter]),i.texParameteri(v,i.TEXTURE_MIN_FILTER,lt[b.minFilter]),b.compareFunction&&(i.texParameteri(v,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(v,i.TEXTURE_COMPARE_FUNC,Me[b.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Kt||b.minFilter!==nr&&b.minFilter!==Pn||b.type===Hn&&e.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let se=e.get("EXT_texture_filter_anisotropic");i.texParameterf(v,se.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,s.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function d(v,b){let se=!1;v.__webglInit===void 0&&(v.__webglInit=!0,b.addEventListener("dispose",z),H(b));let Re=b.source,ve=h.get(Re);ve===void 0&&(ve={},h.set(Re,ve));let ze=Y(b);if(ze!==v.__cacheKey){ve[ze]===void 0&&(ve[ze]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,se=!0),ve[ze].usedTimes++;let Be=ve[v.__cacheKey];Be!==void 0&&(ve[v.__cacheKey].usedTimes--,Be.usedTimes===0&&ne(b)),v.__cacheKey=ze,v.__webglTexture=ve[ze].texture}return se}function Le(v,b,se){return Math.floor(Math.floor(v/se)/b)}function qe(v,b,se,Re){let ze=v.updateRanges;if(ze.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,b.width,b.height,se,Re,b.data);else{ze.sort((R,re)=>R.start-re.start);let Be=0;for(let R=1;R<ze.length;R++){let re=ze[Be],oe=ze[R],Te=re.start+re.count,Ae=Le(oe.start,b.width,4),Ne=Le(re.start,b.width,4);oe.start<=Te+1&&Ae===Ne&&Le(oe.start+oe.count-1,b.width,4)===Ae?re.count=Math.max(re.count,oe.start+oe.count-re.start):(++Be,ze[Be]=oe)}ze.length=Be+1;let U=t.getParameter(i.UNPACK_ROW_LENGTH),q=t.getParameter(i.UNPACK_SKIP_PIXELS),pe=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,b.width);for(let R=0,re=ze.length;R<re;R++){let oe=ze[R],Te=Math.floor(oe.start/4),Ae=Math.ceil(oe.count/4),Ne=Te%b.width,nt=Math.floor(Te/b.width),Ye=Ae,Se=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Ne),t.pixelStorei(i.UNPACK_SKIP_ROWS,nt),t.texSubImage2D(i.TEXTURE_2D,0,Ne,nt,Ye,Se,se,Re,b.data)}v.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,U),t.pixelStorei(i.UNPACK_SKIP_PIXELS,q),t.pixelStorei(i.UNPACK_SKIP_ROWS,pe)}}function Ge(v,b,se){let Re=i.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(Re=i.TEXTURE_2D_ARRAY),b.isData3DTexture&&(Re=i.TEXTURE_3D);let ve=d(v,b),ze=b.source;t.bindTexture(Re,v.__webglTexture,i.TEXTURE0+se);let Be=n.get(ze);if(ze.version!==Be.__version||ve===!0){if(t.activeTexture(i.TEXTURE0+se),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let Se=Mt.getPrimaries(Mt.workingColorSpace),et=b.colorSpace===qn?null:Mt.getPrimaries(b.colorSpace),ke=b.colorSpace===qn||Se===et?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ke)}t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment);let q=T(b.image,!1,s.maxTextureSize);q=rt(b,q);let pe=r.convert(b.format,b.colorSpace),R=r.convert(b.type),re=w(b.internalFormat,pe,R,b.normalized,b.colorSpace,b.isVideoTexture);He(Re,b);let oe,Te=b.mipmaps,Ae=b.isVideoTexture!==!0,Ne=Be.__version===void 0||ve===!0,nt=ze.dataReady,Ye=S(b,q);if(b.isDepthTexture)re=x(b.format===gi,b.type),Ne&&(Ae?t.texStorage2D(i.TEXTURE_2D,1,re,q.width,q.height):t.texImage2D(i.TEXTURE_2D,0,re,q.width,q.height,0,pe,R,null));else if(b.isDataTexture)if(Te.length>0){Ae&&Ne&&t.texStorage2D(i.TEXTURE_2D,Ye,re,Te[0].width,Te[0].height);for(let Se=0,et=Te.length;Se<et;Se++)oe=Te[Se],Ae?nt&&t.texSubImage2D(i.TEXTURE_2D,Se,0,0,oe.width,oe.height,pe,R,oe.data):t.texImage2D(i.TEXTURE_2D,Se,re,oe.width,oe.height,0,pe,R,oe.data);b.generateMipmaps=!1}else Ae?(Ne&&t.texStorage2D(i.TEXTURE_2D,Ye,re,q.width,q.height),nt&&qe(b,q,pe,R)):t.texImage2D(i.TEXTURE_2D,0,re,q.width,q.height,0,pe,R,q.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){Ae&&Ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ye,re,Te[0].width,Te[0].height,q.depth);for(let Se=0,et=Te.length;Se<et;Se++)if(oe=Te[Se],b.format!==Xn)if(pe!==null)if(Ae){if(nt)if(b.layerUpdates.size>0){let ke=Sl(oe.width,oe.height,b.format,b.type);for(let Ue of b.layerUpdates){let yt=oe.data.subarray(Ue*ke/oe.data.BYTES_PER_ELEMENT,(Ue+1)*ke/oe.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Se,0,0,Ue,oe.width,oe.height,1,pe,yt)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,Se,0,0,0,oe.width,oe.height,q.depth,pe,oe.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,Se,re,oe.width,oe.height,q.depth,0,oe.data,0,0);else ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ae?nt&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,Se,0,0,0,oe.width,oe.height,q.depth,pe,R,oe.data):t.texImage3D(i.TEXTURE_2D_ARRAY,Se,re,oe.width,oe.height,q.depth,0,pe,R,oe.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{Ae&&Ne&&t.texStorage2D(i.TEXTURE_2D,Ye,re,Te[0].width,Te[0].height);for(let Se=0,et=Te.length;Se<et;Se++)oe=Te[Se],b.format!==Xn?pe!==null?Ae?nt&&t.compressedTexSubImage2D(i.TEXTURE_2D,Se,0,0,oe.width,oe.height,pe,oe.data):t.compressedTexImage2D(i.TEXTURE_2D,Se,re,oe.width,oe.height,0,oe.data):ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ae?nt&&t.texSubImage2D(i.TEXTURE_2D,Se,0,0,oe.width,oe.height,pe,R,oe.data):t.texImage2D(i.TEXTURE_2D,Se,re,oe.width,oe.height,0,pe,R,oe.data)}else if(b.isDataArrayTexture)if(Ae){if(Ne&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Ye,re,q.width,q.height,q.depth),nt)if(b.layerUpdates.size>0){let Se=Sl(q.width,q.height,b.format,b.type);for(let et of b.layerUpdates){let ke=q.data.subarray(et*Se/q.data.BYTES_PER_ELEMENT,(et+1)*Se/q.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,q.width,q.height,1,pe,R,ke)}b.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,q.width,q.height,q.depth,pe,R,q.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,re,q.width,q.height,q.depth,0,pe,R,q.data);else if(b.isData3DTexture)Ae?(Ne&&t.texStorage3D(i.TEXTURE_3D,Ye,re,q.width,q.height,q.depth),nt&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,q.width,q.height,q.depth,pe,R,q.data)):t.texImage3D(i.TEXTURE_3D,0,re,q.width,q.height,q.depth,0,pe,R,q.data);else if(b.isFramebufferTexture){if(Ne)if(Ae)t.texStorage2D(i.TEXTURE_2D,Ye,re,q.width,q.height);else{let Se=q.width,et=q.height;for(let ke=0;ke<Ye;ke++)t.texImage2D(i.TEXTURE_2D,ke,re,Se,et,0,pe,R,null),Se>>=1,et>>=1}}else if(b.isHTMLTexture){if("texElementImage2D"in i){let Se=i.canvas;if(Se.hasAttribute("layoutsubtree")||Se.setAttribute("layoutsubtree","true"),q.parentNode!==Se){Se.appendChild(q),m.add(b),Se.onpaint=et=>{let ke=et.changedElements;for(let Ue of m)ke.includes(Ue.image)&&(Ue.needsUpdate=!0)},Se.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,q);else{let ke=i.RGBA,Ue=i.RGBA,yt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,ke,Ue,yt,q)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Te.length>0){if(Ae&&Ne){let Se=ot(Te[0]);t.texStorage2D(i.TEXTURE_2D,Ye,re,Se.width,Se.height)}for(let Se=0,et=Te.length;Se<et;Se++)oe=Te[Se],Ae?nt&&t.texSubImage2D(i.TEXTURE_2D,Se,0,0,pe,R,oe):t.texImage2D(i.TEXTURE_2D,Se,re,pe,R,oe);b.generateMipmaps=!1}else if(Ae){if(Ne){let Se=ot(q);t.texStorage2D(i.TEXTURE_2D,Ye,re,Se.width,Se.height)}nt&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,pe,R,q)}else t.texImage2D(i.TEXTURE_2D,0,re,pe,R,q);D(b)&&b.mipmapsAutoUpdate===!0&&A(Re),Be.__version=ze.version,b.onUpdate&&b.onUpdate(b)}v.__version=b.version}function $e(v,b,se){if(b.image.length!==6)return;let Re=d(v,b),ve=b.source;t.bindTexture(i.TEXTURE_CUBE_MAP,v.__webglTexture,i.TEXTURE0+se);let ze=n.get(ve);if(ve.version!==ze.__version||Re===!0){t.activeTexture(i.TEXTURE0+se);let Be=Mt.getPrimaries(Mt.workingColorSpace),U=b.colorSpace===qn?null:Mt.getPrimaries(b.colorSpace),q=b.colorSpace===qn||Be===U?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,b.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,b.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,q);let pe=b.isCompressedTexture||b.image[0].isCompressedTexture,R=b.image[0]&&b.image[0].isDataTexture,re=[];for(let Ue=0;Ue<6;Ue++)!pe&&!R?re[Ue]=T(b.image[Ue],!0,s.maxCubemapSize):re[Ue]=R?b.image[Ue].image:b.image[Ue],re[Ue]=rt(b,re[Ue]);let oe=re[0],Te=r.convert(b.format,b.colorSpace),Ae=r.convert(b.type),Ne=w(b.internalFormat,Te,Ae,b.normalized,b.colorSpace),nt=b.isVideoTexture!==!0,Ye=ze.__version===void 0||Re===!0,Se=ve.dataReady,et=S(b,oe);He(i.TEXTURE_CUBE_MAP,b);let ke;if(b.isDepthTexture){if(Ne=x(b.format===gi,b.type),Ye)if(nt)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Ne,oe.width,oe.height);else for(let Ue=0;Ue<6;Ue++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,0,Ne,oe.width,oe.height,0,Te,Ae,null)}else if(pe){nt&&Ye&&t.texStorage2D(i.TEXTURE_CUBE_MAP,et,Ne,oe.width,oe.height);for(let Ue=0;Ue<6;Ue++){ke=re[Ue].mipmaps;for(let yt=0;yt<ke.length;yt++){let Wt=ke[yt];b.format!==Xn?Te!==null?nt?Se&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt,0,0,Wt.width,Wt.height,Te,Wt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt,Ne,Wt.width,Wt.height,0,Wt.data):ht("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):nt?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt,0,0,Wt.width,Wt.height,Te,Ae,Wt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt,Ne,Wt.width,Wt.height,0,Te,Ae,Wt.data)}}}else{if(ke=b.mipmaps,nt&&Ye){ke.length>0&&et++;let Ue=ot(re[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,et,Ne,Ue.width,Ue.height)}for(let Ue=0;Ue<6;Ue++)if(R){nt?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,0,0,0,re[Ue].width,re[Ue].height,Te,Ae,re[Ue].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,0,Ne,re[Ue].width,re[Ue].height,0,Te,Ae,re[Ue].data);for(let yt=0;yt<ke.length;yt++){let rn=ke[yt].image[Ue].image;nt?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt+1,0,0,rn.width,rn.height,Te,Ae,rn.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt+1,Ne,rn.width,rn.height,0,Te,Ae,rn.data)}}else{nt?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,0,0,0,Te,Ae,re[Ue]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,0,Ne,Te,Ae,re[Ue]);for(let yt=0;yt<ke.length;yt++){let Wt=ke[yt];nt?Se&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt+1,0,0,Te,Ae,Wt.image[Ue]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Ue,yt+1,Ne,Te,Ae,Wt.image[Ue])}}}D(b)&&b.mipmapsAutoUpdate===!0&&A(i.TEXTURE_CUBE_MAP),ze.__version=ve.version,b.onUpdate&&b.onUpdate(b)}v.__version=b.version}function Ve(v,b,se,Re,ve,ze){let Be=r.convert(se.format,se.colorSpace),U=r.convert(se.type),q=w(se.internalFormat,Be,U,se.normalized,se.colorSpace),pe=n.get(b),R=n.get(se);if(R.__renderTarget=b,!pe.__hasExternalTextures){let re=Math.max(1,b.width>>ze),oe=Math.max(1,b.height>>ze);ve===i.TEXTURE_3D||ve===i.TEXTURE_2D_ARRAY?t.texImage3D(ve,ze,q,re,oe,b.depth,0,Be,U,null):t.texImage2D(ve,ze,q,re,oe,0,Be,U,null)}t.bindFramebuffer(i.FRAMEBUFFER,v),Fe(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Re,ve,R.__webglTexture,0,st(b)):(ve===i.TEXTURE_2D||ve>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ve<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Re,ve,R.__webglTexture,ze),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Xe(v,b,se){if(i.bindRenderbuffer(i.RENDERBUFFER,v),b.depthBuffer){let Re=b.depthTexture,ve=Re&&Re.isDepthTexture?Re.type:null,ze=x(b.stencilBuffer,ve),Be=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Fe(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st(b),ze,b.width,b.height):se?i.renderbufferStorageMultisample(i.RENDERBUFFER,st(b),ze,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,ze,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Be,i.RENDERBUFFER,v)}else{let Re=b.textures;for(let ve=0;ve<Re.length;ve++){let ze=Re[ve],Be=r.convert(ze.format,ze.colorSpace),U=r.convert(ze.type),q=w(ze.internalFormat,Be,U,ze.normalized,ze.colorSpace);Fe(b)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,st(b),q,b.width,b.height):se?i.renderbufferStorageMultisample(i.RENDERBUFFER,st(b),q,b.width,b.height):i.renderbufferStorage(i.RENDERBUFFER,q,b.width,b.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function tt(v,b,se){let Re=b.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,v),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ve=n.get(b.depthTexture);ve.__renderTarget=b;let ze=Re?b.depthTexture.image[0]:b.depthTexture.image;(!ve.__webglTexture||ze.width!==b.width||ze.height!==b.height)&&(ze.width=b.width,ze.height=b.height,b.depthTexture.needsUpdate=!0),Re?ge(b.depthTexture,0):fe(b.depthTexture,0);let Be=ve.__webglTexture,U=st(b),q=Re?i.TEXTURE_CUBE_MAP_POSITIVE_X+se:i.TEXTURE_2D,pe=b.depthTexture.format===gi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(b.depthTexture.format===di)Fe(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,q,Be,0,U):i.framebufferTexture2D(i.FRAMEBUFFER,pe,q,Be,0);else if(b.depthTexture.format===gi)Fe(b)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,pe,q,Be,0,U):i.framebufferTexture2D(i.FRAMEBUFFER,pe,q,Be,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function wt(v){let b=n.get(v),se=v.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==v.depthTexture){let Re=v.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),Re){let ve=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,Re.removeEventListener("dispose",ve)};Re.addEventListener("dispose",ve),b.__depthDisposeCallback=ve}b.__boundDepthTexture=Re}if(v.depthTexture&&!b.__autoAllocateDepthBuffer)if(se)for(let Re=0;Re<6;Re++)tt(b.__webglFramebuffer[Re],v,Re);else v.texture.mipmaps.length>0?tt(b.__webglFramebuffer[0],v,0):tt(b.__webglFramebuffer,v,0);else if(se){b.__webglDepthbuffer=[];for(let Re=0;Re<6;Re++)if(t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[Re]),b.__webglDepthbuffer[Re]===void 0)b.__webglDepthbuffer[Re]=i.createRenderbuffer(),Xe(b.__webglDepthbuffer[Re],v,!1);else{let ve=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ze=b.__webglDepthbuffer[Re];i.bindRenderbuffer(i.RENDERBUFFER,ze),i.framebufferRenderbuffer(i.FRAMEBUFFER,ve,i.RENDERBUFFER,ze)}}else if(v.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=i.createRenderbuffer(),Xe(b.__webglDepthbuffer,v,!1);else{let ve=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ze=b.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,ze),i.framebufferRenderbuffer(i.FRAMEBUFFER,ve,i.RENDERBUFFER,ze)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function mt(v,b,se){let Re=n.get(v);b!==void 0&&Ve(Re.__webglFramebuffer,v,v.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),se!==void 0&&wt(v)}function Dt(v){let b=v.texture,se=n.get(v),Re=n.get(b);v.addEventListener("dispose",Z),H(v);let ve=v.textures,ze=v.isWebGLCubeRenderTarget===!0,Be=ve.length>1;if(Be||(Re.__webglTexture===void 0&&(Re.__webglTexture=i.createTexture()),Re.__version=b.version,a.memory.textures++),ze){se.__webglFramebuffer=[];for(let U=0;U<6;U++)if(b.mipmaps.length>0){se.__webglFramebuffer[U]=[];for(let q=0;q<b.mipmaps.length;q++)se.__webglFramebuffer[U][q]=i.createFramebuffer()}else se.__webglFramebuffer[U]=i.createFramebuffer()}else{if(b.mipmaps.length>0){se.__webglFramebuffer=[];for(let U=0;U<b.mipmaps.length;U++)se.__webglFramebuffer[U]=i.createFramebuffer()}else se.__webglFramebuffer=i.createFramebuffer();if(Be)for(let U=0,q=ve.length;U<q;U++){let pe=n.get(ve[U]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),a.memory.textures++)}if(v.samples>0&&Fe(v)===!1){se.__webglMultisampledFramebuffer=i.createFramebuffer(),se.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,se.__webglMultisampledFramebuffer);for(let U=0;U<ve.length;U++){let q=ve[U];se.__webglColorRenderbuffer[U]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,se.__webglColorRenderbuffer[U]);let pe=r.convert(q.format,q.colorSpace),R=r.convert(q.type),re=w(q.internalFormat,pe,R,q.normalized,q.colorSpace,v.isXRRenderTarget===!0),oe=st(v);i.renderbufferStorageMultisample(i.RENDERBUFFER,oe,re,v.width,v.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+U,i.RENDERBUFFER,se.__webglColorRenderbuffer[U])}i.bindRenderbuffer(i.RENDERBUFFER,null),v.depthBuffer&&(se.__webglDepthRenderbuffer=i.createRenderbuffer(),Xe(se.__webglDepthRenderbuffer,v,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(ze){t.bindTexture(i.TEXTURE_CUBE_MAP,Re.__webglTexture),He(i.TEXTURE_CUBE_MAP,b);for(let U=0;U<6;U++)if(b.mipmaps.length>0)for(let q=0;q<b.mipmaps.length;q++)Ve(se.__webglFramebuffer[U][q],v,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+U,q);else Ve(se.__webglFramebuffer[U],v,b,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+U,0);D(b)?A(i.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}else if(Be){for(let U=0,q=ve.length;U<q;U++){let pe=ve[U],R=n.get(pe),re=i.TEXTURE_2D;(v.isWebGL3DRenderTarget||v.isWebGLArrayRenderTarget)&&(re=v.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,R.__webglTexture),He(re,pe),Ve(se.__webglFramebuffer,v,pe,i.COLOR_ATTACHMENT0+U,re,0),D(pe)&&A(re)}t.unbindTexture()}else{let U=i.TEXTURE_2D;if((v.isWebGL3DRenderTarget||v.isWebGLArrayRenderTarget)&&(U=v.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(U,Re.__webglTexture),He(U,b),b.mipmaps.length>0)for(let q=0;q<b.mipmaps.length;q++)Ve(se.__webglFramebuffer[q],v,b,i.COLOR_ATTACHMENT0,U,q);else Ve(se.__webglFramebuffer,v,b,i.COLOR_ATTACHMENT0,U,0);D(b)?A(U):b.mipmaps.length>0&&i.texParameteri(U,i.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),t.unbindTexture()}v.depthBuffer&&wt(v)}function k(v){let b=v.textures;for(let se=0,Re=b.length;se<Re;se++){let ve=b[se];if(D(ve)&&ve.mipmapsAutoUpdate===!0){let ze=L(v),Be=n.get(ve).__webglTexture;t.bindTexture(ze,Be),A(ze),t.unbindTexture()}}}let pt=[];function ct(v){if(v.samples>0){if(Fe(v)===!1){let b=v.textures,se=v.width,Re=v.height,ve=i.COLOR_BUFFER_BIT,ze=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Be=n.get(v),U=b.length>1;if(U)for(let pe=0;pe<b.length;pe++)t.bindFramebuffer(i.FRAMEBUFFER,Be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Be.__webglMultisampledFramebuffer),v.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Be.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Be.__webglFramebuffer);for(let pe=0;pe<b.length;pe++){if(v.resolveDepthBuffer&&(v.depthBuffer&&(ve|=i.DEPTH_BUFFER_BIT),v.stencilBuffer&&v.resolveStencilBuffer&&(ve|=i.STENCIL_BUFFER_BIT)),U){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Be.__webglColorRenderbuffer[pe]);let R=n.get(b[pe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,R,0)}i.blitFramebuffer(0,0,se,Re,0,0,se,Re,ve,i.NEAREST),c===!0&&(pt.length=0,pt.push(i.COLOR_ATTACHMENT0+pe),v.depthBuffer&&v.storeMultisampledDepthBuffer===!1&&pt.push(ze),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,pt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),U)for(let pe=0;pe<b.length;pe++){t.bindFramebuffer(i.FRAMEBUFFER,Be.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.RENDERBUFFER,Be.__webglColorRenderbuffer[pe]);let R=n.get(b[pe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Be.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+pe,i.TEXTURE_2D,R,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Be.__webglMultisampledFramebuffer)}else if(v.depthBuffer&&v.storeMultisampledDepthBuffer===!1&&c){let b=v.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[b])}}}function st(v){return Math.min(s.maxSamples,v.samples)}function Fe(v){let b=n.get(v);return v.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function Lt(v){let b=a.render.frame;f.get(v)!==b&&(f.set(v,b),v.update())}function rt(v,b){let se=v.colorSpace,Re=v.format,ve=v.type;return v.isCompressedTexture===!0||v.isVideoTexture===!0||se!==Bi&&se!==qn&&(Mt.getTransfer(se)===Nt?(Re!==Xn||ve!==bn)&&ht("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):ut("WebGLTextures: Unsupported texture color space:",se)),b}function ot(v){return typeof HTMLImageElement<"u"&&v instanceof HTMLImageElement?(l.width=v.naturalWidth||v.width,l.height=v.naturalHeight||v.height):typeof VideoFrame<"u"&&v instanceof VideoFrame?(l.width=v.displayWidth,l.height=v.displayHeight):(l.width=v.width,l.height=v.height),l}this.allocateTextureUnit=xe,this.resetTextureUnits=te,this.getTextureUnits=ue,this.setTextureUnits=ce,this.setTexture2D=fe,this.setTexture2DArray=de,this.setTexture3D=he,this.setTextureCube=ge,this.rebindTextures=mt,this.setupRenderTarget=Dt,this.updateRenderTargetMipmap=k,this.updateMultisampleRenderTarget=ct,this.setupDepthRenderbuffer=wt,this.setupFrameBufferTexture=Ve,this.useMultisampledRTT=Fe,this.dispose=K}function Km(i,e){function t(n,s=qn){let r,a=Mt.getTransfer(s);if(n===bn)return i.UNSIGNED_BYTE;if(n===Sa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===ba)return i.UNSIGNED_SHORT_5_5_5_1;if(n===al)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ol)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===sl)return i.BYTE;if(n===rl)return i.SHORT;if(n===Es)return i.UNSIGNED_SHORT;if(n===Ma)return i.INT;if(n===Gn)return i.UNSIGNED_INT;if(n===Hn)return i.FLOAT;if(n===Wn)return i.HALF_FLOAT;if(n===ll)return i.ALPHA;if(n===cl)return i.RGB;if(n===Xn)return i.RGBA;if(n===di)return i.DEPTH_COMPONENT;if(n===gi)return i.DEPTH_STENCIL;if(n===hl)return i.RED;if(n===wa)return i.RED_INTEGER;if(n===Li)return i.RG;if(n===Aa)return i.RG_INTEGER;if(n===Ea)return i.RGBA_INTEGER;if(n===ir||n===sr||n===rr||n===ar)if(a===Nt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ir)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===sr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===rr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ar)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ir)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===sr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===rr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ar)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ta||n===Ca||n===Ra||n===Pa)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ta)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ca)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Ra)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Pa)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ia||n===La||n===Na||n===Da||n===Ua||n===or||n===Fa)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ia||n===La)return a===Nt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Na)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Da)return r.COMPRESSED_R11_EAC;if(n===Ua)return r.COMPRESSED_SIGNED_R11_EAC;if(n===or)return r.COMPRESSED_RG11_EAC;if(n===Fa)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Oa||n===za||n===Ba||n===ka||n===Va||n===Ga||n===Ha||n===Wa||n===Xa||n===qa||n===Ya||n===Za||n===Ja||n===$a)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oa)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===za)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ba)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ka)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Va)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ga)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ha)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Wa)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Xa)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===qa)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Ya)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Za)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ja)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===$a)return a===Nt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ka||n===ja||n===Qa)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Ka)return a===Nt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ja)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Qa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===eo||n===to||n===lr||n===no)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===eo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===to)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===lr)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===no)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Xi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var jm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Qm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Fl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ys(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Cn({vertexShader:jm,fragmentShader:Qm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Mn(new Gi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ol=class extends jn{constructor(e,t){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,f=null,m=null,u=null,h=null,_=null,E=typeof XRWebGLBinding<"u",p=new Fl,g={},T=t.getContextAttributes(),D=null,A=null,L=[],w=[],x=new St,S=null,H=null,P=new ln;P.viewport=new Gt;let z=new ln;z.viewport=new Gt;let Z=[P,z],ee=new da,N=null,K=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let fe=L[Y];return fe===void 0&&(fe=new gs,L[Y]=fe),fe.getTargetRaySpace()},this.getControllerGrip=function(Y){let fe=L[Y];return fe===void 0&&(fe=new gs,L[Y]=fe),fe.getGripSpace()},this.getHand=function(Y){let fe=L[Y];return fe===void 0&&(fe=new gs,L[Y]=fe),fe.getHandSpace()};function le(Y){let fe=w.indexOf(Y.inputSource);if(fe===-1)return;let de=L[fe];de!==void 0&&(de.update(Y.inputSource,Y.frame,l||a),de.dispatchEvent({type:Y.type,data:Y.inputSource}))}function ne(){s.removeEventListener("select",le),s.removeEventListener("selectstart",le),s.removeEventListener("selectend",le),s.removeEventListener("squeeze",le),s.removeEventListener("squeezestart",le),s.removeEventListener("squeezeend",le),s.removeEventListener("end",ne),s.removeEventListener("inputsourceschange",B);for(let Y=0;Y<L.length;Y++){let fe=w[Y];fe!==null&&(w[Y]=null,L[Y].disconnect(fe))}N=null,K=null,p.reset();for(let Y in g)delete g[Y];if(e.setRenderTarget(D),h=null,u=null,m=null,s=null,A=null,xe.stop(),n.isPresenting=!1,e.setPixelRatio(S),e.setSize(x.width,x.height,!1),H!==null){let Y=H.camera;Y.fov=H.fov,Y.zoom=H.zoom,Y.updateProjectionMatrix(),H=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&ht("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,n.isPresenting===!0&&ht("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return u!==null?u:h},this.getBinding=function(){return m===null&&E&&(m=new XRWebGLBinding(s,t)),m},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(D=e.getRenderTarget(),s.addEventListener("select",le),s.addEventListener("selectstart",le),s.addEventListener("selectend",le),s.addEventListener("squeeze",le),s.addEventListener("squeezestart",le),s.addEventListener("squeezeend",le),s.addEventListener("end",ne),s.addEventListener("inputsourceschange",B),T.xrCompatible!==!0&&await t.makeXRCompatible(),S=e.getPixelRatio(),e.getSize(x),E&&"createProjectionLayer"in XRWebGLBinding.prototype){let de=null,he=null,ge=null;T.depth&&(ge=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,de=T.stencil?gi:di,he=T.stencil?Xi:Gn);let De={colorFormat:t.RGBA8,depthFormat:ge,scaleFactor:r};m=this.getBinding(),u=m.createProjectionLayer(De),s.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),A=new fn(u.textureWidth,u.textureHeight,{format:Xn,type:bn,depthTexture:new pi(u.textureWidth,u.textureHeight,he,void 0,void 0,void 0,void 0,void 0,void 0,de),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let de={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};h=new XRWebGLLayer(s,t,de),s.updateRenderState({baseLayer:h}),e.setPixelRatio(1),e.setSize(h.framebufferWidth,h.framebufferHeight,!1),A=new fn(h.framebufferWidth,h.framebufferHeight,{format:Xn,type:bn,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),xe.setContext(s),xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function B(Y){for(let fe=0;fe<Y.removed.length;fe++){let de=Y.removed[fe],he=w.indexOf(de);he>=0&&(w[he]=null,L[he].disconnect(de))}for(let fe=0;fe<Y.added.length;fe++){let de=Y.added[fe],he=w.indexOf(de);if(he===-1){for(let De=0;De<L.length;De++)if(De>=w.length){w.push(de),he=De;break}else if(w[De]===null){w[De]=de,he=De;break}if(he===-1)break}let ge=L[he];ge&&ge.connect(de)}}function G(Y,fe){fe===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(fe.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let fe=Y.near,de=Y.far;p.texture!==null&&(p.depthNear>0&&(fe=p.depthNear),p.depthFar>0&&(de=p.depthFar)),ee.near=z.near=P.near=fe,ee.far=z.far=P.far=de,(N!==ee.near||K!==ee.far)&&(s.updateRenderState({depthNear:ee.near,depthFar:ee.far}),N=ee.near,K=ee.far),ee.layers.mask=Y.layers.mask|6,P.layers.mask=ee.layers.mask&-5,z.layers.mask=ee.layers.mask&-3;let he=Y.parent,ge=ee.cameras;G(ee,he);for(let De=0;De<ge.length;De++)G(ge[De],he);ee.projectionMatrix.copy(P.projectionMatrix),ee.projectionMatrixInverse.copy(P.projectionMatrixInverse),H===null&&Y.isPerspectiveCamera&&(H={camera:Y,fov:Y.fov,zoom:Y.zoom}),te(Y,ee,he)};function te(Y,fe,de){de===null?Y.matrix.copy(fe.matrixWorld):(Y.matrix.copy(de.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(fe.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(fe.projectionMatrix),Y.projectionMatrixInverse.copy(fe.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=Yr*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return ee},this.getFoveation=function(){if(!(u===null&&h===null))return c},this.setFoveation=function(Y){c=Y,u!==null&&(u.fixedFoveation=Y),h!==null&&h.fixedFoveation!==void 0&&(h.fixedFoveation=Y)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(ee)},this.getCameraTexture=function(Y){return g[Y]};let ue=null;function ce(Y,fe){if(f=fe.getViewerPose(l||a),_=fe,f!==null){let de=f.views;h!==null&&(e.setRenderTargetFramebuffer(A,h.framebuffer),e.setRenderTarget(A));let he=!1;de.length!==ee.cameras.length&&(ee.cameras.length=0,he=!0);for(let Me=0;Me<de.length;Me++){let He=de[Me],d=null;if(h!==null)d=h.getViewport(He);else{let qe=m.getViewSubImage(u,He);d=qe.viewport,Me===0&&(e.setRenderTargetTextures(A,qe.colorTexture,qe.depthStencilTexture),e.setRenderTarget(A))}let Le=Z[Me];Le===void 0&&(Le=new ln,Le.layers.enable(Me),Le.viewport=new Gt,Z[Me]=Le),Le.matrix.fromArray(He.transform.matrix),Le.matrix.decompose(Le.position,Le.quaternion,Le.scale),Le.projectionMatrix.fromArray(He.projectionMatrix),Le.projectionMatrixInverse.copy(Le.projectionMatrix).invert(),Le.viewport.set(d.x,d.y,d.width,d.height),Me===0&&(ee.matrix.copy(Le.matrix),ee.matrix.decompose(ee.position,ee.quaternion,ee.scale)),he===!0&&ee.cameras.push(Le)}let ge=s.enabledFeatures;if(ge&&ge.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&E){m=n.getBinding();let Me=m.getDepthInformation(de[0]);Me&&Me.isValid&&Me.texture&&p.init(Me,s.renderState)}if(ge&&ge.includes("camera-access")&&E){e.state.unbindTexture(),m=n.getBinding();for(let Me=0;Me<de.length;Me++){let He=de[Me].camera;if(He){let d=g[He];d||(d=new Ys,g[He]=d);let Le=m.getCameraImage(He);d.sourceTexture=Le}}}}for(let de=0;de<L.length;de++){let he=w[de],ge=L[de];he!==null&&ge!==void 0&&ge.update(he,fe,l||a)}ue&&ue(Y,fe),fe.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:fe}),_=null}let xe=new _h;xe.setAnimationLoop(ce),this.setAnimationLoop=function(Y){ue=Y},this.dispose=function(){}}},eg=new zt,Rh=new dt;Rh.set(-1,0,0,0,1,0,0,0,1);function tg(i,e){function t(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,_l(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,T,D,A){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),m(p,g)):g.isMeshPhongMaterial?(r(p,g),f(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),u(p,g),g.isMeshPhysicalMaterial&&h(p,g,A)):g.isMeshMatcapMaterial?(r(p,g),_(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),E(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?c(p,g,T,D):g.isSpriteMaterial?l(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,t(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===dn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,t(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===dn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,t(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,t(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let T=e.get(g),D=T.envMap,A=T.envMapRotation;D&&(p.envMap.value=D,p.envMapRotation.value.setFromMatrix4(eg.makeRotationFromEuler(A)).transpose(),D.isCubeTexture&&D.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Rh),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function c(p,g,T,D){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*T,p.scale.value=D*.5,g.map&&(p.map.value=g.map,t(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function l(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,t(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,t(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function f(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function m(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function u(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function h(p,g,T){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,t(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===dn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=T.texture,p.transmissionSamplerSize.value.set(T.width,T.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,g){g.matcap&&(p.matcap.value=g.matcap)}function E(p,g){let T=e.get(g).light;p.referencePosition.value.setFromMatrixPosition(T.matrixWorld),p.nearDistance.value=T.shadow.camera.near,p.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ng(i,e,t,n){let s={},r={};function a(T,D){let A=D.program;n.uniformBlockBinding(T,A,s[T.id])}function o(T,D){let A=s[T.id];A===void 0&&(_(T),A=c(T),s[T.id]=A,T.addEventListener("dispose",p));let L=D.program;n.updateUBOMapping(T,L);let w=e.render.frame;r[T.id]!==w&&(l(T),r[T.id]=w)}function c(T){let D=i.createBuffer(),A=T.__size,L=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,D),i.bufferData(i.UNIFORM_BUFFER,A,L),i.bindBuffer(i.UNIFORM_BUFFER,null),D}function l(T){let D=s[T.id],A=T.uniforms,L=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,D);for(let w=0,x=A.length;w<x;w++){let S=A[w];if(Array.isArray(S))for(let H=0,P=S.length;H<P;H++)f(S[H],w,H,L);else f(S,w,0,L)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(T,D,A,L){if(u(T,D,A,L)===!0){let w=T.__offset,x=T.value;if(Array.isArray(x)){let S=0;for(let H=0;H<x.length;H++){let P=x[H],z=E(P,!0);m(P,T.__data,S),S+=z.storage/Float32Array.BYTES_PER_ELEMENT}}else m(x,T.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,w,T.__data)}}function m(T,D,A){typeof T=="number"||typeof T=="boolean"?D[A]=T:T.isMatrix3?(D[A]=T.elements[0],D[A+1]=T.elements[1],D[A+2]=T.elements[2],D[A+3]=0,D[A+4]=T.elements[3],D[A+5]=T.elements[4],D[A+6]=T.elements[5],D[A+7]=0,D[A+8]=T.elements[6],D[A+9]=T.elements[7],D[A+10]=T.elements[8],D[A+11]=0):ArrayBuffer.isView(T)?D.set(T.subarray(0,D.length-A),A):T.toArray(D,A)}function u(T,D,A,L){let w=T.value,x=D+"_"+A;if(Array.isArray(w)){L[x]===void 0&&(L[x]=[]);let S=L[x],H=!1;for(let P=0;P<w.length;P++)h(w[P],S,P)===!0&&(H=!0);return H}return h(w,L,x)}function h(T,D,A){if(D[A]===void 0)return typeof T=="number"||typeof T=="boolean"?D[A]=T:ArrayBuffer.isView(T)?D[A]=T.slice():D[A]=T.clone(),!0;{let L=D[A];if(typeof T=="number"||typeof T=="boolean"){if(L!==T)return D[A]=T,!0}else{if(ArrayBuffer.isView(T))return!0;if(L.equals(T)===!1)return L.copy(T),!0}}return!1}function _(T){let D=T.uniforms,A=0,L=16;for(let x=0,S=D.length;x<S;x++){let H=Array.isArray(D[x])?D[x]:[D[x]];for(let P=0,z=H.length;P<z;P++){let Z=H[P],ee=Array.isArray(Z.value)?Z.value:[Z.value],N=Array.isArray(D[x])||Array.isArray(Z.value),K=A;for(let ne=0,B=ee.length;ne<B;ne++){let G=ee[ne],te=E(G,N),ue=A%L,ce=ue%te.boundary,xe=ue+ce;A+=ce,xe!==0&&L-xe<te.storage&&(A+=L-xe),ne===0&&(K=A),A+=te.storage}let le=Z.type==="int"?Int32Array:Z.type==="uint"?Uint32Array:Float32Array;Z.__data=new le((A-K)/Float32Array.BYTES_PER_ELEMENT),Z.__offset=K}}let w=A%L;return w>0&&(A+=L-w),T.__size=A,T.__cache={},this}function E(T,D){let A={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(A.boundary=4,A.storage=4):T.isVector2?(A.boundary=8,A.storage=8):T.isVector3||T.isColor?(A.boundary=16,A.storage=12):T.isVector4?(A.boundary=16,A.storage=16):T.isMatrix3?(A.boundary=16,A.storage=48):T.isMatrix4?(A.boundary=16,A.storage=64):T.isTexture?ht("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(T)?(A.boundary=16,A.storage=T.byteLength):ht("WebGLRenderer: Unsupported uniform value type.",T),D===!0&&(A.boundary=16,A.storage=Math.ceil(A.storage/16)*16),A}function p(T){let D=T.target;D.removeEventListener("dispose",p),i.deleteBuffer(s[D.id]),delete s[D.id],delete r[D.id]}function g(){for(let T in s)i.deleteBuffer(s[T]);s={},r={}}return{bind:a,update:o,dispose:g}}var ig=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),ti=null;function sg(){return ti===null&&(ti=new Kr(ig,16,16,Li,Wn),ti.name="DFG_LUT",ti.minFilter=un,ti.magFilter=un,ti.wrapS=Kn,ti.wrapT=Kn,ti.generateMipmaps=!1,ti.needsUpdate=!0),ti}var ao=class{constructor(e={}){let{canvas:t=Hc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:f="default",failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:u=!1,outputBufferType:h=bn}=e;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let E=h,p=new Set([Ea,Aa,wa]),g=new Set([bn,Gn,Es,Xi,Sa,ba]),T=new Uint32Array(4),D=new Int32Array(4),A={textures:[],min:[],max:[],resolution:[]},L=null,w=null,x=[],S=[],H=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ei,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,z=!1,Z=null,ee=null,N=null,K=null;this._outputColorSpace=_n;let le=0,ne=0,B=null,G=-1,te=null,ue=new Gt,ce=new Gt,xe=null,Y=new It(0),fe=0,de=t.width,he=t.height,ge=1,De=null,lt=null,Me=new Gt(0,0,de,he),He=new Gt(0,0,de,he),d=!1,Le=new Vi,qe=new jr,Ge=!1,$e=!1,Ve=new zt,Xe=new ae,tt=new Gt,wt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},mt=!1;function Dt(){return B===null?ge:1}let k=n;function pt(M,O){return t.getContext(M,O)}let ct,st,Fe,Lt,rt,ot,v,b,se,Re,ve,ze,Be,U,q,pe,R,re,oe,Te,Ae,Ne,nt;try{let M={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:f,failIfMajorPerformanceCaveat:m};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",et,!1),t.addEventListener("webglcontextrestored",ke,!1),t.addEventListener("webglcontextcreationerror",Ue,!1),k===null){let O="webgl2";if(k=pt(O,M),k===null)throw pt(O)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ye()}catch(M){throw t.removeEventListener("webglcontextlost",et,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",Ue,!1),ut("WebGLRenderer: "+M.message),M}function Ye(){ct=new mp(k),ct.init(),Ae=new Km(k,ct),st=new sp(k,ct,e,Ae),Fe=new Jm(k,ct),st.reversedDepthBuffer&&u&&Fe.buffers.depth.setReversed(!0),ee=k.createFramebuffer(),N=k.createFramebuffer(),K=k.createFramebuffer(),Lt=new vp(k),rt=new Um,ot=new $m(k,ct,Fe,rt,st,Ae,Lt),v=new pp(P),b=new _u(k),Ne=new np(k,b),se=new gp(k,b,Lt,Ne),Re=new yp(k,se,b,Ne,Lt),re=new _p(k,st,ot),q=new rp(rt),ve=new Dm(P,v,ct,st,Ne,q),ze=new tg(P,rt),Be=new Om,U=new Hm(ct),R=new tp(P,v,Fe,Re,_,c),pe=new Zm(P,Re,st),nt=new ng(k,Lt,st,Fe),oe=new ip(k,ct,Lt),Te=new xp(k,ct,Lt),Lt.programs=ve.programs,P.capabilities=st,P.extensions=ct,P.properties=rt,P.renderLists=Be,P.shadowMap=pe,P.state=Fe,P.info=Lt}E!==bn&&(H=new Sp(E,t.width,t.height,o,s,r));let Se=new Ol(P,k);this.xr=Se,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let M=ct.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=ct.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(M){M!==void 0&&(ge=M,this.setSize(de,he,!1))},this.getSize=function(M){return M.set(de,he)},this.setSize=function(M,O,Q=!0){if(Se.isPresenting){ht("WebGLRenderer: Can't change size while VR device is presenting.");return}de=M,he=O,t.width=Math.floor(M*ge),t.height=Math.floor(O*ge),Q===!0&&(t.style.width=M+"px",t.style.height=O+"px"),H!==null&&H.setSize(t.width,t.height),this.setViewport(0,0,M,O)},this.getDrawingBufferSize=function(M){return M.set(de*ge,he*ge).floor()},this.setDrawingBufferSize=function(M,O,Q){de=M,he=O,ge=Q,t.width=Math.floor(M*Q),t.height=Math.floor(O*Q),this.setViewport(0,0,M,O)},this.setEffects=function(M){if(E===bn){ut("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let O=0;O<M.length;O++)if(M[O].isOutputPass===!0){ht("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}H.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ue)},this.getViewport=function(M){return M.copy(Me)},this.setViewport=function(M,O,Q,j){M.isVector4?Me.set(M.x,M.y,M.z,M.w):Me.set(M,O,Q,j),Fe.viewport(ue.copy(Me).multiplyScalar(Dt()).round())},this.getScissor=function(M){return M.copy(He)},this.setScissor=function(M,O,Q,j){M.isVector4?He.set(M.x,M.y,M.z,M.w):He.set(M,O,Q,j),Fe.scissor(ce.copy(He).multiplyScalar(Dt()).round())},this.getScissorTest=function(){return d},this.setScissorTest=function(M){Fe.setScissorTest(d=M)},this.setOpaqueSort=function(M){De=M},this.setTransparentSort=function(M){lt=M},this.getClearColor=function(M){return M.copy(R.getClearColor())},this.setClearColor=function(){R.setClearColor(...arguments)},this.getClearAlpha=function(){return R.getClearAlpha()},this.setClearAlpha=function(){R.setClearAlpha(...arguments)},this.clear=function(M=!0,O=!0,Q=!0){let j=0;if(M){let $=!1;if(B!==null){let Oe=B.texture.format;$=p.has(Oe)}if($){let Oe=B.texture.type,_e=g.has(Oe),ye=R.getClearColor(),Pe=R.getClearAlpha(),we=ye.r,Ze=ye.g,at=ye.b;_e?(T[0]=we,T[1]=Ze,T[2]=at,T[3]=Pe,k.clearBufferuiv(k.COLOR,0,T)):(D[0]=we,D[1]=Ze,D[2]=at,D[3]=Pe,k.clearBufferiv(k.COLOR,0,D))}else j|=k.COLOR_BUFFER_BIT}O&&(j|=k.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(j|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),j!==0&&k.clear(j)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),Z=M},this.dispose=function(){t.removeEventListener("webglcontextlost",et,!1),t.removeEventListener("webglcontextrestored",ke,!1),t.removeEventListener("webglcontextcreationerror",Ue,!1),R.dispose(),Be.dispose(),U.dispose(),ot.dispose(),rt.dispose(),v.dispose(),Re.dispose(),se.dispose(),Ne.dispose(),nt.dispose(),ve.dispose(),Se.dispose(),Se.removeEventListener("sessionstart",Nn),Se.removeEventListener("sessionend",Ni),pn.stop()};function et(M){M.preventDefault(),gl("WebGLRenderer: Context Lost."),z=!0}function ke(){gl("WebGLRenderer: Context Restored."),z=!1;let M=Lt.autoReset,O=pe.enabled,Q=pe.autoUpdate,j=pe.needsUpdate,$=pe.type;Ye(),Lt.autoReset=M,pe.enabled=O,pe.autoUpdate=Q,pe.needsUpdate=j,pe.type=$}function Ue(M){ut("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function yt(M){let O=M.target;O.removeEventListener("dispose",yt),Wt(O)}function Wt(M){rn(M),rt.remove(M)}function rn(M){let O=rt.get(M).programs;O!==void 0&&(O.forEach(function(Q){ve.releaseProgram(Q)}),M.isShaderMaterial&&ve.releaseShaderCache(M))}this.renderBufferDirect=function(M,O,Q,j,$,Oe){O===null&&(O=wt);let _e=$.isMesh&&$.matrixWorld.determinantAffine()<0,ye=Ee(M,O,Q,j,$);Fe.setMaterial(j,_e);let Pe=Q.index,we=1;if(j.wireframe===!0){if(Pe=se.getWireframeAttribute(Q),Pe===void 0)return;we=2}let Ze=Q.drawRange,at=Q.attributes.position,We=Ze.start*we,gt=(Ze.start+Ze.count)*we;Oe!==null&&(We=Math.max(We,Oe.start*we),gt=Math.min(gt,(Oe.start+Oe.count)*we)),Pe!==null?(We=Math.max(We,0),gt=Math.min(gt,Pe.count)):at!=null&&(We=Math.max(We,0),gt=Math.min(gt,at.count));let Bt=gt-We;if(Bt<0||Bt===1/0)return;Ne.setup($,j,ye,Q,Pe);let vt,xt=oe;if(Pe!==null&&(vt=b.get(Pe),xt=Te,xt.setIndex(vt)),$.isMesh)j.wireframe===!0?(Fe.setLineWidth(j.wireframeLinewidth*Dt()),xt.setMode(k.LINES)):xt.setMode(k.TRIANGLES);else if($.isLine){let Xt=j.linewidth;Xt===void 0&&(Xt=1),Fe.setLineWidth(Xt*Dt()),$.isLineSegments?xt.setMode(k.LINES):$.isLineLoop?xt.setMode(k.LINE_LOOP):xt.setMode(k.LINE_STRIP)}else $.isPoints?xt.setMode(k.POINTS):$.isSprite&&xt.setMode(k.TRIANGLES);if($.isBatchedMesh)if(ct.get("WEBGL_multi_draw"))xt.renderMultiDraw($._multiDrawStarts,$._multiDrawCounts,$._multiDrawCount);else{let Xt=$._multiDrawStarts,it=$._multiDrawCounts,jt=$._multiDrawCount,Et=Pe?b.get(Pe).bytesPerElement:1,Un=rt.get(j).currentProgram.getUniforms();for(let Zt=0;Zt<jt;Zt++)Un.setValue(k,"_gl_DrawID",Zt),xt.render(Xt[Zt]/Et,it[Zt])}else if($.isInstancedMesh)xt.renderInstances(We,Bt,$.count);else if(Q.isInstancedBufferGeometry){let Xt=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,it=Math.min(Q.instanceCount,Xt);xt.renderInstances(We,Bt,it)}else xt.render(We,Bt)};function xi(M,O,Q,j){Z!==null&&M.isNodeMaterial&&Z.setObject(j,M),Ge===!0&&q.setState(M,Q,!1),M.transparent===!0&&M.side===Rn&&M.forceSinglePass===!1?(M.side=dn,M.needsUpdate=!0,Dn(M,O,j),M.side=Ii,M.needsUpdate=!0,Dn(M,O,j),M.side=Rn):Dn(M,O,j)}this.compile=function(M,O,Q=null){Q===null&&(Q=M),Z!==null&&Z.renderStart(M,O,Q),w=U.get(Q),w.init(O),S.push(w),Q.traverseVisible(function($){$.isLight&&$.layers.test(O.layers)&&(w.pushLight($),$.castShadow&&w.pushShadow($))}),M!==Q&&M.traverseVisible(function($){$.isLight&&$.layers.test(O.layers)&&(w.pushLight($),$.castShadow&&w.pushShadow($))}),w.setupLights(),Z!==null&&Z.updateLights(w.state.lightsArray),$e=this.localClippingEnabled,Ge=q.init(this.clippingPlanes,$e),Ge===!0&&q.setGlobalState(this.clippingPlanes,O),Z!==null&&pe.render(w.state.shadowsArray,Q,O);let j=new Set;return M.traverse(function($){if(!($.isMesh||$.isPoints||$.isLine||$.isSprite))return;let Oe=$.material;if(Oe)if(Array.isArray(Oe))for(let _e=0;_e<Oe.length;_e++){let ye=Oe[_e];xi(ye,Q,O,$),j.add(ye)}else xi(Oe,Q,O,$),j.add(Oe)}),w=S.pop(),Z!==null&&Z.renderEnd(),j},this.compileAsync=function(M,O,Q=null){let j=this.compile(M,O,Q);return new Promise($=>{function Oe(){if(j.forEach(function(_e){let Pe=rt.get(_e).currentProgram;(Pe===void 0||Pe.isReady())&&j.delete(_e)}),j.size===0){$(M);return}setTimeout(Oe,10)}ct.get("KHR_parallel_shader_compile")!==null?Oe():setTimeout(Oe,10)})};let Ln=null;function Yi(M){Ln&&Ln(M)}function Nn(){pn.stop()}function Ni(){pn.start()}let pn=new _h;pn.setAnimationLoop(Yi),typeof self<"u"&&pn.setContext(self),this.setAnimationLoop=function(M){Ln=M,Se.setAnimationLoop(M),M===null?pn.stop():pn.start()},Se.addEventListener("sessionstart",Nn),Se.addEventListener("sessionend",Ni),this.render=function(M,O){if(O!==void 0&&O.isCamera!==!0){ut("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;Z!==null&&Z.renderStart(M,O);let Q=Se.enabled===!0&&Se.isPresenting===!0,j=H!==null&&(B===null||Q)&&H.begin(P,B);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),O.parent===null&&O.matrixWorldAutoUpdate===!0&&O.updateMatrixWorld(),Se.enabled===!0&&Se.isPresenting===!0&&(H===null||H.isCompositing()===!1)&&(Se.cameraAutoUpdate===!0&&Se.updateCamera(O),O=Se.getCamera()),M.isScene===!0&&M.onBeforeRender(P,M,O,B),w=U.get(M,S.length),w.init(O),w.state.textureUnits=ot.getTextureUnits(),S.push(w),Ve.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),O.isArrayCamera?qe.setFromArrayCamera(O):Le.setFromProjectionMatrix(Ve,An,O.reversedDepth),$e=this.localClippingEnabled,Ge=q.init(this.clippingPlanes,$e),L=Be.get(M,x.length),L.init(),x.push(L),this.info.render.frame++,Se.enabled===!0&&Se.isPresenting===!0){let _e=P.xr.getDepthSensingMesh();_e!==null&&si(_e,O,-1/0,P.sortObjects)}si(M,O,0,P.sortObjects),L.finish(),Z!==null&&Z.updateLights(w.state.lightsArray),P.sortObjects===!0&&L.sort(De,lt),mt=Se.enabled===!1||Se.isPresenting===!1||Se.hasDepthSensing()===!1,mt&&R.addToRenderList(L,M),this.info.autoReset===!0&&this.info.reset(),Ge===!0&&q.beginShadows();let $=w.state.shadowsArray;if(pe.render($,M,O),Ge===!0&&q.endShadows(),(j&&H.hasRenderPass())===!1){let _e=L.opaque,ye=L.transmissive;if(w.setupLights(),O.isArrayCamera){let Pe=O.cameras;if(ye.length>0)for(let we=0,Ze=Pe.length;we<Ze;we++){let at=Pe[we];tn(_e,ye,M,at)}mt&&R.render(M);for(let we=0,Ze=Pe.length;we<Ze;we++){let at=Pe[we];Zi(L,M,at,at.viewport)}}else ye.length>0&&tn(_e,ye,M,O),mt&&R.render(M),Zi(L,M,O)}B!==null&&ne===0&&(ot.updateMultisampleRenderTarget(B),ot.updateRenderTargetMipmap(B)),j&&H.end(P),M.isScene===!0&&M.onAfterRender(P,M,O),Ne.resetDefaultState(),G=-1,te=null,S.pop(),S.length>0?(w=S[S.length-1],ot.setTextureUnits(w.state.textureUnits),Ge===!0&&q.setGlobalState(P.clippingPlanes,w.state.camera)):w=null,x.pop(),x.length>0?L=x[x.length-1]:L=null,Z!==null&&Z.renderEnd()};function si(M,O,Q,j){if(M.visible===!1)return;if(M.layers.test(O.layers)){if(M.isGroup)Q=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(O);else if(M.isLight)w.pushLight(M),M.castShadow&&w.pushShadow(M);else if(M.isSprite){let _e=O.isArrayCamera?qe:Le;if(!M.frustumCulled||M.intersectsFrustum(_e)){j&&tt.setFromMatrixPosition(M.matrixWorld).applyMatrix4(Ve);let ye=Re.update(M),Pe=M.material;Pe.visible&&L.push(M,ye,Pe,Q,tt.z,null,O)}}else if(M.isMesh||M.isLine||M.isPoints){let _e=O.isArrayCamera?qe:Le;if(!M.frustumCulled||M.intersectsFrustum(_e)){let ye=Re.update(M),Pe=M.material;if(j&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),tt.copy(M.boundingSphere.center)):(ye.boundingSphere===null&&ye.computeBoundingSphere(),tt.copy(ye.boundingSphere.center)),tt.applyMatrix4(M.matrixWorld).applyMatrix4(Ve)),Array.isArray(Pe)){let we=ye.groups;for(let Ze=0,at=we.length;Ze<at;Ze++){let We=we[Ze],gt=Pe[We.materialIndex];gt&&gt.visible&&L.push(M,ye,gt,Q,tt.z,We,O)}}else Pe.visible&&L.push(M,ye,Pe,Q,tt.z,null,O)}}}let Oe=M.children;for(let _e=0,ye=Oe.length;_e<ye;_e++)si(Oe[_e],O,Q,j)}function Zi(M,O,Q,j){let{opaque:$,transmissive:Oe,transparent:_e}=M;w.setupLightsView(Q),Ge===!0&&q.setGlobalState(P.clippingPlanes,Q),j&&Fe.viewport(ue.copy(j)),$.length>0&&Yt($,O,Q),Oe.length>0&&Yt(Oe,O,Q),_e.length>0&&Yt(_e,O,Q),Fe.buffers.depth.setTest(!0),Fe.buffers.depth.setMask(!0),Fe.buffers.color.setMask(!0),Fe.setPolygonOffset(!1)}function tn(M,O,Q,j){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(w.state.transmissionRenderTarget[j.id]===void 0){let We=ct.has("EXT_color_buffer_half_float")||ct.has("EXT_color_buffer_float");w.state.transmissionRenderTarget[j.id]=new fn(1,1,{generateMipmaps:!0,type:We?Wn:bn,minFilter:Pn,samples:Math.max(4,st.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Mt.workingColorSpace})}let Oe=w.state.transmissionRenderTarget[j.id],_e=j.viewport||ue;Oe.setSize(_e.z*P.transmissionResolutionScale,_e.w*P.transmissionResolutionScale);let ye=P.getRenderTarget(),Pe=P.getActiveCubeFace(),we=P.getActiveMipmapLevel();P.setRenderTarget(Oe),P.getClearColor(Y),fe=P.getClearAlpha(),fe<1&&P.setClearColor(16777215,.5),P.clear(),mt&&R.render(Q);let Ze=P.toneMapping;P.toneMapping=ei;let at=j.viewport;if(j.viewport!==void 0&&(j.viewport=void 0),w.setupLightsView(j),Ge===!0&&q.setGlobalState(P.clippingPlanes,j),Yt(M,Q,j),ot.updateMultisampleRenderTarget(Oe),ot.updateRenderTargetMipmap(Oe),ct.has("WEBGL_multisampled_render_to_texture")===!1){let We=!1;for(let gt=0,Bt=O.length;gt<Bt;gt++){let vt=O[gt],{object:xt,geometry:Xt,material:it,group:jt}=vt;if(it.side===Rn&&xt.layers.test(j.layers)){let Et=it.side;it.side=dn,it.needsUpdate=!0,vi(xt,Q,j,Xt,it,jt),it.side=Et,it.needsUpdate=!0,We=!0}}We===!0&&(ot.updateMultisampleRenderTarget(Oe),ot.updateRenderTargetMipmap(Oe))}P.setRenderTarget(ye,Pe,we),P.setClearColor(Y,fe),at!==void 0&&(j.viewport=at),P.toneMapping=Ze}function Yt(M,O,Q){let j=O.isScene===!0?O.overrideMaterial:null;for(let $=0,Oe=M.length;$<Oe;$++){let _e=M[$],{object:ye,geometry:Pe,group:we}=_e,Ze=_e.material;Ze.allowOverride===!0&&j!==null&&(Ze=j),ye.layers.test(Q.layers)&&vi(ye,O,Q,Pe,Ze,we)}}function vi(M,O,Q,j,$,Oe){Z!==null&&$.isNodeMaterial&&Z.setObject(M,$),M.onBeforeRender(P,O,Q,j,$,Oe),M.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),$.onBeforeRender(P,O,Q,j,M,Oe),$.transparent===!0&&$.side===Rn&&$.forceSinglePass===!1?($.side=dn,$.needsUpdate=!0,P.renderBufferDirect(Q,O,j,$,M,Oe),$.side=Ii,$.needsUpdate=!0,P.renderBufferDirect(Q,O,j,$,M,Oe),$.side=Rn):P.renderBufferDirect(Q,O,j,$,M,Oe),M.onAfterRender(P,O,Q,j,$,Oe)}function Ji(M){let O=0;for(let Q of M)Q.texture!==null&&O++;return O}function Dn(M,O,Q){O.isScene!==!0&&(O=wt);let j=rt.get(M),$=w.state.lights,Oe=w.state.shadowsArray,_e=$.state.version,ye=ve.getParameters(M,$.state,Oe,O,Q,w.state.lightProbeGridArray),Pe=ve.getProgramCacheKey(ye),we=j.programs;j.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?O.environment:null,j.fog=O.fog;let Ze=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;j.envMap=v.get(M.envMap||j.environment,Ze),j.envMapRotation=j.environment!==null&&M.envMap===null?O.environmentRotation:M.envMapRotation,we===void 0&&(M.addEventListener("dispose",yt),we=new Map,j.programs=we,j.programVariants=new Map);let at=we.get(Pe);if(at!==void 0){if(j.currentProgram===at&&j.lightsStateVersion===_e)return W(M,ye),at}else ye.uniforms=ve.getUniforms(M),Z!==null&&M.isNodeMaterial&&Z.build(M,Q,ye),M.onBeforeCompile(ye,P),at=ve.acquireProgram(ye,Pe),we.set(Pe,at),j.uniforms=ye.uniforms;let We=j.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(We.clippingPlanes=q.uniform),W(M,ye),j.needsLights=Ke(M),j.lightsStateVersion=_e,j.needsLights&&(We.ambientLightColor.value=$.state.ambient,We.lightProbe.value=$.state.probe,We.sunLights.value=$.state.sun,We.sunLightShadows.value=$.state.sunShadow,We.directionalLights.value=$.state.directional,We.directionalLightShadows.value=$.state.directionalShadow,We.spotLights.value=$.state.spot,We.spotLightShadows.value=$.state.spotShadow,We.rectAreaLights.value=$.state.rectArea,We.ltc_1.value=$.state.rectAreaLTC1,We.ltc_2.value=$.state.rectAreaLTC2,We.pointLights.value=$.state.point,We.pointLightShadows.value=$.state.pointShadow,We.hemisphereLights.value=$.state.hemi,We.sunShadowMatrix.value=$.state.sunShadowMatrix,We.sunShadowCascade.value=$.state.sunShadowCascade,We.directionalShadowMatrix.value=$.state.directionalShadowMatrix,We.spotLightMatrix.value=$.state.spotLightMatrix,We.spotLightMap.value=$.state.spotLightMap,We.pointShadowMatrix.value=$.state.pointShadowMatrix),j.numLightProbeGrids=Ji(w.state.lightProbeGridArray),j.currentProgram=at,j.uniformsList=null,at}function F(M,O,Q,j,$){let Oe=rt.get(M),_e=Oe.currentProgram.id+","+j+","+$,ye=Oe.programVariants.get(_e);return ye===void 0?(ye=Dn(M,O,Q),Oe.programVariants.set(_e,ye)):(Oe.currentProgram=ye,Oe.uniformsList=null,Oe.outputColorSpace=j,Oe.toneMapping=$),ye}function C(M){if(M.uniformsList===null){let O=M.currentProgram.getUniforms();M.uniformsList=Ts.seqWithValue(O.seq,M.uniforms)}return M.uniformsList}function W(M,O){let Q=rt.get(M);Q.outputColorSpace=O.outputColorSpace,Q.batching=O.batching,Q.batchingColor=O.batchingColor,Q.instancing=O.instancing,Q.instancingColor=O.instancingColor,Q.instancingMorph=O.instancingMorph,Q.skinning=O.skinning,Q.morphTargets=O.morphTargets,Q.morphNormals=O.morphNormals,Q.morphColors=O.morphColors,Q.morphTargetsCount=O.morphTargetsCount,Q.numClippingPlanes=O.numClippingPlanes,Q.numIntersection=O.numClipIntersection,Q.vertexAlphas=O.vertexAlphas,Q.vertexTangents=O.vertexTangents,Q.toneMapping=O.toneMapping}function Ee(M,O,Q,j,$){O.isScene!==!0&&(O=wt),ot.resetTextureUnits();let Oe=O.fog,_e=j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial?O.environment:null,ye=B===null?P.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:Mt.workingColorSpace,Pe=j.isMeshStandardMaterial||j.isMeshLambertMaterial&&!j.envMap||j.isMeshPhongMaterial&&!j.envMap,we=v.get(j.envMap||_e,Pe),Ze=j.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,at=!!Q.attributes.tangent&&(!!j.normalMap||j.anisotropy>0),We=!!Q.morphAttributes.position,gt=!!Q.morphAttributes.normal,Bt=!!Q.morphAttributes.color,vt=ei;j.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(vt=P.toneMapping);let xt=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,Xt=xt!==void 0?xt.length:0,it=rt.get(j),jt=w.state.lights;if(Ge===!0&&($e===!0||M!==te)){let kt=M===te&&j.id===G;q.setState(j,M,kt)}let Et=!1,Un=!1;j.version===it.__version?it.needsLights&&it.lightsStateVersion!==jt.state.version||$.isBatchedMesh&&it.batching===!1||!$.isBatchedMesh&&it.batching===!0||$.isBatchedMesh&&it.batchingColor===!0&&$._colorsTexture===null||$.isBatchedMesh&&it.batchingColor===!1&&$._colorsTexture!==null||$.isInstancedMesh&&it.instancing===!1||!$.isInstancedMesh&&it.instancing===!0||$.isSkinnedMesh&&it.skinning===!1||!$.isSkinnedMesh&&it.skinning===!0||$.isInstancedMesh&&it.instancingColor===!0&&$.instanceColor===null||$.isInstancedMesh&&it.instancingColor===!1&&$.instanceColor!==null||$.isInstancedMesh&&it.instancingMorph===!0&&$.morphTexture===null||$.isInstancedMesh&&it.instancingMorph===!1&&$.morphTexture!==null||it.envMap!==we||j.fog===!0&&it.fog!==Oe||it.numClippingPlanes!==void 0&&(it.numClippingPlanes!==q.numPlanes||it.numIntersection!==q.numIntersection)||it.vertexAlphas!==Ze||it.vertexTangents!==at||it.morphTargets!==We||it.morphNormals!==gt||it.morphColors!==Bt||it.morphTargetsCount!==Xt||it.numLightProbeGrids!==Ji(w.state.lightProbeGridArray)?Et=!0:(it.outputColorSpace!==ye||it.toneMapping!==vt)&&(Un=!0):(Et=!0,it.__version=j.version);let Zt=it.currentProgram;(Et===!0||Un===!0)&&(Zt=Un===!0?F(j,O,$,ye,vt):Dn(j,O,$),Z&&j.isNodeMaterial&&Z.onUpdateProgram(j,Zt,it));let Yn=!1,Fn=!1,ri=!1,At=Zt.getUniforms(),qt=it.uniforms;if(Fe.useProgram(Zt.program)&&(Yn=!0,Fn=!0,ri=!0),j.id!==G&&(G=j.id,Fn=!0),Yn||te!==M){Fe.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),At.setValue(k,"projectionMatrix",M.projectionMatrix),At.setValue(k,"viewMatrix",M.matrixWorldInverse);let Jt=At.map.cameraPosition;Jt!==void 0&&Jt.setValue(k,Xe.setFromMatrixPosition(M.matrixWorld)),st.logarithmicDepthBuffer&&At.setValue(k,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(j.isMeshPhongMaterial||j.isMeshToonMaterial||j.isMeshLambertMaterial||j.isMeshBasicMaterial||j.isMeshStandardMaterial||j.isShaderMaterial)&&At.setValue(k,"isOrthographic",M.isOrthographicCamera===!0),te!==M&&(te=M,Fn=!0,ri=!0)}if(it.needsLights&&(jt.state.sunShadowMap.length>0&&At.setValue(k,"sunShadowMap",jt.state.sunShadowMap,ot),jt.state.directionalShadowMap.length>0&&At.setValue(k,"directionalShadowMap",jt.state.directionalShadowMap,ot),jt.state.spotShadowMap.length>0&&At.setValue(k,"spotShadowMap",jt.state.spotShadowMap,ot),jt.state.pointShadowMap.length>0&&At.setValue(k,"pointShadowMap",jt.state.pointShadowMap,ot)),$.isSkinnedMesh){At.setOptional(k,$,"bindMatrix"),At.setOptional(k,$,"bindMatrixInverse");let kt=$.skeleton;kt&&(kt.boneTexture===null&&kt.computeBoneTexture(),At.setValue(k,"boneTexture",kt.boneTexture,ot))}$.isBatchedMesh&&(At.setOptional(k,$,"batchingTexture"),At.setValue(k,"batchingTexture",$._matricesTexture,ot),At.setOptional(k,$,"batchingIdTexture"),At.setValue(k,"batchingIdTexture",$._indirectTexture,ot),At.setOptional(k,$,"batchingColorTexture"),$._colorsTexture!==null&&At.setValue(k,"batchingColorTexture",$._colorsTexture,ot));let mn=Q.morphAttributes;if((mn.position!==void 0||mn.normal!==void 0||mn.color!==void 0)&&re.update($,Q,Zt),(Fn||it.receiveShadow!==$.receiveShadow)&&(it.receiveShadow=$.receiveShadow,At.setValue(k,"receiveShadow",$.receiveShadow)),(j.isMeshStandardMaterial||j.isMeshLambertMaterial||j.isMeshPhongMaterial)&&j.envMap===null&&O.environment!==null&&(qt.envMapIntensity.value=O.environmentIntensity),qt.dfgLUT!==void 0&&(qt.dfgLUT.value=sg()),Fn){if(At.setValue(k,"toneMappingExposure",P.toneMappingExposure),it.needsLights&&be(qt,ri),Oe&&j.fog===!0&&ze.refreshFogUniforms(qt,Oe),ze.refreshMaterialUniforms(qt,j,ge,he,w.state.transmissionRenderTarget[M.id]),it.needsLights&&it.numLightProbeGrids>0){let kt=A,Jt=0;for(let gn of w.state.lightProbeGridArray)gn.texture!==null&&(kt.textures[Jt]=gn.texture,kt.min[Jt]=gn.boundingBox.min,kt.max[Jt]=gn.boundingBox.max,kt.resolution[Jt]=gn.resolution,Jt++);for(let gn in kt)kt[gn].length=Jt;qt.probesSH.value=kt.textures,qt.probesMin.value=kt.min,qt.probesMax.value=kt.max,qt.probesResolution.value=kt.resolution}Ts.upload(k,C(it),qt,ot)}if(j.isShaderMaterial&&j.uniformsNeedUpdate===!0&&(Ts.upload(k,C(it),qt,ot),j.uniformsNeedUpdate=!1),j.isSpriteMaterial&&At.setValue(k,"center",$.center),At.setValue(k,"modelViewMatrix",$.modelViewMatrix),At.setValue(k,"normalMatrix",$.normalMatrix),At.setValue(k,"modelMatrix",$.matrixWorld),j.uniformsGroups!==void 0){let kt=j.uniformsGroups;for(let Jt=0,gn=kt.length;Jt<gn;Jt++){let $i=kt[Jt];nt.update($i,Zt),nt.bind($i,Zt)}}return Zt}function be(M,O){M.ambientLightColor.needsUpdate=O,M.lightProbe.needsUpdate=O,M.sunLights.needsUpdate=O,M.sunLightShadows.needsUpdate=O,M.directionalLights.needsUpdate=O,M.directionalLightShadows.needsUpdate=O,M.pointLights.needsUpdate=O,M.pointLightShadows.needsUpdate=O,M.spotLights.needsUpdate=O,M.spotLightShadows.needsUpdate=O,M.rectAreaLights.needsUpdate=O,M.hemisphereLights.needsUpdate=O}function Ke(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return le},this.getActiveMipmapLevel=function(){return ne},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(M,O,Q){let j=rt.get(M);j.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,j.__autoAllocateDepthBuffer===!1&&(j.__useRenderToTexture=!1),rt.get(M.texture).__webglTexture=O,rt.get(M.depthTexture).__webglTexture=j.__autoAllocateDepthBuffer?void 0:Q,j.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,O){let Q=rt.get(M);Q.__webglFramebuffer=O,Q.__useDefaultFramebuffer=O===void 0},this.setRenderTarget=function(M,O=0,Q=0){B=M,le=O,ne=Q;let j=null,$=!1,Oe=!1;if(M){let ye=rt.get(M);if(ye.__useDefaultFramebuffer!==void 0){Fe.bindFramebuffer(k.FRAMEBUFFER,ye.__webglFramebuffer),ue.copy(M.viewport),ce.copy(M.scissor),xe=M.scissorTest,Fe.viewport(ue),Fe.scissor(ce),Fe.setScissorTest(xe),G=-1;return}else if(ye.__webglFramebuffer===void 0)ot.setupRenderTarget(M);else if(ye.__hasExternalTextures)ot.rebindTextures(M,rt.get(M.texture).__webglTexture,rt.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let Ze=M.depthTexture;if(ye.__boundDepthTexture!==Ze){if(Ze!==null&&rt.has(Ze)&&(M.width!==Ze.image.width||M.height!==Ze.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ot.setupDepthRenderbuffer(M)}}let Pe=M.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(Oe=!0);let we=rt.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(we[O])?j=we[O][Q]:j=we[O],$=!0):M.samples>0&&ot.useMultisampledRTT(M)===!1?j=rt.get(M).__webglMultisampledFramebuffer:Array.isArray(we)?j=we[Q]:j=we,ue.copy(M.viewport),ce.copy(M.scissor),xe=M.scissorTest}else ue.copy(Me).multiplyScalar(ge).floor(),ce.copy(He).multiplyScalar(ge).floor(),xe=d;if(Q!==0&&(j=ee),Fe.bindFramebuffer(k.FRAMEBUFFER,j)&&Fe.drawBuffers(M,j),Fe.viewport(ue),Fe.scissor(ce),Fe.setScissorTest(xe),$){let ye=rt.get(M.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+O,ye.__webglTexture,Q)}else if(Oe){let ye=O;for(let Pe=0;Pe<M.textures.length;Pe++){let we=rt.get(M.textures[Pe]);k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0+Pe,we.__webglTexture,Q,ye)}}else if(M!==null&&Q!==0){let ye=rt.get(M.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,ye.__webglTexture,Q)}G=-1};function je(M){let O=rt.get(M);return(O.__readFormat!==M.format||O.__readType!==M.type)&&(O.__readFormat=M.format,O.__readType=M.type,O.__formatReadable=st.textureFormatReadable(M.format),O.__typeReadable=st.textureTypeReadable(M.type)),O}this.readRenderTargetPixels=function(M,O,Q,j,$,Oe,_e,ye=0){if(!(M&&M.isWebGLRenderTarget)){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Pe=rt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&_e!==void 0&&(Pe=Pe[_e],Array.isArray(Pe)&&(Pe=Pe[0])),Pe){Fe.bindFramebuffer(k.FRAMEBUFFER,Pe);try{let we=M.textures[ye],Ze=we.format,at=we.type;M.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let We=je(we);if(We.__formatReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(We.__typeReadable===!1){ut("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}O>=0&&O<=M.width-j&&Q>=0&&Q<=M.height-$&&k.readPixels(O,Q,j,$,Ae.convert(Ze),Ae.convert(at),Oe)}finally{let we=B!==null?rt.get(B).__webglFramebuffer:null;Fe.bindFramebuffer(k.FRAMEBUFFER,we)}}},this.readRenderTargetPixelsAsync=async function(M,O,Q,j,$,Oe,_e,ye=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Pe=rt.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&_e!==void 0&&(Pe=Pe[_e],Array.isArray(Pe)&&(Pe=Pe[0])),Pe)if(O>=0&&O<=M.width-j&&Q>=0&&Q<=M.height-$){Fe.bindFramebuffer(k.FRAMEBUFFER,Pe);let we=M.textures[ye],Ze=we.format,at=we.type;M.textures.length>1&&k.readBuffer(k.COLOR_ATTACHMENT0+ye);let We=je(we);if(We.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(We.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let gt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,gt),k.bufferData(k.PIXEL_PACK_BUFFER,Oe.byteLength,k.STREAM_READ),k.readPixels(O,Q,j,$,Ae.convert(Ze),Ae.convert(at),0),k.bindBuffer(k.PIXEL_PACK_BUFFER,null);let Bt=B!==null?rt.get(B).__webglFramebuffer:null;Fe.bindFramebuffer(k.FRAMEBUFFER,Bt);let vt=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await Xc(k,vt,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,gt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,Oe),k.bindBuffer(k.PIXEL_PACK_BUFFER,null),k.deleteBuffer(gt),k.deleteSync(vt),Oe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,O=null,Q=0){let j=Math.pow(2,-Q),$=Math.floor(M.image.width*j),Oe=Math.floor(M.image.height*j),_e=O!==null?O.x:0,ye=O!==null?O.y:0;ot.setTexture2D(M,0),k.copyTexSubImage2D(k.TEXTURE_2D,Q,0,0,_e,ye,$,Oe),Fe.unbindTexture()},this.copyTextureToTexture=function(M,O,Q=null,j=null,$=0,Oe=0){let _e,ye,Pe,we,Ze,at,We,gt,Bt,vt=M.isCompressedTexture?M.mipmaps[Oe]:M.image;if(Q!==null)_e=Q.max.x-Q.min.x,ye=Q.max.y-Q.min.y,Pe=Q.isBox3?Q.max.z-Q.min.z:1,we=Q.min.x,Ze=Q.min.y,at=Q.isBox3?Q.min.z:0;else{let At=Math.pow(2,-$);_e=Math.floor(vt.width*At),ye=Math.floor(vt.height*At),M.isDataArrayTexture?Pe=vt.depth:M.isData3DTexture?Pe=Math.floor(vt.depth*At):Pe=1,we=0,Ze=0,at=0}j!==null?(We=j.x,gt=j.y,Bt=j.z):(We=0,gt=0,Bt=0);let xt=Ae.convert(O.format),Xt=Ae.convert(O.type),it;O.isData3DTexture?(ot.setTexture3D(O,0),it=k.TEXTURE_3D):O.isDataArrayTexture||O.isCompressedArrayTexture?(ot.setTexture2DArray(O,0),it=k.TEXTURE_2D_ARRAY):(ot.setTexture2D(O,0),it=k.TEXTURE_2D),Fe.activeTexture(k.TEXTURE0),Fe.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,O.flipY),Fe.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,O.premultiplyAlpha),Fe.pixelStorei(k.UNPACK_ALIGNMENT,O.unpackAlignment);let jt=Fe.getParameter(k.UNPACK_ROW_LENGTH),Et=Fe.getParameter(k.UNPACK_IMAGE_HEIGHT),Un=Fe.getParameter(k.UNPACK_SKIP_PIXELS),Zt=Fe.getParameter(k.UNPACK_SKIP_ROWS),Yn=Fe.getParameter(k.UNPACK_SKIP_IMAGES);Fe.pixelStorei(k.UNPACK_ROW_LENGTH,vt.width),Fe.pixelStorei(k.UNPACK_IMAGE_HEIGHT,vt.height),Fe.pixelStorei(k.UNPACK_SKIP_PIXELS,we),Fe.pixelStorei(k.UNPACK_SKIP_ROWS,Ze),Fe.pixelStorei(k.UNPACK_SKIP_IMAGES,at);let Fn=M.isDataArrayTexture||M.isData3DTexture,ri=O.isDataArrayTexture||O.isData3DTexture;if(M.isDepthTexture){let At=rt.get(M),qt=rt.get(O),mn=rt.get(At.__renderTarget),kt=rt.get(qt.__renderTarget);Fe.bindFramebuffer(k.READ_FRAMEBUFFER,mn.__webglFramebuffer),Fe.bindFramebuffer(k.DRAW_FRAMEBUFFER,kt.__webglFramebuffer);for(let Jt=0;Jt<Pe;Jt++)Fn&&(k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,rt.get(M).__webglTexture,$,at+Jt),k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,rt.get(O).__webglTexture,Oe,Bt+Jt)),k.blitFramebuffer(we,Ze,we+_e,Ze+ye,We,gt,We+_e,gt+ye,k.DEPTH_BUFFER_BIT,k.NEAREST);Fe.bindFramebuffer(k.READ_FRAMEBUFFER,null),Fe.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else if($!==0||M.isRenderTargetTexture||rt.has(M)){let At=rt.get(M),qt=rt.get(O);Fe.bindFramebuffer(k.READ_FRAMEBUFFER,N),Fe.bindFramebuffer(k.DRAW_FRAMEBUFFER,K);for(let mn=0;mn<Pe;mn++)Fn?k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,At.__webglTexture,$,at+mn):k.framebufferTexture2D(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,At.__webglTexture,$),ri?k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,qt.__webglTexture,Oe,Bt+mn):k.framebufferTexture2D(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_2D,qt.__webglTexture,Oe),$!==0?k.blitFramebuffer(we,Ze,we+_e,Ze+ye,We,gt,We+_e,gt+ye,k.COLOR_BUFFER_BIT,k.NEAREST):ri?k.copyTexSubImage3D(it,Oe,We,gt,Bt+mn,we,Ze,_e,ye):k.copyTexSubImage2D(it,Oe,We,gt,we,Ze,_e,ye);Fe.bindFramebuffer(k.READ_FRAMEBUFFER,null),Fe.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else ri?M.isDataTexture||M.isData3DTexture?k.texSubImage3D(it,Oe,We,gt,Bt,_e,ye,Pe,xt,Xt,vt.data):O.isCompressedArrayTexture?k.compressedTexSubImage3D(it,Oe,We,gt,Bt,_e,ye,Pe,xt,vt.data):k.texSubImage3D(it,Oe,We,gt,Bt,_e,ye,Pe,xt,Xt,vt):M.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,Oe,We,gt,_e,ye,xt,Xt,vt.data):M.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,Oe,We,gt,vt.width,vt.height,xt,vt.data):k.texSubImage2D(k.TEXTURE_2D,Oe,We,gt,_e,ye,xt,Xt,vt);Fe.pixelStorei(k.UNPACK_ROW_LENGTH,jt),Fe.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Et),Fe.pixelStorei(k.UNPACK_SKIP_PIXELS,Un),Fe.pixelStorei(k.UNPACK_SKIP_ROWS,Zt),Fe.pixelStorei(k.UNPACK_SKIP_IMAGES,Yn),Oe===0&&O.generateMipmaps===!0&&O.mipmapsAutoUpdate===!0&&k.generateMipmap(it),Fe.unbindTexture()},this.initRenderTarget=function(M){rt.get(M).__webglFramebuffer===void 0&&ot.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?ot.setTextureCube(M,0):M.isData3DTexture?ot.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?ot.setTexture2DArray(M,0):ot.setTexture2D(M,0),Fe.unbindTexture()},this.resetState=function(){le=0,ne=0,B=null,Fe.reset(),Ne.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return An}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Mt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Mt._getUnpackColorSpace()}};var Ph=(i,e)=>{let{klemm:t,weich:n,R:s}=e,r={de:{finger:"Zieh mit dem Finger, dann dreht es sich. Ein Tipp wendet es.",maus:"Zieh mit der Maus, dann dreht es sich. Ein Klick wendet es.",fingerE:"Zieh mit dem Finger, dann dreht es sich.",mausE:"Zieh mit der Maus, dann dreht es sich.",wende:"Umdrehen"},en:{finger:"Drag with your finger to turn it. Tap to flip it over.",maus:"Drag with the mouse to turn it. Click to flip it over.",fingerE:"Drag with your finger to turn it.",mausE:"Drag with the mouse to turn it.",wende:"Turn it over"},fr:{finger:"Fais glisser ton doigt pour faire tourner l’objet. Touche-le pour le retourner.",maus:"Fais glisser la souris pour faire tourner l’objet. Clique pour le retourner.",fingerE:"Fais glisser ton doigt pour faire tourner l’objet.",mausE:"Fais glisser la souris pour faire tourner l’objet.",wende:"Retourner"},it:{finger:"Trascina con il dito per girare l’oggetto. Un tocco lo rovescia.",maus:"Trascina con il mouse per girare l’oggetto. Un clic lo rovescia.",fingerE:"Trascina con il dito per girare l’oggetto.",mausE:"Trascina con il mouse per girare l’oggetto.",wende:"Rovescia"},es:{finger:"Arrastra con el dedo para girar el objeto. Tócalo para darle la vuelta.",maus:"Arrastra con el ratón para girar el objeto. Haz clic para darle la vuelta.",fingerE:"Arrastra con el dedo para girar el objeto.",mausE:"Arrastra con el ratón para girar el objeto.",wende:"Darle la vuelta"}},a=`.gp{position:absolute;z-index:5;inset:auto 0 0 0;padding:70px 18px max(20px,calc(env(safe-area-inset-bottom) + 12px));display:flex;flex-direction:column;align-items:center;gap:11px;text-align:center;background:linear-gradient(transparent,#080506c7 74px,#080506f2);opacity:0;visibility:hidden;transform:translateY(16px);transition:opacity .35s,transform .35s,visibility .35s;pointer-events:none}
.gp.an{opacity:1;visibility:visible;transform:none}.gp button{pointer-events:auto}
.gt{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:min(560px,100%)}
.gt h3{margin:0;font:700 21px/1.2 'Playfair Display',serif;color:#fff3dc;text-shadow:0 1px 3px #000,0 0 14px #000;text-wrap:balance}
.gt p{margin:0;font:400 16px/1.42 Inter,system-ui,sans-serif;color:#eadfca;text-shadow:0 1px 3px #000;text-wrap:pretty}.gt h3:empty,.gt p:empty{display:none}
.gt .gh{font:15px/1.35 'Special Elite',monospace;color:#cdbda6;transition:opacity .5s}.gt .gh.aus{opacity:0}
.gk{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;width:min(620px,100%)}
.gk button{flex:1 1 40%;min-width:0;min-height:50px;padding:9px 16px;border-radius:14px;border:1px solid #ffffff2b;background:#1c1012e6;font:600 16px/1.25 Inter,system-ui,sans-serif;color:#f1e8d8;text-wrap:balance}
.gk button.gold{flex:1 1 100%;border:0;background:linear-gradient(#f3d595,#d9a652);color:#1d130a;font-weight:700;font-size:17.5px;min-height:54px;box-shadow:0 6px 30px #000a,0 0 40px #e8b45e40}
.gw{position:absolute;z-index:5;width:52px;height:52px;margin:-26px 0 0 -26px;opacity:0;visibility:hidden;transition:opacity .35s}.gw.an{opacity:1;visibility:visible}.gw svg{width:25px;height:25px}
.hilft .gp,.hilft .gw{visibility:hidden}
@media (orientation:portrait) and (max-height:700px){.gp{padding-top:52px;gap:9px}.gt .gh.aus{display:none}}
@media (min-width:760px) and (min-height:541px){.gk button,.gk button.gold{flex:1 1 0}.gt h3{font-size:24px}.gt p{font-size:17px}}
@media (orientation:landscape) and (max-height:540px){.gp{inset:54px 0 0 auto;width:min(43%,370px);justify-content:center;padding:4px max(14px,env(safe-area-inset-right)) 14px 40px;transform:translateX(16px);background:none}.gt p{font-size:15px;line-height:1.36}.gt h3{font-size:19px}.gk{gap:8px}.gk button,.gk button.gold{flex:1 1 100%;min-height:44px;padding:6px 14px;font-size:15.5px}}
:host(.gross) .gt p{font-size:18.5px}:host(.gross) .gt h3{font-size:24px}:host(.gross) .gt .gh{font-size:17px}:host(.gross) .gk button{font-size:18px}
@media (orientation:landscape) and (max-height:540px){:host(.gross) .gt p{font-size:16px;line-height:1.3}:host(.gross) .gt h3{font-size:19px}:host(.gross) .gt .gh{font-size:15px;line-height:1.25}:host(.gross) .gk button{font-size:16.5px}}
@media (orientation:landscape) and (max-height:380px){.gp{gap:7px;padding-top:0;padding-bottom:8px}.gt{gap:3px}.gk{gap:6px}.gk button,.gk button.gold{min-height:42px;padding:4px 12px}.gt .gh.aus{display:none}}
@media (orientation:landscape) and (max-height:540px){.gp.hell::before{content:'';position:absolute;z-index:-1;inset:-54px 0 0 -30px;background:linear-gradient(90deg,transparent,#080506a8 92px,#080506d6)}}
.gp.e1 .gt .gh{display:none}.gp.e2 .gk button,.gp.e2 .gk button.gold{flex:1 1 40%;padding:6px 10px;font-size:15.5px}.gp.e3 .gt p{font-size:14.5px;line-height:1.3}.gp.e3 .gt h3{font-size:18px}:host(.gross) .gp.e2 .gk button{font-size:16px}:host(.gross) .gp.e3 .gt p{font-size:15.5px}`,o=`attribute float seite; attribute vec2 rand; varying vec2 vV; varying vec3 vN,vP; varying float vS; uniform vec3 wo; uniform vec4 wie; uniform float mass,inhand;
vec3 dr(vec3 v){ return v+2.*cross(wie.xyz,cross(wie.xyz,v)+wie.w*v); }
void main(){ vec3 p=dr(position*mass)+wo; vV=uv+rand*smoothstep(.985,.80,abs(dot(normalize(cameraPosition-wo),dr(vec3(0.,0.,1.))))); vN=dr(normal); vP=p; vS=seite; vec4 v=viewMatrix*vec4(p,1.); float m=(viewMatrix*vec4(wo,1.)).z; v.z=m+(v.z-m)*(1.-.62*inhand); gl_Position=projectionMatrix*v; }`,c=A=>`precision highp float; varying vec2 vV; varying vec3 vN,vP; varying float vS; uniform sampler2D vorn,hinten,sv,sh; uniform vec3 farbe; uniform vec4 rad; uniform vec2 roll; uniform float inhand,glanz,rauh,fest; ${A}
void main(){ vec2 vU=vV; { float x=(vU.x-rad.x)/max(rad.y,.0001); if(abs(x)<.985&&vU.y>rad.z&&vU.y<rad.w) vU.x=rad.x+rad.y*sin(clamp(asin(x)+mod(roll.x,roll.y),-1.4,1.4)); } float al=1.; if(fest<.5){ float a=texture2D(vorn,vS<.5?vU:vec2(1.-vU.x,vU.y)).a; al=clamp((a-.5)/max(fwidth(a),.0001)+.5,0.,1.); if(al<.02) discard; }
 vec3 k; vec4 s; if(vS<.5){ k=texture2D(vorn,vU).rgb; s=texture2D(sv,vU); } else { k=texture2D(hinten,vU).rgb; s=texture2D(sh,vU); } k=k*(1.-s.a)+s.rgb*(.72+.42*dot(k,vec3(.3,.55,.15)));
 vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N;
 vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
 vec3 L=normalize(X*-.52+Y*.66+Z*.74); float l0=.74/length(vec3(.52,.66,.74)),h=clamp(.50+.50*max(dot(N,L),0.)/l0,0.,1.22);
 float g=pow(max(dot(N,normalize(L+V)),0.),rauh)*glanz; vec3 c=k*h+g*(.18+k)*vec3(1.,.86,.62)*.85; c/=1.+max(max(c.r,max(c.g,c.b))-.9,0.)*.7;
 gl_FragColor=vec4(mix(malen(k*farbe*ton,N,V,glanz*.6,0.,vP),c,inhand),al); }`,l=`attribute float seite; attribute vec2 rand; varying vec3 vT,vN,vP; varying float vS; uniform vec3 wo; uniform vec4 wie; uniform float mass,inhand; vec3 dr(vec3 v){ return v+2.*cross(wie.xyz,cross(wie.xyz,v)+wie.w*v); }
void main(){ vec3 p=dr(position*mass)+wo; vT=vec3(uv,rand.x); vS=seite; vN=dr(normal); vP=p; vec4 v=viewMatrix*vec4(p,1.); float m=(viewMatrix*vec4(wo,1.)).z; v.z=m+(v.z-m)*(1.-.62*inhand); gl_Position=projectionMatrix*v; }`,f=A=>`precision highp float; varying vec3 vT,vN,vP; varying float vS; uniform sampler2D vorn,hinten; uniform vec3 farbe; uniform vec4 kugel; uniform vec2 kipp; uniform float kehr,inhand,glanz; ${A}
vec3 ku(vec3 n){ return texture2D(vorn,kugel.xy+vec2(n.x,-n.y)*kugel.zw).rgb; }
void main(){ vec3 V=normalize(cameraPosition-vP),N=normalize(vN); vec3 n=(viewMatrix*vec4(N,0.)).xyz,o=vec3(n.x,n.y*kipp.x+n.z*kipp.y,n.z*kipp.x-n.y*kipp.y); vec3 k=vS<.5?texture2D(vorn,vec2(vT.x+kehr,vT.y)).rgb:ku(o); k*=texture2D(hinten,vec2(vT.x,vT.z)).rgb*2.;
 vec3 c=k*clamp(ku(n)/max(ku(o),vec3(.05)),.5,1.6); c/=1.+max(max(c.r,max(c.g,c.b))-.92,0.)*.7; gl_FragColor=vec4(mix(malen(k*farbe*ton,N,V,glanz*.6,0.,vP),c,inhand),1.); }`,m=`attribute float unten; varying vec3 vN,vP; varying float vS; uniform vec3 wo; uniform vec4 wie; uniform vec2 um; uniform float mass,inhand,dreh,hoch; vec3 dr(vec3 v){ return v+2.*cross(wie.xyz,cross(wie.xyz,v)+wie.w*v); }
void main(){ float c=cos(dreh),s=sin(dreh); vec3 q=vec3(um+vec2(c*position.x+s*position.y,c*position.y-s*position.x)+unten*vec2(.45,-.7)*hoch,hoch*(1.-.6*unten)+position.z); vec3 p=dr(q*mass)+wo; vN=dr(vec3(0.,0.,1.)); vP=p; vS=unten; vec4 v=viewMatrix*vec4(p,1.); float m=(viewMatrix*vec4(wo,1.)).z; v.z=m+(v.z-m)*(1.-.62*inhand); gl_Position=projectionMatrix*v; }`,u=A=>`precision highp float; varying vec3 vN,vP; varying float vS; uniform vec3 lack,farbe; uniform float inhand; ${A}
void main(){ if(vS>.5){ gl_FragColor=vec4(.10,.06,.03,.34); return; } vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N; vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),Z=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]); vec3 L=normalize(X*-.52+Y*.66+Z*.74);
 vec3 c=lack*(.55+.6*max(dot(N,L),0.))+pow(max(dot(N,normalize(L+V)),0.),18.)*vec3(.30,.34,.42)*.5; gl_FragColor=vec4(mix(malen(lack*farbe*ton,N,V,.1,0.,vP),c,inhand),1.); }`;function h(A,L){let w=[],x=[],S=[],H=(z,Z,ee,N)=>(w.push(Z*L,z*L,0,ee*L,z*L,0),x.push(N,N),w.length/3-2);for(let z of[1,0])for(let Z of A.some(ee=>ee[2])?[-1,1]:[0]){let ee=-1;for(let[N,K,le=0]of A){let ne=Z?H(N,Z*le,Z*K,z):H(N,-K,K,z);ee>=0&&(Z<0?S.push(ee,ne,ee+1,ee+1,ne,ne+1):S.push(ee,ee+1,ne,ee+1,ne+1,ne)),ee=ne}}let P=new i.BufferGeometry;return P.setAttribute("position",new i.BufferAttribute(new Float32Array(w),3)),P.setAttribute("unten",new i.BufferAttribute(new Float32Array(x),1)),P.setIndex(S),P}let _="varying vec2 vU; uniform vec3 wo; uniform vec4 wie; uniform vec2 gr; uniform vec3 weg; vec3 dr(vec3 v){ return v+2.*cross(wie.xyz,cross(wie.xyz,v)+wie.w*v); } void main(){ vU=(uv-.5)*1.5+.5; vec3 p=dr(vec3(position.xy*gr*1.5,0.))+wo+weg; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }",E=`precision highp float; varying vec2 vU; uniform sampler2D vorn; uniform float st,stufe; float a(vec2 u){ vec2 e=step(vec2(0.),u)*step(u,vec2(1.)); return texture2D(vorn,clamp(u,0.,1.),stufe).a*e.x*e.y; }
void main(){ float s=0.; for(int i=-2;i<3;i++) for(int j=-2;j<3;j++) s+=a(vU+vec2(float(i),float(j))*.045); gl_FragColor=vec4(0.,0.,0.,st*smoothstep(0.,1.,s/25.)); }`,p="precision highp float; varying vec2 vU; uniform float st; void main(){ float r=length(vU-.5)*2.; gl_FragColor=vec4(0.,0.,0.,st*smoothstep(1.24,.52,r)); }";function g(A,L){let[w,x,S]=A.mass,H=[],P=[],z=[],Z=[],ee=[],N=[],K=(B,G,te,ue,ce=[0,0])=>{let xe=Math.hypot(...G)||1;return H.push(...B),P.push(G[0]/xe,G[1]/xe,G[2]/xe),z.push(...te),Z.push(ue),ee.push(...ce),Z.length-1};if(A.form==="kiste"){let B=w/2,G=x/2,te=S/2,ue=(xe,Y,fe,de)=>{let he=xe.map((ge,De)=>K(ge,Y,fe[De],de));N.push(he[0],he[2],he[1],he[1],he[2],he[3])},ce=.012;ue([[-B,G,te],[B,G,te],[-B,-G,te],[B,-G,te]],[0,0,1],[[0,0],[1,0],[0,1],[1,1]],0),ue([[B,G,-te],[-B,G,-te],[B,-G,-te],[-B,-G,-te]],[0,0,-1],[[0,0],[1,0],[0,1],[1,1]],1),ue([[-B,G,-te],[-B,G,te],[-B,-G,-te],[-B,-G,te]],[-1,0,0],[[ce,ce],[ce*3,ce],[ce,1-ce],[ce*3,1-ce]],0),ue([[B,G,te],[B,G,-te],[B,-G,te],[B,-G,-te]],[1,0,0],[[1-ce*3,ce],[1-ce,ce],[1-ce*3,1-ce],[1-ce,1-ce]],0),ue([[-B,G,-te],[B,G,-te],[-B,G,te],[B,G,te]],[0,1,0],[[ce,ce],[1-ce,ce],[ce,ce*3],[1-ce,ce*3]],0),ue([[-B,-G,te],[B,-G,te],[-B,-G,-te],[B,-G,-te]],[0,-1,0],[[ce,1-ce*3],[1-ce,1-ce*3],[ce,1-ce],[1-ce,1-ce]],0)}else if(A.form==="dreh"){let{b:B,h:G,z:te}=L,ue=S/w,ce=28,xe=w/B,Y=te.length-1,fe=he=>he*xe-w/2,de=he=>x/2-he*xe;for(let he of[0,1]){let ge=H.length/3,De=he?-1:1,lt=Me=>he?1-Me/B:Me/B;te.forEach(([Me,He,d],Le)=>{let qe=te[Math.max(0,Le-1)],Ge=te[Math.min(Y,Le+1)],$e=t((Ge[2]-qe[2])/(Ge[0]-qe[0]),-3,3);for(let Ve=0;Ve<=ce;Ve++){let Xe=Math.PI*Ve/ce,tt=-Math.cos(Xe),wt=Math.sin(Xe),mt=-.3*d*tt*(1-wt)**2;K([fe(He+d*tt),de(Me),d*xe*ue*wt*De],[tt,$e,wt*De/ue],[lt(He+d*tt),Me/G],he,[(he?-mt:mt)/B,0])}});for(let Me=0;Me<Y;Me++)for(let He=0;He<ce;He++){let d=ge+Me*(ce+1)+He,Le=d+1,qe=d+ce+1,Ge=qe+1;he?N.push(d,Le,qe,Le,Ge,qe):N.push(d,qe,Le,Le,qe,Ge)}for(let[Me,He,d]of[[te[0],1,1],[te[Y],Y-1,-1]]){let Le=te[t(He,0,Y)][0]/G,qe=K([fe(Me[1]),de(Me[0]),0],[0,d,0],[lt(Me[1]),Le],he),Ge=-1;for(let $e=0;$e<=ce;$e++){let Ve=Math.PI*$e/ce,Xe=-Math.cos(Ve),tt=K([fe(Me[1]+Me[2]*Xe),de(Me[0]),Me[2]*xe*ue*Math.sin(Ve)*De],[0,d,0],[lt(Me[1]+Me[2]*Xe*.9),Le],he);$e&&(d>0!=!!he?N.push(qe,Ge,tt):N.push(qe,tt,Ge)),Ge=tt}}}}else if(A.form==="rund"){let{b:B,h:G,les:te}=L,ue=L.flaeche(S/2/(w/B)),ce=w/B,xe=Math.max(B,G),Y=Math.max(8,Math.round(96*B/xe)),fe=Math.max(8,Math.round(96*G/xe)),de=new Float32Array((Y+1)*(fe+1));for(let he=0;he<=fe;he++)for(let ge=0;ge<=Y;ge++)de[he*(Y+1)+ge]=te(ue,ge/Y*B,he/fe*G);for(let he of[0,1]){let ge=new Map,De=he?-1:1,lt=(Me,He,d,Le)=>{if(ge.has(Me))return ge.get(Me);let qe=He/Y*B,Ge=d/fe*G,$e=(te(ue,qe+1,Ge)-te(ue,qe-1,Ge))/4,Ve=(te(ue,qe,Ge+1)-te(ue,qe,Ge-1))/4,Xe=Le?0:Math.sqrt(Math.max(1e-4,te(ue,qe,Ge))),tt=Xe/(Math.hypot($e,Ve,Xe)||1),wt=.3*(1-tt)**2,mt=K([qe*ce-w/2,x/2-Ge*ce,Xe*ce*De],[-$e,Ve,Xe*De||1e-6*De],[he?1-qe/B:qe/B,Ge/G],he,[(he?-1:1)*wt*$e/B,wt*Ve/G]);return ge.set(Me,mt),mt};for(let Me=0;Me<fe;Me++)for(let He=0;He<Y;He++){let d=[[He,Me],[He+1,Me],[He+1,Me+1],[He,Me+1]],Le=d.map(([Ge,$e])=>de[$e*(Y+1)+Ge]);if(!Le.some(Ge=>Ge>0))continue;let qe=[];for(let Ge=0;Ge<4;Ge++){let $e=d[Ge],Ve=d[(Ge+1)%4],Xe=Le[Ge],tt=Le[(Ge+1)%4];if(Xe>0&&qe.push(lt($e[1]*(Y+1)+$e[0],$e[0],$e[1])),Xe>0!=tt>0){let wt=Xe/(Xe-tt),mt=Math.min($e[1],Ve[1])*(Y+1)+Math.min($e[0],Ve[0]);qe.push(lt(($e[1]===Ve[1]?1e6:2e6)+mt,$e[0]+(Ve[0]-$e[0])*wt,$e[1]+(Ve[1]-$e[1])*wt,!0))}}for(let Ge=1;Ge<qe.length-1;Ge++)he?N.push(qe[0],qe[Ge],qe[Ge+1]):N.push(qe[0],qe[Ge+1],qe[Ge])}}}else if(A.form==="koerper"){let B=A.koerper,G=72,te=(xe,Y,fe,de,he,ge)=>K([xe[0],xe[1]-B.mitte,xe[2]],Y,[fe,de],ge,[he,0]),ue=(xe,Y,fe,de)=>{for(let he=0;he<fe;he++)de?N.push(xe+he,xe+he+1,Y+he,Y+he,xe+he+1,Y+he+1):N.push(xe+he,Y+he,xe+he+1,xe+he+1,Y+he,Y+he+1)};for(let{profil:xe,v:Y,vh:fe}of B.teile){let de=xe.length-1,he=[0],ge=[];for(let Me=0;Me<de;Me++){let He=xe[Me+1][0]-xe[Me][0],d=xe[Me+1][1]-xe[Me][1],Le=Math.hypot(He,d)||1;he.push(he[Me]+Le),ge.push([-d/Le,He/Le])}let De=(Me,He)=>{let d=he[Me]/he[de],[Le,qe]=xe[Me],Ge=Z.length;for(let $e=0;$e<=G;$e++){let Ve=($e/G-.5)*2*Math.PI,Xe=Math.cos(Ve),tt=Math.sin(Ve);te([Le*tt,qe,Le*Xe],[He[0]*tt,He[1],He[0]*Xe],$e/G,Y[0]+(Y[1]-Y[0])*d,fe[0]+(fe[1]-fe[0])*d,0)}return Ge},lt=De(0,ge[0]);for(let Me=1;Me<=de;Me++){let He=ge[Me-1],d=ge[Math.min(Me,de-1)],Le=He[0]*d[0]+He[1]*d[1]<.72,qe=De(Me,Le?He:[He[0]+d[0],He[1]+d[1]]);ue(lt,qe,G),lt=Le&&Me<de?De(Me,d):qe}}let ce=(xe,Y)=>{for(let fe=1;fe<xe.length;fe++){let[de,he]=xe[fe-1],[ge,De]=xe[fe];if(he!==De&&(Y-he)*(Y-De)<=0)return de+(ge-de)*(Y-he)/(De-he)}return 0};for(let{weg:xe,dick:Y,v:fe,an:de}of B.henkel||[]){let he=xe.length-1,ge=16,De=-1;xe.forEach(([lt,Me],He)=>{let d=xe[Math.max(0,He-1)],Le=xe[Math.min(he,He+1)],qe=Math.hypot(Le[0]-d[0],Le[1]-d[1]),Ge=-(Le[1]-d[1])/qe,$e=(Le[0]-d[0])/qe,Ve=He/he*(Y.length-1),Xe=Math.min(Y.length-2,Ve|0),[tt,wt]=[0,1].map(Dt=>(Y[Xe][Dt]+(Y[Xe+1][Dt]-Y[Xe][Dt])*(Ve-Xe))/2),mt=Z.length;for(let Dt=0;Dt<=ge;Dt++){let k=Math.cos(Dt/ge*2*Math.PI),pt=Math.sin(Dt/ge*2*Math.PI),ct=Me+k*$e*tt,st=pt*wt,Fe=ce(B.teile[de].profil,ct)-8e-4,Lt=lt+k*Ge*tt;Lt*Lt+st*st<Fe*Fe&&(Lt=Math.sqrt(Math.max(0,Fe*Fe-st*st))),te([Lt,ct,st],[k*Ge/tt,k*$e/tt,pt/wt],He/he,0,fe[0]+(fe[1]-fe[0])*Dt/ge,1)}De>=0&&ue(De,mt,ge,!0),De=mt})}}else{let B=Math.max(w,x),G=Math.max(6,Math.round(14*w/B)),te=Math.max(6,Math.round(14*x/B)),ue=(A.biegung===void 0?.035:A.biegung)*B,ce=(xe,Y)=>ue*(xe*xe*1.1-Y*Y*.55+xe*Y*.5-.05);for(let xe of[0,1]){let Y=H.length/3,fe=xe?-1:1;for(let de=0;de<=te;de++)for(let he=0;he<=G;he++){let ge=he/G-.5,De=de/te-.5;K([ge*w,-De*x,ce(ge,De)+S/2*fe],[-ue*(2.2*ge+.5*De)/w*fe,ue*(-1.1*De+.5*ge)/x*fe,fe],[xe?.5-ge:.5+ge,.5+De],xe)}for(let de=0;de<te;de++)for(let he=0;he<G;he++){let ge=Y+de*(G+1)+he,De=ge+1,lt=ge+G+1,Me=lt+1;xe?N.push(ge,De,lt,De,Me,lt):N.push(ge,lt,De,De,lt,Me)}}}let le=new i.BufferGeometry,ne=(B,G,te)=>le.setAttribute(B,new i.BufferAttribute(new Float32Array(G),te));return ne("position",H,3),ne("normal",P,3),ne("uv",z,2),ne("seite",Z,1),ne("rand",ee,2),le.setIndex(N),le}function T(A,L,w){let x=Math.max(L,w),S=new Int32Array(x),H=new Float64Array(x+1),P=new Float64Array(x),z=(Z,ee,N)=>{for(let le=0;le<N;le++)P[le]=A[Z+le*ee];let K=0;S[0]=0,H[0]=-1e20,H[1]=1e20;for(let le=1;le<N;le++){let ne;do{let B=S[K];ne=(P[le]-P[B]+le*le-B*B)/(le-B)/2}while(ne<=H[K]&&--K>-1);S[++K]=le,H[K]=ne,H[K+1]=1e20}K=0;for(let le=0;le<N;le++){for(;H[K+1]<le;)K++;let ne=S[K];A[Z+le*ee]=P[ne]+(le-ne)**2}};for(let Z=0;Z<L;Z++)z(Z,L,w);for(let Z=0;Z<w;Z++)z(Z*L,1,L);return A}async function D(A){let w=await createImageBitmap(A),x=192/Math.max(w.width,w.height),S=Math.max(8,Math.round(w.width*x)),H=Math.max(8,Math.round(w.height*x)),P=S+2,z=H+2,Z=document.createElement("canvas");Z.width=P,Z.height=z;let ee=Z.getContext("2d",{willReadFrequently:!0});ee.imageSmoothingQuality="high",ee.drawImage(w,1,1,S,H),w.close&&w.close();let N=ee.getImageData(0,0,P,z).data,K=new Float64Array(P*z);for(let ce=0;ce<K.length;ce++)K[ce]=N[ce*4+3]/255;let le=T(K.map(ce=>ce>.99?1e20:ce>.5?(ce-.5)**2:0),P,z),ne=T(le.map(ce=>ce>0?-ce:1e20),P,z),B=(ce,xe,Y)=>{xe=t(xe+.5,0,P-1.001),Y=t(Y+.5,0,z-1.001);let fe=xe|0,de=Y|0,he=xe-fe,ge=Y-de,De=de*P+fe;return(ce[De]*(1-he)+ce[De+1]*he)*(1-ge)+(ce[De+P]*(1-he)+ce[De+P+1]*he)*ge},G=ce=>{let xe=le.map((fe,de)=>Math.min(-ne[de],ce*ce-Math.max(0,ce-Math.sqrt(fe))**2)),Y=xe.slice();for(let fe=1;fe<z-1;fe++)for(let de=1;de<P-1;de++){let he=fe*P+de;xe[he]=(Y[he]*4+(Y[he-1]+Y[he+1]+Y[he-P]+Y[he+P])*2+Y[he-P-1]+Y[he-P+1]+Y[he+P-1]+Y[he+P+1])/16}return xe},te=[];for(let ce=1;ce<=H;ce++){let xe=-1,Y=-1;for(let fe=1;fe<P;fe++){let de=K[ce*P+fe],he=K[ce*P+fe-1];de>.5&&he<=.5&&xe<0&&(xe=fe-1+(.5-he)/(de-he)-.5),de<=.5&&he>.5&&(Y=fe-1+(he-.5)/(he-de)-.5)}xe>=0&&Y>xe&&te.push([ce-.5,(xe+Y)/2,(Y-xe)/2])}let ue=te.map((ce,xe)=>{let Y=te[Math.max(0,xe-1)],fe=te[Math.min(te.length-1,xe+1)];return[ce[0],(Y[1]+2*ce[1]+fe[1])/4,(Y[2]+2*ce[2]+fe[2])/4]}).filter((ce,xe,Y)=>xe%2===0||xe===Y.length-1);return ue.length&&(ue[0][0]-=.5,ue[ue.length-1][0]+=.5),{b:S,h:H,les:B,flaeche:G,z:ue}}return(A,L)=>{let{o:w,U:x,st:S,kam:H,szene:P,$:z,taste:Z,ruhig:ee,fein:N,einmal:K,K:le,KOERPER:ne,SPUREN:B,EXTRA:G}=A,te=H.quaternion.constructor,ue=H.rotation.constructor,ce=z("#h"),xe=z("#c"),Y=r[w.lang]||r.en,fe={},de=new Map,he=[],ge=(F,C)=>{Array.isArray(F)?K(F[0],le.nah,C,F[1],F[2]):F&&K(F,le.nah,C)},De=new i.Texture;{let F=document.createElement("canvas");F.width=F.height=1,De.image=F,De.needsUpdate=!0}let lt=F=>{let C=new ue(F[1]*s,F[0]*s,(F[2]||0)*s,"YXZ");return new te().setFromEuler(C)},Me=(F=0)=>[F,-90,0],He=F=>B.find(C=>C.id===F)||G.find(C=>C.id===F);if(!z(".gp")){let F=document.createElement("style");F.textContent=a,ce.append(F)}let d=document.createElement("div"),Le=document.createElement("button");d.className="gp",d.innerHTML='<div class="gt"><h3></h3><p class="gx" aria-live="polite"></p><p class="gh"></p></div><div class="gk"></div>',Le.className="rund gw",Le.setAttribute("aria-label",Y.wende),Le.title=Y.wende,Le.tabIndex=-1,Le.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 10.5C5.4 7 8.5 4.8 12 4.8c3.1 0 5.600 1.600 6.900 4M19.500 13.500C18.600 17 15.500 19.200 12 19.200c-3.100 0-5.600-1.600-6.900-4"/><path d="M19.600 4.600v4.500h-4.500M4.400 19.400v-4.500h4.500"/></svg>',ce.append(d,Le);let[qe,Ge,$e]=d.querySelectorAll("h3,.gx,.gh"),Ve=d.querySelector(".gk"),Xe=()=>{try{let F=z("#h").getRootNode();return F.host.matches(":focus-visible")||!!(F.activeElement&&F.activeElement.matches(":focus-visible"))}catch{return!1}},tt={value:0};{let F=new i.Mesh(new i.PlaneGeometry(2,2),new i.ShaderMaterial({transparent:!0,depthTest:!1,depthWrite:!1,uniforms:{st:tt,gross:x.gross},vertexShader:"void main(){ gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:"precision highp float; uniform float st; uniform vec2 gross; void main(){ vec2 q=(gl_FragCoord.xy-.5*gross)/min(gross.x,gross.y); gl_FragColor=vec4(.031,.018,.022,st*(.58+.30*smoothstep(.25,1.,length(q)))); }"}));F.frustumCulled=!1,F.renderOrder=50,F.visible=!1,F.onBeforeRender=C=>C.clearDepth(),P.add(F),tt.m=F}let wt=F=>t(Math.max(F.mass[0],F.mass[1])*1600,160,512)/Math.max(F.mass[0],F.mass[1]),mt=(F,C)=>(F.form==="koerper"&&(C.wrapS=i.RepeatWrapping,C.needsUpdate=!0),C);async function Dt(F,C){if(C.form==="koerper"){let Ke;try{Ke=await createImageBitmap(F,{resizeWidth:384,resizeHeight:256,resizeQuality:"high",imageOrientation:"none",premultiplyAlpha:"none"})}catch{return A.textur(F)}let je=await A.textur(Ke);return Ke.close&&Ke.close(),je}let W=wt(C),Ee;try{Ee=await createImageBitmap(F,{resizeWidth:Math.max(8,Math.round(C.mass[0]*W)),resizeHeight:Math.max(8,Math.round(C.mass[1]*W)),resizeQuality:"high",imageOrientation:"none",premultiplyAlpha:"none"})}catch{return A.textur(F)}let be=await A.textur(Ee);return Ee.close&&Ee.close(),be}function k(F,C,W){let Ee=W/Math.max(F.mass[0],F.mass[1]),be=document.createElement("canvas");return be.width=Math.round(F.mass[0]*Ee),be.height=Math.round(F.mass[1]*Ee),F.schrift(be.getContext("2d"),be.width,be.height,C)===!1?null:be}function pt(F){let C=new i.Texture(F);return C.flipY=!1,C.premultiplyAlpha=!0,C.generateMipmaps=!0,C.minFilter=i.LinearMipmapLinearFilter,C.anisotropy=4,C.needsUpdate=!0,C}let ct=[["vorn","sv"],["hinten","sh"]];function st(F){let C=v;C.gross={};let W=(Ee,be)=>{if(v!==C)return be.dispose();let Ke=C.gross[Ee];Ke?(Ke[1].dispose(),Ke[1]=be):C.gross[Ee]=[F.u[Ee].value,be],F.u[Ee].value=be};for(let[Ee]of ct)F.blob[Ee]&&A.textur(F.blob[Ee]).then(be=>{W(Ee,mt(F,be)),Ee==="vorn"&&!F.hinten&&v===C&&(F.u.hinten.value=be)}).catch(()=>{});C.schreib=()=>{if(F.schrift)for(let[Ee,be]of ct){let Ke=k(F,Ee,innerWidth<1e3?768:1024);Ke&&W(be,pt(Ke))}},C.schreib()}function Fe(F){for(let C in F.gross){let[W,Ee]=F.gross[C];F.d.u[C].value=W,C==="vorn"&&!F.d.hinten&&(F.d.u.hinten.value=W),Ee.dispose()}F.gross={}}function Lt(F){let C={form:"blatt",glanz:.12,farbe:[1,1,1],lage:[0,0,0],ort:[0,0,0],...F,gesehen:!1,blob:{}};for(let[_e]of ct)C[_e]instanceof Blob&&(C.blob[_e]=C[_e]);C.blob.vorn&&(C.umriss=C.umriss||C.blob.vorn);let W=C.form==="koerper",Ee=C.koerper;W?(C.mass=Ee.mass,C.sicht=[C.mass[0],Math.max(...Ee.neig.map(_e=>C.mass[1]*Math.cos(_e*s)+C.mass[2]*Math.abs(Math.sin(_e*s)))),C.mass[2]]):C.sicht=C.mass;let be={vorn:{value:C.blob.vorn?De:C.vorn},hinten:{value:C.blob.hinten||C.blob.vorn?De:C.hinten||C.vorn},sv:{value:De},sh:{value:De},wo:{value:new i.Vector3(...C.ort)},wie:{value:new i.Vector4(0,0,0,1)},mass:{value:1},inhand:{value:0},glanz:{value:C.glanz},rauh:{value:C.rauh||34},fest:{value:C.form==="blatt"?0:1},farbe:{value:new i.Vector3(...C.farbe)},rad:{value:new i.Vector4(...C.rad||[9,0,9,9])},roll:{value:new i.Vector2(0,C.rad?C.rad[4]*s:1)},...W?{kugel:{value:new i.Vector4(...Ee.kugel)},kipp:{value:new i.Vector2(1,0)},kehr:{value:0}}:{}};C.rolle=_e=>{be.roll.value.x=_e*s},C.teile={},C.zeige=(_e,ye)=>{let Pe=C.teile[_e];Pe&&(Pe.dreh.value=ye*s)};let Ke=new i.ShaderMaterial({vertexShader:W?l:o,fragmentShader:(W?f:c)(L.LICHT),uniforms:{...x,...L.G,...be},transparent:!0,side:C.form==="blatt"?i.DoubleSide:0});C.u=be;let je=_e=>{C.m=L.fertig(new i.Mesh(g(C,_e),Ke),2.4),C.m.visible=C._da,W&&(C.m.onBeforeRender=()=>{(!v||v.d!==C)&&Te(C,0,0)});for(let ye in C.zeiger||{}){let Pe=C.zeiger[ye],we=C.teile[ye]={dreh:{value:0}};we.m=L.fertig(new i.Mesh(h(Pe.profil,C.mass[1]),new i.ShaderMaterial({vertexShader:m,fragmentShader:u(L.LICHT),uniforms:{...x,...L.G,wo:be.wo,wie:be.wie,mass:be.mass,inhand:be.inhand,farbe:be.farbe,dreh:we.dreh,um:{value:new i.Vector2((Pe.um[0]-.5)*C.mass[0],(.5-Pe.um[1])*C.mass[1])},hoch:{value:C.mass[2]/2+(Pe.hoch||4e-4)},lack:{value:new i.Vector3(...Pe.farbe||[.07,.08,.13])}},transparent:!0,side:i.DoubleSide})),2.41),we.m.visible=C._da}};C._da=F.da!==!1,C.form==="rund"||C.form==="dreh"?he.push(D(C.umriss).then(je).catch(()=>{C.form="blatt",be.fest.value=0,je()})):je();for(let[_e]of ct)C.blob[_e]&&he.push(Dt(C.blob[_e],C).then(ye=>{be[_e].value=mt(C,ye),_e==="vorn"&&!C.hinten&&(be.hinten.value=ye),M.stufe.value=1.6}));let M=C.sch={st:{value:0},stufe:{value:3},weg:{value:new i.Vector3},wo:{value:new i.Vector3},wie:{value:new i.Vector4(0,0,0,1)}},O=L.fertig(new i.Mesh(new i.PlaneGeometry(1,1),new i.ShaderMaterial({vertexShader:_,fragmentShader:W?p:E,uniforms:{...M,vorn:be.vorn,gr:M.gr={value:new i.Vector2(C.mass[0],C.mass[1])}},transparent:!0,depthWrite:!1,side:i.DoubleSide})),2.3);{let _e=O.geometry.attributes.uv;for(let ye=0;ye<_e.count;ye++)_e.setY(ye,1-_e.getY(ye))}C.hin=(_e,ye)=>{if(C.ort=_e||C.ort,C.lage=ye||C.lage,C.q=lt(C.lage),be.wo.value.set(...C.ort),be.wie.value.copy(C.q),M.wo.value.set(...C.ort),W){let[Pe,we,Ze]=Q();M.wie.value.copy(pe),M.liegt=!0,M.gr.value.set(2*Pe,2*Ze),M.weg.value.set(0,8e-4-we,0)}else M.wie.value.copy(C.q),M.liegt=Math.abs(new i.Vector3(0,0,1).applyQuaternion(C.q).y)>.8,M.weg.value.set(0,M.liegt?-C.mass[2]/2+8e-4:0,0);j(1),Oe()};let Q=()=>{let[_e,ye,Pe]=C.mass,we=[new i.Vector3(_e/2,0,0),new i.Vector3(0,ye/2,0),new i.Vector3(0,0,Pe/2)].map(Ze=>Ze.applyQuaternion(C.q));return["x","y","z"].map(Ze=>we.reduce((at,We)=>at+Math.abs(We[Ze]),0))},j=C.schatten=_e=>{M.st.value=(M.liegt?.62:0)*_e,O.visible=C._da&&M.st.value>.01},$=[];function Oe(){if(C.id===void 0)return;$.length||ne.push($);let _e=Q().map(ye=>Math.max(.012,ye));$.splice(0,7,...C._da?[C.ort[0]-_e[0],C.ort[1]-_e[1],C.ort[2]-_e[2],C.ort[0]+_e[0],C.ort[1]+_e[1],C.ort[2]+_e[2]]:[0,-9,0,0,-9,0],C.id)}return Object.defineProperty(C,"da",{get:()=>C._da,set(_e){C._da=_e,C.m&&(C.m.visible=_e);for(let Pe in C.teile)C.teile[Pe].m.visible=_e;j(1),Oe();let ye=He(C.id);ye&&ye.tat&&(ye.aus=!_e)}}),C.schrift&&(C.schreib=()=>{for(let[_e,ye]of ct){let Pe=k(C,_e,wt(C)*Math.max(C.mass[0],C.mass[1]));if(!Pe)continue;let we=pt(Pe),Ze=v&&v.d===C&&v.gross&&v.gross[ye],at=Ze?Ze[0]:be[ye].value;Ze?Ze[0]=we:be[ye].value=we,at!==De&&at.dispose()}v&&v.d===C&&v.schreib&&v.schreib()},C.schreib(),document.fonts&&document.fonts.ready&&document.fonts.ready.then(()=>{S.zu||C.schreib()})),C.geh=(_e,ye,Pe=.8,we,Ze)=>{de.set(C,{k:0,dauer:ee?Math.min(.3,Pe):Pe,von:be.wo.value.clone(),nach:new i.Vector3(..._e),q0:C.q.clone(),q1:lt(ye),bogen:Ze&&new i.Vector3(...Ze),ort:_e,lage:ye,ende:we})},C.hin(),C.id!==void 0&&(fe[C.id]=C,C.da=C._da),C}function rt(F,C,W,Ee,{feld:be=[.08,.08,.84,.84],art:Ke="Special Elite",px:je=.07,farbe:M="#2a1d14",dreh:O=0,zeile:Q=1.25,mitte:j=!1,oben:$=!1,stark:Oe=.88,fett:_e=""}={}){let[ye,Pe,we,Ze]=[be[0]*C,be[1]*W,be[2]*C,be[3]*W];if(document.fonts&&document.fonts.load){let vt=`${_e} 20px "${Ke}"`.trim();rt[vt]||(rt[vt]=1,document.fonts.load(vt,Ee).then(()=>{for(let xt in fe)fe[xt].schreib&&!S.zu&&fe[xt].schreib()}).catch(()=>{}))}let at=je*W,We,gt=()=>{F.font=`${_e} ${at}px "${Ke}",serif`.trim(),We=[];for(let vt of String(Ee).split(`
`)){let xt="";for(let Xt of vt.split(" ")){let it=xt?xt+" "+Xt:Xt;xt&&F.measureText(it).width>we?(We.push(xt),xt=Xt):xt=it}We.push(xt)}return We.length*at*Q<=Ze&&We.every(vt=>F.measureText(vt).width<=we*1.01)};for(;!gt()&&at>7;)at*=.95;F.save(),F.translate(ye+we/2,Pe+Ze/2),F.rotate(O*s),F.fillStyle=M,F.globalAlpha=Oe,F.textBaseline="middle",F.textAlign=j?"center":"left";let Bt=$?-Ze/2+at*Q/2:-(We.length-1)*at*Q/2;return We.forEach((vt,xt)=>F.fillText(vt,j?0:-we/2,Bt+xt*at*Q)),F.restore(),at}let ot=(F,C)=>{F.m.renderOrder=C;let W=1;for(let Ee in F.teile)F.teile[Ee].m.renderOrder=C+.01*W++},v=null,b=new i.Vector3,se=new i.Vector3,Re=new i.Vector3,ve=new i.Vector3,ze=new te,Be=new te,U=new te,q=new i.Vector3(0,1,0),pe=lt([0,-90,0]),R=.55,re=new i.Vector3,oe=new te;function Te(F,C,W){let Ee=F.u,be=Ee.wie.value;re.copy(H.position).sub(Ee.wo.value).applyQuaternion(oe.set(-be.x,-be.y,-be.z,be.w));let Ke=-Math.atan2(re.x,re.z);Ee.kehr.value=(C<1?Ke+Math.atan2(Math.sin(W-Ke),Math.cos(W-Ke))*C:W)/2/Math.PI}let Ae=F=>{let C=F.d.koerper&&F.d.koerper.neig;return C?(C[0]+(C[1]-C[0])*(1-Math.cos(F.g))/2)*s:0};function Ne(){let F=innerWidth,C=innerHeight,W=F>C&&C<541,Ee=W?14:F>999?88:122,be;if(v.blatt){let j=w.blattOrt?w.blattOrt():{x:0,y:C*.5},$=j.x>F*.34;be=$?[0,0,F,C,j.x*.86,C-Ee-30]:[0,0,F,C,F*.9,j.y-Ee-22],be.mitte=$?0:(Ee+j.y)/2-.03*C-.47*j.y}else{let j=d.getBoundingClientRect(),$=W?C-10:j.top+(C<701?42:58),Oe=W?j.left+26:F,_e=W?70:0;be=[_e,Ee,Oe,$,(Oe-_e)*.88,($-Ee)*.92]}let Ke=C/(2*Math.tan(S.fov*s/2)*R),[je,M,O]=v.d.sicht;return{m:Math.min(be[4]/Math.max(je,O),be[5]/Math.max(M,O))/Ke,x:((be[0]+be[2])/2-F/2)/Ke,y:(C/2-(be[1]+be[3])/2-(be.mitte||0))/Ke,jeM:Ke}}let nt=0;function Ye(){let F=innerWidth,C=innerHeight,W=F>C&&C<541,Ee=C<701,be=qe.textContent?qe:Ge.textContent?Ge:Ve;nt=F*1e4+C,d.classList.toggle("hell",!v);for(let Ke=0;Ke<4;Ke++){for(let je=1;je<4;je++)d.classList.toggle("e"+je,Ke>=je);if(W?be.getBoundingClientRect().top>59&&Ve.getBoundingClientRect().bottom<C-7:F>C||d.offsetTop+(Ee?42:58)-122>C*.27)break}}function Se(){let F=v?v.x:ke.x,C=(typeof F.knoepfe=="function"?F.knoepfe(v?v.d:ke):F.knoepfe)||[];qe.textContent=F.titel||"",Ge.textContent=v&&v.hinten&&F.textHinten||F.text||"",$e.textContent=F.hinweis||(v?Y[(N?"maus":"finger")+(v.d.hinten?"":"E")]:""),v||$e.classList.toggle("aus",!F.hinweis);let W=z("#h").getRootNode().activeElement,Ee=!!W&&Ve.contains(W);Ve.replaceChildren(...C.slice(0,3).map(be=>{let Ke=document.createElement("button");return Ke.textContent=be.t,be.gold&&(Ke.className="gold"),Ke.onclick=()=>{if(!v&&ke&&ke.k&&!ke.zu){S.letzte=performance.now(),be.tun&&be.tun(),be.zu&&rn();return}if(!v||v.fort||v.k<.6)return;let je=v.d;S.letzte=performance.now(),be.tun&&be.tun(je),be.dann&&v&&v.d===je&&!v.fort&&Ln(be.dann,be.zu&&(()=>be.zu(je)))},Ke})),Ee&&Ve.firstChild&&Ve.firstChild.focus({preventScroll:!0}),Ye()}let et=F=>{let C=v?v.x:ke&&ke.x;C&&(C.text=F,v&&v.hinten&&C.textHinten||(Ge.textContent=F,Ye()))},ke=null;function Ue(F,C,W,Ee,be){let Ke=[S.x,S.y,S.z,S.gier,S.nick,S.fov],je=Array.isArray(C)?F.map((j,$)=>C[$]-j):null,M=je?Math.atan2(-je[0],-je[2]):Ke[3],O=je?Math.atan2(je[1],Math.hypot(je[0],je[2])):Math.max(Ke[4],-16*s),Q=Math.atan2(Math.sin(M-Ke[3]),Math.cos(M-Ke[3]));S.modus="fort",S.vg=S.vn=0,A.fahre(Ee,j=>{let $=n(j);S.x=Ke[0]+(F[0]-Ke[0])*$,S.y=Ke[1]+(F[1]-Ke[1])*$,S.z=Ke[2]+(F[2]-Ke[2])*$,S.gier=Ke[3]+Q*$,S.nick=Ke[4]+(O-Ke[4])*$,S.fov=Ke[5]+(W-Ke[5])*$},be)}let yt=()=>{if(!ke||ke.zu||v)return;let F=d.getBoundingClientRect(),C=innerWidth>innerHeight&&innerHeight<541;S.seitZiel=C?(innerWidth-F.left-20)/2:0,S.aufZiel=C?0:(innerHeight-F.top-(innerHeight<701?42:58))/2*.9};function Wt(F,C){if(v||ke)return!1;let W=innerHeight>innerWidth,Ee=ke={p:F,x:C,k:0,zu:!1,y:S.y};return ce.classList.add("unters"),z("#schluss").classList.remove("an"),A.hinweis(""),Se(),d.classList.add("an"),yt(),Ue(W&&F.steil||F.p,W&&F.zh||F.z,W?F.fh||F.f*1.22:F.f,.95,()=>{if(!(ke!==Ee||Ee.zu)){if(S.modus="hand",Ee.k=1,Xe()){let be=Ve.querySelector("button");be&&be.focus({preventScroll:!0})}Ee.x.da&&Ee.x.da()}}),!0}function rn(){let F=ke;return!F||F.zu||v?!1:(F.zu=!0,d.classList.remove("an"),S.seitZiel=S.aufZiel=0,F.x.ende&&F.x.ende(),F.p.war=!0,Ue([F.p.s[0],F.y,F.p.s[1]],null,innerHeight>innerWidth?76:innerWidth>1e3?60:56,.8,()=>{ke=null,S.modus="frei",ce.classList.remove("unters"),S.letzte=performance.now(),S.ende&&z("#schluss").classList.add("an"),F.x.danach&&F.x.danach()}),!0)}function xi(F,C={}){return v||!F.m||!F._da||de.has(F)||ke&&ke.zu?!1:(ke&&(S.seitZiel=S.aufZiel=0),v={d:F,x:{...F,...C},blatt:!!C.blatt,k:0,dauer:C.dauer||.85,g:ee?0:-.5,n:ee?0:.22,vg:0,vn:0,zg:0,zn:0,zoom:1,zx:0,zy:0,ruht:0,gedreht:0,hinten:!1,seit:0,a:{wo:new i.Vector3(...F.ort),q:F.q.clone()}},v.blatt||(S.modus="hand",S.vg=S.vn=0,ce.classList.add("unters"),z("#schluss").classList.remove("an"),A.hinweis(""),Se(),d.classList.add("an")),F.klang&&ge(F.klang.nimm,F.klang.laut||.8),ot(F,51),tt.m.visible=!0,st(F),!0)}function Ln(F="zurueck",C){if(!v||v.fort)return!1;let W=v,Ee=W.d;return W.fort=F,W.ende=C,W.k1=W.k,W.k=0,W.dauer=F==="mit"?.55:.75,W.von={wo:Ee.u.wo.value.clone(),q:new te().copy(Ee.u.wie.value),m:Ee.u.mass.value},typeof F=="object"&&(Ee.ort=F.ort||Ee.ort,Ee.lage=F.lage||Ee.lage),W.a={wo:new i.Vector3(...Ee.ort),q:lt(Ee.lage)},d.classList.remove("an"),Le.classList.remove("an"),Le.tabIndex=-1,F==="mit"&&Ee.klang&&ge(Ee.klang.mit,.8),!0}function Yi(){let F=v,C=F.d;v=null,Fe(F),C.u.mass.value=1,C.u.inhand.value=0,ot(C,2.4),tt.value=0,tt.m.visible=!1,F.fort==="mit"&&(C.da=!1),C.hin(),F.fort!=="mit"&&C.klang&&ge(C.klang.leg,C.klang.laut||.8),ke?(S.modus="hand",Se(),d.classList.add("an"),yt()):F.blatt||(S.modus="frei",ce.classList.remove("unters"),S.ende&&z("#schluss").classList.add("an")),S.letzte=performance.now(),F.ende&&F.ende(),C.danach&&C.danach(C,F.fort==="mit"||F.fort==="zurueck"?F.fort:"dort")}let Nn=()=>{if(!v||v.fort||!v.d.hinten)return;let F=v.hinten?0:1;v.zg=(2*Math.round((v.g/Math.PI-F)/2+.12)+F)*Math.PI,v.zn=0,v.vg=v.vn=0,v.ruht=9,v.gedreht+=9,S.letzte=performance.now(),v.d.klang&&ge(v.d.klang.wende,.55)};Le.addEventListener("click",Nn);function Ni(F,C){let W=v.wo;return W&&Math.abs(F-W[0])<Math.max(40,W[2]/2+14)&&Math.abs(C-W[1])<Math.max(40,W[3]/2+14)}function pn(F,C){let W=v&&!v.fort&&v.k>.8&&v.d.griff,Ee=v&&v.wo;if(!W||!Ee)return!1;let be=Math.cos(v.g),Ke=Math.cos(v.n),je=be<0;if(Math.abs(be)<.5||Ke<.5||W.seite&&W.seite==="hinten"!==je)return!1;let M=.5+(F-Ee[0])/Ee[2]/Math.abs(be),O=.5+(C-Ee[1])/Ee[3]/Ke,Q=W.feld,j=Math.max(0,22/Ee[2]-(Q[2]-Q[0])/2),$=Math.max(0,22/Ee[3]-(Q[3]-Q[1])/2);return M>Q[0]-j&&M<Q[2]+j&&O>Q[1]-$&&O<Q[3]+$}let si=F=>v.d.hinten||v.g*F<=0?1:Math.max(0,1-(v.g/1.2)**2);function Zi(F,C,W,Ee,be,Ke){if(!v)return ke?(ke.k&&!ke.zu&&ke.x.hand&&ke.x.hand(F,C,W,Ee,be,Ke),!0):!1;if(v.fort)return!0;if(F==="tipp")return v.d.griff&&v.d.griff.tipp&&pn(C,W)?(v.d.griff.tipp(v.d),!0):Ni(C,W)?(v.d.hinten&&Nn(),!0):!v.blatt;if(F==="zug"){if(tn.size>1)return!0;if(v.greift)return v.d.griff.zug(v.d,Ee,be,Ke),v.gegriffen=!0,!0;let je=3.4/Math.max(260,Math.min(innerWidth,innerHeight));return v.g+=Ee*je*si(Ee),v.n=t(v.n+be*je*.8,-1.25,1.25),v.vg=.6*v.vg+.4*Ee*je/Ke,v.vn=.6*v.vn+.4*be*je*.8/Ke,v.gedreht+=Math.abs(Ee*je)+Math.abs(be*je),v.zieht=3,!0}return!v.blatt}let tn=new Map,Yt=null,vi=()=>{let[F,C]=[...tn.values()];return{d:Math.hypot(F.x-C.x,F.y-C.y),x:(F.x+C.x)/2,y:(F.y+C.y)/2}};xe.addEventListener("pointerdown",F=>{if(!v){tn.clear();return}tn.size||(v.greift=!!(v.d.griff&&v.d.griff.zug)&&pn(F.clientX,F.clientY)),tn.set(F.pointerId,{x:F.clientX,y:F.clientY}),tn.size===2&&(Yt={...vi(),z:v.zoom,zx:v.zx,zy:v.zy})}),xe.addEventListener("pointermove",F=>{let C=tn.get(F.pointerId);if(C&&(C.x=F.clientX,C.y=F.clientY,v&&Yt&&tn.size===2)){let W=vi();v.zoom=t(Yt.z*W.d/Math.max(20,Yt.d),1,2.6),v.zx=Yt.zx+W.x-Yt.x,v.zy=Yt.zy+W.y-Yt.y}});for(let F of["pointerup","pointercancel"])xe.addEventListener(F,C=>{tn.delete(C.pointerId),v&&v.greift&&!tn.size&&(v.greift=!1,v.d.griff.los&&v.d.griff.los(v.d)),tn.size<2&&(Yt=null)});xe.addEventListener("wheel",F=>{v&&!v.fort&&(v.zoom=t(v.zoom*Math.exp(-F.deltaY*.0012),1,2.6))},{passive:!0});function Ji(F){for(let[C,W]of de){W.k=Math.min(1,W.k+F/W.dauer);let Ee=n(W.k),be=C.u;be.wo.value.lerpVectors(W.von,W.nach,Ee),W.bogen&&be.wo.value.addScaledVector(W.bogen,Math.sin(Math.PI*Ee)),U.copy(W.q0).slerp(W.q1,Ee),be.wie.value.copy(U),C.schatten(t(1-Math.min(Ee,1-Ee)*5,0,1)),W.k>=1&&(de.delete(C),C.hin(W.ort,W.lage),W.ende&&W.ende())}}function Dn(F,C){if(de.size&&Ji(C),nt&&(ke||v&&!v.blatt)&&nt!==innerWidth*1e4+innerHeight&&Ye(),ke&&ke.k&&!ke.zu&&(ke.x.tick&&ke.x.tick(F,C),((ke.n=(ke.n||0)+1)&15)===0&&yt()),!v)return;let W=v,Ee=W.d,be=Ee.u,Ke=H.matrixWorld.elements;if(b.set(Ke[0],Ke[1],Ke[2]),se.set(Ke[4],Ke[5],Ke[6]),Re.set(Ke[8],Ke[9],Ke[10]),W.k=Math.min(1,W.k+C/(ee?Math.min(.3,W.dauer):W.dauer)),W.fort){let we=n(W.k);W.fort==="mit"?(ve.copy(H.position).addScaledVector(Re,-.34).addScaledVector(se,-.42).addScaledVector(b,.05),be.wo.value.lerpVectors(W.von.wo,ve,we*we*.4+we*.6),be.mass.value=W.von.m*(1-.55*we),tt.value=(1-we)*W.k1):(be.wo.value.lerpVectors(W.von.wo,W.a.wo,we),be.wo.value.y+=Math.sin(Math.PI*we)*.05,U.copy(W.von.q).slerp(W.a.q,n(t(we*1.15,0,1))),be.wie.value.copy(U),be.kehr&&Te(Ee,1-we,W.g),be.mass.value=W.von.m+(1-W.von.m)*we,be.inhand.value=1-we,tt.value=(1-n(t(we*1.4,0,1)))*W.k1,Ee.sch.wo.value.set(...Ee.ort),be.kehr||Ee.sch.wie.value.copy(W.a.q),Ee.schatten(t((we-.7)/.3,0,1))),W.k>=1&&Yi();return}if(Z.size&&!W.blatt){let we=(Z.has("ArrowLeft")||Z.has("a")?1:0)-(Z.has("ArrowRight")||Z.has("d")?1:0),Ze=(Z.has("ArrowUp")||Z.has("w")?1:0)-(Z.has("ArrowDown")||Z.has("s")?1:0);(we||Ze)&&(W.vg=-we*2.2,W.vn=-Ze*1.6,W.gedreht+=C*2,W.zieht=2)}if(W.zieht)W.zieht--,W.ruht=0,Z.size&&(W.g+=W.vg*C*si(W.vg),W.n=t(W.n+W.vn*C,-1.25,1.25));else if(W.ruht<5){let we=Math.exp(-C*3.4);if(W.g+=W.vg*C*si(W.vg),W.n=t(W.n+W.vn*C,-1.25,1.25),W.vg*=we,W.vn*=we,W.ruht+=C,W.ruht>.35&&Math.abs(W.vg)<.5){let Ze=Math.PI,at=W.d.hinten?Math.round(W.g/Ze)*Ze:0,We=!be.kehr&&(W.d.form==="blatt"||!W.d.hinten||Math.abs(W.g-at)<.72);W.zg=We?at:W.g,W.zn=Math.abs(W.n)<(be.kehr?.25:.6)?0:W.n,W.ruht=9}}if(W.ruht>=9){let we=1-Math.exp(-C*(W.k<1?3:5.2));W.g+=(W.zg-W.g)*we,W.n+=(W.zn-W.n)*we}W.k<.02&&!W.gedreht&&(W.ruht=9);let je=Ne(),M=n(W.k),O=ee?0:1,Q=W.zoom,j=Ee.sicht[0]*je.m*je.jeM*(Q-1)/2+1,$=Ee.sicht[1]*je.m*je.jeM*(Q-1)/2+1;W.zx=t(W.zx,-j,j),W.zy=t(W.zy,-$,$),W.fm=W.fm===void 0||W.k<.5?je.m:W.fm+(je.m-W.fm)*Math.min(1,C*6),W.fx=W.fx===void 0?je.x:W.fx+(je.x-W.fx)*Math.min(1,C*6),W.fy=W.fy===void 0||W.k<.5?je.y:W.fy+(je.y-W.fy)*Math.min(1,C*6);let Oe=W.fx+W.zx/je.jeM,_e=W.fy-W.zy/je.jeM+Math.sin(F*1.1)*.0012*O;ve.copy(H.position).addScaledVector(Re,-R).addScaledVector(b,Oe).addScaledVector(se,_e),ze.copy(H.quaternion),Be.setFromAxisAngle(q.set(0,1,0),W.g+Math.sin(F*.7)*.01*O);let ye=W.n+Math.sin(F*.9+1)*.008*O;U.setFromAxisAngle(q.set(1,0,0),ye+Ae(W)),ze.multiply(U).multiply(Be),be.wo.value.lerpVectors(W.a.wo,ve,M),be.wo.value.y+=Math.sin(Math.PI*M)*.04,Be.copy(W.a.q).slerp(ze,M),be.wie.value.copy(Be),be.kehr&&(Te(Ee,M,W.g),be.kipp.value.set(Math.cos(ye),Math.sin(ye))),be.mass.value=1+(W.fm*Q-1)*M,be.inhand.value=M,tt.value=M,Ee.schatten(1-t(M*4,0,1)),W.wo=[innerWidth/2+Oe*je.jeM+(W.blatt?-S.seit:0),innerHeight/2-_e*je.jeM+(W.blatt?-S.auf:0),Ee.sicht[0]*je.m*je.jeM*Q,Ee.sicht[1]*je.m*je.jeM*Q];let Pe=Math.cos(W.g)<-.25;if(Pe!==W.hinten&&(W.hinten=Pe,W.seit=0,W.x.textHinten&&!W.blatt&&(Ge.textContent=Pe?W.x.textHinten:W.x.text||"",Ye())),W.seit+=C,Pe&&W.seit>.3&&!Ee.gesehen&&(Ee.gesehen=!0,Ee.gewendet&&Ee.gewendet(Ee)),!W.blatt){let we=W.k>.9&&!!Ee.hinten;if(we!==Le.classList.contains("an")&&(Le.classList.toggle("an",we),Le.tabIndex=we?0:-1,we&&Xe())){let Ze=Ve.querySelector("button");Ze&&Ze.focus({preventScroll:!0})}if(we){let Ze=Math.min(W.wo[2]/Q,innerWidth*.8),at=W.fx*je.jeM+innerWidth/2+Ze/2+34,We=t(at,40,(innerWidth>innerHeight&&innerHeight<541?d.offsetLeft+6:innerWidth)-40),gt=innerHeight/2-W.fy*je.jeM+Math.min(W.wo[3]/Q,innerHeight*.7)/2+(at-We>12?34:-30);Le.style.left=We.toFixed(0)+"px",Le.style.top=Math.min(gt,(innerWidth>innerHeight&&innerHeight<541?innerHeight:d.offsetTop+60)-30).toFixed(0)+"px"}$e.classList.toggle("aus",W.gedreht>1.2)}}return{ding:Lt,bereit:()=>Promise.all(he),nimm:xi,leg:Ln,hand:Zi,tick:Dn,flach:Me,schreibe:rt,buehne:Wt,schluss:rn,sage:et,get sz(){return ke},neu:()=>{(v?!v.blatt:ke&&!ke.zu)&&Se()},umdrehen:Nn,dinge:fe,nah:()=>!!v&&!v.blatt||!!ke,get akt(){return v},abbruch:()=>v?!v.blatt&&(Ln("zurueck"),!0):!!ke&&(rn(),!0),tat:F=>!!fe[F.id]&&(xi(fe[F.id])||!0),vor:F=>{let C=fe[F.id];return C&&xi(C,{blatt:!0,dauer:.95})?.95:0},nach:F=>{let C=fe[F.id];return C&&v&&v.d===C&&Ln(C.nachBlatt&&C.nachBlatt(C)||"zurueck"),0}}}};var Ih=(i,e)=>{let{klemm:t,weich:n,R:s,HELL:r,roh:a,TVS:o,BASIS:c}=e,l=Ph(i,e),f={de:{uhr:"Taschenuhr",lampe:"Petroleumlampe",titel:"Carls Taschenuhr",vorn:"Silber, ein Haarriss im Zifferblatt. Sie ist stehen geblieben: zehn nach vier.",hinten:"„C. W.“ Viele feine Kratzer. Er hat sie jeden Tag getragen.",krone:"Zieh an der Uhr, dann dreht sie sich. Oben an der Krone lässt sie sich aufziehen.",auf:"Aufziehen",mit:"Einstecken",weg:"Zurücklegen",tickt:"Sie tickt.",fertig:"Kaputt war sie nicht, nur abgelaufen. Rund dreißig Stunden geht so eine Uhr: Carl hat sie am Sonntagabend zuletzt aufgezogen, am Montag kam er nicht mehr dazu. Mit seiner Todesstunde hat zehn nach vier nichts zu tun.",geht:"Sie geht wieder. Zum Fall gehört sie nicht: Stehen geblieben ist sie erst am Dienstag früh, Stunden nach Carls Tod.",nein:"Aus dem Flur ruft Frau Wenzel: „Und die Uhr bleibt hier, die bekommt seine Mutter!“",neinG:"Aus dem Flur ruft Frau Wenzel: „Die bekommt seine Mutter. Schön, dass sie wieder geht.“",rad:"Das kleine Rad an der Seite dreht den Docht höher oder tiefer.",zug:"Zieh nach oben oder unten.",lassen:"So lassen",tief:"Fast aus. Draußen in der Gasse ist es jetzt heller als hier drin.",hoch:"Zu hoch, sie rußt."},en:{uhr:"Pocket watch",lampe:"Oil lamp",titel:"Carl’s pocket watch",vorn:"Silver, with a hairline crack in the dial. It has stopped: ten past four.",hinten:"“C. W.” Lots of fine scratches. He carried it every day.",krone:"Drag the watch to turn it. The crown at the top winds it.",auf:"Wind it",mit:"Take with you",weg:"Put it back",tickt:"It’s ticking.",fertig:"It wasn’t broken, only run down. A watch like this goes for about thirty hours: Carl last wound it on Sunday evening, and on Monday he never got to it. Ten past four has nothing to do with the hour of his death.",geht:"It’s running again. It has no bearing on the case: it only stopped early on Tuesday, hours after Carl died.",nein:"Mrs Wenzel calls from the hallway: “And the watch stays here, that goes to his mother!”",neinG:"Mrs Wenzel calls from the hallway: “That goes to his mother. How nice that it’s running again.”",rad:"The little wheel on the side turns the wick up or down.",zug:"Drag up or down.",lassen:"Leave it like this",tief:"Almost out. It’s brighter out in the lane now than it is in here.",hoch:"Too high, it’s smoking."},fr:{uhr:"Montre de gousset",lampe:"Lampe à pétrole",titel:"La montre de Carl",vorn:"En argent, une fine fêlure dans le cadran. Elle s’est arrêtée : quatre heures dix.",hinten:"« C. W. » Beaucoup de petites rayures. Il la portait tous les jours.",krone:"Fais glisser la montre pour la tourner. La couronne, en haut, sert à la remonter.",auf:"Remonter",mit:"Emporter",weg:"Reposer",tickt:"Elle fait tic-tac.",fertig:"Elle n’était pas cassée, il fallait juste la remonter. Une montre comme celle-ci marche une trentaine d’heures : Carl l’a remontée dimanche soir pour la dernière fois, lundi il n’a plus pu le faire. Quatre heures dix n’a rien à voir avec l’heure de sa mort.",geht:"Elle marche de nouveau. Rien à voir avec l’affaire : elle ne s’est arrêtée que mardi, au petit matin, des heures après la mort de Carl.",nein:"Depuis le couloir, Mme Wenzel lance : « Et la montre reste ici, elle revient à sa mère ! »",neinG:"Depuis le couloir, Mme Wenzel lance : « Elle revient à sa mère. C’est bien qu’elle marche de nouveau. »",rad:"La petite molette sur le côté monte ou baisse la mèche.",zug:"Fais glisser vers le haut ou vers le bas.",lassen:"Laisser comme ça",tief:"Presque éteinte. Dehors, dans la ruelle, il fait maintenant plus clair qu’ici.",hoch:"Trop haut, elle fume."},it:{uhr:"Orologio da tasca",lampe:"Lampada a petrolio",titel:"L’orologio da tasca di Carl",vorn:"Argento, una crepa sottile nel quadrante. Si è fermato: le quattro e dieci.",hinten:"«C. W.» Tanti graffi sottili. Lo portava ogni giorno.",krone:"Trascina l’orologio per girarlo. Si carica con la corona, in alto.",auf:"Caricalo",mit:"Prendi",weg:"Rimettilo giù",tickt:"Ticchetta.",fertig:"Non era rotto, solo scarico. Un orologio così va avanti una trentina d’ore: Carl l’ha caricato per l’ultima volta domenica sera, e lunedì non ha più fatto in tempo. Le quattro e dieci non hanno niente a che vedere con l’ora della sua morte.",geht:"Va di nuovo. Con il caso non c’entra: si è fermato solo martedì, di primo mattino, ore dopo la morte di Carl.",nein:"Dal corridoio la signora Wenzel esclama: «E l’orologio resta qui, quello va a sua madre!»",neinG:"Dal corridoio la signora Wenzel esclama: «Quello va a sua madre. Che bello che funzioni di nuovo.»",rad:"La rotellina sul lato alza o abbassa lo stoppino.",zug:"Trascina in su o in giù.",lassen:"Lascia così",tief:"Quasi spenta. Fuori, nel vicolo, adesso c’è più luce che qui dentro.",hoch:"Troppo alto, fa fumo."},es:{uhr:"Reloj de bolsillo",lampe:"Lámpara de petróleo",titel:"El reloj de bolsillo de Carl",vorn:"De plata, con una fisura finísima en la esfera. Se ha parado: las cuatro y diez.",hinten:"“C. W.” Muchos arañazos finos. Lo llevaba todos los días.",krone:"Arrastra el reloj para girarlo. Se le da cuerda con la corona, arriba.",auf:"Darle cuerda",mit:"Guardar",weg:"Dejarlo",tickt:"Hace tictac.",fertig:"No estaba roto, solo sin cuerda. Un reloj así anda unas treinta horas: Carl le dio cuerda por última vez el domingo por la noche, y el lunes ya no llegó a hacerlo. Las cuatro y diez no tienen nada que ver con la hora de su muerte.",geht:"Vuelve a andar. No tiene que ver con el caso: no se paró hasta el martes de madrugada, horas después de la muerte de Carl.",nein:"Desde el pasillo, la señora Wenzel exclama: “¡Y el reloj se queda aquí, que es para su madre!”.",neinG:"Desde el pasillo, la señora Wenzel exclama: “Es para su madre. Qué bien que vuelva a andar”.",rad:"La ruedecita del lado sube o baja la mecha.",zug:"Arrastra hacia arriba o hacia abajo.",lassen:"Dejarla así",tief:"Casi apagada. Ahora hay más luz fuera, en el callejón, que aquí dentro.",hoch:"Demasiado alta, echa humo."}},m=D=>Object.fromEntries(Object.keys(f).map(A=>[A,f[A][D]])),u={zug:0,seit:0,nein:!1,docht:1},h={s_sessel:{o:[.98,.74,2.7],s:[2.15,3.45],p:[1.98,1.28,3.22],z:[.98,.6,2.62],f:54},s_tasse:{o:[.68,.74,3.24],s:[1.45,4.05],p:[1.13,1.12,3.82],z:[.64,.7,3.28],f:46,nah:"ev_tasse"},s_rev:{boden:.3,o:[1.95,.03,2.68],s:[2.45,3.65],p:[2.18,1.02,3.24],z:[1.95,0,2.68],f:46},s_tisch:{o:[1.5,.88,.62],s:[1.75,1.85],p:[1.66,1.42,1.36],z:[1.58,.8,.5],f:54,nah:"ev_ratbrief"},s_fenster:{durch:["s_tisch"],o:[1.63,1.78,-.02],s:[1.95,1.75],p:[1.68,1.62,1.08],z:[1.62,1.6,-.2],f:58},s_jacke:{o:[2.9,1.24,.6],s:[2.9,1.62],p:[2.82,1.36,1.3],z:[2.92,1.12,.43],f:50,nah:"ev_passage"},x_schrank:{o:[3.93,1.06,4.55],s:[2.42,4.55],p:[2.52,1.4,4.55],z:[4.05,1.1,4.55],f:58,steil:[1.78,1.46,4.55]},z_uhr:{o:[.93,.89,5.6],s:[1.05,4.85]},z_lampe:{o:[.484,1.07,3.37],s:[1.45,4.05],p:[1.16,1.2,4.02],z:[.47,.99,3.36],f:42,steil:[1.06,1.18,3.93]}},_={schrank_l:[4,4.002,1],schrank_r:[4,5.098,-1]},E=112*s,p=`attribute vec2 gx; varying vec2 vU; varying vec3 vN,vP; varying float vG; uniform float zeit;
#ifdef SCHRANK
uniform vec4 angel; uniform vec2 schwung;
#endif
void main(){ vec3 p=position,n=normal; float w=gx.y*.06;
#ifdef SCHRANK
 p.xz+=w*schwung; vec2 r=p.xz-angel.xy; p.xz=angel.xy+vec2(angel.z*r.x-angel.w*r.y,angel.w*r.x+angel.z*r.y); n.xz=vec2(angel.z*n.x-angel.w*n.z,angel.w*n.x+angel.z*n.z);
#else
 p.z+=w*(sin(zeit*.9+p.x*2.6)+.5*sin(zeit*1.7+p.x*5.1+p.y*2.)); p.x+=w*.35*sin(zeit*.7+p.y*2.3);
#endif
 vU=uv; vN=n; vP=p; vG=gx.x; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,g=`precision highp float; varying vec2 vU; varying vec3 vN,vP; varying float vG;
uniform sampler2D karte; uniform float zeit,licht,flack,blitz,nacht,ton,docht; uniform vec2 gross; uniform vec3 handl,lampe;
// weicher Schatten unter den Möbeln: Mitte, halbe Größe, Drehung
float fuss(vec2 p,vec4 k,float w,float weit){ p-=k.xy; float c=cos(w),s=sin(w); p=vec2(c*p.x-s*p.y,s*p.x+c*p.y); vec2 d=abs(p)-k.zw; float e=length(max(d,0.))+min(max(d.x,d.y),0.); return smoothstep(weit,-.16,e); }
void main(){ vec4 tx=texture2D(karte,vU); if(tx.a<.5) discard; vec3 b=tx.rgb*ton; float l=dot(b,vec3(.3,.55,.15)); vec3 V=normalize(cameraPosition-vP); vec3 N=normalize(vN); if(dot(N,V)<0.) N=-N;
 if(vP.y<.02&&N.y>.9){ float o=max(max(fuss(vP.xz,vec4(1.003,2.623,.37,.355),1.180,.26)*.80,fuss(vP.xz,vec4(.64,3.365,.25,.22),0.,.20)*.55),max(fuss(vP.xz,vec4(1.6,.63,.66,.45),0.,.24)*.42,max(fuss(vP.xz,vec4(4.085,2.385,.45,1.0),0.,.20)*.78,max(fuss(vP.xz,vec4(4.29,4.55,.31,.64),0.,.2)*.7,fuss(vP.xz,vec4(.6,5.75,.53,.25),0.,.2)*.6)))); b*=1.-o; }
 // Pinselstriche als feines Relief
 vec3 dx=dFdx(vP),dy=dFdy(vP); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); float dicht=smoothstep(.45,1.1,length(dFdx(vU)+dFdy(vU))*4096.); vec3 g=sign(det)*(dFdx(l)*r1+dFdy(l)*r2); vec3 M=normalize(abs(det)*N-g*.010*dicht);
 vec2 q=(gl_FragCoord.xy-.5*gross)/min(gross.x,gross.y); q.y*=.86; float r=length(q);
 vec3 L=handl-vP; float d=length(L); L/=d; float kegel=smoothstep(.72,.05,r); float hell=licht*kegel*(.35+.65*max(dot(M,L),0.))*1.35/(1.+.055*d*d);
 float da=length(lampe-vP); float la=exp(-da*da*.42);
 // docht = wie hoch die Lampe brennt (1 = wie gemalt). Gemaltes Lampenlicht geht nah an ihr ganz weg, weiter hinten bleibt das kühle Licht vom Fenster
 float dm=(docht-1.)*(docht<1.?.34+.62*exp(-da*da*.09):.62*exp(-da*da*.22)); vec3 bl=b*(1.+dm); if(dm<0.) bl=mix(bl,dot(bl,vec3(.3,.55,.15))*vec3(.72,.86,1.12),-dm*.55); else bl*=vec3(1.,1.-dm*.13,1.-dm*.30);
 vec3 c=bl*mix(1.,.84,nacht)+b*hell*vec3(.88,.72,.50);
 c+=sqrt(b)*vec3(.135,.105,.066)*hell*(1.-smoothstep(.12,.55,l))+vec3(.02,.014,.007)*hell;
 c*=1.+flack*.30*la;
 // Glanz: Laterne, Tischlampe, Fenster
 vec3 A=normalize(lampe-vP),F=normalize(vec3(1.63,1.7,-.1)-vP); float korn=.25+1.5*l;
 float s1=pow(max(dot(M,normalize(L+V)),0.),46.)*licht*kegel*.55, s2=pow(max(dot(M,normalize(A+V)),0.),28.)*exp(-da*.55)*(1.+flack*.5)*docht, s3=pow(max(dot(M,normalize(F+V)),0.),34.)*.30*step(0.,vP.z);
 c+=vG*korn*(s1*vec3(1.,.82,.58)+s2*vec3(1.,.66,.32)+s3*(1.+blitz*5.)*vec3(.55,.68,.92));
 // Wetterleuchten durchs Fenster
 float df=length(vec3(1.63,1.7,0.)-vP); c+=b*blitz*vec3(.62,.78,1.15)*(.35+1.5*max(dot(N,F),0.))*2.2/(1.+.16*df*df);
 c=c/(1.+max(max(c.r,max(c.g,c.b))-.82,0.)*.75);
 gl_FragColor=vec4(c,1.); }`;async function T(D){let{d:A,o:L,szene:w,U:x,K:S,KOERPER:H,EXTRA:P,ruhig:z,fein:Z,textur:ee,einmal:N,sperre:K,taste:le,ac:ne,klangort:B}=D,G=f[L.lang]||f.en;x.docht={value:u.docht};let te=null,ue=(U,q=1,pe,R={})=>new i.ShaderMaterial({vertexShader:p,fragmentShader:g,defines:R,uniforms:{...x,karte:{value:U},ton:{value:q},...pe},side:i.DoubleSide}),ce=await ee(A.raum),xe=await ee(A.moebel),Y=await ee(A.schrank),fe=await ee(A.gasse);if(D.zu())return null;let de={m:{},t:0,ziel:0,seit:0};function he(U){for(let q in _){let pe=_[q],R=E*pe[2]*n(t((U-(pe[2]<0?.14:0))/.86,0,1));de.m[q].uniforms.angel.value.set(pe[0],pe[1],Math.cos(R),Math.sin(R))}}function ge(U){if(!de.ziel||(de.t<1&&(de.t=Math.min(1,de.t+U/(z?.3:2.1)),he(de.t)),de.seit>9||z))return;de.seit+=U;let q=de.seit,pe=Math.min(1,q*.8)*Math.exp(-Math.max(0,q-1.2)*.75);de.m.schrank_l.uniforms.schwung.value.set(pe*.55*Math.sin(q*4.6),0),de.m.schrank.uniforms.schwung.value.set(0,pe*.16*Math.sin(q*3.1+.6))}function De(U){let q=new i.PlaneGeometry(1.06,1.58);return q.translate(1.63,1.65,-.15),new i.Mesh(q,new i.ShaderMaterial({uniforms:{...x,str:{value:U}},vertexShader:"varying vec3 vP; varying float vF; void main(){ vP=position; vF=projectionMatrix[1][1]; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fragmentShader:`precision highp float; varying vec3 vP; varying float vF; uniform sampler2D str; uniform float zeit,blitz,flack; uniform vec2 gross;
float h1(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
vec3 lauf(vec2 u,float t,float s){ u*=s; vec2 a=vec2(1.6,.42); vec2 id0=floor(u*a); u.y+=t*(.28+.5*h1(vec2(id0.x,7.))); vec2 g=u*a,id=floor(g),f=fract(g)-.5; float n=h1(id); if(n<.42) return vec3(0.); float w=(n-.5)*.55+.10*sin(id.y*7.+t*.3); float ty=t*(.35+n*.4)+n*6.28; float y=-sin(ty+sin(ty+sin(ty)*.5))*.36;
 vec2 p=(f-vec2(w,y))/a; float dr=smoothstep(.052,.026,length(p*vec2(1.,.82))); vec2 sp=vec2((f.x-w)/a.x,0.); float bahn=smoothstep(.026,.008,abs(sp.x))*smoothstep(-.02,.03,f.y-y)*smoothstep(.5,y,f.y); return vec3(p*dr*7.+vec2(sp.x*bahn*7.,0.),max(dr,bahn*.7)); }
vec3 klein(vec2 u,float s){ u*=s; vec2 id=floor(u),f=fract(u)-.5; float n=h1(id+3.7); vec2 p=f-(vec2(h1(id+1.3),h1(id+9.1))-.5)*.6; float r=.10+.16*n; float d=smoothstep(r,r*.45,length(p))*step(.38,n)*(.55+.45*sin(zeit*.25+n*40.)); return vec3(p*d*2.6,d); }
float strich(vec2 u,float t,float s){ u.x+=u.y*.13; u*=vec2(s,s*.055); u.y+=t; vec2 id=floor(u); float n=h1(vec2(id.x,id.y)); float f=fract(u.x); return step(.80,n)*smoothstep(.5,.40,abs(f-.5)*4.)*smoothstep(0.,.3,fract(u.y))*smoothstep(1.,.55,fract(u.y)); }
const vec3 KP=vec3(1.65,1.60,.95),KV=vec3(0.,-.06976,-.99756),KO=vec3(0.,.99756,-.06976); const float TV=.70021;   // Standort des Gemäldes
vec2 bild(vec3 h){ vec3 v=h-KP; float t=max(dot(v,KV),.05); return vec2(.5+v.x/t/(TV*1.33333)*.5,.5-dot(v,KO)/t/TV*.5); }
float ringe(vec2 p,float t){ vec2 id=floor(p),f=fract(p)-.5; float n=h1(id+2.3),l=fract(t*(.45+.4*n)+n*9.); float w=h1(id+floor(t*(.45+.4*n)+n*9.)); f-=(vec2(w,h1(id+w))-.5)*.5; float r=length(f); return smoothstep(.05,.0,abs(r-l*.36))*(1.-l)*(1.-l)*step(.35,w); }
void main(){ vec2 u=vP.xy; vec3 a=lauf(u,zeit,5.),b=lauf(u*1.37+3.1,zeit*.85,7.4),k=klein(u,24.),k2=klein(u+.37,41.); vec2 v=a.xy+b.xy*.7+k.xy*.6+k2.xy*.4; float nass=clamp(a.z+b.z+k.z*.8+k2.z*.6,0.,1.);
 vec3 d=normalize(vP-cameraPosition); d.xy+=v*.13; float tw=(-5.35-vP.z)/min(d.z,-.05), st=d.y+.10*d.x, tb=st<-1e-4?(-.35-.10*(vP.x-1.65)-vP.y)/st:1e6, ts=d.y<-1e-4?(.80-vP.y)/d.y:1e6; float zs=vP.z+d.z*ts,xs=vP.x+d.x*ts; bool bank=ts>0.&&ts<1e5&&zs>-.46&&xs>.75&&xs<2.55;
 vec3 h=vP+d*(bank?ts:min(tw,tb)); vec2 q=bild(h); if(!bank&&tb<tw&&q.x>.09&&q.x<.92&&q.y>.838) q.y=.838-(q.y-.838)*.55;
 vec2 s=vP.xy+d.xy*(-6.5-vP.z)/min(d.z,-.05); q.x=1.-abs(1.-mod(q.x+2.,2.)); q.y=abs(q.y); q=clamp(q,.003,.997);
 float fern=log2(max(1.,length(h-cameraPosition)*2./(gross.y*vF)*822./length(h-KP))); vec3 c=textureLod(str,q,fern+mix(1.15,.0,nass)).rgb; vec2 lq=(q-vec2(.555,.345))*vec2(1.33,1.),lb=(q-vec2(.56,.86))*vec2(3.2,2.2); float lm=exp(-dot(lq,lq)*15.),lh=dot(c,vec3(.3,.55,.15));
 c=mix(lh*vec3(.60,.86,1.36)+vec3(.0,.004,.014),c*vec3(.92,.95,1.02),clamp(.22+lm*1.1+.45*exp(-dot(lb,lb)*3.),0.,1.)); c+=c*vec3(1.,.66,.26)*lm*(.42+flack*.25); c=mix(c,vec3(.085,.115,.175),mix(.15,.0,nass));
 if(bank) c+=vec3(.42,.50,.62)*(ringe(h.xz*9.,zeit)+.7*ringe(h.xz*14.+5.,zeit*1.2))*.22; else if(tb<tw) c+=vec3(.42,.50,.62)*ringe(h.xz*4.5,zeit*1.1)*.10*smoothstep(6.,1.5,length(h-cameraPosition));
 float re=strich(s*vec2(1.,1.),zeit*2.6,3.2)*.13+strich(s*1.7+4.,zeit*3.1,3.6)*.08; if(!bank) c+=re*vec3(.55,.66,.85);
 c+=vec3(.34,.42,.55)*pow(max(a.z,b.z),2.)*max(0.,v.y+.12)*.8; c+=blitz*vec3(.55,.66,.92)*(.30+.55*(1.-q.y))*(.35+2.2*min(dot(c,vec3(.33)),.30)); gl_FragColor=vec4(c*.98,1.); }`}))}function lt(U){let q=new i.Mesh(U,new i.ShaderMaterial({uniforms:x,transparent:!0,depthWrite:!1,...r,side:i.DoubleSide,vertexShader:"varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",fragmentShader:"precision highp float; varying vec3 vP,vN; uniform float flack,docht; void main(){ vec3 V=normalize(cameraPosition-vP); float f=1.-abs(dot(normalize(vN),V)); float h=smoothstep(1.16,.90,vP.y); vec3 c=vec3(1.,.80,.52)*(pow(f,2.2)*.46+.16*h*h)*(1.+flack*.3)*mix(.30,1.,min(docht,1.2)); gl_FragColor=vec4(c,1.); }"}));return q.renderOrder=4,q}let Me=(U,q)=>new i.PlaneGeometry(U,q);function He(){let U=Me(.12,.34);U.translate(0,.09,0);let q=new i.Mesh(U,new i.ShaderMaterial({uniforms:{...x,ort:{value:new i.Vector3(.484,.955,3.37)},vor:{value:.01}},transparent:!0,depthWrite:!1,...r,vertexShader:o,fragmentShader:"precision highp float; varying vec2 vQ; uniform float zeit,flack,docht; void main(){ vec2 p=vQ; p.y+=.045; float hf=docht<1.?mix(.13,1.,docht):1.+(docht-1.)*1.55,zu=max(docht-1.,0.); float h=.088*(1.+flack*(.16+zu*.5))*hf; float y=clamp(p.y/h,0.,1.); p.x+=zu*y*.010*sin(zeit*13.+y*9.); p.x+=y*y*.006*sin(zeit*3.1)+y*.003*sin(zeit*7.7); float w=.0165*pow(max(1.-y,0.),.62)*pow(y+.10,.34)*1.35*mix(.52,1.,min(docht,1.))*(1.+zu*.25); float d=abs(p.x)/max(w,.0005); float a=smoothstep(1.,.35,d)*smoothstep(-.004,.006,p.y)*step(p.y,h); float kern=smoothstep(.75,.0,d)*smoothstep(1.,.25,y); vec3 c=mix(vec3(1.,.50,.12),vec3(1.,.93,.70),kern)*a; c=mix(c,a*mix(vec3(.16,.34,1.),vec3(1.,.72,.36),smoothstep(.1,.7,y)),(1.-min(docht,1.))*.75); c*=1.-zu*vec3(0.,.42,.66)*smoothstep(.2,.9,y); c+=vec3(1.,.55,.2)*exp(-dot(vQ,vQ)*620.)*.35*docht; gl_FragColor=vec4(c*(1.+flack*.2),1.); }"}));return q.frustumCulled=!1,q.renderOrder=3,q}function d(){let U=new i.Mesh(Me(2.2,2.2),new i.ShaderMaterial({uniforms:{...x,ort:{value:new i.Vector3(.484,.98,3.37)},vor:{value:.22}},transparent:!0,depthWrite:!1,...r,vertexShader:o,fragmentShader:"precision highp float; varying vec2 vQ; uniform float flack,docht; void main(){ float r=length(vQ); float a=exp(-r*8.5)*.46+exp(-r*2.9)*.10; a*=smoothstep(1.1,.55,r)*min(docht,1.45); gl_FragColor=vec4(vec3(1.,.62,.27)*a*(1.+flack*.55),1.); }"}));return U.frustumCulled=!1,U.renderOrder=5,U}let Le={value:0};function qe(){let U=Me(.36,.7);U.translate(0,.35,0);let q=new i.Mesh(U,new i.ShaderMaterial({uniforms:{...x,russ:Le,ort:{value:new i.Vector3(.484,1.13,3.37)},vor:{value:.02}},transparent:!0,depthWrite:!1,vertexShader:o,fragmentShader:`precision highp float; varying vec2 vQ; uniform float zeit,russ; float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); }
void main(){ float y=vQ.y/.70; float x=vQ.x+(n(vec2(y*3.-zeit*.9,2.))-.5)*.10*y+(n(vec2(y*7.-zeit*1.7,9.))-.5)*.05*y; float b=.022+.10*y; float f=n(vec2(x*24.,y*6.-zeit*1.35))*.62+n(vec2(x*58.+3.,y*14.-zeit*2.3))*.38; float a=smoothstep(b,b*.15,abs(x))*smoothstep(0.,.05,y)*smoothstep(1.,.30,y)*smoothstep(.18,.72,f)*russ; gl_FragColor=vec4(mix(vec3(.060,.046,.040),vec3(.20,.13,.08),smoothstep(.35,0.,y)*.5),a*.80); }`}));return q.frustumCulled=!1,q.renderOrder=5.5,q.visible=!1,q}function Ge(){let q=new Float32Array(510),pe=new Float32Array(170);for(let oe=0;oe<170;oe++)q[oe*3]=Math.random()*3.6+.2,q[oe*3+1]=Math.random()*2.1+.3,q[oe*3+2]=Math.random()*5+.4,pe[oe]=Math.random();let R=new i.BufferGeometry;R.setAttribute("position",new i.BufferAttribute(q,3)),R.setAttribute("s",new i.BufferAttribute(pe,1));let re=new i.Points(R,new i.ShaderMaterial({uniforms:x,transparent:!0,depthWrite:!1,...r,vertexShader:"attribute float s; varying float vA; uniform float zeit,licht,docht; uniform vec2 gross; uniform vec3 lampe; void main(){ vec3 p=position; p.x+=.12*sin(zeit*.11+s*40.); p.y+=.10*sin(zeit*.09+s*70.); p.z+=.12*cos(zeit*.10+s*55.); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; vec2 q=gl_Position.xy/gl_Position.w; float d=-m.z; vA=(exp(-dot(p-lampe,p-lampe)*.9)*.55*docht+licht*.30*smoothstep(.8,.1,length(q)))*smoothstep(.35,.9,d)*smoothstep(4.5,2.,d)*(.5+.5*sin(zeit*.6+s*90.)); gl_PointSize=clamp(gross.y*.0042*(.5+s)/d,1.,5.); }",fragmentShader:"precision mediump float; varying float vA; void main(){ float a=smoothstep(.5,.1,length(gl_PointCoord-.5)); gl_FragColor=vec4(vec3(1.,.84,.6)*a*vA*.7,1.); }"}));return re.frustumCulled=!1,re.renderOrder=6,re}let $e=[[3.49,4,3.79,4.02],[3.49,4,5.08,5.31]];function Ve(U){if(!de.ziel){de.ziel=1;for(let q of $e)K(q),H.push([q[0],.1,q[2],q[1],2,q[3],"x_schrank"]);U?(de.t=1,de.seit=99,he(1)):N("schrank",S.nah,1)}}let Xe=13,tt=34,wt=-9;function mt(U){D.redet&&(Xe=Math.max(Xe,U+3),tt=Math.max(tt,U+4)),U>Xe&&(wt=U,Xe=U+38+Math.random()*40,N(Math.random()<.5?"donner1":"donner2",S.zimmer,.5,0,void 0,1,1.6+Math.random()*1.6));let q=U-wt;x.blitz.value=q<0||q>1.2?0:(Math.exp(-q*9)+.8*(q>.16?Math.exp(-(q-.16)*7):0)+.35*(q>.42?Math.exp(-(q-.42)*6):0))*(z?.15:.75),U>tt&&(tt=U+95+Math.random()*60,N("droschke",S.fenster,.6))}{let U=ue(ce),q=ue(xe);for(let pe of A.netz.gruppen){let R=new i.BufferGeometry,re=new Uint16Array(a(pe.p)),oe=new Float32Array(re.length);for(let Ne=0;Ne<re.length;Ne++)oe[Ne]=pe.lo[Ne%3]+re[Ne]/65535*pe.s[Ne%3];if(R.setAttribute("position",new i.BufferAttribute(oe,3)),R.setAttribute("normal",new i.BufferAttribute(new Int8Array(a(pe.n)),3,!0)),R.setAttribute("uv",new i.BufferAttribute(new Uint16Array(a(pe.u)),2,!0)),R.setAttribute("gx",new i.BufferAttribute(new Uint8Array(a(pe.x)),2,!0)),R.setIndex(new i.BufferAttribute(pe.b===2?new Uint16Array(a(pe.i)):new Uint32Array(a(pe.i)),1)),pe.name==="glas"){w.add(lt(R));continue}let Te=pe.name==="raum"?U:q;if(pe.name.startsWith("schrank")){let Ne=_[pe.name]||[0,0];Te=ue(Y,.66,{angel:{value:new i.Vector4(Ne[0],Ne[1],1,0)},schwung:{value:new i.Vector2}},{SCHRANK:1}),de.m[pe.name]=Te}let Ae=new i.Mesh(R,Te);Ae.frustumCulled=!1,w.add(Ae)}te=qe(),w.add(De(fe),He(),d(),te,Ge())}let Dt=e.kulisse(D,{ton:1,schein:[1,.66,.34],glut:0,hand:.34}),k=l(D,Dt),pt={ziel:u.docht,klick:u.docht,nr:0,lage:""},ct=null,st={grad:0,rest:0,selbst:0,ticken:null},Fe=12;function Lt(){let U=15037+(u.zug>2?Math.floor((performance.now()-u.seit)/250)/4:0);ct.zeige("stunde",U/120),ct.zeige("minute",U%3600/10),ct.zeige("sekunde",U%60*6)}function rt(){u.zug>=Fe||(N("krone",S.nah,.9,u.zug*.2,.19),++u.zug===3&&(u.seit=performance.now(),k.sage(G.tickt)),u.zug===Fe&&(N("krone",S.nah,.8,2.4,void 0,1,.16),st.selbst=0,Object.assign(ct,{text:G.geht,hinweis:""}),k.akt&&k.akt.d===ct&&(k.akt.x.hinweis="",k.akt.x.text=G.fertig,k.neu())))}function ot(U){if(u.zug>=Fe)return st.rest=t(st.rest+U*.12,-7,7),ct.rolle(st.grad+st.rest);for(st.grad+=U,ct.rolle(st.grad),st.weg=(st.weg||0)+Math.abs(U);st.weg>=40;)st.weg-=40,rt()}function v(){if(u.zug<3||!ne||!S.buf.ticken)return;let U=st.ticken;if(!U){let pe=ne.createBufferSource(),R=ne.createGain(),re=ne.createGain(),oe=B(.93,5.6,5200);pe.buffer=S.buf.ticken,pe.loop=!0,pe.loopStart=.08,pe.loopEnd=4.08,R.gain.value=re.gain.value=0,pe.connect(R),pe.connect(re),oe&&R.connect(oe),re.connect(S.nah),pe.start(),S.quellen.push(pe),U=st.ticken={da:R.gain,nah:re.gain,hand:null}}let q=!!(k.akt&&k.akt.d===ct&&!k.akt.fort);q!==U.hand&&(U.hand=q,U.da.setTargetAtTime(q?0:.5,ne.currentTime,.15),U.nah.setTargetAtTime(q?.55:0,ne.currentTime,.15))}function b(U,q,pe,R){if(R==="hinten"){let Ye=(Se,et)=>{U.fillStyle=et,U.fillText("C. W.",q*.5+Se,pe*.638+Se)};U.font=`${q*.118}px "Mea Culpa",cursive`,U.textAlign="center",U.textBaseline="middle",Ye(q*.0022,"rgba(255,246,226,.62)"),Ye(0,"rgba(38,29,24,.86)");return}let re=q/760,oe=q*.5,Te=pe*.633,Ae=(Ye,Se,et,ke,Ue=Te)=>{U.lineWidth=ke*re,U.beginPath(),U.moveTo(oe+Math.sin(Ye)*Se*re,Ue-Math.cos(Ye)*Se*re),U.lineTo(oe+Math.sin(Ye)*et*re,Ue-Math.cos(Ye)*et*re),U.stroke()},Ne=(Ye,Se,et=Te)=>{U.lineWidth=Se*re,U.beginPath(),U.arc(oe,et,Ye*re,0,7),U.stroke()};U.strokeStyle=U.fillStyle="rgba(34,26,24,.90)",Ne(272,1.6),Ne(258,1.6);for(let Ye=0;Ye<60;Ye++)Ae(Ye*Math.PI/30,258,272,Ye%5?1.6:5);U.textAlign="center",U.textBaseline="middle",U.font=`700 ${50*re}px "Playfair Display",serif`,["XII","I","II","III","IIII","V","","VII","VIII","IX","X","XI"].forEach((Ye,Se)=>{Ye&&(U.save(),U.translate(oe,Te),U.rotate(Se*Math.PI/6),U.translate(0,-221*re),U.scale(.92,1.16),U.fillText(Ye,0,0),U.restore())});let nt=pe*.633+150*re;Ne(62,1.4,nt),Ne(54,1,nt);for(let Ye=0;Ye<12;Ye++)Ae(Ye*Math.PI/6,Ye%3?54:48,62,Ye%3?1.4:2.6,nt);U.font=`700 ${17*re}px "Playfair Display",serif`,[["60",0,-36],["15",37,0],["30",0,37],["45",-37,0]].forEach(([Ye,Se,et])=>U.fillText(Ye,oe+Se*re,nt+et*re))}async function se(){let[U,q]=await Promise.all(["v","h"].map(async oe=>{let Te=await fetch(`${c}raum/uhr_${oe}.webp`);if(!Te.ok)throw new Error("uhr "+Te.status);return Te.blob()}));if(D.zu())return;let pe=[.5,.633],R=[.045,.055,.115],re=()=>u.zug>=Fe;if(ct=k.ding({id:"z_uhr",da:!1,vorn:U,hinten:q,form:"rund",mass:[.052,.0716,.012],ort:[.93,.8462,5.6],lage:k.flach(166),glanz:.5,rauh:30,farbe:[.62,.5,.42],schrift:b,klang:{nimm:["krone",2.45,.2],leg:["krone",2.45,.2],laut:.5},rad:[.4987,.0816,.0907,.17,12.7],griff:{feld:[.4,.07,.6,.19],zug:(oe,Te)=>{st.selbst=0,ot(Te*2.6)},los:()=>{st.rest=0,ct.rolle(st.grad)},tipp:()=>{st.selbst=0;for(let oe=0;oe<4;oe++)ot(10)}},zeiger:{stunde:{um:pe,farbe:R,hoch:4e-4,profil:[[-.04,.0055],[-.012,.0062],[0,.0125],[.013,.0062],[.08,.005],[.094,.0105],[.11,.019],[.124,.0165],[.136,.007],[.17,.0014]]},minute:{um:pe,farbe:R,hoch:6e-4,profil:[[-.05,.0046],[-.01,.005],[0,.0098],[.011,.005],[.15,.0038],[.166,.0085],[.182,.0142],[.196,.0112],[.208,.0045],[.247,.0011]]},sekunde:{um:[.5,.633+150/1047],farbe:R,hoch:3e-4,profil:[[-.018,.003],[-.01,.0012],[0,.0034],[.004,.0012],[.05,7e-4]]}},titel:G.titel,text:re()?G.geht:G.vorn,textHinten:G.hinten,hinweis:re()?"":G.krone,knoepfe:()=>[!re()&&{t:G.auf,gold:!0,tun:()=>{st.selbst=st.selbst||.001}},!u.nein&&{t:G.mit,tun:()=>{u.nein=!0,k.sage(re()?G.neinG:G.nein),L.sagt&&L.sagt(re()?"z_uhr_geht":"z_uhr_bleibt"),k.neu()}},{t:G.weg,gold:re(),dann:"zurueck"}].filter(Boolean),danach:()=>{st.selbst=0}}),await k.bereit(),!D.zu()){for(let[oe,Te]of[['700 20px "Playfair Display"',"XIV0"],['20px "Mea Culpa"',"C. W."]])try{document.fonts.load(oe,Te).then(()=>{D.zu()||ct.schreib()},()=>{})}catch{}Lt(),ct.da=!0}}function Re(U){pt.ziel=t(pt.ziel+U,.08,1.6),Math.abs(pt.ziel-pt.klick)>.085&&(pt.klick=pt.ziel,N("docht",S.nah,.55,pt.nr++%6*.2,.18));let q=pt.ziel<.3?"tief":pt.ziel>1.26?"hoch":"rad";q!==pt.lage&&(pt.lage=q,k.sage(G[q]))}function ve(U){pt.lage=pt.ziel<.3?"tief":"rad",k.buehne(U,{titel:G.lampe,text:G[pt.lage],hinweis:G.zug,knoepfe:[{t:G.lassen,gold:!0,zu:!0}],ende(){pt.ziel>1.26&&(pt.ziel=1),u.docht=pt.ziel},hand(q,pe,R,re,oe){q==="zug"?Re(-oe/t(innerHeight*.34,130,330)*1.5):q==="tipp"&&Re(pt.ziel>.55?-9:1-pt.ziel)},tick(q,pe){let R=(le.has("ArrowUp")||le.has("w")?1:0)-(le.has("ArrowDown")||le.has("s")?1:0);R&&Re(R*pe*.9)}})}function ze(U,q){let pe=x.docht.value+=(pt.ziel-x.docht.value)*(1-Math.exp(-q*7));if(Le.value+=(t((pe-1.22)/.32,0,1)-Le.value)*(1-Math.exp(-q*1.6)),te.visible=Le.value>.02,k.tick(U,q),!ct)return;let R=Math.min(1.1,.72+.28*pe);ct.u.farbe.value.set(.62*R,.5*R,.42*R),st.selbst&&(st.selbst+=q,ot(q*200)),v(),Lt()}{let U=P.find(q=>q.id==="z_lampe");U&&(U.aus=!1)}se().catch(U=>console.warn("Uhr:",U));let Be=P.find(U=>U.id==="x_schrank");return Be&&L.extraDa("x_schrank")&&Ve(!0),{tuer:de,tuerStand:he,schrankOffen:Ve,G:k,lampe:pt,tick(U,q){mt(U),ge(q),ze(U,q)},vor(U){return U!==Be||de.ziel?0:(Ve(),2.3)},tat:U=>U.id==="z_lampe"?ve(U):k.tat(U),hand:(...U)=>k.hand(...U),nah:()=>k.nah(),abbruch:()=>k.abbruch(),stumm:()=>k.nah()}}return{id:"zimmer",BX:4.6,TZ:6,AUGE:1.5,RAND:[.34,.34,.34,.42],ORTE:h,EIGEN:[{id:"z_uhr",l:m("uhr")},{id:"z_lampe",l:m("lampe")}],LAMPE:[.485,1,3.37],baue:T,MOEBEL:[[.89,2.31,.13,1.13],[.36,.92,3.11,3.62],[.43,1.53,2.04,3.21],[3.6,4.57,1.35,3.42],[3.97,4.6,3.9,5.2],[.06,1.14,5.46,6],[2.82,3.24,.15,.57]],KOERPER:[[.89,0,.13,2.31,.81,1.13,"s_tisch"],[.36,0,3.11,.92,.62,3.62,"s_tasse"],[.43,0,2.04,1.53,1.1,3.21,"s_sessel"],[3.6,0,1.35,4.57,.62,3.42],[3.97,0,3.9,4.6,2.12,5.2,"x_schrank"],[.06,0,5.46,1.14,.84,6],[2.77,0,.15,3.24,1.79,.57,"s_jacke"],[1.12,.88,-.2,2.14,2.42,.02,"s_fenster"]],START:{p:[2.9714,1.45,5.1194],r:[-.4762687,-.2340283,-.8475842],f:1575.39},EINTRITT:{p:[2.62,1.5,4.42],nick:-9,dreh:1},klang:{ort:[1.63,0],ordner:{_:"audio/"},dateien:["regen","tropfen","raum","schritte","diele","donner1","donner2","droschke","schrank","ticken","krone","docht"],schleifen:{regen:[12.4,.225,1],tropfen:[11.3,.146,1],raum:[15.7,.28,0]}},dateien:D=>{let A=D?2:4;return[["netz","raum/netz2.json",2877988],["raum",`raum/raum2_${A}k.webp`,A===4?535374:152680],["moebel",`raum/moebel2_${A}k.webp`,A===4?1209684:396556],["schrank",`raum/schrank_${A/2}k.webp`,A===4?212410:79228],["gasse","raum/gasse.webp",175546]]}}};var Lh=(i,e)=>{let t=`uniform float licht,flack,nacht,ton,glut,weiss,hand; uniform vec2 gross; uniform vec3 handl,lampe,schein;
vec3 malen(vec3 b,vec3 N,vec3 V,float gl,float relief,vec3 P){ float l=dot(b,vec3(.3,.55,.15)); vec3 M=N;
 if(relief>0.){ vec3 dx=dFdx(P),dy=dFdy(P); vec3 r1=cross(dy,N),r2=cross(N,dx); float det=dot(dx,r1); vec3 g=sign(det)*(dFdx(l)*r1+dFdy(l)*r2); M=normalize(abs(det)*N-g*.010*relief); }
 vec2 q=(gl_FragCoord.xy-.5*gross)/min(gross.x,gross.y); q.y*=.86; float r=length(q);
 vec3 L=handl-P; float d=length(L); L/=d; float kegel=hand*smoothstep(.72,.05,r); float hell=licht*kegel*(.35+.65*max(dot(M,L),0.))*1.35/(1.+.055*d*d);
 float da=length(lampe-P); float la=exp(-da*da*.42);
 vec3 c=b*(mix(1.,.84,nacht)+hell*vec3(.88,.72,.50));
 c+=sqrt(b)*vec3(.135,.105,.066)*hell*(1.-smoothstep(.12,.55,l))+vec3(.02,.014,.007)*hell;
 c*=1.+flack*.30*la;
 vec3 A=normalize(lampe-P); float korn=.25+1.5*l;
 float s1=pow(max(dot(M,normalize(L+V)),0.),46.)*licht*kegel*.55, s2=pow(max(dot(M,normalize(A+V)),0.),28.)*exp(-da*.55)*(1.+flack*.5);
 c+=gl*korn*(s1*vec3(1.,.82,.58)+s2*vec3(1.,.66,.32)); c*=mix(vec3(1.),schein,glut); c=mix(c,vec3(max(c.r,max(c.g,c.b)))*vec3(1.32,1.18,.96),weiss);
 return c/(1.+max(max(c.r,max(c.g,c.b))-.82,0.)*.75); }`,n=`attribute vec2 gx; varying vec2 vU; varying vec3 vN,vP; varying float vG;
#ifdef BEWEGT
uniform vec3 um,hin,achse; uniform vec2 dreh; vec3 dr(vec3 v){ return v*dreh.x+cross(achse,v)*dreh.y+achse*dot(achse,v)*(1.-dreh.x); }
#endif
void main(){ vec3 p=position,n=normal;
#ifdef BEWEGT
 p=dr(p-um)+um+hin; n=dr(n);
#endif
 vU=uv; vN=n; vP=p; vG=gx.x; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,s=`precision highp float; varying vec2 vU; varying vec3 vN,vP; varying float vG; uniform sampler2D karte; ${t}
void main(){ vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(dot(N,V)<0.) N=-N; float dicht=smoothstep(.45,1.1,length(dFdx(vU)+dFdy(vU))*4096.); gl_FragColor=vec4(malen(texture2D(karte,vU).rgb*ton,N,V,vG,dicht,vP),1.); }`,r=`attribute vec2 ecke; attribute vec2 lage; varying vec2 vU; varying vec3 vN,vP; uniform vec3 schub; uniform float mass;
#ifdef FEST
uniform vec4 fest;
#endif
void main(){ vec3 C=position+schub; vec2 E=ecke*mass;
#ifdef FEST
 vec3 s=vec3(fest.x,0.,fest.y),o=vec3(0.,1.,0.),a=normalize(cross(s,o)); vec2 e=vec2(fest.z*E.x-fest.w*E.y,fest.w*E.x+fest.z*E.y); vec3 p=C+s*e.x+o*e.y; vN=a; float r=lage.y;
#else
 vec3 a=cameraPosition-C; a.y=0.; float d=max(length(a),.001); a/=d; vec3 s=vec3(a.z,0.,-a.x); float k=clamp(atan(cameraPosition.y-C.y-E.y*.5,d)-lage.x,-.26,.26); vec3 o=vec3(0.,cos(k),0.)-a*sin(k); vec3 p=C+s*E.x+o*E.y; vN=normalize(a+s*sign(ecke.x)*.55); float r=lage.y;
#endif
 vU=uv; vP=p; vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; m.z+=r; vec4 n=projectionMatrix*m; gl_Position.z=n.z/n.w*gl_Position.w; }`,a=`precision highp float; varying vec2 vU; varying vec3 vN,vP; uniform sampler2D karte; ${t}
void main(){ vec4 tx=texture2D(karte,vU); float al=clamp((tx.a-.5)/max(fwidth(tx.a),.0001)+.5,0.,1.); if(al<.03) discard; vec3 V=normalize(cameraPosition-vP); gl_FragColor=vec4(malen(tx.rgb*ton,normalize(vN),V,0.,0.,vP),al); }`;return(o,{ton:c=1,schein:l=[1,1,1],glut:f=0,hand:m=1}={})=>{let{U:u,szene:h}=o,_={ton:{value:c},schein:{value:new i.Vector3(...l)},glut:{value:f},weiss:{value:0},hand:{value:m}},E=e.roh,p=(S,H=0)=>(S.frustumCulled=!1,S.renderOrder=H,h.add(S),S),g=(S,H,P={})=>new i.ShaderMaterial({vertexShader:n,fragmentShader:s,defines:P,uniforms:{...u,..._,karte:{value:S},...H},side:i.DoubleSide});function T(S){let H=new i.BufferGeometry,P=new Uint16Array(E(S.p)),z=new Float32Array(P.length);for(let Z=0;Z<P.length;Z++)z[Z]=S.lo[Z%3]+P[Z]/65535*S.s[Z%3];return H.setAttribute("position",new i.BufferAttribute(z,3)),H.setAttribute("normal",new i.BufferAttribute(new Int8Array(E(S.n)),3,!0)),H.setAttribute("uv",new i.BufferAttribute(new Uint16Array(E(S.u)),2,!0)),H.setAttribute("gx",new i.BufferAttribute(new Uint8Array(E(S.x)),2,!0)),H.setIndex(new i.BufferAttribute(S.b===2?new Uint16Array(E(S.i)):new Uint32Array(E(S.i)),1)),H}let D=(S,H,P)=>S.map((z,Z)=>p(new i.Mesh(T(z),g(H[z.a===void 0?Z:z.a],P))));function A(S,H,{um:P=[0,0,0],achse:z=[0,1,0]}={}){let Z={um:{value:new i.Vector3(...P)},hin:{value:new i.Vector3},achse:{value:new i.Vector3(...z)},dreh:{value:new i.Vector2(1,0)}},ee=S.map((N,K)=>p(new i.Mesh(T(N),g(H[N.a===void 0?K:N.a],Z,{BEWEGT:1}))));return{m:ee,dreh(N){Z.dreh.value.set(Math.cos(N),Math.sin(N))},schieb(N,K,le){Z.hin.value.set(N,K,le)},set da(N){for(let K of ee)K.visible=N}}}function L(S,H,{fest:P,r:z=0,vorn:Z=!1}={}){let ee=S.length,N=new Float32Array(ee*12),K=new Float32Array(ee*8),le=new Float32Array(ee*8),ne=new Float32Array(ee*8),B=new Uint16Array(ee*6);S.forEach((te,ue)=>{let[,ce,xe,Y,fe,de,he,ge,De,lt,Me,He,d,Le,qe]=te,Ge=P?0:d;for(let $e=0;$e<4;$e++)N.set([ce,xe+Ge,Y],ue*12+$e*3),K.set([$e&1?de:fe,($e&2?he:ge)-Ge],ue*8+$e*2),le.set([$e&1?Me:De,$e&2?He:lt],ue*8+$e*2),ne.set([Le,qe],ue*8+$e*2);B.set([0,2,1,1,2,3].map($e=>$e+ue*4),ue*6)});let G=new i.BufferGeometry;return G.setAttribute("position",new i.BufferAttribute(N,3)),G.setAttribute("ecke",new i.BufferAttribute(K,2)),G.setAttribute("uv",new i.BufferAttribute(le,2)),G.setAttribute("lage",new i.BufferAttribute(ne,2)),G.setIndex(new i.BufferAttribute(B,1)),p(new i.Mesh(G,new i.ShaderMaterial({vertexShader:r,fragmentShader:a,defines:P?{FEST:1}:{},uniforms:{...u,..._,karte:{value:H},schub:{value:new i.Vector3},mass:{value:1},...P?{fest:{value:new i.Vector4(...P)}}:{}},side:i.DoubleSide,alphaToCoverage:!0,depthTest:!Z})),z)}let w=(S,H,P,{s:z=8.5,a:Z=.46,s2:ee=2.9,a2:N=.1,vor:K=.1,r:le=5,puls:ne=.55}={})=>p(new i.Mesh(new i.PlaneGeometry(H,H),new i.ShaderMaterial({uniforms:{...u,ort:{value:new i.Vector3(...S)},vor:{value:K},farbe:{value:new i.Vector3(...P)},st:{value:1}},transparent:!0,depthWrite:!1,...e.HELL,vertexShader:e.TVS,fragmentShader:`precision highp float; varying vec2 vQ; uniform float flack,st; uniform vec3 farbe; void main(){ float r=length(vQ); float a=exp(-r*${z.toFixed(2)})*${Z.toFixed(3)}+exp(-r*${ee.toFixed(2)})*${N.toFixed(3)}; a*=smoothstep(${(H/2).toFixed(2)},${(H/4).toFixed(2)},r); gl_FragColor=vec4(farbe*a*st*(1.+flack*${ne.toFixed(2)}),1.); }`})),le);function x(S,H=170,P=[1,.84,.6]){let z=new Float32Array(H*3),Z=new Float32Array(H);for(let N=0;N<H;N++){for(let K=0;K<3;K++)z[N*3+K]=S[K*2]+Math.random()*(S[K*2+1]-S[K*2]);Z[N]=Math.random()}let ee=new i.BufferGeometry;return ee.setAttribute("position",new i.BufferAttribute(z,3)),ee.setAttribute("s",new i.BufferAttribute(Z,1)),p(new i.Points(ee,new i.ShaderMaterial({uniforms:{...u,farbe:{value:new i.Vector3(...P)}},transparent:!0,depthWrite:!1,...e.HELL,vertexShader:"attribute float s; varying float vA; uniform float zeit,licht; uniform vec2 gross; uniform vec3 lampe; void main(){ vec3 p=position; p.x+=.12*sin(zeit*.11+s*40.); p.y+=.10*sin(zeit*.09+s*70.); p.z+=.12*cos(zeit*.10+s*55.); vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; vec2 q=gl_Position.xy/gl_Position.w; float d=-m.z; vA=(exp(-dot(p-lampe,p-lampe)*.9)*.55+licht*.30*smoothstep(.8,.1,length(q)))*smoothstep(.35,.9,d)*smoothstep(4.5,2.,d)*(.5+.5*sin(zeit*.6+s*90.)); gl_PointSize=clamp(gross.y*.0042*(.5+s)/d,1.,5.); }",fragmentShader:"precision mediump float; varying float vA; uniform vec3 farbe; void main(){ float a=smoothstep(.5,.1,length(gl_PointCoord-.5)); gl_FragColor=vec4(farbe*a*vA*.7,1.); }"})),6)}return{G:_,stoff:g,gitter:T,flaechen:D,beweglich:A,karten:L,lichtschein:w,staub:x,fertig:p,LICHT:t}}};var Rs=new URL(".",import.meta.url).href,Ht=(i,e,t)=>Math.min(t,Math.max(e,i)),In=i=>i*i*(3-2*i),ii=Math.PI/180;Mt.enabled=!1;var Nh={blending:ma,blendSrc:ga,blendDst:xa,blendEquation:mi},ag=i=>{let e=atob(i),t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=e.charCodeAt(n);return t.buffer},og="varying vec2 vQ; uniform vec3 ort; uniform float vor; void main(){ vQ=position.xy; vec4 m=viewMatrix*vec4(ort,1.); m.xy+=position.xy; m.z+=vor; gl_Position=projectionMatrix*m; }",Dh={Mesh:Mn,Points:Ws,Group:ui,BufferGeometry:Tn,BufferAttribute:En,PlaneGeometry:Gi,ShaderMaterial:Cn,Vector2:St,Vector3:ae,Vector4:Gt,DoubleSide:Rn,Matrix4:zt,Scene:xs,PerspectiveCamera:ln,OrthographicCamera:Ms,WebGLRenderTarget:fn,NearestFilter:Kt,LinearMipmapLinearFilter:Pn,RepeatWrapping:fs,Texture:sn},Bl={klemm:Ht,weich:In,R:ii,BASIS:Rs,HELL:Nh,roh:ag,TVS:og},zl={},lg=12e3;Bl.kulisse=Lh(Dh,Bl);var cg=i=>zl[i]||(zl[i]=(i==="zimmer"?Promise.resolve({default:Ih}):import(`${Rs}orte/${i}.js`)).then(e=>e.default(Dh,Bl)).catch(e=>{throw delete zl[i],e})),co={};function Qv(i,e,t){let n=`${i}|${e}`,s=co[n];if(s)return t&&(s.fort=t,t(s.hoch)),s.fertig;let r=co[n]={anteil:0,hoch:0,fort:t,klang:{}},a=async(c,l)=>{let f=await fetch(Rs+c);if(!f.ok)throw new Error(c+": "+f.status);return f[l]()},o=async(c,l,f,m=0)=>{let u=new AbortController,h=[],_=c.endsWith(".json")?"application/json":"image/webp",E=0,p,g=()=>{clearTimeout(p),p=setTimeout(()=>u.abort(),lg)};try{g();let D=await fetch(Rs+c,{signal:u.signal,cache:m?"reload":"default"});if(!D.ok||!D.body)throw new Error(c+": "+D.status);let A=D.body.getReader();for(;;){g();let{done:L,value:w}=await A.read();if(L)break;h.push(w);let x=Math.min(w.length,f-E);E+=x,r.anteil+=l*x/f,r.hoch=Math.max(r.hoch,r.anteil),r.fort&&r.fort(r.hoch)}}catch(D){if(r.anteil-=l*E/f,m>1||!u.signal.aborted)throw D;return o(c,l,f,m+1)}finally{clearTimeout(p)}let T=new Blob(h,{type:_});return _==="image/webp"?T:JSON.parse(await T.text())};return r.fertig=cg(i).then(c=>{let l=c.dateien(e),f=l.reduce((m,u)=>m+u[2],0);return Promise.all(l.map(([,m,u])=>o(m,100*u/f,u))).then(m=>{for(let h of c.klang.dateien)r.klang[h]=a(`${c.klang.ordner[h]||c.klang.ordner._}${h}.mp3`,"arrayBuffer").catch(()=>null);let u={O:c,klang:r.klang};return l.forEach(([h],_)=>{u[h]=m[_]}),u})}),r.fertig.catch(()=>{co[n]===r&&delete co[n]}),r.fertig}async function e_(i,e,t,n,s){let{O:r}=t,{ORTE:a,BX:o,TZ:c,AUGE:l,MOEBEL:f,GANG:m=[1.75,2.7]}=r,u=r.KOERPER.map(y=>[...y]),h=y=>i.querySelector(y),_=h("#h"),E=new AbortController,p={signal:E.signal},g=matchMedia("(prefers-reduced-motion:reduce)").matches,T=matchMedia("(pointer:fine)").matches,D=e.spuren.filter(y=>a[y.id]).map(y=>({...a[y.id],...y})),A=(e.extras||[]).filter(y=>a[y.id]).map(y=>({...a[y.id],...y,extra:!0})),L=[...D,...A];for(let y of r.EIGEN||[]){let I={...a[y.id],id:y.id,l:y.l[e.lang]||y.l.en,extra:!0,tat:!0,immer:!!y.immer,aus:!0};I.lab=I.l,A.push(I),L.push(I)}let w={},x=h("#c"),S=new ao({canvas:x,antialias:!0,powerPreference:"high-performance"});S.outputColorSpace=Bi,S.setClearColor(525574);let H=new xs,P=new ln(60,1,.05,40);P.rotation.order="YXZ";let z={zeit:{value:0},licht:{value:0},flack:{value:0},blitz:{value:0},gross:{value:new St(1,1)},handl:{value:new ae},lampe:{value:new ae(...r.LAMPE)},nacht:{value:0}},ee=Math.min(devicePixelRatio||1,2);function N(){let y=innerWidth,I=innerHeight;S.setPixelRatio(ee),S.setSize(y,I,!1),P.aspect=y/I,z.gross.value.set(y*ee,I*ee)}let K=()=>innerHeight>innerWidth?76:innerWidth>1e3?60:56;async function le(y){let I;try{I=await createImageBitmap(y,{imageOrientation:"none",premultiplyAlpha:"none"})}catch{I=new Image,I.src=URL.createObjectURL(y),await I.decode(),URL.revokeObjectURL(I.src)}let X=new sn(I);return X.flipY=!1,X.colorSpace=qn,X.generateMipmaps=!0,X.minFilter=Pn,X.anisotropy=Math.min(8,S.capabilities.getMaxAnisotropy()),X.onUpdate=()=>{I.close&&I.close()},X.needsUpdate=!0,ne.push(X),X}let ne=[],B={buf:{},quellen:[]},G=r.klang.schleifen;function te(){if(!n)return;let y=(I,X)=>{let J=n.createGain();return J.gain.value=X,J.connect(I),J};B.haupt=y(n.destination,1),B.atmo=y(B.haupt,0),B.griff=y(B.haupt,0),B.duck=y(B.atmo,1),B.zimmer=y(B.duck,0),B.nah=y(B.griff,1),B.pan=n.createStereoPanner?n.createStereoPanner():null,B.filter=n.createBiquadFilter(),B.filter.type="lowpass",B.filter.frequency.value=2600,B.pan?(B.filter.connect(B.pan),B.pan.connect(B.duck)):B.filter.connect(B.duck),B.fenster=y(B.filter,0);for(let I of r.klang.dateien)t.klang[I].then(X=>X&&n.decodeAudioData(X.slice(0))).then(X=>{X&&!d.zu&&(B.buf[I]=X,G[I]&&ue(I))}).catch(()=>{})}function ue(y){let[I,X,J]=G[y],V=Array.isArray(J),ie=n.createBufferSource(),me=V?xe(...J):J?B.fenster:B.zimmer;ie.buffer=B.buf[y],ie.loop=!0,ie.loopStart=.08,ie.loopEnd=.08+I;let Ie=n.createGain();Ie.gain.value=V?0:X,ie.connect(Ie),Ie.connect(me),ie.start(0,Math.random()*I),B.quellen.push(ie),V?Ie.gain.setTargetAtTime(X,n.currentTime,1.1):me.gain.setTargetAtTime(1,n.currentTime,1.1)}let ce=[];function xe(y,I,X=6e3){if(!n||!B.duck)return null;let J=n.createGain(),V=n.createBiquadFilter(),ie=n.createStereoPanner?n.createStereoPanner():null;return J.gain.value=.5,V.type="lowpass",V.frequency.value=X,J.connect(V),ie?(V.connect(ie),ie.connect(B.duck)):V.connect(B.duck),ce.push(J.ort={x:y,z:I,ein:J,p:ie}),J}function Y(y,I,X=1,J=0,V,ie=1,me=0){if(!B.buf[y]||!I||!B.an||I===B.nah&&!B.f)return;let Ie=n.createBufferSource();Ie.buffer=B.buf[y],Ie.playbackRate.value=ie;let Ce=n.createGain();Ce.gain.value=X,Ie.connect(Ce),Ce.connect(I),Ie.start(n.currentTime+me,J,V)}let fe=0,de=()=>{let y=fe=(fe+1+(Math.random()*3|0))%6;Y("schritte",B.nah,.9+Math.random()*.3,y*.5,.48,.92+Math.random()*.14),Math.random()<.14&&Y("diele",B.nah,.55,0,void 0,.85+Math.random()*.3,.08)};function he(){if(!B.nah||!B.an||!B.f)return;let y=n.currentTime;[[392,0],[587.3,.09]].forEach(([I,X])=>{let J=n.createOscillator(),V=n.createGain();J.type="sine",J.frequency.value=I,V.gain.setValueAtTime(0,y+X),V.gain.linearRampToValueAtTime(.05,y+X+.012),V.gain.exponentialRampToValueAtTime(1e-4,y+X+1.1),J.connect(V),V.connect(B.nah),J.start(y+X),J.stop(y+X+1.2)})}let ge=!1,De=0,lt="";function Me(y,I){if(!B.haupt)return;let X=!!e.redet(),J=n.currentTime;if(X!==ge&&(ge=X,B.duck.gain.cancelScheduledValues(J),B.duck.gain.setTargetAtTime(X?.26:1,J,X?.07:.7)),y-De<200)return;De=y;let V=I?{a:0,f:0}:e.ton(),ie=V.a+"|"+V.f;ie!==lt&&(lt=ie,B.an=!I,B.atmo.gain.setTargetAtTime(V.a||0,J,I?.12:.35),B.f=V.f||0,B.griff.gain.cancelScheduledValues(J),B.griff.gain.setValueAtTime(B.f,J))}document.addEventListener("visibilitychange",()=>{if(n)try{document.hidden?n.suspend():d.zu||n.resume()}catch{}},p);let tfEin=r.ZUGANG&&r.ZUGANG[e.ab]||r,He=tfEin.START,d={versatz:He.cy?1:0,modus:"auftakt",x:He.p[0],y:He.p[1],z:He.p[2],gier:Math.atan2(-He.r[0],-He.r[2]),nick:Math.asin(He.r[1]/Math.hypot(...He.r)),fov:40,vg:0,vn:0,da:new Set,spur:null,letzte:0,wippe:0,gedreht:0,lehr:e.neuling()?0:3,lief:!1,zu:!1,ruht:!1,stand:0,anfang:0,offenSeit:0,ende:!1,uebernommen:!1,seit:0,seitZiel:0,auf:0,aufZiel:0,such:0,eben:0},Le=y=>Math.atan2(Math.sin(y),Math.cos(y)),qe=(y,I,X,J)=>{let V=J[0]-y,ie=J[1]-I,me=J[2]-X;return[Math.atan2(-V,-me),Math.atan2(ie,Math.hypot(V,me))]},Ge=null;function $e(y,I,X){return Ge={t:0,d:g?Math.min(y,.35):y,tick:I,ende:X}}let Ve=.1,Xe=Math.round(o/Ve),tt=Math.round(c/Ve),wt=r.RAND,mt=new Uint8Array(Xe*tt),Dt=.27;for(let y=0;y<tt;y++)for(let I=0;I<Xe;I++){let X=(I+.5)*Ve,J=(y+.5)*Ve;mt[y*Xe+I]=X>wt[0]&&X<o-wt[1]&&J>wt[2]&&J<c-wt[3]&&!f.some(V=>{let ie=Math.max(V[0]-X,0,X-V[1]),me=Math.max(V[2]-J,0,J-V[3]);return Math.hypot(ie,me)<Dt})?1:0}let k=null;function pt(){if(k)return k;let y=k=new Float32Array(Xe*tt),I=Ve*Math.SQRT2,X=(J,V,ie,me)=>{let Ie=V<0||ie<0||V>=Xe||ie>=tt?0:y[ie*Xe+V];Ie+me<y[J]&&(y[J]=Ie+me)};for(let J=0;J<y.length;J++)y[J]=mt[J]?9:0;for(let J=0;J<tt;J++)for(let V=0;V<Xe;V++){let ie=J*Xe+V;y[ie]&&(X(ie,V-1,J,Ve),X(ie,V,J-1,Ve),X(ie,V-1,J-1,I),X(ie,V+1,J-1,I))}for(let J=tt-1;J>=0;J--)for(let V=Xe-1;V>=0;V--){let ie=J*Xe+V;y[ie]&&(X(ie,V+1,J,Ve),X(ie,V,J+1,Ve),X(ie,V+1,J+1,I),X(ie,V-1,J+1,I))}return y}function ct(y,tfW=0){for(let I=0;I<tt;I++)for(let X=0;X<Xe;X++){let J=(X+.5)*Ve,V=(I+.5)*Ve;Math.hypot(Math.max(y[0]-J,0,J-y[1]),Math.max(y[2]-V,0,V-y[3]))<Dt&&(mt[I*Xe+X]=tfW)}k=null}let st=(y,I)=>Ht(I/Ve|0,0,tt-1)*Xe+Ht(y/Ve|0,0,Xe-1);function Fe(y,I){if(mt[st(y,I)])return[y,I];let X=null,J=1e9;for(let V=0;V<tt;V++)for(let ie=0;ie<Xe;ie++)if(mt[V*Xe+ie]){let me=(ie+.5)*Ve,Ie=(V+.5)*Ve,Ce=(me-y)**2+(Ie-I)**2;Ce<J&&(J=Ce,X=[me,Ie])}return X}function Lt(y,I){let X=pt(),J=null,V=1e9;for(let ie=Math.max(0,(I-.4)/Ve|0);ie<tt&&ie*Ve<I+.4;ie++)for(let me=Math.max(0,(y-.4)/Ve|0);me<Xe&&me*Ve<y+.4;me++)if(mt[ie*Xe+me]){let Ie=(me+.5)*Ve,Ce=(ie+.5)*Ve,Qe=Math.hypot(Ie-y,Ce-I)+Math.max(0,.25-X[ie*Xe+me])*1.4;Qe<V&&(V=Qe,J=[Ie,Ce])}return J||Fe(y,I)}let rt=(y,I,X=0)=>{let J=Math.hypot(I[0]-y[0],I[1]-y[1]),V=Math.ceil(J/.05),ie=X>0?pt():null;for(let me=1;me<V;me++){let Ie=st(y[0]+(I[0]-y[0])*me/V,y[1]+(I[1]-y[1])*me/V);if(!mt[Ie]||ie&&ie[Ie]<X&&me/V*J>.5&&(1-me/V)*J>.5)return!1}return!0};function ot(y,I){if(y=Fe(...y),I=Fe(...I),rt(y,I,.16))return[y,I];let X=pt(),J=st(...y),V=st(...I),ie=new Float32Array(Xe*tt).fill(1e9),me=new Int32Array(Xe*tt).fill(-1),Ie=[J];ie[J]=0;let Ce=ft=>Math.hypot(ft%Xe-V%Xe,(ft/Xe|0)-(V/Xe|0));for(;Ie.length;){let ft=0;for(let Ot=1;Ot<Ie.length;Ot++)ie[Ie[Ot]]+Ce(Ie[Ot])<ie[Ie[ft]]+Ce(Ie[ft])&&(ft=Ot);let Ut=Ie.splice(ft,1)[0];if(Ut===V)break;let Rt=Ut%Xe,Pt=Ut/Xe|0;for(let Ot=-1;Ot<2;Ot++)for(let On=-1;On<2;On++){let Zn=Rt+On,Di=Pt+Ot;if(!On&&!Ot||Zn<0||Di<0||Zn>=Xe||Di>=tt)continue;let Jn=Di*Xe+Zn;if(!mt[Jn]||!mt[Pt*Xe+Zn]||!mt[Di*Xe+Rt])continue;let Is=ie[Ut]+Math.hypot(On,Ot)*(1+1.6*Math.max(0,.32-X[Jn])/.32);Is<ie[Jn]-1e-6&&(ie[Jn]>1e8&&Ie.push(Jn),ie[Jn]=Is,me[Jn]=Ut)}}if(ie[V]>1e8)return[y,y];let Qe=[I];for(let ft=me[V];ft>=0&&ft!==J;ft=me[ft])Qe.push([(ft%Xe+.5)*Ve,((ft/Xe|0)+.5)*Ve]);Qe.push(y),Qe.reverse();let Tt=[Qe[0]],Ft=ft=>Math.hypot(ft[0]-y[0],ft[1]-y[1])>.5&&Math.hypot(ft[0]-I[0],ft[1]-I[1])>.5,Ct=0;for(;Ct<Qe.length-1;){let ft=[],Ut=9,Rt;for(Rt=Ct;Rt<Qe.length;Rt++)Ft(Qe[Rt])&&(Ut=Math.min(Ut,X[st(...Qe[Rt])])),ft[Rt]=Ut;for(Rt=Qe.length-1;Rt>Ct+1&&!rt(Qe[Ct],Qe[Rt],Math.min(.2,ft[Rt]-.06));)Rt--;Tt.push(Qe[Rt]),Ct=Rt}return Tt}function v(y){let I=y.map(([X,J])=>new ae(X,0,J));return I.length<2||I[0].distanceTo(I[I.length-1])<.02&&I.length===2?null:I.length===2?new $s(I[0],I[1]):new Js(I,!1,"centripetal")}function b(y,I,X){let J=v(ot([d.x,d.z],y)),V=J?J.getLength():0,ie=V?Ht(V/m[0],.55,m[1]):.01,me=d.y,Ie=d.gier,Ce=d.nick,Qe=d.fov,Tt=0,Ft=0;d.modus="geht",d.uebernommen=!1;let Ct=I?I[0]:null,ft=J&&I&&V>3&&V>1.08*Math.hypot(y[0]-d.x,y[1]-d.z);$e(ie,Ut=>{let Rt=V?In(Ut):1;if(J){let Pt=J.getPointAt(Rt);d.x=Pt.x,d.z=Pt.z;let Ot=Math.floor(Rt*V/.62+.35);Ot>Tt&&(Tt=Ot,de()),d.wippe=Math.sin((Rt*V/.62+.35)*Math.PI*2)*.016*Math.sin(Ut*Math.PI)}if(d.y=me+(l-me)*In(Ht(Ut*1.6,0,1)),d.fov=Qe+(K()-Qe)*In(Ut),ft&&!d.uebernommen){let Pt=J.getTangentAt(Math.min(1,Rt+.7/V)),Ot=Math.atan2(-Pt.x,-Pt.z),On=In(Ht(1-(1-Rt)*V/1.6,0,1)),Zn=1-Math.exp(-(Ut-Ft)*ie*4),Di=In(Ht(Ut*5-4,0,1)),Jn=d.gier+Le(Ot+Le(Ct-Ot)*On-d.gier)*Zn,Is=d.nick+(I[1]*On-.06*(1-On)-d.nick)*Zn;Ft=Ut,d.gier=Jn+Le(Ct-Jn)*Di,d.nick=Is+(I[1]-Is)*Di}else if(Ct!==null&&!d.uebernommen){let Pt=In(Ht(Ut*1.25,0,1));d.gier=Ie+Le(Ct-Ie)*Pt,d.nick=Ce+(I[1]-Ce)*Pt}},()=>{d.wippe=0,d.modus="frei",X&&X()})}function se(y,I){if(d.modus!=="frei"&&d.modus!=="geht")return;e.tiefer&&e.tiefer(),re&&oe(""),d.such=0,d.spur=y,d.letzte=performance.now(),Ae(""),_.classList.add("unters"),h("#hand").classList.remove("an"),he(),d.lehr=Math.max(d.lehr,2);let X=qe(y.s[0],l,y.s[1],y.o),J=()=>{if(y.tat||w.statt&&w.statt(y)){d.spur=null,_.classList.remove("unters"),d.letzte=performance.now(),w.tat(y);return}let V=w.vor&&w.vor(y)||0;d.modus="neigt";let ie=[d.x,d.y,d.z,d.gier,d.nick,d.fov],me=innerHeight>innerWidth,Ie=me&&y.steil||y.p,[Ce,Qe]=qe(...Ie,me&&y.zh||y.z),Tt=y.nah||y.frei?0:me?-7*ii:0,Ft=me&&y.fh?y.fh:y.f*(me?1.22:.86);$e(V||.95,Ct=>{let ft=In(Ct);d.x=ie[0]+(Ie[0]-ie[0])*ft,d.y=ie[1]+(Ie[1]-ie[1])*ft,d.z=ie[2]+(Ie[2]-ie[2])*ft,d.gier=ie[3]+Le(Ce-ie[3])*ft,d.nick=ie[4]+(Qe+Tt-ie[4])*ft,d.fov=ie[5]+(Ft-ie[5])*ft,Ct>(V?.93:.65)&&!y.zeigt&&(y.zeigt=!0,Re(y))},()=>{d.modus="spur"})};I?J():b(y.s,X,J)}function Re(y){if(d.zu||d.spur!==y)return;let I=(y.extra?e.extra(y.id):e.untersuche(y.id))||{};if(et(),d.offenSeit=performance.now(),y.frei?ve(I.blatt):I.blatt&&I.blatt.x>innerWidth*.34&&innerHeight<541&&(d.seitZiel=(innerWidth-I.blatt.x)/2),y.nah&&I.bild){let X=h("#karte");h("#kbild").src=`${Rs}img/${y.nah}.webp`,h("#kneu").textContent=I.neu||"",h("#kneu").hidden=!I.neu,h("#kname").textContent=I.bild,ze(I.blatt),X.classList.remove("weg"),X.offsetWidth,X.classList.add("an")}}function ve(y){if(!y)return;let I=y.x>innerWidth*.34;d.seitZiel=I?(innerWidth-y.x)/2:0,d.aufZiel=I?0:(innerHeight-y.y)/2*.94}function ze(y){let I=innerWidth,X=innerHeight,J=h("#karte"),V=y&&y.x>I*.34,ie=V?y.x:I,me=I>999&&X>540?20:74,Ie=V||!y?X-16:y.y,Ce=Math.min((ie-28)*.92,Ie-me-24-58,X*.56,480);J.style.setProperty("--mb",Math.max(120,Ce|0)+"px"),J.style.setProperty("--mx",(ie/2|0)+"px"),J.style.setProperty("--my",((me+Ie)/2|0)+"px")}function Be(){let y=d.spur;if(!y||d.modus!=="spur")return;let I=h("#karte");I.classList.contains("an")&&(I.classList.add("weg"),I.classList.remove("an")),d.spur=null,d.seitZiel=d.aufZiel=0,y.zeigt=!1,_.classList.remove("unters"),d.letzte=performance.now(),et();let X=[d.x,d.y,d.z,d.gier,d.nick,d.fov],J=w.nach&&w.nach(y)||0,V=Fe(...J.s||y.s),ie=J.z?qe(V[0],l,V[1],J.z):[X[3],Math.max(X[4],-16*ii)],me=Le(ie[0]-X[3]),Ie=ie[1];d.modus="neigt",$e(J.dauer||.7,Ce=>{let Qe=In(Ce);d.x=X[0]+(V[0]-X[0])*Qe,d.y=X[1]+(l-X[1])*Qe,d.z=X[2]+(V[1]-X[2])*Qe,d.gier=X[3]+me*Qe,d.nick=X[4]+(Ie-X[4])*Qe,d.fov=X[5]+(K()-X[5])*Qe},()=>{d.modus="frei",pe(i.host),U()})}function U(){d.ende||d.da.size<D.length||w.fertig&&!w.fertig()||(d.ende=!0,Ae(""),h("#schluss").classList.add("an"),pe(h("#fertig")))}let q=!1;try{q=i.host.matches(":focus-visible")}catch{}addEventListener("keydown",()=>{q=!0},{...p,capture:!0}),addEventListener("pointerdown",()=>{q=!1},{...p,capture:!0});function pe(y){q&&setTimeout(()=>{if(!d.zu&&!e.blatt()&&(y===i.host||y.tabIndex===0))try{y.focus({preventScroll:!0})}catch{}},70)}let R=null,re=null;function oe(y,I,X){let J=h("#griff"),V=i.activeElement===J;re=null,J.classList.toggle("matt",!!(y&&X)),J.classList.remove("ruft"),y&&(J.textContent=y),R=y?I:null,J.classList.toggle("an",!!y),J.tabIndex=y?0:-1,_.classList.toggle("greift",!!y),y&&!X?pe(J):!y&&V&&pe(i.host)}h("#griff").onclick=()=>{d.letzte=performance.now(),R&&R()};let Te;function Ae(y,I){clearTimeout(Te);let X=h("#hinweis");y&&(X.textContent=y),X.classList.toggle("an",!!y),y&&I&&(Te=setTimeout(()=>X.classList.remove("an"),I))}let Ne="";function nt(){let y=w.ziel?w.ziel():d.da.size<D.length?s.ziel:"";if(y&&y===s.ziel&&s.offen){let X=Pe();X.length&&(d.da.size&&X.length<3||d.such>40&&X.length<4)&&(y=s.offen+X.map(J=>J.l).join(", "))}if(y===Ne)return;Ne=y;let I=h("#ziel");I.classList.remove("an"),y&&(I.lastChild.textContent=y,I.offsetWidth,I.classList.add("an"))}let Ye=null,Se=null;function et(){let y=new Set(e.da()),I=D.filter(V=>y.has(V.id)).length;(d.da.size!==I||!h("#punkte").firstChild)&&(h("#punkte").innerHTML=D.map((V,ie)=>`<i class="${ie<I?"da":""}"></i>`).join(""),h("#punkte").setAttribute("aria-label",s.stand(I,D.length))),d.da.size!==I&&(d.such=0),d.da=new Set(D.filter(V=>y.has(V.id)).map(V=>V.id));for(let V of D){let ie=d.da.has(V.id);V.el&&V.war!==ie&&(V.war=ie,V.el.classList.toggle("da",ie),V.el.setAttribute("aria-label",ie?s.fertigLab(V.l):s.unterLab(V.l)))}for(let V of A){let ie=V.tat?!!V.war:!!e.extraDa(V.id);V.el&&V.war!==ie&&(V.war=ie,V.el.classList.toggle("da",ie),V.el.setAttribute("aria-label",ie?s.fertigLab(V.l):V.lab||s.unterLab(V.l)))}w.fertig&&d.modus==="frei"&&U(),d.modus==="spur"&&d.spur&&e.blattOrt&&(d.spur.frei?ve(e.blattOrt()):d.spur.nah&&h("#karte").classList.contains("an")&&ze(e.blattOrt()));let X=e.uhr(),J=h("#uhr");if(J.children[0].textContent=X.t,J.children[1].textContent=X.r,J.className=X.k||"",Ye!==null&&X.n>Ye){let V=document.createElement("em");V.textContent=e.minus(X.n-Ye),J.append(V),setTimeout(()=>V.remove(),1900)}if(Ye=X.n,Se!==null&&X.p>Se){let V=document.createElement("em");V.textContent="+"+(X.p-Se),h("#stand").append(V),setTimeout(()=>V.remove(),1900)}Se=X.p}let ke=new Map,Ue=null,yt=0,Wt=-9e9,rn=()=>2*Math.tan(d.fov*ii/2)/innerHeight;function xi(y,I,X){let J=rn()*1;d.gier+=y*J/Math.max(.5,Math.cos(d.nick)),d.nick=Ht(d.nick+I*J,-1.12,.86),d.gedreht+=Math.abs(y*J),d.vg=.6*d.vg+.4*y*J/X,d.vn=.6*d.vn+.4*I*J/X,d.uebernommen=!0}let Ln=(y,I)=>{if(!(d.modus==="auftakt"||d.zu)){if((I||x).setPointerCapture(y.pointerId),ke.set(y.pointerId,{x:y.clientX,y:y.clientY,t:performance.now()}),d.vg=d.vn=0,d.letzte=performance.now(),Ge&&Ge.frei&&(Ge=null),ke.size===1)Ue={x:y.clientX,y:y.clientY,t:performance.now(),weit:0};else{Ue=null;let[X,J]=[...ke.values()];yt=Math.hypot(X.x-J.x,X.y-J.y)}x.classList.add("zieht"),w.fuehlt&&ke.size===1&&d.modus!=="frei"&&d.modus!=="geht"&&w.hand("runter",y.clientX,y.clientY,0,0,0)}},Yi=y=>{let I=ke.get(y.pointerId);if(!I)return;let X=performance.now(),J=y.clientX-I.x,V=y.clientY-I.y,ie=Math.max(.004,(X-I.t)/1e3);if(I.x=y.clientX,I.y=y.clientY,I.t=X,d.letzte=X,ke.size===2){let[me,Ie]=[...ke.values()],Ce=Math.hypot(me.x-Ie.x,me.y-Ie.y);yt&&d.modus==="frei"&&(d.fov=Ht(d.fov*yt/Ce,30,K()+4)),yt=Ce;return}if(!(Ue&&(Ue.weit=Math.max(Ue.weit,Math.hypot(y.clientX-Ue.x,y.clientY-Ue.y)),Ue.weit<8)))if(d.modus==="frei"||d.modus==="geht")xi(J,V,ie);else{if(w&&w.hand&&w.hand("zug",y.clientX,y.clientY,J,V,ie))return;d.modus==="spur"&&(d.spurzug=(d.spurzug||0)+Math.abs(J)+Math.abs(V),d.gier+=J*rn()*.5,d.nick+=V*rn()*.5)}},Nn=(y,I)=>{let X=ke.get(y.pointerId);if(ke.delete(y.pointerId),ke.size||x.classList.remove("zieht"),!X)return;performance.now()-X.t>90&&(d.vg=d.vn=0),Ue&&Ue.weit<11&&performance.now()-Ue.t<600&&y.type==="pointerup"&&!y.button&&!I&&M(y.clientX,y.clientY);let J=Ue?Ue.weit:99;return Ue=null,J>11&&(Wt=performance.now()),J};x.addEventListener("pointerdown",y=>Ln(y)),x.addEventListener("pointermove",Yi),x.addEventListener("pointerup",y=>Nn(y)),x.addEventListener("pointercancel",y=>Nn(y)),x.addEventListener("wheel",y=>{y.preventDefault(),d.modus==="frei"&&(d.fov=Ht(d.fov*Math.exp(y.deltaY*8e-4),30,K()+4))},{passive:!1});for(let y of[i,document]){let I=null,X=null,J=(ie,me,Ie)=>Math.hypot(ie.x-me.clientX,ie.y-me.clientY)<Ie,V={...p,capture:!0};y.addEventListener("pointerdown",ie=>{let me=performance.now(),Ie=me-Wt<2500&&ie.pointerType==="touch"&&ie.isPrimary&&ie.target.closest&&ie.target.closest("button,a");I=Ie?{b:Ie,x:ie.clientX,y:ie.clientY,t:me}:null},V),y.addEventListener("pointercancel",()=>{I=null},V),y.addEventListener("pointerup",ie=>{let me=I;if(!me||!J(me,ie,11)||performance.now()-me.t>500){I=null;return}setTimeout(()=>{I!==me||d.zu||(I=null,!(!me.b.isConnected||me.b.disabled)&&(X={x:me.x,y:me.y,t:performance.now()},me.b.click()))},90)},V),y.addEventListener("click",ie=>{if(ie.isTrusted){if(X&&performance.now()-X.t<700&&J(X,ie,14)){X=null,ie.stopImmediatePropagation(),ie.preventDefault();return}I=null}},V)}i.host&&(i.host.tabIndex=0);let Ni=new er;function pn(y,I,X){let J=0,V=1e9;for(let ie=0;ie<3;ie++){let me=1/I.getComponent(ie),Ie=(X[ie]-y.getComponent(ie))*me,Ce=(X[ie+3]-y.getComponent(ie))*me;Ie>Ce&&([Ie,Ce]=[Ce,Ie]),J=Math.max(J,Ie),V=Math.min(V,Ce)}return J<=V?J:1e9}let si=(y,I)=>{let X=1e9,J=null;for(let V=0;V<6;V++){let ie=Math.abs(I.getComponent(V%3)-y[V]);ie<X&&(X=ie,J=new ae().setComponent(V%3,V<3?-1:1))}return J};function Zi(y,I){let X=1e9,J=null;for(let[V,ie]of[[0,o],[2,c]]){let me=I.getComponent(V),Ie=((me>0?ie:0)-y.getComponent(V))/me;Math.abs(me)>1e-4&&Ie<X&&(X=Ie,J=new ae().setComponent(V,me>0?-1:1))}return[I.clone().multiplyScalar(X).add(y),J]}let tn=new ae,Yt=new ae;function vi(y,I,X,J,V){tn.set(y,l,I),Yt.copy(J).multiplyScalar(.05).add(X).sub(tn);let ie=Yt.length();return Yt.divideScalar(ie),!u.some(me=>me!==V&&pn(tn,Yt,me)<ie-.04)}function Ji(y,I,X){let J=innerHeight>innerWidth?1.3:1.1,V=Math.abs(I.y)>.5,ie=pt(),me=(Qe,Tt)=>{let Ft=Qe-y.x,Ct=Tt-y.z,ft=Math.hypot(Ft,Ct);return[ft,V?1:(Ft*I.x+Ct*I.z)/(ft||1)]};{let[Qe,Tt]=me(d.x,d.z);if(Qe>.4&&Qe<J+.3&&Tt>.5&&vi(d.x,d.z,y,I,X))return[d.x,d.z]}let Ie=null,Ce=1e9;for(let Qe=Math.max(0,(y.z-2.4)/Ve|0);Qe<tt&&Qe*Ve<y.z+2.4;Qe++)for(let Tt=Math.max(0,(y.x-2.4)/Ve|0);Tt<Xe&&Tt*Ve<y.x+2.4;Tt++){let Ft=Qe*Xe+Tt;if(!mt[Ft])continue;let Ct=(Tt+.5)*Ve,ft=(Qe+.5)*Ve,[Ut,Rt]=me(Ct,ft);if(Ut>2.4||Ut<.3||Rt<.35)continue;let Pt=Math.abs(Ut-J)*(Ut<J?3:2.2)+(1-Rt)*1.8+Math.max(0,.3-ie[Ft])+Math.hypot(Ct-d.x,ft-d.z)*(V?.45:.08);Pt<Ce&&vi(Ct,ft,y,I,X)&&(Ce=Pt,Ie=[Ct,ft])}return Ie}let Dn=()=>d.modus==="frei"&&d.fov<K()*.82;function F(y,I,X){let J=d.gier,V=d.nick,ie=d.fov,me=Le(y-J);d.vg=d.vn=0,$e(.65,Ie=>{let Ce=In(Ie);d.gier=J+me*Ce,d.nick=V+(I-V)*Ce,d.fov=ie+(X-ie)*Ce},()=>{d.letzte=performance.now()}),Ge.frei=!0}let C=y=>{let[I,X]=qe(d.x,d.y,d.z,[y.x,y.y,y.z]),J=Math.hypot(y.x-d.x,y.y-d.y,y.z-d.z);F(I,Ht(X,-1.12,.7),Ht(2*Math.atan((innerHeight>innerWidth?.46:.28)/J)/ii,30,K()*.7))},W=()=>F(d.gier,Ht(d.nick,-.5,.3),K()),Ee={de:["Noch einmal tippen: näher heran.","Noch einmal klicken: näher heran."],en:["Tap again to look closer.","Click again to look closer."],fr:["Touche encore une fois pour voir de plus près.","Clique encore une fois pour voir de plus près."],it:["Tocca di nuovo per guardare da vicino.","Clicca di nuovo per guardare da vicino."],es:["Toca otra vez para verlo de cerca.","Haz clic otra vez para verlo de cerca."]},be=0;function Ke(y,I,X,J,V){if(y.y=Ht(y.y,.05,2.5),Dn())return Math.hypot(J-innerWidth/2,V-innerHeight/2)<Math.min(innerWidth,innerHeight)*.2?W():C(y);let ie=Ji(y,I,X)||Lt(y.x,y.z);if(je.position.copy(I).multiplyScalar(.015).add(y),je.quaternion.setFromUnitVectors(Yt.set(0,0,1),I),O=1,d.lehr=Math.max(d.lehr,2),Ae(""),Math.hypot(ie[0]-d.x,ie[1]-d.z)<.3)return be=9,C(y);let[me,Ie]=qe(ie[0],l,ie[1],[y.x,y.y,y.z]);d.lief=!0,b(ie,[me,Ht(Ie,-.95,.45)],()=>{be++<2&&!d.zu&&Ae((Ee[e.lang]||Ee.en)[T?1:0],3400)})}let je=new Mn(new Ks(.15,.175,48),new _s({color:16767129,transparent:!0,depthWrite:!1,...Nh}));je.visible=!1,je.rotation.x=-Math.PI/2,je.position.y=.012,je.renderOrder=2,H.add(je);function M(y,I){if(d.modus!=="frei"&&d.modus!=="geht"&&w&&w.hand&&w.hand("tipp",y,I,0,0,0))return;if(d.modus==="spur"){e.blatt()&&e.blattZu();return}if(d.modus!=="frei"&&d.modus!=="geht")return;let X=null,J=46;for(let Pt of L)if(Pt.sicht){let Ot=Math.hypot(Pt.sx-y,Pt.sy-I);Ot<J&&(J=Ot,X=Pt)}if(X)return se(X);if(w.tipp&&w.tipp(y,I))return;Ni.setFromCamera(new St(y/innerWidth*2-1,1-I/innerHeight*2),P);let{origin:V,direction:ie}=Ni.ray,me=ie.y<-.02?-V.y/ie.y:1e9,Ie=1e9,Ce=null;for(let Pt of u){let Ot=pn(V,ie,Pt);Ot<Ie&&(Ie=Ot,Ce=Pt)}let Qe=new ae,Tt=me<1e8&&(Qe.copy(ie).multiplyScalar(me).add(V),Qe.x>0&&Qe.x<o&&Qe.z>0&&Qe.z<c),Ft=Ce&&Ie<Math.min(me,20),Ct=Ft&&ie.clone().multiplyScalar(Ie).add(V),ft=Ft&&Ce[6]&&L.find(Pt=>Pt.id===Ce[6]&&!Pt.aus);if(ft&&Ct.distanceTo(ft.v)<1.3)return se(ft);if(Ft)return Ke(Ct,si(Ce,Ct),Ce,y,I);if(!Tt){let[Pt,Ot]=Zi(V,ie);return Ke(Pt,Ot,null,y,I)}let Ut=L.find(Pt=>Pt.boden&&Math.hypot(Qe.x-Pt.o[0],Qe.z-Pt.o[2])<Pt.boden);if(Ut)return se(Ut);let Rt=Lt(Qe.x,Qe.z);Math.hypot(Rt[0]-d.x,Rt[1]-d.z)<.25||(je.position.set(Rt[0],.012,Rt[1]),je.rotation.set(-Math.PI/2,0,0),O=1,d.lief=!0,d.lehr=Math.max(d.lehr,2),Ae(""),b(Rt,null))}let O=0,Q=new Set,j=["w","a","s","d","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"];addEventListener("keydown",y=>{if(!(d.zu||d.ruht||At()||y.altKey||y.ctrlKey||y.metaKey)){if(y.key==="Escape"){!_e()&&d.modus==="frei"&&e.raus();return}j.includes(y.key)&&!e.blatt()&&!e.hilfe.auf()&&(Q.add(y.key),d.letzte=performance.now(),d.modus==="frei"&&y.preventDefault())}},{...p,capture:!0}),addEventListener("keyup",y=>Q.delete(y.key),p),addEventListener("blur",()=>Q.clear(),p);let $={v:0,seit:0};if(T)for(let[y,I]of[["#dl",1],["#dr",-1]]){let X=h(y),J=()=>{$.v&&performance.now()-$.seit>280&&(d.vg*=.45),$.v=0};X.addEventListener("pointerdown",V=>{V.button||(X.setPointerCapture(V.pointerId),$.v=I,$.seit=d.letzte=performance.now())}),X.addEventListener("pointerup",J),X.addEventListener("pointercancel",J),X.addEventListener("lostpointercapture",J),X.addEventListener("click",()=>{if(!(d.modus!=="frei"&&d.modus!=="geht")){if(d.letzte=performance.now(),$.seit&&d.letzte-$.seit>280){$.seit=0;return}$.seit=0,d.vg=I*3.5,d.uebernommen=!0}})}let Oe=()=>!!(d.drin&&w&&w.nah&&w.nah());function _e(){if(d.zu||!d.drin)return!1;if(e.hilfe.auf())return e.hilfe.zu(),!0;if(e.blatt())return e.blattZu(),!0;let y=performance.now();return y-d.eben<900?!0:Oe()&&w.abbruch?(d.eben=y,w.abbruch(),!0):Dn()&&!(Ge&&Ge.frei)?(d.eben=y,W(),!0):d.modus==="geht"&&d.spur?(d.eben=y,Ge=null,d.wippe=0,d.spur=null,d.modus="frei",_.classList.remove("unters"),!0):d.modus==="neigt"||d.modus==="spur"}let ye=[0,8,20,45],Pe=()=>D.filter(y=>!d.da.has(y.id)&&!y.aus),we=()=>Pe().reduce((y,I)=>{let X=Math.hypot(I.s[0]-d.x,I.s[1]-d.z);return!y||X<y[1]?[I,X]:y},null);function Ze(y){d.modus!=="frei"&&d.modus!=="geht"||(re&&oe(""),d.letzte=performance.now(),d.lehr=Math.max(d.lehr,2),Ae(""),b(y.s,qe(y.s[0],l,y.s[1],y.o),()=>{d.letzte=performance.now()}))}function at(y){let I=Oe()||!!d.drin&&Dn(),X=_.classList;I!==X.contains("stufe")&&(X.toggle("stufe",I),h("#raus").setAttribute("aria-label",I&&s.zurueck||s.raus));let J=Pe(),V=!d.drin||w.stumm&&w.stumm()||w.ruf||e.hilfe.auf()||!J.length;!V&&d.modus==="frei"&&!e.blatt()&&(d.such+=y);let ie=!V&&d.such>9;ie!==X.contains("sucht")&&X.toggle("sucht",ie),X.toggle("offen",!V);let me=!V&&s.hin&&d.modus==="frei"&&!Ge&&d.such>ye[Math.min(3,J.length)]&&(re||!R)?we()[0]:null,Ie=me&&me.sicht&&me.tief<3&&Math.abs(me.sx-innerWidth/2)<innerWidth*.42;me&&!Ie?re!==me&&(oe(s.hin(me.l),()=>Ze(me),!0),re=me):re&&oe("")}h("#stand").addEventListener("click",()=>{let y=d.drin&&!(w.stumm&&w.stumm())&&!e.blatt()&&we();y&&Ze(y[0])});let We=0;function gt(y){if(d.modus!=="frei"||!Q.size)return;let I=(Q.has("w")||Q.has("ArrowUp")?1:0)-(Q.has("s")||Q.has("ArrowDown")?1:0),X=(Q.has("d")?1:0)-(Q.has("a")?1:0),J=(Q.has("ArrowLeft")?1:0)-(Q.has("ArrowRight")?1:0);if(d.gier+=J*y*1.7,d.gedreht+=Math.abs(J*y*1.7),!I&&!X)return;d.lief=!0;let V=Math.sin(d.gier),ie=Math.cos(d.gier),me=Math.hypot(I,X),Ie=(r.GANG?m[0]*.92:1.6)*y/me,Ce=(-V*I+ie*X)*Ie,Qe=(-ie*I-V*X)*Ie;mt[st(d.x+Ce,d.z)]&&(d.x+=Ce),mt[st(d.x,d.z+Qe)]&&(d.z+=Qe),We+=Math.hypot(Ce,Qe),We>.62&&(We=0,de())}function amFinger(y,I,X){let J=y,V=Math.hypot(y.sx-I,y.sy-X);for(let Ie of L)if(Ie.sicht){let Ce=Math.hypot(Ie.sx-I,Ie.sy-X);Ce<V&&(V=Ce,J=Ie)}let ie=L.find(Ie=>Ie.sicht&&Ie.el.classList.contains("nah")),me=ie&&ie.el.lastChild.getBoundingClientRect(),erledigt=Ie=>Ie.extra?Ie.war:d.da.has(Ie.id);return me&&I>me.left&&I<me.right&&X>me.top&&X<me.bottom&&(!erledigt(ie)||erledigt(J))?ie:J}for(let y of L)tfLeuchte(y);function tfLeuchte(y){let I=document.createElement("button");I.className=y.extra?"sp":"sp stelle",I.append(document.createElement("i"),document.createElement("b")),I.lastChild.textContent=y.l;let X=document.createElement("small");X.textContent=y.extra?y.tun||"":typeof e.kosten=="function"?e.kosten(y.id):e.kosten,I.lastChild.append(X),y.el=I,y.v=new ae(...y.o),I.addEventListener("click",V=>{let ie=finger;finger=null,se(ie&&(V.detail||!V.isTrusted)?amFinger(y,...ie):y)});let J=!1,finger=null;I.addEventListener("pointerdown",V=>{J=!1,finger=[V.clientX,V.clientY],Ln(V,I)}),I.addEventListener("pointermove",Yi),I.addEventListener("pointerup",V=>{J=Nn(V,I)>11}),I.addEventListener("pointercancel",V=>Nn(V,I)),I.addEventListener("click",V=>{J&&(V.stopImmediatePropagation(),J=!1,finger=null)},!0),h("#leuchten").append(I)}function tfDazu(tfL){for(const tfS of tfL){if(!r.ORTE[tfS.id]||D.some(tfP=>tfP.id===tfS.id))continue;const tfP={...r.ORTE[tfS.id],...tfS};D.push(tfP),L.push(tfP),tfLeuchte(tfP)}h("#punkte").innerHTML="",d.ende=!1,h("#schluss").classList.remove("an"),et()}let Bt=new ae,vt=new ae;function xt(y,I){for(let X of r.DECKUNG||[]){if(y.durch&&y.durch.includes(X.id))continue;let J=y.v.x-I.x,V=y.v.z-I.z,ie=Math.hypot(J,V),me=J/ie,Ie=V/ie,Ce=(X.x-I.x)*me+(X.z-I.z)*Ie;if(Ce<.25||Ce>ie-.12)continue;let Qe=I.y+(y.v.y-I.y)*Ce/ie,Tt=(X.x-I.x)*Ie-(X.z-I.z)*me,Ft=X.u;if(Qe>Ft[0][0]||Qe<Ft[Ft.length-1][0])continue;let Ct=1;for(;Ct<Ft.length-1&&Ft[Ct][0]>Qe;)Ct++;let[ft,Ut,Rt]=Ft[Ct-1],[Pt,Ot,On]=Ft[Ct],Zn=(ft-Qe)/(ft-Pt);if(Tt>Ut+(Ot-Ut)*Zn+.03&&Tt<Rt+(On-Rt)*Zn-.03)return!0}return!1}function Xt(y){if(y.immer)return!1;let I=P.position;if(xt(y,I))return!0;let X=vt.copy(y.v).sub(I),J=X.length();X.divideScalar(J);for(let V of u)if(!(y.boden||V[6]===y.id||y.durch&&y.durch.includes(V[6]))&&pn(I,X,V)<J-.12)return!0;return!1}function it(){let y=d.modus==="frei"||d.modus==="geht",I=null,X=150,J=innerWidth,V=innerHeight;for(let Ce of L){Bt.copy(Ce.v).project(P),vt.copy(Ce.v).applyMatrix4(P.matrixWorldInverse);let Qe=Ce.extra?Ce.war:d.da.has(Ce.id);Ce.sx=(Bt.x+1)/2*J,Ce.sy=(1-Bt.y)/2*V,Ce.tief=-vt.z,Ce.sicht=y&&!Ce.aus&&vt.z<-.3&&Ce.sx>-20&&Ce.sx<J+20&&Ce.sy>-20&&Ce.sy<V+20&&!Xt(Ce);let Tt=Ce.sicht?1:0;Ce.hell=(Ce.hell||0)+(Tt-(Ce.hell||0))*.16;let Ft=Ht(2.4/Math.max(Ce.tief,.8),.62,1.15);if(Ce.el.style.opacity=(Ce.hell*(Qe?.55:1)).toFixed(3),Ce.el.classList.toggle("an",Ce.sicht),Ce.el.tabIndex=Ce.sicht?0:-1,Ce.el.style.transform=`translate(${Ce.sx.toFixed(1)}px,${Ce.sy.toFixed(1)}px) scale(${Ft.toFixed(3)})`,Ce.el.style.setProperty("--m",(1/Ft).toFixed(3)),Ce.sicht&&!(Ce.tief>r.SCHILD)){let Ct=Math.hypot(Ce.sx-J/2,Ce.sy-V/2);Ct<X&&(X=Ct,I=Ce)}}for(let Ce of L)Ce.el.classList.toggle("nah",Ce===I);let ie=h("#pfeil"),me=performance.now()-d.letzte,Ie=null;if(w.ruf&&d.modus==="frei")!Ge&&!jt(w.ruf.o,.7)&&(Ie=w.ruf,ie.className=Le(qe(d.x,d.y,d.z,Ie.o)[0]-d.gier)>0?"l an":"r an",ie.ziel=Ie);else if(d.modus==="frei"&&!(w.stumm&&w.stumm())&&d.da.size<D.length&&!D.some(Ce=>Ce.sicht&&!d.da.has(Ce.id)&&Ce.sx>30&&Ce.sx<J-30&&(d.such<9||Ce.tief<6))&&(me>2200||d.such>9)){let Ce=9;for(let Qe of D)if(!d.da.has(Qe.id)&&!Qe.aus&&!(re&&Qe!==re)&&!(d.such>9&&Qe.sicht&&jt(Qe.o,.9))){let Tt=Le(qe(d.x,d.y,d.z,Qe.o)[0]-d.gier);Math.abs(Tt)<Math.abs(Ce)&&(Ce=Tt,Ie=Qe)}Ie&&(ie.className=Ce>0?"l an":"r an",ie.ziel=Ie)}Ie||ie.classList.remove("an"),T&&(h("#dl").classList.toggle("weg",!!Ie&&ie.className[0]==="l"),h("#dr").classList.toggle("weg",!!Ie&&ie.className[0]==="r"))}h("#pfeil").onclick=()=>{let y=h("#pfeil").ziel;!y||d.modus!=="frei"||(y.v&&y.s&&Xt(y)?b(y.s,qe(y.s[0],l,y.s[1],y.o),()=>{d.letzte=performance.now()}):Et(y))};let jt=(y,I)=>Math.abs(Le(qe(d.x,d.y,d.z,y)[0]-d.gier))<Math.atan(Math.tan(d.fov*ii/2)*innerWidth/innerHeight)*I;function Et(y){let[I,X]=qe(d.x,d.y,d.z,y.o),J=d.gier,V=d.nick,ie=Le(I-J);d.vg=d.vn=0,$e(Ht(Math.abs(ie)*.7,.5,1.4),me=>{let Ie=In(me);d.gier=J+ie*Ie,d.nick=V+(X-V)*Ie},()=>{d.letzte=performance.now()})}let Un=0,Zt=0,Yn=0,Fn=0,ri=0,At=()=>!!(e.deckt&&e.deckt());function qt(y){if(d.zu)return;let I=(y-Un)/1e3,X=Math.min(.05,I||.016),J=Math.min(.2,I>0?I:X);if(Un=y,d.modus==="auftakt")return;if(d.ruht=!!e.ruht(),Me(y,d.ruht),d.ruht||At()){Q.clear();return}d.modus==="spur"&&y-d.offenSeit>350&&!e.blatt()&&Be(),y-d.stand>400&&(d.stand=y,et());let V=(y-Zt)/1e3;if(z.zeit.value=V,Ge){let me=Ge;me.t=Math.min(1,me.t+Math.min(.2,I>0?I:X)/me.d),me.tick(me.t),me.t>=1&&Ge===me&&(Ge=null,me.ende&&me.ende())}if(e.blatt()||gt(J),!ke.size&&(d.modus==="frei"||d.modus==="geht")){$.v&&y-$.seit>280&&(d.vg+=($.v*2.1-d.vg)*Math.min(1,J*7),d.uebernommen=!0);let me=Math.exp(-J*5.2),Ie=(1-me)/5.2;d.gier+=d.vg*Ie,d.gedreht+=Math.abs(d.vg*Ie),d.nick=Ht(d.nick+d.vn*Ie,-1.12,.86),d.vg*=me,d.vn*=me,Math.abs(d.vg)>.02&&(d.letzte=y)}if(d.modus==="frei"&&d.fov>K()+.1&&(d.fov+=(K()-d.fov)*.1),P.position.set(d.x,d.y+d.wippe,d.z),P.rotation.set(d.nick,d.gier,0),P.fov=d.fov,d.seit||d.seitZiel||d.auf||d.aufZiel){let me=Math.min(1,X*5);d.seit+=(d.seitZiel-d.seit)*me,d.auf+=(d.aufZiel-d.auf)*me,!d.seitZiel&&!d.aufZiel&&d.seit<.5&&d.auf<.5?(d.seit=d.auf=0,P.clearViewOffset()):P.setViewOffset(innerWidth,innerHeight,d.seit,d.auf,innerWidth,innerHeight)}P.updateProjectionMatrix(),d.versatz&&(P.projectionMatrix.elements[9]-=d.versatz*(562.5-He.cy)/Math.min(562.5,1e3/P.aspect),P.projectionMatrixInverse.copy(P.projectionMatrix).invert()),P.updateMatrixWorld(),z.handl.value.set(.16,-.2,.02).applyMatrix4(P.matrixWorld);let ie=.5*Math.sin(V*2.1)*Math.sin(V*5.3+1)+.3*Math.sin(V*11.7)*Math.sin(V*3.1)+.25*Math.sin(V*.7);if(z.flack.value+=(ie-z.flack.value)*.25,w.tick(V,J),O>0?(O=Math.max(0,O-X*.9),je.visible=!0,je.material.color.setHex(16767129).multiplyScalar(O*.8),je.scale.setScalar(1.35-O*.35)):je.visible=!1,B.pan){let me=r.klang.ort[0]-d.x,Ie=r.klang.ort[1]-d.z,Ce=Le(Math.atan2(-me,-Ie)-d.gier),Qe=Math.hypot(me,Ie),Tt=n.currentTime;B.pan.pan.setTargetAtTime(Ht(-Math.sin(Ce)*.72,-.8,.8),Tt,.08),B.fenster.gain.setTargetAtTime(Ht(1.3/(.8+Qe*.25),.5,1.25),Tt,.15),B.filter.frequency.setTargetAtTime(1500+2600/(1+Qe*.5)+500*Math.cos(Ce),Tt,.15)}for(let me of ce){let Ie=me.x-d.x,Ce=me.z-d.z,Qe=Math.hypot(Ie,Ce),Tt=n.currentTime;me.p&&me.p.pan.setTargetAtTime(Ht(-Math.sin(Le(Math.atan2(-Ie,-Ce)-d.gier))*.8*Math.min(1,Qe/.9),-.8,.8),Tt,.08),me.ein.gain.setTargetAtTime(Ht(1.7/(.7+Qe*.6),.35,1.5),Tt,.15)}if(d.spur){let me=h("#karte").style;me.setProperty("--ky",`${(Math.sin(V*.7)*3.2).toFixed(2)}deg`),me.setProperty("--kx",`${(Math.cos(V*.55)*2.2).toFixed(2)}deg`)}it(),mn(),at(J),d.drin&&nt(),S.render(H,P),I<.5&&(Yn=Yn*.95+I*.05,++Fn>80&&(Fn=0,Yn>.027&&ee>1?(ee=Math.max(1,ee-.25),N(),S.render(H,P)):Yn>.07&&++ri===3&&h("#ruckel").classList.add("an")))}function mn(){if(d.lehr>2||w.stumm&&w.stumm())return;let y=h("#hand"),I=performance.now()-d.letzte>3500;if(d.modus!=="frei"){y.classList.remove("an");return}if(d.da.size>d.anfang){d.lehr=3,y.classList.remove("an"),e.gelernt(),!d.lief&&d.da.size<D.length&&Ae(T?s.klickBoden:s.tippBoden,5200);return}d.gedreht>.18&&d.lehr<2&&(d.lehr=2,y.classList.remove("an"),Ae("")),I&&d.lehr===0?(d.lehr=1,d.gedreht=0,Ae(T?s.ziehen:s.wischen),y.classList.add("an")):I&&d.lehr===2&&!h("#hinweis").classList.contains("an")&&Ae(T?s.klickLeuchten:s.tippLeuchten)}function kt(){let y=innerWidth/innerHeight;return y<2e3/1125?2*Math.atan(562.5/He.f)/ii:2*Math.atan(1e3/y/He.f)/ii}function Jt(){w.rein&&w.rein(),h("#auftakt").classList.add("durch"),d.fov=kt(),Zt=Un=performance.now(),d.modus="einstieg",qt(Zt),requestAnimationFrame(()=>requestAnimationFrame(()=>h("#auftakt").classList.add("auf")));let y=[d.x,d.y,d.z,d.gier,d.nick,d.fov],I=tfEin.EINTRITT.p,X=0;setTimeout(()=>d.zu||$e(3.1,J=>{let V=In(J),ie=K();d.x=y[0]+(I[0]-y[0])*V,d.y=y[1]+(I[1]-y[1])*V,d.z=y[2]+(I[2]-y[2])*V,d.nick=y[4]+(tfEin.EINTRITT.nick*ii-y[4])*V,d.gier=y[3]+tfEin.EINTRITT.dreh*ii*V,d.fov=y[5]+(ie-y[5])*V,He.cy&&(d.versatz=1-V);let me=Ht((J-.25)/.75,0,1);z.licht.value=me,z.nacht.value=me;let Ie=J>.35?J>.72?2:1:0;Ie>X&&(X=Ie,de())},()=>{d.modus="frei",d.letzte=performance.now(),_.classList.add("frei"),d.drin=!0,h("#auftakt").hidden=!0,U()}),g?0:900)}addEventListener("resize",()=>{N(),d.modus==="frei"&&(d.fov=K())},p),x.addEventListener("webglcontextlost",y=>{y.preventDefault(),d.zu||e.verloren()});let gn=()=>{d.zu||(d.zu=!0,E.abort(),S.setAnimationLoop(null),clearTimeout(Te),B.haupt&&B.haupt.gain.setTargetAtTime(0,n.currentTime,.09))},$i=()=>{for(let y of B.quellen)try{y.stop()}catch{}B.haupt&&B.haupt.disconnect(),H.traverse(y=>{y.geometry&&y.geometry.dispose(),y.material&&y.material.dispose()});for(let y of ne)y.dispose();S.dispose(),S.forceContextLoss()},Ps=()=>e.zu()?(gn(),$i(),!0):!1;try{if(N(),te(),et(),d.anfang=d.da.size,w=await r.baue({d:t,o:e,t:s,ac:n,szene:H,kam:P,ren:S,U:z,K:B,st:d,KOERPER:u,SPUREN:D,EXTRA:A,ruhig:g,fein:T,textur:le,einmal:Y,schritt:de,sperre:ct,dazu:tfDazu,fahre:$e,geh:b,hinweis:Ae,griff:oe,untersuche:se,taste:Q,dreheZu:Et,imBlick:jt,klangort:xe,zu:Ps,$:h,get redet(){return ge}}),!w||Ps())return null;S.compileAsync?await S.compileAsync(H,P):S.compile(H,P);for(let I of ne){if(Ps())return null;S.initTexture(I),await new Promise(X=>setTimeout(X,0))}if(Ps())return null;for(let I of D)I.nah&&(new Image().src=`${Rs}img/${I.nah}.webp`);let y=setInterval(()=>{d.zu||Me(performance.now(),!!e.ruht())},250);if(await e.bereit(),clearInterval(y),Ps())return null;Jt(),S.setAnimationLoop(qt)}catch(y){throw gn(),$i(),y}return{halt:gn,weg:$i,stufe:_e,melde:(y,I)=>{!d.zu&&w.melde&&w.melde(y,I)},__:{st:d,kam:P,U:z,SPUREN:D,EXTRA:A,ALLE:L,P:w,O:r,KOERPER:u,K:B,bild:qt,untersuche:se,zurueck:Be,antippen:M,dreheZu:Et,frei:mt,ren:S,szene:H,get fahrt(){return Ge},get redet(){return ge},get dpr(){return ee},get langsam(){return Yn}}}}export{e_ as bauen,Qv as laden};
/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
