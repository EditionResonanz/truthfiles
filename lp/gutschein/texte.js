/* Texte auf dem Gutschein, je Sprache. a = Anlässe: [Beschriftung, Unterzeile der Zeitung, vorgeschlagener Gruß] */
window.TFGTexte = {
de: {
  fuer: 'Für {name}', name0: 'dich', von: 'Von {von}', dm: ['drei', 'fünf'],
  faelle: '{n} Fälle nach Wahl', faelleLang: '{N} wahre Kriminalfälle nach Wahl', gutschein: 'Gutschein',
  einloesen: 'Einlösen auf', klein: 'Läuft nicht ab. Ohne Konto spielbar auf Handy, Tablet und Laptop. Ab 16 Jahren.', muster: 'Muster',
  spiel: 'Krimispiel nach wahren Fällen', archiv: 'Archiv der wahren Fälle',
  a: {
    weihnachten: ['Zu Weihnachten', 'Unter dem Baum lag kein Paket, sondern eine Akte', 'Dieses Jahr liegt kein Paket unter dem Baum, sondern eine Akte. Frohe Weihnachten und viel Vergnügen beim Ermitteln!'],
    geburtstag: ['Zum Geburtstag', 'Geburtstag beginnt mit einem ungewöhnlichen Auftrag', 'Kuchen ist schnell gegessen, ein guter Kriminalfall füllt einen ganzen Abend. Alles Gute zum Geburtstag!'],
    valentin: ['Zum Valentinstag', 'Statt Rosen: eine Einladung an den Tatort', 'Blumen verwelken, Alibis auch. Auf viele Abende zu zweit, an denen wir gemeinsam jemanden überführen.'],
    jahrestag: ['Zum Jahrestag', 'Bewährtes Ermittlerduo macht weiter', 'Wieder ein Jahr als bestes Ermittlerduo. Auf uns und auf die nächsten gelösten Fälle!'],
    danke: ['Als Dankeschön', 'Die Beweislage ist eindeutig: Hier gehört gedankt', 'Für alles, was längst einen Dank verdient hätte. Die Beweislage ist eindeutig: danke!'],
    einfach: ['Einfach so', 'Kein Motiv, kein Alibi, einfach ein Geschenk', 'Einfach so, ohne Motiv und ohne Alibi. Viel Vergnügen beim Lösen!']
  },
  zeitung: { kopf: 'Extrablatt', blatt: 'Das Blatt für wahre Fälle', h: '{name} übernimmt den Fall', hm: '{name} übernehmen den Fall',
    bild: 'Hier soll sich alles zugetragen haben. Zeugen schweigen.', artikel: 'In den Akten liegen {n} alte Kriminalfälle, die sich wirklich zugetragen haben. Zeugen lügen, Alibis wackeln, und die Uhr läuft. Wer sie löst, wird seit heute nicht mehr gesucht: Die Ermittlungen beginnen, sobald dieser Gutschein eingelöst ist.' },
  tele: { kopf: 'Telegramm', an: 'An', von: 'Von', am: 'Aufgegeben', w: 'Wörter', dr: 'Dringend', unb: 'unbekannt',
    zeile: '{N} Kriminalfälle warten STOP Sofort mit der Ermittlung beginnen', stempel: 'Archiv der wahren Fälle' },
  urk: { kopf: 'Ernennung', s1: 'Das Archiv der wahren Fälle betraut', s2: 'mit der Lösung von', s3: '{n} wahren Kriminalfällen', s4: 'Die Fälle werden frei gewählt. Zeugen dürfen verhört, Alibis geprüft und Lügen aufgedeckt werden.', ueber: 'überreicht von', arch: 'für das Archiv' },
  mappe: { akte: 'Akte', st: 'Streng vertraulich', auf: 'Nur zu öffnen durch' }, innen: 'Geöffnet wird diese Akte'
},
en: {
  fuer: 'For {name}', name0: 'you', von: 'From {von}', dm: ['three', 'five'],
  faelle: '{n} cases of your choice', faelleLang: '{N} true crime cases of your choice', gutschein: 'Gift voucher',
  einloesen: 'Redeem at', klein: 'Never expires. No account needed. Plays on phone, tablet and laptop. Ages 16 and up.', muster: 'Sample',
  spiel: 'A detective game based on true cases', archiv: 'Archive of True Cases',
  a: {
    weihnachten: ['Merry Christmas', 'Under the tree lay not a parcel but a case file', 'No parcel under the tree this year, but a case file. Merry Christmas and happy sleuthing!'],
    geburtstag: ['Happy Birthday', 'Birthday begins with an unusual assignment', 'Cake is gone in minutes, a good case fills a whole evening. Happy birthday!'],
    valentin: ['Happy Valentine’s Day', 'Instead of roses: an invitation to the crime scene', 'Flowers fade, and so do alibis. Here’s to many evenings for two, catching someone in a lie.'],
    jahrestag: ['Happy Anniversary', 'Proven detective duo to carry on', 'Another year as the best detective duo in town. Here’s to us and to the next case we crack!'],
    danke: ['Thank You', 'The evidence is clear: thanks are due', 'For everything that should have been thanked long ago. The evidence is clear: thank you!'],
    einfach: ['Just Because', 'No motive, no alibi, simply a gift', 'Just because, with no motive and no alibi. Enjoy cracking the case!']
  },
  zeitung: { kopf: 'Extra! Extra!', blatt: 'The paper for true cases', h: '{name} Takes the Case', hm: '{name} Take the Case',
    bild: 'It is said to have happened here. Witnesses remain silent.', artikel: 'The files hold {n} old criminal cases that really happened. Witnesses lie, alibis wobble, and the clock is ticking. The search for someone to solve them ended today: the investigation begins as soon as this voucher is redeemed.' },
  tele: { kopf: 'Telegram', an: 'To', von: 'From', am: 'Handed in', w: 'Words', dr: 'Urgent', unb: 'unknown',
    zeile: '{N} criminal cases waiting STOP Begin investigation at once', stempel: 'Archive of True Cases' },
  urk: { kopf: 'Appointment', s1: 'The Archive of True Cases entrusts', s2: 'with the solving of', s3: '{n} true criminal cases', s4: 'The cases may be chosen freely. Witnesses may be questioned, alibis tested and lies exposed.', ueber: 'presented by', arch: 'for the archive' },
  mappe: { akte: 'Case file', st: 'Strictly confidential', auf: 'To be opened only by' }, innen: 'This file is opened'
},
fr: {
  fuer: 'Pour {name}', name0: 'toi', von: 'De la part de {von}', dm: ['trois', 'cinq'],
  faelle: '{n} affaires au choix', faelleLang: '{N} affaires criminelles vraies au choix', gutschein: 'Bon cadeau',
  einloesen: 'À utiliser sur', klein: 'Sans date limite. Sans compte. Se joue sur téléphone, tablette et ordinateur. Dès 16 ans.', muster: 'Spécimen',
  spiel: 'Jeu d’enquête d’après des affaires vraies', archiv: 'Archives des affaires vraies',
  a: {
    weihnachten: ['Joyeux Noël', 'Au pied du sapin, pas de paquet mais un dossier', 'Cette année, au pied du sapin, pas de paquet mais un dossier. Joyeux Noël et bonne enquête !'],
    geburtstag: ['Joyeux anniversaire', 'L’anniversaire commence par une mission inhabituelle', 'Un gâteau, c’est vite mangé ; une bonne enquête remplit toute une soirée. Joyeux anniversaire !'],
    valentin: ['Pour la Saint-Valentin', 'Au lieu de roses : une invitation sur les lieux du crime', 'Les fleurs se fanent, les alibis aussi. À toutes ces soirées à deux où nous démasquerons quelqu’un ensemble.'],
    jahrestag: ['Pour notre anniversaire', 'Le duo d’enquêteurs continue', 'Encore une année comme meilleur duo d’enquêteurs. À nous, et aux prochaines affaires résolues !'],
    danke: ['Merci', 'Les preuves sont formelles : un merci s’impose', 'Pour tout ce qui méritait un merci depuis longtemps. Les preuves sont formelles : merci !'],
    einfach: ['Sans raison', 'Ni mobile ni alibi, juste un cadeau', 'Comme ça, sans mobile et sans alibi. Bonne enquête !']
  },
  zeitung: { kopf: 'Édition spéciale', blatt: 'Le journal des affaires vraies', h: '{name} mène l’enquête', hm: '{name} mènent l’enquête',
    bild: 'C’est ici que tout se serait passé. Les témoins se taisent.', artikel: 'Les archives renferment {n} vieilles affaires criminelles qui ont réellement eu lieu. Les témoins mentent, les alibis vacillent et le temps presse. On cherchait quelqu’un pour les résoudre, c’est chose faite : l’enquête commence dès que ce bon est utilisé.' },
  tele: { kopf: 'Télégramme', an: 'À', von: 'De', am: 'Déposé le', w: 'Mots', dr: 'Urgent', unb: 'inconnu',
    zeile: '{N} affaires criminelles vous attendent STOP Commencer l’enquête immédiatement', stempel: 'Archives des affaires vraies' },
  urk: { kopf: 'Nomination', s1: 'Les Archives des affaires vraies confient à', s2: 'la résolution de', s3: '{n} affaires criminelles vraies', s4: 'Le choix des affaires est libre. Il est permis d’interroger les témoins, de vérifier les alibis et de démasquer les mensonges.', ueber: 'offert par', arch: 'pour les archives' },
  mappe: { akte: 'Dossier', st: 'Strictement confidentiel', auf: 'À n’ouvrir que par' }, innen: 'Ce dossier s’ouvre'
},
it: {
  fuer: 'Per {name}', name0: 'te', von: 'Da {von}', dm: ['tre', 'cinque'],
  faelle: '{n} casi a scelta', faelleLang: '{N} casi criminali veri a scelta', gutschein: 'Buono regalo',
  einloesen: 'Da usare su', klein: 'Non scade. Senza account. Si gioca su telefono, tablet e computer. Dai 16 anni.', muster: 'Esempio',
  spiel: 'Gioco investigativo ispirato a casi veri', archiv: 'Archivio dei casi veri',
  a: {
    weihnachten: ['Buon Natale', 'Sotto l’albero non un pacco, ma un fascicolo', 'Quest’anno sotto l’albero non c’è un pacco, ma un fascicolo. Buon Natale e buone indagini!'],
    geburtstag: ['Buon compleanno', 'Il compleanno comincia con un incarico insolito', 'Una torta finisce in fretta, un buon caso riempie un’intera serata. Buon compleanno!'],
    valentin: ['Per San Valentino', 'Al posto delle rose, un invito sulla scena del crimine', 'I fiori appassiscono, gli alibi anche. A tante serate in due, a smascherare insieme qualcuno.'],
    jahrestag: ['Buon anniversario', 'La coppia di investigatori va avanti', 'Un altro anno come miglior coppia di investigatori. A noi e ai prossimi casi risolti!'],
    danke: ['Grazie', 'Le prove sono schiaccianti: serve un grazie', 'Per tutto ciò che meritava un grazie da tempo. Le prove sono schiaccianti: grazie!'],
    einfach: ['Senza motivo', 'Né movente né alibi, solo un regalo', 'Così, senza movente e senza alibi. Buon divertimento con le indagini!']
  },
  zeitung: { kopf: 'Edizione straordinaria', blatt: 'Il giornale dei casi veri', h: '{name} indaga sul caso', hm: '{name} indagano sul caso',
    bild: 'Pare che tutto sia accaduto qui. I testimoni tacciono.', artikel: 'Nell’archivio ci sono {n} vecchi casi criminali accaduti davvero. I testimoni mentono, gli alibi vacillano e il tempo stringe. Si cercava qualcuno capace di risolverli, e da oggi non si cerca più: le indagini cominciano appena si usa questo buono.' },
  tele: { kopf: 'Telegramma', an: 'A', von: 'Da', am: 'Spedito il', w: 'Parole', dr: 'Urgente', unb: 'ignoto',
    zeile: '{N} casi criminali in attesa STOP Cominciare subito le indagini', stempel: 'Archivio dei casi veri' },
  urk: { kopf: 'Nomina', s1: 'L’Archivio dei casi veri affida a', s2: 'la soluzione di', s3: '{n} casi criminali veri', s4: 'I casi si scelgono liberamente. È permesso interrogare i testimoni, verificare gli alibi e smascherare le bugie.', ueber: 'consegnato da', arch: 'per l’archivio' },
  mappe: { akte: 'Fascicolo', st: 'Strettamente riservato', auf: 'Può aprirlo solo' }, innen: 'Questo fascicolo si apre'
},
es: {
  fuer: 'Para {name}', name0: 'ti', von: 'De parte de {von}', dm: ['tres', 'cinco'],
  faelle: '{n} casos a elegir', faelleLang: '{N} casos criminales reales a elegir', gutschein: 'Vale regalo',
  einloesen: 'Canjear en', klein: 'No caduca. Sin cuenta. Se juega en teléfono, tableta y portátil. A partir de 16 años.', muster: 'Muestra',
  spiel: 'Juego de detectives basado en casos reales', archiv: 'Archivo de casos reales',
  a: {
    weihnachten: ['Feliz Navidad', 'Bajo el árbol no había un paquete, sino un expediente', 'Este año no hay un paquete bajo el árbol, sino un expediente. ¡Feliz Navidad y buena investigación!'],
    geburtstag: ['Feliz cumpleaños', 'El cumpleaños empieza con un encargo insólito', 'La tarta se acaba enseguida; un buen caso llena toda una noche. ¡Feliz cumpleaños!'],
    valentin: ['Por San Valentín', 'En lugar de rosas, una invitación a la escena del crimen', 'Las flores se marchitan, las coartadas también. Por muchas noches en pareja desenmascarando a alguien.'],
    jahrestag: ['Feliz aniversario', 'La pareja de detectives sigue adelante', 'Otro año como la mejor pareja de detectives. ¡Por nosotros y por los próximos casos resueltos!'],
    danke: ['Gracias', 'Las pruebas son claras: hay que dar las gracias', 'Por todo lo que merecía un gracias desde hace tiempo. Las pruebas son claras: ¡gracias!'],
    einfach: ['Porque sí', 'Sin móvil ni coartada, solo un regalo', 'Porque sí, sin móvil y sin coartada. ¡Que disfrutes resolviendo!']
  },
  zeitung: { kopf: 'Edición especial', blatt: 'El periódico de los casos reales', h: '{name} asume el caso', hm: '{name} asumen el caso',
    bild: 'Dicen que todo ocurrió aquí. Los testigos callan.', artikel: 'En el archivo hay {n} viejos casos criminales que ocurrieron de verdad. Los testigos mienten, las coartadas se tambalean y el tiempo corre. Se buscaba a alguien capaz de resolverlos, y desde hoy ya no se busca: la investigación empieza en cuanto se canjee este vale.' },
  tele: { kopf: 'Telegrama', an: 'Para', von: 'De', am: 'Depositado', w: 'Palabras', dr: 'Urgente', unb: 'desconocido',
    zeile: '{N} casos criminales esperan STOP Comenzar la investigación de inmediato', stempel: 'Archivo de casos reales' },
  urk: { kopf: 'Nombramiento', s1: 'El Archivo de casos reales confía a', s2: 'la resolución de', s3: '{n} casos criminales reales', s4: 'Los casos se eligen libremente. Se permite interrogar a los testigos, comprobar las coartadas y destapar las mentiras.', ueber: 'entregado por', arch: 'por el archivo' },
  mappe: { akte: 'Expediente', st: 'Estrictamente confidencial', auf: 'Solo puede abrirlo' }, innen: 'Este expediente se abre'
}
};
