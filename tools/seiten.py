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
<p class="lead">Kurz gesagt: Truth Files kommt ohne Konto, ohne Werbung und ohne Cookies aus. Wir zählen Besuche nur anonym. Was du im Spiel tust, bleibt auf deinem Gerät.</p>
<h2>Verantwortlich</h2>
<p>Verantwortlich ist der Betreiber, der im <a href="https://humane-weltformel.de/impressum.html">Impressum</a> genannt ist.</p>
<h2>Hosting</h2>
<p>Website und Spiel liegen bei GitHub Pages (GitHub Inc., USA, eine Tochter von Microsoft). Beim Aufruf verarbeitet GitHub technisch nötige Daten wie IP-Adresse, Uhrzeit und aufgerufene Seite, um die Seiten auszuliefern und vor Angriffen zu schützen (Art. 6 Abs. 1 lit. f DSGVO). GitHub ist nach dem EU-US Data Privacy Framework zertifiziert.</p>
<h2>Speicher auf deinem Gerät</h2>
<p>Spielstand, gewählte Sprache, Ton an oder aus und ob du dich für die Fall-Benachrichtigung eingetragen hast, speichern wir nur im Speicher deines Browsers (localStorage). Diese Angaben werden nicht an uns übertragen. Sie sind für die von dir gewünschten Funktionen nötig (§ 25 Abs. 2 Nr. 2 TDDDG). Du kannst sie jederzeit in deinem Browser löschen.</p>
<h2>Besucherstatistik (Matomo)</h2>
<p>Um zu verstehen, welche Seiten gelesen werden, nutzen wir die Open-Source-Software Matomo auf unserem eigenen Webspace bei IONOS SE in Deutschland. Die Zählung läuft über unsere eigene Zählstelle bei Cloudflare, Inc. (zaehler.truthfiles.workers.dev), die die Anfrage nur weiterreicht und nichts speichert. Matomo setzt keine Cookies, liest keine Geräte-Merkmale aus und kürzt deine IP-Adresse, bevor sie gespeichert wird. Gespeichert werden aufgerufene Seite, Zeitpunkt, Herkunftsseite, Sprache, ungefähres Land sowie Browser und Betriebssystem. Ein Rückschluss auf dich als Person ist nicht möglich, die Daten geben wir an niemanden weiter. Wenn dein Browser „Do Not Track“ sendet, zählen wir dich nicht. Rechtsgrundlage ist unser berechtigtes Interesse an einer verbesserten Website (Art. 6 Abs. 1 lit. f DSGVO); du kannst jederzeit widersprechen, zum Beispiel über „Do Not Track“.</p>
<h2>Benachrichtigung bei neuen Fällen</h2>
<p>Wenn du dich einträgst, speichern wir deine E-Mail-Adresse, die Sprache, die Stelle, an der du dich eingetragen hast, und die Zeitpunkte von Eintragung und Bestätigung. Erst nach einem Klick auf den Link in der Bestätigungsmail bist du eingetragen (Double-Opt-in). Unbestätigte Eintragungen löschen wir nach 14 Tagen. Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a DSGVO).</p>
<p>Wir schreiben dir nur, wenn ein neuer Fall erscheint oder es zu Truth Files etwas Wichtiges gibt. Die Mails enthalten keine Zählpixel. Jede Mail hat einen Abmeldelink; danach löschen wir deine Adresse sofort.</p>
<p>Die Adressen liegen auf unserem eigenen Webspace bei IONOS SE (Montabaur, Deutschland), mit der wir einen Vertrag zur Auftragsverarbeitung haben. Wir geben sie an niemanden weiter.</p>
<h2>Deine Rechte</h2>
<p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch sowie das Recht, eine Einwilligung jederzeit zu widerrufen. Schreib dazu an die Adresse im Impressum. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren.</p>
<p class="dim">Stand: Dezember 2026</p>'''),
'en': ('privacy', 'Privacy', 'To the start page', '''<p class="kicker">Truth Files</p>
<h1>Privacy</h1>
<p class="lead">In short: Truth Files needs no account, shows no adverts and sets no cookies. We only count visits anonymously. What you do in the game stays on your device.</p>
<h2>Who is responsible</h2>
<p>The operator named in the <a href="https://humane-weltformel.de/impressum.html">legal notice</a> (German) is responsible.</p>
<h2>Hosting</h2>
<p>The website and the game are hosted on GitHub Pages (GitHub Inc., USA, a Microsoft subsidiary). When you visit, GitHub processes technically necessary data such as your IP address, the time and the page requested, in order to deliver the pages and protect them against attacks (Art. 6(1)(f) GDPR). GitHub is certified under the EU-US Data Privacy Framework.</p>
<h2>Storage on your device</h2>
<p>Your game progress, chosen language, sound on or off, and whether you signed up for case notifications are kept only in your browser's storage (localStorage). They are not sent to us. They are needed for the functions you ask for (Section 25(2) no. 2 TDDDG). You can delete them in your browser at any time.</p>
<h2>Visitor statistics (Matomo)</h2>
<p>To understand which pages are read, we use the open-source software Matomo on our own web space at IONOS SE in Germany. Counting goes through our own counting point at Cloudflare, Inc. (zaehler.truthfiles.workers.dev), which only passes the request on and stores nothing. Matomo sets no cookies, reads no device features and shortens your IP address before it is stored. It stores the page visited, the time, the referring page, the language, the approximate country, and the browser and operating system. It cannot identify you as a person, and we never pass the data on. If your browser sends “Do Not Track”, you are not counted. The legal basis is our legitimate interest in improving the website (Art. 6(1)(f) GDPR); you can object at any time, for example via “Do Not Track”.</p>
<h2>Notifications about new cases</h2>
<p>If you sign up, we store your email address, the language, where you signed up and the times of sign-up and confirmation. You are only on the list once you click the link in the confirmation email (double opt-in). Unconfirmed sign-ups are deleted after 14 days. The legal basis is your consent (Art. 6(1)(a) GDPR).</p>
<p>We only write when a new case is released or there is important news about Truth Files. The emails contain no tracking pixels. Every email has an unsubscribe link; after that we delete your address immediately.</p>
<p>The addresses are stored on our own web space at IONOS SE (Montabaur, Germany), with which we have a data processing agreement. We never pass them on.</p>
<h2>Your rights</h2>
<p>You have the right of access, rectification, erasure, restriction of processing, data portability and objection, and you may withdraw your consent at any time. Write to the address in the legal notice. You may also complain to a data protection supervisory authority.</p>
<p class="dim">Last updated: December 2026</p>'''),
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
