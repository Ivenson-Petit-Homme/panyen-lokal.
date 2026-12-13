import { Product, DepartmentOrchard, ProductCategory } from '../types';
import ricinFlaconImg from '../assets/images/huile_ricin_flacon_1786847591002.jpg';
import grandTamarFrontImg from '../assets/images/grand_tamar_face_exact_1789970399816.jpg';
import grandTamarBackImg from '../assets/images/grand_tamar_back_exact_1789970411487.jpg';
import cassaveNordBoxImg from '../assets/images/cassave_nord_box_1786934328091.jpg';
import chocolatChaudPanyenImg from '../assets/images/chocolat_chaud_doypack_panyen_1789937953070.jpg';
const vinDeMielImg = '/assets/aistudio/Vin_de_Miel_Panyen_Lokal_sa_092032_861f063b.jpg';
import mambaImg from '../assets/images/mamba_panyen_lokal_1787235664496.jpg';
import panyenLokalLogoClean from '../assets/images/LOGO_PANYEN.png';
import panyenLokalOfficialLogo from '../assets/images/LOGO_PANYEN.png';
import recolteRicinImg from '../assets/images/recolte_ricin_moringa_1786859405918.jpg';
import laboratoireImg from '../assets/images/laboratoire_analyse_hplc_1786859417514.jpg';
import champImg from '../assets/images/champ_panyen_lokal_1786858968582.jpg';
import marchandesImg from '../assets/images/marchandes_panyen_1786859017441.jpg';
import marcheFruitsImg from '../assets/images/marche_fruits_terroir_1786859032135.jpg';
import usineExtImg from '../assets/images/usine_exterieur_ekam_1786859382526.jpg';

export {
  ricinFlaconImg,
  grandTamarFrontImg,
  grandTamarBackImg,
  cassaveNordBoxImg,
  chocolatChaudPanyenImg,
  vinDeMielImg,
  mambaImg,
  recolteRicinImg,
  laboratoireImg,
  champImg,
  marchandesImg,
  marcheFruitsImg,
  usineExtImg,
  panyenLokalLogoClean,
  panyenLokalOfficialLogo
};

export const PRODUCTS_DATA: Product[] = [
  {
    id: "huile-de-ricin",
    title: "Huile de Ricin Pure d'Haïti",
    slug: "huile-de-ricin",
    isFeatured: true,
    category: "Huiles & Soins Naturels",
    badge: "PRODUIT PHARE N°1",
    shortDescription: "Huile de ricin 100% pure extraite à Morne-à-Casse (machine 100 gallons/jour) sans solvants pour soins cosmétiques et export B2B.",
    description: "Notre huile de ricin d'exception est cultivée sur notre plantation de 100 hectares et extraite à notre usine de Morne-à-Casse (Fort-Liberté, Nord-Est) grâce à notre ligne mécanique d'une capacité de 100 gallons d'huile par jour, sans solvants chimiques ni hexane. Exceptionnellement concentrée en acide ricinoléique (>88%), elle stimule la pousse capillaire, régénère l'épiderme et répond aux normes internationales.",
    formats: ["2oz (60ml)", "4oz (120ml)", "Galon 128oz (3.78L)"],
    formatsDetail: ["2oz (60ml)", "4oz (120ml)"],
    formatsExport: ["Galon 128oz (3.78L)"],
    image: ricinFlaconImg,
    gallery: [
      ricinFlaconImg,
      recolteRicinImg,
      laboratoireImg,
      champImg
    ],
    inStock: true,
    origin: "Haïti (Plantation 100 ha & Usine : Morne-à-Casse, Fort-Liberté · Bureau : Caracol)",
    terroirLocation: "Plantation 100 Ha & Usine de Morne-à-Casse (Nord-Est)",
    highlights: [
      "Capacité industrielle dédiée : machine d'extraction de 100 gallons d'huile de ricin par jour",
      "100% Pure & Naturelle sans solvants ni dérivés pétrochimiques",
      "Disponibilité immédiate : Bouteille 2oz (250 Gdes), Bouteille 4oz (500 Gdes), Galon 128oz ($70 US)",
      "Teneur en Acide Ricinoléique certifiée en laboratoire > 88.4%"
    ],
    ingredients: [
      "100% Huile de graines pures de Ricinus Communis (Ricin d'Haïti)",
      "Zéro additif, sans conservateur, non coupée"
    ],
    usageInstructions: [
      "Soin capillaire : Appliquer raie par raie sur le cuir chevelu en massage circulaire pendant 10 minutes. Laisser poser en bain d'huile 30 à 60 minutes ou toute la nuit.",
      "Soin des cils et sourcils : Appliquer délicatement au coucher à l'aide d'une brosse propre.",
      "Soin cutané & ongles : Masser les zones très sèches, crevasses, vergetures ou ongles cassants.",
      "Achat direct : Disponible en retrait physique à nos adresses à Caracol (Haïti) et à Lauderhill, Florida (USA)."
    ],
    technicalSpecs: {
      "Acide Ricinoléique": "88.4% - 90.2%",
      "Indice d'acide": "< 1.8 mg KOH/g",
      "Indice de saponification": "176 - 186",
      "Indice d'iode": "82 - 88",
      "Densité (20°C)": "0.958 - 0.968 g/cm³",
      "Procédé d'Extraction": "Mécanique semi-industriel sans hexane",
      "Origine": "Nord-Est, Haïti (Village EKAM, Caracol)"
    },
    formatPricing: {
      "2oz": { format: "Bouteille 2oz (60ml)", priceUSD: 1.90, priceHTG: 250, unit: "Bouteille 2oz (250 Gdes)", type: "retail" },
      "2oz (60ml)": { format: "Bouteille 2oz (60ml)", priceUSD: 1.90, priceHTG: 250, unit: "Bouteille 2oz (250 Gdes)", type: "retail" },
      "4oz": { format: "Bouteille 4oz (120ml)", priceUSD: 3.80, priceHTG: 500, unit: "Bouteille 4oz (500 Gdes)", type: "retail" },
      "4oz (120ml)": { format: "Bouteille 4oz (120ml)", priceUSD: 3.80, priceHTG: 500, unit: "Bouteille 4oz (500 Gdes)", type: "retail" },
      "Galon 128oz": { format: "Galon 128oz (3.78L)", priceUSD: 70.00, priceHTG: 9240, unit: "Galon 128oz ($70 US)", type: "export", moq: 1, weightKg: 3.6 },
      "Galon 128oz (3.78L)": { format: "Galon 128oz (3.78L)", priceUSD: 70.00, priceHTG: 9240, unit: "Galon 128oz ($70 US)", type: "export", moq: 1, weightKg: 3.6 },
      "1 Gallon": { format: "Galon 128oz (3.78L)", priceUSD: 70.00, priceHTG: 9240, unit: "Galon 128oz ($70 US)", type: "export", moq: 1, weightKg: 3.6 },
      "1 Gallon (3.78L)": { format: "Galon 128oz (3.78L)", priceUSD: 70.00, priceHTG: 9240, unit: "Galon 128oz ($70 US)", type: "export", moq: 1, weightKg: 3.6 }
    },
    certifications: ["Certificat de Pureté Laboratoire", "Non-OGM", "Commerce Équitable d'Haïti", "Fiche de Données de Sécurité (FDS/MSDS)"]
  },
  {
    id: "cognac-grand-tamar",
    title: "Grand Tamar Cognac de Prestige",
    slug: "cognac-grand-tamar",
    slogan: "Cognac d'exception fait avec fruit de tamarinier (43% Alc./Vol.)",
    isFeatured: true,
    category: "Boissons & Liqueurs",
    badge: "PRESTIGE COGNAC 43%",
    shortDescription: "Cognac d'exception 750ml, vieilli en fûts de chêne avec fruits de tamarinier sélectionnés à Caracol, Haïti.",
    description: "GRAND TAMAR est un cognac d'exception, issu d'un savoir-faire traditionnel et d'un vieillissement soigneux en fûts de chêne. Ses arômes riches et harmonieux révèlent des notes subtiles de fruits secs, de vanille et d'épices, offrant une expérience gustative profonde et raffinée. Un cognac noble, élaboré avec les fruits de tamarinier pour les connaisseurs les plus exigeants.",
    formats: ["750ml (43% Alc./Vol.)"],
    image: grandTamarFrontImg,
    gallery: [
      grandTamarFrontImg,
      grandTamarBackImg
    ],
    inStock: true,
    origin: "Caracol, Cap-Haïtien, Nord-Est, Haïti",
    terroirLocation: "Vergers de Tamariniers de Caracol & Grand Bassin",
    highlights: [
      "Élaboré avec fruits de tamarinier sélectionnés (43% Alc./Vol.)",
      "Vieillissement soigné en fûts de chêne avec notes subtiles de vanille et fruits secs",
      "Bouteille de prestige 750ml avec armoiries dorées et étui d'apparat",
      "Fabrication officielle Panyen Lokal à Caracol, Haïti"
    ],
    ingredients: [
      "Distillat noble vieilli en fûts de chêne",
      "Pulpe et extrait naturel de fruits de tamarinier (Grand Bassin / Caracol)",
      "Notes subtiles d'épices douces du terroir d'Haïti"
    ],
    usageInstructions: [
      "Dégustation pure : Servir dans un verre ballon à température ambiante (18-20°C).",
      "En digestif de prestige : Savourer lentement pour apprécier la persistance aromatique.",
      "Cadeau d'affaires & Export B2B : Idéal pour les réceptions de prestige et la diaspora."
    ],
    technicalSpecs: {
      "Degré d'alcool": "43% ALC./VOL.",
      "Volume": "750 ml",
      "Bouteille": "Verre lourd de prestige avec bouchon gravé",
      "Vieillissement": "Fûts de chêne sélectionnés",
      "Adresse Producteur": "B6 39H Caracol, Cap-Haïtien, Haïti"
    },
    formatPricing: {
      "750ml": { format: "Bouteille Prestige 750ml", priceUSD: 35.00, priceHTG: 4620, unit: "Bouteille 750ml (43% Alc)", type: "retail" },
      "750ml (43% Alc./Vol.)": { format: "Bouteille Prestige 750ml", priceUSD: 35.00, priceHTG: 4620, unit: "Bouteille 750ml (43% Alc)", type: "retail" },
      "Caisse Export (6 Bouteilles 750ml)": { format: "Caisse Export (6 Bouteilles)", priceUSD: 190.00, priceHTG: 25080, unit: "Caisse renforcée 6 unités", type: "export" }
    },
    certifications: ["Cognac de Prestige Produit d'Haïti", "43% ALC./VOL. Certifié", "Origine Caracol / Cap-Haïtien"]
  },
  {
    id: "tiz-vin-de-miel",
    title: "La Cerisière — Vin de Miel",
    slug: "tiz-vin-de-miel",
    slogan: "Une production de Panyen Lokal · Macération de cerise, griottes & siwo myèl",
    isFeatured: true,
    category: "Boissons & Liqueurs",
    badge: "CRÉATION NATURELLE",
    shortDescription: "La Cerisière Vin de Miel : macération de cerise, griottes et notre propre siwo myèl pur (élevage d'abeilles) au nez de fruit de bigarade.",
    description: "La Cerisière — Vin de Miel (Tiz Vin de Miel) est une macération de cerise et de notre propre miel pur (siwo myèl) issu de notre élevage d'abeilles, accompagnée de griottes. Un nez de fruit de bigarade aromatiquement très poivré, porté par une belle complexité aux tanins soyeux, qui donne au final un potentiel et magnifiquement une bouche acidulée, charnue et désaltérante.",
    formats: ["750ml"],
    image: vinDeMielImg,
    gallery: [vinDeMielImg],
    inStock: true,
    origin: "B6 39H Caracol, Cap-Haïtien & Morne-à-Casse (Fort-Liberté), Haïti",
    terroirLocation: "Ruchers & Élevage Apicole Panyen Lokal (Siwo Myèl)",
    highlights: [
      "Élaboré à partir de notre propre élevage d'abeilles et récolte de siwo myèl pur",
      "Macération de cerise et du miel avec des griottes, nez de fruit de bigarade poivré",
      "Belle complexité de tanins soyeux et bouche acidulée, charnue et désaltérante",
      "Production officielle Panyen Lokal (B6 39H Caracol, Cap-Haïtien, Haïti)"
    ],
    ingredients: [
      "Siwo myèl pur (miel brut issu de notre propre élevage d'abeilles)",
      "Macération de cerises et griottes du terroir",
      "Fruit de bigarade (orange amère aromatique)",
      "Eau de source purifiée & fermentation maîtrisée"
    ],
    usageInstructions: [
      "Apéritif : Servir très frais entre 6°C et 8°C.",
      "Accords mets & vins : Idéal avec du fromage frais, des toasts de cassave ou des fruits exotiques."
    ],
    technicalSpecs: {
      "Degré d'alcool": "12.5% Vol.",
      "Volume": "750 ml",
      "Sucres résiduels": "Moelleux équilibré",
      "Fermentation": "Cuves thermo-régulées"
    },
    formatPricing: {
      "750ml": { format: "Bouteille 750ml", priceUSD: 10.00, priceHTG: 1320, unit: "Bouteille 750ml", type: "retail" },
      "Bouteille 750ml": { format: "Bouteille 750ml", priceUSD: 10.00, priceHTG: 1320, unit: "Bouteille 750ml", type: "retail" },
      "Caisse Export (6 Bouteilles 750ml)": { format: "Caisse Export (6 Bouteilles)", priceUSD: 55.00, priceHTG: 7260, unit: "Caisse renforcée 6 unités", type: "export" }
    },
    certifications: ["Apiculture Durable", "Sans sulfites excessifs", "Terroir Haïtien Certifié"]
  },
  {
    id: "chocolat-artisanal",
    title: "Chocolat Artisanal en Tablette d'Haïti",
    slug: "chocolat-artisanal",
    slogan: "100% Naturel • Tablette Traditionnelle de Pur Cacao d'Haïti (150 HTG)",
    isFeatured: true,
    category: "Épicerie & Alimentaire",
    badge: "TABLETTE 100% CACAO",
    shortDescription: "Chocolat traditionnel d'Haïti en forme de tablette artisanale (Tablèt Chokola Peyi), 100% pur cacao naturel (150 HTG).",
    description: "Le Chocolat Artisanal en Tablette Panyen Lokal est confectionné selon la pure tradition séculaire du terroir haïtien. Présenté sous forme de tablette artisanale (Tablèt Chokola Peyi), il est élaboré à partir de fèves de cacao sélectionnées, torréfiées au feu de bois et moulues sans conservateur ni additif artificiel. Il offre une saveur corsée incomparable et le goût authentique du chocolat chaud traditionnel des mornes.",
    formats: ["Tablette (Cacao Pur)", "Paquet 3 Tablettes"],
    formatsDetail: ["Tablette (Cacao Pur)", "Paquet 3 Tablettes"],
    formatsExport: ["Carton Export (24 Tablettes)"],
    image: chocolatChaudPanyenImg,
    gallery: [
      chocolatChaudPanyenImg
    ],
    inStock: true,
    origin: "Nord & Grand'Anse, Haïti (Conditionné à Caracol)",
    terroirLocation: "Cacaoyères d'Ombrage du Grand Nord & Village EKAM",
    highlights: [
      "100% Naturel • Fabriqué en Haïti en forme de tablette traditionnelle",
      "Prix accessible terroir : 150 HTG la tablette de pur chocolat",
      "Fèves de cacao haïtiennes pures sans lécithine ni arômes artificiels",
      "Idéal pour préparer le véritable chocolat chaud créole traditionnel"
    ],
    ingredients: [
      "100% Pâte et pur beurre de fèves de cacao d'Haïti",
      "Épices douces traditionnelles (cannelle des mornes, muscade)",
      "Essence naturelle d'anis étoilé et touche de vanille des îles"
    ],
    usageInstructions: [
      "Chocolat chaud traditionnel : Râper ou émietter une demi-tablette dans 250ml d'eau ou de lait chaud avec une pincée de sel.",
      "Laisser frémir 3 à 5 minutes à feu doux en remuant jusqu'à consistance onctueuse et mousseuse.",
      "Servir bien chaud accompagné de cassaves traditionnelles ou de toasts au beurre d'arachide."
    ],
    technicalSpecs: {
      "Format": "Tablette artisanale traditionnelle (Tablèt Chokola)",
      "Poids Net": "Tablette individuelle pur cacao",
      "Origine": "100% Haïti (Caracol, Nord-Est)",
      "Conservation": "24 mois au sec et à l'abri de la chaleur"
    },
    formatPricing: {
      "Tablette": { format: "Tablette Traditionnelle (Pur Cacao)", priceUSD: 1.15, priceHTG: 150, unit: "Tablette artisanale pur cacao", type: "retail" },
      "Tablette (Cacao Pur)": { format: "Tablette Traditionnelle (Pur Cacao)", priceUSD: 1.15, priceHTG: 150, unit: "Tablette artisanale pur cacao", type: "retail" },
      "Paquet 3 Tablettes": { format: "Paquet Découverte (3 Tablettes)", priceUSD: 3.40, priceHTG: 450, unit: "Paquet 3 tablettes", type: "retail" },
      "Pack 3 Tablettes": { format: "Paquet Découverte (3 Tablettes)", priceUSD: 3.40, priceHTG: 450, unit: "Paquet 3 tablettes", type: "retail" },
      "Carton Export (24 Tablettes)": { format: "Carton Export (24 Tablettes)", priceUSD: 25.00, priceHTG: 3300, unit: "Carton renforcé 24 tablettes", type: "export", moq: 1, weightKg: 3.2 }
    },
    certifications: ["100% Naturel • Fabriqué en Haïti", "Cacao Agroforestier Équitable", "Qualité Agroalimentaire Certifiée"]
  }
];

const PRODUCT_EN_TRANSLATIONS: Record<string, Partial<Product>> = {
  "huile-de-ricin": {
    title: "Pure Haitian Castor Oil (Lwil Maskriti)",
    slogan: "Haitian Black Gold — 100% Guaranteed Purity",
    badge: "FLAGSHIP PRODUCT #1",
    shortDescription: "100% pure castor oil cold-pressed in Morne-à-Casse (100 gallons/day line) with zero solvents for cosmetic care and B2B export.",
    description: "Our exceptional castor oil is grown on our 100-hectare plantation and pressed at our industrial plant in Morne-à-Casse (Fort-Liberté, North-East) on a mechanical extraction line producing 100 gallons per day without chemical solvents or hexane. Exceptionally rich in ricinoleic acid (>88%), it deeply stimulates hair growth, restores skin barrier moisture, and meets strict international standards.",
    origin: "Haiti (100 ha Plantation & Plant: Morne-à-Casse, Fort-Liberté · Office: Caracol)",
    terroirLocation: "100-Hectare Plantation & Morne-à-Casse Plant (North-East)",
    highlights: [
      "Dedicated industrial capacity: 100 gallons per day castor oil extraction line",
      "100% Pure & Natural with zero petrochemical solvents or hexane",
      "Ready stock: 2oz Bottle (250 HTG), 4oz Bottle (500 HTG), 128oz Gallon ($70 USD)",
      "Lab-certified Ricinoleic Acid content > 88.4%"
    ],
    ingredients: [
      "100% Pure Haitian Ricinus Communis Seed Oil (Haitian Black Castor Oil)",
      "Zero additives, preservative-free, unrefined & undiluted"
    ],
    usageInstructions: [
      "Hair Care: Apply section by section onto scalp and massage in circular motions for 10 minutes. Leave on as an oil treatment for 30–60 minutes or overnight.",
      "Lashes & Eyebrows: Apply sparingly at bedtime using a clean applicator brush.",
      "Skin & Nails: Massage onto dry areas, stretch marks, cracked heels, or brittle nails.",
      "Direct Pickup: Available at our locations in Caracol (Haiti) and Lauderhill, Florida (USA)."
    ],
    technicalSpecs: {
      "Ricinoleic Acid": "88.4% - 90.2%",
      "Acid Value": "< 1.8 mg KOH/g",
      "Saponification Value": "176 - 186",
      "Iodine Value": "82 - 88",
      "Density (20°C)": "0.958 - 0.968 g/cm³",
      "Extraction Process": "Semi-industrial mechanical pressing, hexane-free",
      "Origin": "North-East, Haiti (EKAM Village, Caracol)"
    },
    certifications: [
      "Laboratory Purity Certificate",
      "Non-GMO",
      "Haiti Fair Trade",
      "Safety Data Sheet (SDS/MSDS)"
    ]
  },
  "cognac-grand-tamar": {
    title: "Grand Tamar Prestige Cognac",
    slogan: "Exceptional cognac crafted with tamarind fruit (43% Alc./Vol.)",
    badge: "PRESTIGE COGNAC 43%",
    shortDescription: "750ml prestige cognac aged in oak casks with selected tamarind fruit from Caracol, Haiti.",
    description: "GRAND TAMAR is an exceptional cognac born of traditional distillation craftsmanship and patient oak-cask aging. Its rich, harmonious bouquet reveals nuanced notes of dried fruit, vanilla, and warm spices, delivering a deep, refined tasting experience crafted for discerning connoisseurs.",
    origin: "Caracol, Cap-Haitien, North-East, Haiti",
    terroirLocation: "Tamarind Orchards of Caracol & Grand Bassin",
    highlights: [
      "Crafted with hand-selected tamarind fruit (43% Alc./Vol.)",
      "Aged in oak casks with rich notes of vanilla and dried fruits",
      "750ml prestige glass bottle with gold crest and presentation box",
      "Official Panyen Lokal production in Caracol, Haiti"
    ],
    ingredients: [
      "Noble distillate aged in oak casks",
      "Natural pulp and extract of Haitian tamarind fruit (Grand Bassin / Caracol)",
      "Subtle notes of native Haitian sweet spices"
    ],
    usageInstructions: [
      "Neat Tasting: Serve in a snifter glass at room temperature (18–20°C).",
      "Prestige Digestif: Sip slowly to savor the lingering oak and tamarind finish.",
      "Corporate Gift & B2B Export: Ideal for executive celebrations and diaspora hospitality."
    ],
    technicalSpecs: {
      "Alcohol Content": "43% ALC./VOL.",
      "Volume": "750 ml",
      "Bottle": "Heavy prestige glass with engraved stopper",
      "Aging": "Selected oak casks",
      "Producer Address": "B6 39H Caracol, Cap-Haitien, Haiti"
    },
    certifications: [
      "Prestige Cognac — Product of Haiti",
      "43% ALC./VOL. Certified",
      "Caracol / Cap-Haitien Origin"
    ]
  },
  "tiz-vin-de-miel": {
    title: "La Cerisière — Honey Wine (Vin de Miel)",
    slogan: "Produced by Panyen Lokal · Maceration of cherry, morello cherries & pure honey (siwo myèl)",
    badge: "NATURAL CREATION",
    shortDescription: "La Cerisière Honey Wine: maceration of cherries, morello cherries, and our own pure hive honey (siwo myèl) with bitter orange aromatics.",
    description: "La Cerisière — Honey Wine (Tiz Vin de Miel) is an artisanal maceration of cherries, morello cherries, and our own pure raw honey (siwo myèl) harvested from our beekeeping hives. It opens with an aromatic, peppery bitter-orange (bigarade) bouquet, supported by silky tannins and a crisp, full-bodied, refreshing finish.",
    origin: "B6 39H Caracol, Cap-Haitien & Morne-à-Casse (Fort-Liberté), Haiti",
    terroirLocation: "Panyen Lokal Apiaries & Bee Farming (Siwo Myèl)",
    highlights: [
      "Crafted using pure raw honey (siwo myèl) from our own beekeeping hives",
      "Cherry and morello cherry maceration with peppery bitter-orange aromatics",
      "Silky tannins with a crisp, juicy, and refreshing palate",
      "Official Panyen Lokal production (B6 39H Caracol, Cap-Haitien, Haiti)"
    ],
    ingredients: [
      "Pure raw honey (siwo myèl harvested from our own apiaries)",
      "Local Haitian cherry and morello cherry maceration",
      "Aromatic bitter orange (bigarade)",
      "Purified spring water & controlled fermentation"
    ],
    usageInstructions: [
      "Aperitif: Serve well chilled between 6°C and 8°C.",
      "Food Pairing: Pairs wonderfully with fresh cheese, cassava flatbread, or tropical fruit."
    ],
    technicalSpecs: {
      "Alcohol Content": "12.5% Vol.",
      "Volume": "750 ml",
      "Residual Sugar": "Balanced semi-sweet",
      "Fermentation": "Temperature-controlled stainless vats"
    },
    certifications: [
      "Sustainable Beekeeping",
      "Low Sulfites",
      "Certified Haitian Terroir"
    ]
  },
  "chocolat-artisanal": {
    title: "Haitian Artisanal Cocoa Chocolate Bar",
    slogan: "100% Natural • Traditional Pure Haitian Cocoa Bar (150 HTG)",
    badge: "100% COCOA BAR",
    shortDescription: "Traditional Haitian artisanal pure cocoa bar (Tablèt Chokola Peyi), 100% natural roasted cocoa (150 HTG).",
    description: "Panyen Lokal's Artisanal Chocolate Bar is crafted according to centuries-old Haitian culinary tradition. Shaped as a traditional pure cocoa tablet (Tablèt Chokola Peyi), it is made from carefully selected Haitian cocoa beans, roasted over wood fire and stone-ground without preservatives or artificial additives—delivering the bold, authentic flavor of mountain Creole hot chocolate.",
    origin: "North & Grand'Anse, Haiti (Packaged in Caracol)",
    terroirLocation: "Shade-Grown Cacao Orchards of Northern Haiti & EKAM Village",
    highlights: [
      "100% Natural • Made in Haiti as a traditional artisan cocoa bar",
      "Accessible local price: 150 HTG per pure chocolate bar",
      "Pure Haitian cocoa beans with zero soy lecithin or artificial flavors",
      "Ideal for preparing authentic traditional Haitian hot chocolate"
    ],
    ingredients: [
      "100% Pure Haitian cocoa liquor & natural cocoa butter",
      "Traditional warm mountain spices (cinnamon, nutmeg)",
      "Natural star anise essence and a hint of island vanilla"
    ],
    usageInstructions: [
      "Traditional Hot Chocolate: Grate or crumble half a bar into 250ml of hot water or milk with a pinch of salt.",
      "Simmer gently for 3 to 5 minutes while stirring until smooth and frothy.",
      "Serve piping hot alongside toasted cassava flatbread or mamba peanut butter toast."
    ],
    technicalSpecs: {
      "Format": "Traditional artisanal chocolate tablet (Tablèt Chokola)",
      "Net Weight": "Individual pure cocoa bar",
      "Origin": "100% Haiti (Caracol, North-East)",
      "Shelf Life": "24 months in a cool, dry place"
    },
    certifications: [
      "100% Natural • Made in Haiti",
      "Fair Trade Agroforestry Cocoa",
      "Certified Food-Grade Quality"
    ]
  }
};

export function getCategoryLabel(category: ProductCategory | string, isEn: boolean): string {
  if (!isEn) return category;
  switch (category) {
    case 'Huiles & Soins Naturels':
      return 'Oils & Natural Care';
    case 'Boissons & Liqueurs':
      return 'Spirits & Beverages';
    case 'Épicerie & Alimentaire':
      return 'Fine Grocery & Foods';
    default:
      return category;
  }
}

export function getFormatLabel(format: string, isEn: boolean): string {
  if (!isEn || !format) return format;
  const map: Record<string, string> = {
    '2oz (60ml)': '2oz (60ml)',
    '4oz (120ml)': '4oz (120ml)',
    'Galon 128oz (3.78L)': '1 Gallon 128oz (3.78L)',
    'Galon 128oz': '1 Gallon 128oz',
    'Baril Export 54 Gallons': '54-Gallon Export Drum',
    '750ml (43% Alc./Vol.)': '750ml (43% Alc./Vol.)',
    'Bouteille 750ml': '750ml Bottle',
    '750ml': '750ml',
    'Caisse Export (6 Bouteilles 750ml)': 'Export Case (6 x 750ml Bottles)',
    'Tablette (Cacao Pur)': 'Bar (Pure Cocoa)',
    'Tablette Traditionnelle (Cacao Pur)': 'Traditional Bar (Pure Cocoa)',
    'Paquet 3 Tablettes': '3-Bar Pack',
    'Pack 3 Tablettes': '3-Bar Pack',
    'Carton Export (24 Tablettes)': 'Export Carton (24 Bars)',
    'Standard': 'Standard'
  };
  return map[format] || format
    .replace(/Galon/gi, 'Gallon')
    .replace(/Bouteilles/gi, 'Bottles')
    .replace(/Bouteille/gi, 'Bottle')
    .replace(/Caisse Export/gi, 'Export Case')
    .replace(/Baril Export/gi, 'Export Drum')
    .replace(/Paquet/gi, 'Pack')
    .replace(/Tablettes/gi, 'Bars')
    .replace(/Tablette/gi, 'Bar')
    .replace(/Cacao Pur/gi, 'Pure Cocoa');
}

export function getLocalizedProduct(product: Product, isEn: boolean): Product {
  // Always ensure canonical Vite-imported images are preserved if DB returned raw /src paths
  const canonical = PRODUCTS_DATA.find((p) => p.id === product.id);
  const safeImage =
    product.image && product.image.startsWith('/src/') && canonical
      ? canonical.image
      : product.image || canonical?.image || '';
  const safeGallery =
    product.gallery && product.gallery.some((g) => g.startsWith('/src/')) && canonical?.gallery
      ? canonical.gallery
      : product.gallery || canonical?.gallery;

  if (!isEn) {
    return {
      ...product,
      image: safeImage,
      gallery: safeGallery
    };
  }

  const enData = PRODUCT_EN_TRANSLATIONS[product.id];
  if (!enData) {
    return {
      ...product,
      image: safeImage,
      gallery: safeGallery
    };
  }

  return {
    ...product,
    ...enData,
    image: safeImage,
    gallery: safeGallery
  };
}

export const HAITI_DEPARTMENTS_ORCHARDS: DepartmentOrchard[] = [
  {
    id: "nord-est",
    name: "Nord-Est (Morne-à-Casse, Fort-Liberté)",
    capital: "Plantation & Usine : Morne-à-Casse · Bureau : Caracol",
    hectares: 100,
    producersCount: 150,
    keyCrops: [
      "Ricin / Maskriti (Plantation phare)",
      "Tamarin",
      "Maïs",
      "Pois Noir",
      "Gombo (Combo)",
      "Cacao",
      "Café"
    ],
    altitude: "10m - 350m",
    soilType: "Alluvionnaire & limono-argileux fertile",
    description: "Plantation de 100 hectares et usine agro-industrielle situées à Morne-à-Casse (Fort-Liberté) pour bâtir la plus grande plantation de ricin d'Haïti avec tamarin, maïs, pois noir, gombo, cacao et café. Bureau administratif au Village Ekam à Caracol.",
    coordinates: { x: 74, y: 22 }
  }
];

export function getHaitiOrchards(isEn: boolean): DepartmentOrchard[] {
  if (!isEn) return HAITI_DEPARTMENTS_ORCHARDS;
  return [
    {
      id: "nord-est",
      name: "North-East (Morne-à-Casse, Fort-Liberté)",
      capital: "Plantation & Plant: Morne-à-Casse · Office: Caracol",
      hectares: 100,
      producersCount: 150,
      keyCrops: [
        "Castor / Maskriti (Flagship Crop)",
        "Tamarind",
        "Corn",
        "Black Beans",
        "Okra (Gombo)",
        "Cocoa",
        "Coffee"
      ],
      altitude: "10m - 350m",
      soilType: "Fertile alluvial & clay-loam soil",
      description: "100-hectare plantation and agro-industrial plant located in Morne-à-Casse (Fort-Liberté) building Haiti's largest castor plantation alongside tamarind, corn, black beans, okra, cocoa, and coffee, with our administrative office at EKAM Village in Caracol.",
      coordinates: { x: 74, y: 22 }
    }
  ];
}

export const COMPANY_INFO = {
  name: "PANYEN LOKAL",
  tagline: "Agro-industrie durable & Trésors naturels d'Haïti",
  legalForm: "Entreprise Agro-Industrielle (Haïti: PANYEN LOKAL • USA: PANYEN LOKAL INC)",
  address: "B6-39, Village Ekam, Caracol, Haïti",
  addressHaiti: "B6-39, Village Ekam, Caracol, Haïti",
  addressUSA: "7400 W Oakland Park Blvd, Unit 1125, Lauderhill, Florida 33319",
  phoneUSA: "754-654-5481",
  phoneHaiti: "+509 3834-6371 / +509 3559-3385",
  email: "panyenlokalsa@gmail.com",
  salesEmail: "panyenlokalsa@gmail.com",
  exportEmail: "panyenlokalsa@gmail.com",
  phone: "+509 3834-6371 / +509 3559-3385 • USA: 754-654-5481",
  whatsapp: "+50938346371",
  whatsappUSA: "+17546545481",
  website: "www.panyenlokal.com",
  producersNetwork: 150,
  departmentsCount: 1,
  hectaresManaged: 100,
  establishedYear: 2018,
  ricinPurityStandard: "99.8% Pureté Naturelle | Acide Ricinoléique > 88%",
  ports: ["Port International du Cap-Haïtien", "Port International de Port-au-Prince"],
  certifications: [
    "Certificat Phytosanitaire Officiel",
    "Agrément Ministère de l'Agriculture d'Haïti (MARNDR)",
    "Contrôle Qualité & Analyses de Pureté HPLC",
    "Normes Export Internationales & Fiches de Sécurité (MSDS)"
  ]
};
