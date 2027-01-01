/* motor.js: gesprochene Geheimsprachen. TFMotor.sprich(art, text) übersetzt, TFMotor.teile(art, text) sagt dazu, welche Silben eingeschoben sind,
   TFMotor.lies(art, text) übersetzt zurück, TFMotor.laut(art, text) schreibt so, wie eine Gerätestimme es richtig vorliest. */
(function (w) {
  'use strict';
  const A = '\uE000', Z = '\uE001';                                     /* Marken um eingeschobene Silben, nie sichtbar */
  const gross = c => c !== c.toLowerCase(), klein = s => s.toLowerCase(), Kopf = s => s.charAt(0).toUpperCase() + s.slice(1);
  const caps = s => s.length > 1 && s === s.toUpperCase() && s !== s.toLowerCase();
  const woerter = (t, f) => t.replace(/[\p{L}\p{M}]+(?:[’'][\p{L}\p{M}]+)*/gu, f);
  const OHNE = { à: 'a', á: 'a', è: 'e', é: 'e', ì: 'i', í: 'i', î: 'i', ò: 'o', ó: 'o', ù: 'u', ú: 'u' };
  const ohne = s => s.replace(/[àáèéìíòóùú]/gi, x => gross(x) ? OHNE[klein(x)].toUpperCase() : OHNE[klein(x)]);

  /* ---------- Deutsch: Löffelsprache (lew), B-Sprache, Hühnersprache, Räubersprache ---------- */
  const DE_V = 'äu|au|eu|ei|ai|ay|ey|ie|aa|ee|oo|[aeiouyäöü]';
  const DE_AUS = [
    [/^([bg]e)(?=inhalt|irr|impf|urteil|unruh|urlaub|urkund|ein|eil|eich|eid|end|eng|ehr|erb|erd|ebn|eck|eif)/i, '$1|'],
    [/^((?:fam|pet?ers)?il|lin|fer|ital|span|belg|as|mater|ser|akt|stud|(?:kom|trag)öd|lil|pat|hyg|kl)i(?=e(?!r(?:t|en|ung)?$|ge|b))/i, '$1i|'],
    [/(famil|petersil)i(?=e)/i, '$1i|'], [/(mus|lyz)e(?=um)/i, '$1e|'], [/(il)ä(?=um)/i, '$1ä|'], [/(matth)ä(?=us)/i, '$1ä|'], [/^(na|mosa|ukra)(?=i)/i, '$1|'], [/^(ko)(?=o[pr])/i, '$1|']
  ];
  const de = f => t => woerter(t, wort => {
    let x = wort; DE_AUS.forEach(([a, b]) => { x = x.replace(a, b); });
    const g = caps(wort);
    return x.replace(/([qQ])([uU])/g, (m, q, u) => q + (u === 'u' ? '\u0001' : '\u0002')).replace(new RegExp(DE_V, 'gi'), (v, i, s) =>
      klein(v) === 'y' && i === 0 && /[aeiouäöü]/i.test(s[1] || '') ? v : v + A + (g ? f(klein(v)).toUpperCase() : f(klein(v))) + Z
    ).replace(/\u0001/g, 'u').replace(/\u0002/g, 'U').replace(/\|/g, '');
  });
  const raeuber = t => woerter(t, wort => wort.replace(/[bcdfghjklmnpqrstvwxzß]/gi, c => c + A + (caps(wort) ? ('o' + klein(c)).toUpperCase() : 'o' + klein(c)) + Z));

  /* ---------- Englisch: Pig Latin; Ubbi Dubbi (ub) und Gibberish (idig) vor jedem gesprochenen Vokal ---------- */
  const pigTeile = wort => { const m = wort.match(/^(?:[^aeiouy]*qu|y(?=[aeiou])|[^aeiouy]*)/i)[0]; return m.length === wort.length ? ['', wort] : [m, wort.slice(m.length)]; };
  const pig = t => woerter(t, wort => {
    const [an, rest] = pigTeile(wort), g = caps(wort), r = klein(rest) + A + klein(an || 'w') + 'ay' + Z;
    return g ? r.toUpperCase() : gross(wort[0]) ? Kopf(r) : r;
  });
  const EN_V = 'eau|io(?=n)|ough|augh|igh|eigh|ee|ea|oo|ou|ow|oi|oy|ai|ay|au|aw|ei|ey|ie|oa|oe|ue(?![a-z])|ui|[aeiouy]';
  const enStumm = k => {                                                  /* stummes e, es, ed am Ende */
    const m = k.match(/[^aeiouy](es|ed|e)$/);
    if (!m || !/[aeiouy].*[^aeiouy](?:es|ed|e)$/.test(k) || /[^aeiouy]le$/.test(k)) return '';
    if ((m[1] === 'ed' && /[td]ed$/.test(k)) || (m[1] === 'es' && /(?:s|x|z|ch|sh|c|g)es$/.test(k))) return '';
    return m[1];
  };
  const en = silbe => t => woerter(t, wort => {
    const stumm = enStumm(klein(wort)), rumpf = wort.slice(0, wort.length - stumm.length), g = caps(wort);
    const r = rumpf.replace(new RegExp(EN_V, 'gi'), (v, i) => {
      const vor = klein(rumpf[i - 1] || ''), nach = klein(rumpf[i + v.length] || ''), k = klein(v);
      if (vor === 'q' && k[0] === 'u') return k.length > 1 ? v[0] + A + silbe + Z + k.slice(1) : v;
      if (k === 'y' && i === 0 && /[aeiou]/.test(nach)) return v;
      return A + (i === 0 && gross(v[0]) ? Kopf(silbe) : silbe) + Z + k;
    }) + stumm;
    return g ? r.toUpperCase() : r;
  });

  /* ---------- Französisch: Javanais (av) vor jedem gesprochenen Vokal; Langue de feu: nach jeder Silbe f und ihr Vokal ---------- */
  const FR_V = 'oui(?!l)|eaux|eau|œu|oeu|uei(?=l)|aî|ai|ei|au|eu|eû|ou|où|oû|oi|oî|ui|ay|oy|ey|[aeiouyàâäéèêëîïôöùûüœæ]', FR_L = /[aeiouyàâäéèêëîïôöùûüœæ]/i;
  const EINZEL = /^(?:le|de|je|me|te|se|ne|ce|que|les|des|mes|tes|ses|ces|es)$/;
  const frKurz = t => t.replace(/(?<![\p{L}])([cdjlmnst]|qu|jusqu|lorsqu|puisqu)[’'](?=\p{L})/giu, '$1’\u0003');            /* l’, d’, qu’ … bleiben für sich */
  const frStumm = (k, davor) => {
    if (EINZEL.test(k)) return '';
    if (/ent$/.test(k) && k.length > 4 && /(?:^|[^\p{L}])(?:ils|elles|qui)\s+(?:(?:ne|se|y|en|les?|la|nous|vous|me|te|lui|leur)\s+|[ns]’\u0003?)*$/iu.test(davor)) return 'ent';
    const m = k.match(/es?$/); if (!m) return '';
    const rumpf = k.slice(0, -m[0].length); return /[aeiouyàâäéèêëîïôöùûüœæ]/.test(rumpf.replace(/^(.*[gq])u$/, '$1')) ? m[0] : '';
  };
  const frWort = f => t => frKurz(t).replace(/[\p{L}\p{M}]+/gu, (wort, pos, ganz) => /^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)$/i.test(wort) && ganz[pos + wort.length] === '’' ? wort : f(wort, ganz.slice(0, pos))).replace(/\u0003/g, '');
  /* Vokalkerne eines Worts: [Anfang, Ende, Halbvokal davor]; stummes u nach q und g, ill nach Vokal bleiben Mitlaute */
  const frKerne = wort => {
    const re = new RegExp('^(?:' + FR_V + ')', 'i'), aus = []; let i = 0;
    while (i < wort.length) {
      const vor = klein(wort[i - 1] || ''), c = klein(wort[i]), n = klein(wort[i + 1] || '');
      if (c === 'u' && ((vor === 'q' && n) || (vor === 'g' && /[eéèêiîy]/.test(n) && !/^ueil/i.test(wort.slice(i))))) { i++; continue; }
      if (c === 'i' && /[aeouœ]/.test(vor) && !(vor === 'u' && /[qg]/i.test(wort[i - 2] || '')) && /^i(?:ll|l$)/i.test(wort.slice(i))) { i += 2; continue; }
      if (c === 'y' && i === 0 && /[aeiou]/.test(n)) { i++; continue; }
      const m = wort.slice(i).match(re); if (!m) { i++; continue; }
      if (c === 'i' && m[0].length === 1 && /[aeoéèê]/.test(n)) { const v = wort.slice(i + 1).match(re); aus.push([i, i + 1 + v[0].length]); i += 1 + v[0].length; continue; }
      aus.push([i, i + m[0].length]); i += m[0].length;
    }
    return aus;
  };
  const frVor = silbe => frWort((wort, davor) => {
    const k = klein(wort), stumm = frStumm(k, davor), rumpf = wort.slice(0, wort.length - stumm.length); let aus = '', p = 0;
    frKerne(rumpf).forEach(([a, b]) => {
      let vor = rumpf.slice(p, a), kern = klein(rumpf.slice(a, b)); const weich = /^[eiéèêëyîï]/.test(kern), g = a === 0 && gross(wort[0]);
      if (weich) vor = vor.replace(/c$/, 'ç').replace(/C$/, 'Ç').replace(/g$/i, m => m + 'e');
      aus += vor + A + (g ? Kopf(silbe) : silbe) + Z + kern; p = b;
    });
    return aus + rumpf.slice(p) + stumm;
  }), javanais = frVor('av');
  const FEU_AN = /^(?:bl|br|cl|cr|dr|fl|fr|gl|gr|pl|pr|tr|vr|ch|ph|th|gn)$/, ZU = /^(?:mer|fer|hier|hiver|amer|enfer|cher|super|ver)$/;
  const feuSilben = (wort, davor) => {                                    /* [Silbe, Zusatz] */
    const k = klein(wort), stumm = frStumm(k, davor), rumpf = wort.slice(0, wort.length - stumm.length), kerne = frKerne(rumpf), aus = []; let p = 0;
    kerne.forEach(([a, b], n) => {
      let e = rumpf.length;
      if (n < kerne.length - 1) {
        const c = klein(rumpf.slice(b, kerne[n + 1][0])), l = c.length;
        const an = l < 2 || /^ill/.test(c) ? l : /(?:qu|gu)$/.test(c) ? 2 : FEU_AN.test(c.slice(-2)) || c.slice(-1) === c.slice(-2, -1) ? 2 : 1; e = b + l - an;
      } else if (stumm && b < e) { const c = klein(rumpf.slice(b)), l = c.length; e = b + l - (l < 2 || /^ill/.test(c) ? l : /(?:qu|gu)$/.test(c) || FEU_AN.test(c.slice(-2)) || c.slice(-1) === c.slice(-2, -1) ? 2 : 1); }
      const silbe = rumpf.slice(p, e), rest = klein(rumpf.slice(b, e)); let v = klein(rumpf.slice(a, b)).replace(/^oui$/, 'i').replace(/^uei$/, 'eu').replace(/^iei$/, 'ei');
      const nas = /^[nm](?![nm])/.test(rest) && !(/^[aeiouyéèêàâîôû]/i.test(rumpf[b + 1] || '')) ? rest[0] : '';
      if (v === 'e' && !nas && rest) v = (n === kerne.length - 1 && !stumm && ((/^[rz]$/.test(rest) && !ZU.test(k)) || (EINZEL.test(k) && k !== 'es') || k === 'et')) ? 'é' : 'è';
      if (v.length === 2 && v[0] === 'i' && !nas) v = v[1] !== 'e' ? v : !rest || (/^[rdz]s?$/.test(rest) && n === kerne.length - 1 && !/^(?:hier|fiers?|tiers)$/.test(k)) ? 'é' : 'è';
      aus.push([silbe, 'f' + v + nas, rest]); p = e;
    });
    if (p < wort.length) aus.push([wort.slice(p), '', '']); return aus;
  };
  const feu = frWort((wort, davor) => feuSilben(wort, davor).map(([s, f]) => f ? s + A + f + Z : s).join(''));
  const feuLaut = frWort((wort, davor) => feuSilben(wort, davor).map(([s, f, rest]) => f ? s.slice(0, s.length - rest.length) + rest.replace(/^([lrnmcf]?)[bdgpstxz]+$/, '$1') + f : s).join('').replace(/^est/, 'è').replace(/^(?:et)(?=f)/, 'é'));

  /* ---------- Italienisch: hinter jedem Vokal f (oder s) und derselbe Vokal ---------- */
  const it = c => t => woerter(t, wort => wort.replace(/[aeiouàèéìíòóù]/gi, v => { const z = A + c + klein(v) + Z; return ohne(v) + (caps(wort) ? z.toUpperCase() : z); }));

  /* ---------- Spanisch: Jerigonza (p) oder Idioma de la efe; Doppellaute zählen als einer, der starke Vokal kommt wieder ---------- */
  const ES_V = '[iuü]?[aeoáéó](?:[iu](?![aeoáéó])|y(?![\\p{L}]))|uy(?![\\p{L}])|[iuü][aeoáéó]|[aeoáéó]|[íú]|iu|[uü]i|[iuü]|y(?![\\p{L}])';
  const stark = k => (k.match(/[aeoáéóíú]/) || [k.slice(-1)])[0].replace('y', 'i').replace('ü', 'u');
  const es = c => t => woerter(t, wort => wort.replace(/([qg])(u)(?=[eiéí])/gi, (m, q, u) => q + (u === 'u' ? '\u0001' : '\u0002')).replace(new RegExp(ES_V, 'giu'), v => {
    const z = A + c + stark(klein(v)) + Z; return ohne(v) + (caps(wort) ? z.toUpperCase() : z);
  }).replace(/\u0001/g, 'u').replace(/\u0002/g, 'U'));

  const ART = {
    loeffel: de(v => 'lew' + v), b: de(v => 'b' + v), huehner: de(v => 'h' + v + 'def' + v), raeuber,
    pig, ubbi: en('ub'), gib: en('idig'), javanais, feu,
    farfallino: it('f'), esse: it('s'), jerigonza: es('p'), efe: es('f')
  };
  const roh = s => s.replace(/[\uE000\uE001]/g, '');

  /* ---------- Zurück ---------- */
  const wieder = (t, vokale, mitte) => t.replace(new RegExp('(' + vokale + ')' + mitte, 'giu'), '$1');
  const deZ = (a, e) => t => t.replace(new RegExp('(' + DE_V + ')' + a + '\\1' + (e ? e + '\\1' : ''), 'gi'), '$1');
  const itZ = c => t => t.replace(new RegExp('([aeiou])' + c + '([aeiouàèéìíòóù])', 'gi'), (m, v, x) => ohne(klein(x)) === klein(v) ? (gross(v) && x !== ohne(x) ? x.toUpperCase() : x === ohne(x) ? v : x) : m);
  const esZ = c => t => t.replace(/([qg])(u)(?=[eiéí])/gi, (m, q, u) => q + (u === 'u' ? '\u0001' : '\u0002')).replace(new RegExp('(' + ES_V.replace(/\(\?!\[\\p\{L\}\]\)/g, '') + ')' + c + '([aeiouáéíóú])', 'giu'), (m, v, x) => {
    if (klein(ohne(x)) !== stark(klein(v))) return m; if (x === ohne(x)) return v; const i = klein(v).lastIndexOf(klein(ohne(x))); return i < 0 ? m : v.slice(0, i) + (gross(v[i]) ? x.toUpperCase() : x) + v.slice(i + 1);
  }).replace(/\u0001/g, 'u').replace(/\u0002/g, 'U');
  const enZ = silbe => t => t.replace(new RegExp(silbe + '(?=[aeiouy])', 'gi'), (m, i, s) => gross(m[0]) ? '\u0004' : '').replace(/\u0004(.)/g, (m, c) => c.toUpperCase());
  const frZ = silbe => t => t.replace(new RegExp(silbe + '(' + FR_V + ')', 'gi'), (m, v) => gross(m[0]) ? Kopf(v) : v).replace(/ç(?=[eiéèêyî])/g, 'c').replace(/Ç(?=[eiéèêyî])/g, 'C').replace(/ge(?=[eiéèêyî])/g, 'g');
  const PIG_AN = /(?:squ|qu|sch|scr|shr|spl|spr|str|thr|chr|phr|bl|br|ch|cl|cr|dr|dw|fl|fr|gh|gl|gn|gr|kn|kl|kr|ph|pl|pr|ps|rh|sc|sh|sk|sl|sm|sn|sp|st|sw|th|tr|tw|wh|wr|[b-df-hj-np-tv-z])$/;
  /* Zurücklesen ist mehrdeutig: allscay kann „calls“ oder „scall“ sein. Die Grundregel nimmt je Endung den häufigeren Wortanfang, pig.js liefert bei Bedarf die Wörter nach, bei denen sie danebenläge. */
  const PIG_KURZ = { sc: 1, sch: 2, scr: 2, sh: 2, sl: 1, sm: 1, sn: 1, sp: 1, spl: 2, spr: 2, dr: 1, gr: 1, gl: 1, gn: 1, kl: 1, kr: 1, rh: 1, gh: 1 };
  const PIG_ENDE = new Set(('b c d f g h k l m n p r s t w x z ng rs st ns nt ts ls ss nts ngs sts ps ds nd ms ck sh nds cks cs rd ll ws lls ct rds sm cts rt rts ght gs rn th rk ld ks nk bs wn ths ch lt nks rm rns rks ghts ff lds rms tch mp mps ffs lts ft wns pt fs nch fts sms gh lk pts lks sk sks lf gn rch wl wls nth ghs gns mb rth nths rl rls rb mbs lms rbs lm rps rths rp nct ph phs sp sps mpt mn rst tt zz rf lp rsts rfs mpts lth lps lch xt dth ncts lfs wk wks').split(' ').concat(''));
  let ausnahmen = null;
  function pigWort(r) {                                                    /* r: das Wort ohne „ay“ am Ende */
    const kand = [], vokal = /^[aeiou]/.test(r); let x = '';
    for (let n = 1; n <= 4 && n < r.length; n++) { const an = r.slice(-n), m = /^[^aeiou]+$|^s?qu$/.test(an) && an.match(PIG_AN); if (m && m[0] === an) kand.push(an + r.slice(0, -n)); }
    if (ausnahmen) { const da = kand.find(k => ausnahmen.has(k)); if (da) return da; }
    if (vokal && /[wy]$/.test(r)) return r.slice(0, -1);                    /* appleway, bei manchen auch appleyay */
    for (let n = 4; n && !x; n--) { const an = r.slice(-n); if (kand.includes(an + r.slice(0, -n))) for (const m of [PIG_KURZ[an] || n, n, 1]) { const w = r.slice(-m) + r.slice(0, -m); if (!x && kand.includes(w) && PIG_ENDE.has(w.match(/[^aeiouy]*$/)[0])) x = w; } }
    return x || kand[kand.length - 1] || '';
  }
  const pigZ = t => woerter(t, wort => { const k = klein(wort); if (!/ay$/.test(k) || k.length < 3) return wort; const x = pigWort(k.slice(0, -2)); return !x ? wort : caps(wort) ? x.toUpperCase() : gross(wort[0]) ? Kopf(x) : x; });
  const FEU_K = '(?:oui(?!l)|uei|ieu|iei|iai|iau|i[eéèaou]|' + FR_V + ')';
  const feuZ = t => t.replace(new RegExp('(' + FEU_K + ')(i?[^aeiouyàâäéèêëîïôöùûüœæ\\s’\']*?)f(' + FEU_K + ')([nm](?![aeiouyàâéèêîôû]))?', 'gi'), (m, v, c, x, n, pos, ganz) => {
    const a = klein(v), b = klein(x), z = n && klein(c[0] || '') !== klein(n) ? n : ''; if (a === 'i' && /^i[eéèa]/.test(b)) return v + c + x.slice(1) + (n || ''); return a === b || a === 'i' + b || (/^i?e$/.test(a) && /^[éè]$/.test(b)) || (a === 'ui' && b === 'i' && /[qg]/i.test(ganz[pos - 1] || '')) || (a === 'oui' && b === 'i') || (a === 'uei' && b === 'eu') || (a === 'ie' && b === 'ei') || (a.slice(-1) === b.slice(-1) && /^i/.test(a)) ? v + c + z : m;
  });
  const LIES = {
    loeffel: deZ('lew'), b: deZ('b'), huehner: deZ('h', 'def'), raeuber: t => t.replace(/([bcdfghjklmnpqrstvwxzß])o\1/gi, '$1'),
    pig: pigZ, ubbi: enZ('ub'), gib: enZ('idig'), javanais: frZ('av'), feu: feuZ, farfallino: itZ('f'), esse: itZ('s'), jerigonza: esZ('p'), efe: esZ('f')
  };

  /* ---------- Rückwärts und die eigene Silbe ---------- */
  const zeichen = t => w.Intl && Intl.Segmenter ? [...new Intl.Segmenter().segment(t)].map(x => x.segment) : Array.from(t);
  ART.rueck = LIES.rueck = t => zeichen(t).reverse().join('');
  /* Deutsch, Italienisch, Spanisch: hinter dem Vokal, danach der Vokal noch einmal (vorn und hinten ein Mitlaut). Englisch, Französisch: vor jedem Vokal (vorn ein Selbstlaut, hinten ein Mitlaut) */
  const MIT = '[bcdfghjklmnpqrstvwxyzßçñ]', VOK = '[aeiouyäöüàâéèêëîïôùû]', SILBE = { hinter: new RegExp('^' + MIT + '(?:[a-zäöüßçñ]{0,3}' + MIT + ')?$', 'i'), vor: new RegExp('^' + VOK + '[a-zàâéèêëîïôùûç]{0,3}' + MIT + '$', 'i') };
  const vorn = l => l === 'en' || l === 'fr';
  function eigen(l, s) {
    s = klein(String(s || '')).trim(); if (!SILBE[vorn(l) ? 'vor' : 'hinter'].test(s) || /[qh]$/.test(s) && s.length > 1 && !/[cst]h$/.test(s)) return false;
    ART.eigen = { de: de(v => s + v), en: en(s), fr: frVor(s), it: it(s), es: es(s) }[l]; LIES.eigen = { de: deZ, en: enZ, fr: frZ, it: itZ, es: esZ }[l](s); return true;
  }

  /* ---------- Zum Vorlesen: nur dort anders, wo eine Gerätestimme das Schriftbild falsch läse ---------- */
  const pigLaut = t => woerter(t, wort => {
    const [an, rest] = pigTeile(klein(wort)); let r = rest, a = an || 'w';
    if (/^c$/.test(a)) a = /^[eiy]/.test(r) ? 's' : 'k'; else if (/^sc$/.test(a) && /^[eiy]/.test(r)) a = 's';
    a = a.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^wh$/, /^o/.test(r) ? 'h' : 'w').replace(/^gn/, 'n').replace(/^ph/, 'f').replace(/^gh/, 'g').replace(/^chr/, 'kr').replace(/qu$/, 'kw').replace(/^x/, 'z');
    if (/^the$/i.test(wort)) r = 'uh';
    return r + '-' + a + 'ay';
  });
  w.TFMotor = {
    arten: Object.keys(ART).filter(x => x !== 'rueck'), eigen, sprich: (art, t) => roh(ART[art](t)),
    teile: (art, t) => ART[art](t).split(/(\uE000[^\uE001]*\uE001)/).filter(Boolean).map(s => s[0] === A ? [s.slice(1, -1), 1] : [s, 0]),
    lies: (art, t) => LIES[art](t), laut: (art, t) => art === 'pig' ? pigLaut(t) : art === 'feu' ? feuLaut(t) : art === 'rueck' ? klein(ART.rueck(t)).replace(/ß/g, 'ss') : roh(ART[art](t)),
    woerter: liste => { ausnahmen = new Set(liste); }
  };
})(typeof window === 'undefined' ? globalThis : window);
/* Geheimsprachen (tools/themen.py sprache()): gemeinsame Helfer. Davor steht motor.js, danach folgen Stimme, Übersetzer, Klappenschrank, Nachtschicht und der Rest der Seite. */
window.TFSprache = (() => {
  'use strict';
  const daten = document.getElementById('sprache-daten'), M = window.TFMotor; if (!daten || !M) return null;
  const $ = (s, o) => (o || document).querySelector(s), $$ = (s, o) => [...(o || document).querySelectorAll(s)], D = JSON.parse(daten.textContent), l = D.l, ORT = document.currentScript.src.replace(/[^/]*$/, ''), html = document.documentElement;
  const an = (e, t, f, o) => e && e.addEventListener(t, f, o), setze = (t, w) => t.replace(/\{(\w+)\}/g, (x, k) => w[k] == null ? x : w[k]), klemme = (v, a, b) => Math.max(a, Math.min(b, v)), warte = ms => new Promise(r => setTimeout(r, ms));
  const neu = (t, k, x) => { const e = document.createElement(t); if (k) e.className = k; if (x != null) e.textContent = x; if (t === 'button') e.type = 'button'; return e; }, melde = (e, t) => { if (e) e.textContent = t || ''; };
  const knopf = (t, k, f) => { const b = neu('button', k, t); if (f) an(b, 'click', f); return b; }, absatz = (t, k) => neu('p', k, t);
  const ruhig = () => matchMedia('(prefers-reduced-motion:reduce)').matches, dichte = n => Math.min(window.devicePixelRatio || 1, n || 2), hin = (e, b) => e.scrollIntoView({ block: b || 'start', behavior: ruhig() ? 'auto' : 'smooth' });
  const zaehl = (a, w) => { try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Geheimsprachen', a, l + (w ? ' ' + w : '')]); } catch (e) {} };
  const lager = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, merken = (k, w) => { try { if (w == null) localStorage.removeItem(k); else localStorage.setItem(k, w); } catch (e) {} };
  const inSicht = (e, f, rand) => { const o = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: rand || '300px 0px' }); o.observe(e); return o; };

  /* ---------- Verschicken und Speichern ---------- */
  const dicht = t => { let b = ''; new TextEncoder().encode(t).forEach(z => { b += String.fromCharCode(z); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, klar = t => { const b = atob(t.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); };
  async function kopiere(t) { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const x = neu('textarea', 'nurhoer'); x.value = t; document.body.append(x); x.select(); let g = false; try { g = document.execCommand('copy'); } catch (f) {} x.remove(); return g; } }
  function speichere(b, n) { const a = neu('a'), u = URL.createObjectURL(b); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  /* 'geteilt', 'kopiert', '' nach Abbruch, oder die Adresse selbst, wenn beides nicht geht */
  async function teile(t, u) { if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text: t, url: u }); return 'geteilt'; } catch (e) { if (e.name === 'AbortError') return ''; } } return await kopiere(u) ? 'kopiert' : u; }
  const skript = {}; const lade = n => skript[n] || (skript[n] = new Promise((gut, schlecht) => { const s = neu('script'); s.src = ORT + n + '.js?v=' + ((D.v || {})[n] || 1); s.onload = gut; s.onerror = () => { skript[n] = null; s.remove(); schlecht(new Error(n)); }; document.head.append(s); }));

  /* ---------- Übersetzte Sätze zeigen: Wörter einzeln, eingeschobene Silben heller ---------- */
  function zeige(ziel, art, text) {
    const teile = M.teile(art, text), f = document.createDocumentFragment(); let wort = null; ziel.lang = D.spr[art] || l;
    const auf = () => { if (!wort) { wort = neu('span', 'sp-w'); f.append(wort); } return wort; };
    for (const [s, ein] of teile) for (const x of s.split(/(\s+)/)) { if (!x) continue; if (/^\s+$/.test(x)) { wort = null; f.append(x); } else if (ein) auf().append(neu('i', '', x)); else auf().append(x); }
    ziel.replaceChildren(f);
  }

  /* ---------- Gehörtes vergleichen: Groß- und Kleinschreibung, Akzente und Satzzeichen zählen nicht, ein Tippfehler je längeres Wort ist erlaubt ---------- */
  const ZAHL = { de: { 12: 'zwolf', 20: 'zwanzig', 40: 'vierzig', 7: 'sieben', 6: 'sechs' }, en: { 12: 'twelve', 20: 'twenty', 40: 'forty', 7: 'seven', 6: 'six' }, fr: { 12: 'douze', 20: 'vingt', 40: 'quarante', 7: 'sept', 6: 'six' }, it: { 12: 'dodici', 20: 'venti', 40: 'quaranta', 7: 'sette', 6: 'sei' }, es: { 12: 'doce', 20: 'veinte', 40: 'cuarenta', 7: 'siete', 6: 'seis' } }[l];
  const glatt = t => t.toLowerCase().replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/ae(?=[^aeiou]|$)/g, l === 'de' ? 'a' : 'ae').replace(/oe(?=[^aeiou]|$)/g, l === 'de' ? 'o' : 'oe').replace(/ue(?=[^aeiou]|$)/g, l === 'de' ? 'u' : 'ue').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´]/g, l === 'en' ? '' : ' ').replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\b\d+\b/g, z => ZAHL[z] || z).replace(/\s+/g, ' ').trim();
  function abstand(a, b) { if (Math.abs(a.length - b.length) > 2) return 9; let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; }
  const gleich = (a, b) => a === b || Math.min(a.length, b.length) > 3 && abstand(a, b) <= (Math.max(a.length, b.length) > 8 ? 2 : 1);
  /* Lücke: eine der erlaubten Antworten steht da, auch mit Artikel oder in einem kurzen Satz */
  const trifft = (eingabe, antworten) => { const x = glatt(eingabe); if (!x) return false; const w = x.split(' '); return antworten.some(a => { const y = glatt(a), n = y.split(' ').length; if (gleich(x, y)) return true; if (w.length > n + 3) return false; for (let i = 0; i + n <= w.length; i++) if (gleich(w.slice(i, i + n).join(' '), y)) return true; return false; }); };
  /* Ganzer Satz: welche Wörter stimmen schon? */
  function vergleiche(eingabe, satz) { const soll = satz.match(/[\p{L}\p{N}’'-]+/gu) || [], habe = glatt(eingabe).split(' ').filter(Boolean); let da = 0; const gut = soll.filter(w => { const g = glatt(w).split(' '); const ok = g.every(x => { const i = habe.findIndex(h => gleich(h, x)); if (i < 0) return false; habe.splice(i, 1); return true; }); if (ok) da++; return ok; }); return { alle: da === soll.length || soll.length > 4 && da >= soll.length - 1 && habe.length < 2 && !!eingabe.trim(), gut }; }

  return { $, $$, D, M, l, ORT, html, an, setze, klemme, warte, neu, knopf, absatz, melde, ruhig, dichte, hin, zaehl, lager, merken, inSicht, dicht, klar, kopiere, speichere, teile, lade, zeige, glatt, gleich, trifft, vergleiche };
})();
/* Stimmen und Geräusche. Aufnahmen (D.ton) laufen durch ein Telefon aus Filtern, ohne Aufnahmen spricht die Stimme des Geräts, ohne beides bleibt die Mitschrift. Alle Geräusche sind berechnet, bis auf fünf, die es auf der Website schon gibt. */
(() => {
  'use strict';
  const S = window.TFSprache; if (!S) return;
  const { D, M, l, ORT, an, neu, warte, lager, merken } = S, TON = D.ton || {}, Z = D.zeilen, LAND = { de: 'de-DE', en: 'en-US', fr: 'fr-FR', it: 'it-IT', es: 'es-ES' };
  /* Ohne Aufnahmen: Tonhöhe und Tempo je Figur, damit man sie auseinanderhält */
  const ART = { vogt: [.95, .95], leni: [1.45, 1.08], trude: [1.15, 1], a: [.55, .9], b: [.85, 1.02], huber: [.4, .88], hubf: [1, 1.08], adler: [1.2, .95], wirtin: [.9, 1.12], magd: [1.3, .92], arzt: [.6, 1.05], baeck: [.75, 1.1], pfarr: [.5, .82], bahn: [.7, .98] };
  let c = null, aus = null, rausch = null, laut = null, direkt = null, telefon = null, el = null, strom = null, stille = lager('tf_sprache_still') === '1', aktiv = null, nr = 0;
  const cache = new Map();

  /* Ein stummer Ton, damit das eine Tonelement nach dem ersten Tippen auch auf dem iPhone weiterspielen darf */
  const LEER = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
  function bereit() {
    if (!c) { try {
      c = new (window.AudioContext || window.webkitAudioContext)(); aus = c.createGain(); aus.connect(c.destination); aus.gain.value = 1;
      rausch = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = rausch.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      el = new Audio(); el.preload = 'auto'; el.src = LEER; const q = c.createMediaElementSource(el); direkt = c.createGain(); telefon = c.createGain(); direkt.gain.value = 1; telefon.gain.value = 0;
      /* Telefon: schmales Band, leicht übersteuert */
      const hp = c.createBiquadFilter(), tp = c.createBiquadFilter(), mitte = c.createBiquadFilter(), zerr = c.createWaveShaper(), nach = c.createGain(); hp.type = 'highpass'; hp.frequency.value = 380; hp.Q.value = .8; tp.type = 'lowpass'; tp.frequency.value = 3100; tp.Q.value = .9; mitte.type = 'peaking'; mitte.frequency.value = 1500; mitte.gain.value = 5; mitte.Q.value = .8;
      const k = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; k[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } zerr.curve = k; nach.gain.value = 1.15; q.connect(direkt); direkt.connect(aus); q.connect(hp); hp.connect(tp); tp.connect(mitte); mitte.connect(zerr); zerr.connect(nach); nach.connect(telefon); telefon.connect(aus);
    } catch (e) { c = null; el = el || new Audio(); } }
    if (c && c.state === 'suspended') c.resume(); if (el && !laut) { laut = el.play(); if (laut && laut.catch) laut.catch(() => { laut = null; }); }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopp(); });

  /* ---------- Gerätestimme ---------- */
  const syn = window.speechSynthesis; let liste = []; const hole = () => { try { liste = syn ? syn.getVoices() : []; } catch (e) { liste = []; } }; hole(); if (syn && syn.addEventListener) syn.addEventListener('voiceschanged', hole);
  const passt = s => liste.filter(v => v.lang.replace('_', '-').toLowerCase().startsWith(s)); const wahl = s => { const p = passt(s); return p.find(v => v.localService && v.lang.replace('_', '-') === LAND[s]) || p.find(v => v.localService) || p.find(v => v.lang.replace('_', '-') === LAND[s]) || p[0] || null; };
  /* Android meldet Stimmen manchmal gar nicht und spricht trotzdem. Darum gilt nur dann „keine Stimme“, wenn Stimmen da sind, aber keine passende, oder wenn das Sprechen nicht anläuft. */
  const kannSprechen = s => !!syn && (!liste.length || passt(s).length > 0);
  function geraet(text, s, o) {
    return new Promise(gut => {
      if (!kannSprechen(s)) return gut('stumm'); const ich = nr, saetze = text.match(/[^.!?…]+[.!?…]*\s*/g) || [text]; let i = 0, wort0 = 0, lief = false, uhr = 0;
      const zu = w => { clearTimeout(uhr); if (aktiv === ende) aktiv = null; gut(w); }, ende = () => { try { syn.cancel(); } catch (e) {} zu('stopp'); }; aktiv = ende;
      const naechster = () => {
        if (ich !== nr) return zu('stopp'); if (i >= saetze.length) return zu('ende'); const t = saetze[i++], u = new SpeechSynthesisUtterance(t), v = wahl(s); if (v) u.voice = v; u.lang = v ? v.lang : LAND[s]; u.rate = S.klemme((o.tempo || 1) * (o.art ? o.art[1] : .95), .3, 1.6); u.pitch = o.art ? o.art[0] : 1; const basis = wort0; wort0 += (t.match(/\S+/g) || []).length;
        u.onstart = () => { lief = true; clearTimeout(uhr); if (o.los) { o.los(); o.los = null; } }; u.onboundary = e => { if (o.wort && ich === nr && (!e.name || e.name === 'word')) o.wort(basis + (t.slice(0, e.charIndex).match(/\S+(?=\s)/g) || []).length); }; u.onend = naechster; u.onerror = e => { if (ich !== nr) return zu('stopp'); zu(lief ? 'ende' : 'stumm'); }; syn.speak(u); clearTimeout(uhr); if (!lief) uhr = setTimeout(() => { if (!lief) { try { syn.cancel(); } catch (e) {} zu('stumm'); } }, 2600);
      };
      /* Chrome verschluckt einen Satz, der direkt auf ein Abbrechen folgt. Ohne laufende Stimme sofort sprechen, das iPhone verlangt es im selben Tippen. */
      if (syn.speaking || syn.pending) { try { syn.cancel(); } catch (e) {} setTimeout(naechster, 70); } else naechster();
    });
  }

  /* ---------- Aufnahme ---------- */
  const clip = id => { if (!cache.has(id)) cache.set(id, fetch(ORT + l + '/' + id + '.mp3?v=' + (TON._v || 1)).then(r => { if (!r.ok) throw new Error(id); return r.blob(); }).then(b => URL.createObjectURL(b)).catch(() => { cache.delete(id); return null; })); return cache.get(id); };
  const vorab = ids => { if (!stille) ids.forEach(id => { if (TON[id]) clip(id); }); };
  function aufnahme(u, o) {
    return new Promise(gut => {
      const ich = nr, zt = o.wort && o.zeiten; let uhr = 0, takt = 0, bei = -1; const zeig = () => { const t = el.currentTime * 1000; let n = 0; while (n + 1 < zt.length && zt[n + 1] <= t) n++; if (n !== bei) o.wort(bei = n); }, los = () => { if (o.los) o.los(); if (zt) { zeig(); takt = setInterval(zeig, 40); } }, zu = w => { clearTimeout(uhr); clearInterval(takt); el.onended = el.onerror = null; if (aktiv === ende) aktiv = null; gut(w); }, ende = () => { try { el.pause(); } catch (e) {} zu('stopp'); }; aktiv = ende;
      if (c) { const t = c.currentTime; direkt.gain.setValueAtTime(o.raum ? 1 : 0, t); telefon.gain.setValueAtTime(o.raum ? 0 : (o.leise ? .5 : 1), t); }
      el.onended = () => zu('ende'); el.onerror = () => zu('stumm'); el.src = u; el.preservesPitch = el.webkitPreservesPitch = el.mozPreservesPitch = true; el.defaultPlaybackRate = el.playbackRate = o.tempo || 1; const p = el.play(); if (p && p.then) p.then(() => { if (ich !== nr) return ende(); los(); }, () => zu('stumm')); else los(); uhr = setTimeout(() => zu('ende'), 60000);
    });
  }

  function beginne() { const a = aktiv; aktiv = null; if (a) a(); return ++nr; }
  function stopp() { beginne(); try { if (syn) syn.cancel(); } catch (e) {} }
  const lesezeit = t => 700 + t.length * 52;
  /* sag(id): eine Zeile des Falls. Antwortet 'ende', 'stopp' oder 'stumm'. o: tempo, raum (nicht durchs Telefon), leise, los (Rückruf beim Anlaufen) */
  async function sag(id, o) {
    o = o || {}; const [figur, art, text] = Z[id], ich = beginne(); if (stille) { if (o.los) o.los(); let ab = false; aktiv = () => { ab = true; }; const bis = performance.now() + (o.kurz ? 500 : lesezeit(text)); while (performance.now() < bis && !ab && ich === nr) await warte(60); return ich !== nr || ab ? 'stopp' : 'stumm'; }
    bereit(); if (TON[id]) { const u = await clip(id); if (ich !== nr) return 'stopp'; if (u) { const w = await aufnahme(u, o); if (w !== 'stumm') return w; } }
    const s = art ? D.spr[art] || l : l, w = await geraet(art ? M.laut(art, text) : text, s, { ...o, art: ART[figur] }); if (w !== 'stumm') return w; if (ich !== nr) return 'stopp'; if (o.los) o.los(); const bis = performance.now() + lesezeit(text); while (performance.now() < bis && ich === nr) await warte(60); return ich === nr ? 'stumm' : 'stopp';
  }
  /* sprich(art, text): beliebiger Text mit der Stimme des Geräts, für Übersetzer, eigene Sprache und geheime Anrufe. probe: gibt es genau diesen Satz als Aufnahme? */
  async function sprich(art, text, o) {
    o = o || {}; const ich = beginne(); bereit(); if (o.id && TON[o.id]) { const u = await clip(o.id); if (ich !== nr) return 'stopp'; if (u) { const w = await aufnahme(u, { raum: !o.telefon, zeiten: (TON._w || {})[o.id], ...o }); if (w !== 'stumm') return w; } }
    return geraet(art ? M.laut(art, text) : text, art && D.spr[art] || l, o);
  }

  /* ---------- Geräusche ---------- */
  const da = () => { if (stille) return false; bereit(); return !!c; };
  const huelle = (v, t, an_, ab, ziel) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + an_); g.gain.exponentialRampToValueAtTime(.0001, t + an_ + ab); g.connect(ziel || aus); return g; };
  const klang = (f, v, an_, ab, t0, art, ziel) => { const t = c.currentTime + (t0 || 0), o = c.createOscillator(); o.type = art || 'sine'; o.frequency.value = f; o.connect(huelle(v, t, an_, ab, ziel)); o.start(t); o.stop(t + an_ + ab + .02); return o; };
  const zisch = (f, q, v, an_, ab, t0, nach, ziel) => { const t = c.currentTime + (t0 || 0), s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = rausch; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (nach) b.frequency.linearRampToValueAtTime(nach, t + an_ + ab); b.Q.value = q; s.connect(b); b.connect(huelle(v, t, an_, ab, ziel)); s.start(t, Math.random(), an_ + ab + .05); };
  const DATEI = { schritte: 'lp/szenen/snd/x_schritte_innen.mp3', knarr: 'lp/tatort/orte/salon/audio/knarr.mp3', klinke: 'lp/tatort/orte/lotte/audio/klinke.mp3', schalter: 'lp/klammer/snd/schalter.mp3', tuer: 'lp/tatort/orte/lotte/audio/haustuer.mp3' }, puffer = {}, WURZEL = ORT.replace(/lp\/sprache\/$/, '');
  const hol = n => puffer[n] || (puffer[n] = fetch(WURZEL + DATEI[n]).then(r => r.arrayBuffer()).then(b => new Promise((gut, nein) => { const w = c.decodeAudioData(b, gut, nein); if (w && w.catch) w.catch(nein); })).catch(() => { puffer[n] = null; return null; }));
  const laufend = new Set();
  async function datei(n, v, t0, tempo) { if (!da()) return; const b = await hol(n); if (!b || stille) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = tempo || 1; g.gain.value = v; s.connect(g); g.connect(aus); s.start(c.currentTime + (t0 || 0)); laufend.add(s); s.onended = () => laufend.delete(s); return b.duration; }
  /* Leitungsrauschen, solange ein Gespräch steht */
  function leitung(auf) {
    if (strom) { const { g, s } = strom, t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .12); s.forEach(x => x.stop(t + .15)); strom = null; }
    if (!auf || !da()) return; const g = c.createGain(), s = c.createBufferSource(), f = c.createBiquadFilter(), b = c.createOscillator(), bg = c.createGain(); s.buffer = rausch; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .5; b.frequency.value = 50; b.type = 'triangle'; bg.gain.value = .5; s.connect(f); f.connect(g); b.connect(bg); bg.connect(g); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.012, c.currentTime + .1); g.connect(aus); s.start(); b.start(); strom = { g, s: [s, b] };
  }
  const ton = {
    stecker() { if (!da()) return; zisch(2600, 1.8, .5, .001, .03); klang(1900, .06, .001, .06, .004); klang(150, .3, .001, .07, .012, 'triangle'); zisch(900, .8, .16, .001, .06, .05); },
    zieh() { if (!da()) return; zisch(1800, 1.4, .2, .001, .05); klang(210, .1, .001, .05, 0, 'triangle'); zisch(700, .7, .12, .03, .12, .04, 1500); },
    summer() { if (!da()) return; for (let i = 0; i < 2; i++) { klang(118, .05, .01, .16, i * .24, 'sawtooth'); zisch(1400, 3, .035, .01, .15, i * .24); } },
    /* Kurbelklingel am anderen Ende; unten: dieselbe Glocke noch einmal dumpf durch den Fußboden */
    klingel(unten) { if (!da()) return 0; const t = c.currentTime, eine = (v, ziel, t0) => { for (const [f, w] of [[1180, 1], [1530, .8], [2710, .3]]) { const o = c.createOscillator(), g = c.createGain(), m = c.createOscillator(), mg = c.createGain(); o.frequency.value = f; m.frequency.value = 21; m.type = 'square'; mg.gain.value = v * w * .5; g.gain.setValueAtTime(0, t + t0); g.gain.setValueAtTime(v * w * .5, t + t0 + .01); m.connect(mg); mg.connect(g.gain); g.gain.setValueAtTime(v * w * .5, t + t0 + 1); g.gain.linearRampToValueAtTime(0, t + t0 + 1.02); mg.gain.setValueAtTime(v * w * .5, t + t0 + 1); mg.gain.linearRampToValueAtTime(0, t + t0 + 1.02); o.connect(g); g.connect(ziel); o.start(t + t0); m.start(t + t0); o.stop(t + t0 + 1.1); m.stop(t + t0 + 1.1); } };
      const fern = c.createBiquadFilter(); fern.type = 'bandpass'; fern.frequency.value = 1500; fern.Q.value = .9; fern.connect(aus); eine(.05, fern, 0); if (unten) { const boden = c.createBiquadFilter(); boden.type = 'lowpass'; boden.frequency.value = 900; boden.connect(aus); eine(.16, boden, .06); } return 1150; },
    klack() { if (!da()) return; zisch(1700, 1.2, .24, .001, .03); klang(320, .12, .001, .05, .01, 'triangle'); klang(240, .1, .001, .06, .09, 'triangle'); },
    stift() { if (!da()) return; for (let i = 0; i < 2; i++) zisch(3000 + Math.random() * 900, .9, .11, .012, .05 + Math.random() * .03, i * .075, 4200); },
    papier() { if (!da()) return; zisch(1500, .5, .2, .09, .22, 0, 3800); zisch(5200, .8, .05, .03, .2, .05); },
    nein() { if (!da()) return; klang(165, .13, .003, .09, 0, 'triangle'); klang(128, .13, .003, .13, .09, 'triangle'); },
    stempel() { if (!da()) return; klang(88, .34, .002, .12, 0, 'triangle'); zisch(700, .7, .4, .001, .06); },
    herz() { if (!da()) return; klang(58, .5, .01, .16, 0); klang(52, .34, .01, .18, .24); },
    schritte: () => datei('schritte', .5), knarr: () => datei('knarr', .7), klinke: () => datei('klinke', .8), schalter: () => datei('schalter', .7), tuer: () => datei('tuer', .7), leitung,
    ruhe() { leitung(false); laufend.forEach(s => { try { s.stop(); } catch (e) {} }); laufend.clear(); }
  };
  Object.assign(S, { bereit, sag, sprich, stopp, vorab, ton, kannSprechen, hatTon: id => !!TON[id], get still() { return stille; }, stellStill(w) { stille = w; merken('tf_sprache_still', w ? '1' : null); if (w) { stopp(); ton.ruhe(); } } });
  an(window, 'pagehide', stopp);
})();
/* Der Gesprächszettel im Kopf: tippen, übersetzen (in beide Richtungen), anhören, als geheimen Anruf verschicken. */
(() => {
  'use strict';
  const S = window.TFSprache, form = S && S.$('.sp-ueb'); if (!form) return;
  const { $, $$, D, M, l, an, setze, neu, melde, zaehl, lager, merken, zeige, kopiere, teile } = S, U = D.ueb, A = D.art, E = D.eigen;
  const feld = $('#sp-text', form), aus = $('.sp-aus', form), wie = $('.sp-wie', form), regel = $('.sp-regel', form), meld = $('.sp-ueb>.sp-meld', form.parentNode), eigenzeile = $('.sp-eigenzeile', form), silbe = $('#sp-silbe0', form), von = $('#sp-von', form), knHoer = $('[data-u=hoer]', form), wahl = $('.sp-wahl', form);
  let art = D.eigene[0], richtung = '', fest = '', stand = { art, klar: U.bsp, geheim: '', her: false }, spricht = false, getippt = false;
  const lesbar = lager('tf_sprache_silbe'); let eigene = lesbar && M.eigen(l, lesbar) ? lesbar : E.liste[0]; M.eigen(l, eigene); silbe.value = eigene;
  const name = a => a === 'eigen' ? setze(E.name_v, { s: eigene, S: eigene.charAt(0).toUpperCase() + eigene.slice(1) }) : A[a][0], regeltext = a => setze(A[a][1], { s: eigene });

  /* Steht da schon Geheimsprache? Nur wenn sich der ganze Satz genau so wieder übersetzen lässt und genug Silben eingeschoben sind. */
  const eins = (a, t) => a === 'pig' ? t.toLowerCase().replace(/yay(?!\p{L})/gu, 'way') : t.toLowerCase();   /* manche hängen yay an statt way */
  function schon(a, t) { if (a === 'rueck' || !/\p{L}/u.test(t)) return null; const k = M.lies(a, t); if (k.toLowerCase() === t.toLowerCase()) return null; if (eins(a, M.sprich(a, k)) !== eins(a, t)) return null; const n = M.teile(a, k).filter(x => x[1]).length, lang = Math.max(0, ...M.teile(a, k).filter(x => x[1]).map(x => x[0].length)); return n >= (lang > 3 ? 1 : 2) ? k : null; }

  let pigListe = false;
  function rechne() {
    if (art === 'pig' && !pigListe && /[a-z]ay(?![a-z])/i.test(feld.value)) { pigListe = true; S.lade('pig').then(rechne, () => { pigListe = false; }); }   /* erst zum Zurücklesen */
    const t = feld.value.replace(/\s+$/, ''), fertig = richtung !== 'hin' && t ? schon(art, t) : null, her = richtung === 'her' || fertig != null; form.classList.toggle('sp-her', her); melde(meld, '');
    if (!t) { aus.textContent = U.leer; aus.classList.add('sp-leer'); aus.lang = l; stand = { art, klar: '', geheim: '', her: false }; } else {
      aus.classList.remove('sp-leer'); const klar = her ? fertig != null ? fertig : M.lies(art, t) : t; stand = { art, klar, geheim: her ? t : M.sprich(art, t), her }; if (her) { aus.lang = D.spr[art] || l; aus.replaceChildren(...klar.split(/(\s+)/).filter(Boolean).map(x => /^\s+$/.test(x) ? x : neu('span', 'sp-w', x))); } else zeige(aus, art, t);
    }
    wie.textContent = her ? (fertig != null ? setze(U.erkannt, { s: name(art) }) : U.klar) : name(art); regel.textContent = regeltext(art); aus.classList.toggle('sp-lang', aus.textContent.length > 130); aus.classList.toggle('sp-xlang', aus.textContent.length > 420); wachse();
  }
  function wachse() { feld.style.height = 'auto'; feld.style.height = Math.min(innerHeight * .4, feld.scrollHeight + 2) + 'px'; }

  /* Eine Geheimsprache aus dem Verzeichnis, die nicht zur Auswahl gehört, bekommt ein eigenes Kästchen */
  function nimm(a, satz) {
    let r = $(`input[name=sp-art][value=${a}]`, form); if (!r) { const vor = $('.sp-gastkasten', form); if (vor) vor.remove(); const k = $('.sp-kasten', wahl).cloneNode(true); k.classList.add('sp-gastkasten'); r = $('input', k); r.value = a; r.removeAttribute('checked'); $('span:last-child', k).textContent = A[a][0]; $$('.sp-kasten', wahl).pop().before(k); }
    r.checked = true; art = a; richtung = ''; eigenzeile.hidden = a !== 'eigen'; if (satz != null) feld.value = satz; rechne();
  }
  function setzeSilbe(s, still) { const ok = M.eigen(l, s); if (ok) { eigene = s.toLowerCase().trim(); merken('tf_sprache_silbe', eigene); } else M.eigen(l, eigene); melde($('p', eigenzeile), ok || !s ? '' : E.fehler); silbe.classList.toggle('sp-falsch', !ok && !!s); if (ok && !still) dispatchEvent(new CustomEvent('sp-silbe', { detail: eigene })); if (ok && art === 'eigen') rechne(); return ok; }

  function stoppe() { spricht = false; knHoer.textContent = U.hoer; knHoer.classList.remove('sp-laeuft'); $$('.sp-jetztwort', aus).forEach(x => x.classList.remove('sp-jetztwort')); }
  async function hoere(tempo, wer) {
    if (spricht) { S.stopp(); stoppe(); if (wer === 'hoer') return; } if (!stand.klar) { feld.focus(); return; }
    spricht = true; const ich = {}; hoere.ich = ich; knHoer.textContent = U.stopp; knHoer.classList.add('sp-laeuft'); melde(meld, ''); const woerter = $$('.sp-w', aus), probe = !stand.her && stand.klar === U.bsp ? { loeffel: 'p1', pig: 'p1', javanais: 'p1', farfallino: 'p1', jerigonza: 'p1', b: 'p2', ubbi: 'p2', feu: 'p2', esse: 'p2', efe: 'p2', huehner: 'p3', gib: 'p3', raeuber: 'p4' }[art] : '';
    const mit = n => { $$('.sp-jetztwort', aus).forEach(x => x.classList.remove('sp-jetztwort')); if (woerter[n]) woerter[n].classList.add('sp-jetztwort'); };
    const w = await S.sprich(art, stand.klar, { tempo, wort: mit, id: probe && D.zeilen[probe] && D.zeilen[probe][1] === art ? probe : '' }); if (hoere.ich !== ich) return; stoppe(); if (w === 'stumm') melde(meld, U.stumm); zaehl('Angehoert', art);
  }

  /* ---------- Geheimer Anruf ---------- */
  const VOR = '#a=', paket = () => { const p = { t: stand.klar.trim(), a: art }; if (von.value.trim()) p.v = von.value.trim(); if (art === 'eigen') p.s = eigene; return p; };
  const adresse = p => location.href.replace(/[?#].*$/, '') + VOR + S.dicht(JSON.stringify(p)) + 'e';
  const lmeld = $('.sp-lmeld', form); const pruefe = () => { if (!stand.klar.trim()) { feld.focus(); return false; } if (stand.klar.length > 200) { melde(lmeld, U.lang); return false; } return true; };
  async function verschicke() { if (!pruefe()) return; const u = adresse(paket()), w = await teile(U.teiltext, u); if (!w) return; if (w === 'geteilt') melde(lmeld, U.geteilt); else if (w === 'kopiert') melde(lmeld, U.link_da); else { lmeld.replaceChildren(U.link_hand + ' '); const i = neu('input', 'sp-linkfeld'); i.readOnly = true; i.value = u; i.setAttribute('aria-label', U.link_hand); lmeld.append(i); i.select(); } zaehl('Anruf verschickt', art); }

  an(wahl, 'change', e => { if (e.target.name !== 'sp-art') return; S.stopp(); art = e.target.value; richtung = ''; eigenzeile.hidden = art !== 'eigen'; if (!getippt && D.spr[art] && D.spr[art] !== l) feld.value = D.bsp[art]; rechne(); });
  an(feld, 'input', () => { getippt = true; if (spricht) { S.stopp(); stoppe(); } if (richtung && !feld.value.startsWith(fest)) richtung = ''; rechne(); });
  an(silbe, 'input', () => setzeSilbe(silbe.value)); an(form, 'submit', e => e.preventDefault());
  an(form, 'click', async e => {
    const b = e.target.closest('button'); if (!b) return; if (b.dataset.probe != null) { S.stopp(); stoppe(); richtung = ''; if (b.dataset.probe === 'name') { feld.value = ''; rechne(); feld.focus(); } else { feld.value = U.proben[b.dataset.probe]; rechne(); } getippt = true; return; }
    const u = b.dataset.u; if (u === 'hoer') hoere(1, 'hoer'); else if (u === 'langsam') hoere(.62); else if (u === 'kopie') { if (stand.klar && await kopiere(stand.her ? stand.klar : stand.geheim)) { b.textContent = U.kopiert; setTimeout(() => { b.textContent = U.kopie; }, 1600); } } else if (u === 'drehen') { S.stopp(); stoppe(); if (stand.her) { richtung = 'hin'; feld.value = stand.klar; } else if (stand.klar) { feld.value = stand.geheim; richtung = 'her'; } fest = feld.value.trim().slice(0, 3); rechne(); } else if (u === 'link') verschicke(); else if (u === 'probe') { if (pruefe()) { S.stopp(); stoppe(); S.empfang(paket(), true); } }
  });
  let zuletzt = 0; an(window, 'resize', () => { if (innerWidth !== zuletzt) { zuletzt = innerWidth; wachse(); } });
  Object.assign(S, { nimm, setzeSilbe(s) { silbe.value = s; return setzeSilbe(s, true); }, get silbe() { return eigene; }, artname: name, artregel: regeltext, VOR, stoppeUeb: stoppe });
  rechne(); if (document.fonts) document.fonts.ready.then(wachse);
})();
/* Der Klappenschrank: zwölf Leitungen, zwei Kabel. Die Kabel sind Seile aus Punkten, die nachschwingen, die Lämpchen leuchten auf dem Gemälde. Maße in Bildpunkten des Gemäldes (D.schrank). */
(() => {
  'use strict';
  const S = window.TFSprache; if (!S) return;
  const { $, $$, D, an, setze, ruhig, dichte, ton } = S, G = D.schrank, A = D.amt, N = 15;
  const FARBE = [['#3a1612', '#8d3a2c', '#c8745b'], ['#14201a', '#3b5a49', '#7fa08a']], bilder = {};
  const lade = n => bilder[n] || (bilder[n] = new Promise(gut => { const b = new Image(); b.onload = () => gut(b); b.onerror = () => gut(null); b.src = S.ORT + 'bild/' + n + '.webp'; }));

  S.Schrank = (wurzel, o) => {
    const brett = $('.sp-brett', wurzel), cv = $('.sp-seil', brett), c = cv.getContext('2d'), felder = Object.fromEntries($$('.sp-feld', brett).map(b => [b.dataset.n, b])), nenner = n => A.nr.replace('{n}', n).replace('{w}', A.schild[n - 1].filter(Boolean).join(' '));
    const buchse = n => [G.sx[(n - 1) % 3], G.zy[Math.floor((n - 1) / 3)] + G.buchse];
    const kabel = [0, 1].map(i => ({ i, loch: G.loch[i], n: 0, x: G.loch[i][0], y: G.loch[i][1], steckt: 0, punkte: null, flug: null, zieht: false }));
    let W = 0, d = 1, lauf = 0, davor = 0, spr = [null, null]; const erlaubt = new Set();
    Promise.all([lade('stecker'), lade('buchse')]).then(b => { spr = b; male(); });

    function mass() { const w = brett.clientWidth; if (!w) return; d = dichte(2); const b = Math.round(w * d); if (b === W) return; W = b; cv.width = b; cv.height = Math.round(b * G.h / G.b); male(); }
    new ResizeObserver(mass).observe(brett);

    /* von vorn zu sehen, sobald der Stöpsel in der Buchse sitzt */
    const vorn = k => k.steckt || k.flug && k.flug.auf && k.flug.t > .72;

    /* ---------- Seil ---------- */
    function spanne(k) { const [x0, y0] = k.loch; if (!k.punkte) k.punkte = Array.from({ length: N }, () => [x0, y0, x0, y0]); const l = Math.hypot(k.x - x0, k.y - y0) * 1.035 / (N - 1); k.glied = Math.max(4, l); }
    function rechne(k, dt) {
      const p = k.punkte; if (!p) return 0; let e = 0; const g = 5200 * dt * dt;
      for (let i = 1; i < N - 1; i++) { const q = p[i], vx = (q[0] - q[2]) * .972, vy = (q[1] - q[3]) * .972; q[2] = q[0]; q[3] = q[1]; q[0] += vx; q[1] += vy + g; e += Math.abs(vx) + Math.abs(vy); }
      for (let r = 0; r < 14; r++) { p[0][0] = k.loch[0]; p[0][1] = k.loch[1]; p[N - 1][0] = k.x; p[N - 1][1] = k.y + (vorn(k) ? 3 : 12); for (let i = 0; i < N - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, f = (l - k.glied) / l / 2; if (i > 0) { a[0] += dx * f; a[1] += dy * f; } if (i + 1 < N - 1) { b[0] -= dx * f; b[1] -= dy * f; } } }
      return e;
    }
    function strich(k) {
      const p = k.punkte, [tief, mitte, hell] = FARBE[k.i]; const weg = (dx, dy) => { c.beginPath(); c.moveTo(p[0][0] + dx, p[0][1] + dy); for (let i = 1; i < N - 1; i++) c.quadraticCurveTo(p[i][0] + dx, p[i][1] + dy, (p[i][0] + p[i + 1][0]) / 2 + dx, (p[i][1] + p[i + 1][1]) / 2 + dy); c.lineTo(p[N - 1][0] + dx, p[N - 1][1] + dy); };
      c.lineCap = 'butt'; c.lineJoin = 'round'; c.setLineDash([]); weg(13, 17); c.strokeStyle = 'rgba(0,0,0,.34)'; c.lineWidth = 27; c.stroke(); weg(0, 0); c.strokeStyle = tief; c.lineWidth = 25; c.stroke(); weg(-1.5, -1); c.strokeStyle = mitte; c.lineWidth = 16; c.stroke();
      c.setLineDash([5, 8]); weg(-3, -1); c.strokeStyle = hell; c.lineWidth = 9; c.globalAlpha = .55; c.stroke(); c.lineDashOffset = 6; weg(4, 2); c.strokeStyle = tief; c.lineWidth = 8; c.globalAlpha = .5; c.stroke(); c.lineDashOffset = 0; c.globalAlpha = 1; c.setLineDash([]);
      if (vorn(k)) { const [x, y] = p[N - 1]; c.beginPath(); c.arc(x, y, 14.5, 0, 7); c.fillStyle = tief; c.fill(); c.beginPath(); c.arc(x - 1.5, y - 2, 10.5, 0, 7); c.fillStyle = mitte; c.fill(); c.beginPath(); c.arc(x - 3.5, y - 5, 4.5, 0, 7); c.fillStyle = hell; c.globalAlpha = .6; c.fill(); c.globalAlpha = 1; }
    }
    /* Stöpsel: von der Seite (steht im Brett oder fliegt), von vorn (steckt) */
    function stoepsel(k) {
      const f = k.flug, t = f ? f.t : 1, x = k.x, y = k.y; c.save(); c.translate(x, y);
      if (vorn(k)) { const g = f ? 1 + (1 - t) * 1.1 : 1, r = 52 * g; if (spr[1]) { const i = k.i * spr[1].width / 2; c.drawImage(spr[1], i, 0, spr[1].width / 2, spr[1].height, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); } else { c.beginPath(); c.arc(4, 7, r, 0, 7); c.fillStyle = 'rgba(0,0,0,.45)'; c.fill(); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = FARBE[k.i][0]; c.fill(); c.beginPath(); c.arc(-6, -8, r * .62, 0, 7); c.fillStyle = FARBE[k.i][1]; c.fill(); } }
      else { const w = f ? Math.sin(t * Math.PI) * (k.x > k.loch[0] ? .34 : -.34) : 0; c.rotate(w); if (spr[0]) { const b = spr[0].width / 2, h = spr[0].height, H = 250, Bb = H * b / h; c.drawImage(spr[0], k.i * b, 0, b, h, -Bb / 2, -H + 16, Bb, H); } else { c.fillStyle = FARBE[k.i][1]; c.fillRect(-24, -130, 48, 140); c.fillStyle = '#c59a4e'; c.fillRect(-15, -178, 30, 50); c.fillRect(-9, -226, 18, 50); } }
      c.restore();
    }
    function male() { if (!W) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); const s = W / G.b; c.setTransform(s, 0, 0, s, 0, 0); for (const k of kabel) { c.save(); c.beginPath(); c.rect(0, 0, G.b, k.loch[1]); c.ellipse(k.loch[0], k.loch[1], 44, 13, 0, 0, 7); if (k.zieht || k.flug) c.rect(0, 0, G.b, G.h); c.clip(); if (vorn(k)) stoepsel(k); if (k.punkte) strich(k); if (!vorn(k)) stoepsel(k); c.restore(); } }
    const weich = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    function bild(z) {
      const dt = Math.max(.004, Math.min(.03, (z - davor) / 1000)); davor = z; let e = 0;
      for (const k of kabel) { const f = k.flug; if (f) { f.t = Math.min(1, f.t + dt / f.dauer); const s = weich(f.t); k.x = f.von[0] + (f.nach[0] - f.von[0]) * s; k.y = f.von[1] + (f.nach[1] - f.von[1]) * s - Math.sin(s * Math.PI) * f.bogen; spanne(k); e += 9; if (f.t >= 1) { k.flug = null; k.steckt = f.auf ? 1 : 0; if (!f.auf) k.punkte = null; f.fertig(); } } if (k.zieht) { spanne(k); e += 9; } if (k.punkte) for (let i = 0; i < 2; i++) e += rechne(k, dt / 2); }
      male(); lauf = e > .6 ? requestAnimationFrame(bild) : 0;
    }
    const los = () => { if (!lauf) { davor = performance.now(); lauf = requestAnimationFrame(bild); } };

    function flug(k, ziel, auf) {
      return new Promise(gut => { const von = [k.x, k.y]; k.steckt = 0; if (k.flug) k.flug.fertig(); if (ruhig()) { k.flug = null; [k.x, k.y] = ziel; k.steckt = auf ? 1 : 0; if (auf) { spanne(k); for (let i = 0; i < 220; i++) rechne(k, .008); } else k.punkte = null; male(); gut(); return; } k.flug = { von, nach: ziel, t: 0, dauer: Math.min(.5, .26 + Math.hypot(ziel[0] - von[0], ziel[1] - von[1]) / 6200), bogen: auf ? 30 : 0, auf, fertig: gut }; spanne(k); los(); });
    }
    const schrank = {
      felder, kabel, nenner,
      /* Kabel i in Leitung n stecken, n = 0 zieht es heraus */
      async stecke(i, n) { const k = kabel[i]; if (k.n === n && !k.flug) return; const war = k.n; k.n = n; zeichne(); if (war) ton.zieh(); await flug(k, n ? buchse(n) : k.loch, !!n); if (n && k.n === n) ton.stecker(); },
      async leer() { await Promise.all([schrank.stecke(0, 0), schrank.stecke(1, 0)]); },
      /* art: '', 'blinkt', 'an', 'redet' */
      lampe(n, art) { const b = felder[n]; if (!b) return; b.dataset.licht = art || ''; b.setAttribute('aria-label', nenner(n) + (art === 'blinkt' ? ', ' + A.an : '')); },
      dunkel() { for (const n in felder) schrank.lampe(n, ''); },
      /* welche Leitungen sich antippen lassen: Liste, 'alle' oder nichts */
      frei(w) { erlaubt.clear(); for (const n in felder) { const ja = w === 'alle' || Array.isArray(w) && w.includes(+n); felder[n].disabled = !ja; if (ja) erlaubt.add(+n); } wurzel.classList.toggle('sp-frei', erlaubt.size > 0); }
    };
    const zeichne = () => { for (const n in felder) felder[n].classList.toggle('sp-steckt', kabel.some(k => k.n === +n)); };
    an(brett, 'click', e => { const b = e.target.closest('.sp-feld'); if (b && !b.disabled) o.tipp(+b.dataset.n); });

    /* Wer mag, zieht den Stöpsel aus dem Brett zur Buchse */
    let zug = null; const punkt = e => { const r = brett.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G.b, (e.clientY - r.top) / r.height * G.h]; };
    an(brett, 'pointerdown', e => { if (!erlaubt.size || e.button) return; const [x, y] = punkt(e), k = kabel.find(k => !k.n && !k.flug && Math.abs(x - k.loch[0]) < 90 && y > k.loch[1] - 280 && y < k.loch[1] + 60); if (!k || k !== kabel[o.kabel()]) return; zug = k; k.zieht = true; brett.setPointerCapture(e.pointerId); brett.classList.add('sp-zieht'); e.preventDefault(); });
    an(brett, 'pointermove', e => { if (!zug) return; const [x, y] = punkt(e); zug.x = x; zug.y = y; los(); });
    const lass = e => { if (!zug) return; const k = zug; zug = null; k.zieht = false; brett.classList.remove('sp-zieht'); const [x, y] = punkt(e); let n = 0, best = 170; for (const i of erlaubt) { const [a, b] = buchse(i), w = Math.hypot(a - x, b - y); if (w < best) { best = w; n = i; } } if (n) o.tipp(n); else flug(k, k.loch, false); };
    an(brett, 'pointerup', lass); an(brett, 'pointercancel', lass);
    mass(); return schrank;
  };
})();
/* Nachtschicht im Amt: vier Gespräche, vier Einträge im Nachtbuch, dann ruft man selbst jemanden an. */
(() => {
  'use strict';
  const S = window.TFSprache, sek = S && S.$('.sp-amt'); if (!sek) return;
  const { $, $$, D, l, an, setze, neu, knopf, absatz, melde, warte, ruhig, hin, zaehl, lager, merken, zeige, trifft, ton } = S, A = D.amt, Z = D.zeilen, WEG = {};
  const arbeit = $('.sp-arbeit', sek), jetzt = $('.sp-jetzt', sek), ablage = $('.sp-ablage', sek), buch = $('.sp-nachtbuch', sek), liste = $('ol', buch), flur = $('.sp-flur', sek), start = $('.sp-start', jetzt);
  /* Von welcher Leitung an welche, was vor dem Verbinden gesagt wird, was danach */
  const RUFE = [
    { von: 2, nach: 12, erst: ['l1'], dann: ['t1', 'l2', 't2', 'l3', 't3', 'l4', 't4'], leitung: { leni: 2, trude: 12 } },
    { von: 6, nach: 7, erst: ['a1'], dann: ['b1', 'a2', 'b2', 'a3', 'b3', 'a4', 'b4'], leitung: { a: 6, b: 7 } },
    { von: 7, nach: 6, erst: ['b5'], dann: ['b6', 'a5', 'b7', 'a6', 'b8'], leitung: { a: 6, b: 7 } },
    { von: 6, nach: 7, erst: ['a7'], dann: ['b9', 'a8', 'b10', 'a9', 'b11', 'a3'], leitung: { a: 6, b: 7 }, leise: ['b9', 'a8', 'b10'], traege: ['a9', 'b11', 'a3'] }
  ];
  const ANTWORT = { 2: ['hf'], 3: ['ar'], 4: ['pf'], 5: ['ba1'], 6: ['a10'], 8: ['w1'], 9: ['vm1'], 10: ['bk'], 12: ['ad'] }, NACH = { 5: ['ba2'], 9: ['vm2'] };
  let stand = {}, nr = 0, hoerer = null, tipps = 0; try { stand = JSON.parse(lager('tf_sprache') || '{}') || {}; } catch (e) {}
  const sichere = () => merken('tf_sprache', JSON.stringify(stand));
  const schrank = S.Schrank($('.sp-schrank', sek), { tipp: n => { if (hoerer) hoerer(n); }, kabel: () => kabelDran });
  let kabelDran = 0;
  const tippe = (frei, k) => new Promise(gut => { kabelDran = k || 0; schrank.frei(frei); hoerer = n => { hoerer = null; gut(n); }; });
  const wackle = n => { const b = schrank.felder[n]; b.classList.remove('sp-nein'); void b.offsetWidth; b.classList.add('sp-nein'); ton.nein(); };

  /* ---------- Protokoll: eine Zeile je Satz. Geheimes bleibt eine Welle, bis man die Mitschrift aufschlägt; jede Zeile lässt sich einzeln noch einmal abspielen. ---------- */
  function Protokoll(o) {
    const ol = neu('ol', 'sp-protokoll'), zeilen = []; ol.setAttribute('role', 'list'); let schrift = !!o.schrift, grau = false;
    const welle = t => { const w = neu('span', 'sp-welle'); const n = S.klemme(Math.round(t.length / 2.2), 6, 34); for (let i = 0; i < n; i++) { const b = neu('i'); b.style.setProperty('--h', (.25 + .75 * Math.abs(Math.sin(i * 1.7 + t.charCodeAt(i % t.length)))).toFixed(2)); w.append(b); } return w; };
    const fuell = z => { const [figur, art, text] = Z[z.id]; if (!art) z.was.textContent = text; else if (schrift || S.still) zeige(z.was, art, text); else { z.was.replaceChildren(welle(text)); z.was.removeAttribute('lang'); } z.knopf.setAttribute('aria-label', A.wer[figur] + ': ' + (!art ? text : schrift || S.still ? S.M.sprich(art, text) : A.hoerst)); };
    return { el: ol, zeilen,
      zeig(id) { const li = neu('li'), b = neu('button', 'sp-zeile'), z = { id, li, knopf: b, was: neu('span', 'sp-was') }; b.append(neu('b', '', A.wer[Z[id][0]]), z.was); if (Z[id][1]) li.className = 'sp-geheimes'; an(b, 'click', () => { if (o.nochmal) o.nochmal([id]); }); li.append(b); ol.append(li); zeilen.push(z); fuell(z); return z; },
      redet(id, ja) { zeilen.forEach(z => z.li.classList.toggle('sp-redet', !!ja && z.id === id)); },
      modus(s, g) { schrift = s; grau = g; ol.classList.toggle('sp-grau', grau); zeilen.forEach(fuell); }, get schrift() { return schrift; }, get grau() { return grau; } };
  }

  function Lauf() {
    const ich = ++nr; S.stopp(); hoerer = null;
    const w = async p => { const r = await p; if (ich !== nr) throw WEG; return r; };
    return { w, gilt: () => ich === nr, async sag(id, p, o) { const z = p && (p.zeilen.find(z => z.id === id && !z.fertig) || p.zeig(id)); if (p) p.redet(id, true); const r = await w(S.sag(id, o)); if (z) z.fertig = true; if (p) p.redet(id, false); return r; } };
  }
  const leeren = (...k) => { jetzt.replaceChildren(...k); }, zeit = (i, t) => { const p = absatz('', 'sp-uhr'); p.append(neu('b', '', setze(A.uhr, { z: A.gespraech[i].zeit })), ' ' + (t || '')); return p; };
  const zeigForm = () => { if (innerWidth < 900) { const k = jetzt.firstElementChild, r = k.getBoundingClientRect(); if (r.top > 90 || r.top < 0) hin(k, 'start'); } };
  const zeigJetzt = () => { const r = jetzt.getBoundingClientRect(); if (innerWidth < 900 && (r.top > innerHeight - 170 || r.top < 60)) hin($('.sp-schrank', sek), 'start'); };

  /* ---------- Nachtbuch ---------- */
  function trageEin(i) {
    const g = A.gespraech[i], li = neu('li'), satz = absatz('', 'sp-satz'); li.append(zeit(i, g.kopf)); g.satz.split(/(\{\d\})/).forEach(x => { const m = x.match(/\{(\d)\}/); satz.append(m ? neu('b', '', g.antw[m[1]][0]) : x); }); li.append(satz); liste.append(li); buch.hidden = false;
  }
  function vorgeschichte() { const d = neu('details', 'sp-einw'), s = neu('summary', '', A.einw_h); d.append(s, ...['n1', 'n2', 'n3', 'n4'].map(x => absatz(Z[x][2]))); return d; }
  function buchNeu() { liste.replaceChildren(); const alt = $('.sp-einw', buch); if (alt) alt.remove(); liste.before(vorgeschichte()); buch.hidden = false; for (let i = 0; i < Math.min(4, stand.n || 0); i++) trageEin(i); if (stand.w) notiz(A.lauf_n); }
  function notiz(t) { const li = neu('li', 'sp-frage'); li.append(absatz(t, 'sp-satz')); liste.append(li); }

  /* ---------- Einweisung ---------- */
  async function einweisung(L) {
    const p = Protokoll({}), kn = absatz('', 'sp-knoepfe'); let ueber = false; const weiter = knopf(A.weiter, 'sp-knopf', () => S.stopp()), alles = knopf(A.ueber, 'sp-text', () => { ueber = true; S.stopp(); }); kn.append(weiter, alles); leeren(absatz(A.einw, 'sp-tu'), p.el, kn);
    for (const id of ['n1', 'n2', 'n3', 'n4']) { if (ueber) break; if (id === 'n2') schrank.lampe(4, 'blinkt'); await L.sag(id, p, { raum: true }); schrank.dunkel(); }
  }

  /* ---------- Ein Gespräch: Kabel stecken, verbinden, mithören, eintragen ---------- */
  async function gespraech(L, i, davor) {
    const R = RUFE[i], g = A.gespraech[i], w = L.w, tu = absatz(setze(A.blinkt, { n: R.von }), 'sp-tu'), p = Protokoll({ schrift: S.still, nochmal: ids => hoer(ids) }), kopf = zeit(i, ''); tu.setAttribute('role', 'status'); leeren(...(davor ? [absatz(davor, 'sp-ja')] : []), kopf, tu, p.el);
    S.vorab([...R.erst, ...R.dann]); schrank.lampe(R.von, 'blinkt'); ton.summer(); let n = 0, dran = true, spiel = 0; const laeutet = setInterval(() => { if (!L.gilt() || n++ > 12) clearInterval(laeutet); else ton.summer(); }, 5200);
    try { for (;;) { const t = await w(tippe('alle', 0)); if (t === R.von) break; wackle(t); } } finally { clearInterval(laeutet); }
    schrank.frei(); S.bereit(); schrank.lampe(R.von, 'an'); await w(schrank.stecke(0, R.von)); ton.leitung(true); melde(tu, ''); if (davor) { const x = $('.sp-ja', jetzt); if (x) x.remove(); }
    for (const id of R.erst) { schrank.lampe(R.von, 'redet'); await L.sag(id, p); schrank.lampe(R.von, 'an'); }
    let falsch = 0; const hilf = setTimeout(() => { if (L.gilt() && !falsch) melde(tu, setze(A.gib, { n: R.nach })); }, i ? 7000 : 0); for (;;) { const t = await w(tippe('alle', 1)); if (t === R.nach) break; wackle(t); melde(tu, setze(++falsch > 1 ? A.gib : A.nein, { n: R.nach })); }
    clearTimeout(hilf); schrank.frei(); melde(tu, ''); await w(schrank.stecke(1, R.nach)); const dauer = ton.klingel(); await w(warte(S.still ? 250 : (dauer || 0) + 350)); schrank.lampe(R.nach, 'an'); kopf.append(' ' + g.kopf); melde(tu, A.hoerst);
    ablage.hidden = false; if (i === 0) $('[data-a=heft]', ablage).classList.add('sp-ruft'); p.el.classList.add('sp-kurz');
    const steuer = werkzeug(p, () => hoer(R.dann)); jetzt.append(steuer.el); steuer.vorher(true);
    const eine = async (id, o) => { const f = R.leitung[Z[id][0]]; schrank.lampe(f, 'redet'); const r = await L.sag(id, p, { leise: (R.leise || []).includes(id), ...o }); schrank.lampe(f, 'an'); return r; };
    for (const id of R.dann) { await eine(id, { tempo: (R.traege || []).includes(id) ? .86 : 1 }); await w(warte(S.still ? 0 : 160)); }
    ton.leitung(false); ton.klack(); schrank.dunkel(); schrank.leer(); melde(tu, A.gesagt); steuer.vorher(false); dran = false; p.el.classList.remove('sp-kurz');

    /* Noch einmal hören: alles oder eine Zeile */
    async function hoer(ids) { if (dran) return; const m = ++spiel; ton.leitung(true); for (const id of ids) { p.redet(id, true); const r = await S.sag(id, { tempo: steuer.tempo, leise: (R.leise || []).includes(id) }); if (m !== spiel || !L.gilt()) return; p.redet(id, false); if (r === 'stopp') break; } ton.leitung(false); }
    /* Lücken */
    const form = neu('form', 'sp-luecken'), satz = absatz('', 'sp-satz'), felder = [], meld = absatz('', 'sp-meld'), los = neu('button', 'btn', A.pruefen); los.type = 'submit'; form.noValidate = true; form.autocomplete = 'off'; meld.setAttribute('role', 'status');
    g.satz.split(/(\{\d\})/).forEach(x => { const m = x.match(/\{(\d)\}/); if (!m) { satz.append(x); return; } const f = neu('input'); f.type = 'text'; f.maxLength = 40; f.size = 11; f.spellcheck = false; f.autocapitalize = 'none'; f.setAttribute('aria-label', setze(A.luecke, { n: +m[1] + 1 })); f.enterKeyHint = 'done'; felder[m[1]] = f; satz.append(f); });
    const zeile = absatz('', 'sp-knoepfe'), auf = knopf(A.loesen, 'sp-text', () => { form.dataset.auf = '1'; felder.forEach((f, k) => { f.value = g.antw[k][0]; f.className = 'sp-gut'; }); fertig(); }); auf.hidden = true; zeile.append(los, auf); form.append(satz, meld, zeile); tu.after(form, steuer.el); let fehl = 0, fertig; steuer.beiSchrift = () => { auf.hidden = false; };
    zeigForm();
    await w(new Promise(gut => {
      fertig = gut; an(form, 'submit', e => { e.preventDefault(); let gutda = 0, leer = 0; felder.forEach((f, k) => { const ok = trifft(f.value, g.antw[k]); f.classList.toggle('sp-gut', ok); f.classList.toggle('sp-falsch', !ok && !!f.value.trim()); if (ok) gutda++; else if (!f.value.trim()) leer++; }); if (gutda === felder.length) { gut(); return; } if (leer) { felder.find(f => !f.value.trim()).focus(); if (leer === felder.length) return; } ton.nein(); melde(meld, gutda ? A.halb : A.falsch); if (++fehl > 1) auf.hidden = false; });
    }));
    spiel++; S.stopp(); ton.leitung(false); ton.stift(); if (!form.dataset.auf) stand.v = (stand.v || 0) + 1; stand.n = i + 1; sichere(); zaehl('Gespraech', (i + 1) + (form.dataset.auf ? ' aufgeloest' : ' verstanden')); trageEin(i); $('[data-a=heft]', ablage).classList.remove('sp-ruft'); return g.ja;
  }

  /* Noch einmal, langsamer, Mitschrift, Füllsilben */
  function werkzeug(p, alles) {
    const el = absatz('', 'sp-werkzeug'); const o = { el, tempo: 1, beiSchrift: null, vorher(ja) { nochmal.disabled = lang.disabled = ja; } };
    const nochmal = knopf(A.nochmal, 'sp-knopf', () => { o.tempo = 1; alles(); }), lang = knopf(A.langsam, 'sp-knopf', () => { o.tempo = .72; alles(); }), schrift = knopf(A.schrift, 'sp-knopf', () => { p.modus(!p.schrift, p.grau); schrift.setAttribute('aria-pressed', p.schrift); silben.hidden = !p.schrift; if (o.beiSchrift) o.beiSchrift(); }), silben = knopf(A.silben, 'sp-knopf', () => { p.modus(true, !p.grau); silben.setAttribute('aria-pressed', p.grau); });
    if (S.still) { nochmal.hidden = lang.hidden = schrift.hidden = true; } schrift.setAttribute('aria-pressed', p.schrift); silben.setAttribute('aria-pressed', 'false'); silben.hidden = !p.schrift; el.append(nochmal, lang, schrift, silben); return o;
  }

  /* ---------- Heft und Postkarte ---------- */
  function lege(was, el) { const da = $('.sp-lage', ablage.parentNode); if (da) { const war = da.dataset.was; da.remove(); if (war === was) return; } el.dataset.was = was; el.classList.add('sp-lage'); el.append(knopf(A.zu, 'sp-text', () => el.remove())); ablage.after(el); ton.papier(); const r = el.getBoundingClientRect(); if (r.bottom > innerHeight) hin(el, 'nearest'); }
  function zeigHeft() { const d = neu('div', 'sp-heft'); d.append(neu('h3', '', A.heft_h)); A.heft_l.forEach(([h, t]) => { d.append(neu('h4', '', h), absatz(t)); }); lege('heft', d); $('[data-a=heft]', ablage).classList.remove('sp-ruft'); }
  function zeigKarte() { const f = neu('figure', 'sp-postkarte'), b = neu('img'); b.src = S.ORT + 'bild/karte.webp'; b.alt = A.karte_alt; b.width = 1120; b.height = 700; f.append(b, neu('figcaption', '', A.karte_p)); lege('karte', f); }

  /* ---------- Viertel nach elf ---------- */
  async function frei(L, davor) {
    const w = L.w; stand.n = 4; sichere(); schrank.leer(); schrank.dunkel(); ablage.hidden = false; const tipp = $('[data-a=tipp]', ablage); tipp.hidden = false; tipps = 0; tipp.textContent = A.tipp;
    const p = Protokoll({}); p.el.classList.add('sp-kurz'); const tu = absatz('', 'sp-tu'), wahl = absatz('', 'sp-knoepfe'), mantel = knopf(A.mantel, 'sp-knopf', () => { nehm('mantel'); }); tu.setAttribute('role', 'status'); let nehm = () => {}; const kopf = zeit(3, ''), wen = neu('span'), frage = neu('h3', 'sp-was-tun', A.tun); kopf.append(wen);
    const ruhe = () => { leeren(...(davor ? [absatz(davor, 'sp-ja')] : []), kopf, frage, absatz(A.tun_p), tu, p.el, wahl); wen.textContent = ''; wahl.replaceChildren(mantel); davor = null; }; ruhe();
    const warteAuf = (f, k) => w(new Promise(gut => { nehm = x => { hoerer = null; gut(x); }; kabelDran = k; schrank.frei(f); hoerer = n => { hoerer = null; gut(n); }; }));
    let naechste = null;
    for (;;) {
      const t = naechste || await warteAuf('alle', 1); naechste = null;
      if (t === 'mantel') { await lauf(L); return 'nochmal'; } if (typeof t !== 'number') continue;
      /* Anruf */
      S.stopp(); ton.leitung(false); melde(tu, ''); p.el.replaceChildren(); p.zeilen.length = 0; leeren(kopf, tu, p.el, wahl); wen.textContent = schrank.nenner(t); wahl.replaceChildren(mantel); schrank.dunkel(); schrank.frei(); S.bereit(); await w(schrank.stecke(1, t)); schrank.lampe(t, 'an'); zaehl('Anruf im Fall', String(t)); zeigJetzt();
      if (t === 1) { melde(tu, A.frei['1']); continue; }
      const dauer = ton.klingel(t === 11); await w(warte(S.still ? 250 : (dauer || 0) + 350)); if (t === 11 || t === 7) { melde(tu, A.frei[String(t)]); if (t === 7) { ton.klack(); schrank.lampe(t, ''); } continue; }
      ton.leitung(true); const rede = async ids => { for (const id of ids) { schrank.lampe(t, 'redet'); await L.sag(id, p); schrank.lampe(t, 'an'); } };
      /* Während jemand redet, darf man schon die nächste Leitung antippen */
      let raus = null; const reden = async ids => { let zu = null; const weg = new Promise(gut => { zu = gut; hoerer = n => { hoerer = null; raus = n; S.stopp(); gut(); }; nehm = x => { hoerer = null; raus = x; S.stopp(); gut(); }; kabelDran = 1; schrank.frei('alle'); }); const fertig = (async () => { for (const id of ids) { if (raus != null) return; schrank.lampe(t, 'redet'); await L.sag(id, p); if (raus == null) schrank.lampe(t, 'an'); } })(); await w(Promise.race([weg, fertig])); hoerer = null; zu(); return raus == null; };
      if (!await reden(ANTWORT[t])) { ton.leitung(false); naechste = raus; continue; }
      if (NACH[t]) { const b = knopf(A.frag[String(t)], 'sp-knopf', () => nehm('frag')); wahl.replaceChildren(b, mantel); const x = await warteAuf('alle', 1); if (x !== 'frag') { ton.leitung(false); naechste = x; continue; } wahl.replaceChildren(mantel); if (!await reden(NACH[t])) naechste = raus; ton.leitung(false); continue; }
      if (t === 8) { const b = knopf(A.frag['8'], 'sp-knopf', () => nehm('frag')); wahl.replaceChildren(b, mantel); const x = await warteAuf('alle', 1); if (x !== 'frag') { ton.leitung(false); naechste = x; continue; } wahl.replaceChildren(); schrank.frei(); await rede(['w2']); await w(warte(S.still ? 0 : 700)); if (await huber(L, p, tu, wahl, rede, warteAuf, x => nehm(x))) return 'finale'; ton.leitung(false); ton.klack(); ruhe(); melde(tu, ''); p.el.replaceChildren(); p.zeilen.length = 0; schrank.leer(); schrank.dunkel(); continue; }
      ton.leitung(false);
    }
  }
  /* Huber fragt, die Antwort ist immer eine Leitung */
  async function huber(L, p, tu, wahl, rede, warteAuf, nimm) {
    const zu = knopf(A.auflegen, 'sp-text', () => nimm('zu')), sprich = rede; rede = async ids => { zu.disabled = true; await sprich(ids); zu.disabled = false; }; wahl.replaceChildren(zu); await rede(['h1']); let wo = 0, woher = false; zeigJetzt();
    for (;;) {
      melde(tu, woher ? A.wirklich : wo ? A.woher : A.wo); const n = await warteAuf('alle', 1); if (n === 'zu') return false; if (typeof n !== 'number') continue; const b = schrank.felder[n]; b.classList.remove('sp-zeigt'); void b.offsetWidth; b.classList.add('sp-zeigt'); schrank.frei(); melde(tu, '');
      if (woher) { if (n === 11) { await rede(['h4']); return true; } await rede(['h11']); continue; }
      if (wo) { if (n === 6 || n === 7) { woher = true; await rede(['h3']); if (wo === 11) { await rede(['h4']); return true; } } else await rede(['h11']); continue; }
      if (n === 9) { wo = 9; await rede(['h2']); } else if (n === 11) { wo = 11; await rede(['h10']); } else await rede(['h11']);
    }
  }
  function tippWeiter() { const da = $('.sp-lage[data-was=tipp]', sek); if (da) da.remove(); const d = neu('div', 'sp-tippzettel'); tipps = Math.min(tipps + 1, A.tipps.length); A.tipps.slice(0, tipps).forEach(t => d.append(absatz(t))); const war = $('.sp-lage', sek); if (war) war.remove(); lege('tipp', d); $('[data-a=tipp]', ablage).textContent = tipps < A.tipps.length ? A.tipp_n : A.tipp; zaehl('Tipp', String(tipps)); }

  /* ---------- Der dunkle Hausflur: über die ganze Seite ---------- */
  function vorhang(bild, alt) { flur.replaceChildren(); flur.hidden = false; flur.className = 'sp-flur'; flur.setAttribute('role', 'dialog'); flur.setAttribute('aria-modal', 'true'); flur.setAttribute('aria-label', A.h); flur.tabIndex = -1; const b = neu('div', 'sp-fbild'), i = neu('img'); i.src = S.ORT + 'bild/' + bild + '.webp'; i.alt = alt; b.append(i); const t = neu('div', 'sp-ftext'), x = knopf('×', 'sp-fzu', () => { vorhangAuf(); arbeit.classList.remove('sp-finster'); ruhezustand(); hin(sek); }); x.setAttribute('aria-label', A.zu); flur.append(b, t, x); document.body.append(flur); $$('header.top,main,footer').forEach(e => { e.inert = true; }); S.html.classList.add('sp-zu'); void flur.offsetWidth; flur.classList.add('sp-da'); flur.focus({ preventScroll: true }); return { b, i, t }; }
  function vorhangAuf() { flur.classList.remove('sp-da'); S.html.classList.remove('sp-zu'); $$('header.top,main,footer').forEach(e => { e.inert = false; }); ton.ruhe(); const f = flur; jetzt.tabIndex = -1; jetzt.focus({ preventScroll: true }); setTimeout(() => { if (!f.classList.contains('sp-da')) { f.hidden = true; f.replaceChildren(); } }, ruhig() ? 0 : 700); }
  async function lauf(L) {
    zaehl('Falscher Weg'); stand.w = 1; sichere(); S.stopp(); ton.leitung(false); schrank.frei(); const v = vorhang('tuer', A.tuer_alt); ton.schritte(); for (const x of A.lauf) { const q = absatz(x); v.t.append(q); await L.w(warte(ruhig() ? 200 : 1500)); } ton.tuer(); await L.w(new Promise(gut => { const k = knopf(A.lauf_k, 'btn big', gut); v.t.append(k); k.focus({ preventScroll: true }); })); vorhangAuf(); buchNeu();
  }
  /* Fünf Sekunden nichts berühren. Wer tippt oder scrollt, lässt die Stufe knarren. */
  async function stillhalten(L, v, sag) {
    let gestoert = false; const stoer = e => { if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; gestoert = true; }, arten = ['pointerdown', 'keydown', 'wheel', 'touchmove']; arten.forEach(a => an(flur, a, stoer, { passive: true }));
    try { sag.textContent = A.still; for (;;) { gestoert = false; flur.classList.add('sp-atem'); let ok = true; for (let i = 0; i < 25; i++) { if (i % 5 === 0) ton.herz(); await L.w(warte(200)); if (gestoert) { ok = false; break; } } flur.classList.remove('sp-atem'); if (ok) return; ton.knarr(); sag.textContent = A.knarr; await L.w(warte(2400)); } } finally { arten.forEach(a => flur.removeEventListener(a, stoer)); flur.classList.remove('sp-atem'); }
  }
  async function finale(L) {
    const w = L.w; S.vorab(['b12', 'a11', 'h5', 'b13', 'h6', 'h7', 'h8', 'l5', 'h9', 'l6']); schrank.frei(); schrank.leer(); await w(new Promise(gut => { leeren($('.sp-protokoll', jetzt), absatz('', 'sp-knoepfe')); const k = knopf(A.licht, 'btn big', gut); $('.sp-knoepfe', jetzt).append(k); hin(k, 'nearest'); }));
    ton.leitung(false); ton.schalter(); arbeit.classList.add('sp-finster'); schrank.dunkel(); await w(warte(ruhig() ? 100 : 900)); const v = vorhang('flur', A.flur_alt), sag = absatz(A.flur, 'sp-fsag'); sag.setAttribute('role', 'status'); v.t.append(sag); const hell = new Image(); hell.src = S.ORT + 'bild/ende.webp'; hell.alt = A.ende_alt; await w(warte(ruhig() ? 900 : 3200)); ton.schritte(); await stillhalten(L, v, sag);
    sag.textContent = A.warten; ton.klinke(); await w(warte(1500)); sag.remove(); const p = Protokoll({ schrift: true }); p.modus(true, true); v.t.append(p.el); for (const id of ['b12', 'a11']) { await L.sag(id, p, { raum: true, leise: id === 'a11' }); await w(warte(250)); }
    await w(warte(500)); ton.schalter(); hell.className = 'sp-hell'; v.b.append(hell); void hell.offsetWidth; hell.classList.add('sp-an'); for (const id of ['h5', 'b13', 'h6']) { await L.sag(id, p, { raum: true }); await w(warte(300)); }
    await w(warte(900)); p.el.replaceChildren(); p.zeilen.length = 0; await L.sag('h7', p, { raum: true }); const wahl = await w(new Promise(gut => { const z = absatz('', 'sp-knoepfe'), f = absatz(A.frage, 'sp-tu'); z.append(...A.antwort.map((t, i) => knopf(t, 'sp-knopf', () => { z.remove(); f.remove(); flur.focus({ preventScroll: true }); gut(i); }))); v.t.append(f, z); $('button', z).focus({ preventScroll: true }); }));
    zaehl('Schluss', wahl ? 'verraten' : 'geschwiegen'); for (const id of wahl ? ['h9', 'l6'] : ['h8', 'l5']) { await L.sag(id, p, { raum: Z[id][0] === 'huber' }); await w(warte(250)); }
    stand.e = 1; sichere(); await w(warte(900)); schluss(v.t);
  }
  function schluss(t) {
    flur.classList.add('sp-ende'); const ul = neu('ul'), kn = absatz('', 'sp-knoepfe'), cta = neu('a', 'btn big', D.spiel[1]); cta.href = D.spiel[0]; A.so.forEach(x => ul.append(neu('li', '', x))); const zurueck = knopf(A.zu, 'sp-text', () => { vorhangAuf(); arbeit.classList.remove('sp-finster'); ruhezustand(); hin(sek); }), meld = absatz('', 'sp-meld'); meld.setAttribute('role', 'status');
    kn.append(cta, knopf(A.teilen, 'sp-knopf', async () => { const r = await S.teile(A.teiltext, location.href.replace(/[?#].*$/, '') + '#amt'); if (r) { melde(meld, r === 'geteilt' ? D.ueb.geteilt : r === 'kopiert' ? D.ueb.link_da : D.ueb.link_hand + ' ' + r); zaehl('Weitergegeben'); } }), zurueck);
    t.append(neu('h3', '', A.so_h), ul, absatz(setze(A.bilanz, { n: Math.min(4, stand.v || 0) }), 'sp-bilanz'), absatz(A.cta_p), kn, meld); zaehl('Fall geloest', String(stand.v || 0)); if (t.scrollHeight > innerHeight * .5) $('h3', t).scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' });
  }

  /* ---------- Ablauf ---------- */
  async function schicht(still, ab) {
    S.stellStill(!!still); if (!still) S.bereit(); const L = Lauf(); arbeit.dataset.stand = 'an'; arbeit.classList.remove('sp-finster'); schrank.dunkel(); schrank.leer(); buchNeu(); $('[data-a=tipp]', ablage).hidden = true; ablage.hidden = !ab; zeigJetzt();
    try {
      let davor = null; if (!ab) { S.vorab(['n1', 'n2', 'n3', 'n4', ...RUFE[0].erst, ...RUFE[0].dann]); await einweisung(L); }
      for (let i = ab || 0; i < 4; i++) {
        davor = await gespraech(L, i, davor);
        if (i === 1) { const tu = absatz(A.polizei, 'sp-tu'); tu.setAttribute('role', 'status'); leeren(absatz(davor, 'sp-ja'), tu); zeigJetzt(); for (;;) { const t = await L.w(tippe('alle', 1)); if (t === 1) break; wackle(t); } schrank.frei(); await L.w(schrank.stecke(1, 1)); await L.w(warte(700)); davor = A.tot; schrank.leer(); }
      }
      for (;;) { const r = await frei(L, davor); davor = null; if (r === 'finale') break; }
      await finale(L);
    } catch (e) { if (e !== WEG) throw e; }
  }
  /* Vor dem Anfang, nach dem Ende und beim Wiederkommen */
  function ruhezustand() {
    nr++; S.stopp(); ton.ruhe(); hoerer = null; schrank.frei(); schrank.dunkel(); schrank.lampe(2, 'blinkt'); arbeit.dataset.stand = 'vor'; ablage.hidden = true; const lage = $('.sp-lage', sek); if (lage) lage.remove(); leeren(start); const kn = $('.sp-knoepfe', start), alt = $('[data-a=weiter]', start), n = stand.n || 0; if (alt) alt.remove(); buch.hidden = true;
    $('[data-a=start]', start).textContent = stand.e ? A.neu : A.start; if (n && !stand.e) { const b = knopf(setze(A.zurueck, { z: A.gespraech[Math.min(3, n)].zeit }), 'btn big'); b.dataset.a = 'weiter'; kn.prepend(b); } $('[data-a=start]', start).className = n && !stand.e ? 'sp-knopf' : 'btn big';
  }
  an(sek, 'click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a; if (a === 'start' || a === 'stumm') { stand = {}; sichere(); zaehl('Nachtschicht', a); schicht(a === 'stumm', 0); } else if (a === 'weiter') { zaehl('Nachtschicht', 'weiter'); schicht(S.still, Math.min(4, stand.n || 0)); } else if (a === 'heft') zeigHeft(); else if (a === 'karte') zeigKarte(); else if (a === 'tipp') tippWeiter(); });
  an($('[data-geh]'), 'click', e => { e.preventDefault(); S.stoppeUeb && S.stoppeUeb(); hin(sek); if (arbeit.dataset.stand === 'vor') { const w = $('[data-a=weiter]', start) || $('[data-a=start]', start); w.click(); } });
  an(document, 'keydown', e => { if (e.key === 'Escape' && flur.classList.contains('sp-da')) { const x = $('.sp-fzu', flur); if (x) x.click(); } });
  Object.assign(S, { Protokoll }); ruhezustand();
})();
/* Hörprüfung, Verzeichnis, eigene Geheimsprache mit Spickzettel. */
(() => {
  'use strict';
  const S = window.TFSprache; if (!S) return;
  const { $, $$, D, M, l, an, setze, neu, knopf, melde, zaehl, lager, merken, zeige, vergleiche, hin, ton } = S;

  /* Ein Abspielknopf, der beim Laufen zum Stoppknopf wird. Überall auf der Seite läuft höchstens eine Stimme. */
  let laeuft = null; const PFEIL = 'M8 5.5v13l11-6.5z', HALT = 'M7 6h10v12H7z';
  async function spiele(b, f) { if (laeuft) { const war = laeuft; S.stopp(); ruhe(); if (war === b) return 'stopp'; } laeuft = b; b.classList.add('sp-laeuft'); const p = $('path', b); if (p) p.setAttribute('d', HALT); const w = await f(); if (laeuft === b) ruhe(); return w; }
  function ruhe() { if (!laeuft) return; laeuft.classList.remove('sp-laeuft'); const p = $('path', laeuft); if (p) p.setAttribute('d', PFEIL); laeuft = null; }
  S.spiele = spiele;

  /* ---------- Hörprüfung ---------- */
  (() => {
    const bogen = $('.sp-bogen'); if (!bogen) return; const P = D.pruef, reihen = $$('ol>li', bogen), stempel = $('.sp-stempel', bogen), TEMPO = [.78, .9, 1, 1.18, 1.36], stand = Array(5).fill(0), fehl = Array(5).fill(0);
    const id = i => 'u' + (i + 1), satz = i => D.zeilen[id(i)][2];
    reihen.forEach((li, i) => {
      const b = $('.sp-spiel', li), f = $('input', li), los = $('[data-pr]', li), meld = $('.sp-pf .sp-klein', li);
      an(b, 'click', async () => { const [, art, text] = D.zeilen[id(i)], w = await spiele(b, () => S.sprich(art, text, { id: id(i), tempo: TEMPO[i], art: null })); if (w === 'stumm') { meld.replaceChildren(D.ueb.stumm + ' ', neu('span', 'sp-geschrieben')); zeige($('.sp-geschrieben', meld), art, text); } });
      const fertig = (gut) => { stand[i] = gut ? 1 : 2; li.classList.add(gut ? 'sp-ok' : 'sp-gezeigt'); f.readOnly = true; f.value = satz(i); los.hidden = true; const z = $('.sp-zeigen', li); if (z) z.remove(); melde(meld, gut ? P.ja : ''); if (stand.every(Boolean)) ende(); };
      const pruefe = () => { if (stand[i]) return; if (!f.value.trim()) { f.focus(); return; } const v = vergleiche(f.value, satz(i)); if (v.alle) { ton.stift(); fertig(true); return; } ton.nein(); melde(meld, v.gut.length ? setze(P.teil, { w: v.gut.join(', ') }) : P.nein); if (++fehl[i] > 1 && !$('.sp-zeigen', li)) { const z = knopf(P.zeig, 'sp-text sp-zeigen', () => { z.remove(); fertig(false); }); meld.after(z); } };
      an(los, 'click', pruefe); an(f, 'keydown', e => { if (e.key === 'Enter') { e.preventDefault(); pruefe(); } });
    });
    function ende() { const n = stand.filter(x => x === 1).length; stempel.hidden = false; stempel.replaceChildren(neu('b', '', setze(n === 5 ? P.erg[2] : n > 2 ? P.erg[1] : P.erg[0], { n })), ' ', knopf(P.neu, 'sp-text', () => { stempel.hidden = true; bogen.classList.remove('sp-bestanden'); reihen.forEach((li, i) => { stand[i] = fehl[i] = 0; li.classList.remove('sp-ok', 'sp-gezeigt'); const f = $('input', li); f.readOnly = false; f.value = ''; $('[data-pr]', li).hidden = false; melde($('.sp-pf .sp-klein', li)); }); hin(bogen); })); if (n > 2) bogen.classList.add('sp-bestanden'); ton.stempel(); zaehl('Hoerpruefung', String(n)); }
  })();

  /* ---------- Verzeichnis ---------- */
  $$('[data-b]').forEach(b => { const art = b.dataset.b; an(b, 'click', async () => { const w = await spiele(b, () => S.sprich(art, D.bsp[art], { tempo: .92 })); if (w === 'stumm') { const p = b.parentNode; if (!$('.sp-klein', p)) p.append(neu('span', 'sp-klein', D.ueb.stumm)); } else zaehl('Verzeichnis', art); }); });
  $$('[data-g]').forEach(b => an(b, 'click', async () => { const w = await spiele(b, () => S.sprich(null, b.dataset.t, { id: b.dataset.g, tempo: .95 })); if (w === 'stumm') { const p = b.parentNode; if (!$('.sp-klein', p)) p.append(neu('span', 'sp-klein', D.ueb.stumm)); } else zaehl('Verzeichnis', 'gauner'); }));
  $$('[data-nimm]').forEach(a => an(a, 'click', e => { e.preventDefault(); S.stopp(); const art = a.dataset.nimm; S.nimm(art, D.bsp[art]); hin($('#uebersetzer')); $('#sp-text').focus({ preventScroll: true }); }));

  /* ---------- Eigene Geheimsprache ---------- */
  (() => {
    const sek = $('.sp-eigen'); if (!sek) return; const E = D.eigen, feld = $('#sp-silbe', sek), name = $('#sp-ename', sek), meld = $('.sp-emeld', sek), unten = $('.sp-etext .sp-meld', sek), karte = $('.sp-karte', sek); let i = Math.max(0, E.liste.indexOf(S.silbe)), eigenerName = lager('tf_sprache_name') || '';
    const vorname = () => setze(E.name_v, { s: S.silbe, S: S.silbe.charAt(0).toUpperCase() + S.silbe.slice(1) }).replace(/-/g, '-\u2060'), titel = () => eigenerName || vorname();
    /* Lange Kunstwörter nicht mitten durchbrechen: Die Schrift wird kleiner, bis das längste Wort in die Zeile passt. */
    const passe = (e, min) => { const s = e.style; s.fontSize = ''; const b = e.clientWidth; if (!b) return; s.overflowWrap = 'normal'; s.width = 'min-content'; const w = e.offsetWidth; s.overflowWrap = s.width = ''; if (w > b - 1) s.fontSize = Math.max(min, Math.floor(parseFloat(getComputedStyle(e).fontSize) * (b - 2) / w * 10) / 10) + 'px'; }, passend = () => { passe($('h3', karte), 15); passe($('.sp-ksatz', karte), 13); const d = $$('dd', karte); d.forEach(x => passe(x, 11)); };
    function male() { $('h3', karte).textContent = titel(); $('.sp-kregel', karte).textContent = S.artregel('eigen'); zeige($('.sp-ksatz', karte), 'eigen', E.satz); $('dl', karte).replaceChildren(...E.woerter.map(w => { const d = neu('div'), dd = neu('dd'); zeige(dd, 'eigen', w); d.append(neu('dt', '', w), dd); return d; })); name.placeholder = vorname(); if (document.activeElement !== name) name.value = eigenerName; passend(); }
    const nimm = s => { const ok = S.setzeSilbe(s); feld.classList.toggle('sp-falsch', !ok && !!s); melde(meld, ok || !s ? '' : E.fehler); if (ok) male(); return ok; };
    feld.value = S.silbe; male(); an(window, 'resize', passend); if (document.fonts && document.fonts.ready) document.fonts.ready.then(passend); an(feld, 'input', () => nimm(feld.value)); an(window, 'sp-silbe', e => { feld.value = e.detail; male(); });
    an(name, 'input', () => { eigenerName = name.value.trim(); merken('tf_sprache_name', eigenerName || null); male(); });
    an($('form', sek), 'submit', e => e.preventDefault());
    an(sek, 'click', async e => {
      const b = e.target.closest('[data-e]'); if (!b) return; const a = b.dataset.e; melde(unten, '');
      if (a === 'neu') { i = (i + 1) % E.liste.length; feld.value = E.liste[i]; nimm(feld.value); }
      else if (a === 'hoer') { b.textContent = b.textContent === E.hoer ? D.ueb.stopp : E.hoer; const w = await spiele(b, () => S.sprich('eigen', E.satz, { tempo: .92 })); b.textContent = E.hoer; if (w === 'stumm') melde(unten, D.ueb.stumm); }
      else if (a === 'nimm') { S.nimm('eigen', E.satz); hin($('#uebersetzer')); }
      else if (a === 'druck') { b.disabled = true; try { await S.lade('druck'); S.speichere(await window.TFSpickzettel({ titel: titel(), regel: S.artregel('eigen'), satz: E.satz }), E.datei + '.pdf'); zaehl('Spickzettel'); } catch (x) { console.warn(x); } b.disabled = false; }
    });
  })();
})();
/* Ein geheimer Anruf, Adresse mit #a=…e: Statt des Gesprächszettels hängt eine einzelne Leitung im Kopf, das Lämpchen blinkt, das Schild trägt den Namen. Stecken, hören, aufschreiben, zurückrufen. */
(() => {
  'use strict';
  const S = window.TFSprache, kopf = S && S.$('.sp-kopf'); if (!kopf || !S.VOR) return;
  const { $, D, M, l, an, setze, neu, knopf, absatz, melde, warte, ruhig, zaehl, zeige, vergleiche, klar, hin, ton } = S, P = D.anruf, html = S.html, vorn = $('.sp-vorn', kopf), h1 = $('h1', vorn), lead = $('.lead', vorn), alt = [h1.textContent, lead.textContent];
  let gast = null, nr = 0;
  function schliesse() { nr++; S.stopp(); ton.leitung(false); if (gast) { gast.remove(); gast = null; } html.classList.remove('sp-gastda'); h1.textContent = alt[0]; lead.textContent = alt[1]; if (location.hash.startsWith(S.VOR)) history.replaceState(null, '', location.pathname + location.search); if (S.silbe) M.eigen(l, S.silbe); }

  S.empfang = (p, probe) => {
    schliesse(); const ich = ++nr, von = (p.v || '').trim(); if (p.a === 'eigen') M.eigen(l, p.s); html.classList.add('sp-gastda'); h1.textContent = von ? setze(P.h_von, { von }) : P.h; lead.textContent = P.p; if (!probe) zaehl('Anruf angenommen', p.a);
    gast = neu('div', 'sp-gast'); const nah = neu('button', 'sp-nah'), lampe = neu('i', 'sp-lampe'), schild = neu('span', 'sp-schild'), faden = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), stoepsel = neu('i', 'sp-stoepsel'), platz = neu('div', 'sp-gplatz'), tu = absatz('', 'sp-tu'), was = absatz('', 'sp-aus sp-gwas');
    nah.type = 'button'; nah.setAttribute('aria-label', setze(D.amt.nr, { n: '', w: von || P.unbekannt }).replace(/\s+,/, ',') + ', ' + D.amt.an); schild.append(neu('span', '', von || P.unbekannt)); if ((von || '').length > 14) schild.classList.add('sp-eng'); faden.setAttribute('viewBox', '0 0 100 60'); faden.setAttribute('preserveAspectRatio', 'none'); faden.setAttribute('class', 'sp-faden'); faden.innerHTML = '<path d="M50 0C50 13 58 14.5 70 15.5S92 18 104 19"/><path d="M50 0C50 13 58 14.5 70 15.5S92 18 104 19"/>'; nah.append(lampe, schild, faden, stoepsel); tu.setAttribute('role', 'status'); was.hidden = true; gast.append(nah, platz); platz.append(tu, was); vorn.after(gast); lampe.classList.add('sp-an'); nah.dataset.licht = 'blinkt'; scrollTo({ top: 0, behavior: 'instant' });
    const laeutet = setInterval(() => { if (ich !== nr || nah.dataset.licht !== 'blinkt') clearInterval(laeutet); }, 4000); let tempo = 1, form = null, schrift = false, dran = false;

    async function hoer(t) {
      tempo = t || tempo; if (dran) { S.stopp(); } dran = true; nah.dataset.licht = 'redet'; ton.leitung(true); const w = await S.sprich(p.a, p.t, { tempo, telefon: true }); if (ich !== nr) return; dran = false; nah.dataset.licht = 'an'; ton.leitung(false); if (w === 'stumm' && !schrift) { melde(tu, P.stumm); zeigSchrift(); }
    }
    function zeigSchrift() { schrift = true; was.hidden = false; zeige(was, p.a, p.t); }
    an(nah, 'click', async () => { if (nah.dataset.licht !== 'blinkt') { hoer(1); return; } S.bereit(); nah.dataset.licht = 'an'; nah.setAttribute('aria-label', P.nochmal); nah.classList.add('sp-steckt'); if (!ruhig()) await warte(330); if (ich !== nr) return; ton.stecker(); fragen(); await warte(ruhig() ? 0 : 260); if (ich === nr) hoer(1); });

    function fragen() {
      form = neu('form', 'sp-gform'); form.noValidate = true; const f = neu('input'), los = neu('button', 'btn', P.pruefen), meld = absatz('', 'sp-meld'), kn = absatz('', 'sp-knoepfe'), lb = neu('label', '', P.frage); los.type = 'submit'; f.id = 'sp-gtext'; lb.htmlFor = f.id; f.type = 'text'; f.maxLength = 220; f.autocomplete = 'off'; f.spellcheck = false; f.enterKeyHint = 'done'; meld.setAttribute('role', 'status'); const regel = knopf(P.regel, 'sp-knopf', () => { melde(tu, setze(D.art[p.a][1], { s: p.s || '' })); }), zeig = knopf(P.zeig, 'sp-text', () => fertig(false)); zeig.hidden = true; let fehl = 0;
      kn.append(knopf(P.nochmal, 'sp-knopf', () => hoer(1)), knopf(P.langsam, 'sp-knopf', () => hoer(.62)), knopf(P.schrift, 'sp-knopf', e => { zeigSchrift(); e.currentTarget.hidden = true; zeig.hidden = false; }), regel, zeig); form.append(lb, f, los, meld, kn); platz.append(form);
      an(form, 'submit', e => { e.preventDefault(); if (!f.value.trim()) { f.focus(); return; } const v = vergleiche(f.value, p.t); if (v.alle) { fertig(true); return; } ton.nein(); melde(meld, v.gut.length ? setze(P.teil, { w: v.gut.join(', ') }) : P.nein); if (++fehl > 1) zeig.hidden = false; });
    }
    function fertig(gut) {
      S.stopp(); ton.leitung(false); if (gut) ton.stift(); if (!probe) zaehl(gut ? 'Anruf verstanden' : 'Anruf aufgedeckt', p.a); form.remove(); melde(tu, gut ? P.ja : ''); zeigSchrift(); const satz = absatz(p.t, 'sp-gklar'), kn = absatz('', 'sp-knoepfe'); satz.lang = D.spr[p.a] || l;
      kn.append(knopf(probe ? D.eigen.nimm && P.eigen : P.zurueck, 'btn big', () => { const a = p.a, s = p.s; schliesse(); if (a === 'eigen' && s) S.setzeSilbe(s); S.nimm(a, ''); $('.sp-rufen').open = true; hin($('.sp-ueb')); $('#sp-text').focus({ preventScroll: true }); }), knopf(P.nochmal, 'sp-knopf', () => hoer(1))); platz.append(satz, kn);
    }
  };
  function kaputt() { html.classList.add('sp-gastda'); h1.textContent = P.h; lead.textContent = P.kaputt; if (gast) gast.remove(); gast = neu('div', 'sp-gast sp-kaputt'); gast.append(knopf(P.eigen, 'btn big', schliesse)); vorn.after(gast); }
  function lies() {
    const h = location.hash; if (!h.startsWith(S.VOR)) { if (gast) schliesse(); return; } let p = null; const roh = h.slice(S.VOR.length).replace(/%3D/gi, '='); if (/e$/.test(roh)) { try { p = JSON.parse(klar(roh.slice(0, -1))); } catch (e) {} }
    if (!p || typeof p.t !== 'string' || !p.t.trim() || !D.art[p.a] || p.a === 'eigen' && !M.eigen(l, p.s)) { kaputt(); return; } p.t = p.t.slice(0, 220); p.v = typeof p.v === 'string' ? p.v.slice(0, 40) : ''; S.empfang(p, false);
  }
  an(window, 'hashchange', lies); lies();
})();
