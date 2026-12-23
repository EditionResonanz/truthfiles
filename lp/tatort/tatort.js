/* Truth Files · Orte betreten (Fall 1: Carls Zimmer, Löwen-Apotheke, Lottes Zimmer, Dunkelkammer)
   Gemälde des Spiels als begehbare 3D-Räume: wischen = umsehen, auf ein Leuchten tippen = hingehen und untersuchen.
   Diese kleine Datei liegt immer im Kopf der Seite, die Räume selbst (raum.js, orte/, Gitter, Bilder, Klänge) holt sie erst, wenn sie gebraucht werden.
   Das Spiel behält alles in der Hand: Uhr, Kosten, Texte, Stimmen, Indizien und Spielstand. Der Raum meldet nur, was angetippt wurde.
     tfTatort.kann()      kann dieses Gerät Räume zeigen (WebGL2 mit echter Grafikkarte)?
     tfTatort.gut()       … und reichen Netz und Speicher, um sie von sich aus anzubieten? (gilt für die ganze Sitzung)
     tfTatort.vor(ort)    leise vorladen (4 bis 7 MB je Ort)
     tfTatort.oeffne(o)   → 'zu' (verlassen) | 'bild' (lieber das Bild) | 'fehler' (Raum geht hier nicht, dann zeigt das Spiel das Bild)
     tfTatort.zu(), auf() sofort schließen, ist er offen?   gemaelde(ort) Startbild eines Ortes   melde(was, wert) dem offenen Raum etwas sagen (Gewicht auf die Waage)
   o = { ort, lang, spuren:[{id,l}], kosten, da(), untersuche(id), extras:[{id,l,tun}], extra(id), extraDa(id), blatt(), blattZu(), uhr(), minus(m), ton(), redet(), ruht(), tonBlatt() }
   extras zählen nicht zu den Stellen und kosten nichts (Schrank, Waage); fehlt o.ort, ist es Carls Zimmer.
   o.schon(id), o.geschehen(id): ist ein Ereignis des Ortes schon passiert, und jetzt ist es passiert (das Spiel merkt es sich)
   o.deckt(): liegt gerade etwas ganz über dem Raum (Tasse einstäuben)? Dann wird nicht gezeichnet, die Geräusche laufen weiter
   o.sagt(schlüssel): jemand spricht im Raum (Minna, Rosa, der Meister, am Ende der Erzähler); der Satz steht immer auch da
   Wer zum ersten Mal in einem Raum ist, sieht während des Ladens, womit man sich umsieht, geht und untersucht (danach nur noch über das Fragezeichen). */
(() => {
'use strict';
const HIER = new URL('.', document.currentScript.src).href;
/* Je Ort: Startbild (deckungsgleich mit dem ersten Blick im Raum), Name, Beschriftung des Ausgangs. ohne = Text unter dem Bild, wenn es keine Bildfassung gibt */
const ORT = {
  zimmer: { bild: 'raum/gemaelde.webp', fr: {"titel": "La chambre de Carl", "raus": "Quitter les lieux", "ziel": "Fouille la chambre à la recherche d’indices."}, de: { titel: 'Carls Zimmer', raus: 'Tatort verlassen', ziel: 'Such das Zimmer nach Spuren ab.' }, en: { titel: 'Carl’s room', raus: 'Leave the scene', ziel: 'Search the room for clues.' } },
  apotheke: { bild: 'orte/apotheke/gemaelde.webp', fr: {"titel": "Pharmacie du Lion", "raus": "Quitter la pharmacie", "alle": "Il n’y a plus rien à trouver ici", "ein": "Seidel travaille au fond, dans son laboratoire. Le registre des poisons est ouvert sur le comptoir.", "schritte": "Des pas dans la ruelle.", "steht": "Quelqu’un s’est arrêté devant la vitrine.", "ziel": "Regarde qui s’est inscrit au registre des poisons."}, de: { titel: 'Löwen-Apotheke', raus: 'Apotheke verlassen', ziel: 'Sieh nach, wer sich ins Giftbuch eingetragen hat.', alle: 'Hier gibt es nichts mehr zu finden', ein: 'Seidel arbeitet hinten im Labor. Das Giftbuch liegt offen auf der Theke.', schritte: 'Schritte in der Gasse.', steht: 'Jemand ist vor dem Schaufenster stehen geblieben.' },
    en: { titel: 'Lion Pharmacy', raus: 'Leave the pharmacy', ziel: 'See who signed the poisons register.', alle: 'There is nothing more to find here', ein: 'Seidel is working in the laboratory at the back. The poisons register lies open on the counter.', schritte: 'Footsteps in the lane.', steht: 'Someone has stopped outside the shop window.' } },
  lotte: { bild: 'orte/lotte/gemaelde.webp', fr: {"titel": "La chambre de Lotte", "raus": "Sortir sans bruit", "alle": "Il n’y a plus rien à trouver ici", "ein": "Minna t’a fait entrer par l’escalier de service. Elle tend l’oreille près de la porte dérobée.", "tor": "En bas, on ouvre la porte du jardin.", "minna": "Minna : « Mademoiselle ! Il faut tout remettre comme avant ! »", "haus": "La porte d’entrée.", "treppe": "Elle monte l’escalier.", "flur": "Des pas dans le couloir.", "zieht": "Minna t’entraîne par la porte dérobée.", "spurlos": "Lotte fredonne. Elle ne se doute pas que quelqu’un est venu.", "knapp": "Il était moins une. Lotte fredonne, elle n’a rien remarqué.", "offen": {"schrank": "Le fredonnement s’arrête. L’armoire est restée ouverte.", "lade": "Le fredonnement s’arrête. Un tiroir est resté ouvert.", "kasten": "Le fredonnement s’arrête. Sa boîte à couture est restée ouverte."}, "hinab": "Descendre l’escalier de service", "ziel": "Fouille la chambre avant le retour de Lotte.", "zielZu": "Referme tout ce qui est ouvert, puis sors."}, de: { titel: 'Lottes Zimmer', raus: 'Leise hinaus', ziel: 'Durchsuche das Zimmer, bevor Lotte heimkommt.', zielZu: 'Schließ alles, was offen steht, und geh hinaus.', alle: 'Hier gibt es nichts mehr zu finden', ein: 'Minna hat dich über die Hintertreppe hereingelassen. Sie horcht an der Tapetentür.', tor: 'Unten geht das Gartentor.', minna: 'Minna: „Das Fräulein! Alles muss liegen wie vorher!“', haus: 'Die Haustür.', treppe: 'Sie kommt die Treppe herauf.', flur: 'Schritte im Flur.', zieht: 'Minna zieht dich durch die Tapetentür.',
      spurlos: 'Lotte summt vor sich hin. Sie ahnt nicht, dass jemand hier war.', knapp: 'Keinen Atemzug zu früh. Lotte summt, sie hat nichts bemerkt.', offen: { schrank: 'Das Summen bricht ab. Der Schrank steht noch offen.', lade: 'Das Summen bricht ab. Eine Schublade steht noch offen.', kasten: 'Das Summen bricht ab. Ihr Nähkästchen steht noch offen.' }, hinab: 'Die Hintertreppe hinunter' },
    en: { titel: 'Lotte’s room', raus: 'Slip out quietly', ziel: 'Search the room before Lotte comes home.', zielZu: 'Close whatever is open, then get out.', alle: 'There is nothing more to find here', ein: 'Minna let you in by the back stairs. She is listening at the hidden door.', tor: 'Below, the garden gate.', minna: 'Minna: “It’s the young lady! Everything must lie as it was!”', haus: 'The front door.', treppe: 'She is coming up the stairs.', flur: 'Footsteps in the corridor.', zieht: 'Minna pulls you through the hidden door.',
      spurlos: 'Lotte hums to herself. She has no idea that anyone was here.', knapp: 'Not a breath too soon. Lotte hums, she has noticed nothing.', offen: { schrank: 'The humming stops. The wardrobe is still open.', lade: 'The humming stops. A drawer is still open.', kasten: 'The humming stops. Her sewing box is still open.' }, hinab: 'Down the back stairs' } },
  dunkel: { bild: 'orte/dunkel/gemaelde.webp', fr: {"titel": "Chambre noire", "raus": "Quitter la chambre noire", "alle": "Il n’y a plus rien à trouver ici", "ein": "Rosa a refermé derrière toi. L’une des plaques de verre en dit plus long qu’elle n’ose le faire.", "zaehlt": "Rosa compte tout bas jusqu’à trois.", "wiegen": "Glisse le doigt de gauche à droite pour balancer la cuvette, jusqu’à ce que l’image apparaisse.", "wiegenMaus": "Fais glisser la souris de gauche à droite pour balancer la cuvette, jusqu’à ce que l’image apparaisse.", "heben": "Sortir du bain", "blass": "Encore trop pâle. Continue de balancer.", "jetzt": "Rosa : « Maintenant ! Sinon, tout va noircir. »", "schwarz": "Trop tard, le papier est noir. Rosa prend une feuille neuve.", "schritte": "À côté, la porte de la boutique s’ouvre.", "meister": "Rosa : « Le patron ! Le verrou, vite ! »", "zu": "Le verrou est mis.", "richter": "Richter : « Madame Teuber ? Pourquoi est-ce fermé ? »", "rosaSagt": "Rosa : « Le papier est sorti, patron. Un instant ! »", "papier": "Rosa : « La porte ! Le papier ! »", "richter2": "Richter : « Pardon, madame Teuber. »", "fort": "Richter retourne à la boutique. « J’aurais pu y perdre ma place », dit Rosa.", "schleier": "Une pile de papier est perdue. Ton épreuve, elle, sèche sur le fil, intacte.", "hinaus": "Sortir par la cour", "ziel": "Trouve la bonne plaque de verre et tires-en une épreuve.", "zielWiegen": "Balance la cuvette jusqu’à ce que l’image soit nette, puis sors l’épreuve du bain.", "zielRiegel": "Pousse le verrou avant que le patron n’entre.", "kommt": "L’image apparaît. Balance encore, jusqu’à ce qu’elle soit nette."}, de: { titel: 'Dunkelkammer', raus: 'Dunkelkammer verlassen', ziel: 'Finde die richtige Glasplatte und mach einen Abzug.', zielWiegen: 'Wiege die Schale, bis das Bild klar ist, und heb den Abzug heraus.', zielRiegel: 'Schieb den Riegel vor, bevor der Meister hereinkommt.', alle: 'Hier gibt es nichts mehr zu finden', ein: 'Rosa hat hinter dir zugemacht. Eine der Glasplatten verrät mehr, als sie dir sagen will.', zaehlt: 'Rosa zählt leise bis drei.',
      wiegen: 'Wische hin und her und wiege die Schale, bis das Bild kommt.', wiegenMaus: 'Zieh mit der Maus hin und her und wiege die Schale, bis das Bild kommt.', heben: 'Herausheben', kommt: 'Das Bild kommt. Wiege weiter, bis es klar ist.', blass: 'Noch zu blass. Wiege weiter.', jetzt: 'Rosa: „Jetzt! Sonst wird es schwarz.“', schwarz: 'Zu lange, das Papier ist schwarz. Rosa legt ein neues ein.',
      schritte: 'Nebenan geht die Ladentür.', meister: 'Rosa: „Der Meister! Der Riegel, schnell!“', zu: 'Der Riegel sitzt.', richter: 'Richter: „Frau Teuber? Warum ist hier zu?“', rosaSagt: 'Rosa: „Das Papier liegt offen, Meister. Gleich!“', papier: 'Rosa: „Tür zu! Das Papier!“', richter2: 'Richter: „Verzeihung, Frau Teuber.“',
      fort: 'Richter geht zurück in den Laden. „Das hätte mich die Stelle gekostet“, sagt Rosa.', schleier: 'Ein Stoß Papier ist verdorben. Dein Abzug hängt heil an der Leine.', hinaus: 'Über den Hof hinaus' },
    en: { titel: 'Darkroom', raus: 'Leave the darkroom', ziel: 'Find the right glass plate and make a print.', zielWiegen: 'Rock the tray until the picture is clear, then lift out the print.', zielRiegel: 'Slide the bolt before the master comes in.', alle: 'There is nothing more to find here', ein: 'Rosa has closed the door behind you. One of the glass plates says more than she dares to.', zaehlt: 'Rosa counts to three under her breath.',
      wiegen: 'Swipe back and forth and rock the tray until the picture appears.', wiegenMaus: 'Drag the mouse back and forth and rock the tray until the picture appears.', heben: 'Lift it out', kommt: 'Here it comes. Keep rocking until the picture is clear.', blass: 'Still too pale. Keep rocking.', jetzt: 'Rosa: “Now! Or it will turn black.”', schwarz: 'Too long, the paper has gone black. Rosa lays in a fresh sheet.',
      schritte: 'Next door, the shop bell rings.', meister: 'Rosa: “The master! The bolt, quick!”', zu: 'The bolt is home.', richter: 'Richter: “Mrs Teuber? Why is this locked?”', rosaSagt: 'Rosa: “The paper is out, sir. One moment!”', papier: 'Rosa: “Shut the door! The paper!”', richter2: 'Richter: “I beg your pardon, Mrs Teuber.”',
      fort: 'Richter goes back to the shop. “That would have cost me my place,” says Rosa.', schleier: 'A stack of paper is ruined. Your print is hanging on the line, unharmed.', hinaus: 'Out through the yard' } }
};
const TEXT = {
  de: { laden: 'Der Raum entsteht …', zielT: 'Ziel', bild: 'Lieber als Bild ansehen', ton: 'Ton und Lautstärke', pfeil: 'Zur nächsten Stelle drehen',
    wischen: 'Wische, um dich umzusehen', ziehen: 'Halte die linke Maustaste gedrückt und zieh, um dich umzusehen', tippLeuchten: 'Tippe auf ein Leuchten, um hinzugehen', klickLeuchten: 'Klicke auf ein Leuchten, um hinzugehen',
    tippBoden: 'Tippe auf den Boden, um dorthin zu gehen', klickBoden: 'Klicke auf den Boden, um dorthin zu gehen. Die Pfeiltasten gehen auch.', alle: 'Alle Stellen untersucht', ruckel: 'Ruckelt es? Als Bild ansehen', zaeh: 'Ruckelt es? Zurück zur Akte',
    flaeche: (n) => `${n}. Wischen zum Umsehen, tippen zum Hingehen.`, stand: (n, a) => `${n} von ${a} Stellen untersucht`, unterLab: (l) => `${l} untersuchen`, fertigLab: (l) => `${l}, untersucht`, oeffnen: 'öffnen', oeffnenLab: (l) => `${l} öffnen`,
    hilfe: 'So bewegst du dich', frag: 'Steuerung anzeigen', los: 'Los geht’s', weiter: 'Weiter', links: 'Nach links drehen', rechts: 'Nach rechts drehen',
    maus: [['Umsehen', 'Linke Maustaste gedrückt halten und ziehen'], ['Untersuchen', 'Auf ein Leuchten klicken'], ['Gehen', 'Auf den Boden klicken'], ['Mit Tasten', 'Pfeiltasten: drehen und gehen']],
    finger: [['Umsehen', 'Mit dem Finger wischen'], ['Untersuchen', 'Auf ein Leuchten tippen'], ['Gehen', 'Auf den Boden tippen']] },
  fr: { ...{"laden": "La pièce prend forme …", "bild": "Voir plutôt l’image", "ton": "Son et volume", "pfeil": "Se tourner vers l’endroit suivant", "wischen": "Balaie l’écran pour regarder autour de toi", "ziehen": "Maintiens le bouton gauche de la souris et fais glisser pour regarder autour de toi", "tippLeuchten": "Touche une lueur pour t’en approcher", "klickLeuchten": "Clique sur une lueur pour t’en approcher", "tippBoden": "Touche le sol pour t’y rendre", "klickBoden": "Clique sur le sol pour t’y rendre. Les flèches du clavier marchent aussi.", "alle": "Tous les endroits examinés", "ruckel": "Ça saccade ? Voir l’image", "zaeh": "Ça saccade ? Retour au dossier", "oeffnen": "ouvrir", "hilfe": "Comment te déplacer", "frag": "Afficher les commandes", "los": "C’est parti", "weiter": "Continuer", "links": "Tourner à gauche", "rechts": "Tourner à droite", "maus": [["Regarder", "Maintenir le bouton gauche et faire glisser"], ["Examiner", "Cliquer sur une lueur"], ["Avancer", "Cliquer sur le sol"], ["Au clavier", "Flèches : tourner et avancer"]], "finger": [["Regarder", "Balayer l’écran du doigt"], ["Examiner", "Toucher une lueur"], ["Avancer", "Toucher le sol"]], "zielT": "Objectif"},
    flaeche: (n) => `${n}. Balayer pour regarder, toucher pour avancer.`, stand: (n, a) => `${n} ${n > 1 ? 'endroits examinés' : 'endroit examiné'} sur ${a}`, unterLab: (l) => `Examiner : ${l}`, fertigLab: (l) => `${l}, déjà vu`, oeffnenLab: (l) => `Ouvrir : ${l}` },
  en: { laden: 'The room is taking shape …', zielT: 'Goal', bild: 'View it as a picture instead', ton: 'Sound and volume', pfeil: 'Turn to the next spot',
    wischen: 'Swipe to look around', ziehen: 'Hold the left mouse button and drag to look around', tippLeuchten: 'Tap a glow to walk over to it', klickLeuchten: 'Click a glow to walk over to it',
    tippBoden: 'Tap the floor to walk there', klickBoden: 'Click the floor to walk there. The arrow keys work too.', alle: 'Every spot examined', ruckel: 'Not running smoothly? View it as a picture', zaeh: 'Not running smoothly? Back to the file',
    flaeche: (n) => `${n}. Swipe to look around, tap to walk over.`, stand: (n, a) => `${n} of ${a} spots examined`, unterLab: (l) => `Examine: ${l}`, fertigLab: (l) => `${l}, examined`, oeffnen: 'open', oeffnenLab: (l) => `Open: ${l}`,
    hilfe: 'How to move around', frag: 'Show the controls', los: 'Let’s go', weiter: 'Continue', links: 'Turn left', rechts: 'Turn right',
    maus: [['Look around', 'Hold the left mouse button and drag'], ['Examine', 'Click a glow'], ['Walk', 'Click the floor'], ['By keyboard', 'Arrow keys: turn and walk']],
    finger: [['Look around', 'Swipe with your finger'], ['Examine', 'Tap a glow'], ['Walk', 'Tap the floor']] }
};

/* ---------- Kann und soll dieses Gerät? ---------- */
let kannEs = null, sollEs = null, maxTex = 4096;
function kann() {
  if (kannEs !== null) return kannEs; kannEs = false;
  try {
    if (!HTMLElement.prototype.attachShadow || !window.AbortController || !window.ReadableStream || !window.PointerEvent) return false;
    const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !window.tfTatortProbe }); if (!g) return false;
    maxTex = g.getParameter(g.MAX_TEXTURE_SIZE); const x = g.getExtension('WEBGL_lose_context'), i = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : g.RENDERER)); if (x) x.loseContext(); kannEs = maxTex >= 2048 && (!!window.tfTatortProbe || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)); // ohne Grafikkarte ruckelt es: lieber das Bild
  } catch (e) {}
  return kannEs;
}
function gut() {
  if (sollEs !== null) return sollEs; if (!kann()) return sollEs = false; const n = navigator.connection || {};
  return sollEs = !(n.saveData || /2g|3g/.test(n.effectiveType || '') || (navigator.deviceMemory && navigator.deviceMemory < 2));
}
const klein = () => maxTex < 4096 || (navigator.deviceMemory || 8) < 4;

/* ---------- Laden ---------- */
let modul = null;
const hole = () => modul || (modul = import(HIER + 'raum.js').catch((e) => { modul = null; throw e; }));
const vor = (ort = 'zimmer') => { if (kann()) hole().then((m) => m.laden(ort, klein())).catch(() => {}); };

/* ---------- Aussehen ---------- */
const CSS = `:host{all:initial;position:fixed;inset:0;z-index:21;display:block;background:#080506;color:#f1e8d8;font-family:Inter,system-ui,sans-serif;overflow:hidden;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;outline:none;animation:her .3s}
@keyframes her{from{opacity:0}}
:host(.geht){opacity:0;pointer-events:none;transition:opacity .45s}
*{box-sizing:border-box}[hidden]{display:none!important}img{-webkit-user-drag:none}
#h{position:absolute;inset:0;--gold:#e8c27a}
#c{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block;cursor:grab;outline:none}#c.zieht{cursor:grabbing}
#vig,#leuchten{position:absolute;inset:0;pointer-events:none}#vig{background:radial-gradient(ellipse at 50% 46%,transparent 52%,#05030499 100%)}#leuchten{overflow:hidden}
button{font:inherit;color:inherit;cursor:pointer;margin:0}:focus{outline:none}:focus-visible{outline:2px solid #e8c27a;outline-offset:3px}
/* Vom Gemälde in den Raum */
#auftakt{position:absolute;inset:0;z-index:10;transition:opacity 1.9s ease .15s;background:#080506 var(--b) 50% 50%/cover}
#auftakt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#auftakt.durch{background:none}#auftakt.auf{opacity:0;pointer-events:none}
#laedt{position:absolute;inset:auto 0 0 0;padding:110px 24px max(30px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#080506d9 46%,#080506f2);text-align:center;transition:opacity .45s}
.durch #laedt{opacity:0;pointer-events:none}
#laedt p{margin:0 0 12px;font:18px/1.4 'Special Elite',monospace}
#balken{height:3px;width:min(260px,70vw);margin:0 auto 16px;border-radius:2px;background:#efe6d62e;overflow:hidden}#balken i{display:block;height:100%;width:0;background:#e8c27a;transition:width .35s}
.leise{min-height:44px;padding:8px 18px;border-radius:999px;border:1px solid #ffffff2b;background:#140c0ec7;font-size:15px;line-height:1.25}
#lieber{visibility:hidden;opacity:0;transition:opacity .6s}#lieber.an{visibility:visible;opacity:1}
/* Steuerung: beim ersten Mal während des Ladens unter dem Gemälde, später über das Fragezeichen */
.neu #laedt{inset:auto 0 0 0;max-height:100%;overflow:auto;padding:130px 20px max(5vh,24px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#080506bf 84px,#080506eb 190px,#080506f5)}
#tafel{width:min(1040px,100%);margin:0 auto}
#tafel h2{margin:0 0 20px;font:700 27px/1.15 'Playfair Display',serif;text-align:center;text-shadow:0 2px 14px #000}
#tafel ul{list-style:none;margin:0;padding:0;display:flex}
#tafel li{flex:1 1 0;min-width:0;padding:2px 16px;display:flex;flex-direction:column;align-items:center;text-align:center}#tafel li+li{border-left:1px solid #e8c27a38}
#tafel b{display:block;margin:12px 0 5px;font:700 20px/1.2 'Playfair Display',serif;color:#fff3dc}
#tafel p{margin:0;font:400 16px/1.38 Inter,system-ui,sans-serif;color:#e0d3bd;text-wrap:balance}
.bi{position:relative;flex:none;display:block;width:120px;height:72px}.bi svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.li{fill:none;stroke:#e8c27a;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}.fu{fill:#e8c27a}.ze{fill:#f4ead8;stroke:#2a1a16;stroke-width:2.2;stroke-linejoin:round}.wa{animation:wiegt 2.8s ease-in-out infinite}
@keyframes wiegt{0%,100%{transform:translateX(8px)}50%{transform:translateX(-8px)}}
.neu #fuss{min-height:60px;margin:24px auto 0;display:grid;place-items:center}.neu #fuss p{margin-bottom:10px}.neu #fuss #balken{margin-bottom:0}
.neu #lieber{margin-top:12px}.neu #lieber:not(.an){display:none}.da #lt,.da #balken{display:none}.da #los{animation:her .5s}
#hilfe{position:absolute;inset:0;z-index:10;overflow:auto;display:flex;flex-direction:column;align-items:center;padding:70px 20px max(22px,env(safe-area-inset-bottom));background:#080506d9;opacity:0;visibility:hidden;transition:opacity .35s,visibility .35s}#hilfe.an{opacity:1;visibility:visible}#hilfe #tafel{margin-top:auto}#gut{flex:none;margin:26px auto auto}.hilft #leuchten,.hilft #pfeil,.hilft .rand,.hilft #hand,.hilft #hinweis,.hilft #ruckel,.hilft #schluss{visibility:hidden}
/* Anzeigen */
#raus{position:absolute;z-index:11;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top))}
.rund{flex:none;width:46px;height:46px;padding:0;border-radius:50%;border:1px solid #ffffff2b;background:#140c0ec7;display:grid;place-items:center;pointer-events:auto}.rund svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
header{position:absolute;z-index:4;inset:0 0 auto 0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 30px calc(max(12px,env(safe-area-inset-left)) + 58px);display:flex;flex-wrap:wrap;align-items:flex-start;gap:8px 10px;pointer-events:none;background:linear-gradient(#080506c4,transparent);opacity:0;transition:opacity .8s}
.frei header{opacity:1}
#stand{position:relative;flex:1;min-width:0;padding-top:3px}#stand>b{display:block;font:700 19px/1.15 'Playfair Display',serif}
#punkte{display:flex;gap:6px;margin-top:8px}#punkte i{width:10px;height:10px;border-radius:50%;border:1.5px solid #e8c27a99;transition:.5s}#punkte i.da{background:#e8c27a;border-color:#e8c27a;box-shadow:0 0 9px #e8b45e}
/* Worum es hier geht. Ruht, solange ein Blatt offen ist */
#ziel{flex:0 0 100%;margin:0;font:400 14.5px/1.35 Inter,system-ui,sans-serif;color:#f3e9d6;text-shadow:0 1px 3px #000,0 0 5px #000,0 0 14px #000;opacity:0;transition:opacity .5s}#ziel.an{opacity:1;animation:zieln 2.8s ease-out}.unters #ziel{opacity:0;animation:none}
#ziel b{margin-right:8px;font-size:11.5px;letter-spacing:.11em;text-transform:uppercase;color:#e8c27a}#ziel span{text-wrap:pretty}@keyframes zieln{0%{opacity:0;transform:translateY(-7px)}22%,55%{opacity:1;transform:none;color:#ffdf9f}}
#uhr{position:relative;padding-top:4px;text-align:right;font-size:12.5px;line-height:1.3;color:#cdbda6;white-space:nowrap}#uhr b{display:block;font:400 16.5px/1.25 'Special Elite',monospace;color:#f1e8d8}#uhr.hot b,#uhr.ot b,#uhr.ot span{color:#ff6a5e}
#uhr em,#stand em{position:absolute;top:100%;font:800 15px/1 Inter,sans-serif;font-style:normal;white-space:nowrap;text-shadow:0 1px 4px #000;pointer-events:none;animation:steigt 1.9s ease-out both}#uhr em{right:0;color:#ff8d84}#stand em{left:0;top:calc(100% + 6px);color:#e8c27a}
@keyframes steigt{0%{transform:translateY(12px);opacity:0}18%,70%{transform:none;opacity:1}100%{transform:translateY(-8px);opacity:0}}
#hinweis{position:absolute;z-index:4;left:50%;bottom:max(34px,calc(env(safe-area-inset-bottom) + 22px));transform:translateX(-50%);width:max-content;max-width:min(88vw,420px);margin:0;padding:11px 20px;border-radius:22px;background:#0e0809d9;border:1px solid #ffffff1f;font:16px/1.35 'Special Elite',monospace;text-align:center;text-wrap:balance;opacity:0;transition:opacity .6s;pointer-events:none}
#hinweis.an{opacity:1}
#hand{position:absolute;z-index:4;left:50%;bottom:118px;width:64px;height:64px;margin-left:-32px;pointer-events:none;opacity:0;transition:opacity .5s}
#hand.an{opacity:1;animation:wisch 2.6s ease-in-out infinite}#hand svg{width:64px;height:64px;filter:drop-shadow(0 3px 9px #000)}
@keyframes wisch{0%,100%{transform:translateX(62px)}50%{transform:translateX(-62px)}}
/* Rechner: Pfeile am Bildrand. Klick = ein Stück drehen, gedrückt halten = weiterdrehen */
.rand{position:absolute;z-index:4;top:50%;width:68px;height:104px;margin-top:-52px;padding:0;border:0;background:none;display:grid;place-items:center;opacity:0;pointer-events:none;touch-action:none;transition:opacity .35s}.frei .rand{opacity:.5;pointer-events:auto}.frei .rand:hover,.frei .rand:focus-visible{opacity:1}.frei .rand.weg,.unters .rand{opacity:0;pointer-events:none}
.rand svg{width:42px;height:42px;stroke:#ffdc9e;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 5px #000) drop-shadow(0 0 10px #000)}#dl{left:8px}#dr{right:8px}#dl svg{transform:scaleX(-1)}
/* Stellen */
.sp{position:absolute;z-index:3;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border:0;background:none;padding:0;opacity:0;pointer-events:none;will-change:transform;touch-action:none}
.sp.an{pointer-events:auto}
.sp i,.gl i{position:absolute;inset:14px;border-radius:50%;background:radial-gradient(circle,#fff6de 0 9%,#ffd68c 13%,#ffb84c55 32%,transparent 70%);animation:glimm 2.3s ease-in-out infinite}
.sp i:after,.gl i:after{content:"";position:absolute;inset:-3px;border-radius:50%;border:1.5px solid #ffe3b0;opacity:0;animation:ring 2.3s ease-out infinite}
.gl i{inset:0 24px}@keyframes glimm{0%,100%{transform:scale(.82);opacity:.8}50%{transform:scale(1.12);opacity:1}}
@keyframes ring{0%{transform:scale(.35);opacity:.85}80%,100%{transform:scale(1.35);opacity:0}}
.sp b{position:absolute;left:50%;top:50px;transform:translateX(-50%) scale(var(--m,1));transform-origin:50% 0;white-space:nowrap;text-align:center;font:700 17px/1 'Playfair Display',serif;color:#fff3dc;text-shadow:0 1px 3px #000,0 0 12px #000,0 0 22px #000;opacity:0;transition:opacity .35s}
.sp small{display:block;margin-top:6px;font:600 12.5px/1 Inter,sans-serif;color:#f0dcb6}
.sp.nah b{opacity:1}
.sp.da i{animation:none;inset:22px;background:radial-gradient(circle,#e8c27a99 0 22%,transparent 60%)}.sp.da i:after{animation:none}.sp.da small{display:none}.sp.da b:after{content:" ✓"}
#pfeil{position:absolute;z-index:4;top:50%;width:56px;height:76px;margin-top:-38px;border:0;background:none;opacity:0;pointer-events:none;transition:opacity .5s}
#pfeil.an{opacity:1;pointer-events:auto}#pfeil svg{width:44px;height:44px;stroke:#ffdc9e;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 8px #000) drop-shadow(0 0 10px #ffb84c88);animation:stoss 1.3s ease-in-out infinite}
#pfeil.r{right:4px}#pfeil.l{left:4px}#pfeil.l svg{transform:scaleX(-1);animation-name:stossl}
@keyframes stoss{50%{transform:translateX(7px)}}@keyframes stossl{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(-1) translateX(7px)}}
/* Fundstück aus der Nähe: liegt frei über dem Raum, neben dem Blatt des Spiels (Platz rechnet raum.js aus) */
#karte{position:absolute;z-index:6;left:var(--mx,50%);top:var(--my,34%);width:var(--mb,260px);margin:0;transform:translate(-50%,-50%) perspective(900px) translateY(70px) rotateX(24deg) scale(.72);opacity:0;transition:transform .75s cubic-bezier(.2,.9,.25,1),opacity .45s;pointer-events:none;border:7px solid #ece2cf;border-radius:4px;box-shadow:0 26px 70px #000d,0 0 0 1px #0008;background:#ece2cf;color:#2a1d14;text-align:center}
#karte img{width:100%;aspect-ratio:1;display:block;object-fit:cover}
#karte figcaption{padding:9px 8px 5px}#karte small{display:block;margin-bottom:3px;font:700 11.5px/1.3 Inter,sans-serif;letter-spacing:.13em;text-transform:uppercase;color:#c12c23}#karte b{display:block;font:400 17px/1.25 'Special Elite',monospace}
#karte.an{opacity:1;transform:translate(-50%,-50%) perspective(900px) rotateX(var(--kx,0deg)) rotateY(var(--ky,0deg)) rotateZ(-1.2deg)}#karte.an{transition:transform .75s cubic-bezier(.2,.9,.25,1),opacity .45s,top .5s,width .5s}#karte.weg{transition-duration:.4s,.3s}
/* Am Ende und falls es ruckelt */
#schluss{position:absolute;z-index:5;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));transform:translate(-50%,30px);width:max-content;max-width:88vw;text-align:center;opacity:0;visibility:hidden;transition:.6s}
#schluss.an{opacity:1;visibility:visible;transform:translate(-50%,0)}.unters #schluss{opacity:0;visibility:hidden}
#griff{position:absolute;z-index:5;left:50%;bottom:max(26px,calc(env(safe-area-inset-bottom) + 16px));transform:translate(-50%,30px);width:max-content;max-width:88vw;opacity:0;visibility:hidden;transition:.4s}#griff.an{opacity:1;visibility:visible;transform:translate(-50%,0)}.greift #hinweis{bottom:max(100px,calc(env(safe-area-inset-bottom) + 90px))}.hilft #griff{visibility:hidden}
#schluss p{margin:0 0 12px;font:17px/1.3 'Special Elite',monospace;text-shadow:0 1px 4px #000,0 0 16px #000}
.haupt.matt{background:#1c1110e6;color:#e8c27a;box-shadow:inset 0 0 0 1px #e8c27a80,0 6px 30px #000a}.haupt.ruft{animation:ruft 1.3s ease-in-out infinite}@keyframes ruft{50%{box-shadow:0 6px 30px #000a,0 0 0 5px #ffdc9e59,0 0 60px #ffcf7ad9}}
.haupt{font:700 18px/1.2 Inter,sans-serif;color:#1d130a;background:linear-gradient(#f3d595,#d9a652);border:0;border-radius:14px;padding:0 30px;min-height:54px;min-width:230px;box-shadow:0 6px 30px #000a,0 0 40px #e8b45e40}
#ruckel{position:absolute;z-index:5;left:50%;top:calc(max(12px,env(safe-area-inset-top)) + 92px);transform:translateX(-50%);width:max-content;max-width:88vw;display:none}#ruckel.an{display:block}.unters #ruckel{display:none}
[lang=en] #uhr b{font-size:14.5px}
@media (max-width:640px){#tafel h2{font-size:25px;margin-bottom:8px}#tafel ul{flex-direction:column;width:min(100%,348px);margin:0 auto}#tafel li{flex:none;flex-direction:row;gap:16px;padding:12px 0;text-align:left}#tafel li+li{border-left:0;border-top:1px solid #e8c27a38}#tafel b{margin:0 0 3px}.bi{width:95px;height:57px}.gl i{inset:0 19px}.neu #fuss,#gut{margin-top:16px}}
@media (max-width:599px){#frag{position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(max(12px,env(safe-area-inset-top)) + 55px)}#ruckel{top:calc(max(12px,env(safe-area-inset-top)) + 132px)}#ziel{padding-right:58px}}
@media (max-width:640px) and (max-height:700px){#tafel li{padding:8px 0}.neu #laedt{padding-top:84px;padding-bottom:16px;background:linear-gradient(transparent,#080506d9 60px,#080506f2 130px,#080506f5)}#hilfe{padding-top:62px}.neu #fuss,#gut{margin-top:10px}}
@media (max-width:389px){header{gap:8px}#stand>b{font-size:17px;white-space:nowrap}[lang=fr] #stand>b{white-space:normal}}
@media (max-width:359px){header{gap:7px}#stand>b{font-size:16px}#punkte{gap:4px}#punkte i{width:9px;height:9px}#uhr{font-size:12px}#uhr b{font-size:15px}[lang=en] #uhr b{font-size:13px}}
@media (orientation:landscape) and (max-height:540px){#ziel{font-size:13.5px;margin-top:-3px}#hand{bottom:84px}#hinweis{bottom:18px}#laedt{padding:60px 24px 16px}.neu #laedt{padding:70px 64px 14px;background:linear-gradient(transparent,#080506d0 56px,#080506f2 120px,#080506f5)}#hilfe{padding:14px 64px 12px}#tafel h2{font-size:22px;margin-bottom:10px}#tafel li{padding:0 12px}#tafel b{font-size:18px;margin:6px 0 3px}#tafel p{font-size:15px}.bi{width:100px;height:60px}.gl i{inset:0 20px}.neu #fuss,#gut{margin-top:12px}.neu #fuss{min-height:52px}#schluss{bottom:14px}#schluss p{margin-bottom:8px}.haupt{min-height:46px}}
@media (min-width:1000px) and (min-height:541px){#ziel{font-size:16px}#stand>b{font-size:23px}#uhr{font-size:14px}#uhr b{font-size:19px}#hinweis{bottom:44px;max-width:640px}.sp b{font-size:19px}.sp small{font-size:13.5px}}
:host(.gross) #hinweis,:host(.gross) #laedt p,:host(.gross) #schluss p{font-size:19px}:host(.gross) #ziel{font-size:17px}:host(.gross) .sp b{font-size:20px}:host(.gross) .sp small{font-size:14.5px}:host(.gross) #karte b{font-size:19px}:host(.gross) .leise{font-size:17px}:host(.gross) #tafel p{font-size:18px}:host(.gross) #tafel b{font-size:22px}
@media (prefers-reduced-motion:reduce){.sp i,.sp i:after,#pfeil svg,#hand.an,#uhr em,#stand em,#ziel.an,.haupt.ruft,.gl i,.gl i:after,.wa,.da #los{animation:none}}`;
/* Zeichen der Anleitung: dieselbe Hand, dasselbe Leuchten und derselbe Kreis am Boden wie im Raum */
const HAND = '<path class="ze" d="M26 34V15a5 5 0 0 1 10 0v15l11 3c4 1 6 4 5 8l-3 13H28L16 40c-3-4 2-8 6-5z"/>', ZEIGER = '<path class="ze" d="M0 0v23l5.700-5 4 9 4.400-2-3.900-8.700 7.600-.6z"/>';
const MAUS = '<path class="fu" d="M59 10.500C49.500 11 44 17 44 26.500v4.500h15z"/><path class="li" d="M60 9.500c-10 0-17 6.500-17 17v19c0 10.500 7 17 17 17s17-6.500 17-17v-19c0-10.500-7-17-17-17zM60 10v21.500M43 31.500h34"/>';
const kasten = (x) => `<svg viewBox="0 0 120 72" aria-hidden="true">${x}</svg>`, SEITEN = '<path class="li" d="M30 36H8m8-8-8 8 8 8M90 36h22m-8-8 8 8-8 8"/>';
const BODEN = '<path class="li" opacity=".5" d="M6 64 35 24h50l29 40M35 64 47 24M60 64V24M85 64 73 24"/><ellipse class="li" cx="60" cy="46" rx="24" ry="10"/>';
const TASTENBILD = '<path class="li" d="M53 6h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H53a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5zM53 38h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H53a5 5 0 0 1-5-5V43a5 5 0 0 1 5-5zM21 38h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5V43a5 5 0 0 1 5-5zM85 38h14a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H85a5 5 0 0 1-5-5V43a5 5 0 0 1 5-5zM60 23.500V12.500m-4.500 4.500 4.500-4.500 4.500 4.500M60 44.500v11m-4.500-4.500 4.500 4.500 4.500-4.500M33.500 50h-11m4.500-4.500L22.500 50l4.500 4.500M86.500 50h11m-4.500-4.500 4.500 4.500-4.500 4.500"/>';
function anleitung(t, fein) {
  const g = (x, y, k = .8) => fein ? `<g transform="translate(${x} ${y})">${ZEIGER}</g>` : `<g transform="translate(${x - 31 * k} ${y - 10 * k}) scale(${k})">${HAND}</g>`;
  const z = [kasten(SEITEN + `<g class="wa">${fein ? MAUS : `<g transform="translate(27 5)">${HAND}</g>`}</g>`), `<i></i>${kasten(g(64, 38))}`, kasten(BODEN + g(61, 46, .62)), kasten(TASTENBILD)];
  return `<div id="tafel"><h2>${t.hilfe}</h2><ul>${(fein ? t.maus : t.finger).map(([a, b], i) => `<li><span class="bi${i === 1 ? ' gl' : ''}">${z[i]}</span><div><b>${a}</b><p>${b}</p></div></li>`).join('')}</ul></div>`;
}
const HTML = (t, titel, lang, fein, neu, bild) => `<div id="h" lang="${lang}"><canvas id="c" tabindex="-1" aria-label="${t.flaeche(titel)}"></canvas><div id="vig"></div><div id="leuchten"></div>
<header><div id="stand"><b>${titel}</b><div id="punkte" role="img"></div></div><div id="uhr"><b></b><span></span></div><button class="rund" id="frag" aria-label="${t.frag}"><svg viewBox="0 0 24 24"><path d="M8.700 9.300a3.400 3.400 0 1 1 5 3c-1.100.6-1.700 1.300-1.700 2.500M12 18.300v.1"/></svg></button><button class="rund" id="tonb" aria-label="${t.ton}"><svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 19V5L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg></button><p id="ziel" aria-live="polite"><b>${t.zielT}</b><span></span></p></header>
${fein ? `<button class="rand" id="dl" aria-label="${t.links}"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button><button class="rand" id="dr" aria-label="${t.rechts}"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button>` : ''}<button id="pfeil" aria-label="${t.pfeil}"><svg viewBox="0 0 24 24"><path d="M9 4l8 8-8 8"/></svg></button>
<div id="hand"><svg viewBox="${fein ? '24 0 72 72' : '0 0 64 64'}">${fein ? MAUS : HAND}</svg></div>
<p id="hinweis" aria-live="polite"></p>
<figure id="karte"><img id="kbild" alt=""><figcaption><small id="kneu"></small><b id="kname"></b></figcaption></figure>
<button class="leise" id="ruckel">${t.lieber === t.bild ? t.ruckel : t.zaeh}</button>
<div id="schluss"><p>${t.alle}</p><button class="haupt" id="fertig">${t.raus}</button></div>
<button class="haupt" id="griff" tabindex="-1"></button>
<div id="auftakt"${neu ? ' class="neu"' : ''}><img src="${HIER}${bild}" alt=""><div id="laedt">${neu ? anleitung(t, fein) : ''}<div id="fuss"><p id="lt" role="status">${t.laden}</p><div id="balken"><i></i></div><button class="haupt" id="los" hidden>${t.los}</button></div><button class="leise" id="lieber">${t.lieber}</button></div></div>
<div id="hilfe">${neu ? '' : anleitung(t, fein)}<button class="haupt" id="gut">${t.weiter}</button></div>
<button class="rund" id="raus" aria-label="${t.raus}"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7"/></svg></button></div>`;

/* ---------- Öffnen und Schließen ---------- */
const MERK = 'tf_tatort_lehre', MERK2 = 'tf_tatort_hilfe'; let offen = null, ac = null;
const weiss = (k) => { try { return !!localStorage.getItem(k); } catch (e) { return false; } }, merke = (k) => { try { localStorage.setItem(k, '1'); } catch (e) {} };
function tonwerk() { try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; ac = A ? new A() : null; } if (ac && ac.state !== 'running') ac.resume().catch(() => {}); } catch (e) { ac = null; } return ac; }
function oeffne(o) {
  if (offen) return offen.fertig; if (!kann()) return Promise.resolve('fehler');
  const ort = ORT[o.ort] ? o.ort : 'zimmer', lang = TEXT[o.lang] && ORT[ort][o.lang] ? o.lang : o.lang === 'de' ? 'de' : 'en', t = { ...TEXT[lang], ...ORT[ort][lang] }, w = document.createElement('div'), z = { zu: false, raum: null }, html = document.documentElement, alt = html.style.overflow, app = document.querySelector('.app');
  const neu = !weiss(MERK2), fein = matchMedia('(pointer:fine)').matches; // neu: noch nie die Steuerung gesehen
  z.fertig = new Promise((r) => { z.r = r; }); offen = z; w.id = 'tfTatort'; w.tabIndex = -1; if (o.gross) w.className = 'gross'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', t.titel);
  const s = w.attachShadow({ mode: 'open' }); s.innerHTML = `<style>${CSS}</style>${HTML({ ...t, lieber: ort === 'zimmer' ? t.bild : t.raus }, t.titel, lang, fein, neu, ORT[ort].bild)}`; const $ = (q) => s.querySelector(q);
  if (o.vorschau) $('#auftakt').style.setProperty('--b', `url("${o.vorschau}")`);
  const vorher = document.activeElement; document.body.append(w); html.style.overflow = 'hidden'; if (app) app.inert = true; try { w.focus({ preventScroll: true }); } catch (e) {}
  tonwerk(); w.addEventListener('pointerdown', () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); });
  // rechte und mittlere Maustaste drehen auch, ohne Menü, Rollkreuz oder losgelöstes Bild
  w.addEventListener('contextmenu', (e) => e.preventDefault()); w.addEventListener('dragstart', (e) => e.preventDefault()); w.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });
  /* Zurück-Taste und Zurück-Geste führen aus dem Raum ins Spiel, nicht aus dem Spiel hinaus */
  let merk = false; try { history.pushState({ tfTatort: 1 }, ''); merk = true; } catch (e) {}
  const zurueck = () => { merk = false; ende('zu'); }; addEventListener('popstate', zurueck);
  let stumm = 0; const wache = () => { clearTimeout(stumm); stumm = setTimeout(() => ende('fehler'), 45000); }, spaet = setTimeout(() => { const b = $('#lieber'); if (b) b.classList.add('an'); }, 6000);
  function ende(grund) {
    if (z.zu) return; z.zu = true; offen = null; if (z.los) z.los(); clearTimeout(stumm); clearTimeout(spaet); removeEventListener('popstate', zurueck); if (merk) try { history.back(); } catch (e) {}
    if (z.raum) try { z.raum.halt(); } catch (e) {} html.style.overflow = alt; if (app) app.inert = false; w.classList.add('geht'); w.setAttribute('aria-hidden', 'true');
    setTimeout(() => { if (z.raum) try { z.raum.weg(); } catch (e) {} w.remove(); if (!offen && ac) ac.suspend().catch(() => {}); }, 480);
    try { if (vorher && vorher.isConnected) vorher.focus({ preventScroll: true }); } catch (e) {} z.r(grund);
  }
  z.ende = ende; $('#raus').onclick = $('#fertig').onclick = () => ende('zu'); $('#lieber').onclick = $('#ruckel').onclick = () => ende(ort === 'zimmer' ? 'bild' : 'zu'); $('#tonb').onclick = () => o.tonBlatt();
  /* Fragezeichen: die Steuerung noch einmal zeigen */
  const hilfe = $('#hilfe'), hilfeZu = () => { hilfe.classList.remove('an'); $('#h').classList.remove('hilft'); try { w.focus({ preventScroll: true }); } catch (e) {} };
  $('#frag').onclick = () => { hilfe.prepend($('#tafel')); hilfe.classList.add('an'); $('#h').classList.add('hilft'); $('#gut').focus({ preventScroll: true }); }; hilfe.onclick = (e) => { if (e.target === hilfe || e.target.id === 'gut') hilfeZu(); };
  /* Der Raum steht. Wer zum ersten Mal hier ist, liest erst zu Ende und geht dann selbst hinein */
  const bereit = () => { clearTimeout(stumm); clearTimeout(spaet); $('#lieber').classList.remove('an'); if (!neu || z.zu) return Promise.resolve(); return new Promise((r) => { z.los = r; const b = $('#los'); b.hidden = false; $('#auftakt').classList.add('da'); b.onclick = () => { merke(MERK2); r(); }; try { b.focus({ preventScroll: true }); } catch (e) {} }); };
  const gelernt = weiss(MERK), an = { ...o, zu: () => z.zu, raus: () => ende('zu'), verloren: () => ende('fehler'), bereit, hilfe: { auf: () => hilfe.classList.contains('an'), zu: hilfeZu }, neuling: () => !gelernt, gelernt: () => merke(MERK) };
  // solange das Programm selbst noch kommt (keine Zahlen vom Netz), kriecht der Balken bis 10 %, danach zeigt er echte Anteile
  const balken = $('#balken i'); balken.style.transition = 'width 9s cubic-bezier(.1,.6,.3,1)'; requestAnimationFrame(() => requestAnimationFrame(() => { if (!balken.dataset.echt) balken.style.width = '10%'; }));
  const fort = (x) => { wache(); if (z.zu) return; balken.dataset.echt = '1'; balken.style.transition = ''; balken.style.width = Math.min(99, Math.round(10 + x * .9)) + '%'; };
  wache(); hole().then((m) => m.laden(ort, klein(), fort).then((d) => { if (z.zu) return null; balken.style.transition = ''; balken.style.width = '100%'; return m.bauen(s, an, d, ac, t); }))
    .then((r) => { clearTimeout(stumm); clearTimeout(spaet); if (!r) return; z.raum = r; if (z.zu) { r.halt(); r.weg(); } })
    .catch((e) => { if (!z.zu) { console.warn('Raum:', ort, e); ende('fehler'); } });
  return z.fertig;
}
window.tfTatort = { kann, gut, vor, oeffne, zu: () => { if (offen) offen.ende('zu'); }, auf: () => !!offen, melde: (was, wert) => { if (offen && offen.raum && offen.raum.melde) offen.raum.melde(was, wert); }, gemaelde: (ort = 'zimmer') => HIER + ORT[ort].bild, get __() { return offen && offen.raum && offen.raum.__; } };
})();
