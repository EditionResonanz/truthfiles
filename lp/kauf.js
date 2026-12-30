/* Truth Files · Kaufen und Freischalten (ein Baustein für alle Fälle, Website und App)
   In der Play-Store-App: Google Play Billing (Digital Goods API, geprüft über die Kasse).
   Im Browser: Stripe über die Kasse (truthfiles-kasse), Rückkehr mit ?kauf=cs_… auf jeder Seite.
   Freischaltungen liegen im Gerät unter tf_kauf {v:1, faelle:[…], gutschriften:n}.

   Für die Spiele:
     tfKauf.hat('fall2')                         → true, wenn freigeschaltet
     tfKauf.schranke({fall:'fall2', lang:'de', titel:'…', text:'…', onFrei(){…}, onSpaeter(){…}})
                                                 → zeigt das Kaufblatt; onFrei läuft sofort, wenn schon gekauft
     tfKauf.wennFrei(fn)                         → fn() nach jedem neuen Kauf (z. B. Rückkehr von Stripe)
   Produkte: fall1_rest 2,99 € (Rest von Fall 1), fall2 4,99 €, fall3 4,99 €, fall4 4,99 €, fall5 4,99 €, fall6 4,99 €, paket3 9,99 € (Fall 1 bis 3).

   Zusatz „Freies Verhör mit Live-Stimme“ (0,99 € je Fall, 2,79 € für alle drei), nur solange die Kasse ihn verkauft:
     tfKauf.schranke({fall, lang, stimme:true})  → Fall nicht gekauft: Kaufblatt mit hervorgehobenem Häkchen (nie vorausgewählt);
                                                   Fall gekauft: Blatt „Live-Stimme dazukaufen“; beides da: sofort onFrei
     tfKauf.stimme('fall2')                      → true, wenn der Zusatz für diesen Fall auf dem Gerät liegt
     tfKauf.stimmePreis('fall2', 'de')           → Preistext des Zusatzes oder '', wenn er gerade nicht verkauft wird
     tfKauf.verhoerPass(neu)                     → Promise: {pass, faelle, stimme} vom Verhör-Server oder null; neu=true holt ihn frisch */
(() => {
'use strict';
if (window.tfKauf) return;
const KASSE = 'https://truthfiles-kasse.truthfiles.workers.dev';
const PLAY = 'https://play.google.com/billing';
const PRODUKTE = {
  fall1_rest: {faelle: ['fall1'], preis: '2,99 €', preisEn: '€2.99', web: 'fall1_rest', fall: ''},
  fall2: {faelle: ['fall2'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall2'},
  fall3: {faelle: ['fall3'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall3'},
  fall4: {faelle: ['fall4'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall4'},
  fall5: {faelle: ['fall5'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall5'},
  fall6: {faelle: ['fall6'], preis: '4,99 €', preisEn: '€4.99', web: 'fall_einzel', fall: 'fall6'},
  paket3: {faelle: ['fall1', 'fall2', 'fall3'], preis: '9,99 €', preisEn: '€9.99', web: 'paket3', fall: 'fall1-fall2-fall3'},
};
const FUER = {fall1: 'fall1_rest', fall2: 'fall2', fall3: 'fall3', fall4: 'fall4', fall5: 'fall5', fall6: 'fall6'};
const ALLE = ['fall1', 'fall2', 'fall3'];   // die Fälle des Dreierpakets, NICHT alle verkäuflichen (die stehen in FUER)
// Zusatz „Freies Verhör mit Live-Stimme“: im Browser eigene Zahlungslinks der Kasse (Fall + Stimme in einer Zahlung, oder nur die Stimme),
// in der Store-App eigene Google-Play-Produkte. Verkauft wird er nur, wenn die Kasse es meldet (Schalter dort).
const VERHOER = 'https://truthfiles.truthfiles.workers.dev';
const ZUSATZ = {fall: {preis: '0,99 €', preisEn: '€0.99'}, alle: {preis: '2,79 €', preisEn: '€2.79'}};
const MIT = {
  fall1_rest: {web: 'fall1_rest_stimme', summe: '3,98 €', summeEn: '€3.98'},
  fall2: {web: 'fall_einzel_stimme', summe: '5,98 €', summeEn: '€5.98'},
  fall3: {web: 'fall_einzel_stimme', summe: '5,98 €', summeEn: '€5.98'},
  fall4: {web: 'fall_einzel_stimme', summe: '5,98 €', summeEn: '€5.98'},
  fall5: {web: 'fall_einzel_stimme', summe: '5,98 €', summeEn: '€5.98'},
  fall6: {web: 'fall_einzel_stimme', summe: '5,98 €', summeEn: '€5.98'},
  paket3: {web: 'paket3_stimme', summe: '12,78 €', summeEn: '€12.78'},
};
const PLAY_STIMME = {fall1: 'stimme_fall1', fall2: 'stimme_fall2', fall3: 'stimme_fall3', fall4: 'stimme_fall4', fall5: 'stimme_fall5', fall6: 'stimme_fall6', alle: 'stimme_paket3'};
const T = {
  de: {
    ortK: 'An der Kasse siehst du den genauen Betrag in deiner Währung.', titel: 'Der Fall geht weiter', frei1: 'Rest des Falls freischalten', frei: 'Fall freischalten', alle: 'Dreierpaket',
    alleKl: 'Fall 1 bis 3', statt: 'einzeln {p}', spar: '−{s} %', spar1: '−40 %', einf: 'Einführungspreis bis 31.03.2027 · danach regulär 4,99 €', nur: 'Nur diesen Fall', einmal: 'Einmalig, kein Abo, keine Werbung. Dein Spielstand bleibt erhalten.',
    spaeter: 'Später', wieder: 'Schon gekauft? Hier freischalten', mail: 'E-Mail-Adresse vom Kauf', holen: 'Code senden', code: 'Freischaltcode',
    codeDa: 'Wenn zu {m} ein Kauf gehört, ist jetzt ein sechsstelliger Code dorthin unterwegs. Er gilt 15 Minuten. Schau auch im Spam-Ordner nach. Kommt nichts an, prüf die Adresse: Es muss die vom Kauf sein.', code6: 'Code aus der E-Mail', code6K: 'Freischalten', codeFalsch: 'Der Code stimmt nicht. Bitte prüf ihn noch einmal.', codeAlt: 'Der Code ist abgelaufen. Bitte fordere einen neuen an.', zuOft: 'Zu viele Versuche. Bitte versuch es in einer Stunde noch einmal.',
    gvoll: 'Dieser Kauf ist schon auf 3 Geräten aktiv. Gib eines frei, dann geht es hier weiter. Das freigegebene Gerät verliert die Freischaltung.', gfrei: 'Gerät {n} freigeben (aktiv seit {d})', gfreiVoll: 'In den letzten 30 Tagen wurden schon mehrmals Geräte gewechselt. Schreib uns an post@truthfiles.app, wir helfen dir.', versand: 'Die E-Mail konnte gerade nicht verschickt werden. Bitte versuch es gleich noch einmal.',
    geraete: 'Gilt auf bis zu 3 Geräten (Handy, Tablet, Laptop): dort „Schon gekauft? Hier freischalten“ wählen.', gesperrt: 'Deine Freischaltung wurde auf ein anderes Gerät übertragen. Über „Schon gekauft? Hier freischalten“ holst du sie hierher zurück.', mailApp: 'E-Mail-Adresse oder Freischaltcode', wiederK: 'Schon gekauft? Hier freischalten', codeK: 'Freischalten', codeNein: 'Dieser Code ist nicht gültig.', codeFrage: 'Woanders gekauft? Gib die E-Mail-Adresse vom Kauf oder deinen Freischaltcode ein.', playNicht: 'Google Play ließ sich gerade nicht abfragen.', codeFrageAlt: 'Hast du einen Freischaltcode?',
    spaeterK: 'Der Zahlungsdienst antwortet gerade nicht. Bitte versuch es in ein paar Minuten noch einmal. Dein Kauf geht nicht verloren.',
    neinT: 'Zu diesem Kauf liegt keine gültige Zahlung vor', neinX: 'Die Kasse kennt zu dieser Nummer keine abgeschlossene Zahlung: Sie wurde abgebrochen, ist abgelaufen oder wurde erstattet. Es ist nichts freigeschaltet. Wurde dir trotzdem Geld abgebucht, schreib an post@truthfiles.app, Kaufnummer: {id}',
    leerT: 'Hier wartet kein Kauf', leerX: 'Auf diesem Gerät ist keine Zahlung offen. Gekaufte Fälle erkennst du auf der Startseite am Stempel „Freigeschaltet“.',
    netzT: 'Die Kasse antwortet gerade nicht', netzX: 'Die Kasse ist gerade nicht erreichbar. Deine Zahlung geht nicht verloren, und du musst nicht noch einmal kaufen. Prüf es in ein paar Minuten erneut. Kaufnummer: {id}',
    klaerT: 'Deine Zahlung ist angekommen', klaerK: 'Erneut prüfen', klaerM: 'An post@truthfiles.app schreiben', wartT: 'Deine Zahlung ist noch nicht bestätigt', wartX: 'Die Kasse hat die Zahlung noch nicht als abgeschlossen gemeldet. Du musst nicht noch einmal kaufen. Prüf es in ein paar Minuten erneut. Wurde dir Geld abgebucht und es klappt weiterhin nicht, schreib an post@truthfiles.app, Kaufnummer: {id}', gruppe: 'Zurück zu deiner Gruppe', dialog: 'Kaufen und freischalten',
    keine: 'Unter dieser Adresse ist kein Kauf gespeichert.', fehler: 'Das hat nicht geklappt. Bitte versuch es gleich noch einmal.',
    ok: 'Freigeschaltet. Viel Erfolg bei der Ermittlung!', warte: 'Einen Moment …', play: 'Bezahlung über Google Play',
    web: 'Sichere Bezahlung über Stripe: Karte, Apple Pay, Google Pay', schon: 'Bereits freigeschaltet', offen: 'Die Zahlung ist noch nicht abgeschlossen. Sobald sie durch ist, wird der Fall freigeschaltet.',
    fallN: 'Fall {n}', und: ' und ', wh: '{f} wiederhergestellt.', whKein: 'Für {f} wurde kein Kauf gefunden.',
    pruef: 'Deine Zahlung wird noch geprüft. Du musst nicht noch einmal kaufen.', pruefK: 'Zahlung prüfen',
    netz: 'Keine Verbindung zur Kasse. Deine Zahlung geht nicht verloren, wir prüfen sie gleich noch einmal.',
    voll: 'Zahlung bestätigt. Auf diesem Gerät konnte sie nicht gespeichert werden, weil der Speicher voll oder gesperrt ist. Der Fall ist jetzt offen. Für später: „Schon gekauft? Hier freischalten“.',
    klaerS: 'Der Fall ist freigeschaltet. Die Live-Stimme aus dieser Zahlung prüfen wir noch von Hand, bitte nicht noch einmal kaufen. Fragen an post@truthfiles.app, Kaufnummer: {id}',
    zJetzt: 'Der Fall ist freigeschaltet. Für die Live-Stimme tippe jetzt auf den Knopf, Google Play fragt dafür eigens.',
    klaer: 'Zahlung bestätigt, aber wir konnten sie keinem Fall zuordnen. Bitte kauf nicht noch einmal. Schreib an post@truthfiles.app, Kaufnummer: {id}',
    vollS: 'Die Zahlung ist bestätigt und der Fall ist jetzt offen. Dieses Gerät kann die Freischaltung aber nicht speichern (Speicher voll oder gesperrt, zum Beispiel im privaten Modus). Öffnest du den Fall später neu, wähle „Schon gekauft? Hier freischalten“ und gib die E-Mail-Adresse vom Kauf ein. Du musst nicht noch einmal kaufen.',
    playWeg: 'Google Play ist gerade nicht erreichbar. Bitte prüf deine Verbindung und versuch es noch einmal.', nochmal: 'Erneut versuchen',
    zH: 'Freies Verhör mit Live-Stimme', zDazu: 'Freies Verhör mit Live-Stimme dazu', zX: 'Deine eigenen Fragen, live gesprochen beantwortet: jede Figur mit ihrer eigenen Stimme.',
    zPlus: '+ {a} je Fall, + {b} für Fall 1 bis 3.', zPlus1: '+ {a} für diesen Fall.', zMit: 'mit Live-Stimme: {a} + {b}', zFall: 'Für diesen Fall', zAlle: 'Für Fall 1 bis 3', zEinmal: 'Einmalig, kein Abo.',
    fragen: 'Eigene Fragen im Verhör gehören zum Fall: bis zu 150 je Fall, bei jeder Figur so viele, wie ihre Geduld zulässt. Eine KI antwortet schriftlich in der Rolle der Figur.',
    zKlein: 'Live-Stimme: Eine KI antwortet in der Rolle der Figur, die Antwort wird live vertont. Je Fall bis zu 80 gesprochene Antworten, danach antworten die Figuren schriftlich weiter.',
    zOk: 'Live-Stimme freigeschaltet. Viel Erfolg im Verhör!', zSpaeterApp: 'Der Fall ist freigeschaltet. Die Live-Stimme kannst du jederzeit dazukaufen.', zKnopf: 'Live-Stimme dazukaufen', zKnopfX: 'Eigene Fragen, gesprochene Antworten', zPruef: 'Deine Zahlung für die Live-Stimme wird noch geprüft. Du musst nicht noch einmal kaufen.',
    kennT: 'Kauf auf diesem Gerät bestätigen', kennX: 'Für eigene Fragen an die Figuren muss die Kasse deinen Kauf auf diesem Gerät kennen. Gib einmal die E-Mail-Adresse vom Kauf ein, dann bekommst du einen Code. Das kostet nichts.',
    kennXApp: 'Für eigene Fragen an die Figuren muss die Kasse deinen Kauf auf diesem Gerät kennen. Gib einmal die E-Mail-Adresse vom Kauf oder deinen Freischaltcode ein. Das kostet nichts.', kennOk: 'Bestätigt. Du kannst jetzt eigene Fragen stellen.',
    kennXG: 'Damit die Gruppe weiterspielen kann, muss die Kasse deinen Kauf auf diesem Gerät kennen. Gib einmal die E-Mail-Adresse vom Kauf ein, dann bekommst du einen Code. Das kostet nichts.',
    kennXGApp: 'Damit die Gruppe weiterspielen kann, muss die Kasse deinen Kauf auf diesem Gerät kennen. Gib einmal die E-Mail-Adresse vom Kauf oder deinen Freischaltcode ein. Das kostet nichts.', kennOkG: 'Bestätigt. Die Gruppe kann weiterspielen.', kennNein: 'Zu {f} kennt die Kasse unter dieser Angabe keinen Kauf.', zKein: 'Zu diesem Kauf gehört keine Live-Stimme für {f}.',
  },
  it: {"ortK": "La pagina di pagamento mostra l’importo esatto nella tua valuta.", "bed": "Condizioni di vendita e diritto di recesso", "titel": "Il caso continua", "frei1": "Sblocca il resto del caso", "frei": "Sblocca questo caso", "alle": "Pacchetto di tre casi", "alleKl": "Casi 1, 2 e 3", "statt": "singolarmente {p}", "spar": "−{s}%", "spar1": "−40%", "einf": "Prezzo di lancio fino al 31 marzo 2027 · poi prezzo normale 4,99 €", "nur": "Solo questo caso", "einmal": "Paghi una volta sola, niente abbonamento, niente pubblicità. I tuoi progressi restano salvati.", "spaeter": "Più tardi", "wieder": "Hai già acquistato? Sblocca qui", "mail": "Indirizzo e-mail dell’acquisto", "holen": "Invia il codice", "code": "Codice di sblocco", "codeDa": "Se a {m} corrisponde un acquisto, è appena partito un codice di sei cifre. Vale 15 minuti. Controlla anche lo spam. Se non arriva nulla, verifica l’indirizzo: dev’essere quello usato per l’acquisto.", "code6": "Codice ricevuto per e-mail", "code6K": "Sblocca", "codeFalsch": "Il codice non è giusto. Controllalo ancora una volta.", "codeAlt": "Questo codice è scaduto. Richiedine uno nuovo.", "zuOft": "Troppi tentativi. Riprova tra un’ora.", "gvoll": "Questo acquisto è già attivo su 3 dispositivi. Liberane uno per continuare qui. Il dispositivo liberato perderà l’accesso.", "gfrei": "Libera il dispositivo {n} (attivo dal {d})", "gfreiVoll": "Negli ultimi 30 giorni il dispositivo è già stato cambiato più volte. Scrivici a post@truthfiles.app e ti aiuteremo.", "versand": "Non è stato possibile inviare l’e-mail. Riprova tra un momento.", "geraete": "Vale su un massimo di 3 dispositivi (telefono, tablet, computer): lì scegli «Hai già acquistato? Sblocca qui».", "gesperrt": "Il tuo accesso è passato a un altro dispositivo. Con «Hai già acquistato? Sblocca qui» puoi riaverlo qui.", "mailApp": "Indirizzo e-mail o codice di sblocco", "wiederK": "Hai già acquistato? Sblocca qui", "codeK": "Sblocca", "codeNein": "Questo codice non è valido.", "codeFrage": "Hai acquistato altrove? Inserisci l’indirizzo e-mail dell’acquisto o il tuo codice di sblocco.", "playNicht": "Al momento non è possibile interrogare Google Play.", "codeFrageAlt": "Hai un codice di sblocco?", "spaeterK": "Il servizio di pagamento al momento non risponde. Riprova tra qualche minuto. Il tuo acquisto non è perso.", "neinT": "Nessun pagamento valido per questo acquisto", "neinX": "A questo numero non corrisponde alcun pagamento completato: è stato annullato, è scaduto oppure è stato rimborsato. Non è stato sbloccato nulla. Se ti è stato comunque addebitato un importo, scrivi a post@truthfiles.app, numero d’acquisto: {id}", "leerT": "Qui non ci sono acquisti in sospeso", "leerX": "Su questo dispositivo non ci sono pagamenti in corso. Nella pagina iniziale i casi acquistati portano il timbro «Sbloccato».", "netzT": "Il servizio di pagamento al momento non risponde", "netzX": "Il servizio di pagamento al momento non è raggiungibile. Il tuo pagamento non è perso e non devi acquistare di nuovo. Ricontrolla tra qualche minuto. Numero d’acquisto: {id}", "klaerT": "Il tuo pagamento è arrivato", "klaerK": "Ricontrolla", "klaerM": "Scrivi a post@truthfiles.app", "wartT": "Il tuo pagamento non è ancora confermato", "wartX": "Il pagamento non risulta ancora completato. Non devi acquistare di nuovo. Ricontrolla tra qualche minuto. Se ti è stato addebitato un importo e continua a non funzionare, scrivi a post@truthfiles.app, numero d’acquisto: {id}", "gruppe": "Torna al tuo gruppo", "dialog": "Acquista e sblocca", "keine": "A questo indirizzo non risulta alcun acquisto.", "fehler": "Non ha funzionato. Riprova tra un momento.", "ok": "Sbloccato. Buona indagine!", "warte": "Un momento…", "play": "Pagamento tramite Google Play", "web": "Pagamento sicuro con Stripe: carta, Apple Pay, Google Pay", "schon": "Già sbloccato", "offen": "Il pagamento non è ancora concluso. Il caso si sbloccherà appena sarà andato a buon fine.", "fallN": "Caso {n}", "und": " e ", "wh": "{f}: acquisto ripristinato.", "whKein": "Nessun acquisto trovato per {f}.", "pruef": "Stiamo verificando il tuo pagamento. Non devi acquistare di nuovo.", "pruefK": "Verifica il pagamento", "netz": "Impossibile collegarsi al servizio di pagamento. Il tuo pagamento non è perso, lo verificheremo di nuovo tra un momento.", "voll": "Pagamento confermato. Non è stato possibile salvarlo su questo dispositivo, perché la memoria è piena o bloccata. Il caso adesso è aperto. Per le prossime volte: «Hai già acquistato? Sblocca qui».", "klaerS": "Il caso è sbloccato. La voce dal vivo inclusa in questo pagamento la stiamo ancora verificando a mano; per favore, non acquistare di nuovo. Domande a post@truthfiles.app, numero d’acquisto: {id}", "zJetzt": "Il caso è sbloccato. Per la voce dal vivo tocca ora il pulsante: Google Play chiede una conferma a parte.", "klaer": "Pagamento confermato, ma non siamo riusciti ad abbinarlo a nessun caso. Per favore, non acquistare di nuovo. Scrivi a post@truthfiles.app, numero d’acquisto: {id}", "vollS": "Il pagamento è confermato e il caso adesso è aperto. Questo dispositivo però non può salvare lo sblocco (memoria piena o bloccata, per esempio in navigazione privata). Se riapri il caso più avanti, scegli «Hai già acquistato? Sblocca qui» e inserisci l’indirizzo e-mail dell’acquisto. Non devi acquistare di nuovo.", "playWeg": "Google Play al momento non è raggiungibile. Controlla la connessione e riprova.", "nochmal": "Riprova", "zH": "Interrogatorio libero con voce dal vivo", "zDazu": "Aggiungi: Interrogatorio libero con voce dal vivo", "zX": "Le tue domande, con risposte parlate dal vivo: ogni personaggio ha la propria voce.", "zPlus": "+ {a} a caso, + {b} per i casi 1, 2 e 3.", "zPlus1": "+ {a} per questo caso.", "zMit": "con voce dal vivo: {a} + {b}", "zFall": "Per questo caso", "zAlle": "Per i casi 1, 2 e 3", "zEinmal": "Paghi una volta sola, niente abbonamento.", "fragen": "Le domande tue fanno parte del caso: fino a 150 a caso, e a ogni personaggio quante ne sopporta la sua pazienza. Risponde per iscritto un’IA, nel ruolo del personaggio.", "zKlein": "Voce dal vivo: un’IA risponde nel ruolo del personaggio e la risposta viene letta ad alta voce sul momento. Fino a 80 risposte parlate a caso; dopo, i personaggi continuano a rispondere per iscritto.", "zOk": "Voce dal vivo sbloccata. Buon interrogatorio!", "zSpaeterApp": "Il caso è sbloccato. La voce dal vivo puoi aggiungerla quando vuoi.", "zKnopf": "Aggiungi la voce dal vivo", "zKnopfX": "Domande tue, risposte parlate", "zPruef": "Stiamo verificando il pagamento per la voce dal vivo. Non devi acquistare di nuovo.", "kennT": "Conferma l’acquisto su questo dispositivo", "kennX": "Per fare domande tue ai personaggi, il tuo acquisto dev’essere riconosciuto su questo dispositivo. Inserisci una sola volta l’indirizzo e-mail dell’acquisto e riceverai un codice. Non costa nulla.", "kennXApp": "Per fare domande tue ai personaggi, il tuo acquisto dev’essere riconosciuto su questo dispositivo. Inserisci una sola volta l’indirizzo e-mail dell’acquisto o il tuo codice di sblocco. Non costa nulla.", "kennOk": "Confermato. Adesso puoi fare domande tue.", "kennXG": "Perché il gruppo possa continuare, il tuo acquisto dev’essere riconosciuto su questo dispositivo. Inserisci una sola volta l’indirizzo e-mail dell’acquisto e riceverai un codice. Non costa nulla.", "kennXGApp": "Perché il gruppo possa continuare, il tuo acquisto dev’essere riconosciuto su questo dispositivo. Inserisci una sola volta l’indirizzo e-mail dell’acquisto o il tuo codice di sblocco. Non costa nulla.", "kennOkG": "Confermato. Il gruppo può continuare.", "kennNein": "Per {f} non risulta alcun acquisto con questi dati.", "zKein": "Questo acquisto non comprende la voce dal vivo per {f}."},
  fr: {ortK: "La page de paiement affiche le montant exact dans ta monnaie.", bed: "Conditions de vente et droit de rétractation", titel: "L’affaire continue", frei1: "Débloquer la suite de l’affaire", frei: "Débloquer cette affaire", alle: "Le lot de trois affaires", alleKl: "Affaires 1 à 3", statt: "à l’unité {p}", spar: "−{s} %", spar1: "−40 %", einf: "Prix de lancement jusqu’au 31 mars 2027 · ensuite prix normal 4,99 €", nur: "Cette affaire seulement", einmal: "Paiement unique, sans abonnement ni publicité. Ta progression est conservée.", spaeter: "Plus tard", wieder: "Déjà acheté ? Débloquer ici", mail: "Adresse e-mail de l’achat", holen: "Envoyer le code", code: "Code de déblocage", codeDa: "Si un achat correspond à {m}, un code à six chiffres vient d’y être envoyé. Il est valable 15 minutes. Regarde aussi dans les spams. Si rien n’arrive, vérifie l’adresse : ce doit être celle de l’achat.", code6: "Code reçu par e-mail", code6K: "Débloquer", codeFalsch: "Ce code n’est pas le bon. Vérifie-le encore une fois.", codeAlt: "Ce code a expiré. Demandes-en un nouveau.", zuOft: "Trop de tentatives. Réessaie dans une heure.", gvoll: "Cet achat est déjà actif sur 3 appareils. Libères-en un pour continuer ici. L’appareil libéré perdra son accès.", gfrei: "Libérer l’appareil {n} (actif depuis le {d})", gfreiVoll: "L’appareil a déjà été changé plusieurs fois au cours des 30 derniers jours. Écris-nous à post@truthfiles.app, nous t’aiderons.", versand: "L’e-mail n’a pas pu être envoyé. Réessaie dans un instant.", geraete: "Valable sur 3 appareils au maximum (téléphone, tablette, ordinateur) : choisis-y « Déjà acheté ? Débloquer ici ».", gesperrt: "Ton accès a été transféré sur un autre appareil. « Déjà acheté ? Débloquer ici » te permet de le récupérer ici.", mailApp: "Adresse e-mail ou code de déblocage", wiederK: "Déjà acheté ? Débloquer ici", codeK: "Débloquer", codeNein: "Ce code n’est pas valable.", codeFrage: "Acheté ailleurs ? Saisis l’adresse e-mail de l’achat ou ton code de déblocage.", playNicht: "Impossible d’interroger Google Play pour le moment.", codeFrageAlt: "As-tu un code de déblocage ?", spaeterK: "Le service de paiement ne répond pas pour le moment. Réessaie dans quelques minutes. Ton achat n’est pas perdu.", neinT: "Aucun paiement valable pour cet achat", neinX: "Aucun paiement abouti ne correspond à ce numéro : il a été annulé, a expiré ou a été remboursé. Rien n’a été débloqué. Si une somme a tout de même été prélevée, écris à post@truthfiles.app, numéro d’achat : {id}", leerT: "Aucun achat en attente ici", leerX: "Aucun paiement n’est en cours sur cet appareil. Sur la page d’accueil, les affaires achetées portent le tampon « Débloqué ».", netzT: "Le service de paiement ne répond pas pour le moment", netzX: "Le service de paiement est injoignable pour le moment. Ton paiement n’est pas perdu et tu n’as pas besoin de racheter. Vérifie de nouveau dans quelques minutes. Numéro d’achat : {id}", klaerT: "Ton paiement est bien arrivé", klaerK: "Vérifier de nouveau", klaerM: "Écrire à post@truthfiles.app", wartT: "Ton paiement n’est pas encore confirmé", wartX: "Le paiement n’est pas encore signalé comme terminé. Tu n’as pas besoin de racheter. Vérifie de nouveau dans quelques minutes. Si une somme a été prélevée et que cela ne fonctionne toujours pas, écris à post@truthfiles.app, numéro d’achat : {id}", gruppe: "Retour à ton groupe", dialog: "Acheter et débloquer", keine: "Aucun achat n’est enregistré à cette adresse.", fehler: "Cela n’a pas fonctionné. Réessaie dans un instant.", ok: "C’est débloqué. Bonne enquête !", warte: "Un instant …", play: "Paiement via Google Play", web: "Paiement sécurisé par Stripe : carte, Apple Pay, Google Pay", schon: "Déjà débloqué", offen: "Le paiement n’est pas encore terminé. L’affaire sera débloquée dès qu’il aura abouti.", fallN: "Affaire {n}", und: " et ", wh: "{f} : achat restauré.", whKein: "Aucun achat trouvé pour {f}.", pruef: "Ton paiement est en cours de vérification. Tu n’as pas besoin de racheter.", pruefK: "Vérifier le paiement", netz: "Connexion au service de paiement impossible. Ton paiement n’est pas perdu, nous allons le vérifier de nouveau dans un instant.", voll: "Paiement confirmé. Il n’a pas pu être enregistré sur cet appareil, car la mémoire est pleine ou bloquée. L’affaire est maintenant ouverte. Pour plus tard : « Déjà acheté ? Débloquer ici ».", klaerS: "L’affaire est débloquée. Nous vérifions encore à la main la voix en direct comprise dans ce paiement ; merci de ne pas racheter. Questions à post@truthfiles.app, numéro d’achat : {id}", zJetzt: "L’affaire est débloquée. Pour la voix en direct, touche maintenant le bouton : Google Play demande une confirmation à part.", klaer: "Paiement confirmé, mais nous n’avons pu le rattacher à aucune affaire. Merci de ne pas racheter. Écris à post@truthfiles.app, numéro d’achat : {id}", vollS: "Le paiement est confirmé et l’affaire est maintenant ouverte. Cet appareil ne peut toutefois pas enregistrer l’accès (mémoire pleine ou bloquée, par exemple en navigation privée). Si tu rouvres l’affaire plus tard, choisis « Déjà acheté ? Débloquer ici » et saisis l’adresse e-mail de l’achat. Tu n’as pas besoin de racheter.", playWeg: "Google Play est injoignable pour le moment. Vérifie ta connexion et réessaie.", nochmal: "Réessayer", zH: "Interrogatoire libre avec voix en direct", zDazu: "Ajouter : Interrogatoire libre avec voix en direct", zX: "Tes propres questions, avec des réponses parlées en direct : chaque personnage a sa propre voix.", zPlus: "+ {a} par affaire, + {b} pour les affaires 1 à 3.", zPlus1: "+ {a} pour cette affaire.", zMit: "avec voix en direct : {a} + {b}", zFall: "Pour cette affaire", zAlle: "Pour les affaires 1 à 3", zEinmal: "Paiement unique, sans abonnement.", fragen: "Poser tes propres questions fait partie de l’affaire : jusqu’à 150 par affaire, et autant par personnage que sa patience le permet. Une IA répond par écrit, dans le rôle du personnage.", zKlein: "Voix en direct : une IA répond dans le rôle du personnage et sa réponse est dite à voix haute en direct. Jusqu’à 80 réponses parlées par affaire ; ensuite, les personnages continuent de répondre par écrit.", zOk: "Voix en direct débloquée. Bon interrogatoire !", zSpaeterApp: "L’affaire est débloquée. Tu peux ajouter la voix en direct à tout moment.", zKnopf: "Ajouter la voix en direct", zKnopfX: "Tes questions, des réponses parlées", zPruef: "Ton paiement pour la voix en direct est en cours de vérification. Tu n’as pas besoin de racheter.", kennT: "Confirmer ton achat sur cet appareil", kennX: "Pour que tu puisses poser tes propres questions aux personnages, ton achat doit être reconnu sur cet appareil. Saisis une seule fois l’adresse e-mail de l’achat et tu recevras un code. C’est gratuit.", kennXApp: "Pour que tu puisses poser tes propres questions aux personnages, ton achat doit être reconnu sur cet appareil. Saisis une seule fois l’adresse e-mail de l’achat ou ton code de déblocage. C’est gratuit.", kennOk: "C’est confirmé. Tu peux maintenant poser tes propres questions.", kennXG: "Pour que le groupe puisse continuer, ton achat doit être reconnu sur cet appareil. Saisis une seule fois l’adresse e-mail de l’achat et tu recevras un code. C’est gratuit.", kennXGApp: "Pour que le groupe puisse continuer, ton achat doit être reconnu sur cet appareil. Saisis une seule fois l’adresse e-mail de l’achat ou ton code de déblocage. C’est gratuit.", kennOkG: "C’est confirmé. Le groupe peut continuer.", kennNein: "Aucun achat de {f} ne correspond à ces informations.", zKein: "Cet achat ne comprend pas la voix en direct pour {f}."},
  es: {"ortK": "La página de pago muestra el importe exacto en tu moneda.", "bed": "Condiciones de compra y desistimiento", "titel": "El caso continúa", "frei1": "Desbloquear el resto del caso", "frei": "Desbloquear este caso", "alle": "Paquete de tres casos", "alleKl": "Casos 1 a 3", "statt": "por separado {p}", "spar": "−{s} %", "spar1": "−40 %", "einf": "Precio de lanzamiento hasta el 31 de marzo de 2027 · después precio normal 4,99 €", "nur": "Solo este caso", "einmal": "Pago único, sin suscripción ni publicidad. Conservas tu progreso.", "spaeter": "Más tarde", "wieder": "¿Ya lo compraste? Desbloquéalo aquí", "mail": "Correo electrónico de la compra", "holen": "Enviar código", "code": "Código de desbloqueo", "codeDa": "Si hay una compra asociada a {m}, ya va en camino un código de seis dígitos. Es válido durante 15 minutos. Mira también en la carpeta de spam. Si no llega nada, revisa la dirección: tiene que ser la de la compra.", "code6": "Código del correo", "code6K": "Desbloquear", "codeFalsch": "El código no es correcto. Revísalo, por favor.", "codeAlt": "El código ha caducado. Pide uno nuevo.", "zuOft": "Demasiados intentos. Vuelve a probar dentro de una hora.", "gvoll": "Esta compra ya está activa en 3 dispositivos. Libera uno para seguir aquí. El dispositivo liberado perderá el acceso.", "gfrei": "Liberar el dispositivo {n} (activo desde el {d})", "gfreiVoll": "En los últimos 30 días ya se ha cambiado de dispositivo varias veces. Escríbenos a post@truthfiles.app y te ayudamos.", "versand": "No se ha podido enviar el correo. Inténtalo de nuevo en un momento.", "geraete": "Válido en un máximo de 3 dispositivos (teléfono, tableta, portátil): elige allí “¿Ya lo compraste? Desbloquéalo aquí”.", "gesperrt": "Tu acceso se ha transferido a otro dispositivo. Con “¿Ya lo compraste? Desbloquéalo aquí” lo recuperas aquí.", "mailApp": "Correo electrónico o código de desbloqueo", "wiederK": "¿Ya lo compraste? Desbloquéalo aquí", "codeK": "Desbloquear", "codeNein": "Este código no es válido.", "codeFrage": "¿Lo compraste en otro sitio? Escribe el correo electrónico de la compra o tu código de desbloqueo.", "playNicht": "No se ha podido consultar Google Play.", "codeFrageAlt": "¿Tienes un código de desbloqueo?", "spaeterK": "El servicio de pago no responde en este momento. Inténtalo de nuevo en unos minutos. Tu compra no se pierde.", "neinT": "No hay ningún pago válido para esta compra", "neinX": "La caja no tiene ningún pago completado con este número: se canceló, caducó o se reembolsó. No se ha desbloqueado nada. Si aun así te han cobrado, escribe a post@truthfiles.app, número de compra: {id}", "leerT": "Aquí no hay ninguna compra pendiente", "leerX": "En este dispositivo no hay ningún pago pendiente. Los casos comprados llevan el sello “Desbloqueado” en la página de inicio.", "netzT": "La caja no responde en este momento", "netzX": "No se puede conectar con la caja en este momento. Tu pago no se pierde y no tienes que volver a comprar. Compruébalo de nuevo en unos minutos. Número de compra: {id}", "klaerT": "Hemos recibido tu pago", "klaerK": "Comprobar de nuevo", "klaerM": "Escribir a post@truthfiles.app", "wartT": "Tu pago todavía no está confirmado", "wartX": "La caja aún no ha dado el pago por completado. No tienes que volver a comprar. Compruébalo de nuevo en unos minutos. Si te han cobrado y sigue sin funcionar, escribe a post@truthfiles.app, número de compra: {id}", "gruppe": "Volver a tu grupo", "dialog": "Comprar y desbloquear", "keine": "No hay ninguna compra guardada con esta dirección.", "fehler": "No ha funcionado. Inténtalo de nuevo en un momento.", "ok": "Desbloqueado. ¡Suerte con la investigación!", "warte": "Un momento…", "play": "Pago a través de Google Play", "web": "Pago seguro con Stripe: tarjeta, Apple Pay, Google Pay", "schon": "Ya desbloqueado", "offen": "El pago todavía no se ha completado. En cuanto se confirme, el caso quedará desbloqueado.", "fallN": "Caso {n}", "und": " y ", "wh": "Restaurado: {f}.", "whKein": "No se ha encontrado ninguna compra de {f}.", "pruef": "Estamos comprobando tu pago. No tienes que volver a comprar.", "pruefK": "Comprobar el pago", "netz": "No hay conexión con la caja. Tu pago no se pierde, enseguida volvemos a comprobarlo.", "voll": "Pago confirmado. No se ha podido guardar en este dispositivo porque la memoria está llena o bloqueada. El caso ya está abierto. Para más adelante: “¿Ya lo compraste? Desbloquéalo aquí”.", "klaerS": "El caso está desbloqueado. La voz en directo incluida en este pago la estamos comprobando a mano; por favor, no vuelvas a comprar. Si tienes preguntas, escribe a post@truthfiles.app, número de compra: {id}", "zJetzt": "El caso está desbloqueado. Para la voz en directo, toca ahora el botón: Google Play te lo pedirá por separado.", "klaer": "Pago confirmado, pero no hemos podido asignarlo a ningún caso. Por favor, no vuelvas a comprar. Escribe a post@truthfiles.app, número de compra: {id}", "vollS": "El pago está confirmado y el caso ya está abierto. Pero este dispositivo no puede guardar el desbloqueo (memoria llena o bloqueada, por ejemplo en modo privado). Si más tarde vuelves a abrir el caso, elige “¿Ya lo compraste? Desbloquéalo aquí” y escribe el correo electrónico de la compra. No tienes que volver a comprar.", "playWeg": "No se puede conectar con Google Play en este momento. Comprueba tu conexión e inténtalo de nuevo.", "nochmal": "Reintentar", "zH": "Interrogatorio libre con voz en directo", "zDazu": "Añadir interrogatorio libre con voz en directo", "zX": "Tus propias preguntas, respondidas de viva voz al momento: cada personaje con su propia voz.", "zPlus": "+ {a} por caso, + {b} por los casos 1 a 3.", "zPlus1": "+ {a} por este caso.", "zMit": "con voz en directo: {a} + {b}", "zFall": "Para este caso", "zAlle": "Para los casos 1 a 3", "zEinmal": "Pago único, sin suscripción.", "fragen": "Las preguntas propias en los interrogatorios forman parte del caso: hasta 150 por caso y, con cada personaje, tantas como aguante su paciencia. Una IA responde por escrito en el papel del personaje.", "zKlein": "Voz en directo: una IA responde en el papel del personaje y la respuesta se convierte en voz al momento. Hasta 80 respuestas habladas por caso; después, los personajes siguen respondiendo por escrito.", "zOk": "Voz en directo desbloqueada. ¡Suerte en el interrogatorio!", "zSpaeterApp": "El caso está desbloqueado. Puedes añadir la voz en directo cuando quieras.", "zKnopf": "Añadir la voz en directo", "zKnopfX": "Preguntas propias, respuestas habladas", "zPruef": "Estamos comprobando tu pago de la voz en directo. No tienes que volver a comprar.", "kennT": "Confirmar la compra en este dispositivo", "kennX": "Para que puedas hacer tus propias preguntas a los personajes, la caja tiene que reconocer tu compra en este dispositivo. Escribe una sola vez el correo electrónico de la compra y recibirás un código. No cuesta nada.", "kennXApp": "Para que puedas hacer tus propias preguntas a los personajes, la caja tiene que reconocer tu compra en este dispositivo. Escribe una sola vez el correo electrónico de la compra o tu código de desbloqueo. No cuesta nada.", "kennOk": "Confirmado. Ya puedes hacer tus propias preguntas.", "kennXG": "Para que el grupo pueda seguir jugando, la caja tiene que reconocer tu compra en este dispositivo. Escribe una sola vez el correo electrónico de la compra y recibirás un código. No cuesta nada.", "kennXGApp": "Para que el grupo pueda seguir jugando, la caja tiene que reconocer tu compra en este dispositivo. Escribe una sola vez el correo electrónico de la compra o tu código de desbloqueo. No cuesta nada.", "kennOkG": "Confirmado. El grupo puede seguir jugando.", "kennNein": "Con estos datos, la caja no encuentra ninguna compra de {f}.", "zKein": "Esta compra no incluye la voz en directo para {f}."},
  en: {
    ortK: 'Checkout shows the exact amount in your currency.', titel: 'The case goes on', frei1: 'Unlock the rest of the case', frei: 'Unlock this case', alle: 'Three-case bundle',
    alleKl: 'Cases 1 to 3', statt: 'bought separately {p}', spar: '−{s}%', spar1: '−40%', einf: 'Introductory price until 31 March 2027 · regular price €4.99 after that', nur: 'This case only', einmal: 'One-off, no subscription, no ads. Your progress is kept.',
    spaeter: 'Later', wieder: 'Already bought? Unlock here', mail: 'Email used for the purchase', holen: 'Send code', code: 'Access code',
    codeDa: 'If a purchase belongs to {m}, a six-digit code is now on its way there. It is valid for 15 minutes. Please check your spam folder too. If nothing arrives, check the address: it must be the one used for the purchase.', code6: 'Code from the email', code6K: 'Unlock', codeFalsch: 'That code is not right. Please check it again.', codeAlt: 'The code has expired. Please request a new one.', zuOft: 'Too many attempts. Please try again in an hour.',
    gvoll: 'This purchase is already active on 3 devices. Release one to continue here. The released device loses its unlock.', gfrei: 'Release device {n} (active since {d})', gfreiVoll: 'Devices were switched several times in the last 30 days. Write to post@truthfiles.app and we will help.', versand: 'The email could not be sent just now. Please try again in a moment.',
    geraete: 'Works on up to 3 devices (phone, tablet, laptop): choose “Already bought? Unlock here” there.', gesperrt: 'Your unlock was moved to another device. Use “Already bought? Unlock here” to bring it back here.', mailApp: 'Email or access code', wiederK: 'Already bought? Unlock here', codeK: 'Unlock', codeNein: 'This code is not valid.', codeFrage: 'Bought elsewhere? Enter the email used for the purchase, or your access code.', playNicht: 'Google Play could not be checked just now.',
    spaeterK: 'The payment service is not answering right now. Please try again in a few minutes. Your purchase is not lost.',
    neinT: 'There is no valid payment for this purchase', neinX: 'The checkout has no completed payment for this number: it was cancelled, has expired or was refunded. Nothing has been unlocked. If you were charged anyway, write to post@truthfiles.app, purchase number: {id}',
    leerT: 'No purchase is waiting here', leerX: 'There is no open payment on this device. You can tell purchased cases on the home page by the “Unlocked” stamp.',
    netzT: 'The checkout is not responding right now', netzX: 'The checkout cannot be reached right now. Your payment is not lost, and you do not need to buy again. Check again in a few minutes. Purchase number: {id}',
    klaerT: 'Your payment has arrived', klaerK: 'Check again', klaerM: 'Write to post@truthfiles.app', wartT: 'Your payment is not confirmed yet', wartX: 'The checkout has not reported the payment as completed yet. You do not need to buy again. Check again in a few minutes. If you were charged and it still does not work, write to post@truthfiles.app, purchase number: {id}', gruppe: 'Back to your group', dialog: 'Buy and unlock',
    keine: 'No purchase is stored under this address.', fehler: 'That did not work. Please try again in a moment.',
    ok: 'Unlocked. Good luck with the investigation!', warte: 'One moment …', play: 'Payment through Google Play',
    web: 'Secure payment through Stripe: card, Apple Pay, Google Pay', schon: 'Already unlocked', offen: 'The payment has not gone through yet. The case unlocks as soon as it does.',
    fallN: 'Case {n}', und: ' and ', wh: '{f} restored.', whKein: 'No purchase was found for {f}.',
    pruef: 'Your payment is still being checked. You do not need to buy again.', pruefK: 'Check payment',
    netz: 'No connection to the checkout. Your payment is not lost, we will check it again in a moment.',
    voll: 'Payment confirmed. It could not be saved on this device because storage is full or blocked. The case is open now. For later: "Already bought? Unlock here".',
    klaerS: 'The case is unlocked. We are still checking the live voice from this payment by hand, please do not buy again. Questions to post@truthfiles.app, purchase number: {id}',
    zJetzt: 'The case is unlocked. For the live voice, tap the button now; Google Play asks for it separately.',
    klaer: 'Payment confirmed, but we could not match it to a case. Please do not buy again. Write to post@truthfiles.app, purchase number: {id}',
    vollS: 'The payment is confirmed and the case is open now. This device cannot save the unlock, though (storage is full or blocked, for example in private mode). If you open the case again later, choose “Already bought? Unlock here” and enter the email used for the purchase. You do not need to buy again.',
    playWeg: 'Google Play cannot be reached right now. Please check your connection and try again.', nochmal: 'Try again',
    zH: 'Open Interrogation with Live Voice', zDazu: 'Add Open Interrogation with Live Voice', zX: 'Your own questions, answered out loud: every character in their own voice.',
    zPlus: '+ {a} per case, + {b} for Cases 1 to 3.', zPlus1: '+ {a} for this case.', zMit: 'with Live Voice: {a} + {b}', zFall: 'For this case', zAlle: 'For Cases 1 to 3', zEinmal: 'One-off, no subscription.',
    fragen: 'Your own questions are part of the case: up to 150 per case, with each character for as long as their patience lasts. An AI answers in writing, in the role of the character.',
    zKlein: 'Live Voice: an AI answers in the role of the character and the answer is voiced live. Up to 80 spoken answers per case; after that the characters keep answering in writing.',
    zOk: 'Live Voice unlocked. Good luck with the interrogation!', zSpaeterApp: 'The case is unlocked. You can add Live Voice at any time.', zKnopf: 'Add Live Voice', zKnopfX: 'Your own questions, spoken answers', zPruef: 'Your payment for Live Voice is still being checked. You do not need to buy again.',
    kennT: 'Confirm your purchase on this device', kennX: 'To ask the characters your own questions, the checkout needs to know your purchase on this device. Enter the email used for the purchase once and you will get a code. It costs nothing.',
    kennXApp: 'To ask the characters your own questions, the checkout needs to know your purchase on this device. Enter the email used for the purchase or your access code once. It costs nothing.', kennOk: 'Confirmed. You can now ask your own questions.',
    kennXG: 'For the group to play on, the checkout needs to know your purchase on this device. Enter the email used for the purchase once and you will get a code. It costs nothing.',
    kennXGApp: 'For the group to play on, the checkout needs to know your purchase on this device. Enter the email used for the purchase or your access code once. It costs nothing.', kennOkG: 'Confirmed. The group can play on.', kennNein: 'The checkout knows no purchase of {f} under these details.', zKein: 'This purchase does not include Live Voice for {f}.',
  },
};

// ---------- Messung (Matomo über lp/zaehl.js, ohne Cookies; nur auf truthfiles.app) ----------
// Je Fall: Schranke gezeigt (= Akt I beendet), Kauf begonnen, Gekauft, Später. „Fall begonnen“ zählen die Spiele selbst.
function zaehl(aktion, name){ try { if (window._paq && /(^|\.)truthfiles\.app$/.test(location.hostname)) window._paq.push(['trackEvent', 'Kauf', aktion, name]); } catch (e) {} }

// ---------- Speicher ----------
// tf_kauf {v:1, faelle:[…], gutschriften:n, web:[…], play:[…], stimme:[…], sw:[…], sp:[…]}
// stimme = Fälle mit dem Zusatz „Freies Verhör mit Live-Stimme“ (sw aus Website-Käufen, sp aus Google Play; stimme ist die Vereinigung).
// web = Fälle aus einem Kauf auf der Website (oder per Code), play = Fälle aus Google-Play-Käufen. Ein Fall kann beide Quellen haben;
// fällt eine weg (Erstattung bei Play, Gerät freigegeben), bleibt er über die andere offen. faelle ist immer die Vereinigung.
// fluechtig: bestätigte Käufe dieser Sitzung, falls das Gerät nicht speichern kann (Speicher voll oder gesperrt).
const fluechtig = new Set(), fluechtigS = new Set();
let ungespeichert = false;
function lesen(){
  try { const s = JSON.parse(localStorage.getItem('tf_kauf') || 'null'); if (s && Array.isArray(s.faelle)){ if (!Array.isArray(s.play)) s.play = []; if (!Array.isArray(s.web)) s.web = s.faelle.filter(f => !s.play.includes(f));
    if (!Array.isArray(s.sw)) s.sw = []; if (!Array.isArray(s.sp)) s.sp = []; if (!Array.isArray(s.sa)) s.sa = []; s.stimme = [...new Set(s.sw.concat(s.sp, s.sa))]; return s; } } catch (e) {}
  return {v: 1, faelle: [], gutschriften: 0, web: [], play: [], stimme: [], sw: [], sp: [], sa: []};
}
// sa (M05): Live-Stimme, die nur der Verhör-Server kennt (Kauf auf einem anderen Gerät). Wird mit jedem Pass ersetzt, nie bloß ergänzt.
const vereint = s => { s.faelle = [...new Set(s.web.concat(s.play))]; s.stimme = [...new Set(s.sw.concat(s.sp, s.sa || []))]; return s; };
function schreiben(s){
  try { localStorage.setItem('tf_kauf', JSON.stringify(s)); const z = JSON.parse(localStorage.getItem('tf_kauf') || 'null'); return !!z && s.faelle.every(f => z.faelle.includes(f)) && s.stimme.every(f => (z.stimme || []).includes(f)); } catch (e) { return false; }
}
function merken(faelle, gutschriften, quelle, stimme){
  faelle = faelle || []; stimme = stimme || [];
  const s = lesen(), neu = faelle.filter(f => !hat(f)), neuS = stimme.filter(f => !hatStimme(f));
  if (quelle === 'play'){ s.play = [...new Set(s.play.concat(faelle))]; s.sp = [...new Set(s.sp.concat(stimme))]; }
  else { s.web = [...new Set(s.web.concat(faelle))]; s.sw = [...new Set(s.sw.concat(stimme))]; }
  vereint(s);
  if (!schreiben(s)){ faelle.forEach(f => fluechtig.add(f)); stimme.forEach(f => fluechtigS.add(f)); ungespeichert = true; if (neu.length || neuS.length) hinweis(T[sprache()].voll, 9000); }
  if (neu.length || neuS.length) passWeg();   // der Verhörpass soll den neuen Kauf kennen
  if (neu.length){ neu.forEach(f => zaehl(quelle === 'wieder' ? 'Wiederhergestellt' : 'Gekauft', f + ' · ' + (quelle === 'play' ? 'Play' : 'Web'))); hoerer.forEach(fn => { try { fn(neu); } catch (e) {} }); }
  if (neuS.length){ if (quelle !== 'abgleich') neuS.forEach(f => zaehl(quelle === 'wieder' ? 'Stimme wiederhergestellt' : 'Stimme gekauft', f + ' · ' + (quelle === 'play' ? 'Play' : 'Web'))); hoererS.forEach(fn => { try { fn(neuS); } catch (e) {} }); }
  return neu;
}
const hoerer = [], hoererS = [];
function hat(fall){ return fluechtig.has(fall) || lesen().faelle.includes(fall); }
function hatStimme(fall){ return fluechtigS.has(fall) || lesen().stimme.includes(fall); }
function alle(){ return [...new Set(lesen().faelle.concat([...fluechtig]))]; }
// Gerätekennung: einmal je Seite gelesen und danach im Arbeitsspeicher gehalten (Befund H10). Kann das Gerät nicht dauerhaft
// speichern, hält der Fensterspeicher (sessionStorage) dieselbe Kennung über den Weg zur Kasse und zurück.
let spielerMem = '';
function spieler(){
  if (spielerMem) return spielerMem;
  const gut = x => /^[a-z0-9]{12,32}$/.test(x || '');
  let id = ''; try { id = localStorage.getItem('tf_spieler') || ''; } catch (e) {}
  if (!gut(id)){ try { id = sessionStorage.getItem('tf_spieler') || ''; } catch (e) {} }
  if (!gut(id)) id = Array.from(crypto.getRandomValues(new Uint8Array(10)), b => b.toString(36).padStart(2, '0')).join('').slice(0, 16);
  try { if (localStorage.getItem('tf_spieler') !== id) localStorage.setItem('tf_spieler', id); } catch (e) {}
  try { sessionStorage.setItem('tf_spieler', id); } catch (e) {}
  return spielerMem = id;
}
const sprache = l => { const s = (l || document.documentElement.lang || 'de').slice(0, 2); return s === 'en' || s === 'fr' || s === 'it' || s === 'es' ? s : 'de'; };
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// ---------- Google Play (nur in der Store-App) ----------
// Store-App erkennen: Die Hülle startet mit ?quelle=twa; beim allerersten Aufruf nennt der Browser zudem die App als Herkunft.
// Das Merkmal wird für das Fenster gemerkt, damit bei gestörtem Google-Play-Dienst nie die Browser-Kasse erscheint.
function storeApp(){
  // Die App läuft im selben Browserprofil wie Chrome. Ein dauerhaftes Merkmal allein würde deshalb auch den normalen
  // Browser zur „App“ machen und dort Kauf und Wiederherstellung sperren. Es zählt, was für diesen Aufruf gilt:
  // der Start aus der App (Adresse oder Herkunft), gemerkt für dieses Fenster.
  let sitz = false; try { sitz = sessionStorage.getItem('tf_twa') === '1'; } catch (e) {}
  if (/[?&]quelle=twa(&|$)/.test(location.search) || /^android-app:\/\/app\.truthfiles/.test(document.referrer || '')){ try { sessionStorage.setItem('tf_twa', '1'); localStorage.setItem('tf_twa', '1'); } catch (e) {} return true; }
  if (sitz) return true;
  // Das dauerhafte Merkmal tf_twa zählt nicht (24.12.): Auch die von der Website installierte App läuft ohne Adressleiste und teilt
  // sich den Speicher mit der Play-Store-App. Sie galt dadurch als Store-App, und dort war kein Kauf möglich.
  // Ohne Startsignal entscheidet Chrome selbst: Google Play antwortet nur in der Play-Store-App (siehe play()).
  return false;
}
let STORE = storeApp();
// Ungefährer Betrag in der eigenen Währung (lp/waehrung.js). Die Webseiten haben ihn schon geladen, in den Spielen holt ihn der Kaufbaustein.
const ort = (text, sp) => window.tfGeld && !STORE ? window.tfGeld.um(text, sp) : '';
if (!window.tfGeld && !STORE){ const s = document.createElement('script'); s.src = '/lp/waehrung.js'; document.head.appendChild(s); }
let dienst = null;
// M2: Antwortet der Play-Dienst nicht, endet das Warten. Ein Kauf wird daraus nie abgeleitet, das Bezahlfenster selbst hat keine Frist.
const frist = (p, ms) => { let uhr; return Promise.race([p, new Promise((_, nein) => { uhr = setTimeout(() => nein(new Error('zeitlimit')), ms); })]).finally(() => clearTimeout(uhr)); };
async function play(){
  if (dienst) return dienst;
  if (!('getDigitalGoodsService' in window)) return null;
  try { dienst = await frist(window.getDigitalGoodsService(PLAY), 10000); } catch (e) { dienst = null; }
  if (dienst){
    if (!STORE){ STORE = true; try { sessionStorage.setItem('tf_twa', '1'); } catch (e) {} }
    dienst = await playRahmen() || dienst;
  }
  return dienst;   // ein Fehlversuch wird nicht gemerkt: der nächste Aufruf versucht es erneut
}
// Chrome reicht Anfragen an Google Play nur weiter, wenn die Android-App die Adresse der fragenden Seite als ihre eigene angemeldet hat.
// Fassung 1.0.0 der App meldet nur /app/ und /spiel.html an; auf /fall2/, /fall3/ und den Übersichten kam deshalb keine Antwort.
// Der unsichtbare Rahmen liegt unter /app/ und fragt für alle Seiten. Klappt er nicht, bleibt es beim direkten Weg.
let rahmen = null;
function playRahmen(){
  if (rahmen) return rahmen;
  rahmen = new Promise(ok => {
    const f = document.createElement('iframe'); let fertig = false;
    const ende = d => { if (fertig) return; fertig = true; clearTimeout(uhr); if (!d){ f.remove(); rahmen = null; } ok(d || null); };
    const uhr = setTimeout(ende, 6000);
    f.hidden = true; f.title = 'Google Play'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.onload = async () => { try { ende(/^\/app\/play(\.html)?$/.test(f.contentWindow.location.pathname) && await frist(f.contentWindow.getDigitalGoodsService(PLAY), 6000)); } catch (e) { ende(null); } };
    f.onerror = () => ende(null);
    f.src = '/app/play.html'; (document.body || document.documentElement).appendChild(f);
  });
  return rahmen;
}
async function playPreise(){
  const d = await play(); if (!d) return null;
  const geld = (wert, waehrung) => new Intl.NumberFormat(document.documentElement.lang || 'de', {style: 'currency', currency: waehrung}).format(wert);
  const m = {'#': {}};
  const lies = async ids => { ids = ids.filter(k => !m[k]); if (!ids.length) return; const det = await frist(d.getDetails(ids), 15000); if (!Array.isArray(det)) return;
    det.forEach(x => { try { if (!x || !x.itemId || !x.price) return; m[x.itemId] = geld(x.price.value, x.price.currency); m['#'][x.itemId] = {v: Number(x.price.value), c: x.price.currency}; } catch (e) {} }); };
  // Zuerst mit den Produkten des Zusatzes; kennt Google Play sie (noch) nicht, bleiben die vier Grundprodukte.
  const alle = Object.keys(PRODUKTE), gruppen = [alle.concat(Object.values(PLAY_STIMME)), alle, alle.filter(k => k !== 'fall6'), alle.filter(k => k !== 'fall5' && k !== 'fall6'), alle.filter(k => k !== 'fall4' && k !== 'fall5' && k !== 'fall6')];
  let still = false; const frag = async ids => { if (still) return; try { await lies(ids); } catch (e) { if (e && e.message === 'zeitlimit') still = true; } };   // antwortet Google Play gar nicht, nicht weiter warten
  for (const ids of gruppen) await frag(ids);
  for (const k of alle.concat(Object.values(PLAY_STIMME))) await frag([k]);   // was eine Sammelabfrage nicht lieferte, einzeln
  if (Object.keys(m).length < 2) return null;
  playPr = m;
  return m;
}
let playPr = null;   // zuletzt gelesene Preise aus Google Play (für die Knöpfe im Spiel und stimmePreis)
const playSumme = (pr, a, b) => { const x = pr && pr['#'] && pr['#'][a], y = pr && pr['#'] && pr['#'][b]; if (!x || !y || x.c !== y.c || !isFinite(x.v + y.v)) return ''; return new Intl.NumberFormat(document.documentElement.lang || 'de', {style: 'currency', currency: x.c}).format(x.v + y.v); };
let playNoch = false;
async function playPruefen(sku, token, partner){
  const r = await mitFrist(KASSE + '/play/pruefen', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({sku, token, spieler: spieler(), ...(partner ? {partner} : {})})}, 30000);
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok){ const f = new Error(d.grund || 'play'); f.endgueltig = r.status === 402; throw f; }   // 404 (Produkt unbekannt) ist ein Einstellungsfehler, kein Entzug (M01)
  if (d.spaeter && !playNoch){ playNoch = true; setTimeout(() => { playWiederherstellen().catch(() => {}); }, 60000); }   // Prüfung 23.12. (H05): einmal je Seite, sonst beim nächsten Start
  merken(d.faelle || (PRODUKTE[sku] ? PRODUKTE[sku].faelle : []), null, 'play', d.stimme || []);
  paketMerken(d.paket); await gutscheinSichern(d, token);
  return d;
}
async function playKaufen(sku){
  const partner = partnerJetzt();
  const req = new PaymentRequest([{supportedMethods: PLAY, data: {sku}}], {total: {label: 'Total', amount: {currency: 'EUR', value: '0'}}});
  const res = await req.show();
  // M28: complete() genau einmal; ein Fehler beim Schließen des Dialogs zählt nicht als gescheiterter Kauf
  let fehler = null;
  try { await playPruefen(sku, res.details.purchaseToken, partner); } catch (e) { fehler = e; }
  try { await res.complete(fehler ? 'fail' : 'success'); } catch (e) {}
  if (fehler) throw fehler;
}
// Die Kaufliste von Google Play ist die Wahrheit: Erstattete Käufe fehlen dort.
// Fällt ein Play-Kauf dort weg, verliert der Fall nur diese Quelle; ein Kauf desselben Falls auf der Website gilt weiter.
// Das geschieht nur, wenn die Liste vollständig und ohne Netzfehler geprüft wurde. Der Spielstand bleibt.
async function playWiederherstellen(){
  const d = await play(); if (!d) return 0;
  // Nur eine gültige, vollständige Liste zählt als Abgleich (M01). Fehlt die Funktion oder kommt keine Liste, bleibt alles, wie es ist.
  if (typeof d.listPurchases !== 'function') return 0;
  const liste = await frist(d.listPurchases(), 15000);
  if (!Array.isArray(liste)) throw new Error('liste');
  let n = 0, sicher = true, pf = 0; const da = new Set(), daS = new Set();
  for (const p of liste){
    try { const e = await playPruefen(p.itemId, p.purchaseToken); (e.faelle || []).forEach(f => da.add(f)); (e.stimme || []).forEach(f => daS.add(f)); if (e.paket) pf += e.paket.frei; n++; }
    catch (e) { if (!e.endgueltig) sicher = false; }
  }
  if (pf) paketMerken({frei: pf});
  if (sicher){
    const s = lesen(), weg = s.play.filter(f => !da.has(f)), wegS = s.sp.filter(f => !daS.has(f));
    if (weg.length || wegS.length){ s.play = s.play.filter(f => !weg.includes(f)); s.sp = s.sp.filter(f => !wegS.includes(f)); schreiben(vereint(s)); passWeg(); }
  }
  return n;
}
// Beim Start in der App still nachholen: ein bezahlter, aber noch nicht geprüfter Kauf (Netzfehler)
// muss binnen drei Tagen bestätigt sein, sonst erstattet Google ihn.
function playStill(){ const go = () => { playWiederherstellen().catch(() => {}); }; if (document.readyState === 'complete') setTimeout(go, 1500); else addEventListener('load', () => setTimeout(go, 1500)); }

// ---------- Stripe (Browser) ----------
// Vor dem Weg zur Kasse merken, woher der Kauf kam und worum es geht (f = Fälle, s = Fälle mit Live-Stimme).
function wegMerken(f, s){
  try { localStorage.setItem('tf_kauf_ziel', location.pathname + location.search.replace(/([?&])(?:kauf|partner)=[^&]*/g, '$1') + location.hash); localStorage.setItem('tf_kauf_wahl', JSON.stringify({f, s, t: Date.now()})); } catch (e) {}
}
function webKaufen(produkt, lang, mitStimme){
  const p = PRODUKTE[produkt];
  wegMerken(p.faelle, mitStimme ? p.faelle : []);
  const u = new URL(KASSE + '/kauf/' + (mitStimme ? MIT[produkt].web : p.web));
  u.searchParams.set('spieler', spieler()); u.searchParams.set('lang', lang);
  if (p.fall) u.searchParams.set('fall', p.fall);
  location.href = mitPartner(u).toString();
}
// Nachkauf nur der Live-Stimme zu einem schon gekauften Fall (art 'fall') oder für alle drei (art 'alle').
function stimmeKaufen(fall, art, lang){
  wegMerken([], art === 'alle' ? ALLE : [fall]);
  const u = new URL(KASSE + '/kauf/' + (art === 'alle' ? 'stimme_paket' : 'stimme_fall'));
  u.searchParams.set('spieler', spieler()); u.searchParams.set('lang', lang);
  if (art !== 'alle') u.searchParams.set('fall', fall);
  location.href = mitPartner(u).toString();
}
// Offene Zahlungen: Die Sitzungsnummer bleibt im Gerät (tf_kauf_offen), bis die Kasse sie bestätigt hat.
// So geht eine bezahlte Bestellung auch bei Netzabbruch auf dem Rückweg nicht verloren.
// Kann das Gerät nicht speichern (Speicher voll oder gesperrt), hält der Arbeitsspeicher die Nummer für diese Sitzung (offenMem),
// damit die Zahlung trotzdem geprüft wird; die Nummer bleibt dann auch in der Adresse stehen.
let offenMem = [];
const offenGut = x => x && /^cs_(test|live)_[A-Za-z0-9]+$/.test(x.id) && Date.now() - x.t < 14 * 864e5;
function offene(){
  let o = []; try { const j = JSON.parse(localStorage.getItem('tf_kauf_offen') || '[]'); if (Array.isArray(j)) o = j.filter(offenGut); } catch (e) {}
  offenMem.filter(offenGut).forEach(x => { if (!o.some(y => y.id === x.id)) o.push(x); });
  return o;
}
function offenSetzen(o){
  offenMem = o.slice();
  try { if (o.length) localStorage.setItem('tf_kauf_offen', JSON.stringify(o)); else localStorage.removeItem('tf_kauf_offen'); const z = JSON.parse(localStorage.getItem('tf_kauf_offen') || '[]'); return o.every(x => z.some(y => y.id === x.id)); } catch (e) { return false; }
}
// Klärfall: bezahlt, aber die Kasse konnte keinen Fall zuordnen. Bleibt im Gerät, bis die Kasse den Kauf bestätigt.
// Prüfung 27.12. (H6): eine Liste je Bestellnummer (ältere Geräte haben einen einzelnen Eintrag, der wird übernommen).
function klaerListe(){
  let k = ''; try { k = localStorage.getItem('tf_kauf_klaerung') || ''; } catch (e) { return klaerMem.slice(); }
  if (!k) return klaerMem.slice();
  try { const j = JSON.parse(k); if (Array.isArray(j)) return j.filter(x => x && x.id); if (j && j.id) return [j]; } catch (e) {}
  return /^cs_/.test(k) ? [{id: k}] : klaerMem.slice();
}
function klaerung(){ const l = klaerListe(); return l.length ? l[l.length - 1] : null; }   // die jüngste wird angezeigt
let klaerMem = [];
const klaerText = k => T[sprache()][k.teil ? 'klaerS' : 'klaer'].replace('{id}', k.id || '');
function klaerSchreiben(l){ klaerMem = l.slice(-5); try { if (klaerMem.length) localStorage.setItem('tf_kauf_klaerung', JSON.stringify(klaerMem)); else localStorage.removeItem('tf_kauf_klaerung'); } catch (e) {} }
function klaerSetzen(x){ klaerSchreiben(klaerListe().filter(y => y.id !== x.id).concat([x])); }
function klaerWeg(id){ const l = klaerListe(); if (l.some(y => y.id === id)) klaerSchreiben(l.filter(y => y.id !== id)); }
// → 'ok' | 'netz' (später erneut) | 'wartet' (noch nicht bezahlt) | 'klaerung' | 'nein'
// belege: in diesem Fenster bestätigte Bestellnummern (für den Weg in den Fall, wenn das Gerät nicht speichern kann).
let belege = [];
const belegFuer = {};   // Bestellnummer → was sie freischaltet (Prüfung 23.12., M02)
async function sitzungPruefen(id){
  let r, d;
  try { r = await mitFrist(KASSE + '/pruefen?sitzung=' + id, {}, 15000); d = await r.json(); } catch (e) { return 'netz'; }
  const eintrag = offene().find(x => x.id === id) || {id, t: Date.now()}, ohne = () => offene().filter(x => x.id !== id);
  const fa = (d && Array.isArray(d.faelle) && d.faelle) || [], st = (d && Array.isArray(d.stimme) && d.stimme) || [];
  if (d && d.ok && (fa.length || st.length || d.paket || d.geschenk)){
    paketMerken(d.paket); if (d.geschenk){ bezahltG = d.geschenk; gutscheinMerken(d.geschenk); }
    bezahlt = [...new Set(bezahlt.concat(fa))]; bezahltS = [...new Set(bezahltS.concat(st))]; if (!belege.includes(id)) belege.push(id); belegFuer[id] = fa.concat(st);
    merken(fa, d.gutschriften, 'web', st);
    const k = klaerListe().find(y => y.id === id);
    // H02: Fall bezahlt und offen, die Live-Stimme aus derselben Zahlung wird noch geklärt. Das bleibt gemerkt (H09, 23.12.), bis die Kasse es auflöst.
    if (d.klaerung){ if (!(k && k.teil)) hinweis(T[sprache()].klaerS.replace('{id}', id), 20000); klaerSetzen({id, t: (k && k.t) || Date.now(), teil: 1, f: [], s: fa.length ? fa : st}); }
    else klaerWeg(id);
    // Liegt die Freischaltung nicht sicher im Gerät, bleibt der Beleg erhalten: Der nächste Seitenaufruf holt sie damit erneut.
    const z = lesen();
    // spaeter: Die Zahlung ist bestätigt, die Kasse konnte sie aber noch nicht speichern. Der Beleg bleibt und wird beim nächsten Aufruf erneut gezeigt.
    if (!d.spaeter && fa.every(f => z.faelle.includes(f)) && st.every(f => z.stimme.includes(f))) offenSetzen(ohne()); else offenSetzen(ohne().concat([{...eintrag, ok: 1, f: fa, s: st}]));
    return 'ok';
  }
  // Bezahlt, aber ohne zugeordneten Fall (auch: Erfolg mit leerer Liste aus einer älteren Kasse): Klärfall, nie „Freigeschaltet“.
  if (r.status === 409 || (d && d.ok)){ offenSetzen(ohne()); klaerSetzen({id, t: Date.now(), f: eintrag.f || null, s: eintrag.s || null}); return 'klaerung'; }
  if (r.status === 402) return 'wartet';
  // Nur eindeutige Endzustände beenden den Vorgang: ungültig (400), unbekannt (404), abgelaufen oder erstattet (410).
  // Alles andere (408, 429, 5xx, Unerwartetes) ist vorübergehend: Der Beleg bleibt und wird später erneut geprüft (H09).
  if (r.status === 400 || r.status === 404 || r.status === 410){ offenSetzen(ohne()); klaerWeg(id); return 'nein'; }
  return 'netz';
}
let laeuft = null;
const ergebnis = {};   // letztes Ergebnis je Bestellnummer (Prüfung 23.12., H09)
function offenePruefen(){
  if (laeuft) return laeuft;
  laeuft = (async () => { let e = ''; for (const x of offene()){ const r = ergebnis[x.id] = await sitzungPruefen(x.id); if (r === 'ok') e = 'ok'; else if (!e || (r === 'klaerung' && e !== 'ok')) e = r; } return e; })();
  laeuft.then(() => { laeuft = null; }, () => { laeuft = null; });
  return laeuft;
}
// Fenster nach dem Bezahlen geschlossen (23.12.): Stripe meldet den Kauf selbst an die Kasse (Webhook). Das Gerät kennt die Bestellnummer
// dann nicht, weiß aber seit dem Klick auf den Kaufknopf, was gekauft werden sollte (tf_kauf_wahl). Fehlt davon noch etwas, fragt es
// 14 Tage lang unter seiner Gerätekennung nach. Geöffnet wird nur, was gewählt war und was die Kasse als bezahlt nennt.
let nachT = 0, nachLauf = null;
function wahlFehlt(){
  if (STORE) return null;
  let w = null; try { w = JSON.parse(localStorage.getItem('tf_kauf_wahl') || 'null'); } catch (e) {}
  const alter = w ? Date.now() - w.t : NaN;
  if (!(alter >= 0 && alter < 14 * 864e5)) return null;
  const f = (Array.isArray(w.f) ? w.f : []).filter(x => !hat(x)), s = (Array.isArray(w.s) ? w.s : []).filter(x => !hatStimme(x));
  return f.length || s.length ? {f, s, alter} : null;
}
function nachsehen(sofort){
  const w = wahlFehlt(); if (!w) return Promise.resolve(false);
  if (nachLauf) return nachLauf;
  // In der ersten Stunde höchstens alle fünf Sekunden, danach einmal je Stunde (beim Öffnen des Kaufblatts immer).
  if (!sofort){
    let t = nachT; try { t = Math.max(t, parseInt(localStorage.getItem('tf_kauf_nach') || '0', 10) || 0); } catch (e) {}
    const her = Date.now() - t; if (her >= 0 && her < (w.alter < 3600e3 ? 5e3 : 3600e3)) return Promise.resolve(false);
  }
  nachT = Date.now(); try { localStorage.setItem('tf_kauf_nach', String(nachT)); } catch (e) {}
  nachLauf = (async () => {
    try {
      const r = await mitFrist(KASSE + '/rechte?spieler=' + spieler(), {}, 8000), d = await r.json();
      if (!r.ok || !d || !d.ok) return false;
      const f = w.f.filter(x => Array.isArray(d.faelle) && d.faelle.includes(x)), s = w.s.filter(x => Array.isArray(d.stimme) && d.stimme.includes(x));
      if (!f.length && !s.length) return false;
      merken(f, 0, 'web', s);
      if (!ungespeichert) hinweis(T[sprache()].ok, 9000);
      return true;
    } catch (e) { return false; }
  })();
  nachLauf.then(() => { nachLauf = null; });
  return nachLauf;
}
// Beim Öffnen der Seite, bei der Rückkehr in den Tab und kurz danach noch einige Male (Stripe und die Ablage brauchen manchmal etwas).
function nachsehenStarten(){
  nachsehen();
  [6e3, 20e3, 75e3, 180e3].forEach(ms => setTimeout(() => { const w = wahlFehlt(); if (w && w.alter < 3600e3 && !document.hidden) nachsehen(); }, ms));
}
// Nach dem Kauf: eine klare Bestätigung auf der Rückkehrseite /kauf/, mit Knopf direkt in den freigeschalteten Fall.
let bezahlt = [], bezahltS = [];
const NAMEN = {
  fall1: {de: 'Der Bräutigam von Silberberg', en: 'The Bridegroom of Silberberg', fr: 'Le Fiancé de Silberberg', it: "Lo sposo di Silberberg", es: 'El novio de Silberberg'},
  fall2: {de: 'Die Sängerin von Islington', en: 'The Singer of Islington', fr: "La Chanteuse d’Islington", it: "La cantante di Islington", es: 'La cantante de Islington'},
  fall3: {de: 'Das Lösegeld von Kenwood', en: 'The Kenwood Ransom', fr: 'La Rançon de Kenwood', it: "Il riscatto di Kenwood", es: 'El rescate de Kenwood'},
  fall4: {de: 'Die Vermissten von Montmartre', en: 'The Missing of Montmartre', fr: 'Les Disparues de Montmartre', it: 'Le scomparse di Montmartre', es: 'Las desaparecidas de Montmartre'},
  fall5: {de: 'Das Schweigen von Bologna', en: 'The Silence of Bologna', fr: 'Le Silence de Bologne', it: 'Il silenzio di Bologna', es: 'El silencio de Bolonia'},
  fall6: {de: 'Das Extrablatt von Manhattan', en: 'The Manhattan Extra', fr: 'L’Édition spéciale de Manhattan', it: 'L’edizione straordinaria di Manhattan', es: 'La edición extra de Manhattan'},
};
const B = {
  de: {eins: '„{n}“ ist jetzt vollständig freigeschaltet.', alle: 'Fall 1 bis 3 sind jetzt vollständig freigeschaltet.', mehr: 'Deine Fälle sind jetzt vollständig freigeschaltet.',
    zEins: 'Freies Verhör mit Live-Stimme ist jetzt freigeschaltet für „{n}“.', zAlle: 'Freies Verhör mit Live-Stimme ist jetzt für Fall 1 bis 3 freigeschaltet.', zMehr: 'Freies Verhör mit Live-Stimme ist jetzt freigeschaltet.', zDazu: 'Dazu: Freies Verhör mit Live-Stimme.', zLos: 'Zurück in den Fall',
    dank: 'Danke für deinen Kauf. Die Zahlung ist bestätigt, die Freischaltung liegt auf diesem Gerät.', mehrG: 'Auf einem weiteren Gerät spielen? Wähle dort „Schon gekauft? Hier freischalten“ und gib die E-Mail-Adresse vom Kauf ein. Du bekommst einen Code per E-Mail. Ein Kauf gilt auf bis zu 3 Geräten.', los: 'Jetzt ermitteln', losN: 'Fall {z} öffnen: {n}', heim: 'Zur Startseite', dankFl: 'Danke für deinen Kauf.'},
  it: {"eins": "«{n}» adesso è sbloccato per intero.", "alle": "I casi 1, 2 e 3 adesso sono sbloccati per intero.", "mehr": "I tuoi casi adesso sono sbloccati per intero.", "zEins": "L’interrogatorio libero con voce dal vivo adesso è sbloccato per «{n}».", "zAlle": "L’interrogatorio libero con voce dal vivo adesso è sbloccato per i casi 1, 2 e 3.", "zMehr": "L’interrogatorio libero con voce dal vivo adesso è sbloccato.", "zDazu": "Incluso: Interrogatorio libero con voce dal vivo.", "zLos": "Torna al caso", "dank": "Grazie per il tuo acquisto. Il pagamento è confermato e lo sblocco è salvato su questo dispositivo.", "mehrG": "Vuoi giocare su un altro dispositivo? Lì scegli «Hai già acquistato? Sblocca qui» e inserisci l’indirizzo e-mail dell’acquisto. Riceverai un codice per e-mail. Un acquisto vale su un massimo di 3 dispositivi.", "los": "Inizia l’indagine", "losN": "Apri il caso {z}: {n}", "heim": "Pagina iniziale", "dankFl": "Grazie per il tuo acquisto."},
  fr: {eins: "Tu as maintenant accès à toute l’affaire « {n} ».", alle: "Les affaires 1 à 3 sont maintenant entièrement débloquées.", mehr: "Tes affaires sont maintenant entièrement débloquées.", zEins: "L’interrogatoire libre avec voix en direct est maintenant débloqué pour « {n} ».", zAlle: "L’interrogatoire libre avec voix en direct est maintenant débloqué pour les affaires 1 à 3.", zMehr: "L’interrogatoire libre avec voix en direct est maintenant débloqué.", zDazu: "Inclus : Interrogatoire libre avec voix en direct.", zLos: "Retour à l’affaire", dank: "Merci pour ton achat. Le paiement est confirmé et l’accès est enregistré sur cet appareil.", mehrG: "Tu veux jouer sur un autre appareil ? Choisis-y « Déjà acheté ? Débloquer ici » et saisis l’adresse e-mail de l’achat. Tu recevras un code par e-mail. Un achat est valable sur 3 appareils au maximum.", los: "Commencer l’enquête", losN: "Ouvrir l’affaire {z} : {n}", heim: "Page d’accueil", dankFl: "Merci pour ton achat."},
  es: {"eins": "“{n}” ya está completamente desbloqueado.", "alle": "Los casos 1 a 3 ya están completamente desbloqueados.", "mehr": "Tus casos ya están completamente desbloqueados.", "zEins": "El interrogatorio libre con voz en directo ya está desbloqueado para “{n}”.", "zAlle": "El interrogatorio libre con voz en directo ya está desbloqueado para los casos 1 a 3.", "zMehr": "El interrogatorio libre con voz en directo ya está desbloqueado.", "zDazu": "Incluye: interrogatorio libre con voz en directo.", "zLos": "Volver al caso", "dank": "Gracias por tu compra. El pago está confirmado y el acceso ha quedado guardado en este dispositivo.", "mehrG": "¿Quieres jugar en otro dispositivo? Elige allí “¿Ya lo compraste? Desbloquéalo aquí” y escribe el correo electrónico de la compra. Recibirás un código por correo. Una compra es válida en un máximo de 3 dispositivos.", "los": "Empezar a investigar", "losN": "Abrir el caso {z}: {n}", "heim": "Ir a la página de inicio", "dankFl": "Gracias por tu compra."},
  en: {eins: '“{n}” is now fully unlocked.', alle: 'Cases 1 to 3 are now fully unlocked.', mehr: 'Your cases are now fully unlocked.',
    zEins: 'Open Interrogation with Live Voice is now unlocked for “{n}”.', zAlle: 'Open Interrogation with Live Voice is now unlocked for Cases 1 to 3.', zMehr: 'Open Interrogation with Live Voice is now unlocked.', zDazu: 'Included: Open Interrogation with Live Voice.', zLos: 'Back to the case',
    dank: 'Thank you for your purchase. The payment is confirmed and the unlock is stored on this device.', mehrG: 'Playing on another device? Choose “Already bought? Unlock here” there and enter the email used for the purchase. You will get a code by email. One purchase works on up to 3 devices.', los: 'Start investigating', losN: 'Open case {z}: {n}', heim: 'Home', dankFl: 'Thank you for your purchase.'},
};
const fallVon = pfad => { const z = /^\/fall([23456])\//.exec(pfad); return z ? 'fall' + z[1] : /^\/spiel\.html/.test(pfad) ? 'fall1' : ''; };
const istKaufseite = () => /^\/kauf\/?$/.test(location.pathname);
let wahlGezeigt = false;   // die Auswahl nach einem Paketkauf öffnet sich einmal von selbst
function zumZiel(){
  let ziel = ''; try { ziel = localStorage.getItem('tf_kauf_ziel') || ''; localStorage.removeItem('tf_kauf_ziel'); localStorage.removeItem('tf_kauf_wahl'); } catch (e) {}
  if (!istKaufseite()) return false;
  if (!/^\/[^/]/.test(ziel)) ziel = '';
  // Gutschein gekauft: Code zeigen und zum Gestalten führen.
  if (bezahltG && !bezahlt.length){
    const main = document.querySelector('main'), sp = sprache(), P = TP[sp]; if (!main) return false;
    main.innerHTML = `<p class="brand"><span>Truth</span> <b>Files</b></p><p class="kfok" aria-hidden="true">✓</p><h1>${esc(P.fertT)}</h1><p>${esc(fuell(P.fertX, {n: bezahltG.n}))}</p>${codeKasten(bezahltG.code)}<p><a class="kfb" href="${esc(gutUrl(bezahltG, sp))}">${esc(P.gest)}</a></p><p><button type="button" class="kfb zwei" data-ko>${esc(P.kop)}</button></p><p class="kfg">${esc(P.fertMail)}</p><p><a class="kfh" href="/${sp}/">${esc(B[sp].heim)}</a></p>`;
    main.setAttribute('role', 'status'); ganz(main); kopierer(main.querySelector('[data-ko]'), bezahltG.code, P); return true;
  }
  const pf = paketStandMem || 0;   // frisch gekauftes Paket: noch frei
  // nurS: Es wurde nur die Live-Stimme gekauft (Nachkauf zu einem schon gekauften Fall).
  const nurS = !bezahlt.length && bezahltS.length > 0;
  const sp = sprache(), L = B[sp], fs = (nurS ? bezahltS : bezahlt.length ? bezahlt : pf ? [] : alle()).slice().sort();
  const main = document.querySelector('main'); if (!main || (!fs.length && !pf)) return false;
  // Kann das Gerät nicht speichern, lebt die Freischaltung nur in diesem Fenster. Dann sagt die Seite das offen
  // und gibt den Beleg im Link mit: Die nächste Seite lässt ihn von der Kasse bestätigen und öffnet den Fall.
  const zl = lesen(), fl = nurS ? fs.some(f => !zl.stimme.includes(f)) : (fs.some(f => !zl.faelle.includes(f)) || bezahltS.some(f => !zl.stimme.includes(f)));
  const mit = (u, f) => { if (!fl || !belege.length) return u; const bl = belege.filter(x => f && belegFuer[x].includes(f)).pop() || belege[belege.length - 1]; const h = u.indexOf('#'), kopf = h < 0 ? u : u.slice(0, h); return kopf + (kopf.indexOf('?') < 0 ? '?' : '&') + 'kauf=' + bl + (h < 0 ? '' : u.slice(h)); };
  // Kauf von der Startseite aus: zurück zur Startseite, dort wird „Freigeschaltet“ sichtbar auf die Fallkarte gestempelt (lp/frei.js).
  if (!fl && !nurS && !pf && /^\/(de|en|fr|it|es)\/$/.test(ziel.split(/[?#]/)[0]) && !klaerung()){ try { sessionStorage.setItem('tf_stempel', JSON.stringify(fs)); sessionStorage.setItem('tf_stempel_text', (bezahltS.length ? L.zDazu + ' ' : '') + L.mehrG); setTimeout(() => location.replace(ziel.split('#')[0]), 500); return true; } catch (e) {} }
  // Kauf aus einem Gruppenraum: zuerst zurück in genau diesen Raum (die Freischaltung gilt dort für den ganzen Tisch).
  const gruppe = /^\/g\//.test(ziel);
  const zf = fallVon(ziel), app = STORE && fl ? '&quelle=twa' : /[?&]quelle=(app|twa)\b/.test(ziel) ? '&quelle=app' : '';
  const adr = f => f === zf ? ziel : (f === 'fall1' ? '/spiel.html' : '/' + f + '/') + '?lang=' + sp + app;
  const reihe = zf && fs.includes(zf) ? [zf].concat(fs.filter(f => f !== zf)) : fs;
  const titel = !fs.length ? TP[sp].paketDa : nurS ? (fs.length === 1 ? L.zEins.replace('{n}', NAMEN[fs[0]][sp]) : fs.length === 3 && ALLE.every(f => fs.includes(f)) ? L.zAlle : L.zMehr)
    : fs.length === 1 ? L.eins.replace('{n}', NAMEN[fs[0]][sp]) : fs.length === 3 && ALLE.every(f => fs.includes(f)) ? L.alle : L.mehr;
  main.innerHTML = `<p class="brand"><span>Truth</span> <b>Files</b></p><p class="kfok" aria-hidden="true">✓</p><h1>${esc(titel)}</h1><p>${esc(fl ? L.dankFl : L.dank)}</p>`
    + (!nurS && bezahltS.length ? `<p>${esc(L.zDazu)}</p>` : '')
    + (fl ? `<p class="kfw" role="alert">${esc(T[sp].vollS)}</p>` : '')
    + (klaerung() && klaerung().id ? `<p class="kfw" role="alert">${esc(klaerText(klaerung()))}</p>` : '')
    + (gruppe ? `<p><a class="kfb" href="${esc(mit(ziel))}">${esc(T[sp].gruppe)}</a></p>` : '')
    + (pf ? `<p><button type="button" class="kfb" data-mehr>${esc(fuell(TP[sp].mehr, {n: pf}))}</button></p>` : '')
    + reihe.map((f, i) => `<p><a class="kfb${i || gruppe || pf ? ' zwei' : ''}" href="${esc(mit(adr(f), f))}">${esc(reihe.length === 1 && !gruppe ? (nurS ? L.zLos : L.los) : L.losN.replace('{z}', f.replace('fall', '')).replace('{n}', NAMEN[f][sp]))}</a></p>`).join('')
    + (fl ? '' : `<p class="kfg">${esc(L.mehrG)}</p>`) + `<p><a class="kfh" href="${esc(zf || gruppe || !ziel ? '/' + sp + '/' : ziel)}">${esc(L.heim)}</a></p>`;
  main.setAttribute('role', 'status'); ganz(main);
  const mehr = dank => wahlBlatt({frei: pf, lang: sp, dank, onFrei: neu => { bezahlt = [...new Set(bezahlt.concat(neu))]; try { localStorage.setItem('tf_kauf_ziel', ziel); } catch (e) {} zumZiel(); }});
  if (pf){
    main.querySelector('[data-mehr]').addEventListener('click', () => mehr());
    if (!wahlGezeigt && Object.keys(FUER).some(f => !hat(f))){ wahlGezeigt = true; mehr(TP[sp].gekauft); }
  }
  return true;
}
// Auf der Rückkehrseite bleibt jeder Zustand ohne Erfolg dauerhaft stehen (kein Hinweis, der nach Sekunden verschwindet):
// Klärfall mit Kaufnummer, oder „noch nicht bestätigt“ mit Knopf zum erneuten Prüfen.
function standSeite(art, id){
  if (!istKaufseite()) return false;
  if (art === 'leer'){ const g = gutscheine().pop(); if (g && Date.now() - g.t < 24 * 3600e3){ bezahltG = g; if (zumZiel()) return true; } }
  const main = document.querySelector('main'); if (!main) return false;
  const sp = sprache(), L = T[sp];
  const kopf = {klaerung: L.klaerT, wartet: L.wartT, netz: L.netzT, nein: L.neinT, leer: L.leerT}[art];
  const kt = art === 'klaerung' && klaerung();
  const text = ({klaerung: kt && kt.teil && kt.id === id ? L.klaerS : L.klaer, wartet: L.wartX, netz: L.netzX, nein: L.neinX, leer: L.leerX}[art]).replace('{id}', id || '');
  const pruefbar = art === 'klaerung' || art === 'wartet' || art === 'netz';
  main.innerHTML = `<p class="brand"><span>Truth</span> <b>Files</b></p><h1>${esc(kopf)}</h1><p class="kfw" role="alert">${esc(text)}</p>`
    + (pruefbar ? `<p><button type="button" class="kfb" data-nochmal>${esc(L.klaerK)}</button></p>` : '')
    + (art === 'leer' ? '' : `<p><a class="kfb zwei" href="mailto:post@truthfiles.app?subject=${encodeURIComponent((sp === 'en' ? 'Purchase ' : sp === 'fr' ? 'Achat ' : sp === 'it' ? 'Acquisto ' : sp === 'es' ? 'Compra ' : 'Kauf ') + (id || ''))}">${esc(L.klaerM)}</a></p>`)
    + `<p><a class="kfh" href="/${sp}/">${esc(B[sp].heim)}</a></p>`;
  ganz(main);
  if (pruefbar) main.querySelector('[data-nochmal]').addEventListener('click', async ev => {
    ev.target.disabled = true; ev.target.textContent = L.warte;
    let e = '';
    if (art === 'klaerung' && id && !offene().some(x => x.id === id)) e = ergebnis[id] = await sitzungPruefen(id); else e = await offenePruefen();
    if ((bezahlt.length || bezahltS.length) && !(ergebnis[id] && ergebnis[id] !== 'ok') && zumZiel()) return;
    const k = klaerung(); const o = offene().find(x => !x.ok);
    if (k) standSeite('klaerung', k.id); else if (o) standSeite(e === 'netz' ? 'netz' : 'wartet', o.id); else standSeite('nein', id);
  });
  return true;
}
async function webRueckkehr(){
  const m = location.search.match(/[?&]kauf=(cs_(?:test|live)_[A-Za-z0-9]+)/);
  if (m){
    const o = offene();
    if (!o.some(x => x.id === m[1])){
      // Was gekauft werden sollte, steht seit dem Klick auf den Kaufknopf im Gerät: So sperrt eine wartende Zahlung nur ihren eigenen Fall.
      let f = null, sw = null; try { const wl = JSON.parse(localStorage.getItem('tf_kauf_wahl') || 'null'); if (wl && Array.isArray(wl.f) && Date.now() - wl.t < 2 * 3600e3){ f = wl.f; sw = Array.isArray(wl.s) ? wl.s : null; } } catch (e) {}
      o.push({id: m[1], t: Date.now(), f, s: sw});
    }
    // Die Nummer darf aus der sichtbaren Adresse nur verschwinden, wenn sie sicher im Gerät liegt.
    if (offenSetzen(o)) try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])kauf=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  }
  if (!offene().length){ const k = klaerung(); if (k && istKaufseite()) standSeite('klaerung', k.id); else if (!m) standSeite('leer'); return; }
  const L = T[sprache()], neuDabei = !!m || offene().some(x => !x.ok);   // still nachgeholte Belege (Gerät konnte nicht speichern) melden sich nicht erneut
  let e = '';
  for (let versuch = 0; versuch < 6; versuch++){
    e = await offenePruefen();
    // Kommt jemand gerade von einer Zahlung zurück, zählt deren Ergebnis, nicht das eines älteren Belegs (H09).
    if (m && ergebnis[m[1]]) e = ergebnis[m[1]];
    if (e === 'ok'){ const k = klaerung(); if (!zumZiel()){ if (k && k.id) hinweis(klaerText(k), 20000); else if (!ungespeichert && neuDabei) hinweis(L.ok); } return; }
    if (e === 'klaerung'){ const k = klaerung() || {}; if (!standSeite('klaerung', k.id)) hinweis(klaerText(k), 20000); return; }
    if (e === 'nein' || e === ''){ if (m){ if (!standSeite('nein', m[1])) hinweis(L.fehler); } else standSeite('leer'); return; }
    if (m && versuch === 0) hinweis(e === 'wartet' ? L.offen : L.netz, 7000);
    await new Promise(r => setTimeout(r, 4000 + versuch * 3000));
  }
  // Nach sechs Versuchen ohne Ergebnis: ein klarer, bleibender Zustand statt einer Überschrift, die weiter „wird geprüft“ verspricht.
  const o = offene().find(x => !x.ok && m && x.id === m[1]) || offene().find(x => !x.ok); if (o) standSeite(e === 'netz' ? 'netz' : 'wartet', o.id);
}
// Weitere Geräte: Schritt 1 schickt einen Code an die Kaufadresse, Schritt 2 löst ihn ein (höchstens drei Geräte je Käufer).
async function webWiederherstellen(email){
  const r = await mitFrist(KASSE + '/wiederherstellen', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email, lang: sprache()})}, 30000);
  const d = await r.json().catch(() => ({}));
  if (d.ok && d.code_gesendet) return {gesendet: true};
  if (d.ok){ merken(d.faelle || [], d.gutschriften, 'wieder', d.stimme || []); return {faelle: d.faelle || []}; }   // ältere Kasse ohne Code
  if (d.grund === 'keine_kaeufe') return {faelle: []};
  throw new Error(d.grund || 'fehler');
}
async function webCode(email, code, frei){
  const r = await mitFrist(KASSE + '/wiederherstellen/code', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({email, code, spieler: spieler(), frei})}, 30000);
  const d = await r.json().catch(() => ({}));
  if (d.ok){ try { localStorage.setItem('tf_geraet_t', String(Date.now())); } catch (e) {} passWeg(); merken(d.faelle || [], d.gutschriften, 'wieder', d.stimme || []); paketMerken(d.paket); (d.geschenke || []).forEach(gutscheinMerken); return {faelle: d.faelle || [], stimme: d.stimme || [], paket: d.paket, geschenke: d.geschenke || []}; }
  if (d.grund === 'geraete_voll') return {voll: d.geraete || []};
  throw new Error(d.grund || 'fehler');
}
// Einmal am Tag fragen, ob dieses Gerät freigegeben wurde (weil der Kauf auf ein viertes Gerät geholt wurde).
// Käufe aus Google Play bleiben unberührt: die hängen am Google-Konto. Die Kasse nennt die Fälle des übertragenen Kaufs;
// andere Website-Käufe auf diesem Gerät (zweite Kaufadresse) bleiben.
// M06: jede Anfrage an Kasse und Server mit Zeitgrenze, damit nichts ewig „lädt“
function mitFrist(url, opt, ms){
  if (typeof AbortController === 'undefined') return fetch(url, opt);
  const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), ms || 15000);
  return fetch(url, {...(opt || {}), signal: ab.signal}).catch(e => { clearTimeout(uhr); throw e; });   // läuft weiter bis zum Lesen des Inhalts; danach schadet der Abbruch nicht
}
async function geraetPruefen(sofort){
  const s0 = lesen();
  if (!s0.web.length && !s0.sw.length) return;
  let t = 0; try { t = parseInt(localStorage.getItem('tf_geraet_t') || '0', 10); } catch (e) {}
  if (!sofort && Date.now() - t < 20 * 3600 * 1000) return;
  try {
    const r = await mitFrist(KASSE + '/geraet?spieler=' + spieler(), {}, 15000), d = await r.json();
    if (!r.ok || !d || typeof d !== 'object') return;   // H03: Störung der Kasse ist keine Antwort; später erneut fragen
    const s = lesen();   // H03: frisch lesen, ein Kauf während der Anfrage darf nicht überschrieben werden
    // Prüfung 27.12. (H2): Gerät freigegeben UND ein Kauf erstattet können in derselben Antwort stehen. Beides gilt.
    let wegF = [], wegS = [];
    if (d.gesperrt){ const nur = Array.isArray(d.faelle) ? d.faelle : null, nurS = Array.isArray(d.stimme) ? d.stimme : null;
      wegF = nur ? s.web.filter(f => nur.includes(f)) : s.web.slice(); wegS = nurS ? s.sw.filter(f => nurS.includes(f)) : nur ? [] : s.sw.slice(); }
    // Erstattet (Kasse 19e meldet weg:{faelle, stimme}): nur die Quelle Website fällt weg, ein Play-Kauf desselben Falls gilt weiter (H03).
    if (d.weg && (Array.isArray(d.weg.faelle) || Array.isArray(d.weg.stimme))){
      const wf = Array.isArray(d.weg.faelle) ? d.weg.faelle : [], ws = Array.isArray(d.weg.stimme) ? d.weg.stimme : [];
      wegF = [...new Set(wegF.concat(s.web.filter(f => wf.includes(f))))]; wegS = [...new Set(wegS.concat(s.sw.filter(f => ws.includes(f))))];
    }
    if (wegF.length || wegS.length){
      s.web = s.web.filter(f => !wegF.includes(f)); s.sw = s.sw.filter(f => !wegS.includes(f)); vereint(s);
      // H3: auch was diese Sitzung nur im Arbeitsspeicher hält, sofern keine andere Quelle den Fall deckt
      wegF.forEach(f => { if (!s.faelle.includes(f)) fluechtig.delete(f); }); wegS.forEach(f => { if (!s.stimme.includes(f)) fluechtigS.delete(f); });
      let gut = schreiben(s); if (gut){ const z = lesen(); gut = !wegF.some(f => z.web.includes(f)) && !wegS.some(f => z.sw.includes(f)); }
      passWeg(); if (d.gesperrt) hinweis(T[sprache()].gesperrt, 12000); hoerer.forEach(fn => { try { fn([]); } catch (e) {} });
      if (ladeL('tf_paket', null)) paketFrei().catch(() => {});   // ein erstattetes Paket zeigt sonst weiter „Noch n frei“
      if (!gut) return;   // H3: nicht sicher gespeichert, also beim nächsten Start erneut fragen statt 20 Stunden zu warten
    }
    try { localStorage.setItem('tf_geraet_t', String(Date.now())); } catch (e) {}
  } catch (e) {}
}
// Freischaltcode (z. B. für die Prüfung durch Google Play): die Kasse prüft ihn, hier steht keiner.
async function codeEinloesen(code){
  const r = await mitFrist(KASSE + '/pruefer', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({code, spieler: spieler()})}, 20000);
  const d = await r.json().catch(() => ({}));
  if (d.ok){ passWeg(); merken(d.faelle || [], 0, 'wieder', d.stimme || []); return d.faelle || []; }
  if (r.status === 404 || r.status === 400) return [];
  throw new Error(d.grund || 'fehler');
}
async function codeAusAdresse(){
  const m = location.search.match(/[?&]pruefer=([A-Za-z0-9\-]{8,40})/);
  if (!m) return;
  try { history.replaceState(null, '', location.pathname + location.search.replace(/([?&])pruefer=[^&]*&?/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) {}
  const L = T[sprache()];
  if (/^TF-?/i.test(m[1]) && tfCode(m[1])) return gutscheinBlatt({code: m[1], onFrei: da => offenBlatt(da, sprache(), SEITE ? () => {} : null)});
  try { const da = await codeEinloesen(m[1]); hinweis(da.length ? L.ok : L.codeNein, 6000); if (da.length) offenBlatt(da, sprache(), () => {}); } catch (e) { hinweis(L.fehler); }
}

// ---------- Zusatz „Freies Verhör mit Live-Stimme“: Schalter der Kasse und Verhörpass ----------
// Die Kasse meldet auf GET /, ob der Zusatz gerade verkauft wird. Gemerkt für zehn Minuten; ohne Antwort gilt „nein“.
let zusatzStand = null, zusatzT = 0, angebotStand = null;   // angebotStand: welche Pakete und Gutscheine die Kasse verkauft
const angebotAus = d => { const z = (x, l) => (Array.isArray(x) ? l.filter(n => x.includes(n)) : []); return {wahl: z(d && d.wahl, [3, 5, 6]), geschenk: z(d && d.geschenk, [3, 5]), partner: !!(d && d.partner === true)}; };
async function zusatzAn(){
  if (zusatzStand !== null && Date.now() - zusatzT < 10 * 60e3) return zusatzStand;   // N03: auch auf offener Seite nach zehn Minuten neu fragen
  zusatzStand = null;
  try { const c = JSON.parse(sessionStorage.getItem('tf_zusatz') || 'null'); if (c && Date.now() - c.t < 10 * 60e3){ zusatzStand = !!c.an; angebotStand = angebotAus(c.p); partnerOffen = angebotStand.partner; zusatzT = c.t; return zusatzStand; } } catch (e) {}
  try {
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 2500);
    const d = await (await fetch(KASSE + '/', {signal: ab.signal})).json(); clearTimeout(uhr);
    zusatzStand = !!(d && d.stimme === true); angebotStand = angebotAus(d); partnerOffen = angebotStand.partner; zusatzT = Date.now();
    try { sessionStorage.setItem('tf_zusatz', JSON.stringify({an: zusatzStand, p: angebotStand, t: Date.now()})); } catch (e) {}
    return zusatzStand;
  } catch (e) { return false; }   // nicht gemerkt: der nächste Aufruf fragt erneut
}
// Wird der Zusatz hier verkauft? In der Store-App nur, wenn Google Play die Produkte dafür liefert.
const zusatzHier = (an, pr, fall) => !!an && (!STORE || !!(pr && pr[PLAY_STIMME[fall]]));
function stimmePreis(fall, lang){
  if (zusatzStand !== true) return '';
  if (STORE) return (playPr && playPr[PLAY_STIMME[fall]]) || '';
  return sprache(lang) === 'en' ? ZUSATZ.fall.preisEn : ZUSATZ.fall.preis;
}
// Verhörpass: Der Verhör-Server fragt die Kasse, was dieses Gerät gekauft hat, und stellt einen Pass aus (dort drei Tage gültig).
// Hier zwei Tage gemerkt; nach jedem Kauf, jeder Wiederherstellung und jeder Freigabe wird er verworfen.
let passMem = null, passLauf = null;
// M05: Stand des Servers zur Live-Stimme übernehmen. Was er nicht mehr kennt (Erstattung anderswo), fällt aus sa wieder weg.
function abgleichStimme(liste){
  const s = lesen(), alt = s.stimme.slice(), neu = liste.filter(f => typeof f === 'string');
  if (neu.length === s.sa.length && neu.every(f => s.sa.includes(f))) return;
  s.sa = neu; vereint(s); if (!schreiben(s)) return;
  const dazu = s.stimme.filter(f => !alt.includes(f));
  if (dazu.length) hoererS.forEach(fn => { try { fn(dazu); } catch (e) {} });
}
function passWeg(){ passMem = null; try { localStorage.removeItem('tf_vpass'); } catch (e) {} }
// → {p:{pass, faelle, stimme}} | {grund:'beleg'} (die Kasse kennt für dieses Gerät keinen Kauf) | {grund:'netz'}
function passHolen(neu){
  const g = spieler(), frisch = c => c && c.p && c.g === g && Date.now() - c.t < 8 * 3600e3;   // H07: Server-Pass gilt 12 Stunden, hier höchstens 8
  if (!neu){
    if (!frisch(passMem)){ passMem = null; try { const c = JSON.parse(localStorage.getItem('tf_vpass') || 'null'); if (frisch(c)) passMem = c; } catch (e) {} }
    if (passMem) return Promise.resolve({p: passMem.p});
  }
  if (passLauf) return passLauf;
  passLauf = (async () => {
    try {
      const r = await mitFrist(VERHOER + '/verhoer/pass', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({art: 'geraet', spieler: g})});
      const d = await r.json();
      if (d && typeof d.pass === 'string' && d.pass){
        const p = {pass: d.pass, faelle: Array.isArray(d.faelle) ? d.faelle : [], stimme: Array.isArray(d.stimme) ? d.stimme : []};
        // Der Zusatz kann auf einem anderen Gerät gekauft worden sein: was der Server kennt, gilt auch hier (nur ergänzen, nie wegnehmen).
        abgleichStimme(p.stimme);
        passMem = {p, t: Date.now(), g}; try { localStorage.setItem('tf_vpass', JSON.stringify(passMem)); } catch (e) {}
        return {p};
      }
      if (d && d.sperre === 'beleg'){ passWeg(); return {grund: 'beleg'}; }
      return {grund: 'netz'};
    } catch (e) { return {grund: 'netz'}; }
  })();
  passLauf.then(() => { passLauf = null; }, () => { passLauf = null; });
  return passLauf;
}
const verhoerPass = neu => passHolen(!!neu).then(e => e.p || null, () => null);

// ---------- Oberfläche ----------
let css = false;
function stil(){
  if (css) return; css = true;
  const s = document.createElement('style');
  s.textContent = `.tfk{position:fixed;top:0;right:0;bottom:0;left:0;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,4,3,.72);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);font-family:Inter,system-ui,sans-serif;color:#efe6d4;animation:tfkIn .3s both}
.tfk *{box-sizing:border-box}
.tfk .tfkb{width:min(520px,100%);max-height:100%;overflow:auto;background:#14100d;border-top:3px solid #b01f1f;border-radius:16px 16px 0 0;padding:24px 22px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -20px 60px rgba(0,0,0,.6)}
@media(min-width:700px){.tfk{align-items:center}.tfk .tfkb{border-radius:14px;border:1px solid rgba(201,162,92,.35);border-top:3px solid #b01f1f}}
.tfk h2{font:900 clamp(24px,6vw,30px)/1.15 "Playfair Display",Georgia,serif;margin:0 0 10px;overflow-wrap:break-word;hyphens:none}
.tfk .tfkt{color:#d9ccb6;line-height:1.55;margin:0 0 18px;font-size:16px;overflow-wrap:break-word;hyphens:none}
.tfk button{font:inherit;cursor:pointer}
.tfk .tfkk{display:flex;width:100%;align-items:center;justify-content:space-between;gap:12px;border:0;border-radius:10px;padding:15px 18px;margin:0 0 10px;text-align:left;background:#b01f1f;color:#fff;font-weight:700;font-size:16px}
.tfk .tfkk small{display:block;font-weight:400;font-size:12.5px;opacity:.85;margin-top:3px}
.tfk .tfkk b{white-space:nowrap;font-size:17px;flex:0 0 auto}
.tfk .tfkk .tfkpr{flex:0 0 auto;text-align:right;font-style:normal}
.tfk .tfkk .tfkpr em{display:block;font-style:normal;font-weight:400;font-size:12.5px;opacity:.85;margin-top:2px;white-space:nowrap}
.tfk .tfkk span{flex:1 1 auto;min-width:0}
.tfk .tfkk .tfkr{font:800 12.5px Inter,system-ui,sans-serif;font-style:normal;background:#efe6d4;color:#8f1414;border-radius:20px;padding:3px 9px;margin-left:6px;white-space:nowrap;vertical-align:1px;display:inline-block}
.tfk .tfkk small .tfkr{margin:0 4px 0 0;opacity:1}
.tfk .tfkk.zwei{background:transparent;border:1px solid rgba(201,162,92,.65);color:#efe6d4}
.tfk .tfkk.zwei .tfkr{background:#b01f1f;color:#fff}
.tfk .tfkk[disabled]{opacity:.5;cursor:default}
.tfk .tfkf{font-size:12.5px;color:#a99b86;line-height:1.5;margin:6px 0 14px}
.tfk .tfkz{display:flex;gap:12px;align-items:flex-start;border:1px solid rgba(201,162,92,.45);border-radius:10px;padding:12px 14px;margin:0 0 12px;cursor:pointer;line-height:1.4;overflow-wrap:break-word;hyphens:none}
.tfk .tfkz.vor{border-color:#c9a25c;background:rgba(201,162,92,.1)}
.tfk .tfkz input{flex:0 0 auto;width:22px;height:22px;margin:1px 0 0;accent-color:#b01f1f}
.tfk .tfkz span{flex:1 1 auto;min-width:0}
.tfk .tfkz b{display:block;font-size:15.5px;font-weight:700}
.tfk .tfkz small{display:block;font-size:12.5px;color:#a99b86;margin-top:3px}
.tfk .tfkzm,.tfk .tfkk small.tfkzm{display:none}
.tfk .mitz .tfkzm,.tfk .mitz .tfkk small.tfkzm{display:block}
.tfk .mitz p.tfkzm{margin-top:-8px}
.tfk .tfkl{display:flex;flex-wrap:wrap;gap:6px 18px;justify-content:space-between;align-items:center}
.tfk .tfkl button{width:auto;margin:0;background:none;border:0;color:#c9a25c;text-decoration:underline;text-underline-offset:3px;padding:6px 0;font-size:14px}
.tfk .tfkl .sp{color:#a99b86}
.tfk .tfkw{display:none;gap:8px;margin-top:10px}
.tfk .tfkw.on{display:flex;flex-wrap:wrap}
.tfk .tfkw input{flex:1 1 100%;min-width:0;width:100%;padding:12px;border-radius:8px;border:1px solid rgba(238,228,210,.3);background:#0b0908;color:#efe6d4;font:inherit}
.tfk .tfkw button{flex:1 1 auto;padding:12px 16px;border-radius:8px;border:1px solid rgba(201,162,92,.65);background:none;color:#efe6d4}
.tfk .tfkg{display:grid;gap:8px;margin-top:10px}
.tfk .tfkg:empty{display:none}
.tfk .tfkg button{padding:12px 14px;border-radius:8px;border:1px solid rgba(201,162,92,.65);background:none;color:#efe6d4;text-align:left;font-size:15px}
.tfk .tfkm{min-height:1.4em;font-size:14px;color:#e8c27a;margin-top:8px}
.tfkh{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10000;background:#14100d;color:#efe6d4;border:1px solid rgba(201,162,92,.6);border-radius:22px;padding:12px 20px;width:max-content;line-height:1.45;overflow-wrap:break-word;hyphens:none;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);max-width:calc(100vw - 32px);text-align:center}
@keyframes tfkIn{from{opacity:0}}`;
  document.head.appendChild(s);
}
// Kein Wort wird mitten im Wort umbrochen, auch nicht am Bindestrich: „Live-Stimme“ oder „E-Mail-Adresse“ bleiben auf einer Zeile.
// (Sehr lange Angaben wie eine E-Mail-Adresse mit Bindestrich dürfen weiter umbrechen, sonst ragen sie aus dem Blatt.)
function ganz(wurzel){
  try {
    const RE = /\S*\S-\S\S*/g, tw = document.createTreeWalker(wurzel, NodeFilter.SHOW_TEXT), ns = [];
    for (let t = tw.nextNode(); t; t = tw.nextNode()) if ((t.data.match(RE) || []).some(x => x.length <= 24) && !(t.parentElement && t.parentElement.closest('.tfknw'))) ns.push(t);
    ns.forEach(t => {
      const fr = document.createDocumentFragment(); let i = 0;
      t.data.replace(RE, (x, pos) => { if (x.length > 24) return x; if (pos > i) fr.appendChild(document.createTextNode(t.data.slice(i, pos))); const sp = document.createElement('span'); sp.className = 'tfknw'; sp.style.whiteSpace = 'nowrap'; sp.textContent = x; fr.appendChild(sp); i = pos + x.length; return x; });
      if (i < t.data.length) fr.appendChild(document.createTextNode(t.data.slice(i)));
      t.parentNode.replaceChild(fr, t);
    });
  } catch (e) {}
}
function hinweis(text, dauer){
  const go = () => { stil(); document.querySelectorAll('.tfkh').forEach(x => x.remove()); const h = document.createElement('div'); h.className = 'tfkh'; h.setAttribute('role', 'status'); h.textContent = text; ganz(h); document.body.appendChild(h); setTimeout(() => h.remove(), dauer || 4200); };
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
}

const fallName = (L, f) => L.fallN.replace('{n}', f.replace('fall', ''));
const liste = (L, fs) => fs.map(f => fallName(L, f)).join(L.und);
// Ein Blatt für drei Lagen:
//   'fall'   Der Fall ist noch nicht gekauft: Kaufknöpfe, darüber (solange der Zusatz verkauft wird) das Häkchen „Freies Verhör mit Live-Stimme“.
//            Das Häkchen ist nie vorausgewählt (§ 312a Abs. 3 BGB); mit o.stimme ist die Zeile nur hervorgehoben.
//   'stimme' Der Fall ist gekauft, die Live-Stimme fehlt: „Für diesen Fall“ und, wem alle drei Fälle gehören, „Für alle drei Fälle“.
//   'kennen' Der Fall liegt auf dem Gerät, aber die Kasse kennt für dieses Gerät keinen Kauf (Aufruf aus dem Verhör): einmal bestätigen, ohne zu zahlen.
// Vergleich beim Dreierpaket: immer das, was die drei Fälle heute einzeln kosten
const einzel3 = () => (einfGilt() ? ['12,97 €', '€12.97', '23'] : ['14,97 €', '€14.97', '33']);
const einfGilt = () => Date.now() < Date.UTC(2027, 2, 31, 22);   // Einführungspreis Fall 1 bis 31.03.2027
async function schranke(o){
  o = o || {};
  const fall = o.fall || 'fall1', sp = sprache(o.lang), L = T[sp], en = sp === 'en';
  const frei = () => { if (o.onFrei) o.onFrei(); };
  // Aus dem Verhör heraus ist „schon gekauft“ kein Grund aufzuhören: Dann fehlt dem Gerät der Verhörpass (siehe 'kennen').
  // Ebenso aus der Gruppe (22.12.): Das Gerät hat den Fall, aber der Gruppen-Server bekam von der Kasse „nicht gekauft“.
  const gruppe = o.quelle === 'gruppe', kennOk = gruppe ? L.kennOkG : L.kennOk;
  const will = !!o.stimme, ausVerhoer = o.quelle === 'verhoer' || gruppe, satt = () => !ausVerhoer && hat(fall) && (!will || hatStimme(fall));
  if (satt()) return frei();
  // Eine bezahlte, noch ungeprüfte Bestellung zuerst prüfen: kein zweiter Kauf.
  if (offene().length){ await offenePruefen(); if (satt()) return frei(); }
  // Ebenso, wenn das Fenster nach dem Bezahlen geschlossen wurde: erst nachsehen, dann erst Kaufknöpfe zeigen.
  if (wahlFehlt()){ await nachsehen(true); if (satt()) return frei(); }
  // Ein offener Klärfall wird bei jedem Öffnen erneut bei der Kasse angefragt: Ist er dort gelöst, schaltet er hier frei.
  if (klaerListe().length){ for (const x of klaerListe()) await sitzungPruefen(x.id); if (satt()) return frei(); }
  let kl = klaerung();
  const imApp = !!(await play());
  const playWeg = STORE && !imApp;   // Store-App, aber Google Play antwortet nicht: nie die Browser-Kasse zeigen
  const pr = (imApp && await playPreise()) || {};
  const zs = !playWeg && zusatzHier(await zusatzAn(), pr, fall);   // der Zusatz wird hier und jetzt verkauft
  let modus = 'fall';
  if (hat(fall)){
    if (ausVerhoer){
      // Das Verhör meldet „Vollversion“, obwohl der Fall hier offen ist: Dann fehlte der Verhörpass. Frisch holen.
      let e = await passHolen(true);
      const kennt = () => !!(e.p && e.p.faelle.includes(fall));
      if (!kennt() && e.grund !== 'netz'){
        if (imApp){ try { await playWiederherstellen(); } catch (x) {} }
        await geraetPruefen(true);   // wurde die Freischaltung auf ein anderes Gerät übertragen, fällt sie hier jetzt weg
        if (hat(fall)) e = await passHolen(true);
      }
      if (hat(fall)){
        if (kennt()){ hinweis(kennOk, 5000); return frei(); }
        if (e.grund === 'netz'){ hinweis(L.fehler); return; }
        modus = 'kennen';
      }
    } else if (zs) modus = 'stimme';
    else return frei();
  }
  // Eine wartende Zahlung sperrt nur das, worum es bei ihr geht (f = Fälle, s = Fälle mit Live-Stimme); alles andere bleibt kaufbar.
  const betrifft = x => { const f = Array.isArray(x.f) ? x.f : [], s = Array.isArray(x.s) ? x.s : []; return f.length ? f.includes(fall) : s.length ? modus === 'stimme' && s.includes(fall) : true; };
  const klHier = modus !== 'kennen' && !!(kl && betrifft(kl));
  stil();
  const eigen = FUER[fall], besitz = ALLE.filter(hat).length;
  const preis = k => pr[k] || (imApp ? '' : en ? PRODUKTE[k].preisEn : PRODUKTE[k].preis);   // in der App nur der Preis aus Google Play (M02)
  const ohnePreis = imApp && !pr[eigen];
  // Das Dreierpaket lohnt sich nur, solange noch kein Fall gekauft ist (danach sind die Einzelkäufe günstiger).
  const paket = !o.nur && ALLE.includes(fall) && besitz === 0 && !offene().some(x => !x.ok) && !(kl && kl.id && !kl.teil);   // ein offener Einzelkauf steckt sonst im Paket (H09)
  const einf = fall === 'fall1' && !imApp && einfGilt() ? `<small><i class="tfkr">${esc(L.spar1)}</i> ${esc(L.einf)}</small>` : '';
  const wartet = modus !== 'kennen' && !imApp && !playWeg && (klHier || offene().some(x => !x.ok && betrifft(x)));
  // Preise des Zusatzes: im Browser fest, in der Store-App aus Google Play (Summe der beiden Produkte).
  const sSku = p => PLAY_STIMME[p === 'paket3' ? 'alle' : fall], fest = t => String(t).replace(/ /g, '\u00a0');
  const zA = imApp ? pr[PLAY_STIMME[fall]] || '' : en ? ZUSATZ.fall.preisEn : ZUSATZ.fall.preis, zB = imApp ? pr[PLAY_STIMME.alle] || '' : en ? ZUSATZ.alle.preisEn : ZUSATZ.alle.preis;
  const mitPreis = p => !zs ? '' : imApp ? (pr[sSku(p)] ? playSumme(pr, p, sSku(p)) || preis(p) + ' + ' + pr[sSku(p)] : '') : en ? MIT[p].summeEn : MIT[p].summe;
  const hier = (ohne, mit) => { const a = imApp ? '' : ort(ohne, sp); return a ? `<em data-ohne="${esc(a)}" data-mit="${esc(ort(mit, sp))}">${esc(a)}</em>` : ''; };
  const kauf = (p, erst, text, klein) => `<button class="tfkk${erst ? '' : ' zwei'}" data-p="${p}"><span>${text}${klein}${mitPreis(p) ? `<small class="tfkzm">${esc(L.zMit.replace('{a}', fest(preis(p))).replace('{b}', fest(p === 'paket3' ? zB : zA)))}</small>` : ''}</span><i class="tfkpr"><b data-ohne="${esc(preis(p))}" data-mit="${esc(mitPreis(p))}">${esc(preis(p))}</b>${hier(preis(p), mitPreis(p))}</i></button>`;
  const genau = !imApp && ort('€1.00', sp) ? ' ' + esc(L.ortK) : '';
  let kopf = o.titel || L.titel, text = o.text || '', mitte = '', fuss = '';
  // Freie Fälle im eigenen Paket gehen immer vor: Dann gibt es hier nichts zu kaufen. Sonst die wählbaren Pakete, das größte zuerst und nie mehr Fälle, als noch fehlen.
  const P = TP[sp], ang = modus === 'fall' ? await paketAngebot() : {wahl: [], geschenk: [], preis: {}}, pfrei = modus === 'fall' ? await paketFrei() : 0;
  const wahlN = klHier || o.nur || offene().some(x => !x.ok) || ang.wahl.filter(n => n <= Object.keys(FUER).filter(f => !hat(f)).length).reverse();
  const wahlK = (n, erst) => `<button class="tfkk${erst ? '' : ' zwei'}" data-w="${n}"><span>${esc(fuell(P.wahl, {n}))}${imApp ? '' : ` <i class="tfkr">−${wahlStatt(n, fall, en).spar}${en ? '' : ' '}%</i>`}<small>${esc(fuell(P.wahlKl, {m: n - 1}))}${imApp ? '' : ' · ' + esc(L.statt.replace('{p}', wahlStatt(n, fall, en).statt))}</small>${zs ? `<small class="tfkzm">${esc(P.ohneS)}</small>` : ''}</span><b>${esc(imApp ? ang.preis['wahl' + n] : wahlPreis(n, sp))}</b></button>`;
  const bedW = {fr: 'fr/conditions-de-vente', it: 'it/condizioni-di-vendita', es: 'es/condiciones-de-compra'}[sp];
  const bed = bedW && !imApp ? ` <a href="https://truthfiles.app/${bedW}/" target="_blank" rel="noopener" style="color:inherit">${esc(L.bed)}</a>` : '';   // Kaufbedingungen: nur Französisch, Italienisch und Spanisch
  const haken = zs ? `<label class="tfkz${will ? ' vor' : ''}"><input type="checkbox" class="zs"><span><b>${esc(L.zDazu)}</b>${esc(L.zX)}<small>${esc(paket && zB && !ang.wahl.length ? L.zPlus.replace('{a}', zA).replace('{b}', zB) : L.zPlus1.replace('{a}', zA))}</small></span></label>` : '';
  if (modus === 'kennen'){ kopf = L.kennT; text = gruppe ? (STORE ? L.kennXGApp : L.kennXG) : STORE ? L.kennXApp : L.kennX; }
  else if (modus === 'stimme'){ kopf = L.zH; text = L.zX; }
  if (modus === 'kennen') mitte = '';
  else if (pfrei){ text = P.mitX; mitte = `<button class="tfkk pk" type="button"><span>${esc(P.mit)}<small>${esc(fuell(P.mitKl, {n: pfrei}))}</small></span></button>`; if (pfrei > 1) mitte += `<button class="tfkk zwei pm2" type="button"><span>${esc(P.waehl)}</span></button>`; }
  else if (playWeg || (ohnePreis && modus === 'fall')) mitte = `<p class="tfkt">${esc(L.playWeg)}</p><button class="tfkk nm" type="button"><span>${esc(L.nochmal)}</span></button>`;
  else if (wartet) mitte = `<p class="tfkt">${esc(klHier ? klaerText(kl) : modus === 'stimme' ? L.zPruef : L.pruef)}</p><button class="tfkk zp" type="button"><span>${esc(L.pruefK)}</span></button>`;
  else if (modus === 'stimme'){
    // „Für alle drei Fälle“ nur, wem alle drei gehören und wer noch keine Live-Stimme hat: eine Zahlung statt drei.
    const alleS = !!zB && ALLE.includes(fall) && ALLE.every(hat) && !ALLE.some(hatStimme);
    mitte = `<button class="tfkk" data-s="fall"><span>${esc(L.zFall)}<small>${esc(NAMEN[fall][sp])}</small></span><i class="tfkpr"><b>${esc(zA)}</b>${hier(zA)}</i></button>`
      + (alleS ? `<button class="tfkk zwei" data-s="alle"><span>${esc(L.zAlle)}</span><i class="tfkpr"><b>${esc(zB)}</b>${hier(zB)}</i></button>` : '');
    fuss = `<p class="tfkf">${esc(L.zEinmal)} ${esc(imApp ? L.play : L.web)}.${genau} ${esc(L.zKlein)}${bed}</p>`;
  } else {
    mitte = haken + (wahlN.length ? wahlN.map((n, i) => wahlK(n, !i)).join('') + kauf(eigen, false, esc(fall === 'fall1' ? L.frei1 : L.nur), einf) : paket
      && (!imApp || pr.paket3) ? kauf('paket3', true, `${esc(L.alle)}${imApp ? '' : ` <i class="tfkr">${esc(L.spar.replace('{s}', einzel3()[2]))}</i>`}`, `<small>${esc(L.alleKl)}${imApp ? '' : ' · ' + esc(L.statt.replace('{p}', einzel3()[en ? 1 : 0]))}</small>`)
        + kauf(eigen, false, esc(fall === 'fall1' ? L.frei1 : L.nur), einf)
      : kauf(eigen, true, esc(fall === 'fall1' ? L.frei1 : L.frei), einf));
    fuss = `<p class="tfkf">${esc(L.einmal)} ${esc(imApp ? L.play : L.web)}.${genau}${imApp ? '' : ' ' + esc(L.geraete)}${bed}</p><p class="tfkf">${esc(L.fragen)}</p>` + (zs ? `<p class="tfkf tfkzm">${esc(L.zKlein)}</p>` : '');
  }
  const zeile = `<div class="tfkl">${playWeg || modus === 'kennen' ? '<span></span>' : `<button type="button" class="wd">${esc(L.wieder)}</button>`}<button type="button" class="sp">${esc(L.spaeter)}</button></div>${modus === 'fall' ? `<div class="tfkl"><button type="button" class="cd">${esc(TP[sp].codeF)}</button><span></span></div>` : ''}`;
  const feldH = `<div class="tfkw"><input type="email" autocomplete="email" placeholder="${esc(L.mail)}" aria-label="${esc(L.mail)}"><button type="button">${esc(L.holen)}</button></div>
    <p class="tfkm" aria-live="polite"></p>
    <div class="tfkg"></div>`;
  const vorher = document.activeElement;
  const w = document.createElement('div'); w.className = 'tfk'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'tfkTitel');
  w.innerHTML = `<div class="tfkb" tabindex="-1"><h2 id="tfkTitel">${esc(kopf)}</h2>${text ? `<p class="tfkt">${esc(text)}</p>` : ''}
    ${mitte}
    ${/data-[pws]=/.test(mitte) ? partnerPlatz() : ''}
    ${fuss}
    ${modus === 'kennen' ? feldH + zeile : zeile + feldH}</div>`;
  document.body.appendChild(w); partnerFeld(w, sp); ganz(w);
  try { new MutationObserver(() => ganz(w.querySelector('.tfkm'))).observe(w.querySelector('.tfkm'), {childList: true}); } catch (e) {}
  zaehl(modus === 'stimme' ? 'Kaufblatt Live-Stimme' : modus === 'kennen' ? 'Kauf bestätigen gezeigt' : o.quelle === 'karte' ? 'Kaufblatt von der Fallkarte' : o.quelle === 'spiel' ? 'Kaufblatt im Spiel' : o.quelle === 'verhoer' ? 'Kaufblatt aus dem Verhör' : 'Schranke gezeigt', fall);
  const msg = w.querySelector('.tfkm'), zu = () => { document.removeEventListener('keydown', tasten, true); w.remove(); try { if (vorher && vorher.focus && document.contains(vorher)) vorher.focus(); } catch (e) {} };
  // Bedienung mit der Tastatur: Fokus ins Blatt, Tabulator bleibt darin, Escape schließt wie „Später“.
  const tasten = ev => {
    if (!document.contains(w)) return;
    if (ev.key === 'Escape'){ ev.preventDefault(); w.querySelector('.sp').click(); return; }
    if (ev.key !== 'Tab') return;
    const f = [...w.querySelectorAll('button,input,a[href]')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    const erst = f[0], letzt = f[f.length - 1];
    if (!w.contains(document.activeElement)){ ev.preventDefault(); erst.focus(); }
    else if (ev.shiftKey && document.activeElement === erst){ ev.preventDefault(); letzt.focus(); }
    else if (!ev.shiftKey && document.activeElement === letzt){ ev.preventDefault(); erst.focus(); }
  };
  document.addEventListener('keydown', tasten, true);
  try { w.querySelector('.tfkb').focus({preventScroll: true}); } catch (e) {}
  if (o.meldung) msg.textContent = o.meldung;
  // Ziel erreicht? 'fall': der Fall ist offen (die Live-Stimme ist freiwillig); 'stimme': die Live-Stimme ist da; 'kennen': der Verhör-Server kennt den Kauf.
  const erreicht = async () => {
    if (modus === 'fall') return hat(fall);
    if (modus === 'stimme') return hatStimme(fall);
    if (!hat(fall)) return false;
    const e = await passHolen(true); return !!(e.p && e.p.faelle.includes(fall));
  };
  const fertig = async () => {
    if (!(await erreicht())) return false;
    msg.textContent = ungespeichert ? L.voll : modus === 'fall' ? L.ok : modus === 'stimme' ? L.zOk : kennOk;
    setTimeout(() => { zu(); frei(); }, ungespeichert ? 5000 : 900); return true;
  };
  const fehlt = () => (modus === 'fall' ? L.whKein : modus === 'stimme' ? L.zKein : L.kennNein).replace('{f}', fallName(L, fall));
  const neuAuf = meldung => { zu(); schranke({...o, wieder: false, meldung: meldung || ''}); };
  const playFehler = e => e && e.name === 'AbortError' ? '' : e && e.message === 'ausstehend' ? L.offen : L.fehler;
  // Häkchen: Preise auf den Knöpfen wechseln, das Kleingedruckte zur Live-Stimme erscheint.
  const blatt = w.querySelector('.tfkb'), hk = w.querySelector('.zs');
  if (hk) hk.addEventListener('change', () => {
    blatt.classList.toggle('mitz', hk.checked);
    w.querySelectorAll('[data-mit]').forEach(b => { b.textContent = hk.checked && b.dataset.mit ? b.dataset.mit : b.dataset.ohne; });
    if (hk.checked) zaehl('Live-Stimme angehakt', fall);
  });
  w.querySelectorAll('.tfkk[data-p]').forEach(b => b.addEventListener('click', async () => {
    const p = b.dataset.p, mit = !!(hk && hk.checked && b.querySelector('b').dataset.mit);
    msg.textContent = L.warte; zaehl('Kauf begonnen', fall + ' · ' + p + (mit ? ' · mit Live-Stimme' : ''));
    if (!imApp) return webKaufen(p, sp, mit);
    try { await playKaufen(p); } catch (e) { msg.textContent = playFehler(e); return; }
    // In der Store-App sind Fall und Live-Stimme zwei Käufe bei Google Play. Bricht der zweite ab, bleibt der Fall gekauft.
    // Scheitert der zweite, bleibt der Fall gekauft. Der Hinweis nennt den eigenen Knopf „Live-Stimme dazukaufen“ im Spiel (Preis aus Google Play);
    // eine noch ausstehende Zahlung heißt nicht Abbruch (M02).
    // M28: kein zweiter Google-Play-Dialog ohne eigenes Tippen (der Browser verlangt dafür eine Nutzergeste).
    // Der Fall läuft sofort weiter; das Blatt für die Live-Stimme öffnet sich danach mit eigenem Knopf.
    if (mit && hat(fall)){ zu(); frei(); setTimeout(() => { schranke({fall, lang: o.lang, stimme: true, quelle: 'kauf2', meldung: L.zJetzt}).catch(() => {}); }, 400); return; }
    fertig();
  }));
  const pk = w.querySelector('.pk'); if (pk) pk.addEventListener('click', async () => {
    pk.disabled = true; msg.textContent = L.warte; let d = null; try { d = await faelleHolen([fall]); } catch (e) {}
    if (await fertig()){ zaehl('Paketfall gewählt', fall); return; }
    pk.disabled = false; if (d && d.grund === 'zu_viele') return neuAuf(P.vielG); msg.textContent = grundP(P, L, d);
  });
  const pm2 = w.querySelector('.pm2'); if (pm2) pm2.addEventListener('click', () => { zu(); wahlBlatt({frei: pfrei, lang: sp, vor: fall, onFrei: neu => { if (hat(fall)) offenBlatt(neu, sp, frei); else offenBlatt(neu, sp); }, onSpaeter: () => { if (o.onSpaeter) o.onSpaeter(); }}); });
  w.querySelectorAll('.tfkk[data-w]').forEach(b => b.addEventListener('click', async () => {
    const n = Number(b.dataset.w); msg.textContent = L.warte; zaehl('Kauf begonnen', fall + ' · wahl' + n);
    if (!imApp) return paketKaufen('wahl', n, sp, fall);
    try { await playKaufen(ang.sku[n]); } catch (e) { msg.textContent = playFehler(e); return; }
    // Der Fall, bei dem gekauft wurde, geht gleich auf. Klappt das gerade nicht, bietet das neu geöffnete Blatt „Mit deinem Paket freischalten“ an.
    let d = null; try { d = await faelleHolen([fall]); } catch (e) {}
    // Direkt nach dem Kauf die übrigen Fälle wählen; „Später“ führt ohne Verlust weiter ins Spiel.
    if (hat(fall) && d && d.frei > 0 && Object.keys(FUER).some(f => !hat(f))){ zu(); wahlBlatt({frei: d.frei, lang: sp, dank: P.gekauft + ' ' + P.dabei1, onFrei: neu => offenBlatt([fall].concat(neu), sp, frei), onSpaeter: frei}); return; }
    if (!(await fertig())) neuAuf(L.fehler);
  }));
  w.querySelectorAll('.tfkk[data-s]').forEach(b => b.addEventListener('click', async () => {
    const art = b.dataset.s === 'alle' ? 'alle' : 'fall';
    msg.textContent = L.warte; zaehl('Kauf begonnen', fall + ' · Live-Stimme ' + (art === 'alle' ? 'für alle drei' : 'für diesen Fall'));
    if (!imApp) return stimmeKaufen(fall, art, sp);
    try { await playKaufen(PLAY_STIMME[art === 'alle' ? 'alle' : fall]); await fertig(); } catch (e) { msg.textContent = playFehler(e); }
  }));
  const nm = w.querySelector('.nm'); if (nm) nm.addEventListener('click', async () => { msg.textContent = L.warte; if (await play()) neuAuf(); else msg.textContent = L.playWeg; });
  const zp = w.querySelector('.zp'); if (zp) zp.addEventListener('click', async () => {
    msg.textContent = L.warte; const e = await offenePruefen();
    if (await fertig()) return;
    if (klHier){ await sitzungPruefen(kl.id); if (await fertig()) return; }
    const k2 = klaerung();
    if (k2 && betrifft(k2)){ msg.textContent = klaerText(k2); return; }
    if (!offene().some(x => !x.ok && betrifft(x))) return neuAuf();
    msg.textContent = e === 'wartet' ? L.offen : L.netz;
  });
  w.querySelector('.sp').addEventListener('click', () => { zaehl('Später', fall + (modus === 'fall' ? '' : modus === 'stimme' ? ' · Live-Stimme' : ' · Kauf bestätigen')); zu(); if (o.onSpaeter) o.onSpaeter(); });
  // Wiederherstellen in zwei Schritten: E-Mail-Adresse → Code aus der Mail. Das Feld nimmt auch einen Freischaltcode (ohne @).
  const box = w.querySelector('.tfkm').previousElementSibling, feld = box.querySelector('input'), fk = box.querySelector('button'), gl = w.querySelector('.tfkg');
  const frei2 = imApp || STORE || ang.geschenk.length > 0;   // in der Store-App nimmt das Feld Adresse oder Freischaltcode
  let stufe = 'mail', adresse = '';
  const stufeMail = () => { stufe = 'mail'; feld.maxLength = 254; feld.type = frei2 ? 'text' : 'email'; feld.inputMode = frei2 ? 'email' : ''; feld.value = ''; feld.removeAttribute('inputmode'); feld.autocomplete = frei2 ? 'off' : 'email'; feld.placeholder = frei2 ? L.mailApp : L.mail; feld.setAttribute('aria-label', feld.placeholder); fk.textContent = L.holen; gl.innerHTML = ''; };
  const stufeCode = () => { stufe = 'code'; feld.type = 'text'; feld.value = ''; feld.setAttribute('inputmode', 'numeric'); feld.autocomplete = 'one-time-code'; feld.maxLength = 8; feld.placeholder = L.code6; feld.setAttribute('aria-label', L.code6); fk.textContent = L.code6K; feld.focus(); };
  const grund = e => { const g = e && e.message; return g === 'code_falsch' ? L.codeFalsch : g === 'code_abgelaufen' ? L.codeAlt : g === 'zu_oft' ? L.zuOft : g === 'freigaben_voll' ? L.gfreiVoll : g === 'versand' ? L.versand : g === 'spaeter' ? L.spaeterK : g === 'code_ungueltig' ? L.codeFalsch : L.fehler; };
  // Wiederhergestellt, aber das Gesuchte ist nicht dabei: Blatt neu aufbauen (der Besitz hat sich geändert) und sagen, was fehlt.
  const dabeiNicht = fs => neuAuf((fs.length ? L.wh.replace('{f}', liste(L, fs.slice().sort())) + ' ' : '') + fehlt());
  const einloesen = async frei => {
    msg.textContent = L.warte;
    try {
      const e = await webCode(adresse, feld.value.trim(), frei);
      if (e.voll){
        msg.textContent = L.gvoll;
        gl.innerHTML = e.voll.map(x => `<button type="button" data-nr="${x.nr}">${esc(L.gfrei.replace('{n}', x.nr).replace('{d}', new Date(x.seit * 1000).toLocaleDateString(en ? 'en-GB' : sp === 'fr' ? 'fr-FR' : sp === 'it' ? 'it-IT' : sp === 'es' ? 'es-ES' : 'de-DE', en || sp === 'fr' || sp === 'it' || sp === 'es' ? {day: 'numeric', month: 'short'} : {day: 'numeric', month: 'numeric'})))}</button>`).join('');
        gl.querySelectorAll('button').forEach(b => b.addEventListener('click', () => einloesen(parseInt(b.dataset.nr, 10))));
        try { gl.scrollIntoView({block: 'end', behavior: 'smooth'}); } catch (x) {}
        return;
      }
      gl.innerHTML = '';
      if (await fertig()) return;
      if (e.paket && e.paket.frei && modus === 'fall') return neuAuf();
      if (e.geschenke.length && !e.faelle.length){ zu(); return schenken({lang: sp}); }
      if (e.faelle.length) return dabeiNicht(e.faelle);
      msg.textContent = L.keine;
    } catch (e) { msg.textContent = grund(e); if (e && e.message === 'code_abgelaufen') stufeMail(); }
  };
  const cd = w.querySelector('.cd'); if (cd) cd.addEventListener('click', () => { zu(); gutscheinBlatt({lang: sp, onSpaeter: o.onSpaeter, onFrei: da => { if (hat(fall)){ if (o.onFrei) o.onFrei(); } else offenBlatt(da, sp, () => schranke(o)); }}); });
  const wd = w.querySelector('.wd'); const wdAuf = async () => {
    if (imApp){
      msg.textContent = L.warte;
      // Klappt die Abfrage bei Google Play nicht, bleibt der zweite Weg offen: E-Mail-Adresse oder Freischaltcode.
      try { await playWiederherstellen(); if (await fertig()) return; msg.textContent = fehlt() + ' ' + L.codeFrage; }
      catch (e) { try { console.warn('Truth Files: Wiederherstellen über Google Play', e); } catch (x) {} zaehl('Wiederherstellen Fehler', fall + ' · ' + (e && e.name === 'AbortError' ? 'abbruch' : e && e.message === 'liste' ? 'liste' : e && /network|fetch/i.test(String(e.message || '')) ? 'netz' : 'sonst')); /* nur Kategorie, kein Fehlertext (M14) */ msg.textContent = L.playNicht + ' ' + L.codeFrage; }
    }
    stufeMail(); box.classList.add('on'); if (!imApp) feld.focus();
  };
  if (wd) wd.addEventListener('click', wdAuf);
  fk.addEventListener('click', async () => {
    const m = feld.value.trim(); if (!m) return;
    if (stufe === 'code') return einloesen();
    msg.textContent = L.warte;
    if (!kurzCode(m) && (tfCode(m) || /^TF-/i.test(m))){ zu(); return gutscheinBlatt({code: m, lang: sp, vor: fall, onFrei: () => (hat(fall) ? frei() : schranke({...o, wieder: false})), onSpaeter: o.onSpaeter}); }
    if (m.indexOf('@') < 0){
      try { const da = await codeEinloesen(m); if (await fertig()) return; if (da.length) return modus === 'fall' ? neuAuf(L.wh.replace('{f}', liste(L, da.slice().sort()))) : dabeiNicht(da); msg.textContent = L.codeNein; } catch (e) { msg.textContent = L.fehler; }
      return;
    }
    try {
      const e = await webWiederherstellen(m);
      if (e.gesendet){ adresse = m; msg.textContent = L.codeDa.replace('{m}', m); stufeCode(); return; }
      if (await fertig()) return;
      if (e.faelle.length) return dabeiNicht(e.faelle);
      msg.textContent = L.keine;
    } catch (e) { msg.textContent = grund(e); }
  });
  feld.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); fk.click(); } });
  // 'kennen': das Feld steht gleich offen. Sonst nur, wenn der Aufrufer „Schon gekauft?“ gewählt hat.
  if (modus === 'kennen'){ stufeMail(); box.classList.add('on'); }
  else if (o.wieder && wd) wdAuf();
}

// ---------- Partnercode ----------
// Wer über einen Partner kommt (Podcast, Blog), hat dessen Kürzel in der Adresse (?partner=…) oder tippt es im Kaufblatt ein.
// Es bleibt im Arbeitsspeicher dieser Seite, nichts davon landet auf dem Gerät. Die Kasse speichert es erst mit dem Kauf.
const partnerLesen = x => { const c = String(x || '').trim().toLowerCase(); return /^[a-z0-9]{3,20}$/.test(c) ? c : ''; };
let partnerCode = partnerLesen((/[?&]partner=([^&#]*)/.exec(location.search) || [])[1]), partnerOffen = false;
const OP = {
  de: {frage: 'Partnercode eingeben', x: 'Der Partner, der dir Truth Files empfohlen hat, bekommt einen Anteil. Dein Preis bleibt gleich.', feld: 'Partnercode', ok: 'Übernehmen', an: 'Partnercode {c}', weg: 'entfernen', nein: 'Diesen Partnercode gibt es nicht.'},
  en: {frage: 'Enter a partner code', x: 'The partner who recommended Truth Files to you gets a share. Your price stays the same.', feld: 'Partner code', ok: 'Apply', an: 'Partner code {c}', weg: 'remove', nein: 'This partner code does not exist.'},
  fr: {frage: 'Saisir un code partenaire', x: 'Le partenaire qui t’a recommandé Truth Files reçoit une part. Ton prix reste le même.', feld: 'Code partenaire', ok: 'Valider', an: 'Code partenaire {c}', weg: 'retirer', nein: 'Ce code partenaire n’existe pas.'},
  it: {frage: 'Inserisci un codice partner', x: 'Il partner che ti ha consigliato Truth Files riceve una quota. Il tuo prezzo resta lo stesso.', feld: 'Codice partner', ok: 'Applica', an: 'Codice partner {c}', weg: 'rimuovi', nein: 'Questo codice partner non esiste.'},
  es: {frage: 'Introducir un código de socio', x: 'El socio que te recomendó Truth Files recibe una parte. Tu precio no cambia.', feld: 'Código de socio', ok: 'Aplicar', an: 'Código de socio {c}', weg: 'quitar', nein: 'Este código de socio no existe.'},
};
// Kürzel für den Kauf: das bestätigte, sonst was gerade im offenen Feld steht (die Kasse übergeht unbekannte Codes).
const partnerJetzt = () => { if (!partnerOffen) return ''; const f = document.querySelector('.tfkpa input'); return partnerCode || partnerLesen(f && f.value); };
function mitPartner(u){ const c = partnerJetzt(); if (c) u.searchParams.set('partner', c); return u; }
async function partnerPruefen(c){ const r = await mitFrist(KASSE + '/partner?k=' + c, {}, 8000); if (!r.ok) throw new Error('kasse'); const d = await r.json(); return !!(d && d.ok); }
const partnerPlatz = () => (partnerOffen ? '<div class="tfkpa" style="margin:0 0 12px"></div>' : '');
function partnerFeld(w, sp){
  const d = w.querySelector('.tfkpa'), P = OP[sp]; if (!d) return;
  const link = 'background:none;border:0;padding:10px 0;margin:0;min-height:44px;color:inherit;font:inherit;text-decoration:underline;text-underline-offset:3px;cursor:pointer';
  const zeig = (offen, meldung, wert) => {
    if (partnerCode){
      d.innerHTML = `<p class="tfkf" style="margin:0">${esc(P.an).replace('{c}', '<b translate="no">' + esc(partnerCode.toUpperCase()) + '</b>')} · <button type="button" class="pw" style="${link}">${esc(P.weg)}</button></p><p class="tfkf" style="margin:0">${esc(P.x)}</p>`;
      d.querySelector('.pw').addEventListener('click', () => { partnerCode = ''; zeig(false); d.querySelector('button').focus(); });
    } else if (!offen){
      d.innerHTML = `<p class="tfkf" style="margin:0"><button type="button" class="pa" style="${link}">${esc(P.frage)}</button></p>`;
      d.querySelector('.pa').addEventListener('click', () => { zeig(true); d.querySelector('input').focus(); });
    } else {
      d.innerHTML = `<p class="tfkf" style="margin:0 0 8px">${esc(P.x)}</p><div class="tfkw on"><input type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="20" placeholder="${esc(P.feld)}" aria-label="${esc(P.feld)}" value="${esc(wert || '')}"><button type="button">${esc(P.ok)}</button></div><p class="tfkf pm" role="status" style="margin:6px 0 0">${esc(meldung || '')}</p>`;
      const f = d.querySelector('input'), k = d.querySelector('button'), pm = d.querySelector('.pm'), go = async () => {
        const c = partnerLesen(f.value); if (!f.value.trim()) return; if (!c){ pm.textContent = P.nein; return; }
        k.disabled = true; let ja = null; try { ja = await partnerPruefen(c); } catch (e) {}
        k.disabled = false; if (ja === false){ pm.textContent = P.nein; return; }
        if (ja === null){ pm.textContent = T[sp].fehler; return; }
        partnerCode = c; zeig(); d.querySelector('button').focus();
      };
      k.addEventListener('click', go); f.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); go(); } });
    }
  };
  zeig(false);
  // Ein Kürzel aus der Adresse, das es nicht gibt, verschwindet still.
  if (partnerCode){ const c = partnerCode; partnerPruefen(c).then(ja => { if (!ja && partnerCode === c){ partnerCode = ''; if (d.isConnected) zeig(false); } }).catch(() => {}); }
}

// ---------- Fallpakete nach Wahl und Gutscheine ----------
// Ein Paket enthält 3, 5 oder 6 Fälle nach Wahl. Der Fall, bei dem gekauft wird, geht sofort auf; die übrigen wählt man dort, wo man sie braucht.
// Gezählt wird nur in der Kasse. tf_paket merkt sich im Gerät bloß, dass es sich lohnt nachzufragen; tf_gutscheine sind die gekauften Codes.
const WAHLP = {3: {preis: '9,99 €', preisEn: '€9.99', cent: 999}, 5: {preis: '14,99 €', preisEn: '€14.99', cent: 1499}, 6: {preis: '17,99 €', preisEn: '€17.99', cent: 1799}};
// Was dieselben Fälle einzeln kosten. Fall 1 zählt mit seinem Einführungspreis, sobald er sicher dabei ist: bei ihm gekauft oder so groß wie alle Fälle zusammen.
function wahlStatt(n, fall, en){ const c = 499 * n - (einfGilt() && (fall === 'fall1' || n >= Object.keys(FUER).length) ? 200 : 0), z = (c / 100).toFixed(2); return {statt: en ? '€' + z : z.replace('.', ',') + ' €', spar: Math.floor(100 - 100 * WAHLP[n].cent / c)}; }
const PLAY_WAHL = {3: [1, 2, 3, 4, 5].map(i => 'wahl3_' + i), 5: [1, 2, 3, 4, 5].map(i => 'wahl5_' + i), 6: [1, 2, 3, 4, 5].map(i => 'wahl6_' + i)}, PLAY_GESCHENK = {3: 'geschenk3', 5: 'geschenk5'};
const GENERATOR = 'https://truthfiles.app/geschenk/gutschein/';
const TP = {
  de: {laden: 'Fälle kaufen', ladenK: 'Kaufen', ladenN: 'Noch {n} frei', ladX: 'Akt I ist in jedem Fall gratis. Hier schaltest du ganze Fälle frei.', wahlKl2: 'Bei einem Paket wählst du die Fälle nach dem Kauf aus, sofort oder später.', einz: 'Einen einzelnen Fall', ladAlle: 'Du hast schon alle Fälle. Sobald ein neuer erscheint, findest du ihn hier.', gekauft: 'Danke für deinen Kauf.', dabei1: 'Dieser Fall ist schon freigeschaltet.', paketDa: 'Dein Paket ist da', auf: 'Jetzt spielen',
    wahl: '{n} Fälle deiner Wahl', wahlKl: 'Dieser Fall und {m} weitere, die suchst du dir nach dem Kauf aus', ohneS: 'ohne Live-Stimme, sie gibt es danach je Fall dazu', mit: 'Mit deinem Paket freischalten', mitKl: 'Noch {n} frei in deinem Paket', mitX: 'Du hast noch Fälle in deinem Paket. Dieser hier kostet dich nichts mehr.',
    waehl: 'Wähle deine Fälle', waehlX: 'Du kannst noch {n} auswählen, jetzt oder auch später. Was du heute nicht wählst, bleibt dir erhalten und läuft nicht ab.', waehl1: 'Du kannst noch einen Fall auswählen, jetzt oder auch später. Er läuft nicht ab.', los: 'Freischalten', schon: 'schon freigeschaltet', imGut: 'in diesem Gutschein', mehr: 'Weitere Fälle wählen (noch {n} frei)', ok: 'Freigeschaltet. Viel Erfolg bei der Ermittlung!',
    ein: 'Gutschein einlösen', codeT: 'Code einlösen', codeF: 'Du hast einen Code? Hier einlösen', einX: 'Gib den Code von deinem Gutschein oder deinen Freischaltcode ein. Du brauchst kein Konto und keine E-Mail-Adresse.', feld: 'Dein Code', weiter: 'Weiter', gutT: 'Dein Geschenk: {n} Kriminalfälle', einsT: 'Such dir einen Fall aus', einsX: 'Ein Fall gehört dir, komplett und gratis. Wähle ihn aus und tippe auf „Freischalten“. Danach kannst du nicht mehr tauschen.', einsA: 'Dein Fall ist schon gewählt. Du kannst ihn auch auf diesem Gerät freischalten.', einsG: 'dein Fall', gutAlle: 'Die Fälle dieses Gutscheins sind schon gewählt. Du kannst sie auch auf diesem Gerät freischalten.', hier: 'Auf diesem Gerät freischalten', dabei: 'Dieser Gutschein ist auf diesem Gerät schon vollständig eingelöst.',
    falsch: 'Diesen Code gibt es nicht. Bitte prüf ihn noch einmal.', erst: 'Dieser Gutschein ist nicht mehr gültig, weil der Kauf erstattet wurde.', vielG: 'So viele Fälle sind nicht mehr frei. Bitte wähle neu.', da: 'Dieser Fall ist auf diesem Gerät schon freigeschaltet. Wähle einen anderen.', nix: 'Bitte wähle mindestens einen Fall.', gvoll: 'Dieser Gutschein ist schon auf 3 Geräten aktiv. Gib eines frei, dann geht es hier weiter. Das freigegebene Gerät verliert die Freischaltung.',
    schR: 'Gilt nur für Truth Files, in der App und im Browser, auf bis zu 3 Geräten. Kein Geldwert, keine Auszahlung.', sch: 'Krimispiel verschenken', schX: 'Du kaufst einen Code. Die beschenkte Person sucht sich ihre Fälle selbst aus. Der Code läuft nicht ab, und du kannst ihn als schönen Gutschein ausdrucken.', schN: 'Gutschein für {n} Fälle', schKl: 'Nach Wahl, auch für Fälle, die noch kommen', schMein: 'Meine Gutscheine', schNix: 'Gutscheine gibt es gerade nicht zu kaufen. Bitte versuch es später noch einmal.',
    fertT: 'Dein Gutschein ist da', fertX: 'Mit diesem Code sucht sich die beschenkte Person {n} Fälle aus. Gib ihn nur der Person, die du beschenken möchtest.', fertMail: 'Wir haben dir den Code auch per E-Mail geschickt.', fertApp: 'Bewahre den Code gut auf, am besten druckst du den Gutschein gleich aus oder schickst ihn ab.', gest: 'Gutschein gestalten und ausdrucken', kop: 'Code kopieren', kopOk: 'Kopiert', zu: 'Schließen'},
  en: {laden: 'Buy cases', ladenK: 'Buy', ladenN: '{n} left', ladX: 'Act I is free in every case. Here you unlock full cases.', wahlKl2: 'With a bundle, you choose the cases after buying, right away or later.', einz: 'A single case', ladAlle: 'You already have every case. New ones will appear here.', gekauft: 'Thank you for your purchase.', dabei1: 'This case is already unlocked.', paketDa: 'Your bundle is ready', auf: 'Ready to play',
    wahl: '{n} cases of your choice', wahlKl: 'This case plus {m} more, which you choose after buying', ohneS: 'without Live Voice, which you can add per case afterwards', mit: 'Unlock with your bundle', mitKl: '{n} left in your bundle', mitX: 'You still have cases left in your bundle. This one costs you nothing more.',
    waehl: 'Choose your cases', waehlX: 'You can choose {n} more, now or later. Anything you do not choose today stays yours and never expires.', waehl1: 'You can choose one more case, now or later. It never expires.', los: 'Unlock', schon: 'already unlocked', imGut: 'in this voucher', mehr: 'Choose more cases ({n} left)', ok: 'Unlocked. Good luck with the investigation!',
    ein: 'Redeem a voucher', codeT: 'Redeem a code', codeF: 'Have a code? Redeem it here', einX: 'Enter the code from your voucher or your unlock code. You need no account and no email address.', feld: 'Your code', weiter: 'Continue', gutT: 'Your gift: {n} crime cases', einsT: 'Choose your case', einsX: 'One case is yours, complete and free. Pick it and tap “Unlock”. After that, you can no longer swap it.', einsA: 'Your case has already been chosen. You can unlock it on this device too.', einsG: 'your case', gutAlle: 'The cases in this voucher have already been chosen. You can unlock them on this device too.', hier: 'Unlock on this device', dabei: 'This voucher has already been fully redeemed on this device.',
    falsch: 'This code does not exist. Please check it again.', erst: 'This voucher is no longer valid because the purchase was refunded.', vielG: 'There are not that many cases left. Please choose again.', da: 'This case is already unlocked on this device. Please choose another one.', nix: 'Please choose at least one case.', gvoll: 'This voucher is already active on 3 devices. Release one to continue here. The released device loses its unlock.',
    schR: 'Valid only for Truth Files, in the app and in the browser, on up to 3 devices. No cash value, cannot be exchanged for money.', sch: 'Give a crime game as a gift', schX: 'You buy a code. The person you give it to chooses the cases. The code never expires, and you can print it as a beautiful voucher.', schN: 'Voucher for {n} cases', schKl: 'Free choice, including cases still to come', schMein: 'My vouchers', schNix: 'Vouchers are not on sale right now. Please try again later.',
    fertT: 'Your voucher is ready', fertX: 'With this code, the person you are giving it to can choose {n} cases. Share it only with that person.', fertMail: 'We have also sent you the code by email.', fertApp: 'Keep the code safe. It is best to print or send the voucher right away.', gest: 'Design and print the voucher', kop: 'Copy code', kopOk: 'Copied', zu: 'Close'},
  fr: {laden: 'Acheter des affaires', ladenK: 'Acheter', ladenN: 'Encore {n}', ladX: 'L’acte I est gratuit dans chaque affaire. Ici, tu débloques des affaires entières.', wahlKl2: 'Avec un lot, tu choisis les affaires après l’achat, tout de suite ou plus tard.', einz: 'Une seule affaire', ladAlle: 'Tu as déjà toutes les affaires. Les nouvelles apparaîtront ici.', gekauft: 'Merci pour ton achat.', dabei1: 'Cette affaire est déjà débloquée.', paketDa: 'Ton lot est prêt', auf: 'À toi de jouer',
    wahl: '{n} affaires au choix', wahlKl: 'Cette affaire et {m} autres, à choisir après l’achat', ohneS: 'sans voix en direct, à ajouter ensuite pour chaque affaire', mit: 'Débloquer avec ton lot', mitKl: 'Encore {n} dans ton lot', mitX: 'Il te reste des affaires dans ton lot. Celle-ci ne te coûte plus rien.',
    waehl: 'Choisis tes affaires', waehlX: 'Tu peux encore en choisir {n}, maintenant ou plus tard. Celles que tu ne choisis pas aujourd’hui restent à toi et n’expirent pas.', waehl1: 'Tu peux encore choisir une affaire, maintenant ou plus tard. Elle n’expire pas.', los: 'Débloquer', schon: 'déjà débloquée', imGut: 'dans ce bon', mehr: 'Choisir d’autres affaires (encore {n})', ok: 'C’est débloqué. Bonne enquête !',
    ein: 'Utiliser un bon cadeau', codeT: 'Utiliser un code', codeF: 'Tu as un code ? Utilise-le ici', einX: 'Saisis le code de ton bon cadeau ou ton code de déblocage. Il ne te faut ni compte ni adresse e-mail.', feld: 'Ton code', weiter: 'Continuer', gutT: 'Ton cadeau : {n} affaires criminelles', einsT: 'Choisis ton affaire', einsX: 'Une affaire est à toi, complète et gratuite. Choisis-la et touche « Débloquer ». Ensuite, tu ne pourras plus en changer.', einsA: 'Ton affaire est déjà choisie. Tu peux aussi la débloquer sur cet appareil.', einsG: 'ton affaire', gutAlle: 'Les affaires de ce bon sont déjà choisies. Tu peux aussi les débloquer sur cet appareil.', hier: 'Débloquer sur cet appareil', dabei: 'Ce bon a déjà été entièrement utilisé sur cet appareil.',
    falsch: 'Ce code n’existe pas. Vérifie-le encore une fois.', erst: 'Ce bon n’est plus valable, car l’achat a été remboursé.', vielG: 'Il ne reste pas autant d’affaires. Choisis de nouveau.', da: 'Cette affaire est déjà débloquée sur cet appareil. Choisis-en une autre.', nix: 'Choisis au moins une affaire.', gvoll: 'Ce bon est déjà actif sur 3 appareils. Libères-en un pour continuer ici. L’appareil libéré perdra son accès.',
    schR: 'Valable uniquement pour Truth Files, dans l’appli et dans le navigateur, sur 3 appareils au maximum. Sans valeur monétaire, non remboursable en espèces.', sch: 'Offrir un jeu d’enquête', schX: 'Tu achètes un code. La personne à qui tu l’offres choisit elle-même ses affaires. Le code n’expire pas, et tu peux l’imprimer sous forme de joli bon cadeau.', schN: 'Bon pour {n} affaires', schKl: 'Au choix, y compris les affaires à venir', schMein: 'Mes bons cadeaux', schNix: 'Les bons cadeaux ne sont pas en vente pour le moment. Réessaie plus tard.',
    fertT: 'Ton bon cadeau est prêt', fertX: 'Avec ce code, la personne à qui tu l’offres choisit {n} affaires. Ne le donne qu’à elle.', fertMail: 'Nous t’avons aussi envoyé le code par e-mail.', fertApp: 'Conserve bien ce code. Le mieux est d’imprimer ou d’envoyer le bon tout de suite.', gest: 'Personnaliser et imprimer le bon', kop: 'Copier le code', kopOk: 'Copié', zu: 'Fermer'},
  it: {laden: 'Acquista casi', ladenK: 'Acquista', ladenN: 'Ancora {n}', ladX: 'L’Atto I è gratis in ogni caso. Qui sblocchi i casi completi.', wahlKl2: 'Con un pacchetto scegli i casi dopo l’acquisto, subito o più avanti.', einz: 'Un solo caso', ladAlle: 'Hai già tutti i casi. Quelli nuovi appariranno qui.', gekauft: 'Grazie per il tuo acquisto.', dabei1: 'Questo caso è già sbloccato.', paketDa: 'Il tuo pacchetto è pronto', auf: 'Pronti a giocare',
    wahl: '{n} casi a tua scelta', wahlKl: 'Questo caso e altri {m}, che scegli dopo l’acquisto', ohneS: 'senza voce dal vivo, che puoi aggiungere dopo per ogni caso', mit: 'Sblocca con il tuo pacchetto', mitKl: 'Ancora {n} nel tuo pacchetto', mitX: 'Hai ancora casi nel tuo pacchetto. Questo non ti costa più nulla.',
    waehl: 'Scegli i tuoi casi', waehlX: 'Puoi sceglierne ancora {n}, adesso o più avanti. Quelli che non scegli oggi restano tuoi e non scadono.', waehl1: 'Puoi scegliere ancora un caso, adesso o più avanti. Non scade.', los: 'Sblocca', schon: 'già sbloccato', imGut: 'in questo buono', mehr: 'Scegli altri casi (ancora {n})', ok: 'Sbloccato. Buona indagine!',
    ein: 'Riscatta un buono', codeT: 'Riscatta un codice', codeF: 'Hai un codice? Riscattalo qui', einX: 'Inserisci il codice del tuo buono o il tuo codice di sblocco. Non ti servono né un account né un indirizzo e-mail.', feld: 'Il tuo codice', weiter: 'Continua', gutT: 'Il tuo regalo: {n} casi criminali', einsT: 'Scegli il tuo caso', einsX: 'Un caso è tuo, completo e gratis. Sceglilo e tocca «Sblocca». Dopo non potrai più cambiarlo.', einsA: 'Il tuo caso è già stato scelto. Puoi sbloccarlo anche su questo dispositivo.', einsG: 'il tuo caso', gutAlle: 'I casi di questo buono sono già stati scelti. Puoi sbloccarli anche su questo dispositivo.', hier: 'Sblocca su questo dispositivo', dabei: 'Questo buono è già stato riscattato del tutto su questo dispositivo.',
    falsch: 'Questo codice non esiste. Controllalo di nuovo.', erst: 'Questo buono non è più valido perché l’acquisto è stato rimborsato.', vielG: 'Non restano così tanti casi. Scegli di nuovo.', da: 'Questo caso è già sbloccato su questo dispositivo. Scegline un altro.', nix: 'Scegli almeno un caso.', gvoll: 'Questo buono è già attivo su 3 dispositivi. Liberane uno per continuare qui. Il dispositivo liberato perde l’accesso.',
    schR: 'Vale solo per Truth Files, nell’app e nel browser, su un massimo di 3 dispositivi. Non ha valore in denaro e non è convertibile in contanti.', sch: 'Regala un gioco investigativo', schX: 'Compri un codice. Chi lo riceve sceglie da sé i propri casi. Il codice non scade e puoi stamparlo come un bel buono regalo.', schN: 'Buono per {n} casi', schKl: 'A scelta, anche tra i casi che devono ancora uscire', schMein: 'I miei buoni', schNix: 'Al momento i buoni non sono in vendita. Riprova più tardi.',
    fertT: 'Il tuo buono è pronto', fertX: 'Con questo codice, la persona a cui lo regali può scegliere {n} casi. Dallo solo a lei.', fertMail: 'Ti abbiamo mandato il codice anche per e-mail.', fertApp: 'Conserva bene il codice. Ti conviene stampare o inviare subito il buono.', gest: 'Personalizza e stampa il buono', kop: 'Copia il codice', kopOk: 'Copiato', zu: 'Chiudi'},
  es: {laden: 'Comprar casos', ladenK: 'Comprar', ladenN: 'Quedan {n}', ladX: 'El acto I es gratis en todos los casos. Aquí desbloqueas casos completos.', wahlKl2: 'Con un paquete, eliges los casos después de la compra, enseguida o más adelante.', einz: 'Un solo caso', ladAlle: 'Ya tienes todos los casos. Los nuevos aparecerán aquí.', gekauft: 'Gracias por tu compra.', dabei1: 'Este caso ya está desbloqueado.', paketDa: 'Tu paquete está listo', auf: 'A jugar',
    wahl: '{n} casos a tu elección', wahlKl: 'Este caso y {m} más, que eliges después de la compra', ohneS: 'sin voz en directo, que puedes añadir después en cada caso', mit: 'Desbloquear con tu paquete', mitKl: 'Aún quedan {n} en tu paquete', mitX: 'Todavía te quedan casos en tu paquete. Este ya no te cuesta nada.',
    waehl: 'Elige tus casos', waehlX: 'Puedes elegir {n} más, ahora o más adelante. Lo que no elijas hoy sigue siendo tuyo y no caduca.', waehl1: 'Puedes elegir un caso más, ahora o más adelante. No caduca.', los: 'Desbloquear', schon: 'ya desbloqueado', imGut: 'en este vale', mehr: 'Elegir más casos (quedan {n})', ok: 'Desbloqueado. ¡Suerte con la investigación!',
    ein: 'Canjear un vale', codeT: 'Canjear un código', codeF: '¿Tienes un código? Canjéalo aquí', einX: 'Escribe el código de tu vale o tu código de desbloqueo. No necesitas cuenta ni dirección de correo.', feld: 'Tu código', weiter: 'Continuar', gutT: 'Tu regalo: {n} casos criminales', einsT: 'Elige tu caso', einsX: 'Un caso es tuyo, completo y gratis. Elígelo y toca «Desbloquear». Después ya no podrás cambiarlo.', einsA: 'Tu caso ya está elegido. También puedes desbloquearlo en este dispositivo.', einsG: 'tu caso', gutAlle: 'Los casos de este vale ya están elegidos. También puedes desbloquearlos en este dispositivo.', hier: 'Desbloquear en este dispositivo', dabei: 'Este vale ya está canjeado por completo en este dispositivo.',
    falsch: 'Este código no existe. Compruébalo de nuevo.', erst: 'Este vale ya no es válido porque se reembolsó la compra.', vielG: 'No quedan tantos casos. Elige de nuevo.', da: 'Este caso ya está desbloqueado en este dispositivo. Elige otro.', nix: 'Elige al menos un caso.', gvoll: 'Este vale ya está activo en 3 dispositivos. Libera uno para continuar aquí. El dispositivo liberado pierde el acceso.',
    schR: 'Válido solo para Truth Files, en la app y en el navegador, en un máximo de 3 dispositivos. Sin valor monetario, no se canjea por dinero.', sch: 'Regalar un juego de detectives', schX: 'Compras un código. La persona que lo recibe elige sus propios casos. El código no caduca y puedes imprimirlo como un bonito vale regalo.', schN: 'Vale para {n} casos', schKl: 'A elegir, incluidos los casos que aún están por salir', schMein: 'Mis vales', schNix: 'Ahora mismo no hay vales a la venta. Inténtalo más tarde.',
    fertT: 'Tu vale está listo', fertX: 'Con este código, la persona a quien se lo regales puede elegir {n} casos. Compártelo solo con ella.', fertMail: 'También te enviamos el código por correo.', fertApp: 'Guarda bien el código. Lo mejor es imprimir o enviar el vale ahora mismo.', gest: 'Diseñar e imprimir el vale', kop: 'Copiar código', kopOk: 'Copiado', zu: 'Cerrar'},
};
const fuell = (x, o) => String(x).replace(/\{([a-z])\}/g, (g, k) => (o[k] == null ? g : o[k]));
const wahlPreis = (n, sp) => (sp === 'en' ? WAHLP[n].preisEn : WAHLP[n].preis);
const nameVon = (f, sp) => (NAMEN[f] ? NAMEN[f][sp] || NAMEN[f].de : f);
// Ein TF-Code? Alles andere (Google-Prüfer, Presse) geht weiter an /pruefer.
// Kurze Freischaltcodes (TF-, vier, sechs Zeichen) sind genauso lang wie ein Gutscheincode ohne „TF-“ und dürfen nicht dafür gehalten werden.
function kurzCode(x){ return /^\s*TF-?[A-Z0-9]{4}-?[A-Z0-9]{6}\s*$/i.test(String(x || '')); }
function tfCode(x){ if (kurzCode(x)) return ''; const c = String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^TF(?=.{12}$)/, ''); return /^[A-HJKMNP-Z2-9]{12}$/.test(c) ? 'TF-' + c.match(/.{4}/g).join('-') : ''; }
const ladeL = (k, sonst) => { try { const j = JSON.parse(localStorage.getItem(k) || 'null'); return j == null ? sonst : j; } catch (e) { return sonst; } };
const legL = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return localStorage.getItem(k) === JSON.stringify(v); } catch (e) { return false; } };
let bezahltG = null, paketStandMem = null;   // eben gekaufter Gutschein {code, n, app} und Stand des Pakets, für die Danke-Seite und falls das Gerät nicht speichern kann
function paketMerken(p){ if (!p) return; paketStandMem = p.frei || 0; if (p.frei > 0) legL('tf_paket', {frei: p.frei}); else { try { localStorage.removeItem('tf_paket'); } catch (e) {} } try { window.dispatchEvent(new Event('tf-paket')); } catch (e) {} }
const gutscheine = () => { const l = ladeL('tf_gutscheine', []); return Array.isArray(l) ? l.filter(x => x && tfCode(x.code)) : []; };
function gutscheinMerken(g){ if (!g || !tfCode(g.code)) return false; const l = gutscheine(); if (l.some(x => x.code === g.code)) return true; return legL('tf_gutscheine', l.concat([{code: g.code, n: g.n, t: Date.now()}])); }
async function kassePost(weg, daten){
  const r = await mitFrist(KASSE + weg, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({...daten, spieler: spieler()})}, 20000), d = await r.json().catch(() => ({}));
  return d && typeof d === 'object' ? d : {};
}
// Wie viele Fälle sind im Paket dieses Geräts noch frei? Gefragt wird nur, wenn es ein Paket gab. Ohne Antwort gilt der letzte Stand.
async function paketFrei(){
  const m = ladeL('tf_paket', null), alt = (m && m.frei) || paketStandMem || 0; if (!alt) return 0;
  try { const r = await mitFrist(KASSE + '/pakete?spieler=' + spieler(), {}, 8000), d = await r.json(); if (r.ok && d && d.ok){ paketMerken({frei: d.frei}); return d.frei; } } catch (e) {}
  return alt;
}
// Fälle aus Paket (ohne code) oder Gutschein einlösen und im Gerät merken.
async function faelleHolen(faelle, code, frei){
  const d = await kassePost('/paket/einloesen', {faelle, ...(code ? {code} : {}), ...(frei ? {frei} : {})});
  const dabei = (d.web || []).concat(d.play || []);
  if (dabei.length){ passWeg(); merken(d.web || [], 0, 'paket', []); if ((d.play || []).length) merken(d.play, 0, 'play', []); }
  if (typeof d.frei === 'number') paketMerken({frei: code ? Math.max(d.frei, paketStandMem || 0) : d.frei});
  return d;
}
// Was wird gerade verkauft? {wahl:[3,5,6], geschenk:[3,5]} aus der Kasse; in der Store-App nur, was auch Google Play liefert.
let playPk = null;
async function paketAngebot(){
  await zusatzAn(); const a = angebotStand || {wahl: [], geschenk: []};
  if (!STORE) return {...a, preis: {}};
  const d = await play(); if (!d) return {wahl: [], geschenk: [], preis: {}};
  if (!playPk){
    const m = {};
    for (const ids of [PLAY_WAHL[3], PLAY_WAHL[5], PLAY_WAHL[6], [PLAY_GESCHENK[3]], [PLAY_GESCHENK[5]]]){ try { (await d.getDetails(ids)).forEach(x => { m[x.itemId] = new Intl.NumberFormat(document.documentElement.lang || 'de', {style: 'currency', currency: x.price.currency}).format(Number(x.price.value)); }); } catch (e) {} }
    if (Object.keys(m).length) playPk = m;
  }
  const m = playPk || {};
  // Jedes Paketprodukt lässt sich je Google-Konto nur einmal kaufen: das nächste freie nehmen. Ohne verlässliche Kaufliste kein Angebot.
  let hatte = null; try { const l = await d.listPurchases(); if (Array.isArray(l)) hatte = l.map(x => x.itemId); } catch (e) {}
  const sku = {}, preis = {}; [3, 5, 6].forEach(n => { const k = hatte && PLAY_WAHL[n].find(x => m[x] && !hatte.includes(x)); if (k){ sku[n] = k; preis['wahl' + n] = m[k]; } if (PLAY_GESCHENK[n] && m[PLAY_GESCHENK[n]]) preis['geschenk' + n] = m[PLAY_GESCHENK[n]]; });
  return {wahl: a.wahl.filter(n => sku[n]), geschenk: a.geschenk.filter(n => preis['geschenk' + n]), sku, preis};
}
function paketKaufen(art, n, lang, fall){
  wegMerken(art === 'geschenk' ? ['geschenk'] : [fall], []);
  const u = new URL(KASSE + '/kauf/' + art + n); u.searchParams.set('spieler', spieler()); u.searchParams.set('lang', lang); if (fall) u.searchParams.set('fall', fall);
  location.href = mitPartner(u).toString();
}
// Google Play: Ein Gutschein wird erst verbraucht, wenn sein Code sicher im Gerät liegt. Bricht es vorher ab, bringt der nächste Start denselben Code.
async function gutscheinSichern(d, token){
  if (!d || !d.geschenk) return;
  bezahltG = {...d.geschenk, app: 1};
  if (!gutscheinMerken(d.geschenk)) return;
  try { const s = await play(); if (s && typeof s.consume === 'function') await s.consume(token); } catch (e) {}
}
const gutUrl = (g, sp) => GENERATOR + '#code=' + g.code + '&n=' + g.n + '&l=' + sp;
const codeKasten = c => `<p class="tfkc" translate="no" style="font:700 clamp(17px,5.6vw,23px)/1.2 Inter,system-ui,sans-serif;letter-spacing:.05em;white-space:nowrap;text-align:center;border:1px solid #c9a25c;border-radius:10px;padding:16px 6px;margin:0 0 14px;color:#efe6d4;background:#0b0908;user-select:all;-webkit-user-select:all">${esc(c)}</p>`;
function kopierer(b, code, P){ b.addEventListener('click', async () => { let ok = false; try { await navigator.clipboard.writeText(code); ok = true; } catch (e) { try { const k = b.closest('.tfkb,main').querySelector('.tfkc'), r = document.createRange(); r.selectNodeContents(k); const w = getSelection(); w.removeAllRanges(); w.addRange(r); ok = document.execCommand('copy'); } catch (x) {} } if (ok){ b.textContent = P.kopOk; setTimeout(() => { b.textContent = P.kop; }, 2500); } }); }
// Schlichtes Blatt mit Tastaturbedienung wie die Schranke. → {w, zu, msg}
function blattAuf(titel, innen, beimZu){
  stil(); const vorher = document.activeElement, w = document.createElement('div'); w.className = 'tfk'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'tfkTitel2');
  w.innerHTML = `<div class="tfkb" tabindex="-1"><h2 id="tfkTitel2">${esc(titel)}</h2>${innen}<p class="tfkm" aria-live="polite"></p><div class="tfkg"></div></div>`;
  const weg = () => { document.removeEventListener('keydown', tasten, true); w.remove(); try { if (vorher && vorher.focus && document.contains(vorher)) vorher.focus(); } catch (e) {} }, zu = () => { weg(); if (beimZu) beimZu(); };
  const tasten = ev => {
    if (!document.contains(w)) return;
    if (ev.key === 'Escape'){ ev.preventDefault(); ev.stopPropagation(); zu(); return; }
    if (ev.key !== 'Tab') return;
    const f = [...w.querySelectorAll('button,input,a[href]')].filter(x => !x.disabled && x.offsetParent !== null); if (!f.length) return;
    if (!w.contains(document.activeElement)){ ev.preventDefault(); f[0].focus(); } else if (ev.shiftKey && document.activeElement === f[0]){ ev.preventDefault(); f[f.length - 1].focus(); } else if (!ev.shiftKey && document.activeElement === f[f.length - 1]){ ev.preventDefault(); f[0].focus(); }
  };
  document.addEventListener('keydown', tasten, true); document.body.appendChild(w); ganz(w);
  w.querySelectorAll('.zu').forEach(b => b.addEventListener('click', zu)); try { w.querySelector('.tfkb').focus({preventScroll: true}); } catch (e) {}
  return {w, zu, weg, msg: w.querySelector('.tfkm'), geraete: w.querySelector('.tfkg')};
}
const grundP = (P, L, d) => ({code_unbekannt: P.falsch, erstattet: P.erst, zu_viele: P.vielG, schon_da: P.da, freigaben_voll: L.gfreiVoll, zu_oft: L.zuOft}[d && d.grund] || L.fehler);
// Fälle auswählen: aus dem eigenen Paket oder, mit code und stand, aus einem Gutschein. onFrei(neueFälle) nach Erfolg.
function wahlBlatt(o){
  const sp = sprache(o.lang), P = TP[sp], L = T[sp], st = o.stand || {frei: o.frei, faelle: []}, code = o.code || '', max = st.frei, alt = st.faelle || [], hier = code && alt.length && !st.dabei;
  const alleF = Object.keys(FUER), offen = alleF.filter(f => !hat(f) && !alt.includes(f));
  const zeile = f => { const im = alt.includes(f), da = !im && hat(f); return `<label class="tfkz" style="text-align:left${im || da ? ';opacity:.6;cursor:default' : ''}"><input type="checkbox" value="${f}"${im || da ? ' checked disabled' : ''}><span><b>${esc(fallName(L, f))}: ${esc(nameVon(f, sp))}</b>${im || da ? `<small>${esc(im ? (code && st.n === 1 ? P.einsG : P.imGut) : P.schon)}</small>` : ''}</span></label>`; };
  const eins = code && st.n === 1;   // Testspieler: ein Code, ein Fall nach Wahl
  const text = eins ? (max ? P.einsX : st.dabei ? P.dabei1 : P.einsA) : code && !max ? (st.dabei ? P.dabei : P.gutAlle) : max === 1 ? P.waehl1 : fuell(P.waehlX, {n: max});
  const b = blattAuf(eins ? (max ? P.einsT : P.auf) : code ? fuell(P.gutT, {n: st.n}) : P.waehl, `${o.dank ? `<p class="tfkt" style="color:#e8c27a;margin-bottom:8px">${esc(o.dank)}</p>` : ''}<p class="tfkt">${esc(text)}</p>${alleF.filter(f => max || alt.includes(f)).map(zeile).join('')}${(max && offen.length) || hier ? `<button type="button" class="tfkk lo" style="justify-content:center"><span style="text-align:center">${esc(max && !hier ? P.los : max ? P.los : P.hier)}</span></button>` : ''}<div class="tfkl"><span></span><button type="button" class="sp zu">${esc((max && offen.length) || hier ? L.spaeter : P.zu)}</button></div>`, o.onSpaeter);
  const an = () => [...b.w.querySelectorAll('.tfkz input:checked:not(:disabled)')].map(x => x.value), lo = b.w.querySelector('.lo');
  b.w.querySelectorAll('.tfkz input:not(:disabled)').forEach(x => x.addEventListener('change', () => { b.msg.textContent = ''; const voll = an().length >= max; b.w.querySelectorAll('.tfkz input:not(:checked)').forEach(y => { y.disabled = voll; }); }));
  if (!code && offen.length <= max) b.w.querySelectorAll('.tfkz input:not(:disabled)').forEach(x => { x.checked = true; });
  if (o.vor){ const x = b.w.querySelector(`.tfkz input[value="${o.vor}"]:not(:disabled)`); if (x){ x.checked = true; x.dispatchEvent(new Event('change')); } }
  const los = async kenn => {
    const f = an(); if (!f.length && !hier){ b.msg.textContent = P.nix; return; }
    b.msg.textContent = L.warte; lo.disabled = true; let d = null;
    try { d = await faelleHolen(f, code, kenn); } catch (e) {}
    lo.disabled = false; b.geraete.innerHTML = '';
    if (d && d.ok){
      b.msg.textContent = ungespeichert ? L.voll : P.ok; lo.disabled = true; zaehl(code ? 'Gutschein eingelöst' : 'Paketfall gewählt', f.join(' ') || 'Gerät');
      setTimeout(() => { b.weg(); if (o.onFrei) o.onFrei(code ? (d.web || []) : f, d); }, ungespeichert ? 5000 : 900); return;
    }
    if (d && d.grund === 'geraete_voll'){
      b.msg.textContent = P.gvoll;
      b.geraete.innerHTML = (d.geraete || []).map(x => `<button type="button" data-nr="${Number(x.nr)}" data-kenn="${esc(x.kennung)}">${esc(L.gfrei.replace('{n}', x.nr).replace('{d}', new Date(x.seit * 1000).toLocaleDateString(sp === 'en' ? 'en-GB' : sp, {day: 'numeric', month: 'short'})))}</button>`).join('');
      b.geraete.querySelectorAll('button').forEach(x => x.addEventListener('click', () => los(x.dataset.kenn))); return;
    }
    // Ein anderes Gerät war schneller: Es wurde nichts gebucht. Blatt mit dem neuen Stand zeigen, damit man richtig neu wählen kann.
    if (d && d.grund === 'zu_viele'){
      let st2 = null; try { st2 = code ? await kassePost('/paket', {code}) : {frei: d.frei, faelle: []}; } catch (e) {}
      if (st2 && (!code || st2.ok)){ b.weg(); wahlBlatt({...o, stand: st2, frei: st2.frei, vor: null, meldung: P.vielG}); return; }
    }
    b.msg.textContent = grundP(P, L, d);
  };
  if (o.meldung) b.msg.textContent = o.meldung;
  if (lo) lo.addEventListener('click', () => los());
}
// Gutschein einlösen: Code eingeben (oder gleich mitgegeben), dann Fälle wählen.
async function gutscheinBlatt(o){
  o = o || {}; const sp = sprache(o.lang), P = TP[sp], L = T[sp], weiter = async (code, msg) => {
    if (!code){ if (msg) msg.textContent = P.falsch; return false; }
    if (msg) msg.textContent = L.warte;
    let d = null; try { d = await kassePost('/paket', {code}); } catch (e) {}
    if (!d || !d.ok){ if (msg) msg.textContent = grundP(P, L, d); return grundP(P, L, d); }
    if (d.n === 1 && !d.frei && d.dabei && (d.faelle || []).every(hat)){ offenBlatt(d.faelle, sp, SEITE ? () => {} : null); return true; }
    wahlBlatt({...o, code, stand: d}); return true;
  };
  let meldung = '', vor = tfCode(o.code);
  if (o.code){ const r = await weiter(vor); if (r === true) return; meldung = r || P.falsch; vor = vor || String(o.code).slice(0, 24); }
  const b = blattAuf(P.codeT, `<p class="tfkt">${esc(P.einX)}</p><div class="tfkw on"><input type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" placeholder="${esc(P.feld)}" aria-label="${esc(P.feld)}" value="${esc(vor)}"><button type="button">${esc(P.weiter)}</button></div><div class="tfkl"><span></span><button type="button" class="sp zu">${esc(P.zu)}</button></div>`, o.onSpaeter);
  b.msg.textContent = meldung;
  const feld = b.w.querySelector('input'), k = b.w.querySelector('.tfkw button'), go = async () => {
    const roh = feld.value.trim(); if (!roh) return; k.disabled = true;
    // Ein anderer Freischaltcode (Google-Prüfer, Presse) landet nicht in der Sackgasse, sondern geht seinen eigenen Weg.
    if (!tfCode(roh) && (kurzCode(roh) || !/^TF/i.test(roh)) && /^[A-Z0-9-]{8,40}$/i.test(roh)){ b.msg.textContent = L.warte; try { const da = await codeEinloesen(roh); if (da.length){ b.weg(); hinweis(L.ok, 5000); if (o.onFrei) o.onFrei(da); return; } b.msg.textContent = P.falsch; } catch (e) { b.msg.textContent = L.fehler; } k.disabled = false; return; }
    if ((await weiter(tfCode(roh), b.msg)) === true) b.weg(); k.disabled = false;
  };
  k.addEventListener('click', go); feld.addEventListener('keydown', ev => { if (ev.key === 'Enter'){ ev.preventDefault(); go(); } }); feld.focus();
}
function gutscheinFertig(g, sp){
  const P = TP[sp], b = blattAuf(P.fertT, `<p class="tfkt">${esc(fuell(P.fertX, {n: g.n}))}</p>${codeKasten(g.code)}<p class="tfkf">${esc(g.app ? P.fertApp : P.fertMail)}</p><a class="tfkk" style="text-decoration:none" href="${esc(gutUrl(g, sp))}"><span>${esc(P.gest)}</span></a><button type="button" class="tfkk zwei ko"><span>${esc(P.kop)}</span></button><div class="tfkl"><span></span><button type="button" class="sp zu">${esc(P.zu)}</button></div>`);
  kopierer(b.w.querySelector('.ko span'), g.code, P);
}
// Krimispiel verschenken: Gutschein kaufen, im Browser über Stripe, in der Store-App über Google Play.
async function schenken(o){
  o = o || {}; const sp = sprache(o.lang), P = TP[sp], L = T[sp], a = await paketAngebot(), meine = gutscheine();
  const knopf = (n, i) => `<button type="button" class="tfkk${i ? ' zwei' : ''}" data-g="${n}"><span>${esc(fuell(P.schN, {n}))}<small>${esc(P.schKl)}</small></span><b>${esc(STORE ? a.preis['geschenk' + n] : wahlPreis(n, sp))}</b></button>`;
  const b = blattAuf(P.sch, `<p class="tfkt">${esc(a.geschenk.length ? P.schX : P.schNix)}</p>${a.geschenk.map(knopf).join('')}${a.geschenk.length ? partnerPlatz() : ''}${a.geschenk.length ? `<p class="tfkf">${esc(P.schR)}</p><p class="tfkf">${esc(L.zEinmal)} ${esc(STORE ? L.play : L.web)}.</p>` : ''}${meine.length ? `<p class="tfkf" style="margin-bottom:6px">${esc(P.schMein)}</p><div class="tfkg" style="margin:0 0 12px">${meine.slice(-6).reverse().map(g => `<button type="button" data-c="${esc(g.code)}">${esc(g.code)}</button>`).join('')}</div>` : ''}<div class="tfkl"><button type="button" class="ei">${esc(P.ein)}</button><button type="button" class="sp zu">${esc(P.zu)}</button></div>`);
  partnerFeld(b.w, sp);
  zaehl('Verschenken geöffnet', STORE ? 'Play' : 'Web');
  b.w.querySelectorAll('[data-c]').forEach(x => x.addEventListener('click', () => { const g = meine.find(y => y.code === x.dataset.c); b.weg(); gutscheinFertig({...g, app: 1}, sp); }));
  b.w.querySelector('.ei').addEventListener('click', () => { b.weg(); gutscheinBlatt({lang: sp}); });
  b.w.querySelectorAll('[data-g]').forEach(x => x.addEventListener('click', async () => {
    const n = Number(x.dataset.g); b.msg.textContent = L.warte; zaehl('Kauf begonnen', 'Gutschein ' + n);
    if (!STORE) return paketKaufen('geschenk', n, sp);
    bezahltG = null;
    try { await playKaufen(PLAY_GESCHENK[n]); } catch (e) { b.msg.textContent = e && e.name === 'AbortError' ? '' : e && e.message === 'ausstehend' ? L.offen : L.fehler; return; }
    if (bezahltG){ const g = bezahltG; b.weg(); gutscheinFertig(g, sp); } else b.msg.textContent = L.fehler;
  }));
}
// Nach der Auswahl in App und Laden: Was ist jetzt offen, und wie kommt man hin? weiter = zurück ins laufende Spiel.
function offenBlatt(faelle, sp, weiter){
  const P = TP[sp], fs = faelle.filter(f => FUER[f]).sort(), hier = weiter && SEITE && hat(SEITE); if (!fs.length){ if (weiter) weiter(); return; }
  const adr = f => (f === 'fall1' ? '/spiel.html' : '/' + f + '/') + '?lang=' + sp + (STORE ? '&quelle=app' : '');
  blattAuf(P.auf, (hier ? `<button type="button" class="tfkk zu"><span>${esc(P.weiter)}<small>${esc(nameVon(SEITE, sp))}</small></span></button>` : '')
    + fs.filter(f => !hier || f !== SEITE).map((f, i) => `<a class="tfkk${i || hier ? ' zwei' : ''}" style="text-decoration:none" href="${esc(adr(f))}"><span>${esc(nameVon(f, sp))}<small>${esc(fallName(T[sp], f))}</small></span></a>`).join('')
    + (paketStandMem ? `<p class="tfkf">${esc(paketStandMem === 1 ? P.waehl1 : fuell(P.waehlX, {n: paketStandMem}))}</p>` : '')
    + `<div class="tfkl"><span></span><button type="button" class="sp zu">${esc(P.zu)}</button></div>`, weiter);
}
// ---------- Laden: „Fälle kaufen“, von überall erreichbar (data-tf-kaufen) ----------
// Pakete, einzelne Fälle, Gutscheine und „Schon gekauft“ auf einem Blatt. Sind in einem Paket noch Fälle frei, steht deren Auswahl ganz oben.
async function laden(o){
  o = o || {}; const sp = sprache(o.lang), P = TP[sp], L = T[sp], en = sp === 'en', fertig = () => { if (o.onFrei) o.onFrei(); };
  const w0 = blattAuf(P.laden, `<p class="tfkt">${esc(L.warte)}</p><div class="tfkl"><span></span><button type="button" class="sp zu">${esc(L.spaeter)}</button></div>`);
  if (offene().length) await offenePruefen();
  if (wahlFehlt()) await nachsehen(true);
  const kl = klaerung(), wartet = offene().some(x => !x.ok) || !!(kl && kl.id && !kl.teil), playWeg = STORE && !(await play());
  const pr = (STORE && !playWeg && await playPreise()) || {}, ang = await paketAngebot(), pfrei = await paketFrei();
  if (!w0.w.isConnected) return;
  w0.weg();
  const alleF = Object.keys(FUER), offen = alleF.filter(f => !hat(f)), wahl = playWeg || wartet ? [] : ang.wahl.filter(n => n <= offen.length).reverse();
  const preis = f => STORE ? pr[FUER[f]] || '' : en ? PRODUKTE[FUER[f]].preisEn : PRODUKTE[FUER[f]].preis;
  const pakete = wahl.map((n, i) => { const st = wahlStatt(n, hat('fall1') ? 'fall2' : 'fall1', en);   // verglichen wird mit dem, was die günstigsten Fälle einzeln kosten
    return `<button type="button" class="tfkk${i || pfrei ? ' zwei' : ''}" data-w="${n}"><span>${esc(fuell(P.wahl, {n}))}${STORE ? '' : ` <i class="tfkr">−${st.spar}${en ? '' : ' '}%</i>`}${STORE ? '' : `<small>${esc(L.statt.replace('{p}', st.statt.replace(' ', '\u00a0')))}</small>`}</span><b>${esc(STORE ? ang.preis['wahl' + n] : wahlPreis(n, sp))}</b></button>`; }).join('');
  const einzeln = playWeg ? '' : alleF.map(f => `<button type="button" class="tfkk zwei" data-f="${f}"${hat(f) ? ' disabled' : ''} style="padding:11px 16px;margin-bottom:8px"><span>${esc(nameVon(f, sp))}<small>${esc(fallName(L, f))}${hat(f) ? ' · ' + esc(P.schon) : ''}</small></span>${hat(f) ? '<b aria-hidden="true">✓</b>' : `<b>${esc(preis(f))}</b>`}</button>`).join('');
  const text = !offen.length ? P.ladAlle : wartet ? (kl && kl.id ? klaerText(kl) : L.pruef) : P.ladX + (pakete ? ' ' + P.wahlKl2 : '');
  const b = blattAuf(P.laden, `<p class="tfkt">${esc(text)}</p><div class="tfkl" style="margin:-4px 0 16px"><button type="button" class="ei" style="padding:8px 0;text-align:left">${esc(P.codeF)}</button></div>`
    + (pfrei && offen.length ? `<button type="button" class="tfkk pw"><span>${esc(P.waehl)}<small>${esc(fuell(P.mitKl, {n: pfrei}))}</small></span></button>` : '')
    + (playWeg ? `<p class="tfkt">${esc(L.playWeg)}</p><button type="button" class="tfkk nm"><span>${esc(L.nochmal)}</span></button>` : '') + pakete
    + (pakete ? `<p class="tfkf" style="margin:0 0 14px">${esc(L.einmal)} ${esc(STORE ? L.play : L.web)}.</p>` : '')
    + (!offen.length ? einzeln : einzeln ? `<h3 style="font:700 16px Inter,system-ui,sans-serif;margin:18px 0 10px;color:#c9a25c">${esc(P.einz)}</h3>${einzeln}` : '')
    + `<div class="tfkg" style="margin:14px 0 6px">${ang.geschenk.length ? `<button type="button" class="ge">${esc(P.sch)}</button>` : ''}</div>`
    + `<div class="tfkl">${offen.length && !playWeg ? `<button type="button" class="wd">${esc(L.wieder)}</button>` : '<span></span>'}<button type="button" class="sp zu">${esc(P.zu)}</button></div>`);
  zaehl('Laden geöffnet', STORE ? 'Play' : 'Web');
  const nach = neu => { fertig(); offenBlatt(neu, sp); }, an = (k, fn) => { const x = b.w.querySelector(k); if (x) x.addEventListener('click', fn); };
  const waehlen = (n, meldung) => { b.weg(); wahlBlatt({frei: n, lang: sp, onFrei: nach, dank: meldung}); };
  an('.pw', () => waehlen(pfrei)); an('.nm', () => { b.weg(); laden(o); });
  an('.ge', () => { b.weg(); schenken({lang: sp}); }); an('.ei', () => { b.weg(); gutscheinBlatt({lang: sp, onFrei: nach}); });
  an('.wd', () => { b.weg(); schranke({fall: SEITE && !hat(SEITE) ? SEITE : offen[0], lang: sp, wieder: true, quelle: 'laden', onFrei: fertig}); });
  b.w.querySelectorAll('[data-f]').forEach(x => x.addEventListener('click', () => { const f = x.dataset.f; b.weg(); schranke({fall: f, lang: sp, titel: nameVon(f, sp), text: DIREKT[sp].x, nur: true, quelle: 'laden', onFrei: () => { fertig(); offenBlatt([f], sp); }}); }));
  b.w.querySelectorAll('[data-w]').forEach(x => x.addEventListener('click', async () => {
    const n = Number(x.dataset.w); b.msg.textContent = L.warte; zaehl('Kauf begonnen', 'Laden · wahl' + n);
    if (!STORE) return paketKaufen('wahl', n, sp, '');
    try { await playKaufen(ang.sku[n]); } catch (e) { b.msg.textContent = e && e.name === 'AbortError' ? '' : e && e.message === 'ausstehend' ? L.offen : L.fehler; return; }
    waehlen(paketStandMem || n, P.gekauft);
  }));
}
// Knöpfe auf beliebigen Seiten: data-tf-schenken öffnet das Verschenken, data-tf-einloesen das Einlösen, data-tf-kaufen den Laden.
document.addEventListener('click', ev => { const x = ev.target.closest && ev.target.closest('[data-tf-schenken],[data-tf-einloesen],[data-tf-kaufen]'); if (!x) return; ev.preventDefault(); ev.stopPropagation(); if (x.hasAttribute('data-tf-schenken')) schenken({}); else if (x.hasAttribute('data-tf-kaufen')) laden({onFrei: knoepfe}); else gutscheinBlatt({onFrei: da => { knoepfe(); offenBlatt(da, sprache(), SEITE ? () => {} : null); }}); }, true);

// ---------- Kaufknopf im Spiel: auf dem Titelbild und im Archiv, von Anfang an sichtbar ----------
// Die Schranke kommt erst am Ende von Akt I. Wer den Fall gleich ganz haben will, findet hier den Knopf dazu.
const SEITE = (() => { const z = /^\/fall([23456])\//.exec(location.pathname); return z ? 'fall' + z[1] : /^\/spiel\.html/.test(location.pathname) ? 'fall1' : ''; })();
const DIREKT = {
  de: {k: 'Ganzen Fall freischalten', t: 'Ganzen Fall freischalten', x: 'Akt I spielst du gratis. Mit der Freischaltung gehört dir der Fall bis zur Auflösung, ohne Unterbrechung.', drei: 'Fall 1 bis 3 im Paket {p} · −{s} %', spar1: 'Einführungspreis bis 31.03.2027 · −40 %', heim: 'Startseite'},
  it: {"k": "Sblocca il caso completo", "t": "Sblocca il caso completo", "x": "L’Atto I è gratis. Con lo sblocco il caso è tuo fino alla soluzione, senza interruzioni.", "drei": "casi 1, 2 e 3 in pacchetto {p} · −{s}%", "spar1": "Prezzo di lancio fino al 31 marzo 2027 · −40%", "heim": "Pagina iniziale"},
  fr: {k: "Débloquer toute l’affaire", t: "Débloquer toute l’affaire", x: "L’acte I est gratuit. Une fois débloquée, l’affaire est à toi jusqu’au dénouement, sans interruption.", drei: "affaires 1 à 3 en lot {p} · −{s} %", spar1: "Prix de lancement jusqu’au 31 mars 2027 · −40 %", heim: "Accueil"},
  es: {"k": "Desbloquear el caso completo", "t": "Desbloquear el caso completo", "x": "El acto I es gratis. Al desbloquearlo, el caso es tuyo hasta la resolución, sin interrupciones.", "drei": "casos 1 a 3 en paquete {p} · −{s} %", "spar1": "Precio de lanzamiento hasta el 31 de marzo de 2027 · −40 %", "heim": "Inicio"},
  en: {k: 'Unlock the full case', t: 'Unlock the full case', x: 'Act I is free to play. Unlock the case and it is yours through to the solution, without interruption.', drei: 'Cases 1 to 3 as a bundle {p} · −{s}%', spar1: 'Introductory price until 31 March 2027 · −40%', heim: 'Home'},
};
function schenkKnoepfe(){
  const sp = sprache(), P = TP[sp], g = ((angebotStand && angebotStand.geschenk) || []).filter(n => !STORE || (playPr && playPr[PLAY_GESCHENK[n]]));
  if (!g.length){ document.querySelectorAll('[data-tfk-schenk],[data-tfk-schenkbox]').forEach(x => x.remove()); return; }
  const lib = document.getElementById('tLib'), gb = document.querySelector('#home .gbox');
  const setz = (wo, art, klasse, klein, stil) => {
    let b = document.querySelector(`[data-tfk-schenk="${art}"]`);
    if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = klasse; b.setAttribute('data-tfk-schenk', art); b.setAttribute('data-tf-schenken', ''); if (stil) b.style.cssText = stil; wo(b); }
    if (b.getAttribute('data-t') !== P.sch + klein){ b.setAttribute('data-t', P.sch + klein); b.textContent = P.sch; if (klein){ const k = document.createElement('small'); k.style.display = 'block'; k.textContent = klein; b.appendChild(k); } }
  };
  if (lib) setz(b => lib.insertAdjacentElement('afterend', b), 'titel', 'tlink', '');
  if (!gb) return;
  let box = document.querySelector('[data-tfk-schenkbox]');
  if (!box){ box = document.createElement('div'); box.setAttribute('data-tfk-schenkbox', ''); box.style.cssText = 'display:grid;gap:4px;margin:14px 0 6px;max-width:420px'; box.innerHTML = '<button type="button" class="tlink" data-tf-einloesen></button>'; gb.insertAdjacentElement('beforebegin', box); }
  const ei = box.querySelector('[data-tf-einloesen]'); if (ei.textContent !== P.ein) ei.textContent = P.ein;
  setz(b => box.prepend(b), 'archiv', 'btn', g.map(n => fuell(P.schN, {n})).join(' · '), 'flex-direction:column;gap:2px;width:100%');
}
// Der Knopf „Fälle kaufen“; sind noch Fälle aus einem Paket frei, sagt er das und leuchtet golden.
function ladenKnopf(nach, stil){
  if (!nach) return;
  const P = TP[sprache()], m = ladeL('tf_paket', null), frei = (m && m.frei) || paketStandMem || 0, t = frei ? fuell(P.ladenN, {n: frei}) : innerWidth < 380 && P.laden.length + nach.textContent.length > 26 ? P.ladenK : P.laden;
  let b = nach.nextElementSibling; if (!b || !b.hasAttribute('data-tfk-laden')){ b = document.createElement('button'); b.type = 'button'; b.setAttribute('data-tfk-laden', ''); b.setAttribute('data-tf-kaufen', ''); nach.insertAdjacentElement('afterend', b); }
  if (b.textContent !== t) b.textContent = t;
  b.title = frei ? P.waehl : P.laden; b.setAttribute('aria-label', b.title + (frei ? ': ' + t : ''));
  b.style.cssText = stil + 'cursor:pointer;' + (frei ? 'background:#c9a25c;color:#1a120b;border-color:#c9a25c;' : 'border-color:rgba(201,162,92,.7);');
  if (/absolute/.test(stil)){
    // Quer am Handy ist über dem Schriftzug wenig Platz: beide Knöpfe flacher und höher.
    const quer = innerHeight < 430; nach.style.padding = b.style.padding = quer ? '5px 12px' : '8px 14px'; nach.style.top = quer ? 'calc(5px + env(safe-area-inset-top))' : 'calc(10px + env(safe-area-inset-top))';
    b.style.top = nach.style.top; b.style.left = 14 + (nach.offsetWidth || 104) + 8 + 'px'; }
}
function knoepfe(){
  if (!SEITE || !document.body) return;
  schenkKnoepfe();
  const sp = sprache(), D = DIREKT[sp];
  // Gut sichtbarer Weg zurück zur Startseite: oben links auf dem Titelbild und im Archiv.
  const hl = document.querySelector('a[data-legal="home"]'), heim = (hl && hl.getAttribute('href')) || '/' + sp + '/';
  const zurueck = (eltern, stil) => {
    if (!eltern) return;
    let a = eltern.querySelector(':scope > [data-tfk-heim]');
    if (!a){ a = document.createElement('a'); a.setAttribute('data-tfk-heim', ''); a.style.cssText = stil; eltern.insertAdjacentElement('afterbegin', a); }
    if (a.getAttribute('href') !== heim) a.href = heim;
    if (a.textContent !== '‹ ' + D.heim) a.textContent = '‹ ' + D.heim;
  };
  const HS = 'z-index:6;color:#efe6d4;font:600 14.5px Inter,system-ui,sans-serif;text-decoration:none;background:rgba(11,9,8,.55);border:1px solid rgba(238,228,210,.28);border-radius:20px;padding:8px 14px;line-height:1.2;';
  zurueck(document.getElementById('title'), HS + 'position:absolute;left:14px;top:calc(10px + env(safe-area-inset-top))');
  zurueck(document.querySelector('#home .sec'), HS + 'display:inline-block;margin:0 0 14px');
  // Fester, ruhiger Platz zum Kaufen: neben „Startseite“ auf dem Titelbild und im Archiv. Im laufenden Fall bleibt es still.
  ladenKnopf(document.querySelector('#title > [data-tfk-heim]'), HS + 'position:absolute;');
  ladenKnopf(document.querySelector('#home .sec > [data-tfk-heim]'), HS + 'display:inline-block;margin:0 0 14px 10px;');
  // Im Archiv: Ist der Fall gekauft, liegt ein Stempel schräg oben rechts auf der Fallkarte (statt des gelben Schildchens).
  const karte = document.querySelector('#home #case1');
  if (karte){
    let st = karte.querySelector('[data-tfk-stempel]'); const bd = karte.querySelector('.badge'), wort = sp === 'en' ? 'Unlocked' : sp === 'fr' ? 'Débloqué' : sp === 'it' ? 'Sbloccato' : sp === 'es' ? 'Desbloqueado' : 'Freigeschaltet';
    if (hat(SEITE)){
      if (!st){ st = document.createElement('span'); st.setAttribute('data-tfk-stempel', ''); st.style.cssText = 'position:absolute;top:20px;right:12px;z-index:2;pointer-events:none;white-space:nowrap;font:900 14px/1 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#2f8a47;border:3px double #2f8a47;border-radius:4px;padding:7px 10px 6px;background:rgba(243,234,216,.93);box-shadow:0 6px 18px rgba(0,0,0,.45);transform:rotate(9deg)'; karte.appendChild(st); }
      if (st.textContent !== wort) st.textContent = wort;
      if (bd && /^(Freigeschaltet|Unlocked|Débloquée?|Sbloccato)$/.test(bd.textContent.trim()) && bd.style.display !== 'none') bd.style.display = 'none';
    } else { if (st) st.remove(); if (bd && bd.style.display === 'none') bd.style.display = ''; }
  }
  const da = document.querySelectorAll('[data-tfk-direkt],[data-tfk-wieder]'), dz = document.querySelectorAll('[data-tfk-stimme]');
  if (hat(SEITE)){
    da.forEach(x => x.remove());
    // Fall gekauft: Knopf „Live-Stimme dazukaufen“, solange der Zusatz verkauft wird und hier noch fehlt (in der Store-App ohne Preis).
    if (zusatzStand !== true || hatStimme(SEITE) || (STORE && !(playPr && playPr[PLAY_STIMME[SEITE]]))){ dz.forEach(x => x.remove()); return; }
    const zt = T[sp].zKnopf, zk = T[sp].zKnopfX + (STORE ? '' : ' · ' + (sp === 'en' ? ZUSATZ.fall.preisEn : ZUSATZ.fall.preis).replace(' ', '\u00a0'));
    const setzS = (nach, stil) => {
      if (!nach || !nach.parentNode) return;
      let b = nach.parentNode.querySelector('[data-tfk-stimme]');
      if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost grp2'; b.setAttribute('data-tfk-stimme', ''); b.style.cssText = 'border-color:rgba(201,162,92,.75);' + stil; nach.insertAdjacentElement('afterend', b); }
      if (b.getAttribute('data-t') !== zt + '|' + zk){ b.setAttribute('data-t', zt + '|' + zk); b.textContent = ''; const h = document.createElement('span'), k = document.createElement('small'); h.style.display = k.style.display = 'block'; h.textContent = zt; k.textContent = zk; b.appendChild(h); b.appendChild(k); ganz(b); }
    };
    setzS(document.getElementById('tGo'), '');
    setzS(document.querySelector('#home #case1'), 'width:100%;margin-top:12px');
    return;
  }
  dz.forEach(x => x.remove());
  const p = PRODUKTE[FUER[SEITE]], en = sp === 'en';
  const haupt = D.k + (STORE ? '' : ' · ' + (en ? p.preisEn : p.preis).replace(' ', '\u00a0'));
  const fest = t => t.replace(/ /g, '\u00a0');
  const klein = STORE ? '' : [SEITE === 'fall1' && einfGilt() ? fest(D.spar1) : '', angebotStand && angebotStand.wahl.includes(3) ? (Object.keys(FUER).filter(f => !hat(f)).length < 3 ? '' : fest(fuell(TP[sp].wahl, {n: 3}) + ' · ' + wahlPreis(3, sp))) : !ALLE.includes(SEITE) || ALLE.some(hat) ? '' : fest(D.drei.replace('{p}', en ? PRODUKTE.paket3.preisEn : PRODUKTE.paket3.preis).replace('{s}', einzel3()[2]))].filter(Boolean).join('\n');
  const setzen = (nach, stil) => {
    if (!nach || !nach.parentNode) return;
    let b = nach.parentNode.querySelector('[data-tfk-direkt]');
    if (!b){ b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost grp2'; b.setAttribute('data-tfk-direkt', ''); b.style.cssText = 'border-color:rgba(201,162,92,.75);' + stil; nach.insertAdjacentElement('afterend', b); }
    let wl = nach.parentNode.querySelector('[data-tfk-wieder]');
    if (!wl){ wl = document.createElement('button'); wl.type = 'button'; wl.className = 'tlink'; wl.setAttribute('data-tfk-wieder', ''); wl.style.cssText = 'animation:none;margin:-2px 0 0;font-size:14.5px;justify-self:center;display:block;width:100%;text-align:center' ; b.insertAdjacentElement('afterend', wl); }
    if (wl.textContent !== T[sp].wiederK) wl.textContent = T[sp].wiederK;
    if (b.getAttribute('data-t') !== haupt + '|' + klein){ b.setAttribute('data-t', haupt + '|' + klein); b.textContent = haupt; klein.split('\n').filter(Boolean).forEach(z => { const k = document.createElement('small'); k.style.display = 'block'; k.textContent = z; b.appendChild(k); }); }
  };
  const go = document.getElementById('tGo');
  setzen(go, '');
  setzen(document.querySelector('#home #case1'), 'width:100%;margin-top:12px');
}
if (SEITE){
  const los = () => { knoepfe(); try { new MutationObserver(knoepfe).observe(document.documentElement, {attributes: true, attributeFilter: ['lang']}); } catch (e) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los); else los();
  // Die Spiele schreiben beim Sprachwechsel ihre Oberfläche neu: deshalb ein Klick-Hörer am Dokument und Nachsetzen nach jedem Klick.
  document.addEventListener('click', ev => {
    const b = ev.target.closest && ev.target.closest('[data-tfk-direkt],[data-tfk-wieder]');
    if (b){ ev.preventDefault(); ev.stopPropagation(); const sp = sprache(); schranke({fall: SEITE, lang: sp, titel: DIREKT[sp].t, text: DIREKT[sp].x, quelle: 'spiel', wieder: b.hasAttribute('data-tfk-wieder'), onFrei: knoepfe}); return; }
    const z = ev.target.closest && ev.target.closest('[data-tfk-stimme]');
    if (z){ ev.preventDefault(); ev.stopPropagation(); schranke({fall: SEITE, lang: sprache(), stimme: true, quelle: 'spiel', onFrei: knoepfe}); return; }
    setTimeout(knoepfe, 0);
  }, true);
  hoerer.push(knoepfe); hoererS.push(knoepfe); addEventListener('tf-paket', () => setTimeout(knoepfe, 0)); addEventListener('resize', () => setTimeout(knoepfe, 150));
  // Zusatz: Den Schalter der Kasse einmal je Seitenaufruf holen (für den Knopf und für tfKauf.stimmePreis), in der Store-App dazu die Preise von Google Play.
  const warm = async () => { try { const z = await zusatzAn(); if (STORE && (z || (angebotStand && angebotStand.geschenk.length))) await playPreise(); knoepfe(); } catch (e) {} };
  if (document.readyState === 'complete') setTimeout(warm, 800); else addEventListener('load', () => setTimeout(warm, 800));
}

// Zuletzt geöffnete Akte merken (für „Weiterspielen“ auf Website und App-Eingang).
try { const z = /^\/fall([23456])\//.exec(location.pathname); const f = z ? 'fall' + z[1] : /^\/spiel\.html/.test(location.pathname) ? 'fall1' : ''; if (f) localStorage.setItem('tf_zuletzt', f); } catch (e) {}
window.tfKauf = {hat, schranke, laden, schenken, gutschein: gutscheinBlatt, fallTitel: (f, l) => fallName(T[sprache(l)], f) + ': ' + nameVon(f, sprache(l)), angebot: paketAngebot, wennFrei: fn => hoerer.push(fn), faelle: alle, imApp: async () => !!(await play()), storeApp: () => STORE, offen: () => offene().length, pruefen: offenePruefen, produkte: PRODUKTE, spieler,
  stimme: hatStimme, stimmePreis, verhoerPass, verhoerPassInfo: neu => passHolen(!!neu), wennStimme: fn => hoererS.push(fn)};
webRueckkehr();
codeAusAdresse();
playStill();
geraetPruefen();
nachsehenStarten();
document.addEventListener('visibilitychange', () => { if (!document.hidden) nachsehen(); });
addEventListener('pageshow', ev => { if (ev.persisted) nachsehenStarten(); });
addEventListener('online', () => { if (offene().length) webRueckkehr(); });
})();
