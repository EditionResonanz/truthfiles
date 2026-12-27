"""Widerrufsseiten für tools/seiten.py, je Sprache: /de/widerruf/, /en/withdrawal/, /fr/retractation/.
WIDERRUF[l] = (slug, Titel, Zurück-Text, HTML), gleiche Form wie IMP; body() liefert das HTML. FUSS = Beschriftung des Knopfs in der Fußzeile.
DATENSCHUTZ = ein Absatz je Sprache, gehört in den Abschnitt „Fälle freischalten (Kauf)“."""
import json, html

STIL = '''<style>
.wr{margin-top:28px}.wr[hidden],.wr [hidden]{display:none}
.wr label{display:block;margin:0 0 18px;font:600 15px system-ui,sans-serif;color:#efe6d4}
.wr label small{font-weight:400;color:#b5a892}
.wr input,.wr select{display:block;width:100%;box-sizing:border-box;margin-top:7px;padding:13px 12px;font:16px system-ui,sans-serif;color:#efe6d4;background:#17110e;border:1px solid #7d6a50;border-radius:3px}
.wr select option{background:#17110e;color:#efe6d4}
.wr [aria-invalid=true]{border-color:#ff8a7a}
.wr :focus-visible{outline:3px solid #e7c98d;outline-offset:2px}
.wr .btn{border:0;cursor:pointer;margin:6px 12px 0 0;border-radius:3px}.wr .btn:disabled{opacity:.6;cursor:default}
.wr .leise{background:none;border:0;color:#c9a25c;text-decoration:underline;font:16px system-ui,sans-serif;padding:13px 0;cursor:pointer}
.wr dl{margin:0 0 18px;border-top:1px solid #3a2c22}.wr dt{margin-top:12px;font:13px system-ui,sans-serif;color:#b5a892}.wr dd{margin:0 0 12px;padding-bottom:12px;border-bottom:1px solid #3a2c22;overflow-wrap:anywhere;color:#efe6d4}
.wr h2{outline:0}.wr .meldung{min-height:1.6em;color:#ffb3a6;font-weight:600}
</style>'''

W = {
'de': dict(slug='widerruf', zurueck='Zur Startseite', titel='Vertrag widerrufen',
  lead='Einen Kauf im Browser kannst du 14 Tage lang ab dem Kauftag widerrufen. Einen Grund brauchst du nicht zu nennen.',
  was='Was möchtest du widerrufen?', wahl='Bitte wählen', wasKurz='Kauf', angabe='Kaufdatum oder Bestellnummer', frei='(freiwillig)', name='Dein Name', email='E-Mail-Adresse', emailX='An diese Adresse geht die Eingangsbestätigung. Nimm am besten die vom Kauf.',
  opt=['Fall 1: Der Bräutigam von Silberberg', 'Fall 2: Die Sängerin von Islington', 'Fall 3: Das Lösegeld von Kenwood', 'Fall 4: Die Vermissten von Montmartre', 'Fall 5: Das Schweigen von Bologna', 'Fall 6: Das Extrablatt von Manhattan', 'Dreierpaket: Fall 1 bis 3', 'Freies Verhör mit Live-Stimme', 'Anderer Kauf'],
  weiter='Weiter', pruef='Angaben prüfen', satz='Hiermit widerrufe ich den Vertrag über den folgenden Kauf bei Truth Files.', ja='Widerruf bestätigen', nein='Angaben ändern', fertig='Dein Widerruf ist eingegangen',
  play='Hast du in der Android-App gekauft, lief der Kauf über Google Play. Dort bekommst du die Erstattung am schnellsten. Wir nehmen deine Erklärung aber auch hier an.',
  ohne='Lieber ohne Formular? Schreib an <a href="mailto:post@truthfiles.app?subject=Widerruf">post@truthfiles.app</a> oder an Bernhard Fabek, Holling 2, 48351 Everswinkel, Deutschland.',
  daten='Was mit deinen Angaben geschieht, steht im <a href="../datenschutz/">Datenschutz</a>.',
  js=dict(fehlt=dict(was='Bitte wähle den Kauf aus.', name='Bitte gib deinen Namen ein.', email='Bitte prüfe die E-Mail-Adresse.'), wartet='Wird gesendet …',
    stoerung='Das hat gerade nicht geklappt. Versuch es gleich noch einmal oder schreib an post@truthfiles.app.', eingang='Eingegangen am {t} (deutsche Zeit).',
    mail='Die Eingangsbestätigung ist unterwegs an {e}. Sieh auch im Spam-Ordner nach.', mailNein='Dein Widerruf ist eingegangen. An {e} konnten wir die Bestätigung aber nicht senden. Schreib uns bitte an post@truthfiles.app, dann schicken wir sie an eine andere Adresse.', mailSpaeter='Deine Erklärung ist gespeichert. Die Eingangsbestätigung an {e} verzögert sich gerade und kommt nach.', gebiet='de-DE')),
'en': dict(slug='withdrawal', zurueck='To the start page', titel='Withdraw from contract here',
  lead='You can withdraw from a purchase made in the browser for 14 days from the day of purchase. You do not need to give a reason.',
  was='Which purchase do you want to withdraw from?', wahl='Please choose', wasKurz='Purchase', angabe='Purchase date or order number', frei='(optional)', name='Your name', email='Email address', emailX='We will send the acknowledgement of receipt here. Ideally use the address from your purchase.',
  opt=['Case 1: The Bridegroom of Silberberg', 'Case 2: The Singer of Islington', 'Case 3: The Kenwood Ransom', 'Case 4: The Missing of Montmartre', 'Case 5: The Silence of Bologna', 'Case 6: The Manhattan Extra', 'Three-case bundle: cases 1 to 3', 'Open Interrogation with Live Voice', 'Other purchase'],
  weiter='Continue', pruef='Check your details', satz='I hereby withdraw from the contract for the following purchase from Truth Files.', ja='Confirm withdrawal', nein='Change details', fertig='We have received your withdrawal',
  play='If you bought in the Android app, your purchase went through Google Play. You will get your refund fastest there, but we also accept your statement here.',
  ohne='Prefer not to use the form? Write to <a href="mailto:post@truthfiles.app?subject=Withdrawal">post@truthfiles.app</a> or to Bernhard Fabek, Holling 2, 48351 Everswinkel, Germany.',
  daten='See our <a href="../privacy/">privacy policy</a> for what happens to your details.',
  js=dict(fehlt=dict(was='Please choose the purchase.', name='Please enter your name.', email='Please check the email address.'), wartet='Sending …',
    stoerung='That did not work just now. Try again in a moment or write to post@truthfiles.app.', eingang='Received on {t} (German time).',
    mail='The acknowledgement of receipt is on its way to {e}. Check your spam folder too.', mailNein='Your withdrawal has been received, but we couldn’t send the acknowledgement to {e}. Please write to post@truthfiles.app and we’ll send it to another address.', mailSpaeter='Your statement has been saved. The acknowledgement to {e} is delayed and will follow.', gebiet='en-GB')),
'fr': dict(slug='retractation', zurueck='Page d’accueil', titel='Renoncer au contrat ici',
  lead='Tu peux te rétracter d’un achat fait dans le navigateur pendant 14 jours à compter du jour de l’achat, sans donner de motif.',
  was='Quel achat veux-tu annuler ?', wahl='Choisis un achat', wasKurz='Achat', angabe='Date d’achat ou numéro de commande', frei='(facultatif)', name='Ton nom', email='Adresse e-mail', emailX='L’accusé de réception sera envoyé à cette adresse. Utilise de préférence celle de l’achat.',
  opt=['Affaire 1 : Le Fiancé de Silberberg', 'Affaire 2 : La Chanteuse d’Islington', 'Affaire 3 : La Rançon de Kenwood', 'Affaire 4 : Les Disparues de Montmartre', 'Affaire 5 : Le Silence de Bologne', 'Affaire 6 : L’Édition spéciale de Manhattan', 'Lot de trois : affaires 1 à 3', 'Interrogatoire libre avec voix en direct', 'Autre achat'],
  weiter='Continuer', pruef='Vérifie tes informations', satz='Je me rétracte par la présente du contrat portant sur l’achat suivant auprès de Truth Files.', ja='Confirmer la rétractation', nein='Modifier', fertig='Ta rétractation nous est parvenue',
  play='Si tu as acheté dans l’application Android, l’achat est passé par Google Play. C’est là que le remboursement est le plus rapide, mais nous acceptons aussi ta déclaration ici.',
  ohne='Tu préfères te passer du formulaire ? Écris à <a href="mailto:post@truthfiles.app?subject=R%C3%A9tractation">post@truthfiles.app</a> ou à Bernhard Fabek, Holling 2, 48351 Everswinkel, Allemagne.',
  daten='Le traitement de tes données est décrit dans la <a href="../confidentialite/">politique de confidentialité</a>.',
  js=dict(fehlt=dict(was='Choisis l’achat concerné.', name='Saisis ton nom.', email='Vérifie l’adresse e-mail.'), wartet='Envoi en cours …',
    stoerung='Cela n’a pas fonctionné. Réessaie dans un instant ou écris à post@truthfiles.app.', eingang='Reçue le {t} (heure allemande).',
    mail='L’accusé de réception est en route vers {e}. Regarde aussi dans les spams.', mailNein='Ta rétractation est bien reçue, mais nous n’avons pas pu envoyer l’accusé de réception à {e}. Écris-nous à post@truthfiles.app et nous l’enverrons à une autre adresse.', mailSpaeter='Ta déclaration est enregistrée. L’accusé de réception à {e} a pris du retard et suivra.', gebiet='fr-FR')),
'it': dict(slug='recesso', zurueck='Alla pagina iniziale', titel='Recedi dal contratto qui',
  lead='Puoi recedere da un acquisto fatto nel browser entro 14 giorni dal giorno dell’acquisto, senza indicare alcun motivo.',
  was='Da quale acquisto vuoi recedere?', wahl='Scegli un acquisto', wasKurz='Acquisto', angabe='Data dell’acquisto o numero d’ordine', frei='(facoltativo)', name='Il tuo nome', email='Indirizzo e-mail', emailX='A questo indirizzo inviamo la conferma di ricezione. Usa preferibilmente quello dell’acquisto.',
  opt=['Caso 1: Lo sposo di Silberberg', 'Caso 2: La cantante di Islington', 'Caso 3: Il riscatto di Kenwood', 'Caso 4: Le scomparse di Montmartre', 'Caso 5: Il silenzio di Bologna', 'Caso 6: L’edizione straordinaria di Manhattan', 'Pacchetto da tre: casi 1–3', 'Interrogatorio libero con voce dal vivo', 'Altro acquisto'],
  weiter='Continua', pruef='Controlla i tuoi dati', satz='Con la presente recedo dal contratto relativo al seguente acquisto presso Truth Files.', ja='Conferma recesso', nein='Modifica i dati', fertig='Abbiamo ricevuto il tuo recesso',
  play='Se hai acquistato nell’app Android, l’acquisto è passato per Google Play. Lì ottieni il rimborso più in fretta, ma accettiamo la tua dichiarazione anche qui.',
  ohne='Preferisci non usare il modulo? Scrivi a <a href="mailto:post@truthfiles.app?subject=Recesso">post@truthfiles.app</a> o a Bernhard Fabek, Holling 2, 48351 Everswinkel, Germania.',
  daten='Che cosa facciamo con i tuoi dati è spiegato nell’<a href="../privacy/">informativa sulla privacy</a>.',
  js=dict(fehlt=dict(was='Scegli l’acquisto.', name='Inserisci il tuo nome.', email='Controlla l’indirizzo e-mail.'), wartet='Invio in corso…',
    stoerung='Non ha funzionato. Riprova tra un momento o scrivi a post@truthfiles.app.', eingang='Ricevuto il {t} (ora tedesca).',
    mail='La conferma di ricezione è in viaggio verso {e}. Guarda anche nella posta indesiderata.', mailNein='Il tuo recesso è stato ricevuto, ma non siamo riusciti a inviare la conferma a {e}. Scrivici a post@truthfiles.app e la invieremo a un altro indirizzo.', mailSpaeter='La tua dichiarazione è salvata. La conferma a {e} è in ritardo e arriverà più tardi.', gebiet='it-IT')),
'es': dict(slug='desistimiento', zurueck='Página de inicio', titel='Desistir del contrato aquí',
  lead='Puedes desistir de una compra hecha en el navegador durante 14 días a partir del día de la compra. No tienes que dar ningún motivo.',
  was='¿De qué compra quieres desistir?', wahl='Elige una compra', wasKurz='Compra', angabe='Fecha de compra o número de pedido', frei='(opcional)', name='Tu nombre', email='Correo electrónico', emailX='A esta dirección enviamos el acuse de recibo. Lo mejor es usar la de la compra.',
  opt=['Caso 1: El novio de Silberberg', 'Caso 2: La cantante de Islington', 'Caso 3: El rescate de Kenwood', 'Caso 4: Las desaparecidas de Montmartre', 'Caso 5: El silencio de Bolonia', 'Caso 6: La edición extra de Manhattan', 'Paquete de tres: casos 1 a 3', 'Interrogatorio libre con voz en directo', 'Otra compra'],
  weiter='Continuar', pruef='Revisa tus datos', satz='Por la presente desisto del contrato de la siguiente compra en Truth Files.', ja='Confirmar desistimiento', nein='Cambiar los datos', fertig='Hemos recibido tu desistimiento',
  play='Si compraste en la aplicación para Android, la compra se hizo a través de Google Play. Allí el reembolso es más rápido, pero también aceptamos tu declaración aquí.',
  ohne='¿Prefieres no usar el formulario? Escribe a <a href="mailto:post@truthfiles.app?subject=Desistimiento">post@truthfiles.app</a> o a Bernhard Fabek, Holling 2, 48351 Everswinkel, Alemania.',
  daten='En la <a href="../privacidad/">política de privacidad</a> se explica qué hacemos con tus datos.',
  js=dict(fehlt=dict(was='Elige la compra.', name='Escribe tu nombre.', email='Revisa el correo electrónico.'), wartet='Enviando…',
    stoerung='No ha funcionado. Inténtalo de nuevo en un momento o escribe a post@truthfiles.app.', eingang='Recibido el {t} (hora de Alemania).',
    mail='El acuse de recibo va en camino a {e}. Mira también en la carpeta de spam.', mailNein='Hemos recibido tu desistimiento, pero no pudimos enviar el acuse de recibo a {e}. Escríbenos a post@truthfiles.app y lo enviaremos a otra dirección.', mailSpaeter='Tu declaración está guardada. El acuse de recibo a {e} se retrasa y llegará más tarde.', gebiet='es-ES')),
}

def _fr(x):
    """Geschützte Leerzeichen vor : ; ? ! » und nach «, auch in Listen und Tabellen."""
    if isinstance(x, dict): return {k: _fr(v) for k, v in x.items()}
    if isinstance(x, list): return [_fr(v) for v in x]
    return x.replace(' :', '\u00a0:').replace(' »', '\u00a0»').replace('« ', '«\u00a0').replace(' ;', '\u202f;').replace(' ?', '\u202f?').replace(' !', '\u202f!')
W['fr'] = _fr(W['fr'])
FUSS = {l: (w['slug'], w['titel']) for l, w in W.items()}
DATENSCHUTZ = {
'de': '<p>Wenn du einen Vertrag über unsere Seite „Vertrag widerrufen“ widerrufst, speichert unsere Kasse deinen Namen, deine E-Mail-Adresse, den genannten Kauf, deine freiwilligen Angaben, die Sprache und den Zeitpunkt. Damit bestätigen wir dir den Eingang per E-Mail und bearbeiten den Widerruf. Rechtsgrundlage ist unsere gesetzliche Pflicht (Art. 6 Abs. 1 lit. c DSGVO in Verbindung mit § 356a BGB). In der Kasse löschen wir diese Angaben nach 400 Tagen; E-Mails dazu bewahren wir so lange auf, wie gesetzliche Fristen es verlangen.</p>',
'en': '<p>If you withdraw from a contract using our page “Withdraw from contract here”, our checkout service stores your name, your email address, the purchase you named, any optional details, the language and the time. We use this to acknowledge receipt by email and to process the withdrawal. The legal basis is our legal obligation (Art. 6(1)(c) GDPR in conjunction with Section 356a of the German Civil Code). We delete these details from the checkout service after 400 days; related emails are kept for as long as statutory periods require.</p>',
'fr': '<p>Si vous vous rétractez d’un contrat au moyen de notre page « Renoncer au contrat ici », notre service de paiement enregistre votre nom, votre adresse e-mail, l’achat indiqué, vos précisions facultatives, la langue et l’heure. Ces données nous servent à accuser réception par e-mail et à traiter la rétractation. La base juridique est notre obligation légale (art. 6, paragraphe 1, point c) du RGPD, en lien avec le § 356a du code civil allemand). Nous les supprimons du service de paiement au bout de 400 jours ; les e-mails correspondants sont conservés aussi longtemps que les délais légaux l’exigent.</p>',
'it': '<p>Se recede da un contratto tramite la nostra pagina «Recedi dal contratto qui», il nostro servizio di pagamento salva il suo nome, il suo indirizzo e-mail, l’acquisto indicato, i dati facoltativi, la lingua e l’ora. Ci servono per confermare la ricezione via e-mail e per gestire il recesso. La base giuridica è il nostro obbligo di legge (art. 6, par. 1, lett. c del GDPR, in combinato disposto con il § 356a del codice civile tedesco). Eliminiamo questi dati dal servizio di pagamento dopo 400 giorni; le relative e-mail vengono conservate finché lo richiedono i termini di legge.</p>',
'es': '<p>Si desiste de un contrato mediante nuestra página “Desistir del contrato aquí”, nuestro servicio de compra guarda su nombre, su dirección de correo, la compra indicada, los datos que añada voluntariamente, el idioma y la hora. Usamos estos datos para acusar recibo por correo electrónico y para tramitar el desistimiento. La base jurídica es nuestra obligación legal (art. 6, apartado 1, letra c del RGPD, en relación con el § 356a del Código Civil alemán). Los borramos del servicio de compra al cabo de 400 días; los correos correspondientes se conservan durante el tiempo que exijan los plazos legales.</p>',
}
DATENSCHUTZ['fr'] = _fr(DATENSCHUTZ['fr'])

PAKETE = {'de': ['Paket: Fälle deiner Wahl', 'Geschenkgutschein'], 'en': ['Bundle: cases of your choice', 'Gift voucher'], 'fr': ['Lot : affaires au choix', 'Bon cadeau'], 'it': ['Pacchetto: casi a scelta', 'Buono regalo'], 'es': ['Paquete: casos a tu elección', 'Vale regalo']}
def body(l):
    w = W[l]; e = html.escape
    opt = ''.join(f'<option value="{k}">{e(t)}</option>' for k, t in zip(('fall1', 'fall2', 'fall3', 'fall4', 'fall5', 'fall6', 'paket3', 'wahl', 'geschenk', 'stimme', 'anderer'), w['opt'][:7] + PAKETE[l] + w['opt'][7:]))
    js = json.dumps({**w['js'], 'was': w['wasKurz'], 'angabe': w['angabe'], 'name': w['name'], 'email': w['email']}, ensure_ascii=False).replace('<', '\\u003c')
    return f'''{STIL}
<p class="kicker">Truth Files</p>
<h1>{w['titel']}</h1>
<p class="lead">{w['lead']}</p>
<div class="wr" data-widerruf>
<script type="application/json">{js}</script>
<form novalidate hidden>
<label>{w['was']}<select name="was" required><option value="">{w['wahl']}</option>{opt}</select></label>
<label>{w['angabe']} <small>{w['frei']}</small><input name="angabe" maxlength="120" autocomplete="off"></label>
<label>{w['name']}<input name="name" maxlength="80" autocomplete="name" required></label>
<label>{w['email']}<input name="email" type="email" inputmode="email" maxlength="254" autocomplete="email" required><small>{w['emailX']}</small></label>
<button class="btn" type="submit">{w['weiter']}</button>
</form>
<div class="pruefen" hidden><h2>{w['pruef']}</h2><p>{w['satz']}</p><dl></dl><button class="btn bestaetigen" type="button">{w['ja']}</button><button class="leise zurueck" type="button">{w['nein']}</button></div>
<div class="fertig" hidden><h2>{w['fertig']}</h2><p class="wann"></p><p class="mail"></p></div>
<p class="meldung" role="status"></p>
</div>
<p class="dim">{w['play']}</p>
<p class="dim">{w['ohne']} {w['daten']}</p>
<script src="../../lp/widerruf.js" defer></script>'''

WIDERRUF = {l: (w['slug'], w['titel'], w['zurueck'], body(l)) for l, w in W.items()}
