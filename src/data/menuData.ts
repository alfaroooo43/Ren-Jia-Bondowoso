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
    image: "/images/xlb-ayam.png",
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
    subtitle: "5 pcs • pedas gurih",
    description: "Xiaolongbao ayam kukus dengan racikan bumbu pedas gurih dan kuah kaldu hangat (5 pcs).",
    portion: "5 pcs / klakat kukus",
    servingTip: "Sajikan hangat dan nikmati bersama Chili Oil untuk rasa pedas yang lebih mantap.",
    price: 15000,
    image: "/images/xlb-ayam.png",
    category: "Xiaolongbao",
    badge: "Favorit Pedas",
    accent: "chili",
    reviews: makeReviews([
      ["Rani Oktavia", 5, "8 Des 2026", "Pedas gurihnya pas, kulit tetap tipis dan kuah kaldunya hangat."],
      ["Yoga Prakoso", 5, "7 Des 2026", "Ada sensasi pedas tapi rasa ayam dan kaldunya tetap keluar."],
      ["Salsa Nabila", 4, "6 Des 2026", "Enak dan bumbunya meresap. Buat saya pedasnya sedang."],
      ["Ilham Fauzi", 5, "5 Des 2026", "Lima pcs cepat habis, pedas gurihnya cocok dicocol Chili Oil."],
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
    name: "Chili Oil",
    subtitle: "Pelengkap • pedas aromatik",
    description: "Minyak cabai aromatik khas Ren Jia untuk cocolan Xiaolongbao.",
    portion: "1 cup saus",
    servingTip: "Tambahkan sedikit demi sedikit sesuai selera.",
    price: 3000,
    image: "/images/chili-oil.png",
    category: "Pelengkap",
    reviews: makeReviews([
      ["Tika Lestari", 5, "8 Des 2026", "Aroma cabainya wangi dan rasanya gurih, cocok untuk cocolan."],
      ["Rafi Hidayat", 5, "7 Des 2026", "Chili Oil-nya harum, sedikit saja sudah menambah rasa."],
      ["Citra Melani", 4, "6 Des 2026", "Pedasnya cukup terasa dan aromanya enak. Pas untuk Xiaolongbao."],
      ["Bimo Santoso", 5, "5 Des 2026", "Aromatik dan gurih, kemasannya juga rapi."],
      ["Anisa Rahma", 5, "4 Des 2026", "Saus cabai favorit. Tidak menutupi rasa kaldu Xiaolongbao."],
      ["Doni Kurniawan", 4, "3 Des 2026", "Wangi cabainya kuat dan rasanya enak untuk tambahan."],
      ["Mega Puspita", 5, "2 Des 2026", "Porsinya pas, aromanya keluar dan pedasnya bikin makin lahap."],
      ["Taufik Akbar", 5, "1 Des 2026", "Chili Oil khas yang aromatik. Saya pesan setiap kali beli xiaolongbao."],
      ["Nanda Kirana", 4, "30 Nov 2026", "Gurih dan wangi, bagi saya pedasnya pas kalau dipakai sedikit."],
      ["Wahyu Prasetyo", 5, "29 Nov 2026", "Aroma cabai dan bumbunya mantap, wajib jadi pelengkap."],
    ]),
  },
];

export const bundleItems: MenuItem[] = [
  {
    id: "bundle-duet-ayam",
    name: "Bundling Duet Ayam (Original + Pedas)",
    subtitle: "Hemat Rp 600 • Diskon 2%",
    description: "1x Xiaolongbao Ayam Original + 1x Xiaolongbao Ayam Pedas hangat.",
    portion: "2 porsi Xiaolongbao",
    servingTip: "Nikmati kedua varian selagi hangat.",
    price: 29400,
    normalPrice: 30000,
    image: "/images/xlb-ayam.png",
    category: "Paket Bundling",
    badge: "Diskon 2%",
    components: [{ id: "ayam-original", quantity: 1 }, { id: "ayam-pedas", quantity: 1 }],
    reviews: makeReviews([
      ["Nadia Putri", 5, "8 Des 2026", "Bisa berbagi dua rasa, kulitnya tipis dan sama-sama hangat."],
      ["Rizky Maulana", 5, "7 Des 2026", "Original gurih, pedasnya pas. Bundling-nya lebih hemat."],
      ["Dewi Anggraini", 4, "6 Des 2026", "Dua varian datang hangat dengan tekstur kulit lembut."],
      ["Fajar Pratama", 5, "5 Des 2026", "Pilihan enak untuk mencoba original dan pedas sekaligus."],
      ["Maya Safitri", 5, "4 Des 2026", "Kaldunya gurih dan variasi rasanya pas untuk berdua."],
      ["Aditya Ramadhan", 4, "3 Des 2026", "Porsinya pas dan diskonnya lumayan."],
      ["Intan Permata", 5, "2 Des 2026", "Dua-duanya fresh, kulit tipis, isiannya berkaldu."],
      ["Bagas Setiawan", 5, "1 Des 2026", "Bundling favorit keluarga, ada pilihan original dan pedas."],
      ["Laras Wulandari", 4, "30 Nov 2026", "Praktis untuk sharing dan semua masih hangat."],
      ["Dimas Kurnia", 5, "29 Nov 2026", "Rasa original dan pedasnya seimbang, pasti pesan lagi."],
    ]),
  },
  {
    id: "bundle-ori-chili",
    name: "Bundling Ori + Chili Oil",
    subtitle: "Hemat Rp 900 • Diskon 5%",
    description: "1x Xiaolongbao Ayam Original + 1x Chili Oil spesial Ren Jia.",
    portion: "1 porsi + 1 cup saus",
    servingTip: "Cocolkan Xiaolongbao ke Chili Oil sesuai selera.",
    price: 17100,
    normalPrice: 18000,
    image: "/images/chili-oil.png",
    category: "Paket Bundling",
    badge: "Diskon 5%",
    components: [{ id: "ayam-original", quantity: 1 }, { id: "chili-oil", quantity: 1 }],
    reviews: makeReviews([
      ["Tika Lestari", 5, "8 Des 2026", "Originalnya gurih, Chili Oil-nya aromatik dan cocok sekali."],
      ["Rafi Hidayat", 5, "7 Des 2026", "Paduan kaldu hangat dan minyak cabai wangi, lebih hemat juga."],
      ["Citra Melani", 4, "6 Des 2026", "Kulit xiaolongbao lembut, sausnya menambah aroma."],
      ["Bimo Santoso", 5, "5 Des 2026", "Menu lengkap dengan pelengkapnya, Chili Oil cukup pedas dan gurih."],
      ["Anisa Rahma", 5, "4 Des 2026", "Originalnya lembut dan saus cabainya wangi."],
      ["Doni Kurniawan", 4, "3 Des 2026", "Porsi pas untuk makan sendiri, hemat dibanding beli terpisah."],
      ["Mega Puspita", 5, "2 Des 2026", "Kuahnya savory, dicocol saus jadi makin nikmat."],
      ["Taufik Akbar", 5, "1 Des 2026", "Chili Oil khasnya wangi dan cocok dengan varian original."],
      ["Nanda Kirana", 4, "30 Nov 2026", "Saus aromatik dengan pedas yang enak, penyajian rapi."],
      ["Wahyu Prasetyo", 5, "29 Nov 2026", "Perpaduan favorit, kulit tipis dan kuah gurih."],
    ]),
  },
  {
    id: "bundle-pedas-chili",
    name: "Bundling Pedas + Chili Oil",
    subtitle: "Hemat Rp 900 • Diskon 5%",
    description: "1x Xiaolongbao Ayam Pedas + 1x Chili Oil spesial Ren Jia.",
    portion: "1 porsi + 1 cup saus",
    servingTip: "Nikmati rasa pedas gurih dengan Chili Oil aromatik.",
    price: 17100,
    normalPrice: 18000,
    image: "/images/chili-oil.png",
    category: "Paket Bundling",
    badge: "Diskon 5%",
    components: [{ id: "ayam-pedas", quantity: 1 }, { id: "chili-oil", quantity: 1 }],
    reviews: makeReviews([
      ["Rani Oktavia", 5, "8 Des 2026", "Pedas gurih dipadu Chili Oil yang wangi, pas buat pecinta pedas."],
      ["Yoga Prakoso", 5, "7 Des 2026", "Rasa pedasnya mantap dan sausnya aromatik."],
      ["Salsa Nabila", 4, "6 Des 2026", "Level pedasnya nyaman, Chili Oil bisa ditambah sesuai selera."],
      ["Ilham Fauzi", 5, "5 Des 2026", "Kulit lembut, kuah hangat dan cocolan cabainya pas."],
      ["Vina Maharani", 5, "4 Des 2026", "Dua lapis rasa pedas yang tetap gurih, enak disantap hangat."],
      ["Reza Firmansyah", 4, "3 Des 2026", "Bundle yang pas kalau suka pedas, sausnya wangi."],
      ["Putri Amelia", 5, "2 Des 2026", "Chili Oil aromatik, cocok sekali dengan isian ayam pedas."],
      ["Hendra Saputra", 5, "1 Des 2026", "Porsi pas dan diskon menarik. Datang masih hangat."],
      ["Nisa Aprilia", 4, "30 Nov 2026", "Pedasnya bisa diatur dari banyaknya Chili Oil."],
      ["Arif Nugroho", 5, "29 Nov 2026", "Favorit baru saya, rasa pedas dan gurihnya menyatu."],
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
  deliveryFee: number;
  total: number;
};

const catalogById = new Map(catalogItems.map((item) => [item.id, item]));

export function calculateOrderPricing(lines: PriceLine[], service: "Pickup" | "Delivery"): PriceBreakdown {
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
      second: second.id,
      saving: (item.normalPrice ?? item.price) - item.price,
      label: `${item.name} (${item.badge})`,
    }];
  }).sort((left, right) => right.saving - left.saving);

  for (const bundle of manualBundles) {
    const matches = Math.min(quantities.get(bundle.first) ?? 0, quantities.get(bundle.second) ?? 0);
    if (matches === 0) continue;
    discount += matches * bundle.saving;
    quantities.set(bundle.first, (quantities.get(bundle.first) ?? 0) - matches);
    quantities.set(bundle.second, (quantities.get(bundle.second) ?? 0) - matches);
    discountLabels.push(`${bundle.label} × ${matches}`);
  }

  const tax = Math.round((subtotal - discount) * 0.1);
  const deliveryFee = service === "Delivery" ? 7500 : 0;
  return {
    subtotal,
    discount,
    discountLabels,
    tax,
    deliveryFee,
    total: subtotal - discount + tax + deliveryFee,
  };
}

export function getStockComponents(id: string): MenuComponent[] {
  return catalogById.get(id)?.components ?? [{ id, quantity: 1 }];
}

export const formatRupiah = (value: number) =>
  `Rp ${Math.max(0, value).toLocaleString("id-ID")}`;
