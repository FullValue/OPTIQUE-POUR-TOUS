/* ==========================================================================
   Optique pour tous — Données catalogue, magasins, avis, configurateur
   Remplacez ces données par celles de votre boutique (ou branchez une API).
   ========================================================================== */

var RC = window.RC = window.RC || {};

/* ---------- Couleurs de monture ----------
   type : solid | ecaille | clear | metal
   family : utilisé pour le filtre « Couleurs » */
RC.COLORS = {
  BLK:  { name: "Noir",                 hex: "#1d1d1f", type: "solid",   family: "Noir" },
  EFO:  { name: "Écaille foncée",       hex: "#4a2a17", spot: "#9a6232", type: "ecaille", family: "Écaille" },
  EMI:  { name: "Écaille miel",         hex: "#a8692a", spot: "#e0ad62", type: "ecaille", family: "Écaille" },
  ERO:  { name: "Écaille rose",         hex: "#b7787a", spot: "#efc1b8", type: "ecaille", family: "Écaille" },
  EBE:  { name: "Écaille beige",        hex: "#b8946a", spot: "#e8d2ae", type: "ecaille", family: "Écaille" },
  BPL:  { name: "Bordeaux plein",       hex: "#6d1f2c", type: "solid",   family: "Rouge" },
  MPL:  { name: "Marine plein",         hex: "#1f2d4d", type: "solid",   family: "Bleu" },
  BNU:  { name: "Bleu nuit",            hex: "#16203a", type: "solid",   family: "Bleu" },
  TRC:  { name: "Transparent cristal",  hex: "#dcdcdc", type: "clear",   family: "Transparent" },
  TRR:  { name: "Transparent rose",     hex: "#f0b8c0", type: "clear",   family: "Rose" },
  TRB:  { name: "Transparent bleu",     hex: "#9dbfe6", type: "clear",   family: "Bleu" },
  TRK:  { name: "Transparent kaki",     hex: "#8f9d6c", type: "clear",   family: "Vert" },
  TRG:  { name: "Transparent gris",     hex: "#a7a9ad", type: "clear",   family: "Gris" },
  CHA:  { name: "Champagne",            hex: "#e6d2ac", type: "clear",   family: "Transparent" },
  BCL:  { name: "Brun clair translucide", hex: "#a67a52", type: "clear", family: "Marron" },
  OR:   { name: "Or brillant",          hex: "#c9a55a", type: "metal",   family: "Or" },
  ORR:  { name: "Or rose",              hex: "#cf9a88", type: "metal",   family: "Rose" },
  ARG:  { name: "Argent",               hex: "#b7bbc1", type: "metal",   family: "Argent" },
  GUN:  { name: "Gun mat",              hex: "#55585e", type: "metal",   family: "Gris" },
  BLC:  { name: "Blanc mat",            hex: "#f2f0eb", type: "solid",   family: "Blanc" },
  IVO:  { name: "Ivoire",               hex: "#ece2cb", type: "solid",   family: "Blanc" },
  ROU:  { name: "Rouge",                hex: "#b3262e", type: "solid",   family: "Rouge" },
  VRT:  { name: "Vert sapin",           hex: "#2f5d46", type: "solid",   family: "Vert" },
  TAU:  { name: "Taupe",                hex: "#8b7d72", type: "solid",   family: "Marron" },
  BRN:  { name: "Marron",               hex: "#5b3a24", type: "solid",   family: "Marron" },
  ORA:  { name: "Orange milky",         hex: "#e08a3c", type: "solid",   family: "Orange" },
  JAU:  { name: "Jaune soleil",         hex: "#e7b630", type: "solid",   family: "Jaune" },
  VIO:  { name: "Violet",               hex: "#6b4c8f", type: "solid",   family: "Violet" },
  GRS:  { name: "Gris",                 hex: "#7d8087", type: "solid",   family: "Gris" }
};

/* ---------- Catégories ---------- */
RC.CATEGORIES = {
  optique:  { label: "Optique",            title: "Lunettes de vue",          lead: "Plus de 500 montures. Toutes éligibles à l’offre 2 paires." },
  solaire:  { label: "Solaire",            title: "Lunettes de soleil",       lead: "Protection UV 100 %. Disponibles à votre vue." },
  sport:    { label: "Sport",              title: "Sport & montagne",         lead: "Lunettes de sport et masques, à votre vue." },
  blue:     { label: "Anti-lumière bleue", title: "Anti-lumière bleue",       lead: "Pour vos journées d’écran, avec ou sans correction." },
  enfants:  { label: "Enfants",            title: "Lunettes enfants",         lead: "Légères, souples, pensées pour bouger." }
};

RC.SHAPES = ["Rond", "Aviateur", "Carré", "Ovale", "Papillon", "Rectangle", "Hexagonal", "Masque"];
RC.MATERIALS = ["Acétate", "Acétate & Métal", "Métal", "Plastique injecté"];

/* ---------- Produits ----------
   Le catalogue réel est dans catalog.js (généré depuis Shopify). */
RC.product = id => RC.PRODUCTS.find(p => p.id === id);
RC.img = (path, w) => (/^https?:/.test(path) ? path : RC.IMG_BASE + path) + (w ? (path.includes("?") ? "&" : "?") + "width=" + w : "");
RC.colorOf = (p, code) => p.colors.find(c => c.c === code) || p.colors[0];
RC.swatchImg = code => "https://lpt-prod-others.imgix.net/frame-color/54/" + encodeURIComponent(code) + ".png";
RC.FAMILY_HEX = { "Écaille": "#7a4a26", "Noir": "#1d1d1f", "Transparent": "#e4e4e6", "Or": "#c9a55a", "Bleu": "#2f4f86", "Gris": "#8a8d93",
  "Rose": "#e7a9b4", "Argent": "#c0c4ca", "Rouge": "#9e2531", "Marron": "#6b4428", "Vert": "#4d6b45", "Orange": "#e08a3c", "Jaune": "#e7b630",
  "Blanc": "#f4f2ee", "Violet": "#6b4c8f", "Autre": "#b0b0b5" };
RC.describe = p => p.desc || `${p.name} — monture ${p.shape.toLowerCase()} en ${p.material.toLowerCase()}.`;

/* ---------- Magasins (exemples — à remplacer) ---------- */
RC.STORES = [
  { id: "paris-rivoli",     name: "Paris Rivoli",         address: "88 rue de Rivoli",           zip: "75004", city: "Paris",      country: "FR", lat: 48.8589, lng: 2.3488, phone: "01 00 00 00 01", hours: [10, 20], sunday: false },
  { id: "paris-nation",     name: "Paris Nation",         address: "12 place de la Nation",      zip: "75011", city: "Paris",      country: "FR", lat: 48.8483, lng: 2.3959, phone: "01 00 00 00 02", hours: [10, 19.5], sunday: false },
  { id: "la-defense",       name: "La Défense",           address: "15 parvis de la Défense",    zip: "92800", city: "Puteaux",    country: "FR", lat: 48.8919, lng: 2.2384, phone: "01 00 00 00 03", hours: [10, 20.5], sunday: true },
  { id: "lyon-republique",  name: "Lyon République",      address: "40 rue de la République",    zip: "69002", city: "Lyon",       country: "FR", lat: 45.7620, lng: 4.8357, phone: "04 00 00 00 01", hours: [10, 19.5], sunday: false },
  { id: "marseille-vp",     name: "Marseille Vieux-Port", address: "22 quai des Belges",         zip: "13001", city: "Marseille",  country: "FR", lat: 43.2951, lng: 5.3744, phone: "04 00 00 00 02", hours: [10, 19], sunday: false },
  { id: "bordeaux-ste-cat", name: "Bordeaux Sainte-Catherine", address: "125 rue Sainte-Catherine", zip: "33000", city: "Bordeaux", country: "FR", lat: 44.8378, lng: -0.5737, phone: "05 00 00 00 01", hours: [10, 19.5], sunday: false },
  { id: "lille-centre",     name: "Lille Centre",         address: "31 rue Neuve",               zip: "59000", city: "Lille",      country: "FR", lat: 50.6367, lng: 3.0634, phone: "03 00 00 00 01", hours: [10, 19.5], sunday: false },
  { id: "toulouse-capitole",name: "Toulouse Capitole",    address: "8 rue d’Alsace-Lorraine",    zip: "31000", city: "Toulouse",   country: "FR", lat: 43.6045, lng: 1.4440, phone: "05 00 00 00 02", hours: [10, 19.5], sunday: false },
  { id: "nantes-commerce",  name: "Nantes Commerce",      address: "5 place du Commerce",        zip: "44000", city: "Nantes",     country: "FR", lat: 47.2131, lng: -1.5593, phone: "02 00 00 00 01", hours: [10, 19.5], sunday: false },
  { id: "strasbourg",       name: "Strasbourg Kléber",    address: "18 place Kléber",            zip: "67000", city: "Strasbourg", country: "FR", lat: 48.5834, lng: 7.7458, phone: "03 00 00 00 02", hours: [10, 19], sunday: false },
  { id: "nice-massena",     name: "Nice Masséna",         address: "3 avenue Jean-Médecin",      zip: "06000", city: "Nice",       country: "FR", lat: 43.6990, lng: 7.2690, phone: "04 00 00 00 03", hours: [10, 19.5], sunday: true },
  { id: "bruxelles-neuve",  name: "Bruxelles Rue Neuve",  address: "60 rue Neuve",               zip: "1000",  city: "Bruxelles",  country: "BE", lat: 50.8530, lng: 4.3560, phone: "+32 2 000 00 01", hours: [10, 19], sunday: false },
  { id: "liege",            name: "Liège Saint-Lambert",  address: "7 place Saint-Lambert",      zip: "4000",  city: "Liège",      country: "BE", lat: 50.6452, lng: 5.5734, phone: "+32 4 000 00 01", hours: [10, 18.5], sunday: false }
];

/* ---------- Avis clients (exemples — à remplacer par vos vrais avis) ---------- */
RC.REVIEWS = [
  { name: "Camille P.", city: "Paris",     text: "Deux paires sans rien payer, je n’y croyais pas. Accueil adorable, conseils précis, et mes lunettes étaient prêtes avant la fin de mon café." },
  { name: "Julien R.",  city: "Lyon",      text: "Avec ma correction, je payais une fortune ailleurs. Ici, quatre paires pour le prix d’une. Je ne change plus d’opticien." },
  { name: "Sofia D.",   city: "Bordeaux",  text: "J’ai retrouvé une vue nette en quelques minutes, pour presque rien. L’opticienne a pris le temps de tout m’expliquer." },
  { name: "Patrice G.", city: "Lille",     text: "Énormément de choix, le filtre anti-lumière bleue inclus sans supplément, et les lunettes ajustées sur place. Une très belle découverte." },
  { name: "Nadia L.",   city: "Marseille", text: "Service impeccable une nouvelle fois. Rapide, juste, souriant. Ma nouvelle adresse pour toute la famille." },
  { name: "Marc U.",    city: "Nantes",    text: "Qualité des verres au top, toutes les options incluses et un SAV réactif quand j’ai cassé une branche. Merci à toute l’équipe !" }
];

/* ---------- Verres ---------- */
RC.LENSES = [
  { id: "unifocaux",   name: "Unifocaux",          short: "Vision de loin ou de près", price: 0,  text: "Pour la myopie, l’hypermétropie ou l’astigmatisme. Une solution pour toutes les corrections, même les plus fortes." },
  { id: "progressifs", name: "Progressifs",        short: "Loin, intermédiaire et près", price: 0, text: "Une seule paire pour tout voir nettement, de près comme de loin. Fabriqués en France, prêts en 24 h pour la plupart des corrections." },
  { id: "solaires",    name: "Solaires",           short: "Teintés à votre vue",       price: 0,  text: "Filtrent 100 % des UV. Teinte grise ou brune, compatibles avec toutes les montures." },
  { id: "bleue",       name: "Anti-lumière bleue", short: "Confort sur écran",         price: 0,  text: "Filtrent une partie de la lumière bleue des écrans pour des journées plus confortables." },
  { id: "myopie",      name: "Myopie enfant",      short: "Freinage de la myopie",     price: 0,  text: "Des verres conçus pour ralentir l’évolution de la myopie chez l’enfant et l’adolescent." }
];

RC.TREATMENTS = ["Anti-rayures", "Anti-reflets", "Anti-salissures", "Anti-lumière bleue", "Photochromique", "Solaire à votre vue"];

/* ==========================================================================
   Configurateur de verres (devis §4 & §5) — prix TTC en € ajoutés à la monture.
   Règles tarifaires à valider par le client.
   ========================================================================== */
RC.CONFIG = {
  correction: [
    { id: "unifocal",    name: "Unifocaux",       desc: "Vision de loin ou de près (myopie, hypermétropie, astigmatisme).", price: 0 },
    { id: "progressif",  name: "Progressifs",     desc: "Loin, intermédiaire et près dans une seule paire.",                price: 79 },
    { id: "lecture",     name: "Lecture",         desc: "Uniquement pour voir de près.",                                     price: 0 },
    { id: "neutre",      name: "Sans correction", desc: "Verres neutres, pour le style ou la protection.",                   price: 0 }
  ],
  usage: [
    { id: "clair",  name: "Verres clairs",   desc: "Pour tous les jours.",                         price: 0 },
    { id: "photo",  name: "Photochromiques", desc: "Clairs à l’intérieur, teintés au soleil.",     price: 39 },
    { id: "soleil", name: "Solaires",        desc: "Teintés à votre vue, protection UV 100 %.",    price: 15 }
  ],
  index: [
    { id: "1.5",  name: "Standard 1.5",   desc: "Correction légère (jusqu’à ±2).",   price: 0,  thick: 1 },
    { id: "1.6",  name: "Aminci 1.6",     desc: "Correction moyenne (±2 à ±4).",     price: 20, thick: 0.8 },
    { id: "1.67", name: "Extra-fin 1.67", desc: "Correction forte (±4 à ±6).",       price: 40, thick: 0.65 },
    { id: "1.74", name: "Ultra-fin 1.74", desc: "Très forte correction (au-delà de ±6).", price: 70, thick: 0.5 }
  ],
  treatments: [
    { id: "ar",      name: "Anti-reflets premium",   desc: "Moins de reflets, vision plus nette la nuit.", price: 0, included: true },
    { id: "scratch", name: "Anti-rayures",           desc: "Durcissement de surface.",                     price: 0, included: true },
    { id: "clean",   name: "Anti-salissures",        desc: "Hydrophobe et oléophobe, se nettoie d’un geste.", price: 0, included: true },
    { id: "blue",    name: "Filtre lumière bleue",   desc: "Confort visuel sur écran.",                    price: 20 },
    { id: "uv",      name: "Protection UV 400",      desc: "Filtre 100 % des UV, même en verres clairs.",  price: 10 }
  ],
  tints: [
    { id: "gris",   name: "Gris",   hex: "#3d3f44" },
    { id: "brun",   name: "Brun",   hex: "#5a3a22" },
    { id: "vert",   name: "Vert G15", hex: "#3c4a35" },
    { id: "bleu",   name: "Bleu",   hex: "#2b3f66" },
    { id: "rose",   name: "Rose",   hex: "#c97f8c" },
    { id: "jaune",  name: "Jaune",  hex: "#d9a826" }
  ],
  tintStyles: [
    { id: "uni",      name: "Uni",       desc: "Teinte homogène.",           price: 0 },
    { id: "degrade",  name: "Dégradé",   desc: "Foncé en haut, clair en bas.", price: 10 },
    { id: "polar",    name: "Polarisant", desc: "Supprime l’éblouissement.", price: 35 },
    { id: "miroir",   name: "Miroir",    desc: "Effet miroité, style affirmé.", price: 25 }
  ],
  shipping: [
    { id: "retrait",  name: "Retrait en magasin", desc: "Gratuit · ajustement offert sur place", price: 0 },
    { id: "domicile", name: "Livraison à domicile", desc: "Colissimo suivi · 3 à 5 jours ouvrés après fabrication", price: 0 },
    { id: "express",  name: "Livraison express", desc: "Chronopost · 24 h après fabrication", price: 9.9 }
  ]
};

/* Calcule le prix d'une configuration. */
RC.configPrice = (product, cfg) => {
  if (!product) return 0;
  const C = RC.CONFIG;
  const find = (list, id) => (list.find(x => x.id === id) || { price: 0 }).price;
  let total = product.price;
  if (!cfg) return total;
  total += find(C.correction, cfg.correction);
  if (cfg.correction !== "neutre") total += find(C.index, cfg.index);
  total += find(C.usage, cfg.usage);
  if (cfg.usage === "soleil") total += find(C.tintStyles, cfg.tintStyle);
  (cfg.treatments || []).forEach(t => total += find(C.treatments, t));
  return total;
};
