"""Einfache Zusatzseiten je Sprache: Bestätigung der Fall-Benachrichtigung (/xx/post/)
und Datenschutz (/de/datenschutz/, /en/privacy/). Wird von tools/build.py aufgerufen."""
import os

STYLE = '''body{margin:0;background:#0b0908;color:#efe6d4;font:17px/1.6 Georgia,'Times New Roman',serif}
.top{display:flex;justify-content:space-between;align-items:center;padding:18px 22px}
.brand{color:#efe6d4;text-decoration:none;font:italic 700 22px Georgia,serif}.brand b{color:#b3261e}
main{max-width:720px;margin:0 auto;padding:24px 22px 70px}
h1{font-size:clamp(30px,7vw,44px);line-height:1.15;margin:.4em 0 .3em}
h2{font-size:22px;margin:1.8em 0 .4em;color:#e7c98d}
p,li{color:#d8cdb8;overflow-wrap:anywhere}a{color:#c9a25c}
.kicker{font:600 12px system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#c9a25c;margin:0}
.lead{font-size:20px}.btn{display:inline-block;margin-top:18px;background:#9b1c1c;color:#fff;text-decoration:none;padding:13px 22px;font:600 16px system-ui,sans-serif}
.dim{color:#9d917c;font-size:15px}'''

def page(lang, title, body, back, robots='noindex'):
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Truth Files</title>
<meta name="robots" content="{robots}">
<meta name="theme-color" content="#0b0908">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<style>{STYLE}</style>
</head>
<body>
<header class="top"><a class="brand" href="../"><span>Truth</span> <b>Files</b></a></header>
<main>
{body}
<p><a class="btn" href="../">{back}</a></p>
</main>
</body>
</html>
'''

POST = {
    'de': ('Fall-Benachrichtigung', 'Einen Moment …', 'Zur Startseite'),
    'en': ('Case notifications', 'One moment …', 'To the start page'),
}

PRIV = {
'de': ('datenschutz', 'Datenschutz', 'Zur Startseite', '''<p class="kicker">Truth Files</p>
<h1>Datenschutz</h1>
<p class="lead">Kurz gesagt: Truth Files kommt ohne Konto, ohne Werbung und ohne Cookies aus. Wir zählen Besuche nur anonym. Dein Spielstand bleibt auf deinem Gerät. Wo doch etwas an unsere Server geht (Kauf, Gruppe, Bestenliste, eigene Fragen im Verhör), steht es unten genau.</p>
<h2>Verantwortlich</h2>
<p>Bernhard Fabek, Holling 2, 48351 Everswinkel, Deutschland, E-Mail: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a> (siehe <a href="../impressum/">Impressum</a>).</p>
<h2>Hosting</h2>
<p>Website und Spiel liegen bei GitHub Pages (GitHub Inc., USA, eine Tochter von Microsoft). Beim Aufruf verarbeitet GitHub technisch nötige Daten wie IP-Adresse, Uhrzeit und aufgerufene Seite, um die Seiten auszuliefern und vor Angriffen zu schützen (Art. 6 Abs. 1 lit. f DSGVO). GitHub ist nach dem EU-US Data Privacy Framework zertifiziert.</p>
<p>Unsere eigenen Server (Zählstelle, Kasse, Gruppenserver mit Bestenliste und Verhör) laufen bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework). Cloudflare führt dort bis zu sieben Tage lang technische Protokolle über die Aufrufe: Zeitpunkt, aufgerufene Adresse, Status und technische Angaben zur Anfrage, zu denen auch die IP-Adresse gehört. Was du dabei eingibst, zum Beispiel eine Frage im Verhör, steht nicht darin. Wir nutzen die Protokolle nur, um Fehler zu finden und Missbrauch abzuwehren (Art. 6 Abs. 1 lit. f DSGVO).</p>
<h2>Speicher auf deinem Gerät</h2>
<p>Spielstand, gewählte Sprache, Ton an oder aus und ob du dich für die Fall-Benachrichtigung eingetragen hast, speichern wir nur im Speicher deines Browsers (localStorage). Diese Angaben werden nicht an uns übertragen; die Ausnahmen (Gruppe, Bestenliste, eigene Fragen im Verhör) stehen unten. Sie sind für die von dir gewünschten Funktionen nötig (§ 25 Abs. 2 Nr. 2 TDDDG). Du kannst sie jederzeit in deinem Browser löschen.</p>
<h2>Besucherstatistik (Matomo)</h2>
<p>Um zu verstehen, welche Seiten gelesen werden, nutzen wir die Open-Source-Software Matomo auf unserem eigenen Webspace bei IONOS SE in Deutschland. Die Zählung läuft über unsere eigene Zählstelle bei Cloudflare, Inc. (zaehler.truthfiles.workers.dev), die die Anfrage nur weiterreicht und nichts speichert. Matomo setzt keine Cookies, liest keine Geräte-Merkmale aus und kürzt deine IP-Adresse, bevor sie gespeichert wird. Gespeichert werden aufgerufene Seite, Zeitpunkt, Herkunftsseite, Sprache, ungefähres Land sowie Browser und Betriebssystem. Ein Rückschluss auf dich als Person ist nicht möglich, die Daten geben wir an niemanden weiter. Wenn dein Browser „Do Not Track“ sendet, zählen wir dich nicht. Rechtsgrundlage ist unser berechtigtes Interesse an einer verbesserten Website (Art. 6 Abs. 1 lit. f DSGVO); du kannst jederzeit widersprechen, zum Beispiel über „Do Not Track“.</p>
<h2>Fälle freischalten (Kauf)</h2>
<p>Der erste Akt jedes Falls ist kostenlos. Wenn du einen Fall freischaltest, läuft die Zahlung im Browser über Stripe (Stripe Payments Europe, Ltd., Irland). Verkäufer für den Kauf ist dabei Link, ein Dienst von Stripe („Sold through Link“), der den Verkauf als Wiederverkäufer abwickelt, den Beleg ausstellt und die Umsatzsteuer abführt; auf deinem Kontoauszug steht „LINK.COM* TRUTH FILES“. Deine Zahlungsdaten und deine E-Mail-Adresse gibst du direkt dort ein; wir sehen keine Karten- oder Kontodaten. In der Android-App aus dem Play Store läuft die Zahlung stattdessen über Google Play (Google Commerce Limited, Irland) mit deinem Google-Konto.</p>
<p>Damit der Fall auf deinem Gerät geöffnet wird, prüft unsere Kasse bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework) die Zahlung. Dort speichern wir die Nummer der Bestellung, den Zeitpunkt, welche Fälle gekauft wurden, eine zufällige Gerätenummer und bei Käufen im Browser die E-Mail-Adresse, die du beim Bezahlen angegeben hast. Bei Käufen über Google Play speichern wir statt der E-Mail-Adresse nur einen Prüfwert des Kaufbelegs und die Bestellnummer. Rechtsgrundlage ist die Erfüllung des Kaufvertrags (Art. 6 Abs. 1 lit. b DSGVO); die Angaben bleiben gespeichert, solange du die Fälle nutzen kannst, und so lange, wie gesetzliche Aufbewahrungsfristen es verlangen.</p>
<p>Auf deinem Gerät merkt sich der Browser, welche Fälle freigeschaltet sind, die zufällige Gerätenummer und eine noch ungeprüfte Bestellnummer (localStorage). Auf einem neuen Gerät oder nach dem Löschen der Browserdaten holst du deine Käufe über „Käufe wiederherstellen“ zurück: im Browser mit der E-Mail-Adresse vom Kauf, in der App über dein Google-Konto. Bei Fragen zu einem Kauf schreib an <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.</p>
<p>Nach einem Kauf im Browser schicken wir dir eine Bestätigung per E-Mail an die Adresse vom Kauf. Ein Kauf gilt auf bis zu drei Geräten. Wenn du ihn auf einem weiteren Gerät nutzen willst, schicken wir an diese Adresse einen sechsstelligen Code, der 15 Minuten gilt; so kann niemand außer dir deine Käufe abrufen. Dafür speichert die Kasse zu deiner Adresse die zufälligen Gerätenummern der freigeschalteten Geräte und kurzzeitig eine Prüfsumme des Codes. Die E-Mails verschicken wir über unser Postfach bei der IONOS SE (Deutschland). Rechtsgrundlage ist die Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b DSGVO).</p>
<h2>Spielen in der Gruppe</h2>
<p>Wenn ihr als Gruppe ermittelt, verbinden sich eure Geräte über unseren Gruppenserver bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework). Dort liegen nur der Raumcode, die Namen, die ihr selbst eingebt, eure Rollen, der Spielstand und eure Abstimmungen. Wir brauchen dafür kein Konto und keine E-Mail-Adresse und werten diese Angaben nicht aus. Rechtsgrundlage ist die Bereitstellung des gewünschten Spiels (Art. 6 Abs. 1 lit. b DSGVO).</p>
<h2>Bestenliste</h2>
<p>Wenn du einen Fall beendest, schickt das Spiel dein Ergebnis an unseren Server bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework; derselbe wie für die Gruppenermittlung). Die Einträge liegen dort in einem Speicher, der auf Rechenzentren in der EU festgelegt ist. Gesendet werden eine zufällige Gerätenummer, eine Kennung des Durchlaufs, die Sprache, der Ausgang des Falls, die Sterne, der Schlussbericht, die Zahl der gefundenen Indizien, Erkenntnisse und entlarvten Lügen, die Uhr im Spiel und die echte Spielzeit. Daraus berechnen wir deinen Rang. Die Gerätenummer liegt dafür im lokalen Speicher deines Browsers. In der Bestenliste speichern wir kein Konto, keine E-Mail-Adresse und keine IP-Adresse; die IP-Adresse wird nur kurz zur Abwehr zu vieler Anfragen verarbeitet.</p>
<p>Einen Namen speichern wir nur, wenn du ihn selbst einträgst und bestätigst, dass er öffentlich erscheinen darf und du mindestens 16 Jahre alt bist. Er ist dann für alle sichtbar, die den Fall spielen. Bitte nimm einen Spitznamen, keinen vollen echten Namen.</p>
<p>Rechtsgrundlage ist für das Ergebnis Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer fairen Bestenliste), für den Namen deine Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO, die du jederzeit widerrufen kannst. Auf der Ergebnisseite kannst du den Namen jederzeit ändern oder entfernen und deinen Eintrag ganz löschen („Eintrag löschen“). Sonst bleibt der Eintrag gespeichert, solange es die Bestenliste gibt.</p>
<h2>Eigene Fragen im Verhör</h2>
<p>Im Verhör kannst du neben den vorgeschlagenen Fragen auch eigene stellen. Die Antwort schreibt dann ein KI-Sprachmodell in der Rolle der Figur. Dein Gerät schickt die Anfrage an unseren Verhör-Server bei Cloudflare. Der gibt sie über den Dienst OpenRouter (OpenRouter, Inc., USA) an ein Sprachmodell weiter, zurzeit DeepSeek V4.1 Flash und als Ersatz Google Gemini 3.5 Flash-Lite. Jede Anfrage trägt die Vorgabe, dass nur Anbieter sie bearbeiten dürfen, die Eingaben nicht aufbewahren und nicht zum Training verwenden. Die Verarbeitung findet auch in den USA statt. Rechtsgrundlage ist die Bereitstellung der gewünschten Funktion (Art. 6 Abs. 1 lit. b DSGVO).</p>
<p>Mitgeschickt werden das Rollenblatt der Figur, ein Auszug aus deinem Spielstand (Akt, Uhr im Spiel, gefundene Indizien, eingestandene Lügen), der Name und die Anrede, die du im Spiel gewählt hast, die letzten Zeilen des Verhörs (höchstens 16) und deine Frage (höchstens 300 Zeichen). An OpenRouter und das Sprachmodell gehen weder deine IP-Adresse noch eine Gerätenummer noch Angaben zu Käufen. Schreib bitte nichts Persönliches in deine Fragen.</p>
<p>Unser Server speichert weder Fragen noch Antworten. Er führt nur Zähler, damit niemand das Angebot ausnutzt: Deine IP-Adresse verarbeitet er kurz für eine Bremse je Minute und, mit einem geheimen Wert unkenntlich gemacht, zwei Tage lang für den Tageszähler der kostenlosen Fragen. Die Zähler für Fragen und gesprochene Antworten hängen an einer zufälligen Gerätenummer oder, bei gekauften Fällen, an einer Käuferkennung unserer Kasse; sie verfallen nach 180 Tagen. Auf deinem Gerät liegen dafür die zufällige Gerätenummer, bei gekauften Fällen ein Berechtigungsnachweis, der höchstens drei Tage gilt, und Merker für schon gezeigte Hinweise (localStorage).</p>
<p>Mit dem Zusatz „Freies Verhör mit Live-Stimme“ wird die Antwort außerdem vorgelesen. Dafür schickt unser Server den Text der Antwort und die Kennung der Stimme an ElevenLabs (ElevenLabs Inc., USA), das daraus die Aufnahme erzeugt. Der Link zur Aufnahme gilt 15 Minuten; wir speichern die Aufnahme nicht.</p>
<p>Unter jeder frei gegebenen Antwort kannst du sie uns melden („Antwort melden“). Dann speichern wir Fall, Figur, Sprache, deine Frage und die Antwort, ohne Gerätenummer und ohne IP-Adresse, und löschen die Meldung nach 90 Tagen.</p>
<h2>Fragen einsprechen</h2>
<p>Im Verhör kannst du Fragen auch per Mikrofon einsprechen. Dafür nutzt das Spiel die Spracherkennung deines Browsers. In Chrome schickt der Browser die Aufnahme dazu an Google; wir selbst erhalten keine Aufnahmen, nur den erkannten Text deiner Frage. Die Funktion startet nur, wenn du sie antippst und dein Browser den Zugriff auf das Mikrofon erlaubt.</p>
<h2>Benachrichtigung bei neuen Fällen</h2>
<p>Wenn du dich einträgst, speichern wir deine E-Mail-Adresse, die Sprache, die Stelle, an der du dich eingetragen hast, und die Zeitpunkte von Eintragung und Bestätigung. Erst nach einem Klick auf den Link in der Bestätigungsmail bist du eingetragen (Double-Opt-in). Unbestätigte Eintragungen löschen wir nach 14 Tagen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).</p>
<p>Wir schreiben dir nur, wenn ein neuer Fall erscheint oder es zu Truth Files etwas Wichtiges gibt. Die Mails enthalten keine Zählpixel. Jede Mail hat einen Abmeldelink; danach löschen wir deine Adresse sofort.</p>
<p>Die Anmeldung nimmt unsere Kasse bei Cloudflare entgegen und reicht sie nur weiter; sie speichert die Adresse nicht. Gegen Massenanmeldungen bildet sie aus deiner IP-Adresse einen Kurzwert, der jeden Tag wechselt; die IP-Adresse selbst gibt sie nicht weiter und speichert sie nicht. Die Adressen liegen auf unserem eigenen Webspace bei IONOS SE (Montabaur, Deutschland), mit der wir einen Vertrag zur Auftragsverarbeitung haben. Wir geben sie an niemanden weiter.</p>
<h2>Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine Einwilligung jederzeit zu widerrufen. Schreib dazu an post@truthfiles.app. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
<p class="dim">Stand: Dezember 2026</p>'''),
'en': ('privacy', 'Privacy', 'To the start page', '''<p class="kicker">Truth Files</p>
<h1>Privacy</h1>
<p class="lead">In short: Truth Files needs no account, shows no adverts and sets no cookies. We only count visits anonymously. Your game progress stays on your device. Where something does go to our servers (purchases, group play, leaderboard, your own questions in an interrogation), it is set out below.</p>
<h2>Who is responsible</h2>
<p>Bernhard Fabek, Holling 2, 48351 Everswinkel, Germany, email: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a> (see <a href="../legal-notice/">legal notice</a>).</p>
<h2>Hosting</h2>
<p>The website and the game are hosted on GitHub Pages (GitHub Inc., USA, a Microsoft subsidiary). When you visit, GitHub processes technically necessary data such as your IP address, the time and the page requested, in order to deliver the pages and protect them against attacks (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR). GitHub is certified under the EU-US Data Privacy Framework.</p>
<p>Our own servers (counting point, checkout, group server with leaderboard and interrogations) run at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework). Cloudflare keeps technical logs of the requests there for up to seven days: the time, the address requested, the status and technical details of the request, which include the IP address. What you type, for example a question in an interrogation, is not in them. We use the logs only to find faults and prevent abuse (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR).</p>
<h2>Storage on your device</h2>
<p>Your game progress, chosen language, sound on or off, and whether you signed up for case notifications are kept only in your browser's storage (localStorage). They are not sent to us; the exceptions (group play, leaderboard, your own questions in an interrogation) are set out below. They are needed for the functions you ask for (Section 25(2) no. 2 TDDDG). You can delete them in your browser at any time.</p>
<h2>Visitor statistics (Matomo)</h2>
<p>To understand which pages are read, we use the open-source software Matomo on our own web space at IONOS SE in Germany. Counting goes through our own counting point at Cloudflare, Inc. (zaehler.truthfiles.workers.dev), which only passes the request on and stores nothing. Matomo sets no cookies, reads no device features and shortens your IP address before it is stored. It stores the page visited, the time, the referring page, the language, the approximate country, and the browser and operating system. It cannot identify you as a person, and we never pass the data on. If your browser sends “Do Not Track”, you are not counted. The legal basis is our legitimate interest in improving the website (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR); you can object at any time, for example via “Do Not Track”.</p>
<h2>Unlocking cases (purchases)</h2>
<p>The first act of every case is free. When you unlock a case, payment in the browser is handled by Stripe (Stripe Payments Europe, Ltd., Ireland). The seller for the purchase is Link, a Stripe service ("Sold through Link"), which handles the sale as reseller, issues the receipt and pays the VAT; your statement will show "LINK.COM* TRUTH FILES". You enter your payment details and email address directly there; we never see card or account data. In the Android app from the Play Store, payment is handled by Google Play (Google Commerce Limited, Ireland) with your Google account instead.</p>
<p>To open the case on your device, our checkout service at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework) verifies the payment. It stores the order number, the time, which cases were bought, a random device number and, for purchases in the browser, the email address you gave when paying. For purchases through Google Play we store only a hash of the purchase receipt and the order number instead of the email address. The legal basis is performance of the purchase contract (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR); the data is kept for as long as you can use the cases and for as long as statutory retention periods require.</p>
<p>On your device, the browser remembers which cases are unlocked, the random device number and any order number that has not been verified yet (localStorage). On a new device, or after clearing your browser data, you get your purchases back with "Restore purchases": in the browser with the email address used for the purchase, in the app through your Google account. If you have questions about a purchase, write to <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.</p>
<p>After a purchase in the browser we send a confirmation by email to the address used for the purchase. One purchase works on up to three devices. If you want to use it on another device, we send a six-digit code to that address, valid for 15 minutes, so that nobody but you can retrieve your purchases. For this the checkout stores, with your address, the random device numbers of the unlocked devices and, for a short time, a checksum of the code. The emails are sent through our mailbox at IONOS SE (Germany). The legal basis is the performance of the contract (Art.&nbsp;6(1)(b) GDPR).</p>
<h2>Playing as a group</h2>
<p>When you investigate as a group, your devices connect through our group server at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework). It holds only the room code, the names you enter yourselves, your roles, the game progress and your votes. No account or email address is needed, and we do not analyse this data. The legal basis is providing the game you asked for (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR).</p>
<h2>Leaderboard</h2>
<p>When you finish a case, the game sends your result to our server at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework; the same one used for group investigations). The entries are kept in storage that is restricted to data centres in the EU. The result includes a random device number, an ID for the playthrough, the language, the outcome of the case, stars, final report, the number of clues, deductions and exposed lies, the in-game clock and the real playing time. We use this to calculate your rank. The device number is kept in your browser's local storage. The leaderboard does not store an account, an email address or an IP address; the IP address is only processed briefly to prevent too many requests.</p>
<p>We only store a name if you enter it yourself and confirm that it may appear publicly and that you are at least 16 years old. It is then visible to everyone who plays the case. Please use a nickname, not your full real name.</p>
<p>The legal basis for the result is Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR (legitimate interest in a fair leaderboard); for the name it is your consent under Art. 6⁠(⁠1⁠)⁠(⁠a⁠) GDPR, which you can withdraw at any time. On the results page you can change or remove your name at any time and delete your entry completely ("Delete entry"). Otherwise the entry is kept for as long as the leaderboard exists.</p>
<h2>Your own questions in an interrogation</h2>
<p>In an interrogation you can ask your own questions as well as the suggested ones. The answer is then written by an AI language model playing the character. Your device sends the request to our interrogation server at Cloudflare. It passes the request on through the service OpenRouter (OpenRouter, Inc., USA) to a language model, currently DeepSeek V4.1 Flash with Google Gemini 3.5 Flash-Lite as a fallback. Every request carries the condition that only providers may handle it that do not retain inputs and do not use them for training. Processing also takes place in the USA. The legal basis is providing the function you asked for (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR).</p>
<p>Sent along are the character sheet, an extract of your game progress (act, in-game clock, clues found, lies admitted), the name and form of address you chose in the game, the last lines of the interrogation (16 at most) and your question (300 characters at most). Neither your IP address nor a device number nor any purchase details go to OpenRouter or the language model. Please do not put anything personal in your questions.</p>
<p>Our server stores neither questions nor answers. It only keeps counters so that nobody exploits the offer: it processes your IP address briefly for a per-minute limit and, made unrecognisable with a secret value, for two days for the daily count of free questions. The counters for questions and spoken answers are tied to a random device number or, for purchased cases, to a buyer ID from our checkout; they expire after 180 days. For this, your device keeps the random device number, for purchased cases a proof of entitlement valid for three days at most, and markers for notes already shown (localStorage).</p>
<p>With the add-on “Open Interrogation with Live Voice” the answer is also read aloud. For this our server sends the text of the answer and the ID of the voice to ElevenLabs (ElevenLabs Inc., USA), which creates the recording. The link to the recording is valid for 15 minutes; we do not store the recording.</p>
<p>Below every answer to a question of your own you can report it to us (“Report answer”). We then store the case, the character, the language, your question and the answer, without a device number and without an IP address, and delete the report after 90 days.</p>
<h2>Asking questions by voice</h2>
<p>In interrogations you can also ask questions with your microphone. The game then uses your browser's speech recognition. In Chrome, the browser sends the recording to Google for this; we never receive recordings, only the recognised text of your question. The feature only starts when you tap it and your browser allows microphone access.</p>
<h2>Notifications about new cases</h2>
<p>If you sign up, we store your email address, the language, where you signed up and the times of sign-up and confirmation. You are only on the list once you click the link in the confirmation email (double opt-in). Unconfirmed sign-ups are deleted after 14 days. The legal basis is your consent (Art. 6⁠(⁠1⁠)⁠(⁠a⁠) GDPR).</p>
<p>We only write when a new case is released or there is important news about Truth Files. The emails contain no tracking pixels. Every email has an unsubscribe link; after that we delete your address immediately.</p>
<p>The sign-up is received by our checkout service at Cloudflare, which only passes it on and does not store the address. To stop mass sign-ups it turns your IP address into a short value that changes every day; it neither passes on nor stores the IP address itself. The addresses are stored on our own web space at IONOS SE (Montabaur, Germany), with which we have a data processing agreement. We never pass them on.</p>
<h2>Your rights</h2>
<p>You have the right of access, rectification, erasure, restriction of processing, data portability and objection, and you may withdraw your consent at any time. Write to post@truthfiles.app. You may also complain to a data protection supervisory authority.</p>
<p class="dim">Last updated: December 2026</p>'''),
}

IMP = {
'de': ('impressum', 'Impressum', 'Zur Startseite', '''<p class="kicker">Truth Files</p>
<h1>Impressum</h1>
<h2>Angaben gemäß § 5 DDG</h2>
<p>Bernhard Fabek<br>Holling 2<br>48351 Everswinkel<br>Deutschland</p>
<h2>Kontakt</h2>
<p>E-Mail: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a></p>
<h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
<p>Bernhard Fabek, Anschrift wie oben</p>
<h2>Hinweise</h2>
<p>Truth Files erzählt historische, gelöste Kriminalfälle als Spiel nach. Namen und Nebenschauplätze sind verändert. Alle Bilder sind gemalt und zeigen nicht die echten Personen, alle Stimmen sind KI-Stimmen.</p>
<p>Wir sind nicht verpflichtet und nicht bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
<p>Dieses Impressum gilt für truthfiles.app und alle zugehörigen Seiten. Zum <a href="../datenschutz/">Datenschutz</a>.</p>'''),
'en': ('legal-notice', 'Legal notice', 'To the start page', '''<p class="kicker">Truth Files</p>
<h1>Legal notice</h1>
<h2>Information pursuant to Section 5 DDG (German Digital Services Act)</h2>
<p>Bernhard Fabek<br>Holling 2<br>48351 Everswinkel<br>Germany</p>
<h2>Contact</h2>
<p>Email: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a></p>
<h2>Responsible for content under Section 18(2) MStV</h2>
<p>Bernhard Fabek, address as above</p>
<h2>Notes</h2>
<p>Truth Files retells historical, solved criminal cases as a game. Names and minor details have been changed. All images are painted and do not show the real people; all voices are AI voices.</p>
<p>We are neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration board.</p>
<p>This legal notice applies to truthfiles.app and all related pages. See our <a href="../privacy/">privacy policy</a>.</p>'''),
}

def build(root, langs):
    for l in langs:
        if l not in POST: continue
        t, wait, back = POST[l]
        body = f'<div data-tfpost-link data-lang="{l}"><p class="kicker">Truth Files</p><h1>{t}</h1><p class="lead">{wait}</p></div>\n<script src="../../lp/post.js" defer></script>'
        d = os.path.join(root, l, 'post'); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, t, body, back))
        slug, title, back, body = PRIV[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
        slug, title, back, body = IMP[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
