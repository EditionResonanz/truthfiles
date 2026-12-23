/* Truth Files · Die Katze, die in keiner Akte steht
   Die schwarze Katze der Startseite versteckt sich in jedem Fall dreimal in den Gemälden, einmal je Akt. Im Dunkeln sieht man zuerst nur ihre Augen.
   Wer sie antippt, bekommt eine Bleistiftnotiz der Großtante, beim dritten Mal eine wahre Katzengeschichte, danach darf man ihr einen Namen geben.
   Regeln: keine Uhr, keine Punkte, keine Auszeichnung, kein Hinweis vorab, verrät nichts vom Fall. Fehlt das Modul, läuft das Spiel wie vorher.
   Das Spiel ruft einmal tfPfote.an({fall, S, save, lang, laut}) auf. Alles andere sieht das Modul selbst: Es sucht seine Gemälde (Dateiname) in #p-ort und #shBody.
   Gespeichert wird im Spielstand (S.vst: 'katze1' bis 'katze3') und für alle Fälle zusammen in tf_pfote. */
(() => {
'use strict';
const me = document.currentScript, ORT = me.src.replace(/pfote\.js.*$/, ''), KATZE = ORT.replace(/pfote\/$/, 'katze/'), MERK = 'tf_pfote';
const B = {b: 230, h: 240, s: 6, n: 24, fx: 120, fy: 232, hoch: 217, augen: [[154, 64.3], [180.3, 64]]};   // Blatt sitzt.webp

/* Verstecke: Gemälde, Fußpunkt x/y und Höhe h als Anteil am Gemälde; r = nach links schauen; li = Licht nach dem Fund; du = Deckkraft im Dunkeln */
const WO = {
  f1: [{img: 'ev_klopfen', x: .515, y: .742, h: .215, li: 'brightness(.82) sepia(.15)', du: .96}, {img: 'ev_protokoll', x: .34, y: .545, h: .15, li: 'brightness(.8)', du: .96}, {img: 'ev_kostuem', x: .742, y: .675, h: .19, li: 'brightness(.85)', du: .96, r: 1}],
  f2: [{img: 'salon', x: .65, y: .716, h: .185, li: 'brightness(.95) sepia(.25)', du: .96}, {img: 'praxis', x: .765, y: .725, h: .17, li: 'brightness(.85) sepia(.2)', du: .96, r: 1}, {img: 'ev_nadeln', x: .855, y: .605, h: .2, li: 'brightness(.85)', du: .96, r: 1}],
  f3: [{img: 'schule_tor', x: .775, y: .662, h: .14, li: 'brightness(1)', du: .96, r: 1}, {img: 'villa', x: .85, y: .805, h: .135, li: 'brightness(1)', du: .96}, {img: 'zigarrenladen', x: .935, y: .97, h: .24, li: 'brightness(.95) sepia(.2)', du: .96, r: 1}],
  f4: [{img: 'zimmer_lepic', x: .945, y: .95, h: .2, li: 'brightness(1.05) sepia(.2)', du: .96, r: 1}, {img: 'hof_clichy', x: .285, y: .95, h: .2, li: 'brightness(1.05) sepia(.15)', du: .96}, {img: 'garderobe', x: .85, y: .95, h: .22, li: 'brightness(.95) sepia(.2)', du: .96, r: 1}]
};
const T = {
  de: {
    f1: ['Silberberg, 1907', 'In dieser Nacht hat einer ans Fenster geklopft, und alle reden nur von ihm. Die auf dem Sims hat niemand befragt.', 'Neun Stadträte haben unterschrieben. Sie saß von Anfang bis Ende dabei und hat sich enthalten.', 'Minna bürstet jeden Morgen schwarze Haare vom guten Sessel. Der Herrschaft hat sie gesagt, es gebe in diesem Haus keine Katze.',
      'Auch über Katzen gibt es echte Akten. In Kleinzschachwitz bei Dresden beginnt im August 1916 eine mit dem Titel „Katzensteuer“, samt einer Liste aller angemeldeten Katzen. Sie liegt bis heute im Dresdner Stadtarchiv.'],
    f2: ['Islington, 1910', 'Mrs. Dobbs sagt, die Sängerin habe mit Schuhen nach dem Kater geworfen. Es war kein Kater. Und getroffen hat sie nie. Ich glaube, mit Absicht.', 'Der Behandlungsstuhl ist noch warm. Sie hatte keinen Termin.', 'Auf See, Ende Juli 1910. Der Kapitän hat jeden an Bord genau beobachtet. Fast jeden. Auf der Passagierliste steht sie nicht.',
      'London, 1868: Gegen die Mäuse stellte das Postanweisungsamt drei Katzen ein, auf Probe, für zusammen einen Schilling die Woche. Den Rest ihres Lohns, schrieb die Postverwaltung, sollten sie sich bei den Mäusen holen. Im Mai darauf meldete das Amt: Sie tun ihre Pflicht sehr ordentlich.'],
    f3: ['Kenwood, 1924', 'Jeden Nachmittag sitzt sie am Schultor und lässt sich von allen Kindern streicheln. An diesem Tag ist sie sitzen geblieben, bis es dunkel war.', 'Vögel unter Glas. Sie hat jeden einzeln geprüft. Ihr Urteil: Betrug.', 'Der Verkäufer schwört, er habe keine Katze. Sie sieht das genauso: Sie hat einen Verkäufer.',
      'Im März 1924, zwei Monate vor diesem Fall, lief dem amerikanischen Präsidenten Coolidge im Schneesturm der Kater weg. Das Weiße Haus ließ ihn über das Radio suchen: sieben Monate alt, getigert. Ein Wachmann entdeckte ihn, wie er durch das Marineministerium spazierte.'],
    f4: ['Montmartre, 1919', 'Jeden Abend steht eine Lampe im Fenster, für jemanden, der den Weg sucht. Gefunden hat ihn die Katze. Lucien hat sie trotzdem hereingelassen.', 'Frischer Lack auf der Tischplatte. Sie ist einmal darum herumgegangen und hat sich danebengesetzt. So klug war hier nicht jeder.', 'Im „Grünen Mond“ ist abends jeder ein anderer. Sie ist die Einzige, die ohne Kostüm auftritt.',
      'Eines der berühmtesten Plakate von Montmartre zeigt keine Tänzerin, sondern eine schwarze Katze. Théophile-Alexandre Steinlen zeichnete sie 1896 für das Cabaret „Le Chat Noir“, den „Schwarzen Kater“.'],
    da: 'Etwas im Dunkeln', kat: 'Die Katze', rand: 'Mit Bleistift am Rand der Akte', wahr: 'Und das ist wahr', frag: 'Dreimal gesehen, und in keiner Akte steht ihr Name. Gibst du ihr einen?', feld: 'Name der Katze', ok: 'So soll sie heißen', getauft: '„{n}“ also. Sie tut, als hätte sie es nicht gehört.',
    titel: 'Die Katze, die in keiner Akte steht', titelN: '{n}, die in keiner Akte steht', notiz: 'Notizen der Großtante', noch2: 'Hier war sie noch zweimal.', noch1: 'Hier war sie noch einmal.', woanders: 'Und das war nicht ihre letzte Stadt.', neu: 'Anders nennen', clara: 'Clara, Archivarin',
    c1: 'Eine Katze? Wir haben hier keine Katze. Aber das am Rand ist die Schrift meiner Großtante. Mit Bleistift. Das macht sie in Akten sonst nie.', c2: 'Heute Morgen lagen schwarze Haare in Fach null. Das Fach ist leer, ich habe nachgesehen. Zweimal.', c3: 'Andere Stadt, anderes Jahr, dieselbe Katze. Sie müsste längst tot sein. Sag ihr das bitte nicht.', c4: 'Du denkst, sie legt dir die Fundstücke in die Akten? Ich habe sie gefragt. Sie war es nicht. Aber sie hat mich angesehen, als wüsste sie, wer.'
  },
  en: {
    f1: ['Silberberg, 1907', 'Someone knocked at the window that night, and he is all anyone talks about. Nobody questioned the one on the sill.', 'Nine councillors signed. She sat through the whole meeting and abstained.', 'Every morning Minna brushes black hairs off the good armchair. She has told the family there is no cat in this house.',
      'Cats have real files too. In Kleinzschachwitz, near Dresden, one was opened in August 1916 under the title “Cat Tax”, complete with a list of every registered cat. It is still kept in the Dresden city archives.'],
    f2: ['Islington, 1910', 'Mrs Dobbs says the singer used to throw shoes at the cat. She never hit her once. I believe that was on purpose.', 'The patient’s chair is still warm. She had no appointment.', 'At sea, late July 1910. The captain has kept a close eye on everyone aboard. Almost everyone. She is not on the passenger list.',
      'London, 1868: to deal with its mice, the Money Order Office took on three cats, on probation, for a shilling a week between them. For the rest of their wages, the Post Office wrote, they must depend on the mice. The following May the office reported that they had done their duty very efficiently.'],
    f3: ['Kenwood, 1924', 'Every afternoon she sits by the school gate and lets all the children pet her. That day she stayed until it was dark.', 'Birds under glass. She has examined every one of them. Her verdict: fraud.', 'The clerk swears he doesn’t have a cat. She agrees. She has a clerk.',
      'In March 1924, two months before this case, President Coolidge’s cat wandered off in a snowstorm. The White House had him described over the radio: seven months old, striped like a tiger. A guard spotted him strolling around the Navy Building.'],
    f4: ['Montmartre, 1919', 'Every evening there is a lamp in the window, for someone trying to find the way. The one who found it was the cat. Lucien let her in all the same.', 'Fresh varnish on the tabletop. She walked around it once and sat down beside it. Not everyone here was that clever.', 'At the Green Moon everyone is somebody else after dark. She is the only one who goes on without a costume.',
      'One of the most famous posters of Montmartre shows no dancer at all, just a black cat. Théophile-Alexandre Steinlen drew it in 1896 for the cabaret Le Chat Noir, “The Black Cat”.'],
    da: 'Something in the dark', kat: 'The cat', rand: 'In pencil, in the margin of the file', wahr: 'And this is true', frag: 'Seen three times, and no file has her name. Will you give her one?', feld: 'The cat’s name', ok: 'That’s her name', getauft: '“{n}”, then. She pretends she didn’t hear.',
    titel: 'The cat no file mentions', titelN: '{n}, the cat no file mentions', notiz: 'The great-aunt’s notes', noch2: 'She was here two more times.', noch1: 'She was here one more time.', woanders: 'And this wasn’t her last city.', neu: 'Change her name', clara: 'Clara, archivist',
    c1: 'A cat? We don’t have a cat here. But that’s my great-aunt’s handwriting in the margin. In pencil. She never does that in a file.', c2: 'There were black hairs in Compartment Zero this morning. The compartment is empty. I checked. Twice.', c3: 'Different city, different year, same cat. She should have died long ago. Please don’t tell her.', c4: 'You think she’s the one slipping those objects into the files? I asked her. It wasn’t her. But she looked at me as if she knew who it was.'
  },
  fr: {
    f1: ['Silberberg, 1907', 'Cette nuit-là, quelqu’un a frappé à la fenêtre, et on ne parle que de lui. Celle qui était assise sur le rebord, personne ne l’a interrogée.', 'Neuf conseillers ont signé. Elle a suivi toute la séance et s’est abstenue.', 'Chaque matin, Minna brosse des poils noirs sur le beau fauteuil. À ses maîtres, elle a dit qu’il n’y avait pas de chat dans cette maison.',
      'Les chats aussi ont de vrais dossiers. À Kleinzschachwitz, près de Dresde, on en ouvrit un en août 1916 sous le titre « Taxe sur les chats », avec la liste de tous les chats déclarés. Il est toujours conservé aux archives municipales de Dresde.'],
    f2: ['Islington, 1910', 'Mrs Dobbs raconte que la chanteuse lançait des chaussures sur le chat. C’était une chatte. Et elle ne l’a jamais touchée. Je crois qu’elle le faisait exprès.', 'Le fauteuil des patients est encore tiède. Elle n’avait pas rendez-vous.', 'En mer, fin juillet 1910. Le capitaine a observé de près tout le monde à bord. Ou presque. Elle ne figure pas sur la liste des passagers.',
      'Londres, 1868 : contre les souris, le bureau des mandats postaux engagea trois chats, à l’essai, pour un shilling par semaine à eux trois. Pour le reste de leur salaire, écrivit l’administration, ils devraient compter sur les souris. Au mois de mai suivant, le bureau nota qu’ils avaient très bien fait leur devoir.'],
    f3: ['Kenwood, 1924', 'Chaque après-midi, elle s’assoit devant la grille de l’école et se laisse caresser par tous les enfants. Ce jour-là, elle est restée jusqu’à la nuit.', 'Des oiseaux sous verre. Elle les a tous examinés, un par un. Son verdict : une escroquerie.', 'Le vendeur jure qu’il n’a pas de chat. Elle est d’accord : c’est elle qui a un vendeur.',
      'En mars 1924, deux mois avant cette affaire, le chat du président américain Coolidge disparut dans une tempête de neige. La Maison-Blanche fit diffuser son signalement à la radio : sept mois, rayé comme un tigre. Un gardien le retrouva en promenade dans le bâtiment de la Marine.'],
    f4: ['Montmartre, 1919', 'Chaque soir, une lampe brûle à la fenêtre, pour quelqu’un qui chercherait son chemin. C’est la chatte qui l’a trouvé. Lucien l’a laissée entrer quand même.', 'Du vernis frais sur le plateau de la table. Elle en a fait le tour, puis s’est assise à côté. Tout le monde ici n’a pas été aussi malin.', 'Le soir, à la « Lune Verte », chacun devient quelqu’un d’autre. Elle est la seule à entrer en scène sans costume.',
      'L’une des affiches les plus célèbres de Montmartre ne montre pas une danseuse, mais un chat noir. Théophile-Alexandre Steinlen la dessina en 1896 pour le cabaret du Chat Noir.'],
    da: 'Quelque chose dans l’ombre', kat: 'La chatte', rand: 'Au crayon, en marge du dossier', wahr: 'Et ceci est vrai', frag: 'Vue trois fois, et aucun dossier ne donne son nom. Tu lui en trouves un ?', feld: 'Nom de la chatte', ok: 'Ce sera son nom', getauft: '« {n} », donc. Elle fait comme si elle n’avait rien entendu.',
    titel: 'La chatte qui n’est dans aucun dossier', titelN: '{n}, qui n’est dans aucun dossier', notiz: 'Les notes de la grand-tante', noch2: 'Elle est venue ici deux fois encore.', noch1: 'Elle est venue ici une fois encore.', woanders: 'Et ce n’était pas sa dernière ville.', neu: 'Changer son nom', clara: 'Clara, archiviste',
    c1: 'Un chat ? Il n’y a pas de chat ici. Mais dans la marge, c’est l’écriture de ma grand-tante. Au crayon. Elle ne fait jamais ça dans un dossier.', c2: 'Ce matin, il y avait des poils noirs dans le casier zéro. Le casier est vide, j’ai vérifié. Deux fois.', c3: 'Une autre ville, une autre année, la même chatte. Elle devrait être morte depuis longtemps. Ne le lui dis pas, s’il te plaît.', c4: 'Tu crois que c’est elle qui glisse ces objets dans les dossiers ? Je le lui ai demandé. Ce n’est pas elle. Mais elle m’a regardée comme si elle savait qui.'
  }
};
const PFOTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="5.2" cy="11" rx="2" ry="2.8" transform="rotate(-22 5.2 11)"/><ellipse cx="9.4" cy="6.6" rx="2.1" ry="3"/><ellipse cx="14.8" cy="6.6" rx="2.1" ry="3"/><ellipse cx="18.9" cy="11" rx="2" ry="2.8" transform="rotate(22 18.9 11)"/><path d="M12 11.6c-3.3 0-6 3.1-6 5.7 0 1.9 1.4 2.9 3 2.9 1.2 0 2-.6 3-.6s1.8.6 3 .6c1.6 0 3-1 3-2.9 0-2.6-2.7-5.7-6-5.7z"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ruhig = matchMedia('(prefers-reduced-motion: reduce)');
let G = null, D = lade(), offen = null;

function lade(){ let d = null; try { d = JSON.parse(localStorage.getItem(MERK)); } catch (e) {} d = d && typeof d === 'object' && !Array.isArray(d) ? d : {}; const r = {name: typeof d.name === 'string' ? d.name.slice(0, 16) : ''};
  for (const f in WO) r[f] = Array.isArray(d[f]) ? [1, 2, 3].filter(n => d[f].includes(n)) : []; return r; }
function sichern(){ try { localStorage.setItem(MERK, JSON.stringify(D)); } catch (e) {} }
const L = () => T[G && G.lang()] || T[(G && G.lang() || '').startsWith('de') ? 'de' : 'en'], hat = n => D[G.fall].includes(n), mitN = (s, n) => s.replace('{n}', () => esc(n || D.name));
function abgleich(){ const S = G.S(); if (!Array.isArray(S.vst)) S.vst = []; let neu = false;
  for (const n of [1, 2, 3]){ const k = 'katze' + n, a = S.vst.includes(k), b = hat(n); if (a && !b){ D[G.fall] = [...D[G.fall], n].sort(); sichern(); } if (b && !a){ S.vst.push(k); neu = true; } } if (neu) G.save(); }

let auMiau = null;
function miau(){ const l = G.laut ? G.laut() : 1; if (!(l > 0)) return; try { auMiau = auMiau || new Audio(KATZE + 'miau.mp3'); auMiau.volume = Math.min(1, .5 * l); auMiau.currentTime = 0; const p = auMiau.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }

/* ---------- im Gemälde ---------- */
const name = i => ((i.getAttribute('src') || '').match(/([a-z_0-9]+)\.webp/i) || [])[1];
function katzeBau(w, n){
  const el = document.createElement('button'); el.type = 'button'; el.className = 'pfk'; el.dataset.pf = n; el.setAttribute('aria-label', hat(n) ? (D.name || L().kat) : L().da);
  el.innerHTML = `<span class="pfs"></span><span class="pfb" style="background-image:url('${KATZE}sitzt.webp?v=1')"></span>` + B.augen.map(([x, y]) => `<i style="left:${x}px;top:${y}px"></i>`).join('');
  el.style.setProperty('--li', w.li); el.style.setProperty('--du', w.du); if (hat(n)) el.classList.add('da'); el.style.setProperty('--w', (-Math.random() * 6).toFixed(1) + 's');
  return el;
}
function setze(img, el, w){                                             // rechnet den Ausschnitt von object-fit: cover mit
  const W = img.clientWidth, H = img.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight; if (!W || !nw) return;
  if (img.classList.contains('shimg')){ const v = Math.min(1, H / (nh * W / nw)); img.style.objectPosition = v < 1 && w.y + .035 > .5 + v / 2 ? `50% ${Math.min(100, (w.y + .035 - v) / (1 - v) * 100).toFixed(1)}%` : ''; }   // breite Fenster schneiden oben und unten ab
  const cs = getComputedStyle(img), k = cs.objectFit === 'cover' ? Math.max(W / nw, H / nh) : W / nw, p = cs.objectPosition.split(' ').map(v => parseFloat(v) / 100), ox = (W - nw * k) * (isNaN(p[0]) ? .5 : p[0]), oy = (H - nh * k) * (isNaN(p[1]) ? .5 : p[1]);
  const g = w.h * nh * k / B.hoch, x = img.offsetLeft + ox + w.x * nw * k, y = img.offsetTop + oy + w.y * nh * k;
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(w.r ? -g : g).toFixed(4)},${g.toFixed(4)})`;
  el.style.setProperty('--g', g.toFixed(4)); el.style.setProperty('--auge', Math.max(4.6, 1.5 / g).toFixed(1) + 'px');
  el.style.setProperty('--tz', Math.max(0, (46 / g - 150) / 2).toFixed(0) + 'px');       // Tippfläche mindestens 46 px
  el.hidden = y - w.h * nh * k * .5 > img.offsetTop + H || y - w.h * nh * k * .9 < img.offsetTop || x < img.offsetLeft + 6 || x > img.offsetLeft + W - 6;
}
const RO = window.ResizeObserver ? new ResizeObserver(es => { for (const e of es){ const i = e.target; if (i._pf) setze(i, i._pf.el, i._pf.w); } }) : null;
function suche(){
  if (!G || !G.S().started) return;
  for (const img of document.querySelectorAll('#p-ort .scene > img, #shBody > img.shimg')){
    if (img._pf && img._pf.el.isConnected) continue;
    const i = WO[G.fall].findIndex(w => w.img === name(img)); if (i < 0) continue;
    const w = WO[G.fall][i], el = katzeBau(w, i + 1); let halt = img.parentNode;
    if (halt.id === 'shBody'){ halt = document.createElement('div'); halt.className = 'pfw'; img.before(halt); halt.append(img); }
    halt.append(el); img._pf = {el, w}; const los = () => setze(img, el, w); if (img.complete && img.naturalWidth) los(); else img.addEventListener('load', los, {once: true}); if (RO) RO.observe(img);
    el.addEventListener('click', e => { e.stopPropagation(); fund(i + 1, el, halt); });
  }
}
function fund(n, el, halt){
  const neu = !hat(n); if (neu){ D[G.fall] = [...D[G.fall], n].sort(); sichern(); abgleich(); archiv(); try { dispatchEvent(new CustomEvent('tf-pfote', {detail: {fall: G.fall, n}})); } catch (e) {} }
  el.classList.add('da'); el.setAttribute('aria-label', D.name || L().kat); miau(); if (neu && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
  const alt = halt.parentNode.querySelector('.pfn'); if (alt){ alt.remove(); if (!neu) return; }
  const z = zettel(n); halt.after(z); setTimeout(() => { const r = z.getBoundingClientRect(); if (r.bottom > innerHeight - 70 || r.top < 0) z.scrollIntoView({block: 'center', behavior: ruhig.matches ? 'auto' : 'smooth'}); }, neu ? 620 : 60);
}
const spuren = f => `<span class="pfsp" aria-hidden="true">${[1, 2, 3].map(n => `<b class="${D[f].includes(n) ? 'an' : ''}">${PFOTE}</b>`).join('')}</span>`;
function zettel(n){
  const t = L(), f = t[G.fall], z = document.createElement('div'), voll = D[G.fall].length === 3; z.className = 'pfn'; z.setAttribute('role', 'status');
  z.innerHTML = `<p class="pfz">${esc(f[n])}</p><small class="pfr">${t.rand}${spuren(G.fall)}</small>` + (voll ? `<div class="pfw1"><small>${t.wahr}</small><p>${esc(f[4])}</p></div>${D.name ? '' : taufe()}` : '');
  return z;
}
const taufe = () => { const t = L(); return `<form class="pft"><label>${t.frag}<input maxlength="16" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="${esc(t.feld)}"></label><button>${t.ok}</button></form>`; };
document.addEventListener('submit', e => { const f = e.target.closest('.pft'); if (!f) return; e.preventDefault(); e.stopPropagation(); const v = f.querySelector('input').value.replace(/[^\p{L}\p{M}\p{N} .'’\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16); if (!v) return f.querySelector('input').focus();
  D.name = v; sichern(); miau(); const p = document.createElement('p'); p.className = 'pfg'; p.innerHTML = mitN(L().getauft); f.replaceWith(p); document.querySelectorAll('.pfk.da').forEach(k => k.setAttribute('aria-label', v));
  if (p.closest('#pfA')) setTimeout(archiv, 2600); else archiv(); });

/* ---------- im Archiv: erst nach dem ersten Fund ---------- */
function archiv(){
  const a = document.querySelector('#arch'); if (!a || !G) return; const da = Object.keys(WO).filter(f => D[f].length), alt = a.querySelector('#pfA'); if (!da.length){ if (alt) alt.remove(); return; }
  const t = L(), voll = Object.keys(WO).filter(f => D[f].length === 3), satz = voll.length === 4 ? t.c4 : da.length > 1 ? t.c3 : voll.length ? t.c2 : t.c1;
  const el = document.createElement('section'); el.id = 'pfA'; el.className = 'pfa';
  el.innerHTML = `<div class="pfreg"><img src="${ORT}regal.webp" alt="" loading="lazy"></div><div class="pfab"><b class="pfti">${D.name ? mitN(t.titelN) : t.titel}</b><q>${esc(satz)}</q><small>${t.clara}</small>
    <details${offen ? ' open' : ''}><summary>${t.notiz}</summary>${da.map(f => `<h4>${esc(t[f][0])}${spuren(f)}</h4>${D[f].map(n => `<p class="pfz">${esc(t[f][n])}</p>`).join('')}${D[f].length < 3 ? `<p class="pfno">${D[f].length === 2 ? t.noch1 : t.noch2}</p>` : `<div class="pfw1"><small>${t.wahr}</small><p>${esc(t[f][4])}</p></div>`}`).join('')}${da.length < 4 ? `<p class="pfno">${t.woanders}</p>` : ''}${D.name ? `<button type="button" class="pfneu">${t.neu}</button>` : voll.length ? taufe() : ''}</details></div>`;
  if (alt) alt.replaceWith(el); else a.append(el);
  const img = el.querySelector('img'), w = {x: .505, y: .672, h: .36, li: 'brightness(.95) sepia(.2)', du: 1}, k = katzeBau(w, 0); k.classList.add('da'); k.setAttribute('aria-label', D.name || t.kat); img.parentNode.append(k); img._pf = {el: k, w};
  const los = () => setze(img, k, w); if (img.complete && img.naturalWidth) los(); else img.addEventListener('load', los, {once: true}); if (RO) RO.observe(img);
  k.addEventListener('click', e => { e.stopPropagation(); miau(); });
  const d = el.querySelector('details'); d.addEventListener('toggle', () => { offen = d.open; });
  const nb = el.querySelector('.pfneu'); if (nb) nb.addEventListener('click', e => { e.stopPropagation(); nb.outerHTML = taufe(); const i = d.querySelector('.pft input'); i.value = D.name; i.focus(); });
}

const CSS = `
.pfw{position:relative;overflow:hidden;border-radius:12px;margin-bottom:14px}.pfw>.shimg{margin-bottom:0;display:block}
.pfk{position:absolute;left:0;top:0;width:0;height:0;margin:0;padding:0;border:0;background:none;transform-origin:0 0;z-index:2;cursor:default;-webkit-tap-highlight-color:transparent}
.pfk.da{cursor:pointer}.pfk[hidden]{display:none!important}
.pfk::before{content:"";position:absolute;left:calc(-75px - var(--tz,0px));top:calc(-200px - var(--tz,0px));width:calc(150px + 2*var(--tz,0px));height:calc(205px + var(--tz,0px));border-radius:40%}
.pfk>*{position:absolute;pointer-events:none}
.pfs{left:-108px;top:-16px;width:206px;height:30px;background:radial-gradient(closest-side,#000b,#0000);opacity:.75}
.pfb{left:${-B.fx}px;top:${-B.fy}px;width:${B.b}px;height:${B.h}px;background-size:${B.b * B.s}px auto;filter:brightness(.16) saturate(.4);opacity:var(--du,.85);transition:filter .9s ease,opacity .5s ease}
.pfk i{margin:${-B.fy}px 0 0 ${-B.fx}px;width:var(--auge,5px);height:var(--auge,5px);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(#f4ee9a 30%,#c9bd4d 75%);box-shadow:0 0 calc(var(--auge)*1.1) #e6d9668c;animation:pfzu 6.4s var(--w,0s) infinite;transition:opacity .5s}
.pfk.da .pfb{filter:var(--li);opacity:1;animation:pfl 4s steps(1) infinite}.pfk.da .pfs{opacity:1}.pfk.da i{opacity:0}
.pfk:focus-visible::before{outline:3px solid #e9b949}
@keyframes pfzu{0%,55%,61%,66%,100%{transform:translate(-50%,-50%) scaleY(1)}58%,63.5%{transform:translate(-50%,-50%) scaleY(.06)}}
@keyframes pfl{${Array.from({length: 46}, (_, j) => { const i = j < 24 ? j : 46 - j; return `${(j / 46 * 100).toFixed(2)}%{background-position:${-(i % 6) * B.b}px ${-Math.floor(i / 6) * B.h}px}`; }).join('')}}
.pfn{position:relative;box-sizing:border-box;width:calc(100% - 4px);max-width:600px;margin:12px auto 18px;padding:15px 16px 13px;background:#e9dfc8;color:#2f2a2c;border-radius:3px 10px 4px 12px;box-shadow:0 8px 22px #0009;transform:rotate(-.5deg);animation:pfauf .5s .25s ease backwards;overflow-wrap:break-word;hyphens:manual}
.pfz{margin:0;font:italic 400 1.15em/1.5 "Playfair Display",Georgia,serif;color:#45434a}
.pfr{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:9px;font:400 12.5px/1.35 "Special Elite",monospace;color:#6b5a50}
.pfsp{display:inline-flex;gap:5px;flex:none}.pfsp b{width:17px;height:17px;opacity:.2}.pfsp b.an{opacity:1}.pfsp b:nth-child(2){transform:translateY(-3px) rotate(9deg)}.pfsp svg{width:100%;height:100%;display:block;fill:currentColor}
.pfw1{margin-top:13px;padding-top:12px;border-top:1px solid #2f2a2c33}.pfw1 small{display:block;font:400 12.5px "Special Elite",monospace;color:#a02a20;margin-bottom:5px}.pfw1 p{margin:0;font:400 1em/1.5 Inter,sans-serif}
.pft{margin-top:14px;padding-top:12px;border-top:1px solid #2f2a2c33;display:flex;flex-wrap:wrap;gap:10px}.pft label{flex:1 1 100%;font:600 .98em/1.4 Inter,sans-serif}.pft input{display:block;width:100%;box-sizing:border-box;margin-top:9px;min-height:46px;padding:8px 12px;border:1px solid #2f2a2c66;border-radius:8px;background:#fffaf0;color:#2f2a2c;font:italic 400 19px "Playfair Display",Georgia,serif}
.pft button,.pfneu{min-height:46px;padding:8px 18px;border-radius:99px;border:1px solid #2f2a2c;background:#2f2a2c;color:#f3ebe1;font:600 15px Inter,sans-serif}
.pfg{margin:13px 0 0;padding-top:12px;border-top:1px solid #2f2a2c33;font:italic 400 1.08em/1.5 "Playfair Display",Georgia,serif}
.pfa{margin-top:14px;border-radius:18px;border:1px solid var(--line,#412c3c);background:linear-gradient(180deg,#22161f,#160e15);color:var(--ink,#f3ebe1);overflow:hidden}
.pfreg{position:relative;overflow:hidden}.pfreg img{display:block;width:100%;aspect-ratio:16/8;object-fit:cover;object-position:50% 58%}
.pfab{padding:14px 16px 16px}.pfti{display:block;font:700 1.25em/1.25 "Playfair Display",serif;margin-bottom:8px;overflow-wrap:break-word}.pfab q{display:block;font:italic 16px/1.5 "Playfair Display",serif}.pfab>small{display:block;margin-top:6px;color:var(--mute,#b5a3a9);font-size:12.5px}
.pfa details{margin-top:12px;border-top:1px solid var(--line,#412c3c);padding-top:4px}.pfa summary{overflow:hidden;min-height:44px;display:flex;align-items:center;font-weight:600;cursor:pointer}.pfa summary::after{content:"›";margin-left:auto;width:20px;height:20px;font-size:22px;line-height:18px;text-align:center;transform:rotate(90deg)}.pfa details[open] summary::after{transform:rotate(-90deg)}
.pfa h4{display:flex;justify-content:space-between;align-items:center;gap:12px;margin:14px 0 8px;font:400 14px "Special Elite",monospace;color:var(--gold,#e9b949)}.pfa .pfz{color:inherit;margin:0 0 9px;font-size:16px}.pfno{margin:8px 0 0;color:var(--mute,#b5a3a9);font-size:14px}
.pfa .pfw1,.pfa .pft,.pfa .pfg{border-color:#ffffff22}.pfa .pfw1 small{color:#ff8a78}.pfneu{margin-top:14px;background:none;color:inherit;border-color:#ffffff44}
.big .pfab q,.big .pfa .pfz,.big .pfz{font-size:19px}.big .pfr,.big .pfno{font-size:15px}
@keyframes pfauf{from{opacity:0;transform:translateY(-8px) rotate(-.5deg)}}
@media(prefers-reduced-motion:reduce){.pfk *,.pfn{animation:none!important}}`;

let raf = 0;
window.tfPfote = {
  an(g){ if (G || !g || !WO[g.fall]) return; G = g; const st = document.createElement('style'); st.textContent = CSS; document.head.append(st); abgleich();
    const los = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; suche(); const a = document.querySelector('#arch'); if (a && a.firstChild && !a.querySelector('#pfA')) archiv(); }); };
    const mo = new MutationObserver(los); for (const q of ['#p-ort', '#shBody', '#arch']){ const e = document.querySelector(q); if (e) mo.observe(e, {childList: true}); } los(); },
  stand: () => JSON.parse(JSON.stringify(lade())), orte: WO
};
if (window.tfPfoteWartet) window.tfPfote.an(window.tfPfoteWartet);
})();
