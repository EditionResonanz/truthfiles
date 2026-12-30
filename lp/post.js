/* Truth Files · „Sag mir Bescheid, wenn ein neuer Fall erscheint“
   Double-Opt-in: Die Seite spricht nur mit unserer Kasse (POST /nl), die reicht an das Skript auf dem Webspace weiter. Kein Pop-up.
   Einbau:  <script src="/lp/post.js"></script>
            tfPost.mount(element, {lang:'de'|'en', quelle:'akt1'|'ende'|'website', nein:true})
   nein:true zeigt „Nein danke“; das Gerät merkt es sich (tf_post = 'nein').
   Nach der Anmeldung tf_post = 'wartet', nach dem Bestätigungslink 'an'. Im Spiel (nein:true) erscheint das Modul dann nicht mehr;
   auf der Website steht immer das Formular, bei 'an' mit einem Hinweis darüber. */
(() => {
'use strict';
const API = 'https://truthfiles-kasse.truthfiles.workers.dev/nl';
const T = {
  de: {k: 'Die nächste Akte', h: 'Sag mir Bescheid, wenn ein neuer Fall erscheint.',
       p: 'Eine kurze Mail, wenn der nächste wahre Fall freigegeben wird. Nichts sonst.',
       ph: 'deine@email.de', b: 'Benachrichtigen', no: 'Nein danke',
       legal: 'Du bekommst erst eine Mail zur Bestätigung. Abmelden geht jederzeit über den Link in jeder Mail. ',
       priv: 'Datenschutz', sent: 'Fast geschafft. Wir haben dir eine Mail von post@truthfiles.app geschickt. Öffne den Link darin und bestätige dort. Nichts da? Dann sieh im Spam-Ordner nach.',
       done: 'Du stehst auf der Liste. Wir melden uns, sobald die nächste Akte freigegeben ist.',
       bad: 'Diese Adresse sieht nicht richtig aus.', err: 'Das hat gerade nicht geklappt. Bitte versuche es später noch einmal.',
       schon: 'Auf diesem Gerät ist schon eine Adresse eingetragen. Du kannst hier eine weitere eintragen.'},
  it: {"k": "Il prossimo fascicolo", "h": "Avvisami quando esce un nuovo caso.", "p": "Una breve e-mail quando esce il prossimo caso vero. Nient’altro.", "ph": "tua@email.it", "b": "Avvisami", "no": "No, grazie", "legal": "Prima riceverai un’e-mail di conferma. Puoi disiscriverti in qualsiasi momento con il link presente in ogni e-mail. ", "priv": "Privacy", "sent": "Ci siamo quasi. Ti abbiamo inviato un’e-mail da post@truthfiles.app. Apri il link che contiene e conferma nella pagina. Non è arrivata? Controlla nello spam.", "done": "Sei nella lista. Ti avviseremo appena uscirà il prossimo fascicolo.", "bad": "Questo indirizzo non sembra corretto.", "err": "Non ha funzionato. Riprova più tardi.", "schon": "Su questo dispositivo è già iscritto un indirizzo. Qui puoi aggiungerne un altro."},
  fr: {k: "Le prochain dossier", h: "Préviens-moi quand une nouvelle affaire sort.", p: "Un court e-mail à la sortie de la prochaine affaire vraie. Rien d’autre.", ph: "ton@email.fr", b: "Me prévenir", no: "Non merci", legal: "Tu recevras d’abord un e-mail de confirmation. Tu peux te désinscrire à tout moment grâce au lien présent dans chaque e-mail. ", priv: "Confidentialité", sent: "C’est presque fini. Nous t’avons envoyé un e-mail depuis post@truthfiles.app. Ouvre le lien qu’il contient et confirme sur la page. Rien reçu ? Regarde dans tes spams.", done: "Tu es sur la liste. Nous te préviendrons dès la sortie du prochain dossier.", bad: "Cette adresse ne semble pas correcte.", err: "Cela n’a pas fonctionné. Réessaie plus tard.", schon: "Une adresse est déjà inscrite sur cet appareil. Tu peux en ajouter une autre ici."},
  es: {"k": "El próximo expediente", "h": "Avísame cuando salga un caso nuevo.", "p": "Un correo breve cuando se publique el próximo caso real. Nada más.", "ph": "tu@correo.com", "b": "Avisarme", "no": "No, gracias", "legal": "Primero recibirás un correo de confirmación. Puedes darte de baja en cualquier momento con el enlace que lleva cada correo. ", "priv": "Privacidad", "sent": "Casi está. Te hemos enviado un correo desde post@truthfiles.app. Abre el enlace que contiene y confirma en la página. ¿No ha llegado? Mira en la carpeta de spam.", "done": "Ya estás en la lista. Te avisaremos en cuanto se publique el próximo expediente.", "bad": "Esta dirección no parece correcta.", "err": "No ha funcionado. Inténtalo de nuevo más tarde.", "schon": "En este dispositivo ya hay una dirección registrada. Aquí puedes añadir otra."},
  en: {k: 'The next file', h: 'Tell me when a new case is released.',
       p: 'One short email when the next true case is released. Nothing else.',
       ph: 'you@email.com', b: 'Notify me', no: 'No thanks',
       legal: 'You will first get an email to confirm. Unsubscribe any time via the link in every email. ',
       priv: 'Privacy', sent: 'Almost there. We have sent you an email from post@truthfiles.app. Open the link in it and confirm on that page. Nothing there? Check your spam folder.',
       done: 'You are on the list. We will let you know as soon as the next file is released.',
       bad: 'That address does not look right.', err: 'That did not work just now. Please try again later.',
       schon: 'An address is already signed up on this device. You can add another one here.'}
};
const GUELTIG = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/;
const get = () => { try { return localStorage.getItem('tf_post') || ''; } catch (e) { return ''; } };
const set = v => { try { localStorage.setItem('tf_post', v); } catch (e) {} };
// Eine Anmeldung abschicken, Ergebnis 'ok', 'adresse' (abgelehnt) oder 'fehler'. Für das Formular hier und für Claras Zettel im Spiel (/lp/zettel/zettel.js).
function senden(email, lang, quelle, hp){
  const fd = new FormData(); fd.append('a', 'anmelden'); fd.append('email', email); fd.append('l', lang);
  fd.append('q', quelle || 'website'); fd.append('hp', hp || '');
  return fetch(API, {method: 'POST', body: fd, mode: 'cors', credentials: 'omit'})
    .then(r => r.json().then(j => [r.status, j]))
    .then(([s, j]) => {
      if (s === 200 && j.r === 'ok') { set('wartet'); return 'ok'; }   // 'wartet': erst nach dem Klick auf den Bestätigungslink eingetragen (M19)
      return j.r === 'adresse' ? 'adresse' : 'fehler';
    })
    .catch(() => 'fehler');
}
let css = false;
function style(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfpost{box-sizing:border-box;max-width:560px;margin:24px auto;padding:22px 22px 18px;background:#17110e;border:1px solid rgba(201,162,92,.45);color:#efe6d4;font:16px/1.5 system-ui,-apple-system,Segoe UI,sans-serif;text-align:left}
.tfpost *{box-sizing:border-box}
.tfpost .k{margin:0 0 6px;font:600 11px/1.2 system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#c9a25c}
.tfpost h3{margin:0 0 6px;font:700 clamp(19px,4.6vw,23px)/1.25 Georgia,'Times New Roman',serif;color:#efe6d4;overflow-wrap:anywhere}
.tfpost p{margin:0 0 12px;color:#cfc3ad;overflow-wrap:anywhere}
.tfpost form{display:flex;flex-wrap:wrap;gap:8px;margin:0}
.tfpost input[type=email]{flex:1 1 200px;min-width:0;padding:12px 12px;border:1px solid #5a4a3a;background:#0b0908;color:#efe6d4;font:16px system-ui,sans-serif;border-radius:2px}
.tfpost input[type=email]:focus{outline:2px solid #c9a25c;outline-offset:1px}
.tfpost button{flex:0 0 auto;padding:12px 18px;border:0;background:#9b1c1c;color:#fff;font:600 15px system-ui,sans-serif;cursor:pointer;border-radius:2px}
.tfpost button[disabled]{opacity:.6;cursor:default}
.tfpost .hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
.tfpost small{display:block;margin-top:10px;font-size:12.5px;line-height:1.45;color:#9d917c}
.tfpost small a{color:#c9a25c}
.tfpost .no{display:inline-block;margin-top:8px;padding:6px 0;background:none;color:#9d917c;font:13px system-ui,sans-serif;text-decoration:underline}
.tfpost .msg{margin:10px 0 0;color:#e7c98d}
.tfpost.ok .msg{color:#efe6d4}
.tfpost .schon{margin:0 0 10px;font-size:14px;color:#e7c98d}`;
  document.head.appendChild(s);
}
function mount(el, o = {}){
  if (!el) return null;
  const lang = o.lang === 'en' || o.lang === 'fr' || o.lang === 'it' || o.lang === 'es' ? o.lang : 'de', t = T[lang], st = get();
  if ((st === 'nein' || st === 'wartet') && o.nein) { el.hidden = true; return null; }
  style();
  const box = document.createElement('div'); box.className = 'tfpost';
  if (st === 'an' && o.nein) { el.hidden = true; return null; }    // im Spiel nicht nochmal zeigen
  // Auf der Website immer das Formular (Bernd 21.12.: das Briefsymbol darf nie ins Leere führen, vielleicht will jemand
  // eine andere Adresse eintragen). Ist auf dem Gerät schon jemand eingetragen, steht nur ein Hinweis darüber.
  const priv = o.privacy || ({en: '/en/privacy/', fr: '/fr/confidentialite/', it: '/it/privacy/', es: '/es/privacidad/'}[lang] || '/de/datenschutz/');
  box.innerHTML = `<p class="k"></p><h3></h3><p class="p"></p>
<form novalidate><input type="email" name="email" autocomplete="email" inputmode="email" required>
<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<button type="submit"></button></form><p class="msg" role="status" hidden></p>
<small><span class="l"></span><a target="_blank" rel="noopener"></a></small>`;
  const q = s => box.querySelector(s);
  q('.k').textContent = t.k; q('h3').textContent = t.h; q('.p').textContent = t.p;
  if (st === 'an') { const sc = document.createElement('p'); sc.className = 'schon'; sc.textContent = t.schon; q('form').before(sc); }
  const inp = q('input[type=email]'), btn = q('button'), msg = q('.msg');
  inp.placeholder = t.ph; inp.setAttribute('aria-label', t.ph); btn.textContent = t.b;
  q('.l').textContent = t.legal; q('small a').textContent = t.priv; q('small a').href = priv;
  if (o.nein) {
    const n = document.createElement('button'); n.type = 'button'; n.className = 'no'; n.textContent = t.no;
    n.addEventListener('click', () => { set('nein'); box.remove(); el.hidden = true; });
    box.appendChild(n);
  }
  const say = s => { msg.textContent = s; msg.hidden = false; };
  q('form').addEventListener('submit', e => {
    e.preventDefault();
    const v = inp.value.trim();
    if (!GUELTIG.test(v)) { say(t.bad); inp.focus(); return; }
    btn.disabled = true;
    senden(v, lang, o.quelle, q('.hp').value).then(r => {
      if (r !== 'ok') { say(r === 'adresse' ? t.bad : t.err); btn.disabled = false; return; }
      box.classList.add('ok'); q('form').remove(); say(t.sent);
      const n = q('.no'); if (n) n.remove();
    });
  });
  el.hidden = false; el.appendChild(box); return box;
}
// Bestätigen oder abmelden auf /xx/post/?a=ok|ab&t=…
function link(el, lang){
  const u = new URLSearchParams(location.search), a = u.get('a'), tk = u.get('t') || '';
  const L = lang === 'it' ? {"ok": ["Iscrizione confermata.", "Ti avviseremo appena uscirà il prossimo caso."], "ab": ["Disiscrizione completata.", "Il tuo indirizzo è stato cancellato. Non riceverai più e-mail."], "bad": ["Questo link non è più valido.", "Forse è già stato usato. Puoi iscriverti di nuovo dalla pagina iniziale."], "err": ["Non ha funzionato.", "Riapri il link tra un momento."], "wait": "Un momento…", "frage": {"ok": ["Confermare l’iscrizione", "Tocca il pulsante per confermare che vuoi ricevere un’e-mail quando esce un nuovo caso.", "Sì, avvisatemi"], "ab": ["Disiscriversi", "Tocca il pulsante e il tuo indirizzo verrà cancellato. Non riceverai più e-mail.", "Disiscrivimi"]}} : lang === 'es' ? {"ok": ["Confirmado.", "Te avisaremos en cuanto se publique el próximo caso."], "ab": ["Baja confirmada.", "Hemos borrado tu dirección. No recibirás más correos."], "bad": ["Este enlace ya no es válido.", "Quizá ya se usó. Puedes volver a apuntarte en la página de inicio."], "err": ["No ha funcionado.", "Vuelve a abrir el enlace en un momento."], "wait": "Un momento…", "frage": {"ok": ["Confirmar los avisos", "Toca el botón para confirmar que quieres recibir un correo cuando se publique un caso nuevo.", "Sí, quiero recibirlo"], "ab": ["Darse de baja", "Toca el botón y borraremos tu dirección. No recibirás más correos.", "Darme de baja"]}} : lang === 'fr' ? {ok: ["C’est confirmé.", "Nous te préviendrons dès la sortie de la prochaine affaire."], ab: ["Désinscription terminée.", "Ton adresse a été supprimée. Tu ne recevras plus d’e-mails."], bad: ["Ce lien n’est plus valable.", "Il a peut-être déjà été utilisé. Tu peux t’inscrire de nouveau sur la page d’accueil."], err: ["Cela n’a pas fonctionné.", "Rouvre le lien dans un instant."], wait: "Un instant …", frage: {ok: ["Confirmer l’inscription", "Touche le bouton pour confirmer que tu veux recevoir un e-mail à la sortie d’une nouvelle affaire.", "Oui, préviens-moi"], ab: ["Se désinscrire", "Touche le bouton et ton adresse sera supprimée. Tu ne recevras plus d’e-mails.", "Se désinscrire"]}} : lang === 'en' ? {
    ok: ['Confirmed.', 'You will hear from us when the next case is released.'],
    ab: ['Unsubscribed.', 'Your address has been deleted. No more emails.'],
    bad: ['This link is no longer valid.', 'Perhaps it was already used. You can sign up again on the start page.'],
    err: ['That did not work just now.', 'Please open the link again in a moment.'], wait: 'One moment …',
    frage: {ok: ['Confirm notifications', 'Tap the button to confirm that you want an email when a new case is released.', 'Yes, notify me'],
      ab: ['Unsubscribe', 'Tap the button and your address will be deleted. No more emails.', 'Unsubscribe']}} : {
    ok: ['Bestätigt.', 'Wir melden uns, sobald der nächste Fall freigegeben ist.'],
    ab: ['Abgemeldet.', 'Deine Adresse ist gelöscht. Es kommen keine Mails mehr.'],
    bad: ['Dieser Link gilt nicht mehr.', 'Vielleicht wurde er schon benutzt. Auf der Startseite kannst du dich neu eintragen.'],
    err: ['Das hat gerade nicht geklappt.', 'Bitte öffne den Link gleich noch einmal.'], wait: 'Einen Moment …',
    frage: {ok: ['Benachrichtigung bestätigen', 'Tippe auf den Knopf, um zu bestätigen, dass du eine Mail bekommen möchtest, sobald ein neuer Fall erscheint.', 'Ja, benachrichtigen'],
      ab: ['Abmelden', 'Tippe auf den Knopf, dann wird deine Adresse gelöscht. Es kommen keine Mails mehr.', 'Abmelden']}};
  const h = el.querySelector('h1'), p = el.querySelector('p.lead');
  const show = x => { h.textContent = x[0]; p.textContent = x[1]; };
  if (!/^[a-f0-9]{32}$/.test(tk) || (a !== 'ok' && a !== 'ab')) { show(L.bad); return; }
  // Gesamtprüfung 21.12. (M19): Erst ein ausdrücklicher Tipp bestätigt oder meldet ab. Eine Linkvorschau, die die Seite
  // nur lädt (auch mit JavaScript), ändert nichts. Der Knopf bleibt nach einem Fehler bedienbar.
  const F = L.frage[a]; show(F);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = F[2];
  b.style.cssText = 'border:0;cursor:pointer;margin:6px 0 8px';
  p.insertAdjacentElement('afterend', b);
  let lauf = false;
  b.addEventListener('click', () => {
    if (lauf) return; lauf = true; b.disabled = true; p.textContent = L.wait;
    const fd = new FormData(); fd.append('a', a === 'ok' ? 'bestaetigen' : 'abmelden'); fd.append('t', tk);
    const ab = typeof AbortController === 'function' ? new AbortController() : null, uhr = ab && setTimeout(() => ab.abort(), 20000);
    fetch(API, {method: 'POST', body: fd, mode: 'cors', credentials: 'omit', ...(ab ? {signal: ab.signal} : {})})
      .then(r => r.json().then(j => [r.status, j])).finally(() => clearTimeout(uhr))
      .then(([s, j]) => { if (s === 200 && j.r === 'ok') { b.remove(); show(a === 'ok' ? L.ok : L.ab); set(a === 'ok' ? 'an' : ''); }
        else { show(s === 404 || s === 400 ? L.bad : L.err); if (s !== 404 && s !== 400) { lauf = false; b.disabled = false; } else b.remove(); } })
      .catch(() => { show(L.err); lauf = false; b.disabled = false; });
  });
  history.replaceState(null, '', location.pathname);   // Token nicht in der Adresszeile lassen (bleibt für den Knopf im Speicher)
}
window.tfPost = {mount, link, senden, stand: get, nein: () => set('nein'), text: l => T[l] || T.en, gueltig: v => GUELTIG.test(v)};
document.querySelectorAll('[data-tfpost]').forEach(el => mount(el, {lang: el.dataset.lang, quelle: el.dataset.tfpost, nein: el.hasAttribute('data-nein'), privacy: el.dataset.privacy}));
const pl = document.querySelector('[data-tfpost-link]'); if (pl) link(pl, pl.dataset.lang);
})();
