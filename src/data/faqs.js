/**
 * Wall Bed King Frequently Asked Questions (FAQ) Data
 * Fully localized across English, US English, German, French, Spanish, Portuguese, and Italian.
 */

const FAQS_BY_LOCALE = {
  en: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "What payment methods do you accept?",
      answer:
        "Wall Bed King accepts all major credit and debit cards (Visa, MasterCard, Maestro, American Express) as well as PayPal and PayPal Credit. All transactions are processed using high-grade SSL encryption through trusted online payment gateways for maximum security.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "What is your refund and return policy?",
      answer:
        "All our wall beds are backed by a no-quibble 30-day money back guarantee. If for any reason you wish to return your items within 30 days of receipt, we will issue a refund of the purchase price once the goods are returned to our warehouse. Please note that return delivery charges are not refundable and items should be in good, resalable condition. Missing original packaging is not a problem.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "Can I contact your customer support team or order over the telephone?",
      answer:
        "Yes! Our dedicated customer support specialists can answer technical questions, advise on room dimensions, or take your order by phone during opening hours:\n\n• Telephone Support: {{PROTECTED_PHONE}}\n\nOpening Hours: Monday to Friday: 9:00 – 20:00 (GMT), Saturday: 9:00 – 12:00 (GMT). You can also email us anytime at {{PROTECTED_EMAIL}}.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "How secure are my personal details?",
      answer:
        "Online security is our utmost priority. Our store utilizes 256-bit SSL encryption to guarantee that all personal and payment information is completely protected. We never store credit card numbers on our servers.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "What shipping options are available and how long does delivery take?",
      answer:
        "For mainland UK orders, choose from:\n• Discount Delivery: free delivery in 5–8 weeks, with an extra 5% off your order.\n• Free Mainland Delivery: delivery in 3–5 weeks.\n• Standard Delivery: £59, delivery in 1–3 weeks.\n• Express Delivery: £79, delivery within 7 working days.\n• Free warehouse collection: Harlow, CM20 2HU, Monday to Friday, 10am to 4pm.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "Do you deliver outside of the United Kingdom?",
      answer:
        "Yes! We regularly deliver across the European Union and internationally. Because international freight depends on dimensions and destination postal code, please contact our support team before placing your order so we can calculate and confirm your tailored shipping rate.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "How will my wall bed be packaged?",
      answer:
        "Wall Bed King frames are flat-packed into heavy-duty reinforced corrugated cartons with internal protective padding. This ensures compact transport that easily fits through standard doorways, elevators, and narrow stairwells.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "Can I use my existing standard mattress on a Wall Bed King?",
      answer:
        "Yes! All our bed frames are engineered to standard UK and European mattress sizes (Small Single, Single, Small Double, Double, King, and Super King). You can use any standard coil, pocket sprung, or memory foam mattress up to 30cm (12 inches) thick. Alternatively, you can pair your frame with our specially weighted Comfort, Luxury, or Supreme wall bed mattresses.",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "Do wall bed frames come with a mattress included?",
      answer:
        "Our bed frame kits include the complete structural mechanism, sprung beech slats, and hardware, but mattresses are sold separately. This allows you to either reuse your current mattress or select from our Comfort, Luxury, and Supreme models designed specifically for vertical and horizontal fold-away operation.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "Does my bed need to be fixed to a wall, the floor, or both?",
      answer:
        "Unlike many older Murphy bed systems that strictly require masonry walls, Wall Bed King’s versatile mounting brackets allow you to fix the mechanism to a solid wall, to the floor, or to both. If you have stud walls (plasterboard), you can easily attach the brackets into timber/metal studs or anchor the frame directly into the subfloor.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "How difficult is it to assemble and install the bed?",
      answer:
        "Our mechanism is designed for DIY assembly with clear, step-by-step illustrated manuals and video tutorials. On average, two people can assemble and mount the entire bed frame in about 1 to 2 hours using standard household tools (screwdriver, wrench/spanner, drill, and spirit level).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "Can I remove or relocate the bed if I move home?",
      answer:
        "Absolutely. The entire system can be unbolted and disassembled without damaging your room. Many of our customers take their Wall Bed King with them when moving house or relocate it between bedrooms as their family's needs evolve.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "Are Wall Bed King beds designed for everyday, permanent use?",
      answer:
        "Yes, 100%! Unlike temporary sofa beds or folding cots with thin wire springs, our wall beds feature heavy-gauge cold-rolled steel construction and individually cushioned sprung beech slats. When paired with a quality mattress, they provide the exact same orthopedic comfort and spinal support as a luxury fixed bed.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "Can I leave sheets, blankets, and pillows on the bed when folding it away?",
      answer:
        "Yes! Our mechanism includes dedicated quick-release mattress retaining straps. You can leave your fitted sheet, duvet, and pillows neatly made up on the mattress, buckle the strap across, and fold the bed away in seconds.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "How easy is it to raise and lower the bed?",
      answer:
        "Thanks to our high-precision German-engineered gas piston cylinders, the bed frame is virtually weightless during operation. Lowering or lifting takes less than 5 seconds and can be done effortlessly with just one hand.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "What warranty do you offer on your wall beds?",
      answer:
        "MORPHY™ wall beds come with a lifetime warranty. For MORPHY™ Integrated models, the lifetime warranty covers the metal components only. The cabinet has a one-year warranty. All other products, including Essential and Jonas wall beds, tables, Sileopod booths, Moonchair, mattresses and cabinets, come with a one-year warranty.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "Do you manufacture these beds or are you a reseller?",
      answer:
        "Wall Bed King is a direct European manufacturer. We design, precision-engineer, and produce all our mechanisms in our own facilities. There are no middlemen or external distributors, which allows us to offer industrial-grade quality at direct factory prices.",
    },
  ],

  por: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "Que métodos de pagamento aceitam?",
      answer:
        "A Wall Bed King aceita os principais cartões de crédito e débito (Visa, MasterCard, Maestro, American Express), bem como PayPal. Todas as transações são protegidas por encriptação SSL avançada através de plataformas de pagamento seguras para garantir a máxima proteção dos seus dados.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "Qual é a vossa política de devolução e reembolso?",
      answer:
        "Todas as nossas camas rebatíveis têm uma garantia de devolução incondicional de 30 dias. Se, por qualquer motivo, pretender devolver o artigo no prazo de 30 dias após a receção, reembolsaremos o valor total da compra assim que os produtos chegarem ao nosso armazém. Os artigos devem estar em bom estado para revenda. A ausência da embalagem original não é um problema.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "Posso contactar o apoio ao cliente ou encomendar por telefone?",
      answer:
        "Sim! A nossa equipa de apoio ao cliente está disponível para esclarecer dúvidas, dar aconselhamento técnico e registar a sua encomenda por telefone no horário de funcionamento:\n\n• Linha direta de apoio: {{PROTECTED_PHONE}}\n\nHorário de atendimento: Segunda a sexta-feira das 9:00 às 20:00, sábado das 9:00 às 12:00 (GMT). Em alternativa, pode contactar-nos a qualquer momento por email para {{PROTECTED_EMAIL}}.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "Quão seguros estão os meus dados pessoais?",
      answer:
        "A segurança online é a nossa prioridade máxima. A nossa loja utiliza encriptação SSL de 256 bits para garantir que todos os dados pessoais e de pagamento estão totalmente protegidos. Nunca guardamos números de cartões de crédito nos nossos servidores.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "Que opções de envio estão disponíveis e qual o prazo de entrega?",
      answer:
        "Oferecemos opções de entrega fiáveis e adaptadas:\n• Envio Padrão: 1 a 2 semanas de prazo de entrega.\n• Envio Expresso: 2 a 5 dias úteis (sujeito à disponibilidade em stock).\nTodas as encomendas são transportadas por operadores logísticos especializados com notificação e agendamento prévio antes da entrega à sua porta.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "Fazem entregas em Portugal, nas ilhas e no estrangeiro?",
      answer:
        "Sim! Entregamos regularmente em Portugal Continental, nas regiões autónomas (Açores e Madeira), em toda a União Europeia e internacionalmente. Caso resida numa ilha ou tenha requisitos logísticos específicos, contacte o nosso apoio para confirmarmos a melhor tarifa de envio para o seu código postal.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "Como é embalada a cama rebatível?",
      answer:
        "As estruturas da Wall Bed King são expedidas em embalagens planas (flat-pack) reforçadas de alta densidade com proteções interiores almofadadas. Isto garante um transporte compacto e seguro que passa facilmente por portas normais, elevadores e escadas estreitas.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "Posso utilizar o meu colchão atual numa cama Wall Bed King?",
      answer:
        "Sim! Todas as nossas estruturas são compatíveis com as medidas padrão europeias (de 76x190 a 180x200 cm). Pode utilizar qualquer colchão convencional de molas, espuma ou viscoelástico com até 30 cm de espessura. Em alternativa, pode adquirir um dos nossos colchões especializados Comfort, Luxury ou Supreme especialmente equilibrados para camas rebatíveis.",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "O colchão está incluído na estrutura da cama rebatível?",
      answer:
        "Os nossos conjuntos de cama incluem o mecanismo estrutural completo, o estrado com ripas amortecidas de faia e todas as ferragens de montagem, mas o colchão é vendido separadamente. Desta forma, pode reaproveitar o seu colchão habitual ou encomendar um modelo concebido especificamente para funcionamento vertical ou horizontal.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "A cama precisa de ser fixada à parede, ao chão ou a ambos?",
      answer:
        "Ao contrário de sistemas antigos que exigem paredes de alvenaria maciça, os suportes versáteis da Wall Bed King permitem fixar o mecanismo a uma parede sólida, ao chão ou a ambos. Em paredes de gesso cartonado (pladur), pode fixar os suportes aos perfis estruturais ou ancorar a base diretamente no pavimento.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "É difícil montar e instalar a cama rebatível?",
      answer:
        "O nosso mecanismo foi concebido para montagem simples pelo próprio utilizador (bricolage), acompanhado por manuais ilustrados passo a passo e tutoriais em vídeo. Em média, duas pessoas conseguem montar e fixar a estrutura completa em cerca de 1 a 2 horas utilizando ferramentas domésticas comuns (chave de fendas, chave inglesa, berbequim e nível).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "Posso desmontar ou mudar a cama de sítio se mudar de casa?",
      answer:
        "Com certeza. Todo o sistema pode ser desaparafusado e desmontado sem danificar o quarto. Muitos dos nossos clientes levam a sua cama Wall Bed King quando mudam de casa ou mudam-na de divisão à medida que as necessidades familiares evoluem.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "As camas Wall Bed King são indicadas para utilização diária permanente?",
      answer:
        "Sim, a 100%! Ao contrário de sofás-cama temporários ou camas desdobráveis simples com molas frágeis, as nossas camas rebatíveis utilizam uma estrutura robusta de aço laminado a frio e ripas amortecidas de faia. Combinadas com um bom colchão, proporcionam o mesmo conforto ortopédico e suporte postural que uma cama tradicional de gama alta.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "Posso deixar os lençóis, edredão e almofadas na cama ao recolhê-la?",
      answer:
        "Sim! O nosso mecanismo inclui correias ajustáveis de retenção do colchão com fecho rápido. Pode deixar o lençol, o edredão e as almofadas na cama, apertar as correias transversais e fechar a cama rebatível em poucos segundos.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "É fácil abrir e fechar a cama rebatível?",
      answer:
        "Graças aos nossos pistões a gás de alta precisão com engenharia alemã, a estrutura fica praticamente sem peso durante a manobra. Abrir ou fechar a cama demora menos de 5 segundos e faz-se facilmente com apenas uma mão e sem esforço.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "Que garantia oferecem nas vossas camas rebatíveis?",
      answer:
        "As camas rebatíveis MORPHY™ incluem garantia vitalícia. Nos modelos MORPHY™ Integrated, a garantia vitalícia cobre apenas os componentes metálicos, enquanto o armário tem garantia de 1 ano. Todos os outros produtos — incluindo camas Essential, mesas inteligentes, cabines Sileopod, Moonchair, colchões e armários — têm garantia de 1 ano.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "Fabricam as camas ou são revendedores?",
      answer:
        "A Wall Bed King é um fabricante europeu direto. Desenhamos, desenvolvemos e produzimos todos os nossos mecanismos nas nossas próprias instalações industriais. Sem intermediários ou distribuidores externos, oferecemos qualidade de nível industrial a preços diretos de fábrica.",
    },
  ],

  de: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "Welche Zahlungsmethoden akzeptieren Sie?",
      answer:
        "Wall Bed King akzeptiert alle gängigen Kredit- und Debitkarten (Visa, MasterCard, Maestro, American Express) sowie PayPal. Sämtliche Transaktionen werden über moderne SSL-Verschlüsselung und sichere Zahlungsgateways verarbeitet, um maximale Sicherheit zu gewährleisten.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "Wie sieht Ihr Rückgabe- und Erstattungsrecht aus?",
      answer:
        "Für alle unsere Schrankbetten gilt eine 30-tägige Geld-zurück-Garantie ohne Wenn und Aber. Wenn Sie Ihre Artikel innerhalb von 30 Tagen nach Erhalt zurücksenden möchten, erstatten wir den vollen Kaufpreis, sobald die Ware in unserem Lager eintrifft. Die Ware sollte sich in einwandfreiem Zustand befinden; das Fehlen der Originalverpackung stellt kein Hindernis dar.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "Kann ich den Kundenservice telefonisch erreichen oder telefonisch bestellen?",
      answer:
        "Ja! Wenn Sie nicht online bestellen möchten oder technische Fragen haben, berät Sie unser Kundenservice-Team gerne während der Geschäftszeiten per Telefon:\n\n• Telefon-Kundenservice: {{PROTECTED_PHONE}}\n\nGeschäftszeiten: Montag bis Freitag von 9:00 bis 20:00 Uhr, Samstag von 9:00 bis 12:00 Uhr (GMT). Alternativ erreichen Sie uns jederzeit per E-Mail unter {{PROTECTED_EMAIL}} oder über unser Kontaktformular.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "Wie sicher sind meine persönlichen Daten?",
      answer:
        "Online-Sicherheit hat bei uns höchste Priorität. Unser Shop nutzt moderne 256-Bit-SSL-Verschlüsselung, um Ihre persönlichen Daten und Zahlungsinformationen zuverlässig zu schützen. Wir speichern zu keinem Zeitpunkt Kreditkartendaten auf unseren Servern.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "Welche Versandoptionen gibt es und wie lange dauert die Lieferung?",
      answer:
        "Wir bieten flexible Lieferoptionen in ganz Europa:\n• Standardversand: in der Regel 1 bis 2 Wochen Lieferzeit.\n• Expressversand: 2 bis 5 Werktage (je nach Lagerbestand).\nAlle Lieferungen erfolgen per zuverlässiger Möbelspedition mit vorheriger Terminankündigung bis zu Ihrer Haustür.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "Liefern Sie auch in andere europäische Länder?",
      answer:
        "Ja! Wir liefern regelmäßig nach Deutschland, Österreich, in die Schweiz und in die gesamte Europäische Union. Falls Ihr Zielort besondere Speditionsanforderungen hat, steht Ihnen unser Kundenservice jederzeit zur Verfügung, um die genauen Frachtdetails abzustimmen.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "Wie wird mein Schrankbett verpackt geliefert?",
      answer:
        "Wall Bed King Gestelle werden kompakt zerlegt in hochbelastbaren, verstärkten Kartonagen mit innenliegendem Schutzmaterial geliefert. So passt die Sendung mühelos durch Standard-Türen, Aufzüge und schmale Treppenhäuser.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "Kann ich meine eigene Standardmatratze für das Schrankbett nutzen?",
      answer:
        "Ja! Alle unsere Bettgestelle sind für europäische Standardmaße konstruiert (von 76x190 bis 180x200 cm). Sie können jede handelsübliche Federkern-, Taschenfederkern- oder Kaltschaummatratze mit einer Höhe von bis zu 30 cm verwenden. Alternativ bieten wir unsere speziell ausbalancierten Comfort-, Luxury- und Supreme-Schrankbettmatratzen an.",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "Ist die Matratze im Lieferumfang des Bettes enthalten?",
      answer:
        "Unsere Bettgestell-Sets beinhalten den kompletten Klappmechanismus, gedämpfte Buchenholzlatten und das Montagematerial, Matratzen werden jedoch separat angeboten. So haben Sie die Freiheit, Ihre eigene Matratze weiterzuverwenden oder eines unserer abgestimmten Matratzenmodelle auszuwählen.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "Muss das Bett an der Wand, am Boden oder an beidem befestigt werden?",
      answer:
        "Im Gegensatz zu älteren Schrankbetten, die zwingend massives Mauerwerk erfordern, bieten die Halterungen von Wall Bed King maximale Flexibilität: Sie können das System an einer festen Wand, im Boden oder an beidem verankern. Bei Trockenbauwänden (Gipskarton) erfolgt die Befestigung einfach in den Ständerwerksprofilen oder direkt im Boden.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "Wie aufwendig ist die Montage und Installation des Bettes?",
      answer:
        "Unser Mechanismus ist für die einfache Selbstmontage (DIY) konzipiert, mit detaillierten, bebilderten Schritt-für-Schritt-Anleitungen und Videoguides. In der Regel montieren zwei Personen das Bettgestell in etwa 1 bis 2 Stunden mit herkömmlichem Haushaltswerkzeug (Schraubendreher, Schraubenschlüssel, Bohrmaschine und Wasserwaage).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "Kann ich das Bett bei einem Umzug abbauen und mitnehmen?",
      answer:
        "Absolut. Das gesamte System lässt sich problemlos lösen und demontieren, ohne den Raum zu beschädigen. Viele unserer Kunden nehmen ihr Wall Bed King bei einem Umzug mit oder versetzen es bei veränderten Wohnbedürfnissen in ein anderes Zimmer.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "Sind Wall Bed King Schrankbetten für den täglichen Dauergebrauch ausgelegt?",
      answer:
        "Ja, zu 100 %! Im Gegensatz zu einfachen Schlafsofas oder Gästebetten bestehen unsere Betten aus robustem kaltgewalztem Qualitätsstahl und federnd gelagerten Buchenholzlatten. In Verbindung mit einer guten Matratze bieten sie denselben ergonomischen Liegekomfort und dieselbe Haltbarkeit wie ein feststehendes Luxusbett.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "Kann ich Bettwäsche, Bettdecke und Kissen beim Zuklappen auf dem Bett lassen?",
      answer:
        "Ja! Zu unserem Mechanismus gehören praktische Schnellverschluss-Haltegurte. Sie können Ihr Bettlaken, die Bettdecke und Kissen ordentlich auf der Matratze belassen, die Gurte schließen und das Bett in Sekundenschnelle hochklappen.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "Wie leicht lässt sich das Bett öffnen und schließen?",
      answer:
        "Dank unserer in Deutschland entwickelten Präzisions-Gasdruckfedern ist das Bettgestell bei der Bedienung nahezu schwerelos. Das Auf- und Zuklappen dauert weniger als 5 Sekunden und gelingt mühelos mit nur einer Hand.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "Welche Garantie gewähren Sie auf Ihre Schrankbetten?",
      answer:
        "MORPHY™ Schrankbetten beinhalten eine lebenslange Garantie. Bei MORPHY™ Integrated Modellen gilt die lebenslange Garantie ausschließlich für die Metallkomponenten; auf den Schrankkorpus gilt 1 Jahr Garantie. Für alle übrigen Produkte — einschließlich Essential Betten, smarter Tische, Sileopod Kabinen, Moonchair, Matratzen und Schränke — gilt 1 Jahr Garantie.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "Stellen Sie diese Betten selbst her oder sind Sie Zwischenhändler?",
      answer:
        "Wall Bed King ist ein direkter europäischer Hersteller. Wir entwickeln, konstruieren und produzieren alle Mechanismen in unseren eigenen Werken. Ohne Zwischenhändler oder Vertriebsaufschläge bieten wir erstklassige Industriequalität direkt ab Werk zu fairen Preisen.",
    },
  ],

  fr: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "Quels modes de paiement acceptez-vous ?",
      answer:
        "Wall Bed King accepte toutes les principales cartes bancaires (Visa, MasterCard, Maestro, American Express) ainsi que PayPal. Toutes les transactions sont sécurisées par un protocole de chiffrement SSL de haut niveau via des passerelles de paiement certifiées pour une sécurité optimale.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "Quelle est votre politique de retour et de remboursement ?",
      answer:
        "Tous nos lits escamotables bénéficient d'une garantie satisfait ou remboursé de 30 jours sans discussion. Si vous souhaitez retourner vos articles dans les 30 jours suivant leur réception, nous vous remboursons le montant de l'achat dès leur réception dans nos entrepôts. Les articles doivent être en bon état revendable. L'absence d'emballage d'origine ne pose aucun problème.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "Puis-je joindre le service client ou commander par téléphone ?",
      answer:
        "Oui ! Si vous préférez ne pas commander en ligne ou si vous avez des questions techniques, nos conseillers spécialisés sont à votre écoute par téléphone aux horaires d'ouverture :\n\n• Ligne directe : {{PROTECTED_PHONE}}\n\nHoraires : Du lundi au vendredi de 9h à 20h, le samedi de 9h à 12h (GMT). Vous pouvez également nous écrire à tout moment par email à {{PROTECTED_EMAIL}}.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "Mes données personnelles sont-elles sécurisées ?",
      answer:
        "La sécurité en ligne est notre priorité absolue. Notre boutique utilise un chiffrement SSL 256 bits pour garantir la protection totale de vos informations personnelles et bancaires. Nous ne stockons jamais vos numéros de carte de crédit sur nos serveurs.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "Quels sont les modes de livraison et quels sont les délais ?",
      answer:
        "Nous proposons plusieurs options de livraison en France et en Europe :\n• Livraison Standard : 1 à 2 semaines de délai.\n• Livraison Express : 2 à 5 jours ouvrés (selon la disponibilité des stocks).\nLes livraisons s'effectuent par transporteur spécialisé avec notification préalable du créneau de livraison.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "Livrez-vous dans toute l'Union européenne et à l'international ?",
      answer:
        "Oui ! Nous livrons quotidiennement en France, en Belgique, en Suisse et dans toute l'Union européenne. Pour toute destination spécifique, notre service d'assistance est à votre disposition pour vous confirmer les modalités d'expédition sur mesure.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "Comment mon lit escamotable est-il emballé ?",
      answer:
        "Les structures Wall Bed King sont livrées à plat dans des cartons renforcés haute résistance avec calages intérieurs protecteurs. Cet emballage compact franchit aisément les portes standard, ascenseurs et escaliers étroits.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "Puis-je utiliser mon matelas actuel sur un lit Wall Bed King ?",
      answer:
        "Oui ! Toutes nos structures sont conçues selon les dimensions standards européennes (90x190, 90x200, 140x190, 140x200, 160x200 cm, etc.). Vous pouvez utiliser n'importe quel matelas standard à ressorts ou en mousse jusqu'à 30 cm d'épaisseur. Vous pouvez également opter pour nos matelas spécialisés Comfort, Luxury ou Supreme.",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "Le matelas est-il inclus avec la structure du lit escamotable ?",
      answer:
        "Nos kits comprennent le mécanisme structurel complet, les lattes en hêtre amorties et toute la visserie, mais le matelas est vendu séparément. Cela vous permet de réutiliser votre propre matelas ou de sélectionner l'un de nos modèles Comfort, Luxury ou Supreme conçus pour un pliage vertical ou horizontal.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "Le lit doit-il être fixé au mur, au sol ou aux deux ?",
      answer:
        "Contrairement aux anciens systèmes de lits escamotables qui exigent impérativement des murs porteurs en béton, les platines de fixation Wall Bed King s'adaptent : vous pouvez ancrer le mécanisme à un mur plein, au sol, ou aux deux. Sur des cloisons en plaques de plâtre (Placo), vous pouvez fixer les équerres dans les montants ou directement dans le sol.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "Est-il difficile de monter et d'installer le lit escamotable ?",
      answer:
        "Notre mécanisme est spécialement pensé pour un montage accessible aux particuliers, grâce à des notices illustrées étape par étape et des tutoriels vidéo. Deux personnes peuvent assembler et fixer la structure complète en 1 à 2 heures avec des outils classiques (tournevis, clé, perceuse et niveau à bulle).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "Puis-je démonter ou déménager le lit si je change de logement ?",
      answer:
        "Absolument. L'ensemble du mécanisme peut être démonté et dévissé facilement sans endommager votre pièce. Nombre de nos clients emportent leur lit Wall Bed King lors d'un déménagement ou le réinstallent dans une autre pièce lorsque leurs besoins évoluent.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "Les lits Wall Bed King sont-ils conçus pour un usage quotidien et permanent ?",
      answer:
        "Oui, à 100 % ! Contrairement aux canapés convertibles ou lits pliants d'appoint, nos lits escamotables sont fabriqués en acier laminé à froid ultra-résistant et équipés de véritables lattes en hêtre amorties. Associés à un matelas de qualité, ils garantissent un confort orthopédique équivalent à un lit traditionnel haut de gamme.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "Puis-je laisser les draps, la couette et les oreillers en refermant le lit ?",
      answer:
        "Oui ! Notre mécanisme comprend des sangles de maintien réglables à ouverture rapide. Vous pouvez laisser votre drap-housse, couette et oreillers en place sur le matelas, attacher la sangle et relever le lit en quelques secondes.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "Est-il facile de relever et d'abaisser le lit ?",
      answer:
        "Grâce à nos vérins à gaz de haute précision conçus en Allemagne, la structure semble pratiquement en apesanteur. L'ouverture ou la fermeture prend moins de 5 secondes et se fait sans effort d'une seule main.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "Quelle garantie proposez-vous sur vos lits escamotables ?",
      answer:
        "Les lits escamotables MORPHY™ bénéficient d'une garantie à vie. Pour les modèles MORPHY™ Integrated, la garantie à vie couvre uniquement les composants métalliques, tandis que l'armoire bénéficie d'une garantie de 1 an. Tous les autres produits — y compris les lits Essential, tables intelligentes, cabines Sileopod, Moonchair, matelas et armoires — disposent d'une garantie de 1 an.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "Fabriquez-vous ces lits vous-mêmes ou êtes-vous revendeur ?",
      answer:
        "Wall Bed King est un fabricant européen direct. Nous concevons, usinons et fabriquons tous nos mécanismes au sein de nos propres installations. Sans intermédiaire ni distributeur tiers, nous vous garantissons une qualité industrielle aux prix directs d'usine.",
    },
  ],

  es: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "¿Qué métodos de pago aceptan?",
      answer:
        "Wall Bed King acepta las principales tarjetas de crédito y débito (Visa, MasterCard, Maestro, American Express) además de PayPal. Todas las transacciones se procesan mediante cifrado SSL de alta seguridad a través de pasarelas de pago de total confianza.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "¿Cuál es su política de devoluciones y reembolsos?",
      answer:
        "Todas nuestras camas abatibles cuentan con una garantía de devolución de 30 días sin complicaciones. Si por cualquier motivo desea devolver su pedido dentro de los 30 días posteriores a la entrega, le reembolsaremos el importe íntegro tras la recepción en nuestro almacén. Los artículos deben estar en buen estado para su reventa. La falta del embalaje original no supone ningún inconveniente.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "¿Puedo contactar con atención al cliente o realizar un pedido por teléfono?",
      answer:
        "¡Sí! Si prefiere no tramitar su pedido por la web o necesita asesoramiento sobre medidas y montaje, nuestro equipo especializado le atenderá con mucho gusto por teléfono:\n\n• Línea telefónica directa: {{PROTECTED_PHONE}}\n\nHorario de atención: De lunes a viernes de 9:00 a 20:00, sábados de 9:00 a 12:00 (GMT). También puede escribirnos en cualquier momento a {{PROTECTED_EMAIL}}.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "¿Qué grado de seguridad tienen mis datos personales?",
      answer:
        "La seguridad es nuestra máxima prioridad. Nuestra plataforma utiliza cifrado SSL de 256 bits para garantizar la protección absoluta de todos sus datos personales y de facturación. Nunca almacenamos información de tarjetas de crédito en nuestros servidores.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "¿Qué opciones de envío están disponibles y cuánto tarda la entrega?",
      answer:
        "Disponemos de varias opciones de envío para España y Europa:\n• Envío Estándar: plazo de 1 a 2 semanas.\n• Envío Exprés: de 2 a 5 días laborables (sujeto a disponibilidad de existencias).\nTodas las entregas se realizan mediante transporte especializado con aviso previo de entrega.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "¿Realizan entregas fuera de España o a nivel internacional?",
      answer:
        "¡Sí! Entregamos habitualmente en toda la Unión Europea y a nivel internacional. Si su destino requiere condiciones de transporte específicas o reside en islas, contacte con nuestro equipo para ofrecerle la mejor solución logística.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "¿Cómo viene embalada la cama abatible?",
      answer:
        "Las estructuras de Wall Bed King se entregan en paquetes planos de alta resistencia con protecciones interiores reforzadas. Este embalaje compacto permite transportarlo fácilmente a través de puertas convencionales, ascensores y escaleras estrechas.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "¿Puedo utilizar mi colchón habitual en una cama Wall Bed King?",
      answer:
        "¡Sí! Nuestras estructuras están diseñadas para medidas estándar europeas (90x190, 135x190, 150x200 cm, etc.). Puede emplear cualquier colchón convencional de muelles o viscoelástica de hasta 30 cm de grosor. También disponemos de colchones diseñados a medida para camas abatibles (Comfort, Luxury y Supreme).",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "¿El colchón viene incluido con la estructura de la cama?",
      answer:
        "Nuestros conjuntos incluyen el mecanismo completo, el somier de láminas amortiguadas de haya y toda la tornillería, pero los colchones se venden por separado. De este modo puede aprovechar su propio colchón o añadir un colchón Comfort, Luxury o Supreme optimizado para el mecanismo.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "¿La cama debe fijarse a la pared, al suelo o a ambos?",
      answer:
        "A diferencia de otros sistemas que exigen muros de hormigón, los soportes de Wall Bed King ofrecen total versatilidad: puede fijar la estructura a una pared sólida, al suelo o a ambos puntos. Si tiene paredes de pladur, puede anclarla a los montantes estructurales o directamente al suelo.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "¿Es difícil montar e instalar la cama abatible?",
      answer:
        "Nuestro mecanismo está diseñado para un montaje fácil tipo bricolaje, con manuales ilustrados paso a paso y tutoriales en vídeo. Por lo general, dos personas pueden ensamblar e instalar la estructura en aproximadamente 1 o 2 horas con herramientas domésticas básicas (destornillador, llave, taladro y nivel).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "¿Puedo desmontar y trasladar la cama si me mudo de casa?",
      answer:
        "Por supuesto. Todo el sistema se puede desatornillar y desensamblar sin causar daños en la habitación. Muchos de nuestros clientes se llevan su cama Wall Bed King al cambiar de residencia o la reubican de habitación con facilidad.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "¿Las camas abatibles Wall Bed King están diseñadas para uso diario?",
      answer:
        "¡Sí, al 100%! A diferencia de los sofás cama o camas plegables auxiliares, nuestras camas cuentan con estructura de acero laminado en frío de gran espesor y lamas de haya amortiguadas. Junto con un buen colchón, ofrecen exactamente el mismo confort ortopédico y soporte para la espalda que una cama fija de lujo.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "¿Puedo dejar las sábanas, edredón y almohadas colocados al cerrar la cama?",
      answer:
        "¡Sí! El mecanismo incluye correas de sujeción ajustables con cierre rápido. Puede dejar su cama hecha con sábanas, edredón y almohadas, abrochar las correas y abatir la cama en pocos segundos.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "¿Resulta sencillo subir y bajar la cama?",
      answer:
        "Gracias a nuestros pistones de gas de alta precisión con ingeniería alemana, el peso de la estructura queda totalmente compensado. Abrir o cerrar la cama lleva menos de 5 segundos y se realiza sin esfuerzo con una sola mano.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "¿Qué garantía ofrecen para sus camas abatibles?",
      answer:
        "Las camas abatibles MORPHY™ cuentan con garantía de por vida. En los modelos MORPHY™ Integrated, la garantía de por vida cubre únicamente los componentes metálicos, mientras que el armario tiene 1 año de garantía. Todos los demás productos — incluidas las camas Essential, mesas inteligentes, cabinas Sileopod, Moonchair, colchones y armarios — cuentan con 1 año de garantía.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "¿Fabrican ustedes mismos estas camas o son distribuidores?",
      answer:
        "Wall Bed King es un fabricante europeo directo. Diseñamos, mecanizamos y elaboramos todas las estructuras en nuestras propias instalaciones. Sin intermediarios ni distribuidores externos, ofrecemos calidad de grado industrial a precio directo de fábrica.",
    },
  ],

  it: [
    // Payments
    {
      id: "pay-1",
      category: "payments",
      question: "Quali metodi di pagamento accettate?",
      answer:
        "Wall Bed King accetta le principali carte di credito e debito (Visa, MasterCard, Maestro, American Express) e PayPal. Tutte le transazioni sono protette da crittografia SSL di livello avanzato attraverso gateway di pagamento certificati per la massima sicurezza dei tuoi acquisti.",
    },
    {
      id: "pay-2",
      category: "payments",
      question: "Qual è la vostra politica di reso e rimborso?",
      answer:
        "Tutti i nostri letti a scomparsa sono coperti da una garanzia di rimborso senza problemi di 30 giorni. Se per qualsiasi motivo desideri restituire i tuoi articoli entro 30 giorni dalla ricezione, ti rimborseremo l'intero importo d'acquisto una volta rientrati in magazzino. Gli articoli devono essere in buone condizioni e rivendibili. L'eventuale assenza dell'imballaggio originale non costituisce un problema.",
    },
    {
      id: "pay-3",
      category: "payments",
      question: "Posso contattare l'assistenza clienti o ordinare telefonicamente?",
      answer:
        "Sì! Se preferisci ordinare al telefono o desideri una consulenza tecnica su misure e montaggio, i nostri specialisti sono a tua completa disposizione:\n\n• Linea telefonica diretta: {{PROTECTED_PHONE}}\n\nOrari di apertura: Dal lunedì al venerdì dalle 9:00 alle 20:00, sabato dalle 9:00 alle 12:00 (GMT). In alternativa puoi scriverci in qualunque momento a {{PROTECTED_EMAIL}}.",
    },
    {
      id: "pay-4",
      category: "payments",
      question: "Quanto sono protetti i miei dati personali?",
      answer:
        "La sicurezza online è la nostra massima priorità. Il nostro negozio utilizza la crittografia SSL a 256 bit per garantire che tutte le informazioni personali e di pagamento siano protette al 100%. Non conserviamo mai i numeri delle carte di credito sui nostri server.",
    },

    // Deliveries
    {
      id: "del-1",
      category: "deliveries",
      question: "Quali opzioni di spedizione sono disponibili e quali sono i tempi di consegna?",
      answer:
        "Offriamo diverse opzioni di consegna per l'Italia e tutta Europa:\n• Spedizione Standard: tempi di consegna di 1 o 2 settimane.\n• Spedizione Express: 2-5 giorni lavorativi (in base alle scorte disponibili).\nTutte le spedizioni sono affidate a corrieri specializzati con preavviso telefonico prima della consegna al piano strada.",
    },
    {
      id: "del-2",
      category: "deliveries",
      question: "Effettuate spedizioni in tutta Europa e a livello internazionale?",
      answer:
        "Sì! Spediamo regolarmente in tutta Italia, nelle isole, nell'Unione Europea e all'estero. Se necessiti di condizioni logistiche specifiche per la tua zona, il nostro team di supporto è a tua completa disposizione.",
    },
    {
      id: "del-3",
      category: "deliveries",
      question: "Come viene imballato il letto a scomparsa?",
      answer:
        "Le strutture Wall Bed King vengono spedite in kit di montaggio piatti, protette da cartoni rinforzati ad alta resistenza con imbottiture interne antiurto. Questo imballo compatto entra comodamente in porte standard, ascensori e scale strette.",
    },

    // Mattresses
    {
      id: "mat-1",
      category: "mattresses",
      question: "Posso usare il mio materasso attuale su un letto Wall Bed King?",
      answer:
        "Sì! Tutti i nostri telai sono progettati per le misure standard europee (singolo, piazza e mezza, matrimoniale francese e standard). Puoi utilizzare qualsiasi materasso a molle, memory foam o lattice con spessore fino a 30 cm, oppure abbinare i nostri materassi appositamente calibrati Comfort, Luxury o Supreme.",
    },
    {
      id: "mat-2",
      category: "mattresses",
      question: "Il materasso è compreso con la struttura del letto?",
      answer:
        "I nostri kit includono l'intero meccanismo portante, la rete a doghe in faggio ammortizzata e tutta la ferramenta, ma i materassi sono venduti separatamente. In questo modo puoi riutilizzare il tuo materasso o scegliere tra le nostre versioni Comfort, Luxury o Supreme studiate per l'apertura a scomparsa.",
    },

    // Installation
    {
      id: "ins-1",
      category: "installation",
      question: "Il letto deve essere fissato alla parete, al pavimento o a entrambi?",
      answer:
        "A differenza dei vecchi modelli che richiedono muri portanti pieni, i supporti Wall Bed King sono estremamente versatili: puoi ancorare il meccanismo a una parete solida, al pavimento o a entrambi. In caso di pareti in cartongesso, puoi fissarlo ai montanti interni o ancorarlo direttamente al pavimento.",
    },
    {
      id: "ins-2",
      category: "installation",
      question: "Quanto è difficile montare e installare il letto?",
      answer:
        "Il nostro sistema è progettato per un facile montaggio fai-da-te, corredato da manuali illustrati passo dopo passo e video tutorial. In media, due persone assemblano e fissano l'intera struttura in circa 1-2 ore con attrezzi comuni (cacciavite, chiave inglese, trapano e livella).",
    },
    {
      id: "ins-3",
      category: "installation",
      question: "Posso smontare e spostare il letto in caso di trasloco?",
      answer:
        "Assolutamente sì. L'intero sistema può essere smontato e svitato senza danneggiare la stanza. Molti clienti portano con sé il letto Wall Bed King in una nuova casa o lo spostano da una camera all'altra secondo le proprie necessità.",
    },

    // Usage
    {
      id: "use-1",
      category: "usage",
      question: "I letti Wall Bed King sono adatti per un uso quotidiano e continuo?",
      answer:
        "Sì, al 100%! A differenza dei divani letto o delle brandine pieghevoli, i nostri letti a scomparsa sono realizzati in acciaio laminato a freddo di grosso spessore e dotati di doghe elastiche ammortizzate in faggio. Abbinati a un buon materasso, assicurano lo stesso comfort ortopedico di un lussuoso letto tradizionale.",
    },
    {
      id: "use-2",
      category: "usage",
      question: "Posso lasciare lenzuola, piumone e cuscini sul letto quando lo richiudo?",
      answer:
        "Sì! Il nostro meccanismo è fornito di apposite cinghie di fissaggio a sgancio rapido. Puoi lasciare lenzuola, piumone e cuscini posizionati sul materasso, allacciare le cinghie e richiudere il letto in pochissimi secondi.",
    },
    {
      id: "use-3",
      category: "usage",
      question: "È facile sollevare e abbassare il letto?",
      answer:
        "Grazie ai nostri pistoni a gas di precisione con ingegneria tedesca, il telaio risulta praticamente privo di peso durante il movimento. L'apertura e la chiusura richiedono meno di 5 secondi e si effettuano con una sola mano senza alcuno sforzo.",
    },

    // Warranty
    {
      id: "war-1",
      category: "warranty",
      question: "Che tipo di garanzia offrite sui vostri letti a scomparsa?",
      answer:
        "I letti a scomparsa MORPHY™ includono una garanzia a vita. Per i modelli MORPHY™ Integrated, la garanzia a vita copre esclusivamente i componenti metallici, mentre il mobile ha una garanzia di 1 anno. Tutti gli altri prodotti — inclusi letti Essential, tavoli intelligenti, cabine Sileopod, Moonchair, materassi e armadi — hanno una garanzia di 1 anno.",
    },
    {
      id: "war-2",
      category: "warranty",
      question: "Siete produttori diretti o rivenditori?",
      answer:
        "Wall Bed King è un produttore europeo diretto. Progettiamo e realizziamo tutti i nostri meccanismi nei nostri stabilimenti produttivi. Senza intermediari, offriamo qualità industriale ai prezzi diretti di fabbrica.",
    },
  ],
};

// Aliases
FAQS_BY_LOCALE.us = FAQS_BY_LOCALE.en;

export function getFaqs(locale = "en") {
  const norm = (locale || "en").toLowerCase();
  if (norm === "pt") return FAQS_BY_LOCALE.por;
  return FAQS_BY_LOCALE[norm] || FAQS_BY_LOCALE.en;
}
