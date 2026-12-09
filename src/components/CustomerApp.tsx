"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowLeft, Bell, Check, ChevronDown, ChevronRight, CircleHelp, Clock3, Copy, CreditCard, Flame,
  Gift, Home, MapPin, Menu as MenuIcon, MessageCircle, Minus, Plus, Search, ShoppingBag,
  ShoppingCart, Star, UserRound, X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateOrderPricing, catalogItems, formatRupiah, type MenuCategory, type MenuItem, type PriceBreakdown, type ProductReview,
} from "@/data/menuData";
import {
  attachStorageSync, generateRenJiaReply, getAvailableStock, getCartAvailableStock, useRenJiaStore, type BankName, type CustomerOrder, type GeoPoint,
  type CustomerReview, type NewConnectedPayment, type PaymentMethod, type SavedAddress, type UserSession, type WalletName,
} from "@/store/useRenJiaStore";
import MapPinPicker, { BONDOWOSO_CENTER, distanceInKilometers } from "@/components/MapPinPicker";
import TrackingIllustration from "@/components/TrackingIllustration";
import SplashScreen from "@/components/SplashScreen";
import MenuProductImage from "@/components/MenuProductImage";

type Screen = "auth" | "home" | "menu" | "cart" | "checkout" | "success" | "tracking" | "account" | "addresses" | "payments" | "reviews" | "help" | "review";
const categories: MenuCategory[] = ["Semua", "Xiaolongbao", "Pelengkap", "Paket Bundling"];
const walletProviders: WalletName[] = ["ShopeePay", "DANA", "GoPay", "LinkAja", "OVO"];
const bankProviders: BankName[] = ["BCA", "BRI", "BNI", "Mandiri"];
const productGridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: .08, delayChildren: .1 } },
};
const productCardVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: .28 } },
};
const paymentColors: Record<WalletName | BankName, string> = {
  ShopeePay: "#EE4D2D", DANA: "#118EEA", GoPay: "#00AED6", LinkAja: "#E11B22", OVO: "#4C3494",
  BCA: "#1768AC", BRI: "#00529C", BNI: "#F15A22", Mandiri: "#003D79",
};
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

function StorageSync() {
  useEffect(() => attachStorageSync(), []);
  return null;
}

function QtyControl({ quantity, onChange, maxReached = false }: { quantity: number; onChange: (value: number) => void; maxReached?: boolean }) {
  return (
    <div onClick={(event) => event.stopPropagation()} className="flex items-center gap-3 rounded-full border border-[#eadfd1] bg-white px-2 py-1">
      <button aria-label="Kurangi jumlah" className="grid h-7 w-7 place-items-center rounded-full text-maroon" onClick={() => onChange(quantity - 1)}><Minus size={14} /></button>
      <span className="min-w-3 text-center text-sm font-bold">{quantity}</span>
      <button aria-label="Tambah jumlah" disabled={maxReached} className="grid h-7 w-7 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40" onClick={() => onChange(quantity + 1)}><Plus size={14} /></button>
    </div>
  );
}

function PricingBreakdownRows({ pricing, compact = false }: { pricing: PriceBreakdown; compact?: boolean }) {
  const labelClass = compact ? "text-[9px]" : "text-sm";
  const rowClass = compact ? "py-1" : "py-2";
  return (
    <div className={`${compact ? "text-[9px]" : "text-sm"} text-muted`}>
      <div className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Subtotal Produk</span><span>{formatRupiah(pricing.subtotal)}</span></div>
      <div className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Diskon Bundling{pricing.discountLabels.length > 0 && <small className="mt-0.5 block text-[8px] text-active">{pricing.discountLabels.join(" • ")}</small>}</span><span className={pricing.discount > 0 ? "font-bold text-active" : ""}>{pricing.discount > 0 ? `−${formatRupiah(pricing.discount)}` : formatRupiah(0)}</span></div>
      <div className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Pajak Pembelian (10%)</span><span>{formatRupiah(pricing.tax)}</span></div>
      <div className={`flex justify-between gap-3 ${rowClass}`}><span className={labelClass}>Ongkos Kirim</span><span>{pricing.deliveryFee > 0 ? formatRupiah(pricing.deliveryFee) : "Gratis"}</span></div>
      <div className={`mt-1 flex justify-between gap-3 border-t border-dashed border-[#dfd3c4] pt-3 font-extrabold text-espresso ${compact ? "text-[10px]" : "text-base"}`}><span>Total Pembayaran</span><span className="text-maroon">{formatRupiah(pricing.total)}</span></div>
    </div>
  );
}

function QrisIllustration() {
  const modules: { x: number; y: number }[] = [];
  const finders: [number, number][] = [[0, 0], [14, 0], [0, 14]];
  const isFinderArea = (x: number, y: number) => finders.some(([left, top]) => x >= left && x < left + 7 && y >= top && y < top + 7);
  for (let y = 0; y < 21; y += 1) {
    for (let x = 0; x < 21; x += 1) {
      if (isFinderArea(x, y)) continue;
      if ((x * 17 + y * 23 + x * y * 7) % 11 < 5) modules.push({ x: x + 2, y: y + 2 });
    }
  }
  return (
    <svg viewBox="0 0 25 25" className="h-full w-full" shapeRendering="crispEdges" aria-label="Ilustrasi QRIS; kode merchant resmi belum diunggah" role="img">
      <rect width="25" height="25" fill="white" />
      {modules.map(({ x, y }) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#7A1315" />)}
      {finders.map(([left, top]) => <g key={`${left}-${top}`} transform={`translate(${left + 2} ${top + 2})`} fill="#7A1315"><rect width="7" height="7" /><rect x="1" y="1" width="5" height="5" fill="white" /><rect x="2" y="2" width="3" height="3" /></g>)}
    </svg>
  );
}

function BottomNav({ screen, setScreen, cartCount }: { screen: Screen; setScreen: (screen: Screen) => void; cartCount: number }) {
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
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [password, setPassword] = useState("");
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onLogin({ name: name.trim() || "Pelanggan Ren Jia", contact: contact.trim() });
  }
  function demoLogin() {
    setName("Alvaro Mahendra");
    setContact("alvaro.mahendra@example.com");
    onLogin({ name: "Alvaro Mahendra", contact: "alvaro.mahendra@example.com" });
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
          <div className="mb-6"><p className="text-xs font-bold uppercase tracking-[.18em] text-maroon">Selamat datang</p><h2 className="mt-1 text-2xl font-extrabold text-espresso">Masuk ke Ren Jia</h2><p className="mt-1 text-sm text-muted">Masuk atau buat akun untuk mulai memesan.</p></div>
          <div className="mb-5 grid grid-cols-2 rounded-full border border-gold/70 bg-[#f7f0e5] p-1">
            <button onClick={() => setMode("login")} className={`rounded-full py-2.5 text-sm font-bold ${mode === "login" ? "bg-maroon text-white shadow" : "text-muted"}`}>Masuk</button>
            <button onClick={() => setMode("signup")} className={`rounded-full py-2.5 text-sm font-bold ${mode === "signup" ? "bg-maroon text-white shadow" : "text-muted"}`}>Daftar Akun</button>
          </div>
          <form onSubmit={submit} className="space-y-3">
            <label className="block text-xs font-semibold text-espresso">Nama Lengkap<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contoh: Alvaro Mahendra" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" /></label>
            <label className="block text-xs font-semibold text-espresso">Nomor WhatsApp / Email<input required value={contact} onChange={(event) => setContact(event.target.value)} placeholder="08xx atau nama@email.com" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" /></label>
            <label className="block text-xs font-semibold text-espresso">Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Masukkan password" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-sm outline-none focus:border-gold focus:ring-2 focus:ring-gold/20" /></label>
            <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} className="w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-md">{mode === "login" ? "Masuk ke Ren Jia" : "Buat Akun & Masuk"}</motion.button>
          </form>
          <div className="my-4 flex items-center gap-3 text-[10px] text-muted"><span className="h-px flex-1 bg-[#e7d9ca]" />atau<span className="h-px flex-1 bg-[#e7d9ca]" /></div>
          <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={demoLogin} className="w-full rounded-xl border border-gold bg-[#fff9e9] py-3 text-xs font-bold text-maroon">Masuk Cepat (Akun Demo Alvaro Mahendra)</motion.button>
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
        className="z-10 grid h-11 w-11 cursor-grab touch-pan-y place-items-center rounded-full border-2 border-gold bg-[#fffdf9] text-maroon active:cursor-grabbing disabled:cursor-wait"
        drag="x"
        dragConstraints={track}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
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
        ? <div className="h-20 w-20 shrink-0 rounded-lg border border-[#eee2d5] bg-white p-1"><QrisIllustration /></div>
        : <img src="/images/qris-renjia.png" alt="Kode QRIS Ren Jia Bondowoso" onError={onError} className="h-20 w-20 shrink-0 rounded-lg border border-[#eee2d5] bg-white object-contain p-1" />}
      <div><p className="text-xs font-extrabold text-espresso">QRIS Ren Jia Bondowoso</p><p className="mt-1 text-[10px] leading-relaxed text-muted">{failed ? "Ilustrasi kode saja. Unggah QRIS merchant resmi sebelum menerima pembayaran." : "Pindai kode ini melalui aplikasi pembayaran pilihanmu."}</p></div>
    </div>
  );
}

export default function CustomerApp() {
  const [screen, setScreen] = useState<Screen>("auth");
  const [splash, setSplash] = useState(true);
  const [category, setCategory] = useState<MenuCategory>("Semua");
  const [query, setQuery] = useState("");
  const [partner, setPartner] = useState<"ShopeeFood" | "GrabFood" | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<(typeof catalogItems)[number] | null>(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [detailNote, setDetailNote] = useState("");
  const [toast, setToast] = useState("");
  const [stockError, setStockError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [paymentConfirmationOpen, setPaymentConfirmationOpen] = useState(false);
  const [qrisCountdown, setQrisCountdown] = useState(120);
  const [clipboardMessage, setClipboardMessage] = useState("");
  const [sliderResetKey, setSliderResetKey] = useState(0);
  const [rating, setRating] = useState(5);
  const [reviewTags, setReviewTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState<string>();
  const [addressDraft, setAddressDraft] = useState("");
  const [addressLabel, setAddressLabel] = useState("Rumah");
  const [addressFormOpen, setAddressFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addressCoordinates, setAddressCoordinates] = useState<GeoPoint>(BONDOWOSO_CENTER);
  const [locationNotice, setLocationNotice] = useState("");
  const [locating, setLocating] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);
  const [paymentKind, setPaymentKind] = useState<"wallet" | "bank">("wallet");
  const [paymentProvider, setPaymentProvider] = useState<WalletName | BankName>("ShopeePay");
  const [paymentPhone, setPaymentPhone] = useState("");
  const [paymentError, setPaymentError] = useState("");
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
  const addresses = useRenJiaStore((state) => state.addresses);
  const selectedAddress = useRenJiaStore((state) => state.selectedAddress);
  const setQuantity = useRenJiaStore((state) => state.setQuantity);
  const setNote = useRenJiaStore((state) => state.setNote);
  const setService = useRenJiaStore((state) => state.setService);
  const setPayment = useRenJiaStore((state) => state.setPayment);
  const checkout = useRenJiaStore((state) => state.checkout);
  const setCustomerOrderStep = useRenJiaStore((state) => state.setCustomerOrderStep);
  const addReview = useRenJiaStore((state) => state.addReview);
  const publishReviewReply = useRenJiaStore((state) => state.publishReviewReply);
  const saveAddress = useRenJiaStore((state) => state.saveAddress);
  const selectAddress = useRenJiaStore((state) => state.selectAddress);
  const addConnectedPayment = useRenJiaStore((state) => state.addConnectedPayment);
  const addToCartFromOrder = useRenJiaStore((state) => state.addToCartFromOrder);
  const logIn = useRenJiaStore((state) => state.logIn);
  const logOut = useRenJiaStore((state) => state.logOut);
  const markNotificationsRead = useRenJiaStore((state) => state.markNotificationsRead);
  const selectedOrder = selectedOrderId ? customerOrders.find((order) => order.id === selectedOrderId) ?? null : null;
  const currentAddress = addresses[selectedAddress] ?? addresses[0];
  const addressDistance = currentAddress ? distanceInKilometers(currentAddress.coordinates, BONDOWOSO_CENTER) : 0;
  const orderPricing = useMemo(
    () => calculateOrderPricing(Object.entries(cart).map(([id, quantity]) => ({ id, quantity })), service),
    [cart, service],
  );
  const checkoutPaymentOptions = useMemo<PaymentMethod[]>(() => [
    "QRIS",
    ...(connectedPayments.some((item) => item.kind === "wallet") ? [] : ["E-Wallet" as const]),
    ...connectedPayments.map((item) => item.kind === "bank" ? `${item.provider} Virtual Account` as PaymentMethod : item.provider),
    ...(connectedPayments.some((item) => item.kind === "bank") ? [] : ["Transfer Bank VA" as const]),
    "COD Kurir Toko",
  ], [connectedPayments]);

  useEffect(() => {
    const timer = window.setTimeout(() => setSplash(false), 3200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!splash) setScreen(userSession ? "home" : "auth");
  }, [splash, userSession]);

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
    if (!paymentConfirmationOpen || payment !== "QRIS") return;
    const timer = window.setInterval(() => setQrisCountdown((remaining) => Math.max(0, remaining - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [paymentConfirmationOpen, payment]);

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
  const unreadCount = notificationsRead ? 0 : 3;
  const { total } = orderPricing;
  const confirmationBank = bankProviders.find((bank) => payment === `${bank} Virtual Account`) ?? "BCA";
  const bankPrefixes: Record<BankName, string> = { BCA: "3901", BRI: "2621", BNI: "8808", Mandiri: "70012" };
  const virtualAccountRaw = `${bankPrefixes[confirmationBank]}${String(nextOrderNumber).padStart(6, "0")}${String(total % 1_000_000).padStart(6, "0")}`;
  const virtualAccountNumber = virtualAccountRaw.replace(/(\d{4})(?=\d)/g, "$1 ");
  const visibleItems = catalogItems.filter((item) => (category === "Semua" || item.category === category) && item.name.toLowerCase().includes(query.toLowerCase()));
  const isSubPage = !["home", "menu", "cart", "checkout", "success", "tracking", "account"].includes(screen);
  const titles: Partial<Record<Screen, string>> = { menu: "Menu Lengkap", cart: "Keranjang Saya", checkout: "Checkout Pesanan", tracking: selectedOrderId ? "Detail Pesanan & Lacak Status" : "Pesanan Saya", account: "Akun Saya", addresses: "Alamat Pengiriman", payments: "Metode Pembayaran", reviews: "Riwayat Ulasan", help: "Pusat Bantuan", review: "Beri Ulasan" };

  function addOrChange(id: string, value: number) {
    setStockError("");
    setQuantity(id, Math.min(value, getAvailableStock(stock, id)));
  }
  function payNow() {
    setProcessingPayment(true);
    window.setTimeout(() => {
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
    }, 350);
  }

  function handleSwipeComplete() {
    if (payment === "QRIS" || payment === "Transfer Bank VA" || payment.endsWith("Virtual Account")) {
      setClipboardMessage("");
      setQrisCountdown(120);
      setPaymentConfirmationOpen(true);
      return;
    }
    payNow();
  }

  function cancelPaymentConfirmation() {
    setPaymentConfirmationOpen(false);
    setClipboardMessage("");
    setSliderResetKey((key) => key + 1);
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

  function openAddressForm(address?: SavedAddress) {
    setEditingAddressId(address?.id ?? null);
    setAddressLabel(address?.label ?? "");
    setAddressDraft(address?.street ?? "");
    setAddressCoordinates(address?.coordinates ?? BONDOWOSO_CENTER);
    setLocationNotice("");
    setAddressFormOpen(true);
  }

  function saveAddressForm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const street = addressDraft.trim();
    const label = addressLabel.trim();
    if (!street || !label) return;
    saveAddress({
      ...(editingAddressId ? { id: editingAddressId } : {}),
      label,
      street,
      coordinates: addressCoordinates,
    });
    setAddressFormOpen(false);
    setAddressDraft("");
    setLocationNotice("");
  }

  function locateAddress() {
    setLocating(true);
    setLocationNotice("");
    if (!navigator.geolocation) {
      setAddressCoordinates(BONDOWOSO_CENTER);
      setLocationNotice("GPS tidak tersedia. Pin dikembalikan ke pusat Bondowoso.");
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setAddressCoordinates({ lat: coords.latitude, lng: coords.longitude });
        setLocationNotice("Pin berhasil dipindahkan ke lokasi perangkatmu.");
        setLocating(false);
      },
      () => {
        setAddressCoordinates(BONDOWOSO_CENTER);
        setLocationNotice("Izin lokasi tidak tersedia. Pin dikembalikan ke pusat Bondowoso.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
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

  function addQuickItem(id: string) {
    const available = getCartAvailableStock(stock, cart, id);
    if (available === 0) {
      setToast("Menu ini sedang habis.");
      window.setTimeout(() => setToast(""), 2400);
      return;
    }
    setStockError("");
    setQuantity(id, (cart[id] ?? 0) + 1);
    setToast("Berhasil ditambahkan ke keranjang!");
    window.setTimeout(() => setToast(""), 2400);
  }

  function openProduct(item: (typeof catalogItems)[number]) {
    setSelectedProduct(item);
    setDetailQuantity(1);
    setDetailNote(notes[item.id] ?? "");
  }

  function ProductCard({ item, horizontal = false }: { item: (typeof catalogItems)[number]; horizontal?: boolean }) {
    const quantity = cart[item.id] ?? 0;
    const available = getAvailableStock(stock, item.id);
    const cartLimit = getCartAvailableStock(stock, cart, item.id);
    const outOfStock = available === 0;
    const itemReviews = [
      ...item.reviews,
      ...reviews.filter((review) => review.productId === item.id),
    ];
    const average = itemReviews.reduce((sum, review) => sum + review.rating, 0) / itemReviews.length;
    return (
      <motion.article
        role="button"
        tabIndex={0}
        variants={productCardVariants}
        whileHover={{ y: -3 }}
        whileTap={{ scale: .96 }}
        onClick={() => openProduct(item)}
        onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) openProduct(item); }}
        className={`cursor-pointer overflow-hidden rounded-2xl border border-[#efe5d8] bg-card text-left shadow-[0_3px_14px_rgba(60,40,28,.045)] ${outOfStock ? "opacity-65" : ""} ${horizontal ? "flex min-h-[130px] md:flex-col" : ""}`}
      >
        <div className={`relative shrink-0 overflow-hidden ${horizontal ? "h-[130px] w-[128px] md:h-48 md:w-full" : "h-[150px] w-full"}`}>
          <MenuProductImage item={item} sizes="(max-width: 430px) 45vw, (max-width: 1023px) 30vw, 25vw" className="transition-transform duration-300 md:hover:scale-105" />
          {item.badge && <span className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${item.category === "Paket Bundling" ? "border border-gold bg-gold text-maroon" : item.accent === "chili" ? "border border-[#f3b77b]/70 bg-[#9a4328] text-white" : "bg-maroon text-white"}`}>{item.accent === "chili" && <Flame size={10} className="text-[#ffd08a]" />}{item.badge}</span>}
          {!outOfStock && available <= 2 && <span className="absolute right-2 top-2 rounded-full bg-[#b34a18] px-2 py-1 text-[9px] font-extrabold text-white shadow">{`Sisa ${available} Porsi!`}</span>}
          {outOfStock && <span className="absolute inset-0 grid place-items-center bg-[#2B1E1A]/55 text-sm font-extrabold text-white">Stok Habis</span>}
        </div>
        <div className={`flex min-w-0 flex-1 flex-col justify-between p-3 ${horizontal ? "py-3 md:min-h-[135px]" : "min-h-[111px]"}`}>
          <div><h3 className="text-[13px] font-bold leading-tight text-espresso">{item.name}</h3><p className="mt-1 text-[10px] text-muted">{item.subtitle}</p><span className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#fff4d7] px-2 py-0.5 text-[9px] font-bold text-[#866000]">★ {average.toFixed(1)} <span className="font-medium text-muted">({itemReviews.length} ulasan)</span></span></div>
          <div className="mt-3 flex items-center justify-between gap-1">
            <span className="flex flex-col"><b className="text-[13px] font-extrabold text-maroon">{formatRupiah(item.price)}</b>{item.normalPrice !== undefined && <del className="text-[9px] text-muted">{formatRupiah(item.normalPrice)}</del>}</span>
            {quantity ? <QtyControl quantity={quantity} maxReached={quantity >= cartLimit} onChange={(v) => addOrChange(item.id, v)} /> : <button aria-label={`Tambah ${item.name}`} disabled={outOfStock || cartLimit === 0} onClick={(event) => { event.stopPropagation(); addQuickItem(item.id); }} className="grid h-8 w-8 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40"><Plus size={16} /></button>}
          </div>
        </div>
      </motion.article>
    );
  }

  function renderHeader() {
    return (
      <header className="flex items-center justify-between bg-maroon px-5 pb-4 pt-5 text-white lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          {screen !== "home" && screen !== "menu" && screen !== "success" && <button aria-label="Kembali" onClick={() => {
            if (screen === "tracking" && selectedOrderId) setSelectedOrderId(null);
            else setScreen(screen === "checkout" ? "cart" : screen === "cart" ? "home" : screen === "review" ? "tracking" : "account");
          }} className="mr-[-4px]"><ArrowLeft size={20} /></button>}
          <Image src="/images/logo-rj.png" alt="Logo Ren Jia" width={42} height={42} className="rounded-full border border-gold object-cover" />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{screen === "home" ? "Beranda" : titles[screen] ?? "Ren Jia Order"}</p>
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
      <div className="mx-auto w-full max-w-7xl bg-cream px-4 pb-0 pt-5 lg:px-8 lg:pt-7">
        <div className="flex rounded-full border border-gold bg-white p-1">
          {(["Pickup", "Delivery"] as const).map((choice) => <button key={choice} onClick={() => setService(choice)} className={`flex-1 rounded-full py-2 text-xs font-bold transition ${service === choice ? "bg-maroon text-white shadow" : "text-muted"}`}>{choice}</button>)}
        </div>
        <div className="mt-4 flex min-h-[46px] items-center gap-2 rounded-xl border border-gold bg-[#fff2ce] px-3 py-2 text-[10px] leading-relaxed text-maroon">
          <MapPin size={15} className="shrink-0" /><span><b>{service}:</b> {service === "Pickup" ? "Outlet Ren Jia Bondowoso • Siap dalam 10–15 menit (Gratis)" : "Jl. Ahmad Yani No. 45 • Kurir Toko Maks. 3 km (Rp 7.500)"}</span>
        </div>
      </div>
      <main className="mx-auto w-full max-w-7xl px-4 pb-36 pt-4 lg:px-8 lg:pb-16 lg:pt-6">
        <button onClick={() => setScreen("menu")} className="relative mb-5 flex h-[184px] w-full items-center justify-between overflow-hidden rounded-[20px] border border-gold bg-gradient-to-r from-[#641012] to-[#871a1c] px-5 text-left text-white shadow-soft md:h-[250px] md:px-10">
          <div className="relative z-10 max-w-2xl"><span className="w-fit rounded-full bg-gold px-3 py-1.5 text-[10px] font-bold text-maroon md:text-xs">Kukusan Bambu Autentik</span>
            <p className="mt-3 font-serif text-[23px] font-bold leading-tight md:mt-5 md:text-4xl">Fresh from the Steamer</p>
            <p className="mt-2 text-xs text-white/80 md:mt-3 md:text-base">Xiaolongbao dikukus segar setelah dipesan, untuk dinikmati selagi hangat.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-gold md:mt-6 md:text-sm">Jelajahi menu <ChevronRight size={16} /></span>
          </div>
          <Image src="/images/xlb-ayam.png" alt="Xiaolongbao ayam kukus Ren Jia" width={380} height={260} className="hidden h-[190px] w-[280px] rounded-2xl border border-gold/60 object-cover shadow-xl md:block lg:h-[215px] lg:w-[360px]" />
          <div className="steam absolute right-8 top-4 h-8 w-4 rounded-full border-l-2 border-white/25" /><div className="steam absolute right-14 top-2 h-8 w-4 rounded-full border-l-2 border-white/25" />
        </button>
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
            {visibleItems.map((item) => <ProductCard key={item.id} item={item} horizontal />)}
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
        <p className="mb-4 text-sm text-muted">{cartCount} item di keranjang</p>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(340px,.65fr)]">
          <div>
            <div className="space-y-3">{selected.map((item) => <div key={item.id} className="rounded-2xl border border-[#efe5d8] bg-card p-3 shadow-sm">
              <ProductCard item={item} horizontal />
              <label className="mt-2 block text-[10px] font-semibold text-muted">Catatan untuk menu ini<input value={notes[item.id] ?? ""} onChange={(event) => setNote(item.id, event.target.value)} placeholder="Contoh: Chili Oil dipisah" className="mt-1 w-full rounded-lg border border-[#eadfd1] bg-white px-3 py-2 text-xs text-espresso outline-none focus:border-gold" /></label>
            </div>)}</div>
            <button className="mt-4 w-full rounded-xl border border-dashed border-maroon/50 bg-white py-3 text-xs font-bold text-maroon lg:w-auto lg:px-6" onClick={() => setScreen("menu")}>+ Tambah menu lainnya</button>
          </div>
          <aside className="rounded-2xl border border-[#efe5d8] bg-card p-5 shadow-soft lg:sticky lg:top-28">
            <p className="mb-4 text-lg font-bold">Ringkasan pesanan</p><PricingBreakdownRows pricing={orderPricing} />
            <button onClick={() => setScreen("checkout")} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white shadow-md">Lanjut ke pembayaran <ChevronRight className="ml-1 inline" size={17} /></button>
          </aside>
        </div>
      </>}
    </main>;
  }

  function renderCheckout() {
    return <main className="mx-auto w-full max-w-7xl px-4 pb-36 pt-5 md:pb-12 lg:px-8 lg:pb-16 lg:pt-8">
      {stockError && <p role="alert" className="mb-4 rounded-xl border border-[#b34a18]/30 bg-[#fff1e8] px-4 py-3 text-xs font-semibold text-[#9a3811]">{stockError}</p>}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(360px,.7fr)]">
      <div className="space-y-4">
      <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 lg:p-6">
        <div className="flex items-center justify-between"><p className="text-base font-bold">Ringkasan pesanan</p><button className="text-xs font-bold text-maroon" onClick={() => setScreen("cart")}>Ubah keranjang</button></div>
        {catalogItems.filter((item) => cart[item.id]).map((item) => <div key={item.id} className="mt-3 flex justify-between text-sm"><span>{cart[item.id]}× {item.name}</span><b>{formatRupiah(item.price * cart[item.id])}</b></div>)}
        <div className="mt-3 border-t border-dashed border-[#dfd3c4] pt-3"><PricingBreakdownRows pricing={orderPricing} compact /></div>
      </section>
      <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 lg:p-6">
        <p className="mb-3 text-sm font-bold">Pilih Layanan</p>
        {(["Pickup", "Delivery"] as const).map((item) => <button key={item} onClick={() => setService(item)} className={`mb-2 flex w-full items-center justify-between rounded-xl border p-3 text-left ${service === item ? "border-maroon bg-[#fff7ed]" : "border-[#eadfd1] bg-white"}`}><span><b className="block text-xs">{item === "Pickup" ? "Ambil di konter" : "Diantar kurir toko"}</b><small className="mt-1 block text-[10px] text-muted">{item === "Pickup" ? "Siap 10–15 menit • Gratis" : "Maks. 3 km • Rp 7.500"}</small></span><span className={`grid h-5 w-5 place-items-center rounded-full border ${service === item ? "border-maroon bg-maroon text-white" : "border-[#cfc3b5]"}`}>{service === item && <Check size={12} />}</span></button>)}
        {service === "Delivery" && <div className="mt-2 flex items-center justify-between gap-3 rounded-xl bg-[#f8f2e9] p-3 text-[10px]"><span className="min-w-0"><MapPin size={13} className="mr-1 inline text-maroon" /><b className="mr-1">{currentAddress?.label ?? "Alamat pengiriman"}:</b>{currentAddress?.street ?? "Tambahkan alamat pengiriman"}<small className={`mt-1 block ${addressDistance <= 3 ? "text-[#1e7e34]" : "text-[#8a5c00]"}`}>Jarak {addressDistance.toFixed(1)} km dari outlet {addressDistance <= 3 ? "• Kurir toko tersedia" : "• Gunakan ShopeeFood / GrabFood"}</small></span><button onClick={() => setScreen("addresses")} className="shrink-0 font-bold text-maroon">Ubah</button></div>}
      </section>
      <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 lg:p-6">
        <p className="mb-3 text-sm font-bold">Luar Jangkauan Kurir Toko (&gt; 3 km) atau Pakai Promo Ongkir? Pesan via:</p>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setPartner("ShopeeFood")} className="flex min-h-[76px] items-center gap-2 rounded-xl border border-[#f3c6b7] bg-[#fff5f1] px-2 py-3 text-left">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EE4D2D]"><svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true"><path d="M8 11h16l-1.2 16H9.2L8 11Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><path d="M12 12V9a4 4 0 0 1 8 0v3M13 18v5m0-5-2-2m2 2 2-2m4 2v5m0-5c2-1 2-3 0-3s-2 2 0 3Z" stroke="white" strokeWidth="1.7" strokeLinecap="round"/></svg></span>
            <span><b className="block text-[11px] font-extrabold text-[#d84023]">ShopeeFood</b><small className="mt-1 block text-[9px] text-muted">Pesan via aplikasi</small></span>
          </button>
          <button onClick={() => setPartner("GrabFood")} className="flex min-h-[76px] items-center gap-2 rounded-xl border border-[#bfe1c8] bg-[#f1fbf3] px-2 py-3 text-left">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#00B14F]"><svg viewBox="0 0 32 32" className="h-6 w-6" fill="none" aria-hidden="true"><path d="M10 6v8m4-8v8m-8-8v7a6 6 0 0 0 6 6v7m10-20v20m0-20c-4 3-5 8-5 12h5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
            <span><b className="block text-[11px] font-extrabold text-[#008e40]">GrabFood</b><small className="mt-1 block text-[9px] text-muted">Pesan via aplikasi</small></span>
          </button>
        </div>
      </section>
      </div>
      <aside className="space-y-4 lg:sticky lg:top-28">
      <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 lg:p-6">
        <p className="mb-3 text-sm font-bold">Pilih Metode Pembayaran</p>
        {checkoutPaymentOptions.map((method) => {
          const connected = connectedPayments.find((item) => method === (item.kind === "bank" ? `${item.provider} Virtual Account` : item.provider));
          return <button key={method} onClick={() => setPayment(method)} className={`flex w-full items-center justify-between rounded-lg border-b border-[#f1e9df] px-2 py-3 last:border-0 ${payment === method ? "bg-[#fff8e8]" : ""}`}>
            <span className="flex min-w-0 items-center gap-2 text-xs">{connected ? <PaymentBrandBadge brand={connected.provider} /> : method === "E-Wallet" ? <PaymentBrandGroup brands={walletProviders} /> : method === "Transfer Bank VA" ? <PaymentBrandGroup brands={bankProviders} /> : <span className="grid h-9 w-12 shrink-0 place-items-center rounded-lg bg-maroon text-[9px] font-extrabold text-white">{method === "QRIS" ? "QRIS" : "COD"}</span>}<span>{method}</span></span>
            <span className={`grid h-[18px] w-[18px] place-items-center rounded-full border ${payment === method ? "border-maroon bg-maroon text-white" : "border-[#cfc3b5]"}`}>{payment === method && <Check size={11} />}</span>
          </button>;
        })}
        {connectedPayments.length === 0 && <button onClick={() => setScreen("payments")} className="mt-2 text-left text-[10px] font-bold text-maroon">+ Tambah E-Wallet / Bank</button>}
        {payment === "QRIS" && <QrisCard failed={qrisImageFailed} onError={() => setQrisImageFailed(true)} />}
      </section>
      <section className="rounded-2xl border border-[#efe5d8] bg-card p-4 lg:p-6"><PricingBreakdownRows pricing={orderPricing} /><div className="mt-5"><CheckoutSlider total={total} onComplete={handleSwipeComplete} processing={processingPayment} resetKey={sliderResetKey} /><p className="mt-2 text-center text-[10px] text-muted">{processingPayment ? "Pembayaran sedang diproses..." : "Geser tombol ke kanan untuk membayar"}</p></div></section>
      </aside>
      </div>
      <AnimatePresence>
        {paymentConfirmationOpen && <motion.div
          key="payment-confirmation"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={cancelPaymentConfirmation}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-confirmation-title"
            onClick={(event) => event.stopPropagation()}
            initial={{ opacity: 0, y: 20, scale: .96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: .98 }}
            transition={{ type: "spring", damping: 26 }}
            className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-gold bg-card p-5 shadow-2xl sm:p-7"
          >
            <h2 id="payment-confirmation-title" className="text-center text-xl font-extrabold text-maroon">{payment === "QRIS" ? "Konfirmasi Pembayaran QRIS" : "Konfirmasi Pembayaran"}</h2>
            <p className="mt-1 text-center text-xs text-muted">Pastikan pembayaranmu sudah dilakukan sebelum melanjutkan.</p>
            {payment === "QRIS" ? <>
              <QrisCard failed={qrisImageFailed} onError={() => setQrisImageFailed(true)} />
              <p className="mt-3 text-center text-[10px] font-extrabold tracking-wide text-espresso">REN JIA ORDER • BONDOWOSO</p>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#f7f0e5] p-3 text-xs"><span className="text-muted">Total pembayaran, termasuk Pajak Pembelian 10%</span><b className="shrink-0 text-maroon">{formatRupiah(total)}</b></div>
              <p className={`mt-3 text-center text-xs font-bold ${qrisCountdown ? "text-muted" : "text-[#b3261e]"}`}>{qrisCountdown ? `Kode berlaku ${String(Math.floor(qrisCountdown / 60)).padStart(2, "0")}:${String(qrisCountdown % 60).padStart(2, "0")}` : "Kode QRIS telah kedaluwarsa."}</p>
            </> : <>
              <div className="mt-5 rounded-2xl border border-gold bg-[#fffaf0] p-4">
                <p className="text-center text-[10px] font-bold uppercase tracking-wider text-muted">{confirmationBank} Virtual Account</p>
                <p className="mt-2 break-all text-center text-lg font-extrabold tracking-wider text-maroon">{virtualAccountNumber}</p>
                <button onClick={copyVirtualAccount} className="mx-auto mt-3 flex items-center gap-2 rounded-full border border-gold px-4 py-2 text-xs font-bold text-maroon"><Copy size={14} />Salin Nomor VA</button>
                {clipboardMessage && <p role="status" className="mt-2 text-center text-[10px] text-muted">{clipboardMessage}</p>}
              </div>
              <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-[#f7f0e5] p-3 text-xs"><span className="text-muted">Total pembayaran, termasuk Pajak Pembelian 10%</span><b className="shrink-0 text-maroon">{formatRupiah(total)}</b></div>
            </>}
            <button disabled={payment === "QRIS" && qrisCountdown === 0} onClick={() => { setPaymentConfirmationOpen(false); payNow(); }} className="mt-5 w-full rounded-xl bg-maroon py-3.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">Saya Sudah Bayar</button>
            <button onClick={cancelPaymentConfirmation} className="mt-2 w-full rounded-xl border border-gold py-3 text-sm font-bold text-maroon">Batalkan</button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>
      <AnimatePresence>{partner && <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-black/45 p-0 lg:items-center lg:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPartner(null)}><motion.div role="dialog" aria-modal="true" aria-labelledby="partner-modal-title" onClick={(event) => event.stopPropagation()} initial={{ y: 80, opacity: 0, scale: .96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", damping: 26 }} className="relative w-full max-w-[480px] rounded-t-[28px] bg-[#fffdf9] px-6 pb-8 pt-5 shadow-2xl lg:rounded-3xl"><button aria-label="Tutup" onClick={() => setPartner(null)} className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-[#f3ece3]"><X size={18} /></button><div className={`mx-auto grid h-14 w-14 place-items-center rounded-2xl ${partner === "GrabFood" ? "bg-[#00B14F]" : "bg-[#EE4D2D]"}`}><svg viewBox="0 0 32 32" className="h-8 w-8" fill="none" aria-hidden="true">{partner === "GrabFood" ? <path d="M10 5v8m4-8v8m-8-8v7a6 6 0 0 0 6 6v8m10-21v21m0-21c-4 3-5 8-5 12h5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /> : <><path d="M7 11h18l-1 16H8L7 11Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><path d="M12 12V9a4 4 0 0 1 8 0v3m-7 6v5m0-5-2-2m2 2 2-2" stroke="white" strokeWidth="2" strokeLinecap="round"/></>}</svg></div><h3 id="partner-modal-title" className="mt-3 text-center text-lg font-extrabold">{partner}</h3><p className="mt-1 text-center text-xs text-muted">Lanjutkan pesanan Ren Jia melalui aplikasi {partner}.</p><div className="mt-5 rounded-xl bg-[#f8f2e9] p-4 text-xs leading-relaxed"><b>Pesan dengan promo dan pilihan kurir yang lebih luas.</b><p className="mt-1 text-muted">Ketersediaan layanan dan ongkos kirim akan ditampilkan di aplikasi {partner}.</p></div><a href={partner === "GrabFood" ? "https://food.grab.com/" : "https://shopee.co.id/m/shopeefood"} target="_blank" rel="noreferrer" className="mt-5 block rounded-xl bg-maroon py-3.5 text-center text-sm font-bold text-white">Lanjutkan ke Aplikasi <ChevronRight size={16} className="ml-1 inline" /></a><button onClick={() => setPartner(null)} className="mt-2 w-full rounded-xl py-3 text-sm font-bold text-muted">Kembali</button></motion.div></motion.div>}</AnimatePresence>
    </main>;
  }

  function renderProductDetail() {
    if (!selectedProduct) return <AnimatePresence />;
    const product = selectedProduct;
    const addableStock = getCartAvailableStock(stock, cart, product.id);
    const availableStock = (cart[product.id] ?? 0) + addableStock;
    const outOfStock = availableStock === 0;
    function addProduct(buyNow: boolean) {
      if (outOfStock || detailQuantity > addableStock) {
        setToast(outOfStock ? "Menu ini sedang habis." : `Stok yang dapat ditambahkan ${addableStock} porsi.`);
        window.setTimeout(() => setToast(""), 2400);
        return;
      }
      setQuantity(product.id, (cart[product.id] ?? 0) + detailQuantity);
      setNote(product.id, detailNote.trim());
      setSelectedProduct(null);
      setToast("Berhasil ditambahkan ke keranjang!");
      window.setTimeout(() => setToast(""), 2600);
      if (buyNow) setScreen("checkout");
    }
    return <AnimatePresence>
      <motion.div key="product-detail-overlay" className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 lg:items-center lg:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedProduct(null)}>
        <motion.section role="dialog" aria-modal="true" aria-labelledby="product-detail-title" onClick={(event) => event.stopPropagation()} initial={{ y: 80, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 70, opacity: 0, scale: .98 }} transition={{ type: "spring", damping: 27, stiffness: 260 }} className="relative max-h-[92dvh] w-full max-w-4xl overflow-auto rounded-t-[28px] bg-card shadow-2xl lg:grid lg:grid-cols-2 lg:rounded-3xl">
          <button aria-label="Tutup detail produk" onClick={() => setSelectedProduct(null)} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/90 text-espresso shadow"><X size={19} /></button>
          <div className="relative h-56 shrink-0 overflow-hidden lg:h-full lg:min-h-[560px]"><MenuProductImage item={product} sizes="(max-width: 1023px) 100vw, 50vw" className="" />{product.badge && <span className={`absolute bottom-4 left-4 inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold ${product.category === "Paket Bundling" ? "border border-gold bg-gold text-maroon" : product.accent === "chili" ? "border border-[#f3b77b]/70 bg-[#9a4328] text-white" : "bg-gold text-maroon"}`}>{product.accent === "chili" && <Flame size={13} className="text-[#ffd08a]" />}{product.badge}</span>}</div>
          <div className="p-5 sm:p-7 lg:flex lg:flex-col lg:justify-center lg:p-10">
            <p className="text-[10px] font-bold uppercase tracking-[.18em] text-maroon">{product.category}</p>
            <h2 id="product-detail-title" className="mt-1 text-2xl font-extrabold text-espresso">{product.name}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{product.description}</p>
            <div className="mt-4 flex flex-wrap gap-2"><span className="rounded-full border border-gold/60 bg-[#fff9e9] px-3 py-1.5 text-xs font-semibold text-maroon">{product.portion}</span><span className="rounded-full bg-[#f2ece4] px-3 py-1.5 text-xs text-muted">Dimasak saat dipesan</span></div>
            <p className={`mt-2 text-xs font-extrabold ${outOfStock ? "text-maroon" : availableStock <= 2 ? "text-[#b34a18]" : "text-active"}`}>{outOfStock ? "Stok Habis" : availableStock <= 2 ? `Sisa ${availableStock} Porsi!` : `Stok tersedia • ${availableStock} porsi`}</p>
            <div className="mt-4 rounded-xl bg-[#f7f1e8] p-3 text-xs leading-relaxed text-muted"><b className="text-espresso">Saran penyajian</b><p className="mt-1">{product.servingTip}</p></div>
            <div className="mt-5 flex items-center justify-between"><span className="flex flex-col"><b className="text-lg font-extrabold text-maroon">{formatRupiah(product.price * detailQuantity)}</b>{product.normalPrice !== undefined && <del className="text-xs text-muted">{formatRupiah(product.normalPrice * detailQuantity)}</del>}</span><div className="flex items-center gap-3 rounded-full border border-[#eadfd1] bg-white p-1"><button aria-label="Kurangi jumlah produk" onClick={() => setDetailQuantity((qty) => Math.max(1, qty - 1))} className="grid h-8 w-8 place-items-center rounded-full text-maroon"><Minus size={15} /></button><span className="min-w-4 text-center text-sm font-bold">{detailQuantity}</span><button aria-label="Tambah jumlah produk" disabled={addableStock === 0 || detailQuantity >= addableStock} onClick={() => setDetailQuantity((qty) => Math.min(addableStock, qty + 1))} className="grid h-8 w-8 place-items-center rounded-full bg-maroon text-white disabled:cursor-not-allowed disabled:opacity-40"><Plus size={15} /></button></div></div>
            <label className="mt-4 block text-xs font-semibold text-espresso">Catatan pesanan<input value={detailNote} onChange={(event) => setDetailNote(event.target.value)} placeholder="Contoh: Chili Oil dipisah" className="mt-1.5 h-11 w-full rounded-xl border border-[#e7d9ca] bg-white px-3 text-xs outline-none focus:border-gold" /></label>
            <div className="mt-5 grid gap-2 sm:grid-cols-2"><motion.button disabled={addableStock === 0 || detailQuantity > addableStock} whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => addProduct(false)} className="rounded-xl border border-maroon py-3 text-sm font-bold text-maroon disabled:cursor-not-allowed disabled:opacity-40">+ Tambah ke Keranjang</motion.button><motion.button disabled={addableStock === 0 || detailQuantity > addableStock} whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => addProduct(true)} className="rounded-xl bg-maroon py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Beli Sekarang</motion.button></div>
            <ProductReviewsSection item={product} customerReviews={reviews} />
          </div>
        </motion.section>
      </motion.div>
    </AnimatePresence>;
  }

  function renderNotifications() {
    if (!notificationsOpen) return <AnimatePresence />;
    const currentStatus = activeOrder ? ["Pesanan sudah diterima oleh outlet.", "Xiaolongbao sedang dikukus.", "Pesanan siap diambil atau diantar.", "Pesanan selesai. Selamat menikmati!"][activeOrder.step - 1] : "Pesan sekarang dan pantau status pesananmu di sini.";
    const notifications = [
      { title: "Promo Hangat!", body: "Gratis Chili Oil untuk pembelian 2 porsi Xiaolongbao.", time: "Baru saja", icon: Gift },
      { title: "Kurir Toko Bondowoso", body: "Kurir siap mengantar pesanan hingga jarak 3 km.", time: "10 menit lalu", icon: MapPin },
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
    const steps = ["Pesanan Diterima", "Sedang Dikukus", "Siap Diambil / Diantar", "Selesai"];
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
          <TrackingIllustration step={order.step} service={order.service} />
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
    const statusMessage = ["Pesanan diterima dan sedang disiapkan.", "Xiaolongbao sedang dikukus fresh.", "Pesanan siap diambil atau diantar.", "Pesanan selesai. Selamat menikmati!"][current - 1];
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
        <div className="relative">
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
          return <div key={step} className="relative z-[1] flex h-20 items-center gap-3">
            <span className={`relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full ${number === 4 && current === 4 ? "bg-gold text-maroon" : complete ? "bg-active text-white" : active ? "border-2 border-gold bg-maroon text-white" : "border border-[#d4c9ba] bg-white text-muted"}`}>{complete || number === 4 && current === 4 ? <Check size={14} /> : active ? <span className="h-2 w-2 rounded-full bg-gold" /> : <span className="h-2 w-2 rounded-full bg-[#d4c9ba]" />}{active && <motion.span className="absolute -inset-1 rounded-full border-2 border-gold" animate={{ scale: [1, 1.45, 1], opacity: [.7, 0, .7] }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }} />}</span>
            <TrackingIllustration step={number} service={order.service} />
            <div className="min-w-0 flex-1"><p className={`text-xs font-bold ${active || complete ? "text-espresso" : "text-muted"}`}>{step}{active && number === 2 && <span className="ml-2 inline-flex items-end gap-1 align-middle">{[0, 1, 2].map((line) => <i key={line} className="steam h-3 w-1 rounded-full bg-gold/80" />)}</span>}</p>{active && number === 3 && <p className="mt-1 text-[10px] text-muted">{order.service === "Pickup" ? "Pesanan siap diambil di konter." : "Kurir toko segera mengantar pesanan."}</p>}</div>
          </div>;
        })}</div>
      </section>
      {current === 3 && <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .97 }} onClick={() => setCustomerOrderStep(order.id, 4)} className="mt-3 w-full rounded-xl border border-gold bg-maroon py-3.5 text-sm font-extrabold text-white shadow-md">Pesanan Selesai</motion.button>}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <motion.button disabled={current < 4} whileHover={current >= 4 ? { y: -2 } : undefined} whileTap={current >= 4 ? { scale: .96 } : undefined} onClick={() => setScreen("review")} className={`rounded-full border py-3 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50 ${current === 4 ? "border-gold bg-[#fff4d7] text-maroon shadow-sm" : "border-gold text-maroon"}`}><Star size={14} className="mr-1 inline" />Beri Ulasan</motion.button>
        <motion.button whileHover={{ y: -2 }} whileTap={{ scale: .96 }} onClick={() => { addToCartFromOrder(order); setScreen("cart"); }} className="rounded-full bg-maroon py-3 text-xs font-bold text-white">Pesan Lagi</motion.button>
      </div>
    </main>;
  }

  function renderAccount() {
    const rows: { title: string; detail: string; icon: typeof MapPin; to: Screen }[] = [
      { title: "Alamat Pengiriman", detail: `${addresses.length} alamat tersimpan`, icon: MapPin, to: "addresses" },
      { title: "Metode Pembayaran", detail: "Kelola pembayaranmu", icon: CreditCard, to: "payments" },
      { title: "Riwayat Ulasan", detail: `${reviews.length} ulasan`, icon: Star, to: "reviews" },
      { title: "Pusat Bantuan", detail: "FAQ & hubungi kami", icon: CircleHelp, to: "help" },
    ];
    return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16 lg:pt-8">
      <section className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-maroon to-[#982d29] p-4 text-white"><Image src="/images/logo-rj.png" width={55} height={55} alt="Ren Jia" className="rounded-full border-2 border-gold" /><div><p className="text-base font-extrabold">{userSession?.name ?? "Pelanggan Ren Jia"}</p><p className="mt-1 text-[10px] text-white/70">{userSession?.contact ?? "Member"} • Bondowoso</p></div></section>
      <div className="mt-4 space-y-2">{rows.map(({ title, detail, icon: Icon, to }) => <button onClick={() => setScreen(to)} key={title} className="flex w-full items-center gap-3 rounded-xl border border-[#efe5d8] bg-card p-4 text-left"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f7eee3] text-maroon"><Icon size={17} /></span><span className="flex-1"><b className="block text-xs">{title}</b><small className="mt-1 block text-[10px] text-muted">{detail}</small></span><ChevronRight size={17} className="text-muted" /></button>)}</div>
      <a href="/pos" className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-maroon bg-white py-3 text-xs font-bold text-maroon"><ShoppingBag size={15} />Buka Outlet POS <ChevronRight size={15} /></a>
      <button onClick={() => { logOut(); setScreen("auth"); }} className="mt-3 w-full rounded-xl border border-[#e7d9ca] bg-white py-3 text-xs font-bold text-muted">Keluar Akun (Logout)</button>
    </main>;
  }

  function renderAddresses() {
    return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16">
      <p className="mb-3 text-xs text-muted">Simpan titik rumah agar kami dapat menghitung jangkauan kurir toko.</p>
      <div className="space-y-2">{addresses.map((address, index) => {
        const distance = distanceInKilometers(address.coordinates, BONDOWOSO_CENTER);
        return <article key={address.id} className={`flex items-center gap-2 rounded-xl border p-3 ${selectedAddress === index ? "border-maroon bg-[#fff8ef]" : "border-[#efe5d8] bg-card"}`}>
          <button onClick={() => selectAddress(index)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
            <MapPin size={18} className="mt-0.5 shrink-0 text-maroon" />
            <span className="min-w-0 flex-1 text-xs"><b className="block">{address.label}{index === 0 ? " • Utama" : ""}</b><span className="mt-1 block leading-relaxed text-muted">{address.street}</span><small className="mt-1 block text-[9px] text-muted">{distance.toFixed(1)} km dari outlet</small></span>
            {selectedAddress === index && <Check size={16} className="shrink-0 text-maroon" />}
          </button>
          <button aria-label={`Ubah alamat ${address.label}`} onClick={() => openAddressForm(address)} className="shrink-0 rounded-full border border-gold px-3 py-2 text-[10px] font-bold text-maroon">Ubah</button>
        </article>;
      })}</div>
      {!addressFormOpen
        ? <button onClick={() => openAddressForm()} className="mt-4 w-full rounded-xl border border-dashed border-maroon/50 bg-white py-3 text-xs font-bold text-maroon">+ Tambah Alamat Baru</button>
        : <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl border border-[#eadfce] bg-card p-4">
          <h2 className="text-sm font-extrabold">{editingAddressId ? "Ubah Alamat" : "Tambah Alamat Baru"}</h2>
          <form onSubmit={saveAddressForm} className="mt-3 space-y-3">
            <label className="block text-[10px] font-semibold">Nama alamat<input required value={addressLabel} onChange={(event) => setAddressLabel(event.target.value)} placeholder="Rumah, kantor, dan lainnya" className="mt-1 w-full rounded-xl border border-[#eadfd1] bg-white px-3 py-3 text-xs outline-none focus:border-gold" /></label>
            <label className="block text-[10px] font-semibold">Alamat lengkap<textarea required value={addressDraft} onChange={(event) => setAddressDraft(event.target.value)} placeholder="Nomor rumah, jalan, kelurahan..." rows={2} className="mt-1 w-full resize-none rounded-xl border border-[#eadfd1] bg-white px-3 py-3 text-xs outline-none focus:border-gold" /></label>
            <MapPinPicker
              point={addressCoordinates}
              onChange={(point) => { setAddressCoordinates(point); setLocationNotice(""); }}
              distanceKm={distanceInKilometers(addressCoordinates, BONDOWOSO_CENTER)}
              onLocate={locateAddress}
              locating={locating}
              notice={locationNotice}
            />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setAddressFormOpen(false)} className="rounded-xl border border-[#eadfd1] py-3 text-xs font-bold text-muted">Batal</button>
              <button type="submit" className="rounded-xl bg-maroon py-3 text-xs font-bold text-white">Simpan Alamat</button>
            </div>
          </form>
        </motion.section>}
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
        return <button key={item.id} onClick={() => setPayment(method)} className={`mt-2 flex w-full items-center justify-between rounded-xl border p-4 text-left ${payment === method ? "border-maroon bg-[#fff8ef]" : "border-[#efe5d8] bg-card"}`}>
          <span className="flex min-w-0 items-center gap-3 text-xs"><PaymentBrandBadge brand={item.provider} /><span className="min-w-0"><b className="block">{method}</b><small className="mt-1 block text-[10px] text-muted">{item.kind === "wallet" ? `Terhubung • ${item.phone}` : "Terhubung • siap digunakan"}</small></span></span>
          {payment === method && <Check size={17} className="shrink-0 text-maroon" />}
        </button>;
      })}
      <button onClick={() => setPayment("COD Kurir Toko")} className={`mt-2 flex w-full items-center justify-between rounded-xl border p-4 text-xs ${payment === "COD Kurir Toko" ? "border-maroon bg-[#fff8ef]" : "border-[#efe5d8] bg-card"}`}><span className="flex items-center gap-3"><CreditCard size={18} className="text-maroon" />COD Kurir Toko</span>{payment === "COD Kurir Toko" && <Check size={17} className="text-maroon" />}</button>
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
    if (screen === "addresses") return renderAddresses();
    if (screen === "payments") return renderPayments();
    if (screen === "reviews") return <main className="mx-auto w-full max-w-4xl px-4 pb-36 pt-5 lg:px-8 lg:pb-16">{reviews.length === 0 ? <div className="rounded-xl bg-white p-8 text-center text-xs text-muted">Belum ada ulasan. Setelah memesan, bagikan pengalamanmu ya!</div> : reviews.map((review) => <article key={review.id} className="mb-3 rounded-2xl border border-[#efe5d8] bg-card p-4"><div className="flex justify-between gap-3"><b className="text-xs">{review.reviewerName}</b><span className="shrink-0 text-[11px] text-gold">{"★".repeat(review.rating)}{"☆".repeat(Math.max(0, 5 - review.rating))}</span></div><p className="mt-1 text-[10px] text-muted">{catalogItems.find((item) => item.id === review.productId)?.name ?? "Menu Ren Jia"} • {new Date(review.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</p><p className="mt-2 text-xs leading-relaxed">{review.comment || "Pengalaman yang menyenangkan!"}</p><p className="mt-2 text-[10px] text-muted">{review.tags.join(" · ")}</p>{review.photo && <img src={review.photo} alt="Foto ulasan pelanggan" className="mt-3 h-24 w-24 rounded-lg object-cover" />}{!review.reply ? <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#f6efe5] px-3 py-2 text-[10px] text-muted"><span className="flex gap-0.5"><i className="h-1 w-1 animate-bounce rounded-full bg-gold" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:120ms]" /><i className="h-1 w-1 animate-bounce rounded-full bg-gold [animation-delay:240ms]" /></span>Ren Jia Bondowoso sedang mengetik balasan...</motion.div> : <motion.div initial={{ opacity: 0, y: 14, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="mt-3 rounded-xl border border-gold/50 bg-[#fff9e9] p-3 text-[10px]"><b className="text-maroon">Balasan dari Ren Jia Bondowoso</b><p className="mt-1 leading-relaxed text-espresso">{review.reply}</p></motion.div>}</article>)}</main>;
    if (screen === "help") return <main className="px-4 pb-10 pt-5"><p className="mb-3 text-xs text-muted">Ada yang bisa kami bantu?</p>{["Bagaimana cara memesan?", "Berapa lama pesanan disiapkan?", "Apakah kurir toko melayani luar 3 km?"].map((faq, i) => <div key={faq} className="mb-2 rounded-xl border border-[#efe5d8] bg-card"><button onClick={() => setExpandedFaq(expandedFaq === i ? null : i)} className="flex w-full items-center justify-between p-4 text-left text-xs font-bold">{faq}<ChevronDown size={16} className={expandedFaq === i ? "rotate-180" : ""} /></button>{expandedFaq === i && <p className="px-4 pb-4 text-[11px] leading-relaxed text-muted">{i === 0 ? "Pilih menu, tambahkan ke keranjang, lalu geser tombol pembayaran untuk konfirmasi." : i === 1 ? "Pickup biasanya siap dalam 10–15 menit. Kamu dapat melacak prosesnya di Pesanan Saya." : "Untuk jarak lebih dari 3 km, pesan melalui ShopeeFood atau GrabFood."}</p>}</div>)}<a href="https://wa.me/6281234567890" target="_blank" rel="noreferrer" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-[#1e7e34] py-3 text-xs font-bold text-white"><MessageCircle size={16} />Hubungi via WhatsApp</a></main>;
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
      {!splash && !!userSession && screen !== "auth" && screen !== "success" && screen !== "checkout" && <BottomNav screen={screen} setScreen={setScreen} cartCount={cartCount} />}
      {renderProductDetail()}
      {renderNotifications()}
      <AnimatePresence>{toast && <motion.div initial={{ y: -8, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: -8, opacity: 0 }} className="fixed inset-x-4 top-20 z-[70] mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-full border border-gold bg-card px-4 py-3 text-center text-xs font-bold text-maroon shadow-xl lg:top-24"><Check size={16} className="shrink-0 text-active" /><span>{toast}</span></motion.div>}</AnimatePresence>
    </div>
  );
}
