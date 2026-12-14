export type MenuCategory = "Semua" | "Xiaolongbao" | "Pelengkap" | "Paket Bundling";

export type MenuComponent = { id: string; quantity: number };
export type ProductReview = {
  id: string;
  reviewer: string;
  rating: number;
  date: string;
  comment: string;
};

export type MenuItem = {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  portion: string;
  servingTip: string;
  price: number;
  normalPrice?: number;
  image: string;
  category: MenuCategory;
  badge?: string;
  accent?: "chili";
  isComingSoon?: boolean;
  components?: MenuComponent[];
  reviews: ProductReview[];
};

function makeReviews(entries: [string, 4 | 5, string, string][]): ProductReview[] {
  return entries.map(([reviewer, rating, date, comment], index) => ({
    id: `sample-${index + 1}`,
    reviewer,
    rating,
    date,
    comment,
  }));
}

export const menuItems: MenuItem[] = [
  {
    id: "ayam-original",
    name: "Xiaolongbao Ayam Original",
    subtitle: "5 pcs • kaldu gurih",
    description: "Xiaolongbao ayam kukus segar dengan kulit tipis lembut dan kaldu gurih hangat (5 pcs).",
    portion: "5 pcs / klakat kukus",
    servingTip: "Nikmati selagi hangat. Diamkan sebentar sebelum digigit karena kaldunya panas.",
    price: 15000,
    image: "/images/xlb-ayam-original-photo.png",
    category: "Xiaolongbao",
    badge: "Best Seller",
    reviews: makeReviews([
      ["Nadia Putri", 5, "8 Des 2026", "Kulitnya tipis dan lembut, kaldunya hangat gurih. Lima buah pas untuk camilan."],
      ["Rizky Maulana", 5, "7 Des 2026", "Dikukusnya fresh, kuah gurihnya terasa dan kulitnya tidak tebal."],
      ["Dewi Anggraini", 4, "6 Des 2026", "Enak dan masih hangat saat sampai. Saya suka tekstur kulitnya yang tipis."],
      ["Fajar Pratama", 5, "5 Des 2026", "Isian ayamnya juicy dengan kaldu yang savory, paling enak dimakan hangat."],
      ["Maya Safitri", 5, "4 Des 2026", "Porsinya pas, kulit lembut dan kaldunya gurih. Bakal pesan lagi."],
      ["Aditya Ramadhan", 4, "3 Des 2026", "Rasanya mantap, sedikit lebih nikmat kalau langsung disantap selagi panas."],
      ["Intan Permata", 5, "2 Des 2026", "Xiaolongbao favorit keluarga. Kulitnya tipis, kaldunya hangat dan tidak berlebihan."],
      ["Bagas Setiawan", 5, "1 Des 2026", "Lima pcs pas buat sarapan ringan. Ayam dan kuahnya terasa segar."],
      ["Laras Wulandari", 4, "30 Nov 2026", "Tekstur kulitnya lembut dan isiannya gurih. Pengiriman juga rapi."],
      ["Dimas Kurnia", 5, "29 Nov 2026", "Kaldu hangatnya enak banget, kulit tipisnya bikin tidak terasa berat."],
    ]),
  },
  {
    id: "ayam-pedas",
    name: "Xiaolongbao Ayam Pedas",
    subtitle: "Segera Hadir",
    description: "Xiaolongbao ayam kukus dengan racikan bumbu pedas gurih dan kuah kaldu hangat (5 pcs).",
    portion: "5 pcs / klakat kukus",
    servingTip: "Sajikan hangat dan nikmati bersama Chili Oil Ekstra untuk rasa pedas yang lebih mantap.",
    price: 15000,
    image: "/images/xlb-pedas-photo.png",
    category: "Xiaolongbao",
    badge: "COMING SOON",
    accent: "chili",
    isComingSoon: true,
    reviews: makeReviews([
      ["Rani Oktavia", 5, "8 Des 2026", "Pedas gurihnya pas, kulit tetap tipis dan kuah kaldunya hangat."],
      ["Yoga Prakoso", 5, "7 Des 2026", "Ada sensasi pedas tapi rasa ayam dan kaldunya tetap keluar."],
      ["Salsa Nabila", 4, "6 Des 2026", "Enak dan bumbunya meresap. Buat saya pedasnya sedang."],
      ["Ilham Fauzi", 5, "5 Des 2026", "Lima pcs cepat habis, pedas gurihnya cocok dicocol Chili Oil Ekstra."],
      ["Vina Maharani", 5, "4 Des 2026", "Kulit lembut, isian ayamnya hangat dan pedasnya bikin nagih."],
      ["Reza Firmansyah", 4, "3 Des 2026", "Rasa pedasnya seimbang, bukan cuma pedas saja. Porsinya pas."],
      ["Putri Amelia", 5, "2 Des 2026", "Kaldunya savory dan ada hangat pedas di akhir. Suka sekali."],
      ["Hendra Saputra", 5, "1 Des 2026", "Dikukus fresh, kulitnya tipis dan pedasnya mantap."],
      ["Nisa Aprilia", 4, "30 Nov 2026", "Bumbunya enak, cocok buat yang suka pedas ringan sampai sedang."],
      ["Arif Nugroho", 5, "29 Nov 2026", "Varian favorit saya. Isian gurih dengan kuah hangat dan pedas."],
    ]),
  },
  {
    id: "chili-oil",
    name: "Chili Oil Ekstra",
    subtitle: "Pelengkap • pedas aromatik",
    description: "Minyak cabai aromatik khas Ren Jia untuk cocolan Xiaolongbao.",
    portion: "1 cup saus",
    servingTip: "Tambahkan sedikit demi sedikit sesuai selera.",
    price: 3000,
    image: "/images/chili-oil-ekstra-photo.png",
    category: "Pelengkap",
    reviews: makeReviews([
      ["Tika Lestari", 5, "8 Des 2026", "Aroma cabainya wangi dan rasanya gurih, cocok untuk cocolan."],
      ["Rafi Hidayat", 5, "7 Des 2026", "Chili Oil Ekstra-nya harum, sedikit saja sudah menambah rasa."],
      ["Citra Melani", 4, "6 Des 2026", "Pedasnya cukup terasa dan aromanya enak. Pas untuk Xiaolongbao."],
      ["Bimo Santoso", 5, "5 Des 2026", "Aromatik dan gurih, kemasannya juga rapi."],
      ["Anisa Rahma", 5, "4 Des 2026", "Saus cabai favorit. Tidak menutupi rasa kaldu Xiaolongbao."],
      ["Doni Kurniawan", 4, "3 Des 2026", "Wangi cabainya kuat dan rasanya enak untuk tambahan."],
      ["Mega Puspita", 5, "2 Des 2026", "Porsinya pas, aromanya keluar dan pedasnya bikin makin lahap."],
      ["Taufik Akbar", 5, "1 Des 2026", "Chili Oil Ekstra khas yang aromatik. Saya pesan setiap kali beli xiaolongbao."],
      ["Nanda Kirana", 4, "30 Nov 2026", "Gurih dan wangi, bagi saya pedasnya pas kalau dipakai sedikit."],
      ["Wahyu Prasetyo", 5, "29 Nov 2026", "Aroma cabai dan bumbunya mantap, wajib jadi pelengkap."],
    ]),
  },
];

export const bundleItems: MenuItem[] = [
  {
    id: "bundle-ori-chili",
    name: "Bundling Ori + Chili Oil Ekstra",
    subtitle: "Hemat Rp 900 • Diskon 5%",
    description: "1x Xiaolongbao Ayam Original + 1x Chili Oil Ekstra spesial Ren Jia.",
    portion: "1 porsi + 1 cup saus",
    servingTip: "Cocolkan Xiaolongbao ke Chili Oil Ekstra sesuai selera.",
    price: 17100,
    normalPrice: 18000,
    image: "/images/bundle-ori-chili-photo.png",
    category: "Paket Bundling",
    badge: "Diskon 5%",
    components: [{ id: "ayam-original", quantity: 1 }, { id: "chili-oil", quantity: 1 }],
    reviews: makeReviews([
      ["Tika Lestari", 5, "8 Des 2026", "Originalnya gurih, Chili Oil Ekstra-nya aromatik dan cocok sekali."],
      ["Rafi Hidayat", 5, "7 Des 2026", "Paduan kaldu hangat dan minyak cabai wangi, lebih hemat juga."],
      ["Citra Melani", 4, "6 Des 2026", "Kulit xiaolongbao lembut, sausnya menambah aroma."],
      ["Bimo Santoso", 5, "5 Des 2026", "Menu lengkap dengan pelengkapnya, Chili Oil Ekstra cukup pedas dan gurih."],
      ["Anisa Rahma", 5, "4 Des 2026", "Originalnya lembut dan saus cabainya wangi."],
      ["Doni Kurniawan", 4, "3 Des 2026", "Porsi pas untuk makan sendiri, hemat dibanding beli terpisah."],
      ["Mega Puspita", 5, "2 Des 2026", "Kuahnya savory, dicocol saus jadi makin nikmat."],
      ["Taufik Akbar", 5, "1 Des 2026", "Chili Oil Ekstra khasnya wangi dan cocok dengan varian original."],
      ["Nanda Kirana", 4, "30 Nov 2026", "Saus aromatik dengan pedas yang enak, penyajian rapi."],
      ["Wahyu Prasetyo", 5, "29 Nov 2026", "Perpaduan favorit, kulit tipis dan kuah gurih."],
    ]),
  },
  {
    id: "bundle-family-3",
    name: "Paket 3 Sekeluarga (3 Porsi Original)",
    subtitle: "Hemat Rp 3.600 • Diskon 8%",
    description: "3x Xiaolongbao Ayam Original (15 pcs), cocok dinikmati bersama keluarga.",
    portion: "3 porsi original • 15 pcs",
    servingTip: "Sajikan hangat untuk dinikmati bersama keluarga.",
    price: 41400,
    normalPrice: 45000,
    image: "/images/bundle-family-3-photo.png",
    category: "Paket Bundling",
    badge: "Hemat 8%",
    components: [{ id: "ayam-original", quantity: 3 }],
    reviews: makeReviews([
      ["Nadia Putri", 5, "8 Des 2026", "Paket keluarga yang pas, semua porsinya hangat dan gurih."],
      ["Rizky Maulana", 5, "7 Des 2026", "Tiga porsi original praktis untuk makan bersama."],
      ["Dewi Anggraini", 4, "6 Des 2026", "Porsinya cukup untuk keluarga kecil dan diskonnya menarik."],
    ]),
  },
  {
    id: "bundle-value-5",
    name: "Paket Lebih Hemat 5 Porsi (5 Porsi Original)",
    subtitle: "Hemat Rp 9.000 • Diskon 12%",
    description: "5x Xiaolongbao Ayam Original (25 pcs) dengan diskon terbaik.",
    portion: "5 porsi original • 25 pcs",
    servingTip: "Pilihan hemat untuk dinikmati ramai-ramai.",
    price: 66000,
    normalPrice: 75000,
    image: "/images/bundle-value-5-photo.png",
    category: "Paket Bundling",
    badge: "Best Value 12%",
    components: [{ id: "ayam-original", quantity: 5 }],
    reviews: makeReviews([
      ["Maya Safitri", 5, "8 Des 2026", "Paketnya banyak, cocok untuk makan bersama."],
      ["Bagas Setiawan", 5, "7 Des 2026", "Nilai terbaik, lima porsi bisa dinikmati sekeluarga."],
      ["Laras Wulandari", 4, "6 Des 2026", "Datang hangat dan porsinya pas untuk acara keluarga."],
    ]),
  },
];

export const catalogItems = [...menuItems, ...bundleItems];

export type PriceLine = { id: string; quantity: number };
export type PriceBreakdown = {
  subtotal: number;
  discount: number;
  discountLabels: string[];
  tax: number;
  total: number;
};

const catalogById = new Map(catalogItems.map((item) => [item.id, item]));

export function calculateOrderPricing(lines: PriceLine[]): PriceBreakdown {
  const quantities = new Map<string, number>();
  let subtotal = 0;
  let discount = 0;
  const discountLabels: string[] = [];

  for (const line of lines) {
    const item = catalogById.get(line.id);
    if (!item || line.quantity <= 0) continue;

    subtotal += (item.normalPrice ?? item.price) * line.quantity;
    if (item.normalPrice !== undefined) {
      const itemDiscount = (item.normalPrice - item.price) * line.quantity;
      discount += itemDiscount;
      if (itemDiscount > 0) discountLabels.push(`${item.name} × ${line.quantity}`);
    } else {
      quantities.set(line.id, (quantities.get(line.id) ?? 0) + line.quantity);
    }
  }

  const manualBundles = bundleItems.flatMap((item) => {
    if (!item.components || item.components.length !== 2) return [];
    const [first, second] = item.components;
    return [{
      first: first.id,
      firstQuantity: first.quantity,
      second: second.id,
      secondQuantity: second.quantity,
      saving: (item.normalPrice ?? item.price) - item.price,
      label: `${item.name} (${item.badge})`,
    }];
  }).sort((left, right) => right.saving - left.saving);

  for (const bundle of manualBundles) {
    const matches = Math.min(
      Math.floor((quantities.get(bundle.first) ?? 0) / bundle.firstQuantity),
      Math.floor((quantities.get(bundle.second) ?? 0) / bundle.secondQuantity),
    );
    if (matches === 0) continue;
    discount += matches * bundle.saving;
    quantities.set(bundle.first, (quantities.get(bundle.first) ?? 0) - matches * bundle.firstQuantity);
    quantities.set(bundle.second, (quantities.get(bundle.second) ?? 0) - matches * bundle.secondQuantity);
    discountLabels.push(`${bundle.label} × ${matches}`);
  }

  const tax = Math.round((subtotal - discount) * 0.1);
  return {
    subtotal,
    discount,
    discountLabels,
    tax,
    total: subtotal - discount + tax,
  };
}

export const formatRupiah = (value: number) =>
  `Rp ${Math.max(0, value).toLocaleString("id-ID")}`;
