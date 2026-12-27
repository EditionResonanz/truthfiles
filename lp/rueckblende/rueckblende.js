/* Truth Files · Die Rückblende als Film (nach der Lösung eines Falls)
   Je Szene ein gemaltes Video, dazu ein Klangbett (Umgebung, Geräusche, Musik) und der Erzähler. Das Gartentor in Fall 1 bekommt
   Regen und Laternenlicht live dazu. Das Spiel ruft den Film statt der Standbilder auf:
     tfFilm.gibt(fall)               kann dieses Gerät den Film dieses Falls zeigen?
     tfFilm.vor(fall, lang)          die erste Szene schon leise holen (sobald die Lösung feststeht)
     tfFilm.spiele(fall, {lang, ton})  → {r:'ende'|'weg'|'fehler', i}   ton = Regler des Spiels {v: Stimmen, a: Atmosphäre}
   Bei 'fehler' zeigt das Spiel ab Szene i die Gemälde wie bisher. Der Film ändert nie Spielstand, Uhr oder Regeln. */
(() => {
'use strict';
const HIER = new URL('.', document.currentScript.src).href, V = '?v=1';
/* T = Dauer. Je Sprache: s = Stimme [Datei, Beginn in der Szene, ab, bis], z = Zeitangabe [Sekunde, Text], w = Worte [Sekunde, Text]. */
const FAELLE = {
  1: { ordner: 'fall1/', szenen: [
    { id: 'apotheke', T: 10.8,
      de: { s: [[0, 1.1, 0, 7.96]], z: [1.1, '8. Mai 1907'], w: [[3.5, 'Im hellblauen Kostüm kauft Lotte Krämer Cyankali.'], [7.05, 'Angeblich für die Photographie.']] },
      fr: { s: [[0, 1.1, 0, 8.48]], z: [1.1, "8 mai 1907"], w: [[3.38, "En costume bleu clair, Lotte Krämer achète du cyanure."], [7.36, "Pour la photographie, prétend-elle."]] },
      it: { s: [[0, 1.1, 0, 8.31]], z: [1.1, "8 maggio 1907"], w: [[3.72, "In tailleur celeste, Lotte Krämer compra del cianuro."], [7.4, "Per le sue fotografie, dice."]] },
      es: { s: [[0, 1.1, 0, 8.87]], z: [1.1, "8 de mayo de 1907"], w: [[3.81, "Con un traje azul claro, Lotte Krämer compra cianuro."], [7.89, "Dice que es para la fotografía."]] },
      en: { s: [[0, 1.1, 0, 8.98]], z: [1.1, '8 May 1907'], w: [[4.05, 'Dressed in pale blue, Lotte Krämer buys cyanide.'], [8.1, 'For photography, she says.']] } },
    { id: 'kakao', T: 10.2,
      de: { s: [[1, .8, 0, 7.33]], z: [.8, '13. Mai, am Abend'], w: [[3.12, 'Sie rührt Cyankali in Carls Kakao.'], [5.7, 'Er trinkt, ohne etwas zu ahnen.']] },
      fr: { s: [[1, 0.8, 0, 7.03]], z: [.8, "13 mai, le soir"], w: [[2.85, "Elle verse du cyanure dans le cacao de Carl."], [5.67, "Il boit sans se douter de rien."]] },
      it: { s: [[1, 0.8, 0, 7.25]], z: [.8, "13 maggio, di sera"], w: [[2.98, "Versa il cianuro nella cioccolata di Carl."], [5.56, "Lui beve, senza sospettare nulla."]] },
      es: { s: [[1, 0.8, 0, 6.85]], z: [.8, "13 de mayo, por la noche"], w: [[2.85, "Echa cianuro en el cacao de Carl."], [5.49, "Él bebe sin sospechar nada."]] },
      en: { s: [[1, .8, 0, 7.87]], z: [.8, '13 May, evening'], w: [[3.3, 'She stirs cyanide into Carl\'s cocoa.'], [6.22, 'He drinks, suspecting nothing.']] } },
    { id: 'schuss', T: 11.2,
      de: { s: [[2, .8, 0, 5.46], [2, 8.4, 5.46, 7.43]], z: [.8, '21:45 Uhr'], w: [[3.12, 'Als er sich nicht mehr rührt, schießt sie mit Hartigs Revolver.'], [8.55, 'Es soll wie Selbstmord aussehen.']] },
      fr: { s: [[2, 0.8, 0, 5.7], [2, 8.4, 5.7, 8.0]], z: [.8, "21 h 45"], w: [[2.83, "Quand il ne bouge plus, elle tire avec le revolver de Hartig."], [8.51, "Tout doit faire croire à un suicide."]] },
      it: { s: [[2, 0.8, 0, 6.21], [2, 8.4, 6.21, 8.08]], z: [.8, "Ore 21:45"], w: [[3.16, "Quando lui non si muove più, gli spara con la rivoltella di Hartig."], [8.51, "Deve sembrare un suicidio."]] },
      es: { s: [[2, 0.8, 0, 6.45], [2, 8.4, 6.45, 8.54]], z: [.8, "21:45"], w: [[3.13, "Cuando ya no se mueve, ella dispara con el revólver de Hartig."], [8.6, "Tiene que parecer un suicidio."]] },
      en: { s: [[2, 1.25, 0, 5.05], [2, 8.35, 5.05, 7.2]], z: [1.25, '9.45 p.m.'], w: [[2.85, 'When he no longer stirs, she fires Hartig\'s revolver.'], [8.55, 'It is meant to look like suicide.']] } },
    { id: 'gartentor', T: 11, licht: 1,
      de: { s: [[3, 2.4, 0, 7.99]], z: [2.45, '22:30 Uhr'], w: [[4.4, 'An der Gartentür wartet Paul Hartig.'], [6.95, '„Es ist vorbei.'], [8.15, 'Wirf den letzten Brief noch heute ein.“']] },
      fr: { s: [[3, 2.4, 0, 7.83]], z: [2.45, "22 h 30"], w: [[3.94, "À la porte du jardin, Paul Hartig attend."], [7.08, "« C’est fini."], [8.08, "Poste la dernière lettre dès ce soir. »"]] },
      it: { s: [[3, 2.4, 0, 8.45]], z: [2.45, "Ore 22:30"], w: [[3.71, "Al cancello del giardino aspetta Paul Hartig."], [7.41, "«È finita."], [8.55, "Imbuca l’ultima lettera stasera stessa.»"]] },
      es: { s: [[3, 2.4, 0, 8.42]], z: [2.45, "22:30"], w: [[4.46, "En la puerta del jardín espera Paul Hartig."], [7.74, "“Se acabó."], [8.62, "Echa la última carta al buzón hoy mismo.”"]] },
      en: { s: [[3, 2.4, 0, 7.14]], z: [2.45, '10.30 p.m.'], w: [[3.9, 'Paul Hartig is waiting at the garden gate.'], [6.65, '“It\'s over.'], [7.6, 'Post the last letter tonight.”']] } },
    { id: 'friedhof', T: 9.8,
      de: { s: [[4, 1, 0, 6.46]], z: [1, '15. Mai, 20 Uhr'], w: [[3.6, 'Um ein Haar wäre Carl Wendler als Selbstmörder begraben worden.']] },
      fr: { s: [[4, 1, 0, 5.36]], z: [1, "15 mai, 20 h"], w: [[2.87, "Carl Wendler a bien failli être enterré comme un suicidé."]] },
      it: { s: [[4, 1, 0, 6.03]], z: [1, "15 maggio, ore 20"], w: [[3.28, "Per un soffio Carl Wendler non è stato sepolto come suicida."]] },
      es: { s: [[4, 1, 0, 6.63]], z: [1, "15 de mayo, 20:00"], w: [[3.9, "Por muy poco no enterraron a Carl Wendler como a un suicida."]] },
      en: { s: [[4, 1, 0, 7.33]], z: [1, '15 May, 8 p.m.'], w: [[3.98, 'Carl Wendler came within a hair\'s breadth of being buried as a suicide.']] } },
    { id: 'verhaftung', T: 9.2,
      de: { s: [[5, .9, 0, 4.84]], z: [.9, 'Dank Ihrer Ermittlung'], w: [[2.45, 'Lotte Krämer wird abgeführt.'], [4.25, 'Der Fall ist gelöst.']] },
      fr: { s: [[5, 0.9, 0, 5.03]], z: [.9, "Grâce à votre enquête"], w: [[2.57, "Lotte Krämer est emmenée."], [4.33, "L’affaire est résolue."]] },
      it: { s: [[5, 0.9, 0, 5.62]], z: [.9, "Grazie alla tua indagine"], w: [[2.78, "Lotte Krämer viene portata via."], [4.88, "Il caso è risolto."]] },
      es: { s: [[5, 0.9, 0, 6.05]], z: [.9, "Gracias a su investigación"], w: [[2.58, "Se llevan detenida a Lotte Krämer."], [5.14, "El caso está resuelto."]] },
      en: { s: [[5, .9, 0, 5.6]], z: [.9, 'Thanks to your investigation'], w: [[2.68, 'Lotte Krämer is led away.'], [4.8, 'The case is solved.']] } }
  ] },
  2: { ordner: 'fall2/', szenen: [
    { id: 'party', T: 10.6,
      de: { s: [[0, .9, 0, 1.98], [0, 5.4, 1.98, 4.6]], z: [.45, '1. Februar 1910, kurz nach eins'], w: [[.9, 'Die letzten Gäste lachen noch.'], [5.4, 'Er hat den ganzen Abend kaum gesprochen.']] },
      fr: { s: [[0, 0.9, 0, 2.31], [0, 5.4, 2.31, 5.28]], z: [.45, "1er février 1910, peu après une heure"], w: [[0.9, "Les derniers invités rient encore."], [5.44, "De toute la soirée, il n’a presque pas parlé."]] },
      it: { s: [[0, 0.9, 0, 2.31], [0, 5.4, 2.31, 5.7]], z: [.45, "1º febbraio 1910, poco dopo l’una"], w: [[0.9, "Gli ultimi ospiti ridono ancora."], [5.54, "Lui, per tutta la sera, non ha quasi parlato."]] },
      es: { s: [[0, 0.9, 0, 2.54], [0, 5.4, 2.54, 5.41]], z: [.45, "1 de febrero de 1910, poco después de la una"], w: [[0.9, "Los últimos invitados todavía ríen."], [5.43, "Él apenas ha hablado en toda la noche."]] },
      en: { s: [[0, .9, 0, 2.33], [0, 5.4, 2.33, 4.58]], z: [.45, '1 February 1910, just after one'], w: [[.9, 'The last guests are still laughing.'], [5.4, 'He has hardly spoken all evening.']] } },
    { id: 'keller', T: 9.8,
      de: { s: [[1, .9, 0, 1.39], [1, 5.6, 1.39, 4.52]], z: [.45, '2. Februar 1910'], w: [[.9, 'Zwei Nächte später.'], [5.6, 'Der Kalk war für den Garten, hat er dem Händler gesagt.']] },
      fr: { s: [[1, 0.9, 0, 1.7], [1, 5.6, 1.7, 4.82]], z: [.45, "2 février 1910"], w: [[0.9, "Deux nuits plus tard."], [5.64, "La chaux était pour le jardin, a-t-il dit au marchand."]] },
      it: { s: [[1, 0.9, 0, 1.35], [1, 5.6, 1.35, 4.81]], z: [.45, "2 febbraio 1910"], w: [[0.9, "Due notti dopo."], [5.79, "La calce era per il giardino, ha detto al rivenditore."]] },
      es: { s: [[1, 0.9, 0, 1.78], [1, 5.6, 1.78, 5.23]], z: [.45, "2 de febrero de 1910"], w: [[0.9, "Dos noches después."], [5.66, "La cal era para el jardín, le dijo al vendedor."]] },
      en: { s: [[1, .9, 0, 1.16], [1, 5.6, 1.16, 3.99]], z: [.45, '2 February 1910'], w: [[.9, 'Two nights later.'], [5.6, 'The lime was for the garden, he told the merchant.']] } },
    { id: 'flucht', T: 10.6,
      de: { s: [[2, .9, 0, 2.18], [2, 4.8, 2.18, 4.94]], z: [.9, 'Antwerpen, 20. Juli 1910'], w: [[4.8, 'Ein Kaufmann und sein Sohn gehen an Bord.']] },
      fr: { s: [[2, 0.9, 0, 2.12], [2, 4.8, 2.12, 4.75]], z: [.9, "Anvers, 20 juillet 1910"], w: [[4.86, "Un négociant et son fils montent à bord."]] },
      it: { s: [[2, 0.9, 0, 2.14], [2, 4.8, 2.14, 4.95]], z: [.9, "Anversa, 20 luglio 1910"], w: [[4.89, "Un commerciante e suo figlio salgono a bordo."]] },
      es: { s: [[2, 0.9, 0, 2.15], [2, 4.8, 2.15, 5.05]], z: [.9, "Amberes, 20 de julio de 1910"], w: [[4.98, "Un comerciante y su hijo suben a bordo."]] },
      en: { s: [[2, .9, 0, 1.95], [2, 4.8, 1.95, 4.24]], z: [.9, 'Antwerp, 20 July 1910'], w: [[4.8, 'A merchant and his son go aboard.']] } },
    { id: 'verhaftung', T: 10.8,
      de: { s: [[3, .9, 0, 2.92], [3, 5.2, 2.92, 5.29]], z: [.9, 'Sankt-Lorenz-Strom, 31. Juli 1910'], w: [[5.2, 'Der Lotse ist kein Lotse.']] },
      fr: { s: [[3, 0.9, 0, 2.37], [3, 5.2, 2.37, 4.51]], z: [.9, "Le Saint-Laurent, 31 juillet 1910"], w: [[5.32, "Le pilote n’est pas un pilote."]] },
      it: { s: [[3, 0.9, 0, 2.44], [3, 5.2, 2.44, 4.66]], z: [.9, "San Lorenzo, 31 luglio 1910"], w: [[5.32, "Il pilota non è un pilota."]] },
      es: { s: [[3, 0.9, 0, 3.1], [3, 5.2, 3.1, 5.42]], z: [.9, "Río San Lorenzo, 31 de julio de 1910"], w: [[5.2, "El práctico no es un práctico."]] },
      en: { s: [[3, .9, 0, 2.45], [3, 5.2, 2.45, 4.59]], z: [.9, 'The St Lawrence, 31 July 1910'], w: [[5.2, 'The pilot is no pilot.']] } }
  ] },
  3: { ordner: 'fall3/', szenen: [
    { id: 'plan', T: 15.2,
      de: { s: [[0, .9, 0, 2.1], [0, 3.3, 2.46, 5.7], [0, 7.3, 6.14, 8.92], [0, 11.4, 9.32, 11.37]], z: [.9, 'November 1923'], w: [[3.3, 'Zwei Freunde, eine Schreibmaschine, ein Stadtplan.'], [7.3, 'Einer sagt: Man müsste es einmal wirklich tun.'], [11.4, 'Der andere spannt schon ein Blatt ein.']] },
      fr: { s: [[0, 0.9, 0, 2.33], [0, 3.3, 2.33, 6.53], [0, 7.55, 6.53, 10.61], [0, 11.68, 10.61, 13.33]], z: [.9, "Novembre 1923"], w: [[3.33, "Deux amis, une machine à écrire, un plan de la ville."], [7.62, "L’un dit : Il faudrait le faire pour de vrai, une fois."], [11.77, "L’autre glisse déjà une feuille dans la machine."]] },
      it: { s: [[0, 0.9, 0, 2.33], [0, 3.58, 2.33, 6.19], [0, 7.79, 6.19, 9.54], [0, 11.49, 9.54, 11.85]], z: [.9, "Novembre 1923"], w: [[3.76, "Due amici, una macchina da scrivere, una pianta della città."], [7.99, "Uno dice: prima o poi bisognerebbe farlo davvero."], [11.56, "L’altro sta già infilando un foglio."]] },
      es: { s: [[0, 0.9, 0, 2.95], [0, 3.9, 2.95, 7.29], [0, 8.29, 7.29, 11.34], [0, 12.39, 11.34, 13.83]], z: [.9, "Noviembre de 1923"], w: [[3.9, "Dos amigos, una máquina de escribir, un plano de la ciudad."], [8.34, "Uno dice: Habría que hacerlo de verdad alguna vez."], [12.39, "El otro ya está metiendo una hoja."]] },
      en: { s: [[0, .9, 0, 1.78], [0, 3.3, 2.34, 5.04], [0, 7.3, 5.56, 9.2], [0, 11.4, 9.72, 12.35]], z: [.9, 'November 1923'], w: [[3.3, 'Two friends, a typewriter, a city map.'], [7.3, 'One says: someone ought to really do it, just once.'], [11.4, 'The other is already feeding in a sheet of paper.']] } },
    { id: 'hotel', T: 12.8,
      de: { s: [[1, .8, 0, 2.92], [1, 4.2, 3.34, 5.26], [1, 7, 5.72, 9.72]], z: [.45, 'Donnerstag, 22. Mai 1924'], w: [[.8, 'Hotel Wabash, kurz nach zwei.'], [4.2, 'Ein Page ruft nach Mr. Haskell.'], [7, 'In der Zelle hinter ihm hält einer den Hörer, und der andere lacht.']] },
      fr: { s: [[1, 0.8, 0, 3.58], [1, 4.73, 3.58, 5.94], [1, 7.44, 5.94, 10.28]], z: [.45, "Jeudi 22 mai 1924"], w: [[0.8, "Hôtel Wabash, peu après deux heures."], [4.79, "Un groom appelle Mr Haskell."], [7.44, "Dans la cabine derrière lui, l’un tient l’écouteur, et l’autre rit."]] },
      it: { s: [[1, 0.8, 0, 3.04], [1, 4.2, 3.04, 5.13], [1, 7, 5.13, 9.56]], z: [.45, "Giovedì 22 maggio 1924"], w: [[0.8, "Hotel Wabash, poco dopo le due."], [4.23, "Un fattorino chiama il signor Haskell."], [7.2, "Nella cabina alle sue spalle uno tiene il ricevitore, e l’altro ride."]] },
      es: { s: [[1, 0.8, 0, 3.46], [1, 4.31, 3.46, 6.26], [1, 7.16, 6.26, 11.22]], z: [.45, "Jueves 22 de mayo de 1924"], w: [[0.8, "Hotel Wabash, poco después de las dos."], [4.54, "Un botones llama al señor Haskell."], [7.16, "En la cabina, a su espalda, uno sostiene el auricular y el otro se ríe."]] },
      en: { s: [[1, .8, 0, 2.84], [1, 4.2, 3.34, 5.34], [1, 7, 5.82, 9.98]], z: [.45, 'Thursday, 22 May 1924'], w: [[.8, 'Hotel Wabash, just after two.'], [4.2, 'A bellboy is paging Mr. Haskell.'], [7, 'In the booth behind him one of them holds the receiver, and the other one laughs.']] } },
    { id: 'lagune', T: 10.2,
      de: { s: [[2, .8, 0, 2.06], [2, 4.1, 2.46, 4.12], [2, 7, 4.54, 6.07]], z: [.45, 'Nacht zum 23. Mai 1924'], w: [[.8, 'Jackson Park.'], [4.1, 'Etwas Schweres fällt ins Wasser.'], [7, 'Die Ringe vergehen schnell.']] },
      fr: { s: [[2, 0.8, 0, 3.43], [2, 4.58, 3.43, 5.78], [2, 7.28, 5.78, 7.59]], z: [.45, "Nuit du 22 au 23 mai 1924"], w: [[0.8, "Jackson Park."], [4.63, "Quelque chose de lourd tombe à l’eau."], [7.4, "Les ronds s’effacent vite."]] },
      it: { s: [[2, 0.8, 0, 2.3], [2, 4.1, 2.3, 4.7], [2, 7, 4.7, 6.84]], z: [.45, "Notte tra il 22 e il 23 maggio 1924"], w: [[0.8, "Jackson Park."], [4.29, "Qualcosa di pesante cade nell’acqua."], [7.09, "I cerchi svaniscono in fretta."]] },
      es: { s: [[2, 0.8, 0, 2.65], [2, 4.1, 2.65, 4.84], [2, 7, 4.84, 7.02]], z: [.45, "Noche del 22 al 23 de mayo de 1924"], w: [[0.8, "Jackson Park."], [4.13, "Algo pesado cae al agua."], [7, "Las ondas se apagan pronto."]] },
      en: { s: [[2, .8, 0, 1.86], [2, 4.1, 2.3, 4.28], [2, 7, 4.72, 6.36]], z: [.45, 'Night of 22 May 1924'], w: [[.8, 'Jackson Park.'], [4.1, 'Something heavy drops into the water.'], [7, 'The ripples fade fast.']] } },
    { id: 'gestaendnis', T: 11.4,
      de: { s: [[3, .9, 0, 1.88], [3, 3.3, 2.26, 4.38], [3, 6.4, 4.78, 7.14]], z: [.45, 'Samstag, 24. Mai 1924'], w: [[.9, 'Kurz nach Mitternacht.'], [3.3, 'Zwei Zimmer, zwei Geständnisse.'], [6.4, 'Jeder sagt: Der andere war es.']] },
      fr: { s: [[3, 0.9, 0, 2.12], [3, 3.37, 2.12, 4.12], [3, 6.4, 4.12, 6.34]], z: [.45, "Samedi 24 mai 1924"], w: [[0.9, "Peu après minuit."], [3.43, "Deux pièces, deux aveux."], [6.5, "Chacun dit : C’était l’autre."]] },
      it: { s: [[3, 0.9, 0, 2.23], [3, 3.48, 2.23, 4.39], [3, 6.4, 4.39, 6.78]], z: [.45, "Sabato 24 maggio 1924"], w: [[0.9, "Poco dopo mezzanotte."], [3.61, "Due stanze, due confessioni."], [6.61, "Ognuno dice: è stato l’altro."]] },
      es: { s: [[3, 0.9, 0, 2.87], [3, 4.12, 2.87, 6.11], [3, 7.71, 6.11, 8.93]], z: [.45, "Sábado 24 de mayo de 1924"], w: [[0.9, "Poco después de medianoche."], [4.15, "Dos habitaciones, dos confesiones."], [7.71, "Cada uno dice: Fue el otro."]] },
      en: { s: [[3, .9, 0, 1.84], [3, 3.3, 2.28, 4.26], [3, 6.4, 4.68, 6.79]], z: [.45, 'Saturday, 24 May 1924'], w: [[.9, 'Just after midnight.'], [3.3, 'Two rooms, two confessions.'], [6.4, 'Each one says: it was the other.']] } }
  ] },
    4: { ordner: 'fall4/', szenen: [
    { id: 'anzeige', T: 13.9,
      de: { s: [[0, 0.9, 0, 2.53], [0, 3.78, 2.87, 5.64], [0, 7, 5.95, 7.04], [0, 8.9, 7.33, 8.37], [0, 10.7, 8.58, 10.03]], z: [0.9, 'Paris, Winter 1915'], w: [[3.78, 'Ein Mann sitzt unter einer Lampe und zählt Wörter.'], [7, 'Fünfundzwanzig.'], [8.9, 'Er streicht eines.'], [10.7, 'Jetzt kostet es weniger.']] },
      en: { s: [[0, 0.9, 0, 2.45], [0, 3.7, 2.95, 5.5], [0, 7, 6.01, 6.84], [0, 8.9, 7.19, 8.27], [0, 10.7, 8.7, 9.75]], z: [0.9, 'Paris, winter 1915'], w: [[3.7, 'A man sits under a lamp counting words.'], [7, 'Twenty-five.'], [8.9, 'He crosses one out.'], [10.7, 'Now it costs less.']] },
      fr: { s: [[0, 0.9, 0, 2.55], [0, 3.8, 3.07, 6.02], [0, 7.1, 6.63, 7.42], [0, 8.9, 7.72, 8.61], [0, 10.7, 9.1, 10.73]], z: [0.9, 'Paris, hiver 1915'], w: [[3.8, 'Un homme est assis sous une lampe et compte des mots.'], [7.1, 'Vingt-cinq.'], [8.9, 'Il en barre un.'], [10.7, 'Maintenant, c’est moins cher.']] },
      es: { s: [[0, 0.9, 0.0, 3.04], [0, 4.12, 3.47, 7.26], [0, 8.09, 7.7, 8.67], [0, 9.24, 9.08, 9.85], [0, 10.7, 10.24, 11.47]], z: [0.9, "París, invierno de 1915"], w: [[4.12, "Un hombre está sentado bajo una lámpara y cuenta palabras."], [8.09, "Veinticinco."], [9.24, "Tacha una."], [10.7, "Ahora cuesta menos."]] },
      it: { s: [[0, 0.9, 0.0, 2.86], [0, 3.94, 3.23, 6.28], [0, 7.17, 6.61, 7.5], [0, 8.9, 7.82, 8.83], [0, 10.7, 9.1, 10.29]], z: [0.9, "Parigi, inverno 1915"], w: [[3.94, "Un uomo siede sotto una lampada e conta parole."], [7.17, "Venticinque."], [8.9, "Ne cancella una."], [10.7, "Adesso costa meno."]] } },
    { id: 'schalter', T: 14.6,
      de: { s: [[1, 0.9, 0.02, 1.83], [1, 3.1, 2.08, 4.68], [1, 7.6, 4.99, 7.56], [1, 11.2, 7.8, 9.61]], z: [0.9, 'Montparnasse, Schalter 9'], w: [[3.1, 'Zwölf Francs fünfunddreißig, abgezählt.'], [7.6, 'Zwei Karten schieben sich unter dem Gitter hindurch.'], [11.2, 'Eine ist länger als die andere.']] },
      en: { s: [[1, 0.9, 0, 1.77], [1, 3.1, 2.14, 5.28], [1, 7.6, 5.75, 7.54], [1, 11.2, 7.94, 9.45]], z: [0.9, 'Montparnasse, window 9'], w: [[3.1, 'Twelve francs thirty-five, counted out exactly.'], [7.6, 'Two tickets slide under the grille.'], [11.2, 'One is longer than the other.']] },
      fr: { s: [[1, 0.9, 0.02, 1.99], [1, 3.22, 2.51, 4.66], [1, 7.6, 5.31, 7.3], [1, 11.2, 7.8, 9.51]], z: [0.9, 'Montparnasse, guichet 9'], w: [[3.22, 'Douze francs trente-cinq, l’appoint.'], [7.6, 'Deux billets glissent sous la grille.'], [11.2, 'L’un est plus long que l’autre.']] },
      es: { s: [[1, 0.9, 0.0, 2.05], [1, 3.22, 2.36, 5.12], [1, 7.6, 5.49, 8.35], [1, 11.2, 8.74, 10.81]], z: [0.9, "Montparnasse, ventanilla 9"], w: [[3.22, "Doce francos con treinta y cinco, contados."], [7.6, "Dos billetes se deslizan por debajo de la reja."], [11.2, "Uno es más largo que el otro."]] },
      it: { s: [[1, 0.9, 0.02, 2.05], [1, 3.22, 2.32, 4.94], [1, 7.6, 5.25, 7.69], [1, 11.2, 7.94, 9.67]], z: [0.9, "Montparnasse, sportello 9"], w: [[3.22, "Dodici franchi e trentacinque, contati."], [7.6, "Due biglietti scivolano sotto la grata."], [11.2, "Uno è più lungo dell’altro."]] } },
    { id: 'villa', T: 17.4,
      de: { s: [[2, 0.9, 0.02, 3.2], [2, 4.43, 3.47, 5.58], [2, 7.3, 5.89, 7.7], [2, 10.6, 7.98, 12.09]], z: [0.9, 'Valcreuse, 2. September 1917'], w: [[4.43, 'Der Weiher ist glatt wie ein Spiegel.'], [7.3, 'Ein Sonnenschirm lehnt an der Mauer.'], [10.6, 'Aus dem Schornstein steigt Rauch, und im Dorf schließt jemand ein Fenster.']] },
      en: { s: [[2, 0.9, 0.02, 3.22], [2, 4.45, 3.71, 5.9], [2, 7.3, 6.29, 8.29], [2, 10.6, 8.68, 12.86]], z: [0.9, 'Valcreuse, September 2, 1917'], w: [[4.45, 'The pond is smooth as a mirror.'], [7.3, 'A parasol is leaning against the wall.'], [10.6, 'Smoke rises from the chimney, and in the village someone closes a window.']] },
      fr: { s: [[2, 0.9, 0.04, 3.22], [2, 4.43, 3.87, 6.02], [2, 7.3, 6.47, 8.71], [2, 10.6, 9.16, 14.4]], z: [0.9, 'Valcreuse, 2 septembre 1917'], w: [[4.43, 'L’étang est lisse comme un miroir.'], [7.3, 'Une ombrelle est appuyée contre le mur.'], [10.6, 'De la fumée monte de la cheminée, et au village, quelqu’un ferme une fenêtre.']] },
      es: { s: [[2, 0.9, 0.02, 3.78], [2, 4.84, 4.19, 6.78], [2, 7.61, 7.19, 9.41], [2, 10.6, 9.78, 14.56]], z: [0.9, "Valcreuse, 2 de septiembre de 1917"], w: [[4.84, "El estanque está liso como un espejo."], [7.61, "Hay una sombrilla apoyada en el muro."], [10.6, "De la chimenea sale humo, y en el pueblo alguien cierra una ventana."]] },
      it: { s: [[2, 0.9, 0.04, 3.6], [2, 4.64, 3.97, 6.18], [2, 7.3, 6.47, 8.49], [2, 10.6, 8.8, 13.22]], z: [0.9, "Valcreuse, 2 settembre 1917"], w: [[4.64, "Lo stagno è liscio come uno specchio."], [7.3, "Un parasole è appoggiato al muro."], [10.6, "Dal camino sale del fumo, e in paese qualcuno chiude una finestra."]] } },
    { id: 'cafe', T: 13.2,
      de: { s: [[3, 0.9, 0, 1.73], [3, 3.6, 1.78, 4.48], [3, 7.8, 4.69, 5.5], [3, 9.9, 5.71, 7]], z: [0.9, 'Café des Deux Horloges'], w: [[3.6, 'Er sieht im Spiegel zu, wie jemand Zeitung liest.'], [7.8, 'Er freut sich.'], [9.9, 'Er hat den Kaffee gespart.']] },
      en: { s: [[3, 0.9, 0, 1.73], [3, 3.6, 1.78, 4.24], [3, 7.8, 4.57, 5.48], [3, 9.9, 5.63, 6.98]], z: [0.9, 'Café des Deux Horloges'], w: [[3.6, 'He watches someone reading a newspaper in the mirror.'], [7.8, 'He is pleased.'], [9.9, 'He has saved on the coffee.']] },
      fr: { s: [[3, 0.9, 0, 1.63], [3, 3.6, 2.22, 5.6], [3, 7.8, 6.01, 6.86], [3, 9.9, 7.25, 8.87]], z: [0.9, 'Café des Deux Horloges'], w: [[3.6, 'Dans le miroir, il regarde quelqu’un lire le journal.'], [7.8, 'Il est content.'], [9.9, 'Il a économisé le café.']] },
      es: { s: [[3, 0.9, 0.0, 1.73], [3, 3.6, 1.78, 4.78], [3, 7.8, 5.13, 6.12], [3, 9.9, 6.43, 7.87]], z: [0.9, "Café des Deux Horloges"], w: [[3.6, "Mira en el espejo cómo alguien lee el periódico."], [7.8, "Está contento."], [9.9, "Se ha ahorrado el café."]] },
      it: { s: [[3, 0.9, 0.0, 1.63], [3, 3.6, 1.68, 4.54], [3, 7.8, 4.83, 5.68], [3, 9.9, 5.91, 7.24]], z: [0.9, "Café des Deux Horloges"], w: [[3.6, "Nello specchio guarda qualcuno che legge il giornale."], [7.8, "È contento."], [9.9, "Ha risparmiato un caffè."]] } },
    { id: 'gleis', T: 17.6,
      de: { s: [[4, 0.9, 0, 1.89], [4, 3.6, 2.14, 5.34], [4, 8.6, 5.65, 10.29], [4, 14, 10.64, 11.51]], z: [0.9, 'Palmsonntag, Gleis 5'], w: [[3.6, 'Der Zug ist fort, der Dampf zieht noch über das Gleis.'], [8.6, 'Als er sich hebt, steht dort eine Frau mit einem blauen Hut und einem kleinen Koffer.'], [14, 'Sie ist noch da.']] },
      en: { s: [[4, 0.9, 0, 2.05], [4, 3.6, 2.45, 5.98], [4, 8.6, 6.39, 10.57], [4, 14, 10.96, 11.99]], z: [0.9, 'Palm Sunday, platform 5'], w: [[3.6, 'The train is gone, steam still drifts across the platform.'], [8.6, 'When it lifts, a woman is standing there with a blue hat and a small suitcase.'], [14, 'She is still here.']] },
      fr: { s: [[4, 0.9, 0.02, 2.07], [4, 3.6, 2.63, 5.84], [4, 8.6, 6.27, 11.05], [4, 14, 11.52, 12.49]], z: [0.9, 'Dimanche des Rameaux, quai 5'], w: [[3.6, 'Le train est parti, la vapeur flotte encore sur le quai.'], [8.6, 'Quand elle se lève, une femme est là, avec un chapeau bleu et une petite valise.'], [14, 'Elle est encore là.']] },
      es: { s: [[4, 0.9, 0.02, 2.27], [4, 3.6, 2.61, 6.64], [4, 8.6, 6.97, 12.07], [4, 14.0, 12.49, 13.18]], z: [0.9, "Domingo de Ramos, vía 5"], w: [[3.6, "El tren se ha ido, el vapor flota todavía sobre la vía."], [8.6, "Cuando se levanta, hay allí una mujer con un sombrero azul y una maleta pequeña."], [14.0, "Sigue ahí."]] },
      it: { s: [[4, 0.9, 0.04, 2.51], [4, 3.6, 2.79, 6.38], [4, 8.6, 6.61, 10.59], [4, 14.0, 10.9, 11.71]], z: [0.9, "Domenica delle Palme, binario 5"], w: [[3.6, "Il treno è partito, il vapore indugia ancora sui binari."], [8.6, "Quando si alza, c’è una donna con un cappello blu e una valigetta."], [14.0, "È ancora qui."]] } }
  ] }
};
const TEXTE = {
  de: { film: 'Rückblende', weg: 'Überspringen', wink: 'Tippen: nächste Szene', lade: 'Die Rückblende lädt …', szene: 'Szene' },
  it: {"film": "Flashback", "weg": "Salta", "wink": "Tocca: scena successiva", "lade": "Caricamento del flashback…", "szene": "Scena"},
  fr: { film: 'Retour en arrière', weg: 'Passer', wink: 'Toucher : scène suivante', lade: 'Chargement du retour en arrière …', szene: 'Scène' },
  es: {"film": "Escena retrospectiva", "weg": "Saltar", "wink": "Toca: siguiente escena", "lade": "Cargando la escena retrospectiva…", "szene": "Escena"},
  en: { film: 'Flashback', weg: 'Skip', wink: 'Tap: next scene', lade: 'Loading the flashback …', szene: 'Scene' }
};
const LEISE = .23, STIMME = 1.06, BLENDE = .42, GEDULD = 9000;          // Klangbett beim Sprechen, Stimme, Blende in Sekunden, Wartezeit beim Laden
const FORM = { hoch: .5625, quer: 1.6 / .9 };
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), warte = ms => new Promise(r => setTimeout(r, ms));
const formJetzt = () => innerWidth / innerHeight < .82 ? 'hoch' : 'quer';
let lager = {}, jetzt = null;                                           // schon geholte Klänge, laufender Film

/* ---------- Kann das Gerät? ---------- */
function gibt(fall) {
  if (!FAELLE[fall] || jetzt) return false;
  const n = navigator.connection; if (navigator.onLine === false || n && (n.saveData || /(^|-)[23]g$/.test(n.effectiveType || ''))) return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !HTMLElement.prototype.attachShadow) return false;
  return !!document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"');
}
const pfad = (f, d) => HIER + FAELLE[f].ordner + d + V;
const SP = l => l === 'en' || l === 'fr' || l === 'it' || l === 'es' ? l : 'de';
const bett = s => 'bett_' + s.id + '.mp3', rede = (lang, k) => lang + k + '.mp3';
const hole = (fall, d) => { const u = pfad(fall, d); return lager[u] || (lager[u] = fetch(u).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(() => { delete lager[u]; return null; })); };
const film = () => { const v = document.createElement('video'); v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.disablePictureInPicture = true; return v; };
let vorab = null;
function vor(fall, lang) {
  if (!gibt(fall) || vorab) return; const s = FAELLE[fall].szenen[0], v = film(), q = pfad(fall, `${s.id}_${formJetzt()}.mp4`);
  v.dataset.q = q; v.src = q; v.load(); vorab = { fall, v }; hole(fall, bett(s)); s[SP(lang)].s.forEach(t => hole(fall, rede(SP(lang), t[0])));
}

/* ---------- Regen und Laterne am Gartentor ---------- */
const VS = 'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;varying vec2 u;uniform sampler2D T;uniform float t,sv;uniform vec2 L;
float h(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
float regen(vec2 q,float n,float v,float P,float l,float b,float s){q.x=(q.x+q.y*.05)*n;float c=floor(q.x),r=h(c+s),y=q.y-t*v*(.85+.3*r)-r*19.;float k=floor(y/P),f=fract(y/P),z=h2(vec2(c+s,k));float x=abs(fract(q.x)-.5-(z-.5)*.62);return step(.42,z)*smoothstep(b,b*.25,x)*smoothstep(0.,l*.75,f)*smoothstep(l,l*.86,f)*(.5+.5*z);}
void main(){vec3 c=texture2D(T,u).rgb;vec2 q=vec2(u.x*sv,u.y),l=vec2(L.x*sv,L.y);vec2 dl=q-l;float d=length(dl);
 float f=(n1(t*1.7)-.5)*1.1+(n1(t*6.3+9.)-.5)*.55;f-=.5*smoothstep(.86,1.,n1(t*.9+4.));
 float warm=smoothstep(.02,.22,c.r-c.b);float nah=exp(-d*d/.09),weit=exp(-d*d/.62);
 c*=1.+f*(.20*nah+.17*warm*weit);
 float hof=exp(-d*d/.012)*.13+exp(-d*d/.05)*.075;c+=vec3(1.,.67,.34)*hof*(1.+f*.9);
 float g=smoothstep(.775,.85,u.y),hl=dot(c,vec3(.3,.5,.2));
 float z=n1(u.x*61.+t*2.1+n1(u.y*83.)*7.)*n1(u.y*97.-t*1.3+n1(u.x*47.)*5.);c*=1.+g*warm*(z-.25)*.55;
 for(int i=0;i<2;i++){float fi=float(i);vec2 r=vec2(q.x*(34.+fi*19.),(u.y-.70)*(64.+fi*34.));vec2 k=floor(r);float a=h2(k+fi*31.),e=t*(1.6+a)+a*9.,m=fract(e),j=h2(k+floor(e)*.37);vec2 w=fract(r)-.5-vec2(j-.5,h(j*91.)-.5)*.5;float s=length(w*vec2(1.,1.25)),R=.03+m*.27;c+=g*step(.5,j)*smoothstep(.09,.0,abs(s-R))*(1.-m)*(1.-m)*smoothstep(.13,.34,hl)*vec3(1.,.93,.8)*.34;}
 float r1=regen(q,26.,1.75,.62,.17,.045,3.),r2=regen(q,52.,1.45,.46,.15,.06,17.),r3=regen(q,96.,1.15,.33,.13,.09,41.);
 vec3 kalt=vec3(.62,.70,.82),gold=vec3(1.,.80,.52);float li=exp(-d*d/.055),mi=exp(-d*d/.30);
 c+=(kalt*(.085*r1+.075*r2+.06*r3)+gold*(r1*.34+r2*.42+r3*.40)*li+gold*(r1+r2+r3)*.07*mi)*(1.+f*.5);
 vec2 e=(u-.5)*vec2(1.,.92);c*=1.-.55*smoothstep(.32,.78,length(e));gl_FragColor=vec4(c,1.);}`;
const LICHT = { hoch: { a: [1536.5, 765], e: [1511, 792], ha: 1530 / 1.015, he: 1530 / 1.17 }, quer: { a: [1360, 765], e: [1470, 790], ha: 1530 / 1.015, he: 1530 / 1.22 }, lampe: [1226, 366] };
function lampe(form, t) {                                               // gleiche Kamerafahrt wie im Video
  const Q = LICHT[form], l = LICHT.lampe; let p = klemm(t / 10.6, 0, 1); p = p * p * (3 - 2 * p); const m = Q.ha * Math.pow(Q.he / Q.ha, p), z = 1 - (.085 * p - .03) * .1;
  return [.5 + (l[0] - (Q.a[0] + (Q.e[0] - Q.a[0]) * p)) * z / (m * FORM[form]), .5 + (l[1] - (Q.a[1] + (Q.e[1] - Q.a[1]) * p)) * z / m];
}
function regenwerk(c) {
  let gl = null; try { gl = c.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' }); } catch (e) {} if (!gl) return null;
  const P = gl.createProgram(), U = {};
  for (const [a, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const o = gl.createShader(a); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) return null; gl.attachShader(P, o); }
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null; gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  for (const n of ['T', 't', 'sv', 'L']) U[n] = gl.getUniformLocation(P, n);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
  return { male(v, form, ms) {
    if (v.readyState < 2 || gl.isContextLost()) return false;
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); } catch (e) { return false; }
    const l = lampe(form, v.currentTime); gl.viewport(0, 0, c.width, c.height); gl.uniform1f(U.t, (ms / 1000) % 600); gl.uniform1f(U.sv, FORM[form]); gl.uniform2f(U.L, l[0], l[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
  }, weg() { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}

/* ---------- Aussehen ---------- */
const CSS = `:host{all:initial;position:fixed;inset:0;z-index:2147482000;display:block;background:#060405;color:#efe6d6;font-family:Inter,system-ui,sans-serif;overflow:hidden;overscroll-behavior:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;transition:opacity .45s}
:host(.geht){opacity:0;pointer-events:none}
*{box-sizing:border-box}
.buehne{position:absolute;inset:0;overflow:hidden;cursor:pointer}
video,canvas{position:absolute;display:block;pointer-events:none;visibility:hidden}video.an,canvas.an{visibility:visible}
.nacht{position:absolute;inset:0;background:#060405;opacity:0;pointer-events:none;transition:opacity .42s linear}.nacht.zu{opacity:1}
.unten{position:absolute;left:0;right:0;pointer-events:none;background:linear-gradient(#06040500,#06040566 calc(var(--k)*.4),#060405d9 calc(var(--k)*.76),#060405 var(--k))}
.leiste{position:absolute;z-index:3;left:0;right:0;top:0;display:flex;gap:4px;margin:0;padding:max(10px,env(safe-area-inset-top)) 14px 26px;list-style:none;background:linear-gradient(#060405b0,#06040500);pointer-events:none}
.leiste li{flex:1;display:flex}.leiste button{flex:1;height:24px;padding:0;border:0;background:none;cursor:pointer;pointer-events:auto}
.leiste i{display:block;height:3px;border-radius:2px;background:#efe6d640;overflow:hidden}.leiste b{display:block;height:100%;width:0;background:#e0b96a}
.text{position:absolute;z-index:2;left:0;right:0;bottom:0;margin:0 auto;max-width:620px;padding:0 24px max(14px,env(safe-area-inset-bottom));min-height:186px;display:flex;flex-direction:column;justify-content:flex-start;pointer-events:none}
.zeile{display:flex;justify-content:space-between;align-items:center;gap:12px}
.zeit{margin:0;color:#e0b96a;font:700 14px/1.3 Inter,system-ui,sans-serif;letter-spacing:.1em;text-wrap:balance;text-shadow:0 0 3px #000,0 1px 8px #000}
.satz{margin:9px 0 0;font:19px/1.45 'Special Elite',monospace;text-wrap:pretty;text-shadow:0 0 3px #000,0 1px 8px #000}
.zeit,.satz span{opacity:0;transition:opacity .6s}.zeit.da,.satz span.da{opacity:1}
.wink{margin:auto 0 0;padding-top:8px;font:12px/1.3 Inter,system-ui,sans-serif;color:#b7a78f;text-align:center;text-shadow:0 0 3px #000;opacity:0;transition:opacity .8s}.wink.da{opacity:1}
.weg{flex:none;margin:-14px -6px -9px 0;pointer-events:auto;font:500 14px/1.2 Inter,system-ui,sans-serif;color:#efe6d6;background:#1b1115e0;border:1px solid #574046;border-radius:999px;padding:0 15px;min-height:44px;cursor:pointer}
:focus{outline:none}:focus-visible{outline:2px solid #e0b96a;outline-offset:3px}
.lade{position:absolute;z-index:3;left:0;right:0;top:44%;margin:0;text-align:center;font:15px/1.4 'Special Elite',monospace;color:#b7a78f;opacity:0;transition:opacity .3s;pointer-events:none}.lade.da{opacity:1}
.voll .unten{background:linear-gradient(#06040500,#06040580 26%,#060405c8 62%,#060405e0)}
@media (min-width:900px){.text{max-width:760px;text-align:center;align-items:center;min-height:150px}.satz{font-size:21px;text-wrap:balance}.satz span{display:block}.leiste{justify-content:center}.leiste li{max-width:100px}.weg{position:fixed;right:26px;bottom:26px;margin:0}}
@media (max-height:480px) and (orientation:landscape){.text{margin:0;right:auto;max-width:50%;min-height:132px;text-align:left;align-items:flex-start}.weg{position:fixed;right:calc(16px + env(safe-area-inset-right));bottom:16px;margin:0}.satz{font-size:16px}}`;

/* ---------- Der Film ---------- */
function spiele(fall, opt) {
  try { return zeige(fall, opt || {}); }
  catch (e) { const w = document.getElementById('tfFilm'); if (w) w.remove(); document.documentElement.style.overflow = ''; jetzt = null; return Promise.resolve({ r: 'fehler', i: 0 }); }      // dann zeigt das Spiel die Gemälde
}
function zeige(fall, opt) {
  if (!gibt(fall)) return Promise.resolve({ r: 'fehler', i: 0 });
  const SZ = FAELLE[fall].szenen, N = SZ.length, lang = SP(opt.lang), X = TEXTE[lang], ton = Object.assign({ v: 1, a: 1 }, opt.ton), stumm = !(ton.v > .001 || ton.a > .001);
  const wirt = document.createElement('div'), W = wirt.attachShadow({ mode: 'open' }); wirt.id = 'tfFilm'; wirt.tabIndex = -1; wirt.setAttribute('role', 'dialog'); wirt.setAttribute('aria-modal', 'true'); wirt.setAttribute('aria-label', X.film);
  W.innerHTML = `<style>${CSS}</style><div class="buehne"><canvas></canvas><div class="unten"></div><div class="nacht zu"></div></div>
<ol class="leiste">${SZ.map((s, i) => `<li><button data-i="${i}" aria-label="${X.szene} ${i + 1}: ${s[lang].z[1]}"><i><b></b></i></button></li>`).join('')}</ol><p class="lade">${X.lade}</p>
<div class="text"><div class="zeile"><p class="zeit"></p><button class="weg">${X.weg}</button></div><p class="satz" aria-live="polite"></p><p class="wink">${X.wink}</p></div>`;
  const $ = s => W.querySelector(s), buehne = $('.buehne'), c = $('canvas'), nacht = $('.nacht'), zeit = $('.zeit'), satz = $('.satz'), balken = [...W.querySelectorAll('.leiste b')];
  const E = [vorab && vorab.fall === fall ? vorab.v : film(), film()]; vorab = null; buehne.prepend(...E);
  const AB = new AbortController(), sig = { signal: AB.signal }, fokus = document.activeElement;
  let form = null, nr = -1, laeuft = false, wort = 0, lauf_nr = 0, t0 = 0, mitTon = false, frist = 0, stockt = 0, stocktZ = 0, zu = false, K = null, puf = {}, spielt = [], regen, bild = 0, wach = null, fertig;
  const ENDE = new Promise(r => fertig = r), rolle = document.documentElement.style, rolleVor = rolle.overflow;      // am Rechner kein Rollbalken neben dem Film

  /* Bildfläche: Oben wird nie etwas abgeschnitten (Köpfe), unten darf unter dem Text etwas wegfallen. */
  const el = i => E[i % 2], quelle = i => pfad(fall, `${SZ[i].id}_${form}.mp4`);
  function lade(i) { if (i >= N) return; const v = el(i), q = quelle(i); if (v.dataset.q !== q || v.error) { v.classList.remove('an'); v.dataset.q = q; v.src = q; v.load(); } }
  function legen() {
    const B = innerWidth, H = innerHeight, neu = formJetzt(); let w, h, y;
    if (neu === 'hoch') { w = Math.min(B, H * .5625 * 1.12); h = w / .5625; y = 0; }
    else { w = Math.min(Math.max(B, H * 16 / 9), B * 1.1); h = w * 9 / 16; y = Math.min(0, (H - h) * .12); }
    const voll = neu === 'quer' && h > H - 2; buehne.classList.toggle('voll', voll);
    for (const e of [...E, c]) Object.assign(e.style, { left: (B - w) / 2 + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    const p = Math.min(devicePixelRatio || 1, 2.6, 1080 / Math.min(w, h)); c.width = Math.round(w * p); c.height = Math.round(h * p);
    const u = $('.unten').style, oben = voll ? H - (H < 480 ? 210 : 250) : Math.min(h - 150, H - 235); u.top = oben + 'px'; u.height = (H - oben) + 'px'; u.setProperty('--k', (Math.min(h, H) - oben - 1) + 'px');
    if (neu !== form) { const war = form; form = neu; if (war && nr >= 0) szene(nr); }
  }

  /* Klang: Eine eigene Tonspur je Szene, das Klangbett tritt beim Sprechen zurück. Ohne Ton führt das Video die Uhr. */
  function klangAn() {
    if (stumm) return; try {
      const x = new (window.AudioContext || window.webkitAudioContext)(); K = { x, haupt: x.createGain(), bett: x.createGain(), duck: x.createGain(), st: x.createGain() };
      K.bett.gain.value = klemm(ton.a, 0, 1.4); K.st.gain.value = STIMME * klemm(ton.v, 0, 1); K.duck.connect(K.bett).connect(K.haupt); K.st.connect(K.haupt); K.haupt.connect(x.destination); if (x.state !== 'running') x.resume().catch(() => {});
    } catch (e) { K = null; }
  }
  const holt = d => puf[d] || (puf[d] = hole(fall, d).then(b => b && K ? K.x.decodeAudioData(b.slice(0)) : null).catch(() => null).then(p => puf[d] = p));
  const klaenge = i => K && SZ[i] ? [holt(bett(SZ[i])), ...(ton.v > .001 ? SZ[i][lang].s.map(s => holt(rede(lang, s[0]))) : [])] : [];
  const uhr = () => mitTon ? K.x.currentTime - t0 : el(Math.max(nr, 0)).currentTime;
  function klang(d, ziel, wann, ab, dauer, sanft) {
    const p = puf[d]; if (!p || !p.duration) return; const q = K.x.createBufferSource(), g = K.x.createGain(), spaet = Math.max(0, K.x.currentTime - wann); q.buffer = p; q.connect(g).connect(ziel);
    if (sanft) { g.gain.setValueAtTime(0, K.x.currentTime); g.gain.linearRampToValueAtTime(1, K.x.currentTime + .7); }
    if (spaet < dauer) q.start(Math.max(wann, K.x.currentTime), ab + spaet, dauer - spaet); spielt.push([q, g]);
  }
  /* Die Tonspur an das laufende Bild hängen: am Anfang der Szene, oder mittendrin, wenn das Gerät den Ton erst später freigibt (dann ohne halbe Sätze). */
  function tonAn(S, v, mitten) {
    const x = K.x, D = K.duck.gain; if (mitten) stille(.03);
    t0 = x.currentTime + .02 - v.currentTime - klemm(x.outputLatency || 0, 0, .3); D.cancelScheduledValues(0); D.setValueAtTime(1, x.currentTime); klang(bett(S), K.duck, t0, 0, S.T + 1.5, mitten); mitTon = true;
    if (ton.v > .001) for (const [k, wann, ab, bis] of S[lang].s) {
      if (t0 + wann < x.currentTime - .1) continue;
      klang(rede(lang, k), K.st, t0 + wann, ab, bis - ab); D.setTargetAtTime(LEISE, Math.max(x.currentTime, t0 + wann - .22), .09); D.setTargetAtTime(1, t0 + wann + bis - ab - .12, .45);
    }
  }
  function stille(tau) { if (!K) return; const t = K.x.currentTime; for (const [q, g] of spielt) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, tau); try { q.stop(t + tau * 5); } catch (e) {} } spielt = []; }

  /* Ablauf */
  function ende(r) {
    if (zu) return; zu = true; laeuft = false; lauf_nr++; clearTimeout(stocktZ); cancelAnimationFrame(bild); AB.abort(); if (K && K.x.state === 'suspended') K.x.resume().catch(() => {}); stille(.16); E.forEach(v => v.pause());
    try { wach && wach.release(); } catch (e) {} wirt.classList.add('geht'); rolle.overflow = rolleVor; jetzt = null; fertig({ r, i: Math.max(nr, 0) });
    setTimeout(() => { E.forEach(v => { v.removeAttribute('src'); v.load(); }); if (regen) regen.weg(); if (K) K.x.close().catch(() => {}); lager = {}; wirt.remove(); try { fokus && fokus.isConnected && fokus.focus({ preventScroll: true }); } catch (e) {} }, 1000);
  }
  /* Es geht erst los, wenn das Video voraussichtlich ohne Stocken durchläuft. Dauert das zu lange, ist das Netz zu langsam für den Film. */
  const voraus = v => { const b = v.buffered; return b.length ? b.end(b.length - 1) : 0; };
  const bereit = v => new Promise((ok, no) => {
    const seit = performance.now(), z = setInterval(schau, 90); schau();
    function schau() { const lang = performance.now() - seit, da = v.readyState >= 4 || v.readyState === 3 && voraus(v) > (lang > GEDULD ? 3 : 6); if (da || zu || v.error || lang > GEDULD) { clearInterval(z); da ? ok() : no(); } }
  });
  const hoechstens = (p, ms) => Promise.race([p, warte(ms)]);
  async function szene(i, weich) {
    const ich = ++lauf_nr, S = SZ[i], v = el(i), war = nacht.classList.contains('zu'); laeuft = false; stockt = 0; clearTimeout(stocktZ); nacht.classList.add('zu'); [zeit, ...satz.children, $('.wink')].forEach(e => e.classList.remove('da'));
    stille(weich ? .22 : .1); if (K && K.x.state === 'suspended' && !document.hidden) K.x.resume().catch(() => {}); if (!war) await warte(BLENDE * 1000); if (ich !== lauf_nr) return;
    E.forEach(e => e.pause()); nr = i; lade(i); const lz = setTimeout(() => $('.lade').classList.add('da'), 700);
    try { await Promise.all([bereit(v), hoechstens(Promise.all(klaenge(i)), 6000)]); } catch (e) { clearTimeout(lz); if (ich === lauf_nr) ende('fehler'); return; }
    clearTimeout(lz); $('.lade').classList.remove('da'); if (ich !== lauf_nr) return;
    if (v.currentTime > .01) { v.currentTime = 0; await hoechstens(new Promise(r => v.addEventListener('seeked', r, { once: true })), 900); if (ich !== lauf_nr) return; }
    zeit.textContent = S[lang].z[1]; satz.replaceChildren(...S[lang].w.flatMap((w, k) => { const s = document.createElement('span'); s.textContent = w[1]; return k ? [' ', s] : [s]; })); wort = 0;
    try { await v.play(); } catch (e) { if (ich === lauf_nr && !document.hidden) ende('fehler'); return; } if (ich !== lauf_nr) return;
    c.classList.remove('an'); E.forEach(e => e.classList.toggle('an', e === v)); mitTon = false; frist = 0; if (K && K.x.state === 'running') tonAn(S, v);
    laeuft = true; nacht.classList.remove('zu'); lade(i + 1); klaenge(i + 1);
  }
  function weiter() { if (!laeuft || uhr() < .4) return; if (nr + 1 < N) szene(nr + 1, true); else ende('ende'); }
  function lauf(ms) {
    bild = requestAnimationFrame(lauf); if (document.hidden || nr < 0) return; const S = SZ[nr], v = el(nr);
    if (S.licht && laeuft && regen !== null) { if (regen === undefined) regen = regenwerk(c); if (regen && regen.male(v, form, ms)) c.classList.add('an'); else c.classList.remove('an'); }
    if (laeuft && K && !stockt) {                                                                            // Ton vom Gerät unterbrochen (Anruf) oder noch nicht da: Das Video führt, der Ton setzt wieder ein, sobald er darf
      if (K.x.state === 'running') { frist = 0; if (!mitTon && v.currentTime < S.T - 1) tonAn(S, v, true); } else if (mitTon && performance.now() > frist) mitTon = false;
    }
    const t = laeuft ? uhr() : 0; balken.forEach((b, k) => b.style.width = (k < nr ? 100 : k > nr ? 0 : klemm(t / S.T, 0, 1) * 100) + '%'); if (!laeuft) return;
    if (t >= S[lang].z[0]) zeit.classList.add('da'); while (wort < S[lang].w.length && t >= S[lang].w[wort][0]) satz.children[wort++].classList.add('da');
    if (nr === 0) $('.wink').classList.toggle('da', t > 1.6 && t < 6.5);
    if (nr + 1 < N && t > S.T - BLENDE) nacht.classList.add('zu'); if (t >= S.T - .02) { if (nr + 1 < N) szene(nr + 1, true); else ende('ende'); }
  }
  /* Stockt das Video, wartet der Ton. Kommt nichts mehr, geht es im Spiel mit den Gemälden weiter. */
  const weiterNachStocken = () => { if (!stockt) return; stockt = 0; clearTimeout(stocktZ); $('.lade').classList.remove('da'); if (mitTon) { frist = performance.now() + 1500; K.x.resume().catch(() => {}); } };
  E.forEach(v => {
    v.addEventListener('waiting', () => { if (!laeuft || stockt || v !== el(nr) || v.currentTime < .1 || v.currentTime > SZ[nr].T - .3) return; stockt = 1; if (mitTon) K.x.suspend(); const ich = lauf_nr; setTimeout(() => stockt && ich === lauf_nr && $('.lade').classList.add('da'), 500); stocktZ = setTimeout(() => stockt && ich === lauf_nr && ende('fehler'), GEDULD); }, sig);
    v.addEventListener('playing', weiterNachStocken, sig); v.addEventListener('error', () => laeuft && v === el(nr) && ende('fehler'), sig);
  });
  W.addEventListener('click', e => {
    e.stopPropagation(); const b = e.target.closest('button'); if (K && K.x.state !== 'running' && !stockt) K.x.resume().catch(() => {});
    if (!b) return weiter(); if (b.classList.contains('weg')) return ende('weg'); if (nr >= 0) szene(+b.dataset.i, true);
  }, sig);
  addEventListener('keydown', e => {
    const k = e.key; if (k === 'Escape') ende('weg'); else if (k === 'ArrowRight') weiter(); else if (k === 'ArrowLeft') { if (laeuft) szene(Math.max(0, uhr() > 2 ? nr : nr - 1), true); } else if (k === 'Tab' || k === 'Enter' || k === ' ') { if (k === 'Tab') { e.preventDefault(); const L = [...W.querySelectorAll('button')], a = L.indexOf(W.activeElement); L[(a + (e.shiftKey ? -1 : 1) + L.length) % L.length].focus(); } e.stopPropagation(); return; } else return;
    e.preventDefault(); e.stopPropagation();
  }, { signal: AB.signal, capture: true });
  document.addEventListener('visibilitychange', () => {
    if (nr < 0) return; const v = el(nr); if (document.hidden) { if (K) K.x.suspend().catch(() => {}); v.pause(); return; }
    frist = performance.now() + 1500; if (K && !stockt) K.x.resume().catch(() => {}); if (laeuft) v.play().catch(() => {}); else szene(nr); sperre();
  }, sig);
  const sperre = () => { try { navigator.wakeLock && navigator.wakeLock.request('screen').then(w => { if (zu) w.release(); else wach = w; }).catch(() => {}); } catch (e) {} };
  addEventListener('resize', legen, sig);
  jetzt = { szene, uhr, weiter, SZ, E, K: () => K, ende, stelle: async s => { const v = el(nr); v.pause(); if (K) await K.x.suspend(); stockt = 1; await new Promise(r => { v.addEventListener('seeked', r, { once: true }); v.currentTime = s; }); if (K) t0 = K.x.currentTime - s; }, los: () => { stockt = 0; if (K) K.x.resume(); return el(nr).play(); }, zustand: () => ({ nr, laeuft, form, mitTon, stockt, t: +uhr().toFixed(2), v: nr < 0 ? 0 : +el(nr).currentTime.toFixed(2), regen: regen === undefined ? 'noch nicht' : !!regen, bild: c.classList.contains('an') }) };
  document.body.append(wirt); rolle.overflow = 'hidden'; wirt.focus({ preventScroll: true }); klangAn(); sperre(); legen(); szene(0); bild = requestAnimationFrame(lauf);
  return ENDE;
}
window.tfFilm = { gibt, vor, spiele, laeuft: () => !!jetzt, stopp: () => jetzt && jetzt.ende('weg'), __: { FAELLE, jetzt: () => jetzt } };
})();
