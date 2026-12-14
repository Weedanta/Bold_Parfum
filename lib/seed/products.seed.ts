/**
 * Data awal katalog The Bold, 15 varian.
 *
 * Ini BUKAN sumber data situs. Situs membaca katalog dari Supabase
 * (lihat lib/catalog.ts), dengan fallback ke data ini melalui seedCatalog()
 * bila Supabase belum terhubung atau kosong. File ini juga menjadi:
 *
 *  1. Sumber untuk `npm run seed:sql`, yang menuliskannya jadi supabase/seed.sql.
 *  2. Fixture untuk lib/quiz.test.ts, supaya uji skoring tetap jalan tanpa jaringan.
 *
 * Setelah data dipindah ke Supabase, dashboard yang jadi tempat mengedit.
 * Perubahan di file ini tidak akan tampil di situs sampai di-seed ulang.
 *
 * Waktu pada note dihitung dalam menit sejak disemprot. Tiga angka itu yang
 * menggerakkan Kurva Sillage: onset (mulai terasa), peak (puncak), fade (habis).
 */

import type { Category, Product, ProductMedia, Size, Weights } from "@/lib/products";

/**
 * Tanpa `photoUrl` karena URL foto lahir dari Supabase Storage atau aset lokal
 * `/products/<slug>.webp`, tanpa `featuredFor` karena varian unggulan dicatat
 * terpisah di SEED_FEATURED, dan tanpa `stock` karena semua varian bawaan
 * lahir tersedia — itu sudah jadi nilai bawaan kolomnya di database.
 */
export type SeedProduct = Omit<
  Product,
  "photoUrl" | "media" | "traits" | "featuredFor" | "stock"
>;

const PRICES: { ml: Size; price: number }[] = [
  { ml: 30, price: 149000 },
  { ml: 50, price: 219000 },
];

export const seedProducts: SeedProduct[] = [
  {
    slug: "crown",
    name: "Crown",
    code: "TB-01",
    subtitle: "Alpha, Maskulin & Sangat Karismatik",
    category: "pria",
    family: "Fresh Spicy Amber",
    vibes: ["fresh", "woody"],
    juice: "#3b6ea5",
    atmosphere: { label: "riak air tenang di bawah cahaya biru malam", from: "#3b6ea5", to: "#0c1d33" },
    story:
      "Karakter alpha yang tegas dan maskulin membutuhkan aroma yang langsung dihormati. Perpaduan segar Calabrian bergamot dan hangatnya Sichuan pepper di atas dasar ambroxan serta kayu cedar menjadikan Crown simbol karisma yang tak terbantahkan, dari ruang rapat hingga malam formal.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Daily Office", "Meeting Penting", "Formal & Casual"],
    notes: [
      { name: "Calabrian Bergamot", layer: "top", onset: 0, peak: 10, fade: 45 },
      { name: "Sichuan Pepper", layer: "top", onset: 0, peak: 12, fade: 40 },
      { name: "Lavender", layer: "heart", onset: 20, peak: 80, fade: 220 },
      { name: "Pink Pepper", layer: "heart", onset: 18, peak: 70, fade: 200 },
      { name: "Vetiver", layer: "heart", onset: 25, peak: 95, fade: 240 },
      { name: "Patchouli", layer: "heart", onset: 30, peak: 100, fade: 250 },
      { name: "Ambroxan", layer: "base", onset: 90, peak: 240, fade: 720 },
      { name: "Cedar", layer: "base", onset: 95, peak: 250, fade: 700 },
      { name: "Labdanum", layer: "base", onset: 100, peak: 260, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Best Seller", "Signature"],
  },
  {
    slug: "ether",
    name: "Ether",
    code: "TB-02",
    subtitle: "Niche Luxury, Modern & Menghipnotis",
    category: "pria",
    family: "Woody Fruity Niche",
    vibes: ["woody", "fresh"],
    juice: "#3b6fd4",
    atmosphere: { label: "kilau cincin emas dan satin biru safir", from: "#3b6fd4", to: "#0d1b3a" },
    story:
      "Aura kemewahan modern yang menghipnotis sejak semprotan pertama. Kesegaran buah pir, bergamot, dan jahe berpadu dengan molekul eksklusif Petalia serta Akigalawood dan Ambrofix, menciptakan harmoni niche luxury untuk momen paling berkelas.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Formal", "Hangout Mewah", "Acara Eksklusif"],
    notes: [
      { name: "Pear", layer: "top", onset: 0, peak: 10, fade: 42 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 9, fade: 38 },
      { name: "Ginger", layer: "top", onset: 0, peak: 12, fade: 45 },
      { name: "Orange Blossom", layer: "heart", onset: 22, peak: 85, fade: 230 },
      { name: "Petalia", layer: "heart", onset: 28, peak: 95, fade: 250 },
      { name: "Ambrofix", layer: "base", onset: 90, peak: 240, fade: 720 },
      { name: "Musk", layer: "base", onset: 95, peak: 250, fade: 700 },
      { name: "Akigalawood", layer: "base", onset: 100, peak: 260, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Signature"],
  },
  {
    slug: "azur",
    name: "Azur",
    code: "TB-03",
    subtitle: "Quiet Luxury, Berkelas & Tenang",
    category: "pria",
    family: "Citrus Aromatic Tea",
    vibes: ["fresh", "woody"],
    juice: "#d4af48",
    atmosphere: { label: "seduhan teh hitam, neroli putih, dan citron di teras batu", from: "#d4af48", to: "#2c2414" },
    story:
      "Kemewahan yang tenang dan tak perlu berteriak. Kesegaran citron, Calabrian bergamot, dan jeruk Sisilia bertemu hangatnya kayu manis Ceylon serta teh hitam Tiongkok dan ambroxan, menghadirkan karakter elegan yang bersih di bawah cuaca cerah.",
    longevity: [7, 10],
    sillage: "Sedang",
    occasions: ["Semi-Formal", "Cuaca Cerah", "Liburan Kelas Atas"],
    notes: [
      { name: "Citron", layer: "top", onset: 0, peak: 8, fade: 35 },
      { name: "Calabrian Bergamot", layer: "top", onset: 0, peak: 10, fade: 40 },
      { name: "Sicilian Orange", layer: "top", onset: 0, peak: 9, fade: 38 },
      { name: "Tunisian Neroli", layer: "heart", onset: 20, peak: 75, fade: 200 },
      { name: "Ginger", layer: "heart", onset: 22, peak: 80, fade: 210 },
      { name: "Ceylon Cinnamon", layer: "heart", onset: 28, peak: 90, fade: 230 },
      { name: "Chinese Black Tea", layer: "base", onset: 85, peak: 220, fade: 580 },
      { name: "Ambroxan", layer: "base", onset: 90, peak: 240, fade: 600 },
      { name: "Guaiac Wood", layer: "base", onset: 95, peak: 245, fade: 580 },
      { name: "Olibanum", layer: "base", onset: 100, peak: 250, fade: 600 },
    ],
    sizes: PRICES,
    badges: ["Best Seller"],
  },
  {
    slug: "visionary",
    name: "Visionary",
    code: "TB-04",
    subtitle: "Clean, Segar & Menenangkan",
    category: "pria",
    family: "Aquatic Citrus Marine",
    vibes: ["fresh"],
    juice: "#3898b8",
    atmosphere: { label: "percikan air biru jernih dan es kristal di siang cerah", from: "#3898b8", to: "#0b2530" },
    story:
      "Fokus, bersih, dan menenangkan sepanjang hari. Sentuhan leci, jeruk mandarin, dan teratai membuka gelombang aroma laut dan kayu rosewood Brasil yang ditutup lembut oleh tonka bean serta musk, menemani rutinitas kerja hingga santai siang hari.",
    longevity: [6, 8],
    sillage: "Sedang",
    occasions: ["Kerja Harian", "Kuliah", "Aktivitas Santai Siang Hari"],
    notes: [
      { name: "Litchi", layer: "top", onset: 0, peak: 9, fade: 38 },
      { name: "Mandarin Orange", layer: "top", onset: 0, peak: 8, fade: 35 },
      { name: "Lotus", layer: "top", onset: 0, peak: 11, fade: 42 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 40 },
      { name: "Sea Notes", layer: "heart", onset: 20, peak: 75, fade: 210 },
      { name: "Orange", layer: "heart", onset: 22, peak: 70, fade: 190 },
      { name: "Brazilian Rosewood", layer: "heart", onset: 28, peak: 88, fade: 225 },
      { name: "Tonka Bean", layer: "base", onset: 85, peak: 215, fade: 480 },
      { name: "Amber", layer: "base", onset: 90, peak: 225, fade: 480 },
      { name: "Musk", layer: "base", onset: 88, peak: 220, fade: 480 },
      { name: "Benzoin", layer: "base", onset: 95, peak: 230, fade: 460 },
    ],
    sizes: PRICES,
    badges: [],
  },
  {
    slug: "ultra",
    name: "Ultra",
    code: "TB-05",
    subtitle: "Seductive, Manis & Sangat Menggoda",
    category: "pria",
    family: "Sweet Amber Spicy",
    vibes: ["sweet", "dark"],
    juice: "#d49a38",
    atmosphere: { label: "kabut semprotan emas di antara bebatuan malam gelap", from: "#d49a38", to: "#2b1c08" },
    story:
      "Dirancang untuk memikat perhatian sejak langkah pertama memasuki ruangan. Kontras segar buah pir, mint, dan lavender yang melebur ke dalam hangatnya kayu manis, clary sage, serta black vanilla dan amber menciptakan jejak manis yang sangat menggoda sepanjang malam.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Malam Hari", "Night Out", "Pesta", "Kencan Romantis"],
    notes: [
      { name: "Pear", layer: "top", onset: 0, peak: 10, fade: 40 },
      { name: "Lavender", layer: "top", onset: 0, peak: 12, fade: 45 },
      { name: "Mint", layer: "top", onset: 0, peak: 8, fade: 32 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 9, fade: 36 },
      { name: "Cinnamon", layer: "heart", onset: 24, peak: 88, fade: 235 },
      { name: "Clary Sage", layer: "heart", onset: 26, peak: 92, fade: 230 },
      { name: "Caraway", layer: "heart", onset: 30, peak: 95, fade: 220 },
      { name: "Black Vanilla", layer: "base", onset: 90, peak: 245, fade: 720 },
      { name: "Amber", layer: "base", onset: 95, peak: 255, fade: 720 },
      { name: "Cedarwood", layer: "base", onset: 92, peak: 240, fade: 690 },
    ],
    sizes: PRICES,
    badges: ["Night Out"],
  },
  {
    slug: "night-shift",
    name: "Night Shift",
    code: "TB-06",
    subtitle: "High Energy, Smoky-Fruity & Rebellious",
    category: "pria",
    family: "Smoky Fruity Nightlife",
    vibes: ["sweet", "dark"],
    juice: "#9b3ec8",
    atmosphere: { label: "jaket kulit hitam di bawah sorot neon ungu malam hari", from: "#9b3ec8", to: "#1c0d26" },
    story:
      "Malam adalah panggung tempatmu beraksi. Ledakan nanas, apel hijau, dan mandarin yang berpadu dengan karakter smoky-fruity modern menghadirkan energi tinggi dan daya tarik pemberontak untuk pesta malam hingga clubbing.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Pesta Malam", "Hangout Seru", "Clubbing"],
    notes: [
      { name: "Pineapple", layer: "top", onset: 0, peak: 10, fade: 45 },
      { name: "Green Apple", layer: "top", onset: 0, peak: 9, fade: 40 },
      { name: "Mandarin", layer: "top", onset: 0, peak: 8, fade: 36 },
      { name: "Cedarwood", layer: "heart", onset: 24, peak: 85, fade: 225 },
      { name: "Oakmoss", layer: "heart", onset: 28, peak: 92, fade: 240 },
      { name: "Vanilla", layer: "heart", onset: 30, peak: 98, fade: 250 },
      { name: "Ambergris", layer: "base", onset: 92, peak: 245, fade: 720 },
      { name: "Dry Woods", layer: "base", onset: 95, peak: 255, fade: 720 },
      { name: "Caramel", layer: "base", onset: 90, peak: 240, fade: 700 },
      { name: "Musk", layer: "base", onset: 98, peak: 260, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Night Out", "Best Seller"],
  },
  {
    slug: "eclat",
    name: "Éclat",
    code: "TB-07",
    subtitle: "Super Fresh, Clean & Energizing",
    category: "pria",
    family: "Fresh Fruity Aquatic",
    vibes: ["fresh", "sweet"],
    juice: "#4ec5d4",
    atmosphere: { label: "pecahan es kristal dan percikan air dingin yang menyegarkan", from: "#4ec5d4", to: "#0c2a33" },
    story:
      "Sensasi dingin yang membangkitkan energi di tengah cuaca paling terik. Apel beku, bergamot, dan daun mint membuka kesegaran bersih yang diperkaya buah plum, kapulaga, serta kayu apung dan amber.",
    longevity: [7, 10],
    sillage: "Kuat",
    occasions: ["Casual", "Outdoor", "Olahraga", "Cuaca Panas"],
    notes: [
      { name: "Frozen Apple", layer: "top", onset: 0, peak: 9, fade: 40 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 38 },
      { name: "Mint", layer: "top", onset: 0, peak: 7, fade: 32 },
      { name: "Plum", layer: "heart", onset: 22, peak: 80, fade: 210 },
      { name: "Orange Blossom", layer: "heart", onset: 25, peak: 85, fade: 220 },
      { name: "Cardamom", layer: "heart", onset: 28, peak: 90, fade: 230 },
      { name: "Amber", layer: "base", onset: 88, peak: 225, fade: 580 },
      { name: "Musk", layer: "base", onset: 90, peak: 235, fade: 600 },
      { name: "Driftwood", layer: "base", onset: 92, peak: 240, fade: 580 },
    ],
    sizes: PRICES,
    badges: [],
  },
  {
    slug: "midnight-tide",
    name: "Midnight Tide",
    code: "TB-08",
    subtitle: "Dark Aquatic, Misterius & Maskulin Klasik",
    category: "pria",
    family: "Dark Aquatic Mineral",
    vibes: ["fresh", "dark", "woody"],
    juice: "#3b6b8c",
    atmosphere: { label: "karang vulkanik hitam di tengah deburan ombak malam", from: "#3b6b8c", to: "#0b1824" },
    story:
      "Tenang, dalam, dan berwibawa layaknya samudra di malam hari. Hembusan angin laut dan bergamot bertemu herba aromatik rosemary, sage, serta asap dupa dan mineral gelap yang menegaskan kematangan pria klasik.",
    longevity: [8, 11],
    sillage: "Kuat",
    occasions: ["Pertemuan Formal", "Acara Malam", "Pria Dewasa/Wibawa"],
    notes: [
      { name: "Sea Notes", layer: "top", onset: 0, peak: 10, fade: 42 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 9, fade: 36 },
      { name: "Marine Accents", layer: "top", onset: 0, peak: 11, fade: 45 },
      { name: "Rosemary", layer: "heart", onset: 24, peak: 82, fade: 215 },
      { name: "Sage", layer: "heart", onset: 26, peak: 88, fade: 225 },
      { name: "Geranium", layer: "heart", onset: 28, peak: 90, fade: 220 },
      { name: "Incense", layer: "base", onset: 92, peak: 245, fade: 660 },
      { name: "Patchouli", layer: "base", onset: 95, peak: 250, fade: 660 },
      { name: "Mineral Notes", layer: "base", onset: 90, peak: 240, fade: 640 },
    ],
    sizes: PRICES,
    badges: ["Signature"],
  },
  {
    slug: "voyage",
    name: "Voyage",
    code: "TB-09",
    subtitle: "Sparkling, Mewah & Berkilau",
    category: "pria",
    family: "Sparkling Citrus Woody",
    vibes: ["fresh", "woody"],
    juice: "#68a357",
    atmosphere: { label: "batu sungai berlumut dengan grapefruit segar dan rimpang jahe", from: "#68a357", to: "#162614" },
    story:
      "Kilau kesegaran mewah yang langsung mencuri perhatian di setiap perayaan. Grapefruit yang berbinar, bergamot, jahe, dan davana mengalir ke jantung bunga magnolia serta melati, lalu menetap anggun di atas powdery musk, cedarwood, dan vetiver.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Acara Spesial", "Dinner Mewah", "Semi-Formal"],
    notes: [
      { name: "Grapefruit", layer: "top", onset: 0, peak: 9, fade: 40 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 10, fade: 38 },
      { name: "Ginger", layer: "top", onset: 0, peak: 11, fade: 42 },
      { name: "Davana", layer: "top", onset: 0, peak: 12, fade: 45 },
      { name: "Magnolia", layer: "heart", onset: 24, peak: 82, fade: 220 },
      { name: "Jasmine", layer: "heart", onset: 26, peak: 88, fade: 230 },
      { name: "Nutmeg", layer: "heart", onset: 28, peak: 92, fade: 235 },
      { name: "Powdery Musk", layer: "base", onset: 90, peak: 240, fade: 700 },
      { name: "Cedarwood", layer: "base", onset: 92, peak: 245, fade: 720 },
      { name: "Vetiver", layer: "base", onset: 95, peak: 250, fade: 700 },
      { name: "Patchouli", layer: "base", onset: 98, peak: 255, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Signature"],
  },
  {
    slug: "muse",
    name: "Muse",
    code: "TB-10",
    subtitle: "Feminin, Radiant & Anggun Modern",
    category: "wanita",
    family: "Radiant White Floral",
    vibes: ["floral", "sweet"],
    juice: "#d86b98",
    atmosphere: { label: "hamparan tuberose dan melati putih di bawah cahaya pagi", from: "#d86b98", to: "#2e1622" },
    story:
      "Pancaran keanggunan modern yang cerah dan memikat. Buket orange blossom dan bergamot membuka keharuman tuberose serta melati India yang mewah, berpadu lembut dengan vanila Madagaskar, white musk, dan kayu cedar.",
    longevity: [7, 10],
    sillage: "Sedang",
    occasions: ["Kerja", "Hangout Cantik", "Kencan Kasual"],
    notes: [
      { name: "Orange Blossom", layer: "top", onset: 0, peak: 10, fade: 42 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 9, fade: 36 },
      { name: "Tuberose", layer: "heart", onset: 24, peak: 88, fade: 240 },
      { name: "Indian Jasmine", layer: "heart", onset: 26, peak: 92, fade: 245 },
      { name: "Madagascar Vanilla", layer: "base", onset: 90, peak: 235, fade: 600 },
      { name: "White Musk", layer: "base", onset: 92, peak: 240, fade: 600 },
      { name: "Cedarwood", layer: "base", onset: 95, peak: 245, fade: 580 },
    ],
    sizes: PRICES,
    badges: ["Signature"],
  },
  {
    slug: "reve",
    name: "Rêve",
    code: "TB-11",
    subtitle: "Romantic, Dreamy & Floral Mawar",
    category: "wanita",
    family: "Rose White Floral",
    vibes: ["floral"],
    juice: "#d97254",
    atmosphere: { label: "mawar mekar dan bunga putih dalam rona cahaya hangat", from: "#d97254", to: "#2e1a14" },
    story:
      "Romantis dan membuai layaknya mimpi indah di siang maupun malam hari. Kelopak mawar segar dan bergamot menyatu dengan buket bunga putih dan mawar mekar, dibalut kehangatan vanila lembut, white musk, dan cedar.",
    longevity: [7, 10],
    sillage: "Sedang",
    occasions: ["Kencan Romantis", "Acara Semi-Formal", "Siang/Malam"],
    notes: [
      { name: "Fresh Rose Petals", layer: "top", onset: 0, peak: 9, fade: 40 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 8, fade: 36 },
      { name: "Mixed White Florals", layer: "heart", onset: 24, peak: 88, fade: 235 },
      { name: "Blooming Rose", layer: "heart", onset: 26, peak: 95, fade: 245 },
      { name: "Soft Vanilla", layer: "base", onset: 90, peak: 235, fade: 600 },
      { name: "White Musk", layer: "base", onset: 92, peak: 240, fade: 600 },
      { name: "Cedar", layer: "base", onset: 95, peak: 245, fade: 580 },
    ],
    sizes: PRICES,
    badges: ["Best Seller", "Signature"],
  },
  {
    slug: "lune",
    name: "Lune",
    code: "TB-12",
    subtitle: "Sweet, Sensual, Flirty & Addictive",
    category: "wanita",
    family: "Fruity Floral Praline",
    vibes: ["sweet", "floral"],
    juice: "#a8426b",
    atmosphere: { label: "beludru merah anggur dan mutiara di bawah cahaya purnama", from: "#a8426b", to: "#240d18" },
    story:
      "Manis, sensual, dan meninggalkan jejak yang sulit dilupakan. Liqueur raspberry yang menggoda berpadu dengan kelopak black peony yang elegan dan lelehan praline manis, diciptakan untuk malam penuh pesona.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Malam Hari", "Party", "Kencan Intim"],
    notes: [
      { name: "Raspberry Liqueur", layer: "top", onset: 0, peak: 11, fade: 45 },
      { name: "Black Peony", layer: "heart", onset: 25, peak: 92, fade: 240 },
      { name: "Praline", layer: "base", onset: 92, peak: 245, fade: 720 },
      { name: "Sweet Accords", layer: "base", onset: 95, peak: 255, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Best Seller"],
  },
  {
    slug: "twist",
    name: "Twist",
    code: "TB-13",
    subtitle: "Playful, Enchanting & Manis Menyenangkan",
    category: "wanita",
    family: "Fruity Floral Sweet",
    vibes: ["sweet", "floral", "fresh"],
    juice: "#e57c9c",
    atmosphere: { label: "awan lembut merah muda dengan pita satin dan kupu-kupu", from: "#e57c9c", to: "#2e1520" },
    story:
      "Ceria, memikat, dan selalu membawa energi positif ke mana pun kamu melangkah. Perpaduan segar raspberry, blackberry, dan teh hijau bertemu bunga freesia, purple peony, serta hibiscus di atas kehangatan golden vanilla dan buah persik.",
    longevity: [6, 8],
    sillage: "Sedang",
    occasions: ["Aktivitas Sehari-hari", "Hangout Santai", "Day Out"],
    notes: [
      { name: "Raspberry", layer: "top", onset: 0, peak: 9, fade: 36 },
      { name: "Blackberry", layer: "top", onset: 0, peak: 10, fade: 38 },
      { name: "Green Tea", layer: "top", onset: 0, peak: 8, fade: 34 },
      { name: "Freesia", layer: "heart", onset: 22, peak: 78, fade: 195 },
      { name: "Purple Peony", layer: "heart", onset: 25, peak: 82, fade: 205 },
      { name: "Hibiscus", layer: "heart", onset: 28, peak: 85, fade: 210 },
      { name: "Golden Vanilla", layer: "base", onset: 85, peak: 210, fade: 480 },
      { name: "Warm Musk", layer: "base", onset: 88, peak: 215, fade: 480 },
      { name: "Peach", layer: "base", onset: 82, peak: 200, fade: 450 },
    ],
    sizes: PRICES,
    badges: ["Best Seller"],
  },
  {
    slug: "midnight-siren",
    name: "Midnight Siren",
    code: "TB-14",
    subtitle: "Bold, Sensual & Menggoda Perhatian",
    category: "wanita",
    family: "Warm Floral Tonka",
    vibes: ["sweet", "dark", "floral"],
    juice: "#c82878",
    atmosphere: { label: "kelopak mawar merah gelap di atas hamparan beludru hitam", from: "#c82878", to: "#260a18" },
    story:
      "Keseimbangan sempurna antara keberanian dan sensualitas tingkat tinggi. Almond dan kopi hitam berpadu dengan kemewahan tuberose serta jasmine sambac, ditutup kehangatan tonka bean, kakao, vanila, dan praline yang memikat setiap pasang mata.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Pesta Malam", "Acara Glamour", "Special Night Out"],
    notes: [
      { name: "Almond", layer: "top", onset: 0, peak: 10, fade: 42 },
      { name: "Coffee", layer: "top", onset: 0, peak: 12, fade: 48 },
      { name: "Bergamot", layer: "top", onset: 0, peak: 8, fade: 35 },
      { name: "Lemon", layer: "top", onset: 0, peak: 7, fade: 32 },
      { name: "Tuberose", layer: "heart", onset: 25, peak: 90, fade: 240 },
      { name: "Jasmine Sambac", layer: "heart", onset: 28, peak: 95, fade: 245 },
      { name: "Orange Blossom", layer: "heart", onset: 24, peak: 85, fade: 230 },
      { name: "Tonka Bean", layer: "base", onset: 92, peak: 245, fade: 720 },
      { name: "Cacao", layer: "base", onset: 95, peak: 250, fade: 700 },
      { name: "Vanilla", layer: "base", onset: 98, peak: 255, fade: 720 },
      { name: "Praline", layer: "base", onset: 95, peak: 250, fade: 710 },
      { name: "Patchouli", layer: "base", onset: 100, peak: 260, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Night Out"],
  },
  {
    slug: "secret-potion",
    name: "Secret Potion",
    code: "TB-15",
    subtitle: "Warm Gourmand, Glamour & Bikin Candu",
    category: "wanita",
    family: "Warm Gourmand Coffee",
    vibes: ["sweet", "dark"],
    juice: "#b82e52",
    atmosphere: { label: "pecahan kristal hitam dan pendar merah rubi di larut malam", from: "#b82e52", to: "#240912" },
    story:
      "Gelap, glamor, dan bikin candu sejak hirupan pertama. Buah pir dan lada merah muda membuka jalan bagi kopi hitam pekat, melati, dan bitter almond yang melebur ke dalam vanila hangat, nilam, serta kayu kasmir untuk malam yang tak terlupakan.",
    longevity: [8, 12],
    sillage: "Kuat",
    occasions: ["Cuaca Dingin/Malam Hari", "Hangout Malam", "Nightlife"],
    notes: [
      { name: "Pear", layer: "top", onset: 0, peak: 9, fade: 38 },
      { name: "Pink Pepper", layer: "top", onset: 0, peak: 10, fade: 40 },
      { name: "Orange Blossom", layer: "top", onset: 0, peak: 11, fade: 44 },
      { name: "Black Coffee", layer: "heart", onset: 24, peak: 90, fade: 245 },
      { name: "Jasmine", layer: "heart", onset: 26, peak: 85, fade: 230 },
      { name: "Bitter Almond", layer: "heart", onset: 28, peak: 92, fade: 235 },
      { name: "Licorice", layer: "heart", onset: 30, peak: 95, fade: 240 },
      { name: "Vanilla", layer: "base", onset: 92, peak: 250, fade: 720 },
      { name: "Patchouli", layer: "base", onset: 95, peak: 255, fade: 710 },
      { name: "Cedarwood", layer: "base", onset: 98, peak: 245, fade: 700 },
      { name: "Cashmere Wood", layer: "base", onset: 100, peak: 260, fade: 720 },
    ],
    sizes: PRICES,
    badges: ["Night Out", "Signature"],
  },
];

/** Varian yang tampil di Featured Scent of the Month (PRD 5.1) */
export const SEED_FEATURED: Record<Category, string> = {
  pria: "crown",
  wanita: "reve",
};

/**
 * Afinitas sifat tiap varian untuk Scent Profiler, diturunkan dari pemetaan
 * PRD 5.3. Dulu tertulis di lib/quiz.ts; sekarang hanya data awal tabel
 * product_traits, dan bobotnya diatur lewat form varian di panel admin.
 */
export const SEED_TRAITS: Record<string, Weights> = {
  crown: { elegant: 3, bold: 3, woody: 2 },
  ether: { elegant: 3, woody: 3, misterius: 2 },
  azur: { fresh: 3, sporty: 2 },
  visionary: { fresh: 3, sporty: 3 },
  ultra: { bold: 3, sweet: 3 },
  "night-shift": { bold: 2, sweet: 3, dark: 3 },
  eclat: { misterius: 2, fresh: 2, sweet: 2 },
  "midnight-tide": { misterius: 3, dark: 2, fresh: 1 },
  voyage: { elegant: 3, fresh: 3, woody: 1 },
  muse: { floral: 3, elegant: 2, fresh: 2 },
  twist: { fresh: 3, sweet: 2, floral: 2 },
  reve: { elegant: 3, floral: 3 },
  lune: { bold: 3, sweet: 3 },
  "midnight-siren": { bold: 3, sweet: 2, dark: 2 },
  "secret-potion": { misterius: 3, dark: 3, sweet: 2 },
};

/**
 * Galeri awal tiap varian, urut tampil: indeks 0 adalah foto utama.
 *
 * Nama berkas merujuk ke `public/products/`. Seed mencatatnya di product_media
 * sebagai `/products/<berkas>`, yaitu aset statis situs. Media yang ditambahkan
 * lewat panel admin masuk ke bucket product-photos. `npm run upload:photos`
 * memindahkan berkas bawaan ini ke bucket juga, kalau suatu saat diinginkan.
 */
export const SEED_MEDIA: Record<string, string[]> = {
  crown: ["crown.webp", "crown-2.webp", "crown-3.webp"],
  ether: ["ether.webp", "ether-2.webp", "ether-3.webp", "ether-4.webp"],
  azur: ["azur.webp", "azur-2.webp", "azur-3.mp4"],
  visionary: ["visionary.webp", "visionary-2.webp", "visionary-3.webp"],
  ultra: ["ultra.webp", "ultra-2.webp", "ultra-3.webp", "ultra-4.webp"],
  "night-shift": ["night-shift.webp", "night-shift-2.webp", "night-shift-3.webp", "night-shift-4.webp"],
  eclat: ["eclat.webp", "eclat-2.webp", "eclat-3.webp", "eclat-4.webp"],
  "midnight-tide": ["midnight-tide.webp", "midnight-tide-2.webp", "midnight-tide-3.webp"],
  voyage: ["voyage.webp", "voyage-2.webp", "voyage-3.webp"],
  muse: ["muse.webp", "muse-2.webp", "muse-3.webp", "muse-4.webp"],
  reve: ["reve.webp", "reve-2.webp", "reve-3.webp"],
  lune: ["lune.webp", "lune-2.webp", "lune-3.webp"],
  twist: ["twist.webp", "twist-2.webp", "twist-3.webp", "twist-4.webp"],
  "midnight-siren": [
    "midnight-siren.webp",
    "midnight-siren-2.webp",
    "midnight-siren-3.webp",
    "midnight-siren-4.webp",
  ],
  "secret-potion": [
    "secret-potion.webp",
    "secret-potion-2.webp",
    "secret-potion-3.webp",
    "secret-potion-4.webp",
  ],
};

/** Jenis media dari ekstensi berkasnya. */
export function mediaKindOf(file: string): ProductMedia["type"] {
  return /\.(mp4|webm)$/i.test(file) ? "video" : "image";
}
