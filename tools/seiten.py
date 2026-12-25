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
<p class="lead">Kurz gesagt: Truth Files kommt ohne Konto, ohne Werbung und ohne Cookies aus. Wir zählen Besuche ohne Cookies und ohne Rückschluss auf dich. Dein Spielstand bleibt auf deinem Gerät. Wo doch etwas an unsere Server geht (Kauf, Gruppe, Bestenliste, eigene Fragen im Verhör), steht es unten genau.</p>
<h2>Verantwortlich</h2>
<p>Bernhard Fabek, Holling 2, 48351 Everswinkel, Deutschland, E-Mail: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a> (siehe <a href="../impressum/">Impressum</a>).</p>
<h2>Hosting</h2>
<p>Website und Spiel liegen bei Cloudflare, Inc. (USA). Beim Aufruf verarbeitet Cloudflare technisch nötige Daten wie IP-Adresse, Uhrzeit und aufgerufene Seite, um die Seiten auszuliefern und vor Angriffen zu schützen (Art. 6 Abs. 1 lit. f DSGVO). Cloudflare ist nach dem EU-US Data Privacy Framework zertifiziert. Nach unserem Umzug vom 23. Dezember 2026 kann ein Teil der Aufrufe für eine Übergangszeit noch über GitHub Pages laufen (GitHub, Inc., USA, ebenfalls nach dem EU-US Data Privacy Framework zertifiziert). GitHub verarbeitet dabei dieselben Daten zum selben Zweck.</p>
<p>Unsere eigenen Server (Zählstelle, Kasse, Gruppenserver mit Bestenliste und Verhör) laufen bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework). Cloudflare führt dort bis zu sieben Tage lang technische Protokolle über die Aufrufe: Zeitpunkt, aufgerufene Adresse, Status und technische Angaben zur Anfrage, zu denen auch die IP-Adresse gehört. Was du dabei eingibst, zum Beispiel eine Frage im Verhör, steht nicht darin. Wir nutzen die Protokolle nur, um Fehler zu finden und Missbrauch abzuwehren (Art. 6 Abs. 1 lit. f DSGVO).</p>
<h2>Speicher auf deinem Gerät</h2>
<p>Spielstand, gewählte Sprache, Ton an oder aus, ob du dich für die Fall-Benachrichtigung eingetragen hast und ob du auf unsere Bitte um eine Bewertung schon reagiert hast, speichern wir nur im Speicher deines Browsers (localStorage). Diese Angaben werden nicht an uns übertragen; die Ausnahmen (Gruppe, Bestenliste, eigene Fragen im Verhör) stehen unten. Sie sind für die von dir gewünschten Funktionen nötig (§ 25 Abs. 2 Nr. 2 TDDDG). Du kannst sie jederzeit in deinem Browser löschen.</p>
<h2>Besucherstatistik (Matomo)</h2>
<p>Um zu verstehen, welche Seiten gelesen werden, nutzen wir die Open-Source-Software Matomo auf unserem eigenen Webspace bei IONOS SE in Deutschland. Die Zählung läuft über unsere eigene Zählstelle bei Cloudflare, Inc. (zaehler.truthfiles.workers.dev), die die Anfrage nur weiterreicht und nichts speichert. Matomo setzt keine Cookies, liest keine Geräte-Merkmale aus und kürzt deine IP-Adresse, bevor sie gespeichert wird. Gespeichert werden die aufgerufene Seite ohne Zusätze in der Adresse (keine Bestell- oder Codenummern, keine Herkunftsseite), Zeitpunkt, Sprache, ungefähres Land sowie Browser und Betriebssystem. Wir sprechen hier von pseudonymen Nutzungsdaten: Uns ist ein Rückschluss auf dich als Person nicht möglich, die Daten geben wir an niemanden weiter. Im Spiel zählen wir außerdem einzelne Schritte als Ereignisse: beim Kauf (zum Beispiel „Kaufblatt geöffnet“, „Kauf abgeschlossen“ oder „Wiederherstellen fehlgeschlagen“) und im Spielverlauf (zum Beispiel „Fall begonnen“, „Fall beendet“ mit Ausgang, Sternen und Spielzeit, „Bestenliste genutzt“, „Gruppe geöffnet“, erreichte Stationen wie „Akt II erreicht“, genutzte Tipps, falsche Verknüpfungen und die Spur, bei der eine Pause beginnt), jeweils nur mit der Art des Schritts und der Sprache, ohne Bestellnummer, E-Mail-Adresse, Gerätenummer oder Fehlertext. Wenn dein Browser „Do Not Track“ oder „Global Privacy Control“ sendet, lädt die Seite die Zählung gar nicht, auch keine Ereignisse. Rechtsgrundlage ist unser berechtigtes Interesse an einer verbesserten Website (Art. 6 Abs. 1 lit. f DSGVO); du kannst jederzeit widersprechen, zum Beispiel über „Do Not Track“.</p>
<h2>Fälle freischalten (Kauf)</h2>
<p>Der erste Akt jedes Falls ist kostenlos. Wenn du einen Fall freischaltest, läuft die Zahlung im Browser über Stripe (Stripe Payments Europe, Ltd., Irland). Verkäufer für den Kauf ist dabei Link, ein Dienst von Stripe („Sold through Link“), der den Verkauf als Wiederverkäufer abwickelt, den Beleg ausstellt und die Umsatzsteuer abführt; auf deinem Kontoauszug steht „LINK.COM* TRUTH FILES“. Deine Zahlungsdaten und deine E-Mail-Adresse gibst du direkt dort ein; wir sehen keine Karten- oder Kontodaten. In der Android-App aus dem Play Store läuft die Zahlung stattdessen über Google Play (Google Commerce Limited, Irland) mit deinem Google-Konto.</p>
<p>Damit der Fall auf deinem Gerät geöffnet wird, prüft unsere Kasse bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework) die Zahlung. Dort speichern wir die Nummer der Bestellung, den Zeitpunkt, welche Fälle gekauft wurden, eine zufällige Gerätenummer und bei Käufen im Browser die E-Mail-Adresse, die du beim Bezahlen angegeben hast. Bei Käufen über Google Play speichern wir statt der E-Mail-Adresse einen Prüfwert des Kaufbelegs und die Bestellnummer; den Kaufbeleg selbst nur so lange, bis Google den Kauf als bestätigt meldet. Wird ein Kauf erstattet oder storniert, vermerkt die Kasse das und nimmt die Freischaltung zurück. Damit niemand die Kasse mit Massenabfragen lahmlegt, zählt sie die Anfragen je IP-Adresse; diese Zählung liegt nur kurz im Arbeitsspeicher und wird nicht gespeichert. Rechtsgrundlage ist die Erfüllung des Kaufvertrags (Art. 6 Abs. 1 lit. b DSGVO); die Angaben bleiben gespeichert, solange du die Fälle nutzen kannst, und so lange, wie gesetzliche Aufbewahrungsfristen es verlangen.</p>
<p>Auf deinem Gerät merkt sich der Browser, welche Fälle freigeschaltet sind, die zufällige Gerätenummer und eine noch ungeprüfte Bestellnummer (localStorage). Auf einem neuen Gerät oder nach dem Löschen der Browserdaten holst du deine Käufe über „Schon gekauft? Hier freischalten“ zurück: im Browser mit der E-Mail-Adresse vom Kauf, in der App über dein Google-Konto. Bei Fragen zu einem Kauf schreib an <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.</p>
<p>Nach einem Kauf im Browser schicken wir dir eine Bestätigung per E-Mail an die Adresse vom Kauf. Ein Kauf gilt auf bis zu drei Geräten. Wenn du ihn auf einem weiteren Gerät nutzen willst, schicken wir an diese Adresse einen sechsstelligen Code, der 15 Minuten gilt; so kann niemand außer dir deine Käufe abrufen. Dafür speichert die Kasse zu deiner Adresse die zufälligen Gerätenummern der freigeschalteten Geräte und kurzzeitig eine Prüfsumme des Codes. Die E-Mails verschicken wir über unser Postfach bei der IONOS SE (Deutschland); dafür erhält unser Webspace dort deine Adresse, die gekauften Fälle und die Bestellnummer bzw. den Code. Damit eine Bestätigung nicht doppelt kommt, merkt er sich 30 Tage lang einen Prüfwert der Bestellnummer. Rechtsgrundlage ist die Erfüllung des Vertrags (Art. 6 Abs. 1 lit. b DSGVO).</p>
<p>Wenn du einen Vertrag über unsere Seite „Vertrag widerrufen“ widerrufst, speichert unsere Kasse deinen Namen, deine E-Mail-Adresse, den genannten Kauf, deine freiwilligen Angaben, die Sprache und den Zeitpunkt. Damit bestätigen wir dir den Eingang per E-Mail und bearbeiten den Widerruf. Rechtsgrundlage ist unsere gesetzliche Pflicht (Art. 6 Abs. 1 lit. c DSGVO in Verbindung mit § 356a BGB). In der Kasse löschen wir diese Angaben nach 400 Tagen; E-Mails dazu bewahren wir so lange auf, wie gesetzliche Fristen es verlangen.</p>
<h2>Spielen in der Gruppe</h2>
<p>Wenn ihr als Gruppe ermittelt, verbinden sich eure Geräte über unseren Gruppenserver bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework). Dort liegen der Raumcode, die Namen und die Anrede, die ihr selbst eingebt, eure Rollen und Mappen, der Spielstand, eure Abstimmungen und Anklagen, die Zettel, die ihr an die gemeinsame Tafel heftet (freier Text, für alle im Raum sichtbar), ein kurzes Ereignisprotokoll (wer wann was getan hat, ohne den Text der Zettel), Beitrittszeiten und je Platz eine zufällige Kennung mit einem Geheimwert, damit ihr nach einem Verbindungsabbruch auf euren Platz zurückkommt. Hat ein Gerät den Fall für die Gruppe freigeschaltet, merkt sich der Raum dessen zufällige Gerätenummer, um den Kauf bei der Kasse gelegentlich nachzuprüfen (etwa nach einer Erstattung). Sehen können das nur die Geräte im Raum. Wir brauchen dafür kein Konto und keine E-Mail-Adresse und werten diese Angaben nicht aus. Sieben Tage nach der letzten Aktivität löscht der Server den Raum vollständig. Auf deinem Gerät liegen dein Name, die Anrede und für jeden Raum deine Platzkennung (localStorage); verlässt du den Raum, löscht das Spiel den Platz dort. Rechtsgrundlage ist die Bereitstellung des gewünschten Spiels (Art. 6 Abs. 1 lit. b DSGVO).</p>
<h2>Bestenliste</h2>
<p>Wenn du einen Fall beendest, schickt das Spiel dein Ergebnis an unseren Server bei Cloudflare, Inc. (USA, zertifiziert nach dem EU-US Data Privacy Framework; derselbe wie für die Gruppenermittlung). Die Einträge liegen dort in einem Speicher, der auf Rechenzentren in der EU festgelegt ist. Gesendet werden eine zufällige Gerätenummer, eine Kennung des Durchlaufs, die Sprache, der Ausgang des Falls, die Sterne, der Schlussbericht, die Kennungen der gefundenen Indizien, Erkenntnisse und entlarvten Lügen (damit der Server das Ergebnis nachrechnen kann), die Uhr im Spiel und die echte Spielzeit. Dauerhaft gespeichert werden davon nur die Gerätenummer, die Kennung des Durchlaufs, Sprache, Ausgang, Sterne, Bericht, die Anzahlen (nicht die einzelnen Kennungen), die Zeiten und der berechnete Rang. Daraus berechnen wir deinen Rang. Die Gerätenummer liegt dafür im lokalen Speicher deines Browsers. In der Bestenliste speichern wir kein Konto, keine E-Mail-Adresse und keine IP-Adresse; die IP-Adresse wird nur kurz zur Abwehr zu vieler Anfragen verarbeitet.</p>
<p>Einen Namen speichern wir nur, wenn du ihn selbst einträgst und bestätigst, dass er öffentlich erscheinen darf und du mindestens 16 Jahre alt bist. Er ist dann für alle sichtbar, die den Fall spielen. Bitte nimm einen Spitznamen, keinen vollen echten Namen.</p>
<p>Rechtsgrundlage ist für das Ergebnis Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer fairen Bestenliste), für den Namen deine Einwilligung nach Art. 6 Abs. 1 lit. a DSGVO, die du jederzeit widerrufen kannst. Auf der Ergebnisseite kannst du den Namen jederzeit ändern oder entfernen und deinen Eintrag ganz löschen („Eintrag löschen“); das löscht deine Einträge in den Listen aller Fälle, und von diesem Gerät kommt danach kein neuer dazu. Sonst bleibt der Eintrag gespeichert, solange es die Bestenliste gibt.</p>
<h2>Eigene Fragen im Verhör</h2>
<p>Im Verhör kannst du neben den vorgeschlagenen Fragen auch eigene stellen. Die Antwort schreibt dann ein KI-Sprachmodell in der Rolle der Figur. Dein Gerät schickt die Anfrage an unseren Verhör-Server bei Cloudflare. Der gibt sie über den Dienst OpenRouter (OpenRouter, Inc., USA) an ein Sprachmodell weiter, zurzeit DeepSeek V4.1 Flash und als Ersatz Google Gemini 3.5 Flash-Lite. Jede Anfrage trägt die Vorgabe, dass nur Anbieter sie bearbeiten dürfen, die nach ihren eigenen Angaben Eingaben nicht zum Training verwenden; wie lange die Anbieter Eingaben zur Missbrauchsabwehr aufbewahren, richtet sich nach deren Bedingungen, darauf haben wir keinen Einfluss. Die Verarbeitung findet auch in den USA statt. Rechtsgrundlage ist die Bereitstellung der gewünschten Funktion (Art. 6 Abs. 1 lit. b DSGVO).</p>
<p>Mitgeschickt werden das Rollenblatt der Figur, ein Auszug aus deinem Spielstand (Akt, Uhr im Spiel, gefundene Indizien, eingestandene Lügen), der Name und die Anrede, die du im Spiel gewählt hast, die letzten Zeilen des Verhörs (höchstens 16) und deine Frage (höchstens 300 Zeichen). An OpenRouter und das Sprachmodell gehen weder deine IP-Adresse noch eine Gerätenummer noch Angaben zu Käufen. Schreib bitte nichts Persönliches in deine Fragen.</p>
<p>Unser Server speichert Fragen und Antworten nicht dauerhaft. Er führt Zähler, damit niemand das Angebot ausnutzt: Deine IP-Adresse verarbeitet er kurz für eine Bremse je Minute und, mit einem geheimen Wert unkenntlich gemacht, zwei Tage lang für den Tageszähler der kostenlosen Fragen. Damit eine Frage nach einem Verbindungsabbruch nicht doppelt berechnet wird, hält der Server die fertige Antwort zu einer zufälligen Vorgangsnummer höchstens zehn Minuten bereit und löscht sie dann. Die Zähler für Fragen und gesprochene Antworten hängen an einer zufälligen Gerätenummer oder, bei gekauften Fällen, an einer Käuferkennung unserer Kasse; sie verfallen nach 180 Tagen. Auf deinem Gerät liegen dafür die zufällige Gerätenummer, bei gekauften Fällen ein Berechtigungsnachweis, der höchstens zwölf Stunden gilt, und Merker für schon gezeigte Hinweise (localStorage).</p>
<p>Mit dem Zusatz „Freies Verhör mit Live-Stimme“ wird die Antwort außerdem vorgelesen. Dafür schickt unser Server den Text der Antwort und die Kennung der Stimme an ElevenLabs (ElevenLabs Inc., USA), das daraus die Aufnahme erzeugt. Der Link zur Aufnahme gilt 15 Minuten und ist verschlüsselt. Damit die Aufnahme beim erneuten Abspielen nicht noch einmal erzeugt werden muss, liegt sie so lange in einem Zwischenspeicher bei Cloudflare und wird danach gelöscht. Wie lange ElevenLabs selbst Texte und Aufnahmen aufbewahrt, richtet sich nach dessen Bedingungen; eine Abschaltung der Protokolle bietet ElevenLabs nur für Unternehmensverträge an, die wir nicht haben. Schreib deshalb auch hier nichts Persönliches in deine Fragen.</p>
<p>Unter jeder frei gegebenen Antwort kannst du sie uns melden („Antwort melden“). Dann speichern wir Fall, Figur, Sprache, deine Frage und die Antwort, ohne Gerätenummer und ohne IP-Adresse, und löschen die Meldung nach 90 Tagen. Dieselbe Meldung zählen wir nur einmal.</p>
<h2>Fragen einsprechen</h2>
<p>Im Verhör kannst du Fragen auch per Mikrofon einsprechen. Dafür nutzt das Spiel die Spracherkennung deines Browsers. In Chrome schickt der Browser die Aufnahme dazu an Google; wir selbst erhalten keine Aufnahmen, nur den erkannten Text deiner Frage. Die Funktion startet nur, wenn du sie antippst und dein Browser den Zugriff auf das Mikrofon erlaubt.</p>
<h2>Benachrichtigung bei neuen Fällen</h2>
<p>Wenn du dich einträgst, speichern wir deine E-Mail-Adresse, die Sprache, die Stelle, an der du dich eingetragen hast, und die Zeitpunkte von Eintragung und Bestätigung. Erst nach einem Klick auf den Link in der Bestätigungsmail bist du eingetragen (Double-Opt-in). Unbestätigte Eintragungen löschen wir nach 14 Tagen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).</p>
<p>Wir schreiben dir nur, wenn ein neuer Fall erscheint. Die Mails enthalten keine Zählpixel. Jede Mail hat einen Abmeldelink. Er öffnet eine Seite mit dem Knopf „Abmelden“; erst wenn du ihn drückst, löschen wir deine Adresse sofort, und ein Versand, der gerade läuft, lässt dich aus. Für den Versand führen wir Listen nur mit Kennungen, nicht mit Adressen, und eine Zählung der versendeten Mails je Stunde.</p>
<p>Die Anmeldung nimmt unsere Kasse bei Cloudflare entgegen und reicht sie nur weiter; sie speichert die Adresse nicht. Gegen Massenanmeldungen bildet sie aus deiner IP-Adresse mit einem geheimen Wert einen Kurzwert, der jeden Tag wechselt (Pseudonymisierung); die IP-Adresse selbst gibt sie nicht weiter und speichert sie nicht. Die Adressen liegen auf unserem eigenen Webspace bei IONOS SE (Montabaur, Deutschland), mit der wir einen Vertrag zur Auftragsverarbeitung haben. Wir geben sie an niemanden weiter. Eine Mail, die schon an den Mailserver übergeben ist, können wir nach einer Abmeldung nicht mehr zurückholen.</p>
<h2>Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine Einwilligung jederzeit zu widerrufen. Schreib dazu an post@truthfiles.app. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
<p class="dim">Stand: Dezember 2026</p>'''),
'en': ('privacy', 'Privacy', 'To the start page', '''<p class="kicker">Truth Files</p>
<h1>Privacy</h1>
<p class="lead">In short: Truth Files needs no account, shows no adverts and sets no cookies. We count visits without cookies and without identifying you. Your game progress stays on your device. Where something does go to our servers (purchases, group play, leaderboard, your own questions in an interrogation), it is set out below.</p>
<h2>Who is responsible</h2>
<p>Bernhard Fabek, Holling 2, 48351 Everswinkel, Germany, email: <a href="mailto:post@truthfiles.app">post@truthfiles.app</a> (see <a href="../legal-notice/">legal notice</a>).</p>
<h2>Hosting</h2>
<p>The website and the game are hosted by Cloudflare, Inc. (USA). When you visit, Cloudflare processes technically necessary data such as your IP address, the time and the page requested, in order to deliver the pages and protect them against attacks (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR). Cloudflare is certified under the EU-US Data Privacy Framework. Following our move on 23 December 2026, some requests may still be served by GitHub Pages for a transitional period (GitHub, Inc., USA, also certified under the EU-US Data Privacy Framework). GitHub then processes the same data for the same purpose.</p>
<p>Our own servers (counting point, checkout, group server with leaderboard and interrogations) run at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework). Cloudflare keeps technical logs of the requests there for up to seven days: the time, the address requested, the status and technical details of the request, which include the IP address. What you type, for example a question in an interrogation, is not in them. We use the logs only to find faults and prevent abuse (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR).</p>
<h2>Storage on your device</h2>
<p>Your game progress, chosen language, sound on or off, whether you signed up for case notifications, and whether you have responded to our request for a rating are kept only in your browser's storage (localStorage). They are not sent to us; the exceptions (group play, leaderboard, your own questions in an interrogation) are set out below. They are needed for the functions you ask for (Section 25(2) no. 2 TDDDG). You can delete them in your browser at any time.</p>
<h2>Visitor statistics (Matomo)</h2>
<p>To understand which pages are read, we use the open-source software Matomo on our own web space at IONOS SE in Germany. Counting goes through our own counting point at Cloudflare, Inc. (zaehler.truthfiles.workers.dev), which only passes the request on and stores nothing. Matomo sets no cookies, reads no device features and shortens your IP address before it is stored. It stores the page visited without any additions to the address (no order or code numbers, no referring page), the time, the language, the approximate country, and the browser and operating system. These are pseudonymous usage data: we cannot identify you as a person, and we never pass the data on. In the game we also count individual steps as events: when buying (for example “purchase sheet opened”, “purchase completed” or “restore failed”) and during play (for example “case started”, “case finished” with outcome, stars and playing time, “leaderboard used”, “group opened”, milestones such as “Act II reached”, hints used, wrong connections and the lead at which a break begins), each with only the kind of step and the language, without an order number, email address, device number or error text. If your browser sends “Do Not Track” or “Global Privacy Control”, the page does not load the counting at all, events included. The legal basis is our legitimate interest in improving the website (Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR); you can object at any time, for example via “Do Not Track”.</p>
<h2>Unlocking cases (purchases)</h2>
<p>The first act of every case is free. When you unlock a case, payment in the browser is handled by Stripe (Stripe Payments Europe, Ltd., Ireland). The seller for the purchase is Link, a Stripe service ("Sold through Link"), which handles the sale as reseller, issues the receipt and pays the VAT; your statement will show "LINK.COM* TRUTH FILES". You enter your payment details and email address directly there; we never see card or account data. In the Android app from the Play Store, payment is handled by Google Play (Google Commerce Limited, Ireland) with your Google account instead.</p>
<p>To open the case on your device, our checkout service at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework) verifies the payment. It stores the order number, the time, which cases were bought, a random device number and, for purchases in the browser, the email address you gave when paying. For purchases through Google Play we store a hash of the purchase receipt and the order number instead of the email address; the receipt itself only until Google reports the purchase as acknowledged. If a purchase is refunded or cancelled, the checkout records this and withdraws the unlock. So that nobody can paralyse the checkout with mass requests, it counts requests per IP address; this count is only held briefly in working memory and is not stored. The legal basis is performance of the purchase contract (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR); the data is kept for as long as you can use the cases and for as long as statutory retention periods require.</p>
<p>On your device, the browser remembers which cases are unlocked, the random device number and any order number that has not been verified yet (localStorage). On a new device, or after clearing your browser data, you get your purchases back with "Already bought? Unlock here": in the browser with the email address used for the purchase, in the app through your Google account. If you have questions about a purchase, write to <a href="mailto:post@truthfiles.app">post@truthfiles.app</a>.</p>
<p>After a purchase in the browser we send a confirmation by email to the address used for the purchase. One purchase works on up to three devices. If you want to use it on another device, we send a six-digit code to that address, valid for 15 minutes, so that nobody but you can retrieve your purchases. For this the checkout stores, with your address, the random device numbers of the unlocked devices and, for a short time, a checksum of the code. The emails are sent through our mailbox at IONOS SE (Germany); for this our web space there receives your address, the cases bought and the order number or code. So that a confirmation is not sent twice, it keeps a hash of the order number for 30 days. The legal basis is the performance of the contract (Art.&nbsp;6(1)(b) GDPR).</p>
<p>If you withdraw from a contract using our page “Withdraw from contract here”, our checkout service stores your name, your email address, the purchase you named, any optional details, the language and the time. We use this to acknowledge receipt by email and to process the withdrawal. The legal basis is our legal obligation (Art. 6(1)(c) GDPR in conjunction with Section 356a of the German Civil Code). We delete these details from the checkout service after 400 days; related emails are kept for as long as statutory periods require.</p>
<h2>Playing as a group</h2>
<p>When you investigate as a group, your devices connect through our group server at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework). It holds the room code, the names and forms of address you enter yourselves, your roles and files, the game progress, your votes and charges, the notes you pin to the shared board (free text, visible to everyone in the room), a short event log (who did what and when, without the text of the notes), join times and, for each seat, a random ID with a secret so that you can return to your seat after a dropped connection. If a device unlocked the case for the group, the room remembers its random device number so that it can occasionally re-check the purchase with the checkout (for example after a refund). Only the devices in the room can see this. No account or email address is needed, and we do not analyse this data. Seven days after the last activity the server deletes the room completely. Your device keeps your name, your form of address and, for each room, your seat ID (localStorage); when you leave the room, the game removes the seat there. The legal basis is providing the game you asked for (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR).</p>
<h2>Leaderboard</h2>
<p>When you finish a case, the game sends your result to our server at Cloudflare, Inc. (USA, certified under the EU-US Data Privacy Framework; the same one used for group investigations). The entries are kept in storage that is restricted to data centres in the EU. The result includes a random device number, an ID for the playthrough, the language, the outcome of the case, stars, final report, the IDs of the clues found, deductions and exposed lies (so that the server can recalculate the result), the in-game clock and the real playing time. Of these, only the device number, the playthrough ID, language, outcome, stars, report, the counts (not the individual IDs), the times and the calculated values are stored permanently. We use this to calculate your rank. The device number is kept in your browser's local storage. The leaderboard does not store an account, an email address or an IP address; the IP address is only processed briefly to prevent too many requests.</p>
<p>We only store a name if you enter it yourself and confirm that it may appear publicly and that you are at least 16 years old. It is then visible to everyone who plays the case. Please use a nickname, not your full real name.</p>
<p>The legal basis for the result is Art. 6⁠(⁠1⁠)⁠(⁠f⁠) GDPR (legitimate interest in a fair leaderboard); for the name it is your consent under Art. 6⁠(⁠1⁠)⁠(⁠a⁠) GDPR, which you can withdraw at any time. On the results page you can change or remove your name at any time and delete your entry completely ("Delete entry"); this deletes your entries in the lists of all cases, and no new entry comes from this device afterwards. Otherwise the entry is kept for as long as the leaderboard exists.</p>
<h2>Your own questions in an interrogation</h2>
<p>In an interrogation you can ask your own questions as well as the suggested ones. The answer is then written by an AI language model playing the character. Your device sends the request to our interrogation server at Cloudflare. It passes the request on through the service OpenRouter (OpenRouter, Inc., USA) to a language model, currently DeepSeek V4.1 Flash with Google Gemini 3.5 Flash-Lite as a fallback. Every request carries the condition that only providers may handle it that, by their own statements, do not use inputs for training; how long the providers keep inputs to prevent abuse depends on their own terms, and we have no influence on that. Processing also takes place in the USA. The legal basis is providing the function you asked for (Art. 6⁠(⁠1⁠)⁠(⁠b⁠) GDPR).</p>
<p>Sent along are the character sheet, an extract of your game progress (act, in-game clock, clues found, lies admitted), the name and form of address you chose in the game, the last lines of the interrogation (16 at most) and your question (300 characters at most). Neither your IP address nor a device number nor any purchase details go to OpenRouter or the language model. Please do not put anything personal in your questions.</p>
<p>Our server does not store questions or answers permanently. It keeps counters so that nobody exploits the offer: it processes your IP address briefly for a per-minute limit and, made unrecognisable with a secret value, for two days for the daily count of free questions. So that a question is not charged twice after a dropped connection, the server keeps the finished answer under a random transaction number for ten minutes at most and then deletes it. The counters for questions and spoken answers are tied to a random device number or, for purchased cases, to a buyer ID from our checkout; they expire after 180 days. For this, your device keeps the random device number, for purchased cases a proof of entitlement valid for twelve hours at most, and markers for notes already shown (localStorage).</p>
<p>With the add-on “Open Interrogation with Live Voice” the answer is also read aloud. For this our server sends the text of the answer and the ID of the voice to ElevenLabs (ElevenLabs Inc., USA), which creates the recording. The link to the recording is valid for 15 minutes and encrypted. So that the recording does not have to be created again when replayed, it is kept in a cache at Cloudflare for that time and deleted afterwards. How long ElevenLabs itself keeps texts and recordings depends on its own terms; ElevenLabs only offers switching off its logs for enterprise contracts, which we do not have. So please do not put anything personal in your questions here either.</p>
<p>Below every answer to a question of your own you can report it to us (“Report answer”). We then store the case, the character, the language, your question and the answer, without a device number and without an IP address, and delete the report after 90 days. The same report is only counted once.</p>
<h2>Asking questions by voice</h2>
<p>In interrogations you can also ask questions with your microphone. The game then uses your browser's speech recognition. In Chrome, the browser sends the recording to Google for this; we never receive recordings, only the recognised text of your question. The feature only starts when you tap it and your browser allows microphone access.</p>
<h2>Notifications about new cases</h2>
<p>If you sign up, we store your email address, the language, where you signed up and the times of sign-up and confirmation. You are only on the list once you click the link in the confirmation email (double opt-in). Unconfirmed sign-ups are deleted after 14 days. The legal basis is your consent (Art. 6⁠(⁠1⁠)⁠(⁠a⁠) GDPR).</p>
<p>We only write when a new case is released. The emails contain no tracking pixels. Every email has an unsubscribe link. It opens a page with an “Unsubscribe” button; only when you press it do we delete your address, immediately, and a mailing already in progress skips you. For sending we keep lists with IDs only, not addresses, and a count of emails sent per hour.</p>
<p>The sign-up is received by our checkout service at Cloudflare, which only passes it on and does not store the address. To stop mass sign-ups it turns your IP address, with a secret value, into a short value that changes every day (pseudonymisation); it neither passes on nor stores the IP address itself. The addresses are stored on our own web space at IONOS SE (Montabaur, Germany), with which we have a data processing agreement. We never pass them on. An email that has already been handed to the mail server cannot be recalled after you unsubscribe.</p>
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
<p>Truth Files erzählt historische, gelöste Kriminalfälle als Spiel nach. Namen und Nebenschauplätze sind verändert. Die gemalten Bilder wurden mit Hilfe einer KI erstellt und zeigen nicht die echten Personen, alle Stimmen sind KI-Stimmen.</p>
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
<p>Truth Files retells historical, solved criminal cases as a game. Names and minor details have been changed. The painted images were created with the help of AI and do not show the real people; all voices are AI voices.</p>
<p>We are neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration board.</p>
<p>This legal notice applies to truthfiles.app and all related pages. See our <a href="../privacy/">privacy policy</a>.</p>'''),
}

# Weitere Sprachen stehen in eigenen Dateien; VENTE sind die Kaufbedingungen (nur wo vorhanden)
import seiten_fr, seiten_es
VENTE = {}
import seiten_it   # Italienisch
for alt, neu in ((POST, seiten_it.POST), (PRIV, seiten_it.PRIV), (IMP, seiten_it.IMP), (VENTE, seiten_it.VENTE)): alt.update(neu)
for q in (seiten_fr, seiten_es):
    for alt, neu in ((POST, q.POST), (PRIV, q.PRIV), (IMP, q.IMP), (VENTE, q.VENTE)): alt.update(neu)
import kontakt_seiten; kontakt_seiten.einbauen(IMP, PRIV)   # Kontaktformular: Zeile im Impressum, Abschnitt im Datenschutz

def build(root, langs):
    from widerruf_seiten import WIDERRUF
    from kontakt_seiten import KONTAKT
    for l in langs:
        if l not in KONTAKT: continue
        slug, title, back, body = KONTAKT[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
    for l in langs:
        if l not in WIDERRUF: continue
        slug, title, back, body = WIDERRUF[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
    for l in langs:
        if l not in POST: continue
        t, wait, back = POST[l]
        body = f'<div data-tfpost-link data-lang="{l}"><p class="kicker">Truth Files</p><h1>{t}</h1><p class="lead">{wait}</p></div>\n<script src="../../lp/post.js?v=2" defer></script>'
        d = os.path.join(root, l, 'post'); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, t, body, back))
        slug, title, back, body = PRIV[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
        slug, title, back, body = IMP[l]
        d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
        if l in VENTE:
            slug, title, back, body = VENTE[l]
            d = os.path.join(root, l, slug); os.makedirs(d, exist_ok=True)
            open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(l, title, body, back, 'noindex, follow'))
