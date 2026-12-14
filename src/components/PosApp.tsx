"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Check, ChefHat, ChevronRight, CircleDollarSign, ClipboardList, Clock3, Coffee, Copy, CreditCard, Download, Minus, Plus, RotateCcw, ShoppingBag, Store } from "lucide-react";
import { calculateOrderPricing, catalogItems, formatRupiah, type MenuCategory } from "@/data/menuData";
import { attachStorageSync, clampQuantitiesToStock, DAILY_STOCK_LIMIT, getAvailableStock, getCartAvailableStock, useRenJiaStore, type KitchenPayment, type OrderLine, type PaidOrder } from "@/store/useRenJiaStore";
import ProductVisual from "@/components/ProductVisual";
import { useEffect } from "react";

type PosTab = "Kasir" | "Online" | "Dapur" | "Laporan";
const posCategories: MenuCategory[] = ["Semua", "Xiaolongbao", "Pelengkap", "Paket Bundling"];

function StorageSync() {
  useEffect(() => attachStorageSync(), []);
  return null;
}

function localDateKey(timestamp: number) {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function csvCell(value: string | number) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function DailySalesChart({ orders }: { orders: PaidOrder[] }) {
  const hours = Array.from({ length: 12 }, (_, index) => index + 10);
  const transactions = hours.map((hour) => orders.filter((order) => new Date(order.paidAt).getHours() === hour).length);
  const peak = Math.max(1, ...transactions);
  const productCounts = new Map<string, number>();
  orders.forEach((order) => order.lines.forEach((line) => {
    productCounts.set(line.id, (productCounts.get(line.id) ?? 0) + line.quantity);
  }));
  const topProducts = [...productCounts.entries()]
    .map(([id, count]) => ({ name: catalogItems.find((item) => item.id === id)?.name ?? id, count }))
    .sort((left, right) => right.count - left.count);
  const maxProductCount = Math.max(1, ...topProducts.map((item) => item.count));
  return (
    <section className="grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
      <article className="w-full max-w-full overflow-hidden rounded-2xl border border-gold bg-card p-4">
        <div className="flex items-start justify-between"><div><h2 className="text-sm font-extrabold">Bagan Grafik Pembelian Harian</h2><p className="mt-1 text-[10px] text-muted">Jumlah transaksi per jam • 10.00–21.00</p></div><BarChart3 size={18} className="text-maroon" /></div>
        <div className="mt-4 w-full max-w-full">
          {orders.length === 0 && <p className="mb-2 text-center text-[10px] font-semibold text-muted">Belum ada transaksi hari ini</p>}
          <svg viewBox="0 0 340 170" role="img" aria-label="Grafik jumlah transaksi per jam hari ini" className="block h-auto w-full max-w-full">
            {[0, 1, 2, 3].map((line) => <g key={line}><line x1="25" x2="322" y1={132 - line * 36} y2={132 - line * 36} stroke="#eadfd1" strokeDasharray="4 5" /><text x="2" y={135 - line * 36} fill="#8C827A" fontSize="9">{Math.round(peak * line / 3)}</text></g>)}
            {transactions.map((count, index) => {
              const height = count === 0 ? 2 : Math.max(5, count / peak * 88);
              const x = 30 + index * 24;
              return <g key={hours[index]}><rect x={x} y={132 - height} width="14" height={height} rx="4" fill={index % 2 ? "#D4AF37" : "#7A1315"} /><text x={x + 7} y="151" textAnchor="middle" fill="#6f6259" fontSize="8">{String(hours[index]).padStart(2, "0")}</text><text x={x + 7} y={Math.max(14, 127 - height)} textAnchor="middle" fill="#2B1E1A" fontSize="8">{count}</text></g>;
            })}
          </svg>
        </div>
        <div className="flex gap-4 text-[9px] text-muted"><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-maroon" />Transaksi</span><span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-gold" />Per jam</span></div>
      </article>
      <article className="w-full min-w-0 rounded-2xl border border-[#eee2d5] bg-card p-4">
        <h2 className="text-sm font-extrabold">Menu Terlaris</h2><p className="mt-1 text-[10px] text-muted">Porsi terjual hari ini</p>
        {topProducts.length === 0
          ? <p className="mt-4 rounded-xl bg-[#f7f1e8] px-3 py-5 text-center text-[10px] font-semibold text-muted">Belum ada transaksi hari ini</p>
          : <div className="mt-4 w-full space-y-4">{topProducts.map((item, index) => <div key={item.name} className="w-full min-w-0"><div className="mb-1 flex w-full items-center justify-between gap-2"><span className="min-w-0 flex-1 break-words text-xs leading-snug sm:text-sm">{index === 0 ? "★ " : ""}{item.name}</span><b className="shrink-0 whitespace-nowrap text-[10px] text-maroon">{item.count} porsi</b></div><div className="h-2 w-full overflow-hidden rounded-full bg-[#f0e9df]"><i className={`block h-full rounded-full ${index === 0 ? "bg-gold" : "bg-maroon"}`} style={{ width: `${item.count ? item.count / maxProductCount * 100 : 0}%` }} /></div></div>)}</div>}
      </article>
    </section>
  );
}

function StockControls({ itemId, itemName, stock, onChange, isComingSoon = false }: {
  itemId: string;
  itemName: string;
  stock: Record<string, number>;
  onChange: (id: string, quantity: number) => void;
  isComingSoon?: boolean;
}) {
  const quantity = stock[itemId] ?? 0;
  const available = getAvailableStock(stock, itemId);
  const quickStatuses = [
    { label: "Tersedia", value: DAILY_STOCK_LIMIT },
    { label: "Sisa 2", value: 2 },
    { label: "Sisa 1", value: 1 },
    { label: "Habis", value: 0 },
  ];
  return (
    <div className="mt-2 w-full rounded-xl bg-[#f7f1e8] p-2" onClick={(event) => event.stopPropagation()}>
      <div className="flex items-center justify-between gap-2">
        <span className={`min-w-0 text-[9px] font-bold ${isComingSoon || available === 0 ? "text-maroon" : available <= 2 ? "text-[#b34a18]" : "text-muted"}`}>{isComingSoon ? "Segera Hadir" : available === 0 ? "Stok Habis" : available <= 2 ? `Sisa ${available} Porsi!` : `Tersedia ${available}/${DAILY_STOCK_LIMIT} hari ini`}</span>
        <label className="flex shrink-0 items-center gap-1 text-[9px] font-semibold text-muted">
          Stok
          <input aria-label={`Atur stok ${itemName}`} type="number" min="0" max={DAILY_STOCK_LIMIT} step="1" value={quantity} onChange={(event) => onChange(itemId, Number(event.target.value))} className="h-7 w-14 rounded-md border border-[#e5d7c5] bg-white px-1 text-center text-[10px] font-bold text-espresso outline-none focus:border-gold" />
        </label>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1">
        {quickStatuses.map((status) => <button key={status.label} aria-label={`${status.label} ${itemName}`} onClick={() => onChange(itemId, status.value)} className={`rounded-md border px-1 py-1 text-[8px] font-bold ${quantity === status.value ? "border-maroon bg-maroon text-white" : "border-[#ddcfbb] bg-white text-muted"}`}>{status.label}</button>)}
      </div>
    </div>
  );
}

export default function PosApp() {
  const [tab, setTab] = useState<PosTab>("Kasir");
  const [category, setCategory] = useState<MenuCategory>("Semua");
  const [walkIn, setWalkIn] = useState<Record<string, number>>({});
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentSuccessOpen, setPaymentSuccessOpen] = useState(false);
  const [verificationSeconds, setVerificationSeconds] = useState<number | null>(null);
  const [cashierPayment, setCashierPayment] = useState<KitchenPayment>("QRIS");
  const [cashReceived, setCashReceived] = useState(0);
  const [clockNow, setClockNow] = useState(Date.now());
  const [qrisFailed, setQrisFailed] = useState(false);
  const [stockError, setStockError] = useState("");
  const onlineOrders = useRenJiaStore((state) => state.onlineOrders);
  const kitchenOrders = useRenJiaStore((state) => state.kitchenOrders);
  const orders = useRenJiaStore((state) => state.orders);
  const stock = useRenJiaStore((state) => state.stock);
  const acceptOnlineOrder = useRenJiaStore((state) => state.acceptOnlineOrder);
  const completeKitchenOrder = useRenJiaStore((state) => state.completeKitchenOrder);
  const createWalkInOrder = useRenJiaStore((state) => state.createWalkInOrder);
  const setKitchenOrderStatus = useRenJiaStore((state) => state.setKitchenOrderStatus);
  const setStock = useRenJiaStore((state) => state.setStock);
  const resetDailyStock = useRenJiaStore((state) => state.resetDailyStock);

  const walkInCount = Object.values(walkIn).reduce((sum, qty) => sum + qty, 0);
  const walkInPricing = calculateOrderPricing(Object.entries(walkIn).map(([id, quantity]) => ({ id, quantity })));
  const walkInTotal = walkInPricing.total;
  const cashChange = Math.max(0, cashReceived - walkInTotal);
  const todayOrders = orders.filter((order) => localDateKey(order.paidAt) === localDateKey(Date.now()));
  const dailyRevenue = todayOrders.reduce((sum, order) => sum + order.total, 0);
  const onlineKitchenCount = kitchenOrders.filter((order) => order.source === "Online").length;

  useEffect(() => {
    setWalkIn((current) => clampQuantitiesToStock(stock, current));
  }, [stock]);

  useEffect(() => {
    if (verificationSeconds === null) return;
    if (verificationSeconds === 0) {
      setVerificationSeconds(null);
      completeWalkInPayment();
      return;
    }
    const timer = window.setTimeout(() => setVerificationSeconds((seconds) => seconds === null ? null : seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [verificationSeconds]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      setClockNow(now);
      kitchenOrders.forEach((order) => {
        if (order.status === "steaming" && order.steamStartedAt && now - order.steamStartedAt >= 5000) {
          setKitchenOrderStatus(order.id, "ready");
        }
      });
    }, 250);
    return () => window.clearInterval(timer);
  }, [kitchenOrders, setKitchenOrderStatus]);
  function setQty(id: string, value: number) {
    setStockError("");
    const quantity = Math.min(value, getCartAvailableStock(stock, walkIn, id));
    setWalkIn((current) => {
      const next = { ...current };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }
  function confirmWalkIn() {
    const lines: OrderLine[] = Object.entries(walkIn).map(([id, quantity]) => ({ id, quantity }));
    if (!lines.length) return;
    if (cashierPayment === "Tunai" && cashReceived < walkInTotal) return;
    setStockError("");
    setVerificationSeconds(10);
  }

  function completeWalkInPayment() {
    const lines: OrderLine[] = Object.entries(walkIn).map(([id, quantity]) => ({ id, quantity }));
    if (!lines.length || !createWalkInOrder(lines, cashierPayment)) {
      setStockError("Stok berubah atau tidak mencukupi. Perbarui jumlah pesanan sebelum membayar.");
      setVerificationSeconds(null);
      return;
    }
    setStockError("");
    setPaymentModalOpen(false);
    setPaymentSuccessOpen(true);
  }

  function finishWalkInSuccess() {
    setPaymentSuccessOpen(false);
    setWalkIn({});
    setCashReceived(0);
    setTab("Dapur");
  }

  const tabs: { name: PosTab; icon: typeof Store }[] = [
    { name: "Kasir", icon: Store }, { name: "Online", icon: ClipboardList }, { name: "Dapur", icon: ChefHat }, { name: "Laporan", icon: BarChart3 },
  ];

  function priceNote(pricing: ReturnType<typeof calculateOrderPricing>) {
    return [
      pricing.discount > 0 ? `Diskon bundling −${formatRupiah(pricing.discount)}` : null,
      `Pajak Pembelian 10% ${formatRupiah(pricing.tax)}`,
    ].filter(Boolean).join(" • ");
  }
  function itemLabel(id: string) { return catalogItems.find((item) => item.id === id)?.name ?? id; }

  function exportDailyReport() {
    const today = localDateKey(Date.now());
    const sales = orders.filter((order) => localDateKey(order.paidAt) === today);
    const soldByItem = new Map<string, number>();
    for (const sale of sales) {
      for (const line of sale.lines) {
        soldByItem.set(line.id, (soldByItem.get(line.id) ?? 0) + line.quantity);
      }
    }
    const totalSales = sales.reduce((sum, order) => sum + order.total, 0);
    const rows: (string | number)[][] = [
      ["Laporan Harian Ren Jia", today],
      [],
      ["PENJUALAN HARIAN"],
      ["Waktu", "ID Pesanan", "Menu", "Jumlah", "Harga Satuan (Rp)", "Subtotal (Rp)"],
    ];
    for (const sale of sales) {
      for (const line of sale.lines) {
        const item = catalogItems.find((entry) => entry.id === line.id);
        const unitPrice = item?.price ?? 0;
        rows.push([
          new Date(sale.paidAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
          sale.id,
          item?.name ?? line.id,
          line.quantity,
          unitPrice,
          unitPrice * line.quantity,
        ]);
      }
      rows.push(
        ["", "", "Subtotal Produk (Rp)", "", "", sale.pricing.subtotal],
        ["", "", "Diskon Bundling (Rp)", "", "", -sale.pricing.discount],
        ["", "", "Pajak Pembelian 10% (Rp)", "", "", sale.pricing.tax],
        ["", "", "Pengambilan di Outlet", "", "", "Gratis"],
        ["", "", "Total Pembayaran (Rp)", "", "", sale.total],
        [],
      );
    }
    rows.push([], ["Total Omzet Hari Ini (Rp)", totalSales], ["Total Transaksi Hari Ini", sales.length], [], ["REKONSILIASI STOK"], ["Menu", "Stok Awal (estimasi)", "Terjual Hari Ini", "Stok Akhir"]);
    for (const item of catalogItems) {
      const sold = soldByItem.get(item.id) ?? 0;
      const remaining = stock[item.id] ?? 0;
      rows.push([item.name, remaining + sold, sold, remaining]);
    }
    const content = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `ren-jia-laporan-harian-${today}.csv`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="app-shell flex min-h-[100dvh] flex-col bg-[#f7f4ef]">
      <StorageSync />
      <header className="sticky top-0 z-30 bg-maroon px-5 pb-5 pt-5 text-white">
        <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3"><Image src="/images/logo-rj.png" width={42} height={42} alt="Logo Ren Jia Bondowoso" className="rounded-full border border-gold object-cover" /><div><p className="text-sm font-extrabold">Ren Jia POS</p><p className="text-[10px] text-[#eed99e]">Outlet Bondowoso • Operasional</p></div></div>
          <a href="/" className="rounded-full border border-white/30 px-3 py-1.5 text-[10px] font-bold text-white">Customer ↗</a>
        </div>
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#651012] px-3 py-2.5">
        </div>
        <nav className="mt-4 hidden items-center gap-2 lg:flex">
          {tabs.map(({ name, icon: Icon }) => <button key={name} onClick={() => setTab(name)} className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === name ? "bg-white/15 text-gold" : "text-white/80 hover:bg-white/10"}`}><Icon size={17} />{name}</button>)}
        </nav>
        </div>
      </header>

      <main className={tab === "Laporan"
        ? "mx-auto flex-1 w-full max-w-full overflow-x-hidden px-4 pt-4 pb-32 space-y-4 lg:max-w-7xl lg:px-8 lg:pb-12 lg:pt-8"
        : "mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-4 lg:px-8 lg:pb-12 lg:pt-8"}>
        {tab === "Kasir" && <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-base font-extrabold">Kasir • Pesanan Langsung</h1><p className="mt-1 text-[10px] text-muted">Pilih menu untuk pesanan pelanggan di tempat</p></div><button onClick={resetDailyStock} className="inline-flex items-center gap-1.5 rounded-xl border border-gold bg-white px-3 py-2 text-[10px] font-bold text-maroon"><RotateCcw size={13} />Reset Stok Harian (30)</button></div>
          <div className="hide-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">{posCategories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`shrink-0 rounded-full border border-gold px-4 py-2 text-[10px] font-semibold ${category === item ? "bg-maroon text-white" : "bg-white text-muted"}`}>{item}</button>)}</div>
          <div className="grid grid-cols-2 gap-3 pb-40 md:grid-cols-3 xl:grid-cols-4 lg:pb-0">{catalogItems.filter((item) => category === "Semua" || item.category === category).map((item) => {
            const available = getCartAvailableStock(stock, walkIn, item.id);
            const remainingToday = getAvailableStock(stock, item.id);
            return <article key={item.id} className="overflow-hidden rounded-2xl border border-[#eee2d5] bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="relative h-28 md:h-44"><ProductVisual product={item} sizes="(max-width: 767px) 45vw, 25vw" />{item.badge && <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-1 text-[9px] font-bold text-maroon">{item.badge}</span>}{item.isComingSoon ? <div className="absolute inset-0 grid place-items-center bg-[#FAF7F2]/90 p-2 text-center"><div><span className="rounded-full border border-gold bg-maroon px-2 py-1 text-[8px] font-extrabold tracking-wider text-white">COMING SOON</span><div className="mx-auto mt-2 h-1.5 w-16 animate-pulse rounded-full bg-gold/70" /><p className="mt-1 text-[9px] font-bold text-maroon">Segera Hadir</p></div></div> : available === 0 && <span className="absolute inset-0 grid place-items-center bg-[#2B1E1A]/55 text-xs font-extrabold text-white">Stok Habis</span>}</div>
              <div className="p-2.5 sm:p-3">
                <p className="text-xs font-bold leading-snug">{item.name}</p><p className="mt-1 text-[9px] text-muted">{item.portion}</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-1.5"><p className="text-[10px] font-bold text-maroon">{formatRupiah(item.price)}</p>{item.normalPrice !== undefined && <del className="text-[9px] text-muted">{formatRupiah(item.normalPrice)}</del>}</div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className={`min-w-0 text-[9px] font-semibold ${remainingToday === 0 ? "text-maroon" : remainingToday <= 2 ? "text-[#b34a18]" : "text-muted"}`}>{item.isComingSoon ? "Segera Hadir" : remainingToday === 0 ? "Stok Habis" : remainingToday <= 2 ? `Sisa ${remainingToday} Porsi!` : `Tersedia ${remainingToday}/${DAILY_STOCK_LIMIT} hari ini`}</span>
                  {item.isComingSoon ? <button type="button" disabled className="rounded-full border border-gold bg-[#fff4d7] px-2 py-1.5 text-[8px] font-bold text-maroon">Segera Hadir</button> : walkIn[item.id] ? <div className="flex shrink-0 items-center gap-2"><button aria-label={`Kurangi ${item.name}`} onClick={() => setQty(item.id, walkIn[item.id] - 1)} className="grid h-7 w-7 place-items-center rounded-full border border-maroon text-maroon"><Minus size={13} /></button><b className="text-xs">{walkIn[item.id]}</b><button aria-label={`Tambah ${item.name}`} disabled={walkIn[item.id] >= available} onClick={() => setQty(item.id, walkIn[item.id] + 1)} className="grid h-7 w-7 place-items-center rounded-full bg-maroon text-white disabled:opacity-40"><Plus size={13} /></button></div> : <button aria-label={`Tambah ${item.name}`} disabled={available === 0} onClick={() => setQty(item.id, 1)} className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-maroon text-white disabled:opacity-40"><Plus size={14} /></button>}
                </div>
                <StockControls itemId={item.id} itemName={item.name} stock={stock} onChange={setStock} isComingSoon={item.isComingSoon} />
              </div>
            </article>;
          })}</div>
          {stockError && <p role="alert" className="fixed bottom-[142px] left-4 right-4 z-40 mx-auto max-w-[398px] rounded-xl bg-[#fff1e8] px-4 py-3 text-xs font-semibold text-[#9a3811] shadow-lg">{stockError}</p>}
          <div className="fixed inset-x-4 bottom-[76px] z-30 mx-auto flex w-auto max-w-[398px] items-center justify-between gap-3 rounded-2xl bg-maroon p-4 text-white shadow-xl md:max-w-4xl lg:static lg:mx-0 lg:mt-4 lg:w-full lg:max-w-none">
            <div className="min-w-0"><p className="text-xs font-bold">{walkInCount} item • {formatRupiah(walkInTotal)}</p><p className="mt-1 text-[10px] text-white/70">{walkInPricing.discount > 0 ? `Diskon bundling −${formatRupiah(walkInPricing.discount)} • ` : ""}Pajak Pembelian 10% {formatRupiah(walkInPricing.tax)}</p></div>
            <button disabled={!walkInCount} onClick={() => { setStockError(""); setPaymentModalOpen(true); }} className="shrink-0 rounded-xl bg-gold px-4 py-2.5 text-xs font-extrabold text-maroon disabled:opacity-40">Bayar <ChevronRight className="ml-1 inline" size={15} /></button>
          </div>
        </>}

        {tab === "Online" && <>
          <div className="mb-4 flex items-center justify-between"><div><h1 className="text-base font-extrabold">Pesanan Online</h1><p className="mt-1 text-[10px] text-muted">Pesanan masuk dari aplikasi Customer</p></div><span className="rounded-full bg-[#f9e8d2] px-3 py-1.5 text-[10px] font-bold text-maroon">{onlineOrders.length} Baru</span></div>
          {onlineOrders.length > 0 && <p role="status" aria-live="polite" className="mb-3 rounded-xl border border-gold bg-[#fff4d7] px-4 py-3 text-xs font-bold text-maroon"><ClipboardList size={15} className="mr-2 inline" />{onlineOrders.length} pesanan baru masuk dari aplikasi Customer.</p>}
          {onlineOrders.length === 0 ? <div className="mt-14 rounded-2xl border border-dashed border-[#d8cbb9] bg-card px-6 py-10 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f4ece2] text-maroon"><ClipboardList size={23} /></div><p className="mt-3 text-sm font-bold">Belum ada pesanan online</p><p className="mt-1 text-[10px] text-muted">Pesanan pelanggan akan muncul di sini.</p></div> : <div className="space-y-3">{onlineOrders.map((order) => <article key={order.id} className="rounded-2xl border border-[#eee2d5] bg-card p-4 shadow-sm"><div className="flex items-start justify-between"><div><p className="text-sm font-extrabold text-maroon">{order.queue} <span className="ml-1 text-[10px] font-medium text-muted">• Online</span></p><p className="mt-1 text-[10px] text-muted">{order.id} • {order.buyerName ?? "Pelanggan"} • Pick Up di Toko</p></div><span className="rounded-full bg-[#fff1d2] px-2 py-1 text-[9px] font-bold text-[#8b6400]">Menunggu</span></div><div className="my-3 border-t border-dashed border-[#e4d8c9]" />{order.lines.map((line) => <p key={line.id} className="py-1 text-xs">{line.quantity}× {itemLabel(line.id)}{line.note && <small className="block pl-4 text-[10px] italic text-muted">Catatan: {line.note}</small>}</p>)}<div className="mt-3 flex items-center justify-between border-t border-[#f0e9df] pt-3"><div><b className="text-sm">{formatRupiah(order.pricing.total)}</b><small className="mt-1 block text-[9px] text-muted">{priceNote(order.pricing)}</small></div><button onClick={() => acceptOnlineOrder(order.id)} className="rounded-xl bg-maroon px-4 py-2.5 text-[11px] font-bold text-white">Terima & Kukus <ChevronRight className="ml-1 inline" size={14} /></button></div></article>)}</div>}
        </>}

        {tab === "Dapur" && <>
          <div className="mb-4 flex items-center justify-between"><div><h1 className="text-base font-extrabold">Dapur • Antrean Kukusan</h1><p className="mt-1 text-[10px] text-muted">Pesanan yang sedang disiapkan</p></div><span className="rounded-full bg-[#f9e8d2] px-3 py-1.5 text-[10px] font-bold text-maroon">{kitchenOrders.length} Antrean</span></div>
          {onlineKitchenCount > 0 && <p role="status" aria-live="polite" className="mb-3 rounded-xl border border-gold bg-[#fff4d7] px-4 py-3 text-xs font-bold text-maroon"><ChefHat size={15} className="mr-2 inline" />{onlineKitchenCount} pesanan online baru menunggu dikukus.</p>}
          {kitchenOrders.length === 0 ? <div className="mt-14 rounded-2xl border border-dashed border-[#d8cbb9] bg-card px-6 py-10 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f4ece2] text-maroon"><Coffee size={23} /></div><p className="mt-3 text-sm font-bold">Kukusan masih kosong</p><p className="mt-1 text-[10px] text-muted">Pesanan yang diterima kasir atau online akan muncul di sini.</p></div> :
            <div className="grid gap-3 xl:grid-cols-2">{kitchenOrders.map((order) => {
              const statusLabel = order.status === "ready" ? "Siap Diambil" : order.status === "steaming" ? "Sedang Dikukus" : "Menunggu Kukus";
              const remainingSeconds = Math.max(0, Math.ceil((5000 - (clockNow - (order.steamStartedAt ?? clockNow))) / 1000));
              const orderPricing = order.pricing ?? calculateOrderPricing(order.lines);
              return <article key={order.id} className="rounded-2xl border border-[#eee2d5] bg-card p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-extrabold text-maroon">{order.label}</p><p className="mt-1 text-[10px] text-muted">{order.buyerName ?? (order.source === "Kasir" ? "Pelanggan Kasir" : "Pelanggan")} • {order.source} • Pick Up di Toko • {new Date(order.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}</p></div><span className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[9px] font-bold ${order.status === "ready" ? "bg-[#eaf5e9] text-active" : "bg-[#fff1d2] text-[#8b6400]"}`}><Clock3 size={11} />{statusLabel}</span></div>
                <div className="my-3 border-t border-dashed border-[#e4d8c9]" />
                {order.lines.map((line) => <p key={line.id} className="py-1 text-xs"><b className="mr-2 text-maroon">{line.quantity}×</b>{itemLabel(line.id)}</p>)}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#f0e9df] pt-3"><div><b className="text-sm">{formatRupiah(orderPricing.total)}</b><small className="mt-1 block text-[9px] text-muted">{priceNote(orderPricing)}</small></div>
                  {order.status === "queued" && <button onClick={() => setKitchenOrderStatus(order.id, "steaming")} className="rounded-xl bg-maroon px-4 py-2.5 text-[10px] font-bold text-white">Mulai Kukus</button>}
                  {order.status === "steaming" && <div role="status" className="flex items-center gap-3 rounded-xl bg-[#fff8e8] px-3 py-2"><span className="relative flex h-8 w-8 items-end justify-center rounded-full border border-gold bg-white pb-1 text-maroon"><Coffee size={16} /><i className="steam absolute -top-2 left-2 h-4 w-1 border-l border-gold" /><i className="steam absolute -top-2 right-2 h-4 w-1 border-l border-gold" /></span><span className="text-xs font-bold text-maroon">Dikukus • {remainingSeconds} dtk</span></div>}
                  {order.status === "ready" && <button onClick={() => completeKitchenOrder(order.id)} className="rounded-xl bg-active px-4 py-2.5 text-[10px] font-bold text-white">Selesaikan Pesanan</button>}
                </div>
              </article>;
            })}</div>}
        </>}

        {tab === "Laporan" && <>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-base font-extrabold">Laporan Outlet</h1><p className="mt-1 text-[10px] text-muted">Ringkasan operasional hari ini</p></div><button onClick={exportDailyReport} className="inline-flex items-center gap-2 rounded-xl border border-gold bg-white px-3 py-2.5 text-[10px] font-bold text-maroon shadow-sm"><Download size={15} />Ekspor Laporan Harian (CSV)</button></div>
          <section className="rounded-2xl bg-gradient-to-br from-maroon to-[#9b2924] p-5 text-white shadow-soft"><div className="flex items-center gap-2 text-white/75"><CircleDollarSign size={17} /><span className="text-xs">Omzet Hari Ini</span></div><p className="mt-3 text-3xl font-extrabold">{formatRupiah(dailyRevenue)}</p><p className="mt-1 text-[10px] text-white/70">Diperbarui setelah pembayaran dikonfirmasi</p></section>
          <div className="mt-3 grid grid-cols-1 gap-3"><div className="rounded-xl border border-[#eee2d5] bg-card p-4"><p className="text-[10px] text-muted">Total Transaksi</p><p className="mt-1 text-xl font-extrabold text-maroon">{todayOrders.length}</p></div></div>
          <DailySalesChart orders={todayOrders} />
          <section className="mt-5 w-full rounded-2xl border border-[#eee2d5] bg-card p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-extrabold">Stok Otomatis</h2><span className="text-[10px] text-muted">Stok tersedia per menu</span></div><button onClick={resetDailyStock} className="inline-flex items-center gap-1.5 rounded-xl border border-gold bg-white px-3 py-2 text-[10px] font-bold text-maroon"><RotateCcw size={13} />Reset Stok Harian (30)</button></div>
            <div className="grid gap-3 md:grid-cols-2">{catalogItems.map((item) => <div key={item.id} className="min-w-0 border-t border-[#f0e9df] pt-3 first:border-0 md:first:border-t">
              <p className="text-xs font-bold">{item.name}</p>
              <StockControls itemId={item.id} itemName={item.name} stock={stock} onChange={setStock} isComingSoon={item.isComingSoon} />
            </div>)}</div>
          </section>
          <div className="mt-4 rounded-xl bg-[#f1eadf] p-3 text-[10px] leading-relaxed text-muted"><BarChart3 size={14} className="mr-1 inline text-maroon" />Semua transaksi Kasir dan Customer dihitung setelah pembayaran dikonfirmasi.</div>
        </>}
      </main>

      <AnimatePresence>
        {paymentModalOpen && <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-[#1c1412]/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget && verificationSeconds === null) setPaymentModalOpen(false); }}>
          <motion.section role="dialog" aria-modal="true" aria-labelledby="cashier-payment-title" className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-[#FAF7F2] p-5 shadow-2xl sm:rounded-3xl" initial={{ y: 36, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 28, opacity: 0 }} transition={{ type: "spring", stiffness: 280, damping: 26 }}>
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#d8cbb9] sm:hidden" />
            <div className="flex items-start justify-between"><div><h2 id="cashier-payment-title" className="text-lg font-extrabold text-maroon">{verificationSeconds === null ? "Konfirmasi Pembayaran Kasir" : "Verifikasi Pembayaran (10 Detik)"}</h2><p className="mt-1 text-xs text-muted">{verificationSeconds === null ? `${walkInCount} item • total sudah termasuk pajak` : "Memverifikasi pembayaran masuk..."}</p></div><button aria-label="Tutup" disabled={verificationSeconds !== null} onClick={() => setPaymentModalOpen(false)} className="rounded-full bg-white px-3 py-1 text-sm text-muted disabled:opacity-40">✕</button></div>
            {verificationSeconds !== null ? <div role="status" aria-live="polite" className="flex min-h-[330px] flex-col items-center justify-center py-8 text-center">
              <div className="relative grid h-44 w-44 place-items-center">
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="#eadfce" strokeWidth="5" />
                  <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#D4AF37" strokeWidth="5" strokeLinecap="round" strokeDasharray="264" initial={false} animate={{ strokeDashoffset: 264 * verificationSeconds / 10 }} transition={{ duration: .8, ease: "linear" }} />
                </svg>
                <motion.div animate={{ scale: [1, 1.08, 1], boxShadow: ["0 0 0 0 rgba(212,175,55,.2)", "0 0 0 18px rgba(212,175,55,0)", "0 0 0 0 rgba(212,175,55,.2)"] }} transition={{ duration: 1.6, repeat: Infinity }} className="grid h-24 w-24 place-items-center rounded-full border-2 border-gold bg-maroon text-gold"><CreditCard size={35} /></motion.div>
                <span className="absolute -bottom-1 grid h-12 w-12 place-items-center rounded-full border-4 border-[#FAF7F2] bg-gold text-lg font-extrabold text-maroon">{verificationSeconds}s</span>
              </div>
              <p className="mt-8 text-sm font-bold text-maroon">Memverifikasi pembayaran masuk...</p>
              <p className="mt-2 text-[10px] text-muted">Mohon tunggu, pembayaran sedang diperiksa.</p>
            </div> : <>
            <div className="mt-4 rounded-2xl bg-maroon p-4 text-white"><span className="text-xs text-white/75">Total Pembayaran</span><strong className="mt-1 block text-2xl">{formatRupiah(walkInTotal)}</strong><small className="mt-1 block text-[10px] text-white/70">Pajak Pembelian 10%: {formatRupiah(walkInPricing.tax)}</small></div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {(["QRIS", "Transfer Bank", "Tunai"] as const).map((method) => <button key={method} onClick={() => { setCashierPayment(method); setCashReceived(0); }} className={`rounded-xl border px-2 py-3 text-xs font-bold ${cashierPayment === method ? "border-maroon bg-maroon text-white" : "border-[#e8ddcf] bg-white text-muted"}`}>{method}</button>)}
            </div>
            {cashierPayment === "QRIS" && <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#eee2d5] bg-white p-4 text-center">
              {!qrisFailed ? <img src="/images/qris-renjia.png?v=4" alt="QRIS outlet Ren Jia" onError={() => setQrisFailed(true)} className="h-48 w-48 rounded-xl object-contain" /> :
                <div className="grid h-48 w-48 place-items-center rounded-xl border border-dashed border-gold bg-[#fffaf0] p-4"><div className="text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-maroon text-gold"><CreditCard size={24} /></div><p className="mt-3 text-xs font-extrabold text-maroon">QRIS Ren Jia</p><p className="mt-1 text-[10px] text-muted">Gambar QRIS belum tersedia</p></div></div>}
              <p className="mt-3 text-[10px] font-bold tracking-wide text-maroon">REN JIA ORDER • BONDOWOSO</p><p className="mt-1 text-xs text-muted">Pindai kode QR outlet, lalu konfirmasi pembayaran.</p>
            </div>}
            {cashierPayment === "Transfer Bank" && <div className="mt-4 rounded-2xl border border-[#eee2d5] bg-white p-4"><p className="text-xs font-bold text-maroon">Rekening Outlet</p><p className="mt-2 text-sm font-extrabold">BCA • 1234567890</p><p className="text-xs text-muted">a.n. Ren Jia Bondowoso</p><p className="mt-3 border-t border-[#f0e9df] pt-3 text-xs text-muted">Transfer tepat sebesar <b className="text-maroon">{formatRupiah(walkInTotal)}</b>.</p></div>}
            {cashierPayment === "Tunai" && <div className="mt-4 rounded-2xl border border-[#eee2d5] bg-white p-4"><p className="text-xs font-bold text-maroon">Uang diterima</p><div className="mt-2 flex flex-wrap gap-2">{[walkInTotal, 50000, 100000].filter((amount, index, list) => list.indexOf(amount) === index).map((amount) => <button key={amount} onClick={() => setCashReceived(amount)} className={`rounded-full border px-3 py-2 text-[10px] font-bold ${cashReceived === amount ? "border-maroon bg-maroon text-white" : "border-[#e8ddcf] text-muted"}`}>{amount === walkInTotal ? "Uang Pas" : formatRupiah(amount)}</button>)}</div><label className="mt-3 block text-[10px] text-muted">Nominal lainnya<input inputMode="numeric" type="number" min="0" value={cashReceived || ""} onChange={(event) => setCashReceived(Math.max(0, Number(event.target.value) || 0))} placeholder="Masukkan nominal" className="mt-1 w-full rounded-xl border border-[#e8ddcf] bg-[#fffdf9] px-3 py-2.5 text-sm text-espresso outline-none focus:border-gold" /></label><div className="mt-3 flex justify-between border-t border-[#f0e9df] pt-3 text-xs"><span className="text-muted">Kembalian</span><b className="text-active">{formatRupiah(cashChange)}</b></div></div>}
            {stockError && <p role="alert" className="mt-4 rounded-xl border border-[#b34a18]/30 bg-[#fff1e8] px-3 py-2 text-[10px] font-semibold text-[#9a3811]">{stockError}</p>}
            <button onClick={confirmWalkIn} disabled={cashierPayment === "Tunai" && cashReceived < walkInTotal} className="mt-5 w-full rounded-xl bg-maroon px-4 py-3.5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-40"><Check className="mr-2 inline" size={17} />Konfirmasi Pembayaran</button>
            <button onClick={() => setPaymentModalOpen(false)} className="mt-2 w-full rounded-xl border border-gold bg-white px-4 py-3 text-xs font-bold text-maroon">Kembali ke Kasir</button>
            </>}
          </motion.section>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
        {paymentSuccessOpen && <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.section role="dialog" aria-modal="true" aria-labelledby="pos-payment-success-title" initial={{ opacity: 0, y: 24, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: .97 }} transition={{ type: "spring", damping: 24, stiffness: 260 }} className="relative w-full max-w-md overflow-hidden rounded-3xl border-2 border-gold bg-[#FAF7F2] p-7 text-center shadow-2xl">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: 18 }, (_, index) => <motion.i key={index} className="absolute top-0 h-2 w-1.5 rounded-sm bg-gold" style={{ left: `${(index * 37) % 100}%` }} animate={{ y: [0, 360], opacity: [0, .8, 0], rotate: [0, 160 + index * 12] }} transition={{ duration: 2.8 + index % 4 * .35, repeat: Infinity, delay: index * .12, ease: "easeOut" }} />)}
            </div>
            <motion.div animate={{ scale: [1, 1.07, 1] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border-4 border-gold bg-[#fff4d7] text-maroon shadow-lg"><Check size={48} strokeWidth={3} /></motion.div>
            <h2 id="pos-payment-success-title" className="relative mt-5 text-xl font-extrabold text-maroon">Pembayaran Berhasil Dilakukan</h2>
            <p className="relative mt-2 text-xs text-muted">Pesanan berhasil dicatat dan stok telah diperbarui.</p>
            <button onClick={finishWalkInSuccess} className="relative mt-6 w-full rounded-xl bg-maroon py-3.5 text-sm font-extrabold text-white shadow-md">Selesai &amp; Kirim ke Dapur</button>
          </motion.section>
        </motion.div>}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-1/2 z-20 flex w-full max-w-[430px] -translate-x-1/2 items-center justify-around border-t border-[#eee2d5] bg-card px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(47,30,22,.06)] lg:hidden">
        {tabs.map(({ name, icon: Icon }) => <button key={name} onClick={() => setTab(name)} className={`flex w-20 flex-col items-center gap-1 py-1 text-[10px] ${tab === name ? "font-bold text-maroon" : "text-muted"}`}><span className="relative"><Icon size={20} />{name === "Online" && onlineOrders.length > 0 && <i className="absolute -right-3 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-[#e95c35] px-1 text-[8px] not-italic text-white">{onlineOrders.length}</i>}{name === "Dapur" && onlineKitchenCount > 0 && <i className="absolute -right-3 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[8px] not-italic text-maroon">{onlineKitchenCount}</i>}</span>{name}</button>)}
      </nav>
    </div>
  );
}
