/* Truth Files · Claras Zettel: freiwillige Nachricht, wenn ein neuer Fall erscheint
   Kein Fenster, kein Klang ungefragt, nichts versperrt den Weg. Wer beim Kaufblatt „Später“ tippt, findet in der Akte unter der Leitfrage
   einen Zettel von Clara. „Ja, schreib mir“ dreht ihn um, dahinter steckt eine frankierte Postkarte mit einer Zeile für die Adresse.
   Nach dem Abschicken wird die Marke hörbar gestempelt. „Nein danke“ ist genauso groß und gilt für immer. Wer nichts tut, wird nie erinnert.
   Zweites Zuhause: die Ergebnisseite nach einem gelösten Fall.

   Einbau:  <script src="/lp/zettel/zettel.js?v=1" defer></script>   nach /lp/post.js, von dort kommen Einwilligungstext und Versand
            tfZettel.zeig(element, {fall:'fall1', wo:'spaeter'|'ende', lang:'de', neu:true, stand(){…}, merke(v){…}, zaehl(was){…}, klang(){…}})
   neu:true     der Zettel schiebt sich gerade erst unter der Leitfrage hervor
   stand/merke  'karte', solange die abgeschickte Postkarte noch in der Akte liegt (gehört zum Spielstand, ohne die Adresse)
   Fehlt tfPost.senden (alte post.js), zeigt sich nichts. */
(() => {
'use strict';
if (window.tfZettel) return;
const B = ((document.currentScript && document.currentScript.src) || '/lp/zettel/zettel.js').replace(/[^/]*$/, '');
const W = {
  de: {clara: 'Clara, Archivarin', karte: 'Postkarte',
    h: {fall1: 'Ich lasse dir die Lampe an.', fall2: 'Der Nebel kann warten.', fall3: 'Chicago läuft dir nicht weg.', fall4: 'Paris wartet auf dich.', fall5: 'Unter den Arkaden brennt noch Licht.', fall6: 'New York schläft nie. Aber es wartet auf dich.', ende: 'Diese Akte stelle ich zurück ins Regal.'},
    p: 'Deine Akte bleibt genau so liegen, wie du sie verlässt.',
    q: 'Soll ich dir schreiben, wenn ein neuer Fall erscheint?', g: 'Der erste Akt ist auch dort gratis.',
    ja: 'Ja, schreib mir', nein: 'Nein danke', an: 'Deine E-Mail-Adresse', wart: 'Einen Moment …',
    buch: 'Setz die Adresse in dein Adressbuch, dann findest du unsere Mails leichter.', falsch: 'Vertippt? Adresse ändern', ok: 'Alles klar'},
  en: {clara: 'Clara, archivist', karte: 'Post card',
    h: {fall1: 'I’ll leave the lamp on for you.', fall2: 'The fog can wait.', fall3: 'Chicago isn’t going anywhere.', fall4: 'Paris will wait for you.', fall5: 'The lights are still on under the arcades.', fall6: 'New York never sleeps. But it will wait for you.', ende: 'This file goes back on the shelf.'},
    p: 'Your file will stay exactly as you leave it.',
    q: 'Shall I write to you when a new case is released?', g: 'The first act is free there too.',
    ja: 'Yes, write to me', nein: 'No thanks', an: 'Your email address', wart: 'One moment …',
    buch: 'Add the address to your contacts and our emails will be easier to find.', falsch: 'Made a typo? Change the address', ok: 'Got it'},
  fr: {clara: 'Clara, archiviste', karte: 'Carte postale',
    h: {fall1: 'Je te laisse la lampe allumée.', fall2: 'Le brouillard peut attendre.', fall3: 'Chicago ne va pas s’envoler.', fall4: 'Paris t’attend.', fall5: 'Sous les arcades, la lumière brûle encore.', fall6: 'New York ne dort jamais. Mais elle t’attendra.', ende: 'Je remets ce dossier à sa place.'},
    p: 'Ton dossier restera exactement tel que tu le laisses.',
    q: 'Veux-tu que je t’écrive quand une nouvelle affaire sort\u202f?', g: 'Là aussi, le premier acte est gratuit.',
    ja: 'Oui, écris-moi', nein: 'Non merci', an: 'Ton adresse e-mail', wart: 'Un instant …',
    buch: 'Ajoute cette adresse à tes contacts, tu retrouveras plus facilement nos e-mails.', falsch: 'Une faute de frappe\u202f? Modifier l’adresse', ok: 'C’est noté'},
  it: {clara: 'Clara, archivista', karte: 'Cartolina postale',
    h: {fall1: 'Ti lascio la lampada accesa.', fall2: 'La nebbia può aspettare.', fall3: 'Chicago non scappa.', fall4: 'Parigi ti aspetta.', fall5: 'Sotto i portici la luce è ancora accesa.', fall6: 'New York non dorme mai. Ma ti aspetta.', ende: 'Questo fascicolo torna sullo scaffale.'},
    p: 'Il tuo fascicolo resterà esattamente come lo lasci.',
    q: 'Vuoi che ti scriva quando esce un nuovo caso?', g: 'Anche lì il primo atto è gratis.',
    ja: 'Sì, scrivimi', nein: 'No, grazie', an: 'Il tuo indirizzo e-mail', wart: 'Un momento …',
    buch: 'Aggiungi l’indirizzo ai tuoi contatti, così troverai più facilmente le nostre e-mail.', falsch: 'Errore di battitura? Cambia indirizzo', ok: 'Va bene'},
  es: {clara: 'Clara, archivera', karte: 'Tarjeta postal',
    h: {fall1: 'Te dejo la lámpara encendida.', fall2: 'La niebla puede esperar.', fall3: 'Chicago no se va a ninguna parte.', fall4: 'París te espera.', fall5: 'Bajo los soportales sigue habiendo luz.', fall6: 'Nueva York no duerme nunca. Pero te espera.', ende: 'Este expediente vuelve a la estantería.'},
    p: 'Tu expediente se quedará tal como lo dejes.',
    q: '¿Quieres que te escriba cuando salga un caso nuevo?', g: 'Su primer acto también es gratis.',
    ja: 'Sí, escríbeme', nein: 'No, gracias', an: 'Tu correo electrónico', wart: 'Un momento…',
    buch: 'Añade la dirección a tus contactos y encontrarás nuestros correos más fácilmente.', falsch: '¿Un error al escribir? Cambiar la dirección', ok: 'De acuerdo'}
};
const PRIV = {de: '/de/datenschutz/', en: '/en/privacy/', fr: '/fr/confidentialite/', it: '/it/privacy/', es: '/es/privacidad/'};
const ruhig = () => { try { return matchMedia('(prefers-reduced-motion:reduce)').matches; } catch (e) { return false; } };
const maus = () => { try { return matchMedia('(hover:hover) and (pointer:fine)').matches; } catch (e) { return false; } };
const heute = l => { const d = new Date(), z = n => String(n).padStart(2, '0'), j = z(d.getFullYear() % 100);
  return l === 'en' ? d.getDate() + ' ' + 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')[d.getMonth()] + ' ' + j : z(d.getDate()) + '.' + z(d.getMonth() + 1) + '.' + j; };

let css = false;
function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `@font-face{font-family:'TF Clara';font-display:swap;src:url(${B}clara.woff2) format('woff2')}
.tfz{position:relative;box-sizing:border-box;width:min(100% - 18px,560px);margin:24px auto;break-inside:avoid;color:#24170d;text-align:left;font:16px/1.5 Inter,system-ui,sans-serif;-webkit-tap-highlight-color:#0000}
.tfz *{box-sizing:border-box}
.tfz.zt-unter{margin:-40px auto 26px}
.leit:has(+* .tfz){break-after:avoid}
.tfz .zt-blatt{position:relative;filter:drop-shadow(0 1px 1px #0008) drop-shadow(0 9px 11px #0009);transform:rotate(var(--r,0deg));transform-origin:50% 50%}
.tfz .zt-blatt::before,.tfz .zt-blatt::after{content:"";position:absolute;inset:0;z-index:-1}
.tfz .zt-in{position:relative;z-index:1;padding:20px}
.tfz .zt-frage{--r:-.8deg}
.tfz .zt-frage::before{background:#fdf7e8;clip-path:var(--f)}
.tfz .zt-frage::after{background:linear-gradient(#fff8e67a,#fff8e652),var(--pap,#e8dbbe);clip-path:var(--k)}
.tfz .zt-frage .zt-in{padding:22px 20px 24px}
.tfz.zt-unter .zt-frage .zt-in{padding-top:54px}
.tfz p{margin:0;overflow-wrap:break-word}
.tfz .zt-hand{font:400 34px/1.08 'TF Clara','Mea Culpa',cursive;color:#1f2744;-webkit-text-stroke:.35px #1f2744;letter-spacing:.01em}
.tfz .zt-frage .zt-hand:first-child{margin:0 0 9px;text-wrap:balance}
.tfz .zt-q{margin-top:9px}.tfz .zt-q b{font-weight:600}
.tfz .zt-unt{margin:2px 6px 12px;text-align:right;transform:rotate(-3deg);transform-origin:100% 50%}
.tfz .zt-wahl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(136px,100%),1fr));gap:10px}
.tfz button{appearance:none;margin:0;font:600 16px/1.25 Inter,system-ui,sans-serif;color:#24170d;cursor:pointer;touch-action:manipulation}
.tfz .zt-wahl button{min-height:50px;padding:10px 12px;border:1.5px solid #5b4329;border-radius:3px;background:#fffaf0b8;box-shadow:0 1px 0 #fff8 inset,0 2px 3px #3a210d33}
.tfz .zt-karte{--r:.5deg}
.tfz .zt-karte::before{content:none}
.tfz .zt-karte::after{background:linear-gradient(#fffaf0a3,#fffaf080),var(--pap,#e8dbbe);border-radius:3px;box-shadow:inset 0 0 0 1px #6a543f3d,inset 0 0 0 6px #fffaf038,inset 0 0 0 7px #6a543f38}
.tfz .zt-karte .zt-in{padding:21px 20px 20px}
.tfz.zt-unter .zt-karte .zt-in{padding-top:46px}
.tfz .zt-kopf{display:block;margin:0 0 8px;font:400 13.5px/1.2 "Special Elite",monospace;letter-spacing:.13em;text-transform:uppercase;color:#6a4a2c}
.tfz .zt-marke{position:relative;float:right;width:82px;height:100px;margin:-3px -3px 8px 16px;transform:rotate(1.6deg)}
.tfz .zt-marke img{display:block;width:82px;height:100px;filter:drop-shadow(0 1px 1.5px #0007)}
.tfz .zt-text{font:400 18px/1.42 "Special Elite",monospace}
.tfz .zt-klein{margin-top:7px;font-size:15px;line-height:1.45;color:#3b2a1a}
.tfz label{display:block;clear:both;padding-top:12px;font:400 14.5px/1.3 "Special Elite",monospace;color:#4b3520}
.tfz input[type=email]{display:block;width:100%;height:50px;margin:5px 0 10px;padding:4px 11px 0;border:0;border-bottom:2px solid #24170d;border-radius:2px 2px 0 0;background:#fffdf6d9;color:#16100a;font:400 18px/1.2 "Special Elite",monospace;caret-color:#871f16;box-shadow:inset 0 0 0 1px #6a543f40}
.tfz input[type=email]::placeholder{color:#6f5b46;opacity:1}
.tfz .zt-los{display:block;width:100%;min-height:50px;padding:10px 16px;border:0;border-radius:3px;background:#24170d;color:#fbf0d8;box-shadow:0 2px 5px #0006}
.tfz .zt-los[disabled]{opacity:.72;cursor:default}
.tfz .zt-meld{margin-top:9px;font-weight:600;color:#871f16}
.tfz .zt-recht{display:block;margin-top:11px;font-size:13.5px;line-height:1.45;color:#3f2d1c}
.tfz .zt-recht a{color:#5a1a12;text-underline-offset:2px}
.tfz .zt-weg{min-height:44px;margin:3px 0 -9px;padding:8px 0;border:0;background:none;font-weight:400;font-size:15px;text-align:left;color:#3f2d1c;text-decoration:underline;text-underline-offset:3px}
.tfz :is(button,a,input):focus-visible{outline:3px solid #8a4b08;outline-offset:2px}
.tfz .zt-adr{clear:both;margin:12px 0 0;padding:8px 2px 5px;border-bottom:1.5px solid #6a543f99;font:400 18px/1.3 "Special Elite",monospace;overflow-wrap:anywhere}
.tfz .zt-fuss{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 18px;clear:both;margin-top:4px}
.tfz .zt-fuss .zt-weg{margin:0 0 -8px}
.tfz .zt-fuss .zt-weg.zt-ok{margin-left:auto;font-weight:600;color:#24170d}
.tfz .zt-marke.zt-gest{margin:-3px -3px 24px 69px;shape-outside:polygon(55px 0,148px 0,148px 121px,0 121px,0 49px,55px 49px)}
.tfz .zt-stp{position:absolute;left:-69px;top:45px;width:130px;height:73.5px;transform:rotate(-10deg);background:url(${B}stempel.webp) 0 0/100% 100% no-repeat;opacity:.88;pointer-events:none}
.tfz .zt-stp b{position:absolute;left:0;top:30px;width:73.5px;text-align:center;font:400 9.2px/14px "Special Elite",monospace;color:#1e1a2c;white-space:nowrap}
.tfz .zt-fast{margin:2px 0 0;min-height:92px;font-size:36px}
.tfz .zt-fast+.zt-text{clear:both;font-size:17px}
.tfz.zt-geht{overflow:hidden;transition:height .38s cubic-bezier(.4,0,.2,1)}
@media(hover:hover){.tfz .zt-wahl button:hover{background:#fffdf7}.tfz .zt-los:hover:not([disabled]){background:#3b2716}}
@media(prefers-reduced-motion:no-preference){
.tfz .zt-blatt.zt-kommt{animation:tfzkommt 1.05s .35s cubic-bezier(.2,.75,.25,1) backwards}
.tfz .zt-blatt.zt-vor{animation:tfzvor .24s cubic-bezier(.5,0,.9,.6) forwards}
.tfz .zt-blatt.zt-rum{animation:tfzrum .34s cubic-bezier(.15,.6,.35,1) backwards}
.tfz .zt-blatt.zt-geht{animation:tfzgeht .4s cubic-bezier(.5,0,.8,.5) forwards}
.tfz .zt-stp.zt-faellt{animation:tfzstp .34s .16s cubic-bezier(.35,0,.25,1) backwards}}
@keyframes tfzkommt{0%{transform:translateY(var(--weg,14px)) rotate(-2.6deg);opacity:0}28%{opacity:1}100%{transform:translateY(0) rotate(var(--r));opacity:1}}
@keyframes tfzvor{0%{transform:perspective(1100px) rotate(var(--r)) rotateX(0deg)}100%{transform:perspective(1100px) rotate(var(--r)) rotateX(-88deg)}}
@keyframes tfzrum{0%{transform:perspective(1100px) rotate(var(--r)) rotateX(88deg)}100%{transform:perspective(1100px) rotate(var(--r)) rotateX(0deg)}}
@keyframes tfzgeht{0%{transform:translateY(0) rotate(var(--r));opacity:1}60%{opacity:1}100%{transform:translateY(var(--weg,14px)) rotate(-2.4deg);opacity:0}}
@keyframes tfzstp{0%{opacity:0;transform:rotate(-15deg) scale(2.1)}62%{opacity:.95;transform:rotate(-10deg) scale(.965)}100%{opacity:.88;transform:rotate(-10deg) scale(1)}}
html.big .tfz{font-size:18px}html.big .tfz .zt-hand{font-size:38px}html.big .tfz .zt-text{font-size:20px}html.big .tfz :is(button,.zt-klein){font-size:17.5px}html.big .tfz :is(.zt-weg){font-size:16.5px}html.big .tfz :is(.zt-recht,label,.zt-kopf){font-size:15.5px}
@media(min-width:1000px){.tfz{width:min(100% - 34px,540px)}}`;
  document.head.appendChild(s);
}

/* Abgerissene Unterkante: Der Riss legt einen hellen Faserrand frei, deshalb zwei leicht verschiedene Umrisse. */
function riss(saat){
  let r = saat; const z = () => (r = (r * 16807) % 2147483647) / 2147483647, a = [], b = [], n = 34; let y = 5;
  for (let i = 0; i <= n; i++) {
    const x = 100 - i / n * 100 + (i % n ? (z() - .5) * 1.5 : 0); y = Math.max(1.5, Math.min(10, y + (z() - .5) * 5.2));
    a.push(`${x.toFixed(2)}% calc(100% - ${Math.max(0, y - 1.4 - z() * 2.4).toFixed(1)}px)`); b.push(`${x.toFixed(2)}% calc(100% - ${(y + 1).toFixed(1)}px)`);
  }
  return ['polygon(0 0,100% 0,' + a.join(',') + ')', 'polygon(0 0,100% 0,' + b.join(',') + ')'];
}
const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = String(x).replace(/(e-)(mail)/gi, '$1\u2060$2'); return e; };   // „e-mail“ nie am Strich trennen
const knopf = (k, x, f) => { const b = neu('button', k, x); b.type = 'button'; b.addEventListener('click', f); return b; };

const da = {};      // je Stelle ein Zettel; er bleibt derselbe, auch wenn das Spiel die Akte neu schreibt
function zeig(el, o){
  if (!el || !window.tfPost || !tfPost.senden) return false;
  const lang = W[o.lang] ? o.lang : 'en', k = o.fall + o.wo + lang, st = tfPost.stand(), merk = o.stand ? o.stand() : '';
  let z = da[k];
  if (z && (z.art === 'frage' || z.art === 'form') && st) z = da[k] = null;                       // inzwischen anderswo entschieden
  if (!z) {
    const art = st === '' ? 'frage' : st === 'wartet' && merk === 'karte' ? 'karte' : '';
    if (!art) { if (merk && o.merke) o.merke(''); return false; }
    z = da[k] = bau(o, lang, art);
  } else if (z.weg) return false;
  Object.assign(z.o, o, {neu: false});
  const feld = z.feld; stil(); el.appendChild(z.el); if (feld && feld.isConnected && document.activeElement !== feld) feld.focus({preventScroll: true});   // Akte neu geschrieben, während jemand tippt
  z.el.classList.toggle('zt-unter', !!(el.previousElementSibling && el.previousElementSibling.classList.contains('leit')));
  if (z.el.classList.contains('zt-unter')) {                                                          // die Leitfrage liegt obenauf, der Zettel steckt darunter
    const l = el.previousElementSibling; l.style.zIndex = 1; z.el.style.setProperty('--weg', -Math.round(Math.min(l.offsetHeight * .8, z.el.offsetHeight * .8)) + 'px');
  }
  if (o.neu && z.art === 'frage' && !ruhig()) { const b = z.el.firstChild; b.classList.add('zt-kommt'); b.addEventListener('animationend', () => b.classList.remove('zt-kommt'), {once: true}); }
  return true;
}
function bau(o, lang, art){
  stil();
  const w = W[lang], t = tfPost.text(lang), z = {o: Object.assign({}, o), art, el: neu('section', 'tfz'), adr: ''};
  z.el.setAttribute('aria-label', w.clara);
  const zaehl = x => { try { z.o.zaehl && z.o.zaehl(x); } catch (e) {} }, merke = v => { try { z.o.merke && z.o.merke(v); } catch (e) {} };
  const marke = () => { const m = neu('span', 'zt-marke'), i = neu('img'); i.src = B + 'marke_' + o.fall + '.webp'; i.alt = ''; i.width = 82; i.height = 100; m.appendChild(i); return m; };
  const blatt = k => { const b = neu('div', 'zt-blatt zt-' + k), i = neu('div', 'zt-in'); b.appendChild(i); return [b, i]; };

  function frage(){
    const [b, i] = blatt('frage'), [f, c] = riss(o.fall.charCodeAt(4) * 7919 + (o.wo === 'ende' ? 33 : 5)); b.style.setProperty('--f', f); b.style.setProperty('--k', c);
    i.append(neu('p', 'zt-hand', w.h[o.wo === 'ende' ? 'ende' : o.fall] || w.h.fall1));
    if (o.wo !== 'ende') i.append(neu('p', '', w.p));
    const q = neu('p', 'zt-q'); q.append(neu('b', '', w.q)); if (o.wo !== 'ende') q.append(' ' + w.g);
    const wahl = neu('div', 'zt-wahl'); wahl.append(knopf('', w.ja, () => { zaehl('Ja'); z.art = 'form'; dreh(form()); }), knopf('', w.nein, nein));
    i.append(q, neu('p', 'zt-hand zt-unt', 'Clara'), wahl);
    new Image().src = B + 'marke_' + o.fall + '.webp';
    return b;
  }
  function form(){
    const [b, i] = blatt('karte'), f = neu('form'); f.noValidate = true;
    const lab = neu('label', '', w.an), inp = neu('input'), hp = neu('input'), los = neu('button', 'zt-los', t.b), meld = neu('p', 'zt-meld'), recht = neu('small', 'zt-recht', t.legal), a = neu('a', '', t.priv);
    Object.assign(inp, {type: 'email', name: 'email', autocomplete: 'email', placeholder: t.ph, required: true, value: z.adr}); inp.inputMode = 'email'; inp.setAttribute('enterkeyhint', 'send'); inp.setAttribute('autocapitalize', 'off'); inp.spellcheck = false;
    Object.assign(hp, {type: 'text', name: 'website', tabIndex: -1, autocomplete: 'off'}); hp.setAttribute('aria-hidden', 'true'); hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    los.type = 'submit'; meld.setAttribute('role', 'status'); meld.hidden = true; a.href = PRIV[lang]; a.target = '_blank'; a.rel = 'noopener'; recht.append(a);
    lab.append(inp); inp.addEventListener('input', () => { z.adr = inp.value; meld.hidden = true; });
    inp.addEventListener('focus', () => { z.feld = inp; }); inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== inp) z.feld = null; }, 0));   // erst danach vergessen: Beim Neuschreiben der Akte verliert das Feld den Schreibstrich im selben Zug
    f.append(neu('span', 'zt-kopf', w.karte), marke(), neu('p', 'zt-text', t.h), neu('p', 'zt-klein', t.p), lab, hp, los, meld, recht, knopf('zt-weg', w.nein, nein));
    const sag = x => { meld.textContent = x; meld.hidden = false; };
    let lauf = false;
    f.addEventListener('submit', e => {
      e.preventDefault(); if (lauf) return;
      const v = inp.value.trim();
      if (!tfPost.gueltig(v)) { sag(t.bad); inp.focus(); return; }
      lauf = true; los.disabled = true; los.textContent = w.wart; meld.hidden = true;
      tfPost.senden(v, lang, o.wo, hp.value).then(r => {
        lauf = false; los.disabled = false; los.textContent = t.b;
        if (r !== 'ok') { sag(r === 'adresse' ? t.bad : t.err); if (r === 'adresse') inp.focus(); return; }
        z.adr = v; z.art = 'karte'; merke('karte'); zaehl('Abgeschickt'); inp.blur(); tausch(karte(true));
        try { z.o.klang && z.o.klang(); } catch (e) {}
      });
    });
    i.append(f);
    b._los = () => { if (maus()) inp.focus({preventScroll: true}); };
    return b;
  }
  /* Marke mit Stempel, daneben der erste Satz groß in Claras Hand, der Rest darunter über die ganze Breite */
  function gestempelt(satz, frisch){
    const m = marke(), s = neu('span', 'zt-stp' + (frisch ? ' zt-faellt' : '')), p = satz.indexOf('. ') + 1; m.classList.add('zt-gest');
    s.append(neu('b', '', heute(lang))); s.setAttribute('aria-hidden', 'true'); m.append(s);
    return [m, neu('p', 'zt-hand zt-fast', satz.slice(0, p) || satz), neu('p', 'zt-text', p ? satz.slice(p + 1) : '')];
  }
  function karte(frisch){
    const [b, i] = blatt('karte'), [m, fa, tx] = gestempelt(t.sent, frisch); fa.tabIndex = -1; fa.style.outline = 'none';
    i.append(neu('span', 'zt-kopf', w.karte), m, fa, tx, neu('p', 'zt-klein', w.buch));
    if (z.adr) i.append(neu('p', 'zt-adr', z.adr));
    const fu = neu('div', 'zt-fuss'); if (z.adr) fu.append(knopf('zt-weg', w.falsch, () => { z.art = 'form'; merke(''); tausch(form()); }));
    fu.append(knopf('zt-weg zt-ok', w.ok, () => { merke(''); fort(); })); i.append(fu);
    b._los = () => { if (frisch) fa.focus({preventScroll: true}); };
    return b;
  }
  /* Der Link in der Mail ist bestätigt (anderes Fenster, selber Browser): Die Karte sagt es und liegt beim nächsten Laden nicht mehr da. */
  function fertig(){
    const [b, i] = blatt('karte'), [m, fa, tx] = gestempelt(t.done, false), fu = neu('div', 'zt-fuss'); fu.append(knopf('zt-weg zt-ok', w.ok, () => fort()));
    i.append(neu('span', 'zt-kopf', w.karte), m, fa, tx, fu);
    return b;
  }
  z.bestaetigt = () => { if (z.art !== 'karte') return; z.art = 'fertig'; merke(''); tausch(fertig()); };
  function nein(){ zaehl('Nein'); tfPost.nein(); fort(); }
  function fort(){                                                                                 // zurück unter die Leitfrage, danach ist der Platz leer
    z.weg = true; const el = z.el, b = el.firstChild, ende = () => el.remove();
    try { const x = document.querySelector('#tabs button.on'); if (el.contains(document.activeElement) && x) x.focus({preventScroll: true}); } catch (e) {}
    if (ruhig() || !el.isConnected) return ende();
    const h = el.offsetHeight; b.classList.add('zt-geht'); el.style.height = h + 'px';
    setTimeout(() => { el.classList.add('zt-geht'); void el.offsetHeight; el.style.height = '0px'; el.style.marginBottom = '0px'; setTimeout(ende, 400); }, 230);
  }
  function hoehe(b2){                                                                              // das Blatt darunter rutscht weich nach, nichts springt
    const el = z.el, h1 = el.offsetHeight; el.replaceChildren(b2); if (ruhig() || !el.isConnected) return; const h2 = el.offsetHeight; if (Math.abs(h2 - h1) < 4) return;
    el.style.height = h1 + 'px'; void el.offsetHeight; el.style.transition = 'height .34s cubic-bezier(.2,.6,.3,1)'; el.style.height = h2 + 'px'; setTimeout(() => { el.style.height = el.style.transition = ''; }, 380);
  }
  const insBild = () => {                                                                          // Karte ganz zeigen; ist sie höher als der Platz, dann ab ihrer ersten Zeile
    if (!z.el.isConnected) return;
    const t = document.querySelector('#tabs'), l = z.el.classList.contains('zt-unter') && z.el.parentElement.previousElementSibling, kopf = t ? Math.max(0, t.getBoundingClientRect().bottom) : 0, r = z.el.getBoundingClientRect();
    const oben = (l ? l.getBoundingClientRect().bottom : r.top) - kopf - 12, unten = r.top + z.el.firstChild.offsetHeight - innerHeight + 24, y = oben < 0 ? oben : unten > 0 ? Math.min(unten, oben) : 0;
    if (Math.abs(y) > 4) scrollBy({top: y, behavior: ruhig() ? 'auto' : 'smooth'});
  };
  function dreh(b2){
    const b = z.el.firstChild, dann = () => { hoehe(b2); if (!ruhig()) { b2.classList.add('zt-rum'); b2.addEventListener('animationend', () => b2.classList.remove('zt-rum'), {once: true}); } b2._los && b2._los(); setTimeout(insBild, 360); };
    if (ruhig()) return dann(); b.classList.add('zt-vor'); setTimeout(dann, 240);
  }
  function tausch(b2){ hoehe(b2); b2._los && b2._los(); setTimeout(insBild, 360); }
  z.el.append(art === 'karte' ? karte(false) : frage());
  if (art === 'frage' && (o.neu || o.wo === 'ende')) zaehl('Gezeigt');
  return z;
}
const pruef = () => { if (window.tfPost && tfPost.stand && tfPost.stand() === 'an') Object.keys(da).forEach(k => da[k] && !da[k].weg && da[k].bestaetigt()); };
addEventListener('storage', e => { if (e.key === 'tf_post') pruef(); });
addEventListener('pageshow', pruef); document.addEventListener('visibilitychange', () => { if (!document.hidden) pruef(); });
window.tfZettel = {zeig, offen: () => !!(window.tfPost && tfPost.senden && tfPost.stand() === '')};      // offen: noch nicht gefragt, weder Ja noch Nein
})();
