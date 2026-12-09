"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { calculateOrderPricing, catalogItems, getStockComponents, type PriceBreakdown } from "@/data/menuData";

export type Service = "Pickup" | "Delivery";
export type WalletName = "ShopeePay" | "DANA" | "GoPay" | "LinkAja" | "OVO";
export type BankName = "BCA" | "BRI" | "BNI" | "Mandiri";
export type PaymentMethod =
  | "QRIS"
  | "E-Wallet"
  | "Transfer Bank VA"
  | "COD Kurir Toko"
  | WalletName
  | `${BankName} Virtual Account`;
export type GeoPoint = { lat: number; lng: number };
export type SavedAddress = {
  id: string;
  label: string;
  street: string;
  coordinates: GeoPoint;
};
export type NewConnectedPayment =
  | { provider: WalletName; kind: "wallet"; phone: string }
  | { provider: BankName; kind: "bank" };
export type ConnectedPayment = NewConnectedPayment & { id: string };
export type OrderLine = { id: string; quantity: number; note?: string };
export type KitchenPayment = "QRIS" | "Transfer Bank" | "Tunai";
export type KitchenStatus = "queued" | "steaming" | "ready";
export type CustomerOrder = {
  id: string;
  queue: string;
  lines: OrderLine[];
  pricing: PriceBreakdown;
  service: Service;
  payment: PaymentMethod;
  buyerName?: string;
  step: number;
  createdAt: number;
};
export type KitchenOrder = {
  id: string;
  label: string;
  source: "Online" | "Kasir";
  lines: OrderLine[];
  pricing?: PriceBreakdown;
  buyerName?: string;
  service: Service;
  createdAt: number;
  status: KitchenStatus;
  steamStartedAt?: number;
  stockDeducted?: boolean;
};
export type PaidOrder = {
  id: string;
  lines: OrderLine[];
  total: number;
  pricing: PriceBreakdown;
  paidAt: number;
  source: "Online" | "Kasir";
  service: Service;
  payment: PaymentMethod | KitchenPayment;
  buyerName: string;
  status: "paid" | "completed";
};
export type CustomerReview = {
  id: string;
  productId: string;
  reviewerName: string;
  rating: number;
  tags: string[];
  comment: string;
  photo?: string;
  createdAt: number;
  reply?: string;
  replyAt?: number;
};

export function generateRenJiaReply(rating: number, customerName: string = "Alvaro Mahendra") {
  const name = customerName.trim() || "Alvaro Mahendra";
  switch (rating) {
    case 1:
      return `Halo Kak ${name}, sebelumnya kami dari keluarga besar Ren Jia Bondowoso menyampaikan permohonan maaf yang sebesar-besarnya atas pengalaman yang kurang berkenan ini 🙏😔. Masukan dan penilaian Kakak sangat berarti bagi tim dapur kami untuk segera melakukan evaluasi menyeluruh, baik dari segi cita rasa, suhu penyajian, maupun pelayanan kami. Kami berkomitmen penuh untuk memperbaiki kualitas agar hal serupa tidak terulang kembali. Terima kasih banyak sudah meluangkan waktu memberi masukan jujur, semoga di kesempatan berikutnya kami bisa memberikan pengalaman yang jauh lebih baik untuk Kakak 🥟💛.`;
    case 2:
      return `Terima kasih banyak atas ulasan dan masukan jujurnya, Kak ${name} 🙏😊. Mohon maaf apabila sajian Xiaolongbao atau layanan kami kali ini belum sepenuhnya memenuhi ekspektasi Kakak. Catatan dari Kakak langsung kami teruskan ke tim dapur Ren Jia Bondowoso sebagai bahan evaluasi agar ke depannya jauh lebih baik lagi. Semoga kami berkesempatan melayani Kakak dengan kualitas terbaik di pesanan berikutnya ya Kak 🥟✨.`;
    case 3:
      return `Halo Kak ${name}, terima kasih sudah memesan dan berbagi ulasan untuk Ren Jia Bondowoso 😊🙏. Kami senang Kakak sudah mencoba sajian kami, dan masukan Kakak menjadi penyemangat bagi tim kami untuk terus menyempurnakan cita rasa kaldu, kelembutan kulit Xiaolongbao, serta pelayanan kami. Ditunggu kunjungan dan pesanan berikutnya ya Kak, semoga makin cocok di selera! 🥟🔥💛`;
    case 4:
      return `Terima kasih banyak atas bintang 4 dan ulasan positifnya, Kak ${name}! 🥰🥟 Senang sekali mendengar Xiaolongbao hangat dari Ren Jia Bondowoso bisa dinikmati dengan baik. Kami akan terus menjaga kualitas rasa dan pelayanan agar di pesanan berikutnya bisa meraih bintang 5 penuh dari Kakak! Sampai jumpa di order selanjutnya ya Kak ✨🌶️💛.`;
    case 5:
      return `Wah, terima kasih banyak atas bintang 5 dan apresiasi luar biasanya, Kak ${name}! 🥳🎉🥟 Kami ikut bahagia sekali tahu Xiaolongbao kukus hangat dan racikan Chili Oil khas Ren Jia Bondowoso cocok di selera Kakak. Dukungan Kakak bikin tim dapur kami makin semangat! Ditunggu pesanan hangat berikutnya ya Kak, sehat dan sukses selalu! ❤️✨🔥`;
    default:
      return `Halo Kak ${name}, terima kasih sudah berbagi ulasan untuk Ren Jia Bondowoso 😊🙏. Masukan Kakak menjadi penyemangat bagi tim kami untuk terus memberikan sajian dan pelayanan terbaik. Ditunggu pesanan berikutnya ya Kak 🥟💛.`;
  }
}

export type UserSession = { name: string; contact: string };

type StoreState = {
  cart: Record<string, number>;
  notes: Record<string, string>;
  service: Service;
  payment: PaymentMethod;
  activeOrder: CustomerOrder | null;
  customerOrders: CustomerOrder[];
  orders: PaidOrder[];
  onlineOrders: CustomerOrder[];
  kitchenOrders: KitchenOrder[];
  addresses: SavedAddress[];
  selectedAddress: number;
  paymentOptions: PaymentMethod[];
  connectedPayments: ConnectedPayment[];
  reviews: CustomerReview[];
  isKurirTokoActive: boolean;
  stock: Record<string, number>;
  nextOrderNumber: number;
  userSession: UserSession | null;
  notificationsRead: boolean;
  setQuantity: (id: string, quantity: number) => void;
  setNote: (id: string, note: string) => void;
  setService: (service: Service) => void;
  setPayment: (payment: PaymentMethod) => void;
  checkout: () => boolean;
  setCustomerOrderStep: (id: string, step: number) => void;
  addReview: (review: Omit<CustomerReview, "id" | "createdAt" | "reply">) => void;
  publishReviewReply: (id: string, reply: string) => void;
  saveAddress: (address: Omit<SavedAddress, "id"> & { id?: string }) => void;
  selectAddress: (index: number) => void;
  addConnectedPayment: (payment: NewConnectedPayment) => void;
  toggleCourier: () => void;
  setStock: (id: string, quantity: number) => void;
  acceptOnlineOrder: (id: string) => void;
  createWalkInOrder: (lines: OrderLine[], payment: KitchenPayment) => boolean;
  setKitchenOrderStatus: (id: string, status: KitchenStatus) => void;
  completeKitchenOrder: (id: string) => void;
  addToCartFromOrder: (order: CustomerOrder) => void;
  logIn: (user: UserSession) => void;
  logOut: () => void;
  markNotificationsRead: () => void;
};

const outletPoint: GeoPoint = { lat: -7.9135, lng: 113.8214 };
const legacySampleOrderIds = new Set(["#RJ-0612-A12", "#RJ-0612-A11", "#RJ-0512-B04"]);
const storageKey = "ren-jia-bondowoso-v7";
const legacyStorageKeys = ["ren-jia-bondowoso-v6", "ren-jia-bondowoso-v5"];
const initialStock: Record<string, number> = {
  "ayam-original": 10,
  "ayam-pedas": 10,
  "chili-oil": 10,
};
const previousDefaultStock: Record<string, number> = {
  "ayam-original": 48,
  "ayam-pedas": 36,
  "chili-oil": 24,
  "bundle-duet-ayam": 36,
  "bundle-ori-chili": 24,
  "bundle-pedas-chili": 24,
};
type LegacyPersistedState = Omit<Partial<StoreState>, "addresses" | "orders"> & {
  addresses?: (SavedAddress | string)[];
  orders?: PaidOrder[];
  completedSales?: LegacySale[];
  revenue?: number;
};
catalogItems.forEach((item) => {
  if (item.components?.length) {
    initialStock[item.id] = Math.min(...item.components.map((component) =>
      Math.floor((initialStock[component.id] ?? 0) / component.quantity),
    ));
  }
});

export function getAvailableStock(stock: Record<string, number>, id: string) {
  return Math.min(
    Math.max(0, stock[id] ?? 0),
    ...getStockComponents(id).map((component) =>
      Math.floor(Math.max(0, stock[component.id] ?? 0) / component.quantity),
    ),
  );
}

export function getCartAvailableStock(stock: Record<string, number>, quantities: Record<string, number>, id: string) {
  let remainingStock = { ...stock };
  for (const [otherId, quantity] of Object.entries(quantities)) {
    if (otherId === id || quantity <= 0) continue;
    remainingStock = consumeStock(remainingStock, [{ id: otherId, quantity }]) ?? remainingStock;
  }
  return getAvailableStock(remainingStock, id);
}

function consumeStock(stock: Record<string, number>, lines: OrderLine[]) {
  const nextStock = { ...stock };
  for (const line of lines) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0 || line.quantity > getAvailableStock(nextStock, line.id)) return null;
    nextStock[line.id] = Math.max(0, (nextStock[line.id] ?? 0) - line.quantity);
    for (const component of getStockComponents(line.id)) {
      if (component.id !== line.id) {
        nextStock[component.id] = Math.max(0, (nextStock[component.id] ?? 0) - component.quantity * line.quantity);
      }
    }
  }
  return nextStock;
}

type LegacySale = {
  id: string;
  lines: OrderLine[];
  total?: number;
  pricing?: PriceBreakdown;
  completedAt: number;
  payment?: KitchenPayment;
};

export function clampQuantitiesToStock(stock: Record<string, number>, quantities: Record<string, number>) {
  let remainingStock = { ...stock };
  const clamped: Record<string, number> = {};
  for (const [id, requested] of Object.entries(quantities)) {
    const quantity = Math.min(Math.max(0, Math.floor(requested)), getAvailableStock(remainingStock, id));
    if (quantity === 0) continue;
    const nextStock = consumeStock(remainingStock, [{ id, quantity }]);
    if (!nextStock) continue;
    clamped[id] = quantity;
    remainingStock = nextStock;
  }
  return clamped;
}

let syncChannel: BroadcastChannel | null = null;
let applyingRemoteState = false;

export const useRenJiaStore = create<StoreState>()(
  persist(
    (set) => ({
      cart: {},
      notes: {},
      service: "Pickup",
      payment: "QRIS",
      activeOrder: null,
      customerOrders: [],
      orders: [],
      onlineOrders: [],
      kitchenOrders: [],
      addresses: [{ id: "address-home", label: "Rumah", street: "Jl. Ahmad Yani No. 45, Bondowoso", coordinates: outletPoint }],
      selectedAddress: 0,
      paymentOptions: ["QRIS", "E-Wallet", "Transfer Bank VA", "COD Kurir Toko"],
      connectedPayments: [],
      reviews: [],
      isKurirTokoActive: true,
      stock: initialStock,
      nextOrderNumber: 1,
      userSession: null,
      notificationsRead: false,
      setQuantity: (id, quantity) =>
        set((state) => {
          const cart = { ...state.cart };
          const safeQuantity = Math.min(Math.max(0, Math.floor(quantity)), getCartAvailableStock(state.stock, state.cart, id));
          if (safeQuantity > 0) cart[id] = safeQuantity;
          else delete cart[id];
          return { cart };
        }),
      setNote: (id, note) => set((state) => ({ notes: { ...state.notes, [id]: note } })),
      setService: (service) => set({ service }),
      setPayment: (payment) => set({ payment }),
      checkout: () => {
        let orderCreated = false;
        set((state) => {
          const lines = Object.entries(state.cart).map(([id, quantity]) => ({ id, quantity, note: state.notes[id] }));
          const stock = consumeStock(state.stock, lines);
          if (!lines.length || !stock) return {};
          const serial = String(state.nextOrderNumber).padStart(2, "0");
          const createdAt = Date.now();
          const pricing = calculateOrderPricing(lines, state.service);
          const order: CustomerOrder = {
            id: `#RJ-${String(new Date().getMonth() + 1).padStart(2, "0")}${String(new Date().getDate()).padStart(2, "0")}-A${serial}`,
            queue: `#A-${serial}`,
            lines,
            pricing,
            service: state.service,
            payment: state.payment,
            buyerName: state.userSession?.name || "Pelanggan",
            step: 1,
            createdAt,
          };
          const paidOrder: PaidOrder = {
            id: order.id,
            lines,
            total: pricing.total,
            pricing,
            paidAt: createdAt,
            source: "Online",
            service: order.service,
            payment: order.payment,
            buyerName: order.buyerName ?? "Pelanggan",
            status: "paid",
          };
          const kitchenOrder: KitchenOrder = {
            id: order.id,
            label: order.queue,
            source: "Online",
            lines,
            pricing,
            buyerName: order.buyerName,
            service: order.service,
            createdAt,
            status: "queued",
            stockDeducted: true,
          };
          orderCreated = true;
          return {
            activeOrder: order,
            customerOrders: [order, ...state.customerOrders],
            orders: [...state.orders, paidOrder],
            onlineOrders: [...state.onlineOrders, order],
            kitchenOrders: [...state.kitchenOrders, kitchenOrder],
            stock,
            cart: {},
            notes: {},
            nextOrderNumber: state.nextOrderNumber + 1,
          };
        });
        return orderCreated;
      },
      setCustomerOrderStep: (id, step) =>
        set((state) => ({
          activeOrder: state.activeOrder?.id === id
            ? { ...state.activeOrder, step: Math.min(4, Math.max(1, step)) }
            : state.activeOrder,
          customerOrders: state.customerOrders.map((order) =>
            order.id === id ? { ...order, step: Math.min(4, Math.max(1, step)) } : order,
          ),
        })),
      addReview: (review) =>
        set((state) => {
          const createdAt = Date.now();
          return {
            reviews: [{ ...review, id: `review-${createdAt}`, createdAt }, ...state.reviews],
          };
        }),
      publishReviewReply: (id, reply) =>
        set((state) => ({
          reviews: state.reviews.map((review) => review.id === id ? { ...review, reply, replyAt: undefined } : review),
        })),
      saveAddress: (address) =>
        set((state) => {
          if (address.id) {
            const addressId = address.id;
            const index = state.addresses.findIndex((item) => item.id === addressId);
            if (index < 0) return {};
            const addresses = state.addresses.map((item) => item.id === addressId ? { ...address, id: addressId } : item);
            return { addresses, selectedAddress: index };
          }
          const savedAddress: SavedAddress = { ...address, id: `address-${Date.now()}` };
          return { addresses: [...state.addresses, savedAddress], selectedAddress: state.addresses.length };
        }),
      selectAddress: (selectedAddress) => set({ selectedAddress }),
      addConnectedPayment: (payment) =>
        set((state) => {
          if (state.connectedPayments.some((item) => item.provider === payment.provider && item.kind === payment.kind)) return {};
          const connectedPayment: ConnectedPayment = { ...payment, id: `payment-${Date.now()}` };
          const method: PaymentMethod = payment.kind === "bank" ? `${payment.provider} Virtual Account` : payment.provider;
          return { connectedPayments: [...state.connectedPayments, connectedPayment], paymentOptions: [...state.paymentOptions, method] };
        }),
      toggleCourier: () => set((state) => ({ isKurirTokoActive: !state.isKurirTokoActive })),
      setStock: (id, quantity) => {
        if (!Number.isFinite(quantity)) return;
        set((state) => {
          const stock = { ...state.stock, [id]: Math.max(0, Math.floor(quantity)) };
          return { stock, cart: clampQuantitiesToStock(stock, state.cart) };
        });
      },
      acceptOnlineOrder: (id) =>
        set((state) => {
          const order = state.onlineOrders.find((item) => item.id === id);
          if (!order) return {};
          return {
            onlineOrders: state.onlineOrders.filter((item) => item.id !== id),
            kitchenOrders: state.kitchenOrders.some((item) => item.id === id)
              ? state.kitchenOrders
              : [...state.kitchenOrders, { ...order, label: order.queue, source: "Online", status: "queued", stockDeducted: true }],
            activeOrder: state.activeOrder?.id === id ? { ...state.activeOrder, step: 2 } : state.activeOrder,
            customerOrders: state.customerOrders.map((item) => item.id === id ? { ...item, step: 2 } : item),
          };
        }),
      createWalkInOrder: (lines, payment) => {
        if (!lines.length) return false;
        const id = `POS-${Date.now()}`;
        const paidAt = Date.now();
        let orderCreated = false;
        set((state) => {
          const stock = consumeStock(state.stock, lines);
          if (!stock) return {};
          const pricing = calculateOrderPricing(lines, "Pickup");
          const buyerName = "Pelanggan Kasir";
          const order: KitchenOrder = {
            id,
            label: `Kasir #${String(state.kitchenOrders.length + 1).padStart(2, "0")}`,
            source: "Kasir",
            lines,
            pricing,
            buyerName,
            service: "Pickup",
            createdAt: paidAt,
            status: "queued",
            stockDeducted: true,
          };
          const paidOrder: PaidOrder = {
            id,
            lines,
            total: pricing.total,
            pricing,
            paidAt,
            source: "Kasir",
            service: "Pickup",
            payment,
            buyerName,
            status: "paid",
          };
          orderCreated = true;
          return {
            kitchenOrders: [...state.kitchenOrders, order],
            orders: [...state.orders, paidOrder],
            stock,
          };
        });
        return orderCreated;
      },
      setKitchenOrderStatus: (id, status) =>
        set((state) => {
          const order = state.kitchenOrders.find((item) => item.id === id);
          if (!order) return {};
          const step = status === "steaming" ? 2 : status === "ready" ? 3 : 1;
          return {
            kitchenOrders: state.kitchenOrders.map((item) => item.id !== id
              ? item
              : status === "steaming" ? { ...item, status, steamStartedAt: Date.now() } : { ...item, status }),
            activeOrder: state.activeOrder?.id === id || state.activeOrder?.queue === order.label
              ? { ...state.activeOrder, step }
              : state.activeOrder,
            customerOrders: state.customerOrders.map((item) => item.id === id || item.queue === order.label ? { ...item, step } : item),
          };
        }),
      completeKitchenOrder: (id) =>
        set((state) => {
          const order = state.kitchenOrders.find((item) => item.id === id);
          if (!order) return {};
          const stock = { ...state.stock };
          if (!order.stockDeducted) {
            const updatedStock = consumeStock(stock, order.lines);
            if (updatedStock) Object.assign(stock, updatedStock);
          }
          const activeOrder = state.activeOrder?.id === id
            ? { ...state.activeOrder, step: 4 }
            : state.activeOrder?.queue === order.label ? { ...state.activeOrder, step: 4 } : state.activeOrder;
          const customerOrders = state.customerOrders.map((item) => item.id === id || item.queue === order.label ? { ...item, step: 4 } : item);
          return {
            kitchenOrders: state.kitchenOrders.filter((item) => item.id !== id),
            onlineOrders: state.onlineOrders.filter((item) => item.id !== id),
            orders: state.orders.map((paidOrder) => paidOrder.id === id ? { ...paidOrder, status: "completed" } : paidOrder),
            stock,
            activeOrder,
            customerOrders,
          };
        }),
      addToCartFromOrder: (order) =>
        set((state) => {
          const cart = { ...state.cart };
          order.lines.forEach((line) => { cart[line.id] = (cart[line.id] ?? 0) + line.quantity; });
          return { cart: clampQuantitiesToStock(state.stock, cart) };
        }),
      logIn: (userSession) => set({ userSession }),
      logOut: () => set({ userSession: null }),
      markNotificationsRead: () => set({ notificationsRead: true }),
    }),
    {
      name: storageKey,
      version: 12,
      storage: createJSONStorage(() => ({
        getItem: (name) => {
          const current = localStorage.getItem(name);
          if (current || name !== storageKey) return current;
          return legacyStorageKeys.map((key) => localStorage.getItem(key)).find((value) => value !== null) ?? null;
        },
        setItem: (name, value) => {
          localStorage.setItem(name, value);
          if (name === storageKey && !applyingRemoteState) syncChannel?.postMessage({ key: name });
        },
        removeItem: (name) => localStorage.removeItem(name),
      })),
      migrate: (persistedState) => {
        const persisted = persistedState as LegacyPersistedState;
        const {
          orders: oldOrders = [],
          completedSales: legacySales = [],
          revenue: legacyRevenue,
          ...previousState
        } = persisted;
        void legacyRevenue;
        const addresses = (persisted.addresses ?? []).map((address, index): SavedAddress =>
          typeof address === "string"
            ? { id: `address-${index}`, label: index === 0 ? "Rumah" : `Alamat ${index + 1}`, street: address, coordinates: outletPoint }
            : address,
        );
        const previousOrders = persisted.customerOrders ?? [];
        const storedOrders = persisted.activeOrder && !previousOrders.some((order) => order.id === persisted.activeOrder?.id)
          ? [...previousOrders, persisted.activeOrder]
          : previousOrders;
        const customerOrders = storedOrders.filter((order) => !legacySampleOrderIds.has(order.id));
        const activeOrder = persisted.activeOrder && !legacySampleOrderIds.has(persisted.activeOrder.id)
          ? persisted.activeOrder
          : null;
        const onlineOrders = (persisted.onlineOrders ?? []).filter((order) => !legacySampleOrderIds.has(order.id));
        const kitchenOrders = (persisted.kitchenOrders ?? [])
          .filter((order) => !legacySampleOrderIds.has(order.id))
          .map((order) => ({ ...order, status: order.status ?? "queued" as KitchenStatus, stockDeducted: true }));
        const stock = { ...initialStock, ...(persisted.stock ?? {}) };
        Object.entries(previousDefaultStock).forEach(([id, previousDefault]) => {
          if (persisted.stock?.[id] === previousDefault) stock[id] = initialStock[id] ?? 10;
        });
        const orderRecords = new Map<string, PaidOrder>();
        oldOrders.filter((order) => !legacySampleOrderIds.has(order.id)).forEach((order) => orderRecords.set(order.id, order));
        [...customerOrders, ...onlineOrders].forEach((order) => {
          if (orderRecords.has(order.id)) return;
          const pricing = order.pricing ?? calculateOrderPricing(order.lines, order.service);
          orderRecords.set(order.id, {
            id: order.id,
            lines: order.lines,
            total: pricing.total,
            pricing,
            paidAt: order.createdAt,
            source: "Online",
            service: order.service,
            payment: order.payment ?? "QRIS",
            buyerName: order.buyerName ?? "Pelanggan",
            status: order.step >= 3 ? "completed" : "paid",
          });
        });
        legacySales.filter((sale) => !legacySampleOrderIds.has(sale.id)).forEach((sale) => {
          if (orderRecords.has(sale.id)) return;
          const customerOrder = customerOrders.find((order) => order.id === sale.id);
          const pricing = sale.pricing ?? customerOrder?.pricing ?? calculateOrderPricing(sale.lines, customerOrder?.service ?? "Pickup");
          orderRecords.set(sale.id, {
            id: sale.id,
            lines: sale.lines,
            total: sale.total ?? pricing.total,
            pricing,
            paidAt: sale.completedAt,
            source: sale.payment ? "Kasir" : "Online",
            service: customerOrder?.service ?? "Pickup",
            payment: sale.payment ?? customerOrder?.payment ?? "QRIS",
            buyerName: customerOrder?.buyerName ?? "Pelanggan",
            status: "completed",
          });
        });
        kitchenOrders.forEach((order) => {
          if (orderRecords.has(order.id)) return;
          const pricing = order.pricing ?? calculateOrderPricing(order.lines, order.service);
          orderRecords.set(order.id, {
            id: order.id,
            lines: order.lines,
            total: pricing.total,
            pricing,
            paidAt: order.createdAt,
            source: order.source,
            service: order.service,
            payment: "QRIS",
            buyerName: order.buyerName ?? "Pelanggan",
            status: "paid",
          });
        });
        const highestQueueNumber = customerOrders.reduce((highest, order) => {
          const number = Number(order.queue.match(/\d+$/)?.[0] ?? 0);
          return Math.max(highest, number);
        }, 0);
        return {
          ...previousState,
          activeOrder,
          addresses: addresses.length ? addresses : [{ id: "address-home", label: "Rumah", street: "Jl. Ahmad Yani No. 45, Bondowoso", coordinates: outletPoint }],
          customerOrders,
          onlineOrders,
          kitchenOrders,
          orders: [...orderRecords.values()],
          reviews: persisted.reviews ?? [],
          connectedPayments: persisted.connectedPayments ?? [],
          stock,
          cart: clampQuantitiesToStock(stock, persisted.cart ?? {}),
          nextOrderNumber: customerOrders.length ? Math.max(persisted.nextOrderNumber ?? 1, highestQueueNumber + 1, 1) : 1,
        } as StoreState;
      },
      partialize: (state) => ({
        cart: state.cart,
        notes: state.notes,
        service: state.service,
        payment: state.payment,
        activeOrder: state.activeOrder,
        customerOrders: state.customerOrders,
        orders: state.orders,
        onlineOrders: state.onlineOrders,
        kitchenOrders: state.kitchenOrders,
        addresses: state.addresses,
        selectedAddress: state.selectedAddress,
        paymentOptions: state.paymentOptions,
        connectedPayments: state.connectedPayments,
        reviews: state.reviews,
        isKurirTokoActive: state.isKurirTokoActive,
        stock: state.stock,
        nextOrderNumber: state.nextOrderNumber,
        userSession: state.userSession,
        notificationsRead: state.notificationsRead,
      }),
    },
  ),
);

let storageListenerAttached = false;
export function attachStorageSync() {
  if (typeof window === "undefined" || storageListenerAttached) return () => undefined;
  let rehydrating = false;
  let rehydrateAgain = false;
  const rehydrate = () => {
    if (rehydrating) {
      rehydrateAgain = true;
      return;
    }
    rehydrating = true;
    applyingRemoteState = true;
    void Promise.resolve(useRenJiaStore.persist.rehydrate()).finally(() => {
      applyingRemoteState = false;
      rehydrating = false;
      if (rehydrateAgain) {
        rehydrateAgain = false;
        rehydrate();
      }
    });
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === storageKey || legacyStorageKeys.includes(event.key ?? "")) rehydrate();
  };
  const onBroadcastMessage = (event: MessageEvent<{ key?: string }>) => {
    if (event.data?.key === storageKey) rehydrate();
  };
  if (typeof BroadcastChannel !== "undefined") {
    syncChannel = new BroadcastChannel("ren-jia-sync");
    syncChannel.addEventListener("message", onBroadcastMessage);
  }
  window.addEventListener("storage", onStorage);
  storageListenerAttached = true;
  return () => {
    window.removeEventListener("storage", onStorage);
    syncChannel?.removeEventListener("message", onBroadcastMessage);
    syncChannel?.close();
    syncChannel = null;
    storageListenerAttached = false;
  };
}
