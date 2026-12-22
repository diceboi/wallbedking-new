import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const STORAGE_BASE = `${SUPABASE_URL}/storage/v1/object/public/ProductImages/wallbeds`;

function imgs(code, count) {
  const list1k = [];
  const list2k = [];
  for (let i = 1; i <= count; i++) {
    list1k.push(`${STORAGE_BASE}/1K/150x200-${code}_${i}.webp`);
    list2k.push(`${STORAGE_BASE}/2K/150x200-${code}_${i}.webp`);
  }
  return {
    image: list1k[0],
    hover_image: list1k[1] || list1k[0],
    product_images: list2k,
  };
}

const SIZE_LABELS = {
  "90x190": { w: 900, l: 1900, en: "Single (90x190 cm)", us: 'Twin (36" x 75")', w_us: 36, l_us: 75 },
  "120x190": { w: 1200, l: 1900, en: "Small Double (120x190 cm)", us: 'Three Quarter (48" x 75")', w_us: 48, l_us: 75 },
  "135x190": { w: 1350, l: 1900, en: "Double (135x190 cm)", us: 'Full (54" x 75")', w_us: 54, l_us: 75 },
  "150x200": { w: 1500, l: 2000, en: "King (150x200 cm)", us: 'Queen (60" x 80")', w_us: 60, l_us: 80 },
  "90x200": { w: 900, l: 2000, en: "European Single (90x200 cm)", us: '36" x 80"', w_us: 36, l_us: 80 },
};

function makeSizeName(baseNames, sizeKey) {
  const s = SIZE_LABELS[sizeKey];
  const cm = `${s.w / 10}x${s.l / 10}cm`;
  return {
    name: `${baseNames.en} – ${cm}`,
    name_en: `${baseNames.en} – ${cm}`,
    name_us: `${baseNames.en} – ${s.us}`,
    name_de: `${baseNames.de} – ${cm}`,
    name_fr: `${baseNames.fr} – ${cm}`,
    name_es: `${baseNames.es} – ${cm}`,
    name_por: `${baseNames.por} – ${cm}`,
    name_pt: `${baseNames.por} – ${cm}`,
    name_it: `${baseNames.it} – ${cm}`,
  };
}

function makeDescriptions(descMap, extMap, sizeKey) {
  const s = SIZE_LABELS[sizeKey];
  const cm = `${s.w / 10} × ${s.l / 10} cm`;
  const fill = (str) => str.replace(/\{size\}/g, cm);
  return {
    description: fill(descMap.en),
    description_en: fill(descMap.en),
    description_us: fill(descMap.en),
    description_de: fill(descMap.de),
    description_fr: fill(descMap.fr),
    description_es: fill(descMap.es),
    description_por: fill(descMap.por),
    description_pt: fill(descMap.por),
    description_it: fill(descMap.it),
    extended_description_en: fill(extMap.en),
    extended_description_us: fill(extMap.en),
    extended_description_de: fill(extMap.de),
    extended_description_fr: fill(extMap.fr),
    extended_description_es: fill(extMap.es),
    extended_description_por: fill(extMap.por),
    extended_description_pt: fill(extMap.por),
    extended_description_it: fill(extMap.it),
  };
}

const MODELS = [
  // ── 1. ACTIVE: Jonas Wall Bed with Desk & Shelf (DJ-WDK05 / JL-WDK01) ──
  {
    slugPrefix: "jonas-desk-wall-bed",
    skuPrefix: "WBK-JNS-DSK",
    type: "Jonas Desk",
    sub_category: "Jonas Desk",
    orientation: "Vertical",
    color: "Light natural wood-effect cabinet & desk, dark legs",
    video: "https://youtu.be/mnpxxJFudWI",
    media: imgs("DV-JONAS", 4),
    visibility: "Visible",
    tags: ["jonas", "desk", "vertical", "new"],
    names: {
      en: "Jonas Wall Bed with Desk & Shelf",
      de: "Jonas Schrankbett mit Schreibtisch & Regal",
      fr: "Lit Escamotable Jonas avec Bureau & Étagère",
      es: "Cama Abatible Jonas con Escritorio y Estante",
      por: "Cama de Parede Jonas com Secretária e Prateleira",
      it: "Letto a Scomparsa Jonas con Scrivania e Mensola",
    },
    desc: {
      en: "Turn one room into a productive workspace by day and a full-size bedroom at night. Includes the complete cabinet, knock-down steel bed frame, automatic fold-out legs, built-in desk and shelf (mattress sold separately, max 18 cm depth). Mattress size: {size}.",
      de: "Verwandeln Sie einen Raum tagsüber in ein funktionales Homeoffice und nachts in ein vollwertiges Schlafzimmer. Inklusive komplettem Schrank, zerlegbarem Stahlrahmen, automatisch ausklappbaren Füßen, integriertem Schreibtisch und Regal (Matratze separat erhältlich, max. 18 cm Höhe). Matratzengröße: {size}.",
      fr: "Transformez une pièce en espace de travail le jour et en véritable chambre la nuit. Comprend l'armoire complète, le cadre en acier démontable, les pieds automatiques, le bureau et l'étagère intégrés (matelas vendu séparément, épaisseur max. 18 cm). Dimension matelas : {size}.",
      es: "Convierte una habitación en zona de trabajo de día y dormitorio completo de noche. Incluye el armario completo, estructura de acero desmontable, patas automáticas, escritorio y estante integrados (colchón se vende por separado, grosor máx. 18 cm). Medida de colchón: {size}.",
      por: "Transforme uma divisão num escritório durante o dia e num quarto completo à noite. Inclui o armário completo, estrutura metálica desmontável, pés automáticos, secretária e prateleira integradas (colchão vendido separadamente, espessura máx. 18 cm). Medida do colchão: {size}.",
      it: "Trasforma una stanza in uno studio di giorno e in una vera camera da letto di notte. Include l'armadio completo, telaio in acciaio smontabile, gambe automatiche, scrivania e mensola integrate (materasso venduto separatamente, spessore max. 18 cm). Misura materasso: {size}.",
    },
    ext: {
      en: "Built for multi-functional living, home offices, studios and guest rooms. Features a knock-down metal frame with plywood slats and 15–25 mm MDF cabinetry, automatic support legs, load capacity over 250 kg, and springs rated for 30,000 cycles. Complete with cabinet, desk, shelf and all fittings — mattress sold separately (compatible with mattresses up to 18 cm thick). Must be fixed securely to a solid wall and level floor.",
      de: "Entwickelt für multifunktionales Wohnen, Homeoffice, Studios und Gästezimmer. Zerlegbarer Metallrahmen mit Schichtholz-Lattenrost und 15–25 mm MDF-Korpus, automatische Stützfüße, über 250 kg Tragkraft und Mechanik für 30.000 Zyklen. Komplett inkl. Schrank, Schreibtisch und Regal – Matratze separat erhältlich (bis 18 cm Stärke). Sicher an tragfähiger Wand und ebenem Boden zu befestigen.",
      fr: "Conçu pour les espaces multifonctions, bureaux à domicile, studios et chambres d'amis. Structure métallique KD avec sommier à lattes en contreplaqué et panneaux MDF 15–25 mm, pieds automatiques, capacité > 250 kg, mécanisme testé à 30 000 cycles. Complet avec armoire, bureau et étagère — matelas vendu séparément (jusqu'à 18 cm d'épaisseur). Fixation obligatoire sur mur solide et sol plat.",
      es: "Diseñada para espacios multifuncionales, despachos, estudios y habitaciones de invitados. Estructura metálica KD con somier de láminas y paneles MDF de 15–25 mm, patas automáticas, capacidad > 250 kg y mecanismo probado a 30.000 ciclos. Completa con armario, escritorio y estante — colchón no incluido (máx. 18 cm). Debe fijarse a pared sólida y suelo nivelado.",
      por: "Concebida para espaços multifuncionais, escritórios em casa, estúdios e quartos de hóspedes. Estrutura metálica KD com estrado de ripas e painéis MDF de 15–25 mm, pés automáticos, capacidade > 250 kg e mecanismo testado para 30.000 ciclos. Completa com armário, secretária e prateleira — colchão vendido separadamente (até 18 cm). Fixação obrigatória em parede sólida e piso nivelado.",
      it: "Progettato per ambienti multifunzionali, home office, monolocali e camere ospiti. Telaio metallico KD con doghe in multistrato e pannelli MDF 15–25 mm, gambe automatiche, portata > 250 kg e meccanismo testato per 30.000 cicli. Completo di armadio, scrivania e mensola — materasso venduto separatamente (max. 18 cm). Fissare saldamente a parete solida e pavimento piano.",
    },
    variants: [
      { sizeKey: "90x190", price_gbp: 1410, stock: 3 },
      { sizeKey: "120x190", price_gbp: 1850, stock: 3 },
      { sizeKey: "135x190", price_gbp: 1910, stock: 10 },
      { sizeKey: "150x200", price_gbp: 1940, stock: 7 },
    ],
  },

  // ── 2. ACTIVE: Jonas Electric Wall Bed with Desk & Shelf (DJ-WDK02 / JL-WDK02) ──
  {
    slugPrefix: "jonas-electric-desk-wall-bed",
    skuPrefix: "WBK-JNS-ELC",
    type: "Jonas Electric Desk",
    sub_category: "Jonas Electric Desk",
    orientation: "Vertical",
    color: "Light natural wood-effect cabinet & desk, dark frame",
    video: "https://youtu.be/a1o43FMWQ3E",
    media: imgs("EV-JONAS", 4),
    visibility: "Visible",
    tags: ["jonas", "electric", "motorised", "desk", "vertical", "new"],
    names: {
      en: "Jonas Electric Wall Bed with Desk & Shelf",
      de: "Jonas Elektrisches Schrankbett mit Schreibtisch & Regal",
      fr: "Lit Escamotable Électrique Jonas avec Bureau & Étagère",
      es: "Cama Abatible Eléctrica Jonas con Escritorio y Estante",
      por: "Cama de Parede Elétrica Jonas com Secretária e Prateleira",
      it: "Letto a Scomparsa Elettrico Jonas con Scrivania e Mensola",
    },
    desc: {
      en: "Effortless motorised operation meets everyday workspace practicality. Lower and raise your bed smoothly at the touch of a button while keeping a built-in desk and front shelf ready for work. Complete unit with cabinet, electric mechanism, desk and shelf (mattress sold separately, max 18 cm depth). Mattress size: {size}.",
      de: "Mühelose elektrische Bedienung trifft auf praktisches Homeoffice-Design. Senken und heben Sie das Bett sanft per Knopfdruck, während Schreibtisch und Regal integriert bleiben. Komplettes Möbelstück inkl. Schrank, elektrischem Antrieb, Schreibtisch und Regal (Matratze separat erhältlich, max. 18 cm). Matratzengröße: {size}.",
      fr: "Ouverture motorisée sans effort et bureau intégré au quotidien. Dépliez et repliez le lit en douceur d'une simple pression tout en profitant d'un bureau et d'une étagère intégrés. Ensemble complet avec armoire, mécanisme électrique, bureau et étagère (matelas vendu séparément, max. 18 cm). Dimension matelas : {size}.",
      es: "Funcionamiento motorizado sin esfuerzo junto con un práctico espacio de trabajo. Baja y sube la cama suavemente pulsando un botón, con escritorio y estante integrados. Conjunto completo con armario, mecanismo eléctrico, escritorio y estante (colchón vendido por separado, máx. 18 cm). Medida: {size}.",
      por: "Abertura motorizada sem esforço combinada com secretária prática para o dia a dia. Baixe e recolha a cama suavemente com um botão, mantendo secretária e prateleira integradas. Conjunto completo com armário, mecanismo elétrico, secretária e prateleira (colchão vendido separadamente, máx. 18 cm). Medida: {size}.",
      it: "Apertura motorizzata senza sforzo e praticità da studio ogni giorno. Abbassa e solleva il letto comodamente con un pulsante, con scrivania e mensola integrate. Mobile completo di armadio, meccanismo elettrico, scrivania e mensola (materasso venduto separatamente, max. 18 cm). Misura: {size}.",
    },
    ext: {
      en: "Motorised knock-down wall bed system with integrated desk and front shelf. Supports over 250 kg with automatic support legs and precision electric actuation. Supplied complete with cabinet, motorised frame, desk, shelf and fittings — mattress sold separately (compatible with mattresses up to 18 cm thick). Must be fixed securely to a solid wall and level floor.",
      de: "Elektrisches zerlegbares Schrankbettsystem mit integriertem Schreibtisch und Frontregal. Über 250 kg Tragkraft, automatische Stützfüße und sanfter Motorantrieb. Komplett mit Schrank, elektrischem Rahmen, Schreibtisch, Regal und Beschlägen – Matratze separat erhältlich (bis 18 cm Höhe). Sicher an tragfähiger Wand und ebenem Boden zu befestigen.",
      fr: "Système de lit escamotable motorisé KD avec bureau et étagère frontale intégrés. Capacité > 250 kg, pieds automatiques et motorisation fluide. Livré complet avec armoire, cadre électrique, bureau, étagère et quincaillerie — matelas vendu séparément (max. 18 cm). Fixation obligatoire sur mur solide et sol plat.",
      es: "Sistema de cama abatible motorizada KD con escritorio y estante frontal integrados. Soporta más de 250 kg con patas automáticas y accionamiento eléctrico suave. Completo con armario, bastidor eléctrico, escritorio, estante y herrajes — colchón no incluido (máx. 18 cm). Fijar firmemente a pared sólida y suelo nivelado.",
      por: "Sistema de cama de parede motorizada KD com secretária e prateleira frontal integradas. Suporta mais de 250 kg com pés automáticos e acionamento elétrico suave. Completo com armário, estrutura elétrica, secretária, prateleira e ferragens — colchão vendido separadamente (até 18 cm). Fixar em parede sólida e piso nivelado.",
      it: "Sistema letto a scomparsa motorizzato KD con scrivania e mensola frontale integrate. Portata superiore a 250 kg con gambe automatiche e movimentazione elettrica fluida. Fornito completo di armadio, telaio elettrico, scrivania, mensola e ferramenta — materasso venduto separatamente (max. 18 cm). Fissare a parete solida e pavimento piano.",
    },
    variants: [
      { sizeKey: "90x190", price_gbp: 1980, stock: 3 },
      { sizeKey: "120x190", price_gbp: 1980, stock: 3 },
      { sizeKey: "135x190", price_gbp: 2480, stock: 7 },
      { sizeKey: "150x200", price_gbp: 2500, stock: 7 },
    ],
  },

  // ── 3. ACTIVE: Jonas Wall Bed with Sofa (JL-WD07) ──
  {
    slugPrefix: "jonas-sofa-wall-bed",
    skuPrefix: "WBK-JNS-SFA",
    type: "Jonas Sofa",
    sub_category: "Jonas Sofa",
    orientation: "Vertical",
    color: "White cabinet front, light grey sofa",
    video: "https://youtu.be/FNdOaPOHQ_I",
    media: imgs("SFV-JONAS", 4),
    visibility: "Visible",
    tags: ["jonas", "sofa", "vertical", "new"],
    names: {
      en: "Jonas Wall Bed with Sofa",
      de: "Jonas Schrankbett mit Sofa",
      fr: "Lit Escamotable Jonas avec Canapé",
      es: "Cama Abatible Jonas con Sofá",
      por: "Cama de Parede Jonas com Sofá",
      it: "Letto a Scomparsa Jonas con Divano",
    },
    desc: {
      en: "A comfortable living room sofa by day and a full-size wall bed whenever guests stay over. Supplied complete with the full cabinet, steel bed frame, mechanism and integrated sofa (mattress sold separately, max 18 cm depth). Mattress size: {size}.",
      de: "Tagsüber ein bequemes Wohnzimmersofa, nachts ein vollwertiges Schrankbett für Sie oder Ihre Gäste. Komplett inklusive Schrank, Stahlrahmen, Mechanik und integriertem Sofa (Matratze separat erhältlich, max. 18 cm Höhe). Matratzengröße: {size}.",
      fr: "Un canapé confortable le jour et un véritable lit escamotable dès que vous recevez. Livré complet avec l'armoire, le cadre en acier, le mécanisme et le canapé intégré (matelas vendu séparément, épaisseur max. 18 cm). Dimension matelas : {size}.",
      es: "Un cómodo sofá de salón durante el día y una cama abatible completa cuando llegan invitados. Se entrega completo con armario, estructura metálica, mecanismo y sofá integrado (colchón vendido por separado, grosor máx. 18 cm). Medida de colchón: {size}.",
      por: "Um sofá confortável durante o dia e uma cama de parede completa sempre que recebe visitas. Fornecido completo com armário, estrutura metálica, mecanismo e sofá integrado (colchão vendido separadamente, espessura máx. 18 cm). Medida do colchão: {size}.",
      it: "Un comodo divano da soggiorno di giorno e un letto a scomparsa completo la notte. Fornito completo di armadio, telaio in acciaio, meccanismo e divano integrato (materasso venduto separatamente, spessore max. 18 cm). Misura materasso: {size}.",
    },
    ext: {
      en: "Combines a modern integrated sofa with a vertically folding wall bed for living rooms, guest suites, studios and boutique hotels. Built with a metal frame, plywood slats, 15 mm and 25 mm MDF cabinetry, and springs rated for 30,000 cycles. Includes cabinet, bed mechanism, frame and sofa — mattress sold separately (compatible with mattresses up to 18 cm thick). Must be fixed securely to a solid wall and level floor.",
      de: "Kombiniert ein modernes integriertes Sofa mit einem vertikal klappbaren Schrankbett für Wohnzimmer, Gästezimmer, Studios und Hotels. Metallrahmen, Schichtholz-Lattenrost, 15 mm und 25 mm MDF-Platten, 30.000-Zyklen-Mechanik. Komplett inkl. Schrank, Mechanik und Sofa – Matratze separat erhältlich (bis 18 cm Höhe). Sicher an tragfähiger Wand und ebenem Boden zu befestigen.",
      fr: "Associe un canapé moderne intégré à un lit escamotable vertical pour salons, studios, chambres d'amis et hôtels. Cadre métallique, sommier à lattes en contreplaqué, panneaux MDF 15 et 25 mm, mécanisme testé à 30 000 cycles. Complet avec armoire, mécanisme et canapé — matelas vendu séparément (jusqu'à 18 cm). Fixation obligatoire sur mur solide et sol plat.",
      es: "Combina un sofá moderno integrado con una cama abatible vertical para salones, estudios, habitaciones de invitados y hoteles. Estructura metálica, láminas de madera, MDF de 15 y 25 mm y muelles testados a 30.000 ciclos. Incluye armario, mecanismo y sofá — colchón no incluido (máx. 18 cm). Fijar a pared sólida y suelo nivelado.",
      por: "Combina um sofá moderno integrado com uma cama de parede vertical para salas, estúdios, quartos de hóspedes e hotéis. Estrutura metálica, ripas de contraplacado, painéis MDF de 15 e 25 mm e molas testadas para 30.000 ciclos. Inclui armário, mecanismo e sofá — colchão vendido separadamente (até 18 cm). Fixar em parede sólida e piso nivelado.",
      it: "Combina un moderno divano integrato con un letto a scomparsa verticale per soggiorni, monolocali, camere ospiti e hotel. Telaio metallico, doghe in multistrato, pannelli MDF da 15 e 25 mm, meccanismo testato a 30.000 cicli. Include armadio, meccanismo e divano — materasso venduto separatamente (max. 18 cm). Fissare a parete solida e pavimento piano.",
    },
    variants: [
      { sizeKey: "90x190", price_gbp: 2040, stock: 3 },
      { sizeKey: "120x190", price_gbp: 2660, stock: 3 },
      { sizeKey: "135x190", price_gbp: 2740, stock: 21 },
      { sizeKey: "150x200", price_gbp: 2770, stock: 21 },
    ],
  },

  // ── 4–7. HIDDEN (Unpriced JUYU models ready for future pricing & activation) ──
  {
    slugPrefix: "jonas-automatic-legs-wall-bed",
    skuPrefix: "WBK-JNS-ALG",
    type: "Jonas Auto Legs",
    sub_category: "Jonas Auto Legs",
    orientation: "Vertical",
    color: "Custom cabinet finish",
    video: "https://youtu.be/3qIByI6-yxg",
    media: imgs("ALV-JONAS", 4),
    visibility: "Hidden",
    tags: ["jonas", "vertical"],
    names: {
      en: "Jonas Folding Wall Bed with Automatic Legs",
      de: "Jonas Klappbett mit automatischen Stützfüßen",
      fr: "Lit Escamotable Jonas à Pieds Automatiques",
      es: "Cama Abatible Jonas con Patas Automáticas",
      por: "Cama de Parede Jonas com Pés Automáticos",
      it: "Letto a Scomparsa Jonas con Gambe Automatiche",
    },
    desc: {
      en: "Vertical fold-away wall bed featuring automatic support legs that extend when opened and retract cleanly when folded away. Complete unit without mattress (max 18 cm depth). Size: {size}.",
      de: "Vertikales Schrankbett mit automatischen Stützfüßen, die beim Öffnen ausfahren und beim Schließen einklappen. Komplett ohne Matratze (max. 18 cm). Größe: {size}.",
      fr: "Lit escamotable vertical doté de pieds automatiques qui se déploient à l'ouverture et se rétractent à la fermeture. Ensemble complet sans matelas (max. 18 cm). Taille : {size}.",
      es: "Cama abatible vertical con patas automáticas que se despliegan al abrir y se retraen al cerrar. Unidad completa sin colchón (máx. 18 cm). Medida: {size}.",
      por: "Cama de parede vertical com pés automáticos que se estendem ao abrir e recolhem ao fechar. Unidade completa sem colchão (máx. 18 cm). Medida: {size}.",
      it: "Letto a scomparsa verticale con gambe automatiche che si estendono all'apertura e si ritraggono in chiusura. Unità completa senza materasso (max. 18 cm). Misura: {size}.",
    },
    ext: {
      en: "Knock-down metal frame with plywood slats and MDF cabinetry, automatic legs, >250 kg load capacity, 30,000 cycles, max mattress thickness 18 cm (mattress sold separately).",
      de: "Zerlegbarer Metallrahmen mit Lattenrost und MDF-Korpus, automatische Füße, >250 kg Tragkraft, 30.000 Zyklen, max. Matratzenhöhe 18 cm (Matratze separat).",
      fr: "Structure métallique KD avec lattes et armoire MDF, pieds automatiques, charge >250 kg, 30 000 cycles, épaisseur matelas max. 18 cm (matelas vendu séparément).",
      es: "Estructura metálica KD con láminas y armario MDF, patas automáticas, >250 kg de carga, 30.000 ciclos, grosor máx. colchón 18 cm (colchón no incluido).",
      por: "Estrutura metálica KD com ripas e armário MDF, pés automáticos, carga >250 kg, 30.000 ciclos, espessura máx. colchão 18 cm (colchão vendido separadamente).",
      it: "Telaio metallico KD con doghe e armadio MDF, gambe automatiche, portata >250 kg, 30.000 cicli, spessore max. materasso 18 cm (materasso venduto separatamente).",
    },
    variants: [{ sizeKey: "150x200", price_gbp: 0, stock: 0 }],
  },
  {
    slugPrefix: "jonas-horizontal-wall-bed",
    skuPrefix: "WBK-JNS-HOR",
    type: "Jonas Horizontal",
    sub_category: "Jonas Horizontal",
    orientation: "Horizontal",
    color: "Standard or custom cabinet colours",
    video: "https://youtu.be/UGiUQbBUHCY",
    media: imgs("HV-JONAS", 4),
    visibility: "Hidden",
    tags: ["jonas", "horizontal"],
    names: {
      en: "Jonas Horizontal Opening Wall Bed",
      de: "Jonas Horizontales Schrankbett",
      fr: "Lit Escamotable Horizontal Jonas",
      es: "Cama Abatible Horizontal Jonas",
      por: "Cama de Parede Horizontal Jonas",
      it: "Letto a Scomparsa Orizzontale Jonas",
    },
    desc: {
      en: "Side-opening horizontal wall bed ideal for narrow rooms or lower ceiling heights. Modular knock-down frame with automatic legs (mattress sold separately, max 18 cm). Size: {size}.",
      de: "Seitlich öffnendes horizontales Schrankbett – ideal für schmale Räume oder niedrigere Decken. Modularer Rahmen mit automatischen Füßen (Matratze separat, max. 18 cm). Größe: {size}.",
      fr: "Lit escamotable horizontal à ouverture latérale idéal pour pièces étroites ou plafonds bas. Cadre modulaire avec pieds automatiques (matelas vendu séparément, max. 18 cm). Taille : {size}.",
      es: "Cama abatible horizontal de apertura lateral, ideal para habitaciones estrechas o techos bajos. Marco modular con patas automáticas (colchón no incluido, máx. 18 cm). Medida: {size}.",
      por: "Cama de parede horizontal de abertura lateral, ideal para divisões estreitas ou tetos baixos. Estrutura modular com pés automáticos (colchão vendido separadamente, máx. 18 cm). Medida: {size}.",
      it: "Letto a scomparsa orizzontale ideale per stanze strette o soffitti bassi. Telaio modulare con gambe automatiche (materasso venduto separatamente, max. 18 cm). Misura: {size}.",
    },
    ext: {
      en: "Horizontal opening KD wall bed rated over 250 kg with 30,000-cycle springs and automatic support legs. Mattress sold separately (max 18 cm).",
      de: "Horizontales KD-Schrankbett über 250 kg Tragkraft, 30.000 Zyklen, automatische Füße. Matratze separat erhältlich (max. 18 cm).",
      fr: "Lit escamotable horizontal KD >250 kg, 30 000 cycles, pieds automatiques. Matelas vendu séparément (max. 18 cm).",
      es: "Cama abatible horizontal KD >250 kg, 30.000 ciclos, patas automáticas. Colchón no incluido (máx. 18 cm).",
      por: "Cama de parede horizontal KD >250 kg, 30.000 ciclos, pés automáticos. Colchão vendido separadamente (máx. 18 cm).",
      it: "Letto a scomparsa orizzontale KD >250 kg, 30.000 cicli, gambe automatiche. Materasso venduto separatamente (max. 18 cm).",
    },
    variants: [{ sizeKey: "150x200", price_gbp: 0, stock: 0 }],
  },
  {
    slugPrefix: "jonas-vertical-desk-storage-wall-bed",
    skuPrefix: "WBK-JNS-DST",
    type: "Jonas Desk Storage",
    sub_category: "Jonas Desk Storage",
    orientation: "Vertical",
    color: "Custom cabinet door colour",
    video: "https://youtu.be/2Fg17MXJiJs",
    media: imgs("DSV-JONAS", 3),
    visibility: "Hidden",
    tags: ["jonas", "desk", "storage", "vertical"],
    names: {
      en: "Jonas Vertical Wall Bed with Desk & Side Storage",
      de: "Jonas Vertikales Schrankbett mit Schreibtisch & Seitenschrank",
      fr: "Lit Escamotable Vertical Jonas avec Bureau & Rangement Latéral",
      es: "Cama Abatible Vertical Jonas con Escritorio y Almacenaje Lateral",
      por: "Cama de Parede Vertical Jonas com Secretária e Arrumação Lateral",
      it: "Letto a Scomparsa Verticale Jonas con Scrivania e Mobile Laterale",
    },
    desc: {
      en: "Vertical Murphy bed combining a height-adjustable desk, side storage cabinet and safety latch. Complete furniture set (mattress sold separately, max 18 cm). Size: {size}.",
      de: "Vertikales Schrankbett mit höhenverstellbarem Schreibtisch, seitlichem Stauraumschrank und Sicherheitsverriegelung (Matratze separat, max. 18 cm). Größe: {size}.",
      fr: "Lit escamotable vertical avec bureau réglable en hauteur, armoire de rangement latérale et loquet de sécurité (matelas vendu séparément, max. 18 cm). Taille : {size}.",
      es: "Cama abatible vertical con escritorio regulable en altura, armario lateral y cierre de seguridad (colchón no incluido, máx. 18 cm). Medida: {size}.",
      por: "Cama de parede vertical com secretária regulável em altura, armário lateral e trava de segurança (colchão vendido separadamente, máx. 18 cm). Medida: {size}.",
      it: "Letto a scomparsa verticale con scrivania regolabile in altezza, mobile contenitore laterale e fermo di sicurezza (materasso venduto separatamente, max. 18 cm). Misura: {size}.",
    },
    ext: {
      en: "Vertical folding wall bed with adjustable desk, integrated side storage cabinet, safety latch, metal frame, plywood slats and 15–25 mm MDF cabinetry. 30,000-cycle springs. Mattress sold separately (max 18 cm).",
      de: "Vertikales Schrankbett mit verstellbarem Schreibtisch, Seitenschrank, Sicherheitsverriegelung, Metallrahmen und 15–25 mm MDF. 30.000 Zyklen. Matratze separat (max. 18 cm).",
      fr: "Lit escamotable vertical avec bureau réglable, rangement latéral, verrou de sécurité, cadre métal et MDF 15–25 mm. 30 000 cycles. Matelas vendu séparément (max. 18 cm).",
      es: "Cama abatible vertical con escritorio regulable, almacenaje lateral, pestillo de seguridad, marco metálico y MDF 15–25 mm. 30.000 ciclos. Colchón no incluido (máx. 18 cm).",
      por: "Cama de parede vertical com secretária ajustável, arrumação lateral, fecho de segurança, estrutura metálica e MDF 15–25 mm. 30.000 ciclos. Colchão vendido separadamente (máx. 18 cm).",
      it: "Letto a scomparsa verticale con scrivania regolabile, mobile laterale, blocco di sicurezza, telaio metallico e MDF 15–25 mm. 30.000 cicli. Materasso venduto separatamente (max. 18 cm).",
    },
    variants: [{ sizeKey: "90x200", price_gbp: 0, stock: 0 }],
  },
  {
    slugPrefix: "jonas-slim-folding-single-wall-bed",
    skuPrefix: "WBK-JNS-SLM",
    type: "Jonas Slim Single",
    sub_category: "Jonas Slim Single",
    orientation: "Vertical",
    color: "Custom cabinet colour",
    video: "https://youtu.be/q0ifwCK2RMc",
    media: imgs("SLV-JONAS", 4),
    visibility: "Hidden",
    tags: ["jonas", "slim", "vertical"],
    names: {
      en: "Jonas Slim Wall-Mounted Folding Single Bed",
      de: "Jonas Ultra-Schmales Wandklappbett (<30 cm)",
      fr: "Lit Escamotable Ultra-Fin Jonas (<30 cm)",
      es: "Cama Abatible Ultrafina Jonas (<30 cm)",
      por: "Cama de Parede Ultrafina Jonas (<30 cm)",
      it: "Letto a Scomparsa Ultra-Sottile Jonas (<30 cm)",
    },
    desc: {
      en: "Ultra-slim wall-mounted folding bed folding to less than 30 cm deep when closed. Ideal for compact guest rooms, studies and small apartments (mattress sold separately, max 18 cm). Size: {size}.",
      de: "Ultra-schmales Wandklappbett mit weniger als 30 cm Tiefe im geschlossenen Zustand. Ideal für kompakte Zimmer und kleine Wohnungen (Matratze separat, max. 18 cm). Größe: {size}.",
      fr: "Lit escamotable ultra-fin de moins de 30 cm de profondeur une fois replié. Idéal pour petits espaces et chambres d'amis (matelas vendu séparément, max. 18 cm). Taille : {size}.",
      es: "Cama abatible ultrafina de menos de 30 cm de fondo cerrada. Ideal para habitaciones compactas y estudios (colchón no incluido, máx. 18 cm). Medida: {size}.",
      por: "Cama de parede ultrafina com menos de 30 cm de profundidade fechada. Ideal para divisões compactas e estúdios (colchão vendido separadamente, máx. 18 cm). Medida: {size}.",
      it: "Letto a scomparsa ultra-sottile profondo meno di 30 cm da chiuso. Ideale per camere compatte e monolocali (materasso venduto separatamente, max. 18 cm). Misura: {size}.",
    },
    ext: {
      en: "Ultra-slim vertical folding wall bed (<30 cm closed projection) with metal frame, plywood slats, 15 & 25 mm MDF cabinetry, >150 kg load capacity and 30,000-cycle springs. Mattress sold separately (max 18 cm).",
      de: "Ultra-schmales Wandklappbett (<30 cm Tiefe geschlossen), Metallrahmen, Lattenrost, 15/25 mm MDF, >150 kg Tragkraft, 30.000 Zyklen. Matratze separat (max. 18 cm).",
      fr: "Lit escamotable ultra-fin (<30 cm fermé), cadre métallique, lattes, MDF 15/25 mm, charge >150 kg, 30 000 cycles. Matelas vendu séparément (max. 18 cm).",
      es: "Cama abatible ultrafina (<30 cm cerrada), marco metálico, láminas, MDF 15/25 mm, >150 kg, 30.000 ciclos. Colchón no incluido (máx. 18 cm).",
      por: "Cama de parede ultrafina (<30 cm fechada), estrutura metálica, ripas, MDF 15/25 mm, >150 kg, 30.000 ciclos. Colchão vendido separadamente (máx. 18 cm).",
      it: "Letto a scomparsa ultra-sottile (<30 cm da chiuso), telaio metallico, doghe, MDF 15/25 mm, >150 kg, 30.000 cicli. Materasso venduto separatamente (max. 18 cm).",
    },
    variants: [{ sizeKey: "90x200", price_gbp: 0, stock: 0 }],
  },
];

async function run() {
  const headers = {
    apikey: SERVICE_KEY,
    Authorization: `Bearer ${SERVICE_KEY}`,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };

  // Fetch existing slugs + max id in Supabase
  const existingRes = await fetch(`${SUPABASE_URL}/rest/v1/products?select=id,slug&order=id.desc&limit=500`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
  });
  const existingRows = await existingRes.json();
  const slugToId = new Map(existingRows.map((r) => [r.slug, r.id]));
  let nextId = Math.max(403, ...existingRows.map((r) => Number(r.id) || 0)) + 1;

  const syncedRows = [];
  const nowIso = new Date().toISOString();

  for (const model of MODELS) {
    for (const v of model.variants) {
      const s = SIZE_LABELS[v.sizeKey];
      const slug = `${model.slugPrefix}-${v.sizeKey}`;
      const sku = `${model.skuPrefix}-${v.sizeKey.toUpperCase()}`;
      const names = makeSizeName(model.names, v.sizeKey);
      const descs = makeDescriptions(model.desc, model.ext, v.sizeKey);

      const payload = {
        ...names,
        ...descs,
        slug,
        sku,
        ean: null,
        ean_uk: null,
        ean_us: null,
        ean_de: null,
        ean_fr: null,
        ean_es: null,
        ean_it: null,
        ean_pt: null,
        gtin_en: null,
        gtin_us: null,
        gtin_de: null,
        gtin_fr: null,
        gtin_es: null,
        gtin_por: null,
        gtin_pt: null,
        gtin_it: null,
        width: s.w,
        length: s.l,
        size_us: s.us,
        width_us: s.w_us,
        length_us: s.l_us,
        maximum_mattress_depth: 180,
        orientation: model.orientation,
        type: model.type,
        color: model.color,
        stock: v.stock,
        price_gbp: v.price_gbp,
        price_euro: null,
        price_usd: null,
        sale_percent: null,
        sale_price_gbp: null,
        sale_price_euro: null,
        sale_price_usd: null,
        category: "Jonas Wall Beds",
        parent_category: "beds",
        sub_category: model.sub_category,
        backorder: false,
        visibility: model.visibility,
        is_unlisted: false,
        warranty: "2 Year Manufacturer Warranty",
        image: model.media.image,
        hover_image: model.media.hover_image,
        product_images: model.media.product_images,
        product_image_alt: names.name,
        meta_title: `${names.name} | WallBedKing`,
        meta_description: descs.description.slice(0, 155),
        has_3d: false,
        tags: model.tags,
        available_locales: ["en"],
        installation_video: model.video,
        updated_at: nowIso,
      };

      const existingId = slugToId.get(slug);
      let saved;
      if (existingId) {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${existingId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`PATCH failed for ${slug}: ${res.status} ${await res.text()}`);
        const arr = await res.json();
        saved = arr[0];
        console.log(`Updated #${saved.id} ${slug} (£${saved.price_gbp}, stock=${saved.stock}, vis=${saved.visibility})`);
      } else {
        const assignedId = nextId++;
        const res = await fetch(`${SUPABASE_URL}/rest/v1/products`, {
          method: "POST",
          headers,
          body: JSON.stringify({ id: assignedId, ...payload, created_at: nowIso }),
        });
        if (!res.ok) throw new Error(`POST failed for ${slug}: ${res.status} ${await res.text()}`);
        const arr = await res.json();
        saved = arr[0];
        console.log(`Inserted #${saved.id} ${slug} (£${saved.price_gbp}, stock=${saved.stock}, vis=${saved.visibility})`);
      }
      syncedRows.push(saved);
    }
  }

  // Sync to local src/data/products-catalog.json so local fallback matches Supabase 1:1
  const catPath = path.join(process.cwd(), "src/data/products-catalog.json");
  const catalog = JSON.parse(fs.readFileSync(catPath, "utf8"));
  for (const row of syncedRows) {
    const idx = catalog.findIndex((p) => p.id === row.id || p.slug === row.slug);
    if (idx !== -1) catalog[idx] = { ...catalog[idx], ...row };
    else catalog.push(row);
  }
  fs.writeFileSync(catPath, JSON.stringify(catalog, null, 2) + "\n", "utf8");
  console.log(`\nSynced ${syncedRows.length} Jonas products to Supabase AND src/data/products-catalog.json.`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
