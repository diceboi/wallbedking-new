/**
 * Localization helpers for product technical specification values
 * (Smart Tables, Cabinets, Mattresses) across EU locales: de, fr, es, por, it.
 * English (en) and US (us) return the original value unchanged.
 */

const normalizeLang = (locale) => {
  const l = String(locale || "en").toLowerCase().trim();
  if (l === "pt") return "por";
  if (l === "uk" || l === "gb") return "en";
  return l;
};

const MATERIAL_MAP = {
  "wood, steel": {
    de: "Holz, Stahl",
    fr: "Bois, Acier",
    es: "Madera, Acero",
    por: "Madeira, Aço",
    it: "Legno, Acciaio",
  },
  "wood + metal": {
    de: "Holz + Metall",
    fr: "Bois + Métal",
    es: "Madera + Metal",
    por: "Madeira + Metal",
    it: "Legno + Metallo",
  },
  "metal + leather": {
    de: "Metall + Leder",
    fr: "Métal + Cuir",
    es: "Metal + Cuero",
    por: "Metal + Pele",
    it: "Metallo + Pelle",
  },
  "pu/ fabric": {
    de: "Kunstleder (PU) / Stoff",
    fr: "Similicuir (PU) / Tissu",
    es: "Polipiel (PU) / Tela",
    por: "Pele sintética (PU) / Tecido",
    it: "Ecopelle (PU) / Tessuto",
  },
  "wooden,pvc": {
    de: "Holz, PVC",
    fr: "Bois, PVC",
    es: "Madera, PVC",
    por: "Madeira, PVC",
    it: "Legno, PVC",
  },
  "e0 grade mdf, carbon steel": {
    de: "MDF (E0-Standard), Karbonstahl",
    fr: "MDF classe E0, Acier au carbone",
    es: "MDF grado E0, Acero al carbono",
    por: "MDF grau E0, Aço carbono",
    it: "MDF classe E0, Acciaio al carbonio",
  },
  "e0 grade mdf + metal": {
    de: "MDF (E0-Standard) + Metall",
    fr: "MDF classe E0 + Métal",
    es: "MDF grado E0 + Metal",
    por: "MDF grau E0 + Metal",
    it: "MDF classe E0 + Metallo",
  },
  "carbon steel, mdf with melamine overlay": {
    de: "Karbonstahl, MDF mit Melaminbeschichtung",
    fr: "Acier au carbone, MDF mélaminé",
    es: "Acero al carbono, MDF con revestimiento de melamina",
    por: "Aço carbono, MDF com revestimento de melamina",
    it: "Acciaio al carbonio, MDF con rivestimento melaminico",
  },
  "material of table-top - e0 standard mdf, surface finish - fine melamine veneered, frame - carbon steel+ powder coated, cushion - high density foam + fabric": {
    de: "Tischplatte: E0-MDF mit feiner Melaminoberfläche · Gestell: pulverbeschichteter Karbonstahl · Polster: hochdichter Schaumstoff + Stoff",
    fr: "Plateau : MDF E0 finition mélaminée fine · Structure : acier au carbone thermolaqué · Coussin : mousse haute densité + tissu",
    es: "Tablero: MDF estándar E0 con acabado melamínico fino · Estructura: acero al carbono con recubrimiento en polvo · Cojín: espuma de alta densidad + tela",
    por: "Tampo: MDF norma E0 com acabamento melamínico fino · Estrutura: aço carbono com pintura eletrostática · Almofada: espuma de alta densidade + tecido",
    it: "Piano: MDF standard E0 con finitura melaminica fine · Telaio: acciaio al carbonio verniciato a polvere · Cuscino: schiuma ad alta densità + tessuto",
  },
  "wooden + steel + glass": {
    de: "Holz + Stahl + Glas",
    fr: "Bois + Acier + Verre",
    es: "Madera + Acero + Cristal",
    por: "Madeira + Aço + Vidro",
    it: "Legno + Acciaio + Vetro",
  },
  glass: {
    de: "Glas",
    fr: "Verre",
    es: "Cristal",
    por: "Vidro",
    it: "Vetro",
  },
  "wooden, steel": {
    de: "Holz, Stahl",
    fr: "Bois, Acier",
    es: "Madera, Acero",
    por: "Madeira, Aço",
    it: "Legno, Acciaio",
  },
  "solid wood ,carbon steel": {
    de: "Massivholz, Karbonstahl",
    fr: "Bois massif, Acier au carbone",
    es: "Madera maciza, Acero al carbono",
    por: "Madeira maciça, Aço carbono",
    it: "Legno massello, Acciaio al carbonio",
  },
  "solid wood, carbon steel": {
    de: "Massivholz, Karbonstahl",
    fr: "Bois massif, Acier au carbone",
    es: "Madera maciza, Acero al carbono",
    por: "Madeira maciça, Aço carbono",
    it: "Legno massello, Acciaio al carbonio",
  },
  wood: {
    de: "Holz",
    fr: "Bois",
    es: "Madera",
    por: "Madeira",
    it: "Legno",
  },
  "mdf & metal": {
    de: "MDF & Metall",
    fr: "MDF & Métal",
    es: "MDF y Metal",
    por: "MDF e Metal",
    it: "MDF e Metallo",
  },
  "melamine-faced furniture board": {
    de: "Melaminbeschichtete Möbelplatte",
    fr: "Panneau de meuble mélaminé",
    es: "Tablero de mueble melaminado",
    por: "Painel de mobiliário melamínico",
    it: "Pannello per mobili melaminico",
  },
};

const SHAPE_MAP = {
  rectangular: {
    de: "Rechteckig",
    fr: "Rectangulaire",
    es: "Rectangular",
    por: "Retangular",
    it: "Rettangolare",
  },
  rectangle: {
    de: "Rechteckig",
    fr: "Rectangulaire",
    es: "Rectangular",
    por: "Retangular",
    it: "Rettangolare",
  },
  "round shape": {
    de: "Rund",
    fr: "Ronde",
    es: "Redonda",
    por: "Redonda",
    it: "Rotonda",
  },
  round: {
    de: "Rund",
    fr: "Ronde",
    es: "Redonda",
    por: "Redonda",
    it: "Rotonda",
  },
  square: {
    de: "Quadratisch",
    fr: "Carrée",
    es: "Cuadrada",
    por: "Quadrada",
    it: "Quadrata",
  },
  "modern space saving": {
    de: "Modern & Platzsparend",
    fr: "Moderne Gain de Place",
    es: "Moderno Ahorraespacio",
    por: "Moderno Poupança de Espaço",
    it: "Moderno Salvaspazio",
  },
  "rectangular / fold-out": {
    de: "Rechteckig / Aufklappbar",
    fr: "Rectangulaire / Dépliable",
    es: "Rectangular / Desplegable",
    por: "Retangular / Desdobrável",
    it: "Rettangolare / Apribile",
  },
  "cabinet to desk": {
    de: "Schrank zu Schreibtisch",
    fr: "Armoire transformable en bureau",
    es: "Mueble convertible en escritorio",
    por: "Armário convertível em secretária",
    it: "Mobile trasformabile in scrivania",
  },
  "rectangular / lift-top": {
    de: "Rechteckig / Höhenverstellbar",
    fr: "Rectangulaire / Plateau relevable",
    es: "Rectangular / Tapa elevable",
    por: "Retangular / Tampo elevatório",
    it: "Rettangolare / Piano elevabile",
  },
  "rectangular / extending": {
    de: "Rechteckig / Ausziehbar",
    fr: "Rectangulaire / Extensible",
    es: "Rectangular / Extensible",
    por: "Retangular / Extensível",
    it: "Rettangolare / Allungabile",
  },
};

const MECHANISM_MAP = {
  "transforming / expanding mechanism": {
    de: "Verwandlungs- / Ausziehmechanik",
    fr: "Mécanisme transformable / extensible",
    es: "Mecanismo transformable / extensible",
    por: "Mecanismo transformável / extensível",
    it: "Meccanismo trasformabile / allungabile",
  },
  "hold the handle and pull the table out to expand the table top size, turn it from a storage cabinet to a desk.": {
    de: "Griff fassen und die Tischplatte herausziehen, um den Aufbewahrungsschrank im Handumdrehen in einen Schreibtisch zu verwandeln.",
    fr: "Tirez simplement la poignée pour déployer le plateau et transformer le meuble de rangement en bureau.",
    es: "Sujete el tirador y extraiga la mesa para ampliar el tablero, convirtiendo el mueble de almacenaje en un escritorio.",
    por: "Segure no puxador e puxe a mesa para expandir o tampo, transformando o armário de arrumação numa secretária.",
    it: "Afferra la maniglia e tira fuori il piano per ampliarlo, trasformando il mobile contenitore in una scrivania.",
  },
  "the cube stores 5 seats in it. pull the chairs around the cube chair back out. open the top cushion into a chair with a backrest.": {
    de: "Der Würfel verbirgt 5 Sitzplätze in sich: Die Hocker rundherum herausziehen und das obere Polster zu einem Stuhl mit Rückenlehne aufklappen.",
    fr: "Le cube renferme 5 assises : sortez les tabourets disposés autour et ouvrez le coussin supérieur pour former une chaise avec dossier.",
    es: "El cubo guarda 5 asientos en su interior: extraiga los taburetes alrededor del cubo y abra el cojín superior para formar una silla con respaldo.",
    por: "O cubo guarda 5 assentos no interior: retire os bancos à volta do cubo e abra a almofada superior para formar uma cadeira com encosto.",
    it: "Il cubo racchiude 5 sedute: estrai gli sgabelli intorno al cubo e apri il cuscino superiore per ottenere una sedia con schienale.",
  },
  "raise up or lower down the coffee table by using the gas lift handle. set in at any level by releasing the gas lift handle. unfolding the metal legs at the four corners and set the table at the lowest lever. unfolding the tabletop and expands the bed. put cushions on.": {
    de: "Mit dem Gasdruckhebel stufenlos anheben oder absenken und auf jeder gewünschten Höhe arretieren. Zum Umbau zum Bett die vier Eckbeine ausklappen, absenken, Tischplatte aufklappen und Polster auflegen.",
    fr: "Relevez ou abaissez la table grâce à la poignée à vérin gaz et bloquez-la à la hauteur souhaitée. Dépliez les pieds métalliques, abaissez au niveau le plus bas, dépliez le plateau et placez les coussins pour former un lit.",
    es: "Eleve o baje la mesa de centro mediante la palanca de pistón de gas y fíjela a cualquier altura. Despliegue las patas metálicas en las cuatro esquinas, baje al mínimo, despliegue el tablero y coloque los cojines para convertirla en cama.",
    por: "Eleve ou baixe a mesa com o manípulo de pistão a gás, fixando em qualquer altura. Desdobre os pés metálicos nos quatro cantos, baixe ao nível mínimo, abra o tampo e coloque as almofadas para formar uma cama.",
    it: "Alza o abbassa il tavolino con la leva a gas, bloccandolo a qualsiasi altezza. Apri i piedi metallici ai quattro angoli, porta al livello minimo, apri il piano e posiziona i cuscini per trasformarlo in letto.",
  },
  "lift up the wooden tabletop to lap height as necessary. lower down the tabletop as a normal coffee table.": {
    de: "Die Holztischplatte bei Bedarf auf angenehme Arbeits- oder Esshöhe anheben und danach wieder als klassischen Couchtisch absenken.",
    fr: "Relevez le plateau en bois à hauteur confortable selon vos besoins, puis rabaissez-le en table basse classique.",
    es: "Eleve el tablero de madera hasta una altura cómoda cuando lo necesite y bájelo de nuevo como mesa de centro normal.",
    por: "Eleve o tampo de madeira até uma altura confortável sempre que precisar e baixe-o novamente como mesa de centro normal.",
    it: "Solleva il piano in legno all'altezza ideale quando necessario e riabbassalo come normale tavolino da salotto.",
  },
  "pull out either side of the table by sliding rail, and take out the extension panels from the storage rack to put on the table top. put 1 to 3 extension panels for 4 different table length as preferred. store the extensions panels on the metal rack and push to close it as a console table.": {
    de: "Beide Seiten über die Auszugschienen ausziehen und 1 bis 3 Einlegeplatten aus dem integrierten Fach einsetzen – für 4 wählbare Tischlängen. Zum Schließen die Platten wieder verstauen und als Konsole zusammenschieben.",
    fr: "Tirez chaque côté sur les rails coulissants et insérez 1 à 3 rallonges depuis le rangement intégré pour obtenir 4 longueurs au choix. Rangez les rallonges sur le support et refermez en console.",
    es: "Extienda cualquiera de los lados sobre los rieles deslizantes y coloque de 1 a 3 paneles extensibles guardados en el soporte interior para obtener 4 longitudes diferentes. Guárdelos de nuevo para cerrarla como consola.",
    por: "Puxe ambos os lados pelas calhas deslizantes e insira de 1 a 3 painéis extensíveis do suporte integrado para obter 4 comprimentos diferentes. Guarde os painéis no suporte e feche como mesa consola.",
    it: "Estrai i lati sulle guide scorrevoli e inserisci da 1 a 3 prolunghe dal vano interno per ottenere 4 diverse lunghezze. Riponi le prolunghe sul supporto metallico e richiudi a consolle.",
  },
  "turn the gas lift handle to raise up or lower down the table. release the gas lift handle to fix the height at any level preferred. expands the tabletop in the middle and on the side as you need. move the table by picking up the non wheel side.": {
    de: "Über den Gasdruckhebel stufenlos in der Höhe verstellen und auf jeder Höhe fixieren. Die Tischplatte lässt sich mittig und seitlich erweitern; zum Verschieben einfach an der rollenfreien Seite anheben.",
    fr: "Actionnez la poignée à vérin gaz pour régler et verrouiller la hauteur à tout niveau. Le plateau s'agrandit au centre et sur les côtés selon vos besoins ; soulevez le côté sans roulettes pour déplacer la table.",
    es: "Gire la palanca de elevación a gas para subir o bajar la mesa y fijarla a cualquier altura. El tablero se amplía en el centro y en los laterales según necesite; muévala levantando el lado sin ruedas.",
    por: "Acione o manípulo a gás para elevar ou baixar a mesa e fixar em qualquer altura. O tampo expande-se ao centro e nas laterais conforme necessário; mova a mesa levantando o lado sem rodas.",
    it: "Aziona la leva a gas per alzare o abbassare il tavolo e bloccarlo a qualsiasi altezza. Il piano si estende al centro e lateralmente secondo necessità; sposta il tavolo sollevando il lato senza ruote.",
  },
  "raise up the table tops from front and side to become a versatile table as you need. put things into the high-capacity storage inside the table as you need. lower down the table tops as a coffee table.": {
    de: "Tischplatten vorne und seitlich anheben für vielseitiges Arbeiten oder Essen, mit großzügigem Stauraum im Inneren. Danach einfach wieder als Couchtisch absenken.",
    fr: "Relevez les plateaux à l'avant et sur le côté pour créer une table polyvalente, avec grand espace de rangement intégré. Rabaissez les plateaux pour retrouver une table basse.",
    es: "Eleve los tableros frontal y lateral para convertirla en una mesa versátil, con amplio almacenaje interior. Baje los tableros de nuevo para usarla como mesa de centro.",
    por: "Eleve os tampos frontal e lateral para uma mesa versátil com arrumação interior de grande capacidade. Baixe os tampos para usar novamente como mesa de centro.",
    it: "Solleva i piani anteriore e laterale per trasformarlo in un tavolo versatile con ampio vano contenitore interno. Riabbassa i piani per usarlo come tavolino da salotto.",
  },
};

const DESIGN_STYLE_MAP = {
  "modern innovative": {
    de: "Modern & Innovativ",
    fr: "Moderne & Innovant",
    es: "Moderno e Innovador",
    por: "Moderno e Inovador",
    it: "Moderno e Innovativo",
  },
  modern: {
    de: "Modern",
    fr: "Moderne",
    es: "Moderno",
    por: "Moderno",
    it: "Moderno",
  },
  "modern functional": {
    de: "Modern & Funktional",
    fr: "Moderne & Fonctionnel",
    es: "Moderno y Funcional",
    por: "Moderno e Funcional",
    it: "Moderno e Funzionale",
  },
  minimalist: {
    de: "Minimalistisch",
    fr: "Minimaliste",
    es: "Minimalista",
    por: "Minimalista",
    it: "Minimalista",
  },
  traditional: {
    de: "Klassisch",
    fr: "Classique",
    es: "Clásico",
    por: "Clássico",
    it: "Classico",
  },
  "modern space saver": {
    de: "Modernes Raumspar-Design",
    fr: "Design Moderne Gain de Place",
    es: "Diseño Moderno Ahorraespacio",
    por: "Design Moderno Poupança de Espaço",
    it: "Design Moderno Salvaspazio",
  },
};

const ASSEMBLY_MAP = {
  "light assembly required": {
    de: "Einfache Montage erforderlich",
    fr: "Assemblage léger requis",
    es: "Requiere montaje sencillo",
    por: "Requer montagem simples",
    it: "Montaggio semplice richiesto",
  },
  "flat-packed for easy assembly": {
    de: "Flach verpackt für einfache Montage",
    fr: "Emballé à plat pour un assemblage facile",
    es: "Embalado en plano para un montaje sencillo",
    por: "Embalado plano para montagem fácil",
    it: "Imballato piatto per un facile montaggio",
  },
};

const APPLICATION_TOKEN_MAP = {
  kitchen: { de: "Küche", fr: "Cuisine", es: "Cocina", por: "Cozinha", it: "Cucina" },
  "home office": { de: "Homeoffice", fr: "Bureau à domicile", es: "Oficina en casa", por: "Escritório em casa", it: "Home Office" },
  "living room": { de: "Wohnzimmer", fr: "Salon", es: "Salón", por: "Sala de estar", it: "Soggiorno" },
  bedroom: { de: "Schlafzimmer", fr: "Chambre", es: "Dormitorio", por: "Quarto", it: "Camera da letto" },
  dining: { de: "Essbereich", fr: "Salle à manger", es: "Comedor", por: "Sala de jantar", it: "Sala da pranzo" },
  "dining room": { de: "Esszimmer", fr: "Salle à manger", es: "Comedor", por: "Sala de jantar", it: "Sala da pranzo" },
  "dining area": { de: "Essbereich", fr: "Coin repas", es: "Zona de comedor", por: "Zona de refeições", it: "Zona pranzo" },
  outdoor: { de: "Außenbereich", fr: "Extérieur", es: "Exterior", por: "Exterior", it: "Esterni" },
  exterior: { de: "Außenbereich", fr: "Extérieur", es: "Exterior", por: "Exterior", it: "Esterni" },
  hotel: { de: "Hotel", fr: "Hôtel", es: "Hotel", por: "Hotel", it: "Hotel" },
  apartment: { de: "Wohnung", fr: "Appartement", es: "Apartamento", por: "Apartamento", it: "Appartamento" },
  flat: { de: "Wohnung", fr: "Appartement", es: "Piso", por: "Apartamento", it: "Appartamento" },
  "large-sized apartment": { de: "Große Wohnung", fr: "Grand appartement", es: "Apartamento amplio", por: "Apartamento amplo", it: "Ampio appartamento" },
  "large-sized apartments": { de: "Große Wohnungen", fr: "Grands appartements", es: "Apartamentos amplios", por: "Apartamentos amplos", it: "Ampi appartamenti" },
  "small household": { de: "Kleiner Haushalt", fr: "Petit logement", es: "Hogar pequeño", por: "Habitação pequena", it: "Piccola abitazione" },
  "small dwellings": { de: "Kleine Wohnräume", fr: "Petits espaces", es: "Viviendas pequeñas", por: "Habitações compactas", it: "Piccoli spazi abitativi" },
  "office building": { de: "Bürogebäude", fr: "Immeuble de bureaux", es: "Edificio de oficinas", por: "Edifício de escritórios", it: "Uffici" },
  "work spaces": { de: "Arbeitsbereiche", fr: "Espaces de travail", es: "Espacios de trabajo", por: "Espaços de trabalho", it: "Spazi di lavoro" },
  "home spaces": { de: "Wohnräume", fr: "Espaces de vie", es: "Espacios del hogar", por: "Espaços residenciais", it: "Spazi domestici" },
  "urban home": { de: "Stadtwohnung", fr: "Logement urbain", es: "Vivienda urbana", por: "Casa urbana", it: "Casa urbana" },
  "leisure facilities": { de: "Freizeiteinrichtungen", fr: "Espaces de loisirs", es: "Instalaciones de ocio", por: "Espaços de lazer", it: "Strutture ricreative" },
  courtyard: { de: "Innenhof", fr: "Cour intérieure", es: "Patio", por: "Pátio", it: "Cortile" },
  "home bar": { de: "Hausbar", fr: "Bar à domicile", es: "Bar en casa", por: "Bar em casa", it: "Home bar" },
  "wine cellar": { de: "Weinkeller", fr: "Cave à vin", es: "Bodega", por: "Adega", it: "Cantina" },
  basement: { de: "Keller", fr: "Sous-sol", es: "Sótano", por: "Cave", it: "Seminterrato" },
  "garage & shed": { de: "Garage & Werkstatt", fr: "Garage & Atelier", es: "Garaje y trastero", por: "Garagem e arrecadação", it: "Garage e deposito" },
  "storage & closet": { de: "Abstellraum & Garderobe", fr: "Rangement & Dressing", es: "Almacenaje y vestidor", por: "Arrumação e closet", it: "Ripostiglio e cabina armadio" },
  hall: { de: "Flur", fr: "Couloir", es: "Recibidor", por: "Hall", it: "Ingresso" },
  entry: { de: "Eingangsbereich", fr: "Entrée", es: "Entrada", por: "Entrada", it: "Ingresso" },
  staircase: { de: "Treppenhaus", fr: "Escalier", es: "Escalera", por: "Escadaria", it: "Scala" },
  laundry: { de: "Hauswirtschaftsraum", fr: "Buanderie", es: "Lavandería", por: "Lavandaria", it: "Lavanderia" },
  loft: { de: "Loft", fr: "Loft", es: "Loft", por: "Loft", it: "Loft" },
  studio: { de: "Studio", fr: "Studio", es: "Estudio", por: "Estúdio", it: "Monolocale" },
  suite: { de: "Suite", fr: "Suite", es: "Suite", por: "Suite", it: "Suite" },
  villa: { de: "Villa", fr: "Villa", es: "Chalet", por: "Moradia", it: "Villa" },
  farmhouse: { de: "Landhaus", fr: "Maison de campagne", es: "Casa rural", por: "Quinta", it: "Casale" },
  school: { de: "Schule", fr: "École", es: "Escuela", por: "Escola", it: "Scuola" },
  hospital: { de: "Klinik", fr: "Hôpital", es: "Hospital", por: "Hospital", it: "Ospedale" },
  mall: { de: "Einkaufszentrum", fr: "Centre commercial", es: "Centro comercial", por: "Centro comercial", it: "Centro commerciale" },
  "sports venues": { de: "Sportstätten", fr: "Installations sportives", es: "Instalaciones deportivas", por: "Instalações desportivas", it: "Impianti sportivi" },
  supermarket: { de: "Supermarkt", fr: "Supermarché", es: "Supermercado", por: "Supermercado", it: "Supermercato" },
  warehouse: { de: "Lager", fr: "Entrepôt", es: "Almacén", por: "Armazém", it: "Magazzino" },
  workshop: { de: "Werkstatt", fr: "Atelier", es: "Taller", por: "Oficina", it: "Laboratorio" },
  park: { de: "Park", fr: "Parc", es: "Parque", por: "Parque", it: "Parco" },
  events: { de: "Veranstaltungen", fr: "Événements", es: "Eventos", por: "Eventos", it: "Eventi" },
  party: { de: "Feiern", fr: "Réceptions", es: "Fiestas", por: "Festas", it: "Feste" },
  banquet: { de: "Bankett", fr: "Banquet", es: "Banquetes", por: "Banquetes", it: "Banchetti" },
  other: { de: "Sonstiges", fr: "Autres", es: "Otros", por: "Outros", it: "Altro" },
  others: { de: "Sonstiges", fr: "Autres", es: "Otros", por: "Outros", it: "Altro" },
};

const DIMENSION_PHRASES = [
  ["Cabinet with extending desk and nested chair", { de: "Schrank mit ausziehbarem Schreibtisch & integriertem Stuhl", fr: "Meuble avec bureau extensible et chaise intégrée", es: "Mueble con escritorio extensible y silla integrada", por: "Armário com secretária extensível e cadeira integrada", it: "Mobile con scrivania estraibile e sedia integrata" }],
  ["Adjustable height coffee to dining table", { de: "Höhenverstellbarer Couch- zu Esstisch", fr: "Table basse relevable en table à manger", es: "Mesa de centro regulable a mesa de comedor", por: "Mesa de centro regulável em altura para jantar", it: "Tavolino regolabile in altezza da pranzo" }],
  ["Lift-top coffee to dining table", { de: "Hub-Couchtisch zu Esstisch", fr: "Table basse à plateau relevable", es: "Mesa de centro elevable a comedor", por: "Mesa de centro elevatória para jantar", it: "Tavolino elevabile da pranzo" }],
  ["Luxury expanding dining table", { de: "Ausziehbarer Luxus-Esstisch", fr: "Table à manger extensible de luxe", es: "Mesa de comedor extensible de lujo", por: "Mesa de jantar extensível de luxo", it: "Tavolo da pranzo allungabile di lusso" }],
  ["Modern extending dining table", { de: "Moderner ausziehbarer Esstisch", fr: "Table à manger extensible moderne", es: "Mesa de comedor extensible moderna", por: "Mesa de jantar extensível moderna", it: "Tavolo da pranzo allungabile moderno" }],
  ["Extending dining table", { de: "Ausziehbarer Esstisch", fr: "Table à manger extensible", es: "Mesa de comedor extensible", por: "Mesa de jantar extensível", it: "Tavolo da pranzo allungabile" }],
  ["In bookshelf form", { de: "Als Regal", fr: "En mode étagère", es: "En modo estantería", por: "Em modo estante", it: "In modalità libreria" }],
  ["In table form", { de: "Als Tisch", fr: "En mode table", es: "En modo mesa", por: "Em modo mesa", it: "In modalità tavolo" }],
  ["Moveable leaves", { de: "Einlegeplatten", fr: "Rallonges amovibles", es: "Paneles extensibles", por: "Painéis extensíveis", it: "Prolunghe mobili" }],
  ["height adjustable", { de: "höhenverstellbar", fr: "hauteur réglable", es: "altura regulable", por: "altura ajustável", it: "altezza regolabile" }],
  ["Smallest size", { de: "Kleinste Größe", fr: "Format compact", es: "Tamaño mínimo", por: "Tamanho mínimo", it: "Formato minimo" }],
  ["Mid size", { de: "Mittlere Größe", fr: "Format intermédiaire", es: "Tamaño medio", por: "Tamanho médio", it: "Formato medio" }],
  ["Large size", { de: "Große Größe", fr: "Grand format", es: "Tamaño máximo", por: "Tamanho máximo", it: "Formato grande" }],
  ["Chair Width", { de: "Stuhlbreite", fr: "Largeur chaise", es: "Ancho silla", por: "Largura cadeira", it: "Larghezza sedia" }],
  ["Chair Length", { de: "Stuhllänge", fr: "Longueur chaise", es: "Largo silla", por: "Comprimento cadeira", it: "Lunghezza sedia" }],
  ["Chair Height", { de: "Stuhlhöhe", fr: "Hauteur chaise", es: "Alto silla", por: "Altura cadeira", it: "Altezza sedia" }],
  ["As a table", { de: "Als Tisch", fr: "En table", es: "Como mesa", por: "Como mesa", it: "Come tavolo" }],
  ["As a bed", { de: "Als Bett", fr: "En lit", es: "Como cama", por: "Como cama", it: "Come letto" }],
  ["bed height", { de: "Betthöhe", fr: "hauteur lit", es: "altura cama", por: "altura cama", it: "altezza letto" }],
  ["extendable", { de: "ausziehbar", fr: "extensible", es: "extensible", por: "extensível", it: "allungabile" }],
  ["changeable", { de: "verstellbar", fr: "modulable", es: "ajustable", por: "ajustável", it: "regolabile" }],
  ["tabletop", { de: "Tischplatte", fr: "plateau", es: "tablero", por: "tampo", it: "piano" }],
  ["mm wide", { de: "mm breit", fr: "mm de large", es: "mm de ancho", por: "mm de largura", it: "mm di larghezza" }],
  ["mm deep", { de: "mm tief", fr: "mm de profondeur", es: "mm de fondo", por: "mm de profundidade", it: "mm di profondità" }],
  ["mm long", { de: "mm lang", fr: "mm de long", es: "mm de largo", por: "mm de comprimento", it: "mm di lunghezza" }],
  ["mm tall", { de: "mm hoch", fr: "mm de haut", es: "mm de alto", por: "mm de altura", it: "mm di altezza" }],
  ["mm each", { de: "mm je Platte", fr: "mm chacune", es: "mm cada uno", por: "mm cada", it: "mm ciascuna" }],
  ["shelf", { de: "Regal", fr: "étagère", es: "estante", por: "prateleira", it: "ripiano" }],
  ["fold", { de: "klappbar", fr: "pliable", es: "plegable", por: "dobrável", it: "pieghevole" }],
  ["pcs", { de: "Stk.", fr: "pcs", es: "uds.", por: "un.", it: "pz." }],
];

function lookupMap(map, val, locale) {
  if (!val) return "";
  const lang = normalizeLang(locale);
  if (lang === "en" || lang === "us") return String(val);
  const key = String(val).trim().toLowerCase();
  const hit = map[key];
  if (hit && hit[lang]) return hit[lang];
  return String(val);
}

export function localizeSpecMaterial(val, locale) {
  return lookupMap(MATERIAL_MAP, val, locale);
}

export function localizeSpecShape(val, locale) {
  return lookupMap(SHAPE_MAP, val, locale);
}

export function localizeSpecMechanism(val, locale) {
  return lookupMap(MECHANISM_MAP, val, locale);
}

export function localizeSpecDesignStyle(val, locale) {
  return lookupMap(DESIGN_STYLE_MAP, val, locale);
}

export function localizeSpecAssembly(val, locale) {
  return lookupMap(ASSEMBLY_MAP, val, locale);
}

export function localizeSpecApplication(val, locale) {
  if (!val) return "";
  const lang = normalizeLang(locale);
  if (lang === "en" || lang === "us") return String(val);
  const seen = new Set();
  const translated = [];
  for (const raw of String(val).split(",")) {
    const token = raw.trim();
    if (!token) continue;
    const hit = APPLICATION_TOKEN_MAP[token.toLowerCase()];
    const out = (hit && hit[lang]) || token;
    const dedupKey = out.toLowerCase();
    if (!seen.has(dedupKey)) {
      seen.add(dedupKey);
      translated.push(out);
    }
  }
  return translated.join(", ");
}

export function localizeTableDimensions(val, locale) {
  if (!val) return "";
  const lang = normalizeLang(locale);
  if (lang === "en" || lang === "us") return String(val);
  let text = String(val);
  for (const [phrase, map] of DIMENSION_PHRASES) {
    if (!map[lang]) continue;
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(new RegExp(`\\b${escaped}\\b`, "gi"), map[lang]);
  }
  return text;
}

export function localizeSpecWeight(val, locale) {
  if (!val) return "";
  const lang = normalizeLang(locale);
  if (lang === "en" || lang === "us") return String(val);
  const labels = {
    de: { nw: "Netto:", gw: "Brutto:" },
    fr: { nw: "Net :", gw: "Brut :" },
    es: { nw: "Neto:", gw: "Bruto:" },
    por: { nw: "Líq.:", gw: "Bruto:" },
    it: { nw: "Netto:", gw: "Lordo:" },
  };
  const l = labels[lang];
  if (!l) return String(val);
  return String(val)
    .replace(/\bNW\s*:\s*/gi, `${l.nw} `)
    .replace(/\bGW\s*:\s*/gi, `${l.gw} `);
}

export function localizeSpecPackaging(val, locale) {
  if (!val) return "";
  const lang = normalizeLang(locale);
  if (lang === "en" || lang === "us") return String(val);
  const labels = {
    de: { ctns: "Kartons/Stk.", frame: "Rahmen:", panel: "Platte:" },
    fr: { ctns: "cartons/pc", frame: "Cadre :", panel: "Panneau :" },
    es: { ctns: "cajas/ud.", frame: "Estructura:", panel: "Panel:" },
    por: { ctns: "caixas/un.", frame: "Estrutura:", panel: "Painel:" },
    it: { ctns: "colli/pz.", frame: "Telaio:", panel: "Pannello:" },
  };
  const l = labels[lang];
  if (!l) return String(val);
  return String(val)
    .replace(/(\d)\s*ctns\/pc/gi, `$1 ${l.ctns}`)
    .replace(/ctns\/pc/gi, l.ctns)
    .replace(/\bFrame\s*:\s*/gi, `${l.frame} `)
    .replace(/\bPanel\s*:\s*/gi, `${l.panel} `);
}
