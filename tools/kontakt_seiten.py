"""Kontaktseiten für tools/seiten.py, je Sprache: /de/kontakt/, /en/contact/, /fr/contact/ (IT /it/contatti/, ES /es/contacto/ vorbereitet).
KONTAKT[l] = (slug, Titel, Zurück-Text, HTML), gleiche Form wie IMP und WIDERRUF. Gebaut wird nur, was in site.json als Sprache steht.
IMPRESSUM[l] = Zeile für den Abschnitt „Kontakt“ im Impressum. DATENSCHUTZ[l] = eigener Abschnitt (Überschrift + Absatz) vor „Deine Rechte“.
Der Versand läuft über die Kasse (POST /kontakt), die an tf-post/kontakt.php auf dem Webspace weiterreicht; Ablauf in lp/kontakt.js."""
import json, html

STIL = '''<style>
.kf{margin-top:28px}.kf[hidden],.kf [hidden]{display:none}
.kf label{display:block;margin:0 0 18px;font:600 15px system-ui,sans-serif;color:#efe6d4}
.kf label small{font-weight:400;color:#b5a892}
.kf input,.kf select,.kf textarea{display:block;width:100%;box-sizing:border-box;margin-top:7px;padding:13px 12px;font:16px/1.45 system-ui,sans-serif;color:#efe6d4;background:#17110e;border:1px solid #7d6a50;border-radius:3px}
.kf textarea{min-height:190px;resize:vertical}
.kf select option{background:#17110e;color:#efe6d4}
.kf [aria-invalid=true]{border-color:#ff8a7a}
.kf :focus-visible{outline:3px solid #e7c98d;outline-offset:2px}
.kf .btn{border:0;cursor:pointer;margin:6px 12px 0 0;border-radius:3px}.kf .btn:disabled{opacity:.6;cursor:default}
.kf .zaehler{display:block;margin-top:6px;font:400 13px system-ui,sans-serif;color:#9d917c;text-align:right}
.kf .honig{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.kf h2{outline:0}.kf .meldung{min-height:1.6em;color:#ffb3a6;font-weight:600}
</style>'''

ARTEN = ('frage', 'kauf', 'fehler', 'presse', 'recht', 'sonst')

K = {
'de': dict(slug='kontakt', zurueck='Zur Startseite', titel='Kontakt',
  lead='Eine Frage zum Spiel, ein Problem mit einem Kauf, ein Fehler, den du gefunden hast? Schreib uns hier. Die Nachricht geht direkt an unser Postfach.',
  art='Worum geht es?', arten=['Frage zum Spiel', 'Kauf oder Freischaltung', 'Fehler melden', 'Presse oder Zusammenarbeit', 'Datenschutz oder Recht', 'Etwas anderes'],
  name='Dein Name', frei='(freiwillig)', email='Deine E-Mail-Adresse', emailX='Dorthin schicken wir unsere Antwort.',
  text='Deine Nachricht', textX='Bei einem Kauf hilft uns das Kaufdatum oder die Bestellnummer, bei einem Fehler Fall, Gerät und Browser.',
  honig='Dieses Feld bitte leer lassen', senden='Nachricht senden', fertig='Danke, deine Nachricht ist angekommen',
  widerruf='Einen Kauf widerrufen kannst du am schnellsten auf der Seite <a href="../widerruf/">Vertrag widerrufen</a>.',
  ohne='Lieber per E-Mail? Schreib an <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.',
  daten='Was mit deinen Angaben geschieht, steht im <a href="../datenschutz/">Datenschutz</a>.',
  js=dict(fehlt=dict(email='Bitte prüfe die E-Mail-Adresse.', text='Bitte schreib uns ein paar Worte mehr (mindestens 10 Zeichen).'),
    lang='Die Nachricht ist zu lang (höchstens 5.000 Zeichen).', links='Bitte höchstens drei Links in die Nachricht setzen.',
    wartet='Wird gesendet …', grenze='Du hast gerade schon mehrere Nachrichten geschickt. Bitte versuch es später noch einmal.',
    alt='Die Seite war zu lange offen. Bitte lade sie neu und schick die Nachricht noch einmal.',
    stoerung='Das hat gerade nicht geklappt. Versuch es gleich noch einmal oder schreib an post@truthfiles.app.',
    danke='Wir antworten dir so bald wie möglich an {e}. Sieh bei Gelegenheit auch im Spam-Ordner nach.', zeichen='{n} von 5.000 Zeichen')),
'en': dict(slug='contact', zurueck='To the start page', titel='Contact',
  lead='A question about the game, a problem with a purchase, a bug you have found? Write to us here. Your message goes straight to our inbox.',
  art='What is it about?', arten=['Question about the game', 'Purchase or unlocking', 'Report a bug', 'Press or partnership', 'Privacy or legal', 'Something else'],
  name='Your name', frei='(optional)', email='Your email address', emailX='This is where we will send our reply.',
  text='Your message', textX='For a purchase, the purchase date or order number helps us. For a bug, tell us the case, device and browser.',
  honig='Please leave this field empty', senden='Send message', fertig='Thank you, your message has arrived',
  widerruf='The quickest way to withdraw from a purchase is the page <a href="../withdrawal/">Withdraw from contract here</a>.',
  ohne='Prefer email? Write to <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.',
  daten='See our <a href="../privacy/">privacy policy</a> for what happens to your details.',
  js=dict(fehlt=dict(email='Please check the email address.', text='Please write a few more words (at least 10 characters).'),
    lang='The message is too long (5,000 characters at most).', links='Please include no more than three links.',
    wartet='Sending …', grenze='You have just sent several messages. Please try again later.',
    alt='This page has been open too long. Please reload it and send your message again.',
    stoerung='That did not work just now. Try again in a moment or write to post@truthfiles.app.',
    danke='We will reply to {e} as soon as we can. It is worth checking your spam folder too.', zeichen='{n} of 5,000 characters')),
'fr': dict(slug='contact', zurueck='Page d’accueil', titel='Contact',
  lead='Une question sur le jeu, un souci avec un achat, une erreur repérée ? Écris-nous ici. Ton message arrive directement dans notre boîte mail.',
  art='De quoi s’agit-il ?', arten=['Question sur le jeu', 'Achat ou déblocage', 'Signaler une erreur', 'Presse ou partenariat', 'Données personnelles ou droit', 'Autre chose'],
  name='Ton nom', frei='(facultatif)', email='Ton adresse e-mail', emailX='C’est à cette adresse que nous répondrons.',
  text='Ton message', textX='Pour un achat, la date ou le numéro de commande nous aide. Pour une erreur, indique l’affaire, l’appareil et le navigateur.',
  honig='Merci de laisser ce champ vide', senden='Envoyer le message', fertig='Merci, ton message est bien arrivé',
  widerruf='Pour te rétracter d’un achat, le plus rapide est la page <a href="../retractation/">Renoncer au contrat ici</a>.',
  ohne='Tu préfères l’e-mail ? Écris à <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.',
  daten='Le traitement de tes données est décrit dans la <a href="../confidentialite/">politique de confidentialité</a>.',
  js=dict(fehlt=dict(email='Vérifie l’adresse e-mail.', text='Écris-nous quelques mots de plus (au moins 10 caractères).'),
    lang='Le message est trop long (5 000 caractères au maximum).', links='Merci de ne pas mettre plus de trois liens.',
    wartet='Envoi en cours …', grenze='Tu viens d’envoyer plusieurs messages. Réessaie plus tard.',
    alt='La page est restée ouverte trop longtemps. Recharge-la et renvoie ton message.',
    stoerung='Cela n’a pas fonctionné. Réessaie dans un instant ou écris à post@truthfiles.app.',
    danke='Nous te répondrons dès que possible à {e}. Pense aussi à regarder dans les spams.', zeichen='{n} sur 5 000 caractères')),
'it': dict(slug='contatti', zurueck='Alla pagina iniziale', titel='Contatti',
  lead='Una domanda sul gioco, un problema con un acquisto, un errore che hai trovato? Scrivici qui. Il messaggio arriva direttamente nella nostra casella di posta.',
  art='Di cosa si tratta?', arten=['Domanda sul gioco', 'Acquisto o sblocco', 'Segnalare un errore', 'Stampa o collaborazione', 'Privacy o questioni legali', 'Altro'],
  name='Il tuo nome', frei='(facoltativo)', email='Il tuo indirizzo e-mail', emailX='Risponderemo a questo indirizzo.',
  text='Il tuo messaggio', textX='Per un acquisto ci aiutano la data o il numero d’ordine, per un errore il caso, il dispositivo e il browser.',
  honig='Lascia vuoto questo campo', senden='Invia messaggio', fertig='Grazie, il tuo messaggio è arrivato',
  widerruf='Il modo più rapido per recedere da un acquisto è la pagina <a href="../recesso/">Recedere dal contratto qui</a>.',
  ohne='Preferisci l’e-mail? Scrivi a <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.',
  daten='Come trattiamo i tuoi dati è spiegato nell’<a href="../privacy/">informativa sulla privacy</a>.',
  js=dict(fehlt=dict(email='Controlla l’indirizzo e-mail.', text='Scrivici qualche parola in più (almeno 10 caratteri).'),
    lang='Il messaggio è troppo lungo (al massimo 5.000 caratteri).', links='Inserisci al massimo tre link.',
    wartet='Invio in corso …', grenze='Hai appena inviato diversi messaggi. Riprova più tardi.',
    alt='La pagina è rimasta aperta troppo a lungo. Ricaricala e invia di nuovo il messaggio.',
    stoerung='Non ha funzionato. Riprova tra poco o scrivi a post@truthfiles.app.',
    danke='Ti risponderemo al più presto a {e}. Controlla anche la cartella spam.', zeichen='{n} su 5.000 caratteri')),
'es': dict(slug='contacto', zurueck='A la página de inicio', titel='Contacto',
  lead='¿Una pregunta sobre el juego, un problema con una compra, un error que has encontrado? Escríbenos aquí. El mensaje llega directamente a nuestro buzón.',
  art='¿De qué se trata?', arten=['Pregunta sobre el juego', 'Compra o desbloqueo', 'Informar de un error', 'Prensa o colaboración', 'Privacidad o asuntos legales', 'Otra cosa'],
  name='Tu nombre', frei='(opcional)', email='Tu dirección de correo electrónico', emailX='Te responderemos a esta dirección.',
  text='Tu mensaje', textX='Si es por una compra, nos ayuda la fecha o el número de pedido; si es un error, el caso, el dispositivo y el navegador.',
  honig='Deja este campo vacío', senden='Enviar mensaje', fertig='Gracias, tu mensaje ha llegado',
  widerruf='La forma más rápida de desistir de una compra es la página <a href="../desistimiento/">Desistir del contrato aquí</a>.',
  ohne='¿Prefieres el correo? Escribe a <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.',
  daten='Qué hacemos con tus datos lo explicamos en la <a href="../privacidad/">política de privacidad</a>.',
  js=dict(fehlt=dict(email='Revisa la dirección de correo electrónico.', text='Escríbenos unas palabras más (al menos 10 caracteres).'),
    lang='El mensaje es demasiado largo (5000 caracteres como máximo).', links='Incluye como máximo tres enlaces.',
    wartet='Enviando …', grenze='Acabas de enviar varios mensajes. Vuelve a intentarlo más tarde.',
    alt='La página ha estado abierta demasiado tiempo. Vuelve a cargarla y envía el mensaje de nuevo.',
    stoerung='No ha funcionado. Vuelve a intentarlo en un momento o escribe a post@truthfiles.app.',
    danke='Te responderemos lo antes posible a {e}. Echa también un vistazo a la carpeta de spam.', zeichen='{n} de 5000 caracteres')),
}

def _fr(x):
    """Geschützte Leerzeichen vor : ; ? ! » und nach «."""
    if isinstance(x, dict): return {k: _fr(v) for k, v in x.items()}
    if isinstance(x, list): return [_fr(v) for v in x]
    return x.replace(' :', '\u00a0:').replace(' »', '\u00a0»').replace('« ', '«\u00a0').replace(' ;', '\u202f;').replace(' ?', '\u202f?').replace(' !', '\u202f!')
K['fr'] = _fr(K['fr'])

# Zeile für das Impressum (Abschnitt Kontakt), Pfade relativ zur Impressumsseite
IMPRESSUM = {
'de': '<p>Kontaktformular: <a href="../kontakt/">truthfiles.app/de/kontakt</a></p>',
'en': '<p>Contact form: <a href="../contact/">truthfiles.app/en/contact</a></p>',
'fr': _fr('<p>Formulaire de contact : <a href="../contact/">truthfiles.app/fr/contact</a></p>'),
'it': '<p>Modulo di contatto: <a href="../contatti/">truthfiles.app/it/contatti</a></p>',
'es': '<p>Formulario de contacto: <a href="../contacto/">truthfiles.app/es/contacto</a></p>',
}

DATENSCHUTZ = {
'it': '<h2>Modulo di contatto</h2>\n<p>Se ci scrive tramite il nostro <a href="../contatti/">modulo di contatto</a>, trattiamo l\'argomento della sua richiesta, il messaggio, il suo indirizzo e-mail, il suo nome (se indicato) e la lingua della pagina. I dati passano dal nostro servizio di pagamento presso Cloudflare, Inc. (Stati Uniti, certificata secondo il Data Privacy Framework) al nostro spazio web presso IONOS SE (Germania), che li invia per e-mail alla nostra casella post@truthfiles.app presso IONOS. Né il servizio di pagamento né lo spazio web salvano il messaggio. Per impedire un uso abusivo del modulo, lo spazio web conserva per un massimo di 24 ore valori di controllo dai quali non è possibile risalire al suo indirizzo e-mail e, al posto dell\'indirizzo IP, un breve valore che cambia ogni giorno. Usiamo questi dati solo per rispondere alla sua richiesta. La base giuridica è, a seconda della richiesta, l\'esecuzione del contratto o di misure precontrattuali (art. 6, par. 1, lett. b del GDPR) oppure il nostro legittimo interesse a rispondere alle richieste (art. 6, par. 1, lett. f del GDPR). Cancelliamo le e-mail appena la richiesta è conclusa, salvo che obblighi di conservazione previsti dalla legge impongano altro.</p>',
'de': '''<h2>Kontaktformular</h2>
<p>Wenn du uns über unser <a href="../kontakt/">Kontaktformular</a> schreibst, verarbeiten wir dein Anliegen, deine Nachricht, deine E-Mail-Adresse, deinen Namen (falls angegeben) und die Sprache der Seite. Die Angaben gehen über unsere Kasse bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework) an unseren Webspace bei der IONOS SE (Deutschland), der sie als E-Mail an unser Postfach post@truthfiles.app bei IONOS schickt. Kasse und Webspace speichern die Nachricht nicht. Damit niemand das Formular massenhaft missbraucht, merkt sich der Webspace höchstens 24 Stunden lang Prüfwerte, aus denen sich deine E-Mail-Adresse nicht zurückrechnen lässt, und statt deiner IP-Adresse einen täglich wechselnden Kurzwert. Wir nutzen die Angaben nur, um deine Anfrage zu beantworten. Rechtsgrundlage ist, je nach Anliegen, die Durchführung des Vertrags oder vorvertraglicher Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO) oder unser berechtigtes Interesse, Anfragen zu beantworten (Art. 6 Abs. 1 lit. f DSGVO). Die E-Mails löschen wir, sobald die Anfrage erledigt ist, außer gesetzliche Aufbewahrungsfristen verlangen etwas anderes.</p>''',
'en': '''<h2>Contact form</h2>
<p>If you write to us using our <a href="../contact/">contact form</a>, we process your topic, your message, your email address, your name (if given) and the language of the page. The details pass through our checkout service at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework) to our web space at IONOS SE (Germany), which sends them as an email to our inbox post@truthfiles.app at IONOS. Neither the checkout service nor the web space stores the message. To stop the form being misused on a large scale, the web space keeps for at most 24 hours check values from which your email address cannot be recovered, and, instead of your IP address, a short value that changes daily. We use the details only to answer your enquiry. Depending on your enquiry, the legal basis is the performance of a contract or of pre-contractual steps (Art. 6(1)(b) GDPR) or our legitimate interest in answering enquiries (Art. 6(1)(f) GDPR). We delete the emails once the enquiry has been dealt with, unless statutory retention periods require otherwise.</p>''',
'fr': _fr('''<h2>Formulaire de contact</h2>
<p>Si vous nous écrivez au moyen de notre <a href="../contact/">formulaire de contact</a>, nous traitons l'objet de votre demande, votre message, votre adresse e-mail, votre nom (s'il est indiqué) et la langue de la page. Ces données transitent par notre service de paiement chez Cloudflare, Inc. (États-Unis, certifiée au titre du cadre de protection des données UE-États-Unis) vers notre espace web chez IONOS SE (Allemagne), qui les envoie par e-mail à notre boîte post@truthfiles.app chez IONOS. Ni le service de paiement ni l'espace web n'enregistrent le message. Pour éviter un usage abusif du formulaire, l'espace web conserve au maximum 24 heures des valeurs de contrôle ne permettant pas de retrouver votre adresse e-mail, ainsi qu'une valeur abrégée qui change chaque jour à la place de votre adresse IP. Nous utilisons ces données uniquement pour répondre à votre demande. Selon la demande, la base juridique est l'exécution d'un contrat ou de mesures précontractuelles (art. 6, paragraphe 1, point b) du RGPD) ou notre intérêt légitime à répondre aux demandes (art. 6, paragraphe 1, point f) du RGPD). Nous supprimons les e-mails une fois la demande traitée, sauf si des délais légaux de conservation imposent autre chose.</p>'''),
'es': '''<h2>Formulario de contacto</h2>
<p>Si nos escribe a través de nuestro <a href="../contacto/">formulario de contacto</a>, tratamos el motivo de su consulta, su mensaje, su dirección de correo electrónico, su nombre (si lo indica) y el idioma de la página. Los datos pasan por nuestro servicio de compra en Cloudflare, Inc. (Estados Unidos, certificada conforme al Data Privacy Framework) a nuestro espacio web en IONOS SE (Alemania), que los envía por correo electrónico a nuestro buzón post@truthfiles.app en IONOS. Ni el servicio de compra ni el espacio web guardan el mensaje. Para que nadie abuse del formulario con envíos masivos, el espacio web conserva durante 24 horas como máximo valores de comprobación a partir de los cuales no se puede recuperar su dirección de correo y, en lugar de su dirección IP, un valor corto que cambia cada día. Solo usamos los datos para responder a su consulta. La base jurídica es, según el motivo, la ejecución de un contrato o la aplicación de medidas precontractuales (art. 6, apartado 1, letra b del RGPD) o nuestro interés legítimo en responder a las consultas (art. 6, apartado 1, letra f del RGPD). Borramos los correos en cuanto la consulta queda resuelta, salvo que los plazos legales de conservación exijan otra cosa.</p>''',
}

def body(l):
    w = K[l]; e = html.escape
    opt = ''.join(f'<option value="{k}">{e(t)}</option>' for k, t in zip(ARTEN, w['arten']))
    js = json.dumps(w['js'], ensure_ascii=False).replace('<', '\\u003c')
    hinweis = f"{w['widerruf']} " if l in ('de', 'en', 'fr', 'it', 'es') else ''
    return f'''{STIL}
<p class="kicker">Truth Files</p>
<h1>{w['titel']}</h1>
<p class="lead">{w['lead']}</p>
<div class="kf" data-kontakt>
<script type="application/json">{js}</script>
<form novalidate hidden>
<label>{w['art']}<select name="art">{opt}</select></label>
<label>{w['name']} <small>{w['frei']}</small><input name="name" maxlength="100" autocomplete="name"></label>
<label>{w['email']}<input name="email" type="email" inputmode="email" maxlength="254" autocomplete="email" required><small>{w['emailX']}</small></label>
<label>{w['text']}<textarea name="text" maxlength="5000" required></textarea><small>{w['textX']}</small><span class="zaehler" aria-live="off"></span></label>
<div class="honig" aria-hidden="true"><label>{w['honig']}<input name="tf_hz" tabindex="-1" autocomplete="off"></label></div>
<button class="btn" type="submit">{w['senden']}</button>
</form>
<div class="fertig" hidden><h2>{w['fertig']}</h2><p class="danke"></p></div>
<p class="meldung" role="status"></p>
</div>
<p class="dim">{hinweis}{w['ohne']} {w['daten']}</p>
<script src="../../lp/kontakt.js" defer></script>'''

KONTAKT = {l: (w['slug'], w['titel'], w['zurueck'], body(l)) for l, w in K.items()}

# Wo der Text hineinkommt: hinter den ersten Absatz nach der Kontakt-Überschrift des Impressums, vor die Rechte-Überschrift im Datenschutz.
IMP_H2 = {'de': '<h2>Kontakt</h2>', 'en': '<h2>Contact</h2>', 'fr': '<h2>Contact</h2>', 'it': '<h2>Contatto</h2>', 'es': '<h2>Contacto</h2>'}
RECHTE_H2 = {'de': '<h2>Deine Rechte</h2>', 'en': '<h2>Your rights</h2>', 'fr': '<h2>Vos droits</h2>', 'it': '<h2>I suoi diritti</h2>', 'es': '<h2>Sus derechos</h2>'}

def einbauen(IMP, PRIV):
    """Setzt den Hinweis aufs Formular ins Impressum und den Abschnitt in den Datenschutz, je Sprache, wo es Text dafür gibt.
    Bricht ab, wenn eine Stelle nicht genau einmal vorkommt; läuft mehrfach ohne doppelten Text."""
    for l, (slug, t, b, body) in list(IMP.items()):
        if l not in IMPRESSUM or IMPRESSUM[l] in body: continue
        h = IMP_H2[l]
        if body.count(h) != 1: raise SystemExit(f'kontakt_seiten: Impressum {l}: „{h}“ nicht genau einmal')
        i = body.index('</p>', body.index(h)) + 4
        IMP[l] = (slug, t, b, body[:i] + '\n' + IMPRESSUM[l] + body[i:])
    for l, (slug, t, b, body) in list(PRIV.items()):
        if l not in DATENSCHUTZ or DATENSCHUTZ[l] in body: continue
        h = RECHTE_H2[l]
        if body.count(h) != 1: raise SystemExit(f'kontakt_seiten: Datenschutz {l}: „{h}“ nicht genau einmal')
        PRIV[l] = (slug, t, b, body.replace(h, DATENSCHUTZ[l] + '\n' + h, 1))
