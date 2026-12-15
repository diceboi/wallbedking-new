// Structured content & verified media assets for the Wall Bed King Creator Partnership experience
// Faithful to all 13 pages of the WBK Creator Deck, in pure light Wall Bed King editorial identity.

export const CHAPTERS = [
  { id: "intro", label: "Intro" },
  { id: "manifesto", label: "Philosophy" },
  { id: "origin", label: "2012" },
  { id: "morphy", label: "Morphy" },
  { id: "content", label: "Content" },
  { id: "range", label: "The Range" },
  { id: "markets", label: "Markets" },
  { id: "partnership", label: "Partnership" },
  { id: "dashboard", label: "Dashboard" },
  { id: "audience", label: "Audience" },
  { id: "creators", label: "Creators" },
  { id: "apply", label: "Connect" },
];

export const HERO_PILLARS = [
  {
    id: "eat",
    tag: "EAT",
    title: "Smart Tables",
    subtitle: "Shelf-to-dining transformation",
    image:
      "/product-images/tables/b2473m-transformer-storage-shelf-to-dining-table/transformer-storage-shelf-to-dining-table070015e9-9b6d-43bb-bb5d-3c35b18ed648.webp",
    href: "/products/tables",
    offsetSpeed: -26,
  },
  {
    id: "sleep",
    tag: "SLEEP",
    title: "Morphy Wall Beds",
    subtitle: "Daytime living, full-size comfort",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-IV-MORPHY_5.webp",
    href: "/products/beds",
    offsetSpeed: 22,
  },
  {
    id: "meet",
    tag: "MEET",
    title: "Sileopod",
    subtitle: "Acoustic workspace pods",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/acoustic-booths/1K/sileopod-v5-s.webp",
    href: "/products/acoustic-booths",
    offsetSpeed: -18,
  },
  {
    id: "retreat",
    tag: "RETREAT",
    title: "Moonchair",
    subtitle: "Acoustic cocoon lounge chair",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/moonchair/1K/moonchair-1.webp",
    href: "/products/moonchair",
    offsetSpeed: 28,
  },
];

export const MANIFESTO_LINES = [
  { prefix: "we don't sell", emphasis: "FURNITURE", accent: false },
  { prefix: "many others do", emphasis: "THAT", accent: false },
  { prefix: "we make them", emphasis: "TRANSFORM", accent: true },
  { prefix: "to give back your", emphasis: "SPACE", accent: true },
];

// SizeFlex: scroll-choreographed breakdown showing fixed core parts vs modular swapping parts
export const SIZEFLEX_STEPS = [
  {
    id: "anatomy",
    step: "01",
    code: "MODULAR CORE",
    title: "Same corners & mechanisms. Swap only the rails.",
    subtitle: "90 cm to 200 cm · Vertical or Horizontal",
    description:
      "The 4 steel corner brackets, legs, and gas-piston pivot mechanisms always stay identical (shown in black). Only the modular perimeter rails and slats change to scale to any bed size.",
    mode: "exploded",
  },
  {
    id: "straight",
    step: "02",
    code: "STRAIGHT · SINGLE",
    title: "Single & Small Double (90–120 cm)",
    subtitle: "1 single frame · Vertical or Horizontal orientation",
    description:
      "The same fixed black corners and side mechanisms connect directly via modular gold side and width rails for compact single rooms and studios.",
    mode: "single",
  },
  {
    id: "t",
    step: "03",
    code: "T · DOUBLE / QUEEN",
    title: "Double & Queen (135–160 cm)",
    subtitle: "Same corners + wider modular rails & T-support",
    description:
      "Keep the exact same 4 black corner mechanisms — simply swap in wider modular rails and a central T-support rail to build a full double or queen frame.",
    mode: "double",
  },
  {
    id: "tt",
    step: "04",
    code: "TT · KING / SUPER-KING",
    title: "King & Super-King (180–200 cm) — Twin Joined Frames",
    subtitle: "Two frames side-by-side (e.g. 2 × 90 cm or 2 × 100 cm)",
    description:
      "For wide King and Super-King sizes, two modular frames lock seamlessly side-by-side via central TT connectors — delivering double structural strength from the exact same component family.",
    mode: "twin",
  },
];

// TypeFlex: real bed & sofa forms built from the same Morphy core frame
export const TYPEFLEX_FORMS = [
  {
    step: "01",
    id: "horizontal",
    tag: "WALL BED",
    title: "Classic Horizontal & Vertical Wall Bed",
    description:
      "Installs either vertically or horizontally from the very same mechanism — ideal for low ceilings, loft conversions, or narrow rooms.",
    image: "/images/creators/typeflex-horizontal.webp",
  },
  {
    step: "02",
    id: "studio",
    tag: "STUDIO",
    title: "Studio Panel Wall Bed",
    description:
      "Clean architectural front panel and minimalist side legs fold away into a flush modern wall plane.",
    image: "/images/creators/typeflex-studio.webp",
  },
  {
    step: "03",
    id: "cabinet",
    tag: "INTEGRATED",
    title: "Integrated Cabinet Wall Bed",
    description:
      "Full timber cabinetry surrounding the Morphy mechanism, turning any living room or home office into a bespoke guest suite.",
    image: "/images/creators/typeflex-cabinet.webp",
  },
  {
    step: "04",
    id: "platform",
    tag: "PLATFORM",
    title: "Platform & Divan Bed",
    description:
      "Even without wall-mounting, the exact same slatted Morphy core builds a clean architectural platform bed.",
    image: "/images/creators/typeflex-platform.webp",
  },
  {
    step: "05",
    id: "bunk",
    tag: "BUNK",
    title: "Bunk Bed System",
    description:
      "Stack two Morphy slatted steel frames vertically to create an ultra-rigid twin bunk configuration from shared components.",
    image: "/images/creators/typeflex-bunk.webp",
  },
  {
    step: "06",
    id: "sofa",
    tag: "SOFA",
    title: "Wall Bed with Integrated Front Sofa",
    description:
      "Pair the upright Morphy frame with a dedicated front sofa that tucks seamlessly underneath as the bed lowers at night.",
    image: "/images/morphy/sofa/sofa-bed-double-classic-vertical-1.webp",
  },
];

export const FILM_IDEAS = [
  {
    number: "01",
    title: "Day to night",
    description: "A living room by day, a bedroom by night. One move, one reveal.",
  },
  {
    number: "02",
    title: "Room makeovers",
    description: "One room, many uses: guest room, home office, den.",
  },
  {
    number: "03",
    title: "The build",
    description: "Unbox, assemble, install. The process is the story.",
  },
  {
    number: "04",
    title: "Before & after",
    description: "Same room, new life. Made for the split screen.",
  },
];

export const RANGE_STORIES = [
  {
    number: "01",
    name: "Morphy",
    category: "WALL BEDS",
    href: "/products/beds",
    image: "/images/trade-pro/13.webp",
    secondaryImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/wallbeds/1K/160x200-IV-MORPHY_5.webp",
    ideas: [
      "Small apartment makeover",
      "Living room by day, bedroom by night",
      "Guest room transformation",
      "Home office transformation",
    ],
  },
  {
    number: "02",
    name: "Smart Tables",
    category: "TRANSFORMING TABLES",
    href: "/products/tables",
    image:
      "/product-images/tables/b2473m-transformer-storage-shelf-to-dining-table/transformer-storage-shelf-to-dining-table070015e9-9b6d-43bb-bb5d-3c35b18ed648.webp",
    secondaryImage:
      "/product-images/tables/b2476-1m-adjustable-coffee-to-dining-table/adjustable-coffee-to-dining-table2024013005524924388.webp",
    ideas: [
      "Hosting dinner in a small apartment",
      "Space-saving furniture hacks",
      "Small dining room makeover",
      "Multifunctional furniture challenge",
    ],
  },
  {
    number: "03",
    name: "Sileopod",
    category: "ACOUSTIC WORKSPACE",
    href: "/products/acoustic-booths",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/acoustic-booths/1K/sileopod-v5-s.webp",
    secondaryImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/acoustic-booths/1K/sileopod-v5-m.webp",
    ideas: [
      "Work-from-home setup",
      "Office noise test",
      "Podcasting and streaming setup",
      "Productivity makeover",
    ],
  },
  {
    number: "04",
    name: "Moonchair",
    category: "ACOUSTIC COCOON CHAIR",
    href: "/products/moonchair",
    image:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/moonchair/1K/moonchair-1.webp",
    secondaryImage:
      "https://unrqbejocbteebsworuq.supabase.co/storage/v1/object/public/ProductImages/moonchair/1K/moonchair-2.webp",
    ideas: [
      "Cosy reading corner",
      "Self-care routine",
      "Interior design makeover",
      "My favourite spot at home",
    ],
  },
];

export const MARKET_REGIONS = {
  uk_eu: {
    id: "uk_eu",
    status: "AVAILABLE NOW",
    title: "UK & Ireland · European Union",
    note: "Full transforming furniture range shipping directly across the UK, Ireland, and European Union.",
    dotColor: "#D2AA7C",
  },
  usa: {
    id: "usa",
    status: "LIMITED RANGE AVAILABLE",
    title: "USA",
    note: "Selected flagship Wall Bed King range available via our dedicated US storefront.",
    dotColor: "#A3A48C",
  },
  rest: {
    id: "rest",
    status: "COMING SOON",
    title: "Rest of the world",
    note: "Production scaling to open new international markets.",
    dotColor: "#CFC9C2",
  },
};

export const MARKETPLACES = [
  "Own webstores",
  "Amazon",
  "B&Q",
  "Wayfair",
  "eBay",
  "XXXLutz",
  "Leroy Merlin",
  "Otto",
  "Castorama",
  "Cdiscount",
];

export const PARTNERSHIP_MODELS = [
  {
    id: "free-product",
    title: "Free product",
    description: "Pick any piece from our range to start with.",
    highlight:
      "Choose from Morphy Wall Beds, Smart Tables, Sileopod or Moonchair to transform your own space.",
  },
  {
    id: "commission-codes",
    title: "Commission & codes",
    description:
      "Affiliate commission and discount codes: your followers can buy from our full range.",
    highlight:
      "Personal tracking link, exclusive follower offer, and live dashboard with 30-day default attribution.",
  },
  {
    id: "fixed-fee",
    title: "Fixed fee",
    description: "Prefer a flat rate? We can work that way too.",
    highlight:
      "Clear brief, predictable budget, and flexible usage rights agreed upfront.",
  },
  {
    id: "mix",
    title: "A mix",
    description: "Combine them, whatever you're comfortable with.",
    highlight:
      "Gifted hero piece + affiliate commission or flat production fee tailored to your format.",
  },
];

export const PARTNERSHIP_EXTRAS = [
  {
    title: "Installation help",
    text: "we help where it's needed (not every product needs installing).",
  },
  {
    title: "Creator pairings",
    text: "we can pair you up, like an interior-design creator with an installer or DIY creator.",
  },
  {
    title: "Deliverables & usage rights",
    text: "flexible and open to discussion.",
  },
];

export const DEMO_CURRENCIES = {
  GBP: {
    code: "GBP",
    totalCommission: "GBP 1,200",
    pending: "GBP 350",
    payable: "GBP 450",
    paid: "GBP 400",
    pendingPct: 29,
    payablePct: 38,
    paidPct: 33,
  },
  EUR: {
    code: "EUR",
    totalCommission: "EUR 1,400",
    pending: "EUR 410",
    payable: "EUR 525",
    paid: "EUR 465",
    pendingPct: 29,
    payablePct: 38,
    paidPct: 33,
  },
  USD: {
    code: "USD",
    totalCommission: "USD 1,520",
    pending: "USD 445",
    payable: "USD 570",
    paid: "USD 505",
    pendingPct: 29,
    payablePct: 38,
    paidPct: 33,
  },
};

export const AUDIENCE_STEPS = [
  {
    number: "01",
    title: "Share your personal link",
    description: "Use it in videos, stories, your bio or website.",
  },
  {
    number: "02",
    title: "A personalised welcome",
    description: "Your name and creator profile can greet arriving followers.",
  },
  {
    number: "03",
    title: "Eligible discount activated",
    description: "The eligible partner offer can apply automatically.",
  },
  {
    number: "04",
    title: "Earn from eligible sales",
    description: "Attributed orders and commissions appear in your dashboard.",
  },
];

export const WHO_WE_LOOK_FOR = [
  { prefix: "we're interested in", emphasis: "EVERY PLATFORM", accent: false },
  { prefix: "for an audience of", emphasis: "ANY SIZE", accent: true },
  { prefix: "about home, garden and", emphasis: "INTERIORS", accent: false },
  { prefix: "family, office and", emphasis: "BUSINESS", accent: true },
];

export const PLATFORMS = [
  "Instagram",
  "TikTok",
  "YouTube",
  "Pinterest",
  "Facebook",
  "and more",
];
