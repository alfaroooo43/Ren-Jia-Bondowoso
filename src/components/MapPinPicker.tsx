"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle, LocateFixed, MapPin } from "lucide-react";
import { useRef, useState } from "react";
import type { GeoPoint } from "@/store/useRenJiaStore";

export const BONDOWOSO_CENTER: GeoPoint = { lat: -7.9135, lng: 113.8214 };
const LATITUDE_SPAN = 0.036;
const LONGITUDE_SPAN = 0.05;

export function distanceInKilometers(from: GeoPoint, to: GeoPoint) {
  const radians = (degrees: number) => degrees * Math.PI / 180;
  const latDelta = radians(to.lat - from.lat);
  const lngDelta = radians(to.lng - from.lng);
  const haversine = Math.sin(latDelta / 2) ** 2
    + Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function pointToPercent(point: GeoPoint) {
  const x = ((point.lng - (BONDOWOSO_CENTER.lng - LONGITUDE_SPAN / 2)) / LONGITUDE_SPAN) * 100;
  const y = ((BONDOWOSO_CENTER.lat + LATITUDE_SPAN / 2 - point.lat) / LATITUDE_SPAN) * 100;
  return { x: Math.min(96, Math.max(4, x)), y: Math.min(88, Math.max(12, y)) };
}

function percentToPoint(x: number, y: number): GeoPoint {
  return {
    lat: BONDOWOSO_CENTER.lat + LATITUDE_SPAN / 2 - (y / 100) * LATITUDE_SPAN,
    lng: BONDOWOSO_CENTER.lng - LONGITUDE_SPAN / 2 + (x / 100) * LONGITUDE_SPAN,
  };
}

type Props = {
  point: GeoPoint;
  onChange: (point: GeoPoint) => void;
  distanceKm: number;
  onLocate: () => void;
  locating: boolean;
  notice: string;
};

export default function MapPinPicker({ point, onChange, distanceKm, onLocate, locating, notice }: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const marker = pointToPercent(point);
  const [pointerDown, setPointerDown] = useState(false);

  function updateFromPointer(clientX: number, clientY: number) {
    const bounds = mapRef.current?.getBoundingClientRect();
    if (!bounds) return;
    const x = Math.min(100, Math.max(0, ((clientX - bounds.left) / bounds.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - bounds.top) / bounds.height) * 100));
    onChange(percentToPoint(x, y));
  }

  const available = distanceKm <= 3;
  return (
    <section className="mt-4 rounded-2xl border border-[#eadfce] bg-white p-3 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-espresso">Titik lokasi pengiriman</h3>
          <p className="mt-1 text-[10px] text-muted">Geser pin untuk menyesuaikan titik rumahmu</p>
        </div>
        <button type="button" onClick={onLocate} disabled={locating} className="inline-flex items-center gap-2 rounded-full border border-gold px-3 py-2 text-[10px] font-bold text-maroon disabled:opacity-60">
          {locating ? <LoaderCircle size={14} className="animate-spin" /> : <LocateFixed size={14} />}
          Gunakan Titik Lokasi Saya (GPS)
        </button>
      </div>
      <div
        ref={mapRef}
        role="application"
        aria-label="Peta interaktif Bondowoso. Klik atau geser untuk memindahkan pin."
        tabIndex={0}
        onKeyDown={(event) => {
          const nudge = 0.001;
          if (event.key === "ArrowUp") onChange({ ...point, lat: point.lat + nudge });
          else if (event.key === "ArrowDown") onChange({ ...point, lat: point.lat - nudge });
          else if (event.key === "ArrowLeft") onChange({ ...point, lng: point.lng - nudge });
          else if (event.key === "ArrowRight") onChange({ ...point, lng: point.lng + nudge });
          else return;
          event.preventDefault();
        }}
        className={`relative h-[225px] touch-none select-none overflow-hidden rounded-xl border border-[#d6c6a9] bg-[#eee8d8] outline-none focus-visible:ring-2 focus-visible:ring-gold sm:h-[270px] ${pointerDown ? "cursor-grabbing" : "cursor-crosshair"}`}
        onPointerDown={(event) => {
          if ((event.target as HTMLElement).closest("button")) return;
          dragging.current = true;
          setPointerDown(true);
          event.currentTarget.setPointerCapture(event.pointerId);
          updateFromPointer(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (dragging.current) updateFromPointer(event.clientX, event.clientY);
        }}
        onPointerUp={() => { dragging.current = false; setPointerDown(false); }}
        onPointerCancel={() => { dragging.current = false; setPointerDown(false); }}
      >
        <svg viewBox="0 0 640 360" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <rect width="640" height="360" fill="#e9eadb" />
          <path d="M0 55 130 0h92l-82 104H0Zm250 305 114-123h130L381 360Zm272-360h118v111L531 234h-83Z" fill="#d9e3ce" />
          <path d="M-25 291 176 91l106-3L66 315l-90 44m306-18 205-210m-21 234 224-230M31 0l188 360m67-360 159 360M425 0 255 360M0 148h640M0 254h640M0 65h640" fill="none" stroke="#fffdf8" strokeWidth="17" />
          <path d="M-25 291 176 91l106-3L66 315l-90 44m306-18 205-210m-21 234 224-230M31 0l188 360m67-360 159 360M425 0 255 360M0 148h640M0 254h640M0 65h640" fill="none" stroke="#d4cbb7" strokeWidth="2" />
          <path d="M70 145h155m28 0h64m70 0h92M113 294h123m51 0h111M437 77h119" stroke="#fffdf8" strokeWidth="10" />
          <g fill="#787665" fontFamily="Arial, sans-serif" fontSize="13" fontWeight="600">
            <text x="34" y="46">BONDOWOSO</text>
            <text x="36" y="173">Jl. Ahmad Yani</text>
            <text x="358" y="285">Alun-alun Bondowoso</text>
            <text x="458" y="48">Jl. Imam Bonjol</text>
          </g>
          <circle cx="320" cy="180" r="13" fill="#7a1315" stroke="#fffdf9" strokeWidth="5" />
          <circle cx="320" cy="180" r="20" fill="none" stroke="#d4af37" strokeWidth="2" strokeDasharray="4 5" />
        </svg>
        <motion.div
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full"
          animate={{ left: `${marker.x}%`, top: `${marker.y}%` }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          aria-hidden="true"
        >
          <span className="relative grid h-11 w-11 place-items-center rounded-full border-[3px] border-gold bg-maroon text-white shadow-xl">
            <MapPin size={22} fill="#7A1315" />
            <span className="absolute -bottom-1 h-2 w-2 rotate-45 border-b-2 border-r-2 border-gold bg-maroon" />
          </span>
        </motion.div>
        <div className="absolute bottom-2 left-2 rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-semibold text-espresso shadow">Outlet Ren Jia • Bondowoso</div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-full px-3 py-2 text-[10px] font-bold ${available ? "bg-[#eaf5e9] text-[#1e7e34]" : "bg-[#fff1d2] text-[#8a5c00]"}`}>
          {available ? `${distanceKm.toFixed(1)} km • Kurir Toko Tersedia • Rp 7.500` : `${distanceKm.toFixed(1)} km • Tersedia via ShopeeFood / GrabFood`}
        </span>
        <span className="text-[9px] text-muted">{point.lat.toFixed(5)}, {point.lng.toFixed(5)}</span>
      </div>
      <AnimatePresence>{notice && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="mt-2 text-[10px] text-muted">{notice}</motion.p>}</AnimatePresence>
    </section>
  );
}
