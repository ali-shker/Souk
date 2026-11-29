/**
 * Seed source for the catalog (loaded into Postgres by db/seed.ts) plus the
 * mock reviews and hero image the UI still reads directly. All names, sellers
 * and reviews are made up. Prices are integer cents (USD). Images are
 * images.unsplash.com URLs that were checked to return HTTP 200.
 *
 * The app must not import the catalog arrays from here; use lib/products.ts.
 * Only relative, type-only imports: db/seed.ts runs this file with plain Node.
 */

import type { Colour, ProductDetails, Review, SizeOption } from "./catalog-types";

type CategorySlug =
  | "fashion"
  | "jewelry"
  | "home-living"
  | "beauty"
  | "art"
  | "accessories";

type Category = {
  slug: CategorySlug;
  name: string;
  description: string;
  image: string;
};

type Seller = {
  /** Seed-only key; the database assigns uuids. */
  id: string;
  slug: string;
  name: string;
  city: string;
  avatar: string;
  /** Wide shop banner (decorative). */
  banner: string;
  /** Year the shop opened on Souk. */
  joinedYear: number;
  rating: number;
  salesCount: number;
  verified: boolean;
  bio: string;
  returnPolicy: string;
  /** Flat shipping per order from this seller, in cents. */
  shippingPrice: number;
};

export type {
  Category as SeedCategory,
  Product as SeedProduct,
  Seller as SeedSeller,
};

type Product = {
  id: string;
  slug: string;
  name: string;
  sellerId: string;
  category: CategorySlug;
  /** Current price in cents. */
  price: number;
  /** Original price in cents when the product is on sale. */
  compareAtPrice?: number;
  rating: number;
  reviewCount: number;
  freeShipping: boolean;
  /** ISO date the listing went live; drives "newest" sorting. */
  createdAt: string;
  images: [string, string, string, string];
  colours: Colour[];
  /** Only for products that come in sizes. */
  sizes?: SizeOption[];
  /** Stock for products without sizes. */
  stock?: number;
  description: string;
  details: ProductDetails;
  shipsFrom: string;
  processingTime: string;
};

const unsplash = (id: string, width = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

/* ------------------------------------------------------------------ */
/* Categories                                                          */
/* ------------------------------------------------------------------ */

export const categories: Category[] = [
  {
    slug: "fashion",
    name: "Fashion",
    description: "Small-batch clothing cut and sewn by independent studios.",
    image: unsplash("1490481651871-ab68de25d43d", 800),
  },
  {
    slug: "jewelry",
    name: "Jewelry",
    description: "Hand-finished rings, hoops and chains to wear every day.",
    image: unsplash("1611652022419-a9419f74343d", 800),
  },
  {
    slug: "home-living",
    name: "Home & Living",
    description: "Ceramics, lighting and textiles for slower living.",
    image: unsplash("1586023492125-27b2c045efd7", 800),
  },
  {
    slug: "beauty",
    name: "Beauty",
    description: "Botanical skincare and colour made in tiny batches.",
    image: unsplash("1612817288484-6f916006741a", 800),
  },
  {
    slug: "art",
    name: "Art",
    description: "Original paintings and archival prints from working artists.",
    image: unsplash("1541961017774-22349e4a1262", 800),
  },
  {
    slug: "accessories",
    name: "Accessories",
    description: "Bags, eyewear and finishing touches built to last.",
    image: unsplash("1590874103328-eac38a683ce7", 800),
  },
];

/* ------------------------------------------------------------------ */
/* Sellers                                                             */
/* ------------------------------------------------------------------ */

export const sellers: Seller[] = [
  {
    id: "s1",
    slug: "atelier-noor",
    name: "Atelier Noor",
    city: "Brooklyn, NY",
    avatar: unsplash("1531123897727-8f129e1688ce", 200),
    banner: unsplash("1555529669-e69e7aa0ba9a", 1600),
    joinedYear: 2021,
    rating: 4.9,
    salesCount: 2140,
    verified: true,
    bio: "A two-person studio cutting relaxed, natural-fibre pieces in a converted warehouse loft. Everything is sewn in runs of thirty or fewer.",
    returnPolicy:
      "Returns accepted within 30 days of delivery for unworn items with tags. Buyer pays return shipping; refunds are issued within 3 business days of receipt.",
    shippingPrice: 600,
  },
  {
    id: "s2",
    slug: "marigold-and-brass",
    name: "Marigold & Brass",
    city: "Austin, TX",
    avatar: unsplash("1494790108377-be9c29b29330", 200),
    banner: unsplash("1506630448388-4e683c67ddb0", 1600),
    joinedYear: 2019,
    rating: 4.8,
    salesCount: 3875,
    verified: true,
    bio: "Recycled gold and sterling silver, shaped and polished by hand at a single bench. Pieces are designed to be layered and lived in.",
    returnPolicy:
      "Free returns within 45 days. Earrings can be returned unopened only, for hygiene reasons. Lifetime free polishing on every piece.",
    shippingPrice: 450,
  },
  {
    id: "s3",
    slug: "kiln-and-clay",
    name: "Kiln & Clay Studio",
    city: "Portland, OR",
    avatar: unsplash("1500648767791-00dcc994a43e", 200),
    banner: unsplash("1565193566173-7a0ee3dbe261", 1600),
    joinedYear: 2022,
    rating: 4.9,
    salesCount: 1290,
    verified: false,
    bio: "Wheel-thrown stoneware and simple lighting from a shared ceramics studio. Every glaze is mixed in-house, so no two pieces are identical.",
    returnPolicy:
      "Returns accepted within 14 days for items in original condition. Anything that arrives damaged is replaced free; just send a photo within 48 hours.",
    shippingPrice: 1200,
  },
  {
    id: "s4",
    slug: "wildroot-apothecary",
    name: "Wildroot Apothecary",
    city: "Asheville, NC",
    avatar: unsplash("1438761681033-6461ffad8d80", 200),
    banner: unsplash("1612817288484-6f916006741a", 1600),
    joinedYear: 2018,
    rating: 4.7,
    salesCount: 5320,
    verified: true,
    bio: "Plant-based skincare blended from mountain-grown botanicals. Small batches, glass packaging, and nothing we would not use ourselves.",
    returnPolicy:
      "Unopened products can be returned within 30 days. If a product does not suit your skin, contact us within 14 days for store credit.",
    shippingPrice: 500,
  },
  {
    id: "s5",
    slug: "harbor-light-gallery",
    name: "Harbor Light Gallery",
    city: "Savannah, GA",
    avatar: unsplash("1506794778202-cad84cf45f1d", 200),
    banner: unsplash("1460661419201-fd4cecdf8a8b", 1600),
    joinedYear: 2023,
    rating: 4.8,
    salesCount: 640,
    verified: false,
    bio: "A small gallery representing coastal painters, plus a print studio producing archival giclée editions on cotton rag paper.",
    returnPolicy:
      "Original paintings: returns within 14 days, buyer pays insured shipping. Prints are made to order and can only be returned if damaged.",
    shippingPrice: 1500,
  },
  {
    id: "s6",
    slug: "saddle-and-stone",
    name: "Saddle & Stone",
    city: "Santa Fe, NM",
    avatar: unsplash("1507003211169-0a1dd7228f2d", 200),
    banner: unsplash("1622560480605-d83c853bc5c3", 1600),
    joinedYear: 2020,
    rating: 4.6,
    salesCount: 1785,
    verified: true,
    bio: "Vegetable-tanned leather goods, stone-set silver and everyday outerwear, made by a family workshop in the high desert.",
    returnPolicy:
      "Returns accepted within 30 days for unused items. Exchanges for a different size ship free. Custom orders are final sale.",
    shippingPrice: 800,
  },
];

const cityOf = (sellerId: string) => {
  const seller = sellers.find((s) => s.id === sellerId);
  if (!seller) throw new Error(`Unknown seller ${sellerId}`);
  return seller.city;
};

/* ------------------------------------------------------------------ */
/* Products                                                            */
/* ------------------------------------------------------------------ */

type ProductInput = Omit<Product, "shipsFrom" | "images"> & {
  images: [string, string, string, string];
};

const imgs = (a: string, b: string, c: string, d: string) =>
  [unsplash(a), unsplash(b), unsplash(c), unsplash(d)] as [string, string, string, string];

const FRAMES: Colour[] = [
  { name: "Natural oak", hex: "#C8A27A" },
  { name: "Black", hex: "#1C1C1C" },
];

const productInputs: ProductInput[] = [
  /* Fashion */
  {
    id: "p01",
    slug: "fringed-crochet-poncho",
    name: "Fringed Crochet Poncho",
    sellerId: "s1",
    category: "fashion",
    price: 8900,
    compareAtPrice: 11800,
    rating: 4.8,
    reviewCount: 64,
    freeShipping: true,
    createdAt: "2026-11-24",
    images: imgs(
      "1434389677669-e08b4cac3105",
      "1490481651871-ab68de25d43d",
      "1556905055-8f358a7a47b2",
      "1489987707025-afc232f7ea0f",
    ),
    colours: [
      { name: "Ecru", hex: "#EDE6D6" },
      { name: "Clay", hex: "#B86B4B" },
    ],
    sizes: [
      { label: "S/M", stock: 5 },
      { label: "M/L", stock: 0 },
    ],
    description:
      "An open-stitch poncho crocheted from soft cotton yarn, finished with a hand-knotted fringe. Throw it over a slip dress in summer or a fine knit when the evenings cool down.",
    details: {
      material: "100% organic cotton yarn",
      care: "Hand wash cold, dry flat. Do not hang.",
      fit: "Relaxed, drapes to the hip. S/M fits US 2–8, M/L fits US 8–14.",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p02",
    slug: "cropped-rust-bomber",
    name: "Cropped Rust Bomber Jacket",
    sellerId: "s6",
    category: "fashion",
    price: 16800,
    rating: 4.6,
    reviewCount: 38,
    freeShipping: false,
    createdAt: "2026-11-02",
    images: imgs(
      "1591047139829-d91aecb6caea",
      "1602810318383-e386cc2a3ccf",
      "1490481651871-ab68de25d43d",
      "1523381210434-271e8be1f52b",
    ),
    colours: [
      { name: "Rust", hex: "#A4532E" },
      { name: "Olive", hex: "#5D6B3C" },
    ],
    sizes: [
      { label: "XS", stock: 2 },
      { label: "S", stock: 5 },
      { label: "M", stock: 0 },
      { label: "L", stock: 3 },
      { label: "XL", stock: 1 },
    ],
    description:
      "A lightweight bomber in washed sateen with a cropped body, ribbed cuffs and a brass zip. Lined in cotton voile so it layers easily over knits.",
    details: {
      material: "Shell 98% cotton, 2% elastane. Lining 100% cotton voile.",
      care: "Machine wash cold inside out, line dry.",
      fit: "Boxy and cropped at the waist. Size down for a closer fit.",
    },
    processingTime: "Ships in 1–3 days",
  },
  {
    id: "p03",
    slug: "poppy-field-maxi-dress",
    name: "Poppy Field Maxi Dress",
    sellerId: "s1",
    category: "fashion",
    price: 14200,
    rating: 4.9,
    reviewCount: 112,
    freeShipping: true,
    createdAt: "2026-10-18",
    images: imgs(
      "1595777457583-95e059d581b8",
      "1572804013309-59a88b7e92f1",
      "1539109136881-3be0616acf4b",
      "1485968579580-b6d095142e6e",
    ),
    colours: [
      { name: "Poppy", hex: "#C2271F" },
      { name: "Ink", hex: "#1A1F2B" },
    ],
    sizes: [
      { label: "XS", stock: 1 },
      { label: "S", stock: 3 },
      { label: "M", stock: 4 },
      { label: "L", stock: 2 },
      { label: "XL", stock: 0 },
    ],
    description:
      "A floor-sweeping dress with a wrap bodice and a full, swingy skirt that moves with every step. Cut from fluid crepe that holds its colour wash after wash.",
    details: {
      material: "100% recycled polyester crepe",
      care: "Machine wash cold on a gentle cycle, hang to dry.",
      fit: "True to size. Model is 5'9\" and wears a size S.",
    },
    processingTime: "Ships in 2–4 days",
  },
  {
    id: "p04",
    slug: "heavyweight-organic-tee",
    name: "Heavyweight Organic Tee",
    sellerId: "s1",
    category: "fashion",
    price: 2900,
    compareAtPrice: 3800,
    rating: 4.7,
    reviewCount: 241,
    freeShipping: false,
    createdAt: "2026-09-30",
    images: imgs(
      "1521572163474-6864f9cf17ab",
      "1562157873-818bc0726f68",
      "1523381210434-271e8be1f52b",
      "1618354691373-d851c5c3a990",
    ),
    colours: [
      { name: "White", hex: "#F5F3EE" },
      { name: "Black", hex: "#1C1C1C" },
      { name: "Forest", hex: "#2F4A3A" },
    ],
    sizes: [
      { label: "XS", stock: 6 },
      { label: "S", stock: 12 },
      { label: "M", stock: 15 },
      { label: "L", stock: 9 },
      { label: "XL", stock: 4 },
      { label: "XXL", stock: 0 },
    ],
    description:
      "The tee we reach for every day: dense 240 gsm organic jersey, a sturdy ribbed collar and a slightly boxy shape that keeps its structure.",
    details: {
      material: "100% GOTS-certified organic cotton, 240 gsm",
      care: "Machine wash cold, tumble dry low. Pre-shrunk.",
      fit: "Relaxed fit with dropped shoulders.",
    },
    processingTime: "Ships in 1–2 days",
  },

  /* Jewelry */
  {
    id: "p05",
    slug: "twisted-gold-hoops",
    name: "Twisted Gold Hoop Earrings",
    sellerId: "s2",
    category: "jewelry",
    price: 6400,
    rating: 4.9,
    reviewCount: 187,
    freeShipping: true,
    createdAt: "2026-11-20",
    images: imgs(
      "1617038260897-41a1f14a8ca0",
      "1617038220319-276d3cfab638",
      "1535632066927-ab7c9ab60908",
      "1596944924616-7b38e7cfac36",
    ),
    colours: [
      { name: "Gold", hex: "#C9A24A" },
      { name: "Silver", hex: "#BFC3C7" },
    ],
    stock: 14,
    description:
      "Chunky rope-twist hoops with a satin polish and a secure hinged clasp. Substantial enough to wear alone, light enough for all day.",
    details: {
      material: "14k gold vermeil over recycled sterling silver",
      care: "Remove before swimming. Polish with the included cloth.",
      dimensions: "22 mm diameter, 5 mm thick",
    },
    processingTime: "Ships in 1–2 days",
  },
  {
    id: "p06",
    slug: "layered-pebble-necklace",
    name: "Layered Pebble Necklace",
    sellerId: "s2",
    category: "jewelry",
    price: 7800,
    compareAtPrice: 9800,
    rating: 4.7,
    reviewCount: 92,
    freeShipping: true,
    createdAt: "2026-10-08",
    images: imgs(
      "1599459183200-59c7687a0275",
      "1611085583191-a3b181a88401",
      "1506630448388-4e683c67ddb0",
      "1599643478518-a784e5dc4c8f",
    ),
    colours: [{ name: "Gold", hex: "#C9A24A" }],
    stock: 3,
    description:
      "Two fine chains joined at one clasp: a satellite chain and a longer strand with a hand-formed pebble charm. Pre-layered, so it never tangles.",
    details: {
      material: "14k gold-filled chain, recycled gold charm",
      care: "Store flat in the pouch provided. Avoid perfume contact.",
      dimensions: "16 in and 18 in strands, 2 in extender",
    },
    processingTime: "Ships in 1–2 days",
  },
  {
    id: "p07",
    slug: "gemstone-stacking-ring",
    name: "Gemstone Stacking Ring",
    sellerId: "s6",
    category: "jewelry",
    price: 5200,
    rating: 4.5,
    reviewCount: 41,
    freeShipping: false,
    createdAt: "2026-08-14",
    images: imgs(
      "1608042314453-ae338d80c427",
      "1543294001-f7cd5d7fb516",
      "1603561591411-07134e71a2a9",
      "1605100804763-247f67b3557e",
    ),
    colours: [
      { name: "Turquoise", hex: "#3FA7A0" },
      { name: "Carnelian", hex: "#B5452B" },
      { name: "Onyx", hex: "#222222" },
    ],
    sizes: [
      { label: "5", stock: 2 },
      { label: "6", stock: 4 },
      { label: "7", stock: 0 },
      { label: "8", stock: 3 },
      { label: "9", stock: 1 },
    ],
    description:
      "A smooth cabochon set in a hand-cut bezel on a slim, comfortable band. Designed to stack: wear one, or mix all three stones.",
    details: {
      material: "Recycled sterling silver with 14k gold plating; natural stone",
      care: "Wipe with a soft cloth. Natural stones vary in colour.",
      dimensions: "Stone 8 mm, band 1.5 mm",
      fit: "US ring sizes. Runs true to size.",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p08",
    slug: "chunky-link-bracelet",
    name: "Chunky Link Bracelet",
    sellerId: "s2",
    category: "jewelry",
    price: 5600,
    rating: 4.8,
    reviewCount: 76,
    freeShipping: true,
    createdAt: "2026-07-22",
    images: imgs(
      "1602173574767-37ac01994b2a",
      "1611591437281-460bfbe1220a",
      "1573408301185-9146fe634ad0",
      "1515562141207-7a88fb7ce338",
    ),
    colours: [
      { name: "Gold", hex: "#C9A24A" },
      { name: "Rose gold", hex: "#D7A08A" },
    ],
    stock: 9,
    description:
      "Oval links with softly rounded edges and a hidden box clasp. Weighty on the wrist without being heavy.",
    details: {
      material: "18k gold plating over brass, nickel-free",
      care: "Keep dry. Store separately to avoid scratches.",
      dimensions: "7 in length, 8 mm links",
    },
    processingTime: "Ships in 1–2 days",
  },

  /* Home & Living */
  {
    id: "p09",
    slug: "speckled-stoneware-cup-set",
    name: "Speckled Stoneware Cup Set",
    sellerId: "s3",
    category: "home-living",
    price: 4600,
    rating: 4.9,
    reviewCount: 133,
    freeShipping: false,
    createdAt: "2026-11-27",
    images: imgs(
      "1610701596007-11502861dcfa",
      "1514228742587-6b1558fcca3d",
      "1594026112284-02bb6f3352fe",
      "1513694203232-719a280e022f",
    ),
    colours: [
      { name: "Oat", hex: "#E8DCC6" },
      { name: "Sand", hex: "#D8C3A0" },
    ],
    stock: 11,
    description:
      "Four handle-less cups thrown on the wheel from speckled clay, half-dipped in a satin glaze. Perfect for espresso, tea or a short pour of wine.",
    details: {
      material: "Speckled stoneware, food-safe satin glaze",
      care: "Dishwasher and microwave safe.",
      dimensions: "Set of 4. Each 8.5 cm tall, holds 250 ml",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p10",
    slug: "hand-thrown-ivory-vase",
    name: "Hand-Thrown Ivory Vase",
    sellerId: "s3",
    category: "home-living",
    price: 7200,
    rating: 4.8,
    reviewCount: 58,
    freeShipping: false,
    createdAt: "2026-10-26",
    images: imgs(
      "1612196808214-b8e1d6145a8c",
      "1578500494198-246f612d3b3d",
      "1556228453-efd6c1ff04f6",
      "1616486338812-3dadae4b4ace",
    ),
    colours: [{ name: "Ivory", hex: "#F1ECE1" }],
    stock: 4,
    description:
      "A generous, round-shouldered vase with a soft matte glaze. Beautiful empty on a shelf, or holding a single branch.",
    details: {
      material: "Stoneware with a watertight interior glaze",
      care: "Wipe clean. Hand wash only.",
      dimensions: "28 cm tall, 20 cm at the widest point",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p11",
    slug: "brass-dome-pendant-light",
    name: "Brass Dome Pendant Light",
    sellerId: "s3",
    category: "home-living",
    price: 18900,
    compareAtPrice: 22500,
    rating: 4.6,
    reviewCount: 27,
    freeShipping: true,
    createdAt: "2026-09-12",
    images: imgs(
      "1540932239986-30128078f3c5",
      "1513506003901-1e6a229e2d15",
      "1565183997392-2f6f122e5912",
      "1507473885765-e6ed057f782c",
    ),
    colours: [
      { name: "Brushed brass", hex: "#B08D57" },
      { name: "Matte black", hex: "#222222" },
    ],
    stock: 6,
    description:
      "A spun-metal dome that throws a warm pool of light over a table or kitchen island. Comes with an adjustable fabric cord and ceiling canopy.",
    details: {
      material: "Spun brass shade, braided cotton cord",
      care: "Dust with a dry cloth. Brass develops a natural patina.",
      dimensions: "30 cm diameter, 2 m adjustable cord. E26 bulb (not included)",
    },
    processingTime: "Ships in 5–7 days",
  },
  {
    id: "p12",
    slug: "amber-glass-soy-candle",
    name: "Amber Glass Soy Candle",
    sellerId: "s4",
    category: "home-living",
    price: 3200,
    rating: 4.7,
    reviewCount: 205,
    freeShipping: false,
    createdAt: "2026-08-03",
    images: imgs(
      "1603006905003-be475563bc59",
      "1600166898405-da9535204843",
      "1584100936595-c0654b55a2e2",
      "1586023492125-27b2c045efd7",
    ),
    colours: [{ name: "Amber", hex: "#A9652B" }],
    stock: 25,
    description:
      "Cedar, smoked vanilla and a little black pepper, poured into reusable amber glass. A slow, even burn with a cotton wick.",
    details: {
      material: "Soy wax, cotton wick, phthalate-free fragrance oils",
      care: "Trim the wick to 5 mm before each burn. Burn for up to 3 hours.",
      dimensions: "8 oz, approx. 45 hours of burn time",
    },
    processingTime: "Ships in 1–3 days",
  },

  /* Beauty */
  {
    id: "p13",
    slug: "wild-rose-facial-oil",
    name: "Wild Rose Facial Oil",
    sellerId: "s4",
    category: "beauty",
    price: 3400,
    rating: 4.8,
    reviewCount: 318,
    freeShipping: true,
    createdAt: "2026-11-15",
    images: imgs(
      "1608571423902-eed4a5ad8108",
      "1515377905703-c4788e51af15",
      "1620916297397-a4a5402a3c6c",
      "1617897903246-719242758050",
    ),
    colours: [{ name: "Amber bottle", hex: "#8A4B1E" }],
    stock: 18,
    description:
      "A lightweight blend of rosehip, jojoba and squalane that sinks in quickly and leaves skin soft, never greasy. Three drops morning and night.",
    details: {
      material: "Rosehip seed oil, jojoba oil, plant squalane, vitamin E",
      care: "Store away from direct sunlight. Use within 9 months of opening.",
      dimensions: "30 ml glass dropper bottle",
    },
    processingTime: "Ships in 1–2 days",
  },
  {
    id: "p14",
    slug: "lavender-oat-soap-bars",
    name: "Lavender & Oat Soap Bars",
    sellerId: "s4",
    category: "beauty",
    price: 2200,
    compareAtPrice: 2800,
    rating: 4.9,
    reviewCount: 156,
    freeShipping: false,
    createdAt: "2026-10-02",
    images: imgs(
      "1600857544200-b2f666a9a2ec",
      "1612817288484-6f916006741a",
      "1599305090598-fe179d501227",
      "1619451334792-150fd785ee74",
    ),
    colours: [{ name: "Lavender", hex: "#9C8AC0" }],
    stock: 30,
    description:
      "Three cold-process bars with colloidal oat and lavender buds for a creamy, gentle lather. Cured for six weeks for a long-lasting bar.",
    details: {
      material: "Olive oil, coconut oil, shea butter, colloidal oat, lavender essential oil",
      care: "Keep on a draining dish between uses.",
      dimensions: "Set of 3, each approx. 110 g",
    },
    processingTime: "Ships in 1–2 days",
  },
  {
    id: "p15",
    slug: "desert-dusk-shadow-palette",
    name: "Desert Dusk Shadow Palette",
    sellerId: "s4",
    category: "beauty",
    price: 3800,
    rating: 4.4,
    reviewCount: 89,
    freeShipping: true,
    createdAt: "2026-07-09",
    images: imgs(
      "1583241800698-e8ab01830a07",
      "1596704017254-9b121068fb31",
      "1503236823255-94609f598e71",
      "1596462502278-27bfdc403348",
    ),
    colours: [
      { name: "Warm", hex: "#C58A6A" },
      { name: "Cool", hex: "#8E7E8E" },
    ],
    stock: 7,
    description:
      "Six buildable mineral shades, from soft sand to deep clay, in matte and satin finishes. Talc-free and pressed by hand.",
    details: {
      material: "Mica, kaolin clay, jojoba esters, iron oxides. Talc-free.",
      care: "Close the lid after use. Use within 24 months.",
      dimensions: "6 × 1.5 g pans in a recycled-card compact",
    },
    processingTime: "Ships in 2–3 days",
  },
  {
    id: "p16",
    slug: "rose-quartz-gua-sha-set",
    name: "Rose Quartz Gua Sha Set",
    sellerId: "s4",
    category: "beauty",
    price: 4800,
    rating: 4.6,
    reviewCount: 74,
    freeShipping: true,
    createdAt: "2026-06-21",
    images: imgs(
      "1600428877878-1a0fd85beda8",
      "1576426863848-c21f53c60b19",
      "1601049541289-9b1b7bbbfe19",
      "1570172619644-dfd03ed5d881",
    ),
    colours: [
      { name: "Rose quartz", hex: "#E8B9B5" },
      { name: "Jade", hex: "#6E9C83" },
    ],
    stock: 10,
    description:
      "A polished stone gua sha paired with a 15 ml facial serum, for a five-minute ritual that eases tension and leaves skin glowing.",
    details: {
      material: "Natural rose quartz or jade; serum with squalane and niacinamide",
      care: "Rinse the stone with warm water and dry after each use.",
      dimensions: "Stone 9 × 5 cm; serum 15 ml",
    },
    processingTime: "Ships in 1–3 days",
  },

  /* Art */
  {
    id: "p17",
    slug: "tidewater-original-acrylic",
    name: "Tidewater, Original Acrylic",
    sellerId: "s5",
    category: "art",
    price: 42000,
    rating: 5.0,
    reviewCount: 12,
    freeShipping: true,
    createdAt: "2026-11-11",
    images: imgs(
      "1515405295579-ba7b45403062",
      "1536924940846-227afb31e2a5",
      "1520420097861-e4959843b682",
      "1460661419201-fd4cecdf8a8b",
    ),
    colours: FRAMES,
    stock: 1,
    description:
      "A one-of-a-kind seascape in layered acrylic, built up with a palette knife so the waves catch the light. Signed on the front and back.",
    details: {
      material: "Acrylic on stretched cotton canvas, varnished",
      care: "Hang away from direct sunlight. Dust gently with a dry brush.",
      dimensions: "24 × 30 in, 1.5 in deep. Arrives ready to hang.",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p18",
    slug: "saffron-riot-abstract",
    name: "Saffron Riot Abstract Painting",
    sellerId: "s5",
    category: "art",
    price: 36000,
    compareAtPrice: 45000,
    rating: 4.8,
    reviewCount: 9,
    freeShipping: true,
    createdAt: "2026-09-25",
    images: imgs(
      "1541961017774-22349e4a1262",
      "1544967082-d9d25d867d66",
      "1513364776144-60967b0f800f",
      "1561214115-f2f134cc4912",
    ),
    colours: FRAMES,
    stock: 1,
    description:
      "Thick, joyful strokes of saffron, scarlet and teal in heavy-body acrylic. An original that brings instant warmth to a neutral room.",
    details: {
      material: "Heavy-body acrylic on gallery-wrapped canvas",
      care: "Keep out of humid rooms. Do not clean with water.",
      dimensions: "20 × 24 in, 1.5 in deep",
    },
    processingTime: "Ships in 3–5 days",
  },
  {
    id: "p19",
    slug: "night-garden-botanical-print",
    name: "Night Garden Botanical Print",
    sellerId: "s5",
    category: "art",
    price: 4800,
    rating: 4.7,
    reviewCount: 66,
    freeShipping: false,
    createdAt: "2026-08-28",
    images: imgs(
      "1579783902614-a3fb3927b6a5",
      "1574182245530-967d9b3831af",
      "1578926288207-a90a5366759d",
      "1580136579312-94651dfd596d",
    ),
    colours: FRAMES,
    sizes: [
      { label: "8 × 10 in", stock: 12 },
      { label: "11 × 14 in", stock: 7 },
      { label: "16 × 20 in", stock: 2 },
    ],
    description:
      "A moody floral still life reproduced as an archival giclée print. Deep shadows and jewel-toned petals that glow against a dark wall.",
    details: {
      material: "Archival pigment inks on 310 gsm cotton rag paper",
      care: "Frame behind UV-protective glass for best longevity.",
      dimensions: "Print sizes include a 1 in white border",
    },
    processingTime: "Ships in 5–7 days",
  },
  {
    id: "p20",
    slug: "harbour-at-dawn-print",
    name: "Harbour at Dawn Print",
    sellerId: "s5",
    category: "art",
    price: 5400,
    rating: 4.6,
    reviewCount: 31,
    freeShipping: false,
    createdAt: "2026-06-05",
    images: imgs(
      "1582561424760-0321d75e81fa",
      "1578301978693-85fa9c0320b9",
      "1565193566173-7a0ee3dbe261",
      "1547891654-e66ed7ebb968",
    ),
    colours: FRAMES,
    sizes: [
      { label: "8 × 10 in", stock: 9 },
      { label: "11 × 14 in", stock: 0 },
      { label: "16 × 20 in", stock: 4 },
    ],
    description:
      "Soft morning light over moored sailboats, printed from a high-resolution scan of the original oil. Quietly atmospheric.",
    details: {
      material: "Archival pigment inks on 310 gsm cotton rag paper",
      care: "Frame behind UV-protective glass for best longevity.",
      dimensions: "Print sizes include a 1 in white border",
    },
    processingTime: "Ships in 5–7 days",
  },

  /* Accessories */
  {
    id: "p21",
    slug: "cognac-woven-shoulder-bag",
    name: "Cognac Woven Shoulder Bag",
    sellerId: "s6",
    category: "accessories",
    price: 15800,
    rating: 4.8,
    reviewCount: 97,
    freeShipping: true,
    createdAt: "2026-11-22",
    images: imgs(
      "1598532163257-ae3c6b2524b6",
      "1594223274512-ad4803739b7c",
      "1600857062241-98e5dba7f214",
      "1622560480605-d83c853bc5c3",
    ),
    colours: [
      { name: "Cognac", hex: "#9A5A2E" },
      { name: "Teal", hex: "#1F6F72" },
    ],
    stock: 5,
    description:
      "Wide strips of vegetable-tanned leather woven by hand into a slouchy shoulder bag, finished with a chain-and-leather strap.",
    details: {
      material: "Vegetable-tanned leather, cotton twill lining, brass hardware",
      care: "Condition twice a year. Leather darkens beautifully with use.",
      dimensions: "34 × 28 × 10 cm, strap drop 24 cm",
    },
    processingTime: "Ships in 2–4 days",
  },
  {
    id: "p22",
    slug: "round-wire-sunglasses",
    name: "Round Wire Sunglasses",
    sellerId: "s6",
    category: "accessories",
    price: 6800,
    compareAtPrice: 8500,
    rating: 4.5,
    reviewCount: 143,
    freeShipping: true,
    createdAt: "2026-10-14",
    images: imgs(
      "1511499767150-a48a237f0083",
      "1577803645773-f96470509666",
      "1508296695146-257a814070b4",
      "1529958030586-3aae4ca485ff",
    ),
    colours: [
      { name: "Gold / green", hex: "#9A8A4E" },
      { name: "Rose / brown", hex: "#B88B79" },
    ],
    stock: 12,
    description:
      "Featherweight round frames with polarised lenses and adjustable nose pads. Comes in a hand-stitched leather case.",
    details: {
      material: "Stainless steel frame, polarised CR-39 lenses, UV400",
      care: "Clean with the included microfibre cloth.",
      dimensions: "Lens 49 mm, bridge 21 mm, temple 145 mm",
    },
    processingTime: "Ships in 1–2 days",
  },
  {
    id: "p23",
    slug: "washed-canvas-cap",
    name: "Washed Canvas Cap",
    sellerId: "s1",
    category: "accessories",
    price: 3200,
    rating: 4.3,
    reviewCount: 58,
    freeShipping: false,
    createdAt: "2026-07-30",
    images: imgs(
      "1521369909029-2afed882baee",
      "1588850561407-ed78c282e89b",
      "1544816155-12df9643f363",
      "1553062407-98eeb64c6a62",
    ),
    colours: [
      { name: "Charcoal", hex: "#4A4E57" },
      { name: "Chalk", hex: "#EEECE6" },
    ],
    stock: 20,
    description:
      "A soft, unstructured six-panel cap in garment-washed canvas, with an adjustable brass buckle at the back. Already feels broken in.",
    details: {
      material: "100% cotton canvas, brass buckle",
      care: "Spot clean or hand wash cold. Reshape and air dry.",
      fit: "One size, adjustable from 54 to 61 cm",
    },
    processingTime: "Ships in 1–3 days",
  },
  {
    id: "p24",
    slug: "minimal-leather-strap-watch",
    name: "Minimal Leather Strap Watch",
    sellerId: "s2",
    category: "accessories",
    price: 12800,
    rating: 4.7,
    reviewCount: 61,
    freeShipping: true,
    createdAt: "2026-05-17",
    images: imgs(
      "1524592094714-0f0654e20314",
      "1522312346375-d1a52e2b99b3",
      "1627123424574-724758594e93",
      "1606503825008-909a67e63c3d",
    ),
    colours: [
      { name: "Taupe", hex: "#8C7A6B" },
      { name: "Rose", hex: "#C99A8C" },
    ],
    stock: 8,
    description:
      "A clean, numeral-free dial in a slim 36 mm case, on a supple Italian leather strap with quick-release pins.",
    details: {
      material: "Stainless steel case, sapphire crystal, Italian leather strap",
      care: "Splash resistant (3 ATM). Not for swimming.",
      dimensions: "36 mm case, 18 mm strap fits 6–7.5 in wrists",
    },
    processingTime: "Ships in 1–2 days",
  },
];

export const products: Product[] = productInputs.map((p) => ({
  ...p,
  shipsFrom: cityOf(p.sellerId),
}));

/* ------------------------------------------------------------------ */
/* Reviews (generated deterministically from small made-up pools)      */
/* ------------------------------------------------------------------ */

const REVIEWERS = [
  "Maya R.",
  "Jonah P.",
  "Leila K.",
  "Sam O.",
  "Priya D.",
  "Theo M.",
  "Ines A.",
  "Grace L.",
  "Marcus T.",
  "Nadia F.",
  "Owen B.",
  "Rosa V.",
];

const REVIEW_TEXT: Record<CategorySlug, string[]> = {
  fashion: [
    "Fabric feels even better in person. Washed it twice and it still looks new.",
    "Fit is exactly as described. I sized down on the advice in the listing and it was the right call.",
    "Lovely construction, the seams are really neat. Took a few extra days to arrive but worth it.",
    "Got so many compliments the first time I wore it. Ordering a second colour.",
    "Runs a little long on me (I'm 5'2\"), but nothing a quick hem couldn't fix.",
  ],
  jewelry: [
    "Beautifully finished and arrived in a sweet little pouch. No tarnish after months of daily wear.",
    "Smaller than I pictured, so check the dimensions, but it's delicate and pretty.",
    "Bought this as a gift and ended up ordering one for myself.",
    "The polish is gorgeous and the clasp feels secure. Wear it every day.",
    "Lovely piece. The seller answered my sizing question within an hour.",
  ],
  "home-living": [
    "Even more beautiful in person. You can really see the handmade character.",
    "Packed so carefully, with zero damage. The glaze is stunning in morning light.",
    "Good quality, slightly different shade from the photos but I love it anyway.",
    "Makes the whole room feel calmer. Already eyeing another piece from this shop.",
    "Solid and well made. Shipping took about a week.",
  ],
  beauty: [
    "My skin has never felt so soft. A little goes a long way.",
    "Gentle enough for my sensitive skin, and the scent is subtle and natural.",
    "Nice product, though I wish the packaging were a bit bigger for the price.",
    "Part of my routine now. Arrived quickly and beautifully wrapped.",
    "Love that it's plastic-free. Works as well as the big-name brands I used before.",
  ],
  art: [
    "The colours are rich and true to the listing. It's the first thing people notice in our living room.",
    "Arrived well protected and ready to hang. Excellent print quality.",
    "Paper is thick and the detail is wonderful. Framing took it to another level.",
    "Slightly darker than on my screen, but still beautiful.",
    "Incredible texture up close. So happy to own an original.",
  ],
  accessories: [
    "Leather is thick and smells amazing. Already softening with use.",
    "Exactly what I was looking for: well made, understated and practical.",
    "Great quality for the price. The case alone feels premium.",
    "Took a week to arrive, but the craftsmanship is obvious.",
    "Wear it daily and it still looks brand new.",
  ],
};

const REVIEW_RATINGS = [5, 5, 4, 5, 3, 4, 5];

export const reviews: Review[] = products.flatMap((product, pIndex) => {
  const texts = REVIEW_TEXT[product.category];
  const count = 3 + (pIndex % 2); // 3 or 4 reviews per product
  return Array.from({ length: count }, (_, i): Review => {
    const seed = pIndex * 7 + i * 3;
    const month = 11 - ((pIndex + i * 2) % 6);
    const day = 1 + ((pIndex * 5 + i * 11) % 27);
    return {
      id: `${product.id}-r${i + 1}`,
      productSlug: product.slug,
      author: REVIEWERS[seed % REVIEWERS.length],
      rating: REVIEW_RATINGS[(pIndex + i) % REVIEW_RATINGS.length],
      date: `2026-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
      text: texts[(pIndex + i) % texts.length],
    };
  });
});

export const HERO_IMAGE = unsplash("1441984904996-e0b6ba687e04", 2000);
