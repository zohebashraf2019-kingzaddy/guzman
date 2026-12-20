// Catalog seed. Prices are USD starting prices in integer cents.
// Names, prices and package contents come from the GZM brief (verified on the
// old site by Nexora). Anything not stated there is marked for owner review.

export type Locale = "en" | "es";
export type L10n = { en: string; es: string };

export type CategoryId =
  | "packages"
  | "bounce-houses"
  | "combos"
  | "water-slides"
  | "tents"
  | "tables-chairs"
  | "linens"
  | "extras"
  | "heating";

/** Physical items that are counted in inventory. Sets and packages expand into these. */
export type ResourceId =
  | "tent-20x20"
  | "tent-sidewalls"
  | "string-lights"
  | "heater-propane"
  | "chair-plastic"
  | "chair-resin"
  | "table-6ft"
  | "table-8ft"
  | "table-60round"
  | "table-cocktail"
  | "linen-cocktail"
  | "linen-rect"
  | "cover-banquet"
  | "band-gold"
  | "cooler"
  | "generator"
  | "umbrella-9ft"
  | "bh-circus"
  | "bh-palm"
  | "bh-purple-palace"
  | "bh-lit-castle"
  | "combo-mini-dry"
  | "ws-dolphin-15"
  | "ws-palm-wave-16"
  | "ws-redline-18"
  | "ws-tropical-double";

export type SetupQuestion = "surface" | "power" | "water" | "access" | "utilities";

export type Media =
  | { kind: "photo"; src: string; alt: L10n; verified: boolean; note?: string; cutout?: boolean }
  | { kind: "video"; src: string; poster: string; captions?: { en: string; es: string }; alt: L10n; verified: boolean; note?: string };

export type Product = {
  slug: string;
  name: L10n;
  category: CategoryId;
  priceCents: number;
  /** "one day" pricing unless stated. Overnight charges stay disabled until confirmed. */
  unit: L10n;
  description: L10n;
  /** Components this listing physically needs, per unit. */
  components: Partial<Record<ResourceId, number>>;
  /** Seats this listing provides per unit. */
  seats?: number;
  /** Required choice. Only used where the brief defines one. */
  variant?: {
    id: "tableStyle" | "bounceHouse";
    label: L10n;
    options: { id: string; label: L10n; extraCents: number; perPackage: true; replaces?: Partial<Record<ResourceId, number>>; adds?: Partial<Record<ResourceId, number>> }[];
  };
  /** Color unknown: collect a preference that GZM confirms later. */
  colorPreference?: boolean;
  /** Free cartoon-character banner option for jumpers. Stored in the line note (colorPref). */
  bannerOption?: boolean;
  /** Unit size as named. Clearance is never derived from it. */
  unitSize?: L10n;
  setupQuestions: SetupQuestion[];
  media: Media[];
  keywords: string[];
  active: boolean;
  featured?: boolean;
  /** Seasonal availability shown as a badge, e.g. "Winter only". */
  season?: L10n;
  /** Old site URL used for matching media and details. */
  sourceUrl?: string;
  verification: string[];
};

export const CATEGORIES: { id: CategoryId; name: L10n; blurb: L10n; image?: string; thumb: string }[] = [
  { id: "packages", name: { en: "Packages & Deals", es: "Paquetes y ofertas" }, blurb: { en: "Bundles that save on bounce houses, tents and seating", es: "Combos que ahorran en brincolines, carpas y asientos" }, thumb: "/gzm/products/gzm-20x20-package.jpg", image: "/gzm/tent-night.jpg" },
  { id: "bounce-houses", name: { en: "Bounce houses", es: "Brincolines" }, blurb: { en: "13×13 castles for the backyard", es: "Castillos de 13×13 para el patio" }, thumb: "/gzm/products/purple-palace-13x13.jpg", image: "/gzm/castle.jpg" },
  { id: "combos", name: { en: "Bounce & slide combos", es: "Combos con resbaladilla" }, blurb: { en: "Jump and slide in one unit", es: "Brincar y deslizarse en uno" }, thumb: "/gzm/products/mini-combo-dry.jpg", image: "/gzm/combo-wide.jpg" },
  { id: "water-slides", name: { en: "Water slides", es: "Resbaladillas de agua" }, blurb: { en: "15 to 18 ft for summer", es: "De 15 a 18 pies para el verano" }, thumb: "/gzm/products/dolphin-15.jpg", image: "/gzm/video/dolphin-poster.jpg" },
  { id: "tents", name: { en: "Tents", es: "Carpas" }, blurb: { en: "20×20 high-peak shade", es: "Carpa de 20×20 de pico alto" }, thumb: "/gzm/products/tent-20x20-high-peak.jpg", image: "/gzm/tent-backyard.jpg" },
  { id: "tables-chairs", name: { en: "Tables & chairs", es: "Mesas y sillas" }, blurb: { en: "Seat every guest", es: "Asientos para cada invitado" }, thumb: "/gzm/products/set-round-8.jpg" },
  { id: "linens", name: { en: "Linens", es: "Manteles" }, blurb: { en: "Tablecloths and stretch covers", es: "Manteles y fundas elásticas" }, thumb: "/gzm/products/linen-rect.jpg" },
  { id: "extras", name: { en: "Extras", es: "Extras" }, blurb: { en: "Covers, coolers, power, shade", es: "Fundas, hieleras, energía, sombra" }, thumb: "/gzm/products/chair-cover-banquet.jpg" },
  { id: "heating", name: { en: "Heating", es: "Calefacción" }, blurb: { en: "Propane patio heaters", es: "Calentadores de patio de propano" }, thumb: "/gzm/products/heater-propane.jpg" },
];

const ONE_DAY: L10n = { en: "per day", es: "por día" };
const FULL_DAY: L10n = { en: "full day rental", es: "renta por día completo" };
const EACH: L10n = { en: "each, per day", es: "c/u, por día" };

const bounce = (slug: string, model: string, res: ResourceId, extra: Partial<Product> = {}): Product => ({
  slug,
  name: { en: `13×13 ${model} Bounce House`, es: `Brincolín ${model} 13×13` },
  category: "bounce-houses",
  priceCents: 12000,
  unit: ONE_DAY,
  description: {
    en: `A 13×13 bounce house for backyard birthdays and school events. GZM confirms the setup space, surface and power before your date.`,
    es: `Un brincolín de 13×13 para cumpleaños en el patio y eventos escolares. GZM confirma el espacio, la superficie y la electricidad antes de tu fecha.`,
  },
  components: { [res]: 1 },
  unitSize: { en: "13 × 13 ft (unit size as named)", es: "13 × 13 pies (tamaño según el nombre)" },
  setupQuestions: ["surface", "power", "access"],
  media: [],
  keywords: ["bounce", "bounce house", "jumper", "castle", "inflatable", "brincolin", "brincolín", "brincolines", "inflable", "castillo", model.toLowerCase()],
  bannerOption: true,
  active: true,
  verification: ["Confirm exact dimensions, recommended clearance, power needs and age/occupancy guidance from the manufacturer label."],
  ...extra,
});

const slide = (slug: string, ft: number, model: string, res: ResourceId, price: number, extra: Partial<Product> = {}): Product => ({
  slug,
  name: { en: `${ft} ft ${model} Water Slide`, es: `Resbaladilla de agua ${model} de ${ft} pies` },
  category: "water-slides",
  priceCents: price,
  unit: ONE_DAY,
  description: {
    en: `A ${ft} ft water slide for warm-weather parties. Tell us about water access, power and the setup surface so GZM can confirm it fits.`,
    es: `Una resbaladilla de agua de ${ft} pies para fiestas de calor. Cuéntanos del acceso al agua, la electricidad y la superficie para que GZM confirme que cabe.`,
  },
  components: { [res]: 1 },
  unitSize: { en: `${ft} ft tall (as named)`, es: `${ft} pies de alto (según el nombre)` },
  setupQuestions: ["surface", "power", "water", "access"],
  media: [],
  keywords: ["water slide", "slide", "water", "summer", "resbaladilla", "tobogan", "tobogán", "agua", "inflable", model.toLowerCase()],
  active: true,
  verification: ["Old site listed this under the wrong category; now filed under Water slides.", "Confirm footprint, clearance, water and power requirements."],
  ...extra,
});

const simple = (
  slug: string,
  name: L10n,
  category: CategoryId,
  priceCents: number,
  res: Partial<Record<ResourceId, number>>,
  keywords: string[],
  extra: Partial<Product> = {},
): Product => ({
  slug,
  name,
  category,
  priceCents,
  unit: EACH,
  description: { en: "", es: "" },
  components: res,
  setupQuestions: [],
  media: [],
  keywords,
  active: true,
  verification: [],
  ...extra,
});

const PHOTO = (src: string, en: string, es: string, verified: boolean, note?: string): Media => ({ kind: "photo", src, alt: { en, es }, verified, note });

export const PRODUCTS: Product[] = [
  // ── Packages ─────────────────────────────────────────────
  {
    slug: "bounce-party-package",
    name: { en: "Package 1 · Bounce House Party", es: "Paquete 1 · Fiesta con brincolín" },
    category: "packages",
    priceCents: 17000,
    unit: FULL_DAY,
    description: {
      en: "Any 13×13 bounce house of your choice, three 6 ft rectangular tables and 24 white plastic chairs, for one full day.",
      es: "Cualquier brincolín de 13×13 que elijas, tres mesas rectangulares de 6 pies y 24 sillas blancas de plástico, por un día completo.",
    },
    components: { "table-6ft": 3, "chair-plastic": 24 },
    seats: 24,
    bannerOption: true,
    variant: {
      id: "bounceHouse",
      label: { en: "Choose your bounce house", es: "Elige tu brincolín" },
      options: (
        [
          ["circus", "Circus", "bh-circus"],
          ["palm", "Palm", "bh-palm"],
          ["purple-palace", "Purple Palace", "bh-purple-palace"],
          ["lit-castle", "The Lit Castle", "bh-lit-castle"],
        ] as [string, string, ResourceId][]
      ).map(([id, name, res]) => ({ id, label: { en: `${name} 13×13`, es: `${name} 13×13` }, extraCents: 0, perPackage: true as const, adds: { [res]: 1 } })),
    },
    unitSize: { en: "Bounce house: 13 × 13 ft (as named)", es: "Brincolín: 13 × 13 pies (según el nombre)" },
    setupQuestions: ["surface", "power", "access"],
    media: [PHOTO("/gzm/castle.jpg", "Castle bounce house set up in a backyard", "Brincolín castillo armado en un patio", true, "Example bounce house; customer picks any 13×13.")],
    keywords: ["package", "paquete", "deal", "oferta", "bounce", "bounce house", "brincolin", "brincolín", "brincolines", "tables", "mesas", "chairs", "sillas", "party", "fiesta"],
    active: true,
    featured: true,
    verification: ["Package 1 price and contents per GZM (Dec 2026).", "Table length not stated; modeled as 6 ft rectangular tables — confirm."],
  },
  {
    slug: "gzm-20x20-package",
    name: { en: "Package 2 · Winter Tent Package", es: "Paquete 2 · Paquete de invierno con carpa" },
    category: "packages",
    priceCents: 45000,
    unit: FULL_DAY,
    season: { en: "Winter only", es: "Solo en invierno" },
    description: {
      en: "One 20×20 commercial-grade high-peak tent with sidewalls and string lights, a propane patio heater with propane, 32 white plastic chairs and four 6 ft rectangular tables. Prefer round tables? Swap all four for 60 in rounds for $16 total.",
      es: "Una carpa comercial de pico alto de 20×20 con paredes y luces colgantes, un calentador de patio con propano, 32 sillas blancas de plástico y cuatro mesas rectangulares de 6 pies. ¿Prefieres mesas redondas? Cambia las cuatro por mesas redondas de 60 pulgadas por $16 en total.",
    },
    components: { "tent-20x20": 1, "tent-sidewalls": 1, "string-lights": 1, "heater-propane": 1, "chair-plastic": 32, "table-6ft": 4 },
    seats: 32,
    variant: {
      id: "tableStyle",
      label: { en: "Table style", es: "Estilo de mesa" },
      options: [
        { id: "rect", label: { en: "Four 6 ft rectangular tables", es: "Cuatro mesas rectangulares de 6 pies" }, extraCents: 0, perPackage: true },
        {
          id: "round",
          label: { en: "Four 60 in round tables (+$16)", es: "Cuatro mesas redondas de 60 pulg. (+$16)" },
          extraCents: 1600,
          perPackage: true,
          replaces: { "table-6ft": 4 },
          adds: { "table-60round": 4 },
        },
      ],
    },
    unitSize: { en: "Tent: 20 × 20 ft (as named)", es: "Carpa: 20 × 20 pies (según el nombre)" },
    setupQuestions: ["surface", "utilities", "access"],
    media: [
      PHOTO("/gzm/real/tent-day.jpg", "White 20×20 high-peak tent with window sidewalls, string lights, a patio heater, tables and white chairs on a lawn", "Carpa blanca de pico alto de 20×20 con paredes con ventanas, luces, calentador, mesas y sillas blancas en el pasto", true),
      PHOTO("/gzm/real/tent-inside-heater.jpg", "Inside the tent at dusk: string lights, patio heater, rectangular tables and white chairs", "Dentro de la carpa al atardecer: luces, calentador de patio, mesas rectangulares y sillas blancas", true),
      PHOTO("/gzm/real/tent-night-firepit.jpg", "The tent with sidewalls glowing at night beside a fire pit", "La carpa con paredes iluminada de noche junto a una fogata", true, "Fire pit not part of the package."),
      { kind: "video", src: "/gzm/video/tent-inside.mp4", poster: "/gzm/video/tent-inside-poster.jpg", captions: { en: "/gzm/video/tent-inside.en.vtt", es: "/gzm/video/tent-inside.es.vtt" }, alt: { en: "Walk-through inside the winter tent", es: "Recorrido dentro de la carpa de invierno" }, verified: true },
    ],
    keywords: ["package", "paquete", "winter", "invierno", "tent", "carpa", "carpas", "toldo", "walls", "paredes", "chairs", "sillas", "tables", "mesas", "heater", "calentador", "lights", "luces", "20x20"],
    active: true,
    featured: true,
    verification: [
      "Package 2 (winter only) price and contents per GZM (Dec 2026): now includes sidewalls and propane.",
      "Confirm which months count as winter.",
      "Confirm the $16 round-table swap still applies.",
    ],
  },

  // ── Bounce houses ────────────────────────────────────────
  bounce("circus-13x13", "Circus", "bh-circus", { featured: true, verification: ["Confirm dimensions, clearance and power needs."] }),
  bounce("palm-13x13", "Palm", "bh-palm", { verification: ["Confirm dimensions, clearance and power needs."] }),
  bounce("purple-palace-13x13", "Purple Palace", "bh-purple-palace", { verification: ["Confirm dimensions, clearance and power needs."] }),
  bounce("lit-castle-13x13", "The Lit Castle", "bh-lit-castle", {
    name: { en: "13×13 The Lit Castle Bounce House", es: "Brincolín The Lit Castle 13×13" },
    verification: ["Confirm dimensions, clearance and power needs."],
  }),

  // ── Combos ───────────────────────────────────────────────
  {
    slug: "mini-combo-dry",
    name: { en: "Mini Combo Dry", es: "Mini Combo seco" },
    category: "combos",
    priceCents: 18500,
    unit: ONE_DAY,
    description: {
      en: "A bounce house with a built-in slide, used dry. A good fit when the kids want to jump and slide without a water hookup.",
      es: "Un brincolín con resbaladilla integrada, para usar en seco. Ideal cuando los niños quieren brincar y deslizarse sin conexión de agua.",
    },
    components: { "combo-mini-dry": 1 },
    bannerOption: true,
    setupQuestions: ["surface", "power", "access"],
    media: [
      PHOTO("/gzm/combo-wide.jpg", "Red, blue and green castle combo with a slide, set up indoors", "Combo castillo rojo, azul y verde con resbaladilla, armado bajo techo", false, "Two angles of one inflatable; confirm it is the Mini Combo Dry."),
      PHOTO("/gzm/combo-close.jpg", "Close view of the same combo showing the slide lane", "Vista cercana del mismo combo con el carril de la resbaladilla", false),
      { kind: "video", src: "/gzm/video/reel-a.mp4", poster: "/gzm/video/reel-a-poster.jpg", captions: { en: "/gzm/video/reel-a.en.vtt", es: "/gzm/video/reel-a.es.vtt" }, alt: { en: "Combo set up in a backyard", es: "Combo armado en un patio" }, verified: false, note: "Character-print panels are visible; confirm permission and model." },
    ],
    keywords: ["combo", "bounce", "slide", "dry", "inflatable", "brincolin", "brincolín", "brincolines", "resbaladilla", "inflable", "seco"],
    active: true,
    featured: true,
    sourceUrl: "https://gzmpartyrentals.com/product/mini-combo-dry-rental/",
    verification: ["Old site filed this under the wrong category; now under Bounce & slide combos.", "Confirm the event photos/clip show this model.", "Confirm dimensions, clearance and power needs."],
  },

  // ── Water slides ─────────────────────────────────────────
  slide("dolphin-15", 15, "Dolphin", "ws-dolphin-15", 24000, {
    featured: true,
    media: [
      { kind: "video", src: "/gzm/video/dolphin.mp4", poster: "/gzm/video/dolphin-poster.jpg", captions: { en: "/gzm/video/dolphin.en.vtt", es: "/gzm/video/dolphin.es.vtt" }, alt: { en: "The 15 ft Dolphin water slide in use", es: "La resbaladilla Dolphin de 15 pies en uso" }, verified: true, note: "Clip caption names the 15-foot Dolphin Slide. A child is visible; confirm permission." },
    ],
    sourceUrl: "https://gzmpartyrentals.com/product/dolphin-water-slide-15ft-rental/",
  }),
  slide("palm-wave-16", 16, "Palm Wave", "ws-palm-wave-16", 26000, { sourceUrl: "https://gzmpartyrentals.com/product/palm-wave-water-slide-16ft-rental/" }),
  slide("redline-rapids-18", 18, "Redline Rapids", "ws-redline-18", 30000, { sourceUrl: "https://gzmpartyrentals.com/product/redline-rapids-water-slide-18ft-rental/" }),
  {
    slug: "tropical-double-slide",
    name: { en: "Tropical Double Lane Water Slide", es: "Resbaladilla de agua tropical de doble carril" },
    category: "water-slides",
    priceCents: 32500,
    unit: ONE_DAY,
    description: {
      en: "GZM’s newest slide: two side-by-side lanes so guests can race to the splash pool. Tell us about water access, power and the setup surface so GZM can confirm it fits.",
      es: "La resbaladilla más nueva de GZM: dos carriles lado a lado para que los invitados compitan hasta la alberca. Cuéntanos del acceso al agua, la electricidad y la superficie para que GZM confirme que cabe.",
    },
    components: { "ws-tropical-double": 1 },
    unitSize: { en: "Measurements coming soon — GZM confirms before your date", es: "Medidas próximamente — GZM las confirma antes de tu fecha" },
    setupQuestions: ["surface", "power", "water", "access"],
    media: [],
    keywords: ["water slide", "slide", "double", "dual", "lane", "tropical", "water", "summer", "resbaladilla", "doble", "agua", "inflable"],
    active: true,
    featured: true,
    verification: ["New slide, Dec 2026. $325 is a temporary price per GZM.", "Measurements, clearance, water and power requirements pending from GZM."],
  },

  // ── Tents ────────────────────────────────────────────────
  {
    slug: "tent-20x20-high-peak",
    name: { en: "20×20 Commercial High Peak Tent", es: "Carpa comercial de pico alto 20×20" },
    category: "tents",
    priceCents: 32500,
    unit: ONE_DAY,
    description: {
      en: "The white high-peak tent on its own. Add tables, chairs, lights or a heater separately, or start with the 20×20 Package.",
      es: "La carpa blanca de pico alto sola. Agrega mesas, sillas, luces o calentador por separado, o empieza con el Paquete 20×20.",
    },
    components: { "tent-20x20": 1 },
    unitSize: { en: "20 × 20 ft (as named)", es: "20 × 20 pies (según el nombre)" },
    setupQuestions: ["surface", "utilities", "access"],
    media: [
      PHOTO("/gzm/tent-backyard.jpg", "White high-peak tent set up on a backyard patio", "Carpa blanca de pico alto en el patio de una casa", true, "Sidewalls shown; confirm whether they are available."),
      { kind: "video", src: "/gzm/video/reel-b.mp4", poster: "/gzm/video/reel-b-poster.jpg", captions: { en: "/gzm/video/reel-b.en.vtt", es: "/gzm/video/reel-b.es.vtt" }, alt: { en: "Inside a GZM tent with tables and chairs", es: "Dentro de una carpa de GZM con mesas y sillas" }, verified: true },
    ],
    keywords: ["tent", "canopy", "shade", "carpa", "carpas", "toldo", "20x20"],
    active: true,
    verification: ["Confirm staking vs. weights, surface requirements and whether sidewalls can be rented."],
  },

  // ── Tables & chairs ──────────────────────────────────────
  simple("table-6ft-rect", { en: "6 ft Rectangular Table", es: "Mesa rectangular de 6 pies" }, "tables-chairs", 900, { "table-6ft": 1 }, ["table", "mesa", "mesas", "rectangular", "6ft"]),
  simple("table-8ft-rect", { en: "8 ft Rectangular Table", es: "Mesa rectangular de 8 pies" }, "tables-chairs", 1300, { "table-8ft": 1 }, ["table", "mesa", "mesas", "rectangular", "8ft"], { sourceUrl: "https://gzmpartyrentals.com/product/8-foot-regtangular-table/" }),
  simple("table-60-round", { en: "60 in Round Table", es: "Mesa redonda de 60 pulg." }, "tables-chairs", 1300, { "table-60round": 1 }, ["table", "round", "mesa", "mesas", "redonda"]),
  simple("table-cocktail", { en: "Cocktail Table", es: "Mesa de coctel" }, "tables-chairs", 1450, { "table-cocktail": 1 }, ["cocktail", "highboy", "mesa", "mesas", "coctel"]),
  simple("chair-white-plastic", { en: "White Plastic Chair", es: "Silla blanca de plástico" }, "tables-chairs", 200, { "chair-plastic": 1 }, ["chair", "chairs", "silla", "sillas", "plastic", "plastico", "plástico", "folding"], { seats: 1, featured: true }),
  simple("chair-white-resin", { en: "White Resin Chair", es: "Silla blanca de resina" }, "tables-chairs", 300, { "chair-resin": 1 }, ["chair", "chairs", "silla", "sillas", "resin", "resina"], { seats: 1, sourceUrl: "https://gzmpartyrentals.com/product/white-resin-chair/" }),
  simple(
    "set-rect-8",
    { en: "6 ft Rectangular Table + 8 White Plastic Chairs", es: "Mesa rectangular de 6 pies + 8 sillas blancas de plástico" },
    "tables-chairs",
    2000,
    { "table-6ft": 1, "chair-plastic": 8 },
    ["set", "table", "chairs", "juego", "mesa", "sillas", "mesas"],
    { seats: 8, featured: true, sourceUrl: "https://gzmpartyrentals.com/product/set-rectangle-table-8-white-plastic-chair/", verification: ["6 ft table + 8 white plastic chairs for $20, per GZM (Dec 2026)."] },
  ),
  simple(
    "set-round-8",
    { en: "60 in Round Table + 8 Chairs", es: "Mesa redonda de 60 pulg. + 8 sillas" },
    "tables-chairs",
    2500,
    { "table-60round": 1, "chair-plastic": 8 },
    ["set", "round", "table", "chairs", "juego", "mesa", "redonda", "sillas", "mesas"],
    { seats: 8, sourceUrl: "https://gzmpartyrentals.com/product/60-round-table-8-chair-set/", verification: ["Chair type in this set is not stated. Modeled as white plastic chairs for inventory; confirm."] },
  ),

  // ── Linens ───────────────────────────────────────────────
  simple("linen-cocktail-stretch", { en: "Cocktail Stretch Tablecloth", es: "Mantel elástico para mesa de coctel" }, "linens", 600, { "linen-cocktail": 1 }, ["tablecloth", "linen", "mantel", "manteles", "stretch", "coctel"], { colorPreference: true, verification: ["Colors in stock unknown; collecting a preference only."] }),
  simple("linen-rect", { en: "Rectangular Tablecloth", es: "Mantel rectangular" }, "linens", 700, { "linen-rect": 1 }, ["tablecloth", "linen", "mantel", "manteles", "rectangular"], { colorPreference: true, verification: ["Colors and sizes in stock unknown; collecting a preference only."] }),

  // ── Extras ───────────────────────────────────────────────
  simple("chair-cover-banquet", { en: "Banquet Chair Cover", es: "Funda para silla de banquete" }, "extras", 600, { "cover-banquet": 1 }, ["chair cover", "cover", "funda", "fundas", "silla"], { colorPreference: true, verification: ["An older $3 Chair Cover listing may overlap this one. Confirm both listings, colors and which chairs they fit."] }),
  simple("chair-band-gold", { en: "Gold Sequin Chair Band", es: "Banda dorada de lentejuela para silla" }, "extras", 300, { "band-gold": 1 }, ["sash", "band", "gold", "banda", "dorada", "lentejuela"]),
  simple("cooler", { en: "Cooler", es: "Hielera" }, "extras", 2500, { cooler: 1 }, ["cooler", "ice", "hielera"]),
  simple("generator", { en: "Generator", es: "Generador" }, "extras", 9500, { generator: 1 }, ["generator", "power", "generador", "luz", "electricidad"], { verification: ["Confirm output, fuel and which inflatables it can run."] }),
  simple("umbrella-9ft", { en: "9 ft Umbrella", es: "Sombrilla de 9 pies" }, "extras", 3500, { "umbrella-9ft": 1 }, ["umbrella", "shade", "sombrilla", "sombra"]),

  // ── Heating ──────────────────────────────────────────────
  simple("heater-propane", { en: "Propane Patio Heater", es: "Calentador de patio de propano" }, "heating", 6500, { "heater-propane": 1 }, ["heater", "propane", "calentador", "propano", "calefaccion", "calefacción"], { verification: ["Confirm whether propane is included."] }),
];

// Product shots from GZM's current listings go first on every product.
for (const p of PRODUCTS) {
  p.media.unshift({ kind: "photo", src: `/gzm/products/${p.slug}.jpg`, alt: { en: p.name.en, es: p.name.es }, verified: true, cutout: true, note: "Product image from GZM's current site listing." });
}

// Fill short descriptions for simple items.
for (const p of PRODUCTS) {
  if (!p.description.en) {
    p.description = {
      en: `${p.name.en}, priced ${p.unit.en}. GZM confirms quantities and availability with your quote.`,
      es: `${p.name.es}, precio ${p.unit.es}. GZM confirma cantidades y disponibilidad con tu cotización.`,
    };
  }
}

/** Owner-review-only offers. Hidden from customers by default. */
export const PENDING_OFFERS = [
  { id: "seasonal-fiesta", name: "Seasonal Fiesta", detail: "20×20 with sidewalls, lighting, heater, four tables and 32 chairs.", issue: "Needs current price and terms. Never combine with the standard package." },
  { id: "summer-fiesta", name: "Summer Fiesta — $499", detail: "20×20 canopy, bounce house, six tables and 34 chairs.", issue: "Needs owner approval and valid dates. Never combine with the standard package." },
  { id: "chair-cover-3", name: "Chair Cover — $3 (older listing)", detail: "May overlap the $6 banquet chair cover.", issue: "Confirm both listings, colors, actual stock and which chairs they fit." },
];

export const RESOURCES: Record<ResourceId, L10n> = {
  "tent-20x20": { en: "20×20 high-peak tent", es: "Carpa de pico alto 20×20" },
  "tent-sidewalls": { en: "Tent sidewalls (20×20 set)", es: "Paredes de carpa (juego 20×20)" },
  "string-lights": { en: "String lights (tent set)", es: "Luces colgantes (juego para carpa)" },
  "heater-propane": { en: "Propane patio heater", es: "Calentador de patio de propano" },
  "chair-plastic": { en: "White plastic chairs", es: "Sillas blancas de plástico" },
  "chair-resin": { en: "White resin chairs", es: "Sillas blancas de resina" },
  "table-6ft": { en: "6 ft rectangular tables", es: "Mesas rectangulares de 6 pies" },
  "table-8ft": { en: "8 ft rectangular tables", es: "Mesas rectangulares de 8 pies" },
  "table-60round": { en: "60 in round tables", es: "Mesas redondas de 60 pulg." },
  "table-cocktail": { en: "Cocktail tables", es: "Mesas de coctel" },
  "linen-cocktail": { en: "Cocktail stretch tablecloths", es: "Manteles elásticos de coctel" },
  "linen-rect": { en: "Rectangular tablecloths", es: "Manteles rectangulares" },
  "cover-banquet": { en: "Banquet chair covers", es: "Fundas de silla de banquete" },
  "band-gold": { en: "Gold sequin chair bands", es: "Bandas doradas de lentejuela" },
  cooler: { en: "Coolers", es: "Hieleras" },
  generator: { en: "Generator", es: "Generador" },
  "umbrella-9ft": { en: "9 ft umbrellas", es: "Sombrillas de 9 pies" },
  "bh-circus": { en: "Circus bounce house", es: "Brincolín Circus" },
  "bh-palm": { en: "Palm bounce house", es: "Brincolín Palm" },
  "bh-purple-palace": { en: "Purple Palace bounce house", es: "Brincolín Purple Palace" },
  "bh-lit-castle": { en: "The Lit Castle bounce house", es: "Brincolín The Lit Castle" },
  "combo-mini-dry": { en: "Mini Combo Dry", es: "Mini Combo seco" },
  "ws-dolphin-15": { en: "Dolphin water slide 15 ft", es: "Resbaladilla Dolphin 15 pies" },
  "ws-palm-wave-16": { en: "Palm Wave water slide 16 ft", es: "Resbaladilla Palm Wave 16 pies" },
  "ws-redline-18": { en: "Redline Rapids water slide 18 ft", es: "Resbaladilla Redline Rapids 18 pies" },
  "ws-tropical-double": { en: "Tropical double lane water slide", es: "Resbaladilla tropical de doble carril" },
};

/** Groups for the delivery checklist. */
export const RESOURCE_GROUPS: { id: string; name: L10n; items: ResourceId[] }[] = [
  { id: "tents", name: { en: "Tent & lighting", es: "Carpa e iluminación" }, items: ["tent-20x20", "tent-sidewalls", "string-lights", "heater-propane", "umbrella-9ft"] },
  { id: "tables", name: { en: "Tables", es: "Mesas" }, items: ["table-6ft", "table-8ft", "table-60round", "table-cocktail"] },
  { id: "chairs", name: { en: "Chairs", es: "Sillas" }, items: ["chair-plastic", "chair-resin"] },
  { id: "inflatables", name: { en: "Inflatables", es: "Inflables" }, items: ["bh-circus", "bh-palm", "bh-purple-palace", "bh-lit-castle", "combo-mini-dry", "ws-dolphin-15", "ws-palm-wave-16", "ws-redline-18", "ws-tropical-double"] },
  { id: "soft", name: { en: "Linens & covers", es: "Manteles y fundas" }, items: ["linen-cocktail", "linen-rect", "cover-banquet", "band-gold"] },
  { id: "other", name: { en: "Other", es: "Otros" }, items: ["cooler", "generator"] },
];

/** Alternatives offered when a resource is short. */
export const ALTERNATIVES: Partial<Record<ResourceId, ResourceId[]>> = {
  "chair-plastic": ["chair-resin"],
  "chair-resin": ["chair-plastic"],
  "table-6ft": ["table-8ft", "table-60round"],
  "table-8ft": ["table-6ft", "table-60round"],
  "table-60round": ["table-6ft", "table-8ft"],
  "bh-circus": ["bh-palm", "bh-purple-palace", "bh-lit-castle"],
  "bh-palm": ["bh-circus", "bh-purple-palace", "bh-lit-castle"],
  "bh-purple-palace": ["bh-circus", "bh-palm", "bh-lit-castle"],
  "bh-lit-castle": ["bh-circus", "bh-palm", "bh-purple-palace"],
  "ws-dolphin-15": ["ws-palm-wave-16", "ws-redline-18", "ws-tropical-double"],
  "ws-tropical-double": ["ws-redline-18", "ws-palm-wave-16", "ws-dolphin-15"],
  "ws-palm-wave-16": ["ws-dolphin-15", "ws-redline-18"],
  "ws-redline-18": ["ws-dolphin-15", "ws-palm-wave-16"],
};

/** Illustrative sample stock for the owner demo. null = unknown, shows "Ask GZM". */
export const SAMPLE_STOCK: Record<ResourceId, number | null> = {
  "tent-20x20": 1,
  "tent-sidewalls": 1,
  "string-lights": 1,
  "heater-propane": 3,
  "chair-plastic": 32,
  "chair-resin": 40,
  "table-6ft": 8,
  "table-8ft": 6,
  "table-60round": 6,
  "table-cocktail": 4,
  "linen-cocktail": null,
  "linen-rect": null,
  "cover-banquet": null,
  "band-gold": null,
  cooler: 3,
  generator: 1,
  "umbrella-9ft": null,
  "bh-circus": 1,
  "bh-palm": 1,
  "bh-purple-palace": 1,
  "bh-lit-castle": 1,
  "combo-mini-dry": 1,
  "ws-dolphin-15": 1,
  "ws-palm-wave-16": 1,
  "ws-redline-18": 1,
  "ws-tropical-double": 1,
};

export const productBySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export function categoryName(id: CategoryId, l: Locale) {
  return CATEGORIES.find((c) => c.id === id)?.name[l] ?? id;
}

/** Accent-insensitive search across EN/ES names and keywords. */
export function normalize(s: string) {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

export function matchesQuery(p: Product, q: string) {
  const n = normalize(q);
  if (!n) return true;
  const hay = normalize([p.name.en, p.name.es, p.category, ...p.keywords].join(" "));
  return n.split(/\s+/).every((tok) => hay.includes(tok) || hay.includes(tok.replace(/es$|s$/, "")));
}
