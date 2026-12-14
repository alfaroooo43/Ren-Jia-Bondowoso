"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowLeft, Bell, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Copy, CreditCard, Flame,
  Gift, Home, Menu as MenuIcon, MessageCircle, Minus, Pencil, Plus, Search, ShoppingBag,
  ShoppingCart, Star, Trash2, UserRound, X,
} from "lucide-react";
import * as React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  calculateOrderPricing, catalogItems, formatRupiah, type MenuCategory, type MenuItem, type PriceBreakdown, type ProductReview,
} from "@/data/menuData";
import {
  attachStorageSync, DAILY_STOCK_LIMIT, generateRenJiaReply, getAvailableStock, getCartAvailableStock, useRenJiaStore, type BankName, type CustomerOrder,
  type CustomerReview, type NewConnectedPayment, type PaymentMethod, type UserSession, type WalletName,
} from "@/store/useRenJiaStore";
import TrackingIllustration from "@/components/TrackingIllustration";
import SplashScreen from "@/components/SplashScreen";
import ProductVisual from "@/components/ProductVisual";

type Screen = "auth" | "home" | "menu" | "cart" | "checkout" | "success" | "tracking" | "account" | "payments" | "reviews" | "help" | "review";
const categories: MenuCategory[] = ["Semua", "Xiaolongbao", "Pelengkap", "Paket Bundling"];
const walletProviders: WalletName[] = ["ShopeePay", "DANA", "GoPay", "LinkAja", "OVO"];
const bankProviders: BankName[] = ["BCA", "BRI", "BNI", "Mandiri"];
const homeBanners = [
  { eyebrow: "SIGNATURE FRESH STEAMED", title: "Xiaolongbao Ayam Original", description: "Hangat Langsung dari Kukusan", image: "/images/xlb-ayam-original-photo.png", alt: "Lima Xiaolongbao ayam original di kukusan bambu" },
  { eyebrow: "COMING SOON", title: "Xiaolongbao Ayam Pedas", description: "Segera Hadir di Bondowoso!", image: "/images/xlb-pedas-photo.png", alt: "Lima Xiaolongbao ayam pedas di kukusan bambu" },
  { eyebrow: "PAKET HEMAT KELUARGA", title: "Paket 3 Sekeluarga & Paket Hemat 5 Porsi", description: "Diskon s/d 12%", image: "/images/bundle-family-3-photo.png", alt: "Tiga paket kukusan Xiaolongbao untuk keluarga" },
];
const productGridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: .08, delayChildren: .1 } },
};
const productCardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: .28 } },
};
const staggeredOptions = {
  hidden: {},
  visible: { transition: { staggerChildren: .12 } },
};
const staggeredOption = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: .3 } },
};
const paymentColors: Record<WalletName | BankName, string> = {
  ShopeePay: "#EE4D2D", DANA: "#118EEA", GoPay: "#00AED6", LinkAja: "#E11B22", OVO: "#4C3494",
  BCA: "#1768AC", BRI: "#00529C", BNI: "#F15A22", Mandiri: "#003D79",
};

function HeroBanner({ onExploreMenu }: { onExploreMenu: () => void }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const pointerStart = useRef<number | null>(null);
  const banner = homeBanners[currentSlide];

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((index) => (index + 1) % homeBanners.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, []);

  function finishSwipe(clientX: number) {
    if (pointerStart.current === null) return;
    const distance = clientX - pointerStart.current;
    pointerStart.current = null;
    if (Math.abs(distance) < 40) return;
    setCurrentSlide((index) => (index + (distance < 0 ? 1 : -1) + homeBanners.length) % homeBanners.length);
  }

  return (
    <div className="relative mb-5">
      <div
        role="region"
        aria-label={`Banner ${currentSlide + 1} dari ${homeBanners.length}: ${banner.title}. Geser untuk mengganti banner.`}
        onMouseDown={(event) => { pointerStart.current = event.clientX; }}
        onMouseUp={(event) => finishSwipe(event.clientX)}
        onTouchStart={(event) => { pointerStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => finishSwipe(event.changedTouches[0]?.clientX ?? 0)}
        className="relative h-[220px] w-full touch-pan-y overflow-hidden rounded-[20px] border border-gold bg-[#7A1315] text-white shadow-soft md:h-[280px]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={currentSlide} initial={{ x: 28, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -28, opacity: 0 }} transition={{ duration: .45, ease: "easeInOut" }} className="absolute inset-0">
            <Image src={banner.image} alt={banner.alt} fill priority={currentSlide === 0} draggable={false} className="object-cover object-left" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#7A1315] via-[#7A1315]/92 to-transparent" />
            <div className="relative z-10 ml-auto flex h-full max-w-[62%] flex-col justify-center px-4 pb-6 text-right md:max-w-[58%] md:px-10 md:pb-3">
              <span className="ml-auto w-fit rounded-full bg-gold px-3 py-1.5 text-[9px] font-extrabold tracking-wide text-maroon md:text-xs">{banner.eyebrow}</span>
              <p className="mt-3 font-serif text-[19px] font-bold leading-tight md:mt-5 md:text-4xl">{banner.title}</p>
              <p className="mt-2 text-[10px] text-white/85 md:mt-3 md:text-base">{banner.description}</p>
              <button type="button" onClick={onExploreMenu} className="ml-auto mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-gold md:mt-6 md:text-sm">Jelajahi menu <ChevronRight size={16} /></button>
            </div>
            <div className="steam absolute right-8 top-4 h-8 w-4 rounded-full border-l-2 border-white/25" /><div className="steam absolute right-14 top-2 h-8 w-4 rounded-full border-l-2 border-white/25" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute bottom-3 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/25 px-2 py-1.5">
          {homeBanners.map((item, index) => <button type="button" key={item.title} aria-label={`Pilih banner ${index + 1}`} aria-current={currentSlide === index ? "true" : undefined} onClick={() => setCurrentSlide(index)} className={`h-2.5 rounded-full transition-all ${currentSlide === index ? "w-5 bg-gold" : "w-2.5 bg-white/70"}`} />)}
        </div>
      </div>
    </div>
  );
}

const MemoizedHeroBanner = React.memo(HeroBanner);
function PaymentBrandBadge({ brand, compact = false }: { brand: WalletName | BankName; compact?: boolean }) {
  const isBank = bankProviders.includes(brand as BankName);
  const marks: Record<WalletName | BankName, string> = {
    ShopeePay: "SPay", DANA: "DANA", GoPay: "GoPay", LinkAja: "LinkAja", OVO: "OVO",
    BCA: "BCA", BRI: "BRI", BNI: "BNI", Mandiri: "MANDIRI",
  };
  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden rounded-lg border border-white/15 p-1 text-white shadow-sm ${compact ? "h-7 w-9" : "h-9 w-12"}`} style={{ backgroundColor: paymentColors[brand] }}>
      <svg viewBox="0 0 64 40" className="h-full w-full" role="img" aria-label={`${brand} ${isBank ? "bank" : "e-wallet"}`}>
        <rect x="1" y="1" width="62" height="38" rx="8" fill="white" fillOpacity=".08" stroke="white" strokeOpacity=".3" />
        {isBank
          ? <g fill="none" stroke="white" strokeWidth="1.7" strokeLinejoin="round"><path d="M7 16 15 9l8 7v2H7v-2Zm2 4v7m5-7v7m5-7v7M6 29h19M6 32h19" /><path d="M32 13h25v15H32zM32 18h25M36 24h7" /></g>
          : <g fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 15h18v14H7zM10 15v-3h12v3M10 20h12M35 13h21v16H35zM35 18h21M40 24h6" /><circle cx="18" cy="24" r="1" fill="white" stroke="none" /></g>}
        <text x="44" y="37" textAnchor="middle" fill="white" fontSize={brand === "LinkAja" || brand === "Mandiri" ? 5 : 6} fontWeight="800">{marks[brand]}</text>
      </svg>
    </span>
  );
}
function PaymentBrandGroup({ brands }: { brands: (WalletName | BankName)[] }) {
  return <span className="flex shrink-0 items-center -space-x-1.5">{brands.map((brand) => <PaymentBrandBadge key={brand} brand={brand} compact />)}</span>;
}

function reviewDateTimestamp(date: string) {
  const match = /^(\d{1,2})\s+([^\s]+)\s+(\d{4})$/.exec(date);
  if (!match) return Date.parse(date) || 0;
  const months: Record<string, number> = {
    Jan: 0, Feb: 1, Mar: 2, Apr: 3, Mei: 4, Jun: 5,
    Jul: 6, Agu: 7, Sep: 8, Okt: 9, Nov: 10, Des: 11,
  };
  return new Date(Number(match[3]), months[match[2]] ?? 0, Number(match[1])).getTime();
}

function ProductReviewsSection({ item, customerReviews }: { item: MenuItem; customerReviews: CustomerReview[] }) {
  const [expanded, setExpanded] = useState(false);
  const reviews = [
    ...item.reviews.map((review) => ({ ...review, createdAt: reviewDateTimestamp(review.date), reply: undefined, replyAt: undefined })),
    ...customerReviews.filter((review) => review.productId === item.id).map((review) => ({
      id: review.id,
      reviewer: review.reviewerName,
      rating: review.rating,
      date: new Date(review.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      comment: review.comment || "Pengalaman yang menyenangkan!",
      createdAt: review.createdAt,
      reply: review.reply,
      replyAt: review.replyAt,
    })),
  ].sort((left, right) => right.createdAt - left.createdAt);
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return (
    <section className="mt-7 border-t border-[#eee2d5] pt-5">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="text-base font-extrabold text-espresso">Ulasan Pembeli (10+)</h3><p className="mt-1 text-[10px] text-muted">Pengalaman pelanggan Ren Jia</p></div>
        <span className="shrink-0 rounded-full bg-[#fff4d7] px-3 py-1.5 text-xs font-extrabold text-[#8b6400]">★ {average.toFixed(1)} <small className="font-semibold">({reviews.length} ulasan)</small></span>
      </div>
      <div className={`mt-3 space-y-2 pr-1 ${expanded ? "max-h-64 overflow-y-auto" : ""}`}>
        {reviews.map((review, index) => <article key={review.id} className={`rounded-xl border border-[#eee5da] bg-white p-3 ${!expanded && index === 2 ? "md:hidden" : !expanded && index > 2 ? "hidden" : ""}`}>
          <div className="flex items-center justify-between gap-2"><b className="truncate text-[10px]">{review.reviewer}</b><span className="shrink-0 text-[10px] text-gold">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span></div>
          <p className="mt-1 text-[10px] leading-relaxed text-espresso">{review.comment}</p>
          <small className="mt-1 block text-[9px] text-muted">{review.date}</small>
          {review.reply
            ? <motion.div initial={{ opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="mt-2 rounded-lg border border-gold/50 bg-[#fff9e9] p-2 text-[9px]">
                <b className="text-maroon">Balasan dari Ren Jia Bondowoso</b><p className="mt-1 leading-relaxed text-espresso">{review.reply}</p>
              </motion.div>
            : review.replyAt
              ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#f6efe5] px-2.5 py-1.5 text-[9px] text-muted">
                  <span className="flex gap-0.5"><i className="h-1 w-1 animate-bounce rounded-full bg-gold" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:120ms]" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:240ms]" /></span>Ren Jia Bondowoso sedang mengetik balasan...
                </motion.div>
              : null}
        </article>)}
      </div>
      <button onClick={() => setExpanded((current) => !current)} className="mt-3 w-full rounded-xl border border-gold bg-white px-3 py-2.5 text-xs font-bold text-maroon">
        {expanded ? "Tutup Daftar Ulasan" : "Lihat Selengkapnya (Semua Ulasan)"}
      </button>
    </section>
  );
}

type ProductDetailModalProps = {
  product: MenuItem;
  quantity: number;
  note: string;
  customerReviews: CustomerReview[];
  onQuantityChange: (quantity: number) => void;
  onNoteChange: (note: string) => void;
  onClose: () => void;
  onAdd: (product: MenuItem, quantity: number, note: string, buyNow: boolean) => void;
};

const ProductDetailModal = React.memo(function ProductDetailModal({
  product,
  quantity,
  note,
  customerReviews,
  onQuantityChange,
  onNoteChange,
  onClose,
  onAdd,
}: ProductDetailModalProps) {
  const cartQuantity = useRenJiaStore((state) => state.cart[product.id] ?? 0);
  const rawStock = useRenJiaStore((state) => state.stock[product.id] ?? 0);
  const addableStock = getAvailableStock({ [product.id]: rawStock }, product.id);
  const availableStock = cartQuantity + addableStock;
  const outOfStock = availableStock === 0;
  const disabled = product.isComingSoon || outOfStock || quantity > addableStock;

  return (
    <AnimatePresence>
      <motion.div key="product-detail-overlay" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 lg:items-center lg:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.section role="dialog" aria-modal="true" aria-labelledby="product-detail-title" onClick={(event) => event.stopPropagation()} initial={{ y: 80, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 70, opacity: 0, scale: .98 }} transition={{ type: "spring", damping: 27, stiffness: 260 }} className="relative max-h-[92dvh] w-full max-w-4xl overflow-auto rounded-t-[28px] bg-card shadow-2xl lg:grid lg:grid-cols-2 lg:rounded-3xl">
          <button type="button" aria-label="Tutup detail produk" onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-espresso shadow"><X size={19} /></button>
          <div className="relative h-56 shrink-0 overflow-hidden lg:h-full lg:min-h-[560px]"><ProductVisual product={product} fit="contain" sizes="(max-width: 1023px) 100vw, 50vw" />{product.badge && <span className={`absolute bottom-4 left-4 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${product.category === "Paket Bundling" ? "border border-gold bg-gold text-maroon" : product.accent === "chili" ? "border border-[#f3b77b]/70 bg-[#9a4328] text-white" : "bg-gold text-maroon"}`}>{product.accent === "chili" && <Flame size={13} className="text-[#ffd08a]" />}{product.badge}</span>}</div>
          <div className="p-5 sm:p-7 lg:flex lg:flex-col lg:justify-center lg:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-maroon">{product.category}</p>
            <h2 id="product-detail-title" className="mt-1 text-2xl font-extrabold text-espresso">{product.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{product.description}</p>
            <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full border border-gold/60 bg-[#fff9e9] px-3 py-1.5 text-xs font-semibold text-maroon">{product.portion}</span><span className="rounded-full bg-[#f2ece4] px-3 py-1.5 text-xs text-muted">Dimasak saat dipesan</span></div>
            <p className={`mt-2 text-xs font-extrabold ${outOfStock ? "text-maroon" : availableStock <= 2 ? "text-[#b34a18]" : "text-active"}`}>{product.isComingSoon ? "Segera Hadir" : outOfStock ? "Stok Habis" : availableStock <= 2 ? `Sisa ${availableStock} Porsi!` : `Tersedia ${availableStock}/${DAILY_STOCK_LIMIT} hari ini`}</p>
            <div className="mt-4 rounded-xl bg-[#f7f1e8] p-3 text-xs leading-relaxed text-muted"><b className="text-espresso">Saran penyajian</b><p className="mt-1">{product.servingTip}</p></div>
            <div className="mt-5 flex items-center justify-between"><span className="flex flex-col"><b className="text-lg font-extrabold text-maroon">{formatRupiah(product.price * quantity)}</b>{product.normalPrice !== undefined && <del className="text-xs text-muted">{formatRupiah(product.normalPrice * quantity)}</del>}</span><div className="flex items-center gap-3 rounded-full border border-[#eadfd1] bg-white p-1"><button type="button" aria-label="Kurangi jumlah produk" onClick={() => onQuantityChange(Math.max(1, quantity - 1))} className="grid h-8 w-8 place-items-center rounded-full text-maroon"><Minus size={15} /></button><span className="min-w-4 text-center text-sm font-bold">{quantity}</span><button type="button" aria-label="Tambah jumlah produk" disabled={addableStock === 0 || quantity >= addableStock} onClick={() => onQuantityChange(Math.min(addableStock, quantity + 1))} className="grid h-8 w-8 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40"><Plus size={15} /></button></div></div>
            <label className="mt-4 block text-xs font-semibold text-espresso">Catatan pesanan<input value={note} onChange={(event) => onNoteChange(event.target.value)} placeholder="Contoh: Chili Oil Ekstra dipisah" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-xs outline-none focus:border-gold" /></label>
            <div className="mt-5 grid gap-2 sm:grid-cols-2"><motion.button type="button" disabled={disabled} whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => onAdd(product, quantity, note, false)} className="rounded-xl border border-maroon py-3 text-sm font-bold text-maroon disabled:cursor-not-allowed disabled:opacity-40">+ Tambah ke Keranjang</motion.button><motion.button type="button" disabled={disabled} whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => onAdd(product, quantity, note, true)} className="rounded-xl bg-maroon py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Beli Sekarang</motion.button></div>
            <ProductReviewsSection item={product} customerReviews={customerReviews} />
          </div>
        </motion.section>
      </motion.div>
    </AnimatePresence>
  );
});

function StorageSync() {
  useEffect(() => attachStorageSync(), []);
  return null;
}

function QtyControl({ quantity, onChange, maxReached = false }: { quantity: number; onChange: (value: number) => void; maxReached?: boolean }) {
  return (
    <div onClick={(event) => event.stopPropagation()} className="flex items-center gap-3 rounded-full border border-[#eadfd1] bg-white px-2 py-1">
      <button type="button" aria-label="Kurangi jumlah" className="grid h-7 w-7 place-items-center rounded-full text-maroon" onClick={(event) => { event.stopPropagation(); onChange(quantity - 1); }}><Minus size={14} /></button>
      <span className="min-w-3 text-center text-sm font-bold">{quantity}</span>
      <button type="button" aria-label="Tambah jumlah" disabled={maxReached} className="grid h-7 w-7 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40" onClick={(event) => { event.stopPropagation(); onChange(quantity + 1); }}><Plus size={14} /></button>
    </div>
  );
}

type ProductCardProps = {
  item: MenuItem;
  horizontal?: boolean;
  customerReviews: CustomerReview[];
  onOpen: (item: MenuItem) => void;
  onAdded: () => void;
};

const ProductCard = React.memo(function ProductCard({ item, horizontal = false, customerReviews, onOpen, onAdded }: ProductCardProps) {
  const quantity = useRenJiaStore((state) => state.cart[item.id] ?? 0);
  const rawStock = useRenJiaStore((state) => state.stock[item.id] ?? 0);
  const setQuantity = useRenJiaStore((state) => state.setQuantity);
  const available = getAvailableStock({ [item.id]: rawStock }, item.id);
  const cartLimit = available;
  const outOfStock = !item.isComingSoon && available === 0;
  const itemReviews = [
    ...item.reviews,
    ...customerReviews.filter((review) => review.productId === item.id),
  ];
  const average = itemReviews.reduce((sum, review) => sum + review.rating, 0) / itemReviews.length;

  return (
    <motion.article
      role={item.isComingSoon ? undefined : "button"}
      tabIndex={item.isComingSoon ? undefined : 0}
      variants={productCardVariants}
      whileHover={item.isComingSoon ? undefined : { y: -3 }}
      whileTap={item.isComingSoon ? undefined : { scale: .96 }}
      onClick={() => { if (!item.isComingSoon) onOpen(item); }}
      onKeyDown={(event) => { if (!item.isComingSoon && event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) onOpen(item); }}
      className={`overflow-hidden rounded-2xl border border-[#efe5d8] bg-card text-left shadow-[0_3px_14px_rgba(60,40,28,.045)] ${item.isComingSoon ? "cursor-not-allowed" : "cursor-pointer"} ${outOfStock ? "opacity-65" : ""} ${horizontal ? "flex min-h-[130px] md:flex-col" : ""}`}
    >
      <div className={`relative shrink-0 overflow-hidden ${horizontal ? "h-[130px] w-[128px] md:h-48 md:w-full" : "h-[150px] w-full"}`}>
        <ProductVisual product={item} priority={item.id === "ayam-original"} sizes="(max-width: 430px) 45vw, (max-width: 1023px) 30vw, 25vw" className="transition-transform duration-300 md:hover:scale-105" />
        {item.isComingSoon && <div className="absolute inset-0 grid place-items-center bg-[#FAF7F2]/90 p-3 text-center">
          <div className="w-full max-w-[190px]">
            <span className="inline-flex rounded-full border border-gold bg-maroon px-3 py-1 text-[9px] font-extrabold tracking-widest text-[#FAF7F2]">COMING SOON</span>
            <div className="mt-3 space-y-2"><div className="mx-auto h-2 w-3/4 animate-pulse rounded-full bg-gold/60" /><div className="mx-auto h-2 w-1/2 animate-pulse rounded-full bg-[#7A1315]/20 [animation-delay:150ms]" /></div>
            <p className="mt-2 text-[10px] font-bold text-maroon">Segera Hadir</p>
          </div>
        </div>}
        {item.badge && <span className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${item.category === "Paket Bundling" ? "border border-gold bg-gold text-maroon" : item.accent === "chili" ? "border border-[#f3b77b]/70 bg-[#9a4328] text-white" : "bg-maroon text-white"}`}>{item.accent === "chili" && <Flame size={10} className="text-[#ffd08a]" />}{item.badge}</span>}
        {!item.isComingSoon && !outOfStock && available <= 2 && <span className="absolute right-2 top-2 rounded-full bg-[#b34a18] px-2 py-1 text-[9px] font-extrabold text-white shadow">{`Sisa ${available} Porsi!`}</span>}
        {outOfStock && <span className="absolute inset-0 grid place-items-center bg-[#2B1E1A]/55 text-sm font-extrabold text-white">Stok Habis</span>}
      </div>
      <div className={`flex min-w-0 flex-1 flex-col justify-between p-3 ${horizontal ? "py-3 md:min-h-[135px]" : "min-h-[111px]"}`}>
        <div><h3 className="text-[13px] font-bold leading-tight text-espresso">{item.name}</h3><p className="mt-1 text-[10px] text-muted">{item.subtitle}</p><span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[9px] font-bold ${item.isComingSoon ? "bg-[#fff4d7] text-maroon" : available === 0 ? "bg-[#fbe8e6] text-maroon" : available <= 2 ? "bg-[#fff0e4] text-[#a84a1a]" : "bg-[#edf5e9] text-[#376b35]"}`}>{item.isComingSoon ? "Segera Hadir" : available === 0 ? "Stok Habis" : `Tersedia ${available}/${DAILY_STOCK_LIMIT} hari ini`}</span><span className="mt-1 ml-1 inline-flex items-center gap-1 rounded-full bg-[#fff4d7] px-2 py-0.5 text-[9px] font-bold text-[#866000]">★ {average.toFixed(1)} <span className="font-medium text-muted">({itemReviews.length} ulasan)</span></span></div>
        <div className="mt-3 flex items-center justify-between gap-1">
          <span className="flex flex-col"><b className="text-[13px] font-extrabold text-maroon">{formatRupiah(item.price)}</b>{item.normalPrice !== undefined && <del className="text-[9px] text-muted">{formatRupiah(item.normalPrice)}</del>}</span>
          {item.isComingSoon ? <button type="button" disabled className="rounded-full border border-gold bg-[#fff4d7] px-3 py-2 text-[10px] font-bold text-maroon">Segera Hadir</button> : quantity ? <QtyControl quantity={quantity} maxReached={quantity >= cartLimit} onChange={(value) => setQuantity(item.id, value)} /> : <button type="button" aria-label={`Tambah ${item.name}`} disabled={outOfStock || cartLimit === 0} onClick={(event) => { event.stopPropagation(); setQuantity(item.id, quantity + 1); onAdded(); }} className="grid h-8 w-8 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40"><Plus size={16} /></button>}
        </div>
      </div>
    </motion.article>
  );
});

function PricingBreakdownRows({ pricing, compact = false }: { pricing: PriceBreakdown; compact?: boolean }) {
  const labelClass = compact ? "text-[9px]" : "text-sm";
  const rowClass = compact ? "py-1" : "py-2";
  return (
    <motion.div variants={staggeredOptions} initial="hidden" animate="visible" className={`${compact ? "text-[9px]" : "text-sm"} text-muted`}>
      <motion.div variants={staggeredOption} className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Subtotal Produk</span><span>{formatRupiah(pricing.subtotal)}</span></motion.div>
      <motion.div variants={staggeredOption} className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Diskon Bundling{pricing.discountLabels.length > 0 && <small className="mt-0.5 block text-[8px] text-active">{pricing.discountLabels.join(" • ")}</small>}</span><span className={pricing.discount > 0 ? "font-bold text-active" : ""}>{pricing.discount > 0 ? `−${formatRupiah(pricing.discount)}` : formatRupiah(0)}</span></motion.div>
      <motion.div variants={staggeredOption} className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Pajak Pembelian (10%)</span><span>{formatRupiah(pricing.tax)}</span></motion.div>
      <motion.div variants={staggeredOption} className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Pengambilan di Outlet</span><span>Gratis</span></motion.div>
      <motion.div variants={staggeredOption} className={`mt-1 flex justify-between gap-3 border-t border-dashed border-[#dfd3c4] pt-3 font-extrabold text-espresso ${compact ? "text-[10px]" : "text-base"}`}><span>Total Pembayaran</span><span className="text-maroon">{formatRupiah(pricing.total)}</span></motion.div>
    </motion.div>
  );
}

function FloatingNavBar({ screen, setScreen, cartCount }: { screen: Screen; setScreen: (screen: Screen) => void; cartCount: number }) {
  const tabs = [
    { screen: "home" as const, label: "Beranda", Icon: Home },
    { screen: "menu" as const, label: "Menu", Icon: MenuIcon },
    { screen: "tracking" as const, label: "Pesanan", Icon: Clock3 },
    { screen: "account" as const, label: "Akun", Icon: UserRound },
  ];
  return (
    <nav aria-label="Navigasi utama" className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-32px)] max-w-[398px] -translate-x-1/2 items-center justify-between rounded-[25px] border border-[#f0e9df] bg-[#fffdf9] px-2 pb-2 pt-2 shadow-[0_8px_28px_rgba(47,30,22,.15)] lg:hidden">
      {tabs.slice(0, 2).map(({ screen: tab, label, Icon }) => (
        <button key={tab} aria-current={screen === tab ? "page" : undefined} className={`relative flex h-12 w-14 flex-col items-center justify-center gap-1 rounded-full text-[10px] ${screen === tab ? "font-bold text-maroon" : "text-muted"}`} onClick={() => setScreen(tab)}>
          {screen === tab && <motion.span layoutId="activeBottomTabIndicator" className="absolute inset-0 rounded-full bg-[#f5ecdf]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="relative z-10 flex flex-col items-center gap-1"><Icon size={18} />{label}</span>
        </button>
      ))}
      <button aria-label={`Pesan${cartCount > 0 ? `, ${cartCount} item` : ""}`} className="-mt-7 grid h-[58px] w-[58px] shrink-0 place-items-center rounded-full border-[3px] border-gold bg-maroon text-[10px] font-bold text-white shadow-md" onClick={() => setScreen("cart")}><span className="flex flex-col items-center"><ShoppingBag size={20} /><span>Pesan{cartCount > 0 ? ` · ${cartCount}` : ""}</span></span></button>
      {tabs.slice(2).map(({ screen: tab, label, Icon }) => (
        <button key={tab} aria-current={screen === tab ? "page" : undefined} className={`relative flex h-12 w-14 flex-col items-center justify-center gap-1 rounded-full text-[10px] ${screen === tab ? "font-bold text-maroon" : "text-muted"}`} onClick={() => setScreen(tab)}>
          {screen === tab && <motion.span layoutId="activeBottomTabIndicator" className="absolute inset-0 rounded-full bg-[#f5ecdf]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <span className="relative z-10 flex flex-col items-center gap-1"><Icon size={18} />{label}</span>
        </button>
      ))}
    </nav>
  );
}

function DesktopNav({ screen, setScreen, cartCount, userName, unread, onNotifications }: {
  screen: Screen;
  setScreen: (screen: Screen) => void;
  cartCount: number;
  userName: string;
  unread: number;
  onNotifications: () => void;
}) {
  const links: { label: string; screen: Screen }[] = [
    { label: "Beranda", screen: "home" },
    { label: "Menu", screen: "menu" },
    { label: "Pesanan Saya", screen: "tracking" },
    { label: "Akun Saya", screen: "account" },
  ];
  return (
    <header className="sticky top-0 z-30 hidden border-b border-gold/30 bg-maroon text-white shadow-md lg:block">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center gap-8 px-6">
        <button onClick={() => setScreen("home")} className="flex shrink-0 items-center gap-3 text-left">
          <Image src="/images/logo-rj.png" width={46} height={46} alt="Logo Ren Jia Bondowoso" className="rounded-full border border-gold object-cover" />
          <span><b className="block text-base">Ren Jia Order</b><small className="text-[11px] text-[#f1dba0]">Bondowoso</small></span>
        </button>
        <nav className="flex flex-1 items-center justify-center gap-2">
          {links.map((link) => <button key={link.screen} onClick={() => setScreen(link.screen)} className={`rounded-full px-4 py-2 text-sm font-semibold ${screen === link.screen ? "bg-white/15 text-gold" : "text-white/85 hover:bg-white/10"}`}>{link.label}</button>)}
        </nav>
        <div className="flex shrink-0 items-center gap-3">
          <button onClick={onNotifications} aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-full border border-gold/70 text-gold"><Bell size={19} />{unread > 0 && <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-maroon">{unread}</span>}</button>
          <button onClick={() => setScreen("cart")} className="flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-sm font-semibold"><ShoppingCart size={17} />Keranjang{cartCount > 0 && <motion.span key={cartCount} initial={{ scale: .35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }} className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[10px] font-bold text-maroon">{cartCount}</motion.span>}</button>
          <button onClick={() => setScreen("account")} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-sm font-bold text-maroon">{userName.slice(0, 1).toUpperCase()}</span><span className="max-w-28 truncate text-xs font-semibold">{userName}</span></button>
        </div>
      </div>
    </header>
  );
}

function DesktopFooter({ setScreen }: { setScreen: (screen: Screen) => void }) {
  const links: { label: string; screen: Screen }[] = [
    { label: "Beranda", screen: "home" },
    { label: "Menu", screen: "menu" },
    { label: "Pesanan Saya", screen: "tracking" },
    { label: "Akun Saya", screen: "account" },
  ];
  return (
    <footer className="hidden border-t-2 border-gold bg-[#2B1E1A] text-white lg:block">
      <div className="mx-auto grid max-w-7xl gap-8 px-8 py-9 md:grid-cols-[1.2fr_1fr_1fr]">
        <div className="flex items-start gap-4">
          <Image src="/images/logo-rj.png" width={58} height={58} alt="Logo Ren Jia" className="rounded-full border-2 border-gold" />
          <div><h2 className="font-serif text-lg font-bold text-gold">Ren Jia Order • Bondowoso</h2><p className="mt-2 max-w-sm text-xs leading-relaxed text-white/70">Xiaolongbao hangat yang dibuat segar dengan sentuhan warisan kuliner Tionghoa.</p></div>
        </div>
        <div><h3 className="text-xs font-extrabold uppercase tracking-wider text-gold">Kunjungi Outlet</h3><p className="mt-3 text-xs leading-relaxed text-white/75">Jl. Ahmad Yani No. 45<br />Bondowoso, Jawa Timur</p><p className="mt-2 text-xs text-white/75">Setiap hari • 10.00 – 21.00 WIB</p></div>
        <div><h3 className="text-xs font-extrabold uppercase tracking-wider text-gold">Jelajahi Ren Jia</h3><nav className="mt-3 flex flex-wrap gap-x-4 gap-y-2">{links.map((link) => <button key={link.screen} onClick={() => setScreen(link.screen)} className="text-xs text-white/75 transition hover:text-gold">{link.label}</button>)}</nav></div>
      </div>
      <div className="border-t border-white/10 py-3 text-center text-[10px] text-white/50">© {new Date().getFullYear()} Ren Jia Order Bondowoso. Seluruh hak cipta dilindungi.</div>
    </footer>
  );
}

function AuthView({ onLogin }: { onLogin: (user: UserSession) => void }) {
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const username = name.trim();
    if (!username) {
      setNameError("Username wajib diisi.");
      return;
    }
    onLogin({ name: username, contact: "" });
  }
  function demoLogin() {
    setName("Alvaro Mahendra");
    onLogin({ name: "Alvaro Mahendra", contact: "" });
  }
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-40px)] w-full max-w-6xl items-center justify-center px-4 py-8 lg:min-h-[calc(100dvh-76px)] lg:px-8">
      <div className="grid w-full overflow-hidden rounded-[28px] border border-gold/50 bg-card shadow-2xl lg:min-h-[570px] lg:grid-cols-[.9fr_1.1fr]">
        <section className="relative flex min-h-52 flex-col items-center justify-center overflow-hidden bg-maroon px-7 py-8 text-center text-white lg:min-h-full">
          <span className="absolute -right-16 -top-20 h-56 w-56 rounded-full border border-gold/30" /><span className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-gold/20" />
          <Image src="/images/logo-rj.png" width={124} height={124} alt="Logo Ren Jia" className="relative rounded-full border-2 border-gold shadow-xl" />
          <h1 className="relative mt-5 font-serif text-2xl font-bold text-gold lg:text-3xl">Hangatnya selalu dirindukan</h1>
          <p className="relative mt-2 max-w-sm text-sm leading-relaxed text-white/75">Pesan xiaolongbao yang dikukus segar, langsung dari Ren Jia Bondowoso.</p>
        </section>
        <section className="px-5 py-7 sm:px-10 lg:flex lg:flex-col lg:justify-center lg:px-14">
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-maroon">Selamat datang</p><h2 className="mt-1 text-2xl font-extrabold text-espresso">Masuk ke Ren Jia</h2><p className="mt-1 text-sm text-muted">Masukkan username untuk mulai memesan.</p></div>
          <form onSubmit={submit} className="space-y-3">
            <label className="block text-xs font-semibold text-espresso">Username<input required value={name} onChange={(event) => { setName(event.target.value); setNameError(""); }} placeholder="Contoh: Alvaro Mahendra" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" /></label>
            {nameError && <p role="alert" className="text-xs font-semibold text-[#b3261e]">{nameError}</p>}
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} className="w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-md">Masuk Sekarang</motion.button>
          </form>
          <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={demoLogin} className="mt-4 w-full rounded-xl border border-gold bg-[#fff9e9] py-3 text-xs font-bold text-maroon">Masuk Cepat sebagai Alvaro Mahendra</motion.button>
          <p className="mt-4 text-center text-[10px] leading-relaxed text-muted">Dengan melanjutkan, kamu menyetujui ketentuan layanan Ren Jia Order.</p>
        </section>
      </div>
    </main>
  );
}

function CheckoutSlider({ total, onComplete, processing, resetKey }: { total: number; onComplete: () => void; processing: boolean; resetKey: number }) {
  const x = useMotionValue(0);
  const track = useRef<HTMLDivElement>(null);
  const finished = useRef(false);
  const fillWidth = useTransform(x, (value) => {
    const travel = Math.max(1, (track.current?.clientWidth ?? 350) - 60);
    return `${Math.min(100, Math.max(0, value / travel * 100))}%`;
  });
  const labelOpacity = useTransform(x, (value) => {
    const travel = Math.max(1, (track.current?.clientWidth ?? 350) - 60);
    const progress = Math.min(100, Math.max(0, value / travel * 100));
    return Math.max(.12, 1 - progress / 80);
  });

  useEffect(() => {
    if (resetKey === 0) return;
    x.set(0);
    finished.current = false;
  }, [resetKey, x]);

  return (
    <div ref={track} className="relative flex h-[58px] items-center overflow-hidden rounded-full border border-gold bg-maroon px-2">
      <motion.div data-swipe-fill className="swipe-fill pointer-events-none absolute inset-y-0 left-0 rounded-full" style={{ width: fillWidth }} />
      <motion.span data-swipe-label className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center pl-10 text-xs font-extrabold text-white sm:text-sm" style={{ opacity: labelOpacity }}>{processing ? "Memproses Pembayaran..." : `Geser untuk Bayar • ${formatRupiah(total)}`}</motion.span>
      <motion.button
        aria-label="Geser untuk membayar"
        disabled={processing}
        whileTap={{ scale: .94 }}
        className="z-10 grid h-11 w-11 cursor-grab touch-none select-none place-items-center rounded-full border-2 border-gold bg-[#fffdf9] text-maroon active:cursor-grabbing disabled:cursor-wait"
        drag="x"
        dragConstraints={track}
        dragElastic={0}
        dragMomentum={false}
        style={{ x, transition: "none" }}
        onDragEnd={(_, info) => {
          const threshold = ((track.current?.clientWidth ?? 350) - 60) * 0.8;
          if (!finished.current && info.offset.x >= threshold) {
            finished.current = true;
            onComplete();
          } else {
            x.set(0);
          }
        }}
      ><ChevronRight size={23} /></motion.button>
    </div>
  );
}

function QrisCard({ failed, onError }: { failed: boolean; onError: () => void }) {
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-gold bg-[#fffaf0] p-3">
      {failed
        ? <div className="grid h-20 w-20 shrink-0 place-items-center rounded-lg border border-[#eee2d5] bg-white p-2 text-center text-[9px] font-bold text-maroon">QRIS tidak tersedia</div>
        : <img src="/images/qris-renjia.png?v=4" alt="Kode QRIS Ren Jia Bondowoso" onError={onError} className="h-20 w-20 shrink-0 rounded-lg border border-[#eee2d5] bg-white object-contain p-1" />}
      <div><p className="text-xs font-extrabold text-espresso">QRIS Ren Jia Bondowoso</p><p className="mt-1 text-[10px] leading-relaxed text-muted">{failed ? "Kode QRIS resmi gagal dimuat. Hubungi outlet sebelum membayar." : "Pindai kode ini melalui aplikasi pembayaran pilihanmu."}</p></div>
    </div>
  );
}

export default function CustomerApp() {
  const [screen, setScreen] = useState<Screen>("auth");
  const [splash, setSplash] = useState(true);
  const [category, setCategory] = useState<MenuCategory>("Semua");
  const [query, setQuery] = useState("");
  const [partner, setPartner] = useState<"ShopeeFood" | "GrabFood" | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<"delivery" | "payment">("delivery");
  const [selectedProduct, setSelectedProduct] = useState<(typeof catalogItems)[number] | null>(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailNote, setDetailNote] = useState("");
  const [toast, setToast] = useState("");
  const [stockError, setStockError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentConfirmationOpen, setPaymentConfirmationOpen] = useState(false);
  const [paymentVerificationSeconds, setPaymentVerificationSeconds] = useState<number | null>(null);
  const [clipboardMessage, setClipboardMessage] = useState("");
  const [sliderResetKey, setSliderResetKey] = useState(0);
  const [rating, setRating] = useState(5);
  const [reviewTags, setReviewTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [paymentKind, setPaymentKind] = useState<"wallet" | "bank">("wallet");
  const [paymentProvider, setPaymentProvider] = useState<WalletName | BankName>("ShopeePay");
  const [paymentPhone, setPaymentPhone] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [editingConnectedPaymentId, setEditingConnectedPaymentId] = useState<string | null>(null);
  const [editedWalletPhone, setEditedWalletPhone] = useState("");
  const [walletEditError, setWalletEditError] = useState("");
  const [qrisImageFailed, setQrisImageFailed] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [paymentDetails, setPaymentDetails] = useState(false);

  const cart = useRenJiaStore((state) => state.cart);
  const notes = useRenJiaStore((state) => state.notes);
  const service = useRenJiaStore((state) => state.service);
  const payment = useRenJiaStore((state) => state.payment);
  const activeOrder = useRenJiaStore((state) => state.activeOrder);
  const customerOrders = useRenJiaStore((state) => state.customerOrders);
  const nextOrderNumber = useRenJiaStore((state) => state.nextOrderNumber);
  const connectedPayments = useRenJiaStore((state) => state.connectedPayments);
  const stock = useRenJiaStore((state) => state.stock);
  const userSession = useRenJiaStore((state) => state.userSession);
  const notificationsRead = useRenJiaStore((state) => state.notificationsRead);
  const reviews = useRenJiaStore((state) => state.reviews);
  const setQuantity = useRenJiaStore((state) => state.setQuantity);
  const setNote = useRenJiaStore((state) => state.setNote);
  const setService = useRenJiaStore((state) => state.setService);
  const setPayment = useRenJiaStore((state) => state.setPayment);
  const checkout = useRenJiaStore((state) => state.checkout);
  const setCustomerOrderStep = useRenJiaStore((state) => state.setCustomerOrderStep);
  const addReview = useRenJiaStore((state) => state.addReview);
  const publishReviewReply = useRenJiaStore((state) => state.publishReviewReply);
  const addConnectedPayment = useRenJiaStore((state) => state.addConnectedPayment);
  const updateConnectedPayment = useRenJiaStore((state) => state.updateConnectedPayment);
  const removeConnectedPayment = useRenJiaStore((state) => state.removeConnectedPayment);
  const addToCartFromOrder = useRenJiaStore((state) => state.addToCartFromOrder);
  const logIn = useRenJiaStore((state) => state.logIn);
  const logOut = useRenJiaStore((state) => state.logOut);
  const markNotificationsRead = useRenJiaStore((state) => state.markNotificationsRead);
  const selectedOrder = selectedOrderId ? customerOrders.find((order) => order.id === selectedOrderId) ?? null : null;
  const orderPricing = useMemo(
    () => calculateOrderPricing(Object.entries(cart).map(([id, quantity]) => ({ id, quantity }))),
    [cart, service],
  );
  const checkoutPaymentOptions = useMemo<PaymentMethod[]>(() => [
    "QRIS",
    "E-Wallet",
    "Transfer Bank VA",
    ...connectedPayments.map((item) => item.kind === "bank" ? `${item.provider} Virtual Account` as PaymentMethod : item.provider),
  ], [connectedPayments]);

  const handleOpenProduct = useCallback((item: MenuItem) => {
    setSelectedProduct(item);
    setDetailQuantity(1);
    setDetailNote(useRenJiaStore.getState().notes[item.id] ?? "");
  }, []);
  const closeProduct = useCallback(() => setSelectedProduct(null), []);
  const showAddedToast = useCallback(() => {
    setToast("Berhasil ditambahkan ke keranjang!");
    window.setTimeout(() => setToast(""), 2400);
  }, []);
  const handleExploreMenu = useCallback(() => setScreen("menu"), []);
  const handleAddProduct = useCallback((product: MenuItem, quantity: number, note: string, buyNow: boolean) => {
    const addableStock = getCartAvailableStock(stock, cart, product.id);
    if (addableStock === 0 || quantity > addableStock) {
      setToast(addableStock === 0 ? "Menu ini sedang habis." : `Stok yang dapat ditambahkan ${addableStock} porsi.`);
      window.setTimeout(() => setToast(""), 2400);
      return;
    }
    setQuantity(product.id, (cart[product.id] ?? 0) + quantity);
    setNote(product.id, note.trim());
    setSelectedProduct(null);
    showAddedToast();
    if (buyNow) {
      setCheckoutStep("delivery");
      setScreen("checkout");
    }
  }, [cart, setNote, setQuantity, showAddedToast, stock]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSplash(false), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!splash) setScreen(userSession ? "home" : "auth");
  }, [splash, userSession]);

  useEffect(() => {
    if (paymentVerificationSeconds === null) return;
    const timer = window.setTimeout(() => {
      if (paymentVerificationSeconds <= 1) {
        setPaymentVerificationSeconds(null);
        payNow();
      } else {
        setPaymentVerificationSeconds(paymentVerificationSeconds - 1);
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [paymentVerificationSeconds]);

  useEffect(() => {
    if (screen !== "success") return;
    const timer = window.setTimeout(() => {
      void confetti({ particleCount: 95, spread: 78, origin: { y: .62 }, colors: ["#D4AF37", "#FAF7F2", "#7A1315"] });
      window.setTimeout(() => void confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: .7 }, colors: ["#D4AF37", "#FAF7F2"] }), 160);
      window.setTimeout(() => void confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: .7 }, colors: ["#D4AF37", "#FAF7F2"] }), 160);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [screen]);

  useEffect(() => {
    if (screen !== "tracking" || !selectedOrder || selectedOrder.step >= 3) return;
    const timer = window.setInterval(() => setCustomerOrderStep(selectedOrder.id, selectedOrder.step + 1), 5000);
    return () => window.clearInterval(timer);
  }, [screen, selectedOrder?.id, selectedOrder?.step, setCustomerOrderStep]);

  useEffect(() => {
    const timers = reviews.filter((review) => !review.reply && review.replyAt).map((review) => {
      const delay = Math.max(0, (review.replyAt ?? Date.now()) - Date.now());
      return window.setTimeout(() => {
        publishReviewReply(
          review.id,
          generateRenJiaReply(review.rating, review.reviewerName),
        );
      }, delay);
    });
    return () => timers.forEach(window.clearTimeout);
  }, [reviews, publishReviewReply]);

  const cartCount = Object.values(cart).reduce((sum, qty) => sum + qty, 0);
  const unreadCount = notificationsRead ? 0 : 2;
  const { total } = orderPricing;
  const confirmationBank = bankProviders.find((bank) => payment === `${bank} Virtual Account`) ?? "BCA";
  const bankPrefixes: Record<BankName, string> = { BCA: "3901", BRI: "2621", BNI: "8808", Mandiri: "70012" };
  const virtualAccountRaw = `${bankPrefixes[confirmationBank]}${String(nextOrderNumber).padStart(6, "0")}${String(total % 1_000_000).padStart(6, "0")}`;
  const virtualAccountNumber = virtualAccountRaw.replace(/(\d{4})(?=\d)/g, "$1 ");
  const visibleItems = catalogItems
    .filter((item) => (category === "Semua" || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase()))
    .sort((left, right) => Number(Boolean(left.isComingSoon)) - Number(Boolean(right.isComingSoon)));
  const isSubPage = !["home", "menu", "cart", "checkout", "success", "tracking", "account"].includes(screen);
  const titles: Partial<Record<Screen, string>> = { menu: "Menu Lengkap", cart: "Keranjang Saya", checkout: "Checkout Pesanan", tracking: selectedOrderId ? "Detail Pesanan & Lacak Status" : "Pesanan Saya", account: "Akun Saya", payments: "Metode Pembayaran", reviews: "Riwayat Ulasan", help: "Pusat Bantuan", review: "Beri Ulasan" };

  function payNow() {
    setProcessingPayment(true);
    const completed = checkout();
    if (!completed) {
      setStockError("Stok berubah atau tidak mencukupi. Perbarui jumlah pesanan sebelum membayar.");
      setProcessingPayment(false);
      setPaymentConfirmationOpen(false);
      setSliderResetKey((key) => key + 1);
      return;
    }
    setStockError("");
    setPaymentDetails(false);
    setProcessingPayment(false);
    setScreen("success");
  }

  function handleSwipeComplete() {
    if (payment === "QRIS" || payment === "Transfer Bank VA" || payment.endsWith("Virtual Account")) {
      setClipboardMessage("");
      setPaymentConfirmationOpen(true);
      return;
    }
    startPaymentVerification();
  }

  function startPaymentVerification() {
    setPaymentConfirmationOpen(false);
    setClipboardMessage("");
    setProcessingPayment(true);
    setPaymentVerificationSeconds(8);
  }

  function cancelPaymentConfirmation() {
    setPaymentConfirmationOpen(false);
    setClipboardMessage("");
    setSliderResetKey((key) => key + 1);
  }

  function chooseCheckoutPayment(method: PaymentMethod) {
    if (method === "E-Wallet") {
      const wallet = connectedPayments.find((item) => item.kind === "wallet");
      if (wallet) setPayment(wallet.provider);
      return;
    }
    if (method === "Transfer Bank VA") {
      const bank = connectedPayments.find((item) => item.kind === "bank");
      if (bank) setPayment(`${bank.provider} Virtual Account`);
      return;
    }
    setPayment(method);
  }

  async function copyVirtualAccount() {
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API tidak tersedia.");
      await navigator.clipboard.writeText(virtualAccountRaw);
      setClipboardMessage("Nomor Virtual Account berhasil disalin.");
    } catch {
      setClipboardMessage("Nomor tidak dapat disalin. Silakan salin secara manual.");
    }
  }

  function savePaymentForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPaymentError("");
    let connected: NewConnectedPayment;
    let method: PaymentMethod;
    if (paymentKind === "wallet") {
      const provider = walletProviders.find((item) => item === paymentProvider);
      const phone = paymentPhone.replace(/[^\d+]/g, "");
      if (!provider) {
        setPaymentError("Pilih e-wallet yang ingin dihubungkan.");
        return;
      }
      if (!/^(\+62|62|0)8\d{7,12}$/.test(phone)) {
        setPaymentError("Masukkan nomor ponsel Indonesia yang valid.");
        return;
      }
      if (connectedPayments.some((item) => item.provider === provider && item.kind === "wallet")) {
        setPaymentError(`${provider} sudah terhubung.`);
        return;
      }
      connected = { kind: "wallet", provider, phone };
      method = provider;
    } else {
      const provider = bankProviders.find((item) => item === paymentProvider);
      if (!provider) {
        setPaymentError("Pilih bank untuk Virtual Account.");
        return;
      }
      if (connectedPayments.some((item) => item.provider === provider && item.kind === "bank")) {
        setPaymentError(`${provider} Virtual Account sudah terhubung.`);
        return;
      }
      connected = { kind: "bank", provider };
      method = `${provider} Virtual Account`;
    }
    addConnectedPayment(connected);
    setPayment(method);
    setPaymentFormOpen(false);
    setPaymentPhone("");
  }

  function saveConnectedWalletEdit(event: React.FormEvent<HTMLFormElement>, id: string) {
    event.preventDefault();
    const phone = editedWalletPhone.replace(/[^\d+]/g, "");
    if (!/^(\+62|62|0)8\d{7,12}$/.test(phone)) {
      setWalletEditError("Masukkan nomor ponsel Indonesia yang valid.");
      return;
    }
    updateConnectedPayment(id, phone);
    setEditingConnectedPaymentId(null);
    setWalletEditError("");
  }

  function renderHeader() {
    return (
      <header className="flex items-center justify-between bg-maroon px-5 pb-4 pt-5 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          {screen !== "home" && screen !== "menu" && screen !== "success" && <button aria-label="Kembali" onClick={() => {
            if (screen === "tracking" && selectedOrderId) setSelectedOrderId(null);
            else if (screen === "checkout" && checkoutStep === "payment") setCheckoutStep("delivery");
            else setScreen(screen === "checkout" ? "cart" : screen === "cart" ? "home" : screen === "review" ? "tracking" : "account");
          }} className="mr-[-4px]"><ArrowLeft size={20} /></button>}
          <Image src="/images/logo-rj.png" alt="Logo Ren Jia" width={42} height={42} className="rounded-full border border-gold object-cover" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{screen === "home" ? "Beranda" : screen === "checkout" ? checkoutStep === "delivery" ? "Pilih Metode Pengiriman" : "Halaman Pembayaran" : titles[screen] ?? "Ren Jia Order"}</p>
            <p className="truncate text-[10px] text-[#f1dba0]">{screen === "home" ? "Ren Jia Order · Bondowoso" : "Fresh from the Steamer"}</p>
          </div>
        </div>
        {screen === "home" && <div className="flex items-center gap-2">
          <button aria-label="Buka keranjang" className="relative grid h-10 w-10 place-items-center rounded-full border border-gold text-gold" onClick={() => setScreen("cart")}><ShoppingCart size={20} />{cartCount > 0 && <motion.span key={cartCount} initial={{ scale: .35 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16 }} className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[9px] font-bold text-maroon">{cartCount}</motion.span>}</button>
          <button aria-label="Notifikasi" className="relative grid h-10 w-10 place-items-center rounded-full border border-gold text-gold" onClick={() => setNotificationsOpen(true)}><Bell size={18} />{unreadCount > 0 && <span className="absolute -right-1 -top-1 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-gold px-1 text-[9px] font-bold text-maroon">{unreadCount}</span>}</button>
        </div>}
      </header>
    );
  }

  function renderHome() {
    return <>
      <main className="mx-auto w-full max-w-7xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-7">
        <MemoizedHeroBanner onExploreMenu={handleExploreMenu} />
        <label className="flex h-11 items-center gap-2 rounded-xl border border-gold bg-white px-3 text-[#7b6b32]"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari Xiaolongbao atau saus..." className="w-full bg-transparent text-xs text-espresso outline-none placeholder:text-muted" /></label>
        <div className="hide-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border border-gold px-4 py-2 text-[11px] font-semibold ${category === item ? "bg-maroon text-white" : "bg-white text-muted"}`}>{item}</button>)}</div>
        {screen === "menu" && <div className="mb-3 mt-5 flex items-center justify-between"><div><p className="text-base font-extrabold text-espresso">Semua Menu</p><p className="text-[10px] text-muted">Dibuat fresh setiap hari</p></div></div>}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${screen}-${category}`}
            variants={productGridVariants}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0 }}
            className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4"
          >
            {visibleItems.map((item) => <ProductCard key={item.id} item={item} horizontal customerReviews={reviews} onOpen={handleOpenProduct} onAdded={showAddedToast} />)}
          </motion.div>
        </AnimatePresence>
        {screen === "menu" && <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-maroon/40 bg-white py-3 text-xs font-bold text-maroon" onClick={() => setScreen("cart")}>+ Tambah Menu Lainnya <ChevronRight size={15} /></button>}
      </main>
    </>;
  }

  function renderCart() {
    const selected = catalogItems.filter((item) => cart[item.id]);
    return <main className="mx-auto w-full max-w-7xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      {selected.length === 0 ? <div className="mt-16 text-center"><div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#f0e8dd] text-maroon"><ShoppingBag size={34} /></div><h2 className="mt-4 font-bold">Keranjangmu masih kosong</h2><p className="mt-1 text-xs text-muted">Yuk pilih xiaolongbao favoritmu</p><button className="mt-5 rounded-full bg-maroon px-6 py-3 text-xs font-bold text-white" onClick={() => setScreen("menu")}>Jelajahi Menu</button></div> :
      <>
        <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-maroon">Langkah 1 • Keranjang Saya</p>
        <p className="mb-4 text-sm text-muted">{cartCount} item di keranjang</p>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,.65fr)]">
          <div>
            <div className="space-y-3">{selected.map((item) => <div key={item.id} className="rounded-2xl border border-[#efe5d8] bg-card p-3 shadow-sm">
              <ProductCard item={item} horizontal customerReviews={reviews} onOpen={handleOpenProduct} onAdded={showAddedToast} />
              <label className="mt-2 block text-[10px] font-semibold text-muted">Catatan untuk menu ini<input value={notes[item.id] ?? ""} onChange={(event) => setNote(item.id, event.target.value)} placeholder="Contoh: Chili Oil Ekstra dipisah" className="mt-1 w-full rounded-lg border border-[#eadfd1] bg-white px-3 py-2 text-xs text-espresso outline-none focus:border-gold" /></label>
            </div>)}</div>
            <button className="mt-4 w-full rounded-xl border border-dashed border-maroon/50 bg-white py-3 text-xs font-bold text-maroon lg:w-auto lg:px-6" onClick={() => setScreen("menu")}>+ Tambah menu lainnya</button>
          </div>
          <aside className="rounded-2xl border border-[#efe5d8] bg-card p-5 shadow-soft lg:sticky lg:top-28">
            <p className="mb-4 text-lg font-bold">Ringkasan pesanan</p><PricingBreakdownRows pricing={orderPricing} />
            <button onClick={() => { setCheckoutStep("delivery"); setScreen("checkout"); }} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-md">Lanjut Pilih Pengiriman <ChevronRight className="ml-1 inline" size={17} /></button>
          </aside>
        </div>
      </>}
    </main>;
  }

  function renderCheckout() {
    const items = catalogItems.filter((item) => cart[item.id] > 0);
    const wallets = connectedPayments.filter((item) => item.kind === "wallet");
    const banks = connectedPayments.filter((item) => item.kind === "bank");
    const paymentItems = items.map((item) => (
      <motion.div key={item.id} variants={staggeredOption} className="flex justify-between gap-3 py-1.5 text-xs">
        <span>{cart[item.id]}× {item.name}</span><b className="shrink-0">{formatRupiah(item.price * cart[item.id])}</b>
      </motion.div>
    ));
    return <main className="mx-auto w-full max-w-5xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <div className="mb-5 flex items-center justify-center gap-2 text-[10px] font-bold sm:text-xs">
        <button onClick={() => setScreen("cart")} className="rounded-full bg-[#eee5d9] px-3 py-2 text-muted">1. Keranjang</button>
        <span className="h-px w-4 bg-gold sm:w-8" />
        <span className={`rounded-full px-3 py-2 ${checkoutStep === "delivery" ? "bg-maroon text-white" : "bg-[#eee5d9] text-muted"}`}>2. Pengiriman</span>
        <span className="h-px w-8 bg-gold" />
        <span className={`rounded-full px-3 py-2 ${checkoutStep === "payment" ? "bg-maroon text-white" : "bg-[#eee5d9] text-muted"}`}>3. Pembayaran</span>
      </div>
      {stockError && <p role="alert" className="mb-4 rounded-xl border border-[#b34a18]/30 bg-[#fff1e8] px-4 py-3 text-xs font-semibold text-[#9a3811]">{stockError}</p>}
      <AnimatePresence mode="wait" initial={false}>
      {checkoutStep === "delivery" ? <motion.section key="delivery-step" initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 18 }} transition={{ duration: .25 }} className="mx-auto max-w-3xl rounded-2xl border border-[#efe5d8] bg-card p-4 shadow-sm sm:p-6">
        <h1 className="text-lg font-extrabold text-maroon">Pilih Metode Pengiriman</h1>
        <p className="mt-1 text-xs text-muted">Pilih ambil langsung atau lanjutkan pesanan melalui aplikasi partner.</p>
        <motion.div variants={staggeredOptions} initial="hidden" animate="visible" className="mt-5 grid gap-3 sm:grid-cols-2">
        <motion.button variants={staggeredOption} onClick={() => setService("Pickup")} className="flex w-full items-start justify-between rounded-2xl border-2 border-maroon bg-[#fff8ed] p-4 text-left sm:col-span-2">
          <span><b className="block text-sm">Pick Up di Toko</b><small className="mt-1 block text-xs text-muted">Gratis • Ambil langsung di Outlet Ren Jia Bondowoso</small></span>
          <span className="grid h-5 w-5 place-items-center rounded-full border border-maroon bg-maroon text-white"><Check size={12} /></span>
        </motion.button>
          {(["ShopeeFood", "GrabFood"] as const).map((name) => <motion.button variants={staggeredOption} key={name} onClick={() => setPartner(name)} className="flex min-h-20 items-center justify-between rounded-2xl border border-[#eadfd1] bg-white p-4 text-left hover:border-gold">
            <span className="flex items-center gap-3">
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white ${name === "GrabFood" ? "bg-[#00A84F]" : "bg-[#EE4D2D]"}`}><ShoppingBag size={22} /></span>
              <span><b className="block text-sm">{`Order via ${name}`}</b><small className="mt-1 block text-[10px] text-muted">Buka toko Ren Jia di {name}</small></span>
            </span>
            <ChevronRight size={18} className="text-maroon" />
          </motion.button>)}
        </motion.div>
        <button onClick={() => { setService("Pickup"); setCheckoutStep("payment"); }} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white">Lanjut ke Pembayaran <ChevronRight className="ml-1 inline" size={17} /></button>
      </motion.section> : <motion.div key="payment-step" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -18 }} transition={{ duration: .25 }} className="grid items-start gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 sm:p-6">
          <div className="flex items-start justify-between gap-3"><div><h1 className="text-lg font-extrabold text-maroon">Halaman Pembayaran</h1><p className="mt-1 text-xs text-muted">Pick Up di Toko • Gratis</p></div><button onClick={() => setCheckoutStep("delivery")} className="text-xs font-bold text-maroon">Ubah</button></div>
          <div className="mt-4 rounded-xl bg-[#f7f1e8] p-3 text-xs"><p><b>Customer Username:</b> {userSession?.name ?? "Pelanggan Ren Jia"}</p><p className="mt-1"><b>Pick Up di Toko:</b> Outlet Ren Jia Bondowoso</p></div>
          <motion.div variants={staggeredOptions} initial="hidden" animate="visible" className="mt-4">{paymentItems}</motion.div>
          <motion.div variants={staggeredOptions} initial="hidden" animate="visible" className="mt-3 border-t border-dashed border-[#dfd3c4] pt-2"><PricingBreakdownRows pricing={orderPricing} compact /></motion.div>
        </section>
        <div className="space-y-4">
          <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 sm:p-6">
            <h2 className="mb-2 text-sm font-extrabold">Pilih Metode Pembayaran</h2>
            <motion.div variants={staggeredOptions} initial="hidden" animate="visible">
            {checkoutPaymentOptions.map((method) => {
              const connected = connectedPayments.find((item) => method === (item.kind === "bank" ? `${item.provider} Virtual Account` : item.provider));
              const locked = method === "E-Wallet" ? wallets.length === 0 : method === "Transfer Bank VA" && banks.length === 0;
              const selected = connected
                ? payment === (connected.kind === "bank" ? `${connected.provider} Virtual Account` : connected.provider)
                : method === "E-Wallet"
                  ? wallets.some((wallet) => payment === wallet.provider)
                  : method === "Transfer Bank VA"
                    ? banks.some((bank) => payment === `${bank.provider} Virtual Account`)
                    : payment === method;
              return <motion.button variants={staggeredOption} key={method} disabled={locked} onClick={() => chooseCheckoutPayment(method)} className={`flex w-full items-center justify-between border-b border-[#f1e9df] px-2 py-3 text-left last:border-0 ${selected ? "bg-[#fff8e8]" : ""} ${locked ? "cursor-not-allowed opacity-75" : ""}`}>
                <span className="flex min-w-0 items-center gap-2 text-xs">{connected ? <PaymentBrandBadge brand={connected.provider} /> : method === "E-Wallet" ? <PaymentBrandGroup brands={walletProviders} /> : method === "Transfer Bank VA" ? <PaymentBrandGroup brands={bankProviders} /> : <span className="grid h-9 w-12 shrink-0 place-items-center rounded-lg bg-maroon text-[9px] font-extrabold text-white">QRIS</span>}<span>{method}</span></span>
                {locked ? <span className="rounded-full bg-[#eee8df] px-2 py-1 text-[9px] font-bold text-muted">Belum Ditambahkan</span> : <span className={`grid h-[18px] w-[18px] place-items-center rounded-full border ${selected ? "border-maroon bg-maroon text-white" : "border-[#cfc3b5]"}`}>{selected && <Check size={11} />}</span>}
              </motion.button>;
            })}
            </motion.div>
            <button onClick={() => setScreen("payments")} className="mt-3 w-full rounded-xl border border-dashed border-maroon/50 bg-white py-2.5 text-xs font-bold text-maroon">+ Tambah E-Wallet / Bank</button>
            {payment === "QRIS" && <QrisCard failed={qrisImageFailed} onError={() => setQrisImageFailed(true)} />}
          </section>
          <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 sm:p-6">
            <motion.div variants={staggeredOptions} initial="hidden" animate="visible"><PricingBreakdownRows pricing={orderPricing} /></motion.div>
            <div className="mt-5"><CheckoutSlider total={total} onComplete={handleSwipeComplete} processing={processingPayment} resetKey={sliderResetKey} /><p className="mt-2 text-center text-[10px] text-muted">{processingPayment ? "Memproses pesanan..." : "Geser tombol ke kanan untuk membayar"}</p></div>
          </section>
        </div>
      </motion.div>}
      </AnimatePresence>
      <AnimatePresence>
        {paymentConfirmationOpen && <motion.div key="payment-confirmation" className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={cancelPaymentConfirmation}>
          <motion.section role="dialog" aria-modal="true" aria-labelledby="payment-confirmation-title" onClick={(event) => event.stopPropagation()} initial={{ opacity: 0, y: 20, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .98 }} transition={{ type: "spring", damping: 26 }} className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-gold bg-card p-5 shadow-2xl sm:p-6">
            <h2 id="payment-confirmation-title" className="text-center text-lg font-extrabold text-maroon">{payment === "QRIS" ? "Konfirmasi Pesanan & Pembayaran QRIS" : "Konfirmasi Pembayaran"}</h2>
            <p className="mt-1 text-center text-xs text-muted">Pastikan rincian pesanan sudah benar sebelum melanjutkan.</p>
            {payment === "QRIS" ? <>
              {qrisImageFailed
                ? <div className="mx-auto mt-4 grid aspect-square w-full max-w-[360px] place-items-center rounded-2xl border-2 border-[#D4AF37] bg-white p-6 text-center shadow-md"><div><p className="text-base font-bold text-maroon">QRIS Ren Jia</p><p className="mt-2 text-xs text-muted">QRIS tidak dapat dimuat. Silakan coba lagi atau hubungi outlet.</p></div></div>
                : <img src="/images/qris-renjia.png?v=4" alt="Kode QRIS resmi Ren Jia Bondowoso" onError={() => setQrisImageFailed(true)} className="mx-auto mt-4 aspect-square w-full max-w-[360px] rounded-2xl border-2 border-[#D4AF37] bg-white object-contain p-3 shadow-md" />}
              <section className="mt-4 rounded-xl border border-[#eee2d5] bg-white p-3">
                <h3 className="mb-2 text-xs font-extrabold text-maroon">Konfirmasi Rincian Pesanan</h3>
                <p className="text-[11px]"><b>Customer Username:</b> {userSession?.name ?? "Pelanggan Ren Jia"}</p>
                <p className="mt-1 text-[11px]"><b>Pengiriman:</b> Pick Up di Toko</p>
                <div className="my-2 border-t border-dashed border-[#dfd3c4]" />
                {paymentItems}
                <div className="mt-2 border-t border-dashed border-[#dfd3c4] pt-2"><PricingBreakdownRows pricing={orderPricing} compact /></div>
              </section>
            </> : <>
              <div className="mt-5 rounded-2xl border border-gold bg-[#fffaf0] p-4"><p className="text-center text-[10px] font-bold uppercase tracking-wider text-muted">{confirmationBank} Virtual Account</p><p className="mt-2 break-all text-center text-lg font-extrabold tracking-wider text-maroon">{virtualAccountNumber}</p><button onClick={copyVirtualAccount} className="mx-auto mt-3 flex items-center gap-2 rounded-full border border-gold px-4 py-2 text-xs font-bold text-maroon"><Copy size={14} />Salin Nomor VA</button>{clipboardMessage && <p role="status" className="mt-2 text-center text-[10px] text-muted">{clipboardMessage}</p>}</div>
              <div className="mt-4"><PricingBreakdownRows pricing={orderPricing} compact /></div>
            </>}
            <button onClick={startPaymentVerification} disabled={paymentVerificationSeconds !== null} className="mt-4 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white disabled:opacity-60">Saya Sudah Bayar</button>
            <button onClick={cancelPaymentConfirmation} className="mt-2 w-full rounded-xl border border-gold py-3 text-sm font-bold text-maroon">Batalkan</button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>{paymentVerificationSeconds !== null && <motion.div key="payment-verification" role="dialog" aria-modal="true" aria-labelledby="payment-verification-title" className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.section className="w-full max-w-sm rounded-3xl border border-gold bg-card p-6 text-center shadow-2xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#eadfc7] border-t-maroon" />
          <h2 id="payment-verification-title" className="mt-4 text-lg font-extrabold text-maroon">Verifikasi Pembayaran</h2>
          <p className="mt-2 text-sm text-muted">Verifikasi pembayaran sedang berlangsung.</p>
          <p role="status" aria-live="polite" className="mt-4 rounded-xl bg-[#fff8e8] px-4 py-3 text-sm font-bold text-maroon">Mohon tunggu {paymentVerificationSeconds} detik</p>
        </motion.section>
      </motion.div>}</AnimatePresence>
      <AnimatePresence>{partner && <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-0 lg:items-center lg:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPartner(null)}>
        <motion.div role="dialog" aria-modal="true" aria-labelledby="partner-modal-title" onClick={(event) => event.stopPropagation()} initial={{ y: 80, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", damping: 26 }} className="relative w-full max-w-[480px] rounded-t-[28px] bg-[#fffdf9] px-6 pb-8 pt-5 shadow-2xl lg:rounded-3xl">
          <button aria-label="Tutup" onClick={() => setPartner(null)} className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-[#f3ece3]"><X size={18} /></button>
          <div className={`mx-auto mt-3 grid h-16 w-16 place-items-center rounded-2xl text-white shadow-md ${partner === "GrabFood" ? "bg-[#00A84F]" : "bg-[#EE4D2D]"}`}><ShoppingBag size={30} /></div>
          <h2 id="partner-modal-title" className="mt-3 text-center text-lg font-extrabold">{partner}</h2>
          <div className="mt-4 rounded-xl bg-[#f8f2e9] p-4 text-center">
            <p className="text-sm font-bold text-espresso">Apakah ingin melanjutkan pesanan melalui toko Ren Jia di {partner}?</p>
            <p className="mt-2 text-xs text-muted">Kamu akan diarahkan ke aplikasi {partner} untuk melanjutkan pemesanan.</p>
          </div>
          <a href={partner === "GrabFood" ? "https://food.grab.com/" : "https://shopee.co.id/m/shopeefood"} target="_blank" rel="noreferrer" className="mt-4 block rounded-xl bg-maroon py-3.5 text-center text-sm font-bold text-white">Ya, lanjutkan ke {partner} <ChevronRight size={16} className="ml-1 inline" /></a>
          <button onClick={() => setPartner(null)} className="mt-2 w-full rounded-xl py-3 text-sm font-bold text-muted">Kembali</button>
        </motion.div>
      </motion.div>}</AnimatePresence>
    </main>;
  }

  function renderNotifications() {
    if (!notificationsOpen) return <AnimatePresence />;
    const currentStatus = activeOrder ? ["Pesanan sudah diterima oleh outlet.", "Xiaolongbao sedang dikukus.", "Pesanan siap diambil atau diantar.", "Pesanan selesai. Selamat menikmati!"][activeOrder.step - 1] : "Pesan sekarang dan pantau status pesananmu di sini.";
    const notifications = [
      { title: "Promo Hangat!", body: "Gratis Chili Oil Ekstra untuk pembelian 2 porsi Xiaolongbao.", time: "Baru saja", icon: Gift },
      { title: activeOrder ? `Pesanan ${activeOrder.queue}` : "Kabar dari Ren Jia", body: currentStatus, time: "Pembaruan pesanan", icon: Clock3 },
    ];
    return <AnimatePresence>
      <motion.div key="notification-panel" className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/45 px-4 pb-4 pt-20 lg:justify-end lg:bg-black/15 lg:px-8 lg:pt-[88px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setNotificationsOpen(false)}>
        <motion.section role="dialog" aria-modal="true" aria-labelledby="notifications-title" onClick={(event) => event.stopPropagation()} initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0 }} transition={{ type: "spring", damping: 27 }} className="max-h-[75dvh] w-full max-w-[500px] overflow-y-auto rounded-2xl border border-[#eee2d5] bg-card p-5 shadow-2xl">
          <div className="mb-4 flex items-center justify-between"><div><h2 id="notifications-title" className="text-lg font-extrabold">Notifikasi</h2><p className="mt-1 text-xs text-muted">{unreadCount ? `${unreadCount} kabar belum dibaca` : "Semua kabar sudah dibaca"}</p></div><button aria-label="Tutup notifikasi" onClick={() => setNotificationsOpen(false)} className="grid h-9 w-9 place-items-center rounded-full bg-[#f2ece4]"><X size={17} /></button></div>
          <div className="divide-y divide-[#eee5da]">{notifications.map(({ title, body, time, icon: Icon }, index) => <article key={title} className="flex gap-3 py-4 first:pt-1"><span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f7eee3] text-maroon"><Icon size={17} />{!notificationsRead && <i className="absolute right-0 top-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-[#c54432]" />}</span><div className="flex-1"><div className="flex items-start justify-between gap-2"><h3 className="text-xs font-bold">{title}</h3>{!notificationsRead && index === 0 && <span className="rounded-full bg-[#fae8e2] px-2 py-0.5 text-[9px] font-bold text-[#a73725]">Baru</span>}</div><p className="mt-1 text-xs leading-relaxed text-muted">{body}</p><small className="mt-2 block text-[10px] text-muted">{time}</small></div></article>)}</div>
          <button onClick={markNotificationsRead} className="mt-2 w-full rounded-xl border border-maroon py-3 text-xs font-bold text-maroon">Tandai Semua Dibaca</button>
        </motion.section>
      </motion.div>
    </AnimatePresence>;
  }

  function renderSuccess() {
    const paidPricing = activeOrder?.pricing ?? orderPricing;
    return <motion.div key="payment-success" initial={{ scale: .8, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: .94, opacity: 0 }} transition={{ type: "spring", bounce: .3, duration: .75 }} className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[radial-gradient(ellipse_at_50%_20%,#9a4f24_0%,#7A1315_55%,#570e10_100%)] p-4 sm:p-8">
      {Array.from({ length: 22 }, (_, i) => <i key={i} className="confetti pointer-events-none absolute h-2 w-2 rounded-sm" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 80}%`, background: i % 2 ? "#D4AF37" : "#FAF7F2" }} />)}
      <section className="relative z-10 my-6 w-full max-w-[540px] rounded-[28px] border border-gold/70 bg-card px-5 pb-6 pt-7 text-center shadow-2xl sm:px-9 sm:pb-9 sm:pt-8">
        <motion.div animate={{ scale: [1, 1.05, 1], rotate: [0, 0, 0] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: .6, ease: "easeInOut" }} className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border-[5px] border-gold bg-cream text-maroon shadow-lg">
          <motion.span aria-hidden="true" className="absolute -inset-2 rounded-full border-2 border-gold" animate={{ scale: [1, 1.2, 1.35], opacity: [.65, .25, 0] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: .6, ease: "easeOut" }} />
          <svg viewBox="0 0 56 56" className="h-14 w-14" fill="none" aria-label="Pembayaran berhasil">
            <motion.circle cx="28" cy="28" r="23" pathLength={1} strokeDasharray="1" stroke="#D4AF37" strokeWidth="2" animate={{ strokeDashoffset: [1, 0, 0, 1] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: .6, ease: "easeInOut" }} />
            <motion.path d="m16 28 8 8 16-17" pathLength={1} strokeDasharray="1" stroke="#7A1315" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" animate={{ strokeDashoffset: [1, 0, 0, 1] }} transition={{ duration: 1.4, repeat: Infinity, repeatDelay: .6, ease: "easeInOut" }} />
          </svg>
        </motion.div>
        <h1 className="mt-5 font-serif text-2xl font-bold text-maroon">Pembayaran Berhasil!</h1><p className="mt-2 text-sm text-muted">Pesananmu segera kami siapkan dengan sepenuh hati.</p>
        <div className="mt-6 rounded-2xl border border-[#eee2d5] bg-white p-4 text-left">
          <div className="flex items-center justify-between"><span className="text-xs text-muted">Nomor pesanan</span><b className="text-sm text-maroon">{activeOrder?.id ?? "—"}</b></div>
          <div className="mt-3 flex items-center justify-between"><span className="text-xs text-muted">{activeOrder?.service ?? service} • Antrean</span><b className="text-sm">{activeOrder?.queue ?? "—"}</b></div>
          <button onClick={() => setPaymentDetails(!paymentDetails)} className="mt-4 flex w-full items-center justify-between border-t border-dashed border-[#dfd3c4] pt-3 text-xs font-bold">Rincian Pembayaran <ChevronDown size={16} className={paymentDetails ? "rotate-180" : ""} /></button>
          <AnimatePresence>{paymentDetails && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="mt-2"><p className="mb-1 text-[9px] font-bold text-muted">{activeOrder?.payment ?? payment} • {activeOrder?.service ?? service}</p><PricingBreakdownRows pricing={paidPricing} compact /></div></motion.div>}</AnimatePresence>
        </div>
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={() => { if (activeOrder) setSelectedOrderId(activeOrder.id); setScreen("tracking"); }} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-extrabold text-white">Selesai & Lacak Pesanan <ChevronRight size={17} className="ml-1 inline" /></motion.button>
      </section>
    </motion.div>;
  }

  function renderTracking() {
    const steps = ["Pesanan Diterima", "Sedang Dikukus", "Siap Diambil", "Selesai"];
    if (!selectedOrder) {
      const activeOrders = customerOrders.filter((order) => order.step < 4);
      const historyOrders = customerOrders.filter((order) => order.step >= 4);
      if (customerOrders.length === 0) {
        return <main className="mx-auto flex min-h-[65dvh] w-full max-w-4xl flex-col items-center justify-center px-5 pb-36 pt-8 text-center lg:px-8 lg:pb-16">
          <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }} className="relative grid h-24 w-24 place-items-center rounded-full border border-gold bg-[#fff7e6] text-maroon shadow-sm">
            <ShoppingBag size={36} strokeWidth={1.6} />
            <motion.span aria-hidden="true" className="steam absolute -top-3 left-7 h-7 w-3 rounded-full border-l-2 border-gold/70" animate={{ y: [0, -8], opacity: [.8, 0] }} transition={{ duration: 1.8, repeat: Infinity }} />
            <motion.span aria-hidden="true" className="steam absolute -top-4 right-7 h-8 w-3 rounded-full border-l-2 border-gold/50" animate={{ y: [0, -8], opacity: [.7, 0] }} transition={{ duration: 1.8, delay: .7, repeat: Infinity }} />
          </motion.div>
          <h1 className="mt-5 text-xl font-extrabold text-espresso">Belum Ada Pesanan</h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">Yuk pesan Xiaolongbao hangat pertamamu sekarang!</p>
          <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={() => setScreen("menu")} className="mt-5 rounded-xl bg-maroon px-7 py-3 text-sm font-bold text-white shadow-sm">Mulai Pesan</motion.button>
        </main>;
      }
      const orderCard = (order: CustomerOrder) => {
        const status = steps[order.step - 1] ?? steps[0];
        const itemCount = order.lines.reduce((sum, item) => sum + item.quantity, 0);
        return <motion.button key={order.id} whileHover={{ y: -2 }} whileTap={{ scale: .99 }} onClick={() => setSelectedOrderId(order.id)} className="mb-2 flex w-full items-center gap-3 rounded-2xl border border-[#eadfce] bg-card p-4 text-left shadow-sm">
          <TrackingIllustration step={order.step} />
          <span className="min-w-0 flex-1"><b className="block text-xs text-maroon">{order.id}</b><span className="mt-1 block truncate text-[10px] text-espresso">{itemCount} item • {order.service} • {order.queue}</span><span className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-[9px] font-bold ${order.step >= 4 ? "bg-[#eaf5e9] text-[#1e7e34]" : "bg-[#fff1d2] text-[#8a5c00]"}`}>{status}</span></span>
          <ChevronRight size={18} className="shrink-0 text-muted" />
        </motion.button>;
      };
      return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
        <div className="mb-5"><h1 className="text-lg font-extrabold">Pesanan Saya</h1><p className="mt-1 text-xs text-muted">Pilih pesanan untuk melihat struk dan perjalanan statusnya.</p></div>
        <section><h2 className="mb-3 text-sm font-extrabold">Pesanan Aktif <span className="ml-1 rounded-full bg-[#fff1d2] px-2 py-0.5 text-[9px] text-[#8a5c00]">{activeOrders.length}</span></h2>
          {activeOrders.length ? activeOrders.map(orderCard) : <p className="mb-5 rounded-xl bg-card p-4 text-xs text-muted">Tidak ada pesanan yang sedang diproses.</p>}
        </section>
        <section className="mt-6"><h2 className="mb-3 text-sm font-extrabold">Riwayat Pesanan <span className="ml-1 rounded-full bg-[#eaf5e9] px-2 py-0.5 text-[9px] text-[#1e7e34]">{historyOrders.length}</span></h2>
          {historyOrders.length ? historyOrders.map(orderCard) : <p className="rounded-xl bg-card p-4 text-xs text-muted">Pesanan yang selesai akan muncul di sini.</p>}
        </section>
      </main>;
    }

    const order = selectedOrder;
    const current = Math.min(4, Math.max(1, order.step));
    const orderPricing = order.pricing;
    const statusMessage = ["Pesanan diterima dan sedang disiapkan.", "Xiaolongbao sedang dikukus fresh.", "Pesanan siap diambil.", "Pesanan selesai. Selamat menikmati!"][current - 1];
    return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <button onClick={() => setSelectedOrderId(null)} className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-maroon"><ArrowLeft size={16} />Kembali ke Pesanan Saya</button>
      <div className="flex items-center gap-3 rounded-2xl border border-gold bg-[#fff0c8] p-4 text-maroon"><span className="relative grid h-10 w-10 place-items-center rounded-full bg-maroon text-white"><span className="absolute h-9 w-9 animate-ping rounded-full bg-gold/35" /><Bell size={17} /></span><div><b className="text-xs">{statusMessage}</b><p className="mt-1 text-[10px] text-[#7d5d24]">{current < 3 ? "Status diperbarui otomatis setiap 5 detik." : current === 3 ? "Pesanan menunggu konfirmasi setelah diterima." : "Pesanan ini sudah selesai."}</p></div></div>
      <section className="mt-3 rounded-2xl border-2 border-gold bg-[#fffdf9] p-4">
        <div className="flex items-center justify-between"><span className="rounded-full bg-maroon px-3 py-1.5 text-[10px] font-bold text-white">{order.service} • {order.queue}</span><span className="text-[10px] font-semibold text-muted">{new Date(order.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })} WIB</span></div>
        <div className="mt-3 border border-gold p-4">
          <div className="flex items-start justify-between"><div><p className="text-[9px] font-bold tracking-wide text-[#766124]">STRUK PESANAN DIGITAL</p><p className="mt-1 text-xs font-bold">REN JIA ORDER • OUTLET BONDOWOSO</p><p className="mt-1 text-[11px] font-extrabold text-maroon">{order.id}</p></div><span className="rounded-full border border-gold bg-[#eff8e9] px-2 py-1 text-[9px] font-semibold">{order.payment}</span></div>
          <div className="my-3 border-t border-dashed border-[#d6cabb]" />
          {order.lines.map((line) => {
            const item = catalogItems.find((menuItem) => menuItem.id === line.id);
            return <div key={line.id} className="flex justify-between gap-3 py-1 text-[10px]"><span>{line.quantity}× {item?.name ?? line.id}{line.note && <small className="mt-0.5 block text-muted">Catatan: {line.note}</small>}</span><span className="shrink-0 font-semibold text-maroon">{formatRupiah((item?.price ?? 0) * line.quantity)}</span></div>;
          })}
          <div className="mt-2 border-t border-dashed border-[#d6cabb] pt-2"><PricingBreakdownRows pricing={orderPricing} compact /></div>
        </div>
        <h2 className="mb-2 mt-4 text-sm font-extrabold">Perjalanan Pesanan</h2>
        <motion.div variants={staggeredOptions} initial="hidden" animate="visible" className="relative">
          <span aria-hidden="true" className="absolute bottom-10 left-[13px] top-10 w-0.5 bg-[#e2d9ce]" />
          <motion.span
            aria-hidden="true"
            className={`absolute left-[13px] top-10 w-0.5 ${current === 4 ? "bg-gold" : "bg-active"}`}
            initial={false}
            animate={{ height: `${(current - 1) * 80}px` }}
            transition={{ duration: .8, ease: "easeInOut" }}
          />
          {steps.map((step, index) => {
          const number = index + 1;
          const complete = number < current;
          const active = number === current;
          return <motion.div variants={staggeredOption} key={step} className="relative z-[1] flex h-20 items-center gap-3">
            <span className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${number === 4 && current === 4 ? "bg-gold text-maroon" : complete ? "bg-active text-white" : active ? "border-2 border-gold bg-maroon text-white" : "border border-[#d4c9ba] bg-white text-muted"}`}>{complete || number === 4 && current === 4 ? <Check size={14} /> : active ? <span className="h-2 w-2 rounded-full bg-gold" /> : <span className="h-2 w-2 rounded-full bg-[#d4c9ba]" />}{active && <motion.span className="absolute -inset-1 rounded-full border-2 border-gold" animate={{ scale: [1, 1.45, 1], opacity: [.7, 0, .7] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />}</span>
            <TrackingIllustration step={number} />
            <div className="min-w-0 flex-1"><p className={`text-xs font-bold ${active || complete ? "text-espresso" : "text-muted"}`}>{step}{active && number === 2 && <span className="ml-2 inline-flex items-end gap-1 align-middle">{[0, 1, 2].map((line) => <i key={line} className="steam h-3 w-1 rounded-full bg-gold/80" />)}</span>}</p>{active && number === 3 && <p className="mt-1 text-[10px] text-muted">Pesanan siap diambil di konter.</p>}</div>
          </motion.div>;
        })}</motion.div>
      </section>
      {current === 3 && <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={() => setCustomerOrderStep(order.id, 4)} className="mt-3 w-full rounded-xl border border-gold bg-maroon py-3.5 text-sm font-extrabold text-white shadow-md">Pesanan Selesai</motion.button>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <motion.button disabled={current < 4} whileHover={current >= 4 ? { y: -2 } : undefined} whileTap={current >= 4 ? { scale: .96 } : undefined} onClick={() => setScreen("review")} className={`rounded-full border py-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${current === 4 ? "border-gold bg-[#fff4d7] text-maroon shadow-sm" : "border-gold text-maroon"}`}><Star size={14} className="mr-1 inline" />Beri Ulasan</motion.button>
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => { addToCartFromOrder(order); setScreen("cart"); }} className="rounded-full bg-maroon py-3 text-xs font-bold text-white">Pesan Lagi</motion.button>
      </div>
    </main>;
  }

  function renderAccount() {
    const rows: { title: string; detail: string; icon: typeof CreditCard; to: Screen }[] = [
      { title: "Metode Pembayaran", detail: "Kelola pembayaranmu", icon: CreditCard, to: "payments" },
      { title: "Riwayat Ulasan", detail: `${reviews.length} ulasan`, icon: Star, to: "reviews" },
      { title: "Pusat Bantuan", detail: "FAQ & hubungi kami", icon: CircleHelp, to: "help" },
    ];
    return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <section className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-maroon to-[#982d29] p-4 text-white"><Image src="/images/logo-rj.png" width={55} height={55} alt="Ren Jia" className="rounded-full border-2 border-gold" /><div><p className="text-base font-extrabold">{userSession?.name ?? "Pelanggan Ren Jia"}</p><p className="mt-1 text-[10px] text-white/70">{userSession?.contact || "Member"} • Bondowoso</p></div></section>
      <div className="mt-4 space-y-2">{rows.map(({ title, detail, icon: Icon, to }) => <button onClick={() => setScreen(to)} key={title} className="flex w-full items-center gap-3 rounded-xl border border-[#efe5d8] bg-card p-4 text-left"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f7eee3] text-maroon"><Icon size={17} /></span><span className="flex-1"><b className="block text-xs">{title}</b><small className="mt-1 block text-[10px] text-muted">{detail}</small></span><ChevronRight size={17} className="text-muted" /></button>)}</div>
      <a href="/pos" className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-maroon bg-white py-3 text-xs font-bold text-maroon"><ShoppingBag size={15} />Buka Outlet POS <ChevronRight size={15} /></a>
      <button onClick={() => { logOut(); setScreen("auth"); }} className="mt-3 w-full rounded-xl border border-[#e7d9ca] bg-white py-3 text-xs font-bold text-muted">Keluar Akun (Logout)</button>
    </main>;
  }

  function renderPayments() {
    const connectedMethod = (item: (typeof connectedPayments)[number]): PaymentMethod =>
      item.kind === "bank" ? `${item.provider} Virtual Account` : item.provider;
    return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16">
      <p className="mb-3 text-xs text-muted">Pilih metode pembayaran atau hubungkan e-wallet dan rekening bank.</p>
      <button onClick={() => setPayment("QRIS")} className={`flex w-full items-center justify-between rounded-xl border p-4 ${payment === "QRIS" ? "border-maroon bg-[#fff8ef]" : "border-[#efe5d8] bg-card"}`}>
        <span className="flex items-center gap-3 text-xs"><span className="grid h-9 w-12 place-items-center rounded-lg bg-maroon text-[9px] font-extrabold text-white">QRIS</span>QRIS</span>
        {payment === "QRIS" && <Check size={17} className="text-maroon" />}
      </button>
      <QrisCard failed={qrisImageFailed} onError={() => setQrisImageFailed(true)} />
      {connectedPayments.map((item) => {
        const method = connectedMethod(item);
        const editing = editingConnectedPaymentId === item.id;
        return <article key={item.id} className={`mt-2 rounded-xl border p-4 ${payment === method ? "border-maroon bg-[#fff8ef]" : "border-[#efe5d8] bg-card"}`}>
          <button type="button" onClick={() => setPayment(method)} className="flex w-full items-center justify-between text-left">
            <span className="flex min-w-0 items-center gap-3 text-xs"><PaymentBrandBadge brand={item.provider} /><span className="min-w-0"><b className="block">{method}</b><small className="mt-1 block text-[10px] text-muted">{item.kind === "wallet" ? `Terhubung • ${item.phone}` : "Terhubung • siap digunakan"}</small></span></span>
            {payment === method && <Check size={17} className="shrink-0 text-maroon" />}
          </button>
          {item.kind === "wallet" && <div className="mt-3 border-t border-[#eee2d5] pt-3">
            {editing ? <form onSubmit={(event) => saveConnectedWalletEdit(event, item.id)} className="space-y-2">
              <label className="block text-[10px] font-semibold">Nomor ponsel baru<input autoFocus required value={editedWalletPhone} onChange={(event) => setEditedWalletPhone(event.target.value)} inputMode="tel" placeholder="08xxxxxxxxxx" className="mt-1 w-full rounded-xl border border-[#eadfd1] bg-white px-3 py-2.5 text-xs outline-none focus:border-gold" /></label>
              {walletEditError && <p role="alert" className="text-[10px] font-semibold text-[#b3261e]">{walletEditError}</p>}
              <div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => { setEditingConnectedPaymentId(null); setWalletEditError(""); }} className="rounded-lg border border-[#eadfd1] py-2 text-[10px] font-bold text-muted">Batal</button><button type="submit" className="rounded-lg bg-maroon py-2 text-[10px] font-bold text-white">Simpan Nomor</button></div>
            </form> : <div className="flex gap-2">
              <button type="button" onClick={() => { setEditingConnectedPaymentId(item.id); setEditedWalletPhone(item.phone); setWalletEditError(""); }} className="inline-flex items-center gap-1 rounded-full border border-gold px-3 py-2 text-[10px] font-bold text-maroon"><Pencil size={12} />Edit Nomor</button>
              <button type="button" onClick={() => { removeConnectedPayment(item.id); if (editingConnectedPaymentId === item.id) setEditingConnectedPaymentId(null); }} className="inline-flex items-center gap-1 rounded-full border border-[#eadfd1] px-3 py-2 text-[10px] font-bold text-[#9b2c25]"><Trash2 size={12} />Hapus</button>
            </div>}
          </div>}
        </article>;
      })}
      <button onClick={() => { setPaymentFormOpen((open) => !open); setPaymentError(""); }} className="mt-4 w-full rounded-xl border border-dashed border-maroon/50 bg-white py-3 text-xs font-bold text-maroon">+ Tambah E-Wallet / Bank</button>
      <AnimatePresence>{paymentFormOpen && <motion.form onSubmit={savePaymentForm} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="mt-3 space-y-3 rounded-2xl border border-[#eadfce] bg-card p-4">
        <h2 className="text-sm font-extrabold">Hubungkan metode pembayaran</h2>
        <label className="block text-[10px] font-semibold">Jenis metode<select value={paymentKind} onChange={(event) => { const kind = event.target.value as "wallet" | "bank"; setPaymentKind(kind); setPaymentProvider(kind === "wallet" ? "ShopeePay" : "BCA"); setPaymentError(""); }} className="mt-1 w-full rounded-xl border border-[#eadfd1] bg-white px-3 py-3 text-xs">
          <option value="wallet">E-Wallet</option><option value="bank">Transfer Bank Virtual Account</option>
        </select></label>
        <label className="block text-[10px] font-semibold">{paymentKind === "wallet" ? "Pilih E-Wallet" : "Pilih Bank"}<select value={paymentProvider} onChange={(event) => setPaymentProvider(event.target.value as WalletName | BankName)} className="mt-1 w-full rounded-xl border border-[#eadfd1] bg-white px-3 py-3 text-xs">
          {(paymentKind === "wallet" ? walletProviders : bankProviders).map((provider) => <option value={provider} key={provider}>{provider}{paymentKind === "bank" ? " Virtual Account" : ""}</option>)}
        </select></label>
        {paymentKind === "wallet" && <label className="block text-[10px] font-semibold">Nomor ponsel terdaftar<input required value={paymentPhone} onChange={(event) => setPaymentPhone(event.target.value)} placeholder="Contoh: 081234567890" inputMode="tel" className="mt-1 w-full rounded-xl border border-[#eadfd1] bg-white px-3 py-3 text-xs outline-none focus:border-gold" /></label>}
        {paymentError && <p role="alert" className="text-[10px] font-semibold text-[#b3261e]">{paymentError}</p>}
        <button type="submit" className="w-full rounded-xl bg-maroon py-3 text-xs font-bold text-white">Simpan Metode Pembayaran</button>
      </motion.form>}</AnimatePresence>
    </main>;
  }

  function renderSubpage() {
    if (screen === "payments") return renderPayments();
    if (screen === "reviews") return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16">{reviews.length === 0 ? <div className="rounded-xl bg-white p-8 text-center text-xs text-muted">Belum ada ulasan. Setelah memesan, bagikan pengalamanmu ya!</div> : reviews.map((review) => <article key={review.id} className="mb-3 rounded-2xl border border-[#efe5d8] bg-card p-4"><div className="flex justify-between gap-3"><b className="text-xs">{review.reviewerName}</b><span className="shrink-0 text-[11px] text-gold">{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span></div><p className="mt-1 text-[10px] text-muted">{catalogItems.find((item) => item.id === review.productId)?.name ?? "Menu Ren Jia"} • {new Date(review.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p><p className="mt-2 text-xs leading-relaxed">{review.comment || "Pengalaman yang menyenangkan!"}</p><p className="mt-2 text-[10px] text-muted">{review.tags.join(" · ")}</p>{review.photo && <img src={review.photo} alt="Foto ulasan pelanggan" className="mt-3 h-24 w-24 rounded-lg object-cover" />}{!review.reply ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#f6efe5] px-3 py-2 text-[10px] text-muted"><span className="flex gap-0.5"><i className="h-1 w-1 animate-bounce rounded-full bg-gold" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:120ms]" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:240ms]" /></span>Ren Jia Bondowoso sedang mengetik balasan...</motion.div> : <motion.div initial={{ opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="mt-3 rounded-xl border border-gold/50 bg-[#fff9e9] p-3 text-[10px]"><b className="text-maroon">Balasan dari Ren Jia Bondowoso</b><p className="mt-1 leading-relaxed text-espresso">{review.reply}</p></motion.div>}</article>)}</main>;
    if (screen === "help") return <main className="px-4 pb-10 pt-5"><p className="mb-3 text-xs text-muted">Ada yang bisa kami bantu?</p>{["Bagaimana cara memesan?", "Berapa lama pesanan disiapkan?"].map((faq, i) => <div key={faq} className="mb-2 rounded-xl border border-[#efe5d8] bg-card"><button onClick={() => setExpandedFaq(expandedFaq === i ? null : i)} className="flex w-full items-center justify-between p-4 text-left text-xs font-bold">{faq}<ChevronDown size={16} className={expandedFaq === i ? "rotate-180" : ""} /></button>{expandedFaq === i && <p className="px-4 pb-4 text-[11px] leading-relaxed text-muted">{i === 0 ? "Pilih menu, tambahkan ke keranjang, pilih pengiriman, lalu geser tombol pembayaran untuk konfirmasi." : "Pesanan biasanya siap diambil dalam 10–15 menit. Kamu dapat melacak prosesnya di Pesanan Saya."}</p>}</div>)}<a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#1e7e34] py-3 text-xs font-bold text-white"><MessageCircle size={16} />Hubungi via WhatsApp</a></main>;
    if (screen === "review") return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16"><div className="rounded-2xl border border-[#efe5d8] bg-card p-5 text-center"><p className="text-sm font-bold">Bagaimana pengalamanmu?</p><p className="mt-1 text-[10px] text-muted">Ulasanmu membantu kami jadi lebih baik</p><div className="mt-4 flex justify-center gap-2">{[1, 2, 3, 4, 5].map((n) => <button aria-label={`${n} bintang`} key={n} onClick={() => setRating(n)} className="text-3xl leading-none"><Star size={30} fill={n <= rating ? "#D4AF37" : "transparent"} className={n <= rating ? "text-gold" : "text-[#d7cdbf]"} /></button>)}</div><p className="mt-1 text-[10px] text-muted">{rating === 5 ? "Luar biasa!" : rating >= 4 ? "Menyenangkan" : rating >= 3 ? "Cukup baik" : "Kami akan berbenah"}</p></div><p className="mb-2 mt-5 text-xs font-bold">Apa yang kamu suka?</p><div className="flex flex-wrap gap-2">{["Rasa enak", "Porsi pas", "Fresh & hangat", "Pelayanan ramah", "Kemasan rapi"].map((tag) => <button key={tag} onClick={() => setReviewTags((tags) => tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])} className={`rounded-full border px-3 py-2 text-[10px] ${reviewTags.includes(tag) ? "border-maroon bg-maroon text-white" : "border-[#eadfd1] bg-white text-muted"}`}>{tag}</button>)}</div><textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Ceritakan pengalamanmu..." rows={4} className="mt-4 w-full resize-none rounded-xl border border-[#eadfd1] bg-white p-3 text-xs outline-none focus:border-gold" /><label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#d8cbb9] bg-white p-3 text-xs text-muted"><Gift size={16} />{photo ? "Foto berhasil dipilih" : "Tambah foto (opsional)"}<input type="file" accept="image/*" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onload = () => setPhoto(String(reader.result)); reader.readAsDataURL(file); } }} /></label>{photo && <img src={photo} alt="Pratinjau foto" className="mt-3 h-24 w-24 rounded-lg object-cover" />}<button onClick={() => { addReview({ productId: selectedOrder?.lines[0]?.id ?? "ayam-original", reviewerName: userSession?.name ?? "Alvaro Mahendra", rating, tags: reviewTags, comment, photo, replyAt: Date.now() + 5000 }); setComment(""); setReviewTags([]); setPhoto(undefined); setScreen("reviews"); }} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white">Kirim Ulasan</button></main>;
    return null;
  }

  return (
    <div className="app-shell">
      <StorageSync />
      {!splash && screen !== "auth" && screen !== "success" && <>
        <DesktopNav screen={screen} setScreen={setScreen} cartCount={cartCount} userName={userSession?.name ?? "Pelanggan"} unread={unreadCount} onNotifications={() => setNotificationsOpen(true)} />
        {renderHeader()}
      </>}
      <AnimatePresence mode="wait" initial={false}>
        {splash ? <SplashScreen onSkip={() => setSplash(false)} /> :
        screen === "auth" ? <motion.div key="auth" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}><AuthView onLogin={(session) => { logIn(session); setScreen("home"); }} /></motion.div> :
        screen === "success" ? <motion.div key="success" className="min-h-[100dvh]">{renderSuccess()}</motion.div> :
        <motion.div key={screen} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: .22 }} className="min-h-[calc(100dvh-76px)]">
          {screen === "home" || screen === "menu" ? renderHome() : screen === "cart" ? renderCart() : screen === "checkout" ? renderCheckout() : screen === "tracking" ? renderTracking() : screen === "account" ? renderAccount() : isSubPage ? renderSubpage() : null}
          <AnimatePresence>{screen === "home" && cartCount > 0 && <motion.button layout initial={{ y: 28, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 24, opacity: 0 }} whileTap={{ scale: .97 }} onClick={() => setScreen("cart")} className="fixed inset-x-4 bottom-[calc(88px+env(safe-area-inset-bottom))] z-30 flex w-auto max-w-none items-center justify-between gap-3 rounded-2xl border border-gold bg-maroon px-4 py-3 text-left text-white shadow-xl lg:inset-x-auto lg:bottom-8 lg:right-8 lg:w-[360px]"><span className="min-w-0 flex-1 truncate"><b className="block truncate text-xs">Keranjang • {cartCount} item</b><small className="mt-1 block truncate text-[10px] text-[#f2dda0]">{formatRupiah(total)}</small></span><ChevronRight size={20} className="shrink-0" /></motion.button>}</AnimatePresence>
        </motion.div>}
      </AnimatePresence>
      {!splash && !!userSession && screen !== "auth" && screen !== "success" && <DesktopFooter setScreen={setScreen} />}
      {!splash && !!userSession && screen !== "auth" && screen !== "success" && screen !== "checkout" && <FloatingNavBar screen={screen} setScreen={setScreen} cartCount={cartCount} />}
      {selectedProduct && <ProductDetailModal key={selectedProduct.id} product={selectedProduct} quantity={detailQuantity} note={detailNote} customerReviews={reviews} onQuantityChange={setDetailQuantity} onNoteChange={setDetailNote} onClose={closeProduct} onAdd={handleAddProduct} />}
      {renderNotifications()}
      <AnimatePresence>{toast && <motion.div initial={{ y: -8, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -8, opacity: 0 }} className="fixed inset-x-4 top-20 z-[70] mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-full border border-gold bg-card px-4 py-3 text-center text-xs font-bold text-maroon shadow-xl lg:top-24"><Check size={16} className="shrink-0 text-active" /><span>{toast}</span></motion.div>}</AnimatePresence>
    </div>
  );
}
